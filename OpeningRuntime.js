/**
 * OpeningRuntime.js
 * Chess Companion — Position-driven opening engine.
 *
 * Sits between RepertoireTree and app.js.
 * Responsible for: book-state classification, candidate retrieval,
 * weighted move selection, anti-repetition, profile/difficulty bias.
 *
 * Dependencies: RepertoireTree (global), chess.js 0.10.3 (global Chess)
 * Load order:   chess.js → database.js → RepertoireTree.js → OpeningRuntime.js → app.js
 */

// ─── Book state constants ────────────────────────────────────────────────────
const BOOK_STATE = Object.freeze({
  IN_BOOK:        'IN_BOOK',        // known position, moves available
  AMBIGUOUS_BOOK: 'AMBIGUOUS_BOOK', // position known but belongs to multiple systems; may need filter
  BOOK_EXIT:      'BOOK_EXIT',      // last move left the book tree
  OFF_BOOK:       'OFF_BOOK',       // position not in tree, no moves
  REENTERED_BOOK: 'REENTERED_BOOK', // was off-book; transposition brought it back
});

// ─── Profile weights ─────────────────────────────────────────────────────────
// Each profile returns a function (baseWeight, moveEntry) → effectiveWeight.
const PROFILE_FN = {
  mainlines: (w, _m) => w >= 1.0 ? w * 1.6 : w * 0.2,  // crushes sidelines
  mixed:     (w, _m) => w,                                // use tree weights as-is
  chaotic:   (w, _m) => w >= 1.0 ? 0.4 : 1.4,           // inverts mainline preference
  classical: (w,  m) => {
    // Prefers high-weight, non-trap moves
    const isTrap = m.sources?.some(s => s.tag === 'trap');
    return isTrap ? w * 0.3 : w * 1.3;
  },
  tactical:  (w,  m) => {
    const isTrap = m.sources?.some(s => s.tag === 'trap');
    return isTrap ? w * 1.5 : w;
  },
};

// ─── Difficulty config ───────────────────────────────────────────────────────
// Controls: how far deep the opponent cares about weight (accuracy),
// and a random noise floor added to all weights (simulates blunders/oversights).
const DIFFICULTY_CFG = {
  beginner:     { weightScale: 0.5, noise: 0.6, maxDepthPly: 6  },
  club:         { weightScale: 0.8, noise: 0.3, maxDepthPly: 12 },
  advanced:     { weightScale: 1.0, noise: 0.1, maxDepthPly: 99 },
  intermediate: { weightScale: 0.9, noise: 0.2, maxDepthPly: 18 }, // alias
  strong:       { weightScale: 1.0, noise: 0.05,maxDepthPly: 99 },
  master:       { weightScale: 1.0, noise: 0.0, maxDepthPly: 99 },
};

// ─── Anti-repetition memory window ──────────────────────────────────────────
const ANTI_REP_WINDOW   = 3;   // remember last N picks per node
const ANTI_REP_PENALTY  = 0.35; // multiply weight by this for recently picked moves

class OpeningRuntime {

  /**
   * @param {RepertoireTree} tree     — built from DB
   * @param {object}         options
   * @param {string}         options.profile    — 'mainlines'|'mixed'|'chaotic'|'classical'|'tactical'
   * @param {string}         options.difficulty — 'beginner'|'club'|'advanced'|'strong'|'master'
   * @param {string|null}    options.systemId   — if set, filter candidates to this system
   * @param {boolean}        options.coachMode  — if true, boost trap/tactical lines (WeaknessModel hook)
   */
  constructor(tree, options = {}) {
    if (!tree) throw new Error('OpeningRuntime: requires a RepertoireTree instance.');
    this._tree       = tree;
    this._profile    = options.profile    ?? 'mixed';
    this._difficulty = options.difficulty ?? 'club';
    this._systemId   = options.systemId   ?? null;
    this._coachMode  = options.coachMode  ?? false;

    // Anti-repetition: Map<normalizedFen, string[]> — list of recently picked SANs
    this._antiRep = new Map();

    // Track last-known book state so we can detect REENTERED_BOOK
    this._wasOffBook = false;
  }

  // ─── Public API ────────────────────────────────────────────────────────────

  /** Update profile at runtime (e.g. user changes the profile button mid-spar). */
  setProfile(profile)    { this._profile    = profile; }
  setDifficulty(diff)    { this._difficulty = diff; }
  setSystemId(sid)       { this._systemId   = sid; }
  setCoachMode(enabled)  { this._coachMode  = enabled; }

  /** Reset anti-repetition memory (call at game start). */
  reset() {
    this._antiRep.clear();
    this._wasOffBook = false;
  }

  /**
   * Classify the current position's book state.
   *
   * @param {string} fen — current chess.js FEN (will be normalized internally)
   * @returns {{ state: string, candidates: MoveEntry[], nodeSystemIds: Set|null }}
   */
  classify(fen) {
    const node = this._tree.getNode(fen);

    if (!node) {
      const state = this._wasOffBook ? BOOK_STATE.OFF_BOOK : BOOK_STATE.BOOK_EXIT;
      this._wasOffBook = true;
      return { state, candidates: [], nodeSystemIds: null };
    }

    // Node exists in tree
    const candidates = this._filterCandidates(node);
    const multiSystem = node.systemIds.size > 1;

    let state;
    if (this._wasOffBook) {
      state = BOOK_STATE.REENTERED_BOOK;
    } else if (multiSystem && !this._systemId) {
      state = BOOK_STATE.AMBIGUOUS_BOOK;
    } else {
      state = BOOK_STATE.IN_BOOK;
    }

    this._wasOffBook = false;
    return { state, candidates, nodeSystemIds: node.systemIds };
  }

  /**
   * Pick one opponent move for the given FEN.
   * Returns a MoveEntry or null if no book move available.
   *
   * @param {string} fen
   * @returns {MoveEntry|null}
   */
  pickMove(fen) {
    const { candidates } = this.classify(fen);
    if (!candidates.length) return null;
    return this._weightedPick(fen, candidates);
  }

  /**
   * Public alias for weighted selection — avoids exposing _weightedPick.
   * Use this from app.js legacy fallback instead of _weightedPick directly.
   *
   * @param {string}      fen
   * @param {MoveEntry[]} candidates
   * @returns {MoveEntry}
   */
  selectMove(fen, candidates) {
    return this._weightedPick(fen, candidates);
  }

  /**
   * Get all candidates for a position (for display / hint purposes).
   * Filtered by systemId if set.
   *
   * @param {string} fen
   * @returns {MoveEntry[]}
   */
  getCandidates(fen) {
    const node = this._tree.getNode(fen);
    if (!node) return [];
    return this._filterCandidates(node);
  }

  /**
   * Get best annotation at a position (delegates to tree).
   * @param {string} fen
   * @returns {Annotation|null}
   */
  getBestAnnotation(fen) {
    return this._tree.getBestAnnotation(fen);
  }

  /**
   * True if the position is in the book tree at all.
   * @param {string} fen
   * @returns {boolean}
   */
  isBookPosition(fen) {
    return this._tree.isBookPosition(fen);
  }

  // ─── Internal ──────────────────────────────────────────────────────────────

  /**
   * Filter node moves to the active system (if any), else return all.
   * @param {RepertoireNode} node
   * @returns {MoveEntry[]}
   */
  _filterCandidates(node) {
    if (!this._systemId) return node.moves;
    return node.moves.filter(m =>
      m.sources.some(s => s.systemId === this._systemId)
    );
  }

  /**
   * Weighted roulette selection incorporating:
   *  - base tree weight
   *  - profile modifier
   *  - difficulty noise
   *  - anti-repetition penalty
   *  - coach mode boost (trap/core tag lines preferred)
   *
   * @param {string}      fen        — for anti-rep lookup
   * @param {MoveEntry[]} candidates
   * @returns {MoveEntry}
   */
  _weightedPick(fen, candidates) {
    const nfen     = fen.split(' ').slice(0, 4).join(' '); // normalize inline
    const recentPicks = this._antiRep.get(nfen) ?? [];
    const profileFn   = PROFILE_FN[this._profile] ?? PROFILE_FN.mixed;
    const diffCfg     = DIFFICULTY_CFG[this._difficulty] ?? DIFFICULTY_CFG.club;

    const effective = candidates.map(m => {
      let w = m.weight;

      // 1. Profile modifier
      w = profileFn(w, m);

      // 2. Difficulty: scale toward uniform and add noise
      const noiseFloor = diffCfg.noise;
      w = w * diffCfg.weightScale + noiseFloor * Math.random();

      // 3. Coach mode: boost trap lines and core tactical continuations
      if (this._coachMode) {
        const ann = this._tree.getBestAnnotation(m.toFen);
        if (ann) {
          if (ann.tag === 'trap')  w += 0.5;
          if (ann.tag === 'core')  w += 0.3;
          if (ann.tag === 'plan')  w += 0.15;
        }
      }

      // 4. Anti-repetition: penalize recently picked SANs at this node
      if (recentPicks.includes(m.san)) {
        w *= ANTI_REP_PENALTY;
      }

      return { move: m, w: Math.max(w, 0.001) }; // floor to prevent 0-weight lockout
    });

    // Roulette wheel
    const total = effective.reduce((s, e) => s + e.w, 0);
    let r = Math.random() * total;
    let picked = effective[effective.length - 1].move;
    for (const e of effective) {
      r -= e.w;
      if (r <= 0) { picked = e.move; break; }
    }

    // Record anti-repetition
    const updated = [...recentPicks, picked.san].slice(-ANTI_REP_WINDOW);
    this._antiRep.set(nfen, updated);

    return picked;
  }
}

// ─── Expose constants for app.js ────────────────────────────────────────────
// (no module system — attach to window for global access)
window.BOOK_STATE      = BOOK_STATE;
window.OpeningRuntime  = OpeningRuntime;

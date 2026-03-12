/**
 * RepertoireTree.js — Phase 1
 * Chess Companion | Lead Systems Architect build
 *
 * Transforms the linear DB (database.js) into a FEN-indexed position graph.
 * Handles transpositions, multi-source annotation merging, and weighted moves.
 *
 * Dependencies: chess.js 0.10.3 (Chess constructor must be available globally)
 * Usage:        const tree = new RepertoireTree(DB);
 *               const moves = tree.getMoves(game.fen());
 *
 * DO NOT import into app.js yet — standalone test phase only.
 */

class RepertoireTree {

  // ─── Private state ────────────────────────────────────────────────────────

  /** @type {Map<string, RepertoireNode>} */
  #index = new Map();

  /** Build stats — available after construction via tree.stats */
  #stats = {
    systemsProcessed: 0,
    linesProcessed:   0,
    stepsProcessed:   0,
    nodesCreated:     0,
    transpositionsHit: 0,
    errors:           [],
  };

  // ─── Tag priority for display (higher index = higher priority) ────────────
  static TAG_PRIORITY = ['theory', 'odd', 'plan', 'rule', 'trap', 'core'];

  // ─── Weight map: keywords in line title → move weight ────────────────────
  // Mainline / core lines get 1.0; gambits and chaos lines get 0.6;
  // everything else 0.8. Applied to ALL moves within that line.
  static #WEIGHT_KEYWORDS = {
    high:   ['mainline', 'main', 'classical', 'orthodox', 'core', 'standard', 'accepted'],
    low:    ['gambit', 'chaos', 'trap', 'sacrifice', 'attack', 'declined', 'delayed',
             'counter', 'aggressive', 'sharp'],
  };

  static #lineWeight(lineTitle) {
    const t = lineTitle.toLowerCase();
    if (RepertoireTree.#WEIGHT_KEYWORDS.high.some(k => t.includes(k))) return 1.0;
    if (RepertoireTree.#WEIGHT_KEYWORDS.low.some(k => t.includes(k)))  return 0.6;
    return 0.8;
  }

  // ─── Constructor ─────────────────────────────────────────────────────────

  #hydrate(serialized) {
    this.#index = new Map();
    this.#stats = {
      systemsProcessed: 0,
      linesProcessed:   0,
      stepsProcessed:   0,
      nodesCreated:     0,
      transpositionsHit: 0,
      errors:           [],
      ...(serialized?.stats || {}),
    };

    const nodes = serialized?.nodes || [];
    for (const rawNode of nodes) {
      this.#index.set(rawNode.fen, {
        fen: rawNode.fen,
        moves: rawNode.moves || [],
        annotations: rawNode.annotations || [],
        systemIds: new Set(rawNode.systemIds || []),
      });
    }
  }

  /**
   * @param {object} db  — The global DB object from database.js
   */
  constructor(db, options = {}) {
    if (options.serialized) {
      this.#hydrate(options.serialized);
      return;
    }
    if (!db || typeof db !== 'object') {
      throw new Error('RepertoireTree: DB must be a non-null object.');
    }
    this.#ingest(db);
  }

  // ─── Public API ───────────────────────────────────────────────────────────

  /**
   * Returns all valid moves from the given position.
   * Accepts any chess.js FEN string — normalized internally.
   *
   * @param  {string} fen
   * @returns {MoveEntry[]}
   */
  getMoves(fen) {
    return this.#index.get(normalizeFen(fen))?.moves ?? [];
  }

  /**
   * Returns all annotations for the given position, sorted by tag priority.
   *
   * @param  {string} fen
   * @returns {Annotation[]}
   */
  getAnnotations(fen) {
    const node = this.#index.get(normalizeFen(fen));
    if (!node) return [];
    return [...node.annotations].sort((a, b) => {
      const ai = RepertoireTree.TAG_PRIORITY.indexOf(a.tag);
      const bi = RepertoireTree.TAG_PRIORITY.indexOf(b.tag);
      return bi - ai; // descending: core > trap > rule > plan > theory
    });
  }

  /**
   * Returns the highest-priority annotation for a position, or null.
   *
   * @param  {string} fen
   * @returns {Annotation|null}
   */
  getBestAnnotation(fen) {
    return this.getAnnotations(fen)[0] ?? null;
  }

  /**
   * Returns the raw node for a position, or null.
   * Useful for mode logic that needs the full node (e.g. systemIds filter).
   *
   * @param  {string} fen
   * @returns {RepertoireNode|null}
   */
  getNode(fen) {
    return this.#index.get(normalizeFen(fen)) ?? null;
  }

  /**
   * Returns true if the position is in the tree (i.e. it's a known book position).
   *
   * @param  {string} fen
   * @returns {boolean}
   */
  isBookPosition(fen) {
    return this.#index.has(normalizeFen(fen));
  }

  /**
   * Returns all nodes that belong to a specific system.
   * Used by Strict Repertoire mode to filter to one opening.
   *
   * @param  {string} systemId
   * @returns {RepertoireNode[]}
   */
  getSystemNodes(systemId) {
    const result = [];
    for (const node of this.#index.values()) {
      if (node.systemIds.has(systemId)) result.push(node);
    }
    return result;
  }

  /** Build statistics from ingestion — for standalone testing. */
  get stats() {
    return { ...this.#stats, totalNodes: this.#index.size };
  }

  static fromSerialized(serialized) {
    return new RepertoireTree(null, { serialized });
  }

  // ─── Ingestion ─────────────────────────────────────────────────────────────

  #ingest(db) {
    const rootFen = normalizeFen(new Chess().fen());

    for (const systemId of Object.keys(db)) {
      const system = db[systemId];
      if (!system?.lines?.length) continue;
      this.#stats.systemsProcessed++;

      for (let lineIdx = 0; lineIdx < system.lines.length; lineIdx++) {
        const line = system.lines[lineIdx];
        if (!line?.m?.length) continue;
        this.#stats.linesProcessed++;

        const weight = RepertoireTree.#lineWeight(line.title ?? '');
        const chess  = new Chess();

        // ── Step 0: "Start" sentinel ─────────────────────────────────────
        // The note at step 0 belongs to the ROOT of this line — i.e. the
        // position BEFORE any moves are played. We attach it to whatever
        // FEN the board is at after resetting (which is always the standard
        // starting position, unless a future line uses a custom FEN).
        const startStep = line.m[0];
        if (startStep && startStep[0] === 'Start') {
          const note = startStep[1] ?? '';
          const tag  = startStep[2] ?? 'theory';
          // rootFen for standard games; a potential custom start FEN later.
          const positionFen = normalizeFen(chess.fen());
          const rootNode = this.#upsertNode(positionFen);
          rootNode.systemIds.add(systemId);

          if (note) {
            this.#mergeAnnotation(rootNode, {
              note,
              tag,
              arrows:  startStep[3] ?? [],
              source:  { systemId, lineIndex: lineIdx, stepIndex: 0 },
              lineTitle: line.title,
            });
          }
        }

        // ── Steps 1..n: actual moves ──────────────────────────────────────
        for (let stepIdx = 1; stepIdx < line.m.length; stepIdx++) {
          const step = line.m[stepIdx];
          if (!step?.[0]) continue;

          const san    = step[0];
          const note   = step[1] ?? '';
          const tag    = step[2] ?? 'theory';
          const arrows = step[3] ?? [];

          const parentFen = normalizeFen(chess.fen());

          // Apply the move
          let result;
          try {
            result = chess.move(san, { sloppy: true });
          } catch (e) {
            this.#stats.errors.push({
              systemId, lineIdx, stepIdx, san,
              error: e.message ?? String(e),
            });
            // Stop processing this line — the board state is now corrupt.
            break;
          }

          if (!result) {
            this.#stats.errors.push({
              systemId, lineIdx, stepIdx, san,
              error: `chess.js rejected move "${san}" in ${systemId} line ${lineIdx} step ${stepIdx}`,
            });
            break;
          }

          this.#stats.stepsProcessed++;

          const childFen  = normalizeFen(chess.fen());
          const parentNode = this.#upsertNode(parentFen);
          const childNode  = this.#upsertNode(childFen);

          // Register the system on both nodes
          parentNode.systemIds.add(systemId);
          childNode.systemIds.add(systemId);

          // ── Merge move into parent node ──────────────────────────────
          this.#mergeMove(parentNode, {
            san,
            toFen:  childFen,
            weight,
            source: { systemId, lineIndex: lineIdx, stepIndex: stepIdx },
          });

          // ── Merge annotation into child node ─────────────────────────
          // Only attach a note if it's non-empty (many steps have "" notes).
          if (note) {
            this.#mergeAnnotation(childNode, {
              note,
              tag,
              arrows,
              source:    { systemId, lineIndex: lineIdx, stepIndex: stepIdx },
              lineTitle: line.title,
            });
          }
        }
      }
    }
  }

  // ─── Internal helpers ─────────────────────────────────────────────────────

  /**
   * Get or create a node for a normalized FEN.
   * @param {string} nfen  — already-normalized FEN
   * @returns {RepertoireNode}
   */
  #upsertNode(nfen) {
    if (!this.#index.has(nfen)) {
      this.#index.set(nfen, {
        fen:       nfen,
        moves:     [],       // MoveEntry[]
        annotations: [],     // Annotation[]
        systemIds: new Set(),
      });
      this.#stats.nodesCreated++;
    } else {
      this.#stats.transpositionsHit++;
    }
    return this.#index.get(nfen);
  }

  /**
   * Merge a move into a node's moves array.
   * If the same SAN already exists, merge sources and take the higher weight.
   * @param {RepertoireNode} node
   * @param {{ san: string, toFen: string, weight: number, source: object }} move
   */
  #mergeMove(node, { san, toFen, weight, source }) {
    const existing = node.moves.find(m => m.san === san);
    if (existing) {
      // Transposition: same move reached from another line
      existing.sources.push(source);
      existing.weight = Math.max(existing.weight, weight);
    } else {
      node.moves.push({ san, toFen, weight, sources: [source] });
    }
  }

  /**
   * Merge an annotation into a node.
   * Deduplicates by note text (same note from two lines = one entry).
   * @param {RepertoireNode} node
   * @param {{ note: string, tag: string, arrows: Array, source: object, lineTitle: string }} ann
   */
  #mergeAnnotation(node, { note, tag, arrows, source, lineTitle }) {
    const existing = node.annotations.find(a => a.note === note);
    if (existing) {
      existing.sources.push(source);
    } else {
      node.annotations.push({ note, tag, arrows, sources: [source], lineTitle });
    }
  }
}

window.RepertoireTree = RepertoireTree;

// ─── Utility: FEN Normalization ─────────────────────────────────────────────

/**
 * Strips half-move clock (field 5) and full-move counter (field 6) from a FEN.
 * Two positions are considered identical for opening purposes if fields 1-4 match.
 *
 * Input:  "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2"
 * Output: "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq -"
 *
 * @param  {string} fen
 * @returns {string}
 */
function normalizeFen(fen) {
  if (!fen || typeof fen !== 'string') return '';
  return fen.split(' ').slice(0, 4).join(' ');
}

// ─── Type documentation (JSDoc only — no runtime cost) ───────────────────────

/**
 * @typedef {object} RepertoireNode
 * @property {string}      fen          Normalized FEN (Map key)
 * @property {MoveEntry[]} moves        All known continuations from this position
 * @property {Annotation[]} annotations Coaching notes from all contributing lines
 * @property {Set<string>} systemIds    Which DB systems pass through this node
 */

/**
 * @typedef {object} MoveEntry
 * @property {string}   san     Standard Algebraic Notation
 * @property {string}   toFen   Normalized FEN of resulting position
 * @property {number}   weight  0.6–1.0; used for weighted opponent selection (Phase 3)
 * @property {object[]} sources List of { systemId, lineIndex, stepIndex }
 */

/**
 * @typedef {object} Annotation
 * @property {string}   note      Coaching text
 * @property {string}   tag       "core" | "trap" | "rule" | "plan" | "theory" | "odd"
 * @property {Array}    arrows    Arrow definitions from the original DB step
 * @property {object[]} sources   List of { systemId, lineIndex, stepIndex }
 * @property {string}   lineTitle Title of the originating line (for attribution)
 */

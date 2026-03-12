/**
 * WeaknessModel.js — Phase 4
 * Chess Companion | Adaptive Coaching Doctrine
 *
 * Static repository of P-Code definitions derived from chess_coach_report.pdf.
 * Source data: 336-game rapid diagnostic (Dillon Patterson, March 2026).
 *
 * DO NOT parse at runtime. This file IS the parsed output.
 * To update after new game analysis: edit topWeaknesses rank order and counts.
 *
 * Dependencies: none (standalone vanilla JS object)
 */

const WEAKNESS_MODEL = {

  // ── Active Weakness Profile (from 336-game diagnostic) ─────────────────
  // Ranked by frequency. Only these 5 drive Coach Mode move selection.
  // To update: re-order or replace IDs; coachBonus scales automatically from rank.
  topWeaknesses: ['P-13', 'P-11', 'P-59', 'P-02', 'P-23'],

  // Frequency data from the report (informational — not used in runtime logic)
  diagnosticData: {
    totalGames: 336,
    score: '54.5%', // 176W / 146L / 14D
    'P-13': { count: 296, pct: 88.1 },
    'P-11': { count: 285, pct: 84.8 },
    'P-59': { count: 261, pct: 77.7 },
    'P-02': { count: 259, pct: 77.1 },
    'P-23': { count: 259, pct: 77.1 },
  },

  // ── P-Code Taxonomy: P-01 to P-60 ──────────────────────────────────────
  // Full canonical set. Active coaching entries have coachBonus > 0.
  // 'detectable': can be found by scanForWeaknesses() on a live board.
  // 'processFailure': happens in the player's head, not on the board — passive reminder only.
  // 'typicalMove': approximate game ply where this violation most commonly appears.
  pcodes: {

    // ── ACTIVE COACHING P-CODES (Top 5 from diagnostic) ─────────────────

    'P-13': {
      name:          'Loose Pieces Drop Off',
      shortName:     'LPDO',
      abbr:          'P-13',
      correction:    'Before every move: count defenders on each of your pieces. An undefended piece is a free target. Opponent captures of undefended material require zero calculation.',
      cue:           'Checks, Captures, Threats — then LPDO check.',
      coachBonus:    0.80,  // rank 1 — highest coaching pressure
      typicalMove:   13,
      detectable:    true,
      processFailure: false,
      color:         '#ef4444',
    },

    'P-11': {
      name:          'Forcing-Move Scan Missed',
      shortName:     'Forcing Scan',
      abbr:          'P-11',
      correction:    'Run a forcing-move scan every turn: What checks does the opponent have? What captures? What threats? Do this for both sides before choosing your move.',
      cue:           'CCT: Checks, Captures, Threats.',
      coachBonus:    0.65,  // rank 2
      typicalMove:   11,
      detectable:    true,   // can detect if opponent has unaddressed captures
      processFailure: false,
      color:         '#f97316',
    },

    'P-59': {
      name:          'No Move Routine Under Time Pressure',
      shortName:     'Time Routine',
      abbr:          'P-59',
      correction:    'Under time pressure, blunder-check first — then commit. One second of verification beats five moves of damage control. Slow down on move 8–15 specifically.',
      cue:           'Blunder-check before committing.',
      coachBonus:    0.0,    // process failure — not move-selectable; passive reminder
      typicalMove:   8,
      detectable:    false,
      processFailure: true,
      color:         '#eab308',
    },

    'P-02': {
      name:          'Late Castling',
      shortName:     'Castle Early',
      abbr:          'P-02',
      correction:    'Castle by move 8 by default. An uncastled king in the center is a tactical liability. The rooks also need to connect. Castle before executing any plan.',
      cue:           'Castle first, plan second.',
      coachBonus:    0.50,  // rank 4 — tie; board-detectable via castling rights
      typicalMove:   8,
      detectable:    true,   // can check castling rights + move count
      processFailure: false,
      color:         '#3b82f6',
    },

    'P-23': {
      name:          'King Safety Underweighted',
      shortName:     'King Safety',
      abbr:          'P-23',
      correction:    'While queens remain on the board, king safety is part of every tactical calculation — not a courtesy. Count the attackers aimed at your king before advancing pawns in front of it.',
      cue:           'Queens on board → king safety is mandatory, not optional.',
      coachBonus:    0.50,  // rank 4 — tie
      typicalMove:   7,
      detectable:    true,   // can check if queens are still on board + king exposure
      processFailure: false,
      color:         '#8b5cf6',
    },

    // ── FULL TAXONOMY (reference only — coachBonus: 0) ───────────────────

    'P-01': { name: 'Develop Before Adventures',      shortName: 'Development',   abbr: 'P-01', correction: 'Develop your pieces before launching plans.', cue: 'Pieces first.', coachBonus: 0, detectable: false },
    'P-03': { name: 'Fight for Central Squares',      shortName: 'Center',        abbr: 'P-03', correction: 'Contest the center with pawns and pieces.', cue: 'Central control.', coachBonus: 0, detectable: false },
    'P-04': { name: 'Open Center vs Uncastled King',  shortName: 'Open Center',   abbr: 'P-04', correction: 'Punish an uncastled king by opening lines.', cue: 'Open lines.', coachBonus: 0, detectable: false },
    'P-05': { name: 'Avoid Opening Lines When Behind in Development', shortName: 'Dev Lag', abbr: 'P-05', correction: 'If behind in development, keep the center closed.', cue: 'Closed center when behind.', coachBonus: 0, detectable: false },
    'P-06': { name: 'Avoid Premature Queen Sorties',  shortName: 'Queen Out',     abbr: 'P-06', correction: 'The queen is easily harassed when out early. Develop minor pieces first.', cue: 'Minor pieces before queen.', coachBonus: 0, detectable: false },
    'P-07': { name: 'Do Not Chase Pawns at Cost of Tempi', shortName: 'Tempo',    abbr: 'P-07', correction: 'Chasing pawns with the queen costs development. Material is not always worth tempi.', cue: 'Tempi > pawn.', coachBonus: 0, detectable: false },
    'P-08': { name: 'Leave the Opening With a Plan',  shortName: 'Opening Plan',  abbr: 'P-08', correction: 'Know what your middlegame plan is before you leave the opening.', cue: 'Have a plan.', coachBonus: 0, detectable: false },
    'P-09': { name: 'Develop Toward the Center',      shortName: 'Central Dev',   abbr: 'P-09', correction: 'Pieces on the rim are dim. Develop toward the center.', cue: 'Central squares.', coachBonus: 0, detectable: false },
    'P-10': { name: 'Do Not Create King Weaknesses with Casual Pawn Moves', shortName: 'Pawn Shelter', abbr: 'P-10', correction: 'h3, g4 in front of your own king create permanent weaknesses. Do not play them casually.', cue: 'Think twice before moving shelter pawns.', coachBonus: 0, detectable: false },
    'P-12': { name: 'Count Attackers and Defenders First', shortName: 'Count',    abbr: 'P-12', correction: 'Before any capture sequence, count attackers and defenders. Do not assume.', cue: 'Count before capturing.', coachBonus: 0, detectable: false },
    'P-14': { name: "Verify Opponent's Best Defense",  shortName: 'Best Defense', abbr: 'P-14', correction: "Always ask: what is my opponent's best reply? Assume they find it.", cue: "Find their best reply.", coachBonus: 0, detectable: false },
    'P-15': { name: 'Look for Zwischenzugs',           shortName: 'Intermezzo',   abbr: 'P-15', correction: 'Before auto-recapturing, check for an intermediate move that improves your position.', cue: 'In-between move?', coachBonus: 0, detectable: false },
    'P-16': { name: 'Remove the Defender',             shortName: 'Remove Def.',  abbr: 'P-16', correction: 'If a piece is protected, eliminate or deflect its defender before attacking it.', cue: 'Clear the guard first.', coachBonus: 0, detectable: false },
    'P-17': { name: 'Pins Must Be Pressured to Matter', shortName: 'Pins',        abbr: 'P-17', correction: 'A pin is only useful if you attack the pinned piece. Otherwise unpinning is easy.', cue: 'Exploit pins actively.', coachBonus: 0, detectable: false },
    'P-18': { name: 'Use Alignment Tactics',            shortName: 'Skewers/X-Rays', abbr: 'P-18', correction: 'Look for skewers and x-ray attacks when pieces are aligned on ranks, files, or diagonals.', cue: 'Check alignments.', coachBonus: 0, detectable: false },
    'P-19': { name: 'Respect Back-Rank Motifs',         shortName: 'Back Rank',   abbr: 'P-19', correction: 'A king trapped on the back rank by its own pawns is vulnerable to back-rank mates.', cue: 'Check back-rank safety.', coachBonus: 0, detectable: false },
    'P-20': { name: 'Sacrifices Require Concrete Compensation', shortName: 'Sacrifice', abbr: 'P-20', correction: 'Do not sacrifice on vibes. Calculate at least three moves ahead before committing material.', cue: 'Calculate before sacrificing.', coachBonus: 0, detectable: false },
    'P-21': { name: 'Defensive Tactics Matter Too',     shortName: 'Defense',     abbr: 'P-21', correction: 'Scan for your own vulnerabilities, not just your attacks.', cue: 'Scan defensively too.', coachBonus: 0, detectable: false },
    'P-22': { name: 'Do Not Play Hope Chess',           shortName: 'Hope Chess',  abbr: 'P-22', correction: 'If you cannot see a refutation, look harder. "They might not see it" is not a plan.', cue: 'No hope chess.', coachBonus: 0, detectable: false },
    'P-24': { name: 'Do Not Weaken Pawn Cover',         shortName: 'Pawn Cover',  abbr: 'P-24', correction: 'Pawn moves in front of your king are permanent. Avoid weakening them without necessity.', cue: 'Pawn structure is permanent.', coachBonus: 0, detectable: false },
    'P-25': { name: 'Attack Only With Real Prerequisites', shortName: 'Attack Prep', abbr: 'P-25', correction: 'Do not attack without development, king safety, and piece coordination first.', cue: 'Prerequisites before attack.', coachBonus: 0, detectable: false },
    'P-26': { name: 'When Attacking, Keep Attackers',   shortName: 'Keep Attackers', abbr: 'P-26', correction: 'Avoid trading your attacking pieces when you are pressing. Each trade eases the defense.', cue: 'Attackers are ammunition.', coachBonus: 0, detectable: false },
    'P-27': { name: 'When Defending, Trade Attackers',  shortName: 'Trade Attackers', abbr: 'P-27', correction: 'Under attack, trade the pieces doing the damage first.', cue: 'Reduce attacking force.', coachBonus: 0, detectable: false },
    'P-28': { name: 'Improve Your Worst Piece',         shortName: 'Worst Piece', abbr: 'P-28', correction: 'Identify your least active piece and find its best square.', cue: 'Find the bad piece.', coachBonus: 0, detectable: false },
    'P-29': { name: 'Initiative is Perishable',         shortName: 'Initiative',  abbr: 'P-29', correction: 'Use the initiative now. Passive moves let the opponent consolidate.', cue: 'Use it or lose it.', coachBonus: 0, detectable: false },
    'P-30': { name: 'Threats Should Improve Position Even if Ignored', shortName: 'Dual-Purpose', abbr: 'P-30', correction: 'The best threats improve your position whether the opponent responds or not.', cue: 'Two-purpose moves.', coachBonus: 0, detectable: false },
    'P-31': { name: 'Restriction Wins Games',           shortName: 'Restriction', abbr: 'P-31', correction: 'Restrict the opponent\'s pieces before attacking. A restricted army cannot defend effectively.', cue: 'Restrict, then attack.', coachBonus: 0, detectable: false },
    'P-32': { name: 'Space Must Be Used',               shortName: 'Space',       abbr: 'P-32', correction: 'Space advantage only matters if you use it. Bring pieces to the advanced territory.', cue: 'Use space actively.', coachBonus: 0, detectable: false },
    'P-33': { name: 'Do Not Overextend Pawn Chains',    shortName: 'Pawn Chains', abbr: 'P-33', correction: 'Overextended pawns become targets. Advance only what you can support.', cue: 'Support before advancing.', coachBonus: 0, detectable: false },
    'P-34': { name: 'Coordinate Pieces; Avoid Solo Raids', shortName: 'Coordination', abbr: 'P-34', correction: 'A lone attacker is easily repelled. Coordinate before striking.', cue: 'No solo raids.', coachBonus: 0, detectable: false },
    'P-35': { name: 'Open Files Are Rook Highways',     shortName: 'Open Files',  abbr: 'P-35', correction: 'Place rooks on open or half-open files. The rook\'s power is in its range.', cue: 'Rooks on open files.', coachBonus: 0, detectable: false },
    'P-36': { name: 'Bishops Love Open Diagonals',      shortName: 'Bishop Diags', abbr: 'P-36', correction: 'A bishop blocked by its own pawns is a large pawn. Open the diagonals or trade the bishop.', cue: 'Open the bishop\'s diagonal.', coachBonus: 0, detectable: false },
    'P-37': { name: 'Knights Love Outposts',             shortName: 'Knight Outpost', abbr: 'P-37', correction: 'A knight on a central outpost that cannot be chased by a pawn is often stronger than a bishop.', cue: 'Find the outpost.', coachBonus: 0, detectable: false },
    'P-38': { name: 'Pawn Moves Create Permanent Weaknesses', shortName: 'Pawn Moves', abbr: 'P-38', correction: 'Unlike piece moves, pawn moves cannot be undone. Think twice.', cue: 'Pawn moves are permanent.', coachBonus: 0, detectable: false },
    'P-39': { name: 'Identify Weak Squares and Occupy Them', shortName: 'Weak Squares', abbr: 'P-39', correction: 'A square that cannot be defended by a pawn is a permanent outpost for the opponent.', cue: 'Find weak squares.', coachBonus: 0, detectable: false },
    'P-40': { name: 'Create Targets by Fixing Pawns',   shortName: 'Fix Pawns',   abbr: 'P-40', correction: 'Attack only what is fixed. A mobile pawn target is not a target.', cue: 'Fix before attacking.', coachBonus: 0, detectable: false },
    'P-41': { name: 'Choose Pawn Breaks That Fit Your Pieces', shortName: 'Pawn Breaks', abbr: 'P-41', correction: 'Execute pawn breaks only when your pieces are positioned to exploit the opening.', cue: 'Break when ready.', coachBonus: 0, detectable: false },
    'P-42': { name: 'Wing Attacks Require Center Stability', shortName: 'Wing Attacks', abbr: 'P-42', correction: 'Do not attack on the wing if the center is unstable. The opponent will counterattack through the center.', cue: 'Stabilize center first.', coachBonus: 0, detectable: false },
    'P-43': { name: 'Open vs Closed Center Dictates Piece Choice', shortName: 'Center Type', abbr: 'P-43', correction: 'Open centers favor development and tactics. Closed centers reward maneuvering and planning.', cue: 'Read the center type.', coachBonus: 0, detectable: false },
    'P-44': { name: 'Passed Pawns Must Be Created and Supported', shortName: 'Passed Pawns', abbr: 'P-44', correction: 'Create passed pawns then immediately support their advance with rooks and the king.', cue: 'Create and advance.', coachBonus: 0, detectable: false },
    'P-45': { name: 'Create a Second Weakness to Convert', shortName: 'Two Weaknesses', abbr: 'P-45', correction: 'The defender can guard one weakness. Create a second one on the other wing to stretch them.', cue: 'Two-weakness strategy.', coachBonus: 0, detectable: false },
    'P-46': { name: 'Trade When It Improves Your Position', shortName: 'Exchanges', abbr: 'P-46', correction: 'Do not trade automatically. Trade when it gives you a better structure or more active piece.', cue: 'Trade only for benefit.', coachBonus: 0, detectable: false },
    'P-47': { name: 'When Ahead, Simplify Safely',      shortName: 'Simplify',    abbr: 'P-47', correction: 'A material advantage converts more reliably in simplified positions. Trade into clarity.', cue: 'Win by simplifying.', coachBonus: 0, detectable: false },
    'P-48': { name: 'When Attacking, Avoid Trading Attackers', shortName: 'Keep Attack', abbr: 'P-48', correction: 'Every trade eases the defense. When pressing an attack, keep your attacking pieces.', cue: 'Do not dilute the attack.', coachBonus: 0, detectable: false },
    'P-49': { name: 'When Worse, Keep Complexity Only With Counterplay', shortName: 'Counterplay', abbr: 'P-49', correction: 'Do not complicate a lost position for complexity alone. Complicate only if it creates real counterplay.', cue: 'Complexity needs counterplay.', coachBonus: 0, detectable: false },
    'P-50': { name: 'Exchange Decisions Depend on Structure', shortName: 'Structure', abbr: 'P-50', correction: 'Which pieces to trade depends on the pawn structure. Trade the pieces your structure does not favor.', cue: 'Structure dictates trades.', coachBonus: 0, detectable: false },
    'P-51': { name: 'Activate the King Early in Endgames', shortName: 'King Activity', abbr: 'P-51', correction: 'In the endgame the king is a fighting piece. Activate it immediately.', cue: 'King to center in endings.', coachBonus: 0, detectable: false },
    'P-52': { name: 'Put Rooks Behind Passed Pawns',     shortName: 'Rook Behind Pawn', abbr: 'P-52', correction: 'Both your passed pawns and the opponent\'s are best contested with rooks behind them.', cue: 'Rooks behind passers.', coachBonus: 0, detectable: false },
    'P-53': { name: 'Cut Off the Enemy King With Rook Activity', shortName: 'Cut Off King', abbr: 'P-53', correction: 'A rook on the 6th rank cuts off the enemy king and often decides king-and-pawn endings.', cue: 'Cut the king off.', coachBonus: 0, detectable: false },
    'P-54': { name: 'Opposition and Key Squares Rule Pawn Endings', shortName: 'Opposition', abbr: 'P-54', correction: 'In K+P endgames, opposition and key squares determine everything. Know the geometry.', cue: 'Opposition matters.', coachBonus: 0, detectable: false },
    'P-55': { name: 'Rook Activity Often Beats Pawn Grabbing', shortName: 'Rook Activity', abbr: 'P-55', correction: 'An active rook is often worth more than the pawn it could grab. Activity first.', cue: 'Active rook > extra pawn.', coachBonus: 0, detectable: false },
    'P-56': { name: 'Convert by Technique: Improve, Restrict, Break Through', shortName: 'Conversion', abbr: 'P-56', correction: 'Winning positions are converted in three steps: improve your pieces, restrict the opponent, then break through.', cue: 'Improve → Restrict → Break.', coachBonus: 0, detectable: false },
    'P-57': { name: 'Beware Stalemate and Fortress Tricks', shortName: 'Stalemate', abbr: 'P-57', correction: 'A winning position can be thrown away by stalemate or an unexpected fortress. Calculate to the end.', cue: 'Check for stalemate.', coachBonus: 0, detectable: false },
    'P-58': { name: 'Trade Only Into a Known Winning Method', shortName: 'Endgame Trade', abbr: 'P-58', correction: 'Before simplifying to an endgame, verify it is a winning endgame, not just a material-up position.', cue: 'Know the endgame before trading.', coachBonus: 0, detectable: false },
    'P-60': { name: 'Study Based on Your Own Error Clusters', shortName: 'Error Study', abbr: 'P-60', correction: 'Generic study is less efficient than diagnosis-driven study. Train against your own recurring mistakes.', cue: 'Study your errors.', coachBonus: 0, detectable: false },
  },

  // ── Tag → P-Code Mapping ─────────────────────────────────────────────────
  // DB step tags that correlate with specific P-Code violations.
  // Used by weightedPick() in Coach Mode to apply coaching bonus to candidate moves.
  // Coarse-grained by design — a trap tag correlates with LPDO, not guarantees it.
  tagToPcodes: {
    'trap':   ['P-13', 'P-11'],  // traps involve loose pieces and forcing move sequences
    'rule':   ['P-11', 'P-14'],  // rule steps enforce forcing-move and defense-verify discipline
    'core':   ['P-02', 'P-23'],  // mainline steps often involve key king safety decisions
    'plan':   ['P-23', 'P-13'],  // plan moves create structural tension and piece coordination
    'theory': [],                 // neutral — no coaching bias
    'odd':    ['P-59'],          // unusual moves test time-pressure verification habits
  },

};

// ── Convenience accessors ────────────────────────────────────────────────────

/**
 * Get the coaching bonus for a given tag, based on the user's weakness ranking.
 * Returns 0 if the tag maps to no active weakness.
 * @param {string} tag  — DB annotation tag ('trap', 'core', 'rule', etc.)
 * @returns {number}    — bonus weight to add to this move's effective weight
 */
function getTagCoachingBonus(tag) {
  const pcodeIds = WEAKNESS_MODEL.tagToPcodes[tag] || [];
  const topWeaknesses = WEAKNESS_MODEL.topWeaknesses;
  let bonus = 0;
  for (const pid of pcodeIds) {
    const rank = topWeaknesses.indexOf(pid); // 0 = rank 1, 4 = rank 5, -1 = not active
    if (rank === -1) continue;
    const pcode = WEAKNESS_MODEL.pcodes[pid];
    if (pcode) bonus += pcode.coachBonus;
  }
  return bonus;
}

/**
 * Get the P-Code object for a given ID.
 * @param {string} id  — e.g. 'P-13'
 * @returns {object|null}
 */
function getPCode(id) {
  return WEAKNESS_MODEL.pcodes[id] || null;
}

/**
 * Get the top N active (coaching-relevant) P-Codes in rank order.
 * @param {number} n
 * @returns {object[]}  — array of P-Code objects
 */
function getTopWeaknesses(n = 3) {
  return WEAKNESS_MODEL.topWeaknesses
    .slice(0, n)
    .map(id => ({ id, ...WEAKNESS_MODEL.pcodes[id] }))
    .filter(p => p.name); // guard against missing entries
}

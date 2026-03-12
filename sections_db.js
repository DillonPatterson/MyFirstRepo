// ══════════════════════════════════════════════════════════════════════════════
// SECTIONS DATABASE — Tactics, Middlegame, Endgame
// ══════════════════════════════════════════════════════════════════════════════

var TACTICS_DB = {
  // ── FORKS & DOUBLE ATTACKS ────────────────────────────────────────────────
  't_fork_knight': {
    category: 'Forks & Double Attacks', name: 'Knight Fork', theme: 'Forks', accent: '#ef4444', difficulty: 1,
    fen: '2q1k3/8/8/8/4N3/8/8/4K3 w - - 0 1',
    lines: [{ title: 'Royal Family Fork', badge: 'Geometry', m: [
      ['Start', 'The knight attacks in an L-shape, allowing it to hit multiple targets without entering their line of sight.', 'concept'],
      ['Nd6+', 'Check. The knight lands on d6, attacking the King on e8 and the Queen on c8 simultaneously.', 'key'],
      ['Kd7', 'The King must step out of check.', 'theory'],
      ['Nxc8', 'Win the Queen. Material advantage secured.', 'core'],
      ['Kxc8', 'Black recaptures, but the damage is done.', 'theory'],
      ['Kd2', 'White develops the king.', 'plan']
    ]}]
  },
  't_fork_pawn': {
    category: 'Forks & Double Attacks', name: 'Pawn Fork', theme: 'Forks', accent: '#ef4444', difficulty: 1,
    fen: '8/8/5k2/3b1n2/8/4P3/3K4/8 w - - 0 1',
    lines: [{ title: 'The Pawn Center Fork', badge: 'Tactic', m: [
      ['Start', 'Pawns are the cheapest pieces, making pawn forks devastating. A pawn attacking two minor pieces always wins material.', 'concept'],
      ['e4', 'The pawn steps forward, attacking both the d5 bishop and f5 knight.', 'key'],
      ['Nd6', 'Black moves the knight to safety.', 'theory'],
      ['exd5', 'White captures the bishop.', 'core'],
      ['Ne4+', 'Black checks the king.', 'theory'],
      ['Ke3', 'White centralizes.', 'plan']
    ]}]
  },
  't_fork_queen': {
    category: 'Forks & Double Attacks', name: 'Queen Fork', theme: 'Double Attacks', accent: '#f97316', difficulty: 2,
    fen: '8/8/4k3/8/2r5/8/1Q6/4K3 w - - 0 1',
    lines: [{ title: 'Geometric Dominance', badge: 'Fork', m: [
      ['Start', 'The Queen is the ultimate double-attack piece. Look for geometric alignments.', 'concept'],
      ['Qe2+', 'Check. The Queen attacks the King on e6 and the unprotected Rook on c4.', 'key'],
      ['Kd5', 'The King moves to safety.', 'theory'],
      ['Qxc4+', 'White wins the Rook cleanly.', 'core'],
      ['Kxc4', 'Black captures back if White blunders, but White is safe here.', 'theory'],
      ['Kd2', 'White is completely winning.', 'plan']
    ]}]
  },
  't_fork_bishop': {
    category: 'Forks & Double Attacks', name: 'Bishop Fork', theme: 'Forks', accent: '#f97316', difficulty: 2,
    fen: '8/8/8/8/4k1r1/8/6B1/4K3 w - - 0 1',
    lines: [{ title: 'Diagonal Strike', badge: 'Fork', m: [
      ['Start', 'Bishops can fork pieces on two different diagonals simultaneously, attacking a king and another piece at once.', 'concept'],
      ['Bf3+', 'The Bishop checks the King on e4 via one diagonal, and simultaneously attacks the Rook on g4 via the other.', 'key'],
      ['Ke5', 'The King moves off the diagonal.', 'theory'],
      ['Bxg4', 'White wins the Rook.', 'core'],
      ['Kd5', 'Black moves.', 'theory'],
      ['Kd2', 'White consolidates.', 'plan']
    ]}]
  },
  't_fork_rook': {
    category: 'Forks & Double Attacks', name: 'Rook Fork', theme: 'Double Attacks', accent: '#fbbf24', difficulty: 2,
    fen: '8/8/4k3/2n5/8/8/2R5/4K3 w - - 0 1',
    lines: [{ title: 'The Vertical Pin', badge: 'Fork', m: [
      ['Start', 'Rooks can attack multiple pieces on the same file or rank.', 'concept'],
      ['Re2+', 'Check. The Rook attacks the King, aiming at the Knight behind it.', 'key'],
      ['Kd5', 'The King steps away.', 'theory'],
      ['Re5+', 'The rook forks the King and Knight.', 'core'],
      ['Kd4', 'The King moves.', 'theory'],
      ['Rxc5', 'White wins the Knight.', 'plan']
    ]}]
  },

  // ── PINS & SKEWERS ────────────────────────────────────────────────────────
  't_pin_absolute': {
    category: 'Pins & Skewers', name: 'Absolute Pin', theme: 'Pins', accent: '#3b82f6', difficulty: 1,
    fen: '8/6k1/8/4r3/8/2B5/8/4K3 w - - 0 1',
    lines: [{ title: 'Pinning to the King', badge: 'Rule', m: [
      ['Start', 'An absolute pin occurs when moving an attacked piece would expose the King to check. Moving the pinned piece is illegal.', 'concept'],
      ['Bxe5+', 'The Bishop takes the Rook. Black could not move the Rook away because the King was trapped behind it.', 'key'],
      ['Kg6', 'The King steps away.', 'theory'],
      ['Bd4', 'White retreats safely.', 'plan'],
      ['Kf5', 'Black centralizes.', 'theory'],
      ['Ke2', 'White centralizes.', 'plan']
    ]}]
  },
  't_pin_relative': {
    category: 'Pins & Skewers', name: 'Relative Pin', theme: 'Pins', accent: '#3b82f6', difficulty: 2,
    fen: '8/3q2k1/2n5/8/B7/8/8/K7 w - - 0 1',
    lines: [{ title: 'Pinning to the Queen', badge: 'Tactic', m: [
      ['Start', 'A relative pin involves a piece pinned to a high-value target rather than the King. Moving it is legal, but disastrous.', 'concept'],
      ['Bxc6', 'White captures the pinned knight.', 'key'],
      ['Qxc6', 'Black recaptures.', 'theory'],
      ['Kb2', 'White improves the king.', 'plan'],
      ['Kf6', 'Black improves the king.', 'theory'],
      ['Kb3', 'White centralizes away from the c-file.', 'core']
    ]}]
  },
  't_skewer_rook': {
    category: 'Pins & Skewers', name: 'Rook Skewer', theme: 'Skewers', accent: '#eab308', difficulty: 2,
    fen: '8/8/8/8/4k3/8/7r/R3K3 b - - 0 1',
    lines: [{ title: 'Reverse Pin', badge: 'Skewer', m: [
      ['Start', 'A skewer is the inverse of a pin. The more valuable piece is in front, and when it is forced to move, the piece behind it is lost.', 'concept'],
      ['Rh1+', 'Black checks the White King from across the board. The King and the Rook on a1 are on the same rank.', 'key'],
      ['Ke2', 'The King is forced to step off the first rank to escape the check.', 'theory'],
      ['Rxa1', 'Black scoops the undefended Rook behind it.', 'core'],
      ['Kd2', 'White approaches.', 'theory'],
      ['Ra3', 'Black cuts off the king.', 'plan']
    ]}]
  },
  't_skewer_bishop': {
    category: 'Pins & Skewers', name: 'Bishop Skewer', theme: 'Skewers', accent: '#eab308', difficulty: 2,
    fen: '8/8/8/8/3k4/2q5/8/B3K3 w - - 0 1',
    lines: [{ title: 'Diagonal Skewer', badge: 'Skewer', m: [
      ['Start', 'The Bishop pierces through the King to hit the Queen.', 'concept'],
      ['Bxc3+', 'Check. White takes the Queen.', 'key'],
      ['Kxc3', 'The King recaptures.', 'theory'],
      ['Ke2', 'White develops the King.', 'plan'],
      ['Kd4', 'Black centralizes.', 'theory'],
      ['Kd2', 'White maintains opposition.', 'core']
    ]}]
  },
  't_skewer_queen': {
    category: 'Pins & Skewers', name: 'Queen Skewer', theme: 'Skewers', accent: '#eab308', difficulty: 3,
    fen: '3q4/8/3k4/8/8/8/8/3Q2K1 w - - 0 1',
    lines: [{ title: 'Long Range Skewer', badge: 'Tactic', m: [
      ['Start', 'A skewer hits a valuable piece, and when it moves, wins the piece behind it. Align your Queen with the enemy King and Queen on the same file.', 'concept'],
      ['Qd4+', 'White checks the King on d6. The Black Queen on d8 is directly behind it on the d-file.', 'key'],
      ['Kc6', 'The King is forced to step off the d-file.', 'theory'],
      ['Qxd8', 'White wins the Queen.', 'core'],
      ['Kd6', 'Black centralizes.', 'theory'],
      ['Kf2', 'White activates the King.', 'plan']
    ]}]
  },

  // ── DISCOVERIES & DOUBLE CHECKS ───────────────────────────────────────────
  't_discovery': {
    category: 'Discoveries', name: 'Discovered Attack', theme: 'Discoveries', accent: '#10b981', difficulty: 2,
    fen: '8/8/4k3/8/3q4/3B4/3R4/4K3 w - - 0 1',
    lines: [{ title: 'Masked Artillery', badge: 'Trap', m: [
      ['Start', 'A discovered attack happens when moving one piece unmasks an attack from a piece behind it.', 'concept'],
      ['Bc4+', 'The Bishop moves with check. Simultaneously, it unmasks the d2 Rook, which is now staring directly at the Black Queen on d4.', 'key'],
      ['Ke5', 'The King is forced to deal with the check.', 'theory'],
      ['Rxd4', 'White wins the Queen.', 'core'],
      ['Kxd4', 'Black recaptures.', 'theory'],
      ['Ba6', 'White saves the bishop.', 'plan']
    ]}]
  },
  't_double_check': {
    category: 'Discoveries', name: 'Double Check', theme: 'Discoveries', accent: '#10b981', difficulty: 3,
    fen: '7k/6R1/8/8/8/2B5/8/K7 w - - 0 1',
    lines: [{ title: 'The Ultimate Forcing Move', badge: 'Power', m: [
      ['Start', 'A double check happens via discovery. Because two pieces check the King at once, it cannot be blocked. The King MUST move.', 'concept'],
      ['Rh7+', 'The Rook moves, checking the King, and unmasks the Bishop on c3, which also checks the King.', 'key'],
      ['Kg8', 'The King is forced to flee.', 'theory'],
      ['Rh8+', 'White continues the attack.', 'plan'],
      ['Kf7', 'Black runs.', 'theory'],
      ['Kb2', 'White improves the king.', 'core']
    ]}]
  },
  't_windmill': {
    category: 'Discoveries', name: 'Windmill', theme: 'Discoveries', accent: '#34d399', difficulty: 5,
    fen: '8/1r6/8/2k5/3p4/8/1B6/1R4K1 w - - 0 1',
    lines: [{ title: 'Continuous Checks', badge: 'Pattern', m: [
      ['Start', 'A windmill sacrifices a piece to open a discovered attack, then uses the rook to harvest material with tempo.', 'concept'],
      ['Bxd4+', 'The Bishop captures the pawn with check. The King on c5 is attacked via the b3-diagonal.', 'key'],
      ['Kxd4', 'Black captures the Bishop.', 'theory'],
      ['Rxb7', 'White wins the Rook on b7. The windmill harvest is complete.', 'core'],
      ['Ke4', 'Black moves.', 'theory'],
      ['Rb5', 'White stabilizes with a decisive material advantage.', 'plan']
    ]}]
  },

  // ── SACRIFICES & TRAPS ────────────────────────────────────────────────────
  't_deflection': {
    category: 'Sacrifices & Traps', name: 'Deflection', theme: 'Deflection', accent: '#a855f7', difficulty: 3,
    fen: '8/8/4k3/1q6/8/8/1R6/1K1R4 w - - 0 1',
    lines: [{ title: 'Removing the Guard', badge: 'Sacrifice', m: [
      ['Start', 'Black\'s Queen on b5 defends against White\'s Rook taking it, but the King is the ONLY defender. If we deflect the King, the Queen falls.', 'concept'],
      ['Rd6+', 'Sacrifice the Rook. White forces the Black King to make a decision.', 'key'],
      ['Kxd6', 'Black accepts the sacrifice, but the King has now abandoned the defense of the b5 Queen.', 'theory'],
      ['Rxb5', 'White wins the Queen for a Rook.', 'core'],
      ['Kc6', 'Black attacks the rook.', 'theory'],
      ['Rh5', 'White retreats safely.', 'plan']
    ]}]
  },
  't_decoy': {
    category: 'Sacrifices & Traps', name: 'Decoy', theme: 'Decoy', accent: '#ec4899', difficulty: 3,
    fen: '8/8/2k5/2q5/8/2R5/8/4K3 w - - 0 1',
    lines: [{ title: 'Fatal Attraction', badge: 'Trap', m: [
      ['Start', 'A decoy forces an enemy piece (often the King) onto a poisoned square where it can be attacked.', 'concept'],
      ['Rxc5+', 'White sacrifices the Rook to pull the King onto c5.', 'key'],
      ['Kxc5', 'Black King takes the Rook, but is now completely exposed and out of position.', 'theory'],
      ['Kd2', 'White walks up.', 'plan'],
      ['Kd4', 'Black centralizes.', 'theory'],
      ['Ke2', 'White maintains opposition.', 'core']
    ]}]
  },
  't_interference': {
    category: 'Sacrifices & Traps', name: 'Interference', theme: 'Interference', accent: '#06b6d4', difficulty: 3,
    fen: '3r2k1/5ppp/8/8/8/2Q5/5PPP/6K1 w - - 0 1',
    lines: [{ title: 'Blocking the Guard', badge: 'Tactic', m: [
      ['Start', 'Interference occurs when you place a piece between an attacking piece and its target.', 'concept'],
      ['Qc7', 'White attacks the Rook on d8.', 'plan'],
      ['Re8', 'Black moves the rook to safety.', 'theory'],
      ['Qd7', 'White places the Queen directly in front of the Rook, interfering with its control of the back rank.', 'key'],
      ['Rf8', 'Black retreats.', 'theory'],
      ['Qc7', 'White repeats the threat.', 'core']
    ]}]
  },
  't_overloading': {
    category: 'Sacrifices & Traps', name: 'Overloading', theme: 'Overloading', accent: '#fbbf24', difficulty: 2,
    fen: '3r2k1/pp1q1ppp/8/8/8/3Q4/PP3PPP/4R1K1 w - - 0 1',
    lines: [{ title: 'Too Many Jobs', badge: 'Tactic', m: [
      ['Start', 'The Black Queen on d7 is defending the Rook on d8 from mate, but is also attacked by the White Queen.', 'concept'],
      ['Qxd7', 'White forces the issue. The Queen must recapture.', 'key'],
      ['Rxd7', 'The Rook leaves the back rank to save the Queen.', 'theory'],
      ['Re8#', 'Checkmate. The Rook was overloaded.', 'core']
    ]}]
  },
  't_xray': {
    category: 'Sacrifices & Traps', name: 'X-Ray Attack', theme: 'X-Ray', accent: '#38bdf8', difficulty: 3,
    fen: '3r2k1/p2r1ppp/8/3Q4/8/8/P4PPP/3R2K1 w - - 0 1',
    lines: [{ title: 'Seeing Through Pieces', badge: 'Tactic', m: [
      ['Start', 'An X-Ray attack defends a piece through an enemy piece.', 'concept'],
      ['Qxd7', 'White sacrifices the Queen, knowing the d1 Rook is looking through the Black Rook on d7.', 'key'],
      ['Rxd7', 'Black recaptures.', 'theory'],
      ['Rxd7', 'White recaptures. The X-Ray defense held.', 'core'],
      ['Kf8', 'Black runs the king.', 'theory'],
      ['Kf1', 'White brings the king.', 'plan']
    ]}]
  },
  't_undermining': {
    category: 'Sacrifices & Traps', name: 'Undermining', theme: 'Undermining', accent: '#f472b6', difficulty: 2,
    fen: '8/8/8/2k5/1n6/8/1R6/1K6 w - - 0 1',
    lines: [{ title: 'Removing the Defender', badge: 'Tactic', m: [
      ['Start', 'Undermining simply means destroying the piece that is defending your target.', 'concept'],
      ['Rxb4', 'White eliminates the Knight on b4.', 'key'],
      ['Kxb4', 'Black recaptures.', 'theory'],
      ['Kc2', 'White develops.', 'plan'],
      ['Kc4', 'Black pushes.', 'theory'],
      ['Kd2', 'White opposes.', 'core']
    ]}]
  },
  't_clearance': {
    category: 'Sacrifices & Traps', name: 'Clearance Sacrifice', theme: 'Clearance', accent: '#e879f9', difficulty: 3,
    fen: 'k7/ppp5/8/8/8/2Q5/8/1R5K w - - 0 1',
    lines: [{ title: 'Making Room', badge: 'Sacrifice', m: [
      ['Start', 'A clearance sacrifice deliberately gives up a piece just to vacate a specific square or open a file.', 'concept'],
      ['Rxb7', 'White sacs the Rook to tear open the b-file.', 'key'],
      ['Kxb7', 'Black takes.', 'theory'],
      ['Qc7+', 'White checks.', 'plan'],
      ['Ka6', 'King runs.', 'theory'],
      ['Qb7#', 'Mate.', 'core']
    ]}]
  },

  // ── MATING NETS ───────────────────────────────────────────────────────────
  't_smothered': {
    category: 'Mating Nets', name: 'Smothered Mate', theme: 'Checkmate Patterns', accent: '#ef4444', difficulty: 4,
    fen: 'r1bq1r1k/pppp2pp/2n5/3Qp1N1/2B1P3/8/PPPP1PPP/R1B1K2R w KQ - 0 1',
    lines: [{ title: 'Morphy\'s Pattern', badge: 'Mate', m: [
      ['Start', 'The Queen and Knight coordinate to box the King in with its own pieces.', 'concept'],
      ['Nf7+', 'Check. The King is forced into the corner.', 'plan'],
      ['Kg8', 'Forced.', 'theory'],
      ['Nh6+', 'Double check. Both the Knight on h6 and the Queen on d5 are attacking. The King must move.', 'key'],
      ['Kh8', 'Forced back into the corner.', 'theory'],
      ['Qg8+', 'The Queen sacrifice. Black cannot take with the King because the Knight protects g8.', 'trap'],
      ['Rxg8', 'Black\'s Rook is forced to take, sealing the King\'s only escape square.', 'theory'],
      ['Nf7#', 'Checkmate. The King is smothered by its own pieces.', 'key']
    ]}]
  },
  't_backrank': {
    category: 'Mating Nets', name: 'Back Rank Mate', theme: 'Checkmate Patterns', accent: '#ef4444', difficulty: 1,
    fen: '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1',
    lines: [{ title: 'The Corridor', badge: 'Mate', m: [
      ['Start', 'The Black King is trapped behind its own pawns. The back rank is fatally weak.', 'concept'],
      ['Re8#', 'The Rook swings to the back rank. The game is over.', 'key']
    ]}]
  },
  't_mating_net': {
    category: 'Mating Nets', name: 'Mating Net', theme: 'Checkmate Patterns', accent: '#ef4444', difficulty: 3,
    fen: '8/1R6/6k1/5p2/5K2/8/8/8 w - - 0 1',
    lines: [{ title: 'Weaving the Web', badge: 'Mate', m: [
      ['Start', 'A mating net involves surrounding the enemy King so it cannot escape, even if it isn\'t currently in check.', 'concept'],
      ['Rb6+', 'Cut the King off.', 'key'],
      ['Kh5', 'Black steps away.', 'theory'],
      ['Kxf5', 'White tightens the net by taking the pawn.', 'plan'],
      ['Kh4', 'Black is running out of space.', 'theory'],
      ['Rg6', 'The net is closed. Checkmate will follow.', 'core']
    ]}]
  },
  't_hook_mate': {
    category: 'Mating Nets', name: 'Hook Mate', theme: 'Checkmate Patterns', accent: '#ef4444', difficulty: 3,
    fen: '6k1/5p1p/6p1/5N2/8/8/8/2R3K1 w - - 0 1',
    lines: [{ title: 'Rook and Knight Connect', badge: 'Mate', m: [
      ['Start', 'The rook and knight combine with an enemy pawn blocking the king\'s escape.', 'concept'],
      ['Rc8#', 'The rook delivers mate, guarded by the knight.', 'key']
    ]}]
  },
  't_anastasia_mate': {
    category: 'Mating Nets', name: 'Anastasia\'s Mate', theme: 'Checkmate Patterns', accent: '#ef4444', difficulty: 4,
    fen: '7k/5N1p/8/8/8/8/8/6KR w - - 0 1',
    lines: [{ title: 'The H-File Kill', badge: 'Mate', m: [
      ['Start', 'A classic mating net where the knight covers the escape squares on the g-file while the rook delivers mate on the h-file.', 'concept'],
      ['Rxh7#', 'The rook delivers checkmate, supported by the knight which prevents the king from escaping to g8.', 'key']
    ]}]
  }
};

var MIDDLEGAME_DB = {
  // ── PAWN STRUCTURES ───────────────────────────────────────────────────────
  'mg_pawn_break': {
    category: 'Pawn Structures', name: 'Pawn Breaks', theme: 'Pawn Structure', accent: '#eab308', difficulty: 2,
    fen: 'r1bq1rk1/pp1nbppp/2p1pn2/3p4/2PP4/2NBPN2/PP3PPP/R1BQ1RK1 w - - 0 8',
    lines: [{ title: 'Opening the Center', badge: 'Structure', m: [
      ['Start', 'In closed positions, you must use pawns to pry open lines for your pieces.', 'concept'],
      ['e4', 'The classic e4 break in the QGD. It forces Black to resolve the central tension.', 'key'],
      ['dxe4', 'Black captures.', 'theory'],
      ['Nxe4', 'White\'s pieces burst into life. The e-file is half-open.', 'plan'],
      ['Nxe4', 'Black trades.', 'theory'],
      ['Bxe4', 'White centralizes the bishop.', 'core']
    ]}]
  },
  'mg_minority_attack': {
    category: 'Pawn Structures', name: 'Minority Attack', theme: 'Pawn Structure', accent: '#f97316', difficulty: 3,
    fen: 'r1bq1rk1/pp1n1ppp/2pb1n2/3p4/2PP4/1PN2NP1/P3PPBP/R1BQ1RK1 w - - 0 9',
    lines: [{ title: 'Queenside Storm', badge: 'Maneuver', m: [
      ['Start', 'The minority attack involves pushing two pawns against three to create a permanent weakness in the opponent\'s structure.', 'concept'],
      ['b4', 'White begins the march. The goal is to reach b5 and force a trade on c6.', 'plan'],
      ['a6', 'Black attempts to slow it down.', 'theory'],
      ['a4', 'White reinforces the push. The structural damage is inevitable.', 'key'],
      ['Re8', 'Black develops.', 'theory'],
      ['b5', 'White executes the break.', 'core']
    ]}]
  },
  'mg_iqp': {
    category: 'Pawn Structures', name: 'Isolated Queen Pawn', theme: 'Pawn Structure', accent: '#3b82f6', difficulty: 3,
    fen: 'r1bq1rk1/pp3ppp/2n1pn2/3p4/2P5/P1N1PN2/1P3PPP/R2QKB1R w KQ - 1 10',
    lines: [{ title: 'Blockade and Pressure', badge: 'Structure', m: [
      ['Start', 'An isolated pawn has no friendly pawns on adjacent files to defend it. It is a dynamic strength but an endgame weakness.', 'concept'],
      ['cxd5', 'White resolves the tension to isolate Black\'s d-pawn.', 'plan'],
      ['exd5', 'Black recaptures. The d5 pawn is now officially isolated.', 'theory'],
      ['Be2', 'White will blockade the pawn by placing a knight on d4.', 'core'],
      ['Bg4', 'Black develops actively.', 'theory'],
      ['O-O', 'White secures the king.', 'plan']
    ]}]
  },
  'mg_hanging_pawns': {
    category: 'Pawn Structures', name: 'Hanging Pawns', theme: 'Pawn Structure', accent: '#ef4444', difficulty: 3,
    fen: 'r1bq1rk1/pp3ppp/2n2n2/2pp4/8/P1N1PN2/1P2BPPP/R2Q1RK1 w - - 0 11',
    lines: [{ title: 'Provoking the Advance', badge: 'Structure', m: [
      ['Start', 'Hanging pawns (c5 and d5) control space but are vulnerable to attack. The goal is to force one to advance so the other becomes backward.', 'concept'],
      ['Na4', 'White immediately attacks the c5 pawn.', 'key'],
      ['c4', 'Black is forced to push to defend it.', 'theory'],
      ['b3', 'White undermines the advanced pawn. The structure is crumbling.', 'core'],
      ['cxb3', 'Black takes.', 'theory'],
      ['Qxb3', 'White recaptures, leaving the d5 pawn isolated.', 'plan']
    ]}]
  },
  'mg_weak_color': {
    category: 'Pawn Structures', name: 'Weak Color Complex', theme: 'Pawn Structure', accent: '#c084fc', difficulty: 4,
    fen: 'r2q1rk1/pp2ppbp/3p1np1/2pP4/4P3/2N2N2/PP2BPPP/R1BQ1RK1 w - - 0 10',
    lines: [{ title: 'Exploiting Dark Squares', badge: 'Strategy', m: [
      ['Start', 'When a player pushes pawns to one color, the opposite colored squares become weak. Black\'s pawns on c5, d6, e7 make the dark squares weak.', 'concept'],
      ['Bg5', 'White targets the f6 knight, putting pressure on the dark squares.', 'key'],
      ['h6', 'Black tries to kick the bishop.', 'theory'],
      ['Be3', 'White retreats but maintains the diagonal. The dark squares remain soft.', 'core'],
      ['a6', 'Black prepares b5.', 'theory'],
      ['a4', 'White stops the queenside play.', 'plan']
    ]}]
  },
  'mg_pawn_chain': {
    category: 'Pawn Structures', name: 'Attacking the Base', theme: 'Pawn Structure', accent: '#f59e0b', difficulty: 2,
    fen: 'r1bq1rk1/pp2npbp/2n1p1p1/2ppP3/3P4/2P2NP1/PP3PBP/RNBQ1RK1 w - - 1 9',
    lines: [{ title: 'Striking the Root', badge: 'Rule', m: [
      ['Start', 'In closed pawn chains, you must attack the base of the chain, not the head.', 'concept'],
      ['c4', 'White attacks the base of Black\'s d5 pawn.', 'key'],
      ['dxc4', 'Black captures.', 'theory'],
      ['Na3', 'White will recapture and maintain central pressure.', 'plan'],
      ['b6', 'Black defends.', 'theory'],
      ['Nxc4', 'White restores the material balance.', 'core']
    ]}]
  },
  'mg_doubled_pawns': {
    category: 'Pawn Structures', name: 'Doubled Pawns', theme: 'Pawn Structure', accent: '#22d3ee', difficulty: 3,
    fen: 'r1bq1rk1/ppp2ppp/2n2n2/3p4/1bPP4/2N1PN2/PP1B1PPP/R2QKB1R w KQ - 3 7',
    lines: [{ title: 'Accepting the Weakness', badge: 'Tradeoff', m: [
      ['Start', 'Doubled pawns are a structural weakness, but they often come with compensation like the bishop pair or open files.', 'concept'],
      ['a3', 'White forces the bishop to decide.', 'plan'],
      ['Bxc3', 'Black trades.', 'theory'],
      ['bxc3', 'White accepts the doubled pawns to keep the bishop pair.', 'key'],
      ['Re8', 'Black develops.', 'theory'],
      ['c5', 'White advances to activate the pawn structure.', 'core']
    ]}]
  },

  // ── PIECE ACTIVITY ────────────────────────────────────────────────────────
  'mg_outpost': {
    category: 'Piece Activity', name: 'Central Outpost', theme: 'Piece Placement', accent: '#10b981', difficulty: 2,
    fen: 'r1bq1rk1/pp2ppbp/2np1np1/2p5/4P3/2NP1NP1/PPP1PPBP/R1BQ1RK1 w - - 0 7',
    lines: [{ title: 'Anchoring the Knight', badge: 'Strategy', m: [
      ['Start', 'An outpost is a square (usually on the 4th, 5th, or 6th rank) protected by a pawn that cannot be attacked by enemy pawns.', 'concept'],
      ['Nd5', 'White anchors the knight on d5. Black has no c-pawn or e-pawn to kick it away.', 'key'],
      ['Nxd5', 'Black decides to trade to relieve the pressure.', 'theory'],
      ['exd5', 'White recaptures, gaining a permanent space advantage.', 'core'],
      ['Nb8', 'Black retreats the knight to re-route.', 'theory'],
      ['c3', 'White solidifies the center.', 'plan']
    ]}]
  },
  'mg_bishop_pair': {
    category: 'Piece Activity', name: 'The Bishop Pair', theme: 'Piece Activity', accent: '#a855f7', difficulty: 2,
    fen: 'r1bq1rk1/ppp2ppp/2n1pn2/3p4/1bPP4/2N1PN2/PP2BPPP/R1BQK2R w KQ - 4 6',
    lines: [{ title: 'Opening the Diagonals', badge: 'Advantage', m: [
      ['Start', 'The bishop pair is an objective advantage in open positions. You must alter the pawn structure to open diagonals for them.', 'concept'],
      ['a3', 'Force the issue. Ask the bishop what it intends to do.', 'plan'],
      ['Bxc3+', 'Black trades bishop for knight.', 'theory'],
      ['bxc3', 'White accepts doubled pawns. In return, White holds the bishop pair.', 'core'],
      ['Re8', 'Black activates the rook.', 'theory'],
      ['O-O', 'White castles.', 'plan']
    ]}]
  },
  'mg_good_bad_bishop': {
    category: 'Piece Activity', name: 'Good vs Bad Bishop', theme: 'Piece Activity', accent: '#22d3ee', difficulty: 2,
    fen: 'r1b1k2r/pp1p1ppp/2p1pn2/q7/2PP4/2P1P3/P1Q2PPP/R1B1KB1R w KQkq - 1 10',
    lines: [{ title: 'Fixing the Structure', badge: 'Restriction', m: [
      ['Start', 'A bad bishop is restricted by its own pawns. You want to place your pawns on the opposite color of your remaining bishop.', 'concept'],
      ['Bd3', 'White develops the good bishop to an active diagonal.', 'plan'],
      ['d5', 'Black strikes the center.', 'theory'],
      ['c5', 'White closes the queenside, permanently fixing Black\'s c6 pawn on a light square.', 'key'],
      ['O-O', 'Black castles.', 'theory'],
      ['O-O', 'White castles.', 'plan']
    ]}]
  },
  'mg_open_file': {
    category: 'Piece Activity', name: 'Open File Control', theme: 'Piece Activity', accent: '#14b8a6', difficulty: 2,
    fen: 'r4rk1/pp1q1ppp/2n1pn2/3p4/3P4/2N1PN2/PP3PPP/R2Q1RK1 w - - 0 1',
    lines: [{ title: 'Rook Penetration', badge: 'Plan', m: [
      ['Start', 'An open file has no pawns on it. It is a highway for your rooks to enter the enemy position.', 'concept'],
      ['Rac1', 'White places a rook on the open c-file.', 'plan'],
      ['Rfc8', 'Black challenges the file.', 'theory'],
      ['Rc2', 'White lifts the rook to make room to double them.', 'key'],
      ['h6', 'Black makes luft.', 'theory'],
      ['Qd3', 'White repositions the Queen to free the first rank for rook doubling.', 'core']
    ]}]
  },
  'mg_7th_rank': {
    category: 'Piece Activity', name: '7th Rank Penetration', theme: 'Piece Activity', accent: '#f59e0b', difficulty: 3,
    fen: '8/1r3pkp/4p1p1/8/8/4P1P1/R4P1P/6K1 b - - 0 1',
    lines: [{ title: 'The Pig on the 7th', badge: 'Advantage', m: [
      ['Start', 'A rook on the 7th rank (or 2nd rank for Black) is extremely powerful because it attacks the base of the enemy pawn chain and cuts off the king.', 'concept'],
      ['Rb2', 'Black\'s rook penetrates to the 2nd rank.', 'key'],
      ['Kg2', 'White\'s king steps up.', 'theory'],
      ['h5', 'Black secures the position.', 'core'],
      ['h4', 'White tries to break the bind.', 'theory'],
      ['Kf6', 'Black centralizes the king.', 'plan']
    ]}]
  },
  'mg_improving_worst': {
    category: 'Piece Activity', name: 'Improving Worst Piece', theme: 'Maneuver', accent: '#3b82f6', difficulty: 3,
    fen: '8/8/4k3/8/8/1N6/8/4K3 w - - 0 1',
    lines: [{ title: 'Finding a Job', badge: 'Strategy', m: [
      ['Start', 'If you don\'t know what to do, find your least active piece and put it on a better square.', 'concept'],
      ['Nc5+', 'The knight on b3 was doing nothing. Now it checks the King and moves toward the center.', 'key'],
      ['Kd6', 'Black responds.', 'theory'],
      ['Nd3', 'The knight is now centrally placed and controls key squares.', 'core'],
      ['Ke6', 'Black centralizes.', 'theory'],
      ['Ke2', 'White centralizes.', 'plan']
    ]}]
  },
  'mg_centralizing_king': {
    category: 'Piece Activity', name: 'Centralizing the King', theme: 'Transition', accent: '#64748b', difficulty: 2,
    fen: '8/8/8/4k3/4P3/4K3/8/8 w - - 0 1',
    lines: [{ title: 'The Active King', badge: 'Endgame', m: [
      ['Start', 'As the middlegame transitions to the endgame, the King transforms from a liability to be hidden into an active attacking piece.', 'concept'],
      ['Kd3', 'White centralizes the King to support the pawn.', 'plan'],
      ['Ke6', 'Black maintains opposition.', 'theory'],
      ['Kd4', 'White steps up, claiming space. The King leads the charge.', 'key'],
      ['Kd6', 'Black holds the block.', 'theory'],
      ['Kc4', 'White angles for the queenside.', 'plan']
    ]}]
  },

  // ── SPACE & DEFENSE ───────────────────────────────────────────────────────
  'mg_space_advantage': {
    category: 'Space & Defense', name: 'Space Advantage', theme: 'Strategy', accent: '#6366f1', difficulty: 2,
    fen: 'r1bq1rk1/pp2npbp/2n1p1p1/2pp4/4P3/2NP1NP1/PPP2PBP/R1BQR1K1 w - - 1 9',
    lines: [{ title: 'The Pawn Wedge', badge: 'Restriction', m: [
      ['Start', 'A space advantage gives your pieces room to maneuver while suffocating the opponent. Do not trade pieces when you have more space.', 'concept'],
      ['e5', 'White drives the pawn forward, creating a permanent wedge that restricts Black\'s kingside pieces.', 'key'],
      ['d4', 'Black tries to gain space in the center.', 'theory'],
      ['Ne4', 'White\'s knight finds a beautiful central post, utilizing the space provided by the e5 pawn.', 'core'],
      ['b6', 'Black tries to find counterplay.', 'theory'],
      ['Bg5', 'White continues to apply pressure.', 'plan']
    ]}]
  },
  'mg_blockade': {
    category: 'Space & Defense', name: 'The Blockade', theme: 'Defense', accent: '#f43f5e', difficulty: 3,
    fen: 'r1bq1rk1/pp3ppp/2n1pn2/3pP3/8/P1NBPN2/1P3PPP/R2QK2R b KQ - 0 10',
    lines: [{ title: 'Stopping the Pawn', badge: 'Block', m: [
      ['Start', 'The best piece to blockade an enemy pawn is the knight. It stops the pawn and attacks squares behind enemy lines.', 'concept'],
      ['Ne4', 'Black jumps the knight directly in front of the e5 pawn.', 'key'],
      ['Nxe4', 'White trades.', 'theory'],
      ['dxe4', 'Black\'s new pawn replaces the blockade, neutralizing the immediate threat of White\'s space advantage.', 'core'],
      ['O-O', 'White castles.', 'theory'],
      ['f5', 'Black secures the new structure.', 'plan']
    ]}]
  },
  'mg_opposite_castling': {
    category: 'Space & Defense', name: 'Opposite Castling', theme: 'Attacking', accent: '#ec4899', difficulty: 3,
    fen: 'r1bq1rk1/pp2ppbp/2np1np1/8/3NP3/2N1BP2/PPPQ2PP/2KR1B1R b - - 0 9',
    lines: [{ title: 'The Pawn Storm Race', badge: 'Attack', m: [
      ['Start', 'When kings castle on opposite sides, it becomes a pawn race. You throw pawns at the enemy king because your own king is safe across the board.', 'concept'],
      ['Qa5', 'Black prepares the queenside attack.', 'plan'],
      ['h4', 'White immediately launches the h-pawn. Speed is everything.', 'key'],
      ['Bd7', 'Black develops.', 'theory'],
      ['h5', 'The storm continues. White intends to open the h-file for the rook.', 'core'],
      ['Rfc8', 'Black continues the queenside attack.', 'theory']
    ]}]
  },
  'mg_center_control': {
    category: 'Space & Defense', name: 'Center Control', theme: 'Strategy', accent: '#8b5cf6', difficulty: 1,
    fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',
    lines: [{ title: 'Fighting for the Middle', badge: 'Core', m: [
      ['Start', 'The center of the board (d4, e4, d5, e5) is the high ground. Pieces placed here control more squares than on the edges.', 'concept'],
      ['e5', 'Black immediately fights for the center.', 'plan'],
      ['Nf3', 'White develops while attacking the center.', 'theory'],
      ['Nc6', 'Black develops while defending the center. Proper classical chess.', 'key'],
      ['Bc4', 'White develops.', 'theory'],
      ['Bc5', 'Black develops.', 'plan']
    ]}]
  },
  'mg_prophylaxis': {
    category: 'Space & Defense', name: 'Prophylaxis', theme: 'Defense', accent: '#10b981', difficulty: 4,
    fen: 'r1bq1rk1/pppp1ppp/2n2n2/4p3/1bB1P3/2N2N2/PPPP1PPP/R1BQ1RK1 w - - 0 6',
    lines: [{ title: 'Preventing the Threat', badge: 'Strategy', m: [
      ['Start', 'Prophylaxis means anticipating your opponent\'s plan and stopping it before they can execute it.', 'concept'],
      ['h3', 'White plays h3 to prevent Bg4, which would pin the f3 knight.', 'key'],
      ['d6', 'Black develops normally.', 'theory'],
      ['d3', 'White solidifies the center. The position is stable.', 'core'],
      ['a6', 'Black prepares b5.', 'theory'],
      ['a3', 'White creates a retreat square for the bishop.', 'plan']
    ]}]
  },
  'mg_pawn_storm': {
    category: 'Space & Defense', name: 'The Pawn Storm', theme: 'Attacking', accent: '#ef4444', difficulty: 3,
    fen: 'r1b1k2r/pppp1ppp/2n2n2/4p3/4P3/2N2N2/PPPP1PPP/R1BQ1RK1 b kq - 0 6',
    lines: [{ title: 'Crashing the Gates', badge: 'Attack', m: [
      ['Start', 'A pawn storm uses multiple pawns to tear open the files surrounding the enemy king.', 'concept'],
      ['g5', 'Black launches the g-pawn. The intent is clear: rip open the kingside.', 'key'],
      ['d4', 'White tries to counterattack in the center.', 'theory'],
      ['g4', 'Black kicks the defending knight away. The storm has arrived.', 'core'],
      ['Ne1', 'White retreats.', 'theory'],
      ['h5', 'Black reinforces the attack.', 'plan']
    ]}]
  },
  'mg_squeezing': {
    category: 'Space & Defense', name: 'Squeezing', theme: 'Strategy', accent: '#f59e0b', difficulty: 4,
    fen: '8/8/8/4k3/2P1P3/4K3/8/8 w - - 0 1',
    lines: [{ title: 'Taking Oxygen', badge: 'Advantage', m: [
      ['Start', 'Squeezing means slowly improving your position while taking away all active plans from your opponent.', 'concept'],
      ['c5', 'White takes away the d6 square.', 'plan'],
      ['Ke6', 'Black waits.', 'theory'],
      ['Kd4', 'White steps up. Black is running out of squares.', 'key'],
      ['Kd7', 'Black holds the opposition.', 'theory'],
      ['Kd5', 'White maintains the squeeze.', 'plan']
    ]}]
  },
  'mg_positional_sac': {
    category: 'Space & Defense', name: 'Positional Sacrifice', theme: 'Sacrifice', accent: '#ef4444', difficulty: 5,
    fen: '8/8/8/3k4/1r6/4P3/1B6/4K3 w - - 0 1',
    lines: [{ title: 'Long Term Comp', badge: 'Advanced', m: [
      ['Start', 'A positional sacrifice gives up material not for an immediate tactical win, but for long-term structural dominance.', 'concept'],
      ['Bd4', 'White sacrifices the bishop to permanently blockade the dark squares.', 'key'],
      ['Rxd4', 'Black accepts.', 'theory'],
      ['exd4', 'White recaptures. White is down an exchange, but Black\'s King is completely paralyzed by the pawn structure.', 'core'],
      ['Kxd4', 'Black captures the pawn, but the king is now exposed in the center.', 'theory'],
      ['Kd2', 'White centralizes. The blockade has bought a winning endgame initiative.', 'plan']
    ]}]
  }
};

var ENDGAME_DB = {
  // ── [QUEEN ENDGAMES] ─────────────────────────────────────────────────────
  'eg_mate_kq': {
    category: '[Queen Endgames]', name: 'Queen vs King Mate', theme: 'Basic Mates', accent: '#10b981', difficulty: 1,
    fen: 'k7/8/8/8/8/8/1Q6/1K6 w - - 0 1',
    lines: [{ title: 'The Box Method', badge: 'Mechanic', m: [
      ['Start', 'The Queen cuts off squares like a fence. Walk your King up to support her while she shrinks the box.', 'concept'],
      ['Kc2', 'The King begins the march.', 'plan'],
      ['Ka7', 'Black paces.', 'theory'],
      ['Kc3', 'King moves up.', 'plan'],
      ['Ka8', 'Black paces.', 'theory'],
      ['Kc4', 'King moves up.', 'plan'],
      ['Ka7', 'Black paces.', 'theory'],
      ['Kc5', 'King moves up.', 'plan'],
      ['Ka8', 'Black paces.', 'theory'],
      ['Kc6', 'The King is perfectly positioned.', 'key'],
      ['Ka7', 'Black is trapped.', 'theory'],
      ['Qb7#', 'Checkmate.', 'core']
    ]}]
  },
  'eg_queen_vs_rook': {
    category: '[Queen Endgames]', name: 'Queen vs Rook', theme: 'Queen Endgames', accent: '#10b981', difficulty: 4,
    fen: '8/8/3k4/8/8/8/1r6/4KQ2 w - - 0 1',
    lines: [{ title: 'Separation Tactic', badge: 'Win', m: [
      ['Start', 'The Queen wins against the Rook, but you must prevent fortresses by separating the Rook from its King with geometric checks.', 'concept'],
      ['Qf6+', 'Check. Forcing the King to move.', 'key'],
      ['Kd7', 'Black moves.', 'theory'],
      ['Qxb2', 'The separation fork was successful. White wins the Rook.', 'core'],
      ['Kd6', 'Black moves.', 'theory'],
      ['Qb5', 'White prepares the mate.', 'plan']
    ]}]
  },
  'eg_queen_perpetual': {
    category: '[Queen Endgames]', name: 'Perpetual Check', theme: 'Queen Endgames', accent: '#f43f5e', difficulty: 2,
    fen: '7k/5Q2/8/8/8/8/6q1/K7 b - - 0 1',
    lines: [{ title: 'The Bailout', badge: 'Draw', m: [
      ['Start', 'If you are losing material but have an active queen, look for a perpetual check to secure a draw.', 'concept'],
      ['Qh1+', 'Check.', 'key'],
      ['Ka2', 'White runs.', 'theory'],
      ['Qg2+', 'Check again.', 'plan'],
      ['Kb3', 'White runs further.', 'theory'],
      ['Qh3+', 'The checks will never stop. The King has nowhere to hide. Draw.', 'core']
    ]}]
  },
  'eg_queen_vs_pawn': {
    category: '[Queen Endgames]', name: 'Queen vs Pawn on 7th', theme: 'Queen Endgames', accent: '#3b82f6', difficulty: 3,
    fen: '8/8/8/8/8/8/p2Q4/1k1K4 w - - 0 1',
    lines: [{ title: 'Winning the Edge Pawn', badge: 'Win', m: [
      ['Start', 'Normally a pawn on the 7th rank draws against a Queen if the King is far away. But here, the White King is close enough to help.', 'concept'],
      ['Qd3+', 'Check to force the King.', 'plan'],
      ['Kb2', 'The King moves.', 'theory'],
      ['Qc2+', 'The Queen checks again.', 'key'],
      ['Ka1', 'The King is forced into the corner.', 'theory'],
      ['Qc1#', 'Checkmate.', 'core']
    ]}]
  },
  'eg_queen_vs_minor': {
    category: '[Queen Endgames]', name: 'Queen vs Minor Piece', theme: 'Queen Endgames', accent: '#a855f7', difficulty: 3,
    fen: '8/8/8/8/4k3/4b3/8/4KQ2 w - - 0 1',
    lines: [{ title: 'Driving to the Edge', badge: 'Win', m: [
      ['Start', 'A Queen easily defeats a minor piece by using checks to separate the piece from its King.', 'concept'],
      ['Qc4+', 'Check. Force the King away from the center.', 'key'],
      ['Kf3', 'The King tries to stay near the bishop.', 'theory'],
      ['Qe4+', 'Check again.', 'plan'],
      ['Kg3', 'The King moves.', 'theory'],
      ['Qxe3', 'White wins the bishop.', 'core']
    ]}]
  },

  // ── [ROOK ENDGAMES] ──────────────────────────────────────────────────────
  'eg_mate_kr': {
    category: '[Rook Endgames]', name: 'Rook vs King Mate', theme: 'Basic Mates', accent: '#10b981', difficulty: 1,
    fen: 'k7/8/8/8/8/8/1R6/1K6 w - - 0 1',
    lines: [{ title: 'Cutting the Ranks', badge: 'Mechanic', m: [
      ['Start', 'The rook cuts off ranks. Push the king to the edge rank by rank using your own king for support.', 'concept'],
      ['Kc2', 'The King begins the march to support the Rook.', 'plan'],
      ['Ka7', 'Black paces.', 'theory'],
      ['Kc3', 'King moves up.', 'plan'],
      ['Ka8', 'Black paces.', 'theory'],
      ['Kc4', 'King moves up.', 'plan'],
      ['Ka7', 'Black paces.', 'theory'],
      ['Kc5', 'King moves up.', 'plan'],
      ['Ka8', 'Black paces.', 'theory'],
      ['Kc6', 'The King is in position for the final blow.', 'key'],
      ['Ka7', 'Forced.', 'theory'],
      ['Ra2+', 'Check.', 'plan'],
      ['Kb8', 'Forced into the corner.', 'theory'],
      ['Ra3', 'A waiting move to force Black back to c8 or a8.', 'plan'],
      ['Kc8', 'Black steps over.', 'theory'],
      ['Ra8#', 'Checkmate.', 'core']
    ]}]
  },
  'eg_mate_two_rooks': {
    category: '[Rook Endgames]', name: 'Two Rooks vs King Mate', theme: 'Basic Mates', accent: '#10b981', difficulty: 1,
    fen: 'k7/8/8/8/8/8/1R5R/1K6 w - - 0 1',
    lines: [{ title: 'Ladder Mate', badge: 'Mechanic', m: [
      ['Start', 'The objective is to slice the board into files or ranks, restricting the enemy king one row at a time.', 'concept'],
      ['Ra2+', 'Check on the a-file.', 'plan'],
      ['Kb8', 'The King is forced to the b-file.', 'theory'],
      ['Rhb2#', 'Mate. The two rooks create an impassable ladder.', 'key']
    ]}]
  },
  'eg_rook_lucena': {
    category: '[Rook Endgames]', name: 'Lucena Position', theme: 'Rook Endgames', accent: '#ef4444', difficulty: 4,
    fen: '1K6/1P1k4/8/8/8/8/8/r1R5 w - - 0 1',
    lines: [{ title: 'Building a Bridge', badge: 'Critical Win', m: [
      ['Start', 'Your pawn is on the 7th rank, but your King is stuck in front of it. You must build a "bridge" to shield your King from checks.', 'concept'],
      ['Rd1+', 'Force the enemy King off the adjacent file.', 'plan'],
      ['Ke7', 'Black steps away.', 'theory'],
      ['Rd4', 'THE BRIDGE. Moving the Rook to the 4th rank prepares it to block vertical checks later.', 'key'],
      ['Rh1', 'Black prepares to check the White King when it steps out.', 'theory'],
      ['Kc7', 'White steps out. The pawn is clear to promote.', 'plan'],
      ['Rc1+', 'Black begins checking.', 'theory'],
      ['Kb6', 'Walk toward your Rook, avoiding the d-file distance checks.', 'plan'],
      ['Rb1+', 'Check.', 'theory'],
      ['Kc6', 'Keep walking.', 'plan'],
      ['Rc1+', 'Check.', 'theory'],
      ['Kb5', 'Almost there.', 'plan'],
      ['Rb1+', 'Check.', 'theory'],
      ['Rb4', 'The bridge is deployed. The checks are blocked, and promotion is unstoppable.', 'key']
    ]}]
  },
  'eg_rook_philidor': {
    category: '[Rook Endgames]', name: 'Philidor Position', theme: 'Rook Endgames', accent: '#3b82f6', difficulty: 3,
    fen: '4k3/6R1/8/3PK3/8/8/8/1r6 b - - 0 1',
    lines: [{ title: 'Third Rank Defense', badge: 'Critical Draw', m: [
      ['Start', 'The ultimate drawing technique. Keep your Rook on the 3rd rank (6th for Black) to prevent the enemy King from walking up.', 'concept'],
      ['Rb6', 'The critical move. The White King cannot cross the 6th rank.', 'key'],
      ['d6', 'White finally pushes the pawn to break the barrier.', 'theory'],
      ['Rb1', 'Immediately drop the Rook to the back rank. You will now deliver infinite checks from behind.', 'key'],
      ['Ke6', 'White steps up.', 'theory'],
      ['Re1+', 'Check! There is nowhere for the King to hide. Draw.', 'core']
    ]}]
  },
  'eg_rook_vancura': {
    category: '[Rook Endgames]', name: 'Vancura Defense', theme: 'Rook Endgames', accent: '#a855f7', difficulty: 4,
    fen: 'R7/8/P7/2k5/8/8/5K2/1r6 b - - 0 1',
    lines: [{ title: 'Side Checks', badge: 'Draw', m: [
      ['Start', 'When defending against a rook pawn, placing your rook behind the pawn fails. You must attack from the side.', 'concept'],
      ['Rb6', 'Black moves the rook to the 6th rank to attack the pawn laterally.', 'key'],
      ['Ke2', 'White\'s king walks over to defend.', 'theory'],
      ['Kb5', 'Black attacks the pawn with the king, maintaining the lateral pressure.', 'core'],
      ['Kd3', 'White approaches.', 'theory'],
      ['Rxa6', 'Black captures the pawn, drawing the game.', 'key']
    ]}]
  },
  'eg_rook_short_side': {
    category: '[Rook Endgames]', name: 'Short Side Defense', theme: 'Rook Endgames', accent: '#22d3ee', difficulty: 3,
    fen: '8/8/8/P2k4/r7/8/8/1R2K3 b - - 0 1',
    lines: [{ title: 'King to the Short Side', badge: 'Draw', m: [
      ['Start', 'The pawn divides the board into a short side and a long side. The defending king must go to the short side, leaving the long side for the rook to give checks.', 'concept'],
      ['Kc5', 'Black steps to the short side of the pawn.', 'key'],
      ['Kd2', 'White approaches.', 'theory'],
      ['Ra1', 'Black prepares to check from the long side.', 'core'],
      ['Kc2', 'White prepares the push.', 'theory'],
      ['Ra2+', 'Black checks from the safety of the long side.', 'plan']
    ]}]
  },
  'eg_rook_passive': {
    category: '[Rook Endgames]', name: 'Passive Rook', theme: 'Rook Endgames', accent: '#f97316', difficulty: 2,
    fen: '8/1p3pkp/p5p1/8/P7/1P4PP/5PK1/r7 b - - 0 1',
    lines: [{ title: 'Activity Trumps All', badge: 'Rule', m: [
      ['Start', 'In rook endgames, an active rook is worth a pawn. Never keep your rook passive defending a pawn if you can make it active.', 'concept'],
      ['Rb1', 'Black abandons the queenside to activate the rook behind White\'s pawns.', 'key'],
      ['Kf3', 'White king steps up.', 'theory'],
      ['Kf6', 'Activate the king too. Endgame activity is mandatory.', 'core'],
      ['Ke3', 'White centralizes.', 'theory'],
      ['Ke5', 'Black takes space.', 'plan']
    ]}]
  },
  'eg_rook_tarrasch': {
    category: '[Rook Endgames]', name: 'Tarrasch Rule', theme: 'Rook Endgames', accent: '#6b7280', difficulty: 1,
    fen: '8/P7/8/8/8/8/5k2/R3K3 w - - 0 1',
    lines: [{ title: 'Rook Behind the Pawn', badge: 'Rule', m: [
      ['Start', 'Rooks belong behind passed pawns, whether they are yours or the opponent\'s.', 'concept'],
      ['Ra6', 'White keeps the rook behind the pawn, securing the promotion path.', 'key'],
      ['Ke2', 'Black approaches.', 'theory'],
      ['Kd2', 'White blocks.', 'plan'],
      ['Kd3', 'Black approaches.', 'theory'],
      ['Kc3', 'White defends.', 'core']
    ]}]
  },
  'eg_rook_vs_minor': {
    category: '[Rook Endgames]', name: 'Rook vs Bishop/Knight', theme: 'Rook Endgames', accent: '#10b981', difficulty: 3,
    fen: '8/8/8/8/8/3k4/1b6/2R1K3 w - - 0 1',
    lines: [{ title: 'Trading Down', badge: 'Tactic', m: [
      ['Start', 'A Rook is worth more than a minor piece. Look for forced simplifications into a winning pawn endgame.', 'concept'],
      ['Rd1+', 'White checks to force the King.', 'plan'],
      ['Kc2', 'Black steps away.', 'theory'],
      ['Rd2+', 'White forces the Black King off the d-file.', 'key'],
      ['Kc3', 'Black steps away from the check.', 'theory'],
      ['Rxb2', 'White captures the undefended Bishop. The extra material decides.', 'core']
    ]}]
  },

  // ── [BISHOP ENDGAMES] ────────────────────────────────────────────────────
  'eg_mate_kbb': {
    category: '[Bishop Endgames]', name: 'Two Bishops vs King', theme: 'Basic Mates', accent: '#10b981', difficulty: 2,
    fen: 'k7/8/1K6/8/8/8/1BB5/8 w - - 0 1',
    lines: [{ title: 'Sweeping Diagonals', badge: 'Geometry', m: [
      ['Start', 'Two bishops side-by-side create an impenetrable wall. The king supports them to force the enemy into the corner.', 'concept'],
      ['Be4+', 'Push the king back.', 'key'],
      ['Kb8', 'Forced.', 'theory'],
      ['Ka6', 'The King closes in to cut off escape squares.', 'plan'],
      ['Kc8', 'Forced.', 'theory'],
      ['Kc6', 'King steps in.', 'plan'],
      ['Kd8', 'Black tries to run.', 'theory'],
      ['Kd6', 'Keep the king contained.', 'plan'],
      ['Ke8', 'Running.', 'theory'],
      ['Bg6+', 'Cut off the escape.', 'key'],
      ['Kf8', 'Forced.', 'theory'],
      ['Bf6', 'The net tightens.', 'plan'],
      ['Kg8', 'Forced.', 'theory'],
      ['Ke6', 'King steps in.', 'plan'],
      ['Kf8', 'Forced.', 'theory'],
      ['Bh7', 'Waiting move.', 'theory'],
      ['Ke8', 'Forced.', 'theory'],
      ['Bg7', 'Cut off d8.', 'key'],
      ['Kd8', 'Forced.', 'theory'],
      ['Kd6', 'King maintains opposition.', 'plan'],
      ['Ke8', 'Forced.', 'theory'],
      ['Bg6+', 'Check.', 'key'],
      ['Kd8', 'Forced.', 'theory'],
      ['Bf6+', 'Check.', 'key'],
      ['Kc8', 'Forced.', 'theory'],
      ['Kc6', 'Getting closer.', 'plan'],
      ['Kb8', 'Forced.', 'theory'],
      ['Kb6', 'Cornered.', 'plan'],
      ['Kc8', 'Forced.', 'theory'],
      ['Bf5+', 'Check.', 'key'],
      ['Kb8', 'Forced.', 'theory'],
      ['Be5+', 'Check.', 'key'],
      ['Ka8', 'Forced.', 'theory'],
      ['Be4#', 'Checkmate.', 'core']
    ]}]
  },
  'eg_bishop_wrong': {
    category: '[Bishop Endgames]', name: 'Wrong Color Bishop', theme: 'Minor Endgames', accent: '#a855f7', difficulty: 2,
    fen: '7k/8/7P/8/8/8/1B6/1K6 w - - 0 1',
    lines: [{ title: 'Wrong Corner Draw', badge: 'Draw', m: [
      ['Start', 'If you have a rook pawn (a or h) and a bishop that does not control the promotion square, the game is a draw if the enemy king reaches the corner.', 'concept'],
      ['Kc2', 'White tries to advance.', 'plan'],
      ['Kg8', 'Black safely toggles in the corner.', 'theory'],
      ['Kd3', 'White advances.', 'plan'],
      ['Kh7', 'Black waits.', 'theory'],
      ['Bg7', 'White tries to force the king out.', 'key'],
      ['Kg8', 'Black has nowhere to go but back and forth. Draw.', 'core']
    ]}]
  },
  'eg_bishop_opp_color': {
    category: '[Bishop Endgames]', name: 'Opposite Colored Bishops', theme: 'Minor Endgames', accent: '#eab308', difficulty: 2,
    fen: '8/8/8/2k5/8/3P4/2B5/4K2b w - - 0 1',
    lines: [{ title: 'The Fortress', badge: 'Draw', m: [
      ['Start', 'Endgames with opposite-colored bishops are notoriously drawish. The defending bishop just blocks the pawns on its own color.', 'concept'],
      ['Kd2', 'White walks up.', 'theory'],
      ['Kd4', 'Black blockades.', 'theory'],
      ['Ba4', 'White tries to maneuver, but the Black king and bishop will permanently lock down the light squares.', 'key'],
      ['Bf3', 'Black waits.', 'theory'],
      ['Bb5', 'White cannot make progress. Draw.', 'core']
    ]}]
  },
  'eg_bishop_vs_knight': {
    category: '[Bishop Endgames]', name: 'Bishop vs Knight Trap', theme: 'Minor Endgames', accent: '#14b8a6', difficulty: 2,
    fen: '8/8/8/8/8/2B5/1n6/K1k5 w - - 0 1',
    lines: [{ title: 'Trapping the Knight', badge: 'Tactic', m: [
      ['Start', 'A bishop can physically trap a knight on the edge of the board by controlling all of its escape squares.', 'concept'],
      ['Bxb2+', 'The bishop easily captures the completely paralyzed knight.', 'key'],
      ['Kd1', 'Black king runs.', 'theory'],
      ['Bc1', 'White secures the position.', 'core'],
      ['Ke1', 'Black moves.', 'theory'],
      ['Ka2', 'White develops.', 'plan']
    ]}]
  },
  'eg_bishop_same_color': {
    category: '[Bishop Endgames]', name: 'Same Colored Bishops', theme: 'Minor Endgames', accent: '#3b82f6', difficulty: 3,
    fen: '8/8/8/4k3/8/3P4/2B5/4K2B w - - 0 1',
    lines: [{ title: 'Targeting Pawns', badge: 'Advantage', m: [
      ['Start', 'In same-colored bishop endgames, having your pawns on the opposite color of your bishop is an advantage because your bishop can attack enemy pawns.', 'concept'],
      ['d4+', 'White pushes the pawn to a dark square, where the light-squared bishop cannot be blocked by it.', 'key'],
      ['Kxd4', 'Black captures, but the structural concept remains.', 'theory'],
      ['Kf2', 'White continues.', 'plan']
    ]}]
  },

  // ── [KNIGHT ENDGAMES] ────────────────────────────────────────────────────
  'eg_mate_kbn': {
    category: '[Knight Endgames]', name: 'Bishop & Knight Mate', theme: 'Basic Mates', accent: '#ef4444', difficulty: 5,
    fen: '8/8/8/4k3/8/8/BN6/4K3 w - - 0 1',
    lines: [{ title: 'The W Maneuver', badge: 'Theory', m: [
      ['Start', 'The hardest basic mate. You can only mate the enemy king in a corner controlled by your bishop\'s color. The knight walks in a "W" shape to force the king over.', 'concept'],
      ['Nc4+', 'Control the dark squares while the bishop controls the light ones.', 'key'],
      ['Kd4', 'Black tries to stay in the wrong corner.', 'theory'],
      ['Nd2', 'The knight begins the W path.', 'plan'],
      ['Ke3', 'Black steps up.', 'theory'],
      ['Bd5', 'The bishop cuts off escape squares.', 'core'],
      ['Kf4', 'Black tries to escape.', 'theory'],
      ['Ke2', 'White centralizes the King to support the mating attack.', 'plan']
    ]}]
  },
  'eg_knight_pawn': {
    category: '[Knight Endgames]', name: 'Knight vs Pawn Blockade', theme: 'Minor Endgames', accent: '#f43f5e', difficulty: 3,
    fen: '8/8/8/8/8/1k6/p7/1NK5 w - - 0 1',
    lines: [{ title: 'The Forking Blockade', badge: 'Draw', m: [
      ['Start', 'Knights struggle against edge pawns. They must establish a blockading square that also threatens a fork if the king approaches.', 'concept'],
      ['Nd2+', 'Check to push the king back.', 'key'],
      ['Ka3', 'Black steps away.', 'theory'],
      ['Nb1+', 'The knight toggles back. It safely blockades the pawn while continuously checking the king.', 'core'],
      ['Ka4', 'Black steps away.', 'theory'],
      ['Nd2', 'White maintains the cycle. Draw.', 'plan']
    ]}]
  },
  'eg_knight_vs_pawns': {
    category: '[Knight Endgames]', name: 'Knight vs Connected Pawns', theme: 'Minor Endgames', accent: '#fbbf24', difficulty: 4,
    fen: '8/8/8/8/8/2N5/p1p5/K1k5 w - - 0 1',
    lines: [{ title: 'The Blockade Trap', badge: 'Tactic', m: [
      ['Start', 'A single Knight can draw against two connected pawns if the King supports it properly.', 'concept'],
      ['Ne2+', 'Check the King.', 'plan'],
      ['Kd2', 'Black moves.', 'theory'],
      ['Nd4', 'White sets up the blockade.', 'key'],
      ['Kc1', 'Black waits.', 'theory'],
      ['Nxc2', 'White eliminates a pawn safely.', 'core']
    ]}]
  },

  // ── [PAWN ENDGAMES] ──────────────────────────────────────────────────────
  'eg_pawn_square': {
    category: '[Pawn Endgames]', name: 'Square Rule', theme: 'Pawn Endgames', accent: '#22d3ee', difficulty: 1,
    fen: '8/8/8/K7/8/8/p7/7k w - - 0 1',
    lines: [{ title: 'Mental Geometry', badge: 'Rule', m: [
      ['Start', 'Draw a box from the pawn to its promotion square. If your King can step into the box, you catch the pawn.', 'concept'],
      ['Kb4', 'White steps diagonally toward the pawn, entering the bounding box.', 'key'],
      ['Kg2', 'Black\'s King pushes the other way.', 'theory'],
      ['Kc3', 'Closing the distance.', 'plan'],
      ['Kf3', 'Black tries to interfere.', 'theory'],
      ['Kb2', 'Caught! The pawn cannot promote safely.', 'core']
    ]}]
  },
  'eg_pawn_opposition': {
    category: '[Pawn Endgames]', name: 'Direct Opposition', theme: 'Pawn Endgames', accent: '#f97316', difficulty: 2,
    fen: '8/8/8/8/4k3/4P3/8/4K3 w - - 0 1',
    lines: [{ title: 'Seizing the Axis', badge: 'Geometry', m: [
      ['Start', 'Opposition is an invisible barrier. Whoever is forced to move when the Kings face each other loses ground.', 'concept'],
      ['Ke2', 'White steps up.', 'theory'],
      ['Kd4', 'Black tries to block.', 'theory'],
      ['Kf3', 'White shifts.', 'plan'],
      ['Ke5', 'Black maintains contact.', 'theory'],
      ['Ke3', 'White takes the direct opposition.', 'key']
    ]}]
  },
  'eg_pawn_distant_opp': {
    category: '[Pawn Endgames]', name: 'Distant Opposition', theme: 'Pawn Endgames', accent: '#3b82f6', difficulty: 3,
    fen: '8/8/4k3/8/8/8/2K5/8 w - - 0 1',
    lines: [{ title: 'Odd Number Rule', badge: 'Geometry', m: [
      ['Start', 'Opposition works at a distance. If there is an odd number of squares between the kings, the player who just moved has the opposition.', 'concept'],
      ['Ke2', 'White steps onto the e-file. There are 3 squares between them (e3,e4,e5). White claims distant opposition.', 'key'],
      ['Kd6', 'Black shifts to avoid the e-file.', 'theory'],
      ['Kd3', 'White matches the file.', 'plan'],
      ['Ke5', 'Black shifts again.', 'theory'],
      ['Ke3', 'White claims direct opposition.', 'core']
    ]}]
  },
  'eg_pawn_key_squares': {
    category: '[Pawn Endgames]', name: 'Key Squares', theme: 'Pawn Endgames', accent: '#10b981', difficulty: 2,
    fen: '8/8/8/8/4k3/4P3/8/4K3 w - - 0 1',
    lines: [{ title: 'Controlling the Path', badge: 'Win', m: [
      ['Start', 'To promote a pawn, your king must control the key squares in front of it. Do not push the pawn until the king leads.', 'concept'],
      ['Ke2', 'White steps up. The king leads.', 'theory'],
      ['Kd4', 'Black tries to block.', 'theory'],
      ['Kd2', 'White shifts.', 'plan'],
      ['Kc4', 'Black maintains contact.', 'theory'],
      ['e4', 'Now White pushes the pawn, using the space the king secured.', 'key'],
      ['Kc5', 'Black steps away.', 'theory'],
      ['e5', 'White advances the pawn decisively.', 'plan']
    ]}]
  },
  'eg_pawn_triangulation': {
    category: '[Pawn Endgames]', name: 'Triangulation', theme: 'Pawn Endgames', accent: '#ec4899', difficulty: 4,
    fen: '8/8/4k3/8/4P3/5K2/8/8 w - - 0 1',
    lines: [{ title: 'Losing a Tempo', badge: 'Maneuver', m: [
      ['Start', 'When you want it to be your opponent\'s turn in the exact same position, you walk your king in a triangle to burn a tempo.', 'concept'],
      ['Ke3', 'Step 1 of the triangle.', 'plan'],
      ['Kd6', 'Black maintains the blockade.', 'theory'],
      ['Kd4', 'Step 2. White has lost a move, effectively passing the turn to Black.', 'key'],
      ['Ke6', 'Black moves.', 'theory'],
      ['e5', 'White advances.', 'core']
    ]}]
  },
  'eg_pawn_trebuchet': {
    category: '[Pawn Endgames]', name: 'Trebuchet', theme: 'Pawn Endgames', accent: '#a855f7', difficulty: 3,
    fen: '8/8/8/8/3p4/3P4/2K1k3/8 w - - 0 1',
    lines: [{ title: 'Mutual Zugzwang', badge: 'Concept', m: [
      ['Start', 'A Trebuchet is a position of mutual zugzwang. Whoever has to move loses the pawn and the game. Here, White is to move and must abandon the pawn.', 'concept'],
      ['Kc1', 'White is forced to step away.', 'theory'],
      ['Kxd3', 'Black takes the pawn.', 'key'],
      ['Kd1', 'White opposes.', 'theory'],
      ['Kc3', 'Black secures the win.', 'plan'],
      ['Kc1', 'White moves.', 'theory'],
      ['d3', 'Black pushes.', 'core']
    ]}]
  },
  'eg_pawn_breakthrough': {
    category: '[Pawn Endgames]', name: 'Breakthrough', theme: 'Pawn Endgames', accent: '#ef4444', difficulty: 4,
    fen: '8/8/1ppp4/8/1PPP4/8/8/4K2k w - - 0 1',
    lines: [{ title: 'Sacrifice to Promote', badge: 'Tactic', m: [
      ['Start', 'With 3 interconnected pawns facing each other, you can sacrifice two of them to force the third through to promotion.', 'concept'],
      ['c5', 'White initiates the break. Black must react.', 'key'],
      ['bxc5', 'Black captures.', 'theory'],
      ['d5', 'White sacrifices another pawn to clear the path.', 'key'],
      ['cxd5', 'Black takes again.', 'theory'],
      ['b5', 'The b-pawn cannot be stopped. Breakthrough complete.', 'core'],
      ['d4', 'Black pushes.', 'theory'],
      ['b6', 'White is faster.', 'plan']
    ]}]
  },
  'eg_pawn_outside_passed': {
    category: '[Pawn Endgames]', name: 'Outside Pawn', theme: 'Pawn Endgames', accent: '#3b82f6', difficulty: 2,
    fen: '8/8/p7/8/8/1P6/8/4K2k w - - 0 1',
    lines: [{ title: 'The Ultimate Decoy', badge: 'Advantage', m: [
      ['Start', 'An outside passed pawn acts as a decoy. The enemy King must go hunt it, allowing your King to infiltrate the other side of the board.', 'concept'],
      ['b4', 'White begins pushing the outside pawn.', 'plan'],
      ['Kg2', 'Black\'s King is forced to sprint across the board to stop it.', 'theory'],
      ['b5', 'White keeps pushing, dragging the Black King further away.', 'key'],
      ['axb5', 'Black captures.', 'theory'],
      ['Kd2', 'White king marches to the kingside.', 'core']
    ]}]
  },
  'eg_pawn_fox_in_henhouse': {
    category: '[Pawn Endgames]', name: 'Fox in the Henhouse', theme: 'Pawn Endgames', accent: '#fbbf24', difficulty: 2,
    fen: '8/5p2/5P2/6K1/8/8/8/3k4 w - - 0 1',
    lines: [{ title: 'Infiltration', badge: 'Tactic', m: [
      ['Start', 'When pawn structures are locked, the King that infiltrates first wins the game by gobbling up the entire pawn chain.', 'concept'],
      ['Kh6', 'White King moves to infiltrate behind the f7 pawn.', 'key'],
      ['Ke2', 'Black desperately runs toward the kingside.', 'theory'],
      ['Kg7', 'White penetrates. The f7 pawn will fall, and the f6 pawn will promote.', 'core'],
      ['Ke3', 'Black runs.', 'theory'],
      ['Kxf7', 'White takes the pawn.', 'plan']
    ]}]
  },
  'eg_pawn_shouldering': {
    category: '[Pawn Endgames]', name: 'Shouldering', theme: 'Pawn Endgames', accent: '#f59e0b', difficulty: 3,
    fen: '8/8/8/8/3k4/8/3P4/3K4 w - - 0 1',
    lines: [{ title: 'Blocking the King', badge: 'Maneuver', m: [
      ['Start', 'Shouldering means actively using your King to physically block the enemy King from reaching a critical square.', 'concept'],
      ['Kc2', 'White steps up to protect the pawn.', 'plan'],
      ['Ke4', 'Black tries to stay close.', 'theory'],
      ['Kd3', 'White shoulders the Black King away, claiming the crucial d3 and d4 squares for the pawn advance.', 'key'],
      ['Kd5', 'Black steps back.', 'theory'],
      ['d4', 'White pushes the pawn freely.', 'core']
    ]}]
  },
  'eg_pawn_reti': {
    category: '[Pawn Endgames]', name: 'Reti Maneuver', theme: 'Pawn Endgames', accent: '#a855f7', difficulty: 5,
    fen: '7K/8/k1P5/8/8/8/7p/8 w - - 0 1',
    lines: [{ title: 'Defying Euclid', badge: 'Magic', m: [
      ['Start', 'The most famous endgame study. White is seemingly lost. The King must walk a diagonal path to simultaneously threaten to catch the h-pawn AND support the c-pawn.', 'concept'],
      ['Kg7', 'The King steps diagonally.', 'plan'],
      ['h2', 'Black pushes the h-pawn.', 'theory'],
      ['Kf6', 'White continues the diagonal march.', 'key'],
      ['h1=Q', 'Black promotes.', 'theory'],
      ['c7', 'White pushes. The Black King is too far away to stop it. Draw.', 'core']
    ]}]
  }
};
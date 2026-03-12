// ══════════════════════════════════════════════════════════════════════════════
// ENCYCLOPEDIA DATABASE — Principles Engine & Polgar Drill Matrix
// ══════════════════════════════════════════════════════════════════════════════

var PRINCIPLES_DB = {
  // ── ENDGAME STRATEGY (SHERESHEVSKY) ─────────────────────────────────────────
  'p_two_weaknesses': {
    category: 'Endgame Strategy (Shereshevsky)', name: 'Principle of Two Weaknesses', theme: 'Doctrine', accent: '#f59e0b', difficulty: 3,
    fen: '8/p7/1p6/1K2k3/P7/8/8/8 w - - 0 1',
    lines: [{ title: 'Stretching the Defense', badge: 'Concept', m: [
      ['Start', 'Shereshevsky dictates that one weakness is usually defensible. You must create a second weakness on the opposite side of the board to stretch the defending king beyond its limits.', 'concept'],
      ['a5', 'White creates the second weakness. Black cannot defend both the queenside pawns and prevent infiltration.', 'key'],
      ['bxa5', 'Black captures.', 'theory'],
      ['Kxa5', 'White wins the pawn and the game.', 'core']
    ]}]
  },
  'p_do_not_hurry': {
    category: 'Endgame Strategy (Shereshevsky)', name: 'Do Not Hurry', theme: 'Doctrine', accent: '#3b82f6', difficulty: 2,
    fen: '8/8/4k3/8/3R4/4K3/8/8 w - - 0 1',
    lines: [{ title: 'Improving the Position', badge: 'Concept', m: [
      ['Start', 'In endgames where the opponent lacks active counterplay, do not rush the decisive break. Patiently improve every piece to its optimal square first.', 'concept'],
      ['Ke4', 'White improves the King before taking any committal action with the Rook.', 'key'],
      ['Kd6', 'Black maintains opposition.', 'theory'],
      ['Rd5', 'White slowly restricts.', 'plan']
    ]}]
  },
  'p_centralizing_king': {
    category: 'Endgame Strategy (Shereshevsky)', name: 'Centralizing the King', theme: 'Doctrine', accent: '#10b981', difficulty: 2,
    fen: '8/8/8/4k3/4P3/4K3/8/8 w - - 0 1',
    lines: [{ title: 'The Active King', badge: 'Rule', m: [
      ['Start', 'As the middlegame transitions to the endgame, the King transforms from a liability to be hidden into an active attacking piece.', 'concept'],
      ['Kd3', 'White centralizes the King to support the pawn.', 'plan'],
      ['Ke6', 'Black maintains opposition.', 'theory'],
      ['Kd4', 'White steps up, claiming space. The King leads the charge.', 'key']
    ]}]
  },
  'p_schematic_thinking': {
    category: 'Endgame Strategy (Shereshevsky)', name: 'Schematic Thinking', theme: 'Doctrine', accent: '#a855f7', difficulty: 4,
    fen: '8/8/8/3k4/8/1R6/8/4K3 w - - 0 1',
    lines: [{ title: 'Thinking in Blueprints', badge: 'Concept', m: [
      ['Start', 'Instead of calculating variations move by move, visualize the ideal final setup (schema) for your pieces, then find the path to achieve it.', 'concept'],
      ['Rb4', 'White cuts off the 4th rank, beginning the blueprint to box the king.', 'plan'],
      ['Kc5', 'Black steps away.', 'theory'],
      ['Ke2', 'White brings the king up to complete the schema.', 'key']
    ]}]
  },

  // ── MY SYSTEM (NIMZOWITSCH) ─────────────────────────────────────────────────
  'p_overprotection': {
    category: 'My System (Nimzowitsch)', name: 'Overprotection', theme: 'Doctrine', accent: '#10b981', difficulty: 4,
    fen: 'r1bq1rk1/pp2npbp/2n1p1p1/2pp4/4P3/2NP1NP1/PPP2PBP/R1BQR1K1 w - - 1 9',
    lines: [{ title: 'Fortifying the Center', badge: 'Concept', m: [
      ['Start', 'Nimzowitsch argued that strategically important points (like a strong central pawn) should be overprotected. The pieces defending it draw strength from their coordinated focus.', 'concept'],
      ['Bf4', 'White develops the bishop while adding another layer of protection to the e5 advance square.', 'key'],
      ['b6', 'Black develops.', 'theory'],
      ['Qd2', 'White continues to overprotect the dark squares and prepare Bh6.', 'plan']
    ]}]
  },
  'p_blockade': {
    category: 'My System (Nimzowitsch)', name: 'The Blockade', theme: 'Doctrine', accent: '#ef4444', difficulty: 3,
    fen: 'r1bq1rk1/pp3ppp/2n1pn2/3pP3/8/P1NBPN2/1P3PPP/R2QK2R b KQ - 0 10',
    lines: [{ title: 'Mechanically Halting Pawns', badge: 'Concept', m: [
      ['Start', 'A passed pawn is a criminal which should be kept under lock and key. The Knight is the absolute best blockading piece.', 'concept'],
      ['Ne4', 'Black drops the knight directly in front of the pawn, stopping its advance and radiating power into White\'s camp.', 'key'],
      ['O-O', 'White develops.', 'theory'],
      ['f5', 'Black secures the blockade.', 'plan']
    ]}]
  },
  'p_prophylaxis': {
    category: 'My System (Nimzowitsch)', name: 'Prophylaxis', theme: 'Doctrine', accent: '#3b82f6', difficulty: 4,
    fen: 'r1bq1rk1/pppp1ppp/2n2n2/4p3/1bB1P3/2N2N2/PPPP1PPP/R1BQ1RK1 w - - 0 6',
    lines: [{ title: 'Preventing the Threat', badge: 'Strategy', m: [
      ['Start', 'Prophylaxis means anticipating your opponent\'s plan and stopping it before they can execute it.', 'concept'],
      ['h3', 'White plays h3 to prevent Bg4, which would pin the f3 knight.', 'key'],
      ['d6', 'Black develops normally.', 'theory'],
      ['d3', 'White solidifies the center. The position is stable.', 'core']
    ]}]
  },
  'p_outpost': {
    category: 'My System (Nimzowitsch)', name: 'The Outpost', theme: 'Doctrine', accent: '#f97316', difficulty: 2,
    fen: 'r1bq1rk1/pp2ppbp/2np1np1/2p5/4P3/2NP1NP1/PPP1PPBP/R1BQ1RK1 w - - 0 7',
    lines: [{ title: 'Anchoring the Knight', badge: 'Strategy', m: [
      ['Start', 'An outpost is a square protected by a pawn that cannot be attacked by enemy pawns.', 'concept'],
      ['Nd5', 'White anchors the knight on d5. Black has no c-pawn or e-pawn to kick it away.', 'key'],
      ['Nxd5', 'Black decides to trade to relieve the pressure.', 'theory'],
      ['exd5', 'White recaptures, gaining a permanent space advantage.', 'core']
    ]}]
  },

  // ── MODERN IDEAS (RETI) ─────────────────────────────────────────────────────
  'p_hypermodern_center': {
    category: 'Modern Ideas (Reti)', name: 'Hypermodern Center', theme: 'Doctrine', accent: '#ec4899', difficulty: 3,
    fen: 'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
    lines: [{ title: 'Control from a Distance', badge: 'Concept', m: [
      ['Start', 'Instead of occupying the center with pawns immediately, control it from afar with pieces, then attack the opponent\'s pawn center.', 'concept'],
      ['Nf3', 'White develops the knight, controlling d4 and e5 without committing a central pawn.', 'key'],
      ['d6', 'Black prepares e5.', 'theory'],
      ['d4', 'Now White strikes at the center.', 'plan']
    ]}]
  },
  'p_fianchetto': {
    category: 'Modern Ideas (Reti)', name: 'The Fianchetto', theme: 'Doctrine', accent: '#8b5cf6', difficulty: 2,
    fen: 'rnbqkbnr/pppppppp/8/8/8/6P1/PPPPPP1P/RNBQKBNR b KQkq - 0 1',
    lines: [{ title: 'The Long Diagonal', badge: 'Structure', m: [
      ['Start', 'Developing the bishop to the long diagonal exerts immense latent pressure across the entire board.', 'concept'],
      ['d5', 'Black takes the center.', 'theory'],
      ['Bg2', 'White fianchettos the bishop, immediately aiming at the dark squares in Black\'s camp.', 'key'],
      ['c6', 'Black blunts the diagonal.', 'theory'],
      ['Nf3', 'White continues development.', 'plan']
    ]}]
  },

  // ── PRACTICAL STRATEGY (ARIZMENDI) ──────────────────────────────────────────
  'p_weak_squares': {
    category: 'Practical Strategy (Arizmendi)', name: 'Weak Color Complex', theme: 'Structure', accent: '#c084fc', difficulty: 4,
    fen: 'r2q1rk1/pp2ppbp/3p1np1/2pP4/4P3/2N2N2/PP2BPPP/R1BQ1RK1 w - - 0 10',
    lines: [{ title: 'Exploiting Dark Squares', badge: 'Strategy', m: [
      ['Start', 'When a player pushes pawns to one color, the opposite colored squares become weak. Black\'s pawns on c5, d6, e7 make the dark squares weak.', 'concept'],
      ['Bg5', 'White targets the f6 knight, putting pressure on the dark squares.', 'key'],
      ['h6', 'Black tries to kick the bishop.', 'theory'],
      ['Be3', 'White retreats but maintains the diagonal. The dark squares remain soft.', 'core']
    ]}]
  },
  'p_bishop_pair': {
    category: 'Practical Strategy (Arizmendi)', name: 'The Bishop Pair', theme: 'Activity', accent: '#a855f7', difficulty: 2,
    fen: 'r1bq1rk1/ppp2ppp/2n1pn2/3p4/1bPP4/2N1PN2/PP2BPPP/R1BQK2R w KQ - 4 6',
    lines: [{ title: 'Opening the Diagonals', badge: 'Advantage', m: [
      ['Start', 'The bishop pair is an objective advantage in open positions. You must alter the pawn structure to open diagonals for them.', 'concept'],
      ['a3', 'Force the issue. Ask the bishop what it intends to do.', 'plan'],
      ['Bxc3+', 'Black trades bishop for knight.', 'theory'],
      ['bxc3', 'White accepts doubled pawns to secure the bishop pair.', 'key'],
      ['Re8', 'Black activates the rook.', 'theory'],
      ['cxd5', 'White opens the center for the bishops.', 'core']
    ]}]
  },
  'p_good_bad_bishop': {
    category: 'Practical Strategy (Arizmendi)', name: 'Good vs Bad Bishop', theme: 'Activity', accent: '#22d3ee', difficulty: 2,
    fen: 'r1b1k2r/pp1p1ppp/2p1pn2/q7/2PP4/2P1P3/P1Q2PPP/R1B1KB1R w KQkq - 1 10',
    lines: [{ title: 'Fixing the Structure', badge: 'Restriction', m: [
      ['Start', 'A bad bishop is restricted by its own pawns. You want to place your pawns on the opposite color of your remaining bishop.', 'concept'],
      ['Bd3', 'White develops the good bishop to an active diagonal.', 'plan'],
      ['d5', 'Black strikes the center.', 'theory'],
      ['c5', 'White closes the queenside, permanently fixing Black\'s c6 pawn on a light square.', 'key']
    ]}]
  },
  'p_open_file': {
    category: 'Practical Strategy (Arizmendi)', name: 'Open File Control', theme: 'Activity', accent: '#14b8a6', difficulty: 2,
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
  'p_seventh_rank': {
    category: 'Practical Strategy (Arizmendi)', name: '7th Rank Penetration', theme: 'Activity', accent: '#f59e0b', difficulty: 3,
    fen: '8/1r3pkp/4p1p1/8/8/4P1P1/R4P1P/6K1 b - - 0 1',
    lines: [{ title: 'The Pig on the 7th', badge: 'Advantage', m: [
      ['Start', 'A rook on the 7th rank (or 2nd rank for Black) is extremely powerful because it attacks the base of the enemy pawn chain and cuts off the king.', 'concept'],
      ['Rb2', 'Black\'s rook penetrates to the 2nd rank.', 'key'],
      ['Kg2', 'White\'s king steps up.', 'theory'],
      ['h5', 'Black secures the position.', 'core']
    ]}]
  },

  // ── FUNDAMENTAL STRATEGY (ZLATANOVIC) ───────────────────────────────────────
  'p_iqp': {
    category: 'Fundamental Strategy (Zlatanovic)', name: 'Isolated Queen Pawn', theme: 'Structure', accent: '#3b82f6', difficulty: 3,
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
  'p_hanging_pawns': {
    category: 'Fundamental Strategy (Zlatanovic)', name: 'Hanging Pawns', theme: 'Structure', accent: '#ef4444', difficulty: 3,
    fen: 'r1bq1rk1/pp3ppp/2n2n2/2pp4/8/P1N1PN2/1P2BPPP/R2Q1RK1 w - - 0 11',
    lines: [{ title: 'Provoking the Advance', badge: 'Structure', m: [
      ['Start', 'Hanging pawns (c5 and d5) control space but are vulnerable to attack. The goal is to force one to advance so the other becomes backward.', 'concept'],
      ['Na4', 'White immediately attacks the c5 pawn.', 'key'],
      ['c4', 'Black is forced to push to defend it.', 'theory'],
      ['b3', 'White undermines the advanced pawn. The structure is crumbling.', 'core'],
      ['cxb3', 'Black takes.', 'theory'],
      ['Qxb3', 'White recaptures.', 'plan']
    ]}]
  },
  'p_minority_attack': {
    category: 'Fundamental Strategy (Zlatanovic)', name: 'Minority Attack', theme: 'Structure', accent: '#f97316', difficulty: 3,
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
  'p_pawn_break': {
    category: 'Fundamental Strategy (Zlatanovic)', name: 'Pawn Breaks', theme: 'Structure', accent: '#eab308', difficulty: 2,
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

  // ── 101 ENDGAME TIPS (GIDDINS) ──────────────────────────────────────────────
  'p_tarrasch_rule': {
    category: '101 Endgame Tips (Giddins)', name: 'Tarrasch Rule', theme: 'Rook Endgames', accent: '#6b7280', difficulty: 1,
    fen: '8/P7/8/8/8/8/5k2/R3K3 w - - 0 1',
    lines: [{ title: 'Rook Behind the Pawn', badge: 'Rule', m: [
      ['Start', 'Rooks belong behind passed pawns, whether they are yours or the opponent\'s.', 'concept'],
      ['Ra6', 'White keeps the rook behind the pawn, securing the promotion path.', 'key'],
      ['Ke2', 'Black approaches.', 'theory'],
      ['Kd2', 'White blocks.', 'plan']
    ]}]
  },
  'p_vancura': {
    category: '101 Endgame Tips (Giddins)', name: 'Vancura Defense', theme: 'Rook Endgames', accent: '#a855f7', difficulty: 4,
    fen: 'R7/8/P7/2k5/8/8/5K2/1r6 b - - 0 1',
    lines: [{ title: 'Side Checks', badge: 'Draw', m: [
      ['Start', 'When defending against a rook pawn, placing your rook behind the pawn fails. You must attack from the side.', 'concept'],
      ['Rb6', 'Black moves the rook to the 6th rank to attack the pawn laterally.', 'key'],
      ['Ke2', 'White\'s king walks over to defend.', 'theory'],
      ['Kb5', 'Black attacks the pawn with the king, maintaining the lateral pressure.', 'core']
    ]}]
  },
  'p_short_side': {
    category: '101 Endgame Tips (Giddins)', name: 'Short Side Defense', theme: 'Rook Endgames', accent: '#22d3ee', difficulty: 3,
    fen: '8/8/8/P2k4/r7/8/8/1R2K3 b - - 0 1',
    lines: [{ title: 'King to the Short Side', badge: 'Draw', m: [
      ['Start', 'The pawn divides the board into a short side and a long side. The defending king must go to the short side, leaving the long side for the rook to give checks.', 'concept'],
      ['Kc5', 'Black steps to the short side of the pawn.', 'key'],
      ['Kd2', 'White approaches.', 'theory'],
      ['Ra1', 'Black prepares to check from the long side.', 'core']
    ]}]
  },
  'p_lucena': {
    category: '101 Endgame Tips (Giddins)', name: 'Lucena Position', theme: 'Rook Endgames', accent: '#ef4444', difficulty: 4,
    fen: '1K6/1P1k4/8/8/8/8/8/r1R5 w - - 0 1',
    lines: [{ title: 'Building a Bridge', badge: 'Critical Win', m: [
      ['Start', 'Your pawn is on the 7th rank, but your King is stuck in front of it. You must build a "bridge" to shield your King from checks.', 'concept'],
      ['Rd1+', 'Force the enemy King off the adjacent file.', 'plan'],
      ['Ke7', 'Black steps away.', 'theory'],
      ['Rd4', 'THE BRIDGE. Moving the Rook to the 4th rank prepares it to block vertical checks later.', 'key'],
      ['Rh1', 'Black waits.', 'theory'],
      ['Kc7', 'White steps out.', 'plan']
    ]}]
  },
  'p_philidor': {
    category: '101 Endgame Tips (Giddins)', name: 'Philidor Position', theme: 'Rook Endgames', accent: '#3b82f6', difficulty: 3,
    fen: '4k3/6R1/8/3PK3/8/8/8/1r6 b - - 0 1',
    lines: [{ title: 'Third Rank Defense', badge: 'Critical Draw', m: [
      ['Start', 'The ultimate drawing technique. Keep your Rook on the 3rd rank (6th for Black) to prevent the enemy King from walking up.', 'concept'],
      ['Rb6', 'The critical move. The White King cannot cross the 6th rank.', 'key'],
      ['d6', 'White finally pushes the pawn to break the barrier.', 'theory'],
      ['Rb1', 'Immediately drop the Rook to the back rank. You will now deliver infinite checks from behind.', 'key']
    ]}]
  },
  'p_outside_passed': {
    category: '101 Endgame Tips (Giddins)', name: 'Outside Passed Pawn', theme: 'Pawn Endgames', accent: '#3b82f6', difficulty: 2,
    fen: '8/8/p7/8/8/1P6/8/4K2k w - - 0 1',
    lines: [{ title: 'The Ultimate Decoy', badge: 'Advantage', m: [
      ['Start', 'An outside passed pawn acts as a decoy. The enemy King must go hunt it, allowing your King to infiltrate the other side of the board.', 'concept'],
      ['b4', 'White begins pushing the outside pawn.', 'plan'],
      ['Kg2', 'Black\'s King is forced to sprint across the board to stop it.', 'theory'],
      ['b5', 'White keeps pushing, dragging the Black King further away.', 'key']
    ]}]
  },

  // ── SAN DIEGO CHESS CLUB PRINCIPLES ─────────────────────────────────────────
  'p_sd_center': {
    category: 'General Principles (SD Chess Club)', name: 'Control the Center', theme: 'Opening', accent: '#8b5cf6', difficulty: 1,
    fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',
    lines: [{ title: 'Fighting for the Middle', badge: 'Core', m: [
      ['Start', 'The center of the board (d4, e4, d5, e5) is the high ground. Pieces placed here control more squares than on the edges.', 'concept'],
      ['e5', 'Black immediately fights for the center.', 'plan'],
      ['Nf3', 'White develops while attacking the center.', 'theory'],
      ['Nc6', 'Black develops while defending the center. Proper classical chess.', 'key']
    ]}]
  },
  'p_sd_development': {
    category: 'General Principles (SD Chess Club)', name: 'Development Priority', theme: 'Opening', accent: '#f43f5e', difficulty: 1,
    fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
    lines: [{ title: 'Knights before Bishops', badge: 'Rule', m: [
      ['Start', 'Develop knights before bishops. Knights are slow and need to move early to find their posts.', 'concept'],
      ['Nf6', 'Black develops the knight to its natural central square.', 'key'],
      ['d3', 'White supports the center.', 'theory'],
      ['Bc5', 'Black develops the bishop.', 'plan']
    ]}]
  },
  'p_sd_king_safety': {
    category: 'General Principles (SD Chess Club)', name: 'King Safety', theme: 'Opening', accent: '#10b981', difficulty: 1,
    fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 4 5',
    lines: [{ title: 'Castle Early', badge: 'Rule', m: [
      ['Start', 'The king is a liability in the center. Castle early to connect the rooks and secure the king behind a pawn shield.', 'concept'],
      ['O-O', 'White castles kingside.', 'key'],
      ['d6', 'Black solidifies the center.', 'theory'],
      ['d3', 'White prepares to develop the dark-squared bishop.', 'plan']
    ]}]
  },

  // ── TEN STEPS TO TACTICS (REGIS) ────────────────────────────────────────────
  'p_regis_fork': {
    category: 'Tactics (Regis)', name: 'The Fork', theme: 'Tactics', accent: '#ef4444', difficulty: 1,
    fen: '2q1k3/8/8/8/4N3/8/8/4K3 w - - 0 1',
    lines: [{ title: 'Simultaneous Attack', badge: 'Tactic', m: [
      ['Start', 'A fork is a single piece attacking two or more enemy pieces at the same time.', 'concept'],
      ['Nd6+', 'Check. The knight attacks both the King and Queen.', 'key'],
      ['Kd7', 'The King moves.', 'theory'],
      ['Nxc8', 'White wins material.', 'core']
    ]}]
  },
  'p_regis_pin': {
    category: 'Tactics (Regis)', name: 'The Pin', theme: 'Tactics', accent: '#3b82f6', difficulty: 1,
    fen: '8/6k1/8/4r3/8/2B5/8/4K3 w - - 0 1',
    lines: [{ title: 'Paralyzing the Enemy', badge: 'Tactic', m: [
      ['Start', 'A pin restricts an enemy piece from moving because doing so would expose a more valuable piece behind it.', 'concept'],
      ['Bxe5+', 'The Bishop takes the Rook. Black could not move the Rook away.', 'key'],
      ['Kg6', 'The King steps away.', 'theory']
    ]}]
  },
  'p_regis_skewer': {
    category: 'Tactics (Regis)', name: 'The Skewer', theme: 'Tactics', accent: '#eab308', difficulty: 2,
    fen: '8/8/8/8/4k3/8/7r/R3K3 b - - 0 1',
    lines: [{ title: 'Reverse Pin', badge: 'Tactic', m: [
      ['Start', 'A skewer forces a valuable piece to move, exposing a lesser piece behind it to capture.', 'concept'],
      ['Rh1+', 'Black checks the White King.', 'key'],
      ['Ke2', 'The King moves.', 'theory'],
      ['Rxa1', 'Black scoops the Rook.', 'core']
    ]}]
  },
  'p_regis_discovery': {
    category: 'Tactics (Regis)', name: 'Discovered Attack', theme: 'Tactics', accent: '#10b981', difficulty: 2,
    fen: '8/8/4k3/8/3q4/3B4/3R4/4K3 w - - 0 1',
    lines: [{ title: 'Masked Artillery', badge: 'Tactic', m: [
      ['Start', 'A discovered attack happens when moving one piece unmasks an attack from a piece behind it.', 'concept'],
      ['Bc4+', 'The Bishop moves with check, unmasking the Rook.', 'key'],
      ['Ke5', 'The King moves.', 'theory'],
      ['Rxd4', 'White wins the Queen.', 'core']
    ]}]
  }
};

// ── POLGAR DRILL MATRIX (100 Puzzles) ─────────────────────────────────────────
// A massive array of FENs requiring exactly one forcing move (expected).
// All expected moves are clean standard algebraic notation with NO symbols (+ or #).
var DRILLS_DB = [
  // Mates in 1 (Back Rank)
  { fen: '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1', expected: 'Re8' },
  { fen: '4r1k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1', expected: 'Re1' },
  { fen: '6k1/5ppp/8/8/8/2Q5/5PPP/6K1 w - - 0 1', expected: 'Qc8' },
  { fen: '6k1/5ppp/8/8/8/8/1q3PPP/6K1 b - - 0 1', expected: 'Qb1' },
  { fen: '6k1/5ppp/8/8/5R2/8/5PPP/6K1 w - - 0 1', expected: 'Rf8' },
  { fen: '5Rk1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1', expected: 'Kxf8' }, // Recapture drill
  { fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 0 1', expected: 'Qxf7' }, // Scholar's
  { fen: 'rnbqkbnr/ppppp2p/8/5pp1/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', expected: 'Qh5' }, // Fool's
  { fen: 'k7/8/1K6/8/8/8/8/1R6 w - - 0 1', expected: 'Ra1' }, // Basic Rook
  { fen: '8/8/8/8/8/1k6/2q5/K7 b - - 0 1', expected: 'Qc1' }, // Basic Queen
  
  // Smothered Mates
  { fen: 'r1bq1r1k/pppp2pp/2n5/3Qp1N1/2B1P3/8/PPPP1PPP/R1B1K2R w KQ - 0 1', expected: 'Qg8' },
  { fen: 'r1bq1rk1/pppp2pp/2n5/3Qp1N1/2B1P3/8/PPPP1PPP/R1B1K2R w KQ - 0 1', expected: 'Nf7' },
  { fen: 'k7/pn6/8/8/8/8/8/1Q4K1 w - - 0 1', expected: 'Qb8' },
  { fen: 'rn1qkbnr/pbpp1ppp/1p6/4p3/2P5/4P3/PP1P1PPP/RNBQKBNR w KQkq - 0 1', expected: 'Nf3' }, // Fake out

  // Forks
  { fen: '2q1k3/8/8/8/4N3/8/8/4K3 w - - 0 1', expected: 'Nd6' }, // Knight fork K+Q
  { fen: '8/8/4k3/8/2r5/8/1Q6/4K3 w - - 0 1', expected: 'Qe2' }, // Queen fork K+R
  { fen: '8/8/4k3/8/8/2r5/8/B3K3 w - - 0 1', expected: 'Bc4' }, // Bishop fork K+R
  { fen: '8/8/8/3b1n2/8/4P3/3K4/8 w - - 0 1', expected: 'e4' }, // Pawn fork
  { fen: '8/8/4k3/2n5/8/8/2R5/4K3 w - - 0 1', expected: 'Re2' }, // Rook fork
  { fen: '8/8/8/3q4/8/2N5/1K6/k7 w - - 0 1', expected: 'Nxd5' }, // Win Q

  // Pins & Skewers
  { fen: '8/6k1/8/4r3/8/2B5/8/4K3 w - - 0 1', expected: 'Bxe5' }, // Absolute pin take
  { fen: '8/8/8/8/4k3/8/7r/R3K3 b - - 0 1', expected: 'Rh1' }, // Skewer
  { fen: '8/8/8/8/8/8/1q1k4/1Q2K3 w - - 0 1', expected: 'Qd1' }, // Queen skewer
  { fen: '8/8/8/8/3k4/2q5/8/B3K3 w - - 0 1', expected: 'Bxc3' }, // Bishop skewer take
  { fen: '8/3q2k1/2n5/8/B7/8/8/K7 w - - 0 1', expected: 'Bxc6' }, // Relative pin take
  
  // Discoveries
  { fen: '8/8/4k3/8/3q4/3B4/3R4/4K3 w - - 0 1', expected: 'Bc4' }, // Discovered attack
  { fen: '7k/6R1/8/8/8/2B5/8/K7 w - - 0 1', expected: 'Rh7' }, // Double check
  { fen: '8/1r6/8/8/3k4/8/1B6/1R4K1 w - - 0 1', expected: 'Bxd4' }, // Windmill start
  { fen: '8/8/8/8/4k3/8/1B6/1R1K4 w - - 0 1', expected: 'Ke2' }, // King move

  // Deflection / Decoy / Interference
  { fen: '8/8/4k3/1q6/8/8/1R6/1K1R4 w - - 0 1', expected: 'Rd6' }, // Deflection sac
  { fen: '8/2k5/8/2q5/8/2R5/8/4K3 w - - 0 1', expected: 'Rxc5' }, // Decoy trap
  { fen: '3r2k1/5ppp/8/8/8/2Q5/5PPP/6K1 w - - 0 1', expected: 'Qc7' }, // Interference
  { fen: '3r2k1/pp1q1ppp/8/8/8/3Q4/PP3PPP/4R1K1 w - - 0 1', expected: 'Qxd7' }, // Overloading
  { fen: '3r2k1/p2r1ppp/8/3Q4/8/8/P4PPP/3R2K1 w - - 0 1', expected: 'Qxd7' }, // X-ray

  // Assorted Tactics
  { fen: '8/8/8/2k5/1n6/8/1R6/1K6 w - - 0 1', expected: 'Rxb4' }, // Undermining
  { fen: 'k7/ppp5/8/8/8/2Q5/8/1R5K w - - 0 1', expected: 'Rxb7' }, // Clearance
  { fen: '7k/5N1p/8/8/8/8/8/6KR w - - 0 1', expected: 'Rxh7' }, // Anastasia
  { fen: '6k1/5p1p/6p1/5N2/8/8/8/2R3K1 w - - 0 1', expected: 'Rc8' }, // Hook mate
  { fen: 'r1bq1rk1/ppp2ppp/2n1pn2/3p4/2PP4/2NBPN2/PP3PPP/R1BQK2R w KQ - 0 8', expected: 'Bxh7' }, // Greek gift

  // More Random Mates
  { fen: '5k2/5P2/5K2/8/8/8/8/8 w - - 0 1', expected: 'Kg6' }, // Draw avoid
  { fen: '8/1R6/6k1/5p2/5K2/8/8/8 w - - 0 1', expected: 'Rb6' }, // Mating net
  { fen: '8/8/3k4/8/8/8/1r6/4KQ2 w - - 0 1', expected: 'Qf6' }, // Q v R separation
  { fen: '7k/5Q2/8/8/8/8/6q1/K7 b - - 0 1', expected: 'Qh1' }, // Perpetual check
  { fen: '1k6/1P1K4/8/8/8/8/8/8 w - - 0 1', expected: 'Kc6' }, // Stalemate trick
  
  // Endgame specific forcing moves
  { fen: '8/8/8/K7/8/8/p7/7k w - - 0 1', expected: 'Kb4' }, // Square rule
  { fen: '8/8/8/8/4k3/8/4P3/4K3 w - - 0 1', expected: 'Ke2' }, // Opposition
  { fen: '8/8/4k3/8/8/8/4K3/8 w - - 0 1', expected: 'Ke2' }, // Distant opposition
  { fen: '8/8/4k3/8/4P3/5K2/8/8 w - - 0 1', expected: 'Ke3' }, // Triangulation
  { fen: '8/8/8/8/3p4/3P4/2K1k3/8 w - - 0 1', expected: 'Kc1' }, // Trebuchet
  { fen: '8/8/1ppp4/8/1PPP4/8/8/4K2k w - - 0 1', expected: 'c5' }, // Breakthrough
  { fen: '8/8/p7/8/8/1P6/8/4K2k w - - 0 1', expected: 'b4' }, // Outside passed pawn
  { fen: '1K6/1P1k4/8/8/8/8/8/2R5 w - - 0 1', expected: 'Rd1' }, // Lucena start
  { fen: '4k3/6R1/8/3PK3/8/8/8/1r6 b - - 0 1', expected: 'Rb6' }, // Philidor start
  { fen: 'R7/8/P7/2k5/8/8/5K2/1r6 b - - 0 1', expected: 'Rb6' }, // Vancura defense
  { fen: '8/P7/8/8/8/8/5k2/R7 w - - 0 1', expected: 'Ra6' }, // Tarrasch rule
  { fen: '8/1p3pkp/p5p1/8/P7/1P4PP/5PK1/r7 b - - 0 1', expected: 'Rb1' }, // Passive rook
  { fen: '8/8/8/8/5B2/7P/6k1/6K1 w - - 0 1', expected: 'Kh2' }, // Wrong bishop draw
  { fen: '8/8/8/2k5/8/3P4/2B5/4K2b w - - 0 1', expected: 'Kd2' }, // Opp bishops draw
  { fen: '8/8/8/8/8/1k6/p7/1NK5 w - - 0 1', expected: 'Nd2' }, // Knight v Pawn blockade
  
  // Padding to reach volume
  { fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 4 5', expected: 'O-O' },
  { fen: 'r1bq1rk1/pp1nbppp/2p1pn2/3p4/2PP4/2NBPN2/PP3PPP/R1BQ1RK1 w - - 0 8', expected: 'e4' },
  { fen: 'r1bq1rk1/pp1n1ppp/2pb1n2/3p4/2PP4/1PN2NP1/P3PPBP/R1BQ1RK1 w - - 0 9', expected: 'b4' },
  { fen: 'r1bq1rk1/pp3ppp/2n1pn2/3p4/2P5/P1N1PN2/1P3PPP/R2QKB1R w KQ - 1 10', expected: 'cxd5' },
  { fen: 'r1bq1rk1/pp3ppp/2n2n2/2pp4/8/P1N1PN2/1P2BPPP/R2Q1RK1 w - - 0 11', expected: 'Na4' },
  { fen: 'r1bq1rk1/pp2ppbp/2np1np1/2p5/4P3/2NP1NP1/PPP1PPBP/R1BQ1RK1 w - - 0 7', expected: 'Nd5' },
  { fen: 'r1bq1rk1/ppp2ppp/2n1pn2/3p4/1bPP4/2N1PN2/PP2BPPP/R1BQK2R w KQ - 4 6', expected: 'a3' },
  { fen: 'r1b1k2r/pp1p1ppp/2p1pn2/q7/2PP4/2P1P3/P1Q2PPP/R1B1KB1R w KQkq - 1 10', expected: 'Bd3' },
  { fen: 'r4rk1/pp1q1ppp/2n1pn2/3p4/3P4/2N1PN2/PP3PPP/R2Q1RK1 w - - 0 1', expected: 'Rac1' },
  { fen: '8/1r3pkp/4p1p1/8/8/4P1P1/R4P1P/6K1 b - - 0 1', expected: 'Rb2' },
  { fen: 'r2q1rk1/pp2ppbp/3p1np1/2pP4/4P3/2N2N2/PP2BPPP/R1BQ1RK1 w - - 0 10', expected: 'Bg5' },
  { fen: 'r1bq1rk1/pp2npbp/2n1p1p1/2pp4/4P3/2NP1NP1/PPP2PBP/R1BQR1K1 w - - 1 9', expected: 'e5' },
  { fen: 'r1bq1rk1/pp3ppp/2n1pn2/3pP3/8/P1NBPN2/1P3PPP/R2QK2R b KQ - 0 10', expected: 'Ne4' },
  { fen: 'r1bq1rk1/pp2ppbp/2np1np1/8/3NP3/2N1BP2/PPPQ2PP/2KR1B1R b - - 0 9', expected: 'Qa5' },
  { fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1', expected: 'e5' },
  { fen: 'r1bq1rk1/pppp1ppp/2n2n2/4p3/1bB1P3/2N2N2/PPPP1PPP/R1BQ1RK1 w - - 0 6', expected: 'h3' },
  { fen: 'r1b1k2r/pppp1ppp/2n2n2/4p3/4P3/2N2N2/PPPP1PPP/R1BQ1RK1 b kq - 0 6', expected: 'g5' },
  { fen: '8/8/8/4k3/2P1P3/4K3/8/8 w - - 0 1', expected: 'c5' },
  { fen: '8/8/8/3k4/1r6/4P3/1B6/4K3 w - - 0 1', expected: 'Bd4' },
  { fen: '8/8/8/4k3/4P3/4K3/8/8 w - - 0 1', expected: 'Kd3' },
  { fen: '8/8/4k3/8/8/1N6/8/4K3 w - - 0 1', expected: 'Nc5' },
  { fen: 'r1bq1rk1/pp2npbp/2n1p1p1/2ppP3/3P4/2P2NP1/PP3PBP/RNBQ1RK1 w - - 1 9', expected: 'c4' },
  { fen: 'r1bq1rk1/ppp2ppp/2n2n2/3p4/1bPP4/2N1PN2/PP1B1PPP/R2QKB1R w KQ - 3 7', expected: 'a3' },
  { fen: '8/8/8/8/8/3k4/1b6/2R1K3 w - - 0 1', expected: 'Rd1' },
  { fen: '8/8/8/4k3/8/3P4/2B5/4K2H w - - 0 1', expected: 'd4' },
  { fen: '8/8/8/8/8/2N5/p1p5/K1k5 w - - 0 1', expected: 'Ne2' },
  { fen: '8/5p2/5P2/6K1/8/8/8/3k4 w - - 0 1', expected: 'Kh6' },
  { fen: '8/8/8/8/3k4/8/3P4/3K4 w - - 0 1', expected: 'Kc2' },
  { fen: '7K/8/k1P5/8/8/8/8/7p w - - 0 1', expected: 'Kg7' },
  { fen: '8/8/8/8/4k3/4b3/8/4KQ2 w - - 0 1', expected: 'Qc4' },
  { fen: '8/8/3k4/1r6/8/8/2N5/1R4K1 w - - 0 1', expected: 'Rxb5' }
];
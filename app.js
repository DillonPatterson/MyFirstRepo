// SECTION VIEWER, DRILLS, AND ANALYSIS ARE OWNED BY FEATURE MODULES

// SECTION SWITCHING
// ══════════════════════════════════════════════════════════════════════════════
const SECTION_ACCENTS={openings:'#e5a93c',tactics:'#ef4444',middlegame:'#3b82f6',endgame:'#e5a93c',principles:'#a855f7',drills:'#10b981',analysis:'#6b7280',sandbox:'#10b981'};
window.SECTION_ACCENTS = SECTION_ACCENTS;

function switchSection(section){
  document.querySelectorAll('.section-view').forEach(v=>v.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
  const sv=_el('section-'+section);if(sv)sv.classList.add('active');
  const tb=document.querySelector('[data-section="'+section+'"]');if(tb)tb.classList.add('active');
  if(section!=='openings')document.documentElement.style.setProperty('--accent',SECTION_ACCENTS[section]||'#e5a93c');
  else if(currentSystemId){const _sys=OpeningService.getSystemData(currentSystemId);if(_sys?.accent)document.documentElement.style.setProperty('--accent',_sys.accent);}
  requestAnimationFrame(()=>{
    if(section==='openings'){
      createGrid('board',isFlipped);
      if(currentSystemId)updateUI();
      else renderBoard('board','piece-layer',game,isFlipped);
      drawVisionRays();
    }
    ['tactics','middlegame','endgame','principles'].forEach(name=>{
      if(section===name&&sectionState[name]&&sectionState[name].currentKey){
        const ids=getSectionIds(name),s=sectionState[name];
        if(ids){createGrid(ids.board,s.isFlipped);updateSectionUI(name);}
      }
    });
    if(section==='drills'&&_el('drills-board')){createGrid('drills-board',drillFlipped);renderBoard('drills-board','drills-piece-layer',drillGame,drillFlipped);}
    if(section==='analysis'&&_el('analysis-board')){createGrid('analysis-board',analysisFlipped);updateAnalysisBoardUI();drawEvalGraph();}
    if(section==='sandbox'&&_el('sb-board')){createGrid('sb-board',sbFlipped);sbRedrawBoard();sbRenderClocks();}
  });
}

// ══════════════════════════════════════════════════════════════════════════════
// HOVER COACHING ENGINE
// ══════════════════════════════════════════════════════════════════════════════
function pieceFullName(t){return{p:'Pawn',n:'Knight',b:'Bishop',r:'Rook',q:'Queen',k:'King'}[t]||t.toUpperCase();}
function pieceSymbol(t){return{p:'♟',n:'♞',b:'♝',r:'♜',q:'♛',k:'♚',P:'♙',N:'♘',B:'♗',R:'♖',Q:'♕',K:'♔'}[t]||t.toUpperCase();}

function buildAttackerList(chessObj, sqId, color){
  const board=chessObj.board();
  const file=sqId.charCodeAt(0)-97, rank=8-parseInt(sqId[1]);
  const result=[];
  board.forEach((row,r)=>row.forEach((piece,c)=>{
    if(!piece||piece.color!==color)return;
    const attacks=getAttacks(board,r,c,piece);
    if(attacks.some(([ar,ac])=>ar===rank&&ac===file)){result.push(pieceSymbol(piece.type)+(FILES[c]+(8-r)));}
  }));
  return result;
}

function getSquareCoaching(chessObj, sqId, maps, piece){
  const wCount=maps.wAtk[sqId]?maps.wAtk[sqId].length:0;
  const bCount=maps.bAtk[sqId]?maps.bAtk[sqId].length:0;
  const wDef=maps.wDef[sqId]?maps.wDef[sqId].length:0;
  const bDef=maps.bDef[sqId]?maps.bDef[sqId].length:0;
  const file=sqId.charCodeAt(0)-97, rank=8-parseInt(sqId[1]);
  const isCentral=(rank>=2&&rank<=5&&file>=2&&file<=5);
  if(piece&&piece.type!=='k'){
    const atk=piece.color==='w'?bCount:wCount;
    const def=piece.color==='w'?wDef:bDef;
    if(atk>0&&def===0)return{color:'#ef4444',text:'⚠ Hanging! No defenders — move or protect this piece immediately.'};
    if(atk>def)return{color:'#f97316',text:'⚠ Under pressure — '+atk+' attacker'+(atk>1?'s':'')+' vs '+def+' defender'+(def!==1?'s':'')+'. Consider reinforcing.'};
    if(atk>0&&atk===def)return{color:'#eab308',text:'⚡ Tense trade possible — equal attackers and defenders ('+atk+' each).'};
    if(atk===0&&def===0)return{color:'#6b7280',text:'◦ Undefended but safe for now.'};
    return{color:'#10b981',text:'✓ Safe — defended by '+def+' piece'+(def!==1?'s':'')+', not under attack.'};
  }
  if(!piece){
    if(wCount>0&&bCount===0)return{color:'#10b981',text:'✓ White controls this square ('+wCount+' attacker'+(wCount!==1?'s':'')+').'};
    if(bCount>0&&wCount===0)return{color:'#ef4444',text:'✗ Black controls this square ('+bCount+' attacker'+(bCount!==1?'s':'')+').'};
    if(wCount>0&&bCount>0){
      if(wCount>bCount)return{color:'#10b981',text:'⚡ Contested — White leads '+wCount+' vs '+bCount+'.'};
      if(bCount>wCount)return{color:'#ef4444',text:'⚡ Contested — Black leads '+bCount+' vs '+wCount+'.'};
      return{color:'#eab308',text:'⚡ Equally contested ('+wCount+' each). High tension square.'};
    }
    if(isCentral)return{color:'#6b7280',text:'◦ Central square — uncontested. Consider occupying or controlling it.'};
  }
  return null;
}

function initHoverStats(){
  const tooltip=document.getElementById('hover-tooltip');
  if(!tooltip)return;
  let hoverHighlights=[], hoverSvgId=null;

  function clearHighlights(){
    hoverHighlights.forEach(el=>{el.classList.remove('hover-move-target','hover-move-attack');});
    hoverHighlights=[];
    if(hoverSvgId){const svg=document.getElementById(hoverSvgId);if(svg)svg.querySelectorAll('.hover-ray').forEach(el=>el.remove());hoverSvgId=null;}
  }

  function getSvgId(bid){
    if(bid==='board')return'svg-layer';
    return bid.replace(/-board$/,'')+'-svg-layer';
  }
  function getFlipped(bid){
    if(bid==='board')return isFlipped;
    if(bid==='analysis-board')return analysisFlipped;
    if(bid==='tactics-board')return sectionState.tactics.isFlipped||false;
    if(bid==='mg-board')return sectionState.middlegame.isFlipped||false;
    if(bid==='eg-board')return sectionState.endgame.isFlipped||false;
    if(bid==='principles-board')return sectionState.principles.isFlipped||false;
    if(bid==='drills-board')return drillFlipped||false;
    if(bid==='sb-board')return sbFlipped||false;
    return false;
  }

  function svgLine(svg,x1,y1,x2,y2,color,width,dash){
    const l=document.createElementNS('http://www.w3.org/2000/svg','line');
    l.setAttribute('x1',x1+'%');l.setAttribute('y1',y1+'%');l.setAttribute('x2',x2+'%');l.setAttribute('y2',y2+'%');
    l.setAttribute('stroke',color);l.setAttribute('stroke-width',width+'%');l.setAttribute('class','hover-ray');
    if(dash)l.setAttribute('stroke-dasharray',dash);
    svg.appendChild(l);
  }

  function drawKnightRays(svgId,file,rank,attacks,flipped){
    const svg=document.getElementById(svgId);if(!svg)return;
    attacks.forEach(([tr,tc])=>{
      const vfx=flipped?7-file:file,vfy=flipped?7-rank:rank;
      const vtx=flipped?7-tc:tc,vty=flipped?7-tr:tr;
      const dx=vtx-vfx;
      // Draw L: horizontal leg then vertical leg
      const mx=(vfx+dx)*12.5+6.25, my=vfy*12.5+6.25;
      const x1=vfx*12.5+6.25, y1=vfy*12.5+6.25;
      const x2=vtx*12.5+6.25, y2=vty*12.5+6.25;
      svgLine(svg,x1,y1,mx,my,'rgba(16,185,129,0.5)',0.9,'2,2');
      svgLine(svg,mx,my,x2,y2,'rgba(16,185,129,0.5)',0.9,'2,2');
      // Dot at destination
      const circ=document.createElementNS('http://www.w3.org/2000/svg','circle');
      circ.setAttribute('cx',x2+'%');circ.setAttribute('cy',y2+'%');circ.setAttribute('r','1.5%');
      circ.setAttribute('fill','rgba(16,185,129,0.6)');circ.setAttribute('class','hover-ray');
      svg.appendChild(circ);
    });
  }

  function drawSliderRays(svgId,file,rank,piece,board,flipped){
    const svg=document.getElementById(svgId);if(!svg)return;
    const dirs=[];
    if(piece.type==='b'||piece.type==='q')dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
    if(piece.type==='r'||piece.type==='q')dirs.push([-1,0],[1,0],[0,-1],[0,1]);
    const vfx=flipped?7-file:file, vfy=flipped?7-rank:rank;
    const x0=vfx*12.5+6.25, y0=vfy*12.5+6.25;
    dirs.forEach(([dr,dc])=>{
      let nr=rank+dr,nc=file+dc;
      while(nr>=0&&nr<8&&nc>=0&&nc<8){
        const target=board[nr][nc];
        const vtx=flipped?7-nc:nc,vty=flipped?7-nr:nr;
        const x2=vtx*12.5+6.25, y2=vty*12.5+6.25;
        if(target){
          const col=target.color!==piece.color?'rgba(239,68,68,0.6)':'rgba(120,120,120,0.3)';
          svgLine(svg,x0,y0,x2,y2,col,0.7);
          break;
        } else {
          svgLine(svg,x0,y0,x2,y2,'rgba(16,185,129,0.3)',0.7);
        }
        nr+=dr;nc+=dc;
      }
    });
  }

  document.body.addEventListener('mousemove',e=>{
    const sq=e.target.closest('.sq');
    clearHighlights();
    if(!sq){tooltip.style.display='none';return;}
    const boardEl=sq.closest('.board');if(!boardEl)return;

    let activeGame=game;
    const bid=boardEl.id;
    if(bid.includes('analysis'))activeGame=analysisGame;
    else if(bid.includes('tactics'))activeGame=sectionState.tactics&&sectionState.tactics.game?sectionState.tactics.game:game;
    else if(bid.includes('mg'))activeGame=sectionState.middlegame&&sectionState.middlegame.game?sectionState.middlegame.game:game;
    else if(bid.includes('eg'))activeGame=sectionState.endgame&&sectionState.endgame.game?sectionState.endgame.game:game;
    else if(bid.includes('principles'))activeGame=sectionState.principles&&sectionState.principles.game?sectionState.principles.game:game;
    else if(bid.includes('drills'))activeGame=drillGame;

    const sqId=sq.dataset.square;
    const piece=activeGame.get(sqId);
    const maps=buildAttackMaps(activeGame);
    const wAttackers=buildAttackerList(activeGame,sqId,'w');
    const bAttackers=buildAttackerList(activeGame,sqId,'b');
    const svgId=getSvgId(bid);
    const flipped=getFlipped(bid);

    let html='<div style="font-family:\'Source Code Pro\',monospace;font-size:11px;font-weight:800;color:#fff;letter-spacing:2px;margin-bottom:5px;">'+sqId.toUpperCase()+'</div>';

    if(piece){
      const col=piece.color==='w'?'#f0f0f0':'#aaaaaa';
      html+='<div style="font-size:13px;font-weight:600;color:'+col+';margin-bottom:6px;">'+pieceSymbol(piece.type)+' '+pieceFullName(piece.type)+'</div>';

      const board=activeGame.board();
      const file=sqId.charCodeAt(0)-97, rank=8-parseInt(sqId[1]);
      const rawAttacks=getAttacks(board,rank,file,piece);

      if(piece.color===activeGame.turn()){
        // Active turn: show legal moves
        const moves=activeGame.moves({square:sqId,verbose:true});
        if(moves.length){
          html+='<div style="font-size:11px;color:#10b981;margin-bottom:5px;">▸ '+moves.length+' legal move'+(moves.length!==1?'s':'')+'</div>';
          moves.forEach(mv=>{
            const tEl=document.getElementById(bid+'-sq-'+mv.to);
            if(tEl){const isCapture=mv.flags.includes('c')||mv.flags.includes('e');tEl.classList.add(isCapture?'hover-move-attack':'hover-move-target');hoverHighlights.push(tEl);}
          });
        }else{
          html+='<div style="font-size:11px;color:#6b7280;margin-bottom:5px;">No legal moves</div>';
        }
      } else {
        // Inactive turn: show coverage pattern
        rawAttacks.forEach(([tr,tc])=>{
          const toSq=FILES[tc]+(8-tr);
          const tEl=document.getElementById(bid+'-sq-'+toSq);
          if(tEl){
            const tp=board[tr][tc];
            tEl.classList.add(tp&&tp.color!==piece.color?'hover-move-attack':'hover-move-target');
            hoverHighlights.push(tEl);
          }
        });
        html+='<div style="font-size:11px;color:#6b7280;margin-bottom:5px;">Coverage: '+rawAttacks.length+' square'+(rawAttacks.length!==1?'s':'')+'</div>';
      }

      // Draw visual rays on SVG layer
      hoverSvgId=svgId;
      if(piece.type==='n') drawKnightRays(svgId,file,rank,rawAttacks,flipped);
      else if('brq'.includes(piece.type)) drawSliderRays(svgId,file,rank,piece,board,flipped);

    }else{
      html+='<div style="font-size:11px;color:#6b7280;margin-bottom:6px;">Empty square</div>';
    }

    // Attacker lists — show piece symbol + from-square
    if(wAttackers.length){
      html+='<div style="margin-top:4px;"><span style="font-size:9px;color:#9ca3af;text-transform:uppercase;letter-spacing:.5px;font-family:\'Source Code Pro\',monospace;">White controls</span><br>';
      html+=wAttackers.map(a=>'<span style="color:#e5e7eb;font-size:12px;margin-right:6px;">'+a+'</span>').join('');
      html+='</div>';
    }
    if(bAttackers.length){
      html+='<div style="margin-top:3px;"><span style="font-size:9px;color:#9ca3af;text-transform:uppercase;letter-spacing:.5px;font-family:\'Source Code Pro\',monospace;">Black controls</span><br>';
      html+=bAttackers.map(a=>'<span style="color:#aaaaaa;font-size:12px;margin-right:6px;">'+a+'</span>').join('');
      html+='</div>';
    }

    const coaching=getSquareCoaching(activeGame,sqId,maps,piece);
    if(coaching){
      html+='<div style="margin-top:7px;padding-top:6px;border-top:1px solid rgba(255,255,255,.08);font-size:12px;line-height:1.5;color:'+coaching.color+';">'+coaching.text+'</div>';
    }

    tooltip.innerHTML=html;
    tooltip.style.display='block';
    const tx=e.pageX+16, ty=Math.min(e.pageY+16,window.innerHeight-220);
    tooltip.style.left=tx+'px';tooltip.style.top=ty+'px';
  });

  document.body.addEventListener('mouseleave',()=>{clearHighlights();tooltip.style.display='none';});
}

// ═══════════════════════════════════════════════════════════════════════════
// SANDBOX BOARD  —  humanized engine opponent, P-Code coaching, chess clock
// ═══════════════════════════════════════════════════════════════════════════

// ── Difficulty presets ────────────────────────────────────────────────────
const SB_DIFF = {
  beginner:     { label:'Beginner',     skill:2,  thinkMin:1200, thinkMax:3000 },
  club:         { label:'Club Player',  skill:6,  thinkMin:2000, thinkMax:5000 },
  intermediate: { label:'Intermediate', skill:10, thinkMin:2500, thinkMax:7200 },
  strong:       { label:'Strong',       skill:15, thinkMin:3200, thinkMax:8800 },
  master:       { label:'Master',       skill:20, thinkMin:4500, thinkMax:10000},
};

// ── Clock presets ─────────────────────────────────────────────────────────
const SB_CLOCKS = [
  { label:'No Clock',       base:0,    inc:0  },
  { label:'Bullet  1 | 0', base:60,   inc:0  },
  { label:'Bullet  2 | 1', base:120,  inc:1  },
  { label:'Blitz   3 | 0', base:180,  inc:0  },
  { label:'Blitz   5 | 0', base:300,  inc:0  },
  { label:'Blitz   5 | 3', base:300,  inc:3  },
  { label:'Rapid  10 | 0', base:600,  inc:0  },
  { label:'Rapid  10 | 5', base:600,  inc:5  },
  { label:'Rapid  15 | 10',base:900,  inc:10 },
  { label:'Classic   30',  base:1800, inc:0  },
];

// ── State ─────────────────────────────────────────────────────────────────
const sbGame = new Chess();
let sbFlipped         = false;
let sbSelectedSq      = null;
let sbPlayerColor     = 'w';
let sbCurrentDiff     = 'club';
let sbGameActive      = false;
let sbThinking        = false;
let sbLastPreFen      = null;

// Engine
let sbSF              = null;   // Stockfish worker
let sbSFReady         = false;
let sbPendingBestMove = null;   // callback waiting for bestmove line

// Move tracking
let sbHistory         = [];     // [{san,from,to,color,fenAfter}]
let sbViolations      = [];     // P-code strings logged this game

// Clock
let sbClockEnabled    = false;
let sbWhiteMs         = 0;
let sbBlackMs         = 0;
let sbIncrMs          = 0;
let sbClockRunning    = false;
let sbClockTimer      = null;
let sbLastTick        = 0;

// ── Engine boot ───────────────────────────────────────────────────────────
function sbBootEngine(onReady) {
  const el = document.getElementById('sb-engine-status');
  if (sbSFReady) { if (onReady) onReady(); return; }
  if (el) el.innerText = 'Engine: Loading…';

  // Try local Stockfish.js first, fallback to CDN
  const urls = [
    'https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.0/stockfish.js'
  ];
  const tryNext = (i) => {
    if (i >= urls.length) {
      if (el) el.innerText = 'Engine: Offline'; return;
    }
    fetch(urls[i]).then(r => r.text()).then(code => {
      sbSF = new Worker(URL.createObjectURL(new Blob([code], {type:'application/javascript'})));
      sbSF.onmessage = e => sbOnEngineMsg(e.data, onReady);
      sbSF.postMessage('uci');
    }).catch(() => tryNext(i + 1));
  };
  tryNext(0);
}

function sbOnEngineMsg(line, onReadyCb) {
  const el = document.getElementById('sb-engine-status');
  if (line === 'uciok') {
    sbSF.postMessage('setoption name MultiPV value 1');
    sbSFReady = true;
    if (el) el.innerText = 'Engine: Ready';
    if (onReadyCb) onReadyCb();
    return;
  }
  if (line.startsWith('bestmove')) {
    if (el) el.innerText = 'Engine: Ready';
    const m = line.match(/bestmove ([a-h][1-8][a-h][1-8][qrbn]?)/);
    if (m && sbPendingBestMove) {
      const cb = sbPendingBestMove;
      sbPendingBestMove = null;
      cb(m[1]);
    }
  }
}

// Send a movetime command and await bestmove
function sbAskEngine(fen, skill, movetime, cb) {
  const fire = () => {
    sbPendingBestMove = cb;
    sbSF.postMessage('setoption name Skill Level value ' + skill);
    sbSF.postMessage('position fen ' + fen);
    sbSF.postMessage('go movetime ' + movetime);
    const el = document.getElementById('sb-engine-status');
    if (el) el.innerText = 'Engine: Thinking…';
  };
  if (sbSFReady) fire();
  else sbBootEngine(fire);
}

// ── Init (called from window.onload) ─────────────────────────────────────
function initSandbox() {
  // Guard: skip entirely if sandbox section is not in the DOM
  if (!document.getElementById('section-sandbox')) return;

  // Populate clock select
  const sel = document.getElementById('sb-clock-select');
  if (sel) {
    SB_CLOCKS.forEach((c, i) => {
      const o = document.createElement('option');
      o.value = i;
      o.innerText = c.label;
      sel.appendChild(o);
    });
    sel.value = 6; // default: Rapid 10|0
  }

  // Difficulty buttons
  document.querySelectorAll('.sb-diff-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      sbCurrentDiff = btn.dataset.diff;
      document.querySelectorAll('.sb-diff-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      sbUpdateOppLabel();
    });
  });

  // Play-as buttons
  document.querySelectorAll('.sb-color-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      sbPlayerColor = btn.dataset.color;
      document.querySelectorAll('.sb-color-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Control buttons — each guarded
  const _sb = id => document.getElementById(id);
  if (_sb('sb-btn-new'))      _sb('sb-btn-new').addEventListener('click', sbNewGame);
  if (_sb('sb-btn-resign'))   _sb('sb-btn-resign').addEventListener('click', () => sbEndGame('resign'));
  if (_sb('sb-btn-flip'))     _sb('sb-btn-flip').addEventListener('click', () => { sbFlipped = !sbFlipped; createGrid('sb-board', sbFlipped); sbRedrawBoard(); });
  if (_sb('sb-btn-takeback')) _sb('sb-btn-takeback').addEventListener('click', sbTakeback);
  if (_sb('sb-btn-hint'))     _sb('sb-btn-hint').addEventListener('click', sbHint);
  if (_sb('sb-btn-threat'))   _sb('sb-btn-threat').addEventListener('click', sbWhatsThreat);
  if (_sb('sb-go-new'))       _sb('sb-go-new').addEventListener('click', sbNewGame);

  // Board clicks
  const sbBoardEl = _sb('sb-board');
  if (sbBoardEl) {
    sbBoardEl.addEventListener('click', e => {
      if (!sbGameActive || sbThinking) return;
      const sq = e.target.closest('.sq');
      if (sq) sbHandleClick(sq.dataset.square);
    });
  }

  // Initial render
  if (_sb('sb-board')) {
    createGrid('sb-board', sbFlipped);
    renderBoard('sb-board', 'sb-piece-layer', sbGame, sbFlipped);
  }
  sbUpdateOppLabel();

  // Boot engine in background
  sbBootEngine(null);
}

function sbUpdateOppLabel() {
  const el = document.getElementById('sb-opp-label');
  if (el) el.innerText = 'COACH  (' + (SB_DIFF[sbCurrentDiff]?.label || sbCurrentDiff) + ')';
}

// ── New Game ──────────────────────────────────────────────────────────────
function sbNewGame() {
  sbStopClock();
  sbGame.reset();
  sbHistory   = [];
  sbViolations = [];
  sbSelectedSq = null;
  sbThinking   = false;
  sbPendingBestMove = null;

  // Clock setup
  const clockEl = document.getElementById('sb-clock-select');
  const idx = clockEl ? (parseInt(clockEl.value) || 0) : 0;
  const preset = SB_CLOCKS[idx] || SB_CLOCKS[0];
  sbClockEnabled = preset.base > 0;
  sbWhiteMs = sbBlackMs = preset.base * 1000;
  sbIncrMs  = preset.inc * 1000;

  // Board orientation
  sbFlipped = (sbPlayerColor === 'b');

  // UI reset
  const gameOverEl = document.getElementById('sb-gameover'); if (gameOverEl) gameOverEl.style.display = 'none';
  const resignEl = document.getElementById('sb-btn-resign'); if (resignEl) resignEl.style.display = 'block';
  const statusEl = document.getElementById('sb-status'); if (statusEl) statusEl.innerText = 'Your turn';
  const feedEl = document.getElementById('sb-coach-feed'); if (feedEl) feedEl.innerHTML = '';
  const moveListEl = document.getElementById('sb-move-list'); if (moveListEl) moveListEl.innerHTML  = '';
  const pillEl = document.getElementById('sb-pill-strip'); if (pillEl) pillEl.innerHTML = '';
  sbUpdateOppLabel();

  createGrid('sb-board', sbFlipped);
  sbRedrawBoard();
  sbRenderClocks();

  const clockNote = sbClockEnabled
    ? ' Clock: ' + preset.label + (preset.inc ? ' (+' + preset.inc + 's/move)' : '') + '.'
    : ' No time limit.';
  sbFeed('COACH', 'New game. You are <strong>' + (sbPlayerColor==='w'?'White':'Black') + '</strong> vs. ' + (SB_DIFF[sbCurrentDiff]?.label||sbCurrentDiff) + '-level coach.' + clockNote + ' Good luck.', null, '#10b981');

  sbGameActive = true;

  if (sbPlayerColor === 'b') {
    // Engine opens
    setTimeout(() => sbFireEngine(), 700);
  } else {
    sbStartPlayerClock();
  }
}

// ── Square click / move input ─────────────────────────────────────────────
function sbHandleClick(sqId) {
  if (sbGame.turn() !== sbPlayerColor) return;

  if (!sbSelectedSq) {
    const p = sbGame.get(sqId);
    if (p && p.color === sbGame.turn()) {
      sbSelectedSq = sqId;
      sbHighlightSelected(sqId);
    }
    return;
  }

  // Try move
  sbLastPreFen = sbGame.fen();
  let mv = null;
  try { mv = sbGame.move({ from: sbSelectedSq, to: sqId, promotion: 'q' }); } catch(e) {}

  sbClearHighlights();
  sbSelectedSq = null;

  if (mv) {
    sbOnPlayerMove(mv);
  } else {
    // Maybe re-select own piece
    const p = sbGame.get(sqId);
    if (p && p.color === sbGame.turn()) {
      sbSelectedSq = sqId;
      sbHighlightSelected(sqId);
    }
  }
}

// ── Player moves ──────────────────────────────────────────────────────────
function sbOnPlayerMove(mv) {
  sbHistory.push({ san: mv.san, from: mv.from, to: mv.to, color: mv.color, fenAfter: sbGame.fen() });

  // Increment
  if (sbClockEnabled) {
    if (mv.color === 'w') sbWhiteMs += sbIncrMs;
    else                  sbBlackMs += sbIncrMs;
  }

  sbPauseClock();  // pause while engine thinks
  sbRedrawBoard();
  sbRenderMoveList();
  sbRenderPills();

  if (sbCheckOver()) return;

  // P-Code scan on player's move
  const hits = sbScan(sbLastPreFen, mv);
  if (hits.length) {
    hits.forEach(h => {
      sbViolations.push(h.code);
      sbFeed('COACH ⚑', h.msg, h.code, '#f59e0b');
    });
  } else if (sbGame.history().length <= 14) {
    sbFeed('COACH', sbCleanNote(mv), null, '#10b981');
  }

  setTimeout(() => sbFireEngine(), 120);
}

// ── Engine move ───────────────────────────────────────────────────────────
function sbFireEngine() {
  if (!sbGameActive || sbGame.turn() === sbPlayerColor || sbThinking) return;
  sbThinking = true;

  const diff   = SB_DIFF[sbCurrentDiff];
  const cmplx  = sbComplexity();
  const range  = diff.thinkMax - diff.thinkMin;
  // Human-feeling delay: complexity-weighted random in range, hard cap 10s
  const delay  = Math.min(Math.round(diff.thinkMin + range * (0.3 * Math.random() + 0.45 * Math.min(cmplx / 3.5, 1) + 0.25 * Math.random())), 10000);

  const statusEl = document.getElementById('sb-status'); if (statusEl) statusEl.innerText = 'Coach is thinking…';
  const thinkId = 'sb-thinking-' + Date.now();
  sbFeed('OPPONENT', 'thinking…', null, '#4b5563', thinkId);

  setTimeout(() => {
    if (!sbGameActive) { sbThinking = false; return; }
    const fen = sbGame.fen();
    sbAskEngine(fen, diff.skill, 700, uci => {
      sbThinking = false;
      document.getElementById(thinkId)?.remove();
      if (!sbGameActive) return;
      sbApplyEngineMove(uci);
    });
  }, delay);
}

function sbApplyEngineMove(uci) {
  let mv = null;
  try { mv = sbGame.move(uci, { sloppy: true }); } catch(e) {}
  if (!mv) { sbThinking = false; return; }

  sbHistory.push({ san: mv.san, from: mv.from, to: mv.to, color: mv.color, fenAfter: sbGame.fen() });

  if (sbClockEnabled) {
    if (mv.color === 'w') sbWhiteMs += sbIncrMs;
    else                  sbBlackMs += sbIncrMs;
  }

  sbRedrawBoard();
  sbRenderMoveList();
  sbRenderPills();

  if (sbCheckOver()) return;

  // Coach commentary
  const comment = sbCommentate(mv, sbGame);
  const pcode   = sbCommentatePCode(mv, sbGame);
  sbFeed('OPPONENT', comment, pcode, '#a78bfa');

  // Passive check at certain plies
  const ply = sbGame.history().length;
  if (ply === 16 || ply === 22 || ply === 30) sbPassiveCheck();
  if (ply === 40) sbFeed('COACH', 'Past move 20. Start thinking about endgame structure and king activation.', null, '#6b7280');

  const statusEl = document.getElementById('sb-status'); if (statusEl) statusEl.innerText = 'Your turn';
  sbStartPlayerClock();
}

// ── Position complexity (1.0 – 3.5) ──────────────────────────────────────
function sbComplexity() {
  try {
    const { wAtk, bAtk } = buildAttackMaps(sbGame);
    let tension = 0;
    sbGame.board().forEach((row, r) => row.forEach((pc, c) => {
      if (!pc || pc.type === 'k') return;
      const sq = FILES[c] + (8 - r);
      const oAtk = (pc.color === 'w' ? bAtk : wAtk)[sq];
      if (oAtk && oAtk.length) tension++;
    }));
    return 1.0 + Math.min(tension * 0.18, 1.2) + Math.min(sbGame.moves().length / 55, 0.8);
  } catch(e) { return 1.8; }
}

// ── Engine commentary ─────────────────────────────────────────────────────
function sbCommentate(mv, chessAfter) {
  const pn  = { p:'pawn', n:'knight', b:'bishop', r:'rook', q:'queen', k:'king' }[mv.piece] || mv.piece;
  const ply = chessAfter.history().length;

  if (mv.flags.includes('k')) return 'I castled kingside — king is safe, rook enters the game. Castling before move 10 is almost always correct.';
  if (mv.flags.includes('q')) return 'I castled queenside — king tucked, queenside rook activates.';
  if (mv.flags.includes('p')) {
    const prom = { q:'queen', r:'rook', b:'bishop', n:'knight' }[mv.promotion] || 'queen';
    return 'I promoted to ' + prom + ' on ' + mv.to + '. Converting a passed pawn is the clearest endgame win method.';
  }

  if (mv.captured) {
    const cn = { p:'pawn', n:'knight', b:'bishop', r:'rook', q:'queen' }[mv.captured] || 'piece';
    try {
      const { bAtk, wAtk } = buildAttackMaps(chessAfter);
      const recaps = ((mv.color === 'w' ? bAtk : wAtk)[mv.to] || []).length;
      if (recaps === 0) return 'I captured your ' + cn + ' on ' + mv.to + ' — it had no defenders. P-13: Loose Pieces Drop Off. Unguarded material is free material.';
      const val = { p:1, n:3, b:3, r:5, q:9 };
      if ((val[mv.captured] || 0) > (val[mv.piece] || 0)) return 'I won the exchange: took your ' + cn + ' with my ' + pn + '. Material advantage compounds.';
    } catch(e) {}
    return 'I captured your ' + cn + ' on ' + mv.to + ' — a forcing move that improves my coordination.';
  }

  if (mv.san.includes('+')) return 'I gave check on ' + mv.to + '. Checks force a response. This is exactly what P-11 (CCT: Checks, Captures, Threats) is about — scan these first every move.';

  if (ply <= 16) {
    if (mv.piece === 'n' || mv.piece === 'b') {
      const f = mv.to.charCodeAt(0) - 97;
      return 'I developed my ' + pn + ' to ' + mv.to + (f >= 2 && f <= 5 ? ' — central square, maximum influence' : ' — active development, preparing to castle') + '.';
    }
    if (mv.piece === 'p') {
      const f = mv.to.charCodeAt(0) - 97;
      if (f === 3 || f === 4) return 'I pushed my central pawn to ' + mv.to + '. Central pawn control is the first opening priority.';
      return 'Pawn to ' + mv.to + ' — fighting for space and opening lines for pieces.';
    }
  }

  if (mv.piece === 'r') return 'Rook to ' + mv.to + '. Rooks belong on open files or behind passed pawns — they need room to project force.';
  if (mv.piece === 'q') {
    if (ply < 12) return 'Queen to ' + mv.to + '. Watch for queen forks from here.';
    return 'Queen repositioned to ' + mv.to + ' — coordinating with pieces to create threats.';
  }
  if (mv.piece === 'n') return 'Knight to ' + mv.to + '. Outpost knights with no opposing pawns to dislodge them are extremely powerful.';
  if (mv.piece === 'b') return 'Bishop to ' + mv.to + ' — open diagonal, maximum range.';
  if (mv.piece === 'k') {
    if (ply > 55) return 'King to ' + mv.to + '. Endgame: centralize your king, it becomes a fighting piece.';
    return 'King to ' + mv.to + ' — finding a safer square.';
  }
  return mv.san + ' — improving coordination and maintaining pressure.';
}

function sbCommentatePCode(mv, chessAfter) {
  if (mv.captured) {
    try {
      const { bAtk, wAtk } = buildAttackMaps(chessAfter);
      if (((mv.color === 'w' ? bAtk : wAtk)[mv.to] || []).length === 0) return 'P-13';
    } catch(e) {}
  }
  if (mv.san.includes('+')) return 'P-11';
  return null;
}

// ── P-Code violation scanner ──────────────────────────────────────────────
function sbScan(preFen, movePlayed) {
  const hits = [];
  const pc   = sbPlayerColor;

  try {
    const { wAtk, bAtk, wDef, bDef } = buildAttackMaps(sbGame);
    const board = sbGame.board();

    // P-13: did the move leave a piece hanging?
    board.forEach((row, r) => row.forEach((piece, c) => {
      if (!piece || piece.type === 'k' || piece.color !== pc) return;
      const sq    = FILES[c] + (8 - r);
      const oppA  = ((pc === 'w' ? bAtk : wAtk)[sq] || []).length;
      const myD   = ((pc === 'w' ? wDef : bDef)[sq]  || []).length;
      if (oppA > 0 && myD === 0) {
        const pn = { p:'pawn', n:'knight', b:'bishop', r:'rook', q:'queen' }[piece.type] || 'piece';
        hits.push({ code:'P-13', msg:'<strong>P-13 — LPDO:</strong> Your ' + pn + ' on <strong>' + sq + '</strong> is undefended. The opponent can take it for free. Loose Pieces Drop Off — verify all your pieces have defenders before moving.' });
      }
    }));

    // P-11: was there a free capture you skipped?
    if (preFen && !movePlayed.captured && hits.length === 0) {
      const tmp = new Chess(preFen);
      const { wAtk: pW, bAtk: pB, wDef: pWD, bDef: pBD } = buildAttackMaps(tmp);
      const myA   = (pc === 'w' ? pW : pB);
      const oppD  = (pc === 'w' ? pBD : pWD);
      const missed = [];
      tmp.board().forEach((row, r) => row.forEach((piece, c) => {
        if (!piece || piece.color === pc || piece.type === 'k') return;
        const sq = FILES[c] + (8 - r);
        if ((myA[sq] || []).length > 0 && (oppD[sq] || []).length === 0) {
          const pn = { p:'pawn', n:'knight', b:'bishop', r:'rook', q:'queen' }[piece.type] || 'piece';
          missed.push(pn + ' on ' + sq);
        }
      }));
      if (missed.length) {
        hits.push({ code:'P-11', msg:'<strong>P-11 — CCT Scan:</strong> Before that move, ' + missed[0] + ' was undefended and capturable. Always scan Checks → Captures → Threats before moving (P-11 discipline).' });
      }
    }

    // P-02: uncastled after ply 24
    const ply = sbGame.history().length;
    if (ply >= 24 && hits.length < 2) {
      const ks = pc === 'w' ? 'e1' : 'e8';
      const k  = sbGame.get(ks);
      if (k && k.type === 'k' && k.color === pc) {
        hits.push({ code:'P-02', msg:'<strong>P-02 — Late Castling:</strong> Move ' + (ply >> 1) + ' and your king is still on ' + ks + '. Castle immediately. Uncastled king in the middlegame is a persistent target.' });
      }
    }

    // P-23: you're in check — means last move missed a forcing response
    if (sbGame.in_check() && hits.length < 2) {
      hits.push({ code:'P-23', msg:'<strong>P-23 — King Safety:</strong> You moved into check. Always verify king safety before confirming a move.' });
    }
  } catch(e) {}

  return hits.slice(0, 2);
}

// Clean move note when no violations detected
function sbCleanNote(mv) {
  const ply = sbGame.history().length;
  if (mv.flags.includes('k') || mv.flags.includes('q')) return 'Good — king is safe. Now focus on piece coordination.';
  if (mv.captured) return 'Correct capture. Verify you can handle the recapture before moving on.';
  if ((mv.piece === 'n' || mv.piece === 'b') && ply <= 10) return 'Good development. Keep placing pieces on active central squares.';
  if (mv.piece === 'p' && ply <= 6) {
    if ([3,4].includes(mv.to.charCodeAt(0) - 97)) return 'Central pawn — solid opening play.';
  }
  return 'Move recorded. Before they reply, scan: any checks, captures, or threats available?';
}

// ── Passive position check at milestone plies ─────────────────────────────
function sbPassiveCheck() {
  try {
    const hits = sbScan(null, { captured: null, piece: '_', san: '', flags: '' });
    if (hits.length) {
      sbViolations.push(hits[0].code);
      sbFeed('COACH ⚠', hits[0].msg, hits[0].code, '#f59e0b');
    }
  } catch(e) {}
}

// ── Game over detection ───────────────────────────────────────────────────
function sbCheckOver() {
  if (sbGame.in_checkmate()) {
    const loser = sbGame.turn();
    sbEndGame(loser === sbPlayerColor ? 'checkmate-loss' : 'checkmate-win');
    return true;
  }
  if (sbGame.in_stalemate())         { sbEndGame('stalemate');  return true; }
  if (sbGame.insufficient_material()){ sbEndGame('insufficient'); return true; }
  if (sbGame.in_threefold_repetition()){ sbEndGame('repetition'); return true; }
  if (sbGame.in_draw())              { sbEndGame('draw50');     return true; }
  return false;
}

function sbEndGame(reason) {
  sbGameActive = false;
  sbStopClock();
  sbThinking       = false;
  sbPendingBestMove = null;
  const resignEl = document.getElementById('sb-btn-resign'); if (resignEl) resignEl.style.display = 'none';

  const cfg = {
    'checkmate-win':  { icon:'♔', title:'You Win!',   color:'#10b981', sub:'Checkmate. The coach has been mated.' },
    'checkmate-loss': { icon:'♔', title:'Defeat',      color:'#ef4444', sub:'Checkmate. The coach wins this round.' },
    'resign':         { icon:'⚑', title:'Resigned',    color:'#ef4444', sub:'You resigned. Study the position and retry.' },
    'stalemate':      { icon:'½', title:'Stalemate',   color:'#e5a93c', sub:'Stalemate — no legal moves. Draw.' },
    'insufficient':   { icon:'½', title:'Draw',        color:'#e5a93c', sub:'Insufficient material — checkmate impossible.' },
    'repetition':     { icon:'½', title:'Draw',        color:'#e5a93c', sub:'Threefold repetition.' },
    'draw50':         { icon:'½', title:'Draw',        color:'#e5a93c', sub:'50-move rule.' },
    'flag-you':       { icon:'⏱', title:'Flagged',     color:'#ef4444', sub:'Your clock ran out. You lose on time.' },
    'flag-opp':       { icon:'⏱', title:'You Win!',   color:'#10b981', sub:'Coach clock ran out. You win on time.' },
  };
  const c = cfg[reason] || { icon:'?', title:'Game Over', color:'#6b7280', sub:reason };

  const iconEl = document.getElementById('sb-go-icon'); if (iconEl) iconEl.innerText  = c.icon;
  const titleEl = document.getElementById('sb-go-title'); if (titleEl) { titleEl.innerText = c.title; titleEl.style.color = c.color; }
  const subEl = document.getElementById('sb-go-sub'); if (subEl) subEl.innerText   = c.sub;
  const gameOverEl = document.getElementById('sb-gameover'); if (gameOverEl) gameOverEl.style.display = 'flex';
  const statusEl = document.getElementById('sb-status'); if (statusEl) statusEl.innerText   = c.title;

  // Post-game P-Code summary
  if (sbViolations.length) {
    const counts = {};
    sbViolations.forEach(v => counts[v] = (counts[v] || 0) + 1);
    const top = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
    const n   = counts[top];
    const drill = (typeof PCODE_TO_DRILL !== 'undefined') ? PCODE_TO_DRILL[top] : null;
    let txt = '<strong>Game Report:</strong> Top violation was <strong>' + top + '</strong> — triggered ' + n + ' time' + (n>1?'s':'') + '.';
    if (drill) txt += ' ' + drill.reason;
    sbFeed('GAME REPORT', txt, top, '#a855f7');
  } else {
    sbFeed('GAME REPORT', 'Clean game — no major tactical violations detected this session.', null, '#10b981');
  }
}

// ── Takeback ──────────────────────────────────────────────────────────────
function sbTakeback() {
  if (!sbGameActive || sbThinking || sbHistory.length < 2) return;
  sbHistory.pop();  // engine's last
  const ply = sbHistory.pop();  // player's last
  sbGame.undo();
  sbGame.undo();
  const note = sbViolations.length ? 'Last flagged: ' + sbViolations[sbViolations.length - 1] + '. Think it through.' : 'Think carefully before replaying.';
  sbFeed('TAKEBACK', '↩ Took back <strong>' + ply.san + '</strong>. ' + note, null, '#6b7280');
  sbRedrawBoard();
  sbRenderMoveList();
  sbRenderPills();
  const statusEl = document.getElementById('sb-status'); if (statusEl) statusEl.innerText = 'Your turn';
  sbStartPlayerClock();
}

// ── Hint ──────────────────────────────────────────────────────────────────
function sbHint() {
  if (!sbGameActive || sbGame.turn() !== sbPlayerColor) {
    sbFeed('HINT', 'Hint only available on your turn.', null, '#3b82f6'); return;
  }
  // Deduct 10 seconds
  if (sbClockEnabled) {
    if (sbPlayerColor === 'w') sbWhiteMs = Math.max(0, sbWhiteMs - 10000);
    else                       sbBlackMs = Math.max(0, sbBlackMs - 10000);
    sbRenderClocks();
  }
  const pendId = 'sb-hint-' + Date.now();
  sbFeed('HINT', 'Calculating best move…', null, '#3b82f6', pendId);
  const preFen = sbGame.fen();
  sbAskEngine(preFen, 20, 800, uci => {
    document.getElementById(pendId)?.remove();
    const tmp = new Chess(preFen);
    let m = null;
    try { m = tmp.move(uci, { sloppy: true }); } catch(e) {}
    if (!m) { sbFeed('HINT', 'Engine busy. Try again.', null, '#3b82f6'); return; }
    drawArrows('sb-svg-layer', [[m.from, m.to, 'gold']], sbFlipped);
    sbFeed('HINT', sbHintNote(m, tmp), null, '#3b82f6');
  });
}

function sbHintNote(mv, chessAfter) {
  const pn = { p:'pawn', n:'knight', b:'bishop', r:'rook', q:'queen', k:'king' }[mv.piece] || mv.piece;
  if (mv.flags.includes('k') || mv.flags.includes('q')) return '<strong>Best: ' + mv.san + '</strong> — Castle now. King safety is always priority one.';
  if (mv.captured) {
    const cn = { p:'pawn', n:'knight', b:'bishop', r:'rook', q:'queen' }[mv.captured] || 'piece';
    return '<strong>Best: ' + mv.san + '</strong> — Capture the ' + cn + ' on ' + mv.to + '. Free material via CCT scan (P-11).';
  }
  if (mv.san.includes('+')) return '<strong>Best: ' + mv.san + '</strong> — Giving check gains tempo and forces a response.';
  const ply = chessAfter.history().length;
  if (ply <= 10 && (mv.piece === 'n' || mv.piece === 'b')) return '<strong>Best: ' + mv.san + '</strong> — Develop your ' + pn + ' toward the center.';
  return '<strong>Best: ' + mv.san + '</strong> — Improves your ' + pn + '\'s activity and maintains pressure on ' + mv.to + '.';
}

// ── What's the threat? ────────────────────────────────────────────────────
function sbWhatsThreat() {
  if (!sbGameActive) return;
  const pc      = sbPlayerColor;
  const oppColor = pc === 'w' ? 'b' : 'w';
  const threats  = [];

  try {
    const { wAtk, bAtk, wDef, bDef } = buildAttackMaps(sbGame);
    const board    = sbGame.board();
    const oppAtkMap = pc === 'w' ? bAtk : wAtk;
    const myDefMap  = pc === 'w' ? wDef : bDef;

    // Undefended pieces under attack
    board.forEach((row, r) => row.forEach((piece, c) => {
      if (!piece || piece.color !== pc || piece.type === 'k') return;
      const sq   = FILES[c] + (8 - r);
      const atk  = (oppAtkMap[sq] || []).length;
      const def  = (myDefMap[sq]  || []).length;
      if (atk > 0 && def === 0) {
        const pn = { p:'pawn', n:'knight', b:'bishop', r:'rook', q:'queen' }[piece.type] || 'piece';
        threats.push({ sev: 3, text: 'can take your undefended <strong>' + pn + ' on ' + sq + '</strong> for free (P-13 — LPDO)' });
      }
    }));

    // Available checks for opponent
    try {
      const fenParts = sbGame.fen().split(' ');
      fenParts[1] = oppColor;
      const tmpG   = new Chess(fenParts.join(' '));
      const checks = tmpG.moves({ verbose: true }).filter(m => m.san.includes('+'));
      if (checks.length) threats.push({ sev: 2, text: 'can give check with <strong>' + checks[0].san + '</strong>' });
    } catch(e) {}

  } catch(e) {}

  threats.sort((a, b) => b.sev - a.sev);

  if (!threats.length) {
    sbFeed('THREATS', 'No immediate threats. No free captures, no checks available for the opponent. Use the tempo: improve your worst piece.', null, '#10b981');
  } else {
    let txt = 'Opponent ' + threats[0].text + '.';
    if (threats.length > 1) txt += ' Also: ' + threats[1].text + '.';
    sbFeed('THREATS', txt, threats[0].sev >= 3 ? 'P-13' : 'P-11', '#ef4444');
  }
}

// ── Coach feed ────────────────────────────────────────────────────────────
function sbFeed(who, html, pcode, color, id) {
  const feed = document.getElementById('sb-coach-feed');
  if (!feed) return;
  const div = document.createElement('div');
  div.className = 'sb-coach-entry';
  div.style.borderLeftColor = color || '#444';
  if (id) div.id = id;

  let whoHtml = '<div class="sb-entry-who" style="color:' + (color||'#6b7280') + ';">' + who;
  if (pcode) whoHtml += ' <span class="sb-pcode-tag" style="color:' + (color||'#f59e0b') + ';border-color:' + (color||'#f59e0b') + ';">' + pcode + '</span>';
  whoHtml += '</div>';

  div.innerHTML = whoHtml + '<div>' + html + '</div>';
  feed.appendChild(div);
  // Keep feed lean — prune beyond 25 entries
  while (feed.children.length > 25) feed.removeChild(feed.firstChild);
  feed.scrollTop = feed.scrollHeight;
}

// ── Board rendering ───────────────────────────────────────────────────────
function sbRedrawBoard() {
  renderBoard('sb-board', 'sb-piece-layer', sbGame, sbFlipped);
  // Highlight last move squares
  clearBoardSquareClasses('sb-board',['sb-last-from','sb-last-to']);
  const hist = sbGame.history({ verbose: true });
  if (hist.length) {
    const last = hist[hist.length - 1];
    const fromEl = getBoardSquare('sb-board', last.from);
    const toEl   = getBoardSquare('sb-board', last.to);
    if (fromEl) fromEl.classList.add('sb-last-from');
    if (toEl)   toEl.classList.add('sb-last-to');
  }
}

function sbHighlightSelected(sqId) {
  clearBoardSquareClasses('sb-board','selected');
  const el = getBoardSquare('sb-board', sqId);
  if (el) el.classList.add('selected');
}

function sbClearHighlights() {
  clearBoardSquareClasses('sb-board','selected');
}

// ── Move list (left sidebar) ──────────────────────────────────────────────
function sbRenderMoveList() {
  const list = document.getElementById('sb-move-list');
  if (!list) return;
  list.innerHTML = '';
  for (let i = 0; i < sbHistory.length; i += 2) {
    const row = document.createElement('div');
    row.className = 'sb-move-row';
    const num  = document.createElement('span'); num.className  = 'sb-move-num'; num.innerText = (i/2+1)+'.';
    const wmv  = document.createElement('span'); wmv.className  = 'sb-move-san'; wmv.innerText = sbHistory[i]?.san   || '';
    const bmv  = document.createElement('span'); bmv.className  = 'sb-move-san'; bmv.innerText = sbHistory[i+1]?.san || '';
    if (i+1 === sbHistory.length-1 || i === sbHistory.length-1) {
      (i === sbHistory.length-1 ? wmv : bmv).classList.add('sb-cur');
    }
    row.append(num, wmv, bmv);
    list.appendChild(row);
  }
  list.scrollTop = list.scrollHeight;
}

// ── Pill strip (theory panel top) ────────────────────────────────────────
function sbRenderPills() {
  const strip = document.getElementById('sb-pill-strip');
  if (!strip) return;
  strip.innerHTML = '';
  sbHistory.forEach((m, i) => {
    const pill = document.createElement('div');
    pill.className = 'move-pill';
    pill.innerText = (i % 2 === 0 ? (Math.floor(i/2)+1) + '. ' : '') + m.san;
    pill.addEventListener('click', () => {
      const tmp = new Chess();
      for (let j = 0; j <= i; j++) { try { tmp.move(sbHistory[j].san, {sloppy:true}); } catch(e) {} }
      renderBoard('sb-board', 'sb-piece-layer', tmp, sbFlipped);
    });
    strip.appendChild(pill);
  });
  if (strip.lastChild) strip.lastChild.classList.add('active');
  strip.scrollLeft = strip.scrollWidth;
}

// ── Clock logic ───────────────────────────────────────────────────────────
function sbStartPlayerClock() {
  if (!sbClockEnabled || !sbGameActive) return;
  sbClockRunning = true;
  sbLastTick     = Date.now();
  if (!sbClockTimer) {
    sbClockTimer = setInterval(sbTickClock, 100);
  }
  sbRenderClockBars();
}

function sbPauseClock() {
  sbClockRunning = false;
  sbRenderClockBars();
}

function sbStopClock() {
  sbClockRunning = false;
  clearInterval(sbClockTimer);
  sbClockTimer = null;
  sbRenderClockBars();
}

function sbTickClock() {
  if (!sbClockRunning || !sbGameActive || !sbClockEnabled) return;
  const now     = Date.now();
  const elapsed = now - sbLastTick;
  sbLastTick    = now;

  // Only tick the player's clock while they're thinking
  if (sbGame.turn() === sbPlayerColor) {
    if (sbPlayerColor === 'w') sbWhiteMs = Math.max(0, sbWhiteMs - elapsed);
    else                       sbBlackMs = Math.max(0, sbBlackMs - elapsed);

    if ((sbPlayerColor === 'w' && sbWhiteMs <= 0) || (sbPlayerColor === 'b' && sbBlackMs <= 0)) {
      sbStopClock();
      sbEndGame('flag-you');
      return;
    }
  }
  sbRenderClocks();
}

function sbRenderClocks() {
  const oppClock = document.getElementById('sb-clock-opp');
  const playerClock = document.getElementById('sb-clock-player');
  if (oppClock) oppClock.innerText = sbFmtTime(sbPlayerColor === 'w' ? sbBlackMs : sbWhiteMs);
  if (playerClock) playerClock.innerText = sbFmtTime(sbPlayerColor === 'w' ? sbWhiteMs : sbBlackMs);
  sbRenderClockBars();
}

function sbRenderClockBars() {
  const oppClock = document.getElementById('sb-clock-opp');
  const playerClock = document.getElementById('sb-clock-player');
  if (!sbClockEnabled) {
    if (oppClock) oppClock.innerText = '--:--';
    if (playerClock) playerClock.innerText = '--:--';
  }
  const playerTurn    = sbGameActive && sbClockRunning && sbGame.turn() === sbPlayerColor;
  const oppMs         = sbPlayerColor === 'w' ? sbBlackMs : sbWhiteMs;
  const playerMs      = sbPlayerColor === 'w' ? sbWhiteMs : sbBlackMs;

  const topEl  = document.getElementById('sb-clock-top');
  const botEl  = document.getElementById('sb-clock-bot');

  // Active highlight
  if (topEl) topEl.classList.toggle('sb-active', !playerTurn && sbGameActive && sbClockEnabled);
  if (botEl) botEl.classList.toggle('sb-active',  playerTurn && sbGameActive && sbClockEnabled);

  // Low time (<30s) pulse
  if (topEl) topEl.classList.toggle('sb-low', sbClockEnabled && oppMs > 0    && oppMs < 30000    && !playerTurn);
  if (botEl) botEl.classList.toggle('sb-low', sbClockEnabled && playerMs > 0 && playerMs < 30000 &&  playerTurn);
}

function sbFmtTime(ms) {
  if (!sbClockEnabled) return '--:--';
  if (ms <= 0) return '0.0';
  const totalS = ms / 1000;
  if (totalS < 60) return totalS.toFixed(1);
  const m = Math.floor(totalS / 60);
  const s = Math.floor(totalS % 60);
  return m + ':' + (s < 10 ? '0' : '') + s;
}

// INIT
let __appBooted=false;
async function bootApplication(){
  if(__appBooted) return;
  if(document.readyState === 'loading' || !document.getElementById('sel-white') || !document.getElementById('sel-black')){
    setTimeout(bootApplication, 16);
    return;
  }
  __appBooted=true;
  document.querySelectorAll('.tab-btn').forEach(btn=>btn.addEventListener('click',()=>switchSection(btn.dataset.section)));
  try{await loadAppData();}catch(e){console.error('loadAppData failed:',e);}

  // ── Core boot — isolated so any failure still allows rAF below ─────────
  try{await initOpenings();}catch(e){console.error("initOpenings critical error:",e);}

  // ── Optional sections — failures are isolated ─────────────────────────
  try{if(typeof TACTICS_DB!=='undefined')initSectionViewer('tactics',TACTICS_DB,'tactics-nav','tactics-board','tactics-piece-layer','tactics-svg-layer','tactics-moves','tactics-title','tactics-current-move','tactics-desc','tactics-prev','tactics-next','tactics-flip');}catch(e){console.warn('tactics init:',e);}
  try{if(typeof MIDDLEGAME_DB!=='undefined')initSectionViewer('middlegame',MIDDLEGAME_DB,'middlegame-nav','mg-board','mg-piece-layer','mg-svg-layer','mg-moves','mg-title','mg-current-move','mg-desc','mg-prev','mg-next','mg-flip');}catch(e){console.warn('middlegame init:',e);}
  try{if(typeof ENDGAME_DB!=='undefined')initSectionViewer('endgame',ENDGAME_DB,'endgame-nav','eg-board','eg-piece-layer','eg-svg-layer','eg-moves','eg-title','eg-current-move','eg-desc','eg-prev','eg-next','eg-flip');}catch(e){console.warn('endgame init:',e);}
  try{if(typeof PRINCIPLES_DB!=='undefined')initSectionViewer('principles',PRINCIPLES_DB,'principles-nav','principles-board','principles-piece-layer','principles-svg-layer','principles-moves','principles-title','principles-current-move','principles-desc','principles-prev','principles-next','principles-flip');}catch(e){console.warn('principles init:',e);}
  try{if(typeof DRILLS_DB!=='undefined')initDrills();}catch(e){console.warn('drills init:',e);}
  try{initAnalysis();}catch(e){console.warn('analysis init:',e);}
  try{initHoverStats();}catch(e){console.warn('hoverStats init:',e);}
  try{initSandbox();}catch(e){console.warn('sandbox init:',e);}

  // ── Opening board — fires unconditionally ─────────────────────────────
  if(!currentSystemId){
    try{selectOpeningSystem('vienna');}catch(e){console.warn('selectOpeningSystem:',e);}
  }

  let resizeTimer;window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{
    try{drawVisionRays();}catch(e){}
    try{drawAnalysisVisionRays();}catch(e){}
    try{drawEvalGraph();}catch(e){}
  },150);});
}
window.onload=bootApplication;
setTimeout(bootApplication,0);

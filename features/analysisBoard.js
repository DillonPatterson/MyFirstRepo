(function(global){
  const BoardRenderer = global.BoardRenderer;

  const state = {
    game: new Chess(),
    flipped: false,
    dragPiece: null,
    turn: 'w',
    selectedSq: null,
    engineLines: [],
    selectedTrayPiece: null,
    locked: false,
    undoStack: [],
    evalHistory: [],
    engineManager: null,
    initialized: false,
  };

  function getState(){
    return state;
  }

  function drawVisionRays(){
    BoardRenderer.drawPieceVisionRays('analysis-ray-canvas', state.game, state.flipped, {
      rayB: global.rayB,
      rayR: global.rayR,
      rayQ: global.rayQ,
      rayN: global.rayN,
    });
  }

  function drawEvalGraph(){
    BoardRenderer.drawEvalGraph('analysis-eval-graph', state.evalHistory);
  }

  function syncTurnUI(){
    const color = state.game.turn();
    state.turn = color;
    const whiteBtn = _el('turn-w');
    const blackBtn = _el('turn-b');
    if(whiteBtn) whiteBtn.classList.toggle('active', color === 'w');
    if(blackBtn) blackBtn.classList.toggle('active', color === 'b');
  }

  function updateBoardUI(){
    BoardRenderer.renderBoard('analysis-board', 'analysis-piece-layer', state.game, state.flipped);
    BoardRenderer.renderKeySquares('analysis-board', state.game, {
      enabled: global.showKeySquares,
      userIsWhite: true,
    });
    BoardRenderer.renderHanging('analysis-board', state.game, {
      enabled: global.showHanging,
      myColor: state.game.turn(),
    });
    drawVisionRays();
    if(state.engineManager && state.locked) analyzePosition();
  }

  function setTurn(color){
    const parts = state.game.fen().split(' ');
    if(parts[1] !== color){
      parts[1] = color;
      parts[3] = '-';
      parts[4] = '0';
      parts[5] = '1';
      try{ state.game.load(parts.join(' ')); }catch(_err){}
    }
    state.turn = color;
    syncTurnUI();
    if(state.engineManager && state.locked) analyzePosition();
  }

  function toggleLock(){
    state.locked = !state.locked;
    const button = _el('analysis-lock-btn');
    const tray = _el('piece-tray');
    if(state.locked){
      if(button){
        button.innerText = 'Unlock Board (Setup Mode)';
        button.classList.remove('btn-accent');
        button.classList.add('btn-danger');
      }
      if(tray){
        tray.style.opacity = '0.3';
        tray.style.pointerEvents = 'none';
      }
      state.selectedTrayPiece = null;
      document.querySelectorAll('.tray-piece').forEach(piece => piece.classList.remove('tray-selected'));
    }else{
      if(button){
        button.innerText = 'Lock Board (Play Mode)';
        button.classList.remove('btn-danger');
        button.classList.add('btn-accent');
      }
      if(tray){
        tray.style.opacity = '1';
        tray.style.pointerEvents = 'auto';
      }
    }
  }

  function placePiece(square, piece){
    if(piece === 'eraser'){
      state.game.remove(square);
    }else{
      const color = piece === piece.toUpperCase() ? 'w' : 'b';
      state.game.put({ type: piece.toLowerCase(), color }, square);
    }
    state.selectedSq = null;
    state.evalHistory = [];
    global.clearBoardSquareClasses('analysis-board', 'selected');
    updateBoardUI();
    drawEvalGraph();
  }

  function handleEngineInfo(info){
    const tempGame = new Chess(state.game.fen());
    let move = null;
    try{ move = tempGame.move(info.uci, { sloppy: true }); }catch(_err){}
    if(!move) return;

    state.engineLines[info.multipv - 1] = {
      san: move.san,
      eval: info.evalText,
      evalCp: info.evalCp,
      from: move.from,
      to: move.to,
    };

    if(!state.engineLines[0] || info.multipv !== 1) return;

    BoardRenderer.setEvalBar('analysis-eval-bar', true, Math.max(0, Math.min(100, 50 + state.engineLines[0].evalCp * 5)));
    if(state.evalHistory.length < state.game.history().length + 1){
      state.evalHistory.push(state.engineLines[0].evalCp);
    }else{
      state.evalHistory[state.evalHistory.length - 1] = state.engineLines[0].evalCp;
    }
    drawEvalGraph();
    _setText('analysis-status', 'Engine Top 3');
    const labels = ['Best Move (Press 1)', '2nd Best (Press 2)', '3rd Best (Press 3)'];
    const colors = ['#10b981', '#e5a93c', '#6b7280'];
    let html = '<div style="display:flex;flex-direction:column;gap:6px;">';
    state.engineLines.forEach((line, index) => {
      if(!line) return;
      html += '<div style="background:rgba(0,0,0,.3);border-left:3px solid ' + colors[index] + ';padding:8px 12px;border-radius:4px;">'
        + '<div style="display:flex;justify-content:space-between;">'
        + '<span style="font-family:\'Source Code Pro\',monospace;font-size:10px;color:' + colors[index] + ';text-transform:uppercase;">' + labels[index] + '</span>'
        + '<span style="font-family:\'Source Code Pro\',monospace;font-weight:700;color:' + (line.evalCp > 0 ? '#10b981' : '#ef4444') + ';">' + line.eval + '</span>'
        + '</div><div style="font-size:18px;font-weight:700;margin-top:2px;">' + line.san + '</div></div>';
    });
    html += '</div>';
    _setHTML('analysis-desc', html);
    BoardRenderer.drawArrows('analysis-svg-layer', [[state.engineLines[0].from, state.engineLines[0].to, 'red']], state.flipped);
  }

  function analyzePosition(){
    if(!state.engineManager) return;
    _setText('analysis-status', 'Analyzing...');
    _setHTML('analysis-desc', 'Computing...');
    state.engineLines = [];
    state.engineManager.analyze('analysis-board', state.game.fen(), {
      statusElementId: 'analysis-status',
      readyText: 'Analysis Complete',
      thinkingText: 'Analyzing...',
      multiPv: 3,
      movetime: 1500,
      onInfo: handleEngineInfo,
      onBestMove: () => _setText('analysis-status', 'Analysis Complete'),
    }).catch(() => {
      _setText('analysis-status', 'Engine Blocked');
    });
  }

  function initDragDrop(){
    document.querySelectorAll('.tray-piece').forEach(piece => {
      piece.addEventListener('dragstart', event => {
        if(state.locked){
          event.preventDefault();
          return;
        }
        state.dragPiece = piece.dataset.piece;
        event.dataTransfer.effectAllowed = 'move';
      });
      piece.addEventListener('click', () => {
        if(state.locked) return;
        if(state.selectedTrayPiece === piece.dataset.piece){
          state.selectedTrayPiece = null;
          piece.classList.remove('tray-selected');
          return;
        }
        document.querySelectorAll('.tray-piece').forEach(other => other.classList.remove('tray-selected'));
        piece.classList.add('tray-selected');
        state.selectedTrayPiece = piece.dataset.piece;
      });
    });

    const boardEl = _el('analysis-board');
    if(boardEl){
      boardEl.addEventListener('dragover', event => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
      });
      boardEl.addEventListener('drop', event => {
        event.preventDefault();
        if(state.locked) return;
        const square = event.target.closest('.sq');
        if(!square || !state.dragPiece) return;
        placePiece(square.dataset.square, state.dragPiece);
        state.dragPiece = null;
      });
    }

    const container = _el('analysis-board-container');
    if(container) container.addEventListener('click', event => {
      const square = event.target.closest('.sq');
      if(!square) return;
      const squareId = square.dataset.square;

      if(!state.locked && state.selectedTrayPiece){
        placePiece(squareId, state.selectedTrayPiece);
        return;
      }

      if(!state.selectedSq){
        const piece = state.game.get(squareId);
        if(piece && piece.color === state.game.turn()){
          state.selectedSq = squareId;
          global.clearBoardSquareClasses('analysis-board', 'selected');
          const selected = _el('analysis-board-sq-' + squareId);
          if(selected) selected.classList.add('selected');
        }
        return;
      }

      let move = null;
      try{ move = state.game.move({ from: state.selectedSq, to: squareId, promotion: 'q' }); }catch(_err){}
      global.clearBoardSquareClasses('analysis-board', ['selected', 'hl']);
      if(move){
        state.selectedSq = null;
        state.undoStack = [];
        updateBoardUI();
        BoardRenderer.highlightLastMove('analysis-board', state.game);
        _setText('analysis-status', 'Moved ' + move.san);
        syncTurnUI();
        return;
      }

      const piece = state.game.get(squareId);
      if(piece && piece.color === state.game.turn()){
        state.selectedSq = squareId;
        const selected = _el('analysis-board-sq-' + squareId);
        if(selected) selected.classList.add('selected');
      }else{
        state.selectedSq = null;
      }
    });
  }

  function init(options){
    if(state.initialized || !_el('analysis-board')) return;
    state.initialized = true;
    state.engineManager = options?.engineManager || global.appEngineManager || null;

    BoardRenderer.createGrid('analysis-board', state.flipped, { showCoords: global.showCoords });
    BoardRenderer.renderBoard('analysis-board', 'analysis-piece-layer', state.game, state.flipped);

    const on = (id, eventName, handler) => {
      const el = _el(id);
      if(el) el.addEventListener(eventName, handler);
    };

    on('analysis-flip', 'click', () => {
      state.flipped = !state.flipped;
      BoardRenderer.createGrid('analysis-board', state.flipped, { showCoords: global.showCoords });
      updateBoardUI();
    });
    on('turn-w', 'click', () => setTurn('w'));
    on('turn-b', 'click', () => setTurn('b'));
    on('analysis-prev', 'click', () => {
      const move = state.game.undo();
      if(move){
        state.undoStack.push(move);
        state.evalHistory.pop();
        updateBoardUI();
      }
    });
    on('analysis-next', 'click', () => {
      const move = state.undoStack.pop();
      if(!move) return;
      try{ state.game.move(move); }catch(_err){}
      updateBoardUI();
    });
    on('fen-load', 'click', () => {
      const fenEl = _el('fen-input');
      const fen = fenEl ? fenEl.value.trim() : '';
      if(fen){
        try{
          if(state.game.load(fen)){
            state.undoStack = [];
            state.evalHistory = [];
            updateBoardUI();
            _setText('analysis-status', 'Position Loaded');
            syncTurnUI();
            return;
          }
        }catch(_err){}
      }
      _setText('analysis-status', 'Invalid FEN');
    });
    on('fen-copy', 'click', () => {
      const fen = state.game.fen();
      const fenEl = _el('fen-input');
      if(fenEl) fenEl.value = fen;
      navigator.clipboard.writeText(fen).catch(() => {});
      _setText('analysis-status', 'FEN Copied');
    });
    on('analysis-reset-btn', 'click', () => {
      state.game.reset();
      state.undoStack = [];
      state.evalHistory = [];
      updateBoardUI();
      const fenEl = _el('fen-input');
      if(fenEl) fenEl.value = '';
      _setText('analysis-status', 'Starting Position');
      _setHTML('analysis-desc', 'Board reset.');
      BoardRenderer.drawArrows('analysis-svg-layer', [], state.flipped);
      BoardRenderer.setEvalBar('analysis-eval-bar', false);
      drawEvalGraph();
      syncTurnUI();
      if(state.locked) toggleLock();
    });
    on('analysis-clear-btn', 'click', () => {
      state.game.clear();
      state.undoStack = [];
      state.evalHistory = [];
      updateBoardUI();
      _setText('analysis-status', 'Board Cleared');
      _setHTML('analysis-desc', 'Drag pieces from the tray.');
      BoardRenderer.drawArrows('analysis-svg-layer', [], state.flipped);
      BoardRenderer.setEvalBar('analysis-eval-bar', false);
      drawEvalGraph();
      if(state.locked) toggleLock();
    });
    on('analysis-engine-btn', 'click', analyzePosition);
    on('analysis-lock-btn', 'click', toggleLock);
    on('btn-upload-trigger', 'click', () => {
      const upload = _el('board-image-upload');
      if(upload) upload.click();
    });

    const upload = _el('board-image-upload');
    if(upload) upload.addEventListener('change', event => {
      const file = event.target.files[0];
      if(!file) return;
      _setText('analysis-status', 'Scanning Image...');
      _setHTML('analysis-desc', '<div style="color:#10b981;font-weight:bold;">Running Vision Model (Mock)...</div><div style="width:100%;height:4px;background:#333;margin-top:8px;border-radius:2px;overflow:hidden;"><div id="mock-progress" style="width:0%;height:100%;background:#10b981;transition:width 1.5s linear;"></div></div>');
      setTimeout(() => {
        const progress = _el('mock-progress');
        if(progress) progress.style.width = '100%';
      }, 50);
      setTimeout(() => {
        const mockFen = 'r1bq1rk1/1pp2ppp/p1np1n2/2b1p3/2B1P3/2NP1N2/PPP1QPPP/R1B2RK1 w - - 0 9';
        try{ state.game.load(mockFen); }catch(_err){}
        state.undoStack = [];
        state.evalHistory = [];
        updateBoardUI();
        syncTurnUI();
        _setText('analysis-status', 'Scan Complete');
        _setHTML('analysis-desc', '<span style="color:#10b981;font-weight:bold;">Success:</span> Position extracted. (Note: Frontend mock.)');
        const fenEl = _el('fen-input');
        if(fenEl) fenEl.value = mockFen;
      }, 1600);
    });

    document.querySelectorAll('#section-analysis .toggle-chip[data-toggle]').forEach(chip => {
      chip.addEventListener('click', () => {
        const toggle = chip.dataset.toggle;
        chip.classList.toggle('active');
        if(toggle === 'coords-a'){
          global.showCoords = chip.classList.contains('active');
          BoardRenderer.createGrid('analysis-board', state.flipped, { showCoords: global.showCoords });
          updateBoardUI();
        }
        if(toggle === 'keysquares-a'){
          global.showKeySquares = chip.classList.contains('active');
          BoardRenderer.renderKeySquares('analysis-board', state.game, {
            enabled: global.showKeySquares,
            userIsWhite: true,
          });
        }
        if(toggle === 'hanging-a'){
          global.showHanging = chip.classList.contains('active');
          BoardRenderer.renderHanging('analysis-board', state.game, {
            enabled: global.showHanging,
            myColor: state.game.turn(),
          });
        }
      });
    });

    on('ray-B-a', 'change', event => { global.rayB = event.target.checked; drawVisionRays(); });
    on('ray-R-a', 'change', event => { global.rayR = event.target.checked; drawVisionRays(); });
    on('ray-Q-a', 'change', event => { global.rayQ = event.target.checked; drawVisionRays(); });
    on('ray-N-a', 'change', event => { global.rayN = event.target.checked; drawVisionRays(); });

    document.addEventListener('keydown', event => {
      const activeSection = document.querySelector('.section-view.active');
      if(!activeSection || activeSection.id !== 'section-analysis') return;
      if(!state.engineLines.length) return;
      if(!['1', '2', '3'].includes(event.key)) return;
      event.preventDefault();
      const index = parseInt(event.key, 10) - 1;
      const line = state.engineLines[index];
      if(!line) return;
      let move = null;
      try{ move = state.game.move(line.san.replace(/[+#]/g, ''), { sloppy: true }); }catch(_err){}
      if(!move) return;
      state.undoStack = [];
      updateBoardUI();
      BoardRenderer.highlightLastMove('analysis-board', state.game);
      _setText('analysis-status', 'Played ' + move.san);
      syncTurnUI();
      analyzePosition();
    });

    initDragDrop();
    drawEvalGraph();
  }

  global.AnalysisBoardFeature = {
    init,
    getState,
    updateBoardUI,
    analyzePosition,
    drawVisionRays,
    drawEvalGraph,
    toggleLock,
  };
  Object.defineProperty(global, 'analysisGame', {
    configurable: true,
    get(){ return state.game; },
  });
  Object.defineProperty(global, 'analysisFlipped', {
    configurable: true,
    get(){ return state.flipped; },
    set(value){ state.flipped = !!value; },
  });
  global.initAnalysis = init;
  global.updateAnalysisBoardUI = updateBoardUI;
  global.drawAnalysisVisionRays = drawVisionRays;
  global.drawEvalGraph = drawEvalGraph;
})(window);

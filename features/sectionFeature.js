(function(global){
  const BoardRenderer = global.BoardRenderer;
  const sectionState = {};
  const drillState = {
    game: new Chess(),
    flipped: false,
    currentDrill: null,
    selectedSq: null,
    streak: 0,
  };

  function getSectionIds(name){
    return {
      tactics:    { board:'tactics-board',    layer:'tactics-piece-layer',    svg:'tactics-svg-layer',    moves:'tactics-moves',    title:'tactics-title',    move:'tactics-current-move',    desc:'tactics-desc' },
      middlegame: { board:'mg-board',         layer:'mg-piece-layer',         svg:'mg-svg-layer',         moves:'mg-moves',         title:'mg-title',         move:'mg-current-move',         desc:'mg-desc' },
      endgame:    { board:'eg-board',         layer:'eg-piece-layer',         svg:'eg-svg-layer',         moves:'eg-moves',         title:'eg-title',         move:'eg-current-move',         desc:'eg-desc' },
      principles: { board:'principles-board', layer:'principles-piece-layer', svg:'principles-svg-layer', moves:'principles-moves', title:'principles-title', move:'principles-current-move', desc:'principles-desc' },
    }[name] || null;
  }

  function initViewer(name, db, navId, boardId, layerId, svgId, movesId, titleId, moveId, descId, prevBtn, nextBtn, flipBtn){
    const state = sectionState[name] = {
      game: new Chess(),
      currentKey: null,
      currentLineIdx: 0,
      currentStep: 0,
      isFlipped: false,
      db,
      selectedSq: null,
    };

    const nav = _el(navId);
    if(!nav) return;
    nav.innerHTML = '';

    const categories = {};
    Object.keys(db).forEach(key => {
      const item = db[key];
      const category = item.category || 'General';
      if(!categories[category]) categories[category] = [];
      categories[category].push({ key, item });
    });

    let isFirst = true;
    Object.keys(categories).forEach(category => {
      const header = document.createElement('div');
      header.className = 'nav-header';
      header.style.marginTop = isFirst ? '0px' : '16px';
      header.style.color = '#fff';
      header.style.fontSize = '12px';
      header.innerText = category;
      nav.appendChild(header);
      isFirst = false;

      categories[category].forEach(entry => {
        const item = entry.item;
        const div = document.createElement('div');
        div.className = 'nav-item';
        div.dataset.key = entry.key;
        const accent = global.SECTION_ACCENTS[name] || item.accent;
        div.innerHTML = '<div class="nav-title">' + item.name + ' <span class="badge" style="border-color:' + accent + ';color:' + accent + '">' + item.theme + '</span></div>';
        div.addEventListener('click', () => {
          nav.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
          div.classList.add('active');
          loadItem(name, entry.key);
        });
        nav.appendChild(div);
      });
    });

    const prevEl = _el(prevBtn);
    const nextEl = _el(nextBtn);
    const flipEl = _el(flipBtn);
    if(prevEl) prevEl.addEventListener('click', () => { if(state.currentStep > 0){ state.currentStep--; updateUI(name); } });
    if(nextEl) nextEl.addEventListener('click', () => {
      if(!state.currentKey) return;
      const line = state.db[state.currentKey].lines[state.currentLineIdx];
      if(state.currentStep < line.m.length - 1){
        state.currentStep++;
        updateUI(name);
      }
    });
    if(flipEl) flipEl.addEventListener('click', () => {
      state.isFlipped = !state.isFlipped;
      BoardRenderer.createGrid(boardId, state.isFlipped, { showCoords: global.showCoords });
      updateUI(name);
    });

    const board = _el(boardId);
    if(board && board.parentElement){
      board.parentElement.addEventListener('click', event => {
        const square = event.target.closest('.sq');
        if(!square || !state.currentKey) return;
        const squareId = square.dataset.square;

        if(!state.selectedSq){
          const piece = state.game.get(squareId);
          if(piece && piece.color === state.game.turn()){
            state.selectedSq = squareId;
            global.clearBoardSquareClasses(boardId, 'selected');
            const selected = _el(boardId + '-sq-' + squareId);
            if(selected) selected.classList.add('selected');
          }
          return;
        }

        let move = null;
        try{
          move = state.game.move({ from: state.selectedSq, to: squareId, promotion: 'q' });
        }catch(_err){}

        global.clearBoardSquareClasses(boardId, 'selected');
        if(!move){
          const piece = state.game.get(squareId);
          if(piece && piece.color === state.game.turn()){
            state.selectedSq = squareId;
            const selected = _el(boardId + '-sq-' + squareId);
            if(selected) selected.classList.add('selected');
          }else{
            state.selectedSq = null;
          }
          return;
        }

        state.selectedSq = null;
        const line = state.db[state.currentKey].lines[state.currentLineIdx];
        const expected = line.m[state.currentStep + 1];
        const cleanExpected = expected ? expected[0].replace(/[+#]/g, '') : '';
        const cleanMove = move.san.replace(/[+#]/g, '');
        if(expected && cleanExpected === cleanMove){
          state.currentStep++;
          updateUI(name);
        }else{
          state.game.undo();
          const container = board.parentElement;
          if(container){
            container.classList.remove('error-flash');
            void container.offsetWidth;
            container.classList.add('error-flash');
          }
        }
      });
    }

    document.addEventListener('keydown', event => {
      const activeSection = document.querySelector('.section-view.active');
      if(!activeSection || activeSection.id !== 'section-' + name) return;
      if(!state.currentKey) return;
      const line = state.db[state.currentKey].lines[state.currentLineIdx];
      if(event.key === 'ArrowRight' && state.currentStep < line.m.length - 1){
        event.preventDefault();
        state.currentStep++;
        updateUI(name);
      }
      if(event.key === 'ArrowLeft' && state.currentStep > 0){
        event.preventDefault();
        state.currentStep--;
        updateUI(name);
      }
    });

    if(Object.keys(db).length){
      const firstItem = nav.querySelector('.nav-item');
      if(firstItem){
        firstItem.classList.add('active');
        loadItem(name, firstItem.dataset.key);
      }
    }
  }

  function loadItem(name, key){
    const state = sectionState[name];
    const item = state.db[key];
    state.currentKey = key;
    state.currentLineIdx = 0;
    state.currentStep = 0;

    const ids = getSectionIds(name);
    if(!ids) return;

    if(item.fen){
      try{ state.game.load(item.fen); }catch(_err){ state.game.reset(); }
    }else{
      state.game.reset();
    }

    BoardRenderer.createGrid(ids.board, state.isFlipped, { showCoords: global.showCoords });
    const strip = _el(ids.moves);
    if(strip) strip.innerHTML = '';
    item.lines[0].m.forEach((step, index) => {
      if(index === 0) return;
      const pill = document.createElement('div');
      pill.className = 'move-pill';
      pill.innerText = step[0];
      pill.addEventListener('click', () => {
        state.currentStep = index;
        updateUI(name);
      });
      if(strip) strip.appendChild(pill);
    });

    updateUI(name);
  }

  function updateUI(name){
    const state = sectionState[name];
    if(!state || !state.currentKey) return;

    const item = state.db[state.currentKey];
    const line = item.lines[state.currentLineIdx];
    const step = line.m[state.currentStep];
    const ids = getSectionIds(name);
    if(!ids) return;

    state.selectedSq = null;
    if(item.fen){
      try{ state.game.load(item.fen); }catch(_err){ state.game.reset(); }
    }else{
      state.game.reset();
    }

    for(let index = 1; index <= state.currentStep; index++){
      if(!line.m[index][0]) continue;
      try{
        const move = state.game.move(line.m[index][0], { sloppy: true });
        if(!move) break;
      }catch(_err){
        break;
      }
    }

    BoardRenderer.renderBoard(ids.board, ids.layer, state.game, state.isFlipped);
    BoardRenderer.highlightLastMove(ids.board, state.game);
    _setText(ids.title, item.name);
    const moveEl = _el(ids.move);
    if(moveEl){
      moveEl.innerText = step[0] === 'Start' ? 'Ready' : step[0];
      moveEl.style.color = global.SECTION_ACCENTS[name] || item.accent;
    }
    _setHTML(ids.desc, step[1]);
    document.querySelectorAll('#' + ids.moves + ' .move-pill').forEach((pill, index) => {
      const active = (index + 1) === state.currentStep;
      pill.classList.toggle('active', active);
      if(active) pill.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    });
    BoardRenderer.drawArrows(ids.svg, step[3] || [], state.isFlipped);
  }

  function loadNextDrill(){
    if(typeof global.DRILLS_DB === 'undefined' || !global.DRILLS_DB.length) return;
    const randomIndex = Math.floor(Math.random() * global.DRILLS_DB.length);
    drillState.currentDrill = global.DRILLS_DB[randomIndex];
    try{ drillState.game.load(drillState.currentDrill.fen); }catch(_err){ drillState.game.reset(); }
    drillState.flipped = drillState.game.turn() === 'b';
    BoardRenderer.createGrid('drills-board', drillState.flipped, { showCoords: global.showCoords });
    BoardRenderer.renderBoard('drills-board', 'drills-piece-layer', drillState.game, drillState.flipped);
    BoardRenderer.drawArrows('drills-svg-layer', [], drillState.flipped);
    document.querySelectorAll('#drills-board .sq').forEach(el => el.classList.remove('hl', 'selected'));
  }

  function initDrills(){
    if(!_el('drills-board')) return;
    BoardRenderer.createGrid('drills-board', drillState.flipped, { showCoords: global.showCoords });
    loadNextDrill();

    const skipBtn = _el('btn-drill-skip');
    if(skipBtn) skipBtn.addEventListener('click', () => {
      drillState.streak = 0;
      _setText('drill-streak', 'Streak: ' + drillState.streak);
      _setColor('drill-streak', '#ef4444');
      _setText('drill-status', 'Pattern skipped. Streak reset.');
      _setColor('drill-status', '#ef4444');
      loadNextDrill();
    });

    const solutionBtn = _el('btn-drill-solution');
    if(solutionBtn) solutionBtn.addEventListener('click', () => {
      if(!drillState.currentDrill) return;
      drillState.streak = 0;
      _setText('drill-streak', 'Streak: ' + drillState.streak);
      _setColor('drill-streak', '#ef4444');
      let move = null;
      try{ move = drillState.game.move(drillState.currentDrill.expected, { sloppy: true }); }catch(_err){}
      if(!move) return;
      BoardRenderer.renderBoard('drills-board', 'drills-piece-layer', drillState.game, drillState.flipped);
      BoardRenderer.highlightLastMove('drills-board', drillState.game);
      BoardRenderer.drawArrows('drills-svg-layer', [[move.from, move.to, 'gold']], drillState.flipped);
      _setText('drill-status', 'Solution: ' + move.san);
      _setColor('drill-status', '#e5a93c');
      const container = _el('drills-board-container');
      if(container) container.style.pointerEvents = 'none';
      setTimeout(() => {
        const nextContainer = _el('drills-board-container');
        if(nextContainer) nextContainer.style.pointerEvents = 'auto';
        _setText('drill-status', 'Find the forcing move.');
        _setColor('drill-status', 'var(--text-muted)');
        loadNextDrill();
      }, 2000);
    });

    const container = _el('drills-board-container');
    if(container) container.addEventListener('click', event => {
      const square = event.target.closest('.sq');
      if(!square || !drillState.currentDrill) return;
      const squareId = square.dataset.square;

      if(!drillState.selectedSq){
        const piece = drillState.game.get(squareId);
        if(piece && piece.color === drillState.game.turn()){
          drillState.selectedSq = squareId;
          global.clearBoardSquareClasses('drills-board', 'selected');
          const selected = _el('drills-board-sq-' + squareId);
          if(selected) selected.classList.add('selected');
        }
        return;
      }

      let move = null;
      try{ move = drillState.game.move({ from: drillState.selectedSq, to: squareId, promotion: 'q' }); }catch(_err){}
      global.clearBoardSquareClasses('drills-board', 'selected');

      if(!move){
        const piece = drillState.game.get(squareId);
        if(piece && piece.color === drillState.game.turn()){
          drillState.selectedSq = squareId;
          const selected = _el('drills-board-sq-' + squareId);
          if(selected) selected.classList.add('selected');
        }else{
          drillState.selectedSq = null;
        }
        return;
      }

      drillState.selectedSq = null;
      const cleanMove = move.san.replace(/[+#]/g, '');
      const cleanExpected = drillState.currentDrill.expected.replace(/[+#]/g, '');
      if(cleanMove === cleanExpected || drillState.game.in_checkmate()){
        BoardRenderer.renderBoard('drills-board', 'drills-piece-layer', drillState.game, drillState.flipped);
        const boardContainer = _el('drills-board-container');
        if(boardContainer) boardContainer.style.boxShadow = '0 0 30px rgba(16,185,129,0.8)';
        _setText('drill-status', 'Correct! Loading next...');
        _setColor('drill-status', '#10b981');
        drillState.streak++;
        _setText('drill-streak', 'Streak: ' + drillState.streak);
        _setColor('drill-streak', '#10b981');
        setTimeout(() => {
          const nextBoard = _el('drills-board-container');
          if(nextBoard) nextBoard.style.boxShadow = '0 12px 40px rgba(0,0,0,.7)';
          _setText('drill-status', 'Find the forcing move.');
          _setColor('drill-status', 'var(--text-muted)');
          loadNextDrill();
        }, 800);
      }else{
        drillState.game.undo();
        const boardContainer = _el('drills-board-container');
        if(boardContainer){
          boardContainer.classList.remove('error-flash');
          void boardContainer.offsetWidth;
          boardContainer.classList.add('error-flash');
        }
        drillState.streak = 0;
        _setText('drill-streak', 'Streak: ' + drillState.streak);
        _setColor('drill-streak', '#ef4444');
        _setText('drill-status', 'Incorrect. Try again.');
        _setColor('drill-status', '#ef4444');
      }
    });
  }

  global.SectionFeature = {
    state: sectionState,
    drillState,
    initViewer,
    loadItem,
    updateUI,
    getSectionIds,
    initDrills,
    loadNextDrill,
  };
  global.sectionState = sectionState;
  Object.defineProperty(global, 'drillGame', {
    configurable: true,
    get(){ return drillState.game; },
  });
  Object.defineProperty(global, 'drillFlipped', {
    configurable: true,
    get(){ return drillState.flipped; },
    set(value){ drillState.flipped = !!value; },
  });
  global.initSectionViewer = initViewer;
  global.loadSectionItem = loadItem;
  global.updateSectionUI = updateUI;
  global.getSectionIds = getSectionIds;
  global.initDrills = initDrills;
})(window);

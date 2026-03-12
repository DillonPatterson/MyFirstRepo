(function(global){
  if(global.OpeningsController) return;

  if(!global.PIECES){
    global.PIECES = {
      'p':'https://lichess1.org/assets/piece/cburnett/bP.svg','n':'https://lichess1.org/assets/piece/cburnett/bN.svg',
      'b':'https://lichess1.org/assets/piece/cburnett/bB.svg','r':'https://lichess1.org/assets/piece/cburnett/bR.svg',
      'q':'https://lichess1.org/assets/piece/cburnett/bQ.svg','k':'https://lichess1.org/assets/piece/cburnett/bK.svg',
      'P':'https://lichess1.org/assets/piece/cburnett/wP.svg','N':'https://lichess1.org/assets/piece/cburnett/wN.svg',
      'B':'https://lichess1.org/assets/piece/cburnett/wB.svg','R':'https://lichess1.org/assets/piece/cburnett/wR.svg',
      'Q':'https://lichess1.org/assets/piece/cburnett/wQ.svg','K':'https://lichess1.org/assets/piece/cburnett/wK.svg',
    };
  }
  if(!global.FILES) global.FILES = 'abcdefgh';

  const BoardRenderer = global.BoardRenderer;
  const OpeningSvc = global.OpeningService;
  const GameSvc = global.GameService;
  const store = global.appStore || global.AppState.bootstrap(global);
  const dispatch = global.dispatch;
  const engineManager = global.appEngineManager || (global.appEngineManager = global.EngineManager.create());
  const game = new Chess();
  let initialized = false;
  let openingsReady = false;
  let pendingSystemId = null;

  global.PCODE_TO_DRILL = global.PCODE_TO_DRILL || {
    'P-13': { section:'tactics', drillName:'Knight Fork', reason:'Loose piece patterns start with forks - train your eye to spot undefended pieces before they drop.' },
    'P-11': { section:'tactics', drillName:'Discovered Attack', reason:'Discovered attacks are forcing-move patterns. Scan for checks, captures, and threats.' },
    'P-02': { section:'middlegame', drillName:'Opposite Castling', reason:'Practice opposite-castling positions to reinforce king safety and urgency.' },
    'P-23': { section:'tactics', drillName:'Mating Net', reason:'Train king danger patterns and mating nets.' },
    'P-59': null,
  };

  function currentSystem(){
    return currentSystemId ? OpeningSvc.getSystemData(currentSystemId) : null;
  }

  function getOpeningRuntime(){
    return OpeningSvc.state.runtime;
  }

  function getRepertoire(){
    return OpeningSvc.state.repertoire;
  }

  function buildRepertoireAssets(db){
    return OpeningSvc.buildRepertoireAssets(db);
  }

  function applyRepertoireAssets(assets){
    return OpeningSvc.applyRepertoireAssets(assets, {
      profile: sparringProfile,
      difficulty: sparringDifficulty,
      systemId: null,
      coachMode: false,
    });
  }

  function pickRandom(items){
    return global.SharedUtils.pickRandom(items);
  }

  function currentLine(){
    const system = currentSystem();
    if(!system?.lines?.length) return null;
    return system.lines[currentLineIndex] || system.lines[0];
  }

  function getLineTitle(line, index){
    return line?.n || line?.title || line?.lineTitle || ('Line ' + (index + 1));
  }

  function getLineBadge(line){
    return line?.badge || '';
  }

  function getLineSteps(line){
    if(Array.isArray(line?.m)) return line.m;
    if(!Array.isArray(line?.moves)) return [];
    return [
      ['Start', line.trainingPurpose || '', line.rootTag || 'theory', Array.isArray(line.rootArrows) ? line.rootArrows : []],
      ...line.moves.map(move => [
        move?.san || '',
        move?.comment || '',
        move?.tag || 'theory',
        Array.isArray(move?.arrows) ? move.arrows : [],
      ]),
    ];
  }

  function updateOpeningSourceUI(){
    const chip = _el('ui-system-source');
    if(!chip) return;
    if(!currentSystemId){
      chip.style.display = 'none';
      chip.innerText = '';
      chip.title = '';
      return;
    }
    const source = OpeningSvc.getSystemSource(currentSystemId);
    const detail = OpeningSvc.getSystemSourceDetail(currentSystemId);
    chip.style.display = 'inline-flex';
    chip.className = 'opening-source-chip ' + (source || 'legacy');
    chip.innerText = detail.label || source || 'database.js';
    chip.title = detail.reason || '';
  }

  function updateOpponentOpeningUI(){
    const box = _el('opponent-opening-box');
    const chip = _el('opp-opening-chip');
    const desc = _el('opp-opening-desc');
    const btn = _el('btn-study-opponent-opening');
    if(!box || !chip || !desc) return;
    if(!(isSparring || isCoachMode)){
      box.style.display = 'none';
      return;
    }
    box.style.display = 'block';
    const candidates = OpeningSvc.detectOpponentSystemsFromPosition(game.fen(), userColor);
    sparOpponentCandidates = candidates;
    const reveal = global.AppSelectors.selectShouldRevealOpponentOpening(store.getState(), game.history().length);
    let label = 'Opening';
    let detail = 'Opening recognition will appear here.';
    let studyId = '';

    if(sparMode === 'repertoire'){
      label = OpeningSvc.dbSystemName(currentSystemId || '');
      detail = 'Repertoire spar is using the system you selected.';
    }else if(sparRevealMode === 'hidden'){
      label = 'Hidden';
      detail = 'Recognition is hidden in this mode.';
    }else if(!sparOpponentSystemId && userColor === 'w' && game.history().length === 0){
      label = 'Waiting';
      detail = 'Play your first move and a compatible defense will be selected.';
    }else if(sparRevealMode === 'delayed' && !reveal){
      label = 'Reading...';
      detail = 'Recognition turns on after a few more plies.';
    }else if(candidates.length){
      studyId = candidates[0];
      label = OpeningSvc.dbSystemName(studyId);
      detail = candidates.length === 1 ? 'Recognized from the current position.' : 'Possible: ' + candidates.slice(0,4).map(OpeningSvc.dbSystemName).join(' / ');
    }else if(sparOpponentSystemId){
      label = 'Reading...';
      detail = 'Random opponent line selected. Let the position develop.';
      studyId = sparOpponentSystemId;
    }

    chip.className = 'move-tag tag-plan';
    chip.style.display = 'inline-block';
    chip.innerText = label;
    desc.innerText = detail;
    if(btn){
      btn.dataset.systemId = studyId || '';
      btn.style.display = (reveal && studyId && studyId !== currentSystemId) ? 'inline-block' : 'none';
    }
  }

  function updateResponseSuggestionUI(){
    const box = _el('response-suggestion-box');
    const chip = _el('response-opening-chip');
    const desc = _el('response-opening-desc');
    const alts = _el('response-opening-alts');
    const btn = _el('btn-switch-response-system');
    if(!box || !chip || !desc || !alts) return;
    if(!(isSparring || isCoachMode) || sparMode !== 'random'){
      box.style.display = 'none';
      return;
    }
    box.style.display = 'block';
    alts.innerHTML = '';
    const responses = OpeningSvc.getResponseSystemsFromPosition(game.fen(), userColor);
    if(!responses.length){
      chip.className = 'move-tag tag-rule';
      chip.innerText = 'No Match';
      desc.innerText = 'No clear response system from your repertoire matches this position yet.';
      if(btn) btn.style.display = 'none';
      return;
    }
    const top = responses[0];
    chip.className = 'move-tag tag-core';
    chip.innerText = OpeningSvc.dbSystemName(top);
    desc.innerText = top === currentSystemId
      ? 'You are already inside your best matching repertoire from this position.'
      : 'Best matching repertoire from the current position.';
    responses.slice(0, 4).forEach(id => {
      const alt = document.createElement('button');
      alt.className = 'btn btn-sm';
      alt.innerText = OpeningSvc.dbSystemName(id);
      alt.addEventListener('click', () => loadSystem(id));
      alts.appendChild(alt);
    });
    if(btn){
      btn.dataset.systemId = top;
      btn.style.display = top && top !== currentSystemId ? 'inline-block' : 'none';
    }
  }

  function normalizeSan(san){
    return (san || '').replace(/[+#]/g, '');
  }

  function systemUserColor(systemId){
    const system = OpeningSvc.getSystemData(systemId);
    return system?.color === 'black' ? 'b' : 'w';
  }

  function stackReset(){
    const nextState = GameSvc.resetHistoryState();
    moveHistoryStack = nextState.stack;
    moveHistoryPointer = nextState.pointer;
  }

  function stackPush(san, preFen, fen){
    const nextState = GameSvc.pushHistoryEntry({
      stack: moveHistoryStack,
      pointer: moveHistoryPointer,
    }, san, preFen, fen);
    moveHistoryStack = nextState.stack;
    moveHistoryPointer = nextState.pointer;
  }

  function _stackStepBack(){
    moveHistoryPointer = GameSvc.stepHistoryBack({
      stack: moveHistoryStack,
      pointer: moveHistoryPointer,
    });
    GameSvc.replayHistory(game, {
      stack: moveHistoryStack,
      pointer: moveHistoryPointer,
    }, moveHistoryPointer);
  }

  function _stackStepForward(){
    moveHistoryPointer = GameSvc.stepHistoryForward({
      stack: moveHistoryStack,
      pointer: moveHistoryPointer,
    });
    GameSvc.replayHistory(game, {
      stack: moveHistoryStack,
      pointer: moveHistoryPointer,
    }, moveHistoryPointer);
  }

  function renderMoveStrip(system, line){
    const strip = _el('ui-moves');
    if(!strip) return;
    strip.innerHTML = '';
    if(isOffBook && moveHistoryStack.length){
      moveHistoryStack.forEach((entry, index) => {
        const pill = document.createElement('div');
        pill.className = 'move-pill';
        pill.innerText = entry.san;
        pill.classList.toggle('active', index === moveHistoryPointer);
        pill.addEventListener('click', () => {
          if(isTraining || isSparring || isCoachMode) return;
          const delta = index - moveHistoryPointer;
          if(delta > 0) for(let i = 0; i < delta; i++) _stackStepForward();
          if(delta < 0) for(let i = 0; i < Math.abs(delta); i++) _stackStepBack();
          updateUI();
        });
        strip.appendChild(pill);
      });
      return;
    }

    const steps = getLineSteps(line);
    if(!steps.length) return;
    steps.forEach((step, index) => {
      if(index === 0) return;
      const pill = document.createElement('div');
      pill.className = 'move-pill';
      pill.innerText = step[0];
      pill.classList.toggle('active', index === currentStep);
      pill.addEventListener('click', () => {
        if(isTraining || isSparring || isCoachMode) return;
        currentStep = index;
        updateUI();
      });
      strip.appendChild(pill);
    });
  }

  function refreshSidebar(){
    const nav = _el('nav-lines');
    const search = (_el('line-search')?.value || '').trim().toLowerCase();
    const system = currentSystem();
    if(!nav) return;
    nav.innerHTML = '';
    if(!system?.lines?.length) return;

    let renderedCount = 0;
    system.lines.forEach((line, index) => {
      const lineName = getLineTitle(line, index);
      const lineBadge = getLineBadge(line);
      const steps = getLineSteps(line);
      if(search && !lineName.toLowerCase().includes(search) && !steps.some(step => (step[0] || '').toLowerCase().includes(search))) return;
      const item = document.createElement('div');
      item.className = 'nav-item';
      item.classList.toggle('active', index === currentLineIndex);
      item.innerHTML = '<div class="nav-title">' + lineName + '</div>' + (lineBadge ? '<div class="nav-meta">' + lineBadge + '</div>' : '');
      item.addEventListener('click', () => loadLine(index));
      nav.appendChild(item);
      renderedCount++;
    });

    if(renderedCount === 0){
      const empty = document.createElement('div');
      empty.className = 'nav-empty';
      empty.innerText = search ? 'No lines match the current search.' : 'No lines available for this opening yet.';
      nav.appendChild(empty);
    }
  }

  function replayLineToCurrentStep(){
    const line = currentLine();
    game.reset();
    const steps = getLineSteps(line);
    if(!steps.length) return;
    for(let index = 1; index <= currentStep; index++){
      const san = steps[index]?.[0];
      if(!san) continue;
      const move = GameSvc.safeMove(game, san);
      if(!move) break;
    }
  }

  function currentAnnotation(){
    const line = currentLine();
    const step = getLineSteps(line)[currentStep];
    const treeAnnotation = getRepertoire() ? getRepertoire().getBestAnnotation(game.fen()) : null;
    return {
      step,
      treeAnnotation,
    };
  }

  function drawMainVisionRays(){
    BoardRenderer.drawPieceVisionRays('ray-canvas', game, isFlipped, {
      rayB, rayR, rayQ, rayN,
    });
  }

  function renderKeyAndHanging(){
    const system = currentSystem();
    const userIsWhite = system ? system.color === 'white' : true;
    BoardRenderer.renderKeySquares('board', game, {
      enabled: showKeySquares,
      userIsWhite,
    });
    BoardRenderer.renderHanging('board', game, {
      enabled: showHanging,
      myColor: userIsWhite ? 'w' : 'b',
    });
  }

  function updateUI(){
    const system = currentSystem();
    const line = currentLine();
    if(!system || !line){
      updateOpeningSourceUI();
      BoardRenderer.createGrid('board', isFlipped, { showCoords });
      BoardRenderer.renderBoard('board', 'piece-layer', game, isFlipped);
      return;
    }

    replayLineToCurrentStep();
    BoardRenderer.createGrid('board', isFlipped, { showCoords });
    BoardRenderer.renderBoard('board', 'piece-layer', game, isFlipped);
    BoardRenderer.highlightLastMove('board', game);
    drawMainVisionRays();
    renderKeyAndHanging();

    const annotation = currentAnnotation();
    const step = annotation.step || ['Start', 'Ready'];
    _setText('ui-title', system.name || currentSystemId);
    updateOpeningSourceUI();
    _setText('ui-current-move', step[0] === 'Start' ? '--' : step[0]);
    _setHTML('ui-desc', annotation.treeAnnotation?.desc || step[1] || 'Select an opening line.');
    const tag = _el('ui-tag');
    if(tag){
      const value = annotation.treeAnnotation?.tag || step[2];
      tag.style.display = value ? 'inline-block' : 'none';
      tag.innerText = value || '';
      tag.className = 'move-tag tag-' + (value || 'theory');
    }

    renderMoveStrip(system, line);
    BoardRenderer.drawArrows('svg-layer', (step[3] || []), isFlipped);
    updateOpponentOpeningUI();
    updateResponseSuggestionUI();

    if(isOffBook && engineEnabled) triggerEngine();
    if(!isOffBook) setEvalBar('eval-bar', false);
  }

  function syncLineState(){
    const match = OpeningSvc.getSystemLineMatch(currentSystemId, game.fen(), currentLineIndex);
    if(match){
      currentLineIndex = match.lineIndex;
      currentStep = match.step;
    }
  }

  function triggerEngine(){
    if(!engineEnabled || !isOffBook) return;
    engineLines = [];
    _setText('ui-current-move', 'Analyzing...');
    _setHTML('ui-desc', 'Calculating...');
    BoardRenderer.drawArrows('svg-layer', [], isFlipped);
    engineManager.analyze('main-board', game.fen(), {
      statusElementId:'engine-status',
      readyText:'Stockfish: Ready',
      thinkingText:'Stockfish: Computing...',
      multiPv:3,
      movetime:1500,
      onInfo(info){
        const tempGame = new Chess(game.fen());
        const move = GameSvc.safeMove(tempGame, info.uci);
        if(!move) return;
        engineLines[info.multipv - 1] = {
          san: move.san,
          eval: info.evalText,
          evalCp: info.evalCp,
          from: move.from,
          to: move.to,
        };
        if(!engineLines[0]) return;
        BoardRenderer.setEvalBar('eval-bar', true, Math.max(0, Math.min(100, 50 + engineLines[0].evalCp * 5)));
        const labels = ['Best Move', '2nd Best', '3rd Best'];
        const colors = ['#10b981', '#e5a93c', '#6b7280'];
        let html = '<div style="display:flex;flex-direction:column;gap:6px;margin-top:8px;">';
        engineLines.forEach((line, index) => {
          if(!line) return;
          html += '<div style="background:rgba(0,0,0,.3);border-left:3px solid ' + colors[index] + ';padding:8px 12px;border-radius:4px;"><div style="display:flex;justify-content:space-between;"><span style="font-family:\'Source Code Pro\',monospace;font-size:10px;color:' + colors[index] + ';text-transform:uppercase;">' + labels[index] + '</span><span style="font-family:\'Source Code Pro\',monospace;font-weight:700;color:' + (line.evalCp > 0 ? '#10b981' : '#ef4444') + ';">' + line.eval + '</span></div><div style="font-size:18px;font-weight:700;margin-top:2px;">' + line.san + '</div></div>';
        });
        html += '</div>';
        _setHTML('ui-desc', html);
        BoardRenderer.drawArrows('svg-layer', [[engineLines[0].from, engineLines[0].to, 'red']], isFlipped);
      },
    }).catch(() => {
      const status = _el('engine-status');
      if(status){
        status.innerText = 'Engine Blocked';
        status.classList.add('offbook');
      }
    });
  }

  function nextMove(){
    const line = currentLine();
    const steps = getLineSteps(line);
    if(!steps.length) return;
    if(currentStep < steps.length - 1){
      currentStep++;
      updateUI();
    }
  }

  function prevMove(){
    if(currentStep > 0){
      currentStep--;
      updateUI();
    }
  }

  function snapToBook(){
    isOffBook = false;
    selectedSq = null;
    setEvalBar('eval-bar', false);
    _hide('btn-reset');
    updateUI();
  }

  function weightedPick(moves){
    const runtime = getOpeningRuntime();
    if(runtime) return runtime.selectMove(game.fen(), moves);
    const weighted = [];
    moves.forEach(move => {
      const weight = Math.max(1, Math.round((move.weight || 1) * 10));
      for(let i = 0; i < weight; i++) weighted.push(move);
    });
    return weighted.length ? pickRandom(weighted) : null;
  }

  function getRuntimeSystemId(){
    if(!(isSparring || isCoachMode)) return currentSystemId;
    if(sparMode === 'random'){
      if(game.turn() === userColor) return currentSystemId;
      return sparOpponentSystemId || null;
    }
    return currentSystemId;
  }

  function setEvalBar(barId, enabled, value){
    BoardRenderer.setEvalBar(barId, enabled, value);
  }

  function sparUpdateBookStateUI(bookState, _candidates){
    const chip = _el('opp-opening-chip');
    if(!chip) return;
    const labels = {
      IN_BOOK:        'In Book',
      AMBIGUOUS_BOOK: 'In Book',
      BOOK_EXIT:      'Exited Book',
      OFF_BOOK:       'Off Book',
      REENTERED_BOOK: 'Back in Book',
    };
    const label = labels[bookState];
    if(label) chip.innerText = label;
  }

  function sparOffBookPick(chessObj){
    const moves = chessObj.moves({ verbose: true });
    if(!moves.length) return null;
    return pickRandom(moves);
  }

  function _runSparMove(){
    if(!(isSparring || isCoachMode)) return;
    if(game.turn() === userColor) return;

    const runtime = getOpeningRuntime();
    let pick = null;
    const runtimeSystemId = getRuntimeSystemId();
    if(runtime && !(sparMode === 'random' && !runtimeSystemId)){
      runtime.setSystemId(runtimeSystemId);
      runtime.setCoachMode(isCoachMode);
      runtime.setProfile(sparringProfile);
      runtime.setDifficulty(sparringDifficulty);
      const result = runtime.classify(game.fen());
      sparUpdateBookStateUI(result.state, result.candidates);
      if(result.candidates.length) pick = runtime.pickMove(game.fen());
    }else if(getRepertoire() && !(sparMode === 'random' && !runtimeSystemId)){
      const moves = getRepertoire().getMoves(game.fen());
      if(moves.length) pick = weightedPick(moves);
    }

    if(!pick){
      const offMove = sparOffBookPick(game);
      if(!offMove) return;
      pick = { san: offMove.san };
    }

    const preFen = game.fen();
    const played = GameSvc.safeMove(game, pick.san);
    if(!played) return;
    stackPush(played.san, preFen, game.fen());
    syncLineState();
    updateUI();
  }

  function _fireSparMove(){
    const delay = isCoachMode ? 350 : 250;
    sparOpponentThinking = true;
    setTimeout(() => {
      sparOpponentThinking = false;
      _runSparMove();
    }, delay);
  }

  function playComputerMove(){
    const line = currentLine();
    const steps = getLineSteps(line);
    if(!steps.length) return;
    while(currentStep < steps.length - 1 && game.turn() !== userColor){
      const nextSan = steps[currentStep + 1]?.[0];
      const preFen = game.fen();
      const move = GameSvc.safeMove(game, nextSan);
      if(!move) break;
      currentStep++;
      stackPush(move.san, preFen, game.fen());
    }
    updateUI();
  }

  function startTraining(){
    if(!currentSystemId) return;
    dispatch(AppActions.creators.startTraining());
    userColor = systemUserColor(currentSystemId);
    game.reset();
    currentStep = 0;
    stackReset();
    isOffBook = false;
    updateUI();
    if(game.turn() !== userColor) playComputerMove();
    _show('btn-stop-train', 'block');
    _hide('btn-train');
  }

  function stopTraining(){
    dispatch(AppActions.creators.stopTraining());
    wrongAttempts = 0;
    _hide('btn-stop-train');
    _show('btn-train', 'block');
    updateUI();
  }

  function startSparring(){
    if(!currentSystemId) return;
    dispatch(AppActions.creators.startSpar({
      userColor: systemUserColor(currentSystemId),
      sparOpponentSystemId: null,
    }));
    game.reset();
    userColor = systemUserColor(currentSystemId);
    currentStep = 0;
    stackReset();
    isOffBook = false;
    _show('btn-stop-spar', 'block');
    _hide('btn-spar');
    _show('spar-profile-bar', 'block');
    const runtime = getOpeningRuntime();
    if(runtime){
      runtime.reset();
      runtime.setSystemId(getRuntimeSystemId());
      runtime.setCoachMode(false);
      runtime.setProfile(sparringProfile);
      runtime.setDifficulty(sparringDifficulty);
    }
    updateUI();
    if(game.turn() !== userColor) _fireSparMove();
  }

  function stopSparring(){
    dispatch(AppActions.creators.stopSpar());
    sparOpponentSystemId = null;
    sparOpponentCandidates = [];
    _hide('btn-stop-spar');
    _show('btn-spar', 'block');
    _hide('spar-profile-bar');
    updateUI();
  }

  function scanForWeaknesses(chessObj, sideToCheck){
    const hits = [];
    const maps = BoardRenderer.buildAttackMaps(chessObj);
    chessObj.board().forEach((row, rankIndex) => row.forEach((piece, fileIndex) => {
      if(!piece || piece.color !== sideToCheck || piece.type === 'k') return;
      const square = global.FILES[fileIndex] + (8 - rankIndex);
      const attacked = sideToCheck === 'w' ? (maps.bAtk[square] ? maps.bAtk[square].length : 0) : (maps.wAtk[square] ? maps.wAtk[square].length : 0);
      const defended = sideToCheck === 'w' ? (maps.wDef[square] ? maps.wDef[square].length : 0) : (maps.bDef[square] ? maps.bDef[square].length : 0);
      if(attacked > 0 && defended === 0) hits.push({ code:'P-13', square });
      if(defended === 0 && piece.type !== 'p') hits.push({ code:'P-11', square });
    }));
    return hits;
  }

  function startCoachGame(){
    if(!currentSystemId) return;
    dispatch(AppActions.creators.startCoach({
      userColor: systemUserColor(currentSystemId),
      sparOpponentSystemId: null,
      sessionStats: {
        active:true,
        gameId:Date.now(),
        moves:[],
        violationCounts:{},
        totalUserPlies:0,
        offBookAt:null,
      },
    }));
    game.reset();
    userColor = systemUserColor(currentSystemId);
    currentStep = 0;
    stackReset();
    isOffBook = false;
    _show('btn-stop-coach', 'block');
    _hide('btn-coach');
    _show('spar-profile-bar', 'block');
    updateUI();
    if(game.turn() !== userColor) _fireSparMove();
  }

  function stopCoachGame(){
    dispatch(AppActions.creators.stopCoach());
    sessionStats = {
      active:false, gameId:null, moves:[], violationCounts:{}, totalUserPlies:0, offBookAt:null,
    };
    const feed = _el('coaching-box');
    if(feed){ feed.style.display = 'none'; feed.innerHTML = ''; }
    _hide('btn-stop-coach');
    _show('btn-coach', 'block');
    _hide('spar-profile-bar');
    updateUI();
  }

  function handleAdvisorMove(move){
    const reply = OpeningSvc.getCompatibleBlackSystemsForWhiteMove(move.san);
    if(!reply.length){
      _setHTML('ui-desc', 'No matching black systems found for ' + move.san + '.');
      return;
    }
    const list = reply.map(id => '<div class="move-pill">' + OpeningSvc.dbSystemName(id) + '</div>').join('');
    _setHTML('ui-desc', '<div style="display:flex;flex-direction:column;gap:6px;"><div>Best matching black systems after <strong>' + move.san + '</strong>:</div><div style="display:flex;flex-wrap:wrap;gap:6px;">' + list + '</div></div>');
  }

  function loadAdvisor(){
    advisorActive = true;
    advisorHistory = [];
    game.reset();
    updateUI();
    _setText('ui-current-move', 'Opening Response');
    _setHTML('ui-desc', 'Play a white move on the board and the app will list matching black systems.');
  }

  function handleManualMove(move, preFen){
    if(advisorActive){
      advisorHistory = advisorHistory.concat(move.san);
      handleAdvisorMove(move);
      BoardRenderer.renderBoard('board', 'piece-layer', game, isFlipped);
      BoardRenderer.highlightLastMove('board', game);
      return;
    }

    const line = currentLine();
    const steps = getLineSteps(line);
    const expected = steps[currentStep + 1]?.[0];
    if(isTraining){
      if(expected && normalizeSan(expected) === normalizeSan(move.san)){
        stackPush(move.san, preFen, game.fen());
        currentStep++;
        wrongAttempts = 0;
        updateUI();
        if(game.turn() !== userColor) playComputerMove();
        return;
      }
      game.undo();
      trainingErrors++;
      wrongAttempts++;
      updateUI();
      return;
    }

    stackPush(move.san, preFen, game.fen());
    const lookupFen = preFen || game.fen();
    const runtimeSystemId = getRuntimeSystemId();
    const strictRuntimeBook = (isSparring || isCoachMode) && sparMode === 'random';
    const treeBookMove = getRepertoire()
      ? ((!runtimeSystemId && strictRuntimeBook) ? null : getRepertoire().getMoves(lookupFen).find(candidate =>
          normalizeSan(candidate.san) === normalizeSan(move.san) && (!runtimeSystemId || candidate.sources.some(source => source.systemId === runtimeSystemId))
        ))
      : null;

    if(treeBookMove){
      isOffBook = false;
      _hide('btn-reset');
      setEvalBar('eval-bar', false);
      syncLineState();
    }else{
      isOffBook = true;
      _show('btn-reset', 'block');
      if(engineEnabled) triggerEngine();
    }

    updateUI();
    if(isCoachMode){
      const hits = scanForWeaknesses(game, userColor);
      const feed = _el('coaching-box');
      if(feed){
        if(hits.length){
          feed.style.display = 'block';
          feed.innerHTML = hits.map(hit => '<div class="move-tag tag-plan" style="margin-bottom:8px;">' + hit.code + ' at ' + hit.square + '</div>').join('');
        }else{
          feed.style.display = 'none';
          feed.innerHTML = '';
        }
      }
    }
    if(isSparring || isCoachMode){
      if(sparMode === 'random' && userColor === 'w' && !sparOpponentSystemId && game.history().length === 1){
        const candidates = OpeningSvc.getCompatibleBlackSystemsForWhiteMove(move.san);
        sparOpponentSystemId = pickRandom(candidates);
      }
      if(game.turn() !== userColor) _fireSparMove();
    }
  }

  function handleSquareClick(squareId){
    if(!currentSystemId) return;
    if((isSparring || isCoachMode) && game.turn() !== userColor) return;
    if(!selectedSq){
      const piece = game.get(squareId);
      if(piece && piece.color === game.turn()){
        selectedSq = squareId;
        global.clearBoardSquareClasses('board', ['selected']);
        const selectedEl = _el('board-sq-' + squareId);
        if(selectedEl) selectedEl.classList.add('selected');
      }
      return;
    }

    const preFen = game.fen();
    let move = null;
    try{ move = game.move({ from:selectedSq, to:squareId, promotion:'q' }); }catch(_err){}
    global.clearBoardSquareClasses('board', ['selected']);
    if(move){
      selectedSq = null;
      handleManualMove(move, preFen);
      return;
    }
    const piece = game.get(squareId);
    if(piece && piece.color === game.turn()){
      selectedSq = squareId;
      const selectedEl = _el('board-sq-' + squareId);
      if(selectedEl) selectedEl.classList.add('selected');
    }else{
      selectedSq = null;
    }
  }

  function loadSystem(systemId){
    const system = OpeningSvc.getSystemData(systemId);
    if(!system) return;
    dispatch(AppActions.creators.loadSystemContext(systemId, system.color === 'black'));
    userColor = systemUserColor(systemId);
    game.reset();
    stackReset();
    advisorActive = false;
    isTraining = false;
    isSparring = false;
    isCoachMode = false;
    sparOpponentSystemId = null;
    sparOpponentCandidates = [];
    const lineSearch = _el('line-search');
    if(lineSearch) lineSearch.value = '';
    document.documentElement.style.setProperty('--accent', system.accent || '#e5a93c');
    refreshSidebar();
    updateUI();
  }

  function syncOpeningSelectors(systemId){
    const system = OpeningSvc.getSystemData(systemId);
    const whiteSel = _el('sel-white');
    const blackSel = _el('sel-black');
    if(!system) return;
    if(system.color === 'black'){
      if(blackSel) blackSel.value = systemId;
      if(whiteSel) whiteSel.value = '';
      return;
    }
    if(whiteSel) whiteSel.value = systemId;
    if(blackSel) blackSel.value = '';
  }

  function selectOpeningSystem(systemId){
    if(!systemId) return false;
    const system = OpeningSvc.getSystemData(systemId);
    if(!system){
      pendingSystemId = systemId;
      return false;
    }
    pendingSystemId = null;
    syncOpeningSelectors(systemId);
    loadSystem(systemId);
    return true;
  }

  function loadLine(index){
    currentLineIndex = index;
    currentStep = 0;
    isOffBook = false;
    selectedSq = null;
    stackReset();
    updateUI();
    refreshSidebar();
  }

  function bindEvents(){
    const on = (id, eventName, handler) => {
      const el = _el(id);
      if(!el) return;
      el['on' + eventName] = handler;
    };

    on('sel-white', 'change', event => {
      selectOpeningSystem(event.target.value);
    });
    on('sel-black', 'change', event => {
      selectOpeningSystem(event.target.value);
    });
    on('btn-prev', 'click', prevMove);
    on('btn-next', 'click', nextMove);
    on('btn-flip', 'click', () => {
      isFlipped = !isFlipped;
      updateUI();
    });
    on('btn-reset', 'click', snapToBook);
    on('btn-train', 'click', startTraining);
    on('btn-stop-train', 'click', stopTraining);
    on('btn-spar', 'click', startSparring);
    on('btn-stop-spar', 'click', stopSparring);
    on('btn-coach', 'click', startCoachGame);
    on('btn-stop-coach', 'click', stopCoachGame);
    on('btn-advisor', 'click', loadAdvisor);
    on('line-search', 'input', refreshSidebar);
    on('engine-toggle', 'change', event => {
      engineEnabled = !!event.target.checked;
      const chip = event.target.closest('.toggle-chip');
      if(chip) chip.classList.toggle('active', engineEnabled);
      const status = _el('engine-status');
      if(status) status.style.display = engineEnabled ? 'block' : 'none';
      if(engineEnabled && isOffBook) triggerEngine();
    });
    document.querySelectorAll('#section-openings .toggle-chip[data-toggle]').forEach(chip => {
      chip.addEventListener('click', () => {
        const toggle = chip.dataset.toggle;
        chip.classList.toggle('active');
        if(toggle === 'coords'){ showCoords = chip.classList.contains('active'); }
        if(toggle === 'keysquares'){ showKeySquares = chip.classList.contains('active'); }
        if(toggle === 'hanging'){ showHanging = chip.classList.contains('active'); }
        updateUI();
      });
    });
    on('ray-B', 'change', event => { rayB = event.target.checked; drawMainVisionRays(); });
    on('ray-R', 'change', event => { rayR = event.target.checked; drawMainVisionRays(); });
    on('ray-Q', 'change', event => { rayQ = event.target.checked; drawMainVisionRays(); });
    on('ray-N', 'change', event => { rayN = event.target.checked; drawMainVisionRays(); });
    document.querySelectorAll('.spar-profile-btn').forEach(btn => btn.addEventListener('click', () => {
      sparringProfile = btn.dataset.profile;
      document.querySelectorAll('.spar-profile-btn').forEach(other => other.classList.remove('active'));
      btn.classList.add('active');
    }));
    document.querySelectorAll('.spar-diff-btn').forEach(btn => btn.addEventListener('click', () => {
      sparringDifficulty = btn.dataset.diff;
      document.querySelectorAll('.spar-diff-btn').forEach(other => other.classList.remove('active'));
      btn.classList.add('active');
    }));
    document.querySelectorAll('.spar-mode-btn').forEach(btn => btn.addEventListener('click', () => {
      sparMode = btn.dataset.mode;
      document.querySelectorAll('.spar-mode-btn').forEach(other => other.classList.remove('active'));
      btn.classList.add('active');
      updateOpponentOpeningUI();
      updateResponseSuggestionUI();
    }));
    document.querySelectorAll('.spar-reveal-btn').forEach(btn => btn.addEventListener('click', () => {
      sparRevealMode = btn.dataset.reveal;
      document.querySelectorAll('.spar-reveal-btn').forEach(other => other.classList.remove('active'));
      btn.classList.add('active');
      updateOpponentOpeningUI();
      updateResponseSuggestionUI();
    }));
    on('btn-study-opponent-opening', 'click', event => {
      const systemId = event.target.dataset.systemId;
      if(systemId) loadSystem(systemId);
    });
    on('btn-switch-response-system', 'click', event => {
      const systemId = event.target.dataset.systemId;
      if(systemId) loadSystem(systemId);
    });
    const board = _el('board');
    if(board){
      board.addEventListener('click', event => {
        const square = event.target.closest('.sq');
        if(square) handleSquareClick(square.dataset.square);
      });
    }
    document.addEventListener('keydown', event => {
      const target = event.target;
      const tagName = target?.tagName || '';
      if(tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT' || target?.isContentEditable) return;
      const openingsView = _el('section-openings');
      if(!openingsView || !openingsView.classList.contains('active')) return;
      if(!currentSystem()) return;
      if(event.key === 'ArrowRight'){
        event.preventDefault();
        nextMove();
      }else if(event.key === 'ArrowLeft'){
        event.preventDefault();
        prevMove();
      }
    });
  }

  async function initOpenings(){
    if(!initialized){
      initialized = true;
      bindEvents();
    }

    if(typeof global.DB !== 'undefined'){
      const legacyDb = global.DB;
      const effectiveDb = await OpeningSvc.prepareOpeningDb(legacyDb);
      if(pendingSystemId){
        selectOpeningSystem(pendingSystemId);
      }else if(!currentSystemId){
        selectOpeningSystem('vienna');
      }
      try{
        const assets = await buildRepertoireAssets(effectiveDb);
        applyRepertoireAssets(assets);
      }catch(error){
        console.warn('OpeningsController: effective opening DB failed to build, falling back to legacy DB.', error);
        const fallbackDb = OpeningSvc.forceLegacyFallback();
        if(pendingSystemId){
          selectOpeningSystem(pendingSystemId);
        }else if(!currentSystemId){
          selectOpeningSystem('vienna');
        }
        const assets = await buildRepertoireAssets(fallbackDb);
        applyRepertoireAssets(assets);
      }
    }
    openingsReady = true;

    BoardRenderer.createGrid('board', isFlipped, { showCoords });
    BoardRenderer.renderBoard('board', 'piece-layer', game, isFlipped);
    const engineStatus = _el('engine-status');
    if(engineStatus) engineStatus.style.display = engineEnabled ? 'block' : 'none';
    updateOpeningSourceUI();
    if(currentSystemId) syncOpeningSelectors(currentSystemId);
    if(currentSystemId) refreshSidebar();
  }

  global.game = game;
  global.initOpenings = initOpenings;
  global.loadSystem = loadSystem;
  global.selectOpeningSystem = selectOpeningSystem;
  global.loadLine = loadLine;
  global.updateUI = updateUI;
  global.nextMove = nextMove;
  global.prevMove = prevMove;
  global.startTraining = startTraining;
  global.stopTraining = stopTraining;
  global.startSparring = startSparring;
  global.stopSparring = stopSparring;
  global.startCoachGame = startCoachGame;
  global.stopCoachGame = stopCoachGame;
  global.loadAdvisor = loadAdvisor;
  global.handleAdvisorMove = handleAdvisorMove;
  global.triggerEngine = triggerEngine;
  global.refreshSidebar = refreshSidebar;
  global.stackPush = stackPush;
  global.stackReset = stackReset;
  global.scanForWeaknesses = scanForWeaknesses;
  global.drawVisionRays = drawMainVisionRays;
  global.OpeningsController = {
    game,
    initOpenings,
    loadSystem,
    selectOpeningSystem,
    loadLine,
    updateUI,
    scanForWeaknesses,
    refreshSidebar,
    triggerEngine,
  };
})(window);

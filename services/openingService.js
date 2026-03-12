(function(global){
  const MIGRATION_TARGETS = Object.freeze([
    'vienna',
    'scotch',
    'italian',
    'queens_gambit',
    'jobava',
    'caro',
    'sicilian',
    'french',
    'scandi',
    'kid',
  ]);
  const GENERATED_RUNTIME_DIR = 'data/openings/runtime';

  const OpeningServiceState = {
    repertoire: null,
    runtime: null,
    authoredFenIndex: {},
    systemRootMoveIndex: {},
    generatedBundle: null,
    compiledBundle: null,
    legacyDb: null,
    effectiveDb: null,
    sourceMap: {},
    sourceDetails: {},
  };

  function getState(){
    return OpeningServiceState;
  }

  function defaultAccent(color){
    return color === 'black' ? '#10b981' : '#e5a93c';
  }

  function getLegacyDb(){
    return OpeningServiceState.legacyDb || global.LEGACY_DB || global.DB || {};
  }

  function getOpeningDb(){
    return OpeningServiceState.effectiveDb || global.DB || {};
  }

  function getSystemData(systemId){
    const db = getOpeningDb();
    return db[systemId] || null;
  }

  function isMigrationTarget(systemId){
    return MIGRATION_TARGETS.includes(systemId);
  }

  function isValidCompiledLine(line){
    return !!(line && typeof line.title === 'string' && Array.isArray(line.moves));
  }

  function isValidCompiledSystem(systemId, bundle){
    return !!(
      bundle &&
      bundle.systems &&
      bundle.studyLines &&
      bundle.systems[systemId] &&
      bundle.studyLines[systemId] &&
      Array.isArray(bundle.studyLines[systemId].lines) &&
      bundle.studyLines[systemId].lines.every(isValidCompiledLine)
    );
  }

  function buildFallbackReasonMap(bundle){
    const report = bundle?.buildReport;
    const map = {};
    const list = Array.isArray(report?.fallbackSystems) ? report.fallbackSystems : [];
    list.forEach(item => {
      if(item?.resolvedId) map[item.resolvedId] = item.reason || 'Compiled runtime unavailable.';
    });
    return map;
  }

  function convertCompiledSystemToLegacy(systemId, bundle){
    if(!isValidCompiledSystem(systemId, bundle)) return null;
    const systemMeta = bundle.systems[systemId];
    const studyMeta = bundle.studyLines[systemId];
    return {
      name: systemMeta.name,
      color: systemMeta.color,
      accent: systemMeta.accent || studyMeta.accent || defaultAccent(systemMeta.color),
      priority: systemMeta.priority || studyMeta.priority || 'medium',
      compiledRuntime: true,
      lines: studyMeta.lines.map((line, index) => ({
        title: line.title,
        n: line.title,
        badge: line.badge || 'Line',
        ev: Array.isArray(line.legacyEv) ? line.legacyEv : [],
        runtimeSource: 'compiled',
        runtimeLineId: line.lineId || (systemId + '__' + index),
        m: [
          ['Start', line.trainingPurpose || '', line.rootTag || 'theory', Array.isArray(line.rootArrows) ? line.rootArrows : []],
          ...line.moves.map(move => [
            move.san,
            move.comment || '',
            move.tag || 'theory',
            Array.isArray(move.arrows) ? move.arrows : [],
          ]),
        ],
      })),
    };
  }

  async function loadCompiledBundle(baseDir, warningLabel){
    const loader = typeof global.loadOpeningRuntimeBundle === 'function'
      ? global.loadOpeningRuntimeBundle
      : null;
    if(!loader) return null;
    try{
      return await loader(baseDir);
    }catch(error){
      console.warn('OpeningService: ' + warningLabel + ' failed to load, using legacy database.', error);
      return null;
    }
  }

  async function loadGeneratedRuntimeBundle(){
    return loadCompiledBundle(GENERATED_RUNTIME_DIR, 'generated runtime bundle');
  }

  async function loadCompiledMigrationBundle(){
    return loadCompiledBundle('data/openings/migrations/first_batch', 'compiled migration bundle');
  }

  async function prepareOpeningDb(legacyDb){
    OpeningServiceState.legacyDb = legacyDb || getLegacyDb();
    OpeningServiceState.generatedBundle = await loadGeneratedRuntimeBundle();
    OpeningServiceState.compiledBundle = await loadCompiledMigrationBundle();

    const effectiveDb = { ...(OpeningServiceState.legacyDb || {}) };
    const sourceMap = {};
    const sourceDetails = {};
    const fallbackReasonMap = buildFallbackReasonMap(OpeningServiceState.compiledBundle);

    Object.keys(effectiveDb).forEach(systemId => {
      sourceMap[systemId] = 'legacy';
      sourceDetails[systemId] = {
        mode: 'legacy',
        label: 'database.js',
        reason: 'Using legacy opening source.',
      };
    });

    const generatedSystems = Object.keys(OpeningServiceState.generatedBundle?.systems || {});
    generatedSystems.forEach(systemId => {
      const compiledSystem = convertCompiledSystemToLegacy(systemId, OpeningServiceState.generatedBundle);
      if(!compiledSystem) return;
      effectiveDb[systemId] = compiledSystem;
      sourceMap[systemId] = 'compiled';
      sourceDetails[systemId] = {
        mode: 'compiled',
        label: 'generated runtime',
        reason: 'Using Claude-generated opening content compiled into the runtime bundle.',
      };
    });

    MIGRATION_TARGETS.forEach(systemId => {
      const legacySystem = OpeningServiceState.legacyDb?.[systemId];
      if(!legacySystem){
        sourceMap[systemId] = 'fallback';
        sourceDetails[systemId] = {
          mode: 'fallback',
          label: 'database.js fallback',
          reason: 'Legacy system missing from loaded DB.',
        };
        return;
      }

      const compiledSystem = convertCompiledSystemToLegacy(systemId, OpeningServiceState.compiledBundle);
      if(compiledSystem){
        effectiveDb[systemId] = compiledSystem;
        sourceMap[systemId] = 'compiled';
        sourceDetails[systemId] = {
          mode: 'compiled',
          label: 'compiled runtime',
          reason: 'Using compiled runtime opening bundle for this system.',
        };
        return;
      }

      effectiveDb[systemId] = legacySystem;
      sourceMap[systemId] = 'fallback';
      sourceDetails[systemId] = {
        mode: 'fallback',
        label: 'database.js fallback',
        reason: fallbackReasonMap[systemId] || 'Compiled runtime unavailable or invalid for this system.',
      };
    });

    OpeningServiceState.effectiveDb = effectiveDb;
    OpeningServiceState.sourceMap = sourceMap;
    OpeningServiceState.sourceDetails = sourceDetails;
    global.LEGACY_DB = OpeningServiceState.legacyDb;
    global.DB = effectiveDb;
    global.OPENING_SOURCE_MAP = sourceMap;
    global.OPENING_SOURCE_DETAILS = sourceDetails;
    return effectiveDb;
  }

  function forceLegacyFallback(){
    const legacyDb = getLegacyDb();
    OpeningServiceState.effectiveDb = legacyDb;
    const sourceMap = {};
    const sourceDetails = {};
    Object.keys(legacyDb).forEach(systemId => {
      sourceMap[systemId] = isMigrationTarget(systemId) ? 'fallback' : 'legacy';
      sourceDetails[systemId] = {
        mode: sourceMap[systemId],
        label: sourceMap[systemId] === 'legacy' ? 'database.js' : 'database.js fallback',
        reason: 'Forced to legacy DB after runtime asset failure.',
      };
    });
    OpeningServiceState.sourceMap = sourceMap;
    OpeningServiceState.sourceDetails = sourceDetails;
    global.DB = legacyDb;
    global.OPENING_SOURCE_MAP = sourceMap;
    global.OPENING_SOURCE_DETAILS = sourceDetails;
    return legacyDb;
  }

  function getSystemSource(systemId){
    return OpeningServiceState.sourceMap[systemId] || 'legacy';
  }

  function getSystemSourceDetail(systemId){
    return OpeningServiceState.sourceDetails[systemId] || {
      mode: getSystemSource(systemId),
      label: 'database.js',
      reason: 'Using legacy opening source.',
    };
  }

  function getSystemLineMatch(systemId, fen, preferredLineIndex){
    const systemIndex = OpeningServiceState.authoredFenIndex[systemId];
    if(!systemIndex) return null;
    const key = typeof global.normalizeFen === 'function' ? global.normalizeFen(fen) : fen.split(' ').slice(0, 4).join(' ');
    const matches = systemIndex[key];
    if(!matches || !matches.length) return null;
    if(typeof preferredLineIndex === 'number'){
      const preferred = matches.find(match => match.lineIndex === preferredLineIndex);
      if(preferred) return preferred;
    }
    return matches[0];
  }

  function dbSystemName(id){
    return getSystemData(id)?.name || getLegacyDb()[id]?.name || id;
  }

  function getSystemIdsByColor(color){
    const db = getOpeningDb();
    return Object.keys(db).filter(id => db[id] && db[id].color === color && id !== 'advisor');
  }

  function getSystemRootMoves(systemId){
    if(OpeningServiceState.systemRootMoveIndex[systemId]) return OpeningServiceState.systemRootMoveIndex[systemId];
    const system = getSystemData(systemId);
    if(!system) return [];
    const roots = new Set();
    system.lines.forEach(line => {
      if(line && line.m && line.m[1] && line.m[1][0]){
        roots.add(line.m[1][0].replace(/[+#]/g, ''));
      }
    });
    OpeningServiceState.systemRootMoveIndex[systemId] = [...roots];
    return OpeningServiceState.systemRootMoveIndex[systemId];
  }

  function getCompatibleBlackSystemsForWhiteMove(moveSan){
    const clean = (moveSan || '').replace(/[+#]/g, '');
    return getSystemIdsByColor('black').filter(id => getSystemRootMoves(id).includes(clean));
  }

  function applyRepertoireAssets(assets, runtimeOptions){
    if(!assets) throw new Error('Missing repertoire assets.');
    OpeningServiceState.repertoire = assets.fallbackTree || global.RepertoireTree.fromSerialized(assets.graph);
    OpeningServiceState.authoredFenIndex = assets.lookup?.systemFenIndex || {};
    OpeningServiceState.systemRootMoveIndex = assets.lookup?.systemRootMoves || {};

    if(typeof global.OpeningRuntime !== 'undefined'){
      OpeningServiceState.runtime = new global.OpeningRuntime(OpeningServiceState.repertoire, {
        profile: runtimeOptions?.profile || 'mainlines',
        difficulty: runtimeOptions?.difficulty || 'club',
        systemId: runtimeOptions?.systemId || null,
        coachMode: !!runtimeOptions?.coachMode,
      });
    }

    return OpeningServiceState;
  }

  function buildFallbackLookup(db){
    const lookup = {};
    const roots = {};

    Object.keys(db || {}).forEach(systemId => {
      roots[systemId] = getSystemRootMoves(systemId);
      const system = db[systemId];
      if(!system?.lines?.length) return;
      const systemLookup = lookup[systemId] = {};
      system.lines.forEach((line, lineIndex) => {
        const chess = new Chess();
        for(let step = 1; step < line.m.length; step++){
          if(!line.m[step]?.[0]) continue;
          try{
            const move = chess.move(line.m[step][0], { sloppy: true });
            if(!move) break;
          }catch(_err){
            break;
          }
          const fen = typeof global.normalizeFen === 'function'
            ? global.normalizeFen(chess.fen())
            : chess.fen().split(' ').slice(0, 4).join(' ');
          if(!systemLookup[fen]) systemLookup[fen] = [];
          systemLookup[fen].push({ lineIndex, step });
        }
      });
    });

    return {
      lookup,
      roots,
    };
  }

  function buildRepertoireAssets(db){
    return new Promise((resolve, reject) => {
      if(typeof Worker === 'undefined'){
        try{
          const fallbackTree = new global.RepertoireTree(db);
          const fallback = buildFallbackLookup(db);
          resolve({
            fallbackTree,
            lookup: {
              systemFenIndex: fallback.lookup,
              systemRootMoves: fallback.roots,
            },
          });
        }catch(error){
          reject(error);
        }
        return;
      }

      const worker = new Worker('openingWorker.js');
      worker.onmessage = event => {
        const payload = event.data || {};
        worker.terminate();
        if(payload.ok) resolve(payload.assets);
        else reject(new Error(payload.error || 'Failed to build repertoire assets.'));
      };
      worker.onerror = event => {
        worker.terminate();
        reject(new Error(event.message || 'Opening worker failed.'));
      };
      worker.postMessage({ db });
    });
  }

  function detectOpponentSystemsFromPosition(fen, userColor){
    if(!OpeningServiceState.repertoire) return [];
    const node = OpeningServiceState.repertoire.getNode(fen);
    if(!node) return [];
    const db = getOpeningDb();
    const opponentColor = userColor === 'w' ? 'black' : 'white';
    return [...node.systemIds]
      .filter(id => db[id] && db[id].color === opponentColor)
      .sort((left, right) => dbSystemName(left).localeCompare(dbSystemName(right)));
  }

  function getResponseSystemsFromPosition(fen, userColor){
    if(!OpeningServiceState.repertoire) return [];
    const node = OpeningServiceState.repertoire.getNode(fen);
    if(!node) return [];
    const db = getOpeningDb();
    return [...node.systemIds]
      .filter(id => db[id] && db[id].color === userColor)
      .sort((left, right) => dbSystemName(left).localeCompare(dbSystemName(right)));
  }

  function classifyPosition(payload){
    const fen = payload.fen;
    const userColor = payload.userColor;
    const runtimeSystemId = payload.runtimeSystemId;
    const opponentCandidates = detectOpponentSystemsFromPosition(fen, userColor);
    const responseCandidates = getResponseSystemsFromPosition(fen, userColor);

    return global.AppProtocols.createOpeningLookup({
      fen,
      runtimeSystemId,
      opponentCandidates,
      responseCandidates,
    });
  }

  global.OpeningService = {
    state: OpeningServiceState,
    getState,
    getOpeningDb,
    getLegacyDb,
    getSystemData,
    prepareOpeningDb,
    forceLegacyFallback,
    getSystemSource,
    getSystemSourceDetail,
    getSystemLineMatch,
    applyRepertoireAssets,
    buildRepertoireAssets,
    dbSystemName,
    getSystemIdsByColor,
    getSystemRootMoves,
    getCompatibleBlackSystemsForWhiteMove,
    detectOpponentSystemsFromPosition,
    getResponseSystemsFromPosition,
    classifyPosition,
    isMigrationTarget,
    migrationTargets: MIGRATION_TARGETS,
    generatedRuntimeDir: GENERATED_RUNTIME_DIR,
  };
})(window);

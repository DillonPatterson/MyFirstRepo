(function(global){
  const types = {
    SET_FIELD: '@@store/SET_FIELD',
    MERGE: 'MERGE',
    LOAD_SYSTEM_CONTEXT: 'LOAD_SYSTEM_CONTEXT',
    LOAD_LINE_CONTEXT: 'LOAD_LINE_CONTEXT',
    START_TRAINING: 'START_TRAINING',
    STOP_TRAINING: 'STOP_TRAINING',
    START_SPAR: 'START_SPAR',
    STOP_SPAR: 'STOP_SPAR',
    START_COACH: 'START_COACH',
    STOP_COACH: 'STOP_COACH',
    UPDATE_SESSION_STATS: 'UPDATE_SESSION_STATS',
  };

  const creators = {
    setField(key, value){ return { type: types.SET_FIELD, payload: { key, value } }; },
    merge(payload){ return { type: types.MERGE, payload }; },
    loadSystemContext(systemId, isFlipped){ return { type: types.LOAD_SYSTEM_CONTEXT, payload: { systemId, isFlipped } }; },
    loadLineContext(lineIndex){ return { type: types.LOAD_LINE_CONTEXT, payload: { lineIndex } }; },
    startTraining(){ return { type: types.START_TRAINING }; },
    stopTraining(){ return { type: types.STOP_TRAINING }; },
    startSpar(payload){ return { type: types.START_SPAR, payload }; },
    stopSpar(){ return { type: types.STOP_SPAR }; },
    startCoach(payload){ return { type: types.START_COACH, payload }; },
    stopCoach(){ return { type: types.STOP_COACH }; },
    updateSessionStats(payload){ return { type: types.UPDATE_SESSION_STATS, payload }; },
  };

  global.AppActions = { types, creators };
})(window);

(function(global){
  const types = global.AppActions.types;

  const initialState = {
    currentSystemId: null,
    currentLineIndex: 0,
    currentStep: 0,
    isFlipped: false,
    isOffBook: false,
    selectedSq: null,
    isTraining: false,
    engineEnabled: false,
    userColor: 'w',
    trainingErrors: 0,
    wrongAttempts: 0,
    stockfish: null,
    isEngineReady: false,
    engineLines: [],
    showCoords: true,
    showKeySquares: false,
    showHanging: false,
    rayB: true,
    rayR: true,
    rayQ: true,
    rayN: true,
    advisorActive: false,
    advisorHistory: [],
    moveHistoryStack: [],
    moveHistoryPointer: -1,
    sparringProfile: 'mainlines',
    sparringDifficulty: 'club',
    isSparring: false,
    isCoachMode: false,
    sparOpponentThinking: false,
    sparMode: 'repertoire',
    sparRevealMode: 'live',
    sparOpponentSystemId: null,
    sparOpponentCandidates: [],
    sessionStats: {
      active: false,
      gameId: null,
      moves: [],
      violationCounts: {},
      totalUserPlies: 0,
      offBookAt: null,
    },
  };

  function reducer(state, action){
    switch(action.type){
      case types.SET_FIELD:
        return { ...state, [action.payload.key]: action.payload.value };
      case types.MERGE:
        return { ...state, ...(action.payload || {}) };
      case types.LOAD_SYSTEM_CONTEXT:
        return {
          ...state,
          currentSystemId: action.payload.systemId,
          currentLineIndex: 0,
          currentStep: 0,
          isOffBook: false,
          advisorActive: false,
          moveHistoryStack: [],
          moveHistoryPointer: -1,
          isFlipped: !!action.payload.isFlipped,
        };
      case types.LOAD_LINE_CONTEXT:
        return {
          ...state,
          currentLineIndex: action.payload.lineIndex,
          currentStep: 0,
          isOffBook: false,
          moveHistoryStack: [],
          moveHistoryPointer: -1,
        };
      case types.START_TRAINING:
        return {
          ...state,
          isTraining: true,
          trainingErrors: 0,
          wrongAttempts: 0,
          moveHistoryStack: [],
          moveHistoryPointer: -1,
        };
      case types.STOP_TRAINING:
        return { ...state, isTraining: false };
      case types.START_SPAR:
        return {
          ...state,
          isTraining: false,
          isSparring: true,
          isCoachMode: false,
          isOffBook: false,
          currentStep: 0,
          userColor: action.payload.userColor,
          sparOpponentSystemId: action.payload.sparOpponentSystemId ?? null,
        };
      case types.STOP_SPAR:
        return { ...state, isSparring: false, sparOpponentThinking: false };
      case types.START_COACH:
        return {
          ...state,
          isTraining: false,
          isSparring: true,
          isCoachMode: true,
          isOffBook: false,
          currentStep: 0,
          userColor: action.payload.userColor,
          sparOpponentSystemId: action.payload.sparOpponentSystemId ?? null,
          sessionStats: action.payload.sessionStats,
        };
      case types.STOP_COACH:
        return { ...state, isSparring: false, isCoachMode: false };
      case types.UPDATE_SESSION_STATS:
        return { ...state, sessionStats: { ...state.sessionStats, ...(action.payload || {}) } };
      default:
        return { ...state, ...(action.payload || {}) };
    }
  }

  global.AppStateModel = {
    initialState,
    reducer,
    keys: Object.keys(initialState),
  };
})(window);

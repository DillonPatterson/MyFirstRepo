(function(global){
  function selectRuntimeSystemId(state){
    if((state.isSparring || state.isCoachMode) && state.sparMode === 'random'){
      return state.sparOpponentSystemId;
    }
    return state.currentSystemId;
  }

  function selectShouldRevealOpponentOpening(state, historyLength){
    if(state.sparMode !== 'random') return true;
    if(state.sparRevealMode === 'live') return true;
    if(state.sparRevealMode === 'hidden') return false;
    return historyLength >= 4;
  }

  global.AppSelectors = {
    selectRuntimeSystemId,
    selectShouldRevealOpponentOpening,
  };
})(window);

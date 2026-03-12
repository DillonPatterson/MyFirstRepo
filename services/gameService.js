(function(global){
  function resetHistoryState(){
    return {
      stack: [],
      pointer: -1,
    };
  }

  function pushHistoryEntry(historyState, san, preFen, fen){
    const stack = historyState.stack.slice(0, historyState.pointer + 1);
    stack.push({ san, preFen, fen });
    return {
      stack,
      pointer: stack.length - 1,
    };
  }

  function stepHistoryBack(historyState){
    return Math.max(-1, historyState.pointer - 1);
  }

  function stepHistoryForward(historyState){
    return Math.min(historyState.stack.length - 1, historyState.pointer + 1);
  }

  function replayHistory(chessObj, historyState, pointer){
    chessObj.reset();
    for(let index = 0; index <= pointer; index++){
      const entry = historyState.stack[index];
      if(!entry) break;
      try{
        const move = chessObj.move(entry.san, { sloppy: true });
        if(!move) break;
      }catch(_err){
        break;
      }
    }
  }

  function safeMove(chessObj, move){
    try{
      return chessObj.move(move, { sloppy: true });
    }catch(_err){
      return null;
    }
  }

  function safeLoad(chessObj, fen){
    try{
      return chessObj.load(fen);
    }catch(_err){
      return false;
    }
  }

  global.GameService = {
    resetHistoryState,
    pushHistoryEntry,
    stepHistoryBack,
    stepHistoryForward,
    replayHistory,
    safeMove,
    safeLoad,
  };
})(window);

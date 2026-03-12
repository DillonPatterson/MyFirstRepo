(function(global){
  const MessageKinds = {
    ENGINE_INFO: 'ENGINE_INFO',
    ENGINE_BESTMOVE: 'ENGINE_BESTMOVE',
    OPENING_LOOKUP: 'OPENING_LOOKUP',
    MOVE_EVENT: 'MOVE_EVENT',
    TRAINING_VALIDATION: 'TRAINING_VALIDATION',
    COACH_DIAGNOSTIC: 'COACH_DIAGNOSTIC',
  };

  function parseScore(scoreType, scoreValue, turn){
    if(scoreType === 'cp'){
      let evalCp = parseInt(scoreValue, 10) / 100;
      if(turn === 'b') evalCp = -evalCp;
      return {
        evalCp,
        evalText: evalCp > 0 ? '+' + evalCp.toFixed(2) : evalCp.toFixed(2),
      };
    }

    let mate = parseInt(scoreValue, 10);
    if(turn === 'b') mate = -mate;
    return {
      evalCp: mate > 0 ? 99 : -99,
      evalText: 'M' + Math.abs(mate),
    };
  }

  function parseInfo(line, turn){
    if(!line || !line.includes('info depth') || !line.includes('multipv')) return null;
    const pvMatch = line.match(/multipv (\d+)/);
    const scoreMatch = line.match(/score (cp|mate) (-?\d+)/);
    const moveMatch = line.match(/ pv ([a-h][1-8][a-h][1-8][qrbn]?)/);
    if(!pvMatch || !scoreMatch || !moveMatch) return null;
    const score = parseScore(scoreMatch[1], scoreMatch[2], turn);
    return {
      kind: MessageKinds.ENGINE_INFO,
      multipv: parseInt(pvMatch[1], 10),
      uci: moveMatch[1],
      evalCp: score.evalCp,
      evalText: score.evalText,
      raw: line,
    };
  }

  function parseBestMove(line){
    if(!line || !line.startsWith('bestmove')) return null;
    const match = line.match(/bestmove ([a-h][1-8][a-h][1-8][qrbn]?)/);
    if(!match) return null;
    return {
      kind: MessageKinds.ENGINE_BESTMOVE,
      uci: match[1],
      raw: line,
    };
  }

  global.AppProtocols = {
    MessageKinds,
    Engine: { parseInfo, parseBestMove },
    createOpeningLookup(payload){ return { kind: MessageKinds.OPENING_LOOKUP, ...payload }; },
    createMoveEvent(payload){ return { kind: MessageKinds.MOVE_EVENT, timestamp: Date.now(), ...payload }; },
    createTrainingValidation(payload){ return { kind: MessageKinds.TRAINING_VALIDATION, timestamp: Date.now(), ...payload }; },
    createCoachDiagnostic(payload){ return { kind: MessageKinds.COACH_DIAGNOSTIC, timestamp: Date.now(), ...payload }; },
  };
})(window);

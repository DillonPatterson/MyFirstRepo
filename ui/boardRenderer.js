(function(global){
  const stateByBoard = new Map();

  function squareName(fileIndex, rankIndex){
    return global.FILES[fileIndex] + (8 - rankIndex);
  }

  function ensureBoardState(boardId){
    if(!stateByBoard.has(boardId)){
      stateByBoard.set(boardId, {
        pieceNodes: new Map(),
        flipped: false,
        showCoords: true,
      });
    }
    return stateByBoard.get(boardId);
  }

  function createGrid(boardId, flipped, options){
    const board = _el(boardId);
    if(!board) return;
    const rendererState = ensureBoardState(boardId);
    const showCoords = options?.showCoords ?? global.showCoords;
    if(global.getBoardCache(boardId) && rendererState.flipped === flipped && rendererState.showCoords === showCoords){
      return;
    }

    board.innerHTML = '';
    const squaresByName = {};
    const squares = [];
    for(let rank = 0; rank < 8; rank++){
      for(let file = 0; file < 8; file++){
        const viewRank = flipped ? 7 - rank : rank;
        const viewFile = flipped ? 7 - file : file;
        const name = global.FILES[viewFile] + (8 - viewRank);
        const square = document.createElement('div');
        square.className = 'sq ' + (((rank + file) % 2 === 0) ? 'light' : 'dark');
        square.id = boardId + '-sq-' + name;
        square.dataset.square = name;
        if(showCoords){
          const coord = document.createElement('span');
          coord.className = 'coord full_coord';
          coord.innerText = name;
          square.appendChild(coord);
        }
        squaresByName[name] = square;
        squares.push(square);
        board.appendChild(square);
      }
    }

    global.cacheBoardGrid(boardId, squaresByName, squares);
    rendererState.flipped = flipped;
    rendererState.showCoords = showCoords;
  }

  function renderBoard(boardId, layerId, chessObj, flipped){
    const layer = _el(layerId);
    if(!layer) return;
    const rendererState = ensureBoardState(boardId);
    const nextSquares = new Set();

    chessObj.board().forEach((row, rankIndex) => {
      row.forEach((piece, fileIndex) => {
        if(!piece) return;
        const viewRank = flipped ? 7 - rankIndex : rankIndex;
        const viewFile = flipped ? 7 - fileIndex : fileIndex;
        const square = squareName(fileIndex, rankIndex);
        const pieceCode = piece.color === 'w' ? piece.type.toUpperCase() : piece.type.toLowerCase();
        nextSquares.add(square);

        let node = rendererState.pieceNodes.get(square);
        if(!node){
          node = document.createElement('div');
          node.className = 'piece';
          rendererState.pieceNodes.set(square, node);
          layer.appendChild(node);
        }

        node.dataset.square = square;
        node.dataset.piece = pieceCode;
        node.style.backgroundImage = 'url("' + global.PIECES[pieceCode] + '")';
        node.style.left = (viewFile * 12.5) + '%';
        node.style.top = (viewRank * 12.5) + '%';
      });
    });

    [...rendererState.pieceNodes.keys()].forEach(square => {
      if(nextSquares.has(square)) return;
      const node = rendererState.pieceNodes.get(square);
      if(node) node.remove();
      rendererState.pieceNodes.delete(square);
    });
  }

  function drawArrows(svgId, arrows, flipped){
    const svg = _el(svgId);
    if(!svg) return;
    const defs = svg.querySelector('defs');
    svg.innerHTML = '';
    if(defs) svg.appendChild(defs);
    if(!arrows || !arrows.length) return;

    let prefix = '';
    if(svgId !== 'svg-layer'){
      prefix = svgId.replace('-svg-layer', '') + '-';
    }

    arrows.forEach(arrow => {
      if(!arrow || arrow.length < 2 || !arrow[0] || !arrow[1]) return;
      const from = arrow[0];
      const to = arrow[1];
      const color = arrow[2];
      const fromFile = from.charCodeAt(0) - 97;
      const fromRank = 8 - parseInt(from[1], 10);
      const toFile = to.charCodeAt(0) - 97;
      const toRank = 8 - parseInt(to[1], 10);
      const viewFromFile = flipped ? 7 - fromFile : fromFile;
      const viewFromRank = flipped ? 7 - fromRank : fromRank;
      const viewToFile = flipped ? 7 - toFile : toFile;
      const viewToRank = flipped ? 7 - toRank : toRank;

      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', (viewFromFile * 12.5 + 6.25) + '%');
      line.setAttribute('y1', (viewFromRank * 12.5 + 6.25) + '%');
      line.setAttribute('x2', (viewToFile * 12.5 + 6.25) + '%');
      line.setAttribute('y2', (viewToRank * 12.5 + 6.25) + '%');
      let stroke = 'rgba(59,130,246,.9)';
      let marker = 'url(#' + prefix + 'arrow-blue)';
      if(color === 'red'){
        stroke = 'rgba(239,68,68,.9)';
        marker = 'url(#' + prefix + 'arrow-red)';
      }else if(color === 'gold'){
        stroke = 'rgba(234,179,8,.9)';
        marker = 'url(#' + prefix + 'arrow-gold)';
      }
      line.setAttribute('stroke', stroke);
      line.setAttribute('stroke-width', '1.5%');
      line.setAttribute('stroke-linecap', 'round');
      line.setAttribute('marker-end', marker);
      svg.appendChild(line);
    });
  }

  function highlightLastMove(boardId, chessObj){
    global.clearBoardSquareClasses(boardId, ['hl', 'selected']);
    const history = chessObj.history({ verbose: true });
    if(!history.length) return;
    const lastMove = history[history.length - 1];
    const fromEl = global.getBoardSquare(boardId, lastMove.from);
    const toEl = global.getBoardSquare(boardId, lastMove.to);
    if(fromEl) fromEl.classList.add('hl');
    if(toEl) toEl.classList.add('hl');
  }

  function getAttacks(board, rank, file, piece){
    const attacks = [];
    const type = piece.type;
    if(type === 'p'){
      const direction = piece.color === 'w' ? -1 : 1;
      if(file > 0 && rank + direction >= 0 && rank + direction < 8) attacks.push([rank + direction, file - 1]);
      if(file < 7 && rank + direction >= 0 && rank + direction < 8) attacks.push([rank + direction, file + 1]);
    }
    if(type === 'n'){
      [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]].forEach(offset => {
        const nextRank = rank + offset[0];
        const nextFile = file + offset[1];
        if(nextRank >= 0 && nextRank < 8 && nextFile >= 0 && nextFile < 8){
          attacks.push([nextRank, nextFile]);
        }
      });
    }
    if(type === 'k'){
      for(let dr = -1; dr <= 1; dr++){
        for(let dc = -1; dc <= 1; dc++){
          if(!dr && !dc) continue;
          const nextRank = rank + dr;
          const nextFile = file + dc;
          if(nextRank >= 0 && nextRank < 8 && nextFile >= 0 && nextFile < 8){
            attacks.push([nextRank, nextFile]);
          }
        }
      }
    }
    const directions = [];
    if(type === 'b' || type === 'q') directions.push([-1,-1],[-1,1],[1,-1],[1,1]);
    if(type === 'r' || type === 'q') directions.push([-1,0],[1,0],[0,-1],[0,1]);
    directions.forEach(direction => {
      let nextRank = rank + direction[0];
      let nextFile = file + direction[1];
      while(nextRank >= 0 && nextRank < 8 && nextFile >= 0 && nextFile < 8){
        attacks.push([nextRank, nextFile]);
        if(board[nextRank][nextFile]) break;
        nextRank += direction[0];
        nextFile += direction[1];
      }
    });
    return attacks;
  }

  function buildAttackMaps(chessObj){
    const board = chessObj.board();
    const wAtk = {}, bAtk = {}, wDef = {}, bDef = {};
    board.forEach((row, rankIndex) => row.forEach((piece, fileIndex) => {
      if(!piece) return;
      const attacks = getAttacks(board, rankIndex, fileIndex, piece);
      const attackMap = piece.color === 'w' ? wAtk : bAtk;
      const defendMap = piece.color === 'w' ? wDef : bDef;
      attacks.forEach(target => {
        const square = squareName(target[1], target[0]);
        if(!attackMap[square]) attackMap[square] = [];
        attackMap[square].push(piece.type.toUpperCase());
        const targetPiece = board[target[0]][target[1]];
        if(targetPiece && targetPiece.color === piece.color){
          if(!defendMap[square]) defendMap[square] = [];
          defendMap[square].push(piece.type.toUpperCase());
        }
      });
    }));
    return { wAtk, bAtk, wDef, bDef };
  }

  function computeKeySquares(chessObj, userIsWhite){
    const { wAtk, bAtk } = buildAttackMaps(chessObj);
    const board = chessObj.board();
    const myAtk = userIsWhite ? wAtk : bAtk;
    const oppAtk = userIsWhite ? bAtk : wAtk;
    const enemyColor = userIsWhite ? 'b' : 'w';
    const result = {};
    for(let rank = 0; rank < 8; rank++){
      for(let file = 0; file < 8; file++){
        const square = squareName(file, rank);
        const piece = board[rank][file];
        const myCount = myAtk[square] ? myAtk[square].length : 0;
        const oppCount = oppAtk[square] ? oppAtk[square].length : 0;
        const isCentral = rank >= 2 && rank <= 5 && file >= 2 && file <= 5;
        if(oppCount > myCount + 1) result[square] = { type:'danger' };
        else if(myCount === oppCount && myCount > 0) result[square] = { type:'neutral' };
        else if(piece && piece.color === enemyColor && oppCount === 0 && myCount > 0) result[square] = { type:'goal' };
        else if(!piece && myCount > oppCount && isCentral) result[square] = { type:'goal' };
      }
    }
    return result;
  }

  function renderKeySquares(boardId, chessObj, options){
    global.clearBoardSquareClasses(boardId, ['sq-goal','sq-neutral','sq-danger','piece-candidate','piece-threat']);
    const enabled = options?.enabled ?? global.showKeySquares;
    if(!enabled) return;
    const userIsWhite = options?.userIsWhite ?? true;
    const keySquares = computeKeySquares(chessObj, userIsWhite);
    Object.keys(keySquares).forEach(square => {
      const el = global.getBoardSquare(boardId, square);
      if(el) el.classList.add('sq-' + keySquares[square].type);
    });
  }

  function findHangingPieces(chessObj){
    const { wAtk, bAtk, wDef, bDef } = buildAttackMaps(chessObj);
    const board = chessObj.board();
    const hanging = [];
    board.forEach((row, rankIndex) => row.forEach((piece, fileIndex) => {
      if(!piece || piece.type === 'k') return;
      const square = squareName(fileIndex, rankIndex);
      const isWhite = piece.color === 'w';
      const attacked = isWhite ? (bAtk[square] ? bAtk[square].length : 0) : (wAtk[square] ? wAtk[square].length : 0);
      const defended = isWhite ? (wDef[square] ? wDef[square].length : 0) : (bDef[square] ? bDef[square].length : 0);
      if(attacked > 0 && defended === 0) hanging.push({ sq:square, color:piece.color, type:'hanging', ptype:piece.type });
      else if(defended === 0 && piece.type !== 'p') hanging.push({ sq:square, color:piece.color, type:'undefended', ptype:piece.type });
    }));
    return hanging;
  }

  function renderHanging(boardId, chessObj, options){
    global.clearBoardOverlays(boardId, 'hanging-overlay');
    const enabled = options?.enabled ?? global.showHanging;
    if(!enabled) return;
    const myColor = options?.myColor || 'w';
    const hanging = findHangingPieces(chessObj);
    hanging.forEach(item => {
      if(item.type === 'undefended' && item.color !== myColor) return;
      const squareEl = global.getBoardSquare(boardId, item.sq);
      if(!squareEl) return;
      const overlay = document.createElement('div');
      overlay.className = 'hanging-overlay ' + (item.color === myColor ? 'hanging-yours' : 'hanging-theirs');
      overlay.title = item.color === myColor
        ? item.ptype.toUpperCase() + ' on ' + item.sq + ' is ' + item.type + '!'
        : item.ptype.toUpperCase() + ' on ' + item.sq + ' opportunity!';
      squareEl.appendChild(overlay);
    });
  }

  function drawPieceVisionRays(canvasId, chessObj, flipped, rayState){
    const canvas = _el(canvasId);
    if(!canvas) return;
    const wrapper = canvas.parentElement;
    canvas.width = wrapper.clientWidth;
    canvas.height = wrapper.clientHeight;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const showB = rayState?.rayB ?? global.rayB;
    const showR = rayState?.rayR ?? global.rayR;
    const showQ = rayState?.rayQ ?? global.rayQ;
    const showN = rayState?.rayN ?? global.rayN;
    if(!showB && !showR && !showQ && !showN) return;
    const sqSize = canvas.width / 8;
    const board = chessObj.board();
    function center(fileIndex, rankIndex){
      const viewFile = flipped ? 7 - fileIndex : fileIndex;
      const viewRank = flipped ? 7 - rankIndex : rankIndex;
      return { x:viewFile*sqSize+sqSize/2, y:viewRank*sqSize+sqSize/2 };
    }
    board.forEach((row, rankIndex) => row.forEach((piece, fileIndex) => {
      if(!piece) return;
      const from = center(fileIndex, rankIndex);
      if((piece.type==='b'&&showB)||(piece.type==='r'&&showR)||(piece.type==='q'&&showQ)){
        const directions = [];
        if(piece.type==='b'||piece.type==='q') directions.push([-1,-1],[-1,1],[1,-1],[1,1]);
        if(piece.type==='r'||piece.type==='q') directions.push([-1,0],[1,0],[0,-1],[0,1]);
        const color = piece.type==='b'?'rgba(59,130,246,.7)':piece.type==='r'?'rgba(239,68,68,.7)':'rgba(168,85,247,.7)';
        directions.forEach(direction => {
          let nextRank = rankIndex + direction[0];
          let nextFile = fileIndex + direction[1];
          while(nextRank >= 0 && nextRank < 8 && nextFile >= 0 && nextFile < 8){
            const to = center(nextFile, nextRank);
            ctx.beginPath();
            ctx.moveTo(from.x, from.y);
            ctx.lineTo(to.x, to.y);
            ctx.strokeStyle = color;
            ctx.lineWidth = 5;
            ctx.stroke();
            if(board[nextRank][nextFile]) break;
            nextRank += direction[0];
            nextFile += direction[1];
          }
        });
      }
      if(piece.type==='n'&&showN){
        [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]].forEach(offset => {
          const nextRank = rankIndex + offset[0];
          const nextFile = fileIndex + offset[1];
          if(nextRank < 0 || nextRank > 7 || nextFile < 0 || nextFile > 7) return;
          const to = center(nextFile, nextRank);
          const midX = Math.abs(offset[0]) > Math.abs(offset[1]) ? from.x : to.x;
          const midY = Math.abs(offset[0]) > Math.abs(offset[1]) ? to.y : from.y;
          ctx.beginPath();
          ctx.moveTo(from.x, from.y);
          ctx.lineTo(midX, midY);
          ctx.lineTo(to.x, to.y);
          ctx.strokeStyle = 'rgba(16,185,129,.8)';
          ctx.lineWidth = 5;
          ctx.setLineDash([6,6]);
          ctx.stroke();
          ctx.setLineDash([]);
        });
      }
    }));
  }

  function setEvalBar(id, visible, percent){
    const bar = _el(id);
    if(!bar) return;
    bar.parentElement.style.visibility = visible ? 'visible' : 'hidden';
    if(visible && percent !== undefined) bar.style.width = percent + '%';
  }

  function drawEvalGraph(canvasId, evalHistory){
    const canvas = _el(canvasId);
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = width;
    canvas.height = height;
    ctx.clearRect(0,0,width,height);
    const midY = height / 2;
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(width, midY);
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 1;
    ctx.stroke();
    if(!evalHistory || !evalHistory.length) return;
    const length = Math.max(20, evalHistory.length);
    const step = width / length;
    ctx.beginPath();
    ctx.moveTo(0, midY);
    evalHistory.forEach((cp, index) => {
      const clamped = Math.max(-10, Math.min(10, cp));
      const offset = (clamped / 10) * (height / 2);
      ctx.lineTo(index * step + step / 2, midY - offset);
    });
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  global.BoardRenderer = {
    createGrid,
    renderBoard,
    drawArrows,
    highlightLastMove,
    getAttacks,
    buildAttackMaps,
    computeKeySquares,
    renderKeySquares,
    findHangingPieces,
    renderHanging,
    drawPieceVisionRays,
    setEvalBar,
    drawEvalGraph,
  };

  global.createGrid = createGrid;
  global.renderBoard = renderBoard;
  global.drawArrows = drawArrows;
  global.highlightLastMove = highlightLastMove;
  global.getAttacks = getAttacks;
  global.buildAttackMaps = buildAttackMaps;
  global.computeKeySquares = computeKeySquares;
  global.renderKeySquares = renderKeySquares;
  global.findHangingPieces = findHangingPieces;
  global.renderHanging = renderHanging;
  global.setEvalBar = setEvalBar;
})(window);

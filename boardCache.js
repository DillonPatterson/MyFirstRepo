const __BOARD_DOM_CACHE = new Map();

function getBoardCache(boardId){
  return __BOARD_DOM_CACHE.get(boardId) || null;
}

function cacheBoardGrid(boardId, squaresByName, squares){
  __BOARD_DOM_CACHE.set(boardId, { squaresByName, squares });
}

function forEachBoardSquare(boardId, fn){
  const cache = getBoardCache(boardId);
  if(cache){
    cache.squares.forEach(fn);
    return;
  }
  document.querySelectorAll('#'+boardId+' .sq').forEach(fn);
}

function getBoardSquare(boardId, square){
  const cache = getBoardCache(boardId);
  if(cache) return cache.squaresByName[square] || null;
  return document.getElementById(boardId+'-sq-'+square);
}

function clearBoardSquareClasses(boardId, classNames){
  const classes = Array.isArray(classNames) ? classNames : [classNames];
  forEachBoardSquare(boardId, sq => sq.classList.remove(...classes));
}

function clearBoardOverlays(boardId, overlayClass){
  forEachBoardSquare(boardId, sq => {
    sq.querySelectorAll('.'+overlayClass).forEach(node => node.remove());
  });
}

window.getBoardCache = getBoardCache;
window.cacheBoardGrid = cacheBoardGrid;
window.forEachBoardSquare = forEachBoardSquare;
window.getBoardSquare = getBoardSquare;
window.clearBoardSquareClasses = clearBoardSquareClasses;
window.clearBoardOverlays = clearBoardOverlays;

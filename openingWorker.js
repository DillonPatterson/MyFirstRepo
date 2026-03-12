importScripts('https://cdnjs.cloudflare.com/ajax/libs/chess.js/0.10.3/chess.min.js');

const TAG_PRIORITY = ['theory', 'odd', 'plan', 'rule', 'trap', 'core'];
const WEIGHT_KEYWORDS = {
  high: ['mainline', 'main', 'classical', 'orthodox', 'core', 'standard', 'accepted'],
  low: ['gambit', 'chaos', 'trap', 'sacrifice', 'attack', 'declined', 'delayed', 'counter', 'aggressive', 'sharp'],
};

function normalizeFen(fen) {
  if (!fen || typeof fen !== 'string') return '';
  return fen.split(' ').slice(0, 4).join(' ');
}

function lineWeight(lineTitle) {
  const title = String(lineTitle || '').toLowerCase();
  if (WEIGHT_KEYWORDS.high.some(keyword => title.includes(keyword))) return 1.0;
  if (WEIGHT_KEYWORDS.low.some(keyword => title.includes(keyword))) return 0.6;
  return 0.8;
}

function upsertNode(index, stats, nfen) {
  if (!index.has(nfen)) {
    index.set(nfen, {
      fen: nfen,
      moves: [],
      annotations: [],
      systemIds: new Set(),
    });
    stats.nodesCreated++;
  } else {
    stats.transpositionsHit++;
  }
  return index.get(nfen);
}

function mergeMove(node, move) {
  const existing = node.moves.find(entry => entry.san === move.san);
  if (existing) {
    existing.sources.push(move.source);
    existing.weight = Math.max(existing.weight, move.weight);
    return;
  }
  node.moves.push({
    san: move.san,
    toFen: move.toFen,
    weight: move.weight,
    sources: [move.source],
  });
}

function mergeAnnotation(node, ann) {
  const existing = node.annotations.find(entry => entry.note === ann.note);
  if (existing) {
    existing.sources.push(ann.source);
    return;
  }
  node.annotations.push({
    note: ann.note,
    tag: ann.tag,
    arrows: ann.arrows,
    sources: [ann.source],
    lineTitle: ann.lineTitle,
  });
}

function sortAnnotations(nodes) {
  nodes.forEach(node => {
    node.annotations.sort((a, b) => TAG_PRIORITY.indexOf(b.tag) - TAG_PRIORITY.indexOf(a.tag));
  });
}

function buildAssets(db) {
  const index = new Map();
  const stats = {
    systemsProcessed: 0,
    linesProcessed: 0,
    stepsProcessed: 0,
    nodesCreated: 0,
    transpositionsHit: 0,
    errors: [],
  };
  const systemFenIndex = {};
  const systemRootMoves = {};

  for (const systemId of Object.keys(db || {})) {
    const system = db[systemId];
    if (!system || !Array.isArray(system.lines) || !system.lines.length) continue;
    stats.systemsProcessed++;
    const fenLookup = systemFenIndex[systemId] = {};
    const roots = new Set();

    for (let lineIdx = 0; lineIdx < system.lines.length; lineIdx++) {
      const line = system.lines[lineIdx];
      if (!line || !Array.isArray(line.m) || !line.m.length) continue;
      stats.linesProcessed++;

      const weight = lineWeight(line.title);
      const chess = new Chess();
      const startStep = line.m[0];
      if (startStep && startStep[0] === 'Start') {
        const rootFen = normalizeFen(chess.fen());
        const rootNode = upsertNode(index, stats, rootFen);
        rootNode.systemIds.add(systemId);
        if (startStep[1]) {
          mergeAnnotation(rootNode, {
            note: startStep[1],
            tag: startStep[2] || 'theory',
            arrows: startStep[3] || [],
            source: { systemId, lineIndex: lineIdx, stepIndex: 0 },
            lineTitle: line.title,
          });
        }
      }

      for (let stepIdx = 1; stepIdx < line.m.length; stepIdx++) {
        const step = line.m[stepIdx];
        if (!step || !step[0]) continue;

        const san = step[0];
        const note = step[1] || '';
        const tag = step[2] || 'theory';
        const arrows = step[3] || [];
        const parentFen = normalizeFen(chess.fen());

        let result;
        try {
          result = chess.move(san, { sloppy: true });
        } catch (err) {
          stats.errors.push({
            systemId,
            lineIdx,
            stepIdx,
            san,
            error: err && err.message ? err.message : String(err),
          });
          break;
        }
        if (!result) {
          stats.errors.push({
            systemId,
            lineIdx,
            stepIdx,
            san,
            error: 'chess.js rejected move "' + san + '"',
          });
          break;
        }

        stats.stepsProcessed++;
        const childFen = normalizeFen(chess.fen());
        const parentNode = upsertNode(index, stats, parentFen);
        const childNode = upsertNode(index, stats, childFen);
        parentNode.systemIds.add(systemId);
        childNode.systemIds.add(systemId);
        mergeMove(parentNode, {
          san,
          toFen: childFen,
          weight,
          source: { systemId, lineIndex: lineIdx, stepIndex: stepIdx },
        });
        if (note) {
          mergeAnnotation(childNode, {
            note,
            tag,
            arrows,
            source: { systemId, lineIndex: lineIdx, stepIndex: stepIdx },
            lineTitle: line.title,
          });
        }

        if (stepIdx === 1) roots.add(String(san).replace(/[+#]/g, ''));
        if (!fenLookup[childFen]) fenLookup[childFen] = [];
        fenLookup[childFen].push({ lineIndex: lineIdx, step: stepIdx });
      }
    }

    systemRootMoves[systemId] = [...roots];
  }

  const nodes = [...index.values()].map(node => ({
    fen: node.fen,
    moves: node.moves,
    annotations: node.annotations,
    systemIds: [...node.systemIds],
  }));
  sortAnnotations(nodes);

  return {
    graph: { nodes, stats },
    lookup: { systemFenIndex, systemRootMoves },
  };
}

self.onmessage = event => {
  try {
    const db = event.data && event.data.db ? event.data.db : null;
    if (!db) throw new Error('Missing DB payload.');
    const assets = buildAssets(db);
    self.postMessage({ ok: true, assets });
  } catch (err) {
    self.postMessage({
      ok: false,
      error: err && err.message ? err.message : String(err),
    });
  }
};

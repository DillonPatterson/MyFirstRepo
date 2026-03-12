function appendLegacyScript(src){
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

async function loadJson(url){
  const res = await fetch(url, { cache: 'force-cache' });
  if(!res.ok) throw new Error('Failed to load '+url+' ('+res.status+')');
  return res.json();
}

async function loadAppData(){
  try{
    const [db, sections, encyclopedia] = await Promise.all([
      loadJson('data/database.json'),
      loadJson('data/sections.json'),
      loadJson('data/encyclopedia.json'),
    ]);
    globalThis.DB = db;
    globalThis.TACTICS_DB = sections.TACTICS_DB || {};
    globalThis.MIDDLEGAME_DB = sections.MIDDLEGAME_DB || {};
    globalThis.ENDGAME_DB = sections.ENDGAME_DB || {};
    globalThis.PRINCIPLES_DB = encyclopedia.PRINCIPLES_DB || {};
    return;
  }catch(err){
    console.warn('JSON data load failed, falling back to legacy script assets.', err);
  }

  await appendLegacyScript('database.js');
  await appendLegacyScript('sections_db.js');
  await appendLegacyScript('encyclopedia_db.js');
}

async function loadOpeningRuntimeBundle(baseDir){
  const [manifest, systems, studyLines, graph, lookups, buildReport] = await Promise.all([
    loadJson(baseDir + '/manifest.json'),
    loadJson(baseDir + '/systems.json'),
    loadJson(baseDir + '/study_lines.json'),
    loadJson(baseDir + '/graph.json'),
    loadJson(baseDir + '/lookups.json'),
    loadJson(baseDir + '/build_report.json'),
  ]);
  return { manifest, systems, studyLines, graph, lookups, buildReport };
}

window.appendLegacyScript = appendLegacyScript;
window.loadJson = loadJson;
window.loadAppData = loadAppData;
window.loadOpeningRuntimeBundle = loadOpeningRuntimeBundle;

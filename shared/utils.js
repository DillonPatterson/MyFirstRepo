(function(global){
  const DomUtils = {
    byId(id){ return document.getElementById(id); },
    setText(id, text){
      const el = document.getElementById(id);
      if(el) el.innerText = text;
    },
    setHTML(id, html){
      const el = document.getElementById(id);
      if(el) el.innerHTML = html;
    },
    show(id, display){
      const el = document.getElementById(id);
      if(el) el.style.display = display || 'block';
    },
    hide(id){
      const el = document.getElementById(id);
      if(el) el.style.display = 'none';
    },
    setColor(id, color){
      const el = document.getElementById(id);
      if(el) el.style.color = color;
    },
  };

  function pickRandom(items){
    if(!items || !items.length) return null;
    return items[Math.floor(Math.random() * items.length)];
  }

  global.DomUtils = DomUtils;
  global.SharedUtils = { Dom: DomUtils, pickRandom };
  global._el = DomUtils.byId;
  global._setText = DomUtils.setText;
  global._setHTML = DomUtils.setHTML;
  global._show = DomUtils.show;
  global._hide = DomUtils.hide;
  global._setColor = DomUtils.setColor;
})(window);

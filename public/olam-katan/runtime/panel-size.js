const panel = document.getElementById('inspector-panel');
const compact = matchMedia('(max-width:900px) and (orientation:portrait)');
const grip = document.createElement('div');
grip.className = 'sheet-edge';
grip.setAttribute('role','separator');
grip.setAttribute('aria-label','Resize Insights');
grip.tabIndex = 0;
document.body.append(grip);
function syncEdge(){
  const box = panel.getBoundingClientRect();
  grip.hidden = !box.width || panel.classList.contains('collapsed');
  grip.setAttribute('aria-orientation', compact.matches ? 'horizontal' : 'vertical');
  grip.style.left = (compact.matches ? box.left + box.width/2 - 30 : box.left-7)+'px';
  grip.style.top = (compact.matches ? box.top-7 : box.top+box.height/2-30)+'px';
  grip.setAttribute('aria-valuenow',Math.round(compact.matches ? box.height : box.width));
}
function resize(amount){
  panel.style[compact.matches?'height':'width'] = Math.max(0,amount)+'px';
}
grip.onpointerdown = e => {
  const start = compact.matches ? e.clientY+panel.offsetHeight : e.clientX+panel.offsetWidth;
  grip.setPointerCapture(e.pointerId);
  grip.onpointermove = event => resize(start-(compact.matches ? event.clientY : event.clientX));
};
grip.onlostpointercapture = () => {grip.onpointermove=null};
grip.onkeydown = e => {
  const keys = compact.matches ? ['ArrowUp','ArrowDown'] : ['ArrowLeft','ArrowRight'];
  if (!keys.includes(e.key)) return;
  e.preventDefault();
  resize((compact.matches ? panel.offsetHeight : panel.offsetWidth)+(e.key===keys[0]?20:-20));
};
compact.onchange = () => {panel.style.width='';panel.style.height='';syncEdge()};
new ResizeObserver(syncEdge).observe(panel);
new MutationObserver(syncEdge).observe(panel,{attributeFilter:['class']});
window.addEventListener('resize',syncEdge);
panel.addEventListener('transitionend',syncEdge);
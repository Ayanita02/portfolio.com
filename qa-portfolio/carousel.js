document.querySelectorAll(".mini-cup").forEach(el=>el.src=document.querySelector(".coffee-cup").src);
(() => {
  const rail = $(".tool-window"), row = $(".tool-row"), tools = $(".tools-set");
  const copy = tools.cloneNode(true);
  copy.setAttribute("aria-hidden","true");
  Array.from(copy.children).forEach((button,i) => {
    button.tabIndex = -1;
    button.addEventListener("click", () => tools.children[i].click());
  });
  row.append(copy);
  let move, length, duration, visible = true, touch, hover = false, timer;
  const modulo = (x,n) => ((x % n) + n) % n;
  function sync() {
    if (!move) return;
    if (touch || hover || document.hidden || dialog.open || !visible || rail.querySelector(':focus-visible')) move.pause();
    else if (move.playState !== 'running') move.play();
  }
  function layout() {
    const phase = move ? modulo(move.currentTime, duration) / duration : 0;
    move?.cancel();
    move = null;
    if (reduce.matches) return;
    length = parseFloat(getComputedStyle(tools).width);
    if (!length) return;
    duration = length / (rail.clientWidth < 530 ? 32 : 40) * 1000;
    move = row.animate([{transform:'translateX(0)'},{transform:'translateX(-50%)'}],
      {duration,iterations:Infinity,easing:'linear'});
    move.currentTime = phase * duration;
    sync();
  }
  rail.addEventListener("focusin", (e) => {
    if (!move || !e.target.matches(":focus-visible")) return;
    sync();
    const b=e.target.getBoundingClientRect(), r=rail.getBoundingClientRect();
    if (b.x < r.x + 20 || b.right > r.right - 20) {
      const offset = b.x - row.getBoundingClientRect().x;
      move.currentTime = modulo(offset - (r.width - b.width)/2,length) / length * duration;
      if (offset < (r.width-b.width)/2) move.currentTime = 0;
    }
  });
  rail.addEventListener("focusout",()=>queueMicrotask(sync));
  rail.addEventListener("pointerenter", e=>{if(e.pointerType === 'mouse'){hover=true; sync();}});
  rail.addEventListener("pointerleave", ()=>{hover=false;sync();});
  rail.addEventListener("touchstart", e=>{
    if (!move) return;
    clearTimeout(timer);
    touch = {x:e.touches[0].clientX, y:e.touches[0].clientY, t:move.currentTime};
    sync();
  }, {passive:true});
  rail.addEventListener("touchmove", e=>{
    if (!move || !touch) return;
    const dx=touch.x-e.touches[0].clientX;
    if (Math.abs(dx)>Math.abs(touch.y-e.touches[0].clientY))
      move.currentTime=modulo(touch.t + dx * duration/length,duration);
  },{passive:true});
  function release() { touch=null;timer=setTimeout(sync,550); }
  rail.addEventListener('touchend',release,{passive:true});
  rail.addEventListener('touchcancel',release,{passive:true});
  dialog.addEventListener('close',()=>requestAnimationFrame(sync));
  document.addEventListener('visibilitychange',sync);
  new MutationObserver(sync).observe(dialog,{attributes:true,attributeFilter:['open']});
  if ('IntersectionObserver' in window)
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(rail);
  reduce.addEventListener('change',layout);
  new ResizeObserver(layout).observe(tools);
  layout();
})();

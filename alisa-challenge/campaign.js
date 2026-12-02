(() => {
  'use strict';
  const page = document.querySelector('.r52-promo');
  if (!page) return;
  document.documentElement.classList.remove('no-js');
  const one = (selector, root = page) => root.querySelector(selector);
  const all = (selector, root = page) => Array.from(root.querySelectorAll(selector));

  const menuButton = one('.menu-switch');
  const mobileMenu = one('#mobile-nav');
  menuButton.hidden = false;
  function showMenu(isOpen) {
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
    mobileMenu.hidden = !isOpen;
  }
  menuButton.addEventListener('click', () => showMenu(mobileMenu.hidden));
  mobileMenu.addEventListener('click', event => { if (event.target.closest('a')) showMenu(false); });
  document.addEventListener('pointerdown', event => {
    if (!mobileMenu.hidden && !event.target.closest('.masthead')) showMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !mobileMenu.hidden) { showMenu(false); menuButton.focus(); }
  });
  window.matchMedia('(max-width:780px)').addEventListener('change', () => showMenu(false));

  const tabList = one('.example-picker');
  const tabs = all('[data-tab]', tabList);
  const panels = all('[data-case]');
  tabList.setAttribute('role','tablist');
  tabs.forEach(tab => {
    tab.setAttribute('role','tab');
    tab.id = 'tab-' + tab.dataset.tab;
    tab.setAttribute('aria-controls',tab.hash.slice(1));
  });
  panels.forEach(panel => {
    panel.setAttribute('role','tabpanel');
    panel.setAttribute('aria-labelledby','tab-' + panel.dataset.case);
  });
  function selectExample(key, animate = true) {
    if (!tabs.some(tab => tab.dataset.tab === key)) return;
    tabs.forEach(tab => {
      const current = tab.dataset.tab === key;
      tab.setAttribute('aria-selected', String(current));
      tab.tabIndex = current ? 0 : -1;
    });
    panels.forEach(panel => {
      const selected = panel.dataset.case === key;
      panel.hidden = !selected;
      panel.dataset.enter = String(selected && animate);
    });
  }
  function selectHash() {
    const target = panels.find(p => '#' + p.id === location.hash);
    if (target) selectExample(target.dataset.case, false);
    return Boolean(target);
  }
  if (!selectHash()) selectExample('sales', false);
  window.addEventListener('hashchange',selectHash);
  tabs.forEach((tab, index) => {
    tab.addEventListener('click',event => {event.preventDefault();selectExample(tab.dataset.tab);});
    tab.addEventListener('keydown',event => {
      let next;
      switch(event.key) {
        case 'ArrowLeft': next = (index - 1 + tabs.length) % tabs.length; break;
        case 'ArrowRight': next = (index + 1) % tabs.length; break;
        case 'Home': next = 0; break;
        case 'End': next = tabs.length - 1; break;
        case ' ': next = index; break;
        default: return;
      }
      event.preventDefault();
      selectExample(tabs[next].dataset.tab);
      tabs[next].focus();
    });
  });

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(text); return true; } catch {}
    }
    const field = document.createElement('textarea');
    field.value = text;
    field.readOnly = true;
    Object.assign(field.style, {position:'fixed',left:'0',top:'0',opacity:'0',fontSize:'16px'});
    const previous = document.activeElement;
    document.body.append(field);
    field.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch {}
    field.remove();
    previous?.focus({preventScroll:true});
    return copied;
  }
  const status = one('#copy-status');
  all('.copy-prompt').forEach(button => {
    button.hidden = false;
    let timer;
    button.addEventListener('click', async () => {
      const quote = one('blockquote', button.parentElement);
      const copied = await copyText(quote.textContent.trim());
      clearTimeout(timer);
      const label = one('span',button);
      label.textContent = copied ? 'Запрос скопирован' : 'Текст выделен';
      if (!copied) {
        const range = document.createRange();
        range.selectNodeContents(quote);
        const selection = window.getSelection();
        selection?.removeAllRanges(); selection?.addRange(range);
      }
      status.textContent = copied ? 'Запрос скопирован в буфер обмена.' : 'Текст запроса выделен. Используйте команду копирования.';
      timer = setTimeout(() => { label.textContent='Скопировать запрос';status.textContent=''; }, 2600);
    });
  });

  const dialog = one('#promo-film');
  const player = one('video',dialog);
  const filmTitle = one('#film-title');
  const filmDescription = one('#film-description');
  const closeFilm = one('.film-close',dialog);
  const fallback = one('.film-fallback',dialog);
  const filmData = {
    challenge: { title:'Пять рабочих дней с Алисой', poster:'assets/challenge-film-poster.webp',
      description:'Яндекс и R52.RU предлагают поручить Алисе одну рабочую задачу и показать результат. Приз — наушники Яндекс Дропс с Алисой AI. Итоги 24 декабря.' },
    product: { title:'Яндекс Дропс в движении', poster:'assets/drops-motion-poster.webp',
      description:'Предметный ролик Яндекса. Наушники поворачиваются крупным планом, поднимаются над раскрытым зарядным кейсом, затем кейс закрывается.' }
  };
  let movieOpener = null;
  if (typeof dialog.showModal === 'function') {
    all('[data-film]').forEach(link => link.addEventListener('click',event => {
      if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button!==0) return;
      event.preventDefault();
      const key = link.dataset.film;
      const data = filmData[key];
      const src = key === 'product' && window.matchMedia('(max-width:720px)').matches ? 'assets/drops-motion-mobile.mp4' : link.getAttribute('href');
      movieOpener = link;
      filmTitle.textContent = data.title;
      filmDescription.textContent = data.description;
      player.setAttribute('aria-label',data.title);
      player.poster = data.poster;
      player.src = src;
      one('a',fallback).href = src;
      fallback.hidden = true;
      showMenu(false);
      if(!dialog.open) dialog.showModal();
      document.documentElement.classList.add('film-open');
      page.dispatchEvent(new Event('filmstate'));
      closeFilm.focus({preventScroll:true});
      const play = player.play();
      if(play) play.catch(() => { if (dialog.open && player.error) fallback.hidden=false; });
    }));
    function stopMovie() {
      if (!movieOpener) return;
      const opener = movieOpener;
      movieOpener = null;
      player.pause();
      player.removeAttribute('src');
      player.load();
      document.documentElement.classList.remove('film-open');
      page.dispatchEvent(new Event('filmstate'));
      opener.focus({preventScroll:true});
    }
    function dismissMovie() {
      if (!dialog.open) return;
      player.pause();
      dialog.close();
      stopMovie();
    }
    closeFilm.addEventListener('click', dismissMovie);
    dialog.addEventListener('cancel', event => { event.preventDefault(); dismissMovie(); });
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dismissMovie();
    });
    dialog.addEventListener('close', () => { if (!dialog.open) stopMovie(); });
    player.addEventListener('error',() => {if(dialog.open && player.getAttribute('src')) fallback.hidden=false;});
  }

  const art = one('#sound-stage');
  const canvas = one('.signal', art);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const motionButton = one('.motion-switch');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover:hover) and (pointer:fine)');
  let paused = false, inView = true, frame = 0, last = 0, phase = 0, width = 0, height = 0;
  let gradients = [];
  const palette = [
    ['rgba(96,61,163,0)','rgba(131,81,233,.8)','rgba(215,165,255,1)','rgba(147,114,253,.98)','rgba(207,122,244,.85)','rgba(133,77,215,0)'],
    ['rgba(98,69,176,0)','rgba(108,105,242,.85)','rgba(185,166,255,1)','rgba(128,142,255,.92)','rgba(196,128,255,.86)','rgba(151,96,226,0)'],
    ['rgba(109,68,158,0)','rgba(159,83,215,.88)','rgba(230,161,250,1)','rgba(191,127,255,.94)','rgba(224,150,246,.85)','rgba(151,96,226,0)']
  ];
  function ribbon(strand,amount,time,secondary) {
    const u = amount > 1 ? strand/(amount-1) : .5;
    const s = 2*u-1;
    const detail = width < 730 ? 78 : 110;
    ctx.beginPath();
    for(let i=0;i<=detail;i++){
      const t = i/detail;
      const angle = 7.3*t + .16*time - .53;
      const twist = 7.5*t + .12*time - 1.14;
      let y = .692 - .235*t + .117*Math.sin(angle) + .027*Math.cos(13.1*t - .10*time);
      y += s*(.113*Math.sin(twist)+.016) + (1-s*s)*.068*Math.cos(6.7*t+.40+.13*time);
      y += .012*s*s*Math.sin(13*t+.12*time);
      if(secondary) y += .085 + .031*Math.sin(9*t+.9-.17*time) - s*.025;
      const x = t + .022*s*Math.cos(6.2*t+.10*time);
      if(i===0)ctx.moveTo(x*width,y*height);else ctx.lineTo(x*width,y*height);
    }
    ctx.stroke();
  }
  function paint(time){
    if(!width || !height) return;
    ctx.clearRect(0,0,width,height);
    ctx.lineJoin='round';ctx.lineCap='round';
    const strands = width < 740 ? 40 : 57;
    ctx.strokeStyle = gradients[1];
    ctx.lineWidth = .68;
    ctx.globalAlpha = .18;
    for(let n=0;n<16;n++) ribbon(n,16,time,true);
    for(let n=0;n<strands;n++){
      const u=n/(strands-1);
      const edge=Math.abs(2*u-1);
      ctx.strokeStyle = gradients[u<.38?1:u>.7?2:0];
      ctx.globalAlpha = .27 + edge*.30 + (n%9===0?.12:0);
      ctx.lineWidth = n===0||n===strands-1?1.5:.85;
      ribbon(n,strands,time,false);
    }
    ctx.globalAlpha=1;
  }
  function resize(){
    const rect=canvas.getBoundingClientRect();
    width=Math.round(rect.width);height=Math.round(rect.height);
    if(!width || !height) return;
    const dpr=Math.min(window.devicePixelRatio || 1,1.45);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
    gradients=palette.map(colors=>{
      const g=ctx.createLinearGradient(0,0,width,0);
      [0,.16,.41,.62,.84,1].forEach((stop,i)=>g.addColorStop(stop,colors[i]));
      return g;
    });
    paint(phase);
  }
  function active(){return inView && !document.hidden && !dialog.open && !reduce.matches && !paused;}
  function tick(now){
    if(!active()){frame=0;last=0;return;}
    if(!last || now-last>=1000/25){
      if(last) phase+=Math.min(.075,(now-last)/1000);
      paint(phase);last=now;
    }
    frame=requestAnimationFrame(tick);
  }
  function updateMotion(){
    page.classList.toggle('motion-off',paused || reduce.matches || !inView || document.hidden || dialog.open);
    motionButton.hidden=reduce.matches;
    motionButton.setAttribute('aria-pressed',String(paused));
    const label=paused?'Включить анимацию':'Остановить анимацию';
    motionButton.setAttribute('aria-label',label);motionButton.title=label;
    if(active()){
      if(!frame){last=0;frame=requestAnimationFrame(tick);}
    }else if(frame){cancelAnimationFrame(frame);frame=0;last=0;}
  }
  motionButton.addEventListener('click',()=>{paused=!paused;updateMotion();});
  reduce.addEventListener('change',updateMotion);
  page.addEventListener('filmstate',updateMotion);
  document.addEventListener('visibilitychange',updateMotion);
  if('IntersectionObserver' in window) new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;updateMotion();},{rootMargin:'60px'}).observe(art);
  if('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);else window.addEventListener('resize',resize,{passive:true});
  art.addEventListener('pointermove',event=>{
    if(!active() || !finePointer.matches)return;
    const bounds=art.getBoundingClientRect(),x=(event.clientX-bounds.left)/bounds.width-.5,y=(event.clientY-bounds.top)/bounds.height-.5;
    art.style.setProperty('--px',String(12*x)+'px');art.style.setProperty('--py',String(9*y)+'px');art.style.setProperty('--pr',String(2.4*x)+'deg');
  },{passive:true});
  art.addEventListener('pointerleave',()=>{art.style.removeProperty('--px');art.style.removeProperty('--py');art.style.removeProperty('--pr');});
  resize();updateMotion();
})();

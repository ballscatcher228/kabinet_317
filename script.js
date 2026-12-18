(() => {
  'use strict';
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#nav');
  function closeMenu() {
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-label', 'Открыть меню');
    menu.querySelector('i').className = 'iconoir-menu';
  }
  menu.addEventListener('click', () => {
    if (nav.classList.contains('open')) { closeMenu(); return; }
    nav.classList.add('open');
    menu.setAttribute('aria-expanded', 'true');
    menu.setAttribute('aria-label', 'Закрыть меню');
    menu.querySelector('i').className = 'iconoir-xmark';
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menu.focus(); } });
  const works = [...document.querySelectorAll('.work')];
  const filters = [...document.querySelectorAll('[data-filter]')];
  const dialog = document.querySelector('.lightbox');
  let current = 0;
  let active = works;
  let lenis = null;
  const refresh = () => window.ScrollTrigger?.refresh();
  filters.forEach(btn => btn.addEventListener('click', () => {
    filters.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    active = works.filter(w => {
      const show = btn.dataset.filter === 'all' || w.dataset.category.split(' ').includes(btn.dataset.filter);
      w.hidden = !show;
      if (show && window.gsap) window.gsap.set(w, {clearProps:'opacity,visibility,transform'});
      return show;
    });
    refresh();
  }));
  const renderPhoto = () => {
    const work = active[current], img = work.querySelector('img');
    const full = dialog.querySelector('img');
    full.src = img.getAttribute('src'); full.alt = img.alt;
    dialog.querySelector('figcaption').textContent = work.querySelector('figcaption').textContent;
  };
  const move = delta => { current = (current + delta + active.length) % active.length; renderPhoto(); };
  works.forEach(w => w.querySelector('button').addEventListener('click', () => {
    current = active.indexOf(w);
    if (current < 0) return;
    renderPhoto(); dialog.showModal(); lenis?.stop();
  }));
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.prev').addEventListener('click', () => move(-1));
  dialog.querySelector('.next').addEventListener('click', () => move(1));
  dialog.addEventListener('click', e => { if (e.target === dialog) {const r=dialog.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dialog.close();} });
  dialog.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') {e.preventDefault(); move(-1);} if (e.key === 'ArrowRight') {e.preventDefault(); move(1);} });
  dialog.addEventListener('close', () => lenis?.start());
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.hero-copy > *',{opacity:0,y:15,duration:.65,stagger:.07,ease:'power2.out',clearProps:'opacity,transform'});
      gsap.from('.hero-main,.hero-detail',{opacity:0,y:20,duration:.85,stagger:.12,ease:'power2.out',clearProps:'opacity,transform'});
      document.querySelectorAll('.section-heading,.service,.gallery-heading,.contact-title,.contact-details').forEach(el => {
        gsap.from(el,{opacity:0,y:18,duration:.58,ease:'power2.out',scrollTrigger:{trigger:el,start:'top 94%',once:true},clearProps:'opacity,transform'});
      });
    });
  }
  let tick = null;
  function syncScroll(){
    if (lenis) { if (tick && window.gsap) gsap.ticker.remove(tick); lenis.destroy(); lenis=null;tick=null; }
    if (!motion.matches && matchMedia('(pointer:fine)').matches && window.Lenis && window.gsap) {
      lenis = new Lenis({duration:1.05,anchors:true,smoothWheel:true});
      if (window.ScrollTrigger) lenis.on('scroll',ScrollTrigger.update);
      tick = time => lenis?.raf(time*1000);
      gsap.ticker.add(tick);
    }
  }
  syncScroll(); motion.addEventListener('change',syncScroll);
})();

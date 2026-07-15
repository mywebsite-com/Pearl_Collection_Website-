/* ==========================================================================
   PEARL COLLECTION — Site Script
   Loader, nav, hero particles/parallax, reveal-on-scroll, product filtering,
   wishlist/compare, quick view, reviews marquee, feedback form, popups.
   ========================================================================== */
(function(){
  "use strict";

  /* ---------------- Product data (built from real project assets) ---------------- */
  const PRODUCTS = [
    { id:'bag-1',  cat:'bags',    name:'Signature Tote',        img:'assets/bags/bag-1.jpg',  desc:'A structured silhouette in supple leather, finished with our signature gold hardware. Built for every day, elevated for every room you walk into.' },
    { id:'bag-2',  cat:'bags',    name:'Heritage Satchel',      img:'assets/bags/bag-2.jpg',  desc:'Clean lines and a compact frame make this satchel a study in restraint — the kind of piece that ages beautifully.' },
    { id:'bag-3',  cat:'bags',    name:'Atelier Shoulder Bag',  img:'assets/bags/bag-3.jpg',  desc:'Soft-structured and hand-finished, designed to move easily from desk to dinner.' },
    { id:'bag-4',  cat:'bags',    name:'Maison Crossbody',      img:'assets/bags/bag-4.jpg',  desc:'A compact companion piece with an adjustable strap and a quietly confident finish.' },
    { id:'watch-1',cat:'watches', name:'Aurelia Chronograph',   img:'assets/watches/watch-1.jpg', desc:'Precision movement housed in a polished case — a watch built to be noticed without saying a word.' },
    { id:'watch-2',cat:'watches', name:'Noir Reserve',          img:'assets/watches/watch-2.jpg', desc:'A darker face and a slimmer profile for those who prefer their statement understated.' },
    { id:'watch-3',cat:'watches', name:'Lumière Classic',       img:'assets/watches/watch-3.jpg', desc:'Timeless proportions with a sunburst dial that catches the light from every angle.' },
    { id:'watch-4',cat:'watches', name:'Regent Automatic',      img:'assets/watches/watch-4.jpg', desc:'An automatic movement in a case designed to be handed down, not just worn.' },
    { id:'jewel-1',cat:'jewelry', name:'Pearl Drop Earrings',   img:'assets/jewelry/jewel-1.jpg', desc:'Freshwater pearls set in a gold-finished frame — quiet luxury for daily wear.' },
    { id:'jewel-2',cat:'jewelry', name:'Champagne Bracelet',    img:'assets/jewelry/jewel-2.jpg', desc:'Delicate linking with a warm champagne-gold finish that layers beautifully.' },
    { id:'jewel-3',cat:'jewelry', name:'Aurora Pendant',        img:'assets/jewelry/jewel-3.jpg', desc:'A single stone suspended on a fine chain — the kind of piece you never take off.' },
    { id:'jewel-4',cat:'jewelry', name:'Estate Ring',           img:'assets/jewelry/jewel-4.jpg', desc:'Vintage-inspired detailing with a modern, comfortable band.' },
    { id:'shoe-1', cat:'shoes',   name:'Grand Oxford',          img:'assets/shoes/shoe-1.jpg', desc:'Hand-lasted leather with a low block heel — polished enough for evening, sturdy enough for the walk there.' },
    { id:'shoe-2', cat:'shoes',   name:'Riviera Loafer',        img:'assets/shoes/shoe-2.jpg', desc:'A relaxed silhouette in soft leather, built for warm-weather elegance.' },
    { id:'shoe-3', cat:'shoes',   name:'Noir Heel',             img:'assets/shoes/shoe-3.jpg', desc:'A sculpted heel and a minimal upper — designed to do the talking on its own.' },
    { id:'shoe-4', cat:'shoes',   name:'Marchesa Sandal',       img:'assets/shoes/shoe-4.jpg', desc:'Fine straps and a delicate buckle for an evening silhouette that still feels wearable.' },
    { id:'belt-1', cat:'belts',   name:'Monogram Belt',         img:'assets/belts/belt-1.jpg', desc:'Full-grain leather finished with a polished gold-tone buckle.' },
    { id:'belt-2', cat:'belts',   name:'Reversible Classic',    img:'assets/belts/belt-2.jpg', desc:'Two finishes in one belt — black on one side, cognac on the other.' },
    { id:'belt-3', cat:'belts',   name:'Estate Buckle Belt',    img:'assets/belts/belt-3.jpg', desc:'An heirloom-style buckle on a slim leather strap.' },
    { id:'belt-4', cat:'belts',   name:'Signature Weave',       img:'assets/belts/belt-4.jpg', desc:'Woven leather detailing for texture that photographs as well as it wears.' },
  ];

  const CATS = [
    { key:'bags', label:'Designer Bags' },
    { key:'watches', label:'Watches' },
    { key:'jewelry', label:'Jewelry' },
    { key:'shoes', label:'Shoes' },
    { key:'belts', label:'Belts' },
  ];

  const state = {
    wishlist: new Set(JSON.parse(localStorage_safe_get('pc_wishlist','[]'))),
    compare: new Set(JSON.parse(localStorage_safe_get('pc_compare','[]'))),
  };

  // Artifact-safe storage shim: this static site targets real browsers (not the
  // Claude artifact sandbox), so localStorage is used normally here.
  function localStorage_safe_get(key, fallback){
    try{ return localStorage.getItem(key) || fallback; }catch(e){ return fallback; }
  }
  function persist(){
    try{
      localStorage.setItem('pc_wishlist', JSON.stringify([...state.wishlist]));
      localStorage.setItem('pc_compare', JSON.stringify([...state.compare]));
    }catch(e){}
  }

  const $  = (sel, ctx=document) => ctx.querySelector(sel);
  const $$ = (sel, ctx=document) => [...ctx.querySelectorAll(sel)];

  /* ---------------- Loader ---------------- */
  window.addEventListener('load', () => {
    setTimeout(()=> $('#loader').classList.add('done'), 900);
  });

  /* ---------------- Header scroll state + progress bar ---------------- */
  const header = $('header');
  const progressBar = $('#scroll-progress');
  const backToTop = $('#back-to-top');

  function onScroll(){
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 60);
    const h = document.documentElement;
    const pct = (y / (h.scrollHeight - h.clientHeight)) * 100;
    progressBar.style.width = pct + '%';
    backToTop.classList.toggle('show', y > 700);
  }
  document.addEventListener('scroll', onScroll, { passive:true });
  onScroll();

  backToTop.addEventListener('click', ()=> window.scrollTo({ top:0, behavior:'smooth' }));

  /* ---------------- Mobile nav ---------------- */
  const burger = $('#burger');
  const mobileNav = $('#mobile-nav');
  burger.addEventListener('click', ()=>{
    burger.classList.toggle('open');
    mobileNav.classList.toggle('show');
  });
  $$('#mobile-nav a').forEach(a => a.addEventListener('click', ()=>{
    burger.classList.remove('open'); mobileNav.classList.remove('show');
  }));

  /* ---------------- Reveal on scroll (AOS-style, no dependency) ---------------- */
  const revealItems = $$('[data-reveal]');
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(en=>{
      if(en.isIntersecting){
        const delay = en.target.dataset.delay || 0;
        setTimeout(()=> en.target.classList.add('in'), delay);
        io.unobserve(en.target);
      }
    });
  }, { threshold:.16 });
  revealItems.forEach(el=> io.observe(el));

  /* ---------------- Hero mouse parallax ---------------- */
  const heroInner = $('.hero-inner');
  const heroGlow = $('.hero-bg-glow');
  const hero = $('.hero');
  if (hero){
    hero.addEventListener('mousemove', (e)=>{
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left)/r.width - .5;
      const y = (e.clientY - r.top)/r.height - .5;
      heroInner.style.transform = `translate(${x*14}px, ${y*10}px)`;
      heroGlow.style.transform = `translate(calc(-50% + ${x*30}px), calc(-50% + ${y*30}px))`;
    });
    hero.addEventListener('mouseleave', ()=>{
      heroInner.style.transform = 'translate(0,0)';
    });
  }

  /* ---------------- Cursor glow (desktop only) ---------------- */
  const cursorGlow = $('#cursor-glow');
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches){
    document.addEventListener('mousemove', (e)=>{
      cursorGlow.style.left = e.clientX + 'px';
      cursorGlow.style.top = e.clientY + 'px';
    });
  } else if (cursorGlow) {
    cursorGlow.style.display = 'none';
  }

  /* ---------------- Floating particles in hero ---------------- */
  const particleHost = $('#particles');
  if (particleHost){
    const COUNT = window.innerWidth < 720 ? 18 : 36;
    for (let i=0;i<COUNT;i++){
      const p = document.createElement('span');
      const size = Math.random()*3 + 1;
      const left = Math.random()*100;
      const dur = Math.random()*10 + 10;
      const delay = Math.random()*10;
      const drift = (Math.random()*60 - 30);
      p.style.cssText = `position:absolute;bottom:-10px;left:${left}%;width:${size}px;height:${size}px;
        border-radius:50%;background:radial-gradient(circle, rgba(231,211,161,.9), rgba(200,164,77,0));
        animation: floatUp ${dur}s linear ${delay}s infinite; --drift:${drift}px;`;
      particleHost.appendChild(p);
    }
    const styleTag = document.createElement('style');
    styleTag.textContent = `@keyframes floatUp{
      0%{ transform:translate(0,0); opacity:0; }
      10%{ opacity:1; }
      90%{ opacity:.6; }
      100%{ transform:translate(var(--drift), -110vh); opacity:0; }
    }`;
    document.head.appendChild(styleTag);
  }

  /* ---------------- Hero heading letter/word reveal ---------------- */
  $$('.hero h1 .line span').forEach((el,i)=>{
    el.style.opacity = 0;
    el.style.transform = 'translateY(110%)';
    el.style.transition = `opacity .9s cubic-bezier(.16,.84,.44,1) ${.15 + i*.12}s, transform .9s cubic-bezier(.16,.84,.44,1) ${.15 + i*.12}s`;
    requestAnimationFrame(()=> requestAnimationFrame(()=>{
      el.style.opacity = 1; el.style.transform = 'translateY(0)';
    }));
  });

  /* ---------------- Build product grids ---------------- */
  const panelsHost = $('#product-panels');
  const tabsHost = $('#cat-tabs');

  function cardHTML(p){
    const wished = state.wishlist.has(p.id);
    const compared = state.compare.has(p.id);
    return `
    <article class="p-card" data-reveal="scale" data-id="${p.id}">
      <div class="p-media">
        <img loading="lazy" src="${p.img}" alt="${p.name} — Pearl Collection ${p.cat}">
        <span class="p-tag">Pearl Collection</span>
        <div class="p-actions">
          <button class="p-icon-btn wish-btn ${wished?'active':''}" title="Add to wishlist" aria-label="Add to wishlist" data-id="${p.id}">
            <svg viewBox="0 0 24 24" fill="${wished?'currentColor':'none'}" stroke="currentColor" stroke-width="1.5"><path d="M12 21s-7.5-4.8-10-9.6C.3 7.2 2.5 3.5 6.3 3.5c2.1 0 3.8 1.1 5.7 3.3 1.9-2.2 3.6-3.3 5.7-3.3 3.8 0 6 3.7 4.3 7.9C19.5 16.2 12 21 12 21z"/></svg>
          </button>
          <button class="p-icon-btn qv-btn" title="Quick view" aria-label="Quick view" data-id="${p.id}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
          <button class="p-icon-btn cmp-btn ${compared?'active':''}" title="Add to compare" aria-label="Add to compare" data-id="${p.id}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 4h7v7H4zM13 13h7v7h-7z"/><path d="M11 7h6M7 13v6"/></svg>
          </button>
        </div>
      </div>
      <div class="p-body">
        <span class="p-cat">${p.cat.replace('bags','Designer Bag').replace('watches','Timepiece').replace('jewelry','Fine Jewelry').replace('shoes','Footwear').replace('belts','Leather Belt')}</span>
        <h3 class="p-name">${p.name}</h3>
        <div class="p-buttons">
          <a href="#feedback" class="p-order">Order Now</a>
          <button class="p-view" data-id="${p.id}">View Details</button>
        </div>
      </div>
    </article>`;
  }

  function renderPanels(){
    panelsHost.innerHTML = CATS.map((c,i)=>{
      const items = PRODUCTS.filter(p=>p.cat===c.key);
      return `<div class="product-panel ${i===0?'active':''}" data-panel="${c.key}">${items.map(cardHTML).join('')}</div>`;
    }).join('');
    animateCardsIn(CATS[0].key);
    bindCardEvents();
  }

  function animateCardsIn(catKey){
    const panel = $(`.product-panel[data-panel="${catKey}"]`);
    if(!panel) return;
    $$('.p-card', panel).forEach((c,i)=> setTimeout(()=> c.classList.add('in'), 90*i));
  }

  function renderTabs(){
    tabsHost.innerHTML = CATS.map((c,i)=>`<button class="cat-tab ${i===0?'active':''}" data-cat="${c.key}">${c.label}</button>`).join('');
    $$('.cat-tab', tabsHost).forEach(btn=>{
      btn.addEventListener('click', ()=>{
        $$('.cat-tab', tabsHost).forEach(b=> b.classList.remove('active'));
        btn.classList.add('active');
        $$('.product-panel').forEach(p=> p.classList.remove('active'));
        const panel = $(`.product-panel[data-panel="${btn.dataset.cat}"]`);
        panel.classList.add('active');
        $$('.p-card', panel).forEach(c=> c.classList.remove('in'));
        animateCardsIn(btn.dataset.cat);
      });
    });
  }

  function bindCardEvents(){
    $$('.wish-btn').forEach(btn=> btn.addEventListener('click', (e)=>{
      e.preventDefault();
      const id = btn.dataset.id;
      state.wishlist.has(id) ? state.wishlist.delete(id) : state.wishlist.add(id);
      btn.classList.toggle('active');
      const path = btn.querySelector('path');
      path.setAttribute('fill', state.wishlist.has(id) ? 'currentColor' : 'none');
      updateWishlistCount();
      persist();
    }));
    $$('.cmp-btn').forEach(btn=> btn.addEventListener('click', (e)=>{
      e.preventDefault();
      const id = btn.dataset.id;
      if(state.compare.has(id)){ state.compare.delete(id); btn.classList.remove('active'); }
      else if(state.compare.size < 3){ state.compare.add(id); btn.classList.add('active'); }
      else { alert('You can compare up to 3 items at a time.'); return; }
      persist();
    }));
    $$('.qv-btn, .p-view').forEach(btn=> btn.addEventListener('click', (e)=>{
      e.preventDefault();
      openQuickView(btn.dataset.id);
    }));
  }

  function updateWishlistCount(){
    const el = $('#wish-count');
    if(el) el.textContent = state.wishlist.size;
  }

  renderTabs();
  renderPanels();
  updateWishlistCount();

  /* ---------------- Quick view modal ---------------- */
  const qv = $('#quickview');
  function openQuickView(id){
    const p = PRODUCTS.find(x=>x.id===id);
    if(!p) return;
    $('#qv-img').src = p.img;
    $('#qv-img').alt = p.name;
    $('#qv-cat').textContent = p.cat;
    $('#qv-name').textContent = p.name;
    $('#qv-desc').textContent = p.desc;
    qv.classList.add('show');
    document.body.style.overflow = 'hidden';
  }
  function closeQuickView(){
    qv.classList.remove('show');
    document.body.style.overflow = '';
  }
  $('#qv-close').addEventListener('click', closeQuickView);
  qv.addEventListener('click', (e)=>{ if(e.target === qv) closeQuickView(); });

  /* ---------------- Search overlay ---------------- */
  const searchOverlay = $('#search-overlay');
  const searchInput = $('#search-input');
  const searchResults = $('#search-results');
  $('#search-open').addEventListener('click', ()=>{
    searchOverlay.classList.add('show');
    setTimeout(()=> searchInput.focus(), 300);
  });
  $('#search-close').addEventListener('click', ()=> searchOverlay.classList.remove('show'));
  document.addEventListener('keydown', (e)=>{
    if(e.key === 'Escape'){ searchOverlay.classList.remove('show'); closeQuickView(); }
  });
  searchInput.addEventListener('input', ()=>{
    const q = searchInput.value.trim().toLowerCase();
    if(q.length < 1){ searchResults.innerHTML=''; return; }
    const matches = PRODUCTS.filter(p=> p.name.toLowerCase().includes(q) || p.cat.includes(q)).slice(0,6);
    searchResults.innerHTML = matches.length ? matches.map(p=>`
      <a href="#" data-id="${p.id}"><img src="${p.img}" alt=""><span>${p.name} <small style="color:#8a8377">— ${p.cat}</small></span></a>
    `).join('') : `<p class="search-hint">No pieces found for "${q}".</p>`;
    $$('.search-results a').forEach(a=> a.addEventListener('click', (e)=>{
      e.preventDefault();
      searchOverlay.classList.remove('show');
      openQuickView(a.dataset.id);
    }));
  });

  /* ---------------- Star rating (feedback form) ---------------- */
  const starWrap = $('#star-rate');
  const ratingInput = $('#rating-value');
  if (starWrap){
    const stars = $$('span', starWrap);
    stars.forEach((s, idx)=>{
      s.addEventListener('mouseenter', ()=> paint(idx));
      s.addEventListener('click', ()=>{ ratingInput.value = idx+1; paint(idx, true); });
    });
    starWrap.addEventListener('mouseleave', ()=> paint((ratingInput.value||0)-1, true));
    function paint(idx, lock){
      stars.forEach((s,i)=> s.classList.toggle('sel', i<=idx));
    }
  }

  /* ---------------- Feedback form submit ---------------- */
  const feedbackForm = $('#feedback-form');
  if (feedbackForm){
    feedbackForm.addEventListener('submit', (e)=>{
      e.preventDefault();
      if(!ratingInput.value){ ratingInput.value = 5; }
      feedbackForm.style.display = 'none';
      $('#feedback-success').classList.add('show');
      setTimeout(()=>{
        feedbackForm.reset();
        feedbackForm.style.display = '';
        $('#feedback-success').classList.remove('show');
        $$('span', starWrap).forEach(s=> s.classList.remove('sel'));
        ratingInput.value = '';
      }, 5000);
    });
  }

  /* ---------------- Reviews auto-slide (real customer photos, no fabricated identities) ---------------- */
  const track = $('#review-track');
  if (track){
    let offset = 0;
    let paused = false;
    const speed = .35;
    function loop(){
      if(!paused){
        offset -= speed;
        const resetPoint = -(track.scrollWidth/2);
        if (offset <= resetPoint) offset = 0;
        track.style.transform = `translateX(${offset}px)`;
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
    track.addEventListener('mouseenter', ()=> paused = true);
    track.addEventListener('mouseleave', ()=> paused = false);
  }

  /* ---------------- Newsletter popup ---------------- */
  const newsletterModal = $('#newsletter-modal');
  const NL_KEY = 'pc_newsletter_seen';
  setTimeout(()=>{
    try{
      if(!sessionStorage.getItem(NL_KEY)){
        newsletterModal.classList.add('show');
        sessionStorage.setItem(NL_KEY, '1');
      }
    }catch(e){}
  }, 9000);
  $('#newsletter-close').addEventListener('click', ()=> newsletterModal.classList.remove('show'));
  newsletterModal.addEventListener('click', (e)=>{ if(e.target===newsletterModal) newsletterModal.classList.remove('show'); });
  $('#newsletter-form').addEventListener('submit', (e)=>{
    e.preventDefault();
    $('#newsletter-form').innerHTML = '<p style="color:var(--champagne);font-size:14px;">You\'re on the list — welcome to Pearl Collection.</p>';
    setTimeout(()=> newsletterModal.classList.remove('show'), 1800);
  });

  /* ---------------- Cookie banner ---------------- */
  const cookieBanner = $('#cookie-banner');
  try{
    if(!localStorage.getItem('pc_cookies_ack')){
      setTimeout(()=> cookieBanner.classList.add('show'), 1400);
    }
  }catch(e){ setTimeout(()=> cookieBanner.classList.add('show'), 1400); }
  $('#cookie-accept').addEventListener('click', ()=>{
    cookieBanner.classList.remove('show');
    try{ localStorage.setItem('pc_cookies_ack','1'); }catch(e){}
  });

  /* ---------------- Animated counters ---------------- */
  $$('.stat b[data-count]').forEach(el=>{
    const target = parseInt(el.dataset.count, 10);
    const obs = new IntersectionObserver((entries)=>{
      entries.forEach(en=>{
        if(en.isIntersecting){
          let cur = 0;
          const step = Math.max(1, Math.round(target/60));
          const t = setInterval(()=>{
            cur += step;
            if(cur >= target){ cur = target; clearInterval(t); }
            el.textContent = cur + (el.dataset.suffix||'');
          }, 24);
          obs.unobserve(el);
        }
      });
    }, { threshold:.6 });
    obs.observe(el);
  });

})();

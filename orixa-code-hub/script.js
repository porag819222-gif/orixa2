/* ============================================================
   ORIXA :: shared behaviour — matrix rain + 3D tilt interactions
   ============================================================ */

/* ---------- Matrix rain ---------- */
(function matrixRain(){
  const canvas = document.getElementById('matrix');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, cols, drops;
  const chars = "01アイウエオカキクケコサシスセソ{}<>/;#$%&*ORIXA";

  function setup(){
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    cols = Math.floor(w / 16);
    drops = new Array(cols).fill(0).map(()=> Math.random() * -50);
  }
  setup();
  window.addEventListener('resize', setup);

  function draw(){
    ctx.fillStyle = 'rgba(6,10,18,0.13)';
    ctx.fillRect(0,0,w,h);
    ctx.font = '14px JetBrains Mono, monospace';
    for(let i=0;i<cols;i++){
      const text = chars[Math.floor(Math.random()*chars.length)];
      const x = i*16;
      const y = drops[i]*16;
      const flick = Math.random();
      ctx.fillStyle = flick > 0.97 ? '#FF3EA5' : (flick > 0.9 ? '#FFC24C' : '#4CF3FF');
      ctx.fillText(text, x, y);
      if(y > h && Math.random() > 0.975) drops[i] = 0;
      drops[i]++;
    }
    requestAnimationFrame(draw);
  }
  draw();
})();

/* ---------- 3D tilt: cards ---------- */
(function cardTilt(){
  const cards = document.querySelectorAll('.card');
  cards.forEach(card => {
    let raf = null;
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      if(raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        card.style.transform =
          `perspective(800px) rotateX(${(-py * 10).toFixed(2)}deg) rotateY(${(px * 10).toFixed(2)}deg) translateY(-4px) scale(1.015)`;
      });
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) translateY(0) scale(1)';
    });
  });
})();

/* ---------- 3D tilt: hero mockup ---------- */
(function heroTilt(){
  const wrap = document.querySelector('.hero-visual');
  const mockup = document.querySelector('.hero-visual .mockup');
  if(!wrap || !mockup) return;

  wrap.addEventListener('mousemove', e => {
    const rect = wrap.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    mockup.style.transform = `rotateX(${(8 - py * 16).toFixed(2)}deg) rotateY(${(-14 + px * 24).toFixed(2)}deg)`;
  });
  wrap.addEventListener('mouseleave', () => {
    mockup.style.transform = 'rotateX(8deg) rotateY(-14deg)';
  });
})();

/* ============================================================
   ORIXA :: v2 upgrade — boot sequence, cursor glow, scroll
   reveals, vault lightbox
   ============================================================ */

/* ---------- boot sequence ---------- */
(function boot(){
  const boot = document.querySelector('.boot-screen');
  if(!boot) return;
  const done = () => boot.classList.add('hide');
  window.addEventListener('load', () => setTimeout(done, 1500));
  setTimeout(done, 3200); // safety fallback
})();

/* ---------- cursor glow trail ---------- */
(function cursorGlow(){
  const glow = document.querySelector('.cursor-glow');
  if(!glow) return;
  let tx = -600, ty = -600, cx = -600, cy = -600;
  window.addEventListener('mousemove', e => {
    tx = e.clientX; ty = e.clientY;
    glow.style.opacity = '1';
  });
  window.addEventListener('mouseleave', () => glow.style.opacity = '0');
  function loop(){
    cx += (tx - cx) * 0.12;
    cy += (ty - cy) * 0.12;
    glow.style.left = cx + 'px';
    glow.style.top = cy + 'px';
    requestAnimationFrame(loop);
  }
  loop();
})();

/* ---------- scroll reveals ---------- */
(function scrollReveal(){
  const targets = document.querySelectorAll('.reveal, .reveal-group');
  if(!targets.length) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  targets.forEach(t => io.observe(t));
})();

/* ---------- load embedded images into the vault ---------- */
(function loadVaultImages(){
  if(typeof ORIXA_IMAGES === 'undefined') return;
  document.querySelectorAll('img[data-key]').forEach(img => {
    const key = img.getAttribute('data-key');
    if(ORIXA_IMAGES[key]) img.setAttribute('src', ORIXA_IMAGES[key]);
  });
})();

/* ---------- vault lightbox ---------- */
(function vaultLightbox(){
  const items = document.querySelectorAll('.vault-item');
  const lightbox = document.querySelector('.lightbox');
  if(!items.length || !lightbox) return;
  const img = lightbox.querySelector('img');
  const closeBtn = lightbox.querySelector('.lightbox-close');

  items.forEach(item => {
    item.addEventListener('click', () => {
      const src = item.querySelector('img').getAttribute('src');
      const alt = item.querySelector('img').getAttribute('alt') || '';
      img.setAttribute('src', src);
      img.setAttribute('alt', alt);
      lightbox.classList.add('open');
    });
  });
  function close(){ lightbox.classList.remove('open'); }
  closeBtn.addEventListener('click', close);
  lightbox.addEventListener('click', e => { if(e.target === lightbox) close(); });
  document.addEventListener('keydown', e => { if(e.key === 'Escape') close(); });
})();

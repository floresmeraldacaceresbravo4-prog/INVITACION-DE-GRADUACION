(() => {
  const scenes = [...document.querySelectorAll('.scene')];
  const menu = [...document.querySelectorAll('.menu-item')];
  const envelope = document.getElementById('envelope');
  const progress = document.getElementById('progressFill');
  const number = document.getElementById('sceneNumber');
  const music = document.getElementById('music');
  const soundButton = document.getElementById('soundButton');
  const soundText = document.getElementById('soundText');
  let active = 0, timer;

  async function startMusic() {
    try {
      await music.play();
      soundText.textContent = 'Música activada';
      soundButton.setAttribute('aria-label', 'Pausar música');
      soundButton.classList.add('playing');
      return true;
    } catch {
      soundText.textContent = 'Toca para escuchar';
      soundButton.setAttribute('aria-label', 'Activar música');
      return false;
    }
  }

  function showScene(index) {
    active = (index + scenes.length) % scenes.length;
    scenes.forEach((scene, i) => scene.classList.toggle('active', i === active));
    menu.forEach((item, i) => item.classList.toggle('active', i === active));
    progress.style.width = `${(active + 1) / scenes.length * 100}%`;
    number.textContent = `0${active + 1} / 0${scenes.length}`;
    clearTimeout(timer);
    const hold = active === 1 ? Math.max(photos.length * 4400 + 800, 22000) : active === 3 ? 14000 : active === 2 ? 10000 : 9000;
    timer = setTimeout(() => showScene(active + 1), hold);
  }
  setTimeout(() => { envelope.classList.add('hide'); showScene(0); startMusic(); }, 2000);
  menu.forEach(item => item.addEventListener('click', () => showScene(Number(item.dataset.scene))));
  document.querySelectorAll('.scene-next').forEach(button => button.addEventListener('click', () => showScene(active + 1)));
  document.querySelectorAll('.replay').forEach(button => button.addEventListener('click', () => showScene(0)));
  const photos = [...document.querySelectorAll('.gallery-photo')];
  const photoGallery = document.getElementById('photoGallery');
  const photoCounter = document.getElementById('photoCounter');
  let photoIndex = 0;
  function showPhoto(index) {
    if (!photos.length) return;
    photos[photoIndex].classList.remove('active');
    photoIndex = (index + photos.length) % photos.length;
    photos[photoIndex].classList.add('active');
    photoCounter.textContent = `${String(photoIndex + 1).padStart(2,'0')} / ${String(photos.length).padStart(2,'0')}`;
    photoGallery.classList.remove('turning');
    void photoGallery.offsetWidth;
    photoGallery.classList.add('turning');
  }
  document.getElementById('photoPrev').addEventListener('click', () => showPhoto(photoIndex - 1));
  document.getElementById('photoNext').addEventListener('click', () => showPhoto(photoIndex + 1));
  if (photos.length > 1) setInterval(() => showPhoto(photoIndex + 1), 4400);
  soundButton.addEventListener('click', async () => {
    if (music.paused) await startMusic();
    else { music.pause(); soundText.textContent = 'Activar música'; soundButton.setAttribute('aria-label', 'Activar música'); soundButton.classList.remove('playing'); }
  });
  document.addEventListener('pointerdown', event => {
    if (event.target.closest('#soundButton') || !music.paused) return;
    startMusic();
  }, { once: true });

  const canvas = document.getElementById('fireworks'), ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width, height, bits = [], frame = 0;
  function resize() { const dpr = Math.min(devicePixelRatio || 1, 2); width = innerWidth; height = innerHeight; canvas.width = width * dpr; canvas.height = height * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  addEventListener('resize', resize); resize();
  function burst(x = width * (.18 + Math.random() * .64), y = height * (.1 + Math.random() * .35)) {
    const hue = Math.random() < .56 ? 43 + Math.random() * 12 : 192 + Math.random() * 20;
    for (let i = 0, total = 42 + Math.random() * 22; i < total; i++) {
      const angle = Math.PI * 2 * i / total, speed = .8 + Math.random() * 3.2;
      bits.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:55+Math.random()*26,hue,r:.7+Math.random()*1.6});
    }
  }
  function animate() {
    ctx.clearRect(0,0,width,height);
    if (!reduced && ++frame % 98 === 0) burst();
    bits = bits.filter(b => b.life > 0);
    for (const b of bits) { b.x+=b.vx; b.y+=b.vy; b.vy+=.018; b.vx*=.99; b.life--; ctx.globalAlpha=Math.min(1,b.life/26)*.82; ctx.fillStyle=`hsl(${b.hue} 95% 78%)`; ctx.shadowColor=b.hue<100?'#ffe7a0':'#9de7ff';ctx.shadowBlur=11;ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,Math.PI*2);ctx.fill(); }
    ctx.globalAlpha=1;ctx.shadowBlur=0;requestAnimationFrame(animate);
  }
  if (!reduced) setTimeout(() => burst(), 400); animate();
  canvas.addEventListener('pointerdown', e => {const box=canvas.getBoundingClientRect();burst(e.clientX-box.left,e.clientY-box.top);});
})();

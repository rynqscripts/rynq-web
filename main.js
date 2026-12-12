(() => {
  // starfield
  const c = document.getElementById('stars'), x = c.getContext('2d');
  let w, h, stars = [], mx = 0, my = 0;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function size() {
    w = c.width = innerWidth; h = c.height = innerHeight;
    stars = Array.from({ length: Math.min(260, Math.floor(w * h / 6500)) }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: Math.random() * 1.3 + .2, z: Math.random() * .8 + .2,
      p: Math.random() * 6.28, s: Math.random() * 1.5 + .5
    }));
  }
  function draw(t) {
    x.clearRect(0, 0, w, h);
    for (const s of stars) {
      const a = .35 + .65 * Math.abs(Math.sin(t / 1000 * s.s + s.p));
      const px = s.x + mx * s.z * 18, py = s.y + my * s.z * 18 - scrollY * s.z * .08;
      x.globalAlpha = a; x.fillStyle = '#fff';
      x.beginPath(); x.arc(px, ((py % h) + h) % h, s.r, 0, 6.28); x.fill();
    }
    // occasional shooting star
    if (!reduce && Math.random() < .004) shoot();
    x.globalAlpha = 1;
    if (!reduce) requestAnimationFrame(draw);
  }
  const shots = [];
  function shoot() { shots.push({ x: Math.random() * w, y: Math.random() * h * .5, l: 0 }); }
  const _draw = draw;
  draw = function (t) {
    _draw(t);
    for (let i = shots.length - 1; i >= 0; i--) {
      const s = shots[i]; s.l += 14; s.x += 10; s.y += 5;
      const g = x.createLinearGradient(s.x, s.y, s.x - 90, s.y - 45);
      g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      x.strokeStyle = g; x.lineWidth = 1.5; x.beginPath();
      x.moveTo(s.x, s.y); x.lineTo(s.x - 90, s.y - 45); x.stroke();
      if (s.l > 500) shots.splice(i, 1);
    }
  };
  size(); addEventListener('resize', size); requestAnimationFrame(t => draw(t));
  addEventListener('mousemove', e => { mx = e.clientX / w - .5; my = e.clientY / h - .5; });

  // cursor glow
  const glow = document.querySelector('.cursor-glow');
  addEventListener('mousemove', e => { glow.style.left = e.clientX + 'px'; glow.style.top = e.clientY + 'px'; });

  // nav
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 30);
  addEventListener('scroll', onScroll); onScroll();

  // reveal + counters
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
    e.target.querySelectorAll('[data-count]').forEach(el => {
      const to = +el.dataset.count, t0 = performance.now();
      const step = t => { const k = Math.min((t - t0) / 1400, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }), { threshold: .2 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // card tilt
  document.querySelectorAll('.tilt').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      card.style.transform = `perspective(700px) rotateX(${-py * 10}deg) rotateY(${px * 10}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave', () => card.style.transform = '');
  });

  document.getElementById('year').textContent = new Date().getFullYear();
})();

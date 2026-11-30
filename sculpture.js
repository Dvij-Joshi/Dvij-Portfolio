/* A trefoil cut into elliptical metal fins. Project each rim into screen
   space and paint from back to front, including on devices without WebGL. */
(() => {
  const canvas = document.querySelector('[data-sculpture]');
  const ctx = canvas?.getContext('2d');
  if (!ctx || !window.THREE) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const {Vector3, Euler, Matrix4} = THREE;
  const tau = Math.PI * 2;
  function center(t) {
    const r = 1.03 + 0.43 * Math.cos(3 * t);
    return new Vector3(r * Math.cos(2 * t), r * Math.sin(2 * t), 0.64 * Math.sin(3 * t));
  }
  const count = 138;
  const slices = Array.from({length: count}, (_, i) => {
    const t = i / count * tau;
    const point = center(t);
    const normal = center(t + 0.001).sub(point).normalize();
    const u = new Vector3().crossVectors(normal, new Vector3(0, 0, 1)).normalize();
    const v = new Vector3().crossVectors(normal, u);
    const rim = Array.from({length: 32}, (_, j) => {
      const a = j / 32 * tau;
      return point.clone().addScaledVector(u, 0.47 * Math.cos(a)).addScaledVector(v, 0.37 * Math.sin(a));
    });
    return {point, normal, rim, depth: 0};
  });
  const matrix = new Matrix4(), rotation = new Euler(), tmp = new Vector3();
  let w, h, pointerX = 0, pointerY = 0, yaw = 0, pitch = 0, elapsed = 0;
  let last = 0, frame = 0, visible = true, impulse = 0;
  function draw(now) {
    frame = 0;
    const dt = last ? Math.min(40, now - last) : 0;
    last = now;
    if (!reduced.matches) elapsed += dt / 1000;
    const scroll = reduced.matches ? 0 : Math.min(1, scrollY / innerHeight);
    const ease = 1 - Math.exp(-dt / 125);
    yaw += (pointerX - yaw) * ease;
    pitch += (pointerY - pitch) * ease;
    impulse *= Math.exp(-dt / 550);
    rotation.set(-0.36 + pitch * 0.24 + scroll * 0.72, 0.4 + yaw * 0.33 + elapsed * 0.12 + scroll * 1.1 + impulse, -0.51 + Math.sin(elapsed * 0.31) * 0.06);
    matrix.makeRotationFromEuler(rotation);
    ctx.clearRect(0, 0, w, h);
    // Open the cut surfaces as the sculpture leaves the hero.
    const spread = scroll * scroll * .23;
    const size = Math.min(w, h) * 0.222;
    slices.forEach(s => { s.depth = tmp.copy(s.point).applyMatrix4(matrix).z; });
    slices.sort((a, b) => a.depth - b.depth);
    for (const s of slices) {
      const n = tmp.copy(s.normal).applyMatrix4(matrix);
      const light = Math.abs(n.x * -0.6 + n.y * 0.5 + n.z * 0.55);
      const z = 0.5 + s.depth * 0.3;
      const grad = ctx.createLinearGradient(w * 0.12, h * 0.8, w * 0.84, h * 0.18);
      grad.addColorStop(0, 'hsl(258 33% ' + (15 + light * 28) + '%)');
      grad.addColorStop(.32, 'hsl(339 55% ' + (24 + light * 31) + '%)');
      grad.addColorStop(.54, 'hsl(13 90% ' + (28 + light * 41) + '%)');
      grad.addColorStop(.75, 'hsl(28 98% ' + (43 + light * 42) + '%)');
      grad.addColorStop(1, '#ffdeba');
      ctx.beginPath();
      s.rim.forEach((v, i) => {
        tmp.copy(v).applyMatrix4(matrix);
        tmp.x += s.point.x * spread;
        tmp.y += s.point.y * spread;
        const perspective = 6 / (6 - tmp.z);
        const x = w / 2 + tmp.x * size * perspective;
        const y = h / 2 - tmp.y * size * perspective;
        if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      });
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = Math.max(.7, size * .009);
      ctx.strokeStyle = 'rgba(255,207,162,' + (.18 + light * .4 + z * .2) + ')';
      ctx.stroke();
    }
    if (!reduced.matches && visible && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    last = 0;
    if (visible && !document.hidden) frame = requestAnimationFrame(draw);
  }
  new ResizeObserver(() => {
    w = canvas.clientWidth; h = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio, 1.6);
    canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    refresh();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; refresh(); }).observe(canvas);
  const hero = canvas.closest('.hero');
  hero.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || reduced.matches) return;
    pointerX = 2 * e.clientX / innerWidth - 1;
    pointerY = 2 * e.clientY / innerHeight - 1;
  });
  hero.addEventListener('pointerleave', () => { pointerX = pointerY = 0; });
  canvas.addEventListener('pointerdown', () => { if (!reduced.matches) impulse = .45; });
  document.addEventListener('visibilitychange', refresh);
  reduced.addEventListener('change', refresh);
})();

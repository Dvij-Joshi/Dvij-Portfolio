/* Isometric cutaway. The reading position controls the lift and copper finish
   of each layer. Render only while the visible scene is changing. */
(() => {
  const figure = document.querySelector('.stack-figure');
  const canvas = figure.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const rows = [...document.querySelectorAll('.discipline')];
  const label = figure.querySelector('figcaption span');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let width, height, frame, previousTime, position = 0, target = 0;
  figure.classList.add('ready');

  function paint() {
    ctx.clearRect(0, 0, width, height);
    const unit = Math.min(width / 348, height / 322);
    ctx.save();
    ctx.translate(width * .5, height * .52);
    ctx.scale(unit, unit);
    const angle = .68 + .07 * position / 5;
    const c = Math.cos(angle), s = Math.sin(angle);
    const point = (x, y, z) => [x*c-y*s, (x*s+y*c)*.48-z];
    function path(points, close = false) {
      ctx.beginPath();
      points.forEach(([x,y], i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
      if (close) ctx.closePath();
    }
    const shadow = ctx.createRadialGradient(0,0,0,0,0,115);
    shadow.addColorStop(0,'rgba(68,46,25,.25)');
    shadow.addColorStop(1,'rgba(68,46,25,0)');
    ctx.save(); ctx.translate(4,113); ctx.scale(1.1,.25);
    ctx.fillStyle = shadow; ctx.fillRect(-120,-120,240,240); ctx.restore();

    for (let i = rows.length - 1; i >= 0; i--) {
      const active = Math.max(0, 1-Math.abs(i-position));
      const z = 77 - i*30 + active*9;
      const project = (x,y,d=0) => point(x + active*10,y,z+d);
      const corners = [[-84,-68],[77,-68],[84,-61],[84,61],[77,68],[-77,68],[-84,61]];
      const face = corners.map(([x,y]) => project(x,y));
      const base = corners.map(([x,y]) => project(x,y,-5));
      path(base,true); ctx.fillStyle='#766951'; ctx.fill();
      for (let j=1;j<6;j++) {
        path([face[j],face[j+1],base[j+1],base[j]],true);
        ctx.fillStyle=j<3?'#907d66':'#c1ae93'; ctx.fill();
      }
      const tone = ctx.createLinearGradient(-90,-z-55,60,-z+70);
      tone.addColorStop(0,`hsl(${39-19*active}  ${28+58*active}% ${95-31*active}%)`);
      tone.addColorStop(1,`hsl(${37-22*active} ${31+52*active}% ${78-28*active}%)`);
      path(face,true); ctx.fillStyle=tone; ctx.fill();
      ctx.strokeStyle='rgba(102,74,51,.43)'; ctx.lineWidth=.8; ctx.stroke();
      // Etched traces route from the package to the edge connectors.
      for (let j=0;j<9;j++) {
        const x=-59+j*13;
        path([project(x,-61),project(x,-48+j%3*3),project(x*.64,-34),project(x*.64,-21)]);
        ctx.strokeStyle='rgba(80,57,39,.36)'; ctx.stroke();
        path([project(x,61),project(x,48-j%3*3),project(x*.64,34),project(x*.64,21)]);
        ctx.stroke();
      }
      path([project(-32,-21),project(32,-21),project(32,21),project(-32,21)],true);
      ctx.fillStyle='#483d33'; ctx.fill();
      const [cx,cy]=project(0,0);
      ctx.save(); ctx.transform(c,.48*s,-s,.48*c,cx,cy); ctx.textAlign='center';
      ctx.fillStyle='#f6ead5';ctx.font='12px monospace';
      ctx.fillText(['UI','API','APP','DB','OPS','ML'][i],0,4);ctx.restore();
      for (const [x,y] of [[-73,-56],[71,-56],[-73,54],[71,54]]) {
        const [px,py]=project(x,y); ctx.beginPath(); ctx.ellipse(px,py,3.6,1.9,0,0,Math.PI*2);
        ctx.fillStyle='#7f715b';ctx.fill();
      }
    }
    ctx.restore();
  }

  function render(now) {
    frame = 0;
    const dt = Math.min(64, now - (previousTime || now-16));
    previousTime = now;
    position += (target-position)*(reduced.matches ? 1 : 1-Math.exp(-dt/85));
    if (Math.abs(target-position)<.002) position=target;
    paint();
    if (position!==target) frame=requestAnimationFrame(render);
  }
  function update() {
    const bounds = canvas.getBoundingClientRect();
    if (!width || bounds.bottom < 0 || bounds.top > innerHeight) return;
    const line = innerHeight * .54;
    const centers = rows.map(row => { const r=row.getBoundingClientRect(); return r.top+r.height/2; });
    let i=0;
    while (i<centers.length-2 && centers[i+1]<line) i++;
    target=i+Math.max(0,Math.min(1,(line-centers[i])/(centers[i+1]-centers[i])));
    const nearest=Math.round(target);
    label.textContent=rows[nearest].querySelector('h3').textContent;
    if (reduced.matches) target=nearest;
    if (!frame) frame=requestAnimationFrame(render);
  }
  new ResizeObserver(() => {
    width=canvas.clientWidth; height=canvas.clientHeight;
    const ratio=Math.min(devicePixelRatio,2);
    canvas.width=width*ratio; canvas.height=height*ratio;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    paint();
    update();
  }).observe(canvas);
  addEventListener('scroll',update,{passive:true});
  reduced.addEventListener('change',update);
})();

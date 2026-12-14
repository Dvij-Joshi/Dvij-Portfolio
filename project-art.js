/* Product illustrations are drawn once at their display resolution. */
(() => {
  const tau = Math.PI * 2;
  const palettes = {
    'project-vibebreaker': '#b91c1c',
    'project-twig': '#ab431a',
    'project-neurocanopy': '#244dae',
    'project-proxispeak': '#0e7490',
    'project-yojana-saathi': '#6d4c9c',
    'project-interview-ace': '#9c650c',
    'project-winfix': '#92422c',
  };
  const order = Object.keys(palettes);

  document.querySelectorAll('.project-art').forEach((canvas, index) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    // Capture card ID before main.js moves .art-stage into the sticky .work-screen container.
    const projectId = canvas.dataset.art || canvas.closest('[data-card]')?.id || order[index] || 'project-winfix';

    function draw() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(devicePixelRatio, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.translate(w / 2, h / 2);
      const unit = Math.min(w, h) / 300;
      ctx.scale(unit, unit);
      const color = palettes[projectId] || '#92422c';
      ctx.strokeStyle = ctx.fillStyle = color;
      function dot(x,y,r) { ctx.beginPath(); ctx.arc(x,y,r,0,tau); ctx.fill(); }
      function line(coords) {
        ctx.beginPath();
        coords.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
        ctx.stroke();
      }
      if (projectId === 'project-vibebreaker') {
        ctx.lineWidth=1.8;
        ctx.globalAlpha=.22; line([[-112,0],[112,0]]); line([[0,-112],[0,112]]);
        for(const [r,gap,a] of [[34,.25,.75],[66,.65,.55],[98,1.1,.38]]) {
          ctx.globalAlpha=a; ctx.beginPath(); ctx.arc(0,0,r,gap,tau-gap*.4); ctx.stroke();
        }
        const shield=Array.from({length:7},(_,i)=>{const a=-Math.PI/2+i*tau/6; return [Math.cos(a)*46,Math.sin(a)*46];});
        ctx.globalAlpha=.14; ctx.beginPath();
        shield.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
        ctx.closePath(); ctx.fill();
        ctx.globalAlpha=.78; line(shield);
        ctx.globalAlpha=.92;
        for(const [x,y,r] of [[56,-36,5.5],[-64,-22,4.5],[28,60,6],[-46,84,4.5],[86,28,5]]) {
          ctx.globalAlpha=.32; line([[0,0],[x,y]]);
          ctx.globalAlpha=.92; dot(x,y,r);
          ctx.globalAlpha=.34; ctx.beginPath(); ctx.arc(x,y,r+7,0,tau); ctx.stroke();
        }
      } else if (projectId === 'project-twig') {
        ctx.transform(.93,-.23,.24,.92,0,0);
        for (let layer=3; layer>=0; layer--) {
          ctx.save(); ctx.translate(layer*5,layer*7);
          ctx.fillStyle=layer?'#d89471':'#f6dfc6';
          ctx.beginPath(); ctx.roundRect(-116,-94,232,188,9); ctx.fill(); ctx.stroke(); ctx.restore();
        }
        ctx.lineWidth=2.6;
        line([[-76,68],[-76,-65]]); line([[-76,43],[-39,12],[-39,-21],[-76,-48]]);
        for(let i=0;i<6;i++){const y=-61+i*24;ctx.fillStyle=color;dot(-76,y,4);ctx.globalAlpha=.5;line([[0,y],[70-(i%3)*12,y]]);ctx.globalAlpha=1;}
        dot(-39,3,5);
      } else if(projectId==='project-neurocanopy') {
        const points=Array.from({length:88},(_,i)=>{
          const z=1-2*i/87, a=i*2.39996, r=Math.sqrt(1-z*z);
          return [Math.cos(a)*r, z, Math.sin(a)*r];
        });
        points.forEach(([x,y,z],i)=>{
          ctx.globalAlpha=.28+(z+1)*.3;
          for(const [u,v,b] of points.slice(i+1)) if(Math.hypot(x-u,y-v,z-b)<.49) line([[x*110,y*110],[u*110,v*110]]);
          dot(x*110,y*110,1.4+(z+1)*1.4);
        });
      } else if(projectId==='project-proxispeak') {
        ctx.lineWidth=1.8;
        ctx.globalAlpha=.45;
        ctx.beginPath(); ctx.roundRect(-114,-84,228,168,8); ctx.stroke();
        line([[-114,14],[-30,14],[-30,84]]);
        line([[32,-84],[32,-8],[114,-8]]);
        for(const [r,a] of [[24,.7],[45,.45],[68,.24]]) {
          ctx.globalAlpha=a; ctx.beginPath(); ctx.arc(-40,-34,r,0,tau); ctx.stroke();
        }
        ctx.globalAlpha=.5; line([[-40,-34],[-4,-20]]); line([[-40,-34],[-76,-48]]);
        ctx.globalAlpha=1;
        dot(-40,-34,6.5); dot(-4,-20,5); dot(-76,-48,4.5); dot(74,-46,5); dot(60,44,5);
      } else if(projectId==='project-yojana-saathi') {
        const nodes=Array.from({length:5},(_,i)=>{const a=-Math.PI/2+i*tau/5; return [Math.cos(a)*88,Math.sin(a)*88];});
        ctx.lineWidth=1.8;
        nodes.forEach(([x,y],i)=>{
          const [nx,ny]=nodes[(i+1)%nodes.length];
          ctx.globalAlpha=.26; line([[x,y],[nx,ny]]);
          ctx.globalAlpha=.58; line([[0,0],[x,y]]);
          ctx.globalAlpha=1; dot(x,y,9);
          ctx.globalAlpha=.35; ctx.beginPath(); ctx.arc(x,y,16,0,tau); ctx.stroke();
        });
        ctx.globalAlpha=1; dot(0,0,15);
        ctx.globalAlpha=.4; ctx.beginPath(); ctx.arc(0,0,26,0,tau); ctx.stroke();
      } else if(projectId==='project-interview-ace') {
        ctx.rotate(-.16);ctx.lineWidth=3;ctx.lineCap='round';
        for(let i=-31;i<=31;i++){const x=i*4;const amp=5+74*Math.exp(-i*i/325)*(.2+.8*Math.abs(Math.cos(i*.18)));ctx.globalAlpha=.45+.55*(1-Math.abs(i)/32);line([[x,-amp],[x,amp]]);}
      } else {
        ctx.transform(.96,-.17,.16,.98,0,0);
        ctx.fillStyle='#f1dccc';ctx.beginPath();ctx.roundRect(-118,-80,236,160,9);ctx.fill();ctx.stroke();
        line([[-118,-52],[118,-52]]);ctx.fillStyle=color;[-102,-92,-82].forEach(x=>dot(x,-66,2.4));
        ctx.font='15px monospace';ctx.fillText('> pip install winfix',-99,-11);
        for(let i=0;i<13;i++)ctx.fillRect(-98+i*10,13,7,7);
        ctx.fillText('> _',-99,51);
      }
      ctx.globalAlpha=1;
    }
    new ResizeObserver(draw).observe(canvas);
  });
})();

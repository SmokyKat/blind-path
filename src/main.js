"use strict";
(() => {
  const canvas = document.getElementById("c");
  const ctx = canvas.getContext("2d");
  const $ = (id) => document.getElementById(id);
  const ui = {
    status: $("status"), level: $("mLevel"), mood: $("mMood"), steps: $("mSteps"), found: $("mFound"),
    soundBtn: $("soundBtn"), pulseBtn: $("pulseBtn"), restartBtn: $("restartBtn"),
    card: $("card"), cardCh: $("cardCh"), cardTitle: $("cardTitle"), cardSub: $("cardSub"),
    finish: $("finish"), finishKicker: $("finishKicker"), finishTitle: $("finishTitle"),
    finishStats: $("finishStats"), nextBtn: $("nextBtn"), toast: $("toast"), toastClose: $("toastClose"),
  };
  const padEl = document.querySelector(".pad");
  const COPY = {
    follow: "Follow the light",
    onboard: "Tap the lantern",
    hint: "Lost? Try the lantern",
    pulse: "Lantern pulse",
    levelComplete: "Level complete",
    archFound: "You found the arch",
    gameComplete: "Game complete",
    everyArch: "You reached every arch",
    nextLevel: "Next level",
    viewScore: "View final score",
    playAgain: "Play again",
  };

  // ---------------------------------------------------------------- levels
  const TOTAL = 6;
  const numerals = ["One", "Two", "Three", "Four", "Five", "Six"];
  const levels = [
    { mood: "Glow",    sub: "where the dark is still kind",       cols: 15, rows: 11, seed: 4103,  reveal: 3.5, pulse: 6.6, exitF: 0.8,  loop: 40, par: 42,
      pal: { wall: "#322747", rim: "#69538c", floor: "#130d1c", lit: "#e3c8ee", glow: "#f3e6fb", air: "#cda9e6", sky1:"#130d1f", sky2:"#18111f" } },
    { mood: "Gentle",  sub: "a soft turn, then another",          cols: 19, rows: 13, seed: 6239,  reveal: 3.4, pulse: 6.4, exitF: 0.85, loop: 32, par: 63,
      pal: { wall: "#1e3328", rim: "#3f6e52", floor: "#0a160f", lit: "#a6e6bf", glow: "#cdf2dd", air: "#84dcae", sky1:"#0e1a14", sky2:"#101c15" } },
    { mood: "Quiet",   sub: "the walls remember your steps",      cols: 21, rows: 15, seed: 7331,  reveal: 3.3, pulse: 6.0, exitF: 0.9,  loop: 22, par: 50,
      pal: { wall: "#2a2546", rim: "#564d88", floor: "#0d0b1a", lit: "#c6b6ff", glow: "#e4dafc", air: "#b09cff", sky1:"#100c22", sky2:"#140f26" } },
    { mood: "Winding", sub: "long corridors of held breath",      cols: 25, rows: 17, seed: 8201,  reveal: 3.3, pulse: 5.9, exitF: 1.0,  loop: 18, par: 70,
      pal: { wall: "#203046", rim: "#3c5c84", floor: "#0a121f", lit: "#9ec9ff", glow: "#cfe4ff", air: "#8fb6ff", sky1:"#0c1422", sky2:"#0e1626" } },
    { mood: "Deep",    sub: "where the light grows thin",         cols: 29, rows: 19, seed: 9034,  reveal: 3.1, pulse: 5.6, exitF: 1.0,  loop: 18, par: 86,
      pal: { wall: "#153034", rim: "#2f6068", floor: "#06141a", lit: "#84d8cf", glow: "#bdeee8", air: "#6fd2c8", sky1:"#08161a", sky2:"#0a181c" } },
    { mood: "Blind",   sub: "trust the glow you carry",           cols: 31, rows: 21, seed: 12041, reveal: 2.9, pulse: 5.4, exitF: 1.0,  loop: 17, par: 122,
      pal: { wall: "#301f2b", rim: "#623f56", floor: "#150810", lit: "#f3aecd", glow: "#fcd4e6", air: "#df9fc4", sky1:"#160a12", sky2:"#1a0c16" } },
  ];

  const DIRS = { up:{x:0,y:-1}, down:{x:0,y:1}, left:{x:-1,y:0}, right:{x:1,y:0} };
  const FACING = { right:0, down:Math.PI/2, left:Math.PI, up:-Math.PI/2 };
  const keyMap = { ArrowUp:"up", w:"up", W:"up", ArrowDown:"down", s:"down", S:"down",
                   ArrowLeft:"left", a:"left", A:"left", ArrowRight:"right", d:"right", D:"right" };

  // ---------------------------------------------------------------- maze gen
  function mulberry32(seed){ return function(){ let t=(seed+=0x6d2b79f5); t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }; }
  function shuffle(a,r){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
  function buildGrid(cols, rows, seed, loop){
    const r = mulberry32(seed);
    const g = Array.from({length:rows}, () => Array(cols).fill(0));
    (function carve(x,y){
      g[y][x]=1;
      for(const d of shuffle([{x:2,y:0},{x:-2,y:0},{x:0,y:2},{x:0,y:-2}], r)){
        const nx=x+d.x, ny=y+d.y;
        if(nx<=0||nx>=cols-1||ny<=0||ny>=rows-1||g[ny][nx]===1) continue;
        g[y+d.y/2][x+d.x/2]=1; carve(nx,ny);
      }
    })(1,1);
    const attempts = Math.floor((cols*rows)/loop);
    for(let i=0;i<attempts;i++){
      const x=2+Math.floor(r()*(cols-4)), y=2+Math.floor(r()*(rows-4));
      if(g[y][x]===1) continue;
      if((g[y][x-1]===1&&g[y][x+1]===1)||(g[y-1][x]===1&&g[y+1][x]===1)) g[y][x]=1;
    }
    return g;
  }
  function findExit(g, start, f){
    const rows=g.length, cols=g[0].length;
    const dist=Array.from({length:rows},()=>Array(cols).fill(-1));
    const q=[start]; dist[start.y][start.x]=0; let far=start;
    for(let h=0;h<q.length;h++){
      const c=q[h];
      if(dist[c.y][c.x]>dist[far.y][far.x]) far=c;
      for(const d of Object.values(DIRS)){
        const nx=c.x+d.x, ny=c.y+d.y;
        if(ny<0||ny>=rows||nx<0||nx>=cols) continue;
        if(g[ny][nx]!==1||dist[ny][nx]!==-1) continue;
        dist[ny][nx]=dist[c.y][c.x]+1; q.push({x:nx,y:ny});
      }
    }
    if(f>=1) return far;
    const target=Math.max(4, Math.round(dist[far.y][far.x]*f));
    let best=far, bd=Infinity;
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
      if(dist[y][x]<0) continue;
      const dd=Math.abs(dist[y][x]-target);
      if(dd<bd||(dd===bd&&dist[y][x]>dist[best.y][best.x])){ bd=dd; best={x,y}; }
    }
    return best;
  }

  // ---------------------------------------------------------------- state
  let S, layout, cam={x:0,y:0,tx:0,ty:0};
  let pulseCharge = 1;
  let splashGone = false;
  let wrongStreak = 0, lastStruggleAt = 0, idleTimer = null, hintTimer = null;
  let toastShown = false, toastTimer = null;
  const IDLE_HINT_MS = 8000, HINT_HOLD_MS = 2600, STRUGGLE_WINDOW = 6000, STRUGGLE_TRIGGER = 4;
  const results = [];
  let last = performance.now();

  function makeLevel(idx){
    const t = levels[Math.min(idx, TOTAL-1)];
    const grid = buildGrid(t.cols, t.rows, t.seed, t.loop);
    const start = {x:1,y:1};
    const exit = findExit(grid, start, t.exitF);
    const reveal = Array.from({length:t.rows}, () => Array.from({length:t.cols}, () => ({v:0,target:0,seen:false,pulse:0})));
    const visited = Array.from({length:t.rows}, () => Array(t.cols).fill(-1));
    visited[start.y][start.x]=0;
    S = {
      idx, t, grid, reveal, visited, start, exit,
      steps:0, won:false, winAt:0, finishShown:false,
      moving:false, mStart:null, mEnd:null, mAt:0, bump:null, facing:"right",
      blink:0, p:{x:start.x,y:start.y,px:start.x,py:start.y},
      trail:[], totalOpen: grid.flat().filter(Boolean).length, foundOpen:0,
    };
    pulseCharge = 1;
    motes.length = 0;
    revealAround(start.x, start.y, t.reveal+0.4);
    ui.finish.classList.remove("show");
    setStatus(COPY.follow);
    wrongStreak=0; clearHint(); queueIdle();
    updateHud();
    // camera snap to player
    layout && computeLayout();
    if(layout){ const c=playerCenterWorld(); cam.x=cam.tx=clampCamX(c.x); cam.y=cam.ty=clampCamY(c.y); }
    showCard(idx, t);
  }

  function revealAround(cx, cy, radius, pulse){
    let found=0;
    for(let y=0;y<S.t.rows;y++)for(let x=0;x<S.t.cols;x++){
      const cell=S.reveal[y][x];
      const dist=Math.hypot(x-cx, y-cy);
      if(dist<=radius){
        const close=1-dist/radius;
        cell.target=Math.max(cell.target, 0.3+close*0.7);
        if(!cell.seen){ cell.seen=true; if(pulse) cell.pulse=Math.max(cell.pulse,1); }
      }
      if(cell.seen && S.grid[y][x]===1) found++;
    }
    S.foundOpen=found; updateHud();
  }

  function setStatus(t){ ui.status.textContent=t; }
  function updateHud(){
    ui.level.textContent=`${S.idx+1}/${TOTAL}`;
    ui.mood.textContent=S.t.mood;
    ui.steps.textContent=String(S.steps);
    ui.found.textContent=`${Math.round((S.foundOpen/S.totalOpen)*100)}%`;
    ui.pulseBtn.style.setProperty("--charge", pulseCharge.toFixed(3));
    ui.pulseBtn.classList.toggle("on", pulseCharge>=1);
  }

  function showCard(idx, t){
    ui.cardCh.textContent = `Level ${numerals[idx]}`;
    ui.cardTitle.textContent = t.mood;
    ui.cardSub.textContent = t.sub;
    ui.card.classList.remove("show"); void ui.card.offsetWidth; ui.card.classList.add("show");
  }

  // ---------------------------------------------------------------- lost? -> nudge the flashlight
  function canHint(){ return Boolean(S) && pulseCharge>=1 && !S.won && splashGone && !S.finishShown; }
  function openNeighbours(x,y){ let n=0; for(const d of Object.values(DIRS)){ const nx=x+d.x, ny=y+d.y; if(S.grid[ny] && S.grid[ny][nx]===1) n++; } return n; }
  function clearIdle(){ if(idleTimer){ clearTimeout(idleTimer); idleTimer=null; } }
  function clearHint(){ if(hintTimer){ clearTimeout(hintTimer); hintTimer=null; } ui.pulseBtn.classList.remove("hint"); if(ui.status.textContent===COPY.hint) setStatus(COPY.follow); }
  function showHint(){
    if(!canHint()) return;
    clearIdle();
    ui.pulseBtn.classList.add("hint");
    setStatus(COPY.hint);
    if(hintTimer) clearTimeout(hintTimer);
    hintTimer=setTimeout(()=>{ hintTimer=null; ui.pulseBtn.classList.remove("hint"); if(ui.status.textContent===COPY.hint) setStatus(COPY.follow); queueIdle(); }, HINT_HOLD_MS);
  }
  function queueIdle(){
    clearIdle();
    idleTimer=setTimeout(()=>{ idleTimer=null;
      if(!S || S.won || S.finishShown) return;
      if(!splashGone){ queueIdle(); return; }                    // splash still up -> wait
      if(canHint() && !S.moving) showHint(); else queueIdle();   // not charged yet -> check again later
    }, IDLE_HINT_MS);
  }
  function struggle(amount){
    const now=performance.now();
    wrongStreak = (now-lastStruggleAt < STRUGGLE_WINDOW) ? wrongStreak+amount : amount;
    lastStruggleAt=now;
    if(wrongStreak>=STRUGGLE_TRIGGER) showHint();
  }

  // one-time onboarding toast: makes it obvious the lantern lights the path
  function positionToast(){
    if(!ui.toast || ui.toast.hidden) return;
    if(window.innerWidth <= 640){   // phones: full-width under the HUD bar, whatever its real height
      const h=document.querySelector(".hud").getBoundingClientRect();
      ui.toast.style.left=""; ui.toast.style.right=""; ui.toast.style.removeProperty("--caret");
      ui.toast.style.top=`${Math.round(h.bottom + 10)}px`;
      return;
    }
    const b=ui.pulseBtn.getBoundingClientRect();
    const center=b.left + b.width/2;                       // exact centre of the flashlight button
    const tw=ui.toast.offsetWidth || 296;
    const left=Math.max(12, Math.min(center - tw/2, window.innerWidth - tw - 12));
    ui.toast.style.left=`${left}px`;
    ui.toast.style.right="auto";
    ui.toast.style.top=`${b.bottom + 12}px`;
    ui.toast.style.setProperty("--caret", `${center - left}px`);   // caret points right at the button centre
  }
  function showToast(){
    if(toastShown || !ui.toast || !S || S.won || S.finishShown) return;
    toastShown=true;
    if(window.innerWidth <= 640){            // phones: no card over the maze, just the status line + glowing lantern
      setStatus(COPY.onboard);
      ui.pulseBtn.classList.add("onboard");
      if(toastTimer) clearTimeout(toastTimer);
      toastTimer=setTimeout(hideToast, 6000);
      return;
    }
    ui.toast.hidden=false; ui.toast.classList.remove("gone");
    positionToast();
    ui.pulseBtn.classList.add("onboard");
    if(toastTimer) clearTimeout(toastTimer);
    toastTimer=setTimeout(hideToast, 5000);
  }
  function hideToast(){
    if(toastTimer){ clearTimeout(toastTimer); toastTimer=null; }
    ui.pulseBtn.classList.remove("onboard");
    if(ui.status.textContent===COPY.onboard) setStatus(COPY.follow);
    if(!ui.toast || ui.toast.hidden) return;
    ui.toast.classList.add("gone");
    setTimeout(()=>{ if(ui.toast){ ui.toast.hidden=true; ui.toast.classList.remove("gone"); } }, 320);
  }

  // ---------------------------------------------------------------- movement
  function move(dir){
    if(S.moving || S.won) return;
    const d=DIRS[dir];
    const tx=S.p.x+d.x, ty=S.p.y+d.y;
    if(!S.grid[ty] || S.grid[ty][tx]!==1){
      S.facing=dir; S.bump={x:d.x,y:d.y,at:performance.now()}; S.blink=1;
      sfx("bump"); struggle(1.5); queueIdle();   // bumped a wall -> closer to a hint
      return;
    }
    wrongStreak=0; clearHint();                  // moved successfully -> player is fine
    S.steps++; S.visited[ty][tx]=S.steps; S.facing=dir;
    if(S.steps>=2 && ui.toast && !ui.toast.hidden) hideToast();   // the player is under way: get the card out of the way
    S.moving=true; S.mStart={x:S.p.x,y:S.p.y}; S.mEnd={x:tx,y:ty}; S.mAt=performance.now();
    S.p.x=tx; S.p.y=ty;
    if(ui.status.textContent===COPY.pulse) setStatus(COPY.follow);
    revealAround(tx, ty, S.t.reveal);
    sfx("step");
    if(openNeighbours(tx,ty)===1 && !(tx===S.exit.x && ty===S.exit.y)) struggle(2);  // walked into a dead end
    queueIdle();
  }
  // D-pad: press and hold keeps walking; stops quietly at a wall instead of bumping again and again
  const HOLD_DELAY = 260;
  let held=null, holdNext=0;
  function canStep(dir){ const d=DIRS[dir]; const r=S.grid[S.p.y+d.y]; return Boolean(r && r[S.p.x+d.x]===1); }
  // press and hold anywhere on the maze: the firefly walks toward the finger / cursor, sliding round corners
  let touchHold=null;   // {x, y, at, active, armed}
  function dirToward(x, y){
    const pc=playerCenterWorld(), half=layout.tile*0.5;
    const ddx=x-(originX()+pc.x), ddy=y-(originY()+pc.y);
    const ax=Math.abs(ddx)>half ? (ddx>0?"right":"left") : null;
    const ay=Math.abs(ddy)>half ? (ddy>0?"down":"up") : null;
    for(const d of (Math.abs(ddx)>=Math.abs(ddy) ? [ax,ay] : [ay,ax])) if(d && canStep(d)) return d;
    return null;
  }
  function holdTick(now){
    if(held && !S.moving && !S.won && now>=holdNext && canStep(held)) move(held);
    if(touchHold && touchHold.armed && !S.won){
      if(!touchHold.active && now>=touchHold.at) touchHold.active=true;
      if(touchHold.active && !S.moving){ const d=dirToward(touchHold.x, touchHold.y); if(d) move(d); }
    }
    // safety net: if the firefly is ever under the pad, fade the pad
    const pr=layout && layout.padRect;
    if(pr && S){
      const sx=originX()+(S.p.px+0.5)*layout.tile, sy=originY()+(S.p.py+0.5)*layout.tile, m=layout.tile*0.5;
      padEl.classList.toggle("under", sx>pr.left-m && sx<pr.right+m && sy>pr.top-m && sy<pr.bottom+m);
    }
  }
  function completeMove(){
    S.moving=false; S.p.px=S.p.x; S.p.py=S.p.y;
    if(S.p.x===S.exit.x && S.p.y===S.exit.y) win();
  }
  function usePulse(){
    if(pulseCharge<1 || S.won) return;
    wrongStreak=0; clearHint(); hideToast();
    pulseCharge=0; setStatus(COPY.pulse);
    revealAround(S.p.x, S.p.y, S.t.pulse, true);
    for(let i=0;i<26;i++){ const a=(i/26)*Math.PI*2; spawnMote(S.p.x, S.p.y, Math.cos(a)*2.4, Math.sin(a)*2.4, 1, S.t.pal.glow); }
    sfx("pulse");
    queueIdle();   // re-arms once the pulse recharges
  }

  // ---------------------------------------------------------------- scoring
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function summarize(){
    const par=S.t.par, ratio=S.steps/par;
    const pct=clamp(Math.round(99-Math.max(0,ratio-1)*90), 8, 99);
    const score=Math.max(100, Math.round(1000*(par/Math.max(S.steps,par))+pct*4));
    const r={ level:S.idx+1, steps:S.steps, par, pct, score };
    results[S.idx]=r; return r;
  }
  function win(){
    S.won=true; S.winAt=performance.now(); S.finishShown=false;
    revealAround(S.exit.x, S.exit.y, S.t.pulse, true);
    const r=summarize();
    ui.finishStats.textContent=`${r.steps} steps · score ${r.score} · faster than ${r.pct}% of players`;
    ui.nextBtn.textContent = S.idx===TOTAL-1 ? COPY.viewScore : COPY.nextLevel;
    ui.finishKicker.textContent=COPY.levelComplete;
    ui.finishTitle.textContent=COPY.archFound;
    setStatus(COPY.levelComplete);
    sfx("win");
  }
  function finalScore(){
    const done=results.filter(Boolean);
    const score=done.reduce((s,r)=>s+r.score,0);
    const steps=done.reduce((s,r)=>s+r.steps,0);
    const par=done.reduce((s,r)=>s+r.par,0);
    const pct=clamp(Math.round(99-Math.max(0,steps/Math.max(par,1)-1)*90),8,99);
    ui.finishKicker.textContent=COPY.gameComplete;
    ui.finishTitle.textContent=COPY.everyArch;
    ui.finishStats.textContent=`${steps} total steps · final score ${score} · faster than ${pct}% of players`;
    ui.nextBtn.textContent=COPY.playAgain;
    setStatus(`Final score ${score}`);
  }
  function nextAction(){
    if(S.idx===TOTAL-1 && ui.nextBtn.textContent===COPY.viewScore){ finalScore(); return; }
    if(ui.nextBtn.textContent===COPY.playAgain){ results.length=0; makeLevel(0); return; }
    makeLevel(S.idx+1);
  }

  // ---------------------------------------------------------------- layout + camera
  function computeLayout(){
    const dpr=Math.min(window.devicePixelRatio||1, 2);
    const w=window.innerWidth, h=window.innerHeight;
    canvas.width=Math.floor(w*dpr); canvas.height=Math.floor(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    // tile sized so a comfortable window of the maze fills the viewport
    const tile = clamp(Math.round(Math.min(w, h) / 9), 34, 92);
    const hud=document.querySelector(".hud");
    const hudBottom = hud ? hud.getBoundingClientRect().bottom : 82;   // the maze starts below the real HUD
    // keep the maze's edge rows/columns clear of the D-pad: below it in portrait, beside it in landscape
    const pad=document.querySelector(".pad"); let bottom=80, right=0, padRect=null;
    if(pad && getComputedStyle(pad).display!=="none"){
      padRect=pad.getBoundingClientRect();
      if(h>=w) bottom=Math.max(bottom, Math.round(h - padRect.top + 10));
      else right=Math.round(w - padRect.left + 10);
    }
    layout = { w, h, tile, boardW: tile*S.t.cols, boardH: tile*S.t.rows, top: Math.round(hudBottom + 14), bottom, right, padRect };
  }
  function playerCenterWorld(){ return { x:(S.p.px+0.5)*layout.tile, y:(S.p.py+0.5)*layout.tile }; }
  function clampCamX(cx){
    const margin = layout.tile*1.2, right = layout.right||0;
    if(layout.boardW <= layout.w - right) return layout.boardW/2 + right/2; // center small boards in the free area
    return clamp(cx, layout.w/2 - margin, layout.boardW - layout.w/2 + margin + right);
  }
  function clampCamY(cy){
    const top = layout.top, bottom = layout.bottom;
    const viewH = layout.h;
    if(layout.boardH <= viewH - top - bottom) return layout.boardH/2 - (top-bottom)/2;
    return clamp(cy, viewH/2 - top + layout.tile*0.4, layout.boardH - viewH/2 + bottom);
  }
  // world -> screen offset
  function originX(){ return layout.w/2 - cam.x; }
  function originY(){ return layout.h/2 - cam.y; }

  // ---------------------------------------------------------------- particles
  const motes=[]; // ambient + event motes, in tile coords
  function spawnMote(tx,ty,vx,vy,life,color){
    motes.push({x:tx,y:ty,vx:vx*0.5,vy:vy*0.5,life,max:life,r:0.04+Math.random()*0.05,color});
  }
  function seedAmbient(){
    ambient.length=0;
    for(let i=0;i<60;i++) ambient.push({x:Math.random(),y:Math.random(),z:0.3+Math.random()*0.7,ph:Math.random()*6.28});
  }
  const ambient=[];

  // ---------------------------------------------------------------- rendering
  function lightAt(x,y, px,py){
    // warm light falloff from firefly, in tile space
    const d=Math.hypot(x-px, y-py);
    const reach=S.t.reveal*1.15;
    return clamp(1 - d/reach, 0, 1);
  }
  function hexToRgb(h){ const n=parseInt(h.slice(1),16); return [(n>>16)&255,(n>>8)&255,n&255]; }
  function mix(a,b,t){ return [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t]; }
  function rgb(c,al){ return `rgba(${c[0]|0},${c[1]|0},${c[2]|0},${al})`; }

  // precompute palette rgbs per level on demand
  let P;
  function preparePalette(){
    const p=S.t.pal;
    P={ wall:hexToRgb(p.wall), rim:hexToRgb(p.rim), floor:hexToRgb(p.floor),
        lit:hexToRgb(p.lit), glow:hexToRgb(p.glow), air:hexToRgb(p.air),
        sky1:p.sky1, sky2:p.sky2 };
  }

  function drawBackground(now){
    const g=ctx.createLinearGradient(0,0,0,layout.h);
    g.addColorStop(0, S.t.pal.sky1); g.addColorStop(1, S.t.pal.sky2);
    ctx.fillStyle=g; ctx.fillRect(0,0,layout.w,layout.h);
    // big soft ambient blobs (parallax)
    ctx.save(); ctx.globalCompositeOperation="lighter";
    const bx=originX()*0.04, by=originY()*0.04;
    const blobs=[ [0.26,0.30,P.air,0.05], [0.74,0.66,P.lit,0.045], [0.5,0.12,P.glow,0.03] ];
    for(const [fx,fy,col,al] of blobs){
      const cx=layout.w*fx+bx, cy=layout.h*fy+by, rr=Math.max(layout.w,layout.h)*0.5;
      const rg=ctx.createRadialGradient(cx,cy,0,cx,cy,rr);
      rg.addColorStop(0, rgb(col, al)); rg.addColorStop(1, rgb(col,0));
      ctx.fillStyle=rg; ctx.fillRect(0,0,layout.w,layout.h);
    }
    // drifting ambient motes
    for(const a of ambient){
      const px=((a.x + now*0.000012*a.z)%1)*layout.w;
      const py=((a.y + now*0.00002*a.z)%1)*layout.h;
      const tw=0.4+Math.sin(now*0.0015+a.ph)*0.35;
      ctx.fillStyle=rgb(P.air, 0.06*a.z*tw);
      ctx.beginPath(); ctx.arc(px,py, a.z*1.6, 0, 6.283); ctx.fill();
    }
    ctx.restore();
  }

  function drawMaze(now, dt, px, py){
    const ox=originX(), oy=originY(), tile=layout.tile;
    const lift=tile*0.16;
    // visible cell range for performance
    const minX=Math.max(0, Math.floor((cam.x-layout.w/2)/tile)-1);
    const maxX=Math.min(S.t.cols-1, Math.ceil((cam.x+layout.w/2)/tile)+1);
    const minY=Math.max(0, Math.floor((cam.y-layout.h/2)/tile)-1);
    const maxY=Math.min(S.t.rows-1, Math.ceil((cam.y+layout.h/2)/tile)+1);

    for(let y=minY;y<=maxY;y++){
      for(let x=minX;x<=maxX;x++){
        const cell=S.reveal[y][x];
        cell.v += (cell.target-cell.v)*Math.min(1,dt*7);
        cell.pulse=Math.max(0, cell.pulse-dt*1.7);
        if(cell.v<=0.01) continue;
        const sx=ox+x*tile, sy=oy+y*tile;
        const grow=0.2+ease(Math.min(1,cell.v))*0.8;
        const inset=tile*(1-grow)/2;
        const L=lightAt(x,y,px,py)*Math.min(1,cell.v);
        const pulseL=cell.pulse*0.6;

        if(S.grid[y][x]===1){
          // FLOOR — recessed, warm where lit
          const base=mix(P.floor, P.lit, clamp(L*0.85+pulseL,0,0.92));
          ctx.fillStyle=rgb(base, Math.min(1,cell.v));
          rr(sx+tile*0.06, sy+tile*0.06, tile*0.88, tile*0.88, tile*0.16); ctx.fill();
          // soft top sheen
          if(L>0.04){
            ctx.fillStyle=rgb(P.glow, L*0.10);
            rr(sx+tile*0.06, sy+tile*0.06, tile*0.88, tile*0.30, tile*0.14); ctx.fill();
          }
        } else {
          // WALL — solid raised stone: dark shaded body, lit top rim, drop shadow
          const a=Math.min(1, cell.v);
          const wx=sx+inset, wy=sy+inset-lift*0.35, ws=tile-2*inset;
          // drop shadow
          ctx.fillStyle=rgb([0,0,0], 0.42*a);
          rr(sx+inset+lift*0.45, sy+inset+lift, ws, ws, tile*0.18); ctx.fill();
          // body with vertical shading (darker toward the base for form)
          const top=mix(P.wall, P.rim, clamp(0.16+L*0.38,0,0.58));
          const bot=mix(P.wall, [0,0,0], 0.38);
          const bg=ctx.createLinearGradient(wx, wy, wx, wy+ws);
          bg.addColorStop(0, rgb(top, a)); bg.addColorStop(1, rgb(bot, a));
          ctx.fillStyle=bg;
          rr(wx, wy, ws, ws, tile*0.18); ctx.fill();
          // warm rim light raked across the top face by the firefly
          if(L>0.02){
            ctx.fillStyle=rgb(mix(P.rim, P.glow, L*0.6), L*0.45*a);
            rr(wx, wy, ws, ws*0.3, tile*0.16); ctx.fill();
          }
          // crisp lit top edge
          ctx.strokeStyle=rgb(mix(P.rim, P.glow, L*0.5), (0.18+L*0.5)*a); ctx.lineWidth=Math.max(1,tile*0.035);
          ctx.beginPath(); ctx.moveTo(wx+tile*0.12, wy+tile*0.05); ctx.lineTo(wx+ws-tile*0.12, wy+tile*0.05); ctx.stroke();
        }
        if(pulseL>0.01){
          ctx.save(); ctx.globalCompositeOperation="lighter";
          ctx.strokeStyle=rgb(P.glow, pulseL*0.5); ctx.lineWidth=2;
          ctx.beginPath(); ctx.arc(sx+tile/2, sy+tile/2, tile*(0.4+(1-cell.pulse)*0.4), 0, 6.283); ctx.stroke();
          ctx.restore();
        }
      }
    }
  }

  function drawTrail(now){
    if(S.trail.length<2) return;
    const ox=originX(), oy=originY(), tile=layout.tile;
    ctx.save(); ctx.globalCompositeOperation="lighter";
    for(let i=0;i<S.trail.length;i++){
      const t=S.trail[i];
      const age=(now-t.at)/2600; if(age>=1) continue;
      const a=(1-age)*0.5;
      const cx=ox+(t.x+0.5)*tile, cy=oy+(t.y+0.5)*tile;
      const r=tile*(0.5+age*0.3);
      const g=ctx.createRadialGradient(cx,cy,0,cx,cy,r);
      g.addColorStop(0, rgb(P.glow, a)); g.addColorStop(0.5, rgb(P.lit, a*0.4)); g.addColorStop(1, rgb(P.lit,0));
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(cx,cy,r,0,6.283); ctx.fill();
    }
    ctx.restore();
  }

  function ease(t){ return t<0.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2; }

  function drawArch(now){
    const cell=S.reveal[S.exit.y][S.exit.x]; if(cell.v<0.02) return;
    const tile=layout.tile;
    const cx=originX()+(S.exit.x+0.5)*tile, cy=originY()+(S.exit.y+0.5)*tile;
    const a=Math.min(1,cell.v);
    const breath=0.8+Math.sin(now*0.004)*0.2;
    const vanish=S.won? Math.min(1,(now-S.winAt)/1600):0; const ve=ease(vanish);

    ctx.save(); ctx.globalCompositeOperation="lighter";
    // halo
    const hr=tile*(2.6+ve*2.4);
    const h=ctx.createRadialGradient(cx,cy,0,cx,cy,hr);
    h.addColorStop(0, rgb(P.glow, (0.45*breath+ve*0.4)*a));
    h.addColorStop(0.4, rgb(P.air, (0.14+ve*0.2)*a));
    h.addColorStop(1, rgb(P.glow,0));
    ctx.fillStyle=h; ctx.beginPath(); ctx.arc(cx,cy,hr,0,6.283); ctx.fill();
    // rotating light rays
    const rays=8;
    for(let i=0;i<rays;i++){
      const ang=now*0.0006 + i*(6.283/rays);
      const len=tile*(1.6+ve*1.4)*(0.7+0.3*Math.sin(now*0.003+i));
      ctx.strokeStyle=rgb(P.glow, (0.06+ve*0.08)*a); ctx.lineWidth=tile*0.08;
      ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx+Math.cos(ang)*len, cy+Math.sin(ang)*len); ctx.stroke();
    }
    ctx.restore();

    // arch ring
    ctx.save();
    ctx.globalAlpha=a;
    const grad=ctx.createLinearGradient(cx-tile*0.6,cy-tile*0.6,cx+tile*0.6,cy+tile*0.6);
    grad.addColorStop(0,"#fffdf2"); grad.addColorStop(0.5, S.t.pal.glow); grad.addColorStop(1, S.t.pal.air);
    ctx.strokeStyle=grad; ctx.lineWidth=Math.max(3,tile*0.12); ctx.lineCap="round";
    ctx.beginPath(); ctx.arc(cx, cy+tile*0.06, tile*0.42, Math.PI, 0);
    ctx.moveTo(cx-tile*0.42, cy+tile*0.06); ctx.lineTo(cx-tile*0.42, cy+tile*0.5);
    ctx.moveTo(cx+tile*0.42, cy+tile*0.06); ctx.lineTo(cx+tile*0.42, cy+tile*0.5);
    ctx.stroke();
    ctx.restore();
  }

  function drawFirefly(now){
    const tile=layout.tile;
    let x=S.p.px, y=S.p.py;
    if(S.moving){
      const t=Math.min(1,(now-S.mAt)/230), e=ease(t);
      x=S.mStart.x+(S.mEnd.x-S.mStart.x)*e; y=S.mStart.y+(S.mEnd.y-S.mStart.y)*e;
      S.p.px=x; S.p.py=y;
      if(t>=1) completeMove();
    }
    let sq=1, st=1;
    if(S.moving){ const t=Math.min(1,(now-S.mAt)/230); const s=Math.sin(t*Math.PI); st=1+s*0.12; sq=1-s*0.10; }
    let bx=0,by=0;
    if(S.bump){ const t=Math.min(1,(now-S.bump.at)/220); const w=Math.sin(t*Math.PI)*0.32; bx=S.bump.x*w; by=S.bump.y*w; if(t>=1) S.bump=null; }
    // idle hover
    const hover=S.moving?0:Math.sin(now*0.0026)*0.05;
    const cx=originX()+(x+0.5+bx)*tile, cy=originY()+(y+0.5+by+hover)*tile;
    const pulse=0.9+Math.sin(now*0.005)*0.1;
    const wing=Math.sin(now*(S.moving?0.05:0.03))*0.22;
    S.blink=Math.max(0,S.blink-0.04);
    const vanish=S.won?Math.min(1,(now-S.winAt)/1600):0; const ve=ease(vanish);
    const bodyA=Math.max(0,1-ve), bodyS=Math.max(0.2,1-ve*0.7);

    // big lantern light (additive)
    ctx.save(); ctx.globalCompositeOperation="lighter";
    const lr=tile*(4.6+ve*2.6)*(1-S.blink*0.35);
    const lg=ctx.createRadialGradient(cx,cy,0,cx,cy,lr);
    lg.addColorStop(0, rgb(P.glow, 0.42+ve*0.3));
    lg.addColorStop(0.35, rgb(P.lit, 0.16+ve*0.12));
    lg.addColorStop(1, rgb(P.lit, 0));
    ctx.fillStyle=lg; ctx.beginPath(); ctx.arc(cx,cy,lr,0,6.283); ctx.fill();
    // vanish sparkles flying to arch
    if(vanish>0){
      for(let i=0;i<14;i++){
        const ang=now*0.004+i*0.78, rad=tile*(0.2+ve*(0.9+(i%3)*0.25));
        ctx.fillStyle=rgb(P.glow, (1-ve*0.4)*(0.25+((i%4)/4)*0.3));
        ctx.beginPath(); ctx.arc(cx+Math.cos(ang)*rad, cy+Math.sin(ang*1.3)*rad, tile*0.04, 0, 6.283); ctx.fill();
      }
    }
    ctx.restore();

    if(bodyA<=0.02) return;
    ctx.save();
    ctx.translate(cx,cy); ctx.rotate(FACING[S.facing]??0); ctx.scale(st*bodyS, sq*bodyS);
    // wings
    ctx.globalAlpha=0.55*bodyA; ctx.fillStyle="rgba(220,250,255,0.7)"; ctx.strokeStyle="rgba(255,255,255,0.4)"; ctx.lineWidth=1;
    for(const s of [-1,1]){
      ctx.save(); ctx.rotate(s*(0.55+wing));
      ctx.beginPath(); ctx.ellipse(-tile*0.08, s*tile*0.24, tile*0.15, tile*0.34, 0, 0, 6.283); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    // abdomen glow
    ctx.globalAlpha=0.9*bodyA;
    const ag=ctx.createRadialGradient(-tile*0.16,0,0,-tile*0.16,0,tile*0.55);
    ag.addColorStop(0,"#fffbe1"); ag.addColorStop(0.4, S.t.pal.lit); ag.addColorStop(1, rgb(P.lit,0));
    ctx.fillStyle=ag; ctx.beginPath(); ctx.arc(-tile*0.16,0,tile*0.55*pulse,0,6.283); ctx.fill();
    // body
    ctx.globalAlpha=bodyA; ctx.shadowColor=rgb(P.lit,0.9); ctx.shadowBlur=tile*0.5;
    const bg=ctx.createLinearGradient(-tile*0.34,0,tile*0.3,0);
    bg.addColorStop(0,"#ffe96c"); bg.addColorStop(0.45,"#5a7a68"); bg.addColorStop(1,"#1e2a2a");
    ctx.fillStyle=bg; ctx.beginPath(); ctx.ellipse(-tile*0.04,0,tile*0.32,tile*0.19,0,0,6.283); ctx.fill();
    ctx.shadowBlur=0;
    // head
    ctx.fillStyle="#172225"; ctx.beginPath(); ctx.ellipse(tile*0.24,0,tile*0.16,tile*0.14,0,0,6.283); ctx.fill();
    // antennae
    ctx.strokeStyle="rgba(255,247,210,0.7)"; ctx.lineWidth=1.2;
    ctx.beginPath();
    ctx.moveTo(tile*0.34,-tile*0.05); ctx.quadraticCurveTo(tile*0.5,-tile*0.16,tile*0.58,-tile*0.28);
    ctx.moveTo(tile*0.34,tile*0.05); ctx.quadraticCurveTo(tile*0.5,tile*0.16,tile*0.58,tile*0.28);
    ctx.stroke();
    ctx.restore();
  }

  // vignette + grain
  let grainCanvas;
  function makeGrain(){
    grainCanvas=document.createElement("canvas"); grainCanvas.width=grainCanvas.height=128;
    const g=grainCanvas.getContext("2d"); const img=g.createImageData(128,128);
    for(let i=0;i<img.data.length;i+=4){ const v=Math.random()*255; img.data[i]=img.data[i+1]=img.data[i+2]=v; img.data[i+3]=255; }
    g.putImageData(img,0,0);
  }
  function drawPost(now){
    // vignette
    const vg=ctx.createRadialGradient(layout.w/2, layout.h*0.46, layout.h*0.3, layout.w/2, layout.h*0.5, layout.h*0.95);
    vg.addColorStop(0,"rgba(0,0,0,0)"); vg.addColorStop(1,"rgba(2,4,9,0.62)");
    ctx.fillStyle=vg; ctx.fillRect(0,0,layout.w,layout.h);
    // grain
    if(grainCanvas){
      ctx.save(); ctx.globalAlpha=0.032; ctx.globalCompositeOperation="overlay";
      const ox=-(Math.floor(Math.random()*128)), oy=-(Math.floor(Math.random()*128));
      for(let x=ox;x<layout.w;x+=128) for(let y=oy;y<layout.h;y+=128) ctx.drawImage(grainCanvas,x,y);
      ctx.restore();
    }
  }

  // ---------------------------------------------------------------- loop
  function tick(now){
    const dt=Math.min(0.05,(now-last)/1000); last=now;
    preparePalette();

    if(!S.won){
      pulseCharge=Math.min(1, pulseCharge+dt*0.085);
    } else if(!S.finishShown && now-S.winAt>1650){
      S.finishShown=true; ui.finish.classList.add("show");
      setStatus(S.idx===TOTAL-1 ? COPY.gameComplete : COPY.levelComplete);
    }

    // camera follow
    const pc=playerCenterWorld();
    cam.tx=clampCamX(pc.x); cam.ty=clampCamY(pc.y);
    cam.x+=(cam.tx-cam.x)*Math.min(1,dt*6); cam.y+=(cam.ty-cam.y)*Math.min(1,dt*6);
    holdTick(now);

    // record trail
    if(S.moving){ const lastT=S.trail[S.trail.length-1]; if(!lastT||Math.hypot(lastT.x-S.p.px,lastT.y-S.p.py)>0.25) S.trail.push({x:S.p.px,y:S.p.py,at:now}); }
    while(S.trail.length && now-S.trail[0].at>2600) S.trail.shift();

    // motes update
    for(let i=motes.length-1;i>=0;i--){ const m=motes[i]; m.life-=dt*1.2; m.x+=m.vx*dt; m.y+=m.vy*dt; m.vy-=dt*0.2; if(m.life<=0) motes.splice(i,1); }

    const px=S.p.px, py=S.p.py;
    drawBackground(now);
    drawMaze(now, dt, px, py);
    drawTrail(now);
    drawArch(now);
    // event motes (additive)
    ctx.save(); ctx.globalCompositeOperation="lighter";
    for(const m of motes){ const a=clamp(m.life/m.max,0,1)*0.7; const cx=originX()+(m.x+0.5)*layout.tile, cy=originY()+(m.y+0.5)*layout.tile;
      ctx.fillStyle=rgb(hexToRgb(m.color), a); ctx.beginPath(); ctx.arc(cx,cy,layout.tile*m.r,0,6.283); ctx.fill(); }
    ctx.restore();
    drawFirefly(now);
    drawPost(now);
    updateHud();
    requestAnimationFrame(tick);
  }

  // ---------------------------------------------------------------- audio
  let audio=null, soundOn=true, musicGain=null, musicStarted=false, musicClock=0, musicTimer=null, musicStartTime=0, musicSteps=null;
  const TEMPO=68, STEP=(60/TEMPO)/2, LOOP_STEPS=32;   // gentle tempo, eighth-note grid, 4 bars
  const midi=(m)=>440*Math.pow(2,(m-69)/12);

  function initAudio(){
    const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return null;
    const ac=new AC();
    const master=ac.createGain(); master.gain.value=0.55; master.connect(ac.destination);
    const verb=ac.createConvolver(); verb.buffer=makeIR(ac, 3.2, 2.3);
    const wet=ac.createGain(); wet.gain.value=0.28; verb.connect(wet); wet.connect(master);
    // music bus — the whole bed (dry AND its reverb) is gated here, so the sound button truly mutes it
    const music=ac.createGain(); music.gain.value=0.0; music.connect(master); music.connect(verb);
    musicGain=music;
    return { ac, master, verb };
  }
  function makeIR(ac, dur, decay){
    const len=ac.sampleRate*dur; const buf=ac.createBuffer(2,len,ac.sampleRate);
    for(let ch=0;ch<2;ch++){ const d=buf.getChannelData(ch); for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,decay); }
    return buf;
  }

  // soft felt-piano-ish voice for the music bed (warm harmonic partials, gentle attack, long decay)
  function voice(freq, t, gain, dur, pan){
    if(!audio || !musicGain) return;
    const {ac}=audio;
    const out=ac.createGain();
    out.gain.setValueAtTime(0.0001, t);
    out.gain.linearRampToValueAtTime(gain, t+0.04);
    out.gain.exponentialRampToValueAtTime(0.0001, t+dur);
    const lp=ac.createBiquadFilter(); lp.type="lowpass"; lp.frequency.value=2300;
    out.connect(lp);
    const pn=ac.createStereoPanner?ac.createStereoPanner():null;
    if(pn){ pn.pan.value=pan||0; lp.connect(pn); pn.connect(musicGain); } else { lp.connect(musicGain); }
    [[1,1],[2,0.15],[3,0.06],[4,0.025]].forEach(([r,g])=>{
      const o=ac.createOscillator(); o.type="sine"; o.frequency.value=freq*r;
      const og=ac.createGain(); og.gain.value=g; o.connect(og); og.connect(out);
      o.start(t); o.stop(t+dur+0.05);
    });
  }

  // a calm looping bed in A Dorian — solo intro bar, then mostly soft chords (built from chord tones) + quiet bass
  function buildMusic(){
    // A дорийский: A-B-C-D-E-F#-G — минор с тёплой, "армянской" окраской (повышенная 6-я)
    const bars=[
      { bass:null, chord:null,        mel:[69,67,64,66] },        // такт 1: только соло-мелодия, без гармонии
      { bass:45,   chord:[57,60,64,67], mel:[69,67] },             // Am7  (i7)
      { bass:38,   chord:[62,66,69],    mel:[71,69] },             // D    (IV)
      { bass:43,   chord:[55,59,62,67], mel:[67,64] },             // G    (bVII)
    ];
    const steps=Array.from({length:LOOP_STEPS},()=>[]);

    // такт 1 — голая мелодия, разреженно, длинные ноты
    bars[0].mel.forEach((m,i)=>{
      steps[i*2].push({f:midi(m), g:0.03, d:2.6, p:0});
    });

    bars.slice(1).forEach((b,bi)=>{
      const base=(bi+1)*8;
      const c=b.chord;
      // больше аккордов, чем одиночных нот — всё строго из тонов текущего аккорда (стопкой терций = консонанс)
      steps[base+0].push({f:midi(b.bass), g:0.045, d:3.2, p:0});                                    // бас
      c.forEach((m,ci)=> steps[base+0].push({f:midi(m), g:0.013, d:3.6, p:(ci-(c.length-1)/2)*0.16})); // пад — аккорд целиком
      steps[base+2].push({f:midi(c[1]), g:0.015, d:2.2, p:-0.18});                                   // аккорд-перебор: две тоны аккорда
      steps[base+2].push({f:midi(c[2]), g:0.015, d:2.2, p:0.18});
      steps[base+4].push({f:midi(b.bass+12), g:0.02,  d:2.2, p:0});                                  // бас октавой выше
      [c[0],c[1],c[2]].forEach((m,ci)=> steps[base+4].push({f:midi(m), g:0.012, d:2.6, p:(ci-1)*0.16})); // повтор аккорда (трезвучие), тихо
      steps[base+6].push({f:midi(b.mel[1]), g:0.02,  d:2.0, p:0.1});                                 // одна мелодическая нота — ниточка линии
    });
    musicSteps=steps;
  }

  function scheduleMusic(){
    if(!audio || !musicSteps) return;
    const ac=audio.ac;
    while(musicStartTime + musicClock*STEP < ac.currentTime + 0.3){
      if(soundOn){
        const t=musicStartTime + musicClock*STEP;
        for(const n of musicSteps[musicClock % LOOP_STEPS]) voice(n.f, t, n.g*(0.85+Math.random()*0.3), n.d, n.p);
      }
      musicClock++;
    }
  }

  function startMusic(){
    if(musicStarted || !audio) return;
    musicStarted=true; buildMusic();
    musicStartTime=audio.ac.currentTime + 0.25; musicClock=0;
    musicTimer=setInterval(scheduleMusic, 45);
  }

  function rampMusic(on){ if(musicGain&&audio) musicGain.gain.setTargetAtTime(on?0.35:0.0, audio.ac.currentTime, on?0.9:0.18); }  // 0.35 = тихо по умолчанию
  function bell(freq, t, gain, dur, pan){
    if(!audio) return; const {ac,master,verb}=audio;
    const out=ac.createGain(); const pn=ac.createStereoPanner?ac.createStereoPanner():null;
    out.gain.setValueAtTime(0.0001,t); out.gain.exponentialRampToValueAtTime(gain,t+0.015); out.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    if(pn){ pn.pan.value=pan||0; out.connect(pn); pn.connect(master); pn.connect(verb); } else { out.connect(master); out.connect(verb); }
    [[1,1],[2.01,0.4],[3.03,0.16],[4.7,0.07]].forEach(([r,g])=>{ const o=ac.createOscillator(); o.type="sine"; o.frequency.value=freq*r; const og=ac.createGain(); og.gain.value=g; o.connect(og); og.connect(out); o.start(t); o.stop(t+dur+0.05); });
  }
  function sfx(type){
    if(!soundOn || !audio || audio.ac.state!=="running") return;
    const t=audio.ac.currentTime;
    if(type==="step"){ // soft wooden tick
      const o=audio.ac.createOscillator(); const g=audio.ac.createGain();
      o.type="sine"; o.frequency.setValueAtTime(420,t); o.frequency.exponentialRampToValueAtTime(180,t+0.08);
      g.gain.setValueAtTime(0.05,t); g.gain.exponentialRampToValueAtTime(0.0001,t+0.12);
      o.connect(g); g.connect(audio.master); o.start(t); o.stop(t+0.14);
    } else if(type==="bump"){
      const o=audio.ac.createOscillator(); const g=audio.ac.createGain();
      o.type="sine"; o.frequency.setValueAtTime(120,t); o.frequency.exponentialRampToValueAtTime(70,t+0.12);
      g.gain.setValueAtTime(0.09,t); g.gain.exponentialRampToValueAtTime(0.0001,t+0.16);
      o.connect(g); g.connect(audio.master); o.start(t); o.stop(t+0.18);
    } else if(type==="pulse"){
      [392,523.25,659.25,987.77].forEach((f,i)=>bell(f, t+i*0.05, 0.14-i*0.02, 1.0+i*0.1, i%2?0.2:-0.2));
    } else if(type==="win"){
      [523.25,659.25,783.99,1046.5,1318.51].forEach((f,i)=>bell(f, t+i*0.12, 0.18-i*0.02, 1.6, i%2?0.25:-0.25));
    }
  }
  function setSound(on){
    soundOn=on; ui.soundBtn.classList.toggle("on", on);
    if(on){
      if(!audio) audio=initAudio();
      if(audio){ const go=()=>{ if(audio.ac.state==="running"){ startMusic(); rampMusic(true); } }; audio.ac.resume().then(go).catch(go); }
    } else {
      rampMusic(false);
    }
  }
  function unlockAudio(){
    if(!soundOn) return;
    if(!audio) audio=initAudio();
    if(audio){ audio.ac.resume().then(()=>{ startMusic(); rampMusic(true); }).catch(()=>{}); }
  }

  // ---------------------------------------------------------------- input
  function rr(x,y,w,h,r){ r=Math.min(r,w/2,h/2); ctx.beginPath();
    ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }

  let pStart=null;
  function dirFromPoint(x,y){ // direction from a screen point toward the player (click-to-move)
    const pc=playerCenterWorld(); const ddx=x-(originX()+pc.x), ddy=y-(originY()+pc.y);
    return Math.abs(ddx)>Math.abs(ddy)? (ddx>0?"right":"left") : (ddy>0?"down":"up");
  }
  canvas.addEventListener("pointerdown", e=>{
    if(S.won || e.button>0) return;
    pStart={x:e.clientX,y:e.clientY}; canvas.setPointerCapture?.(e.pointerId);
    touchHold={x:e.clientX, y:e.clientY, at:performance.now()+HOLD_DELAY, active:false, armed:true};
  });
  canvas.addEventListener("pointermove", e=>{
    if(!touchHold) return;
    touchHold.x=e.clientX; touchHold.y=e.clientY;
    // a quick flick before the hold kicks in is a swipe, not a hold
    if(!touchHold.active && pStart && Math.hypot(e.clientX-pStart.x, e.clientY-pStart.y)>14) touchHold.armed=false;
  });
  canvas.addEventListener("pointercancel", ()=>{ touchHold=null; pStart=null; });
  canvas.addEventListener("contextmenu", e=>e.preventDefault());
  canvas.addEventListener("pointerup", e=>{
    const wasHold = touchHold && touchHold.active; touchHold=null;
    if(wasHold){ pStart=null; return; }                // it walked while held: no extra step on release
    if(!pStart||S.won){ pStart=null; return; }
    const dx=e.clientX-pStart.x, dy=e.clientY-pStart.y;
    let dir;
    if(Math.abs(dx)<8&&Math.abs(dy)<8){ dir = dirFromPoint(e.clientX, e.clientY); } // click toward player
    else { dir = Math.abs(dx)>Math.abs(dy)? (dx>0?"right":"left") : (dy>0?"down":"up"); }
    pStart=null; move(dir);
  });
  window.addEventListener("keydown", e=>{
    if(!splashGone){ e.preventDefault(); dismissSplash(); } // don't swallow the keystroke: fall through so it also moves
    if(e.key==="Enter" && S.finishShown){ e.preventDefault(); nextAction(); return; }
    const d=keyMap[e.key]; if(d){ e.preventDefault(); move(d); return; }
    if(e.key===" "){ e.preventDefault(); usePulse(); }
  });
  document.querySelectorAll("[data-dir]").forEach(b=>{
    const dir=b.dataset.dir;
    const stop=()=>{ if(held===dir) held=null; b.classList.remove("held"); };
    b.addEventListener("pointerdown", e=>{
      if(e.button>0) return;
      e.preventDefault();
      if(!splashGone) dismissSplash();
      held=dir; holdNext=performance.now()+HOLD_DELAY; b.classList.add("held");
      try{ b.setPointerCapture(e.pointerId); }catch(_){}
      move(dir);
    });
    ["pointerup","pointercancel","lostpointercapture"].forEach(t=>b.addEventListener(t, stop));
    b.addEventListener("click", e=>{ if(e.detail===0) move(dir); });   // keyboard activation of a focused button
    b.addEventListener("contextmenu", e=>e.preventDefault());           // no long-press menu on phones
  });
  window.addEventListener("blur", ()=>{ held=null; document.querySelectorAll(".pad .held").forEach(b=>b.classList.remove("held")); });
  ui.restartBtn.addEventListener("click", ()=>{ makeLevel(S.idx); });
  ui.pulseBtn.addEventListener("click", usePulse);
  ui.toast.addEventListener("click", hideToast);
  ui.toastClose.addEventListener("click", e=>{ e.stopPropagation(); hideToast(); });
  ui.soundBtn.addEventListener("click", ()=> setSound(!soundOn));
  ui.nextBtn.addEventListener("click", nextAction);
  window.addEventListener("resize", ()=>{ computeLayout(); positionToast(); });
  window.addEventListener("pointerdown", unlockAudio, {once:true});
  window.addEventListener("keydown", unlockAudio, {once:true});

  // ---------------------------------------------------------------- boot
  const splash=document.getElementById("splash");
  function dismissSplash(){
    if(splashGone) return; splashGone=true;
    splash.classList.add("gone");
    setTimeout(()=>{ splash.style.display="none"; }, 660);
    unlockAudio();   // first user gesture -> start the gentle music
    setTimeout(()=>{ if(S && S.idx===0) showToast(); }, 1100);   // onboard the lantern on level 1
  }
  splash.addEventListener("click", e=>{
    const already=splashGone;
    dismissSplash();
    if(!already) move(dirFromPoint(e.clientX, e.clientY)); // first click both dismisses the intro and moves the firefly
  });
  setTimeout(dismissSplash, 4600);

  makeGrain(); seedAmbient();
  makeLevel(0); computeLayout();
  { const c=playerCenterWorld(); cam.x=cam.tx=clampCamX(c.x); cam.y=cam.ty=clampCamY(c.y); }
  setSound(true);
  requestAnimationFrame(tick);
})();

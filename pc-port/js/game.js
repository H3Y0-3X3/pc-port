'use strict';
/* Ядро: рендер, лобби-сцена, игрок, стрельба, камера, волны. */
(function(G){

const S = G.S = {mode:'lobby', enemies:[], scene:null, cam:null, time:0, score:0, kills:0, earned:0};
G.input = {moveX:0, moveZ:0, lookX:0, lookY:0, fire:false, jump:false, reload:false, swap:false, nade:false};
G.VIEWS = ['От 3-го лица','От 1-го лица','Сверху'];
let nades = [], barrels = [], nadeMat = null, rockets = [];
let vmScene = null, vmCam = null;

let renderer = null, L = null, P = null, last = 0;
const V = {};
const SHOULDER = 0.8, DIST = 4.3;

function U(name){
  const f = G.ui && G.ui[name];
  if(f) f.apply(null, Array.prototype.slice.call(arguments,1));
}
const clamp = function(v,a,b){ return v < a ? a : (v > b ? b : v); };

function raySphere(o, d, cx, cy, cz, r){
  const ox = o.x-cx, oy = o.y-cy, oz = o.z-cz;
  const b = ox*d.x + oy*d.y + oz*d.z, c = ox*ox + oy*oy + oz*oz - r*r;
  const disc = b*b - c;
  if(disc < 0) return -1;
  const sq = Math.sqrt(disc);
  let t = -b - sq;
  if(t < 0) t = -b + sq;
  return t < 0 ? -1 : t;
}

/* ---------- запуск ---------- */
G.init = function(){
  if(!window.THREE) return false;
  try{
    renderer = new THREE.WebGLRenderer({canvas:document.getElementById('gl'), antialias:true, powerPreference:'high-performance'});
  }catch(e){ return false; }
  V.o = new THREE.Vector3(); V.d = new THREE.Vector3(); V.m = new THREE.Vector3(); V.h = new THREE.Vector3();
  V.cam = new THREE.Vector3(); V.piv = new THREE.Vector3(); V.dir = new THREE.Vector3();

  S.scene = new THREE.Scene();
  S.map = G.theme = G.save.map;
  G.buildArena(S.scene, S.map);
  G.fx.init(S.scene);
  S.cam = new THREE.PerspectiveCamera(66, 1, 0.1, 500);
  S.cam.rotation.order = 'YXZ';
  S.camPos = new THREE.Vector3();

  P = S.P = {
    pos:new THREE.Vector3(), vx:0, vz:0, vy:0, yaw:0, pitch:0, hp:100, maxhp:100, grounded:true,
    hero:null, phase:0, sf:0, kick:0, wk:0, bloom:0, ammo:{}, list:['pistol'], wi:0, wid:'pistol', w:G.WEAPONS.pistol,
    fireCd:0, reloading:false, reloadT:0, lastHit:-99, flashT:0
  };
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.55,14), new THREE.MeshBasicMaterial({color:0x000000, transparent:true, opacity:0.35, depthWrite:false}));
  shadow.rotation.x = -Math.PI/2; shadow.visible = false;
  S.scene.add(shadow); P.shadow = shadow;

  buildLobby();
  /* оружие в руках рисуется отдельным слоем: не проваливается в стены и не раздувается при прицеле */
  vmScene = new THREE.Scene();
  vmScene.add(new THREE.HemisphereLight(0xdfe8ff, 0x4a3a30, 0.9));
  const vl = new THREE.DirectionalLight(0xffffff, 0.75); vl.position.set(-1,2,1.5); vmScene.add(vl);
  vmCam = new THREE.PerspectiveCamera(66, 1, 0.05, 20);
  buildBarrels();
  S.scene.add(S.cam);
  G.setQuality(G.save.quality);
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', function(){ if(document.hidden && S.mode === 'play') G.pause(); });
  G.previewMap(G.save.map);
  G.refreshPreview();
  last = performance.now();
  requestAnimationFrame(loop);
  return true;
};

G.setQuality = function(q){
  const dpr = window.devicePixelRatio || 1;
  renderer.setPixelRatio(q === 'low' ? 1 : (q === 'high' ? Math.min(dpr,2) : Math.min(dpr,1.5)));
  resize();
};

function resize(){
  const w = window.innerWidth, h = window.innerHeight, asp = w/h;
  renderer.setSize(w, h, false);
  S.cam.aspect = asp; S.cam.fov = asp < 1 ? 80 : 66; S.cam.updateProjectionMatrix();
  L.cam.aspect = asp; L.cam.updateProjectionMatrix();
  if(vmCam){ vmCam.aspect = asp; vmCam.fov = asp < 1 ? 80 : 66; vmCam.updateProjectionMatrix(); }
  if(L.inspect){
    L.pivot.position.x = 0;
    const d = Math.max(3.4, 1.55/(0.315*asp));
    L.cam.position.set(0,1.15,d); L.cam.lookAt(0,1.15,0);
  } else
  /* на главной модель по центру, в разделах уходит вправо (или вверх в портрете) */
  if(asp > 1.15){ L.pivot.position.x = L.center ? 0.25 : Math.min(2.3, asp*1.08); L.cam.position.set(0,1.3,6.2); L.cam.lookAt(0,1.0,0); }
  else { L.pivot.position.x = 0; L.cam.position.set(0,1.0,9.2); L.cam.lookAt(0,L.center ? 0.2 : -0.7,0); }
}

/* ---------- лобби ---------- */
function buildLobby(){
  const sc = new THREE.Scene();
  sc.background = new THREE.Color(0x0b1119);
  sc.fog = new THREE.Fog(0x0b1119, 8, 26);
  sc.add(new THREE.HemisphereLight(0x9fb4d8, 0x1a1f2b, 0.95));
  const key = new THREE.DirectionalLight(0xfff0d8, 0.9); key.position.set(3,5,4); sc.add(key);
  const rim = new THREE.DirectionalLight(0x6fa8ff, 0.8); rim.position.set(-4,3,-3); sc.add(rim);
  const pivot = new THREE.Group(); sc.add(pivot);
  const plat = new THREE.Mesh(new THREE.CylinderGeometry(1.5,1.7,0.2,28), G.lmat('#1f2b3b'));
  plat.position.y = -0.1; pivot.add(plat);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.42,0.03,6,48), new THREE.MeshBasicMaterial({color:0xffb300}));
  ring.rotation.x = Math.PI/2; ring.position.y = 0.012; pivot.add(ring);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80,80), G.lmat('#0f151e'));
  floor.rotation.x = -Math.PI/2; floor.position.y = -0.21; sc.add(floor);
  const cubes = [];
  for(let i=0;i<9;i++){
    const a = i/9*Math.PI*2, r = 5 + (i%3)*1.6;
    const c = G.box(0.5,0.5,0.5,G.lmat(i%2 ? '#1c2736' : '#2a3a52'),Math.cos(a)*r,0.2+(i%4)*0.8,Math.sin(a)*r-2);
    sc.add(c); cubes.push(c);
  }
  L = {scene:sc, cam:new THREE.PerspectiveCamera(35,1,0.1,100), pivot:pivot, plat:plat, ring:ring, floor:floor, hero:null, cubes:cubes, t:0};
}

/* cfg: {show:'hero'|'gun'|'set', hero, wid, look, set, wrap} */
G.refreshPreview = function(cfg){
  const sv = G.save;
  cfg = cfg || {};
  if(L.hero){ L.pivot.remove(L.hero.root); L.hero.dispose(); }
  let H, focus = null;
  const holder = function(root, wid, look, y, size){
    const w = G.buildWeapon(wid, look), hold = new THREE.Group(), def = G.WEAPONS[wid];
    const short = def.slot !== 'primary';
    w.group.position.z = -w.center;
    hold.add(w.group); hold.rotation.y = Math.PI/2; hold.scale.setScalar(size || (short ? (def.melee ? 2.3 : 3.2) : 1.65));
    hold.position.y = y; root.add(hold);
    return hold;
  };
  if(cfg.show === 'hands'){
    const root = new THREE.Group(), hold = new THREE.Group(), grip = G.buildGrip(cfg.wid || sv.primary, cfg.hands, sv.hero, false), w = grip.weapon;
    w.group.position.z = -w.center; grip.arms.position.z = -w.center;
    hold.add(w.group); hold.add(grip.arms);
    hold.rotation.y = 0.95; hold.scale.setScalar(1.75); hold.position.y = 1.25; root.add(hold);
    focus = hold;
    H = {root:root, tick:grip.tick, dispose:function(){ G.disposeMats(root); }};
  } else if(cfg.show === 'gun' || cfg.show === 'set'){
    const root = new THREE.Group();
    if(cfg.show === 'gun') focus = holder(root, cfg.wid, cfg.look, 1.15);
    else {
      const wrap = cfg.wrap || 'normal';
      holder(root, 'sn_'+cfg.set, {skin:'std', wrap:wrap, attach:''}, 1.85, 1.5);
      holder(root, 'kn_'+cfg.set, {skin:'std', wrap:wrap, attach:''}, 1.15, 1.8);
      holder(root, sv.secondary, {skin:sv.skins[sv.secondary]||'std', wrap:'normal', attach:cfg.set, attachWrap:wrap}, 0.55, 2.3);
    }
    H = {root:root, dispose:function(){ G.disposeMats(root); }};
  } else {
    const wid = cfg.wid || sv.primary;
    H = G.buildHero(cfg.hero || sv.hero);
    H.setWeapon(G.ownsWeapon(wid) ? wid : 'smg');
    H.pose(0, 0, -0.12);
  }
  L.pivot.add(H.root);
  L.hero = H; L.spin = !!cfg.show;
  L.focus = focus || H.root;
};
G.lobbyLayout = function(center){ if(L){ L.center = center; resize(); } };
/* пока идёт меню, арена не видна: перестраиваем при старте */
G.previewMap = function(id){
  const m = G.byId(G.MAPS, id);
  L.scene.background.set(m.col[0]).multiplyScalar(0.3); L.scene.fog.color.copy(L.scene.background);
};
G.lobbySpin = function(dx, dy){
  if(!L) return;
  if(L.inspect){
    L.touched = L.t;
    L.focus.rotation.y += dx*0.012;
    L.focus.rotation.x = clamp(L.focus.rotation.x + (dy||0)*0.008, -1.1, 1.1);
  } else L.pivot.rotation.y += dx*0.012;
};
/* осмотр в меню: без подиума, камера по центру, крутим пальцем */
G.lobbyInspect = function(on){
  L.inspect = on; L.touched = -9;
  L.plat.visible = L.ring.visible = L.floor.visible = !on;
  L.cubes.forEach(function(c){ c.visible = !on; });
  L.pivot.rotation.y = 0;
  resize();
};

function updateLobby(dt){
  L.t += dt;
  G.neonTick(L.t);
  if(L.hero.tick) L.hero.tick(L.t);
  if(!L.inspect) L.pivot.rotation.y += dt*(L.spin ? 0.6 : 0.28);
  else if(L.t - L.touched > 2) L.focus.rotation.y += dt*0.5;
  L.hero.root.position.y = Math.sin(L.t*1.6)*0.01;
  for(let i=0;i<L.cubes.length;i++){ L.cubes[i].rotation.y += dt*0.3; L.cubes[i].position.y += Math.sin(L.t+i)*0.002; }
}

/* ---------- вид от первого лица ---------- */
function removeViewModel(){
  if(P.vm){ vmScene.remove(P.vm.g); G.disposeMats(P.vm.g); P.vm = null; }
}
function buildViewModel(){
  removeViewModel();
  const g = new THREE.Group(), grip = G.buildGrip(P.wid, G.save.hands, G.save.hero, vmCam.aspect < 1), w = grip.weapon;
  const spin = new THREE.Group(), arms = grip.arms;
  const c = w.center;
  spin.rotation.order = 'ZYX';
  spin.position.z = c; w.group.position.z = -c;
  spin.add(w.group); g.add(spin); g.add(arms);
  vmScene.add(g);
  P.vm = {g:g, spin:spin, arms:arms, muzzle:w.muzzle, flash:w.flash, top:w.top, center:c, len:w.len, barrels:w.spin, tick:grip.tick};
}

/* кадры осмотра: [время, x, y, наклон, поворот, крен] */
const INSPECT_GUN = [[0,0,0,0,0,0],[0.55,0,-0.05,0.12,1.35,0.08],[1.6,0,-0.03,0.42,1.75,-0.18],[2.4,0,-0.05,0.1,-1.35,0.3],[3.3,0,-0.02,-0.25,-1.7,0.55],[4.0,0,0,0,0,0]];
const INSPECT_KNIFE = [[0,0,0,0,0,0],[0.4,0,-0.04,0.15,1.4,0],[1.1,0,-0.03,0.5,1.5,0.35],[1.75,0,0.07,0.1,1.45,6.283],[2.5,0,-0.03,0.2,-1.4,6.283],[3.2,0,0,0,0,6.283]];
function inspectFrame(t){
  const keys = P.w.melee ? INSPECT_KNIFE : INSPECT_GUN;
  let i = 1;
  while(i < keys.length-1 && keys[i][0] < t) i++;
  const a = keys[i-1], b = keys[i];
  let k = clamp((t - a[0])/(b[0] - a[0]), 0, 1);
  k = k*k*(3-2*k);
  const r = [];
  for(let n=1;n<6;n++) r.push(a[n] + (b[n]-a[n])*k);
  /* насколько оружие вынесено в центр экрана: 0 у бедра, 1 перед глазами */
  const edge = Math.min(1, t/0.45, (keys[keys.length-1][0] - t)/0.55);
  r.push(clamp(edge, 0, 1));
  return r;
}
function inspectLength(){ return (P.w.melee ? INSPECT_KNIFE : INSPECT_GUN)[P.w.melee ? INSPECT_KNIFE.length-1 : INSPECT_GUN.length-1][0]; }
function stopInspect(){ P.insp = -1; }
G.inspect = function(){
  if(S.mode !== 'play' || P.reloading) return;
  if(P.zoom){ P.zoom = false; U('zoom', false); }
  P.insp = 0;
  G.sfx('inspect');
};

function placeViewModel(){
  const vm = P.vm; if(!vm) return;
  const bob = P.sf*0.012;
  const bx = vmCam.aspect < 1 ? 0.13 : 0.22, by = -0.138, bz = -0.5;
  let x = bx, y = by, z = bz + P.wk*0.6, rx = P.wk*0.8, ry = 0, rz = 0;
  vm.spin.rotation.set(0,0,0); vm.arms.visible = true;
  if(P.insp >= 0){
    const f = inspectFrame(P.insp), e = f[5];
    const tanH = Math.tan(vmCam.fov*Math.PI/360);
    const dist = Math.max(0.55, vm.len*0.64/(tanH*vmCam.aspect));
    x = bx*(1-e); y = by*(1-e) + f[1]*e; z = bz*(1-e) + (-dist - vm.center)*e;
    rx = 0; vm.spin.rotation.set(f[2], f[3], f[4]); vm.arms.visible = e < 0.15;
  } else if(P.zoom){
    x = 0; y = -(vm.top + 0.05); z = -0.56 + P.wk*0.4; rx = P.wk*0.3;
  } else {
    x += Math.sin(P.phase)*bob; y -= Math.abs(Math.cos(P.phase))*bob;
    if(P.reloading){ y -= 0.14; rx = -0.5; rz = 0.4; }
  }
  if(P.w.melee && P.insp < 0){
    const k = Math.sin(P.swing*Math.PI);
    x -= k*0.3; rx = 0.35 - k*1.1; ry = k*1.1; rz = -k*0.7;
  }
  vm.g.position.set(x,y,z);
  vm.g.rotation.set(rx,ry,rz);
  vm.g.visible = !(P.zoom && P.w.scope);
}
function setFov(){
  const base = window.innerWidth < window.innerHeight ? 80 : 66;
  const fov = P.zoom ? base/P.w.zoom : base;
  if(Math.abs(S.cam.fov - fov) > 0.3){ S.cam.fov += (fov - S.cam.fov)*0.3; S.cam.updateProjectionMatrix(); }
}
G.nextView = function(){
  G.save.view = (G.save.view + 1) % G.VIEWS.length; G.persist();
  P.zoom = false; stopInspect();
  U('zoom', false);
  U('view', G.save.view);
};
G.pickSlot = function(i){ if(S.mode === 'play' && i !== P.wi && P.list[i]) equip(i); };
G.toggleZoom = function(){ if(S.mode === 'play' && !P.w.melee){ P.zoom = !P.zoom; stopInspect(); U('zoom', P.zoom); } };
/* при прицеливании и осмотре камера всегда от первого лица */
function curView(){ return P.zoom || P.insp >= 0 ? 1 : G.save.view; }

/* ---------- гранаты и бочки ---------- */
function explode(x,y,z,radius,dmg){
  G.fx.burst(x,y+0.3,z,0xffa030,26,11,0.8,0.22);
  G.fx.burst(x,y+0.3,z,0x555555,14,6,1.1,0.3);
  G.sfx('boom');
  S.enemies.slice().forEach(function(e){
    if(e.dead) return;
    const d = Math.hypot(e.pos.x-x, e.pos.z-z);
    if(d < radius) G.hurtEnemy(e, dmg*(1 - d/radius*0.6), false);
  });
  if(Math.hypot(P.pos.x-x, P.pos.z-z) < radius*0.6) G.hurtPlayer(18);
  P.kick += 0.03;
  barrels.forEach(function(b){
    if(b.alive && Math.hypot(b.x-x, b.z-z) < radius*0.8){ b.fuse = 0.12; b.alive = false; }
  });
}
function throwNade(){
  if(P.nades <= 0 || P.nadeCd > 0) return;
  P.nades--; P.nadeCd = 0.7;
  if(!nadeMat) nadeMat = G.pmat('#3f5a2a');
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.16,8,6), nadeMat);
  m.position.set(P.pos.x, P.pos.y+1.5, P.pos.z); S.scene.add(m);
  const pitch = curView() === 2 ? 0 : P.pitch;
  const cp = Math.cos(pitch);
  nades.push({m:m, t:1.3, vx:-Math.sin(P.yaw)*cp*13, vy:Math.sin(pitch)*13+4.5, vz:-Math.cos(P.yaw)*cp*13});
  U('nades', P.nades);
}
function updateNades(dt){
  for(let i=nades.length-1;i>=0;i--){
    const n = nades[i], p = n.m.position;
    n.t -= dt; n.vy -= 19*dt;
    const ox = p.x, oz = p.z;
    p.x += n.vx*dt; p.y += n.vy*dt; p.z += n.vz*dt;
    const gnd = G.groundAt(p.x, p.z, p.y, 0.5) + 0.16;
    if(p.y < gnd){ p.y = gnd; n.vy *= -0.4; n.vx *= 0.65; n.vz *= 0.65; }
    const bx = p.x, bz = p.z;
    G.resolveCircle(p, 0.16, p.y, 0);
    if(Math.abs(p.x-bx) > 1e-4) n.vx = -(p.x-ox)/Math.max(dt,0.001)*0.3;
    if(Math.abs(p.z-bz) > 1e-4) n.vz = -(p.z-oz)/Math.max(dt,0.001)*0.3;
    n.m.rotation.x += dt*9;
    if(n.t <= 0){ S.scene.remove(n.m); n.m.geometry.dispose(); nades.splice(i,1); explode(p.x,p.y,p.z,6,190); }
  }
  barrels.forEach(function(b){
    if(b.fuse > 0){
      b.fuse -= dt;
      if(b.fuse <= 0){ b.g.visible = false; b.respawn = 25; explode(b.x,0.6,b.z,5.5,160); }
    } else if(b.respawn > 0){
      b.respawn -= dt;
      if(b.respawn <= 0){ b.alive = true; b.g.visible = true; }
    }
  });
}
function buildBarrels(){
  barrels.forEach(function(b){ S.scene.remove(b.g); G.disposeMats(b.g); });
  const K = G.P, red = G.pmat('#c0291f'), rim = G.pmat('#2a2d33'), yel = G.pmat('#ffb300','#553800');
  const spots = [[7,-3],[-8,4],[3,15],[-4,-16],[18,6],[-19,-7],[12,24],[-24,14]];
  barrels = spots.map(function(s){
    const g = new THREE.Group();
    K.cyl(g,0.45,0.45,1.15,red,0,0.58,0,14);
    [0.08,0.4,0.78,1.12].forEach(function(y){ K.cyl(g,0.475,0.475,0.06,rim,0,y,0,14); });
    K.cyl(g,0.458,0.458,0.16,yel,0,0.59,0,14);
    g.position.set(s[0],0,s[1]);
    G.resolveCircle(g.position, 0.6, 0, 0);
    G.bake(g); S.scene.add(g);
    return {g:g, x:g.position.x, z:g.position.z, alive:true, fuse:0, respawn:0};
  });
}
function launchRocket(from, o, dir, dist){
  const K = G.P, m = new THREE.Group();
  K.tube(m,0.07,0.34,G.pmat('#4a5a32'),0,0,0); K.cone(m,0.09,0.18,G.pmat('#d0502a','#501000'),0,0,-0.25,10).rotation.x = -Math.PI/2;
  m.position.copy(from);
  const to = new THREE.Vector3().copy(o).addScaledVector(dir, Math.max(3, dist));
  const v = to.clone().sub(from).normalize();
  m.lookAt(from.x - v.x, from.y - v.y, from.z - v.z);
  S.scene.add(m);
  rockets.push({m:m, v:v, t:3});
}
function updateRockets(dt){
  for(let i=rockets.length-1;i>=0;i--){
    const r = rockets[i], p = r.m.position, step = 34*dt;
    let hit = G.rayWorld(p, r.v, step) < step;
    for(let j=0;j<S.enemies.length && !hit;j++){
      const e = S.enemies[j]; if(e.dead) continue;
      const sp = G.enemySpheres(e);
      for(let k=0;k<sp.length;k++){
        const t = raySphere(p, r.v, sp[k].x, sp[k].y, sp[k].z, sp[k].r + 0.3);
        if(t >= 0 && t <= step){ hit = true; break; }
      }
    }
    r.t -= dt;
    if(hit || r.t <= 0){
      S.scene.remove(r.m); G.disposeMats(r.m); rockets.splice(i,1);
      explode(p.x, Math.max(0.3, p.y), p.z, 6, G.WEAPONS.rpg.dmg);
    } else {
      p.addScaledVector(r.v, step);
      G.fx.burst(p.x, p.y, p.z, 0xffa030, 1, 1, 0.25, 0.14);
    }
  }
}
function resetProps(){
  rockets.forEach(function(r){ S.scene.remove(r.m); G.disposeMats(r.m); });
  rockets = [];
  nades.forEach(function(n){ S.scene.remove(n.m); n.m.geometry.dispose(); });
  nades = [];
  barrels.forEach(function(b){ b.alive = true; b.fuse = 0; b.respawn = 0; b.g.visible = true; });
}

/* ---------- игра ---------- */
function equip(idx){
  const sv = G.save;
  P.wi = idx; P.wid = P.list[idx]; P.w = G.WEAPONS[P.wid];
  P.hero.setWeapon(P.wid);
  P.swing = 0;
  P.reloading = false; P.fireCd = 0.25; P.zoom = false; P.insp = -1; P.spinV = 0; P.clock = P.clock || 0;
  buildViewModel();
  U('zoom', false);
  U('reloadBar', -1);
  U('ammo', P.ammo[P.wid], P.w.mag);
  U('slots', P.list, idx);
}

G.startGame = function(){
  const sv = G.save;
  G.clearEnemies(); G.fx.clear();
  if(P.hero){ S.scene.remove(P.hero.root); P.hero.dispose(); }
  P.hero = G.buildHero(sv.hero);
  resetProps();
  P.nades = 3; P.nadeCd = 0; P.zoom = false;
  S.scene.add(P.hero.root);
  P.hero.root.rotation.order = 'YXZ'; P.hero.root.rotation.x = 0; P.hero.root.visible = true;
  P.list = [sv.primary, sv.secondary, sv.knife].map(function(id, i){
    return G.WEAPONS[id] && G.ownsWeapon(id) ? id : ['smg','pistol','knife'][i];
  });
  P.ammo = {};
  P.list.forEach(function(id){ P.ammo[id] = G.WEAPONS[id].mag || 0; });
  const idx = 0;
  S.diff = G.DIFFS[sv.diff] || G.DIFFS[1];
  G.theme = sv.map;
  if(S.map !== sv.map){ S.map = sv.map; G.buildArena(S.scene, S.map); buildBarrels(); }
  P.pos.set(0,0,6); P.vx = P.vz = P.vy = 0; P.yaw = 0; P.pitch = 0.05; P.kick = 0; P.wk = 0; P.bloom = 0;
  P.hp = P.maxhp = 100; P.lastHit = -99; P.phase = 0; P.sf = 0; P.grounded = true;
  P.shadow.visible = true;
  S.time = 0; S.score = 0; S.kills = 0; S.earned = 0; S.overT = 0;
  S.W = {n:0, queue:[], state:'break', timer:1.4, spawnT:0, maxAlive:8};
  const inp = G.input; inp.moveX = inp.moveZ = inp.lookX = inp.lookY = 0; inp.fire = inp.jump = inp.reload = inp.swap = inp.nade = false;
  S.mode = 'play';
  equip(idx);
  U('hp', P.hp, P.maxhp); U('score', 0); U('coins'); U('wave', 0); U('left', 0);
  U('showHud', true);
  U('view', sv.view); U('nades', P.nades);
  U('banner', 'ПРИГОТОВЬСЯ', G.byId(G.MAPS, S.map).name + ' · ' + S.diff.name, 1600);
  G.audioInit();
};

G.pause = function(){
  if(S.mode !== 'play') return;
  S.mode = 'pause';
  const inp = G.input; inp.fire = false; inp.moveX = inp.moveZ = 0;
  U('pauseCard');
};
G.resume = function(){
  if(S.mode !== 'pause') return;
  S.mode = 'play'; last = performance.now();
  U('closeOverlay');
};
G.toMenu = function(){
  S.mode = 'lobby';
  G.clearEnemies(); G.fx.clear(); resetProps();
  if(P.hero){ S.scene.remove(P.hero.root); P.hero.dispose(); P.hero = null; }
  removeViewModel();
  P.shadow.visible = false;
  U('showHud', false);
  U('closeOverlay');
  U('showLobby');
  G.refreshPreview();
};

G.hurtPlayer = function(d){
  if(S.mode !== 'play') return;
  d *= S.diff.dmg; P.hp -= d; P.lastHit = S.time; P.kick += 0.03;
  U('damage');
  G.sfx('hurt');
  try{ if(navigator.vibrate) navigator.vibrate(40); }catch(e){}
  if(P.hp <= 0){ P.hp = 0; U('hp', 0, P.maxhp); gameOver(); return; }
  U('hp', P.hp, P.maxhp);
};
G.healPlayer = function(n){
  P.hp = Math.min(P.maxhp, P.hp + n);
  U('hp', P.hp, P.maxhp);
};

function gameOver(){
  const sv = G.save;
  S.mode = 'over'; S.overT = 0;
  if(P.vm) P.vm.g.visible = false;
  P.hero.root.visible = true;
  const wasFirst = curView() === 1;
  P.zoom = false; P.insp = -1; U('zoom', false);
  S.cam.fov = vmCam.fov; S.cam.updateProjectionMatrix();
  if(wasFirst){ S.cam.position.set(P.pos.x + Math.sin(P.yaw)*4, P.pos.y+3, P.pos.z + Math.cos(P.yaw)*4); S.cam.rotation.set(-0.45,P.yaw,0); }
  G.input.fire = false;
  const newBest = S.score > sv.best;
  if(newBest) sv.best = S.score;
  if(S.W.n > sv.bestWave) sv.bestWave = S.W.n;
  G.persist();
  U('over', {score:S.score, wave:S.W.n, kills:S.kills, coins:S.earned, best:newBest});
}

G.onKill = function(e, head){
  const sv = G.save, d = e.def;
  S.score += Math.round(d.pts*(head ? 1.5 : 1));
  S.kills++; sv.kills = (sv.kills||0) + 1;
  const gain = Math.round(d.coins*S.diff.coin);
  sv.coins += gain; S.earned += gain;
  G.fx.burst(e.pos.x, e.pos.y + 1, e.pos.z, e.type === 'drone' ? 0xffd27a : 0xb3261e, 10, 6, 0.6, 0.12);
  G.sfx('kill');
  U('score', S.score); U('coins');
  if(Math.random() < (e.type === 'boss' ? 1 : (e.type === 'brute' ? 0.7 : 0.1))) G.fx.dropMedkit(e.pos.x, e.pos.z);
};

/* ---------- стрельба ---------- */
function startReload(){
  if(P.w.melee || P.reloading || P.ammo[P.wid] >= P.w.mag) return;
  stopInspect();
  P.reloading = true; P.reloadT = P.w.reload;
  G.sfx('reload');
}

function slash(){
  const w = P.w;
  P.fireCd = w.rof; P.swing = 1;
  G.sfx('knife');
  let hit = false;
  S.enemies.slice().forEach(function(e){
    if(e.dead) return;
    const dx = e.pos.x-P.pos.x, dz = e.pos.z-P.pos.z, d = Math.hypot(dx,dz);
    let a = Math.atan2(-dx,-dz) - P.yaw; a = Math.atan2(Math.sin(a), Math.cos(a));
    if(d < w.range + e.def.r && Math.abs(a) < 1.1 && Math.abs(e.pos.y - P.pos.y) < 3.8){
      G.hurtEnemy(e, w.dmg, false); hit = true;
      G.fx.burst(e.pos.x, e.pos.y + (e.def.fly ? 0 : e.def.s), e.pos.z, 0xc0392b, 7, 5, 0.4, 0.09);
    }
  });
  barrels.forEach(function(b){ if(b.alive && Math.hypot(b.x-P.pos.x, b.z-P.pos.z) < w.range){ b.alive = false; b.fuse = 0.5; } });
  if(hit){ G.sfx('hit'); U('hit', false); }
}
function fire(){
  const w = P.w, wid = P.wid;
  if(w.melee){ slash(); return; }
  if(P.ammo[wid] <= 0){ G.sfx('empty'); startReload(); P.fireCd = 0.25; return; }
  P.ammo[wid]--; P.fireCd = w.rof;
  U('ammo', P.ammo[wid], w.mag);
  const view = curView();
  const o = view === 2 ? V.o.set(P.pos.x, P.pos.y+1.3, P.pos.z) : V.o.copy(S.camPos);
  const moving = (P.sf > 0.3 ? 1.35 : 1) * (P.zoom ? 0.35 : 1);
  const spr = w.spread * (1 + P.bloom*2) * (P.grounded ? 1 : 1.7) * moving;
  P.bloom = Math.min(1, P.bloom + (w.pellets > 1 ? 0.6 : 0.1));
  let basePitch = P.pitch + P.kick;
  if(view === 2){
    basePitch = 0;
    let bd = w.range;
    S.enemies.forEach(function(e){
      if(e.dead) return;
      const dx = e.pos.x-o.x, dz = e.pos.z-o.z, d = Math.hypot(dx,dz);
      let a = Math.atan2(-dx,-dz) - P.yaw; a = Math.atan2(Math.sin(a), Math.cos(a));
      if(d < bd && Math.abs(a) < 0.2){ bd = d; basePitch = Math.atan2(e.pos.y + (e.def.fly ? 0 : 1.1*e.def.s) - o.y, d); }
    });
  }
  const assist = G.save.aim;
  const src = view === 1 ? P.vm : P.hero;
  src.muzzle.getWorldPosition(V.m);
  if(view === 1){
    /* слой с оружием живёт в координатах камеры */
    S.cam.updateMatrixWorld();
    if(P.zoom) V.m.set(0,-0.08,-0.9);
    V.m.applyMatrix4(S.cam.matrixWorld);
  }
  if(w.rocket){
    const cp = Math.cos(basePitch);
    V.d.set(-Math.sin(P.yaw)*cp, Math.sin(basePitch), -Math.cos(P.yaw)*cp);
    let dist = G.rayWorld(o, V.d, w.range);
    S.enemies.forEach(function(e){
      if(e.dead) return;
      G.enemySpheres(e).forEach(function(s){ const t = raySphere(o, V.d, s.x, s.y, s.z, s.r + 0.2); if(t >= 0 && t < dist) dist = t; });
    });
    launchRocket(V.m, o, V.d, dist);
    P.kick += w.recoil; P.wk = 0.14;
    G.sfx(w.snd);
    if(P.ammo[wid] <= 0) startReload();
    return;
  }
  let anyHit = false, anyHead = false;
  for(let k=0;k<w.pellets;k++){
    const yw = P.yaw + (Math.random()*2-1)*spr, pt = basePitch + (Math.random()*2-1)*spr, cp = Math.cos(pt);
    V.d.set(-Math.sin(yw)*cp, Math.sin(pt), -Math.cos(yw)*cp);
    let bestT = G.rayWorld(o, V.d, w.range), hitE = null, head = false;
    let barrel = null;
    for(let i=0;i<barrels.length;i++){
      const b = barrels[i]; if(!b.alive) continue;
      const t = raySphere(o, V.d, b.x, 0.65, b.z, 0.62);
      if(t >= 0 && t < bestT){ bestT = t; barrel = b; }
    }
    const through = [];
    for(let i=0;i<S.enemies.length;i++){
      const e = S.enemies[i];
      if(e.dead || e.spawnT > 0.35) continue;
      const sp = G.enemySpheres(e);
      for(let j=0;j<sp.length;j++){
        const s = sp[j];
        const dd = Math.hypot(s.x-o.x, s.y-o.y, s.z-o.z);
        const inf = assist ? (0.16 + dd*0.0045) * (w.pellets > 1 ? 0.5 : 1) : 0;
        const t = raySphere(o, V.d, s.x, s.y, s.z, s.r + inf);
        if(t >= 0 && w.pierce){
          if(t < bestT){
            const prev = through.find(function(q){ return q.e === e; });
            if(!prev) through.push({e:e, head:s.head}); else prev.head = prev.head || s.head;
          }
        } else if(t >= 0 && t < bestT){ bestT = t; hitE = e; head = s.head; barrel = null; }
      }
    }
    V.h.copy(o).addScaledVector(V.d, bestT);
    G.fx.tracer(V.m, V.h, w.tracer);
    if(barrel){ barrel.alive = false; barrel.fuse = 0.05; anyHit = true; }
    through.forEach(function(q){
      G.hurtEnemy(q.e, w.dmg*(q.head ? 2 : 1), q.head);
      G.fx.burst(q.e.pos.x, q.e.pos.y+1.1, q.e.pos.z, 0xc0392b, 6, 4, 0.4, 0.1);
      anyHit = true; anyHead = anyHead || q.head;
    });
    if(hitE){
      let dmg = w.dmg * (head ? 2 : 1);
      if(w.pellets > 1) dmg *= 1 - 0.65*Math.min(1, bestT/w.range);
      G.hurtEnemy(hitE, dmg, head);
      G.fx.burst(V.h.x, V.h.y, V.h.z, hitE.type === 'drone' ? 0xffd27a : 0xc0392b, 4, 4, 0.35, 0.08);
      anyHit = true; anyHead = anyHead || head;
    } else if(bestT < w.range - 0.01){
      G.fx.burst(V.h.x, Math.max(0.06, V.h.y), V.h.z, 0xcfd6e0, 2, 3, 0.3, 0.06);
    }
  }
  src.flash.visible = true; src.flash.rotation.z = Math.random()*3; P.flashT = 0.05;
  P.kick += w.recoil; P.wk = Math.min(0.14, P.wk + w.recoil*3);
  G.sfx(w.snd);
  if(anyHit){ G.sfx(anyHead ? 'head' : 'hit'); U('hit', anyHead); }
  if(P.ammo[wid] <= 0) startReload();
}

/* ---------- волны ---------- */
function makeQueue(n){
  const total = 5 + n*3, q = [];
  const pr = n >= 2 ? Math.min(0.4, 0.12 + 0.04*n) : 0, pd = n >= 3 ? Math.min(0.25, 0.06 + 0.03*n) : 0;
  const brutes = n >= 4 ? Math.min(4, Math.floor((n-2)/2)) : 0;
  for(let i=0;i<total-brutes;i++){
    const r = Math.random();
    q.push(r < pd ? 'drone' : (r < pd+pr ? 'runner' : 'grunt'));
  }
  for(let i=0;i<brutes;i++) q.splice(Math.floor(Math.random()*(q.length+1)), 0, 'brute');
  if(n % 5 === 0) q.unshift('boss');
  return q;
}
function startWave(){
  const W = S.W;
  W.n++; W.queue = makeQueue(W.n); W.state = 'fight'; W.spawnT = 0.3;
  W.maxAlive = Math.min(8 + W.n, 16);
  U('wave', W.n);
  U('banner', 'ВОЛНА ' + W.n, W.n % 5 === 0 ? 'Идёт босс!' : W.queue.length + ' врагов', 1800);
  P.nades = Math.min(5, P.nades + 1); U('nades', P.nades);
  G.sfx('wave');
}
function updateWaves(dt){
  const W = S.W;
  if(W.state === 'break'){
    W.timer -= dt;
    if(W.timer <= 0) startWave();
    return;
  }
  let alive = 0;
  for(let i=0;i<S.enemies.length;i++) if(!S.enemies[i].dead) alive++;
  if(W.queue.length && alive < W.maxAlive){
    W.spawnT -= dt;
    if(W.spawnT <= 0){
      W.spawnT = 0.85;
      const type = W.queue.shift(), pad = G.PADS[Math.floor(Math.random()*G.PADS.length)];
      G.spawnEnemy(type, pad[0] + (Math.random()-0.5)*3, pad[1] + (Math.random()-0.5)*3, (1 + 0.07*(W.n-1))*S.diff.hp);
      alive++;
    }
  }
  U('left', W.queue.length + alive);
  if(!W.queue.length && alive === 0){
    const bonus = Math.round(15*W.n*S.diff.coin);
    G.save.coins += bonus; S.earned += bonus; S.score += 250*W.n;
    G.healPlayer(25);
    W.state = 'break'; W.timer = 4.5;
    U('score', S.score); U('coins'); U('left', 0);
    U('banner', 'ВОЛНА ОТБИТА', '+' + bonus + ' монет', 2200);
    G.persist();
  }
}

/* ---------- обновление игрока и камеры ---------- */
function updateCamera(){
  const p = P.pitch + P.kick, cp = Math.cos(p), sp = Math.sin(p), sy = Math.sin(P.yaw), cy = Math.cos(P.yaw);
  V.dir.set(-sy*cp, sp, -cy*cp);
  V.piv.set(P.pos.x, P.pos.y + 1.55, P.pos.z);
  const rx = cy, rz = -sy;
  let tx = V.piv.x - V.dir.x*DIST + rx*SHOULDER;
  let ty = Math.max(0.4, V.piv.y - V.dir.y*DIST);
  let tz = V.piv.z - V.dir.z*DIST + rz*SHOULDER;
  V.d.set(tx - V.piv.x, ty - V.piv.y, tz - V.piv.z);
  const len = V.d.length();
  V.d.multiplyScalar(1/len);
  const t = G.rayWorld(V.piv, V.d, len);
  const use = t < len ? Math.max(0.5, t - 0.3) : len;
  S.camPos.set(V.piv.x + V.d.x*use, V.piv.y + V.d.y*use, V.piv.z + V.d.z*use);
  const view = curView();
  if(view === 1){ S.camPos.set(P.pos.x, P.pos.y+1.68, P.pos.z); }
  else if(view === 2){ S.camPos.set(P.pos.x + sy*8, P.pos.y+17, P.pos.z + cy*8); }
  const lim = view === 2 ? 60 : G.ARENA - 0.3;
  S.camPos.x = clamp(S.camPos.x, -lim, lim); S.camPos.z = clamp(S.camPos.z, -lim, lim);
  S.cam.position.copy(S.camPos);
  S.cam.rotation.set(view === 2 ? -1.1 : p, P.yaw, 0);
  P.hero.root.visible = view === 2 || (view === 0 && use > 1.4);
  setFov();
  placeViewModel();
}

function updatePlay(dt){
  S.time += dt;
  const inp = G.input;
  const sens = (0.0014 + G.save.sens*0.0006) / (P.zoom ? Math.sqrt(P.w.zoom)*1.3 : 1);
  P.yaw -= inp.lookX*sens;
  P.pitch = clamp(P.pitch - inp.lookY*sens, -0.7, 0.75);
  inp.lookX = inp.lookY = 0;

  let mx = inp.moveX, mz = inp.moveZ;
  const ml = Math.hypot(mx, mz);
  if(ml > 1){ mx /= ml; mz /= ml; }
  const sy = Math.sin(P.yaw), cy = Math.cos(P.yaw), speed = P.w.melee ? 6.6 : (P.w.heavy ? 4.8 : 5.6);
  const tvx = (-sy*mz + cy*mx)*speed, tvz = (-cy*mz - sy*mx)*speed;
  const k = Math.min(1, dt*(P.grounded ? 14 : 4));
  P.vx += (tvx - P.vx)*k; P.vz += (tvz - P.vz)*k;
  P.pos.x += P.vx*dt; P.pos.z += P.vz*dt;
  G.resolveCircle(P.pos, 0.42, P.pos.y, 0.35);
  if(inp.jump && P.grounded){ P.vy = 6.4; P.grounded = false; G.sfx('jump'); }
  inp.jump = false;
  P.vy -= 19*dt; P.pos.y += P.vy*dt;
  const gnd = G.groundAt(P.pos.x, P.pos.z, P.pos.y, 0.35);
  if(P.pos.y <= gnd){ P.pos.y = gnd; P.vy = 0; P.grounded = true; } else P.grounded = false;
  const spd = Math.hypot(P.vx, P.vz);
  P.sf = Math.min(1, spd/speed);
  P.phase += dt*spd*1.9;

  P.kick *= Math.exp(-dt*10); P.wk *= Math.exp(-dt*14); P.bloom = Math.max(0, P.bloom - dt*1.8);
  if(P.insp >= 0){
    /* любое действие прерывает осмотр */
    P.insp += dt;
    if(inp.fire || inp.reload || inp.nade || inp.swap || P.insp >= inspectLength()) stopInspect();
  }
  P.spinV = inp.fire && !P.reloading ? 28 : Math.max(0, P.spinV - dt*30);
  if(P.hero.spin) P.hero.spin.rotation.z += P.spinV*dt;
  if(P.vm.barrels) P.vm.barrels.rotation.z += P.spinV*dt;
  P.clock += dt;
  G.neonTick(P.clock);
  P.vm.tick(P.clock);
  if(P.hero.tick) P.hero.tick(P.clock);
  updateCamera();

  const H = P.hero;
  H.root.position.copy(P.pos); H.root.rotation.y = P.yaw;
  H.pose(P.phase, P.sf, clamp(P.pitch + P.kick*0.5, -0.8, 0.8));
  P.shadow.position.set(P.pos.x, G.groundAt(P.pos.x, P.pos.z, P.pos.y, 0.35) + 0.03, P.pos.z);

  P.fireCd -= dt;
  if(P.flashT > 0){ P.flashT -= dt; if(P.flashT <= 0){ H.flash.visible = false; P.vm.flash.visible = false; } }
  if(P.reloading){
    P.reloadT -= dt;
    U('reloadBar', 1 - Math.max(0, P.reloadT)/P.w.reload);
    H.mount.rotation.x = -0.8*Math.sin(clamp(1 - P.reloadT/P.w.reload, 0, 1)*Math.PI);
    if(P.reloadT <= 0){
      P.reloading = false; P.ammo[P.wid] = P.w.mag;
      H.mount.rotation.x = 0;
      U('reloadBar', -1); U('ammo', P.ammo[P.wid], P.w.mag);
    }
  }
  H.mount.position.z = -0.28 + P.wk;
  P.nadeCd -= dt;
  if(inp.nade){ inp.nade = false; throwNade(); }
  updateNades(dt);
  updateRockets(dt);
  if(inp.reload){ inp.reload = false; startReload(); }
  if(inp.swap){
    inp.swap = false;
    if(P.list.length > 1) equip((P.wi + 1) % P.list.length);
  }
  if(inp.fire && !P.reloading && P.fireCd <= 0) fire();
  P.swing = Math.max(0, P.swing - dt*4.5);
  if(P.w.melee){
    const k = Math.sin(P.swing*Math.PI);
    H.mount.rotation.set(0.7 - k*1.6, k*0.9, 0);
  }

  if(S.time - P.lastHit > 6 && P.hp < P.maxhp){ P.hp = Math.min(P.maxhp, P.hp + 4*dt); U('hp', P.hp, P.maxhp); }
  updateWaves(dt);
}

function updateOver(dt){
  S.overT += dt;
  const H = P.hero;
  H.root.rotation.x = Math.min(1, S.overT*3)*Math.PI/2;
  H.root.position.y = P.pos.y - 0.1*Math.min(1, S.overT*3);
  if(H.flash) H.flash.visible = false;
  P.kick *= Math.exp(-dt*10);
  S.cam.rotation.y += dt*0.08;
}

function loop(now){
  requestAnimationFrame(loop);
  let dt = (now - last)/1000;
  last = now;
  if(!(dt > 0)) dt = 0.016;
  if(dt > 0.05) dt = 0.05;
  if(S.mode === 'lobby'){
    updateLobby(dt);
    renderer.render(L.scene, L.cam);
    return;
  }
  if(S.mode === 'play'){
    updatePlay(dt);
  } else if(S.mode === 'over'){
    S.time += dt;
    updateOver(dt);
  }
  if(S.mode === 'play' || S.mode === 'over'){
    G.updateEnemies(dt, S.time);
    G.fx.update(dt);
  }
  renderer.render(S.scene, S.cam);
  if(S.mode === 'play' && P.vm && P.vm.g.visible && curView() === 1){
    renderer.autoClear = false;
    renderer.clearDepth();
    renderer.render(vmScene, vmCam);
    renderer.autoClear = true;
  }
}

})(window.G);

'use strict';
/* Четыре локации, коллизии и лучи. */
(function(G){

G.ARENA = 36;
G.obstacles = [];
G.PADS = [[-30,-30],[30,-30],[-30,30],[30,30]];
let group = null;

function rng(seed){
  return function(){
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function canvasTex(w, h, draw, rx, ry){
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx || 1, ry || 1);
  t.magFilter = THREE.NearestFilter;
  return t;
}

const THEMES = {
  bunker:{sky:0x0a1020, fog:[38,130], hemi:[0x8aa4d8,0x2a2430,0.85], sun:[0xc4d6ff,0.75], back:[0xff9a4a,0.28], orb:0xe8efff, stars:true,
    floor:['#26303c','#2c3744','#212a35','#3a4857'], wall:'#1c2430', strip:0xffb300, seed:1717},
  tomb:{sky:0xe2945a, fog:[40,150], hemi:[0xffe0b0,0x7a5030,0.8], sun:[0xffc070,0.9], back:[0x8a5aff,0.2], orb:0xfff0b0, stars:false,
    floor:['#c79a5c','#d4a969','#b88a4e','#a57a42'], wall:'#b08a55', strip:0x2a7ad0, seed:42},
  arctic:{sky:0x9fc4e0, fog:[30,115], hemi:[0xffffff,0x6a86a8,0.85], sun:[0xfff6e8,0.55], back:[0x70b0ff,0.25], orb:0xffffff, stars:false,
    floor:['#dce8f2','#eef6fc','#c8d9e8','#b4cadd'], wall:'#7d9ab8', strip:0x5bc8ff, seed:907},
  inferno:{sky:0x24080a, fog:[30,110], hemi:[0xff8a60,0x2a0a10,0.75], sun:[0xff7a40,0.7], back:[0xa040ff,0.3], orb:0xff5a2a, stars:true,
    floor:['#2c1a18','#38211c','#221412','#6a2410'], wall:'#2a1416', strip:0xff5a10, seed:666}
};

G.buildArena = function(scene, mapId){
  const A = G.ARENA, T = THEMES[mapId] || THEMES.bunker, rand = rng(T.seed), K = G.P;
  if(group){
    scene.remove(group);
    group.traverse(function(o){
      if(o.material){ if(o.material.map) o.material.map.dispose(); if(o.material.emissiveMap) o.material.emissiveMap.dispose(); o.material.dispose(); }
      if(o.userData && o.userData.own) o.geometry.dispose();
    });
  }
  group = new THREE.Group(); scene.add(group);
  G.obstacles.length = 0;
  scene.background = new THREE.Color(T.sky);
  scene.fog = new THREE.Fog(T.sky, T.fog[0], T.fog[1]);
  group.add(new THREE.HemisphereLight(T.hemi[0], T.hemi[1], T.hemi[2]));
  const sun = new THREE.DirectionalLight(T.sun[0], T.sun[1]); sun.position.set(-30,50,-20); group.add(sun);
  const back = new THREE.DirectionalLight(T.back[0], T.back[1]); back.position.set(30,12,30); group.add(back);

  const orb = new THREE.Mesh(new THREE.SphereGeometry(8,12,10), new THREE.MeshBasicMaterial({color:T.orb, fog:false}));
  orb.position.set(-110, mapId === 'tomb' ? 35 : 90, -170); group.add(orb);
  if(T.stars){
    const sp = [];
    for(let i=0;i<360;i++){
      const a = rand()*Math.PI*2, e = 0.15 + rand()*1.3, r = 320;
      sp.push(Math.cos(a)*Math.cos(e)*r, Math.sin(e)*r, Math.sin(a)*Math.cos(e)*r);
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
    group.add(new THREE.Points(sg, new THREE.PointsMaterial({color:0xffffff, size:1.6, sizeAttenuation:false, fog:false})));
  }

  /* пол */
  const floorTex = canvasTex(256,256,function(x,w,h){
    x.fillStyle = T.floor[0]; x.fillRect(0,0,w,h);
    for(let i=0;i<900;i++){ x.fillStyle = T.floor[rand()<0.5 ? 1 : 2]; x.fillRect(rand()*w, rand()*h, 2+rand()*6, 2+rand()*6); }
    x.strokeStyle = T.floor[3]; x.lineWidth = 3;
    if(mapId === 'bunker' || mapId === 'tomb') x.strokeRect(1,1,w-2,h-2);
    else for(let i=0;i<5;i++){ let px = rand()*w, py = rand()*h; x.beginPath(); x.moveTo(px,py); for(let k=0;k<4;k++){ px += rand()*40-20; py += rand()*40-20; x.lineTo(px,py); } x.stroke(); }
  }, A/2.6, A/2.6);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(A*2+2, A*2+2), new THREE.MeshLambertMaterial({map:floorTex}));
  floor.rotation.x = -Math.PI/2; group.add(floor);
  const outer = new THREE.Mesh(new THREE.PlaneGeometry(900,900), G.lmat(T.floor[2]));
  outer.rotation.x = -Math.PI/2; outer.position.y = -0.05; group.add(outer);

  const M = {};
  const m = function(c, em){ const k = c+(em||''); return M[k] || (M[k] = G.lmat(c, em)); };
  const wallM = m(T.wall), stripM = new THREE.MeshBasicMaterial({color:T.strip});
  [[0,-A-0.5,A*2+2,1],[0,A+0.5,A*2+2,1],[-A-0.5,0,1,A*2],[A+0.5,0,1,A*2]].forEach(function(q){
    group.add(G.box(q[2],4,q[3],wallM,q[0],2,q[1]));
    group.add(G.box(q[2]+0.02,0.14,q[3]+0.02,stripM,q[0],3.6,q[1]));
    G.obstacles.push({minX:q[0]-q[2]/2, maxX:q[0]+q[2]/2, minZ:q[1]-q[3]/2, maxZ:q[1]+q[3]/2, top:4, wall:true});
  });

  /* горизонт за стенами */
  const far = new THREE.Group();
  for(let i=0;i<34;i++){
    const ang = i/34*Math.PI*2 + rand()*0.2, rad = 60 + rand()*30, x = Math.cos(ang)*rad, z = Math.sin(ang)*rad;
    const w = 8 + rand()*10, h = 12 + rand()*26;
    if(mapId === 'bunker'){
      K.box(far,w,h,w,m('#0b0f16'),x,h/2,z);
      for(let k=0;k<8;k++) K.box(far,w+0.1,0.7,1.4,m('#ffd27a','#ffd27a'),x,2+rand()*(h-4),z);
    } else if(mapId === 'tomb'){
      if(i%3 === 0){ K.cyl(far,0.1,w*1.3,h*0.8,m('#c8955a'),x,h*0.4,z,4).rotation.y = rand()*3; }
      else K.sph(far,w,m('#d0a062'),x,-w*0.35,z,1.4,0.7,1.4);
    } else if(mapId === 'arctic'){
      K.cyl(far,0.1,w,h,m('#8fb0cc'),x,h/2,z,6); K.cyl(far,0.1,w*0.42,h*0.42,m('#f4faff'),x,h*0.8,z,6);
    } else {
      K.cyl(far,i%5 ? 0.5 : w*0.25,w,h,m('#1a0a0c'),x,h/2,z,7);
      if(i%5 === 0) K.sph(far,w*0.24,m('#ff5a10','#ff4000'),x,h,z,1,0.5,1);
    }
  }
  G.bake(far); group.add(far);

  /* укрытия: у каждой локации свой набор */
  const props = new THREE.Group();
  function add(minX,maxX,minZ,maxZ,top){ G.obstacles.push({minX:minX,maxX:maxX,minZ:minZ,maxZ:maxZ,top:top}); }
  function overlaps(x,z,w,d){
    for(let i=0;i<G.obstacles.length;i++){
      const o = G.obstacles[i]; if(o.wall) continue;
      if(x-w/2-2.2 < o.maxX && x+w/2+2.2 > o.minX && z-d/2-2.2 < o.maxZ && z+d/2+2.2 > o.minZ) return true;
    }
    return false;
  }
  [[-13,-13],[13,-13],[-13,13],[13,13]].forEach(function(p){
    const x = p[0], z = p[1];
    if(mapId === 'tomb'){
      K.cyl(props,0.55,0.65,4,m('#d9b878'),x,2,z,12); K.box(props,1.5,0.4,1.5,m('#2a6ab0'),x,4.2,z); K.cone(props,0.6,0.9,m('#e8bc3c','#604000'),x,4.85,z,4);
    } else if(mapId === 'arctic'){
      K.box(props,1.2,4,1.2,m('#5a7590'),x,2,z); K.box(props,1.6,0.4,1.6,m('#f4faff'),x,4.2,z); K.sph(props,0.3,m('#8fe0ff','#3ab0ff'),x,4.7,z);
    } else if(mapId === 'inferno'){
      /* ворота-тории */
      [-0.45,0.45].forEach(function(s){ K.cyl(props,0.18,0.22,4,m('#b3231c'),x+s,2,z,10); });
      K.box(props,2.4,0.3,0.4,m('#b3231c'),x,4.1,z); K.box(props,2.9,0.22,0.55,m('#15101a'),x,4.45,z); K.sph(props,0.28,m('#ffb040','#ff7000'),x,3.2,z);
    } else {
      K.box(props,1.2,4,1.2,m('#3a4452'),x,2,z); K.box(props,1.5,0.4,1.5,m('#fff0c0','#c8b060'),x,4.2,z);
    }
    add(x-0.6,x+0.6,z-0.6,z+0.6,4.4);
  });

  let n = 0, tries = 0;
  while(n < 24 && tries < 500){
    tries++;
    const kind = rand();
    let w, h, d;
    if(kind < 0.4){ w = d = 1.6 + rand()*0.8; h = w; }
    else if(kind < 0.62){ w = 6; d = 2.5; h = 2.6; if(rand() < 0.5){ w = 2.5; d = 6; } }
    else { w = 4 + rand()*1.5; d = 0.8; h = 0.9; if(rand() < 0.5){ const t = w; w = d; d = t; } }
    const x = (rand()*2-1)*(A-9), z = (rand()*2-1)*(A-9);
    if(Math.hypot(x,z) < 7 || overlaps(x,z,w,d)) continue;
    add(x-w/2,x+w/2,z-d/2,z+d/2,h); n++;
    const big = kind >= 0.4 && kind < 0.62, small = kind < 0.4;
    if(mapId === 'bunker'){
      const col = small ? '#7a5a36' : (big ? ['#a23b2a','#2f6b8a','#c98a1a','#3b6b45'][n%4] : '#59616d');
      K.box(props,w,h,d,m(col),x,h/2,z);
      [0.04,h-0.04].forEach(function(y){ K.box(props,w+0.08,0.12,d+0.08,m('#2a2d33'),x,y,z); });
      if(big) for(let i=1;i<6;i++) K.box(props,w>d?0.12:w+0.06,h-0.2,w>d?d+0.06:0.12,m('#2a2d33'),w>d?x-w/2+i:x,h/2,w>d?z:z-d/2+i);
    } else if(mapId === 'tomb'){
      K.box(props,w,h,d,m(small ? '#c59a5e' : '#b5854a'),x,h/2,z);
      K.box(props,w+0.18,0.18,d+0.18,m('#e0c08a'),x,h-0.09,z); K.box(props,w+0.18,0.22,d+0.18,m('#8a6034'),x,0.11,z);
      if(big){ K.box(props,w+0.06,0.3,d+0.06,m('#2a6ab0'),x,h*0.62,z); K.box(props,w+0.08,0.08,d+0.08,m('#e8bc3c'),x,h*0.5,z); }
    } else if(mapId === 'arctic'){
      if(small){
        K.cyl(props,0.18,0.22,0.6,m('#5a3d28'),x,0.3,z);
        [0,1,2].forEach(function(i){ K.cone(props,w*0.62-i*0.2,w*0.8,m(i<2?'#2f6a55':'#e8f4fa'),x,0.8+i*w*0.42,z,8); });
      } else {
        K.box(props,w,h,d,m(big ? '#9fd4ee' : '#c8e4f4'),x,h/2,z); K.rb(props,w+0.14,0.3,d+0.14,m('#ffffff'),x,h,z,0.12);
      }
    } else {
      if(small){
        K.sph(props,w*0.6,m('#3a2224'),x,h*0.4,z,1,1.1,1); K.sph(props,w*0.35,m('#2a181a'),x+w*0.15,h*0.8,z,1,1,1);
        K.cone(props,w*0.14,h*0.6,m('#ff7a20','#ff4a00'),x-w*0.2,h*0.95,z,5);
      } else {
        K.box(props,w,h,d,m(big ? '#3a1c20' : '#4a2a26'),x,h/2,z);
        K.box(props,w+0.05,0.09,d+0.05,m('#ff6a10','#ff4a00'),x,h*0.3,z); K.box(props,w+0.2,0.18,d+0.2,m('#15101a'),x,h-0.05,z);
      }
    }
  }
  G.bake(props); group.add(props);

  /* декоративные лужи лавы / сугробы / камешки */
  const deco = new THREE.Group();
  for(let i=0;i<34;i++){
    const x = (rand()*2-1)*(A-2), z = (rand()*2-1)*(A-2), r = 0.3 + rand()*0.9;
    if(mapId === 'inferno') K.cyl(deco,r*1.4,r*1.4,0.02,m('#ff6a10','#d03000'),x,0.02,z,9);
    else if(mapId === 'arctic') K.sph(deco,r,m('#f4faff'),x,0,z,1.6,0.3,1.2);
    else if(mapId === 'tomb') K.sph(deco,r*0.5,m('#a57a42'),x,0,z,1,0.6,1.3);
    else K.cyl(deco,r,r,0.02,m('#1b232d'),x,0.015,z,12);
  }
  G.bake(deco); group.add(deco);

  /* точки появления врагов */
  const padM = new THREE.MeshBasicMaterial({color:0xff4a3d, transparent:true, opacity:0.55});
  G.PADS.forEach(function(p){
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(2.4,2.4,0.05,20), padM);
    ring.position.set(p[0],0.035,p[1]); group.add(ring);
    group.add(G.box(0.4,6,0.4,m('#3a4452'),p[0]+2.8,3,p[1]));
    group.add(G.box(0.5,0.5,0.5,padM,p[0]+2.8,6.2,p[1]));
  });
};

/* ---------- коллизии ---------- */
G.resolveCircle = function(p, r, feetY, stepH){
  const lim = G.ARENA - r;
  if(p.x > lim) p.x = lim; else if(p.x < -lim) p.x = -lim;
  if(p.z > lim) p.z = lim; else if(p.z < -lim) p.z = -lim;
  const L = G.obstacles;
  for(let i=0;i<L.length;i++){
    const b = L[i];
    if(b.wall || b.top <= feetY + stepH) continue;
    const cx = Math.max(b.minX, Math.min(p.x, b.maxX));
    const cz = Math.max(b.minZ, Math.min(p.z, b.maxZ));
    const dx = p.x - cx, dz = p.z - cz, d2 = dx*dx + dz*dz;
    if(d2 < r*r){
      if(d2 > 1e-8){
        const d = Math.sqrt(d2), push = r - d;
        p.x += dx/d*push; p.z += dz/d*push;
      } else {
        const l = p.x-b.minX, rr = b.maxX-p.x, t = p.z-b.minZ, bt = b.maxZ-p.z, m = Math.min(l,rr,t,bt);
        if(m === l) p.x = b.minX - r; else if(m === rr) p.x = b.maxX + r;
        else if(m === t) p.z = b.minZ - r; else p.z = b.maxZ + r;
      }
    }
  }
};

G.groundAt = function(x, z, feetY, stepH){
  let g = 0;
  const L = G.obstacles;
  for(let i=0;i<L.length;i++){
    const b = L[i];
    if(b.wall || b.top > feetY + stepH) continue;
    if(x > b.minX-0.15 && x < b.maxX+0.15 && z > b.minZ-0.15 && z < b.maxZ+0.15 && b.top > g) g = b.top;
  }
  return g;
};

function rayBox(ox,oy,oz,dx,dy,dz,b){
  let tmin = 0, tmax = Infinity, t1, t2, t;
  if(Math.abs(dx) < 1e-8){ if(ox < b.minX || ox > b.maxX) return Infinity; }
  else { t1 = (b.minX-ox)/dx; t2 = (b.maxX-ox)/dx; if(t1 > t2){ t = t1; t1 = t2; t2 = t; } if(t1 > tmin) tmin = t1; if(t2 < tmax) tmax = t2; if(tmin > tmax) return Infinity; }
  if(Math.abs(dy) < 1e-8){ if(oy < 0 || oy > b.top) return Infinity; }
  else { t1 = (0-oy)/dy; t2 = (b.top-oy)/dy; if(t1 > t2){ t = t1; t1 = t2; t2 = t; } if(t1 > tmin) tmin = t1; if(t2 < tmax) tmax = t2; if(tmin > tmax) return Infinity; }
  if(Math.abs(dz) < 1e-8){ if(oz < b.minZ || oz > b.maxZ) return Infinity; }
  else { t1 = (b.minZ-oz)/dz; t2 = (b.maxZ-oz)/dz; if(t1 > t2){ t = t1; t1 = t2; t2 = t; } if(t1 > tmin) tmin = t1; if(t2 < tmax) tmax = t2; if(tmin > tmax) return Infinity; }
  return tmin;
}

/* ближайшее пересечение луча с укрытиями и полом; o, d — THREE.Vector3 */
G.rayWorld = function(o, d, maxT){
  let best = maxT;
  const L = G.obstacles;
  for(let i=0;i<L.length;i++){
    const t = rayBox(o.x,o.y,o.z,d.x,d.y,d.z,L[i]);
    if(t < best) best = t;
  }
  if(d.y < -1e-6){ const t = -o.y/d.y; if(t > 0 && t < best) best = t; }
  return best;
};

})(window.G);

'use strict';
/* Руки: как у выбранного бойца, простые и анимированные. */
(function(G){

const PI = Math.PI;
/* руки каждого бойца: рукав, предплечье, кисть, толщина руки на модели */
const HERO = {
  fighter:['#56663f','#e0b089','#171a1f',0.075], hazmat:['#e3b51f','#e3b51f','#20242a',0.09], cyborg:['#2c3646','#8f9bab','#232833',0.082],
  shade:['#262238','#121019','#121019',0.07], astro:['#e8edf4','#e8edf4','#8d98a8',0.095], knight:['#3c434f','#b9c2cf','#b9c2cf',0.085],
  samurai:['#2b2430','#17151a','#17151a',0.078], pirate:['#7a1f24','#7a1f24','#d9a077',0.078], viking:['#e0ab85','#4a3020','#e0ab85',0.095],
  frost:['#1f6fb8','#1f6fb8','#15171c',0.095], pharaoh:['#b9804f','#e8bc3c','#b9804f',0.075], mech:['#e8a018','#e8a018','#242932',0.125]
};
function spec(id, heroId){
  const h = G.byId(G.HANDS, id);
  if(h.id !== 'hero') return h;
  const c = HERO[heroId] || HERO.fighter;
  return {id:'hero', sleeve:c[0], fore:c[1], glove:c[2], trim:c[0]};
}

function solid(color){ return new THREE.MeshBasicMaterial({color:color}); }
function light(color, opacity, rim){
  const o = {color:color, transparent:true, opacity:opacity, blending:THREE.AdditiveBlending, depthWrite:false};
  if(rim) o.side = THREE.BackSide;
  return new THREE.MeshBasicMaterial(o);
}
/* подвижные детали не склеиваются */
function keep(m){ m.userData.keep = true; return m; }
function node(parent,x,y,z){ const n = new THREE.Group(); n.position.set(x,y,z); parent.add(n); return n; }

/* анимации вокруг предплечья, которое идёт по +Z от кисти; возвращают функцию кадра */
const FX = {
  /* чёрные дыры на кольцах */
  holes:function(g){
    const P = G.P, black = solid(0x000000), halo = light(0xa040ff, 0.9, true), line = light(0xb866ff, 0.85);
    const rings = [0.1, 0.23].map(function(z,n){
      const r = node(g,0,0,z), disks = [];
      keep(P.ring(r,0.09,0.0035,line,0,0,0));
      [0,1].forEach(function(i){
        const a = i*PI + n*PI/2, h = node(r, Math.cos(a)*0.09, Math.sin(a)*0.09, 0);
        keep(P.sph(h,0.021,black,0,0,0)); keep(P.sph(h,0.03,halo,0,0,0));
        const d = keep(P.ring(h,0.035,0.0045,line,0,0,0)); d.rotation.x = 1.15; disks.push(d);
      });
      return {r:r, disks:disks, dir:n ? -1 : 1};
    });
    return function(t){
      rings.forEach(function(q){ q.r.rotation.z = t*2.6*q.dir; q.disks.forEach(function(d){ d.rotation.y = t*5; }); });
    };
  },
  fire:function(g){
    const mats = [light(0xff4a00, 0.8), light(0xffc020, 0.85)], list = [];
    for(let i=0;i<16;i++) list.push(keep(G.P.cone(g,0.022,0.095,mats[i%2],0,0,0,5)));
    return function(t){
      list.forEach(function(m,i){
        const rise = (t*1.8 + i*0.37)%1, a = i*2.4 + t*1.2, k = 1 - rise*0.75;
        m.position.set(Math.cos(a)*0.058, Math.sin(a)*0.058 + rise*0.085, 0.05 + (i%8)*0.032);
        m.scale.set(k, k*(1 + Math.sin(t*14+i)*0.2), k);
      });
    };
  },
  bolts:function(g){
    const mat = light(0x8ae8ff, 0.95), list = [], Z = new THREE.Vector3(0,0,1);
    const a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3();
    for(let i=0;i<18;i++) list.push(keep(G.P.box(g,0.007,0.007,0.05,mat,0,0,0)));
    let last = -1;
    const point = function(v, arc, j, seed){
      const ang = arc*PI*2/3 + seed*0.35 + j*0.75, r = 0.068 + Math.sin(seed*7.3 + j*12.9 + arc*4.1)*0.022;
      v.set(Math.cos(ang)*r, Math.sin(ang)*r, 0.045 + j*0.042 + Math.sin(seed*3.1 + j*5.7)*0.012);
    };
    return function(t){
      const seed = Math.floor(t*14);
      if(seed === last) return;
      last = seed;
      list.forEach(function(m,i){
        const arc = Math.floor(i/6), j = i%6;
        point(a, arc, j, seed); point(b, arc, j+1, seed);
        d.copy(b).sub(a);
        const len = d.length();
        m.position.copy(a).add(b).multiplyScalar(0.5);
        m.quaternion.setFromUnitVectors(Z, d.normalize());
        m.scale.set(1,1,len/0.05);
        m.visible = Math.sin(seed*2.7 + arc*2.2) > -0.55;
      });
    };
  },
  ice:function(g){
    const mats = [light(0x8fd8ff, 0.85), light(0xffffff, 0.9)], ring = node(g,0,0,0), list = [];
    for(let i=0;i<10;i++){
      const a = i*PI*2/5, s = node(ring, Math.cos(a)*0.095, Math.sin(a)*0.095, 0.08 + Math.floor(i/5)*0.14);
      keep(G.P.cone(s,0.016,0.05,mats[i%2],0,0.025,0,4)); keep(G.P.cone(s,0.016,0.05,mats[i%2],0,-0.025,0,4)).rotation.x = PI;
      list.push(s);
    }
    return function(t){
      ring.rotation.z = t*1.3;
      list.forEach(function(s,i){ s.rotation.y = t*3 + i; s.rotation.x = Math.sin(t*2 + i)*0.5; });
    };
  },
  stars:function(g){
    const gold = light(0xffd86a, 0.95), thin = light(0x7a8aff, 0.6), white = solid(0xffffff), stars = [];
    const rings = [0.08, 0.17, 0.26].map(function(z,n){
      const tilt = node(g,0,0,z); tilt.rotation.set((n-1)*0.45, 0.35*(n%2 ? -1 : 1), 0);
      const r = node(tilt,0,0,0);
      keep(G.P.ring(r,0.092,0.0028,thin,0,0,0));
      for(let i=0;i<3;i++){
        const a = i*PI*2/3 + n, s = keep(G.P.sph(r,0.011,i ? gold : white, Math.cos(a)*0.092, Math.sin(a)*0.092, 0));
        stars.push(s);
      }
      return r;
    });
    return function(t){
      rings.forEach(function(r,n){ r.rotation.z = t*(1.4 + n*0.6)*(n%2 ? -1 : 1); });
      stars.forEach(function(s,i){ s.scale.setScalar(0.8 + Math.abs(Math.sin(t*4 + i*1.7))*0.7); });
    };
  }
};

function mats(s){
  return {glove:G.pmat(s.glove, 0, s.shiny), fore:G.pmat(s.fore, 0, s.shiny), sleeve:G.pmat(s.sleeve, 0, s.shiny), trim:G.pmat(s.trim, s.glow, true)};
}

/* одна рука для вида от первого лица: кисть в начале координат, локоть по +Z */
G.buildArm = function(id, heroId){
  const s = spec(id, heroId), P = G.P, g = new THREE.Group(), M = mats(s);
  P.rb(g,0.072,0.095,0.082,M.glove,0.006,0,0.012,0.026);
  for(let i=0;i<4;i++) P.rb(g,0.064,0.02,0.034,M.glove,-0.012,0.034-i*0.023,-0.042,0.009);
  P.rb(g,0.024,0.03,0.07,M.glove,-0.038,0.046,-0.008,0.01);
  if(s.style === 'bone'){
    [-1,1].forEach(function(k){ P.tube(g,0.012,0.25,M.fore,0.019*k,0,0.18); });
    P.sph(g,0.032,M.fore,0,0,0.065); P.sph(g,0.036,M.fore,0,0,0.31);
    for(let i=0;i<4;i++) P.sph(g,0.013,M.trim,-0.043,0.034-i*0.023,-0.045);
    P.tube(g,0.022,0.3,M.sleeve,0,0,0.46);
  } else {
    P.cyl(g,0.052,0.039,0.25,M.fore,0,0,0.18,12).rotation.x = PI/2;
    P.cyl(g,0.072,0.058,0.34,M.sleeve,0,0,0.47,12).rotation.x = PI/2;
    P.ring(g,0.044,0.008,M.trim,0,0,0.065);
    P.ring(g,0.058,0.007,M.trim,0,0,0.3);
    if(s.style === 'robot'){
      for(let i=0;i<3;i++) P.ring(g,0.047+i*0.003,0.005,M.trim,0,0,0.12+i*0.055);
      P.box(g,0.012,0.006,0.19,M.trim,0,0.05,0.18);
      P.box(g,0.04,0.006,0.04,M.trim,0.006,0.05,0.015);
    }
  }
  const tick = s.fx ? FX[s.fx](g) : null;
  G.bake(g);
  return {g:g, tick:tick};
};

/* оружие вместе с руками: для вида из глаз и для витрины в меню */
G.buildGrip = function(wid, handsId, heroId, narrow){
  const w = G.buildWeapon(wid), def = G.WEAPONS[wid], arms = new THREE.Group(), ticks = [];
  const yaw = narrow ? 0.45 : 0.95;
  const add = function(x,y,z,rx,ry){
    const a = G.buildArm(handsId, heroId);
    a.g.position.set(x,y,z); a.g.rotation.set(rx,ry,0); arms.add(a.g);
    if(a.tick) ticks.push(a.tick);
  };
  if(def.melee) add(0.004,-0.012,0.045,-0.35,yaw);
  else {
    add(0.01,-0.125,0.035,-0.3,yaw);
    if(def.slot === 'primary') add(-0.022,-0.062,w.fore,0.3,-yaw);
    else add(-0.045,-0.15,0.03,0.3,-yaw);
  }
  return {weapon:w, arms:arms, tick:function(t){ for(let i=0;i<ticks.length;i++) ticks[i](t); }};
};

/* те же руки на модели бойца (вид от третьего лица) */
G.dressHero = function(R, heroId, handsId){
  const s = spec(handsId, heroId);
  if(s.id === 'hero') return null;
  const r = (HERO[heroId] || HERO.fighter)[3], P = G.P, M = mats(s), ticks = [];
  ['L','R'].forEach(function(k){
    const e = R['elbow'+k];
    P.cyl(e,r*1.1,r*0.92,0.29,M.fore,0,-0.14,0,12);
    P.rb(e,r*1.95,0.135,r*2.05,M.glove,0,-0.32,0);
    P.ring(e,r*1.02,0.013,M.trim,0,-0.24,0).rotation.x = PI/2;
    if(s.fx){
      const f = node(e,0,0,0), size = r/0.055;
      f.rotation.x = PI/2; f.scale.set(size,size,1);
      ticks.push(FX[s.fx](f));
    }
  });
  return ticks.length ? function(t){ for(let i=0;i<ticks.length;i++) ticks[i](t); } : null;
};

})(window.G);

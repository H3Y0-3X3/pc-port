'use strict';
/* Геометрия (скруглённые формы, цилиндры, сферы), склейка мешей и модели оружия. */
(function(G){

const cache = {};
function cached(key, make){ return cache[key] || (cache[key] = make()); }
G.geo = function(w,h,d){ return cached('b|'+w+'|'+h+'|'+d, function(){ return new THREE.BoxGeometry(w,h,d); }); };

/* коробка со скруглёнными краями */
function roundGeo(w,h,d,r){
  const g = new THREE.BoxGeometry(w,h,d,4,4,4);
  const p = g.attributes.position, n = g.attributes.normal;
  const ix = w/2-r, iy = h/2-r, iz = d/2-r;
  const cl = function(v,m){ return Math.max(-m, Math.min(m, v)); };
  /* крайние два ряда вершин стягиваем к дуге, чтобы скругление было гладким */
  const fix = function(v,half,inner){
    const a = Math.abs(v);
    if(a > half*0.75) return v;
    if(a > half*0.25) return Math.sign(v)*inner;
    return 0;
  };
  for(let i=0;i<p.count;i++){
    const x = fix(p.getX(i), w/2, ix), y = fix(p.getY(i), h/2, iy), z = fix(p.getZ(i), d/2, iz);
    const cx = cl(x,ix), cy = cl(y,iy), cz = cl(z,iz);
    let dx = x-cx, dy = y-cy, dz = z-cz;
    const l = Math.sqrt(dx*dx+dy*dy+dz*dz);
    if(l > 1e-6){ dx/=l; dy/=l; dz/=l; p.setXYZ(i, cx+dx*r, cy+dy*r, cz+dz*r); n.setXYZ(i, dx,dy,dz); }
    else p.setXYZ(i, x,y,z);
  }
  return g;
}

function mesh(geo, mat, x,y,z, parent){
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x||0, y||0, z||0);
  if(parent) parent.add(m);
  return m;
}
G.box = function(w,h,d,mat,x,y,z){ return mesh(G.geo(w,h,d), mat, x,y,z); };
/* короткие помощники: всё сразу добавляется в родителя */
G.P = {
  rb:function(p,w,h,d,mat,x,y,z,r){
    r = r || Math.min(w,h,d)*0.28;
    return mesh(cached('r|'+w+'|'+h+'|'+d+'|'+r, function(){ return roundGeo(w,h,d,r); }), mat, x,y,z, p);
  },
  box:function(p,w,h,d,mat,x,y,z){ return mesh(G.geo(w,h,d), mat, x,y,z, p); },
  cyl:function(p,rt,rb,h,mat,x,y,z,seg){
    seg = seg || 10;
    return mesh(cached('c|'+rt+'|'+rb+'|'+h+'|'+seg, function(){ return new THREE.CylinderGeometry(rt,rb,h,seg); }), mat, x,y,z, p);
  },
  /* цилиндр вдоль оси Z (стволы) */
  tube:function(p,r,len,mat,x,y,z){ const m = G.P.cyl(p,r,r,len,mat,x,y,z); m.rotation.x = Math.PI/2; return m; },
  sph:function(p,r,mat,x,y,z,sx,sy,sz){
    const m = mesh(cached('s|'+r, function(){ return new THREE.SphereGeometry(r,14,10); }), mat, x,y,z, p);
    if(sx) m.scale.set(sx,sy,sz);
    return m;
  },
  cone:function(p,r,h,mat,x,y,z,seg){ return G.P.cyl(p,0.001,r,h,mat,x,y,z,seg||8); },
  ring:function(p,r,t,mat,x,y,z){
    return mesh(cached('t|'+r+'|'+t, function(){ return new THREE.TorusGeometry(r,t,6,20); }), mat, x,y,z, p);
  }
};

G.lmat = function(color, emissive){
  return new THREE.MeshLambertMaterial({color:new THREE.Color(color), emissive:new THREE.Color(emissive || 0x000000)});
};
G.pmat = function(color, glow, shiny){
  const m = new THREE.MeshPhongMaterial({color:new THREE.Color(color), specular:new THREE.Color(shiny ? 0xbbbbbb : 0x222222), shininess:shiny ? 70 : 16});
  if(glow){ m.emissive.set(glow); m.emissiveIntensity = 0.7; }
  return m;
};

/* склеивает неподвижные детали с одним материалом в один меш (меньше нагрузка на телефон) */
G.bake = function(root){
  const byMat = new Map(), rest = [];
  root.children.slice().forEach(function(c){
    if(c.isMesh && !c.children.length && c.visible && !c.userData.keep){
      if(!byMat.has(c.material)) byMat.set(c.material, []);
      byMat.get(c.material).push(c);
    } else rest.push(c);
  });
  byMat.forEach(function(list, mat){
    if(list.length < 2) return;
    const pos = [], nor = [];
    list.forEach(function(m){
      m.updateMatrix();
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      g.applyMatrix4(m.matrix);
      const a = g.attributes.position.array, b = g.attributes.normal.array;
      for(let i=0;i<a.length;i++){ pos.push(a[i]); nor.push(b[i]); }
      g.dispose();
      root.remove(m);
    });
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    const merged = new THREE.Mesh(out, mat);
    merged.userData.own = true;
    root.add(merged);
  });
  rest.forEach(G.bake);
  return root;
};

G.disposeMats = function(obj){
  obj.traverse(function(o){
    if(o.material) o.material.dispose();
    if(o.userData && o.userData.own) o.geometry.dispose();
  });
};

/* ---------- оружие: ствол смотрит в -Z, рукоять около начала координат ---------- */
const flashMat = new THREE.MeshBasicMaterial({color:0xffd27a});
/* раскраска предмета сета */
G.setPalette = function(setId, wrapId){
  const set = G.byId(G.SETS, setId), wr = G.byId(G.WRAPS, wrapId);
  return wr.pal || set.pal;
};
function setMats(pal, wrapId){
  const shiny = wrapId && wrapId !== 'normal';
  return {body:G.pmat(pal.body, pal.glow && wrapId === 'diamond' ? pal.glow : 0, true), acc:G.pmat(pal.acc, pal.glow, true),
    trim:G.pmat(pal.trim, 0, shiny), dark:G.pmat('#1b1f26', 0, true), blade:G.pmat(shiny ? pal.body : '#dfe6f0', shiny ? pal.glow : 0, true)};
}
/* ---------- скины с рисунком ---------- */
const textures = {};
function skinTexture(sk){
  if(textures[sk.id]) return textures[sk.id];
  const W = 128, H = 64, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d'), d = x.createImageData(W, H);
  for(let j=0;j<H;j++) for(let i=0;i<W;i++){
    const col = sk.paint(i/(W-1), j/(H-1)), k = (j*W+i)*4;
    d.data[k] = col[0]*255; d.data[k+1] = col[1]*255; d.data[k+2] = col[2]*255; d.data[k+3] = 255;
  }
  x.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return (textures[sk.id] = t);
}
G.skinMat = function(sk){
  const m = new THREE.MeshPhongMaterial({map:skinTexture(sk), specular:new THREE.Color(0x666666), shininess:60});
  if(sk.glow){ m.emissive.set(sk.glow); m.emissiveIntensity = 0.5; }
  m.userData.planar = true;
  return m;
};
/* рисунок накладывается сбоку на всё оружие целиком, а не на каждую деталь отдельно */
function planarUV(root, mz, back){
  const v = new THREE.Vector3();
  root.traverse(function(o){
    if(!o.isMesh || !o.material.userData.planar) return;
    const own = o.userData.own, geo = own ? o.geometry : o.geometry.clone(), p = geo.attributes.position, uv = [];
    o.updateMatrix();
    for(let i=0;i<p.count;i++){
      v.set(p.getX(i), p.getY(i), p.getZ(i));
      if(!own) v.applyMatrix4(o.matrix);
      uv.push((back - v.z)/(back - mz), (v.y + 0.2)/0.34 + Math.abs(v.x)*2);
    }
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    o.geometry = geo; o.userData.own = true;
  });
}

/* ---------- неон: светящаяся кайма и рёбра ---------- */
const neonMats = {};
function addNeon(root, n){
  const m = neonMats[n.id] || (neonMats[n.id] = {
    halo:new THREE.MeshBasicMaterial({color:n.color, transparent:true, opacity:0.6, side:THREE.BackSide, blending:THREE.AdditiveBlending, depthWrite:false}),
    line:new THREE.LineBasicMaterial({color:n.color})
  });
  const list = [];
  root.traverse(function(o){ if(o.isMesh) list.push(o); });
  list.forEach(function(o){
    const geo = o.geometry.clone(), p = geo.attributes.position, nr = geo.attributes.normal;
    for(let i=0;i<p.count;i++) p.setXYZ(i, p.getX(i) + nr.getX(i)*0.008, p.getY(i) + nr.getY(i)*0.008, p.getZ(i) + nr.getZ(i)*0.008);
    const halo = new THREE.Mesh(geo, m.halo); halo.userData.own = true; o.add(halo);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 35), m.line); edges.userData.own = true; o.add(edges);
  });
}
G.neonTick = function(t){
  const m = neonMats.rgb;
  if(m){ m.halo.color.setHSL((t*0.2)%1, 1, 0.55); m.line.color.copy(m.halo.color); }
};

/* cfg = {skin, wrap, attach, attachWrap, neon}; без cfg берётся из сохранения */
G.lookOf = function(wid){
  const sv = G.save, w = G.WEAPONS[wid];
  return {skin:sv.skins[wid] || 'std', wrap:w.set ? (sv.wraps[w.set] || 'normal') : 'normal',
    attach:w.slot === 'secondary' ? sv.attach : '', attachWrap:sv.wraps[sv.attach] || 'normal'};
};
G.buildWeapon = function(wid, cfg){
  cfg = cfg || G.lookOf(wid);
  const P = G.P, def = G.WEAPONS[wid], melee = !!def.melee;
  const ws = G.byId(G.SKINS, cfg.skin), worn = ws.id !== 'std';
  /* корпус в скине: у скинов с рисунком на нём текстура */
  const skinBody = function(){ return ws.pattern ? G.skinMat(ws) : G.pmat(ws.body, 0, ws.shiny); };
  let M;
  if(def.set && !worn) M = setMats(G.setPalette(def.set, cfg.wrap), cfg.wrap);
  else if(melee){
    M = {ks:ws, body:G.pmat(ws.handle, 0, true), acc:G.pmat(ws.accent, ws.glow, true), dark:G.pmat('#1b1f26', 0, true), metal:G.pmat('#aab3c0', 0, true)};
    M.trim = M.dark;
    M.blade = worn ? skinBody() : G.pmat('#c9d2de', 0, true);
  } else {
    M = {body:skinBody(), acc:G.pmat(ws.accent, ws.glow, ws.shiny), dark:G.pmat('#1b1f26', 0, true)};
    M.trim = def.set ? G.pmat('#39414f', 0, true) : M.dark;
    M.blade = worn ? M.body : G.pmat('#c9d2de', 0, true);
  }
  const body = M.body, acc = M.acc, dark = M.dark;
  const g = new THREE.Group();
  let mz, fore, top;
  const grip = function(z){ const m = P.rb(g,0.055,0.17,0.08,dark,0,-0.11,z); m.rotation.x = -0.25; };
  const guard = function(z){ P.ring(g,0.038,0.008,dark,0,-0.075,z).rotation.y = Math.PI/2; };

  let spin = null;
  if(G.WBUILD[wid]){
    const d = G.WBUILD[wid](g, M); mz = d.mz; fore = d.fore; top = d.top; spin = d.spin || null;
  } else if(wid === 'pistol'){
    P.rb(g,0.07,0.075,0.34,body,0,0.015,-0.1,0.018);
    P.rb(g,0.06,0.045,0.26,dark,0,-0.04,-0.07);
    P.tube(g,0.022,0.06,dark,0,0.015,-0.29);
    for(let i=0;i<4;i++) P.box(g,0.076,0.05,0.01,dark,0,0.02,0.02-i*0.022);
    P.box(g,0.015,0.025,0.02,acc,0,0.063,-0.25);
    P.box(g,0.03,0.022,0.02,dark,0,0.062,0.05);
    P.rb(g,0.062,0.03,0.09,acc,0,-0.2,0.045);
    grip(0.02); guard(-0.06);
    mz = -0.34; fore = -0.06; top = 0.06;
  } else if(wid === 'rifle'){
    P.rb(g,0.075,0.1,0.42,body,0,0,-0.14,0.02);
    P.rb(g,0.082,0.085,0.24,acc,0,-0.005,-0.45,0.03);
    P.tube(g,0.018,0.34,dark,0,0.012,-0.72);
    P.tube(g,0.028,0.07,dark,0,0.012,-0.89);
    P.tube(g,0.012,0.26,dark,0,0.055,-0.62);
    P.box(g,0.012,0.07,0.015,dark,0,0.07,-0.76);
    P.rb(g,0.05,0.035,0.22,dark,0,0.065,-0.14);
    const m1 = P.rb(g,0.055,0.13,0.09,dark,0,-0.11,-0.19); m1.rotation.x = 0.2;
    const m2 = P.rb(g,0.055,0.12,0.09,dark,0,-0.2,-0.225); m2.rotation.x = 0.5;
    P.rb(g,0.06,0.09,0.24,body,0,-0.025,0.17).rotation.x = 0.12;
    P.rb(g,0.065,0.15,0.04,dark,0,-0.05,0.29);
    grip(0.02); guard(-0.055);
    mz = -0.93; fore = -0.44; top = 0.085;
  } else if(wid === 'shotgun'){
    P.rb(g,0.09,0.11,0.32,body,0,0,-0.08,0.025);
    P.tube(g,0.03,0.6,dark,0,0.035,-0.52);
    P.tube(g,0.026,0.5,dark,0,-0.03,-0.48);
    P.rb(g,0.095,0.075,0.2,acc,0,-0.035,-0.45,0.03);
    for(let i=0;i<5;i++) P.box(g,0.1,0.078,0.008,dark,0,-0.035,-0.38-i*0.035);
    P.rb(g,0.07,0.1,0.28,body,0,-0.04,0.2).rotation.x = 0.18;
    for(let i=0;i<4;i++) P.tube(g,0.016,0.06,acc,0.055,0.005,0.02-i*0.05).rotation.x = 0;
    P.sph(g,0.012,acc,0,0.07,-0.8);
    grip(0.04); guard(-0.04);
    mz = -0.84; fore = -0.45; top = 0.075;
  } else {
    P.rb(g,0.075,0.09,0.46,body,0,0,-0.14,0.02);
    P.tube(g,0.02,0.66,dark,0,0.01,-0.68);
    P.rb(g,0.06,0.045,0.11,dark,0,0.01,-1.05);
    P.tube(g,0.038,0.26,dark,0,0.11,-0.14);
    P.tube(g,0.052,0.06,body,0,0.11,-0.29);
    P.tube(g,0.046,0.05,body,0,0.11,0.0);
    P.tube(g,0.04,0.008,acc,0,0.11,-0.322);
    P.box(g,0.025,0.05,0.03,dark,0,0.065,-0.2);
    P.box(g,0.025,0.05,0.03,dark,0,0.065,-0.07);
    P.rb(g,0.05,0.1,0.08,dark,0,-0.09,-0.18);
    P.rb(g,0.065,0.11,0.32,body,0,-0.03,0.23);
    P.rb(g,0.07,0.16,0.04,dark,0,-0.05,0.4);
    [-1,1].forEach(function(s){ const l = P.cyl(g,0.008,0.008,0.22,dark,0.05*s,-0.12,-0.6); l.rotation.z = 0.35*s; });
    grip(0.03); guard(-0.045);
    mz = -1.12; fore = -0.42; top = 0.16;
  }

  /* детали конкретного скина */
  const short = def.slot === 'secondary';
  if(def.set && !worn && (cfg.wrap === 'diamond' || cfg.wrap === 'obsidian') ){
    for(let i=0;i<(melee?3:5);i++) P.cone(g,0.016,0.06,acc,(i%2?0.045:-0.045),0.035,-0.05-i*0.09,4).rotation.z = i%2?-0.9:0.9;
  }
  if(def.set || melee){ /* у клинков и сетов своя форма */ }
  else if(ws.id === 'carbon'){
    for(let i=0;i<4;i++) P.box(g,0.098,0.02,0.02,acc,0,0.02,-0.04-i*(short?0.04:0.07)).rotation.x = 0.7;
    P.rb(g,0.03,0.03,short?0.14:0.3,dark,0,-0.06,-0.2);
  } else if(ws.id === 'sand'){
    P.tube(g,0.032,0.09,body,0,0.012,mz-0.02); mz -= 0.05;
    [-1,1].forEach(function(s){ P.rb(g,0.02,0.05,short?0.1:0.2,acc,0.052*s,-0.01,-0.15); });
  } else if(ws.id === 'tiger'){
    for(let i=0;i<(short?5:8);i++) P.box(g,0.096,0.11,0.016,acc,0,0,0.04-i*(short?0.045:0.06)).rotation.x = i%2?0.6:-0.3;
  } else if(ws.id === 'toxic'){
    [-1,1].forEach(function(s){ P.tube(g,0.022,short?0.12:0.22,acc,0.058*s,-0.02,-0.1); P.sph(g,0.025,dark,0.058*s,-0.02,short?-0.17:-0.22); });
  } else if(ws.id === 'sakura'){
    for(let i=0;i<(short?3:6);i++) for(let k=0;k<5;k++) P.sph(g,0.011,k?body:acc,(i%2?0.052:-0.052),0.02+Math.sin(k*1.26)*0.018,-0.04-i*0.08+Math.cos(k*1.26)*0.018);
  } else if(ws.id === 'galaxy'){
    for(let i=0;i<(short?5:9);i++) P.sph(g,0.008+(i%3)*0.005,acc,Math.sin(i*2.4)*0.07,top+0.02+Math.cos(i*1.7)*0.03,0.02-i*(short?0.04:0.08));
    P.ring(g,0.07,0.006,acc,0,0.012,mz+0.1).rotation.x = 0.5;
  } else if(ws.id === 'camo'){
    P.tube(g,0.034,short?0.14:0.2,dark,0,0.012,mz-0.06); mz -= short?0.13:0.16;
    if(wid !== 'sniper'){
      P.rb(g,0.045,0.05,0.09,dark,0,top+0.02,-0.1);
      P.tube(g,0.016,0.005,G.pmat('#ff2a2a','#ff2a2a'),0,top+0.03,-0.148);
    }
    if(!short) P.rb(g,0.035,0.12,0.045,acc,0,-0.11,fore);
  } else if(ws.id === 'ice'){
    for(let i=0;i<(short?4:7);i++){
      const c = P.cone(g,0.022,0.09+(i%3)*0.035,acc,(i%2?0.04:-0.04),top+0.01,-0.02-i*(short?0.06:0.09),5);
      c.rotation.z = (i%2?-0.6:0.6); c.rotation.x = 0.25;
    }
    P.cone(g,0.03,0.2,acc,0,-0.06,mz+0.12,5).rotation.x = -Math.PI/2;
  } else if(ws.id === 'neon'){
    for(let i=0;i<(short?3:5);i++) P.ring(g,0.05,0.008,acc,0,0.012,mz+0.05+i*0.06);
    P.sph(g,0.042,acc,0,top+0.02,0.03);
    [-1,1].forEach(function(s){ P.box(g,0.006,0.012,short?0.26:0.5,acc,0.047*s,0,-0.2); });
  } else if(ws.id === 'lava'){
    P.sph(g,0.05,body,0,0.012,mz+0.06,1.1,1,1.4);
    [-1,1].forEach(function(s){
      P.sph(g,0.012,acc,0.035*s,0.045,mz+0.03);
      P.cone(g,0.014,0.11,acc,0.04*s,0.07,mz+0.11,6).rotation.x = 1.1;
    });
    for(let i=0;i<(short?3:6);i++) P.cone(g,0.018,0.07,acc,0,top+0.015,0.02-i*(short?0.07:0.095),4).rotation.x = 0.5;
  } else if(ws.id === 'gold'){
    [-1,0,1].forEach(function(s){ P.cone(g,0.015,s?0.05:0.075,acc,0.024*s,top+0.025,0.06,6); });
    P.ring(g,0.05,0.007,acc,0,0.012,mz+0.05);
    [-1,1].forEach(function(s){
      P.sph(g,0.016,G.pmat('#e0163a','#60000f',true),0.043*s,0.005,-0.06);
      P.box(g,0.004,0.015,short?0.2:0.36,acc,0.042*s,-0.028,-0.18);
    });
  }

  if(cfg.attach && def.slot === 'secondary'){
    const pal = G.setPalette(cfg.attach, cfg.attachWrap);
    mz -= G.MUZZLES[cfg.attach](g, setMats(pal, cfg.attachWrap), mz);
  }
  G.bake(g);
  const back = melee ? 0.16 : 0.3;
  if(ws.pattern) planarUV(g, mz, back);
  const neon = G.byId(G.NEONS, cfg.neon === undefined ? G.save.neon : cfg.neon);
  if(neon.id !== 'off') addNeon(g, neon);
  const muzzle = new THREE.Object3D();
  muzzle.position.set(0,0.012,mz);
  g.add(muzzle);
  const flash = new THREE.Group();
  P.cone(flash,0.07,0.24,flashMat,0,0,-0.12,7).rotation.x = -Math.PI/2;
  P.box(flash,0.3,0.025,0.025,flashMat,0,0,-0.06);
  P.box(flash,0.025,0.3,0.025,flashMat,0,0,-0.06);
  flash.visible = false;
  muzzle.add(flash);
  return {group:g, muzzle:muzzle, flash:flash, fore:fore, top:top, center:(mz+back)/2, len:back-mz, spin:spin};
};

})(window.G);

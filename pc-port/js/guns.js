'use strict';
/* Новые стволы и магазинные ножи. Клинок — отдельная сетка с цветом на каждой вершине (скины). */
(function(G){

const PI = Math.PI;
const B = G.WBUILD;
const grip = G.gripOn;

/* ---------- стволы ---------- */
B.deagle = function(g,M){
  const P = G.P;
  P.rb(g,0.085,0.095,0.38,M.body,0,0.02,-0.12,0.018); P.rb(g,0.07,0.05,0.27,M.dark,0,-0.047,-0.08);
  P.tube(g,0.026,0.05,M.dark,0,0.02,-0.33); P.rb(g,0.035,0.022,0.37,M.acc,0,0.075,-0.12);
  [-0.22,-0.17,-0.12].forEach(function(z){ P.box(g,0.09,0.018,0.022,M.dark,0,0.035,z); });
  for(let i=0;i<3;i++) P.box(g,0.091,0.07,0.012,M.dark,0,0.02,0.02-i*0.025);
  grip(g,M,0.03);
  return {mz:-0.37, fore:-0.05, top:0.09};
};
B.hornet = function(g,M){
  const P = G.P;
  P.rb(g,0.07,0.105,0.26,M.body,0,0.005,-0.07,0.025); P.tube(g,0.018,0.09,M.dark,0,0.015,-0.23);
  P.rb(g,0.042,0.2,0.055,M.dark,0,-0.21,0.04); P.rb(g,0.05,0.025,0.07,M.acc,0,-0.315,0.04);
  P.rb(g,0.035,0.09,0.035,M.dark,0,-0.09,-0.16); P.rb(g,0.03,0.03,0.16,M.acc,0,0.07,-0.07);
  grip(g,M,0.02);
  return {mz:-0.29, fore:-0.16, top:0.085};
};
B.m4 = function(g,M){
  const P = G.P;
  P.rb(g,0.072,0.11,0.32,M.body,0,0,-0.08,0.018); P.rb(g,0.082,0.082,0.3,M.acc,0,0.005,-0.39,0.022);
  for(let i=0;i<7;i++){ P.box(g,0.092,0.014,0.018,M.dark,0,0.005,-0.27-i*0.04); P.box(g,0.02,0.092,0.018,M.dark,0,0.005,-0.27-i*0.04); }
  P.tube(g,0.017,0.34,M.dark,0,0.01,-0.71); P.tube(g,0.026,0.07,M.dark,0,0.01,-0.87);
  P.box(g,0.016,0.085,0.02,M.dark,0,0.065,-0.58);
  P.rb(g,0.05,0.025,0.2,M.dark,0,0.065,-0.08); P.rb(g,0.055,0.065,0.085,M.body,0,0.11,-0.07); P.box(g,0.035,0.04,0.004,G.pmat('#40ff90','#20a050'),0,0.115,-0.115);
  P.rb(g,0.052,0.19,0.085,M.dark,0,-0.14,-0.17).rotation.x = 0.16;
  P.tube(g,0.022,0.17,M.dark,0,0.005,0.16); P.rb(g,0.055,0.13,0.11,M.body,0,-0.025,0.25);
  grip(g,M,0.02);
  return {mz:-0.92, fore:-0.42, top:0.14};
};
B.dmr = function(g,M){
  const P = G.P;
  P.rb(g,0.07,0.085,0.66,M.body,0,-0.01,-0.2,0.025); P.rb(g,0.062,0.12,0.26,M.body,0,-0.04,0.2,0.035);
  P.tube(g,0.018,0.5,M.dark,0,0.02,-0.76); P.tube(g,0.027,0.12,M.acc,0,0.02,-0.96);
  P.tube(g,0.03,0.22,M.dark,0,0.105,-0.14); P.tube(g,0.042,0.05,M.acc,0,0.105,-0.27); P.tube(g,0.037,0.04,M.acc,0,0.105,-0.02);
  [-0.21,-0.08].forEach(function(z){ P.box(g,0.022,0.04,0.025,M.dark,0,0.06,z); });
  P.rb(g,0.05,0.12,0.09,M.dark,0,-0.11,-0.2);
  grip(g,M,0.03);
  return {mz:-1.04, fore:-0.42, top:0.15};
};
B.auto = function(g,M){
  const P = G.P;
  P.rb(g,0.095,0.13,0.38,M.body,0,0,-0.09,0.03); P.tube(g,0.038,0.3,M.dark,0,0.025,-0.43);
  [-0.33,-0.42,-0.51].forEach(function(z){ P.ring(g,0.046,0.012,M.acc,0,0.025,z); });
  P.cyl(g,0.11,0.11,0.085,M.dark,0,-0.15,-0.15,16).rotation.z = PI/2; P.cyl(g,0.045,0.045,0.095,M.acc,0,-0.15,-0.15,12).rotation.z = PI/2;
  P.rb(g,0.05,0.05,0.2,M.acc,0,0.095,-0.1); P.rb(g,0.075,0.12,0.24,M.dark,0,-0.02,0.2);
  grip(g,M,0.03);
  return {mz:-0.6, fore:-0.36, top:0.12};
};
B.lmg = function(g,M){
  const P = G.P;
  P.rb(g,0.1,0.13,0.46,M.body,0,0,-0.1,0.025); P.tube(g,0.022,0.52,M.dark,0,0.015,-0.76); P.tube(g,0.034,0.08,M.dark,0,0.015,-1.03);
  for(let i=0;i<6;i++) P.ring(g,0.038,0.01,M.acc,0,0.015,-0.39-i*0.055);
  P.rb(g,0.14,0.15,0.17,M.acc,-0.03,-0.14,-0.12); P.box(g,0.145,0.02,0.175,M.dark,-0.03,-0.08,-0.12);
  P.box(g,0.015,0.05,0.015,M.dark,0,0.085,-0.02); P.box(g,0.015,0.05,0.015,M.dark,0,0.085,-0.22); P.rb(g,0.03,0.025,0.24,M.dark,0,0.115,-0.12);
  [-1,1].forEach(function(s){ P.cyl(g,0.01,0.01,0.24,M.dark,0.07*s,-0.1,-0.78).rotation.z = 0.5*s; });
  P.rb(g,0.08,0.14,0.26,M.dark,0,-0.025,0.24);
  grip(g,M,0.05);
  return {mz:-1.08, fore:-0.42, top:0.13};
};
B.crossbow = function(g,M){
  const P = G.P;
  P.rb(g,0.065,0.075,0.56,M.body,0,-0.01,-0.16,0.02); P.rb(g,0.065,0.13,0.2,M.body,0,-0.04,0.22,0.035);
  [-1,1].forEach(function(s){
    const a = P.rb(g,0.22,0.028,0.045,M.acc,0.11*s,0.015,-0.42); a.rotation.y = 0.28*s;
    const b = P.rb(g,0.15,0.022,0.035,M.dark,0.27*s,0.015,-0.34); b.rotation.y = 0.75*s;
    const c = P.box(g,0.34,0.006,0.006,M.dark,0.165*s,0.035,-0.21); c.rotation.y = -0.34*s;
    P.sph(g,0.022,M.acc,0.33*s,0.015,-0.27);
  });
  P.tube(g,0.009,0.4,M.acc,0,0.045,-0.3); P.cone(g,0.022,0.075,M.dark,0,0.045,-0.53,4).rotation.x = -PI/2;
  P.tube(g,0.026,0.14,M.dark,0,0.11,-0.04); P.box(g,0.018,0.05,0.03,M.dark,0,0.065,-0.04);
  grip(g,M,0.03);
  return {mz:-0.56, fore:-0.3, top:0.14};
};
B.plasma = function(g,M){
  const P = G.P, glow = G.pmat('#30e8ff','#20c0e0');
  P.rb(g,0.11,0.13,0.4,M.body,0,0.005,-0.1,0.055); P.sph(g,0.05,glow,0.052,0.01,-0.07,0.5,1,1.5); P.sph(g,0.05,glow,-0.052,0.01,-0.07,0.5,1,1.5);
  [-1,1].forEach(function(s){ P.rb(g,0.02,0.03,0.4,M.acc,0.035*s,0.02+0.04*s,-0.48); });
  P.tube(g,0.017,0.36,glow,0,0.012,-0.46);
  for(let i=0;i<4;i++) P.ring(g,0.05,0.011,M.dark,0,0.012,-0.36-i*0.085);
  P.sph(g,0.038,glow,0,0.012,-0.68);
  P.rb(g,0.02,0.07,0.2,M.acc,0,0.095,-0.02); P.rb(g,0.075,0.12,0.2,M.body,0,-0.02,0.19);
  grip(g,M,0.03);
  return {mz:-0.72, fore:-0.34, top:0.13};
};
B.minigun = function(g,M){
  const P = G.P;
  P.rb(g,0.13,0.15,0.34,M.body,0,0,-0.02,0.04); P.cyl(g,0.1,0.1,0.11,M.dark,0,-0.14,0.02,14).rotation.z = PI/2;
  P.rb(g,0.03,0.03,0.24,M.dark,0,0.13,-0.06); [-0.16,0.04].forEach(function(z){ P.box(g,0.025,0.07,0.025,M.dark,0,0.09,z); });
  const spin = new THREE.Group(); spin.position.set(0,0.005,0); g.add(spin);
  for(let i=0;i<6;i++){ const a = i*PI/3; P.tube(spin,0.016,0.7,M.dark,Math.cos(a)*0.05,Math.sin(a)*0.05,-0.54); }
  [-0.26,-0.55,-0.86].forEach(function(z){ P.tube(spin,0.078,0.035,M.acc,0,0,z); });
  grip(g,M,0.09);
  return {mz:-0.93, fore:-0.3, top:0.15, spin:spin};
};
B.rpg = function(g,M){
  const P = G.P;
  P.tube(g,0.058,0.86,M.body,0,0.035,-0.14); [-0.52,-0.2,0.18].forEach(function(z){ P.tube(g,0.068,0.04,M.acc,0,0.035,z); });
  P.cyl(g,0.06,0.11,0.14,M.dark,0,0.035,0.34,14).rotation.x = -PI/2;
  P.tube(g,0.04,0.12,M.dark,0,0.035,-0.62); P.sph(g,0.082,M.acc,0,0.035,-0.73,1,1,1.3); P.cone(g,0.075,0.17,M.body,0,0.035,-0.9,10).rotation.x = -PI/2;
  P.rb(g,0.04,0.075,0.07,M.dark,0,0.13,-0.22); P.rb(g,0.05,0.14,0.07,M.dark,0,-0.09,-0.28);
  grip(g,M,0.02);
  return {mz:-0.99, fore:-0.28, top:0.17};
};

/* ---------- клинок ---------- */
/* profile(u) -> [низ, верх]; клинок растёт от z0 в сторону -Z */
function blade(g, ks, z0, len, t, profile){
  const N = 46, K = 9, pos = [], col = [];
  const vert = function(u, v, side){
    const p = profile(u);
    const th = t * (u > 0.82 ? Math.max(0.05, (1-u)/0.18) : 1) * Math.min(1, 0.12 + v*2.4);
    pos.push(side*th, p[0] + (p[1]-p[0])*v, -z0 - u*len);
    const c = ks.paint(u, v), edge = v < 0.12 ? 0.28 : 0;
    col.push(c[0] + (1-c[0])*edge, c[1] + (1-c[1])*edge, c[2] + (1-c[2])*edge);
  };
  const quad = function(a,b,c,d){ [a,b,c,a,c,d].forEach(function(q){ vert(q[0],q[1],q[2]); }); };
  for(let i=0;i<N;i++){
    const u0 = i/N, u1 = (i+1)/N;
    for(let k=0;k<K;k++){
      const v0 = k/K, v1 = (k+1)/K;
      [-1,1].forEach(function(s){ quad([u0,v0,s],[u1,v0,s],[u1,v1,s],[u0,v1,s]); });
    }
    quad([u0,1,-1],[u1,1,-1],[u1,1,1],[u0,1,1]);
    quad([u0,0,-1],[u1,0,-1],[u1,0,1],[u0,0,1]);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const mat = new THREE.MeshPhongMaterial({vertexColors:true, specular:new THREE.Color(0x999999), shininess:70, side:THREE.DoubleSide});
  if(ks.glow){ mat.emissive.set(ks.glow); }
  const m = new THREE.Mesh(geo, mat);
  m.userData.own = true; m.userData.keep = true;
  g.add(m);
  return m;
}
const over = function(u, a){ return u > a ? (u-a)/(1-a) : 0; };

B.knife = function(g,M){
  const P = G.P;
  P.rb(g,0.038,0.048,0.15,M.body,0,0,0.02); for(let i=0;i<4;i++) P.box(g,0.042,0.052,0.01,M.dark,0,0,-0.02+i*0.028);
  P.rb(g,0.045,0.11,0.022,M.metal,0,0,-0.065); P.ring(g,0.022,0.008,M.metal,0,0.058,-0.065); P.rb(g,0.045,0.055,0.022,M.metal,0,0,0.1);
  blade(g,M.ks,0.075,0.3,0.007,function(u){ const k = over(u,0.72); return [-0.028 + k*k*0.052, 0.032 - over(u,0.86)*0.008]; });
  return {mz:-0.4, fore:0, top:0.06};
};
B.bowie = function(g,M){
  const P = G.P;
  P.rb(g,0.042,0.055,0.17,M.body,0,0,0.02,0.018); [-0.01,0.05].forEach(function(z){ P.tube(g,0.008,0.048,M.metal,0,0,z).rotation.set(0,0,PI/2); });
  P.rb(g,0.05,0.13,0.025,M.acc,0,0,-0.075); P.sph(g,0.033,M.acc,0,0,0.12);
  blade(g,M.ks,0.085,0.37,0.008,function(u){ const k = over(u,0.65); return [-0.045 + k*k*0.075, 0.038 - Math.sin(k*PI)*0.018 - k*0.008]; });
  return {mz:-0.47, fore:0, top:0.07};
};
B.karambit = function(g,M){
  const P = G.P;
  [0,1,2].forEach(function(i){ P.rb(g,0.038,0.05,0.062,M.body,0,i*i*0.006,-0.045+i*0.052).rotation.x = -i*0.16; });
  P.ring(g,0.038,0.011,M.metal,0,0.035,0.125).rotation.y = PI/2;
  P.sph(g,0.012,M.metal,0.02,0,-0.04); P.sph(g,0.012,M.metal,-0.02,0,-0.04);
  blade(g,M.ks,0.07,0.25,0.007,function(u){ const c = -0.2*u*u, w = 0.04*Math.pow(1-u,0.75) + 0.0008; return [c-w, c+w]; });
  return {mz:-0.33, fore:0, top:0.07};
};
B.butterfly = function(g,M){
  const P = G.P;
  [-1,1].forEach(function(s){
    const h = new THREE.Group(); h.position.set(0,0,-0.055); h.rotation.x = 0.07*s; g.add(h);
    P.rb(h,0.03,0.026,0.2,M.body,0,0.022*s,0.1); [0.045,0.095,0.145].forEach(function(z){ P.ring(h,0.008,0.003,M.dark,0.016,0.022*s,z).rotation.y = PI/2; });
    P.sph(h,0.009,M.metal,0.017,0.014*s,0);
  });
  P.rb(g,0.02,0.05,0.03,M.metal,0,0,-0.065);
  blade(g,M.ks,0.075,0.32,0.006,function(u){ const k = over(u,0.74); return [-0.025 + k*0.025 + (u>0.1&&u<0.22?0.006:0), 0.025 - k*k*0.025]; });
  return {mz:-0.42, fore:0, top:0.06};
};
B.kunai = function(g,M){
  const P = G.P;
  P.tube(g,0.018,0.15,M.body,0,0,0.02); for(let i=0;i<5;i++) P.ring(g,0.019,0.004,M.acc,0,0,-0.03+i*0.027);
  P.ring(g,0.033,0.008,M.metal,0,0,0.125).rotation.y = PI/2;
  blade(g,M.ks,0.055,0.27,0.01,function(u){ const w = u < 0.35 ? 0.012 + u/0.35*0.038 : 0.05*(1-(u-0.35)/0.65) + 0.0006; return [-w, w]; });
  return {mz:-0.34, fore:0, top:0.06};
};
B.stiletto = function(g,M){
  const P = G.P;
  P.rb(g,0.03,0.036,0.17,M.body,0,0,0.025,0.012); P.sph(g,0.022,M.metal,0,0,0.12);
  P.rb(g,0.022,0.14,0.016,M.metal,0,0,-0.068); [-1,1].forEach(function(s){ P.sph(g,0.012,M.metal,0,0.072*s,-0.068); });
  blade(g,M.ks,0.07,0.4,0.006,function(u){ const w = 0.02*(1-u*0.9) * (1 - over(u,0.85)) + 0.0006; return [-w, w]; });
  return {mz:-0.48, fore:0, top:0.08};
};
B.machete = function(g,M){
  const P = G.P;
  P.rb(g,0.036,0.052,0.2,M.body,0,0,0.04,0.016); [0,0.05,0.1].forEach(function(z){ P.tube(g,0.008,0.042,M.metal,0,0,z).rotation.set(0,0,PI/2); });
  P.rb(g,0.038,0.075,0.02,M.dark,0,0,-0.06);
  blade(g,M.ks,0.065,0.56,0.006,function(u){ const k = over(u,0.86); return [-0.03 - 0.04*u + k*k*0.115, 0.032 + k*0.013]; });
  return {mz:-0.63, fore:0, top:0.06};
};
B.tomahawk = function(g,M){
  const P = G.P;
  P.tube(g,0.02,0.55,M.body,0,0,-0.14); [0.09,0.05,0.01,-0.03].forEach(function(z){ P.ring(g,0.022,0.006,M.dark,0,0,z); });
  P.rb(g,0.048,0.062,0.09,M.dark,0,0,-0.36);
  const h = new THREE.Group(); h.position.set(0,-0.015,-0.36); h.rotation.x = -PI/2; g.add(h);
  blade(h,M.ks,0,0.17,0.014,function(u){ const w = 0.032 + u*u*0.062; return [-w - u*0.03, w - u*0.012]; });
  P.cone(g,0.026,0.11,M.metal,0,0.075,-0.36,5);
  return {mz:-0.45, fore:0, top:0.13};
};

})(window.G);

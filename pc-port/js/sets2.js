'use strict';
/* Ещё пять паков: Пират, Викинг, Космос, Демон, Титан. */
(function(G){

const PI = Math.PI;
const B = G.WBUILD;
const base = G.sniperBase;
const end = {mz:-1.1, fore:-0.42, top:0.16};
const out = function(mz, top){ return {mz:mz, fore:-0.42, top:top || end.top}; };

/* ---------- Пират ---------- */
B.sn_pirate = function(g,M){
  const P = G.P; base(g,M);
  /* щупальце обвивает ствол, на конце раструб пушки */
  for(let i=0;i<30;i++){ const a = i*0.72, z = -0.38-i*0.02; P.sph(g,0.026-i*0.0005,M.body,Math.cos(a)*0.038,0.01+Math.sin(a)*0.038,z); if(i%3===0) P.sph(g,0.009,M.acc,Math.cos(a)*0.063,0.01+Math.sin(a)*0.063,z); }
  P.cyl(g,0.06,0.033,0.12,M.acc,0,0.01,-1.04,14).rotation.x = -PI/2; P.ring(g,0.06,0.01,M.trim,0,0.01,-1.1);
  P.cyl(g,0.05,0.05,0.014,M.acc,0.045,-0.01,0.2,16).rotation.z = PI/2; P.box(g,0.006,0.07,0.012,M.trim,0.055,-0.01,0.2);
  return out(-1.12);
};
B.kn_pirate = function(g,M){
  const P = G.P;
  P.tube(g,0.022,0.17,M.trim,0,0,0.03); P.sph(g,0.032,M.acc,0,0,0.13);
  P.ring(g,0.075,0.011,M.acc,0,-0.012,0.02).rotation.y = PI/2; P.rb(g,0.05,0.12,0.02,M.acc,0,0,-0.065);
  for(let i=0;i<8;i++){ const z = -0.12-i*0.075, y = i*i*0.0036, w = i<6 ? 0.06+i*0.004 : 0.055-(i-6)*0.022;
    P.box(g,0.012,w,0.082,M.blade,0,y,z).rotation.x = i*0.075; P.box(g,0.016,0.011,0.082,M.acc,0,y+w/2,z).rotation.x = i*0.075; }
  return {mz:-0.72, fore:0.08, top:0.2};
};
/* ---------- Викинг ---------- */
function wolf(P,g,M,z,k){
  P.sph(g,0.065*k,M.trim,0,0.015,z,1,0.95,1.2); P.rb(g,0.06*k,0.04*k,0.12*k,M.trim,0,0.03,z-0.085*k); P.rb(g,0.045*k,0.018*k,0.11*k,M.trim,0,-0.028*k,z-0.075*k).rotation.x = 0.3;
  [-1,1].forEach(function(s){ P.cone(g,0.022*k,0.085*k,M.body,0.04*k*s,0.09*k,z+0.01,5).rotation.z = -0.3*s; P.sph(g,0.012*k,M.acc,0.04*k*s,0.045*k,z-0.055*k); P.cone(g,0.007*k,0.035*k,G.pmat('#f2ead8'),0.022*k*s,-0.008,z-0.12*k,4).rotation.x = PI; });
}
B.sn_viking = function(g,M){
  const P = G.P; base(g,M); wolf(P,g,M,-0.99,1);
  for(let i=0;i<6;i++){ const z = -0.3+i*0.075; P.box(g,0.004,0.045,0.008,M.acc,0.04,0.005,z); P.box(g,0.004,0.008,0.028,M.acc,0.04,0.005+(i%2?0.014:-0.012),z-0.01).rotation.x = i%2?0.6:-0.6; }
  const sh = new THREE.Group(); sh.position.set(0.075,-0.015,0.2); sh.rotation.y = PI/2; g.add(sh);
  P.tube(sh,0.085,0.018,M.body,0,0,0); P.ring(sh,0.085,0.01,M.trim,0,0,0.01); P.sph(sh,0.025,M.acc,0,0,0.014);
  for(let i=0;i<9;i++) P.sph(g,0.03,M.trim,0,0.055,-0.42-i*0.05,1,0.6,1);
  return out(-1.13);
};
B.kn_viking = function(g,M){
  const P = G.P;
  P.tube(g,0.022,0.6,M.body,0,0,-0.14); [0.12,0.07,0.02,-0.03].forEach(function(z){ P.ring(g,0.025,0.007,M.acc,0,0,z); });
  P.rb(g,0.052,0.075,0.12,M.trim,0,0,-0.4);
  [-1,1].forEach(function(s){
    P.rb(g,0.022,0.09,0.11,M.blade,0,0.075*s,-0.4,0.006); P.rb(g,0.014,0.055,0.22,M.blade,0,0.135*s,-0.4,0.005);
    P.box(g,0.025,0.012,0.2,M.acc,0,0.118*s,-0.4);
  });
  P.cone(g,0.028,0.14,M.trim,0,0,-0.52,5).rotation.x = -PI/2; P.sph(g,0.034,M.trim,0,0,0.18);
  return {mz:-0.58, fore:0.08, top:0.18};
};
/* ---------- Космос ---------- */
B.sn_cosmos = function(g,M){
  const P = G.P; base(g,M);
  for(let i=0;i<4;i++){ const r = P.ring(g,0.085-i*0.008,0.007,M.acc,0,0.01,-0.48-i*0.14); r.rotation.set(0.5*(i%2?1:-1),0.4,0); P.sph(g,0.015,M.trim,(i%2?-1:1)*(0.082-i*0.008),0.01,-0.48-i*0.14); }
  P.sph(g,0.055,M.body,0,0.015,-1.03); P.ring(g,0.085,0.008,M.trim,0,0.015,-1.03).rotation.x = 1.25; P.sph(g,0.022,M.acc,0,0.015,-1.09);
  for(let i=0;i<10;i++) P.sph(g,0.007+(i%3)*0.004,M.trim,(i%2?0.048:-0.048),-0.02+Math.sin(i*2.1)*0.04,0.3-i*0.06);
  P.cone(g,0.03,0.2,M.acc,0,0.04,0.46,4).rotation.x = PI/2;
  return out(-1.14);
};
B.kn_cosmos = function(g,M){
  const P = G.P;
  P.tube(g,0.022,0.19,M.body,0,0,0.035); P.sph(g,0.036,M.acc,0,0,0.15);
  P.sph(g,0.045,M.trim,0,0,-0.09);
  for(let i=0;i<5;i++){ const a = i*PI*2/5; const c = P.cone(g,0.018,0.1,M.acc,0,Math.sin(a)*0.075+0.0,-0.09+Math.cos(a)*0.075,4); c.rotation.x = PI/2 - a; }
  for(let i=0;i<6;i++){ const c = P.cone(g,0.038-i*0.003,0.13,i%2?M.acc:M.blade,0,(i%2?0.008:-0.008),-0.18-i*0.085,4); c.rotation.x = -PI/2; c.scale.set(0.35,1,1); }
  P.ring(g,0.07,0.004,M.acc,0,0,-0.24).rotation.set(0.7,0.5,0);
  return {mz:-0.72, fore:0.08, top:0.1};
};
/* ---------- Демон ---------- */
function skull(P,g,M,z,k){
  const bone = G.pmat('#d8ceb8'), black = G.pmat('#0a0608');
  P.sph(g,0.066*k,bone,0,0.025,z,1,1,1.1); P.rb(g,0.065*k,0.04*k,0.07*k,bone,0,-0.035*k,z-0.045*k);
  [-1,1].forEach(function(s){ P.sph(g,0.02*k,black,0.03*k*s,0.028,z-0.062*k); P.sph(g,0.01*k,M.acc,0.03*k*s,0.028,z-0.078*k); P.cone(g,0.02*k,0.14*k,M.trim,0.065*k*s,0.09*k,z+0.02,6).rotation.set(0.5,0,-0.8*s); });
  for(let i=-2;i<3;i++) P.box(g,0.009*k,0.022*k,0.009*k,bone,i*0.013*k,-0.058*k,z-0.08*k);
}
B.sn_demon = function(g,M){
  const P = G.P; base(g,M); skull(P,g,M,-1.0,1);
  [-1,1].forEach(function(s){
    for(let i=0;i<4;i++){ const w = P.cone(g,0.016,0.24-i*0.035,i?M.trim:M.acc,(0.09+i*0.022)*s,0.075-i*0.035,-0.05+i*0.055,4); w.rotation.set(0.75,0,-(0.75+i*0.2)*s); }
    P.box(g,0.006,0.012,0.55,M.acc,0.028*s,0.03,-0.62);
  });
  for(let i=0;i<5;i++) P.cone(g,0.02,0.11,M.trim,0,-0.055,-0.45-i*0.09,4).rotation.x = PI-0.5;
  return out(-1.13);
};
B.kn_demon = function(g,M){
  const P = G.P;
  P.tube(g,0.02,0.6,M.trim,0,0,-0.15); [0.1,0.04,-0.02].forEach(function(z){ P.ring(g,0.022,0.007,M.acc,0,0,z); });
  P.sph(g,0.05,M.body,0,0,-0.45); P.sph(g,0.017,M.acc,0.042,0.01,-0.46); P.sph(g,0.017,M.acc,-0.042,0.01,-0.46);
  /* серп косы дугой вниз */
  for(let i=0;i<10;i++){ const t = i/9, y = -0.05-t*0.3, z = -0.45 + t*t*0.26, w = 0.085*(1-t)+0.01;
    P.box(g,0.011,0.042,w,M.blade,0,y,z).rotation.x = t*1.2; P.box(g,0.014,0.042,0.012,M.acc,0,y,z-w/2).rotation.x = t*1.2; }
  P.cone(g,0.025,0.13,M.body,0,0.09,-0.45,5); P.sph(g,0.03,M.acc,0,0,0.17);
  return {mz:-0.52, fore:0.08, top:0.15};
};
/* ---------- Титан ---------- */
B.sn_mecha = function(g,M){
  const P = G.P; base(g,M);
  P.rb(g,0.12,0.13,0.26,M.body,0,0,-0.24,0.02); P.rb(g,0.1,0.09,0.3,M.trim,0,0.005,-0.55,0.015);
  for(let i=0;i<5;i++) P.box(g,0.105,0.012,0.02,M.acc,0,0.02,-0.43-i*0.055);
  [-1,1].forEach(function(s){ P.tube(g,0.014,0.4,M.blade,0.062*s,-0.045,-0.56); P.tube(g,0.022,0.14,M.trim,0.062*s,-0.045,-0.36); P.rb(g,0.02,0.07,0.17,M.body,0.052*s,0,0.24,0.006); });
  P.rb(g,0.09,0.085,0.14,M.body,0,0.01,-1.02,0.015); [-1,1].forEach(function(s){ P.box(g,0.095,0.012,0.022,M.trim,0,0.01+0.02*s,-1.0); });
  P.sph(g,0.03,M.acc,0,0.01,-1.1);
  return out(-1.13);
};
B.kn_mecha = function(g,M){
  const P = G.P;
  P.rb(g,0.045,0.06,0.18,M.trim,0,0,0.04,0.012); P.rb(g,0.09,0.13,0.14,M.body,0,0,-0.12,0.02); P.tube(g,0.022,0.1,M.acc,0.045,0,-0.12).rotation.set(0,0,PI/2);
  P.rb(g,0.02,0.1,0.48,M.blade,0,0,-0.42,0.008); P.box(g,0.026,0.02,0.44,M.body,0,0,-0.4);
  for(let i=0;i<11;i++){ const z = -0.21-i*0.042; P.cone(g,0.014,0.038,M.acc,0,0.065,z,4).rotation.x = -0.5; P.cone(g,0.014,0.038,M.acc,0,-0.065,z,4).rotation.x = PI+0.5; }
  P.tube(g,0.05,0.022,M.trim,0,0,-0.66).rotation.set(0,0,PI/2);
  return {mz:-0.72, fore:0.08, top:0.1};
};

Object.assign(G.MUZZLES, {
  pirate:function(g,M,z){ const P = G.P; P.cyl(g,0.05,0.028,0.12,M.acc,0,0.012,z-0.06,14).rotation.x = -PI/2; P.ring(g,0.05,0.009,M.trim,0,0.012,z-0.12); P.ring(g,0.032,0.008,M.body,0,0.012,z-0.03); return 0.13; },
  viking:function(g,M,z){ wolf(G.P,g,M,z-0.06,0.8); return 0.17; },
  cosmos:function(g,M,z){ const P = G.P; P.sph(g,0.034,M.body,0,0.012,z-0.06); P.ring(g,0.06,0.006,M.acc,0,0.012,z-0.06).rotation.x = 1.2; P.ring(g,0.045,0.005,M.trim,0,0.012,z-0.11); P.sph(g,0.012,M.acc,0,0.012,z-0.13); return 0.14; },
  demon:function(g,M,z){ skull(G.P,g,M,z-0.06,0.72); return 0.14; },
  mecha:function(g,M,z){ const P = G.P; P.tube(g,0.022,0.07,M.blade,0,0.012,z-0.035); P.rb(g,0.075,0.07,0.085,M.body,0,0.012,z-0.11,0.012); P.box(g,0.08,0.012,0.02,M.acc,0,0.012,z-0.11); return 0.16; }
});

})(window.G);

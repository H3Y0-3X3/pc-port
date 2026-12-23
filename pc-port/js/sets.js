'use strict';
/* Новое оружие, клинки, снайперки сетов и насадки на пистолет. Ствол смотрит в -Z. */
(function(G){

const PI = Math.PI;
function grip(g,M,z){ const m = G.P.rb(g,0.055,0.17,0.08,M.dark,0,-0.11,z); m.rotation.x = -0.25; G.P.ring(g,0.038,0.008,M.dark,0,-0.075,z-0.08).rotation.y = PI/2; }

/* общая основа снайперки сета, дальше каждый сет навешивает своё */
function sniperBase(g,M){
  const P = G.P;
  P.rb(g,0.075,0.095,0.48,M.body,0,0,-0.14,0.022);
  P.tube(g,0.022,0.66,M.trim,0,0.01,-0.69);
  P.tube(g,0.036,0.28,M.trim,0,0.115,-0.14);
  P.tube(g,0.052,0.06,M.body,0,0.115,-0.3);
  P.tube(g,0.047,0.05,M.body,0,0.115,0.01);
  P.tube(g,0.04,0.008,M.acc,0,0.115,-0.333);
  [-0.2,-0.07].forEach(function(z){ P.box(g,0.025,0.05,0.03,M.dark,0,0.068,z); });
  P.rb(g,0.05,0.1,0.08,M.trim,0,-0.09,-0.19);
  P.rb(g,0.062,0.1,0.3,M.body,0,-0.035,0.24);
  P.rb(g,0.068,0.16,0.04,M.trim,0,-0.055,0.4);
  [-1,1].forEach(function(s){ P.box(g,0.006,0.014,0.42,M.acc,0.04*s,-0.02,-0.14); });
  grip(g,M,0.03);
}

G.sniperBase = sniperBase;
G.gripOn = grip;
const B = G.WBUILD = {
  smg:function(g,M){
    const P = G.P;
    P.rb(g,0.075,0.11,0.34,M.body,0,0,-0.1,0.025); P.tube(g,0.02,0.16,M.dark,0,0.01,-0.34); P.tube(g,0.032,0.07,M.acc,0,0.01,-0.3);
    P.rb(g,0.045,0.22,0.055,M.dark,0,-0.14,-0.17); P.rb(g,0.03,0.04,0.2,M.acc,0,0.07,-0.1);
    [-1,1].forEach(function(s){ P.box(g,0.012,0.012,0.22,M.dark,0.03*s,0.01,0.17); }); P.rb(g,0.075,0.11,0.03,M.dark,0,-0.02,0.29);
    grip(g,M,0.02);
    return {mz:-0.43, fore:-0.18, top:0.08};
  },
  revolver:function(g,M){
    const P = G.P;
    P.rb(g,0.055,0.06,0.3,M.body,0,0.035,-0.16,0.015); P.tube(g,0.02,0.3,M.dark,0,0.04,-0.18);
    P.tube(g,0.052,0.11,M.acc,0,0.005,-0.02);
    for(let i=0;i<6;i++) P.tube(g,0.012,0.115,M.dark,Math.cos(i*PI/3)*0.035,0.005+Math.sin(i*PI/3)*0.035,-0.02);
    P.rb(g,0.05,0.07,0.08,M.body,0,0,0.05); P.box(g,0.012,0.04,0.02,M.dark,0,0.07,0.07).rotation.x = 0.5;
    P.box(g,0.012,0.022,0.02,M.acc,0,0.076,-0.3);
    grip(g,M,0.07);
    return {mz:-0.34, fore:0.02, top:0.085};
  },
  knife:function(g,M){
    const P = G.P;
    P.rb(g,0.04,0.045,0.15,M.dark,0,0,0.02); P.box(g,0.05,0.1,0.025,M.acc,0,0,-0.065);
    P.rb(g,0.014,0.065,0.26,M.acc,0,0.008,-0.21,0.006);
    const t = P.cone(g,0.032,0.09,M.acc,0,0.008,-0.385,4); t.rotation.x = -PI/2; t.scale.set(0.25,1,1);
    P.box(g,0.018,0.012,0.2,M.body,0,0.02,-0.2);
    return {mz:-0.4, fore:0, top:0.05};
  },
  sn_samurai:function(g,M){
    const P = G.P; sniperBase(g,M);
    /* рога-кувагата на дульном срезе, обмотка цевья, веер на прикладе */
    [-1,1].forEach(function(s){ const c = P.cone(g,0.022,0.24,M.acc,0.06*s,0.07,-0.93,5); c.rotation.z = -0.7*s; c.rotation.x = -0.5; });
    for(let i=0;i<6;i++) P.box(g,0.082,0.102,0.018,M.trim,0,0,-0.3+i*0.045).rotation.z = i%2?0.08:-0.08;
    P.tube(g,0.05,0.012,M.acc,0.043,0,0.18).rotation.set(0,0,PI/2);
    P.tube(g,0.032,0.1,M.body,0,0.01,-0.98);
    return {mz:-1.05, fore:-0.42, top:0.16};
  },
  sn_cyber:function(g,M){
    const P = G.P; sniperBase(g,M);
    [-1,1].forEach(function(s){ P.rb(g,0.018,0.03,0.6,M.body,0,0.01+0.055*s,-0.72); });
    for(let i=0;i<6;i++) P.ring(g,0.052,0.01,M.acc,0,0.01,-0.5-i*0.095);
    P.rb(g,0.11,0.07,0.16,M.trim,0,0,0.02); P.sph(g,0.032,M.acc,0.06,0,0.02); P.sph(g,0.032,M.acc,-0.06,0,0.02);
    return {mz:-1.06, fore:-0.42, top:0.16};
  },
  sn_dragon:function(g,M){
    const P = G.P; sniperBase(g,M);
    P.sph(g,0.07,M.body,0,0.015,-1.0,1,0.9,1.4); P.rb(g,0.07,0.03,0.14,M.body,0,-0.045,-1.06).rotation.x = 0.3;
    [-1,1].forEach(function(s){
      P.sph(g,0.017,M.acc,0.052*s,0.045,-1.04);
      const h = P.cone(g,0.022,0.18,M.acc,0.055*s,0.1,-0.91,6); h.rotation.x = 1.15;
      P.cone(g,0.009,0.045,M.acc,0.025*s,-0.02,-1.1,4).rotation.x = PI;
    });
    for(let i=0;i<8;i++) P.cone(g,0.022,0.08,M.acc,0,0.06,-0.45-i*0.065,4).rotation.x = 0.6;
    for(let i=0;i<5;i++) P.sph(g,0.042,M.body,0,-0.04,0.12+i*0.06,1.2,0.8,1);
    return {mz:-1.12, fore:-0.42, top:0.16};
  },
  sn_pharaoh:function(g,M){
    const P = G.P; sniperBase(g,M);
    for(let i=0;i<7;i++) P.ring(g,0.028,0.007,i%2?M.acc:M.body,0,0.01,-0.45-i*0.08);
    P.sph(g,0.06,M.body,0.045,0,-0.06,0.6,0.9,1.3);
    [-1,1].forEach(function(s){ const w = P.rb(g,0.012,0.045,0.26,M.acc,0.052,0.045*s,-0.06); w.rotation.x = 0.3*s; });
    const t = P.cone(g,0.05,0.13,M.acc,0,0.01,-1.06,4); t.rotation.x = -PI/2;
    P.sph(g,0.028,M.acc,0,0.17,-0.14);
    return {mz:-1.13, fore:-0.42, top:0.19};
  },
  sn_frost:function(g,M){
    const P = G.P; sniperBase(g,M);
    for(let i=0;i<9;i++){
      const c = P.cone(g,0.022,0.09+(i%3)*0.05,M.acc,(i%2?0.035:-0.035),-0.045,-0.22-i*0.075,5);
      c.rotation.x = PI - 0.25; c.rotation.z = i%2?0.35:-0.35;
    }
    [-1,0,1].forEach(function(s){ const c = P.cone(g,0.025,0.2,M.acc,0.04*s,0.025+(s?0:0.03),-1.05,5); c.rotation.x = -PI/2; c.rotation.z = -0.25*s; });
    return {mz:-1.16, fore:-0.42, top:0.16};
  },
  kn_samurai:function(g,M){
    const P = G.P;
    P.tube(g,0.022,0.24,M.trim,0,0,0.04);
    for(let i=0;i<5;i++) P.box(g,0.047,0.047,0.014,M.body,0,0,-0.04+i*0.044).rotation.z = PI/4;
    P.tube(g,0.065,0.018,M.acc,0,0,-0.09);
    /* изогнутый клинок из сегментов */
    for(let i=0;i<7;i++){
      const z = -0.16-i*0.1, y = i*i*0.0032;
      const b = P.box(g,0.012,0.052,0.105,M.blade,0,y,z); b.rotation.x = i*0.065;
      P.box(g,0.016,0.012,0.105,M.acc,0,y+0.028,z).rotation.x = i*0.065;
    }
    const t = P.cone(g,0.03,0.11,M.blade,0,0.163,-0.85,4); t.rotation.x = -1.1; t.scale.set(0.2,1,1);
    return {mz:-0.9, fore:0.08, top:0.05};
  },
  kn_cyber:function(g,M){
    const P = G.P;
    P.rb(g,0.05,0.055,0.2,M.trim,0,0,0.03); P.rb(g,0.075,0.13,0.05,M.body,0,0,-0.09);
    P.rb(g,0.016,0.07,0.6,M.acc,0,0,-0.42,0.007); P.box(g,0.024,0.014,0.56,M.blade,0,0,-0.41);
    [-1,1].forEach(function(s){ P.rb(g,0.03,0.022,0.18,M.body,0,0.055*s,-0.19); });
    return {mz:-0.73, fore:0.08, top:0.07};
  },
  kn_dragon:function(g,M){
    const P = G.P;
    P.tube(g,0.022,0.2,M.trim,0,0,0.04); P.sph(g,0.04,M.acc,0,0,0.16);
    P.sph(g,0.055,M.body,0,0,-0.09,0.9,1.1,1);
    [-1,1].forEach(function(s){ P.cone(g,0.022,0.13,M.acc,0,0.075*s,-0.11,5).rotation.x = s>0?-0.6:-2.54; });
    for(let i=0;i<5;i++){
      P.box(g,0.016,0.085-i*0.01,0.12,M.blade,0,i*i*0.006,-0.17-i*0.11).rotation.x = i*0.11;
      P.cone(g,0.016,0.055,M.acc,0,0.06+i*i*0.006-i*0.005,-0.17-i*0.11,4).rotation.x = 0.7;
    }
    return {mz:-0.68, fore:0.08, top:0.08};
  },
  kn_pharaoh:function(g,M){
    const P = G.P;
    P.tube(g,0.022,0.2,M.trim,0,0,0.04); P.sph(g,0.033,M.acc,0,0,0.15);
    P.box(g,0.018,0.035,0.24,M.acc,0,0,-0.18);
    for(let i=0;i<8;i++){
      const a = i/7*PI*1.05;
      P.box(g,0.014,0.055,0.095,M.blade,0,Math.sin(a)*0.15,-0.44-Math.cos(a)*-0.15*-1).rotation.x = PI/2 - a;
    }
    P.sph(g,0.028,M.body,0,0,-0.07);
    return {mz:-0.62, fore:0.08, top:0.16};
  },
  kn_frost:function(g,M){
    const P = G.P;
    P.tube(g,0.022,0.5,M.trim,0,0,-0.1);
    [0.08,0,-0.08].forEach(function(z){ P.tube(g,0.027,0.022,M.body,0,0,z); });
    P.rb(g,0.05,0.09,0.09,M.body,0,0,-0.37);
    const a = P.cone(g,0.05,0.27,M.acc,0,0.17,-0.37,5); a.scale.set(0.5,1,1);
    const b = P.cone(g,0.065,0.16,M.blade,0,-0.11,-0.37,4); b.rotation.x = PI; b.scale.set(0.35,1,1.3);
    P.cone(g,0.02,0.12,M.acc,0,0,-0.47,5).rotation.x = -PI/2;
    return {mz:-0.5, fore:0.08, top:0.15};
  }
};

/* насадки: возвращают длину */
G.MUZZLES = {
  samurai:function(g,M,z){ const P = G.P; P.tube(g,0.038,0.13,M.body,0,0.012,z-0.065); [0.02,0.065,0.11].forEach(function(d){ P.ring(g,0.04,0.007,M.acc,0,0.012,z-d); }); return 0.14; },
  cyber:function(g,M,z){ const P = G.P; [-1,1].forEach(function(s){ P.rb(g,0.014,0.03,0.16,M.body,0.035*s,0.012,z-0.08); }); [0.03,0.08,0.13].forEach(function(d){ P.sph(g,0.018,M.acc,0,0.012,z-d); }); return 0.17; },
  dragon:function(g,M,z){ const P = G.P; P.sph(g,0.048,M.body,0,0.012,z-0.06,1,1,1.4); [-1,1].forEach(function(s){ P.sph(g,0.012,M.acc,0.035*s,0.04,z-0.09); P.cone(g,0.013,0.1,M.acc,0.035*s,0.065,z-0.02,5).rotation.x = 1.1; }); return 0.13; },
  pharaoh:function(g,M,z){ const P = G.P; P.tube(g,0.032,0.07,M.body,0,0.012,z-0.035); P.ring(g,0.038,0.009,M.acc,0,0.012,z-0.07); P.cone(g,0.048,0.1,M.acc,0,0.012,z-0.12,4).rotation.x = -PI/2; return 0.17; },
  frost:function(g,M,z){ const P = G.P; P.tube(g,0.032,0.08,M.body,0,0.012,z-0.04); for(let i=0;i<6;i++){ const a = i*PI/3; const c = P.cone(g,0.013,0.11,M.acc,Math.cos(a)*0.035,0.012+Math.sin(a)*0.035,z-0.11,4); c.rotation.x = -PI/2 + Math.sin(a)*0.3; c.rotation.z = Math.cos(a)*0.3; } return 0.15; }
};

})(window.G);

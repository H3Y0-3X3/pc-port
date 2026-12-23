'use strict';
/* Враги: модели (мутанты, бегун, громила, дрон) и их ИИ. */
(function(G){

G.ENEMY = {
  grunt: {hp:60,  speed:3.0, dmg:12, rate:0.9, reach:1.5,  r:0.45, s:1.0,  pts:100, coins:5},
  runner:{hp:35,  speed:5.6, dmg:8,  rate:0.7, reach:1.35, r:0.38, s:0.92, pts:130, coins:7},
  brute: {hp:260, speed:1.9, dmg:28, rate:1.3, reach:2.1,  r:0.75, s:1.55, pts:400, coins:20},
  boss:  {hp:1500,speed:2.2, dmg:35, rate:1.5, reach:2.8,  r:1.0,  s:2.2,  pts:2000,coins:100},
  drone: {hp:40,  speed:3.8, dmg:9,  rate:1.8, reach:0,    r:0.55, s:1.0,  pts:180, coins:9, fly:true}
};

const WHITE = new THREE.Color(1,1,1);

function makeMats(){
  const mats = [], made = {};
  const M = function(c, em){
    const k = c+'|'+(em||0);
    if(made[k]) return made[k];
    const m = made[k] = G.lmat(c, em);
    mats.push({m:m, base:new THREE.Color(em || 0x000000)});
    return m;
  };
  return {mats:mats, M:M};
}

function humanoid(type){
  const boss = type === 'boss';
  const C = {
    grunt: {s:1.0,  skin:'#86a96e', cloth:'#6a5040', pants:'#33404d', eye:'#ff3b30', w:0.5,  limb:0.075, lean:0.18, hip:0.14, sh:0.31},
    runner:{s:0.92, skin:'#b394c6', cloth:'#3a2a48', pants:'#261c33', eye:'#ffd23a', w:0.4,  limb:0.058, lean:0.5,  hip:0.12, sh:0.26},
    brute: {s:1.55, skin:'#a27661', cloth:'#3d3d46', pants:'#2a2a32', eye:'#ff3b30', w:0.68, limb:0.11,  lean:0.14, hip:0.17, sh:0.43},
    boss:  {s:2.2,  skin:'#7a2530', cloth:'#1c171f', pants:'#171319', eye:'#ffe13a', w:0.7,  limb:0.11,  lean:0.1,  hip:0.17, sh:0.44}
  }[type];
  const theme = G.theme || 'bunker';
  Object.assign(C, ((LOOKS[theme]||{})[type]) || {});
  const mm = makeMats(), M = mm.M, P = G.P;
  const skin = M(C.skin), cloth = M(C.cloth), pants = M(C.pants), dark = M('#16191e'), bone = M('#e6dcc0');
  const eye = M(C.eye, C.eye), wound = M('#7a1418');
  const R = G.rig({hip:C.hip, sh:C.sh});
  const t = R.torso, h = R.head, r = C.limb, big = type === 'brute' || boss;

  P.rb(t,C.w,0.38,C.w*0.6,big?skin:cloth,0,1.28,0,0.12);
  P.cyl(t,C.w*0.3,C.w*0.28,0.24,skin,0,1.04,0);
  P.rb(t,C.w*0.7,0.18,C.w*0.46,pants,0,0.9,0,0.07);
  ['L','R'].forEach(function(k){
    const s = k === 'L' ? -1 : 1;
    P.cyl(R['leg'+k],r*1.5,r*1.2,0.44,pants,0,-0.21,0);
    P.sph(R['knee'+k],r*1.2,pants,0,0,0);
    P.cyl(R['knee'+k],r*1.15,r*0.9,0.4,k==='L'?skin:pants,0,-0.2,0);
    P.rb(R['knee'+k],r*2.8,0.13,0.3,dark,0,-0.4,-0.05);
    P.sph(R['arm'+k],r*1.4,big?skin:cloth,0,0,0);
    P.cyl(R['arm'+k],r*1.15,r,0.34,skin,0,-0.16,0);
    P.sph(R['elbow'+k],r,skin,0,0,0);
    P.cyl(R['elbow'+k],big?r*1.5:r,big?r*1.1:r*0.75,0.32,skin,0,-0.16,0);
    P.rb(R['elbow'+k],r*2.3,r*2,r*2.3,skin,0,-0.36,0);
    for(let i=-1;i<2;i++){
      const claw = P.cone(R['elbow'+k],r*0.3,type==='runner'?0.2:0.1,bone,i*r*0.7,-0.36-r-(type==='runner'?0.08:0.03),-r*0.5,5);
      claw.rotation.x = Math.PI;
    }
    if(type === 'runner'){ const sp = P.cone(R['elbow'+k],0.035,0.22,bone,0.03*s,0,0.08,5); sp.rotation.x = 1.9; }
  });

  P.sph(h,0.17,skin,0,0.14,0,1,1.05,1);
  P.rb(h,0.2,0.08,0.16,skin,0,0.01,-0.07);
  [-0.065,0.065].forEach(function(x){ P.sph(h,0.045,dark,x,0.17,-0.14); P.sph(h,0.024,eye,x,0.17,-0.172); });
  P.box(h,0.13,0.035,0.02,dark,0,0.055,-0.155);
  [-0.045,-0.015,0.015,0.045].forEach(function(x){ P.cone(h,0.011,0.038,bone,x,0.05,-0.168,4); });

  if(theme !== 'bunker'){
    decorate(theme, type, R, M, C);
  } else if(type === 'grunt'){
    [0,1,2].forEach(function(i){ P.box(t,0.2,0.022,0.02,bone,-0.09,1.2-i*0.055,-0.152); });
    P.sph(t,0.09,wound,-0.1,1.14,-0.11,1.2,1.1,0.4);
    P.rb(t,0.14,0.14,0.14,skin,0.23,1.45,0);
    P.sph(h,0.09,wound,0.08,0.26,0.02);
    h.rotation.z = 0.2;
  } else if(type === 'runner'){
    [0,1,2,3].forEach(function(i){ P.cone(t,0.04,0.2-i*0.02,bone,0,1.42-i*0.14,0.17,5).rotation.x = 1.2; });
    [-1,1].forEach(function(s){ const e = P.cone(h,0.04,0.2,skin,0.17*s,0.22,0.02,5); e.rotation.z = -1.0*s; });
  } else {
    const plate = M(boss?'#2b2530':'#6f7480'), vent = M('#ff6a00','#ff6a00');
    P.rb(t,C.w+0.1,0.26,C.w*0.66,plate,0,1.34,0,0.08);
    P.sph(t,0.075,vent,0,1.3,-C.w*0.34);
    ['L','R'].forEach(function(k){
      const s = k === 'L' ? -1 : 1;
      P.sph(R['arm'+k],0.19,plate,0.04*s,0.05,0,1,0.85,1);
      P.cone(R['arm'+k],0.05,0.2,bone,0.08*s,0.24,0,6).rotation.z = -0.4*s;
      P.cyl(R['elbow'+k],r*1.55,r*1.55,0.08,plate,0,-0.22,0);
    });
    P.sph(h,0.185,plate,0,0.21,0.02,1,0.7,1);
    [-1,1].forEach(function(s){
      const horn = P.cone(h,0.055,boss?0.42:0.22,bone,0.17*s,boss?0.4:0.32,0,6); horn.rotation.z = -0.75*s;
    });
    if(boss){
      [-0.1,0,0.1].forEach(function(x){ P.cone(h,0.035,0.16,M('#e0b030','#604000'),x,0.4,-0.02,4); });
      [0,1,2].forEach(function(i){ P.cone(t,0.07,0.3,bone,0,1.45-i*0.18,0.26,5).rotation.x = 1.3; });
      P.sph(t,0.12,vent,0,1.08,-0.16,1,1,0.5);
    }
  }
  G.bake(R.root);
  R.body.rotation.x = 0;
  t.rotation.x = -C.lean*0.5;
  h.position.z = -Math.sin(C.lean*0.5)*1.6;
  R.armL.position.z = R.armR.position.z = -Math.sin(C.lean*0.5)*1.4;
  R.root.scale.setScalar(C.s);
  const E = {root:R.root, mats:mm.mats, base:C.s};

  E.anim = function(phase, sf, atk){
    const s = Math.sin(phase), c = Math.cos(phase);
    R.legL.rotation.x = s*0.8*sf; R.legR.rotation.x = -s*0.8*sf;
    R.kneeL.rotation.x = -Math.max(0,c)*1.2*sf - 0.08; R.kneeR.rotation.x = -Math.max(0,-c)*1.2*sf - 0.08;
    R.body.position.y = Math.abs(c)*0.06*sf;
    if(type === 'runner'){
      R.armL.rotation.x = -0.4 - s*1.1 + atk*2.4; R.armR.rotation.x = -0.4 + s*1.1 + atk*2.4;
      R.elbowL.rotation.x = R.elbowR.rotation.x = 0.9;
    } else if(type === 'grunt'){
      const raise = 1.35 + atk*1.1;
      R.armL.rotation.x = raise + Math.sin(phase*0.5)*0.15; R.armR.rotation.x = raise - Math.sin(phase*0.5)*0.2;
      R.elbowL.rotation.x = R.elbowR.rotation.x = 0.3 - atk*0.3;
    } else {
      R.armL.rotation.x = -s*0.5*sf + atk*2.6; R.armR.rotation.x = s*0.5*sf + atk*2.6;
      R.armL.rotation.z = -0.18; R.armR.rotation.z = 0.18;
      R.elbowL.rotation.x = R.elbowR.rotation.x = 0.45;
    }
  };
  return E;
}

const LOOKS = {
  tomb:{grunt:{skin:'#d8ccaa', cloth:'#c4b68f', pants:'#b5a67e', eye:'#37f0c0'}, brute:{skin:'#b8925c', cloth:'#8f6f42', pants:'#7a5d36', eye:'#37c8ff'}, boss:{skin:'#2f7a6a', cloth:'#1d4a8a', pants:'#efe6cc', eye:'#fff06a'}},
  arctic:{grunt:{skin:'#8fc0e0', cloth:'#35506e', pants:'#24364c', eye:'#e8ffff'}, brute:{skin:'#e8eef6', cloth:'#d4deea', pants:'#c4d2e2', eye:'#3ac8ff'}, boss:{skin:'#bcd8f0', cloth:'#5a86b8', pants:'#3a5a80', eye:'#19f0ff'}},
  inferno:{grunt:{skin:'#c0392b', cloth:'#2a1418', pants:'#1c0e12', eye:'#ffe13a'}, brute:{skin:'#7a3a6a', cloth:'#3a2030', pants:'#d08a20', eye:'#ffb020'}, boss:{skin:'#b3161c', cloth:'#15101a', pants:'#e09a20', eye:'#fff06a'}}
};

/* детали врагов по локациям */
function decorate(theme, type, R, M, C){
  const P = G.P, t = R.torso, h = R.head, big = type === 'brute' || type === 'boss', boss = type === 'boss';
  const each = function(f){ f('L',-1); f('R',1); };
  if(theme === 'tomb'){
    const wrap = M(big ? '#d9bd82' : '#efe6cc'), gold = M('#e8bc3c','#503800'), blue = M('#1d4a8a'), glow = M('#37f0c0','#20b090');
    if(type === 'grunt'){
      [1.44,1.33,1.22,1.1,0.98].forEach(function(y,i){ P.box(t,C.w*(i>2?0.68:1.04),0.035,C.w*0.64,wrap,0,y,0).rotation.z = i%2?0.14:-0.12; });
      [0.27,0.1].forEach(function(y){ P.cyl(h,0.178,0.178,0.035,wrap,0,y,0,14).rotation.z = 0.2; });
      each(function(k){ P.cyl(R['elbow'+k],C.limb*1.15,C.limb*1.15,0.05,wrap,0,-0.1,0); P.box(R['elbow'+k],0.05,0.25,0.012,wrap,0.04,-0.3,0.08); });
    } else if(type === 'brute'){
      /* каменный голем */
      each(function(k,s){ P.rb(R['arm'+k],0.34,0.3,0.34,wrap,0.06*s,0.05,0,0.05); P.rb(R['elbow'+k],0.3,0.34,0.3,wrap,0,-0.26,0,0.05); P.rb(R['knee'+k],0.3,0.3,0.3,wrap,0,-0.18,0,0.05); });
      P.rb(t,C.w*1.1,0.34,C.w*0.7,wrap,0,1.34,0,0.06); P.sph(t,0.09,glow,0,1.3,-C.w*0.37); P.rb(h,0.34,0.14,0.34,wrap,0,0.3,0,0.04);
    } else {
      P.cyl(t,0.2,0.46,0.18,gold,0,1.46,0,18); P.rb(t,0.18,0.55,0.04,gold,0,0.75,-0.2); P.sph(t,0.08,glow,0,1.3,-0.24);
      P.sph(h,0.2,gold,0,0.24,0.02,1.05,0.85,1.05);
      each(function(k,s){ for(let i=0;i<5;i++) P.rb(h,0.14+i*0.014,0.06,0.11,i%2?blue:gold,(0.2+i*0.008)*s,0.21-i*0.07,0.02); P.cyl(R['arm'+k],0.15,0.15,0.08,gold,0,-0.15,0); });
      P.cone(h,0.05,0.3,gold,0,0.5,-0.1,6); P.cyl(R.elbowR,0.025,0.025,1.3,gold,0,-0.36,-0.2).rotation.x = Math.PI/2; P.sph(R.elbowR,0.1,glow,0,-0.36,-0.88);
    }
  } else if(theme === 'arctic'){
    const ice = M('#a8e4ff','#1a5a80'), fur = M('#f4f8fc'), dark = M('#2a3a50');
    if(type === 'grunt'){
      [-0.2,-0.07,0.08,0.2].forEach(function(x,i){ P.cone(t,0.05,0.24+(i%2)*0.1,ice,x,1.52,0.06,5).rotation.z = -x*2; });
      [-0.1,0,0.1].forEach(function(x,i){ P.cone(h,0.035,0.18-Math.abs(x),ice,x,0.34,0,5); P.cone(h,0.015,0.12,ice,x*0.7,-0.06,-0.14,4).rotation.x = Math.PI; });
      each(function(k,s){ P.cone(R['arm'+k],0.07,0.26,ice,0.07*s,0.13,0,5).rotation.z = -0.7*s; });
    } else {
      /* йети и Ледяной король */
      each(function(k,s){
        P.sph(R['arm'+k],0.24,fur,0.04*s,0,0); P.cyl(R['elbow'+k],0.2,0.16,0.22,fur,0,-0.2,0); P.cyl(R['knee'+k],0.17,0.2,0.24,fur,0,-0.25,0);
        P.cone(h,0.06,0.3,dark,0.19*s,0.3,0,6).rotation.z = -1.1*s;
      });
      [[-0.2,1.42],[0.2,1.42],[0,1.3],[-0.14,1.14],[0.14,1.14]].forEach(function(p){ P.sph(t,0.2,fur,p[0],p[1],0.07); });
      P.sph(h,0.2,fur,0,0.21,0.05);
      if(boss){
        [-0.16,-0.08,0,0.08,0.16].forEach(function(x){ P.cone(h,0.04,0.34-Math.abs(x),ice,x,0.5-Math.abs(x)*0.4,-0.05,5); });
        [-0.28,0,0.28].forEach(function(x){ P.cone(t,0.1,0.5,ice,x,1.62,0.24,5).rotation.x = 0.6; });
      }
    }
  } else {
    const horn = M('#1a0e10'), fire = M('#ff7a20','#ff5000'), gold = M('#e0a020','#402800');
    each(function(k,s){
      const c = P.cone(h,big?0.06:0.04,big?0.32:0.2,horn,0.12*s,0.36,-0.02,6); c.rotation.z = -0.45*s;
      P.cyl(R['elbow'+k],C.limb*1.5,C.limb*1.5,0.07,gold,0,-0.22,0);
    });
    if(type === 'grunt'){
      P.sph(t,0.07,fire,0,1.27,-0.14); [0,1,2].forEach(function(i){ P.cone(t,0.045,0.18,horn,0,1.42-i*0.13,0.18,5).rotation.x = 1.3; });
      P.cyl(t,0.02,0.04,0.5,M(C.skin),0,0.8,0.28).rotation.x = -0.9; P.cone(t,0.07,0.14,horn,0,0.62,0.48,4).rotation.x = 2.2;
    } else {
      P.cyl(t,C.w*0.42,C.w*0.52,0.3,M(C.pants),0,0.82,0,12);
      [-0.22,-0.11,0,0.11,0.22].forEach(function(x,i){ P.box(t,0.05,0.25,0.02,horn,x,0.82,-C.w*0.5+Math.abs(x)*0.15); });
      for(let i=0;i<7;i++){ const a = i/6*2.4-1.2; P.sph(t,0.07,gold,Math.sin(a)*0.3,1.46-Math.cos(a)*0.16,-C.w*0.33); }
      if(boss){
        /* Они: маска с клыками, огненная грива, железная палица */
        [-0.08,0.08].forEach(function(x){ P.cone(h,0.03,0.14,M('#f4ecd8'),x,0.1,-0.18,5); });
        for(let i=0;i<9;i++){ const a = i/8*Math.PI; P.cone(h,0.06,0.28,fire,Math.cos(a)*0.2,0.16+Math.sin(a)*0.18,0.14,5).rotation.z = a - Math.PI/2; }
        P.cyl(R.elbowR,0.13,0.05,0.9,horn,0,-0.38,-0.45).rotation.x = -Math.PI/2;
        [0,1,2,3].forEach(function(i){ P.sph(R.elbowR,0.045,gold,0.11,-0.38,-0.55-i*0.11); P.sph(R.elbowR,0.045,gold,-0.11,-0.38,-0.55-i*0.11); });
      }
    }
  }
}

/* четвероногие: скарабей, ледяной волк, адская гончая */
function beastModel(theme){
  const mm = makeMats(), M = mm.M, P = G.P;
  const bug = theme === 'tomb', wolf = theme === 'arctic';
  const skin = M(bug ? '#14605a' : (wolf ? '#c8d8e8' : '#3a1a1c')), dark = M(bug ? '#10201e' : (wolf ? '#5a7090' : '#150a0c'));
  const acc = M(bug ? '#e8bc3c' : (wolf ? '#8fe0ff' : '#ff6a10'), bug ? '#503800' : (wolf ? '#206890' : '#d04000'));
  const eye = M('#ff3b30','#ff3b30'), bone = M('#e6dcc0');
  const root = new THREE.Group(), body = new THREE.Group(), legs = [];
  root.add(body);
  if(bug){
    P.sph(body,0.42,skin,0,0.46,0.12,1,0.62,1.2); P.box(body,0.025,0.05,0.8,acc,0,0.72,0.12);
    P.sph(body,0.23,dark,0,0.42,-0.42,1,0.75,1); P.sph(body,0.2,acc,0,0.55,-0.2,1.2,0.4,0.8);
    [-1,1].forEach(function(s){ const c = P.cone(body,0.05,0.34,acc,0.13*s,0.42,-0.7,5); c.rotation.x = -Math.PI/2; c.rotation.z = 0.35*s; P.sph(body,0.04,eye,0.1*s,0.5,-0.6); });
  } else {
    P.sph(body,0.28,skin,0,0.68,-0.18,1,1,1.3); P.sph(body,0.22,skin,0,0.64,0.3,1,1,1.3);
    P.sph(body,0.19,skin,0,0.86,-0.62); P.rb(body,0.16,0.11,0.24,skin,0,0.81,-0.82,0.05); P.rb(body,0.13,0.05,0.2,dark,0,0.72,-0.79,0.02); P.sph(body,0.035,dark,0,0.85,-0.95);
    [-1,1].forEach(function(s){
      P.cone(body,0.06,0.2,dark,0.11*s,1.08,-0.58,5); P.sph(body,0.032,eye,0.08*s,0.91,-0.79);
      P.cone(body,0.016,0.07,bone,0.045*s,0.74,-0.9,4).rotation.x = Math.PI;
    });
    for(let i=0;i<5;i++) P.cone(body,0.05,0.24-i*0.02,acc,0,0.98-i*0.03,-0.38+i*0.17,5).rotation.x = 0.6;
    P.cone(body,0.09,0.55,wolf ? skin : acc,0,0.82,0.74,7).rotation.x = 1.15;
  }
  G.bake(body);
  (bug ? [-0.3,0.08,0.44] : [-0.36,0.38]).forEach(function(z){
    [-1,1].forEach(function(s){
      const l = new THREE.Group();
      if(bug){
        l.position.set(0.3*s,0.45,z);
        P.box(l,0.4,0.06,0.07,dark,0.17*s,0.04,0).rotation.z = 0.35*s; P.box(l,0.06,0.5,0.07,dark,0.38*s,-0.15,0).rotation.z = 0.2*s;
      } else {
        l.position.set(0.2*s,0.6,z);
        P.cyl(l,0.085,0.055,0.34,skin,0,-0.16,0); P.cyl(l,0.055,0.04,0.28,dark,0,-0.43,0); P.rb(l,0.12,0.07,0.18,dark,0,-0.57,-0.04,0.03);
      }
      G.bake(l); root.add(l); legs.push(l);
    });
  });
  const E = {root:root, mats:mm.mats, base:1};
  E.anim = function(phase, sf, atk){
    for(let i=0;i<legs.length;i++){
      const s = Math.sin(phase*(bug?2:1.2) + (i%2 ? Math.PI : 0) + Math.floor(i/2)*1.7);
      if(bug) legs[i].rotation.y = s*0.45*sf; else legs[i].rotation.x = s*0.8*sf;
    }
    body.position.y = Math.abs(Math.sin(phase*1.2))*0.06*sf;
    body.rotation.x = atk*(bug ? -0.3 : 0.35);
  };
  return E;
}

/* летуны: жук, ледяной дух, нетопырь */
function flyerModel(theme){
  const mm = makeMats(), M = mm.M, P = G.P;
  const bug = theme === 'tomb', ghost = theme === 'arctic';
  const skin = M(bug ? '#14605a' : (ghost ? '#dff6ff' : '#4a1a3a'), ghost ? '#3a7a9a' : 0);
  const wing = M(bug ? '#9ff0d8' : (ghost ? '#8fd8ff' : '#2a0a1c'), ghost ? '#2a6a9a' : 0);
  const eye = M(bug ? '#ff3b30' : (ghost ? '#0a2a6a' : '#ffd23a'), bug ? '#ff3b30' : (ghost ? 0 : '#c09000'));
  const acc = M('#e8bc3c','#503800');
  const root = new THREE.Group(), wings = [];
  if(ghost){
    P.sph(root,0.3,skin,0,0.08,0); P.cone(root,0.26,0.55,skin,0,-0.3,0.05,8).rotation.x = Math.PI;
    [-0.18,0,0.18].forEach(function(x){ P.cone(root,0.06,0.3,wing,x,0.42-Math.abs(x)*0.5,0,5); });
  } else {
    P.sph(root,0.27,skin,0,0,0,1,0.85,bug?1.3:1);
    if(bug){ P.sph(root,0.15,acc,0,0.05,-0.34); [-1,1].forEach(function(s){ P.cone(root,0.03,0.22,acc,0.08*s,0.1,-0.52,4).rotation.x = -1.3; }); }
    else [-1,1].forEach(function(s){ P.cone(root,0.07,0.24,skin,0.15*s,0.28,0,5).rotation.z = -0.35*s; P.cone(root,0.018,0.09,M('#f4ecd8'),0.06*s,-0.15,-0.23,4).rotation.x = Math.PI; });
  }
  [-1,1].forEach(function(s){ P.sph(root,0.045,eye,0.1*s,0.07,bug ? -0.45 : -0.27); });
  G.bake(root);
  [-1,1].forEach(function(s){
    const w = new THREE.Group(); w.position.set(0.22*s,0.06,0);
    if(ghost){ for(let i=0;i<3;i++) P.cone(w,0.07,0.5-i*0.1,wing,(0.25+i*0.08)*s,0.12-i*0.16,0.05,4).rotation.z = (-1.2 - i*0.35)*s; }
    else if(bug){ P.sph(w,0.34,wing,0.32*s,0.04,0.08,1,0.06,0.5); }
    else { P.box(w,0.5,0.04,0.06,skin,0.25*s,0.06,0); P.box(w,0.46,0.015,0.3,wing,0.27*s,0.04,0.16); [0.2,0.38,0.52].forEach(function(x){ P.cone(w,0.05,0.18,wing,x*s,0.03,0.38,3).rotation.x = Math.PI/2; }); }
    root.add(w); wings.push(w);
  });
  const E = {root:root, mats:mm.mats, base:1};
  E.anim = function(t){
    const a = Math.sin(t*(bug ? 40 : (ghost ? 5 : 11)))*(ghost ? 0.25 : 0.6);
    wings[0].rotation.z = -a; wings[1].rotation.z = a;
  };
  return E;
}

function droneModel(){
  const mm = makeMats(), M = mm.M, P = G.P;
  const metal = M('#4a5568'), dark = M('#171a20'), eye = M('#ff3b30','#ff3b30'), plate = M('#8a95a8');
  const root = new THREE.Group(), rotors = [];
  P.sph(root,0.3,metal,0,0,0,1,0.72,1);
  P.ring(root,0.31,0.035,plate,0,0,0).rotation.x = Math.PI/2;
  P.tube(root,0.13,0.1,dark,0,0,-0.27); P.sph(root,0.075,eye,0,0,-0.31);
  P.sph(root,0.13,plate,0,0.19,0,1,0.6,1);
  [-0.12,0.12].forEach(function(x){ P.tube(root,0.035,0.34,dark,x,-0.2,-0.16); });
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(p){
    const arm = P.box(root,0.46,0.045,0.06,dark,p[0]*0.28,0.06,p[1]*0.28);
    arm.rotation.y = Math.atan2(p[0],p[1]) + Math.PI/2;
    P.cyl(root,0.055,0.055,0.12,plate,p[0]*0.46,0.1,p[1]*0.46);
    P.ring(root,0.26,0.016,metal,p[0]*0.46,0.17,p[1]*0.46).rotation.x = Math.PI/2;
  });
  G.bake(root);
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(p){
    const rg = new THREE.Group(); rg.position.set(p[0]*0.46,0.17,p[1]*0.46);
    P.box(rg,0.48,0.012,0.05,plate,0,0,0);
    root.add(rg); rotors.push(rg);
  });
  const E = {root:root, mats:mm.mats, base:1};
  E.anim = function(t){ for(let i=0;i<rotors.length;i++) rotors[i].rotation.y = t*31 + i; };
  return E;
}

G.buildEnemy = function(type){
  const th = G.theme || 'bunker', own = th !== 'bunker';
  const E = type === 'drone' ? (own ? flyerModel(th) : droneModel()) : (type === 'runner' && own ? beastModel(th) : humanoid(type));
  E.flash = function(t){
    for(let i=0;i<E.mats.length;i++){
      const o = E.mats[i];
      o.m.emissive.copy(o.base).lerp(WHITE, t*0.75);
    }
  };
  E.dispose = function(){ G.disposeMats(E.root); };
  return E;
};

/* ---------- сущности ---------- */
let shadowGeo = null, shadowMat = null;
G.spawnEnemy = function(type, x, z, hpMul){
  const S = G.S, def = G.ENEMY[type];
  const vis = G.buildEnemy(type);
  const e = {
    type:type, def:def, vis:vis, root:vis.root, pos:vis.root.position,
    hp:def.hp*hpMul, maxhp:def.hp*hpMul, dead:false, deadT:0, flashT:0,
    atkCd:0.6, windup:0, phase:Math.random()*6, stuckT:0, blockT:0, side:Math.random()<0.5?-1:1,
    spawnT:0.5, vy:0, orbit:Math.random()*6.28, shootCd:1+Math.random()
  };
  e.pos.set(x, def.fly ? 3.4 : 0, z);
  vis.root.rotation.order = 'YXZ';
  vis.root.scale.setScalar(vis.base*0.2);
  if(!shadowGeo){
    shadowGeo = new THREE.CircleGeometry(0.5,12);
    shadowMat = new THREE.MeshBasicMaterial({color:0x000000, transparent:true, opacity:0.32, depthWrite:false});
  }
  e.shadow = new THREE.Mesh(shadowGeo, shadowMat);
  e.shadow.rotation.x = -Math.PI/2; e.shadow.scale.setScalar(def.r*2.3);
  e.shadow.position.set(x,0.04,z);
  S.scene.add(e.shadow);
  S.scene.add(vis.root);
  S.enemies.push(e);
  return e;
};

G.hurtEnemy = function(e, dmg, head){
  if(e.dead) return;
  e.hp -= dmg;
  e.flashT = 1;
  if(e.hp <= 0){
    e.dead = true; e.deadT = 0; e.vy = 2;
    e.vis.flash(0);
    if(G.onKill) G.onKill(e, head);
  }
};

function removeEnemy(list, i){
  const e = list[i];
  G.S.scene.remove(e.root);
  G.S.scene.remove(e.shadow);
  e.vis.dispose();
  list.splice(i,1);
}

G.clearEnemies = function(){
  const list = G.S.enemies;
  for(let i=list.length-1;i>=0;i--) removeEnemy(list, i);
};

G.updateEnemies = function(dt, time){
  const S = G.S, P = S.P, list = S.enemies;
  for(let i=list.length-1;i>=0;i--){
    const e = list[i], def = e.def, r = e.root;

    if(e.dead){
      e.deadT += dt;
      if(def.fly){
        e.vy -= 20*dt; e.pos.y += e.vy*dt; r.rotation.z += dt*7;
        if(e.pos.y <= 0.3){
          if(G.fx) G.fx.burst(e.pos.x, 0.4, e.pos.z, 0xffa040, 14, 5, 0.7, 0.12);
          if(G.sfx) G.sfx('boom');
          removeEnemy(list, i);
        }
      } else {
        r.rotation.x = Math.min(1, e.deadT*4) * Math.PI/2;
        r.position.y = -0.08 * Math.min(1, e.deadT*4);
        if(e.deadT > 0.9){ const k = Math.max(0.01, 1 - (e.deadT-0.9)/0.4); r.scale.setScalar(e.vis.base*k); }
        if(e.deadT > 1.3) removeEnemy(list, i);
      }
      continue;
    }

    if(e.spawnT > 0){
      e.spawnT -= dt;
      r.scale.setScalar(e.vis.base * (1 - Math.max(0,e.spawnT)/0.5*0.8));
    }
    e.shadow.position.set(e.pos.x, 0.04, e.pos.z);
    if(e.flashT > 0){ e.flashT -= dt*5; e.vis.flash(Math.max(0,e.flashT)); }

    const dx = P.pos.x - e.pos.x, dz = P.pos.z - e.pos.z;
    const dist = Math.hypot(dx,dz) || 0.001;

    if(def.fly){
      e.orbit += dt*0.55*e.side;
      const tx = P.pos.x + Math.cos(e.orbit)*9, tz = P.pos.z + Math.sin(e.orbit)*9;
      const ex = tx - e.pos.x, ez = tz - e.pos.z, ed = Math.hypot(ex,ez) || 0.001;
      const sp = def.speed * Math.min(1.6, 0.5 + ed*0.2);
      e.pos.x += ex/ed*sp*dt; e.pos.z += ez/ed*sp*dt;
      e.pos.y = 3.3 + Math.sin(time*2 + e.phase)*0.35;
      r.rotation.y = Math.atan2(-dx, -dz);
      e.vis.anim(time);
      e.shootCd -= dt;
      if(e.shootCd <= 0 && dist < 24 && e.spawnT <= 0){
        e.shootCd = def.rate + Math.random()*0.5;
        if(G.fx) G.fx.enemyShot(e.pos.x, e.pos.y, e.pos.z, P.pos.x, P.pos.y+1.1, P.pos.z, def.dmg);
      }
      continue;
    }

    let mx = dx/dist, mz = dz/dist;
    if(e.stuckT > 0){
      e.stuckT -= dt;
      const tx = -mz*e.side, tz = mx*e.side;
      mx = mx*0.3 + tx*0.9; mz = mz*0.3 + tz*0.9;
    }
    const ox = e.pos.x, oz = e.pos.z;
    const sp = def.speed * (e.spawnT > 0 ? 0 : 1);
    if(dist > def.reach*0.8){
      e.pos.x += mx*sp*dt; e.pos.z += mz*sp*dt;
    }
    G.resolveCircle(e.pos, def.r, 0, 0);
    const moved = Math.hypot(e.pos.x-ox, e.pos.z-oz);
    if(dist > def.reach && sp > 0 && moved < sp*dt*0.35){
      e.blockT += dt;
      if(e.blockT > 0.3){ e.stuckT = 0.9; e.side = Math.random()<0.5 ? -1 : 1; e.blockT = 0; }
    } else e.blockT = 0;

    r.rotation.y = Math.atan2(-dx, -dz);

    e.atkCd -= dt;
    if(e.windup > 0){
      e.windup -= dt;
      if(e.windup <= 0 && dist < def.reach*1.4 && P.pos.y < 1.3){
        G.hurtPlayer(def.dmg, e.pos.x, e.pos.z);
      }
    } else if(e.atkCd <= 0 && dist < def.reach && e.spawnT <= 0){
      e.windup = 0.28; e.atkCd = def.rate;
    }
    e.phase += dt*sp*2.6;
    e.vis.anim(e.phase, Math.min(1, moved/Math.max(dt,0.001)/def.speed), e.windup > 0 ? Math.min(1, 1 - e.windup/0.28) : 0);
  }

  /* расталкиваем врагов друг от друга */
  for(let a=0;a<list.length;a++){
    const A = list[a]; if(A.dead || A.def.fly) continue;
    for(let b=a+1;b<list.length;b++){
      const B = list[b]; if(B.dead || B.def.fly) continue;
      const dx = B.pos.x-A.pos.x, dz = B.pos.z-A.pos.z, min = (A.def.r+B.def.r)*0.9;
      const d2 = dx*dx+dz*dz;
      if(d2 < min*min && d2 > 1e-6){
        const d = Math.sqrt(d2), push = (min-d)*0.5;
        A.pos.x -= dx/d*push; A.pos.z -= dz/d*push;
        B.pos.x += dx/d*push; B.pos.z += dz/d*push;
      }
    }
  }
};

/* сферы попадания для лучей: ноги, корпус, голова */
G.enemySpheres = function(e){
  const s = e.def.s, p = e.pos;
  if(e.def.fly) return [{x:p.x,y:p.y,z:p.z,r:0.6,head:false}];
  return [
    {x:p.x,y:p.y+0.55*s,z:p.z,r:0.46*s,head:false},
    {x:p.x,y:p.y+1.15*s,z:p.z,r:0.5*s,head:false},
    {x:p.x,y:p.y+1.7*s,z:p.z,r:0.3*s,head:true}
  ];
};

})(window.G);

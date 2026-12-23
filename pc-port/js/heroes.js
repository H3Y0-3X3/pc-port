'use strict';
/* Скелет с коленями и локтями + 8 отдельных моделей персонажей. */
(function(G){

const PI = Math.PI;

/* общий скелет: возвращает узлы, в которые каждая модель навешивает свои детали */
G.rig = function(o){
  const root = new THREE.Group(), R = {root:root};
  const node = function(parent,x,y,z){ const n = new THREE.Group(); n.position.set(x,y,z); parent.add(n); return n; };
  R.body = node(root,0,0,0);
  [-1,1].forEach(function(s){
    const k = s < 0 ? 'L' : 'R';
    R['leg'+k] = node(R.body, o.hip*s, 0.9, 0);
    R['knee'+k] = node(R['leg'+k], 0, -0.43, 0);
    R['arm'+k] = node(R.body, o.sh*s, 1.42, 0);
    R['elbow'+k] = node(R['arm'+k], 0, -0.32, 0);
  });
  R.torso = node(R.body,0,0,0);
  R.head = node(R.body,0,1.53,0);
  return R;
};

/* базовые конечности */
function legs(R, thigh, shin, boot, r){
  const P = G.P;
  ['L','R'].forEach(function(k){
    P.cyl(R['leg'+k], r*1.15, r*0.95, 0.44, thigh, 0,-0.21,0);
    P.sph(R['knee'+k], r*0.95, thigh, 0,0,0);
    P.cyl(R['knee'+k], r*0.95, r*0.78, 0.4, shin, 0,-0.2,0);
    P.rb(R['knee'+k], r*2.2, 0.14, 0.32, boot, 0,-0.4,-0.05);
  });
}
function arms(R, upper, fore, hand, r){
  const P = G.P;
  ['L','R'].forEach(function(k){
    P.sph(R['arm'+k], r*1.25, upper, 0,0,0);
    P.cyl(R['arm'+k], r*1.1, r*0.9, 0.32, upper, 0,-0.16,0);
    P.sph(R['elbow'+k], r*0.92, fore, 0,0,0);
    P.cyl(R['elbow'+k], r*0.9, r*0.72, 0.28, fore, 0,-0.14,0);
    P.rb(R['elbow'+k], r*1.7, 0.11, r*1.8, hand, 0,-0.32,0);
  });
}
/* грудь, живот, таз */
function trunk(R, chest, waist, pelvis, w){
  const P = G.P;
  P.rb(R.torso, w, 0.36, w*0.56, chest, 0,1.29,0, 0.11);
  P.cyl(R.torso, w*0.33, w*0.3, 0.22, waist, 0,1.06,0);
  P.rb(R.torso, w*0.7, 0.18, w*0.45, pelvis, 0,0.91,0, 0.07);
}

const MODELS = {
  fighter:function(R,M){
    const P = G.P, cloth = M('#56663f'), vest = M('#2f3826'), dark = M('#171a1f'), skin = M('#e0b089'), tan = M('#b39a5c'), lens = M('#ffb33a','#7a4a00',true);
    trunk(R,cloth,cloth,vest,0.5); legs(R,cloth,cloth,dark,0.11); arms(R,cloth,skin,dark,0.075);
    const t = R.torso, h = R.head;
    P.rb(t,0.54,0.34,0.33,vest,0,1.26,0,0.07);
    [-0.16,0,0.16].forEach(function(x){ P.rb(t,0.12,0.14,0.08,tan,x,1.15,-0.19); });
    P.rb(t,0.38,0.42,0.2,vest,0,1.27,0.25,0.07); P.cyl(t,0.07,0.07,0.4,tan,0,1.52,0.26).rotation.z = PI/2;
    P.cyl(t,0.265,0.265,0.07,dark,0,0.99,0,14);
    P.rb(R.legR,0.07,0.18,0.14,dark,0.13,-0.15,0);
    ['L','R'].forEach(function(k){ P.rb(R['knee'+k],0.17,0.13,0.08,dark,0,-0.02,-0.1); });
    P.sph(h,0.165,skin,0,0.14,0,1,1.08,1);
    P.sph(h,0.2,cloth,0,0.21,0.01,1,0.8,1.05);
    P.cyl(h,0.21,0.21,0.04,vest,0,0.19,0.01,14);
    P.rb(h,0.27,0.075,0.06,dark,0,0.175,-0.165); [-0.065,0.065].forEach(function(x){ P.rb(h,0.09,0.05,0.03,lens,x,0.175,-0.193); });
    P.rb(h,0.18,0.08,0.06,vest,0,0.06,-0.13); P.rb(h,0.05,0.12,0.1,dark,-0.185,0.14,0); P.cyl(h,0.006,0.006,0.22,dark,-0.19,0.3,0.03);
  },
  hazmat:function(R,M){
    const P = G.P, suit = M('#e3b51f'), dark = M('#20242a'), tape = M('#3b3f45'), lens = M('#8fe8ff','#2a6a7a',true), tank = M('#9aa4b2',0,true), green = M('#8dff3a','#4a9a10');
    trunk(R,suit,suit,suit,0.54); legs(R,suit,suit,dark,0.125); arms(R,suit,suit,dark,0.09);
    const t = R.torso, h = R.head;
    P.sph(h,0.22,suit,0,0.15,0.02,1,1.12,1);
    P.sph(h,0.16,dark,0,0.12,-0.09,1,1,0.9);
    [-0.065,0.065].forEach(function(x){ P.sph(h,0.05,lens,x,0.17,-0.215,1,1,0.5); P.ring(h,0.05,0.012,tape,x,0.17,-0.22); });
    P.tube(h,0.065,0.1,tape,0,0.04,-0.23); P.tube(h,0.045,0.03,dark,0,0.04,-0.29);
    [-0.11,0.11].forEach(function(x){ P.cyl(t,0.09,0.09,0.46,tank,x,1.24,0.27); P.sph(t,0.09,tank,x,1.47,0.27); P.cyl(t,0.03,0.03,0.07,dark,x,1.57,0.27); });
    P.rb(t,0.2,0.16,0.04,tape,0,1.28,-0.17); P.sph(t,0.022,green,-0.05,1.31,-0.195); P.box(t,0.07,0.02,0.01,green,0.035,1.25,-0.195);
    P.cyl(t,0.2,0.2,0.06,tape,0,0.98,0,14);
    ['L','R'].forEach(function(k){ P.cyl(R['knee'+k],0.125,0.125,0.05,tape,0,-0.28,0); P.cyl(R['elbow'+k],0.085,0.085,0.05,tape,0,-0.22,0); });
  },
  cyborg:function(R,M){
    const P = G.P, metal = M('#8f9bab',0,true), dark = M('#232833',0,true), cloth = M('#2c3646'), glow = M('#19e3ff','#19c8ee'), skin = M('#c99a78');
    trunk(R,metal,dark,dark,0.54); legs(R,cloth,metal,dark,0.11);
    const t = R.torso, h = R.head;
    /* левая рука живая, правая — механическая */
    ['L','R'].forEach(function(k){
      const m = k === 'R', a = R['arm'+k], e = R['elbow'+k];
      P.sph(a,m?0.13:0.095,m?metal:cloth,0,0,0);
      P.cyl(a,m?0.055:0.082,m?0.055:0.07,0.32,m?dark:cloth,0,-0.16,0);
      P.sph(e,0.07,dark,0,0,0);
      P.rb(e,m?0.17:0.11,0.24,m?0.17:0.11,m?metal:skin,0,-0.15,0);
      P.rb(e,0.12,0.11,0.13,dark,0,-0.32,0);
      if(m){ P.box(e,0.012,0.18,0.012,glow,0.09,-0.14,0); P.sph(a,0.04,glow,0.12,0.02,0); }
    });
    P.tube(t,0.09,0.05,dark,0,1.29,-0.155); P.ring(t,0.075,0.012,metal,0,1.29,-0.185); P.sph(t,0.05,glow,0,1.29,-0.17);
    [1.1,1.04,0.98].forEach(function(y){ P.cyl(t,0.19,0.19,0.035,metal,0,y,0,12); });
    [-0.13,0.13].forEach(function(x){ P.cyl(t,0.05,0.05,0.34,dark,x,1.32,0.19); P.cyl(t,0.052,0.052,0.04,glow,x,1.14,0.19); });
    ['L','R'].forEach(function(k){ P.sph(R['knee'+k],0.075,glow,0,0,-0.07); });
    P.sph(h,0.175,skin,0,0.14,0,1,1.08,1);
    P.sph(h,0.182,metal,0.045,0.17,0.005,0.85,1,1);
    P.rb(h,0.34,0.065,0.08,dark,0,0.17,-0.15); P.box(h,0.27,0.022,0.01,glow,0,0.17,-0.193);
    P.rb(h,0.2,0.09,0.1,dark,0,0.045,-0.11); P.cyl(h,0.008,0.008,0.24,metal,0.19,0.32,0.02); P.sph(h,0.022,glow,0.19,0.44,0.02);
  },
  shade:function(R,M){
    const P = G.P, cloth = M('#262238'), dark = M('#121019'), red = M('#d4213d','#3a0008'), steel = M('#c9d2e0',0,true), eye = M('#ff3355','#ff1133');
    trunk(R,cloth,dark,cloth,0.46); legs(R,cloth,dark,dark,0.1); arms(R,cloth,dark,dark,0.07);
    const t = R.torso, h = R.head;
    P.sph(h,0.16,dark,0,0.14,0,1,1.05,1);
    P.sph(h,0.205,cloth,0,0.19,0.035,1,1.05,1.05);
    P.cone(h,0.13,0.24,cloth,0,0.31,0.16,10).rotation.x = 2.1;
    P.rb(h,0.24,0.11,0.08,red,0,0.06,-0.13);
    [-0.055,0.055].forEach(function(x){ P.box(h,0.065,0.02,0.01,eye,x,0.165,-0.162).rotation.z = x*3; });
    P.cyl(t,0.14,0.17,0.1,red,0,1.49,0,12);
    R.cape = new THREE.Group(); R.cape.position.set(0,1.47,0.16); t.add(R.cape);
    [-0.08,0.09].forEach(function(x,i){ P.box(R.cape,0.11,i?0.55:0.72,0.025,red,x,i?-0.27:-0.36,0.02); });
    const sw = new THREE.Group(); sw.position.set(0,1.27,0.2); sw.rotation.z = 0.7; t.add(sw);
    P.rb(sw,0.055,0.8,0.035,dark,0,-0.03,0); P.cyl(sw,0.07,0.07,0.025,steel,0,0.39,0); P.cyl(sw,0.025,0.025,0.24,red,0,0.52,0); P.sph(sw,0.033,steel,0,0.65,0);
    const b = P.box(t,0.06,0.56,0.02,dark,0,1.27,-0.15); b.rotation.z = 0.7;
    [-0.1,0,0.1].forEach(function(x){ P.cone(t,0.02,0.11,steel,x,0.94,-0.14,4).rotation.x = PI; });
    ['L','R'].forEach(function(k){ [0,1,2].forEach(function(i){ P.cyl(R['elbow'+k],0.07,0.07,0.025,red,0,-0.1-i*0.055,0); }); });
  },
  astro:function(R,M){
    const P = G.P, white = M('#e8edf4'), grey = M('#8d98a8'), orange = M('#ff7a1a'), visor = M('#c9952c','#4a3000',true), blue = M('#3a7bd5','#123a7a'), dark = M('#2a303a');
    trunk(R,white,grey,white,0.56); legs(R,white,white,grey,0.13); arms(R,white,white,grey,0.095);
    const t = R.torso, h = R.head;
    P.ring(t,0.17,0.045,grey,0,1.48,0).rotation.x = PI/2;
    P.sph(h,0.26,white,0,0.17,0.02);
    P.sph(h,0.215,visor,0,0.17,-0.075,1.02,0.82,0.9);
    [-0.25,0.25].forEach(function(x){ P.cyl(h,0.07,0.07,0.06,orange,x,0.17,0.02).rotation.z = PI/2; });
    P.rb(t,0.42,0.54,0.24,white,0,1.26,0.27,0.09);
    [-0.13,0.13].forEach(function(x){ P.cyl(t,0.07,0.09,0.16,dark,x,0.94,0.29); P.cone(t,0.06,0.14,blue,x,0.8,0.29).rotation.x = PI; P.box(t,0.04,0.3,0.02,orange,x,1.3,0.395); });
    P.rb(t,0.26,0.18,0.06,grey,0,1.27,-0.175); [-0.07,0,0.07].forEach(function(x,i){ P.sph(t,0.022,i===1?orange:blue,x,1.3,-0.21); });
    ['L','R'].forEach(function(k){ P.ring(R['knee'+k],0.125,0.025,orange,0,-0.24,0).rotation.x = PI/2; P.ring(R['arm'+k],0.095,0.022,orange,0,-0.2,0).rotation.x = PI/2; });
  },
  knight:function(R,M){
    const P = G.P, steel = M('#b9c2cf',0,true), dark = M('#3c434f',0,true), red = M('#b3202e'), gold = M('#d6ab3c',0,true), black = M('#0d0f13');
    trunk(R,steel,dark,dark,0.56); legs(R,steel,steel,dark,0.12); arms(R,dark,steel,steel,0.085);
    const t = R.torso, h = R.head;
    P.sph(t,0.23,steel,0,1.29,-0.04,1.1,0.95,0.75);
    P.rb(t,0.2,0.58,0.03,red,0,0.98,-0.21,0.012); P.box(t,0.04,0.2,0.012,gold,0,1.27,-0.232); P.box(t,0.13,0.04,0.012,gold,0,1.3,-0.232);
    ['L','R'].forEach(function(k){
      const s = k === 'L' ? -1 : 1;
      P.sph(R['arm'+k],0.15,steel,0.03*s,0.04,0,1,0.8,1.05); P.ring(R['arm'+k],0.13,0.015,gold,0.03*s,0.01,0).rotation.x = PI/2;
      P.sph(R['knee'+k],0.085,gold,0,0,-0.06);
    });
    P.cyl(h,0.18,0.17,0.26,steel,0,0.14,0,14); P.sph(h,0.18,steel,0,0.27,0,1,0.6,1);
    P.box(h,0.26,0.035,0.02,black,0,0.18,-0.172); P.box(h,0.03,0.19,0.02,gold,0,0.14,-0.178);
    [-0.07,0.07].forEach(function(x){ [0,1,2].forEach(function(i){ P.sph(h,0.011,black,x,0.11-i*0.038,-0.165); }); });
    [0,1,2,3,4].forEach(function(i){ P.sph(h,0.075-i*0.008,red,0,0.44-i*i*0.012,-0.02+i*0.085); });
    R.cape = new THREE.Group(); R.cape.position.set(0,1.45,0.19); t.add(R.cape);
    P.rb(R.cape,0.52,0.92,0.03,red,0,-0.46,0.02,0.012); P.box(R.cape,0.53,0.05,0.035,gold,0,-0.9,0.02);
  },
  samurai:function(R,M){
    const P = G.P, red = M('#8e1b22',0,true), black = M('#17151a',0,true), gold = M('#d9a93a',0,true), cloth = M('#2b2430'), mask = M('#3a1215',0,true), eye = M('#ffcc33','#c08000');
    trunk(R,red,black,black,0.52); legs(R,cloth,black,black,0.115); arms(R,cloth,black,black,0.078);
    const t = R.torso, h = R.head;
    [1.36,1.26,1.16].forEach(function(y,i){ P.rb(t,0.56-i*0.03,0.085,0.34,red,0,y,0); P.box(t,0.5-i*0.03,0.012,0.35,gold,0,y-0.045,0); });
    [[-0.17,-0.16],[0.17,-0.16],[-0.17,0.16],[0.17,0.16]].forEach(function(p){
      [0,1,2].forEach(function(i){ P.rb(t,0.2,0.09,0.05,i%2?black:red,p[0],0.9-i*0.085,p[1]*(1+i*0.12)); });
    });
    ['L','R'].forEach(function(k){
      const s = k === 'L' ? -1 : 1;
      [0,1,2].forEach(function(i){ const q = P.rb(R['arm'+k],0.17,0.075,0.28,red,(0.06+i*0.025)*s,0.04-i*0.075,0); q.rotation.z = -0.3*s; });
    });
    P.sph(h,0.15,mask,0,0.13,0,1,1.05,1);
    [-0.06,0.06].forEach(function(x){ P.box(h,0.055,0.022,0.01,eye,x,0.17,-0.15); });
    [-0.05,0,0.05].forEach(function(x){ P.cone(h,0.014,0.055,gold,x,0.055,-0.14,5).rotation.x = PI; });
    P.sph(h,0.19,black,0,0.23,0.01,1,0.85,1.05);
    P.cyl(h,0.2,0.31,0.1,red,0,0.19,0.07,14);
    [-1,1].forEach(function(s){ const c = P.cone(h,0.03,0.34,gold,0.12*s,0.46,-0.13,6); c.rotation.z = -0.55*s; });
    P.cyl(h,0.055,0.055,0.02,gold,0,0.31,-0.19).rotation.x = PI/2;
    const sw = new THREE.Group(); sw.position.set(-0.29,0.93,0.05); sw.rotation.x = 1.1; t.add(sw);
    P.rb(sw,0.045,0.75,0.04,black,0,-0.2,0); P.cyl(sw,0.055,0.055,0.02,gold,0,0.19,0); P.cyl(sw,0.022,0.022,0.2,red,0,0.3,0);
  },
  pirate:function(R,M){
    const P = G.P, coat = M('#7a1f24'), pants = M('#2b2a33'), boot = M('#3a2517'), skin = M('#d9a077'), gold = M('#d6ab3c',0,true), black = M('#141216'), white = M('#e8e0cc'), beard = M('#8a3d17');
    trunk(R,coat,white,pants,0.52); legs(R,pants,boot,boot,0.11); arms(R,coat,coat,skin,0.078);
    const t = R.torso, h = R.head;
    P.sph(h,0.165,skin,0,0.14,0); P.sph(h,0.12,beard,0,0.03,-0.08,1.1,1.1,0.8); P.rb(h,0.07,0.06,0.02,black,0.065,0.17,-0.16); P.sph(h,0.022,black,-0.06,0.17,-0.155);
    P.cyl(h,0.31,0.31,0.035,black,0,0.26,0,16); P.sph(h,0.18,black,0,0.29,0,1,0.8,1); P.sph(h,0.045,white,0,0.33,-0.17); P.cone(h,0.04,0.25,coat,0.16,0.4,0.08,6).rotation.z = -0.8;
    [-1,1].forEach(function(s){ P.rb(t,0.1,0.45,0.04,coat,0.13*s,0.75,0.14); P.sph(R['arm'+(s<0?'L':'R')],0.1,gold,0.02*s,0.06,0,1,0.45,1); });
    [1.36,1.26,1.16].forEach(function(y){ P.sph(t,0.022,gold,0.06,y,-0.155); }); P.cyl(t,0.2,0.2,0.07,black,0,0.99,0,14); P.rb(t,0.11,0.08,0.03,gold,0,0.99,-0.2);
  },
  viking:function(R,M){
    const P = G.P, fur = M('#6b4a2f'), leather = M('#4a3020'), steel = M('#9aa5b4',0,true), skin = M('#e0ab85'), beard = M('#d8862c'), bone = M('#eadfc2');
    trunk(R,leather,skin,fur,0.6); legs(R,fur,leather,fur,0.125); arms(R,skin,leather,skin,0.095);
    const t = R.torso, h = R.head;
    P.sph(h,0.17,skin,0,0.14,0); P.rb(h,0.22,0.2,0.1,beard,0,-0.01,-0.13); [-0.08,0.08].forEach(function(x){ P.cyl(h,0.035,0.02,0.2,beard,x,-0.14,-0.13); P.sph(h,0.022,M('#2a2a30'),x*0.7,0.17,-0.155); });
    P.sph(h,0.19,steel,0,0.22,0,1,0.8,1); P.box(h,0.035,0.15,0.03,steel,0,0.17,-0.18);
    [-1,1].forEach(function(s){ const c = P.cone(h,0.055,0.28,bone,0.25*s,0.34,0,7); c.rotation.z = -0.8*s; });
    [-0.3,-0.15,0,0.15,0.3].forEach(function(x){ P.sph(t,0.12,fur,x,1.47,0.07,1,0.8,1.2); });
    const sh = new THREE.Group(); sh.position.set(0,1.2,0.23); t.add(sh);
    P.tube(sh,0.3,0.05,leather,0,0,0); P.ring(sh,0.3,0.03,steel,0,0,0.02); P.sph(sh,0.08,steel,0,0,0.04);
    P.box(t,0.07,0.6,0.02,fur,0,1.24,-0.175).rotation.z = 0.6;
  },
  frost:function(R,M){
    const P = G.P, park = M('#1f6fb8'), fur = M('#f2eee4'), pants = M('#27303d'), boot = M('#5a3d28'), skin = M('#e8b594'), lens = M('#ff9a2a','#803800',true), black = M('#15171c'), red = M('#d4342c');
    trunk(R,park,park,pants,0.6); legs(R,pants,pants,boot,0.125); arms(R,park,park,black,0.095);
    const t = R.torso, h = R.head;
    P.sph(h,0.16,skin,0,0.14,-0.02); P.sph(h,0.22,park,0,0.18,0.05,1,1.05,1); P.ring(h,0.17,0.05,fur,0,0.15,-0.12);
    P.rb(h,0.24,0.08,0.05,lens,0,0.18,-0.17); P.rb(h,0.2,0.08,0.05,red,0,0.05,-0.14);
    P.cyl(t,0.19,0.21,0.09,fur,0,1.47,0,14); P.box(t,0.025,0.5,0.01,black,0,1.22,-0.175); P.cyl(t,0.22,0.22,0.07,fur,0,0.95,0,14);
    P.rb(t,0.36,0.4,0.2,boot,0,1.24,0.27); P.cyl(t,0.08,0.08,0.44,red,0,1.52,0.27).rotation.z = PI/2;
  },
  pharaoh:function(R,M){
    const P = G.P, gold = M('#e8bc3c',0,true), blue = M('#1d4a8a',0,true), linen = M('#efe6cc'), skin = M('#b9804f'), black = M('#141216'), gem = M('#2ee6c0','#108060',true);
    trunk(R,skin,skin,linen,0.52); legs(R,skin,gold,gold,0.1); arms(R,skin,gold,skin,0.075);
    const t = R.torso, h = R.head;
    P.sph(h,0.16,skin,0,0.14,0); [-0.055,0.055].forEach(function(x){ P.box(h,0.07,0.022,0.01,black,x,0.17,-0.157); }); P.cyl(h,0.035,0.025,0.16,gold,0,-0.05,-0.12);
    P.sph(h,0.19,gold,0,0.22,0.02,1.05,0.85,1.05);
    [-1,1].forEach(function(s){ for(let i=0;i<5;i++) P.rb(h,0.13+i*0.012,0.055,0.1,i%2?blue:gold,0.19*s+i*0.008*s,0.2-i*0.065,0.02); });
    P.sph(h,0.03,gem,0,0.33,-0.17); P.cone(h,0.02,0.09,gold,0,0.39,-0.17,6);
    P.cyl(t,0.14,0.33,0.14,gold,0,1.43,0,18); P.ring(t,0.25,0.015,blue,0,1.4,0).rotation.x = PI/2; P.sph(t,0.04,gem,0,1.35,-0.27);
    P.cyl(t,0.19,0.29,0.34,linen,0,0.78,0,14); P.rb(t,0.14,0.42,0.03,gold,0,0.76,-0.25); [0.86,0.74,0.62].forEach(function(y){ P.box(t,0.145,0.03,0.035,blue,0,y,-0.253); });
    ['L','R'].forEach(function(k){ P.cyl(R['arm'+k],0.092,0.092,0.06,gold,0,-0.13,0); });
  },
  mech:function(R,M){
    const P = G.P, paint = M('#e8a018',0,true), dark = M('#242932',0,true), steel = M('#7f8a9a',0,true), glow = M('#5dff9a','#2ad870'), stripe = M('#15171b');
    trunk(R,paint,dark,steel,0.64); legs(R,steel,paint,dark,0.13);
    const t = R.torso, h = R.head;
    ['L','R'].forEach(function(k){
      const s = k === 'L' ? -1 : 1, a = R['arm'+k], e = R['elbow'+k];
      P.rb(a,0.29,0.24,0.34,paint,0.07*s,0.05,0,0.06); P.box(a,0.3,0.035,0.35,stripe,0.07*s,0.02,0);
      P.cyl(a,0.06,0.06,0.32,dark,0,-0.16,0); P.sph(e,0.08,steel,0,0,0);
      P.rb(e,0.2,0.28,0.2,paint,0,-0.15,0,0.05); P.rb(e,0.15,0.12,0.16,dark,0,-0.33,0);
      P.rb(R['leg'+k],0.2,0.24,0.2,paint,0,-0.2,0); P.rb(R['knee'+k],0.27,0.12,0.44,dark,0,-0.4,-0.06);
    });
    P.rb(t,0.38,0.22,0.1,dark,0,1.32,-0.19); [0,1,2,3].forEach(function(i){ P.box(t,0.3,0.018,0.01,glow,0,1.39-i*0.045,-0.245); });
    P.rb(t,0.46,0.4,0.22,dark,0,1.3,0.27);
    [-0.14,0.14].forEach(function(x){ P.cyl(t,0.055,0.07,0.34,steel,x,1.6,0.3); P.cyl(t,0.045,0.045,0.02,glow,x,1.78,0.3); });
    P.rb(h,0.3,0.2,0.28,paint,0,0.1,0,0.07); P.rb(h,0.23,0.07,0.04,dark,0,0.11,-0.14); P.tube(h,0.033,0.03,glow,0,0.11,-0.165);
    P.cyl(h,0.008,0.008,0.2,steel,-0.12,0.3,0.05); P.cyl(h,0.008,0.008,0.14,steel,0.12,0.27,0.05);
  }
};

/* двухзвенная кинематика: кисть дотягивается до точки target в координатах плеч */
const DOWN = new THREE.Vector3(0,-1,0);
function reach(arm, elbow, tx,ty,tz, side){
  const a = 0.32, b = 0.32;
  const d = new THREE.Vector3(tx - arm.position.x, ty - arm.position.y, tz - arm.position.z);
  const len = Math.max(0.1, Math.min(a+b-0.001, d.length()));
  d.normalize();
  const x = (a*a - b*b + len*len)/(2*len), y = Math.sqrt(Math.max(0, a*a - x*x));
  const bend = new THREE.Vector3(side*0.8, -1, 0.15);
  bend.addScaledVector(d, -bend.dot(d)).normalize();
  const u = d.clone().multiplyScalar(x).addScaledVector(bend, y);
  const f = d.clone().multiplyScalar(len).sub(u).normalize();
  arm.quaternion.setFromUnitVectors(DOWN, u.normalize());
  elbow.quaternion.setFromUnitVectors(DOWN, f).premultiply(arm.quaternion.clone().invert());
}

G.buildHero = function(id){
  const R = G.rig({hip:0.14, sh:id === 'mech' ? 0.39 : (id === 'shade' ? 0.29 : 0.32)});
  const made = {};
  const M = function(c, glow, shiny){
    const k = c+'|'+(glow||0)+'|'+(shiny||0);
    return made[k] || (made[k] = G.pmat(c, glow, shiny));
  };
  (MODELS[id] || MODELS.fighter)(R, M);
  const handTick = G.dressHero(R, MODELS[id] ? id : 'fighter', G.save.hands);
  G.bake(R.root);

  /* руки и оружие вращаются вместе по тангажу */
  const aim = new THREE.Group(); aim.position.set(0,1.42,0); R.body.add(aim);
  [R.armL,R.armR].forEach(function(a){ a.position.y = 0; aim.add(a); });
  const mount = new THREE.Group(); mount.position.set(0.1,-0.09,-0.28); aim.add(mount);

  const H = {root:R.root, mount:mount, weapon:null, muzzle:null, flash:null, tick:handTick};
  H.setWeapon = function(wid, cfg){
    if(H.weapon){ mount.remove(H.weapon); G.disposeMats(H.weapon); }
    const w = G.buildWeapon(wid, cfg);
    const melee = !!G.WEAPONS[wid].melee;
    mount.rotation.set(melee ? 0.7 : 0, 0, 0);
    mount.add(w.group);
    H.weapon = w.group; H.muzzle = w.muzzle; H.flash = w.flash; H.spin = w.spin;
    const z = -0.28;
    reach(R.armR, R.elbowR, 0.1, -0.2, z+0.04, 1);
    if(melee) reach(R.armL, R.elbowL, -0.36, -0.55, -0.12, -1);
    else reach(R.armL, R.elbowL, 0.07, -0.16, z+Math.max(w.fore,-0.2), -1);
  };
  H.pose = function(phase, sf, pitch){
    const s = Math.sin(phase), c = Math.cos(phase);
    R.legL.rotation.x = s*0.75*sf;  R.legR.rotation.x = -s*0.75*sf;
    R.kneeL.rotation.x = -Math.max(0,c)*1.1*sf; R.kneeR.rotation.x = -Math.max(0,-c)*1.1*sf;
    R.body.position.y = Math.abs(c)*0.05*sf;
    R.torso.rotation.y = s*0.07*sf;
    aim.rotation.x = pitch;
    R.head.rotation.x = pitch*0.6;
    if(R.cape) R.cape.rotation.x = -(0.08 + sf*0.55 + Math.sin(phase*0.5)*0.06);
  };
  H.dispose = function(){ G.disposeMats(R.root); };
  return H;
};

})(window.G);

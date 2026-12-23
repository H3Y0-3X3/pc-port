'use strict';
/* Эффекты: частицы, трассеры, снаряды дронов, аптечки и звук (WebAudio). */
(function(G){

const F = G.fx = {};
let scene = null, parts = [], tracers = [], projs = [], picks = [];
const partGeo = new THREE.BoxGeometry(1,1,1);
const projGeo = new THREE.SphereGeometry(0.16,8,6);
const projMat = new THREE.MeshBasicMaterial({color:0xff7a2a});

F.init = function(sc){
  scene = sc;
  F.clear();
  parts = []; tracers = [];
  for(let i=0;i<80;i++){
    const m = new THREE.Mesh(partGeo, new THREE.MeshBasicMaterial({color:0xffffff}));
    m.visible = false; scene.add(m);
    parts.push({m:m, vx:0, vy:0, vz:0, life:0, max:1, size:0.1});
  }
  for(let i=0;i<28;i++){
    const m = new THREE.Mesh(partGeo, new THREE.MeshBasicMaterial({color:0xffe08a, transparent:true, opacity:0.9}));
    m.visible = false; scene.add(m);
    tracers.push({m:m, life:0});
  }
};

F.clear = function(){
  if(!scene) return;
  projs.forEach(function(p){ scene.remove(p.m); });
  picks.forEach(function(p){ scene.remove(p.g); G.disposeMats(p.g); });
  projs = []; picks = [];
  parts.forEach(function(p){ p.life = 0; p.m.visible = false; });
  tracers.forEach(function(t){ t.life = 0; t.m.visible = false; });
};

F.burst = function(x,y,z,color,count,speed,life,size){
  let n = 0;
  for(let i=0;i<parts.length && n<count;i++){
    const p = parts[i];
    if(p.life > 0) continue;
    n++;
    p.life = p.max = life*(0.6+Math.random()*0.6);
    p.size = size*(0.6+Math.random()*0.8);
    p.vx = (Math.random()-0.5)*speed; p.vy = Math.random()*speed*0.9; p.vz = (Math.random()-0.5)*speed;
    p.m.material.color.set(color);
    p.m.position.set(x,y,z);
    p.m.scale.setScalar(p.size);
    p.m.visible = true;
  }
};

F.tracer = function(from, to, color){
  for(let i=0;i<tracers.length;i++){
    const t = tracers[i];
    if(t.life > 0) continue;
    const len = from.distanceTo(to);
    if(len < 0.3) return;
    t.life = 0.07;
    t.m.position.copy(from).add(to).multiplyScalar(0.5);
    t.m.scale.set(0.03,0.03,len);
    t.m.lookAt(to);
    t.m.material.color.set(color || 0xffe08a);
    t.m.material.opacity = 0.9;
    t.m.visible = true;
    return;
  }
};

F.enemyShot = function(x,y,z,tx,ty,tz,dmg){
  if(projs.length > 24) return;
  const m = new THREE.Mesh(projGeo, projMat);
  m.position.set(x,y,z); scene.add(m);
  const dx = tx-x, dy = ty-y, dz = tz-z, d = Math.sqrt(dx*dx+dy*dy+dz*dz) || 1, sp = 15;
  projs.push({m:m, vx:dx/d*sp, vy:dy/d*sp, vz:dz/d*sp, life:4, dmg:dmg});
  if(G.sfx) G.sfx('drone');
};

F.dropMedkit = function(x,z){
  const g = new THREE.Group();
  const white = G.lmat('#f2f2f2','#555555'), red = new THREE.MeshBasicMaterial({color:0xff3b30});
  g.add(G.box(0.55,0.4,0.4,white,0,0,0));
  g.add(G.box(0.34,0.1,0.42,red,0,0.0,0));
  g.add(G.box(0.1,0.42,0.42,red,0,0.0,0));
  g.position.set(x,0.6,z);
  scene.add(g);
  picks.push({g:g, life:15, t:Math.random()*6});
};

F.update = function(dt){
  const S = G.S, P = S.P;
  for(let i=0;i<parts.length;i++){
    const p = parts[i];
    if(p.life <= 0) continue;
    p.life -= dt;
    if(p.life <= 0){ p.m.visible = false; continue; }
    p.vy -= 16*dt;
    const m = p.m;
    m.position.x += p.vx*dt; m.position.y += p.vy*dt; m.position.z += p.vz*dt;
    if(m.position.y < 0.05){ m.position.y = 0.05; p.vy *= -0.3; p.vx *= 0.6; p.vz *= 0.6; }
    m.scale.setScalar(p.size * Math.min(1, p.life/p.max*2));
  }
  for(let i=0;i<tracers.length;i++){
    const t = tracers[i];
    if(t.life <= 0) continue;
    t.life -= dt;
    if(t.life <= 0) t.m.visible = false; else t.m.material.opacity = t.life/0.07*0.9;
  }
  for(let i=projs.length-1;i>=0;i--){
    const p = projs[i], m = p.m;
    m.position.x += p.vx*dt; m.position.y += p.vy*dt; m.position.z += p.vz*dt;
    p.life -= dt;
    let dead = p.life <= 0 || m.position.y < 0;
    if(!dead){
      const dx = m.position.x-P.pos.x, dy = m.position.y-(P.pos.y+1.0), dz = m.position.z-P.pos.z;
      if(S.mode === 'play' && dx*dx+dy*dy+dz*dz < 0.7){
        G.hurtPlayer(p.dmg, m.position.x, m.position.z);
        dead = true;
      }
    }
    if(!dead){
      for(let k=0;k<G.obstacles.length;k++){
        const b = G.obstacles[k];
        if(m.position.y < b.top && m.position.x > b.minX && m.position.x < b.maxX && m.position.z > b.minZ && m.position.z < b.maxZ){ dead = true; break; }
      }
    }
    if(dead){
      F.burst(m.position.x, Math.max(0.1,m.position.y), m.position.z, 0xff7a2a, 5, 4, 0.4, 0.09);
      scene.remove(m); projs.splice(i,1);
    }
  }
  for(let i=picks.length-1;i>=0;i--){
    const k = picks[i];
    k.life -= dt; k.t += dt;
    k.g.rotation.y += dt*2; k.g.position.y = 0.6 + Math.sin(k.t*3)*0.12;
    k.g.visible = k.life > 3 || Math.floor(k.life*6)%2 === 0;
    const dx = k.g.position.x-P.pos.x, dz = k.g.position.z-P.pos.z;
    if(S.mode === 'play' && dx*dx+dz*dz < 1.8){
      G.healPlayer(30);
      if(G.sfx) G.sfx('pick');
      k.life = 0;
    }
    if(k.life <= 0){ scene.remove(k.g); G.disposeMats(k.g); picks.splice(i,1); }
  }
};

/* ---------- звук ---------- */
let ac = null, nb = null;
G.audioInit = function(){
  try{
    if(!ac){
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const len = Math.floor(ac.sampleRate*0.6);
      nb = ac.createBuffer(1, len, ac.sampleRate);
      const d = nb.getChannelData(0);
      for(let i=0;i<len;i++) d[i] = Math.random()*2-1;
    }
    if(ac.state === 'suspended') ac.resume();
  }catch(e){ ac = null; }
};
function noise(dur, freq, q, vol, type){
  const s = ac.createBufferSource(); s.buffer = nb;
  const f = ac.createBiquadFilter(); f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = q || 1;
  const g = ac.createGain(), t = ac.currentTime;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t+dur);
  s.connect(f); f.connect(g); g.connect(ac.destination);
  s.start(t); s.stop(t+dur+0.03);
}
function tone(f0, f1, dur, vol, type){
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
  o.type = type || 'sine';
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20,f1), t+dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t+dur);
  o.connect(g); g.connect(ac.destination);
  o.start(t); o.stop(t+dur+0.03);
}
G.sfx = function(n){
  if(!ac || !G.save.sound) return;
  try{
    switch(n){
      case 'pistol':  noise(0.12,1800,0.8,0.45); tone(220,60,0.1,0.35,'triangle'); break;
      case 'rifle':   noise(0.09,2200,0.7,0.32); tone(180,50,0.08,0.3,'triangle'); break;
      case 'shotgun': noise(0.32,900,0.6,0.8,'lowpass'); tone(130,40,0.2,0.5,'triangle'); break;
      case 'empty':   tone(300,280,0.04,0.12,'square'); break;
      case 'reload':  tone(900,500,0.05,0.12,'square'); setTimeout(function(){ if(ac) tone(500,900,0.06,0.12,'square'); },420); break;
      case 'hit':     tone(650,320,0.05,0.18,'square'); break;
      case 'head':    tone(1300,800,0.09,0.24,'square'); break;
      case 'hurt':    noise(0.22,300,1,0.5,'lowpass'); tone(120,60,0.2,0.35,'sawtooth'); break;
      case 'kill':    tone(320,110,0.18,0.22,'sawtooth'); break;
      case 'boom':    noise(0.45,500,0.5,0.6,'lowpass'); break;
      case 'wave':    tone(330,660,0.35,0.16,'square'); break;
      case 'pick':    tone(600,1200,0.14,0.22,'sine'); break;
      case 'drone':   tone(500,260,0.1,0.1,'sawtooth'); break;
      case 'sniper':  noise(0.4,700,0.5,0.75,'lowpass'); tone(160,30,0.3,0.45,'triangle'); break;
      case 'bow':     noise(0.08,2600,2,0.25); tone(420,150,0.12,0.2,'triangle'); break;
      case 'plasma':  tone(1400,180,0.16,0.18,'sawtooth'); break;
      case 'rocket':  noise(0.6,400,0.6,0.6,'lowpass'); tone(200,60,0.5,0.25,'sawtooth'); break;
      case 'inspect': noise(0.05,3800,3,0.12); break;
      case 'knife':   noise(0.14,3200,1.5,0.22); break;
      case 'jump':    tone(200,400,0.08,0.08,'sine'); break;
    }
  }catch(e){}
};

})(window.G);

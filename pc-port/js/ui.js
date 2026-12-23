'use strict';
/* Меню (главная, выбор локации, снаряжение, магазин, настройки), HUD и управление. */
(function(G){

const $ = function(id){ return document.getElementById(id); };
const S = G.S;
const UI = G.ui = {};
/* sel — что сейчас рассматривают, pend — некупленная вещь на примерке */
const M = {screen:'home', slot:'primary', shop:'sets', set:'samurai', wrap:'normal', gun:'rifle', pend:null, resetArm:false};
let last = {};

/* ---------- HUD ---------- */
UI.showHud = function(on){
  $('hud').hidden = !on;
  $('lobby').hidden = on;
  last = {};
  if(on) releaseTouch();
};
UI.showLobby = function(){
  $('lobby').hidden = false; $('hud').hidden = true;
  setTimeout(function(){ go('home'); }, 0);
};
UI.hp = function(h, m){
  const v = Math.ceil(h);
  if(last.hp === v) return;
  last.hp = v;
  $('hpn').textContent = v;
  const b = $('hpb');
  b.style.width = Math.max(0, h/m*100) + '%';
  b.style.background = h/m > 0.5 ? 'var(--ok)' : (h/m > 0.25 ? 'var(--signal)' : 'var(--danger)');
};
UI.ammo = function(cur, mag){ $('ammo').textContent = mag ? cur + '/' + mag : '🗡'; };
UI.slots = function(list, idx){
  $('slots').innerHTML = list.map(function(id, i){
    return '<button type="button" data-slot="' + i + '"' + (i === idx ? ' class="on"' : '') + '>' + G.WEAPONS[id].name + '</button>';
  }).join('');
  /* ножом не целятся */
  $('btnZoom').hidden = !!G.WEAPONS[list[idx]].melee;
};
$('slots').addEventListener('pointerdown', function(e){
  const b = e.target.closest('[data-slot]');
  if(b){ e.preventDefault(); G.pickSlot(+b.getAttribute('data-slot')); }
});
UI.score = function(){ $('sc').textContent = S.score; };
UI.coins = function(){
  const t = G.save.coins + ' ◉';
  $('coins').textContent = t; $('coins2').textContent = t;
};
UI.wave = function(n){ $('wv').textContent = n ? 'ВОЛНА ' + n : 'ПОДГОТОВКА'; };
UI.left = function(n){ $('left').textContent = n ? 'ОСТАЛОСЬ ' + n : ''; };
UI.reloadBar = function(f){
  const r = $('rl');
  if(f < 0){ r.style.display = 'none'; return; }
  r.style.display = 'block';
  r.firstElementChild.style.width = Math.round(f*100) + '%';
};
let bannerT = null;
UI.banner = function(text, sub, ms){
  const b = $('banner');
  b.innerHTML = text + (sub ? '<small>' + sub + '</small>' : '');
  b.classList.add('on');
  clearTimeout(bannerT);
  bannerT = setTimeout(function(){ b.classList.remove('on'); }, ms || 1500);
};
let hitT = null;
UI.hit = function(head){
  const h = $('hitm');
  h.classList.toggle('hs', !!head);
  h.classList.add('on');
  clearTimeout(hitT);
  hitT = setTimeout(function(){ h.classList.remove('on'); }, 90);
};
let vigT = null;
UI.damage = function(){
  const v = $('vig');
  v.classList.add('on');
  clearTimeout(vigT);
  vigT = setTimeout(function(){ v.classList.remove('on'); }, 120);
};
UI.nades = function(n){ $('nn').textContent = n; };
UI.view = function(v){
  $('btnView').textContent = ['3 ЛИЦО','1 ЛИЦО','СВЕРХУ'][v];
  $('hud').classList.toggle('top', v === 2);
};
UI.zoom = function(on){
  $('btnZoom').classList.toggle('down', on);
  /* в прицеле камера от первого лица, так что перекрестие нужно и в виде сверху */
  $('hud').classList.toggle('top', !on && G.save.view === 2);
  $('hud').classList.toggle('scope', on && !!G.S.P.w.scope);
};
/* радар: игрок в центре, взгляд вверх */
const radar = $('radar'), rx = radar.getContext('2d');
setInterval(function(){
  if(!rx || S.mode !== 'play') return;
  const P = S.P, c = 48, k = 1.15, sy = Math.sin(P.yaw), cy = Math.cos(P.yaw);
  rx.clearRect(0,0,96,96);
  S.enemies.forEach(function(e){
    if(e.dead) return;
    const dx = e.pos.x-P.pos.x, dz = e.pos.z-P.pos.z;
    let x = (dx*cy - dz*sy)*k, y = (dx*sy + dz*cy)*k;
    const d = Math.hypot(x,y);
    if(d > 43){ x *= 43/d; y *= 43/d; }
    rx.fillStyle = e.type === 'boss' ? '#ffe13a' : (e.def.fly ? '#ff9a3d' : '#ff4a3d');
    const r = e.type === 'boss' || e.type === 'brute' ? 4.5 : 2.8;
    rx.beginPath(); rx.arc(c+x, c+y, r, 0, 6.3); rx.fill();
  });
  rx.fillStyle = '#ffffff';
  rx.beginPath(); rx.moveTo(c,c-6); rx.lineTo(c+4,c+4); rx.lineTo(c-4,c+4); rx.fill();
}, 100);

/* ---------- пауза и итоги ---------- */
UI.closeOverlay = function(){ $('ov').hidden = true; $('ov').innerHTML = ''; };
UI.pauseCard = function(){
  releaseTouch();
  const o = $('ov');
  o.innerHTML = '<div class="card"><h2>Пауза</h2><p>Игра остановлена. Монеты уже сохранены.</p>' +
    '<div class="acts"><button class="main" type="button" data-ov="resume">Продолжить</button>' +
    '<button type="button" data-ov="menu">В главное меню</button></div></div>';
  o.hidden = false;
};
UI.over = function(d){
  setTimeout(function(){
    if(S.mode !== 'over') return;
    const o = $('ov');
    o.innerHTML = '<div class="card"><h2 class="bad">Бой окончен</h2>' +
      (d.best ? '<p>Новый рекорд по очкам!</p>' : '<p>Рекорд: ' + G.save.best + '</p>') +
      '<div class="res"><div><b>' + d.score + '</b><span>Очки</span></div><div><b>' + d.wave + '</b><span>Волна</span></div>' +
      '<div><b>' + d.kills + '</b><span>Убито</span></div><div><b>+' + d.coins + '</b><span>Монет</span></div></div>' +
      '<div class="acts"><button class="main" type="button" data-ov="again">Ещё раз</button>' +
      '<button type="button" data-ov="menu">В главное меню</button></div></div>';
    o.hidden = false;
  }, 900);
};
$('ov').addEventListener('click', function(e){
  const b = e.target.closest('[data-ov]');
  if(!b) return;
  const a = b.getAttribute('data-ov');
  if(a === 'resume') G.resume();
  else if(a === 'menu') G.toMenu();
  else if(a === 'again'){ UI.closeOverlay(); G.startGame(); }
});

/* ---------- вспомогательное для меню ---------- */
function owns(kind, id){
  if(kind === 'weapon') return G.ownsWeapon(id);
  return G.save.own[kind].indexOf(id) >= 0 || (kind === 'wrap' && /:normal$/.test(id));
}
function info(kind, id){
  if(kind === 'hero') return G.byId(G.HEROES, id);
  if(kind === 'skin') return G.byId(G.SKINS, id);
  if(kind === 'hands') return G.byId(G.HANDS, id);
  if(kind === 'neon') return G.byId(G.NEONS, id);
  if(kind === 'set') return G.byId(G.SETS, id);
  if(kind === 'wrap'){ const p = id.split(':'), w = G.byId(G.WRAPS, p[1]); return {name:G.byId(G.SETS, p[0]).name + ' · ' + w.name, price:w.price}; }
  return G.WEAPONS[id];
}
function btn(cls, act, val, inner, on){
  return '<button type="button" class="' + cls + (on ? ' sel' : '') + '" data-a="' + act + '" data-v="' + val + '">' + inner + '</button>';
}
function dot(a, b, glow){
  return '<i class="dot" style="background:linear-gradient(135deg,' + a + ' 0 55%,' + b + ' 55%);' + (glow ? 'box-shadow:0 0 10px ' + glow + ';' : '') + '"></i>';
}
function price(n){ return '<em>' + n + ' ◉</em>'; }
function card(act, id, name, sub, on){ return btn('item', act, id, '<b>' + name + '</b><span>' + sub + '</span>', on); }
function statBars(w){
  const names = w.melee ? ['Урон','Скорость'] : ['Урон','Темп','Магазин'];
  return names.map(function(n, i){ return '<div class="stat"><span>' + n + '</span><i><b style="width:' + w.stat[i] + '%"></b></i></div>'; }).join('');
}
function buyButton(){
  const p = M.pend;
  if(!p) return '';
  const it = info(p.kind, p.id), lack = it.price - G.save.coins;
  const name = (p.kind === 'set' ? 'сет «' : '«') + it.name + '»';
  return lack > 0 ? '<button type="button" class="buy" disabled>Не хватает ' + lack + ' ◉ на ' + name + '</button>'
    : '<button type="button" class="buy" data-a="buy" data-v="1">Купить ' + name + ' за ' + it.price + ' ◉</button>';
}

/* квадратик скина: у клинков повторяет рисунок лезвия */
function swatch(s){
  if(!s.paint) return dot(s.body, s.accent, s.glow);
  const stops = [];
  for(let i=0;i<12;i++){
    const c = s.paint((i+0.5)/12, 0.3 + (i%3)*0.2);
    stops.push('rgb(' + c.map(function(x){ return Math.round(x*255); }).join(',') + ') ' + Math.round(i/11*100) + '%');
  }
  return '<i class="dot" style="background:linear-gradient(105deg,' + stops.join(',') + ');' + (s.glow ? 'box-shadow:0 0 10px ' + s.body + ';' : '') + '"></i>';
}
const isSkin = function(p){ return !!p && p.kind === 'skin'; };
function skinGrid(wid){
  const w = G.WEAPONS[wid], cur = G.save.skins[wid] || 'std';
  const sel = isSkin(M.pend) ? M.pend.id : cur;
  const grid = function(list){
    return '<div class="grid">' + list.map(function(s){
      const name = s.id === 'std' && w.set ? 'Как в сете' : s.name;
      return btn('sw', 'skin', s.id, swatch(s) + name + (owns('skin', s.id) ? '' : price(s.price)), sel === s.id);
    }).join('') + '</div>';
  };
  return '<h3>Скин: ' + w.name + '</h3>' + grid(G.SKINS.filter(function(s){ return !s.pattern; })) +
    '<h3>С рисунком</h3>' + grid(G.SKINS.filter(function(s){ return s.pattern; }));
}
function handsList(){
  const sv = G.save, sel = M.pend && M.pend.kind === 'hands' ? M.pend.id : sv.hands;
  const list = function(items){
    return '<div class="list">' + items.map(function(h){
      return card('hands', h.id, h.name, owns('hands', h.id) ? (sv.hands === h.id ? '✓ надеты' : 'куплены') : price(h.price), sel === h.id);
    }).join('') + '</div>';
  };
  return '<p class="note">Видны в бою от 1-го лица и на бойце от 3-го.</p><h3>Анимированные</h3>' + list(G.HANDS.filter(function(h){ return h.fx; })) +
    '<h3>Простые</h3>' + list(G.HANDS.filter(function(h){ return !h.fx; }));
}
function neonGrid(){
  const sel = M.pend && M.pend.kind === 'neon' ? M.pend.id : G.save.neon;
  return '<p class="note">Неоновый контур на всём оружии, поверх любого скина.</p><div class="grid">' + G.NEONS.map(function(n){
    const c = n.color === undefined ? '' : '#' + ('00000' + n.color.toString(16)).slice(-6);
    const icon = n.id === 'rgb' ? '<i class="dot" style="background:linear-gradient(90deg,#ff2a2a,#ffe81a,#2ad850,#20b0ff,#8a40ff);box-shadow:0 0 10px #c040ff"></i>'
      : (c ? dot(c, c, c) : dot('#2a3444', '#1a212d'));
    return btn('sw', 'neon', n.id, icon + n.name + (owns('neon', n.id) ? '' : price(n.price)), sel === n.id);
  }).join('') + '</div>';
}
function wrapGrid(setId){
  const set = G.byId(G.SETS, setId);
  return '<h3>Раскраска сета «' + set.name + '»</h3><div class="grid">' + G.WRAPS.map(function(w){
    const pal = w.pal || set.pal, have = owns('wrap', setId+':'+w.id);
    return btn('sw', 'wrap', setId+':'+w.id, dot(pal.body, pal.acc, pal.glow) + w.name + (have ? '' : price(w.price)), M.wrap === w.id);
  }).join('') + '</div>';
}

/* ---------- экраны ---------- */
const SCREENS = {
  home:function(){
    const sv = G.save, map = G.byId(G.MAPS, sv.map);
    return '<div class="home"><button type="button" class="big" data-a="go" data-v="play">Играть</button>' +
      '<p class="note">' + map.name + ' · ' + G.DIFFS[sv.diff].name + '</p>' +
      '<div class="stats"><div><b>' + sv.best + '</b><span>Рекорд</span></div><div><b>' + sv.bestWave + '</b><span>Лучшая волна</span></div><div><b>' + sv.kills + '</b><span>Убито</span></div></div></div>';
  },
  play:function(){
    const sv = G.save;
    return '<div class="body"><h3>Локация</h3><div class="maps">' + G.MAPS.map(function(m){
      return btn('map', 'map', m.id, '<i style="background:linear-gradient(160deg,' + m.col[0] + ' 40%,' + m.col[1] + ')"></i><b>' + m.name + '</b><span>' + m.sub + '</span><small>' + m.foes + '</small>', sv.map === m.id);
    }).join('') + '</div><h3>Сложность</h3><div class="row3">' + G.DIFFS.map(function(d){
      return btn('item', 'diff', d.id, '<b>' + d.name + '</b><span>монеты ×' + d.coin + '</span>', sv.diff === d.id);
    }).join('') + '</div></div><button type="button" class="buy" data-a="start" data-v="1">Начать бой</button>';
  },
  loadout:function(){
    const sv = G.save, slot = M.slot;
    const tabs = [['primary','Основное'],['secondary','Пистолет'],['knife','Нож'],['attach','Насадка'],['hands','Руки'],['neon','Неон'],['hero','Боец']];
    let h = '<div class="tabs">' + tabs.map(function(t){ return btn('tab', 'slot', t[0], t[1], slot === t[0]); }).join('') + '</div><div class="body">';
    const pend = function(kind, id){ return M.pend && M.pend.kind === kind && M.pend.id === id; };
    if(slot === 'hero'){
      h += '<div class="list">' + G.HEROES.map(function(x){
        const have = owns('hero', x.id);
        return card('hero', x.id, x.name, have ? (sv.hero === x.id ? '✓ выбран' : 'куплен') : price(x.price), M.pend && M.pend.kind === 'hero' ? pend('hero', x.id) : sv.hero === x.id);
      }).join('') + '</div>';
    } else if(slot === 'hands'){
      h += handsList();
    } else if(slot === 'neon'){
      h += neonGrid();
    } else if(slot === 'attach'){
      h += '<p class="note">Насадка ставится на любой выбранный пистолет.</p><div class="list">' + card('attach', '', 'Без насадки', sv.attach ? '' : '✓ стоит', !sv.attach && !M.pend);
      h += G.SETS.map(function(s){
        const have = owns('set', s.id);
        return card('attach', s.id, s.muzzle, have ? (sv.attach === s.id ? '✓ стоит' : s.name) : 'сет «' + s.name + '» ' + price(s.price), M.pend ? pend('set', s.id) : sv.attach === s.id);
      }).join('') + '</div>';
      if(sv.attach && (!M.pend || M.pend.kind === 'wrap')) h += wrapGrid(sv.attach);
    } else {
      const cur = sv[slot], shown = M.pend && M.pend.kind === 'weapon' ? M.pend.id : cur;
      h += '<div class="list">' + G.weaponsOf(slot).map(function(w){
        const have = owns('weapon', w.id);
        const sub = have ? (cur === w.id ? '✓ в слоте' : (w.set ? 'сет' : 'куплено')) : (w.set ? 'сет «' + G.byId(G.SETS, w.set).name + '» ' : '') + price(w.price);
        const on = M.pend && (M.pend.kind === 'weapon' || M.pend.kind === 'set') ? (pend('weapon', w.id) || (pend('set', w.set) && M.gun === w.id)) : shown === w.id;
        return card('weapon', w.id, w.name, sub, on);
      }).join('') + '</div>' + statBars(G.WEAPONS[M.gun]);
      const w = G.WEAPONS[cur];
      if(!M.pend || isSkin(M.pend) || M.pend.kind === 'wrap') h += (w.set ? wrapGrid(w.set) : '') + skinGrid(cur);
    }
    return h + '</div>' + buyButton();
  },
  shop:function(){
    const tabs = [['sets','Сеты'],['weapon','Оружие'],['knife','Ножи'],['wskin','Скины'],['hands','Руки'],['neon','Неон'],['hero','Бойцы']];
    let h = '<div class="tabs">' + tabs.map(function(t){ return btn('tab', 'shop', t[0], t[1], M.shop === t[0]); }).join('') + '</div><div class="body">';
    if(M.shop === 'sets'){
      const set = G.byId(G.SETS, M.set), have = owns('set', set.id);
      h += '<div class="list">' + G.SETS.map(function(s){
        return card('set', s.id, s.name, owns('set', s.id) ? '✓ куплен' : price(s.price), M.set === s.id);
      }).join('') + '</div><p class="note">Внутри: снайперка «' + set.sniper + '», насадка на пистолет «' + set.muzzle + '», клинок «' + set.knife + '».</p>' + wrapGrid(set.id);
      if(have) h += '<button type="button" class="ghost" data-a="equipset" data-v="' + set.id + '">Надеть весь сет</button>';
    } else if(M.shop === 'hands'){
      h += handsList();
    } else if(M.shop === 'neon'){
      h += neonGrid();
    } else if(M.shop === 'hero'){
      h += '<div class="list">' + G.HEROES.map(function(x){
        return card('hero', x.id, x.name, owns('hero', x.id) ? (G.save.hero === x.id ? '✓ выбран' : 'куплен') : price(x.price), M.pend ? M.pend.id === x.id : G.save.hero === x.id);
      }).join('') + '</div>';
    } else if(M.shop === 'weapon'){
      h += '<div class="list">' + Object.keys(G.WEAPONS).map(function(k){ return G.WEAPONS[k]; }).filter(function(w){ return !w.set && !w.melee; }).map(function(w){
        return card('weapon', w.id, w.name, owns('weapon', w.id) ? '✓ куплено' : price(w.price), M.gun === w.id);
      }).join('') + '</div>' + statBars(G.WEAPONS[M.gun]);
    } else if(M.shop === 'knife'){
      h += '<p class="note">Скин покупается один раз и ставится на любой нож и любое оружие.</p><div class="list">' + G.weaponsOf('knife').filter(function(w){ return !w.set; }).map(function(w){
        return card('weapon', w.id, w.name, owns('weapon', w.id) ? (G.save.knife === w.id ? '✓ в слоте' : '✓ куплен') : price(w.price), M.gun === w.id);
      }).join('') + '</div>' + skinGrid(M.gun) + statBars(G.WEAPONS[M.gun]);
      if(owns('weapon', M.gun) && G.save.knife !== M.gun) h += '<button type="button" class="ghost" data-a="take" data-v="' + M.gun + '">Взять в бой</button>';
    } else {
      h += '<p class="note">Любой скин на любое оружие: ножи и оружие из паков тоже.</p><div class="list">' +
        Object.keys(G.WEAPONS).filter(function(k){ return owns('weapon', k); }).map(function(k){
          const id = G.save.skins[k] || 'std';
          return card('gun', k, G.WEAPONS[k].name, id === 'std' && G.WEAPONS[k].set ? 'как в сете' : G.byId(G.SKINS, id).name, M.gun === k);
        }).join('') + '</div>' + skinGrid(M.gun);
    }
    return h + '</div>' + buyButton();
  },
  settings:function(){
    const sv = G.save, q = {low:'Низкая', mid:'Средняя', high:'Высокая'}[sv.quality];
    const row = function(name, sub, act, text, on){
      return '<div class="row"><label>' + name + (sub ? '<small>' + sub + '</small>' : '') + '</label><button type="button" class="tog' + (on ? ' on' : '') + '" data-a="' + act + '" data-v="1">' + text + '</button></div>';
    };
    return '<div class="body">' + row('Вид камеры','Можно менять и в бою','view',G.VIEWS[sv.view]) +
      row('Помощь прицела','Магнитит выстрелы к врагам','aim',sv.aim ? 'ВКЛ' : 'ВЫКЛ',sv.aim) +
      row('Звук','','sound',sv.sound ? 'ВКЛ' : 'ВЫКЛ',sv.sound) +
      row('Графика','Ниже — быстрее на слабом телефоне','quality',q) +
      '<div class="row"><label>Чувствительность</label><input type="range" id="sens" min="1" max="10" value="' + sv.sens + '" aria-label="Чувствительность"></div>' +
      row('Прогресс','Монеты, покупки и рекорды','reset',M.resetArm ? 'ТОЧНО?' : 'СБРОС',M.resetArm) + '</div>';
  }
};

/* что показывать на 3D-сцене меню */
function preview(){
  const sv = G.save, p = M.pend;
  const gun = function(wid){
    const look = G.lookOf(wid);
    if(isSkin(p)) look.skin = p.id;
    if(p && p.kind === 'neon') look.neon = p.id;
    if(G.WEAPONS[wid].set) look.wrap = M.wrap;
    return {show:'gun', wid:wid, look:look};
  };
  const hands = function(){ return {show:'hands', hands:p && p.kind === 'hands' ? p.id : sv.hands, wid:sv.primary}; };
  if(M.screen === 'loadout'){
    if(M.slot === 'hands') return hands();
    if(M.slot === 'neon') return gun(sv.primary);
    if(M.slot === 'hero') return {hero:p && p.kind === 'hero' ? p.id : sv.hero};
    if(M.slot === 'attach'){
      const set = p && p.kind === 'set' ? p.id : sv.attach;
      const c = gun(sv.secondary); c.look.attach = set; c.look.attachWrap = M.wrap;
      return c;
    }
    return gun(M.gun);
  }
  if(M.screen === 'shop'){
    if(M.shop === 'sets') return {show:'set', set:M.set, wrap:M.wrap};
    if(M.shop === 'hands') return hands();
    if(M.shop === 'neon') return gun(sv.primary);
    if(M.shop === 'hero') return {hero:p ? p.id : sv.hero};
    return gun(M.gun);
  }
  return {hero:sv.hero};
}
function render(keepScroll){
  const body = $('screen').querySelector('.body'), top = body ? body.scrollTop : 0;
  $('screen').innerHTML = SCREENS[M.screen]();
  const nb = $('screen').querySelector('.body');
  if(nb && keepScroll) nb.scrollTop = top;
  const nav = $('nav').children;
  for(let i=0;i<nav.length;i++) nav[i].classList.toggle('on', nav[i].getAttribute('data-go') === M.screen);
  $('lobby').setAttribute('data-screen', M.screen);
  UI.coins();
}
function refresh(keep){
  render(keep !== false);
  const cfg = preview();
  G.refreshPreview(cfg);
  $('btnLook').hidden = !cfg.show || (M.screen !== 'loadout' && M.screen !== 'shop');
}

/* ---------- осмотр в меню ---------- */
let looks = [], lookIdx = 0;
function lookList(){
  const cfg = preview();
  if(cfg.show === 'gun') return [{tab:'', name:G.WEAPONS[cfg.wid].name, cfg:cfg}];
  if(cfg.show === 'hands') return [{tab:'', name:G.byId(G.HANDS, cfg.hands).name, cfg:cfg}];
  if(cfg.show !== 'set') return [];
  const set = G.byId(G.SETS, cfg.set), wrap = cfg.wrap || 'normal', pistol = G.save.secondary;
  const one = function(tab, name, wid, look){ return {tab:tab, name:name, cfg:{show:'gun', wid:wid, look:look}}; };
  return [
    one('Снайперка', set.sniper, 'sn_'+set.id, {skin:'std', wrap:wrap, attach:''}),
    one('Клинок', set.knife, 'kn_'+set.id, {skin:'std', wrap:wrap, attach:''}),
    one('Насадка', set.muzzle, pistol, {skin:G.save.skins[pistol] || 'std', wrap:'normal', attach:set.id, attachWrap:wrap})
  ];
}
function showLook(i){
  lookIdx = i;
  const it = looks[i];
  $('insName').textContent = it.name;
  $('insTabs').innerHTML = looks.length > 1 ? looks.map(function(x, n){
    return '<button type="button" data-look="' + n + '"' + (n === i ? ' class="sel"' : '') + '>' + x.tab + '</button>';
  }).join('') : '';
  G.refreshPreview(it.cfg);
}
function openLook(){
  looks = lookList();
  if(!looks.length) return;
  $('lobby').classList.add('look');
  $('inspect').hidden = false;
  G.lobbyInspect(true);
  showLook(0);
  G.audioInit(); G.sfx('inspect');
}
function closeLook(){
  if($('inspect').hidden) return;
  $('lobby').classList.remove('look');
  $('inspect').hidden = true;
  G.lobbyInspect(false);
  refresh();
}
$('btnLook').addEventListener('click', openLook);
$('insClose').addEventListener('click', closeLook);
$('insTabs').addEventListener('click', function(e){
  const b = e.target.closest('[data-look]');
  if(b) showLook(+b.getAttribute('data-look'));
});
/* раскраска на примерке должна соответствовать тому, что надето */
function syncWrap(){
  const sv = G.save;
  let set = '';
  if(M.screen === 'shop') set = M.set;
  else if(M.slot === 'attach') set = sv.attach;
  else if(G.WEAPONS[sv[M.slot]]) set = G.WEAPONS[sv[M.slot]].set || '';
  M.wrap = sv.wraps[set] || 'normal';
}
function go(screen){
  M.screen = screen; M.pend = null; M.resetArm = false;
  if(screen === 'loadout'){ M.slot = 'primary'; M.gun = G.save.primary; }
  if(screen === 'shop') shopGun();
  syncWrap();
  G.lobbyLayout(screen === 'home');
  refresh(false);
}

/* оружие, которое уместно показывать на выбранной вкладке магазина */
function shopGun(){
  if(M.shop === 'wskin'){ if(!G.ownsWeapon(M.gun)) M.gun = G.save.primary; return; }
  const fits = function(id){ const w = G.WEAPONS[id]; return !w.set && !!w.melee === (M.shop === 'knife'); };
  const list = M.shop === 'knife' ? [G.save.knife, 'knife'] : [M.gun, G.save.primary, 'rifle'];
  M.gun = list.filter(fits)[0] || list[list.length-1];
}

/* ---------- действия ---------- */
const ACT = {
  go:go,
  start:function(){ G.audioInit(); M.pend = null; G.startGame(); return true; },
  map:function(v){ G.save.map = v; G.persist(); G.previewMap(v); },
  diff:function(v){ G.save.diff = +v; },
  slot:function(v){ M.slot = v; M.pend = null; if(G.save[v] && G.WEAPONS[G.save[v]]) M.gun = G.save[v]; syncWrap(); refresh(false); return true; },
  shop:function(v){ M.shop = v; M.pend = null; shopGun(); syncWrap(); refresh(false); return true; },
  take:function(v){ G.save[G.WEAPONS[v].slot] = v; M.pend = null; G.sfx('pick'); },
  hero:function(v){ if(owns('hero', v)){ G.save.hero = v; M.pend = null; } else M.pend = {kind:'hero', id:v}; },
  weapon:function(v){
    const w = G.WEAPONS[v]; M.gun = v;
    if(owns('weapon', v)){ M.pend = null; if(M.screen === 'loadout') G.save[w.slot] = v; }
    else M.pend = w.set ? {kind:'set', id:w.set} : {kind:'weapon', id:v};
    M.wrap = G.save.wraps[w.set] || 'normal';
  },
  gun:function(v){ M.gun = v; M.pend = null; },
  skin:function(v){
    if(owns('skin', v)){ G.save.skins[M.gun] = v; if(isSkin(M.pend)) M.pend = null; }
    else M.pend = {kind:'skin', id:v};
  },
  hands:function(v){ if(owns('hands', v)){ G.save.hands = v; M.pend = null; } else M.pend = {kind:'hands', id:v}; },
  neon:function(v){ if(owns('neon', v)){ G.save.neon = v; M.pend = null; } else M.pend = {kind:'neon', id:v}; },
  attach:function(v){
    if(!v || owns('set', v)){ G.save.attach = v; M.pend = null; }
    else M.pend = {kind:'set', id:v};
    M.wrap = G.save.wraps[v] || 'normal';
  },
  set:function(v){ M.set = v; M.wrap = G.save.wraps[v] || 'normal'; M.pend = owns('set', v) ? null : {kind:'set', id:v}; },
  wrap:function(v){
    const p = v.split(':'), set = p[0];
    M.wrap = p[1];
    /* раскраска сета заменяет обычный скин */
    const attach = M.screen === 'loadout' && M.slot === 'attach';
    const mine = M.screen === 'loadout' && G.WEAPONS[M.gun] && G.WEAPONS[M.gun].set === set;
    if(!attach) (mine ? [M.gun] : ['sn_'+set, 'kn_'+set]).forEach(function(id){ delete G.save.skins[id]; });
    if(!owns('set', set)) M.pend = {kind:'set', id:set};
    else if(owns('wrap', v)){ G.save.wraps[set] = p[1]; M.pend = null; }
    else M.pend = {kind:'wrap', id:v};
  },
  equipset:function(v){ G.save.primary = 'sn_'+v; G.save.knife = 'kn_'+v; G.save.attach = v; G.sfx('pick'); },
  buy:function(){
    const p = M.pend, sv = G.save;
    if(!p) return;
    const it = info(p.kind, p.id);
    if(sv.coins < it.price) return;
    sv.coins -= it.price; sv.own[p.kind].push(p.id); M.pend = null;
    if(p.kind === 'hero') sv.hero = p.id;
    else if(p.kind === 'weapon') sv[G.WEAPONS[p.id].slot] = p.id;
    else if(isSkin(p)) sv.skins[M.gun] = p.id;
    else if(p.kind === 'hands') sv.hands = p.id;
    else if(p.kind === 'neon') sv.neon = p.id;
    else if(p.kind === 'wrap'){ const q = p.id.split(':'); sv.wraps[q[0]] = q[1]; }
    else if(p.kind === 'set'){
      M.wrap = 'normal';
      if(M.screen === 'loadout'){
        if(M.slot === 'attach') sv.attach = p.id; else sv[M.slot] = M.gun;
      }
    }
    G.audioInit(); G.sfx('pick');
  },
  view:function(){ G.save.view = (G.save.view + 1) % G.VIEWS.length; },
  aim:function(){ G.save.aim = !G.save.aim; },
  sound:function(){ G.save.sound = !G.save.sound; G.audioInit(); G.sfx('pick'); },
  quality:function(){ const sv = G.save; sv.quality = {low:'mid', mid:'high', high:'low'}[sv.quality]; G.setQuality(sv.quality); },
  reset:function(){
    if(!M.resetArm){ M.resetArm = true; return; }
    M.resetArm = false; G.resetSave(); G.setQuality(G.save.quality); G.previewMap(G.save.map);
  }
};
$('screen').addEventListener('click', function(e){
  const b = e.target.closest('[data-a]');
  if(!b) return;
  const a = b.getAttribute('data-a');
  if(ACT[a](b.getAttribute('data-v'))) return;
  if(a !== 'reset') M.resetArm = false;
  if(a !== 'go'){ G.persist(); refresh(); }
});
$('screen').addEventListener('input', function(e){
  if(e.target.id === 'sens'){ G.save.sens = +e.target.value; G.persist(); }
});
$('lbTop').addEventListener('click', function(e){
  const b = e.target.closest('[data-go]');
  if(b) go(b.getAttribute('data-go'));
});

/* ---------- сенсорное управление ---------- */
const inp = G.input;
const touch = $('touch'), stick = $('stick'), knob = stick.firstElementChild;
let stickId = null, lookId = null, fireId = null, so = {x:0,y:0}, lp = {x:0,y:0}, fp = {x:0,y:0};
const R = 56;

function setStick(on){
  stick.classList.toggle('on', on);
  if(!on){ inp.moveX = inp.moveZ = 0; knob.style.transform = ''; stickId = null; }
}
touch.addEventListener('pointerdown', function(e){
  e.preventDefault();
  if(S.mode !== 'play') return;
  try{ touch.setPointerCapture(e.pointerId); }catch(_){}
  /* новый палец всегда забирает управление: потерянное касание не должно «залипать» */
  if(e.clientX < window.innerWidth*0.45){
    stickId = e.pointerId; so.x = e.clientX; so.y = e.clientY;
    stick.style.left = so.x + 'px'; stick.style.top = so.y + 'px';
    stick.classList.add('on');
  } else {
    lookId = e.pointerId; lp.x = e.clientX; lp.y = e.clientY;
  }
});
touch.addEventListener('pointermove', function(e){
  if(e.pointerId === stickId){
    let dx = e.clientX - so.x, dy = e.clientY - so.y;
    const l = Math.hypot(dx, dy);
    if(l > R){ dx = dx/l*R; dy = dy/l*R; }
    knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    const nx = dx/R, nz = -dy/R, m = Math.hypot(nx, nz);
    if(m < 0.12){ inp.moveX = inp.moveZ = 0; } else { inp.moveX = nx; inp.moveZ = nz; }
  } else if(e.pointerId === lookId){
    inp.lookX += e.clientX - lp.x; inp.lookY += e.clientY - lp.y;
    lp.x = e.clientX; lp.y = e.clientY;
  }
});
function endTouch(e){
  if(e.pointerId === stickId) setStick(false);
  if(e.pointerId === lookId) lookId = null;
}
window.addEventListener('pointerup', endTouch);
window.addEventListener('pointercancel', endTouch);

const bf = $('btnFire');
bf.addEventListener('pointerdown', function(e){
  e.preventDefault();
  if(S.mode !== 'play') return;
  fireId = e.pointerId; fp.x = e.clientX; fp.y = e.clientY;
  inp.fire = true; bf.classList.add('down');
  try{ bf.setPointerCapture(e.pointerId); }catch(_){}
});
bf.addEventListener('pointermove', function(e){
  if(e.pointerId !== fireId) return;
  inp.lookX += e.clientX - fp.x; inp.lookY += e.clientY - fp.y;
  fp.x = e.clientX; fp.y = e.clientY;
});
function endFire(e){
  if(e.pointerId !== fireId) return;
  fireId = null; inp.fire = false; bf.classList.remove('down');
}
bf.addEventListener('pointerup', endFire);
bf.addEventListener('pointercancel', endFire);
bf.addEventListener('lostpointercapture', endFire);

function press(id, key){
  $(id).addEventListener('pointerdown', function(e){ e.preventDefault(); if(S.mode === 'play') inp[key] = true; });
}
press('btnJump','jump'); press('btnReload','reload'); press('btnNade','nade');
function releaseTouch(){
  setStick(false);
  lookId = null; fireId = null;
  inp.fire = false; inp.lookX = inp.lookY = 0;
  bf.classList.remove('down');
}
/* именно pointerdown: click не срабатывает, пока другой палец держит джойстик */
function tap(id, fn){
  $(id).addEventListener('pointerdown', function(e){ e.preventDefault(); if(S.mode === 'play') fn(); });
}
tap('btnView', function(){ G.nextView(); });
tap('btnZoom', function(){ G.toggleZoom(); });
tap('btnInspect', function(){ G.inspect(); });
tap('btnPause', function(){ G.pause(); });

/* ---------- клавиатура и мышь (для компьютера) ---------- */
const keys = {};
function kbMove(){
  if(stickId !== null) return;
  inp.moveX = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  inp.moveZ = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
}
window.addEventListener('keydown', function(e){
  if(S.mode !== 'play'){ if(e.code === 'Escape' && S.mode === 'pause') G.resume(); return; }
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].indexOf(e.code) >= 0) e.preventDefault();
  if(e.repeat) return;
  keys[e.code] = true;
  if(e.code === 'Space'){ inp.jump = true; e.preventDefault(); }
  else if(e.code === 'KeyR') inp.reload = true;
  else if(e.code === 'KeyG') inp.nade = true;
  else if(e.code === 'KeyV') G.nextView();
  else if(e.code === 'KeyE') G.toggleZoom();
  else if(e.code === 'KeyF') G.inspect();
  else if(/^Digit[123]$/.test(e.code)) G.pickSlot(+e.code.slice(5) - 1);
  else if(e.code === 'Escape' || e.code === 'KeyP') G.pause();
  kbMove();
});
window.addEventListener('keyup', function(e){ keys[e.code] = false; kbMove(); });
window.addEventListener('blur', function(){ Object.keys(keys).forEach(function(k){ keys[k] = false; }); kbMove(); inp.fire = false; inp.jump = inp.reload = inp.nade = false; });
const canvas = $('gl');
canvas.addEventListener('mousedown', function(e){
  if(S.mode !== 'play') return;
  if(e.button === 2){ e.preventDefault(); G.toggleZoom(); return; }
  if(e.button === 0){
    inp.fire = true;
    if(document.pointerLockElement !== canvas && canvas.requestPointerLock){
      try{ const p = canvas.requestPointerLock(); if(p && p.catch) p.catch(function(){}); }catch(_){}
    }
  }
});
window.addEventListener('mouseup', function(e){
  if(e.button === 0 && fireId === null) inp.fire = false;
});
document.addEventListener('pointerlockchange', function(){
  document.body.classList.toggle('pointer-locked', document.pointerLockElement === canvas);
  if(document.pointerLockElement !== canvas) inp.fire = false;
});
window.addEventListener('mousemove', function(e){
  if(S.mode === 'play' && document.pointerLockElement === canvas){
    inp.lookX += e.movementX; inp.lookY += e.movementY;
  }
});

/* вращение модели в меню */
let spinId = null, spinX = 0, spinY = 0;
canvas.addEventListener('pointerdown', function(e){ if(S.mode === 'lobby'){ spinId = e.pointerId; spinX = e.clientX; spinY = e.clientY; } });
canvas.addEventListener('pointermove', function(e){ if(e.pointerId === spinId){ G.lobbySpin(e.clientX - spinX, e.clientY - spinY); spinX = e.clientX; spinY = e.clientY; } });
window.addEventListener('pointerup', function(e){ if(e.pointerId === spinId) spinId = null; });
document.addEventListener('gesturestart', function(e){ e.preventDefault(); });
document.addEventListener('contextmenu', function(e){ e.preventDefault(); });

/* ---------- старт ---------- */
function fail(msg){
  $('lobby').hidden = true; $('hud').hidden = true;
  if(msg) $('failMsg').textContent = msg;
  $('fail').hidden = false;
}
(function boot(){
  if(!window.THREE){ fail(); return; }
  let ok = false;
  try{ ok = G.init(); }catch(err){ ok = false; if(window.console) console.error(err); }
  if(!ok){ fail('Не удалось включить WebGL. Откройте страницу в свежем Chrome или Safari.'); return; }
  go('home');
})();

})(window.G);

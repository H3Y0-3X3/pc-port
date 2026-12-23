'use strict';
/* Оружие, персонажи, скины, сеты, локации, сохранение. */
window.G = window.G || {};
(function(G){

function W(id,slot,name,price,o){ o.id=id; o.slot=slot; o.name=name; o.price=price; return o; }
G.WEAPONS = {
  pistol:  W('pistol','secondary','ПМ-9',0,     {dmg:30, rof:0.26, mag:12, reload:1.0, spread:0.004, pellets:1, range:95,  recoil:0.014, zoom:1.4, stat:[40,45,35]}),
  revolver:W('revolver','secondary','Бизон',250,{dmg:70, rof:0.55, mag:6,  reload:1.6, spread:0.005, pellets:1, range:100, recoil:0.045, zoom:1.5, stat:[70,25,20]}),
  smg:     W('smg','primary','Оса',0,           {dmg:13, rof:0.07, mag:35, reload:1.3, spread:0.03,  pellets:1, range:60,  recoil:0.006, zoom:1.4, stat:[30,100,85]}),
  rifle:   W('rifle','primary','АК-Т',150,      {dmg:22, rof:0.1,  mag:30, reload:1.5, spread:0.015, pellets:1, range:110, recoil:0.009, zoom:1.7, stat:[50,85,75]}),
  shotgun: W('shotgun','primary','Кабан',320,   {dmg:12, rof:0.8,  mag:6,  reload:1.9, spread:0.065, pellets:9, range:30,  recoil:0.05,  zoom:1.3, stat:[95,20,20]}),
  sniper:  W('sniper','primary','Сокол',500,    {dmg:120,rof:1.1,  mag:5,  reload:2.2, spread:0.001, pellets:1, range:140, recoil:0.06,  zoom:3.4, pierce:true, scope:true, stat:[100,12,15]}),
  deagle:  W('deagle','secondary','Ястреб',400,  {dmg:55, rof:0.38, mag:7,   reload:1.4, spread:0.006, pellets:1, range:100, recoil:0.04,  zoom:1.5, stat:[65,35,20], snd:'shotgun'}),
  hornet:  W('hornet','secondary','Шершень',350, {dmg:11, rof:0.065,mag:25,  reload:1.3, spread:0.028, pellets:1, range:55,  recoil:0.006, zoom:1.3, stat:[25,100,60], snd:'rifle'}),
  m4:      W('m4','primary','Гром',400,          {dmg:21, rof:0.085,mag:30,  reload:1.4, spread:0.01,  pellets:1, range:115, recoil:0.007, zoom:1.8, stat:[48,90,75], snd:'rifle'}),
  dmr:     W('dmr','primary','Рысь',450,         {dmg:65, rof:0.32, mag:12,  reload:1.8, spread:0.003, pellets:1, range:130, recoil:0.025, zoom:2.5, scope:true, stat:[75,45,35], snd:'pistol'}),
  auto:    W('auto','primary','Вепрь',550,       {dmg:10, rof:0.32, mag:10,  reload:2.2, spread:0.07,  pellets:8, range:28,  recoil:0.03,  zoom:1.3, stat:[90,50,30], snd:'shotgun'}),
  crossbow:W('crossbow','primary','Арбалет',400, {dmg:180,rof:0.3,  mag:1,   reload:1.1, spread:0.001, pellets:1, range:90,  recoil:0.02,  zoom:2,   pierce:true, stat:[100,25,5], snd:'bow'}),
  lmg:     W('lmg','primary','Молот',700,        {dmg:23, rof:0.09, mag:100, reload:3.2, spread:0.022, pellets:1, range:110, recoil:0.01,  zoom:1.5, heavy:true, stat:[55,85,70], snd:'rifle'}),
  plasma:  W('plasma','primary','Нова',800,      {dmg:34, rof:0.13, mag:40,  reload:1.9, spread:0.008, pellets:1, range:100, recoil:0.008, zoom:1.6, pierce:true, tracer:0x30e8ff, stat:[70,75,55], snd:'plasma'}),
  minigun: W('minigun','primary','Шторм',1200,   {dmg:15, rof:0.045,mag:200, reload:4.0, spread:0.032, pellets:1, range:80,  recoil:0.004, zoom:1.2, heavy:true, stat:[40,100,100], snd:'rifle'}),
  rpg:     W('rpg','primary','Гроза (РПГ)',1400, {dmg:280,rof:0.5,  mag:1,   reload:2.4, spread:0.002, pellets:1, range:90,  recoil:0.09,  zoom:1.6, heavy:true, rocket:true, stat:[100,10,5], snd:'rocket'}),
  knife:   W('knife','knife','Штык-нож',0,       {dmg:65, rof:0.45, melee:true, range:2.7, zoom:1.2, stat:[55,60,0]}),
  kunai:   W('kunai','knife','Кунай',250,        {dmg:58, rof:0.36, melee:true, range:2.6, zoom:1.2, stat:[48,80,0]}),
  bowie:   W('bowie','knife','Боуи',300,         {dmg:78, rof:0.52, melee:true, range:2.8, zoom:1.2, stat:[68,50,0]}),
  stiletto:W('stiletto','knife','Стилет',300,    {dmg:62, rof:0.38, melee:true, range:2.8, zoom:1.2, stat:[52,76,0]}),
  machete: W('machete','knife','Мачете',350,     {dmg:82, rof:0.58, melee:true, range:3.2, zoom:1.2, stat:[72,42,0]}),
  butterfly:W('butterfly','knife','Бабочка',400, {dmg:68, rof:0.4,  melee:true, range:2.7, zoom:1.2, stat:[58,72,0]}),
  tomahawk:W('tomahawk','knife','Томагавк',450,  {dmg:95, rof:0.66, melee:true, range:2.9, zoom:1.2, stat:[85,35,0]}),
  karambit:W('karambit','knife','Керамбит',500,  {dmg:70, rof:0.38, melee:true, range:2.6, zoom:1.2, stat:[60,78,0]})
};
['pistol:pistol','revolver:shotgun','smg:rifle','rifle:rifle','shotgun:shotgun','sniper:sniper'].forEach(function(x){ const p = x.split(':'); G.WEAPONS[p[0]].snd = p[1]; });

/* коллекционные сеты: своя снайперка, насадка на любой пистолет, свой клинок и раскраски */
G.SETS = [
  {id:'samurai', name:'Самурай', price:900,  sniper:'Юми',       muzzle:'Фонарь',   knife:'Катана',        pal:{body:'#8e1b22', acc:'#d9a93a', trim:'#17151a'}},
  {id:'cyber',   name:'Кибер',   price:900,  sniper:'Импульс',   muzzle:'Эмиттер',  knife:'Энергоклинок',  pal:{body:'#2b3446', acc:'#19e3ff', trim:'#10131c', glow:'#19e3ff'}},
  {id:'dragon',  name:'Дракон',  price:1100, sniper:'Змей',      muzzle:'Пасть',    knife:'Клык',          pal:{body:'#1f5a3a', acc:'#ff7a1a', trim:'#14241b', glow:'#c04a00'}},
  {id:'pharaoh', name:'Фараон',  price:1100, sniper:'Скарабей',  muzzle:'Обелиск',  knife:'Хопеш',         pal:{body:'#1d4a8a', acc:'#e8bc3c', trim:'#d8c08a'}},
  {id:'frost',   name:'Стужа',   price:1000, sniper:'Буран',     muzzle:'Иней',     knife:'Ледоруб',       pal:{body:'#dbe9f5', acc:'#5bc8ff', trim:'#40607e', glow:'#1a6a9a'}},
  {id:'pirate',  name:'Пират',    price:1000, sniper:'Кракен',   muzzle:'Пушка',     knife:'Сабля',           pal:{body:'#5a3118', acc:'#d9b040', trim:'#22150c'}},
  {id:'viking',  name:'Викинг',   price:1100, sniper:'Рагнарёк', muzzle:'Волк',      knife:'Секира',          pal:{body:'#6b4a2f', acc:'#7fe0f0', trim:'#8a919c', glow:'#1a7088'}},
  {id:'cosmos',  name:'Космос',   price:1200, sniper:'Комета',   muzzle:'Орбита',    knife:'Звёздный клинок', pal:{body:'#1c2256', acc:'#ff8ad8', trim:'#c8d0ff', glow:'#8a2aa0'}},
  {id:'demon',   name:'Демон',    price:1300, sniper:'Бездна',   muzzle:'Череп',     knife:'Коса',            pal:{body:'#221018', acc:'#ff1f4a', trim:'#5a0c1c', glow:'#a0001c'}},
  {id:'mecha',   name:'Титан',    price:1200, sniper:'Молния',   muzzle:'Поршень',   knife:'Пила',            pal:{body:'#e8a018', acc:'#5dff9a', trim:'#242932', glow:'#148040'}}
];
G.WRAPS = [
  {id:'normal',   name:'Обычный',      price:0},
  {id:'silver',   name:'Серебряный',   price:200, pal:{body:'#b9c3d1', acc:'#f4f8ff', trim:'#636c7c'}},
  {id:'gold',     name:'Золотой',      price:400, pal:{body:'#c99d1f', acc:'#fff0a0', trim:'#6f5108'}},
  {id:'diamond',  name:'Алмазный',     price:700, pal:{body:'#8fdcf5', acc:'#ffffff', trim:'#2f93c4', glow:'#2a7f9f'}},
  {id:'obsidian', name:'Обсидиановый', price:900, pal:{body:'#1a1522', acc:'#8a4bff', trim:'#08060c', glow:'#4a14c0'}}
];
G.SETS.forEach(function(s){
  const sn = Object.assign({}, G.WEAPONS.sniper, {id:'sn_'+s.id, name:s.sniper, set:s.id, price:s.price, mag:6, reload:2.0, rof:1.0});
  const kn = Object.assign({}, G.WEAPONS.knife, {id:'kn_'+s.id, name:s.knife, set:s.id, price:s.price, dmg:90, range:3.0, stat:[75,60,0]});
  G.WEAPONS[sn.id] = sn; G.WEAPONS[kn.id] = kn;
});
G.weaponsOf = function(slot){ return Object.keys(G.WEAPONS).map(function(k){ return G.WEAPONS[k]; }).filter(function(w){ return w.slot === slot; }); };

G.HEROES = [
  {id:'fighter', name:'Боец',      price:0},
  {id:'hazmat',  name:'Химзащита', price:150},
  {id:'cyborg',  name:'Киборг',    price:200},
  {id:'pirate',  name:'Пират',     price:300},
  {id:'shade',   name:'Тень',      price:350},
  {id:'astro',   name:'Космонавт', price:400},
  {id:'viking',  name:'Викинг',    price:450},
  {id:'knight',  name:'Рыцарь',    price:500},
  {id:'frost',   name:'Полярник',  price:550},
  {id:'samurai', name:'Самурай',   price:650},
  {id:'pharaoh', name:'Фараон',    price:750},
  {id:'mech',    name:'Мех',       price:900}
];

G.WSKINS = [
  {id:'std',    name:'Заводской',   price:0,   body:'#353b46', accent:'#8b95a5'},
  {id:'camo',   name:'Тактик',      price:100, body:'#556b3a', accent:'#22261b'},
  {id:'carbon', name:'Карбон',      price:120, body:'#14161a', accent:'#c3202c', shiny:true},
  {id:'sand',   name:'Барханы',     price:150, body:'#c2a066', accent:'#6e5433'},
  {id:'tiger',  name:'Тигр',        price:180, body:'#e8821c', accent:'#161210'},
  {id:'ice',    name:'Ледяной',     price:200, body:'#9fc4e8', accent:'#e9f6ff', glow:'#2a6a9a', shiny:true},
  {id:'toxic',  name:'Токсин',      price:220, body:'#1f2e14', accent:'#9dff00', glow:'#6ab000'},
  {id:'neon',   name:'Плазма',      price:260, body:'#1a1c2e', accent:'#19e3ff', glow:'#19e3ff'},
  {id:'sakura', name:'Сакура',      price:280, body:'#f2c4d4', accent:'#c2185b', shiny:true},
  {id:'lava',   name:'Магма',       price:320, body:'#3a120c', accent:'#ff6a00', glow:'#ff6a00'},
  {id:'galaxy', name:'Галактика',   price:400, body:'#2a1a5e', accent:'#e070ff', glow:'#a030e0', shiny:true},
  {id:'gold',   name:'Королевский', price:600, body:'#c9a227', accent:'#fff1a8', shiny:true}
];

/* скины ножей: paint(u,v) красит клинок (u — от гарды к острию, v — от лезвия к обуху) */
const rgb = function(h){ const n = parseInt(h.slice(1),16); return [(n>>16)/255, (n>>8&255)/255, (n&255)/255]; };
const mix = function(list, t){
  t = Math.max(0, Math.min(0.9999, t))*(list.length-1);
  const i = Math.floor(t), a = rgb(list[i]), b = rgb(list[i+1]), k = t-i;
  return [a[0]+(b[0]-a[0])*k, a[1]+(b[1]-a[1])*k, a[2]+(b[2]-a[2])*k];
};
const noise = function(u,v){ return 0.5 + 0.25*Math.sin(u*17 + Math.sin(v*9)*2.2) + 0.25*Math.sin(v*13 - u*8 + Math.sin(u*23)); };
function K(id,name,price,dots,handle,paint,glow){ return {id:id, name:name, price:price, body:dots[0], accent:dots[1], handle:handle, paint:paint, glow:glow}; }
G.KSKINS = [
  K('std','Сталь',0,['#c9d2de','#8b95a5'],'#2a2f38', function(u,v){ return mix(['#eef3fa','#aab4c2'], v); }),
  K('night','Ночь',150,['#1c1f26','#3a404c'],'#101216', function(u,v){ return mix(['#4a515e','#14161b'], v*1.6); }),
  K('damascus','Дамаск',350,['#d0d4da','#565c66'],'#4a2c18', function(u,v){ return Math.sin(u*46 + Math.sin(v*11 + u*7)*3) > 0 ? rgb('#c8ced6') : rgb('#4c525c'); }),
  K('web','Паутина',400,['#c01028','#14080a'],'#14080a', function(u,v){
    const dx = u-0.3, dy = (v-0.5)*0.45, r = Math.hypot(dx,dy), a = Math.atan2(dy,dx);
    return (Math.abs(Math.sin(a*6)) < 0.2 || Math.abs(Math.sin(r*44)) < 0.22) ? rgb('#120608') : mix(['#e01a34','#8a0a1c'], r*1.4); }),
  K('tiger','Тигр',400,['#ffa01c','#2a1606'],'#1a1008', function(u,v){ return Math.sin(u*38 + v*7 + Math.sin(v*14)) > 0.55 ? rgb('#3a1c06') : mix(['#ffc02a','#f07010'], u); }),
  K('marble','Мрамор',450,['#d0142e','#1446d0'],'#16181e', function(u,v){ return mix(['#d0142e','#ffb300','#1446d0','#141a5a'], noise(u,v)); }),
  K('fade','Градиент',500,['#ffd23a','#8a3cff'],'#c8ced8', function(u,v){ return mix(['#d8dde6','#ffd23a','#ff4d8d','#8a3cff'], u + (v-0.5)*0.25); }),
  K('emerald','Изумруд',600,['#18d070','#043a22'],'#06120c', function(u,v){ return mix(['#032a18','#0a9a50','#4affa0','#067a40'], noise(u*1.3,v)); },'#04301a'),
  K('ruby','Рубин',600,['#ff1848','#4a0410'],'#140406', function(u,v){ return mix(['#3a020c','#c00a30','#ff5070','#800620'], noise(u,v*1.4)); },'#300008'),
  K('sapphire','Сапфир',600,['#2a6aff','#06143a'],'#060a14', function(u,v){ return mix(['#04102e','#1248d0','#58a8ff','#0a2a80'], noise(u*0.9+0.4,v)); },'#001038'),
  K('rainbow','Радуга',650,['#ff3a3a','#30c8ff'],'#e8ecf2', function(u,v){ return mix(['#ff2a2a','#ffa01a','#ffe81a','#2ad850','#20b0ff','#8a40ff'], u + Math.sin(v*5)*0.06); }),
  K('pearl','Чёрный жемчуг',700,['#2a1a4a','#0a5a60'],'#0a0810', function(u,v){ return mix(['#0a0612','#3a1a6a','#0a5a68','#14081e'], noise(u*1.6,v*0.8)); },'#12082a'),
  K('gold','Золото',800,['#ffd040','#8a6008'],'#1a1408', function(u,v){ return mix(['#fff2a8','#d8a418','#8a6008'], v + Math.sin(u*9)*0.12); },'#2a1c00')
];

/* общий список: любой скин ставится на любое оружие, нож и оружие из паков */
function flat(s){
  return {id:s.id, name:s.name, price:s.price, body:s.body, accent:s.accent, glow:s.glow, shiny:s.shiny, handle:'#1b1f26',
    paint:function(u,v){ return v < 0.28 ? rgb(s.accent) : rgb(s.body); }};
}
G.SKINS = G.WSKINS.concat([
  {id:'silver',   name:'Серебро',  price:500, body:'#cfd6e0', accent:'#8a93a3', shiny:true},
  {id:'diamond',  name:'Алмаз',    price:900, body:'#bfefff', accent:'#ffffff', glow:'#2a8ab0', shiny:true},
  {id:'obsidian', name:'Обсидиан', price:900, body:'#17121f', accent:'#a040ff', glow:'#5a10a0', shiny:true}
]).map(flat).concat(G.KSKINS.slice(1).map(function(s){
  const r = Object.assign({}, s, {pattern:true});
  if(s.id === 'tiger'){ r.id = 'ktiger'; r.name = 'Полосы тигра'; }
  if(s.id === 'gold'){ r.id = 'kgold'; r.name = 'Литое золото'; }
  return r;
}));
G.SKINS[0].paint = G.KSKINS[0].paint;
G.SKINS[0].handle = '#2a2f38';

/* неоновый контур оружия */
G.NEONS = [
  {id:'off',    name:'Без неона',  price:0},
  {id:'cyan',   name:'Голубой',    price:200, color:0x21e6ff},
  {id:'purple', name:'Фиолетовый', price:200, color:0xb04bff},
  {id:'pink',   name:'Розовый',    price:200, color:0xff3fb0},
  {id:'green',  name:'Зелёный',    price:200, color:0x3dff7a},
  {id:'red',    name:'Красный',    price:200, color:0xff2b3c},
  {id:'yellow', name:'Жёлтый',     price:200, color:0xffd21f},
  {id:'white',  name:'Белый',      price:300, color:0xcfe6ff},
  {id:'rgb',    name:'Перелив',    price:700, color:0xff2a6a}
];

/* руки: style — особая форма, fx — анимация вокруг предплечья */
function H(id,name,price,sleeve,fore,glove,trim,more){ return Object.assign({id:id, name:name, price:price, sleeve:sleeve, fore:fore, glove:glove, trim:trim}, more || {}); }
G.HANDS = [
  {id:'hero', name:'Как у бойца', price:0},
  H('tactical','Тактические',150,'#2b313b','#1d2128','#101216','#5a6474'),
  H('leather','Кожаные',150,'#3a2415','#6a4226','#4a2c18','#c09050'),
  H('wraps','Бинты',200,'#c98e68','#efe6d0','#d8c8a8','#a02a2a'),
  H('skeleton','Скелет',350,'#d8d0bc','#e8e0cc','#e8e0cc','#2a2a30',{style:'bone'}),
  H('royal','Королевские',400,'#7a1530','#e8bc3c','#f0cc50','#fff1a8',{shiny:true}),
  H('robot','Киберпротез',450,'#232833','#8f9bab','#6a7586','#19e3ff',{style:'robot', glow:'#19c8ee', shiny:true}),
  H('void','Чёрные дыры',900,'#1c1030','#241636','#160c24','#a040ff',{fx:'holes', glow:'#7020c0'}),
  H('fire','Пламя',800,'#2a100a','#3a160c','#1c0a06','#ff7a1a',{fx:'fire', glow:'#c04000'}),
  H('storm','Молнии',800,'#101a30','#1a2848','#0c1428','#6ad8ff',{fx:'bolts', glow:'#2080c0'}),
  H('frosty','Ледяные осколки',800,'#2a4a70','#6aa0d0','#cfe8ff','#ffffff',{fx:'ice', glow:'#2a6a9a'}),
  H('cosmic','Звёздные кольца',1000,'#14143a','#1c1c50','#10102c','#ffd86a',{fx:'stars', glow:'#a07018'})
];

G.MAPS = [
  {id:'bunker', name:'Бункер',   sub:'Ночной двор',      foes:'Мутанты, бегуны, дроны, Вожак',          col:['#1b2a4a','#ffb300']},
  {id:'tomb',   name:'Гробницы', sub:'Пески на закате',  foes:'Мумии, скарабеи, големы, Фараон',        col:['#b8652a','#ffd98a']},
  {id:'arctic', name:'Льды',     sub:'Полярная станция', foes:'Мерзляки, волки, йети, духи',            col:['#3a6a9a','#dff2ff']},
  {id:'inferno',name:'Пекло',    sub:'Храм в вулкане',   foes:'Черти, гончие, огры, нетопыри, Они',     col:['#5a0f12','#ff6a1a']}
];
G.DIFFS = [
  {id:0, name:'Легко',    hp:0.75, dmg:0.6, coin:0.8},
  {id:1, name:'Нормал',   hp:1,    dmg:1,   coin:1},
  {id:2, name:'Хардкор',  hp:1.5,  dmg:1.5, coin:1.6}
];

G.byId = function(list, id){ for(let i=0;i<list.length;i++) if(list[i].id===id) return list[i]; return list[0]; };

/* ---------- сохранение ---------- */
const KEY = 'bunker17.save.v1';
const OLD_COLORS = {desert:120, arctic:180, neon:250, crimson:250, toxic:320, gold:600};
G.defaultSave = function(){
  return {
    coins:500, best:0, bestWave:0, kills:0, map:'bunker', diff:1,
    hero:'fighter', primary:'smg', secondary:'pistol', knife:'knife', attach:'', skins:{}, wraps:{},
    hands:'hero', neon:'off',
    own:{hero:['fighter'], weapon:['pistol','smg','knife'], skin:['std'], hands:['hero'], neon:['off'], set:[], wrap:[]},
    aim:true, sound:true, quality:'mid', sens:5, view:0
  };
};
G.loadSave = function(){
  const s = G.defaultSave();
  try{
    const raw = localStorage.getItem(KEY);
    if(raw){
      const o = JSON.parse(raw);
      for(const k in s){ if(o[k] !== undefined && k !== 'own') s[k] = o[k]; }
      if(o.own){
        for(const k in s.own){
          if(Array.isArray(o.own[k])) o.own[k].forEach(function(id){ if(s.own[k].indexOf(id) < 0) s.own[k].push(id); });
        }
        /* раньше скины оружия и ножей хранились раздельно */
        if(!o.own.skin){
          const ren = {tiger:'ktiger', gold:'kgold'}, knife = o.own.kskin || [];
          const add = function(id){ if(s.own.skin.indexOf(id) < 0) s.own.skin.push(id); };
          (o.own.wskin || []).forEach(add);
          knife.forEach(function(id){ if(id !== 'std') add(ren[id] || id); });
          Object.keys(s.skins).forEach(function(w){
            const id = s.skins[w];
            if(G.WEAPONS[w] && G.WEAPONS[w].melee && ren[id] && knife.indexOf(id) >= 0) s.skins[w] = ren[id];
          });
        }
        if(Array.isArray(o.own.hskin)) o.own.hskin.forEach(function(id){ s.coins += OLD_COLORS[id] || 0; });
      }
      /* перенос старого сохранения с одним оружием */
      if(o.weapon && G.WEAPONS[o.weapon]) s[G.WEAPONS[o.weapon].slot] = o.weapon;
      if(o.wskin && o.wskin !== 'std') Object.keys(G.WEAPONS).forEach(function(w){ s.skins[w] = o.wskin; });
    }
  }catch(e){}
  return s;
};
G.persist = function(){ try{ localStorage.setItem(KEY, JSON.stringify(G.save)); }catch(e){} };
G.resetSave = function(){
  try{ localStorage.removeItem(KEY); }catch(e){}
  G.save = G.defaultSave();
};
G.save = G.loadSave();
G.persist();

G.ownsWeapon = function(id){
  const w = G.WEAPONS[id];
  return w.set ? G.save.own.set.indexOf(w.set) >= 0 : G.save.own.weapon.indexOf(id) >= 0;
};

})(window.G);

#!/usr/bin/env node
// En kısa çözüm arayıcı: bir görevin paletiyle yazılabilen programları blok sayısına göre
// küçükten büyüğe tarar ve bütün dalgaları bütün kristalleriyle geçen en kısa programı bulur.
// Görevin hedef blok sayısı (par) bu sayıdan büyükse üçüncü yıldız "bedava" demektir: çocuk
// önerilenden çok daha az blokla tam yıldız alır. Denetçi (denetle.js) bilinen kestirmeleri
// dener; bu araç hiçbir varsayım yapmadan hepsini sayar.
//
//   npm run enkisa             bütün görevler: hedef, en kısa çözüm, fark
//   npm run enkisa -- 7-4      tek görev, bulunan programla birlikte
//
// Tarama, üst düzeydeki blokları birer birer ekler; aynı duruma (konum, toplanan kristaller,
// enerji, kalkan, kurulu olaylar...) daha az blokla varılmışsa o dal budanır. Büyük paletli
// görevlerde bütün programları saymak mümkün değildir: tarama `limit` program denedikten
// sonra durur ve "en az şu kadar blok gerekir" alt sınırını bildirir.
import { fileURLToPath } from 'node:url';
import { LEVELS } from '../src/content/levels.js';
import { EXTRAS } from '../src/content/extras.js';
import { parseField, simulate } from '../src/engine/world.js';
import { count, CONTAINERS, toPython } from '../src/engine/blocks.js';

const MOVES = ['fwd', 'left', 'right'];
const strip = (p) => JSON.stringify(p, (k, v) => (k === 'id' ? undefined : v));
const walk = (program, fn) => { for (const b of program) { fn(b); for (const k of CONTAINERS[b.type] || []) walk(b[k], fn); } };

/** Görevin örnek çözümünde ve hazır programında geçen sayılar: taranacak değerler bunlardan seçilir. */
function numbersOf(level) {
  const values = new Set(), counts = new Set(), args = new Set();
  for (const p of [level.solution(), level.initial ? level.initial() : []]) walk(p, (b) => {
    if (typeof b.value === 'number') values.add(b.value);
    if (typeof b.count === 'number') counts.add(b.count);
    if (typeof b.arg === 'number') args.add(b.arg);
  });
  return { values: [...values], counts, args: [...args] };
}

/**
 * `size` blokluk bütün tek blok ağaçlarını üretir (kimliksiz; yürütücü kimliğe bakmaz).
 * Olay ve tanım blokları yalnızca en üst düzeyde, "sürekli tekrarla" yalnızca listesinin sonunda durur.
 */
function grammar(level) {
  const tools = new Set(level.tools), nums = numbersOf(level), params = !!level.params;
  const fns = level.functions || [], conds = level.conds || [], events = level.events || [];
  const leaves = [];
  for (const t of [...MOVES, 'shield', 'fire', 'beam']) if (tools.has(t)) leaves.push({ type: t });
  if (tools.has('addEnergy')) for (let v = 1; v <= 9; v++) leaves.push({ type: 'addEnergy', value: v });
  if (tools.has('addCounter')) leaves.push({ type: 'addCounter', value: 1 });
  if (tools.has('call') || level.library) for (const name of fns) {
    if (params) for (let a = 1; a <= 4; a++) leaves.push({ type: 'call', name, arg: a });
    else leaves.push({ type: 'call', name });
  }
  // Üst düzeyde bir kez çalışan ayarlar: her değer denenir.
  const settings = [];
  if (tools.has('setEnergy')) for (let v = 1; v <= 9; v++) settings.push({ type: 'setEnergy', value: v });
  if (tools.has('setCounter')) for (let v = 0; v <= 3; v++) settings.push({ type: 'setCounter', value: v });
  const repeats = tools.has('repeat') ? [2, 3, 4, 5, 6, 7, 8, 9] : [];

  // Küçük boylar bellekte tutulur; büyük boylar saklanmadan, üretildikçe gezilir (sayıları milyonları bulur).
  const KEEP = 150000, stmtMemo = new Map(), listMemo = new Map();
  const same = (a, b) => strip(a) === strip(b);
  const cached = (memo, key, walkAll) => (fn) => {
    const hit = memo.get(key);
    if (hit) { for (const x of hit) fn(x); return; }
    if (hit === null) { walkAll(fn); return; }
    let keep = [];
    walkAll((x) => { if (keep && keep.push(x) > KEEP) keep = null; });
    memo.set(key, keep);
    if (keep) for (const x of keep) fn(x); else walkAll(fn);
  };
  /** `size` blokluk tek blok. `inFn`: sayı alan bir tanımın içinde (n kez tekrarla yazılabilir). */
  const stmts = (size, inFn) => cached(stmtMemo, `${size}|${inFn}`, (fn) => {
    if (size === 1) { for (const l of leaves) fn(l); return; }
    lists(size - 1, inFn)((body) => {
      for (const c of repeats) fn({ type: 'repeat', count: c, body });
      if (inFn && params && tools.has('repeat')) fn({ type: 'repeat', count: 'n', body });
      if (tools.has('forever')) fn({ type: 'forever', body });
      if (tools.has('until')) for (const cond of conds) fn({ type: 'until', cond, body });
    });
    if (tools.has('ifelse')) for (let a = 0; a <= size - 1; a++) {
      const thens = a ? lists(a, inFn) : (f) => f([]), elses = size - 1 - a ? lists(size - 1 - a, inFn) : (f) => f([]);
      // İki dalı aynı olan "eğer" bir karar değildir.
      thens((t) => elses((e) => { if (!same(t, e)) for (const cond of conds) fn({ type: 'ifelse', cond, then: t, else: e }); }));
    }
  });
  /** Toplamı `size` blok eden blok listeleri. Hiç bitmeyen döngünün ardına blok konmaz. */
  const lists = (size, inFn) => cached(listMemo, `${size}|${inFn}`, (fn) => {
    for (let first = 1; first <= size; first++) stmts(first, inFn)((s) => {
      if (first === size) fn([s]);
      else if (s.type !== 'forever') lists(size - first, inFn)((rest) => fn([s, ...rest]));
    });
  });
  /** En üst düzeye konabilen `size` blokluk bloklar: sıradan bloklar, ayarlar, olaylar, tanımlar. */
  const top = (size) => (fn) => {
    stmts(size, false)(fn);
    if (size === 1) for (const x of settings) fn(x);
    if (size < 2) return;
    if (tools.has('on')) for (const event of events) lists(size - 1, false)((body) => fn({ type: 'on', event, body }));
    if (tools.has('define')) for (const name of fns) lists(size - 1, params)((body) => fn({ type: 'define', name, ...(params ? { param: true } : {}), body }));
  };
  return { top };
}

/**
 * Programın bir dalgadaki sonucu: 'W' tam kazanç, 'X' çıkmaz (çarptı, kristal kaçırdı, takıldı), yoksa
 * "buradan devam eden program için önemli olan her şey"in imzası.
 */
function probe(field, program, library) {
  // Yerinde sayan programlar erken kesilir: gerçek bir çözüm iki uçuş adımı arasında bu kadar dönmez.
  const r = simulate(field, program, { library, maxIdle: 80, maxOps: 5000 });
  if (r.outcome === 'win') return r.collected === r.total ? 'W' : 'X';
  if (r.outcome !== 'fail' || r.reason !== 'ended') return 'X';
  const got = [], hit = [];
  for (const e of r.events) {
    if (e.t === 'move' && e.collect) got.push(`${e.to.lane},${e.to.y}`);
    if (e.t === 'fire' && e.hit) hit.push(`${e.hit.lane},${e.hit.y}`);
    if (e.t === 'beam') for (const h of e.hits) hit.push(`${h.lane},${h.y}`);
  }
  return `${r.ship.lane},${r.ship.y}|${r.energy}|${r.shielded}|${r.counter}|${r.battery}|${got.sort()}|${hit.sort()}`;
}

/**
 * Görevi bütün kristalleriyle geçen en kısa programı arar.
 * @param o.max      en çok kaç blokluk programlara bakılsın (varsayılan: hedefin bir eksiği)
 * @param o.limit    en çok kaç program denensin
 * @param o.library  kitaplık: { ad: gövde } (tanımlanmadan çağrılabilen manevralar)
 * @returns {{ blocks: number|null, program: object[]|null, floor: number, exact: boolean, tried: number }}
 *   `blocks`: bulunan en kısa tam yıldızlı program (`max` bloğa kadar; yoksa null).
 *   `floor`: bu sayıdan az blokla çözüm olmadığı kesin (o boya kadar bütün programlar denendi).
 *   `exact`: tarama `max` bloğa kadar eksiksiz bitti. Değilse `floor` ile `max` arası taranmamıştır.
 */
export function enKisa(level, { max = level.par - 1, limit = 3e6, library = null } = {}) {
  const fields = level.waves.map(parseField), g = grammar(level);
  // sınır[c]: c blokla varılan, birbirinden farklı durumlar
  const frontier = Array.from({ length: max + 1 }, () => []), seen = new Map();
  frontier[0].push({ program: [], handlers: '[]' }); seen.set('', 0);
  let tried = 0;
  const CUT = {};
  // Toplam blok sayısı küçükten büyüğe: `total` blokluk her program, daha kısa bir önek + tek bloktur.
  for (let total = 1; total <= max; total++) {
    let found = null;
    for (let c = 0; c < total && !found; c++) {
      const s = total - c;
      for (const { program: prefix, handlers } of frontier[c]) {
        try { g.top(s)((stmt) => {
          if (found) return;
          if (++tried > limit) throw CUT;
          const program = [...prefix, stmt];
          const states = fields.map((f) => probe(f, program, library));
          if (states.includes('X')) return;
          if (states.every((x) => x === 'W')) { found = program; return; }
          const kept = stmt.type === 'on' || stmt.type === 'define' ? strip(program.filter((b) => b.type === 'on' || b.type === 'define')) : handlers;
          const key = `${states.join('/')}#${kept}`;
          if (seen.has(key)) return;
          seen.set(key, total);
          frontier[total].push({ program, handlers: kept });
        }); } catch (e) {
          if (e !== CUT) throw e;
          return { blocks: null, program: null, floor: total, exact: false, tried };
        }
        if (found) break;
      }
    }
    if (found) return { blocks: total, program: found, floor: total, exact: true, tried };
  }
  return { blocks: null, program: null, floor: max + 1, exact: true, tried };
}

/**
 * Örnek çözümü budayarak kısaltmayı dener: bir bloğu silmek, bir kabı açıp içini yerine koymak,
 * manevra çağrılarını gövdeleriyle değiştirmek. Tam yıldızı koruyan her adım sürdürülür.
 * Eksiksiz tarama büyük görevlerde derine inemez; bu, oralarda bir üst sınır verir.
 */
export function buda(level, { library = null, limit = 20000 } = {}) {
  const fields = level.waves.map(parseField);
  const full = (p) => fields.every((f) => probe(f, p, library) === 'W');
  const size = (p) => count(p);
  const edits = (program) => {
    const out = [];
    const at = (list, path) => list.forEach((b, i) => {
      const put = (repl) => { const copy = JSON.parse(JSON.stringify(program)); let l = copy; for (const [j, k] of path) l = l[j][k]; l.splice(i, 1, ...repl); out.push(copy); };
      put([]);
      for (const k of CONTAINERS[b.type] || []) { if (b[k].length) put(b[k]); at(b[k], [...path, [i, k]]); }
    });
    at(program, []);
    const copyOf = (x) => JSON.parse(JSON.stringify(x)), setup = (b) => ['on', 'define', 'setEnergy', 'setCounter'].includes(b.type);
    const last = program[program.length - 1], cruising = last && last.type === 'forever' && last.body.length === 1 && last.body[0].type === 'fwd';
    const head = program.filter(setup), flight = program.filter((b) => !setup(b));
    // "…, T, sürekli tekrarla: G" yerine "sürekli tekrarla: …, T": öndeki döngü de G'yi çalıştırıyorsa son döngü gereksizdir.
    if (last && last.type === 'forever' && !cruising && flight.length > 1) out.push(copyOf([...head, { type: 'forever', body: flight.slice(0, -1) }]));
    if (cruising && flight.length > 1) {
      // "…, sürekli düz uç" yerine uçuşun tamamını "sürekli tekrarla"ya almak: sondaki "olana kadar" kendiliğinden düz uçar.
      out.push(copyOf([...head, { type: 'forever', body: flight.slice(0, -1) }]));
      // "olana kadar K: G; X; sürekli düz uç" yerine "sürekli tekrarla: eğer K ise X, değilse G".
      const [u, x] = flight;
      if (flight.length === 3 && u.type === 'until' && MOVES.includes(x.type)) out.push(copyOf([...head, { type: 'forever', body: [{ type: 'ifelse', cond: u.cond, then: [x], else: u.body }] }]));
    }
    // İki dalı da aynı blokla biten "eğer": ortak bloğu eğerin altına almak.
    const hoist = (list) => list.flatMap((b) => {
      const c = { ...b }; for (const k of CONTAINERS[b.type] || []) c[k] = hoist(b[k]);
      if (b.type !== 'ifelse' || !b.then.length || !b.else.length) return [c];
      const t = c.then[c.then.length - 1], e = c.else[c.else.length - 1];
      return strip([t]) === strip([e]) ? [{ ...c, then: c.then.slice(0, -1), else: c.else.slice(0, -1) }, t] : [c];
    });
    out.push(copyOf(hoist(program)));
    // Tanımı kaldır, çağrıların yerine gövdeyi koy.
    for (const d of program.filter((b) => b.type === 'define' && !b.param)) {
      const swap = (list) => list.filter((b) => b !== d).flatMap((b) => {
        if (b.type === 'call' && b.name === d.name) return JSON.parse(JSON.stringify(d.body));
        const c = { ...b }; for (const k of CONTAINERS[b.type] || []) c[k] = swap(b[k]); return [c];
      });
      out.push(swap(program));
    }
    return out;
  };
  let best = level.solution(), queue = [best], seen = new Set([strip(best)]), tried = 0;
  while (queue.length && tried < limit) {
    const p = queue.shift();
    for (const q of edits(p)) {
      const key = strip(q);
      if (seen.has(key) || size(q) > level.maxBlocks) continue;
      seen.add(key); tried++;
      if (!full(q)) continue;
      queue.push(q);
      if (size(q) < size(best)) best = q;
    }
  }
  return { blocks: size(best), program: best };
}

/** Kitaplıklı görevlerde çocuğun kitaplığında olabilecek manevralar: örnek çözümdeki tanımlar. */
export function libraryOf(level) {
  if (!level.library) return null;
  const lib = {};
  for (const b of level.solution()) if (b.type === 'define' && !b.param) lib[b.name] = b.body;
  return Object.keys(lib).length ? lib : null;
}

/**
 * Bilerek bırakılan kısa çözümler: görev → [en kısa tam yıldızlı program kaç blok, neden].
 * Buraya yazılmayan her görevde hedef (par) en kısa çözümdür; daha kısası bulunursa testler kırılır.
 * Hepsi "usta işi" yazımlardır: görevin kavramını kullanır ve yalnızca bir blok kazandırır.
 */
const SAR = 'uçuşun tamamı "sürekli tekrarla"ya alınınca sondaki "sürekli düz uç" gerekmez (Halka Zinciri\'nin fikri)';
const SAR2 = 'iki durak da "sürekli tekrarla"ya alınınca sondaki "sürekli güvenli uç" gerekmez; fonksiyon yine iki yerden çağrılır';
export const KISA = {
  '4-1': [4, SAR], '4-2': [4, SAR], '4-5': [7, SAR], '4-5-b': [7, SAR], '4-6': [8, SAR], '4-8': [8, SAR], '5-8': [10, SAR], '8-1': [10, SAR], '8-4': [8, SAR],
  '4-3': [6, '"olana kadar" yerine "sürekli tekrarla" içinde "işarete vardım mı?" diye sormak bir blok kısa'],
  '7-5': [13, SAR2], '7-8': [15, SAR2], '8-g': [18, SAR2],
};

/** Bir görevin dökümü: hedef, eksiksiz taramanın sonucu, budamanın üst sınırı, kitaplıkla en kısa. */
export function olc(level, { limit = 3e6 } = {}) {
  const r = enKisa(level, { limit }), lib = libraryOf(level);
  const cut = r.blocks ? null : buda(level);
  const best = r.blocks ? r : cut.blocks < level.par ? cut : null;
  return { par: level.par, best, floor: r.floor, exact: r.exact, tried: r.tried, withLib: lib ? buda(level, { library: lib }) : null, lib };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const only = process.argv[2];
  const levels = [...LEVELS, ...EXTRAS].filter((l) => !l.tahmin && (!only || l.id === only));
  let fresh = 0, known = 0;
  for (const level of levels) {
    const t0 = Date.now(), m = olc(level, { limit: Number(process.env.LIMIT) || (only ? 2e7 : 1e6) });
    const proof = m.exact ? 'kesin' : `${m.floor} bloktan azı yok, üstü budamayla`;
    const allowed = KISA[level.id], accepted = m.best && allowed && m.best.blocks >= allowed[0];
    if (m.best) { if (accepted) known++; else fresh++; }
    const verdict = m.best ? `${accepted ? 'kabul' : 'KISA ÇÖZÜM'} ${m.best.blocks} blok (hedef ${m.par}, fark ${m.par - m.best.blocks}; ${proof})` : `hedef en kısa çözüm (${proof})`;
    if (!only && !m.best && m.exact) continue;   // toplu dökümde yalnızca bulgular ve kanıtlanamayanlar
    console.log(`${level.id.padEnd(6)} ${String(m.par).padStart(2)}  ${verdict}${m.withLib && m.withLib.blocks < m.par ? `  | kitaplıkla ${m.withLib.blocks}` : ''}${accepted && !only ? `  (${allowed[1]})` : ''}  [${m.tried} program, ${Date.now() - t0} ms]`);
    if (m.best && (only || !accepted)) console.log(toPython(m.best.program).split('\n').map((l) => `         ${l}`).join('\n'));
  }
  console.log(`\n${levels.length} görev tarandı: ${fresh} görevde hedeften kısa yeni çözüm, ${known} kabul edilmiş kısa çözüm.`);
  process.exit(fresh ? 1 : 0);
}

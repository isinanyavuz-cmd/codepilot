// Sektör 4–8: her görevde yeni kavramı kullanan, oynanarak doğrulanan rotalar.
import { F, L, R, rep, forever, ifelse, until, on, shield, setEnergy, addEnergy, define, call, count, CONTAINERS } from '../engine/blocks.js';
import { rng } from '../engine/rng.js';

export const MOVES = ['fwd', 'left', 'right'];
export const LOOPS = [...MOVES, 'repeat', 'forever', 'ifelse', 'until'];
export const EVENT_TOOLS = [...LOOPS, 'on', 'shield'];
export const ENERGY_TOOLS = [...EVENT_TOOLS, 'setEnergy', 'addEnergy'];
export const ALL_TOOLS = [...ENERGY_TOOLS, 'define', 'call'];
export const SENSORS = ['ahead', 'rightFree', 'leftFree'];
export const cruise = () => forever(F());
export const steer = () => ifelse('ahead', [ifelse('rightFree', [R()], [L()])], [F()]);
const steerAnd = () => ifelse('aheadAndRightFree', [R()], [F()]);
// İki ayrı sebep, tek hareket: mor halkada da meteor görünce de sağa kaç.
const steerOr = () => ifelse('atBeaconOrAhead', [R()], [F()]);

// Yolun her harfi bir uçuş adımıdır; son adım çıkış çizgisini geçer.
// Büyük harfli kaçışın (L, R) önüne meteor konur; böylece sensör gözle görünen engeli okur.
// Kaçılmayan yan da kapatılır: tek yöne kaçan program geçemez, iki yana da bakan geçer.
// Küçük harf (l, r) meteorsuz dönüştür: sensörlerin göremediği, mor halkanın haber verdiği dönüş.
// `canyon` (tohum) verilirse rotanın en az iki şerit uzağındaki boş karelere rastgele kaya serpilir.
// O kareleri hiçbir sensör (ön, sağ, sol) görmez: kayalar çözümü değiştirmez, alanı bir asteroit
// kanyonuna çevirir ve koridoru gözle belli eder. `fill` serpme sıklığıdır.
// `guarded`: korsanlar geçit tutar. Korsanın durduğu sırada öteki bütün şeritler kayadır; korsanın
// yanından dolaşılamaz, o sıradan ancak kalkanla geçilir.
export function route(path, { start = 2, lanes = 5, beacons = [], pirates = [], energy = [], crystals = [], extra = [], canyon = null, fill = 0.36, guarded = false } = {}) {
  const board = Array.from({ length: path.length }, () => Array(lanes).fill('.'));
  const positions = [start];
  for (let y = 1; y < path.length; y++) {
    const step = path[y - 1], delta = { F: 0, L: -1, R: 1 }[step.toUpperCase()], before = positions[y - 1], lane = before + delta;
    if (lane < 0 || lane >= lanes) throw new Error(`Rota şerit dışına çıkıyor: ${path}`);
    positions.push(lane);
    if (!delta || step !== step.toUpperCase()) continue;
    board[y][before] = 'M';
    const other = before - delta;
    if (other >= 0 && other < lanes) board[y][other] = 'M';
  }
  for (const [lane, y] of extra) {
    if (positions[y] === lane) throw new Error('Meteor rotanın üstünde');
    board[y][lane] = 'M';
  }
  if (guarded) for (const y of pirates) for (let lane = 0; lane < lanes; lane++) if (lane !== positions[y]) board[y][lane] = 'M';
  if (canyon !== null) {
    const next = rng(canyon);
    for (let y = 1; y < path.length; y++) for (let lane = 0; lane < lanes; lane++) {
      if (Math.abs(lane - positions[y - 1]) >= 2 && board[y][lane] === '.' && next() < fill) board[y][lane] = 'M';
    }
  }
  for (const [symbol, steps] of [['B', beacons], ['P', pirates], ['E', energy], ['K', crystals]]) {
    for (const y of steps) {
      if (y < 1 || y >= path.length || board[y][positions[y]] !== '.') throw new Error(`Nesneler çakışıyor: ${path}, ${y}`);
      board[y][positions[y]] = symbol;
    }
  }
  board[0][start] = 'S';
  return board.reverse().map((r) => r.join(''));
}

const beaconWaves = (stops = [2, 4, 6], rows = 10, canyon = 41) => stops.map((n, i) => route('F'.repeat(n) + 'R' + 'F'.repeat(rows - n - 1), {
  beacons: [n], crystals: [n + 1], extra: Array.from({ length: n }, (_, k) => [3, k + 1]), canyon: canyon + i * 97, fill: 0.3,
}));
/** Her yol bir dalgadır; nesneler bütün dalgalarda aynı adımlarda durur, kanyon süsü dalgadan dalgaya değişir. */
const waves = (paths, options = {}) => paths.map((p, i) => route(p, { ...options, ...(options.canyon == null ? {} : { canyon: options.canyon + i * 97 }) }));
// Zikzak sayısı dalgadan dalgaya değişir. Halkadan sonra sağ şerit kapalıdır: zikzağı sürdüren çarpar.
const zigzagWaves = (counts = [2, 3, 4], rows = 10) => counts.map((n) => route('RL'.repeat(n) + 'F'.repeat(rows - 2 * n), {
  beacons: [2 * n], crystals: [2, 2 * n + 1], extra: [[3, 2 * n + 1]],
}));
// İki durak: ilk halkada `dir` yönüne, ikincisinde geri dönülür. Halkaların sırası dalgadan dalgaya değişir:
// adım sayan ya da rotayı ezberleyen program öteki dalgalarda çarpar. İlk halkadan önce yan şerit,
// iki halka arasında orta şerit, ikinci halkadan sonra yan şerit kapalıdır: erken de geç de dönülemez.
export const stopWaves = (dir, stops = [[3, 6], [2, 6], [4, 7]], { rows = 10, start = 2, canyon = 45 } = {}) => stops.map(([a, b], i) => {
  const [out, back] = dir > 0 ? ['r', 'l'] : ['l', 'r'], side = start + dir;
  const range = (from, to, lane) => Array.from({ length: to - from + 1 }, (_, k) => [lane, from + k]);
  return route('F'.repeat(a) + out + 'F'.repeat(b - a - 1) + back + 'F'.repeat(rows - b - 1), {
    start, beacons: [a, b], crystals: [a + 1, b + 1], extra: [...range(1, a, side), ...range(a + 1, b, start), [side, b + 1]], canyon: canyon + i * 97, fill: 0.3,
  });
});
// Sayılı geçit: yolun `n`. adımında meteorsuz bir dönüş (küçük harf) vardır ve kristal dönüşün ucundadır.
// Dönüşü sensörler göremez: program önce n kez güvenli uçuşu çağırır, döner, sonra sürekli çağırır. Aynı
// karar ağacı iki ayrı döngüde gerektiği için onu bir fonksiyona koymak, iki kez yazmaktan kısadır.
// "n adım uç, dön" desenini baştan sona tekrarlayan program ikinci dönüşte kayaya (ya da duvara) çarpar:
// o dönüşün ucuna bir kaya konur.
export const gateWaves = (paths, n, options = {}) => paths.map((p, i) => {
  if (p[n] !== 'r' && p[n] !== 'l') throw new Error(`Geçit dönüşü ${n}. adımda olmalı: ${p}`);
  const delta = p[n] === 'r' ? 1 : -1, lanes = options.lanes || 5, pos = [options.start ?? 2];
  for (const step of p) pos.push(pos[pos.length - 1] + { F: 0, L: -1, R: 1 }[step.toUpperCase()]);
  const y = 2 * n + 1, trap = pos[y] + delta, extra = [...(options.extra || [])];
  if (y + 1 < p.length && trap >= 0 && trap < lanes) {
    if (pos[y + 1] === trap) throw new Error(`Tekrarlanan dönüş rotanın üstüne düşüyor: ${p}`);
    extra.push([trap, y + 1]);
  }
  return route(p, { ...options, extra, crystals: [...new Set([...(options.crystals || []), n + 1])].sort((a, b) => a - b), ...(options.canyon == null ? {} : { canyon: options.canyon + i * 97 }) });
});

/**
 * Görev tanımını tamamlar: hedef blok sayısı örnek çözümden, palet çözümde ve hazır programda
 * geçen bloklardan çıkar. `rev`, görev baştan tasarlandığında artırılır; eski tasarım için
 * kaydedilmiş program yeniden açılmaz (bkz. levels.js, saveKey).
 */
export function mission(options) {
  const solution = options.solution(), par = count(solution), types = new Set(MOVES);
  const visit = (list) => { for (const b of list) { types.add(b.type); for (const key of CONTAINERS[b.type] || []) visit(b[key]); } };
  visit(solution);
  if (options.initial) visit(options.initial());
  // Yeni kavramlar kendi görevinde açılır; gereksiz bloklar paleti doldurmaz.
  const tools = (options.tools || LOOPS).filter((t) => types.has(t));
  return { conds: [], events: [], functions: [], maxBlocks: par + 2, par, ...options, tools };
}

export const ADVANCED_SECTORS = [
  {
    id: 4, name: 'Karanlık Bulutsu', concept: '…olana kadar · ve / veya', hue: 265,
    intro: {
      title: 'Kaç adım değil, ne zamana kadar?',
      text: 'Mor halkaya varınca döngüyü bitir. VE iki koşulun birlikte, VEYA en az birinin doğru olmasını ister. Koşulun üstüne dokunarak değiştirebilirsin.',
      demo: () => [until('atBeacon', F()), R()],
    },
  },
  {
    id: 5, name: 'Korsan Bölgesi', concept: 'Olaylar', hue: 0,
    intro: {
      title: 'Bir olay olunca harekete geç',
      text: 'Olay bloklarını uçuş döngüsünden önce yerleştir. Kırmızı korsan gemisi görünce kalkan aç! Kalkan bir saldırıyı durdurur; sonraki korsanda yeniden açılır.',
      demo: () => [on('pirate', shield()), cruise()],
    },
  },
  {
    id: 6, name: 'Enerji Krizi', concept: 'Değişkenler', hue: 150,
    intro: {
      title: 'Enerjinin değeri değişir',
      text: 'Enerji bir sayı tutan değişkendir. Her uçuş adımı 1 enerji harcar. Başlangıç değerini ayarla; yeşil şarj istasyonlarında enerji ekle. Depo en çok 9 enerji alır. Sayılara dokunarak değerleri değiştir.',
      demo: () => [setEnergy(3), rep(3, F()), addEnergy(3)],
    },
  },
  {
    id: 7, name: 'Manevra Okulu', concept: 'Fonksiyonlar', hue: 50,
    intro: {
      title: 'Bir kez tanımla, tekrar çağır',
      text: 'Bir hareket grubuna ad ver: bu senin fonksiyonun. Tanım tek başına uçmaz; aynı adlı çağır bloğu içindeki komutları çalıştırır. Adına dokunarak manevrayı seç.',
      demo: () => [define('zigzag', R(), L()), rep(4, call('zigzag'))],
    },
  },
  {
    id: 8, name: 'Ana Gemi', concept: 'Büyük final', hue: 300,
    intro: {
      title: 'Kendi otopilotunu tamamla',
      text: 'Ana gemiye giden rotada bütün bilgilerini birleştir: sensörler yolu seçsin, olaylar kalkanı ve şarjı yönetsin, fonksiyonlar manevraları taşısın.',
      demo: () => [define('protect', shield()), on('pirate', call('protect')), cruise()],
    },
  },
];

const beaconSolution = () => [until('atBeacon', F()), R(), cruise()];
const andSolution = () => [until('atBeacon', steerAnd()), cruise()];
const orSolution = () => [forever(steerOr())];
// Şarj kararı eğerin içinde, uçuş dışında: şarj etse de etmese de gemi her turda bir adım ilerler.
const energyLoop = (start = 3, add = start) => [setEnergy(start), forever(ifelse('atEnergy', [addEnergy(add)], []), F())];
const zigzag = () => define('zigzag', R(), L());
const calls = (name, n) => Array.from({ length: n }, () => call(name));
const safeFn = (compound = false) => define('safe', compound ? steerCompound() : steer());
// Sayılı geçit programı: n kez güvenli uçuş, sensörlerin göremediği dönüş, sonra sürekli güvenli uçuş.
const gateFlight = (n, turn) => [rep(n, call('safe')), turn(), forever(call('safe'))];
// İki duraklı uçuş: ilk halkaya kadar güvenli uçuş, sağa; ikinci halkaya kadar güvenli uçuş, sola; sonra sürekli.
export const stopFlight = () => [until('atBeacon', call('safe')), R(), until('atBeacon', call('safe')), L(), forever(call('safe'))];
/** İki duraklı dalgalar: `a`. adımda sağa, `b`. adımda sola meteorsuz dönüş; halkalar oradadır, kristaller dönüşlerin ucunda. */
export const twoStopWaves = (paths, a, b, options = {}) => waves(paths, { ...options, beacons: [a, b], crystals: [...new Set([...(options.crystals || []), a + 1, b + 1])].sort((x, y) => x - y) });
// Bileşik koşullu karar: meteor VE sağ boşsa sağa; kalan durumda meteor varsa sola; yoksa düz.
const steerCompound = () => ifelse('aheadAndRightFree', [R()], [ifelse('ahead', [L()], [F()])]);
const finalSolution = (initialEnergy = 3, compound = false) => [
  safeFn(compound), on('pirate', shield()), on('energy', addEnergy(3)), setEnergy(initialEnergy),
  ...gateFlight(4, L),
];
// Büyük finalin ve hata avının nesneleri: üç adımda bir şarj, aralarında korsanlar.
const FINAL_ITEMS = { energy: [3, 6, 9], pirates: [2, 8] };

export const ADVANCED_LEVELS = [
  // ───────────── 4 · Olana kadar, VE / VEYA ─────────────
  mission({
    kind: 'tanis', title: 'Mor İşaret',
    brief: 'Halkada döngü durur. Sonra **sağa kaç**, çıkışa kadar **düz uç**. Eksik döngüyü ekle.',
    waves: beaconWaves([3], 7), conds: ['atBeacon'],
    initial: () => [until('atBeacon', F()), R()], solution: beaconSolution,
    hint: 'İşaret döngüyü bitirir; uçuşu bitirmez. Sağa kaçıştan sonra sürekli düz uç.',
  }),
  mission({
    kind: 'dene', title: 'İşaret Yer Değiştiriyor',
    brief: 'Halka her dalgada başka sırada. **İşarete varana kadar** uç; içine düz uç koy.',
    waves: beaconWaves(), conds: ['atBeacon'],
    initial: () => [until('atBeacon'), R(), cruise()], solution: beaconSolution,
    hint: 'Olana kadar bloğunun içine düz uç koy. Üç farklı işarette de durmalı.',
  }),
  mission({
    kind: 'dene', title: 'İki Koşul Birlikte', rev: 2,
    brief: 'Halkaya kadar: meteor **VE** sağ boşsa sağa kaç, değilse düz uç. Eksik kaçışı ekle.',
    // Halkada önü de sağı da kapalıdır: VE koşulu orada "hayır" der. Halkayı beklemeyen (sürekli tekrarlayan) program çarpar.
    waves: waves(['FRFFRFLFF', 'RFFRFFLFF', 'FRRFFFLFF'], { beacons: [6], crystals: [2, 5, 7], canyon: 43, fill: 0.3 }), conds: ['atBeacon', 'aheadAndRightFree'],
    initial: () => [until('atBeacon', ifelse('aheadAndRightFree', [], [F()])), L(), cruise()],
    solution: () => [until('atBeacon', steerAnd()), L(), cruise()],
    hint: 'VE koşulunda ikisi de doğru olmalı. Üst dala sağa kaç koy.',
  }),
  mission({
    kind: 'pekistir', title: 'İkisinden Biri Yeter', rev: 2,
    brief: 'Halkadasan **VEYA** önünde meteor varsa sağa kaç. Biri yeter; yoksa düz uç.',
    waves: [route('FFrFRFFFF', { start: 1, beacons: [2], crystals: [3, 6], canyon: 44, fill: 0.3 })], conds: ['atBeaconOrAhead'], solution: orSolution,
    hint: 'Sürekli tekrarla içine eğer / değilse koy; koşulu VEYA sensörü olsun. Üst dala sağa kaç, alt dala düz uç.',
  }),
  mission({
    kind: 'pekistir', title: 'İki Durak', rev: 2,
    brief: 'İlk halkaya kadar düz uç, sağa kaç. İkinciye kadar düz uç, sola kaç, çıkışa devam et.',
    waves: stopWaves(1), conds: ['atBeacon'],
    solution: () => [until('atBeacon', F()), R(), until('atBeacon', F()), L(), cruise()],
    hint: 'İlk halkadan bir kaçışla ayrıldıktan sonra ikinci olana kadar döngüsü başlayabilir.',
  }),
  mission({
    kind: 'pekistir', title: 'Bulutsuda Sensörler', rev: 2,
    brief: 'Halkaya kadar sağ doluysa sola kaç. Halkada **sağa kaç** (kristal orada), sonra düz uç.',
    // Halkadaki dönüşün önünde meteor yoktur: sensörle uçan program düz geçer ve kristali kaçırır.
    waves: waves(['RLFFLRFrFF', 'LFRRFLFrFF', 'FLLFRRFrFF'], { beacons: [7], crystals: [3, 6, 8], canyon: 46 }), conds: ['atBeacon', ...SENSORS],
    solution: () => [until('atBeacon', steer()), R(), cruise()],
    hint: 'Olana kadar döngüsünün içine iki sensörlü karar ağacını koy. Döngüden sonra bir sağa kaç, ardından sürekli düz uç.',
  }),
  mission({
    kind: 'hata', title: 'VE mi VEYA mı?', rev: 2,
    brief: 'Meteor görünce kaçmıyor; ikisinin birden olmasını bekliyor. Koşul **VE** mi, **VEYA** mı?',
    waves: [route('FFRFFrRFF', { start: 1, beacons: [5], crystals: [4, 7], canyon: 47, fill: 0.3 })], conds: ['atBeaconAndAhead', 'atBeaconOrAhead'],
    initial: () => [forever(ifelse('atBeaconAndAhead', [R()], [F()]))], solution: orSolution,
    hint: 'Mor halkada da kaçmalı, meteor görünce de. Birinin doğru olması yetmeli: VEYA sensörünü seç.',
  }),
  mission({
    kind: 'final', title: 'Bulutsu Finali', rev: 2,
    brief: 'İşarete kadar meteor **VE** sağ boşsa sağa, başka meteor varsa sola. Halkada **sola kaç**.',
    waves: waves(['RFLLFRFRFlFF', 'LFRFRFRFLlFF', 'FRLFLRRLFlFF'], { beacons: [9], crystals: [3, 6, 10], canyon: 48 }), conds: ['atBeacon', 'aheadAndRightFree', 'ahead'],
    solution: () => [until('atBeacon', steerCompound()), L(), cruise()],
    hint: 'VE koşulunun değilse dalına ikinci bir eğer koy: önünde meteor var mı? Döngü bitince bir sola kaç, sonra sürekli düz uç.',
  }),

  // ───────────── 5 · Olaylar ─────────────
  mission({
    kind: 'tanis', title: 'Korsan Alarmı', tools: EVENT_TOOLS, events: ['pirate'], rev: 2,
    brief: 'Kırmızı gemiler korsan! **Korsan görünce** bloğunun içine **kalkan aç** koy.',
    waves: [route('FFFFFFF', { pirates: [2, 5], crystals: [3], guarded: true, canyon: 51 })],
    initial: () => [on('pirate'), cruise()], solution: () => [on('pirate', shield()), cruise()],
    hint: 'Kalkan aç bloğunu sarı olay bloğunun içine bırak; en başa ya da uçuş döngüsünün içine değil.',
  }),
  mission({
    kind: 'dene', title: 'İşaretten Gelen Uyarı', tools: EVENT_TOOLS, events: ['beacon', 'crystal'], rev: 2,
    brief: 'Mor işaret korsandan önce gelir. Olayın adını **işarete varınca** yap; kalkan açık kalır.',
    waves: [route('FFFFFFFFF', { beacons: [2, 5], pirates: [4, 7], crystals: [8], guarded: true, canyon: 52 })],
    initial: () => [on('crystal', shield()), cruise()], solution: () => [on('beacon', shield()), cruise()],
    hint: 'Olay bloğunun adına dokun. Kristal korsandan sonra geliyor, uyarı için geç!',
  }),
  mission({
    // 5-1 ile aynı işi (olayın içine kalkan koymak) tekrarlamak yerine olayların ikinci kuralı:
    // olay bloğu, hiç bitmeyen uçuş döngüsünden önce kurulmalıdır.
    kind: 'dene', title: 'Geç Kalan Olay', tools: EVENT_TOOLS, events: ['pirate'], rev: 3,
    brief: 'Olay döngünün altında, gemi ona hiç varmıyor. Bloğu **döngünün üstüne** taşı.',
    waves: [route('FFFFFFFF', { crystals: [2, 5], pirates: [4, 7], guarded: true, canyon: 53 })],
    initial: () => [cruise(), on('pirate', shield())], solution: () => [on('pirate', shield()), cruise()],
    hint: 'Gemi blokları yukarıdan aşağıya okur. Sarı olay bloğunu sürükleyip "sürekli tekrarla"nın üstüne bırak.',
  }),
  mission({
    kind: 'pekistir', title: 'Meteor ve Korsan', tools: EVENT_TOOLS, events: ['pirate'], conds: ['ahead'], rev: 2,
    brief: 'Meteor varsa sağa kaç. Korsan görünce kalkan aç. İkisi birlikte çalışsın.',
    waves: waves(['FFRFFRFFFF', 'RFFFRFFFFF', 'FFFRFFFRFF'], { pirates: [2, 5, 8], crystals: [3, 6], guarded: true, canyon: 54 }),
    solution: () => [on('pirate', shield()), forever(ifelse('ahead', [R()], [F()]))],
    hint: 'Kalkan meteorları durdurmaz; önünde meteor varsa yine kaçmalısın.',
  }),
  mission({
    kind: 'pekistir', title: 'İki Ayrı Haberci', tools: EVENT_TOOLS, events: ['beacon', 'crystal'], rev: 2,
    brief: 'Hem işaret hem kristal kalkanı açsın. Yerleri her dalgada değişir; adım sayma.',
    // Her korsandan önce tek bir haberci gelir; aralıklar dalgadan dalgaya değiştiği için kalkanı adım sayarak açan çarpar.
    waves: [
      route('FFFFFFFFFF', { beacons: [2, 8], crystals: [5], pirates: [3, 6, 9], guarded: true, canyon: 55 }),
      route('FFFFFFFFFF', { beacons: [1, 7], crystals: [4], pirates: [3, 5, 9], guarded: true, canyon: 152 }),
      route('FFFFFFFFFF', { beacons: [3, 8], crystals: [1, 5], pirates: [2, 4, 6, 9], guarded: true, canyon: 249 }),
    ],
    solution: () => [on('beacon', shield()), on('crystal', shield()), cruise()],
    hint: 'İki olay bloğu ekle. Her birinin içine kendi kalkan aç bloğunu koy.',
  }),
  mission({
    kind: 'pekistir', title: 'Değişen Devriye', tools: EVENT_TOOLS, events: ['pirate'], conds: SENSORS,
    brief: 'Önce korsan olayına kalkan koy. Sonra iki sensörle güvenli yönü seç.',
    waves: waves(['FRFLFLFRFF', 'LFFRFRFLFF', 'RFLFLFRRFF'], { pirates: [2, 5, 8], crystals: [3, 6], guarded: true, canyon: 56, fill: 0.22 }),
    solution: () => [on('pirate', shield()), forever(steer())],
    hint: 'Korsan olayı kalkanı açarken, eğer blokları meteorlar için yol seçer.',
  }),
  mission({
    // Olayın adını değiştirmek 5-2'de yapıldı; buradaki hata olayların asıl yanılgısıdır: işi döngüye yaptırmak.
    kind: 'hata', title: 'Her Adımda Kalkan', tools: EVENT_TOOLS, events: ['pirate'], rev: 2,
    brief: 'Kalkan her adımda açılıyor; açıkken yeniden açılmaz. Onu korsan olayının içine taşı.',
    waves: [route('FFFFFFFF', { pirates: [2, 5], crystals: [6], guarded: true, canyon: 57 })],
    initial: () => [on('pirate'), forever(shield(), F())], solution: () => [on('pirate', shield()), cruise()],
    hint: 'Kalkan yalnızca korsan görünce açılmalı. Kalkan aç bloğunu sürükleyip sarı olay bloğunun içine bırak; döngüde yalnız düz uç kalsın.',
  }),
  mission({
    kind: 'final', title: 'Korsan Bölgesi Finali', tools: EVENT_TOOLS, events: ['pirate'], conds: ['atBeacon', ...SENSORS], boss: true, rev: 2,
    brief: 'İşarete kadar sensörle kaç. Halkada **sağa kaç** (kristal orada), sonra düz uç.',
    // Final uzun bir devriye hattıdır: on iki sıra, dört korsan; sonuncusu çıkışın hemen önünde bekleyen kaptan.
    // Halkadaki dönüşün önünde meteor yoktur: yalnız sensörle uçan program kristali kaçırır.
    waves: waves(['RFLFFLFRFrFF', 'FLFRRFLFFrFF', 'LFRFRFLLFrFF'], { beacons: [9], pirates: [2, 5, 8, 11], crystals: [3, 6, 10], guarded: true, canyon: 58, fill: 0.22 }),
    solution: () => [on('pirate', shield()), until('atBeacon', steer()), R(), cruise()],
    hint: 'Korsan olayını olana kadar döngüsünün dışında, en başta kur. Döngü bitince bir sağa kaç, sonra sürekli düz uç.',
  }),

  // ───────────── 6 · Değişkenler ─────────────
  mission({
    kind: 'tanis', title: 'İlk Enerji Değeri', tools: ENERGY_TOOLS,
    brief: 'Altı adım için **6 enerji** gerek. Sayıya dokun; uçarken azalışı izle.',
    waves: [route('FFFFFF', { energy: [3], crystals: [2, 4], canyon: 61, fill: 0.5 })],
    initial: () => [setEnergy(2), rep(6, F())], solution: () => [setEnergy(6), rep(6, F())],
    hint: 'Çıkış çizgisini geçmek de bir adım. Başlangıç enerjisini 6 yap.',
  }),
  mission({
    kind: 'dene', title: 'Şarj Molaları', tools: ENERGY_TOOLS, rev: 3,
    brief: 'Üç adımda bir şarj var. Her molada **enerjiye 3 ekle**; bloğu 3 uçuşun ardına koy.',
    // Yol depodan (9) uzun: baştan 9 enerji alıp hiç şarj etmeden bitirilemez. Molalar eşit aralıklı olduğu için
    // en kısa yazım iç içe döngüdür; iskeleti hazır gelir, çocuk şarjın döngüdeki yerini bulur.
    waves: [route('FFFFFFFFFFFF', { energy: [3, 6, 9], crystals: [2, 5, 8, 11], canyon: 62, fill: 0.5 })],
    initial: () => [setEnergy(3), rep(4, rep(3, F()))],
    solution: () => [setEnergy(3), rep(4, rep(3, F()), addEnergy(3))],
    hint: 'Enerjiyi artır bloğunu dıştaki döngünün içine, içteki döngünün altına bırak: 3 adım uç, şarj et, yine 3 adım uç. Şarj komutu gemiyi ilerletmez.',
  }),
  mission({
    kind: 'dene', title: 'İstasyona Bak', tools: ENERGY_TOOLS, conds: ['atEnergy'], rev: 2,
    brief: 'Sayma: her tur **şarjda mıyım?** Öyleyse 3 ekle, sonra her durumda düz uç.',
    waves: [route('FFFFFFFFFFFF', { energy: [3, 6, 9], crystals: [2, 5, 8, 11], canyon: 62, fill: 0.5 })],
    initial: () => [setEnergy(3), forever(ifelse('atEnergy', [], []), F())], solution: energyLoop,
    hint: 'Enerjiyi artır bloğunu eğerin üst dalına bırak. Düz uç eğerin dışında: şarj etse de etmese de gemi ilerler.',
  }),
  mission({
    kind: 'pekistir', title: 'Azalan Sayı', tools: ENERGY_TOOLS, conds: ['energyLow'],
    brief: 'Enerji **3’ten azsa** istasyonda 3 ekle, sonra uç. İstasyonlar bu anlarda.',
    waves: [route('FFFFFFFFFFFF', { energy: [1, 4, 7, 10], crystals: [2, 5, 8, 11], canyon: 64, fill: 0.5 })],
    solution: () => [setEnergy(3), forever(ifelse('energyLow', [addEnergy(3)], []), F())],
    hint: 'Enerji = 3 başlangıçta koşulu sağlamaz. İlk uçuş sonrası enerji 2 olur. Düz uç, eğer bloğunun dışında olsun.',
  }),
  mission({
    kind: 'pekistir', title: 'Gerektiği Kadar Şarj', tools: ENERGY_TOOLS, conds: ['atEnergy', 'energyLow'], rev: 3,
    brief: '6 ile kalk. Depo en çok 9; taşarsa biter! İstasyondaysan ve enerjin azsa 6 ekle.',
    // Bir dalgada istasyonlar art arda, ötekinde aralıklı; sonra sekiz sıra boş. Her istasyonda şarj eden ya taşar ya yolda kalır,
    // yalnızca enerjiye bakan istasyon dışında şarja kalkar: hiçbir başlangıç değeri ve şarj miktarı iki dalgayı birden kurtarmaz.
    waves: [[1, 2, 3, 4], [1, 4]].map((energy, i) => route('FFFFFFFFFFFF', { energy, crystals: [5, 7, 9, 11], canyon: 65 + i * 97, fill: 0.5 })),
    solution: () => [setEnergy(6), forever(ifelse('atEnergy', [ifelse('energyLow', [addEnergy(6)], [])], []), F())],
    hint: 'İstasyon koşulunun içine enerji koşulunu koy. Düz uç, iki eğer bloğunun da dışında olsun.',
  }),
  mission({
    kind: 'pekistir', title: 'Enerjili Manevralar', tools: ENERGY_TOOLS, conds: ['atEnergy', ...SENSORS], rev: 2,
    brief: 'Kaçış da enerji yer. İstasyon **4 adımda bir**: 4 ile kalk, 4 ekle. Yolu sensör seçsin.',
    waves: waves(['FRLFFLRFFRLF', 'LFRFRLFFLRFF', 'RLFLRFRFLFFF'], { energy: [4, 8], crystals: [2, 6, 10], canyon: 66 }),
    solution: () => [setEnergy(4), forever(ifelse('atEnergy', [addEnergy(4)], []), steer())],
    hint: 'İstasyonların arasını say: dört adım. Başlangıç değerini ve eklenen enerjiyi 4 yap. Döngüde önce şarjı denetle, sonra manevranı seç.',
  }),
  mission({
    kind: 'hata', title: 'Sıfırla Kalkılmaz', tools: ENERGY_TOOLS, conds: ['atEnergy'], rev: 3,
    brief: 'Şarj doğru ama gemi kalkamıyor. İlk istasyon kaç adım? Başlangıcı düzelt.',
    waves: [route('FFFFFFFFFFFF', { energy: [4, 8], crystals: [2, 6, 10], canyon: 67, fill: 0.5 })],
    initial: () => energyLoop(0, 4),
    solution: () => energyLoop(4),
    hint: 'İlk istasyon dört adım uzakta. Başlangıçta en az 4 enerji gerekli.',
  }),
  mission({
    kind: 'final', title: 'Enerji Krizi Finali', tools: ENERGY_TOOLS, events: ['energy', 'pirate'], conds: SENSORS,
    brief: 'Şarja varınca 3 ekle, korsan görünce kalkan aç. **3 enerjiyle** kalk; yolu sensör seçsin.',
    waves: waves(['RLFFLRFFRLFF', 'FLFRFRFLFLRF', 'LRFRFLLFRRFF'], { energy: [3, 6, 9], pirates: [2, 5, 8], crystals: [1, 4, 7, 11], canyon: 68 }),
    solution: () => [on('energy', addEnergy(3)), on('pirate', shield()), setEnergy(3), forever(steer())],
    hint: 'İki olay da uçuş döngüsünden önce tanımlanmalı. Her dalgada enerji baştan başlar.',
  }),

  // ───────────── 7 · Fonksiyonlar ─────────────
  mission({
    kind: 'tanis', title: 'İlk Manevran', tools: ALL_TOOLS, functions: ['zigzag'], rev: 2,
    brief: '**Zikzak**: bir sağa, bir sola. Eksik sola kaçışı tanımın içine ekle.',
    // Palette döngü yok: sekiz hareketi tek tek dizmektense manevrayı bir kez tanımlayıp dört kez çağırmak daha kısadır.
    waves: [route('RLRLRLRL', { crystals: [2, 4, 6] })],
    initial: () => [define('zigzag', R()), ...calls('zigzag', 4)], solution: () => [zigzag(), ...calls('zigzag', 4)],
    hint: 'Tanımı düzeltince onu çağıran dört uçuşun hepsi düzelir.',
  }),
  mission({
    kind: 'dene', title: 'Tanımlamak Yetmez', tools: ALL_TOOLS, functions: ['zigzag'], rev: 2,
    brief: 'Tanım tek başına uçmaz. Zikzağı **5 kez çağır**.',
    waves: [route('RLRLRLRLRL', { crystals: [2, 5, 8] })],
    initial: () => [zigzag()], solution: () => [zigzag(), ...calls('zigzag', 5)],
    hint: 'Tanım bir tarif gibidir. Çağır bloğu tarifi uygular.',
  }),
  mission({
    kind: 'dene', title: 'İki Tarif', tools: ALL_TOOLS, functions: ['zigzag', 'straight'], rev: 2,
    brief: 'Sıra: zikzak, düz geçiş, iki zikzak, iki düz geçiş. Sondaki çağrıyı ekle.',
    waves: [route('RLFFRLRLFFFF', { crystals: [2, 5, 8, 11] })],
    initial: () => [zigzag(), define('straight', F(), F()), call('zigzag'), call('straight'), call('zigzag'), call('zigzag'), call('straight')],
    solution: () => [zigzag(), define('straight', F(), F()), call('zigzag'), call('straight'), call('zigzag'), call('zigzag'), call('straight'), call('straight')],
    hint: 'Paletten bir çağır bloğu al, adına dokunarak düz geçişi seç ve programın sonuna koy.',
  }),
  mission({
    kind: 'pekistir', title: 'Akıllı Bir Fonksiyon', tools: ALL_TOOLS, functions: ['safe'], conds: SENSORS, rev: 2,
    brief: '**Güvenli uçuş**a iki sensör koy. **4 kez** çağır, **sağa kaç** (kristal), sonra sürekli.',
    // Aynı karar ağacı iki döngüde gerekir: fonksiyonsuz yazım onu iki kez ister ve hedefi aşar.
    waves: gateWaves(['FRRLrLFRFF', 'LFLFrFRLFF', 'LFFFrFFLLF'], 4, { canyon: 74 }),
    solution: () => [safeFn(), ...gateFlight(4, R)],
    hint: 'Önce tanım: meteor varsa sağ boşsa sağa, değilse sola; yoksa düz. Sonra "tekrarla 4" içine çağrı, bir sağa kaç, "sürekli tekrarla" içine yine çağrı.',
  }),
  mission({
    kind: 'pekistir', title: 'İşarete Kadar Çağır', tools: ALL_TOOLS, functions: ['safe'], conds: ['atBeacon', ...SENSORS], rev: 3,
    brief: 'İlk halkaya kadar çağır, sağa kaç. İkinciye kadar çağır, sola kaç. Sonra sürekli çağır.',
    // Dönüşler ters yönlü olduğu için iki durak tek bir döngüye indirgenemez; karar ağacı üç yerde gerekir.
    waves: twoStopWaves(['FFRrFFLlRRFF', 'FFLrRLRlLRRF', 'FRLrLRFlFFFF'], 3, 7, { canyon: 75 }),
    solution: () => [safeFn(), ...stopFlight()],
    hint: 'İki "olana kadar" döngüsü ve bir "sürekli tekrarla": üçünün içinde de aynı çağrı durur. Aralarına önce sağa, sonra sola kaç koy.',
  }),
  mission({
    kind: 'pekistir', title: 'Olay ve Fonksiyon', tools: ALL_TOOLS, functions: ['safe'], events: ['pirate'], conds: SENSORS, rev: 2,
    brief: 'Korsan olayına kalkan koy. Güvenli uçuşu **5 kez** çağır, **sola kaç**, sonra sürekli.',
    waves: gateWaves(['LRRFRlLLRFFF', 'LLFRRlLRLFFF', 'LRLFFlFFRRFF'], 5, { pirates: [2, 8], canyon: 76 }),
    solution: () => [safeFn(), on('pirate', shield()), ...gateFlight(5, L)],
    hint: 'Sıra: güvenli uçuş tanımı, korsan olayı, "tekrarla 5" içinde çağrı, sola kaç, "sürekli tekrarla" içinde çağrı.',
  }),
  mission({
    kind: 'hata', title: 'Adlar Eşleşmiyor', tools: ALL_TOOLS, functions: ['zigzag', 'straight'], rev: 2,
    brief: 'Çağrılar zikzak diyor, tanımın adı yanlış. Adı çağrılarla eşleştir.',
    waves: [route('RLRLRLRL', { start: 1, lanes: 4, crystals: [1, 3, 5, 7] })],
    initial: () => [define('straight', R(), L()), ...calls('zigzag', 4)], solution: () => [zigzag(), ...calls('zigzag', 4)],
    hint: 'Dört çağrı da zikzak diyor ama tanımın adı düz geçiş. Tanımın adına dokun ve zikzağı seç.',
  }),
  mission({
    kind: 'final', title: 'Manevra Okulu Finali', tools: ALL_TOOLS, functions: ['safe'], events: ['pirate'], conds: ['atBeacon', ...SENSORS], rev: 3,
    library: true,   // kitaplıktaki "güvenli uçuş" tanımlanmadan çağrılabilir
    brief: 'Güvenli uçuşu tanımla. İlk halkada sağa, ikincide sola kaç. Korsana kalkanı unutma.',
    waves: twoStopWaves(['LFFrLRRlFLLF', 'RFLrFLRlLRLF', 'FRFrLRLlLRRF'], 3, 7, { pirates: [2, 9], canyon: 78 }),
    solution: () => [safeFn(), on('pirate', shield()), ...stopFlight()],
    hint: 'Aynı fonksiyon üç döngüden çağrılır: iki "olana kadar" ve sonda "sürekli tekrarla". Tanımı bir kez yazman yeter; korsan olayı en başta dursun.',
  }),

  // ───────────── 8 · Bütün kavramların birleştiği final ─────────────
  mission({
    kind: 'tanis', title: 'Ana Gemiye Doğru', tools: ALL_TOOLS, events: ['pirate'], conds: ['atBeacon', ...SENSORS], rev: 2,
    brief: 'Rota hazır. En başa **korsan görünce** kur, içine **kalkan aç** koy.',
    // Halkada sola dönülür; dönüşün önünde meteor yoktur, onu sensörler değil halka haber verir.
    waves: waves(['FRRFLLlFFF', 'LFLFRFlFFF', 'RLFLFRlFFF'], { beacons: [6], pirates: [2, 5, 8], crystals: [3, 7], canyon: 81 }),
    initial: () => [until('atBeacon', steer()), L(), cruise()],
    solution: () => [on('pirate', shield()), until('atBeacon', steer()), L(), cruise()],
    hint: 'Paletten "olay olunca" bloğunu programın en üstüne koy, içine kalkan aç bırak. Olay hem halkaya kadar hem de halkadan sonra çalışır.',
  }),
  mission({
    kind: 'dene', title: 'Otopilotun Beyni', tools: ALL_TOOLS, functions: ['safe'], conds: SENSORS, rev: 2,
    brief: 'Güvenli uçuşun içi boş. Sensör kararını yaz: tek tanım iki döngüyü de düzeltir.',
    waves: gateWaves(['FRFlLFFRFF', 'FRFlLLRFLF', 'FLFlFRLFRF'], 3, { canyon: 82 }),
    initial: () => [define('safe'), ...gateFlight(3, L)],
    solution: () => [safeFn(), ...gateFlight(3, L)],
    hint: 'Fonksiyonda meteor varsa sağın boşluğunu denetle; meteor yoksa düz uç.',
  }),
  mission({
    kind: 'dene', title: 'Otomatik Şarj', tools: ALL_TOOLS, events: ['energy'],
    brief: '**Şarja varınca** 3 enerji ekle. Kalkışı ayarla: ilk istasyon 3 adım uzakta.',
    // Atlas'a giden dar koridor: üç şerit, on bir sıra; depodan (9) uzun olduğu için şarjsız geçilmez.
    waves: [route('FFFFFFFFFFF', { start: 1, lanes: 3, energy: [3, 6, 9], crystals: [2, 5, 8, 10] })],
    initial: () => [on('energy'), cruise()],
    solution: () => [on('energy', addEnergy(3)), setEnergy(3), cruise()],
    hint: 'Olayın içine "enerjiyi artır" koy (3). Uçuş döngüsünden önce "enerjiyi ayarla" bloğunu ekle: ilk istasyona yetecek kadar, 3.',
  }),
  mission({
    kind: 'pekistir', title: 'Mantık ve Savunma', tools: ALL_TOOLS, events: ['pirate'], conds: ['atBeacon', 'aheadAndRightFree'], rev: 2,
    brief: 'Halkaya kadar meteor **VE** sağ boşsa sağa, yoksa düz. Sonra **sola kaç**. Korsana kalkan.',
    // Halkada önü de sağı da kapalıdır: VE koşulu "hayır" der, halkayı beklemeyen program çarpar.
    waves: waves(['FFRFFRLFFF', 'FRFFRFLFFF', 'FFFRFFLFFF'], { beacons: [6], pirates: [2, 5, 8], crystals: [3, 7], canyon: 84 }),
    solution: () => [on('pirate', shield()), until('atBeacon', steerAnd()), L(), cruise()],
    hint: 'Kalkanı hareketlerin arasına elle dizme; korsan olayına yerleştir.',
  }),
  mission({
    kind: 'pekistir', title: 'Şarjlı Geçit', tools: ALL_TOOLS, functions: ['safe'], events: ['energy'], conds: SENSORS, rev: 2,
    brief: 'Şarja varınca 3 ekle, **3 ile** kalk. **4 kez** çağır, **sağa kaç**, sonra sürekli.',
    waves: gateWaves(['LFRFrLFFFLRF', 'RLLFrLFFRLFF', 'LRLFrFFFFFLF'], 4, { energy: [3, 6, 9], crystals: [2, 8, 11], canyon: 85 }),
    solution: () => [safeFn(), on('energy', addEnergy(3)), setEnergy(3), ...gateFlight(4, R)],
    hint: 'Şarj olayı ve kalkış enerjisi uçuştan önce gelir. Uçuş: "tekrarla 4" içinde çağrı, sağa kaç, "sürekli tekrarla" içinde çağrı.',
  }),
  mission({
    kind: 'pekistir', title: 'Bileşik Koşullu Pilot', tools: ALL_TOOLS, functions: ['safe'], events: ['pirate'], conds: ['aheadAndRightFree', 'ahead'], rev: 3,
    brief: 'Meteor **VE** sağ boşsa sağa, yoksa sola ya da düz. **5 kez** çağır, **sağa kaç**, kalkan.',
    waves: gateWaves(['RFRFLrFFLFRF', 'RFLLRrFLLRLF', 'RFFLLrRRFLRF'], 5, { pirates: [2, 8], crystals: [3, 10], canyon: 86 }),
    solution: () => [safeFn(true), on('pirate', shield()), ...gateFlight(5, R)],
    hint: 'Tanımda VE koşulunun değilse dalına ikinci bir eğer koy. Uçuş: "tekrarla 5" içinde çağrı, sağa kaç, "sürekli tekrarla" içinde çağrı.',
  }),
  mission({
    kind: 'hata', title: 'Kalkıştan Önce Son Kontrol', tools: ALL_TOOLS, functions: ['safe'], events: ['pirate', 'energy'], conds: SENSORS, rev: 2,
    brief: 'Tek değer yanlış. İlk istasyona yetene kadar başlangıç enerjisini yükselt.',
    waves: gateWaves(['FFRFlLFFFRFF', 'FFRRlLLFFRFF', 'FLRFlRLLFFFF'], 4, { ...FINAL_ITEMS, crystals: [1, 7, 11], canyon: 87 }), initial: () => finalSolution(2), solution: () => finalSolution(),
    hint: 'İlk istasyon üçüncü sırada. 2 enerji yetmez; başlangıç değerini 3 yap.',
  }),
  mission({
    kind: 'final', title: 'Ana Gemiye Dönüş', tools: ALL_TOOLS, functions: ['safe'], events: ['pirate', 'energy'], conds: ['aheadAndRightFree', 'ahead'], rev: 3,
    boss: true, dock: true,   // son korsan Kızıl Kanca'dır; çıkışın ötesinde Atlas'ın kapısı durur
    library: true,
    brief: 'Sağ boşsa sağa, yoksa sola ya da düz. Şarj ol, korun. 4 kez çağır, sonra **sola kaç**.',
    waves: gateWaves(['RLFFlFFLFFFF', 'FFFRlFFRFRLF', 'FRRFlFFLRRLF'], 4, { ...FINAL_ITEMS, pirates: [2, 8, 11], crystals: [1, 7, 10] }), solution: () => finalSolution(3, true),
    hint: 'Önce fonksiyon ve iki olay. 3 enerjiyle kalk. "Tekrarla 4" içinde güvenli uçuşu çağır, sola kaç, sonra "sürekli tekrarla" içinde yine çağır.',
  }),
];

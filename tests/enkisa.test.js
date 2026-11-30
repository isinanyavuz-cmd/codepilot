import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../src/content/levels.js';
import { EXTRAS } from '../src/content/extras.js';
import { enKisa, buda, olc, KISA } from '../tools/enkisa.js';
import { parseField, simulate, stars } from '../src/engine/world.js';
import { count, F, L, R, rep, forever, ifelse } from '../src/engine/blocks.js';

const ALL = [...LEVELS, ...EXTRAS].filter((l) => !l.tahmin);
const full = (level, program) => stars(level.waves.map((w) => simulate(parseField(w), program)), count(program), level.par) === 3;

test('en kısa çözüm arayıcı: döngüyle kısalan rotayı bulur, kısalmayanda hedefi doğrular', () => {
  const base = { conds: [], events: [], functions: [], maxBlocks: 8 };
  // Sekiz düz uçuş: "tekrarla 8: düz uç" iki bloktur.
  const straight = { ...base, waves: [['...', '...', '...', '...', '...', '...', '...', '.S.']], tools: ['fwd', 'left', 'right', 'repeat'], par: 8, solution: () => Array.from({ length: 8 }, F) };
  const r = enKisa(straight);
  assert.equal(r.blocks, 2);
  assert.ok(r.exact && full({ ...straight, par: 2 }, r.program));
  // Döngü yokken dört sıralık yol dört bloktan kısa yazılamaz.
  const plain = { ...base, waves: [['...', '.M.', '...', '.S.']], tools: ['fwd', 'left', 'right'], par: 4, solution: () => [F(), R(), F(), F()] };
  assert.deepEqual([enKisa(plain).blocks, enKisa(plain).exact, enKisa(plain).floor], [null, true, 4]);
});

test('budama: gereksiz kabı ve ortak son bloğu atar', () => {
  const level = { conds: ['ahead'], events: [], functions: [], maxBlocks: 9, par: 7, tools: ['fwd', 'left', 'right', 'repeat', 'forever', 'ifelse'],
    waves: [['.....', '..M..', '.....', '..S..']], solution: () => [rep(2, forever(ifelse('ahead', [R(), F()], [F()])))] };
  // tekrarla açılır; iki dalın sonundaki "düz uç" eğerin altına iner; boş kalan dal yüzünden eğer de gereksizleşmez.
  const r = buda(level);
  assert.ok(r.blocks < 7 && full({ ...level, par: r.blocks }, r.program), `${r.blocks} blok`);
});

// Tam tarama pahalıdır; testte her görev küçük bir bütçeyle taranır (asıl döküm: npm run enkisa).
const BUDGET = 25000;
for (const level of ALL) {
  test(`${level.id}: hedeften kısa tam yıldızlı çözüm yok${KISA[level.id] ? ` (kabul: ${KISA[level.id][0]} blok)` : ''}`, () => {
    const m = olc(level, { limit: BUDGET });
    const least = KISA[level.id] ? KISA[level.id][0] : level.par;
    if (m.best) assert.ok(m.best.blocks >= least, `${m.best.blocks} blokla tam yıldız alınıyor (hedef ${level.par}): görevi zorlaştır, hedefi düzelt ya da tools/enkisa.js içindeki KISA listesine nedeniyle ekle`);
  });
}

test('KISA listesi: her kayıt gerçek bir görev, hedefinden kısa ve nedeni yazılı', () => {
  for (const [id, [blocks, why]] of Object.entries(KISA)) {
    const level = ALL.find((l) => l.id === id);
    assert.ok(level, `${id} diye bir görev yok`);
    assert.ok(blocks < level.par && why, `${id}: kabul edilen sayı hedeften (${level.par}) küçük olmalı`);
  }
});

test('manevra kendisini çağıramaz: özyineleme döngünün yerini tutmaz', () => {
  const lines = ['...', '...', '...', '.S.'];
  const self = [{ id: 'd', type: 'define', name: 'zigzag', body: [F(), { id: 'c', type: 'call', name: 'zigzag' }] }, { id: 'k', type: 'call', name: 'zigzag' }];
  const r = simulate(parseField(lines), self);
  assert.deepEqual([r.outcome, r.reason, r.ship.y], ['fail', 'recursion', 1]);
  // İki manevra birbirini çağırarak da dönemez.
  const pair = [{ id: 'a', type: 'define', name: 'zigzag', body: [F(), { id: 'x', type: 'call', name: 'straight' }] }, { id: 'b', type: 'define', name: 'straight', body: [{ id: 'y', type: 'call', name: 'zigzag' }] }, { id: 'k', type: 'call', name: 'zigzag' }];
  assert.equal(simulate(parseField(lines), pair).reason, 'recursion');
  // Aynı manevrayı art arda çağırmak özyineleme değildir.
  const twice = [{ id: 'd', type: 'define', name: 'zigzag', body: [F(), F()] }, { id: 'k', type: 'call', name: 'zigzag' }, { id: 'm', type: 'call', name: 'zigzag' }];
  assert.equal(simulate(parseField(lines), twice).outcome, 'win');
});

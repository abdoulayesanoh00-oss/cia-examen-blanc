const test = require('node:test');
const assert = require('node:assert/strict');
const B = require('../js/moteur.js');
for (const f of ['partie1', 'partie2', 'partie3', 'calculs']) require(`../banque/${f}.js`);

const sans = (s) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

test('la banque dépasse 3 000 questions, toutes différentes', () => {
  assert.ok(B.questions.length > 3000, String(B.questions.length));
  assert.equal(B.parId.size, B.questions.length);
});

test('chaque question a quatre choix distincts, une explication et un domaine connu', () => {
  for (const q of B.questions) {
    assert.equal(q.choix.length, 4, q.enonce);
    assert.equal(new Set(q.choix.map(sans)).size, 4, `${q.enonce} -> ${q.choix.join(' / ')}`);
    assert.ok(q.explication && q.enonce, q.enonce);
    assert.ok(B.PARTIES[q.partie].domaines[q.domaine], q.enonce);
    assert.ok(q.choix.every((c) => !/undefined|NaN|Infinity/.test(c)), q.enonce);
  }
});

test('une même situation ne sert jamais à deux notions', () => {
  const vus = new Map();
  for (const q of B.questions.filter((x) => x.nature === 'cas' && x.enonce.includes('\n'))) {
    const cas = sans(q.enonce.split('\n')[0]);
    assert.ok(!vus.has(cas) || vus.get(cas) === q.cle, cas);
    vus.set(cas, q.cle);
  }
});

test('une mise en situation ne contient pas sa réponse', () => {
  const fuites = B.questions.filter((q) => q.nature === 'cas' && q.enonce.includes('\n'))
    .filter((q) => sans(q.enonce.split('\n')[0]).includes(sans(q.choix[0]).replace(/ \(.*/, '')));
  assert.deepEqual(fuites.map((q) => `${q.choix[0]} <- ${q.enonce.split('\n')[0]}`), []);
});

test('un examen blanc respecte le nombre et les poids officiels, sans répéter une notion', () => {
  const attendu = { 1: { A: 44, B: 25, C: 37, D: 19 }, 2: { A: 50, B: 40, C: 10 }, 3: { A: 25, B: 15, C: 15, D: 45 } };
  for (const p of [1, 2, 3]) for (let i = 0; i < 40; i++) {
    const s = B.composer({ partie: p, n: B.PARTIES[p].questions });
    const qs = s.map((x) => B.parId.get(x.id));
    assert.equal(new Set(s.map((x) => x.id)).size, B.PARTIES[p].questions);
    for (const [d, n] of Object.entries(attendu[p])) assert.ok(Math.abs(qs.filter((q) => q.domaine === d).length - n) <= 1, p + d);
    assert.equal(new Set(qs.map((q) => q.cle)).size, qs.length, `partie ${p}`);
    assert.ok(qs.filter((q) => q.nature === 'definition').length <= qs.length * 0.15);
  }
});

test('les questions déjà vues passent après les nouvelles', () => {
  const vues = {};
  for (const x of B.composer({ partie: 2, domaine: 'C', n: 10 })) vues[x.id] = 1;
  assert.ok(B.composer({ partie: 2, domaine: 'C', n: 10, vues }).every((x) => !vues[x.id]));
});

test('la correction compte les réponses vides comme fausses', () => {
  const items = B.composer({ partie: 1, n: 10 });
  items.forEach((x, i) => { x.reponse = i < 6 ? 0 : i < 8 ? 2 : null; });
  const r = B.corriger({ items });
  assert.deepEqual([r.total, r.justes, r.vides, r.pourcent], [10, 6, 2, 60]);
});

const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const B = require('../js/moteur.js');
for (const f of ['partie1', 'partie2', 'partie3', 'calculs']) require(`../banque/${f}.js`);
const C = require('../js/cours.js');
for (const n of [1, 2, 3]) require(`../cours/partie${n}.js`);
for (const n of [1, 2, 3]) { require(`../banque/en/partie${n}.js`); require(`../cours/en/partie${n}.js`); }
C.relier();

const sans = (s) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
const en = (faire) => B.avec('en', faire);
const texteDe = (q) => [q.enonce, ...q.choix, ...q.notes, q.explication].join('\n');
const texteCours = (c) => [c.titre, ...c.blocs.map((b) => b.texte), ...c.rappels.flatMap((r) => [r.question, ...r.points])].join('\n').replace(/Aïcha/g, 'Aicha');
const FRANCAIS = /[àâçèêëîïôùûœ«»]| [:;?!%]|\b(le|les|des|une|est|dans|avec|pour|sont|cette|qui|quel|quelle)\b/i;

test('les identifiants des questions n\'ont pas changé depuis la version française seule', () => {
  // Les scores enregistrés dépendent de cette liste. Si une question est modifiée exprès, mettre l'empreinte à jour.
  const h = createHash('md5').update(B.questions.slice(0, 3501).map((q) => q.id).join()).digest('hex');
  assert.equal(h, '518d5c3c533d7864ac159b88b97993e3');
});

test('chaque question a un texte anglais complet, avec quatre choix distincts', () => {
  for (const q of B.questions) {
    const fr = texteDe(q);
    en(() => {
      assert.notEqual(texteDe(q), fr);
      assert.equal(q.choix.length, 4, q.enonce);
      assert.equal(new Set(q.choix.map(sans)).size, 4, `${q.enonce} -> ${q.choix.join(' / ')}`);
      assert.ok(!/undefined|NaN|Infinity/.test(texteDe(q)), q.enonce);
      assert.ok(q.explication && !FRANCAIS.test(texteDe(q)), texteDe(q));
    });
  }
});

test('deux questions n\'ont jamais le même énoncé et la même réponse en anglais', () => en(() => {
  const vus = new Set();
  for (const q of B.questions) {
    const k = `${q.enonce}|${q.choix[0]}`;
    assert.ok(!vus.has(k), k);
    vus.add(k);
  }
}));

test('une mise en situation anglaise ne contient pas sa réponse', () => en(() => {
  const fuites = B.questions.filter((q) => q.nature === 'cas' && q.enonce.includes('\n'))
    .filter((q) => sans(q.enonce.split('\n')[0]).includes(sans(q.choix[0]).replace(/ \(.*/, '')));
  assert.deepEqual(fuites.map((q) => `${q.choix[0]} <- ${q.enonce.split('\n')[0]}`), []);
}));

test('chaque chapitre est traduit, avec la même structure et les mêmes nombres', () => {
  // Les nombres du cours (normes, délais, calculs) doivent se retrouver à l'identique dans l'autre langue.
  const nombres = (s) => (s.replace(/(\d)[\u00a0\u202f ,](?=\d{3}\b)/g, '$1').replace(/(\d),(?=\d)/g, '$1.').match(/\d+(\.\d+)?/g) || []).sort().join(' ');
  for (const c of C.chapitres) {
    const fr = { titre: c.titre, blocs: c.blocs.map((b) => b.texte), texte: texteCours(c) };
    en(() => {
      assert.notEqual(texteCours(c), fr.texte);
      assert.ok(!FRANCAIS.test(texteCours(c)), texteCours(c).split('\n').find((l) => FRANCAIS.test(l)));
      assert.ok(c.mots >= 400 && c.minutes >= 1, c.titre);
      c.blocs.forEach((b, i) => {
        assert.equal(nombres(b.texte), nombres(fr.blocs[i]), `${b.texte}\n${fr.blocs[i]}`);
        assert.ok((b.texte.match(/\*\*/g) || []).length % 2 === 0, b.texte);
      });
    });
  }
});

test('la restitution repère les points cités en anglais', () => en(() => {
  assert.ok(C.present('approve the budget and resources', 'It approves the budget and the resources'));
  assert.ok(!C.present('approve the charter', 'The weather is nice'));
}));

test('changer de langue ne change ni les cartes ni les chapitres liés', () => {
  const cles = () => C.cartes(C.chapitres).map((k) => k.cle).join();
  assert.equal(en(cles), cles());
  assert.equal(B.langue, 'fr');
});

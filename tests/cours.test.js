const test = require('node:test');
const assert = require('node:assert/strict');
const B = require('../js/moteur.js');
for (const f of ['partie1', 'partie2', 'partie3', 'calculs']) require(`../banque/${f}.js`);
const C = require('../js/cours.js');
for (const n of [1, 2, 3]) require(`../cours/partie${n}.js`);
C.relier();

test('chaque question appartient à un chapitre de la même partie', () => {
  for (const q of B.questions) {
    const c = C.parId.get(q.chapitre);
    assert.ok(c, `sans chapitre : ${q.cle}`);
    assert.equal(c.partie, q.partie, q.cle);
  }
});

test('chaque lien de chapitre mène à des questions, et chaque sujet à un seul chapitre', () => {
  for (const c of C.chapitres) for (const l of c.liens) {
    const cles = B.questions.filter((q) => q.partie === c.partie && q.cle.includes(l));
    assert.ok(cles.length, `${c.titre} : ${l}`);
    assert.ok(cles.some((q) => q.chapitre === c.id), `${c.titre} : ${l}`);
  }
  for (const t of B.themes) {
    const trouves = C.chapitres.filter((c) => c.partie === t.partie && c.liens.some((l) => t.titre.includes(l)));
    assert.equal(trouves.length, 1, `${t.titre} : ${trouves.map((c) => c.id)}`);
  }
});

test('chaque chapitre permet de lire, de restituer et de passer un quiz', () => {
  for (const c of C.chapitres) {
    assert.ok(c.blocs.filter((b) => b.type === 'texte').length >= 6, c.titre);
    assert.ok(c.mots >= 450, `${c.titre} : ${c.mots} mots`);
    assert.ok(c.blocs.some((b) => b.type === 'exemple') && c.blocs.some((b) => b.type === 'piege'), c.titre);
    assert.ok(c.rappels.length >= 3 && c.rappels.every((r) => r.points.length >= 2 || r.question.length), c.titre);
    assert.ok(c.questions.length >= 15, `${c.titre} : ${c.questions.length} questions`);
    assert.ok(c.blocs.every((b) => (b.texte.match(/\*\*/g) || []).length % 2 === 0), c.titre);
  }
});

test('la restitution repère les points cités et ignore les autres', () => {
  assert.ok(C.present('approuver le budget et les ressources', 'Il approuve le budget'));
  assert.ok(!C.present('approuver la charte', 'La météo est belle'));
  assert.ok(!C.present('biais', ''));
});

test('les identifiants des questions et des chapitres restent stables', () => {
  // Les scores enregistrés sur les téléphones dépendent de ces identifiants.
  assert.ok(B.questions.every((q) => /^[0-9a-z]{8,14}$/.test(q.id)));
  assert.equal(new Set(C.cartes(C.chapitres).map((k) => k.cle)).size, C.cartes(C.chapitres).length);
});

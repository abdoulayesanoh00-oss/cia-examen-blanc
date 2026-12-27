/*
 * Banque et tirage des questions, sans accès à la page.
 * Transforme les fichiers de banque/ en questions à quatre choix (format : voir README.md).
 */
(function (racine, fabrique) {
  const m = fabrique();
  if (typeof module === 'object' && module.exports) module.exports = m;
  racine.Banque = m;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const PARTIES = {
    1: { nom: "Les fondamentaux de l'audit interne", questions: 125, minutes: 150, domaines: { A: ["Fondements de l'audit interne", 35], B: ['Éthique et professionnalisme', 20], C: ['Gouvernance, risques et contrôle', 30], D: ['Risques de fraude', 15] } },
    2: { nom: "La mission d'audit interne", questions: 100, minutes: 120, domaines: { A: ['Planification de la mission', 50], B: ['Collecte, analyse et évaluation', 40], C: ['Supervision et communication', 10] } },
    3: { nom: "La fonction d'audit interne", questions: 100, minutes: 120, domaines: { A: ["Activités d'audit interne", 25], B: ["Plan d'audit interne", 15], C: ['Qualité de la fonction', 15], D: ['Résultats et suivi', 45] } },
  };
  // Part des questions de simple définition admise dans un examen blanc.
  const PART_DEFINITIONS = 0.15;

  const questions = [];
  const themes = [];
  const parId = new Map();

  /** Empreinte stable : l'identifiant d'une question ne change pas si l'on en ajoute d'autres. */
  function empreinte(texte) {
    let a = 0x811c9dc5;
    let b = 0x1b873593;
    for (let i = 0; i < texte.length; i++) {
      const c = texte.charCodeAt(i);
      a = Math.imul(a ^ c, 0x01000193);
      b = Math.imul(b ^ c, 0x85ebca6b);
      b ^= b >>> 13;
    }
    return (a >>> 0).toString(36) + (b >>> 0).toString(36);
  }

  function ranger(q) {
    q.id = empreinte([q.partie, q.enonce, q.choix[0]].join('|'));
    if (parId.has(q.id)) throw new Error(`Question en double : ${q.enonce}`);
    parId.set(q.id, q);
    questions.push(q);
  }

  /** Prend trois éléments de la liste, de façon répétable. */
  function trois(liste, graine) {
    const depart = parseInt(empreinte(graine).slice(0, 6), 36) % liste.length;
    return [0, 1, 2].map((i) => liste[(depart + i) % liste.length]);
  }
  const minuscule = (s) => (/^\p{Lu}\p{Ll}/u.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

  function famille(partie, domaine, question, membres) {
    if (membres.length < 4) throw new Error(`Famille trop petite : ${question}`);
    themes.push({ partie, domaine, titre: question, membres });
    for (const m of membres) {
      const autres = membres.filter((x) => x !== m);
      const base = { partie, domaine, cle: `${partie}${domaine}|${question}|${m.nom}` };
      const noter = (nature, enonce, bonne, faux, explication) => ranger({
        ...base, nature, enonce, explication, choix: [bonne, ...faux.map((f) => f[0])], notes: ['', ...faux.map((f) => f[1])],
      });
      const rappel = `${m.nom} : ${minuscule(m.definition)}.`;
      m.cas.forEach((cas, i) => {
        noter('cas', `${cas}\n${question}`, m.nom, trois(autres, cas).map((x) => [x.nom, `${x.nom} : ${minuscule(x.definition)}.`]), rappel);
        noter('cas', `Quelle situation se rapporte le mieux à la notion suivante : ${minuscule(m.nom)} ?`, cas,
          trois(autres, cas + 'r').map((x) => [x.cas[i % x.cas.length], `Cette situation se rapporte à : ${minuscule(x.nom)}.`]), rappel);
      });
      noter('definition', `Quelle notion correspond à cette définition ?\n« ${m.definition}. »`, m.nom,
        trois(autres, m.nom).map((x) => [x.nom, `${x.nom} : ${minuscule(x.definition)}.`]), rappel);
      noter('definition', `Quelle est la meilleure description de la notion suivante : ${minuscule(m.nom)} ?`, `${m.definition}.`,
        trois(autres, m.nom + 'd').map((x) => [`${x.definition}.`, `Cette description correspond à : ${minuscule(x.nom)}.`]), rappel);
    }
  }

  function enonces(partie, domaine, sujet, vrais, faux) {
    if (vrais.length < 3 || faux.length < 3) throw new Error(`Pas assez d'énoncés : ${sujet}`);
    themes.push({ partie, domaine, titre: sujet, vrais, faux });
    const base = { partie, domaine, nature: 'enonce' };
    for (const v of vrais) {
      const f = trois(faux, v);
      ranger({ ...base, cle: `${partie}${domaine}|${sujet}|${v}`, enonce: `À propos du sujet suivant : ${sujet}. Quel énoncé est exact ?`, choix: [v, ...f.map((x) => x[0])], notes: ['', ...f.map((x) => x[1])], explication: v });
    }
    for (const [f, pourquoi] of faux) {
      ranger({ ...base, cle: `${partie}${domaine}|${sujet}|${f}`, enonce: `À propos du sujet suivant : ${sujet}. Tous ces énoncés sont exacts, SAUF un. Lequel ?`, choix: [f, ...trois(vrais, f)], notes: ['', '', '', ''].map((_, i) => (i ? 'Cet énoncé est exact.' : '')), explication: pourquoi });
    }
  }

  function ajouter(partie, texte) {
    let bloc = null;
    const fermer = () => {
      if (bloc?.type === '#') famille(partie, bloc.domaine, bloc.titre, bloc.membres);
      if (bloc?.type === '##') enonces(partie, bloc.domaine, bloc.titre, bloc.vrais, bloc.faux);
      bloc = null;
    };
    for (const ligne of texte.split('\n').map((l) => l.trim()).filter(Boolean)) {
      const signe = ligne.split(' ', 1)[0];
      const c = ligne.slice(signe.length).split('|').map((x) => x.trim());
      if (c.some((x) => !x)) throw new Error(`Champ vide : ${ligne}`);
      if (signe === '#' || signe === '##') {
        fermer();
        bloc = { type: signe, domaine: c[0], titre: c[1], membres: [], vrais: [], faux: [] };
      } else if (signe === '*') bloc.membres.push({ nom: c[0], definition: c[1], cas: c.slice(2) });
      else if (signe === '+') bloc.vrais.push(c[0]);
      else if (signe === '-') bloc.faux.push([c[0], c[1]]);
      else if (signe === '!') {
        fermer();
        if (c.length !== 7) throw new Error(`Question incomplète : ${ligne}`);
        ranger({ partie, domaine: c[0], nature: 'decision', cle: `${partie}${c[0]}|${c[1]}`, enonce: c[1], choix: c.slice(2, 6), notes: ['', '', '', ''], explication: c[6] });
      } else throw new Error(`Ligne non reconnue : ${ligne}`);
    }
    fermer();
  }

  /** Question de calcul : tous les chiffres d'un même modèle partagent une clé, donc un seul par séance. */
  function calcul(partie, domaine, modele, enonce, choix, explication) {
    ranger({ partie, domaine, nature: 'calcul', cle: `${partie}${domaine}|calcul|${modele}`, enonce, choix, notes: ['', '', '', ''], explication });
  }

  function melanger(liste, hasard = Math.random) {
    const t = [...liste];
    for (let i = t.length - 1; i > 0; i--) {
      const j = Math.floor(hasard() * (i + 1));
      [t[i], t[j]] = [t[j], t[i]];
    }
    return t;
  }

  /** Répartit n questions selon les poids officiels ; le total tombe toujours juste. */
  function repartir(partie, n) {
    const parts = Object.entries(PARTIES[partie].domaines).map(([d, [, poids]]) => ({ d, exact: (n * poids) / 100 }));
    parts.forEach((p) => { p.n = Math.floor(p.exact); });
    let reste = n - parts.reduce((s, p) => s + p.n, 0);
    for (const p of [...parts].sort((a, b) => (b.exact - b.n) - (a.exact - a.n))) if (reste-- > 0) p.n++;
    return Object.fromEntries(parts.map((p) => [p.d, p.n]));
  }

  /**
   * Tire n questions d'une liste : d'abord les moins vues, jamais deux fois la même notion
   * tant qu'il en reste de nouvelles.
   */
  function tirer(source, n, vues = {}, hasard = Math.random) {
    const lot = melanger(source, hasard)
      .sort((a, b) => (vues[a.id] || 0) - (vues[b.id] || 0));
    const maxDef = Math.floor(n * PART_DEFINITIONS);
    const pris = [];
    const cles = new Set();
    let definitions = 0;
    const essayer = (accepter) => {
      for (const q of lot) {
        if (pris.length >= n) return;
        if (pris.includes(q) || !accepter(q)) continue;
        pris.push(q);
        cles.add(q.cle);
        if (q.nature === 'definition') definitions++;
      }
    };
    essayer((q) => !cles.has(q.cle) && (q.nature !== 'definition' || definitions < maxDef));
    essayer((q) => q.nature !== 'calcul' && q.nature !== 'definition');
    essayer(() => true);
    return pris;
  }

  /** Compose une séance pour une partie entière, ou pour un seul domaine. */
  function composer({ partie, domaine, n, vues, hasard = Math.random }) {
    const plan = domaine ? { [domaine]: n } : repartir(partie, n);
    const lot = Object.entries(plan).flatMap(([d, k]) => tirer(questions.filter((q) => q.partie === partie && q.domaine === d), k, vues, hasard));
    return enItems(lot, hasard);
  }
  const enItems = (lot, hasard) => melanger(lot, hasard).map((q) => ({ id: q.id, ordre: melanger([0, 1, 2, 3], hasard) }));
  /** Compose un quiz à partir d'une liste de questions, par exemple celles d'un chapitre. */
  const composerParmi = (source, n, vues, hasard = Math.random) => enItems(tirer(source, n, vues, hasard), hasard);

  /** Résultat d'une séance. Une question sans réponse compte comme fausse, comme à l'examen. */
  function corriger(seance) {
    const domaines = {};
    let justes = 0;
    let vides = 0;
    for (const item of seance.items) {
      const q = parId.get(item.id);
      if (!q) continue;
      const cle = `${q.partie}${q.domaine}`;
      const d = (domaines[cle] ??= { total: 0, justes: 0 });
      d.total++;
      if (item.reponse === 0) { justes++; d.justes++; }
      if (item.reponse == null) vides++;
    }
    const total = Object.values(domaines).reduce((s, d) => s + d.total, 0);
    return { total, justes, vides, pourcent: total ? Math.round((justes / total) * 100) : 0, domaines };
  }

  return { PARTIES, questions, themes, composerParmi, parId, ajouter, calcul, melanger, repartir, composer, corriger };
});

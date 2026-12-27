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

  /* ---------- Langues ---------- */
  // Le français est la version de référence : il fixe les identifiants, les clés et le choix des leurres.
  // L'anglais n'ajoute que des textes, donc les scores et les séances restent valables d'une langue à l'autre.
  let langue = 'fr';
  /** Objet dont chaque champ de texte est rendu dans la langue en cours, et en français s'il n'est pas traduit. */
  function bilingue(objet, fr, champs = Object.keys(fr)) {
    const textes = { fr, en: null };
    Object.defineProperty(objet, 'textes', { value: textes });
    for (const c of champs) {
      Object.defineProperty(objet, c, { enumerable: true, get: () => {
        const t = (langue === 'en' && textes.en) || textes.fr;
        return t[c];
      } });
    }
    return objet;
  }
  /** Exécute une fonction dans une langue donnée, puis revient à la précédente. */
  function avec(l, faire) {
    const avant = langue;
    langue = l;
    try { return faire(); } finally { langue = avant; }
  }

  const domaine = (fr, en, poids) => Object.defineProperty([fr, poids], 0, { enumerable: true, get: () => (langue === 'en' ? en : fr) });
  const partie = (fr, en, questions, minutes, domaines) => {
    const p = bilingue({ questions, minutes, domaines }, { nom: fr });
    p.textes.en = { nom: en };
    return p;
  };
  const PARTIES = {
    1: partie("Les fondamentaux de l'audit interne", 'Internal Audit Fundamentals', 125, 150, {
      A: domaine("Fondements de l'audit interne", 'Foundations of Internal Auditing', 35),
      B: domaine('Éthique et professionnalisme', 'Ethics and Professionalism', 20),
      C: domaine('Gouvernance, risques et contrôle', 'Governance, Risk Management, and Control', 30),
      D: domaine('Risques de fraude', 'Fraud Risks', 15) }),
    2: partie("La mission d'audit interne", 'Internal Audit Engagement', 100, 120, {
      A: domaine('Planification de la mission', 'Engagement Planning', 50),
      B: domaine('Collecte, analyse et évaluation', 'Information Gathering, Analysis, and Evaluation', 40),
      C: domaine('Supervision et communication', 'Engagement Supervision and Communication', 10) }),
    3: partie("La fonction d'audit interne", 'Internal Audit Function', 100, 120, {
      A: domaine("Activités d'audit interne", 'Internal Audit Operations', 25),
      B: domaine("Plan d'audit interne", 'Internal Audit Plan', 15),
      C: domaine('Qualité de la fonction', 'Quality of the Internal Audit Function', 15),
      D: domaine('Résultats et suivi', 'Engagement Results and Monitoring', 45) }),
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

  /** Range une question. `rediger` donne son texte dans la langue en cours. */
  function ranger(infos, rediger) {
    const fr = avec('fr', rediger);
    const q = bilingue(infos, fr);
    let en;
    // L'anglais est rédigé à la première lecture, une fois les fichiers de traduction chargés.
    Object.defineProperty(q.textes, 'en', { get: () => (en ??= avec('en', rediger)) });
    q.id = empreinte([q.partie, fr.enonce, fr.choix[0]].join('|'));
    if (parId.has(q.id)) throw new Error(`Question en double : ${fr.enonce}`);
    parId.set(q.id, q);
    questions.push(q);
  }

  /** Prend trois éléments de la liste, de façon répétable. */
  function trois(liste, graine) {
    const depart = parseInt(empreinte(graine).slice(0, 6), 36) % liste.length;
    return [0, 1, 2].map((i) => liste[(depart + i) % liste.length]);
  }
  const minuscule = (s) => (/^\p{Lu}\p{Ll}/u.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

  const PHRASES = {
    fr: {
      situation: (n) => `Quelle situation se rapporte le mieux à la notion suivante : ${minuscule(n)} ?`,
      notion: (d) => `Quelle notion correspond à cette définition ?\n« ${d}. »`,
      description: (n) => `Quelle est la meilleure description de la notion suivante : ${minuscule(n)} ?`,
      rappel: (m) => `${m.nom} : ${minuscule(m.definition)}.`,
      autreSituation: (n) => `Cette situation se rapporte à : ${minuscule(n)}.`,
      autreDescription: (n) => `Cette description correspond à : ${minuscule(n)}.`,
      exact: (s) => `À propos du sujet suivant : ${s}. Quel énoncé est exact ?`,
      sauf: (s) => `À propos du sujet suivant : ${s}. Tous ces énoncés sont exacts, SAUF un. Lequel ?`,
      vrai: 'Cet énoncé est exact.',
    },
    en: {
      situation: (n) => `Which situation best illustrates the following concept: ${n}?`,
      notion: (d) => `Which concept matches this definition?\n“${d}.”`,
      description: (n) => `Which is the best description of the following concept: ${n}?`,
      rappel: (m) => `${m.nom}: ${minuscule(m.definition)}.`,
      autreSituation: (n) => `This situation illustrates: ${n}.`,
      autreDescription: (n) => `This description matches: ${n}.`,
      exact: (s) => `Regarding ${s}, which of the following statements is correct?`,
      sauf: (s) => `Regarding ${s}, all of the following statements are correct EXCEPT one. Which one?`,
      vrai: 'This statement is correct.',
    },
  };
  const dit = () => PHRASES[langue];

  function famille(partie, domaine, theme) {
    const { titre: question, membres } = theme;
    if (membres.length < 4) throw new Error(`Famille trop petite : ${question}`);
    themes.push(theme);
    for (const m of membres) {
      const autres = membres.filter((x) => x !== m);
      const base = { partie, domaine, cle: `${partie}${domaine}|${question}|${m.nom}` };
      // Les leurres sont choisis une fois, sur le texte français, puis servent aux deux langues.
      const noter = (nature, graine, enonce, bonne, faux) => {
        const leurres = trois(autres, graine);
        ranger({ ...base, nature }, () => ({
          enonce: enonce(), choix: [bonne(), ...leurres.map((x) => faux(x)[0])], notes: ['', ...leurres.map((x) => faux(x)[1])], explication: dit().rappel(m),
        }));
      };
      const parNom = (x) => [x.nom, dit().rappel(x)];
      m.cas.forEach((cas, i) => {
        noter('cas', cas, () => `${m.cas[i]}\n${theme.titre}`, () => m.nom, parNom);
        noter('cas', cas + 'r', () => dit().situation(m.nom), () => m.cas[i], (x) => [x.cas[i % x.cas.length], dit().autreSituation(x.nom)]);
      });
      noter('definition', m.nom, () => dit().notion(m.definition), () => m.nom, parNom);
      noter('definition', m.nom + 'd', () => dit().description(m.nom), () => `${m.definition}.`, (x) => [`${x.definition}.`, dit().autreDescription(x.nom)]);
    }
  }

  function enonces(partie, domaine, theme) {
    const { titre: sujet, vrais, faux } = theme;
    if (vrais.length < 3 || faux.length < 3) throw new Error(`Pas assez d'énoncés : ${sujet}`);
    themes.push(theme);
    const base = { partie, domaine, nature: 'enonce' };
    const rangs = (liste) => liste.map((_, i) => i);
    vrais.forEach((v, i) => {
      const f = trois(rangs(faux), v);
      ranger({ ...base, cle: `${partie}${domaine}|${sujet}|${v}` }, () => ({
        enonce: dit().exact(theme.titre), choix: [theme.vrais[i], ...f.map((k) => theme.faux[k][0])], notes: ['', ...f.map((k) => theme.faux[k][1])], explication: theme.vrais[i] }));
    });
    faux.forEach(([f], i) => {
      const v = trois(rangs(vrais), f);
      ranger({ ...base, cle: `${partie}${domaine}|${sujet}|${f}` }, () => ({
        enonce: dit().sauf(theme.titre), choix: [theme.faux[i][0], ...v.map((k) => theme.vrais[k])], notes: ['', dit().vrai, dit().vrai, dit().vrai], explication: theme.faux[i][1] }));
    });
  }

  /** Lit un fichier de la banque et rend ses blocs dans l'ordre. */
  function lire(texte) {
    const blocs = [];
    let bloc = null;
    for (const ligne of texte.split('\n').map((l) => l.trim()).filter(Boolean)) {
      const signe = ligne.split(' ', 1)[0];
      const c = ligne.slice(signe.length).split('|').map((x) => x.trim());
      if (c.some((x) => !x)) throw new Error(`Champ vide : ${ligne}`);
      if (signe === '#' || signe === '##') blocs.push(bloc = { type: signe, domaine: c[0], titre: c[1], membres: [], vrais: [], faux: [] });
      else if (signe === '*') bloc.membres.push({ nom: c[0], definition: c[1], cas: c.slice(2) });
      else if (signe === '+') bloc.vrais.push(c[0]);
      else if (signe === '-') bloc.faux.push([c[0], c[1]]);
      else if (signe === '!') {
        if (c.length !== 7) throw new Error(`Question incomplète : ${ligne}`);
        blocs.push({ type: '!', domaine: c[0], enonce: c[1], choix: c.slice(2, 6), notes: ['', '', '', ''], explication: c[6] });
        bloc = null;
      } else throw new Error(`Ligne non reconnue : ${ligne}`);
    }
    return blocs;
  }

  // blocs[partie] : blocs français, dans l'ordre du fichier, en attente de leur texte anglais.
  const blocs = {};
  function ajouter(partie, texte) {
    blocs[partie] = lire(texte).map((b) => {
      const { type, domaine } = b;
      if (type === '#') {
        const theme = bilingue({ partie, domaine, membres: b.membres.map((m) => bilingue({}, m)) }, { titre: b.titre });
        famille(partie, domaine, theme);
        return { ...b, theme };
      }
      if (type === '##') {
        const theme = bilingue({ partie, domaine }, { titre: b.titre, vrais: b.vrais, faux: b.faux });
        enonces(partie, domaine, theme);
        return { ...b, theme };
      }
      const decision = bilingue({}, { enonce: b.enonce, choix: b.choix, notes: b.notes, explication: b.explication });
      ranger({ partie, domaine, nature: 'decision', cle: `${partie}${domaine}|${b.enonce}` }, () => ({ enonce: decision.enonce, choix: decision.choix, notes: decision.notes, explication: decision.explication }));
      return { ...b, theme: decision };
    });
  }

  /** Ajoute la version anglaise d'un fichier déjà chargé. Les lignes doivent suivre exactement le même ordre. */
  function traduire(partie, texte) {
    const lus = lire(texte);
    const forme = (b) => [b.type, b.domaine, (b.membres || []).map((m) => m.cas.length), b.vrais?.length, b.faux?.length].join();
    if (lus.length !== blocs[partie].length) throw new Error(`Partie ${partie} : ${lus.length} blocs traduits sur ${blocs[partie].length}`);
    lus.forEach((en, i) => {
      const { theme, ...fr } = blocs[partie][i];
      if (forme(en) !== forme(fr)) throw new Error(`Traduction décalée : ${fr.titre || fr.enonce} / ${en.titre || en.enonce}`);
      theme.textes.en = en;
      theme.membres?.forEach((m, k) => { m.textes.en = en.membres[k]; });
    });
  }

  /**
   * Question de calcul : tous les chiffres d'un même modèle partagent une clé, donc un seul par séance.
   * `textes` contient { fr, en }, chacun avec enonce, choix et explication.
   */
  function calcul(partie, domaine, modele, textes) {
    ranger({ partie, domaine, nature: 'calcul', cle: `${partie}${domaine}|calcul|${modele}` }, () => ({ notes: ['', '', '', ''], ...textes[langue] }));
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

  return { get langue() { return langue; }, set langue(l) { langue = l === 'en' ? 'en' : 'fr'; }, avec, bilingue, minuscule,
    PARTIES, questions, themes, composerParmi, parId, ajouter, traduire, calcul, melanger, repartir, composer, corriger };
});

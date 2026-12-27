/*
 * Cours : transforme les fichiers de cours/ en chapitres et les relie aux questions de la banque.
 * Format décrit dans README.md.
 */
(function (racine, fabrique) {
  const m = fabrique(racine.Banque);
  if (typeof module === 'object' && module.exports) module.exports = m;
  racine.Cours = m;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (Banque) {
  'use strict';
  const chapitres = [];
  const parId = new Map();
  const sans = (s) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

  function lire(texte) {
    const lus = [];
    let c = null;
    for (const ligne of texte.split('\n').map((l) => l.trim()).filter(Boolean)) {
      const signe = /^[@&=>~?] /.test(ligne) ? ligne[0] : '';
      const reste = signe ? ligne.slice(2).trim() : ligne;
      if (signe === '@') {
        const [domaine, titre] = reste.split('|').map((x) => x.trim());
        lus.push(c = { domaine, titre, liens: [], blocs: [], rappels: [] });
      } else if (signe === '&') c.liens.push(reste);
      else if (signe === '?') {
        const [question, points] = reste.split('|').map((x) => x.trim());
        c.rappels.push({ question, points: points.split(' ; ').map((x) => x.trim()) });
      } else c.blocs.push({ type: { '=': 'titre', '>': 'exemple', '~': 'piege' }[signe] || 'texte', texte: reste });
    }
    return lus;
  }

  function ajouter(partie, texte) {
    for (const { domaine, titre, liens, blocs, rappels } of lire(texte)) {
      const id = `${partie}${domaine}-${sans(titre).replace(/[^a-z0-9]+/g, '-').slice(0, 40)}`;
      if (parId.has(id)) throw new Error(`Chapitre en double : ${titre}`);
      const c = Banque.bilingue({ id, partie, domaine, liens, themes: [], questions: [] }, { titre, blocs, rappels, mots: 0 }, ['titre', 'blocs', 'rappels', 'mots', 'minutes']);
      chapitres.push(c);
      parId.set(id, c);
    }
  }

  /** Ajoute la version anglaise d'un fichier déjà chargé, chapitre par chapitre et dans le même ordre. */
  function traduire(partie, texte) {
    const fr = chapitres.filter((c) => c.partie === partie);
    const lus = lire(texte);
    const forme = (c) => [c.domaine, c.blocs.map((b) => b.type), c.rappels.map((r) => r.points.length)].flat().join();
    if (lus.length !== fr.length) throw new Error(`Partie ${partie} : ${lus.length} chapitres traduits sur ${fr.length}`);
    lus.forEach((en, i) => {
      if (forme(en) !== forme({ domaine: fr[i].domaine, ...fr[i].textes.fr })) throw new Error(`Traduction décalée : ${fr[i].textes.fr.titre}\n${forme({ domaine: fr[i].domaine, ...fr[i].textes.fr })}\n${forme(en)}`);
      fr[i].textes.en = en;
    });
  }

  /** Relie chaque question à son chapitre. À appeler une fois tous les fichiers chargés. */
  const relier = () => Banque.avec('fr', () => {
    const cherche = (partie, texte) => chapitres.filter((c) => c.partie === partie && c.liens.some((l) => texte.includes(l)));
    for (const t of Banque.themes) {
      const [c] = cherche(t.partie, t.titre);
      if (c) c.themes.push(t);
    }
    const memo = new Map();
    for (const q of Banque.questions) {
      const sujet = q.cle.slice(3).replace(/^([^|]*)\|.*$/, (tout, a) => (a === 'calcul' ? tout : a));
      const k = q.partie + sujet;
      if (!memo.has(k)) memo.set(k, cherche(q.partie, sujet)[0] || null);
      const c = memo.get(k);
      if (c) { q.chapitre = c.id; c.questions.push(q); }
    }
    for (const c of chapitres) for (const l of ['fr', 'en']) Banque.avec(l, () => {
      const mots = [...c.blocs.map((b) => b.texte), ...c.themes.flatMap((t) => (t.membres || []).map((m) => `${m.nom} ${m.definition} ${m.cas[0]}`))].join(' ').split(/\s+/).length;
      if (c.textes[l]) Object.assign(c.textes[l], { mots, minutes: Math.max(1, Math.round(mots / 200)) });
    });
  });

  const VIDES = {
    fr: /^(les|des|une|que|qui|par|sur|aux|est|son|ses|dans|avec|pour|sans|leur|entre|plus)$/,
    en: /^(the|and|for|with|from|that|which|are|its|their|has|have|been|was|not|one|own|into|than|when|who|what|only)$/,
  };
  const racines = (s) => sans(s).match(/[a-z0-9]{3,}/g)?.filter((m) => !VIDES[Banque.langue].test(m)).map((m) => m.slice(0, 5)) || [];
  /** Vrai si la moitié au moins des mots importants du point se trouvent dans la restitution. */
  function present(point, texte) {
    const dits = new Set(racines(texte));
    const attendus = [...new Set(racines(point.split(/ ?: /)[0]))];
    return attendus.length > 0 && attendus.filter((m) => dits.has(m)).length / attendus.length >= 0.5;
  }

  /** Cartes mémoire : une par notion de la banque. La clé vient du français, le texte suit la langue. */
  const cartes = (liste) => liste.flatMap((c) => c.themes.flatMap((t) => (t.membres || []).map((m) => ({
    cle: `${c.partie}${c.domaine}|${sans(t.textes.fr.titre).slice(0, 30)}|${sans(m.textes.fr.nom)}`, chapitre: c,
    get nom() { return m.nom; }, get definition() { return m.definition; }, get exemple() { return m.cas[0]; } }))));

  return { chapitres, parId, ajouter, traduire, relier, present, cartes, sans };
});

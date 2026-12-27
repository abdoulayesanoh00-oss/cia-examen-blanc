/* Interface. La banque et le tirage sont dans moteur.js, les chapitres dans cours.js. */
{
  const B = Banque;
  const C = Cours;
  C.relier();
  const CLE = 'cia-blanc.v1';
  const OBJECTIF = 80;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const integre = window.self !== window.top;

  /* ---------- Langue ---------- */
  /** Choisit entre le texte français et le texte anglais. */
  const T = (fr, en) => (B.langue === 'en' ? en : fr);
  const nombre = (x) => x.toLocaleString(T('fr-FR', 'en-US'));
  const pct = (x) => T(`${x} %`, `${x}%`);
  const s1 = (n) => (n > 1 ? 's' : '');
  const ses = (n) => (n === 1 ? '' : 's');
  const NB = () => nombre(B.questions.length);

  /* ---------- Données ---------- */
  // stats[id] = [nombre de passages, 1 si la dernière réponse était fausse]
  // cours[id] = { lu, restitution, quiz, brouillons } ; cartes[cle] = [boîte, date de la prochaine révision]
  const vierge = () => ({ version: 1, stats: {}, historique: [], enCours: null, cours: {}, cartes: {}, examen: '', langue: '' });
  let d = vierge();
  const valide = (x) => x && x.version === 1 && x.stats && typeof x.stats === 'object' && Array.isArray(x.historique);
  try {
    const lu = JSON.parse(localStorage.getItem(CLE));
    if (valide(lu)) d = { ...vierge(), ...lu };
  } catch { /* stockage vide ou indisponible */ }
  // Une progression déjà enregistrée date de la version française ; un nouvel appareil suit la langue du téléphone.
  if (!d.langue) d.langue = d.historique.length || Object.keys(d.cours).length || d.enCours || /^fr/i.test(navigator.language) ? 'fr' : 'en';
  B.langue = d.langue;
  function enregistrer() {
    try { localStorage.setItem(CLE, JSON.stringify(d)); } catch { dire(T("Impossible d'enregistrer sur cet appareil.", "Unable to save on this device.")); }
  }

  /* ---------- Temps ---------- */
  const deux = (n) => String(n).padStart(2, '0');
  function duree(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(s / 3600);
    return `${h ? `${h}:` : ''}${deux(Math.floor(s / 60) % 60)}:${deux(s % 60)}`;
  }
  /** En examen, le temps court même application fermée. À l'entraînement, il s'arrête. */
  const ecoule = (s) => (s.limite ? Math.min(Date.now() - s.debut, s.limite) : s.cumul);
  let dernierTic = Date.now();
  function compter() {
    const maintenant = Date.now();
    const pas = maintenant - dernierTic;
    dernierTic = maintenant;
    const s = d.enCours;
    // Un grand saut signifie que le téléphone dormait : il ne compte pas dans le temps de réflexion.
    if (!s || ecran !== 'seance' || document.hidden || pas > 5000 || pas < 0) return;
    s.cumul += pas;
    s.items[s.index].temps += pas;
  }

  /* ---------- Outils d'affichage ---------- */
  let minuteur;
  function dire(texte) {
    $('message').textContent = texte;
    $('message').hidden = false;
    clearTimeout(minuteur);
    minuteur = setTimeout(() => { $('message').hidden = true; }, 4000);
  }
  const dialogue = $('dialogue');
  function demander(titre, corps, boutons) {
    dialogue.innerHTML = `<h2 id="dialogue-titre">${esc(titre)}</h2>${corps}<div class="btns">${boutons.map(([t, , c], i) => `<button class="btn ${c || ''}" data-i="${i}">${esc(t)}</button>`).join('')}</div>`;
    dialogue.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => { dialogue.close(); boutons[b.dataset.i][1]?.(); }; });
    dialogue.showModal();
  }
  const entete = (html) => { $('entete').innerHTML = `<div><div class="langues" role="group" aria-label="Langue, language">${[['fr', 'Français'], ['en', 'English']].map(([l, nom]) => `<button data-langue="${l}" lang="${l}" aria-label="${nom}" aria-pressed="${B.langue === l}">${l.toUpperCase()}</button>`).join('')}</div>${html}</div>`; };
  const barre = (pc) => `<div class="barre"><i style="width:${pc}%"></i></div>`;
  const nomDomaine = (cle) => B.PARTIES[cle[0]].domaines[cle[1]][0];
  const minusculeDe = (t) => t.toLowerCase();
  /** Les titres sont enregistrés en français ; en anglais, on les reconstruit pour l'affichage. */
  function titreSeance(s) {
    if (B.langue === 'fr') return s.titre;
    if (s.chapitre && C.parId.has(s.chapitre)) return `Quiz: ${C.parId.get(s.chapitre).titre}`;
    if (s.type === 'erreurs') return 'Review of my mistakes';
    const m = /^Partie ([123]), (.+)$/.exec(s.titre);
    if (!m) return s.titre;
    const fixe = { 'examen complet': 'full exam', 'examen court': 'short exam', entraînement: 'practice' }[m[2]];
    const dom = Object.keys(B.PARTIES[m[1]].domaines).find((k) => B.avec('fr', () => minusculeDe(nomDomaine(m[1] + k))) === m[2]);
    return `Part ${m[1]}, ${fixe || (dom ? minusculeDe(nomDomaine(m[1] + dom)) : m[2])}`;
  }
  const jour = (t) => new Date(t).toLocaleDateString(T('fr-FR', 'en-US'), { day: 'numeric', month: 'short', year: 'numeric' });

  /* ---------- Niveau ---------- */
  /** Réussite récente par domaine : les 60 dernières réponses de chaque domaine, environ. */
  function niveauDomaine(cle) {
    let total = 0;
    let justes = 0;
    for (const h of d.historique) {
      const x = h.domaines[cle];
      if (!x || h.type === 'erreurs') continue;
      total += x.total;
      justes += x.justes;
      if (total >= 60) break;
    }
    return total ? { total, pc: Math.round((justes / total) * 100) } : null;
  }
  /** Moyenne pondérée par les poids officiels. Nulle tant qu'un domaine n'a pas été travaillé. */
  function niveauPartie(p) {
    let somme = 0;
    for (const [dom, [, poids]] of Object.entries(B.PARTIES[p].domaines)) {
      const n = niveauDomaine(p + dom);
      if (!n) return null;
      somme += n.pc * poids;
    }
    return Math.round(somme / 100);
  }
  const erreurs = (p) => Object.keys(d.stats).filter((id) => d.stats[id][1] && B.parId.has(id) && (!p || B.parId.get(id).partie === p));

  /* ---------- Écrans ---------- */
  let ecran = 'accueil';
  let detail = null; // séance affichée dans l'écran Résultats
  const ecrans = {
    accueil() {
      const maitrises = C.chapitres.filter((c) => etat(c).maitrise).length;
      const s = d.enCours;
      const c = prochain();
      const dues = cartesDues().length;
      const jours = d.examen ? Math.ceil((dateLocale(d.examen) - Date.now()) / 864e5) : null;
      const restants = C.chapitres.length - maitrises;
      entete(`<h1>${T('CIA Prépa complète', 'CIA Complete Prep')}</h1><p class="doux" style="margin-top:8px">${T(`${maitrises} chapitre${s1(maitrises)} maîtrisé${s1(maitrises)} sur ${C.chapitres.length}`, `${maitrises} of ${C.chapitres.length} chapters mastered`)}</p><div class="avance"><i style="width:${(maitrises / C.chapitres.length) * 100}%"></i></div>`);
      return `${s ? `<section class="reprise"><h3>${T('Séance en cours : ', 'Session in progress: ')}${esc(titreSeance(s))}</h3><p>${s.items.filter((x) => x.reponse != null).length} ${T('réponses sur', 'answers out of')} ${s.items.length}.${s.limite ? T(' Le temps continue de courir.', ' The clock is still running.') : ''}</p><div class="btns"><button class="btn" data-action="reprendre">${T('Reprendre', 'Resume')}</button></div></section>` : ''}
        ${c ? `<section><p class="doux">${etat(c).lu ? T('À poursuivre', 'To continue') : T('Prochain chapitre', 'Next chapter')}</p><h2>${esc(c.titre)}</h2><p>${T('Partie', 'Part')} ${c.partie}, ${esc(nomDomaine(c.partie + c.domaine).toLowerCase())}. ${c.minutes} ${T('min de lecture', 'min read')}.</p><div class="btns" style="margin-top:14px"><button class="btn" data-chapitre="${c.id}">${etat(c).lu ? T('Continuer', 'Continue') : T('Lire le chapitre', 'Read the chapter')}</button>${dues ? `<button class="btn clair" data-aller="cartes">${T(`Réviser ${dues} carte${s1(dues)}`, `Review ${dues} card${ses(dues)}`)}</button>` : ''}</div></section>`
          : `<section class="reprise"><h3>${T('Tous les chapitres sont maîtrisés', 'All chapters are mastered')}</h3><p>${T('Entretenez votre niveau avec les examens blancs et les cartes.', 'Keep your level up with mock exams and flashcards.')}</p></section>`}
        <section><h2>${T(`Avancement`, `Progress`)}</h2>${[1, 2, 3].map((p) => {
          const l = C.chapitres.filter((x) => x.partie === p);
          const m = l.filter((x) => etat(x).maitrise).length;
          const n = niveauPartie(p);
          return `<button class="rang ouvrir" data-partie="${p}"><span><span>${T('Partie', 'Part')} ${p}<small>${esc(B.PARTIES[p].nom)}</small></span><b>${m} ${T('sur', 'of')} ${l.length}</b></span><span class="barre sans"><i style="width:${(m / l.length) * 100}%"></i></span>${n === null ? '' : `<small>${T('Niveau aux questions : ', 'Question level: ')}${pct(n)}</small>`}</button>`;
        }).join('')}</section>
        <section class="formulaire"><h2 style="margin:0">${T(`Mon calendrier`, `My schedule`)}</h2><label>${T(`Date de mon examen`, `My exam date`)}<input id="c-date" type="date" value="${esc(d.examen)}"></label>
          <p>${jours === null ? T('Indiquez une date pour connaître le rythme à tenir.', 'Enter a date to see the pace you need.') : jours <= 0 ? T('Cette date est passée. Indiquez votre prochaine échéance.', 'This date has passed. Enter your next exam date.') : restants ? T(`Il reste ${jours} jour${s1(jours)}. Pour finir les ${restants} chapitres et garder un cinquième du temps pour les examens blancs, visez ${rythme(restants, jours)}.`, `${jours} day${ses(jours)} left. To finish the ${restants} remaining chapters and keep one fifth of the time for mock exams, aim for ${rythme(restants, jours)}.`) : T(`Il reste ${jours} jours, à consacrer aux examens blancs.`, `${jours} days left, to be spent on mock exams.`)}</p></section>
        <section class="texte"><h2 style="margin:0">${T(`La méthode`, `The method`)}</h2><p>${T(`<b>Lire</b> le chapitre, <b>restituer</b> de mémoire sans regarder, puis passer le <b>quiz</b>. Un chapitre est maîtrisé à ${OBJECTIF} % en restitution et au quiz. Les cartes entretiennent la mémoire, les examens blancs mesurent le niveau.`, `<b>Read</b> the chapter, <b>recall</b> it from memory without looking, then take the <b>quiz</b>. A chapter is mastered at ${OBJECTIF}% in both recall and quiz. Flashcards keep your memory fresh, and mock exams measure your level.`)}</p><div class="btns"><button class="btn clair" data-aller="reglages">${T(`À propos et sauvegarde`, `About and backup`)}</button></div></section>`;
    },
    cours() {
      entete(`<h1>${T('Cours', 'Course')}</h1><p class="doux" style="margin-top:8px">${T(`${C.chapitres.length} chapitres selon le programme officiel des trois parties`, `${C.chapitres.length} chapters based on the official syllabus for the three parts`)}</p>`);
      return `<section class="formulaire"><label>${T('Partie', 'Part')}<select id="k-partie">${[1, 2, 3].map((p) => `<option value="${p}"${p === partieCours ? ' selected' : ''}>${T(`Partie ${p} : `, `Part ${p}: `)}${esc(B.PARTIES[p].nom)}</option>`).join('')}</select></label>
        <label>${T(`Chercher dans tous les cours`, `Search all chapters`)}<input id="k-recherche" type="search" placeholder="${T(`Exemple : risque résiduel`, `Example: residual risk`)}" value="${esc(recherche)}"></label></section><section id="k-liste">${listeCours()}</section>`;
    },
    chapitre: afficherChapitre,
    cartes: afficherCartes,
    examens() {
      entete(`<h1>${T('Examens blancs', 'Mock exams')}</h1><p class="doux" style="margin-top:8px">${NB()} ${T('questions, au format et aux poids officiels', 'questions, in the official format and weighting')}</p>`);
      const e = erreurs().length;
      return `<section><h2>${T(`Passer un examen blanc`, `Take a mock exam`)}</h2><div class="parties">${[1, 2, 3].map((p) => {
          const P = B.PARTIES[p];
          const n = niveauPartie(p);
          return `<article class="partie"><div class="tete"><div><h3>${T('Partie', 'Part')} ${p}</h3><p class="doux">${esc(P.nom)}</p></div>${n === null ? '' : `<span class="note" aria-label="${T('Niveau estimé', 'Estimated level')} ${pct(n)}">${pct(n)}</span>`}</div>
            ${n === null ? '' : `${barre(n)}<p class="doux">${T(`Niveau récent. Le trait marque votre objectif de ${OBJECTIF} %.`, `Recent level. The line marks your ${OBJECTIF}% goal.`)}</p>`}
            <div class="btns"><button class="btn" data-examen="${p}" data-n="${P.questions}">${T(`Complet : ${P.questions} questions, ${duree(P.minutes * 60000).slice(0, 4).replace(':', ' h ')}`, `Full: ${P.questions} questions, ${P.minutes} min`)}</button><button class="btn clair" data-examen="${p}" data-n="25">${T(`Court : 25 questions, 30 min`, `Short: 25 questions, 30 min`)}</button></div></article>`;
        }).join('')}</div></section>
        <section class="formulaire"><h2 style="margin:0">${T(`S'entraîner sans limite de temps`, `Practice with no time limit`)}</h2><p class="doux">${T(`Correction et explication après chaque réponse.`, `Correction and explanation after each answer.`)}</p>
          <label>${T('Partie', 'Part')}<select id="c-partie">${[1, 2, 3].map((p) => `<option value="${p}">${T(`Partie ${p} : `, `Part ${p}: `)}${esc(B.PARTIES[p].nom)}</option>`).join('')}</select></label>
          <label>${T('Domaine', 'Domain')}<select id="c-domaine"></select></label>
          <label>${T(`Nombre de questions`, `Number of questions`)}<select id="c-nombre">${[10, 20, 30, 50].map((n) => `<option${n === 20 ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
          <div class="btns"><button class="btn" data-action="entrainer">${T('Commencer', 'Start')}</button></div></section>
        <section class="reprise"><h3>${T('Revoir mes erreurs', 'Review my mistakes')}</h3><p>${e ? T(`${e} question${s1(e)} à retravailler. Une bonne réponse la retire de la liste.`, `${e} question${ses(e)} to work on again. A correct answer removes it from the list.`) : T('Aucune erreur à revoir pour le moment.', 'No mistakes to review for now.')}</p><div class="btns"><button class="btn" data-action="erreurs"${e ? '' : ' disabled'}>${T('Revoir', 'Review')} ${Math.min(e, 20) || ''}</button></div></section>`;
    },
    historique() {
      entete(`<h1>${T('Résultats', 'Results')}</h1>`);
      if (!d.historique.length) return `<section class="reprise"><p>${T('Vos scores apparaîtront ici après votre première séance.', 'Your scores will appear here after your first session.')}</p><div class="btns"><button class="btn" data-aller="examens">${T('Choisir un examen', 'Choose an exam')}</button></div></section>`;
      return `<section><h2>${T(`Niveau par domaine`, `Level by domain`)}</h2><p class="doux">${T(`Vos réponses récentes. Le trait marque ${OBJECTIF} %.`, `Your recent answers. The line marks ${OBJECTIF}%.`)}</p>${[1, 2, 3].map((p) => {
        const lignes = Object.keys(B.PARTIES[p].domaines).map((k) => [p + k, niveauDomaine(p + k)]).filter((x) => x[1]);
        return lignes.length ? `<h3 style="margin-top:20px">${T('Partie', 'Part')} ${p}</h3>${lignes.map(([c, n]) => rangDomaine(c, n.pc, `${n.total} ${T('rép.', 'ans.')}`)).join('')}` : '';
      }).join('')}</section>
      <section><h2>${T('Séances', 'Sessions')}</h2><ul class="lignes">${d.historique.map((h, i) => `<li><button class="ligne" data-seance="${i}"><span>${esc(titreSeance(h))}<small>${jour(h.fin)}, ${duree(h.duree)}, ${h.total} questions</small></span><b>${pct(h.pourcent)}</b></button></li>`).join('')}</ul></section>`;
    },
    reglages() {
      const c = {};
      const notions = new Set();
      B.questions.forEach((q) => { c[q.nature] = (c[q.nature] || 0) + 1; notions.add(q.cle); });
      const n = nombre;
      const mots = n(Math.round(C.chapitres.reduce((t, x) => t + x.mots, 0) / 1000) * 1000);
      entete(`<h1>${T('À propos', 'About')}</h1>`);
      return `<section class="texte"><h2>${T(`Le cours`, `The course`)}</h2>
          <p>${T(`${C.chapitres.length} chapitres, soit environ ${mots} mots, écrits d'après le programme officiel 2025 des trois parties et les Normes internationales d'audit interne en vigueur depuis janvier 2025.`, `${C.chapitres.length} chapters, about ${mots} words, written from the official 2025 syllabus for the three parts and the Global Internal Audit Standards effective since January 2025.`)}</p>
          <p>${T(`Les textes et les questions sont originaux. Ils ont été rédigés avec une IA, en français et en anglais, et n'ont pas été relus par un formateur certifié. Pour la formulation exacte d'une norme, lisez le texte officiel de l'IIA, gratuit sur son site.`, `The texts and questions are original. They were written with AI in French and English and have not been reviewed by a certified trainer. For the exact wording of a standard, read the IIA's official text, free on its website.`)}</p></section>
        <section class="texte"><h2>${T(`La banque de questions`, `The question bank`)}</h2>
          <p>${T(`${NB()} questions originales sur ${n(notions.size)} notions : ${n(c.cas)} mises en situation, ${n(c.definition)} définitions, ${n(c.enonce)} énoncés à juger, ${n(c.calcul)} calculs et ${n(c.decision)} cas de décision.`, `${NB()} original questions on ${n(notions.size)} concepts: ${n(c.cas)} scenarios, ${n(c.definition)} definitions, ${n(c.enonce)} statements to judge, ${n(c.calcul)} calculations, and ${n(c.decision)} decision cases.`)}</p>
          <p>${T(`Une même notion est donc abordée sous plusieurs angles. Un examen blanc n'interroge jamais deux fois la même et limite les définitions à 15 %.`, `Each concept is therefore approached from several angles. A mock exam never tests the same one twice and limits definitions to 15%.`)}</p>
          <p>${T(`Ce ne sont pas de vraies questions de l'examen, qui sont confidentielles. En cas de doute, les Normes de l'IIA font foi.`, `These are not real exam questions, which are confidential. If in doubt, the IIA Standards prevail.`)}</p></section>
        <section class="texte"><h2>${T(`Le score`, `The score`)}</h2><p>${T(`L'examen réel est noté de 250 à 750 et se réussit à 600. L'IIA ne publie pas la conversion en pourcentage. L'objectif de ${OBJECTIF} % affiché ici est un repère de prudence, pas une prédiction.`, `The real exam is scored from 250 to 750, and the passing score is 600. The IIA does not publish the conversion to a percentage. The ${OBJECTIF}% goal shown here is a cautious benchmark, not a prediction.`)}</p></section>
        <section class="texte"><h2>${T('Le chronomètre', 'The timer')}</h2><p>${T(`En examen blanc, le temps court même si vous fermez l'application, comme dans la salle. À l'entraînement, il s'arrête quand vous la quittez.`, `In a mock exam, time keeps running even if you close the app, as in the exam room. In practice, it stops when you leave.`)}</p></section>
        <section class="texte"><h2>${T(`Mes données`, `My data`)}</h2><p>${T(`Votre progression reste sur cet appareil. Supprimer l'icône de l'écran d'accueil peut l'effacer. Exportez-les pour les garder ou les transférer.`, `Your progress stays on this device. Deleting the Home Screen icon may erase it. Export your data to keep or transfer it.`)}</p>
          <div class="btns">${integre ? '' : `<button class="btn clair" data-action="exporter">${T('Exporter', 'Export')}</button>`}<button class="btn clair" data-action="importer">${T('Restaurer', 'Restore')}</button><button class="btn danger" data-action="effacer">${T('Tout effacer', 'Erase all')}</button></div><input id="fichier" type="file" accept=".json,application/json" hidden></section>
        <p class="doux">${T(`Application indépendante, sans lien avec l'IIA ni avec un éditeur de préparation. CIA et Certified Internal Auditor sont des marques de The Institute of Internal Auditors.`, `Independent app, not affiliated with the IIA or any exam prep publisher. CIA and Certified Internal Auditor are trademarks of The Institute of Internal Auditors.`)}</p>`;
    },
    seance: afficherSeance,
  };
  const rangDomaine = (cle, pc, detail) => `<div class="rang"><div><span>${esc(nomDomaine(cle))} <span class="doux" style="white-space:nowrap">${esc(detail)}</span></span><b>${pct(pc)}</b></div>${barre(pc)}</div>`;

  function aller(e) {
    if (ecran === 'seance') enregistrer();
    ecran = e;
    detail = null;
    document.body.classList.toggle('seance', e === 'seance');
    $('navigation').hidden = e === 'seance';
    $('vue').innerHTML = ecrans[e]();
    document.querySelectorAll('nav [data-aller]').forEach((b) => (b.dataset.aller === (e === 'chapitre' ? 'cours' : e) ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')));
    if (e === 'examens') remplirDomaines();
    if (e === 'seance') horloge();
    window.scrollTo(0, 0);
  }
  /** Titre de la page et barre de navigation, qui ne sont pas redessinés à chaque écran. */
  function habiller() {
    document.documentElement.lang = B.langue;
    document.title = T('CIA Prépa complète', 'CIA Complete Prep');
    $('navigation').setAttribute('aria-label', T('Navigation principale', 'Main navigation'));
    document.querySelectorAll('nav [data-en]').forEach((b) => { b.lastChild.textContent = T(b.dataset.fr, b.dataset.en); });
  }
  /** Change de langue en restant au même endroit : même écran, même question, même hauteur. */
  function changerLangue(l) {
    if (l === B.langue) return;
    compter();
    const y = window.scrollY;
    const vu = detail;
    const coches = [...$('vue').querySelectorAll('.points')].map((z) => (z.hidden ? null : [...z.querySelectorAll('input')].map((x) => x.checked)));
    const choix = ['c-partie', 'c-domaine', 'c-nombre'].map((id) => $(id)?.value);
    B.langue = l;
    d.langue = l;
    recherche = '';
    enregistrer();
    habiller();
    $('message').hidden = true;
    if (vu) resultat(vu.i, vu.filtre);
    else aller(ecran);
    coches.forEach((c, i) => {
      if (!c) return;
      comparer(i);
      $('vue').querySelectorAll(`[data-rappel="${i}"] .points input`).forEach((x, k) => { x.checked = c[k]; });
    });
    if ($('c-partie')) {
      $('c-partie').value = choix[0];
      remplirDomaines();
      $('c-domaine').value = choix[1];
      $('c-nombre').value = choix[2];
    }
    window.scrollTo(0, y);
    $('entete').querySelector(`[data-langue="${l}"]`).focus({ preventScroll: true });
  }
  function remplirDomaines() {
    const p = $('c-partie').value;
    $('c-domaine').innerHTML = `<option value="">${T(`Tous les domaines`, `All domains`)}</option>${Object.entries(B.PARTIES[p].domaines).map(([k, [nom, poids]]) => `<option value="${k}">${esc(nom)} (${pct(poids)})</option>`).join('')}`;
  }

  /* ---------- Chapitres ---------- */
  let partieCours = 1;
  let recherche = '';
  let chap = null;
  let etape = 'lire';
  const suivi = (id) => (d.cours[id] ??= {});
  function etat(c) {
    const x = d.cours[c.id] || {};
    return { ...x, maitrise: Boolean(x.lu) && x.restitution >= OBJECTIF && x.quiz >= OBJECTIF };
  }
  const prochain = () => C.chapitres.find((c) => !etat(c).maitrise);
  const dateLocale = (s) => { const [a, m, j] = s.split('-').map(Number); return new Date(a, m - 1, j).getTime(); };
  function rythme(chapitres, jours) {
    const semaine = Math.ceil(chapitres / Math.max(1, (jours * 0.8) / 7));
    return semaine > 14 ? `${Math.ceil(chapitres / Math.max(1, jours * 0.8))} ${T('chapitres par jour', 'chapters per day')}` : T(`${semaine} chapitre${s1(semaine)} par semaine`, `${semaine} chapter${ses(semaine)} per week`);
  }
  const gras = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

  function listeCours() {
    const q = C.sans(recherche.trim());
    const texte = (c) => C.sans([c.titre, ...c.blocs.map((b) => b.texte), ...c.themes.flatMap((t) => (t.membres || []).map((m) => `${m.nom} ${m.definition}`))].join(' ').replace(/\*\*/g, ''));
    const liste = C.chapitres.filter((c) => (q ? texte(c).includes(q) : c.partie === partieCours));
    if (!liste.length) return `<p class="doux">${T('Aucun chapitre ne contient ces mots.', 'No chapter contains these words.')}</p>`;
    let groupe = '';
    return liste.map((c) => {
      const e = etat(c);
      const g = c.partie + c.domaine;
      const titre = g === groupe ? '' : `${groupe ? '</ul>' : ''}<h3 class="domaine">${q ? T(`Partie ${c.partie} : `, `Part ${c.partie}: `) : ''}${esc(nomDomaine(g))} <span class="doux">${pct(B.PARTIES[c.partie].domaines[c.domaine][1])}</span></h3><ul class="lignes">`;
      groupe = g;
      const detail = e.maitrise ? T('Maîtrisé', 'Mastered') : [e.lu ? T('Lu', 'Read') : `${c.minutes} ${T('min de lecture', 'min read')}`, e.restitution !== undefined ? `${T('restitution', 'recall')} ${pct(e.restitution)}` : '', e.quiz !== undefined ? `quiz ${pct(e.quiz)}` : ''].filter(Boolean).join(', ');
      return `${titre}<li><button class="ligne" data-chapitre="${c.id}"><span>${C.chapitres.indexOf(c) + 1}. ${esc(c.titre)}<small>${detail}</small></span>${e.maitrise ? '<svg class="vert" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l5 5 9-11"/></svg>' : ''}</button></li>`;
    }).join('') + '</ul>';
  }

  function afficherChapitre() {
    const c = chap;
    const e = etat(c);
    entete(`<p class="doux">${T('Partie', 'Part')} ${c.partie}, ${esc(nomDomaine(c.partie + c.domaine).toLowerCase())}</p><h1 class="moyen">${esc(c.titre)}</h1>`);
    const onglet = (k, t, fait) => `<button data-etape="${k}" aria-pressed="${etape === k}">${t}${fait ? '<small>' + fait + '</small>' : ''}</button>`;
    const onglets = `<div class="onglets">${onglet('lire', T('Lire', 'Read'), e.lu ? T('Fait', 'Done') : `${c.minutes} min`)}${onglet('restituer', T('Restituer', 'Recall'), e.restitution !== undefined ? pct(e.restitution) : T('De mémoire', 'From memory'))}${onglet('quiz', 'Quiz', e.quiz !== undefined ? pct(e.quiz) : '15 questions')}</div>`;
    return onglets + ({ lire: lecture, restituer: restitution, quiz: preparationQuiz })[etape](c, e);
  }

  function lecture(c) {
    const familles = c.themes.filter((t) => t.membres);
    const justes = c.themes.filter((t) => t.vrais);
    return `<article class="lecture">${c.blocs.map((b) => (b.type === 'titre' ? `<h2>${esc(b.texte)}</h2>` : b.type === 'exemple' ? `<div class="encart"><b>${T('Exemple', 'Example')}</b><p>${gras(b.texte)}</p></div>` : b.type === 'piege' ? `<div class="encart piege"><b>${T(`Piège d'examen`, `Exam trap`)}</b><p>${gras(b.texte)}</p></div>` : `<p>${gras(b.texte)}</p>`)).join('')}
      ${familles.length ? `<h2>${T(`Notions à maîtriser`, `Concepts to master`)}</h2><p>${T(`Pour chacune : la définition, puis une situation qui permet de la reconnaître.`, `For each one: the definition, then a situation that helps you recognize it.`)}</p>${familles.map((t) => `<dl class="notions">${t.membres.map((m) => `<div><dt>${esc(m.nom)}</dt><dd>${esc(m.definition)}.<small>${esc(m.cas[0])}</small></dd></div>`).join('')}</dl>`).join('')}` : ''}
      ${justes.map((t) => `<h2>${T('Vrai ou faux : ', 'True or false: ')}${esc(t.titre)}</h2><h3>${T(`Ce qui est exact`, `What is correct`)}</h3><ul>${t.vrais.map((v) => `<li>${esc(v)}</li>`).join('')}</ul><h3>${T(`Les idées fausses`, `Misconceptions`)}</h3><ul>${t.faux.map(([f, p]) => `<li>${T(`« ${esc(f)} »`, `“${esc(f)}”`)} <span class="doux">${T('Faux : ', 'False: ')}${esc(B.minuscule(p))}</span></li>`).join('')}</ul>`).join('')}</article>
      <div class="btns"><button class="btn" data-action="lu">${T(`J'ai lu, je restitue`, `I have read it, start recall`)}</button></div>`;
  }

  function restitution(c, e) {
    const b = e.brouillons || {};
    return `<p>${T(`Fermez le livre. Écrivez ou dictez ce dont vous vous souvenez, puis comparez avec les points attendus.`, `Close the book. Write or dictate what you remember, then compare it with the expected points.`)}</p>
      ${c.rappels.map((r, i) => `<section class="rappel" data-rappel="${i}"><h3>${esc(r.question)}</h3><label>${T(`Ma réponse`, `My answer`)}<textarea id="r-${i}" rows="4">${esc(b[i] || '')}</textarea></label><div class="btns"><button class="btn clair" data-comparer="${i}">${T('Comparer', 'Compare')}</button></div><div class="points" hidden></div></section>`).join('')}
      <div class="btns"><button class="btn" data-action="valider">${T(`Enregistrer ma restitution`, `Save my recall`)}</button></div>`;
  }
  function comparer(i) {
    const zone = $('vue').querySelector(`[data-rappel="${i}"] .points`);
    const texte = $(`r-${i}`).value;
    zone.innerHTML = `<p class="doux">${T(`Les points repérés dans votre texte sont cochés. Corrigez vous-même : cochez seulement ce que vous aviez vraiment dit.`, `The points found in your text are checked. Correct it yourself: check only what you really said.`)}</p>${chap.rappels[i].points.map((p) => `<label class="coche"><input type="checkbox"${C.present(p, texte) ? ' checked' : ''}><span>${esc(p[0].toUpperCase() + p.slice(1))}</span></label>`).join('')}`;
    zone.hidden = false;
  }
  function validerRestitution() {
    const zones = [...$('vue').querySelectorAll('.points')];
    const manque = zones.findIndex((z) => z.hidden);
    if (manque >= 0) {
      zones[manque].closest('section').scrollIntoView({ block: 'center' });
      return dire(T(`Comparez d'abord votre réponse à la question ${manque + 1}.`, `First compare your answer to question ${manque + 1}.`));
    }
    const cases = [...$('vue').querySelectorAll('.coche input')];
    const pc = Math.round((cases.filter((x) => x.checked).length / cases.length) * 100);
    const s = suivi(chap.id);
    s.lu ??= Date.now();
    s.restitution = pc;
    delete s.brouillons;
    enregistrer();
    demander(T(`Restitution : ${pc} %`, `Recall: ${pc}%`), `<p>${pc >= OBJECTIF ? T('Vous restituez l\'essentiel du chapitre. Passez au quiz.', 'You recall the essentials of the chapter. Move on to the quiz.') : T('Il manque des points importants. Relisez le chapitre, puis recommencez la restitution, demain si possible.', 'Some important points are missing. Read the chapter again, then repeat the recall, tomorrow if possible.')}</p>`, pc >= OBJECTIF
      ? [[T('Passer au quiz', 'Take the quiz'), quizChapitre], [T('Plus tard', 'Later'), () => aller('chapitre'), 'clair']]
      : [[T('Relire', 'Read again'), () => ouvrir(chap, 'lire')], [T('Passer au quiz quand même', 'Take the quiz anyway'), quizChapitre, 'clair']]);
  }
  function preparationQuiz(c, e) {
    return `<section class="reprise"><h3>${T(`Quiz du chapitre`, `Chapter quiz`)}</h3><p>${T(`15 questions tirées des ${c.questions.length} de ce chapitre, avec correction immédiate. Les questions jamais vues passent en premier.`, `15 questions drawn from the ${c.questions.length} in this chapter, with immediate correction. Questions you have never seen come first.`)}</p>${e.quiz !== undefined ? `<p>${T('Dernier résultat : ', 'Last result: ')}<b>${pct(e.quiz)}</b>.</p>` : ''}<div class="btns"><button class="btn" data-action="quiz">${T('Commencer', 'Start')}</button></div></section>`;
  }
  const quizChapitre = () => lancer({ type: 'entrainement', chapitre: chap.id, titre: `Quiz : ${chap.textes.fr.titre}`, limite: null, items: B.composerParmi(chap.questions, 15, vues()) });
  function ouvrir(c, e) {
    chap = c;
    const x = etat(c);
    etape = e || (!x.lu ? 'lire' : !(x.restitution >= OBJECTIF) ? 'restituer' : 'quiz');
    aller('chapitre');
  }

  /* ---------- Cartes mémoire ---------- */
  // Une carte sue passe à la boîte suivante et revient plus tard ; une carte oubliée revient demain.
  const DELAIS = [0, 1, 3, 7, 16, 35];
  const toutes = C.cartes(C.chapitres);
  const minuit = () => new Date().setHours(0, 0, 0, 0);
  const cartesDues = () => toutes.filter((k) => d.cartes[k.cle] && d.cartes[k.cle][1] <= minuit());
  let paquet = [];
  let retournee = false;
  function nouveauPaquet() {
    const nouvelles = toutes.filter((k) => !d.cartes[k.cle] && etat(k.chapitre).lu);
    paquet = [...B.melanger(cartesDues()).slice(0, 30), ...B.melanger(nouvelles).slice(0, 10)];
    retournee = false;
  }
  function afficherCartes() {
    const sues = Object.values(d.cartes).filter((x) => x[0] >= 4).length;
    entete(`<h1>${T('Cartes mémoire', 'Flashcards')}</h1><p class="doux" style="margin-top:8px">${T(`${sues} notion${s1(sues)} bien ancrée${s1(sues)} sur ${toutes.length}`, `${sues} of ${toutes.length} concepts well learned`)}</p>`);
    if (!paquet.length) nouveauPaquet();
    const k = paquet[0];
    if (!k) return `<section class="reprise"><h3>${T(`Rien à réviser aujourd'hui`, `Nothing to review today`)}</h3><p>${T(`Les cartes viennent des chapitres que vous avez lus. Elles reviennent après 1, 3, 7, 16 puis 35 jours.`, `Cards come from the chapters you have read. They come back after 1, 3, 7, 16, and then 35 days.`)}</p><div class="btns"><button class="btn" data-aller="cours">${T(`Lire un chapitre`, `Read a chapter`)}</button></div></section>`;
    return `<p class="doux">${T(`${paquet.length} carte${s1(paquet.length)} à voir`, `${paquet.length} card${ses(paquet.length)} to go`)}</p>
      <section class="carte"><p class="doux">${esc(k.chapitre.titre)}</p><h2>${esc(k.nom)}</h2>${retournee ? `<p>${esc(k.definition)}.</p><p class="doux">${esc(k.exemple)}</p>` : `<p>${T('Donnez la définition à voix haute, avec un exemple.', 'Say the definition aloud, with an example.')}</p>`}</section>
      <div class="btns">${retournee ? `<button class="btn" data-carte="1">${T('Je savais', 'I knew it')}</button><button class="btn clair" data-carte="0">${T('À revoir', 'Review again')}</button>` : `<button class="btn" data-action="retourner">${T('Voir la réponse', 'Show the answer')}</button>`}</div>`;
  }
  function noterCarte(su) {
    const k = paquet.shift();
    const boite = su ? Math.min(5, (d.cartes[k.cle]?.[0] || 0) + 1) : 1;
    d.cartes[k.cle] = [boite, new Date(minuit()).setDate(new Date().getDate() + DELAIS[boite])];
    if (!su) paquet.push(k);
    retournee = false;
    enregistrer();
    if (!paquet.length) dire(T('Paquet terminé.', 'Deck complete.'));
    aller('cartes');
  }

  /* ---------- Séance ---------- */
  function lancer(s) {
    const demarrer = () => {
      d.enCours = { ...s, debut: Date.now(), cumul: 0, index: 0, items: s.items.map((x) => ({ ...x, reponse: null, marque: false, temps: 0 })) };
      dernierTic = Date.now();
      enregistrer();
      aller('seance');
    };
    if (d.enCours) demander(T('Une séance est déjà en cours', 'A session is already in progress'), `<p>${T(`Commencer une nouvelle séance abandonne « ${esc(titreSeance(d.enCours))} », sans score.`, `Starting a new session abandons “${esc(titreSeance(d.enCours))}” without a score.`)}</p>`, [[T('Reprendre l\'ancienne', 'Resume the current one'), reprendre], [T('Commencer la nouvelle', 'Start the new one'), demarrer, 'clair']]);
    else demarrer();
  }
  const vues = () => Object.fromEntries(Object.entries(d.stats).map(([id, x]) => [id, x[0]]));
  function examen(p, n) {
    const complet = n === B.PARTIES[p].questions;
    const minutes = complet ? B.PARTIES[p].minutes : 30;
    demander(T(`Partie ${p}, examen ${complet ? 'complet' : 'court'}`, `Part ${p}, ${complet ? 'full' : 'short'} exam`), `<p>${T(`${n} questions en ${minutes} minutes. Le chronomètre ne s'arrête pas. La correction s'affiche à la fin et une question sans réponse compte comme fausse.`, `${n} questions in ${minutes} minutes. The timer does not stop. Corrections appear at the end, and an unanswered question counts as wrong.`)}</p>`, [
      [T('Démarrer', 'Start'), () => lancer({ type: 'examen', titre: `Partie ${p}, examen ${complet ? 'complet' : 'court'}`, limite: minutes * 60000, items: B.composer({ partie: p, n, vues: vues() }) })],
      [T('Annuler', 'Cancel'), null, 'clair']]);
  }
  function reprendre() {
    dernierTic = Date.now();
    const s = d.enCours;
    if (s.limite && Date.now() - s.debut >= s.limite) return terminer(true);
    aller('seance');
  }

  function blocChoix(q, item, corrige) {
    return `<div class="choix">${item.ordre.map((c, i) => {
      const classe = corrige ? (c === 0 ? 'ok' : c === item.reponse ? 'ko' : '') : '';
      const note = corrige && c === item.reponse && c !== 0 && q.notes[c] ? `<small>${esc(q.notes[c])}</small>` : '';
      const etat = classe === 'ok' ? `<small>${T('Bonne réponse', 'Correct answer')}</small>` : classe === 'ko' ? `<small>${T('Votre réponse', 'Your answer')}</small>` : '';
      return `<button data-choix="${c}" class="${classe}" aria-pressed="${c === item.reponse}"${corrige ? ' disabled' : ''}><span>${'ABCD'[i]}</span><span>${esc(q.choix[c])}${etat}${note}</span></button>`;
    }).join('')}</div>`;
  }

  function afficherSeance() {
    const s = d.enCours;
    const item = s.items[s.index];
    const q = B.parId.get(item.id);
    const immediat = !s.limite;
    const corrige = immediat && item.reponse !== null;
    const dernier = s.index === s.items.length - 1;
    entete(`<div class="chrono"><div><span class="doux">${T('Temps écoulé', 'Elapsed time')}</span><strong id="t-ecoule"></strong></div><div><span class="doux">${s.limite ? T('Temps restant', 'Time left') : T('Cette question', 'This question')}</span><strong id="t-reste"></strong></div></div><div class="avance"><i style="width:${(s.items.filter((x) => x.reponse !== null).length / s.items.length) * 100}%"></i></div>`);
    return `<div class="outils"><button class="btn clair" data-action="grille">Question ${s.index + 1} ${T('sur', 'of')} ${s.items.length}</button><button class="btn clair ${item.marque ? 'marque' : ''}" data-action="marquer" aria-pressed="${item.marque}">${item.marque ? T('Marquée', 'Flagged') : T('Marquer', 'Flag')}</button></div>
      <p class="enonce">${esc(q.enonce)}</p>${blocChoix(q, item, corrige)}
      ${corrige ? `<div class="explication" role="status"><b class="${item.reponse === 0 ? 'vert' : 'rouge'}">${item.reponse === 0 ? T('Exact', 'Correct') : T('Inexact', 'Incorrect')}</b><p>${esc(q.explication)}</p></div>` : ''}
      <div class="pied"><button class="btn clair" data-action="precedent"${s.index ? '' : ' disabled'}>${T(`Précédente`, `Previous`)}</button><button class="btn" data-action="${dernier ? 'finir' : 'suivant'}">${dernier ? T('Terminer', 'Finish') : T('Suivante', 'Next')}</button></div>`;
  }
  function horloge() {
    const s = d.enCours;
    if (ecran !== 'seance' || !s || !$('t-ecoule')) return;
    const t = ecoule(s);
    $('t-ecoule').textContent = duree(t);
    $('t-reste').textContent = duree(s.limite ? s.limite - t : s.items[s.index].temps);
    $('t-reste').className = s.limite && s.limite - t < 5 * 60000 ? 'urgent' : '';
    if (s.limite && t >= s.limite) terminer(true);
  }
  function bouger(i) {
    compter();
    d.enCours.index = i;
    enregistrer();
    aller('seance');
  }
  function repondre(c) {
    compter();
    const s = d.enCours;
    const item = s.items[s.index];
    if (!s.limite && item.reponse !== null) return;
    // En examen, toucher de nouveau le même choix efface la réponse.
    item.reponse = s.limite && item.reponse === c ? null : c;
    enregistrer();
    const y = window.scrollY;
    aller('seance');
    window.scrollTo(0, y);
    if (s.limite) $('vue').querySelector(`[data-choix="${c}"]`).focus({ preventScroll: true });
    else $('vue').querySelector('.explication').scrollIntoView({ block: 'end' });
  }
  function grille() {
    const s = d.enCours;
    demander('Questions', `<p class="doux">${T(`En bleu : répondue. En jaune : marquée.`, `Blue: answered. Yellow: flagged.`)}</p><div class="grille">${s.items.map((x, i) => `<button data-vers="${i}" class="${x.reponse !== null ? 'fait' : ''} ${x.marque ? 'marque' : ''}"${i === s.index ? ' aria-current="true"' : ''}>${i + 1}</button>`).join('')}</div>`, [
      [T('Fermer', 'Close'), null], [T('Terminer la séance', 'Finish the session'), finir, 'clair'], [T('Quitter l\'écran', 'Leave this screen'), () => aller('accueil'), 'clair']]);
    dialogue.querySelectorAll('[data-vers]').forEach((b) => { b.onclick = () => { dialogue.close(); bouger(Number(b.dataset.vers)); }; });
  }
  function finir() {
    const s = d.enCours;
    const vides = s.items.filter((x) => x.reponse === null).length;
    const marquees = s.items.filter((x) => x.marque).length;
    demander(T('Terminer la séance ?', 'Finish the session?'), `<p>${vides ? T(`${vides} question${s1(vides)} sans réponse${s.limite ? `, comptée${s1(vides)} comme fausse${s1(vides)}` : `, qui ne compte${vides > 1 ? 'nt' : ''} pas`}.`, `${vides} unanswered question${ses(vides)}${s.limite ? ', counted as wrong' : ', not counted'}.`) : T('Vous avez répondu à toutes les questions.', 'You have answered all the questions.')}${marquees ? T(` ${marquees} marquée${s1(marquees)} à revoir.`, ` ${marquees} flagged for review.`) : ''}</p>`, [
      [T('Voir mon score', 'See my score'), () => terminer(false)], [T('Continuer', 'Continue'), null, 'clair']]);
  }
  function terminer(horsTemps) {
    compter();
    const s = d.enCours;
    if (!s) return;
    if (dialogue.open) dialogue.close();
    // À l'entraînement, seules les questions traitées comptent.
    const items = s.limite ? s.items : s.items.filter((x) => x.reponse !== null);
    d.enCours = null;
    if (!items.length) { enregistrer(); aller('accueil'); dire(T('Séance fermée sans réponse.', 'Session closed with no answers.')); return; }
    for (const x of items) {
      const st = (d.stats[x.id] ??= [0, 0]);
      st[0]++;
      st[1] = x.reponse === 0 ? 0 : 1;
    }
    const r = B.corriger({ items });
    const t = ecoule(s);
    if (s.chapitre && items.length >= Math.min(10, s.items.length)) {
      const x = suivi(s.chapitre);
      x.lu ??= Date.now();
      x.quiz = r.pourcent;
    }
    d.historique.unshift({ chapitre: s.chapitre, type: s.type, titre: s.titre, fin: s.limite ? s.debut + t : Date.now(), duree: t, horsTemps, ...r,
      items: items.map(({ id, ordre, reponse, temps }) => ({ id, ordre, reponse, temps: Math.round(temps / 1000) })) });
    // Le détail des 20 dernières séances suffit ; les scores sont tous gardés.
    d.historique.forEach((h, i) => { if (i >= 20) delete h.items; });
    enregistrer();
    resultat(0);
  }

  /* ---------- Résultat ---------- */
  function resultat(i, filtre = 'fautes') {
    const h = d.historique[i];
    aller('historique');
    detail = { i, filtre };
    const atteint = h.pourcent >= OBJECTIF;
    const faibles = Object.entries(h.domaines).filter(([, x]) => (x.justes / x.total) * 100 < OBJECTIF).sort((a, b) => a[1].justes / a[1].total - b[1].justes / b[1].total);
    entete(`<p>${esc(titreSeance(h))}, ${jour(h.fin)}</p><p class="score">${pct(h.pourcent)}</p><p>${atteint ? T(`Objectif de ${OBJECTIF} % atteint.`, `${OBJECTIF}% goal reached.`) : T(`Il manque ${OBJECTIF - h.pourcent} points pour atteindre l'objectif de ${OBJECTIF} %.`, `${OBJECTIF - h.pourcent} point${ses(OBJECTIF - h.pourcent)} short of the ${OBJECTIF}% goal.`)}${h.horsTemps ? T(' Le temps était écoulé.', ' Time ran out.') : ''}</p>
      <dl class="chiffres"><div><dt>${T(`Bonnes réponses`, `Correct answers`)}</dt><dd>${h.justes} ${T('sur', 'of')} ${h.total}</dd></div><div><dt>${T('Temps écoulé', 'Elapsed time')}</dt><dd>${duree(h.duree)}</dd></div><div><dt>${T(`Par question`, `Per question`)}</dt><dd>${duree(h.duree / h.total)}</dd></div>${h.vides ? `<div><dt>${T(`Sans réponse`, `Unanswered`)}</dt><dd>${h.vides}</dd></div>` : ''}</dl>`);
    const parChapitre = new Map();
    for (const x of h.items || []) {
      const id = x.reponse !== 0 && B.parId.get(x.id)?.chapitre;
      if (id && C.parId.has(id)) parChapitre.set(id, (parChapitre.get(id) || 0) + 1);
    }
    const relire = [...parChapitre].sort((a, b) => b[1] - a[1]).slice(0, 5);
    const liste = (h.items || []).filter((x) => B.parId.has(x.id) && (filtre === 'toutes' || x.reponse !== 0));
    $('vue').innerHTML = `<section><h2>${T(`Par domaine`, `By domain`)}</h2>${Object.keys(h.domaines).sort().map((c) => rangDomaine(c, Math.round((h.domaines[c].justes / h.domaines[c].total) * 100), `${h.domaines[c].justes} ${T('sur', 'of')} ${h.domaines[c].total}`)).join('')}
        ${faibles.length ? `<p style="margin-top:12px">${T('À travailler en premier : ', 'To work on first: ')}<b>${esc(nomDomaine(faibles[0][0]))}</b>.</p><div class="btns" style="margin-top:12px"><button class="btn" data-cibler="${faibles[0][0]}">${T(`S'entraîner sur ce domaine`, `Practice this domain`)}</button></div>` : ''}</section>
      ${h.chapitre && C.parId.has(h.chapitre) ? `<div class="btns"><button class="btn" data-chapitre="${h.chapitre}">${T(`Retour au chapitre`, `Back to the chapter`)}</button></div>` : relire.length ? `<section><h2>${T(`Chapitres à relire`, `Chapters to read again`)}</h2><ul class="lignes">${relire.map(([id, n]) => `<li><button class="ligne" data-chapitre="${id}" data-vers-etape="lire"><span>${esc(C.parId.get(id).titre)}<small>${T(`${n} faute${s1(n)}`, `${n} mistake${ses(n)}`)}</small></span></button></li>`).join('')}</ul></section>` : ''}
      ${h.items ? `<section style="display:grid;gap:22px"><div class="tete"><h2 style="margin:0">${T('Correction', 'Review')}</h2><button class="btn clair" data-filtre="${filtre === 'toutes' ? 'fautes' : 'toutes'}" data-i="${i}">${filtre === 'toutes' ? T('Seulement les fautes', 'Mistakes only') : T('Tout voir', 'Show all')}</button></div>
        ${liste.map((x) => { const q = B.parId.get(x.id); return `<article class="revue"><p class="doux">${esc(nomDomaine(q.partie + q.domaine))}, ${duree(x.temps * 1000)}${x.reponse === null ? T(', sans réponse', ', unanswered') : ''}</p><p class="enonce">${esc(q.enonce)}</p>${blocChoix(q, x, true)}<div class="explication"><p>${esc(q.explication)}</p></div></article>`; }).join('') || `<p>${T('Aucune faute dans cette séance.', 'No mistakes in this session.')}</p>`}</section>` : `<p class="doux">${T("Le détail de cette ancienne séance n'est plus conservé.", 'The details of this older session are no longer kept.')}</p>`}`;
  }

  /* ---------- Actions ---------- */
  const entrainer = (partie, domaine, n) => lancer({ type: 'entrainement', titre: domaine ? `Partie ${partie}, ${B.avec('fr', () => nomDomaine(partie + domaine)).toLowerCase()}` : `Partie ${partie}, entraînement`, limite: null, items: B.composer({ partie, domaine, n, vues: vues() }) });
  const actions = {
    lu() { suivi(chap.id).lu ??= Date.now(); enregistrer(); ouvrir(chap, 'restituer'); },
    valider: validerRestitution,
    quiz: quizChapitre,
    retourner() { retournee = true; aller('cartes'); },
    reprendre,
    entrainer: () => entrainer(Number($('c-partie').value), $('c-domaine').value, Number($('c-nombre').value)),
    erreurs: () => lancer({ type: 'erreurs', titre: 'Révision de mes erreurs', limite: null, items: B.melanger(erreurs()).slice(0, 20).map((id) => ({ id, ordre: B.melanger([0, 1, 2, 3]) })) }),
    grille, finir,
    suivant: () => bouger(d.enCours.index + 1),
    precedent: () => bouger(d.enCours.index - 1),
    marquer: () => { const x = d.enCours.items[d.enCours.index]; x.marque = !x.marque; bouger(d.enCours.index); },
    exporter() {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(d)], { type: 'application/json' }));
      a.download = 'cia-prepa-sauvegarde.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    },
    importer: () => $('fichier').click(),
    effacer: () => demander(T('Effacer toute votre progression ?', 'Erase all your progress?'), `<p>${T('Progression du cours, cartes, scores et séance en cours seront supprimés de cet appareil, sans retour possible.', 'Course progress, flashcards, scores, and the current session will be deleted from this device. This cannot be undone.')}</p>`, [
      [T('Tout effacer', 'Erase all'), () => { d = { ...vierge(), langue: B.langue }; enregistrer(); aller('accueil'); dire(T('Progression effacée.', 'Progress erased.')); }, 'danger'], [T('Annuler', 'Cancel'), null, 'clair']]),
  };
  function sauvegardeSaine(x) {
    const item = (i) => i && typeof i.id === 'string' && Array.isArray(i.ordre) && [...i.ordre].sort().join() === '0,1,2,3' && (i.reponse === null || [0, 1, 2, 3].includes(i.reponse)) && Number.isFinite(i.temps);
    const cours = Object.values(x.cours || {}).every((c) => c && [c.lu, c.restitution, c.quiz].every((n) => n === undefined || Number.isFinite(n)) && Object.values(c.brouillons || {}).every((t) => typeof t === 'string'));
    const cartes = Object.values(x.cartes || {}).every((c) => Array.isArray(c) && c.length === 2 && c.every(Number.isFinite));
    return valide(x) && cours && cartes && ['', 'fr', 'en', undefined].includes(x.langue) && /^(\d{4}-\d{2}-\d{2})?$/.test(x.examen || '') && Object.values(x.stats).every((s) => Array.isArray(s) && s.every(Number.isFinite)) &&
      x.historique.every((h) => [h.fin, h.duree, h.total, h.justes, h.pourcent].every(Number.isFinite) && typeof h.titre === 'string' && (h.vides === undefined || Number.isFinite(h.vides)) &&
        h.domaines && Object.entries(h.domaines).every(([c, v]) => /^(1[A-D]|2[A-C]|3[A-D])$/.test(c) && Number.isFinite(v.total) && Number.isFinite(v.justes)) && (!h.items || h.items.every(item)));
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || dialogue.contains(b)) return;
    const x = b.dataset;
    if (x.langue) changerLangue(x.langue);
    else if (x.aller) { if (x.aller === 'cartes') paquet = []; aller(x.aller); }
    else if (x.partie) { partieCours = Number(x.partie); recherche = ''; aller('cours'); }
    else if (x.chapitre) ouvrir(C.parId.get(x.chapitre), x.versEtape);
    else if (x.etape) ouvrir(chap, x.etape);
    else if (x.comparer) comparer(Number(x.comparer));
    else if (x.carte) noterCarte(x.carte === '1');
    else if (x.action) actions[x.action]();
    else if (x.examen) examen(Number(x.examen), Number(x.n));
    else if (x.choix) repondre(Number(x.choix));
    else if (x.seance) resultat(Number(x.seance));
    else if (x.filtre) resultat(Number(x.i), x.filtre);
    else if (x.cibler) entrainer(Number(x.cibler[0]), x.cibler[1], 20);
  });
  document.addEventListener('input', (e) => {
    if (e.target.id === 'k-recherche') { recherche = e.target.value; $('k-liste').innerHTML = listeCours(); }
    if (/^r-\d$/.test(e.target.id)) { (suivi(chap.id).brouillons ??= {})[e.target.id.slice(2)] = e.target.value; enregistrer(); }
  });
  document.addEventListener('change', async (e) => {
    if (e.target.id === 'k-partie') { partieCours = Number(e.target.value); recherche = ''; aller('cours'); }
    if (e.target.id === 'c-date') { d.examen = e.target.value; enregistrer(); const y = window.scrollY; aller('accueil'); window.scrollTo(0, y); }
    if (e.target.id === 'c-partie') remplirDomaines();
    if (e.target.id !== 'fichier' || !e.target.files[0]) return;
    try {
      const x = JSON.parse(await e.target.files[0].text());
      if (!sauvegardeSaine(x)) throw new Error();
      demander(T('Restaurer cette sauvegarde ?', 'Restore this backup?'), `<p>${T('Elle remplace la progression présente sur cet appareil.', 'It replaces the progress on this device.')}</p>`, [[T('Restaurer', 'Restore'), () => { d = { ...vierge(), ...x, enCours: null, langue: B.langue }; enregistrer(); aller('historique'); }], [T('Annuler', 'Cancel'), null, 'clair']]);
    } catch { dire(T("Ce fichier n'est pas une sauvegarde de l'application.", "This file is not a backup from this app.")); }
  });
  document.addEventListener('keydown', (e) => {
    if (ecran !== 'seance' || dialogue.open || e.ctrlKey || e.metaKey || e.altKey) return;
    const i = 'abcd'.indexOf(e.key.toLowerCase());
    if (i >= 0) repondre(d.enCours.items[d.enCours.index].ordre[i]);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) enregistrer();
    else { dernierTic = Date.now(); horloge(); }
  });
  window.addEventListener('pagehide', () => { compter(); enregistrer(); });
  let tics = 0;
  setInterval(() => { compter(); horloge(); if (++tics % 20 === 0 && ecran === 'seance') enregistrer(); }, 500);

  // Une mise à jour de la banque peut retirer une question de la séance en cours.
  if (d.enCours && !d.enCours.items?.every((x) => B.parId.has(x.id))) d.enCours = null;
  habiller();
  aller('accueil');
  if ('serviceWorker' in navigator && !integre && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
}

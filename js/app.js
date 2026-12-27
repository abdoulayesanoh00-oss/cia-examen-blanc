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
  const NB = B.questions.length.toLocaleString('fr-FR');

  /* ---------- Données ---------- */
  // stats[id] = [nombre de passages, 1 si la dernière réponse était fausse]
  // cours[id] = { lu, restitution, quiz, brouillons } ; cartes[cle] = [boîte, date de la prochaine révision]
  const vierge = () => ({ version: 1, stats: {}, historique: [], enCours: null, cours: {}, cartes: {}, examen: '' });
  let d = vierge();
  const valide = (x) => x && x.version === 1 && x.stats && typeof x.stats === 'object' && Array.isArray(x.historique);
  try {
    const lu = JSON.parse(localStorage.getItem(CLE));
    if (valide(lu)) d = { ...vierge(), ...lu };
  } catch { /* stockage vide ou indisponible */ }
  function enregistrer() {
    try { localStorage.setItem(CLE, JSON.stringify(d)); } catch { dire("Impossible d'enregistrer sur cet appareil."); }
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
  const entete = (html) => { $('entete').innerHTML = `<div>${html}</div>`; };
  const barre = (pc) => `<div class="barre"><i style="width:${pc}%"></i></div>`;
  const nomDomaine = (cle) => B.PARTIES[cle[0]].domaines[cle[1]][0];
  const jour = (t) => new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });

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
  const ecrans = {
    accueil() {
      const maitrises = C.chapitres.filter((c) => etat(c).maitrise).length;
      const s = d.enCours;
      const c = prochain();
      const dues = cartesDues().length;
      const jours = d.examen ? Math.ceil((dateLocale(d.examen) - Date.now()) / 864e5) : null;
      const restants = C.chapitres.length - maitrises;
      entete(`<h1>CIA Prépa complète</h1><p class="doux" style="margin-top:8px">${maitrises} chapitre${maitrises > 1 ? 's' : ''} maîtrisé${maitrises > 1 ? 's' : ''} sur ${C.chapitres.length}</p><div class="avance"><i style="width:${(maitrises / C.chapitres.length) * 100}%"></i></div>`);
      return `${s ? `<section class="reprise"><h3>Séance en cours : ${esc(s.titre)}</h3><p>${s.items.filter((x) => x.reponse != null).length} réponses sur ${s.items.length}.${s.limite ? ' Le temps continue de courir.' : ''}</p><div class="btns"><button class="btn" data-action="reprendre">Reprendre</button></div></section>` : ''}
        ${c ? `<section><p class="doux">${etat(c).lu ? 'À poursuivre' : 'Prochain chapitre'}</p><h2>${esc(c.titre)}</h2><p>Partie ${c.partie}, ${esc(nomDomaine(c.partie + c.domaine).toLowerCase())}. ${c.minutes} min de lecture.</p><div class="btns" style="margin-top:14px"><button class="btn" data-chapitre="${c.id}">${etat(c).lu ? 'Continuer' : 'Lire le chapitre'}</button>${dues ? `<button class="btn clair" data-aller="cartes">Réviser ${dues} carte${dues > 1 ? 's' : ''}</button>` : ''}</div></section>`
          : '<section class="reprise"><h3>Tous les chapitres sont maîtrisés</h3><p>Entretenez votre niveau avec les examens blancs et les cartes.</p></section>'}
        <section><h2>Avancement</h2>${[1, 2, 3].map((p) => {
          const l = C.chapitres.filter((x) => x.partie === p);
          const m = l.filter((x) => etat(x).maitrise).length;
          const n = niveauPartie(p);
          return `<button class="rang ouvrir" data-partie="${p}"><span><span>Partie ${p}<small>${esc(B.PARTIES[p].nom)}</small></span><b>${m} sur ${l.length}</b></span><span class="barre sans"><i style="width:${(m / l.length) * 100}%"></i></span>${n === null ? '' : `<small>Niveau aux questions : ${n} %</small>`}</button>`;
        }).join('')}</section>
        <section class="formulaire"><h2 style="margin:0">Mon calendrier</h2><label>Date de mon examen<input id="c-date" type="date" value="${esc(d.examen)}"></label>
          <p>${jours === null ? 'Indiquez une date pour connaître le rythme à tenir.' : jours <= 0 ? 'Cette date est passée. Indiquez votre prochaine échéance.' : restants ? `Il reste ${jours} jour${jours > 1 ? 's' : ''}. Pour finir les ${restants} chapitres et garder un cinquième du temps pour les examens blancs, visez ${rythme(restants, jours)}.` : `Il reste ${jours} jours, à consacrer aux examens blancs.`}</p></section>
        <section class="texte"><h2 style="margin:0">La méthode</h2><p><b>Lire</b> le chapitre, <b>restituer</b> de mémoire sans regarder, puis passer le <b>quiz</b>. Un chapitre est maîtrisé à ${OBJECTIF} % en restitution et au quiz. Les cartes entretiennent la mémoire, les examens blancs mesurent le niveau.</p><div class="btns"><button class="btn clair" data-aller="reglages">À propos et sauvegarde</button></div></section>`;
    },
    cours() {
      entete(`<h1>Cours</h1><p class="doux" style="margin-top:8px">${C.chapitres.length} chapitres selon le programme officiel des trois parties</p>`);
      return `<section class="formulaire"><label>Partie<select id="k-partie">${[1, 2, 3].map((p) => `<option value="${p}"${p === partieCours ? ' selected' : ''}>Partie ${p} : ${esc(B.PARTIES[p].nom)}</option>`).join('')}</select></label>
        <label>Chercher dans tous les cours<input id="k-recherche" type="search" placeholder="Exemple : risque résiduel" value="${esc(recherche)}"></label></section><section id="k-liste">${listeCours()}</section>`;
    },
    chapitre: afficherChapitre,
    cartes: afficherCartes,
    examens() {
      entete(`<h1>Examens blancs</h1><p class="doux" style="margin-top:8px">${NB} questions, au format et aux poids officiels</p>`);
      const e = erreurs().length;
      return `<section><h2>Passer un examen blanc</h2><div class="parties">${[1, 2, 3].map((p) => {
          const P = B.PARTIES[p];
          const n = niveauPartie(p);
          return `<article class="partie"><div class="tete"><div><h3>Partie ${p}</h3><p class="doux">${esc(P.nom)}</p></div>${n === null ? '' : `<span class="note" aria-label="Niveau estimé ${n} %">${n} %</span>`}</div>
            ${n === null ? '' : `${barre(n)}<p class="doux">Niveau récent. Le trait marque votre objectif de ${OBJECTIF} %.</p>`}
            <div class="btns"><button class="btn" data-examen="${p}" data-n="${P.questions}">Complet : ${P.questions} questions, ${duree(P.minutes * 60000).slice(0, 4).replace(':', ' h ')}</button><button class="btn clair" data-examen="${p}" data-n="25">Court : 25 questions, 30 min</button></div></article>`;
        }).join('')}</div></section>
        <section class="formulaire"><h2 style="margin:0">S'entraîner sans limite de temps</h2><p class="doux">Correction et explication après chaque réponse.</p>
          <label>Partie<select id="c-partie">${[1, 2, 3].map((p) => `<option value="${p}">Partie ${p} : ${esc(B.PARTIES[p].nom)}</option>`).join('')}</select></label>
          <label>Domaine<select id="c-domaine"></select></label>
          <label>Nombre de questions<select id="c-nombre">${[10, 20, 30, 50].map((n) => `<option${n === 20 ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
          <div class="btns"><button class="btn" data-action="entrainer">Commencer</button></div></section>
        <section class="reprise"><h3>Revoir mes erreurs</h3><p>${e ? `${e} question${e > 1 ? 's' : ''} à retravailler. Une bonne réponse la retire de la liste.` : 'Aucune erreur à revoir pour le moment.'}</p><div class="btns"><button class="btn" data-action="erreurs"${e ? '' : ' disabled'}>Revoir ${Math.min(e, 20) || ''}</button></div></section>`;
    },
    historique() {
      entete('<h1>Résultats</h1>');
      if (!d.historique.length) return '<section class="reprise"><p>Vos scores apparaîtront ici après votre première séance.</p><div class="btns"><button class="btn" data-aller="examens">Choisir un examen</button></div></section>';
      return `<section><h2>Niveau par domaine</h2><p class="doux">Vos réponses récentes. Le trait marque ${OBJECTIF} %.</p>${[1, 2, 3].map((p) => {
        const lignes = Object.keys(B.PARTIES[p].domaines).map((k) => [p + k, niveauDomaine(p + k)]).filter((x) => x[1]);
        return lignes.length ? `<h3 style="margin-top:20px">Partie ${p}</h3>${lignes.map(([c, n]) => rangDomaine(c, n.pc, `${n.total} rép.`)).join('')}` : '';
      }).join('')}</section>
      <section><h2>Séances</h2><ul class="lignes">${d.historique.map((h, i) => `<li><button class="ligne" data-seance="${i}"><span>${esc(h.titre)}<small>${jour(h.fin)}, ${duree(h.duree)}, ${h.total} questions</small></span><b>${h.pourcent} %</b></button></li>`).join('')}</ul></section>`;
    },
    reglages() {
      const c = {};
      const notions = new Set();
      B.questions.forEach((q) => { c[q.nature] = (c[q.nature] || 0) + 1; notions.add(q.cle); });
      const n = (x) => x.toLocaleString('fr-FR');
      entete('<h1>À propos</h1>');
      return `<section class="texte"><h2>Le cours</h2>
          <p>${C.chapitres.length} chapitres, soit environ ${n(Math.round(C.chapitres.reduce((t, x) => t + x.mots, 0) / 1000) * 1000)} mots, écrits d'après le programme officiel 2025 des trois parties et les Normes internationales d'audit interne en vigueur depuis janvier 2025.</p>
          <p>Les textes et les questions sont originaux. Ils ont été rédigés avec une IA et n'ont pas été relus par un formateur certifié. Pour la formulation exacte d'une norme, lisez le texte officiel de l'IIA, gratuit sur son site.</p></section>
        <section class="texte"><h2>La banque de questions</h2>
          <p>${NB} questions originales sur ${n(notions.size)} notions : ${n(c.cas)} mises en situation, ${n(c.definition)} définitions, ${n(c.enonce)} énoncés à juger, ${n(c.calcul)} calculs et ${n(c.decision)} cas de décision.</p>
          <p>Une même notion est donc abordée sous plusieurs angles. Un examen blanc n'interroge jamais deux fois la même et limite les définitions à 15 %.</p>
          <p>Ce ne sont pas de vraies questions de l'examen, qui sont confidentielles. En cas de doute, les Normes de l'IIA font foi.</p></section>
        <section class="texte"><h2>Le score</h2><p>L'examen réel est noté de 250 à 750 et se réussit à 600. L'IIA ne publie pas la conversion en pourcentage. L'objectif de ${OBJECTIF} % affiché ici est un repère de prudence, pas une prédiction.</p></section>
        <section class="texte"><h2>Le chronomètre</h2><p>En examen blanc, le temps court même si vous fermez l'application, comme dans la salle. À l'entraînement, il s'arrête quand vous la quittez.</p></section>
        <section class="texte"><h2>Mes données</h2><p>Votre progression reste sur cet appareil. Supprimer l'icône de l'écran d'accueil peut l'effacer. Exportez-les pour les garder ou les transférer.</p>
          <div class="btns">${integre ? '' : '<button class="btn clair" data-action="exporter">Exporter</button>'}<button class="btn clair" data-action="importer">Restaurer</button><button class="btn danger" data-action="effacer">Tout effacer</button></div><input id="fichier" type="file" accept=".json,application/json" hidden></section>
        <p class="doux">Application indépendante, sans lien avec l'IIA ni avec un éditeur de préparation. CIA et Certified Internal Auditor sont des marques de The Institute of Internal Auditors.</p>`;
    },
    seance: afficherSeance,
  };
  const rangDomaine = (cle, pc, detail) => `<div class="rang"><div><span>${esc(nomDomaine(cle))} <span class="doux" style="white-space:nowrap">${esc(detail)}</span></span><b>${pc} %</b></div>${barre(pc)}</div>`;

  function aller(e) {
    if (ecran === 'seance') enregistrer();
    ecran = e;
    document.body.classList.toggle('seance', e === 'seance');
    $('navigation').hidden = e === 'seance';
    $('vue').innerHTML = ecrans[e]();
    document.querySelectorAll('nav [data-aller]').forEach((b) => (b.dataset.aller === (e === 'chapitre' ? 'cours' : e) ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')));
    if (e === 'examens') remplirDomaines();
    if (e === 'seance') horloge();
    window.scrollTo(0, 0);
  }
  function remplirDomaines() {
    const p = $('c-partie').value;
    $('c-domaine').innerHTML = `<option value="">Tous les domaines</option>${Object.entries(B.PARTIES[p].domaines).map(([k, [nom, poids]]) => `<option value="${k}">${esc(nom)} (${poids} %)</option>`).join('')}`;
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
    return semaine > 14 ? `${Math.ceil(chapitres / Math.max(1, jours * 0.8))} chapitres par jour` : `${semaine} chapitre${semaine > 1 ? 's' : ''} par semaine`;
  }
  const gras = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

  function listeCours() {
    const q = C.sans(recherche.trim());
    const texte = (c) => C.sans([c.titre, ...c.blocs.map((b) => b.texte), ...c.themes.flatMap((t) => (t.membres || []).map((m) => `${m.nom} ${m.definition}`))].join(' ').replace(/\*\*/g, ''));
    const liste = C.chapitres.filter((c) => (q ? texte(c).includes(q) : c.partie === partieCours));
    if (!liste.length) return '<p class="doux">Aucun chapitre ne contient ces mots.</p>';
    let groupe = '';
    return liste.map((c) => {
      const e = etat(c);
      const g = c.partie + c.domaine;
      const titre = g === groupe ? '' : `${groupe ? '</ul>' : ''}<h3 class="domaine">${q ? `Partie ${c.partie} : ` : ''}${esc(nomDomaine(g))} <span class="doux">${B.PARTIES[c.partie].domaines[c.domaine][1]} %</span></h3><ul class="lignes">`;
      groupe = g;
      const detail = e.maitrise ? 'Maîtrisé' : [e.lu ? 'Lu' : `${c.minutes} min de lecture`, e.restitution !== undefined ? `restitution ${e.restitution} %` : '', e.quiz !== undefined ? `quiz ${e.quiz} %` : ''].filter(Boolean).join(', ');
      return `${titre}<li><button class="ligne" data-chapitre="${c.id}"><span>${C.chapitres.indexOf(c) + 1}. ${esc(c.titre)}<small>${detail}</small></span>${e.maitrise ? '<svg class="vert" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l5 5 9-11"/></svg>' : ''}</button></li>`;
    }).join('') + '</ul>';
  }

  function afficherChapitre() {
    const c = chap;
    const e = etat(c);
    entete(`<p class="doux">Partie ${c.partie}, ${esc(nomDomaine(c.partie + c.domaine).toLowerCase())}</p><h1 class="moyen">${esc(c.titre)}</h1>`);
    const onglet = (k, t, fait) => `<button data-etape="${k}" aria-pressed="${etape === k}">${t}${fait ? '<small>' + fait + '</small>' : ''}</button>`;
    const onglets = `<div class="onglets">${onglet('lire', 'Lire', e.lu ? 'Fait' : `${c.minutes} min`)}${onglet('restituer', 'Restituer', e.restitution !== undefined ? `${e.restitution} %` : 'De mémoire')}${onglet('quiz', 'Quiz', e.quiz !== undefined ? `${e.quiz} %` : '15 questions')}</div>`;
    return onglets + ({ lire: lecture, restituer: restitution, quiz: preparationQuiz })[etape](c, e);
  }

  function lecture(c) {
    const familles = c.themes.filter((t) => t.membres);
    const justes = c.themes.filter((t) => t.vrais);
    return `<article class="lecture">${c.blocs.map((b) => (b.type === 'titre' ? `<h2>${esc(b.texte)}</h2>` : b.type === 'exemple' ? `<div class="encart"><b>Exemple</b><p>${gras(b.texte)}</p></div>` : b.type === 'piege' ? `<div class="encart piege"><b>Piège d'examen</b><p>${gras(b.texte)}</p></div>` : `<p>${gras(b.texte)}</p>`)).join('')}
      ${familles.length ? `<h2>Notions à maîtriser</h2><p>Pour chacune : la définition, puis une situation qui permet de la reconnaître.</p>${familles.map((t) => `<dl class="notions">${t.membres.map((m) => `<div><dt>${esc(m.nom)}</dt><dd>${esc(m.definition)}.<small>${esc(m.cas[0])}</small></dd></div>`).join('')}</dl>`).join('')}` : ''}
      ${justes.map((t) => `<h2>Vrai ou faux : ${esc(t.titre)}</h2><h3>Ce qui est exact</h3><ul>${t.vrais.map((v) => `<li>${esc(v)}</li>`).join('')}</ul><h3>Les idées fausses</h3><ul>${t.faux.map(([f, p]) => `<li>« ${esc(f)} » <span class="doux">Faux : ${esc(p[0].toLowerCase() + p.slice(1))}</span></li>`).join('')}</ul>`).join('')}</article>
      <div class="btns"><button class="btn" data-action="lu">J'ai lu, je restitue</button></div>`;
  }

  function restitution(c, e) {
    const b = e.brouillons || {};
    return `<p>Fermez le livre. Écrivez ou dictez ce dont vous vous souvenez, puis comparez avec les points attendus.</p>
      ${c.rappels.map((r, i) => `<section class="rappel" data-rappel="${i}"><h3>${esc(r.question)}</h3><label>Ma réponse<textarea id="r-${i}" rows="4">${esc(b[i] || '')}</textarea></label><div class="btns"><button class="btn clair" data-comparer="${i}">Comparer</button></div><div class="points" hidden></div></section>`).join('')}
      <div class="btns"><button class="btn" data-action="valider">Enregistrer ma restitution</button></div>`;
  }
  function comparer(i) {
    const zone = $('vue').querySelector(`[data-rappel="${i}"] .points`);
    const texte = $(`r-${i}`).value;
    zone.innerHTML = `<p class="doux">Les points repérés dans votre texte sont cochés. Corrigez vous-même : cochez seulement ce que vous aviez vraiment dit.</p>${chap.rappels[i].points.map((p) => `<label class="coche"><input type="checkbox"${C.present(p, texte) ? ' checked' : ''}><span>${esc(p[0].toUpperCase() + p.slice(1))}</span></label>`).join('')}`;
    zone.hidden = false;
  }
  function validerRestitution() {
    const zones = [...$('vue').querySelectorAll('.points')];
    const manque = zones.findIndex((z) => z.hidden);
    if (manque >= 0) {
      zones[manque].closest('section').scrollIntoView({ block: 'center' });
      return dire(`Comparez d'abord votre réponse à la question ${manque + 1}.`);
    }
    const cases = [...$('vue').querySelectorAll('.coche input')];
    const pc = Math.round((cases.filter((x) => x.checked).length / cases.length) * 100);
    const s = suivi(chap.id);
    s.lu ??= Date.now();
    s.restitution = pc;
    delete s.brouillons;
    enregistrer();
    demander(`Restitution : ${pc} %`, `<p>${pc >= OBJECTIF ? 'Vous restituez l\'essentiel du chapitre. Passez au quiz.' : 'Il manque des points importants. Relisez le chapitre, puis recommencez la restitution, demain si possible.'}</p>`, pc >= OBJECTIF
      ? [['Passer au quiz', quizChapitre], ['Plus tard', () => aller('chapitre'), 'clair']]
      : [['Relire', () => ouvrir(chap, 'lire')], ['Passer au quiz quand même', quizChapitre, 'clair']]);
  }
  function preparationQuiz(c, e) {
    return `<section class="reprise"><h3>Quiz du chapitre</h3><p>15 questions tirées des ${c.questions.length} de ce chapitre, avec correction immédiate. Les questions jamais vues passent en premier.</p>${e.quiz !== undefined ? `<p>Dernier résultat : <b>${e.quiz} %</b>.</p>` : ''}<div class="btns"><button class="btn" data-action="quiz">Commencer</button></div></section>`;
  }
  const quizChapitre = () => lancer({ type: 'entrainement', chapitre: chap.id, titre: `Quiz : ${chap.titre}`, limite: null, items: B.composerParmi(chap.questions, 15, vues()) });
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
    entete(`<h1>Cartes mémoire</h1><p class="doux" style="margin-top:8px">${sues} notion${sues > 1 ? 's' : ''} bien ancrée${sues > 1 ? 's' : ''} sur ${toutes.length}</p>`);
    if (!paquet.length) nouveauPaquet();
    const k = paquet[0];
    if (!k) return `<section class="reprise"><h3>Rien à réviser aujourd'hui</h3><p>Les cartes viennent des chapitres que vous avez lus. Elles reviennent après 1, 3, 7, 16 puis 35 jours.</p><div class="btns"><button class="btn" data-aller="cours">Lire un chapitre</button></div></section>`;
    return `<p class="doux">${paquet.length} carte${paquet.length > 1 ? 's' : ''} à voir</p>
      <section class="carte"><p class="doux">${esc(k.chapitre.titre)}</p><h2>${esc(k.nom)}</h2>${retournee ? `<p>${esc(k.definition)}.</p><p class="doux">${esc(k.exemple)}</p>` : '<p>Donnez la définition à voix haute, avec un exemple.</p>'}</section>
      <div class="btns">${retournee ? '<button class="btn" data-carte="1">Je savais</button><button class="btn clair" data-carte="0">À revoir</button>' : '<button class="btn" data-action="retourner">Voir la réponse</button>'}</div>`;
  }
  function noterCarte(su) {
    const k = paquet.shift();
    const boite = su ? Math.min(5, (d.cartes[k.cle]?.[0] || 0) + 1) : 1;
    d.cartes[k.cle] = [boite, new Date(minuit()).setDate(new Date().getDate() + DELAIS[boite])];
    if (!su) paquet.push(k);
    retournee = false;
    enregistrer();
    if (!paquet.length) dire('Paquet terminé.');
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
    if (d.enCours) demander('Une séance est déjà en cours', `<p>Commencer une nouvelle séance abandonne « ${esc(d.enCours.titre)} », sans score.</p>`, [['Reprendre l\'ancienne', reprendre], ['Commencer la nouvelle', demarrer, 'clair']]);
    else demarrer();
  }
  const vues = () => Object.fromEntries(Object.entries(d.stats).map(([id, x]) => [id, x[0]]));
  function examen(p, n) {
    const complet = n === B.PARTIES[p].questions;
    const minutes = complet ? B.PARTIES[p].minutes : 30;
    demander(`Partie ${p}, examen ${complet ? 'complet' : 'court'}`, `<p>${n} questions en ${minutes} minutes. Le chronomètre ne s'arrête pas. La correction s'affiche à la fin et une question sans réponse compte comme fausse.</p>`, [
      ['Démarrer', () => lancer({ type: 'examen', titre: `Partie ${p}, examen ${complet ? 'complet' : 'court'}`, limite: minutes * 60000, items: B.composer({ partie: p, n, vues: vues() }) })],
      ['Annuler', null, 'clair']]);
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
      const etat = classe === 'ok' ? '<small>Bonne réponse</small>' : classe === 'ko' ? '<small>Votre réponse</small>' : '';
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
    entete(`<div class="chrono"><div><span class="doux">Temps écoulé</span><strong id="t-ecoule"></strong></div><div><span class="doux">${s.limite ? 'Temps restant' : 'Cette question'}</span><strong id="t-reste"></strong></div></div><div class="avance"><i style="width:${(s.items.filter((x) => x.reponse !== null).length / s.items.length) * 100}%"></i></div>`);
    return `<div class="outils"><button class="btn clair" data-action="grille">Question ${s.index + 1} sur ${s.items.length}</button><button class="btn clair ${item.marque ? 'marque' : ''}" data-action="marquer" aria-pressed="${item.marque}">${item.marque ? 'Marquée' : 'Marquer'}</button></div>
      <p class="enonce">${esc(q.enonce)}</p>${blocChoix(q, item, corrige)}
      ${corrige ? `<div class="explication" role="status"><b class="${item.reponse === 0 ? 'vert' : 'rouge'}">${item.reponse === 0 ? 'Exact' : 'Inexact'}</b><p>${esc(q.explication)}</p></div>` : ''}
      <div class="pied"><button class="btn clair" data-action="precedent"${s.index ? '' : ' disabled'}>Précédente</button><button class="btn" data-action="${dernier ? 'finir' : 'suivant'}">${dernier ? 'Terminer' : 'Suivante'}</button></div>`;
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
    demander('Questions', `<p class="doux">En bleu : répondue. En jaune : marquée.</p><div class="grille">${s.items.map((x, i) => `<button data-vers="${i}" class="${x.reponse !== null ? 'fait' : ''} ${x.marque ? 'marque' : ''}"${i === s.index ? ' aria-current="true"' : ''}>${i + 1}</button>`).join('')}</div>`, [
      ['Fermer', null], ['Terminer la séance', finir, 'clair'], ['Quitter l\'écran', () => aller('accueil'), 'clair']]);
    dialogue.querySelectorAll('[data-vers]').forEach((b) => { b.onclick = () => { dialogue.close(); bouger(Number(b.dataset.vers)); }; });
  }
  function finir() {
    const s = d.enCours;
    const vides = s.items.filter((x) => x.reponse === null).length;
    const marquees = s.items.filter((x) => x.marque).length;
    demander('Terminer la séance ?', `<p>${vides ? `${vides} question${vides > 1 ? 's' : ''} sans réponse${s.limite ? ', comptée' + (vides > 1 ? 's' : '') + ' comme fausse' + (vides > 1 ? 's' : '') : ', qui ne compte' + (vides > 1 ? 'nt' : '') + ' pas'}.` : 'Vous avez répondu à toutes les questions.'}${marquees ? ` ${marquees} marquée${marquees > 1 ? 's' : ''} à revoir.` : ''}</p>`, [
      ['Voir mon score', () => terminer(false)], ['Continuer', null, 'clair']]);
  }
  function terminer(horsTemps) {
    compter();
    const s = d.enCours;
    if (!s) return;
    if (dialogue.open) dialogue.close();
    // À l'entraînement, seules les questions traitées comptent.
    const items = s.limite ? s.items : s.items.filter((x) => x.reponse !== null);
    d.enCours = null;
    if (!items.length) { enregistrer(); aller('accueil'); dire('Séance fermée sans réponse.'); return; }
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
    const atteint = h.pourcent >= OBJECTIF;
    const faibles = Object.entries(h.domaines).filter(([, x]) => (x.justes / x.total) * 100 < OBJECTIF).sort((a, b) => a[1].justes / a[1].total - b[1].justes / b[1].total);
    entete(`<p>${esc(h.titre)}, ${jour(h.fin)}</p><p class="score">${h.pourcent} %</p><p>${atteint ? `Objectif de ${OBJECTIF} % atteint.` : `Il manque ${OBJECTIF - h.pourcent} points pour atteindre l'objectif de ${OBJECTIF} %.`}${h.horsTemps ? ' Le temps était écoulé.' : ''}</p>
      <dl class="chiffres"><div><dt>Bonnes réponses</dt><dd>${h.justes} sur ${h.total}</dd></div><div><dt>Temps écoulé</dt><dd>${duree(h.duree)}</dd></div><div><dt>Par question</dt><dd>${duree(h.duree / h.total)}</dd></div>${h.vides ? `<div><dt>Sans réponse</dt><dd>${h.vides}</dd></div>` : ''}</dl>`);
    const parChapitre = new Map();
    for (const x of h.items || []) {
      const id = x.reponse !== 0 && B.parId.get(x.id)?.chapitre;
      if (id && C.parId.has(id)) parChapitre.set(id, (parChapitre.get(id) || 0) + 1);
    }
    const relire = [...parChapitre].sort((a, b) => b[1] - a[1]).slice(0, 5);
    const liste = (h.items || []).filter((x) => B.parId.has(x.id) && (filtre === 'toutes' || x.reponse !== 0));
    $('vue').innerHTML = `<section><h2>Par domaine</h2>${Object.keys(h.domaines).sort().map((c) => rangDomaine(c, Math.round((h.domaines[c].justes / h.domaines[c].total) * 100), `${h.domaines[c].justes} sur ${h.domaines[c].total}`)).join('')}
        ${faibles.length ? `<p style="margin-top:12px">À travailler en premier : <b>${esc(nomDomaine(faibles[0][0]))}</b>.</p><div class="btns" style="margin-top:12px"><button class="btn" data-cibler="${faibles[0][0]}">S'entraîner sur ce domaine</button></div>` : ''}</section>
      ${h.chapitre && C.parId.has(h.chapitre) ? `<div class="btns"><button class="btn" data-chapitre="${h.chapitre}">Retour au chapitre</button></div>` : relire.length ? `<section><h2>Chapitres à relire</h2><ul class="lignes">${relire.map(([id, n]) => `<li><button class="ligne" data-chapitre="${id}" data-vers-etape="lire"><span>${esc(C.parId.get(id).titre)}<small>${n} faute${n > 1 ? 's' : ''}</small></span></button></li>`).join('')}</ul></section>` : ''}
      ${h.items ? `<section style="display:grid;gap:22px"><div class="tete"><h2 style="margin:0">Correction</h2><button class="btn clair" data-filtre="${filtre === 'toutes' ? 'fautes' : 'toutes'}" data-i="${i}">${filtre === 'toutes' ? 'Seulement les fautes' : 'Tout voir'}</button></div>
        ${liste.map((x) => { const q = B.parId.get(x.id); return `<article class="revue"><p class="doux">${esc(nomDomaine(q.partie + q.domaine))}, ${duree(x.temps * 1000)}${x.reponse === null ? ', sans réponse' : ''}</p><p class="enonce">${esc(q.enonce)}</p>${blocChoix(q, x, true)}<div class="explication"><p>${esc(q.explication)}</p></div></article>`; }).join('') || '<p>Aucune faute dans cette séance.</p>'}</section>` : '<p class="doux">Le détail de cette ancienne séance n\'est plus conservé.</p>'}`;
  }

  /* ---------- Actions ---------- */
  const entrainer = (partie, domaine, n) => lancer({ type: 'entrainement', titre: domaine ? `Partie ${partie}, ${nomDomaine(partie + domaine).toLowerCase()}` : `Partie ${partie}, entraînement`, limite: null, items: B.composer({ partie, domaine, n, vues: vues() }) });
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
    effacer: () => demander('Effacer toute votre progression ?', '<p>Progression du cours, cartes, scores et séance en cours seront supprimés de cet appareil, sans retour possible.</p>', [
      ['Tout effacer', () => { d = vierge(); enregistrer(); aller('accueil'); dire('Progression effacée.'); }, 'danger'], ['Annuler', null, 'clair']]),
  };
  function sauvegardeSaine(x) {
    const item = (i) => i && typeof i.id === 'string' && Array.isArray(i.ordre) && [...i.ordre].sort().join() === '0,1,2,3' && (i.reponse === null || [0, 1, 2, 3].includes(i.reponse)) && Number.isFinite(i.temps);
    const cours = Object.values(x.cours || {}).every((c) => c && [c.lu, c.restitution, c.quiz].every((n) => n === undefined || Number.isFinite(n)) && Object.values(c.brouillons || {}).every((t) => typeof t === 'string'));
    const cartes = Object.values(x.cartes || {}).every((c) => Array.isArray(c) && c.length === 2 && c.every(Number.isFinite));
    return valide(x) && cours && cartes && /^(\d{4}-\d{2}-\d{2})?$/.test(x.examen || '') && Object.values(x.stats).every((s) => Array.isArray(s) && s.every(Number.isFinite)) &&
      x.historique.every((h) => [h.fin, h.duree, h.total, h.justes, h.pourcent].every(Number.isFinite) && typeof h.titre === 'string' && (h.vides === undefined || Number.isFinite(h.vides)) &&
        h.domaines && Object.entries(h.domaines).every(([c, v]) => /^(1[A-D]|2[A-C]|3[A-D])$/.test(c) && Number.isFinite(v.total) && Number.isFinite(v.justes)) && (!h.items || h.items.every(item)));
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || dialogue.contains(b)) return;
    const x = b.dataset;
    if (x.aller) { if (x.aller === 'cartes') paquet = []; aller(x.aller); }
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
      demander('Restaurer cette sauvegarde ?', '<p>Elle remplace la progression présente sur cet appareil.</p>', [['Restaurer', () => { d = { ...vierge(), ...x, enCours: null }; enregistrer(); aller('historique'); }], ['Annuler', null, 'clair']]);
    } catch { dire("Ce fichier n'est pas une sauvegarde de l'application."); }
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
  aller('accueil');
  if ('serviceWorker' in navigator && !integre && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
}

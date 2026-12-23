/* Interface. La banque et le tirage sont dans moteur.js. */
{
  const B = Banque;
  const CLE = 'cia-blanc.v1';
  const OBJECTIF = 80;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const integre = window.self !== window.top;
  const NB = B.questions.length.toLocaleString('fr-FR');

  /* ---------- Données ---------- */
  // stats[id] = [nombre de passages, 1 si la dernière réponse était fausse]
  let d = { version: 1, stats: {}, historique: [], enCours: null };
  const valide = (x) => x && x.version === 1 && x.stats && typeof x.stats === 'object' && Array.isArray(x.historique);
  try {
    const lu = JSON.parse(localStorage.getItem(CLE));
    if (valide(lu)) d = lu;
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
      const vues = Object.keys(d.stats).filter((id) => B.parId.has(id)).length;
      entete(`<h1>Examens blancs CIA</h1><p class="doux" style="margin-top:8px">${vues ? `${vues.toLocaleString('fr-FR')} questions vues sur ${NB}` : `${NB} questions, trois parties, un chronomètre`}</p>`);
      const s = d.enCours;
      return `${s ? `<section class="reprise"><h3>Séance en cours : ${esc(s.titre)}</h3><p>${s.items.filter((x) => x.reponse != null).length} réponses sur ${s.items.length}.${s.limite ? ' Le temps continue de courir.' : ''}</p><div class="btns"><button class="btn" data-action="reprendre">Reprendre</button></div></section>` : ''}
        <section><h2>Passer un examen blanc</h2><div class="parties">${[1, 2, 3].map((p) => {
          const P = B.PARTIES[p];
          const n = niveauPartie(p);
          return `<article class="partie"><div class="tete"><div><h3>Partie ${p}</h3><p class="doux">${esc(P.nom)}</p></div>${n === null ? '' : `<span class="note" aria-label="Niveau estimé ${n} %">${n} %</span>`}</div>
            ${n === null ? '' : `${barre(n)}<p class="doux">Niveau récent. Le trait marque votre objectif de ${OBJECTIF} %.</p>`}
            <div class="btns"><button class="btn" data-examen="${p}" data-n="${P.questions}">Complet : ${P.questions} questions, ${duree(P.minutes * 60000).slice(0, 4).replace(':', ' h ')}</button><button class="btn clair" data-examen="${p}" data-n="25">Court : 25 questions, 30 min</button></div></article>`;
        }).join('')}</div></section>`;
    },
    entrainement() {
      entete('<h1>S\'entraîner</h1><p class="doux" style="margin-top:8px">Correction et explication après chaque réponse, sans limite de temps</p>');
      const e = erreurs().length;
      return `<section class="formulaire">
          <label>Partie<select id="c-partie">${[1, 2, 3].map((p) => `<option value="${p}">Partie ${p} : ${esc(B.PARTIES[p].nom)}</option>`).join('')}</select></label>
          <label>Domaine<select id="c-domaine"></select></label>
          <label>Nombre de questions<select id="c-nombre">${[10, 20, 30, 50].map((n) => `<option${n === 20 ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
          <div class="btns"><button class="btn" data-action="entrainer">Commencer</button></div></section>
        <section class="reprise"><h3>Revoir mes erreurs</h3><p>${e ? `${e} question${e > 1 ? 's' : ''} à retravailler. Une bonne réponse la retire de la liste.` : 'Aucune erreur à revoir pour le moment.'}</p><div class="btns"><button class="btn" data-action="erreurs"${e ? '' : ' disabled'}>Revoir ${Math.min(e, 20) || ''}</button></div></section>`;
    },
    historique() {
      entete('<h1>Résultats</h1>');
      if (!d.historique.length) return '<section class="reprise"><p>Vos scores apparaîtront ici après votre première séance.</p><div class="btns"><button class="btn" data-aller="accueil">Choisir un examen</button></div></section>';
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
      return `<section class="texte"><h2>La banque de questions</h2>
          <p>${NB} questions originales sur ${n(notions.size)} notions : ${n(c.cas)} mises en situation, ${n(c.definition)} définitions, ${n(c.enonce)} énoncés à juger, ${n(c.calcul)} calculs et ${n(c.decision)} cas de décision.</p>
          <p>Une même notion est donc abordée sous plusieurs angles. Un examen blanc n'interroge jamais deux fois la même et limite les définitions à 15 %.</p>
          <p>Ce ne sont pas de vraies questions de l'examen, qui sont confidentielles. Elles ont été rédigées avec une IA et n'ont pas été relues par un formateur certifié. En cas de doute, les Normes internationales d'audit interne font foi.</p></section>
        <section class="texte"><h2>Le score</h2><p>L'examen réel est noté de 250 à 750 et se réussit à 600. L'IIA ne publie pas la conversion en pourcentage. L'objectif de ${OBJECTIF} % affiché ici est un repère de prudence, pas une prédiction.</p></section>
        <section class="texte"><h2>Le chronomètre</h2><p>En examen blanc, le temps court même si vous fermez l'application, comme dans la salle. À l'entraînement, il s'arrête quand vous la quittez.</p></section>
        <section class="texte"><h2>Mes données</h2><p>Vos résultats restent sur cet appareil. Exportez-les pour les garder ou les transférer.</p>
          <div class="btns">${integre ? '' : '<button class="btn clair" data-action="exporter">Exporter</button>'}<button class="btn clair" data-action="importer">Restaurer</button><button class="btn danger" data-action="effacer">Tout effacer</button></div><input id="fichier" type="file" accept=".json,application/json" hidden></section>
        <p class="doux">Application indépendante, sans lien avec l'IIA. CIA et Certified Internal Auditor sont des marques de The Institute of Internal Auditors.</p>`;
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
    document.querySelectorAll('nav [data-aller]').forEach((b) => (b.dataset.aller === e ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')));
    if (e === 'entrainement') remplirDomaines();
    if (e === 'seance') horloge();
    window.scrollTo(0, 0);
  }
  function remplirDomaines() {
    const p = $('c-partie').value;
    $('c-domaine').innerHTML = `<option value="">Tous les domaines</option>${Object.entries(B.PARTIES[p].domaines).map(([k, [nom, poids]]) => `<option value="${k}">${esc(nom)} (${poids} %)</option>`).join('')}`;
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
    d.historique.unshift({ type: s.type, titre: s.titre, fin: s.limite ? s.debut + t : Date.now(), duree: t, horsTemps, ...r,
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
    const liste = (h.items || []).filter((x) => B.parId.has(x.id) && (filtre === 'toutes' || x.reponse !== 0));
    $('vue').innerHTML = `<section><h2>Par domaine</h2>${Object.keys(h.domaines).sort().map((c) => rangDomaine(c, Math.round((h.domaines[c].justes / h.domaines[c].total) * 100), `${h.domaines[c].justes} sur ${h.domaines[c].total}`)).join('')}
        ${faibles.length ? `<p style="margin-top:12px">À travailler en premier : <b>${esc(nomDomaine(faibles[0][0]))}</b>.</p><div class="btns" style="margin-top:12px"><button class="btn" data-cibler="${faibles[0][0]}">S'entraîner sur ce domaine</button></div>` : ''}</section>
      ${h.items ? `<section style="display:grid;gap:22px"><div class="tete"><h2 style="margin:0">Correction</h2><button class="btn clair" data-filtre="${filtre === 'toutes' ? 'fautes' : 'toutes'}" data-i="${i}">${filtre === 'toutes' ? 'Seulement les fautes' : 'Tout voir'}</button></div>
        ${liste.map((x) => { const q = B.parId.get(x.id); return `<article class="revue"><p class="doux">${esc(nomDomaine(q.partie + q.domaine))}, ${duree(x.temps * 1000)}${x.reponse === null ? ', sans réponse' : ''}</p><p class="enonce">${esc(q.enonce)}</p>${blocChoix(q, x, true)}<div class="explication"><p>${esc(q.explication)}</p></div></article>`; }).join('') || '<p>Aucune faute dans cette séance.</p>'}</section>` : '<p class="doux">Le détail de cette ancienne séance n\'est plus conservé.</p>'}`;
  }

  /* ---------- Actions ---------- */
  const entrainer = (partie, domaine, n) => lancer({ type: 'entrainement', titre: domaine ? `Partie ${partie}, ${nomDomaine(partie + domaine).toLowerCase()}` : `Partie ${partie}, entraînement`, limite: null, items: B.composer({ partie, domaine, n, vues: vues() }) });
  const actions = {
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
      a.download = 'cia-resultats.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    },
    importer: () => $('fichier').click(),
    effacer: () => demander('Effacer tous vos résultats ?', '<p>Scores, erreurs à revoir et séance en cours seront supprimés de cet appareil, sans retour possible.</p>', [
      ['Tout effacer', () => { d = { version: 1, stats: {}, historique: [], enCours: null }; enregistrer(); aller('accueil'); dire('Résultats effacés.'); }, 'danger'], ['Annuler', null, 'clair']]),
  };
  function sauvegardeSaine(x) {
    const item = (i) => i && typeof i.id === 'string' && Array.isArray(i.ordre) && [...i.ordre].sort().join() === '0,1,2,3' && (i.reponse === null || [0, 1, 2, 3].includes(i.reponse)) && Number.isFinite(i.temps);
    return valide(x) && Object.values(x.stats).every((s) => Array.isArray(s) && s.every(Number.isFinite)) &&
      x.historique.every((h) => [h.fin, h.duree, h.total, h.justes, h.pourcent].every(Number.isFinite) && typeof h.titre === 'string' && (h.vides === undefined || Number.isFinite(h.vides)) &&
        h.domaines && Object.entries(h.domaines).every(([c, v]) => /^(1[A-D]|2[A-C]|3[A-D])$/.test(c) && Number.isFinite(v.total) && Number.isFinite(v.justes)) && (!h.items || h.items.every(item)));
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || dialogue.contains(b)) return;
    const x = b.dataset;
    if (x.aller) aller(x.aller);
    else if (x.action) actions[x.action]();
    else if (x.examen) examen(Number(x.examen), Number(x.n));
    else if (x.choix) repondre(Number(x.choix));
    else if (x.seance) resultat(Number(x.seance));
    else if (x.filtre) resultat(Number(x.i), x.filtre);
    else if (x.cibler) entrainer(Number(x.cibler[0]), x.cibler[1], 20);
  });
  document.addEventListener('change', async (e) => {
    if (e.target.id === 'c-partie') remplirDomaines();
    if (e.target.id !== 'fichier' || !e.target.files[0]) return;
    try {
      const x = JSON.parse(await e.target.files[0].text());
      if (!sauvegardeSaine(x)) throw new Error();
      demander('Restaurer cette sauvegarde ?', '<p>Elle remplace les résultats présents sur cet appareil.</p>', [['Restaurer', () => { d = { ...x, enCours: null }; enregistrer(); aller('historique'); }], ['Annuler', null, 'clair']]);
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

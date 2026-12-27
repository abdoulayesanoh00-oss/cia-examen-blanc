/* Questions de calcul. Chaque modèle est décliné en plusieurs jeux de chiffres. */
(function () {
  'use strict';
  // t(français, anglais) choisit le texte ; nb et pc écrivent les nombres selon l'usage de la langue.
  let langue = 'fr';
  const t = (fr, en) => (langue === 'en' ? en : fr);
  const nb = (v, d = 0) => {
    const [e, f] = Math.abs(v).toFixed(d).split('.');
    return (v < 0 ? '−' : '') + e.replace(/\B(?=(\d{3})+$)/g, t('\u00a0', ',')) + (f ? t(',', '.') + f : '');
  };
  const pc = (v, d = 1) => `${nb(v, Number.isInteger(+v.toFixed(d)) ? 0 : d)}${t('\u00a0', '')}%`;

  function modele(partie, domaine, nom, jeux, faire) {
    for (const jeu of jeux) {
      const rediger = (l) => { langue = l; return faire(...jeu); };
      const fr = rediger('fr');
      const en = rediger('en');
      // Les leurres reproduisent des erreurs fréquentes ; on garde les trois premiers qui diffèrent.
      const possibles = [fr.r, ...fr.faux];
      const rangs = possibles.map((_, i) => i).filter((i) => possibles.indexOf(possibles[i]) === i).slice(0, 4);
      if (rangs.length !== 4) throw new Error(`${nom} : choix identiques pour ${jeu} (${possibles.join(' ; ')})`);
      const texte = ({ q, r, faux, e }) => ({ enonce: q, choix: rangs.map((i) => [r, ...faux][i]), explication: e });
      Banque.calcul(partie, domaine, nom, { fr: texte(fr), en: texte(en) });
    }
  }

  modele(1, 'C', 'perte attendue', [[200000, 5], [80000, 15], [500000, 2], [120000, 30], [60000, 25], [900000, 4]], (i, p) => ({
    q: t(`Un incident coûterait ${nb(i)} et sa probabilité annuelle est de ${p} %. Quelle est la perte annuelle attendue ?`,
      `An incident would cost ${nb(i)}, and its annual likelihood is ${p}%. What is the expected annual loss?`),
    r: nb(i * p / 100), faux: [nb(i), nb(i * (100 - p) / 100), nb(i * p / 1000)],
    e: t(`Perte attendue = impact × probabilité = ${nb(i)} × ${p} % = ${nb(i * p / 100)}.`,
      `Expected loss = impact × likelihood = ${nb(i)} × ${p}% = ${nb(i * p / 100)}.`) }));

  modele(1, 'C', 'risque résiduel', [[400000, 75], [150000, 60], [90000, 80], [250000, 90], [600000, 70], [320000, 85]], (b, x) => ({
    q: t(`Le risque inhérent est estimé à ${nb(b)}. Les contrôles le réduisent de ${x} %. Quel est le risque résiduel ?`,
      `Inherent risk is estimated at ${nb(b)}. Controls reduce it by ${x}%. What is the residual risk?`),
    r: nb(b * (100 - x) / 100), faux: [nb(b * x / 100), nb(b), nb(b * (100 - x) / 200), nb(b * 2)],
    e: t(`Risque résiduel = ${nb(b)} × (100 % − ${x} %) = ${nb(b * (100 - x) / 100)}.`,
      `Residual risk = ${nb(b)} × (100% − ${x}%) = ${nb(b * (100 - x) / 100)}.`) }));

  modele(1, 'C', 'avantage net du contrôle', [[90000, 20000, 30000], [150000, 50000, 60000], [75000, 15000, 25000], [240000, 80000, 90000], [50000, 10000, 28000], [300000, 120000, 100000]], (a, b, c) => ({
    q: t(`Sans contrôle, la perte annuelle attendue est de ${nb(a)}. Avec un contrôle qui coûte ${nb(c)} par an, elle tombe à ${nb(b)}. Quel est l'avantage net annuel du contrôle ?`,
      `Without a control, the expected annual loss is ${nb(a)}. With a control costing ${nb(c)} per year, it falls to ${nb(b)}. What is the annual net benefit of the control?`),
    r: nb(a - b - c), faux: [nb(a - b), nb(a - c), nb(a - b + c)],
    e: t(`Avantage net = réduction de perte − coût = (${nb(a)} − ${nb(b)}) − ${nb(c)} = ${nb(a - b - c)}.`,
      `Net benefit = reduction in loss − cost = (${nb(a)} − ${nb(b)}) − ${nb(c)} = ${nb(a - b - c)}.`) }));

  modele(1, 'D', 'perte par doublons', [[40, 1250], [18, 3200], [75, 480], [32, 2100], [120, 350], [25, 4400]], (n, m) => ({
    q: t(`Une analyse confirme ${n} factures payées deux fois, pour un montant moyen de ${nb(m)}. La moitié des trop-payés a déjà été récupérée. Quelle perte reste à récupérer ?`,
      `An analysis confirms ${n} invoices paid twice, for an average amount of ${nb(m)}. Half of the overpayments have already been recovered. What loss remains to be recovered?`),
    r: nb(n * m / 2), faux: [nb(n * m), nb(n * m * 2), nb(n * m / 4)],
    e: t(`Trop-payé = ${n} × ${nb(m)} = ${nb(n * m)}. Il en reste la moitié, soit ${nb(n * m / 2)}.`,
      `Overpayment = ${n} × ${nb(m)} = ${nb(n * m)}. Half of it remains, or ${nb(n * m / 2)}.`) }));

  modele(2, 'A', "intervalle d'échantillonnage", [[5000, 100], [12000, 80], [3600, 60], [9000, 45], [8000, 50], [4200, 70]], (N, n) => ({
    q: t(`Une population compte ${nb(N)} factures et l'échantillon prévu en compte ${n}. Quel est l'intervalle d'un sondage systématique ?`,
      `A population contains ${nb(N)} invoices, and the planned sample contains ${n}. What is the interval for systematic sampling?`),
    r: nb(N / n), faux: [nb(n), nb(N / n * 2), nb(N - n), nb(N / n / 2)],
    e: t(`Intervalle = population ÷ taille de l'échantillon = ${nb(N)} ÷ ${n} = ${nb(N / n)}.`,
      `Interval = population ÷ sample size = ${nb(N)} ÷ ${n} = ${nb(N / n)}.`) }));

  modele(2, 'A', 'note de risque pondérée', [[4, 2, 60], [5, 3, 40], [3, 1, 70], [2, 5, 30], [4, 1, 80], [1, 4, 20]], (a, b, p) => {
    const r = (a * p + b * (100 - p)) / 100;
    return { q: t(`Le modèle de risque attribue ${p} % à l'impact et ${100 - p} % à la probabilité. Une entité obtient ${a} pour l'impact et ${b} pour la probabilité. Quelle est sa note ?`,
      `The risk model assigns ${p}% to impact and ${100 - p}% to likelihood. A unit scores ${a} for impact and ${b} for likelihood. What is its overall score?`),
      r: nb(r, 1), faux: [nb((b * p + a * (100 - p)) / 100, 1), nb(a * b, 1), nb((a + b) / 2, 1), nb(a + b, 1), nb(a * p / 100, 1)],
      e: t(`Note = ${a} × ${p} % + ${b} × ${100 - p} % = ${nb(r, 1)}.`,
      `Score = ${a} × ${p}% + ${b} × ${100 - p}% = ${nb(r, 1)}.`) };
  });

  modele(2, 'A', 'budget en heures', [[40, 3, 8, 15], [60, 2, 7, 10], [25, 4, 12, 20], [50, 2, 10, 24], [30, 5, 9, 18], [80, 1, 6, 30]], (n, h, k, s) => ({
    q: t(`L'équipe doit tester ${n} dossiers à raison de ${h} h chacun, mener ${k} entretiens de 2 h et consacrer ${s} h à la supervision. Combien d'heures faut-il prévoir ?`,
      `The team must test ${n} files at ${h} h each, conduct ${k} interviews of 2 h each, and spend ${s} h on supervision. How many hours should be budgeted?`),
    r: `${nb(n * h + 2 * k + s)} h`, faux: [`${nb(n * h + k + s)} h`, `${nb(n * h + 2 * k)} h`, `${nb(n * h + s)} h`, `${nb(n * h)} h`],
    e: `${n} × ${h} + ${k} × 2 + ${s} = ${nb(n * h + 2 * k + s)} h.` }));

  modele(2, 'B', "taux d'écart", [[60, 3], [80, 6], [120, 9], [50, 4], [200, 7], [150, 12]], (n, x) => ({
    q: t(`Sur un échantillon de ${n} bons de commande, ${x} ne portent pas l'approbation requise. Quel est le taux d'écart observé ?`,
      `In a sample of ${n} purchase orders, ${x} do not bear the required approval. What is the observed deviation rate?`),
    r: pc(x / n * 100), faux: [pc(x), pc(100 - x / n * 100), pc(x / n * 200), pc(x / n * 50)],
    e: t(`Taux d'écart = ${x} ÷ ${n} = ${pc(x / n * 100)}.`,
      `Deviation rate = ${x} ÷ ${n} = ${pc(x / n * 100)}.`) }));

  modele(2, 'B', "projection d'erreur", [[2000000, 100000, 1500], [5000000, 250000, 4000], [800000, 40000, 600], [3000000, 150000, 2400], [1200000, 60000, 900], [9000000, 300000, 3500]], (N, n, x) => ({
    q: t(`Un échantillon représentatif de ${nb(n)} révèle ${nb(x)} de surévaluation. La population totalise ${nb(N)}. Quelle est l'erreur projetée par la méthode du ratio ?`,
      `A representative sample of ${nb(n)} reveals ${nb(x)} of overstatement. The population totals ${nb(N)}. What is the projected error using the ratio method?`),
    r: nb(x / n * N), faux: [nb(x), nb(x / n * N / 10), nb(n / x * 1000)],
    e: t(`Erreur projetée = ${nb(x)} ÷ ${nb(n)} × ${nb(N)} = ${nb(x / n * N)}.`,
      `Projected error = ${nb(x)} ÷ ${nb(n)} × ${nb(N)} = ${nb(x / n * N)}.`) }));

  modele(2, 'B', 'ratio de liquidité générale', [[600, 300, 150], [900, 450, 180], [840, 400, 240], [750, 500, 250], [1200, 480, 360], [660, 300, 90]], (a, d, s) => ({
    q: t(`Les actifs courants s'élèvent à ${nb(a)} (dont stocks ${nb(s)}) et les dettes à court terme à ${nb(d)}. Quel est le ratio de liquidité générale ?`,
      `Current assets amount to ${nb(a)} (including inventory of ${nb(s)}) and current liabilities to ${nb(d)}. What is the current ratio?`),
    r: nb(a / d, 2), faux: [nb((a - s) / d, 2), nb(d / a, 2), nb((a + s) / d, 2), nb(s / d, 2)],
    e: t(`Liquidité générale = actifs courants ÷ dettes à court terme = ${nb(a)} ÷ ${nb(d)} = ${nb(a / d, 2)}.`,
      `Current ratio = current assets ÷ current liabilities = ${nb(a)} ÷ ${nb(d)} = ${nb(a / d, 2)}.`) }));

  modele(2, 'B', 'ratio de liquidité réduite', [[640, 320, 160], [920, 400, 200], [810, 450, 270], [700, 350, 140], [1300, 520, 390], [560, 280, 112]], (a, d, s) => ({
    q: t(`Actifs courants ${nb(a)}, stocks ${nb(s)}, dettes à court terme ${nb(d)}. Quel est le ratio de liquidité réduite, qui exclut les stocks ?`,
      `Current assets ${nb(a)}, inventory ${nb(s)}, current liabilities ${nb(d)}. What is the quick ratio, which excludes inventory?`),
    r: nb((a - s) / d, 2), faux: [nb(a / d, 2), nb(s / d, 2), nb((a + s) / d, 2), nb(d / a, 2)],
    e: t(`Liquidité réduite = (${nb(a)} − ${nb(s)}) ÷ ${nb(d)} = ${nb((a - s) / d, 2)}.`,
      `Quick ratio = (${nb(a)} − ${nb(s)}) ÷ ${nb(d)} = ${nb((a - s) / d, 2)}.`) }));

  modele(2, 'B', 'taux de marge brute', [[500, 350], [800, 480], [1200, 780], [400, 300], [950, 570], [640, 448]], (v, c) => ({
    q: t(`Le chiffre d'affaires est de ${nb(v)} et le coût des ventes de ${nb(c)}. Quel est le taux de marge brute, en pourcentage du chiffre d'affaires ?`,
      `Sales are ${nb(v)} and cost of sales is ${nb(c)}. What is the gross margin as a percentage of sales?`),
    r: pc((v - c) / v * 100), faux: [pc(c / v * 100), pc((v - c) / c * 100), pc((v - c) / v * 50), pc(v / c * 100)],
    e: t(`Marge brute = (${nb(v)} − ${nb(c)}) ÷ ${nb(v)} = ${pc((v - c) / v * 100)}.`,
      `Gross margin = (${nb(v)} − ${nb(c)}) ÷ ${nb(v)} = ${pc((v - c) / v * 100)}.`) }));

  modele(2, 'B', 'rotation des stocks', [[600, 80, 120], [900, 100, 200], [480, 50, 110], [1000, 220, 180], [720, 150, 90], [1500, 260, 340]], (c, a, b) => ({
    q: t(`Le coût des ventes est de ${nb(c)}, le stock initial de ${nb(a)} et le stock final de ${nb(b)}. Combien de fois le stock moyen a-t-il tourné ?`,
      `Cost of sales is ${nb(c)}, beginning inventory is ${nb(a)}, and ending inventory is ${nb(b)}. How many times did average inventory turn over?`),
    r: nb(c / ((a + b) / 2), 1), faux: [nb(c / a, 1), nb(c / b, 1), nb(c / (a + b), 1), nb((a + b) / 2 / c * 10, 1)],
    e: t(`Rotation = coût des ventes ÷ stock moyen = ${nb(c)} ÷ ${nb((a + b) / 2)} = ${nb(c / ((a + b) / 2), 1)}.`,
      `Turnover = cost of sales ÷ average inventory = ${nb(c)} ÷ ${nb((a + b) / 2)} = ${nb(c / ((a + b) / 2), 1)}.`) }));

  modele(2, 'B', 'délai de recouvrement', [[730, 90], [1460, 200], [3650, 450], [1095, 120], [2190, 210], [1825, 300]], (v, c) => ({
    q: t(`Les ventes à crédit annuelles sont de ${nb(v)} et les créances clients de ${nb(c)}. Sur 365 jours, quel est le délai moyen de recouvrement ?`,
      `Annual credit sales are ${nb(v)} and accounts receivable are ${nb(c)}. Based on 365 days, what is the average collection period?`),
    r: `${nb(c / v * 365)} ${t('jours', 'days')}`, faux: [`${nb(c / v * 365 * 2)} ${t('jours', 'days')}`, `${nb(v / c)} ${t('jours', 'days')}`, `${nb(365 - c / v * 365)} ${t('jours', 'days')}`],
    e: t(`Délai = créances ÷ ventes × 365 = ${nb(c)} ÷ ${nb(v)} × 365 = ${nb(c / v * 365)} jours.`,
      `Collection period = receivables ÷ sales × 365 = ${nb(c)} ÷ ${nb(v)} × 365 = ${nb(c / v * 365)} days.`) }));

  modele(2, 'B', 'écart budgétaire', [[80000, 92000], [150000, 171000], [60000, 51000], [240000, 276000], [45000, 49500], [320000, 272000]], (b, r) => {
    const x = (r - b) / b * 100;
    const ecart = (v) => (v > 0 ? t('Dépassement de ', 'Overrun of ') : t('Économie de ', 'Saving of ')) + pc(Math.abs(v));
    return { q: t(`Le budget était de ${nb(b)} et la dépense réelle de ${nb(r)}. Quel est l'écart par rapport au budget ?`,
      `The budget was ${nb(b)} and actual spending was ${nb(r)}. What is the variance relative to the budget?`),
      r: ecart(x), faux: [ecart(-x), ecart((r - b) / r * 100), ecart(x * 2)],
      e: t(`Écart = (${nb(r)} − ${nb(b)}) ÷ ${nb(b)} : ${ecart(x).toLowerCase()}.`,
      `Variance = (${nb(r)} − ${nb(b)}) ÷ ${nb(b)}: ${ecart(x).toLowerCase()}.`) };
  });

  modele(2, 'B', 'vraisemblance de la paie', [[120, 24000, 3], [45, 30000, 4], [200, 18000, 5], [80, 36000, 2], [150, 20000, 6], [60, 42000, 5]], (n, s, h) => ({
    q: t(`L'effectif moyen est de ${n} salariés, le salaire annuel moyen de l'an dernier était de ${nb(s)} et la hausse générale est de ${h} % depuis janvier. Quelle masse salariale annuelle l'auditeur peut-il attendre ?`,
      `Average headcount is ${n} employees, last year's average annual salary was ${nb(s)}, and the general pay raise has been ${h}% since January. What annual payroll can the auditor expect?`),
    r: nb(n * s * (100 + h) / 100), faux: [nb(n * s), nb(n * s * (100 - h) / 100), nb(n * s * (100 + 2 * h) / 100)],
    e: t(`Attente = ${n} × ${nb(s)} × ${nb(1 + h / 100, 2)} = ${nb(n * s * (100 + h) / 100)}.`,
      `Expectation = ${n} × ${nb(s)} × ${nb(1 + h / 100, 2)} = ${nb(n * s * (100 + h) / 100)}.`) }));

  modele(2, 'B', "ratio d'endettement", [[400, 1000], [450, 750], [900, 1500], [300, 1200], [660, 1100], [560, 800]], (d, a) => ({
    q: t(`Une entité a un total des dettes de ${nb(d)} et un total de l'actif de ${nb(a)}. Quel est le ratio dettes sur capitaux propres ?`,
      `An entity has total debt of ${nb(d)} and total assets of ${nb(a)}. What is its debt-to-equity ratio?`),
    r: nb(d / (a - d), 2), faux: [nb(d / a, 2), nb((a - d) / d, 2), nb(a / d, 2), nb((a - d) / a, 2)],
    e: t(`Capitaux propres = ${nb(a)} − ${nb(d)} = ${nb(a - d)}. Ratio = ${nb(d)} ÷ ${nb(a - d)} = ${nb(d / (a - d), 2)}.`,
      `Equity = ${nb(a)} − ${nb(d)} = ${nb(a - d)}. Ratio = ${nb(d)} ÷ ${nb(a - d)} = ${nb(d / (a - d), 2)}.`) }));

  modele(3, 'A', "jours d'audit disponibles", [[6, 220, 25], [8, 215, 20], [5, 210, 30], [10, 220, 15], [4, 225, 20], [12, 200, 25]], (n, j, p) => ({
    q: t(`L'équipe compte ${n} auditeurs, avec ${j} jours ouvrables chacun. ${p} % du temps va à la formation et à l'administration. Combien de jours restent pour les missions ?`,
      `The team has ${n} auditors, each with ${j} working days. ${p}% of the time goes to training and administration. How many days remain for engagements?`),
    r: nb(n * j * (100 - p) / 100), faux: [nb(n * j), nb(n * j * p / 100), nb(j * (100 - p) / 100), nb(n * j * (100 + p) / 100)],
    e: t(`${n} × ${j} × ${100 - p} % = ${nb(n * j * (100 - p) / 100)} jours.`,
      `${n} × ${j} × ${100 - p}% = ${nb(n * j * (100 - p) / 100)} days.`) }));

  const reste = (n) => t(`Toutes sont possibles et il reste ${n} jours`, `All are possible, with ${n} days remaining`);
  const manque = (n) => t(`Il manque ${n} jours pour toutes les réaliser`, `${n} more days are needed to complete them all`);
  modele(3, 'B', "couverture du plan", [[900, 45, 15], [1200, 50, 18], [640, 40, 12], [1000, 80, 9], [750, 25, 22], [1100, 55, 16]], (d, m, k) => ({
    q: t(`La fonction dispose de ${nb(d)} jours et une mission dure en moyenne ${m} jours. ${k} missions prioritaires sont envisagées. Quelle est la situation ?`,
      `The function has ${nb(d)} days available, and an engagement takes ${m} days on average. ${k} priority engagements are being considered. What is the situation?`),
    r: d / m >= k ? reste(nb(d - m * k)) : manque(nb(m * k - d)),
    faux: d / m >= k ? [manque(nb(d - m * k)), reste(nb(d - m)), t('Une seule mission est possible', 'Only one engagement is possible')]
      : [reste(nb(m * k - d)), manque(nb(m * k)), t('Une seule mission est possible', 'Only one engagement is possible')],
    e: t(`Besoin = ${k} × ${m} = ${nb(k * m)} jours, à comparer aux ${nb(d)} jours disponibles.`,
      `Need = ${k} × ${m} = ${nb(k * m)} days, compared with ${nb(d)} days available.`) }));

  modele(3, 'C', "taux de réalisation du plan", [[25, 20, 2], [40, 30, 4], [30, 24, 5], [50, 41, 3], [20, 17, 1], [32, 24, 6]], (p, f, c) => ({
    q: t(`Le plan approuvé comptait ${p} missions. ${f} sont terminées et ${c} sont en cours. Quel est le taux de missions terminées ?`,
      `The approved plan included ${p} engagements. ${f} are completed and ${c} are in progress. What is the completion rate?`),
    r: pc(f / p * 100), faux: [pc((f + c) / p * 100), pc(c / p * 100), pc((p - f) / p * 100), pc(f / (p + c) * 100)],
    e: t(`Taux = missions terminées ÷ missions prévues = ${f} ÷ ${p} = ${pc(f / p * 100)}. Les missions en cours ne comptent pas.`,
      `Rate = engagements completed ÷ engagements planned = ${f} ÷ ${p} = ${pc(f / p * 100)}. Engagements in progress do not count.`) }));

  modele(3, 'D', "taux de mise en œuvre", [[80, 60, 8], [50, 35, 5], [120, 90, 12], [64, 48, 4], [150, 105, 20], [40, 26, 6]], (n, f, r) => ({
    q: t(`Sur ${n} actions échues, ${f} sont confirmées par l'audit interne et ${r} sont déclarées terminées sans preuve. Quel taux de mise en œuvre confirmée faut-il communiquer ?`,
      `Out of ${n} actions due, ${f} have been confirmed by internal audit and ${r} are reported as complete without evidence. What confirmed implementation rate should be communicated?`),
    r: pc(f / n * 100), faux: [pc((f + r) / n * 100), pc((n - f) / n * 100), pc(r / n * 100), pc((n - f - r) / n * 100)],
    e: t(`Seules les actions confirmées comptent : ${f} ÷ ${n} = ${pc(f / n * 100)}.`,
      `Only confirmed actions count: ${f} ÷ ${n} = ${pc(f / n * 100)}.`) }));
})();

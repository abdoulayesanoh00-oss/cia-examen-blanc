/* Partie 2 – La mission d'audit interne. Format décrit dans README.md. */
Banque.ajouter(2, String.raw`
# A | Quel élément de planification est décrit ?
* Objectif de la mission | Ce que la mission doit permettre d'établir | « Déterminer si les accès au système de paie sont limités aux personnes habilitées. » | « Évaluer si les contrôles d'achat réduisent le risque de surfacturation. »
* Périmètre de la mission | Limites des travaux : activités, lieux, systèmes et période | « Les travaux couvrent les agences du nord, de janvier à juin. » | « Le module de facturation est inclus, le module de paie est exclu. »
* Critère d'évaluation | Référence à laquelle la situation est comparée | « Toute facture doit être réglée sous trente jours selon la politique. » | « La norme interne exige une revue des accès chaque trimestre. »
* Programme de travail | Document qui décrit les procédures à réaliser | « Sélectionner quarante commandes et vérifier la signature d'approbation. » | « Recalculer les remises, puis comparer au barème : tâche confiée à Awa. »
* Allocation des ressources | Affectation des personnes, du temps et des outils | « Deux auditeurs et un spécialiste informatique, pour trente jours. » | « Un logiciel d'analyse de données est réservé pour la première semaine. »

# A | Quelle limite ou quel événement affecte le périmètre ou les objectifs ?
* Limitation imposée par l'entité | Restriction décidée par le management audité | Le directeur refuse que l'équipe rencontre ses adjoints. | L'entité exige d'écarter les contrats passés avec une société sœur.
* Contrainte de calendrier | Date ou période qui réduit les travaux possibles | La clôture annuelle rend les comptables indisponibles tout le mois. | Le rapport est exigé avant l'arrivée d'une partie des données.
* Changement dans l'organisation | Évolution de l'activité qui modifie les risques en cours de mission | L'entité auditée fusionne avec une autre pendant les travaux. | Un nouveau logiciel est installé entre la planification et les tests.
* Demande d'une partie prenante | Attente exprimée par le Conseil, la direction ou l'entité | Le comité d'audit souhaite que la filiale asiatique soit ajoutée. | Le directeur général demande d'examiner aussi la satisfaction des clients.
* Exigence thématique de l'IIA | Exigence obligatoire applicable quand un sujet précis est audité | L'équipe applique les points de référence imposés par l'IIA pour la cybersécurité. | Pour auditer des tiers, l'équipe documente la prise en compte de l'exigence de l'IIA sur ce sujet.

# A | Quelle qualité ou quel défaut du critère d'évaluation est illustré ?
* Critère pertinent | En rapport direct avec l'objectif de la mission | Pour juger les délais de paiement, l'auditeur retient le délai contractuel. | Pour évaluer la sécurité des accès, il retient la politique d'habilitation.
* Critère vague | Formulation trop floue pour conclure de façon cohérente | La politique demande un traitement « assez rapide » des plaintes. | Le manuel exige un nombre « raisonnable » de contrôles.
* Critère comparable | Permet des comparaisons dans le temps ou entre entités | Le même taux d'erreur est mesuré de façon identique dans toutes les agences. | L'indicateur se calcule selon la même méthode depuis cinq ans.
* Critère obsolète | Référence qui ne correspond plus à la situation actuelle | La procédure retenue concerne un logiciel remplacé depuis deux ans. | Le seuil utilisé vient d'une loi abrogée.
* Critère absent | Aucune référence n'a été établie par le management | L'entité n'a jamais défini ce qu'est un bon niveau de service. | Aucun objectif ni règle n'existe pour l'activité auditée.

# A | Quelle source de critères est utilisée ?
* Politique interne | Règle établie par l'organisation | L'auditeur se fonde sur le manuel d'achats de l'entreprise. | Les frais sont comparés au barème fixé par la direction.
* Loi ou règlement | Exigence imposée par une autorité publique | L'auditeur s'appuie sur le code du travail. | Le traitement est comparé au texte sur la protection des données.
* Contrat | Engagement pris avec un tiers | L'auditeur retient le niveau de service signé avec le prestataire. | Les prix payés sont comparés à la convention conclue avec le fournisseur.
* Bonne pratique reconnue | Référence issue d'un cadre professionnel ou du secteur | L'auditeur se réfère au cadre COSO. | Les pratiques sont comparées à une norme ISO suivie volontairement.
* Objectif de performance | Cible chiffrée fixée par le management | L'auditeur compare le taux de rebut à la cible annuelle de 2 %. | Le nombre de dossiers traités est rapproché du but fixé en début d'année.

# A | Quel cyber-risque est décrit ?
* Hameçonnage | Message trompeur visant à obtenir des identifiants ou une action | Un courriel imitant la banque demande de saisir son mot de passe. | Un faux message du support invite à cliquer sur un lien.
* Rançongiciel | Logiciel qui chiffre les données contre une rançon | Les fichiers sont devenus illisibles et un paiement est exigé. | Un écran réclame de la cryptomonnaie pour rendre l'accès aux données.
* Déni de service | Saturation d'un service pour le rendre indisponible | Des millions de requêtes simultanées bloquent le site marchand. | Un afflux massif de trafic artificiel rend le portail inaccessible.
* Menace interne | Risque venant d'une personne disposant d'un accès légitime | Un administrateur mécontent copie la base clients avant son départ. | Un salarié habilité vend des données confidentielles.
* Attaque de la chaîne d'approvisionnement | Compromission par l'intermédiaire d'un fournisseur ou d'un logiciel tiers | La mise à jour d'un éditeur contient un code malveillant. | Des pirates entrent dans le réseau grâce aux accès d'un prestataire de maintenance.
* Shadow IT | Usage d'outils informatiques non approuvés | Un service stocke des contrats sur un compte en ligne personnel. | Une équipe utilise une application gratuite sans en informer l'informatique.

# A | Quel contrôle informatique est décrit ?
* Contrôle d'accès logique | Limite l'utilisation des systèmes aux personnes autorisées | Les droits d'un salarié sont retirés le jour de son départ. | Un mot de passe et un code reçu par téléphone sont exigés.
* Gestion des changements | Encadre les modifications des programmes et des configurations | Toute modification du logiciel est testée et approuvée avant la mise en production. | Un développeur ne peut pas installer lui-même son code en production.
* Contrôle applicatif de saisie | Vérifie la validité des données entrées dans une application | Le logiciel refuse une date de naissance située dans le futur. | Une facture sans numéro de commande valide est rejetée automatiquement.
* Exploitation informatique | Assure le traitement régulier des travaux et la gestion des incidents | Les traitements de nuit sont suivis et leurs échecs sont relancés. | Les incidents sont enregistrés, classés puis résolus.
* Sécurité du réseau | Protège les échanges et les points d'entrée | Un pare-feu filtre le trafic venant d'Internet. | Un outil repère les intrusions sur les connexions de l'entreprise.

# A | Quel concept de continuité est décrit ?
* Analyse d'impact sur l'activité (BIA) | Étude des effets d'une interruption sur les processus critiques | On détermine quels services doivent être rétablis en priorité et ce que coûte leur arrêt. | Chaque direction estime ses pertes par jour d'interruption.
* Objectif de temps de reprise (RTO) | Durée maximale visée pour rétablir un service | Le système de paiement doit être de nouveau disponible en quatre heures. | La direction fixe à deux jours le délai de rétablissement de la messagerie.
* Objectif de point de reprise (RPO) | Quantité maximale de données que l'on accepte de perdre, mesurée en temps | On accepte de perdre au plus une heure de transactions. | Une sauvegarde toutes les quinze minutes est décidée pour limiter les saisies à refaire.
* Plan de reprise informatique | Procédures de restauration des systèmes après un sinistre | Un document explique comment redémarrer les serveurs sur un autre site. | Les étapes de restauration des bases de données sont décrites.
* Site de secours chaud (hot site) | Site équipé et prêt à fonctionner presque immédiatement | Un second centre, équipé et synchronisé, peut prendre le relais en quelques minutes. | L'entreprise loue des locaux dotés de serveurs opérationnels et de données à jour.
* Site de secours froid (cold site) | Local disponible, sans équipement prêt | Un bâtiment avec électricité, mais sans serveurs, est réservé. | En cas de sinistre, il faudra d'abord livrer et installer le matériel dans la salle vide.

# A | Quelle approche de mission est décrite ?
* Approche traditionnelle | Phases successives planifiées à l'avance | La planification est terminée avant les tests, puis vient le rapport final. | L'équipe suit un déroulement linéaire fixé au départ.
* Approche agile | Cycles courts avec priorités révisées et échanges fréquents | Les travaux sont découpés en sprints de deux semaines avec des points quotidiens. | Les priorités sont revues à chaque itération avec l'entité.
* Approche intégrée | Combine plusieurs disciplines dans une seule mission | Une même mission couvre les volets financier, opérationnel et informatique. | Des spécialistes de domaines différents examinent ensemble un processus entier.
* Audit à distance | Travaux réalisés sans présence sur site grâce à la technologie | Les entretiens ont lieu par visioconférence et les pièces sont partagées en ligne. | Un inventaire est suivi au moyen d'une caméra en direct depuis un autre pays.

# A | Quel outil de gestion de projet est décrit ?
* Diagramme de Gantt | Barres représentant les tâches sur un calendrier | Un graphique montre la durée de chaque tâche par des barres horizontales. | On voit d'un coup d'œil quelles tâches se chevauchent dans le temps.
* Chemin critique | Plus longue suite de tâches dépendantes, qui fixe la durée du projet | On cherche les tâches dont tout retard décale la fin de la mission. | L'analyse montre la séquence sans aucune marge.
* Structure de découpage (WBS) | Décomposition du travail en éléments plus petits | La mission est divisée en lots, puis en tâches élémentaires. | Une arborescence présente tous les livrables et sous-livrables.
* Budget en heures | Estimation du temps prévu par tâche, comparée au réel | Le responsable compare les heures consommées à celles prévues pour chaque test. | Quarante heures sont accordées aux entretiens.
* Tableau kanban | Visualisation des tâches selon leur avancement | Des cartes passent de « à faire » à « en cours » puis à « terminé ». | L'équipe limite le nombre de tâches ouvertes grâce à des colonnes.

# A | Quelle méthode d'évaluation ou de hiérarchisation des risques est utilisée ?
* Carte de chaleur | Représentation des risques selon la probabilité et l'impact | Un tableau coloré place les risques les plus graves en haut à droite. | Un graphique à deux axes montre en rouge les menaces fréquentes et sévères.
* Matrice risques-contrôles | Tableau reliant objectifs, risques et contrôles | Un document associe à chaque menace le contrôle censé la réduire. | L'auditeur repère dans un tableau un risque qu'aucun contrôle ne couvre.
* Modèle à facteurs pondérés | Note globale calculée à partir de critères affectés de poids | Le volume compte pour 40 %, la complexité pour 60 %, et une note est calculée. | Chaque facteur est multiplié par un coefficient avant l'addition.
* Atelier d'auto-évaluation | Réunion où les opérationnels évaluent leurs risques et contrôles | Les équipes votent ensemble sur la gravité de leurs risques. | Un animateur aide un service à juger ses propres contrôles.
* Analyse de scénarios | Étude des effets d'événements plausibles | On imagine une panne de trois jours et ses conséquences. | L'équipe simule la perte soudaine du principal fournisseur.

# A | Quel changement augmente ici le risque de l'entité ?
* Changement de personnel | Départ, arrivée ou réorganisation des équipes | Les trois comptables expérimentés sont partis en un mois. | Un nouveau directeur sans expérience du secteur vient d'arriver.
* Changement de système | Installation ou modification d'un outil informatique | L'ancien logiciel de paie est remplacé en plein exercice. | La migration des données vers une nouvelle plateforme vient d'avoir lieu.
* Changement de processus | Modification de la façon de travailler | L'approbation des achats passe de deux étapes à une seule. | La réception des marchandises est désormais faite avant la commande formelle.
* Changement réglementaire | Nouvelle obligation légale | Une loi impose de nouvelles déclarations sur les émissions. | Le régulateur modifie les règles de calcul des réserves.
* Croissance rapide | Hausse soudaine du volume d'activité | Le nombre de commandes a triplé sans recrutement. | L'entité ouvre vingt points de vente en six mois.

# A | Quelle structure organisationnelle est décrite ?
* Structure centralisée | Décisions concentrées au sommet | Toute dépense, même faible, est approuvée au siège. | Les agences n'ont aucun pouvoir de décision.
* Structure décentralisée | Décisions déléguées aux unités | Chaque filiale fixe ses prix et recrute librement. | Les responsables locaux choisissent leurs fournisseurs.
* Structure matricielle | Double rattachement, par exemple métier et projet | Un ingénieur dépend à la fois du chef de projet et du directeur technique. | Un salarié reçoit des consignes de deux supérieurs.
* Structure fonctionnelle | Regroupement par spécialité | L'entreprise est divisée en finance, production et marketing. | Tous les juristes sont réunis dans un même service.
* Structure divisionnaire | Regroupement par produit, client ou zone | Une division s'occupe des avions, une autre des trains. | L'organisation est bâtie par région, chacune avec ses propres fonctions.

# A | Quelle méthodologie de test est prévue ?
* Test de conception | Vérifie si le contrôle, tel qu'il est prévu, peut maîtriser le risque | L'auditeur se demande si la règle, bien appliquée, empêcherait l'erreur. | Avant tout échantillon, on examine si le contrôle vise le bon risque.
* Test de fonctionnement | Vérifie si le contrôle a été appliqué de façon constante pendant la période | On prend trente factures réparties sur l'année pour y chercher l'approbation. | On contrôle que chaque rapprochement mensuel a bien été fait.
* Test de détail | Vérifie directement l'exactitude d'opérations ou de soldes | L'auditeur recalcule le montant de cinquante primes versées. | Le solde d'un client est confirmé par écrit auprès de lui.
* Test exhaustif par analyse de données | Porte sur la totalité de la population grâce à un outil | Un logiciel examine les 200 000 paiements de l'année. | Une requête compare tous les comptes bancaires des salariés à ceux des fournisseurs.
* Test de cheminement | Suit une opération du début à la fin du processus | L'auditeur suit une commande depuis la demande jusqu'au paiement. | Une seule vente est retracée à travers toutes les étapes pour confirmer sa compréhension.

# A | Quelle méthode d'échantillonnage est décrite ?
* Sondage aléatoire simple | Chaque élément a la même chance d'être choisi | Un générateur de nombres désigne cinquante factures. | Les dossiers sont tirés au hasard sur la liste complète.
* Sondage systématique | Sélection à intervalle régulier après un départ aléatoire | On choisit une facture sur vingt-cinq. | Après un départ au hasard, chaque centième dossier est retenu.
* Sondage stratifié | Division de la population en groupes homogènes avant sélection | Les factures sont séparées en trois tranches de montant, puis tirées dans chacune. | On échantillonne séparément les grandes et les petites agences.
* Sondage en unités monétaires | La probabilité de sélection dépend du montant | Une facture de 10 000 a dix fois plus de chances d'être tirée qu'une de 1 000. | Chaque unité de monnaie est considérée comme un élément de la population.
* Sondage par jugement | Sélection fondée sur l'expérience de l'auditeur | L'auditeur choisit les dossiers qui lui semblent les plus risqués. | Les contrats d'un acheteur suspect sont retenus volontairement.
* Sondage d'attributs | Estimation d'un taux de présence d'une caractéristique | On cherche le pourcentage de bons sans signature. | La question posée est oui ou non : le contrôle a-t-il été appliqué ?

# A | Quel risque ou paramètre d'échantillonnage est décrit ?
* Risque d'échantillonnage | Risque que l'échantillon ne représente pas la population | Un tirage correct donne par hasard un taux bien plus bas que la réalité. | La conclusion diffère de celle obtenue en examinant tous les éléments.
* Risque non lié à l'échantillonnage | Erreur due à l'auditeur ou à la procédure | L'auditeur ne reconnaît pas une fausse signature. | Une procédure inadaptée est appliquée aux bons éléments.
* Niveau de confiance | Degré de certitude voulu que l'échantillon reflète la population | L'équipe veut être sûre à 95 % de son résultat. | Passer de 90 % à 99 % oblige à augmenter la taille de l'échantillon.
* Taux d'écart tolérable | Taux maximal d'écarts accepté sans modifier la confiance dans le contrôle | L'équipe accepte jusqu'à 5 % de bons non signés. | Au-delà d'un seuil fixé, le contrôle sera jugé non fiable.
* Taux d'écart attendu | Taux d'erreurs prévu avant les tests | Selon la mission passée, on prévoit 1 % d'anomalies. | Un prétest laisse penser que deux dossiers sur cent seront erronés.

# A | Quelle contrainte de ressources est décrite ?
* Manque de compétences | L'équipe n'a pas le savoir nécessaire | Aucun auditeur ne sait examiner un modèle d'intelligence artificielle. | La mission porte sur des produits dérivés que personne ne comprend.
* Manque de temps | La durée prévue ne permet pas les travaux nécessaires | Les tests exigent six semaines, mais trois sont accordées. | La date de remise laisse à peine deux jours pour les entretiens.
* Manque d'outils | La technologie nécessaire n'est pas disponible | L'équipe n'a aucun logiciel pour analyser dix millions de lignes. | Les auditeurs ne disposent d'aucune licence de lecture du système.
* Manque de budget | Les moyens financiers ne couvrent pas les besoins | Les crédits ne permettent pas le déplacement à l'étranger. | Il n'y a pas d'argent pour payer l'expert souhaité.

# A | Quel cycle ou processus courant est audité ?
* Achats et paiements | De la demande d'achat au règlement du fournisseur | On rapproche commande, réception et facture. | On vérifie qui peut créer un fournisseur.
* Ventes et encaissements | De la commande du client à l'encaissement | On examine les limites de crédit accordées aux clients. | On vérifie que toute livraison est facturée.
* Paie et ressources humaines | De l'embauche au versement des salaires | On compare le registre du personnel aux virements de salaires. | On vérifie les heures supplémentaires approuvées.
* Stocks | De l'entrée à la sortie des marchandises | On assiste au comptage physique de l'entrepôt. | On examine les articles obsolètes.
* Trésorerie | Gestion des liquidités, placements et comptes bancaires | On examine les pouvoirs de signature à la banque. | On vérifie les rapprochements des comptes bancaires.
* Immobilisations | De l'acquisition à la cession des biens durables | On rapproche les machines présentes du registre des biens. | On contrôle le calcul des amortissements.

## A | la planification d'une mission
+ Elle s'appuie sur une évaluation des risques de l'activité.
+ Elle tient compte de la probabilité d'erreurs et de fraudes significatives.
+ Elle peut être ajustée en cours de mission avec approbation.
+ Les objectifs et le périmètre sont documentés.
+ Le programme de travail est approuvé avant sa mise en œuvre.
+ Elle comprend une communication avec l'entité auditée.
- Elle est inutile si la mission a déjà eu lieu. | Les risques et l'activité ont pu changer.
- Le management de l'entité approuve seul le programme de travail. | L'approbation relève de la fonction d'audit interne.
- Le périmètre ne peut plus changer une fois fixé. | Il peut être révisé si les circonstances l'exigent.
- Les tests sont exécutés avant de fixer les objectifs. | Les objectifs guident le choix des tests.
- Elle se limite à reprendre le programme de l'année passée. | Elle doit refléter les risques actuels.
- Elle ignore les critères définis par le management. | L'auditeur évalue s'ils sont adéquats et les utilise si c'est le cas.

## A | les critères d'évaluation
+ Ils permettent de comparer ce qui est à ce qui devrait être.
+ L'auditeur vérifie si le management a défini des critères adéquats.
+ En l'absence de critères adéquats, l'auditeur en discute avec le management.
+ Ils peuvent venir de lois, de contrats ou de politiques.
- Ils sont fixés une fois les constats rédigés. | Ils sont définis pendant la planification.
- L'auditeur les tient toujours secrets. | Ils sont partagés avec l'entité.
- Seule la loi peut servir de critère. | D'autres sources sont possibles.
- Un critère vague suffit pour conclure. | Il doit être assez précis pour une conclusion cohérente.

## A | l'échantillonnage
+ Un échantillon plus grand réduit le risque d'échantillonnage.
+ Un niveau de confiance plus élevé exige un échantillon plus grand.
+ Un taux tolérable plus bas exige un échantillon plus grand.
+ Un sondage par jugement ne permet pas de projection statistique.
+ La population doit correspondre à l'objectif du test.
- Un taux d'écart attendu plus élevé réduit l'échantillon. | Il l'augmente, toutes choses égales par ailleurs.
- L'échantillon statistique supprime tout jugement. | Le jugement reste nécessaire, notamment pour fixer les paramètres.
- Une population très grande double toujours la taille requise. | Au-delà d'un certain volume, l'effet est faible.
- Un échantillon garantit une conclusion certaine. | Un risque d'échantillonnage subsiste.
- Le sondage par jugement est toujours interdit. | Il est utile dans des cas ciblés.

! A | Lors de la planification, l'auditeur constate que l'entité n'a aucun critère pour mesurer sa performance. Que faire en premier ? | Discuter avec le management pour définir des critères appropriés | Annuler la mission | Imposer ses propres critères sans échange | Conclure que tous les contrôles échouent | Si les critères sont insuffisants, l'auditeur travaille avec le management pour en identifier d'appropriés.
! A | Le directeur audité interdit l'accès à une partie des dossiers. Quelle est la meilleure suite ? | Évaluer l'effet de la limitation et en informer le responsable de l'audit interne | Poursuivre sans le mentionner | Accéder aux dossiers en cachette | Donner une opinion favorable par prudence | Une limitation du périmètre doit être évaluée puis remontée, au besoin jusqu'au Conseil.
! A | Le risque le plus élevé d'un processus n'est couvert par aucun contrôle. Quelle procédure est la plus logique ? | Signaler la lacune de conception et évaluer son impact, sans test de fonctionnement | Tester le fonctionnement du contrôle inexistant | Augmenter l'échantillon sur les autres contrôles | Ignorer ce risque faute de contrôle | On ne teste pas le fonctionnement d'un contrôle absent : la déficience est de conception.
! A | Le but est de vérifier que toutes les livraisons sont facturées. D'où faut-il partir ? | Des bons de livraison, pour remonter aux factures | Des factures, pour remonter aux bons de livraison | Du grand livre, pour remonter aux factures | Des relevés bancaires, pour remonter aux clients | Pour tester l'exhaustivité, on part du document source vers l'enregistrement.
! A | Le but est de vérifier que les ventes enregistrées sont réelles. D'où faut-il partir ? | Des ventes enregistrées, pour remonter aux bons de livraison | Des bons de livraison, pour aller aux ventes | Des commandes non livrées | Des avoirs émis après la clôture seulement | Pour tester la réalité, on part de l'enregistrement vers la pièce justificative.

# B | Quelle technique de collecte est utilisée ?
* Entretien | Échange oral avec des personnes de l'entité | L'auditeur demande au chef d'équipe d'expliquer comment il traite les retours. | L'auditrice pose des questions ouvertes à un comptable.
* Observation | Regarder une activité pendant qu'elle se déroule | L'auditeur assiste au comptage de la caisse sans intervenir. | L'auditrice regarde comment les visiteurs sont accueillis à l'entrée.
* Inspection | Examen de documents ou de biens matériels | L'auditeur examine l'état physique d'une machine. | L'auditrice lit les contrats et vérifie les signatures.
* Confirmation externe | Réponse écrite obtenue directement d'un tiers | La banque écrit directement à l'auditeur pour indiquer le solde. | Des clients répondent à l'auditrice sur le montant qu'ils doivent.
* Réexécution | L'auditeur refait lui-même un contrôle ou un calcul | L'auditeur refait le rapprochement bancaire déjà réalisé par le comptable. | L'auditrice recalcule les intérêts à partir des données de base.
* Questionnaire | Série de questions écrites adressée à plusieurs personnes | Un formulaire en ligne est envoyé à trois cents salariés. | Une liste de questions à cocher porte sur l'existence des contrôles.

# B | Quelle sorte de test documentaire ou de procédure est décrite ?
* Vérification sur pièces (vouching) | Partir de l'enregistrement pour remonter au document source | D'une écriture comptable, l'auditeur remonte à la facture. | De la ligne du journal, l'auditrice cherche le bon de livraison.
* Traçage (tracing) | Partir du document source pour aller vers l'enregistrement | D'un bon de réception, l'auditeur va jusqu'à l'écriture. | De la fiche de vente, l'auditrice avance vers le journal.
* Recalcul | Vérification de l'exactitude mathématique | L'auditeur refait l'addition des lignes d'une facture. | L'auditrice vérifie la multiplication des heures par le taux.
* Analyse par balayage (scanning) | Recherche visuelle ou automatique d'éléments inhabituels | L'auditeur parcourt une liste pour y repérer des montants étranges. | L'auditrice survole le journal à la recherche d'écritures de week-end.

# B | Quelle qualité ou quel défaut des éléments probants est illustré ?
* Suffisance | Quantité permettant à une personne prudente et informée d'arriver à la même conclusion | L'équipe a examiné assez de dossiers pour qu'un tiers conclue comme elle. | Trois dossiers seulement sur dix mille ne permettraient pas de conclure, on en ajoute.
* Pertinence | Lien logique entre l'information et l'objectif | Pour savoir si un stock existe, on va le compter au lieu de lire son prix. | L'information recueillie répond exactement à la question posée par la mission.
* Fiabilité | Degré de confiance accordé à la source et à la méthode | Une confirmation reçue de la banque est préférée à une copie fournie par l'entité. | L'original est retenu plutôt qu'une photocopie douteuse.
* Utilité | Aide l'organisation à atteindre ses objectifs | Les données recueillies permettent à la direction de corriger la cause du retard. | L'auditrice retient l'information qui aide réellement à décider.

# B | Quel élément probant est décrit ?
* Élément physique | Obtenu par observation directe ou inspection | Une photo montre des extincteurs vides. | L'auditeur touche et compte les lingots du coffre.
* Élément documentaire | Contenu dans des écrits ou des fichiers | Un contrat signé précise le prix convenu. | Un courriel archivé contient l'accord du directeur.
* Élément testimonial | Déclaration orale ou écrite d'une personne | Le magasinier affirme que la porte est souvent ouverte. | Une salariée raconte comment l'incident s'est produit.
* Élément analytique | Obtenu par comparaison, calcul ou raisonnement | Le ratio des frais par employé révèle une hausse anormale. | La relation entre énergie consommée et production paraît incohérente.

# B | De quelle sorte de preuve s'agit-il, selon son origine ?
* Preuve obtenue directement par l'auditeur | L'auditeur produit ou constate lui-même l'information | L'auditeur compte lui-même la caisse. | L'auditrice calcule elle-même la prime.
* Preuve externe reçue directement | Un tiers indépendant répond à l'auditeur sans passer par l'entité | L'avocat externe envoie sa réponse au bureau de l'audit interne. | Un fournisseur adresse son relevé à l'auditrice.
* Preuve externe détenue par l'entité | Document d'un tiers qui a transité par l'entité | L'entité remet à l'auditeur un relevé bancaire qu'elle a reçu. | Une facture de fournisseur est tirée des classeurs de l'entité.
* Preuve interne | Document créé et conservé par l'entité | L'entité fournit un bon de sortie qu'elle a rédigé. | Une feuille de présence préparée par le service est remise à l'équipe.
* Affirmation orale non corroborée | Propos que rien d'autre ne confirme | Le chef de service assure que tout est contrôlé, sans rien montrer. | Un employé dit de mémoire que l'accord a été donné.

# B | Quelle solution technologique est décrite ?
* Automatisation robotisée des processus (RPA) | Logiciel qui exécute des tâches répétitives selon des règles | Un robot logiciel recopie chaque jour des données d'un écran à un autre. | Un programme suit toujours les mêmes clics pour télécharger des relevés.
* Apprentissage automatique | Modèle qui apprend à partir de données pour prédire ou classer | Un modèle entraîné sur les fraudes passées note les nouvelles transactions. | L'outil améliore ses prévisions à mesure qu'il reçoit des exemples.
* IA générative | Modèle qui produit du texte, des images ou du code | L'auditrice obtient un premier résumé d'un long contrat, puis le vérifie. | Un assistant rédige un brouillon de programme de travail à partir d'une consigne.
* Surveillance continue | Contrôle automatisé et régulier mené par le management | Le service financier reçoit chaque jour les alertes de dépassement de seuil. | Les opérationnels suivent en permanence les exceptions de leur processus.
* Audit continu | Tests automatisés et fréquents menés par l'audit interne | L'équipe d'audit exécute chaque semaine des requêtes sur tous les paiements. | Des scripts des auditeurs évaluent sans arrêt les risques et contrôles.
* Tableau de bord interactif | Présentation visuelle et dynamique d'indicateurs | Un écran avec filtres montre les anomalies par région. | Des graphiques mis à jour aident le comité à explorer les résultats.

# B | Quel risque lié à l'IA ou aux données est décrit ?
* Biais du modèle | Résultats systématiquement faussés au détriment d'un groupe ou d'un cas | L'outil de recrutement écarte plus souvent les candidatures de femmes. | Le modèle, nourri de cas d'une seule région, juge mal les autres.
* Hallucination | Contenu inventé présenté comme vrai | L'assistant cite une loi qui n'existe pas. | Le résumé produit mentionne un chiffre absent du document.
* Manque d'explicabilité | Impossibilité de comprendre comment le résultat est obtenu | Nul ne sait dire pourquoi l'algorithme a refusé ce crédit. | Le fonctionnement interne de l'outil reste une boîte noire.
* Fuite de données | Divulgation d'informations confidentielles par l'outil | Un auditeur colle un contrat secret dans un service en ligne public. | Des données clients saisies dans l'outil se retrouvent chez un tiers.
* Dérive du modèle | Baisse de performance quand la réalité change | Les prévisions, bonnes l'an dernier, deviennent fausses avec les nouvelles habitudes d'achat. | L'outil n'a pas été réentraîné et son taux d'erreur monte peu à peu.

# B | Quel outil de représentation des processus est décrit ?
* Logigramme | Schéma des étapes et décisions à l'aide de symboles | Un losange indique une décision et un rectangle une action. | Un dessin montre l'enchaînement des étapes d'un remboursement.
* Diagramme à couloirs (swimlane) | Schéma qui range les étapes par acteur ou service | Chaque service occupe une bande, ce qui fait ressortir les passages de relais. | On voit dans quelle colonne de responsabilité se situe chaque tâche.
* Narration | Description écrite du processus | L'auditeur rédige un texte de deux pages qui raconte le circuit. | Un paragraphe décrit, phrase après phrase, qui fait quoi.
* Matrice RACI | Tableau des rôles : réalise, approuve, consulté, informé | Un tableau précise qui réalise et qui rend compte pour chaque tâche. | Une grille montre que personne n'est responsable de l'étape trois.
* Diagramme de flux de données | Schéma de la circulation des données entre sources, traitements et stockages | Le dessin montre d'où viennent les informations et où elles sont stockées. | On suit le parcours d'une donnée client entre les applications.

# B | Quel type d'analyse de données est décrit ?
* Analyse descriptive | Résume ce qui s'est passé | Un tableau donne le total des ventes par mois. | On calcule la moyenne et le maximum des dépenses de l'an passé.
* Analyse diagnostique | Explique pourquoi cela s'est passé | On cherche la raison de la chute des ventes en mars. | On croise les données pour comprendre l'origine des retards.
* Analyse prédictive | Estime ce qui pourrait arriver | Un modèle estime quels clients risquent de ne pas payer. | On projette le nombre de pannes du prochain trimestre.
* Analyse prescriptive | Recommande l'action à mener | L'outil propose le meilleur trajet pour réduire les coûts. | Un algorithme indique quelle quantité commander pour maximiser la marge.

# B | Quelle caractéristique ou étape de traitement des données est décrite ?
* Données structurées | Informations organisées en lignes et colonnes | Une table contient le numéro, la date et le montant des factures. | Les soldes clients sont extraits d'une base relationnelle.
* Données non structurées | Informations sans format fixe | L'équipe analyse des courriels et des enregistrements vocaux. | Des photos de chantier et des textes libres sont étudiés.
* Nettoyage des données | Correction des doublons, erreurs et valeurs manquantes | On supprime les lignes en double avant l'analyse. | Les dates écrites de trois façons sont mises au même format.
* Validation de l'exhaustivité | Vérification que toutes les données attendues ont été reçues | On compare le nombre de lignes extraites au total du système. | On rapproche la somme du fichier du solde du grand livre.
* Visualisation | Représentation graphique pour faire ressortir un message | Un nuage de points fait ressortir trois agences atypiques. | Une courbe montre l'envolée des frais en fin d'année.

# B | Quelle procédure analytique est utilisée ?
* Analyse de tendance | Évolution d'une donnée dans le temps | On étudie les frais de voyage sur cinq ans. | On suit mois par mois le taux de retour des produits.
* Analyse de ratio | Rapport entre deux grandeurs à une date donnée | On divise les actifs courants par les dettes à court terme. | On rapporte le bénéfice net au chiffre d'affaires.
* Analyse des écarts | Différence entre le réel et le prévu | On compare les dépenses au budget et on explique le dépassement. | Le coût standard est comparé au coût effectif.
* Analyse comparative externe | Rapprochement avec d'autres organisations | Le délai de recouvrement est rapproché de la moyenne du secteur. | On situe les coûts face à ceux des concurrents.
* Test de vraisemblance | Estimation indépendante pour juger si un montant est plausible | On multiplie l'effectif par le salaire moyen pour juger la masse salariale. | On estime les loyers à partir du nombre de logements.
* Analyse de régression | Mesure statistique de la relation entre des variables | Une équation relie les heures machine au coût d'entretien. | On modélise les ventes en fonction de la publicité et du prix.

# B | Quel composant du constat d'audit est illustré ?
* Situation constatée | Ce qui existe réellement | « Douze dossiers sur quarante n'ont pas de signature. » | « Les comptes de huit anciens salariés sont encore actifs. »
* Critère | Ce qui devrait être | « La politique exige deux signatures au-delà de 5 000. » | « Les accès doivent être supprimés le jour du départ. »
* Cause | Raison de l'écart | « Personne n'a été désigné pour prévenir le service informatique. » | « Les nouveaux acheteurs n'ont pas été formés à la règle. »
* Effet | Conséquence ou risque qui en résulte | « Des paiements non autorisés pourraient atteindre 200 000. » | « Un ancien salarié pourrait consulter des données clients. »
* Recommandation | Action proposée pour traiter la cause | « Créer une alerte automatique des ressources humaines vers l'informatique. » | « Former chaque acheteur dans le mois de son arrivée. »

# B | Quelle technique d'analyse des causes ou des priorités est utilisée ?
* Cinq pourquoi | Questions successives jusqu'à la cause profonde | L'équipe demande cinq fois de suite pourquoi l'erreur est survenue. | Chaque réponse devient la question suivante jusqu'à la vraie origine.
* Diagramme d'Ishikawa | Schéma en arête de poisson classant les causes par famille | Les causes sont rangées en méthodes, matériel, main-d'œuvre et milieu. | Un schéma en forme de poisson réunit les origines possibles du défaut.
* Diagramme de Pareto | Classement montrant les quelques causes à l'origine de la plupart des effets | Un graphique montre que 20 % des motifs expliquent 80 % des plaintes. | Les causes sont rangées par fréquence décroissante avec une courbe cumulée.
* Arbre de défaillances | Décomposition logique d'un événement redouté en causes combinées | Partant de la panne, on descend vers les combinaisons d'événements avec des portes ET et OU. | Un schéma logique part de l'accident et remonte vers ses conditions.
* Analyse coûts-avantages | Comparaison des coûts et des bénéfices d'une solution | On met en balance le prix d'un nouvel outil et les pertes évitées. | On chiffre ce que rapporterait chaque option avant de choisir.

# B | Quel facteur rend ici le constat significatif ?
* Ampleur financière | Montant élevé en jeu | L'erreur porte sur 15 % du résultat annuel. | Le trop-payé atteint plusieurs millions.
* Fréquence | Répétition ou étendue de l'écart | Le même oubli apparaît dans toutes les agences visitées. | L'anomalie revient chaque semaine depuis un an.
* Conséquence juridique | Exposition à des sanctions ou des procès | L'écart enfreint une loi et expose à une amende. | Le régulateur pourrait retirer l'agrément.
* Atteinte à la réputation | Perte de confiance du public | L'affaire ferait la une si elle était connue. | Les clients pourraient se détourner de la marque après la révélation.
* Sécurité des personnes | Danger pour la vie ou la santé | Une issue de secours est bloquée par des caisses. | Des salariés manipulent un produit toxique sans gants.

# B | Quelle qualité ou règle des documents de travail est illustrée ?
* Exhaustivité | Le dossier contient tout ce qui est nécessaire pour comprendre et refaire les travaux | Un auditeur expérimenté étranger à la mission peut refaire le test avec le seul dossier. | Source, période, méthode et résultat figurent sur la feuille.
* Références croisées | Liens entre constats, tests et pièces | Chaque chiffre du rapport renvoie à la feuille qui le justifie. | Un index relie le programme de travail aux pièces.
* Conservation | Durée et mode de garde des dossiers | Les dossiers sont gardés selon les exigences légales et la politique. | Une règle fixe à sept ans la durée d'archivage.
* Contrôle d'accès | Protection contre la lecture ou la modification non autorisée | Le dossier électronique est verrouillé après la clôture. | Seule l'équipe peut modifier les feuilles.
* Preuve de revue | Trace de l'examen par un superviseur | Les initiales du chef de mission et la date figurent sur la feuille. | Les remarques du réviseur et leurs réponses sont gardées.

# B | Quelle conclusion ou étape de synthèse est décrite ?
* Constat individuel | Résultat isolé issu d'un test | Un écart est relevé dans le processus de stock d'un site. | Un test montre qu'un contrôle précis n'a pas été appliqué.
* Regroupement de constats | Réunion d'observations liées pour en dégager le sens | Trois anomalies mineures sont réunies, car elles viennent de la même cause. | L'équipe rassemble les écarts semblables de plusieurs sites sous un même thème.
* Conclusion de la mission | Jugement global par rapport aux objectifs | « Dans l'ensemble, les contrôles du processus répondent à leur objectif. » | L'équipe résume son avis sur l'ensemble des points examinés.
* Conclusion transversale | Jugement tiré de plusieurs missions au niveau d'une entité ou de l'organisation | À partir de douze missions, un avis porte sur le contrôle interne du groupe. | Le responsable de l'audit interne dégage un thème commun de l'année entière.

## B | les éléments probants
+ Une source indépendante est en général plus fiable qu'une source interne.
+ Un original est en général plus fiable qu'une copie.
+ Un contrôle interne efficace renforce la fiabilité des données produites.
+ Un témoignage doit en principe être corroboré.
+ Une information peut être fiable sans être pertinente.
- La quantité compense toujours une mauvaise qualité. | Beaucoup de preuves peu fiables restent insuffisantes.
- Une déclaration orale vaut plus qu'une confirmation écrite. | L'écrit d'un tiers est en général plus fiable.
- Observer une fois prouve que le contrôle marche toute l'année. | L'observation ne vaut que pour le moment observé.
- Une preuve informatique est toujours exacte. | Elle dépend des contrôles du système.
- L'auditeur doit ignorer les preuves contradictoires. | Il doit les analyser avant de conclure.

## B | l'usage de la technologie en mission
+ L'exactitude et l'exhaustivité des données sont à vérifier avant l'analyse.
+ L'auditeur reste responsable des conclusions tirées d'un outil d'IA.
+ L'analyse de données permet de tester toute une population.
+ Les résultats inattendus doivent être examinés avant de conclure.
- Un logiciel supprime le besoin de jugement. | L'interprétation demande toujours un jugement.
- Toute exception repérée est une fraude. | Beaucoup d'exceptions ont une explication légitime.
- L'IA peut signer la conclusion de la mission. | La responsabilité reste humaine.
- Les données de l'entité peuvent être versées dans tout outil public. | La confidentialité impose des outils autorisés.

## B | les procédures analytiques
+ Elles supposent une relation attendue entre les données.
+ Un écart inattendu appelle des recherches complémentaires.
+ Elles peuvent servir dès la planification.
+ Elles aident à repérer des opérations inhabituelles.
- Un écart prouve à lui seul une erreur. | Il indique seulement qu'il faut chercher une explication.
- L'absence d'écart prouve l'absence de problème. | Une relation normale peut cacher des erreurs qui se compensent.
- Elles ne portent que sur des données financières. | Elles utilisent aussi des données non financières.
- Elles remplacent toujours les autres tests. | Elles les complètent le plus souvent.

## B | les documents de travail
+ Ils appuient les constats et les conclusions.
+ Leur accès est contrôlé par le responsable de l'audit interne.
+ Ils font l'objet d'une revue de supervision.
+ Ils peuvent être électroniques.
- Ils appartiennent à l'entité auditée. | Ils sont la propriété de l'organisation, sous le contrôle de l'audit interne.
- Ils contiennent uniquement les anomalies. | Ils retracent aussi les tests sans anomalie.
- Ils sont détruits dès l'envoi du rapport. | Leur conservation suit la politique et la loi.
- Ils peuvent être remis à tout tiers qui le demande. | Une autorisation est nécessaire.

! B | Le chef comptable explique un écart important. Aucune pièce n'appuie ses propos. Que faire ? | Chercher des éléments qui confirment ou infirment l'explication | Accepter l'explication, car il est compétent | Conclure à une fraude | Retirer l'écart du dossier | Un témoignage doit être corroboré avant d'être retenu.
! B | Une analyse de tous les paiements fait ressortir 120 doublons possibles. Quelle est la prochaine étape ? | Examiner ces éléments pour écarter les faux positifs | Signaler 120 fraudes au Conseil | Recouvrer aussitôt les sommes | Supprimer les lignes du fichier | Une exception est un indice à vérifier, pas une conclusion.
! B | Deux auditeurs tirent des conclusions opposées des mêmes documents de travail. Quel défaut est le plus probable ? | Les éléments probants ou leur documentation sont insuffisants | Le dossier contient trop de références croisées | Les documents ont été revus | Les critères sont connus | Des informations suffisantes conduisent des personnes informées à la même conclusion.

# C | Quelle activité de supervision est décrite ?
* Revue des documents de travail | Examen des travaux pour vérifier qu'ils appuient les conclusions | Le chef de mission relit les feuilles et demande un test supplémentaire. | Le superviseur s'assure que chaque constat est justifié.
* Approbation du programme de travail | Accord donné avant le début des tests | Le responsable valide les procédures avant le travail sur le terrain. | Une modification des tests est soumise au superviseur avant d'être appliquée.
* Coordination de l'équipe | Répartition et suivi des tâches | Le chef de mission redistribue les tests après l'absence d'un collègue. | Un point quotidien permet de suivre qui fait quoi.
* Accompagnement et formation | Aide apportée aux auditeurs pendant la mission | Le superviseur montre à un débutant comment mener un entretien. | Une auditrice expérimentée guide un junior dans son premier test.
* Évaluation des auditeurs | Appréciation du travail de chacun | Après la mission, le superviseur donne un retour écrit à chacun. | Une grille mesure les points forts et les progrès de l'auditrice.

# C | Quelle communication est la plus adaptée ?
* Réunion d'ouverture | Échange de début de mission sur les objectifs, le périmètre et le calendrier | L'équipe présente à l'entité les dates et le but des travaux à venir. | On désigne un interlocuteur et on explique le déroulement prévu.
* Communication intermédiaire | Information transmise pendant les travaux | Un point d'avancement signale à l'entité un constat qui ne peut attendre. | Le changement de périmètre est annoncé à mi-parcours.
* Réunion de clôture | Discussion des résultats avant la version finale | On présente les constats au management pour recueillir ses réactions avant le rapport. | Les erreurs de fait sont corrigées avec l'entité avant la diffusion.
* Escalade | Transmission à un niveau supérieur d'une question grave ou bloquée | Le refus d'accès étant maintenu, le sujet est porté au responsable de l'audit interne. | Un danger immédiat est signalé à la direction générale sans attendre.
* Rapport final | Communication officielle des résultats de la mission | Le document diffusé présente objectifs, périmètre, conclusions et plans d'action. | La version définitive est envoyée aux destinataires désignés.

# C | Quelle technique de communication est illustrée ?
* Écoute active | Attention portée à l'interlocuteur, avec reformulation | L'auditeur résume la réponse pour s'assurer d'avoir compris. | L'auditrice hoche la tête et redit l'idée avec ses mots.
* Question ouverte | Question qui appelle une réponse développée | « Comment traitez-vous une réclamation ? » | « Que se passe-t-il quand le système tombe en panne ? »
* Question fermée | Question à réponse brève, par oui ou non ou par un fait précis | « Avez-vous signé ce bon ? » | « Le contrôle a-t-il été fait en mars ? »
* Question orientée | Question qui suggère la réponse attendue | « Vous vérifiez toujours les factures, n'est-ce pas ? » | « Vous êtes bien d'accord que cette règle est inutile ? »
* Communication non verbale | Message transmis par les gestes, le ton ou la posture | L'interlocuteur croise les bras et évite le regard. | Un long silence et un visage tendu suivent la question.

## C | la supervision des missions
+ Elle s'exerce de la planification jusqu'à la fin de la mission.
+ Son étendue dépend de l'expérience des auditeurs et de la complexité.
+ Elle laisse une trace documentée.
+ Le responsable de l'audit interne en garde la responsabilité, même en la déléguant.
- Elle commence après la diffusion du rapport. | Elle couvre toute la mission.
- Elle est inutile avec des auditeurs certifiés. | Elle reste nécessaire, avec une intensité adaptée.
- Elle consiste seulement à corriger l'orthographe. | Elle porte sur la qualité et l'appui des conclusions.
- Elle est confiée à l'entité auditée. | Elle relève de la fonction d'audit interne.

## C | la communication pendant la mission
+ Un risque grave est communiqué sans attendre le rapport final.
+ Les changements de périmètre sont annoncés aux parties concernées.
+ Les désaccords sont discutés avec le management.
+ Elle peut être orale ou écrite.
- Aucun échange n'est permis avant le rapport. | Des échanges réguliers évitent les surprises.
- Tous les détails sont envoyés d'emblée au Conseil. | Le niveau d'information dépend de l'importance.
- Seules les bonnes nouvelles sont partagées. | La communication doit être objective.
- L'entité peut supprimer les constats qui lui déplaisent. | Elle peut réagir, pas censurer.

! C | Pendant les travaux, l'équipe découvre une fuite de gaz dans l'atelier. Que doit-elle faire ? | Prévenir immédiatement les responsables | Le noter pour le rapport final | Attendre la réunion de clôture | Vérifier d'abord le budget de la mission | Un danger immédiat exige une communication sans délai.
! C | Un auditeur débutant et un auditeur expérimenté travaillent sur la même mission. Quelle supervision convient ? | Une supervision plus étroite pour le débutant | La même intensité pour tous | Aucune supervision pour les deux | Une supervision du débutant par l'entité | L'étendue de la supervision dépend de la compétence et de la complexité des travaux.
`);

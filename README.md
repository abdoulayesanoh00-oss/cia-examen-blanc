# CIA Prépa complète

Application web en français pour préparer les trois parties de la certification CIA (Certified Internal Auditor) : cours, restitution, quiz, cartes mémoire et examens blancs. Elle s'installe sur le téléphone et marche sans connexion.

## Le parcours

1. **Lire** : 54 chapitres selon le programme officiel 2025, avec exemples, pièges d'examen et notions à maîtriser
2. **Restituer** : écrire de mémoire, puis comparer avec les points attendus
3. **Quiz** : 15 questions du chapitre, avec correction immédiate
4. **Cartes mémoire** : 503 notions, revues à intervalles croissants
5. **Examens blancs** : format officiel (125 questions en 150 minutes, puis 100 en 120 minutes) ou court, avec chronomètre

L'application calcule aussi un rythme de travail selon la date de l'examen et propose les chapitres à relire après chaque séance.

## La banque de questions

3 501 questions originales, bâties sur 881 notions : 2 012 mises en situation, 1 006 définitions, 322 énoncés à juger, 126 calculs et 35 cas de décision. Une même notion est abordée sous plusieurs angles, mais un examen blanc n'interroge jamais deux fois la même.

Ce ne sont pas de vraies questions de l'examen. Comme le cours, elles ont été rédigées avec une IA, d'après le programme 2025, et n'ont pas été relues par un formateur certifié.

### Ajouter des questions

Les fichiers `banque/partie*.js` suivent un format simple, une ligne par élément. La lettre désigne le domaine.

```
# A | Question posée pour chaque situation ?
* Notion | Définition sans point final | Situation 1. | Situation 2.

## A | sujet
+ Énoncé exact.
- Énoncé faux. | Pourquoi il est faux.

! A | Question ? | Bonne réponse | Leurre | Leurre | Leurre | Explication.
```

Il faut au moins quatre notions par bloc `#`, et trois énoncés de chaque sorte par bloc `##`. Les choix sont mélangés à l'affichage.

### Modifier le cours

Les fichiers `cours/partie*.js` suivent le même esprit.

```
@ A | Titre du chapitre
& début du titre d'un bloc de la banque (relie ses questions au chapitre)
Paragraphe, avec des **mots importants**.
= Sous-titre
> Exemple.
~ Piège d'examen.
? Question de restitution. | point attendu ; point attendu
```

Ne reformulez pas une question existante sans raison : les scores enregistrés dépendent de son texte.

## Mettre en ligne avec GitHub Pages

**Settings**, **Pages**, **Deploy from a branch**, branche `main`, dossier `/ (root)`, puis **Save**.

## Développement

Aucune dépendance à installer.

```sh
python3 -m http.server 8000   # puis ouvrir http://localhost:8000
node --test                   # tests de la banque et du cours
```

La progression est enregistrée dans le navigateur (`localStorage`) et n'est envoyée nulle part.

Application indépendante, sans lien avec l'IIA ni avec un éditeur de préparation. CIA et Certified Internal Auditor sont des marques de The Institute of Internal Auditors.

# CIA Prépa complète

Application web bilingue, en français et en anglais, pour préparer les trois parties de la certification CIA (Certified Internal Auditor) : cours, restitution, quiz, cartes mémoire et examens blancs. Elle s'installe sur le téléphone et marche sans connexion.

*Bilingual (French and English) study app for the three parts of the CIA exam: course, recall, quizzes, flashcards, and timed mock exams. Tap **EN** at the top right to switch to English.*

Le bouton **FR | EN**, en haut à droite, change la langue à tout moment, même pendant une séance. Les scores, les cartes et la séance en cours sont communs aux deux langues.

## Le parcours

1. **Lire** : 54 chapitres selon le programme officiel 2025, avec exemples, pièges d'examen et notions à maîtriser
2. **Restituer** : écrire de mémoire, puis comparer avec les points attendus
3. **Quiz** : 15 questions du chapitre, avec correction immédiate
4. **Cartes mémoire** : 503 notions, revues à intervalles croissants
5. **Examens blancs** : format officiel (125 questions en 150 minutes, puis 100 en 120 minutes) ou court, avec chronomètre

L'application calcule aussi un rythme de travail selon la date de l'examen et propose les chapitres à relire après chaque séance.

## La banque de questions

3 501 questions originales, bâties sur 881 notions : 2 012 mises en situation, 1 006 définitions, 322 énoncés à juger, 126 calculs et 35 cas de décision. Une même notion est abordée sous plusieurs angles, mais un examen blanc n'interroge jamais deux fois la même.

Ce ne sont pas de vraies questions de l'examen. Comme le cours, elles ont été rédigées avec une IA, dans les deux langues, d'après le programme 2025, et n'ont pas été relues par un formateur certifié.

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

### Version anglaise

Les fichiers `banque/en/` et `cours/en/` reprennent les fichiers français **ligne par ligne, dans le même ordre**, sans les lignes `&`. Toute ligne ajoutée, retirée ou déplacée en français doit l'être aussi en anglais : sinon, le chargement s'arrête avec le message « Traduction décalée ». Les calculs portent leurs deux textes dans `banque/calculs.js`, et l'interface dans `js/app.js`, avec `T('français', 'anglais')`.

Le français fixe l'identifiant des questions et le choix des leurres. Corriger un texte anglais ne touche donc jamais aux scores.

Ne reformulez pas une question française existante sans raison : les scores enregistrés dépendent de son texte.

## Mettre en ligne avec GitHub Pages

**Settings**, **Pages**, **Deploy from a branch**, branche `main`, dossier `/ (root)`, puis **Save**.

## Développement

Aucune dépendance à installer.

```sh
python3 -m http.server 8000   # puis ouvrir http://localhost:8000
node --test                   # tests de la banque, du cours et de l'anglais
```

La progression est enregistrée dans le navigateur (`localStorage`) et n'est envoyée nulle part.

Application indépendante, sans lien avec l'IIA ni avec un éditeur de préparation. CIA et Certified Internal Auditor sont des marques de The Institute of Internal Auditors.

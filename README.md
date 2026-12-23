# Examens blancs CIA

Application web en français pour préparer les trois parties de la certification CIA (Certified Internal Auditor). Elle s'installe sur le téléphone et marche sans connexion.

## Fonctions

- **Examen complet** au format officiel : 125 questions en 150 minutes (partie 1), 100 questions en 120 minutes (parties 2 et 3), avec les poids officiels de chaque domaine
- **Examen court** : 25 questions en 30 minutes
- **Entraînement** par partie ou par domaine, avec explication immédiate
- **Révision des erreurs**
- **Chronomètre** : temps écoulé et temps restant en direct, temps par question
- **Résultats** : score par domaine, comparaison à un objectif de 80 %, historique et correction détaillée

## La banque de questions

3 501 questions originales, bâties sur 881 notions : 2 012 mises en situation, 1 006 définitions, 322 énoncés à juger, 126 calculs et 35 cas de décision. Une même notion est abordée sous plusieurs angles, mais un examen blanc n'interroge jamais deux fois la même.

Ce ne sont pas de vraies questions de l'examen. Elles ont été rédigées avec une IA, d'après le programme 2025, et n'ont pas été relues par un formateur certifié.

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

## Mettre en ligne avec GitHub Pages

**Settings**, **Pages**, **Deploy from a branch**, branche `main`, dossier `/ (root)`, puis **Save**.

## Développement

Aucune dépendance à installer.

```sh
python3 -m http.server 8000   # puis ouvrir http://localhost:8000
node --test                   # tests de la banque et du tirage
```

Les résultats sont enregistrés dans le navigateur (`localStorage`) et ne sont envoyés nulle part.

Application indépendante, sans lien avec l'IIA. CIA et Certified Internal Auditor sont des marques de The Institute of Internal Auditors.

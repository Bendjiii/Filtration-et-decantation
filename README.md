# LabEau — Décantation et filtration des eaux usées (6ème)

Application web interactive de physique-chimie (niveau 6ème / Cycle 3) permettant de comprendre comment séparer les constituants d’un mélange hétérogène par **décantation** et par **filtration**, en application avec le traitement des eaux usées.

## Contenu pédagogique

1. **Mélanges homogènes et hétérogènes** : paillasse d’observation (à l’œil nu et à la loupe) et classement de 6 mélanges courants.
2. **La décantation** : simulation interactive de la séparation par gravité (eaux usées et eau + huile), vitesse normale ou accélérée, zones expliquées par infobulles.
3. **La filtration** : manipulation avec eau brute boueuse et trois milieux filtrants (grille 5 mm, sable 0,5 mm, papier filtre 0,01 mm) pour observer le résidu et le filtrat.
4. **La station d’épuration** : parcours en 4 étapes du traitement des eaux usées.
5. **Glossaire des termes** : définitions simples des 5 notions clés avec mode révision.
6. **Schémas à légender** : exercices interactifs sur la décantation (avant / après) et le montage de filtration.

## Publier sur La Forge des communs numériques éducatifs

Ce dépôt est déjà configuré pour **La Forge** (`forge.apps.education.fr`) avec **GitLab Pages** :

1. Créez un nouveau projet vide sur [forge.apps.education.fr](https://forge.apps.education.fr).
2. Envoyez l’ensemble des fichiers du projet sur la branche principale (`main` ou `master`), en incluant le fichier `.gitlab-ci.yml`.
3. Dans le menu du projet sur La Forge, allez dans **Compilation → Pipelines** : le job `pages` se lance automatiquement et déploie l’application.
4. Une fois le pipeline terminé, allez dans **Déploiement → Pages** pour récupérer le lien public de votre application (du type `https://<identifiant>.forge.apps.education.fr/<nom-du-projet>/`).

> Remarque : `vite.config.ts` utilise `base: './'` afin que tous les fichiers fonctionnent dans un sous-dossier sur GitLab Pages sans configuration supplémentaire.

## Développement en local

```bash
npm install
npm run dev
```

Pour compiler la version statique de production dans `dist/` :

```bash
npm run build
```

## Crédits et licence

Application réalisée à des fins éducatives avec Google AI Studio (modèle Gemini).  
Conception et développement : **Benjamin Marchetti**.  
Distribuée sous licence **MIT** (voir le fichier `LICENSE`).

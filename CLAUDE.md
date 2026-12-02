# Site cours systèmes et réseaux

Plateforme d'auto-formation 100 % locale : HTML, CSS, JS natifs. Aucun serveur, aucune dépendance externe, aucun CDN. Doit fonctionner en ouvrant index.html par double-clic (protocole file://).
Publiée aussi en PWA installable et hors ligne sur GitHub Pages : https://yannm21.github.io/site-cour-system-et-reseau/ (dépôt public YannM21/site-cour-system-et-reseau, branche main, racine).

## Fichiers de pilotage (à lire en début de session)
- PLAN.md : modules, chapitres, statuts. Source de vérité de l'avancement.
- ETAT.md : avancement, décisions, problèmes ouverts, prochaine étape.
- Mettre à jour les deux à la fin de chaque module ou avant de s'arrêter.

## Arborescence
```
index.html                      page unique : charge le CSS puis les scripts ci-dessous ; routage par ancre
                                (#/, #/m/m01, #/c/m01-c01/quiz, #/p/m01, #/examen, #/glossaire, #/parametres, #/recherche/<q>)
assets/css/style.css            styles communs (thème clair/sombre, classes SVG s-*, encadrés callout)
assets/js/core.js               registre du contenu (COURSE.register*), progression localStorage, chargeur de scripts
assets/js/search.js             index de recherche plein texte
assets/js/quiz.js               moteur de quiz commun (chapitres et examen)
assets/js/views.js              tableau de bord, sommaire, module, recherche, glossaire, paramètres
assets/js/chapter.js            page chapitre (onglets Cours, Exercices, Quiz, TP, Vidéos), projet, examen
assets/js/app.js                routeur, thème, menu mobile, import/export de la progression
content/manifest.js             liste des modules et chapitres (sommaire, navigation) — orchestrateur seul
content/mXX/mXX-cYY.cours.js    cours d'un chapitre (rédacteur) : objectifs, prérequis, cours, résumé, glossaire, vidéos
content/mXX/mXX-cYY.exos.js     exercices, quiz et TP du chapitre (agent exercices)
content/mXX/mXX-projet.js       projet de synthèse du module
content/examen/examen-final.js  examen final (à créer)
docs/CAHIER-DES-CHARGES.md      formats exacts, échappement, règles de rédaction, référentiel du labo (Transports Durand)
docs/CORRECTIONS.md             erreurs signalées par les agents, à trancher en relecture
tools/validate.js               contrôle du contenu : node tools/validate.js [mXX] [--strict]
tools/apply-relecture.js        applique un rapport docs/notes-agents/relecture-mXX.md (une occurrence exacte par passage) : node tools/apply-relecture.js <rapport> [--dry-run]
tools/plan-status.js            met à jour PLAN.md et ETAT.md : node tools/plan-status.js fait|projet|relu|agents|stats (voir l'en-tête)
manifest.json, sw.js            PWA : manifest et service worker (sw.js GÉNÉRÉ, ne pas l'éditer)
assets/icons/                   icônes de l'application (icon.svg, icon-192.png, icon-512.png)
tools/build-sw.js               régénère sw.js à partir de tools/sw.template.js : node tools/build-sw.js
tools/serve.js                  petit serveur HTTP de test (port 8765, déclaré dans .claude/launch.json)
```

## Règles techniques
- Pas de fetch(), pas de modules ES, pas de JSON chargé, pas de CDN ni de police web : tout doit marcher en file://. Les données sont des scripts classiques qui appellent `COURSE.registerChapter / registerExos / registerProjet / registerExamen` (formats exacts : docs/CAHIER-DES-CHARGES.md §4 à §7).
- Champs HTML entre backticks (`cours`, `enonce`, `correction`, `html`, `pourAllerPlusLoin`, `contexte`, `corrige`) : `` ` `` → `&#96;`, `${` → `$&#123;`, `\` → `&#92;`, `<` `>` `&` dans le code → `&lt;` `&gt;` `&amp;`. Les autres champs sont du texte brut, sans balise ni entité.
- Schémas en SVG intégré ou `<pre class="schema">`, jamais d'image ni de lien externe (liens externes seulement dans l'onglet Vidéos).
- Clés localStorage préfixées `ssr.` (`ssr.progress.v1`, `ssr.theme`, `ssr.notes.<id>`).
- Un fichier n'est « fait » que s'il passe `node tools/validate.js <module>` (0 erreur).
- Chemins toujours relatifs (jamais de « / » en tête) : le site est servi dans un sous-dossier GitHub Pages et en file://.
- Après TOUTE modification du site (contenu, CSS, JS, index.html) : `node tools/build-sw.js` puis commit et push, sinon les utilisateurs hors ligne gardent l'ancienne version.
- Ne pas modifier style.css ni les scripts de assets/js pour un seul chapitre : si un besoin est général, le faire une fois et le noter dans ETAT.md.

## Modèle de chapitre
Référence : content/m01/m01-c01.cours.js et content/m01/m01-c01.exos.js. La page chapitre (assets/js/chapter.js) affiche :
- onglet Cours : 1. Objectifs  2. Prérequis  3. Cours (avec schémas et exemples)  4. Résumé (points clés)  5. Glossaire, puis le bouton « J'ai lu et compris ce cours » ;
- onglets suivants : 6. Exercices corrigés (correction repliable)  7. Quiz noté  8. TP sur VM  9. Vidéos recommandées ;
- 10. Navigation précédent / suivant.

## Style rédactionnel
- Français, ton clair et direct, vouvoiement (utilisé dans tout le contenu existant ; détail : docs/CAHIER-DES-CHARGES.md §8).
- Exemples concrets de terrain (PME, commerce, helpdesk).
- Commandes dans des blocs de code, avec Windows et Linux quand les deux existent.
- Rien de vide, pas de « à compléter » ni de « etc. ».

## Sous-agents
- Rédacteur : lit ce fichier et le chapitre modèle, écrit son chapitre dans les fichiers, renvoie un rapport d'une ligne seulement.
- Relecteur : vérifie les fichiers d'un module sans rien modifier, renvoie une liste courte des erreurs (fichier, passage, correction proposée). L'orchestrateur les reporte dans docs/CORRECTIONS.md et applique les corrections.

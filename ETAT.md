# ETAT.md — Site cours systèmes et réseaux

> À lire en début de session, à mettre à jour en fin de module ou avant d'arrêter.
> Rester court : c'est un état, pas un journal. Remplacer plutôt qu'empiler.

## Où on en est
- Dernière mise à jour : 2026-12-02. **Projet terminé** : les 81 chapitres, les 15 projets et l'examen final sont rédigés, relus ([R] partout dans PLAN.md) et testés.
- Contrôles finaux : `node tools/validate.js --strict` → 0 erreur (321 794 mots de cours, 426 exercices, 1 184 questions de quiz, 60 questions d'examen + 3 cas pratiques) ; 440 routes affichées sans erreur JavaScript ni page vide via tools/serve.js (deux passages, le second après toutes les corrections) ; file:// vérifié avec Edge headless.
- 2026-12-02 : site transformé en PWA (manifest.json, icônes 192/512, sw.js qui met en cache les 192 fichiers à l'installation ; service worker enregistré seulement en http(s), double-clic intact) et publié : https://yannm21.github.io/site-cour-system-et-reseau/ — vérifié en ligne (sous-dossier), hors ligne (serveur arrêté) et en file://.
- Aucun agent en cours.
- Prochaine étape exacte : aucune obligatoire. Pistes facultatives : traiter les points ouverts ci-dessous (sorties « exemple représentatif » à confronter à de vrais systèmes Debian/Cisco/AD, contrôle visuel de tous les schémas SVG).

## Résumé de l'avancement
- Modules complets, relus et testés : les 15 (m01 à m15), plus l'examen final.
- Chapitres terminés (cours + exercices) : 81 / 81 ; cours valides : 81 / 81 ; projets : 15 / 15 ; examen final : rédigé et relu (détail dans PLAN.md).
- Relecture : modules relus m01, m02, m03, m04, m05, m06, m07, m08, m09, m10, m11, m12, m13, m14, m15. Erreurs signalées pour m01, m02, m03, m05 et suites de relecture : docs/CORRECTIONS.md.

## Décisions prises
(choix qui doivent rester constants dans tout le site)
- 2026-11-14 : page unique `index.html` + routage par ancre (`#/c/m01-c01/quiz`) ; contenu en scripts classiques `COURSE.registerChapter / registerExos / registerProjet / registerExamen` chargés dynamiquement, compatibles file:// — écarté : une page HTML par chapitre, JSON + fetch.
- 2026-11-14 : deux fichiers par chapitre (`.cours.js` rédacteur, `.exos.js` agent exercices) pour que deux agents ne touchent jamais le même fichier.
- 2026-11-14 : identifiants `mXX-cYY` figés (PLAN.md = content/manifest.js, contrôlé par le validateur).
- 2026-11-14 : un fichier n'est « fait » que s'il passe `node tools/validate.js` ; l'état réel = disque + validateur, jamais le compte rendu d'un agent.
- 2026-11-14 (confirmé le 2026-11-22) : vouvoiement, ton de grande école, cours de 2 500 à 5 000 mots, labo fictif Transports Durand (référentiel au §10 de docs/CAHIER-DES-CHARGES.md).
- 2026-11 (avant le 21, confirmé le 2026-11-22) : relecteur sans droit d'écriture, l'orchestrateur applique les corrections — écarté : relecteur qui corrige (corrections non tracées).
- 2026-11 (avant le 21) : SRV-SUP01 (Zabbix) et SRV-SAV01 (dépôt de sauvegarde) sous Debian 13, par cohérence avec m04.
- 2026-11 (avant le 21) : 3 à 4 agents Opus à la fois, module par module ; exos lancés dès que les cours d'un module passent ; chaque agent limité aux fichiers manquants ou invalides et doté d'un sous-dossier temporaire à son nom. Conseiller : Fable 5.2 (choix utilisateur).
- 2026-11-22 : adresses MAC des exemples = VirtualBox (`08:00:27`, laboratoire) ; SRV-HV01 reste Hyper-V en production (§10) — écarté : réécrire la capture du projet m05 en `00:15:5d`.
- 2026-12-02 : PWA « cache d'abord », version du cache = empreinte du contenu calculée par tools/build-sw.js ; mise à jour automatique au rechargement. Dépôt public YannM21/site-cour-system-et-reseau (fourni par l'utilisateur au lieu de « cours-systeme-reseau »), identité Git locale YannM21 avec adresse noreply GitHub ; univers-observable.html et réglages locaux de .claude exclus par .gitignore ; fins de ligne LF (.gitattributes).
- 2026-11-22 : chaque agent écrit ses remarques (erreurs de cours, ajouts au référentiel, sorties « exemple représentatif », incertitudes) au fil de l'eau dans `docs/notes-agents/<agent>.md` et ne renvoie qu'une ligne ; il écrit et valide un fichier à la fois — écarté : remarques dans le compte rendu final (perdues quand l'agent est coupé).
- 2026-11-22 : PLAN.md au format liste à cases (statuts [ ] [~] [x] [R]) ; le validateur accepte ce format et l'ancien tableau. ETAT.md à la racine (docs/ETAT.md n'est plus qu'un renvoi).

## Modifications des fichiers communs
(assets/css/style.css, assets/js/*.js, content/manifest.js, tools/)
- style.css : classes SVG pour les rédacteurs (`s-box`, `s-accent`, `s-warm`, `s-ok`, `s-line`, `s-line-accent`, `s-text`, `s-small`, `s-title`, `s-arrow`) ; encadrés `callout info|tip|warn|cas` ; libellé SVG « VRM » et recherche mobile corrigés (débordements).
- tools/plan-status.js (2026-12-01) : met à jour statuts de PLAN.md et compteurs de ETAT.md (remplace les scripts du dossier temporaire, effacé entre les sessions).
- tools/apply-relecture.js (2026-11-22) : applique un rapport de relecture, refuse tout passage absent ou ambigu.
- tools/validate.js : contrôles `\` et `${` dans les gabarits, balises inconnues ou mal équilibrées, entités dans le texte brut, « etc » hors chemins `/etc` ; 2026-11-22 : lecture de PLAN.md au format liste à cases.
- content/manifest.js : 15 modules, 81 chapitres (modifié par l'orchestrateur seul).

## Problèmes ouverts / à vérifier
- [x] Test navigateur 2026-12-02 : les 440 routes (5 onglets × 81 chapitres, 15 modules, 15 projets, examen, glossaire, paramètres, recherche) s'affichent via tools/serve.js sans erreur JavaScript ni page vide ; quiz m09-c04 corrigé à la volée avec explication ; mode sombre et largeur mobile 375 px sans débordement de page ; file:// (Edge headless) : examen, projet m10 et quiz m15-c05 rendus.
- [x] Relectures : les 15 modules et l'examen relus, toutes les corrections appliquées par tools/apply-relecture.js (détail : docs/CORRECTIONS.md, rapports : docs/notes-agents/relecture-*.md). Comptes de test, adresses MAC, commutation du siège, liaisons /30 et VLAN 998/999 fixés au §10.
- [x] Fin de parcours : examen final, validate --strict, test HTTP et file:// faits le 2026-12-02.
- [ ] Facultatif — sorties « exemple représentatif » (Debian, Cisco IOS, AD, Zabbix, Wireshark) non exécutées sur de vrais systèmes : plausibles et relues, à confronter si un labo est disponible (listes dans docs/notes-agents/*.md).
- [ ] Facultatif — schémas SVG : affichés sans erreur, mais pas tous contrôlés visuellement un par un.
- [ ] Facultatif — versions supposées fin 2026 (Debian 13, Ubuntu Server 24.04 LTS, Windows 11 24H2/25H2 voire 26H2, Windows Server 2025, Zabbix 7.0 LTS) : à réviser à chaque grande version.
- [ ] Facultatif — conflit d'adressage 10.255.0.8/30 : site hypothétique de Valence (projet m06) et liaison de secours (m08-c02), signalé dans le projet m06.
- [ ] Facultatif — commandes des corrigés de l'examen non enseignées dans les cours (Add-DhcpServerv4FailoverScope, ipconfig /registerdns, Disconnect-VMNetworkAdapter) : correctes, à présenter comme compléments.
- [ ] Restes de tests d'agents hors projet, supprimables : `C:\Users\yannm\AppData\Local\Temp\m02t-0a1f7a`, `m02acl.txt`, `m02export.reg`.
- [ ] `univers-observable.html` à la racine : fichier étranger au projet, laissé intact.

## Ne pas refaire
(pistes testées et abandonnées, pour éviter de recommencer)
- Scripts node passés en heredoc à Git Bash (`node - <<EOF`) : des barres obliques inverses peuvent disparaître (expressions régulières cassées sans erreur). Écrire le script dans un fichier (outil Write ou heredoc vers /tmp) et éviter les expressions régulières, ou vérifier les compteurs après coup.
- 14 agents en parallèle : tous coupés par la limite d'utilisation de 5 h, fichiers vides. Rester à 3-4.
- Consigne « écrire d'abord un squelette » : laisse des fichiers vides après une coupure. Un seul Write complet par fichier.
- Dossier temporaire commun aux agents : collisions. Un sous-dossier par agent.
- `Set-Content` / `Out-File` sous PowerShell 5.1 pour écrire du contenu : encodage ANSI. Utiliser l'outil Write (UTF-8).
- Volet navigateur de l'application sur file:// : instantané sans JavaScript. Tester via `tools/serve.js` ou Edge headless (`msedge.exe --headless=new --disable-gpu --virtual-time-budget=5000 --dump-dom "file:///D:/cours-sys-res/index.html#/c/m01-c01/quiz"`).
- Reprendre un agent d'une session précédente par SendMessage : impossible après fermeture ; relancer un agent neuf limité aux fichiers manquants.

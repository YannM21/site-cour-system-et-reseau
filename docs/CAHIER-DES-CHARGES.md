# CAHIER DES CHARGES — rédaction des chapitres (v1)

À transmettre **intégralement** à chaque sous-agent. Le chapitre de référence est `content/m01/m01-c01.cours.js` + `content/m01/m01-c01.exos.js` : lisez-le avant d'écrire.

## 1. Contexte
- Plateforme d'apprentissage systèmes et réseaux, 100 % locale : on ouvre `index.html` par double-clic (protocole `file://`).
- Conséquences techniques **impératives** : pas de `fetch`, pas d'import/`type="module"`, pas de JSON chargé, pas de CDN, pas de police web, pas d'image distante. Chaque fichier de contenu est un script classique qui appelle une fonction globale.
- Apprenant : technicien informatique de terrain, bases en développement web, vise technicien systèmes et réseaux / helpdesk. Niveau du parcours : grand débutant → junior avancé.

## 2. Fichiers et nommage
- Les identifiants sont figés dans `PLAN.md`. Ne jamais en créer ni en renommer.
- Cours : `content/<module>/<id>.cours.js` (ex. `content/m05/m05-c02.cours.js`). Écrit par l'agent rédacteur du module.
- Exercices, quiz, TP : `content/<module>/<id>.exos.js`. Écrit par l'agent exercices.
- Projet de synthèse : `content/<module>/<module>-projet.js`. Écrit par l'agent exercices.
- Examen final : `content/examen/examen-final.js`.
- **Chaque agent écrit uniquement dans ses propres fichiers.** Ne jamais modifier `index.html`, `assets/`, `content/manifest.js`, ni les fichiers d'un autre agent.
- Encodage UTF-8 (outil Write). Ne jamais utiliser `Set-Content`/`Out-File` PowerShell.

## 3. Règles de syntaxe JavaScript (sinon le site casse)
- Le HTML des cours est dans des gabarits littéraux délimités par des accents graves (backticks).
- **Interdit à l'intérieur** : le caractère accent grave (écrire `&#96;`), la séquence `${` (écrire `$&#123;`) et **la barre oblique inverse** `\` (écrire `&#92;`, ex. `C:&#92;Users&#92;Public`, `DOMAINE&#92;utilisateur`) : dans un gabarit littéral, `\` est un caractère d'échappement qui corrompt le texte ou provoque une erreur de syntaxe. En Bash, utiliser `$(commande)` plutôt que les backticks.
- Dans les chaînes entre guillemets doubles (champs texte brut), écrire la barre oblique inverse doublée : `"C:\\Users"`.
- Dans le HTML, échapper `<` et `>` dans le code affiché : `&lt;` `&gt;` (ex. `ls &gt; liste.txt`, `&lt;nom&gt;`). `&` → `&amp;` dans le code (ex. `cmd1 &amp;&amp; cmd2`).
- **Seuls ces champs sont du HTML** : `cours`, `enonce`, `correction`, `html` (étapes), `pourAllerPlusLoin`, `contexte`, `corrige`. Ils s'écrivent entre backticks.
- **Tous les autres champs sont du texte brut** (le site les échappe) : `objectifs`, `prerequis`, `resume`, `glossaire`, `videos`, tous les `titre`, `q`, `choix`, `explication`, `objectif`, `materiel`, `verification`, `cahierDesCharges`, `livrables`, `grille`, `duree`. Ils s'écrivent entre guillemets doubles `"..."` (échapper `\"`), **sans balise ni entité** : y écrire `<`, `>` et `&` tels quels.
- Dans les champs HTML, fermer toutes les balises (`<li>…</li>`, `<p>…</p>`) ; balises autorisées : titres h2-h4, p, listes, strong, em, code, pre, kbd, table, div, span, figure, figcaption, details, summary, dl, dt, dd, br, hr, blockquote, et les éléments SVG courants. Pas de `<a>`, `<img>`, `<script>`, `<style>`.
- Vérification obligatoire après écriture : `node --check <fichier>` puis `node tools/validate.js <module>`.

## 4. Format du fichier cours (`<id>.cours.js`)
```js
COURSE.registerChapter({
  id: "m05-c02",
  objectifs: ["Phrase commençant par un verbe d'action mesurable", "..."],   // 4 à 7
  prerequis: ["Chapitre m05-c01 ou notion…", "..."],                          // 1 à 5 (texte libre)
  cours: `...HTML...`,         // le cours détaillé (voir §8)
  resume: ["Point clé…", "..."],                                              // 6 à 12 points
  glossaire: [{ terme: "Trame", definition: "…" }],                          // 8 à 20 entrées
  videos: [
    { type: "chaine", titre: "Nom de la chaîne", detail: "Pourquoi / quelle playlist" },
    { type: "recherche", titre: "texte exact à taper dans YouTube", detail: "ce qu'on doit y trouver" }
  ]                                                                           // 3 à 6
});
```

## 5. Format du fichier exercices (`<id>.exos.js`)
```js
COURSE.registerExos({
  id: "m05-c02",
  exercices: [                                  // 3 à 6, difficulté croissante
    { titre: "…", niveau: 1, enonce: `HTML`, correction: `HTML détaillé, avec le raisonnement` }
  ],                                             // niveau : 1 facile, 2 moyen, 3 difficile
  quiz: {
    seuil: 70,                                   // % pour valider
    questions: [                                 // 10 à 15
      { q: "Énoncé ?", choix: ["A", "B", "C", "D"], bonne: 1, explication: "Pourquoi B est juste et pourquoi les autres sont faux." }
    ]                                            // bonne = index (0-based) dans choix ; 3 ou 4 choix
  },
  tp: {
    titre: "…",
    duree: "1 h 30",
    objectif: "…",
    materiel: ["VM Debian 13 (2 Go RAM, 20 Go disque)", "…"],
    etapes: [{ titre: "…", html: `HTML avec commandes` }],               // 4 à 10 étapes
    verification: ["Critère vérifiable de réussite", "…"],
    pourAllerPlusLoin: `HTML`
  }
});
```
- Bonne réponse répartie sur les différentes positions (pas toujours la même).
- Mélanger questions de connaissance, de compréhension et **mises en situation** (« Un utilisateur appelle… que vérifiez-vous en premier ? »).
- Les TP se font sur VM gratuite, avec les machines et adresses du **référentiel du laboratoire (§10)** : VirtualBox / Hyper-V / Proxmox, Debian 13, Ubuntu Server 24.04 LTS, Windows Server 2025 et Windows 11 en version d'évaluation, Cisco Packet Tracer, GNS3, Wireshark.
- Les exercices et le quiz portent **uniquement** sur le contenu du cours du chapitre (et ses prérequis).

## 6. Format du fichier projet (`<module>-projet.js`)
```js
COURSE.registerProjet({
  module: "m05",
  titre: "…",
  duree: "4 h",
  contexte: `HTML : l'entreprise fictive, la demande`,
  cahierDesCharges: ["exigence", "…"],
  livrables: ["…"],
  etapes: [{ titre: "…", html: `…` }],
  corrige: `HTML : corrigé complet et commenté`,
  grille: [{ critere: "…", points: 4 }]          // total 20 points
});
```

## 7. Format de l'examen (`examen-final.js`)
```js
COURSE.registerExamen({
  seuil: 70, duree: "3 h",
  questions: [ /* même format que quiz.questions, champ module: "m05" en plus */ ],
  casPratiques: [{ titre: "…", enonce: `HTML`, corrige: `HTML` }]
});
```

## 8. Rédaction du cours (champ `cours`)
- Français correct, vouvoiement. Ton : professeur bienveillant et exigeant d'une grande école ; phrases claires, pas de familiarités, pas d'emojis dans le texte.
- Longueur visée : **2 500 à 5 000 mots** de cours par chapitre. Pas de remplissage : chaque paragraphe apprend quelque chose.
- Structure : sections `<h2>`, sous-sections `<h3>`. Pas de `<h1>` (géré par le site). Commencer par une introduction qui situe le chapitre dans le métier.
- Au moins **2 schémas** par chapitre : SVG en ligne (`<figure class="schema"><svg viewBox=…>…</svg><figcaption>…</figcaption></figure>`, couleurs via `currentColor` ou les classes `s-box`, `s-accent`, `s-muted`, `s-line`, `s-text` ; pas de couleur codée en dur) ou schéma texte (`<pre class="schema">…</pre>`).
- Au moins **2 cas réels d'entreprise** : `<div class="callout cas"><strong>Cas réel</strong><p>…</p></div>`.
- Encadrés : `callout info` (à savoir), `callout tip` (astuce de pro), `callout warn` (piège / danger), `callout cas` (cas réel). Toujours `<strong>Titre</strong>` puis `<p>`.
- Commandes : `<pre><code class="lang-bash">…</code></pre>` (aussi `lang-powershell`, `lang-cisco`, `lang-cmd`, `lang-text`). Sortie de commande : `<pre class="terminal">…</pre>`. Commande en ligne : `<code>…</code>`.
- Tableaux comparatifs : `<table>` avec `<thead>`.
- Contenu **exact et à jour (fin 2026)** : Windows 11 (24H2/25H2), Windows Server 2025, Debian 13 « Trixie » (Debian 12 encore très présent en production), Ubuntu Server 24.04 LTS, systemd, `ip` (pas `ifconfig` sauf mention historique), PowerShell 7 et Windows PowerShell 5.1, Cisco IOS. Signaler ce qui est obsolète. En cas de doute sur un chiffre ou une version, formuler prudemment et le signaler dans votre compte rendu.
- Terminologie française d'usage + terme anglais entre parenthèses à la première occurrence (ex. « commutateur (switch) »).
- **Interdit** : « etc. », « à compléter », « TODO », sections vides, « voir plus loin » sans id, liens externes dans le cours (les liens sont réservés aux vidéos).
- Ne pas re-détailler ce qu'un autre chapitre traite : y renvoyer par son id (« voir m06-c03 »). Consulter `PLAN.md` pour savoir qui traite quoi.
- Vidéos : chaînes et recherches **francophones** fiables (ex. Cookie connecté, Formip, IT-Connect, Xavki, Hamza Kondah, Grafikart pour le scripting). Ne jamais inventer de titre exact de vidéo ni d'URL : proposer des termes de recherche.
- Données d'exemple : utiliser le **référentiel du laboratoire (§10)** pour tout ce qui concerne l'entreprise fil rouge. Pour d'autres exemples ponctuels : noms d'entreprises inventés, domaines `example.com` / `.example`, adresses RFC 1918 ou de documentation (`192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`, `2001:db8::/32`). Jamais de mot de passe réel : écrire « un mot de passe robuste de votre choix ».

## 9. Contrôle qualité avant de rendre
1. `node --check` sur chaque fichier écrit.
2. `node tools/validate.js <module>` à la racine : zéro erreur sur vos fichiers (les fichiers des autres pas encore écrits apparaissent en « manquant », c'est normal). « etc » est interdit, sauf dans un chemin (`/etc/hosts`).
3. Relire : exactitude technique, cohérence avec les prérequis et le référentiel du laboratoire, aucun mot interdit.
4. Rendre la liste des fichiers écrits et les points incertains.
- Environnement : un hook de l'utilisateur (GateGuard) refuse le **premier** Write de chaque fichier et le premier appel shell en demandant d'énoncer quelques faits. Énoncez-les en une ligne (qui appelle le fichier, qu'aucun fichier ne fait doublon, la consigne), puis renvoyez exactement le même appel. Écrivez chaque fichier en entier en une fois (pas de squelette vide : une interruption laisserait un fichier cassé).

## 9 bis. Leçons du module pilote m04 (obligatoires)
- **Tester réellement** tout ce qui peut l'être, dans un dossier temporaire neuf hors du projet : blocs Bash avec `bash -n` (Git Bash) et exécution quand c'est sans risque ; blocs PowerShell avec l'analyseur de Windows PowerShell 5.1 (`[System.Management.Automation.Language.Parser]::ParseInput`) et exécution quand c'est sans effet de bord. Pas de Debian, de PowerShell 7, d'Active Directory ni de Cisco sur la machine : pour ces cas, s'appuyer sur la documentation officielle et formuler prudemment ce qui n'est pas certain.
- **Comportements précis** (type d'exception attrapée, code de sortie, valeur par défaut, comportement d'un opérateur) : ne jamais les affirmer de mémoire sans vérification ; le pilote contenait un `catch` sur un mauvais type d'exception et une explication inexacte d'un piège d'opérateur.
- **Sorties d'outils** (`<pre class="terminal">`) : réalistes et cohérentes avec la commande ; si elles ne sont pas issues d'une exécution réelle, elles restent plausibles au caractère près (noms, colonnes, formats).
- **Cisco** : syntaxe Cisco IOS 15 / IOS XE, compatible Cisco Packet Tracer (version 8.2 ou plus récente) pour les TP.
- **Cohérence cours ↔ exercices** : l'agent exercices ne corrige jamais un cours ; il signale les erreurs dans son compte rendu.
- Ne jamais utiliser `rm` (le hook le bloque) : créer un nouveau dossier temporaire plutôt que nettoyer.
- **Sorties vérifiées** : messages d'erreur, codes d'outils (ShellCheck, PSScriptAnalyzer), types d'exception, résultats de conversion présentés dans le cours ou une correction doivent venir d'une exécution réelle ; sinon les marquer « exemple représentatif » et les lister dans les points incertains du compte rendu.
- **Cours ↔ exercices** : chaque piège, option ou comportement demandé dans un exercice, un quiz ou un TP doit figurer explicitement dans le cours du chapitre ou d'un prérequis.
- **PowerShell** : scripts `.ps1` en UTF-8 avec BOM pour Windows PowerShell 5.1 ; toute commande dont le comportement diffère entre 5.1 et 7 est signalée avec les deux formes ; un `catch [Type]` n'est publié qu'après relevé du type réel (`$_.Exception.GetType().FullName`) ; en tâche planifiée, `-File` avec `exit n`, ou `-Command … ; exit $LASTEXITCODE`.
- **Affirmations de sécurité** : toute restriction annoncée (« ne peut que », « lecture seule », « aucun accès ») est justifiée par la directive qui l'impose ; toute automatisation SSH/SFTP/scp traite la vérification de la clé d'hôte (première connexion, `StrictHostKeyChecking=accept-new` ou `known_hosts` préparé).

## 10. Référentiel du laboratoire (entreprise fil rouge, commun à tous les modules)
| Élément | Valeur |
|---|---|
| Entreprise | Transports Durand (fictive), PME de transport et logistique, 50 salariés |
| Sites | Siège à Lyon (40 personnes), agence à Grenoble (10 personnes) |
| Domaine public | `durand-transports.example` |
| Domaine Active Directory | `ad.durand-transports.example` (NetBIOS : `DURAND`) |
| Réseau du siège | `10.10.0.0/16` ; passerelle de chaque VLAN en `.254` |
| VLAN siège | 10 SERVEURS `10.10.10.0/24` · 20 UTILISATEURS `10.10.20.0/24` · 30 VOIP `10.10.30.0/24` · 40 WIFI-INVITES `10.10.40.0/24` · 99 ADMIN `10.10.99.0/24` · 998 PARKING (ports inutilisés, sans adresse ni routage) · 999 NATIF (VLAN natif des trunks, sans trafic) |
| Réseau de l'agence | `10.20.0.0/16` (VLAN 20 utilisateurs `10.20.20.0/24`, passerelle `10.20.20.254`) |
| Liaisons /30 (dans `10.255.0.0/16`) | `10.255.0.0/30` siège–agence (RT-SIE-01 `.1`, RT-GRE-01 `.2`) · `10.255.0.4/30` transit siège (RT-SIE-01 `.5`, FW-SIE-01 `.6`) · `10.255.0.8/30` liaison de secours siège–agence (RT-SIE-01 `.9`, RT-GRE-01 `.10`, m08-c02 ; le projet m06 l'emploie pour un site hypothétique de Valence, conflit signalé) |
| Adresse publique du siège | `203.0.113.10` |
| DHCP utilisateurs siège | `10.10.20.100` à `10.10.20.200`, bail 8 jours |
| Serveurs | `SRV-DC01` 10.10.10.10 et `SRV-DC02` 10.10.10.11 (AD DS, DNS, Windows Server 2025) · `SRV-FIC01` 10.10.10.20 (fichiers) · `SRV-LNX01` 10.10.10.30 (Debian 13) · `SRV-SUP01` 10.10.10.40 (supervision Zabbix, Debian 13) · `SRV-SAV01` 10.10.10.50 (dépôt de sauvegarde, Debian 13) · `SRV-HV01` 10.10.99.10 (hyperviseur) ; SRV-FIC01 sous Windows Server 2025 ; SRV-LNX01 héberge l'application web interne de suivi des tournées (nginx) |
| Postes | `PC-SIE-001` à `PC-SIE-040` (Windows 11), `PC-GRE-001` à `PC-GRE-010` ; poste de référence des exemples : `PC-SIE-012` (poste partagé du siège, sans titulaire fixe), client DHCP, adresse habituelle `10.10.20.117` (une autre adresse de la plage DHCP est acceptable si le texte rappelle qu'elle vient d'un bail) |
| Équipements réseau | `RT-SIE-01`, `RT-GRE-01` (routeurs), `SW-SIE-01` à `SW-SIE-03` (commutateurs), `FW-SIE-01` (pare-feu) ; `SW-GRE-01` (commutateur de l'agence, m15) |
| Commutation du siège (m07-c03, fait foi) | SW-SIE-01 en salle serveurs (Fa0/1-8 serveurs, Fa0/9-10 SRV-HV01, Fa0/24 vers RT-SIE-01, Gi0/1 vers SW-SIE-02, Gi0/2 vers SW-SIE-03) ; SW-SIE-02 deuxième étage (Fa0/1-20 postes PC-SIE-001 à 020 et téléphones) ; SW-SIE-03 premier étage (Fa0/1-16 postes, Fa0/17-20 bornes Wi-Fi) ; Port-channel 1 (Fa0/23-24) entre SW-SIE-02 et SW-SIE-03 ; trunks 10, 20, 30, 40, 99, natif 999 ; Rapid PVST+, racine SW-SIE-01 |
| Comptes de test | utilisateurs `j.martin` (Julien Martin, Comptabilité, Lyon), `s.bernard` (Sandrine Bernard, Exploitation, agence de Grenoble), `l.petit` (Lucas Petit, Commercial, Lyon) ; administrateur `adm.dupont` (compte d'administration distinct du compte utilisateur, service Informatique) |
| Adresses MAC des exemples | les VM du laboratoire tournent sous VirtualBox : préfixe `08:00:27` (SRV-LNX01 `08:00:27:5d:1c:3a`) ; en production, SRV-HV01 est un hôte Hyper-V (préfixe `00:15:5d`) — le préciser quand un exemple le montre |
| Services | Direction, Comptabilité, Exploitation, Commercial, Informatique |
| Comptes complémentaires (déjà utilisés) | `n.girard` (Nathalie Girard, responsable Comptabilité, Lyon) · `t.roux` (Thomas Roux, technicien helpdesk, Informatique) · `p.morel` (Pierre Morel, Direction) · `c.fabre` (Claire Fabre, Exploitation, Lyon) |
| Carte d'administration à distance (BMC) de SRV-HV01 | `10.10.99.21` (interface web HTTPS, VLAN 99) |
| Machines virtuelles de TP (réseau interne VirtualBox `LAB`) | reprennent les noms et adresses ci-dessus ; un TP qui n'a besoin que d'une VM isolée peut utiliser le réseau NAT de l'hyperviseur |

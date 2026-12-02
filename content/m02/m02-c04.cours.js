COURSE.registerChapter({
  id: "m02-c04",
  objectifs: [
    "Décrire l'organisation du registre : clés racines, ruches et fichiers qui les stockent, types de valeurs",
    "Lire, sauvegarder, modifier et restaurer une valeur du registre avec regedit, reg.exe et PowerShell, en distinguant HKLM et HKCU",
    "Expliquer le cycle des mises à jour de Windows 11 : mises à jour cumulatives mensuelles, Patch Tuesday, mises à jour de fonctionnalités et durée de support",
    "Comparer les modes de pilotage des mises à jour en entreprise : stratégies Windows Update (ex-Windows Update for Business), Windows Autopatch et WSUS",
    "Réparer les fichiers système et l'image de Windows avec DISM et sfc, dans le bon ordre",
    "Mettre en place une maintenance préventive : Assistant Stockage, optimisation des lecteurs, points de restauration, chkdsk"
  ],
  prerequis: [
    "Chapitre m02-c03 : consoles d'administration, services, Observateur d'événements",
    "Chapitre m02-c02 : comptes, UAC et console élevée",
    "Chapitre m04-c03 conseillé : fournisseurs PowerShell (lecteurs HKLM: et HKCU:)",
    "Une VM Windows 11 Pro ou Entreprise d'évaluation, avec un point de restauration ou un instantané avant les manipulations"
  ],
  cours: `
<h2>Introduction : entretenir plutôt que réparer</h2>
<p>Un poste de travail Windows n'est pas un objet figé. Chaque mois, Microsoft publie des correctifs de sécurité ; chaque année, une nouvelle version de Windows 11 arrive ; chaque jour, les applications écrivent des fichiers temporaires et modifient leurs réglages. Le technicien qui laisse les postes « vivre leur vie » se retrouve avec un parc hétérogène, vulnérable et lent. Celui qui organise les mises à jour et la maintenance passe moins de temps à dépanner.</p>
<p>Ce chapitre réunit trois sujets liés. Le <strong>registre</strong> d'abord, la base de données où Windows et les applications rangent leurs réglages : on y intervient souvent, et une erreur peut rendre un poste inutilisable. Les <strong>mises à jour</strong> ensuite : comment Windows 11 est mis à jour, à quel rythme, et comment une entreprise comme Transports Durand garde la main sur ce qui est installé. La <strong>maintenance</strong> enfin : les outils qui gardent un poste propre et ceux qui réparent un système endommagé. Les consoles vues au chapitre m02-c03 restent nos instruments d'observation ; le dépannage d'un poste qui ne démarre plus ou qui plante est l'objet du chapitre m02-c05.</p>

<h2>1. Le registre de Windows</h2>
<h3>Une base de données hiérarchique</h3>
<p>Le <strong>registre</strong> (<em>registry</em>) est la base de données centrale de configuration de Windows. On y trouve la configuration du matériel et des pilotes, la liste des services, les paramètres de sécurité, les logiciels installés, les associations de fichiers et les préférences de chaque utilisateur (fond d'écran, imprimante par défaut, lecteurs réseau). Il remplace les fichiers <code>.ini</code> dispersés des anciennes versions de Windows.</p>
<p>Son organisation ressemble à celle d'un système de fichiers :</p>
<ul>
  <li>les <strong>clés</strong> (<em>keys</em>) sont l'équivalent des dossiers : elles contiennent des sous-clés et des valeurs ;</li>
  <li>les <strong>valeurs</strong> (<em>values</em>) sont l'équivalent des fichiers : chacune a un nom, un type et une donnée ;</li>
  <li>chaque clé possède une <strong>valeur par défaut</strong>, sans nom, affichée « (par défaut) », souvent vide.</li>
</ul>
<p>Un chemin de registre s'écrit comme un chemin de fichier : <code>HKEY_LOCAL_MACHINE&#92;SOFTWARE&#92;Microsoft&#92;Windows NT&#92;CurrentVersion</code>, abrégé en <code>HKLM&#92;SOFTWARE&#92;Microsoft&#92;Windows NT&#92;CurrentVersion</code>.</p>

<h3>Les clés racines</h3>
<table>
  <thead><tr><th>Clé racine</th><th>Abréviation</th><th>Contenu</th></tr></thead>
  <tbody>
    <tr><td><code>HKEY_LOCAL_MACHINE</code></td><td>HKLM</td><td>Configuration de l'ordinateur, commune à tous les utilisateurs : matériel, pilotes, services, logiciels, sécurité</td></tr>
    <tr><td><code>HKEY_CURRENT_USER</code></td><td>HKCU</td><td>Préférences de l'utilisateur dont la session est ouverte ; c'est un raccourci vers sa propre sous-clé de HKU</td></tr>
    <tr><td><code>HKEY_USERS</code></td><td>HKU</td><td>Les profils chargés en mémoire, un par identifiant de sécurité (SID), plus le profil par défaut (<code>.DEFAULT</code>)</td></tr>
    <tr><td><code>HKEY_CLASSES_ROOT</code></td><td>HKCR</td><td>Associations de fichiers et objets COM : vue fusionnée de <code>HKLM&#92;SOFTWARE&#92;Classes</code> et <code>HKCU&#92;Software&#92;Classes</code></td></tr>
    <tr><td><code>HKEY_CURRENT_CONFIG</code></td><td>HKCC</td><td>Raccourci vers le profil matériel en cours, rarement utile au quotidien</td></tr>
  </tbody>
</table>
<p>Retenez la distinction essentielle pour le métier : <strong>HKLM concerne la machine, HKCU concerne l'utilisateur</strong>. Modifier une valeur dans HKLM exige une console élevée (UAC, m02-c02) et touche tous les utilisateurs du poste ; modifier une valeur dans HKCU ne demande aucun droit particulier mais ne touche que l'utilisateur connecté. Un réglage appliqué « en tant qu'administrateur » dans HKCU s'applique donc au profil de l'administrateur, pas à celui de l'utilisateur que l'on dépanne : c'est une erreur classique.</p>

<h3>Les ruches : où le registre est stocké</h3>
<p>Le registre n'est pas un seul fichier. Il est composé de <strong>ruches</strong> (<em>hives</em>), des fichiers chargés au démarrage ou à l'ouverture de session :</p>
<figure class="schema">
  <svg viewBox="0 0 660 300" role="img" aria-label="Correspondance entre les clés du registre et les fichiers de ruches sur le disque">
    <text class="s-title" x="150" y="25" text-anchor="middle">Vue dans regedit</text>
    <text class="s-title" x="500" y="25" text-anchor="middle">Fichiers sur le disque</text>
    <rect class="s-accent" x="40" y="45" width="220" height="34" rx="6"/>
    <text class="s-text" x="150" y="67" text-anchor="middle">HKLM&#92;SYSTEM</text>
    <rect class="s-accent" x="40" y="89" width="220" height="34" rx="6"/>
    <text class="s-text" x="150" y="111" text-anchor="middle">HKLM&#92;SOFTWARE</text>
    <rect class="s-accent" x="40" y="133" width="220" height="34" rx="6"/>
    <text class="s-text" x="150" y="155" text-anchor="middle">HKLM&#92;SAM et HKLM&#92;SECURITY</text>
    <rect class="s-warm" x="40" y="190" width="220" height="34" rx="6"/>
    <text class="s-text" x="150" y="212" text-anchor="middle">HKCU (HKU&#92;SID)</text>
    <rect class="s-box" x="40" y="240" width="220" height="34" rx="6"/>
    <text class="s-text" x="150" y="262" text-anchor="middle">HKLM&#92;HARDWARE</text>
    <rect class="s-box" x="380" y="45" width="250" height="122" rx="8"/>
    <text class="s-small" x="505" y="68" text-anchor="middle">C:&#92;Windows&#92;System32&#92;config&#92;</text>
    <text class="s-text" x="505" y="92" text-anchor="middle">SYSTEM</text>
    <text class="s-text" x="505" y="114" text-anchor="middle">SOFTWARE</text>
    <text class="s-text" x="505" y="136" text-anchor="middle">SAM, SECURITY</text>
    <text class="s-small" x="505" y="156" text-anchor="middle">(et DEFAULT pour HKU&#92;.DEFAULT)</text>
    <rect class="s-box" x="380" y="190" width="250" height="34" rx="8"/>
    <text class="s-small" x="505" y="212" text-anchor="middle">C:&#92;Users&#92;nom&#92;NTUSER.DAT</text>
    <rect class="s-ok" x="380" y="240" width="250" height="34" rx="8"/>
    <text class="s-small" x="505" y="262" text-anchor="middle">aucun fichier : construit au démarrage</text>
    <path class="s-line-accent" d="M260 62 H380 M260 106 H380 M260 150 H380 M260 207 H380 M260 257 H380"/>
  </svg>
  <figcaption>Chaque branche du registre correspond à un fichier de ruche ; HKLM&#92;HARDWARE est reconstruite à chaque démarrage à partir du matériel détecté.</figcaption>
</figure>
<p>Deux conséquences pratiques. D'abord, la ruche <code>NTUSER.DAT</code> d'un utilisateur n'est chargée que lorsqu'il ouvre sa session : pour modifier le profil d'un utilisateur absent, on <strong>charge sa ruche</strong> dans regedit (sélectionner <code>HKEY_USERS</code>, menu Fichier, Charger la ruche) ou avec <code>reg load</code>, puis on la <strong>décharge</strong> impérativement après usage. Ensuite, comme les ruches sont des fichiers, un registre endommagé (coupure de courant pendant une écriture, disque défaillant) peut empêcher Windows de démarrer : c'est un des cas traités en m02-c05.</p>
<p>Deux clés reviennent sans cesse dans la documentation. <code>HKLM&#92;SYSTEM&#92;CurrentControlSet</code> est un lien vers le jeu de contrôles réellement utilisé (<code>ControlSet001</code> en général) : on y trouve notamment <code>Services</code>, la configuration de chaque service vu en m02-c03. <code>HKLM&#92;SOFTWARE&#92;WOW6432Node</code> contient les réglages des applications 32 bits sur un Windows 64 bits : si vous cherchez la clé d'un vieux logiciel et ne la trouvez pas sous <code>SOFTWARE</code>, regardez sous <code>WOW6432Node</code>.</p>

<h3>Les types de valeurs</h3>
<table>
  <thead><tr><th>Type</th><th>Contenu</th><th>Exemple</th></tr></thead>
  <tbody>
    <tr><td><code>REG_SZ</code></td><td>Chaîne de caractères</td><td>Nom d'une imprimante, chemin d'un fichier</td></tr>
    <tr><td><code>REG_EXPAND_SZ</code></td><td>Chaîne contenant des variables d'environnement, développées à la lecture</td><td><code>%SystemRoot%&#92;system32</code></td></tr>
    <tr><td><code>REG_MULTI_SZ</code></td><td>Liste de chaînes</td><td>Liste de services dépendants</td></tr>
    <tr><td><code>REG_DWORD</code></td><td>Nombre entier sur 32 bits, affiché en hexadécimal et en décimal</td><td>0 ou 1 pour désactiver ou activer une option</td></tr>
    <tr><td><code>REG_QWORD</code></td><td>Nombre entier sur 64 bits</td><td>Horodatages, grandes tailles</td></tr>
    <tr><td><code>REG_BINARY</code></td><td>Données binaires brutes</td><td>Réglages internes illisibles à la main</td></tr>
  </tbody>
</table>
<p>Le type compte : une option documentée comme <code>REG_DWORD</code> créée par erreur en <code>REG_SZ</code> est simplement ignorée par Windows, sans message d'erreur. Quand un réglage « ne marche pas », vérifiez d'abord le chemin exact, le nom exact de la valeur et son type.</p>

<h3>Les clés que le technicien consulte souvent</h3>
<ul>
  <li><code>HKLM&#92;SOFTWARE&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Uninstall</code> (et son équivalent sous <code>WOW6432Node</code>) : les logiciels installés, avec leur version et leur commande de désinstallation ;</li>
  <li><code>HKLM&#92;SOFTWARE&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Run</code> et <code>HKCU&#92;Software&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Run</code> : programmes lancés à l'ouverture de session, pour tous les utilisateurs ou pour l'utilisateur courant. Ce sont aussi des emplacements favoris des logiciels malveillants pour se relancer à chaque session ;</li>
  <li><code>HKLM&#92;SOFTWARE&#92;Policies</code> et <code>HKCU&#92;Software&#92;Policies</code> : les réglages imposés par les stratégies de groupe (m10-c05). Une valeur modifiée à la main dans ces branches sera écrasée à la prochaine application des stratégies : en domaine, on corrige la GPO, pas le registre ;</li>
  <li><code>HKLM&#92;SOFTWARE&#92;Microsoft&#92;Windows NT&#92;CurrentVersion&#92;ProfileList</code> : la correspondance entre SID et dossier de profil, que nous réparerons en m02-c05.</li>
</ul>

<h3>Lire et modifier le registre</h3>
<p>L'Éditeur du Registre (<code>regedit</code>) est l'outil graphique. Sa barre d'adresse accepte un chemin collé, ce qui évite de déplier dix niveaux d'arborescence, et le menu <strong>Favoris</strong> mémorise les clés fréquentes. Un double-clic sur une valeur l'ouvre en modification ; un clic droit sur une clé propose Nouveau, Supprimer, Renommer, Exporter et Autorisations (les clés ont des listes de contrôle d'accès comme les dossiers NTFS).</p>
<p>En ligne de commande, l'outil <code>reg.exe</code> fonctionne dans l'invite de commandes comme dans PowerShell :</p>
<pre><code class="lang-cmd">rem Lire une valeur précise
reg query "HKLM&#92;SOFTWARE&#92;Microsoft&#92;Windows NT&#92;CurrentVersion" /v DisplayVersion

rem Sauvegarder une clé (et toutes ses sous-clés) dans un fichier .reg
reg export "HKCU&#92;Software&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Explorer&#92;Advanced" C:&#92;Temp&#92;advanced-avant.reg /y

rem Créer ou modifier une valeur : afficher les extensions de fichiers
reg add "HKCU&#92;Software&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Explorer&#92;Advanced" /v HideFileExt /t REG_DWORD /d 0 /f

rem Restaurer la sauvegarde
reg import C:&#92;Temp&#92;advanced-avant.reg

rem Charger puis décharger la ruche d'un utilisateur absent (console élevée)
reg load HKU&#92;Profil_jmartin C:&#92;Users&#92;j.martin&#92;NTUSER.DAT
reg unload HKU&#92;Profil_jmartin</code></pre>
<pre class="terminal">C:&#92;&gt; reg query "HKLM&#92;SOFTWARE&#92;Microsoft&#92;Windows NT&#92;CurrentVersion" /v DisplayVersion

HKEY_LOCAL_MACHINE&#92;SOFTWARE&#92;Microsoft&#92;Windows NT&#92;CurrentVersion
    DisplayVersion    REG_SZ    25H2
</pre>
<p>Le commutateur <code>/f</code> supprime la demande de confirmation : pratique dans un script, dangereux à la main. Avec <code>reg load</code>, le fichier <code>NTUSER.DAT</code> doit être libre, donc l'utilisateur déconnecté ; oublier <code>reg unload</code> laisse la ruche verrouillée et peut empêcher l'utilisateur d'ouvrir sa session.</p>
<p>PowerShell expose le registre comme des lecteurs <code>HKLM:</code> et <code>HKCU:</code> (fournisseurs présentés en m04-c03). Les clés sont des éléments (<code>Get-Item</code>, <code>New-Item</code>, <code>Remove-Item</code>) et les valeurs des propriétés de ces éléments :</p>
<pre><code class="lang-powershell"># Lire une valeur
Get-ItemProperty -Path 'HKCU:&#92;Software&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Explorer&#92;Advanced' -Name HideFileExt

# Sauvegarder la clé avant toute modification
reg.exe export 'HKCU&#92;Software&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Explorer&#92;Advanced' "$env:TEMP&#92;advanced-avant.reg" /y

# Modifier une valeur existante en précisant son type
Set-ItemProperty -Path 'HKCU:&#92;Software&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Explorer&#92;Advanced' -Name HideFileExt -Value 0 -Type DWord

# Créer une clé et une valeur propres à l'entreprise (attention : sur une clé existante, New-Item -Force la recrée vide, valeurs et sous-clés perdues ; testez d'abord avec Test-Path, comme le corrigé du projet)
New-Item -Path 'HKCU:&#92;Software&#92;TransportsDurand' -Force | Out-Null
New-ItemProperty -Path 'HKCU:&#92;Software&#92;TransportsDurand' -Name 'PosteStandard' -Value '2026.11' -PropertyType String -Force

# Supprimer la clé de test et tout son contenu
Remove-Item -Path 'HKCU:&#92;Software&#92;TransportsDurand' -Recurse</code></pre>
<p>Les types se nomment différemment selon l'outil : <code>REG_DWORD</code> pour <code>reg.exe</code>, <code>DWord</code> pour PowerShell (de même <code>String</code>, <code>ExpandString</code>, <code>MultiString</code>, <code>QWord</code>, <code>Binary</code>). Pour interroger le registre d'un autre poste avec <code>reg query &#92;&#92;PC-SIE-012&#92;HKLM&#92;…</code>, le service <strong>Registre à distance</strong> doit être démarré sur la cible ; il est désactivé par défaut sur Windows 11. En entreprise, on préfère exécuter la commande à distance avec PowerShell (m04-c04).</p>

<h3>Les fichiers .reg</h3>
<p>Un export produit un fichier texte que l'on peut lire dans le Bloc-notes :</p>
<pre class="terminal">Windows Registry Editor Version 5.00

[HKEY_CURRENT_USER&#92;Software&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Explorer&#92;Advanced]
"HideFileExt"=dword:00000000
"Hidden"=dword:00000002
</pre>
<p>Un double-clic sur un fichier <code>.reg</code> l'<strong>importe</strong> après une simple confirmation : son contenu est fusionné dans le registre. C'est commode pour distribuer un réglage, et dangereux pour la même raison. Ne fusionnez jamais un fichier <code>.reg</code> reçu par courriel ou téléchargé sur un forum sans l'avoir lu, et sachez qu'un fichier <code>.reg</code> peut aussi <strong>supprimer</strong> : une ligne <code>[-HKEY_…]</code> efface une clé entière, une ligne <code>"Nom"=-</code> efface une valeur.</p>

<h3>La règle d'or : sauvegarder avant de modifier</h3>
<p>Le registre n'a ni corbeille ni bouton Annuler : une modification est enregistrée immédiatement. Avant toute intervention, appliquez cette discipline :</p>
<ol>
  <li><strong>savoir pourquoi</strong> : une modification de registre doit venir d'une documentation fiable (éditeur, Microsoft), jamais d'une astuce non sourcée ;</li>
  <li><strong>exporter la clé</strong> que vous allez modifier (<code>reg export</code> ou clic droit, Exporter) et conserver le fichier dans le ticket ;</li>
  <li>pour une intervention lourde, <strong>créer un point de restauration</strong> (section 4) ; sur une VM, prendre un instantané ;</li>
  <li><strong>modifier une seule chose</strong> à la fois, puis tester ;</li>
  <li><strong>documenter</strong> la modification dans le ticket : clé, valeur, ancienne et nouvelle donnée.</li>
</ol>
<div class="callout warn"><strong>Piège : la sauvegarde automatique du registre n'existe plus</strong><p>Les anciennes versions de Windows copiaient régulièrement les ruches dans <code>C:&#92;Windows&#92;System32&#92;config&#92;RegBack</code>. Depuis Windows 10 version 1803, cette copie n'est plus effectuée par défaut pour réduire l'empreinte disque : le dossier existe mais ses fichiers sont vides ou absents. De nombreux tutoriels de réparation qui reposent sur RegBack sont donc inutilisables tels quels sur Windows 11. Comptez sur vos exports, les points de restauration et les sauvegardes, pas sur RegBack.</p></div>
<div class="callout cas"><strong>Cas réel</strong><p>À l'agence de Grenoble, le lecteur de DVD d'un poste comptable n'apparaît plus. Un technicien trouve sur un forum la manipulation classique : supprimer les valeurs <code>UpperFilters</code> et <code>LowerFilters</code> dans la clé de la classe de périphériques des lecteurs optiques, sous <code>HKLM&#92;SYSTEM&#92;CurrentControlSet&#92;Control&#92;Class</code>. Il se trompe de sous-clé (chaque classe est identifiée par un long GUID) et supprime les filtres de la classe des claviers. Après redémarrage, le clavier ne répond plus. Comme il avait exporté la clé avant de modifier, la réparation prend cinq minutes : connexion avec un clavier visuel (accessibilité de l'écran de connexion), double-clic sur l'export, redémarrage. Sans export, il aurait fallu un point de restauration, ou une réinstallation. La leçon est double : vérifier deux fois le chemin, et toujours exporter avant.</p></div>

<h2>2. Les mises à jour de Windows 11</h2>
<h3>Pourquoi mettre à jour</h3>
<p>Une vulnérabilité corrigée par Microsoft est publiquement décrite le jour même : les attaquants analysent le correctif et peuvent produire une attaque en quelques jours. Un poste non mis à jour est donc de plus en plus exposé à mesure que le temps passe. Les mises à jour corrigent aussi des bogues et, pour certaines, apportent des fonctionnalités. Leur gestion est l'un des piliers du durcissement des postes (m13-c02).</p>

<h3>Les types de mises à jour</h3>
<table>
  <thead><tr><th>Type</th><th>Rythme</th><th>Contenu</th></tr></thead>
  <tbody>
    <tr><td>Mise à jour de qualité cumulative (LCU, <em>latest cumulative update</em>)</td><td>Mensuelle, le deuxième mardi du mois</td><td>Tous les correctifs de sécurité et de fiabilité publiés depuis la sortie de la version ; elle remplace les précédentes</td></tr>
    <tr><td>Mise à jour d'évaluation non liée à la sécurité (<em>preview</em>)</td><td>Mensuelle, en général la quatrième semaine</td><td>Correctifs non liés à la sécurité, proposés en avance et facultatifs ; ils sont intégrés à la cumulative du mois suivant</td></tr>
    <tr><td>Mise à jour hors bande (<em>out-of-band</em>)</td><td>Exceptionnelle</td><td>Correctif urgent publié en dehors du calendrier (faille activement exploitée, régression grave)</td></tr>
    <tr><td>Mise à jour de fonctionnalités</td><td>Annuelle, au second semestre</td><td>Nouvelle version de Windows 11 (24H2, 25H2) qui redémarre le compteur de support</td></tr>
    <tr><td>Pilotes, renseignements de sécurité de Microsoft Defender, composants</td><td>Variable (plusieurs fois par jour pour Defender)</td><td>Pilotes de matériel, signatures antivirus, mises à jour de la pile de maintenance et de l'environnement de récupération</td></tr>
  </tbody>
</table>
<p>Le <strong>Patch Tuesday</strong> (« mardi des correctifs ») est le deuxième mardi de chaque mois : Microsoft y publie les correctifs de sécurité de tous ses produits. Les équipes informatiques s'organisent autour de cette date. Le principe <strong>cumulatif</strong> simplifie la vie : un poste en retard de trois mois n'installe qu'une seule mise à jour, la plus récente, qui contient tout. La pile de maintenance (<em>servicing stack</em>), le composant qui installe les mises à jour, est désormais livrée dans le même paquet que la cumulative.</p>

<h3>Les versions et leur durée de support</h3>
<p>Une version de Windows 11 est nommée par son année et son semestre de sortie : 24H2 (fin 2024), 25H2 (fin 2025) ; des postes en 26H2 (build 26300) apparaissent fin 2026, à vérifier sur la page officielle d'état des versions. Chaque version est supportée <strong>24 mois</strong> pour les éditions Famille et Professionnel, <strong>36 mois</strong> pour les éditions Entreprise et Éducation. Une fois ce délai écoulé, elle ne reçoit plus de correctifs de sécurité : il faut passer à une version plus récente. La version 24H2 en édition Professionnel est ainsi arrivée en fin de support en octobre 2026, alors que la même version en édition Entreprise reste supportée un an de plus.</p>
<p>La version 25H2 partage le même code de base que la 24H2 : sur un poste 24H2 à jour, elle s'installe sous la forme d'un petit <strong>paquet d'activation</strong> (<em>enablement package</em>) qui allume des fonctionnalités déjà présentes, avec un seul redémarrage, et non comme une réinstallation complète. Le numéro de build passe de 26100 à 26200. Pour connaître la version d'un poste : <code>winver</code>, ou la valeur <code>DisplayVersion</code> lue plus haut dans le registre.</p>
<div class="callout info"><strong>À savoir : le correctif à chaud (hotpatch)</strong><p>Sur Windows 11 Entreprise 24H2 et versions ultérieures, géré par Intune et sous certaines conditions de licence et de matériel, Microsoft propose des mises à jour à chaud (<em>hotpatch</em>) : les correctifs de sécurité s'appliquent en mémoire sans redémarrage la plupart des mois, un redémarrage restant nécessaire environ une fois par trimestre lors d'une mise à jour de référence. C'est un service réservé aux environnements gérés dans le cloud ; les conditions exactes évoluent et doivent être vérifiées dans la documentation de Microsoft avant tout projet.</p></div>

<h3>Côté utilisateur : ce que l'on règle dans Paramètres</h3>
<p>La page <strong>Paramètres, Windows Update</strong> affiche les mises à jour en attente et propose plusieurs réglages : <strong>suspendre</strong> les mises à jour pour une à cinq semaines, définir les <strong>heures d'activité</strong> pendant lesquelles Windows ne redémarre pas automatiquement, recevoir les mises à jour dès leur disponibilité, et consulter l'<strong>historique des mises à jour</strong>, avec un lien de désinstallation. Les <strong>Options avancées</strong> donnent accès aux mises à jour facultatives, dont certains pilotes. Sur un poste d'entreprise, la plupart de ces réglages sont verrouillés par stratégie, et la page indique « Certains paramètres sont gérés par votre organisation ».</p>
<pre><code class="lang-powershell"># Les dernières mises à jour installées (liste incomplète : surtout les cumulatives et correctifs)
Get-HotFix | Sort-Object -Property InstalledOn -Descending | Select-Object -First 5 HotFixID, Description, InstalledOn

# Les stratégies Windows Update appliquées au poste (rien ne s'affiche si aucune stratégie n'existe)
Get-ItemProperty -Path 'HKLM:&#92;SOFTWARE&#92;Policies&#92;Microsoft&#92;Windows&#92;WindowsUpdate' -ErrorAction SilentlyContinue
Get-ItemProperty -Path 'HKLM:&#92;SOFTWARE&#92;Policies&#92;Microsoft&#92;Windows&#92;WindowsUpdate&#92;AU' -ErrorAction SilentlyContinue

# Reconstituer le journal lisible de Windows Update (fichier WindowsUpdate.log créé sur le Bureau)
Get-WindowsUpdateLog</code></pre>
<p>Le journal de Windows Update n'est plus un fichier texte tenu à jour : il est enregistré au format ETW et <code>Get-WindowsUpdateLog</code> le convertit à la demande. Les échecs d'installation apparaissent aussi dans le Moniteur de fiabilité et dans l'Observateur d'événements, sous <code>Microsoft-Windows-WindowsUpdateClient/Operational</code>. Les anciennes commandes <code>wuauclt /detectnow</code> que l'on rencontre dans de vieux tutoriels sont obsolètes et sans effet sur Windows 11.</p>

<h3>En entreprise : piloter au lieu de subir</h3>
<p>Laisser chaque poste installer les mises à jour dès leur sortie présente un risque : une cumulative défectueuse touche tout le parc le même jour. Les entreprises déploient donc par <strong>anneaux</strong> (<em>rings</em>) : un petit groupe pilote reçoit les mises à jour en premier, puis, sans incident après quelques jours, le reste du parc.</p>
<figure class="schema">
  <svg viewBox="0 0 660 260" role="img" aria-label="Déploiement des mises à jour par anneaux : pilote au jour 0, premiers utilisateurs au jour 3, ensemble du parc au jour 7, avec une échéance d'installation">
    <rect class="s-accent" x="20" y="95" width="130" height="60" rx="8"/>
    <text class="s-title" x="85" y="120" text-anchor="middle">Microsoft</text>
    <text class="s-small" x="85" y="140" text-anchor="middle">Patch Tuesday</text>
    <path class="s-line-accent" d="M150 125 H190"/>
    <rect class="s-ok" x="190" y="30" width="200" height="56" rx="8"/>
    <text class="s-text" x="290" y="54" text-anchor="middle">Anneau 1 : pilote</text>
    <text class="s-small" x="290" y="74" text-anchor="middle">postes informatique, J+0</text>
    <rect class="s-warm" x="190" y="98" width="200" height="56" rx="8"/>
    <text class="s-text" x="290" y="122" text-anchor="middle">Anneau 2 : référents</text>
    <text class="s-small" x="290" y="142" text-anchor="middle">un poste par service, J+3</text>
    <rect class="s-box" x="190" y="166" width="200" height="56" rx="8"/>
    <text class="s-text" x="290" y="190" text-anchor="middle">Anneau 3 : tout le parc</text>
    <text class="s-small" x="290" y="210" text-anchor="middle">J+7, échéance J+10</text>
    <path class="s-line" d="M190 125 H170 V58 H190 M170 125 V194 H190"/>
    <rect class="s-box" x="440" y="95" width="200" height="60" rx="8"/>
    <text class="s-text" x="540" y="120" text-anchor="middle">Contrôle avant passage</text>
    <text class="s-small" x="540" y="140" text-anchor="middle">tickets, fiabilité, applications</text>
    <path class="s-line" d="M390 58 H415 V125 H440 M390 126 H440"/>
    <text class="s-small" x="330" y="248" text-anchor="middle">en cas de problème dans un anneau, on suspend le déploiement des anneaux suivants</text>
  </svg>
  <figcaption>Le déploiement par anneaux limite l'impact d'une mise à jour défectueuse au petit groupe pilote, qui sert de détecteur.</figcaption>
</figure>
<p>Trois solutions Microsoft permettent de mettre en œuvre ce pilotage :</p>
<ul>
  <li><strong>Les stratégies Windows Update</strong>, longtemps appelées <strong>Windows Update for Business</strong> et désormais présentées par Microsoft comme les stratégies du client Windows Update (<em>Windows Update client policies</em>). Les postes continuent de télécharger directement chez Microsoft, mais des stratégies de groupe ou Intune fixent un <strong>report</strong> (jusqu'à 30 jours pour les mises à jour de qualité, jusqu'à 365 jours pour les mises à jour de fonctionnalités), une <strong>version cible</strong> de Windows 11 à ne pas dépasser et des <strong>échéances</strong> au-delà desquelles l'installation et le redémarrage sont forcés. Dans l'éditeur de stratégies, ces réglages se trouvent sous Composants Windows, Windows Update, dans la section consacrée aux mises à jour proposées par Windows Update ;</li>
  <li><strong>Windows Autopatch</strong> : un service cloud de Microsoft, piloté depuis Intune, qui crée et gère lui-même les anneaux et suspend le déploiement en cas de signal de problème. Il suppose des postes gérés par Intune et des licences adaptées ;</li>
  <li><strong>WSUS</strong> (<em>Windows Server Update Services</em>) : un rôle de Windows Server qui télécharge les mises à jour une fois pour toute l'entreprise et les distribue en interne, après <strong>approbation</strong> par l'administrateur, groupe d'ordinateurs par groupe d'ordinateurs.</li>
</ul>
<div class="callout warn"><strong>WSUS : déprécié, mais toujours présent</strong><p>En septembre 2024, Microsoft a annoncé la <strong>dépréciation</strong> de WSUS : le rôle ne reçoit plus de nouvelles fonctionnalités et Microsoft oriente les clients vers les solutions cloud (Intune, Autopatch, Azure Update Manager pour les serveurs). Déprécié ne veut pas dire supprimé : à la date de rédaction, WSUS reste inclus dans Windows Server 2025, reste supporté pendant la durée de vie de cette version et continue de distribuer les mises à jour publiées par Microsoft. Vous le rencontrerez encore dans de nombreuses PME et dans les réseaux isolés d'Internet ; pour un nouveau projet, il faut en revanche examiner d'abord les alternatives, et suivre les annonces de Microsoft, qui peuvent faire évoluer ce calendrier.</p></div>
<p>Un poste dirigé vers WSUS l'est par deux valeurs de stratégie, visibles dans le registre sous <code>HKLM&#92;SOFTWARE&#92;Policies&#92;Microsoft&#92;Windows&#92;WindowsUpdate</code> : <code>WUServer</code> (par exemple <code>http://SRV-FIC01:8530</code> chez Transports Durand, 8530 étant le port HTTP par défaut de WSUS et 8531 le port HTTPS) et, dans la sous-clé <code>AU</code>, <code>UseWUServer</code> à 1. C'est la conséquence signalée au chapitre m02-c03 : un tel poste ne télécharge plus les <strong>fonctionnalités à la demande</strong> (RSAT, langues) chez Microsoft, et leur installation échoue. La stratégie « Spécifier les paramètres d'installation de composants facultatifs et de réparation de composants », sous Configuration ordinateur, Modèles d'administration, Système, permet d'autoriser leur téléchargement direct depuis Windows Update.</p>
<table>
  <thead><tr><th>Critère</th><th>Stratégies Windows Update</th><th>Windows Autopatch</th><th>WSUS</th></tr></thead>
  <tbody>
    <tr><td>Infrastructure</td><td>Aucune (GPO ou Intune)</td><td>Cloud Microsoft, Intune</td><td>Un serveur interne et son stockage</td></tr>
    <tr><td>Source des fichiers</td><td>Microsoft, par Internet</td><td>Microsoft, par Internet</td><td>Le serveur WSUS</td></tr>
    <tr><td>Contrôle</td><td>Reports, version cible, échéances</td><td>Anneaux gérés par le service</td><td>Approbation de chaque mise à jour</td></tr>
    <tr><td>Avenir</td><td>Maintenu</td><td>Mis en avant par Microsoft</td><td>Déprécié, sans nouvelles fonctionnalités</td></tr>
  </tbody>
</table>
<div class="callout cas"><strong>Cas réel</strong><p>Chez Transports Durand, les quarante postes du siège recevaient autrefois les mises à jour sans contrôle. Un mois, la cumulative installée sur tout le parc a provoqué un défaut d'affichage dans l'application de suivi des tournées utilisée par le service Exploitation, et toute l'équipe a travaillé une demi-journée en mode dégradé. Le service informatique a alors mis en place trois anneaux par stratégie de groupe : les postes du service Informatique sans report, un poste référent par service avec trois jours de report, le reste du parc avec sept jours de report et une échéance d'installation à dix jours. Le mois où un incident similaire s'est reproduit, il a été détecté sur un poste référent, le déploiement a été suspendu pour les autres anneaux le temps que Microsoft publie un correctif, et aucun utilisateur de l'Exploitation n'a été touché. Le report coûte quelques jours d'exposition, qu'il faut mettre en balance : pour une faille activement exploitée, on raccourcit le calendrier.</p></div>

<h2>3. Réparer l'image de Windows : DISM et sfc</h2>
<h3>Deux outils complémentaires</h3>
<p>Il arrive que des fichiers système soient endommagés : coupure de courant pendant une mise à jour, secteurs défectueux, logiciel mal écrit. Les symptômes sont variés : mises à jour qui échouent en boucle, fonctionnalités Windows qui ne s'ouvrent plus, erreurs étranges. Deux outils se complètent :</p>
<ul>
  <li><strong>sfc</strong> (<em>System File Checker</em>, vérificateur des fichiers système) compare les fichiers système protégés à leur copie de référence, stockée dans le <strong>magasin de composants</strong> (<code>C:&#92;Windows&#92;WinSxS</code>), et remplace ceux qui ne correspondent pas ;</li>
  <li><strong>DISM</strong> (<em>Deployment Image Servicing and Management</em>, déjà rencontré en m02-c01 pour capturer des images) vérifie et répare le <strong>magasin de composants lui-même</strong>, en téléchargeant les composants sains depuis Windows Update ou depuis une source fournie.</li>
</ul>
<p>D'où l'ordre recommandé par Microsoft : <strong>d'abord DISM, puis sfc</strong>. Si la référence est endommagée, sfc ne peut rien réparer ; une fois le magasin assaini par DISM, sfc dispose de copies saines.</p>
<pre class="schema">
  Fichiers système (C:&#92;Windows&#92;System32 ...)
           ▲
           │  sfc /scannow : compare et remplace
           │
  Magasin de composants (C:&#92;Windows&#92;WinSxS) = la référence
           ▲
           │  DISM /RestoreHealth : répare la référence
           │
  Source saine : Windows Update, ou install.wim d'une ISO de la même version
</pre>
<pre><code class="lang-cmd">rem Toutes ces commandes demandent une invite de commandes élevée
rem 1. Vérification rapide : un indicateur de corruption est-il déjà enregistré ?
DISM /Online /Cleanup-Image /CheckHealth

rem 2. Analyse complète du magasin de composants (plusieurs minutes)
DISM /Online /Cleanup-Image /ScanHealth

rem 3. Réparation, avec Windows Update comme source
DISM /Online /Cleanup-Image /RestoreHealth

rem 3 bis. Réparation sans Internet ou derrière WSUS : source locale (ISO de la même version montée en D:)
DISM /Online /Cleanup-Image /RestoreHealth /Source:wim:D:&#92;sources&#92;install.wim:1 /LimitAccess

rem 4. Vérification et réparation des fichiers système
sfc /scannow</code></pre>
<pre class="terminal">C:&#92;Windows&#92;System32&gt; sfc /scannow

Début de l'analyse du système. Ce processus peut prendre du temps.

Début de la phase de vérification de l'analyse du système.
Vérification 100 % terminée.

La protection des ressources Windows n'a trouvé aucune violation d'intégrité.
</pre>
<p>(Exemple représentatif.) Les trois conclusions possibles de sfc sont : aucune violation d'intégrité, des fichiers corrompus trouvés et réparés, ou des fichiers corrompus dont certains n'ont pas pu être réparés. Dans ce dernier cas, le détail se trouve dans <code>C:&#92;Windows&#92;Logs&#92;CBS&#92;CBS.log</code> ; on relance DISM avec une source fiable, puis sfc. Le numéro d'index <code>:1</code> de la source désigne l'édition dans le fichier <code>install.wim</code> : <code>DISM /Get-WimInfo /WimFile:D:&#92;sources&#92;install.wim</code> liste les index disponibles, et il faut choisir celui de l'édition installée. Un poste dirigé vers WSUS ne peut pas toujours utiliser Windows Update comme source de réparation : c'est le cas d'usage de l'option <code>/Source</code>, ou de la stratégie de réparation des composants citée plus haut.</p>
<p>En PowerShell, le module DISM fournit l'équivalent : <code>Repair-WindowsImage -Online -ScanHealth</code> et <code>Repair-WindowsImage -Online -RestoreHealth</code>. Il n'existe pas de cmdlet pour sfc, que l'on appelle directement.</p>
<div class="callout tip"><strong>Astuce de pro : faire maigrir WinSxS sans casse</strong><p>Le dossier <code>WinSxS</code> paraît énorme dans l'Explorateur, mais une grande partie de ses fichiers sont des liens vers des fichiers présents ailleurs : sa taille réelle est inférieure à celle affichée. Ne supprimez jamais rien à la main dans ce dossier. Pour récupérer de l'espace, <code>DISM /Online /Cleanup-Image /AnalyzeComponentStore</code> mesure ce qui est récupérable et <code>DISM /Online /Cleanup-Image /StartComponentCleanup</code> supprime les anciennes versions de composants remplacées par les mises à jour. Windows le fait aussi périodiquement par une tâche planifiée.</p></div>

<h2>4. La maintenance préventive</h2>
<h3>Libérer de l'espace : l'Assistant Stockage</h3>
<p>Un disque système plein provoque des échecs de mise à jour, des lenteurs et des plantages d'applications. L'<strong>Assistant Stockage</strong> (<em>Storage Sense</em>), dans Paramètres, Système, Stockage, supprime automatiquement les fichiers temporaires, vide la Corbeille au-delà d'un délai choisi, nettoie éventuellement le dossier Téléchargements et libère la copie locale des fichiers OneDrive non ouverts depuis longtemps (ils restent disponibles en ligne). La même page affiche la répartition de l'espace par catégorie et des <strong>recommandations de nettoyage</strong>. L'ancien outil <strong>Nettoyage de disque</strong> (<code>cleanmgr</code>) existe toujours, avec son bouton « Nettoyer les fichiers système » qui supprime notamment les fichiers d'une ancienne installation de Windows après une mise à jour de fonctionnalités ; Microsoft oriente toutefois vers l'Assistant Stockage. En entreprise, l'Assistant Stockage se configure par stratégie de groupe ou par Intune.</p>

<h3>Optimiser les lecteurs : défragmentation et TRIM</h3>
<p>L'outil <strong>Optimiser les lecteurs</strong> (<code>dfrgui</code>) agit différemment selon le support :</p>
<ul>
  <li>sur un <strong>disque dur mécanique</strong>, il <strong>défragmente</strong> : il regroupe les morceaux de fichiers dispersés pour réduire les déplacements de la tête de lecture ;</li>
  <li>sur un <strong>SSD</strong>, il ne défragmente pas au sens classique : il envoie la commande <strong>TRIM</strong> (opération appelée <em>retrim</em>), qui signale au SSD les blocs libérés par le système de fichiers afin qu'il les efface à l'avance et garde ses performances en écriture (le fonctionnement des SSD est détaillé en m01-c02).</li>
</ul>
<p>Par défaut, Windows planifie cette optimisation chaque semaine : il n'y a rien à faire, sauf vérifier qu'elle n'a pas été désactivée. Un ancien conseil prétend qu'il faut désactiver l'optimisation sur les SSD : il date des débuts de ces disques et ne s'applique pas à Windows 11, qui reconnaît le type de support.</p>
<pre><code class="lang-powershell"># TRIM est-il activé ? (0 = oui)
fsutil behavior query DisableDeleteNotify

# Lancer un retrim du volume C: (console élevée)
Optimize-Volume -DriveLetter C -ReTrim -Verbose

# Équivalent en ligne de commande classique : /L effectue un retrim, /O l'optimisation adaptée au support
defrag C: /O</code></pre>
<pre class="terminal">NTFS DisableDeleteNotify = 0   (Autorise l'envoi d'opérations TRIM au dispositif de stockage)
ReFS DisableDeleteNotify = 0   (Autorise l'envoi d'opérations TRIM au dispositif de stockage)</pre>

<h3>Vérifier le système de fichiers : chkdsk</h3>
<p><code>chkdsk</code> vérifie la cohérence du système de fichiers NTFS (structures internes, index, liens entre fichiers et clusters) et, avec l'option <code>/r</code>, recherche les secteurs défectueux. NTFS sait réparer à chaud une partie des incohérences : chkdsk n'est donc à lancer qu'en cas de symptôme (fichiers illisibles, erreurs de la source « Ntfs » ou « disk » dans le journal Système, message de Windows proposant une analyse).</p>
<table>
  <thead><tr><th>Commande</th><th>Effet</th></tr></thead>
  <tbody>
    <tr><td><code>chkdsk C:</code></td><td>Analyse en lecture seule, sans rien réparer</td></tr>
    <tr><td><code>chkdsk C: /scan</code></td><td>Analyse en ligne : le volume reste utilisable, les problèmes sont mis en file pour réparation</td></tr>
    <tr><td><code>chkdsk C: /spotfix</code></td><td>Réparation ciblée des problèmes mis en file, très courte</td></tr>
    <tr><td><code>chkdsk C: /f</code></td><td>Corrige les erreurs ; exige le verrouillage du volume, donc un redémarrage pour C:</td></tr>
    <tr><td><code>chkdsk C: /r</code></td><td>Comme <code>/f</code>, plus la recherche des secteurs défectueux : peut durer des heures sur un grand disque dur</td></tr>
  </tbody>
</table>
<p>Pour le volume système, chkdsk répond que le volume est utilisé et propose de planifier la vérification au prochain redémarrage. Les équivalents PowerShell sont <code>Repair-Volume -DriveLetter C -Scan</code>, <code>-SpotFix</code> et <code>-OfflineScanAndFix</code>. Sur un SSD, l'option <code>/r</code> est longue et peu utile : l'état de santé d'un SSD se lit plutôt avec les indicateurs SMART et l'outil du constructeur (m01-c04). Et sur un disque qui montre des signes de défaillance, la priorité est de <strong>sauvegarder les données avant</strong> de lancer une réparation qui va le solliciter intensément.</p>

<h3>Les points de restauration</h3>
<p>La <strong>protection du système</strong> crée des <strong>points de restauration</strong> : des instantanés (fondés sur le service de cliché instantané des volumes, VSS) des fichiers système, des programmes installés et du registre. Revenir à un point de restauration annule l'installation d'un pilote, d'un logiciel ou d'une mise à jour, <strong>sans toucher aux documents des utilisateurs</strong>. Windows en crée automatiquement avant l'installation de mises à jour ou de pilotes, à condition que la protection soit activée.</p>
<p>Cette protection n'est pas toujours activée par défaut sur Windows 11 : vérifiez-la dans <code>sysdm.cpl</code>, onglet <strong>Protection du système</strong>, qui permet de l'activer pour le lecteur C:, de fixer l'espace disque réservé (quelques pour cent du disque suffisent) et de créer un point manuellement. La restauration se lance avec <code>rstrui</code>, ou depuis l'environnement de récupération si Windows ne démarre plus (m02-c05).</p>
<pre><code class="lang-powershell"># Windows PowerShell 5.1 uniquement, console élevée
Enable-ComputerRestore -Drive 'C:&#92;'
Checkpoint-Computer -Description 'Avant pilote imprimante Exploitation' -RestorePointType DEVICE_DRIVER_INSTALL
Get-ComputerRestorePoint</code></pre>
<div class="callout warn"><strong>Différence entre Windows PowerShell 5.1 et PowerShell 7</strong><p>Les cmdlets <code>Checkpoint-Computer</code>, <code>Get-ComputerRestorePoint</code> et <code>Enable-ComputerRestore</code> n'existent que dans Windows PowerShell 5.1 ; elles ne font pas partie de PowerShell 7. Par ailleurs, <code>Checkpoint-Computer</code> refuse par défaut de créer plus d'un point de restauration par période de 24 heures : un deuxième appel dans la journée affiche un avertissement et ne crée rien. L'interface graphique de <code>sysdm.cpl</code> n'a pas cette limite.</p></div>
<p>Un point de restauration <strong>n'est pas une sauvegarde</strong> : il est stocké sur le même disque, disparaît quand l'espace réservé est plein, et ne contient pas les documents. La sauvegarde des données est un sujet à part entière (m12-c01).</p>

<h3>Un plan de maintenance réaliste</h3>
<p>Windows exécute de lui-même une <strong>maintenance automatique</strong> quotidienne (Panneau de configuration, Sécurité et maintenance) : optimisation des lecteurs, nettoyage du magasin de composants, analyses de Microsoft Defender, diagnostics. Elle se déclenche à une heure planifiée, lorsque le poste est allumé et inactif. Le technicien complète cette base par une routine :</p>
<table>
  <thead><tr><th>Fréquence</th><th>Action</th></tr></thead>
  <tbody>
    <tr><td>Chaque mois</td><td>Vérifier que les cumulatives du Patch Tuesday sont installées sur tout le parc ; traiter les postes en échec</td></tr>
    <tr><td>Chaque mois</td><td>Repérer les postes dont le disque système dépasse 85 % d'occupation</td></tr>
    <tr><td>Chaque trimestre</td><td>Parcourir le Moniteur de fiabilité des postes signalés comme instables ; contrôler les pilotes et micrologiciels proposés par le constructeur</td></tr>
    <tr><td>Chaque année</td><td>Planifier le passage à la nouvelle version de Windows 11 avant la fin de support de la version en place</td></tr>
    <tr><td>Avant toute intervention lourde</td><td>Point de restauration, export des clés de registre concernées</td></tr>
  </tbody>
</table>
<p>À l'échelle d'un parc, ces contrôles ne se font pas poste par poste : ils s'automatisent par script (m04-c04) et remontent dans l'outil de supervision (m14-c01).</p>
<div class="callout cas"><strong>Cas réel</strong><p>Le poste <code>PC-SIE-027</code> de la Comptabilité échoue chaque mois à installer la mise à jour cumulative, avec un code d'erreur différent à chaque tentative. Le technicien constate d'abord que le disque C: n'a plus que 4 Go libres : il active l'Assistant Stockage, vide les anciens fichiers de mise à jour et récupère 18 Go. La mise à jour échoue encore. Il lance alors <code>DISM /Online /Cleanup-Image /ScanHealth</code>, qui signale un magasin de composants réparable. Le poste étant dirigé vers un serveur de mises à jour interne, <code>/RestoreHealth</code> sans source échoue ; il monte l'ISO de Windows 11 de la même version, relance DISM avec <code>/Source</code> et <code>/LimitAccess</code>, puis <code>sfc /scannow</code>, qui répare deux fichiers. La cumulative s'installe enfin. Dans le ticket, il note la cause probable relevée dans le journal Système : une coupure de courant pendant une installation précédente, et recommande un onduleur pour ce bureau.</p></div>

<h2>Conclusion</h2>
<p>Le registre est le cœur de la configuration de Windows : HKLM pour la machine, HKCU pour l'utilisateur, des ruches stockées dans des fichiers, des valeurs typées. On le lit librement, on le modifie avec méthode, et jamais sans export préalable. Les mises à jour suivent un rythme connu (cumulative mensuelle du Patch Tuesday, version annuelle, 24 ou 36 mois de support) que l'entreprise pilote par anneaux avec les stratégies Windows Update, Autopatch ou, encore souvent, WSUS. La maintenance, enfin, combine des automatismes (Assistant Stockage, optimisation des lecteurs, maintenance automatique) et des outils de réparation à employer dans le bon ordre : DISM, puis sfc, et chkdsk en cas de symptôme du système de fichiers. Le chapitre m02-c05 mobilise toutes ces notions pour dépanner un poste qui ne démarre plus, qui plante ou qui ralentit.</p>
`,
  resume: [
    "Le registre est une base hiérarchique de clés (dossiers) et de valeurs (nom, type, donnée) ; HKLM concerne la machine, HKCU l'utilisateur connecté.",
    "Les ruches sont des fichiers : SYSTEM, SOFTWARE, SAM, SECURITY dans C:\\Windows\\System32\\config, NTUSER.DAT dans le profil de chaque utilisateur.",
    "Types de valeurs courants : REG_SZ, REG_EXPAND_SZ, REG_MULTI_SZ, REG_DWORD, REG_QWORD, REG_BINARY ; un mauvais type rend un réglage inopérant.",
    "Avant toute modification du registre : source fiable, export de la clé (reg export), point de restauration si l'intervention est lourde, une modification à la fois, documentation.",
    "Les valeurs sous Software\\Policies viennent des stratégies de groupe et sont écrasées à leur prochaine application.",
    "Les mises à jour cumulatives de qualité sortent le deuxième mardi du mois (Patch Tuesday) ; les mises à jour de fonctionnalités sont annuelles.",
    "Une version de Windows 11 est supportée 24 mois en Famille et Professionnel, 36 mois en Entreprise et Éducation ; 25H2 s'installe sur 24H2 par un paquet d'activation.",
    "En entreprise, on déploie par anneaux : stratégies Windows Update (ex-Windows Update for Business), Windows Autopatch ou WSUS, ce dernier étant déprécié mais encore présent dans Windows Server 2025.",
    "Pour réparer les fichiers système : DISM /Online /Cleanup-Image /RestoreHealth d'abord, sfc /scannow ensuite.",
    "Sur un SSD, l'optimisation des lecteurs effectue un TRIM et non une défragmentation ; elle est planifiée chaque semaine par défaut.",
    "chkdsk /f et /r exigent le verrouillage du volume, donc un redémarrage pour C: ; sauvegarder d'abord un disque suspect.",
    "Un point de restauration annule pilotes, logiciels et mises à jour sans toucher aux documents, mais ne remplace pas une sauvegarde."
  ],
  glossaire: [
    { terme: "Registre", definition: "Base de données hiérarchique dans laquelle Windows et les applications stockent leur configuration." },
    { terme: "Clé de registre", definition: "Conteneur du registre, équivalent d'un dossier, qui regroupe des sous-clés et des valeurs." },
    { terme: "Valeur de registre", definition: "Élément du registre défini par un nom, un type (REG_SZ, REG_DWORD, ...) et une donnée." },
    { terme: "Ruche", definition: "Fichier qui stocke une branche du registre, par exemple SOFTWARE ou NTUSER.DAT (hive)." },
    { terme: "HKLM", definition: "HKEY_LOCAL_MACHINE : branche du registre qui contient la configuration de l'ordinateur, commune à tous les utilisateurs." },
    { terme: "HKCU", definition: "HKEY_CURRENT_USER : branche du registre qui contient les préférences de l'utilisateur dont la session est ouverte." },
    { terme: "Fichier .reg", definition: "Fichier texte d'export du registre, qui peut être réimporté par double-clic ou avec reg import." },
    { terme: "Patch Tuesday", definition: "Deuxième mardi du mois, jour de publication des correctifs de sécurité de Microsoft." },
    { terme: "Mise à jour cumulative", definition: "Mise à jour mensuelle qui contient tous les correctifs publiés depuis la sortie de la version et remplace les précédentes (LCU)." },
    { terme: "Mise à jour de fonctionnalités", definition: "Nouvelle version annuelle de Windows 11 (24H2, 25H2) qui relance la période de support." },
    { terme: "Paquet d'activation", definition: "Petite mise à jour qui active des fonctionnalités déjà présentes pour passer d'une version à la suivante (enablement package)." },
    { terme: "Anneau de déploiement", definition: "Groupe de postes qui reçoit les mises à jour à un moment donné, du groupe pilote à l'ensemble du parc." },
    { terme: "WSUS", definition: "Windows Server Update Services : rôle de Windows Server qui distribue en interne les mises à jour approuvées ; déprécié depuis 2024." },
    { terme: "Windows Autopatch", definition: "Service cloud de Microsoft, piloté depuis Intune, qui gère automatiquement les anneaux de mises à jour." },
    { terme: "Magasin de composants", definition: "Dossier C:\\Windows\\WinSxS qui contient les composants de référence de Windows, utilisés par sfc et les mises à jour." },
    { terme: "DISM", definition: "Deployment Image Servicing and Management : outil de maintenance des images Windows, dont la réparation du magasin de composants." },
    { terme: "sfc", definition: "System File Checker : outil qui compare les fichiers système protégés à leur référence et remplace ceux qui sont endommagés." },
    { terme: "TRIM", definition: "Commande qui signale à un SSD les blocs libérés afin qu'il les efface à l'avance et conserve ses performances." },
    { terme: "Point de restauration", definition: "Instantané des fichiers système, programmes et registre permettant d'annuler une installation sans toucher aux documents." },
    { terme: "Assistant Stockage", definition: "Fonction de Windows 11 qui libère automatiquement de l'espace disque (Storage Sense)." }
  ],
  videos: [
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels en français sur WSUS, les stratégies Windows Update, DISM et la gestion des mises à jour en entreprise." },
    { type: "recherche", titre: "registre Windows regedit ruches HKLM HKCU explication", detail: "Une présentation de la structure du registre et de l'éditeur." },
    { type: "recherche", titre: "DISM RestoreHealth sfc scannow réparer Windows 11", detail: "La réparation des fichiers système dans le bon ordre, avec une source locale." },
    { type: "recherche", titre: "Windows Update for Business GPO report mises à jour anneaux", detail: "Le paramétrage des reports et des anneaux de déploiement par stratégie de groupe." },
    { type: "recherche", titre: "point de restauration Windows 11 activer protection du système", detail: "Activer la protection du système, créer et utiliser un point de restauration." }
  ]
});

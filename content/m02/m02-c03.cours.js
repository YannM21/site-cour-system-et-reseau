COURSE.registerChapter({
  id: "m02-c03",
  objectifs: [
    "Ouvrir les principales consoles d'administration de Windows par leur nom et composer une console MMC personnalisée",
    "Gérer un service : type de démarrage, compte d'exécution, dépendances, options de récupération, avec services.msc, sc.exe et PowerShell",
    "Rechercher un événement utile dans l'Observateur d'événements grâce aux journaux, aux niveaux, aux ID et aux filtres",
    "Identifier le processus responsable d'une saturation avec le Gestionnaire des tâches, le Moniteur de ressources et l'Analyseur de performances",
    "Utiliser msconfig pour un démarrage sélectif et distinguer les rôles des Paramètres et du Panneau de configuration",
    "Installer les outils d'administration de serveur (RSAT) sur un poste Windows 11"
  ],
  prerequis: [
    "Chapitre m02-c02 : comptes, groupes, UAC et console élevée",
    "Chapitre m04-c03 conseillé : notions de cmdlets et de pipeline PowerShell",
    "Une VM Windows 11 Pro ou Entreprise d'évaluation"
  ],
  cours: `
<h2>Introduction : la boîte à outils du technicien Windows</h2>
<p>Lorsqu'un utilisateur signale que « l'imprimante ne marche plus », que « l'ordinateur rame » ou qu'« une application se ferme toute seule », le technicien ne devine pas : il observe. Windows fournit pour cela une panoplie d'outils intégrés, souvent méconnus des utilisateurs, qui permettent de voir l'état des services, de lire l'historique des incidents et de mesurer l'activité du processeur, de la mémoire, du disque et du réseau. Savoir les ouvrir vite, par leur nom, et savoir quoi y chercher fait toute la différence entre un dépannage de dix minutes et une matinée perdue.</p>
<p>Ce chapitre passe ces outils en revue : les consoles MMC et la Gestion de l'ordinateur, les services, l'Observateur d'événements, puis les outils de performances, <code>msconfig</code>, les deux panneaux de réglages de Windows et les outils d'administration à distance (RSAT). Le registre et les mises à jour font l'objet du chapitre m02-c04, et leur mise en œuvre dans un dépannage complet celui du chapitre m02-c05.</p>

<h2>1. La console MMC et ses composants enfichables</h2>
<h3>Le principe</h3>
<p>La plupart des outils d'administration graphiques de Windows sont des <strong>composants logiciels enfichables</strong> (<em>snap-ins</em>) qui s'exécutent dans un cadre commun : la <strong>console de gestion Microsoft</strong> (MMC, <em>Microsoft Management Console</em>, programme <code>mmc.exe</code>). Chaque fichier <code>.msc</code> est une console enregistrée qui charge un ou plusieurs composants. Taper son nom dans la boîte Exécuter (<kbd>Windows</kbd> + <kbd>R</kbd>) ou dans une console l'ouvre directement : c'est le réflexe à acquérir.</p>
<table>
  <thead><tr><th>Commande</th><th>Console</th><th>Usage typique</th></tr></thead>
  <tbody>
    <tr><td><code>compmgmt.msc</code></td><td>Gestion de l'ordinateur</td><td>Regroupe la plupart des consoles ci-dessous</td></tr>
    <tr><td><code>services.msc</code></td><td>Services</td><td>Démarrer, arrêter, configurer les services</td></tr>
    <tr><td><code>eventvwr.msc</code></td><td>Observateur d'événements</td><td>Lire les journaux</td></tr>
    <tr><td><code>devmgmt.msc</code></td><td>Gestionnaire de périphériques</td><td>Pilotes, matériel en erreur (m01-c04)</td></tr>
    <tr><td><code>diskmgmt.msc</code></td><td>Gestion des disques</td><td>Partitions, volumes, lettres de lecteur</td></tr>
    <tr><td><code>lusrmgr.msc</code></td><td>Utilisateurs et groupes locaux</td><td>Comptes locaux (m02-c02), absent de l'édition Famille</td></tr>
    <tr><td><code>taskschd.msc</code></td><td>Planificateur de tâches</td><td>Tâches planifiées (m04-c05)</td></tr>
    <tr><td><code>perfmon.msc</code></td><td>Analyseur de performances</td><td>Compteurs, rapports</td></tr>
    <tr><td><code>gpedit.msc</code></td><td>Éditeur de stratégie de groupe locale</td><td>Stratégies locales, absent de l'édition Famille (m10-c05)</td></tr>
    <tr><td><code>certlm.msc</code> / <code>certmgr.msc</code></td><td>Certificats de l'ordinateur / de l'utilisateur</td><td>Magasins de certificats (m13-c04)</td></tr>
  </tbody>
</table>

<h3>Composer sa propre console</h3>
<p>En lançant <code>mmc</code> seul, on obtient une console vide. Le menu <strong>Fichier, Ajouter/Supprimer un composant logiciel enfichable</strong> permet d'y placer les outils de son choix ; pour la plupart d'entre eux, Windows demande alors s'il faut gérer <strong>l'ordinateur local</strong> ou <strong>un autre ordinateur</strong>. On peut ainsi construire une console « Support » qui affiche côte à côte l'Observateur d'événements de <code>PC-SIE-012</code> et les Services de <code>SRV-FIC01</code>, puis l'enregistrer en <code>.msc</code>. En <strong>mode auteur</strong>, la console reste modifiable ; enregistrée en <strong>mode utilisateur</strong>, elle peut être distribuée à des collègues sans qu'ils puissent la modifier.</p>
<div class="callout info"><strong>À savoir : administrer à distance</strong><p>La connexion d'une console à un autre ordinateur exige trois conditions : un compte membre des Administrateurs de la machine cible, une résolution de nom qui fonctionne et des règles du pare-feu Windows qui autorisent l'administration à distance correspondante (par exemple le groupe de règles « Gestion à distance du journal des événements » pour l'Observateur d'événements). En domaine, ces règles sont activées par stratégie de groupe sur les postes ; sans elles, la console affiche une erreur d'accès ou de serveur RPC indisponible.</p></div>

<h3>La Gestion de l'ordinateur</h3>
<p>La console <code>compmgmt.msc</code> est la plus utilisée au quotidien, car elle regroupe en une seule fenêtre les outils essentiels :</p>
<figure class="schema">
  <svg viewBox="0 0 640 270" role="img" aria-label="Arborescence de la console Gestion de l'ordinateur : Outils système, Stockage, Services et applications et leurs composants">
    <rect class="s-accent" x="220" y="15" width="200" height="40" rx="8"/>
    <text class="s-title" x="320" y="40" text-anchor="middle">Gestion de l'ordinateur</text>
    <path class="s-line" d="M320 55 V75 M100 75 H540 M100 75 V95 M320 75 V95 M540 75 V95"/>
    <rect class="s-box" x="20" y="95" width="160" height="36" rx="6"/>
    <text class="s-text" x="100" y="118" text-anchor="middle">Outils système</text>
    <rect class="s-box" x="240" y="95" width="160" height="36" rx="6"/>
    <text class="s-text" x="320" y="118" text-anchor="middle">Stockage</text>
    <rect class="s-box" x="460" y="95" width="160" height="36" rx="6"/>
    <text class="s-text" x="540" y="118" text-anchor="middle">Services et applications</text>
    <text class="s-small" x="30" y="155">Planificateur de tâches</text>
    <text class="s-small" x="30" y="175">Observateur d'événements</text>
    <text class="s-small" x="30" y="195">Dossiers partagés</text>
    <text class="s-small" x="30" y="215">Utilisateurs et groupes locaux</text>
    <text class="s-small" x="30" y="235">Performance</text>
    <text class="s-small" x="30" y="255">Gestionnaire de périphériques</text>
    <text class="s-small" x="250" y="155">Gestion des disques</text>
    <text class="s-small" x="470" y="155">Services</text>
    <text class="s-small" x="470" y="175">Contrôle WMI</text>
  </svg>
  <figcaption>La Gestion de l'ordinateur regroupe les consoles d'usage courant ; un clic droit sur la racine permet de se connecter à un autre ordinateur.</figcaption>
</figure>
<p>La console Dossiers partagés y est particulièrement utile : elle liste les partages du poste (dont les partages administratifs vus en m02-c02), les <strong>sessions</strong> ouvertes par des utilisateurs distants et les <strong>fichiers ouverts</strong>, ce qui permet de fermer un fichier resté verrouillé sur un serveur.</p>

<h2>2. Les services</h2>
<h3>Qu'est-ce qu'un service ?</h3>
<p>Un <strong>service</strong> est un programme qui s'exécute en arrière-plan, sans fenêtre, souvent avant même qu'un utilisateur ouvre une session : le spouleur d'impression, le client DHCP, Windows Update, l'antivirus, le serveur SMB. C'est l'équivalent des démons de Linux gérés par systemd (m03-c04). Chaque service possède un <strong>nom court</strong> (<code>Spooler</code>), utilisé par les commandes, et un <strong>nom complet</strong> localisé (« Spouleur d'impression »), affiché par la console.</p>

<h3>Les types de démarrage</h3>
<table>
  <thead><tr><th>Type</th><th>Comportement</th></tr></thead>
  <tbody>
    <tr><td>Automatique</td><td>Démarré au lancement du système</td></tr>
    <tr><td>Automatique (début différé)</td><td>Démarré peu après le démarrage, pour ne pas ralentir l'ouverture de session</td></tr>
    <tr><td>Manuel</td><td>Démarré à la demande, par un utilisateur, un programme ou un autre service</td></tr>
    <tr><td>Manuel (déclencher le démarrage)</td><td>Démarré par un événement système (branchement d'un périphérique, obtention d'une adresse IP, arrivée d'une stratégie)</td></tr>
    <tr><td>Désactivé</td><td>Ne peut pas être démarré, même par un autre service</td></tr>
  </tbody>
</table>
<p>Un service en « Manuel » et à l'état « Arrêté » n'est donc pas forcément en panne : c'est souvent son fonctionnement normal. En revanche, un service « Automatique » arrêté mérite une enquête.</p>

<h3>Le compte d'exécution</h3>
<p>L'onglet <strong>Connexion</strong> indique l'identité sous laquelle le service s'exécute, donc ses droits :</p>
<ul>
  <li><strong>Système local</strong> (<code>LocalSystem</code>) : tous les droits sur le poste, et l'identité du compte d'ordinateur sur le réseau ;</li>
  <li><strong>Service local</strong> (<code>NT AUTHORITY&#92;LocalService</code>) : droits réduits localement, accès anonyme sur le réseau ;</li>
  <li><strong>Service réseau</strong> (<code>NT AUTHORITY&#92;NetworkService</code>) : droits réduits localement, identité du compte d'ordinateur sur le réseau ;</li>
  <li><strong>un compte nommé</strong> : compte de service dédié, de préférence un compte de service administré de groupe (gMSA) dont le mot de passe est géré par Active Directory (m10-c04).</li>
</ul>
<p>La règle est celle du <strong>moindre privilège</strong> : un service ne devrait disposer que des droits dont il a besoin. Un service applicatif qui tourne avec un compte d'administrateur du domaine dont le mot de passe n'expire jamais est un cadeau pour un attaquant.</p>

<h3>Dépendances et récupération</h3>
<p>L'onglet <strong>Dépendances</strong> montre les services dont celui-ci a besoin et ceux qui ont besoin de lui. Arrêter un service arrête aussi ceux qui en dépendent ; un service ne démarre pas si l'un des services requis est désactivé. L'onglet <strong>Récupération</strong> définit la réaction de Windows en cas d'arrêt inattendu : ne rien faire, redémarrer le service, exécuter un programme ou redémarrer l'ordinateur, pour la première, la deuxième et les défaillances suivantes.</p>

<h3>Les services en ligne de commande</h3>
<p>Les cmdlets PowerShell (présentées en m04-c03) couvrent l'essentiel :</p>
<pre><code class="lang-powershell"># État et type de démarrage d'un service
Get-Service -Name Spooler | Select-Object Name, DisplayName, Status, StartType

# Services requis par le spouleur, et services qui dépendent de lui
Get-Service -Name Spooler -RequiredServices
Get-Service -Name Spooler -DependentServices

# Services automatiques actuellement arrêtés : la liste à examiner en cas de problème
Get-Service | Where-Object { $_.StartType -eq 'Automatic' -and $_.Status -eq 'Stopped' }

# Agir sur un service (console élevée)
Restart-Service -Name Spooler
Set-Service -Name Spooler -StartupType Manual

# Compte d'exécution et chemin du programme, lisibles quelle que soit la version de PowerShell
Get-CimInstance Win32_Service -Filter "Name='Spooler'" |
    Select-Object Name, State, StartMode, StartName, PathName</code></pre>
<p>L'outil historique <code>sc.exe</code> reste indispensable pour certains réglages. Sa syntaxe a une particularité célèbre : <strong>un espace après le signe égal</strong> (<code>start= auto</code>), exigé par les anciennes versions et toujours réclamé par l'aide de <code>sc.exe</code> ; les versions récentes acceptent aussi <code>start=auto</code>, mais écrivez la forme documentée, qui fonctionne partout. Sous PowerShell, tapez toujours <code>sc.exe</code> : <code>sc</code> seul est un alias de la cmdlet <code>Set-Content</code> dans Windows PowerShell 5.1.</p>
<pre class="terminal">C:&#92;&gt; sc.exe qc Spooler
[SC] QueryServiceConfig réussite(s)

SERVICE_NAME: Spooler
        TYPE               : 110  WIN32_OWN_PROCESS (interactive)
        START_TYPE         : 2   AUTO_START
        ERROR_CONTROL      : 1   NORMAL
        BINARY_PATH_NAME   : C:&#92;WINDOWS&#92;System32&#92;spoolsv.exe
        LOAD_ORDER_GROUP   : SpoolerGroup
        TAG                : 0
        DISPLAY_NAME       : Spouleur d'impression
        DEPENDENCIES       : RPCSS
                           : http
        SERVICE_START_NAME : LocalSystem</pre>
<pre><code class="lang-cmd">sc.exe query Spooler
sc.exe config Spooler start= delayed-auto
sc.exe stop Spooler
sc.exe start Spooler</code></pre>
<div class="callout warn"><strong>Différence entre Windows PowerShell 5.1 et PowerShell 7</strong><p>Le démarrage automatique différé n'existe pas dans <code>Set-Service</code> de Windows PowerShell 5.1, dont le paramètre <code>-StartupType</code> n'accepte que Boot, System, Automatic, Manual et Disabled. PowerShell 7 ajoute la valeur <code>AutomaticDelayedStart</code> : <code>Set-Service -Name Spooler -StartupType AutomaticDelayedStart</code>. Sous 5.1, utilisez <code>sc.exe config Spooler start= delayed-auto</code>. De même, sous PowerShell 7, <code>Get-Service</code> expose directement le compte d'exécution (<code>UserName</code>) et le chemin (<code>BinaryPathName</code>) ; sous 5.1, passez par <code>Win32_Service</code> comme ci-dessus.</p></div>
<div class="callout cas"><strong>Cas réel</strong><p>À l'agence de Grenoble de Transports Durand, plus personne ne peut imprimer, et les travaux restent bloqués « en cours d'impression » dans la file d'attente. Le technicien constate dans <code>services.msc</code> que le spouleur d'impression est arrêté ; il le redémarre, mais le service s'arrête de nouveau au premier travail envoyé. L'Observateur d'événements révèle un événement 7031 (le service s'est terminé de façon inattendue, et le redémarrage prévu par ses options de récupération a été tenté) juste après un événement 1000 d'erreur d'application qui désigne une DLL du pilote d'une imprimante récemment ajoutée. Le technicien arrête le spouleur, vide le dossier des travaux en attente <code>C:&#92;Windows&#92;System32&#92;spool&#92;PRINTERS</code>, supprime l'imprimante et son pilote fautif, puis redémarre le service. Il installe ensuite le pilote certifié du constructeur. Redémarrer un service qui tombe ne règle rien : il faut chercher pourquoi il tombe.</p></div>

<h2>3. L'Observateur d'événements</h2>
<h3>Les journaux</h3>
<p>Windows et les applications consignent leur activité dans des <strong>journaux d'événements</strong>, stockés au format <code>.evtx</code> dans <code>C:&#92;Windows&#92;System32&#92;winevt&#92;Logs</code>. L'Observateur d'événements (<code>eventvwr.msc</code>) les présente en deux familles :</p>
<ul>
  <li><strong>Journaux Windows</strong> : <em>Application</em> (événements des programmes), <em>Sécurité</em> (ouvertures de session, modifications de comptes, accès audités ; réservé aux administrateurs), <em>Installation</em> (mises à jour, rôles), <em>Système</em> (services, pilotes, démarrages et arrêts), <em>Événements transférés</em> (collectés depuis d'autres machines) ;</li>
  <li><strong>Journaux des applications et des services</strong> : un journal par composant (<code>Microsoft-Windows-…</code>), par exemple celui du client DNS, de la Stratégie de groupe, de BitLocker ou de Windows Defender, souvent bien plus précis que les journaux généraux.</li>
</ul>
<p>Chaque événement porte une date, une <strong>source</strong> (le composant qui l'a émis), un <strong>ID d'événement</strong> (un numéro propre à la source), un <strong>niveau</strong> et un message. Les niveaux sont : <em>Critique</em>, <em>Erreur</em>, <em>Avertissement</em>, <em>Information</em> et <em>Commentaires</em> (détaillé) ; le journal Sécurité utilise à la place <em>Succès de l'audit</em> et <em>Échec de l'audit</em>.</p>

<h3>Quelques ID à connaître</h3>
<table>
  <thead><tr><th>Journal</th><th>ID</th><th>Signification</th></tr></thead>
  <tbody>
    <tr><td>Système</td><td>41 (Kernel-Power)</td><td>Le système a redémarré sans arrêt propre (coupure, plantage, bouton maintenu)</td></tr>
    <tr><td>Système</td><td>6008 (EventLog)</td><td>L'arrêt précédent était inattendu</td></tr>
    <tr><td>Système</td><td>6005 / 6006 (EventLog)</td><td>Démarrage / arrêt du service de journalisation, donc du système</td></tr>
    <tr><td>Système</td><td>1074 (User32)</td><td>Arrêt ou redémarrage demandé, avec le processus et le compte à l'origine</td></tr>
    <tr><td>Système</td><td>1001 (BugCheck)</td><td>Redémarrage après un écran d'arrêt, avec le code d'arrêt (m02-c05)</td></tr>
    <tr><td>Système</td><td>7000, 7031 / 7034, 7036</td><td>Échec de démarrage d'un service ; arrêt inattendu d'un service (7031 quand une action de récupération est configurée, comme par défaut pour le spouleur, 7034 sinon) ; changement d'état d'un service</td></tr>
    <tr><td>Application</td><td>1000 (Application Error)</td><td>Plantage d'une application, avec le module fautif</td></tr>
    <tr><td>Sécurité</td><td>4624 / 4625</td><td>Ouverture de session réussie / échouée</td></tr>
    <tr><td>Sécurité</td><td>4720, 4732</td><td>Compte créé, membre ajouté à un groupe local de sécurité</td></tr>
    <tr><td>Sécurité</td><td>4740</td><td>Compte verrouillé (sur le contrôleur de domaine pour un compte de domaine)</td></tr>
    <tr><td>Sécurité</td><td>1102</td><td>Journal de sécurité effacé : à considérer comme suspect</td></tr>
  </tbody>
</table>
<p>Les événements du journal Sécurité dépendent de la <strong>stratégie d'audit</strong> : ce qui n'est pas audité n'est pas journalisé. En entreprise, elle est définie par stratégie de groupe.</p>

<h3>Filtrer, rechercher, créer des vues</h3>
<p>Un journal Système contient des dizaines de milliers d'événements, dont beaucoup d'erreurs sans gravité. La méthode efficace consiste à <strong>partir de l'heure du problème</strong> : « l'application s'est fermée vers 14 h 10 » oriente vers les événements de 14 h 05 à 14 h 15, quel que soit leur niveau. Les outils pour y parvenir :</p>
<ul>
  <li><strong>Filtrer le journal actuel</strong> (volet Actions) : par période, niveau, source et ID, avec plusieurs ID séparés par des virgules ;</li>
  <li><strong>Créer une vue personnalisée</strong> : un filtre enregistré, éventuellement sur plusieurs journaux, qui apparaît dans l'arborescence. La vue intégrée « Événements administratifs » regroupe déjà les erreurs et avertissements de tous les journaux ;</li>
  <li><strong>Joindre une tâche à cet événement</strong> : déclencher une action quand un événement survient, via le Planificateur de tâches ;</li>
  <li><strong>Enregistrer les événements sous</strong> : exporter un journal <code>.evtx</code> pour l'analyser ailleurs ou le joindre à un ticket.</li>
</ul>
<p>En PowerShell, <code>Get-WinEvent</code> avec une table de filtrage est la méthode recommandée : le filtre est appliqué à la source, ce qui est bien plus rapide que de tout lire puis filtrer avec <code>Where-Object</code>.</p>
<pre><code class="lang-powershell"># Les 20 derniers arrêts inattendus ou écrans d'arrêt dans le journal Système
Get-WinEvent -FilterHashtable @{ LogName = 'System'; Id = 41, 6008, 1001 } -MaxEvents 20 |
    Select-Object TimeCreated, Id, ProviderName, LevelDisplayName

# Les erreurs et événements critiques des dernières 24 heures (niveaux 1 et 2)
Get-WinEvent -FilterHashtable @{ LogName = 'System'; Level = 1, 2; StartTime = (Get-Date).AddDays(-1) }

# Les échecs d'ouverture de session (console élevée : journal Sécurité)
Get-WinEvent -FilterHashtable @{ LogName = 'Security'; Id = 4625 } -MaxEvents 10</code></pre>
<p>La cmdlet plus ancienne <code>Get-EventLog</code> existe encore dans Windows PowerShell 5.1 mais a disparu de PowerShell 7 et ne lit que les journaux Windows classiques : préférez <code>Get-WinEvent</code>. Lorsque <code>Get-WinEvent</code> ne trouve aucun événement correspondant au filtre, il produit une erreur « Aucun événement trouvé » plutôt qu'un résultat vide : ce n'est pas une panne de la commande.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Un ID d'événement n'est unique que pour une source donnée : l'ID 1001 de la source BugCheck (écran d'arrêt) n'a rien à voir avec l'ID 1001 de la source Windows Error Reporting. Recherchez toujours le couple « source + ID ». Et méfiez-vous des forums qui attribuent tous les maux à une erreur bénigne présente sur tous les postes : comparez avec un poste sain avant de conclure.</p></div>
<p>À l'échelle d'un parc, on ne lit pas les journaux poste par poste : on les centralise dans un outil de collecte, sujet du chapitre m14-c04.</p>

<h2>4. Mesurer les performances</h2>
<h3>Le Gestionnaire des tâches</h3>
<p>Le Gestionnaire des tâches (<kbd>Ctrl</kbd> + <kbd>Maj</kbd> + <kbd>Échap</kbd>, ou <code>taskmgr</code>) est le premier outil à ouvrir face à une lenteur. Dans Windows 11, ses pages sont listées dans un menu latéral :</p>
<ul>
  <li><strong>Processus</strong> : applications et processus d'arrière-plan, avec leur consommation de processeur, mémoire, disque et réseau ; un clic sur l'en-tête de colonne trie par consommation ;</li>
  <li><strong>Performances</strong> : graphiques par composant, avec des informations précieuses (vitesse du processeur, mémoire utilisée et validée, type de disque, temps d'activité) ; un lien ouvre le Moniteur de ressources ;</li>
  <li><strong>Historique des applications</strong> : consommation cumulée des applications du Store ;</li>
  <li><strong>Applications de démarrage</strong> : programmes lancés à l'ouverture de session, avec leur impact estimé, que l'on peut désactiver ;</li>
  <li><strong>Utilisateurs</strong> : sessions ouvertes et leur consommation ;</li>
  <li><strong>Détails</strong> : la vue technique, avec le PID, le compte, la priorité, la ligne de commande (colonne à ajouter) ;</li>
  <li><strong>Services</strong> : état des services, avec le PID du processus qui les héberge.</li>
</ul>
<p>Le bouton <strong>Fin de tâche</strong> tue un processus bloqué. Il ne s'utilise pas à la légère sur un processus système (risque d'écran d'arrêt si l'on tue un processus critique) ni sur une application qui écrit des données (risque de fichier corrompu).</p>

<h3>Le Moniteur de ressources</h3>
<p>Le Moniteur de ressources (<code>resmon</code>) détaille ce que le Gestionnaire des tâches résume. Ses onglets Processeur, Mémoire, Disque et Réseau montrent, processus par processus, quels fichiers sont lus et écrits, quelles connexions réseau sont ouvertes, et la répartition de la mémoire (réservée au matériel, en cours d'utilisation, modifiée, en attente, libre). Deux usages valent à eux seuls de connaître l'outil :</p>
<ul>
  <li>dans l'onglet <strong>Disque</strong>, la colonne « Temps de réponse » et la file d'attente du disque révèlent un disque saturé ou défaillant ;</li>
  <li>dans l'onglet <strong>Processeur</strong>, la zone <strong>Handles associés</strong> permet de rechercher un nom de fichier et de trouver le processus qui le verrouille, réponse directe au message « Le fichier est ouvert dans un autre programme ».</li>
</ul>

<h3>L'Analyseur de performances</h3>
<p>L'Analyseur de performances (<code>perfmon</code>) affiche des <strong>compteurs</strong> : des mesures numériques regroupées par objet (Processeur, Mémoire, Disque physique, Interface réseau). Il sert à observer une tendance dans la durée, là où le Gestionnaire des tâches ne montre que l'instant présent. Les <strong>ensembles de collecteurs de données</strong> enregistrent des compteurs pendant des heures, par exemple pour comprendre pourquoi un poste ralentit chaque jour vers 11 heures. La commande <code>perfmon /report</code> lance une collecte de soixante secondes et produit un rapport de diagnostic système commenté, très utile en première analyse.</p>
<table>
  <thead><tr><th>Compteur (nom français)</th><th>Signal d'alerte indicatif</th></tr></thead>
  <tbody>
    <tr><td><code>&#92;Processeur(_Total)&#92;% temps processeur</code></td><td>Durablement au-dessus de 85 %</td></tr>
    <tr><td><code>&#92;Mémoire&#92;Mégaoctets disponibles</code></td><td>Durablement sous 10 % de la mémoire installée</td></tr>
    <tr><td><code>&#92;Mémoire&#92;Pages/s</code></td><td>Valeurs élevées et soutenues : le système pagine (manque de mémoire)</td></tr>
    <tr><td><code>&#92;Disque physique(_Total)&#92;Longueur moyenne de file d'attente du disque</code></td><td>Durablement supérieure à 2 par disque</td></tr>
  </tbody>
</table>
<p>Ces seuils sont des ordres de grandeur, pas des vérités absolues : un pic bref est normal, c'est la durée qui compte. En PowerShell, <code>Get-Counter</code> lit les mêmes compteurs, mais <strong>leurs noms sont traduits selon la langue du système</strong> : sur un Windows en français, le chemin anglais <code>&#92;Processor(_Total)&#92;% Processor Time</code> échoue avec « L'objet spécifié n'a pas été trouvé sur l'ordinateur ».</p>
<pre><code class="lang-powershell"># Sur un Windows en français : 5 mesures espacées de 2 secondes
Get-Counter -Counter '&#92;Processeur(_Total)&#92;% temps processeur' -SampleInterval 2 -MaxSamples 5

# Lister les compteurs disponibles d'un objet, avec leur nom exact dans la langue du système
(Get-Counter -ListSet 'Mémoire').Paths</code></pre>
<p>Dans le même outil, le <strong>Moniteur de fiabilité</strong> (<code>perfmon /rel</code>) affiche jour par jour un indice de stabilité et la liste des plantages d'applications, échecs de mise à jour et arrêts inattendus : c'est souvent le meilleur résumé de l'histoire récente d'un poste, et nous l'utiliserons en m02-c05.</p>
<figure class="schema">
  <svg viewBox="0 0 640 220" role="img" aria-label="Trois outils de performance de plus en plus détaillés : Gestionnaire des tâches pour l'instant présent, Moniteur de ressources pour le détail par processus, Analyseur de performances pour la durée">
    <rect class="s-ok" x="20" y="50" width="180" height="110" rx="8"/>
    <text class="s-title" x="110" y="80" text-anchor="middle">Gestionnaire</text>
    <text class="s-title" x="110" y="100" text-anchor="middle">des tâches</text>
    <text class="s-small" x="110" y="125" text-anchor="middle">qui consomme maintenant ?</text>
    <text class="s-small" x="110" y="143" text-anchor="middle">taskmgr</text>
    <rect class="s-warm" x="230" y="50" width="180" height="110" rx="8"/>
    <text class="s-title" x="320" y="80" text-anchor="middle">Moniteur de</text>
    <text class="s-title" x="320" y="100" text-anchor="middle">ressources</text>
    <text class="s-small" x="320" y="125" text-anchor="middle">quels fichiers, quelles connexions ?</text>
    <text class="s-small" x="320" y="143" text-anchor="middle">resmon</text>
    <rect class="s-accent" x="440" y="50" width="180" height="110" rx="8"/>
    <text class="s-title" x="530" y="80" text-anchor="middle">Analyseur de</text>
    <text class="s-title" x="530" y="100" text-anchor="middle">performances</text>
    <text class="s-small" x="530" y="125" text-anchor="middle">quelle tendance sur la durée ?</text>
    <text class="s-small" x="530" y="143" text-anchor="middle">perfmon</text>
    <path class="s-line-accent" d="M200 105 H230 M410 105 H440"/>
    <text class="s-small" x="320" y="195" text-anchor="middle">du plus rapide à ouvrir au plus détaillé : commencer à gauche, aller à droite si nécessaire</text>
  </svg>
  <figcaption>Les trois outils de mesure des performances se complètent : on commence par le plus simple et on approfondit seulement si la cause n'apparaît pas.</figcaption>
</figure>
<div class="callout cas"><strong>Cas réel</strong><p>Au siège de Transports Durand, <code>j.martin</code> se plaint que son poste <code>PC-SIE-012</code> « gèle » plusieurs secondes à chaque enregistrement de fichier. Le Gestionnaire des tâches montre un disque à 100 % d'activité alors que le processeur et la mémoire sont calmes. Dans le Moniteur de ressources, l'onglet Disque indique des temps de réponse de plusieurs centaines de millisecondes, sans processus particulièrement gourmand : le disque n'est pas trop sollicité, il répond mal. Le journal Système contient des avertissements répétés de la source « disk » signalant des erreurs sur le périphérique. L'outil du constructeur confirme un disque en fin de vie ; il est remplacé avant la panne complète, et les données, stockées sur <code>SRV-FIC01</code>, ne sont pas menacées. Les outils de performances ne disent pas toujours quoi réparer, mais ils disent où regarder.</p></div>

<h2>5. msconfig : la configuration du système</h2>
<p>L'utilitaire <strong>Configuration du système</strong> (<code>msconfig</code>) sert à isoler une cause au démarrage. Ses onglets principaux :</p>
<ul>
  <li><strong>Général</strong> : démarrage normal, démarrage en mode diagnostic (pilotes et services de base seulement) ou démarrage sélectif ;</li>
  <li><strong>Démarrer</strong> : options de démarrage du système, dont le <strong>démarrage sécurisé</strong> (« minimal » ou « réseau »), c'est-à-dire le mode sans échec (m02-c05) ; attention, l'option reste active à chaque redémarrage tant qu'on ne la décoche pas ;</li>
  <li><strong>Services</strong> : la case <strong>Masquer tous les services Microsoft</strong> ne laisse apparaître que les services des éditeurs tiers, que l'on peut désactiver tous puis réactiver par moitiés pour trouver le coupable ;</li>
  <li><strong>Démarrage</strong> : renvoie désormais au Gestionnaire des tâches, page Applications de démarrage ;</li>
  <li><strong>Outils</strong> : raccourcis vers d'autres consoles.</li>
</ul>
<p>Cette méthode par moitiés, appelée <strong>démarrage minimal</strong> (<em>clean boot</em>), est une application directe de la recherche dichotomique enseignée en m15-c01 : avec vingt services tiers, cinq redémarrages au plus suffisent à trouver celui qui pose problème. N'oubliez pas de revenir au démarrage normal à la fin.</p>

<h2>6. Paramètres ou Panneau de configuration ?</h2>
<p>Windows 11 possède deux interfaces de réglage. L'application <strong>Paramètres</strong> (<kbd>Windows</kbd> + <kbd>I</kbd>) est l'interface moderne, vers laquelle Microsoft migre progressivement toutes les fonctions. Le <strong>Panneau de configuration</strong> (<code>control</code>) subsiste pour les réglages qui n'ont pas encore été migrés ou dont la version moderne est incomplète. Pour le technicien, les deux sont nécessaires, et les raccourcis <code>.cpl</code> permettent d'atteindre directement les pages classiques :</p>
<table>
  <thead><tr><th>Commande</th><th>Ouvre</th></tr></thead>
  <tbody>
    <tr><td><code>ncpa.cpl</code></td><td>Connexions réseau : cartes, propriétés IPv4 (m06-c01)</td></tr>
    <tr><td><code>sysdm.cpl</code></td><td>Propriétés système : nom, domaine, paramètres avancés, protection du système, Bureau à distance</td></tr>
    <tr><td><code>appwiz.cpl</code></td><td>Programmes et fonctionnalités, fonctionnalités Windows</td></tr>
    <tr><td><code>firewall.cpl</code></td><td>Pare-feu Windows Defender (vue simplifiée)</td></tr>
    <tr><td><code>mmsys.cpl</code></td><td>Périphériques audio</td></tr>
    <tr><td><code>control printers</code></td><td>Périphériques et imprimantes</td></tr>
  </tbody>
</table>
<p>Microsoft déplace régulièrement des réglages d'une interface à l'autre au fil des versions : quand une procédure documentée ne correspond plus à l'écran, cherchez le réglage dans la zone de recherche des Paramètres avant de conclure qu'il a disparu. Notez enfin que les outils historiques disparaissent aussi : l'utilitaire en ligne de commande <code>wmic</code> est déprécié et n'est plus installé par défaut sur les versions récentes de Windows 11 ; on utilise à sa place les cmdlets CIM de PowerShell, comme <code>Get-CimInstance</code>.</p>

<h2>7. Les outils d'administration de serveur (RSAT)</h2>
<p>Un technicien n'ouvre pas de session sur un contrôleur de domaine pour créer un compte : il administre les serveurs <strong>depuis son poste</strong>, avec les <strong>outils d'administration de serveur distant</strong> (RSAT, <em>Remote Server Administration Tools</em>). Sur Windows 11 Pro, Entreprise ou Éducation, ils sont proposés comme <strong>fonctionnalités à la demande</strong> : Paramètres, Système, Fonctionnalités facultatives, « Afficher les fonctionnalités », puis rechercher « RSAT ». Chaque outil s'installe séparément : Utilisateurs et ordinateurs Active Directory, Gestion des stratégies de groupe, Gestionnaire DNS, Console DHCP, Gestionnaire de serveur.</p>
<pre><code class="lang-powershell"># Lister les outils RSAT et leur état (console élevée)
Get-WindowsCapability -Online -Name 'Rsat*' | Select-Object Name, State

# Installer les outils Active Directory et la console de gestion des stratégies de groupe
Add-WindowsCapability -Online -Name 'Rsat.ActiveDirectory.DS-LDS.Tools~~~~0.0.1.0'
Add-WindowsCapability -Online -Name 'Rsat.GroupPolicy.Management.Tools~~~~0.0.1.0'</code></pre>
<p>L'installation télécharge les composants depuis Windows Update. Sur un poste dont les mises à jour sont dirigées vers un serveur interne (m02-c04), elle peut échouer faute d'accès à la source : il faut alors autoriser le téléchargement des fonctionnalités à la demande depuis Windows Update par stratégie de groupe, ou fournir une source locale. Chez Transports Durand, les RSAT sont installés uniquement sur les postes des techniciens, qui s'en servent avec leur compte <code>adm.dupont</code> : la console « Utilisateurs et ordinateurs Active Directory » lancée avec un compte standard s'ouvre, mais ne permet aucune modification. Une alternative web, <strong>Windows Admin Center</strong>, permet aussi d'administrer serveurs et postes depuis un navigateur ; elle est présentée avec Windows Server en m10-c01.</p>

<h2>Conclusion</h2>
<p>Les outils de ce chapitre forment une trousse que vous ouvrirez chaque jour : <code>compmgmt.msc</code> et <code>services.msc</code> pour l'état du système, <code>eventvwr.msc</code> pour son histoire, le Gestionnaire des tâches, <code>resmon</code> et <code>perfmon</code> pour son activité, <code>msconfig</code> pour isoler une cause au démarrage, et les RSAT pour administrer les serveurs à distance. Retenez surtout la démarche : partir du symptôme et de son heure, observer avant d'agir, et ne jamais se contenter de redémarrer ce qui tombe. Le chapitre suivant (m02-c04) traite du registre, des mises à jour et de la maintenance préventive des postes.</p>
`,
  resume: [
    "Les outils d'administration sont des composants enfichables de la console MMC ; on les ouvre par leur nom (compmgmt.msc, services.msc, eventvwr.msc, devmgmt.msc, diskmgmt.msc).",
    "Une console MMC personnalisée peut regrouper des composants pointant vers plusieurs ordinateurs et s'enregistrer en .msc.",
    "Un service a un nom court et un nom complet, un type de démarrage (automatique, différé, manuel, déclenché, désactivé), un compte d'exécution, des dépendances et des options de récupération.",
    "Avec sc.exe, la syntaxe documentée place un espace après le signe égal (start= auto) ; sous PowerShell, sc seul est un alias de Set-Content.",
    "Set-Service de Windows PowerShell 5.1 ne connaît pas le démarrage différé ; PowerShell 7 ajoute AutomaticDelayedStart.",
    "L'Observateur d'événements classe les événements par journal, source, ID et niveau ; on part de l'heure du problème et on filtre.",
    "ID utiles : 41 et 6008 (arrêt inattendu), 1001 BugCheck (écran d'arrêt), 7031 ou 7034 (service arrêté de façon inattendue, avec ou sans action de récupération), 1000 (plantage d'application), 4624 et 4625 (ouverture de session).",
    "Get-WinEvent -FilterHashtable filtre à la source ; Get-EventLog n'existe plus dans PowerShell 7.",
    "Gestionnaire des tâches pour l'instant présent, Moniteur de ressources pour le détail par processus (handles, disque), Analyseur de performances pour la durée.",
    "Les noms des compteurs de performances sont traduits selon la langue du système.",
    "msconfig permet un démarrage sélectif et la recherche par moitiés d'un service tiers fautif ; penser à revenir au démarrage normal.",
    "Les RSAT s'installent comme fonctionnalités à la demande sur Windows 11 Pro, Entreprise ou Éducation."
  ],
  glossaire: [
    { terme: "MMC", definition: "Microsoft Management Console : cadre commun qui héberge les composants logiciels enfichables d'administration." },
    { terme: "Composant logiciel enfichable", definition: "Module d'administration (snap-in) chargé dans une console MMC, par exemple Services ou Gestion des disques." },
    { terme: "Service", definition: "Programme exécuté en arrière-plan, sans fenêtre, géré par le gestionnaire de contrôle des services de Windows." },
    { terme: "Type de démarrage", definition: "Réglage qui détermine si un service démarre automatiquement, de façon différée, à la demande, sur déclencheur ou jamais." },
    { terme: "LocalSystem", definition: "Compte d'exécution de service disposant de tous les droits sur le poste ; il se présente sur le réseau avec le compte d'ordinateur." },
    { terme: "gMSA", definition: "Compte de service administré de groupe : compte de domaine dont le mot de passe est géré automatiquement par Active Directory." },
    { terme: "Journal d'événements", definition: "Fichier .evtx dans lequel Windows et les applications consignent leur activité (Application, Sécurité, Système)." },
    { terme: "ID d'événement", definition: "Numéro qui identifie un type d'événement pour une source donnée." },
    { terme: "Vue personnalisée", definition: "Filtre enregistré dans l'Observateur d'événements, éventuellement appliqué à plusieurs journaux." },
    { terme: "Compteur de performances", definition: "Mesure numérique de l'activité d'un composant (processeur, mémoire, disque, réseau) lue par l'Analyseur de performances ou Get-Counter." },
    { terme: "Ensemble de collecteurs de données", definition: "Enregistrement planifié de compteurs de performances sur une durée donnée." },
    { terme: "Moniteur de fiabilité", definition: "Vue chronologique des plantages, échecs de mise à jour et arrêts inattendus d'un poste (perfmon /rel)." },
    { terme: "Démarrage minimal", definition: "Démarrage avec les seuls services Microsoft, utilisé pour isoler un logiciel tiers fautif (clean boot)." },
    { terme: "RSAT", definition: "Remote Server Administration Tools : consoles d'administration des serveurs installées sur un poste client." },
    { terme: "Fonctionnalité à la demande", definition: "Composant facultatif de Windows téléchargé et installé uniquement lorsqu'il est demandé." }
  ],
  videos: [
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels en français sur l'Observateur d'événements, Get-WinEvent, les services Windows et l'installation des RSAT." },
    { type: "recherche", titre: "observateur d'événements Windows filtrer vue personnalisée", detail: "Apprendre à filtrer par ID et à créer des vues personnalisées." },
    { type: "recherche", titre: "moniteur de ressources Windows handles associés fichier verrouillé", detail: "Retrouver le processus qui verrouille un fichier." },
    { type: "recherche", titre: "analyseur de performances perfmon collecteur de données tutoriel", detail: "Créer un ensemble de collecteurs et lire un rapport de performances." },
    { type: "recherche", titre: "installer RSAT Windows 11", detail: "L'installation des outils d'administration à distance comme fonctionnalités facultatives." }
  ]
});

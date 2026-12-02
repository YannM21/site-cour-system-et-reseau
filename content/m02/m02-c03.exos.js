COURSE.registerExos({
  id: "m02-c03",
  exercices: [
    {
      titre: "Ouvrir le bon outil du premier coup",
      niveau: 1,
      enonce: `
<p>Pour chacun des besoins suivants, donnez la commande à taper dans la boîte Exécuter (<kbd>Windows</kbd> + <kbd>R</kbd>) pour ouvrir directement l'outil adapté.</p>
<ol>
  <li>Voir quels utilisateurs distants ont des fichiers ouverts sur le poste, et fermer un fichier resté verrouillé.</li>
  <li>Modifier le type de démarrage du spouleur d'impression.</li>
  <li>Retrouver les arrêts inattendus de la semaine.</li>
  <li>Attribuer une lettre de lecteur à un disque ajouté.</li>
  <li>Voir un périphérique signalé par un point d'exclamation jaune.</li>
  <li>Changer l'adresse IPv4 d'une carte réseau dans l'interface classique.</li>
  <li>Retrouver quel processus empêche la suppression d'un fichier.</li>
  <li>Voir d'un coup d'œil, jour par jour, les plantages d'applications et échecs de mise à jour du mois.</li>
  <li>Démarrer le poste avec les seuls services Microsoft.</li>
  <li>Activer la protection du système ou consulter le nom et le domaine du poste.</li>
</ol>`,
      correction: `
<table>
  <thead><tr><th>N°</th><th>Commande</th><th>Outil</th></tr></thead>
  <tbody>
    <tr><td>1</td><td><code>compmgmt.msc</code></td><td>Gestion de l'ordinateur, console Dossiers partagés : sessions et fichiers ouverts</td></tr>
    <tr><td>2</td><td><code>services.msc</code></td><td>Services</td></tr>
    <tr><td>3</td><td><code>eventvwr.msc</code></td><td>Observateur d'événements, journal Système filtré sur 41 et 6008</td></tr>
    <tr><td>4</td><td><code>diskmgmt.msc</code></td><td>Gestion des disques</td></tr>
    <tr><td>5</td><td><code>devmgmt.msc</code></td><td>Gestionnaire de périphériques</td></tr>
    <tr><td>6</td><td><code>ncpa.cpl</code></td><td>Connexions réseau</td></tr>
    <tr><td>7</td><td><code>resmon</code></td><td>Moniteur de ressources, onglet Processeur, zone Handles associés</td></tr>
    <tr><td>8</td><td><code>perfmon /rel</code></td><td>Moniteur de fiabilité</td></tr>
    <tr><td>9</td><td><code>msconfig</code></td><td>Configuration du système, onglet Services, « Masquer tous les services Microsoft »</td></tr>
    <tr><td>10</td><td><code>sysdm.cpl</code></td><td>Propriétés système</td></tr>
  </tbody>
</table>
<p>Le point 1 est un piège classique : la console Dossiers partagés n'a pas de raccourci <code>.msc</code> enseigné dans le cours, mais elle est intégrée à la Gestion de l'ordinateur, qui regroupe la plupart des consoles. Pour le point 9, la page Démarrage de <code>msconfig</code> renvoie désormais au Gestionnaire des tâches ; ce sont bien les <strong>services</strong> que l'on filtre dans <code>msconfig</code>.</p>
<p><strong>Erreurs fréquentes</strong> : chercher chaque outil dans les menus au lieu de le lancer par son nom ; confondre <code>services.msc</code> et la page Services du Gestionnaire des tâches, qui ne permet pas de changer le type de démarrage ; ouvrir le Gestionnaire des tâches pour un fichier verrouillé, alors que seul le Moniteur de ressources recherche les handles.</p>`
    },
    {
      titre: "Lire la configuration d'un service",
      niveau: 1,
      enonce: `
<p>Sur le serveur <code>SRV-FIC01</code>, vous examinez le spouleur d'impression :</p>
<pre class="terminal">C:&#92;&gt; sc.exe qc Spooler
[SC] QueryServiceConfig réussite(s)

SERVICE_NAME: Spooler
        TYPE               : 110  WIN32_OWN_PROCESS (interactive)
        START_TYPE         : 2   AUTO_START
        ERROR_CONTROL      : 1   NORMAL
        BINARY_PATH_NAME   : C:&#92;Windows&#92;System32&#92;spoolsv.exe
        LOAD_ORDER_GROUP   : SpoolerGroup
        TAG                : 0
        DISPLAY_NAME       : Spouleur d'impression
        DEPENDENCIES       : RPCSS
                           : http
        SERVICE_START_NAME : LocalSystem</pre>
<ol>
  <li>Quel est le nom court du service, son nom complet, son type de démarrage et son compte d'exécution ?</li>
  <li>Quels services doivent fonctionner pour que le spouleur démarre ? Quelle cmdlet donne la même information ?</li>
  <li>Que se passerait-il si un collègue désactivait l'un de ces services ?</li>
  <li>Quels droits le compte d'exécution donne-t-il au spouleur, localement et sur le réseau ? Pourquoi est-ce un point de vigilance ?</li>
  <li>Écrivez la commande PowerShell qui affiche, pour ce service, l'état, le mode de démarrage, le compte d'exécution et le chemin du programme, de façon compatible avec Windows PowerShell 5.1.</li>
</ol>`,
      correction: `
<ol>
  <li>Nom court <code>Spooler</code> (celui qu'utilisent les commandes), nom complet « Spouleur d'impression » (localisé, affiché par la console), démarrage <strong>automatique</strong> (<code>AUTO_START</code>), compte <strong>LocalSystem</strong> (Système local).</li>
  <li>Les dépendances <code>RPCSS</code> (Appel de procédure distante) et <code>http</code>. Équivalent PowerShell : <code>Get-Service -Name Spooler -RequiredServices</code> ; et <code>-DependentServices</code> pour les services qui, à l'inverse, dépendent du spouleur.</li>
  <li>Un service ne démarre pas si l'un des services requis est <strong>désactivé</strong> : le spouleur ne démarrerait plus et l'impression tomberait. De même, arrêter un service arrête ceux qui en dépendent.</li>
  <li><strong>Système local</strong> a <strong>tous les droits sur le poste</strong> et se présente sur le réseau avec l'identité du <strong>compte d'ordinateur</strong>. Un défaut du spouleur ou d'un pilote d'imprimante qu'il charge s'exécute donc avec le niveau de privilège le plus élevé : c'est pourquoi on n'installe que des pilotes d'imprimantes fiables, et pourquoi désactiver le spouleur sur un serveur qui n'imprime pas est une mesure classique de réduction de la surface d'attaque (le durcissement des systèmes est l'objet de m13-c02).</li>
  <li>
<pre><code class="lang-powershell">Get-CimInstance Win32_Service -Filter "Name='Spooler'" |
    Select-Object Name, State, StartMode, StartName, PathName</code></pre>
  Sous Windows PowerShell 5.1, <code>Get-Service</code> n'expose ni le compte ni le chemin ; <code>Win32_Service</code> les donne quelle que soit la version. Sous PowerShell 7, <code>Get-Service</code> ajoute les propriétés <code>UserName</code> et <code>BinaryPathName</code>.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : utiliser le nom complet dans une commande (<code>Get-Service -Name "Spouleur d'impression"</code> échoue : il faut <code>-DisplayName</code> ou le nom court) ; croire qu'un compte de service « Système local » est sans risque parce qu'il ne correspond à aucun utilisateur.</p>`
    },
    {
      titre: "Comprendre pourquoi les commandes d'un collègue ne font rien",
      niveau: 2,
      enonce: `
<p>Un technicien travaille dans une console Windows PowerShell 5.1 élevée sur <code>PC-SIE-012</code>, un Windows en français. Voici son historique, avec ses intentions en commentaire :</p>
<pre class="terminal">PS C:&#92;Outils&gt; # 1. Afficher l'état du spouleur
PS C:&#92;Outils&gt; sc query Spooler
PS C:&#92;Outils&gt;
PS C:&#92;Outils&gt; # 2. Passer le spouleur en démarrage automatique différé
PS C:&#92;Outils&gt; Set-Service -Name Spooler -StartupType AutomaticDelayedStart
Set-Service : Impossible de lier le paramètre « StartupType ». Impossible de convertir la valeur « AutomaticDelayedStart » en type « System.ServiceProcess.ServiceStartMode ». (...) Spécifiez l'un des noms d'énumérateur suivants et réessayez :
Boot, System, Automatic, Manual, Disabled
PS C:&#92;Outils&gt; # 3. Mesurer le processeur pendant 10 secondes
PS C:&#92;Outils&gt; Get-Counter -Counter '&#92;Processor(_Total)&#92;% Processor Time' -SampleInterval 2 -MaxSamples 5
Get-Counter : L’objet spécifié n’a pas été trouvé sur l’ordinateur.
PS C:&#92;Outils&gt; # 4. Les arrêts inattendus d'hier
PS C:&#92;Outils&gt; Get-WinEvent -FilterHashtable @{ LogName = 'System'; Id = 41; StartTime = (Get-Date).AddDays(-1) }
Get-WinEvent : Aucun événement correspondant aux critères de sélection spécifiés n'a été trouvé.
PS C:&#92;Outils&gt; Get-ChildItem C:&#92;Outils | Select-Object Name, Length

Name  Length
----  ------
query      9</pre>
<p>Expliquez chaque résultat, donnez la commande correcte et précisez, pour la commande 4, s'il s'agit d'une panne.</p>`,
      correction: `
<ol>
  <li><strong><code>sc</code> est un alias de <code>Set-Content</code></strong> dans Windows PowerShell 5.1. La commande a donc écrit le texte <code>Spooler</code> dans un nouveau fichier nommé <code>query</code>, dans le dossier courant : c'est le fichier de 9 octets qui apparaît à la fin. Rien ne s'affiche, car <code>Set-Content</code> ne renvoie rien. Correction : <code>sc.exe query Spooler</code>, ou <code>Get-Service -Name Spooler</code>. Supprimer le fichier <code>C:&#92;Outils&#92;query</code> créé par erreur.</li>
  <li><strong>Démarrage différé</strong> : sous Windows PowerShell 5.1, <code>-StartupType</code> n'accepte que Boot, System, Automatic, Manual et Disabled ; <code>AutomaticDelayedStart</code> n'existe qu'à partir de PowerShell 7, comme le rappelle le message d'erreur qui liste les valeurs acceptées. Sous 5.1, on passe par <code>sc.exe</code>, dont la syntaxe documentée impose <strong>un espace après le signe égal</strong> :
<pre><code class="lang-cmd">sc.exe config Spooler start= delayed-auto</code></pre>
  Sous PowerShell 7 : <code>Set-Service -Name Spooler -StartupType AutomaticDelayedStart</code>.</li>
  <li><strong>Noms de compteurs traduits</strong> : sur un Windows en français, les compteurs portent des noms français ; le chemin anglais échoue avec « L'objet spécifié n'a pas été trouvé sur l'ordinateur ». Correction :
<pre><code class="lang-powershell">Get-Counter -Counter '&#92;Processeur(_Total)&#92;% temps processeur' -SampleInterval 2 -MaxSamples 5
(Get-Counter -ListSet 'Processeur').Paths   # pour retrouver les noms exacts</code></pre></li>
  <li><strong>Pas une panne</strong> : quand aucun événement ne correspond au filtre, <code>Get-WinEvent</code> produit une erreur « Aucun événement… trouvé » au lieu d'un résultat vide. Ici, cela signifie simplement qu'il n'y a eu aucun arrêt inattendu (ID 41) depuis 24 heures. Dans un script, on ajoute <code>-ErrorAction SilentlyContinue</code> si l'absence de résultat est normale.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : taper <code>sc</code> au lieu de <code>sc.exe</code> dans PowerShell ; copier un exemple trouvé en anglais pour <code>Get-Counter</code> ; interpréter l'erreur de <code>Get-WinEvent</code> comme un journal vide ou corrompu.</p>`
    },
    {
      titre: "Interpréter la chronologie des événements d'un poste",
      niveau: 2,
      enonce: `
<p>Le poste <code>PC-GRE-004</code> de l'Exploitation, à l'agence de Grenoble, fait l'objet de trois plaintes cette semaine. Vous relevez les événements suivants dans l'Observateur d'événements (exemple représentatif) :</p>
<table>
  <thead><tr><th>Date et heure</th><th>Journal</th><th>Source</th><th>ID</th><th>Niveau</th><th>Extrait du message</th></tr></thead>
  <tbody>
    <tr><td>16/11/2026 08:02:11</td><td>Sécurité</td><td>Microsoft Windows security auditing.</td><td>4625</td><td>Échec de l'audit</td><td>Échec d'ouverture de session d'un compte, compte : s.bernard (répété 6 fois entre 08:02 et 08:04)</td></tr>
    <tr><td>16/11/2026 08:05:40</td><td>Sécurité</td><td>Microsoft Windows security auditing.</td><td>4624</td><td>Succès de l'audit</td><td>L'ouverture de session d'un compte s'est correctement déroulée, compte : s.bernard</td></tr>
    <tr><td>17/11/2026 10:31:05</td><td>Application</td><td>Application Error</td><td>1000</td><td>Erreur</td><td>Nom de l'application défaillante : spoolsv.exe, nom du module défaillant : ScanPrintDrv64.dll</td></tr>
    <tr><td>17/11/2026 10:31:06</td><td>Système</td><td>Service Control Manager</td><td>7031</td><td>Erreur</td><td>Le service Spouleur d'impression s'est terminé de façon inattendue. Ceci s'est produit 1 fois. L'action corrective suivante va être effectuée dans 5000 millisecondes : Redémarrer le service.</td></tr>
    <tr><td>18/11/2026 12:30:02</td><td>Système</td><td>User32</td><td>1074</td><td>Information</td><td>Le processus C:&#92;Windows&#92;system32&#92;svchost.exe a lancé le redémarrage de l'ordinateur pour le compte AUTORITE NT&#92;Système (mise à jour du système d'exploitation)</td></tr>
    <tr><td>18/11/2026 12:31:15</td><td>Système</td><td>EventLog</td><td>6006</td><td>Information</td><td>Le service Journal des événements a été arrêté</td></tr>
    <tr><td>19/11/2026 14:12:40</td><td>Système</td><td>Kernel-Power</td><td>41</td><td>Critique</td><td>Le système a redémarré sans s'arrêter correctement au préalable</td></tr>
    <tr><td>19/11/2026 14:12:42</td><td>Système</td><td>EventLog</td><td>6008</td><td>Erreur</td><td>L'arrêt système précédent à 14:07:58 le 19/11/2026 n'était pas prévu</td></tr>
    <tr><td>20/11/2026 18:47:33</td><td>Sécurité</td><td>Eventlog</td><td>1102</td><td>Information</td><td>Le journal d'audit a été effacé, compte : adm.dupont</td></tr>
  </tbody>
</table>
<ol>
  <li>Interprétez chaque groupe d'événements (16, 17, 18, 19 et 20 novembre).</li>
  <li>Le 19 novembre, l'utilisatrice dit avoir « juste vu l'écran s'éteindre ». Quelles hypothèses faites-vous, et quel événement chercheriez-vous pour écarter l'une d'elles ?</li>
  <li>Quel événement doit être signalé immédiatement au responsable, et pourquoi ?</li>
  <li>Quelles actions proposez-vous pour l'événement du 17 novembre ?</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li><strong>16/11</strong> : six échecs d'ouverture de session (4625) suivis d'une réussite (4624) pour <code>s.bernard</code> : vraisemblablement un mot de passe mal saisi (touche majuscule verrouillée, mot de passe changé récemment). Sans suite, ce n'est pas un incident ; des 4625 répétés sur de nombreux comptes seraient en revanche suspects.</li>
      <li><strong>17/11</strong> : le spouleur (<code>spoolsv.exe</code>) a planté (1000, module fautif <code>ScanPrintDrv64.dll</code>), puis le gestionnaire de services a constaté son arrêt inattendu et lancé le redémarrage prévu (7031). La DLL désignée appartient à un pilote d'imprimante : c'est le schéma du cas réel du cours.</li>
      <li><strong>18/11</strong> : redémarrage <strong>demandé</strong> (1074) par le système pour une mise à jour, suivi de l'arrêt normal du journal (6006). Rien d'anormal.</li>
      <li><strong>19/11</strong> : redémarrage <strong>sans arrêt propre</strong> (41) et arrêt précédent inattendu (6008), à 14 h 07.</li>
      <li><strong>20/11</strong> : <strong>journal de sécurité effacé</strong> (1102) par <code>adm.dupont</code>.</li>
    </ul>
  </li>
  <li>Un événement 41 signale un redémarrage sans arrêt propre : coupure de courant ou débranchement, plantage, bouton d'alimentation maintenu. On cherche un événement <strong>1001 de la source BugCheck</strong> juste après le redémarrage : s'il existe, c'était un <strong>écran d'arrêt</strong> (avec le code d'arrêt, analysé en m02-c05) ; s'il n'y en a pas, on penche pour une coupure d'alimentation ou un arrêt forcé (questionner l'utilisatrice sur le bouton, la multiprise, l'onduleur). Le Moniteur de fiabilité (<code>perfmon /rel</code>) place cet arrêt sur la frise des jours.</li>
  <li>L'<strong>événement 1102</strong> : effacer le journal de sécurité fait disparaître des traces. Même si l'auteur est un administrateur légitime, l'action doit être justifiée ; c'est aussi un geste typique d'un attaquant qui a obtenu un compte d'administration. On le signale immédiatement, on vérifie avec <code>adm.dupont</code> s'il est bien l'auteur, et l'on conserve les éléments disponibles.</li>
  <li>Ne pas se contenter de redémarrer le spouleur : il retomberait au premier travail d'impression. Identifier l'imprimante qui utilise ce pilote, arrêter le spouleur, vider <code>C:&#92;Windows&#92;System32&#92;spool&#92;PRINTERS</code>, supprimer l'imprimante et son pilote fautif, redémarrer le service, puis installer le pilote certifié du constructeur. L'onglet Récupération du service, qui redémarre déjà le spouleur par défaut (d'où l'événement 7031), n'est qu'un filet de sécurité, pas une solution.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : considérer chaque erreur rouge comme un problème ; confondre 1074 (arrêt demandé, avec son auteur) et 41 (arrêt subi) ; ignorer un 1102 parce que l'auteur est un compte de l'équipe.</p>`
    },
    {
      titre: "Écrire des filtres Get-WinEvent",
      niveau: 2,
      enonce: `
<p>Écrivez les commandes PowerShell qui répondent aux demandes suivantes, en filtrant <strong>à la source</strong>. Indiquez celles qui exigent une console élevée.</p>
<ol>
  <li>Les 20 derniers événements d'arrêt inattendu ou d'écran d'arrêt du journal Système (41, 6008, 1001), avec la date, l'ID, la source et le niveau.</li>
  <li>Les événements critiques et les erreurs du journal Système des dernières 24 heures.</li>
  <li>Les 10 derniers échecs d'ouverture de session.</li>
  <li>Les arrêts inattendus de services (7031 et 7034) des sept derniers jours, triés du plus ancien au plus récent.</li>
  <li>Tous les événements du journal Système enregistrés aujourd'hui entre 14 h 05 et 14 h 15, l'utilisateur ayant signalé une fermeture de son application « vers 14 h 10 ». Indication : la table de filtrage accepte une clé <code>EndTime</code>, symétrique de <code>StartTime</code>.</li>
</ol>
<p>Expliquez enfin pourquoi <code>Get-WinEvent -LogName System | Where-Object Id -eq 41</code> est une mauvaise pratique, et pourquoi on n'utilise plus <code>Get-EventLog</code>.</p>`,
      correction: `
<pre><code class="lang-powershell"># 1. Arrêts inattendus et écrans d'arrêt
Get-WinEvent -FilterHashtable @{ LogName = 'System'; Id = 41, 6008, 1001 } -MaxEvents 20 |
    Select-Object TimeCreated, Id, ProviderName, LevelDisplayName

# 2. Critiques (niveau 1) et erreurs (niveau 2) des dernières 24 heures
Get-WinEvent -FilterHashtable @{ LogName = 'System'; Level = 1, 2; StartTime = (Get-Date).AddDays(-1) }

# 3. Échecs d'ouverture de session : journal Sécurité, console élevée obligatoire
Get-WinEvent -FilterHashtable @{ LogName = 'Security'; Id = 4625 } -MaxEvents 10

# 4. Services arrêtés de façon inattendue, du plus ancien au plus récent
Get-WinEvent -FilterHashtable @{ LogName = 'System'; Id = 7031, 7034; StartTime = (Get-Date).AddDays(-7) } -ErrorAction SilentlyContinue |
    Sort-Object TimeCreated |
    Select-Object TimeCreated, Message

# 5. Fenêtre de dix minutes autour du symptôme, tous niveaux confondus
$debut = (Get-Date).Date.AddHours(14).AddMinutes(5)
Get-WinEvent -FilterHashtable @{ LogName = 'System'; StartTime = $debut; EndTime = $debut.AddMinutes(10) } |
    Select-Object TimeCreated, Id, ProviderName, LevelDisplayName</code></pre>
<ul>
  <li><strong>1</strong> : plusieurs ID se séparent par des virgules ; <code>-MaxEvents</code> limite le nombre, en partant des plus récents.</li>
  <li><strong>2</strong> : <code>Level = 1, 2</code> désigne Critique et Erreur.</li>
  <li><strong>3</strong> : seule commande qui exige une <strong>console élevée</strong>, car le journal Sécurité est réservé aux administrateurs. Les événements n'existent que si la stratégie d'audit les prévoit.</li>
  <li><strong>4</strong> : <code>Get-WinEvent</code> renvoie les plus récents d'abord, d'où le <code>Sort-Object</code> ; <code>-ErrorAction SilentlyContinue</code> évite l'erreur « Aucun événement… trouvé » quand aucun service n'est tombé, ce qui est le cas normal.</li>
  <li><strong>5</strong> : <code>(Get-Date).Date</code> donne aujourd'hui à minuit ; on part de l'heure du symptôme, sans filtrer sur le niveau, car l'événement utile est parfois un simple avertissement ou une information. Le journal Application mérite la même requête.</li>
</ul>
<p><strong>Mauvaise pratique</strong> : <code>Get-WinEvent -LogName System | Where-Object …</code> lit <strong>tout</strong> le journal (des dizaines de milliers d'événements), crée un objet par événement, puis filtre : c'est très lent. La table de filtrage est appliquée par le service de journalisation, à la source. Quant à <code>Get-EventLog</code>, elle existe encore dans Windows PowerShell 5.1 mais a disparu de PowerShell 7, et ne lit que les journaux Windows classiques, pas les journaux des applications et des services.</p>
<p><strong>Erreurs fréquentes</strong> : oublier que l'ID n'est unique que pour une source (1001 BugCheck et 1001 Windows Error Reporting n'ont rien à voir) ; filtrer sur le seul niveau Erreur et manquer l'avertissement qui précédait la panne.</p>`
    },
    {
      titre: "Enquêter sur un poste qui ralentit chaque matin et sur un fichier verrouillé",
      niveau: 3,
      enonce: `
<p><strong>Situation A.</strong> <code>s.bernard</code> ne peut pas supprimer le fichier <code>C:&#92;Users&#92;s.bernard&#92;Documents&#92;export-tournees.csv</code> : « L'action ne peut pas être réalisée car le fichier est ouvert dans un autre programme ». Toutes ses applications visibles sont fermées.</p>
<p><strong>Situation B.</strong> Le poste <code>PC-SIE-024</code> devient très lent chaque jour entre 10 h 45 et 11 h 30 ; le reste du temps, tout va bien. Vous avez créé un ensemble de collecteurs de données qui a enregistré une journée complète. Moyennes relevées par tranche horaire (poste de 8 Go de mémoire, disque dur mécanique) :</p>
<table>
  <thead><tr><th>Compteur</th><th>9 h - 10 h</th><th>10 h 45 - 11 h 30</th></tr></thead>
  <tbody>
    <tr><td><code>&#92;Processeur(_Total)&#92;% temps processeur</code></td><td>12 %</td><td>35 %</td></tr>
    <tr><td><code>&#92;Mémoire&#92;Mégaoctets disponibles</code></td><td>3 900</td><td>310</td></tr>
    <tr><td><code>&#92;Mémoire&#92;Pages/s</code></td><td>15</td><td>1 850</td></tr>
    <tr><td><code>&#92;Disque physique(_Total)&#92;Longueur moyenne de file d'attente du disque</code></td><td>0,3</td><td>7,5</td></tr>
  </tbody>
</table>
<ol>
  <li>Situation A : quel outil utilisez-vous et comment ? Que faites-vous du processus trouvé ?</li>
  <li>Situation B : interprétez chaque compteur au regard des seuils indicatifs du cours. Quelle est la ressource réellement saturée, et pourquoi le disque paraît-il aussi en cause ?</li>
  <li>Quel outil et quelle vue utilisez-vous demain à 10 h 50 pour identifier le responsable ? Donnez aussi la commande <code>Get-Counter</code> qui permet de suivre la mémoire disponible pendant dix minutes.</li>
  <li>Le lendemain, vous constatez qu'un service tiers d'un logiciel de synchronisation lance chaque jour à 10 h 45 une indexation. Le poste compte 16 services tiers. Décrivez comment confirmer la cause par un démarrage minimal, le nombre maximal de redémarrages nécessaires pour isoler un service fautif, et ce que vous ne devez pas oublier à la fin.</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Moniteur de ressources</strong> (<code>resmon</code>), onglet <strong>Processeur</strong>, zone <strong>Handles associés</strong> : on tape <code>export-tournees</code> dans le champ de recherche ; l'outil affiche le processus qui tient le fichier ouvert (souvent un processus d'arrière-plan : tableur resté ouvert sans fenêtre, outil de synchronisation, antivirus). Si c'est une application de l'utilisatrice, on la ferme proprement ; on n'utilise <strong>Fin de tâche</strong> qu'en dernier recours, jamais sur un processus système, et en sachant qu'une application tuée en cours d'écriture peut laisser un fichier corrompu.</li>
  <li>
    <ul>
      <li><strong>Mégaoctets disponibles</strong> : 310 Mo sur 8 Go, soit moins de 4 %, <strong>sous le seuil de 10 %</strong> de la mémoire installée : la mémoire est saturée.</li>
      <li><strong>Pages/s</strong> : passe de 15 à 1 850, valeur élevée et soutenue : le système <strong>pagine</strong>, c'est-à-dire qu'il échange en permanence des pages entre la mémoire et le disque, signe d'un manque de mémoire.</li>
      <li><strong>File d'attente du disque</strong> : 7,5, au-dessus de 2 par disque. Le disque est saturé, mais <strong>par conséquence</strong> : c'est la pagination qui le sollicite, d'autant plus qu'il s'agit d'un disque mécanique.</li>
      <li><strong>Processeur</strong> : 35 %, loin du seuil de 85 % : il n'est pas en cause.</li>
    </ul>
    La ressource réellement saturée est la <strong>mémoire</strong> ; le disque n'en est que la victime. Remplacer le disque ne réglerait pas le problème.</li>
  <li>Le <strong>Gestionnaire des tâches</strong>, page <strong>Processus</strong>, trié par la colonne Mémoire (clic sur l'en-tête), donne le responsable en quelques secondes ; le <strong>Moniteur de ressources</strong>, onglet Mémoire, détaille la répartition et les défauts de page par processus. Pour un suivi chiffré :
<pre><code class="lang-powershell">Get-Counter -Counter '&#92;Mémoire&#92;Mégaoctets disponibles' -SampleInterval 10 -MaxSamples 60</code></pre>
  (60 mesures espacées de 10 secondes, soit dix minutes, avec le nom français du compteur.)</li>
  <li><strong>Démarrage minimal</strong> avec <code>msconfig</code>, onglet Services, case <strong>Masquer tous les services Microsoft</strong> : on désactive les 16 services tiers et l'on redémarre. Si la lenteur de 10 h 45 disparaît, un service tiers est en cause. On réactive alors la moitié des services (8), on observe, puis on garde la moitié fautive et on recommence : 16, 8, 4, 2, 1. Avec 16 services, <strong>4 redémarrages au plus</strong> après le premier test suffisent à isoler le coupable (c'est la recherche dichotomique, formalisée en m15-c01). Ici, la cause supposée étant connue, on peut aussi désactiver directement ce seul service pour une journée de test. À la fin : <strong>revenir au démarrage normal</strong> dans l'onglet Général, ne pas laisser l'option de démarrage sécurisé de l'onglet Démarrer cochée, puis traiter la cause (replanifier l'indexation hors des heures de travail, ou ajouter de la mémoire si l'usage est légitime) et documenter le ticket.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : conclure à une panne de disque en voyant 100 % d'activité disque sans regarder la mémoire ; ouvrir <code>perfmon</code> en direct le matin alors que le problème survient à 11 h (d'où l'ensemble de collecteurs) ; oublier de revenir au démarrage normal et laisser le poste avec ses services tiers désactivés.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Quelle commande ouvre la console qui regroupe Planificateur de tâches, Observateur d'événements, Dossiers partagés, Utilisateurs et groupes locaux, Gestion des disques et Services ?", choix: ["mmc.exe", "compmgmt.msc", "control", "msconfig"], bonne: 1, explication: "compmgmt.msc ouvre la Gestion de l'ordinateur, qui regroupe ces composants. mmc seul ouvre une console vide à composer, control ouvre le Panneau de configuration et msconfig l'utilitaire de configuration du système." },
      { q: "Dans services.msc, un service est en type « Manuel » et à l'état « Arrêté ». Qu'en concluez-vous ?", choix: ["Rien d'anormal a priori : un service manuel est démarré à la demande", "Le service est en panne : il faut le redémarrer et vérifier le journal Système sans attendre", "Le service a été désactivé par un attaquant", "Il faut le passer en Automatique"], bonne: 0, explication: "Un service manuel démarre à la demande d'un utilisateur, d'un programme ou d'un autre service : arrêté, il est souvent dans son état normal. C'est un service Automatique arrêté qui mérite une enquête." },
      { q: "Un service est en type « Désactivé ». Que se passe-t-il quand un autre service a besoin de lui ?", choix: ["Il démarre quand même, car le gestionnaire de services passe outre le type Désactivé pour un service requis", "Il passe automatiquement en Manuel", "Il ne peut pas démarrer, et le service qui dépend de lui ne démarre pas non plus", "Windows le réactive au prochain redémarrage"], bonne: 2, explication: "Un service désactivé ne peut être démarré par personne, pas même par un autre service. Un service qui en dépend échoue donc au démarrage, ce qui explique bien des pannes après un « nettoyage » trop zélé des services." },
      { q: "Sous quelle identité un service configuré avec « Service réseau » se présente-t-il sur le réseau ?", choix: ["Anonyme", "Avec le compte de l'utilisateur connecté", "Avec le compte Administrateur intégré", "Avec l'identité du compte d'ordinateur"], bonne: 3, explication: "Service réseau a des droits réduits localement et utilise l'identité du compte d'ordinateur sur le réseau. Service local a des droits réduits et un accès anonyme sur le réseau ; Système local a tous les droits locaux et utilise aussi le compte d'ordinateur." },
      { q: "Quelle commande respecte la syntaxe documentée de sc.exe pour passer le spouleur en démarrage automatique ?", choix: ["sc.exe config Spooler start=auto", "sc.exe config Spooler start= auto", "sc.exe config Spooler -start auto", "sc.exe config Spooler /start:auto"], bonne: 1, explication: "La syntaxe documentée de sc.exe place un espace après le signe égal : start= auto. La forme collée start=auto ne respecte pas cette syntaxe, et les formes avec tiret ou barre oblique ne sont pas des options de sc.exe." },
      { q: "Dans Windows PowerShell 5.1, un technicien tape sc query Spooler : rien ne s'affiche, et un fichier nommé query apparaît dans le dossier courant. Pourquoi ?", choix: ["sc est un alias de Set-Content, qui a écrit Spooler dans un fichier nommé query", "sc.exe enregistre toujours son résultat dans un fichier du dossier courant au lieu de l'afficher", "Le service Spooler est arrêté", "La console n'est pas élevée"], bonne: 0, explication: "Dans Windows PowerShell 5.1, sc est l'alias de Set-Content : la commande a créé le fichier query contenant le texte Spooler. Il faut taper sc.exe. L'état du service et l'élévation n'y sont pour rien." },
      { q: "Sous Windows PowerShell 5.1, comment passer un service en démarrage automatique différé ?", choix: ["Set-Service -StartupType AutomaticDelayedStart", "Set-Service -StartupType Automatic -Delayed", "C'est impossible sous Windows", "sc.exe config <service> start= delayed-auto"], bonne: 3, explication: "Le paramètre -StartupType de Set-Service ne connaît pas le démarrage différé en 5.1 ; la valeur AutomaticDelayedStart n'existe que dans PowerShell 7. sc.exe config avec start= delayed-auto fonctionne sur toutes les versions. Le paramètre -Delayed n'existe pas." },
      { q: "Le journal Système contient un événement 41 de la source Kernel-Power. Que signifie-t-il ?", choix: ["Le système a redémarré sans arrêt propre au préalable", "Un utilisateur ou une mise à jour a demandé un redémarrage normal du poste", "Une mise à jour a été installée", "La batterie est faible"], bonne: 0, explication: "L'ID 41 Kernel-Power indique un redémarrage sans arrêt propre : coupure, plantage ou bouton maintenu. Un arrêt demandé laisse un événement 1074 (User32) qui précise le processus et le compte à l'origine." },
      { q: "Un collègue affirme que l'événement 1001 « indique toujours un écran bleu ». Qu'en pensez-vous ?", choix: ["Il a raison, l'ID 1001 est réservé aux écrans d'arrêt", "Il a tort : l'ID 1001 désigne toujours une mise à jour", "Il a tort : un ID n'est unique que pour une source ; 1001 BugCheck est un écran d'arrêt, 1001 Windows Error Reporting n'a rien à voir", "Les ID d'événements sont attribués au hasard"], bonne: 2, explication: "Un ID d'événement est propre à une source : il faut toujours raisonner sur le couple source et ID. 1001 de la source BugCheck signale un redémarrage après écran d'arrêt ; 1001 de Windows Error Reporting est un simple rapport d'erreur." },
      { q: "Get-WinEvent -FilterHashtable @{ LogName = 'System'; Id = 41 } renvoie « Aucun événement correspondant aux critères de sélection spécifiés n'a été trouvé ». Que concluez-vous ?", choix: ["Le journal Système est corrompu ou vidé, et il faut le réparer avant de relancer la moindre recherche", "Aucun événement 41 n'est présent dans le journal : ce n'est pas une panne de la commande", "La console doit être élevée", "Il faut utiliser Get-EventLog"], bonne: 1, explication: "Get-WinEvent produit cette erreur quand aucun événement ne correspond au filtre, au lieu de renvoyer un résultat vide. Le journal Système est lisible sans élévation, et Get-EventLog est une cmdlet ancienne absente de PowerShell 7." },
      { q: "Un utilisateur ne peut pas supprimer un fichier « ouvert dans un autre programme ». Quel outil indique directement quel processus le verrouille ?", choix: ["Le Moniteur de ressources, zone Handles associés de l'onglet Processeur", "L'Observateur d'événements, qui trace par défaut chaque ouverture de fichier dans le journal Sécurité", "Le Gestionnaire de périphériques", "msconfig"], bonne: 0, explication: "La recherche dans les Handles associés du Moniteur de ressources trouve le processus qui tient le fichier ouvert. L'Observateur d'événements ne trace pas les ouvertures de fichiers par défaut, et les deux autres outils n'ont pas de rapport avec les fichiers." },
      { q: "Sur un Windows en français, Get-Counter '\\Processor(_Total)\\% Processor Time' échoue. Que faites-vous ?", choix: ["Installer le pack de langue anglais", "Lancer la console en administrateur", "Redémarrer le service de performances", "Utiliser le nom français '\\Processeur(_Total)\\% temps processeur', retrouvé au besoin avec Get-Counter -ListSet"], bonne: 3, explication: "Les noms des compteurs sont traduits selon la langue du système. Get-Counter -ListSet affiche les noms exacts disponibles. Changer de langue, élever la console ou redémarrer un service ne corrige pas un nom de compteur erroné." },
      { q: "Pour comprendre pourquoi un poste ralentit chaque jour vers 11 heures, quel outil est le plus adapté ?", choix: ["Le Gestionnaire des tâches ouvert à 9 heures et laissé affiché à l'écran jusqu'au ralentissement de 11 heures", "Un ensemble de collecteurs de données de l'Analyseur de performances, enregistré sur la journée", "msconfig en mode diagnostic", "La Gestion des disques"], bonne: 1, explication: "L'Analyseur de performances observe des tendances dans la durée, et un ensemble de collecteurs enregistre les compteurs pendant des heures. Le Gestionnaire des tâches ne montre que l'instant présent ; msconfig sert à isoler une cause au démarrage." },
      { q: "Après avoir coché « Démarrage sécurisé » dans l'onglet Démarrer de msconfig pour un diagnostic, qu'arrive-t-il aux redémarrages suivants ?", choix: ["Le poste redémarre en mode sans échec à chaque fois, tant que l'option n'est pas décochée", "L'option s'annule d'elle-même après le premier redémarrage en mode sans échec, comme la touche 4 de WinRE", "Le poste ne démarre plus", "Seul le prochain démarrage est concerné"], bonne: 0, explication: "L'option de démarrage sécurisé de msconfig reste active à chaque redémarrage tant qu'on ne la décoche pas : il faut revenir au démarrage normal à la fin du diagnostic." },
      { q: "L'installation des outils RSAT échoue sur un poste dont les mises à jour sont dirigées vers un serveur interne. Quelle est la cause probable ?", choix: ["Les RSAT ne s'installent que sur Windows Server", "Le poste est en édition Pro, qui ne les accepte pas", "Le poste ne peut pas télécharger les fonctionnalités à la demande depuis Windows Update ; il faut l'autoriser par stratégie ou fournir une source locale", "Il faut d'abord désinstaller PowerShell 7"], bonne: 2, explication: "Les RSAT sont des fonctionnalités à la demande téléchargées depuis Windows Update. Un poste dirigé vers un serveur interne n'y a pas accès sans la stratégie adéquate ou une source locale. Les RSAT s'installent bien sur Windows 11 Pro, Entreprise ou Éducation." }
    ]
  },
  tp: {
    titre: "Consoles, services, journaux et performances d'un poste Windows 11",
    duree: "2 h 30",
    objectif: "Composer une console MMC, analyser et configurer un service, provoquer et retrouver des événements caractéristiques, identifier un processus qui verrouille un fichier, mesurer les performances dans la durée, pratiquer un démarrage sélectif et installer des outils RSAT.",
    materiel: [
      "La VM Windows 11 Entreprise d'évaluation PC-SIE-012 (4 Go de RAM), avec un instantané pris avant le TP",
      "Un accès Internet par le réseau NAT de l'hyperviseur, pour l'installation des RSAT",
      "Le compte local admin.local membre des Administrateurs"
    ],
    etapes: [
      { titre: "Composer une console MMC de support", html: `
<p>Prenez l'instantané <code>04-avant-tp-c03</code>. Lancez <code>mmc</code> (Windows + R), puis Fichier, <strong>Ajouter/Supprimer un composant logiciel enfichable</strong>. Ajoutez l'Observateur d'événements, les Services et la Gestion des disques, en choisissant « l'ordinateur local » pour chacun. Enregistrez la console sous <code>C:&#92;Outils&#92;Support.msc</code> (créez le dossier au besoin).</p>
<p>Dans Fichier, Options, passez la console en <strong>mode utilisateur - accès total</strong>, enregistrez, fermez et rouvrez-la : vous ne pouvez plus ajouter de composant. Notez la différence entre mode auteur et mode utilisateur. Ouvrez aussi <code>compmgmt.msc</code> et repérez les trois branches Outils système, Stockage, Services et applications.</p>` },
      { titre: "Analyser le spouleur d'impression", html: `
<p>Dans une console PowerShell <strong>élevée</strong> :</p>
<pre><code class="lang-powershell">Get-Service -Name Spooler | Select-Object Name, DisplayName, Status, StartType
Get-Service -Name Spooler -RequiredServices
Get-Service -Name Spooler -DependentServices
sc.exe qc Spooler
Get-CimInstance Win32_Service -Filter "Name='Spooler'" |
    Select-Object Name, State, StartMode, StartName, PathName
Get-Service | Where-Object { $_.StartType -eq 'Automatic' -and $_.Status -eq 'Stopped' } |
    Select-Object Name, DisplayName</code></pre>
<p>Relevez le compte d'exécution, les dépendances et la liste des services automatiques arrêtés (certains s'arrêtent normalement après leur travail). Démontrez ensuite le piège de l'alias dans un dossier de test :</p>
<pre><code class="lang-powershell">New-Item -ItemType Directory -Path 'C:&#92;TP-c03' -Force | Out-Null
Set-Location 'C:&#92;TP-c03'
sc query Spooler          # n'affiche rien
Get-ChildItem             # un fichier nommé query est apparu
Get-Content .&#92;query       # il contient le mot Spooler
sc.exe query Spooler      # la bonne commande</code></pre>` },
      { titre: "Configurer la récupération et provoquer l'arrêt du spouleur", html: `
<p>Dans <code>services.msc</code>, propriétés du Spouleur d'impression, onglet <strong>Récupération</strong> : relevez les actions prévues pour la première, la deuxième et les défaillances suivantes, et réglez « Redémarrer le service » pour la première défaillance si ce n'est pas déjà le cas. Onglet <strong>Dépendances</strong> : comparez avec la sortie de <code>sc.exe qc</code>.</p>
<p>Simulez un plantage en tuant le processus du spouleur, dans la console PowerShell <strong>élevée</strong> (le spouleur s'exécute sous Système local ; VM de test uniquement) :</p>
<pre><code class="lang-powershell">$heure = Get-Date
Stop-Process -Name spoolsv -Force
Start-Sleep -Seconds 70
Get-Service -Name Spooler
Get-WinEvent -FilterHashtable @{ LogName = 'System'; ProviderName = 'Service Control Manager'; StartTime = $heure } |
    Select-Object TimeCreated, Id, Message | Format-List</code></pre>
<p>Le service est de nouveau en cours d'exécution grâce à l'action de récupération. Le journal contient un événement d'arrêt inattendu : <strong>7034</strong> lorsqu'aucune action n'est prévue, ou son voisin <strong>7031</strong>, qui annonce en plus l'action corrective, lorsqu'une récupération est configurée ; puis, selon la version de Windows, des événements 7036 de changement d'état (les builds récentes ne les journalisent plus systématiquement).</p>` },
      { titre: "Créer une vue personnalisée et exporter un journal", html: `
<p>Dans <code>eventvwr.msc</code>, volet Actions, <strong>Créer une vue personnalisée</strong> : journaux Windows Système et Application, ID <code>41,6008,1001,7000,7031,7034,1000</code>, nommez-la « Support - arrêts et plantages ». Vérifiez que l'arrêt du spouleur de l'étape précédente y apparaît.</p>
<p>Filtrez ensuite le journal Système sur la dernière heure, tous niveaux. Enfin, sélectionnez le journal Système et utilisez <strong>Enregistrer tous les événements sous</strong> pour produire <code>C:&#92;TP-c03&#92;systeme.evtx</code>, le fichier que l'on joint à un ticket. Ouvrez-le par Action, Ouvrir le journal enregistré.</p>` },
      { titre: "Provoquer et distinguer un arrêt propre et un arrêt brutal", html: `
<p>Redémarrez normalement la VM (menu Démarrer, Redémarrer). Puis, une fois la session rouverte, <strong>coupez brutalement</strong> la VM depuis l'hyperviseur (VirtualBox : menu Machine, Éteindre la machine ; Hyper-V : Arrêter), comme une coupure de courant. Redémarrez-la et exécutez :</p>
<pre><code class="lang-powershell">Get-WinEvent -FilterHashtable @{ LogName = 'System'; Id = 41, 6005, 6006, 6008, 1074 } -MaxEvents 10 |
    Select-Object TimeCreated, Id, ProviderName, LevelDisplayName</code></pre>
<p>Résultats attendus : le redémarrage normal laisse un <strong>1074</strong> (processus et compte à l'origine), un <strong>6006</strong> puis un <strong>6005</strong> ; la coupure laisse un <strong>41</strong> (Kernel-Power, Critique) et un <strong>6008</strong> au démarrage suivant, sans 1074. Ouvrez <code>perfmon /rel</code> : la coupure apparaît sur la frise du Moniteur de fiabilité.</p>` },
      { titre: "Trouver le processus qui verrouille un fichier", html: `
<p>Dans une console PowerShell <strong>non élevée</strong>, créez un fichier et ouvrez-le sans partage, ce qui le verrouille :</p>
<pre><code class="lang-powershell">New-Item -ItemType Directory -Path "$env:USERPROFILE&#92;Documents&#92;TP" -Force | Out-Null
Set-Content -Path "$env:USERPROFILE&#92;Documents&#92;TP&#92;verrou.txt" -Value 'test'
$f = [System.IO.File]::Open("$env:USERPROFILE&#92;Documents&#92;TP&#92;verrou.txt", 'Open', 'Read', 'None')</code></pre>
<p>Dans l'Explorateur, essayez de supprimer <code>verrou.txt</code> : notez le message. Ouvrez <code>resmon</code>, onglet Processeur, zone <strong>Handles associés</strong>, recherchez <code>verrou</code> : le processus <code>powershell.exe</code> et son PID apparaissent. Libérez le fichier, puis supprimez-le :</p>
<pre><code class="lang-powershell">$f.Close()
Remove-Item -Path "$env:USERPROFILE&#92;Documents&#92;TP&#92;verrou.txt"</code></pre>
<p>Parcourez aussi les pages du Gestionnaire des tâches (<kbd>Ctrl</kbd> + <kbd>Maj</kbd> + <kbd>Échap</kbd>) : ajoutez la colonne « Ligne de commande » dans la page Détails et relevez l'impact des Applications de démarrage.</p>` },
      { titre: "Mesurer dans la durée avec les compteurs de performances", html: `
<pre><code class="lang-powershell">(Get-Counter -ListSet 'Mémoire').Paths | Select-Object -First 10
Get-Counter -Counter '&#92;Processeur(_Total)&#92;% temps processeur', '&#92;Mémoire&#92;Mégaoctets disponibles' -SampleInterval 2 -MaxSamples 5
Get-Counter -Counter '&#92;Processor(_Total)&#92;% Processor Time' -MaxSamples 1     # échoue : nom anglais</code></pre>
<p>Dans <code>perfmon</code>, créez un <strong>ensemble de collecteurs de données</strong> défini par l'utilisateur, « Poste-lent », avec les compteurs Processeur % temps processeur, Mémoire Mégaoctets disponibles, Mémoire Pages/s et Disque physique Longueur moyenne de file d'attente du disque, un intervalle de 15 secondes, et démarrez-le. Pendant dix minutes, générez de l'activité (ouvrez plusieurs applications, copiez un gros dossier), arrêtez la collecte et ouvrez le rapport produit. Lancez enfin <code>perfmon /report</code> (soixante secondes) et lisez le rapport de diagnostic système.</p>` },
      { titre: "Pratiquer un démarrage sélectif avec msconfig", html: `
<p>Ouvrez <code>msconfig</code>, onglet <strong>Services</strong>, cochez <strong>Masquer tous les services Microsoft</strong> et relevez les services tiers restants (par exemple ceux des outils d'intégration de l'hyperviseur). Cliquez sur « Tout désactiver », validez et redémarrez. L'onglet Général indique désormais « Démarrage sélectif ».</p>
<p>Vérifiez avec <code>Get-Service</code> que les services tiers sont arrêtés, puis revenez dans <code>msconfig</code> : onglet Général, <strong>Démarrage normal</strong>, et redémarrez. Contrôlez que les services tiers fonctionnent de nouveau. Ouvrez l'onglet Démarrer et vérifiez que l'option « Démarrage sécurisé » n'est <strong>pas</strong> cochée.</p>
<p>Calculez, pour votre compte rendu, le nombre maximal de redémarrages nécessaires pour isoler un service fautif parmi 16 services tiers par la méthode des moitiés.</p>` },
      { titre: "Installer des outils RSAT", html: `
<pre><code class="lang-powershell">Get-WindowsCapability -Online -Name 'Rsat*' | Select-Object Name, State
Add-WindowsCapability -Online -Name 'Rsat.ActiveDirectory.DS-LDS.Tools~~~~0.0.1.0'
Add-WindowsCapability -Online -Name 'Rsat.GroupPolicy.Management.Tools~~~~0.0.1.0'
Get-WindowsCapability -Online -Name 'Rsat*' | Where-Object State -eq 'Installed'</code></pre>
<p>L'installation télécharge les composants depuis Windows Update et dure quelques minutes. Vérifiez ensuite que les consoles « Utilisateurs et ordinateurs Active Directory » et « Gestion des stratégies de groupe » apparaissent dans les Outils Windows. Elles serviront à partir du module m10, une fois le domaine créé ; sans domaine, elles s'ouvrent mais ne trouvent aucun contrôleur. Vous pouvez aussi les installer par Paramètres, Système, Fonctionnalités facultatives.</p>` }
    ],
    verification: [
      "La console C:\\Outils\\Support.msc s'ouvre avec ses trois composants et ne peut plus être modifiée en mode utilisateur",
      "Le compte d'exécution et les dépendances du spouleur sont relevés, et le fichier query créé par l'alias sc a été observé",
      "Après Stop-Process, le spouleur fonctionne de nouveau et un événement 7031 ou 7034 est retrouvé par Get-WinEvent",
      "La vue personnalisée « Support - arrêts et plantages » existe et le fichier systeme.evtx s'ouvre dans l'Observateur",
      "Le redémarrage normal montre 1074, 6006 et 6005, la coupure brutale montre 41 et 6008",
      "Le Moniteur de ressources désigne powershell.exe comme processus qui verrouille verrou.txt",
      "L'ensemble de collecteurs « Poste-lent » a produit un rapport, et l'échec du nom de compteur anglais est constaté",
      "Le poste est revenu au démarrage normal et les outils RSAT Active Directory et stratégies de groupe sont à l'état Installed"
    ],
    pourAllerPlusLoin: `
<p>Ajoutez à votre console <code>Support.msc</code> l'Observateur d'événements d'une seconde VM (« un autre ordinateur ») : vous obtiendrez probablement une erreur d'accès ou de serveur RPC indisponible. Activez sur la VM cible le groupe de règles du pare-feu « Gestion à distance du journal des événements » et recommencez, avec un compte membre de ses Administrateurs. Puis utilisez la fonction <strong>Joindre une tâche à cet événement</strong> pour afficher un message chaque fois que l'événement 7034 du spouleur apparaît, et testez-la avec <code>Stop-Process</code> en ayant d'abord réglé l'action de récupération sur « Ne rien faire ».</p>`
  }
});

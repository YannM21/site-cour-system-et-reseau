COURSE.registerChapter({
  id: "m12-c03",
  objectifs: [
    "Installer la Sauvegarde Windows Server et réaliser avec wbadmin ou le module WindowsServerBackup une sauvegarde complète, de l'état du système et une restauration de fichier",
    "Expliquer les limites de la Sauvegarde Windows Server, en particulier la version unique conservée sur un dossier partagé distant",
    "Écrire une commande rsync de sauvegarde en mode tiré (pull) avec versions par liens physiques (--link-dest) et interpréter ses codes de sortie",
    "Configurer rsnapshot sur SRV-SAV01 pour conserver des points quotidiens, hebdomadaires et mensuels",
    "Utiliser restic pour une copie chiffrée hors site et appliquer une rétention GFS avec forget et check",
    "Comparer les solutions d'entreprise (Veeam, Proxmox Backup Server) et justifier un choix pour une PME",
    "Mettre en place un contrôle quotidien de la réussite des sauvegardes"
  ],
  prerequis: [
    "Chapitre m12-c01 : règle 3-2-1-1-0, RPO, RTO, rétention GFS",
    "Chapitre m12-c02 : types de sauvegarde, VSS, déduplication, immutabilité",
    "Chapitre m03-c06 : SSH et authentification par clé",
    "Chapitres m04-c02 et m04-c05 : scripts Bash, codes de sortie et planification"
  ],
  cours: `
<h2>Introduction : du principe à l'outil</h2>
<p>Les deux chapitres précédents ont fixé la stratégie (m12-c01) et la mécanique (m12-c02). Il faut maintenant choisir des outils et les faire fonctionner chaque nuit, sans intervention humaine, en sachant chaque matin si tout s'est bien passé. Le marché est vaste : outils intégrés au système (Sauvegarde Windows Server), outils libres en ligne de commande (rsync, rsnapshot, restic, BorgBackup), suites d'entreprise (Veeam, Proxmox Backup Server, Bacula et bien d'autres). Un technicien n'a pas besoin de tous les maîtriser, mais il doit savoir ce que chacun sait faire, ce qu'il ne sait pas faire, et le piège principal de chacun.</p>
<p>Le fil rouge reste Transports Durand. Le dépôt de sauvegarde est <code>SRV-SAV01</code> (10.10.10.50, Debian 13), placé dans le VLAN 10 SERVEURS. Les serveurs à protéger sont les contrôleurs de domaine <code>SRV-DC01</code> et <code>SRV-DC02</code>, le serveur de fichiers <code>SRV-FIC01</code> (Windows Server 2025), le serveur Linux <code>SRV-LNX01</code> (application de suivi des tournées sous nginx), toutes ces machines étant des VM de l'hyperviseur Hyper-V <code>SRV-HV01</code>. La planification des scripts (cron, timers systemd, Planificateur de tâches) est traitée en m04-c05 ; nous nous concentrons ici sur les outils de sauvegarde eux-mêmes.</p>

<h2>1. La Sauvegarde Windows Server</h2>
<h3>Présentation et installation</h3>
<p>La <strong>Sauvegarde Windows Server</strong> (<em>Windows Server Backup</em>, WSB) est une fonctionnalité gratuite de Windows Server, présente dans Windows Server 2025. Elle s'appuie sur VSS (voir m12-c02) et écrit ses sauvegardes au format de disque virtuel VHDX, dans un dossier <code>WindowsImageBackup</code>. Elle sait sauvegarder des volumes entiers, des dossiers, l'état du système et un ensemble « restauration complète du système » (<em>bare metal recovery</em>). Elle n'est pas installée par défaut :</p>
<pre><code class="lang-powershell"># Dans une console PowerShell d'administrateur
Install-WindowsFeature -Name Windows-Server-Backup
Get-WindowsFeature -Name Windows-Server-Backup</code></pre>
<p>L'installation fournit trois interfaces : la console graphique <code>wbadmin.msc</code>, l'outil en ligne de commande <code>wbadmin</code> et le module PowerShell <code>WindowsServerBackup</code>. Toutes exigent une session d'administrateur (ou de membre du groupe Opérateurs de sauvegarde) et une invite élevée.</p>
<h3>Les cibles possibles et le piège du dossier partagé</h3>
<p>WSB peut écrire vers trois types de cibles, avec des comportements très différents :</p>
<table>
  <thead><tr><th>Cible</th><th>Versions conservées</th><th>Commentaire</th></tr></thead>
  <tbody>
    <tr><td>Disque dédié (sauvegarde planifiée)</td><td>Plusieurs, gérées automatiquement par clichés VSS sur le disque cible</td><td>Le disque est reformaté et réservé à WSB ; les plus anciennes versions sont supprimées quand la place manque</td></tr>
    <tr><td>Volume existant (lettre de lecteur)</td><td>Plusieurs</td><td>Le volume reste utilisable, mais ses performances baissent pendant la sauvegarde ; il ne doit pas faire partie des volumes sauvegardés</td></tr>
    <tr><td>Dossier partagé distant (chemin UNC)</td><td><strong>Une seule</strong></td><td>Chaque nouvelle sauvegarde du même serveur vers le même partage écrase la précédente</td></tr>
  </tbody>
</table>
<div class="callout warn"><strong>Piège</strong><p>La documentation de Microsoft est explicite : une sauvegarde vers un dossier partagé distant écrase la sauvegarde précédente du même ordinateur. Pire, si la nouvelle sauvegarde échoue, l'ancienne a déjà été écrasée et vous n'avez plus rien. Envoyer chaque nuit <code>SRV-FIC01</code> vers <code>&#92;&#92;SRV-SAV01&#92;wsb</code> ne donne donc ni rétention ni sécurité. Si vous devez utiliser un partage, alternez entre plusieurs sous-dossiers (un par jour de la semaine, par exemple), ce qui multiplie l'espace nécessaire, et faites prendre en charge la rétention par le serveur de destination.</p></div>
<h3>Sauvegarder en ligne de commande avec wbadmin</h3>
<p>Une sauvegarde ponctuelle de <code>SRV-FIC01</code> vers le volume <code>E:</code> (un disque virtuel attaché à la VM et réservé aux sauvegardes), incluant tous les volumes critiques (ce qui permet une restauration complète du système) et le volume de données <code>D:</code> :</p>
<pre><code class="lang-cmd">wbadmin start backup -backupTarget:E: -include:D: -allCritical -vssFull -quiet</code></pre>
<ul>
  <li><code>-allCritical</code> ajoute tous les volumes nécessaires au démarrage du système : c'est ce qui rend possible la restauration à nu. Le volume cible ne peut pas faire partie des volumes sauvegardés ;</li>
  <li><code>-vssFull</code> réalise une sauvegarde VSS complète qui met à jour l'historique des fichiers et permet aux applications (SQL Server, Exchange) de tronquer leurs journaux. Sans ce paramètre, WSB fait une sauvegarde de copie (<code>-vssCopy</code>, valeur par défaut) qui ne perturbe pas un autre logiciel de sauvegarde. Règle simple : <strong>un seul outil doit utiliser <code>-vssFull</code> sur un serveur</strong>, sinon les chaînes incrémentielles de l'autre outil sont faussées ;</li>
  <li><code>-quiet</code> supprime les demandes de confirmation, indispensable dans une tâche planifiée.</li>
</ul>
<p>Pour programmer une sauvegarde quotidienne vers un disque dédié, on repère l'identifiant du disque avec <code>wbadmin get disks</code>, puis on utilise <code>wbadmin enable backup</code> avec <code>-addtarget</code>, <code>-schedule</code> (heures au format HH:MM, par exemple <code>-schedule:21:00</code>) et les mêmes options d'inclusion. La console graphique propose les mêmes réglages avec un assistant.</p>
<h3>L'état du système et les contrôleurs de domaine</h3>
<p>L'<strong>état du système</strong> (<em>system state</em>) regroupe le registre, les fichiers de démarrage, la base des classes COM et, sur un contrôleur de domaine, la base Active Directory (<code>NTDS.dit</code>) et le dossier <code>SYSVOL</code> qui contient les stratégies de groupe. On le sauvegarde séparément :</p>
<pre><code class="lang-cmd">wbadmin start systemstatebackup -backupTarget:E: -quiet</code></pre>
<p>Sur <code>SRV-DC01</code> et <code>SRV-DC02</code>, cette sauvegarde est le complément indispensable de la sauvegarde des VM : elle est petite, rapide, et c'est elle que l'on utilise pour une restauration faisant autorité d'objets supprimés (voir m12-c04 et m10-c07).</p>
<div class="callout warn"><strong>Danger : la durée de vie limitée d'une sauvegarde d'annuaire</strong><p>Quand un objet est supprimé dans Active Directory, il est conservé un temps sous forme de « pierre tombale » (<em>tombstone</em>) pour que la suppression se réplique à tous les contrôleurs. Cette durée, la <strong>durée de vie des objets désactivés</strong> (<em>tombstone lifetime</em>), vaut 180 jours dans les forêts créées depuis Windows Server 2003 SP1. Une sauvegarde de l'état du système plus ancienne que cette durée ne doit pas être restaurée : elle réintroduirait des objets supprimés partout ailleurs (objets persistants, <em>lingering objects</em>). WSB refuse d'ailleurs par défaut de restaurer une telle sauvegarde. Conséquence pratique : conservez toujours des sauvegardes récentes de l'état du système de chaque DC, et ne comptez pas sur une sauvegarde annuelle pour reconstruire l'annuaire.</p></div>
<h3>Le module PowerShell WindowsServerBackup</h3>
<p>Le module PowerShell expose les mêmes fonctions sous forme d'objets : on construit une stratégie (<em>policy</em>), on y ajoute des volumes, l'état du système, une cible, puis on la lance ou on la planifie. Exemple de sauvegarde ponctuelle de l'état du système et des volumes critiques de <code>SRV-DC01</code> vers son volume <code>E:</code> :</p>
<pre><code class="lang-powershell">$politique = New-WBPolicy
Add-WBSystemState -Policy $politique
Add-WBBareMetalRecovery -Policy $politique
$cible = New-WBBackupTarget -VolumePath 'E:'
Add-WBBackupTarget -Policy $politique -Target $cible
Set-WBVssBackupOption -Policy $politique -VssCopyBackup
Start-WBBackup -Policy $politique</code></pre>
<p>Le même module sert à contrôler le résultat, ce qui est le plus utile au quotidien :</p>
<pre><code class="lang-powershell">Get-WBSummary | Select-Object LastSuccessfulBackupTime, LastBackupTime, LastBackupResultHR, NumberOfVersions, NextBackupTime
Get-WBBackupSet | Select-Object VersionId, BackupTime | Sort-Object BackupTime -Descending | Select-Object -First 5</code></pre>
<p>La propriété <code>LastBackupResultHR</code> vaut 0 quand la dernière sauvegarde a réussi ; toute autre valeur est un code d'erreur. Le journal d'événements <em>Microsoft-Windows-Backup/Operational</em> (Journaux des applications et des services, Microsoft, Windows, Backup) enregistre le déroulement : l'événement 4 signale une sauvegarde terminée avec succès, l'événement 5 une sauvegarde en échec avec son code d'erreur. Ce sont ces informations que la supervision exploitera (section 6 et m14-c03).</p>
<h3>Restaurer un fichier avec wbadmin</h3>
<p>La comptable <code>j.martin</code> a écrasé le fichier <code>factures-fournisseurs.xlsx</code>. On liste d'abord les versions disponibles, puis on restaure le fichier dans un dossier séparé, sans toucher à l'original :</p>
<pre><code class="lang-cmd">wbadmin get versions -backupTarget:E:
wbadmin start recovery -version:11/20/2026-21:00 -itemType:File -items:D:&#92;Partages&#92;Compta&#92;factures-fournisseurs.xlsx -recoveryTarget:D:&#92;Restaurations -overwrite:CreateCopy -quiet</code></pre>
<p>L'identifiant de version suit le format <code>MM/JJ/AAAA-HH:MM</code> (format américain : mois avant le jour), quelle que soit la langue du système. Exemple représentatif d'extrait de <code>wbadmin get versions</code> :</p>
<pre class="terminal">Heure de la sauvegarde : 20/11/2026 21:00
Cible de la sauvegarde : Disque dur fixe étiqueté E:
Identificateur de version : 11/20/2026-21:00
Peut récupérer : Volume(s), Fichier(s), Application(s), Récupération complète du serveur, État du système</pre>
<p>Pour un dossier entier, ajoutez <code>-recursive</code>. Le paramètre <code>-overwrite</code> accepte <code>Overwrite</code>, <code>CreateCopy</code> ou <code>Skip</code> ; restaurer d'abord à côté de l'original, puis laisser l'utilisatrice vérifier, est la pratique la plus sûre. Une restauration à nu complète se fait, elle, en démarrant le serveur sur le support d'installation de Windows Server et en choisissant « Réparer l'ordinateur » puis « Récupération de l'image système » (voir m12-c04).</p>
<h3>Bilan : les limites de WSB</h3>
<ul>
  <li>Pas de console centrale : chaque serveur est configuré et surveillé séparément.</li>
  <li>Pas de déduplication entre serveurs, pas de chiffrement intégré des sauvegardes, pas d'immutabilité.</li>
  <li>Une seule version sur un partage réseau, donc pas de rétention GFS sans bricolage.</li>
  <li>Pas de sauvegarde des postes de travail (fonction absente de Windows 11 sous cette forme) ni de Microsoft 365.</li>
</ul>
<p>WSB reste utile pour l'état du système des DC, pour un petit serveur isolé, ou comme second filet de sécurité ; il ne constitue pas, seul, une solution de sauvegarde d'entreprise.</p>

<div class="callout cas"><strong>Cas réel</strong><p>Un cabinet comptable de douze personnes sauvegardait son unique serveur avec WSB vers un partage de son NAS, chaque nuit, depuis quatre ans. Le jour où un collaborateur a découvert qu'un dossier client avait été vidé par erreur trois semaines plus tôt, le prestataire a constaté qu'il n'existait qu'une seule sauvegarde : celle de la nuit précédente, qui ne contenait évidemment plus le dossier. Les rapports affichaient pourtant « succès » chaque matin. Le dossier a été reconstitué à partir des courriels et des copies papier, en deux semaines. Le cabinet a ensuite ajouté un disque dédié à WSB (plusieurs dizaines de versions) et une copie quotidienne chiffrée hors site par un outil versionné.</p></div>

<h2>2. rsync : la synchronisation devenue outil de sauvegarde</h2>
<h3>Rappels sur rsync</h3>
<p><code>rsync</code> copie des fichiers en local ou à travers SSH en ne transférant que les différences. Il est présent sur toutes les distributions Linux et constitue la brique de base de nombreux outils de sauvegarde. Les options à connaître :</p>
<table>
  <thead><tr><th>Option</th><th>Effet</th></tr></thead>
  <tbody>
    <tr><td><code>-a</code> (<code>--archive</code>)</td><td>Mode archive, équivalent de <code>-rlptgoD</code> : récursif, liens symboliques, permissions, dates, groupe, propriétaire, fichiers spéciaux. Il n'inclut <strong>ni</strong> les liens physiques, <strong>ni</strong> les ACL, <strong>ni</strong> les attributs étendus</td></tr>
    <tr><td><code>-H</code>, <code>-A</code>, <code>-X</code></td><td>Préservent respectivement les liens physiques, les ACL et les attributs étendus : à ajouter explicitement pour une sauvegarde fidèle</td></tr>
    <tr><td><code>--numeric-ids</code></td><td>Conserve les identifiants numériques des propriétaires au lieu de les traduire par nom (indispensable quand les comptes du dépôt diffèrent de ceux de la source)</td></tr>
    <tr><td><code>--delete</code></td><td>Supprime de la destination ce qui n'existe plus à la source : <strong>dangereux</strong> sur une copie unique, sans danger avec des versions</td></tr>
    <tr><td><code>-n</code> (<code>--dry-run</code>)</td><td>Simule sans rien modifier : à utiliser avant toute nouvelle commande</td></tr>
    <tr><td><code>--link-dest=DIR</code></td><td>Crée des liens physiques vers les fichiers inchangés présents dans DIR au lieu de les copier</td></tr>
  </tbody>
</table>
<p>Retenez aussi la règle de la barre oblique finale : <code>rsync -a /srv/tournees/ dest/</code> copie le <em>contenu</em> du dossier dans <code>dest/</code>, alors que <code>rsync -a /srv/tournees dest/</code> crée <code>dest/tournees/</code>.</p>
<div class="callout warn"><strong>Piège</strong><p>Une simple commande <code>rsync -a --delete</code> exécutée chaque nuit vers le même dossier est une <strong>réplication</strong>, pas une sauvegarde (voir m12-c02) : un fichier supprimé ou chiffré à la source est supprimé ou remplacé dans la copie dès la nuit suivante. Il faut des versions.</p></div>
<h3>Des versions à moindre coût avec --link-dest</h3>
<p>L'astuce consiste à créer chaque nuit un nouveau dossier daté, en demandant à rsync de remplacer chaque fichier inchangé par un <strong>lien physique</strong> (<em>hard link</em>) vers le même fichier de la veille. Un lien physique est une seconde entrée de répertoire qui pointe vers les mêmes données sur le disque : il n'occupe presque aucune place. Chaque dossier daté apparaît comme une copie complète, que l'on peut parcourir et restaurer avec un simple <code>cp</code>, mais seuls les fichiers modifiés occupent réellement de l'espace. Supprimer un vieux dossier ne supprime les données que lorsque plus aucun lien n'y pointe.</p>
<pre class="schema">
/srv/sauvegardes/srv-lnx01/
 ├── 2026-11-19_2300/  tournees.db (v1) ─┐
 │                     config.yml ───────┼──► mêmes blocs sur le disque (liens physiques)
 ├── 2026-11-20_2300/  tournees.db (v2)  │    seul tournees.db, modifié, est recopié
 │                     config.yml ───────┤
 ├── 2026-11-21_2300/  tournees.db (v3)  │
 │                     config.yml ───────┘
 └── dernier  ──► lien symbolique vers 2026-11-21_2300 (base du --link-dest suivant)
</pre>
<h3>Tirer plutôt que pousser</h3>
<p>Qui lance la copie ? Si <code>SRV-LNX01</code> <em>pousse</em> ses fichiers vers <code>SRV-SAV01</code>, il détient des identifiants d'écriture sur le dépôt : un attaquant qui le compromet peut effacer ou chiffrer les sauvegardes. Si c'est <code>SRV-SAV01</code> qui <em>tire</em> (<em>pull</em>) les données en se connectant en lecture à <code>SRV-LNX01</code>, le serveur de production ne connaît rien du dépôt. C'est l'application directe de la question posée en m12-c01 : « un attaquant qui contrôle ce serveur peut-il effacer la sauvegarde ? ». Chez Transports Durand, <code>SRV-SAV01</code> n'est pas membre du domaine, n'accepte de connexions SSH que depuis le VLAN 99 ADMIN, et tire les données.</p>
<p>Préparation, sur <code>SRV-SAV01</code> : une clé SSH dédiée, sans phrase de passe puisqu'elle sert à une tâche automatique, et la clé d'hôte de <code>SRV-LNX01</code> enregistrée après vérification de son empreinte (voir m03-c06) :</p>
<pre><code class="lang-bash">sudo ssh-keygen -t ed25519 -N '' -C 'sauvegarde SRV-SAV01' -f /root/.ssh/id_sauvegarde
sudo ssh-keyscan -t ed25519 10.10.10.30 | sudo tee -a /root/.ssh/known_hosts
# Comparez l'empreinte affichée par la commande suivante avec celle lue sur SRV-LNX01
sudo ssh-keygen -lf /root/.ssh/known_hosts</code></pre>
<p>Sur <code>SRV-LNX01</code>, la clé publique est déposée dans le fichier <code>authorized_keys</code> d'un compte <code>sauvegarde</code> qui a seulement les droits de lecture sur <code>/srv/tournees</code>. On peut encore restreindre cette clé : l'option <code>from="10.10.10.50"</code> en tête de ligne n'accepte la clé que depuis le dépôt, et le script <code>rrsync</code>, distribué avec rsync (son emplacement varie selon les versions de paquet), utilisé dans une option <code>command=</code> avec son mode lecture seule <code>-ro</code>, n'autorise que des lectures rsync dans un dossier donné. Vérifiez la présence et la syntaxe de <code>rrsync</code> sur votre version avant de vous y fier.</p>
<p>Le script de sauvegarde, exécuté chaque nuit par <code>SRV-SAV01</code> :</p>
<pre><code class="lang-bash">#!/usr/bin/env bash
# /usr/local/sbin/sauve-srv-lnx01.sh : copie versionnée de /srv/tournees, en mode tiré
set -uo pipefail

SOURCE="sauvegarde@10.10.10.30:/srv/tournees/"
DEPOT="/srv/sauvegardes/srv-lnx01"
HORODATAGE=$(date +%Y-%m-%d_%H%M)
DERNIER="$DEPOT/dernier"

options=(-aHAX --numeric-ids --delete)
options+=(-e "ssh -i /root/.ssh/id_sauvegarde -o StrictHostKeyChecking=yes")
if [ -d "$DERNIER" ]; then
    options+=(--link-dest="$DERNIER")
fi

mkdir -p "$DEPOT"
code=0
rsync "$&#123;options[@]}" "$SOURCE" "$DEPOT/$HORODATAGE/" || code=$?

# 0 = succès ; 24 = fichiers disparus pendant la copie (acceptable)
if [ "$code" -ne 0 ] &amp;&amp; [ "$code" -ne 24 ]; then
    echo "ÉCHEC rsync (code $code) pour $SOURCE" &gt;&amp;2
    exit "$code"
fi

ln -sfn "$DEPOT/$HORODATAGE" "$DERNIER"
echo "Sauvegarde $HORODATAGE terminée (code rsync $code)"</code></pre>
<ul>
  <li><code>StrictHostKeyChecking=yes</code> : la clé d'hôte a été enregistrée et vérifiée à l'avance ; si elle change (serveur réinstallé, ou usurpation), la sauvegarde échoue au lieu de se connecter à n'importe qui ;</li>
  <li>le tableau <code>options</code> évite les longues lignes et les erreurs de guillemets ;</li>
  <li>le premier passage, sans dossier <code>dernier</code>, fait une copie complète ; les suivants ne recopient que les fichiers modifiés ;</li>
  <li><code>--delete</code> agit ici sur le nouveau dossier daté, pas sur les anciens : il est sans danger ;</li>
  <li>les codes de sortie de rsync sont documentés : <strong>0</strong> succès, <strong>23</strong> transfert partiel à cause d'une erreur (fichier illisible, droits insuffisants), <strong>24</strong> transfert partiel parce que des fichiers source ont disparu pendant la copie (fréquent pour des fichiers temporaires), <strong>30</strong> délai dépassé lors de l'envoi ou de la réception. Le code 23 doit déclencher une alerte : une partie des données n'est pas sauvegardée.</li>
</ul>
<div class="callout info"><strong>À savoir</strong><p>Si <code>--link-dest</code> reçoit un chemin relatif, rsync l'interprète par rapport au dossier de destination, pas au dossier courant. Utilisez des chemins absolus, comme dans le script. Notez aussi que rsync copie des fichiers : une base de données en cours d'écriture doit d'abord être exportée par son outil (voir m12-c02), par exemple par une tâche qui produit chaque soir un fichier <code>pg_dump</code> dans <code>/srv/tournees/exports</code>.</p></div>
<h3>Purger les anciens dossiers</h3>
<p>Le script ne supprime rien ; la rétention doit être gérée à part, par exemple en supprimant les dossiers datés de plus de 30 jours. Écrire soi-même une rotation GFS correcte (garder un dossier par semaine, un par mois) est délicat : c'est exactement ce que fait rsnapshot.</p>

<h2>3. rsnapshot : rsync et --link-dest industrialisés</h2>
<p><strong>rsnapshot</strong> est un outil écrit en Perl qui automatise la méthode précédente : copies par rsync, liens physiques, rotation des niveaux. Il est empaqueté dans Debian 13 (version 1.5.1 au moment de la rédaction ; vérifiez avec <code>apt policy rsnapshot</code>). Installation sur <code>SRV-SAV01</code> et extrait de <code>/etc/rsnapshot.conf</code> :</p>
<pre><code class="lang-bash">sudo apt install rsnapshot
sudo cp /etc/rsnapshot.conf /etc/rsnapshot.conf.origine</code></pre>
<pre><code class="lang-text"># /etc/rsnapshot.conf (extrait) : les champs sont séparés par des TABULATIONS
snapshot_root	/srv/sauvegardes/rsnapshot/
cmd_ssh	/usr/bin/ssh
ssh_args	-i /root/.ssh/id_sauvegarde -o StrictHostKeyChecking=yes
retain	quotidien	14
retain	hebdo	5
retain	mensuel	12
backup	sauvegarde@10.10.10.30:/srv/tournees/	srv-lnx01/
backup	sauvegarde@10.10.10.30:/etc/nginx/	srv-lnx01/</code></pre>
<p>Les trois lignes <code>retain</code> reprennent le schéma GFS de m12-c01 : 14 quotidiennes, 5 hebdomadaires, 12 mensuelles. Les anciennes versions de rsnapshot utilisaient le mot-clé <code>interval</code> au lieu de <code>retain</code> ; vous le rencontrerez dans des tutoriels anciens. On vérifie la configuration, puis on planifie un appel par niveau, le plus haut niveau étant lancé avant le plus bas les jours où plusieurs tombent ensemble :</p>
<pre><code class="lang-bash">sudo rsnapshot configtest            # doit répondre « Syntax OK »
sudo rsnapshot -t quotidien          # affiche les commandes sans les exécuter
sudo rsnapshot quotidien             # exécution réelle</code></pre>
<p>Seul le niveau le plus bas (ici <code>quotidien</code>) appelle réellement rsync ; les niveaux supérieurs se contentent de faire tourner les dossiers (<code>quotidien.13</code> devient <code>hebdo.0</code>, et ainsi de suite). Le résultat est un arbre <code>/srv/sauvegardes/rsnapshot/quotidien.0/srv-lnx01/</code> directement lisible, qui reprend sous ce dossier le chemin complet de chaque source (<code>srv-lnx01/srv/tournees/</code>, <code>srv-lnx01/etc/nginx/</code>) : restaurer un fichier revient à le recopier.</p>
<div class="callout warn"><strong>Piège classique</strong><p>Le fichier <code>rsnapshot.conf</code> exige des <strong>tabulations</strong> entre les champs, pas des espaces. Un éditeur qui convertit les tabulations en espaces produit une erreur de syntaxe. Lancez toujours <code>rsnapshot configtest</code> après chaque modification.</p></div>

<h2>4. restic et BorgBackup : déduplication et chiffrement</h2>
<h3>Ce qu'ils apportent</h3>
<p>rsync et rsnapshot travaillent fichier par fichier : un fichier de 10 Go modifié d'un octet est recopié en entier (dans la version, pas sur le réseau). Ils ne chiffrent pas le dépôt. Pour une copie hors site, deux outils libres modernes sont préférés : <strong>restic</strong> et <strong>BorgBackup</strong>. Tous deux découpent les données en blocs de taille variable, dédupliquent, compressent, puis <strong>chiffrent côté client</strong> avant l'envoi (voir m12-c01 et m12-c02). Chaque sauvegarde apparaît comme un instantané complet, alors que seuls les blocs nouveaux sont transmis.</p>
<table>
  <thead><tr><th>Critère</th><th>restic</th><th>BorgBackup</th></tr></thead>
  <tbody>
    <tr><td>Version dans Debian 13</td><td>0.18 (paquet <code>restic</code>)</td><td>1.4 (paquet <code>borgbackup</code>)</td></tr>
    <tr><td>Destinations</td><td>Local, SFTP, serveur REST, stockage objet S3 et compatibles, autres services cloud</td><td>Local ou SSH vers une machine où borg est installé</td></tr>
    <tr><td>Chiffrement</td><td>Toujours actif (AES-256)</td><td>Choisi à l'initialisation du dépôt (mode <code>repokey</code> ou <code>keyfile</code>)</td></tr>
    <tr><td>Mode « ajout seul »</td><td>Avec son serveur REST (<code>rest-server --append-only</code>)</td><td>Avec <code>borg serve --append-only</code> imposé dans <code>authorized_keys</code></td></tr>
    <tr><td>Point d'attention</td><td>Le mot de passe du dépôt est indispensable à toute restauration</td><td>Une branche 2.0, aux commandes différentes, est en cours de développement : vérifiez la version de la documentation que vous lisez</td></tr>
  </tbody>
</table>
<h3>restic en pratique</h3>
<p>Chez Transports Durand, restic envoie chaque nuit, depuis <code>SRV-SAV01</code>, la dernière version quotidienne de rsnapshot vers un compartiment de stockage objet hors site (la copie 3 de m12-c01). Le mot de passe du dépôt est stocké dans un fichier lisible par root seul, et une copie est conservée selon les règles de m12-c01 (gestionnaire de mots de passe et enveloppe scellée).</p>
<pre><code class="lang-bash"># Variables lues par restic (fichier /root/restic.env, droits 600)
export RESTIC_REPOSITORY="s3:https://s3.hebergeur.example/durand-sauvegardes"
export RESTIC_PASSWORD_FILE="/root/.restic-motdepasse"
export AWS_ACCESS_KEY_ID="identifiant-fourni-par-l-hebergeur"
export AWS_SECRET_ACCESS_KEY="cle-secrete-fournie-par-l-hebergeur"

# Une seule fois : création du dépôt chiffré
restic init

# Chaque nuit : sauvegarde, puis rétention GFS
restic backup /srv/sauvegardes/rsnapshot/quotidien.0 --tag nuit
restic forget --keep-daily 14 --keep-weekly 5 --keep-monthly 12 --prune

# Contrôles
restic snapshots
restic check --read-data-subset=5%</code></pre>
<ul>
  <li><code>restic forget</code> applique la politique de rétention en retirant les instantanés en trop ; <code>--prune</code> supprime ensuite les blocs qui ne sont plus référencés. Sans <code>--prune</code>, la place n'est pas libérée ;</li>
  <li><code>restic check</code> vérifie la structure du dépôt ; avec <code>--read-data-subset=5%</code>, il relit et vérifie en plus un échantillon de 5 % des données, tiré au hasard à chaque passage, sans saturer la liaison ; pour être sûr de tout relire en vingt passages, on utilise plutôt la forme <code>--read-data-subset=n/20</code>, n allant de 1 à 20 ;</li>
  <li>pour restaurer : <code>restic restore latest --target /srv/restauration --include /srv/sauvegardes/rsnapshot/quotidien.0/srv-lnx01/srv/tournees/config.yml</code>, ou <code>restic mount</code> pour parcourir les instantanés comme un dossier.</li>
</ul>
<div class="callout warn"><strong>Danger : immutabilité et suppression</strong><p>Un client qui peut exécuter <code>restic forget --prune</code> peut aussi tout effacer : si <code>SRV-SAV01</code> est compromis, la copie hors site l'est aussi. L'immutabilité doit donc être imposée <strong>côté stockage</strong> : verrouillage d'objets (Object Lock) sur le compartiment, avec des clés d'accès qui n'ont pas le droit de supprimer, ou serveur REST lancé avec <code>--append-only</code> sur une machine distincte. Dans ces configurations, la purge doit être faite depuis une machine d'administration de confiance, ou laissée au cycle de vie du stockage : la combinaison de restic avec le verrouillage d'objets demande une conception soignée, à valider par un test de restauration (voir m12-c04).</p></div>

<h2>5. Les solutions d'entreprise</h2>
<h3>Ce qu'apporte une suite de sauvegarde</h3>
<p>Au-delà d'une dizaine de serveurs, l'assemblage de scripts devient fragile. Une suite de sauvegarde apporte une console centrale, la sauvegarde des VM au niveau de l'hyperviseur avec suivi des blocs modifiés (voir m12-c02), la cohérence applicative, la déduplication globale, des rapports, des alertes par courriel et des restaurations très rapides.</p>
<h3>Veeam Backup &amp; Replication</h3>
<p>Veeam est l'une des suites les plus répandues dans les PME et les entreprises moyennes, en particulier pour Hyper-V et VMware vSphere. La version 13 est disponible depuis fin 2025. Points à connaître :</p>
<ul>
  <li>une édition gratuite, <strong>Community Edition</strong>, limitée à 10 instances (machines virtuelles ou agents) selon la documentation de l'éditeur, avec les fonctions de l'édition Standard : suffisant pour un laboratoire ou une très petite structure ;</li>
  <li>des <strong>agents</strong> pour les machines physiques Windows et Linux, et un produit séparé pour Microsoft 365 ;</li>
  <li>le <strong>référentiel durci</strong> (<em>hardened repository</em>) : un serveur Linux sur lequel Veeam rend les fichiers de sauvegarde immuables pendant la période choisie. Les conditions exactes (distributions prises en charge, système de fichiers XFS recommandé, compte sans privilèges, désactivation de SSH après installation) sont fixées par la documentation de l'éditeur pour chaque version ;</li>
  <li>la <strong>restauration instantanée</strong> (<em>Instant Recovery</em>) : la VM démarre directement depuis le fichier de sauvegarde en quelques minutes, puis est migrée vers le stockage de production pendant qu'elle fonctionne. C'est ce qui permet des RTO très courts ;</li>
  <li>la vérification automatique (<em>SureBackup</em>) : démarrage des VM sauvegardées dans un réseau isolé pour prouver qu'elles fonctionnent (voir m12-c04).</li>
</ul>
<h3>Proxmox Backup Server</h3>
<p><strong>Proxmox Backup Server</strong> (PBS) est le complément naturel de Proxmox VE (voir m11-c03). Sa version 4.0, sortie en août 2025, repose sur Debian 13. Il est libre (licence AGPL), avec un abonnement facultatif pour le support et le dépôt « entreprise ». Il fait de l'incrémentielle permanente dédupliquée par blocs, le chiffrement côté client, des tâches de vérification et de synchronisation vers un second PBS distant, et prend en charge les bandes LTO ; un stockage objet S3 est proposé en aperçu technologique dans la version 4.0. Il sait aussi sauvegarder des machines Linux physiques avec son client. Chez Transports Durand, dont l'hyperviseur de production est Hyper-V, PBS ne serait pertinent qu'après une migration vers Proxmox VE ; il est en revanche idéal pour un laboratoire.</p>
<h3>Les autres acteurs</h3>
<p>Vous rencontrerez aussi Bacula et son dérivé Bareos (libres, très complets, réputés exigeants à configurer), UrBackup (libre, simple, adapté aux postes et petits serveurs), les fonctions intégrées des NAS (Synology Active Backup, par exemple), Commvault, Veritas NetBackup ou Rubrik dans les grandes entreprises, et des offres de sauvegarde externalisée (<em>Backup as a Service</em>) proposées par les prestataires d'infogérance.</p>
<h3>Microsoft 365 : la responsabilité partagée</h3>
<p>Microsoft garantit la disponibilité de son service et réplique les données entre ses centres, mais applique le principe de <strong>responsabilité partagée</strong> : la protection contre la suppression par l'utilisateur, l'erreur d'un administrateur ou un rançongiciel qui chiffre les fichiers synchronisés dans OneDrive relève en grande partie du client. Les corbeilles et la rétention native ont des durées limitées : par défaut, 14 jours pour les éléments supprimés récupérables d'une boîte aux lettres Exchange Online (extensible à 30 jours), 93 jours pour les corbeilles SharePoint et OneDrive. Pour remonter plus loin, il faut une sauvegarde : le service payant Microsoft 365 Backup proposé par Microsoft depuis 2024, ou une solution tierce (Veeam Backup for Microsoft 365, offres de nombreux éditeurs). Durées et offres évoluent : vérifiez-les dans le centre d'administration de votre locataire.</p>
<table>
  <thead><tr><th>Outil</th><th>Coût</th><th>Points forts</th><th>Limites</th><th>Bon usage</th></tr></thead>
  <tbody>
    <tr><td>Sauvegarde Windows Server</td><td>Inclus</td><td>Intégrée, état du système, restauration à nu</td><td>Pas de console centrale ; une seule version sur partage</td><td>État du système des DC, petit serveur isolé</td></tr>
    <tr><td>rsync / rsnapshot</td><td>Libre</td><td>Simple, versions lisibles directement</td><td>Pas de chiffrement ni de déduplication par blocs</td><td>Serveurs Linux, mode tiré</td></tr>
    <tr><td>restic / BorgBackup</td><td>Libre</td><td>Déduplication, chiffrement, S3 (restic)</td><td>Ligne de commande ; clé indispensable</td><td>Copie hors site chiffrée</td></tr>
    <tr><td>Veeam B&amp;R</td><td>Gratuit jusqu'à 10 instances, puis licence</td><td>VM, restauration instantanée, référentiel durci</td><td>Coût des licences ; serveur Windows ou appliance à maintenir</td><td>Parc virtualisé Hyper-V ou vSphere</td></tr>
    <tr><td>Proxmox Backup Server</td><td>Libre, support payant</td><td>Déduplication, vérification, synchronisation distante</td><td>Pensé d'abord pour Proxmox VE</td><td>Infrastructure Proxmox, laboratoire</td></tr>
  </tbody>
</table>

<h2>6. L'architecture retenue chez Transports Durand</h2>
<figure class="schema">
  <svg viewBox="0 0 680 330" role="img" aria-label="Architecture de sauvegarde de Transports Durand : VM sauvegardées par une suite d'entreprise vers SRV-SAV01, SRV-LNX01 tiré par rsnapshot, état du système des DC par WSB, copie restic chiffrée vers un stockage objet verrouillé">
    <text class="s-title" x="340" y="22" text-anchor="middle">Sauvegardes de Transports Durand</text>
    <rect class="s-box" x="20" y="45" width="200" height="54" rx="8"/>
    <text class="s-text" x="120" y="68" text-anchor="middle">SRV-HV01 (Hyper-V)</text>
    <text class="s-small" x="120" y="88" text-anchor="middle">VM des serveurs</text>
    <rect class="s-box" x="20" y="120" width="200" height="54" rx="8"/>
    <text class="s-text" x="120" y="143" text-anchor="middle">SRV-DC01, SRV-DC02</text>
    <text class="s-small" x="120" y="163" text-anchor="middle">WSB : état du système (E:)</text>
    <rect class="s-box" x="20" y="195" width="200" height="54" rx="8"/>
    <text class="s-text" x="120" y="218" text-anchor="middle">SRV-LNX01</text>
    <text class="s-small" x="120" y="238" text-anchor="middle">/srv/tournees, /etc/nginx</text>
    <rect class="s-accent" x="280" y="95" width="180" height="110" rx="10"/>
    <text class="s-title" x="370" y="122" text-anchor="middle">SRV-SAV01</text>
    <text class="s-small" x="370" y="142" text-anchor="middle">10.10.10.50, Debian 13</text>
    <text class="s-small" x="370" y="162" text-anchor="middle">référentiel des VM</text>
    <text class="s-small" x="370" y="182" text-anchor="middle">rsnapshot 14/5/12</text>
    <path class="s-line-accent" d="M220 72 L280 120"/>
    <text class="s-small" x="250" y="84" text-anchor="middle">VM</text>
    <path class="s-line" d="M280 190 L220 222"/>
    <text class="s-small" x="250" y="228" text-anchor="middle">tire</text>
    <rect class="s-warm" x="500" y="95" width="160" height="110" rx="10"/>
    <text class="s-title" x="580" y="122" text-anchor="middle">Copie 3</text>
    <text class="s-small" x="580" y="142" text-anchor="middle">stockage objet S3</text>
    <text class="s-small" x="580" y="162" text-anchor="middle">restic, chiffré</text>
    <text class="s-small" x="580" y="182" text-anchor="middle">verrouillé 30 jours</text>
    <path class="s-line-accent" d="M460 150 H500"/>
    <rect class="s-ok" x="20" y="270" width="640" height="44" rx="8"/>
    <text class="s-text" x="340" y="290" text-anchor="middle">Chaque matin : résultat de chaque tâche remonté à SRV-SUP01 (Zabbix)</text>
    <text class="s-small" x="340" y="306" text-anchor="middle">alerte si échec ou si aucun résultat depuis 26 h</text>
  </svg>
  <figcaption>Trois outils complémentaires alimentent SRV-SAV01, qui envoie une copie chiffrée et verrouillée hors site ; la supervision vérifie chaque tâche.</figcaption>
</figure>
<p>L'architecture proposée à la direction combine les outils selon leurs forces :</p>
<ol>
  <li><strong>Les VM</strong> de <code>SRV-HV01</code> sont sauvegardées au niveau de l'hyperviseur par une suite d'entreprise (Veeam dans l'option retenue), avec cohérence applicative, vers le référentiel de <code>SRV-SAV01</code>, de 21 h à 5 h.</li>
  <li><strong>Les DC</strong> font en plus une sauvegarde quotidienne de l'état du système par WSB sur un volume dédié.</li>
  <li><strong>Les données de <code>SRV-LNX01</code></strong> sont tirées par rsnapshot, ce qui donne des versions lisibles sans outil particulier et des restaurations de fichiers immédiates.</li>
  <li><strong>La copie hors site</strong> est faite par restic vers un stockage objet verrouillé, ce qui satisfait les critères « hors site » et « immuable » de la règle 3-2-1-1-0.</li>
  <li><strong>Microsoft 365</strong> est couvert par une offre dédiée, choisie après comparaison des coûts.</li>
</ol>
<h3>Vérifier chaque matin</h3>
<p>Une sauvegarde dont personne ne lit le résultat a la valeur d'une sauvegarde jamais faite. Le contrôle doit être automatique et porter sur deux questions : la dernière tâche a-t-elle réussi, et date-t-elle bien de la nuit dernière ? Le second point est essentiel : une tâche qui ne s'exécute plus (planification désactivée, serveur éteint) ne produit aucun échec, seulement un silence. Exemple de vérification sur un serveur Windows, utilisable par un agent de supervision ou une tâche planifiée :</p>
<pre><code class="lang-powershell"># Contrôle-SauvegardeWSB.ps1 : code de sortie 0 si la dernière sauvegarde a réussi il y a moins de 26 heures
$resume = Get-WBSummary
$ageHeures = ((Get-Date) - $resume.LastSuccessfulBackupTime).TotalHours
if ($resume.LastBackupResultHR -ne 0) {
    Write-Output "CRITIQUE : dernière sauvegarde en échec (code $($resume.LastBackupResultHR))"
    exit 2
}
if ($ageHeures -gt 26) {
    Write-Output ("CRITIQUE : aucune sauvegarde réussie depuis {0:N0} heures" -f $ageHeures)
    exit 2
}
Write-Output ("OK : dernière sauvegarde réussie le {0}" -f $resume.LastSuccessfulBackupTime)
exit 0</code></pre>
<p>Côté Linux, le script rsync de la section 2 renvoie déjà un code de sortie exploitable, et rsnapshot comme restic renvoient un code non nul en cas d'échec. Ces résultats sont envoyés au serveur de supervision <code>SRV-SUP01</code> : la mécanique (agent, éléments, déclencheurs, contrôle de fraîcheur) est présentée en m14-c03, la conception des alertes en m14-c04. Les rapports par courriel des outils restent utiles, mais ne suffisent pas : on finit toujours par ne plus les lire.</p>

<div class="callout cas"><strong>Cas réel</strong><p>Une PME industrielle utilisait un script rsync maison qui poussait chaque nuit les données de son serveur Linux vers un NAS, avec un compte disposant des droits d'écriture et de suppression. Lors d'une intrusion, l'attaquant a trouvé la clé SSH dans le dossier du compte root, s'est connecté au NAS et a supprimé les copies avant de chiffrer le serveur. La reconstruction a été possible uniquement grâce à des disques externes que la comptable emportait chaque vendredi. L'architecture a été refaite sur le modèle présenté ici : le serveur de sauvegarde tire les données avec une clé restreinte, la copie externe est chiffrée par un outil versionné et le stockage distant refuse les suppressions pendant trente jours.</p></div>

<h2>Conclusion</h2>
<p>Aucun outil ne fait tout. La Sauvegarde Windows Server, gratuite et intégrée, protège l'état du système et permet une restauration à nu, mais ne conserve qu'une version sur un partage réseau. rsync, avec <code>--link-dest</code>, et rsnapshot donnent des versions lisibles et peu coûteuses, de préférence en mode tiré. restic et BorgBackup ajoutent la déduplication et le chiffrement pour la copie hors site, à condition que l'immutabilité soit imposée côté stockage. Les suites d'entreprise comme Veeam ou Proxmox Backup Server centralisent, accélèrent les restaurations et vérifient les sauvegardes. Dans tous les cas, le résultat de chaque tâche doit être contrôlé automatiquement chaque matin. Reste l'essentiel : prouver que l'on sait restaurer, et organiser la reprise après un sinistre. C'est l'objet du chapitre m12-c04.</p>
`,
  resume: [
    "La Sauvegarde Windows Server s'installe avec Install-WindowsFeature Windows-Server-Backup et se pilote par wbadmin.msc, wbadmin ou le module WindowsServerBackup.",
    "wbadmin start backup avec -allCritical permet la restauration à nu ; -vssFull ne doit être utilisé que par un seul outil de sauvegarde par serveur.",
    "Vers un dossier partagé distant, WSB ne garde qu'une version : chaque sauvegarde écrase la précédente, même si elle échoue.",
    "L'état du système d'un DC contient NTDS.dit et SYSVOL ; une sauvegarde plus ancienne que la durée de vie des objets désactivés (180 jours par défaut) ne doit pas être restaurée.",
    "Get-WBSummary et les événements 4 (succès) et 5 (échec) du journal Microsoft-Windows-Backup/Operational permettent de contrôler WSB.",
    "rsync -a n'inclut ni -H, ni -A, ni -X ; --link-dest crée des versions complètes en liens physiques ; codes de sortie 0, 23, 24 et 30 à interpréter.",
    "Le dépôt doit tirer les données (pull) avec une clé dédiée et une clé d'hôte vérifiée (StrictHostKeyChecking=yes), pour qu'un serveur compromis ne puisse pas effacer les sauvegardes.",
    "rsnapshot automatise la rotation GFS avec des lignes retain séparées par des tabulations ; rsnapshot configtest vérifie la syntaxe.",
    "restic et BorgBackup dédupliquent et chiffrent côté client ; restic forget --keep-daily, --keep-weekly, --keep-monthly avec --prune applique la rétention, restic check vérifie le dépôt.",
    "L'immutabilité doit être imposée côté stockage (Object Lock, serveur en ajout seul), car un client qui peut purger peut aussi tout effacer.",
    "Veeam (Community Edition jusqu'à 10 instances, référentiel durci, restauration instantanée) et Proxmox Backup Server 4 (Debian 13) sont des solutions d'entreprise courantes.",
    "Microsoft 365 relève de la responsabilité partagée : corbeilles limitées dans le temps, sauvegarde dédiée nécessaire ; chaque tâche de sauvegarde est contrôlée automatiquement chaque matin."
  ],
  glossaire: [
    { terme: "Sauvegarde Windows Server (WSB)", definition: "Fonctionnalité gratuite de Windows Server qui sauvegarde volumes, fichiers, état du système et restauration à nu, au format VHDX." },
    { terme: "wbadmin", definition: "Outil en ligne de commande de la Sauvegarde Windows Server (start backup, start systemstatebackup, get versions, start recovery)." },
    { terme: "État du système", definition: "Ensemble des composants critiques d'un serveur Windows : registre, fichiers de démarrage et, sur un DC, base Active Directory et SYSVOL." },
    { terme: "Durée de vie des objets désactivés", definition: "Tombstone lifetime : durée de conservation des objets AD supprimés (180 jours par défaut), qui borne l'âge d'une sauvegarde d'annuaire restaurable." },
    { terme: "rsync", definition: "Outil de copie et de synchronisation de fichiers qui ne transfère que les différences, en local ou à travers SSH." },
    { terme: "Lien physique (hard link)", definition: "Entrée de répertoire supplémentaire qui pointe vers les mêmes données sur le disque, sans les dupliquer." },
    { terme: "--link-dest", definition: "Option de rsync qui remplace les fichiers inchangés par des liens physiques vers une copie précédente." },
    { terme: "Mode tiré (pull)", definition: "Organisation où le serveur de sauvegarde se connecte à la source pour lire les données, sans que la source ait accès au dépôt." },
    { terme: "rsnapshot", definition: "Outil qui automatise des copies versionnées par rsync et liens physiques avec une rotation à plusieurs niveaux." },
    { terme: "restic", definition: "Logiciel libre de sauvegarde dédupliquée et chiffrée côté client, compatible avec de nombreuses destinations dont le stockage objet S3." },
    { terme: "BorgBackup", definition: "Logiciel libre de sauvegarde dédupliquée, compressée et chiffrée, utilisé en local ou à travers SSH." },
    { terme: "Ajout seul (append-only)", definition: "Mode d'un dépôt qui accepte de nouvelles données mais refuse les suppressions et modifications demandées par le client." },
    { terme: "Référentiel durci", definition: "Serveur Linux de sauvegarde, dans Veeam, dont les fichiers sont rendus immuables pendant la période de rétention." },
    { terme: "Restauration instantanée", definition: "Démarrage d'une VM directement depuis sa sauvegarde, avant sa migration vers le stockage de production." },
    { terme: "Proxmox Backup Server", definition: "Serveur de sauvegarde libre de l'éditeur Proxmox, à déduplication par blocs, vérification et synchronisation distante." },
    { terme: "Responsabilité partagée", definition: "Principe selon lequel le fournisseur cloud assure la disponibilité du service, le client restant responsable de la protection de ses données." }
  ],
  videos: [
    { type: "recherche", titre: "sauvegarde Windows Server wbadmin tutoriel", detail: "Installer la fonctionnalité, programmer une sauvegarde et restaurer un fichier ou l'état du système." },
    { type: "recherche", titre: "rsync sauvegarde incrémentielle link-dest", detail: "Démonstrations de sauvegardes versionnées par liens physiques sous Linux." },
    { type: "recherche", titre: "restic sauvegarde chiffrée tutoriel français", detail: "Initialiser un dépôt, sauvegarder, appliquer une rétention et restaurer avec restic." },
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels en français sur Veeam Backup & Replication, la Sauvegarde Windows Server et Proxmox Backup Server." },
    { type: "recherche", titre: "Proxmox Backup Server installation configuration", detail: "Mettre en place PBS et y sauvegarder les VM d'un hôte Proxmox VE, idéal pour un laboratoire." },
    { type: "chaine", titre: "Xavki", detail: "Vidéos francophones sur l'administration Linux, dont rsync et les outils de sauvegarde en ligne de commande." }
  ]
});

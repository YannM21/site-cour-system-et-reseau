COURSE.registerChapter({
  id: "m10-c06",
  objectifs: [
    "Organiser un serveur de fichiers d'entreprise : volumes, arborescence, partages et droits NTFS selon AGDLP",
    "Mettre en place des dossiers personnels sécurisés pour la redirection de dossiers",
    "Créer un espace de noms DFS de domaine et expliquer le mécanisme des références",
    "Expliquer le fonctionnement et les limites de la réplication DFS (DFSR)",
    "Configurer des quotas et des filtres de fichiers avec le Gestionnaire de ressources du serveur de fichiers (FSRM)",
    "Activer les clichés instantanés et gérer les fichiers ouverts d'un partage"
  ],
  prerequis: [
    "Chapitre m09-c06 : protocole SMB, création d'un partage, énumération basée sur l'accès",
    "Chapitre m10-c04 : groupes GG_ et DL_ et méthode AGDLP",
    "Chapitre m10-c05 : GPO de lecteurs réseau et de redirection de dossiers",
    "Chapitre m02-c02 : droits NTFS, héritage et icacls"
  ],
  cours: `
<h2>Introduction : le serveur que tout le monde utilise</h2>
<p>Le serveur de fichiers est le serveur le plus visible d'une PME : quand il ralentit ou qu'un droit est mal placé, le téléphone du helpdesk sonne dans la minute. Chez Transports Durand, c'est <code>SRV-FIC01</code> (10.10.10.20, Windows Server 2025, membre du domaine et rangé dans l'UO <code>Serveurs</code>). Le protocole SMB et la création d'un partage ont été vus en m09-c06, les droits NTFS en m02-c02 et la méthode AGDLP en m10-c04. Ce chapitre assemble ces briques en un service complet et y ajoute trois outils propres à Windows Server : l'<strong>espace de noms DFS</strong>, qui découple les chemins des serveurs, la <strong>réplication DFS</strong>, qui copie des dossiers entre serveurs, et le <strong>Gestionnaire de ressources du serveur de fichiers</strong> (FSRM), qui maîtrise l'occupation des disques.</p>

<h2>1. Organiser SRV-FIC01</h2>
<h3>Les volumes et les rôles</h3>
<p>Le système est sur <code>C:</code> ; les données sont sur un volume séparé <code>D:</code>, formaté en NTFS. Cette séparation n'est pas une coquetterie : un volume de données plein ne bloque pas le système, les données se sauvegardent et se restaurent indépendamment (m12), et les quotas et clichés instantanés se règlent par volume. Le système de fichiers ReFS existe aussi sous Windows Server 2025, mais NTFS reste le choix habituel pour un serveur de fichiers généraliste, car il prend en charge toutes les fonctions utilisées dans ce chapitre.</p>
<pre><code class="lang-powershell"># Sur SRV-FIC01, ou à distance avec -ComputerName SRV-FIC01
Install-WindowsFeature -Name FS-FileServer, FS-Resource-Manager, FS-DFS-Namespace, FS-DFS-Replication &#96;
    -IncludeManagementTools</code></pre>
<h3>L'arborescence et les droits</h3>
<p>Un serveur de fichiers bien tenu repose sur une règle : <strong>un dossier de premier niveau par population ayant des droits différents</strong>, avec les droits posés à ce niveau et hérités en dessous. On évite les droits posés à la main au cinquième niveau de l'arborescence, invisibles et impossibles à auditer.</p>
<pre class="schema">D:&#92;Partages                        Admins du domaine : CT   SYSTEM : CT   (héritage coupé)
 +-- Commun        partage Commun        DL_Partage-Commun_RW         : Modifier
 +-- Compta        partage Compta        DL_Partage-Compta_RW         : Modifier
 |                                       DL_Partage-Compta_R          : Lire et exécuter
 +-- Direction     partage Direction     DL_Partage-Direction_RW      : Modifier
 +-- Exploitation  partage Exploitation  DL_Partage-Exploitation_RW   : Modifier
 +-- Perso         partage Perso$        dossiers personnels (section 2)

 Autorisations de PARTAGE : Utilisateurs du domaine : Modifier ; Admins du domaine : Contrôle total
 Énumération basée sur l'accès (ABE) activée sur chaque partage
 CT = Contrôle total</pre>
<p>Les autorisations de partage restent larges et les droits NTFS font le tri, comme vu en m09-c06. Le partage <code>Compta</code> existe déjà ; les autres se créent avec la même méthode :</p>
<pre><code class="lang-powershell">$racine = 'D:&#92;Partages'

# Racine : héritage coupé, seuls les administrateurs et le système
New-Item -Path $racine -ItemType Directory -Force | Out-Null
icacls $racine /inheritance:r /grant:r 'DURAND&#92;Admins du domaine:(OI)(CI)F' '*S-1-5-18:(OI)(CI)F'

foreach ($nom in 'Commun', 'Direction', 'Exploitation') {
    $chemin = Join-Path $racine $nom
    New-Item -Path $chemin -ItemType Directory -Force | Out-Null
    icacls $chemin /grant "DURAND&#92;DL_Partage-$($nom)_RW:(OI)(CI)M"
    New-SmbShare -Name $nom -Path $chemin -FolderEnumerationMode AccessBased &#96;
        -ChangeAccess 'DURAND&#92;Utilisateurs du domaine' -FullAccess 'DURAND&#92;Admins du domaine'
}</code></pre>
<p>Le groupe <code>SYSTEM</code> est désigné par son SID <code>*S-1-5-18</code> : cette forme fonctionne quelle que soit la langue du serveur, alors que les noms des comptes intégrés sont traduits (<em>Système</em>, <em>CREATEUR PROPRIETAIRE</em> sur un système français). Les groupes <code>DL_Partage-Commun_RW</code>, <code>DL_Partage-Direction_RW</code> et <code>DL_Partage-Exploitation_RW</code> ont été créés selon le modèle de m10-c04, et les groupes globaux correspondants y ont été ajoutés (<code>GG_Exploitation</code> dans <code>DL_Partage-Exploitation_RW</code>, tous les groupes de service dans <code>DL_Partage-Commun_RW</code>).</p>
<div class="callout tip"><strong>Contrôler les droits effectifs</strong><p>Pour répondre à « pourquoi Sandrine n'a-t-elle pas accès au dossier Exploitation ? », ouvrez les propriétés du dossier, onglet <em>Sécurité</em>, <em>Avancé</em>, onglet <em>Accès effectif</em>, et choisissez l'utilisateur : Windows calcule ses droits à partir de tous ses groupes. Vérifiez ensuite l'appartenance avec <code>Get-ADPrincipalGroupMembership s.bernard</code>, et rappelez-vous qu'un ajout récent à un groupe exige une nouvelle ouverture de session.</p></div>

<h2>2. Les dossiers personnels</h2>
<p>Chaque salarié dispose d'un dossier personnel sur le serveur, cible de la redirection du dossier <em>Documents</em> configurée en m10-c05. Ces dossiers vivent sous <code>D:&#92;Partages&#92;Perso</code>, publiés par un partage caché <code>Perso$</code> (le <code>$</code> final le masque dans l'exploration du réseau, sans le protéger : la sécurité vient des droits NTFS).</p>
<p>Le point délicat est la racine : chaque utilisateur doit pouvoir y <strong>créer son propre dossier</strong>, sans voir ni ouvrir ceux des autres. On applique la configuration recommandée par Microsoft pour la redirection de dossiers :</p>
<table>
  <thead><tr><th>Compte</th><th>Droit</th><th>S'applique à</th></tr></thead>
  <tbody>
    <tr><td>Admins du domaine, SYSTEM</td><td>Contrôle total</td><td>ce dossier, sous-dossiers et fichiers</td></tr>
    <tr><td>CREATEUR PROPRIETAIRE (<code>*S-1-3-0</code>)</td><td>Contrôle total</td><td>sous-dossiers et fichiers seulement</td></tr>
    <tr><td>Utilisateurs du domaine</td><td>Lister le dossier, créer des dossiers</td><td>ce dossier seulement</td></tr>
  </tbody>
</table>
<pre><code class="lang-powershell">$perso = 'D:&#92;Partages&#92;Perso'
New-Item -Path $perso -ItemType Directory -Force | Out-Null
icacls $perso /inheritance:r /grant:r &#96;
    'DURAND&#92;Admins du domaine:(OI)(CI)F' &#96;
    '*S-1-5-18:(OI)(CI)F' &#96;
    '*S-1-3-0:(OI)(CI)(IO)F' &#96;
    'DURAND&#92;Utilisateurs du domaine:(RX,AD)'

New-SmbShare -Name 'Perso$' -Path $perso -FolderEnumerationMode AccessBased &#96;
    -FullAccess 'DURAND&#92;Utilisateurs du domaine'</code></pre>
<p>Le droit <code>AD</code> (<em>ajout de données</em>, qui vaut pour un dossier « créer des sous-dossiers »), sans indicateur d'héritage, ne s'applique qu'à la racine. Quand la redirection crée le dossier de <code>j.martin</code>, l'entrée <em>CREATEUR PROPRIETAIRE</em> lui donne le contrôle total sur son seul dossier. Par défaut, la redirection de dossiers accorde d'ailleurs à l'utilisateur des droits exclusifs sur son dossier : les administrateurs n'y ont plus accès sans en prendre possession, ce qui protège la confidentialité et se paie au moment des dépannages. L'option se règle dans la GPO.</p>
<p>Une alternative plus ancienne consiste à renseigner l'attribut « dossier de base » du compte, qui connecte un lecteur à l'ouverture de session : <code>Set-ADUser j.martin -HomeDrive 'H:' -HomeDirectory '&#92;&#92;SRV-FIC01&#92;Perso$&#92;j.martin'</code>. Avec la redirection de dossiers, elle n'est plus nécessaire.</p>

<h2>3. L'espace de noms DFS</h2>
<h3>Le problème</h3>
<p>Si les lecteurs réseau, les raccourcis et les applications pointent vers <code>&#92;&#92;SRV-FIC01&#92;Compta</code>, le nom du serveur est gravé partout. Le jour où l'on remplace le serveur, où l'on déplace l'Exploitation vers un serveur plus récent, il faut retrouver et modifier chaque chemin, et il en reste toujours un dans une macro Excel ou un logiciel métier.</p>
<h3>Le principe</h3>
<p>Un <strong>espace de noms DFS</strong> (<em>DFS Namespaces</em>, DFSN) présente une arborescence virtuelle de dossiers, sous un nom indépendant des serveurs : <code>&#92;&#92;ad.durand-transports.example&#92;Partages&#92;Compta</code>. Chaque dossier de l'espace de noms pointe vers une ou plusieurs <strong>cibles</strong>, de vrais partages. Le client qui ouvre le chemin reçoit une <strong>référence</strong> (<em>referral</em>) lui indiquant la cible, puis il se connecte directement à celle-ci : l'espace de noms ne transporte aucune donnée.</p>
<figure class="schema">
  <svg viewBox="0 0 640 290" role="img" aria-label="Fonctionnement d'un espace de noms DFS de domaine pour Transports Durand">
    <rect class="s-accent" x="10" y="110" width="150" height="70" rx="10"/>
    <text class="s-text" x="85" y="140" text-anchor="middle">PC-SIE-012</text>
    <text class="s-small" x="85" y="160" text-anchor="middle">lecteur S:</text>
    <rect class="s-warm" x="240" y="20" width="200" height="90" rx="10"/>
    <text class="s-text" x="340" y="46" text-anchor="middle">Serveurs d'espace de noms</text>
    <text class="s-small" x="340" y="68" text-anchor="middle">SRV-FIC01 et SRV-DC01</text>
    <text class="s-small" x="340" y="88" text-anchor="middle">racine Partages</text>
    <rect class="s-ok" x="240" y="190" width="200" height="80" rx="10"/>
    <text class="s-text" x="340" y="218" text-anchor="middle">Cible : partage réel</text>
    <text class="s-small" x="340" y="240" text-anchor="middle">&#92;&#92;SRV-FIC01&#92;Compta</text>
    <rect class="s-box" x="480" y="20" width="150" height="90" rx="10"/>
    <text class="s-small" x="555" y="46" text-anchor="middle">Annuaire AD</text>
    <text class="s-small" x="555" y="66" text-anchor="middle">configuration de</text>
    <text class="s-small" x="555" y="86" text-anchor="middle">l'espace de noms</text>
    <path class="s-line-accent" d="M160 125 L240 70"/>
    <text class="s-small" x="120" y="80">1. ouvrir &#92;&#92;ad...&#92;Partages&#92;Compta</text>
    <path class="s-line" d="M240 90 L160 145"/>
    <text class="s-small" x="200" y="132">2. référence</text>
    <path class="s-line-accent" d="M160 165 L240 225"/>
    <text class="s-small" x="120" y="215">3. accès direct SMB</text>
    <path class="s-line" d="M440 65 H480"/>
  </svg>
  <figcaption>Le client obtient une référence auprès d'un serveur d'espace de noms, la conserve en cache, puis dialogue directement avec le partage cible. Un espace de noms de domaine est décrit dans l'annuaire : plusieurs serveurs peuvent l'héberger, ce qui le rend tolérant à la panne de l'un d'eux.</figcaption>
</figure>
<p>Il existe deux types d'espaces de noms. Un espace de noms <strong>autonome</strong> porte le nom d'un serveur (<code>&#92;&#92;SRV-FIC01&#92;Partages</code>) : on retombe sur le problème initial. Un espace de noms <strong>de domaine</strong> porte le nom du domaine (<code>&#92;&#92;ad.durand-transports.example&#92;Partages</code>), sa configuration est stockée dans l'annuaire et il peut être hébergé par plusieurs serveurs : c'est le choix de Transports Durand, en mode Windows Server 2008 (<code>DomainV2</code>), qui autorise l'énumération basée sur l'accès dans l'espace de noms et un grand nombre de dossiers.</p>
<h3>La mise en œuvre</h3>
<pre><code class="lang-powershell"># 1. Sur chaque serveur d'espace de noms : le rôle et le dossier racine partagé
Install-WindowsFeature -Name FS-DFS-Namespace -IncludeManagementTools
New-Item -Path 'C:&#92;DFSRoots&#92;Partages' -ItemType Directory -Force | Out-Null
New-SmbShare -Name 'Partages' -Path 'C:&#92;DFSRoots&#92;Partages' -ReadAccess 'Tout le monde'

# 2. Créer l'espace de noms de domaine, puis ajouter le second serveur
New-DfsnRoot -Path '&#92;&#92;ad.durand-transports.example&#92;Partages' &#96;
    -TargetPath '&#92;&#92;SRV-FIC01&#92;Partages' -Type DomainV2 -EnableAccessBasedEnumeration $true
New-DfsnRootTarget -Path '&#92;&#92;ad.durand-transports.example&#92;Partages' -TargetPath '&#92;&#92;SRV-DC01&#92;Partages'

# 3. Un dossier de l'espace de noms par partage réel
foreach ($nom in 'Commun', 'Compta', 'Direction', 'Exploitation') {
    New-DfsnFolder -Path "&#92;&#92;ad.durand-transports.example&#92;Partages&#92;$nom" -TargetPath "&#92;&#92;SRV-FIC01&#92;$nom"
}

Get-DfsnFolderTarget -Path '&#92;&#92;ad.durand-transports.example&#92;Partages&#92;Compta'</code></pre>
<p>La racine <code>&#92;&#92;SRV-FIC01&#92;Partages</code> mentionnée dans les exemples des chapitres précédents est ce partage racine de l'espace de noms ; les utilisateurs, eux, n'emploient que le nom de domaine. Le compte <em>Tout le monde</em> s'écrit <em>Everyone</em> sur un système anglais ; la lecture seule suffit, car les dossiers de la racine ne contiennent aucun fichier. La console <em>Gestion du système de fichiers distribués DFS</em> (<code>dfsmgmt.msc</code>) offre les mêmes opérations par assistant.</p>
<p>Le jour où l'Exploitation déménage vers un autre serveur, on copie les données (avec <code>robocopy /MIR /COPYALL</code>, qui conserve les droits NTFS), on ajoute la nouvelle cible, on désactive l'ancienne, puis on la supprime : les postes suivent sans aucune modification des GPO de m10-c05. Côté client, la référence est gardée en cache (par défaut 1 800 secondes pour un dossier, 300 secondes pour la racine) ; un poste qui pointe encore vers l'ancienne cible se corrige en se reconnectant ou en vidant le cache.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Une coopérative agricole remplace un serveur de fichiers de 2012 par un serveur neuf. Quinze ans de raccourcis, de liaisons entre classeurs Excel et de chemins configurés dans le logiciel de comptabilité pointent vers <code>&#92;&#92;SERVEUR2012&#92;Donnees</code>. La migration, prévue sur un week-end, déborde sur deux semaines de corrections au cas par cas. Pour le serveur suivant, le prestataire a d'abord créé un espace de noms de domaine et migré progressivement les chemins vers lui, service par service, pendant que l'ancien serveur tournait encore. Le changement de matériel suivant s'est fait en une soirée, en changeant les cibles. Retenez : on ne publie jamais aux utilisateurs un chemin qui contient le nom d'un serveur.</p></div>

<h2>4. La réplication DFS</h2>
<h3>Le principe</h3>
<p>La <strong>réplication DFS</strong> (DFSR, <em>DFS Replication</em>) maintient synchronisé le contenu d'un dossier entre plusieurs serveurs. Elle est <strong>multi-maîtres</strong> : une modification faite sur n'importe quel membre est répliquée vers les autres. Elle ne transmet que les changements, grâce à la compression différentielle à distance (RDC, <em>Remote Differential Compression</em>) qui n'envoie que les blocs modifiés d'un gros fichier, et elle peut être planifiée et limitée en bande passante, ce qui la destine aux liaisons inter-sites. C'est elle qui réplique le dossier <code>SYSVOL</code> entre contrôleurs de domaine (m10-c07).</p>
<p>Associée à un espace de noms, elle permet de proposer plusieurs cibles synchronisées pour un même dossier : si l'agence de Grenoble recevait un jour son propre serveur de fichiers, le dossier <code>Exploitation</code> pourrait y être répliqué, et les postes grenoblois, rattachés au site <code>GRENOBLE-AGENCE</code> (m10-c03), recevraient en priorité la référence de la cible de leur site.</p>
<h3>Les limites</h3>
<ul>
  <li><strong>La réplication n'est pas une sauvegarde</strong> : un fichier supprimé ou chiffré par un rançongiciel sur un membre est supprimé ou chiffré sur tous les autres quelques secondes plus tard. La sauvegarde reste indispensable (m12).</li>
  <li><strong>Pas de verrouillage entre serveurs</strong> : si deux personnes modifient le même fichier sur deux membres différents avant réplication, la dernière écriture l'emporte et l'autre version est mise de côté dans un dossier caché de conflits (<code>DfsrPrivate&#92;ConflictAndDeleted</code>). DFSR convient aux données lues partout et modifiées à un seul endroit, pas aux fichiers édités simultanément sur deux sites.</li>
  <li><strong>Une zone de transit</strong> (<em>staging</em>) dimensionnée trop petite ralentit fortement la réplication des gros fichiers ; on la dimensionne au moins à la taille cumulée des plus gros fichiers du dossier.</li>
</ul>
<p>La mise en œuvre se fait par l'assistant <em>Nouveau groupe de réplication</em> de <code>dfsmgmt.msc</code>, ou avec les cmdlets du module DFSR : <code>New-DfsReplicationGroup</code>, <code>New-DfsReplicatedFolder</code>, <code>Add-DfsrMember</code>, <code>Add-DfsrConnection</code> et <code>Set-DfsrMembership</code> (qui fixe le chemin local du dossier sur chaque membre et désigne le <strong>membre principal</strong>, dont le contenu fait autorité lors de la synchronisation initiale). L'état se contrôle avec <code>Get-DfsrBacklog</code>, qui compte les fichiers en attente de réplication entre deux membres.</p>
<div class="callout warn"><strong>Le membre principal</strong><p>Lors de la première synchronisation, le contenu du membre principal l'emporte sur celui des autres membres en cas de différence. Si vous désignez par erreur comme principal un serveur dont le dossier est vide ou ancien, les fichiers plus récents des autres membres sont remplacés. Vérifiez deux fois avant de valider l'assistant, et disposez d'une sauvegarde récente.</p></div>

<h2>5. Maîtriser l'espace disque avec FSRM</h2>
<h3>Quotas NTFS et quotas FSRM</h3>
<p>Windows propose deux mécanismes de quotas qu'il ne faut pas confondre :</p>
<table>
  <thead><tr><th>Critère</th><th>Quotas NTFS (de disque)</th><th>Quotas FSRM</th></tr></thead>
  <tbody>
    <tr><td>Portée</td><td>par utilisateur, sur tout un volume</td><td>par dossier, quel que soit le propriétaire des fichiers</td></tr>
    <tr><td>Calcul</td><td>selon le propriétaire de chaque fichier</td><td>taille réelle du dossier</td></tr>
    <tr><td>Modèles, application automatique</td><td>non</td><td>oui</td></tr>
    <tr><td>Notifications</td><td>événement dans le journal</td><td>courriel, événement, commande, rapport</td></tr>
  </tbody>
</table>
<p>Sur un serveur de fichiers d'entreprise, on utilise les quotas FSRM : leur logique par dossier correspond à l'organisation des partages. Un quota est <strong>strict</strong> (<em>hard</em>) quand il interdit d'écrire au-delà de la limite, <strong>souple</strong> (<em>soft</em>) quand il ne fait qu'alerter, ce qui sert à mesurer l'usage avant de fixer une limite.</p>
<h3>Les quotas des dossiers personnels</h3>
<p>Chaque dossier personnel est limité à 2 Go, avec un avertissement dans le journal à 85 %. Plutôt que de poser un quota sur chacun des cinquante dossiers, on crée un <strong>modèle</strong> et un <strong>quota automatique</strong> sur <code>D:&#92;Partages&#92;Perso</code> : il s'applique à chaque sous-dossier existant et à chaque nouveau sous-dossier créé par la redirection.</p>
<pre><code class="lang-powershell">$action = New-FsrmAction -Type Event -EventType Warning &#96;
    -Body 'Le dossier [Quota Path] a atteint [Quota Threshold] % de son quota.'
$seuil = New-FsrmQuotaThreshold -Percentage 85 -Action $action

New-FsrmQuotaTemplate -Name 'Perso-2Go' -Size 2GB -Threshold $seuil
New-FsrmAutoQuota -Path 'D:&#92;Partages&#92;Perso' -Template 'Perso-2Go'

# Quota souple sur le dossier commun : on mesure avant de limiter
New-FsrmQuota -Path 'D:&#92;Partages&#92;Commun' -Size 100GB -SoftLimit

Get-FsrmQuota | Format-Table Path, Size, Usage, SoftLimit</code></pre>
<p>Les textes entre crochets sont des variables que FSRM remplace dans le message. Les notifications par courriel exigent de déclarer un serveur SMTP dans les options de FSRM (<code>Set-FsrmSetting -SmtpServer</code>) ; l'événement dans le journal suffit si le serveur est supervisé (m14). Le <code>Usage</code> affiché montre l'occupation réelle : c'est la première source pour répondre à « le serveur est plein, qui consomme ? ».</p>
<h3>Les filtres de fichiers</h3>
<p>Un <strong>filtre de fichiers</strong> (<em>file screen</em>) interdit l'enregistrement de certains types de fichiers dans un dossier, reconnus à leur extension. Sur le dossier commun, Transports Durand interdit les exécutables et les scripts, qui n'ont rien à y faire et seraient un vecteur de propagation :</p>
<pre><code class="lang-powershell">New-FsrmFileGroup -Name 'Executables-Durand' &#96;
    -IncludePattern @('*.exe', '*.msi', '*.bat', '*.cmd', '*.ps1', '*.vbs', '*.js')
New-FsrmFileScreen -Path 'D:&#92;Partages&#92;Commun' -IncludeGroup 'Executables-Durand' -Active</code></pre>
<p>Le filtre créé par <code>New-FsrmFileScreen</code> est actif par défaut : il bloque l'écriture, et <code>-Active</code> ne fait que le préciser. Pour un filtre <strong>passif</strong>, qui ne fait que journaliser et permet de tester l'impact avant de bloquer, on écrit <code>-Active:$false</code>. FSRM fournit des groupes de fichiers et des modèles prédéfinis, mais leurs noms sont traduits selon la langue du serveur : créer ses propres groupes rend les scripts portables. Le filtrage par extension se contourne en renommant un fichier : c'est une mesure d'hygiène, pas une protection contre un attaquant déterminé. Certaines entreprises l'emploient aussi pour détecter des extensions typiques de rançongiciels, en complément des vraies protections vues en m13-c02.</p>
<h3>Les rapports</h3>
<p>FSRM génère des <strong>rapports de stockage</strong> planifiés ou à la demande : fichiers volumineux, fichiers dupliqués, fichiers non consultés depuis longtemps, utilisation par propriétaire. Ils transforment la discussion « il faut acheter des disques » en « voici 80 Go de vidéos personnelles et 40 Go de doublons ».</p>
<div class="callout cas"><strong>Cas réel</strong><p>Dans un cabinet d'expertise comptable, un quota strict de 200 Go posé sur le dossier des clients bloque l'enregistrement des fichiers le 30 avril, en pleine période de liasses fiscales : les collaborateurs reçoivent un message d'espace disque insuffisant alors que le volume a encore 1 To de libre, et le helpdesk perd une heure à chercher une panne de disque. Le quota avait été posé deux ans plus tôt sans seuil d'alerte. Désormais, chaque quota strict comporte un avertissement à 85 % envoyé à l'équipe informatique, et les quotas des dossiers de production sont souples, réservant les quotas stricts aux dossiers personnels.</p></div>

<h2>6. Les clichés instantanés et l'exploitation courante</h2>
<h3>Les versions précédentes</h3>
<p>Les <strong>clichés instantanés de dossiers partagés</strong> (<em>Shadow Copies</em>, fondés sur le service VSS) photographient un volume à heures fixes. L'utilisateur qui a écrasé un fichier fait un clic droit, <em>Propriétés</em>, onglet <em>Versions précédentes</em>, et restaure lui-même la version de midi, sans appeler le helpdesk. On les active par volume, dans les propriétés de <code>D:</code>, onglet <em>Clichés instantanés</em>, avec par défaut deux clichés par jour en semaine (7 h et 12 h) et une zone de stockage limitée en taille : les clichés les plus anciens sont supprimés automatiquement. Ce n'est pas une sauvegarde : les clichés sont sur le même disque que les données et disparaissent avec lui (m12).</p>
<h3>Les fichiers ouverts</h3>
<p>« Le fichier est verrouillé par un autre utilisateur » : le classeur des tournées est resté ouvert sur le poste d'un collègue parti en congé. Depuis le serveur, on identifie et on ferme la session de fichier :</p>
<pre><code class="lang-powershell">Get-SmbOpenFile | Where-Object Path -like '*tournees*' |
    Format-Table ClientUserName, ClientComputerName, Path

Get-SmbOpenFile | Where-Object Path -like '*tournees*' | Close-SmbOpenFile -Force

Get-SmbSession | Format-Table ClientUserName, ClientComputerName, NumOpens</code></pre>
<p>Fermer un fichier ouvert fait perdre les modifications non enregistrées de l'autre utilisateur : prévenez-le ou son responsable avant, et tracez l'action dans le ticket. La console <em>Gestion de l'ordinateur</em>, nœud <em>Dossiers partagés</em>, <em>Fichiers ouverts</em>, permet la même opération à la souris.</p>

<h2>Conclusion</h2>
<p><code>SRV-FIC01</code> est maintenant un serveur de fichiers d'entreprise : une arborescence simple dont les droits suivent AGDLP, des dossiers personnels cloisonnés, un espace de noms de domaine qui rend les chemins indépendants des serveurs, des quotas et des filtres qui maîtrisent l'espace disque, et des clichés instantanés qui permettent aux utilisateurs de réparer leurs erreurs. La réplication DFS est prête à servir si l'entreprise s'étend. Au chapitre m10-c07, vous apprendrez à surveiller et à réparer l'annuaire sur lequel repose tout cet édifice.</p>
`,
  resume: [
    "Données sur un volume séparé (D:), rôles FS-FileServer, FS-Resource-Manager, FS-DFS-Namespace et FS-DFS-Replication.",
    "Un dossier de premier niveau par population ; droits NTFS posés à ce niveau sur des groupes DL_ ; autorisations de partage larges ; ABE activée.",
    "Désigner les comptes intégrés par leur SID (*S-1-5-18, *S-1-3-0) rend les commandes icacls indépendantes de la langue.",
    "Dossiers personnels : racine avec Créateur propriétaire en contrôle total sur les sous-dossiers et Utilisateurs du domaine en liste et création de dossiers sur la racine seule.",
    "Un espace de noms DFS de domaine (\\\\ad.durand-transports.example\\Partages) découple les chemins des serveurs ; le client reçoit une référence puis accède directement à la cible.",
    "On ne publie jamais aux utilisateurs un chemin contenant le nom d'un serveur.",
    "DFSR réplique un dossier en multi-maîtres avec RDC ; ce n'est pas une sauvegarde ; dernier écrivain gagnant en cas de conflit ; attention au membre principal.",
    "Quotas FSRM par dossier (strict ou souple), modèles et quotas automatiques ; quotas NTFS par utilisateur et par volume.",
    "Filtres de fichiers actifs ou passifs, groupes de fichiers personnalisés ; mesure d'hygiène contournable par renommage.",
    "Clichés instantanés : restauration en libre-service par Versions précédentes, pas une sauvegarde.",
    "Get-SmbOpenFile et Close-SmbOpenFile règlent les fichiers verrouillés, après avoir prévenu l'utilisateur."
  ],
  glossaire: [
    { terme: "Serveur de fichiers", definition: "Serveur qui publie des dossiers partagés en SMB pour les utilisateurs du domaine." },
    { terme: "Partage caché", definition: "Partage dont le nom se termine par $, absent de l'exploration du réseau mais accessible par son chemin." },
    { terme: "CREATEUR PROPRIETAIRE", definition: "Identité spéciale (S-1-3-0) remplacée, à la création d'un objet, par le compte qui l'a créé." },
    { terme: "Espace de noms DFS", definition: "Arborescence virtuelle de dossiers, sous un nom unique, dont chaque dossier pointe vers un ou plusieurs partages réels." },
    { terme: "Espace de noms de domaine", definition: "Espace de noms DFS stocké dans l'annuaire, accessible par le nom du domaine et hébergeable par plusieurs serveurs." },
    { terme: "Cible de dossier", definition: "Partage réel vers lequel pointe un dossier d'un espace de noms DFS." },
    { terme: "Référence (referral)", definition: "Réponse d'un serveur d'espace de noms indiquant au client la ou les cibles d'un chemin DFS." },
    { terme: "DFSR", definition: "DFS Replication : service de réplication multi-maîtres de dossiers entre serveurs, utilisé aussi pour SYSVOL." },
    { terme: "RDC", definition: "Remote Differential Compression : technique de DFSR qui ne transmet que les blocs modifiés d'un fichier." },
    { terme: "Membre principal", definition: "Membre DFSR dont le contenu fait autorité lors de la synchronisation initiale d'un dossier répliqué." },
    { terme: "FSRM", definition: "File Server Resource Manager : rôle de gestion des quotas par dossier, des filtres de fichiers et des rapports de stockage." },
    { terme: "Quota strict", definition: "Quota qui interdit toute écriture au-delà de la limite." },
    { terme: "Quota souple", definition: "Quota qui alerte sans bloquer, utilisé pour mesurer l'usage." },
    { terme: "Filtre de fichiers", definition: "Règle FSRM qui bloque ou journalise l'enregistrement de types de fichiers dans un dossier." },
    { terme: "Clichés instantanés", definition: "Copies ponctuelles d'un volume (VSS) permettant de restaurer les versions précédentes des fichiers." }
  ],
  videos: [
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels en français sur DFS Namespaces, DFS Replication et FSRM sous Windows Server." },
    { type: "recherche", titre: "DFS espace de noms Windows Server tutoriel", detail: "Création d'un espace de noms de domaine, de dossiers et de cibles." },
    { type: "recherche", titre: "DFS réplication Windows Server DFSR tutoriel", detail: "Groupe de réplication, membre principal et suivi du backlog." },
    { type: "recherche", titre: "FSRM quotas filtrage de fichiers Windows Server", detail: "Modèles de quotas, quotas automatiques et filtres de fichiers." },
    { type: "recherche", titre: "redirection de dossiers GPO droits NTFS dossier racine", detail: "Préparer correctement le partage des dossiers personnels." }
  ]
});

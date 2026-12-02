COURSE.registerChapter({
  id: "m11-c02",
  objectifs: [
    "Activer Hyper-V sur Windows 11 Pro ou Entreprise et sur Windows Server 2025 en vérifiant les prérequis",
    "Créer une machine virtuelle de génération 2 avec mémoire dynamique, Secure Boot et TPM virtuel, depuis le Gestionnaire Hyper-V et en PowerShell",
    "Choisir et créer le commutateur virtuel adapté (externe, interne, privé) sans couper l'accès réseau de l'hôte",
    "Utiliser à bon escient les points de contrôle standard et de production, l'export et l'import",
    "Administrer les VM en PowerShell (New-VM, Set-VMProcessor, New-VMSwitch, Checkpoint-VM, Get-VM)",
    "Décrire le rôle de la virtualisation imbriquée, du Réplica Hyper-V et du cluster de basculement"
  ],
  prerequis: [
    "Concepts de virtualisation et hyperviseurs (m11-c01)",
    "PowerShell : cmdlets, objets et pipeline (m04-c03)",
    "Windows Server : éditions, installation et rôles (m10-c01)",
    "Notions de VLAN (m07-c03)"
  ],
  cours: `
<h2>Introduction : Hyper-V, l'hyperviseur déjà présent dans vos licences</h2>
<p>Hyper-V est l'hyperviseur de Microsoft. Il est inclus dans Windows Server sans coût supplémentaire et dans les éditions Professionnel et Entreprise de Windows 11. Pour une PME déjà équipée de licences Windows Server, c'est souvent la solution de virtualisation la plus économique, et c'est celle que beaucoup d'entreprises ont adoptée en quittant VMware. Le technicien le rencontre donc très fréquemment, aussi bien sur un serveur de production que sur son propre poste pour monter un laboratoire.</p>
<p>Ce chapitre est résolument pratique : activer le rôle, créer des VM, configurer le réseau virtuel, protéger les VM par des points de contrôle et tout automatiser en PowerShell. Il s'appuie sur le chapitre m11-c01 pour les concepts et prépare le chapitre m11-c04, qui approfondit les réseaux virtuels, les VLAN et les modèles. Dans les exemples, l'hôte est <code>SRV-HV01</code> (<code>10.10.99.10</code>), l'hyperviseur Windows Server 2025 de Transports Durand.</p>

<h2>1. Activer Hyper-V</h2>
<h3>Les prérequis</h3>
<ul>
  <li>Un processeur 64 bits avec extensions de virtualisation (VT-x ou AMD-V) et traduction d'adresses de second niveau (SLAT), activées dans l'UEFI, ainsi que la prévention de l'exécution des données (DEP, bit NX ou XD) ;</li>
  <li>au moins 4 Go de mémoire, en pratique 16 Go ou plus sur un poste de laboratoire, et beaucoup plus sur un serveur ;</li>
  <li>une édition compatible : Windows 11 Professionnel, Entreprise ou Éducation (pas l'édition Famille), ou Windows Server 2025 Standard ou Datacenter.</li>
</ul>
<p>La méthode de vérification est vue en m11-c01 (Gestionnaire des tâches, <code>Get-ComputerInfo -Property "HyperV*"</code>).</p>

<h3>Sur Windows 11 Pro ou Entreprise</h3>
<p>Par l'interface graphique : <kbd>Win</kbd>+<kbd>R</kbd>, <code>optionalfeatures</code>, puis cocher « Hyper-V » (avec ses deux sous-éléments : outils d'administration et plateforme) et redémarrer. En PowerShell, dans une console ouverte en administrateur :</p>
<pre><code class="lang-powershell"># Windows 11 : active l'hyperviseur et les outils d'administration (redémarrage nécessaire)
Enable-WindowsOptionalFeature -Online -FeatureName Microsoft-Hyper-V -All</code></pre>

<h3>Sur Windows Server 2025</h3>
<p>Dans le Gestionnaire de serveur, « Ajouter des rôles et fonctionnalités », rôle « Hyper-V ». L'assistant propose de créer tout de suite un commutateur virtuel et de choisir les emplacements par défaut des fichiers : il est préférable de différer la création du commutateur (section 4) et d'indiquer un volume dédié aux VM, distinct du volume système. En PowerShell :</p>
<pre><code class="lang-powershell"># Windows Server 2025 : rôle Hyper-V, outils graphiques et module PowerShell, puis redémarrage
Install-WindowsFeature -Name Hyper-V -IncludeManagementTools -Restart

# Après le redémarrage : emplacements par défaut des VM et des disques sur un volume dédié
Set-VMHost -VirtualMachinePath "D:&#92;Hyper-V" -VirtualHardDiskPath "D:&#92;Hyper-V&#92;Disques"</code></pre>
<div class="callout info"><strong>À savoir</strong><p>Microsoft a longtemps proposé une édition gratuite et sans interface graphique, « Hyper-V Server ». La dernière version est Hyper-V Server 2019 ; il n'y a pas eu de version 2022 ni 2025. Aujourd'hui, Hyper-V s'utilise donc sur Windows Server (souvent en installation Server Core, voir m10-c01) ou sur Windows 11. Côté licences, une licence Windows Server Standard couvre l'hôte et deux VM Windows Server, une licence Datacenter un nombre illimité de VM Windows Server sur l'hôte licencié : c'est un critère de dimensionnement à faire valider avec un revendeur.</p></div>

<h3>Les outils d'administration</h3>
<ul>
  <li><strong>Le Gestionnaire Hyper-V</strong> (<code>virtmgmt.msc</code>) : la console graphique historique, qui peut gérer l'hôte local ou des hôtes distants ;</li>
  <li><strong>Windows Admin Center</strong> : une console web gratuite de Microsoft, adaptée à Server Core ;</li>
  <li><strong>le module PowerShell Hyper-V</strong> : l'outil de l'automatisation, que ce chapitre utilise abondamment ;</li>
  <li><strong>le Gestionnaire du cluster de basculement</strong> lorsque les hôtes sont en cluster (section 8).</li>
</ul>
<p>En production, on administre <code>SRV-HV01</code> à distance depuis un poste d'administration du VLAN 99 ADMIN, avec le compte <code>adm.dupont</code>, jamais en ouvrant une session sur l'hôte pour naviguer sur internet.</p>

<h2>2. Génération 1 ou génération 2 ?</h2>
<p>À la création d'une VM, Hyper-V demande sa <strong>génération</strong>, c'est-à-dire le type de matériel virtuel présenté à l'invité. Ce choix est <strong>définitif</strong> : on ne convertit pas une VM d'une génération à l'autre.</p>
<table>
  <thead><tr><th>Critère</th><th>Génération 1</th><th>Génération 2</th></tr></thead>
  <tbody>
    <tr><td>Micrologiciel</td><td>BIOS émulé</td><td>UEFI</td></tr>
    <tr><td>Démarrage</td><td>Disque IDE, table de partitions MBR</td><td>Disque SCSI, table de partitions GPT</td></tr>
    <tr><td>Secure Boot et TPM virtuel</td><td>Non</td><td>Oui</td></tr>
    <tr><td>Démarrage réseau (PXE)</td><td>Carte réseau héritée émulée seulement</td><td>Carte réseau synthétique standard</td></tr>
    <tr><td>Systèmes invités</td><td>Anciens systèmes 32 bits, systèmes exotiques</td><td>Windows 10/11, Windows Server 2012 et suivants, distributions Linux récentes</td></tr>
    <tr><td>Usage en 2026</td><td>Compatibilité uniquement</td><td>Choix par défaut</td></tr>
  </tbody>
</table>
<p>Windows 11 exige un TPM 2.0 et le démarrage sécurisé : une VM Windows 11 est donc obligatoirement de génération 2. Choisissez la génération 1 uniquement pour un système ancien qui ne sait pas démarrer en UEFI.</p>

<h2>3. Créer une machine virtuelle</h2>
<h3>Avec l'assistant du Gestionnaire Hyper-V</h3>
<p>Menu « Action », « Nouveau », « Ordinateur virtuel ». L'assistant enchaîne :</p>
<ol>
  <li><strong>Nom et emplacement</strong> : reprenez le nom d'hôte du futur serveur (<code>SRV-LNX01</code>) ; cochez « Stocker l'ordinateur virtuel à un autre emplacement » pour regrouper configuration et disques dans un dossier par VM.</li>
  <li><strong>Génération</strong> : 2.</li>
  <li><strong>Mémoire</strong> : quantité au démarrage et case « Utiliser la mémoire dynamique ».</li>
  <li><strong>Réseau</strong> : le commutateur virtuel auquel relier la carte réseau.</li>
  <li><strong>Disque dur virtuel</strong> : création d'un VHDX dynamique, taille maximale.</li>
  <li><strong>Options d'installation</strong> : fichier ISO d'installation ou démarrage réseau.</li>
</ol>
<p>L'assistant ne propose pas tous les réglages : nombre de processeurs, TPM virtuel ou modèle de démarrage sécurisé s'ajustent ensuite dans les « Paramètres » de la VM, VM arrêtée.</p>

<h3>La mémoire dynamique</h3>
<p>Avec la <strong>mémoire dynamique</strong>, Hyper-V ajuste en permanence la mémoire attribuée selon les besoins de l'invité, entre deux bornes :</p>
<ul>
  <li><strong>la mémoire de démarrage</strong> : ce que reçoit la VM au démarrage, moment où les systèmes consomment le plus ;</li>
  <li><strong>la mémoire minimale et la mémoire maximale</strong> : les bornes de l'ajustement ;</li>
  <li><strong>la mémoire tampon</strong> (en pourcentage) : la marge que Hyper-V tente de garder disponible dans l'invité ;</li>
  <li><strong>le poids de la mémoire</strong> : la priorité de la VM quand la mémoire de l'hôte vient à manquer.</li>
</ul>
<p>Elle convient bien aux serveurs d'infrastructure et aux postes de laboratoire. Elle est déconseillée pour les applications qui réservent leur mémoire au démarrage et la gèrent elles-mêmes (bases de données SQL Server, Exchange, certaines applications Java) : pour elles, on attribue une mémoire fixe, dimensionnée selon l'éditeur. Elle est également incompatible avec la virtualisation imbriquée (section 7).</p>

<h3>Processeurs, Secure Boot et TPM virtuel</h3>
<ul>
  <li><strong>Processeurs</strong> : une VM est créée avec un seul processeur virtuel par défaut. Passez à 2 pour un serveur, 2 à 4 pour un poste Windows 11 (voir m11-c01 sur les risques d'un excès de vCPU).</li>
  <li><strong>Secure Boot</strong> : activé par défaut en génération 2 avec le modèle « Microsoft Windows ». Pour un invité Linux, choisissez le modèle « Autorité de certification UEFI Microsoft » (<em>Microsoft UEFI Certificate Authority</em>), sinon le chargeur de démarrage Linux est refusé et la VM ne démarre pas.</li>
  <li><strong>TPM virtuel</strong> : nécessaire à Windows 11 et à BitLocker dans l'invité. Hyper-V protège l'état du TPM virtuel par une clé ; sur un hôte isolé, on crée une protection de clé locale.</li>
</ul>

<h3>La même création en PowerShell</h3>
<p>Voici la création complète de la VM Windows 11 de laboratoire <code>PC-SIE-001</code>, reliée au commutateur <code>LAB</code> (créé en section 4) :</p>
<pre><code class="lang-powershell">$nom = "PC-SIE-001"
$dossier = "D:&#92;Hyper-V"

# VM de génération 2, 4 Go au démarrage, nouveau disque VHDX dynamique de 80 Go
New-VM -Name $nom -Generation 2 -Path $dossier -MemoryStartupBytes 4GB &#96;
  -NewVHDPath "$dossier&#92;$nom&#92;$nom.vhdx" -NewVHDSizeBytes 80GB -SwitchName "LAB"

# Mémoire dynamique entre 2 et 8 Go, et 2 processeurs virtuels
Set-VMMemory -VMName $nom -DynamicMemoryEnabled $true -MinimumBytes 2GB -StartupBytes 4GB -MaximumBytes 8GB
Set-VMProcessor -VMName $nom -Count 2

# TPM virtuel (protection de clé locale), indispensable à Windows 11
Set-VMKeyProtector -VMName $nom -NewLocalKeyProtector
Enable-VMTPM -VMName $nom

# Lecteur DVD avec l'ISO d'installation, placé en tête de l'ordre de démarrage
Add-VMDvdDrive -VMName $nom -Path "D:&#92;ISO&#92;Win11_25H2_French_x64.iso"
Set-VMFirmware -VMName $nom -FirstBootDevice (Get-VMDvdDrive -VMName $nom)

Start-VM -Name $nom</code></pre>
<p>Pour une VM Linux, on remplace la partie TPM par le changement de modèle Secure Boot :</p>
<pre><code class="lang-powershell">Set-VMFirmware -VMName "SRV-LNX01" -SecureBootTemplate "MicrosoftUEFICertificateAuthority"</code></pre>
<div class="callout tip"><strong>Astuce de pro</strong><p>Dans la console de connexion d'une VM de génération 2, le message « Press any key to boot from CD or DVD » ne s'affiche que quelques secondes. Si vous le manquez, la VM tente le démarrage réseau puis s'arrête sur un écran d'échec. Ouvrez la console avant de démarrer la VM, ou utilisez le bouton « Ctrl+Alt+Suppr » de la console pour la réinitialiser et retenter.</p></div>

<h2>4. Les commutateurs virtuels</h2>
<p>Un <strong>commutateur virtuel</strong> (<em>virtual switch</em>) est un switch logiciel de niveau 2 intégré à Hyper-V. Les cartes réseau des VM s'y branchent comme des postes sur un switch physique (voir m07-c01 pour le fonctionnement d'un switch). Hyper-V propose trois types de commutateurs.</p>
<figure class="schema">
  <svg viewBox="0 0 660 320" role="img" aria-label="Les trois types de commutateurs virtuels Hyper-V : externe, interne et privé">
    <rect class="s-box" x="10" y="10" width="640" height="230" rx="10"/>
    <text class="s-title" x="330" y="32" text-anchor="middle">Hôte Hyper-V</text>
    <rect class="s-accent" x="30" y="60" width="180" height="40" rx="8"/>
    <text class="s-text" x="120" y="85" text-anchor="middle">Commutateur externe</text>
    <rect class="s-ok" x="30" y="130" width="80" height="40" rx="6"/>
    <text class="s-small" x="70" y="155" text-anchor="middle">VM</text>
    <rect class="s-warm" x="125" y="130" width="85" height="40" rx="6"/>
    <text class="s-small" x="167" y="148" text-anchor="middle">Système</text>
    <text class="s-small" x="167" y="163" text-anchor="middle">hôte</text>
    <path class="s-line" d="M70 130 V100 M167 130 V100"/>
    <rect class="s-accent" x="240" y="60" width="180" height="40" rx="8"/>
    <text class="s-text" x="330" y="85" text-anchor="middle">Commutateur interne</text>
    <rect class="s-ok" x="240" y="130" width="80" height="40" rx="6"/>
    <text class="s-small" x="280" y="155" text-anchor="middle">VM</text>
    <rect class="s-warm" x="335" y="130" width="85" height="40" rx="6"/>
    <text class="s-small" x="377" y="148" text-anchor="middle">Système</text>
    <text class="s-small" x="377" y="163" text-anchor="middle">hôte</text>
    <path class="s-line" d="M280 130 V100 M377 130 V100"/>
    <rect class="s-accent" x="450" y="60" width="180" height="40" rx="8"/>
    <text class="s-text" x="540" y="85" text-anchor="middle">Commutateur privé</text>
    <rect class="s-ok" x="450" y="130" width="80" height="40" rx="6"/>
    <text class="s-small" x="490" y="155" text-anchor="middle">VM</text>
    <rect class="s-ok" x="550" y="130" width="80" height="40" rx="6"/>
    <text class="s-small" x="590" y="155" text-anchor="middle">VM</text>
    <path class="s-line" d="M490 130 V100 M590 130 V100"/>
    <rect class="s-box" x="30" y="195" width="180" height="34" rx="6"/>
    <text class="s-small" x="120" y="216" text-anchor="middle">Carte réseau physique</text>
    <path class="s-line-accent" d="M120 100 V195"/>
    <path class="s-line-accent" d="M120 229 V275"/>
    <rect class="s-box" x="30" y="275" width="180" height="34" rx="6"/>
    <text class="s-small" x="120" y="296" text-anchor="middle">Réseau de l'entreprise</text>
    <text class="s-small" x="330" y="205" text-anchor="middle">VM et hôte seulement,</text>
    <text class="s-small" x="330" y="221" text-anchor="middle">pas d'accès extérieur</text>
    <text class="s-small" x="540" y="205" text-anchor="middle">VM entre elles seulement,</text>
    <text class="s-small" x="540" y="221" text-anchor="middle">hôte exclu</text>
  </svg>
  <figcaption>Le commutateur externe relie les VM au réseau physique ; le commutateur interne les relie à l'hôte ; le commutateur privé les isole entre elles.</figcaption>
</figure>
<table>
  <thead><tr><th>Type</th><th>Qui communique</th><th>Usage typique</th></tr></thead>
  <tbody>
    <tr><td>Externe</td><td>VM, hôte (si l'option est cochée) et réseau physique</td><td>Serveurs de production qui doivent être joignables par les utilisateurs</td></tr>
    <tr><td>Interne</td><td>VM et système hôte, sans accès au réseau physique</td><td>Laboratoire administré depuis l'hôte ; base d'un NAT configuré manuellement</td></tr>
    <tr><td>Privé</td><td>VM entre elles uniquement</td><td>Laboratoire totalement isolé, comme le réseau LAB du parcours</td></tr>
  </tbody>
</table>
<p>Sur Windows 11, Hyper-V crée en outre automatiquement un <strong>commutateur par défaut</strong> (<em>Default Switch</em>) : il fournit aux VM une adresse privée par DHCP et un accès sortant à internet par traduction d'adresses (NAT), sans configuration. Pratique pour une VM isolée de test, sa plage d'adresses peut changer après un redémarrage de l'hôte et ne convient pas à un laboratoire structuré. Il n'existe pas sur Windows Server.</p>
<pre><code class="lang-powershell"># Noms des cartes réseau physiques de l'hôte
Get-NetAdapter

# Commutateur externe lié à la carte « Ethernet », partagé avec le système hôte
New-VMSwitch -Name "vSwitch-Externe" -NetAdapterName "Ethernet" -AllowManagementOS $true

# Commutateur privé pour le laboratoire isolé
New-VMSwitch -Name "LAB" -SwitchType Private

# Commutateur interne
New-VMSwitch -Name "Interne-Admin" -SwitchType Internal

Get-VMSwitch</code></pre>
<pre class="terminal">PS C:&#92;&gt; Get-VMSwitch

Name            SwitchType NetAdapterInterfaceDescription
----            ---------- ------------------------------
vSwitch-Externe External   Intel(R) Ethernet Controller X710 for 10GbE SFP+
LAB             Private
Interne-Admin   Internal</pre>
<div class="callout warn"><strong>Piège classique</strong><p>À la création d'un commutateur externe, la carte physique est détachée de la pile réseau de Windows et rattachée au commutateur ; Windows reçoit à la place une carte virtuelle « vEthernet » qui doit reprendre la configuration IP. Pendant quelques secondes, l'hôte perd le réseau. Si vous êtes connecté en bureau à distance sur l'hôte, votre session est coupée, et si l'adresse IP était statique et que la reprise échoue, vous ne pouvez plus vous reconnecter. Créez le commutateur externe depuis la console physique ou une console hors bande (iDRAC, iLO), ou bien sur une carte réseau dédiée aux VM, distincte de la carte d'administration.</p></div>
<p>Chez Transports Durand, le port du commutateur physique relié à <code>SRV-HV01</code> est un <strong>trunk</strong> 802.1Q (voir m07-c03) : les VM sont placées dans le VLAN 10 SERVEURS et la carte virtuelle d'administration de l'hôte dans le VLAN 99 ADMIN. Les commandes correspondantes et la conception du réseau virtuel sont détaillées au chapitre m11-c04.</p>

<h2>5. Les points de contrôle</h2>
<p>Un <strong>point de contrôle</strong> (<em>checkpoint</em>, appelé « snapshot » dans les anciennes versions et chez les autres éditeurs) fige l'état d'une VM à un instant donné pour pouvoir y revenir. Techniquement, Hyper-V gèle le disque VHDX d'origine et dirige toutes les nouvelles écritures vers un disque de différenciation au format AVHDX. Ce mécanisme et ses risques sont approfondis au chapitre m11-c04.</p>
<h3>Point de contrôle standard ou de production</h3>
<table>
  <thead><tr><th>Critère</th><th>Standard</th><th>Production</th></tr></thead>
  <tbody>
    <tr><td>Ce qui est capturé</td><td>Disques et état complet de la mémoire et des périphériques</td><td>Disques seulement, après mise en cohérence par l'invité</td></tr>
    <tr><td>Cohérence des applications</td><td>Non garantie : une base de données peut se retrouver dans un état incohérent vis-à-vis des autres serveurs</td><td>Oui : VSS dans un invité Windows, gel du système de fichiers dans un invité Linux</td></tr>
    <tr><td>Après restauration</td><td>La VM reprend exactement où elle était, applications ouvertes</td><td>La VM redémarre comme après un arrêt propre</td></tr>
    <tr><td>Usage</td><td>Laboratoire, tests, démonstrations</td><td>Serveurs de production, avant une mise à jour</td></tr>
  </tbody>
</table>
<p>Par défaut, Hyper-V utilise des points de contrôle de production et se replie sur un point de contrôle standard si l'invité ne peut pas assurer la cohérence (services d'intégration absents, par exemple). L'option « production uniquement » empêche ce repli silencieux.</p>
<pre><code class="lang-powershell"># Type de point de contrôle : Standard, Production, ProductionOnly ou Disabled
Set-VM -Name "SRV-FIC01" -CheckpointType ProductionOnly

# Créer un point de contrôle nommé avant une intervention
Checkpoint-VM -Name "SRV-FIC01" -SnapshotName "Avant MAJ 2026-11"

# Lister les points de contrôle de toutes les VM, avec leur date
Get-VM | Get-VMSnapshot | Select-Object VMName, Name, CreationTime

# Revenir au point de contrôle si l'intervention échoue
Restore-VMSnapshot -VMName "SRV-FIC01" -Name "Avant MAJ 2026-11" -Confirm:$false

# Supprimer le point de contrôle quand l'intervention est validée : les disques sont fusionnés
Remove-VMSnapshot -VMName "SRV-FIC01" -Name "Avant MAJ 2026-11"</code></pre>
<p>Les cmdlets portent encore le mot <em>Snapshot</em> pour des raisons historiques ; les versions récentes du module proposent aussi les alias <code>Get-VMCheckpoint</code>, <code>Restore-VMCheckpoint</code> et <code>Remove-VMCheckpoint</code>.</p>
<div class="callout warn"><strong>Danger</strong><p>Un point de contrôle n'est pas une sauvegarde : il dépend du disque d'origine, stocké au même endroit. Si le volume de l'hôte est perdu, le point de contrôle l'est aussi. Un point de contrôle se crée avant une intervention et se supprime dès qu'elle est validée, en général dans les 24 à 72 heures. Ne restaurez jamais un ancien point de contrôle sur un contrôleur de domaine sans avoir lu le chapitre m11-c04.</p></div>

<div class="callout cas"><strong>Cas réel</strong><p>Chez Transports Durand, l'éditeur du logiciel de gestion des tournées livre une mise à jour majeure de sa base de données. Avant l'intervention, le technicien crée un point de contrôle de production sur la VM applicative, après avoir vérifié la veille la réussite de la sauvegarde complète vers <code>SRV-SAV01</code>. La mise à jour échoue à mi-parcours sur une erreur de schéma. Plutôt que de passer la nuit à réparer, il restaure le point de contrôle : en cinq minutes, l'application est revenue à son état de 18 h et l'éditeur peut analyser le problème à tête reposée. Deux jours plus tard, la mise à jour corrigée réussit ; le point de contrôle est supprimé le lendemain, après validation par les utilisateurs. Sans la suppression, le fichier AVHDX aurait continué de grossir indéfiniment.</p></div>

<h2>6. Export, import et administration courante en PowerShell</h2>
<h3>Exporter et importer une VM</h3>
<p>L'<strong>export</strong> copie dans un dossier la configuration de la VM, ses disques et ses points de contrôle. Il fonctionne même VM démarrée. On l'utilise pour déplacer une VM vers un autre hôte sans cluster, archiver un serveur décommissionné ou transmettre une VM de laboratoire.</p>
<pre><code class="lang-powershell"># Exporter la VM (dossier créé : E:&#92;Export&#92;SRV-SUP01)
Export-VM -Name "SRV-SUP01" -Path "E:&#92;Export"

# Sur l'hôte de destination : importer en copiant les fichiers et en générant un nouvel identifiant
$vmcx = Get-ChildItem "E:&#92;Export&#92;SRV-SUP01&#92;Virtual Machines" -Filter *.vmcx
Import-VM -Path $vmcx.FullName -Copy -GenerateNewId &#96;
  -VirtualMachinePath "D:&#92;Hyper-V" -VhdDestinationPath "D:&#92;Hyper-V&#92;SRV-SUP01"</code></pre>
<p>L'import propose trois modes : <strong>inscrire</strong> la VM sur place (les fichiers restent où ils sont), <strong>restaurer</strong> (déplacer les fichiers, même identifiant) ou <strong>copier</strong> (nouvel identifiant unique, indispensable si la VM d'origine existe encore sur le même hôte ou dans le même cluster). Une VM copiée garde le même nom d'ordinateur, le même SID Windows et la même adresse IP dans l'invité : ne la démarrez pas sur le même réseau que l'originale. Pour produire plusieurs serveurs à partir d'une même base, on utilise un modèle préparé (voir m11-c04).</p>

<h3>Les commandes du quotidien</h3>
<pre><code class="lang-powershell"># État de toutes les VM
Get-VM

# Démarrer, arrêter proprement (via les services d'intégration), forcer l'arrêt électrique
Start-VM -Name "SRV-LNX01"
Stop-VM -Name "SRV-LNX01"
Stop-VM -Name "SRV-LNX01" -TurnOff

# VM qui consomment le plus de mémoire
Get-VM | Sort-Object MemoryAssigned -Descending |
  Select-Object Name, State, @{n="MemoireGo"; e={[math]::Round($_.MemoryAssigned / 1GB, 1)}}

# VM démarrées automatiquement avec l'hôte, avec un délai pour étaler la charge
Set-VM -Name "SRV-DC01" -AutomaticStartAction Start -AutomaticStartDelay 0
Set-VM -Name "SRV-FIC01" -AutomaticStartAction Start -AutomaticStartDelay 120</code></pre>
<pre class="terminal">PS C:&#92;&gt; Get-VM

Name       State   CPUUsage(%) MemoryAssigned(M) Uptime              Status                 Version
----       -----   ----------- ----------------- ------              ------                 -------
SRV-DC01   Running 1           4096              12.04:31:10.1230000 Fonctionne normalement 12.0
SRV-DC02   Running 0           4096              12.04:29:47.5570000 Fonctionne normalement 12.0
SRV-FIC01  Running 3           6144              12.04:27:12.9010000 Fonctionne normalement 12.0
SRV-LNX01  Off     0           0                 00:00:00            Fonctionne normalement 12.0
SRV-SUP01  Running 2           3072              5.22:10:03.4410000  Fonctionne normalement 12.0</pre>
<p>La colonne <code>Version</code> indique la version de configuration de la VM, liée à la version d'Hyper-V qui l'a créée. Une VM importée depuis un hôte plus ancien garde sa version ; on la met à niveau, une fois tous les hôtes à jour, par <code>Update-VMVersion</code>. L'opération est irréversible : la VM ne pourra plus revenir sur un hôte plus ancien.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Pour piloter un hôte distant, ajoutez simplement <code>-ComputerName SRV-HV01</code> aux cmdlets Hyper-V, ou ouvrez une session distante avec <code>Enter-PSSession -ComputerName SRV-HV01</code>. Un script quotidien qui liste les points de contrôle de plus de trois jours et les VM arrêtées est un excellent premier pas d'automatisation (voir m04-c04).</p></div>

<h2>7. La virtualisation imbriquée</h2>
<p>La <strong>virtualisation imbriquée</strong> (<em>nested virtualization</em>) consiste à faire tourner un hyperviseur à l'intérieur d'une VM. Elle sert surtout aux laboratoires : monter un cluster Hyper-V de démonstration avec deux VM sur un seul poste, tester Proxmox VE dans Hyper-V, ou utiliser WSL 2 et Docker dans une VM Windows. Elle est prise en charge sur processeurs Intel et, depuis Windows 11 et Windows Server 2022, sur processeurs AMD récents.</p>
<pre><code class="lang-powershell"># VM arrêtée : exposer les extensions de virtualisation au processeur virtuel
Set-VMProcessor -VMName "LAB-HV01" -ExposeVirtualizationExtensions $true

# La mémoire dynamique n'est pas compatible : mémoire fixe
Set-VMMemory -VMName "LAB-HV01" -DynamicMemoryEnabled $false -StartupBytes 8GB

# Pour que les VM imbriquées accèdent au réseau via un commutateur externe
Set-VMNetworkAdapter -VMName "LAB-HV01" -MacAddressSpoofing On</code></pre>
<p>La dernière commande est souvent oubliée : sans l'usurpation d'adresse MAC autorisée, le commutateur virtuel de premier niveau rejette les trames émises par les VM imbriquées, qui ont leurs propres adresses MAC. Les performances restent inférieures à celles d'un hôte physique : la virtualisation imbriquée est un outil de formation et de test, pas de production.</p>

<h2>8. Réplica Hyper-V et cluster de basculement : introduction</h2>
<h3>Le Réplica Hyper-V</h3>
<p>Le <strong>Réplica Hyper-V</strong> maintient une copie d'une VM sur un second hôte Hyper-V, éventuellement situé sur un autre site, en envoyant les modifications à intervalle régulier (30 secondes, 5 minutes ou 15 minutes). Il ne demande ni stockage partagé ni cluster : deux serveurs Hyper-V indépendants suffisent, ce qui le rend accessible à une PME. On peut conserver plusieurs points de récupération horaires sur le réplica.</p>
<ul>
  <li><strong>Basculement planifié</strong> : avant une maintenance du site principal ; la VM est arrêtée, les dernières modifications sont envoyées, puis le réplica démarre sans perte de données.</li>
  <li><strong>Basculement non planifié</strong> : après un sinistre ; on démarre le réplica en acceptant de perdre les modifications postérieures au dernier envoi.</li>
  <li><strong>Test de basculement</strong> : démarre une copie du réplica sur un réseau isolé pour vérifier qu'il fonctionne, sans interrompre la réplication.</li>
</ul>
<pre class="schema">
  Siège de Lyon                         Agence de Grenoble
  ┌────────────────────┐                ┌────────────────────┐
  │ SRV-HV01           │  modifications │ Hôte de secours    │
  │  VM SRV-FIC01 ─────┼───────────────►│  Réplica SRV-FIC01 │
  │  (en service)      │  toutes les    │  (arrêtée, prête   │
  │                    │  5 minutes     │   à démarrer)      │
  └────────────────────┘                └────────────────────┘
  Perte de données maximale en cas de sinistre : environ 5 minutes
</pre>
<p>Le Réplica est un outil de reprise d'activité, pas de sauvegarde : une suppression ou un chiffrement est répliqué. Sa place dans un PRA et le calcul du RPO sont traités en m12-c01 et m12-c04.</p>

<h3>Le cluster de basculement</h3>
<p>Le <strong>cluster de basculement</strong> (<em>Failover Clustering</em>) regroupe plusieurs hôtes Hyper-V (de 2 à 64) qui partagent un stockage commun, présenté sous forme de volumes partagés de cluster (CSV, <em>Cluster Shared Volumes</em>) : baie iSCSI ou Fibre Channel, ou stockage distribué Storage Spaces Direct (édition Datacenter). Il apporte la haute disponibilité (redémarrage automatique des VM d'un hôte défaillant) et la migration dynamique (<em>Live Migration</em>) présentées en m11-c01. Sa mise en œuvre (validation de la configuration, quorum, réseaux dédiés) dépasse le cadre de ce chapitre ; retenez qu'elle exige au minimum deux hôtes identiques, un stockage partagé fiable et un domaine Active Directory, Windows Server 2025 assouplissant ce dernier point avec les clusters en groupe de travail.</p>

<div class="callout cas"><strong>Cas réel</strong><p>Une entreprise de négoce de matériaux de 60 salariés disposait d'un seul hôte Hyper-V. Après une panne de carte mère qui a immobilisé toute l'informatique pendant deux jours (délai d'intervention du constructeur), la direction a demandé une solution de continuité. Le budget ne permettait pas un cluster avec baie de stockage partagée. Le prestataire a installé un second serveur Hyper-V plus modeste dans un autre bâtiment et configuré le Réplica Hyper-V toutes les cinq minutes pour les quatre VM critiques. Un test de basculement trimestriel, documenté, vérifie que les réplicas démarrent. Lors de la panne suivante, un disque système défaillant, les VM critiques ont redémarré sur le serveur de secours en vingt minutes, avec moins de cinq minutes de données perdues.</p></div>

<h2>Conclusion</h2>
<p>Hyper-V s'active en quelques minutes sur Windows 11 Pro ou Windows Server 2025. Les bons réflexes sont simples : VM de génération 2, mémoire dynamique pour les serveurs d'infrastructure, Secure Boot adapté à l'invité, TPM virtuel pour Windows 11, commutateur externe créé avec prudence, points de contrôle de production créés avant une intervention et supprimés après. PowerShell permet de tout automatiser, de la création de VM à la surveillance quotidienne. Le chapitre m11-c03 présente les deux autres grandes solutions du marché, Proxmox VE et VMware ESXi, et les compare à Hyper-V pour une PME comme Transports Durand.</p>
`,
  resume: [
    "Hyper-V est inclus dans Windows Server 2025 et dans Windows 11 Pro, Entreprise et Éducation (pas Famille) ; il exige VT-x/AMD-V, SLAT et DEP.",
    "Activation : Enable-WindowsOptionalFeature -FeatureName Microsoft-Hyper-V -All (Windows 11) ou Install-WindowsFeature Hyper-V -IncludeManagementTools (Windows Server).",
    "La génération 2 (UEFI, Secure Boot, TPM virtuel, démarrage SCSI) est le choix par défaut ; la génération ne peut plus être changée après création.",
    "Un invité Linux en génération 2 demande le modèle Secure Boot « Microsoft UEFI Certificate Authority ».",
    "La mémoire dynamique ajuste la mémoire entre un minimum et un maximum ; elle est déconseillée pour les bases de données et incompatible avec l'imbrication.",
    "Commutateur externe : VM + réseau physique ; interne : VM + hôte ; privé : VM entre elles ; sa création peut couper le réseau de l'hôte.",
    "Point de contrôle standard : mémoire comprise, non cohérent ; de production : VSS ou gel du système de fichiers, cohérent, recommandé en production.",
    "Un point de contrôle n'est pas une sauvegarde ; il se supprime dès l'intervention validée.",
    "Export-VM et Import-VM -Copy -GenerateNewId déplacent ou dupliquent une VM ; Get-VM, Start-VM, Stop-VM, Checkpoint-VM couvrent l'administration courante.",
    "La virtualisation imbriquée demande ExposeVirtualizationExtensions, une mémoire fixe et l'usurpation d'adresse MAC pour le réseau.",
    "Le Réplica Hyper-V copie une VM vers un second hôte toutes les 30 s, 5 min ou 15 min ; le cluster de basculement apporte haute disponibilité et migration dynamique."
  ],
  glossaire: [
    { terme: "Partition parente", definition: "Système Windows qui, une fois Hyper-V activé, s'exécute au-dessus de l'hyperviseur et gère les pilotes et les VM." },
    { terme: "Génération de VM", definition: "Type de matériel virtuel Hyper-V : génération 1 (BIOS, IDE) ou génération 2 (UEFI, SCSI, Secure Boot)." },
    { terme: "Mémoire dynamique", definition: "Fonction Hyper-V qui ajuste la mémoire d'une VM entre un minimum et un maximum selon ses besoins." },
    { terme: "TPM virtuel", definition: "Puce de sécurité TPM émulée pour une VM, nécessaire à Windows 11 et à BitLocker dans l'invité." },
    { terme: "Commutateur virtuel", definition: "Switch logiciel de niveau 2 intégré à l'hyperviseur, auquel se branchent les cartes réseau des VM." },
    { terme: "Commutateur externe", definition: "Commutateur virtuel Hyper-V lié à une carte réseau physique, qui donne aux VM l'accès au réseau de l'entreprise." },
    { terme: "Commutateur interne", definition: "Commutateur virtuel Hyper-V qui relie les VM et le système hôte, sans accès au réseau physique." },
    { terme: "Commutateur privé", definition: "Commutateur virtuel Hyper-V qui relie uniquement les VM entre elles." },
    { terme: "Default Switch", definition: "Commutateur créé automatiquement par Hyper-V sur Windows 10 et 11, avec DHCP et NAT vers l'extérieur." },
    { terme: "Point de contrôle", definition: "État figé d'une VM auquel on peut revenir ; techniquement, un disque de différenciation AVHDX (checkpoint)." },
    { terme: "Point de contrôle de production", definition: "Point de contrôle cohérent pour les applications, obtenu par VSS (Windows) ou gel du système de fichiers (Linux), sans état mémoire." },
    { terme: "AVHDX", definition: "Fichier de disque de différenciation créé par un point de contrôle Hyper-V." },
    { terme: "Virtualisation imbriquée", definition: "Exécution d'un hyperviseur à l'intérieur d'une VM (nested virtualization)." },
    { terme: "Réplica Hyper-V", definition: "Réplication asynchrone d'une VM vers un second hôte Hyper-V, utilisée pour la reprise d'activité." },
    { terme: "Cluster de basculement", definition: "Groupe d'hôtes Windows Server partageant un stockage, qui assure la haute disponibilité des VM." },
    { terme: "CSV", definition: "Cluster Shared Volume : volume de stockage accessible simultanément par tous les nœuds d'un cluster Hyper-V." }
  ],
  videos: [
    { type: "chaine", titre: "IT-Connect", detail: "Nombreux tutoriels Hyper-V en français : installation, commutateurs virtuels, points de contrôle, Réplica." },
    { type: "recherche", titre: "Hyper-V Windows 11 Pro créer une machine virtuelle tutoriel", detail: "Activation d'Hyper-V et création pas à pas d'une VM de génération 2." },
    { type: "recherche", titre: "Hyper-V commutateur virtuel externe interne privé", detail: "Démonstration des trois types de commutateurs et de leurs différences." },
    { type: "recherche", titre: "Hyper-V PowerShell New-VM Set-VMProcessor automatiser", detail: "Création et administration des VM en PowerShell." },
    { type: "recherche", titre: "Hyper-V Replica configuration basculement", detail: "Mise en place du Réplica Hyper-V entre deux hôtes et test de basculement." }
  ]
});

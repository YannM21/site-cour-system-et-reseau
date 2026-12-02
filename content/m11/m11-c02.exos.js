COURSE.registerExos({
  id: "m11-c02",
  exercices: [
    {
      titre: "Choisir la génération, le démarrage sécurisé et la mémoire",
      niveau: 1,
      enonce: `
<p>Pour chaque VM à créer sur un hôte Hyper-V, indiquez la génération, le réglage de démarrage sécurisé (et le TPM virtuel si nécessaire) et le type de mémoire (dynamique ou fixe), en justifiant.</p>
<ol>
  <li>Le poste de laboratoire Windows 11 <code>PC-SIE-001</code>.</li>
  <li>Le serveur Debian 13 <code>SRV-LNX01</code>.</li>
  <li>Le contrôleur de domaine Windows Server 2025 <code>SRV-DC02</code>.</li>
  <li>Une VM SQL Server pour la future base de données du logiciel de tournées.</li>
  <li>Une très ancienne application de pointage qui ne fonctionne que sur un système 32 bits incapable de démarrer en UEFI.</li>
  <li>La VM <code>LAB-HV01</code>, destinée à héberger elle-même un Hyper-V de démonstration.</li>
</ol>
<p>Enfin, un stagiaire veut activer Hyper-V sur son PC personnel sous Windows 11 Famille pour suivre ce module. Que lui répondez-vous ?</p>`,
      correction: `
<table>
  <thead><tr><th>VM</th><th>Génération</th><th>Démarrage sécurisé, TPM</th><th>Mémoire</th></tr></thead>
  <tbody>
    <tr><td>1. PC-SIE-001</td><td>2 (obligatoire)</td><td>Modèle « Microsoft Windows » ; TPM virtuel avec protection de clé locale</td><td>Dynamique (par exemple 2 à 8 Go, 4 Go au démarrage)</td></tr>
    <tr><td>2. SRV-LNX01</td><td>2</td><td>Modèle « Autorité de certification UEFI Microsoft » (<code>MicrosoftUEFICertificateAuthority</code>)</td><td>Dynamique</td></tr>
    <tr><td>3. SRV-DC02</td><td>2</td><td>Modèle « Microsoft Windows », par défaut</td><td>Dynamique : serveur d'infrastructure</td></tr>
    <tr><td>4. SQL Server</td><td>2</td><td>Modèle « Microsoft Windows »</td><td><strong>Fixe</strong>, dimensionnée selon l'éditeur</td></tr>
    <tr><td>5. Application 32 bits</td><td><strong>1</strong></td><td>Sans objet (BIOS émulé, ni Secure Boot ni TPM)</td><td>Fixe et modeste</td></tr>
    <tr><td>6. LAB-HV01</td><td>2</td><td>Selon l'invité (Windows Server : modèle par défaut)</td><td><strong>Fixe</strong> : la mémoire dynamique est incompatible avec l'imbrication</td></tr>
  </tbody>
</table>
<ul>
  <li>Windows 11 exige un TPM 2.0 et le démarrage sécurisé, disponibles seulement en génération 2. Comme la génération est <strong>définitive</strong>, une erreur à la création oblige à recréer la VM.</li>
  <li>Avec le modèle par défaut, le chargeur de démarrage Linux est refusé et la VM ne démarre pas : c'est la cause n° 1 des VM Linux « qui ne bootent pas » sous Hyper-V.</li>
  <li>SQL Server réserve sa mémoire au démarrage et la gère lui-même : la mémoire dynamique lui convient mal.</li>
  <li>La génération 1 n'est retenue que pour un système qui ne sait pas démarrer en UEFI.</li>
  <li>LAB-HV01 demande aussi <code>-ExposeVirtualizationExtensions $true</code>, et l'usurpation d'adresse MAC si ses VM doivent accéder au réseau.</li>
</ul>
<p><strong>Windows 11 Famille</strong> : Hyper-V n'y est pas disponible ; il faut l'édition Professionnel, Entreprise ou Éducation. Le stagiaire peut utiliser VirtualBox, hyperviseur de type 2, ou faire évoluer son édition.</p>`
    },
    {
      titre: "Choisir et créer le bon commutateur virtuel",
      niveau: 1,
      enonce: `
<p>Indiquez le type de commutateur virtuel adapté à chaque besoin, puis la commande PowerShell qui le crée quand c'est possible.</p>
<ol>
  <li>Sur SRV-HV01, les VM de production doivent être joignables par les postes des utilisateurs.</li>
  <li>Sur le poste du technicien, un laboratoire SRV-DC01, SRV-LNX01 et PC-SIE-001 doit être totalement isolé du réseau de l'entreprise, sans que le poste lui-même puisse y accéder.</li>
  <li>Sur le même poste, le technicien veut aussi pouvoir se connecter en SSH depuis Windows à des VM de test, sans que celles-ci touchent le réseau de l'entreprise.</li>
  <li>Sur un PC Windows 11, une VM de test isolée doit seulement télécharger des mises à jour sur Internet, sans aucune configuration réseau.</li>
</ol>
<p>Ensuite : un technicien connecté en bureau à distance sur SRV-HV01 lance la création du commutateur externe sur l'unique carte réseau du serveur. Sa session se fige, puis plus rien ne répond. Que s'est-il passé, et comment aurait-il dû procéder ?</p>`,
      correction: `
<ol>
  <li><strong>Externe</strong>, lié à une carte physique :
<pre><code class="lang-powershell">Get-NetAdapter
New-VMSwitch -Name "vSwitch-Externe" -NetAdapterName "Ethernet" -AllowManagementOS $true</code></pre>
  <code>-AllowManagementOS $true</code> partage la carte avec le système hôte, qui reçoit une carte virtuelle « vEthernet ».</li>
  <li><strong>Privé</strong> : les VM ne communiquent qu'entre elles, hôte exclu, comme le réseau LAB du parcours :
<pre><code class="lang-powershell">New-VMSwitch -Name "LAB" -SwitchType Private</code></pre></li>
  <li><strong>Interne</strong> : VM et système hôte, sans accès au réseau physique :
<pre><code class="lang-powershell">New-VMSwitch -Name "Interne-Admin" -SwitchType Internal</code></pre></li>
  <li>Le <strong>commutateur par défaut</strong> (<em>Default Switch</em>), créé automatiquement sur Windows 11 : DHCP et NAT sortante sans configuration. Il convient à une VM isolée de test, pas à un laboratoire structuré, puisque sa plage d'adresses peut changer au redémarrage de l'hôte ; il n'existe pas sur Windows Server.</li>
</ol>
<p><strong>L'incident</strong> : à la création d'un commutateur externe, la carte physique est détachée de la pile réseau de Windows et rattachée au commutateur ; Windows reçoit une carte « vEthernet » qui doit reprendre la configuration IP. Pendant cette bascule, l'hôte perd le réseau et la session de bureau à distance tombe ; si l'adresse était statique et que la reprise échoue, l'hôte reste injoignable. Il fallait opérer depuis la console physique ou une console hors bande (iDRAC, iLO), ou lier le commutateur à une carte réseau dédiée aux VM, distincte de la carte d'administration. Il faut maintenant passer par la console physique ou hors bande pour vérifier la configuration IP de la carte vEthernet.</p>`
    },
    {
      titre: "Protéger une mise à jour par un point de contrôle",
      niveau: 2,
      enonce: `
<p>L'éditeur du logiciel de tournées intervient jeudi soir sur sa base de données, hébergée dans la VM <code>SRV-FIC01</code> pour cet exercice. Le responsable vous demande de « faire un snapshot avant, au cas où ».</p>
<ol>
  <li>Quel type de point de contrôle choisissez-vous, et pourquoi pas l'autre ? Comment empêcher Hyper-V de se replier silencieusement sur l'autre type ?</li>
  <li>Quelle vérification faites-vous la veille, et pourquoi le point de contrôle ne la remplace-t-il pas ?</li>
  <li>Écrivez les commandes PowerShell : réglage du type, création d'un point de contrôle nommé « Avant MAJ tournées », liste des points de contrôle de toutes les VM avec leur date, retour arrière si l'intervention échoue, suppression si elle réussit.</li>
  <li>L'intervention échoue et vous restaurez. Dans quel état la VM se retrouve-t-elle ?</li>
  <li>L'intervention réussit, mais personne ne supprime le point de contrôle. Que se passe-t-il au fil des semaines ? Proposez une commande à lancer chaque matin pour repérer les points de contrôle de plus de trois jours.</li>
</ol>`,
      correction: `
<ol>
  <li>Un point de contrôle de <strong>production</strong> : l'invité met ses données en cohérence avant la capture (VSS dans un invité Windows, gel du système de fichiers dans un invité Linux), si bien que la base de données est restaurée dans un état cohérent. Un point de contrôle <strong>standard</strong> capture aussi la mémoire, mais sans garantie de cohérence des applications : il est fait pour le laboratoire. Le type <code>ProductionOnly</code> empêche le repli silencieux sur un point de contrôle standard quand l'invité ne peut pas assurer la cohérence (services d'intégration absents) : la création échoue au lieu de produire un point de contrôle de moindre qualité.</li>
  <li>Vérifier la <strong>réussite de la dernière sauvegarde complète</strong> vers SRV-SAV01. Le point de contrôle dépend du disque d'origine, stocké au même endroit : si le volume de l'hôte est perdu, il disparaît avec lui. Ce n'est pas une sauvegarde.</li>
  <li>
<pre><code class="lang-powershell">Set-VM -Name "SRV-FIC01" -CheckpointType ProductionOnly
Checkpoint-VM -Name "SRV-FIC01" -SnapshotName "Avant MAJ tournées"
Get-VM | Get-VMSnapshot | Select-Object VMName, Name, CreationTime

# En cas d'échec de l'intervention
Restore-VMSnapshot -VMName "SRV-FIC01" -Name "Avant MAJ tournées" -Confirm:$false

# Quand l'intervention est validée par les utilisateurs
Remove-VMSnapshot -VMName "SRV-FIC01" -Name "Avant MAJ tournées"</code></pre>
  </li>
  <li>Un point de contrôle de production ne contient pas l'état de la mémoire : après restauration, la VM <strong>redémarre comme après un arrêt propre</strong>, avec ses disques dans l'état cohérent de jeudi soir. Toutes les données écrites depuis la création du point de contrôle sont perdues : prévenez les utilisateurs.</li>
  <li>Toutes les écritures continuent d'aller dans le disque de différenciation <strong>AVHDX</strong>, qui grossit indéfiniment ; les performances se dégradent et le volume peut saturer, avec les VM mises en pause (m11-c01). On supprime donc le point de contrôle dès que l'intervention est validée, en général dans les 24 à 72 heures ; <code>Remove-VMSnapshot</code> fusionne alors les disques. Contrôle quotidien :
<pre><code class="lang-powershell">Get-VM | Get-VMSnapshot |
  Where-Object { $_.CreationTime -lt (Get-Date).AddDays(-3) } |
  Select-Object VMName, Name, CreationTime</code></pre>
  Une ligne en sortie signale un point de contrôle oublié. Ce contrôle peut être planifié et envoyé par courriel (m04-c04).</li>
</ol>`
    },
    {
      titre: "Corriger un script de création de VM",
      niveau: 2,
      enonce: `
<p>Un collègue a écrit ce script pour créer sur son poste Windows 11 Pro la VM Windows 11 <code>PC-SIE-002</code> et la VM Debian <code>SRV-LNX01</code>, reliées au commutateur privé <code>LAB</code>. Rien ne fonctionne comme prévu.</p>
<pre><code class="lang-powershell">$dossier = "D:&#92;Hyper-V"

New-VM -Name "PC-SIE-002" -Generation 1 -Path $dossier -MemoryStartupBytes 4GB -NewVHDPath "$dossier&#92;PC-SIE-002&#92;PC-SIE-002.vhdx" -NewVHDSizeBytes 80GB -SwitchName "Lab-Prive"
Enable-VMTPM -VMName "PC-SIE-002"
Add-VMDvdDrive -VMName "PC-SIE-002" -Path "D:&#92;ISO&#92;Win11_25H2_French_x64.iso"
Start-VM -Name "PC-SIE-002"

New-VM -Name "SRV-LNX01" -Generation 2 -Path $dossier -MemoryStartupBytes 2GB -NewVHDPath "$dossier&#92;SRV-LNX01&#92;SRV-LNX01.vhdx" -NewVHDSizeBytes 40GB -SwitchName "LAB"
Add-VMDvdDrive -VMName "SRV-LNX01" -Path "D:&#92;ISO&#92;debian-13-amd64-netinst.iso"
Set-VMFirmware -VMName "SRV-LNX01" -FirstBootDevice (Get-VMDvdDrive -VMName "SRV-LNX01")
Start-VM -Name "SRV-LNX01"</code></pre>
<ol>
  <li>Relevez au moins cinq erreurs ou oublis et expliquez leurs conséquences.</li>
  <li>Réécrivez le script corrigé, avec 2 vCPU pour chaque VM et une mémoire dynamique de 2 à 8 Go pour le poste Windows 11.</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li><strong>Génération 1 pour Windows 11</strong> : pas d'UEFI, pas de Secure Boot ni de TPM virtuel ; Windows 11 refusera de s'installer. La génération étant définitive, il faut supprimer la VM et la recréer en génération 2.</li>
      <li><strong>Commutateur « Lab-Prive »</strong> : le commutateur s'appelle <code>LAB</code>. <code>New-VM</code> échoue faute de trouver le commutateur, et toutes les commandes suivantes visant PC-SIE-002 échouent en cascade.</li>
      <li><strong>TPM sans protection de clé</strong> : Hyper-V protège l'état du TPM virtuel par une clé ; sur un hôte isolé, il faut créer une protection de clé locale (<code>Set-VMKeyProtector -NewLocalKeyProtector</code>) avant <code>Enable-VMTPM</code>.</li>
      <li><strong>Ordre de démarrage non réglé</strong> pour PC-SIE-002 : une fois la VM recréée en génération 2, le DVD ajouté n'est pas placé en tête, la VM risque de tenter le démarrage réseau et de s'arrêter sur un écran d'échec.</li>
      <li><strong>Modèle Secure Boot de SRV-LNX01</strong> : en génération 2, le modèle par défaut « Microsoft Windows » refuse le chargeur de démarrage Debian ; il faut <code>MicrosoftUEFICertificateAuthority</code>.</li>
      <li><strong>Un seul vCPU</strong> : une VM est créée avec un processeur virtuel par défaut ; il en faut 2. Ces réglages se font VM arrêtée, donc <strong>avant</strong> <code>Start-VM</code>.</li>
      <li>Mémoire dynamique non configurée pour le poste Windows 11.</li>
    </ul>
  </li>
  <li>
<pre><code class="lang-powershell">$dossier = "D:&#92;Hyper-V"

# Poste Windows 11 : génération 2, TPM, mémoire dynamique
$nom = "PC-SIE-002"
New-VM -Name $nom -Generation 2 -Path $dossier -MemoryStartupBytes 4GB -NewVHDPath "$dossier&#92;$nom&#92;$nom.vhdx" -NewVHDSizeBytes 80GB -SwitchName "LAB"
Set-VMMemory -VMName $nom -DynamicMemoryEnabled $true -MinimumBytes 2GB -StartupBytes 4GB -MaximumBytes 8GB
Set-VMProcessor -VMName $nom -Count 2
Set-VMKeyProtector -VMName $nom -NewLocalKeyProtector
Enable-VMTPM -VMName $nom
Add-VMDvdDrive -VMName $nom -Path "D:&#92;ISO&#92;Win11_25H2_French_x64.iso"
Set-VMFirmware -VMName $nom -FirstBootDevice (Get-VMDvdDrive -VMName $nom)
Start-VM -Name $nom

# Serveur Debian : génération 2, modèle Secure Boot pour Linux
$nom = "SRV-LNX01"
New-VM -Name $nom -Generation 2 -Path $dossier -MemoryStartupBytes 2GB -NewVHDPath "$dossier&#92;$nom&#92;$nom.vhdx" -NewVHDSizeBytes 40GB -SwitchName "LAB"
Set-VMProcessor -VMName $nom -Count 2
Set-VMFirmware -VMName $nom -SecureBootTemplate "MicrosoftUEFICertificateAuthority"
Add-VMDvdDrive -VMName $nom -Path "D:&#92;ISO&#92;debian-13-amd64-netinst.iso"
Set-VMFirmware -VMName $nom -FirstBootDevice (Get-VMDvdDrive -VMName $nom)
Start-VM -Name $nom</code></pre>
  <p>Ouvrez la console de connexion <strong>avant</strong> de démarrer PC-SIE-002 : le message « Press any key to boot from CD or DVD » ne reste affiché que quelques secondes. Remarque : un installateur Debian netinst a besoin d'un accès aux dépôts ; sur le commutateur privé LAB, il n'en a pas. On l'installe d'abord sur le commutateur par défaut, puis on rebranche la carte sur LAB, ou l'on utilise une image d'installation complète.</p>
  </li>
</ol>`
    },
    {
      titre: "Dupliquer, répliquer et imbriquer sans casser la production",
      niveau: 3,
      enonce: `
<p>Trois situations se présentent dans la même semaine chez Transports Durand.</p>
<p><strong>Situation 1</strong> : pour tester une nouvelle version de Zabbix, un technicien a exporté SRV-SUP01, puis l'a importée sur SRV-HV01 avec <code>Import-VM -Copy -GenerateNewId</code> et a démarré la copie sur <code>vSwitch-Externe</code>. Depuis, la supervision envoie des alertes incohérentes et SRV-SUP01 est par moments injoignable.</p>
<p><strong>Situation 2</strong> : après la panne de carte mère d'un fournisseur, la direction veut qu'en cas de sinistre au siège, SRV-FIC01 redémarre sur un serveur Hyper-V installé à l'agence de Grenoble, avec au plus quelques minutes de données perdues. Il n'y a ni baie de stockage partagée ni budget pour un cluster.</p>
<p><strong>Situation 3</strong> : pour se former au cluster de basculement, le technicien crée sur son poste la VM <code>LAB-HV01</code> et veut y installer Hyper-V, puis des VM imbriquées reliées à Internet.</p>
<ol>
  <li>Situation 1 : expliquez les symptômes. Que fallait-il faire ? Que fait <code>-GenerateNewId</code>, et que ne fait-il pas ?</li>
  <li>Situation 2 : quelle solution proposez-vous ? Quels sont les intervalles de réplication possibles, et lequel retenez-vous ? Décrivez les trois types de basculement et dites quand utiliser chacun. Quelle limite rappelez-vous à la direction ?</li>
  <li>Situation 3 : écrivez les trois commandes indispensables et expliquez l'oubli le plus fréquent.</li>
  <li>Après un redémarrage de SRV-HV01, tous les serveurs démarrent en même temps et l'hôte sature pendant plusieurs minutes. Proposez un réglage, avec l'ordre de démarrage que vous retenez et la commande correspondante pour deux VM.</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Situation 1</strong> : la copie importée garde le même nom d'ordinateur, le même SID Windows (sans objet pour Debian) et surtout la <strong>même adresse IP dans l'invité</strong>, 10.10.10.40. Démarrée sur le commutateur externe, elle entre en conflit d'adresse avec SRV-SUP01 : selon les tables ARP des voisins, les paquets arrivent à l'une ou à l'autre, d'où l'injoignabilité par moments ; deux serveurs Zabbix interrogent les mêmes agents et écrivent dans des bases différentes, d'où les alertes incohérentes. <code>-GenerateNewId</code> donne un nouvel <strong>identifiant de VM à Hyper-V</strong>, ce qui permet à la copie de coexister avec l'originale sur le même hôte ; il ne touche pas au contenu de l'invité. Il fallait relier la copie à un commutateur privé (ou ne pas la démarrer avant d'avoir changé son adresse IP et son nom), ou mieux, partir d'un modèle préparé (m11-c04). Correction immédiate : arrêter la copie (<code>Stop-VM</code>), la rebrancher sur un commutateur privé.</li>
  <li><strong>Situation 2</strong> : le <strong>Réplica Hyper-V</strong>, qui ne demande que deux hôtes Hyper-V indépendants, sans stockage partagé ni cluster. Intervalles : <strong>30 secondes, 5 minutes ou 15 minutes</strong> ; 5 minutes est un bon compromis pour une liaison inter-sites de PME, la perte maximale étant alors d'environ 5 minutes.
    <ul>
      <li><strong>Basculement planifié</strong> : avant une maintenance du siège ; la VM est arrêtée, les dernières modifications envoyées, puis le réplica démarre <strong>sans perte</strong>.</li>
      <li><strong>Basculement non planifié</strong> : après un sinistre ; on démarre le réplica en acceptant de perdre les modifications postérieures au dernier envoi.</li>
      <li><strong>Test de basculement</strong> : démarre une copie du réplica sur un réseau isolé, sans interrompre la réplication ; à pratiquer régulièrement, trimestriellement par exemple, et à documenter.</li>
    </ul>
    Limite : le Réplica est un outil de reprise d'activité, <strong>pas une sauvegarde</strong> ; une suppression ou un chiffrement par rançongiciel est répliqué en quelques minutes. Les sauvegardes vers SRV-SAV01 restent indispensables.</li>
  <li><strong>Situation 3</strong> (VM arrêtée) :
<pre><code class="lang-powershell">Set-VMProcessor -VMName "LAB-HV01" -ExposeVirtualizationExtensions $true
Set-VMMemory -VMName "LAB-HV01" -DynamicMemoryEnabled $false -StartupBytes 8GB
Set-VMNetworkAdapter -VMName "LAB-HV01" -MacAddressSpoofing On</code></pre>
  L'oubli le plus fréquent est la troisième : les VM imbriquées ont leurs propres adresses MAC, et sans usurpation d'adresse MAC autorisée, le commutateur virtuel de premier niveau rejette leurs trames ; elles n'ont alors aucun réseau. La mémoire dynamique étant incompatible avec l'imbrication, la mémoire fixe est obligatoire. L'ensemble reste un outil de formation : performances inférieures à un hôte physique.</li>
  <li>Étaler les démarrages avec un délai : d'abord les contrôleurs de domaine (DNS et authentification dont dépendent les autres), puis le serveur de fichiers, l'application et la supervision.
<pre><code class="lang-powershell">Set-VM -Name "SRV-DC01" -AutomaticStartAction Start -AutomaticStartDelay 0
Set-VM -Name "SRV-FIC01" -AutomaticStartAction Start -AutomaticStartDelay 120</code></pre>
  On poursuit avec SRV-DC02 à 30 secondes, SRV-LNX01 et SRV-SUP01 à 180 secondes, par exemple, et l'on vérifie après le prochain redémarrage planifié avec <code>Get-VM</code> que tout est à l'état <code>Running</code>.</li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Sur quelle édition de Windows 11 Hyper-V n'est-il pas disponible ?", choix: ["Professionnel", "Entreprise", "Éducation", "Famille"], bonne: 3, explication: "Hyper-V est inclus dans Windows 11 Professionnel, Entreprise et Éducation, ainsi que dans Windows Server 2025 Standard et Datacenter, mais pas dans l'édition Famille." },
      { q: "Pourquoi une VM Windows 11 est-elle obligatoirement de génération 2 ?", choix: ["Parce que seule la génération 2 offre TPM virtuel et démarrage sécurisé", "Parce que la génération 1 est limitée à 4 Go de mémoire", "Parce que la génération 1 ne gère pas les disques de plus de 2 To", "Parce que la génération 1 ne peut pas se relier à un commutateur externe"], bonne: 0, explication: "Windows 11 exige un TPM 2.0 et le démarrage sécurisé, qui n'existent qu'en génération 2 (UEFI). Les autres affirmations sont inventées : la génération 1 se distingue par son BIOS émulé, ses disques IDE et sa table MBR au démarrage." },
      { q: "Une VM de génération 1 a été créée par erreur pour un nouveau serveur. Que faites-vous ?", choix: ["Vous la convertissez en génération 2 dans ses paramètres, VM arrêtée", "Vous la recréez en génération 2, car ce choix est définitif", "Vous lancez Update-VMVersion pour la faire passer en génération 2", "Vous l'exportez puis la réimportez en génération 2"], bonne: 1, explication: "La génération est fixée à la création et ne se convertit pas. Update-VMVersion met à niveau la version de configuration, ce qui n'a rien à voir avec la génération ; l'export-import conserve la génération." },
      { q: "Une VM Debian de génération 2 refuse de démarrer sur son ISO d'installation. Quel réglage corrigez-vous ?", choix: ["Le passage en mémoire fixe", "L'activation du TPM virtuel", "Le modèle de démarrage sécurisé, à passer sur l'autorité de certification UEFI Microsoft", "Le type de point de contrôle"], bonne: 2, explication: "Le modèle par défaut « Microsoft Windows » refuse le chargeur de démarrage Linux. Set-VMFirmware -SecureBootTemplate MicrosoftUEFICertificateAuthority corrige le problème." },
      { q: "Quel commutateur virtuel relie les VM entre elles uniquement, sans l'hôte ni le réseau physique ?", choix: ["Externe", "Interne", "Privé", "Default Switch"], bonne: 2, explication: "Le commutateur privé isole totalement les VM entre elles, comme le réseau LAB. L'interne ajoute le système hôte ; l'externe ajoute le réseau physique ; le Default Switch fournit DHCP et NAT vers l'extérieur." },
      { q: "Vous êtes connecté en bureau à distance sur un hôte Hyper-V à carte unique et créez un commutateur externe. Que risquez-vous ?", choix: ["La perte des VM déjà créées", "Rien : l'opération est transparente", "La suppression des points de contrôle existants", "La coupure de votre session, et un hôte injoignable si la reprise IP échoue"], bonne: 3, explication: "La carte physique est rattachée au commutateur et Windows reçoit une carte vEthernet qui reprend la configuration IP : l'hôte perd le réseau quelques secondes, voire durablement. On opère depuis la console physique ou hors bande, ou sur une carte dédiée aux VM." },
      { q: "Que capture un point de contrôle de production ?", choix: ["Les disques, après mise en cohérence par l'invité, sans la mémoire", "Les disques et l'état complet de la mémoire", "Uniquement la configuration matérielle de la VM", "Une copie complète des disques sur un autre volume"], bonne: 0, explication: "Le point de contrôle de production s'appuie sur VSS (Windows) ou le gel du système de fichiers (Linux) ; il ne contient pas la mémoire, et la VM restaurée redémarre comme après un arrêt propre. Le point de contrôle standard capture aussi la mémoire." },
      { q: "À quoi sert le type de point de contrôle ProductionOnly ?", choix: ["À interdire tout point de contrôle sur la VM", "À empêcher le repli silencieux sur un point de contrôle standard", "À supprimer automatiquement les points de contrôle de plus de 72 heures", "À copier le point de contrôle sur un autre hôte"], bonne: 1, explication: "Par défaut, Hyper-V tente un point de contrôle de production et se replie sur un standard si l'invité ne peut pas assurer la cohérence. ProductionOnly fait échouer la création au lieu de ce repli. Disabled interdit les points de contrôle." },
      { q: "Pourquoi un point de contrôle ne remplace-t-il pas une sauvegarde ?", choix: ["Parce qu'il ne capture jamais les disques", "Parce qu'il est automatiquement supprimé au redémarrage de l'hôte", "Parce qu'il dépend du disque d'origine, stocké sur le même volume", "Parce qu'il ne fonctionne qu'avec les invités Windows"], bonne: 2, explication: "Le point de contrôle gèle le VHDX d'origine et écrit les modifications dans un AVHDX à côté : si le volume est perdu, tout est perdu. Il se crée avant une intervention et se supprime dès qu'elle est validée." },
      { q: "Vous importez sur le même hôte une copie d'une VM dont l'originale existe toujours. Quelle option est indispensable ?", choix: ["-GenerateNewId, avec -Copy", "-Register, pour inscrire la VM sur place", "-TurnOff, pour arrêter l'originale", "-CheckpointType ProductionOnly"], bonne: 0, explication: "En mode copie, -GenerateNewId attribue un nouvel identifiant unique pour que les deux VM coexistent. L'invité garde cependant son nom, son SID et son adresse IP : ne démarrez pas la copie sur le même réseau." },
      { q: "Des VM imbriquées dans LAB-HV01 n'obtiennent aucun accès réseau. Quelle commande manque probablement ?", choix: ["Set-VMProcessor -ExposeVirtualizationExtensions $true", "Set-VMMemory -DynamicMemoryEnabled $false", "Set-VMNetworkAdapter -MacAddressSpoofing On", "Set-VMFirmware -EnableSecureBoot Off"], bonne: 2, explication: "Les VM imbriquées ont leurs propres adresses MAC ; sans usurpation d'adresse MAC autorisée sur la carte de LAB-HV01, le commutateur de premier niveau rejette leurs trames. Les deux premières commandes conditionnent l'imbrication elle-même, pas le réseau." },
      { q: "Que demande au minimum le Réplica Hyper-V ?", choix: ["Un cluster de basculement et une baie iSCSI", "Deux hôtes Hyper-V indépendants", "Un stockage distribué Storage Spaces Direct", "Une licence Datacenter sur chaque hôte"], bonne: 1, explication: "Le Réplica copie les modifications d'une VM vers un second hôte Hyper-V, toutes les 30 secondes, 5 ou 15 minutes, sans stockage partagé ni cluster : c'est ce qui le rend accessible à une PME." },
      { q: "Que fait Stop-VM -TurnOff ?", choix: ["Un arrêt propre par les services d'intégration", "Une mise en pause de la VM", "Un enregistrement de l'état de la VM sur disque", "L'équivalent d'une coupure électrique de la VM"], bonne: 3, explication: "Stop-VM seul demande un arrêt propre à l'invité via les services d'intégration. -TurnOff coupe la VM comme on débranche une prise : à réserver à une VM bloquée, avec un risque pour les données en cours d'écriture." },
      { q: "Avant de lancer Update-VMVersion sur une VM importée d'un ancien hôte, que devez-vous savoir ?", choix: ["Qu'elle change la génération de la VM", "Qu'elle est irréversible : la VM ne pourra plus revenir sur un hôte plus ancien", "Qu'elle supprime les points de contrôle", "Qu'elle n'est possible que VM démarrée"], bonne: 1, explication: "La version de configuration est liée à la version d'Hyper-V. On la met à niveau une fois tous les hôtes à jour, car l'opération est irréversible ; elle ne change pas la génération." }
    ]
  },
  tp: {
    titre: "Créer et administrer un laboratoire Hyper-V sur Windows 11",
    duree: "2 h 30",
    objectif: "Activer Hyper-V sur un poste Windows 11 Pro, créer les commutateurs du laboratoire, créer en PowerShell une VM Debian 13 de génération 2 correctement configurée, comparer les points de contrôle standard et de production, dupliquer une VM par export et import, puis automatiser deux contrôles d'exploitation.",
    materiel: [
      "Un PC Windows 11 Professionnel, Entreprise ou Éducation, 16 Go de mémoire recommandés, extensions de virtualisation activées (TP m11-c01)",
      "L'image ISO d'installation de Debian 13 (netinst), placée dans D:\\ISO ou C:\\ISO",
      "Une console PowerShell ouverte en administrateur",
      "Environ 40 Go d'espace disque libre"
    ],
    etapes: [
      { titre: "Activer Hyper-V", html: `
<p>Vérifiez les prérequis comme en m11-c01, puis activez Hyper-V et redémarrez :</p>
<pre><code class="lang-powershell">Get-ComputerInfo -Property "HyperV*"
Enable-WindowsOptionalFeature -Online -FeatureName Microsoft-Hyper-V -All</code></pre>
<p>Après le redémarrage, ouvrez le Gestionnaire Hyper-V (<code>virtmgmt.msc</code>) et vérifiez que <code>(Get-CimInstance Win32_ComputerSystem).HypervisorPresent</code> renvoie <code>True</code>. Si vous aviez des VM VirtualBox, notez qu'elles fonctionnent désormais au-dessus de l'hyperviseur Microsoft (tortue verte).</p>` },
      { titre: "Créer les commutateurs du laboratoire", html: `
<pre><code class="lang-powershell">New-VMSwitch -Name "LAB" -SwitchType Private
New-VMSwitch -Name "Interne-Admin" -SwitchType Internal
Get-VMSwitch</code></pre>
<p>Vous devez voir <code>LAB</code> (Private), <code>Interne-Admin</code> (Internal) et le <code>Default Switch</code> créé automatiquement. Dans <code>Get-NetAdapter</code>, repérez la nouvelle carte <code>vEthernet (Interne-Admin)</code> : c'est la patte de l'hôte sur le commutateur interne. Aucune carte n'apparaît pour LAB, puisque l'hôte en est exclu. Ne créez pas de commutateur externe sur votre seule carte réseau pendant une session à distance.</p>` },
      { titre: "Créer la VM SRV-LNX01 en PowerShell", html: `
<p>Adaptez <code>$dossier</code> et le chemin de l'ISO à votre poste :</p>
<pre><code class="lang-powershell">$nom = "SRV-LNX01"
$dossier = "D:&#92;Hyper-V"
New-VM -Name $nom -Generation 2 -Path $dossier -MemoryStartupBytes 2GB -NewVHDPath "$dossier&#92;$nom&#92;$nom.vhdx" -NewVHDSizeBytes 30GB -SwitchName "Default Switch"
Set-VMMemory -VMName $nom -DynamicMemoryEnabled $true -MinimumBytes 1GB -StartupBytes 2GB -MaximumBytes 4GB
Set-VMProcessor -VMName $nom -Count 2
Add-VMDvdDrive -VMName $nom -Path "D:&#92;ISO&#92;debian-13-amd64-netinst.iso"
Set-VMFirmware -VMName $nom -FirstBootDevice (Get-VMDvdDrive -VMName $nom)</code></pre>
<p>La VM est d'abord reliée au <code>Default Switch</code>, car l'installateur netinst a besoin des dépôts Debian. Ouvrez la console de connexion, puis démarrez la VM <strong>sans</strong> changer le modèle de démarrage sécurisé : constatez que le chargeur Debian est refusé et que la VM n'atteint pas l'installateur. Arrêtez-la, corrigez, et redémarrez :</p>
<pre><code class="lang-powershell">Stop-VM -Name $nom -TurnOff
Set-VMFirmware -VMName $nom -SecureBootTemplate "MicrosoftUEFICertificateAuthority"
Start-VM -Name $nom</code></pre>` },
      { titre: "Installer Debian et observer la mémoire dynamique", html: `
<p>Installez Debian 13 sans environnement graphique (serveur SSH et utilitaires usuels), nom d'hôte <code>srv-lnx01</code>, compte administrateur avec un mot de passe robuste de votre choix. Une fois le système démarré, observez depuis l'hôte :</p>
<pre><code class="lang-powershell">Get-VM | Sort-Object MemoryAssigned -Descending | Select-Object Name, State, @{n="MemoireGo"; e={[math]::Round($_.MemoryAssigned / 1GB, 1)}}</code></pre>
<p>Relevez la mémoire attribuée au repos, puis lancez dans la VM une commande gourmande (<code>sudo apt update</code>, puis <code>sudo apt install -y build-essential</code>) et relevez-la de nouveau pendant l'installation. Notez que la mémoire attribuée varie entre les bornes que vous avez fixées.</p>` },
      { titre: "Comparer les deux types de points de contrôle", html: `
<p><strong>Standard</strong> : dans la VM, lancez <code>top</code> et laissez-le affiché. Sur l'hôte :</p>
<pre><code class="lang-powershell">Set-VM -Name "SRV-LNX01" -CheckpointType Standard
Checkpoint-VM -Name "SRV-LNX01" -SnapshotName "Standard-top"</code></pre>
<p>Quittez <code>top</code>, créez un fichier (<code>touch ~/apres-standard</code>), puis restaurez : <code>Restore-VMSnapshot -VMName "SRV-LNX01" -Name "Standard-top" -Confirm:$false</code>. La VM reprend <strong>exactement</strong> où elle était, <code>top</code> affiché, et le fichier n'existe plus.</p>
<p><strong>Production</strong> :</p>
<pre><code class="lang-powershell">Set-VM -Name "SRV-LNX01" -CheckpointType ProductionOnly
Checkpoint-VM -Name "SRV-LNX01" -SnapshotName "Production-1"
Get-VM | Get-VMSnapshot | Select-Object VMName, Name, CreationTime</code></pre>
<p>Si la création échoue, l'invité ne sait pas mettre son système de fichiers en cohérence : notez le message, c'est précisément ce que <code>ProductionOnly</code> doit révéler. Sous Debian, le démon qui assure ce gel est fourni par le paquet <code>hyperv-daemons</code> : installez-le (<code>sudo apt install hyperv-daemons</code>) et recommencez. Sinon, créez un fichier <code>~/apres-production</code>, restaurez <code>Production-1</code> et constatez que la VM est <strong>arrêtée</strong> et redémarre comme après un arrêt propre. Pendant que les points de contrôle existent, ouvrez le dossier du disque : repérez le ou les fichiers <code>.avhdx</code>. Supprimez enfin les deux points de contrôle avec <code>Remove-VMSnapshot</code> et vérifiez que les fichiers AVHDX disparaissent une fois la fusion terminée.</p>` },
      { titre: "Basculer la VM sur le réseau LAB", html: `
<p>VM arrêtée, ouvrez ses Paramètres, Carte réseau, et choisissez le commutateur <code>LAB</code>. Démarrez-la et configurez dans Debian l'adresse statique du laboratoire, 10.10.10.30/24, passerelle 10.10.10.254 (fichier <code>/etc/network/interfaces</code>, m03-c01). Depuis l'hôte, <code>ping 10.10.10.30</code> échoue : l'hôte est exclu d'un commutateur privé. C'est le comportement attendu.</p>` },
      { titre: "Dupliquer la VM par export et import", html: `
<pre><code class="lang-powershell">Export-VM -Name "SRV-LNX01" -Path "D:&#92;Export"
$vmcx = Get-ChildItem "D:&#92;Export&#92;SRV-LNX01&#92;Virtual Machines" -Filter *.vmcx
Import-VM -Path $vmcx.FullName -Copy -GenerateNewId -VirtualMachinePath "D:&#92;Hyper-V&#92;Copie" -VhdDestinationPath "D:&#92;Hyper-V&#92;Copie&#92;SRV-LNX01"
Get-VM</code></pre>
<p>Deux VM nommées <code>SRV-LNX01</code> apparaissent : renommez la copie <code>SRV-LNX01-COPIE</code> dans le Gestionnaire Hyper-V. Avant de la démarrer, rebranchez sa carte sur le commutateur <code>Interne-Admin</code> : elle porte la même adresse IP et le même nom d'hôte que l'originale. Démarrez-la, vérifiez avec <code>ip -br address</code> qu'elle a bien l'adresse 10.10.10.30, puis expliquez dans votre compte rendu ce qui se serait passé sur le même réseau que l'originale. Supprimez ensuite la copie (Gestionnaire Hyper-V, Supprimer, puis effacement de son dossier <code>D:&#92;Hyper-V&#92;Copie</code>).</p>` },
      { titre: "Automatiser deux contrôles d'exploitation", html: `
<p>Réglez le démarrage automatique de SRV-LNX01 avec un délai, puis écrivez un script <code>Controle-HyperV.ps1</code> (UTF-8 avec BOM) qui liste les VM arrêtées et les points de contrôle de plus de trois jours :</p>
<pre><code class="lang-powershell">Set-VM -Name "SRV-LNX01" -AutomaticStartAction Start -AutomaticStartDelay 60

# Controle-HyperV.ps1
$arretees = Get-VM | Where-Object { $_.State -eq "Off" }
$anciens = Get-VM | Get-VMSnapshot | Where-Object { $_.CreationTime -lt (Get-Date).AddDays(-3) }
"VM arrêtées : " + ($arretees.Name -join ", ")
$anciens | Select-Object VMName, Name, CreationTime</code></pre>
<p>Pour tester, créez un point de contrôle, puis remplacez provisoirement <code>-3</code> par <code>0</code> : il doit apparaître dans la liste. Remettez <code>-3</code> et supprimez le point de contrôle de test.</p>` }
    ],
    verification: [
      "Hyper-V est actif : HypervisorPresent vaut True et Get-VMSwitch liste LAB (Private), Interne-Admin (Internal) et le Default Switch",
      "SRV-LNX01 est une VM de génération 2 à 2 vCPU et mémoire dynamique, qui démarre avec le modèle MicrosoftUEFICertificateAuthority ; l'échec avec le modèle par défaut a été constaté",
      "La différence entre la restauration d'un point de contrôle standard (VM en cours d'exécution, top affiché) et de production (VM arrêtée) est constatée, et aucun point de contrôle ne subsiste à la fin",
      "La copie importée a été isolée sur un autre commutateur avant démarrage et le risque de conflit d'adresse est expliqué",
      "Le script de contrôle liste correctement les VM arrêtées et les points de contrôle anciens"
    ],
    pourAllerPlusLoin: `
<p>Créez une VM <code>LAB-HV01</code> (Windows Server 2025 en évaluation, génération 2, 8 Go de mémoire fixe), appliquez-lui les trois réglages de la virtualisation imbriquée, installez-y le rôle Hyper-V avec <code>Install-WindowsFeature -Name Hyper-V -IncludeManagementTools -Restart</code>, puis créez-y une petite VM. Mesurez la différence de temps de démarrage entre cette VM imbriquée et SRV-LNX01. Ajoutez enfin à votre script de contrôle le paramètre <code>-ComputerName</code> pour qu'il puisse interroger un hôte distant comme SRV-HV01.</p>`
  }
});

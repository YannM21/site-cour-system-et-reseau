COURSE.registerExos({
  id: "m10-c03",
  exercices: [
    {
      titre: "Contrôler un serveur avant sa promotion",
      niveau: 1,
      enonce: `
<p>Un collègue a préparé le futur premier contrôleur de domaine d'une filiale et vous demande de valider avant de lancer la promotion. Vous relevez :</p>
<pre class="terminal">PS&gt; Get-ComputerInfo -Property CsName, OsName
CsName : WIN-2BQ7H4T9LKE
OsName : Microsoft Windows Server 2025 Standard Evaluation

PS&gt; Get-NetIPConfiguration | Select-Object IPv4Address, DNSServer
IPv4Address : 10.10.10.10   (adresse obtenue par DHCP)
DNSServer   : 192.168.1.1

PS&gt; Get-Date   (sur le serveur)          PS&gt; Get-Date   (sur votre poste, à l'heure)
lundi 23 novembre 2026 09:51:12           lundi 23 novembre 2026 10:00:40</pre>
<p>Votre collègue ajoute : « Le serveur sera converti en version commerciale plus tard, une fois en production. Pour le DSRM, j'ai mis le même mot de passe que l'Administrateur, je le retiendrai. »</p>
<ol>
  <li>Listez tous les points qui empêchent de promouvoir le serveur en l'état et, pour chacun, la correction et la raison.</li>
  <li>Quelles valeurs doivent être décidées et notées dans le dossier d'exploitation avant de lancer la promotion ?</li>
</ol>`,
      correction: `
<ol>
  <li>Points bloquants :
    <ul>
      <li><strong>Nom aléatoire</strong> <code>WIN-2BQ7H4T9LKE</code> : renommer en <code>SRV-DC01</code> <strong>avant</strong> la promotion ; renommer un contrôleur ensuite est possible mais délicat.</li>
      <li><strong>Adresse obtenue par DHCP</strong> : la fixer (<code>10.10.10.10/24</code>, passerelle <code>10.10.10.254</code>). Les clients trouvent le contrôleur par l'adresse publiée dans le DNS : elle ne doit jamais changer.</li>
      <li><strong>DNS de la box</strong> (192.168.1.1) : la promotion fonctionnerait, mais le contrôleur tenterait d'enregistrer ses SRV dans un DNS qui ne les connaît pas. Sur un contrôleur : l'autre contrôleur en préféré, <code>127.0.0.1</code> en dernier ; jamais de DNS de box ou public.</li>
      <li><strong>Écart d'horloge</strong> de 9 minutes 28 secondes : supérieur à la tolérance Kerberos de 5 minutes ; régler le fuseau de Paris et l'heure avant de continuer.</li>
      <li><strong>Version d'évaluation</strong> : la conversion en version commerciale (<code>DISM /Online /Set-Edition</code>) n'est pas possible sur un contrôleur de domaine. Il faut convertir <strong>avant</strong> la promotion (vu en m10-c01).</li>
      <li><strong>Mot de passe DSRM</strong> : il protège un compte propre à chaque contrôleur, utilisé pour les réparations de l'annuaire. Réutiliser le mot de passe de l'administrateur affaiblit les deux ; « je le retiendrai » ne suffit pas : on l'oublie justement parce qu'on ne s'en sert presque jamais. Un mot de passe robuste distinct, rangé immédiatement dans le coffre-fort de l'équipe.</li>
      <li>À vérifier aussi : <strong>mises à jour</strong> installées, on ne promeut pas un serveur en retard de correctifs.</li>
    </ul>
  </li>
  <li>Les trois valeurs gravées dans le marbre : le <strong>nom DNS</strong> du domaine (sous-domaine d'un domaine public possédé par l'entreprise), le <strong>nom NetBIOS</strong> (15 caractères au plus, sans point), les <strong>niveaux fonctionnels</strong> de forêt et de domaine (le plus élevé, si tous les contrôleurs sont sous Windows Server 2025). Plus l'emplacement de rangement du mot de passe DSRM.</li>
</ol>`
    },
    {
      titre: "Lire et compléter un script de promotion",
      niveau: 1,
      enonce: `
<p>Voici le script de création de la forêt de Transports Durand, généré par l'écran « Afficher le script » de l'assistant, puis légèrement modifié :</p>
<pre><code class="lang-powershell">Install-WindowsFeature -Name AD-Domain-Services -IncludeManagementTools
$dsrm = Read-Host -AsSecureString -Prompt 'Mot de passe DSRM'
Install-ADDSForest -DomainName 'ad.durand-transports.example' -DomainNetbiosName 'DURAND' -InstallDns -DatabasePath 'C:&#92;Windows&#92;NTDS' -LogPath 'C:&#92;Windows&#92;NTDS' -SysvolPath 'C:&#92;Windows&#92;SYSVOL' -SafeModeAdministratorPassword $dsrm</code></pre>
<ol>
  <li>Quelle cmdlet manque-t-il entre la deuxième et la troisième ligne pour respecter la méthode du cours ? Écrivez-la.</li>
  <li>Expliquez le rôle des paramètres <code>-InstallDns</code>, <code>-DatabasePath</code> et <code>-SafeModeAdministratorPassword</code>.</li>
  <li>Pourquoi l'écran « Afficher le script » est-il recommandé plutôt que la copie d'une commande trouvée dans un tutoriel, en particulier pour les paramètres <code>-ForestMode</code> et <code>-DomainMode</code> ?</li>
  <li>Après le redémarrage, avec quel compte ouvrez-vous la session, et que sont devenus les comptes locaux du serveur ?</li>
  <li>Écrivez les commandes qui vérifient les services essentiels, les partages et les informations du domaine.</li>
</ol>`,
      correction: `
<ol>
  <li>La cmdlet de test, qui exécute toutes les vérifications préalables sans rien modifier :
<pre><code class="lang-powershell">Test-ADDSForestInstallation -DomainName 'ad.durand-transports.example' -DomainNetbiosName 'DURAND' -InstallDns -SafeModeAdministratorPassword $dsrm</code></pre>
  Elle signale par exemple une adresse dynamique, un nom NetBIOS déjà utilisé ou un mot de passe DSRM trop faible. Deux avertissements sont presque toujours présents et normaux : les paramètres de sécurité par défaut des contrôleurs 2025 qui peuvent gêner de très anciens clients, et l'impossibilité de créer une délégation DNS dans la zone parente hébergée chez un prestataire.</li>
  <li><code>-InstallDns</code> installe le rôle Serveur DNS et crée la zone <code>ad.durand-transports.example</code> intégrée à l'annuaire (valeur par défaut pour une nouvelle forêt). <code>-DatabasePath</code> indique l'emplacement de la base <code>ntds.dit</code> (ici la valeur par défaut). <code>-SafeModeAdministratorPassword</code> reçoit le mot de passe DSRM sous forme de chaîne sécurisée, saisie masquée par <code>Read-Host -AsSecureString</code> ; s'il est omis, la cmdlet le demande.</li>
  <li>L'assistant génère exactement la commande correspondant à vos choix, avec les valeurs reconnues par <strong>votre</strong> version du système. Les valeurs des niveaux fonctionnels ne sont pas toutes listées dans la documentation et varient selon les versions : une valeur recopiée d'un tutoriel ancien peut être refusée, ou créer la forêt à un niveau inférieur à celui voulu. On vérifie aussi par la complétion (<kbd>Tab</kbd> après <code>-ForestMode</code>). Le script généré documente la création.</li>
  <li>Avec <code>DURAND&#92;Administrateur</code> : l'ancien compte Administrateur local est devenu l'administrateur du domaine. Un contrôleur de domaine n'a plus de base de comptes locale : comptes et groupes locaux disparaissent au profit de ceux du domaine.</li>
  <li>
<pre><code class="lang-powershell">Get-Service -Name NTDS, Netlogon, Kdc, DNS, ADWS, DFSR | Format-Table Name, Status
Get-SmbShare -Name SYSVOL, NETLOGON
Get-ADDomain | Format-List DNSRoot, NetBIOSName, PDCEmulator
Get-ADForest | Format-List Name, SchemaMaster, Sites</code></pre>
  Tous les services doivent être <code>Running</code>, les deux partages présents (sinon la promotion n'est pas terminée correctement et les stratégies de groupe ne s'appliqueront pas), et <code>PDCEmulator</code> doit désigner <code>SRV-DC01</code> : le premier contrôleur porte les cinq rôles FSMO.</li>
</ol>`
    },
    {
      titre: "Second contrôleur, sites et accueil des postes",
      niveau: 2,
      enonce: `
<p>La forêt existe sur <code>SRV-DC01</code>. Écrivez les commandes, en indiquant sur quel serveur les exécuter, pour :</p>
<ol>
  <li>préparer le DNS de <code>SRV-DC02</code>, installer le rôle et le promouvoir en second contrôleur avec DNS, en répliquant depuis <code>SRV-DC01</code>, puis corriger son DNS après le redémarrage ;</li>
  <li>vérifier la réplication entre les deux contrôleurs ;</li>
  <li>renommer le site par défaut en <code>LYON-SIEGE</code>, créer <code>GRENOBLE-AGENCE</code>, déclarer les deux sous-réseaux, inclure Grenoble dans le lien de sites et ramener la fréquence à 15 minutes ;</li>
  <li>faire arriver les nouveaux ordinateurs dans <code>OU=Postes,OU=Siege</code> et ramener le quota de jonction à zéro.</li>
</ol>
<p>Expliquez ensuite pourquoi le DNS de <code>SRV-DC02</code> pointe vers <code>10.10.10.10</code> seul avant la promotion, et pourquoi le quota de jonction par défaut est dangereux.</p>`,
      correction: `
<p><strong>1. Sur SRV-DC02</strong> (nom, adresse fixe et mises à jour déjà faits) :</p>
<pre><code class="lang-powershell">Set-DnsClientServerAddress -InterfaceAlias 'Ethernet' -ServerAddresses 10.10.10.10
Install-WindowsFeature -Name AD-Domain-Services -IncludeManagementTools
$cred = Get-Credential -UserName 'DURAND&#92;Administrateur' -Message 'Compte du domaine'
$dsrm = Read-Host -AsSecureString -Prompt 'Mot de passe DSRM de SRV-DC02'
Install-ADDSDomainController -DomainName 'ad.durand-transports.example' -Credential $cred -InstallDns -SiteName 'Default-First-Site-Name' -ReplicationSourceDC 'SRV-DC01.ad.durand-transports.example' -SafeModeAdministratorPassword $dsrm

# Après le redémarrage : l'autre contrôleur d'abord, soi-même en dernier
Set-DnsClientServerAddress -InterfaceAlias 'Ethernet' -ServerAddresses 10.10.10.10, 127.0.0.1</code></pre>
<p>Le site s'appelle encore <code>Default-First-Site-Name</code> si les sites n'ont pas été déclarés avant. Le nouveau contrôleur est catalogue global par défaut. Pensez aux redirecteurs sur <code>SRV-DC02</code> (<code>Set-DnsServerForwarder</code>) : ce réglage n'est pas répliqué.</p>
<p><strong>2. Sur l'un des contrôleurs</strong> : <code>repadmin /replsummary</code> ; la colonne des échecs doit afficher 0 pour les deux contrôleurs.</p>
<p><strong>3. Sur un contrôleur</strong> (module ActiveDirectory) :</p>
<pre><code class="lang-powershell">$config = (Get-ADRootDSE).configurationNamingContext
Rename-ADObject -Identity "CN=Default-First-Site-Name,CN=Sites,$config" -NewName 'LYON-SIEGE'
New-ADReplicationSite -Name 'GRENOBLE-AGENCE' -Description 'Agence de Grenoble'
New-ADReplicationSubnet -Name '10.10.0.0/16' -Site 'LYON-SIEGE' -Location 'Lyon, siège'
New-ADReplicationSubnet -Name '10.20.0.0/16' -Site 'GRENOBLE-AGENCE' -Location 'Grenoble, agence'
Set-ADReplicationSiteLink -Identity 'DEFAULTIPSITELINK' -SitesIncluded @{ Add = 'GRENOBLE-AGENCE' } -ReplicationFrequencyInMinutes 15
Get-ADReplicationSubnet -Filter * | Format-Table Name, Site</code></pre>
<p><strong>4. Sur un contrôleur</strong> (après création des UO <code>Siege</code> et <code>Postes</code>) :</p>
<pre><code class="lang-cmd">redircmp "OU=Postes,OU=Siege,DC=ad,DC=durand-transports,DC=example"</code></pre>
<pre><code class="lang-powershell">Set-ADDomain -Identity 'ad.durand-transports.example' -Replace @{ 'ms-DS-MachineAccountQuota' = 0 }
Get-ADDomain | Select-Object -ExpandProperty 'ms-DS-MachineAccountQuota'</code></pre>
<p><strong>Explications.</strong> Avant sa promotion, <code>SRV-DC02</code> n'héberge pas encore la zone du domaine : c'est en interrogeant <code>SRV-DC01</code> qu'il trouve les enregistrements SRV du domaine qu'il doit rejoindre. Après, la recommandation s'applique : l'autre contrôleur en préféré, la boucle locale en dernier. Le quota par défaut permet à <strong>tout utilisateur authentifié</strong> de joindre jusqu'à 10 ordinateurs, donc de créer des comptes d'ordinateur : un salarié, ou un attaquant qui a volé un mot de passe, dispose ainsi d'un point de départ connu pour des attaques d'élévation de privilèges. On le ramène à 0 et on délègue la jonction aux techniciens.</p>`
    },
    {
      titre: "Traiter quatre tickets de jonction",
      niveau: 2,
      enonce: `
<p>Pour chaque ticket, donnez la cause la plus probable, la vérification qui la confirme et la correction.</p>
<ol>
  <li>Un technicien tente de joindre <code>PC-SIE-031</code> et obtient : « Un contrôleur de domaine Active Directory pour le domaine ad.durand-transports.example n'a pas pu être contacté » (libellé représentatif). Le poste navigue sur Internet sans problème.</li>
  <li>Un commercial a acheté un portable en grande surface. Dans <code>sysdm.cpl</code>, la case « Domaine » est introuvable.</li>
  <li>Après réinstallation de <code>PC-SIE-019</code>, le prestataire, dont le compte n'a que le droit de joindre des postes, obtient un message indiquant qu'un compte portant le même nom existe et que sa réutilisation est bloquée par une stratégie de sécurité.</li>
  <li>Un technicien lance <code>Add-Computer</code> dans PowerShell 7 et obtient une erreur indiquant que la commande n'est pas reconnue.</li>
  <li>Le lundi matin, sur <code>PC-SIE-022</code>, restauré vendredi à partir d'une image de janvier, l'utilisateur obtient : « La relation d'approbation entre cette station de travail et le domaine principal a échoué. »</li>
</ol>`,
      correction: `
<ol>
  <li><strong>DNS</strong>, dans neuf cas sur dix : le poste interroge un serveur qui ne connaît pas la zone du domaine (Internet fonctionne car ce serveur résout les noms publics). Vérification : <code>ipconfig /all</code> (serveurs DNS), <code>nslookup -type=SRV _ldap._tcp.dc._msdcs.ad.durand-transports.example</code>, <code>nltest /dsgetdc:ad.durand-transports.example</code>. Correction : étendue DHCP ou carte avec les contrôleurs <code>10.10.10.10</code> et <code>10.10.10.11</code>, <code>ipconfig /flushdns</code>, nouvelles vérifications, puis jonction. Si le DNS répond mais que la jonction échoue encore : filtrage des ports de l'annuaire (53, 88, 135, 389, 445, plage RPC dynamique) entre le VLAN des utilisateurs et celui des serveurs.</li>
  <li><strong>Windows 11 Famille</strong>, qui ne peut pas être joint à un domaine. Vérification : <code>winver</code> ou Paramètres, Système, Informations système. Correction : mise à niveau vers l'édition Professionnel (licence à acheter), puis jonction.</li>
  <li><strong>Durcissement de la réutilisation des comptes d'ordinateur</strong> (mises à jour d'octobre 2022) : le compte <code>PC-SIE-019</code> existe déjà et a été créé par quelqu'un d'autre. Vérification : <code>Get-ADComputer PC-SIE-019</code> et son créateur dans l'annuaire. Correction : supprimer l'ancien compte d'ordinateur avant la jonction (un poste réinstallé n'a pas de droits à conserver), ou pré-créer les comptes en désignant le compte du prestataire comme autorisé à les joindre. Surtout pas : confier un compte <em>Admins du domaine</em> au prestataire.</li>
  <li><code>Add-Computer</code>, <code>Remove-Computer</code> et <code>Test-ComputerSecureChannel</code> appartiennent à <strong>Windows PowerShell 5.1</strong> et ne sont pas disponibles dans PowerShell 7. Correction : ouvrir la console « Windows PowerShell » livrée avec le système, en administrateur.</li>
  <li><strong>Canal sécurisé rompu</strong> : depuis janvier, le poste a changé plusieurs fois son mot de passe machine (tous les 30 jours par défaut) ; l'image restaurée contient une valeur périmée qui ne correspond plus à celle du compte dans l'annuaire. Correction, depuis une session locale ou un compte en cache, dans Windows PowerShell 5.1 en administrateur :
<pre><code class="lang-powershell">Test-ComputerSecureChannel -Verbose
Test-ComputerSecureChannel -Repair -Credential 'DURAND&#92;adm.dupont'</code></pre>
  Sortir puis rejoindre le domaine est plus lourd (session locale, deux redémarrages) et peut buter sur le durcissement de la réutilisation des comptes vu au ticket 3 ; ce n'est que si le compte d'ordinateur a été supprimé entre-temps qu'un nouveau SID est créé et que le poste perd ses appartenances aux groupes et ses droits.</li>
</ol>`
    },
    {
      titre: "Préparer trois postes pour l'agence de Grenoble",
      niveau: 3,
      enonce: `
<p>Trois postes neufs, <code>PC-GRE-008</code> à <code>PC-GRE-010</code>, sont préparés à l'atelier de Lyon dans un réseau isolé, sans accès aux contrôleurs, puis expédiés à Grenoble où aucun technicien n'est présent. À l'agence, Sandrine Bernard les branchera simplement. La direction exige : postes déjà rangés dans la bonne UO à leur première connexion ; aucun compte à privilèges confié à l'agence ; aucun secret qui traîne.</p>
<ol>
  <li>Proposez la méthode de jonction adaptée et justifiez-la.</li>
  <li>Écrivez, pour <code>PC-GRE-008</code>, les commandes exécutées sur une machine du domaine, puis sur le poste à l'atelier.</li>
  <li>Comment pré-créer ces trois comptes d'ordinateur en une boucle PowerShell, et quel intérêt présente la pré-création pour la suite de la vie de ces postes ?</li>
  <li>Quels contrôles demandez-vous à distance une fois les postes allumés à Grenoble ? Quel contrôleur s'attendrait-on à voir dans <code>%LOGONSERVER%</code>, et pourquoi ?</li>
  <li>Quels risques de sécurité présente cette procédure et comment les maîtrisez-vous ?</li>
</ol>`,
      correction: `
<ol>
  <li>La <strong>jonction hors connexion</strong> avec <code>djoin</code> : elle permet de préparer la jonction sur un poste qui n'a pas accès aux contrôleurs ; le poste termine la jonction à son premier contact avec un contrôleur. Combinée à la <strong>pré-création</strong> des comptes dans <code>OU=Postes,OU=Grenoble</code>, elle place les postes dans la bonne UO sans aucune manipulation sur place.</li>
  <li>Sur une machine du domaine, avec un compte autorisé (par exemple <code>adm.dupont</code>) :
<pre><code class="lang-cmd">djoin /provision /domain ad.durand-transports.example /machine PC-GRE-008 /machineou "OU=Postes,OU=Grenoble,DC=ad,DC=durand-transports,DC=example" /savefile PC-GRE-008.txt</code></pre>
  Sur le poste <code>PC-GRE-008</code>, à l'atelier, en administrateur, puis redémarrage :
<pre><code class="lang-cmd">djoin /requestodj /loadfile PC-GRE-008.txt /windowspath %SystemRoot% /localos</code></pre>
  </li>
  <li>
<pre><code class="lang-powershell">$ou = 'OU=Postes,OU=Grenoble,DC=ad,DC=durand-transports,DC=example'
foreach ($n in 8..10) {
    $nom = 'PC-GRE-{0:D3}' -f $n
    New-ADComputer -Name $nom -SamAccountName $nom -Path $ou
}
Get-ADComputer -Filter 'Name -like "PC-GRE-*"' -SearchBase $ou | Select-Object Name, DistinguishedName</code></pre>
  Le format <code>{0:D3}</code> produit <code>008</code>, <code>009</code>, <code>010</code>. La pré-création fixe dès maintenant l'UO, donc les stratégies de groupe de l'agence ; elle permet aussi, lors d'une réinstallation future, de désigner dans la console un compte ou un groupe autorisé à reprendre ce compte d'ordinateur, ce qui évite le blocage de réutilisation sans recourir à un compte d'administration du domaine.</li>
  <li>À distance (PowerShell distant, Kerberos) ou par téléphone avec l'utilisatrice : <code>whoami</code>, <code>echo %LOGONSERVER%</code>, <code>nltest /sc_verify:ad.durand-transports.example</code> (canal sécurisé), <code>gpresult /r</code> (stratégies et UO), et dans l'annuaire <code>Get-ADComputer PC-GRE-008</code>. <code>%LOGONSERVER%</code> affichera <code>SRV-DC01</code> ou <code>SRV-DC02</code> : l'agence n'a pas de contrôleur ; grâce au sous-réseau <code>10.20.0.0/16</code> déclaré dans le site <code>GRENOBLE-AGENCE</code>, les postes y sont reconnus comme grenoblois et s'authentifient à travers la liaison inter-sites auprès des contrôleurs du siège.</li>
  <li>Risques et parades :
    <ul>
      <li>Le fichier produit par <code>djoin /provision</code> <strong>contient le mot de passe initial du compte d'ordinateur</strong> : on le conserve sur un support maîtrisé et on le <strong>supprime</strong> après usage, sur la machine d'administration comme sur le poste.</li>
      <li>Aucun mot de passe d'administration n'est communiqué à l'agence : la jonction est terminée par le poste lui-même.</li>
      <li>Le quota de jonction étant à 0, seule la délégation donnée aux techniciens permet de joindre ; personne à l'agence ne peut créer de comptes d'ordinateur.</li>
      <li>Si un poste se perd pendant le transport, désactiver son compte d'ordinateur dans l'annuaire.</li>
    </ul>
  </li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Quel est l'effet de la seule commande Install-WindowsFeature -Name AD-Domain-Services -IncludeManagementTools ?", choix: ["Elle crée la forêt avec les valeurs par défaut, puis redémarre le serveur pour terminer la promotion en contrôleur","Elle installe les binaires et les outils du rôle ; le serveur n'est pas encore contrôleur de domaine", "Elle promeut le serveur en contrôleur d'un domaine existant", "Elle installe le rôle DNS et crée la zone du domaine"], bonne: 1, explication: "La promotion se fait en deux temps : installer les binaires (et les modules ActiveDirectory et ADDSDeployment), puis promouvoir avec Install-ADDSForest ou Install-ADDSDomainController. Après la seule installation, le serveur reste un simple serveur membre d'un groupe de travail." },
      { q: "Que fait Test-ADDSForestInstallation ?", choix: ["Il vérifie les prérequis de la création de la forêt sans rien modifier", "Il crée une forêt de test isolée", "Il vérifie que la réplication fonctionne entre tous les contrôleurs de la forêt existante","Il teste le mot de passe de l'Administrateur du domaine"], bonne: 0, explication: "La cmdlet exécute toutes les vérifications préalables (adresse dynamique, nom NetBIOS déjà utilisé, mot de passe DSRM trop faible) sans rien changer. La réplication se contrôle avec repadmin." },
      { q: "À quoi sert le mot de passe DSRM saisi lors de la promotion ?", choix: ["Il devient le mot de passe de DURAND\\Administrateur, le compte qui administre le domaine après le redémarrage", "Il chiffre la base ntds.dit", "Il remplace le mot de passe du compte krbtgt", "Il protège un compte propre au contrôleur, utilisé pour démarrer en mode de restauration"], bonne: 3, explication: "Le DSRM est un mode de démarrage de réparation ou de restauration de l'annuaire. Son mot de passe est propre à chaque contrôleur ; on s'en sert rarement, d'où l'obligation de le ranger dans le coffre-fort de l'équipe." },
      { q: "Quel est le moyen le plus sûr d'obtenir la commande Install-ADDSForest avec les valeurs exactes de votre version du système ?", choix: ["Recopier la commande d'un tutoriel récent", "Utiliser la valeur Default pour tous les paramètres", "Utiliser l'écran « Afficher le script » de l'assistant de promotion", "Lancer Get-Help Install-ADDSForest -Online"], bonne: 2, explication: "Le dernier écran de l'assistant génère exactement la commande correspondant aux choix faits, avec les valeurs reconnues par le système. La documentation ne liste pas toutes les valeurs des niveaux fonctionnels : la complétion par Tab permet aussi de les vérifier." },
      { q: "Après la promotion de SRV-DC01, lequel de ces contrôles montre que la promotion ne s'est pas terminée correctement ?", choix: ["Les partages SYSVOL et NETLOGON n'apparaissent toujours pas plusieurs minutes après le redémarrage", "Le service ADWS est démarré", "PDCEmulator désigne SRV-DC01, qui détient aussi les quatre autres rôles FSMO de la forêt et du domaine","dcdiag signale des erreurs dans le journal pendant les premières minutes"], bonne: 0, explication: "Sans SYSVOL et NETLOGON, les stratégies de groupe ne pourront pas s'appliquer. ADWS démarré et l'émulateur PDC sur le premier contrôleur sont normaux ; des erreurs de dcdiag juste après la promotion sont fréquentes : on le relance un quart d'heure plus tard." },
      { q: "Avant la promotion de SRV-DC02, quel serveur DNS doit-il utiliser ?", choix: ["127.0.0.1", "10.10.10.10 (SRV-DC01)", "Le DNS du fournisseur d'accès", "10.10.10.11 puis 127.0.0.1"], bonne: 1, explication: "SRV-DC02 trouve le domaine en interrogeant SRV-DC01, qui héberge la zone. Après la promotion seulement, on place l'autre contrôleur en préféré et la boucle locale en dernier. Un DNS public ne connaît pas la zone du domaine." },
      { q: "Un poste de Grenoble (10.20.20.35) doit être rattaché au site GRENOBLE-AGENCE. Que faut-il déclarer ?", choix: ["Un contrôleur de domaine en lecture seule à Grenoble", "Une UO Grenoble contenant le poste", "Une approbation transitive entre le site du siège et celui de l'agence de Grenoble","Le sous-réseau 10.20.0.0/16 associé au site GRENOBLE-AGENCE"], bonne: 3, explication: "Ce sont les sous-réseaux, associés aux sites, qui rattachent les postes à un site selon leur adresse. L'UO sert à ranger et à appliquer des GPO ; les approbations relient des domaines, pas des sites ; un RODC n'est pas nécessaire pour déclarer le site." },
      { q: "À quoi sert la commande redircmp ?", choix: ["À déplacer tous les ordinateurs existants vers une UO", "À rediriger les dossiers Documents et Bureau des utilisateurs vers le serveur de fichiers du domaine","À changer l'emplacement où sont créés par défaut les nouveaux comptes d'ordinateur", "À rediriger les requêtes DNS vers un autre contrôleur"], bonne: 2, explication: "Par défaut, un ordinateur joint arrive dans le conteneur Computers, où aucune GPO ne peut être liée. redircmp désigne une UO à la place, par exemple OU=Postes,OU=Siege. Les ordinateurs déjà joints ne sont pas déplacés." },
      { q: "Quelle est la valeur par défaut de ms-DS-MachineAccountQuota, et que recommande-t-on ?", choix: ["10 ; la ramener à 0 et déléguer la jonction aux techniciens", "0 ; la laisser ainsi", "Illimitée ; la limiter à 10 par utilisateur pour éviter la création massive de comptes","1 ; la porter à 50 pour les techniciens"], bonne: 0, explication: "Par défaut, tout utilisateur authentifié peut joindre 10 ordinateurs, ce qui a servi de point de départ à des attaques d'élévation de privilèges. On ramène le quota à 0 et on délègue explicitement la jonction." },
      { q: "Pourquoi n'utilise-t-on pas le compte Administrateur du domaine pour joindre les postes ?", choix: ["Parce qu'il ne peut joindre que les serveurs", "Parce qu'il est désactivé après la création de la forêt", "Parce que Windows 11 refuse ce compte", "Pour utiliser un compte nominatif doté du moindre privilège"], bonne: 3, explication: "Chaque technicien dispose d'un compte d'administration nominatif, distinct de son compte quotidien (adm.dupont). En production, le moindre privilège voudrait qu'un compte réservé à la jonction n'ait que ce droit, délégué sur l'UO Postes." },
      { q: "Que contient le fichier produit par djoin /provision, et qu'en fait-on ?", choix: ["La liste des GPO du poste ; on l'archive", "Le mot de passe initial du compte d'ordinateur ; on le supprime après usage", "Le mot de passe du compte qui a lancé la commande ; on le chiffre", "Le certificat du contrôleur de domaine ; on l'importe sur tous les postes"], bonne: 1, explication: "Le fichier permet au poste de terminer la jonction sans contact immédiat avec un contrôleur ; il contient le mot de passe initial du compte d'ordinateur, donc il est sensible et doit être supprimé après usage." },
      { q: "Un poste restauré à partir d'une image ancienne affiche « La relation d'approbation entre cette station de travail et le domaine principal a échoué ». Que faites-vous ?", choix: ["Supprimer le compte d'ordinateur dans l'annuaire puis attendre la réplication", "Réinstaller le poste", "Ouvrir une session locale et lancer Test-ComputerSecureChannel -Repair avec un compte autorisé", "Vider le cache DNS du poste avec ipconfig /flushdns puis rouvrir la session"], bonne: 2, explication: "Le mot de passe machine de l'image est périmé. Test-ComputerSecureChannel -Repair le réinitialise des deux côtés sans quitter le domaine. Le cache DNS n'a aucun rapport avec le mot de passe machine ; sortir puis rejoindre le domaine fonctionnerait aussi, mais en plus lourd (session locale, deux redémarrages)." },
      { q: "Sur un poste joint, quelle commande teste le canal sécurisé avec le domaine ?", choix: ["nltest /sc_verify:ad.durand-transports.example", "echo %LOGONSERVER%", "whoami /groups", "gpresult /r, qui affiche aussi le contrôleur utilisé et l'état du canal"], bonne: 0, explication: "nltest /sc_verify vérifie le canal sécurisé fondé sur le mot de passe du compte d'ordinateur. %LOGONSERVER% indique le contrôleur qui a authentifié la session, whoami /groups les groupes du compte connecté, et gpresult /r les stratégies appliquées, sans tester le canal sécurisé." },
      { q: "Vous devez renommer PC-SIE-040, déjà joint, en PC-SIE-041. Quelle commande convient ?", choix: ["Rename-Computer -NewName 'PC-SIE-041' -Restart, lancé sans identifiants dans une session d'administrateur local du poste","Rename-ADObject sur le compte d'ordinateur seulement", "Add-Computer -NewName 'PC-SIE-041'", "Rename-Computer -NewName 'PC-SIE-041' -DomainCredential 'DURAND\\adm.dupont' -Restart"], bonne: 3, explication: "Pour un poste joint, il faut des identifiants du domaine, car le compte d'ordinateur est renommé en même temps que le poste. Renommer seulement l'objet de l'annuaire désynchroniserait le poste et son compte." }
    ]
  },
  tp: {
    titre: "Créer la forêt ad.durand-transports.example et joindre PC-SIE-012",
    duree: "3 h",
    objectif: "Promouvoir SRV-DC01 en premier contrôleur de la forêt, ajouter SRV-DC02, déclarer les sites et sous-réseaux, préparer l'accueil des postes, joindre un poste Windows 11 au domaine, puis provoquer et réparer une rupture du canal sécurisé.",
    materiel: [
      "Les VM SRV-DC01 et SRV-DC02 des TP de m10-c01 et m10-c02 (rôle AD DS installé, adresses fixes, réseau interne LAB)",
      "Une VM PC-SIE-012 sous Windows 11 Entreprise en version d'évaluation : 2 processeurs, 4 Go de RAM, 64 Go de disque, EFI, démarrage sécurisé et TPM 2.0 virtuel, réseau interne LAB",
      "Un compte administrateur local sur PC-SIE-012, créé à l'installation (il servira à réparer le canal sécurisé)",
      "Environ 10 Go de RAM libres sur l'hôte (réduire SRV-DC01 à 3 Go si nécessaire)"
    ],
    etapes: [
      { titre: "Préparer SRV-DC01 et tester la création de la forêt", html: `
<p>Sur <code>SRV-DC01</code>, appliquez l'ordre définitif des serveurs DNS, puis vérifiez les prérequis :</p>
<pre><code class="lang-powershell">Set-DnsClientServerAddress -InterfaceAlias 'Ethernet' -ServerAddresses 10.10.10.11, 127.0.0.1
Get-DnsClientServerAddress -InterfaceAlias 'Ethernet' -AddressFamily IPv4
Get-TimeZone
Get-WindowsFeature -Name AD-Domain-Services, RSAT-AD-PowerShell
$dsrm = Read-Host -AsSecureString -Prompt 'Mot de passe DSRM'
Test-ADDSForestInstallation -DomainName 'ad.durand-transports.example' -DomainNetbiosName 'DURAND' -InstallDns -SafeModeAdministratorPassword $dsrm</code></pre>
<p>Notez chaque avertissement et classez-le : normal (paramètres de sécurité par défaut, délégation DNS impossible) ou à corriger. Le résultat final doit être <code>Success</code>. Rangez le mot de passe DSRM dans votre fiche de TP comme vous le feriez dans le coffre-fort de l'équipe.</p>` },
      { titre: "Promouvoir SRV-DC01 avec l'assistant et conserver le script", html: `
<p>Dans le Gestionnaire de serveur, cliquez sur le drapeau jaune, puis <em>Promouvoir ce serveur en contrôleur de domaine</em>. Choisissez <em>Ajouter une nouvelle forêt</em>, nom <code>ad.durand-transports.example</code>, niveaux fonctionnels les plus élevés proposés, DNS et catalogue global cochés, nom NetBIOS <code>DURAND</code>, chemins par défaut.</p>
<p>Sur l'écran de vérification, cliquez sur <strong>Afficher le script</strong> et enregistrez le contenu dans <code>C:&#92;Admin&#92;creation-foret.ps1</code> : relevez les valeurs exactes de <code>-ForestMode</code> et <code>-DomainMode</code> sur votre version. Lancez ensuite l'installation. Après le redémarrage automatique, ouvrez la session avec <code>DURAND&#92;Administrateur</code>.</p>` },
      { titre: "Vérifier le premier contrôleur et configurer le DNS", html: `
<pre><code class="lang-powershell">Get-Service -Name NTDS, Netlogon, Kdc, DNS, ADWS, DFSR | Format-Table Name, Status
Get-SmbShare -Name SYSVOL, NETLOGON
Get-ADDomain | Format-List DNSRoot, NetBIOSName, PDCEmulator
Get-ADForest | Format-List Name, SchemaMaster, Sites
Set-DnsServerForwarder -IPAddress 192.0.2.53, 198.51.100.53
Add-DnsServerPrimaryZone -NetworkId '10.10.10.0/24' -ReplicationScope 'Domain' -DynamicUpdate 'Secure'</code></pre>
<pre><code class="lang-cmd">nslookup -type=SRV _ldap._tcp.dc._msdcs.ad.durand-transports.example
nltest /dsgetdc:ad.durand-transports.example
dcdiag /q</code></pre>
<p>Les redirecteurs du référentiel ne répondent pas dans le réseau isolé <code>LAB</code> : la résolution des noms Internet échouera, c'est attendu. Si <code>dcdiag /q</code> affiche des erreurs, relancez-le un quart d'heure plus tard avant de chercher plus loin.</p>` },
      { titre: "Promouvoir SRV-DC02 (Server Core)", html: `
<p>Sur la console de <code>SRV-DC02</code> (option 15 de <code>sconfig</code>) :</p>
<pre><code class="lang-powershell">Set-DnsClientServerAddress -InterfaceAlias 'Ethernet' -ServerAddresses 10.10.10.10
Resolve-DnsName -Name '_ldap._tcp.dc._msdcs.ad.durand-transports.example' -Type SRV
$cred = Get-Credential -UserName 'DURAND&#92;Administrateur' -Message 'Compte du domaine'
$dsrm = Read-Host -AsSecureString -Prompt 'Mot de passe DSRM de SRV-DC02'
Install-ADDSDomainController -DomainName 'ad.durand-transports.example' -Credential $cred -InstallDns -SiteName 'Default-First-Site-Name' -ReplicationSourceDC 'SRV-DC01.ad.durand-transports.example' -SafeModeAdministratorPassword $dsrm</code></pre>
<p>Après le redémarrage, ouvrez la session avec <code>DURAND&#92;Administrateur</code> et terminez :</p>
<pre><code class="lang-powershell">Set-DnsClientServerAddress -InterfaceAlias 'Ethernet' -ServerAddresses 10.10.10.10, 127.0.0.1
Set-DnsServerForwarder -IPAddress 192.0.2.53, 198.51.100.53
repadmin /replsummary</code></pre>
<p>La colonne des échecs doit afficher 0 pour les deux contrôleurs. Sur <code>SRV-DC01</code>, Kerberos fonctionne désormais entre les deux serveurs : retirez l'entrée de laboratoire avec <code>Clear-Item -Path WSMan:&#92;localhost&#92;Client&#92;TrustedHosts -Force</code>, puis testez <code>Invoke-Command -ComputerName SRV-DC02 -ScriptBlock { hostname }</code> sans identifiants.</p>` },
      { titre: "Déclarer les sites et les sous-réseaux", html: `
<p>Sur <code>SRV-DC01</code>, appliquez le script de la section 5 du cours (renommage en <code>LYON-SIEGE</code>, site <code>GRENOBLE-AGENCE</code>, sous-réseaux <code>10.10.0.0/16</code> et <code>10.20.0.0/16</code>, lien <code>DEFAULTIPSITELINK</code> à 15 minutes), puis contrôlez dans la console <code>dssite.msc</code> que les deux contrôleurs apparaissent sous <code>LYON-SIEGE</code> et que le lien inclut les deux sites :</p>
<pre><code class="lang-powershell">Get-ADReplicationSite -Filter * | Select-Object Name
Get-ADReplicationSubnet -Filter * | Format-Table Name, Site
Get-ADReplicationSiteLink -Identity 'DEFAULTIPSITELINK' | Format-List SitesIncluded, ReplicationFrequencyInMinutes</code></pre>` },
      { titre: "Préparer l'accueil des ordinateurs", html: `
<p>Toujours sur <code>SRV-DC01</code>, créez les UO minimales du cours, redirigez le conteneur Computers, créez le compte <code>adm.dupont</code> et ramenez le quota de jonction à zéro :</p>
<pre><code class="lang-powershell">$dom = 'DC=ad,DC=durand-transports,DC=example'
New-ADOrganizationalUnit -Name 'Siege' -Path $dom
New-ADOrganizationalUnit -Name 'Postes' -Path "OU=Siege,$dom"
New-ADOrganizationalUnit -Name 'Grenoble' -Path $dom
New-ADOrganizationalUnit -Name 'Postes' -Path "OU=Grenoble,$dom"
New-ADOrganizationalUnit -Name 'Serveurs' -Path $dom
New-ADOrganizationalUnit -Name 'Administration' -Path $dom
New-ADOrganizationalUnit -Name 'Comptes-Admin' -Path "OU=Administration,$dom"
redircmp "OU=Postes,OU=Siege,$dom"
New-ADUser -Name 'Admin Dupont' -SamAccountName 'adm.dupont' -UserPrincipalName 'adm.dupont@ad.durand-transports.example' -Path "OU=Comptes-Admin,OU=Administration,$dom" -AccountPassword (Read-Host -AsSecureString -Prompt 'Mot de passe') -Enabled $true
Add-ADGroupMember -Identity 'Admins du domaine' -Members 'adm.dupont'
Set-ADDomain -Identity 'ad.durand-transports.example' -Replace @{ 'ms-DS-MachineAccountQuota' = 0 }
Get-ADDomain | Select-Object -ExpandProperty 'ms-DS-MachineAccountQuota'</code></pre>
<p>Sur un système anglais, le groupe s'appelle <code>Domain Admins</code>. <code>redircmp</code> est un exécutable : il fonctionne aussi depuis PowerShell, la variable <code>$dom</code> étant remplacée dans la chaîne entre guillemets doubles.</p>` },
      { titre: "Installer et préparer PC-SIE-012", html: `
<p>Installez Windows 11 Entreprise (évaluation) dans la VM <code>PC-SIE-012</code>, avec un compte local d'administration. En production, ce poste reçoit son adresse par DHCP dans le VLAN 20 (habituellement <code>10.10.20.117</code>) ; le laboratoire n'a pas de routeur entre VLAN, aussi lui donne-t-on une adresse fixe <strong>de laboratoire</strong> dans le réseau des serveurs. Dans Windows PowerShell en administrateur :</p>
<pre><code class="lang-powershell">$carte = (Get-NetAdapter | Where-Object Status -eq 'Up').Name
New-NetIPAddress -InterfaceAlias $carte -IPAddress 10.10.10.117 -PrefixLength 24 -DefaultGateway 10.10.10.254
Set-DnsClientServerAddress -InterfaceAlias $carte -ServerAddresses 10.10.10.10, 10.10.10.11
Set-TimeZone -Id 'Romance Standard Time'
Rename-Computer -NewName 'PC-SIE-012' -Restart</code></pre>
<p>Après le redémarrage, vérifiez l'édition (<code>winver</code> : Entreprise), puis le DNS et la localisation du domaine :</p>
<pre><code class="lang-cmd">ipconfig /all
nltest /dsgetdc:ad.durand-transports.example</code></pre>` },
      { titre: "Joindre PC-SIE-012 au domaine", html: `
<p>Dans la console <strong>Windows PowerShell</strong> (et non PowerShell 7) ouverte en administrateur :</p>
<pre><code class="lang-powershell">Add-Computer -DomainName 'ad.durand-transports.example' -OUPath 'OU=Postes,OU=Siege,DC=ad,DC=durand-transports,DC=example' -Credential 'DURAND&#92;adm.dupont' -Restart</code></pre>
<p>Après le redémarrage, ouvrez une session avec <code>DURAND&#92;adm.dupont</code> et contrôlez :</p>
<pre><code class="lang-cmd">whoami
echo %LOGONSERVER%
nltest /sc_verify:ad.durand-transports.example</code></pre>
<p>Sur <code>SRV-DC01</code>, vérifiez l'objet et son enregistrement DNS :</p>
<pre><code class="lang-powershell">Get-ADComputer -Identity 'PC-SIE-012' | Select-Object Name, DistinguishedName, Enabled
Resolve-DnsName -Name 'pc-sie-012.ad.durand-transports.example'</code></pre>` },
      { titre: "Rompre puis réparer le canal sécurisé", html: `
<p>Fermez la session sur <code>PC-SIE-012</code>. Sur <code>SRV-DC01</code>, dans <em>Utilisateurs et ordinateurs Active Directory</em>, ouvrez <code>OU=Postes,OU=Siege</code>, clic droit sur <code>PC-SIE-012</code>, <strong>Réinitialiser le compte</strong> : le mot de passe du compte d'ordinateur dans l'annuaire ne correspond plus à celui que connaît le poste, comme après la restauration d'une image ancienne.</p>
<p>Redémarrez <code>PC-SIE-012</code> et tentez d'ouvrir une session avec <code>DURAND&#92;adm.dupont</code> : notez le message obtenu. Ouvrez alors une session avec le <strong>compte local</strong> d'administration (<code>.&#92;</code> suivi du nom du compte) et, dans Windows PowerShell en administrateur :</p>
<pre><code class="lang-powershell">Test-ComputerSecureChannel -Verbose
Test-ComputerSecureChannel -Repair -Credential 'DURAND&#92;adm.dupont'
Test-ComputerSecureChannel</code></pre>
<p>La dernière commande doit renvoyer <code>True</code>. Fermez la session locale et ouvrez de nouveau une session de domaine : elle doit réussir. Si le message n'apparaît pas tout de suite, c'est que la session a été ouverte avec des informations mises en cache : vérifiez avec <code>nltest /sc_verify</code>.</p>` }
    ],
    verification: [
      "Get-ADDomain affiche DNSRoot ad.durand-transports.example, NetBIOSName DURAND et PDCEmulator SRV-DC01",
      "Le fichier C:\\Admin\\creation-foret.ps1 contient la commande Install-ADDSForest générée par l'assistant",
      "repadmin /replsummary n'affiche aucun échec et SRV-DC02 a 10.10.10.10 puis 127.0.0.1 comme serveurs DNS",
      "Les sous-réseaux 10.10.0.0/16 et 10.20.0.0/16 sont associés respectivement à LYON-SIEGE et GRENOBLE-AGENCE",
      "ms-DS-MachineAccountQuota vaut 0 et PC-SIE-012 se trouve dans OU=Postes,OU=Siege",
      "Après réinitialisation du compte, Test-ComputerSecureChannel -Repair rétablit le canal et l'ouverture de session de domaine réussit"
    ],
    pourAllerPlusLoin: `
<p>Préparez une jonction hors connexion : sur <code>SRV-DC01</code>, provisionnez <code>PC-GRE-004</code> dans <code>OU=Postes,OU=Grenoble</code> avec <code>djoin /provision</code>, copiez le fichier sur une seconde VM Windows 11 non reliée au réseau <code>LAB</code>, appliquez-le avec <code>djoin /requestodj</code>, puis rebranchez la VM sur <code>LAB</code> et constatez que la jonction se termine. Supprimez ensuite le fichier produit. Enfin, consultez l'objet <code>PC-SIE-012</code> dans la console avec l'onglet <em>Éditeur d'attributs</em> (menu Affichage, Fonctionnalités avancées) et repérez son <code>objectSid</code> et son <code>pwdLastSet</code>.</p>`
  }
});

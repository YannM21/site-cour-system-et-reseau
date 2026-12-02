COURSE.registerChapter({
  id: "m10-c03",
  objectifs: [
    "Préparer un serveur Windows Server 2025 à devenir contrôleur de domaine (nom, adresse fixe, DNS, heure, décisions de nommage)",
    "Créer une forêt Active Directory avec Install-ADDSForest et expliquer ce que fait la promotion",
    "Vérifier un contrôleur de domaine fraîchement promu (services, partages SYSVOL et NETLOGON, enregistrements SRV, redirecteurs)",
    "Ajouter un second contrôleur de domaine et déclarer les sites et sous-réseaux de l'entreprise",
    "Préparer l'accueil des ordinateurs (UO cible, redirection du conteneur Computers, quota de jonction) et joindre un poste Windows 11 au domaine",
    "Diagnostiquer les échecs de jonction et réparer un canal sécurisé rompu"
  ],
  prerequis: [
    "Chapitre m10-c01 : installation et configuration initiale de Windows Server 2025, administration à distance",
    "Chapitre m10-c02 : concepts d'Active Directory (forêt, domaine, contrôleur de domaine, sites, DNS et enregistrements SRV)",
    "Chapitre m09-c03 : serveur DNS Windows, zones intégrées à Active Directory et redirecteurs",
    "Chapitre m09-c05 : serveur DHCP et option 006 (serveurs DNS)"
  ],
  cours: `
<h2>Introduction : le jour où le domaine naît</h2>
<p>Au chapitre m10-c02, vous avez acquis le vocabulaire : forêt, domaine, contrôleur de domaine, sites, enregistrements SRV, Kerberos. Il est temps de passer à l'acte. Ce chapitre suit la journée de travail du technicien qui crée l'annuaire de Transports Durand : il transforme <code>SRV-DC01</code> en premier contrôleur de domaine de la forêt <code>ad.durand-transports.example</code>, ajoute <code>SRV-DC02</code> pour la redondance, déclare les sites de Lyon et de Grenoble, puis joint les premiers postes.</p>
<p>Créer une forêt prend une vingtaine de minutes. Corriger une forêt mal créée peut prendre des semaines : un nom de domaine mal choisi, un contrôleur dont le DNS pointe vers la box, un poste joint avec le mauvais compte laissent des traces durables. Ce chapitre insiste donc autant sur la <strong>préparation</strong> et sur les <strong>vérifications</strong> que sur les commandes elles-mêmes. Toutes les manipulations se font en laboratoire sur des machines virtuelles du réseau interne <code>LAB</code>, avec les versions d'évaluation de Windows Server 2025 et de Windows 11.</p>

<h2>1. Préparer le futur contrôleur de domaine</h2>
<h3>La liste de contrôle</h3>
<p>Avant de cliquer sur quoi que ce soit, le serveur doit remplir des conditions précises. La plupart ont été traitées en m10-c01 ; rappelons-les sous forme de liste, car un oubli ici se paie plus tard.</p>
<table>
  <thead><tr><th>Point</th><th>Valeur pour SRV-DC01</th><th>Pourquoi</th></tr></thead>
  <tbody>
    <tr><td>Nom de l'ordinateur</td><td><code>SRV-DC01</code></td><td>Renommer un contrôleur de domaine après promotion est possible mais délicat : on nomme avant.</td></tr>
    <tr><td>Adresse IP</td><td>Fixe : <code>10.10.10.10/24</code>, passerelle <code>10.10.10.254</code></td><td>Les clients trouvent le contrôleur par son adresse publiée dans le DNS : elle ne doit jamais changer.</td></tr>
    <tr><td>Serveurs DNS de la carte</td><td><code>10.10.10.11</code> puis <code>127.0.0.1</code></td><td>Le contrôleur sera lui-même serveur DNS ; jamais de DNS de box ou public.</td></tr>
    <tr><td>Fuseau et heure</td><td>Paris, heure juste</td><td>Kerberos tolère 5 minutes d'écart (m10-c02).</td></tr>
    <tr><td>Mises à jour</td><td>Toutes installées</td><td>On ne promeut pas un serveur en retard de correctifs de sécurité.</td></tr>
    <tr><td>Compte Administrateur local</td><td>Mot de passe robuste de votre choix</td><td>Il devient l'administrateur du domaine lors de la création de la forêt.</td></tr>
  </tbody>
</table>
<p>Sur <code>SRV-DC01</code>, la configuration de m10-c01 a placé <code>10.10.10.11</code> (le futur second contrôleur) en premier serveur DNS et l'adresse de bouclage <code>127.0.0.1</code> en dernier. Tant que <code>SRV-DC02</code> n'existe pas, la première adresse ne répond pas et le serveur se rabat sur lui-même : c'est sans conséquence.</p>
<h3>Les décisions à prendre une fois pour toutes</h3>
<p>Trois valeurs sont gravées dans le marbre au moment de la création. Elles ont été discutées en m10-c02 ; notez-les dans le dossier d'exploitation avant de commencer :</p>
<ul>
  <li>le <strong>nom DNS du domaine</strong> : <code>ad.durand-transports.example</code>, sous-domaine du domaine public de l'entreprise ;</li>
  <li>le <strong>nom NetBIOS</strong> : <code>DURAND</code> (15 caractères au plus, sans point) ;</li>
  <li>le <strong>niveau fonctionnel</strong> de la forêt et du domaine : Windows Server 2025, puisque tous les contrôleurs seront sous Windows Server 2025.</li>
</ul>
<p>Il faut aussi choisir le <strong>mot de passe du mode de restauration des services d'annuaire</strong> (DSRM, <em>Directory Services Restore Mode</em>). Ce mot de passe protège un compte administrateur local propre à chaque contrôleur, utilisé uniquement pour démarrer le serveur dans un mode spécial de réparation ou de restauration de l'annuaire (m10-c07). On ne s'en sert presque jamais, donc on l'oublie : rangez-le immédiatement dans le coffre-fort de mots de passe de l'équipe.</p>
<div class="callout warn"><strong>Le serveur DNS de la carte réseau</strong><p>L'erreur la plus fréquente lors de la création d'un domaine en laboratoire est de laisser la carte du serveur en configuration DHCP, avec comme serveur DNS celui de la box ou de l'hyperviseur. La promotion fonctionne, mais le contrôleur enregistre ses enregistrements SRV dans un DNS qui ne les connaît pas, puis les postes ne trouvent pas le domaine. Contrôlez avec <code>Get-DnsClientServerAddress</code> avant de commencer.</p></div>

<h2>2. Créer la forêt sur SRV-DC01</h2>
<h3>Installer le rôle</h3>
<p>La promotion se fait en deux temps : installer les binaires du rôle AD DS, puis lancer la promotion proprement dite. L'installation du rôle seule ne crée rien : le serveur reste un simple serveur membre d'un groupe de travail.</p>
<pre><code class="lang-powershell"># Sur SRV-DC01, dans une console PowerShell ouverte en administrateur
Install-WindowsFeature -Name AD-Domain-Services -IncludeManagementTools

# Vérification : le rôle et ses outils sont installés
Get-WindowsFeature -Name AD-Domain-Services, RSAT-AD-PowerShell</code></pre>
<p>Le paramètre <code>-IncludeManagementTools</code> ajoute les consoles (Utilisateurs et ordinateurs Active Directory, Centre d'administration Active Directory, Sites et services) et le module PowerShell <code>ActiveDirectory</code>. Il installe aussi le module <code>ADDSDeployment</code>, qui contient les cmdlets de promotion.</p>
<h3>Tester avant de promouvoir</h3>
<p>Le module fournit une cmdlet de test qui exécute toutes les vérifications préalables sans rien modifier : elle signale par exemple une adresse IP dynamique, un nom NetBIOS déjà utilisé sur le réseau ou un mot de passe DSRM trop faible.</p>
<pre><code class="lang-powershell">$dsrm = Read-Host -AsSecureString -Prompt 'Mot de passe DSRM'

Test-ADDSForestInstallation -DomainName 'ad.durand-transports.example' &#96;
    -DomainNetbiosName 'DURAND' &#96;
    -InstallDns &#96;
    -SafeModeAdministratorPassword $dsrm</code></pre>
<p>Lisez les avertissements : deux d'entre eux apparaissent presque toujours et sont normaux. Le premier rappelle que les contrôleurs de domaine Windows Server 2025 appliquent des paramètres de sécurité par défaut qui peuvent gêner de très anciens clients ; le second indique qu'aucune délégation DNS n'a pu être créée dans la zone parente, ce qui est attendu puisque la zone <code>durand-transports.example</code> est hébergée chez un prestataire et que le domaine interne n'a pas à être visible d'Internet.</p>
<h3>La promotion</h3>
<pre><code class="lang-powershell">Install-ADDSForest -DomainName 'ad.durand-transports.example' &#96;
    -DomainNetbiosName 'DURAND' &#96;
    -ForestMode 'Win2025' &#96;
    -DomainMode 'Win2025' &#96;
    -InstallDns &#96;
    -DatabasePath 'C:&#92;Windows&#92;NTDS' &#96;
    -LogPath 'C:&#92;Windows&#92;NTDS' &#96;
    -SysvolPath 'C:&#92;Windows&#92;SYSVOL' &#96;
    -SafeModeAdministratorPassword $dsrm</code></pre>
<p>Détaillons les paramètres :</p>
<ul>
  <li><code>-DomainName</code> et <code>-DomainNetbiosName</code> : les deux noms du domaine racine de la forêt.</li>
  <li><code>-ForestMode</code> et <code>-DomainMode</code> : les niveaux fonctionnels. Le niveau du domaine ne peut pas être inférieur à celui de la forêt.</li>
  <li><code>-InstallDns</code> : installe le rôle Serveur DNS et crée la zone <code>ad.durand-transports.example</code>, intégrée à l'annuaire (m09-c03). Pour une nouvelle forêt, c'est d'ailleurs la valeur par défaut.</li>
  <li><code>-DatabasePath</code>, <code>-LogPath</code>, <code>-SysvolPath</code> : emplacements de la base <code>ntds.dit</code>, de ses journaux de transactions et du dossier SYSVOL. Les valeurs indiquées sont les valeurs par défaut ; sur un serveur physique, certaines entreprises placent la base sur un volume dédié.</li>
  <li><code>-SafeModeAdministratorPassword</code> : le mot de passe DSRM, saisi de façon masquée. S'il est omis, la cmdlet le demande.</li>
</ul>
<p>La cmdlet demande une confirmation, effectue la promotion, puis redémarre le serveur. Après le redémarrage, l'ouverture de session se fait avec <code>DURAND&#92;Administrateur</code> : l'ancien compte Administrateur local est devenu l'administrateur du domaine.</p>
<div class="callout warn"><strong>La valeur du niveau fonctionnel 2025</strong><p>Les pages de documentation du module <code>ADDSDeployment</code> ne listent pas toutes la valeur correspondant au niveau Windows Server 2025 ; sur Windows Server 2025, elle s'écrit <code>Win2025</code>. Ne la recopiez pas à l'aveugle d'un tutoriel : vérifiez-la avec la complétion (tapez <code>-ForestMode </code> puis la touche <kbd>Tab</kbd>) ou faites générer le script par l'assistant graphique, comme expliqué ci-dessous. Retenez aussi que si vous ajoutez un jour un contrôleur Windows Server 2025 à une forêt existante, celle-ci doit être au moins au niveau Windows Server 2016.</p></div>
<h3>La même chose par l'interface graphique</h3>
<p>Dans le Gestionnaire de serveur, après l'installation du rôle, un drapeau jaune apparaît en haut de la fenêtre : <em>Promouvoir ce serveur en contrôleur de domaine</em>. L'assistant pose les mêmes questions dans le même ordre : opération de déploiement (<em>Ajouter une nouvelle forêt</em>), nom du domaine racine, niveaux fonctionnels, mot de passe DSRM, options DNS, nom NetBIOS, chemins. Son dernier écran, avant le bouton Installer, propose <strong>Afficher le script</strong> : il génère exactement la commande <code>Install-ADDSForest</code> correspondant à vos choix. C'est la meilleure façon de documenter la création et de vérifier les valeurs exactes des paramètres sur votre version du système.</p>
<h3>Ce que fait la promotion</h3>
<figure class="schema">
  <svg viewBox="0 0 640 300" role="img" aria-label="Étapes de la promotion de SRV-DC01 en premier contrôleur de domaine de la forêt">
    <rect class="s-box" x="10" y="10" width="620" height="280" rx="12"/>
    <text class="s-title" x="320" y="36" text-anchor="middle">Install-ADDSForest sur SRV-DC01 (10.10.10.10)</text>
    <rect class="s-accent" x="30" y="60" width="180" height="90" rx="8"/>
    <text class="s-text" x="120" y="88" text-anchor="middle">1. Base ntds.dit</text>
    <text class="s-small" x="120" y="108" text-anchor="middle">partitions schéma,</text>
    <text class="s-small" x="120" y="124" text-anchor="middle">configuration, domaine</text>
    <rect class="s-accent" x="230" y="60" width="180" height="90" rx="8"/>
    <text class="s-text" x="320" y="88" text-anchor="middle">2. SYSVOL</text>
    <text class="s-small" x="320" y="108" text-anchor="middle">partages SYSVOL</text>
    <text class="s-small" x="320" y="124" text-anchor="middle">et NETLOGON</text>
    <rect class="s-accent" x="430" y="60" width="180" height="90" rx="8"/>
    <text class="s-text" x="520" y="88" text-anchor="middle">3. Serveur DNS</text>
    <text class="s-small" x="520" y="108" text-anchor="middle">zone intégrée à l'AD</text>
    <text class="s-small" x="520" y="124" text-anchor="middle">et _msdcs</text>
    <rect class="s-warm" x="30" y="180" width="180" height="90" rx="8"/>
    <text class="s-text" x="120" y="208" text-anchor="middle">4. Objets par défaut</text>
    <text class="s-small" x="120" y="228" text-anchor="middle">Users, Computers,</text>
    <text class="s-small" x="120" y="244" text-anchor="middle">UO Domain Controllers</text>
    <rect class="s-warm" x="230" y="180" width="180" height="90" rx="8"/>
    <text class="s-text" x="320" y="208" text-anchor="middle">5. Rôles FSMO</text>
    <text class="s-small" x="320" y="228" text-anchor="middle">les cinq rôles</text>
    <text class="s-small" x="320" y="244" text-anchor="middle">sur ce seul serveur</text>
    <rect class="s-ok" x="430" y="180" width="180" height="90" rx="8"/>
    <text class="s-text" x="520" y="208" text-anchor="middle">6. Redémarrage</text>
    <text class="s-small" x="520" y="228" text-anchor="middle">Netlogon enregistre</text>
    <text class="s-small" x="520" y="244" text-anchor="middle">les SRV dans le DNS</text>
    <path class="s-line-accent" d="M210 105 H230 M410 105 H430 M210 225 H230 M410 225 H430"/>
    <path class="s-line" d="M520 150 V165 H120 V180"/>
  </svg>
  <figcaption>La promotion crée la base de l'annuaire et ses trois partitions, le dossier SYSVOL partagé, la zone DNS du domaine, les conteneurs et groupes par défaut ; le premier contrôleur détient tous les rôles FSMO (m10-c07). Au redémarrage, le service Netlogon publie les enregistrements SRV qui permettront aux postes de trouver le domaine.</figcaption>
</figure>
<p>Deux conséquences méritent d'être soulignées. D'abord, un contrôleur de domaine n'a plus de base de comptes locale : les comptes et groupes locaux disparaissent au profit de ceux du domaine (le groupe <em>Administrateurs</em> du contrôleur devient le groupe intégré <em>Builtin&#92;Administrateurs</em> du domaine). Ensuite, le premier contrôleur porte seul les cinq rôles FSMO, dont l'émulateur PDC qui sert de référence horaire au domaine : c'est sur lui que l'on configure la source NTP externe, comme vu en m09-c06.</p>
<div class="callout info"><strong>Windows Server 2025 et les pages de 32 ko</strong><p>Une forêt créée sous Windows Server 2025 dispose d'une base capable d'utiliser des pages de 32 ko, mais elle fonctionne par défaut en mode de compatibilité à pages de 8 ko. Le passage effectif aux pages de 32 ko est une fonctionnalité facultative (<em>Database 32k pages feature</em>) que l'on active plus tard, une fois les niveaux fonctionnels au niveau 2025 et tous les contrôleurs compatibles. Cette activation est <strong>irréversible</strong> et rend inutilisables les sauvegardes antérieures : on ne la fait jamais sans raison ni sans sauvegarde vérifiée. Une PME de cinquante personnes n'en a pas besoin.</p></div>

<h2>3. Vérifier le premier contrôleur</h2>
<p>Un technicien sérieux ne passe pas à l'étape suivante sans avoir constaté que tout fonctionne. Ouvrez une session avec le compte <code>DURAND&#92;Administrateur</code> et vérifiez dans l'ordre les services, les partages, le DNS et l'annuaire.</p>
<pre><code class="lang-powershell"># Services essentiels d'un contrôleur de domaine
Get-Service -Name NTDS, Netlogon, Kdc, DNS, ADWS, DFSR | Format-Table Name, Status

# Partages créés par la promotion
Get-SmbShare -Name SYSVOL, NETLOGON

# Informations sur le domaine et la forêt
Get-ADDomain | Format-List DNSRoot, NetBIOSName, PDCEmulator
Get-ADForest | Format-List Name, SchemaMaster, Sites</code></pre>
<pre class="terminal">PS C:&#92;&gt; Get-ADDomain | Format-List DNSRoot, NetBIOSName, PDCEmulator

DNSRoot     : ad.durand-transports.example
NetBIOSName : DURAND
PDCEmulator : SRV-DC01.ad.durand-transports.example</pre>
<p>(Sortie : exemple représentatif.) Le service <code>DFSR</code> réplique le dossier SYSVOL entre contrôleurs ; <code>ADWS</code> (<em>Active Directory Web Services</em>) est indispensable au module PowerShell et au Centre d'administration. Si les partages SYSVOL et NETLOGON n'apparaissent pas quelques minutes après le redémarrage, la promotion n'est pas terminée correctement : les stratégies de groupe ne pourront pas s'appliquer.</p>
<p>Vérifiez ensuite le DNS, depuis le contrôleur lui-même :</p>
<pre><code class="lang-cmd">nslookup -type=SRV _ldap._tcp.dc._msdcs.ad.durand-transports.example
nltest /dsgetdc:ad.durand-transports.example
dcdiag /q</code></pre>
<p>La première commande doit renvoyer <code>srv-dc01.ad.durand-transports.example</code> sur le port 389 ; la deuxième doit trouver <code>SRV-DC01</code> avec les indicateurs <code>PDC GC DS LDAP KDC TIMESERV</code> ; la troisième exécute l'outil de diagnostic des contrôleurs en mode silencieux, qui n'affiche que les erreurs (son usage détaillé est vu en m10-c07). Sur un contrôleur tout juste promu, il est fréquent que <code>dcdiag</code> signale des erreurs dans le journal des événements pendant les premières minutes : relancez-le un quart d'heure plus tard avant de vous inquiéter.</p>
<h3>Les redirecteurs</h3>
<p>Le serveur DNS du contrôleur connaît la zone du domaine ; pour les noms Internet, il utilise par défaut les serveurs racine. Comme vu en m09-c03, on configure plutôt des <strong>redirecteurs</strong> vers les résolveurs du fournisseur d'accès, sur chaque contrôleur :</p>
<pre><code class="lang-powershell">Set-DnsServerForwarder -IPAddress 192.0.2.53, 198.51.100.53
Resolve-DnsName -Name www.example.com -Server 127.0.0.1</code></pre>
<p>Les zones inverses <code>10.10.10.in-addr.arpa</code> et <code>20.10.10.in-addr.arpa</code> se créent également maintenant, comme décrit en m09-c03 : elles sont intégrées à l'annuaire et seront répliquées automatiquement vers <code>SRV-DC02</code>.</p>

<h2>4. Ajouter le second contrôleur : SRV-DC02</h2>
<p>Un domaine à un seul contrôleur est un domaine en sursis : la moindre panne de ce serveur arrête l'entreprise. <code>SRV-DC02</code> (10.10.10.11) est préparé exactement comme <code>SRV-DC01</code>, avec une différence capitale : avant la promotion, son serveur DNS préféré doit être <code>10.10.10.10</code>, car c'est par <code>SRV-DC01</code> qu'il trouvera le domaine. Une fois la promotion faite, on place l'autre contrôleur en premier et la boucle locale en dernier.</p>
<pre><code class="lang-powershell"># Sur SRV-DC02 (nom, adresse fixe et mises à jour déjà faits, voir m10-c01)
Set-DnsClientServerAddress -InterfaceAlias 'Ethernet' -ServerAddresses 10.10.10.10
Install-WindowsFeature -Name AD-Domain-Services -IncludeManagementTools

$cred = Get-Credential -UserName 'DURAND&#92;Administrateur' -Message 'Compte du domaine'
$dsrm = Read-Host -AsSecureString -Prompt 'Mot de passe DSRM de SRV-DC02'

Install-ADDSDomainController -DomainName 'ad.durand-transports.example' &#96;
    -Credential $cred &#96;
    -InstallDns &#96;
    -SiteName 'Default-First-Site-Name' &#96;
    -ReplicationSourceDC 'SRV-DC01.ad.durand-transports.example' &#96;
    -SafeModeAdministratorPassword $dsrm

# Après le redémarrage : l'autre DC d'abord, soi-même en dernier
Set-DnsClientServerAddress -InterfaceAlias 'Ethernet' -ServerAddresses 10.10.10.10, 127.0.0.1</code></pre>
<p>Le paramètre <code>-ReplicationSourceDC</code> désigne le contrôleur depuis lequel la copie initiale de l'annuaire est faite ; <code>-SiteName</code> indique le site où placer le nouveau contrôleur (par défaut, celui qui correspond à son sous-réseau). Le nouveau contrôleur est catalogue global par défaut, ce qui est la bonne configuration dans une forêt à domaine unique (m10-c02). Le paramètre <code>-InstallDns</code> en fait un second serveur DNS : la zone intégrée à l'annuaire lui parvient par la réplication, sans transfert de zone.</p>
<p>Après le redémarrage, contrôlez que la réplication fonctionne dans les deux sens. Les outils <code>repadmin</code> et <code>dcdiag</code> sont étudiés en m10-c07 ; à ce stade, une seule commande suffit :</p>
<pre><code class="lang-cmd">repadmin /replsummary</code></pre>
<p>La colonne des échecs doit afficher 0 pour les deux contrôleurs. Configurez aussi les redirecteurs sur <code>SRV-DC02</code> : ce réglage est propre à chaque serveur DNS et n'est pas répliqué.</p>
<div class="callout tip"><strong>L'ordre des serveurs DNS sur un contrôleur</strong><p>La recommandation de Microsoft est la suivante : sur chaque contrôleur, l'autre contrôleur en serveur DNS préféré et l'adresse de bouclage <code>127.0.0.1</code> en dernier. Si un contrôleur ne se pointe que vers lui-même, il peut, au redémarrage, attendre longtemps son propre service DNS avant que l'annuaire ne soit disponible, et un contrôleur isolé peut finir par ne plus voir les enregistrements de ses partenaires. Les postes, eux, reçoivent les deux contrôleurs par l'option DHCP 006 (m09-c05), dans un ordre qui répartit la charge.</p></div>

<h2>5. Déclarer les sites et les sous-réseaux</h2>
<p>La forêt a été créée avec un site unique, <code>Default-First-Site-Name</code>, sans aucun sous-réseau. Pour que les postes de Grenoble soient correctement rattachés et que la réplication soit planifiée intelligemment, on décrit la topologie réelle (m10-c02) : un site <code>LYON-SIEGE</code> pour le réseau <code>10.10.0.0/16</code> et un site <code>GRENOBLE-AGENCE</code> pour <code>10.20.0.0/16</code>.</p>
<pre><code class="lang-powershell"># 1. Renommer le site par défaut
$config = (Get-ADRootDSE).configurationNamingContext
Rename-ADObject -Identity "CN=Default-First-Site-Name,CN=Sites,$config" -NewName 'LYON-SIEGE'

# 2. Créer le site de l'agence
New-ADReplicationSite -Name 'GRENOBLE-AGENCE' -Description 'Agence de Grenoble'

# 3. Déclarer les sous-réseaux
New-ADReplicationSubnet -Name '10.10.0.0/16' -Site 'LYON-SIEGE' -Location 'Lyon, siège'
New-ADReplicationSubnet -Name '10.20.0.0/16' -Site 'GRENOBLE-AGENCE' -Location 'Grenoble, agence'

# 4. Lien de sites : inclure Grenoble et répliquer toutes les 15 minutes
Set-ADReplicationSiteLink -Identity 'DEFAULTIPSITELINK' &#96;
    -SitesIncluded @{ Add = 'GRENOBLE-AGENCE' } &#96;
    -ReplicationFrequencyInMinutes 15

Get-ADReplicationSubnet -Filter * | Format-Table Name, Site</code></pre>
<p>Le renommage s'applique à l'objet du site dans la partition de configuration, dont on récupère le nom distinctif avec <code>Get-ADRootDSE</code> ; les contrôleurs déjà placés dans ce site y restent. La console <em>Sites et services Active Directory</em> (<code>dssite.msc</code>) permet les mêmes opérations par clic droit. Les deux contrôleurs restent à Lyon : l'agence n'a pas de contrôleur, mais ses postes sont désormais reconnus comme grenoblois, ce qui servira notamment si l'on y installe un jour un contrôleur en lecture seule.</p>
<figure class="schema">
  <svg viewBox="0 0 640 260" role="img" aria-label="Topologie Active Directory de Transports Durand : deux sites reliés par DEFAULTIPSITELINK">
    <rect class="s-box" x="10" y="20" width="330" height="220" rx="12"/>
    <text class="s-title" x="175" y="46" text-anchor="middle">Site LYON-SIEGE</text>
    <text class="s-small" x="175" y="66" text-anchor="middle">sous-réseau 10.10.0.0/16</text>
    <rect class="s-accent" x="30" y="90" width="140" height="70" rx="8"/>
    <text class="s-text" x="100" y="118" text-anchor="middle">SRV-DC01</text>
    <text class="s-small" x="100" y="138" text-anchor="middle">10.10.10.10 DNS GC</text>
    <rect class="s-accent" x="185" y="90" width="140" height="70" rx="8"/>
    <text class="s-text" x="255" y="118" text-anchor="middle">SRV-DC02</text>
    <text class="s-small" x="255" y="138" text-anchor="middle">10.10.10.11 DNS GC</text>
    <path class="s-line-accent" d="M170 125 H185"/>
    <text class="s-small" x="175" y="190" text-anchor="middle">réplication intra-site quasi immédiate</text>
    <text class="s-small" x="175" y="212" text-anchor="middle">PC-SIE-001 à PC-SIE-040</text>
    <rect class="s-box" x="420" y="20" width="210" height="220" rx="12"/>
    <text class="s-title" x="525" y="46" text-anchor="middle">Site GRENOBLE-AGENCE</text>
    <text class="s-small" x="525" y="66" text-anchor="middle">sous-réseau 10.20.0.0/16</text>
    <rect class="s-ok" x="445" y="90" width="160" height="70" rx="8"/>
    <text class="s-text" x="525" y="118" text-anchor="middle">aucun DC</text>
    <text class="s-small" x="525" y="138" text-anchor="middle">postes PC-GRE-001 à 010</text>
    <text class="s-small" x="525" y="190" text-anchor="middle">authentification auprès</text>
    <text class="s-small" x="525" y="212" text-anchor="middle">des DC de Lyon</text>
    <path class="s-line-accent" d="M340 130 H420"/>
    <text class="s-small" x="380" y="118" text-anchor="middle">DEFAULTIPSITELINK</text>
    <text class="s-small" x="380" y="150" text-anchor="middle">15 min</text>
  </svg>
  <figcaption>Topologie retenue pour Transports Durand : deux contrôleurs au siège, un site déclaré pour l'agence sans contrôleur. Les postes de Grenoble s'authentifient à travers la liaison inter-sites, ce qui reste raisonnable pour dix personnes.</figcaption>
</figure>

<h2>6. Préparer l'accueil des ordinateurs</h2>
<h3>Une UO pour les postes</h3>
<p>Par défaut, un ordinateur joint au domaine est placé dans le conteneur <code>Computers</code>, sur lequel on ne peut lier aucune stratégie de groupe (m10-c02). On crée donc dès maintenant les unités d'organisation qui accueilleront les postes, puis on redirige le conteneur par défaut. L'arborescence complète des UO est conçue au chapitre m10-c04 ; voici le minimum nécessaire à la jonction :</p>
<pre><code class="lang-powershell">$dom = 'DC=ad,DC=durand-transports,DC=example'
New-ADOrganizationalUnit -Name 'Siege' -Path $dom
New-ADOrganizationalUnit -Name 'Postes' -Path "OU=Siege,$dom"
New-ADOrganizationalUnit -Name 'Grenoble' -Path $dom
New-ADOrganizationalUnit -Name 'Postes' -Path "OU=Grenoble,$dom"
New-ADOrganizationalUnit -Name 'Serveurs' -Path $dom
New-ADOrganizationalUnit -Name 'Administration' -Path $dom
New-ADOrganizationalUnit -Name 'Comptes-Admin' -Path "OU=Administration,$dom"</code></pre>
<pre><code class="lang-cmd">redircmp "OU=Postes,OU=Siege,DC=ad,DC=durand-transports,DC=example"</code></pre>
<p>La commande <code>redircmp</code> change l'emplacement par défaut des nouveaux comptes d'ordinateur : un poste joint sans précision d'UO arrive désormais dans <code>OU=Postes,OU=Siege</code> et reçoit immédiatement les stratégies de groupe des postes. Les UO sont créées par défaut avec la protection contre la suppression accidentelle, ce qui est souhaitable.</p>
<h3>Un compte d'administration nominatif</h3>
<p>On ne joint pas les postes avec le compte <code>Administrateur</code> du domaine. Chaque technicien dispose d'un compte d'administration nominatif, distinct de son compte quotidien : pour Transports Durand, <code>adm.dupont</code>. La gestion des comptes est l'objet de m10-c04 ; créons simplement celui-ci :</p>
<pre><code class="lang-powershell">New-ADUser -Name 'Admin Dupont' -SamAccountName 'adm.dupont' &#96;
    -UserPrincipalName 'adm.dupont@ad.durand-transports.example' &#96;
    -Path 'OU=Comptes-Admin,OU=Administration,DC=ad,DC=durand-transports,DC=example' &#96;
    -AccountPassword (Read-Host -AsSecureString -Prompt 'Mot de passe') &#96;
    -Enabled $true

# Laboratoire : droits d'administration du domaine (voir m10-c04 pour la délégation fine)
Add-ADGroupMember -Identity 'Admins du domaine' -Members 'adm.dupont'</code></pre>
<p>Le nom du groupe dépend de la langue d'installation du premier contrôleur : <em>Admins du domaine</em> sur un système français, <em>Domain Admins</em> sur un système anglais. En production, le principe du moindre privilège voudrait qu'un compte réservé à la jonction des postes n'ait que ce droit, délégué sur l'UO <code>Postes</code> (m10-c04).</p>
<h3>Le quota de jonction</h3>
<p>Par défaut, <strong>tout utilisateur authentifié peut joindre jusqu'à 10 ordinateurs au domaine</strong>. Ce comportement historique est réglé par l'attribut <code>ms-DS-MachineAccountQuota</code> du domaine. Il permet à n'importe quel salarié, ou à un attaquant qui a volé un mot de passe, de créer des comptes d'ordinateur, ce qui a servi de point de départ à plusieurs attaques connues d'élévation de privilèges. La bonne pratique est de le ramener à zéro et de déléguer explicitement la jonction aux techniciens.</p>
<pre><code class="lang-powershell">Set-ADDomain -Identity 'ad.durand-transports.example' -Replace @{ 'ms-DS-MachineAccountQuota' = 0 }
(Get-ADObject -Identity (Get-ADDomain).DistinguishedName -Properties 'ms-DS-MachineAccountQuota').'ms-DS-MachineAccountQuota'</code></pre><p><code>Get-ADDomain</code> ne renvoie pas cet attribut et n'a pas de paramètre <code>-Properties</code> : on le lit sur l'objet du domaine avec <code>Get-ADObject</code>.</p>

<h2>7. Joindre un poste au domaine</h2>
<h3>Les conditions côté poste</h3>
<p>Avant de joindre <code>PC-SIE-012</code>, vérifiez quatre points :</p>
<ol>
  <li><strong>L'édition</strong> : Windows 11 Professionnel, Entreprise ou Éducation. L'édition Famille ne peut pas être jointe à un domaine ; un poste acheté en grande surface doit d'abord être mis à niveau.</li>
  <li><strong>Le DNS</strong> : le poste doit utiliser les contrôleurs de domaine comme serveurs DNS. Il les reçoit par DHCP (bail de la plage <code>10.10.20.100</code> à <code>10.10.20.200</code>, habituellement <code>10.10.20.117</code> pour ce poste). Contrôlez avec <code>ipconfig /all</code>, puis avec <code>nltest /dsgetdc:ad.durand-transports.example</code>.</li>
  <li><strong>L'heure</strong> : un écart de plus de cinq minutes fera échouer l'authentification Kerberos de la jonction.</li>
  <li><strong>Le nom</strong> : le poste porte déjà son nom définitif (<code>PC-SIE-012</code>), ou on le renomme pendant la jonction.</li>
</ol>
<h3>Par l'interface graphique</h3>
<p>Sous Windows 11, la méthode la plus directe reste la fenêtre classique des propriétés système : touche <kbd>Windows</kbd> + <kbd>R</kbd>, <code>sysdm.cpl</code>, onglet <em>Nom de l'ordinateur</em>, bouton <em>Modifier</em>, case <em>Domaine</em>, saisie de <code>ad.durand-transports.example</code>. Windows demande alors un compte autorisé à joindre : <code>DURAND&#92;adm.dupont</code>. Le message « Bienvenue dans le domaine ad.durand-transports.example » confirme la jonction ; un redémarrage est nécessaire. L'application Paramètres propose le même parcours (<em>Système</em>, <em>Informations système</em>, <em>Domaine ou groupe de travail</em>), qui ouvre en réalité la même fenêtre.</p>
<h3>Par PowerShell</h3>
<pre><code class="lang-powershell"># Sur PC-SIE-012, dans Windows PowerShell 5.1 ouvert en administrateur
Add-Computer -DomainName 'ad.durand-transports.example' &#96;
    -OUPath 'OU=Postes,OU=Siege,DC=ad,DC=durand-transports,DC=example' &#96;
    -Credential 'DURAND&#92;adm.dupont' &#96;
    -Restart

# Variante : renommer et joindre en une seule opération
Add-Computer -DomainName 'ad.durand-transports.example' -NewName 'PC-GRE-004' &#96;
    -OUPath 'OU=Postes,OU=Grenoble,DC=ad,DC=durand-transports,DC=example' &#96;
    -Credential 'DURAND&#92;adm.dupont' -Restart</code></pre>
<p>Le paramètre <code>-OUPath</code> place directement l'ordinateur dans la bonne UO, ce qui évite de le déplacer ensuite. <code>-Credential</code> accepte un nom de compte : la cmdlet demande alors le mot de passe dans une fenêtre. Attention : <code>Add-Computer</code>, <code>Remove-Computer</code> et <code>Test-ComputerSecureChannel</code> appartiennent à Windows PowerShell 5.1 et ne sont pas disponibles dans PowerShell 7 ; lancez-les dans la console <em>Windows PowerShell</em> livrée avec le système.</p>
<pre class="schema">  PC-SIE-012 (10.10.20.117)            SRV-DC01 / SRV-DC02
  ------------------------------       ---------------------------------------
  1. DNS : SRV _ldap._tcp.dc._msdcs ---&gt; réponse : srv-dc01, srv-dc02 (port 389)
  2. Authentification adm.dupont   ---&gt; Kerberos : vérification du compte et de l'heure
  3. Création du compte PC-SIE-012$ ---&gt; objet ordinateur dans OU=Postes,OU=Siege
     et de son mot de passe machine      (droit de création vérifié sur l'UO)
  4. Enregistrement DNS dynamique  ---&gt; A pc-sie-012.ad.durand-transports.example
  5. Redémarrage : le poste ouvre son canal sécurisé avec un DC, applique les GPO</pre>
<p>La jonction crée dans l'annuaire un <strong>compte d'ordinateur</strong>, dont le nom se termine par <code>$</code> (<code>PC-SIE-012$</code>). Comme un utilisateur, ce compte possède un mot de passe, choisi automatiquement et changé par le poste lui-même tous les 30 jours par défaut. C'est ce secret partagé qui établit le <strong>canal sécurisé</strong> entre le poste et les contrôleurs : il prouve que le poste est bien celui qui a été joint.</p>
<h3>Créer le compte d'ordinateur à l'avance</h3>
<p>Dans les grandes organisations, on <strong>pré-crée</strong> le compte d'ordinateur dans la bonne UO, puis le technicien joint le poste avec un compte qui n'a que le droit de le reprendre. C'est utile quand la jonction est confiée à un prestataire ou à un correspondant de site :</p>
<pre><code class="lang-powershell">New-ADComputer -Name 'PC-GRE-004' -SamAccountName 'PC-GRE-004' &#96;
    -Path 'OU=Postes,OU=Grenoble,DC=ad,DC=durand-transports,DC=example'</code></pre>
<p>La console <em>Utilisateurs et ordinateurs Active Directory</em> permet, à la création de l'objet, de désigner l'utilisateur ou le groupe autorisé à joindre ce poste.</p>
<h3>La jonction hors connexion</h3>
<p>Un poste qui n'a pas d'accès aux contrôleurs au moment de sa préparation (préparation en atelier, poste livré directement à l'agence) peut être joint <strong>hors connexion</strong> avec l'outil <code>djoin</code>. Sur une machine du domaine, on provisionne le compte et on enregistre le résultat dans un fichier ; sur le poste, on charge ce fichier, puis le poste termine la jonction à son premier contact avec un contrôleur.</p>
<pre><code class="lang-cmd">rem Sur une machine du domaine, avec un compte autorise
djoin /provision /domain ad.durand-transports.example /machine PC-GRE-004 /machineou "OU=Postes,OU=Grenoble,DC=ad,DC=durand-transports,DC=example" /savefile PC-GRE-004.txt

rem Sur le poste PC-GRE-004, en administrateur, puis redemarrer
djoin /requestodj /loadfile PC-GRE-004.txt /windowspath %SystemRoot% /localos</code></pre>
<p>Le fichier produit contient le mot de passe initial du compte d'ordinateur : il est sensible et doit être supprimé après usage.</p>
<h3>Vérifier la jonction</h3>
<p>Après le redémarrage, ouvrez une session avec un compte du domaine, par exemple <code>DURAND&#92;j.martin</code> (une fois les comptes créés en m10-c04) ou <code>DURAND&#92;adm.dupont</code>, puis contrôlez :</p>
<pre><code class="lang-cmd">whoami
echo %LOGONSERVER%
nltest /sc_verify:ad.durand-transports.example
gpresult /r</code></pre>
<pre class="terminal">C:&#92;&gt; nltest /sc_verify:ad.durand-transports.example
Flags: b0 HAS_IP  HAS_TIMESERV
Trusted DC Name &#92;&#92;SRV-DC02.ad.durand-transports.example
Trusted DC Connection Status Status = 0 0x0 NERR_Success
Trust Verification Status = 0 0x0 NERR_Success
The command completed successfully</pre>
<p>(Sortie : exemple représentatif ; l'outil répond en anglais quelle que soit la langue du système.) <code>%LOGONSERVER%</code> indique le contrôleur qui a authentifié la session ; <code>nltest /sc_verify</code> teste le canal sécurisé du poste ; <code>gpresult /r</code>, détaillé en m10-c05, montre les stratégies de groupe appliquées et confirme que le poste est bien dans l'UO prévue.</p>

<h2>8. Quand la jonction échoue</h2>
<h3>« Impossible de contacter un contrôleur de domaine »</h3>
<p>Le message le plus courant indique qu'aucun contrôleur de domaine Active Directory n'a pu être contacté pour le domaine. Dans neuf cas sur dix, c'est le DNS : le poste interroge un serveur qui ne connaît pas la zone <code>ad.durand-transports.example</code>. Le détail du message cite d'ailleurs l'enregistrement SRV introuvable. Corrigez la configuration DNS (étendue DHCP ou carte), videz le cache avec <code>ipconfig /flushdns</code>, puis vérifiez avec <code>nslookup</code> et <code>nltest /dsgetdc</code> avant de réessayer. Si le DNS répond mais que la jonction échoue encore, vérifiez que les ports de l'annuaire (53, 88, 135, 389, 445 et la plage dynamique RPC) ne sont pas filtrés entre le VLAN des utilisateurs et celui des serveurs.</p>
<h3>Le compte d'ordinateur existe déjà</h3>
<p>Depuis les mises à jour de sécurité d'octobre 2022, Windows durcit la <strong>réutilisation d'un compte d'ordinateur existant</strong> lors d'une jonction. Si un compte <code>PC-SIE-012</code> existe déjà (poste réinstallé, par exemple), la jonction n'est acceptée que si le compte qui joint est celui qui avait créé l'objet, un membre des groupes d'administration du domaine, ou un compte explicitement autorisé par la stratégie prévue à cet effet. Sinon, la jonction échoue avec un message indiquant qu'un compte portant le même nom existe et que sa réutilisation est bloquée par une stratégie de sécurité.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Dans une entreprise de négoce de matériaux, le prestataire de réinstallation des postes utilisait un compte de service doté du seul droit de joindre des ordinateurs. Après les mises à jour de fin 2022, toutes les réinstallations ont commencé à échouer avec le message de réutilisation bloquée : les comptes d'ordinateur avaient été créés des années plus tôt par d'anciens techniciens. Le contournement improvisé par l'équipe, joindre avec un compte <em>Admins du domaine</em> confié au prestataire, était pire que le problème. La solution retenue a été de supprimer l'ancien compte d'ordinateur avant chaque réinstallation (un poste réinstallé n'a pas de droits à conserver), puis, à terme, de pré-créer les comptes en désignant le compte du prestataire comme autorisé à les joindre.</p></div>
<h3>La relation d'approbation est rompue</h3>
<p>Le message « La relation d'approbation entre cette station de travail et le domaine principal a échoué » apparaît à l'ouverture de session quand le mot de passe machine connu du poste ne correspond plus à celui de son compte dans l'annuaire. Causes typiques : restauration d'un instantané de machine virtuelle ou d'une image disque ancienne (le poste revient à un mot de passe machine périmé), compte d'ordinateur réinitialisé ou supprimé par erreur, deux machines portant le même nom.</p>
<p>On répare le canal sans quitter le domaine, depuis une session locale ou un compte en cache, dans Windows PowerShell 5.1 en administrateur :</p>
<pre><code class="lang-powershell">Test-ComputerSecureChannel -Verbose
Test-ComputerSecureChannel -Repair -Credential 'DURAND&#92;adm.dupont'</code></pre>
<p>La première commande renvoie <code>True</code> ou <code>False</code> ; la seconde réinitialise le mot de passe machine des deux côtés. L'ancienne méthode, retirer le poste du domaine puis le rejoindre, fonctionne aussi, mais elle est plus lourde (session locale, deux redémarrages) et la nouvelle jonction réutilise le compte d'ordinateur existant, simplement désactivé, ce qui la soumet au durcissement décrit plus haut ; ce n'est que si le compte a été supprimé entre-temps qu'un nouveau compte, avec un nouveau SID, est créé : le poste perd alors ses appartenances aux groupes et les droits qui lui avaient été donnés.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Un cabinet comptable virtualise ses postes de saisie. Avant chaque campagne fiscale, l'équipe restaure un instantané « propre » vieux de six mois. Chaque année, le premier matin, une dizaine de postes affichent l'erreur de relation d'approbation : en six mois, les postes avaient changé plusieurs fois leur mot de passe machine, et l'instantané contenait une valeur périmée. La procédure a été corrigée : après chaque restauration, un script exécute <code>Test-ComputerSecureChannel -Repair</code> avec un compte délégué. Le même phénomène frappe les contrôleurs de domaine eux-mêmes, avec des conséquences bien plus graves : on ne restaure jamais un contrôleur à partir d'un instantané (m10-c07).</p></div>
<h3>Retirer ou renommer un poste du domaine</h3>
<p>Pour retirer un poste du domaine (revente, mise au rebut), on le repasse en groupe de travail, ce qui désactive son compte dans l'annuaire si l'on fournit un compte du domaine. Pour renommer un poste déjà joint, il faut fournir des identifiants du domaine, car le compte d'ordinateur est renommé en même temps :</p>
<pre><code class="lang-powershell">Remove-Computer -UnjoinDomainCredential 'DURAND&#92;adm.dupont' -WorkgroupName 'ATELIER' -Restart
Rename-Computer -NewName 'PC-SIE-041' -DomainCredential 'DURAND&#92;adm.dupont' -Restart</code></pre>
<p>Pensez ensuite à supprimer dans l'annuaire le compte d'ordinateur désactivé d'un poste mis au rebut, après le délai prévu par la procédure de l'entreprise : un annuaire encombré de comptes obsolètes rend les audits illisibles.</p>

<h2>Conclusion</h2>
<p>Vous avez créé la forêt <code>ad.durand-transports.example</code> sur <code>SRV-DC01</code>, ajouté <code>SRV-DC02</code>, configuré les redirecteurs, déclaré les sites <code>LYON-SIEGE</code> et <code>GRENOBLE-AGENCE</code>, préparé l'accueil des postes et joint <code>PC-SIE-012</code>. Retenez la méthode plus que les commandes : préparer (nom, adresse fixe, DNS, heure), tester (<code>Test-ADDSForestInstallation</code>), exécuter, puis <strong>vérifier</strong> (services, partages, SRV, <code>nltest</code>, <code>dcdiag</code>, <code>repadmin</code>). Le domaine est désormais une coquille vide : au chapitre m10-c04, vous y créerez l'arborescence complète des unités d'organisation, les comptes des salariés et les groupes qui porteront leurs droits.</p>
`,
  resume: [
    "Avant la promotion : nom définitif, adresse IP fixe, serveurs DNS pointant vers les contrôleurs (jamais la box), heure juste, mises à jour installées.",
    "Le nom DNS, le nom NetBIOS et le niveau fonctionnel se décident avant la création ; le mot de passe DSRM est rangé dans le coffre-fort.",
    "Install-WindowsFeature AD-Domain-Services installe les binaires ; Test-ADDSForestInstallation vérifie ; Install-ADDSForest crée la forêt et redémarre.",
    "L'assistant graphique propose « Afficher le script » : la meilleure façon de documenter la création et de vérifier les valeurs des paramètres.",
    "La promotion crée ntds.dit, SYSVOL et NETLOGON, la zone DNS intégrée et les SRV ; le premier DC porte les cinq rôles FSMO.",
    "Second DC avec Install-ADDSDomainController ; sur chaque DC, l'autre DC en DNS préféré et 127.0.0.1 en dernier ; redirecteurs sur chaque DC.",
    "Les sites et sous-réseaux (LYON-SIEGE 10.10.0.0/16, GRENOBLE-AGENCE 10.20.0.0/16) rattachent les postes et planifient la réplication.",
    "redircmp envoie les nouveaux ordinateurs dans une UO ; ms-DS-MachineAccountQuota vaut 10 par défaut et se ramène à 0.",
    "Add-Computer -DomainName -OUPath -Credential joint un poste (Windows PowerShell 5.1) ; Windows 11 Famille ne peut pas être joint.",
    "La jonction crée un compte d'ordinateur (nom suivi de $) dont le mot de passe établit le canal sécurisé.",
    "Échec de jonction : DNS d'abord ; compte existant : durcissement de la réutilisation depuis octobre 2022.",
    "Relation d'approbation rompue : Test-ComputerSecureChannel -Repair plutôt que sortir et rejoindre le domaine."
  ],
  glossaire: [
    { terme: "Promotion", definition: "Opération qui transforme un serveur Windows en contrôleur de domaine (Install-ADDSForest ou Install-ADDSDomainController)." },
    { terme: "DSRM", definition: "Directory Services Restore Mode : mode de démarrage de réparation d'un contrôleur de domaine, protégé par un mot de passe propre à chaque DC." },
    { terme: "ADDSDeployment", definition: "Module PowerShell contenant les cmdlets de test et de promotion des contrôleurs de domaine." },
    { terme: "SYSVOL", definition: "Dossier partagé de chaque contrôleur, répliqué par DFSR, contenant les scripts et les fichiers des stratégies de groupe." },
    { terme: "NETLOGON", definition: "Partage situé dans SYSVOL, historiquement utilisé pour les scripts d'ouverture de session." },
    { terme: "Redirecteur", definition: "Serveur DNS externe auquel le DNS du contrôleur transmet les requêtes qu'il ne sait pas résoudre lui-même." },
    { terme: "Sous-réseau (AD)", definition: "Plage d'adresses déclarée dans Sites et services et associée à un site Active Directory." },
    { terme: "Lien de sites", definition: "Objet qui relie des sites et fixe le coût et la fréquence de la réplication entre eux." },
    { terme: "redircmp", definition: "Commande qui change le conteneur ou l'UO où sont créés par défaut les nouveaux comptes d'ordinateur." },
    { terme: "ms-DS-MachineAccountQuota", definition: "Attribut du domaine fixant le nombre d'ordinateurs qu'un utilisateur ordinaire peut joindre (10 par défaut)." },
    { terme: "Compte d'ordinateur", definition: "Objet de l'annuaire représentant un ordinateur joint, nommé avec un $ final et doté d'un mot de passe changé automatiquement." },
    { terme: "Canal sécurisé", definition: "Relation authentifiée entre un membre du domaine et les contrôleurs, fondée sur le mot de passe du compte d'ordinateur." },
    { terme: "Jonction hors connexion", definition: "Jonction préparée avec djoin /provision puis appliquée sur le poste avec djoin /requestodj, sans contact immédiat avec un DC." },
    { terme: "Pré-création", definition: "Création à l'avance d'un compte d'ordinateur dans la bonne UO, avant la jonction du poste." },
    { terme: "nltest", definition: "Outil en ligne de commande de diagnostic du localisateur de contrôleur et du canal sécurisé." }
  ],
  videos: [
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels détaillés en français sur l'installation d'Active Directory sous Windows Server, la création du premier contrôleur et l'ajout d'un second." },
    { type: "recherche", titre: "Windows Server 2025 installer Active Directory créer un domaine", detail: "Voir l'assistant de promotion, l'écran « Afficher le script » et le premier redémarrage." },
    { type: "recherche", titre: "ajouter un second contrôleur de domaine Windows Server", detail: "Promotion d'un DC supplémentaire, réplication initiale et configuration DNS des deux contrôleurs." },
    { type: "recherche", titre: "joindre un PC Windows 11 au domaine Active Directory", detail: "Jonction par sysdm.cpl et par PowerShell, vérification de l'ouverture de session de domaine." },
    { type: "recherche", titre: "relation d'approbation entre cette station de travail et le domaine principal a échoué", detail: "Comprendre le canal sécurisé et le réparer avec Test-ComputerSecureChannel." }
  ]
});

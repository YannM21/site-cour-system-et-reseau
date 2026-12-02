COURSE.registerExos({
  id: "m10-c01",
  exercices: [
    {
      titre: "Rôle, service de rôle ou fonctionnalité ?",
      niveau: 1,
      enonce: `
<p>Classez chacun des éléments suivants en <strong>rôle</strong>, <strong>service de rôle</strong> ou <strong>fonctionnalité</strong>, et donnez, quand le cours le cite, son nom technique pour <code>Install-WindowsFeature</code>.</p>
<ol>
  <li>Services de domaine Active Directory</li>
  <li>Sauvegarde Windows Server</li>
  <li>Espaces de noms DFS</li>
  <li>Serveur DNS</li>
  <li>Gestion des stratégies de groupe</li>
  <li>Gestionnaire de ressources du serveur de fichiers</li>
  <li>Hyper-V</li>
  <li>BitLocker</li>
</ol>
<p>Expliquez ensuite en une phrase ce qui distingue un rôle d'une fonctionnalité.</p>`,
      correction: `
<table>
  <thead><tr><th>Élément</th><th>Catégorie</th><th>Nom technique</th></tr></thead>
  <tbody>
    <tr><td>Services de domaine Active Directory</td><td>Rôle</td><td><code>AD-Domain-Services</code></td></tr>
    <tr><td>Sauvegarde Windows Server</td><td>Fonctionnalité</td><td><code>Windows-Server-Backup</code></td></tr>
    <tr><td>Espaces de noms DFS</td><td>Service de rôle (du rôle Services de fichiers et de stockage)</td><td><code>FS-DFS-Namespace</code></td></tr>
    <tr><td>Serveur DNS</td><td>Rôle</td><td><code>DNS</code></td></tr>
    <tr><td>Gestion des stratégies de groupe</td><td>Fonctionnalité (outil d'administration)</td><td><code>GPMC</code></td></tr>
    <tr><td>Gestionnaire de ressources du serveur de fichiers</td><td>Service de rôle (Services de fichiers et de stockage)</td><td><code>FS-Resource-Manager</code></td></tr>
    <tr><td>Hyper-V</td><td>Rôle</td><td>non cité dans le cours</td></tr>
    <tr><td>BitLocker</td><td>Fonctionnalité</td><td>non cité dans le cours</td></tr>
  </tbody>
</table>
<p>Un <strong>rôle</strong> est une fonction rendue aux autres machines du réseau (authentifier, résoudre des noms, servir des fichiers, héberger des machines virtuelles). Une <strong>fonctionnalité</strong> aide le serveur lui-même ou son administrateur sans rendre de service au réseau : sauvegarder le serveur, chiffrer ses disques, fournir une console d'administration.</p>
<p>Piège fréquent : la console « Gestion des stratégies de groupe » n'est pas le service qui applique les stratégies. Les stratégies sont stockées dans l'annuaire et appliquées par les postes eux-mêmes ; la console n'est qu'un outil, d'où son classement en fonctionnalité.</p>`
    },
    {
      titre: "Calculer les licences de trois serveurs",
      niveau: 1,
      enonce: `
<p>Les tarifs suivants sont <strong>fictifs</strong>, mais respectent l'ordre de grandeur réel entre les deux éditions : licence Standard 16 cœurs 1 100 €, paquet Standard de 2 cœurs supplémentaires 137,50 € ; licence Datacenter 16 cœurs 6 400 €, paquet Datacenter de 2 cœurs 800 €.</p>
<ol>
  <li><strong>Cas A</strong> : une agence de transport sans virtualisation achète un serveur physique à un processeur de 6 cœurs, qui exécutera directement Windows Server. Combien de cœurs faut-il licencier, et pour quel coût en Standard ?</li>
  <li><strong>Cas B</strong> : <code>SRV-HV01</code> possède deux processeurs de 12 cœurs et doit exécuter quatre machines virtuelles Windows Server (<code>SRV-DC01</code>, <code>SRV-DC02</code>, <code>SRV-FIC01</code>, <code>SRV-SAV01</code>). Comparez le coût en Standard et en Datacenter.</li>
  <li><strong>Cas C</strong> : un hôte à un processeur de 16 cœurs exécute aujourd'hui 6 machines virtuelles Windows Server. À partir de combien de machines virtuelles la licence Datacenter devient-elle moins chère que l'empilement de licences Standard ?</li>
  <li>Une borne de quai est utilisée à tour de rôle par 12 caristes répartis en trois équipes, qui n'utilisent aucun autre appareil relié aux serveurs. Quel type de CAL choisissez-vous pour eux, et combien ?</li>
</ol>`,
      correction: `
<ol>
  <li><strong>16 cœurs</strong>, soit <strong>1 100 €</strong> : le minimum est de 8 cœurs par processeur et de 16 cœurs par serveur, même si la machine n'en a que 6. Une licence Standard couvre aussi 2 machines virtuelles, ce qui laisse la porte ouverte à une virtualisation ultérieure.</li>
  <li>L'hôte compte 24 cœurs physiques ; tous doivent être licenciés.
    <ul>
      <li><strong>Standard</strong> : une licence de 24 cœurs (16 cœurs + 4 paquets de 2) couvre 2 machines virtuelles, soit 1 100 + 4 × 137,50 = 1 650 €. Pour 4 machines virtuelles, on <strong>empile</strong> une seconde licence de 24 cœurs : 2 × 1 650 = <strong>3 300 €</strong> (48 cœurs licenciés).</li>
      <li><strong>Datacenter</strong> : une licence de 24 cœurs, machines virtuelles illimitées : 6 400 + 4 × 800 = <strong>9 600 €</strong>.</li>
    </ul>
    L'empilement Standard est presque trois fois moins cher. C'est la conclusion du cas réel du cours. Dans les deux cas, les CAL s'ajoutent.</li>
  <li>Chaque licence Standard de 16 cœurs (1 100 €) couvre 2 machines virtuelles. Pour <em>n</em> machines virtuelles, il en faut <em>n</em>/2 arrondi au supérieur. Datacenter (6 400 €) devient moins chère quand le nombre de licences Standard dépasse 6400 / 1100 ≈ 5,8, donc à partir de 6 licences Standard (6 600 €), c'est-à-dire à partir de <strong>11 machines virtuelles</strong>. Avec 6 machines virtuelles aujourd'hui (3 licences, 3 300 €), Standard reste le bon choix ; la question se reposera au-delà de 10. On retrouve l'ordre de grandeur du cours : bascule autour d'une dizaine de machines virtuelles.</li>
  <li>Des <strong>CAL appareil</strong> : plusieurs personnes partagent un même appareil. Il en faut <strong>une seule</strong> pour la borne, au lieu de 12 CAL utilisateur. Rappel : les CAL ne sont pas contrôlées techniquement par le serveur ; c'est un engagement contractuel, vérifié lors d'un audit, d'où l'intérêt de documenter ce raisonnement.</li>
</ol>`
    },
    {
      titre: "Préparer SRV-FIC01 en PowerShell",
      niveau: 2,
      enonce: `
<p>Le serveur de fichiers vient d'être installé en Expérience de bureau. Il porte le nom <code>WIN-7KQ2M0D1RTA</code>, a obtenu une adresse par DHCP et sa carte réseau s'appelle <code>Ethernet</code>. Le domaine existe déjà : ses deux contrôleurs sont <code>SRV-DC01</code> (10.10.10.10) et <code>SRV-DC02</code> (10.10.10.11).</p>
<ol>
  <li>Écrivez les commandes PowerShell qui appliquent la configuration de base prévue au référentiel : adresse 10.10.10.20/24, passerelle du VLAN des serveurs, serveurs DNS, fuseau horaire de Paris, nouveau nom <code>SRV-FIC01</code> avec redémarrage.</li>
  <li>Écrivez la commande qui permet, après le redémarrage, de contrôler en une fois le nom, la version du système et le type d'installation.</li>
  <li>Un collègue propose de mettre <code>8.8.8.8</code> en second serveur DNS « au cas où les deux contrôleurs tomberaient ». Que lui répondez-vous ?</li>
  <li>Un autre collègue propose une réservation DHCP plutôt qu'une adresse statique. Pourquoi le cours la déconseille-t-il pour un serveur d'infrastructure ?</li>
</ol>`,
      correction: `
<ol>
  <li>
<pre><code class="lang-powershell"># Adresse statique, masque /24 et passerelle du VLAN 10 SERVEURS
New-NetIPAddress -InterfaceAlias 'Ethernet' -IPAddress 10.10.10.20 -PrefixLength 24 -DefaultGateway 10.10.10.254

# Serveur membre : les deux contrôleurs de domaine, et eux seuls
Set-DnsClientServerAddress -InterfaceAlias 'Ethernet' -ServerAddresses 10.10.10.10, 10.10.10.11

# Fuseau horaire de Paris
Set-TimeZone -Id 'Romance Standard Time'

# Nouveau nom, puis redémarrage
Rename-Computer -NewName 'SRV-FIC01' -Restart</code></pre>
  La passerelle est en <code>.254</code>, comme pour chaque VLAN du siège. Le renommage vient en dernier, car il impose un redémarrage.</li>
  <li>
<pre><code class="lang-powershell">Get-ComputerInfo -Property CsName, OsName, OsVersion, WindowsInstallationType</code></pre>
  On attend <code>CsName : SRV-FIC01</code> et <code>WindowsInstallationType : Server</code> (Expérience de bureau). Complétez par <code>Get-NetIPConfiguration -InterfaceAlias 'Ethernet'</code> pour l'adresse, la passerelle et les DNS, et par <code>Get-TimeZone</code>.</li>
  <li>Non. Un serveur membre du domaine ne doit <strong>jamais</strong> pointer vers un DNS public : le client DNS peut interroger ce serveur public, qui ne connaît pas la zone <code>ad.durand-transports.example</code>, et le serveur ne trouverait plus ses contrôleurs de domaine (échec d'authentification, de stratégies de groupe, de réplication DFS). La redondance est assurée par le second contrôleur ; les noms Internet sont résolus par les redirecteurs configurés sur les contrôleurs.</li>
  <li>Un serveur d'infrastructure doit se trouver toujours à la même adresse sans dépendre d'un autre service. Une réservation suppose que le serveur DHCP fonctionne au moment où le serveur démarre ; une panne ou une erreur de manipulation sur l'étendue changerait l'adresse du serveur de fichiers, et tous les enregistrements et raccourcis qui la visent tomberaient. Pour un contrôleur qui héberge le DNS, la dépendance serait encore plus grave.</li>
</ol>`
    },
    {
      titre: "Diagnostiquer un serveur hérité",
      niveau: 2,
      enonce: `
<p>Transports Durand rachète un petit transporteur savoyard. Vous découvrez son unique serveur, <code>SERVEUR</code>, et relevez à distance (exemple représentatif) :</p>
<pre class="terminal">PS&gt; Get-ComputerInfo -Property CsName, OsName, OsVersion, WindowsInstallationType

CsName                  : SERVEUR
OsName                  : Microsoft Windows Server 2016 Standard
OsVersion               : 10.0.14393
WindowsInstallationType : Server

PS&gt; Get-WindowsFeature | Where-Object Installed | Select-Object Name

Name
----
AD-Domain-Services
DHCP
DNS
FileAndStorage-Services
FS-FileServer
Print-Services
Web-Server</pre>
<p>On vous précise que le logiciel de facturation et sa base de données sont installés sur ce même serveur, et que les salariés y ouvrent une session en bureau à distance pour l'utiliser.</p>
<ol>
  <li>Quelle est la version du système et quelle est sa situation de support à la date d'aujourd'hui (novembre 2026) ?</li>
  <li>S'agit-il d'un Server Core ? Comment le savez-vous ?</li>
  <li>Relevez au moins trois écarts par rapport aux bonnes pratiques du cours et expliquez le risque de chacun.</li>
  <li>Quelle vérification de licence faites-vous, compte tenu de l'usage du bureau à distance ?</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Windows Server 2016 Standard</strong> (build 14393). Son support étendu se termine en <strong>janvier 2027</strong>, soit dans deux mois : après cette date, plus aucun correctif de sécurité. Le serveur doit figurer en tête du plan de renouvellement, et la migration doit commencer maintenant.</li>
  <li>Non : <code>WindowsInstallationType</code> vaut <code>Server</code>, ce qui désigne l'Expérience de bureau. Une installation minimale afficherait <code>Server Core</code>.</li>
  <li>Écarts et risques :
    <ul>
      <li><strong>Tous les rôles sur un seul serveur</strong> (annuaire, DNS, DHCP, fichiers, impression, serveur web) : la moindre panne ou mise à jour qui tourne mal arrête toute l'entreprise, et le diagnostic comme la restauration deviennent longs, car tout est lié (c'est le cas réel du cours).</li>
      <li><strong>Une application métier sur un contrôleur de domaine</strong> : tout logiciel installé sur un contrôleur tourne avec des privilèges qui donnent accès à l'annuaire entier ; une faille du logiciel de facturation compromet le domaine.</li>
      <li><strong>Des utilisateurs qui ouvrent une session sur le contrôleur</strong> : le bureau à distance ouvre une session complète sur la machine la plus sensible du réseau.</li>
      <li><strong>Un seul contrôleur de domaine</strong> : aucune redondance de l'authentification ni du DNS.</li>
      <li><strong>Un nom non normalisé</strong> (<code>SERVEUR</code>) qui ne renseigne ni sur la fonction ni sur le site.</li>
    </ul>
  </li>
  <li>L'accès des salariés en bureau à distance pour utiliser une application exige, en plus des CAL Windows Server, des <strong>CAL RDS</strong> gérées par un serveur de licences. Vérifiez qu'elles ont été achetées et que le serveur de licences existe ; sinon, la situation n'est pas conforme et sera relevée lors d'un audit. Ce point plaide aussi pour déplacer l'application sur un serveur dédié lors de la migration.</li>
</ol>`
    },
    {
      titre: "Concevoir la refonte des serveurs Windows de Transports Durand",
      niveau: 3,
      enonce: `
<p>La direction valide l'achat de l'hôte <code>SRV-HV01</code> (deux processeurs de 12 cœurs). Vous devez présenter en une page le plan des serveurs Windows du siège : <code>SRV-DC01</code>, <code>SRV-DC02</code>, <code>SRV-FIC01</code> et <code>SRV-SAV01</code>. Votre plan doit préciser :</p>
<ol>
  <li>pour chaque serveur : rôle(s), option d'installation (Server Core ou Expérience de bureau) avec justification, adresse IP ;</li>
  <li>l'édition et les licences retenues, CAL comprises ;</li>
  <li>la façon d'administrer ces serveurs au quotidien, avec les outils et l'emplacement du poste d'administration ;</li>
  <li>la politique de mise à jour mensuelle ;</li>
  <li>le contenu de la fiche de documentation de chaque serveur.</li>
</ol>`,
      correction: `
<p>Une proposition argumentée (d'autres choix sont défendables s'ils sont justifiés) :</p>
<table>
  <thead><tr><th>Serveur</th><th>Adresse</th><th>Rôles</th><th>Installation</th><th>Justification</th></tr></thead>
  <tbody>
    <tr><td>SRV-DC01</td><td>10.10.10.10</td><td>AD DS, DNS</td><td>Server Core</td><td>Serveur le plus sensible : surface d'attaque et nombre de mises à jour réduits ; s'administre entièrement à distance.</td></tr>
    <tr><td>SRV-DC02</td><td>10.10.10.11</td><td>AD DS, DNS</td><td>Server Core</td><td>Mêmes raisons ; second contrôleur pour la redondance.</td></tr>
    <tr><td>SRV-FIC01</td><td>10.10.10.20</td><td>Services de fichiers (FS-FileServer, FS-DFS-Namespace, FS-Resource-Manager)</td><td>Server Core ou Expérience de bureau</td><td>Server Core convient ; l'Expérience de bureau se défend si l'équipe débute, à condition de l'assumer, car le choix est définitif.</td></tr>
    <tr><td>SRV-SAV01</td><td>10.10.10.50</td><td>Serveur de sauvegarde (logiciel tiers)</td><td>Selon l'éditeur</td><td>Beaucoup de logiciels de sauvegarde exigent l'interface graphique : vérifier leur prise en charge de Server Core <strong>avant</strong> d'installer.</td></tr>
  </tbody>
</table>
<p>Chaque serveur suit la même liste de contrôle : nom, adresse statique dans <code>10.10.10.0/24</code> avec passerelle <code>10.10.10.254</code>, DNS internes uniquement, fuseau de Paris, mises à jour, accès distant, activation. Un seul rôle principal par serveur : le DNS reste sur les contrôleurs car il leur est intimement lié.</p>
<p><strong>Licences</strong> : Windows Server 2025 Standard, canal LTSC (environ dix ans de support). Quatre machines virtuelles sur 24 cœurs : <strong>deux licences Standard de 24 cœurs empilées</strong>, nettement moins chères qu'une licence Datacenter. Plus <strong>50 CAL utilisateur</strong> Windows Server 2025 (la plupart des salariés utilisent poste et smartphone), en CAL appareil pour d'éventuels postes partagés par équipes. Le calcul est consigné pour l'audit. Point à signaler : les deux contrôleurs sur le même hôte forment un point unique de défaillance (renvoi au chapitre m10-c03).</p>
<p><strong>Administration</strong> : un poste d'administration sous Windows 11 Professionnel ou Entreprise, dans le <strong>VLAN 99 ADMIN</strong>, équipé des RSAT (fonctionnalités à la demande : outils Active Directory, DNS, stratégies de groupe) et de PowerShell distant (WinRM, Kerberos dans le domaine). Windows Admin Center éventuellement, sur une passerelle qui n'est <strong>pas</strong> un contrôleur de domaine, accessible uniquement depuis le réseau d'administration. Le bureau à distance est réservé aux serveurs à Expérience de bureau, depuis le VLAN 99.</p>
<p><strong>Mises à jour</strong> : correctifs cumulatifs publiés le deuxième mardi du mois ; installation dans une fenêtre de maintenance, d'abord sur un serveur de test ou le moins critique, puis les contrôleurs <strong>l'un après l'autre</strong>, jamais les deux en même temps ; contrôle du bon fonctionnement entre les deux. Point de contrôle de machine virtuelle possible avant une grosse modification sur <code>SRV-FIC01</code>, jamais restauré sur un contrôleur sans connaître les règles vues en m10-c07.</p>
<p><strong>Fiche de documentation</strong> par serveur : nom, adresse, rôle, édition et licence, option d'installation, date d'installation, comptes de service, dépendances, procédure de redémarrage, contact du prestataire, tenue dans l'outil de gestion de parc ou le wiki du service.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Pourquoi installe-t-on un contrôleur de domaine de PME en Windows Server 2025 LTSC plutôt qu'en version du canal annuel ?", choix: ["Le canal annuel est payant et le LTSC gratuit", "Le canal annuel n'existe qu'en anglais", "Le LTSC offre environ dix ans de support avec des fonctionnalités stables, le canal annuel 24 mois", "Le LTSC est la seule version qui permette d'installer Server Core et des rôles d'infrastructure comme AD DS"], bonne: 2, explication: "Le LTSC assure environ 5 ans de support standard puis 5 ans de support étendu, sans changement de fonctionnalités. Le canal annuel, au support court, est réservé à Server Core et vise les conteneurs et le cloud : c'est même lui qui n'existe qu'en Server Core." },
      { q: "Un serveur physique possède un seul processeur de 6 cœurs. Combien de cœurs faut-il licencier en Windows Server 2025 Standard ?", choix: ["16 cœurs", "6 cœurs", "8 cœurs", "12 cœurs"], bonne: 0, explication: "Tous les cœurs physiques doivent être licenciés, avec un minimum de 8 cœurs par processeur et de 16 cœurs par serveur. Le minimum par serveur l'emporte ici : 16 cœurs." },
      { q: "Un hôte de 24 cœurs doit exécuter 4 machines virtuelles Windows Server et vous choisissez l'édition Standard. Que faut-il acheter ?", choix: ["Une licence Standard de 24 cœurs", "Une licence Standard de 16 cœurs par machine virtuelle", "Une licence Standard de 48 cœurs répartie sur les machines virtuelles", "Deux licences Standard couvrant chacune les 24 cœurs de l'hôte"], bonne: 3, explication: "Une licence Standard couvrant tous les cœurs de l'hôte autorise 2 machines virtuelles Windows Server. Pour en exécuter 4, on empile une seconde licence couvrant à nouveau les 24 cœurs : 48 cœurs licenciés au total, rattachés à l'hôte et non aux machines virtuelles." },
      { q: "Trois postes d'atelier sont partagés par 18 opérateurs travaillant en trois équipes. Quel type de CAL Windows Server est le plus adapté pour ces opérateurs ?", choix: ["Une CAL utilisateur par opérateur", "Une CAL appareil par poste", "Aucune CAL : les postes sont dans le domaine", "Une CAL RDS par opérateur"], bonne: 1, explication: "La CAL appareil convient lorsque plusieurs personnes partagent un même appareil : 3 CAL au lieu de 18. Être membre du domaine exige justement une CAL, et les CAL RDS ne concernent que l'accès au bureau à distance." },
      { q: "Un serveur a été installé en Server Core ; l'éditeur d'un logiciel exige finalement l'interface graphique. Que faites-vous ?", choix: ["Installer la fonctionnalité Server-Gui-Shell avec Install-WindowsFeature", "Lancer sconfig et activer l'interface graphique", "Réinstaller le serveur avec l'option Expérience de bureau", "Installer Windows Admin Center sur le serveur"], bonne: 2, explication: "Depuis Windows Server 2016, la conversion entre Server Core et Expérience de bureau est impossible dans un sens comme dans l'autre : seule une réinstallation permet de changer. D'où la vérification de compatibilité avant d'installer." },
      { q: "À distance, quelle propriété de Get-ComputerInfo indique de façon sûre si un serveur est un Server Core ?", choix: ["WindowsInstallationType", "OsName", "OsVersion", "CsName"], bonne: 0, explication: "WindowsInstallationType vaut Server Core ou Server (Expérience de bureau). OsName donne l'édition, OsVersion le numéro de build (26100 pour Windows Server 2025 comme pour Windows 11 24H2) et CsName le nom de l'ordinateur." },
      { q: "Pourquoi le cours écarte-t-il la réservation DHCP pour l'adresse d'un contrôleur de domaine ?", choix: ["Une réservation DHCP est limitée à huit jours", "Un contrôleur qui héberge le DNS ne doit dépendre d'aucun autre service pour obtenir son adresse", "Le service DHCP ne peut pas réserver d'adresse dans le VLAN des serveurs", "Windows Server refuse d'obtenir son adresse par DHCP"], bonne: 1, explication: "Un serveur d'infrastructure doit toujours être joignable à la même adresse sans dépendre d'un autre service. Une réservation suppose que le serveur DHCP réponde au démarrage. Windows Server accepte le DHCP, mais ce n'est pas souhaitable pour un serveur." },
      { q: "Parmi ces éléments, lequel est une fonctionnalité et non un rôle ?", choix: ["Serveur DNS", "Services de domaine Active Directory", "Hyper-V", "Sauvegarde Windows Server"], bonne: 3, explication: "La Sauvegarde Windows Server aide le serveur lui-même sans rendre de service au réseau : c'est une fonctionnalité (Windows-Server-Backup). DNS, AD DS et Hyper-V rendent un service à d'autres machines : ce sont des rôles." },
      { q: "Que fait le paramètre -IncludeManagementTools de Install-WindowsFeature ?", choix: ["Il redémarre le serveur si nécessaire", "Il installe le rôle sur tous les serveurs ajoutés au Gestionnaire de serveur de la machine", "Il ajoute les consoles et modules d'administration du rôle installé", "Il exporte la configuration dans un fichier XML"], bonne: 2, explication: "Sans ce paramètre, le rôle est installé sans ses outils d'administration. Le redémarrage automatique correspond à -Restart, la cible distante à -ComputerName, et l'export XML se fait depuis l'assistant graphique." },
      { q: "Comment installe-t-on les RSAT sur un poste d'administration Windows 11 ?", choix: ["Comme fonctionnalités à la demande, par Paramètres ou Add-WindowsCapability", "En téléchargeant puis en exécutant le paquet d'installation RSAT proposé sur le site de Microsoft", "Avec Install-WindowsFeature RSAT-AD-Tools", "Ils sont installés par défaut sur Windows 11 Famille"], bonne: 0, explication: "Les RSAT ne se téléchargent plus : ce sont des fonctionnalités à la demande de Windows 11 Professionnel ou Entreprise (Get-WindowsCapability puis Add-WindowsCapability). Install-WindowsFeature est la cmdlet des serveurs." },
      { q: "Où ne faut-il pas installer la passerelle Windows Admin Center ?", choix: ["Sur un serveur membre dédié", "Sur un contrôleur de domaine", "Sur le poste d'administration", "Dans le VLAN d'administration"], bonne: 1, explication: "La passerelle concentre des droits sur tous les serveurs gérés : on ne l'installe pas sur un contrôleur de domaine et on limite son accès au réseau d'administration. Un serveur membre dédié ou le poste d'administration conviennent." },
      { q: "Depuis votre poste, Invoke-Command vers un serveur neuf encore en groupe de travail est refusé, alors que WinRM fonctionne sur le serveur. Quelle est la cause la plus probable ?", choix: ["Le port 3389 est fermé sur le serveur", "Le serveur est installé en Server Core", "WinRM n'accepte de connexions qu'à travers une passerelle Windows Admin Center installée sur le réseau", "Kerberos est impossible hors domaine et le serveur n'est pas déclaré dans TrustedHosts"], bonne: 3, explication: "Hors domaine, Kerberos ne peut pas authentifier le serveur et le client refuse par défaut la connexion : il faut ajouter le serveur à TrustedHosts ou configurer WinRM en HTTPS. Le port 3389 concerne le bureau à distance, et Server Core s'administre justement ainsi." },
      { q: "L'éditeur du logiciel de gestion du transport propose de l'installer sur SRV-DC01 « pour économiser un serveur ». Quelle réponse est conforme aux bonnes pratiques ?", choix: ["Accepter si le serveur a assez de mémoire", "Accepter, puisque le DNS est déjà installé sur ce serveur", "Refuser : l'application doit avoir son propre serveur, car un logiciel sur un contrôleur a accès à tout l'annuaire", "Accepter à condition de réserver de la mémoire à l'annuaire et de placer la base du logiciel sur un disque séparé"], bonne: 2, explication: "Un serveur, une fonction : une panne de l'application n'emporte pas l'annuaire, et un logiciel installé sur un contrôleur tourne avec des privilèges sur tout l'annuaire. Le DNS fait exception car il est intimement lié à AD. Avec la virtualisation, un serveur de plus ne coûte presque qu'en licences." },
      { q: "Vous testez en version d'évaluation un serveur destiné à devenir contrôleur de domaine en production. Que faut-il faire pour la licence ?", choix: ["Rien : la version d'évaluation devient définitive après 180 jours", "Convertir le serveur en version commerciale avant de le promouvoir contrôleur", "Promouvoir le serveur puis le convertir avec DISM", "Réinstaller obligatoirement le serveur avec une image commerciale après la promotion"], bonne: 1, explication: "Une version d'évaluation se convertit avec DISM /Online /Set-Edition et une clé, sauf sur un contrôleur de domaine : on convertit donc avant la promotion. Elle n'est utilisable que 180 jours." }
    ]
  },
  tp: {
    titre: "Installer et préparer les deux futurs contrôleurs de domaine",
    duree: "2 h 30",
    objectif: "Installer Windows Server 2025 en évaluation sur deux machines virtuelles, SRV-DC01 en Expérience de bureau et SRV-DC02 en Server Core, leur appliquer la configuration de base du référentiel avec PowerShell et sconfig, installer un rôle et administrer SRV-DC02 à distance depuis SRV-DC01.",
    materiel: [
      "Un hyperviseur : Oracle VirtualBox 7 (gratuit) ou Hyper-V (Windows Pro)",
      "L'image ISO de Windows Server 2025 en version d'évaluation (180 jours), téléchargée depuis le centre d'évaluation de Microsoft",
      "VM SRV-DC01 : 2 processeurs, 4 Go de RAM, disque dynamique de 60 Go, EFI activé, TPM 2.0 virtuel si l'hyperviseur le propose",
      "VM SRV-DC02 : 2 processeurs, 2 Go de RAM, disque dynamique de 60 Go, mêmes options",
      "Réseau interne VirtualBox LAB (ou commutateur virtuel privé Hyper-V) pour les deux VM",
      "Environ 8 Go de RAM et 130 Go d'espace disque libres sur l'hôte"
    ],
    etapes: [
      { titre: "Créer les deux machines virtuelles", html: `
<p>Créez <code>SRV-DC01</code> et <code>SRV-DC02</code> avec les ressources indiquées dans le matériel. Choisissez le type « Windows 2025 (64 bits) » s'il existe dans votre version de VirtualBox, sinon « Windows 2022 (64 bits) ». Rattachez leur carte réseau au <strong>réseau interne</strong> <code>LAB</code> : les deux serveurs seront dans le VLAN des serveurs du laboratoire, <code>10.10.10.0/24</code>.</p>
<p>Notez dans votre fiche de TP le mot de passe administrateur que vous allez choisir : un mot de passe robuste de votre choix, le même pour les deux serveurs pour simplifier le laboratoire (jamais en production).</p>` },
      { titre: "Installer SRV-DC01 en Expérience de bureau", html: `
<p>Démarrez <code>SRV-DC01</code> sur l'ISO. Choisissez la langue et le clavier français, puis « Installer Windows Server ». Sans clé de produit, sélectionnez l'image <strong>Windows Server 2025 Standard Evaluation (Expérience de bureau)</strong>. Acceptez le contrat, choisissez le disque vierge : l'installateur crée seul les partitions EFI, MSR et système.</p>
<p>Au premier démarrage, définissez le mot de passe du compte <code>Administrateur</code>. Le Gestionnaire de serveur s'ouvre : relevez le nom aléatoire attribué au serveur (de la forme <code>WIN-…</code>).</p>` },
      { titre: "Configurer SRV-DC01 avec PowerShell", html: `
<p>Ouvrez PowerShell en administrateur et appliquez la configuration de base. Vérifiez d'abord le nom de la carte avec <code>Get-NetAdapter</code> et adaptez <code>-InterfaceAlias</code> si besoin.</p>
<pre><code class="lang-powershell">Get-NetAdapter
New-NetIPAddress -InterfaceAlias 'Ethernet' -IPAddress 10.10.10.10 -PrefixLength 24 -DefaultGateway 10.10.10.254
# Provisoire : le serveur sera son propre DNS ; l'ordre définitif est fixé en m10-c03
Set-DnsClientServerAddress -InterfaceAlias 'Ethernet' -ServerAddresses 127.0.0.1
Set-TimeZone -Id 'Romance Standard Time'
Rename-Computer -NewName 'SRV-DC01' -Restart</code></pre>
<p>Après le redémarrage, contrôlez :</p>
<pre><code class="lang-powershell">Get-NetIPConfiguration -InterfaceAlias 'Ethernet'
Get-TimeZone
Get-ComputerInfo -Property CsName, OsName, OsVersion, WindowsInstallationType</code></pre>
<p>Vous devez lire <code>SRV-DC01</code>, <code>Microsoft Windows Server 2025 Standard Evaluation</code> et <code>WindowsInstallationType : Server</code>.</p>` },
      { titre: "Installer SRV-DC02 en Server Core et le configurer avec sconfig", html: `
<p>Installez <code>SRV-DC02</code> de la même façon, mais choisissez l'image <strong>Windows Server 2025 Standard Evaluation</strong> sans la mention « Expérience de bureau ». À la première ouverture de session, <code>sconfig</code> s'affiche. Traitez les options dans l'ordre du cours :</p>
<ul>
  <li><strong>8) Paramètres réseau</strong> : sélectionnez la carte, adresse statique <code>10.10.10.11</code>, masque <code>255.255.255.0</code>, passerelle <code>10.10.10.254</code>, serveur DNS préféré <code>10.10.10.10</code> (c'est par <code>SRV-DC01</code> qu'il trouvera le domaine en m10-c03) ;</li>
  <li><strong>9) Date et heure</strong> : fuseau « (UTC+01:00) Bruxelles, Copenhague, Madrid, Paris » ;</li>
  <li><strong>2) Nom de l'ordinateur</strong> : <code>SRV-DC02</code>, puis acceptez le redémarrage.</li>
</ul>
<p>Après le redémarrage, choisissez l'option <strong>15</strong> pour obtenir une invite PowerShell et vérifiez :</p>
<pre><code class="lang-powershell">Get-ComputerInfo -Property CsName, OsName, WindowsInstallationType
Get-NetIPConfiguration</code></pre>
<p>Le type d'installation doit être <code>Server Core</code>. Tapez <code>sconfig</code> pour revenir au menu.</p>` },
      { titre: "Mettre les serveurs à jour (si un accès Internet est possible)", html: `
<p>Le réseau interne <code>LAB</code> n'a pas d'accès Internet. Si vous voulez appliquer les mises à jour, ajoutez temporairement à chaque VM une seconde carte en mode NAT, installez les mises à jour (option 6 de <code>sconfig</code> sur <code>SRV-DC02</code>, Paramètres puis Windows Update sur <code>SRV-DC01</code>), puis désactivez cette carte. Mettez à jour un serveur après l'autre, jamais les deux en même temps : prenez dès maintenant l'habitude que vous aurez avec des contrôleurs de domaine.</p>
<p>Sans accès Internet, notez simplement dans votre fiche que les serveurs ne sont pas à jour : en production, ils ne seraient pas mis en service dans cet état.</p>` },
      { titre: "Lister et installer des rôles et fonctionnalités", html: `
<p>Sur <code>SRV-DC01</code>, observez l'arbre des rôles et repérez les noms techniques du cours :</p>
<pre><code class="lang-powershell">Get-WindowsFeature -Name AD*, DNS, FS*, GPMC, RSAT-AD-Tools, Windows-Server-Backup</code></pre>
<p>Installez le rôle AD DS avec ses outils, <strong>sans promouvoir le serveur</strong> (la promotion est l'objet de m10-c03) :</p>
<pre><code class="lang-powershell">Install-WindowsFeature -Name AD-Domain-Services -IncludeManagementTools</code></pre>
<p>Relevez les colonnes <code>Success</code>, <code>RestartNeeded</code> et <code>Exit Code</code> du résultat. Installez ensuite la fonctionnalité de sauvegarde, puis retirez-la en supprimant ses fichiers source :</p>
<pre><code class="lang-powershell">Install-WindowsFeature -Name Windows-Server-Backup
Uninstall-WindowsFeature -Name Windows-Server-Backup -Remove
Get-WindowsFeature -Name Windows-Server-Backup</code></pre>
<p>L'état final doit être <code>Removed</code> : la fonctionnalité ne pourra plus être réinstallée sans source (l'ISO). C'est une façon de réduire l'empreinte d'un serveur, à utiliser à bon escient.</p>` },
      { titre: "Administrer SRV-DC02 à distance depuis SRV-DC01", html: `
<p>Les deux serveurs sont encore en groupe de travail : Kerberos n'est pas disponible et le client WinRM de <code>SRV-DC01</code> refuse par défaut de se connecter. Déclarez <code>SRV-DC02</code> par son adresse dans <code>TrustedHosts</code> (laboratoire uniquement), puis testez :</p>
<pre><code class="lang-powershell">Test-NetConnection -ComputerName 10.10.10.11 -Port 5985
Set-Item -Path WSMan:&#92;localhost&#92;Client&#92;TrustedHosts -Value '10.10.10.11' -Force
$cred = Get-Credential -UserName 'SRV-DC02&#92;Administrateur' -Message 'Compte local de SRV-DC02'
Invoke-Command -ComputerName 10.10.10.11 -Credential $cred -ScriptBlock {
    Get-Service -Name WinRM, W32Time | Select-Object Name, Status
    Get-ComputerInfo -Property CsName, WindowsInstallationType
}</code></pre>
<p>Installez ensuite le rôle AD DS sur <code>SRV-DC02</code> sans ouvrir sa console :</p>
<pre><code class="lang-powershell">Install-WindowsFeature -Name AD-Domain-Services -IncludeManagementTools -ComputerName 10.10.10.11 -Credential $cred</code></pre>
<p>Si <code>Test-NetConnection</code> échoue, vérifiez l'adresse et le masque des deux serveurs, puis le profil réseau (<code>Get-NetConnectionProfile</code>) : sur un réseau sans passerelle joignable, il est souvent « Public », et les règles de pare-feu sont alors plus restrictives. Dès que le domaine existera (m10-c03), Kerberos rendra <code>TrustedHosts</code> inutile : retirez alors l'entrée avec <code>Clear-Item -Path WSMan:&#92;localhost&#92;Client&#92;TrustedHosts -Force</code>.</p>` },
      { titre: "Rédiger les fiches de documentation", html: `
<p>Rédigez une fiche par serveur, telle qu'elle figurerait dans le wiki du service :</p>
<pre class="schema">Nom                  : SRV-DC01                 SRV-DC02
Adresse / passerelle : 10.10.10.10/24 - .254    10.10.10.11/24 - .254
DNS configurés       :
Rôle prévu           : AD DS + DNS              AD DS + DNS
Édition / licence    : Standard Evaluation (fin d'évaluation le : ________)
Installation         : Expérience de bureau     Server Core
Date d'installation  :
État des mises à jour:
Accès distant        : WinRM (5985), RDP oui/non
Dépendances          :
Procédure d'arrêt    : jamais les deux contrôleurs en même temps</pre>
<p>Pour la date de fin d'évaluation, exécutez <code>slmgr /dlv</code> sur chaque serveur. Prenez enfin un instantané de chaque VM nommé « avant promotion » : il vous permettra de recommencer m10-c03 si besoin. Il ne doit plus jamais être restauré une fois les serveurs promus contrôleurs.</p>` }
    ],
    verification: [
      "Get-ComputerInfo affiche SRV-DC01 avec WindowsInstallationType Server et SRV-DC02 avec WindowsInstallationType Server Core",
      "Les deux serveurs ont une adresse statique (10.10.10.10 et 10.10.10.11, masque /24, passerelle 10.10.10.254) et le fuseau Romance Standard Time",
      "Get-WindowsFeature AD-Domain-Services indique Installed sur les deux serveurs, et Windows-Server-Backup indique Removed sur SRV-DC01",
      "Invoke-Command depuis SRV-DC01 renvoie l'état des services WinRM et W32Time de SRV-DC02",
      "Une fiche de documentation complète existe pour chaque serveur, avec la date de fin d'évaluation"
    ],
    pourAllerPlusLoin: `
<p>Installez <strong>Windows Admin Center</strong> sur une troisième machine virtuelle membre (ou sur votre poste hôte), ajoutez-y <code>SRV-DC02</code> et comparez la gestion des services et du pare-feu avec ce que vous avez fait en PowerShell. Puis, dans l'assistant « Ajouter des rôles et fonctionnalités » de <code>SRV-DC01</code>, sélectionnez le rôle DNS, allez jusqu'au dernier écran, cliquez sur « Exporter les paramètres de configuration » sans valider, et ouvrez le fichier XML produit : c'est ce fichier que <code>Install-WindowsFeature -ConfigurationFilePath</code> rejouerait sur un autre serveur.</p>`
  }
});

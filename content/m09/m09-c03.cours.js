COURSE.registerChapter({
  id: "m09-c03",
  objectifs: [
    "Installer le rôle Serveur DNS sous Windows Server 2025 et administrer zones et enregistrements par la console et par PowerShell",
    "Choisir l'étendue de réplication d'une zone intégrée à Active Directory et activer les mises à jour dynamiques sécurisées",
    "Configurer des redirecteurs, des redirecteurs conditionnels et maîtriser la récursion d'un serveur DNS",
    "Paramétrer le vieillissement et le nettoyage des enregistrements en cohérence avec la durée des baux DHCP",
    "Installer BIND 9 sur Debian 13, rédiger named.conf.options et named.conf.local, puis valider avec named-checkconf et named-checkzone",
    "Recharger, vider le cache et diagnostiquer un serveur BIND avec rndc, journalctl et dig"
  ],
  prerequis: [
    "Chapitre m09-c01 : résolution récursive, redirecteurs, cache",
    "Chapitre m09-c02 : zones, fichier de zone, SOA, types d'enregistrements, transferts",
    "Chapitre m03-c04 : paquets et services systemd sous Debian",
    "Chapitre m04-c03 : bases de PowerShell"
  ],
  cours: `
<h2>Introduction : du papier à la production</h2>
<p>Les deux chapitres précédents ont expliqué comment la résolution fonctionne (m09-c01) et comment une zone est construite (m09-c02). Il reste à faire tourner un vrai serveur. Dans les PME françaises, deux logiciels se partagent l'essentiel du terrain : le <strong>service DNS de Windows Server</strong>, présent partout où il y a un Active Directory, et <strong>BIND</strong> (<em>Berkeley Internet Name Domain</em>, maintenu par l'ISC), le serveur DNS de référence du monde Unix, que l'on retrouve sur les serveurs Linux, chez les hébergeurs et dans de nombreux équipements.</p>
<p>Ce chapitre installe et configure les deux. Il ne revient pas sur la syntaxe des enregistrements (m09-c02) et ne traite pas la création du domaine Active Directory, qui installe automatiquement le DNS sur le premier contrôleur de domaine : c'est l'objet de m10-c03. Il se concentre sur ce que le technicien fait réellement sur un serveur DNS : créer des zones et des enregistrements, régler la récursion et les redirecteurs, sécuriser les transferts, nettoyer les enregistrements périmés et diagnostiquer.</p>

<h2>1. L'architecture DNS de Transports Durand</h2>
<figure class="schema">
  <svg viewBox="0 0 680 340" role="img" aria-label="Architecture DNS : les postes interrogent SRV-DC01 et SRV-DC02, qui font autorité pour la zone interne et transmettent le reste aux résolveurs du fournisseur d'accès ; la zone publique est hébergée par un prestataire">
    <rect class="s-box" x="20" y="130" width="140" height="80" rx="8"/>
    <text class="s-text" x="90" y="160" text-anchor="middle">Postes et</text>
    <text class="s-text" x="90" y="178" text-anchor="middle">serveurs membres</text>
    <text class="s-small" x="90" y="198" text-anchor="middle">DNS : .10 puis .11</text>
    <rect class="s-accent" x="220" y="60" width="200" height="90" rx="8"/>
    <text class="s-title" x="320" y="88" text-anchor="middle">SRV-DC01 10.10.10.10</text>
    <text class="s-small" x="320" y="110" text-anchor="middle">zone ad.durand-transports.example</text>
    <text class="s-small" x="320" y="128" text-anchor="middle">intégrée à AD + zones inverses</text>
    <rect class="s-accent" x="220" y="190" width="200" height="90" rx="8"/>
    <text class="s-title" x="320" y="218" text-anchor="middle">SRV-DC02 10.10.10.11</text>
    <text class="s-small" x="320" y="240" text-anchor="middle">mêmes zones (réplication AD)</text>
    <text class="s-small" x="320" y="258" text-anchor="middle">redirecteurs identiques</text>
    <path class="s-line-accent" d="M160 160 L220 110 M160 180 L220 230"/>
    <path class="s-line" d="M320 150 V190"/>
    <text class="s-small" x="380" y="175" text-anchor="middle">réplication AD</text>
    <rect class="s-warm" x="480" y="40" width="180" height="70" rx="8"/>
    <text class="s-text" x="570" y="68" text-anchor="middle">Résolveurs du</text>
    <text class="s-text" x="570" y="88" text-anchor="middle">fournisseur d'accès</text>
    <rect class="s-ok" x="480" y="230" width="180" height="80" rx="8"/>
    <text class="s-text" x="570" y="258" text-anchor="middle">ns1 / ns2 (prestataire)</text>
    <text class="s-small" x="570" y="280" text-anchor="middle">zone publique</text>
    <text class="s-small" x="570" y="296" text-anchor="middle">durand-transports.example</text>
    <path class="s-line-accent" d="M420 100 L480 80 M420 220 L480 95"/>
    <text class="s-small" x="545" y="140" text-anchor="middle">redirecteurs</text>
    <path class="s-line" d="M570 110 V230"/>
    <text class="s-small" x="610" y="175" text-anchor="middle">récursion</text>
  </svg>
  <figcaption>Les contrôleurs de domaine font autorité pour la zone interne et servent de résolveurs aux postes ; tout ce qui n'est pas interne part vers les résolveurs du fournisseur d'accès. La zone publique vit chez un prestataire.</figcaption>
</figure>
<p>Trois principes guident cette architecture :</p>
<ul>
  <li><strong>Deux serveurs au minimum</strong> pour la zone interne, SRV-DC01 et SRV-DC02, tous deux configurés comme serveurs DNS des postes (le DHCP les distribue, m09-c05).</li>
  <li><strong>Séparation des rôles</strong> : les contrôleurs de domaine sont <em>résolveurs</em> pour l'intérieur et font autorité pour la seule zone interne ; ils ne répondent jamais à Internet. La zone publique est servie par d'autres serveurs, ceux du prestataire.</li>
  <li><strong>Un seul chemin vers Internet</strong> : les postes n'interrogent jamais directement un résolveur externe (m09-c01) ; les contrôleurs de domaine relaient leurs questions.</li>
</ul>
<p>Les postes de l'agence de Grenoble utilisent les mêmes serveurs, à travers la liaison inter-sites. Une panne de cette liaison prive donc l'agence de résolution de noms : c'est l'un des arguments, discutés au module m10, pour placer un contrôleur de domaine sur le site distant.</p>

<h2>2. Windows Server 2025 : le rôle Serveur DNS</h2>
<h3>Installation</h3>
<p>Sur un contrôleur de domaine, le rôle DNS est installé par l'assistant de promotion (m10-c03). Sur un serveur membre qui doit être DNS sans être contrôleur de domaine, on l'installe comme n'importe quel rôle (m10-c01) :</p>
<pre><code class="lang-powershell">Install-WindowsFeature -Name DNS -IncludeManagementTools
Get-Service -Name DNS                     # le service s'appelle « DNS » (Serveur DNS)</code></pre>
<p>L'administration graphique se fait avec la console <strong>Gestionnaire DNS</strong> (<code>dnsmgmt.msc</code>), installée avec les outils de gestion ou, depuis un poste Windows 11 d'administration, avec les outils RSAT (fonctionnalité facultative « RSAT : Outils de serveur DNS »). Le module PowerShell <code>DnsServer</code> fournit l'équivalent en ligne de commande ; ses cmdlets contiennent toutes <code>DnsServer</code> dans leur nom, à ne pas confondre avec le module <code>DnsClient</code> du poste (<code>Resolve-DnsName</code>, <code>Get-DnsClientCache</code>).</p>
<div class="callout warn"><strong>Piège fréquent</strong><p>Un serveur DNS doit avoir une <strong>adresse IP fixe</strong>, sans quoi les clients perdent son adresse au premier changement de bail. Pour sa propre résolution, un contrôleur de domaine pointe vers un autre contrôleur de domaine en premier et vers lui-même (par son adresse réelle ou <code>127.0.0.1</code>) en second : c'est la recommandation de Microsoft pour éviter qu'un contrôleur de domaine isolé au démarrage ne trouve pas sa propre zone. Jamais de résolveur public dans la configuration de sa carte réseau.</p></div>

<h3>Les zones intégrées à Active Directory</h3>
<p>Lors de la création du domaine, la zone <code>ad.durand-transports.example</code> est créée automatiquement et <strong>intégrée à Active Directory</strong> : ses enregistrements sont des objets de l'annuaire, répliqués entre contrôleurs de domaine par la réplication AD et non par transfert de zone (m09-c02). Cela apporte trois avantages : chaque contrôleur de domaine qui porte la zone peut la modifier, la réplication est sécurisée et incrémentale, et les mises à jour dynamiques peuvent être restreintes aux ordinateurs authentifiés.</p>
<p>Le point de réglage propre à ces zones est l'<strong>étendue de réplication</strong> :</p>
<table>
  <thead><tr><th>Étendue (console)</th><th>Valeur PowerShell</th><th>Serveurs qui reçoivent la zone</th></tr></thead>
  <tbody>
    <tr><td>Tous les serveurs DNS de la forêt</td><td><code>Forest</code></td><td>Tous les contrôleurs de domaine DNS de tous les domaines de la forêt</td></tr>
    <tr><td>Tous les serveurs DNS du domaine</td><td><code>Domain</code></td><td>Les contrôleurs de domaine DNS du domaine (choix par défaut pour la zone du domaine)</td></tr>
    <tr><td>Tous les contrôleurs de domaine du domaine</td><td><code>Legacy</code></td><td>Tous les contrôleurs de domaine, même sans rôle DNS (compatibilité Windows 2000)</td></tr>
    <tr><td>Partition d'annuaire personnalisée</td><td><code>Custom</code></td><td>Les serveurs inscrits dans une partition créée pour l'occasion</td></tr>
  </tbody>
</table>
<p>Dans une forêt à un seul domaine comme celle de Transports Durand, <code>Domain</code> et <code>Forest</code> donnent le même résultat. Le choix compte dans les forêts à plusieurs domaines, étudiées en m10-c02.</p>

<h3>Créer les zones inverses</h3>
<p>L'assistant de promotion ne crée pas les zones inverses : c'est souvent un oubli des installations réalisées à la hâte. On les crée une fois, pour chaque réseau interne :</p>
<pre><code class="lang-powershell"># Zones inverses intégrées à AD, mises à jour dynamiques sécurisées uniquement
Add-DnsServerPrimaryZone -NetworkId "10.10.10.0/24" -ReplicationScope "Domain" -DynamicUpdate "Secure"
Add-DnsServerPrimaryZone -NetworkId "10.10.20.0/24" -ReplicationScope "Domain" -DynamicUpdate "Secure"
Add-DnsServerPrimaryZone -NetworkId "10.20.20.0/24" -ReplicationScope "Domain" -DynamicUpdate "Secure"

# Contrôle : liste des zones, type, intégration AD, mode de mise à jour
Get-DnsServerZone | Select-Object ZoneName, ZoneType, IsDsIntegrated, IsReverseLookupZone, DynamicUpdate</code></pre>
<p>Le paramètre <code>-NetworkId</code> calcule lui-même le nom de la zone : <code>10.10.10.0/24</code> donne <code>10.10.10.in-addr.arpa</code>. Le réglage <code>-DynamicUpdate "Secure"</code> correspond, dans la console, à « Sécurisées uniquement » ; les deux autres valeurs, <code>None</code> et <code>NonsecureAndSecure</code>, sont à proscrire pour une zone interne (pour la seconde, voir la justification en m09-c02).</p>

<h3>Gérer les enregistrements</h3>
<p>Les postes et les serveurs du domaine enregistrent eux-mêmes leur nom ; le technicien crée à la main les enregistrements des équipements qui ne le font pas (serveurs Linux, imprimantes, équipements réseau) et les alias de service :</p>
<pre><code class="lang-powershell">$zone = "ad.durand-transports.example"

# Enregistrement A, avec création automatique du PTR dans la zone inverse existante
Add-DnsServerResourceRecordA -ZoneName $zone -Name "srv-lnx01" -IPv4Address "10.10.10.30" -CreatePtr

# Alias de l'application de suivi des tournées
Add-DnsServerResourceRecordCName -ZoneName $zone -Name "tournees" -HostNameAlias "srv-lnx01.ad.durand-transports.example"

# Consulter, puis supprimer un enregistrement obsolète
Get-DnsServerResourceRecord -ZoneName $zone -Name "srv-lnx01" -RRType "A"
Remove-DnsServerResourceRecord -ZoneName $zone -Name "ancien-serveur" -RRType "A" -Force</code></pre>
<p>Dans la console, les mêmes opérations se font par un clic droit sur la zone : « Nouvel hôte (A ou AAAA) », avec la case « Créer un pointeur d'enregistrement PTR associé », ou « Nouvel alias (CNAME) ». Retenez que <code>-CreatePtr</code> ne fonctionne que si la zone inverse existe déjà : d'où l'ordre zones inverses d'abord, enregistrements ensuite.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Pour un enregistrement saisi à la main, Windows ne pose pas d'horodatage : il est <strong>statique</strong> et ne sera jamais supprimé par le nettoyage (section 4). C'est exactement ce que l'on veut pour un serveur. À l'inverse, un enregistrement créé dynamiquement par un poste porte un horodatage et peut être nettoyé. Dans la console, le menu « Affichage &gt; Avancé » fait apparaître la colonne d'horodatage et permet de distinguer les deux.</p></div>

<h2>3. Récursion, redirecteurs et redirecteurs conditionnels</h2>
<h3>Les redirecteurs</h3>
<p>Par défaut, un serveur DNS Windows résout les noms externes en partant de la racine grâce à ses indications de racine (m09-c01). On peut lui préférer des <strong>redirecteurs</strong> : les résolveurs du fournisseur d'accès, ou un service de résolution choisi par l'entreprise (filtrage des domaines malveillants, journalisation). L'avantage est la simplicité de filtrage sur le pare-feu : seuls les contrôleurs de domaine et seulement vers ces adresses ont le droit de sortir en DNS.</p>
<pre><code class="lang-powershell"># Les adresses ci-dessous sont celles, fictives, des résolveurs du fournisseur d'accès
Set-DnsServerForwarder -IPAddress "192.0.2.53", "198.51.100.53" -UseRootHint $true
Get-DnsServerForwarder</code></pre>
<p>L'option <code>-UseRootHint $true</code> (case « Utiliser les indications de racine si aucun redirecteur n'est disponible ») autorise le serveur à repartir de la racine si les redirecteurs ne répondent plus. C'est une sécurité de disponibilité ; dans un réseau où le pare-feu n'autorise le DNS sortant que vers les redirecteurs, elle est inutile et ne fait que retarder l'échec.</p>
<div class="callout warn"><strong>Piège fréquent</strong><p>Les redirecteurs sont un réglage <strong>par serveur</strong>, non répliqué par Active Directory. Un nouveau contrôleur de domaine reprend en général ceux du serveur qui l'a promu, mais toute modification ultérieure doit être faite sur chaque serveur DNS. Un contrôleur de domaine dont les redirecteurs pointent encore vers l'ancien fournisseur d'accès produit des lenteurs aléatoires : une requête sur deux, selon le serveur interrogé par le poste.</p></div>
<h3>Les redirecteurs conditionnels</h3>
<p>Un <strong>redirecteur conditionnel</strong> (<em>conditional forwarder</em>) applique une règle à un seul domaine : « pour <code>partenaire-logistique.example</code>, interroger 192.0.2.10 ». Il sert quand deux organisations reliées par un VPN doivent résoudre leurs noms internes respectifs, ou après le rachat d'une entreprise dont le domaine n'est pas public. Sur un contrôleur de domaine, il peut être stocké dans Active Directory et répliqué :</p>
<pre><code class="lang-powershell">Add-DnsServerConditionalForwarderZone -Name "partenaire-logistique.example" -MasterServers "192.0.2.10" -ReplicationScope "Forest"</code></pre>
<h3>Maîtriser la récursion</h3>
<p>Un serveur qui fait autorité pour une zone publique ne doit pas offrir la récursion à Internet : il deviendrait un <strong>résolveur ouvert</strong>, utilisable par n'importe qui et exploité dans les attaques par amplification, où de petites requêtes à adresse source usurpée déclenchent de grosses réponses vers une victime. Sous Windows, la récursion se désactive globalement par <code>Set-DnsServerRecursion -Enable $false</code> ; on ne le fait évidemment pas sur un contrôleur de domaine qui sert de résolveur aux postes. La vraie protection est ailleurs : le pare-feu (m13-c03) ne doit laisser entrer aucune requête DNS depuis Internet vers les contrôleurs de domaine.</p>
<h3>Le cache du serveur</h3>
<p>Le serveur conserve en cache les réponses obtenues pour le compte des postes, pendant leur TTL. Quand un enregistrement externe a changé et qu'on ne peut pas attendre (m09-c01), on vide ce cache sur <strong>chaque</strong> serveur concerné :</p>
<pre><code class="lang-powershell">Show-DnsServerCache | Where-Object HostName -like "*example.com*"
Clear-DnsServerCache -Force</code></pre>
<p>Dans la console : clic droit sur le nom du serveur, « Effacer le cache ».</p>

<h2>4. Vieillissement et nettoyage des enregistrements</h2>
<h3>Le problème</h3>
<p>Un portable enregistre son nom avec l'adresse 10.10.20.142, puis part six mois en mission à l'agence et prend une adresse en 10.20.20.0/24. Le poste remplacé est mis au rebut sans être retiré proprement du domaine. Au fil des années, la zone se remplit d'enregistrements fantômes. Pire, quand le DHCP attribue 10.10.20.142 à une autre machine, deux noms pointent vers la même adresse : on prend la main à distance sur le mauvais poste, ou le PTR désigne un ancien nom.</p>
<h3>Le mécanisme</h3>
<p>Le <strong>vieillissement</strong> (<em>aging</em>) et le <strong>nettoyage</strong> (<em>scavenging</em>) règlent ce problème à partir de l'horodatage des enregistrements dynamiques, avec deux intervalles réglés sur la zone :</p>
<pre class="schema">
  horodatage            fin de la non-actualisation     enregistrement nettoyable
      |-------------------------|-------------------------|-------------------&gt;
      |  intervalle de          |  intervalle               |
      |  non-actualisation 7 j  |  d'actualisation 7 j      |  supprimé au prochain
      |  (le client ne peut     |  (le client peut          |  passage du nettoyage
      |   pas rafraîchir        |   rafraîchir : nouvel     |  si aucun rafraîchissement
      |   l'horodatage)         |   horodatage)             |
</pre>
<ul>
  <li><strong>Intervalle de non-actualisation</strong> (<em>no-refresh</em>) : pendant cette période, un simple rafraîchissement par le client ne modifie pas l'horodatage, ce qui évite une réplication AD inutile à chaque redémarrage de poste.</li>
  <li><strong>Intervalle d'actualisation</strong> (<em>refresh</em>) : le client peut et doit rafraîchir son enregistrement. Un poste Windows le fait toutes les 24 heures et à chaque renouvellement de bail.</li>
  <li>Passé la somme des deux, l'enregistrement est considéré comme périmé et le prochain passage de nettoyage du serveur le supprime.</li>
</ul>
<p>La règle de dimensionnement est simple : <strong>la somme des deux intervalles doit dépasser la durée du bail DHCP</strong>, sinon un poste éteint pendant ses congés perd son enregistrement alors que son bail est toujours valide. Avec le bail de 8 jours du siège, les valeurs par défaut de 7 + 7 jours conviennent.</p>
<pre><code class="lang-powershell"># 1. Activer le vieillissement sur les zones concernées (7 jours + 7 jours)
Set-DnsServerZoneAging -Name "ad.durand-transports.example" -Aging $true -NoRefreshInterval "7.00:00:00" -RefreshInterval "7.00:00:00"
Set-DnsServerZoneAging -Name "20.10.10.in-addr.arpa" -Aging $true -NoRefreshInterval "7.00:00:00" -RefreshInterval "7.00:00:00"

# 2. Activer le nettoyage sur UN serveur, avec un passage tous les 7 jours
Set-DnsServerScavenging -ScavengingState $true -ScavengingInterval "7.00:00:00"

# Contrôle
Get-DnsServerZoneAging -Name "ad.durand-transports.example"
Get-DnsServerScavenging</code></pre>
<p>Le vieillissement est un réglage de zone, répliqué ; le nettoyage est une tâche de serveur. Il suffit de l'activer sur un seul serveur, ce qui facilite l'analyse si un enregistrement disparaît : on sait quel serveur l'a supprimé, et quand.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Dans une société de services de trente postes, un technicien active le nettoyage en réglant les intervalles à un jour chacun, « pour que la zone soit propre rapidement ». Le bail DHCP est de huit jours. Le lundi suivant, plusieurs postes restés éteints pendant le week-end prolongé n'ont plus d'enregistrement DNS : la prise en main à distance et le déploiement de logiciels échouent pour eux, alors que les utilisateurs ne remarquent rien. Les postes se réenregistrent d'eux-mêmes au redémarrage suivant, mais l'équipe perd une matinée à comprendre. Les intervalles sont remis à 7 + 7 jours, au-delà de la durée du bail. La leçon : on n'active jamais le nettoyage sans avoir comparé ses intervalles à la durée des baux.</p></div>

<h2>5. Sécuriser et vérifier un serveur DNS Windows</h2>
<h3>Les transferts de zone</h3>
<p>Une zone intégrée à AD n'a pas besoin de transfert de zone pour se répliquer. Les transferts restent utiles vers un serveur secondaire non Windows, par exemple un BIND de laboratoire. Ils sont désactivés par défaut sur les zones intégrées à Active Directory ; s'il faut les ouvrir, on les limite explicitement à une liste d'adresses :</p>
<pre><code class="lang-powershell">Set-DnsServerPrimaryZone -Name "10.10.10.in-addr.arpa" -SecureSecondaries "TransferToSecureServers" -SecondaryServers "10.10.10.30" -Notify "NotifyServers" -NotifyServers "10.10.10.30"</code></pre>
<p>La valeur <code>TransferToSecureServers</code> correspond, dans l'onglet « Transferts de zone », à « Uniquement vers les serveurs suivants » ; <code>TransferToZoneNameServer</code> à « Uniquement vers les serveurs listés dans l'onglet Serveurs de noms » ; <code>TransferAnyServer</code> (« Vers tout serveur ») est à proscrire, et <code>NoTransfer</code> les interdit.</p>
<h3>Vérifier le fonctionnement</h3>
<pre><code class="lang-powershell">Get-DnsServerZone                                          # zones chargées
Test-DnsServer -IPAddress 10.10.10.11 -ZoneName "ad.durand-transports.example"
Resolve-DnsName srv-lnx01.ad.durand-transports.example -Server 10.10.10.11 -DnsOnly
Resolve-DnsName 10.10.10.30 -Server 10.10.10.10 -DnsOnly   # le PTR créé par -CreatePtr
Get-WinEvent -LogName "DNS Server" -MaxEvents 20           # journal du service DNS</code></pre>
<p>Le journal « DNS Server » de l'Observateur d'événements (sous « Journaux des applications et des services ») signale les zones qui ne se chargent pas, les échecs de réplication et les problèmes d'écoute réseau. Pour une analyse fine, la console propose une journalisation de débogage (propriétés du serveur, onglet « Journalisation de débogage ») qui écrit chaque paquet dans un fichier texte : elle est volumineuse et ralentit le serveur, on ne l'active que le temps d'un diagnostic. Le test de santé complet d'un contrôleur de domaine, <code>dcdiag /test:dns</code>, est présenté en m10-c07.</p>

<h2>6. BIND 9 sur Debian 13</h2>
<h3>Le scénario de laboratoire</h3>
<p>Pour pratiquer BIND, on installe une VM Debian 13 qui reprend SRV-LNX01 (10.10.10.30) dans le réseau de laboratoire. Elle joue deux rôles qu'on séparerait en production : <strong>primaire</strong> d'une copie de la zone publique <code>durand-transports.example</code> présentée en m09-c02 (ce que fait l'hébergeur pour ses clients) et <strong>résolveur avec cache</strong> pour le réseau interne, qui relaie les autres questions vers les redirecteurs. Debian 13 fournit BIND 9.20 ; Debian 12, encore très présent en production, fournit BIND 9.18. La syntaxe présentée ici est valable pour les deux.</p>
<h3>Installation</h3>
<pre><code class="lang-bash">sudo apt update
sudo apt install bind9 bind9-dnsutils
systemctl status named</code></pre>
<p>Le paquet <code>bind9</code> installe le démon <code>named</code> et tire le paquet <code>bind9-utils</code>, qui contient <code>rndc</code>, <code>named-checkconf</code> et <code>named-checkzone</code> ; <code>bind9-dnsutils</code> fournit <code>dig</code> (m09-c01). Le service systemd s'appelle <strong><code>named</code></strong> ; l'ancien nom <code>bind9</code> se rencontre encore dans de nombreux tutoriels et sur les anciennes versions de Debian.</p>
<h3>L'organisation des fichiers</h3>
<pre class="schema">
  /etc/bind/
  ├── named.conf               fichier principal : ne fait qu'inclure les suivants
  ├── named.conf.options       options globales : récursion, redirecteurs, écoute, ACL
  ├── named.conf.local         VOS zones (primaires et secondaires)
  ├── named.conf.root-hints    indications de racine
  ├── rndc.key                 clé de la commande d'administration rndc (générée à l'installation)
  └── db.durand-transports.example     fichiers des zones primaires (à créer)

  /var/cache/bind/             répertoire de travail : zones secondaires, cache sauvegardé
  /var/lib/bind/               zones à mises à jour dynamiques (named doit pouvoir y écrire)
</pre>
<p>La règle Debian est de ne jamais modifier <code>named.conf</code> lui-même : on travaille dans <code>named.conf.options</code> et <code>named.conf.local</code>. Les zones secondaires et dynamiques, que <code>named</code> réécrit lui-même, vont dans <code>/var/cache/bind</code> ou <code>/var/lib/bind</code>, et non dans <code>/etc/bind</code> : le profil AppArmor livré avec le paquet n'autorise <code>named</code> qu'à lire ce dernier répertoire.</p>
<div class="callout info"><strong>À savoir</strong><p>Les versions précédentes du paquet Debian livraient aussi un fichier <code>named.conf.default-zones</code> et des petites zones toutes faites (<code>db.local</code>, <code>db.127</code>). Le paquet de Debian 13 ne les contient plus : BIND 9.20 gère lui-même ces zones locales. Si vous suivez un tutoriel écrit pour Debian 11 ou 12, ne vous étonnez pas de leur absence.</p></div>

<h3>Les options globales</h3>
<pre><code class="lang-text">// /etc/bind/named.conf.options
acl "interne" {
    10.10.0.0/16;      // siège
    10.20.0.0/16;      // agence de Grenoble
    localhost;
};

options {
    directory "/var/cache/bind";

    listen-on { 127.0.0.1; 10.10.10.30; };
    listen-on-v6 { none; };

    // Résolveur pour l'interne uniquement
    recursion yes;
    allow-recursion { interne; };
    allow-query-cache { interne; };

    // Redirecteurs : résolveurs du fournisseur d'accès (adresses fictives)
    forwarders { 192.0.2.53; 198.51.100.53; };
    forward first;

    dnssec-validation auto;

    // Aucun transfert de zone sauf autorisation explicite dans la zone
    allow-transfer { none; };
};</code></pre>
<p>Commentons les choix :</p>
<ul>
  <li><code>acl</code> nomme une liste d'adresses réutilisable. Par défaut, BIND limite déjà la récursion aux réseaux directement connectés et à la machine elle-même ; on l'écrit explicitement pour inclure l'agence, qui n'est pas directement connectée, et pour que la règle soit lisible.</li>
  <li><code>allow-recursion</code> et <code>allow-query-cache</code> réservent la récursion et le cache aux clients de l'ACL : une question récursive venue d'ailleurs reçoit un refus (<code>REFUSED</code>). C'est ce qui empêche le serveur de devenir un résolveur ouvert.</li>
  <li><code>forward first</code> interroge d'abord les redirecteurs, puis repart de la racine s'ils ne répondent pas (l'équivalent de <code>-UseRootHint $true</code> sous Windows). <code>forward only</code> s'interdit ce recours.</li>
  <li><code>dnssec-validation auto</code> active la validation DNSSEC avec la clé de la racine intégrée à BIND : une réponse dont la signature est invalide est rejetée (<code>SERVFAIL</code>). C'est la valeur par défaut, écrite ici pour qu'on ne la retire pas par mégarde.</li>
  <li><code>allow-transfer { none; }</code> interdit globalement les transferts ; chaque zone qui en a besoin les rouvre pour ses seuls secondaires.</li>
</ul>
<h3>Déclarer les zones</h3>
<pre><code class="lang-text">// /etc/bind/named.conf.local
zone "durand-transports.example" {
    type primary;
    file "/etc/bind/db.durand-transports.example";
    allow-transfer { 198.51.100.3; };    // ns2, le secondaire
    also-notify { 198.51.100.3; };
};

// Copie de la zone inverse des contrôleurs de domaine (transfert autorisé en section 5)
zone "10.10.10.in-addr.arpa" {
    type secondary;
    file "/var/cache/bind/db.10.10.10";
    primaries { 10.10.10.10; };
};</code></pre>
<p>Le contenu du fichier <code>db.durand-transports.example</code> est exactement celui de l'exemple de m09-c02. La zone inverse, elle, n'est pas rédigée sur ce serveur : c'est une copie en lecture seule de la zone portée par SRV-DC01, obtenue par le transfert de zone autorisé vers 10.10.10.30 en section 5. Les mots-clés <code>primary</code> et <code>secondary</code> ont remplacé <code>master</code> et <code>slave</code>, encore acceptés mais dépréciés. Sur le serveur secondaire, la déclaration symétrique est :</p>
<pre><code class="lang-text">zone "durand-transports.example" {
    type secondary;
    file "/var/cache/bind/db.durand-transports.example";
    primaries { 198.51.100.2; };
};</code></pre>
<h3>Valider avant de recharger</h3>
<p>BIND est intransigeant : une seule erreur de syntaxe dans une zone et cette zone n'est pas chargée ; une erreur dans <code>named.conf.options</code> et le service refuse de démarrer. On valide donc <strong>systématiquement</strong> avant tout rechargement :</p>
<pre><code class="lang-bash">sudo named-checkconf
sudo named-checkzone durand-transports.example /etc/bind/db.durand-transports.example</code></pre>
<p><code>named-checkconf</code> ne dit rien quand tout va bien. Exemple représentatif de sortie de <code>named-checkzone</code> pour une zone correcte :</p>
<pre class="terminal">$ sudo named-checkzone durand-transports.example /etc/bind/db.durand-transports.example
zone durand-transports.example/IN: loaded serial 2026112201
OK</pre>
<p>Le numéro de série affiché permet de vérifier d'un coup d'œil qu'on l'a bien incrémenté. Une erreur classique, comme un CNAME ajouté sur un nom qui porte déjà un A, est signalée avec le nom en cause et la zone n'est pas déclarée « OK ».</p>
<h3>Recharger et administrer avec rndc</h3>
<pre><code class="lang-bash">sudo rndc reload                              # recharge la configuration et toutes les zones modifiées
sudo rndc reload durand-transports.example    # recharge une seule zone
sudo rndc status                              # état du serveur, nombre de zones
sudo rndc flush                               # vide le cache du résolveur
sudo rndc retransfer durand-transports.example    # (sur le secondaire) force un transfert complet
sudo journalctl -u named --since "10 min ago"     # journaux du service</code></pre>
<p><code>rndc</code> (<em>remote name daemon control</em>) dialogue avec le démon par une connexion authentifiée par la clé de <code>/etc/bind/rndc.key</code>, sur la boucle locale. C'est l'outil d'exploitation courant : on recharge sans redémarrer le service, donc sans vider le cache ni interrompre les réponses. Un <code>systemctl restart named</code> reste utile après un changement d'interface d'écoute, par exemple.</p>
<h3>Ouvrir le pare-feu et vérifier l'écoute</h3>
<pre><code class="lang-bash">sudo ss -tulpn | grep ':53 '
dig @10.10.10.30 durand-transports.example SOA +short
dig @10.10.10.30 -x 10.10.10.20 +short
dig @10.10.10.30 www.example.com +short</code></pre>
<p>La commande <code>ss</code> doit montrer <code>named</code> à l'écoute sur le port 53 en UDP <strong>et</strong> en TCP, sur 127.0.0.1 et 10.10.10.30. Si un pare-feu local est actif (nftables, ou ufw qui fournit un profil d'application <code>Bind9</code>), il doit autoriser les deux protocoles, pour les raisons vues en m09-c01. Les trois requêtes <code>dig</code> testent successivement la zone primaire, la zone inverse et la récursion.</p>

<div class="callout cas"><strong>Cas réel</strong><p>Une association installe BIND sur un petit serveur Debian exposé sur Internet pour héberger elle-même la zone de son site. Quelques semaines plus tard, le fournisseur d'accès signale un trafic sortant anormal et menace de couper la ligne. Les journaux de <code>named</code> montrent des requêtes récursives venues d'adresses du monde entier, et <code>rndc status</code> un nombre de clients récursifs en cours au maximum autorisé : la configuration, copiée d'un tutoriel ancien, contenait <code>allow-recursion { any; };</code>. Le serveur répondait à tout Internet et servait de relais à une attaque par amplification visant un tiers. L'ACL est corrigée pour ne permettre la récursion qu'au réseau local, puis, comme ce serveur n'a pas à servir de résolveur, la récursion est complètement désactivée (<code>recursion no;</code>). Un serveur qui fait autorité sur Internet ne doit jamais être un résolveur ouvert.</p></div>

<h2>7. Comparatif et choix</h2>
<table>
  <thead><tr><th>Tâche</th><th>Windows Server 2025</th><th>BIND 9 sur Debian 13</th></tr></thead>
  <tbody>
    <tr><td>Installer</td><td><code>Install-WindowsFeature DNS</code> (ou promotion du contrôleur de domaine)</td><td><code>apt install bind9 bind9-dnsutils</code></td></tr>
    <tr><td>Créer une zone</td><td><code>Add-DnsServerPrimaryZone</code> ou console</td><td>Bloc <code>zone</code> dans <code>named.conf.local</code> et fichier de zone</td></tr>
    <tr><td>Ajouter un enregistrement</td><td><code>Add-DnsServerResourceRecordA</code> ; série incrémentée automatiquement</td><td>Éditer le fichier, incrémenter la série, <code>rndc reload</code></td></tr>
    <tr><td>Redirecteurs</td><td><code>Set-DnsServerForwarder</code></td><td><code>forwarders</code> dans <code>named.conf.options</code></td></tr>
    <tr><td>Restreindre les transferts</td><td><code>-SecureSecondaries</code></td><td><code>allow-transfer</code></td></tr>
    <tr><td>Vider le cache</td><td><code>Clear-DnsServerCache</code></td><td><code>rndc flush</code></td></tr>
    <tr><td>Valider la configuration</td><td>Journal « DNS Server », <code>Test-DnsServer</code></td><td><code>named-checkconf</code>, <code>named-checkzone</code></td></tr>
    <tr><td>Journaux</td><td>Observateur d'événements</td><td><code>journalctl -u named</code></td></tr>
  </tbody>
</table>
<p>Le choix n'est presque jamais idéologique : dans un domaine Active Directory, le DNS de Windows s'impose, car il gère seul les enregistrements SRV, les mises à jour sécurisées et la réplication par l'annuaire. BIND s'impose pour un DNS public auto-hébergé, sur un réseau sans Active Directory, ou quand on veut un résolveur Linux léger. Les deux coexistent souvent, par exemple un BIND secondaire de zones Windows pour une application Linux. D'autres logiciels existent : Unbound (résolveur seul) ou PowerDNS (serveur faisant autorité adossé à une base de données) se rencontrent chez les hébergeurs et les fournisseurs d'accès.</p>

<div class="callout cas"><strong>Cas réel</strong><p>Au siège de Transports Durand, l'application de suivi des tournées est inaccessible pour une partie des postes seulement, le lendemain du remplacement de SRV-LNX01. <code>Resolve-DnsName tournees -Server 10.10.10.10 -DnsOnly</code> répond la bonne adresse, mais la même commande avec <code>-Server 10.10.10.11</code> renvoie l'adresse de l'ancienne machine. Le technicien avait modifié l'enregistrement A sur SRV-DC01 ; la réplication AD vers SRV-DC02 n'a pas eu lieu à cause d'une erreur de réplication signalée depuis plusieurs jours dans le journal « Directory Service ». Les postes qui interrogent SRV-DC02 en premier reçoivent donc l'ancienne valeur. La réplication est réparée (m10-c07) et l'interrogation directe de <strong>chaque</strong> serveur DNS est ajoutée à la procédure de changement.</p></div>

<h2>Conclusion</h2>
<p>Sous Windows Server, le DNS se gère par la console ou le module <code>DnsServer</code> : zones intégrées à Active Directory et leur étendue de réplication, mises à jour dynamiques sécurisées, redirecteurs réglés sur chaque serveur, vieillissement et nettoyage calés sur la durée des baux. Avec BIND, tout passe par des fichiers texte, validés par <code>named-checkconf</code> et <code>named-checkzone</code> avant un <code>rndc reload</code>, et la sécurité tient en quelques directives : <code>allow-recursion</code>, <code>allow-transfer</code>, <code>listen-on</code>. Dans les deux cas, on termine chaque modification en interrogeant directement chacun des serveurs. Le chapitre suivant (m09-c04) aborde l'autre service d'infrastructure indispensable : DHCP, qui distribue les adresses et, entre autres, l'adresse des serveurs DNS.</p>
`,
  resume: [
    "Sur un contrôleur de domaine, le DNS est installé par la promotion ; ailleurs, par Install-WindowsFeature DNS ; un serveur DNS a toujours une adresse IP fixe.",
    "Une zone intégrée à Active Directory est répliquée par l'annuaire ; son étendue (Forest, Domain, Legacy, Custom) fixe les serveurs qui la reçoivent.",
    "Les zones inverses se créent à part (Add-DnsServerPrimaryZone -NetworkId) avant d'utiliser -CreatePtr ; mises à jour dynamiques en mode Secure uniquement.",
    "Les redirecteurs (Set-DnsServerForwarder, forwarders) se règlent sur chaque serveur ; un redirecteur conditionnel vise un seul domaine.",
    "Un serveur exposé sur Internet ne doit jamais être un résolveur ouvert : récursion désactivée ou limitée par allow-recursion, et filtrage par le pare-feu.",
    "Vieillissement et nettoyage suppriment les enregistrements dynamiques périmés ; la somme no-refresh + refresh doit dépasser la durée du bail DHCP.",
    "Avec BIND sur Debian 13, le service s'appelle named ; on modifie named.conf.options et named.conf.local, jamais named.conf.",
    "Les zones secondaires et dynamiques de BIND vont dans /var/cache/bind ou /var/lib/bind, car AppArmor n'autorise named qu'à lire /etc/bind.",
    "named-checkconf et named-checkzone valident la configuration avant rndc reload ; rndc flush vide le cache, journalctl -u named affiche les journaux.",
    "Chaque modification se termine par l'interrogation directe de chaque serveur DNS (dig @serveur, Resolve-DnsName -Server -DnsOnly)."
  ],
  glossaire: [
    { terme: "BIND", definition: "Berkeley Internet Name Domain : serveur DNS libre maintenu par l'ISC, dont le démon s'appelle named." },
    { terme: "Zone intégrée à Active Directory", definition: "Zone DNS stockée dans l'annuaire et répliquée par la réplication AD, modifiable sur chaque contrôleur de domaine qui la porte." },
    { terme: "Étendue de réplication", definition: "Ensemble des serveurs qui reçoivent une zone intégrée à AD : forêt, domaine, tous les contrôleurs de domaine ou partition personnalisée." },
    { terme: "Mise à jour dynamique sécurisée", definition: "Mode d'une zone intégrée à AD où seuls les ordinateurs authentifiés du domaine peuvent créer un enregistrement, et seul son propriétaire le modifier." },
    { terme: "Redirecteur conditionnel", definition: "Règle qui transmet les questions portant sur un domaine précis à des serveurs désignés." },
    { terme: "Résolveur ouvert", definition: "Serveur DNS qui accepte les requêtes récursives de n'importe quelle adresse d'Internet, exploitable pour des attaques par amplification." },
    { terme: "Vieillissement", definition: "Suivi de l'horodatage des enregistrements dynamiques selon les intervalles de non-actualisation et d'actualisation (aging)." },
    { terme: "Nettoyage", definition: "Suppression périodique par le serveur des enregistrements dynamiques dont l'horodatage est périmé (scavenging)." },
    { terme: "Enregistrement statique", definition: "Enregistrement sans horodatage, saisi à la main, jamais supprimé par le nettoyage." },
    { terme: "named.conf.local", definition: "Fichier de BIND sous Debian dans lequel l'administrateur déclare ses zones." },
    { terme: "ACL (BIND)", definition: "Liste nommée d'adresses ou de réseaux réutilisable dans les directives allow-query, allow-recursion ou allow-transfer." },
    { terme: "rndc", definition: "Outil d'administration de BIND : rechargement des zones, vidage du cache, état du serveur, transferts forcés." },
    { terme: "named-checkzone", definition: "Outil qui vérifie la syntaxe et la cohérence d'un fichier de zone et affiche son numéro de série." },
    { terme: "Validation DNSSEC", definition: "Vérification par le résolveur des signatures des réponses ; une réponse dont la signature est invalide est rejetée avec SERVFAIL." }
  ],
  videos: [
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels français sur le rôle DNS de Windows Server : zones, redirecteurs, vieillissement et nettoyage." },
    { type: "recherche", titre: "installer serveur DNS Windows Server 2025 zone de recherche directe inversée", detail: "Mise en œuvre pas à pas du rôle DNS et création des zones dans la console." },
    { type: "recherche", titre: "configurer BIND9 Debian zone primaire secondaire tutoriel", detail: "Installation de BIND, rédaction de named.conf.local et d'un fichier de zone." },
    { type: "chaine", titre: "Xavki", detail: "Chaîne francophone d'administration Linux : rechercher ses vidéos sur BIND et le DNS." },
    { type: "recherche", titre: "DNS vieillissement nettoyage scavenging Windows Server explication", detail: "Comprendre les intervalles de non-actualisation et d'actualisation." }
  ]
});

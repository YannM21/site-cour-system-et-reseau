COURSE.registerChapter({
  id: "m09-c05",
  objectifs: [
    "Concevoir les étendues DHCP d'un site multi-VLAN : plages, exclusions, réservations, options et durées de bail",
    "Installer, autoriser et configurer le serveur DHCP de Windows Server 2025 par la console et par PowerShell",
    "Mettre en place le basculement DHCP entre deux serveurs Windows et en expliquer les modes",
    "Configurer un serveur ISC Kea sur Debian 13 et situer le statut d'isc-dhcp-server",
    "Expliquer le fonctionnement d'un relais DHCP (giaddr, option 82) et le configurer sur un routeur Cisco avec ip helper-address",
    "Diagnostiquer une distribution d'adresses défaillante à partir des statistiques, des baux et des journaux du serveur"
  ],
  prerequis: [
    "Chapitre m09-c04 : DORA, bail, options DHCP",
    "Chapitre m08-c03 : routage inter-VLAN et sous-interfaces de RT-SIE-01",
    "Chapitre m09-c03 : serveur DNS Windows, mises à jour dynamiques",
    "Chapitre m04-c03 : bases de PowerShell"
  ],
  cours: `
<h2>Introduction : un serveur pour tous les VLAN</h2>
<p>Le chapitre m09-c04 a décrit DHCP vu du réseau : quatre messages, un bail, des options. Il faut maintenant installer le serveur qui répond. Au siège de Transports Durand, il doit servir quatre VLAN qui ont chacun leurs besoins (postes, téléphones, visiteurs), plus l'agence de Grenoble, à travers des routeurs qui ne laissent pas passer les diffusions. Il doit aussi survivre à la maintenance d'un serveur : sans DHCP, un poste qui arrive le matin n'obtient plus d'adresse, et le siège s'arrête aussi sûrement qu'en cas de coupure du réseau.</p>
<p>Ce chapitre traite la conception des étendues, la mise en œuvre sous Windows Server 2025 avec le basculement, l'équivalent Linux avec ISC Kea, puis le relais DHCP qui permet à un seul serveur de desservir tous les réseaux. Le service est hébergé sur les contrôleurs de domaine SRV-DC01 et SRV-DC02, choix courant dans une PME de cette taille, déjà annoncé en m08-c03.</p>

<h2>1. Concevoir les étendues</h2>
<h3>Une étendue par réseau</h3>
<p>Une étendue correspond à un sous-réseau. Le serveur choisit l'étendue d'un client d'après le réseau d'où vient la demande : directement, si le client est dans le même réseau que le serveur, ou grâce à l'adresse que le relais inscrit dans le message (section 5). Voici le plan retenu :</p>
<table>
  <thead><tr><th>Étendue</th><th>Réseau</th><th>Plage distribuée</th><th>Passerelle (option 3)</th><th>DNS (option 6)</th><th>Bail</th></tr></thead>
  <tbody>
    <tr><td>SIE-UTILISATEURS</td><td>10.10.20.0/24</td><td>10.10.20.100 à 10.10.20.200</td><td>10.10.20.254</td><td>10.10.10.10, 10.10.10.11</td><td>8 jours</td></tr>
    <tr><td>SIE-VOIP</td><td>10.10.30.0/24</td><td>10.10.30.100 à 10.10.30.200</td><td>10.10.30.254</td><td>10.10.10.10, 10.10.10.11</td><td>8 jours</td></tr>
    <tr><td>SIE-WIFI-INVITES</td><td>10.10.40.0/24</td><td>10.10.40.20 à 10.10.40.240</td><td>10.10.40.254</td><td>résolveur du fournisseur d'accès</td><td>2 heures</td></tr>
    <tr><td>GRE-UTILISATEURS</td><td>10.20.20.0/24</td><td>10.20.20.100 à 10.20.20.200</td><td>10.20.20.254</td><td>10.10.10.10, 10.10.10.11</td><td>8 jours</td></tr>
  </tbody>
</table>
<p>Trois remarques sur ces choix. Les adresses hors plage (de .1 à .99 et de .201 à .253) restent disponibles pour les équipements configurés en adresse fixe, conformément au plan d'adressage (m06-c04). Le Wi-Fi invités reçoit un bail court, pour la raison étudiée dans le cas réel de m09-c04, et un résolveur externe plutôt que les contrôleurs de domaine, puisque l'ACL de m08-c05 lui interdit tout accès aux réseaux internes. Le VLAN SERVEURS et le VLAN ADMIN n'ont pas d'étendue : tout y est en adresse fixe.</p>
<h3>Plage, exclusions et réservations</h3>
<ul>
  <li>La <strong>plage</strong> (<em>range</em>) délimite les adresses que le serveur peut distribuer.</li>
  <li>Une <strong>exclusion</strong> retire de la plage une ou plusieurs adresses que le serveur ne doit jamais distribuer, parce qu'elles sont déjà utilisées en adresse fixe par un équipement qu'on ne peut pas modifier tout de suite.</li>
  <li>Une <strong>réservation</strong> associe une adresse précise à l'identifiant d'un client (son adresse MAC, en pratique). Le client passe par DHCP comme les autres, mais reçoit toujours la même adresse.</li>
</ul>
<p>Pour une imprimante, un copieur ou une borne Wi-Fi, la réservation est préférable à l'adresse fixe saisie sur l'appareil : l'adresse est documentée au même endroit que les autres, l'appareil reçoit automatiquement les bonnes options (un changement de serveur DNS se fait sur le serveur DHCP, pas sur vingt appareils), et le jour où l'appareil est remplacé, on ne modifie qu'une adresse MAC.</p>
<div class="callout warn"><strong>Piège fréquent</strong><p>Une réservation suit l'<strong>adresse MAC</strong>. Quand on remplace le copieur, ou seulement sa carte réseau, l'ancienne réservation ne s'applique plus : le nouvel appareil prend une adresse quelconque de la plage, et tous les postes qui impriment vers l'ancienne adresse échouent. Mettez la réservation à jour avant de brancher l'appareil de remplacement. Attention aussi aux portables et smartphones qui utilisent une adresse MAC aléatoire par réseau Wi-Fi : une réservation n'a pas de sens pour eux.</p></div>

<h2>2. Windows Server 2025 : installer et autoriser</h2>
<h3>Installation du rôle</h3>
<pre><code class="lang-powershell">Install-WindowsFeature -Name DHCP -IncludeManagementTools

# Groupes locaux de délégation « Administrateurs DHCP » et « Utilisateurs DHCP »
netsh dhcp add securitygroups
Restart-Service -Name DHCPServer

# Autorisation du serveur dans Active Directory
Add-DhcpServerInDC -DnsName "srv-dc01.ad.durand-transports.example" -IPAddress 10.10.10.10
Get-DhcpServerInDC

# Signale au Gestionnaire de serveur que la configuration post-installation est faite
Set-ItemProperty -Path "HKLM:&#92;SOFTWARE&#92;Microsoft&#92;ServerManager&#92;Roles&#92;12" -Name ConfigurationState -Value 2</code></pre>
<p>Dans le Gestionnaire de serveur, ces étapes correspondent à l'assistant « Terminer la configuration DHCP » qui apparaît après l'installation du rôle. La dernière commande se contente de faire disparaître cet avertissement quand on a tout fait en PowerShell.</p>
<h3>L'autorisation dans Active Directory</h3>
<p>Dans un domaine, un serveur DHCP Windows doit être <strong>autorisé</strong> par un membre du groupe Administrateurs de l'entreprise : il est alors inscrit dans l'annuaire. Au démarrage, le service vérifie cette liste ; un serveur Windows membre du domaine qui n'y figure pas ne distribue aucune adresse et l'indique dans le journal des événements. C'est la protection de Windows contre un serveur DHCP installé par erreur, par exemple sur un serveur de test. Elle ne protège évidemment pas contre une box ou un routeur personnel, qui ignorent tout d'Active Directory : pour cela, il faut DHCP snooping (m07-c05).</p>
<h3>Créer les étendues et les options</h3>
<pre><code class="lang-powershell"># Options de niveau serveur : valables pour toutes les étendues
Set-DhcpServerv4OptionValue -DnsServer 10.10.10.10, 10.10.10.11 -DnsDomain "ad.durand-transports.example"

# Étendue des postes du siège, bail de 8 jours
Add-DhcpServerv4Scope -Name "SIE-UTILISATEURS" -StartRange 10.10.20.100 -EndRange 10.10.20.200 -SubnetMask 255.255.255.0 -LeaseDuration 8.00:00:00 -State Active
Set-DhcpServerv4OptionValue -ScopeId 10.10.20.0 -Router 10.10.20.254

# Étendue du Wi-Fi invités : bail de 2 heures, DNS externe au niveau de l'étendue
Add-DhcpServerv4Scope -Name "SIE-WIFI-INVITES" -StartRange 10.10.40.20 -EndRange 10.10.40.240 -SubnetMask 255.255.255.0 -LeaseDuration 02:00:00 -State Active
Set-DhcpServerv4OptionValue -ScopeId 10.10.40.0 -Router 10.10.40.254 -DnsServer 198.51.100.53 -Force

# Contrôle
Get-DhcpServerv4Scope
Get-DhcpServerv4OptionValue -ScopeId 10.10.40.0</code></pre>
<p>Les étendues SIE-VOIP et GRE-UTILISATEURS se créent exactement de la même manière, avec les valeurs du tableau de la section 1. L'identifiant d'une étendue (<code>-ScopeId</code>) est l'adresse du réseau, ici <code>10.10.20.0</code>. Les options de niveau serveur (DNS et suffixe) s'appliquent à toutes les étendues, sauf quand une étendue définit la même option : pour le Wi-Fi invités, l'option 6 de l'étendue remplace celle du serveur. Le paramètre <code>-Force</code> est nécessaire ici parce que, par défaut, la cmdlet vérifie que les serveurs DNS indiqués répondent avant de les enregistrer, ce qui échoue pour un résolveur que le serveur DHCP ne peut pas joindre directement.</p>
<h3>Exclusions et réservations</h3>
<pre><code class="lang-powershell"># Le copieur de la Comptabilité a été configuré en adresse fixe par l'installateur : on l'exclut
Add-DhcpServerv4ExclusionRange -ScopeId 10.10.20.0 -StartRange 10.10.20.150 -EndRange 10.10.20.150

# Réservation pour l'imprimante de l'Exploitation, identifiée par son adresse MAC
Add-DhcpServerv4Reservation -ScopeId 10.10.20.0 -IPAddress 10.10.20.101 -ClientId "00-1B-A9-3C-52-E7" -Name "IMP-SIE-EXPL01" -Description "Imprimante Exploitation, rez-de-chaussée"

# Transformer un bail existant en réservation (l'appareil est déjà branché)
Get-DhcpServerv4Lease -IPAddress 10.10.20.123 | Add-DhcpServerv4Reservation

Get-DhcpServerv4Reservation -ScopeId 10.10.20.0</code></pre>
<p>La dernière méthode, qui transforme un bail en réservation par le pipeline, évite toute faute de frappe dans l'adresse MAC. Dans la console <code>dhcpmgmt.msc</code>, la même opération s'obtient par un clic droit sur le bail : « Ajouter à la réservation ».</p>
<h3>DHCP et DNS</h3>
<p>Le serveur DHCP peut enregistrer dans le DNS les noms de ses clients (enregistrements A et PTR) à leur place, et les supprimer à l'expiration du bail. Les postes Windows du domaine s'enregistrent eux-mêmes pour l'enregistrement A ; l'intérêt principal concerne les appareils non Windows et la cohérence des PTR (m09-c03 pour le nettoyage).</p>
<pre><code class="lang-powershell">Set-DhcpServerv4DnsSetting -DynamicUpdates "Always" -DeleteDnsRROnLeaseExpiry $true
Get-DhcpServerv4DnsSetting</code></pre>
<p>Quand le serveur DHCP est installé sur un contrôleur de domaine, Microsoft recommande de lui faire effectuer ces enregistrements avec un compte de service dédié, sans privilège particulier, déclaré par <code>Set-DhcpServerDnsCredential</code> : sans cela, il agit avec le compte de l'ordinateur du contrôleur de domaine, qui devient propriétaire des enregistrements créés, ce qui pose des difficultés de sécurité et de mise à jour. La création du compte relève de m10-c04.</p>

<h2>3. Superviser et dépanner le serveur Windows</h2>
<h3>Statistiques et baux</h3>
<pre><code class="lang-powershell">Get-DhcpServerv4ScopeStatistics | Select-Object ScopeId, Free, InUse, PercentageInUse
Get-DhcpServerv4Lease -ScopeId 10.10.20.0 | Sort-Object IPAddress | Select-Object IPAddress, ClientId, HostName, LeaseExpiryTime
Get-DhcpServerv4Lease -ScopeId 10.10.20.0 | Where-Object HostName -like "pc-sie-012*"</code></pre>
<p>Une étendue utilisée à plus de 90 % mérite une alerte de supervision (m14) : la prochaine vague d'appareils n'aura plus d'adresse. La liste des baux répond à la question la plus fréquente du support : « quelle adresse a le poste de M. Martin ? », ou l'inverse : « quel appareil occupe 10.10.20.142 ? ».</p>
<h3>Les journaux d'audit</h3>
<p>Le serveur DHCP Windows écrit un journal texte par jour de la semaine dans <code>C:&#92;Windows&#92;System32&#92;dhcp</code> (fichiers <code>DhcpSrvLog-Mon.log</code> à <code>DhcpSrvLog-Sun.log</code>, écrasés chaque semaine). Chaque ligne commence par un code d'événement suivi de la date, de l'heure, de l'adresse, du nom et de l'adresse MAC du client. Les codes les plus utiles : 10 (nouveau bail), 11 (renouvellement), 12 (libération), 13 (adresse trouvée en conflit sur le réseau), 14 (étendue épuisée). Les événements de service, comme le refus de démarrer d'un serveur non autorisé, sont dans l'Observateur d'événements, sous « Journaux des applications et des services &gt; Microsoft &gt; Windows &gt; DHCP-Server ».</p>
<h3>Sauvegarder la configuration</h3>
<pre><code class="lang-powershell">Export-DhcpServer -File "D:&#92;Sauvegardes&#92;dhcp-srv-dc01.xml" -Leases
# Restauration sur un autre serveur : Import-DhcpServer -File ... -BackupPath ... -Leases</code></pre>
<p>Le serveur sauvegarde aussi sa base toutes les 60 minutes dans un sous-dossier <code>backup</code> de son répertoire. L'export XML, lui, sert surtout à migrer la configuration vers un nouveau serveur ; il s'intègre à la politique de sauvegarde du module m12.</p>

<h2>4. Le basculement DHCP</h2>
<h3>Le principe</h3>
<p>Depuis Windows Server 2012, deux serveurs DHCP Windows peuvent partager une étendue : c'est le <strong>basculement DHCP</strong> (<em>DHCP failover</em>). Les deux serveurs connaissent la même plage et se répliquent en permanence la base des baux. Si l'un tombe, l'autre continue de renouveler les baux de tous les clients. Deux modes existent :</p>
<table>
  <thead><tr><th>Mode</th><th>Fonctionnement</th><th>Usage</th></tr></thead>
  <tbody>
    <tr><td>Équilibrage de charge (<em>load balance</em>)</td><td>Les deux serveurs répondent, chacun pour une part des clients (50/50 par défaut)</td><td>Deux serveurs sur le même site : cas de SRV-DC01 et SRV-DC02</td></tr>
    <tr><td>Serveur de secours (<em>hot standby</em>)</td><td>Un serveur actif ; le partenaire ne répond qu'en cas de panne, avec une réserve d'adresses (5 % par défaut)</td><td>Serveur de secours distant, par exemple sur un autre site</td></tr>
  </tbody>
</table>
<pre class="schema">
  Fonctionnement normal (équilibrage 50/50)          SRV-DC01 en panne

  PC du groupe A  --&gt; SRV-DC01 répond               PC (tous) --&gt; SRV-DC02 seul
  PC du groupe B  --&gt; SRV-DC02 répond                  |
        |                                              |  état « Communication interrompue » :
  SRV-DC01 &lt;=== réplication des baux ===&gt; SRV-DC02     |  renouvelle tous les baux existants,
        (TCP 647, authentifiée par le                  |  nouveaux baux pris dans sa seule part
         secret partagé)                               |
                                                       v  état « Partenaire hors service »
                                                          (manuel ou après le délai réglé,
                                                           puis MCLT écoulé) :
                                                          toute la plage est à lui
</pre>
<p>La répartition entre les deux serveurs se fait par un calcul (hachage) sur l'adresse MAC du client, que les deux partenaires effectuent de la même façon : chaque client a donc un serveur attitré, l'autre ne lui répondant que si le premier se tait. Le paramètre clé est le <strong>MCLT</strong> (<em>Maximum Client Lead Time</em>, une heure par défaut) : la durée maximale pendant laquelle un serveur peut prolonger un bail au-delà de ce que son partenaire connaît. Quand un partenaire disparaît, le survivant passe d'abord en état « communication interrompue » : il renouvelle les baux existants mais ne distribue de nouvelles adresses que dans sa propre part. Il ne passe en état « partenaire hors service » (<em>Partner Down</em>) que sur décision de l'administrateur ou, si l'option a été réglée, après un délai de basculement automatique ; il prend alors en charge la totalité de la plage, une fois le MCLT écoulé.</p>
<pre><code class="lang-powershell"># Secret partagé saisi au clavier, jamais écrit dans un script
$secret = Read-Host -Prompt "Secret partagé du basculement"
Add-DhcpServerv4Failover -ComputerName "srv-dc01.ad.durand-transports.example" -PartnerServer "srv-dc02.ad.durand-transports.example" -Name "SIE-DC01-DC02" -ScopeId 10.10.20.0, 10.10.30.0, 10.10.40.0, 10.20.20.0 -LoadBalancePercent 50 -SharedSecret $secret

Get-DhcpServerv4Failover
# Après modification d'une option sur SRV-DC01, la répliquer vers le partenaire
Invoke-DhcpServerv4FailoverReplication -Name "SIE-DC01-DC02" -Force</code></pre>
<p>La réplication automatique concerne les <strong>baux</strong>. Les modifications de configuration (options, réservations, exclusions) faites sur un serveur doivent être répliquées vers le partenaire, par la commande ci-dessus ou par le clic droit « Répliquer l'étendue » de la console. Une réservation créée sur un seul serveur produit des comportements incohérents selon le serveur qui répond.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Une PME met en place le basculement DHCP entre ses deux contrôleurs de domaine, en mode équilibrage de charge. Six mois plus tard, le premier contrôleur est arrêté un samedi pour une mise à jour matérielle. Le lundi, les postes du rez-de-chaussée obtiennent des adresses, mais pas les téléphones IP, qui redémarrent chaque nuit. Le basculement fonctionnait, mais le relais du VLAN VOIP sur le routeur ne pointait que vers le premier serveur : les demandes des téléphones n'atteignaient jamais le second. Le technicien ajoute une seconde ligne <code>ip helper-address</code> sur chaque sous-interface. La règle à retenir : <strong>un relais doit désigner les deux partenaires</strong> d'un basculement.</p></div>

<h2>5. Le relais DHCP</h2>
<h3>Le problème et la solution</h3>
<p>Le Discover d'un poste du VLAN 20 est une diffusion : il ne franchit pas RT-SIE-01, et SRV-DC01 est dans le VLAN 10. Plutôt que d'installer un serveur DHCP dans chaque VLAN, on active sur la passerelle de chaque VLAN client un <strong>agent relais DHCP</strong> (<em>DHCP relay agent</em>). Le relais écoute les diffusions DHCP du VLAN, les transforme en messages unicast vers le ou les serveurs configurés, et réémet les réponses vers le client.</p>
<figure class="schema">
  <svg viewBox="0 0 680 330" role="img" aria-label="Relais DHCP : le Discover diffusé dans le VLAN 20 est capté par la sous-interface G0/0.20 de RT-SIE-01, qui l'envoie en unicast à SRV-DC01 avec giaddr 10.10.20.254 ; l'agence de Grenoble est relayée par RT-GRE-01">
    <rect class="s-box" x="20" y="40" width="150" height="60" rx="8"/>
    <text class="s-text" x="95" y="66" text-anchor="middle">PC-SIE-012</text>
    <text class="s-small" x="95" y="86" text-anchor="middle">VLAN 20, sans adresse</text>
    <rect class="s-accent" x="250" y="30" width="180" height="80" rx="8"/>
    <text class="s-title" x="340" y="56" text-anchor="middle">RT-SIE-01</text>
    <text class="s-small" x="340" y="76" text-anchor="middle">G0/0.20 : 10.10.20.254</text>
    <text class="s-small" x="340" y="94" text-anchor="middle">ip helper-address</text>
    <rect class="s-ok" x="510" y="30" width="150" height="80" rx="8"/>
    <text class="s-text" x="585" y="58" text-anchor="middle">SRV-DC01</text>
    <text class="s-small" x="585" y="78" text-anchor="middle">10.10.10.10</text>
    <text class="s-small" x="585" y="96" text-anchor="middle">serveur DHCP</text>
    <path class="s-line-accent" d="M170 70 H250"/>
    <text class="s-small" x="210" y="62" text-anchor="middle">1</text>
    <text class="s-small" x="210" y="128" text-anchor="middle">diffusion</text>
    <path class="s-line-accent" d="M430 70 H510"/>
    <text class="s-small" x="470" y="62" text-anchor="middle">2</text>
    <text class="s-small" x="470" y="128" text-anchor="middle">unicast</text>
    <text class="s-small" x="340" y="150" text-anchor="middle">2. giaddr = 10.10.20.254 : le serveur choisit l'étendue 10.10.20.0/24</text>
    <text class="s-small" x="340" y="168" text-anchor="middle">3. l'offre revient au relais, qui la remet au client dans le VLAN 20</text>
    <rect class="s-box" x="20" y="220" width="150" height="60" rx="8"/>
    <text class="s-text" x="95" y="246" text-anchor="middle">PC-GRE-004</text>
    <text class="s-small" x="95" y="266" text-anchor="middle">agence, 10.20.20.0/24</text>
    <rect class="s-accent" x="250" y="210" width="180" height="80" rx="8"/>
    <text class="s-title" x="340" y="236" text-anchor="middle">RT-GRE-01</text>
    <text class="s-small" x="340" y="256" text-anchor="middle">G0/0 : 10.20.20.254</text>
    <text class="s-small" x="340" y="274" text-anchor="middle">ip helper-address</text>
    <path class="s-line-accent" d="M170 250 H250"/>
    <path class="s-line" d="M430 250 L585 110"/>
    <text class="s-small" x="560" y="210" text-anchor="middle">liaison inter-sites</text>
    <text class="s-small" x="560" y="226" text-anchor="middle">10.255.0.0/30</text>
  </svg>
  <figcaption>Le relais capte la diffusion dans le VLAN du client et la transmet en unicast au serveur, en inscrivant dans le champ giaddr l'adresse de l'interface qui l'a reçue. L'agence est desservie de la même manière, à travers la liaison inter-sites.</figcaption>
</figure>
<h3>Ce que fait le relais</h3>
<ol>
  <li>Il reçoit la diffusion DHCP (port UDP 67) sur l'interface du VLAN client.</li>
  <li>Il inscrit dans le champ <strong><code>giaddr</code></strong> (<em>gateway IP address</em>) l'adresse de cette interface, ici <code>10.10.20.254</code>, et peut ajouter l'option 82 (informations de l'agent relais : commutateur et port d'origine).</li>
  <li>Il envoie le message en <strong>unicast</strong> à chaque serveur configuré, depuis le port UDP 67.</li>
  <li>Le serveur choisit l'étendue <strong>d'après le giaddr</strong> : 10.10.20.254 appartient à 10.10.20.0/24, donc étendue SIE-UTILISATEURS. Sans relais, il aurait choisi l'étendue du réseau de sa propre interface.</li>
  <li>Le serveur répond au relais (à l'adresse du giaddr), qui réémet la réponse dans le VLAN du client.</li>
</ol>
<p>C'est ce mécanisme qui explique la capture de m09-c04, où l'offre semblait venir de 10.10.20.254. Conséquence pratique : <strong>une étendue doit exister sur le serveur pour chaque réseau relayé</strong>, et réciproquement, une étendue créée pour un réseau sans relais ne sert jamais.</p>
<h3>Configuration Cisco IOS</h3>
<p>Sur RT-SIE-01, le relais se configure sur chaque sous-interface de VLAN client (les sous-interfaces ont été créées en m08-c03), avec les deux partenaires du basculement :</p>
<pre><code class="lang-cisco">RT-SIE-01(config)# interface GigabitEthernet0/0.20
RT-SIE-01(config-subif)# ip helper-address 10.10.10.10
RT-SIE-01(config-subif)# ip helper-address 10.10.10.11
RT-SIE-01(config-subif)# exit
RT-SIE-01(config)# interface GigabitEthernet0/0.30
RT-SIE-01(config-subif)# ip helper-address 10.10.10.10
RT-SIE-01(config-subif)# ip helper-address 10.10.10.11
RT-SIE-01(config-subif)# exit
RT-SIE-01(config)# interface GigabitEthernet0/0.40
RT-SIE-01(config-subif)# ip helper-address 10.10.10.10
RT-SIE-01(config-subif)# ip helper-address 10.10.10.11
RT-SIE-01(config-subif)# end
RT-SIE-01# copy running-config startup-config</code></pre>
<p>À l'agence, la même commande se place sur l'interface LAN de RT-GRE-01 :</p>
<pre><code class="lang-cisco">RT-GRE-01(config)# interface GigabitEthernet0/0
RT-GRE-01(config-if)# ip helper-address 10.10.10.10
RT-GRE-01(config-if)# ip helper-address 10.10.10.11
RT-GRE-01(config-if)# end</code></pre>
<p>On vérifie avec <code>show running-config interface GigabitEthernet0/0.20</code> ou <code>show ip interface GigabitEthernet0/0.20</code>, dont un exemple représentatif d'extrait est :</p>
<pre class="terminal">RT-SIE-01# show ip interface GigabitEthernet0/0.20
GigabitEthernet0/0.20 is up, line protocol is up
  Internet address is 10.10.20.254/24
  Broadcast address is 255.255.255.255
  Helper addresses are 10.10.10.10
                       10.10.10.11</pre>
<div class="callout info"><strong>À savoir</strong><p>La commande <code>ip helper-address</code> ne relaie pas que DHCP : par défaut, Cisco IOS transmet aussi d'autres diffusions UDP (TFTP, DNS, service de temps, NetBIOS, TACACS). Dans un réseau d'entreprise moderne, c'est sans conséquence pratique, mais on peut restreindre ce comportement avec <code>no ip forward-protocol udp</code> suivi du numéro de port. Sur un commutateur de niveau 3, la même commande se place sur les interfaces VLAN (SVI). Sous Linux, Kea et le paquet <code>isc-dhcp-relay</code> savent aussi jouer le rôle de relais, mais c'est rare en entreprise : le relais est presque toujours la passerelle du VLAN.</p></div>
<h3>Les filtrages à prévoir</h3>
<p>Le relais crée un flux unicast entre la passerelle et le serveur, en UDP 67 dans les deux sens. Une ACL ou un pare-feu entre les deux doit le permettre, de même qu'une ACL appliquée en entrée sur l'interface du VLAN client doit laisser passer la diffusion initiale du client : c'est le cas traité pour le Wi-Fi invités en m08-c05. À l'agence, le trafic relayé traverse la liaison inter-sites : si elle tombe, les postes de Grenoble ne renouvellent plus leur bail, mais conservent leur adresse jusqu'à l'expiration de leur bail : entre quatre et huit jours pour un poste allumé chaque jour, qui renouvelle son bail à T1, parfois moins pour un poste resté éteint plusieurs jours. C'est la marge que donne un bail long.</p>

<h2>6. DHCP sous Linux : ISC Kea</h2>
<h3>La fin d'isc-dhcp-server</h3>
<p>Pendant vingt ans, le serveur DHCP de référence sous Linux a été <strong>ISC DHCP</strong> (démon <code>dhcpd</code>, paquet Debian <code>isc-dhcp-server</code>, fichier <code>/etc/dhcp/dhcpd.conf</code>). L'ISC, son éditeur, a annoncé la fin de sa maintenance fin 2022 et oriente ses utilisateurs vers son successeur, <strong>Kea</strong>. À la date de rédaction (fin 2026), la situation dans Debian est la suivante, à vérifier au moment de vos propres déploiements :</p>
<ul>
  <li><code>isc-dhcp-server</code> est encore fourni par Debian 13 (version 4.4.3), mais le paquet ne figure plus dans la version de test qui préparera Debian 14 : il est appelé à disparaître ;</li>
  <li>Kea est fourni par Debian 13 en version 2.6 (paquet <code>kea-dhcp4-server</code>), et en version 3.0 par les rétroportages (<em>backports</em>).</li>
</ul>
<p>Vous rencontrerez donc encore des <code>dhcpd.conf</code> en production, dont la lecture reste simple :</p>
<pre><code class="lang-text"># /etc/dhcp/dhcpd.conf (ISC DHCP, syntaxe historique)
subnet 10.10.20.0 netmask 255.255.255.0 {
    range 10.10.20.100 10.10.20.200;
    option routers 10.10.20.254;
    option domain-name-servers 10.10.10.10, 10.10.10.11;
    option domain-name "ad.durand-transports.example";
    default-lease-time 691200;
}</code></pre>
<p>Toute nouvelle installation se fait en revanche avec Kea.</p>
<h3>Installer et configurer Kea</h3>
<pre><code class="lang-bash">sudo apt install kea-dhcp4-server
systemctl status kea-dhcp4-server</code></pre>
<p>La configuration est un fichier JSON, <code>/etc/kea/kea-dhcp4.conf</code> ; Kea y accepte des commentaires, ce qui n'est pas permis en JSON strict. Voici l'équivalent de l'étendue SIE-UTILISATEURS, pour un serveur Kea de laboratoire placé dans le VLAN SERVEURS et joint par relais :</p>
<pre><code class="lang-text">{
  "Dhcp4": {
    "interfaces-config": { "interfaces": [ "ens18" ] },
    "lease-database": { "type": "memfile", "persist": true, "name": "/var/lib/kea/kea-leases4.csv" },
    "valid-lifetime": 691200,
    "option-data": [
      { "name": "domain-name-servers", "data": "10.10.10.10, 10.10.10.11" },
      { "name": "domain-name", "data": "ad.durand-transports.example" }
    ],
    "subnet4": [
      {
        "id": 20,
        "subnet": "10.10.20.0/24",
        "pools": [ { "pool": "10.10.20.100 - 10.10.20.200" } ],
        "option-data": [ { "name": "routers", "data": "10.10.20.254" } ],
        "reservations": [
          { "hw-address": "00:1b:a9:3c:52:e7", "ip-address": "10.10.20.101", "hostname": "imp-sie-expl01" }
        ]
      }
    ],
    "loggers": [ { "name": "kea-dhcp4", "output-options": [ { "output": "stdout" } ], "severity": "INFO" } ]
  }
}</code></pre>
<p>On y retrouve exactement les notions de la section 1 : options globales (DNS, suffixe), étendue (<code>subnet4</code>) avec sa plage (<code>pools</code>), ses options propres (passerelle) et ses réservations, durée de bail en secondes (691 200 secondes valent 8 jours). Deux points méritent l'attention. Chaque étendue doit porter un <strong>identifiant numérique unique</strong> (<code>"id"</code>) : il est obligatoire depuis Kea 2.6, et les exemples plus anciens qui l'omettent font échouer le démarrage. Ensuite, dans Kea, une réservation peut se trouver hors de la plage dynamique, ce qui permet de réserver les adresses basses aux imprimantes. Les journaux, envoyés sur la sortie standard, sont collectés par systemd.</p>
<pre><code class="lang-bash">sudo kea-dhcp4 -t /etc/kea/kea-dhcp4.conf      # validation de la syntaxe, sans démarrer
sudo systemctl restart kea-dhcp4-server
journalctl -u kea-dhcp4-server -f              # journal en continu
sudo tail -n 20 /var/lib/kea/kea-leases4.csv   # derniers baux enregistrés</code></pre>
<div class="callout tip"><strong>Astuce de pro</strong><p>Kea ne fournit pas d'équivalent intégré au basculement Windows en deux clics : la haute disponibilité passe par une bibliothèque de crochets (<em>hook</em>) chargée dans la configuration, qui fait dialoguer deux serveurs Kea. C'est une configuration plus avancée, à préparer avec la documentation officielle de la version installée. Dans un domaine Active Directory, le serveur DHCP Windows reste le choix naturel ; Kea s'impose sur un réseau sans Windows Server ou chez un opérateur.</p></div>

<h2>7. Méthode de diagnostic côté serveur</h2>
<p>Quand des postes n'obtiennent pas d'adresse (m09-c04 pour le diagnostic côté poste), remontez la chaîne :</p>
<ol>
  <li><strong>Tous les VLAN ou un seul ?</strong> Si tous les VLAN échouent, regardez le serveur (service arrêté, serveur non autorisé, partenaire de basculement en erreur). Si un seul VLAN échoue, regardez son relais et son étendue.</li>
  <li><strong>Le relais</strong> : <code>show ip interface</code> sur la passerelle du VLAN. Adresses de relais présentes et correctes ?</li>
  <li><strong>L'étendue</strong> : existe-t-elle, est-elle active, lui reste-t-il des adresses (<code>Get-DhcpServerv4ScopeStatistics</code>) ?</li>
  <li><strong>Le journal</strong> : le serveur voit-il les demandes ? Un code 14 (étendue épuisée) ou des conflits (code 13) orientent immédiatement.</li>
  <li><strong>Le filtrage</strong> : une ACL ou un pare-feu entre le relais et le serveur bloque-t-il l'UDP 67 ?</li>
</ol>
<div class="callout cas"><strong>Cas réel</strong><p>Le routeur de l'agence de Grenoble de Transports Durand est remplacé un vendredi après-midi par un modèle plus récent ; le prestataire reprend la configuration en la saisissant à partir d'une documentation datée. Le lundi, les postes de l'agence fonctionnent normalement : leur bail de 8 jours court toujours. Le mercredi, les premiers postes perdent leur adresse et passent en 169.254.x.x, puis tous les autres dans la journée. Côté serveur, aucune demande de l'agence n'apparaît dans le journal : le relais n'arrive pas. <code>show running-config interface GigabitEthernet0/0</code> sur RT-GRE-01 confirme l'absence de toute ligne <code>ip helper-address</code>, oubliée dans la documentation. Le décalage de plusieurs jours entre la cause et l'effet, dû à la durée du bail, avait égaré les premières recherches vers une mise à jour Windows déployée le mardi. La configuration de référence des routeurs est désormais sauvegardée automatiquement.</p></div>

<h2>Conclusion</h2>
<p>Un service DHCP d'entreprise se conçoit avant de s'installer : une étendue par réseau relayé, une plage qui laisse la place aux adresses fixes, des réservations pour les appareils qui doivent garder leur adresse et des baux adaptés à la population. Sous Windows Server, le serveur doit être autorisé dans Active Directory, ses options se règlent au niveau du serveur, de l'étendue ou de la réservation, et le basculement entre deux serveurs assure la continuité à condition que chaque relais désigne les deux partenaires. Sous Linux, Kea a remplacé ISC DHCP. Le relais, enfin, est ce qui permet à un seul service de desservir tous les VLAN et l'agence : la passerelle transmet en unicast, et le giaddr désigne l'étendue. Le dernier chapitre du module (m09-c06) aborde trois autres services d'infrastructure : le temps, le partage de fichiers et l'impression.</p>
`,
  resume: [
    "Une étendue par réseau relayé ; la plage laisse hors DHCP les adresses réservées aux équipements en adresse fixe.",
    "Exclusion : adresse retirée de la plage ; réservation : adresse toujours attribuée au même client, identifié par son adresse MAC.",
    "Préférer une réservation à une adresse fixe pour les imprimantes et les bornes : documentation centralisée et options à jour.",
    "Sous Windows, le serveur DHCP doit être autorisé dans Active Directory (Add-DhcpServerInDC), sinon il ne distribue rien.",
    "Les options se règlent au niveau serveur, étendue ou réservation ; le niveau le plus précis l'emporte.",
    "Get-DhcpServerv4ScopeStatistics et Get-DhcpServerv4Lease suivent l'occupation et les baux ; les journaux DhcpSrvLog donnent l'historique.",
    "Le basculement DHCP (équilibrage de charge ou serveur de secours) réplique les baux ; la configuration se réplique à la demande.",
    "ISC DHCP n'est plus maintenu depuis fin 2022 ; Kea (kea-dhcp4-server, configuration JSON, id d'étendue obligatoire depuis 2.6) le remplace.",
    "Le relais DHCP transmet en unicast les diffusions du VLAN client et inscrit son adresse dans giaddr, qui détermine l'étendue choisie.",
    "Sur Cisco IOS, ip helper-address se place sur chaque passerelle de VLAN client et doit désigner les deux partenaires du basculement."
  ],
  glossaire: [
    { terme: "Exclusion", definition: "Adresse ou plage retirée de la plage d'une étendue, que le serveur ne distribue jamais." },
    { terme: "Réservation", definition: "Association permanente entre une adresse de l'étendue et l'identifiant d'un client (adresse MAC)." },
    { terme: "Autorisation DHCP", definition: "Inscription d'un serveur DHCP Windows dans Active Directory, sans laquelle un serveur membre du domaine refuse de distribuer des adresses." },
    { terme: "Basculement DHCP", definition: "Partage d'une étendue entre deux serveurs DHCP Windows qui se répliquent leurs baux (DHCP failover)." },
    { terme: "MCLT", definition: "Maximum Client Lead Time : durée maximale dont un serveur peut prolonger un bail au-delà de ce que connaît son partenaire de basculement." },
    { terme: "Agent relais DHCP", definition: "Fonction, généralement portée par la passerelle d'un VLAN, qui transmet en unicast les messages DHCP diffusés vers un serveur d'un autre réseau." },
    { terme: "giaddr", definition: "Champ du message DHCP dans lequel le relais inscrit l'adresse de l'interface qui a reçu la demande ; il détermine l'étendue choisie." },
    { terme: "Option 82", definition: "Informations ajoutées par l'agent relais : identifiant du commutateur et du port d'origine de la demande." },
    { terme: "ip helper-address", definition: "Commande Cisco IOS qui active le relais DHCP sur une interface vers l'adresse de serveur indiquée." },
    { terme: "Kea", definition: "Serveur DHCP de l'ISC, successeur d'ISC DHCP, configuré par un fichier JSON." },
    { terme: "ISC DHCP", definition: "Ancien serveur DHCP de référence sous Linux (dhcpd), dont la maintenance par l'ISC a pris fin en 2022." },
    { terme: "Statistiques d'étendue", definition: "Nombre d'adresses libres et utilisées et pourcentage d'occupation d'une étendue." }
  ],
  videos: [
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels français sur le rôle DHCP de Windows Server : étendues, réservations et basculement." },
    { type: "recherche", titre: "Windows Server 2025 DHCP installation étendue réservation tutoriel", detail: "Installation et autorisation du serveur, création d'une étendue et d'une réservation." },
    { type: "recherche", titre: "DHCP failover Windows Server équilibrage de charge", detail: "Mise en place du basculement entre deux serveurs et réplication de la configuration." },
    { type: "recherche", titre: "ip helper-address relais DHCP Cisco Packet Tracer", detail: "Configuration d'un relais DHCP entre VLAN dans Packet Tracer, observation des échanges." },
    { type: "recherche", titre: "Kea DHCP Debian installation configuration", detail: "Mise en œuvre de Kea, successeur d'ISC DHCP, sur un serveur Linux." }
  ]
});

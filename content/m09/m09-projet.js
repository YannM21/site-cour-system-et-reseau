COURSE.registerProjet({
  module: "m09",
  titre: "Services d'infrastructure de l'agence de Grenoble",
  duree: "6 h",
  contexte: `
<p>Transports Durand, PME de transport et de logistique de 50 salariés, dispose d'un siège à Lyon (40 personnes) et d'une agence à Grenoble (10 personnes). L'agence vient d'être recâblée : un nouveau routeur <strong>RT-GRE-01</strong> relie son réseau <code>10.20.0.0/16</code> au siège par la liaison inter-sites <code>10.255.0.0/30</code> (siège <code>.1</code>, agence <code>.2</code>). Les dix postes <code>PC-GRE-001</code> à <code>PC-GRE-010</code> sont dans le VLAN 20 de l'agence, <code>10.20.20.0/24</code>, passerelle <code>10.20.20.254</code>.</p>
<p>Aucun serveur n'est installé à l'agence : tous les services sont rendus par le siège. Les contrôleurs de domaine <strong>SRV-DC01</strong> (10.10.10.10, émulateur PDC) et <strong>SRV-DC02</strong> (10.10.10.11) assurent le DNS de la zone <code>ad.durand-transports.example</code> et le DHCP en basculement ; <strong>SRV-FIC01</strong> (10.10.10.20) héberge les partages et l'impression. Le responsable informatique vous écrit :</p>
<blockquote><p>« Depuis le changement de routeur, l'agence fonctionne "à peu près". Je veux que vous remettiez à plat ses services d'infrastructure : adresses distribuées automatiquement, noms résolus dans les deux sens, heure exacte partout, et un partage pour l'équipe Exploitation de Sandrine Bernard. Je veux aussi savoir ce qui se passe si la liaison avec Lyon tombe, et un document que le support pourra suivre. »</p></blockquote>
<h3>Ce que l'on sait de l'agence</h3>
<ul>
  <li>Une imprimante multifonction, <strong>IMP-GRE-01</strong>, adresse MAC <code>00-1B-A9-7E-41-0C</code>, doit garder une adresse stable : <code>10.20.20.101</code>.</li>
  <li>Une badgeuse de contrôle d'accès a été configurée par son installateur en adresse fixe <code>10.20.20.120</code> ; on ne peut pas la modifier avant l'an prochain.</li>
  <li>Le groupe <strong>Exploitation</strong> du domaine contient <code>s.bernard</code> et ses collègues de Grenoble ; les commerciaux (dont <code>l.petit</code>, de passage à l'agence) ne doivent pas accéder à leurs documents.</li>
  <li>Le routeur RT-GRE-01 doit horodater correctement ses journaux, avec l'heure de Paris.</li>
</ul>
<h3>Réalisation au laboratoire</h3>
<p>Le projet se réalise en deux parties. Les <strong>services Windows et Linux</strong> se montent sur les VM des TP du module : SRV-DC01 (Windows Server 2025 en évaluation, non promu, zones DNS stockées dans des fichiers, comptes et groupes locaux à la place des comptes du domaine) et SRV-LNX01 (Debian 13). La partie <strong>réseau multisite et relais</strong> se réalise dans Cisco Packet Tracer, où un serveur Packet Tracer joue le rôle de SRV-DC01 : les VM ne sont pas joignables depuis Packet Tracer. Le corrigé donne les commandes de production ; adaptez les noms de comptes et de groupes au laboratoire comme dans les TP.</p>
<pre class="schema">
  SIÈGE (Lyon)                                                     AGENCE (Grenoble)
  VLAN 10 SERVEURS 10.10.10.0/24
   SRV-DC01 10.10.10.10  DNS, DHCP, NTP (PDC)
   SRV-DC02 10.10.10.11  DNS, DHCP (basculement)
   SRV-FIC01 10.10.10.20 fichiers, impression
        |
   RT-SIE-01  G0/1 10.255.0.1 ------ liaison 10.255.0.0/30 ------ 10.255.0.2 G0/1  RT-GRE-01
                                                                              G0/0  10.20.20.254
                                                                                |  relais DHCP
                                                                  VLAN 20 agence 10.20.20.0/24
                                                                   PC-GRE-001 à 010 (DHCP)
                                                                   IMP-GRE-01 10.20.20.101 (réservation)
                                                                   badgeuse   10.20.20.120 (fixe)
</pre>`,
  cahierDesCharges: [
    "Rédiger le plan d'adressage et de services de l'agence : adresses fixes, plage DHCP, exclusions, réservations, options, durée de bail, serveurs DNS et NTP utilisés.",
    "Créer la zone de recherche inverse 20.20.10.in-addr.arpa en mises à jour dynamiques sécurisées, et les enregistrements A et PTR de RT-GRE-01 et d'IMP-GRE-01, plus l'alias imprimante-grenoble.",
    "Créer l'étendue GRE-UTILISATEURS (10.20.20.100 à 10.20.20.200, bail de 8 jours, passerelle 10.20.20.254), exclure l'adresse de la badgeuse, réserver 10.20.20.101 pour IMP-GRE-01 et répliquer la configuration vers le partenaire de basculement.",
    "Configurer sur RT-GRE-01 le relais DHCP vers les deux serveurs, le routage vers le siège, et vérifier dans Packet Tracer qu'un poste de l'agence obtient son adresse par le relais.",
    "Synchroniser l'heure : SRV-DC01 sur le pool NTP français, RT-GRE-01 sur les deux contrôleurs de domaine avec le fuseau de Paris, et vérifier la source des postes de l'agence.",
    "Publier sur SRV-FIC01 le partage Exploitation avec des autorisations de partage larges, des droits NTFS limités au groupe Exploitation et l'énumération basée sur l'accès, puis le connecter sur un poste de l'agence.",
    "Tester chaque service en interrogeant directement chaque serveur, et documenter les résultats.",
    "Analyser les conséquences d'une coupure de la liaison inter-sites pour chaque service et proposer des améliorations.",
    "N'utiliser aucun mot de passe réel dans les livrables, n'ajouter aucun résolveur public dans la configuration des postes et ne réactiver aucun protocole obsolète (SMB 1, accès invité)."
  ],
  livrables: [
    "Le plan d'adressage et de services de l'agence (tableau)",
    "Les scripts PowerShell commentés de la partie DNS, DHCP et partage, et les commandes w32tm",
    "La configuration complète de RT-GRE-01 (relais, routage, NTP, fuseau horaire) et le fichier Packet Tracer de la maquette",
    "Le dossier de recette : chaque test, la commande utilisée, le résultat obtenu (captures d'écran ou sorties)",
    "L'analyse de la coupure de la liaison inter-sites, service par service, avec vos recommandations",
    "Une fiche d'exploitation d'une page pour le support : « un poste de Grenoble n'a pas d'adresse, pas de nom, pas l'heure ou pas son partage »"
  ],
  etapes: [
    { titre: "Établir le plan d'adressage et de services", html: `
<p>Avant toute commande, construisez le tableau de l'agence : pour chaque équipement ou groupe d'équipements, son adresse ou sa plage, son mode d'adressage (fixe, réservation, dynamique) et sa justification. Indiquez aussi les options DHCP de l'étendue (numéro, valeur, niveau serveur ou étendue), la durée du bail, les serveurs DNS et la source de temps de chaque type de machine.</p>
<p>Répondez ensuite : combien d'adresses l'étendue peut-elle distribuer dynamiquement ? Pourquoi la badgeuse fait-elle l'objet d'une exclusion et l'imprimante d'une réservation ? Pourquoi les postes de l'agence ne doivent-ils avoir comme serveurs DNS que 10.10.10.10 et 10.10.10.11, alors qu'ils sont à 100 kilomètres de ces serveurs ?</p>
<p><strong>Point de contrôle</strong> : aucune adresse fixe de votre tableau ne tombe dans la plage distribuée sans exclusion ni réservation.</p>` },
    { titre: "DNS : zone inverse et enregistrements", html: `
<p>Sur SRV-DC01, créez la zone inverse de l'agence et les enregistrements demandés (au laboratoire : zone stockée dans un fichier, comme au TP de m09-c03). Vérifiez ensuite la résolution directe et inverse en interrogeant <strong>chacun</strong> des deux serveurs DNS, sans passer par le cache ni le fichier hosts du poste. Expliquez pourquoi l'ordre « zone inverse, puis enregistrements » est imposé.</p>
<p><strong>Point de contrôle</strong> : <code>Resolve-DnsName 10.20.20.101 -Server 10.10.10.11 -DnsOnly</code> renvoie <code>imp-gre-01.ad.durand-transports.example</code>.</p>` },
    { titre: "DHCP : étendue, exclusion, réservation", html: `
<p>Créez l'étendue GRE-UTILISATEURS, sa passerelle, l'exclusion et la réservation. Les options de niveau serveur (DNS et suffixe) existent déjà au siège : vérifiez qu'elles s'appliqueront à l'agence. Ajoutez l'étendue à la relation de basculement « SIE-DC01-DC02 » si elle n'en fait pas partie, puis répliquez la configuration. Au laboratoire, sans partenaire, réalisez tout le reste sur SRV-DC01 et décrivez la commande de réplication dans votre dossier.</p>
<p><strong>Point de contrôle</strong> : <code>Get-DhcpServerv4ScopeStatistics</code> indique pour 10.20.20.0 un nombre d'adresses libres cohérent avec votre calcul de l'étape 1.</p>` },
    { titre: "Relais et routage dans Packet Tracer", html: `
<p>Construisez la maquette : RT-SIE-01 (2911) avec les sous-interfaces <code>G0/0.10</code> (10.10.10.254) et <code>G0/0.20</code> (10.10.20.254) vers un commutateur 2960, un serveur Packet Tracer SRV-DC01 (10.10.10.10) dans le VLAN 10, un PC du siège dans le VLAN 20 ; RT-GRE-01 (2911) relié à RT-SIE-01 par la liaison <code>10.255.0.0/30</code> sur <code>G0/1</code>, avec son réseau local sur <code>G0/0</code> et deux PC de l'agence. Sur le serveur, activez les services DHCP (un pool pour 10.10.20.0 et un pour 10.20.20.0), DNS (enregistrements de SRV-DC01 et d'IMP-GRE-01) et NTP.</p>
<p>Configurez le routage statique (m08-c02) et les relais, puis vérifiez en mode Simulation qu'un PC de l'agence obtient une adresse de son réseau, et relevez le champ <code>GIADDR</code> du message relayé. Supprimez ensuite le relais de RT-GRE-01, faites redemander une adresse : qu'observez-vous ? Rétablissez-le.</p>
<p><strong>Point de contrôle</strong> : depuis un PC de l'agence, <code>ping 10.10.10.10</code> fonctionne et <code>ipconfig /all</code> affiche une adresse en 10.20.20.0/24, la passerelle 10.20.20.254 et le serveur DNS 10.10.10.10.</p>` },
    { titre: "Heure : PDC, routeur et postes", html: `
<p>Configurez SRV-DC01 en source de temps fiable synchronisée sur le pool NTP français, puis RT-GRE-01 sur les deux contrôleurs de domaine avec le fuseau horaire de Paris et l'heure d'été. Dans Packet Tracer, faites de même avec le service NTP du serveur et vérifiez <code>show ntp associations</code>. Décrivez ce qu'il faut configurer, ou ne pas configurer, sur les postes de l'agence, et comment vérifier leur source. Indiquez enfin quelle règle de pare-feu concerne l'UDP 123 sortant.</p>
<p><strong>Point de contrôle</strong> : <code>w32tm /query /source</code> sur SRV-DC01 n'affiche ni « Local CMOS Clock » ni le fournisseur de l'hyperviseur.</p>` },
    { titre: "Partage Exploitation", html: `
<p>Sur SRV-FIC01 (au laboratoire, SRV-DC01 avec des comptes et un groupe locaux), créez le dossier <code>D:&#92;Partages&#92;Exploitation</code>, réglez les droits NTFS, publiez le partage avec l'énumération basée sur l'accès, puis connectez-le sur un poste en lettre <code>P:</code>. Vérifiez qu'un membre du groupe Exploitation peut écrire et qu'un commercial n'accède à rien, puis relevez le dialecte SMB négocié.</p>
<p><strong>Point de contrôle</strong> : votre dossier explique, pour <code>s.bernard</code> et <code>l.petit</code>, le droit effectif obtenu à partir des deux contrôles.</p>` },
    { titre: "Recette, coupure de la liaison et fiche d'exploitation", html: `
<p>Rassemblez dans le dossier de recette un test par exigence du cahier des charges. Dans Packet Tracer, coupez ensuite la liaison inter-sites (<code>shutdown</code> sur <code>G0/1</code> de RT-GRE-01) et observez, puis analysez service par service ce que deviennent l'adressage, la résolution des noms, l'ouverture de session, l'heure, le partage et l'impression pour les postes de l'agence. Proposez des améliorations et rédigez la fiche d'exploitation d'une page pour le support.</p>
<p><strong>Point de contrôle final</strong> : un technicien du support qui n'a pas suivi le projet doit pouvoir, avec votre seule fiche, situer en cinq minutes une panne d'un poste de Grenoble entre le poste, le relais, la liaison et les serveurs.</p>` }
  ],
  corrige: `
<h3>1. Plan d'adressage et de services</h3>
<table>
  <thead><tr><th>Équipement</th><th>Adresse</th><th>Mode</th><th>Justification</th></tr></thead>
  <tbody>
    <tr><td>RT-GRE-01, G0/0</td><td>10.20.20.254/24</td><td>Fixe</td><td>Passerelle du VLAN, convention du siège (.254) ; porte le relais DHCP</td></tr>
    <tr><td>RT-GRE-01, G0/1</td><td>10.255.0.2/30</td><td>Fixe</td><td>Liaison inter-sites</td></tr>
    <tr><td>PC-GRE-001 à 010</td><td>10.20.20.100 à 10.20.20.200</td><td>Dynamique</td><td>Postes et portables, adresses sans besoin de stabilité</td></tr>
    <tr><td>IMP-GRE-01</td><td>10.20.20.101</td><td>Réservation</td><td>Adresse stable, documentée sur le serveur, options reçues automatiquement</td></tr>
    <tr><td>Badgeuse</td><td>10.20.20.120</td><td>Fixe, exclue de la plage</td><td>Configurée en dur, non modifiable avant l'an prochain ; à passer en réservation ensuite</td></tr>
  </tbody>
</table>
<table>
  <thead><tr><th>Option</th><th>Valeur</th><th>Niveau</th></tr></thead>
  <tbody>
    <tr><td>1 Masque</td><td>255.255.255.0</td><td>Étendue (défini à la création)</td></tr>
    <tr><td>3 Routeur</td><td>10.20.20.254</td><td>Étendue</td></tr>
    <tr><td>6 Serveurs DNS</td><td>10.10.10.10, 10.10.10.11</td><td>Serveur (existant)</td></tr>
    <tr><td>15 Suffixe DNS</td><td>ad.durand-transports.example</td><td>Serveur (existant)</td></tr>
    <tr><td>51 Durée du bail</td><td>691 200 s (8 jours)</td><td>Étendue</td></tr>
  </tbody>
</table>
<p>Calcul : la plage compte 101 adresses ; l'exclusion de 10.20.20.120 en retire une ; la réservation de 10.20.20.101 en affecte une à l'imprimante : <strong>99 adresses</strong> restent disponibles pour les postes et portables, très au-delà du besoin de dix postes. Les postes de l'agence n'utilisent que les contrôleurs de domaine comme serveurs DNS : un résolveur public ne connaît pas la zone <code>ad.durand-transports.example</code>, et Windows qui basculerait vers lui ferait échouer au hasard l'ouverture de session, les stratégies de groupe et les partages. La distance ne change rien : l'accès à Internet passe par les redirecteurs des contrôleurs de domaine. Source de temps : les postes suivent la hiérarchie du domaine, RT-GRE-01 suit les deux contrôleurs de domaine, SRV-DC01 suit le pool NTP.</p>

<h3>2. DNS</h3>
<pre><code class="lang-powershell">$zone = "ad.durand-transports.example"

# Zone inverse de l'agence : intégrée à AD, étendue Domaine, mises à jour sécurisées uniquement
# (au laboratoire : Add-DnsServerPrimaryZone -NetworkId "10.20.20.0/24" -ZoneFile "20.20.10.in-addr.arpa.dns")
Add-DnsServerPrimaryZone -NetworkId "10.20.20.0/24" -ReplicationScope "Domain" -DynamicUpdate "Secure"

# Enregistrements statiques des équipements qui ne s'enregistrent pas eux-mêmes
Add-DnsServerResourceRecordA -ZoneName $zone -Name "rt-gre-01" -IPv4Address "10.20.20.254" -CreatePtr
Add-DnsServerResourceRecordA -ZoneName $zone -Name "imp-gre-01" -IPv4Address "10.20.20.101" -CreatePtr
Add-DnsServerResourceRecordCName -ZoneName $zone -Name "imprimante-grenoble" -HostNameAlias "imp-gre-01.ad.durand-transports.example"

# Vérification sur CHAQUE serveur, sans cache ni fichier hosts
foreach ($serveur in "10.10.10.10", "10.10.10.11") {
    Resolve-DnsName imprimante-grenoble.ad.durand-transports.example -Server $serveur -DnsOnly
    Resolve-DnsName 10.20.20.101 -Server $serveur -DnsOnly
    Resolve-DnsName 10.20.20.254 -Server $serveur -DnsOnly
}</code></pre>
<p>L'ordre est imposé parce que <code>-CreatePtr</code> ne crée le PTR que si la zone inverse existe déjà. Les postes de l'agence, eux, enregistrent leurs noms A et PTR par les mises à jour dynamiques sécurisées : rien à saisir à la main. Les enregistrements manuels sont statiques et ne seront jamais supprimés par le nettoyage. Si SRV-DC02 répond différemment de SRV-DC01 après quelques minutes, la réplication Active Directory est en cause (m10-c07).</p>

<h3>3. DHCP</h3>
<pre><code class="lang-powershell"># Étendue de l'agence, bail de 8 jours
Add-DhcpServerv4Scope -Name "GRE-UTILISATEURS" -StartRange 10.20.20.100 -EndRange 10.20.20.200 -SubnetMask 255.255.255.0 -LeaseDuration 8.00:00:00 -State Active
Set-DhcpServerv4OptionValue -ScopeId 10.20.20.0 -Router 10.20.20.254

# Badgeuse en adresse fixe : exclusion ; imprimante : réservation
Add-DhcpServerv4ExclusionRange -ScopeId 10.20.20.0 -StartRange 10.20.20.120 -EndRange 10.20.20.120
Add-DhcpServerv4Reservation -ScopeId 10.20.20.0 -IPAddress 10.20.20.101 -ClientId "00-1B-A9-7E-41-0C" -Name "IMP-GRE-01" -Description "Imprimante multifonction, agence de Grenoble"

# Contrôles : options héritées du niveau serveur et occupation
Get-DhcpServerv4OptionValue
Get-DhcpServerv4OptionValue -ScopeId 10.20.20.0
Get-DhcpServerv4ScopeStatistics | Select-Object ScopeId, Free, InUse, PercentageInUse

# Basculement : l'étendue doit être partagée avec SRV-DC02, puis la configuration répliquée
Get-DhcpServerv4Failover
Invoke-DhcpServerv4FailoverReplication -Name "SIE-DC01-DC02" -Force</code></pre>
<p>Les options 6 et 15, définies au niveau serveur, s'appliquent à l'étendue sans rien ajouter ; l'option 3, propre au réseau, se règle au niveau de l'étendue. Si <code>Get-DhcpServerv4Failover</code> montre que la relation ne couvre pas 10.20.20.0, on y ajoute l'étendue avant la réplication (dans la console : clic droit sur l'étendue, « Configurer un basculement » ou « Répliquer l'étendue »). La réplication est indispensable : la réservation et l'exclusion n'existeraient sinon que sur SRV-DC01, et l'imprimante pourrait recevoir une autre adresse quand SRV-DC02 répond. Juste après la création de l'étendue, avant toute demande de l'agence, <code>Get-DhcpServerv4ScopeStatistics</code> indique 99 adresses libres pour 10.20.20.0 (la réservation non encore utilisée peut être comptée comme libre ou réservée selon l'affichage : l'essentiel est que l'exclusion soit déduite).</p>

<h3>4. Relais et routage (Packet Tracer et production)</h3>
<pre><code class="lang-cisco">! RT-GRE-01
hostname RT-GRE-01
interface GigabitEthernet0/0
 description LAN agence VLAN 20
 ip address 10.20.20.254 255.255.255.0
 ip helper-address 10.10.10.10
 ip helper-address 10.10.10.11
 no shutdown
interface GigabitEthernet0/1
 description Liaison inter-sites vers RT-SIE-01
 ip address 10.255.0.2 255.255.255.252
 no shutdown
exit
ip route 10.10.0.0 255.255.0.0 10.255.0.1
end
copy running-config startup-config</code></pre>
<pre><code class="lang-cisco">! RT-SIE-01 (ajouts pour la maquette)
interface GigabitEthernet0/1
 description Liaison inter-sites vers RT-GRE-01
 ip address 10.255.0.1 255.255.255.252
 no shutdown
exit
ip route 10.20.0.0 255.255.0.0 10.255.0.2</code></pre>
<p>Dans Packet Tracer, le serveur n'existe qu'en un exemplaire : la ligne <code>ip helper-address 10.10.10.11</code> reste dans la configuration pour la fidélité à la production, où elle garantit que les demandes atteignent SRV-DC02 si SRV-DC01 tombe. Lecture de l'échange : le PC diffuse son Discover (0.0.0.0 vers 255.255.255.255) ; RT-GRE-01 inscrit <code>GIADDR = 10.20.20.254</code> et l'envoie en unicast, port UDP 67, vers 10.10.10.10 à travers la liaison ; le serveur choisit le pool qui contient 10.20.20.254 ; l'offre revient au relais, qui la remet au PC. Sans relais, le Discover ne franchit pas RT-GRE-01 : le PC finit en adresse APIPA (169.254.x.x), sans que les PC du siège soient touchés. Vérifications sur le routeur : <code>show ip interface GigabitEthernet0/0</code> (lignes « Helper addresses »), <code>show ip route</code> (route vers 10.10.0.0/16). Si une ACL est ajoutée un jour sur la liaison, elle devra laisser passer l'UDP 67 entre 10.20.20.254 et les deux serveurs.</p>

<h3>5. Heure</h3>
<pre><code class="lang-cmd">REM Sur SRV-DC01 (émulateur PDC), console administrateur
w32tm /config /manualpeerlist:"0.fr.pool.ntp.org,0x8 1.fr.pool.ntp.org,0x8 2.fr.pool.ntp.org,0x8" /syncfromflags:manual /reliable:yes /update
net stop w32time
net start w32time
w32tm /resync
w32tm /query /source
w32tm /query /status

REM Sur un poste de l'agence : aucune configuration, seulement la vérification
w32tm /query /source
w32tm /stripchart /computer:srv-dc01.ad.durand-transports.example /samples:5 /dataonly</code></pre>
<pre><code class="lang-cisco">RT-GRE-01(config)# clock timezone CET 1 0
RT-GRE-01(config)# clock summer-time CEST recurring last Sun Mar 2:00 last Sun Oct 3:00
RT-GRE-01(config)# ntp server 10.10.10.10
RT-GRE-01(config)# ntp server 10.10.10.11
RT-GRE-01(config)# end
RT-GRE-01# show ntp status
RT-GRE-01# show ntp associations</code></pre>
<p>Les postes de l'agence suivent la hiérarchie du domaine : <code>w32tm /query /source</code> doit y afficher un contrôleur de domaine. « Local CMOS Clock » ou « Free-running System Clock » signaleraient un poste qui ne se synchronise sur rien, à corriger avant que l'écart ne dépasse les cinq minutes de Kerberos. Sur SRV-DC01, une source « VM IC Time Synchronization Provider » signalerait le piège de l'hyperviseur. Le pare-feu du siège n'autorise l'UDP 123 sortant que depuis SRV-DC01 ; à l'intérieur, l'UDP 123 doit passer de l'agence vers les deux contrôleurs de domaine. Pour un éventuel serveur Linux à l'agence, la ligne <code>NTP=10.10.10.10 10.10.10.11</code> de <code>/etc/systemd/timesyncd.conf</code> suffirait, vérifiée par <code>timedatectl timesync-status</code>.</p>

<h3>6. Partage Exploitation</h3>
<pre><code class="lang-powershell"># Sur SRV-FIC01
New-Item -Path "D:&#92;Partages&#92;Exploitation" -ItemType Directory
icacls "D:&#92;Partages&#92;Exploitation" /inheritance:r /grant "DURAND&#92;Admins du domaine:(OI)(CI)F" "*S-1-5-18:(OI)(CI)F" "DURAND&#92;Exploitation:(OI)(CI)M"
New-SmbShare -Name "Exploitation" -Path "D:&#92;Partages&#92;Exploitation" -ChangeAccess "DURAND&#92;Utilisateurs du domaine" -FullAccess "DURAND&#92;Admins du domaine" -FolderEnumerationMode AccessBased
Get-SmbShare -Name "Exploitation" | Get-SmbShareAccess
Get-SmbServerConfiguration | Select-Object EnableSMB1Protocol, RequireSecuritySignature, EncryptData</code></pre>
<pre><code class="lang-cmd">REM Sur PC-GRE-004, session de s.bernard
net use P: &#92;&#92;srv-fic01.ad.durand-transports.example&#92;Exploitation /persistent:yes
net use</code></pre>
<pre><code class="lang-powershell"># Contrôles côté poste
Test-NetConnection -ComputerName srv-fic01 -Port 445
Get-SmbConnection | Select-Object ServerName, ShareName, UserName, Dialect</code></pre>
<ul>
  <li><code>s.bernard</code> : partage Modifier, NTFS Modification (membre d'Exploitation) : <strong>Modification</strong>.</li>
  <li><code>l.petit</code> : partage Modifier, aucun droit NTFS : <strong>aucun accès</strong> ; grâce à l'énumération basée sur l'accès, il ne voit même pas les dossiers du partage.</li>
</ul>
<p>Le dialecte attendu est 3.1.1 et SMB 1 doit être désactivé. En production, la connexion du lecteur se déploiera par stratégie de groupe (m10-c05) plutôt que poste par poste. Au laboratoire, le groupe local <code>Exploitation</code> et les comptes locaux remplacent les objets du domaine, comme au TP de m09-c06.</p>

<h3>7. Recette</h3>
<table>
  <thead><tr><th>Exigence</th><th>Test</th><th>Résultat attendu</th></tr></thead>
  <tbody>
    <tr><td>Adressage</td><td><code>ipconfig /all</code> sur un poste de l'agence</td><td>Adresse 10.20.20.100 à 200, passerelle .254, DNS .10 et .11, suffixe du domaine, serveur DHCP 10.10.10.10 ou .11</td></tr>
    <tr><td>Réservation</td><td><code>Get-DhcpServerv4Lease -ScopeId 10.20.20.0</code></td><td>IMP-GRE-01 en 10.20.20.101 ; aucune adresse 10.20.20.120 distribuée</td></tr>
    <tr><td>Relais</td><td><code>show ip interface GigabitEthernet0/0</code></td><td>Helper addresses 10.10.10.10 et 10.10.10.11</td></tr>
    <tr><td>DNS direct et inverse</td><td><code>Resolve-DnsName ... -Server</code> sur chaque serveur</td><td>Mêmes réponses sur les deux serveurs, PTR présents</td></tr>
    <tr><td>Heure</td><td><code>w32tm /query /source</code>, <code>show ntp associations</code></td><td>Poste sur un contrôleur de domaine, routeur associé à 10.10.10.10, PDC sur le pool</td></tr>
    <tr><td>Partage</td><td>Écriture en <code>s.bernard</code>, accès en <code>l.petit</code></td><td>Modification d'un côté, aucun accès de l'autre ; dialecte 3.1.1</td></tr>
  </tbody>
</table>

<h3>8. Coupure de la liaison inter-sites</h3>
<table>
  <thead><tr><th>Service</th><th>Effet pour l'agence</th></tr></thead>
  <tbody>
    <tr><td>DHCP</td><td>Les postes gardent leur adresse jusqu'à l'expiration du bail : entre quatre et huit jours pour un poste allumé chaque jour, qui a renouvelé à T1 ; un poste neuf ou resté éteint au-delà de son bail n'obtient rien et passe en APIPA. Le bail long donne la marge pour réparer.</td></tr>
    <tr><td>DNS</td><td>Plus aucune résolution : les seuls serveurs DNS sont au siège. Plus d'accès aux noms internes ni à Internet par les redirecteurs.</td></tr>
    <tr><td>Ouverture de session</td><td>Plus de contrôleur de domaine joignable : seules les sessions déjà mises en cache sur un poste s'ouvrent ; les stratégies de groupe ne s'appliquent plus.</td></tr>
    <tr><td>Heure</td><td>Les postes ne se synchronisent plus et dérivent lentement ; sur quelques heures ou quelques jours, l'écart reste en général sous les cinq minutes de Kerberos, mais il faut le surveiller.</td></tr>
    <tr><td>Partage et impression</td><td>Partage inaccessible (SRV-FIC01 est au siège) ; l'impression passe par le serveur d'impression du siège, elle s'arrête aussi.</td></tr>
  </tbody>
</table>
<p>Recommandations : superviser la liaison et l'occupation de l'étendue (m14) ; envisager un contrôleur de domaine à l'agence, qui apporterait DNS, authentification et heure en local, et pourrait porter une copie du DHCP en mode serveur de secours (m09-c05, m10) ; une liaison de secours (par exemple un VPN sur un second accès Internet) ; une imprimante accessible directement si le serveur d'impression est injoignable, au prix d'une gestion de pilote locale. Le choix se discute avec le responsable selon le coût et la criticité de l'activité de l'agence.</p>

<h3>9. Fiche d'exploitation (exemple)</h3>
<ol>
  <li><strong>Adresse</strong> : <code>ipconfig /all</code>. 169.254.x.x : relais ou liaison (étapes 4 et 5). Adresse hors 10.20.20.0/24 : faux serveur DHCP, lire la ligne « Serveur DHCP ».</li>
  <li><strong>Liaison</strong> : <code>ping 10.20.20.254</code> puis <code>ping 10.10.10.10</code>. Le premier seul répond : liaison ou routage, appeler l'opérateur et vérifier RT-GRE-01.</li>
  <li><strong>Relais</strong> : tous les postes de l'agence sans adresse, liaison en état : <code>show ip interface GigabitEthernet0/0</code> sur RT-GRE-01.</li>
  <li><strong>Serveur DHCP</strong> : <code>Get-DhcpServerv4ScopeStatistics</code> (étendue pleine ?), état du service et du basculement.</li>
  <li><strong>Noms</strong> : <code>ping 10.10.10.20</code> répond mais pas <code>ping srv-fic01</code> : comparer <code>nslookup</code> et <code>Resolve-DnsName</code>, contrôler les serveurs DNS du poste.</li>
  <li><strong>Heure</strong> : échec d'ouverture de session avec heure visiblement fausse : <code>w32tm /query /source</code> et <code>/status</code>.</li>
  <li><strong>Partage</strong> : <code>Test-NetConnection srv-fic01 -Port 445</code>, puis droits (membre du groupe Exploitation ?), puis <code>net use</code>.</li>
</ol>`,
  grille: [
    { critere: "Plan d'adressage et de services complet et justifié (exclusion, réservation, options, bail, calcul des adresses)", points: 3 },
    { critere: "DNS : zone inverse en mises à jour sécurisées, enregistrements A, PTR et CNAME, vérification sur chaque serveur", points: 3 },
    { critere: "DHCP : étendue, options, exclusion, réservation, réplication vers le partenaire de basculement", points: 4 },
    { critere: "Relais et routage : configuration de RT-GRE-01 avec les deux serveurs, maquette Packet Tracer fonctionnelle, giaddr relevé, panne sans relais expliquée", points: 3 },
    { critere: "Heure : PDC sur le pool NTP, routeur à l'heure de Paris sur les deux contrôleurs, source des postes vérifiée", points: 2 },
    { critere: "Partage Exploitation : partage large, NTFS fin, énumération basée sur l'accès, droits effectifs expliqués, dialecte vérifié", points: 3 },
    { critere: "Recette, analyse de la coupure de la liaison, recommandations et fiche d'exploitation", points: 2 }
  ]
});

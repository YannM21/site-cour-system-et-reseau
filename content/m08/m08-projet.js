COURSE.registerProjet({
  module: "m08",
  titre: "Interconnecter deux sites et filtrer les flux",
  duree: "6 h",
  contexte: `
<p>Transports Durand (50 salariés) relie son siège de Lyon (40 personnes, réseau 10.10.0.0/16) et son agence de Grenoble (10 personnes, réseau 10.20.0.0/16). Jusqu'ici, le routage entre les sites reposait sur des routes statiques, et une panne survenue au cœur du réseau de l'opérateur a privé l'agence de tout accès au siège pendant deux heures, alors que la liaison de secours fonctionnait. Un audit a par ailleurs montré que le Wi-Fi des invités atteignait les serveurs internes. Le responsable informatique vous confie la mission suivante :</p>
<blockquote><p>« Je veux une maquette complète et validée de l'interconnexion des deux sites avant de toucher à la production : routage entre les VLAN du siège, OSPF entre les sites sur la liaison principale et la liaison de secours, sortie Internet par le pare-feu, et filtrage des flux. L'agence ne doit voir du siège que ce dont elle a besoin, les invités ne doivent voir que le Web, et seuls les postes d'administration doivent pouvoir se connecter aux routeurs. Je veux aussi la preuve que la bascule fonctionne quand la panne est chez l'opérateur. »</p></blockquote>

<h3>La maquette Packet Tracer</h3>
<pre class="schema">
 SIÈGE (Lyon)                                                                   AGENCE (Grenoble)
 VLAN 10 SERVEURS   : SRV-DC01 .10  SRV-FIC01 .20  SRV-LNX01 .30  SRV-SUP01 .40
 VLAN 20 UTILISATEURS: PC-SIE-012 10.10.20.112
 VLAN 40 WIFI-INVITES: PC-INVITE 10.10.40.50
 VLAN 99 ADMIN       : PC-ADM 10.10.99.20
        |  ports d'accès de SW-SIE-01, trunk Gi0/2
   G0/0 (sous-interfaces .10 .20 .40 .99, passerelles en .254)
   RT-SIE-01 G0/1 10.255.0.1 ── Gi0/2 OP-LYON Gi0/1 ── Gi0/1 OP-GRE Gi0/2 ── G0/1 10.255.0.2 RT-GRE-01 G0/0 10.20.20.254 ── SW ── PC-GRE-003 10.20.20.13
             S0/0/0 10.255.0.9 (DCE) ═══════════ secours série ═══════════ S0/0/0 10.255.0.10
             G0/2 10.255.0.5
               |
   G0/0 10.255.0.6 FW-SIE-01 G0/1 198.51.100.1/24 ── WEB-EXT 198.51.100.80 (« Internet » : HTTP et DNS)
</pre>
<p>Les adresses, les noms et la topologie sont ceux des chapitres m08-c01 à m08-c05. Simplifications de laboratoire, à rappeler dans votre dossier :</p>
<ul>
  <li>le VLAN 30 VOIP est hors du périmètre de la maquette (il se traiterait exactement comme le VLAN 20) ;</li>
  <li>FW-SIE-01 est joué par un routeur 2911 <strong>sans traduction d'adresses</strong> : la NAT (m06-c05) et le filtrage à états (m13-c03) ne sont pas l'objet de ce projet. WEB-EXT, sur le réseau de documentation 198.51.100.0/24, joue le rôle d'Internet et d'un résolveur DNS public ;</li>
  <li>OP-LYON et OP-GRE, deux commutateurs 2960 laissés en configuration d'usine, représentent le réseau de l'opérateur : couper le lien qui les relie simule une panne « au-delà de l'interface » ;</li>
  <li>tous les hôtes sont en adressage statique (le relais DHCP est traité en m09-c05), mais les ACL doivent tout de même autoriser DHCP, comme en production ;</li>
  <li>SRV-SUP01 (supervision) est joué par un PC.</li>
</ul>

<h3>Les hôtes</h3>
<table>
  <thead><tr><th>Hôte</th><th>Port</th><th>Adresse</th><th>Passerelle</th><th>DNS</th><th>Services Packet Tracer</th></tr></thead>
  <tbody>
    <tr><td>SRV-DC01</td><td>SW-SIE-01 Fa0/1, VLAN 10</td><td>10.10.10.10/24</td><td>10.10.10.254</td><td>lui-même</td><td>DNS : <code>web.example</code> vers 198.51.100.80, <code>srv-lnx01.ad.durand-transports.example</code> vers 10.10.10.30</td></tr>
    <tr><td>SRV-FIC01</td><td>Fa0/2, VLAN 10</td><td>10.10.10.20/24</td><td>10.10.10.254</td><td>10.10.10.10</td><td>HTTP (sert uniquement à tester un refus)</td></tr>
    <tr><td>SRV-LNX01</td><td>Fa0/3, VLAN 10</td><td>10.10.10.30/24</td><td>10.10.10.254</td><td>10.10.10.10</td><td>HTTP et HTTPS</td></tr>
    <tr><td>SRV-SUP01 (PC)</td><td>Fa0/4, VLAN 10</td><td>10.10.10.40/24</td><td>10.10.10.254</td><td>10.10.10.10</td><td></td></tr>
    <tr><td>PC-SIE-012</td><td>Fa0/10, VLAN 20</td><td>10.10.20.112/24</td><td>10.10.20.254</td><td>10.10.10.10</td><td></td></tr>
    <tr><td>PC-INVITE</td><td>Fa0/20, VLAN 40</td><td>10.10.40.50/24</td><td>10.10.40.254</td><td>198.51.100.80</td><td></td></tr>
    <tr><td>PC-ADM</td><td>Fa0/24, VLAN 99</td><td>10.10.99.20/24</td><td>10.10.99.254</td><td>10.10.10.10</td><td></td></tr>
    <tr><td>PC-GRE-003</td><td>commutateur de l'agence</td><td>10.20.20.13/24</td><td>10.20.20.254</td><td>10.10.10.10</td><td></td></tr>
    <tr><td>WEB-EXT</td><td>FW-SIE-01 G0/1</td><td>198.51.100.80/24</td><td>198.51.100.1</td><td>lui-même</td><td>HTTP, DNS : <code>web.example</code> vers 198.51.100.80</td></tr>
  </tbody>
</table>`,
  cahierDesCharges: [
    "Reproduire la maquette dans Cisco Packet Tracer 8.2 ou plus récent avec les noms, interfaces et adresses imposés ; HWIC-2T sur RT-SIE-01 et RT-GRE-01, RT-SIE-01 côté DCE de la liaison série.",
    "Rédiger le plan d'adressage complet : chaque réseau, chaque interface de routeur et chaque hôte, y compris la liaison principale 10.255.0.0/30, le transit 10.255.0.4/30 et le secours 10.255.0.8/30.",
    "Router les VLAN 10, 20, 40 et 99 du siège par un routeur sur un bâton : trunk statique Gi0/2 de SW-SIE-01 n'autorisant que ces VLAN, sous-interfaces dot1Q de RT-SIE-01 avec les passerelles en .254.",
    "Sortie Internet : route par défaut statique de RT-SIE-01 vers FW-SIE-01, route de résumé 10.0.0.0/8 vers Null0 sur RT-SIE-01, route de retour 10.0.0.0/8 sur FW-SIE-01.",
    "OSPFv2 en zone 0 entre RT-SIE-01 (RID 1.1.1.1) et RT-GRE-01 (RID 2.2.2.2) sur la liaison principale et la liaison de secours ; commandes network précises (le transit vers FW-SIE-01 ne doit pas être dans OSPF) ; interfaces de postes et de serveurs passives ; référence de bande passante 10 000 sur les deux routeurs ; route par défaut annoncée par RT-SIE-01.",
    "Aucune route statique entre les sites : la seule route par défaut de RT-GRE-01 doit être apprise par OSPF.",
    "Prouver la bascule sur la liaison série, d'abord sur perte d'interface, puis sur panne au cœur du réseau de l'opérateur (lien OP-LYON – OP-GRE coupé), en mesurant le délai.",
    "Invités (VLAN 40) : DHCP, DNS, HTTP et HTTPS vers Internet et ping de leur passerelle uniquement ; aucune adresse privée joignable (ACL étendue nommée WIFI-INVITES-IN).",
    "VLAN 99 ADMIN : inaccessible depuis l'agence et depuis les invités, accessible depuis le reste du siège (ACL standard 50).",
    "Agence : vers le siège, seulement les contrôleurs de domaine (tous services), SMB vers SRV-FIC01, HTTP et HTTPS vers SRV-LNX01 et le ping ; Internet sans restriction ; la supervision SRV-SUP01 doit pouvoir pinguer les postes de l'agence (ACL étendue nommée AGENCE-IN).",
    "Administration des deux routeurs en SSH uniquement, avec le compte adm.dupont et un mot de passe robuste de votre choix, et seulement depuis le VLAN 99 (ACL standard ADMIN-VTY appliquée aux lignes vty).",
    "Aucune ACL ne doit perturber OSPF ; chaque flux de la recette doit être vérifié dans les deux sens, en tenant compte du caractère sans état des ACL."
  ],
  livrables: [
    "Le fichier Packet Tracer de la maquette finale (.pkt), configurations enregistrées sur tous les équipements",
    "Le plan d'adressage sous forme de tableau",
    "Les configurations commentées de SW-SIE-01, RT-SIE-01, RT-GRE-01 et FW-SIE-01 (show running-config)",
    "Les relevés de vérification : show ip ospf neighbor, show ip route sur les deux routeurs, show access-lists avec compteurs, show ip interface des interfaces filtrées",
    "Le compte rendu des deux tests de bascule, avec les tables de routage pendant la panne et le délai mesuré",
    "La matrice de recette des flux (source, destination, service, résultat attendu, résultat obtenu, entrée d'ACL qui décide) et l'explication des résultats négatifs attendus"
  ],
  etapes: [
    { titre: "Construire la maquette et le plan d'adressage", html: `
<p>Placez les équipements, ajoutez les modules HWIC-2T (routeur éteint), câblez selon le schéma : câbles droits partout, câble série DCE en partant de RT-SIE-01, liens des routeurs vers OP-LYON et OP-GRE sur les ports <strong>Gigabit</strong> Gi0/2 (pour que G0/1 garde une bande passante de 1 Gbit/s), OP-LYON et OP-GRE reliés par Gi0/1. Configurez tous les hôtes et les services de SRV-DC01, SRV-FIC01, SRV-LNX01 et WEB-EXT.</p>
<p>Rédigez le plan d'adressage : réseau, masque, passerelle et usage de chaque réseau, adresse de chaque interface de routeur. Vérifiez qu'aucun réseau ne chevauche un autre et que chaque /30 n'a que deux adresses utilisables.</p>` },
    { titre: "Router les VLAN du siège", html: `
<p>Sur SW-SIE-01 : création et nommage des VLAN 10, 20, 40 et 99, ports d'accès, trunk statique Gi0/2 limité à ces VLAN. Sur RT-SIE-01 : interface physique G0/0 sans adresse mais activée, une sous-interface par VLAN, avec <code>encapsulation dot1Q</code> saisie avant l'adresse.</p>
<p>Validez avant d'aller plus loin : <code>show interfaces trunk</code>, <code>show ip interface brief</code>, <code>show interfaces GigabitEthernet0/0.20</code> (ligne Vlan ID), puis <code>tracert -d 10.10.10.30</code> depuis PC-SIE-012 (deux lignes attendues).</p>` },
    { titre: "Mettre en place la sortie Internet", html: `
<p>Adressez G0/2 de RT-SIE-01 et FW-SIE-01. Écrivez sur RT-SIE-01 la route par défaut vers 10.255.0.6 et la route de résumé vers Null0, et sur FW-SIE-01 la route de retour vers tout 10.0.0.0/8. Testez depuis PC-SIE-012 : <code>ping 198.51.100.80</code> et le navigateur vers <code>http://web.example</code>. Expliquez dans le dossier ce que deviendrait, sans la route vers Null0, un paquet destiné à 10.30.0.1.</p>` },
    { titre: "Configurer OSPF entre les sites", html: `
<p>Adressez les liaisons principale et de secours (avec <code>clock rate</code> côté DCE), puis configurez OSPF sur les deux routeurs : RID, commandes <code>network</code> au masque générique précis, interfaces passives, <code>auto-cost reference-bandwidth 10000</code> sur les <strong>deux</strong> routeurs, <code>default-information originate</code> sur RT-SIE-01. Ne créez aucune route statique entre les sites.</p>
<p>Relevez <code>show ip ospf neighbor</code> (le voisin doit apparaître deux fois, à l'état FULL), <code>show ip protocols</code>, <code>show ip ospf interface GigabitEthernet0/1</code> et les deux tables de routage. Justifiez chaque coût affiché et l'absence du réseau 10.255.0.4/30 chez RT-GRE-01.</p>` },
    { titre: "Prouver la bascule", html: `
<p>Test 1 : <code>shutdown</code> sur G0/1 de RT-GRE-01. Test 2 (G0/1 rétablie) : <code>shutdown</code> sur Gi0/1 d'OP-LYON, les interfaces des routeurs restant actives. Pour chaque test, lancez une série de pings de PC-GRE-003 vers SRV-LNX01 et vers 198.51.100.80, suivez <code>show ip ospf neighbor</code> sur RT-SIE-01, relevez la table de RT-GRE-01 pendant la panne et estimez le délai d'interruption. Rétablissez tout et vérifiez le retour sur la liaison principale.</p>` },
    { titre: "Filtrer les invités et protéger le VLAN 99", html: `
<p>Écrivez puis appliquez <code>WIFI-INVITES-IN</code> en entrée de G0/0.40 et l'ACL standard 50 en sortie de G0/0.99. Construisez chaque ACL <strong>avant</strong> de l'appliquer. Testez depuis PC-INVITE (passerelle, <code>http://web.example</code>, SRV-LNX01, PC-GRE-003), depuis PC-SIE-012 et PC-GRE-003 vers PC-ADM. Pour chaque test, relevez l'entrée dont le compteur augmente.</p>` },
    { titre: "Filtrer l'agence et réserver l'administration", html: `
<p>Écrivez <code>AGENCE-IN</code> sur RT-GRE-01, en entrée de G0/0, sans oublier l'exigence de supervision. Configurez SSH sur les deux routeurs (m07-c02), l'ACL <code>ADMIN-VTY</code> et les lignes vty. Vérifiez que l'adjacence OSPF reste FULL après chaque application d'ACL.</p>` },
    { titre: "Dérouler la recette et rédiger le dossier", html: `
<p>Construisez la matrice de recette : au minimum les flux listés dans le corrigé type (une quinzaine), avec pour chacun le résultat attendu, le résultat obtenu et l'entrée d'ACL qui décide. Pour chaque résultat négatif, dites s'il est voulu par le cahier des charges ou s'il est une conséquence du filtrage sans état, et si cette conséquence est acceptable. Relancez enfin les deux tests de bascule <strong>avec</strong> les ACL en place, enregistrez toutes les configurations (<code>copy running-config startup-config</code>) et rassemblez les livrables.</p>` }
  ],
  corrige: `
<h3>1. Plan d'adressage</h3>
<table>
  <thead><tr><th>Réseau</th><th>Usage</th><th>Adresses des équipements réseau</th></tr></thead>
  <tbody>
    <tr><td>10.10.10.0/24</td><td>VLAN 10 SERVEURS</td><td>RT-SIE-01 G0/0.10 : 10.10.10.254</td></tr>
    <tr><td>10.10.20.0/24</td><td>VLAN 20 UTILISATEURS</td><td>RT-SIE-01 G0/0.20 : 10.10.20.254</td></tr>
    <tr><td>10.10.40.0/24</td><td>VLAN 40 WIFI-INVITES</td><td>RT-SIE-01 G0/0.40 : 10.10.40.254</td></tr>
    <tr><td>10.10.99.0/24</td><td>VLAN 99 ADMIN</td><td>RT-SIE-01 G0/0.99 : 10.10.99.254</td></tr>
    <tr><td>10.20.20.0/24</td><td>Agence, utilisateurs</td><td>RT-GRE-01 G0/0 : 10.20.20.254</td></tr>
    <tr><td>10.255.0.0/30</td><td>Liaison principale (à travers l'opérateur)</td><td>RT-SIE-01 G0/1 : .1 ; RT-GRE-01 G0/1 : .2</td></tr>
    <tr><td>10.255.0.4/30</td><td>Transit vers le pare-feu (hors OSPF)</td><td>RT-SIE-01 G0/2 : .5 ; FW-SIE-01 G0/0 : .6</td></tr>
    <tr><td>10.255.0.8/30</td><td>Liaison de secours série</td><td>RT-SIE-01 S0/0/0 : .9 (DCE) ; RT-GRE-01 S0/0/0 : .10</td></tr>
    <tr><td>198.51.100.0/24</td><td>« Internet » (documentation)</td><td>FW-SIE-01 G0/1 : .1 ; WEB-EXT : .80</td></tr>
  </tbody>
</table>
<p>Chaque /30 offre exactement deux adresses utilisables (.1 et .2, .5 et .6, .9 et .10) ; les trois blocs se suivent sans chevauchement à l'intérieur de 10.255.0.0/16, réservé aux interconnexions.</p>

<h3>2. SW-SIE-01</h3>
<pre><code class="lang-cisco">hostname SW-SIE-01
vlan 10
 name SERVEURS
vlan 20
 name UTILISATEURS
vlan 40
 name WIFI-INVITES
vlan 99
 name ADMIN
interface range FastEthernet0/1 - 4
 switchport mode access
 switchport access vlan 10
interface FastEthernet0/10
 switchport mode access
 switchport access vlan 20
interface FastEthernet0/20
 switchport mode access
 switchport access vlan 40
interface FastEthernet0/24
 switchport mode access
 switchport access vlan 99
interface GigabitEthernet0/2
 description Trunk vers RT-SIE-01 G0/0
 switchport mode trunk
 switchport trunk allowed vlan 10,20,40,99</code></pre>
<p>Le trunk est imposé de manière statique, car un routeur ne négocie pas par DTP, et limité aux VLAN routés.</p>

<h3>3. RT-SIE-01</h3>
<pre><code class="lang-cisco">hostname RT-SIE-01
ip domain-name durand-transports.example
username adm.dupont privilege 15 secret &lt;mot-de-passe-robuste&gt;
!
interface GigabitEthernet0/0
 description Trunk vers SW-SIE-01 Gi0/2
 no ip address
 no shutdown
interface GigabitEthernet0/0.10
 description VLAN 10 SERVEURS
 encapsulation dot1Q 10
 ip address 10.10.10.254 255.255.255.0
interface GigabitEthernet0/0.20
 description VLAN 20 UTILISATEURS
 encapsulation dot1Q 20
 ip address 10.10.20.254 255.255.255.0
interface GigabitEthernet0/0.40
 description VLAN 40 WIFI-INVITES
 encapsulation dot1Q 40
 ip address 10.10.40.254 255.255.255.0
 ip access-group WIFI-INVITES-IN in
interface GigabitEthernet0/0.99
 description VLAN 99 ADMIN
 encapsulation dot1Q 99
 ip address 10.10.99.254 255.255.255.0
 ip access-group 50 out
interface GigabitEthernet0/1
 description Liaison principale vers RT-GRE-01
 ip address 10.255.0.1 255.255.255.252
 no shutdown
interface GigabitEthernet0/2
 description Transit vers FW-SIE-01
 ip address 10.255.0.5 255.255.255.252
 no shutdown
interface Serial0/0/0
 description Secours vers RT-GRE-01
 ip address 10.255.0.9 255.255.255.252
 clock rate 64000
 no shutdown
!
router ospf 1
 router-id 1.1.1.1
 auto-cost reference-bandwidth 10000
 network 10.10.0.0 0.0.255.255 area 0
 network 10.255.0.0 0.0.0.3 area 0
 network 10.255.0.8 0.0.0.3 area 0
 passive-interface GigabitEthernet0/0.10
 passive-interface GigabitEthernet0/0.20
 passive-interface GigabitEthernet0/0.40
 passive-interface GigabitEthernet0/0.99
 default-information originate
!
ip route 0.0.0.0 0.0.0.0 GigabitEthernet0/2 10.255.0.6
ip route 10.0.0.0 255.0.0.0 Null0
!
access-list 50 remark Protection du VLAN 99 ADMIN
access-list 50 deny   10.20.0.0 0.0.255.255
access-list 50 deny   10.10.40.0 0.0.0.255
access-list 50 permit any
!
ip access-list extended WIFI-INVITES-IN
 remark DHCP, puis ping de la passerelle, avant les refus
 permit udp any any eq bootps
 permit icmp 10.10.40.0 0.0.0.255 host 10.10.40.254 echo
 remark Aucun acces aux reseaux prives
 deny   ip any 10.0.0.0 0.255.255.255
 deny   ip any 172.16.0.0 0.15.255.255
 deny   ip any 192.168.0.0 0.0.255.255
 remark Internet : DNS, HTTP et HTTPS
 permit udp 10.10.40.0 0.0.0.255 any eq domain
 permit tcp 10.10.40.0 0.0.0.255 any eq domain
 permit tcp 10.10.40.0 0.0.0.255 any eq www
 permit tcp 10.10.40.0 0.0.0.255 any eq 443
 deny   ip any any
!
ip access-list standard ADMIN-VTY
 permit 10.10.99.0 0.0.0.255
!
line vty 0 4
 login local
 transport input ssh
 access-class ADMIN-VTY in
! puis, en mode privilégié et global :
! crypto key generate rsa general-keys modulus 2048
! ip ssh version 2</code></pre>
<ul>
  <li><strong>network</strong> : la première ligne sélectionne les quatre sous-interfaces (adresses en 10.10), la deuxième G0/1 seule (10.255.0.0 à .3), la troisième S0/0/0 seule (10.255.0.8 à .11). G0/2 (10.255.0.5) n'est couverte par aucune : pas de Hello vers le pare-feu. Une ligne <code>network 10.255.0.0 0.0.0.15 area 0</code> l'aurait englobée.</li>
  <li><strong>Interfaces passives</strong> : les réseaux des VLAN sont annoncés, mais aucun poste ne peut se faire passer pour un routeur.</li>
  <li><strong>Route par défaut statique conservée</strong> : c'est elle que <code>default-information originate</code> annonce ; elle est écrite sous la forme complète (interface et prochain saut) : si G0/2 tombe, elle disparaît et l'annonce est retirée ; avec le seul prochain saut, 10.255.0.6 resterait résolu par la route vers Null0 et la route, donc l'annonce, subsisterait.</li>
  <li><strong>Null0</strong> : sans elle, un paquet vers 10.30.0.1 ferait le ping-pong entre RT-SIE-01 (route par défaut) et FW-SIE-01 (route 10.0.0.0/8) jusqu'à l'expiration du TTL. Elle n'est pas annoncée par OSPF.</li>
  <li>S'il existe des lignes <code>line vty 5 15</code>, elles reçoivent la même configuration.</li>
</ul>

<h3>4. RT-GRE-01</h3>
<pre><code class="lang-cisco">hostname RT-GRE-01
ip domain-name durand-transports.example
username adm.dupont privilege 15 secret &lt;mot-de-passe-robuste&gt;
!
interface GigabitEthernet0/0
 description LAN agence
 ip address 10.20.20.254 255.255.255.0
 ip access-group AGENCE-IN in
 no shutdown
interface GigabitEthernet0/1
 description Liaison principale vers RT-SIE-01
 ip address 10.255.0.2 255.255.255.252
 no shutdown
interface Serial0/0/0
 description Secours vers RT-SIE-01
 ip address 10.255.0.10 255.255.255.252
 no shutdown
!
router ospf 1
 router-id 2.2.2.2
 auto-cost reference-bandwidth 10000
 network 10.20.20.0 0.0.0.255 area 0
 network 10.255.0.0 0.0.0.3 area 0
 network 10.255.0.8 0.0.0.3 area 0
 passive-interface GigabitEthernet0/0
!
ip access-list extended AGENCE-IN
 remark DHCP vers le relais
 permit udp any any eq bootps
 remark Controleurs de domaine : tous les services
 permit ip 10.20.20.0 0.0.0.255 host 10.10.10.10
 permit ip 10.20.20.0 0.0.0.255 host 10.10.10.11
 remark SMB vers SRV-FIC01, application de suivi des tournees
 permit tcp 10.20.20.0 0.0.0.255 host 10.10.10.20 eq 445
 permit tcp 10.20.20.0 0.0.0.255 host 10.10.10.30 eq 443
 permit tcp 10.20.20.0 0.0.0.255 host 10.10.10.30 eq www
 remark Ping vers le siege et reponses a la supervision
 permit icmp 10.20.20.0 0.0.0.255 10.10.0.0 0.0.255.255 echo
 permit icmp 10.20.20.0 0.0.0.255 host 10.10.10.40
 remark Rien d'autre vers le siege, Internet libre
 deny   ip 10.20.20.0 0.0.0.255 10.10.0.0 0.0.255.255
 permit ip 10.20.20.0 0.0.0.255 any
!
ip access-list standard ADMIN-VTY
 permit 10.10.99.0 0.0.0.255
!
line vty 0 4
 login local
 transport input ssh
 access-class ADMIN-VTY in</code></pre>
<ul>
  <li>Aucune route statique : la route par défaut de l'agence est apprise par OSPF. Une route statique 0.0.0.0/0 de distance 1 l'emporterait sur la route <code>O*E2</code> (110) et empêcherait la bascule lors d'une panne chez l'opérateur, ce qui reproduirait l'incident d'origine.</li>
  <li><strong>Supervision</strong> : les ACL sont sans état. La requête de SRV-SUP01 n'est filtrée nulle part, mais la réponse du poste (<em>echo-reply</em>) entre par G0/0 ; sans l'entrée dédiée à 10.10.10.40, placée <strong>avant</strong> le <code>deny</code>, elle serait refusée et la supervision verrait tous les postes « injoignables ».</li>
  <li>AGENCE-IN est appliquée sur G0/0, interface passive : elle ne voit aucun paquet OSPF. Aucune ACL n'est posée sur G0/1 ni S0/0/0.</li>
</ul>

<h3>5. FW-SIE-01 simulé et commutateurs de l'opérateur</h3>
<pre><code class="lang-cisco">hostname FW-SIE-01
interface GigabitEthernet0/0
 ip address 10.255.0.6 255.255.255.252
 no shutdown
interface GigabitEthernet0/1
 ip address 198.51.100.1 255.255.255.0
 no shutdown
ip route 10.0.0.0 255.0.0.0 10.255.0.5</code></pre>
<p>OP-LYON et OP-GRE restent en configuration d'usine (tous les ports dans le VLAN 1). La route 10.0.0.0/8 couvre le siège comme l'agence : chaque équipement traversé doit connaître l'aller et le retour.</p>

<h3>6. Vérifications attendues (exemples représentatifs)</h3>
<pre class="terminal">RT-SIE-01#show ip ospf neighbor

Neighbor ID     Pri   State           Dead Time   Address         Interface
2.2.2.2           1   FULL/DR         00:00:35    10.255.0.2      GigabitEthernet0/1
2.2.2.2           0   FULL/  -        00:00:33    10.255.0.10     Serial0/0/0</pre>
<p>Le rôle DR ou BDR sur G0/1 dépend de l'ordre d'activation d'OSPF (élection non préemptive) ; à démarrage simultané, 2.2.2.2 est DR.</p>
<pre class="terminal">RT-GRE-01#show ip route
(légende des codes omise)
Gateway of last resort is 10.255.0.1 to network 0.0.0.0

O*E2  0.0.0.0/0 [110/1] via 10.255.0.1, 00:08:21, GigabitEthernet0/1
      10.0.0.0/8 is variably subnetted, 10 subnets, 3 masks
O        10.10.10.0/24 [110/20] via 10.255.0.1, 00:08:21, GigabitEthernet0/1
O        10.10.20.0/24 [110/20] via 10.255.0.1, 00:08:21, GigabitEthernet0/1
O        10.10.40.0/24 [110/20] via 10.255.0.1, 00:08:21, GigabitEthernet0/1
O        10.10.99.0/24 [110/20] via 10.255.0.1, 00:08:21, GigabitEthernet0/1
C        10.20.20.0/24 is directly connected, GigabitEthernet0/0
L        10.20.20.254/32 is directly connected, GigabitEthernet0/0
C        10.255.0.0/30 is directly connected, GigabitEthernet0/1
L        10.255.0.2/32 is directly connected, GigabitEthernet0/1
C        10.255.0.8/30 is directly connected, Serial0/0/0
L        10.255.0.10/32 is directly connected, Serial0/0/0</pre>
<ul>
  <li><strong>[110/20]</strong> : avec la référence 10 000, G0/1 de RT-GRE-01 coûte 10 et la sous-interface Gigabit de RT-SIE-01 aussi : 10 + 10 = 20. Avec la référence par défaut, on lirait [110/2].</li>
  <li><strong>O*E2 [110/1]</strong> : route par défaut externe de type 2 annoncée par RT-SIE-01 ; son coût reste 1.</li>
  <li><strong>10.255.0.4/30 absent</strong> : non annoncé, volontairement ; la route par défaut suffit pour l'atteindre.</li>
  <li><strong>10 subnets, 3 masks</strong> : quatre routes O, trois paires C et L ; masques /24, /32 et /30.</li>
  <li>Sur RT-SIE-01, la seule route OSPF utile est <code>O 10.20.20.0/24 [110/20] via 10.255.0.2</code>, et <code>show ip route static</code> ne montre que la route par défaut vers 10.255.0.6 et la route vers Null0.</li>
</ul>

<h3>7. Tests de bascule</h3>
<table>
  <thead><tr><th>Test</th><th>Ce qui se passe</th><th>Table de RT-GRE-01 pendant la panne</th><th>Interruption</th></tr></thead>
  <tbody>
    <tr><td>G0/1 de RT-GRE-01 désactivée</td><td>G0/1 de RT-GRE-01 tombe (celle de RT-SIE-01 reste active, branchée sur OP-LYON) ; l'adjacence disparaît aussitôt côté agence, et la nouvelle LSA de RT-GRE-01, reçue par la liaison série, fait recalculer RT-SIE-01 sans attendre le délai Dead</td><td><code>O 10.10.10.0/24 [110/6486] via 10.255.0.9, Serial0/0/0</code> ; <code>O*E2 0.0.0.0/0 [110/1] via 10.255.0.9</code></td><td>Quelques secondes (quelques pings perdus)</td></tr>
    <tr><td>Lien OP-LYON – OP-GRE coupé</td><td>Interfaces G0/1 toujours up/up ; plus aucun Hello : le Dead Time décroît jusqu'à 0, puis le voisin est déclaré perdu</td><td>Identique au test précédent</td><td>Jusqu'à 40 secondes (délai Dead)</td></tr>
  </tbody>
</table>
<p>Coût par la série : 6476 (1 544 kbit/s avec la référence 10 000) + 10 = 6486. Le second test est celui qui compte : il reproduit l'incident d'origine, où des routes statiques seraient restées installées sur une interface active. Avec OSPF, la détection repose sur l'absence de Hello, et non sur l'état de l'interface. Les ACL n'étant posées sur aucun lien entre routeurs, les deux tests donnent le même résultat avec et sans filtrage.</p>

<h3>8. Matrice de recette</h3>
<table>
  <thead><tr><th>Source</th><th>Destination, service</th><th>Attendu</th><th>Ce qui décide</th></tr></thead>
  <tbody>
    <tr><td>PC-SIE-012</td><td>SRV-LNX01, HTTP</td><td>Réussi</td><td>Aucune ACL sur le chemin</td></tr>
    <tr><td>PC-SIE-012</td><td>PC-ADM, ping</td><td>Réussi</td><td>ACL 50 : <code>permit any</code></td></tr>
    <tr><td>PC-SIE-012</td><td>RT-SIE-01, SSH</td><td>Refusé</td><td>ADMIN-VTY (refus implicite)</td></tr>
    <tr><td>PC-SIE-012</td><td>PC-GRE-003, ping</td><td>Échec (conséquence)</td><td>La réponse du poste de l'agence est refusée par le <code>deny</code> d'AGENCE-IN</td></tr>
    <tr><td>SRV-SUP01</td><td>PC-GRE-003, ping</td><td>Réussi</td><td>Réponse autorisée par l'entrée dédiée à 10.10.10.40</td></tr>
    <tr><td>PC-GRE-003</td><td>SRV-LNX01, HTTP</td><td>Réussi</td><td>AGENCE-IN, entrée <code>eq www</code></td></tr>
    <tr><td>PC-GRE-003</td><td>SRV-FIC01, HTTP</td><td>Refusé</td><td>AGENCE-IN, <code>deny</code> vers 10.10.0.0/16 (seul 445 est permis)</td></tr>
    <tr><td>PC-GRE-003</td><td><code>http://web.example</code></td><td>Réussi</td><td>DNS vers SRV-DC01 (entrée <code>host 10.10.10.10</code>), puis entrée Internet</td></tr>
    <tr><td>PC-GRE-003</td><td>PC-ADM, ping</td><td>Refusé</td><td>Permis par AGENCE-IN (<code>echo</code>), refusé par l'ACL 50, entrée 10</td></tr>
    <tr><td>PC-INVITE</td><td>10.10.40.254, ping</td><td>Réussi</td><td>WIFI-INVITES-IN, entrée 20</td></tr>
    <tr><td>PC-INVITE</td><td><code>http://web.example</code></td><td>Réussi</td><td>Entrées 60 (DNS) puis 80 (www)</td></tr>
    <tr><td>PC-INVITE</td><td>SRV-LNX01, HTTP ; PC-GRE-003, ping</td><td>Refusé</td><td>Entrée 30</td></tr>
    <tr><td>PC-INVITE</td><td>WEB-EXT, ping</td><td>Refusé (voulu)</td><td>Entrée 100 : seul le ping de la passerelle est permis</td></tr>
    <tr><td>PC-ADM</td><td>RT-SIE-01 (10.10.99.254), SSH</td><td>Réussi</td><td>ADMIN-VTY ; les réponses du routeur ne sont pas filtrées par l'ACL 50 en sortie</td></tr>
    <tr><td>PC-ADM</td><td>RT-GRE-01 par 10.255.0.2, SSH</td><td>Réussi</td><td>Source de la réponse hors de 10.20.0.0/16</td></tr>
    <tr><td>PC-ADM</td><td>RT-GRE-01 par 10.20.20.254, SSH</td><td>Échec (conséquence)</td><td>La réponse, de source 10.20.20.254, est refusée par l'ACL 50</td></tr>
    <tr><td>PC-ADM</td><td>PC-GRE-003, ping</td><td>Échec (conséquence)</td><td>Réponse refusée deux fois : AGENCE-IN, puis ACL 50</td></tr>
  </tbody>
</table>
<p><strong>Résultats négatifs</strong> : les refus marqués « voulu » découlent du cahier des charges ; ceux marqués « conséquence » découlent du caractère <strong>sans état</strong> des ACL, qui examinent chaque paquet isolément et ne savent pas qu'une réponse appartient à une connexion autorisée. Ils sont acceptables ici : on administre RT-GRE-01 par son adresse de liaison (10.255.0.2, ou 10.255.0.10 pendant une bascule), et seul SRV-SUP01 a besoin de pinguer l'agence. S'il fallait administrer les postes de l'agence depuis le VLAN 99, il faudrait modifier les deux ACL de manière ciblée, ou mieux, confier ce filtrage au pare-feu à états (m13-c03).</p>

<h3>9. Pièges fréquents</h3>
<ul>
  <li>Route par défaut statique laissée sur RT-GRE-01 : la bascule fonctionne pour le siège, mais pas pour Internet lors du second test.</li>
  <li>Référence de bande passante modifiée sur un seul routeur : coûts incohérents (11 au lieu de 20) et risque d'asymétrie.</li>
  <li><code>network 10.0.0.0 0.255.255.255 area 0</code> : OSPF activé vers le pare-feu.</li>
  <li><code>passive-interface default</code> sans <code>no passive-interface</code> sur G0/1 et S0/0/0 : plus aucune adjacence.</li>
  <li>Entrée de supervision placée après le <code>deny</code> d'AGENCE-IN : elle n'est jamais lue.</li>
  <li><code>no access-list 50 deny …</code> pour retirer une ligne : toute la liste disparaît et le VLAN 99 redevient ouvert sans avertissement.</li>
  <li>ACL appliquée avant d'être complète, ou en <code>out</code> au lieu de <code>in</code> sur G0/0.40 : invités sans Web (les réponses, de port source 80 ou 443, ne correspondent à aucune entrée) et sans aucun filtrage vers l'interne.</li>
  <li>Port des routeurs vers OP-LYON et OP-GRE sur un port Fast Ethernet : G0/1 négocie 100 Mbit/s et coûte 100 au lieu de 10.</li>
</ul>`,
  grille: [
    { critere: "Maquette conforme et plan d'adressage complet et juste (/30 compris)", points: 2 },
    { critere: "Routage inter-VLAN : trunk statique limité, sous-interfaces dot1Q correctes, vérifications fournies", points: 3 },
    { critere: "Sortie Internet : route par défaut, route vers Null0 justifiée, route de retour sur le pare-feu", points: 2 },
    { critere: "OSPF : RID, network précis (transit exclu), interfaces passives, référence identique sur les deux routeurs, route par défaut annoncée, aucune route statique entre sites ; coûts expliqués", points: 4 },
    { critere: "Tests de bascule sur perte d'interface et panne opérateur : tables relevées, délai mesuré et expliqué", points: 2 },
    { critere: "ACL des invités et ACL 50 du VLAN 99 : ordre des entrées, masques, emplacement et sens justifiés, compteurs relevés", points: 3 },
    { critere: "ACL de l'agence avec la supervision, SSH et ADMIN-VTY sur les deux routeurs, OSPF non perturbé", points: 2 },
    { critere: "Matrice de recette dans les deux sens, explication des effets du filtrage sans état, qualité du dossier", points: 2 }
  ]
});

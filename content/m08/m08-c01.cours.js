COURSE.registerChapter({
  id: "m08-c01",
  objectifs: [
    "Expliquer le rôle d'un routeur et celui de la passerelle par défaut configurée sur un hôte",
    "Appliquer la règle de la correspondance la plus longue pour déterminer la route choisie pour une destination",
    "Lire une table de routage Cisco (show ip route) en identifiant les codes C, L, S, O et S*, la distance administrative et la métrique",
    "Consulter la table de routage d'un poste Windows et d'un serveur Linux (route print, Get-NetRoute, ip route)",
    "Décrire le trajet d'un paquet de bout en bout : réécriture des adresses MAC à chaque saut, adresses IP inchangées hors NAT",
    "Utiliser traceroute et tracert en expliquant le rôle du champ TTL"
  ],
  prerequis: [
    "Chapitre m05-c04 : Ethernet, adresses MAC et ARP",
    "Chapitre m06-c02 : masques et notation CIDR",
    "Chapitre m07-c03 : VLAN, 802.1Q et trunks",
    "Savoir ouvrir une invite de commandes Windows et un terminal Linux"
  ],
  cours: `
<h2>Introduction : le routage, ou comment un paquet trouve son chemin</h2>
<p>Tant que deux machines appartiennent au même réseau IP, elles communiquent directement : l'émetteur résout l'adresse MAC du destinataire par ARP (voir m05-c04) et lui envoie la trame. Dès que la destination se trouve dans un autre réseau (un autre VLAN, une agence distante, un serveur sur Internet), il faut un équipement capable de faire passer le paquet d'un réseau à l'autre : le <strong>routeur</strong> (<em>router</em>). Le routage est la fonction de la couche 3 du modèle OSI (voir m05-c02) qui choisit, pour chaque paquet, l'interface de sortie et le prochain équipement à qui le confier.</p>
<p>Pour un technicien, comprendre le routage n'est pas un luxe réservé aux ingénieurs réseau. Une grande partie des tickets « je n'arrive pas à joindre le serveur » ou « l'agence n'a plus accès à l'application » se résout en lisant une table de routage, en vérifiant une passerelle par défaut ou en lançant un <code>tracert</code>. Ce chapitre pose les principes. Les chapitres suivants les mettent en œuvre : routage statique (m08-c02), routage entre VLAN (m08-c03), routage dynamique avec OSPF (m08-c04) et filtrage par listes de contrôle d'accès (m08-c05).</p>
<p>Les exemples s'appuient sur l'infrastructure de Transports Durand. Dans l'ensemble de ce module, on retient la topologie suivante :</p>
<ul>
  <li><strong>RT-SIE-01</strong> (routeur du siège, Lyon) porte les passerelles des cinq VLAN du siège en <code>.254</code> sur des sous-interfaces de <code>GigabitEthernet0/0</code> (méthode du « routeur sur un bâton », détaillée en m08-c03) ; son interface <code>GigabitEthernet0/1</code> porte l'adresse 10.255.0.1/30 de la liaison inter-sites ; son interface <code>GigabitEthernet0/2</code> le relie au pare-feu FW-SIE-01 par un petit réseau de transit 10.255.0.4/30 (routeur en .5, pare-feu en .6).</li>
  <li><strong>RT-GRE-01</strong> (routeur de l'agence, Grenoble) porte la passerelle 10.20.20.254/24 sur <code>GigabitEthernet0/0</code> et l'adresse 10.255.0.2/30 sur <code>GigabitEthernet0/1</code>.</li>
  <li><strong>FW-SIE-01</strong> porte l'adresse publique 203.0.113.10 et réalise la traduction d'adresses vers Internet (NAT, voir m06-c05). Son fonctionnement de pare-feu est étudié en m13-c03 : dans ce module, il est simplement le « prochain saut » vers Internet.</li>
</ul>

<h2>1. Le rôle d'un routeur</h2>
<h3>Relier des réseaux différents</h3>
<p>Un commutateur (<em>switch</em>) relie des machines d'un même réseau en s'appuyant sur les adresses MAC (couche 2). Un routeur relie des <strong>réseaux IP différents</strong> en s'appuyant sur les adresses IP (couche 3). Chacune de ses interfaces appartient à un réseau distinct et porte une adresse IP de ce réseau. Le routeur de l'agence de Grenoble, par exemple, possède une patte dans le réseau 10.20.20.0/24 (les postes de l'agence) et une autre dans le réseau 10.255.0.0/30 (la liaison vers le siège).</p>
<p>Un routeur remplit trois fonctions :</p>
<ul>
  <li><strong>déterminer le chemin</strong> : pour chaque paquet reçu, il consulte sa <strong>table de routage</strong> (<em>routing table</em>) et choisit la meilleure route vers le réseau de destination ;</li>
  <li><strong>acheminer le paquet</strong> (<em>forwarding</em>) : il décapsule la trame reçue, décrémente le champ TTL de l'en-tête IP, puis réencapsule le paquet dans une nouvelle trame adaptée à l'interface de sortie ;</li>
  <li><strong>séparer les domaines de diffusion</strong> : un routeur ne transmet pas les diffusions (<em>broadcasts</em>). Une requête ARP ou une découverte DHCP émise dans le VLAN 20 reste dans le VLAN 20. C'est ce qui permet de découper un grand réseau en sous-réseaux maîtrisés.</li>
</ul>
<div class="callout info"><strong>À savoir</strong><p>Le mot « routeur » désigne une fonction plus qu'un boîtier. Un commutateur de couche 3, un pare-feu, un serveur Linux ou Windows avec le routage activé, et même la « box » d'un particulier sont des routeurs. Les principes de ce chapitre s'appliquent à tous.</p></div>

<h3>La passerelle par défaut, côté hôte</h3>
<p>Un poste de travail ne connaît en général que deux choses : son propre réseau (déduit de son adresse et de son masque) et sa <strong>passerelle par défaut</strong> (<em>default gateway</em>), c'est-à-dire l'adresse IP du routeur de son réseau. Lorsqu'il doit envoyer un paquet, il applique un raisonnement très simple :</p>
<ol>
  <li>il compare l'adresse de destination à son propre réseau, à l'aide de son masque (voir m06-c02) ;</li>
  <li>si la destination est dans son réseau, il résout par ARP l'adresse MAC du destinataire et lui envoie la trame directement ;</li>
  <li>sinon, il résout par ARP l'adresse MAC de sa passerelle et lui envoie la trame. Le paquet IP, lui, garde comme destination l'adresse de la machine finale.</li>
</ol>
<p>Le poste PC-SIE-012, en 10.10.20.112/24 dans le VLAN 20 du siège (adresse obtenue par bail DHCP : ce poste partagé reçoit habituellement 10.10.20.117, mais toute adresse de la plage 10.10.20.100 à 10.10.20.200 est possible), a pour passerelle 10.10.20.254. Pour joindre SRV-FIC01 (10.10.10.20), il constate que 10.10.10.20 n'appartient pas à 10.10.20.0/24 : il envoie la trame à l'adresse MAC de 10.10.20.254, c'est-à-dire à la sous-interface VLAN 20 de RT-SIE-01.</p>
<div class="callout warn"><strong>Piège classique</strong><p>Un poste sans passerelle, ou avec une passerelle erronée, communique parfaitement avec les machines de son propre réseau mais avec aucune autre. Le symptôme typique : « je vois l'imprimante du service mais pas le serveur de fichiers ni Internet ». Avant de soupçonner le serveur, vérifiez la passerelle avec <code>ipconfig</code> ou <code>ip route</code>. La passerelle doit obligatoirement appartenir au réseau du poste : une passerelle 10.10.10.254 configurée sur un poste en 10.10.20.0/24 est inutilisable.</p></div>

<h2>2. La décision de routage</h2>
<h3>La correspondance la plus longue</h3>
<p>Une table de routage est une liste d'entrées de la forme « pour atteindre tel réseau (préfixe), passer par telle interface ou tel prochain saut (<em>next hop</em>) ». Pour chaque paquet, le routeur cherche toutes les entrées dont le préfixe contient l'adresse de destination, puis retient <strong>celle dont le préfixe est le plus long</strong>, c'est-à-dire la plus précise. C'est la règle de la <strong>correspondance la plus longue</strong> (<em>longest prefix match</em>).</p>
<p>Prenons une table volontairement chargée :</p>
<table>
  <thead><tr><th>Préfixe</th><th>Prochain saut</th><th>Ce que l'entrée couvre</th></tr></thead>
  <tbody>
    <tr><td>0.0.0.0/0</td><td>10.255.0.6</td><td>toutes les adresses (route par défaut)</td></tr>
    <tr><td>10.0.0.0/8</td><td>10.255.0.6</td><td>10.0.0.0 à 10.255.255.255</td></tr>
    <tr><td>10.20.0.0/16</td><td>10.255.0.2</td><td>10.20.0.0 à 10.20.255.255</td></tr>
    <tr><td>10.20.20.0/24</td><td>10.255.0.2</td><td>10.20.20.0 à 10.20.20.255</td></tr>
    <tr><td>10.20.20.10/32</td><td>10.255.0.2</td><td>la seule adresse 10.20.20.10</td></tr>
  </tbody>
</table>
<ul>
  <li>Destination 10.20.20.10 : les cinq entrées correspondent ; la /32 l'emporte.</li>
  <li>Destination 10.20.20.15 : quatre entrées correspondent (pas la /32) ; la /24 l'emporte.</li>
  <li>Destination 10.20.5.1 : la /16, la /8 et la route par défaut correspondent ; la /16 l'emporte.</li>
  <li>Destination 10.99.1.1 : seules la /8 et la route par défaut correspondent ; la /8 l'emporte.</li>
  <li>Destination 192.0.2.1 : seule la route par défaut correspond.</li>
</ul>
<p>L'ordre des lignes dans la table n'a aucune importance : seule compte la longueur du préfixe. La route par défaut, de longueur 0, correspond à toutes les adresses mais perd contre n'importe quelle autre route qui correspond. C'est exactement ce que l'on attend d'une route « de dernier recours ».</p>
<pre class="schema">
  Paquet reçu, destination D
        |
        v
  Rechercher toutes les routes dont le préfixe contient D
        |
        +-- aucune route (et pas de route par défaut) --&gt; paquet détruit,
        |                                                 ICMP « destination inaccessible »
        v
  Retenir la route au préfixe le plus long (/32 &gt; /24 &gt; /16 &gt; /8 &gt; /0)
        |
        v
  Prochain saut connu ? --&gt; résoudre sa MAC (ARP), décrémenter le TTL,
                            réencapsuler, émettre sur l'interface de sortie
</pre>

<h3>Distance administrative et métrique</h3>
<p>Un même préfixe peut être appris de plusieurs sources : une route statique saisie par l'administrateur et une route apprise par OSPF, par exemple. Le routeur n'installe alors dans sa table qu'une seule source, celle qui a la plus petite <strong>distance administrative</strong> (<em>administrative distance</em>, AD), une note de confiance de 0 à 255 attribuée à chaque origine. Plus elle est basse, plus la source est jugée fiable. Une distance de 255 signifie « ne jamais utiliser ».</p>
<table>
  <thead><tr><th>Origine de la route (Cisco)</th><th>Distance administrative par défaut</th></tr></thead>
  <tbody>
    <tr><td>Réseau directement connecté</td><td>0</td></tr>
    <tr><td>Route statique</td><td>1</td></tr>
    <tr><td>EIGRP (route interne)</td><td>90</td></tr>
    <tr><td>OSPF</td><td>110</td></tr>
    <tr><td>IS-IS</td><td>115</td></tr>
    <tr><td>RIP</td><td>120</td></tr>
    <tr><td>EIGRP (route externe)</td><td>170</td></tr>
    <tr><td>BGP externe (eBGP) / interne (iBGP)</td><td>20 / 200</td></tr>
  </tbody>
</table>
<p>À l'intérieur d'un même protocole, plusieurs chemins vers le même préfixe sont départagés par la <strong>métrique</strong> (<em>metric</em>), propre à chaque protocole : nombre de sauts pour RIP, coût fondé sur la bande passante pour OSPF (voir m08-c04). Si deux chemins ont la même métrique, le routeur peut répartir le trafic entre eux (partage de charge à coût égal, ECMP).</p>
<div class="callout warn"><strong>Ne mélangez pas les critères</strong><p>La correspondance la plus longue passe <strong>avant</strong> la distance administrative. La distance ne départage que des routes vers <strong>exactement le même préfixe</strong>. Si la table contient une route statique 10.20.0.0/16 (distance 1) et une route OSPF 10.20.20.0/24 (distance 110), un paquet pour 10.20.20.15 suit la route OSPF, car son préfixe est plus long. Les deux routes coexistent dans la table puisqu'elles ne concernent pas le même préfixe.</p></div>

<h2>3. Le contenu d'une table de routage</h2>
<h3>Les différentes sortes de routes</h3>
<ul>
  <li><strong>Routes connectées</strong> (code <code>C</code>) : dès qu'une interface reçoit une adresse IP et passe à l'état actif (<em>up/up</em>), le routeur ajoute automatiquement le réseau correspondant. RT-GRE-01 connaît ainsi 10.20.20.0/24 et 10.255.0.0/30 sans aucune configuration de routage.</li>
  <li><strong>Routes locales</strong> (code <code>L</code>) : depuis IOS 15, chaque adresse IP du routeur apparaît aussi sous forme d'une route /32 vers lui-même. Elle sert à reconnaître les paquets qui lui sont destinés (une session SSH d'administration, un ping vers sa passerelle).</li>
  <li><strong>Routes statiques</strong> (code <code>S</code>) : saisies à la main par l'administrateur avec la commande <code>ip route</code> (voir m08-c02).</li>
  <li><strong>Routes dynamiques</strong> : apprises auprès des routeurs voisins par un protocole de routage, par exemple <code>O</code> pour OSPF (voir m08-c04), <code>D</code> pour EIGRP, <code>R</code> pour RIP, <code>B</code> pour BGP.</li>
  <li><strong>Route par défaut</strong> : le préfixe 0.0.0.0/0, utilisé quand aucune route plus précise ne correspond. Sur Cisco, elle est marquée d'un astérisque (<code>S*</code> pour une route par défaut statique, <code>O*E2</code> pour une route par défaut apprise par OSPF). Le routeur l'appelle « passerelle de dernier recours » (<em>gateway of last resort</em>).</li>
</ul>

<h3>Lire show ip route</h3>
<p>Voici la table de routage de RT-SIE-01, telle qu'elle se présente une fois les routes statiques du chapitre m08-c02 configurées :</p>
<pre class="terminal">RT-SIE-01#show ip route
Codes: L - local, C - connected, S - static, R - RIP, M - mobile, B - BGP
       D - EIGRP, EX - EIGRP external, O - OSPF, IA - OSPF inter area
       N1 - OSPF NSSA external type 1, N2 - OSPF NSSA external type 2
       E1 - OSPF external type 1, E2 - OSPF external type 2
       i - IS-IS, su - IS-IS summary, L1 - IS-IS level-1, L2 - IS-IS level-2
       ia - IS-IS inter area, * - candidate default, U - per-user static route
       o - ODR, P - periodic downloaded static route, H - NHRP, l - LISP
       + - replicated route, % - next hop override

Gateway of last resort is 10.255.0.6 to network 0.0.0.0

S*    0.0.0.0/0 [1/0] via 10.255.0.6
      10.0.0.0/8 is variably subnetted, 15 subnets, 4 masks
C        10.10.10.0/24 is directly connected, GigabitEthernet0/0.10
L        10.10.10.254/32 is directly connected, GigabitEthernet0/0.10
C        10.10.20.0/24 is directly connected, GigabitEthernet0/0.20
L        10.10.20.254/32 is directly connected, GigabitEthernet0/0.20
C        10.10.30.0/24 is directly connected, GigabitEthernet0/0.30
L        10.10.30.254/32 is directly connected, GigabitEthernet0/0.30
C        10.10.40.0/24 is directly connected, GigabitEthernet0/0.40
L        10.10.40.254/32 is directly connected, GigabitEthernet0/0.40
C        10.10.99.0/24 is directly connected, GigabitEthernet0/0.99
L        10.10.99.254/32 is directly connected, GigabitEthernet0/0.99
S        10.20.0.0/16 [1/0] via 10.255.0.2
C        10.255.0.0/30 is directly connected, GigabitEthernet0/1
L        10.255.0.1/32 is directly connected, GigabitEthernet0/1
C        10.255.0.4/30 is directly connected, GigabitEthernet0/2
L        10.255.0.5/32 is directly connected, GigabitEthernet0/2</pre>
<p>Apprenez à lire chaque partie :</p>
<ul>
  <li><strong>La légende</strong> (<code>Codes:</code>) rappelle la signification des lettres en tête de ligne. Elle est longue mais toujours identique ; on la saute rapidement.</li>
  <li><strong>Gateway of last resort is 10.255.0.6</strong> : une route par défaut existe ; tout ce qui n'a pas de route plus précise part vers le pare-feu FW-SIE-01. Si aucune route par défaut n'est configurée, la ligne devient <code>Gateway of last resort is not set</code> et les paquets sans route sont détruits.</li>
  <li><strong>10.0.0.0/8 is variably subnetted, 15 subnets, 4 masks</strong> : une ligne de regroupement (et non une route) qui annonce que les quinze entrées suivantes sont des sous-réseaux de 10.0.0.0/8, avec quatre longueurs de masque différentes (/16, /24, /30 et /32).</li>
  <li><strong>[1/0]</strong> : entre crochets, la distance administrative puis la métrique. <code>[1/0]</code> se lit « distance 1 (statique), métrique 0 ». Une route OSPF afficherait par exemple <code>[110/2]</code>.</li>
  <li><strong>via 10.255.0.2</strong> : l'adresse du prochain saut. Pour une route connectée, on lit à la place <code>is directly connected</code> suivi du nom de l'interface.</li>
</ul>
<p>Pour savoir quelle route sera utilisée pour une adresse précise, inutile de faire le calcul de tête : demandez-le au routeur.</p>
<pre class="terminal">RT-SIE-01#show ip route 10.20.20.15
Routing entry for 10.20.0.0/16
  Known via "static", distance 1, metric 0
  Routing Descriptor Blocks:
  * 10.255.0.2
      Route metric is 0, traffic share count is 1</pre>
<p>Le routeur a appliqué lui-même la correspondance la plus longue : l'entrée retenue pour 10.20.20.15 est la route statique 10.20.0.0/16. Les variantes <code>show ip route static</code>, <code>show ip route connected</code> ou <code>show ip route ospf</code> filtrent l'affichage par origine.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Sur une table de plusieurs centaines de lignes, combinez l'affichage avec un filtre : <code>show ip route | include 10.20</code> n'affiche que les lignes qui contiennent « 10.20 ». La commande <code>show ip route summary</code> donne le nombre de routes par origine, utile pour vérifier d'un coup d'œil qu'un protocole dynamique a bien appris ses routes.</p></div>

<h2>4. La table de routage d'un poste ou d'un serveur</h2>
<p>Les hôtes aussi ont une table de routage, simplement beaucoup plus courte. On la consulte lorsqu'un poste « ne sort pas » ou lorsqu'un serveur possède plusieurs cartes réseau.</p>
<h3>Sous Windows</h3>
<p>La commande historique <code>route print</code> affiche les tables IPv4 et IPv6 ; l'option <code>-4</code> limite l'affichage à IPv4. Extrait sur le poste PC-SIE-012 :</p>
<pre class="terminal">C:&#92;&gt;route print -4
(liste des interfaces omise)
IPv4 Table de routage
===========================================================================
Itinéraires actifs :
Destination réseau    Masque réseau  Adr. passerelle   Adr. interface Métrique
          0.0.0.0          0.0.0.0     10.10.20.254    10.10.20.112     25
        10.10.20.0    255.255.255.0         On-link      10.10.20.112    281
      10.10.20.112  255.255.255.255         On-link      10.10.20.112    281
      10.10.20.255  255.255.255.255         On-link      10.10.20.112    281
        127.0.0.0        255.0.0.0         On-link         127.0.0.1    331
        127.0.0.1  255.255.255.255         On-link         127.0.0.1    331
  127.255.255.255  255.255.255.255         On-link         127.0.0.1    331
        224.0.0.0        240.0.0.0         On-link         127.0.0.1    331
        224.0.0.0        240.0.0.0         On-link      10.10.20.112    281
  255.255.255.255  255.255.255.255         On-link         127.0.0.1    331
  255.255.255.255  255.255.255.255         On-link      10.10.20.112    281
===========================================================================
Itinéraires persistants :
  Aucun</pre>
<p>La première ligne est la route par défaut : destination 0.0.0.0, masque 0.0.0.0, passerelle 10.10.20.254. La mention <code>On-link</code> signifie « directement joignable, sans passerelle » : c'est l'équivalent d'une route connectée. Les autres lignes concernent le bouclage local (127.0.0.0/8), la diffusion et la multidiffusion (224.0.0.0/4). La colonne Métrique additionne la métrique de la route et celle de l'interface ; quand deux routes par défaut existent (carte filaire et Wi-Fi, ou client VPN), Windows choisit la plus faible.</p>
<p>En PowerShell, <code>Get-NetRoute</code> fournit la même information sous forme d'objets, plus faciles à filtrer :</p>
<pre><code class="lang-powershell"># Toutes les routes IPv4
Get-NetRoute -AddressFamily IPv4

# Seulement la ou les routes par défaut
Get-NetRoute -DestinationPrefix 0.0.0.0/0

# Quelle route et quelle adresse source pour une destination donnée ?
Find-NetRoute -RemoteIPAddress 10.20.20.10</code></pre>
<pre class="terminal">PS C:&#92;&gt; Get-NetRoute -DestinationPrefix 0.0.0.0/0

ifIndex DestinationPrefix NextHop      RouteMetric ifMetric PolicyStore
------- ----------------- -------      ----------- -------- -----------
12      0.0.0.0/0         10.10.20.254           0 25       ActiveStore</pre>

<h3>Sous Linux</h3>
<p>La commande <code>ip route</code> (forme abrégée <code>ip r</code>) remplace l'ancienne commande <code>route -n</code>, issue du paquet <code>net-tools</code> désormais obsolète. Sur SRV-LNX01 (Debian 13) :</p>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ ip route
default via 10.10.10.254 dev ens18 onlink
10.10.10.0/24 dev ens18 proto kernel scope link src 10.10.10.30
adm.dupont@SRV-LNX01:~$ ip route get 10.20.20.10
10.20.20.10 via 10.10.10.254 dev ens18 src 10.10.10.30 uid 1000
    cache</pre>
<p>La ligne <code>default via</code> est la route par défaut ; la ligne <code>proto kernel scope link</code> est le réseau directement connecté, ajouté automatiquement par le noyau. La commande <code>ip route get</code> est précieuse : elle indique la route, l'interface et l'adresse source que le noyau utilisera réellement pour une destination. Le détail de la ligne par défaut (mot <code>onlink</code>, mention <code>proto static</code> ou <code>proto dhcp</code>) varie selon l'outil qui a configuré le réseau (ifupdown, NetworkManager, systemd-networkd).</p>
<div class="callout cas"><strong>Cas réel</strong><p>Dans une entreprise de négoce, un serveur de sauvegarde Linux possède deux cartes réseau : l'une dans le VLAN des serveurs, l'autre dans un réseau dédié au stockage. Après une intervention, le serveur n'est plus joignable depuis les postes, alors qu'il répond depuis son propre VLAN. <code>ip route</code> révèle deux lignes <code>default via</code>, une par carte : un fichier de configuration recopié a ajouté une passerelle sur la carte de stockage, et celle-ci a pris le dessus. Les réponses partent par le mauvais réseau et n'atteignent jamais les postes. La règle de bonne pratique : <strong>une seule passerelle par défaut par machine</strong> ; les autres réseaux s'atteignent, si nécessaire, par des routes statiques précises (voir m08-c02).</p></div>

<h2>5. Le trajet d'un paquet de bout en bout</h2>
<h3>Ce qui change et ce qui ne change pas</h3>
<p>Suivons un paquet envoyé par PC-SIE-012 (10.10.20.112, VLAN 20 du siège) au poste PC-GRE-003 (10.20.20.13, agence de Grenoble). Il traverse trois réseaux : le VLAN 20 du siège, la liaison inter-sites et le réseau de l'agence.</p>
<figure class="schema">
  <svg viewBox="0 0 680 330" role="img" aria-label="Trajet d'un paquet de PC-SIE-012 vers PC-GRE-003 à travers RT-SIE-01 et RT-GRE-01 : les adresses MAC changent à chaque réseau, les adresses IP restent identiques">
    <rect class="s-box" x="10" y="40" width="110" height="56" rx="8"/>
    <text class="s-text" x="65" y="64" text-anchor="middle">PC-SIE-012</text>
    <text class="s-small" x="65" y="82" text-anchor="middle">10.10.20.112</text>
    <rect class="s-accent" x="200" y="40" width="110" height="56" rx="8"/>
    <text class="s-text" x="255" y="64" text-anchor="middle">RT-SIE-01</text>
    <text class="s-small" x="255" y="82" text-anchor="middle">.254 / 10.255.0.1</text>
    <rect class="s-accent" x="390" y="40" width="110" height="56" rx="8"/>
    <text class="s-text" x="445" y="64" text-anchor="middle">RT-GRE-01</text>
    <text class="s-small" x="445" y="82" text-anchor="middle">10.255.0.2 / .254</text>
    <rect class="s-box" x="560" y="40" width="110" height="56" rx="8"/>
    <text class="s-text" x="615" y="64" text-anchor="middle">PC-GRE-003</text>
    <text class="s-small" x="615" y="82" text-anchor="middle">10.20.20.13</text>
    <path class="s-line-accent" d="M120 68 H200 M310 68 H390 M500 68 H560"/>
    <text class="s-small" x="160" y="28" text-anchor="middle">VLAN 20</text>
    <text class="s-small" x="350" y="28" text-anchor="middle">10.255.0.0/30</text>
    <text class="s-small" x="530" y="28" text-anchor="middle">10.20.20.0/24</text>
    <rect class="s-warm" x="70" y="130" width="180" height="150" rx="6"/>
    <text class="s-title" x="160" y="152" text-anchor="middle">Trame 1</text>
    <text class="s-small" x="160" y="176" text-anchor="middle">MAC src : PC-SIE-012</text>
    <text class="s-small" x="160" y="194" text-anchor="middle">MAC dst : RT-SIE-01 (G0/0)</text>
    <text class="s-small" x="160" y="222" text-anchor="middle">IP src : 10.10.20.112</text>
    <text class="s-small" x="160" y="240" text-anchor="middle">IP dst : 10.20.20.13</text>
    <text class="s-small" x="160" y="264" text-anchor="middle">TTL : 128</text>
    <rect class="s-warm" x="260" y="130" width="180" height="150" rx="6"/>
    <text class="s-title" x="350" y="152" text-anchor="middle">Trame 2</text>
    <text class="s-small" x="350" y="176" text-anchor="middle">MAC src : RT-SIE-01 (G0/1)</text>
    <text class="s-small" x="350" y="194" text-anchor="middle">MAC dst : RT-GRE-01 (G0/1)</text>
    <text class="s-small" x="350" y="222" text-anchor="middle">IP src : 10.10.20.112</text>
    <text class="s-small" x="350" y="240" text-anchor="middle">IP dst : 10.20.20.13</text>
    <text class="s-small" x="350" y="264" text-anchor="middle">TTL : 127</text>
    <rect class="s-warm" x="450" y="130" width="180" height="150" rx="6"/>
    <text class="s-title" x="540" y="152" text-anchor="middle">Trame 3</text>
    <text class="s-small" x="540" y="176" text-anchor="middle">MAC src : RT-GRE-01 (G0/0)</text>
    <text class="s-small" x="540" y="194" text-anchor="middle">MAC dst : PC-GRE-003</text>
    <text class="s-small" x="540" y="222" text-anchor="middle">IP src : 10.10.20.112</text>
    <text class="s-small" x="540" y="240" text-anchor="middle">IP dst : 10.20.20.13</text>
    <text class="s-small" x="540" y="264" text-anchor="middle">TTL : 126</text>
    <path class="s-line" d="M160 96 V130 M350 96 V130 M530 96 V130"/>
    <text class="s-small" x="340" y="315" text-anchor="middle">Les adresses MAC changent sur chaque réseau ; les adresses IP restent identiques de bout en bout.</text>
  </svg>
  <figcaption>Chaque routeur retire l'en-tête Ethernet reçu et en construit un nouveau pour le réseau suivant ; le paquet IP traverse intact, hormis le TTL, décrémenté à chaque saut (et la somme de contrôle de l'en-tête, recalculée en conséquence).</figcaption>
</figure>
<ol>
  <li><strong>Sur PC-SIE-012</strong> : 10.20.20.13 n'est pas dans 10.10.20.0/24. Le poste résout par ARP l'adresse MAC de sa passerelle 10.10.20.254 et lui envoie la trame. Adresse IP de destination : 10.20.20.13 ; adresse MAC de destination : celle du routeur. Le commutateur du siège ajoute l'étiquette 802.1Q du VLAN 20 sur le trunk qui mène au routeur (voir m07-c03).</li>
  <li><strong>Sur RT-SIE-01</strong> : le routeur reconnaît sa propre adresse MAC, retire l'en-tête Ethernet, lit l'adresse IP de destination et consulte sa table. La correspondance la plus longue désigne 10.20.0.0/16 via 10.255.0.2. Il décrémente le TTL, résout par ARP l'adresse MAC de 10.255.0.2 et émet une nouvelle trame sur <code>GigabitEthernet0/1</code>, avec sa propre MAC en source.</li>
  <li><strong>Sur RT-GRE-01</strong> : même travail. 10.20.20.13 appartient au réseau directement connecté 10.20.20.0/24 : le routeur résout par ARP la MAC de PC-GRE-003 et lui livre le paquet.</li>
</ol>
<p>Retenez la règle d'or : <strong>les adresses MAC n'ont de sens que sur un seul réseau et sont réécrites à chaque saut ; les adresses IP source et destination restent identiques de bout en bout</strong>. La seule exception courante est la traduction d'adresses (NAT, voir m06-c05) : lorsqu'un poste du siège sort sur Internet, FW-SIE-01 remplace l'adresse source privée par l'adresse publique 203.0.113.10.</p>
<div class="callout info"><strong>À savoir</strong><p>La réponse de PC-GRE-003 fait le chemin inverse et doit, elle aussi, trouver une route : RT-GRE-01 doit savoir joindre 10.10.20.0/24. Un routage qui ne fonctionne que dans un sens est l'une des pannes les plus fréquentes : le ping part, arrive, mais la réponse se perd au retour. Pensez toujours « aller <strong>et</strong> retour ».</p></div>

<h3>Le TTL, garde-fou contre les boucles</h3>
<p>Le champ TTL (<em>Time To Live</em>) de l'en-tête IPv4 est fixé par l'émetteur (128 par défaut sous Windows, 64 sous Linux, 255 sur la plupart des routeurs Cisco) et décrémenté de 1 par chaque routeur traversé. Quand un routeur le fait tomber à 0, il détruit le paquet et renvoie à l'émetteur un message ICMP « délai dépassé » (<em>Time Exceeded</em>, type 11). Sans ce mécanisme, un paquet pris dans une boucle de routage (deux routeurs qui se renvoient mutuellement un préfixe) tournerait indéfiniment. En IPv6, le même rôle est joué par le champ <em>Hop Limit</em>.</p>
<p>Le TTL observé dans une réponse donne aussi un indice : une réponse à un ping reçue avec <code>TTL=126</code> provient probablement d'une machine Windows située à deux routeurs de distance (128 moins 2).</p>

<h2>6. Suivre le chemin : traceroute et tracert</h2>
<h3>Le principe</h3>
<p>Les outils <code>tracert</code> (Windows) et <code>traceroute</code> (Linux, Cisco) exploitent astucieusement le TTL. Ils envoient une première série de paquets avec un TTL de 1 : le premier routeur le fait tomber à 0 et renvoie un « délai dépassé », ce qui révèle son adresse. Puis une série avec un TTL de 2, qui révèle le deuxième routeur, et ainsi de suite jusqu'à la destination. Chaque ligne affiche le numéro du saut, trois temps de réponse et l'adresse du routeur.</p>
<p>Les implémentations diffèrent : <code>tracert</code> sous Windows envoie des requêtes d'écho ICMP ; <code>traceroute</code> sous Linux et sur Cisco envoie par défaut des datagrammes UDP vers des ports élevés (option <code>-I</code> pour utiliser ICMP sous Linux). Un pare-feu peut donc laisser passer l'un et bloquer l'autre.</p>
<pre class="terminal">C:&#92;&gt;tracert -d 10.20.20.13

Détermination de l'itinéraire vers 10.20.20.13 avec un maximum de 30 sauts.

  1    &lt;1 ms    &lt;1 ms    &lt;1 ms  10.10.20.254
  2     1 ms     1 ms     1 ms  10.255.0.2
  3     2 ms     1 ms     1 ms  10.20.20.13

Itinéraire déterminé.</pre>
<p>L'option <code>-d</code> évite la résolution DNS inverse de chaque adresse, qui ralentit énormément l'affichage quand elle échoue. Le premier saut est la passerelle du poste, le deuxième l'interface de RT-GRE-01 côté liaison, le troisième la destination. Remarquez que chaque routeur répond en général avec l'adresse de l'interface <strong>par laquelle le paquet est entré</strong> (plus exactement, celle de l'interface par laquelle il renvoie sa réponse, qui est la même quand le chemin est symétrique) (ici 10.255.0.2 et non 10.20.20.254).</p>
<p>Sur un routeur Cisco, la commande s'appelle <code>traceroute</code> :</p>
<pre class="terminal">RT-SIE-01#traceroute 10.20.20.13
Type escape sequence to abort.
Tracing the route to 10.20.20.13
VRF info: (vrf in name/id, vrf out name/id)
  1 10.255.0.2 1 msec 0 msec 1 msec
  2 10.20.20.13 1 msec 1 msec 1 msec</pre>

<h3>Interpréter les étoiles</h3>
<p>Une ligne <code>*    *    *    Délai d'attente de la demande dépassé.</code> signifie qu'aucune réponse n'est revenue pour ce saut. Deux cas sont à distinguer :</p>
<ul>
  <li>des étoiles sur un saut intermédiaire, mais la destination finale répond : un routeur du chemin ne renvoie simplement pas de messages ICMP (choix de sécurité fréquent chez les opérateurs). Ce n'est pas une panne ;</li>
  <li>des étoiles à partir d'un saut donné jusqu'à la fin : le paquet ne va pas plus loin. Le dernier routeur qui a répondu est le dernier point connu du chemin ; le problème se situe juste après lui (route manquante, lien coupé, filtrage) ou sur le chemin du retour.</li>
</ul>
<div class="callout cas"><strong>Cas réel</strong><p>Un lundi matin, l'agence d'un transporteur régional signale que l'application de gestion des expéditions, hébergée au siège, ne répond plus. Les postes de l'agence naviguent pourtant sur Internet. Le technicien lance <code>tracert -d</code> depuis un poste de l'agence vers le serveur : le saut 1 (passerelle de l'agence) répond, puis plus rien. Sur le routeur de l'agence, <code>show ip route</code> montre que la route vers le réseau du siège a disparu : l'interface de la liaison inter-sites est tombée pendant le week-end lors d'une intervention de l'opérateur, et la route statique qui en dépendait a été retirée de la table. Internet fonctionnait encore, car l'agence disposait de sa propre sortie. Le rétablissement du lien par l'opérateur a suffi ; l'entreprise a ensuite ajouté une route de secours flottante passant par un tunnel VPN (voir m08-c02). Ce cas montre la complémentarité des outils : <code>tracert</code> localise la panne, la table de routage l'explique.</p></div>

<h2>7. Méthode de diagnostic d'un problème de routage</h2>
<p>Face à « je n'arrive pas à joindre telle machine d'un autre réseau », procédez du plus proche au plus lointain :</p>
<ol>
  <li><strong>Configuration du poste</strong> : adresse, masque et passerelle corrects (<code>ipconfig</code>, <code>ip address</code> et <code>ip route</code>).</li>
  <li><strong>Joignabilité de la passerelle</strong> : <code>ping 10.10.20.254</code>. Si la passerelle ne répond pas, le problème est local (câble, VLAN, port de commutateur, sous-interface du routeur).</li>
  <li><strong>Chemin</strong> : <code>tracert -d</code> vers la destination pour repérer le dernier saut qui répond.</li>
  <li><strong>Table de routage</strong> du dernier routeur qui répond : existe-t-il une route vers la destination (<code>show ip route &lt;adresse&gt;</code>) ?</li>
  <li><strong>Chemin du retour</strong> : le routeur de l'autre côté connaît-il le réseau de l'émetteur ? La machine de destination a-t-elle la bonne passerelle ?</li>
  <li><strong>Filtrage</strong> : une liste de contrôle d'accès (voir m08-c05) ou un pare-feu bloque-t-il le flux ?</li>
</ol>
<p>Cette démarche, qui suit les couches du modèle OSI, est approfondie dans le chapitre m15-c02 consacré au dépannage réseau couche par couche.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Quand un ping vers une machine distante échoue, testez aussi le ping <strong>depuis le routeur</strong> en précisant l'adresse source (ping étendu, voir m08-c02). Un ping émis depuis le routeur avec sa propre adresse de liaison peut réussir alors que les postes échouent : cela révèle presque toujours une route de retour manquante vers le réseau des postes.</p></div>

<h2>Conclusion</h2>
<p>Un routeur relie des réseaux IP différents et choisit pour chaque paquet une route dans sa table, selon la règle de la correspondance la plus longue ; la distance administrative ne départage que des routes vers un même préfixe, et la métrique des chemins issus d'un même protocole. Les hôtes, eux, se contentent le plus souvent d'une passerelle par défaut. De saut en saut, les adresses MAC sont réécrites tandis que les adresses IP restent inchangées, sauf traduction d'adresses, et le TTL protège le réseau contre les boucles. Avec <code>show ip route</code>, <code>route print</code>, <code>ip route</code> et <code>tracert</code>, vous disposez des outils de lecture indispensables. Le chapitre suivant (m08-c02) vous apprend à écrire vous-même des routes, en configurant le routage statique entre le siège et l'agence de Transports Durand.</p>
`,
  resume: [
    "Un routeur relie des réseaux IP différents, choisit une route pour chaque paquet et ne transmet pas les diffusions.",
    "Un hôte envoie directement les paquets destinés à son propre réseau et confie tous les autres à sa passerelle par défaut, qui doit appartenir à son réseau.",
    "La route retenue est celle dont le préfixe est le plus long parmi celles qui contiennent la destination (longest prefix match).",
    "La distance administrative (connectée 0, statique 1, OSPF 110, RIP 120) départage des routes vers le même préfixe apprises de sources différentes ; la métrique départage les chemins d'un même protocole.",
    "Dans show ip route : C connectée, L adresse locale /32, S statique, O OSPF, astérisque pour la route par défaut ; [AD/métrique] entre crochets.",
    "La route par défaut 0.0.0.0/0 est la passerelle de dernier recours ; sans elle, les paquets sans route sont détruits.",
    "Sur les hôtes : route print et Get-NetRoute sous Windows, ip route et ip route get sous Linux ; une seule passerelle par défaut par machine.",
    "À chaque saut, les adresses MAC sont réécrites ; les adresses IP restent identiques de bout en bout, sauf NAT.",
    "Chaque routeur décrémente le TTL ; à 0, le paquet est détruit et un ICMP Time Exceeded est renvoyé : c'est le principe de traceroute et tracert.",
    "Un routage doit fonctionner dans les deux sens : vérifiez toujours la route de retour."
  ],
  glossaire: [
    { terme: "Routeur", definition: "Équipement de couche 3 qui relie des réseaux IP différents et achemine les paquets selon sa table de routage." },
    { terme: "Passerelle par défaut", definition: "Adresse IP du routeur de son réseau, à laquelle un hôte confie tous les paquets destinés à d'autres réseaux." },
    { terme: "Table de routage", definition: "Liste des réseaux connus d'un routeur ou d'un hôte, avec pour chacun l'interface de sortie ou le prochain saut." },
    { terme: "Prochain saut", definition: "Next hop : adresse IP du routeur voisin auquel le paquet est confié pour se rapprocher de sa destination." },
    { terme: "Correspondance la plus longue", definition: "Longest prefix match : règle qui choisit, parmi les routes contenant la destination, celle dont le préfixe est le plus long." },
    { terme: "Route connectée", definition: "Route ajoutée automatiquement pour le réseau d'une interface active configurée avec une adresse IP (code C chez Cisco)." },
    { terme: "Route locale", definition: "Route /32 vers une adresse IP du routeur lui-même, affichée avec le code L depuis IOS 15." },
    { terme: "Route par défaut", definition: "Route vers le préfixe 0.0.0.0/0, utilisée lorsqu'aucune route plus précise ne correspond ; passerelle de dernier recours." },
    { terme: "Distance administrative", definition: "Note de confiance de 0 à 255 attribuée à chaque origine de route ; la plus faible l'emporte pour un même préfixe." },
    { terme: "Métrique", definition: "Valeur propre à un protocole de routage qui mesure le coût d'un chemin (sauts pour RIP, coût pour OSPF)." },
    { terme: "TTL", definition: "Time To Live : champ de l'en-tête IPv4 décrémenté à chaque routeur ; le paquet est détruit quand il atteint 0 (Hop Limit en IPv6)." },
    { terme: "Traceroute", definition: "Outil qui révèle les routeurs d'un chemin en envoyant des paquets de TTL croissant (tracert sous Windows)." },
    { terme: "ICMP Time Exceeded", definition: "Message ICMP de type 11 renvoyé par un routeur qui détruit un paquet dont le TTL est tombé à 0." },
    { terme: "ECMP", definition: "Equal-Cost Multi-Path : répartition du trafic entre plusieurs chemins de même métrique vers un même préfixe." }
  ],
  videos: [
    { type: "chaine", titre: "Formip", detail: "Cours réseau en français orientés certification Cisco : rechercher ses vidéos sur le routage et la table de routage." },
    { type: "recherche", titre: "table de routage explication show ip route cisco", detail: "Lecture commentée d'une table de routage Cisco : codes, distance administrative, métrique." },
    { type: "recherche", titre: "longest prefix match routage explication français", detail: "Exemples de choix de route selon la longueur du préfixe." },
    { type: "recherche", titre: "trajet d'un paquet routeur adresse MAC adresse IP encapsulation", detail: "Animation du changement des adresses MAC à chaque saut, adresses IP conservées." },
    { type: "recherche", titre: "tracert traceroute TTL fonctionnement", detail: "Explication du rôle du TTL et des messages ICMP Time Exceeded dans traceroute." }
  ]
});

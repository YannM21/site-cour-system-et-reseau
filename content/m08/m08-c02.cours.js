COURSE.registerChapter({
  id: "m08-c02",
  objectifs: [
    "Configurer des routes statiques et une route par défaut sur un routeur Cisco avec la commande ip route",
    "Choisir entre prochain saut, interface de sortie et forme complète selon le type de liaison",
    "Mettre en place une route flottante de secours en jouant sur la distance administrative, et en connaître les limites",
    "Vérifier une configuration statique avec show ip route, le ping étendu et traceroute, dans les deux sens",
    "Ajouter une route statique persistante sur un serveur Windows et sur un serveur Linux",
    "Prévenir les boucles de routage grâce à la route de résumé vers Null0"
  ],
  prerequis: [
    "Chapitre m08-c01 : principes du routage et lecture de la table de routage",
    "Chapitre m06-c04 : VLSM, plan d'adressage et agrégation de routes",
    "Chapitre m07-c02 : configuration de base d'un équipement Cisco IOS (modes, enregistrement de la configuration)"
  ],
  cours: `
<h2>Introduction : écrire soi-même la table de routage</h2>
<p>Le chapitre m08-c01 vous a appris à <strong>lire</strong> une table de routage : la route retenue est celle dont le préfixe est le plus long, la distance administrative départage des routes vers un même préfixe apprises de sources différentes, et chaque ligne de <code>show ip route</code> indique l'origine, la distance, la métrique et le prochain saut. Ce chapitre vous apprend à <strong>écrire</strong> des routes. Une route statique (<em>static route</em>) est une entrée que l'administrateur saisit lui-même : le routeur ne la découvre pas, ne la vérifie pas auprès de ses voisins et ne la modifie jamais de sa propre initiative.</p>
<p>Le routage statique reste omniprésent dans les PME, les agences et les liaisons vers Internet. Il est simple, prévisible et ne consomme ni bande passante ni processeur. Il a en revanche un défaut majeur : il ne s'adapte pas. Si un lien tombe sans que l'interface du routeur ne passe à l'état inactif, la route statique continue d'envoyer le trafic vers un trou noir. Savoir où s'arrête le routage statique, et quand passer au routage dynamique (m08-c04), fait partie du métier.</p>
<p>Fil rouge du chapitre : vous allez configurer le routage entre le siège de Transports Durand à Lyon et l'agence de Grenoble, puis la sortie vers Internet par le pare-feu FW-SIE-01, et enfin une liaison de secours. La topologie est celle fixée en m08-c01.</p>

<h2>1. Statique ou dynamique : choisir en connaissance de cause</h2>
<table>
  <thead><tr><th>Critère</th><th>Routage statique</th><th>Routage dynamique (OSPF, m08-c04)</th></tr></thead>
  <tbody>
    <tr><td>Configuration</td><td>Une ligne par réseau distant, sur chaque routeur concerné</td><td>Quelques lignes par routeur, quel que soit le nombre de réseaux</td></tr>
    <tr><td>Adaptation aux pannes</td><td>Aucune, sauf si l'interface de sortie tombe</td><td>Automatique, en quelques secondes</td></tr>
    <tr><td>Ressources consommées</td><td>Nulles</td><td>Messages périodiques, calcul, mémoire</td></tr>
    <tr><td>Prévisibilité</td><td>Totale : le chemin est celui que vous avez écrit</td><td>Le chemin dépend des coûts et de l'état du réseau</td></tr>
    <tr><td>Sécurité</td><td>Aucune annonce échangée</td><td>Annonces à protéger (interfaces passives, authentification)</td></tr>
    <tr><td>Domaine d'usage</td><td>Petits réseaux, réseaux terminaux, route par défaut vers Internet, secours</td><td>Réseaux à plusieurs chemins, croissance fréquente</td></tr>
  </tbody>
</table>
<p>Un <strong>réseau terminal</strong> (<em>stub network</em>) n'a qu'une seule sortie : c'est le cas de l'agence de Grenoble, qui ne joint le reste du monde qu'à travers le siège. Pour un tel réseau, une route par défaut statique est la solution la plus simple et la plus robuste : il n'existe de toute façon aucun autre chemin à découvrir.</p>
<div class="callout info"><strong>À savoir</strong><p>Les deux approches se combinent très souvent. Dans un réseau routé par OSPF, la route par défaut vers le fournisseur d'accès est presque toujours une route statique, ensuite annoncée aux autres routeurs par le protocole dynamique (commande <code>default-information originate</code>, voir m08-c04).</p></div>

<h2>2. La commande ip route</h2>
<h3>Syntaxe générale</h3>
<p>Une route statique IPv4 se configure en mode de configuration globale :</p>
<pre><code class="lang-cisco">ip route &lt;réseau&gt; &lt;masque&gt; &lt;prochain-saut | interface-de-sortie [prochain-saut]&gt; [distance]</code></pre>
<ul>
  <li><strong>réseau et masque</strong> : le préfixe de destination, avec un masque en notation décimale pointée (et non en CIDR). L'adresse doit être une adresse de réseau cohérente avec le masque ;</li>
  <li><strong>prochain saut</strong> : l'adresse IP du routeur voisin, qui doit appartenir à un réseau directement connecté (ou être elle-même joignable par une autre route) ;</li>
  <li><strong>interface de sortie</strong> : le nom de l'interface par laquelle le paquet doit sortir ;</li>
  <li><strong>distance</strong> : facultative, de 1 à 255. Sans précision, une route statique a une distance administrative de 1.</li>
</ul>
<p>Pour supprimer une route, on reprend exactement la même ligne précédée de <code>no</code>. La route vers 10.20.0.0/16 s'écrit donc <code>ip route 10.20.0.0 255.255.0.0 10.255.0.2</code> et se supprime par <code>no ip route 10.20.0.0 255.255.0.0 10.255.0.2</code>.</p>

<h3>Trois façons de désigner le chemin</h3>
<table>
  <thead><tr><th>Forme</th><th>Exemple</th><th>Comportement</th><th>Usage recommandé</th></tr></thead>
  <tbody>
    <tr><td>Prochain saut</td><td><code>ip route 10.20.0.0 255.255.0.0 10.255.0.2</code></td><td>Route <strong>récursive</strong> : le routeur cherche ensuite dans sa table comment joindre 10.255.0.2 pour en déduire l'interface de sortie</td><td>Cas général sur Ethernet</td></tr>
    <tr><td>Interface de sortie</td><td><code>ip route 10.20.0.0 255.255.0.0 Serial0/0/0</code></td><td>Le réseau apparaît comme « directement connecté » à cette interface ; aucune recherche récursive</td><td>Liaisons point à point uniquement (série)</td></tr>
    <tr><td>Forme complète</td><td><code>ip route 10.20.0.0 255.255.0.0 GigabitEthernet0/1 10.255.0.2</code></td><td>Interface et prochain saut imposés ; la route disparaît si l'interface tombe</td><td>Ethernet quand on veut lier explicitement la route à une interface</td></tr>
  </tbody>
</table>
<div class="callout warn"><strong>Piège : l'interface de sortie seule sur Ethernet</strong><p>Sur une liaison série point à point, il n'y a qu'un seul équipement au bout du câble : désigner l'interface suffit. Sur Ethernet, en revanche, une route du type <code>ip route 0.0.0.0 0.0.0.0 GigabitEthernet0/2</code> fait croire au routeur que <strong>toutes</strong> les adresses d'Internet sont directement connectées. Pour chaque destination, il émet une requête ARP sur le segment et compte sur le mécanisme de proxy ARP du voisin pour obtenir une réponse. La table ARP gonfle, le processeur s'emballe, et le fonctionnement cesse dès que le voisin désactive le proxy ARP, ce qui est la configuration recommandée sur un pare-feu. Sur Ethernet, utilisez toujours le prochain saut ou la forme complète.</p></div>

<h2>3. Mise en œuvre chez Transports Durand</h2>
<h3>La topologie</h3>
<figure class="schema">
  <svg viewBox="0 0 680 320" role="img" aria-label="Topologie de routage de Transports Durand : réseaux du siège derrière RT-SIE-01, liaison inter-sites vers RT-GRE-01 et l'agence, pare-feu FW-SIE-01 vers Internet, liaison de secours série en pointillés">
    <rect class="s-box" x="10" y="30" width="150" height="110" rx="8"/>
    <text class="s-title" x="85" y="52" text-anchor="middle">Siège (Lyon)</text>
    <text class="s-small" x="85" y="74" text-anchor="middle">VLAN 10 : 10.10.10.0/24</text>
    <text class="s-small" x="85" y="90" text-anchor="middle">VLAN 20 : 10.10.20.0/24</text>
    <text class="s-small" x="85" y="106" text-anchor="middle">VLAN 30, 40, 99</text>
    <text class="s-small" x="85" y="124" text-anchor="middle">passerelles en .254</text>
    <rect class="s-accent" x="215" y="55" width="120" height="60" rx="8"/>
    <text class="s-text" x="275" y="80" text-anchor="middle">RT-SIE-01</text>
    <text class="s-small" x="275" y="98" text-anchor="middle">Cisco 2911</text>
    <rect class="s-accent" x="430" y="55" width="120" height="60" rx="8"/>
    <text class="s-text" x="490" y="80" text-anchor="middle">RT-GRE-01</text>
    <text class="s-small" x="490" y="98" text-anchor="middle">Cisco 2911</text>
    <rect class="s-box" x="580" y="45" width="90" height="80" rx="8"/>
    <text class="s-title" x="625" y="72" text-anchor="middle">Agence</text>
    <text class="s-small" x="625" y="92" text-anchor="middle">10.20.20.0/24</text>
    <text class="s-small" x="625" y="108" text-anchor="middle">GW .254</text>
    <path class="s-line" d="M160 85 H215"/>
    <text class="s-small" x="188" y="78" text-anchor="middle">G0/0</text>
    <path class="s-line-accent" d="M335 75 H430"/>
    <text class="s-small" x="382" y="66" text-anchor="middle">10.255.0.0/30</text>
    <text class="s-small" x="362" y="92" text-anchor="middle">.1 G0/1</text>
    <text class="s-small" x="404" y="92" text-anchor="middle">.2</text>
    <path class="s-line" d="M335 105 H430" stroke-dasharray="6 4"/>
    <text class="s-small" x="382" y="128" text-anchor="middle">secours 10.255.0.8/30</text>
    <text class="s-small" x="382" y="143" text-anchor="middle">.9 S0/0/0 — S0/0/0 .10</text>
    <path class="s-line" d="M550 85 H580"/>
    <path class="s-line" d="M275 115 V200"/>
    <text class="s-small" x="330" y="160" text-anchor="middle">10.255.0.4/30</text>
    <text class="s-small" x="300" y="180" text-anchor="middle">.5 G0/2</text>
    <rect class="s-warm" x="215" y="200" width="120" height="56" rx="8"/>
    <text class="s-text" x="275" y="224" text-anchor="middle">FW-SIE-01</text>
    <text class="s-small" x="275" y="242" text-anchor="middle">.6 / 203.0.113.10</text>
    <path class="s-line" d="M335 228 H430"/>
    <rect class="s-ok" x="430" y="205" width="120" height="46" rx="20"/>
    <text class="s-text" x="490" y="233" text-anchor="middle">Internet</text>
    <text class="s-small" x="340" y="285" text-anchor="middle">RT-SIE-01 : 10.20.0.0/16 via 10.255.0.2 ; 0.0.0.0/0 via 10.255.0.6</text>
    <text class="s-small" x="340" y="305" text-anchor="middle">RT-GRE-01 : 0.0.0.0/0 via 10.255.0.1</text>
  </svg>
  <figcaption>Le siège et l'agence sont reliés par la liaison inter-sites 10.255.0.0/30 ; la sortie Internet passe par FW-SIE-01. La liaison de secours en pointillés est ajoutée à la section 5.</figcaption>
</figure>
<p>Avant d'écrire la moindre route, dressez pour chaque routeur la liste des réseaux qu'il connaît déjà (routes connectées) et de ceux qu'il doit apprendre :</p>
<table>
  <thead><tr><th>Routeur</th><th>Réseaux connectés</th><th>Réseaux à apprendre</th><th>Route(s) à écrire</th></tr></thead>
  <tbody>
    <tr><td>RT-SIE-01</td><td>Les cinq VLAN du siège, 10.255.0.0/30, 10.255.0.4/30</td><td>L'agence (10.20.0.0/16) et Internet</td><td>10.20.0.0/16 via 10.255.0.2 ; route par défaut via 10.255.0.6</td></tr>
    <tr><td>RT-GRE-01</td><td>10.20.20.0/24, 10.255.0.0/30</td><td>Tout le reste : siège et Internet</td><td>Route par défaut via 10.255.0.1</td></tr>
    <tr><td>FW-SIE-01</td><td>10.255.0.4/30 et son accès Internet</td><td>Tous les réseaux internes</td><td>10.0.0.0/8 via 10.255.0.5 (déjà vue en m06-c05)</td></tr>
  </tbody>
</table>

<h3>La configuration de RT-SIE-01</h3>
<pre><code class="lang-cisco">RT-SIE-01# configure terminal
RT-SIE-01(config)# ip route 10.20.0.0 255.255.0.0 10.255.0.2
RT-SIE-01(config)# ip route 0.0.0.0 0.0.0.0 10.255.0.6
RT-SIE-01(config)# end
RT-SIE-01# copy running-config startup-config</code></pre>
<p>La première ligne est une <strong>route de résumé</strong> : l'agence n'utilise aujourd'hui que 10.20.20.0/24, mais le plan d'adressage (voir m06-c04) lui réserve tout le bloc 10.20.0.0/16. Une seule route couvre ainsi les futurs VLAN de l'agence sans retoucher le siège. La seconde est la route par défaut vers le pare-feu : tout ce qui n'est pas plus précisément connu part vers Internet.</p>

<h3>La configuration de RT-GRE-01</h3>
<pre><code class="lang-cisco">RT-GRE-01# configure terminal
RT-GRE-01(config)# ip route 0.0.0.0 0.0.0.0 10.255.0.1
RT-GRE-01(config)# end
RT-GRE-01# copy running-config startup-config</code></pre>
<p>L'agence est un réseau terminal : une unique route par défaut vers le siège lui suffit, aussi bien pour les serveurs de Lyon que pour Internet. Le trafic Internet de l'agence traverse donc le siège et sort par FW-SIE-01, où il est filtré et traduit vers 203.0.113.10.</p>
<div class="callout info"><strong>À savoir</strong><p>Le pare-feu doit lui aussi connaître le chemin du retour. Sa route 10.0.0.0/8 via 10.255.0.5 (m06-c05) couvre aussi bien le siège que l'agence. La syntaxe exacte dépend du constructeur du pare-feu et sera vue en m13-c03 ; retenez le principe : <strong>chaque équipement traversé doit savoir joindre la source comme la destination</strong>.</p></div>

<h3>Vérifier la table de routage</h3>
<p>Sur RT-SIE-01, la table obtenue est exactement celle commentée en m08-c01 : une ligne <code>S*</code> pour la route par défaut et une ligne <code>S</code> pour 10.20.0.0/16. Côté agence, la table est très courte (exemple représentatif, légende omise) :</p>
<pre class="terminal">RT-GRE-01#show ip route
(légende des codes omise)

Gateway of last resort is 10.255.0.1 to network 0.0.0.0

S*    0.0.0.0/0 [1/0] via 10.255.0.1
      10.0.0.0/8 is variably subnetted, 4 subnets, 3 masks
C        10.20.20.0/24 is directly connected, GigabitEthernet0/0
L        10.20.20.254/32 is directly connected, GigabitEthernet0/0
C        10.255.0.0/30 is directly connected, GigabitEthernet0/1
L        10.255.0.2/32 is directly connected, GigabitEthernet0/1</pre>
<p>Pour ne voir que les routes statiques, utilisez <code>show ip route static</code> ; pour relire ce que vous avez saisi, y compris les routes qui ne sont pas installées dans la table, utilisez <code>show running-config | include ip route</code>. Cette différence est essentielle : une route présente dans la configuration n'est <strong>pas forcément</strong> présente dans la table.</p>
<div class="callout warn"><strong>Piège : la route configurée mais absente</strong><p>Le routeur n'installe une route statique que si son prochain saut est joignable. Si l'interface GigabitEthernet0/1 de RT-GRE-01 est inactive (câble débranché, <code>shutdown</code> oublié), le réseau 10.255.0.0/30 disparaît de la table, 10.255.0.1 n'est plus joignable, et la route par défaut est retirée elle aussi. Elle réapparaît automatiquement quand l'interface revient. Lorsque <code>show running-config</code> montre une route que <code>show ip route</code> ignore, cherchez du côté du prochain saut.</p></div>

<h3>Tester avec le ping étendu</h3>
<p>Un simple <code>ping 10.10.10.30</code> lancé depuis RT-GRE-01 utilise comme adresse source celle de l'interface de sortie, 10.255.0.2. Il prouve que RT-GRE-01 sait joindre SRV-LNX01, et que SRV-LNX01 sait répondre à 10.255.0.2 ; il ne prouve rien pour les postes de l'agence, en 10.20.20.0/24. Pour tester le chemin que suivront réellement leurs paquets, il faut émettre le ping <strong>avec l'adresse de l'interface LAN comme source</strong>. C'est le rôle du ping étendu, obtenu en tapant <code>ping</code> sans argument (exemple représentatif) :</p>
<pre class="terminal">RT-GRE-01#ping
Protocol [ip]:
Target IP address: 10.10.10.30
Repeat count [5]:
Datagram size [100]:
Timeout in seconds [2]:
Extended commands [n]: y
Source address or interface: 10.20.20.254
Type of service [0]:
Set DF bit in IP header? [no]:
Validate reply data? [no]:
Data pattern [0xABCD]:
Loose, Strict, Record, Timestamp, Verbose[none]:
Sweep range of sizes [n]:
Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.10.30, timeout is 2 seconds:
Packet sent with a source address of 10.20.20.254
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/1/2 ms</pre>
<p>Chaque point d'exclamation est une réponse reçue, chaque point (<code>.</code>) un délai dépassé, et un <code>U</code> signale un message ICMP « destination inaccessible » renvoyé par un routeur qui n'a pas de route. Sur un IOS réel, la forme abrégée <code>ping 10.10.10.30 source GigabitEthernet0/0</code> donne le même résultat en une ligne ; la forme interactive fonctionne partout, y compris dans Packet Tracer.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Si le ping simple réussit et que le ping étendu échoue, la route aller est bonne et c'est la <strong>route de retour</strong> vers le réseau source qui manque, sur l'un des équipements du chemin (ici RT-SIE-01 ou le serveur lui-même). Ce test en deux temps localise en une minute la majorité des erreurs de routage statique.</p></div>
<p>Enfin, <code>traceroute 10.10.10.30 source 10.20.20.254</code> sur un IOS réel (dans Packet Tracer, la forme interactive obtenue en tapant <code>traceroute</code> seul, si elle est proposée), ou <code>tracert -d</code> depuis un poste de l'agence (voir m08-c01), confirme le chemin saut par saut : 10.255.0.1, puis la destination.</p>

<h2>4. La route par défaut et le risque de boucle</h2>
<h3>Une route par défaut de chaque côté</h3>
<p>Dans la configuration ci-dessus, RT-GRE-01 envoie tout ce qu'il ne connaît pas vers RT-SIE-01, qui envoie tout ce qu'il ne connaît pas vers FW-SIE-01, lequel renvoie l'ensemble de 10.0.0.0/8 vers RT-SIE-01. Suivez un paquet émis par un poste de l'agence vers 10.30.0.1, une adresse qui n'existe nulle part chez Transports Durand :</p>
<pre class="schema">
 PC-GRE-003 --&gt; RT-GRE-01 : aucune route précise, route par défaut --&gt; RT-SIE-01
 RT-SIE-01  : 10.30.0.1 n'est ni au siège ni dans 10.20.0.0/16, route par défaut --&gt; FW-SIE-01
 FW-SIE-01  : 10.30.0.1 appartient à 10.0.0.0/8 --&gt; RT-SIE-01
 RT-SIE-01  : route par défaut --&gt; FW-SIE-01
 FW-SIE-01  : 10.0.0.0/8 --&gt; RT-SIE-01 ... et ainsi de suite,
              jusqu'à ce que le TTL tombe à 0 (ICMP Time Exceeded)
</pre>
<p>Ce ping-pong entre RT-SIE-01 et le pare-feu est une <strong>boucle de routage</strong>. Le TTL finit par détruire le paquet (m08-c01), mais chaque paquet aura traversé des dizaines de fois le lien de transit. Un logiciel qui balaie une plage d'adresses inexistantes, ou un logiciel malveillant qui cherche des cibles, peut ainsi saturer le lien.</p>

<h3>La route de résumé vers Null0</h3>
<p>La parade consiste à déclarer sur RT-SIE-01 que l'ensemble du plan d'adressage interne, 10.0.0.0/8, est connu, et que ce qui n'en est pas plus précisément connu doit être détruit. On utilise pour cela l'interface virtuelle <strong>Null0</strong>, une « poubelle » qui accepte les paquets et les jette sans jamais les transmettre :</p>
<pre><code class="lang-cisco">RT-SIE-01(config)# ip route 10.0.0.0 255.0.0.0 Null0</code></pre>
<p>La correspondance la plus longue fait tout le travail : les paquets pour 10.10.20.112 suivent la route connectée en /24, ceux pour 10.20.20.13 la route statique en /16, et seuls ceux qui ne correspondent à rien de plus précis tombent dans la route /8 vers Null0. La route par défaut, de longueur 0, ne reçoit plus aucune adresse en 10.x.x.x. Le paquet vers 10.30.0.1 est détruit au premier passage sur RT-SIE-01, qui renvoie à l'émetteur un message ICMP « destination inaccessible ».</p>
<div class="callout info"><strong>À savoir</strong><p>Cette technique est générale : un routeur qui annonce ou couvre un résumé doit posséder une route de ce résumé vers Null0. Les protocoles dynamiques la créent d'ailleurs automatiquement lorsqu'on configure un résumé de routes. Ici, c'est à vous de l'écrire.</p></div>

<h2>5. La route flottante : un secours à moindre coût</h2>
<h3>Le principe</h3>
<p>Une <strong>route flottante</strong> (<em>floating static route</em>) est une route statique configurée avec une distance administrative <strong>supérieure</strong> à celle de la route principale vers le même préfixe. Tant que la route principale est présente, la route flottante n'est pas installée dans la table : elle « flotte » au-dessus, dans la configuration. Dès que la route principale disparaît, la route flottante, qui devient la meilleure source disponible pour ce préfixe, est installée à sa place. Quand la route principale revient, elle reprend le dessus.</p>
<p>Transports Durand a souscrit une liaison de secours à bas débit entre les deux sites. Dans la réalité, il s'agirait d'un accès radio 4G ou 5G transportant un tunnel chiffré (les VPN sont étudiés en m13-c04) ; dans Packet Tracer, on la modélise par une liaison série entre deux modules HWIC-2T, ce qui donne une interface <code>Serial0/0/0</code> sur chaque routeur. Le réseau 10.255.0.8/30 lui est attribué : 10.255.0.9 au siège, 10.255.0.10 à l'agence.</p>
<pre><code class="lang-cisco">! RT-SIE-01 (extrémité DCE du câble série dans Packet Tracer)
interface Serial0/0/0
 description Secours vers RT-GRE-01
 ip address 10.255.0.9 255.255.255.252
 clock rate 64000
 no shutdown
!
no ip route 10.20.0.0 255.255.0.0 10.255.0.2
ip route 10.20.0.0 255.255.0.0 GigabitEthernet0/1 10.255.0.2
ip route 10.20.0.0 255.255.0.0 10.255.0.10 200

! RT-GRE-01
interface Serial0/0/0
 description Secours vers RT-SIE-01
 ip address 10.255.0.10 255.255.255.252
 no shutdown
!
no ip route 0.0.0.0 0.0.0.0 10.255.0.1
ip route 0.0.0.0 0.0.0.0 GigabitEthernet0/1 10.255.0.1
ip route 0.0.0.0 0.0.0.0 10.255.0.9 200</code></pre>
<p>Remarquez que les routes principales sont réécrites sous la <strong>forme complète</strong>, interface et prochain saut. Ce n'est pas un détail. Une route définie par son seul prochain saut reste installée tant que ce prochain saut est joignable par <strong>n'importe quelle</strong> route de la table. Or, sur RT-SIE-01, l'adresse 10.255.0.2 reste couverte, même interface G0/1 tombée, par la route de résumé 10.0.0.0/8 vers Null0 de la section 4 (et, à défaut, par la route par défaut) : la route principale ne serait jamais retirée, la route flottante ne s'installerait jamais, et le trafic de l'agence finirait dans Null0. Liée explicitement à G0/1, la route principale disparaît dès que cette interface tombe. Pour toute route principale doublée d'une route flottante, utilisez la forme complète.</p>
<p>La commande <code>clock rate</code> ne concerne que l'extrémité DCE d'un câble série, celle qui fournit l'horloge ; dans Packet Tracer, c'est l'extrémité où vous avez branché le côté DCE du câble (<code>show controllers Serial0/0/0</code> l'indique). La distance 200 est arbitraire : elle doit simplement dépasser 1 pour rester inactive face à la route statique principale. Choisir une valeur élevée comme 200, plutôt que 2, présente un avantage : la route reste flottante même si la route principale vers le même préfixe est un jour apprise par OSPF (distance 110, voir m08-c04, qui détaille un piège lié à ce « même préfixe »).</p>

<h3>Observer la bascule</h3>
<p>En fonctionnement normal, la table de RT-GRE-01 ne montre que la route principale <code>S* 0.0.0.0/0 [1/0] via 10.255.0.1, GigabitEthernet0/1</code> et, en plus des réseaux déjà vus, le réseau connecté 10.255.0.8/30. Simulons la panne de la liaison principale en désactivant l'interface (<code>shutdown</code> sur GigabitEthernet0/1). Exemple représentatif :</p>
<pre class="terminal">RT-GRE-01#show ip route
(légende des codes omise)

Gateway of last resort is 10.255.0.9 to network 0.0.0.0

S*    0.0.0.0/0 [200/0] via 10.255.0.9
      10.0.0.0/8 is variably subnetted, 4 subnets, 3 masks
C        10.20.20.0/24 is directly connected, GigabitEthernet0/0
L        10.20.20.254/32 is directly connected, GigabitEthernet0/0
C        10.255.0.8/30 is directly connected, Serial0/0/0
L        10.255.0.10/32 is directly connected, Serial0/0/0</pre>
<p>La distance affichée entre crochets est passée à 200 : c'est la route flottante qui est désormais active. Sur RT-SIE-01, la route vers 10.20.0.0/16 bascule de la même manière vers 10.255.0.10. N'oubliez pas de remettre l'interface en service (<code>no shutdown</code>) et de vérifier le retour à la route principale.</p>
<figure class="schema">
  <svg viewBox="0 0 680 230" role="img" aria-label="Bascule d'une route flottante : en fonctionnement normal la route de distance 1 est installée, en cas de panne de l'interface la route de distance 200 la remplace">
    <rect class="s-ok" x="20" y="20" width="300" height="120" rx="8"/>
    <text class="s-title" x="170" y="44" text-anchor="middle">Fonctionnement normal</text>
    <text class="s-small" x="170" y="68" text-anchor="middle">Configuration : distance 1 via 10.255.0.1</text>
    <text class="s-small" x="170" y="86" text-anchor="middle">Configuration : distance 200 via 10.255.0.9</text>
    <text class="s-text" x="170" y="114" text-anchor="middle">Table : S* [1/0] via 10.255.0.1</text>
    <rect class="s-warm" x="360" y="20" width="300" height="120" rx="8"/>
    <text class="s-title" x="510" y="44" text-anchor="middle">Interface G0/1 inactive</text>
    <text class="s-small" x="510" y="68" text-anchor="middle">Route de distance 1 retirée avec G0/1</text>
    <text class="s-small" x="510" y="86" text-anchor="middle">Route de distance 200 installée</text>
    <text class="s-text" x="510" y="114" text-anchor="middle">Table : S* [200/0] via 10.255.0.9</text>
    <path class="s-line-accent" d="M320 70 H352"/>
    <polygon class="s-arrow" points="352,64 362,70 352,76"/>
    <path class="s-line" d="M510 140 V170 H170 V148"/>
    <polygon class="s-arrow" points="164,150 170,140 176,150"/>
    <text class="s-small" x="340" y="190" text-anchor="middle">Retour de l'interface : la route de distance 1 reprend sa place automatiquement</text>
    <text class="s-small" x="340" y="214" text-anchor="middle">Panne au-delà de l'interface (interface toujours active) : aucune bascule, trou noir</text>
  </svg>
  <figcaption>Une route flottante ne s'active que lorsque la route principale quitte la table, c'est-à-dire, pour une route statique liée à son interface, lorsque cette interface tombe.</figcaption>
</figure>

<h3>La limite qu'il faut connaître</h3>
<p>Même sous sa forme complète, une route statique principale n'est retirée que si <strong>l'interface de sortie passe à l'état inactif</strong>. Or, dans la réalité, la liaison inter-sites traverse le réseau d'un opérateur : le routeur est branché sur un boîtier de l'opérateur, et si la panne survient plus loin, au cœur du réseau de l'opérateur, l'interface GigabitEthernet0/1 reste active. La route principale reste installée, la route flottante ne s'active jamais, et tout le trafic part dans un trou noir.</p>
<p>Deux remèdes existent. Le premier, propre à Cisco, associe la route principale à une sonde (fonctions IP SLA et <em>tracking</em>) qui teste en permanence la joignabilité du routeur distant et retire la route si la sonde échoue ; sa configuration dépasse le cadre de ce chapitre. Le second consiste à confier la détection des pannes à un protocole de routage dynamique : deux routeurs OSPF qui ne reçoivent plus de nouvelles l'un de l'autre retirent d'eux-mêmes les routes concernées. C'est l'une des motivations du chapitre m08-c04.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Chez Transports Durand, un test de secours a été programmé un samedi : le technicien débranche le câble de RT-GRE-01 côté boîtier opérateur, l'interface passe à l'état inactif, la route flottante prend le relais en quelques secondes et l'application de suivi des tournées reste accessible depuis Grenoble. Trois semaines plus tard, une vraie panne survient chez l'opérateur : cette fois l'interface reste active, car le boîtier lui-même fonctionne. L'agence perd tout accès au siège pendant deux heures, alors que la liaison de secours était parfaitement opérationnelle. Le compte rendu d'incident a retenu deux leçons : un test de secours doit simuler la panne <strong>là où elle se produira réellement</strong>, et une route statique ne détecte que la perte de son interface. L'entreprise a décidé de passer la liaison inter-sites en OSPF (m08-c04).</p></div>

<h2>6. Routes statiques sur les serveurs et les postes</h2>
<h3>Quand en a-t-on besoin ?</h3>
<p>En règle générale, un hôte n'a besoin que de sa passerelle par défaut, et toutes les routes sont tenues par les routeurs. Il existe cependant des cas où un hôte doit joindre un réseau par un autre chemin que sa passerelle : un serveur à deux cartes réseau (m08-c01, cas réel), ou un réseau partenaire accessible par un équipement dédié.</p>
<p>Exemple : un partenaire logistique de Transports Durand échange des fichiers de commandes avec SRV-LNX01. Il a installé dans le VLAN 10 son propre routeur, en 10.10.10.250, qui donne accès à son réseau 198.51.100.0/24. Deux solutions sont possibles. Ajouter sur RT-SIE-01 la route <code>ip route 198.51.100.0 255.255.255.0 10.10.10.250</code> : les paquets de SRV-LNX01 montent alors jusqu'à RT-SIE-01, qui les renvoie dans le même VLAN vers 10.10.10.250 et signale au serveur, par un message ICMP <em>Redirect</em>, qu'un chemin plus direct existe. Ou ajouter la route sur le serveur lui-même, ce qui évite ce détour : c'est ce que montre la suite.</p>

<h3>Sous Linux</h3>
<pre><code class="lang-bash"># Ajout immédiat (perdu au redémarrage)
sudo ip route add 198.51.100.0/24 via 10.10.10.250

# Vérification : quelle route sera utilisée pour une adresse du partenaire ?
ip route get 198.51.100.20

# Suppression
sudo ip route del 198.51.100.0/24 via 10.10.10.250</code></pre>
<p>La persistance dépend de l'outil qui gère le réseau. Sur un serveur Debian 13 installé sans environnement graphique, c'est généralement <code>ifupdown</code> : on ajoute dans la déclaration de l'interface, dans le fichier <code>/etc/network/interfaces</code>, une ligne <code>up ip route add 198.51.100.0/24 via 10.10.10.250</code>, exécutée à chaque activation de l'interface. Avec NetworkManager, on utilise <code>nmcli connection modify</code> et la propriété <code>ipv4.routes</code> ; avec systemd-networkd, une section <code>[Route]</code> du fichier <code>.network</code>. Identifiez toujours l'outil en place avant de modifier quoi que ce soit (voir m03-c01).</p>

<h3>Sous Windows</h3>
<pre><code class="lang-cmd">rem Ajout persistant (option -p) : survit au redémarrage
route -p add 198.51.100.0 mask 255.255.255.0 10.10.10.250

rem Vérification et suppression
route print -4 198.51.100.*
route delete 198.51.100.0</code></pre>
<pre><code class="lang-powershell"># Équivalent PowerShell (session d'administrateur)
New-NetRoute -DestinationPrefix 198.51.100.0/24 -InterfaceAlias "Ethernet" -NextHop 10.10.10.250

# Vérifier la route active et son enregistrement persistant
Get-NetRoute -DestinationPrefix 198.51.100.0/24
Get-NetRoute -DestinationPrefix 198.51.100.0/24 -PolicyStore PersistentStore

# Supprimer la route
Remove-NetRoute -DestinationPrefix 198.51.100.0/24 -Confirm:$false</code></pre>
<p><code>New-NetRoute</code> exige de désigner l'interface, par son alias (<code>-InterfaceAlias</code>, le nom affiché par <code>Get-NetAdapter</code>) ou par son index (<code>-InterfaceIndex</code>). Sans l'option <code>-p</code>, une route ajoutée par <code>route add</code> disparaît au redémarrage : c'est une cause classique de panne « qui revient » après une mise à jour mensuelle. Les routes persistantes figurent dans la section « Itinéraires persistants » de <code>route print</code>.</p>
<div class="callout warn"><strong>Piège : la seconde passerelle par défaut</strong><p>Pour joindre le partenaire, ne configurez jamais 10.10.10.250 comme seconde passerelle par défaut sur la carte réseau : le système choisirait l'une ou l'autre selon la métrique, et une partie du trafic partirait chez le partenaire. Une passerelle par défaut unique, plus des routes précises pour les exceptions : c'est la règle énoncée en m08-c01.</p></div>

<h2>7. Bonnes pratiques et méthode de dépannage</h2>
<h3>Bonnes pratiques</h3>
<ul>
  <li><strong>Résumer</strong> : une route 10.20.0.0/16 plutôt qu'une route par VLAN de l'agence. Un plan d'adressage hiérarchique (m06-c04) rend le routage statique beaucoup plus court.</li>
  <li><strong>Toujours penser au retour</strong> : pour chaque route ajoutée, demandez-vous comment la réponse reviendra. Écrivez les routes par paires, sur les deux routeurs, dans la même intervention.</li>
  <li><strong>Préférer le prochain saut</strong> sur Ethernet et réserver l'interface seule aux liaisons point à point.</li>
  <li><strong>Couvrir son plan d'adressage par une route vers Null0</strong> sur le routeur qui porte la route par défaut, pour supprimer les boucles avec le pare-feu.</li>
  <li><strong>Documenter</strong> : chaque route statique doit figurer dans le dossier d'exploitation, avec sa raison d'être. Une route dont personne ne connaît l'origine est une route que personne n'ose supprimer.</li>
  <li><strong>Tester la bascule</strong> des routes flottantes à intervalles réguliers, dans des conditions réalistes.</li>
</ul>
<h3>Erreurs fréquentes</h3>
<table>
  <thead><tr><th>Symptôme</th><th>Cause probable</th><th>Vérification</th></tr></thead>
  <tbody>
    <tr><td>La route est refusée à la saisie</td><td>Adresse et masque incohérents, par exemple <code>ip route 10.20.20.0 255.255.0.0 10.255.0.2</code> (10.20.20.0 n'est pas l'adresse de réseau d'un /16)</td><td>Message d'erreur de l'IOS du type <code>%Inconsistent address and mask</code></td></tr>
    <tr><td>La route est dans la configuration mais pas dans la table</td><td>Prochain saut injoignable (interface inactive, erreur de frappe)</td><td><code>show ip interface brief</code>, <code>show running-config | include ip route</code></td></tr>
    <tr><td>Le ping simple depuis le routeur réussit, les postes échouent</td><td>Route de retour manquante vers le réseau des postes</td><td>Ping étendu avec l'adresse LAN comme source</td></tr>
    <tr><td>Le trafic vers une adresse inexistante sature un lien</td><td>Boucle entre deux routes par défaut</td><td><code>traceroute</code> : les mêmes adresses se répètent</td></tr>
    <tr><td>La bascule de secours ne se fait pas</td><td>Interface principale restée active malgré la panne, ou route principale définie par son seul prochain saut et encore résolue par une autre route (résumé, route par défaut)</td><td><code>show ip route</code> : la route [1/0] est toujours là ; <code>show ip route &lt;prochain saut&gt;</code></td></tr>
  </tbody>
</table>
<div class="callout cas"><strong>Cas réel</strong><p>Une entreprise de distribution ouvre une seconde agence et le prestataire ajoute sur le routeur du siège la route <code>ip route 10.30.0.0 255.255.0.0 10.255.0.21</code>. Les postes de la nouvelle agence joignent Internet par leur propre accès local, mais pas le serveur de messagerie du siège. Le ping étendu depuis le routeur de l'agence, avec l'adresse de son interface LAN comme source, échoue ; le ping simple réussit. La route de retour figure pourtant bien dans <code>show ip route</code> au siège. Un <code>traceroute</code> lancé depuis le routeur du siège vers un poste de l'agence part… vers le pare-feu Internet. <code>show ip route 10.255.0.21</code> donne la clé : l'interface du siège vers la nouvelle agence a été configurée en 10.255.0.17/30, dont le voisin est 10.255.0.18 ; le prochain saut saisi, 10.255.0.21, n'est sur aucun réseau connecté, et le routeur l'a résolu de manière récursive par sa route par défaut. Les réponses destinées à l'agence partaient donc vers Internet, où le pare-feu les détruisait. Une correction de deux chiffres a suffi. Leçon : une route statique « installée » n'est pas forcément une route juste ; vérifiez par <code>show ip route &lt;prochain saut&gt;</code> que le prochain saut est bien un réseau directement connecté.</p></div>

<h2>Conclusion</h2>
<p>Une route statique se configure en une ligne <code>ip route</code>, avec de préférence un prochain saut sur Ethernet, et ne s'installe que si ce prochain saut est joignable. Pour un réseau terminal comme l'agence de Grenoble, une route par défaut suffit ; au siège, une route de résumé par site distant et une route par défaut vers le pare-feu, complétées par une route de résumé vers Null0 qui supprime les boucles. Une route flottante, dotée d'une distance administrative plus élevée, fournit un secours simple, mais elle ne détecte que la perte de l'interface de sortie. Les hôtes reçoivent des routes statiques seulement pour des exceptions, de manière persistante. Le chapitre suivant (m08-c03) s'intéresse au routage à l'intérieur du siège, entre ses cinq VLAN ; le chapitre m08-c04 remplacera les routes inter-sites par OSPF, qui détecte de lui-même les pannes.</p>
`,
  resume: [
    "Une route statique est saisie par l'administrateur avec ip route <réseau> <masque> <prochain saut ou interface> [distance] ; sa distance administrative par défaut est 1.",
    "Sur Ethernet, désignez le prochain saut (ou la forme complète interface + prochain saut) ; l'interface seule est réservée aux liaisons point à point.",
    "Une route statique n'est installée que si son prochain saut est joignable : comparez show running-config | include ip route et show ip route.",
    "Un réseau terminal comme l'agence n'a besoin que d'une route par défaut ip route 0.0.0.0 0.0.0.0 vers le siège.",
    "Une route de résumé (10.20.0.0/16) couvre tous les réseaux d'un site et allège la configuration.",
    "Chaque équipement traversé doit connaître la route aller et la route retour ; le ping étendu avec l'adresse LAN comme source teste le chemin réel des postes.",
    "Deux routes par défaut qui se renvoient le trafic créent une boucle ; une route de résumé vers Null0 (ip route 10.0.0.0 255.0.0.0 Null0) la supprime.",
    "Une route flottante a une distance administrative supérieure (par exemple 200) et ne s'installe que lorsque la route principale quitte la table.",
    "Une route définie par son seul prochain saut reste installée tant que ce prochain saut est résolu par une route quelconque (résumé vers Null0, route par défaut) : une route principale doublée d'une route flottante s'écrit sous la forme complète, interface et prochain saut.",
    "Une route statique ne détecte que la perte de son interface : une panne au-delà laisse un trou noir, d'où l'intérêt d'IP SLA ou d'OSPF.",
    "Sur les hôtes : ip route add (persistance selon ifupdown, NetworkManager ou systemd-networkd) sous Linux, route -p add ou New-NetRoute sous Windows ; jamais de seconde passerelle par défaut."
  ],
  glossaire: [
    { terme: "Route statique", definition: "Route saisie manuellement par l'administrateur, qui ne change jamais d'elle-même ; code S dans show ip route." },
    { terme: "Route par défaut", definition: "Route vers 0.0.0.0/0 utilisée quand aucune route plus précise ne correspond ; code S* lorsqu'elle est statique." },
    { terme: "Réseau terminal", definition: "Stub network : réseau qui ne possède qu'une seule sortie, pour lequel une route par défaut suffit." },
    { terme: "Route récursive", definition: "Route statique définie par un prochain saut, pour laquelle le routeur doit chercher dans sa table comment joindre ce prochain saut." },
    { terme: "Route de résumé", definition: "Route unique qui couvre plusieurs réseaux contigus, par exemple 10.20.0.0/16 pour tous les VLAN de l'agence." },
    { terme: "Null0", definition: "Interface virtuelle d'un routeur Cisco qui détruit tous les paquets qui lui sont envoyés ; utilisée pour bloquer les boucles d'un résumé." },
    { terme: "Route flottante", definition: "Floating static route : route statique de secours configurée avec une distance administrative supérieure à celle de la route principale." },
    { terme: "Boucle de routage", definition: "Situation où des routeurs se renvoient un paquet jusqu'à expiration de son TTL." },
    { terme: "Ping étendu", definition: "Ping lancé depuis un routeur Cisco en choisissant notamment l'adresse source, pour tester le chemin réel des postes d'un réseau." },
    { terme: "Proxy ARP", definition: "Mécanisme par lequel un routeur répond à une requête ARP à la place d'une machine située sur un autre réseau." },
    { terme: "ICMP Redirect", definition: "Message par lequel un routeur signale à un hôte qu'un meilleur prochain saut existe sur le même réseau." },
    { terme: "IP SLA", definition: "Fonction Cisco de sondes actives (ping, connexion TCP) qui permet de retirer une route statique lorsque la sonde échoue." }
  ],
  videos: [
    { type: "chaine", titre: "Formip", detail: "Cours réseau en français orientés certification Cisco : rechercher ses vidéos sur le routage statique et la route par défaut." },
    { type: "chaine", titre: "Cookie connecté", detail: "Vidéos pédagogiques sur les réseaux et Packet Tracer, utiles pour revoir la configuration d'un routeur pas à pas." },
    { type: "recherche", titre: "routage statique cisco packet tracer ip route", detail: "Démonstrations de configuration de routes statiques entre deux ou trois routeurs, avec vérification par show ip route." },
    { type: "recherche", titre: "route statique flottante distance administrative cisco", detail: "Mise en place et test d'une route de secours par une distance administrative plus élevée." },
    { type: "recherche", titre: "ping étendu cisco adresse source", detail: "Utilisation du ping étendu pour tester le chemin depuis le réseau local d'un routeur." }
  ]
});

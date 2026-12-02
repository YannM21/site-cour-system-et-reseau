COURSE.registerChapter({
  id: "m05-c04",
  objectifs: [
    "Décrire la structure d'une trame Ethernet II et le rôle de chacun de ses champs (préambule, adresses MAC, EtherType, données, FCS)",
    "Analyser une adresse MAC : OUI, adresse unicast, multicast ou de diffusion, adresse universelle ou administrée localement",
    "Expliquer pourquoi les terminaux Wi-Fi utilisent des adresses MAC aléatoires et en mesurer les conséquences pour l'administrateur",
    "Expliquer le fonctionnement historique de CSMA/CD, la notion de collision et de duplex, et reconnaître un défaut de duplex",
    "Décrire un échange ARP complet (requête diffusée, réponse, mise en cache) et consulter ou vider le cache ARP sous Windows et sous Linux",
    "Expliquer le rôle de l'ARP gratuit et le principe de l'empoisonnement ARP, ainsi que les protections associées"
  ],
  prerequis: [
    "Chapitre m05-c03 : modèle TCP/IP, encapsulation et rôle de la passerelle par défaut",
    "Chapitre m05-c02 : couche 2 du modèle OSI, trame et FCS",
    "Notions de base sur le binaire et l'hexadécimal (rappelées dans ce chapitre, approfondies en m06-c01)"
  ],
  cours: `
<h2>Introduction : la couche que l'on oublie jusqu'à la panne</h2>
<p>Quand tout fonctionne, personne ne pense à Ethernet ni aux adresses MAC : on parle d'adresses IP, de noms de serveurs, d'applications. Pourtant, chaque paquet IP qui quitte un poste voyage d'abord dans une <strong>trame Ethernet</strong> (ou Wi-Fi), adressée à une <strong>adresse MAC</strong> trouvée grâce au protocole <strong>ARP</strong>. Les conflits d'adresses IP, les équipements « injoignables » après le remplacement d'un routeur, les téléphones qui changent d'adresse à chaque connexion ou les attaques de l'homme du milieu sur un réseau local se comprennent et se diagnostiquent à ce niveau.</p>
<p>Ce chapitre ouvre la couche accès réseau du modèle TCP/IP présentée au chapitre m05-c03 : la norme Ethernet et sa trame, les adresses MAC, le duplex et les collisions, puis le protocole ARP qui fait le lien entre adresses IP et adresses MAC. La façon dont un commutateur apprend les adresses MAC et construit sa table est étudiée au chapitre m07-c01 ; le câblage et le Wi-Fi au chapitre m05-c06.</p>

<h2>1. Ethernet et la norme IEEE 802.3</h2>
<h3>Un demi-siècle d'Ethernet</h3>
<p>Ethernet a été inventé en 1973 au centre de recherche de Xerox à Palo Alto. Normalisé par Digital, Intel et Xerox (la version dite « DIX »), puis par l'IEEE sous la référence <strong>IEEE 802.3</strong> à partir de 1983, il a successivement évincé tous ses concurrents dans les réseaux locaux. Son succès tient à une règle constante : chaque nouvelle génération multiplie le débit tout en conservant le même format de trame. Un paquet émis par un poste en 1 Gbit/s traverse sans conversion un cœur de réseau en 10 Gbit/s et un serveur en 25 Gbit/s.</p>
<p>Les variantes d'Ethernet portent des noms codés de la forme <em>débit</em> BASE <em>support</em> : le nombre indique le débit en Mbit/s ou en Gbit/s, « BASE » signifie transmission en bande de base, et le suffixe désigne le support.</p>
<table>
  <thead><tr><th>Nom</th><th>Débit</th><th>Support</th><th>Usage actuel</th></tr></thead>
  <tbody>
    <tr><td>10BASE-T</td><td>10 Mbit/s</td><td>Paires torsadées</td><td>Historique, quelques équipements industriels</td></tr>
    <tr><td>100BASE-TX</td><td>100 Mbit/s</td><td>Paires torsadées (2 paires)</td><td>Téléphones IP d'entrée de gamme, imprimantes anciennes</td></tr>
    <tr><td>1000BASE-T</td><td>1 Gbit/s</td><td>Paires torsadées (4 paires)</td><td>Standard des postes de travail</td></tr>
    <tr><td>2.5GBASE-T, 5GBASE-T</td><td>2,5 et 5 Gbit/s</td><td>Paires torsadées (IEEE 802.3bz)</td><td>Points d'accès Wi-Fi 6 et 7, postes récents</td></tr>
    <tr><td>10GBASE-T</td><td>10 Gbit/s</td><td>Paires torsadées</td><td>Serveurs, liaisons entre commutateurs</td></tr>
    <tr><td>1000BASE-SX, 10GBASE-SR, 10GBASE-LR</td><td>1 et 10 Gbit/s</td><td>Fibre optique</td><td>Liaisons entre baies et entre bâtiments (voir m05-c06)</td></tr>
  </tbody>
</table>
<p>Dans les normes IEEE 802, la couche 2 est divisée en deux sous-couches, comme indiqué au chapitre m05-c02 : la sous-couche MAC, propre à Ethernet (format de la trame, adressage, accès au support), et la sous-couche LLC, commune aux technologies 802. En pratique, le trafic IP utilise presque exclusivement le format de trame <strong>Ethernet II</strong>, hérité de la version DIX, que nous étudions maintenant.</p>

<h2>2. La trame Ethernet II</h2>
<figure class="schema">
  <svg viewBox="0 0 680 250" role="img" aria-label="Structure d'une trame Ethernet II : préambule et SFD, adresse MAC de destination, adresse MAC source, EtherType, données, FCS">
    <rect class="s-box" x="20" y="50" width="100" height="56" rx="4"/>
    <text class="s-text" x="70" y="74" text-anchor="middle">Préambule</text>
    <text class="s-small" x="70" y="94" text-anchor="middle">+ SFD</text>
    <rect class="s-accent" x="120" y="50" width="100" height="56" rx="4"/>
    <text class="s-text" x="170" y="74" text-anchor="middle">MAC dest.</text>
    <text class="s-small" x="170" y="94" text-anchor="middle">destinataire</text>
    <rect class="s-accent" x="220" y="50" width="100" height="56" rx="4"/>
    <text class="s-text" x="270" y="74" text-anchor="middle">MAC source</text>
    <text class="s-small" x="270" y="94" text-anchor="middle">émetteur</text>
    <rect class="s-warm" x="320" y="50" width="70" height="56" rx="4"/>
    <text class="s-text" x="355" y="74" text-anchor="middle">Type</text>
    <text class="s-small" x="355" y="94" text-anchor="middle">EtherType</text>
    <rect class="s-ok" x="390" y="50" width="210" height="56" rx="4"/>
    <text class="s-text" x="495" y="74" text-anchor="middle">Données</text>
    <text class="s-small" x="495" y="94" text-anchor="middle">paquet IP, message ARP</text>
    <rect class="s-accent" x="600" y="50" width="60" height="56" rx="4"/>
    <text class="s-text" x="630" y="74" text-anchor="middle">FCS</text>
    <text class="s-small" x="630" y="94" text-anchor="middle">CRC-32</text>
    <text class="s-small" x="70" y="126" text-anchor="middle">7 + 1 octets</text>
    <text class="s-small" x="170" y="126" text-anchor="middle">6 octets</text>
    <text class="s-small" x="270" y="126" text-anchor="middle">6 octets</text>
    <text class="s-small" x="355" y="126" text-anchor="middle">2 octets</text>
    <text class="s-small" x="495" y="126" text-anchor="middle">46 à 1 500 octets</text>
    <text class="s-small" x="630" y="126" text-anchor="middle">4 octets</text>
    <path class="s-line" d="M120 146 V156 H390 V146"/>
    <text class="s-small" x="255" y="174" text-anchor="middle">en-tête Ethernet : 14 octets</text>
    <path class="s-line-accent" d="M120 192 V202 H660 V192"/>
    <text class="s-small" x="390" y="222" text-anchor="middle">trame : 64 à 1 518 octets (1 522 avec une étiquette de VLAN 802.1Q)</text>
    <path class="s-line" d="M20 146 V156 H118 V146"/>
    <text class="s-small" x="69" y="174" text-anchor="middle">couche 1 :</text>
    <text class="s-small" x="69" y="190" text-anchor="middle">hors trame</text>
    <text class="s-small" x="340" y="30" text-anchor="middle">ordre d'émission sur le câble, de gauche à droite</text>
  </svg>
  <figcaption>La trame Ethernet II. Le préambule et le SFD servent à la synchronisation et ne sont pas comptés dans la taille de la trame ; l'adresse de destination vient en premier pour que le récepteur sache au plus vite si la trame le concerne.</figcaption>
</figure>
<h3>Les champs un par un</h3>
<ul>
  <li><strong>Le préambule</strong> (7 octets de motif 10101010) et le <strong>SFD</strong> (<em>Start Frame Delimiter</em>, 1 octet 10101011) permettent au récepteur de caler son horloge sur le signal et de repérer le début exact de la trame. Ils appartiennent à la couche physique : ils ne sont pas comptés dans la taille de la trame et n'apparaissent pas dans Wireshark.</li>
  <li><strong>L'adresse MAC de destination</strong> (6 octets) vient en tête. C'est voulu : une carte réseau ou un commutateur sait, dès les premiers octets reçus, si la trame le concerne ou vers quel port l'envoyer.</li>
  <li><strong>L'adresse MAC source</strong> (6 octets) identifie la carte qui a émis la trame sur ce réseau local (et non l'émetteur d'origine du paquet, si la trame a été reconstruite par un routeur).</li>
  <li><strong>Le champ type, ou EtherType</strong> (2 octets), indique le protocole transporté dans les données, pour que le récepteur sache à quelle couche supérieure les confier. Une valeur supérieure ou égale à 0x0600 (1 536) est un EtherType ; une valeur inférieure ou égale à 1 500 est interprétée comme une <strong>longueur</strong>, dans l'ancien format IEEE 802.3 avec en-tête LLC, encore utilisé par quelques protocoles comme Spanning Tree.</li>
  <li><strong>Les données</strong> (<em>payload</em>) comptent de 46 à 1 500 octets ; la borne haute est la MTU vue au chapitre m05-c03. Si le contenu est plus petit que 46 octets, l'émetteur complète par des octets de <strong>bourrage</strong> (<em>padding</em>), pour que la trame atteigne la taille minimale de 64 octets.</li>
  <li><strong>Le FCS</strong> (<em>Frame Check Sequence</em>, 4 octets) est un code de contrôle calculé par l'algorithme CRC-32 sur toute la trame. Le récepteur refait le calcul : si le résultat diffère, la trame est corrompue et elle est jetée, sans retransmission par Ethernet. Ce sont ces trames que les commutateurs comptabilisent comme erreurs CRC sur un port.</li>
</ul>
<table>
  <thead><tr><th>EtherType</th><th>Protocole transporté</th></tr></thead>
  <tbody>
    <tr><td><code>0x0800</code></td><td>IPv4</td></tr>
    <tr><td><code>0x0806</code></td><td>ARP</td></tr>
    <tr><td><code>0x86DD</code></td><td>IPv6</td></tr>
    <tr><td><code>0x8100</code></td><td>Étiquette de VLAN IEEE 802.1Q (voir m07-c03)</td></tr>
    <tr><td><code>0x888E</code></td><td>EAPOL, l'authentification 802.1X (voir m05-c06)</td></tr>
    <tr><td><code>0x88CC</code></td><td>LLDP, la découverte des équipements voisins</td></tr>
  </tbody>
</table>
<div class="callout info"><strong>À savoir</strong><p>La taille minimale de 64 octets est un héritage du temps où Ethernet partageait un même câble entre plusieurs machines : une trame devait durer assez longtemps pour que son émetteur puisse détecter une collision avant d'avoir fini d'émettre. La règle est restée. Une trame plus petite que 64 octets est appelée <em>runt</em> (avorton) par les commutateurs Cisco et signale en général un problème de câblage ou de duplex. À l'inverse, une trame de plus de 1 518 octets (hors étiquette de VLAN et hors trames géantes configurées) est un <em>giant</em>.</p></div>

<h2>3. L'adresse MAC</h2>
<h3>Format et notations</h3>
<p>Une adresse MAC (<em>Media Access Control</em>) Ethernet mesure <strong>48 bits</strong>, soit 6 octets, écrits en hexadécimal. Chaque chiffre hexadécimal représente 4 bits : une adresse MAC s'écrit donc avec 12 chiffres hexadécimaux. Elle est inscrite dans la carte réseau par le fabricant, d'où son autre nom d'adresse physique ou d'adresse matérielle. La même adresse s'écrit différemment selon les systèmes, ce qui déroute souvent les débutants :</p>
<table>
  <thead><tr><th>Système</th><th>Notation</th><th>Exemple</th></tr></thead>
  <tbody>
    <tr><td>Windows</td><td>Tirets, majuscules ou minuscules selon l'outil</td><td><code>3C-52-82-1A-4F-07</code></td></tr>
    <tr><td>Linux, Wireshark</td><td>Deux-points, minuscules</td><td><code>3c:52:82:1a:4f:07</code></td></tr>
    <tr><td>Cisco IOS</td><td>Trois groupes de quatre chiffres séparés par des points</td><td><code>3c52.821a.4f07</code></td></tr>
  </tbody>
</table>

<h3>OUI et identifiant de carte</h3>
<p>Une adresse MAC dite universelle se compose de deux moitiés :</p>
<ul>
  <li>les 3 premiers octets forment l'<strong>OUI</strong> (<em>Organizationally Unique Identifier</em>), un identifiant que l'autorité d'enregistrement de l'IEEE attribue, contre paiement, à chaque fabricant ;</li>
  <li>les 3 derniers octets sont attribués par le fabricant lui-même, qui s'engage à ne jamais donner deux fois la même valeur.</li>
</ul>
<p>L'OUI est un précieux outil d'enquête : la liste publique de l'IEEE, reprise par Wireshark et par de nombreux sites de recherche, permet de savoir quel fabricant a produit une carte inconnue. Les hyperviseurs ont aussi leurs préfixes : les cartes virtuelles de VirtualBox commencent par défaut par <code>08:00:27</code>, celles de Hyper-V par <code>00:15:5D</code>, celles de VMware par <code>00:50:56</code> ou <code>00:0C:29</code>. Repérer l'un de ces préfixes dans une table ARP indique immédiatement une machine virtuelle.</p>

<figure class="schema">
  <svg viewBox="0 0 680 270" role="img" aria-label="Structure d'une adresse MAC : OUI sur les trois premiers octets, identifiant de carte sur les trois suivants, et détail des bits I/G et U/L du premier octet">
    <text class="s-small" x="245" y="26" text-anchor="middle">OUI : attribué par l'IEEE</text>
    <text class="s-small" x="440" y="26" text-anchor="middle">attribué par le fabricant</text>
    <path class="s-line" d="M150 32 V38 H340 V32 M345 32 V38 H535 V32"/>
    <rect class="s-accent" x="150" y="44" width="60" height="40" rx="4"/>
    <text class="s-title" x="180" y="70" text-anchor="middle">3C</text>
    <rect class="s-accent" x="215" y="44" width="60" height="40" rx="4"/>
    <text class="s-title" x="245" y="70" text-anchor="middle">52</text>
    <rect class="s-accent" x="280" y="44" width="60" height="40" rx="4"/>
    <text class="s-title" x="310" y="70" text-anchor="middle">82</text>
    <rect class="s-box" x="345" y="44" width="60" height="40" rx="4"/>
    <text class="s-title" x="375" y="70" text-anchor="middle">1A</text>
    <rect class="s-box" x="410" y="44" width="60" height="40" rx="4"/>
    <text class="s-title" x="440" y="70" text-anchor="middle">4F</text>
    <rect class="s-box" x="475" y="44" width="60" height="40" rx="4"/>
    <text class="s-title" x="505" y="70" text-anchor="middle">07</text>
    <path class="s-line" d="M180 84 L200 128 M180 84 L500 128"/>
    <text class="s-small" x="100" y="152" text-anchor="end">0x3C en binaire</text>
    <rect class="s-box" x="200" y="128" width="40" height="36" rx="3"/>
    <text class="s-text" x="220" y="151" text-anchor="middle">0</text>
    <rect class="s-box" x="240" y="128" width="40" height="36" rx="3"/>
    <text class="s-text" x="260" y="151" text-anchor="middle">0</text>
    <rect class="s-box" x="280" y="128" width="40" height="36" rx="3"/>
    <text class="s-text" x="300" y="151" text-anchor="middle">1</text>
    <rect class="s-box" x="320" y="128" width="40" height="36" rx="3"/>
    <text class="s-text" x="340" y="151" text-anchor="middle">1</text>
    <rect class="s-box" x="360" y="128" width="40" height="36" rx="3"/>
    <text class="s-text" x="380" y="151" text-anchor="middle">1</text>
    <rect class="s-box" x="400" y="128" width="40" height="36" rx="3"/>
    <text class="s-text" x="420" y="151" text-anchor="middle">1</text>
    <rect class="s-warm" x="440" y="128" width="40" height="36" rx="3"/>
    <text class="s-text" x="460" y="151" text-anchor="middle">0</text>
    <rect class="s-ok" x="480" y="128" width="40" height="36" rx="3"/>
    <text class="s-text" x="500" y="151" text-anchor="middle">0</text>
    <text class="s-small" x="220" y="182" text-anchor="middle">b7</text>
    <text class="s-small" x="460" y="182" text-anchor="middle">b1</text>
    <text class="s-small" x="500" y="182" text-anchor="middle">b0</text>
    <path class="s-line" d="M460 188 V214 M500 188 V242"/>
    <text class="s-small" x="452" y="218" text-anchor="end">b1 = bit U/L : 0 adresse universelle (OUI), 1 adresse locale</text>
    <text class="s-small" x="492" y="246" text-anchor="end">b0 = bit I/G : 0 unicast (une carte), 1 groupe (multicast, diffusion)</text>
  </svg>
  <figcaption>L'adresse 3C:52:82:1A:4F:07. Les deux bits de poids faible du premier octet ont un sens particulier : ici, 0x3C = 0011 1100, donc b0 = 0 (unicast) et b1 = 0 (adresse universelle, attribuée par un fabricant).</figcaption>
</figure>

<h3>Unicast, multicast et diffusion</h3>
<p>Le <strong>bit de poids faible du premier octet</strong>, appelé bit I/G (<em>Individual/Group</em>), indique à qui la trame est destinée :</p>
<ul>
  <li><strong>0 : adresse unicast</strong>, qui désigne une seule carte réseau. C'est le cas de toutes les adresses de cartes ;</li>
  <li><strong>1 : adresse de groupe</strong>, qui désigne un ensemble de récepteurs. Les adresses <strong>multicast</strong> s'adressent aux machines abonnées à un groupe : les multicasts IPv4 utilisent des adresses MAC qui commencent par <code>01:00:5E</code>, les multicasts IPv6 des adresses qui commencent par <code>33:33</code>. L'adresse de <strong>diffusion</strong> (<em>broadcast</em>) <code>FF:FF:FF:FF:FF:FF</code>, composée uniquement de bits à 1, s'adresse à toutes les machines du réseau local.</li>
</ul>
<p>Règle pratique : il suffit de regarder le <strong>deuxième chiffre hexadécimal</strong> de l'adresse. S'il est impair (1, 3, 5, 7, 9, B, D, F), le bit I/G vaut 1 et l'adresse est une adresse de groupe. Une adresse source est toujours unicast : une trame ne peut pas être émise « par un groupe ».</p>
<p>Le bit suivant, appelé bit U/L (<em>Universal/Local</em>), distingue l'adresse <strong>universelle</strong>, gravée par le fabricant à partir de son OUI (bit à 0), de l'adresse <strong>administrée localement</strong> (bit à 1), choisie par un logiciel ou un administrateur. Une adresse unicast administrée localement se reconnaît à son deuxième chiffre hexadécimal : <strong>2, 6, A ou E</strong> (par exemple <code>DA:A1:19:7C:E3:42</code>).</p>
<p>Une trame de diffusion est transmise par les commutateurs sur tous leurs ports et lue par toutes les machines : l'ensemble des machines qui reçoivent une même diffusion forme un <strong>domaine de diffusion</strong>. Les routeurs ne transmettent pas les diffusions d'un réseau à l'autre, et les VLAN découpent un commutateur en plusieurs domaines de diffusion (voir m07-c03).</p>

<h3>Les adresses MAC aléatoires du Wi-Fi</h3>
<p>Une adresse MAC fixe permet de suivre un appareil partout où il se connecte : centres commerciaux, gares, réseaux d'hôtels. Pour protéger la vie privée, les systèmes récents utilisent des <strong>adresses MAC aléatoires</strong> sur les réseaux Wi-Fi. Ce sont des adresses administrées localement (bit U/L à 1), générées par le système :</p>
<ul>
  <li><strong>Android</strong> (depuis la version 10) et <strong>iOS ou iPadOS</strong> (depuis la version 14, sous le nom d'« adresse Wi-Fi privée ») utilisent par défaut une adresse différente pour chaque réseau Wi-Fi. Les versions récentes proposent en plus, selon les cas, une adresse qui change périodiquement pour un même réseau (option « rotative » d'iOS 18, par exemple) ;</li>
  <li><strong>Windows 11</strong> propose le paramètre « Adresses matérielles aléatoires » dans Paramètres &gt; Réseau et Internet &gt; Wi-Fi, activable globalement ou réseau par réseau, avec une option de changement quotidien.</li>
</ul>
<p>Pour l'administrateur, les conséquences sont concrètes. Une <strong>réservation DHCP</strong> (voir m09-c05) ou un <strong>filtrage par adresse MAC</strong> fondé sur l'adresse gravée sur l'étiquette de l'appareil ne fonctionne plus. Un inventaire réseau voit apparaître des appareils « inconnus » qui sont en réalité des téléphones de l'entreprise. Un portail captif réclame une nouvelle authentification quand l'adresse change. Sur un réseau d'entreprise, la bonne réponse n'est pas de lutter contre la fonction, mais de ne plus fonder la sécurité sur l'adresse MAC : l'authentification 802.1X, présentée au chapitre m05-c06, identifie l'utilisateur ou l'appareil par un identifiant ou un certificat. Pour les quelques appareils qui ont besoin d'une adresse stable, l'option se désactive pour le réseau concerné, idéalement par la gestion centralisée des terminaux (MDM).</p>
<div class="callout warn"><strong>Piège</strong><p>Une adresse MAC n'est pas une preuve d'identité. Elle se modifie en une commande sur n'importe quel système (<code>ip link set dev enp0s3 address …</code> sous Linux, propriétés avancées de la carte sous Windows). Un filtrage par adresse MAC arrête un utilisateur curieux, jamais un attaquant.</p></div>

<h3>Afficher les adresses MAC</h3>
<pre><code class="lang-powershell"># Windows : adresses MAC, état et vitesse de chaque carte
Get-NetAdapter | Select-Object Name, Status, LinkSpeed, FullDuplex, MacAddress

# Windows (invite de commandes ou PowerShell) : adresse MAC par connexion
getmac /v</code></pre>
<pre class="terminal">Name     Status       LinkSpeed FullDuplex MacAddress
----     ------       --------- ---------- ----------
Ethernet Up           1 Gbps          True 3C-52-82-1A-4F-07
Wi-Fi    Disconnected 0 bps           True A4-C3-F0-55-21-9B</pre>
<pre><code class="lang-bash"># Linux : vue résumée des interfaces (état et adresse MAC)
ip -br link</code></pre>
<pre class="terminal">lo               UNKNOWN        00:00:00:00:00:00 &lt;LOOPBACK,UP,LOWER_UP&gt;
enp0s3           UP             08:00:27:5d:1c:3a &lt;BROADCAST,MULTICAST,UP,LOWER_UP&gt;</pre>
<p>Le préfixe <code>08:00:27</code> de la seconde sortie trahit une machine virtuelle VirtualBox : c'est ce que vous verrez sur les machines de vos TP. Les exemples du module reproduisent ce laboratoire ; en production, SRV-LNX01 serait une machine virtuelle de l'hôte Hyper-V SRV-HV01, et sa carte porterait une adresse commençant par <code>00:15:5d</code>, le préfixe de Hyper-V.</p>

<h2>4. Duplex et collisions : l'héritage d'Ethernet partagé</h2>
<h3>CSMA/CD, en version historique</h3>
<p>Aux débuts d'Ethernet, toutes les machines partageaient le même câble coaxial, puis le même concentrateur (voir m05-c01). Une seule pouvait émettre à la fois. Pour organiser l'accès au support, Ethernet utilisait la méthode <strong>CSMA/CD</strong> (<em>Carrier Sense Multiple Access with Collision Detection</em>) :</p>
<ol>
  <li>avant d'émettre, la carte <strong>écoute</strong> le support et attend qu'il soit libre ;</li>
  <li>elle émet en continuant d'écouter ;</li>
  <li>si deux cartes ont commencé à émettre en même temps, leurs signaux se superposent : c'est une <strong>collision</strong>. Chaque carte la détecte, émet un bref signal de brouillage (<em>jam</em>) pour avertir les autres, puis s'arrête ;</li>
  <li>chacune attend un délai aléatoire, qui double en moyenne à chaque nouvelle collision, puis retente sa chance ; après 16 échecs, la trame est abandonnée.</li>
</ol>
<p>L'ensemble des machines susceptibles d'entrer en collision forme un <strong>domaine de collision</strong>. Avec un concentrateur, tout le réseau ne forme qu'un seul domaine de collision : plus il y a de machines, plus les collisions sont fréquentes et plus le débit utile s'effondre.</p>

<h3>Semi-duplex, duplex intégral et autonégociation</h3>
<p>Une liaison en <strong>semi-duplex</strong> (<em>half-duplex</em>) ne permet d'émettre que dans un sens à la fois, comme un talkie-walkie. Une liaison en <strong>duplex intégral</strong> (<em>full-duplex</em>) permet d'émettre et de recevoir simultanément, comme un téléphone. Avec un commutateur, chaque port est relié à une seule machine par un câble qui comporte des paires distinctes pour chaque sens (ou des techniques d'annulation d'écho en Gigabit) : il n'y a plus personne avec qui entrer en collision. En duplex intégral, <strong>CSMA/CD est désactivé</strong> et les collisions n'existent plus. Chaque port de commutateur constitue son propre domaine de collision.</p>
<p>Aujourd'hui, les collisions ne relèvent plus que de l'histoire et du dépannage. Le semi-duplex n'est utilisé en pratique qu'à 10 et 100 Mbit/s ; à partir de 10 Gbit/s, la norme ne le prévoit même plus. La vitesse et le mode de duplex d'un lien sont choisis automatiquement par <strong>autonégociation</strong> : les deux extrémités annoncent leurs capacités et retiennent la meilleure combinaison commune. L'autonégociation est obligatoire en 1000BASE-T.</p>
<div class="callout warn"><strong>Piège : le défaut de duplex</strong><p>Si l'on force manuellement un côté (par exemple « 100 Mbit/s, duplex intégral ») et que l'autre reste en automatique, ce dernier ne reçoit plus d'annonce de duplex : il détecte la vitesse, mais se replie par prudence en <strong>semi-duplex</strong>. Le lien monte, le <code>ping</code> passe, mais les transferts sont lents et irréguliers. Côté semi-duplex, le compteur des collisions tardives (<em>late collisions</em>) augmente ; côté duplex intégral, ce sont les erreurs CRC et les trames trop courtes (<em>runts</em>). La règle est simple : laisser l'autonégociation des deux côtés, ou forcer les deux côtés à l'identique.</p></div>
<pre><code class="lang-cisco">SW-SIE-02# show interfaces GigabitEthernet1/0/12</code></pre>
<pre class="terminal">GigabitEthernet1/0/12 is up, line protocol is up (connected)
  Hardware is Gigabit Ethernet, address is 0c75.bd4e.120c (bia 0c75.bd4e.120c)
  [...]
  Full-duplex, 100Mb/s, media type is 10/100/1000BaseTX
  [...]
     2214 input errors, 2187 CRC, 0 frame, 0 overrun, 0 ignored
     [...]
     0 output errors, 0 collisions, 1 interface resets
     0 babbles, 0 late collision, 0 deferred</pre>
<p>Ce port de commutateur, forcé en 100 Mbit/s duplex intégral alors que l'imprimante branchée en face est restée en automatique (donc en semi-duplex), accumule des erreurs CRC : c'est la signature d'un défaut de duplex vu du côté duplex intégral. Sous Linux, <code>ethtool enp0s3</code> affiche les lignes <code>Speed</code>, <code>Duplex</code> et <code>Auto-negotiation</code> ; sous Windows, la colonne <code>FullDuplex</code> de <code>Get-NetAdapter</code> donne la même information.</p>

<h2>5. ARP : de l'adresse IP à l'adresse MAC</h2>
<h3>Le problème à résoudre</h3>
<p>Au chapitre m05-c03, le poste <code>PC-SIE-012</code> devait envoyer un paquet IP à la passerelle <code>10.10.20.254</code> dans une trame Ethernet. Il connaît l'adresse IP de la passerelle (elle figure dans sa configuration), mais une trame exige une <strong>adresse MAC de destination</strong>. Le protocole <strong>ARP</strong> (<em>Address Resolution Protocol</em>, RFC 826, 1982) répond à cette question : « quelle est l'adresse MAC de la machine qui porte telle adresse IP sur mon réseau local ? »</p>
<p>Le choix de l'adresse IP à résoudre découle de la comparaison entre l'adresse de destination et le réseau du poste, calculée grâce au masque (voir m06-c02) :</p>
<ul>
  <li>si la destination est <strong>dans le même réseau</strong> (par exemple 10.10.20.150), le poste cherche l'adresse MAC de la destination elle-même ;</li>
  <li>si la destination est <strong>dans un autre réseau</strong> (par exemple 10.10.10.30 ou un serveur sur Internet), le poste cherche l'adresse MAC de sa <strong>passerelle</strong>. Il ne demande jamais l'adresse MAC d'une machine distante : elle ne lui servirait à rien, et personne ne lui répondrait.</li>
</ul>

<h3>L'échange pas à pas</h3>
<figure class="schema">
  <svg viewBox="0 0 680 330" role="img" aria-label="Échange ARP : requête diffusée par le poste, réponse unicast de la passerelle, puis envoi du paquet IP dans une trame adressée à la passerelle">
    <rect class="s-accent" x="25" y="20" width="170" height="46" rx="5"/>
    <text class="s-text" x="110" y="40" text-anchor="middle">PC-SIE-012</text>
    <text class="s-small" x="110" y="57" text-anchor="middle">10.10.20.117</text>
    <rect class="s-box" x="255" y="20" width="170" height="46" rx="5"/>
    <text class="s-text" x="340" y="40" text-anchor="middle">Autres postes</text>
    <text class="s-small" x="340" y="57" text-anchor="middle">du VLAN 20</text>
    <rect class="s-warm" x="485" y="20" width="170" height="46" rx="5"/>
    <text class="s-text" x="570" y="40" text-anchor="middle">Passerelle</text>
    <text class="s-small" x="570" y="57" text-anchor="middle">10.10.20.254</text>
    <path class="s-line" stroke-dasharray="4 4" d="M110 66 V280 M570 66 V280"/>
    <text class="s-small" x="340" y="94" text-anchor="middle">1. Requête ARP diffusée à ff:ff:ff:ff:ff:ff</text>
    <path class="s-line-accent" d="M110 106 H565"/>
    <polygon class="s-arrow" points="332,101 342,106 332,111"/>
    <polygon class="s-arrow" points="560,101 570,106 560,111"/>
    <text class="s-small" x="340" y="124" text-anchor="middle">« Qui a 10.10.20.254 ? Répondez à 10.10.20.117 »</text>
    <text class="s-small" x="348" y="146">les autres postes l'ignorent</text>
    <text class="s-small" x="340" y="176" text-anchor="middle">2. Réponse ARP en unicast</text>
    <path class="s-line-accent" d="M570 188 H115"/>
    <polygon class="s-arrow" points="120,183 110,188 120,193"/>
    <text class="s-small" x="340" y="206" text-anchor="middle">« 10.10.20.254 est à 00:1a:2b:3c:4d:5e »</text>
    <text class="s-small" x="340" y="240" text-anchor="middle">3. Le paquet IP part dans une trame adressée à la passerelle</text>
    <path class="s-line" d="M110 252 H565"/>
    <polygon class="s-arrow" points="560,247 570,252 560,257"/>
    <text class="s-small" x="20" y="304">cache du poste : 10.10.20.254 → 00:1a:2b:3c:4d:5e</text>
    <text class="s-small" x="660" y="322" text-anchor="end">la passerelle a aussi noté l'adresse du poste</text>
  </svg>
  <figcaption>Un échange ARP : la requête est diffusée à tout le réseau local, seule la machine concernée répond, en unicast. Les deux machines conservent le résultat dans leur cache ARP.</figcaption>
</figure>
<ol>
  <li><strong>Consultation du cache.</strong> Le poste regarde d'abord son <strong>cache ARP</strong>, une table en mémoire des correspondances récemment apprises. Si l'adresse de la passerelle y figure, il construit directement la trame : aucun trafic ARP n'est émis.</li>
  <li><strong>Requête diffusée.</strong> Sinon, il émet une <strong>requête ARP</strong> dans une trame de diffusion (destination <code>ff:ff:ff:ff:ff:ff</code>, EtherType <code>0x0806</code>). Le message contient son adresse MAC et son adresse IP, et l'adresse IP recherchée ; le champ de l'adresse MAC recherchée est à zéro. Toutes les machines du VLAN reçoivent la trame ; celles qui ne portent pas l'adresse demandée l'ignorent.</li>
  <li><strong>Réponse unicast.</strong> La passerelle reconnaît son adresse IP. Elle enregistre au passage dans son propre cache la correspondance du demandeur, puis lui répond directement, en unicast : « 10.10.20.254 est à 00:1a:2b:3c:4d:5e ».</li>
  <li><strong>Mise en cache et envoi.</strong> Le poste enregistre la réponse dans son cache et peut enfin émettre la trame qui contient le paquet IP.</li>
</ol>
<p>Le message ARP lui-même ne mesure que 28 octets : type de matériel (1 pour Ethernet), type de protocole (<code>0x0800</code> pour IPv4), longueurs des adresses (6 et 4), code d'opération (1 pour une requête, 2 pour une réponse), puis les adresses MAC et IP de l'émetteur et de la cible. Avec l'en-tête Ethernet, la trame est complétée par du bourrage pour atteindre la taille minimale de 64 octets. Remarquez qu'<strong>ARP n'utilise pas IP</strong> : il est transporté directement dans la trame, ce qui explique sa position « entre les couches 2 et 3 » évoquée au chapitre m05-c02. Dans Wireshark, avec le filtre <code>arp</code>, l'échange se lit ainsi :</p>
<pre class="terminal">No.  Time      Source              Destination        Protocol Length Info
 41  6.201544  3c:52:82:1a:4f:07   ff:ff:ff:ff:ff:ff  ARP        42   Who has 10.10.20.254? Tell 10.10.20.117
 42  6.202013  00:1a:2b:3c:4d:5e   3c:52:82:1a:4f:07  ARP        60   10.10.20.254 is at 00:1a:2b:3c:4d:5e</pre>
<p>La requête mesure 42 octets parce qu'elle est capturée sur le poste émetteur, avant que la carte n'ajoute le bourrage ; la réponse, reçue du réseau, en mesure 60, bourrage compris (FCS non affiché, comme vu au chapitre m05-c03).</p>

<h3>Consulter et vider le cache ARP</h3>
<pre><code class="lang-powershell"># Windows : afficher le cache ARP (invite de commandes ou PowerShell)
arp -a

# Windows : même information en PowerShell, pour les seules adresses IPv4
Get-NetNeighbor -AddressFamily IPv4

# Windows, en administrateur : vider le cache ARP
arp -d *</code></pre>
<pre class="terminal">Interface : 10.10.20.117 --- 0xc
  Adresse Internet      Adresse physique      Type
  10.10.20.21           3c-52-82-1a-60-b2     dynamique
  10.10.20.254          00-1a-2b-3c-4d-5e     dynamique
  10.10.20.255          ff-ff-ff-ff-ff-ff     statique
  224.0.0.22            01-00-5e-00-00-16     statique
  239.255.255.250       01-00-5e-7f-ff-fa     statique</pre>
<p>Les entrées <strong>dynamiques</strong> ont été apprises par ARP et expirent si elles ne servent plus ; les entrées <strong>statiques</strong> visibles ici sont calculées par le système (adresse de diffusion du réseau, adresses multicast) et ne passent jamais par ARP. Vous reconnaissez le préfixe <code>01-00-5e</code> des multicasts IPv4. <code>Get-NetNeighbor</code> affiche en plus l'état de chaque entrée (<code>Reachable</code>, <code>Stale</code>, <code>Permanent</code>, <code>Unreachable</code>).</p>
<pre><code class="lang-bash"># Linux : afficher la table des voisins (cache ARP en IPv4)
ip neigh

# Linux : vider les entrées apprises sur une interface
sudo ip neigh flush dev enp0s3</code></pre>
<pre class="terminal">10.10.10.254 dev enp0s3 lladdr 00:1a:2b:3c:4d:61 REACHABLE
10.10.10.10 dev enp0s3 lladdr 3c:52:82:7d:10:0a STALE
10.10.10.45 dev enp0s3 FAILED</pre>
<p>Sous Linux, une entrée <code>REACHABLE</code> a été confirmée récemment ; au bout d'une trentaine de secondes sans confirmation, elle devient <code>STALE</code> (périmée) : elle reste utilisable, mais le système la vérifiera à la prochaine utilisation. <code>FAILED</code> signifie qu'une requête ARP est restée sans réponse : la machine 10.10.10.45 est éteinte, débranchée ou n'existe pas. C'est une information précieuse : un <code>ping</code> qui échoue vers une machine du même réseau, avec une entrée <code>FAILED</code> (ou <code>Unreachable</code> sous Windows), signifie que le problème se situe aux couches 1 ou 2, pas dans un pare-feu. La commande <code>ip neigh</code> affiche aussi les voisins IPv6 : en IPv6, ARP est remplacé par le protocole de découverte des voisins (NDP), qui s'appuie sur ICMPv6 (voir m06-c06).</p>
<p>Les durées de conservation varient selon les systèmes : quelques dizaines de secondes à quelques minutes sur Windows et Linux, mais <strong>4 heures par défaut</strong> sur les routeurs et commutateurs de niveau 3 Cisco. Sur ces derniers, on consulte la table avec <code>show ip arp</code> et on la vide avec <code>clear arp-cache</code>.</p>

<div class="callout tip"><strong>Astuce de pro</strong><p>Le cache ARP est un outil de diagnostic sous-estimé. Juste après un <code>ping</code> vers une machine du même réseau, <code>arp -a</code> ou <code>ip neigh</code> vous dit si elle a répondu en couche 2, même si un pare-feu bloque le <code>ping</code> lui-même : une entrée avec une adresse MAC prouve que la machine est allumée et raccordée. Et si une adresse MAC de la table ne vous dit rien, son OUI vous indique au moins le fabricant de l'appareil.</p></div>

<div class="callout cas"><strong>Cas réel</strong><p>Au siège de Transports Durand, un poste du service Commercial perd le réseau plusieurs fois par jour, pendant quelques minutes, puis tout revient. Son adresse, 10.10.20.150, lui a été attribuée par le serveur DHCP. Le technicien lance un <code>ping</code> continu vers 10.10.20.150 depuis un autre poste et affiche régulièrement le cache ARP : l'adresse MAC associée à 10.10.20.150 alterne entre deux valeurs. L'une est celle du poste ; l'autre a un OUI de fabricant de caméras de surveillance. Un prestataire a installé la semaine précédente une caméra configurée en adresse fixe 10.10.20.150, en plein milieu de la plage DHCP (10.10.20.100 à 10.10.20.200). Chaque fois que la caméra ou le poste s'annonce, les autres machines mettent à jour leur cache et le trafic part vers l'un ou l'autre. La caméra reçoit une adresse hors de la plage distribuée, documentée dans le plan d'adressage. Les adresses fixes et les plages DHCP sont traitées en m06-c04 et m09-c05.</p></div>

<h3>L'ARP gratuit</h3>
<p>Un <strong>ARP gratuit</strong> (<em>gratuitous ARP</em>) est un message ARP qu'une machine envoie spontanément, en diffusion, à propos de <strong>sa propre adresse IP</strong> : l'adresse IP de l'émetteur et l'adresse IP cible sont identiques. Personne ne l'a demandé, d'où son nom. Il sert à trois choses :</p>
<ul>
  <li><strong>annoncer</strong> sa présence au démarrage ou quand l'interface monte, pour que les voisins mettent à jour leur cache ;</li>
  <li><strong>détecter un conflit d'adresses</strong> : avant d'utiliser une adresse, les systèmes envoient une sonde ARP (<em>ARP probe</em>, RFC 5227, avec une adresse IP d'émetteur à 0.0.0.0) ; si une autre machine répond, l'adresse est déjà prise. Windows affiche alors une notification de conflit d'adresses IP ;</li>
  <li><strong>basculer une adresse</strong> d'un équipement à un autre : quand un pare-feu de secours, un nœud de cluster ou une machine virtuelle déplacée reprend une adresse IP, il émet un ARP gratuit pour que tous les voisins remplacent immédiatement l'ancienne adresse MAC par la nouvelle. Sans lui, les voisins continueraient d'envoyer les trames vers un équipement qui ne répond plus, jusqu'à l'expiration de leur cache.</li>
</ul>

<div class="callout cas"><strong>Cas réel</strong><p>Un lundi à 6 heures, pendant une fenêtre de maintenance, le pare-feu <code>FW-SIE-01</code> est remplacé par un modèle neuf, configuré avec les mêmes adresses. Côté Internet, il porte l'adresse publique 203.0.113.10, et il répond aussi aux requêtes ARP pour une seconde adresse publique du même bloc, 203.0.113.11, sur laquelle est publié le VPN des télétravailleurs. À 8 heures, la navigation Internet fonctionne au siège, mais aucun télétravailleur ne peut se connecter au VPN. Le routeur de l'opérateur, en amont, a bien mis à jour l'entrée de 203.0.113.10 dès que le nouveau pare-feu l'a interrogé ; en revanche, il associe toujours 203.0.113.11 à l'adresse MAC de l'<strong>ancien</strong> pare-feu, et ses entrées ARP vivent 4 heures, la valeur par défaut des routeurs Cisco. L'ARP gratuit émis au démarrage du nouveau pare-feu ne concernait que son adresse principale. Une commande du pare-feu qui émet un ARP gratuit pour chacune de ses adresses publiées rétablit le VPN en quelques secondes. Depuis, la procédure de remplacement d'un équipement inclut une étape « annoncer toutes les adresses et vérifier les caches ARP des voisins ».</p></div>

<h3>L'empoisonnement ARP, en introduction</h3>
<p>ARP date d'une époque où l'on faisait confiance à toutes les machines du réseau local : il ne comporte <strong>aucune authentification</strong>. Une machine accepte une réponse ARP, et même une réponse qu'elle n'a pas demandée, sans pouvoir vérifier qu'elle vient bien du propriétaire de l'adresse. Un attaquant connecté au même réseau local peut donc envoyer de fausses réponses affirmant que l'adresse IP de la passerelle correspond à <strong>sa</strong> propre adresse MAC. Les victimes mettent à jour leur cache et lui envoient tout leur trafic sortant ; l'attaquant le relaie vers la vraie passerelle pour rester discret. C'est l'<strong>empoisonnement ARP</strong> (<em>ARP spoofing</em> ou <em>ARP poisoning</em>), qui permet une attaque de l'homme du milieu : lecture du trafic non chiffré, vol de sessions, modification des échanges ou simple coupure.</p>
<p>Cette attaque a une limite importante : elle ne fonctionne qu'<strong>à l'intérieur d'un même domaine de diffusion</strong>, puisque les messages ARP ne traversent pas les routeurs. Les protections combinent plusieurs niveaux :</p>
<ul>
  <li><strong>sur les commutateurs administrables</strong> : la surveillance DHCP (<em>DHCP snooping</em>), qui apprend quelle adresse IP a été attribuée sur quel port, et l'<strong>inspection ARP dynamique</strong> (DAI, <em>Dynamic ARP Inspection</em>), qui rejette les messages ARP incohérents avec cette table. Ces fonctions complètent la sécurité des ports étudiée au chapitre m07-c05 ;</li>
  <li><strong>par la conception du réseau</strong> : des VLAN de taille raisonnable, un réseau invités isolé, l'authentification des équipements par 802.1X pour empêcher un appareil inconnu de se raccorder ;</li>
  <li><strong>par le chiffrement</strong> : avec HTTPS, SSH ou SMB chiffré, un attaquant placé au milieu voit passer le trafic mais ne peut ni le lire ni le modifier sans déclencher d'alerte de certificat ou de clé ;</li>
  <li><strong>par la détection</strong> : une même adresse IP annoncée par deux adresses MAC différentes est un signal d'alerte, que Wireshark signale (« duplicate use of … detected ») et que les sondes de détection d'intrusion surveillent.</li>
</ul>
<div class="callout warn"><strong>Cadre légal</strong><p>Mener un empoisonnement ARP sur un réseau sans autorisation écrite de son responsable constitue une atteinte à un système de traitement automatisé de données, pénalement sanctionnée. Ces techniques ne se pratiquent que dans un laboratoire isolé ou dans le cadre d'un audit formellement autorisé (voir m13-c01).</p></div>

<h2>Conclusion</h2>
<p>Ethernet, normalisé sous la référence IEEE 802.3, transporte les données du réseau local dans des trames au format constant : préambule, adresses MAC de destination et source, EtherType, données de 46 à 1 500 octets et FCS, pour une trame de 64 à 1 518 octets. L'adresse MAC, sur 48 bits, combine l'OUI du fabricant et un numéro de carte ; ses deux bits de poids faible distinguent unicast et groupe, adresse universelle et administrée localement, catégorie à laquelle appartiennent les adresses aléatoires du Wi-Fi. Les collisions et CSMA/CD appartiennent à l'histoire d'Ethernet partagé : avec des commutateurs en duplex intégral, elles ont disparu, sauf en cas de défaut de duplex. Enfin, ARP traduit une adresse IP locale (la destination ou la passerelle) en adresse MAC par une requête diffusée et une réponse unicast mise en cache ; dépourvu d'authentification, il doit être protégé au niveau des commutateurs et par le chiffrement. Le chapitre suivant (m05-c05) remonte à la couche transport : TCP, UDP et les ports.</p>
`,
  resume: [
    "Ethernet (IEEE 802.3) conserve le même format de trame de 10 Mbit/s à plus de 100 Gbit/s ; le trafic IP utilise le format Ethernet II.",
    "Trame Ethernet II : préambule et SFD (8 octets, couche 1), MAC destination (6), MAC source (6), EtherType (2), données (46 à 1 500), FCS (4) ; soit 64 à 1 518 octets de trame.",
    "EtherType : 0x0800 IPv4, 0x0806 ARP, 0x86DD IPv6, 0x8100 étiquette de VLAN 802.1Q ; une trame corrompue est détectée par le FCS et jetée sans retransmission.",
    "Une adresse MAC compte 48 bits : l'OUI (3 octets) identifie le fabricant, les 3 octets suivants la carte ; les hyperviseurs ont leurs propres préfixes (08:00:27 pour VirtualBox, 00:15:5D pour Hyper-V).",
    "Le bit I/G (deuxième chiffre hexadécimal impair) signale une adresse de groupe ; FF:FF:FF:FF:FF:FF est la diffusion ; un deuxième chiffre 2, 6, A ou E signale une adresse unicast administrée localement.",
    "Les terminaux Wi-Fi utilisent des adresses MAC aléatoires par réseau : les réservations DHCP et les filtrages par MAC ne sont plus fiables, l'adresse MAC n'est pas une preuve d'identité.",
    "CSMA/CD et les collisions concernent le semi-duplex historique ; avec un commutateur en duplex intégral, il n'y a plus de collision ; un défaut de duplex provoque erreurs CRC d'un côté et collisions tardives de l'autre.",
    "ARP résout l'adresse MAC d'une adresse IP du réseau local : la destination si elle est dans le même réseau, sinon la passerelle ; requête en diffusion, réponse en unicast, résultat mis en cache.",
    "Le cache se consulte avec arp -a ou Get-NetNeighbor sous Windows, ip neigh sous Linux, show ip arp sous Cisco (durée de vie de 4 heures par défaut sur Cisco).",
    "L'ARP gratuit annonce sa propre adresse : annonce au démarrage, détection de conflit, bascule d'une adresse vers un équipement de secours.",
    "ARP n'est pas authentifié : l'empoisonnement ARP permet une attaque de l'homme du milieu dans un même domaine de diffusion ; on s'en protège par DHCP snooping et inspection ARP dynamique, 802.1X et chiffrement."
  ],
  glossaire: [
    { terme: "Ethernet", definition: "Famille de technologies de réseau local normalisée par l'IEEE sous la référence 802.3, qui définit les couches 1 et 2." },
    { terme: "Trame Ethernet II", definition: "Format de trame utilisé par IP sur Ethernet : adresses MAC destination et source, EtherType, données, FCS." },
    { terme: "Préambule et SFD", definition: "Huit octets émis avant la trame pour synchroniser le récepteur et marquer le début de la trame ; ils relèvent de la couche physique." },
    { terme: "EtherType", definition: "Champ de 2 octets de la trame qui indique le protocole transporté (0x0800 pour IPv4, 0x0806 pour ARP, 0x86DD pour IPv6)." },
    { terme: "Bourrage (padding)", definition: "Octets ajoutés aux données d'une trame trop courte pour atteindre la taille minimale de 64 octets." },
    { terme: "Adresse MAC", definition: "Adresse de couche 2 sur 48 bits qui identifie une interface réseau sur le réseau local." },
    { terme: "OUI", definition: "Organizationally Unique Identifier : les 3 premiers octets d'une adresse MAC universelle, attribués par l'IEEE à un fabricant." },
    { terme: "Adresse de diffusion", definition: "Adresse MAC FF:FF:FF:FF:FF:FF, qui désigne toutes les machines du domaine de diffusion." },
    { terme: "Adresse administrée localement", definition: "Adresse MAC dont le bit U/L vaut 1, choisie par un logiciel ou un administrateur, comme les adresses aléatoires du Wi-Fi." },
    { terme: "Domaine de diffusion", definition: "Ensemble des machines qui reçoivent une même trame de diffusion ; il est limité par les routeurs et découpé par les VLAN." },
    { terme: "CSMA/CD", definition: "Méthode d'accès historique d'Ethernet en semi-duplex : écouter avant d'émettre, détecter les collisions, réessayer après un délai aléatoire." },
    { terme: "Domaine de collision", definition: "Ensemble des machines dont les émissions simultanées peuvent entrer en collision ; chaque port de commutateur forme le sien." },
    { terme: "Duplex intégral", definition: "Mode de liaison permettant d'émettre et de recevoir simultanément, sans collision possible (full-duplex)." },
    { terme: "Autonégociation", definition: "Mécanisme par lequel les deux extrémités d'un lien Ethernet choisissent automatiquement la vitesse et le duplex." },
    { terme: "ARP", definition: "Address Resolution Protocol : protocole qui trouve l'adresse MAC correspondant à une adresse IPv4 du réseau local." },
    { terme: "Cache ARP", definition: "Table en mémoire des correspondances entre adresses IP et adresses MAC récemment apprises." },
    { terme: "ARP gratuit", definition: "Message ARP diffusé spontanément par une machine à propos de sa propre adresse IP, pour l'annoncer ou détecter un conflit." },
    { terme: "Empoisonnement ARP", definition: "Attaque consistant à envoyer de fausses réponses ARP pour détourner le trafic d'une adresse IP vers la machine de l'attaquant." }
  ],
  videos: [
    { type: "recherche", titre: "trame Ethernet structure adresse MAC explication", detail: "Une présentation des champs de la trame Ethernet et du format de l'adresse MAC." },
    { type: "recherche", titre: "protocole ARP fonctionnement requête réponse", detail: "Voir un échange ARP animé, puis observé dans Wireshark." },
    { type: "chaine", titre: "Formip", detail: "Rechercher ses vidéos sur Ethernet, les adresses MAC et ARP, dans le cadre de la préparation au CCNA." },
    { type: "recherche", titre: "ARP spoofing explication homme du milieu protection", detail: "Comprendre le principe de l'empoisonnement ARP et les protections (DHCP snooping, inspection ARP dynamique)." },
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels francophones : rechercher les articles sur la table ARP et les adresses MAC aléatoires sous Windows." }
  ]
});

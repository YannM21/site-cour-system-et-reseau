COURSE.registerChapter({
  id: "m07-c01",
  objectifs: [
    "Expliquer comment un commutateur apprend les adresses MAC et construit sa table de commutation (table CAM)",
    "Prévoir, pour une trame donnée, si le commutateur la transmet, la filtre ou l'inonde",
    "Délimiter les domaines de collision et les domaines de diffusion d'un réseau comportant concentrateurs, commutateurs et routeurs",
    "Comparer les modes de commutation store-and-forward, cut-through et fragment-free",
    "Choisir entre commutateur non géré, géré, de niveau 2 ou de niveau 3, empilable ou non, selon un besoin d'entreprise",
    "Lire et exploiter la sortie de show mac address-table pour localiser un équipement sur le réseau",
    "Décrire le principe d'une attaque par débordement de table MAC et ses conséquences"
  ],
  prerequis: [
    "Chapitre m05-c04 : trame Ethernet, adresses MAC et ARP",
    "Chapitre m05-c02 : modèle OSI et rôle de chaque couche",
    "Chapitre m05-c01 : équipements d'un réseau local (concentrateur, commutateur, routeur)"
  ],
  cours: `
<h2>Introduction : le commutateur, équipement le plus répandu du réseau d'entreprise</h2>
<p>Dans une entreprise, chaque poste de travail, chaque téléphone IP, chaque imprimante et chaque borne Wi-Fi est raccordé par un câble à un port de commutateur (<em>switch</em>). C'est l'équipement réseau que le technicien manipule le plus souvent : il y branche un nouveau poste, y cherche l'origine d'une lenteur, y désactive un port suspect. Comprendre précisément ce qu'il fait d'une trame est donc indispensable avant d'apprendre à le configurer.</p>
<p>Ce chapitre ouvre le module m07. Il explique le fonctionnement interne d'un commutateur Ethernet : comment il apprend où se trouvent les machines, comment il décide de l'envoi de chaque trame et quelles sont ses limites. La structure de la trame Ethernet, le format des adresses MAC et le protocole ARP ont été étudiés au chapitre m05-c04 : ils sont utilisés ici sans être réexpliqués. La configuration d'un commutateur Cisco fait l'objet du chapitre m07-c02, les VLAN du chapitre m07-c03.</p>
<p>Les exemples s'appuient sur l'entreprise fil rouge Transports Durand. Au siège de Lyon, trois commutateurs gérés Cisco (<strong>SW-SIE-01</strong> en salle serveurs, <strong>SW-SIE-02</strong> et <strong>SW-SIE-03</strong> dans les étages) relient une quarantaine de postes et les serveurs. À l'agence de Grenoble, un petit commutateur relie les dix postes au routeur <strong>RT-GRE-01</strong>.</p>

<h2>1. Du concentrateur au commutateur</h2>
<h3>Le concentrateur : un simple répéteur</h3>
<p>Avant les commutateurs, les réseaux locaux utilisaient des concentrateurs (<em>hubs</em>). Un concentrateur est un équipement de couche 1 : il ne lit pas les trames, il se contente de recopier le signal électrique reçu sur un port vers <strong>tous</strong> les autres ports. Toutes les machines reliées partagent donc le même support : si deux d'entre elles émettent en même temps, les signaux se superposent et se détruisent. C'est une <strong>collision</strong>. Pour la gérer, les cartes réseau fonctionnaient en semi-duplex (<em>half-duplex</em>, on émet ou on reçoit, jamais les deux à la fois) et appliquaient la méthode CSMA/CD : écouter avant d'émettre, détecter la collision, attendre un délai aléatoire, réémettre.</p>
<p>Conséquences : la bande passante est partagée entre tous les postes (dix postes sur un concentrateur à 100 Mbit/s se partagent 100 Mbit/s), les collisions se multiplient quand la charge augmente, et n'importe quel poste reçoit tout le trafic des autres, ce qui facilite l'écoute clandestine. Les concentrateurs ont disparu du commerce depuis longtemps, mais on en retrouve encore parfois, oubliés sous un bureau ou dans un local technique.</p>
<h3>Le commutateur : un pont multiport intelligent</h3>
<p>Le commutateur est un équipement de couche 2. Il lit l'en-tête de chaque trame Ethernet, en particulier l'adresse MAC de destination, et n'envoie la trame que sur le port où se trouve le destinataire. Il descend directement du pont (<em>bridge</em>) des années 1980, qui ne possédait que deux ou quelques ports et prenait ses décisions par logiciel. Le commutateur moderne prend les mêmes décisions, mais sur des dizaines de ports et dans des circuits spécialisés (ASIC, <em>Application-Specific Integrated Circuit</em>), donc à la vitesse du câble.</p>
<p>Chaque port de commutateur relié à une seule machine forme un lien point à point. Il n'y a plus de support partagé, donc plus de collision possible, et le lien peut fonctionner en duplex intégral (<em>full-duplex</em>) : émission et réception simultanées, soit 1 Gbit/s dans chaque sens sur un port Gigabit. On parle de <strong>microsegmentation</strong>. CSMA/CD reste défini dans la norme mais ne sert plus en pratique.</p>
<div class="callout info"><strong>À savoir</strong><p>Le vocabulaire varie selon les documents : « commutateur », « switch » et, chez certains constructeurs, « pont » désignent le même équipement de couche 2. Dans les protocoles comme Spanning Tree (m07-c04), on parle toujours de « pont » (<em>bridge</em>) pour désigner un commutateur : c'est un héritage historique.</p></div>

<h2>2. La table MAC : la mémoire du commutateur</h2>
<h3>L'apprentissage des adresses</h3>
<p>Un commutateur neuf ne sait rien du réseau. Il apprend en observant le trafic, selon une règle unique : <strong>à chaque trame reçue, il lit l'adresse MAC source et note qu'elle se trouve derrière le port de réception</strong>. Il enregistre cette association dans sa table d'adresses MAC, aussi appelée table CAM (<em>Content Addressable Memory</em>, du nom de la mémoire matérielle très rapide qui l'héberge). Chaque entrée contient :</p>
<ul>
  <li>l'adresse MAC apprise ;</li>
  <li>le port sur lequel elle a été vue ;</li>
  <li>le VLAN auquel appartient ce port (les VLAN sont étudiés au chapitre m07-c03 ; sans configuration particulière, tous les ports sont dans le VLAN 1) ;</li>
  <li>le type d'entrée : dynamique (apprise) ou statique (configurée à la main) ;</li>
  <li>un minuteur de vieillissement, remis à zéro chaque fois que l'adresse est vue de nouveau.</li>
</ul>
<p>Retenez bien que <strong>l'apprentissage se fait sur l'adresse source</strong>, jamais sur l'adresse de destination. Une machine qui ne fait que recevoir sans jamais émettre reste inconnue du commutateur. En pratique, cela n'arrive presque jamais : toute machine allumée émet régulièrement (requêtes ARP, DHCP, annonces diverses).</p>
<figure class="schema">
  <svg viewBox="0 0 640 330" role="img" aria-label="Commutateur de l'agence de Grenoble avec quatre ports et sa table MAC associant chaque adresse à un port">
    <rect class="s-accent" x="40" y="120" width="250" height="70" rx="10"/>
    <text class="s-title" x="165" y="152" text-anchor="middle">Commutateur</text>
    <text class="s-small" x="165" y="172" text-anchor="middle">agence de Grenoble</text>
    <rect class="s-box" x="20" y="20" width="110" height="50" rx="6"/>
    <text class="s-text" x="75" y="42" text-anchor="middle">PC-GRE-001</text>
    <text class="s-small" x="75" y="60" text-anchor="middle">…:0a:01</text>
    <rect class="s-box" x="200" y="20" width="110" height="50" rx="6"/>
    <text class="s-text" x="255" y="42" text-anchor="middle">PC-GRE-002</text>
    <text class="s-small" x="255" y="60" text-anchor="middle">…:0a:02</text>
    <rect class="s-box" x="20" y="250" width="110" height="50" rx="6"/>
    <text class="s-text" x="75" y="272" text-anchor="middle">PC-GRE-003</text>
    <text class="s-small" x="75" y="290" text-anchor="middle">…:0a:03</text>
    <rect class="s-warm" x="200" y="250" width="110" height="50" rx="6"/>
    <text class="s-text" x="255" y="272" text-anchor="middle">RT-GRE-01</text>
    <text class="s-small" x="255" y="290" text-anchor="middle">…:fe:01</text>
    <path class="s-line" d="M75 70 V120 M255 70 V120 M75 190 V250 M255 190 V250"/>
    <text class="s-small" x="88" y="110">port 1</text>
    <text class="s-small" x="268" y="110">port 2</text>
    <text class="s-small" x="88" y="212">port 3</text>
    <text class="s-small" x="268" y="212">port 4</text>
    <rect class="s-ok" x="360" y="70" width="260" height="190" rx="8"/>
    <text class="s-title" x="490" y="98" text-anchor="middle">Table MAC (CAM)</text>
    <text class="s-small" x="380" y="126">Adresse MAC</text>
    <text class="s-small" x="520" y="126">Port</text>
    <text class="s-small" x="575" y="126">VLAN</text>
    <path class="s-line" d="M375 134 H605"/>
    <text class="s-small" x="380" y="156">…:0a:01</text>
    <text class="s-small" x="520" y="156">1</text>
    <text class="s-small" x="575" y="156">1</text>
    <text class="s-small" x="380" y="182">…:0a:02</text>
    <text class="s-small" x="520" y="182">2</text>
    <text class="s-small" x="575" y="182">1</text>
    <text class="s-small" x="380" y="208">…:0a:03</text>
    <text class="s-small" x="520" y="208">3</text>
    <text class="s-small" x="575" y="208">1</text>
    <text class="s-small" x="380" y="234">…:fe:01</text>
    <text class="s-small" x="520" y="234">4</text>
    <text class="s-small" x="575" y="234">1</text>
    <path class="s-line-accent" d="M290 155 H360"/>
  </svg>
  <figcaption>La table MAC associe chaque adresse source observée au port de réception. Elle se remplit automatiquement au fil du trafic.</figcaption>
</figure>

<h3>La taille de la table</h3>
<p>La table CAM est une mémoire matérielle de taille finie. Un petit commutateur d'accès peut stocker de 8 000 à 16 000 adresses, un commutateur de cœur de réseau plusieurs dizaines ou centaines de milliers. C'est largement suffisant pour une PME comme Transports Durand, qui compte moins de deux cents équipements, mais cette limite devient une cible pour un attaquant (section 9).</p>

<h2>3. Transmettre, filtrer ou inonder : les trois décisions</h2>
<p>Pour chaque trame reçue, une fois l'adresse source apprise, le commutateur consulte sa table avec l'adresse MAC de destination et prend l'une de trois décisions :</p>
<pre class="schema">
  Trame reçue sur le port P
        │
        ▼
  Apprentissage : MAC source → port P (création ou rafraîchissement)
        │
        ▼
  Destination = diffusion (ff:ff:ff:ff:ff:ff) ou multidiffusion ?
        ├── oui → INONDATION : copie sur tous les ports du VLAN, sauf P
        │
        └── non → destination présente dans la table ?
                    ├── non → INONDATION (unicast inconnu)
                    └── oui → port de destination = P ?
                                ├── oui → FILTRAGE : la trame est détruite
                                └── non → TRANSMISSION sur ce seul port
</pre>
<ul>
  <li><strong>Transmission</strong> (<em>forwarding</em>) : la destination est connue et se trouve derrière un autre port ; la trame n'est envoyée que sur ce port. C'est le cas normal, qui fait tout l'intérêt du commutateur.</li>
  <li><strong>Filtrage</strong> (<em>filtering</em>) : la destination se trouve derrière le port même d'où vient la trame. Cela arrive quand un concentrateur ou un petit commutateur non géré est branché sur ce port : les deux machines se sont déjà « entendues » en aval, le commutateur ne renvoie rien.</li>
  <li><strong>Inondation</strong> (<em>flooding</em>) : la trame est copiée sur tous les ports du même VLAN, sauf le port d'arrivée. Elle concerne trois cas : les trames de diffusion (<em>broadcast</em>, par exemple une requête ARP ou une découverte DHCP), les trames de multidiffusion (<em>multicast</em>) lorsque le commutateur n'a pas de mécanisme spécifique pour les gérer, et les trames <strong>unicast inconnues</strong>, dont la destination n'est pas encore dans la table.</li>
</ul>
<div class="callout warn"><strong>Piège classique</strong><p>Ne confondez pas diffusion et unicast inconnu. Une trame de diffusion est destinée à tout le monde par nature et sera toujours inondée. Une trame unicast inconnue est destinée à une seule machine ; elle n'est inondée que tant que le commutateur ignore où se trouve cette machine. Dès que le destinataire répond, son adresse est apprise et les trames suivantes sont transmises sur un seul port.</p></div>

<h3>Déroulé complet à l'agence de Grenoble</h3>
<p>Reprenons le commutateur du schéma précédent, juste après son redémarrage : sa table est vide. PC-GRE-001 veut joindre PC-GRE-003, dont il connaît l'adresse IP.</p>
<ol>
  <li>PC-GRE-001 ne connaît pas l'adresse MAC de PC-GRE-003 : il émet une requête ARP en diffusion (voir m05-c04). Le commutateur apprend « …:0a:01 sur le port 1 », puis inonde la trame de diffusion sur les ports 2, 3 et 4.</li>
  <li>Seul PC-GRE-003 se reconnaît et répond par une trame unicast adressée à …:0a:01. Le commutateur apprend « …:0a:03 sur le port 3 », trouve …:0a:01 dans sa table et transmet la réponse uniquement sur le port 1.</li>
  <li>Toutes les trames suivantes entre les deux postes sont transmises de port à port, sans que PC-GRE-002 ni le routeur ne les voient.</li>
</ol>
<p>En quelques millisecondes, sans aucune configuration, le commutateur a appris l'emplacement des deux machines. C'est pourquoi un commutateur non géré fonctionne dès qu'on le branche (<em>plug and play</em>).</p>

<h2>4. Le vieillissement des entrées</h2>
<p>Les machines bougent : un portable passe d'un bureau à une salle de réunion, un poste est remplacé, une machine virtuelle migre d'un hyperviseur à un autre. Une entrée qui n'est plus valable doit donc disparaître. C'est le rôle du <strong>vieillissement</strong> (<em>aging</em>) : si une adresse n'est pas revue pendant un certain délai, son entrée est supprimée. Sur les commutateurs Cisco, ce délai vaut par défaut <strong>300 secondes</strong> (5 minutes) ; il se consulte et se modifie ainsi :</p>
<pre><code class="lang-cisco">SW-SIE-02# show mac address-table aging-time
SW-SIE-02# configure terminal
SW-SIE-02(config)# mac address-table aging-time 600</code></pre>
<p>Il n'y a généralement aucune raison de modifier cette valeur. Notez surtout deux comportements :</p>
<ul>
  <li>si une adresse apparaît sur un autre port avant l'expiration du délai, le commutateur met immédiatement l'entrée à jour : le déplacement d'un portable est donc pris en compte dès sa première trame émise ;</li>
  <li>une entrée <strong>statique</strong>, configurée par l'administrateur, ne vieillit pas. On l'utilise rarement, par exemple pour fixer l'emplacement d'un équipement critique (l'exemple ci-dessous suppose les VLAN déjà créés, voir m07-c03) :</li>
</ul>
<pre><code class="lang-cisco">SW-SIE-01(config)# mac address-table static 0015.5db2.1a20 vlan 10 interface FastEthernet0/4</code></pre>
<p>Pour vider les entrées dynamiques, après un recâblage par exemple, on utilise <code>clear mac address-table dynamic</code>. La table se reconstruit en quelques secondes au fil du trafic, au prix d'une brève période d'inondation.</p>

<h2>5. Domaines de collision et domaines de diffusion</h2>
<p>Deux notions permettent de raisonner sur l'étendue de la propagation des trames.</p>
<ul>
  <li>Un <strong>domaine de collision</strong> est l'ensemble des équipements qui peuvent entrer en collision entre eux, c'est-à-dire qui partagent le même support. Un concentrateur ne sépare pas les domaines de collision : tous ses ports en forment un seul. <strong>Chaque port de commutateur constitue un domaine de collision distinct</strong> ; en duplex intégral, la collision devient impossible.</li>
  <li>Un <strong>domaine de diffusion</strong> est l'ensemble des équipements qui reçoivent une trame de diffusion émise par l'un d'eux. Le commutateur inonde les diffusions : il ne sépare <strong>pas</strong> les domaines de diffusion (sauf s'il est découpé en VLAN, chaque VLAN étant alors un domaine de diffusion distinct, voir m07-c03). <strong>Le routeur, lui, arrête les diffusions</strong> : chacune de ses interfaces délimite un domaine de diffusion.</li>
</ul>
<figure class="schema">
  <svg viewBox="0 0 640 300" role="img" aria-label="Comparaison des domaines de collision et de diffusion avec un routeur, un commutateur et un concentrateur">
    <rect class="s-warm" x="270" y="20" width="100" height="44" rx="8"/>
    <text class="s-text" x="320" y="47" text-anchor="middle">Routeur</text>
    <rect class="s-accent" x="90" y="120" width="140" height="44" rx="8"/>
    <text class="s-text" x="160" y="147" text-anchor="middle">Commutateur</text>
    <rect class="s-box" x="410" y="120" width="140" height="44" rx="8"/>
    <text class="s-text" x="480" y="147" text-anchor="middle">Concentrateur</text>
    <path class="s-line" d="M300 64 L160 120 M340 64 L480 120"/>
    <rect class="s-box" x="30" y="220" width="70" height="34" rx="5"/>
    <text class="s-small" x="65" y="242" text-anchor="middle">PC A</text>
    <rect class="s-box" x="125" y="220" width="70" height="34" rx="5"/>
    <text class="s-small" x="160" y="242" text-anchor="middle">PC B</text>
    <rect class="s-box" x="220" y="220" width="70" height="34" rx="5"/>
    <text class="s-small" x="255" y="242" text-anchor="middle">PC C</text>
    <path class="s-line" d="M140 164 L65 220 M160 164 V220 M180 164 L255 220"/>
    <rect class="s-box" x="380" y="220" width="70" height="34" rx="5"/>
    <text class="s-small" x="415" y="242" text-anchor="middle">PC D</text>
    <rect class="s-box" x="470" y="220" width="70" height="34" rx="5"/>
    <text class="s-small" x="505" y="242" text-anchor="middle">PC E</text>
    <path class="s-line" d="M470 164 L415 220 M490 164 L505 220"/>
    <rect class="s-line-accent" x="20" y="100" width="290" height="190" rx="14" fill="none"/>
    <rect class="s-line-accent" x="370" y="100" width="190" height="190" rx="14" fill="none"/>
    <text class="s-small" x="165" y="282" text-anchor="middle">domaine de diffusion n° 1 : 3 domaines de collision</text>
    <text class="s-small" x="465" y="282" text-anchor="middle">diffusion n° 2 : 1 collision</text>
  </svg>
  <figcaption>Le routeur sépare deux domaines de diffusion. À gauche, chaque port du commutateur est un domaine de collision ; à droite, le concentrateur forme un seul domaine de collision.</figcaption>
</figure>
<p>Sur ce schéma, on compte deux domaines de diffusion (un par interface du routeur) et, en ne considérant que les liens vers les postes, quatre domaines de collision : trois côté commutateur, un côté concentrateur. Ce type de décompte est un grand classique des examens et des entretiens techniques. Si l'on compte aussi les liens entre le routeur et les deux équipements, chacun est un domaine de collision supplémentaire côté commutateur ; côté concentrateur, le lien vers le routeur fait partie du domaine unique du concentrateur.</p>
<table>
  <thead><tr><th>Équipement</th><th>Couche OSI</th><th>Sépare les domaines de collision ?</th><th>Sépare les domaines de diffusion ?</th></tr></thead>
  <tbody>
    <tr><td>Concentrateur (hub)</td><td>1</td><td>Non</td><td>Non</td></tr>
    <tr><td>Commutateur (switch)</td><td>2</td><td>Oui, un par port</td><td>Non (oui entre VLAN différents)</td></tr>
    <tr><td>Routeur</td><td>3</td><td>Oui, un par interface</td><td>Oui, un par interface</td></tr>
  </tbody>
</table>
<p>Pourquoi limiter la taille d'un domaine de diffusion ? Parce que chaque diffusion est traitée par toutes les machines du domaine. Avec quelques dizaines de postes, c'est négligeable ; avec plusieurs centaines, le bruit de fond des diffusions (ARP, DHCP, découverte de services) consomme bande passante et processeur, et une panne ou une boucle s'étend à tout le domaine. C'est l'une des raisons d'être des VLAN (m07-c03).</p>

<h2>6. Les modes de commutation</h2>
<p>Un commutateur peut commencer à retransmettre une trame plus ou moins tôt après avoir commencé à la recevoir. On distingue trois modes :</p>
<table>
  <thead><tr><th>Mode</th><th>Principe</th><th>Avantage</th><th>Inconvénient</th></tr></thead>
  <tbody>
    <tr><td>Store-and-forward (stockage puis retransmission)</td><td>La trame est reçue entièrement et mise en mémoire ; sa somme de contrôle (FCS) est vérifiée avant la retransmission</td><td>Les trames corrompues sont détruites ; permet de passer d'un débit à un autre (100 Mbit/s vers 1 Gbit/s)</td><td>Latence proportionnelle à la taille de la trame</td></tr>
    <tr><td>Cut-through (commutation à la volée)</td><td>La retransmission commence dès que l'adresse de destination (6 premiers octets après le préambule) est lue</td><td>Latence minimale et constante</td><td>Les trames corrompues sont propagées ; impossible entre ports de débits différents</td></tr>
    <tr><td>Fragment-free</td><td>Variante du cut-through : on attend les 64 premiers octets avant de retransmettre</td><td>Élimine les fragments de collision (trames de moins de 64 octets)</td><td>Intérêt devenu marginal depuis la disparition des collisions</td></tr>
  </tbody>
</table>
<p>Quelques chiffres pour fixer les idées : recevoir entièrement une trame de 1 518 octets prend environ 12 microsecondes à 1 Gbit/s (1 518 × 8 bits / 10<sup>9</sup> bit/s) et 1,2 microseconde à 10 Gbit/s. Pour la bureautique, la téléphonie ou la vidéo, cette latence est imperceptible. La très grande majorité des commutateurs d'accès d'entreprise, dont les Cisco Catalyst de la gamme 2960 et 9200, fonctionnent en store-and-forward. Le cut-through se rencontre dans les centres de données et les environnements à très faible latence (calcul haute performance, salles de marché).</p>

<h2>7. Les familles de commutateurs</h2>
<h3>Non géré, intelligent ou géré</h3>
<ul>
  <li>Un <strong>commutateur non géré</strong> (<em>unmanaged</em>) n'a ni adresse IP ni interface d'administration. Il apprend les adresses et commute, rien de plus. Il coûte quelques dizaines d'euros et convient à un domicile ou à un bureau isolé, mais il ne permet ni VLAN, ni supervision, ni sécurisation des ports.</li>
  <li>Un <strong>commutateur intelligent</strong> (<em>smart</em> ou <em>web-managed</em>) offre une interface web simplifiée avec les fonctions essentielles : VLAN, agrégation de liens, parfois une supervision basique.</li>
  <li>Un <strong>commutateur géré</strong> (<em>managed</em>) se configure en ligne de commande (console, SSH) et souvent aussi par une interface web ou une plateforme centralisée. Il offre l'ensemble des fonctions étudiées dans ce module : VLAN et trunks, Spanning Tree, agrégation de liens, sécurité des ports, supervision par SNMP et syslog (m14-c02). C'est le standard en entreprise ; les commutateurs SW-SIE-01 à SW-SIE-03 de Transports Durand en font partie.</li>
</ul>
<h3>Niveau 2 ou niveau 3</h3>
<p>Un commutateur de <strong>niveau 2</strong> ne prend ses décisions que sur les adresses MAC. Un commutateur de <strong>niveau 3</strong> (ou multicouche) sait en plus router des paquets IP entre VLAN, à la vitesse du matériel. Dans une architecture classique, les commutateurs d'accès (ceux où se branchent les postes) sont de niveau 2 et le commutateur de cœur ou de distribution est de niveau 3. Le routage entre VLAN est étudié au chapitre m08-c03.</p>
<h3>Alimentation par le câble (PoE)</h3>
<p>De nombreux commutateurs d'accès fournissent l'alimentation électrique par le câble réseau (PoE, <em>Power over Ethernet</em>) aux téléphones IP, bornes Wi-Fi et caméras. Les normes successives sont 802.3af (PoE, 15,4 W par port), 802.3at (PoE+, 30 W) et 802.3bt (jusqu'à 60 W ou 90 W selon le type). Le budget PoE total du commutateur est souvent inférieur à la somme des puissances maximales de ses ports : vérifiez-le avant d'ajouter des bornes Wi-Fi.</p>
<h3>Empilement, châssis et format</h3>
<p>Quand un local technique doit accueillir plus de 48 ports, on peut <strong>empiler</strong> (<em>stack</em>) plusieurs commutateurs : des câbles spécifiques, en anneau à l'arrière des appareils, les relient par un bus à haut débit, et l'ensemble se gère comme un seul commutateur avec une seule adresse IP et une seule configuration. Un membre joue le rôle de maître (<em>active</em> chez Cisco) et un autre de secours. Chez Cisco, la technologie s'appelle StackWise sur les Catalyst 9200 et 9300 ; les autres constructeurs proposent des équivalents. Les interfaces sont alors numérotées par membre : <code>GigabitEthernet1/0/5</code> est le port 5 du membre 1, <code>GigabitEthernet2/0/5</code> celui du membre 2.</p>
<p>Les très grands réseaux utilisent des <strong>commutateurs à châssis</strong> (modulaires), dans lesquels on insère des cartes de ports, des cartes de supervision et des alimentations redondantes.</p>
<table>
  <thead><tr><th>Besoin</th><th>Choix typique</th></tr></thead>
  <tbody>
    <tr><td>Bureau isolé de 4 postes, sans exigence de sécurité</td><td>Commutateur non géré</td></tr>
    <tr><td>Étage de 40 postes avec téléphones IP</td><td>Commutateur géré de niveau 2, 48 ports PoE+</td></tr>
    <tr><td>Local technique de 120 ports</td><td>Pile de 3 commutateurs de 48 ports (une seule administration)</td></tr>
    <tr><td>Cœur de réseau d'un site, routage entre VLAN</td><td>Commutateur de niveau 3, idéalement doublé</td></tr>
  </tbody>
</table>
<div class="callout info"><strong>À savoir</strong><p>Le Catalyst 2960, encore utilisé dans Cisco Packet Tracer et dans de nombreux exemples de formation, n'est plus commercialisé depuis plusieurs années. En 2026, les commutateurs d'accès Cisco vendus sont les Catalyst de la gamme 9000 (9200, 9300), qui fonctionnent sous IOS XE. Les commandes étudiées dans ce module sont identiques sur les deux plateformes ; seule la numérotation des ports diffère (<code>FastEthernet0/1</code> sur un 2960 de laboratoire, <code>GigabitEthernet1/0/1</code> sur un 9200).</p></div>

<h2>8. Observer la table MAC sur un commutateur Cisco</h2>
<h3>La commande show mac address-table</h3>
<p>Sur un commutateur géré, la table MAC se consulte en mode privilégié. L'option <code>dynamic</code> masque les entrées internes que le commutateur réserve à son propre usage :</p>
<pre class="terminal">SW-SIE-02# show mac address-table dynamic
          Mac Address Table
-------------------------------------------

Vlan    Mac Address       Type        Ports
----    -----------       --------    -----
   1    0019.e7a1.1119    DYNAMIC     Gi0/1
   1    3c52.8211.4a01    DYNAMIC     Fa0/1
   1    3c52.8211.4a02    DYNAMIC     Fa0/2
   1    3c52.8211.4a07    DYNAMIC     Fa0/7
   1    0015.5db2.1a20    DYNAMIC     Gi0/1
   1    0015.5db2.1a30    DYNAMIC     Gi0/1
Total Mac Addresses for this criterion: 6</pre>
<p>Cette sortie a été relevée avant la mise en place des VLAN (m07-c03) : tous les ports sont encore dans le VLAN 1 par défaut. Les adresses MAC sont affichées au format Cisco, en trois groupes de quatre chiffres hexadécimaux séparés par des points. L'adresse <code>3c52.8211.4a01</code> correspond donc à <code>3c:52:82:11:4a:01</code> sous Linux et <code>3C-52-82-11-4A-01</code> sous Windows. Les postes sont directement branchés sur les ports Fa0/1, Fa0/2 et Fa0/7 ; les autres adresses ont été apprises sur Gi0/1, le lien montant (<em>uplink</em>) vers SW-SIE-01 : elles appartiennent à des machines situées derrière ce commutateur, notamment des serveurs.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Un port qui porte une seule adresse MAC est un port « d'accès » où est branché un équipement final. Un port qui en porte des dizaines est soit un lien vers un autre commutateur, soit un port sur lequel quelqu'un a branché un petit commutateur ou un hyperviseur. Cette lecture rapide permet de cartographier un réseau mal documenté.</p></div>
<h3>Les variantes utiles</h3>
<pre><code class="lang-cisco">SW-SIE-02# show mac address-table address 3c52.8211.4a07
SW-SIE-02# show mac address-table interface FastEthernet0/7
SW-SIE-02# show mac address-table vlan 1
SW-SIE-02# show mac address-table count
SW-SIE-02# clear mac address-table dynamic interface FastEthernet0/7</code></pre>
<p>La première recherche une adresse précise, la deuxième liste les adresses d'un port, la troisième celles d'un VLAN, la quatrième affiche le nombre d'entrées et l'espace disponible. La dernière efface les entrées dynamiques d'un seul port. Sur les très anciennes versions d'IOS, la commande s'écrivait <code>show mac-address-table</code>, avec un tiret : vous la rencontrerez encore dans certains tutoriels.</p>
<h3>Retrouver un poste à partir de son adresse</h3>
<p>Le cas d'usage le plus fréquent est la localisation d'un équipement : on connaît son adresse IP ou MAC et on cherche la prise murale correspondante. La méthode consiste à suivre l'adresse de commutateur en commutateur, en partant du cœur du réseau.</p>
<ol>
  <li>Obtenir l'adresse MAC : sur le poste lui-même (<code>ipconfig /all</code> sous Windows, <code>ip link</code> sous Linux), dans le serveur DHCP, ou dans la table ARP du routeur ou du commutateur de niveau 3 (<code>show ip arp</code>).</li>
  <li>Sur le commutateur de cœur, chercher l'adresse avec <code>show mac address-table address</code>. Si le port indiqué est un lien vers un autre commutateur, l'identifier avec <code>show cdp neighbors</code> (le protocole de découverte Cisco, qui affiche le nom de l'équipement voisin sur chaque port).</li>
  <li>Se connecter à ce commutateur et recommencer, jusqu'à obtenir un port qui ne porte que cette adresse : c'est là qu'est branché l'équipement.</li>
  <li>Consulter la documentation de brassage (ou la description du port, voir m07-c02) pour trouver la prise murale.</li>
</ol>
<div class="callout cas"><strong>Cas réel</strong><p>Le serveur de supervision de Transports Durand signale qu'une adresse IP inconnue, 10.10.20.187, génère un trafic anormal vers Internet. Le technicien relève l'adresse MAC associée dans la table ARP du routeur, puis la cherche sur SW-SIE-01 : elle est apprise sur Gi0/1, le lien vers SW-SIE-02. Sur SW-SIE-02, elle apparaît sur le port Fa0/14, qui ne porte qu'elle. La description du port indique « Bureau 2.14 - prise B ». Le technicien y trouve un portable personnel qu'un stagiaire a branché sur la prise murale. Le port est désactivé en attendant l'intervention du responsable de la sécurité. Sans la table MAC, il aurait fallu inspecter un par un les bureaux de l'étage. Le chapitre m07-c05 montrera comment empêcher ce type de branchement.</p></div>

<h2>9. Les limites du commutateur et un premier aperçu des attaques</h2>
<h3>Le débordement de table MAC</h3>
<p>Que se passe-t-il quand la table CAM est pleine ? Le commutateur ne peut plus apprendre de nouvelles adresses ; toute trame destinée à une adresse non apprise est un unicast inconnu, donc <strong>inondée</strong> sur tous les ports du VLAN. Le commutateur se comporte alors comme un concentrateur.</p>
<p>Une attaque par débordement de table MAC (<em>MAC flooding</em>) exploite ce comportement. L'attaquant, branché sur un port quelconque, émet en quelques secondes des centaines de milliers de trames avec des adresses MAC sources aléatoires et toutes différentes. Des outils libres, présents dans les distributions orientées sécurité, le font en une seule commande. La table se remplit d'adresses fictives, les entrées légitimes vieillissent et disparaissent, et le trafic de tout le VLAN finit par être inondé jusqu'au port de l'attaquant, qui peut alors l'écouter avec un analyseur comme Wireshark. Accessoirement, cette inondation dégrade fortement les performances du réseau.</p>
<p>La parade principale consiste à limiter le nombre d'adresses MAC autorisées par port grâce à la sécurité des ports (<em>port-security</em>), étudiée au chapitre m07-c05. La segmentation en VLAN (m07-c03) limite par ailleurs l'étendue des dégâts à un seul VLAN.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Dans un lycée, les enseignants se plaignent un matin d'une lenteur générale du réseau pédagogique, et l'équipe informatique remarque que les voyants d'activité de tous les ports clignotent en permanence, y compris ceux des postes éteints. La commande <code>show mac address-table count</code> révèle une table pleine, avec des milliers d'adresses apprises sur un seul port d'une salle informatique. Un élève y testait un outil de débordement découvert dans une vidéo. Le port est désactivé, la table vidée avec <code>clear mac address-table dynamic</code>, et le réseau redevient normal en quelques secondes. L'établissement active ensuite la sécurité des ports, limitée à une ou deux adresses, sur tous les ports des salles.</p></div>
<h3>Le battement d'adresse MAC</h3>
<p>Une même adresse MAC ne peut se trouver que derrière un seul port à la fois. Si le commutateur la voit alternativement sur deux ports, il met à jour sa table à chaque trame et signale le phénomène dans son journal :</p>
<pre class="terminal">%SW_MATM-4-MACFLAP_NOTIF: Host 3c52.8211.4a07 in vlan 1 is flapping between port Fa0/7 and port Gi0/1</pre>
<p>Ce message de « battement » (<em>flapping</em>) a deux causes principales : une boucle de commutation, qui fait tourner les mêmes trames indéfiniment dans le réseau, ou une configuration particulière de serveur (deux cartes réseau mal agrégées). Une boucle est une panne grave qui peut paralyser un site entier en quelques secondes : le protocole Spanning Tree, étudié au chapitre m07-c04, existe précisément pour l'empêcher.</p>
<h3>Ce que le commutateur ne fait pas</h3>
<p>Pour conclure sur ses limites, retenez qu'un commutateur de niveau 2 :</p>
<ul>
  <li>ne lit pas les adresses IP et ne peut pas relier deux réseaux IP différents (c'est le rôle du routeur, m08-c01) ;</li>
  <li>n'arrête pas les diffusions au sein d'un même VLAN ;</li>
  <li>ne protège pas contre les boucles sans Spanning Tree ;</li>
  <li>ne vérifie pas, par défaut, que l'adresse MAC source d'une trame est légitime : n'importe quelle machine peut usurper l'adresse d'une autre.</li>
</ul>

<h2>Conclusion</h2>
<p>Le commutateur repose sur un principe simple : apprendre l'adresse source de chaque trame et transmettre selon l'adresse de destination, en inondant ce qu'il ne connaît pas. De ce principe découlent ses qualités (microsegmentation, duplex intégral, fonctionnement immédiat) et ses limites (diffusions propagées, vulnérabilité au débordement de table, sensibilité aux boucles). La lecture de la table MAC est l'un des gestes les plus utiles du technicien réseau : elle permet de localiser un équipement, de cartographier un réseau et de détecter une anomalie. Le chapitre suivant (m07-c02) vous apprend à prendre en main un commutateur Cisco et à le configurer de façon sécurisée.</p>
`,
  resume: [
    "Un commutateur est un équipement de couche 2 qui commute les trames selon l'adresse MAC de destination ; un concentrateur, de couche 1, répète le signal sur tous ses ports.",
    "Le commutateur apprend l'adresse MAC source de chaque trame reçue et l'associe au port et au VLAN de réception dans sa table CAM.",
    "Trois décisions possibles : transmission sur un seul port (destination connue), filtrage (destination derrière le port d'arrivée), inondation (diffusion, multidiffusion ou unicast inconnu).",
    "Les entrées dynamiques vieillissent et disparaissent après 300 secondes sans trafic par défaut chez Cisco ; un déplacement est pris en compte dès la première trame.",
    "Chaque port de commutateur est un domaine de collision ; le commutateur ne sépare pas les domaines de diffusion, sauf entre VLAN ; le routeur les sépare.",
    "Store-and-forward vérifie la trame entière avant de la retransmettre ; cut-through commence dès la lecture de la destination ; fragment-free attend 64 octets.",
    "En entreprise, on utilise des commutateurs gérés ; le niveau 3 ajoute le routage entre VLAN ; l'empilement fait d'un groupe de commutateurs un seul équipement administré.",
    "show mac address-table (dynamic, address, interface, count) permet de localiser un équipement en suivant son adresse de commutateur en commutateur.",
    "Une table CAM pleine fait inonder les unicast inconnus : c'est le principe de l'attaque par débordement de table MAC, contrée par la sécurité des ports (m07-c05).",
    "Un message de battement d'adresse MAC (MACFLAP) signale le plus souvent une boucle de commutation (m07-c04)."
  ],
  glossaire: [
    { terme: "Commutateur (switch)", definition: "Équipement de couche 2 qui transmet chaque trame Ethernet vers le seul port où se trouve son destinataire, d'après sa table d'adresses MAC." },
    { terme: "Concentrateur (hub)", definition: "Équipement de couche 1, obsolète, qui répète le signal reçu sur tous ses ports ; tous les équipements reliés partagent le même support." },
    { terme: "Table MAC / table CAM", definition: "Table du commutateur qui associe chaque adresse MAC apprise à un port et à un VLAN ; elle est stockée dans une mémoire adressable par le contenu (CAM)." },
    { terme: "Apprentissage", definition: "Enregistrement, par le commutateur, de l'adresse MAC source de chaque trame reçue avec le port de réception." },
    { terme: "Inondation (flooding)", definition: "Copie d'une trame sur tous les ports du VLAN sauf celui d'arrivée ; elle concerne les diffusions, les multidiffusions et les unicast inconnus." },
    { terme: "Filtrage", definition: "Destruction d'une trame dont le destinataire se trouve derrière le port d'arrivée." },
    { terme: "Unicast inconnu", definition: "Trame destinée à une seule machine dont l'adresse MAC n'est pas encore dans la table du commutateur." },
    { terme: "Vieillissement (aging)", definition: "Suppression d'une entrée dynamique de la table MAC après un délai sans trafic de l'adresse concernée (300 secondes par défaut chez Cisco)." },
    { terme: "Domaine de collision", definition: "Ensemble des équipements partageant un même support et pouvant donc entrer en collision ; chaque port de commutateur en constitue un." },
    { terme: "Domaine de diffusion", definition: "Ensemble des équipements recevant une trame de diffusion émise par l'un d'eux ; il est délimité par les routeurs et par les VLAN." },
    { terme: "Microsegmentation", definition: "Raccordement de chaque équipement à son propre port de commutateur, ce qui supprime les collisions et permet le duplex intégral." },
    { terme: "Store-and-forward", definition: "Mode de commutation où la trame est entièrement reçue et vérifiée (FCS) avant d'être retransmise." },
    { terme: "Cut-through", definition: "Mode de commutation où la retransmission commence dès la lecture de l'adresse de destination, pour une latence minimale." },
    { terme: "Commutateur de niveau 3", definition: "Commutateur capable de router des paquets IP entre VLAN en plus de la commutation de trames." },
    { terme: "Empilement (stack)", definition: "Regroupement de plusieurs commutateurs reliés par des câbles dédiés et administrés comme un seul équipement." },
    { terme: "PoE", definition: "Power over Ethernet : alimentation électrique d'un équipement (téléphone, borne Wi-Fi, caméra) par le câble réseau (802.3af, 802.3at, 802.3bt)." },
    { terme: "MAC flooding", definition: "Attaque qui sature la table MAC avec des adresses fictives pour forcer le commutateur à inonder tout le trafic." }
  ],
  videos: [
    { type: "recherche", titre: "fonctionnement switch table MAC apprentissage", detail: "Animation montrant l'apprentissage des adresses source et les décisions de transmission ou d'inondation." },
    { type: "recherche", titre: "domaine de collision domaine de diffusion hub switch routeur", detail: "Exercices de décompte des domaines sur des schémas, très utiles avant un examen." },
    { type: "chaine", titre: "Formip", detail: "Chaîne francophone consacrée aux réseaux et aux certifications Cisco : rechercher ses vidéos sur la commutation et la table CAM." },
    { type: "recherche", titre: "show mac address-table Packet Tracer", detail: "Démonstration de la table MAC qui se remplit dans Packet Tracer en mode simulation." },
    { type: "recherche", titre: "attaque MAC flooding explication port security", detail: "Comprendre l'attaque par débordement de table et sa parade, en préparation du chapitre m07-c05." }
  ]
});

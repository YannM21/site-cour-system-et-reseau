COURSE.registerChapter({
  id: "m05-c03",
  objectifs: [
    "Décrire les quatre couches du modèle TCP/IP et les faire correspondre aux sept couches du modèle OSI",
    "Classer les principaux protocoles d'entreprise (HTTP, DNS, DHCP, SSH, TCP, UDP, IP, ICMP, Ethernet, ARP) dans la bonne couche",
    "Dérouler pas à pas l'encapsulation puis la désencapsulation d'une requête web, en citant l'en-tête ajouté à chaque couche et sa taille",
    "Expliquer ce que modifie un routeur à chaque saut (trame, adresses MAC, TTL) et ce qu'il ne modifie pas",
    "Calculer l'effet de la MTU de 1 500 octets sur la charge utile, et expliquer la fragmentation et la découverte de la MTU du chemin",
    "Réaliser une première capture avec Wireshark et isoler un échange grâce à des filtres d'affichage simples"
  ],
  prerequis: [
    "Chapitre m05-c02 : les sept couches du modèle OSI et leurs unités de données (PDU)",
    "Chapitre m05-c01 : rôle du commutateur, du routeur et de la passerelle par défaut ; bits et octets",
    "Savoir ouvrir un terminal PowerShell sous Windows et un shell Bash sous Linux (module m04)"
  ],
  cours: `
<h2>Introduction : du modèle de référence à la pile réelle</h2>
<p>Le chapitre m05-c02 a présenté le modèle OSI, la grille de lecture en sept couches que tous les professionnels utilisent pour parler des réseaux. Mais quand un poste Windows 11 ouvre une page web, ce n'est pas une « pile OSI » qui travaille : c'est la <strong>pile TCP/IP</strong>, l'ensemble de protocoles sur lequel repose Internet et la quasi-totalité des réseaux d'entreprise. Ce chapitre présente son modèle en quatre couches, montre comment il se superpose au modèle OSI, puis suit une requête web réelle chez Transports Durand, depuis le navigateur jusqu'au serveur, en-tête par en-tête.</p>
<p>Vous découvrirez aussi deux notions que le technicien rencontre très vite sur le terrain : la <strong>MTU</strong>, cette taille maximale qui explique bien des pannes « où le ping fonctionne mais l'application se bloque », et <strong>Wireshark</strong>, l'analyseur de trafic qui permet de voir de ses propres yeux les couches et les en-têtes décrits dans ce module. Les détails d'Ethernet et d'ARP sont l'objet du chapitre m05-c04, ceux de TCP et UDP du chapitre m05-c05 ; l'adressage IP occupe le module m06.</p>

<h2>1. Le modèle TCP/IP</h2>
<h3>Une pile née de la pratique</h3>
<p>La pile TCP/IP est née au milieu des années 1970 dans les travaux financés par l'agence de recherche du ministère de la Défense américain (DARPA) pour le réseau ARPANET, l'ancêtre d'Internet. Vinton Cerf et Robert Kahn publient en 1974 la description d'un protocole d'interconnexion de réseaux, qui sera ensuite scindé en deux : <strong>IP</strong> (<em>Internet Protocol</em>), qui achemine les paquets, et <strong>TCP</strong> (<em>Transmission Control Protocol</em>), qui fiabilise l'échange. Le 1er janvier 1983, ARPANET bascule entièrement sur TCP/IP ; la pile est intégrée gratuitement aux systèmes Unix universitaires, puis à tous les systèmes d'exploitation.</p>
<p>La différence avec OSI est une différence de démarche. OSI est un modèle conçu d'abord, avant les protocoles, par un organisme de normalisation. TCP/IP est l'inverse : des protocoles construits et testés sur un réseau réel, puis décrits après coup. La RFC 1122 (1989), qui fixe les exigences applicables aux hôtes d'Internet, décrit ainsi quatre couches. C'est ce pragmatisme qui a fait gagner TCP/IP : quand les produits OSI sont arrivés sur le marché, TCP/IP fonctionnait déjà partout.</p>

<h3>Les quatre couches</h3>
<ul>
  <li><strong>La couche accès réseau</strong> (<em>network access</em> ou <em>link</em>) transporte les données sur le support local : câble, fibre, ondes radio. TCP/IP ne normalise pas cette couche lui-même ; il utilise les technologies existantes, Ethernet et Wi-Fi en tête, définies par l'IEEE.</li>
  <li><strong>La couche Internet</strong> achemine les paquets d'un réseau à l'autre jusqu'à la destination finale, grâce aux adresses IP et au routage. Son protocole central est IP, en version 4 ou 6, accompagné d'ICMP pour les messages d'erreur et de diagnostic.</li>
  <li><strong>La couche transport</strong> assure la communication de bout en bout entre deux applications, identifiées par des numéros de ports. Elle offre deux services très différents : TCP, fiable et orienté connexion, et UDP, simple et sans connexion.</li>
  <li><strong>La couche application</strong> regroupe tous les protocoles directement utilisés par les programmes : HTTP pour le web, DNS pour la résolution de noms, SMTP et IMAP pour la messagerie, SSH pour l'administration à distance, SMB pour le partage de fichiers.</li>
</ul>
<p>Vous rencontrerez aussi, dans certains manuels et certaines formations constructeurs, un modèle « hybride » en <strong>cinq couches</strong> qui sépare la couche accès réseau en couche physique et couche liaison. Il ne s'agit pas d'un autre modèle, seulement d'une présentation qui conserve la distinction utile entre le signal (couche 1) et la trame (couche 2). Dans le langage courant des administrateurs, d'ailleurs, on continue de numéroter les couches à la manière d'OSI : un « commutateur de niveau 3 » ou un « problème de couche 2 » se comprennent quel que soit le modèle de référence.</p>

<h3>Correspondance entre OSI et TCP/IP</h3>
<figure class="schema">
  <svg viewBox="0 0 680 380" role="img" aria-label="Correspondance entre les sept couches du modèle OSI et les quatre couches du modèle TCP/IP, avec des exemples de protocoles">
    <text class="s-small" x="110" y="24" text-anchor="middle">Modèle OSI</text>
    <text class="s-small" x="340" y="24" text-anchor="middle">Modèle TCP/IP</text>
    <text class="s-small" x="565" y="24" text-anchor="middle">Exemples de protocoles</text>
    <rect class="s-accent" x="20" y="40" width="180" height="40" rx="5"/>
    <text class="s-text" x="110" y="65" text-anchor="middle">7 · Application</text>
    <rect class="s-accent" x="20" y="86" width="180" height="40" rx="5"/>
    <text class="s-text" x="110" y="111" text-anchor="middle">6 · Présentation</text>
    <rect class="s-accent" x="20" y="132" width="180" height="40" rx="5"/>
    <text class="s-text" x="110" y="157" text-anchor="middle">5 · Session</text>
    <rect class="s-ok" x="20" y="178" width="180" height="40" rx="5"/>
    <text class="s-text" x="110" y="203" text-anchor="middle">4 · Transport</text>
    <rect class="s-warm" x="20" y="224" width="180" height="40" rx="5"/>
    <text class="s-text" x="110" y="249" text-anchor="middle">3 · Réseau</text>
    <rect class="s-warm" x="20" y="270" width="180" height="40" rx="5"/>
    <text class="s-text" x="110" y="295" text-anchor="middle">2 · Liaison</text>
    <rect class="s-warm" x="20" y="316" width="180" height="40" rx="5"/>
    <text class="s-text" x="110" y="341" text-anchor="middle">1 · Physique</text>
    <path class="s-line" d="M200 106 H250 M200 198 H250 M200 244 H250 M200 313 H250"/>
    <rect class="s-accent" x="250" y="40" width="180" height="132" rx="5"/>
    <text class="s-title" x="340" y="102" text-anchor="middle">Application</text>
    <text class="s-small" x="340" y="122" text-anchor="middle">regroupe OSI 5, 6 et 7</text>
    <rect class="s-ok" x="250" y="178" width="180" height="40" rx="5"/>
    <text class="s-title" x="340" y="204" text-anchor="middle">Transport</text>
    <rect class="s-warm" x="250" y="224" width="180" height="40" rx="5"/>
    <text class="s-title" x="340" y="250" text-anchor="middle">Internet</text>
    <rect class="s-warm" x="250" y="270" width="180" height="86" rx="5"/>
    <text class="s-title" x="340" y="308" text-anchor="middle">Accès réseau</text>
    <text class="s-small" x="340" y="328" text-anchor="middle">regroupe OSI 1 et 2</text>
    <path class="s-line" d="M430 106 H470 M430 198 H470 M430 244 H470 M430 313 H470"/>
    <rect class="s-box" x="470" y="40" width="190" height="132" rx="5"/>
    <text class="s-small" x="480" y="84">HTTP, HTTPS, DNS, DHCP</text>
    <text class="s-small" x="480" y="104">SSH, SMTP, IMAP, SMB</text>
    <text class="s-small" x="480" y="124">SNMP, NTP, RDP, LDAP</text>
    <text class="s-small" x="480" y="144">TLS (chiffrement)</text>
    <rect class="s-box" x="470" y="178" width="190" height="40" rx="5"/>
    <text class="s-small" x="480" y="202">TCP, UDP (ports)</text>
    <rect class="s-box" x="470" y="224" width="190" height="40" rx="5"/>
    <text class="s-small" x="480" y="248">IPv4, IPv6, ICMP</text>
    <rect class="s-box" x="470" y="270" width="190" height="86" rx="5"/>
    <text class="s-small" x="480" y="300">Ethernet (802.3), Wi-Fi</text>
    <text class="s-small" x="480" y="320">ARP, PPP, PPPoE</text>
    <text class="s-small" x="480" y="340">câbles, fibre, radio</text>
  </svg>
  <figcaption>Les couches 5 à 7 d'OSI sont fusionnées dans la couche application de TCP/IP, les couches 1 et 2 dans la couche accès réseau. Les couches transport et Internet (réseau) se correspondent directement.</figcaption>
</figure>
<p>Deux remarques importantes découlent de ce schéma. D'abord, les fonctions des couches session et présentation n'ont pas disparu : elles sont prises en charge par les applications elles-mêmes ou par des bibliothèques comme TLS, qui chiffre les échanges HTTPS. Ensuite, la frontière basse de TCP/IP est la couche Internet : tout ce qui se trouve en dessous (Ethernet, Wi-Fi, fibre d'opérateur) est interchangeable. C'est ce qui permet à un même paquet IP de traverser successivement un réseau Wi-Fi, un câble Ethernet, une fibre d'opérateur et un réseau mobile sans que l'application s'en aperçoive.</p>

<h3>Les principaux protocoles par couche</h3>
<table>
  <thead><tr><th>Couche TCP/IP</th><th>Protocole</th><th>Rôle</th><th>Étudié en</th></tr></thead>
  <tbody>
    <tr><td>Application</td><td>HTTP, HTTPS</td><td>Consulter un site ou une application web ; HTTPS est HTTP protégé par TLS</td><td>m05-c05 (ports), m13-c04 (TLS)</td></tr>
    <tr><td>Application</td><td>DNS</td><td>Traduire un nom (<code>srv-lnx01.ad.durand-transports.example</code>) en adresse IP</td><td>m09-c01</td></tr>
    <tr><td>Application</td><td>DHCP</td><td>Attribuer automatiquement une adresse IP à un poste</td><td>m09-c04</td></tr>
    <tr><td>Application</td><td>SSH, RDP</td><td>Administrer une machine à distance</td><td>m03-c06</td></tr>
    <tr><td>Application</td><td>SMTP, IMAP</td><td>Envoyer et relever le courrier électronique</td><td>m05-c05</td></tr>
    <tr><td>Application</td><td>SMB, NTP, SNMP</td><td>Partager des fichiers, synchroniser l'heure, superviser</td><td>m09-c06, m14-c02</td></tr>
    <tr><td>Transport</td><td>TCP, UDP</td><td>Relier deux applications par leurs ports, avec ou sans fiabilité</td><td>m05-c05</td></tr>
    <tr><td>Internet</td><td>IPv4, IPv6</td><td>Adresser et acheminer les paquets de réseau en réseau</td><td>m06-c01, m06-c06</td></tr>
    <tr><td>Internet</td><td>ICMP</td><td>Signaler les erreurs et diagnostiquer (<code>ping</code>, <code>tracert</code>)</td><td>m15-c03</td></tr>
    <tr><td>Accès réseau</td><td>Ethernet, Wi-Fi</td><td>Transmettre des trames sur le réseau local</td><td>m05-c04, m05-c06</td></tr>
    <tr><td>Accès réseau</td><td>ARP</td><td>Trouver l'adresse MAC correspondant à une adresse IP locale</td><td>m05-c04</td></tr>
  </tbody>
</table>
<div class="callout info"><strong>À savoir</strong><p>Les protocoles s'emboîtent selon des règles précises : HTTP voyage sur TCP, DNS utilise surtout UDP (et TCP pour les réponses volumineuses), DHCP et NTP utilisent UDP, ICMP est transporté directement dans des paquets IP sans passer par TCP ni UDP, et ARP est transporté directement dans des trames Ethernet, sans IP. Ces relations expliquent beaucoup de comportements : un <code>ping</code> qui réussit prouve seulement que la couche Internet fonctionne, pas qu'un port TCP est ouvert.</p></div>

<h2>2. L'encapsulation pas à pas : une requête web</h2>
<h3>Le scénario</h3>
<p>Chez Transports Durand, l'application interne de suivi des tournées est servie par nginx sur <code>SRV-LNX01</code> (10.10.10.30, VLAN 10 des serveurs). Une responsable d'exploitation, sur le poste <code>PC-SIE-012</code> (10.10.20.117, VLAN 20 des utilisateurs), ouvre la page des tournées du jour dans son navigateur. Pour simplifier la lecture des en-têtes, l'exemple utilise HTTP sans chiffrement, sur le port 80 ; la variante HTTPS fait l'objet de la sous-section « Et avec HTTPS ? » de cette même partie. On suppose que le nom du serveur a déjà été résolu en adresse IP par le DNS et que la connexion TCP est déjà établie (la poignée de main est détaillée au chapitre m05-c05).</p>
<p>Le poste et le serveur ne sont pas dans le même réseau : la requête devra passer par la passerelle du VLAN utilisateurs, <code>10.10.20.254</code>, l'équipement qui route entre les VLAN du siège. Ce détail aura une conséquence visible dans la trame.</p>

<h3>Descente des couches chez l'émetteur</h3>
<p><strong>Couche application.</strong> Le navigateur construit une requête HTTP : une ligne de requête (<code>GET /tournees/ HTTP/1.1</code>), puis des en-têtes HTTP (<code>Host</code>, <code>User-Agent</code>, <code>Accept-Language</code>, <code>Cookie</code>). Dans notre exemple, l'ensemble pèse 420 octets. Pour les couches inférieures, ces 420 octets sont simplement des <strong>données</strong> opaques : TCP ne lit pas le HTTP.</p>
<p><strong>Couche transport.</strong> TCP place devant ces données un en-tête de <strong>20 octets</strong> au minimum (jusqu'à 60 avec des options). On y trouve notamment le <strong>port source</strong>, choisi au hasard par le système parmi les ports éphémères (ici 51744), le <strong>port de destination</strong> 80, celui du service web, ainsi que les numéros de séquence et d'acquittement qui permettent de remettre les données dans l'ordre et de détecter les pertes. Le tout forme un <strong>segment</strong> de 440 octets.</p>
<p><strong>Couche Internet.</strong> IP ajoute à son tour un en-tête de <strong>20 octets</strong> (sans options) contenant l'<strong>adresse IP source</strong> 10.10.20.117, l'<strong>adresse IP de destination</strong> 10.10.10.30, le numéro du protocole transporté (6 pour TCP, 17 pour UDP, 1 pour ICMP) et le <strong>TTL</strong> (<em>Time To Live</em>), un compteur que chaque routeur décrémente de 1 et qui fait disparaître un paquet égaré dans une boucle. Windows fixe le TTL initial à 128, Linux à 64. Le <strong>paquet</strong> mesure maintenant 460 octets.</p>
<p><strong>Couche accès réseau.</strong> Le système doit maintenant remettre ce paquet à un voisin direct sur le réseau local. Comme la destination est dans un autre réseau, ce voisin est la <strong>passerelle</strong> : la carte réseau construit donc une trame dont l'adresse MAC de destination est celle de <code>10.10.20.254</code>, et non celle du serveur, qu'elle ignore et dont elle n'a pas besoin. Elle trouve cette adresse MAC grâce au protocole ARP (voir m05-c04). L'en-tête Ethernet compte <strong>14 octets</strong> (adresse MAC de destination, adresse MAC source, type de contenu), et la trame se termine par un code de contrôle de <strong>4 octets</strong>, le FCS. La trame complète pèse 478 octets.</p>
<p><strong>Couche physique.</strong> Enfin, la carte réseau fait précéder la trame d'un préambule de 8 octets qui permet au récepteur de se synchroniser, puis émet le tout bit par bit sous forme de signaux électriques sur le câble. Entre deux trames, elle respecte un silence minimal équivalent à 12 octets.</p>

<figure class="schema">
  <svg viewBox="0 0 680 340" role="img" aria-label="Encapsulation d'une requête HTTP : données, puis en-tête TCP, en-tête IP, en-tête et fin de trame Ethernet, puis émission des bits">
    <path class="s-line" d="M132 46 V296"/>
    <polygon class="s-arrow" points="127,292 132,304 137,292"/>
    <text class="s-text" x="12" y="50">Application</text>
    <text class="s-small" x="12" y="66">données</text>
    <rect class="s-accent" x="350" y="32" width="260" height="40" rx="4"/>
    <text class="s-text" x="480" y="50" text-anchor="middle">Requête HTTP</text>
    <text class="s-small" x="480" y="66" text-anchor="middle">420 octets</text>
    <text class="s-text" x="12" y="108">Transport</text>
    <text class="s-small" x="12" y="124">segment</text>
    <rect class="s-ok" x="280" y="90" width="70" height="40" rx="4"/>
    <text class="s-text" x="315" y="108" text-anchor="middle">TCP</text>
    <text class="s-small" x="315" y="124" text-anchor="middle">20 o</text>
    <rect class="s-box" x="350" y="90" width="260" height="40" rx="4"/>
    <text class="s-small" x="480" y="115" text-anchor="middle">données HTTP (420 o)</text>
    <text class="s-text" x="12" y="166">Internet</text>
    <text class="s-small" x="12" y="182">paquet</text>
    <rect class="s-warm" x="210" y="148" width="70" height="40" rx="4"/>
    <text class="s-text" x="245" y="166" text-anchor="middle">IP</text>
    <text class="s-small" x="245" y="182" text-anchor="middle">20 o</text>
    <rect class="s-box" x="280" y="148" width="70" height="40" rx="4"/>
    <text class="s-small" x="315" y="173" text-anchor="middle">TCP</text>
    <rect class="s-box" x="350" y="148" width="260" height="40" rx="4"/>
    <text class="s-small" x="480" y="173" text-anchor="middle">données HTTP</text>
    <text class="s-text" x="12" y="224">Accès réseau</text>
    <text class="s-small" x="12" y="240">trame</text>
    <rect class="s-accent" x="140" y="206" width="70" height="40" rx="4"/>
    <text class="s-text" x="175" y="224" text-anchor="middle">Ethernet</text>
    <text class="s-small" x="175" y="240" text-anchor="middle">14 o</text>
    <rect class="s-box" x="210" y="206" width="70" height="40" rx="4"/>
    <text class="s-small" x="245" y="231" text-anchor="middle">IP</text>
    <rect class="s-box" x="280" y="206" width="70" height="40" rx="4"/>
    <text class="s-small" x="315" y="231" text-anchor="middle">TCP</text>
    <rect class="s-box" x="350" y="206" width="260" height="40" rx="4"/>
    <text class="s-small" x="480" y="231" text-anchor="middle">données HTTP</text>
    <rect class="s-accent" x="610" y="206" width="60" height="40" rx="4"/>
    <text class="s-text" x="640" y="224" text-anchor="middle">FCS</text>
    <text class="s-small" x="640" y="240" text-anchor="middle">4 o</text>
    <text class="s-text" x="12" y="282">Physique</text>
    <text class="s-small" x="12" y="298">bits</text>
    <rect class="s-box" x="140" y="264" width="530" height="40" rx="4"/>
    <text class="s-small" x="405" y="282" text-anchor="middle">préambule (8 o) + trame de 478 o, émis bit par bit :</text>
    <text class="s-small" x="405" y="298" text-anchor="middle">10101010 10101010 … 01101001 …</text>
    <text class="s-small" x="405" y="330" text-anchor="middle">Chaque couche ajoute son en-tête devant ce qu'elle reçoit de la couche supérieure.</text>
  </svg>
  <figcaption>Encapsulation de la requête de PC-SIE-012 : 420 octets de données deviennent un segment de 440 octets, un paquet de 460 octets, puis une trame de 478 octets (14 d'en-tête + 460 + 4 de FCS).</figcaption>
</figure>

<h3>La traversée du réseau</h3>
<p>Le commutateur d'étage reçoit la trame, lit l'adresse MAC de destination et la transmet vers le port qui mène à la passerelle, <strong>sans rien modifier</strong> : il ne remonte pas au-delà de la couche 2 (son fonctionnement est détaillé au chapitre m07-c01). La passerelle, elle, est un équipement de couche 3. Elle effectue une désencapsulation partielle puis une nouvelle encapsulation :</p>
<ol>
  <li>elle vérifie le FCS, puis retire l'en-tête et la fin de la trame Ethernet ;</li>
  <li>elle lit l'adresse IP de destination 10.10.10.30 et consulte sa table de routage : le réseau 10.10.10.0/24 est directement raccordé à son interface du VLAN 10 ;</li>
  <li>elle décrémente le TTL (128 devient 127) et recalcule en conséquence la somme de contrôle de l'en-tête IP ;</li>
  <li>elle construit une <strong>nouvelle trame</strong> : adresse MAC source égale à celle de sa propre interface du VLAN 10, adresse MAC de destination égale à celle de <code>SRV-LNX01</code>, nouveau FCS.</li>
</ol>
<pre class="schema">
                    Trame 1 (VLAN 20)                 Trame 2 (VLAN 10)
  PC-SIE-012  ----------------------&gt;  passerelle  ----------------------&gt;  SRV-LNX01
                                     10.10.20.254
  MAC source       PC-SIE-012                          passerelle (VLAN 10)
  MAC dest.        passerelle (VLAN 20)                SRV-LNX01
  IP source        10.10.20.117                        10.10.20.117      (inchangée)
  IP dest.         10.10.10.30                         10.10.10.30       (inchangée)
  TTL              128                                 127               (moins 1)
  Ports TCP        51744 -&gt; 80                         51744 -&gt; 80       (inchangés)
</pre>
<p>Ce tableau résume une règle que vous devez savoir réciter : <strong>les adresses MAC changent à chaque réseau traversé, les adresses IP restent les mêmes de bout en bout</strong> (sauf traduction d'adresses, voir m06-c05), et les ports ne sont pas touchés par les routeurs. Le TTL, lui, trahit le nombre de routeurs traversés : un serveur Linux qui répond au <code>ping</code> d'un poste d'un autre VLAN affiche un TTL de 63 (64 moins un saut), ce que vous avez déjà vu dans la sortie de <code>ping</code> du chapitre m05-c01.</p>

<h3>Remontée des couches chez le destinataire</h3>
<p>Sur <code>SRV-LNX01</code>, la carte réseau reçoit les bits, reconnaît le préambule et reconstitue la trame. Chaque couche retire alors l'en-tête qui la concerne et transmet le reste vers le haut : c'est la <strong>désencapsulation</strong>.</p>
<ul>
  <li>La couche accès réseau vérifie le FCS (une trame corrompue est jetée silencieusement), constate que l'adresse MAC de destination est la sienne, lit le champ type (0x0800, c'est de l'IPv4) et confie le contenu à IP.</li>
  <li>La couche Internet vérifie que l'adresse IP de destination est bien la sienne, lit le numéro de protocole (6, c'est du TCP) et transmet le segment à TCP.</li>
  <li>La couche transport lit le port de destination 80, retrouve la connexion correspondante (adresse et port du client), remet les données dans l'ordre, envoie un acquittement et livre les 420 octets au processus qui écoute sur ce port : nginx.</li>
  <li>nginx interprète la requête HTTP et prépare la réponse, qui fera le chemin inverse avec des adresses et des ports permutés : source 10.10.10.30 port 80, destination 10.10.20.117 port 51744.</li>
</ul>
<p>Chaque couche ne lit que <strong>son</strong> en-tête : c'est la communication de pair à pair vue au chapitre m05-c02. Le champ « type » d'Ethernet et le champ « protocole » d'IP jouent le rôle d'aiguillage : ils indiquent à la couche du dessus quel protocole doit recevoir le contenu, exactement comme le port indique quelle application doit recevoir les données.</p>

<h3>Et avec HTTPS ?</h3>
<p>En production, l'application devrait être servie en HTTPS, sur le port 443. L'encapsulation est la même, avec une étape supplémentaire entre l'application et TCP : <strong>TLS</strong> chiffre la requête HTTP et l'emballe dans des « enregistrements » (<em>records</em>) dotés d'un petit en-tête de 5 octets et d'un code d'authentification. Conséquence pratique : dans une capture, on voit toujours les adresses MAC, les adresses IP et les ports, mais plus le contenu HTTP, ni l'URL demandée. Le chiffrement protège les données applicatives, pas les métadonnées des couches inférieures. TLS et les certificats sont étudiés au chapitre m13-c04.</p>

<h2>3. La MTU et la fragmentation</h2>
<h3>Une taille maximale à chaque lien</h3>
<p>Une trame ne peut pas transporter une quantité illimitée de données. La <strong>MTU</strong> (<em>Maximum Transmission Unit</em>) est la taille maximale du paquet IP qu'un lien peut transporter en une seule trame. Sur Ethernet, elle vaut <strong>1 500 octets</strong> : le champ de données d'une trame Ethernet standard est limité à 1 500 octets, ce qui donne des trames d'au plus 1 518 octets (14 d'en-tête, 1 500 de données, 4 de FCS).</p>
<p>Comme les en-têtes IP et TCP occupent au minimum 40 octets, un segment TCP ne peut transporter que <strong>1 460 octets</strong> de données dans une trame pleine. Cette valeur s'appelle la <strong>MSS</strong> (<em>Maximum Segment Size</em>) ; elle est annoncée par chaque extrémité à l'ouverture de la connexion TCP.</p>
<pre class="schema">
  Trame Ethernet pleine (MTU 1 500)

  |Eth 14|IP 20|TCP 20|        données TCP : 1 460 octets (MSS)        |FCS 4|
         |&lt;------------------- paquet IP : 1 500 octets ----------------&gt;|
  |&lt;----------------------- trame : 1 518 octets ---------------------------&gt;|

  Sur le câble, chaque trame occupe en plus 8 octets de préambule
  et 12 octets de silence : 1 538 octets pour 1 460 octets utiles.
  Efficacité : 1 460 / 1 538 = 94,9 %  -&gt;  sur 1 Gbit/s, environ 949 Mbit/s,
  soit environ 118 Mo/s de données utiles au maximum.
</pre>
<p>Ce calcul explique le plafond observé lors d'une copie de fichier sur un lien Gigabit (chapitre m05-c01) : même dans des conditions idéales, les en-têtes consomment environ 5 % de la bande passante. Avec des options TCP fréquentes sous Linux (horodatages, 12 octets), la charge utile tombe à 1 448 octets et l'efficacité à environ 94 %.</p>
<p>Toutes les liaisons n'ont pas une MTU de 1 500 octets. Les accès Internet en <strong>PPPoE</strong>, encore utilisés par certains opérateurs, ajoutent 8 octets d'en-tête et ramènent la MTU à 1 492 octets. Les <strong>tunnels VPN</strong> ajoutent leurs propres en-têtes : un tunnel WireGuard utilise par défaut une MTU de 1 420 octets, et un tunnel IPsec retire de l'ordre de 50 à 80 octets selon les algorithmes. À l'inverse, certains réseaux de stockage activent les <strong>trames géantes</strong> (<em>jumbo frames</em>), avec une MTU de 9 000 octets, pour réduire la part des en-têtes ; tous les équipements du chemin doivent alors être configurés de la même façon.</p>

<h3>La fragmentation IPv4, en introduction</h3>
<p>Que se passe-t-il lorsqu'un paquet de 1 500 octets doit emprunter un lien dont la MTU est plus petite ? En IPv4, deux comportements sont possibles, selon un indicateur de l'en-tête IP appelé <strong>DF</strong> (<em>Don't Fragment</em>, ne pas fragmenter) :</p>
<ul>
  <li><strong>si DF vaut 0</strong>, le routeur <strong>fragmente</strong> le paquet : il le découpe en plusieurs morceaux, chacun doté de son propre en-tête IP. Trois champs permettent au destinataire, et à lui seul, de réassembler les fragments : l'identifiant commun, l'indicateur MF (<em>More Fragments</em>, d'autres fragments suivent) et le décalage (<em>fragment offset</em>) qui situe chaque morceau. La fragmentation coûte du temps de traitement, et la perte d'un seul fragment oblige à renvoyer le paquet entier ;</li>
  <li><strong>si DF vaut 1</strong>, le routeur détruit le paquet et renvoie à l'émetteur un message ICMP « destination inaccessible, fragmentation nécessaire » (type 3, code 4) qui indique la MTU du lien suivant. L'émetteur réduit alors la taille de ses paquets : c'est la <strong>découverte de la MTU du chemin</strong> (PMTUD, <em>Path MTU Discovery</em>).</li>
</ul>
<p>Les systèmes actuels positionnent l'indicateur DF sur leurs segments TCP et s'appuient sur la découverte de la MTU du chemin. IPv6 va plus loin : <strong>les routeurs IPv6 ne fragmentent jamais</strong> ; seul l'émetteur peut le faire, et le message ICMPv6 « Packet Too Big » remplace le message ICMP de fragmentation. IPv6 impose en outre une MTU d'au moins 1 280 octets sur tout lien (voir m06-c06).</p>
<div class="callout warn"><strong>Piège : le « trou noir » de MTU</strong><p>Si un pare-feu bloque tous les messages ICMP « par sécurité », les messages « fragmentation nécessaire » n'arrivent jamais à l'émetteur. Les petits paquets passent (le <code>ping</code> par défaut, l'ouverture de la connexion TCP, une page de connexion légère), mais les gros paquets disparaissent sans explication : la page se charge à moitié, une copie de fichier se fige, une session se bloque après l'authentification. Ne filtrez jamais aveuglément ICMP : laissez passer au minimum les messages « destination inaccessible » et, en IPv6, « Packet Too Big ».</p></div>

<h3>Tester la MTU d'un chemin</h3>
<p>La commande <code>ping</code> permet d'envoyer des paquets d'une taille précise avec l'indicateur DF. Les données d'un <code>ping</code> sont précédées d'un en-tête ICMP de 8 octets et d'un en-tête IP de 20 octets : pour remplir exactement une MTU de 1 500 octets, on demande donc 1 472 octets de données (1 472 + 8 + 20 = 1 500).</p>
<pre><code class="lang-powershell"># Windows : -f positionne l'indicateur DF, -l fixe la taille des données
ping -n 1 -f -l 1472 10.10.10.30
ping -n 1 -f -l 1473 10.10.10.30</code></pre>
<pre class="terminal">Envoi d'une requête 'Ping'  10.10.10.30 avec 1472 octets de données :
Réponse de 10.10.10.30 : octets=1472 temps&lt;1ms TTL=63
[...]
Envoi d'une requête 'Ping'  10.10.10.30 avec 1473 octets de données :
Le paquet doit être fragmenté mais paramétré DF.</pre>
<pre><code class="lang-bash"># Linux : -M do interdit la fragmentation, -s fixe la taille des données
ping -c 1 -M do -s 1472 10.10.10.30
ping -c 1 -M do -s 1473 10.10.10.30</code></pre>
<pre class="terminal">PING 10.10.10.30 (10.10.10.30) 1472(1500) bytes of data.
1480 bytes from 10.10.10.30: icmp_seq=1 ttl=63 time=0.587 ms
[...]
PING 10.10.10.30 (10.10.10.30) 1473(1501) bytes of data.
ping: local error: message too long, mtu=1500</pre>
<p>Dans ces deux cas, c'est le poste lui-même qui refuse d'émettre, car la MTU de sa propre interface est dépassée. Sur un chemin dont un lien intermédiaire a une MTU plus faible, la réponse vient d'un routeur (message ICMP de fragmentation nécessaire) ou, en cas de trou noir, n'arrive jamais : on diminue alors la taille jusqu'à trouver la plus grande valeur qui passe, et l'on en déduit la MTU du chemin. Pour afficher la MTU des interfaces locales, utilisez <code>ip link</code> sous Linux et <code>netsh interface ipv4 show subinterfaces</code> sous Windows.</p>

<div class="callout cas"><strong>Cas réel</strong><p>Après la mise en place d'un nouveau VPN pour les commerciaux de Transports Durand en télétravail, le support reçoit des appels étranges : l'application de suivi des tournées affiche la page de connexion, mais se fige dès que l'on ouvre la liste des tournées ; le <code>ping</code> de <code>SRV-LNX01</code> fonctionne parfaitement. Le technicien teste depuis un portable connecté au VPN : <code>ping -f -l 1472</code> ne reçoit aucune réponse, <code>ping -f -l 1372</code> répond. Les petites pages passent, les grosses réponses (plusieurs paquets pleins) se perdent : c'est un trou noir de MTU. Le tunnel réduit la MTU à environ 1 400 octets, et le pare-feu <code>FW-SIE-01</code> bloquait les messages ICMP qui auraient permis aux serveurs d'adapter la taille de leurs paquets. La correction combine deux mesures : autoriser les messages ICMP « destination inaccessible » sur le pare-feu, et activer sur l'équipement VPN l'ajustement de la MSS (<em>MSS clamping</em>), qui réécrit la MSS annoncée à l'ouverture des connexions TCP pour qu'elle tienne dans le tunnel.</p></div>

<h2>4. Voir les couches avec Wireshark</h2>
<h3>Présentation et installation</h3>
<p><strong>Wireshark</strong> est l'analyseur de protocoles de référence, libre et gratuit, disponible pour Windows, Linux et macOS. Il capture les trames qui passent par une interface réseau et les <strong>décode couche par couche</strong>, en affichant chaque champ de chaque en-tête. C'est l'outil qui transforme les schémas de ce module en réalité observable. Sous Windows, son installateur propose d'installer <strong>Npcap</strong>, le pilote de capture indispensable ; sous Debian ou Ubuntu, il s'installe avec <code>sudo apt install wireshark</code>, et l'on ajoute son compte au groupe <code>wireshark</code> pour capturer sans être administrateur.</p>
<p>Sur un serveur sans interface graphique, on capture en ligne de commande avec <code>tcpdump</code> (ou <code>tshark</code>, la version en ligne de commande de Wireshark), puis on ouvre le fichier sur son poste avec Wireshark :</p>
<pre><code class="lang-bash"># Sur SRV-LNX01 : capturer le trafic web échangé avec PC-SIE-012, dans un fichier
sudo tcpdump -i enp0s3 -n -w /tmp/tournees.pcap host 10.10.20.117 and port 80

# Afficher en direct, sans résolution de noms, les 20 premiers paquets ARP et ICMP
sudo tcpdump -i enp0s3 -n -c 20 arp or icmp</code></pre>
<div class="callout warn"><strong>Cadre légal</strong><p>Une capture contient potentiellement des mots de passe, des courriels et des données personnelles. Ne capturez que sur les réseaux et les machines dont vous avez la charge, dans le cadre d'une mission autorisée, et traitez les fichiers de capture comme des données sensibles : stockage protégé, suppression après analyse. Le cadre réglementaire est présenté au chapitre m13-c06.</p></div>

<h3>Lire l'écran de Wireshark</h3>
<p>Après avoir choisi l'interface (Ethernet ou Wi-Fi) et lancé la capture, Wireshark affiche trois volets :</p>
<ul>
  <li>la <strong>liste des paquets</strong>, une ligne par trame, avec son numéro, l'instant de capture en secondes depuis le début, les adresses source et destination, le protocole de plus haut niveau reconnu, la longueur et un résumé ;</li>
  <li>le <strong>détail du paquet sélectionné</strong>, organisé exactement selon les couches : une ligne repliable par en-tête, de la trame jusqu'à l'application ;</li>
  <li>les <strong>octets bruts</strong>, en hexadécimal, avec la portion correspondant au champ sélectionné mise en surbrillance.</li>
</ul>
<pre class="terminal">No.  Time      Source        Destination   Protocol Length Info
 11  2.104311  10.10.20.117  10.10.10.30   TCP        66   51744 → 80 [SYN] Seq=0 Win=64240 Len=0 MSS=1460 WS=256 SACK_PERM
 12  2.104702  10.10.10.30   10.10.20.117  TCP        66   80 → 51744 [SYN, ACK] Seq=0 Ack=1 Win=64240 Len=0 MSS=1460 SACK_PERM WS=128
 13  2.104788  10.10.20.117  10.10.10.30   TCP        54   51744 → 80 [ACK] Seq=1 Ack=1 Win=262656 Len=0
 14  2.104951  10.10.20.117  10.10.10.30   HTTP      474   GET /tournees/ HTTP/1.1
 15  2.105390  10.10.10.30   10.10.20.117  TCP        60   80 → 51744 [ACK] Seq=1 Ack=421 Win=64128 Len=0
 16  2.106812  10.10.10.30   10.10.20.117  HTTP     1078   HTTP/1.1 200 OK  (text/html)</pre>
<p>La trame 14 est notre requête. Sélectionnée, elle se déplie dans le volet de détail en une ligne par couche :</p>
<pre class="terminal">Frame 14: 474 bytes on wire (3792 bits), 474 bytes captured (3792 bits) on interface &#92;Device&#92;NPF_{6B1E0F52-…}, id 0
Ethernet II, Src: 3c:52:82:1a:4f:07, Dst: 00:1a:2b:3c:4d:5e
Internet Protocol Version 4, Src: 10.10.20.117, Dst: 10.10.10.30
Transmission Control Protocol, Src Port: 51744, Dst Port: 80, Seq: 1, Ack: 1, Len: 420
Hypertext Transfer Protocol
    GET /tournees/ HTTP/1.1&#92;r&#92;n
    Host: srv-lnx01.ad.durand-transports.example&#92;r&#92;n
    [...]</pre>
<p>Retrouvez-y tout ce que vous avez appris : 474 octets = 14 (Ethernet) + 20 (IP) + 20 (TCP) + 420 (HTTP). Deux différences avec la trame émise sur le câble sont normales. Le <strong>FCS n'apparaît pas</strong>, car la carte réseau le calcule et le vérifie elle-même, sans le transmettre au système ; le préambule non plus. Et la trame 15, émise par le serveur, mesure 60 octets alors qu'elle ne contient que 54 octets d'en-têtes : une trame Ethernet doit faire au moins 64 octets FCS compris, et l'émetteur a donc ajouté 6 octets de bourrage (voir m05-c04). Notez aussi que l'adresse MAC de destination de la trame 14 est celle de la passerelle, comme prévu. Les numéros de séquence et le drapeau <code>SYN</code> des trames 11 à 13 sont expliqués au chapitre m05-c05.</p>

<h3>Les filtres d'affichage</h3>
<p>Une capture de quelques secondes contient déjà des milliers de trames : diffusions ARP, requêtes DNS, mises à jour, synchronisations en arrière-plan. Le <strong>filtre d'affichage</strong>, saisi dans la barre verte au-dessus de la liste, ne montre que les trames qui correspondent à une expression. La barre devient verte si l'expression est valide, rouge sinon.</p>
<table>
  <thead><tr><th>Filtre d'affichage</th><th>Ce qu'il montre</th></tr></thead>
  <tbody>
    <tr><td><code>ip.addr == 10.10.10.30</code></td><td>Les paquets dont l'adresse source <em>ou</em> destination est 10.10.10.30</td></tr>
    <tr><td><code>ip.src == 10.10.20.117</code></td><td>Les paquets émis par cette adresse uniquement (<code>ip.dst</code> pour la destination)</td></tr>
    <tr><td><code>tcp.port == 80</code></td><td>Les segments TCP dont le port source ou destination est 80</td></tr>
    <tr><td><code>udp.port == 53</code></td><td>Le trafic UDP sur le port 53 (DNS)</td></tr>
    <tr><td><code>http</code>, <code>dns</code>, <code>arp</code>, <code>icmp</code></td><td>Les trames d'un protocole donné, reconnu par Wireshark</td></tr>
    <tr><td><code>eth.addr == 3c:52:82:1a:4f:07</code></td><td>Les trames émises ou reçues par cette adresse MAC</td></tr>
    <tr><td><code>ip.addr == 10.10.10.30 &amp;&amp; tcp.port == 80</code></td><td>Les deux conditions à la fois (<code>and</code> fonctionne aussi)</td></tr>
    <tr><td><code>!(arp || dns)</code></td><td>Tout sauf ARP et DNS (<code>not</code>, <code>or</code> fonctionnent aussi)</td></tr>
  </tbody>
</table>
<p>Ne confondez pas filtre d'affichage et <strong>filtre de capture</strong>. Le filtre de capture, défini avant de lancer l'enregistrement, utilise une autre syntaxe, celle de tcpdump (<code>host 10.10.10.30 and port 80</code>), et les trames écartées ne sont jamais enregistrées. Le filtre d'affichage, lui, masque seulement des trames déjà capturées : on peut le changer autant de fois qu'on le souhaite sans rien perdre. Pour un débutant, la bonne pratique est de capturer largement et de filtrer à l'affichage.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Un clic droit sur une trame TCP, puis <em>Suivre</em> &gt; <em>Flux TCP</em>, applique automatiquement le filtre de cette connexion et affiche dans une fenêtre la conversation applicative reconstituée : requête et réponse HTTP en clair, l'une à la suite de l'autre. Pour mesurer un délai, faites un clic droit sur une trame, choisissez <em>Fixer/Defixer le Temps de Réference</em> (libellé exact de l'interface française ; <em>Set/Unset Time Reference</em> en anglais) : les temps des trames suivantes sont alors comptés à partir d'elle.</p></div>

<div class="callout cas"><strong>Cas réel</strong><p>Les utilisateurs de Transports Durand trouvent l'application de suivi des tournées très lente le matin, et l'éditeur du logiciel affirme que « le réseau de l'entreprise est saturé ». Plutôt que de débattre, le technicien lance <code>tcpdump</code> sur <code>SRV-LNX01</code> pendant le pic d'activité, puis ouvre la capture dans Wireshark avec le filtre <code>ip.addr == 10.10.20.117 &amp;&amp; tcp.port == 80</code>. La mesure est sans appel : la requête HTTP arrive sur le serveur, TCP l'acquitte en moins d'une milliseconde, mais la réponse HTTP n'est émise que 4,2 secondes plus tard. Le réseau achemine donc les données instantanément dans les deux sens ; c'est l'application qui met plus de quatre secondes à préparer la page. Capture à l'appui, l'éditeur identifie une requête de base de données non optimisée. Une capture bien filtrée tranche en quelques minutes un désaccord qui aurait pu durer des semaines.</p></div>

<h2>Conclusion</h2>
<p>Le modèle TCP/IP décrit la pile réellement utilisée sur Internet et dans les entreprises, en quatre couches : accès réseau, Internet, transport et application. Il regroupe les couches 5 à 7 d'OSI dans la couche application et les couches 1 et 2 dans la couche accès réseau. À l'émission, chaque couche encapsule les données reçues de la couche supérieure en ajoutant son en-tête : TCP ajoute les ports, IP les adresses IP et le TTL, Ethernet les adresses MAC et le FCS. À chaque routeur, la trame est reconstruite avec de nouvelles adresses MAC, tandis que les adresses IP et les ports restent inchangés. La MTU de 1 500 octets limite la taille des paquets et laisse 1 460 octets de données par segment TCP ; quand un lien impose une MTU plus faible, la fragmentation ou la découverte de la MTU du chemin prend le relais, à condition de ne pas bloquer ICMP. Enfin, Wireshark et ses filtres d'affichage permettent d'observer tout cela trame par trame. Le chapitre suivant (m05-c04) ouvre la couche accès réseau : la trame Ethernet, les adresses MAC et le protocole ARP.</p>
`,
  resume: [
    "Le modèle TCP/IP compte quatre couches : accès réseau, Internet, transport et application ; il décrit la pile réellement utilisée, alors qu'OSI sert de référence et de vocabulaire.",
    "La couche application de TCP/IP regroupe les couches 5, 6 et 7 d'OSI ; la couche accès réseau regroupe les couches 1 et 2 ; transport et Internet correspondent aux couches 4 et 3.",
    "Exemples de protocoles : HTTP, DNS, DHCP, SSH en application ; TCP et UDP en transport ; IPv4, IPv6 et ICMP en Internet ; Ethernet, Wi-Fi et ARP en accès réseau.",
    "À l'émission, chaque couche ajoute son en-tête : TCP 20 octets minimum (ports, séquence), IP 20 octets (adresses IP, TTL, protocole), Ethernet 14 octets (adresses MAC, type) plus 4 octets de FCS.",
    "Pour joindre un autre réseau, la trame est adressée à la MAC de la passerelle, pas à celle du destinataire final.",
    "À chaque routeur, la trame est reconstruite : les adresses MAC changent, le TTL diminue de 1, les adresses IP et les ports restent inchangés (hors NAT).",
    "La MTU Ethernet est de 1 500 octets ; une trame pleine mesure 1 518 octets et transporte au plus 1 460 octets de données TCP (la MSS).",
    "En IPv4, un routeur fragmente un paquet trop grand si DF vaut 0, sinon il le jette et renvoie un message ICMP qui permet la découverte de la MTU du chemin ; les routeurs IPv6 ne fragmentent jamais.",
    "Bloquer tous les messages ICMP crée des trous noirs de MTU : le ping passe, mais les gros transferts se figent.",
    "Wireshark décode les trames couche par couche ; les filtres d'affichage (ip.addr, tcp.port, http, dns, arp) isolent un échange sans rien perdre de la capture."
  ],
  glossaire: [
    { terme: "Modèle TCP/IP", definition: "Modèle en quatre couches (accès réseau, Internet, transport, application) qui décrit la pile de protocoles d'Internet." },
    { terme: "Pile de protocoles", definition: "Ensemble de protocoles empilés, chacun utilisant les services de celui du dessous, implémenté dans le système d'exploitation." },
    { terme: "Couche accès réseau", definition: "Couche basse de TCP/IP qui transporte les trames sur le support local ; elle correspond aux couches 1 et 2 d'OSI." },
    { terme: "Couche Internet", definition: "Couche de TCP/IP chargée de l'adressage IP et de l'acheminement des paquets de réseau en réseau." },
    { terme: "En-tête", definition: "Bloc d'informations de contrôle ajouté devant les données par un protocole, lu uniquement par le protocole homologue du destinataire." },
    { terme: "TTL", definition: "Time To Live : compteur de l'en-tête IP décrémenté par chaque routeur ; le paquet est détruit quand il atteint zéro." },
    { terme: "MTU", definition: "Maximum Transmission Unit : taille maximale d'un paquet IP transportable en une trame sur un lien ; 1 500 octets sur Ethernet." },
    { terme: "MSS", definition: "Maximum Segment Size : quantité maximale de données qu'un segment TCP peut transporter, 1 460 octets pour une MTU de 1 500." },
    { terme: "Fragmentation", definition: "Découpage d'un paquet IP en plusieurs fragments plus petits pour franchir un lien de MTU inférieure, réassemblés par le destinataire." },
    { terme: "Indicateur DF", definition: "Don't Fragment : bit de l'en-tête IPv4 qui interdit aux routeurs de fragmenter le paquet." },
    { terme: "PMTUD", definition: "Path MTU Discovery : mécanisme par lequel l'émetteur découvre la plus petite MTU du chemin grâce aux messages ICMP." },
    { terme: "Trou noir de MTU", definition: "Panne où les gros paquets disparaissent sans message d'erreur, parce que les messages ICMP de fragmentation nécessaire sont filtrés." },
    { terme: "Wireshark", definition: "Analyseur de protocoles libre qui capture les trames et les décode champ par champ, couche par couche." },
    { terme: "Filtre d'affichage", definition: "Expression Wireshark (par exemple ip.addr == 10.10.10.30) qui masque les trames ne correspondant pas, sans les supprimer de la capture." },
    { terme: "Filtre de capture", definition: "Expression au format tcpdump appliquée avant l'enregistrement : les trames écartées ne sont jamais capturées." }
  ],
  videos: [
    { type: "recherche", titre: "modèle TCP/IP 4 couches comparaison OSI", detail: "Une présentation de la correspondance entre les deux modèles." },
    { type: "recherche", titre: "encapsulation désencapsulation réseau expliquée", detail: "Voir l'ajout et le retrait des en-têtes à chaque couche, avec animation." },
    { type: "chaine", titre: "Formip", detail: "Rechercher ses vidéos sur TCP/IP, l'encapsulation et l'analyse de trames, dans le cadre de la préparation au CCNA." },
    { type: "recherche", titre: "Wireshark tutoriel débutant français filtres", detail: "Une première prise en main de Wireshark : choix de l'interface, capture, filtres d'affichage." },
    { type: "recherche", titre: "MTU MSS fragmentation IP explication", detail: "Comprendre la MTU, la MSS et la découverte de la MTU du chemin." }
  ]
});

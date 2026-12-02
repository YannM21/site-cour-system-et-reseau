COURSE.registerChapter({
  id: "m05-c02",
  objectifs: [
    "Citer dans l'ordre les sept couches du modèle OSI et décrire le rôle de chacune",
    "Associer à chaque couche son unité de données (PDU) : bit, trame, paquet, segment ou datagramme, données",
    "Classer les principaux protocoles et équipements réseau selon la couche à laquelle ils travaillent",
    "Expliquer la communication de pair à pair entre couches de même niveau et le rôle des équipements intermédiaires",
    "Utiliser le modèle OSI pour formuler un diagnostic ordonné, par une approche ascendante ou descendante",
    "Identifier les limites du modèle OSI face à la pile TCP/IP réellement utilisée"
  ],
  prerequis: [
    "Chapitre m05-c01 : rôle d'un réseau, topologies et équipements (commutateur, routeur, pare-feu)",
    "Notions de bit et d'octet"
  ],
  cours: `
<h2>Introduction : une grille de lecture commune</h2>
<p>Quand un administrateur réseau dit « c'est un problème de couche 1 », « ce commutateur est de niveau 3 » ou « le pare-feu filtre jusqu'à la couche 7 », il utilise le vocabulaire du <strong>modèle OSI</strong>. Ce modèle découpe la communication entre deux machines en sept étapes, appelées couches, chacune avec un rôle précis. Il ne décrit pas un logiciel que l'on installe : c'est une <strong>grille de lecture</strong>, partagée par tous les professionnels, qui permet de ranger chaque protocole et chaque équipement à sa place, de comprendre ce qui dépend de quoi et, surtout, de dépanner avec méthode.</p>
<p>Ce chapitre présente les sept couches, leurs unités de données, les protocoles et équipements associés, puis montre comment le modèle sert au diagnostic. Le chapitre suivant (m05-c03) présente le modèle TCP/IP, celui qui est réellement mis en œuvre sur Internet, et détaille l'encapsulation pas à pas.</p>

<h2>1. Pourquoi un modèle en couches ?</h2>
<h3>Un peu d'histoire</h3>
<p>Dans les années 1970, chaque constructeur (IBM, Digital, Xerox) avait ses propres protocoles réseau, incompatibles avec ceux des autres. L'Organisation internationale de normalisation (ISO) a publié en 1984 le modèle de référence <strong>OSI</strong> (<em>Open Systems Interconnection</em>, interconnexion de systèmes ouverts), aujourd'hui normalisé sous la référence ISO/IEC 7498-1. L'objectif était de permettre à des systèmes de fabricants différents de communiquer, en définissant un cadre commun.</p>
<p>Les protocoles conçus spécifiquement pour OSI n'ont pratiquement pas été adoptés : c'est la pile TCP/IP, née dans le monde de la recherche américaine, qui s'est imposée avec Internet. Mais le modèle, lui, est resté comme <strong>référence pédagogique et vocabulaire professionnel</strong>. Il est enseigné partout et utilisé dans toutes les documentations de constructeurs.</p>

<h3>Le principe du découpage</h3>
<p>Le découpage en couches repose sur trois idées simples :</p>
<ul>
  <li><strong>chaque couche a une seule responsabilité</strong> : la couche physique transporte des bits, la couche réseau trouve un chemin, la couche transport garantit la livraison ;</li>
  <li><strong>chaque couche rend un service à la couche du dessus</strong> et utilise les services de la couche du dessous, sans savoir comment ils sont réalisés ;</li>
  <li><strong>on peut remplacer une couche sans toucher aux autres</strong> : un navigateur fonctionne de la même façon que le poste soit relié en Wi-Fi, en Ethernet ou en 5G, parce que les couches hautes ignorent tout du support physique.</li>
</ul>
<p>La comparaison classique est celle du courrier postal. Vous écrivez une lettre (le contenu), vous la glissez dans une enveloppe avec une adresse, La Poste la trie, la transporte par camion, par train ou par avion, puis un facteur la dépose. Vous n'avez pas besoin de savoir quel camion a été utilisé, et le chauffeur n'a pas besoin de lire votre lettre. Chacun fait son travail à son niveau.</p>

<h2>2. Les sept couches</h2>
<figure class="schema">
  <svg viewBox="0 0 680 400" role="img" aria-label="Les sept couches du modèle OSI avec leur unité de données, des exemples de protocoles et d'équipements">
    <text class="s-small" x="115" y="16" text-anchor="middle">Couche</text>
    <text class="s-small" x="290" y="16" text-anchor="middle">PDU</text>
    <text class="s-small" x="515" y="16" text-anchor="middle">Protocoles · équipements</text>
    <rect class="s-accent" x="20" y="26" width="190" height="46" rx="6"/>
    <text class="s-title" x="115" y="54" text-anchor="middle">7 · Application</text>
    <rect class="s-box" x="220" y="26" width="140" height="46" rx="6"/>
    <text class="s-text" x="290" y="54" text-anchor="middle">Données</text>
    <rect class="s-box" x="370" y="26" width="290" height="46" rx="6"/>
    <text class="s-small" x="382" y="45">HTTP, DNS, SMTP, SSH, SMB, DHCP</text>
    <text class="s-small" x="382" y="62">serveurs, proxy, pare-feu applicatif</text>
    <rect class="s-accent" x="20" y="78" width="190" height="46" rx="6"/>
    <text class="s-title" x="115" y="106" text-anchor="middle">6 · Présentation</text>
    <rect class="s-box" x="220" y="78" width="140" height="46" rx="6"/>
    <text class="s-text" x="290" y="106" text-anchor="middle">Données</text>
    <rect class="s-box" x="370" y="78" width="290" height="46" rx="6"/>
    <text class="s-small" x="382" y="97">encodage (UTF-8), formats (JPEG)</text>
    <text class="s-small" x="382" y="114">compression, chiffrement</text>
    <rect class="s-accent" x="20" y="130" width="190" height="46" rx="6"/>
    <text class="s-title" x="115" y="158" text-anchor="middle">5 · Session</text>
    <rect class="s-box" x="220" y="130" width="140" height="46" rx="6"/>
    <text class="s-text" x="290" y="158" text-anchor="middle">Données</text>
    <rect class="s-box" x="370" y="130" width="290" height="46" rx="6"/>
    <text class="s-small" x="382" y="149">ouverture, maintien et reprise</text>
    <text class="s-small" x="382" y="166">d'un dialogue (RPC, NetBIOS)</text>
    <rect class="s-ok" x="20" y="182" width="190" height="46" rx="6"/>
    <text class="s-title" x="115" y="210" text-anchor="middle">4 · Transport</text>
    <rect class="s-box" x="220" y="182" width="140" height="46" rx="6"/>
    <text class="s-text" x="290" y="202" text-anchor="middle">Segment (TCP)</text>
    <text class="s-small" x="290" y="219" text-anchor="middle">datagramme (UDP)</text>
    <rect class="s-box" x="370" y="182" width="290" height="46" rx="6"/>
    <text class="s-small" x="382" y="201">TCP, UDP, QUIC · numéros de ports</text>
    <text class="s-small" x="382" y="218">pare-feu (filtrage par port)</text>
    <rect class="s-warm" x="20" y="234" width="190" height="46" rx="6"/>
    <text class="s-title" x="115" y="262" text-anchor="middle">3 · Réseau</text>
    <rect class="s-box" x="220" y="234" width="140" height="46" rx="6"/>
    <text class="s-text" x="290" y="262" text-anchor="middle">Paquet</text>
    <rect class="s-box" x="370" y="234" width="290" height="46" rx="6"/>
    <text class="s-small" x="382" y="253">IPv4, IPv6, ICMP · adresses IP</text>
    <text class="s-small" x="382" y="270">routeur, commutateur de niveau 3</text>
    <rect class="s-warm" x="20" y="286" width="190" height="46" rx="6"/>
    <text class="s-title" x="115" y="314" text-anchor="middle">2 · Liaison</text>
    <rect class="s-box" x="220" y="286" width="140" height="46" rx="6"/>
    <text class="s-text" x="290" y="314" text-anchor="middle">Trame</text>
    <rect class="s-box" x="370" y="286" width="290" height="46" rx="6"/>
    <text class="s-small" x="382" y="305">Ethernet, Wi-Fi (802.11) · adresses MAC</text>
    <text class="s-small" x="382" y="322">commutateur, point d'accès, carte réseau</text>
    <rect class="s-warm" x="20" y="338" width="190" height="46" rx="6"/>
    <text class="s-title" x="115" y="366" text-anchor="middle">1 · Physique</text>
    <rect class="s-box" x="220" y="338" width="140" height="46" rx="6"/>
    <text class="s-text" x="290" y="366" text-anchor="middle">Bit</text>
    <rect class="s-box" x="370" y="338" width="290" height="46" rx="6"/>
    <text class="s-small" x="382" y="357">câble cuivre, fibre, ondes radio, RJ45</text>
    <text class="s-small" x="382" y="374">concentrateur, répéteur, convertisseur</text>
  </svg>
  <figcaption>Le modèle OSI : les couches 1 à 3 (couches basses) acheminent les données à travers le réseau, la couche 4 fait le lien, les couches 5 à 7 (couches hautes) concernent les applications.</figcaption>
</figure>
<p>Pour retenir l'ordre des couches, de la couche 1 à la couche 7, une phrase mnémotechnique française circule depuis longtemps : « <strong>P</strong>our <strong>L</strong>e <strong>R</strong>éseau, <strong>T</strong>out <strong>S</strong>e <strong>P</strong>asse <strong>A</strong>utomatiquement » (Physique, Liaison, Réseau, Transport, Session, Présentation, Application). Les numéros comptent autant que les noms : en entreprise, on parle beaucoup plus souvent de « couche 2 » ou de « niveau 3 » que de « couche liaison de données ».</p>

<h3>Couche 1 : physique</h3>
<p>La couche physique transporte des <strong>bits</strong> bruts, sous forme de signaux : tensions électriques sur un câble en cuivre, impulsions lumineuses dans une fibre optique, ondes radio pour le Wi-Fi. Elle définit les caractéristiques matérielles : type de câble, forme des connecteurs (RJ45, LC), brochage, fréquences, niveaux de tension, débit, longueur maximale. Elle ne sait rien du sens des bits qu'elle transporte.</p>
<p>Les équipements purement de couche 1 sont le <strong>répéteur</strong>, qui régénère un signal affaibli, le <strong>concentrateur</strong> (répéteur multiport, obsolète), et le <strong>convertisseur de média</strong>, qui passe du cuivre à la fibre. Les câbles, les prises murales et les panneaux de brassage relèvent aussi de cette couche (voir m05-c06).</p>
<p>Symptômes typiques d'un problème de couche 1 : voyant de la carte réseau éteint, câble débranché ou abîmé, message « Câble réseau non connecté » sous Windows, interface <code>DOWN</code> ou <code>NO-CARRIER</code> sous Linux, vitesse négociée trop basse, erreurs en grand nombre sur un port de commutateur.</p>

<h3>Couche 2 : liaison de données</h3>
<p>La couche liaison de données organise les bits en <strong>trames</strong> (<em>frames</em>) et assure la communication entre deux équipements <strong>directement reliés sur le même réseau local</strong>. Elle remplit trois fonctions :</p>
<ul>
  <li><strong>l'adressage physique</strong> : chaque trame porte l'adresse MAC de l'émetteur et celle du destinataire sur le réseau local ;</li>
  <li><strong>le contrôle d'accès au support</strong> : décider qui peut émettre et quand, sur un support partagé ;</li>
  <li><strong>la détection d'erreurs</strong> : chaque trame se termine par un code de contrôle (le FCS, calculé par un CRC) ; une trame corrompue est détectée et jetée. Ethernet ne la corrige pas et ne la retransmet pas : c'est aux couches supérieures de s'en apercevoir.</li>
</ul>
<p>Dans les normes IEEE 802, cette couche est divisée en deux sous-couches : la sous-couche <strong>MAC</strong> (<em>Media Access Control</em>), propre à chaque technologie (Ethernet, Wi-Fi), et la sous-couche <strong>LLC</strong> (<em>Logical Link Control</em>, IEEE 802.2), qui fait l'interface avec la couche réseau. Les protocoles de couche 2 les plus courants sont Ethernet (IEEE 802.3), le Wi-Fi (IEEE 802.11) et PPP sur certaines liaisons d'opérateur. Les équipements de couche 2 sont le <strong>commutateur</strong>, le <strong>point d'accès</strong> et la <strong>carte réseau</strong> (qui travaille à la fois aux couches 1 et 2). Ethernet et les adresses MAC sont étudiés au chapitre m05-c04, les VLAN (un mécanisme de couche 2) au chapitre m07-c03.</p>

<h3>Couche 3 : réseau</h3>
<p>La couche réseau achemine des <strong>paquets</strong> (<em>packets</em>) d'un réseau à un autre, éventuellement à travers de nombreux intermédiaires, jusqu'à la destination finale. Elle introduit l'<strong>adressage logique</strong> (les adresses IP), indépendant du matériel et organisé hiérarchiquement par réseaux, et la fonction de <strong>routage</strong> : choisir à chaque étape le meilleur chemin. Là où la couche 2 répond à la question « à quelle machine voisine dois-je remettre cette trame ? », la couche 3 répond à « par où passer pour atteindre ce réseau lointain ? ».</p>
<p>Protocoles : IPv4 et IPv6, ICMP (messages d'erreur et de diagnostic, utilisé par <code>ping</code>), ainsi que les protocoles de routage comme OSPF. Équipements : le <strong>routeur</strong> et le <strong>commutateur de niveau 3</strong> (un commutateur capable de router entre VLAN). L'adressage IP occupe tout le module m06 et le routage le module m08.</p>

<h3>Couche 4 : transport</h3>
<p>La couche transport assure le transfert de bout en bout entre <strong>deux applications</strong>, et non plus seulement entre deux machines. Elle utilise des <strong>numéros de ports</strong> pour distinguer les applications d'une même machine : le trafic web, la messagerie et le partage de fichiers arrivent sur la même carte réseau, mais pas sur le même port. Selon le protocole choisi, elle peut aussi découper les données, garantir leur livraison dans l'ordre, retransmettre ce qui a été perdu et réguler le débit pour ne pas submerger le destinataire.</p>
<p>Ses deux protocoles principaux sont <strong>TCP</strong>, fiable et orienté connexion, dont l'unité est le <strong>segment</strong>, et <strong>UDP</strong>, rapide et sans connexion, dont l'unité est le <strong>datagramme</strong>. Ils sont étudiés en détail au chapitre m05-c05. Les pare-feu travaillent typiquement aux couches 3 et 4 : ils filtrent selon les adresses IP et les ports.</p>

<h3>Couche 5 : session</h3>
<p>La couche session organise le dialogue entre deux applications : ouverture, maintien et fermeture d'une session, synchronisation, reprise après une interruption. Dans la pile TCP/IP, cette fonction n'existe pas comme couche séparée : elle est assurée par les applications elles-mêmes ou par des mécanismes comme les appels de procédure à distance (RPC) et l'ancien service de session NetBIOS. Retenez son rôle sans chercher à y classer à tout prix un protocole.</p>

<h3>Couche 6 : présentation</h3>
<p>La couche présentation s'occupe de la <strong>représentation des données</strong> pour que l'émetteur et le récepteur les interprètent de la même façon : codage des caractères (ASCII, UTF-8), formats de fichiers (JPEG, PNG, MP4), compression et chiffrement. Un texte accentué qui s'affiche avec des caractères étranges (« Ã© » au lieu de « é ») illustre un désaccord de présentation : les octets sont arrivés intacts, mais ils ne sont pas décodés avec le bon jeu de caractères. Comme la couche session, elle est en pratique intégrée aux applications et aux bibliothèques.</p>

<h3>Couche 7 : application</h3>
<p>La couche application fournit les services réseau directement utilisés par les programmes : consulter un site (HTTP, HTTPS), résoudre un nom (DNS), envoyer un courriel (SMTP), relever sa messagerie (IMAP), ouvrir une session à distance (SSH, RDP), accéder à un partage de fichiers (SMB), obtenir une adresse IP (DHCP). Attention à une confusion fréquente : le navigateur ou le client de messagerie ne <em>sont</em> pas la couche 7 ; ce sont des logiciels qui <em>utilisent</em> les protocoles de couche 7.</p>

<h3>Les unités de données (PDU)</h3>
<p>À chaque couche, l'unité de données porte un nom différent : c'est la <strong>PDU</strong> (<em>Protocol Data Unit</em>). Employer le bon terme montre immédiatement que vous savez de quoi vous parlez.</p>
<table>
  <thead><tr><th>Couche</th><th>PDU</th><th>Adresse utilisée</th><th>Exemple d'en-tête ajouté</th></tr></thead>
  <tbody>
    <tr><td>5 à 7</td><td>Données (<em>data</em>), message</td><td>Nom, URL</td><td>En-têtes HTTP</td></tr>
    <tr><td>4 Transport</td><td>Segment (TCP) ou datagramme (UDP)</td><td>Numéro de port</td><td>Ports source et destination</td></tr>
    <tr><td>3 Réseau</td><td>Paquet</td><td>Adresse IP</td><td>Adresses IP source et destination, TTL</td></tr>
    <tr><td>2 Liaison</td><td>Trame</td><td>Adresse MAC</td><td>Adresses MAC, type, et le FCS en fin de trame</td></tr>
    <tr><td>1 Physique</td><td>Bit</td><td>Aucune</td><td>Aucun : un signal sur le support</td></tr>
  </tbody>
</table>
<p>Lorsqu'une application envoie des données, chaque couche ajoute son propre en-tête devant les données reçues de la couche du dessus : c'est l'<strong>encapsulation</strong>. À la réception, chaque couche retire l'en-tête qui la concerne et transmet le reste vers le haut : c'est la <strong>désencapsulation</strong>. Ce mécanisme est détaillé pas à pas au chapitre m05-c03.</p>

<div class="callout warn"><strong>Piège fréquent</strong><p>Le mot « paquet » est souvent employé dans le langage courant pour désigner n'importe quelle unité de données. Dans un échange technique précis (un ticket, une analyse de capture, un examen), réservez-le à la couche 3 : on parle de <strong>trame</strong> Ethernet, de <strong>paquet</strong> IP et de <strong>segment</strong> TCP. Une « trame IP » ou un « paquet Ethernet » sont des contresens.</p></div>

<h2>3. La communication de pair à pair entre couches</h2>
<h3>Dialogue logique et trajet réel</h3>
<p>Le modèle OSI introduit une idée fondamentale : chaque couche d'une machine <strong>dialogue logiquement avec la couche de même niveau</strong> de la machine distante, en utilisant son propre protocole. La couche transport de l'émetteur « parle » à la couche transport du destinataire ; l'en-tête qu'elle ajoute ne sera lu que par elle. Ce dialogue est dit <strong>de pair à pair</strong> (<em>peer-to-peer</em>), à ne pas confondre avec l'architecture pair à pair vue au chapitre m05-c01.</p>
<p>Physiquement, pourtant, rien ne passe horizontalement : les données descendent toutes les couches de l'émetteur, traversent le support sous forme de bits, puis remontent toutes les couches du destinataire. Entre les deux, les équipements intermédiaires ne remontent que jusqu'à la couche dont ils ont besoin.</p>
<figure class="schema">
  <svg viewBox="0 0 680 345" role="img" aria-label="Communication de pair à pair : les données descendent les couches de l'hôte A, passent par un commutateur (couches 1 et 2) et un routeur (couches 1 à 3), puis remontent les couches de l'hôte B">
    <text class="s-small" x="340" y="28" text-anchor="middle">dialogue logique entre couches de même niveau (pointillés)</text>
    <path class="s-line" stroke-dasharray="5 4" d="M160 55 H520 M160 89 H520 M160 123 H520 M160 157 H520 M160 191 H345 M435 191 H520 M160 225 H215 M305 225 H345 M435 225 H520"/>
    <rect class="s-accent" x="20" y="40" width="140" height="30" rx="4"/><text class="s-small" x="28" y="60">7 Application</text>
    <rect class="s-accent" x="20" y="74" width="140" height="30" rx="4"/><text class="s-small" x="28" y="94">6 Présentation</text>
    <rect class="s-accent" x="20" y="108" width="140" height="30" rx="4"/><text class="s-small" x="28" y="128">5 Session</text>
    <rect class="s-ok" x="20" y="142" width="140" height="30" rx="4"/><text class="s-small" x="28" y="162">4 Transport</text>
    <rect class="s-warm" x="20" y="176" width="140" height="30" rx="4"/><text class="s-small" x="28" y="196">3 Réseau</text>
    <rect class="s-warm" x="20" y="210" width="140" height="30" rx="4"/><text class="s-small" x="28" y="230">2 Liaison</text>
    <rect class="s-warm" x="20" y="244" width="140" height="30" rx="4"/><text class="s-small" x="28" y="264">1 Physique</text>
    <rect class="s-warm" x="215" y="210" width="90" height="30" rx="4"/><text class="s-small" x="223" y="230">2 Liaison</text>
    <rect class="s-warm" x="215" y="244" width="90" height="30" rx="4"/><text class="s-small" x="223" y="264">1 Physique</text>
    <rect class="s-warm" x="345" y="176" width="90" height="30" rx="4"/><text class="s-small" x="353" y="196">3 Réseau</text>
    <rect class="s-warm" x="345" y="210" width="90" height="30" rx="4"/><text class="s-small" x="353" y="230">2 Liaison</text>
    <rect class="s-warm" x="345" y="244" width="90" height="30" rx="4"/><text class="s-small" x="353" y="264">1 Physique</text>
    <rect class="s-accent" x="520" y="40" width="140" height="30" rx="4"/><text class="s-small" x="528" y="60">7 Application</text>
    <rect class="s-accent" x="520" y="74" width="140" height="30" rx="4"/><text class="s-small" x="528" y="94">6 Présentation</text>
    <rect class="s-accent" x="520" y="108" width="140" height="30" rx="4"/><text class="s-small" x="528" y="128">5 Session</text>
    <rect class="s-ok" x="520" y="142" width="140" height="30" rx="4"/><text class="s-small" x="528" y="162">4 Transport</text>
    <rect class="s-warm" x="520" y="176" width="140" height="30" rx="4"/><text class="s-small" x="528" y="196">3 Réseau</text>
    <rect class="s-warm" x="520" y="210" width="140" height="30" rx="4"/><text class="s-small" x="528" y="230">2 Liaison</text>
    <rect class="s-warm" x="520" y="244" width="140" height="30" rx="4"/><text class="s-small" x="528" y="264">1 Physique</text>
    <polyline class="s-line-accent" points="145,48 145,290 283,290 283,218 295,218 295,290 413,290 413,184 425,184 425,290 645,290 645,48"/>
    <polygon class="s-arrow" points="640,56 645,46 650,56"/>
    <text class="s-text" x="90" y="312" text-anchor="middle">Hôte A</text>
    <text class="s-text" x="260" y="312" text-anchor="middle">Commutateur</text>
    <text class="s-text" x="390" y="312" text-anchor="middle">Routeur</text>
    <text class="s-text" x="590" y="312" text-anchor="middle">Hôte B</text>
    <text class="s-small" x="340" y="336" text-anchor="middle">trait plein : trajet réel des données, qui descendent puis remontent les couches</text>
  </svg>
  <figcaption>Les couches 4 à 7 ne dialoguent qu'entre les deux hôtes d'extrémité. Le commutateur ne remonte que jusqu'à la couche 2 (il lit les adresses MAC), le routeur jusqu'à la couche 3 (il lit les adresses IP).</figcaption>
</figure>
<p>Cette figure explique un fait essentiel pour le dépannage : <strong>un commutateur ne voit pas les adresses IP</strong> (dans son rôle de base) et <strong>un routeur ne regarde pas les ports TCP</strong> (sauf s'il applique un filtrage). À chaque saut, le routeur reconstruit une nouvelle trame de couche 2, avec de nouvelles adresses MAC, tandis que le paquet IP qu'elle contient reste le même de bout en bout, à quelques champs près (le TTL est décrémenté). Les adresses MAC changent donc à chaque réseau traversé, les adresses IP non (sauf traduction d'adresses, voir m06-c05).</p>

<h3>Les équipements classés par couche</h3>
<table>
  <thead><tr><th>Équipement</th><th>Couche la plus haute traitée</th><th>Ce qu'il examine pour décider</th></tr></thead>
  <tbody>
    <tr><td>Câble, répéteur, concentrateur, convertisseur de média</td><td>1</td><td>Rien : il transmet le signal</td></tr>
    <tr><td>Carte réseau, commutateur, point d'accès, pont</td><td>2</td><td>Adresses MAC</td></tr>
    <tr><td>Routeur, commutateur de niveau 3</td><td>3</td><td>Adresses IP, table de routage</td></tr>
    <tr><td>Pare-feu à filtrage de paquets</td><td>4</td><td>Adresses IP, protocole, ports, état de la connexion</td></tr>
    <tr><td>Pare-feu de nouvelle génération, proxy, répartiteur de charge applicatif</td><td>7</td><td>Contenu applicatif : URL, application, utilisateur</td></tr>
  </tbody>
</table>
<p>Un même boîtier peut couvrir plusieurs couches : la box opérateur, par exemple, contient un commutateur (couche 2), un routeur (couche 3), un pare-feu (couches 3 et 4) et un serveur DHCP (couche 7). C'est la <strong>fonction</strong> que l'on classe, pas le boîtier.</p>

<div class="callout cas"><strong>Cas réel</strong><p>Un prestataire installe une nouvelle imprimante au service Exploitation de Transports Durand et appelle le support : « elle ne répond pas au ping ». Le technicien interroge le commutateur <code>SW-SIE-03</code> : le port est actif (couche 1 correcte) et l'adresse MAC de l'imprimante apparaît bien sur ce port (couche 2 correcte), mais dans le VLAN 10 des serveurs au lieu du VLAN 20 des utilisateurs. L'imprimante, configurée avec une adresse du réseau <code>10.10.20.0/24</code>, se trouve donc dans un réseau de couche 2 qui ne correspond pas à son adresse de couche 3. La correction de l'affectation du port suffit. Raisonner couche par couche a permis d'éliminer en deux minutes le câble, l'imprimante et sa configuration IP.</p></div>

<h2>4. Le modèle OSI au service du dépannage</h2>
<h3>Pourquoi raisonner par couches</h3>
<p>Le principal intérêt pratique du modèle OSI pour un technicien est de <strong>structurer le diagnostic</strong>. Chaque couche dépend du bon fonctionnement de celles qui sont en dessous : si le câble est coupé, rien au-dessus ne peut fonctionner ; si la résolution de noms échoue, le réseau peut être parfaitement sain. Tester les couches dans un ordre défini évite de tourner en rond, de changer trois réglages à la fois ou de remplacer un câble alors que le problème vient d'un service arrêté.</p>
<h3>Les trois approches</h3>
<ul>
  <li><strong>L'approche ascendante</strong> (<em>bottom-up</em>) part de la couche 1 et remonte : câble et voyants, puis lien et adresse MAC, puis adresse IP et passerelle, puis ports, puis application. Elle est exhaustive et adaptée quand on ne sait rien ou que le problème semble matériel, mais elle peut être longue.</li>
  <li><strong>L'approche descendante</strong> (<em>top-down</em>) part de l'application et descend : le service répond-il ? le port est-il ouvert ? la machine est-elle joignable ? Elle convient quand le symptôme est limité à une application précise alors que le reste fonctionne.</li>
  <li><strong>L'approche « diviser pour régner »</strong> commence au milieu, en général par un test de couche 3 (un <code>ping</code>) : s'il réussit, les couches 1 à 3 fonctionnent et l'on cherche au-dessus ; s'il échoue, on cherche en dessous.</li>
</ul>
<p>Ces méthodes et leurs outils sont détaillés au chapitre m15-c02. Voici déjà les questions et les commandes de base associées à chaque couche :</p>
<table>
  <thead><tr><th>Couche</th><th>Question à se poser</th><th>Vérification sous Windows</th><th>Vérification sous Linux</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>Le lien est-il actif, à la bonne vitesse ?</td><td><code>Get-NetAdapter</code> (Status, LinkSpeed)</td><td><code>ip -br link</code>, <code>ethtool</code></td></tr>
    <tr><td>2</td><td>Le poste connaît-il l'adresse MAC de sa passerelle ?</td><td><code>arp -a</code>, <code>Get-NetNeighbor</code></td><td><code>ip neigh</code></td></tr>
    <tr><td>3</td><td>L'adresse IP est-elle correcte ? La passerelle répond-elle ?</td><td><code>ipconfig /all</code>, <code>ping</code></td><td><code>ip -br addr</code>, <code>ip route</code>, <code>ping</code></td></tr>
    <tr><td>4</td><td>Le port du service est-il joignable ?</td><td><code>Test-NetConnection -Port</code></td><td><code>nc -zv</code>, <code>ss -tln</code> sur le serveur</td></tr>
    <tr><td>7</td><td>Le service répond-il correctement ? Le nom se résout-il ?</td><td><code>Resolve-DnsName</code>, navigateur</td><td><code>dig</code>, <code>curl -I</code></td></tr>
  </tbody>
</table>
<pre><code class="lang-powershell"># Couche 3 : la passerelle du VLAN utilisateurs répond-elle ?
ping 10.10.20.254

# Couche 4 : le port SMB (445) du serveur de fichiers est-il joignable ?
Test-NetConnection -ComputerName SRV-FIC01 -Port 445</code></pre>
<pre class="terminal">ComputerName     : SRV-FIC01
RemoteAddress    : 10.10.10.20
RemotePort       : 445
InterfaceAlias   : Ethernet
SourceAddress    : 10.10.20.117
TcpTestSucceeded : True</pre>
<p>Un résultat <code>TcpTestSucceeded : True</code> prouve d'un coup que les couches 1 à 4 fonctionnent de bout en bout entre le poste et le serveur, et même que la résolution du nom <code>SRV-FIC01</code> a réussi. Si l'utilisateur n'accède toujours pas à son partage, le problème se situe au-dessus : droits d'accès, authentification ou service de partage.</p>

<div class="callout cas"><strong>Cas réel</strong><p>Un lundi matin, plusieurs utilisateurs du siège signalent que le logiciel de gestion du transport affiche « serveur indisponible ». Un technicien débutant commence par vérifier les câbles des postes, puis redémarre un commutateur, provoquant une coupure supplémentaire pour tout un étage. Une approche descendante aurait été plus adaptée : le symptôme touche une seule application, alors que la messagerie et Internet fonctionnent, ce qui disculpe d'emblée les couches 1 à 3. Le test du port de l'application sur <code>SRV-LNX01</code> échoue alors que le serveur répond au <code>ping</code> : le service applicatif ne s'est pas relancé après les mises à jour du week-end. Un simple redémarrage du service (voir m03-c04 pour systemd) règle l'incident. Choisir la bonne approche en fonction du symptôme fait gagner du temps et évite d'aggraver la situation.</p></div>

<div class="callout tip"><strong>Astuce de pro</strong><p>Dans vos tickets, notez le résultat de chaque test avec la couche qu'il valide : « couche 1 OK (lien 1 Gbps), couche 3 OK (ping de la passerelle et du serveur), couche 4 KO (port 8443 fermé) ». Un collègue qui reprend le ticket sait immédiatement où chercher, et vous construisez une trace utile pour le prochain incident du même type.</p></div>

<h2>5. Les limites du modèle OSI</h2>
<p>Le modèle OSI est un outil de raisonnement, pas une description exacte de la réalité. Il faut connaître ses limites pour ne pas en faire un dogme.</p>
<ul>
  <li><strong>La pile réellement utilisée est TCP/IP</strong>, qui ne compte que quatre couches (voir m05-c03). Les couches 5, 6 et 7 d'OSI y sont fusionnées en une seule couche application.</li>
  <li><strong>Les couches session et présentation n'existent pas comme entités distinctes</strong> dans la plupart des implémentations : leurs fonctions sont assurées par les applications et leurs bibliothèques.</li>
  <li><strong>Certains protocoles ne se rangent pas proprement dans une seule couche</strong>. ARP (voir m05-c04) fait le lien entre adresses IP (couche 3) et adresses MAC (couche 2) mais est transporté directement dans des trames Ethernet : on le place souvent « entre 2 et 3 ». ICMP sert la couche 3 mais voyage dans des paquets IP. TLS, qui chiffre les connexions HTTPS, est classé selon les auteurs en couche 4, 5, 6 ou 7. OSPF est un protocole de routage (couche 3) transporté par IP ; BGP s'appuie même sur TCP.</li>
  <li><strong>Les équipements modernes enjambent les couches</strong> : un commutateur de niveau 3 route, un pare-feu de nouvelle génération analyse le contenu applicatif, un répartiteur de charge termine les connexions TLS.</li>
  <li><strong>Les tunnels et VPN</strong> encapsulent des trames ou des paquets complets dans d'autres paquets (voir m13-c04) : une couche 2 transportée au-dessus d'une couche 4 brouille la belle pile verticale.</li>
</ul>
<p>Ces limites n'enlèvent rien à son utilité. Le modèle OSI reste le langage commun des réseaux : il permet de décrire un problème en un mot (« couche 2 »), de lire une fiche technique et de dépanner avec méthode. Retenez les sept couches, leurs rôles, leurs PDU et les équipements associés : vous les utiliserez dans tous les modules qui suivent.</p>

<h2>Conclusion</h2>
<p>Le modèle OSI découpe la communication en sept couches, de la couche physique qui transporte des bits à la couche application qui rend des services aux programmes. Chaque couche a son unité de données (bit, trame, paquet, segment ou datagramme, données), ses protocoles et ses équipements ; chacune dialogue logiquement avec son homologue distante, alors que les données descendent puis remontent physiquement les couches. Pour le technicien, le modèle est avant tout une méthode : tester les couches dans un ordre réfléchi, ascendant, descendant ou à partir du milieu. Le chapitre suivant (m05-c03) présente le modèle TCP/IP, sa correspondance avec OSI et l'encapsulation d'une requête web, en-tête par en-tête.</p>
`,
  resume: [
    "Le modèle OSI (ISO/IEC 7498-1) découpe la communication réseau en sept couches ; c'est une référence et un vocabulaire, pas un logiciel.",
    "Les couches, de 1 à 7 : physique, liaison de données, réseau, transport, session, présentation, application.",
    "Les PDU : bit (couche 1), trame (couche 2), paquet (couche 3), segment TCP ou datagramme UDP (couche 4), données (couches 5 à 7).",
    "La couche 2 utilise les adresses MAC sur le réseau local, la couche 3 les adresses IP pour aller d'un réseau à un autre, la couche 4 les ports pour désigner une application.",
    "Le concentrateur travaille en couche 1, le commutateur et le point d'accès en couche 2, le routeur en couche 3, le pare-feu en couches 3 et 4, voire 7 pour un pare-feu de nouvelle génération.",
    "Chaque couche dialogue logiquement avec la couche de même niveau de la machine distante ; physiquement, les données descendent puis remontent les couches.",
    "Un routeur reconstruit une nouvelle trame à chaque saut : les adresses MAC changent d'un réseau à l'autre, les adresses IP restent les mêmes de bout en bout (hors NAT).",
    "Le dépannage peut être ascendant (depuis le câble), descendant (depuis l'application) ou commencer au milieu par un ping ; le choix dépend du symptôme.",
    "Les limites du modèle : la pile réelle est TCP/IP, les couches 5 et 6 sont intégrées aux applications, et certains protocoles (ARP, ICMP, TLS) ne se rangent pas dans une seule couche."
  ],
  glossaire: [
    { terme: "Modèle OSI", definition: "Open Systems Interconnection : modèle de référence de l'ISO qui décrit la communication réseau en sept couches." },
    { terme: "Couche", definition: "Niveau du modèle qui assure une fonction précise, rend un service à la couche supérieure et utilise celui de la couche inférieure." },
    { terme: "PDU", definition: "Protocol Data Unit : unité de données propre à une couche (bit, trame, paquet, segment, datagramme, données)." },
    { terme: "Trame", definition: "PDU de la couche 2 : données encadrées d'un en-tête contenant les adresses MAC et d'un code de contrôle d'erreurs." },
    { terme: "Paquet", definition: "PDU de la couche 3 : données précédées d'un en-tête contenant notamment les adresses IP source et destination." },
    { terme: "Segment", definition: "PDU de la couche 4 lorsque le protocole est TCP." },
    { terme: "Datagramme", definition: "PDU de la couche 4 lorsque le protocole est UDP ; le terme désigne aussi, plus généralement, une unité transmise sans connexion préalable." },
    { terme: "Encapsulation", definition: "Ajout, à chaque couche de l'émetteur, d'un en-tête (et parfois d'une fin) autour des données reçues de la couche supérieure." },
    { terme: "Désencapsulation", definition: "Retrait, à chaque couche du récepteur, de l'en-tête qui la concerne avant de transmettre le reste à la couche supérieure." },
    { terme: "Communication de pair à pair", definition: "Dialogue logique entre deux couches de même niveau sur deux machines, chacune lisant l'en-tête ajouté par son homologue." },
    { terme: "FCS", definition: "Frame Check Sequence : code de contrôle placé en fin de trame, qui permet de détecter une trame corrompue." },
    { terme: "Sous-couches MAC et LLC", definition: "Division de la couche 2 dans les normes IEEE 802 : MAC gère l'accès au support propre à chaque technologie, LLC l'interface avec la couche réseau." },
    { terme: "Commutateur de niveau 3", definition: "Commutateur capable de router les paquets entre réseaux ou VLAN, donc de travailler aussi en couche 3." },
    { terme: "Approche ascendante", definition: "Méthode de dépannage qui teste les couches de la couche physique vers la couche application (bottom-up)." },
    { terme: "Approche descendante", definition: "Méthode de dépannage qui teste les couches de l'application vers la couche physique (top-down)." }
  ],
  videos: [
    { type: "recherche", titre: "modèle OSI 7 couches expliqué simplement", detail: "Une présentation animée des sept couches et du rôle de chacune." },
    { type: "chaine", titre: "Formip", detail: "Rechercher ses vidéos sur le modèle OSI et l'encapsulation, dans le cadre de la préparation au CCNA." },
    { type: "recherche", titre: "PDU trame paquet segment différence réseau", detail: "Bien distinguer les unités de données de chaque couche." },
    { type: "recherche", titre: "dépannage réseau méthode modèle OSI bottom-up top-down", detail: "Voir des exemples de diagnostic menés couche par couche." },
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels francophones d'administration systèmes et réseaux : rechercher les articles et vidéos sur le modèle OSI." }
  ]
});

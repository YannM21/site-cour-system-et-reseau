COURSE.registerChapter({
  id: "m05-c01",
  objectifs: [
    "Expliquer le rôle d'un réseau informatique et distinguer LAN, MAN, WAN et WLAN",
    "Comparer les architectures client-serveur et pair à pair à partir d'exemples d'entreprise",
    "Reconnaître les topologies physiques et logiques (bus, anneau, étoile, maillée) et justifier le choix de l'étoile en entreprise",
    "Identifier le rôle de chaque équipement réseau : carte réseau, concentrateur, commutateur, routeur, point d'accès, pare-feu et box opérateur",
    "Distinguer débit, bande passante et latence, et convertir correctement des Mbit/s en Mo/s",
    "Situer le rôle des opérateurs dans Internet et celui des organismes de normalisation (IEEE, IETF et RFC, ISO)"
  ],
  prerequis: [
    "Module m01 : composants d'un ordinateur, en particulier la carte réseau et les ports",
    "Savoir utiliser un ordinateur sous Windows et ouvrir un terminal PowerShell ou Bash (module m04)"
  ],
  cours: `
<h2>Introduction : le réseau, système nerveux de l'entreprise</h2>
<p>Dans une entreprise d'aujourd'hui, presque rien ne fonctionne sans réseau. Le poste du comptable ouvre ses fichiers sur un serveur, le logiciel de gestion du transport interroge une base de données, les téléphones passent par le réseau informatique, les imprimantes reçoivent leurs travaux à travers lui, et la messagerie comme les applications en ligne passent par Internet. Quand le réseau tombe, toute l'activité s'arrête : c'est souvent le premier suspect lorsqu'un utilisateur appelle en disant « plus rien ne marche ».</p>
<p>Le module m05 pose les fondations sur lesquelles reposent tous les modules réseau qui suivent. Ce premier chapitre donne le vocabulaire : ce qu'est un réseau, comment on le classe, quelles formes il prend, quels équipements le composent et comment on mesure ses performances. Les modèles en couches (OSI et TCP/IP) sont l'objet des chapitres m05-c02 et m05-c03 ; l'adressage IP est traité dans le module m06, la commutation dans le module m07 et le routage dans le module m08.</p>
<p>Les exemples s'appuient sur l'entreprise fil rouge du parcours, <strong>Transports Durand</strong> : une PME de transport et logistique de 50 salariés, avec un siège à Lyon (40 personnes) et une agence à Grenoble (10 personnes).</p>

<h2>1. Qu'est-ce qu'un réseau ?</h2>
<h3>Définition et rôle</h3>
<p>Un réseau informatique est un ensemble d'équipements (ordinateurs, serveurs, imprimantes, téléphones, caméras, objets connectés) reliés entre eux par des supports de transmission (câbles en cuivre, fibres optiques, ondes radio) afin d'<strong>échanger des données</strong> et de <strong>partager des ressources</strong>. Chaque équipement capable d'émettre ou de recevoir sur le réseau est appelé un <strong>hôte</strong> (<em>host</em>) ou un nœud (<em>node</em>).</p>
<p>Concrètement, un réseau d'entreprise sert à :</p>
<ul>
  <li><strong>partager des données</strong> : fichiers sur un serveur commun, base de données d'une application métier, agendas partagés ;</li>
  <li><strong>partager des équipements</strong> : une imprimante multifonction pour tout un étage plutôt qu'une imprimante par bureau ;</li>
  <li><strong>communiquer</strong> : messagerie électronique, messagerie instantanée, visioconférence, téléphonie sur IP ;</li>
  <li><strong>accéder à Internet</strong> et aux applications hébergées chez des prestataires (logiciels en ligne, sauvegarde externalisée) ;</li>
  <li><strong>centraliser l'administration</strong> : authentification des utilisateurs, déploiement de mises à jour, supervision et sauvegarde des postes depuis un point unique.</li>
</ul>
<p>Pour que deux machines se comprennent, il ne suffit pas de les relier par un câble. Elles doivent appliquer les mêmes règles : comment représenter un bit sur le fil, comment désigner le destinataire, comment découper un fichier en morceaux, comment détecter une erreur. Ces règles s'appellent des <strong>protocoles</strong>. Un protocole est l'équivalent d'une langue et d'un code de politesse communs : sans lui, les signaux électriques n'ont aucun sens.</p>

<h3>Les catégories de réseaux selon leur étendue</h3>
<p>On classe traditionnellement les réseaux selon la zone géographique qu'ils couvrent. Ces catégories ne sont pas des normes strictes, mais un vocabulaire que vous entendrez tous les jours.</p>
<table>
  <thead><tr><th>Sigle</th><th>Signification</th><th>Étendue typique</th><th>Exemple chez Transports Durand</th></tr></thead>
  <tbody>
    <tr><td>PAN</td><td><em>Personal Area Network</em>, réseau personnel</td><td>quelques mètres</td><td>Le casque Bluetooth d'un commercial relié à son smartphone</td></tr>
    <tr><td>LAN</td><td><em>Local Area Network</em>, réseau local</td><td>un bâtiment, un site</td><td>Le réseau filaire du siège de Lyon : postes, serveurs, imprimantes</td></tr>
    <tr><td>WLAN</td><td><em>Wireless LAN</em>, réseau local sans fil</td><td>un bâtiment, un site</td><td>Le Wi-Fi des bureaux et le Wi-Fi invités de l'accueil</td></tr>
    <tr><td>MAN</td><td><em>Metropolitan Area Network</em>, réseau métropolitain</td><td>une agglomération</td><td>Le réseau en fibre d'une métropole qui relie mairies, écoles et médiathèques</td></tr>
    <tr><td>WAN</td><td><em>Wide Area Network</em>, réseau étendu</td><td>une région, un pays, le monde</td><td>La liaison entre le siège de Lyon et l'agence de Grenoble ; Internet lui-même</td></tr>
  </tbody>
</table>
<p>Retenez surtout la distinction entre LAN et WAN, qui a des conséquences très concrètes. Le <strong>LAN appartient à l'entreprise</strong> : elle achète ses câbles et ses commutateurs, le débit est élevé (1 Gbit/s jusqu'au poste, 10 Gbit/s ou plus entre les équipements centraux) et ne coûte rien de plus à l'usage. Le <strong>WAN est loué à un opérateur</strong> : le débit est plus faible, la latence plus élevée et chaque Mbit/s supplémentaire se paie chaque mois. Une application qui fonctionne parfaitement au siège peut donc devenir lente à l'agence si elle échange beaucoup de données avec un serveur situé à Lyon.</p>

<h3>Client-serveur et pair à pair</h3>
<p>Au-delà de l'étendue, on distingue deux façons d'organiser le rôle des machines.</p>
<p>Dans l'architecture <strong>client-serveur</strong>, certaines machines, les <strong>serveurs</strong>, fournissent un service (fichiers, messagerie, annuaire, base de données, site web) et attendent les demandes. D'autres, les <strong>clients</strong>, envoient des requêtes et reçoivent des réponses. Le navigateur web est un client ; le site consulté est servi par un serveur. Chez Transports Durand, <code>SRV-FIC01</code> est le serveur de fichiers et les postes <code>PC-SIE-001</code> à <code>PC-SIE-040</code> en sont les clients.</p>
<p>Dans l'architecture <strong>pair à pair</strong> (<em>peer-to-peer</em>, P2P), chaque machine est à la fois cliente et serveur : elle partage ses propres ressources et utilise celles des autres. C'est le cas d'un « groupe de travail » Windows où chaque poste partage un dossier, ou de certains mécanismes de mise à jour (l'optimisation de la distribution de Windows Update permet à des postes d'un même réseau de s'échanger des fragments de mises à jour).</p>
<table>
  <thead><tr><th>Critère</th><th>Client-serveur</th><th>Pair à pair</th></tr></thead>
  <tbody>
    <tr><td>Administration</td><td>Centralisée : droits, sauvegarde et sécurité gérés sur le serveur</td><td>Dispersée : chaque poste gère ses partages et ses comptes</td></tr>
    <tr><td>Sauvegarde</td><td>Un seul endroit à sauvegarder</td><td>Données éparpillées, souvent jamais sauvegardées</td></tr>
    <tr><td>Disponibilité</td><td>Le serveur est un point critique à protéger (redondance)</td><td>Un dossier disparaît quand le poste qui le partage est éteint</td></tr>
    <tr><td>Coût initial</td><td>Plus élevé (serveur, licences, compétences)</td><td>Faible</td></tr>
    <tr><td>Taille adaptée</td><td>Dès quelques postes en entreprise</td><td>Très petites structures, usages ponctuels</td></tr>
  </tbody>
</table>
<p>En entreprise, l'architecture client-serveur est la norme dès qu'il y a plus de quelques postes : elle seule permet de contrôler qui accède à quoi, de sauvegarder les données et de respecter les obligations de sécurité. Le domaine Active Directory, étudié dans le module m10, en est l'exemple type.</p>

<h2>2. Les topologies</h2>
<h3>Topologie physique et topologie logique</h3>
<p>La <strong>topologie</strong> décrit la forme d'un réseau. Il faut distinguer deux points de vue :</p>
<ul>
  <li>la <strong>topologie physique</strong> décrit le câblage réel : comment les câbles relient les équipements entre eux ;</li>
  <li>la <strong>topologie logique</strong> décrit le chemin suivi par les données, c'est-à-dire la façon dont les machines accèdent au support et se « voient » les unes les autres.</li>
</ul>
<p>Les deux ne coïncident pas toujours. L'exemple classique est le réseau Ethernet construit autour d'un concentrateur : physiquement, chaque poste est relié par son propre câble à un boîtier central (une étoile), mais logiquement, tout ce qu'un poste émet est recopié à tous les autres, comme sur un câble unique partagé (un bus).</p>

<h3>Les quatre topologies de base</h3>
<figure class="schema">
  <svg viewBox="0 0 680 250" role="img" aria-label="Les quatre topologies de base : bus, anneau, étoile et maillée">
    <path class="s-line-accent" d="M20 130 H150"/>
    <rect class="s-warm" x="14" y="124" width="8" height="12"/>
    <rect class="s-warm" x="148" y="124" width="8" height="12"/>
    <path class="s-line" d="M35 98 V130 M80 98 V130 M125 98 V130 M57 130 V162 M102 130 V162"/>
    <rect class="s-box" x="23" y="78" width="24" height="20" rx="3"/>
    <rect class="s-box" x="68" y="78" width="24" height="20" rx="3"/>
    <rect class="s-box" x="113" y="78" width="24" height="20" rx="3"/>
    <rect class="s-box" x="45" y="162" width="24" height="20" rx="3"/>
    <rect class="s-box" x="90" y="162" width="24" height="20" rx="3"/>
    <text class="s-title" x="85" y="225" text-anchor="middle">Bus</text>
    <text class="s-small" x="85" y="243" text-anchor="middle">un câble partagé</text>
    <circle class="s-line-accent" cx="255" cy="125" r="60"/>
    <circle class="s-box" cx="255" cy="65" r="12"/>
    <circle class="s-box" cx="312" cy="106" r="12"/>
    <circle class="s-box" cx="290" cy="174" r="12"/>
    <circle class="s-box" cx="220" cy="174" r="12"/>
    <circle class="s-box" cx="198" cy="106" r="12"/>
    <text class="s-title" x="255" y="225" text-anchor="middle">Anneau</text>
    <text class="s-small" x="255" y="243" text-anchor="middle">chaque nœud relaie au suivant</text>
    <path class="s-line" d="M425 125 L425 62 M425 125 L490 95 M425 125 L478 180 M425 125 L372 180 M425 125 L360 95"/>
    <rect class="s-accent" x="403" y="112" width="44" height="28" rx="5"/>
    <text class="s-small" x="425" y="131" text-anchor="middle">SW</text>
    <rect class="s-box" x="413" y="44" width="24" height="20" rx="3"/>
    <rect class="s-box" x="478" y="85" width="24" height="20" rx="3"/>
    <rect class="s-box" x="466" y="172" width="24" height="20" rx="3"/>
    <rect class="s-box" x="360" y="172" width="24" height="20" rx="3"/>
    <rect class="s-box" x="348" y="85" width="24" height="20" rx="3"/>
    <text class="s-title" x="425" y="225" text-anchor="middle">Étoile</text>
    <text class="s-small" x="425" y="243" text-anchor="middle">tout passe par le centre</text>
    <path class="s-line" d="M565 75 H645 V170 H565 Z M565 75 L645 170 M645 75 L565 170"/>
    <circle class="s-ok" cx="565" cy="75" r="12"/>
    <circle class="s-ok" cx="645" cy="75" r="12"/>
    <circle class="s-ok" cx="645" cy="170" r="12"/>
    <circle class="s-ok" cx="565" cy="170" r="12"/>
    <text class="s-title" x="605" y="225" text-anchor="middle">Maillée</text>
    <text class="s-small" x="605" y="243" text-anchor="middle">plusieurs chemins possibles</text>
  </svg>
  <figcaption>Les quatre topologies de base. En entreprise, le réseau local est câblé en étoile (ou en étoiles hiérarchisées) ; le maillage se rencontre entre équipements centraux et sur Internet.</figcaption>
</figure>
<p><strong>Le bus.</strong> Toutes les machines sont branchées sur un même câble, terminé à chaque extrémité par un bouchon (terminateur) qui empêche le signal de se réfléchir. C'était l'Ethernet des années 1980 et 1990 sur câble coaxial (10BASE2, 10BASE5). Un seul câble coupé, un bouchon débranché, et tout le segment tombe. Cette topologie physique a disparu des réseaux d'entreprise.</p>
<p><strong>L'anneau.</strong> Chaque machine est reliée à sa voisine et les données font le tour, chaque nœud relayant ce qui ne lui est pas destiné. Le Token Ring d'IBM et le FDDI en sont des exemples historiques, aujourd'hui disparus des LAN. On retrouve en revanche des anneaux de fibre chez les opérateurs et dans certains réseaux industriels, souvent doublés pour qu'une coupure n'interrompe pas le service.</p>
<p><strong>L'étoile.</strong> Chaque machine est reliée par son propre câble à un équipement central, aujourd'hui un commutateur. C'est la topologie de tous les réseaux locaux actuels, pour de bonnes raisons : un câble défectueux n'affecte qu'un seul poste, on ajoute ou retire une machine sans perturber les autres, et le dépannage est simple puisque chaque câble aboutit à un port identifié. Son point faible est le centre : si le commutateur tombe, tous les postes qui y sont reliés sont isolés. En pratique, un site moyen est câblé en <strong>étoile hiérarchique</strong> (ou arborescente) : des commutateurs d'étage reliés à un commutateur central.</p>
<p><strong>Le maillage.</strong> Les équipements sont reliés entre eux par plusieurs chemins. Dans un maillage complet, chacun est relié à tous les autres : avec <em>n</em> nœuds, il faut <em>n</em> × (<em>n</em> − 1) / 2 liaisons, soit 6 pour 4 nœuds mais 45 pour 10 nœuds. Ce coût réserve le maillage complet aux équipements les plus critiques. Le maillage partiel est la règle sur Internet et entre les cœurs de réseau des grandes entreprises : il apporte la <strong>redondance</strong>, c'est-à-dire la capacité à continuer de fonctionner quand un lien est coupé. Les réseaux Wi-Fi « mesh » domestiques reprennent la même idée entre leurs bornes.</p>
<div class="callout info"><strong>À savoir</strong><p>Créer plusieurs chemins entre commutateurs pose un problème particulier : les boucles, qui peuvent paralyser un réseau en quelques secondes. Le protocole Spanning Tree, chargé de les neutraliser, est étudié au chapitre m07-c04.</p></div>

<h2>3. Les équipements réseau</h2>
<h3>La carte réseau</h3>
<p>La <strong>carte réseau</strong> (NIC, <em>Network Interface Card</em>) relie un hôte au support de transmission. Elle est presque toujours intégrée à la carte mère (port RJ45 à 1 Gbit/s, parfois 2,5 Gbit/s) ou prend la forme d'une carte M.2 pour le Wi-Fi ; les serveurs reçoivent des cartes PCIe à 10, 25 Gbit/s ou plus. Chaque carte possède un identifiant matériel, l'<strong>adresse MAC</strong>, étudiée au chapitre m05-c04. Une machine peut avoir plusieurs cartes réseau : un portable a typiquement une interface filaire et une interface Wi-Fi, un serveur en a souvent deux ou quatre pour la redondance.</p>

<h3>Le concentrateur (hub) : un équipement obsolète</h3>
<p>Le <strong>concentrateur</strong> (<em>hub</em>) est un boîtier à plusieurs ports qui se contente de <strong>recopier électriquement sur tous les ports</strong> ce qu'il reçoit sur l'un d'eux. Il ne comprend rien aux données qu'il transporte. Conséquences : tous les postes reçoivent tout le trafic (ce qui pose un problème de confidentialité), un seul poste peut émettre à la fois et, si deux émettent en même temps, leurs signaux se mélangent : c'est une <strong>collision</strong>. Plus il y a de postes, plus les collisions sont fréquentes et plus le réseau ralentit. Les concentrateurs ne sont plus fabriqués depuis longtemps et n'ont plus leur place dans un réseau ; vous pouvez néanmoins en découvrir un, oublié dans un local technique.</p>

<h3>Le commutateur (switch)</h3>
<p>Le <strong>commutateur</strong> (<em>switch</em>) a remplacé le concentrateur. Il lit l'adresse MAC de destination de chaque trame et ne l'envoie <strong>que sur le port où se trouve le destinataire</strong>. Chaque port est donc un lien privé entre le commutateur et la machine, ce qui supprime les collisions et permet à plusieurs conversations d'avoir lieu simultanément. C'est l'équipement qui construit le réseau local. Les commutateurs d'entreprise sont dits <strong>administrables</strong> (<em>managed</em>) : ils se configurent, gèrent les VLAN et se supervisent, contrairement aux petits commutateurs de bureau non administrables. Le fonctionnement du commutateur et sa table d'adresses MAC sont détaillés au chapitre m07-c01, sa configuration au chapitre m07-c02.</p>

<h3>Le routeur</h3>
<p>Le <strong>routeur</strong> (<em>router</em>) relie des <strong>réseaux différents</strong> entre eux et choisit le chemin que doivent emprunter les paquets pour atteindre un réseau distant. Là où le commutateur travaille avec des adresses MAC à l'intérieur d'un réseau, le routeur travaille avec des adresses IP pour passer d'un réseau à un autre. Le routeur auquel un poste envoie tout ce qui ne concerne pas son propre réseau s'appelle sa <strong>passerelle par défaut</strong> (<em>default gateway</em>). Chez Transports Durand, <code>RT-SIE-01</code> et <code>RT-GRE-01</code> relient le siège et l'agence. Le routage est l'objet du module m08.</p>

<h3>Le point d'accès Wi-Fi</h3>
<p>Le <strong>point d'accès</strong> (AP, <em>Access Point</em>) est une borne radio qui permet aux équipements sans fil de rejoindre le réseau local filaire. Il fait le pont entre les ondes et le câble Ethernet, sur lequel il est branché (et dont il tire souvent son alimentation, voir m05-c06). En entreprise, les points d'accès sont nombreux et gérés de façon centralisée par un contrôleur, matériel ou en ligne.</p>

<h3>Le pare-feu</h3>
<p>Le <strong>pare-feu</strong> (<em>firewall</em>) filtre le trafic selon des règles : il autorise ou bloque les communications en fonction de leur origine, de leur destination et du service visé. Placé entre le réseau de l'entreprise et Internet, il est la première barrière contre les intrusions. Les pare-feu actuels, dits de nouvelle génération (NGFW), inspectent aussi le contenu et reconnaissent les applications. Chez Transports Durand, c'est le rôle de <code>FW-SIE-01</code>. Les pare-feu sont étudiés au chapitre m13-c03 ; il existe aussi des pare-feu logiciels sur chaque poste et chaque serveur (pare-feu Windows, nftables sous Linux).</p>

<h3>La box opérateur</h3>
<p>La <strong>box</strong> fournie par un fournisseur d'accès à Internet (FAI) réunit dans un même boîtier plusieurs équipements distincts :</p>
<ul>
  <li>un <strong>modem</strong> ou un module optique (ONT, pour la fibre) qui convertit le signal de la ligne de l'opérateur ;</li>
  <li>un <strong>routeur</strong> qui relie le réseau local à Internet, avec une fonction de traduction d'adresses (NAT, voir m06-c05) ;</li>
  <li>un petit <strong>commutateur</strong> de quatre ports environ ;</li>
  <li>un <strong>point d'accès Wi-Fi</strong> ;</li>
  <li>un <strong>serveur DHCP</strong> qui distribue automatiquement les adresses IP (voir m09-c04) et souvent un relais DNS ;</li>
  <li>un <strong>pare-feu</strong> sommaire et parfois la téléphonie et la télévision.</li>
</ul>
<p>Comprendre cette décomposition est essentiel : quand un particulier dit « ma box », il désigne six fonctions à la fois. En entreprise, on sépare ces fonctions dans des équipements dédiés, plus robustes et administrables. La box, quand elle est conservée, est souvent réglée en mode « bridge » (pont) pour ne servir que de modem, et c'est le pare-feu de l'entreprise qui fait le routage.</p>

<table>
  <thead><tr><th>Équipement</th><th>Ce qu'il comprend</th><th>Rôle principal</th><th>Statut actuel</th></tr></thead>
  <tbody>
    <tr><td>Concentrateur (hub)</td><td>Rien : des signaux électriques</td><td>Répéter le signal sur tous les ports</td><td>Obsolète</td></tr>
    <tr><td>Commutateur (switch)</td><td>Adresses MAC</td><td>Relier les hôtes d'un même réseau local</td><td>Partout</td></tr>
    <tr><td>Routeur</td><td>Adresses IP</td><td>Relier des réseaux différents</td><td>Partout</td></tr>
    <tr><td>Point d'accès</td><td>Trames Wi-Fi et Ethernet</td><td>Raccorder les équipements sans fil au LAN</td><td>Partout</td></tr>
    <tr><td>Pare-feu</td><td>Adresses, ports, applications</td><td>Filtrer les flux selon une politique</td><td>Indispensable</td></tr>
    <tr><td>Box opérateur</td><td>Un peu de tout</td><td>Accès Internet tout-en-un</td><td>Domicile, très petites entreprises</td></tr>
  </tbody>
</table>

<h3>Le réseau de Transports Durand en un coup d'œil</h3>
<figure class="schema">
  <svg viewBox="0 0 680 400" role="img" aria-label="Schéma simplifié du réseau de Transports Durand : Internet, pare-feu, commutateurs, serveurs, postes, point d'accès et liaison vers l'agence de Grenoble">
    <ellipse class="s-box" cx="200" cy="45" rx="110" ry="30"/>
    <text class="s-title" x="200" y="50" text-anchor="middle">Internet</text>
    <text class="s-small" x="200" y="92" text-anchor="middle">opérateur (WAN)</text>
    <path class="s-line" d="M200 75 V112"/>
    <rect class="s-warm" x="140" y="112" width="120" height="38" rx="6"/>
    <text class="s-text" x="200" y="136" text-anchor="middle">FW-SIE-01</text>
    <path class="s-line" d="M200 150 V188"/>
    <rect class="s-accent" x="130" y="188" width="140" height="40" rx="6"/>
    <text class="s-text" x="200" y="213" text-anchor="middle">SW-SIE-01 (cœur)</text>
    <path class="s-line" d="M150 228 L90 280 M250 228 L310 280 M200 228 V280"/>
    <rect class="s-box" x="30" y="280" width="120" height="36" rx="6"/>
    <text class="s-text" x="90" y="303" text-anchor="middle">Serveurs</text>
    <rect class="s-accent" x="160" y="280" width="90" height="36" rx="6"/>
    <text class="s-text" x="205" y="303" text-anchor="middle">SW-SIE-02</text>
    <rect class="s-accent" x="265" y="280" width="90" height="36" rx="6"/>
    <text class="s-text" x="310" y="303" text-anchor="middle">SW-SIE-03</text>
    <path class="s-line" d="M205 316 V350 M310 316 V350"/>
    <rect class="s-box" x="150" y="350" width="110" height="34" rx="6"/>
    <text class="s-small" x="205" y="371" text-anchor="middle">postes, imprimantes</text>
    <rect class="s-ok" x="270" y="350" width="90" height="34" rx="6"/>
    <text class="s-small" x="315" y="371" text-anchor="middle">points d'accès</text>
    <path class="s-line" d="M270 208 H420"/>
    <rect class="s-warm" x="420" y="188" width="100" height="40" rx="6"/>
    <text class="s-text" x="470" y="213" text-anchor="middle">RT-SIE-01</text>
    <path class="s-line-accent" d="M520 208 H560 V112"/>
    <text class="s-small" x="600" y="160" text-anchor="middle">liaison</text>
    <text class="s-small" x="600" y="175" text-anchor="middle">inter-sites</text>
    <rect class="s-warm" x="510" y="72" width="100" height="40" rx="6"/>
    <text class="s-text" x="560" y="97" text-anchor="middle">RT-GRE-01</text>
    <text class="s-small" x="560" y="56" text-anchor="middle">agence de Grenoble</text>
    <text class="s-small" x="470" y="290" text-anchor="middle">LAN du siège de Lyon :</text>
    <text class="s-small" x="470" y="306" text-anchor="middle">câblage en étoile hiérarchique</text>
  </svg>
  <figcaption>Vue simplifiée du réseau de Transports Durand. Le LAN du siège est une étoile hiérarchique autour du commutateur de cœur ; l'accès à Internet et la liaison vers Grenoble sont des liens WAN fournis par un opérateur.</figcaption>
</figure>

<div class="callout cas"><strong>Cas réel</strong><p>Lors de la reprise du parc d'une entreprise de logistique, un technicien constate que les terminaux du quai de chargement subissent des lenteurs et des déconnexions aléatoires du logiciel d'expédition. En suivant les câbles, il découvre dans un placard un concentrateur à 8 ports installé quinze ans plus tôt, sur lequel sont branchés six terminaux et une imprimante d'étiquettes. Tous les équipements partagent la même bande passante de 10 Mbit/s en semi-duplex, et chaque impression volumineuse provoque des rafales de collisions. Le remplacement par un petit commutateur administrable (quelques dizaines d'euros) fait disparaître le problème. Moralité : inventoriez physiquement vos locaux techniques, l'équipement le plus ancien est souvent la cause de la panne.</p></div>

<h2>4. Mesurer un réseau : débit, bande passante et latence</h2>
<h3>Bits et octets</h3>
<p>L'unité de base de l'information est le <strong>bit</strong> (<em>binary digit</em>), qui vaut 0 ou 1. Un <strong>octet</strong> (<em>byte</em> en anglais) regroupe 8 bits. La règle d'écriture est essentielle et source de confusions permanentes :</p>
<ul>
  <li><strong>b minuscule = bit</strong> : on mesure les <strong>débits réseau</strong> en bits par seconde (bit/s, kbit/s, Mbit/s, Gbit/s). En anglais : Mbps, Gbps ;</li>
  <li><strong>o ou B majuscule = octet</strong> : on mesure les <strong>tailles de fichiers</strong> et les vitesses de copie en octets (Ko, Mo, Go). En anglais : KB, MB, GB.</li>
</ul>
<p>Pour passer de l'un à l'autre, on divise ou on multiplie par 8. Une connexion à 100 Mbit/s transfère au mieux 12,5 Mo par seconde ; une connexion à 1 Gbit/s, 125 Mo/s. Dans la réalité, les en-têtes ajoutés par chaque protocole (voir m05-c03) consomment quelques pourcents : sur un lien Gigabit, une copie de fichier plafonne vers 110 à 118 Mo/s.</p>
<pre class="schema">
  Débit du lien      Débit théorique en octets    Copie réelle typique
  ---------------------------------------------------------------------
  100 Mbit/s    ÷ 8  =  12,5 Mo/s                 environ 11 Mo/s
  1 Gbit/s      ÷ 8  =  125 Mo/s                  environ 110 à 118 Mo/s
  2,5 Gbit/s    ÷ 8  =  312,5 Mo/s                environ 280 Mo/s
  10 Gbit/s     ÷ 8  =  1 250 Mo/s                souvent limitée par les disques

  Temps de transfert d'un fichier de 2 Go (2 000 Mo = 16 000 Mbit) :
     à 100 Mbit/s : 16 000 / 100  = 160 s, soit près de 3 minutes
     à 1 Gbit/s   : 16 000 / 1000 =  16 s
</pre>
<div class="callout info"><strong>À savoir</strong><p>En réseau, les préfixes sont décimaux : 1 kbit/s = 1 000 bit/s, 1 Mbit/s = 1 000 000 bit/s. Pour les tailles de fichiers, les systèmes d'exploitation utilisent parfois des puissances de 2 : Windows affiche « Go » là où il calcule en réalité des gibioctets (1 Gio = 1 024 × 1 024 × 1 024 octets, soit environ 1,074 milliard d'octets). C'est pourquoi un disque vendu « 1 To » apparaît avec environ 931 « Go » dans l'explorateur Windows. Les unités normalisées Kio, Mio, Gio lèvent l'ambiguïté.</p></div>

<h3>Bande passante, débit et latence</h3>
<p>Trois notions sont souvent confondues :</p>
<ul>
  <li>la <strong>bande passante</strong> (<em>bandwidth</em>) est la capacité maximale d'un lien, par exemple 1 Gbit/s pour un port Ethernet Gigabit. C'est la largeur de l'autoroute ;</li>
  <li>le <strong>débit</strong> (<em>throughput</em>) est la quantité de données réellement transmise par seconde à un instant donné. Il est toujours inférieur à la bande passante : partage avec d'autres utilisateurs, en-têtes des protocoles, lenteur du serveur ou du disque. C'est le nombre de voitures qui passent réellement ;</li>
  <li>la <strong>latence</strong> (<em>latency</em>) est le temps que met une donnée pour aller d'un point à un autre. On mesure le plus souvent le temps d'aller-retour (RTT, <em>Round-Trip Time</em>) avec la commande <code>ping</code>. C'est la durée du trajet, quelle que soit la largeur de l'autoroute.</li>
</ul>
<p>On y ajoute la <strong>gigue</strong> (<em>jitter</em>), la variation de la latence d'un paquet à l'autre, et le <strong>taux de perte</strong> de paquets. Ces deux indicateurs comptent énormément pour la voix sur IP et la visioconférence : une communication devient hachée dès que la gigue dépasse quelques dizaines de millisecondes ou que les pertes dépassent environ 1 %.</p>
<p>Ordres de grandeur de la latence aller-retour :</p>
<table>
  <thead><tr><th>Trajet</th><th>Latence aller-retour typique</th></tr></thead>
  <tbody>
    <tr><td>Entre deux machines d'un même LAN</td><td>moins de 1 ms</td></tr>
    <tr><td>Fibre optique (FTTH) vers un serveur en France</td><td>de 2 à 15 ms</td></tr>
    <tr><td>Réseau mobile 4G ou 5G</td><td>de 20 à 60 ms</td></tr>
    <tr><td>Lyon vers la côte est des États-Unis</td><td>environ 80 à 100 ms</td></tr>
    <tr><td>Satellite en orbite basse (constellations récentes)</td><td>de 25 à 60 ms environ</td></tr>
    <tr><td>Satellite géostationnaire (36 000 km d'altitude)</td><td>600 ms ou plus</td></tr>
  </tbody>
</table>
<p>La latence a une limite physique incompressible : la lumière parcourt environ 200 000 km par seconde dans une fibre optique, soit 1 ms pour 200 km. Augmenter la bande passante ne réduit pas la latence. Une application qui multiplie les petits allers-retours (comme beaucoup de logiciels de gestion conçus pour un réseau local) reste lente à travers un WAN, même très rapide.</p>
<p>Vérifier la latence vers un serveur et la vitesse négociée par sa carte réseau sont deux gestes de base :</p>
<pre><code class="lang-bash"># Linux : latence vers le serveur SRV-LNX01 (4 essais)
ping -c 4 10.10.10.30

# Linux : état et vitesse des interfaces
ip -br link
sudo ethtool enp0s3 | grep -i speed</code></pre>
<pre class="terminal">$ ping -c 4 10.10.10.30
PING 10.10.10.30 (10.10.10.30) 56(84) bytes of data.
64 bytes from 10.10.10.30: icmp_seq=1 ttl=63 time=0.512 ms
64 bytes from 10.10.10.30: icmp_seq=2 ttl=63 time=0.401 ms
64 bytes from 10.10.10.30: icmp_seq=3 ttl=63 time=0.433 ms
64 bytes from 10.10.10.30: icmp_seq=4 ttl=63 time=0.389 ms

--- 10.10.10.30 ping statistics ---
4 packets transmitted, 4 received, 0% packet loss, time 3061ms
rtt min/avg/max/mdev = 0.389/0.433/0.512/0.047 ms</pre>
<pre><code class="lang-powershell"># Windows : cartes réseau, état et vitesse de lien négociée
Get-NetAdapter | Select-Object Name, Status, LinkSpeed, MacAddress

# Windows : latence vers le serveur de fichiers
Test-Connection -ComputerName 10.10.10.20 -Count 4</code></pre>
<pre class="terminal">Name     Status       LinkSpeed MacAddress
----     ------       --------- ----------
Ethernet Up           1 Gbps    3C-52-82-1A-4F-07
Wi-Fi    Disconnected 0 bps     A4-C3-F0-55-21-9B</pre>
<p>La commande <code>ping</code> et les autres outils de diagnostic sont détaillés au chapitre m15-c03. La commande <code>Test-Connection</code> existe dans Windows PowerShell 5.1 et dans PowerShell 7, avec des paramètres et un affichage qui diffèrent légèrement entre les deux versions.</p>

<div class="callout cas"><strong>Cas réel</strong><p>À l'agence de Grenoble, un commercial se plaint : la copie d'un dossier de 3 Go depuis le serveur prend plus de quatre minutes, contre quelques secondes pour ses collègues. Le technicien affiche la vitesse de lien avec <code>Get-NetAdapter</code> : 100 Mbps au lieu de 1 Gbps. Le câble de brassage, écrasé par un pied de bureau, n'a plus que deux paires sur quatre en état de marche ; la carte et le commutateur se sont rabattus sur le 100 Mbit/s, qui n'utilise que deux paires. Avec 11 Mo/s utiles, 3 000 Mo demandent environ 270 secondes : le calcul correspond exactement au symptôme. Le remplacement du cordon rétablit le Gigabit. Le câblage est étudié au chapitre m05-c06.</p></div>

<h2>5. Internet et les opérateurs</h2>
<h3>Un réseau de réseaux</h3>
<p>Internet n'est pas un réseau unique appartenant à quelqu'un : c'est l'<strong>interconnexion de dizaines de milliers de réseaux indépendants</strong>, appelés systèmes autonomes (AS, <em>Autonomous Systems</em>), exploités par des opérateurs, des hébergeurs, des universités et de grandes entreprises. Chaque système autonome est identifié par un numéro (ASN) et annonce aux autres les blocs d'adresses IP qu'il sait joindre, grâce au protocole de routage BGP. Les adresses et les numéros d'AS sont attribués par l'IANA aux registres régionaux (le RIPE NCC pour l'Europe), qui les répartissent entre les opérateurs.</p>
<p>On distingue plusieurs niveaux d'acteurs :</p>
<ul>
  <li>les <strong>fournisseurs d'accès à Internet</strong> (FAI) raccordent les particuliers et les entreprises : en France, Orange, SFR, Bouygues Telecom et Free pour le grand public, et de nombreux opérateurs spécialisés pour les entreprises ;</li>
  <li>les <strong>opérateurs de transit</strong> transportent le trafic entre réseaux à l'échelle internationale et se font payer pour cela ;</li>
  <li>les <strong>points d'échange Internet</strong> (IXP, <em>Internet eXchange Points</em>) sont des lieux, souvent des centres de données, où les réseaux s'interconnectent directement pour échanger leur trafic ; Lyon et Paris en accueillent plusieurs ;</li>
  <li>les <strong>câbles sous-marins</strong> en fibre optique transportent l'immense majorité du trafic intercontinental (les satellites n'en assurent qu'une part marginale) ; plusieurs atterrissent à Marseille.</li>
</ul>
<p>En France, l'Arcep (Autorité de régulation des communications électroniques, des postes et de la distribution de la presse) régule le secteur et publie notamment les données de déploiement de la fibre.</p>

<h3>Les accès Internet d'une entreprise</h3>
<p>Une PME comme Transports Durand dispose typiquement d'un accès par fibre optique. On distingue deux grandes familles d'offres :</p>
<ul>
  <li>la <strong>fibre mutualisée</strong> (FTTH, <em>Fiber To The Home</em>, déclinée en offres « FTTH pro ») : la même technologie que chez les particuliers, avec un débit élevé et un coût faible, mais un débit non garanti et des délais de rétablissement en cas de panne qui peuvent dépasser une journée ;</li>
  <li>la <strong>fibre dédiée</strong> (FTTO, <em>Fiber To The Office</em>) : une fibre réservée à l'entreprise, avec un débit symétrique garanti et une garantie de temps de rétablissement (GTR) de quelques heures, pour un coût mensuel nettement supérieur.</li>
</ul>
<p>Pour un service critique, on combine souvent les deux, ou une fibre et un accès de secours 4G/5G, afin de ne pas dépendre d'un seul lien. Les engagements de l'opérateur (débit, GTR, disponibilité) figurent dans le contrat de service (SLA, <em>Service Level Agreement</em>) : c'est le document à relire quand une coupure se prolonge.</p>

<div class="callout cas"><strong>Cas réel</strong><p>Une entreprise de 60 personnes n'a qu'un accès fibre mutualisé. Une pelleteuse sectionne la fibre dans la rue un lundi matin ; l'opérateur annonce un rétablissement « sous 72 heures », conformément au contrat. Messagerie, logiciels en ligne et téléphonie sont coupés pendant trois jours. Après l'incident, la direction souscrit une fibre dédiée avec GTR de 4 heures et un routeur de secours 4G qui prend le relais automatiquement. Le surcoût mensuel est bien inférieur au coût de trois jours d'activité perdus : c'est le type d'argument chiffré qu'un technicien doit savoir présenter.</p></div>

<h2>6. Normes et organismes de normalisation</h2>
<p>Un poste Dell, un commutateur Cisco, un point d'accès Aruba et un serveur Linux communiquent sans difficulté parce qu'ils respectent les mêmes <strong>normes</strong>. Ces normes sont publiées par des organismes que vous croiserez sans cesse dans la documentation :</p>
<table>
  <thead><tr><th>Organisme</th><th>Ce qu'il normalise</th><th>Exemples</th></tr></thead>
  <tbody>
    <tr><td>IEEE (<em>Institute of Electrical and Electronics Engineers</em>)</td><td>Les couches basses : câblage, signaux, trames des réseaux locaux, dans la famille 802</td><td>802.3 (Ethernet), 802.11 (Wi-Fi), 802.1Q (VLAN), 802.3af/at/bt (PoE), 802.1X (contrôle d'accès)</td></tr>
    <tr><td>IETF (<em>Internet Engineering Task Force</em>)</td><td>Les protocoles d'Internet, publiés sous forme de RFC</td><td>RFC 791 (IPv4), RFC 9293 (TCP), RFC 768 (UDP), RFC 1918 (adresses privées), RFC 8200 (IPv6)</td></tr>
    <tr><td>ISO (Organisation internationale de normalisation)</td><td>Le modèle de référence OSI, des normes de câblage et de sécurité</td><td>ISO/IEC 7498-1 (modèle OSI), ISO/IEC 11801 (câblage), ISO/IEC 27001 (sécurité)</td></tr>
    <tr><td>UIT (Union internationale des télécommunications)</td><td>Les télécommunications, les accès opérateurs</td><td>Normes de la série G (fibre, xDSL)</td></tr>
    <tr><td>IANA (<em>Internet Assigned Numbers Authority</em>)</td><td>Les numéros uniques d'Internet</td><td>Blocs d'adresses IP, numéros d'AS, numéros de ports (voir m05-c05)</td></tr>
    <tr><td>Wi-Fi Alliance</td><td>La certification d'interopérabilité du Wi-Fi</td><td>Appellations Wi-Fi 6, Wi-Fi 7, WPA3</td></tr>
  </tbody>
</table>
<h3>Les RFC</h3>
<p>Une <strong>RFC</strong> (<em>Request For Comments</em>) est un document numéroté publié par l'IETF. Malgré son nom, une RFC publiée n'est plus modifiée : quand un protocole évolue, une nouvelle RFC rend l'ancienne obsolète. C'est le cas de TCP, décrit en 1981 par la RFC 793 puis consolidé en 2022 dans la RFC 9293. Toutes les RFC ne sont pas des normes : certaines sont informatives, expérimentales, voire humoristiques (celles publiées un 1er avril). Savoir retrouver la RFC d'un protocole et en lire les passages utiles est une compétence précieuse : c'est la source qui fait foi quand deux équipements ne s'entendent pas.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Quand vous lisez une fiche technique de commutateur ou de point d'accès, cherchez la liste des normes IEEE prises en charge (802.3ab pour le Gigabit sur cuivre, 802.3bt pour le PoE de forte puissance, 802.1Q pour les VLAN, 802.11ax pour le Wi-Fi 6). C'est la façon la plus fiable de vérifier la compatibilité entre deux équipements de marques différentes, bien plus que les arguments commerciaux.</p></div>

<h2>Conclusion</h2>
<p>Un réseau relie des hôtes pour partager des données et des ressources, selon des protocoles communs. On le décrit par son étendue (LAN, WLAN, MAN, WAN), par son organisation (client-serveur ou pair à pair) et par sa topologie, physique et logique ; en entreprise, le réseau local est une étoile hiérarchique de commutateurs. Chaque équipement a un rôle précis : la carte réseau raccorde l'hôte, le commutateur construit le réseau local, le routeur relie les réseaux, le point d'accès raccorde le sans-fil, le pare-feu filtre, et la box opérateur réunit tout cela pour les petits sites. Enfin, mesurer correctement un réseau suppose de distinguer bande passante, débit et latence, et de ne jamais confondre bits et octets. Le chapitre suivant (m05-c02) présente le modèle OSI, la grille de lecture qui permet d'ordonner toutes ces notions.</p>
`,
  resume: [
    "Un réseau relie des hôtes par des supports de transmission pour échanger des données et partager des ressources, selon des règles communes appelées protocoles.",
    "On classe les réseaux par étendue : PAN, LAN, WLAN, MAN, WAN ; le LAN appartient à l'entreprise, le WAN est loué à un opérateur.",
    "L'architecture client-serveur centralise l'administration, la sécurité et la sauvegarde ; le pair à pair ne convient qu'aux très petites structures.",
    "La topologie physique décrit le câblage, la topologie logique le chemin des données ; le LAN d'entreprise est une étoile hiérarchique, le maillage apporte la redondance.",
    "Le concentrateur répète tout sur tous les ports et provoque des collisions : il est obsolète ; le commutateur envoie chaque trame vers le seul port du destinataire grâce à l'adresse MAC.",
    "Le routeur relie des réseaux différents à l'aide des adresses IP ; le pare-feu filtre les flux ; le point d'accès raccorde les équipements sans fil au réseau filaire.",
    "Une box opérateur réunit modem, routeur avec NAT, commutateur, point d'accès Wi-Fi, serveur DHCP et pare-feu sommaire.",
    "Les débits se mesurent en bits par seconde, les tailles en octets : 1 Gbit/s correspond au mieux à 125 Mo/s, environ 110 à 118 Mo/s en pratique.",
    "La bande passante est la capacité d'un lien, le débit ce qui passe réellement, la latence la durée du trajet ; augmenter la bande passante ne réduit pas la latence.",
    "Internet est l'interconnexion de systèmes autonomes exploités par des opérateurs, reliés par des points d'échange et des câbles sous-marins.",
    "L'IEEE normalise les réseaux locaux (802.3, 802.11), l'IETF les protocoles d'Internet sous forme de RFC, l'ISO le modèle OSI, l'IANA les numéros uniques."
  ],
  glossaire: [
    { terme: "Hôte", definition: "Tout équipement capable d'émettre ou de recevoir des données sur un réseau : poste, serveur, imprimante, téléphone IP." },
    { terme: "Protocole", definition: "Ensemble de règles qui définissent le format et l'ordre des échanges entre deux équipements." },
    { terme: "LAN", definition: "Local Area Network : réseau local d'un bâtiment ou d'un site, appartenant à l'organisation qui l'utilise." },
    { terme: "WAN", definition: "Wide Area Network : réseau étendu reliant des sites distants, généralement loué à un opérateur ; Internet en est le plus grand exemple." },
    { terme: "WLAN", definition: "Wireless LAN : réseau local sans fil, en pratique le Wi-Fi." },
    { terme: "Topologie", definition: "Forme d'un réseau : physique (disposition du câblage) ou logique (chemin suivi par les données)." },
    { terme: "Concentrateur (hub)", definition: "Équipement obsolète qui recopie électriquement sur tous ses ports le signal reçu sur l'un d'eux." },
    { terme: "Commutateur (switch)", definition: "Équipement qui relie les hôtes d'un réseau local et transmet chaque trame vers le seul port du destinataire, d'après son adresse MAC." },
    { terme: "Routeur", definition: "Équipement qui relie des réseaux différents et achemine les paquets vers leur destination d'après les adresses IP." },
    { terme: "Passerelle par défaut", definition: "Adresse du routeur auquel un hôte envoie tout le trafic destiné à un autre réseau que le sien." },
    { terme: "Point d'accès (AP)", definition: "Borne radio qui raccorde les équipements Wi-Fi au réseau local filaire." },
    { terme: "Pare-feu (firewall)", definition: "Équipement ou logiciel qui autorise ou bloque les flux réseau selon une politique de filtrage." },
    { terme: "Bande passante", definition: "Capacité maximale de transmission d'un lien, exprimée en bits par seconde." },
    { terme: "Débit", definition: "Quantité de données effectivement transmise par seconde, toujours inférieure à la bande passante." },
    { terme: "Latence", definition: "Temps de transit d'une donnée entre deux points ; on mesure souvent l'aller-retour (RTT) avec ping." },
    { terme: "Gigue (jitter)", definition: "Variation de la latence d'un paquet à l'autre, critique pour la voix et la vidéo." },
    { terme: "Système autonome (AS)", definition: "Réseau exploité par une même organisation sur Internet, identifié par un numéro et interconnecté aux autres par le protocole BGP." },
    { terme: "RFC", definition: "Request For Comments : document numéroté de l'IETF qui décrit un protocole ou une pratique d'Internet." },
    { terme: "IEEE 802", definition: "Famille de normes de l'IEEE pour les réseaux locaux : 802.3 pour Ethernet, 802.11 pour le Wi-Fi, 802.1Q pour les VLAN." }
  ],
  videos: [
    { type: "chaine", titre: "Formip", detail: "Chaîne francophone de préparation aux certifications réseau : rechercher ses vidéos d'introduction aux réseaux et aux équipements." },
    { type: "chaine", titre: "Cookie connecté", detail: "Vulgarisation claire : rechercher ses vidéos sur le fonctionnement d'Internet, la box et le Wi-Fi." },
    { type: "recherche", titre: "différence hub switch routeur explication", detail: "Comparer visuellement le comportement du concentrateur, du commutateur et du routeur." },
    { type: "recherche", titre: "topologie réseau bus anneau étoile maillée", detail: "Des animations des quatre topologies et de leurs avantages." },
    { type: "recherche", titre: "comment fonctionne Internet câbles sous-marins opérateurs", detail: "Comprendre l'infrastructure physique d'Internet : opérateurs, points d'échange, câbles." },
    { type: "recherche", titre: "Mbit/s Mo/s différence bit octet débit", detail: "Bien maîtriser la conversion entre bits et octets." }
  ]
});

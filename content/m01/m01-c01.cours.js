COURSE.registerChapter({
  id: "m01-c01",
  objectifs: [
    "Décrire le rôle de chaque composant d'un ordinateur et la manière dont ils communiquent",
    "Identifier sur une carte mère le socket, les emplacements mémoire, les ports M.2 et PCIe et les connecteurs d'alimentation",
    "Choisir une pièce de remplacement compatible (format, connectique, génération de mémoire)",
    "Relever la configuration matérielle d'un poste sans l'ouvrir, sous Windows et sous Linux",
    "Appliquer les règles de sécurité d'une intervention matérielle (électricité statique, coupure, recyclage)"
  ],
  prerequis: [
    "Savoir utiliser un ordinateur sous Windows (explorateur, panneau de configuration)",
    "Aucune connaissance technique préalable sur le matériel n'est requise"
  ],
  cours: `
<h2>Introduction : pourquoi un technicien doit connaître le matériel</h2>
<p>Dans une entreprise, le service informatique reçoit chaque jour des demandes qui touchent au matériel : un poste qui ne démarre plus, un portable qui chauffe, un utilisateur qui réclame « plus de mémoire », une commande de pièces à passer avant la fin du mois. Même à l'ère du cloud, chaque service repose sur des machines physiques : postes de travail, serveurs, équipements réseau. Le technicien systèmes et réseaux qui comprend ce qu'il y a dans le boîtier diagnostique plus vite, commande la bonne pièce du premier coup et sait expliquer à sa hiérarchie pourquoi une machine doit être remplacée plutôt que réparée.</p>
<p>Ce chapitre ouvre le parcours. Il présente l'ensemble des composants d'un ordinateur, leur rôle et leur manière de communiquer. Le processeur, la mémoire et le stockage sont seulement introduits ici : ils sont étudiés en profondeur dans le chapitre suivant (m01-c02). Le démarrage (BIOS/UEFI) fait l'objet du chapitre m01-c03 et les serveurs du chapitre m01-c05.</p>

<h2>1. L'architecture générale d'un ordinateur</h2>
<h3>Le modèle de von Neumann</h3>
<p>Presque tous les ordinateurs actuels, du smartphone au serveur, suivent encore les grands principes décrits en 1945 par le mathématicien John von Neumann. Un ordinateur y est composé de quatre blocs :</p>
<ul>
  <li><strong>Le processeur</strong> (CPU, <em>Central Processing Unit</em>) : il exécute les instructions des programmes. Il contient une unité de contrôle (qui lit et décode les instructions), une unité arithmétique et logique (UAL, qui calcule) et des registres (de toutes petites mémoires internes, extrêmement rapides).</li>
  <li><strong>La mémoire</strong> : elle contient à la fois les programmes en cours d'exécution et les données qu'ils manipulent. C'est la mémoire vive (RAM).</li>
  <li><strong>Les entrées/sorties</strong> (E/S) : tout ce qui permet d'échanger avec l'extérieur : clavier, écran, disque, carte réseau, ports USB.</li>
  <li><strong>Les bus</strong> : les voies de communication qui relient ces blocs entre eux.</li>
</ul>
<figure class="schema">
  <svg viewBox="0 0 640 300" role="img" aria-label="Schéma du modèle de von Neumann : processeur, mémoire et entrées/sorties reliés par un bus">
    <rect class="s-accent" x="40" y="30" width="220" height="130" rx="10"/>
    <text class="s-title" x="150" y="58" text-anchor="middle">Processeur (CPU)</text>
    <rect class="s-box" x="60" y="72" width="85" height="70" rx="6"/>
    <text class="s-text" x="102" y="102" text-anchor="middle">Unité de</text>
    <text class="s-text" x="102" y="120" text-anchor="middle">contrôle</text>
    <rect class="s-box" x="155" y="72" width="85" height="70" rx="6"/>
    <text class="s-text" x="197" y="102" text-anchor="middle">UAL +</text>
    <text class="s-text" x="197" y="120" text-anchor="middle">registres</text>
    <rect class="s-warm" x="380" y="30" width="220" height="130" rx="10"/>
    <text class="s-title" x="490" y="80" text-anchor="middle">Mémoire vive (RAM)</text>
    <text class="s-small" x="490" y="104" text-anchor="middle">programmes et données</text>
    <text class="s-small" x="490" y="122" text-anchor="middle">en cours d'utilisation</text>
    <rect class="s-box" x="40" y="230" width="560" height="44" rx="8"/>
    <text class="s-text" x="320" y="257" text-anchor="middle">Bus (adresses, données, contrôle)</text>
    <path class="s-line-accent" d="M150 160 V230 M490 160 V230"/>
    <rect class="s-ok" x="250" y="176" width="140" height="40" rx="8"/>
    <text class="s-text" x="320" y="201" text-anchor="middle">Entrées / sorties</text>
    <path class="s-line-accent" d="M320 216 V230"/>
  </svg>
  <figcaption>Le modèle de von Neumann : le processeur lit en mémoire les instructions et les données, et échange avec les périphériques par l'intermédiaire des bus.</figcaption>
</figure>
<p>Retenez la conséquence pratique de ce modèle : <strong>un programme stocké sur le disque doit d'abord être copié en mémoire vive pour être exécuté</strong>. C'est pourquoi le manque de RAM ralentit autant un poste : le système passe son temps à déplacer des données entre la mémoire et le disque.</p>

<h3>Une hiérarchie de mémoires</h3>
<p>Plus une mémoire est rapide, plus elle est chère et petite. L'ordinateur combine donc plusieurs niveaux, du plus rapide au plus lent :</p>
<pre class="schema">
  Registres du CPU     quelques octets        &lt; 1 ns        ┐
  Cache L1 / L2 / L3   de 64 Ko à ~100 Mo     1 à 15 ns      ┘ dans le processeur
  ----------------------------------------------------------------------------
  Mémoire vive (RAM)   8 à 64 Go (poste)      ~80 ns           sur la carte mère
  SSD NVMe             256 Go à 4 To          ~0,05 ms         stockage permanent
  Disque dur (HDD)     1 à 24 To              ~5 à 10 ms       stockage permanent
</pre>
<p>Les ordres de grandeur comptent plus que les valeurs exactes : un accès à un disque dur mécanique est environ cent mille fois plus lent qu'un accès à la mémoire vive. Un SSD réduit cet écart d'un facteur cent environ, ce qui explique le gain spectaculaire quand on remplace un disque dur par un SSD sur un vieux poste.</p>

<h2>2. La carte mère : le cœur de l'interconnexion</h2>
<p>La carte mère (<em>motherboard</em>) est le circuit imprimé principal sur lequel tous les composants viennent se brancher. Elle distribue l'énergie, transporte les données entre les composants et contient le micrologiciel de démarrage (UEFI).</p>

<h3>Les formats (facteurs de forme)</h3>
<p>Le format détermine les dimensions de la carte, l'emplacement des trous de fixation et donc le boîtier compatible.</p>
<table>
  <thead><tr><th>Format</th><th>Dimensions</th><th>Emplacements d'extension</th><th>Usage typique en entreprise</th></tr></thead>
  <tbody>
    <tr><td>ATX</td><td>305 × 244 mm</td><td>jusqu'à 7</td><td>Tours, stations de travail</td></tr>
    <tr><td>Micro-ATX (mATX)</td><td>244 × 244 mm</td><td>jusqu'à 4</td><td>Postes bureautiques en tour</td></tr>
    <tr><td>Mini-ITX</td><td>170 × 170 mm</td><td>1</td><td>Petits boîtiers, postes compacts</td></tr>
    <tr><td>Formats propriétaires</td><td>variables</td><td>souvent 0 à 2</td><td>PC de marque (Dell, HP, Lenovo) en boîtier compact (SFF) ou mini-PC</td></tr>
  </tbody>
</table>
<div class="callout warn"><strong>Piège fréquent</strong><p>Les postes des grands constructeurs utilisent souvent des cartes mères, des alimentations et des connecteurs propriétaires. On ne remplace pas l'alimentation d'un HP ou d'un Dell en format compact par une alimentation ATX standard : il faut la référence constructeur, que l'on retrouve grâce au numéro de série de la machine.</p></div>

<h3>Les éléments à reconnaître</h3>
<figure class="schema">
  <svg viewBox="0 0 640 420" role="img" aria-label="Schéma simplifié d'une carte mère ATX avec socket, mémoire, slots PCIe, M.2, chipset, SATA, connecteurs d'alimentation et panneau arrière">
    <rect class="s-box" x="20" y="10" width="600" height="400" rx="8"/>
    <rect class="s-ok" x="30" y="20" width="70" height="200" rx="4"/>
    <text class="s-small" x="65" y="115" text-anchor="middle">Panneau</text>
    <text class="s-small" x="65" y="131" text-anchor="middle">arrière</text>
    <text class="s-small" x="65" y="147" text-anchor="middle">(I/O)</text>
    <rect class="s-warm" x="120" y="20" width="160" height="40" rx="4"/>
    <text class="s-small" x="200" y="45" text-anchor="middle">VRM (alim. du CPU)</text>
    <rect class="s-accent" x="150" y="75" width="110" height="110" rx="6"/>
    <text class="s-title" x="205" y="125" text-anchor="middle">Socket</text>
    <text class="s-small" x="205" y="145" text-anchor="middle">processeur</text>
    <rect class="s-warm" x="300" y="20" width="60" height="26" rx="3"/>
    <text class="s-small" x="330" y="38" text-anchor="middle">EPS 8 b.</text>
    <rect class="s-accent" x="300" y="70" width="14" height="150" rx="2"/>
    <rect class="s-accent" x="322" y="70" width="14" height="150" rx="2"/>
    <rect class="s-accent" x="344" y="70" width="14" height="150" rx="2"/>
    <rect class="s-accent" x="366" y="70" width="14" height="150" rx="2"/>
    <text class="s-text" x="460" y="140" text-anchor="middle">4 emplacements</text>
    <text class="s-text" x="460" y="158" text-anchor="middle">mémoire (DIMM)</text>
    <rect class="s-warm" x="560" y="70" width="40" height="150" rx="3"/>
    <text class="s-small" x="580" y="145" text-anchor="middle" transform="rotate(-90 580 145)">ATX 24 broches</text>
    <rect class="s-ok" x="120" y="205" width="170" height="16" rx="2"/>
    <text class="s-small" x="205" y="240" text-anchor="middle">M.2 (SSD NVMe)</text>
    <rect class="s-box" x="60" y="260" width="300" height="14" rx="2"/>
    <text class="s-small" x="210" y="292" text-anchor="middle">PCIe x16 (carte graphique)</text>
    <rect class="s-box" x="60" y="305" width="120" height="12" rx="2"/>
    <text class="s-small" x="250" y="315" text-anchor="middle">PCIe x1</text>
    <rect class="s-box" x="60" y="345" width="300" height="14" rx="2"/>
    <text class="s-small" x="210" y="377" text-anchor="middle">PCIe x4 / x16 secondaire</text>
    <rect class="s-accent" x="420" y="260" width="80" height="70" rx="6"/>
    <text class="s-text" x="460" y="300" text-anchor="middle">Chipset</text>
    <rect class="s-box" x="540" y="250" width="60" height="80" rx="3"/>
    <text class="s-small" x="570" y="295" text-anchor="middle">SATA</text>
    <circle class="s-box" cx="460" cy="372" r="16"/>
    <text class="s-small" x="530" y="376" text-anchor="middle">pile CMOS</text>
  </svg>
  <figcaption>Disposition typique d'une carte mère ATX. Les positions varient selon les modèles, mais les éléments sont toujours les mêmes.</figcaption>
</figure>
<ul>
  <li><strong>Le socket</strong> : le support du processeur. Il est propre à une génération : LGA 1700 puis LGA 1851 chez Intel, AM4 puis AM5 chez AMD. Un processeur ne se monte que sur le socket prévu pour lui, et encore faut-il que le micrologiciel de la carte le reconnaisse (une mise à jour de l'UEFI est parfois nécessaire).</li>
  <li><strong>L'étage d'alimentation (VRM, <em>Voltage Regulator Module</em>)</strong> : il convertit le 12 V de l'alimentation en la tension très basse et très stable (autour de 1 V) dont le processeur a besoin.</li>
  <li><strong>Les emplacements mémoire</strong> : deux ou quatre fentes DIMM sur un poste fixe, des fentes SO-DIMM (plus courtes) sur un portable ou un mini-PC, ou aucune fente lorsque la mémoire est soudée.</li>
  <li><strong>Les ports M.2</strong> : des connecteurs plats qui accueillent les SSD au format « barrette ». Un port M.2 peut être relié au bus PCIe (SSD NVMe), au bus SATA, ou aux deux : il faut lire la documentation de la carte.</li>
  <li><strong>Les emplacements PCIe</strong> : pour les cartes d'extension (carte graphique, carte réseau 10 Gbit/s, contrôleur RAID). La mention x1, x4 ou x16 indique le nombre de « voies » (<em>lanes</em>), donc la bande passante disponible.</li>
  <li><strong>Le chipset</strong> : un circuit qui gère une partie des entrées/sorties (ports SATA, USB supplémentaires, voies PCIe secondaires). Sur les processeurs modernes, le contrôleur mémoire et les principales voies PCIe sont intégrés au processeur lui-même ; le chipset prend en charge le reste.</li>
  <li><strong>Les ports SATA</strong> : pour les disques durs et SSD au format 2,5 ou 3,5 pouces, ainsi que les lecteurs optiques.</li>
  <li><strong>Les connecteurs d'alimentation</strong> : le connecteur principal ATX à 24 broches et le connecteur processeur EPS à 8 broches (4+4), parfois doublé sur les cartes haut de gamme.</li>
  <li><strong>La pile CMOS</strong> : une pile bouton CR2032 qui alimente l'horloge temps réel quand la machine est débranchée. Quand elle est usée, la date et l'heure se réinitialisent à chaque coupure secteur, ce qui provoque des erreurs de certificats et d'authentification.</li>
  <li><strong>Le panneau arrière</strong> : les ports USB, réseau RJ45, audio et vidéo (pour la puce graphique intégrée au processeur).</li>
  <li><strong>Les connecteurs de façade</strong> : un petit groupe de broches pour le bouton d'alimentation, le bouton de redémarrage et les voyants du boîtier, ainsi que des connecteurs internes pour les ports USB en façade.</li>
</ul>

<div class="callout cas"><strong>Cas réel</strong><p>Dans un cabinet comptable, plusieurs postes affichent le lundi matin une erreur de certificat sur l'intranet, puis refusent l'ouverture de session sur le domaine. Le technicien constate que l'horloge indique le 1er janvier 2020. Les postes sont débranchés chaque vendredi soir par une multiprise à interrupteur : la pile CMOS, usée après sept ans, ne maintient plus l'horloge. Le remplacement des piles (quelques euros) règle le problème. La leçon : un écart d'horloge de plus de cinq minutes suffit à faire échouer l'authentification Kerberos dans un domaine Active Directory (voir m09-c06).</p></div>

<h2>3. Le processeur, la mémoire et le stockage : vue d'ensemble</h2>
<p>Ces trois composants déterminent l'essentiel des performances perçues par l'utilisateur. Leur fonctionnement interne est détaillé au chapitre m01-c02 ; retenez ici leur rôle et les critères de compatibilité.</p>
<h3>Le processeur (CPU)</h3>
<p>Il exécute les instructions. Ses caractéristiques principales sont le nombre de cœurs (des unités de calcul indépendantes), la fréquence (en GHz), la quantité de mémoire cache et la consommation (enveloppe thermique, ou TDP). Les deux fabricants du marché des PC sont Intel (gammes Core et Core Ultra) et AMD (gamme Ryzen) ; les serveurs utilisent les gammes Intel Xeon et AMD EPYC. Les ordinateurs Apple récents et de plus en plus de portables Windows utilisent des processeurs d'architecture ARM.</p>
<p>La plupart des processeurs grand public intègrent une puce graphique (iGPU). Un processeur sans puce graphique intégrée (par exemple un Intel avec le suffixe F) impose une carte graphique dédiée : sans elle, aucun affichage.</p>
<h3>La mémoire vive (RAM)</h3>
<p>Elle est volatile : son contenu disparaît à l'extinction. Sur un poste récent, on rencontre de la DDR4 ou de la DDR5. <strong>Ces générations ne sont pas compatibles entre elles</strong> : une encoche (détrompeur) placée à un endroit différent empêche physiquement de monter une barrette DDR5 dans une fente DDR4. Il faut également distinguer le format DIMM (poste fixe et serveur) du format SO-DIMM (portable, mini-PC).</p>
<h3>Le stockage</h3>
<p>Il conserve les données sans alimentation. Trois familles coexistent en entreprise :</p>
<ul>
  <li><strong>le disque dur mécanique (HDD)</strong> : des plateaux magnétiques qui tournent (5 400 à 7 200 tours par minute), une grande capacité à bas prix, mais lent et sensible aux chocs ;</li>
  <li><strong>le SSD SATA</strong> au format 2,5 pouces : de la mémoire flash, sans pièce mobile, limité à environ 550 Mo/s par l'interface SATA ;</li>
  <li><strong>le SSD NVMe</strong> au format M.2 : de la mémoire flash reliée directement au bus PCIe, de 3 500 à plus de 7 000 Mo/s en PCIe 4.0.</li>
</ul>

<h2>4. La carte graphique</h2>
<p>La carte graphique (GPU, <em>Graphics Processing Unit</em>) calcule l'image envoyée à l'écran. En bureautique, la puce intégrée au processeur suffit largement, y compris pour deux ou trois écrans. Une carte graphique dédiée (NVIDIA, AMD, Intel Arc) se justifie pour la CAO, le montage vidéo, la modélisation 3D ou les calculs d'intelligence artificielle. Elle possède sa propre mémoire (VRAM) et consomme souvent plus d'énergie que tout le reste du poste, ce qui a des conséquences directes sur le choix de l'alimentation.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Quand un utilisateur signale « pas d'image » sur une tour équipée d'une carte graphique dédiée, vérifiez d'abord sur quelle prise l'écran est branché. Si le câble est relié à la sortie de la carte mère alors qu'une carte dédiée est installée, la sortie intégrée est généralement désactivée et l'écran reste noir.</p></div>

<h2>5. L'alimentation électrique</h2>
<p>Le bloc d'alimentation (PSU, <em>Power Supply Unit</em>) transforme le courant alternatif du secteur (230 V en France) en courants continus de 12 V, 5 V et 3,3 V. C'est un composant sous-estimé : une alimentation de mauvaise qualité ou fatiguée provoque des redémarrages aléatoires, des écrans bleus difficiles à diagnostiquer, voire la destruction d'autres composants.</p>
<h3>Les critères de choix</h3>
<ul>
  <li><strong>La puissance</strong> (en watts) : elle doit couvrir la consommation maximale des composants avec une marge d'environ 30 %. Un poste bureautique consomme rarement plus de 100 W ; une station de travail avec une carte graphique puissante peut dépasser 500 W.</li>
  <li><strong>Le rendement</strong>, certifié par le label 80 PLUS (niveaux Bronze, Silver, Gold, Platinum, Titanium) : une alimentation Gold restitue environ 87 à 92 % de l'énergie qu'elle consomme selon la charge (les seuils exacts dépendent de la tension du réseau électrique), le reste étant perdu en chaleur.</li>
  <li><strong>La connectique</strong> : connecteur ATX 24 broches, connecteur processeur EPS 4+4 broches, connecteurs SATA pour les disques, connecteurs PCIe 6+2 broches ou connecteur 12V-2x6 (successeur du 12VHPWR) pour les cartes graphiques récentes.</li>
  <li><strong>Le format</strong> : ATX standard, SFX pour les petits boîtiers, ou propriétaire chez les constructeurs.</li>
</ul>
<div class="callout warn"><strong>Danger</strong><p>N'ouvrez jamais un bloc d'alimentation. Ses condensateurs peuvent conserver une charge dangereuse longtemps après le débranchement. Une alimentation défectueuse se remplace, elle ne se répare pas.</p></div>

<div class="callout cas"><strong>Cas réel</strong><p>Un bureau d'études installe une carte graphique récente dans une station de travail pour un logiciel de rendu 3D. Le poste fonctionne normalement en bureautique, mais s'éteint brutalement dès qu'un rendu démarre, sans écran bleu ni message. Le journal Windows indique seulement un événement « Kernel-Power 41 » (arrêt inattendu). L'alimentation d'origine de 500 W ne suffit plus aux pics de consommation de la carte. Le remplacement par une alimentation de 850 W certifiée Gold résout le problème. Avant tout ajout de composant, vérifiez la puissance et les connecteurs disponibles sur l'alimentation.</p></div>

<h2>6. Le boîtier et le refroidissement</h2>
<p>Tout composant électronique transforme une partie de l'énergie qu'il consomme en chaleur. Au-delà d'une certaine température, le processeur réduit automatiquement sa fréquence (on parle d'étranglement thermique, ou <em>thermal throttling</em>) puis provoque un arrêt d'urgence pour se protéger.</p>
<ul>
  <li><strong>Le ventirad</strong> (radiateur et ventilateur) du processeur évacue la chaleur. Entre le processeur et le radiateur, une fine couche de pâte thermique comble les micro-irrégularités des surfaces. Elle sèche avec les années et doit être renouvelée lors d'un démontage.</li>
  <li><strong>Le flux d'air</strong> du boîtier : l'air frais entre par l'avant et le bas, l'air chaud sort par l'arrière et le haut. Les filtres anti-poussière doivent être nettoyés régulièrement.</li>
  <li><strong>Le watercooling</strong> (refroidissement liquide) se rencontre sur les stations de travail puissantes ; il est rare sur les postes bureautiques.</li>
</ul>
<p>Dans un atelier, un entrepôt ou une boulangerie, la poussière est l'ennemi principal : un nettoyage à la bombe d'air sec (ventilateurs bloqués pour ne pas les faire tourner en survitesse) fait partie de la maintenance préventive.</p>

<h2>7. La connectique externe</h2>
<h3>L'USB</h3>
<p>La dénomination des versions USB est notoirement confuse. Retenez les débits :</p>
<table>
  <thead><tr><th>Dénomination</th><th>Débit théorique</th><th>Remarque</th></tr></thead>
  <tbody>
    <tr><td>USB 2.0</td><td>480 Mbit/s</td><td>Clavier, souris, imprimante</td></tr>
    <tr><td>USB 3.2 Gen 1 (ancien « USB 3.0 »)</td><td>5 Gbit/s</td><td>Port souvent bleu</td></tr>
    <tr><td>USB 3.2 Gen 2</td><td>10 Gbit/s</td><td>Disques externes SSD</td></tr>
    <tr><td>USB 3.2 Gen 2x2</td><td>20 Gbit/s</td><td>Uniquement en USB-C</td></tr>
    <tr><td>USB4 / Thunderbolt 4</td><td>40 Gbit/s</td><td>Stations d'accueil, écrans</td></tr>
    <tr><td>USB4 v2 / Thunderbolt 5</td><td>80 Gbit/s</td><td>Matériel récent haut de gamme</td></tr>
  </tbody>
</table>
<p><strong>USB-C désigne la forme du connecteur, pas le débit.</strong> Un port USB-C peut ne transporter que de l'USB 2.0, ou au contraire de l'USB4 avec de la vidéo et l'alimentation du portable (USB Power Delivery). Les logos gravés à côté du port et la fiche technique du constructeur font foi.</p>
<h3>La vidéo</h3>
<p>Les sorties actuelles sont le HDMI et le DisplayPort (y compris transporté par USB-C, dit « DP Alt Mode »). Le VGA (connecteur bleu à 15 broches, analogique) et le DVI sont obsolètes mais encore présents sur des vidéoprojecteurs et des écrans anciens : prévoyez des adaptateurs dans votre sacoche.</p>
<h3>Le réseau</h3>
<p>Le port RJ45 relie le poste au réseau filaire, généralement à 1 Gbit/s, parfois à 2,5 Gbit/s sur le matériel récent. Le Wi-Fi est assuré par une petite carte M.2 (format clé E) ou intégrée au chipset. Le câblage et le Wi-Fi sont étudiés au chapitre m05-c06.</p>

<h2>8. Les formats de machines en entreprise</h2>
<table>
  <thead><tr><th>Format</th><th>Caractéristiques</th><th>Points d'attention pour le technicien</th></tr></thead>
  <tbody>
    <tr><td>Tour</td><td>Évolutive, facile à ouvrir</td><td>Encombrante ; pièces standard</td></tr>
    <tr><td>Boîtier compact (SFF)</td><td>Format réduit, cartes « low profile »</td><td>Pièces souvent propriétaires</td></tr>
    <tr><td>Mini-PC (« tiny », « micro »)</td><td>Fixé derrière l'écran, très faible consommation</td><td>Mémoire SO-DIMM, un seul SSD M.2, peu évolutif</td></tr>
    <tr><td>Portable</td><td>Mobilité, batterie, station d'accueil</td><td>Mémoire souvent soudée ; casse et vol ; chiffrement du disque indispensable</td></tr>
    <tr><td>Client léger</td><td>Simple terminal d'accès à un bureau à distance</td><td>Presque rien en local ; dépend totalement du réseau</td></tr>
    <tr><td>Station de travail</td><td>Processeur et carte graphique puissants, mémoire ECC</td><td>Coûteuse ; alimentation et refroidissement dimensionnés</td></tr>
    <tr><td>Serveur</td><td>Format rack, redondance des alimentations et des disques</td><td>Voir le chapitre m01-c05</td></tr>
  </tbody>
</table>

<h2>9. Identifier le matériel d'un poste sans l'ouvrir</h2>
<p>Avant d'ouvrir un boîtier ou de commander une pièce, relevez la configuration à l'aide des outils du système. C'est plus rapide, sans risque, et réalisable à distance.</p>
<h3>Sous Windows</h3>
<ul>
  <li><code>msinfo32</code> (Informations système) : modèle, processeur, mémoire, version du micrologiciel, mode de démarrage UEFI ou hérité.</li>
  <li>Le Gestionnaire des tâches, onglet Performance : nombre d'emplacements mémoire utilisés, vitesse de la mémoire, type de disque (SSD ou HDD).</li>
  <li>Le Gestionnaire de périphériques (<code>devmgmt.msc</code>) : liste de tous les composants et de leurs pilotes (voir m01-c04).</li>
  <li>PowerShell, qui permet de tout relever en quelques commandes, et à distance :</li>
</ul>
<pre><code class="lang-powershell"># Fabricant, modèle et mémoire totale
Get-CimInstance Win32_ComputerSystem | Select-Object Manufacturer, Model, TotalPhysicalMemory

# Numéro de série (indispensable pour la garantie et les pièces constructeur)
Get-CimInstance Win32_BIOS | Select-Object SerialNumber, SMBIOSBIOSVersion

# Processeur
Get-CimInstance Win32_Processor | Select-Object Name, NumberOfCores, NumberOfLogicalProcessors

# Barrettes mémoire installées : emplacement, capacité, vitesse, référence
Get-CimInstance Win32_PhysicalMemory | Select-Object DeviceLocator, Capacity, Speed, PartNumber

# Disques physiques : type (SSD/HDD), bus (NVMe, SATA), taille
Get-PhysicalDisk | Select-Object FriendlyName, MediaType, BusType, Size</code></pre>
<div class="callout info"><strong>À savoir</strong><p>La commande <code>wmic</code>, que l'on trouve encore dans de nombreux tutoriels, est dépréciée par Microsoft et n'est plus installée par défaut sur les installations récentes de Windows 11 (24H2). Utilisez <code>Get-CimInstance</code> en PowerShell, qui interroge les mêmes informations (WMI). PowerShell est étudié en détail dans les chapitres m04-c03 et m04-c04.</p></div>
<h3>Sous Linux</h3>
<pre><code class="lang-bash">lscpu                        # processeur : modèle, cœurs, fréquences, caches
free -h                      # mémoire totale, utilisée, disponible
lsblk -o NAME,SIZE,TYPE,ROTA,TRAN,MODEL   # disques (ROTA=1 : disque rotatif ; TRAN : sata, nvme, usb)
lspci                        # périphériques PCIe (carte graphique, carte réseau)
lsusb                        # périphériques USB
sudo dmidecode -t system     # fabricant, modèle, numéro de série
sudo dmidecode -t memory     # emplacements mémoire, barrettes installées, type DDR</code></pre>
<p>Exemple de sortie de <code>lsblk -d</code> (l'option <code>-d</code> n'affiche que les disques, sans leurs partitions) sur un portable équipé d'un SSD NVMe et d'une clé USB :</p>
<pre class="terminal">$ lsblk -d -o NAME,SIZE,TYPE,ROTA,TRAN,MODEL
NAME      SIZE TYPE ROTA TRAN MODEL
sda      29,3G disk    1 usb  Ultra USB 3.0
nvme0n1 476,9G disk    0 nvme SAMSUNG MZVL2512HCJQ-00B00</pre>
<p>Notez que la clé USB est déclarée rotative (ROTA à 1) : beaucoup de clés et de boîtiers USB ne transmettent pas correctement cette information. Ne vous fiez à cette colonne que pour les disques internes. Les commandes Linux sont détaillées dans le module m03.</p>

<div class="callout cas"><strong>Cas réel</strong><p>Une PME demande d'augmenter la mémoire de vingt mini-PC de 8 à 16 Go. Un premier technicien commande vingt barrettes DDR4 DIMM de 8 Go sur la base du modèle d'un seul poste. À la livraison, rien ne rentre : les mini-PC utilisent de la DDR4 au format SO-DIMM, et cinq d'entre eux, d'une génération plus récente, de la DDR5. Un inventaire préalable par script PowerShell (référence de la barrette installée, nombre d'emplacements libres) aurait évité le retour de la commande et une semaine de retard. Ce type d'inventaire automatisé est l'objet du projet du module m04.</p></div>

<h2>10. Intervenir sur le matériel en sécurité</h2>
<h3>Protéger les composants : l'électricité statique</h3>
<p>Le corps humain accumule des charges électrostatiques (ESD, <em>ElectroStatic Discharge</em>) de plusieurs milliers de volts sans que l'on ne ressente rien. Une décharge sur un composant peut le détruire immédiatement ou, plus sournoisement, l'endommager de façon latente : la panne survient des semaines plus tard. Les bonnes pratiques :</p>
<ul>
  <li>porter un bracelet antistatique relié à la masse du châssis, ou à défaut toucher une partie métallique nue du boîtier avant de manipuler une pièce ;</li>
  <li>manipuler les cartes par leurs bords, sans toucher les contacts ni les puces ;</li>
  <li>conserver les composants dans leur sachet antistatique ;</li>
  <li>éviter les moquettes et les vêtements synthétiques en atelier.</li>
</ul>
<h3>Se protéger soi-même</h3>
<ul>
  <li>Éteindre le système d'exploitation, débrancher le câble secteur, puis appuyer quelques secondes sur le bouton d'alimentation pour décharger les condensateurs résiduels.</li>
  <li>Sur un portable, débrancher la batterie interne avant toute intervention sur la carte mère, conformément au manuel de maintenance du constructeur.</li>
  <li>Ne jamais ouvrir une alimentation ni un écran.</li>
</ul>
<h3>Traçabilité et fin de vie</h3>
<p>Toute intervention matérielle donne lieu à une trace dans l'outil de gestion des tickets et dans l'inventaire du parc (nouvelle pièce, numéro de série, date). Le matériel en fin de vie relève de la filière des déchets d'équipements électriques et électroniques (DEEE) : il est confié à un prestataire agréé, jamais jeté. Les disques sont effacés de manière sécurisée ou détruits physiquement, avec un certificat de destruction : ils contiennent des données de l'entreprise et parfois des données personnelles protégées par le RGPD (voir m13-c06).</p>

<h2>Conclusion</h2>
<p>Un ordinateur est un assemblage de composants spécialisés qui communiquent par des bus, autour de la carte mère. Pour le technicien, trois réflexes découlent de ce chapitre : relever la configuration par logiciel avant d'ouvrir, vérifier la compatibilité (format, génération, connectique, puissance) avant de commander, et intervenir en respectant les règles de sécurité. Le chapitre suivant (m01-c02) entre dans le détail du processeur, de la mémoire et du stockage, les trois composants qui déterminent les performances d'un poste.</p>
`,
  resume: [
    "Un ordinateur suit le modèle de von Neumann : processeur, mémoire, entrées/sorties et bus.",
    "Un programme doit être chargé en mémoire vive pour être exécuté ; le manque de RAM ralentit fortement le poste.",
    "La carte mère relie tous les composants ; son format (ATX, micro-ATX, mini-ITX ou propriétaire) détermine le boîtier compatible.",
    "Le socket est propre à une génération de processeurs ; la DDR4 et la DDR5 ne sont pas interchangeables ; DIMM (fixe) et SO-DIMM (portable) non plus.",
    "Un port M.2 peut être NVMe (PCIe), SATA ou les deux : la documentation de la carte fait foi.",
    "L'alimentation se choisit sur sa puissance (marge d'environ 30 %), son rendement 80 PLUS, sa connectique et son format.",
    "Une pile CMOS usée provoque une perte de l'heure, donc des erreurs de certificats et d'authentification.",
    "USB-C est une forme de connecteur, pas un débit.",
    "On relève la configuration par logiciel avant d'ouvrir : msinfo32 et Get-CimInstance sous Windows, lscpu, lsblk et dmidecode sous Linux ; wmic est déprécié.",
    "On intervient hors tension, protégé contre l'électricité statique, et on trace toute intervention ; le matériel en fin de vie suit la filière DEEE après effacement sécurisé des disques."
  ],
  glossaire: [
    { terme: "Carte mère", definition: "Circuit imprimé principal qui relie et alimente tous les composants de l'ordinateur." },
    { terme: "Facteur de forme", definition: "Format normalisé d'une carte mère ou d'une alimentation (ATX, micro-ATX, mini-ITX, SFX) qui fixe ses dimensions et ses fixations." },
    { terme: "Socket", definition: "Support du processeur sur la carte mère, propre à une famille de processeurs (par exemple LGA 1851, AM5)." },
    { terme: "Chipset", definition: "Circuit de la carte mère qui gère une partie des entrées/sorties : ports SATA, USB et voies PCIe secondaires." },
    { terme: "VRM", definition: "Voltage Regulator Module : étage de la carte mère qui convertit le 12 V en tension basse et stable pour le processeur." },
    { terme: "Bus", definition: "Ensemble de lignes de communication qui transportent adresses, données et signaux de contrôle entre les composants." },
    { terme: "PCIe", definition: "PCI Express : bus série point à point utilisé pour les cartes d'extension et les SSD NVMe ; sa bande passante dépend du nombre de voies (x1, x4, x16) et de la génération." },
    { terme: "M.2", definition: "Format de connecteur plat pour SSD et cartes Wi-Fi ; un SSD M.2 peut utiliser le protocole NVMe (sur PCIe) ou SATA." },
    { terme: "DIMM / SO-DIMM", definition: "Formats de barrettes mémoire : DIMM pour les postes fixes et serveurs, SO-DIMM (plus courte) pour les portables et mini-PC." },
    { terme: "Pile CMOS", definition: "Pile bouton (CR2032) qui maintient l'horloge temps réel de la carte mère lorsque la machine est hors tension." },
    { terme: "PSU", definition: "Power Supply Unit : bloc d'alimentation qui convertit le courant secteur en tensions continues 12 V, 5 V et 3,3 V." },
    { terme: "80 PLUS", definition: "Certification du rendement des alimentations (Bronze, Silver, Gold, Platinum, Titanium)." },
    { terme: "Thermal throttling", definition: "Réduction automatique de la fréquence d'un processeur trop chaud pour limiter sa température." },
    { terme: "ESD", definition: "ElectroStatic Discharge : décharge électrostatique capable de détruire ou d'endommager durablement un composant." },
    { terme: "iGPU", definition: "Puce graphique intégrée au processeur, suffisante pour la bureautique." },
    { terme: "DEEE", definition: "Déchets d'équipements électriques et électroniques : filière réglementée de collecte et de recyclage du matériel en fin de vie." }
  ],
  videos: [
    { type: "recherche", titre: "composants d'un ordinateur expliqués carte mère processeur RAM", detail: "Une présentation visuelle des composants, idéalement avec démontage d'une tour." },
    { type: "recherche", titre: "monter un PC étape par étape tutoriel français", detail: "Voir l'assemblage réel : socket, pâte thermique, mémoire, M.2, connecteurs d'alimentation et de façade." },
    { type: "chaine", titre: "Cookie connecté", detail: "Vulgarisation du matériel informatique en français : rechercher ses vidéos sur la carte mère, l'alimentation et le SSD." },
    { type: "recherche", titre: "choisir son alimentation PC 80 PLUS puissance explication", detail: "Comprendre le dimensionnement et la certification d'une alimentation." },
    { type: "recherche", titre: "Get-CimInstance inventaire matériel PowerShell", detail: "Démonstrations d'inventaire matériel en PowerShell, utiles avant le module m04." }
  ]
});

COURSE.registerChapter({
  id: "m05-c06",
  objectifs: [
    "Choisir une catégorie de câble à paires torsadées (5e, 6, 6A, 8) et un type de blindage adaptés à un usage et à un débit",
    "Sertir et vérifier un cordon RJ45 selon T568A ou T568B, et appliquer la règle des 100 mètres du câblage structuré",
    "Dimensionner l'alimentation électrique par PoE (802.3af, at, bt) d'un ensemble de téléphones, caméras et points d'accès",
    "Distinguer fibre multimode et monomode, connecteurs LC et SC, et choisir un module SFP ou SFP+ adapté",
    "Décrire les générations Wi-Fi 4 à 7, les bandes de 2,4, 5 et 6 GHz et établir un plan de canaux sans chevauchement",
    "Choisir un mode de sécurité Wi-Fi (WPA2 ou WPA3, Personnel ou Entreprise avec 802.1X) et expliquer l'itinérance et le rôle d'un contrôleur"
  ],
  prerequis: [
    "Chapitre m05-c04 : Ethernet, trame, duplex et autonégociation",
    "Chapitre m05-c01 : rôle du commutateur, du point d'accès et de la baie réseau ; débit et bande passante",
    "Chapitre m05-c02 : couche physique du modèle OSI"
  ],
  cours: `
<h2>Introduction : la couche que l'on touche du doigt</h2>
<p>Le chapitre m05-c02 rappelait qu'un diagnostic commence souvent par la couche 1. C'est aussi la couche la plus concrète du métier : tirer un câble, sertir un connecteur, brancher un module optique, fixer un point d'accès au plafond, compter les watts disponibles sur un commutateur. Les erreurs faites à ce niveau coûtent cher, parce qu'un câblage se pose pour quinze ou vingt ans : choisir une catégorie insuffisante ou un point d'accès mal placé condamne l'entreprise à des performances médiocres pendant longtemps.</p>
<p>Ce chapitre couvre les trois supports d'un réseau d'entreprise : le <strong>cuivre</strong> à paires torsadées, avec son alimentation électrique PoE, la <strong>fibre optique</strong> et ses modules, puis le <strong>Wi-Fi</strong>, ses bandes de fréquences, sa sécurité et son architecture. Les trames qui circulent sur ces supports ont été étudiées au chapitre m05-c04.</p>

<h2>1. Le câblage cuivre à paires torsadées</h2>
<h3>Pourquoi des paires torsadées ?</h3>
<p>Un câble réseau Ethernet contient <strong>huit conducteurs</strong> en cuivre, groupés en <strong>quatre paires</strong> torsadées. Dans chaque paire, le signal est transmis sous forme différentielle : un fil porte le signal, l'autre son inverse. Une perturbation extérieure touche les deux fils de la même façon et s'annule quand le récepteur fait la différence. La torsade, avec un pas différent pour chaque paire, limite en outre la <strong>diaphonie</strong> (<em>crosstalk</em>), c'est-à-dire le signal d'une paire qui déborde sur sa voisine. Plus le débit est élevé, plus les fréquences utilisées montent et plus ces perturbations deviennent critiques : c'est ce que mesurent les catégories.</p>

<h3>Les catégories</h3>
<table>
  <thead><tr><th>Catégorie (classe ISO)</th><th>Fréquence</th><th>Débits Ethernet sur 100 m</th><th>Usage actuel</th></tr></thead>
  <tbody>
    <tr><td>Cat 5e (classe D)</td><td>100 MHz</td><td>1 Gbit/s, et 2,5 Gbit/s (2.5GBASE-T)</td><td>Très répandue dans les installations existantes ; ne plus l'installer</td></tr>
    <tr><td>Cat 6 (classe E)</td><td>250 MHz</td><td>1 Gbit/s et 5 Gbit/s ; 10 Gbit/s limité à environ 55 m</td><td>Installations des années 2010</td></tr>
    <tr><td>Cat 6A (classe E<sub>A</sub>)</td><td>500 MHz</td><td>10 Gbit/s sur 100 m</td><td><strong>Référence pour toute installation neuve</strong></td></tr>
    <tr><td>Cat 7 et 7A (classes F et F<sub>A</sub>)</td><td>600 et 1 000 MHz</td><td>10 Gbit/s</td><td>Normes ISO seulement, connecteurs spécifiques ; peu d'intérêt en pratique</td></tr>
    <tr><td>Cat 8 (classes I et II)</td><td>2 000 MHz</td><td>25 et 40 Gbit/s, mais <strong>30 m maximum</strong></td><td>Liaisons courtes en centre de données, entre serveurs et commutateurs</td></tr>
  </tbody>
</table>
<p>Pourquoi la catégorie 6A s'impose-t-elle pour une installation neuve, alors que les postes se contentent de 1 Gbit/s ? Parce que les points d'accès Wi-Fi 6E et Wi-Fi 7 utilisent déjà des liens à 2,5, 5 ou 10 Gbit/s, et parce que la catégorie 6A supporte mieux l'échauffement des câbles regroupés en faisceaux qui transportent une forte puissance PoE. Une catégorie se juge sur l'ensemble de la chaîne : un câble de catégorie 6A raccordé sur des prises de catégorie 5e donne une installation de catégorie 5e.</p>

<h3>Les blindages</h3>
<p>La désignation d'un câble précise son blindage selon la notation <strong>X/YTP</strong> de la norme ISO/IEC 11801 : la lettre avant la barre décrit l'écran <strong>global</strong> autour des quatre paires, la lettre après la barre l'écran <strong>de chaque paire</strong>. U (<em>unshielded</em>) signifie aucun écran, F (<em>foiled</em>) un ruban d'aluminium, S (<em>screened</em>) une tresse métallique.</p>
<table>
  <thead><tr><th>Désignation</th><th>Écran global</th><th>Écran par paire</th><th>Remarques</th></tr></thead>
  <tbody>
    <tr><td>U/UTP</td><td>Aucun</td><td>Aucun</td><td>Le plus simple et le moins cher ; courant en Amérique du Nord</td></tr>
    <tr><td>F/UTP</td><td>Ruban</td><td>Aucun</td><td>Très répandu en France en catégories 5e et 6</td></tr>
    <tr><td>U/FTP</td><td>Aucun</td><td>Ruban sur chaque paire</td><td>Fréquent en catégorie 6A</td></tr>
    <tr><td>S/FTP</td><td>Tresse</td><td>Ruban sur chaque paire</td><td>La meilleure protection ; milieux perturbés, ateliers, catégories 6A et supérieures</td></tr>
  </tbody>
</table>
<p>Un blindage n'est efficace que s'il est <strong>continu et relié à la terre</strong> d'un bout à l'autre : prises et panneaux blindés, baie raccordée à la terre. Un câble blindé mal mis à la terre peut se comporter en antenne et dégrader la situation. En environnement industriel (moteurs, variateurs de fréquence), on privilégie le S/FTP, ou directement la fibre.</p>

<h3>Le connecteur RJ45 et les normes T568A et T568B</h3>
<p>Le connecteur des câbles réseau est appelé couramment <strong>RJ45</strong> (techniquement, un connecteur modulaire 8P8C). L'ordre des huit fils est fixé par deux normes de brochage, <strong>T568A</strong> et <strong>T568B</strong>, qui ne diffèrent que par l'inversion des paires orange et verte. Les broches se numérotent de 1 à 8 de gauche à droite, en tenant le connecteur contacts vers le haut, languette en dessous, câble vers soi.</p>
<table>
  <thead><tr><th>Broche</th><th>T568A</th><th>T568B</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>Blanc-vert</td><td>Blanc-orange</td></tr>
    <tr><td>2</td><td>Vert</td><td>Orange</td></tr>
    <tr><td>3</td><td>Blanc-orange</td><td>Blanc-vert</td></tr>
    <tr><td>4</td><td>Bleu</td><td>Bleu</td></tr>
    <tr><td>5</td><td>Blanc-bleu</td><td>Blanc-bleu</td></tr>
    <tr><td>6</td><td>Orange</td><td>Vert</td></tr>
    <tr><td>7</td><td>Blanc-marron</td><td>Blanc-marron</td></tr>
    <tr><td>8</td><td>Marron</td><td>Marron</td></tr>
  </tbody>
</table>
<p>Les deux normes sont équivalentes électriquement. La seule règle qui compte est la <strong>cohérence</strong> : un cordon droit utilise la même norme à ses deux extrémités, et toute l'installation d'un bâtiment suit la même convention. Un câble avec T568A d'un côté et T568B de l'autre est un câble <strong>croisé</strong> : il servait autrefois à relier directement deux équipements de même nature (deux postes, deux commutateurs). Il est devenu inutile grâce à l'<strong>Auto-MDI-X</strong>, la détection automatique du croisement, présente sur pratiquement tous les équipements actuels.</p>
<p>Notez que le 10 et le 100 Mbit/s n'utilisent que deux paires (broches 1-2 et 3-6), alors que le Gigabit et au-delà utilisent les <strong>quatre paires</strong> dans les deux sens à la fois. Un cordon dont une paire est coupée laisse donc le lien monter à 100 Mbit/s, sans erreur apparente : c'était le cas réel du câble écrasé du chapitre m05-c01.</p>
<div class="callout warn"><strong>Piège : la paire séparée</strong><p>Un sertissage qui reproduit le même ordre erroné aux deux extrémités (par exemple le blanc-orange et le blanc-vert inversés des deux côtés) donne un câble dont chaque fil relie bien la même broche des deux côtés. Un testeur de continuité simple le déclare correct. Pourtant, les deux fils d'une même paire torsadée ne transportent plus le même signal : la diaphonie explose, et le lien est instable ou plafonne à 100 Mbit/s. Seul un testeur capable de détecter les paires séparées (<em>split pairs</em>) ou un certificateur révèle ce défaut.</p></div>

<h3>La règle des 100 mètres et le câblage structuré</h3>
<p>Ethernet sur cuivre est limité à <strong>100 mètres</strong> de bout en bout. Les normes de câblage structuré (ISO/IEC 11801 en Europe, TIA-568 en Amérique du Nord) découpent cette distance en un <strong>lien permanent</strong> de 90 m maximum, le câble rigide posé dans les murs entre la prise et la baie, et 10 m de <strong>cordons</strong> au total, aux deux extrémités. Au-delà, le signal s'affaiblit et les erreurs se multiplient : il faut ajouter un commutateur intermédiaire ou passer à la fibre.</p>
<figure class="schema">
  <svg viewBox="0 0 680 250" role="img" aria-label="Chaîne de câblage structuré : poste, cordon, prise murale, câble horizontal, panneau de brassage, cordon de brassage, commutateur, avec les longueurs maximales">
    <text class="s-small" x="135" y="26" text-anchor="middle">bureau</text>
    <text class="s-small" x="510" y="26" text-anchor="middle">local technique : baie 19 pouces</text>
    <rect class="s-box" x="20" y="50" width="90" height="56" rx="5"/>
    <text class="s-text" x="65" y="83" text-anchor="middle">Poste</text>
    <path class="s-line" d="M110 78 H160"/>
    <text class="s-small" x="135" y="70" text-anchor="middle">cordon</text>
    <rect class="s-ok" x="160" y="50" width="90" height="56" rx="5"/>
    <text class="s-text" x="205" y="75" text-anchor="middle">Prise</text>
    <text class="s-text" x="205" y="93" text-anchor="middle">murale</text>
    <path class="s-line-accent" d="M250 78 H430"/>
    <text class="s-small" x="340" y="70" text-anchor="middle">câble horizontal rigide</text>
    <rect class="s-warm" x="430" y="50" width="100" height="56" rx="5"/>
    <text class="s-text" x="480" y="75" text-anchor="middle">Panneau de</text>
    <text class="s-text" x="480" y="93" text-anchor="middle">brassage</text>
    <path class="s-line" d="M530 78 H560"/>
    <rect class="s-accent" x="560" y="50" width="100" height="56" rx="5"/>
    <text class="s-text" x="610" y="83" text-anchor="middle">Commutateur</text>
    <path class="s-line" d="M205 124 V134 H480 V124"/>
    <text class="s-small" x="342" y="152" text-anchor="middle">lien permanent : 90 m maximum</text>
    <path class="s-line-accent" d="M65 172 V182 H610 V172"/>
    <text class="s-small" x="338" y="200" text-anchor="middle">canal : 100 m maximum, cordons compris (10 m de cordons au total)</text>
    <text class="s-small" x="340" y="232" text-anchor="middle">même numéro sur la prise et sur le panneau : B2-14 ↔ panneau 2, port 14</text>
  </svg>
  <figcaption>La chaîne du câblage structuré. Le câble horizontal, rigide (monobrin), ne bouge plus une fois posé ; les cordons, souples (multibrins), absorbent les déplacements et les changements de brassage.</figcaption>
</figure>
<p>Dans le <strong>local technique</strong>, les câbles horizontaux aboutissent sur un <strong>panneau de brassage</strong> (<em>patch panel</em>) fixé dans une <strong>baie</strong> au format 19 pouces. La hauteur des équipements se compte en <strong>unités</strong> (U), de 44,45 mm chacune : un commutateur ou un panneau de 24 ports occupe 1 U, une baie courante en compte 42. Des <strong>cordons de brassage</strong> relient chaque port du panneau au port voulu du commutateur ; changer un utilisateur de bureau revient à déplacer un cordon, sans toucher au câblage. Les locaux techniques d'étage sont reliés entre eux et au local principal par des <strong>rocades</strong>, aujourd'hui en fibre optique.</p>
<p>Un local technique bien tenu repose sur quelques règles simples : chaque prise et chaque port de panneau portent la même <strong>étiquette</strong>, reportée dans un plan de brassage tenu à jour ; des guide-câbles horizontaux évitent les cordons qui pendent devant les équipements ; les cordons ont la bonne longueur ; une convention de couleurs (par exemple bleu pour les postes, jaune pour la téléphonie, rouge pour les liens critiques) est documentée ; la baie est ventilée, alimentée par un onduleur et fermée à clé.</p>

<h3>Tester un câblage</h3>
<ul>
  <li>Le <strong>testeur de continuité</strong> (quelques dizaines d'euros) vérifie le schéma de câblage (<em>wiremap</em>) : fil coupé, court-circuit, paires inversées. Il ne mesure ni la longueur ni la qualité du signal.</li>
  <li>Le <strong>qualificateur</strong> vérifie qu'un lien supporte réellement un débit donné (1 ou 10 Gbit/s), en général en mesurant le taux d'erreurs.</li>
  <li>Le <strong>certificateur</strong> mesure toutes les grandeurs exigées par la norme (atténuation, diaphonie, pertes par réflexion, longueur) et délivre un rapport « réussi » ou « échec » pour chaque lien, par rapport à une catégorie. Ces rapports sont exigés à la réception d'une installation neuve et conditionnent la garantie du fabricant de câble, souvent de 20 à 25 ans.</li>
  <li>Beaucoup de commutateurs administrables intègrent un <strong>réflectomètre</strong> (TDR) qui estime la longueur du câble et la distance d'un défaut ; sur de nombreux commutateurs Cisco Catalyst, il se lance avec <code>test cable-diagnostics tdr interface</code> suivi du nom du port.</li>
</ul>

<div class="callout cas"><strong>Cas réel</strong><p>Transports Durand aménage un bureau de quai au fond de l'entrepôt du siège. L'électricien tire un câble depuis la baie la plus proche et pose une prise. Le poste installé synchronise à 100 Mbit/s au lieu de 1 Gbit/s, et le compteur d'erreurs CRC du port de <code>SW-SIE-03</code> grimpe régulièrement. Le réflectomètre intégré au commutateur estime la longueur du câble à environ 120 m, ce qu'un certificateur confirme : le lien dépasse largement les 90 m autorisés. Plutôt que de multiplier les cordons ou de forcer la vitesse, l'entreprise installe un petit commutateur dans une armoire au plus près du quai, raccordé à la baie principale par une fibre multimode avec deux modules SFP. Le poste synchronise à 1 Gbit/s, sans erreur.</p></div>

<h2>2. L'alimentation par le câble : PoE</h2>
<p>Le <strong>PoE</strong> (<em>Power over Ethernet</em>) transporte l'alimentation électrique dans le câble réseau, en même temps que les données. Un téléphone IP, un point d'accès ou une caméra n'a plus besoin de prise électrique : un seul câble suffit, et l'onduleur de la baie protège aussi ces équipements des coupures. L'équipement qui fournit l'énergie (commutateur ou injecteur) est le <strong>PSE</strong> (<em>Power Sourcing Equipment</em>), celui qui la reçoit le <strong>PD</strong> (<em>Powered Device</em>). Avant d'envoyer du courant, le PSE détecte une signature électrique et classe le PD : un ordinateur portable branché sur un port PoE ne risque donc rien.</p>
<table>
  <thead><tr><th>Norme IEEE</th><th>Nom courant</th><th>Puissance fournie par le PSE</th><th>Puissance garantie au PD</th><th>Paires utilisées</th></tr></thead>
  <tbody>
    <tr><td>802.3af (2003), type 1</td><td>PoE</td><td>15,4 W</td><td>12,95 W</td><td>2</td></tr>
    <tr><td>802.3at (2009), type 2</td><td>PoE+</td><td>30 W</td><td>25,5 W</td><td>2</td></tr>
    <tr><td>802.3bt (2018), type 3</td><td>PoE++, 4PPoE</td><td>60 W</td><td>51 W</td><td>4</td></tr>
    <tr><td>802.3bt (2018), type 4</td><td>PoE++, 4PPoE</td><td>90 W</td><td>71,3 W</td><td>4</td></tr>
  </tbody>
</table>
<p>La différence entre la puissance fournie et la puissance garantie correspond aux pertes dans le câble sur 100 m. Ordres de grandeur : un téléphone IP consomme de 3 à 10 W, une caméra fixe de 5 à 13 W, une caméra motorisée avec chauffage jusqu'à plusieurs dizaines de watts, un point d'accès Wi-Fi 6 de 15 à 25 W, un point d'accès Wi-Fi 7 haut de gamme souvent plus de 25 W, ce qui impose du 802.3bt pour qu'il fonctionne avec toutes ses radios.</p>
<p>Un commutateur PoE dispose d'un <strong>budget PoE</strong> global, inférieur à la somme de ses ports : un modèle de 24 ports peut, par exemple, ne fournir que 370 W au total. Ajouter des équipements sans refaire le calcul conduit à des ports qui refusent d'alimenter un appareil, ou à des équipements qui redémarrent quand la consommation globale atteint la limite.</p>
<pre><code class="lang-cisco">SW-SIE-03# show power inline</code></pre>
<pre class="terminal">Module   Available     Used     Remaining
          (Watts)     (Watts)    (Watts)
------   ---------   --------   ---------
1           370.0      351.6        18.4
Interface Admin  Oper       Power   Device              Class Max
                            (Watts)
--------- ------ ---------- ------- ------------------- ----- ----
Gi1/0/1   auto   on         6.2     IP Phone 8845       2     30.0
Gi1/0/2   auto   on         6.1     IP Phone 8845       2     30.0
[...]
Gi1/0/23  auto   on         25.4    Ieee PD             4     30.0
Gi1/0/24  auto   off        0.0     n/a                 n/a   30.0</pre>
<div class="callout warn"><strong>Piège : le PoE passif</strong><p>Certains équipements bon marché utilisent un « PoE passif » (souvent 24 V) qui envoie du courant en permanence, sans détection ni négociation. Ce n'est pas une norme IEEE : branché sur un équipement non prévu pour, il peut l'endommager. Vérifiez toujours la mention 802.3af, at ou bt sur les fiches techniques.</p></div>

<div class="callout cas"><strong>Cas réel</strong><p>Pour sécuriser le parking des camions, Transports Durand fait ajouter huit caméras motorisées sur <code>SW-SIE-03</code>, qui alimente déjà les téléphones IP du premier étage et deux points d'accès. Dans les jours qui suivent, plusieurs téléphones redémarrent sans raison apparente, surtout le matin quand les caméras activent leur chauffage. La commande <code>show power inline</code> montre qu'il ne reste que quelques watts sur un budget de 370 W : chaque pic de consommation des caméras pousse le commutateur à couper les ports de plus faible priorité. Les caméras sont déplacées sur un commutateur PoE dédié, et la procédure d'ajout d'un équipement inclut désormais une vérification du budget PoE.</p></div>

<h2>3. La fibre optique</h2>
<h3>Principe et avantages</h3>
<p>Une fibre optique transporte de la <strong>lumière</strong> dans un cœur de verre très pur, entouré d'une gaine optique d'indice de réfraction plus faible : la lumière y reste piégée par réflexion totale et parcourt de grandes distances avec très peu de pertes. Une liaison utilise en général <strong>deux fibres</strong>, une par sens de transmission ; la fibre d'émission (Tx) d'un côté doit arriver sur la réception (Rx) de l'autre.</p>
<p>Ses avantages sur le cuivre sont décisifs pour certains usages : des <strong>distances</strong> de plusieurs centaines de mètres à plusieurs dizaines de kilomètres, une totale <strong>insensibilité aux perturbations électromagnétiques</strong>, et l'absence de liaison électrique entre deux bâtiments, qui évite les différences de potentiel de terre et les dégâts dus à la foudre. C'est donc le support naturel des rocades entre locaux techniques, des liaisons entre bâtiments et des liens à très haut débit.</p>

<h3>Multimode et monomode</h3>
<table>
  <thead><tr><th>Critère</th><th>Multimode</th><th>Monomode</th></tr></thead>
  <tbody>
    <tr><td>Diamètre du cœur</td><td>50 µm (62,5 µm pour l'ancien OM1)</td><td>Environ 9 µm</td></tr>
    <tr><td>Source lumineuse</td><td>Laser VCSEL, 850 nm</td><td>Laser, 1 310 ou 1 550 nm</td></tr>
    <tr><td>Classes</td><td>OM1 à OM5</td><td>OS1, OS2</td></tr>
    <tr><td>Distance à 10 Gbit/s</td><td>300 m en OM3, 400 m en OM4 (10GBASE-SR)</td><td>10 km (10GBASE-LR), 40 km et plus avec des modules adaptés</td></tr>
    <tr><td>Couleur de gaine usuelle</td><td>Turquoise (OM3, OM4), violet (OM4), vert anis (OM5), orange (OM1, OM2)</td><td>Jaune</td></tr>
    <tr><td>Usage</td><td>Intérieur d'un bâtiment, centre de données</td><td>Entre bâtiments, sites étendus, opérateurs</td></tr>
  </tbody>
</table>
<p>Dans une fibre multimode, la lumière suit plusieurs chemins (modes) de longueurs différentes, ce qui étale les impulsions et limite la distance ; la fibre monomode, au cœur beaucoup plus fin, ne laisse passer qu'un seul mode. Les modules et les fibres multimodes ont longtemps été moins chers ; l'écart s'est réduit, et beaucoup d'installations neuves choisissent le monomode partout pour ne pas limiter les évolutions futures. Une règle ne souffre aucune exception : <strong>on ne mélange pas</strong> fibre multimode et module monomode, ni l'inverse.</p>

<h3>Connecteurs</h3>
<ul>
  <li><strong>LC</strong> (<em>Lucent Connector</em>) : petit connecteur à loquet, généralement par paire (duplex). C'est le connecteur des modules SFP et le standard actuel en baie.</li>
  <li><strong>SC</strong> (<em>Subscriber Connector</em>) : connecteur carré à pousser-tirer, plus gros, répandu dans les anciennes installations et chez les opérateurs ; la prise optique d'un abonnement FTTH utilise un SC.</li>
  <li><strong>ST</strong> : connecteur rond à baïonnette des installations anciennes.</li>
  <li><strong>MPO/MTP</strong> : connecteur multifibre (12 ou 24 fibres) des liens à 40, 100 Gbit/s et plus.</li>
</ul>
<p>Le polissage de l'extrémité compte aussi : <strong>UPC</strong>, à face droite, reconnaissable à son corps bleu (ou beige en multimode), et <strong>APC</strong>, à face inclinée de 8°, de couleur verte, utilisé notamment par les opérateurs FTTH. Raccorder un connecteur APC sur un UPC provoque de fortes pertes et peut abîmer les faces.</p>
<div class="callout warn"><strong>Sécurité et propreté</strong><p>La lumière des modules optiques est infrarouge, donc <strong>invisible</strong>, et peut léser la rétine : ne regardez jamais dans une fibre ou un module, même si « rien ne s'allume ». La première cause de panne d'une liaison optique est la <strong>poussière</strong> : remettez toujours les capuchons, et nettoyez les connecteurs avec un outil dédié (stylo ou cassette de nettoyage) avant chaque branchement.</p></div>

<h3>Les modules SFP</h3>
<p>Les commutateurs reçoivent leurs interfaces optiques sous forme de <strong>modules enfichables</strong> (<em>transceivers</em>) : le commutateur fournit une cage, le module choisi détermine le débit, le type de fibre et la distance.</p>
<table>
  <thead><tr><th>Format</th><th>Débit</th><th>Exemples de modules</th></tr></thead>
  <tbody>
    <tr><td>SFP</td><td>1 Gbit/s</td><td>1000BASE-SX (multimode), 1000BASE-LX (monomode), 1000BASE-T (cuivre RJ45)</td></tr>
    <tr><td>SFP+</td><td>10 Gbit/s</td><td>10GBASE-SR (multimode), 10GBASE-LR (monomode)</td></tr>
    <tr><td>SFP28</td><td>25 Gbit/s</td><td>25GBASE-SR, liaisons serveurs</td></tr>
    <tr><td>QSFP+, QSFP28</td><td>40 et 100 Gbit/s</td><td>Cœurs de réseau, centres de données</td></tr>
  </tbody>
</table>
<p>Les deux extrémités d'une liaison doivent utiliser des modules <strong>compatibles</strong> : même norme (SR avec SR, LR avec LR), même longueur d'onde, fibre adaptée. Les modules <strong>BiDi</strong> font passer les deux sens sur une seule fibre, avec deux longueurs d'onde différentes : ils s'installent alors par paires complémentaires. Pour quelques mètres dans une même baie, on utilise souvent des câbles <strong>DAC</strong> (<em>Direct Attach Copper</em>), un câble en cuivre muni d'un module à chaque bout, moins cher que deux modules optiques. Certains constructeurs n'acceptent que leurs propres modules ou des modules « codés » pour eux : vérifiez la compatibilité avant de commander. Enfin, les modules récents mesurent eux-mêmes leur puissance optique émise et reçue (DOM, <em>Digital Optical Monitoring</em>), consultable avec <code>show interfaces transceiver</code> sur un commutateur Cisco : une puissance reçue trop faible, exprimée en dBm, signale un connecteur sale, une fibre trop longue ou abîmée.</p>
<p>Pour tester une fibre, on utilise un <strong>stylo laser</strong> de lumière rouge visible pour repérer une fibre ou une cassure, un <strong>photomètre</strong> associé à une source pour mesurer la perte totale en décibels, et un <strong>réflectomètre optique</strong> (OTDR) pour localiser précisément un défaut sur une longue liaison.</p>

<h2>4. Le Wi-Fi</h2>
<h3>Les normes et générations</h3>
<p>Le Wi-Fi repose sur la famille de normes <strong>IEEE 802.11</strong>. Depuis 2018, la Wi-Fi Alliance, qui certifie l'interopérabilité des produits, désigne les générations par un simple numéro.</p>
<table>
  <thead><tr><th>Génération</th><th>Norme IEEE</th><th>Année</th><th>Bandes</th><th>Débit théorique maximal</th><th>Apports principaux</th></tr></thead>
  <tbody>
    <tr><td>(anciennes)</td><td>802.11b, a, g</td><td>1999 à 2003</td><td>2,4 ou 5 GHz</td><td>11 à 54 Mbit/s</td><td>Obsolètes ; leur présence ralentit tout le réseau</td></tr>
    <tr><td>Wi-Fi 4</td><td>802.11n</td><td>2009</td><td>2,4 et 5 GHz</td><td>600 Mbit/s</td><td>MIMO (plusieurs antennes et flux), canaux de 40 MHz</td></tr>
    <tr><td>Wi-Fi 5</td><td>802.11ac</td><td>2013</td><td>5 GHz</td><td>environ 3,5 à 6,9 Gbit/s</td><td>Canaux de 80 et 160 MHz, MU-MIMO descendant</td></tr>
    <tr><td>Wi-Fi 6</td><td>802.11ax</td><td>2019</td><td>2,4 et 5 GHz</td><td>9,6 Gbit/s</td><td>OFDMA : efficacité avec de nombreux clients</td></tr>
    <tr><td>Wi-Fi 6E</td><td>802.11ax</td><td>2020</td><td>2,4, 5 et 6 GHz</td><td>9,6 Gbit/s</td><td>Ouverture de la bande des 6 GHz</td></tr>
    <tr><td>Wi-Fi 7</td><td>802.11be</td><td>2024</td><td>2,4, 5 et 6 GHz</td><td>environ 46 Gbit/s</td><td>Canaux de 320 MHz, MLO (plusieurs bandes simultanées)</td></tr>
  </tbody>
</table>
<p>Ces débits sont des maximums théoriques, cumulés sur toutes les antennes et obtenus dans des conditions de laboratoire. Le Wi-Fi est un <strong>support partagé</strong> en semi-duplex : tous les clients d'un point d'accès se partagent le temps d'antenne, et le débit réel d'un poste se situe souvent entre le quart et la moitié du débit de connexion affiché. La génération suivante, Wi-Fi 8 (802.11bn), est en cours de normalisation et vise davantage la fiabilité que le débit ; les premiers produits ne sont pas attendus avant la fin de la décennie.</p>

<h3>Bandes de fréquences et canaux</h3>
<p><strong>La bande des 2,4 GHz</strong> porte loin et traverse bien les murs, mais elle est étroite et encombrée : en Europe, elle compte 13 canaux espacés de 5 MHz, alors qu'un canal Wi-Fi occupe 20 MHz. Seuls <strong>trois canaux ne se chevauchent pas : 1, 6 et 11</strong>. Elle est en outre partagée avec le Bluetooth, les fours à micro-ondes et de nombreux objets connectés.</p>
<figure class="schema">
  <svg viewBox="0 0 680 240" role="img" aria-label="Canaux Wi-Fi de la bande des 2,4 GHz : les canaux 1, 6 et 11 ne se chevauchent pas, le canal 3 chevauche les canaux 1 et 6">
    <text class="s-small" x="340" y="22" text-anchor="middle">2,4 GHz en Europe : 13 canaux espacés de 5 MHz, chaque canal Wi-Fi occupe 20 MHz</text>
    <path class="s-line-accent" d="M30 180 A80 110 0 0 1 190 180"/>
    <path class="s-line-accent" d="M230 180 A80 110 0 0 1 390 180"/>
    <path class="s-line-accent" d="M430 180 A80 110 0 0 1 590 180"/>
    <path class="s-line" stroke-dasharray="5 4" d="M110 180 A80 90 0 0 1 270 180"/>
    <text class="s-title" x="110" y="140" text-anchor="middle">canal 1</text>
    <text class="s-title" x="310" y="140" text-anchor="middle">canal 6</text>
    <text class="s-title" x="510" y="140" text-anchor="middle">canal 11</text>
    <text class="s-small" x="190" y="54" text-anchor="middle">canal 3 : chevauche 1 et 6</text>
    <path class="s-line" d="M20 180 H660"/>
    <text class="s-small" x="110" y="198" text-anchor="middle">1</text>
    <text class="s-small" x="150" y="198" text-anchor="middle">2</text>
    <text class="s-small" x="190" y="198" text-anchor="middle">3</text>
    <text class="s-small" x="230" y="198" text-anchor="middle">4</text>
    <text class="s-small" x="270" y="198" text-anchor="middle">5</text>
    <text class="s-small" x="310" y="198" text-anchor="middle">6</text>
    <text class="s-small" x="350" y="198" text-anchor="middle">7</text>
    <text class="s-small" x="390" y="198" text-anchor="middle">8</text>
    <text class="s-small" x="430" y="198" text-anchor="middle">9</text>
    <text class="s-small" x="470" y="198" text-anchor="middle">10</text>
    <text class="s-small" x="510" y="198" text-anchor="middle">11</text>
    <text class="s-small" x="550" y="198" text-anchor="middle">12</text>
    <text class="s-small" x="590" y="198" text-anchor="middle">13</text>
    <text class="s-small" x="110" y="222" text-anchor="middle">2 412 MHz</text>
    <text class="s-small" x="590" y="222" text-anchor="middle">2 472 MHz</text>
    <text class="s-small" x="350" y="222" text-anchor="middle">numéro de canal</text>
  </svg>
  <figcaption>Un point d'accès réglé sur le canal 3 brouille à la fois les points d'accès voisins réglés sur 1 et sur 6. Un plan de canaux en 2,4 GHz n'utilise que 1, 6 et 11.</figcaption>
</figure>
<p><strong>La bande des 5 GHz</strong> offre beaucoup plus de place : en Europe, les canaux 36 à 64 et 100 à 140, soit 19 canaux de 20 MHz, que l'on peut regrouper en canaux de 40 ou 80 MHz. Sa portée est plus courte et elle traverse moins bien les obstacles. Les canaux 52 à 140 sont soumis au <strong>DFS</strong> (<em>Dynamic Frequency Selection</em>) : le point d'accès doit écouter la présence de radars (météorologiques, militaires) et changer de canal s'il en détecte un, ce qui provoque une brève coupure pour ses clients.</p>
<p><strong>La bande des 6 GHz</strong>, ouverte par le Wi-Fi 6E, est la plus dégagée, car seuls les équipements récents peuvent l'utiliser. En Europe, seule la partie basse de la bande (5 945 à 6 425 MHz, soit 480 MHz et 24 canaux de 20 MHz) est ouverte au Wi-Fi à ce jour, à faible puissance et principalement à l'intérieur des bâtiments. La sécurité y est imposée : <strong>WPA3 est obligatoire en 6 GHz</strong>, l'ancien WPA2 n'y est pas admis.</p>
<p>Plus un canal est large, plus le débit est élevé, mais moins on dispose de canaux distincts pour des points d'accès voisins. En entreprise, avec beaucoup de points d'accès proches, on se limite en général à 20 MHz en 2,4 GHz et à 20 ou 40 MHz en 5 GHz ; les canaux de 80 MHz et plus se réservent au 6 GHz ou aux zones peu denses.</p>

<h3>Couverture et interférences</h3>
<p>La puissance reçue s'exprime en <strong>dBm</strong>, sur une échelle logarithmique négative : −40 dBm est un signal excellent, −67 dBm le minimum visé en entreprise pour la voix et les applications sensibles, −80 dBm un signal à peine exploitable. Le <strong>rapport signal sur bruit</strong> compte autant que le signal : on vise au moins 25 dB. Les obstacles atténuent fortement le signal : béton armé, cloisons métalliques, rayonnages chargés, réservoirs d'eau, vitrages traités.</p>
<p>Deux types d'interférences dégradent un réseau Wi-Fi. Les <strong>interférences de même canal</strong> : deux points d'accès qui s'entendent sur le même canal doivent se partager le temps d'antenne, comme s'ils ne formaient qu'une cellule. Les <strong>interférences de canaux adjacents</strong>, pires, proviennent de canaux qui se chevauchent partiellement (comme le canal 3 du schéma) et se traduisent par des erreurs et des retransmissions. Augmenter la puissance des points d'accès n'arrange rien : leurs cellules empiètent davantage les unes sur les autres. Un réseau d'entreprise se conçoit donc à partir d'une <strong>étude de couverture</strong> (<em>site survey</em>), prédictive sur plan puis vérifiée sur place, qui fixe l'emplacement, le canal et la puissance de chaque point d'accès.</p>

<div class="callout cas"><strong>Cas réel</strong><p>Dans l'entrepôt de l'agence de Grenoble, les préparateurs se plaignent de déconnexions de leurs terminaux de lecture de codes-barres au fond des allées. Un relevé avec un logiciel d'analyse Wi-Fi révèle que les quatre points d'accès, installés sans étude, émettent tous sur le canal 6 en 2,4 GHz, à pleine puissance, et que les rayonnages métalliques chargés atténuent fortement le signal en fond d'allée. Les terminaux entendent plusieurs points d'accès à la fois, se partagent un même canal saturé et s'accrochent à un point d'accès lointain. L'intégrateur réalise une étude de couverture, répartit les points d'accès sur les canaux 1, 6 et 11, réduit leur puissance, en ajoute un en fond d'entrepôt et active la bande des 5 GHz pour les terminaux compatibles. Les déconnexions disparaissent.</p></div>

<h3>SSID, BSSID et réseaux multiples</h3>
<p>Le <strong>SSID</strong> (<em>Service Set Identifier</em>) est le nom du réseau Wi-Fi, diffusé dans des trames balises (<em>beacons</em>) plusieurs fois par seconde. Chaque radio de chaque point d'accès a son propre identifiant, le <strong>BSSID</strong>, qui est une adresse MAC. Un même SSID diffusé par plusieurs points d'accès forme un seul réseau étendu dans lequel les clients se déplacent. Un point d'accès d'entreprise diffuse en général plusieurs SSID, chacun associé à un VLAN différent (voir m07-c03). Chez Transports Durand, le SSID des salariés débouche dans le VLAN 20 et le SSID invités dans le VLAN 40 <code>WIFI-INVITES</code>, isolé du réseau interne.</p>
<p>Deux idées reçues sont à combattre. <strong>Masquer le SSID</strong> n'apporte aucune sécurité : le nom réapparaît en clair dans les trames échangées par les clients et se lit avec n'importe quel outil d'analyse. Et <strong>multiplier les SSID</strong> dégrade les performances : chaque SSID émet ses propres balises, qui consomment du temps d'antenne. Au-delà de trois ou quatre SSID par radio, l'effet devient sensible.</p>

<h3>La sécurité du Wi-Fi</h3>
<table>
  <thead><tr><th>Protocole</th><th>Année</th><th>Statut</th></tr></thead>
  <tbody>
    <tr><td>WEP</td><td>1999</td><td>Cassé en quelques minutes ; interdit</td></tr>
    <tr><td>WPA (TKIP)</td><td>2003</td><td>Obsolète ; à désactiver</td></tr>
    <tr><td>WPA2 (AES-CCMP)</td><td>2004</td><td>Encore très répandu ; acceptable avec un secret robuste ou en mode Entreprise</td></tr>
    <tr><td>WPA3</td><td>2018</td><td>Recommandé ; obligatoire en 6 GHz</td></tr>
  </tbody>
</table>
<p>Chaque protocole existe en deux modes :</p>
<ul>
  <li><strong>Personnel</strong> (WPA2-PSK, WPA3-SAE) : tous les utilisateurs partagent la même clé, la « phrase de passe ». Simple, mais la clé circule, se retrouve sur des post-it et doit être changée sur tous les appareils au départ d'un salarié. En WPA2, une capture de la connexion d'un client permet de tenter hors ligne de deviner une phrase de passe faible. <strong>WPA3-SAE</strong> supprime cette possibilité et impose la protection des trames de gestion (PMF), qui empêche notamment de déconnecter un client à distance par de fausses trames. Le mode <strong>transition</strong> WPA2/WPA3 permet de faire cohabiter les anciens appareils, au prix d'une sécurité limitée à celle de WPA2 pour eux.</li>
  <li><strong>Entreprise</strong> (WPA2-Entreprise, WPA3-Entreprise) : chaque utilisateur ou chaque appareil s'authentifie avec ses propres identifiants ou son propre certificat, vérifiés par un serveur central selon la norme <strong>802.1X</strong>. Chaque connexion reçoit ses propres clés de chiffrement, et le départ d'un salarié se traite en désactivant son compte.</li>
</ul>
<p>Pour les invités, on utilise un SSID distinct, isolé dans son VLAN, souvent avec un portail captif. La technologie <strong>OWE</strong> (<em>Opportunistic Wireless Encryption</em>, certifiée « Wi-Fi Enhanced Open ») chiffre le trafic d'un réseau ouvert sans demander de mot de passe. Enfin, désactivez le <strong>WPS</strong> (appairage par bouton ou code PIN), dont la variante à code PIN est vulnérable.</p>

<h3>802.1X, en introduction</h3>
<p>La norme IEEE <strong>802.1X</strong> contrôle l'accès à un réseau, filaire ou sans fil, avant même que l'appareil ne reçoive une adresse IP. Elle fait intervenir trois acteurs :</p>
<pre class="schema">
  Demandeur (supplicant)     Authentificateur            Serveur d'authentification
  poste, smartphone          point d'accès ou            serveur RADIUS
  (client 802.1X intégré     commutateur                 (NPS sous Windows Server,
   au système)                                            FreeRADIUS sous Linux)
        |                          |                                |
        |-- identité, preuves ----&gt;|-- relayées en RADIUS ---------&gt;|
        |                          |                                |-- vérifie dans l'annuaire
        |                          |&lt;-- accepté (+ VLAN éventuel) --|    (Active Directory)
        |&lt;== accès ouvert, clés ===|                                |
</pre>
<p>Le dialogue entre le demandeur et le serveur utilise le protocole <strong>EAP</strong>, transporté en trames EAPOL (EtherType <code>0x888E</code>, voir m05-c04) jusqu'à l'authentificateur, puis en RADIUS jusqu'au serveur. Les deux méthodes EAP les plus courantes en entreprise sont <strong>EAP-TLS</strong>, où le poste et le serveur s'authentifient par certificat, la méthode la plus sûre, et <strong>PEAP-MSCHAPv2</strong>, où l'utilisateur fournit son identifiant et son mot de passe dans un tunnel chiffré, plus simple à déployer mais plus fragile ; les versions récentes de Windows 11, avec Credential Guard activé, en limitent d'ailleurs l'usage, ce qui pousse vers EAP-TLS. Le serveur RADIUS peut aussi indiquer dans quel VLAN placer l'appareil. Les certificats sont étudiés au chapitre m13-c04.</p>

<h3>Itinérance et contrôleurs</h3>
<p>L'<strong>itinérance</strong> (<em>roaming</em>) est le passage d'un client d'un point d'accès à un autre, sans perte de connexion, quand l'utilisateur se déplace. C'est <strong>le client qui décide</strong> de changer de point d'accès, en fonction de la qualité du signal qu'il perçoit. Pour que l'itinérance se passe bien, les cellules voisines doivent se recouvrir d'environ 15 à 20 %, et les points d'accès doivent diffuser le même SSID avec la même sécurité. Trois amendements aident le client : <strong>802.11k</strong> lui fournit la liste des points d'accès voisins, <strong>802.11v</strong> permet au réseau de lui suggérer de changer de point d'accès, et <strong>802.11r</strong> (<em>Fast BSS Transition</em>) accélère la renégociation des clés, ce qui est indispensable à la téléphonie Wi-Fi avec 802.1X. Le défaut classique est le <strong>client collant</strong> (<em>sticky client</em>), qui reste accroché à un point d'accès lointain avec un signal médiocre alors qu'un autre, tout proche, ferait beaucoup mieux.</p>
<p>Gérer individuellement des dizaines de points d'accès (dits <strong>autonomes</strong>) devient vite ingérable. En entreprise, on utilise une gestion centralisée :</p>
<ul>
  <li>un <strong>contrôleur Wi-Fi</strong> (WLC, <em>Wireless LAN Controller</em>), boîtier physique ou machine virtuelle, qui configure et pilote des points d'accès dits légers ; chez Cisco, ces derniers communiquent avec le contrôleur par des tunnels CAPWAP ;</li>
  <li>ou une <strong>gestion en nuage</strong>, où les points d'accès sont administrés depuis une console en ligne de l'éditeur.</li>
</ul>
<p>Dans les deux cas, le contrôleur apporte la configuration unique des SSID et de la sécurité, la gestion automatique des canaux et des puissances (RRM, <em>Radio Resource Management</em>), l'assistance à l'itinérance, la détection des points d'accès pirates (<em>rogue AP</em>) branchés sans autorisation, le portail captif pour les invités et la mise à jour groupée des micrologiciels.</p>

<h3>Observer sa connexion Wi-Fi</h3>
<pre><code class="lang-powershell"># Windows : état de la connexion Wi-Fi (SSID, BSSID, canal, bande, signal, sécurité)
netsh wlan show interfaces

# Windows : réseaux visibles, avec chaque point d'accès et son canal
netsh wlan show networks mode=bssid</code></pre>
<pre class="terminal">    Nom                    : Wi-Fi
    Description            : Intel(R) Wi-Fi 6E AX211 160MHz
    [...]
    État                   : connecté
    SSID                   : DURAND
    [...]
    Type de radio          : 802.11ax
    [...]
    Bande                  : 5 GHz
    Canal                  : 44
    Réception (Mbits/s)    : 1201
    Transmission (Mbits/s) : 1201
    Signal                 : 86%</pre>
<p>La première commande affiche aussi le BSSID du point d'accès auquel le poste est associé, son mode d'authentification et son chiffrement : en relevant le BSSID et le signal à plusieurs endroits, vous vérifiez si un poste change bien de point d'accès en se déplaçant. Sous Linux, <code>nmcli device wifi list</code> donne une vue équivalente des réseaux visibles, avec leur canal et leur signal.</p>

<div class="callout tip"><strong>Astuce de pro</strong><p>Avant de conclure à une panne Wi-Fi, branchez le même poste en filaire. Si le problème persiste, il ne vient pas du Wi-Fi. S'il disparaît, notez l'endroit, l'heure, le BSSID, le canal et le signal relevés avec <code>netsh wlan show interfaces</code> : ces informations permettent à l'équipe réseau de savoir immédiatement s'il s'agit d'un trou de couverture, d'une interférence ou d'un point d'accès défaillant.</p></div>

<h2>Conclusion</h2>
<p>Le câblage cuivre à paires torsadées se choisit par catégorie (6A pour toute installation neuve, 8 pour les liaisons courtes de centre de données) et par blindage (U/UTP, F/UTP, U/FTP, S/FTP), se sertit selon T568A ou T568B en restant cohérent, et respecte la règle des 100 m : 90 m de lien permanent et 10 m de cordons, du poste au commutateur en passant par la prise murale et le panneau de brassage. Le PoE alimente téléphones, caméras et points d'accès, de 15,4 W (802.3af) à 90 W (802.3bt), dans la limite du budget du commutateur. La fibre, multimode ou monomode, se raccorde par des connecteurs LC ou SC et des modules SFP compatibles. Le Wi-Fi, du Wi-Fi 4 au Wi-Fi 7, exploite les bandes de 2,4, 5 et 6 GHz ; il exige un plan de canaux sans chevauchement, une sécurité WPA3 ou WPA2 robuste, de préférence en mode Entreprise avec 802.1X, et une gestion centralisée par contrôleur pour l'itinérance et la supervision. Ce chapitre clôt le module m05 : le module m06 aborde l'adressage IP et le découpage en sous-réseaux.</p>
`,
  resume: [
    "Les paires torsadées limitent la diaphonie ; catégories : 5e (1 et 2,5 Gbit/s), 6 (10 Gbit/s limité à environ 55 m), 6A (10 Gbit/s sur 100 m, référence des installations neuves), 8 (25 et 40 Gbit/s sur 30 m).",
    "Blindage X/YTP : la lettre avant la barre désigne l'écran global, celle après l'écran par paire (U/UTP, F/UTP, U/FTP, S/FTP) ; un blindage n'est efficace que relié à la terre.",
    "T568A et T568B ne diffèrent que par l'inversion des paires orange et verte ; seule compte la cohérence ; l'Auto-MDI-X rend les câbles croisés inutiles.",
    "Le canal cuivre est limité à 100 m : 90 m de lien permanent et 10 m de cordons ; le Gigabit utilise les quatre paires, une paire coupée fait tomber le lien à 100 Mbit/s.",
    "PoE : 802.3af 15,4 W fournis et 12,95 W garantis ; 802.3at 30 et 25,5 W ; 802.3bt type 3 60 et 51 W, type 4 90 et 71,3 W ; le budget PoE global du commutateur doit être calculé.",
    "Fibre multimode (cœur de 50 µm, OM3 et OM4, centaines de mètres) ou monomode (cœur de 9 µm, OS2, kilomètres) ; on ne mélange jamais les deux.",
    "Connecteurs LC (modules SFP, standard actuel) et SC (opérateurs, FTTH) ; polissages UPC et APC à ne pas mélanger ; ne jamais regarder dans une fibre, nettoyer les connecteurs.",
    "Modules SFP (1 Gbit/s), SFP+ (10 Gbit/s), SFP28 (25 Gbit/s) : même norme aux deux extrémités (SR avec SR, LR avec LR), câbles DAC pour les liaisons de quelques mètres.",
    "Générations Wi-Fi : 4 (802.11n), 5 (802.11ac), 6 et 6E (802.11ax), 7 (802.11be) ; débits théoriques partagés entre tous les clients d'un point d'accès.",
    "En 2,4 GHz, seuls les canaux 1, 6 et 11 ne se chevauchent pas ; en 5 GHz, les canaux 52 à 140 sont soumis au DFS ; le 6 GHz impose WPA3.",
    "WPA3 est recommandé ; le mode Personnel partage une clé, le mode Entreprise authentifie chaque utilisateur par 802.1X (demandeur, authentificateur, serveur RADIUS, EAP-TLS de préférence).",
    "L'itinérance est décidée par le client, aidée par 802.11k, v et r ; un contrôleur centralise configuration, canaux et puissances, itinérance et détection des points d'accès pirates."
  ],
  glossaire: [
    { terme: "Paire torsadée", definition: "Deux conducteurs enroulés l'un autour de l'autre pour annuler les perturbations ; un câble Ethernet en contient quatre." },
    { terme: "Catégorie de câble", definition: "Classement des câbles et composants cuivre selon la fréquence supportée (5e, 6, 6A, 8), qui détermine les débits possibles." },
    { terme: "Diaphonie", definition: "Perturbation d'une paire par le signal d'une paire voisine (crosstalk)." },
    { terme: "T568A et T568B", definition: "Normes de brochage des huit fils d'un connecteur RJ45, qui diffèrent par l'inversion des paires orange et verte." },
    { terme: "Lien permanent", definition: "Partie fixe du câblage entre la prise murale et le panneau de brassage, limitée à 90 m." },
    { terme: "Panneau de brassage", definition: "Panneau de la baie où aboutissent les câbles horizontaux, relié aux commutateurs par des cordons de brassage." },
    { terme: "PoE", definition: "Power over Ethernet : alimentation électrique d'un équipement par son câble réseau, normalisée en 802.3af, 802.3at et 802.3bt." },
    { terme: "Budget PoE", definition: "Puissance totale qu'un commutateur peut distribuer sur l'ensemble de ses ports PoE." },
    { terme: "Fibre multimode", definition: "Fibre à cœur de 50 µm (ou 62,5 µm) où la lumière suit plusieurs chemins, adaptée aux distances de quelques centaines de mètres." },
    { terme: "Fibre monomode", definition: "Fibre à cœur d'environ 9 µm où la lumière suit un seul chemin, adaptée aux distances de plusieurs kilomètres." },
    { terme: "SFP", definition: "Module enfichable qui fournit une interface optique ou cuivre à un commutateur ; SFP+ pour 10 Gbit/s, SFP28 pour 25 Gbit/s." },
    { terme: "SSID", definition: "Nom d'un réseau Wi-Fi, diffusé par les points d'accès ; le BSSID est l'adresse MAC d'une radio de point d'accès." },
    { terme: "DFS", definition: "Dynamic Frequency Selection : obligation, sur certains canaux de 5 GHz, de détecter les radars et de changer de canal." },
    { terme: "WPA3", definition: "Protocole de sécurité Wi-Fi de 2018, avec l'échange SAE en mode Personnel et la protection des trames de gestion obligatoire." },
    { terme: "802.1X", definition: "Norme de contrôle d'accès au réseau par authentification de chaque utilisateur ou appareil auprès d'un serveur RADIUS." },
    { terme: "RADIUS", definition: "Protocole et serveur d'authentification centralisée utilisés par 802.1X (NPS sous Windows Server, FreeRADIUS sous Linux)." },
    { terme: "Itinérance (roaming)", definition: "Passage d'un client Wi-Fi d'un point d'accès à un autre sans perte de connexion, décidé par le client." },
    { terme: "Contrôleur Wi-Fi", definition: "Équipement ou service en nuage qui configure et pilote un ensemble de points d'accès (canaux, puissance, sécurité, itinérance)." }
  ],
  videos: [
    { type: "recherche", titre: "sertir câble RJ45 T568B tutoriel", detail: "Voir les gestes du sertissage et le contrôle au testeur." },
    { type: "recherche", titre: "catégorie câble réseau cat 6 cat 6A différence blindage", detail: "Comprendre les catégories et les notations de blindage." },
    { type: "recherche", titre: "fibre optique multimode monomode connecteur LC SC SFP", detail: "Reconnaître les fibres, les connecteurs et les modules." },
    { type: "chaine", titre: "Cookie connecté", detail: "Vulgarisation claire : rechercher ses vidéos sur le Wi-Fi, ses générations et ses fréquences." },
    { type: "recherche", titre: "WPA3 WPA2 entreprise 802.1X RADIUS explication", detail: "Comprendre la différence entre les modes Personnel et Entreprise et le rôle de RADIUS." },
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels francophones : rechercher les articles sur la mise en place de 802.1X avec NPS et sur le PoE." }
  ]
});

COURSE.registerChapter({
  id: "m01-c05",
  objectifs: [
    "Distinguer les formats de serveurs (tour, rack 1U et 2U, lame) et les redondances qui les différencient d'un poste de travail",
    "Utiliser une carte de gestion à distance (iDRAC, iLO, IPMI) pour superviser, redémarrer et réinstaller un serveur sans se déplacer",
    "Calculer la capacité utile et la tolérance aux pannes des niveaux RAID 0, 1, 5, 6 et 10, et choisir le niveau adapté à un usage",
    "Expliquer le mode dégradé, la reconstruction et le rôle du disque de secours, et justifier pourquoi le RAID ne remplace pas une sauvegarde",
    "Différencier RAID matériel et logiciel, ainsi que stockage local, NAS et SAN",
    "Organiser une salle serveur : baie, onduleur, climatisation, câblage, sécurité physique et étiquetage"
  ],
  prerequis: [
    "Chapitre m01-c01 : composants, alimentation et refroidissement",
    "Chapitre m01-c02 : mémoire ECC et RDIMM, disques durs et SSD, compteurs SMART",
    "Chapitre m01-c04 : méthode de diagnostic matériel et garanties"
  ],
  cours: `
<h2>Introduction : quand une panne arrête toute l'entreprise</h2>
<p>Lorsqu'un poste de travail tombe en panne, un utilisateur est gêné. Lorsqu'un serveur tombe en panne, c'est toute l'entreprise qui s'arrête : plus d'ouverture de session, plus de fichiers partagés, plus d'application métier. Toute la conception d'un serveur découle de ce constat : on accepte de payer plus cher un matériel qui tolère la panne d'un composant sans interruption de service, qui se répare sans être éteint et qui s'administre à distance, même quand son système d'exploitation ne répond plus.</p>
<p>Ce chapitre clôt le module m01. Il présente les formats de serveurs et leurs redondances, les cartes de gestion à distance, le RAID qui protège contre la panne d'un disque, une introduction au stockage en réseau (NAS et SAN), puis l'aménagement d'une salle serveur. Les exemples portent sur le local technique du siège de Transports Durand, à Lyon, qui héberge l'hyperviseur <code>SRV-HV01</code>, sur lequel tournent les machines virtuelles des serveurs, le serveur de sauvegarde <code>SRV-SAV01</code> et les équipements réseau. La virtualisation elle-même est l'objet du module m11, et la sauvegarde celui du module m12.</p>

<h2>1. Les formats de serveurs</h2>
<table>
  <thead><tr><th>Format</th><th>Description</th><th>Usage typique</th></tr></thead>
  <tbody>
    <tr><td>Tour</td><td>Boîtier vertical, comme un poste, mais avec des composants de serveur</td><td>Très petite entreprise sans baie, agence isolée ; bruyant et encombrant</td></tr>
    <tr><td>Rack 1U</td><td>Serveur plat de 44,45 mm de haut, monté sur rails dans une baie</td><td>Contrôleur de domaine physique, pare-feu logiciel, nœud de calcul ; peu de disques</td></tr>
    <tr><td>Rack 2U</td><td>Deux fois plus haut : plus de disques, de cartes d'extension et un meilleur refroidissement</td><td>Hyperviseur, serveur de fichiers, serveur de sauvegarde : le format le plus courant en PME</td></tr>
    <tr><td>Lame (<em>blade</em>)</td><td>Serveur réduit à l'essentiel, enfiché dans un châssis qui mutualise alimentations, ventilation et réseau</td><td>Grands centres de données ; rarement rentable en dessous d'une dizaine de serveurs</td></tr>
  </tbody>
</table>
<p>L'unité de hauteur des baies, notée <strong>U</strong> (<em>rack unit</em>), vaut 1,75 pouce, soit 44,45 mm. Une baie standard de 19 pouces de large (482,6 mm entre les montants extérieurs des équipements) mesure le plus souvent 42U, soit environ 1,87 m de hauteur utile. Les serveurs sont profonds : prévoyez une baie de 1 000 à 1 200 mm de profondeur, et vérifiez dans la fiche du serveur la longueur des rails.</p>

<h3>Les redondances</h3>
<p>Un serveur se distingue d'abord par la redondance de ses composants les plus fragiles, et par la possibilité de les remplacer <strong>à chaud</strong> (<em>hot-swap</em>), c'est-à-dire sans arrêter la machine :</p>
<ul>
  <li><strong>Deux alimentations</strong> enfichables à chaud. Chacune est capable d'alimenter seule le serveur ; on les raccorde à deux circuits électriques distincts (voies A et B), si possible via deux bandeaux de prises différents.</li>
  <li><strong>Des ventilateurs redondants</strong> : la panne de l'un est compensée par l'accélération des autres, et une alerte est émise.</li>
  <li><strong>Des disques enfichables à chaud</strong> en façade, dans des tiroirs : formats 2,5 pouces (SFF) ou 3,5 pouces (LFF) en SATA ou SAS, et SSD NVMe aux formats U.2 ou E3.S présentés au chapitre m01-c02. Le SAS (<em>Serial Attached SCSI</em>) est l'interface des disques et contrôleurs de serveurs ; un contrôleur SAS accepte aussi des disques SATA, l'inverse est faux.</li>
  <li><strong>Plusieurs ports réseau</strong>, que l'on agrège ou que l'on répartit sur deux commutateurs (voir m07-c05).</li>
  <li><strong>Un support de démarrage en miroir</strong> : deux petits SSD M.2 sur une carte dédiée, pour installer l'hyperviseur ou le système séparément des disques de données.</li>
</ul>
<h3>La mémoire des serveurs</h3>
<p>Les serveurs utilisent exclusivement de la vraie mémoire ECC (le principe est expliqué au chapitre m01-c02), sous forme de barrettes <strong>RDIMM</strong>, dont le circuit tampon permet d'installer plusieurs centaines de gigaoctets, voire plusieurs téraoctets, par processeur. Les processeurs de serveur (Intel Xeon, AMD EPYC) gèrent beaucoup plus de canaux mémoire qu'un poste : de 8 à 12 par processeur sur les générations récentes, et les serveurs à deux processeurs doublent ce nombre. Deux règles pratiques en découlent :</p>
<ul>
  <li><strong>respecter le guide de peuplement</strong> du constructeur : barrettes identiques, réparties symétriquement sur tous les canaux de chaque processeur ; une répartition déséquilibrée fait chuter le débit mémoire ;</li>
  <li><strong>surveiller les erreurs corrigées</strong> : l'ECC corrige les erreurs d'un bit et les consigne. Une barrette qui en accumule annonce sa panne ; la carte de gestion à distance la désigne par son emplacement (par exemple A3), ce qui permet de la faire remplacer sous garantie avant qu'une erreur non corrigible n'arrête le serveur.</li>
</ul>

<h2>2. La carte de gestion à distance (BMC)</h2>
<p>Tout serveur d'entreprise contient un petit ordinateur indépendant, le <strong>contrôleur de gestion de la carte mère</strong> (BMC, <em>Baseboard Management Controller</em>). Il possède son propre processeur, son propre micrologiciel et son propre port réseau, et reste alimenté tant que le serveur est branché, même éteint. Chaque constructeur lui donne un nom :</p>
<table>
  <thead><tr><th>Constructeur</th><th>Nom</th><th>Remarque</th></tr></thead>
  <tbody>
    <tr><td>Dell</td><td>iDRAC (<em>integrated Dell Remote Access Controller</em>)</td><td>iDRAC 9 sur la plupart des serveurs en service, iDRAC 10 sur la génération la plus récente</td></tr>
    <tr><td>HPE</td><td>iLO (<em>integrated Lights-Out</em>)</td><td>iLO 5, puis iLO 6 et iLO 7 sur les générations récentes</td></tr>
    <tr><td>Lenovo</td><td>XClarity Controller (XCC)</td><td>Successeur de l'IMM</td></tr>
    <tr><td>Norme ouverte</td><td>IPMI, puis Redfish</td><td>IPMI est l'ancien protocole commun ; Redfish, une interface web de type REST, le remplace progressivement</td></tr>
  </tbody>
</table>
<p>Le BMC offre, depuis un navigateur, ce que l'on ferait devant la machine :</p>
<ul>
  <li><strong>allumer, éteindre ou redémarrer</strong> le serveur, y compris un arrêt forcé quand le système est bloqué ;</li>
  <li><strong>la console virtuelle</strong> (KVM sur IP) : l'écran, le clavier et la souris du serveur à distance, dès le POST, pour accéder au setup UEFI ou suivre un démarrage ;</li>
  <li><strong>le média virtuel</strong> : monter une image ISO située sur votre poste comme si elle était insérée dans le serveur, pour installer ou réparer un système à distance ;</li>
  <li><strong>les capteurs et journaux</strong> : températures, vitesse des ventilateurs, état des alimentations, des disques et de la mémoire, journal des événements matériels (SEL, <em>System Event Log</em>) ;</li>
  <li><strong>les alertes</strong> par courriel ou SNMP vers l'outil de supervision (module m14) ;</li>
  <li><strong>la mise à jour des micrologiciels</strong> du serveur, du contrôleur RAID et des cartes réseau, annoncée au chapitre m01-c03 ;</li>
  <li><strong>la collecte d'un rapport de diagnostic</strong> complet, que le support du constructeur demande avant toute intervention sous garantie (m01-c04).</li>
</ul>
<p>Certaines fonctions, en particulier la console virtuelle complète, exigent une licence supplémentaire selon le constructeur et la génération : vérifiez-le à l'achat. En ligne de commande, l'outil libre <code>ipmitool</code> interroge un BMC compatible IPMI. L'option <code>-a</code> fait demander le mot de passe au lieu de l'écrire dans la commande, où il resterait dans l'historique :</p>
<pre><code class="lang-bash">ipmitool -I lanplus -H 10.10.99.21 -U adm.dupont -a chassis power status   # état d'alimentation
ipmitool -I lanplus -H 10.10.99.21 -U adm.dupont -a sdr type Temperature    # capteurs de température
ipmitool -I lanplus -H 10.10.99.21 -U adm.dupont -a sel list                # journal des événements matériels
sudo ipmitool sdr list          # en local, depuis le système du serveur (module noyau ipmi requis)</code></pre>
<div class="callout warn"><strong>Danger</strong><p>Un BMC donne le contrôle total du serveur, sous le système d'exploitation et sans passer par lui. Il ne doit <strong>jamais</strong> être joignable depuis Internet, ni même depuis le réseau des utilisateurs. Raccordez son port dédié au VLAN d'administration (chez Transports Durand, le VLAN 99 ADMIN, <code>10.10.99.0/24</code>), changez le mot de passe d'usine (les modèles récents sont livrés avec un mot de passe unique imprimé sur une étiquette, les plus anciens avec un mot de passe par défaut connu de tous), créez des comptes nominatifs et maintenez son micrologiciel à jour : des failles graves des BMC sont publiées régulièrement. Le durcissement est traité au chapitre m13-c02.</p></div>

<h2>3. Le RAID</h2>
<h3>Le principe</h3>
<p>Le disque est le composant qui tombe le plus souvent en panne dans un serveur. Le <strong>RAID</strong> (<em>Redundant Array of Independent Disks</em>) regroupe plusieurs disques physiques en un seul volume logique, que le système voit comme un disque unique. Selon le niveau choisi, il apporte de la performance, de la tolérance aux pannes, ou les deux. Trois techniques se combinent :</p>
<ul>
  <li><strong>l'agrégation par bandes</strong> (<em>striping</em>) : les données sont découpées en blocs répartis sur plusieurs disques, qui travaillent en parallèle ;</li>
  <li><strong>le miroir</strong> (<em>mirroring</em>) : chaque bloc est écrit à l'identique sur deux disques ;</li>
  <li><strong>la parité</strong> : un bloc de contrôle, calculé à partir des blocs de données par l'opération logique OU exclusif (XOR), permet de reconstituer n'importe quel bloc manquant d'une même bande.</li>
</ul>
<figure class="schema">
  <svg viewBox="0 0 640 260" role="img" aria-label="Répartition des blocs en RAID 1, RAID 5 et RAID 10">
    <text class="s-title" x="105" y="26" text-anchor="middle">RAID 1</text>
    <text class="s-small" x="105" y="46" text-anchor="middle">miroir</text>
    <rect class="s-box" x="45" y="60" width="50" height="100" rx="6"/>
    <rect class="s-box" x="115" y="60" width="50" height="100" rx="6"/>
    <rect class="s-accent" x="50" y="68" width="40" height="24" rx="3"/><text class="s-text" x="70" y="85" text-anchor="middle">A1</text>
    <rect class="s-accent" x="50" y="98" width="40" height="24" rx="3"/><text class="s-text" x="70" y="115" text-anchor="middle">A2</text>
    <rect class="s-accent" x="50" y="128" width="40" height="24" rx="3"/><text class="s-text" x="70" y="145" text-anchor="middle">A3</text>
    <rect class="s-accent" x="120" y="68" width="40" height="24" rx="3"/><text class="s-text" x="140" y="85" text-anchor="middle">A1</text>
    <rect class="s-accent" x="120" y="98" width="40" height="24" rx="3"/><text class="s-text" x="140" y="115" text-anchor="middle">A2</text>
    <rect class="s-accent" x="120" y="128" width="40" height="24" rx="3"/><text class="s-text" x="140" y="145" text-anchor="middle">A3</text>
    <text class="s-title" x="310" y="26" text-anchor="middle">RAID 5</text>
    <text class="s-small" x="310" y="46" text-anchor="middle">parité répartie</text>
    <rect class="s-box" x="225" y="60" width="50" height="100" rx="6"/>
    <rect class="s-box" x="285" y="60" width="50" height="100" rx="6"/>
    <rect class="s-box" x="345" y="60" width="50" height="100" rx="6"/>
    <rect class="s-accent" x="230" y="68" width="40" height="24" rx="3"/><text class="s-text" x="250" y="85" text-anchor="middle">A1</text>
    <rect class="s-accent" x="290" y="68" width="40" height="24" rx="3"/><text class="s-text" x="310" y="85" text-anchor="middle">A2</text>
    <rect class="s-warm" x="350" y="68" width="40" height="24" rx="3"/><text class="s-text" x="370" y="85" text-anchor="middle">Ap</text>
    <rect class="s-accent" x="230" y="98" width="40" height="24" rx="3"/><text class="s-text" x="250" y="115" text-anchor="middle">B1</text>
    <rect class="s-warm" x="290" y="98" width="40" height="24" rx="3"/><text class="s-text" x="310" y="115" text-anchor="middle">Bp</text>
    <rect class="s-accent" x="350" y="98" width="40" height="24" rx="3"/><text class="s-text" x="370" y="115" text-anchor="middle">B2</text>
    <rect class="s-warm" x="230" y="128" width="40" height="24" rx="3"/><text class="s-text" x="250" y="145" text-anchor="middle">Cp</text>
    <rect class="s-accent" x="290" y="128" width="40" height="24" rx="3"/><text class="s-text" x="310" y="145" text-anchor="middle">C1</text>
    <rect class="s-accent" x="350" y="128" width="40" height="24" rx="3"/><text class="s-text" x="370" y="145" text-anchor="middle">C2</text>
    <text class="s-title" x="525" y="26" text-anchor="middle">RAID 10</text>
    <text class="s-small" x="525" y="46" text-anchor="middle">bandes sur des miroirs</text>
    <rect class="s-box" x="425" y="60" width="44" height="100" rx="6"/>
    <rect class="s-box" x="473" y="60" width="44" height="100" rx="6"/>
    <rect class="s-box" x="535" y="60" width="44" height="100" rx="6"/>
    <rect class="s-box" x="583" y="60" width="44" height="100" rx="6"/>
    <rect class="s-accent" x="429" y="68" width="36" height="24" rx="3"/><text class="s-text" x="447" y="85" text-anchor="middle">A1</text>
    <rect class="s-accent" x="477" y="68" width="36" height="24" rx="3"/><text class="s-text" x="495" y="85" text-anchor="middle">A1</text>
    <rect class="s-accent" x="539" y="68" width="36" height="24" rx="3"/><text class="s-text" x="557" y="85" text-anchor="middle">A2</text>
    <rect class="s-accent" x="587" y="68" width="36" height="24" rx="3"/><text class="s-text" x="605" y="85" text-anchor="middle">A2</text>
    <rect class="s-accent" x="429" y="98" width="36" height="24" rx="3"/><text class="s-text" x="447" y="115" text-anchor="middle">A3</text>
    <rect class="s-accent" x="477" y="98" width="36" height="24" rx="3"/><text class="s-text" x="495" y="115" text-anchor="middle">A3</text>
    <rect class="s-accent" x="539" y="98" width="36" height="24" rx="3"/><text class="s-text" x="557" y="115" text-anchor="middle">A4</text>
    <rect class="s-accent" x="587" y="98" width="36" height="24" rx="3"/><text class="s-text" x="605" y="115" text-anchor="middle">A4</text>
    <text class="s-small" x="471" y="180" text-anchor="middle">miroir 1</text>
    <text class="s-small" x="581" y="180" text-anchor="middle">miroir 2</text>
    <path class="s-line" d="M20 195 H620"/>
    <text class="s-small" x="105" y="220" text-anchor="middle">utile : 1 disque</text>
    <text class="s-small" x="105" y="240" text-anchor="middle">tolère 1 panne</text>
    <text class="s-small" x="310" y="220" text-anchor="middle">utile : n − 1 disques</text>
    <text class="s-small" x="310" y="240" text-anchor="middle">tolère 1 panne</text>
    <text class="s-small" x="525" y="220" text-anchor="middle">utile : n / 2 disques</text>
    <text class="s-small" x="525" y="240" text-anchor="middle">1 panne garantie par miroir</text>
  </svg>
  <figcaption>En RAID 1, chaque bloc existe en deux exemplaires. En RAID 5, le bloc de parité (p) change de disque à chaque bande. En RAID 10, les données sont réparties en bandes sur des paires de disques en miroir.</figcaption>
</figure>

<h3>Les niveaux à connaître</h3>
<table>
  <thead><tr><th>Niveau</th><th>Disques minimum</th><th>Capacité utile (n disques de taille t)</th><th>Pannes tolérées</th><th>Usage</th></tr></thead>
  <tbody>
    <tr><td>RAID 0</td><td>2</td><td>n × t</td><td>Aucune : un disque perdu, tout est perdu</td><td>Espace temporaire où seule la vitesse compte ; jamais pour des données</td></tr>
    <tr><td>RAID 1</td><td>2</td><td>t</td><td>1</td><td>Disques système d'un serveur</td></tr>
    <tr><td>RAID 5</td><td>3</td><td>(n − 1) × t</td><td>1</td><td>Données peu écrites sur des disques de capacité modeste</td></tr>
    <tr><td>RAID 6</td><td>4</td><td>(n − 2) × t</td><td>2, quels qu'ils soient</td><td>Gros volumes sur disques durs de grande capacité : sauvegarde, archives</td></tr>
    <tr><td>RAID 10</td><td>4 (nombre pair)</td><td>(n / 2) × t</td><td>1 garantie ; davantage si les pannes touchent des miroirs différents</td><td>Machines virtuelles, bases de données : performances en écriture</td></tr>
  </tbody>
</table>
<p>Deux règles de calcul complètent ce tableau. D'abord, <strong>tous les disques sont ramenés à la taille du plus petit</strong> : trois disques de 4 To et un de 8 To en RAID 5 donnent (4 − 1) × 4 = 12 To, et 4 To du grand disque restent inutilisés. Ensuite, la capacité annoncée par le fabricant est en téraoctets décimaux (10<sup>12</sup> octets), tandis que Windows affiche des tébioctets (2<sup>40</sup> octets) sous l'étiquette « To » : un volume RAID 5 de 12 To apparaît comme environ 10,91 To dans l'Explorateur, sans que rien ne manque.</p>
<p>Le RAID 5 et le RAID 6 ont un coût caché en écriture : chaque modification d'un petit bloc impose de relire puis de réécrire la parité, soit environ quatre opérations sur les disques pour une écriture en RAID 5 et six en RAID 6, contre deux en RAID 10. C'est pourquoi le RAID 10 reste le choix de référence pour les machines virtuelles et les bases de données, qui écrivent beaucoup de petits blocs.</p>

<h3>Un exemple chiffré : l'hyperviseur de Transports Durand</h3>
<p>Lors du renouvellement de <code>SRV-HV01</code>, le service informatique dispose de six SSD de 1,92 To pour les machines virtuelles, plus deux SSD M.2 de 480 Go en miroir pour le système de l'hyperviseur. Les options pour les six SSD :</p>
<table>
  <thead><tr><th>Niveau</th><th>Calcul</th><th>Capacité utile</th><th>Pannes tolérées</th><th>Écritures</th></tr></thead>
  <tbody>
    <tr><td>RAID 5</td><td>(6 − 1) × 1,92</td><td>9,60 To</td><td>1</td><td>Pénalisées par la parité</td></tr>
    <tr><td>RAID 6</td><td>(6 − 2) × 1,92</td><td>7,68 To</td><td>2</td><td>Les plus pénalisées</td></tr>
    <tr><td>RAID 10</td><td>(6 / 2) × 1,92</td><td>5,76 To</td><td>1 garantie, jusqu'à 3</td><td>Les meilleures</td></tr>
  </tbody>
</table>
<p>Les machines virtuelles actuelles occupent 3,1 To, et l'on prévoit de doubler en cinq ans, soit 6,2 To. Le RAID 10 offre les meilleures performances, mais ses 5,76 To (environ 5,24 To affichés par le système, qui compte en puissances de 2) ne suffisent pas : la grappe serait pleine avant la fin de sa durée de vie. Le RAID 5 aurait la capacité, mais au prix des écritures et d'une reconstruction risquée. Le service informatique garde donc le RAID 10 et change de disques : six SSD de 3,84 To donnent (6 / 2) × 3,84 = 11,52 To utiles (environ 10,48 To affichés), de quoi absorber le doublement avec une marge confortable. Le choix est retenu et consigné dans la documentation du serveur. Retenez la démarche : on part du besoin à terme, pas des disques disponibles.</p>

<h3>Mode dégradé, reconstruction et disque de secours</h3>
<p>Quand un disque d'une grappe redondante tombe en panne, le volume continue de fonctionner en <strong>mode dégradé</strong> : les données du disque manquant sont reconstituées à la volée à partir du miroir ou de la parité. Le service n'est pas interrompu, mais <strong>la protection a disparu</strong> en RAID 1, 5 et 10 : une seconde panne au mauvais endroit, et les données sont perdues. Les performances baissent aussi, surtout en RAID 5 et 6.</p>
<p>Le remplacement du disque déclenche la <strong>reconstruction</strong> (<em>rebuild</em>) : le contrôleur relit l'ensemble des disques restants pour réécrire le contenu du disque neuf. Sa durée se compte en heures : un disque dur de 8 To relu à 150 Mo/s demande au moins 14,8 heures, et plus de 44 heures si le serveur, toujours en production, ne laisse que 50 Mo/s à la reconstruction. Pendant tout ce temps, les disques restants, souvent du même lot et du même âge que celui qui vient de lâcher, travaillent intensément.</p>
<p>Ce risque explique une recommandation largement suivie : <strong>pas de RAID 5 sur des disques durs de grande capacité</strong>. La reconstruction doit en effet relire sans faute tous les autres disques ; sur six disques de 8 To, cela représente 40 To, soit 3,2 × 10<sup>14</sup> bits. Si l'on prend au pied de la lettre la spécification d'un disque d'entrée de gamme (au plus une erreur de lecture irrécupérable pour 10<sup>14</sup> bits lus), la probabilité de rencontrer au moins une erreur pendant la reconstruction devient très élevée. Les disques réels font généralement mieux que leur spécification, et les contrôleurs récents savent souvent isoler un bloc illisible sans abandonner toute la grappe, mais le RAID 6, qui tolère encore une erreur pendant la reconstruction, est la réponse prudente pour les gros disques durs.</p>
<p>Le <strong>disque de secours</strong> (<em>hot spare</em>) est un disque installé dans le serveur mais inutilisé. Dès qu'un disque de la grappe tombe en panne, le contrôleur lance automatiquement la reconstruction sur le disque de secours, sans attendre l'intervention d'un technicien ni la livraison d'une pièce. Il peut être dédié à une grappe ou global, au service de toutes les grappes du contrôleur. Le disque défectueux, une fois remplacé, devient le nouveau disque de secours.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Avant de retirer un disque en panne d'un serveur, faites clignoter son voyant depuis le BMC ou l'outil du contrôleur (fonction <em>blink</em> ou <em>identify</em>), et vérifiez le numéro de l'emplacement. Retirer par erreur un disque sain d'une grappe dégradée, c'est provoquer soi-même la seconde panne.</p></div>

<div class="callout cas"><strong>Cas réel</strong><p>Un cabinet d'architectes exploite un serveur de fichiers en RAID 5 sur quatre disques durs. Un disque tombe en panne un vendredi de mars ; le contrôleur envoie bien une alerte, mais vers la boîte aux lettres d'un prestataire dont le contrat a pris fin. Le serveur fonctionne en mode dégradé pendant quatre mois sans que personne ne le remarque, malgré le voyant orange en façade dans un placard fermé. En juillet, un deuxième disque lâche : le volume est perdu. Les projets sont restaurés depuis la sauvegarde externalisée de la veille, mais la restauration de 3 To prend deux jours ouvrés. La leçon est double : une redondance que personne ne surveille ne protège que jusqu'à la première panne, et les alertes du BMC et du contrôleur doivent aboutir dans l'outil de supervision et chez des destinataires vérifiés régulièrement (module m14).</p></div>

<h3>Le RAID n'est pas une sauvegarde</h3>
<p>Le RAID protège contre une seule chose : la panne physique d'un ou deux disques. Il ne protège ni contre la suppression accidentelle d'un fichier, ni contre un rançongiciel qui chiffre les données, ni contre la corruption d'une base par un logiciel défaillant, ni contre le vol, l'incendie ou le dégât des eaux. Dans tous ces cas, le RAID réplique fidèlement et instantanément la catastrophe sur tous les disques. Seule une sauvegarde, sur un autre support, hors ligne ou immuable, et dont une copie est hors site, permet de revenir en arrière : c'est la règle 3-2-1 étudiée au chapitre m12-c01.</p>

<h2>4. RAID matériel et RAID logiciel</h2>
<table>
  <thead><tr><th>Type</th><th>Fonctionnement</th><th>Points forts</th><th>Points faibles</th></tr></thead>
  <tbody>
    <tr><td>RAID matériel</td><td>Carte contrôleur dédiée (Dell PERC, contrôleurs HPE, Broadcom MegaRAID) avec son processeur et sa mémoire cache</td><td>Transparent pour le système ; démarrage sur le volume ; cache en écriture protégé ; gestion par le BMC</td><td>Coût ; les disques ne se relisent que sur un contrôleur de la même famille</td></tr>
    <tr><td>RAID du micrologiciel</td><td>Fonction de la carte mère (Intel RST ou VROC) qui s'appuie sur un pilote du système</td><td>Gratuit</td><td>Dépend du pilote (piège vu au chapitre m01-c03) ; peu adapté aux serveurs</td></tr>
    <tr><td>RAID logiciel</td><td>Géré par le système : <code>mdadm</code> sous Linux, espaces de stockage sous Windows, ZFS sur Proxmox VE ou TrueNAS</td><td>Gratuit, indépendant du matériel, disques relisibles sur toute machine du même système</td><td>Consomme un peu de processeur ; configuration du démarrage plus délicate</td></tr>
  </tbody>
</table>
<p>Le cache en écriture d'un contrôleur matériel accélère fortement les écritures, car le contrôleur confirme l'écriture dès que les données sont en mémoire cache. En cas de coupure de courant, ces données seraient perdues : le cache est donc protégé par une batterie ou, sur les modèles récents, par un supercondensateur qui permet de le recopier dans une mémoire flash. Si cette protection est défaillante, le contrôleur repasse de lui-même en écriture directe, et les performances s'effondrent : c'est une alerte à surveiller.</p>
<p>Sous Linux, <code>mdadm</code> crée et surveille un RAID logiciel. L'exemple suivant crée un miroir sur deux disques vides, puis affiche son état (la gestion des disques sous Linux est détaillée au chapitre m03-c05) :</p>
<pre><code class="lang-bash">sudo mdadm --create /dev/md0 --level=1 --raid-devices=2 /dev/sdb /dev/sdc
cat /proc/mdstat                 # état de toutes les grappes
sudo mdadm --detail /dev/md0     # état détaillé : disques actifs, défaillants, reconstruction</code></pre>
<p>Exemple représentatif de sortie de <code>/proc/mdstat</code> pour un miroir dégradé : <code>[2/1]</code> indique un disque actif sur deux, et <code>[U_]</code> que le second est absent (un miroir sain affiche <code>[2/2] [UU]</code>).</p>
<pre class="terminal">$ cat /proc/mdstat
Personalities : [raid1]
md0 : active raid1 sdb[0]
      976630464 blocks super 1.2 [2/1] [U_]
      bitmap: 2/8 pages [8KB], 65536KB chunk

unused devices: &lt;none&gt;</pre>
<p>Sous Windows Server, les <strong>espaces de stockage</strong> (<em>Storage Spaces</em>) remplacent les anciens volumes en miroir des disques dynamiques, dépréciés par Microsoft. On regroupe des disques dans un pool, puis on crée des disques virtuels en miroir ou avec parité :</p>
<pre><code class="lang-powershell">$disques = Get-PhysicalDisk -CanPool $true
New-StoragePool -FriendlyName 'Pool-Donnees' -StorageSubSystemFriendlyName 'Windows Storage*' -PhysicalDisks $disques
New-VirtualDisk -StoragePoolFriendlyName 'Pool-Donnees' -FriendlyName 'Donnees' -ResiliencySettingName Mirror -UseMaximumSize</code></pre>

<h2>5. Le stockage en réseau : NAS et SAN</h2>
<p>Le stockage d'un serveur peut être local ou partagé sur le réseau. Trois architectures coexistent ; elles sont seulement introduites ici :</p>
<ul>
  <li><strong>Le stockage local</strong> (DAS, <em>Direct Attached Storage</em>) : les disques sont dans le serveur ou dans un tiroir de disques relié directement à lui. Simple et performant, mais réservé à ce serveur.</li>
  <li><strong>Le NAS</strong> (<em>Network Attached Storage</em>) : un serveur spécialisé qui partage des <strong>fichiers</strong> sur le réseau, par les protocoles SMB (Windows) et NFS (Linux), étudiés au chapitre m09-c06. Les postes et les serveurs y voient des dossiers partagés. Un NAS de PME contient lui-même des disques en RAID et sert souvent de cible de sauvegarde.</li>
  <li><strong>Le SAN</strong> (<em>Storage Area Network</em>) : une baie de stockage qui fournit aux serveurs des volumes en mode <strong>bloc</strong>, qu'ils formatent comme des disques locaux. Le transport se fait par iSCSI sur un réseau Ethernet dédié, ou par Fibre Channel. C'est le stockage partagé classique des grappes d'hyperviseurs, qui permet de déplacer une machine virtuelle d'un hôte à l'autre (m11-c01).</li>
</ul>
<p>Retenez la différence essentielle : le NAS partage des fichiers, le SAN prête des disques. Un même volume SAN ne doit être monté en écriture par plusieurs serveurs que si leur système de fichiers est prévu pour cela (cas des grappes d'hyperviseurs) ; sinon, il est corrompu en quelques minutes.</p>

<h2>6. La salle serveur</h2>
<p>Dans une PME, la « salle serveur » est souvent un local technique de quelques mètres carrés. Ses exigences ne changent pas avec sa taille : une alimentation électrique fiable, une température maîtrisée, un câblage lisible et un accès contrôlé.</p>
<h3>La baie</h3>
<figure class="schema">
  <svg viewBox="0 0 640 430" role="img" aria-label="Élévation d'une baie 42U : brassage et commutateurs en haut, pare-feu, serveurs, onduleur en bas, deux bandeaux de prises">
    <rect class="s-box" x="180" y="10" width="260" height="410" rx="6"/>
    <rect class="s-ok" x="195" y="22" width="230" height="26" rx="3"/><text class="s-small" x="310" y="40" text-anchor="middle">Panneau de brassage 24 ports</text>
    <rect class="s-box" x="195" y="52" width="230" height="18" rx="3"/><text class="s-small" x="310" y="65" text-anchor="middle">Guide-câbles</text>
    <rect class="s-accent" x="195" y="74" width="230" height="22" rx="3"/><text class="s-small" x="310" y="89" text-anchor="middle">SW-SIE-01</text>
    <rect class="s-accent" x="195" y="100" width="230" height="22" rx="3"/><text class="s-small" x="310" y="115" text-anchor="middle">SW-SIE-02</text>
    <rect class="s-accent" x="195" y="126" width="230" height="22" rx="3"/><text class="s-small" x="310" y="141" text-anchor="middle">SW-SIE-03</text>
    <rect class="s-accent" x="195" y="152" width="230" height="22" rx="3"/><text class="s-small" x="310" y="167" text-anchor="middle">FW-SIE-01 et RT-SIE-01</text>
    <rect class="s-box" x="195" y="178" width="230" height="44" rx="3"/><text class="s-small" x="310" y="204" text-anchor="middle">Obturateurs (emplacements libres)</text>
    <rect class="s-warm" x="195" y="226" width="230" height="44" rx="3"/><text class="s-text" x="310" y="253" text-anchor="middle">SRV-HV01 (2U)</text>
    <rect class="s-warm" x="195" y="274" width="230" height="44" rx="3"/><text class="s-text" x="310" y="301" text-anchor="middle">SRV-SAV01 (2U)</text>
    <rect class="s-ok" x="195" y="322" width="230" height="44" rx="3"/><text class="s-text" x="310" y="349" text-anchor="middle">Onduleur (2U)</text>
    <rect class="s-ok" x="195" y="370" width="230" height="40" rx="3"/><text class="s-small" x="310" y="395" text-anchor="middle">Extension de batteries</text>
    <rect class="s-box" x="150" y="40" width="18" height="360" rx="3"/>
    <rect class="s-box" x="452" y="40" width="18" height="360" rx="3"/>
    <text class="s-small" x="140" y="220" text-anchor="end">PDU A</text>
    <text class="s-small" x="480" y="220" text-anchor="start">PDU B</text>
    <text class="s-small" x="20" y="100" text-anchor="start">Réseau</text>
    <text class="s-small" x="20" y="116" text-anchor="start">en haut</text>
    <text class="s-small" x="20" y="350" text-anchor="start">Le plus lourd</text>
    <text class="s-small" x="20" y="366" text-anchor="start">en bas</text>
    <text class="s-small" x="525" y="250" text-anchor="start">Alimentation</text>
    <text class="s-small" x="525" y="266" text-anchor="start">1 sur PDU A,</text>
    <text class="s-small" x="525" y="282" text-anchor="start">2 sur PDU B</text>
  </svg>
  <figcaption>Organisation type de la baie du siège de Transports Durand : réseau en haut, serveurs au milieu, onduleur et batteries en bas. Chaque serveur relie une alimentation à chacun des deux bandeaux de prises.</figcaption>
</figure>
<ul>
  <li><strong>Les équipements lourds en bas</strong> (onduleur, batteries, serveurs de stockage) pour la stabilité ; le réseau en haut, près des arrivées de câbles.</li>
  <li><strong>Des obturateurs</strong> (<em>blanking panels</em>) sur les emplacements vides : sans eux, l'air chaud rejeté à l'arrière revient vers l'avant et réchauffe les serveurs.</li>
  <li><strong>Deux bandeaux de prises</strong> (PDU, <em>Power Distribution Unit</em>), idéalement administrables pour mesurer la consommation et redémarrer une prise à distance, alimentés par deux circuits distincts.</li>
  <li><strong>Une gestion des câbles</strong> : guide-câbles, cordons de la bonne longueur, câbles d'alimentation et de données séparés. Le câblage et ses normes sont traités au chapitre m05-c06.</li>
</ul>

<h3>L'onduleur</h3>
<p>L'onduleur (ASI, alimentation sans interruption, ou UPS, <em>Uninterruptible Power Supply</em>) maintient l'alimentation pendant une coupure, filtre les surtensions et les micro-coupures, et laisse aux serveurs le temps de s'arrêter proprement. On distingue trois technologies :</p>
<ul>
  <li><strong>en attente</strong> (<em>off-line</em>) : les batteries ne prennent le relais qu'à la coupure ; réservé à un poste isolé ;</li>
  <li><strong>interactive</strong> (<em>line-interactive</em>) : régule en plus les variations de tension ; courant dans les petites baies de PME ;</li>
  <li><strong>à double conversion</strong> (<em>on-line</em>) : le courant est en permanence redressé puis reconstitué, sans aucun temps de bascule ; la référence pour les serveurs.</li>
</ul>
<p>Un onduleur se dimensionne d'après sa <strong>puissance active en watts</strong>, et pas seulement d'après sa puissance apparente en voltampères (VA), qui est le chiffre mis en avant dans les noms commerciaux. Exemple pour la baie du siège : <code>SRV-HV01</code> 450 W, <code>SRV-SAV01</code> 150 W, le commutateur de cœur 60 W, deux commutateurs PoE à 180 W chacun, le pare-feu 40 W et le routeur 30 W, soit 1 090 W. Avec une marge de 25 %, il faut 1 363 W. Un modèle annoncé « 1 500 VA » avec un facteur de puissance de 0,9 ne fournit que 1 350 W : il est insuffisant. Il faut passer à la gamme supérieure, par exemple un modèle de 2 200 VA, soit 1 980 W avec le même facteur. L'<strong>autonomie</strong> se lit ensuite sur la courbe du constructeur pour la charge réelle ; elle s'allonge avec des extensions de batteries.</p>
<p>L'autonomie n'a d'intérêt que si les serveurs s'arrêtent proprement avant l'épuisement des batteries. L'onduleur est donc relié au réseau par une carte de gestion (ou en USB à un serveur), et un logiciel installé sur chaque hôte déclenche l'arrêt ordonné des machines virtuelles puis des serveurs : logiciel du constructeur de l'onduleur, ou NUT (<em>Network UPS Tools</em>) sous Linux. Les batteries s'usent en trois à cinq ans : l'onduleur doit pratiquer des autotests réguliers, et la date de remplacement figure dans l'inventaire.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Un mardi de juin, une coupure de courant de trois minutes touche le quartier du siège de Transports Durand. L'onduleur, installé cinq ans plus tôt et jamais testé, ne tient que quarante secondes : les batteries ont perdu l'essentiel de leur capacité. Les serveurs s'éteignent brutalement, sans arrêt ordonné, faute de logiciel configuré. Au redémarrage, une machine virtuelle doit être réparée et la base de l'application de suivi des tournées vérifiée, soit une demi-journée d'indisponibilité pour l'exploitation. Le plan d'action qui suit : remplacement des batteries, autotest mensuel programmé avec alerte vers la supervision, configuration de l'arrêt automatique de <code>SRV-HV01</code> et de <code>SRV-SAV01</code> à 50 % de charge restante, et test réel de coupure, prévenu à l'avance, une fois par an.</p></div>

<h3>La climatisation</h3>
<p>Les serveurs aspirent l'air par l'avant et le rejettent, beaucoup plus chaud, par l'arrière. Les recommandations de référence de l'ASHRAE (association américaine des professionnels du génie climatique) situent la température de l'air à l'entrée des serveurs entre 18 et 27 °C : inutile de maintenir la salle à 16 °C, ce qui gaspille de l'énergie. Dans une salle de plusieurs baies, on organise des <strong>allées froides et chaudes</strong> : les baies se font face par l'avant autour d'une allée froide, et rejettent l'air chaud dans les allées situées derrière elles.</p>
<p>Un local technique de PME doit disposer d'une climatisation dimensionnée pour la chaleur dégagée, qui correspond pratiquement à toute la puissance électrique consommée ; dans l'exemple précédent, environ 1,1 kW en continu, été comme hiver. Un simple radiateur ou une fenêtre ne suffit pas. Installez une sonde de température reliée à la supervision : les BMC remontent aussi la température d'entrée de chaque serveur et arrêtent celui-ci en cas de surchauffe extrême.</p>
<div class="callout warn"><strong>Piège fréquent</strong><p>Un climatiseur unique est un point de défaillance comme un autre. Sa panne un vendredi soir d'août se découvre le lundi matin, serveurs arrêtés par sécurité. Une alerte de température envoyée au technicien d'astreinte, et si possible un second climatiseur, coûtent bien moins cher.</p></div>

<h3>Sécurité physique et environnement</h3>
<ul>
  <li><strong>Accès contrôlé</strong> : porte fermée à clé ou par badge, liste nominative des personnes autorisées, registre des interventions des prestataires. Quiconque accède physiquement à un serveur peut le démarrer sur une clé USB ou emporter ses disques.</li>
  <li><strong>Un local dédié</strong>, qui ne sert ni de réserve à cartons ni de local de ménage : la poussière et les matériaux combustibles n'y ont pas leur place.</li>
  <li><strong>Aucune canalisation d'eau</strong> au-dessus des baies ; un détecteur d'eau au sol si le risque existe.</li>
  <li><strong>Détection d'incendie</strong> et extincteur adapté aux feux électriques (à dioxyde de carbone), jamais à eau.</li>
</ul>
<h3>L'étiquetage et la documentation</h3>
<p>Une salle serveur se dépanne souvent dans l'urgence, parfois par quelqu'un qui ne l'a pas installée. Tout doit y être identifiable sans réfléchir :</p>
<ul>
  <li>chaque équipement porte son nom à l'avant et à l'arrière (<code>SRV-HV01</code>, <code>SW-SIE-02</code>) ;</li>
  <li>chaque câble est étiqueté <strong>à ses deux extrémités</strong>, avec un code qui indique l'équipement et le port opposés (par exemple <code>SW-SIE-01 Gi1/0/24</code> côté serveur) ;</li>
  <li>chaque alimentation indique le bandeau de prises et la prise où elle est branchée ;</li>
  <li>un plan de la baie (élévation) et un schéma du câblage sont tenus à jour dans la documentation, avec les numéros de série, les dates de fin de garantie et les adresses des BMC.</li>
</ul>
<div class="callout tip"><strong>Astuce de pro</strong><p>Adoptez un code couleur pour les cordons et notez-le dans la documentation : par exemple une couleur pour les liens entre commutateurs, une pour les serveurs, une pour les BMC du VLAN d'administration. Associé aux étiquettes, il permet de repérer d'un coup d'œil un câble mal branché.</p></div>

<h2>Conclusion</h2>
<p>Un serveur se distingue d'un poste par la redondance de ses composants remplaçables à chaud, par sa mémoire ECC en RDIMM et par sa carte de gestion à distance, qui permet de le superviser, de le redémarrer et de le réinstaller sans se déplacer, à condition de l'isoler dans le réseau d'administration. Le RAID protège contre la panne d'un ou deux disques : RAID 1 pour le système, RAID 10 pour les machines virtuelles, RAID 6 pour les gros volumes sur disques durs ; il impose une surveillance, car un mode dégradé ignoré n'offre plus aucune protection, et il ne remplace jamais une sauvegarde (m12-c01). Enfin, la salle serveur repose sur une baie ordonnée, un onduleur correctement dimensionné et testé, une climatisation surveillée, un accès contrôlé et un étiquetage rigoureux. Le module m01 s'achève ici ; son projet consiste à diagnostiquer et chiffrer le renouvellement d'un parc de vingt postes et d'un serveur.</p>
`,
  resume: [
    "Les serveurs existent en tour, en rack (1U = 44,45 mm, 2U le plus courant en PME) et en lames dans un châssis mutualisé.",
    "Alimentations, ventilateurs et disques d'un serveur sont redondants et remplaçables à chaud ; les deux alimentations se branchent sur deux circuits distincts.",
    "La mémoire des serveurs est de la vraie ECC en RDIMM ; on respecte le guide de peuplement et l'on surveille les erreurs corrigées.",
    "Le BMC (iDRAC, iLO, XCC, IPMI, Redfish) donne console, média virtuel, capteurs, journaux et mises à jour à distance ; il est isolé dans le VLAN d'administration.",
    "Capacité utile : RAID 0 n × t, RAID 1 t, RAID 5 (n − 1) × t, RAID 6 (n − 2) × t, RAID 10 (n / 2) × t, tous les disques étant ramenés au plus petit.",
    "RAID 5 et RAID 1 tolèrent une panne, RAID 6 deux, RAID 10 une garantie et davantage si elles touchent des miroirs différents ; RAID 0 aucune.",
    "En mode dégradé, le service continue mais la protection a disparu ; la reconstruction dure des heures et fatigue les disques restants ; un disque de secours la lance automatiquement.",
    "Sur des disques durs de grande capacité, on préfère le RAID 6 au RAID 5 ; pour les machines virtuelles, le RAID 10.",
    "Le RAID n'est pas une sauvegarde : il réplique aussi les suppressions, la corruption et le chiffrement par un rançongiciel.",
    "RAID matériel (contrôleur avec cache protégé) et RAID logiciel (mdadm, espaces de stockage, ZFS) ; le NAS partage des fichiers, le SAN prête des volumes en mode bloc.",
    "L'onduleur se dimensionne en watts avec une marge, s'accompagne d'un arrêt automatique des serveurs et voit ses batteries testées et remplacées tous les trois à cinq ans.",
    "Une salle serveur exige une température d'entrée de 18 à 27 °C surveillée, un accès contrôlé, des obturateurs, deux PDU et un étiquetage des câbles aux deux extrémités."
  ],
  glossaire: [
    { terme: "Unité de rack (U)", definition: "Unité de hauteur des équipements montés en baie : 1,75 pouce, soit 44,45 mm." },
    { terme: "Remplacement à chaud", definition: "Possibilité de retirer et de remplacer un composant (disque, alimentation, ventilateur) sans arrêter le serveur (hot-swap)." },
    { terme: "RDIMM", definition: "Registered DIMM : barrette mémoire de serveur dotée d'un circuit tampon, qui permet de grandes capacités par canal." },
    { terme: "BMC", definition: "Baseboard Management Controller : contrôleur indépendant du serveur, doté de son propre port réseau, qui permet de le gérer à distance (iDRAC, iLO, XCC)." },
    { terme: "IPMI / Redfish", definition: "Protocoles normalisés d'accès aux BMC : IPMI, ancien, et Redfish, interface REST qui le remplace progressivement." },
    { terme: "RAID", definition: "Redundant Array of Independent Disks : regroupement de plusieurs disques en un volume logique offrant performance et tolérance aux pannes." },
    { terme: "Parité", definition: "Bloc de contrôle calculé par OU exclusif à partir des blocs de données d'une bande, qui permet de reconstituer un bloc manquant." },
    { terme: "Mode dégradé", definition: "État d'une grappe RAID qui a perdu un disque : les données restent accessibles mais la redondance est réduite ou nulle." },
    { terme: "Reconstruction", definition: "Recopie du contenu d'un disque perdu sur un disque neuf à partir du miroir ou de la parité (rebuild)." },
    { terme: "Disque de secours", definition: "Disque installé mais inutilisé, sur lequel le contrôleur lance automatiquement la reconstruction après une panne (hot spare)." },
    { terme: "SAS", definition: "Serial Attached SCSI : interface des disques et contrôleurs de serveurs, compatible avec les disques SATA." },
    { terme: "NAS", definition: "Network Attached Storage : équipement qui partage des fichiers sur le réseau par SMB ou NFS." },
    { terme: "SAN", definition: "Storage Area Network : stockage qui fournit aux serveurs des volumes en mode bloc par iSCSI ou Fibre Channel." },
    { terme: "Onduleur", definition: "Alimentation sans interruption (ASI ou UPS) qui maintient le courant pendant une coupure et filtre les perturbations électriques." },
    { terme: "PDU", definition: "Power Distribution Unit : bandeau de prises de baie, éventuellement administrable à distance." },
    { terme: "Obturateur", definition: "Plaque qui ferme un emplacement vide de la baie pour empêcher l'air chaud de revenir à l'avant des équipements." }
  ],
  videos: [
    { type: "recherche", titre: "RAID 0 1 5 6 10 expliqué simplement", detail: "Visualiser la répartition des blocs, la parité et la reconstruction." },
    { type: "recherche", titre: "iDRAC iLO présentation console virtuelle média virtuel", detail: "Voir l'interface d'une carte de gestion à distance et l'installation d'un système par média virtuel." },
    { type: "recherche", titre: "mdadm RAID 1 Debian tutoriel", detail: "Créer, surveiller et reconstruire un RAID logiciel sous Linux." },
    { type: "recherche", titre: "dimensionner un onduleur VA watts salle serveur", detail: "Comprendre la différence entre VA et W, l'autonomie et l'arrêt automatique." },
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels francophones sur les espaces de stockage Windows Server, le RAID et les NAS." }
  ]
});

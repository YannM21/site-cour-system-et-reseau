COURSE.registerChapter({
  id: "m07-c03",
  objectifs: [
    "Expliquer ce qu'est un VLAN et pourquoi il constitue un domaine de diffusion distinct",
    "Créer et nommer les VLAN du plan de Transports Durand et affecter les ports d'accès, y compris un VLAN voix",
    "Décrire la structure de l'étiquette 802.1Q et le rôle du VLAN natif sur un lien trunk",
    "Configurer un trunk 802.1Q en mode statique avec VLAN natif dédié, liste de VLAN autorisés et désactivation de DTP",
    "Prévoir le résultat de la négociation DTP entre deux ports et justifier sa désactivation",
    "Appliquer les bonnes pratiques de sécurité : VLAN 1 inutilisé, VLAN parking, VLAN natif inutilisé, VTP en mode transparent",
    "Diagnostiquer un problème de VLAN avec show vlan brief, show interfaces trunk et show interfaces switchport"
  ],
  prerequis: [
    "Chapitre m07-c02 : configuration de base d'un commutateur Cisco et SVI d'administration",
    "Chapitre m07-c01 : table MAC, inondation et domaines de diffusion",
    "Chapitre m06-c04 : plan d'adressage de Transports Durand",
    "Chapitre m05-c04 : structure de la trame Ethernet"
  ],
  cours: `
<h2>Introduction : un réseau physique, plusieurs réseaux logiques</h2>
<p>À la fin du chapitre m07-c02, les trois commutateurs du siège de Transports Durand sont configurés et administrables, mais tous leurs ports appartiennent encore au VLAN 1. Les serveurs, les quarante postes, les téléphones IP, les bornes Wi-Fi des visiteurs et les interfaces d'administration partagent donc un seul domaine de diffusion : une requête ARP émise par le smartphone d'un visiteur atteint le contrôleur de domaine, une tempête de diffusion provoquée par un poste paralyse aussi la téléphonie, et rien ne sépare techniquement le réseau des invités de celui de la comptabilité.</p>
<p>Le réseau local virtuel (VLAN, <em>Virtual Local Area Network</em>) résout ce problème : il découpe un même ensemble de commutateurs en plusieurs réseaux logiques étanches. C'est l'outil de base de la segmentation d'un réseau d'entreprise, et c'est le cœur du projet de ce module, qui consiste à segmenter le réseau d'une PME sous Packet Tracer. Ce chapitre explique le principe, la norme 802.1Q qui permet de transporter plusieurs VLAN sur un même câble, la configuration des ports d'accès et des trunks, et les pièges de sécurité associés. La communication entre VLAN, qui exige un équipement de niveau 3, fait l'objet du chapitre m08-c03.</p>

<h2>1. Le principe du VLAN</h2>
<h3>Un domaine de diffusion par VLAN</h3>
<p>Un VLAN est un ensemble de ports de commutateurs qui forment ensemble un domaine de diffusion, indépendamment de leur emplacement physique. Le commutateur tient compte du VLAN dans chacune de ses décisions (m07-c01) : il apprend les adresses MAC <strong>par VLAN</strong>, et il n'inonde une diffusion ou un unicast inconnu que sur les ports <strong>du même VLAN</strong>. Deux postes branchés sur le même commutateur, mais dans deux VLAN différents, ne peuvent pas échanger la moindre trame : tout se passe comme s'ils étaient branchés sur deux commutateurs distincts, sans câble entre eux.</p>
<p>Comme chaque VLAN est un domaine de diffusion, chaque VLAN correspond à un réseau IP distinct. Chez Transports Durand, le troisième octet de l'adresse reprend le numéro du VLAN (m06-c04) :</p>
<table>
  <thead><tr><th>VLAN</th><th>Nom</th><th>Réseau</th><th>Passerelle</th><th>Usage</th></tr></thead>
  <tbody>
    <tr><td>10</td><td>SERVEURS</td><td>10.10.10.0/24</td><td>10.10.10.254</td><td>SRV-DC01, SRV-DC02, SRV-FIC01, SRV-LNX01, SRV-SUP01, SRV-SAV01</td></tr>
    <tr><td>20</td><td>UTILISATEURS</td><td>10.10.20.0/24</td><td>10.10.20.254</td><td>Postes PC-SIE-001 à 040, imprimantes, Wi-Fi interne</td></tr>
    <tr><td>30</td><td>VOIP</td><td>10.10.30.0/24</td><td>10.10.30.254</td><td>Téléphones IP</td></tr>
    <tr><td>40</td><td>WIFI-INVITES</td><td>10.10.40.0/24</td><td>10.10.40.254</td><td>Visiteurs, accès Internet seul</td></tr>
    <tr><td>99</td><td>ADMIN</td><td>10.10.99.0/24</td><td>10.10.99.254</td><td>Administration des équipements, SRV-HV01, postes d'administration</td></tr>
    <tr><td>998</td><td>PARKING</td><td>aucun</td><td>aucune</td><td>Ports inutilisés : VLAN sans issue</td></tr>
    <tr><td>999</td><td>NATIF</td><td>aucun</td><td>aucune</td><td>VLAN natif des trunks, aucun port d'accès</td></tr>
  </tbody>
</table>
<p>Les VLAN 998 et 999 n'ont ni adresse ni passerelle : ce sont des VLAN techniques dont le rôle est expliqué aux sections 3 et 5. Pour passer d'un VLAN à l'autre, un paquet doit être <strong>routé</strong> : la passerelle <code>.254</code> de chaque VLAN est portée par le routeur RT-SIE-01, relié aux commutateurs par un lien qui transporte tous les VLAN (m08-c03). C'est aussi à cet endroit que l'on filtre les flux, par exemple pour interdire au VLAN 40 d'atteindre les serveurs (m08-c05).</p>
<h3>Les bénéfices</h3>
<ul>
  <li><strong>Sécurité</strong> : les invités, les téléphones et les serveurs sont isolés au niveau 2 ; toute communication entre VLAN passe par un point de routage où elle peut être filtrée.</li>
  <li><strong>Performances et stabilité</strong> : chaque domaine de diffusion est plus petit ; une tempête de diffusion ou une boucle reste confinée à un VLAN.</li>
  <li><strong>Souplesse</strong> : l'appartenance à un réseau ne dépend plus du câblage. Un commercial qui change de bureau garde son VLAN : il suffit de configurer le port. Un même commutateur d'étage dessert à la fois des postes, des téléphones et des bornes Wi-Fi.</li>
  <li><strong>Qualité de service</strong> : isoler la voix dans un VLAN dédié facilite sa priorisation.</li>
</ul>
<h3>Numérotation des VLAN</h3>
<p>Un numéro de VLAN tient sur 12 bits, soit 4 096 valeurs ; 0 et 4095 sont réservés, ce qui laisse les VLAN 1 à 4094. Sur les commutateurs Cisco, on distingue la <strong>plage normale</strong> (1 à 1005) et la <strong>plage étendue</strong> (1006 à 4094). Le VLAN 1 existe toujours et ne peut être ni supprimé ni renommé. Les VLAN 1002 à 1005, réservés à des technologies disparues (FDDI, Token Ring), apparaissent dans les sorties mais ne servent pas. Les VLAN de la plage normale sont enregistrés dans le fichier <code>flash:vlan.dat</code>, et non dans la configuration de démarrage (m07-c02).</p>

<h2>2. Créer les VLAN et affecter les ports d'accès</h2>
<h3>Créer et nommer</h3>
<p>Les VLAN se créent en configuration globale. Le nom est facultatif pour le commutateur, mais indispensable pour les humains : il apparaît dans toutes les sorties de vérification.</p>
<pre><code class="lang-cisco">SW-SIE-01(config)# vlan 10
SW-SIE-01(config-vlan)# name SERVEURS
SW-SIE-01(config-vlan)# vlan 20
SW-SIE-01(config-vlan)# name UTILISATEURS
SW-SIE-01(config-vlan)# vlan 30
SW-SIE-01(config-vlan)# name VOIP
SW-SIE-01(config-vlan)# vlan 40
SW-SIE-01(config-vlan)# name WIFI-INVITES
SW-SIE-01(config-vlan)# vlan 99
SW-SIE-01(config-vlan)# name ADMIN
SW-SIE-01(config-vlan)# vlan 998
SW-SIE-01(config-vlan)# name PARKING
SW-SIE-01(config-vlan)# vlan 999
SW-SIE-01(config-vlan)# name NATIF
SW-SIE-01(config-vlan)# end</code></pre>
<p>On peut enchaîner les commandes <code>vlan</code> sans revenir en configuration globale. Le VLAN est réellement créé à la sortie du sous-mode. <strong>Les mêmes VLAN doivent exister sur tous les commutateurs</strong> qui les transportent, y compris un commutateur intermédiaire qui n'a aucun port d'accès dans ce VLAN : un commutateur ne transmet pas sur un trunk les trames d'un VLAN qu'il ne connaît pas.</p>
<h3>Le port d'accès</h3>
<p>Un port d'accès (<em>access port</em>) appartient à un seul VLAN. Il reçoit et émet des trames Ethernet ordinaires, sans étiquette : l'équipement branché (poste, imprimante, serveur) ignore tout du VLAN auquel il appartient. C'est le commutateur qui associe chaque trame reçue au VLAN du port.</p>
<pre><code class="lang-cisco">SW-SIE-01(config)# interface range FastEthernet0/1 - 8
SW-SIE-01(config-if-range)# description Serveur VLAN 10
SW-SIE-01(config-if-range)# switchport mode access
SW-SIE-01(config-if-range)# switchport access vlan 10
SW-SIE-01(config-if-range)# no shutdown
SW-SIE-01(config-if-range)# exit</code></pre>
<p>La commande <code>switchport mode access</code> fixe le rôle du port : il restera un port d'accès quoi que propose l'équipement d'en face (voir DTP, section 4). Si vous affectez un port à un VLAN qui n'existe pas encore, IOS le crée automatiquement avec un nom par défaut (<code>VLAN0020</code> par exemple) et l'affiche par un message ; mieux vaut créer et nommer les VLAN d'abord.</p>
<div class="callout warn"><strong>Piège</strong><p>Supprimer un VLAN (<code>no vlan 20</code>) ne renvoie pas ses ports dans le VLAN 1 : ils restent affectés à un VLAN inexistant et deviennent <strong>inactifs</strong>. Ils disparaissent même de la sortie de <code>show vlan brief</code>. Tous les postes concernés perdent le réseau. Avant de supprimer un VLAN, réaffectez ses ports.</p></div>
<h3>Le VLAN voix</h3>
<p>Dans la plupart des bureaux, un seul câble arrive au poste de travail : il est branché sur le téléphone IP, et le PC est branché sur le petit commutateur intégré au téléphone. Le port du commutateur doit alors transporter deux VLAN : le VLAN des données (20) et le VLAN de la voix (30). Cisco propose pour cela le <strong>VLAN voix</strong> (<em>voice VLAN</em>) :</p>
<pre><code class="lang-cisco">SW-SIE-02(config)# interface range FastEthernet0/1 - 20
SW-SIE-02(config-if-range)# switchport mode access
SW-SIE-02(config-if-range)# switchport access vlan 20
SW-SIE-02(config-if-range)# switchport voice vlan 30
SW-SIE-02(config-if-range)# exit</code></pre>
<p>Le port reste un port d'accès. Le commutateur annonce le VLAN voix au téléphone par un protocole de découverte (CDP pour les téléphones Cisco, LLDP-MED pour la plupart des autres constructeurs). Le téléphone envoie alors sa voix étiquetée dans le VLAN 30, tandis que le PC continue d'émettre des trames sans étiquette, rangées dans le VLAN 20. Le téléphone obtient son adresse dans <code>10.10.30.0/24</code>, le PC dans <code>10.10.20.0/24</code>.</p>
<h3>Vérifier : show vlan brief</h3>
<pre class="terminal">SW-SIE-01# show vlan brief

VLAN Name                             Status    Ports
---- -------------------------------- --------- -------------------------------
1    default                          active
10   SERVEURS                         active    Fa0/1, Fa0/2, Fa0/3, Fa0/4
                                                Fa0/5, Fa0/6, Fa0/7, Fa0/8
20   UTILISATEURS                     active
30   VOIP                             active
40   WIFI-INVITES                     active
99   ADMIN                            active    Fa0/11, Fa0/12
998  PARKING                          active    Fa0/13, Fa0/14, Fa0/15, Fa0/16
                                                Fa0/17, Fa0/18, Fa0/19, Fa0/20
                                                Fa0/21, Fa0/22, Fa0/23
999  NATIF                            active
1002 fddi-default                     act/unsup
1003 token-ring-default               act/unsup
1004 fddinet-default                  act/unsup
1005 trnet-default                    act/unsup</pre>
<p>Exemple représentatif, relevé sur SW-SIE-01 une fois le chapitre terminé. Les ports d'accès apparaissent dans la colonne de leur VLAN. Les ports trunk (<code>Fa0/9</code>, <code>Fa0/10</code>, <code>Fa0/24</code>, <code>Gi0/1</code>, <code>Gi0/2</code>) n'y figurent <strong>pas</strong> : ils appartiennent à plusieurs VLAN et se vérifient avec <code>show interfaces trunk</code>. Les VLAN 20, 30 et 40 n'ont aucun port d'accès sur SW-SIE-01, mais ils doivent y exister, car SW-SIE-01 les transporte entre les commutateurs d'étage et le routeur.</p>

<h2>3. La norme 802.1Q et les liens trunk</h2>
<h3>Transporter plusieurs VLAN sur un câble</h3>
<p>Entre SW-SIE-01 et SW-SIE-02 circulent des trames de cinq VLAN. Tirer un câble par VLAN serait absurde. On utilise un seul lien, appelé <strong>trunk</strong> (on dit aussi lien d'agrégation de VLAN ou lien étiqueté), sur lequel chaque trame porte une <strong>étiquette</strong> (<em>tag</em>) indiquant son VLAN. La norme qui définit cette étiquette est l'IEEE 802.1Q, utilisée par tous les constructeurs. Le protocole propriétaire ISL de Cisco, qui encapsulait entièrement la trame, est obsolète ; le Catalyst 2960 ne le connaît même pas.</p>
<h3>L'étiquette 802.1Q</h3>
<p>L'étiquette est un champ de 4 octets inséré dans la trame Ethernet, entre l'adresse MAC source et le champ EtherType (m05-c04) :</p>
<figure class="schema">
  <svg viewBox="0 0 640 260" role="img" aria-label="Trame Ethernet étiquetée 802.1Q : adresses, étiquette de 4 octets composée du TPID 0x8100, de la priorité, du bit DEI et du VLAN ID sur 12 bits, puis EtherType, données et FCS">
    <text class="s-title" x="320" y="22" text-anchor="middle">Trame Ethernet étiquetée 802.1Q</text>
    <rect class="s-box" x="20" y="40" width="90" height="50"/>
    <text class="s-small" x="65" y="62" text-anchor="middle">MAC dest.</text>
    <text class="s-small" x="65" y="80" text-anchor="middle">6 octets</text>
    <rect class="s-box" x="110" y="40" width="90" height="50"/>
    <text class="s-small" x="155" y="62" text-anchor="middle">MAC source</text>
    <text class="s-small" x="155" y="80" text-anchor="middle">6 octets</text>
    <rect class="s-warm" x="200" y="40" width="110" height="50"/>
    <text class="s-text" x="255" y="62" text-anchor="middle">Étiquette</text>
    <text class="s-small" x="255" y="80" text-anchor="middle">4 octets</text>
    <rect class="s-box" x="310" y="40" width="80" height="50"/>
    <text class="s-small" x="350" y="62" text-anchor="middle">EtherType</text>
    <text class="s-small" x="350" y="80" text-anchor="middle">2 octets</text>
    <rect class="s-box" x="390" y="40" width="150" height="50"/>
    <text class="s-small" x="465" y="62" text-anchor="middle">Données</text>
    <text class="s-small" x="465" y="80" text-anchor="middle">46 à 1 500 octets</text>
    <rect class="s-box" x="540" y="40" width="80" height="50"/>
    <text class="s-small" x="580" y="62" text-anchor="middle">FCS</text>
    <text class="s-small" x="580" y="80" text-anchor="middle">4 octets</text>
    <path class="s-line-accent" d="M200 90 L60 150 M310 90 L600 150"/>
    <rect class="s-accent" x="40" y="150" width="200" height="56"/>
    <text class="s-text" x="140" y="174" text-anchor="middle">TPID = 0x8100</text>
    <text class="s-small" x="140" y="194" text-anchor="middle">16 bits : « trame étiquetée »</text>
    <rect class="s-ok" x="240" y="150" width="110" height="56"/>
    <text class="s-text" x="295" y="174" text-anchor="middle">PCP</text>
    <text class="s-small" x="295" y="194" text-anchor="middle">3 bits : priorité</text>
    <rect class="s-ok" x="350" y="150" width="70" height="56"/>
    <text class="s-text" x="385" y="174" text-anchor="middle">DEI</text>
    <text class="s-small" x="385" y="194" text-anchor="middle">1 bit</text>
    <rect class="s-warm" x="420" y="150" width="180" height="56"/>
    <text class="s-text" x="510" y="174" text-anchor="middle">VLAN ID (VID)</text>
    <text class="s-small" x="510" y="194" text-anchor="middle">12 bits : 1 à 4094</text>
    <text class="s-small" x="320" y="236" text-anchor="middle">Taille maximale de la trame : 1 518 octets sans étiquette, 1 522 octets avec</text>
  </svg>
  <figcaption>L'étiquette 802.1Q s'insère après l'adresse MAC source. Le commutateur qui l'ajoute ou la retire recalcule la somme de contrôle (FCS).</figcaption>
</figure>
<ul>
  <li><strong>TPID</strong> (<em>Tag Protocol Identifier</em>) vaut <code>0x8100</code>, à l'emplacement où l'on attendrait l'EtherType : c'est ainsi qu'un équipement reconnaît une trame étiquetée.</li>
  <li><strong>PCP</strong> (<em>Priority Code Point</em>, norme 802.1p) code une priorité de 0 à 7, utilisée par la qualité de service ; la voix reçoit habituellement la priorité 5.</li>
  <li><strong>DEI</strong> (<em>Drop Eligible Indicator</em>) signale une trame à éliminer en priorité en cas de congestion.</li>
  <li><strong>VID</strong> (<em>VLAN Identifier</em>), sur 12 bits, est le numéro du VLAN.</li>
</ul>
<p>Retenez le parcours d'une trame : le poste émet une trame ordinaire ; le commutateur d'accès l'associe au VLAN du port ; s'il doit l'envoyer sur un trunk, il <strong>ajoute</strong> l'étiquette ; le commutateur suivant lit l'étiquette, sait à quel VLAN appartient la trame et, s'il la remet sur un port d'accès, il <strong>retire</strong> l'étiquette. Les postes ne voient jamais d'étiquette.</p>
<pre class="schema">
 PC-SIE-012 (VLAN 20)                   SRV-FIC01 (VLAN 10)
   │ trame sans étiquette                  ▲ sans étiquette
   ▼                                       │
 SW-SIE-02 Fa0/12 (accès 20)       SW-SIE-01 Fa0/3 (accès 10)
   │                                       ▲
   │ Gi0/1 trunk : VID 20                  │ retire l'étiquette 10
   ▼                                       │
 SW-SIE-01 Gi0/1 ──► Fa0/24 trunk ══ VID 20 ══► RT-SIE-01 G0/0.20
                     Fa0/24 trunk ◄═ VID 10 ═══ RT-SIE-01 G0/0.10
                     (routage du VLAN 20 vers le VLAN 10)
</pre>
<p>Ce schéma montre pourquoi un poste du VLAN 20 ne joint un serveur du VLAN 10 qu'en passant par le routeur : la trame monte étiquetée 20 jusqu'à RT-SIE-01, qui route le paquet et le renvoie étiqueté 10. La configuration côté routeur (sous-interfaces, « routeur sur un bâton ») est l'objet du chapitre m08-c03.</p>
<h3>Le VLAN natif</h3>
<p>La norme 802.1Q prévoit qu'un trunk puisse aussi transporter des trames <strong>sans étiquette</strong> : elles sont rangées dans le <strong>VLAN natif</strong> du port. Par défaut, le VLAN natif est le VLAN 1. Ce mécanisme assurait la compatibilité avec d'anciens équipements ; il a deux conséquences :</p>
<ul>
  <li>le VLAN natif doit être <strong>identique aux deux extrémités</strong> du trunk. Sinon, une trame sans étiquette émise dans le VLAN natif d'un côté arrive dans un autre VLAN de l'autre côté : deux VLAN se retrouvent fusionnés, et le trafic part là où il ne devrait pas. Les commutateurs Cisco détectent la discordance grâce à CDP et la signalent dans le journal ;</li>
  <li>le VLAN natif est une faiblesse de sécurité exploitée par l'attaque par double étiquetage (section 6). La bonne pratique est donc de choisir comme VLAN natif un VLAN <strong>dédié et inutilisé</strong>, auquel aucun port d'accès n'appartient : chez Transports Durand, le VLAN 999 NATIF.</li>
</ul>
<pre class="terminal">%CDP-4-NATIVE_VLAN_MISMATCH: Native VLAN mismatch discovered on GigabitEthernet0/1 (999), with SW-SIE-02 GigabitEthernet0/1 (1).</pre>
<p>Ce message (exemple représentatif) se lit ainsi : le port local <code>Gi0/1</code> a pour VLAN natif 999, mais le voisin SW-SIE-02 utilise le VLAN 1 sur son port <code>Gi0/1</code>. Il apparaît typiquement pendant la reconfiguration d'un trunk, entre la modification du premier et du second commutateur. Selon les versions, Spanning Tree peut aussi bloquer le port tant que la discordance persiste.</p>

<h2>4. Configurer un trunk</h2>
<h3>La configuration recommandée</h3>
<p>Voici la configuration des deux liens montants de SW-SIE-01, vers SW-SIE-02 (<code>Gi0/1</code>) et SW-SIE-03 (<code>Gi0/2</code>) :</p>
<pre><code class="lang-cisco">SW-SIE-01(config)# interface range GigabitEthernet0/1 - 2
SW-SIE-01(config-if-range)# switchport mode trunk
SW-SIE-01(config-if-range)# switchport trunk native vlan 999
SW-SIE-01(config-if-range)# switchport trunk allowed vlan 10,20,30,40,99
SW-SIE-01(config-if-range)# switchport nonegotiate
SW-SIE-01(config-if-range)# exit</code></pre>
<ul>
  <li><code>switchport mode trunk</code> place le port en trunk permanent. Sur certains commutateurs qui prennent aussi en charge l'ancien protocole ISL (le Catalyst 3560, par exemple), il faut d'abord préciser <code>switchport trunk encapsulation dot1q</code> ; le 2960 ne connaît que 802.1Q et refuse cette commande.</li>
  <li><code>switchport trunk native vlan 999</code> remplace le VLAN natif par défaut (1) par le VLAN dédié.</li>
  <li><code>switchport trunk allowed vlan</code> limite les VLAN transportés. Par défaut, un trunk transporte <strong>tous</strong> les VLAN (1 à 4094) : une diffusion d'un VLAN qui n'a rien à faire à l'étage y serait quand même inondée. N'autoriser que les VLAN nécessaires réduit le trafic inutile et la surface d'attaque.</li>
  <li><code>switchport nonegotiate</code> désactive l'envoi des messages DTP (voir ci-dessous). Elle n'a de sens que si <strong>les deux extrémités</strong> sont configurées en trunk statique.</li>
</ul>
<p>Remarquez que le VLAN natif 999 ne figure pas dans la liste des VLAN autorisés : les trames de données sans étiquette ne sont donc transportées dans aucun VLAN sur ces trunks, ce qui renforce l'étanchéité. Les protocoles de contrôle entre commutateurs (CDP, Spanning Tree) continuent de fonctionner.</p>
<p>La même configuration est appliquée à l'autre extrémité de chaque lien : <code>Gi0/1</code> de SW-SIE-02, <code>Gi0/1</code> de SW-SIE-03, ainsi qu'au lien de secours <code>Fa0/24</code> entre SW-SIE-02 et SW-SIE-03. Le port <code>Fa0/24</code> de SW-SIE-01, vers le routeur RT-SIE-01, reçoit la même liste de VLAN. Les deux ports <code>Fa0/9</code> et <code>Fa0/10</code> vers l'hyperviseur SRV-HV01 sont des trunks limités aux VLAN 10 et 99, ceux dont ont besoin les machines virtuelles et l'administration de l'hôte (m11-c03).</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Quand vous administrez à distance un commutateur joignable uniquement par le trunk que vous modifiez, configurez d'abord l'extrémité <strong>la plus éloignée</strong> (le commutateur d'étage), puis l'extrémité proche. Dans l'ordre inverse, vous risquez de couper le lien par lequel passe votre session SSH avant d'avoir pu atteindre l'autre commutateur. Et commencez par <code>reload in 10</code> (m07-c02).</p></div>
<h3>Modifier la liste des VLAN autorisés</h3>
<p>La commande <code>switchport trunk allowed vlan</code> suivie d'une liste <strong>remplace</strong> la liste existante. Pour la modifier, on utilise des mots-clés :</p>
<table>
  <thead><tr><th>Commande</th><th>Effet</th></tr></thead>
  <tbody>
    <tr><td><code>switchport trunk allowed vlan 10,20,30</code></td><td>Remplace la liste : seuls 10, 20 et 30 passent</td></tr>
    <tr><td><code>switchport trunk allowed vlan add 40</code></td><td>Ajoute le VLAN 40 à la liste existante</td></tr>
    <tr><td><code>switchport trunk allowed vlan remove 30</code></td><td>Retire le VLAN 30 de la liste</td></tr>
    <tr><td><code>switchport trunk allowed vlan except 40</code></td><td>Tous les VLAN sauf le 40</td></tr>
    <tr><td><code>switchport trunk allowed vlan all</code> ou <code>none</code></td><td>Tous les VLAN, ou aucun</td></tr>
  </tbody>
</table>
<div class="callout cas"><strong>Cas réel</strong><p>Transports Durand installe deux nouvelles bornes Wi-Fi au premier étage, desservi par SW-SIE-03 ; le lien de secours entre SW-SIE-02 et SW-SIE-03 n'est pas encore posé. Le VLAN 40 n'était pas encore autorisé sur le trunk qui relie SW-SIE-01 à ce commutateur. Le technicien se connecte à SW-SIE-01 et saisit, sur <code>Gi0/2</code>, <code>switchport trunk allowed vlan 40</code>. Instantanément, sa session SSH se fige, les téléphones de l'étage se mettent à redémarrer et les postes perdent leurs lecteurs réseau : la liste autorisée ne contient plus que le VLAN 40, et les VLAN 20, 30 et 99 ne passent plus. Faute d'avoir programmé un <code>reload in 10</code>, il doit descendre en salle serveurs, se connecter en console et corriger par <code>switchport trunk allowed vlan add 10,20,30,99</code>. L'interruption a duré vingt minutes. La commande correcte était <code>switchport trunk allowed vlan add 40</code> ; depuis, la procédure interne de modification d'un trunk impose le mot-clé <code>add</code> et un redémarrage programmé.</p></div>
<h3>DTP : la négociation automatique des trunks</h3>
<p>Les commutateurs Cisco disposent d'un protocole propriétaire, DTP (<em>Dynamic Trunking Protocol</em>), qui permet à deux ports voisins de décider seuls de former un trunk. Un port de commutateur peut se trouver dans l'un des modes suivants :</p>
<ul>
  <li><code>switchport mode access</code> : accès permanent, jamais de trunk ;</li>
  <li><code>switchport mode trunk</code> : trunk permanent ; le port envoie des messages DTP, sauf si <code>switchport nonegotiate</code> est configuré ;</li>
  <li><code>switchport mode dynamic desirable</code> : le port propose activement de former un trunk ;</li>
  <li><code>switchport mode dynamic auto</code> : le port accepte de former un trunk si le voisin le propose, mais ne le propose pas lui-même. C'est le mode par défaut des ports d'un 2960 avec les versions d'IOS courantes (des versions plus anciennes utilisaient <em>dynamic desirable</em>).</li>
</ul>
<table>
  <thead><tr><th>Port A / Port B</th><th>dynamic auto</th><th>dynamic desirable</th><th>trunk</th><th>access</th></tr></thead>
  <tbody>
    <tr><td><strong>dynamic auto</strong></td><td>accès</td><td>trunk</td><td>trunk</td><td>accès</td></tr>
    <tr><td><strong>dynamic desirable</strong></td><td>trunk</td><td>trunk</td><td>trunk</td><td>accès</td></tr>
    <tr><td><strong>trunk</strong></td><td>trunk</td><td>trunk</td><td>trunk</td><td>incohérent</td></tr>
    <tr><td><strong>access</strong></td><td>accès</td><td>accès</td><td>incohérent</td><td>accès</td></tr>
  </tbody>
</table>
<p>Deux lignes méritent l'attention. Deux ports laissés en <em>dynamic auto</em>, la configuration par défaut, ne forment <strong>pas</strong> de trunk : relier deux 2960 neufs donne un simple lien d'accès dans le VLAN 1, source de confusion en TP. Et un port en trunk face à un port en accès donne un lien incohérent : un côté étiquette, l'autre non, et le trafic ne passe que très partiellement.</p>
<p>Laisser DTP actif est dangereux : un port d'accès resté en <em>dynamic auto</em> accepte de devenir trunk si l'équipement branché le lui propose. C'est l'attaque par usurpation de commutateur (section 6). La règle est donc : <strong>aucun port en mode dynamique</strong>. Les ports d'accès sont configurés en <code>switchport mode access</code>, les trunks en <code>switchport mode trunk</code> avec <code>switchport nonegotiate</code> aux deux extrémités.</p>
<div class="callout warn"><strong>Piège</strong><p>Si un côté est en <code>switchport mode trunk</code> avec <code>switchport nonegotiate</code> et que l'autre est resté en <em>dynamic auto</em>, le second ne reçoit aucune proposition et reste en accès : le lien est incohérent. Configurez toujours les deux extrémités d'un trunk de façon explicite et identique.</p></div>
<h3>Vérifier : show interfaces trunk</h3>
<pre class="terminal">SW-SIE-01# show interfaces trunk

Port        Mode             Encapsulation  Status        Native vlan
Fa0/9       on               802.1q         trunking      999
Fa0/10      on               802.1q         trunking      999
Fa0/24      on               802.1q         trunking      999
Gi0/1       on               802.1q         trunking      999
Gi0/2       on               802.1q         trunking      999

Port        Vlans allowed on trunk
Fa0/9       10,99
Fa0/10      10,99
Fa0/24      10,20,30,40,99
Gi0/1       10,20,30,40,99
Gi0/2       10,20,30,40,99

Port        Vlans allowed and active in management domain
Fa0/9       10,99
Fa0/10      10,99
Fa0/24      10,20,30,40,99
Gi0/1       10,20,30,40,99
Gi0/2       10,20,30,40,99

Port        Vlans in spanning tree forwarding state and not pruned
Fa0/9       10,99
Fa0/10      10,99
Fa0/24      10,20,30,40,99
Gi0/1       10,20,30,40,99
Gi0/2       10,20,30,40,99</pre>
<p>Exemple représentatif. Cette sortie se lit en quatre blocs :</p>
<ol>
  <li>le mode (<em>on</em> pour un trunk statique, <em>desirable</em> ou <em>auto</em> pour un trunk négocié), l'encapsulation, l'état et le VLAN natif. Un port absent de cette sortie n'est <strong>pas</strong> un trunk ;</li>
  <li>les VLAN autorisés par la configuration ;</li>
  <li>parmi eux, ceux qui <strong>existent</strong> sur ce commutateur. Un VLAN autorisé mais absent de ce bloc n'a pas été créé localement : c'est la panne du commutateur intermédiaire évoquée à la section 2 ;</li>
  <li>parmi ces derniers, ceux que Spanning Tree laisse passer sur ce port (m07-c04). Un VLAN qui manque ici est bloqué par Spanning Tree sur ce lien, ce qui est normal sur un lien redondant.</li>
</ol>
<p>Pour le détail d'un port, <code>show interfaces switchport</code> est la commande de référence (exemple représentatif, extrait) :</p>
<pre class="terminal">SW-SIE-02# show interfaces FastEthernet0/12 switchport
Name: Fa0/12
Switchport: Enabled
Administrative Mode: static access
Operational Mode: static access
Administrative Trunking Encapsulation: dot1q
Operational Trunking Encapsulation: native
Negotiation of Trunking: Off
Access Mode VLAN: 20 (UTILISATEURS)
Trunking Native Mode VLAN: 1 (default)
Voice VLAN: 30 (VOIP)</pre>
<p>On y lit le mode configuré (<em>Administrative Mode</em>) et le mode effectif (<em>Operational Mode</em>), l'état de la négociation, le VLAN d'accès et le VLAN voix. Un port en <em>dynamic auto</em> afficherait ici <em>Administrative Mode: dynamic auto</em> : c'est le signe d'un port oublié lors de la configuration.</p>

<h2>5. Les bonnes pratiques de conception</h2>
<h3>Ne pas utiliser le VLAN 1</h3>
<p>Le VLAN 1 est à la fois le VLAN de tous les ports non configurés, le VLAN natif par défaut de tous les trunks et le VLAN auquel sont associés plusieurs protocoles de contrôle de Cisco (CDP, VTP, DTP). Il ne peut pas être supprimé. Y placer des utilisateurs ou l'administration revient à mélanger le trafic sensible avec tout ce qui se branche sur un port oublié. Chez Transports Durand :</p>
<ul>
  <li>aucun port d'accès n'est laissé dans le VLAN 1 ;</li>
  <li>l'administration est dans le VLAN 99, et l'interface <code>Vlan1</code> est désactivée (m07-c02) ;</li>
  <li>le VLAN 1 n'est pas dans la liste des VLAN autorisés des trunks. Les protocoles de contrôle continuent de fonctionner : le retrait du VLAN 1 de cette liste ne les empêche pas de circuler.</li>
</ul>
<h3>Le VLAN parking pour les ports inutilisés</h3>
<p>Au chapitre m07-c02, les ports inutilisés ont été désactivés. On les place en plus dans le VLAN 998 PARKING, qui n'existe que sur les commutateurs, n'a ni adresse ni passerelle et n'est autorisé sur aucun trunk. Un port réactivé par erreur ne mène donc nulle part.</p>
<pre><code class="lang-cisco">SW-SIE-02(config)# interface range FastEthernet0/21 - 23 , GigabitEthernet0/2
SW-SIE-02(config-if-range)# switchport mode access
SW-SIE-02(config-if-range)# switchport access vlan 998
SW-SIE-02(config-if-range)# description INUTILISE
SW-SIE-02(config-if-range)# shutdown
SW-SIE-02(config-if-range)# end</code></pre>
<h3>La table d'affectation des ports</h3>
<p>Le tableau suivant est la référence de la maquette pour la suite du module et pour son projet. Toute modification du câblage doit y être reportée.</p>
<table>
  <thead><tr><th>Commutateur</th><th>Ports</th><th>Mode</th><th>VLAN</th><th>Raccordement</th></tr></thead>
  <tbody>
    <tr><td>SW-SIE-01 (10.10.99.1)</td><td>Fa0/1 à Fa0/8</td><td>accès</td><td>10</td><td>Serveurs</td></tr>
    <tr><td>SW-SIE-01</td><td>Fa0/9, Fa0/10</td><td>trunk</td><td>10, 99 (natif 999)</td><td>SRV-HV01 (deux cartes)</td></tr>
    <tr><td>SW-SIE-01</td><td>Fa0/11, Fa0/12</td><td>accès</td><td>99</td><td>BMC de SRV-HV01 (10.10.99.21), poste d'administration (10.10.99.12)</td></tr>
    <tr><td>SW-SIE-01</td><td>Fa0/13 à Fa0/23</td><td>accès, désactivés</td><td>998</td><td>Inutilisés</td></tr>
    <tr><td>SW-SIE-01</td><td>Fa0/24</td><td>trunk</td><td>10, 20, 30, 40, 99 (natif 999)</td><td>RT-SIE-01 G0/0 (m08-c03)</td></tr>
    <tr><td>SW-SIE-01</td><td>Gi0/1 ; Gi0/2</td><td>trunk</td><td>10, 20, 30, 40, 99 (natif 999)</td><td>SW-SIE-02 Gi0/1 ; SW-SIE-03 Gi0/1</td></tr>
    <tr><td>SW-SIE-02 (10.10.99.2)</td><td>Fa0/1 à Fa0/20</td><td>accès + voix</td><td>20, voix 30</td><td>Postes et téléphones (Fa0/14 : bureau 2.14, prise B)</td></tr>
    <tr><td>SW-SIE-02</td><td>Fa0/21 à Fa0/23, Gi0/2</td><td>accès, désactivés</td><td>998</td><td>Inutilisés (Fa0/23 réservé pour m07-c05)</td></tr>
    <tr><td>SW-SIE-02</td><td>Fa0/24</td><td>trunk</td><td>10, 20, 30, 40, 99 (natif 999)</td><td>SW-SIE-03 Fa0/24 (secours)</td></tr>
    <tr><td>SW-SIE-02</td><td>Gi0/1</td><td>trunk</td><td>10, 20, 30, 40, 99 (natif 999)</td><td>SW-SIE-01 Gi0/1</td></tr>
    <tr><td>SW-SIE-03 (10.10.99.3)</td><td>Fa0/1 à Fa0/16</td><td>accès + voix</td><td>20, voix 30</td><td>Postes et téléphones</td></tr>
    <tr><td>SW-SIE-03</td><td>Fa0/17 à Fa0/20</td><td>trunk</td><td>20, 40 (natif 999)</td><td>Bornes Wi-Fi : SSID interne (VLAN 20) et invités (VLAN 40)</td></tr>
    <tr><td>SW-SIE-03</td><td>Fa0/21 à Fa0/23, Gi0/2</td><td>accès, désactivés</td><td>998</td><td>Inutilisés (Fa0/23 réservé pour m07-c05)</td></tr>
    <tr><td>SW-SIE-03</td><td>Fa0/24 ; Gi0/1</td><td>trunk</td><td>10, 20, 30, 40, 99 (natif 999)</td><td>SW-SIE-02 Fa0/24 ; SW-SIE-01 Gi0/2</td></tr>
  </tbody>
</table>
<p>Les bornes Wi-Fi diffusent deux réseaux sans fil, chacun associé à un VLAN : elles sont donc raccordées par des trunks, et elles étiquettent elles-mêmes leur trafic d'administration dans le VLAN 40, où le plan d'adressage leur réserve les adresses <code>.1</code> à <code>.9</code> (m06-c04). Ce choix rend leur interface d'administration visible depuis le réseau des visiteurs : le filtrage (m08-c05) doit interdire au VLAN 40 de joindre ces adresses, et une installation plus exigeante administre les bornes dans le VLAN 99 (en ajoutant ce VLAN aux trunks Fa0/17 à Fa0/20). La configuration des bornes dépend de leur constructeur ; elle sort du cadre de ce chapitre.</p>
<h3>VTP : le mode transparent</h3>
<p>VTP (<em>VLAN Trunking Protocol</em>) est un protocole propriétaire de Cisco qui propage la liste des VLAN d'un commutateur « serveur » vers des commutateurs « clients » par les trunks, pour éviter de créer les VLAN sur chaque équipement. Chaque modification incrémente un <strong>numéro de révision</strong>, et un commutateur adopte toute base de VLAN de même domaine VTP portant un numéro de révision supérieur au sien. Les modes sont <em>server</em> (mode par défaut, création et propagation), <em>client</em> (application de ce qui est reçu, aucune création locale) et <em>transparent</em> (aucune participation : le commutateur gère ses propres VLAN et relaie simplement les annonces des autres). Les versions récentes proposent aussi un mode <em>off</em>.</p>
<p>Le danger est bien connu : un commutateur ayant servi en laboratoire, avec le même nom de domaine VTP et un numéro de révision plus élevé, peut écraser la base de VLAN de tout le réseau dès son branchement. Dans une PME qui compte trois commutateurs, le gain de VTP est nul et le risque est réel : on le neutralise.</p>
<pre><code class="lang-cisco">SW-SIE-01(config)# vtp mode transparent
SW-SIE-01(config)# end
SW-SIE-01# show vtp status</code></pre>
<p>En mode transparent, les VLAN apparaissent aussi dans la configuration en cours (<code>show running-config</code>) et sont donc sauvegardés avec elle, ce qui simplifie l'archivage et la remise en état d'un commutateur.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Un cabinet d'expertise comptable de trente personnes remplace un commutateur d'étage tombé en panne par un modèle de secours récupéré au service informatique, qui avait servi à des essais. Quelques secondes après le branchement du trunk, tous les postes du cabinet perdent le réseau. Le commutateur de secours était en mode VTP serveur, dans le même domaine VTP que la production, avec un numéro de révision plus élevé et une base ne contenant que le VLAN 1 : tous les commutateurs l'ont adoptée, leurs VLAN ont disparu et leurs ports sont devenus inactifs. Il faut recréer les VLAN à la main sur le commutateur principal, à partir d'une ancienne sauvegarde de configuration. Depuis, tous les commutateurs du cabinet sont en mode VTP transparent, et tout équipement de secours est remis à zéro (<code>erase startup-config</code>, <code>delete flash:vlan.dat</code>) avant d'être raccordé.</p></div>

<h2>6. Les attaques par saut de VLAN</h2>
<p>Le saut de VLAN (<em>VLAN hopping</em>) désigne les techniques qui permettent à un attaquant branché dans un VLAN d'envoyer du trafic dans un autre VLAN sans passer par le routeur. Deux techniques sont classiques ; toutes deux sont neutralisées par les bonnes pratiques précédentes.</p>
<h3>L'usurpation de commutateur</h3>
<p>L'attaquant branche sur une prise murale une machine qui parle DTP et se présente comme un commutateur proposant un trunk. Si le port est resté en mode dynamique, il accepte : l'attaquant dispose d'un trunk et peut émettre et recevoir dans <strong>tous</strong> les VLAN autorisés. La parade : tous les ports d'accès en <code>switchport mode access</code>, qui ne deviennent jamais trunk, et les ports inutilisés désactivés.</p>
<h3>Le double étiquetage</h3>
<p>L'attaquant, branché sur un port d'accès appartenant au VLAN natif des trunks, émet une trame portant deux étiquettes : la première avec le VLAN natif, la seconde avec le VLAN visé (10, par exemple). Le premier commutateur retire la première étiquette, qui correspond au VLAN du port, puis envoie la trame sur le trunk ; comme elle appartient au VLAN natif, elle part sans étiquette supplémentaire. Le commutateur suivant lit alors la seconde étiquette et livre la trame dans le VLAN 10. L'attaque ne fonctionne que dans un sens (la réponse ne revient pas), mais elle suffit pour certaines attaques par déni de service. La parade : un VLAN natif auquel aucun port d'accès n'appartient (le VLAN 999), de sorte que l'attaquant ne puisse jamais s'y trouver. Sur certains équipements réels, la commande globale <code>vlan dot1q tag native</code> impose en plus l'étiquetage du VLAN natif ; elle n'est pas disponible partout, et Packet Tracer ne la prend pas nécessairement en charge.</p>
<div class="callout info"><strong>À savoir</strong><p>Le VLAN isole au niveau 2, mais il n'est pas une frontière de sécurité absolue. La protection d'un réseau repose sur plusieurs couches : VLAN, filtrage entre VLAN par des ACL (m08-c05) ou par le pare-feu (m13-c03), sécurité des ports (m07-c05) et, dans les environnements exigeants, authentification des équipements avant l'accès au réseau (802.1X).</p></div>

<h2>7. Dépanner les VLAN</h2>
<p>Les pannes de VLAN produisent presque toujours le même symptôme : un équipement n'obtient pas d'adresse ou ne joint pas ce qu'il devrait joindre. La méthode consiste à suivre le chemin de la trame :</p>
<ol>
  <li><strong>Le port d'accès est-il dans le bon VLAN ?</strong> <code>show interfaces status</code> ou <code>show vlan brief</code>. Un poste du service Comptabilité branché sur un port du VLAN 40 reçoit une adresse en <code>10.10.40.0/24</code> et n'accède qu'à Internet (m15-c02).</li>
  <li><strong>Le VLAN existe-t-il sur chaque commutateur du chemin ?</strong> <code>show vlan brief</code> sur chacun ; un VLAN absent apparaît comme autorisé mais pas actif dans <code>show interfaces trunk</code>.</li>
  <li><strong>Les trunks sont-ils formés ?</strong> <code>show interfaces trunk</code> des deux côtés : un port absent de la sortie n'est pas un trunk (problème de mode ou de DTP).</li>
  <li><strong>Le VLAN est-il autorisé sur chaque trunk du chemin ?</strong> Deuxième bloc de <code>show interfaces trunk</code>.</li>
  <li><strong>Les VLAN natifs concordent-ils ?</strong> Messages <code>NATIVE_VLAN_MISMATCH</code> dans <code>show logging</code>.</li>
  <li><strong>La passerelle du VLAN répond-elle ?</strong> Si tout le niveau 2 est correct, le problème est au niveau 3 : sous-interface du routeur, relais DHCP (m09-c05), routage (m08-c03).</li>
</ol>
<p>Pour l'administration des commutateurs eux-mêmes, souvenez-vous qu'une SVI ne monte que si son VLAN compte un port actif : sur SW-SIE-02, l'interface <code>Vlan99</code> est active grâce au trunk <code>Gi0/1</code>, qui transporte le VLAN 99. Si ce VLAN est retiré de tous les trunks du commutateur (Gi0/1 et le lien de secours Fa0/24), le commutateur devient injoignable alors que tous ses postes fonctionnent ; retiré du seul Gi0/1, il reste joignable par le lien de secours après reconvergence de Spanning Tree (m07-c04).</p>

<h2>8. Méthode de segmentation : préparer le projet du module</h2>
<p>Le projet du module m07 vous demande de segmenter le réseau d'une PME sous Packet Tracer. Procédez dans l'ordre suivant, qui est celui d'une intervention réelle :</p>
<ol>
  <li><strong>Inventorier</strong> les équipements et les besoins de chaque service : qui doit parler à qui, quels équipements sont sensibles, quels flux viennent de l'extérieur.</li>
  <li><strong>Définir le plan de VLAN</strong> : numéros, noms, réseaux IP, passerelles, sans oublier les VLAN techniques (administration, parking, natif).</li>
  <li><strong>Établir la table d'affectation des ports</strong> de chaque commutateur, sur le modèle de celle de la section 5.</li>
  <li><strong>Configurer la base</strong> de chaque commutateur (m07-c02), puis passer VTP en mode transparent et créer <strong>tous</strong> les VLAN sur <strong>tous</strong> les commutateurs.</li>
  <li><strong>Configurer les ports d'accès</strong> (mode accès, VLAN, VLAN voix, description) et les ports inutilisés (VLAN parking, désactivés).</li>
  <li><strong>Configurer les trunks</strong> aux deux extrémités : mode trunk, VLAN natif dédié, liste autorisée, DTP désactivé.</li>
  <li><strong>Vérifier</strong> : <code>show vlan brief</code>, <code>show interfaces trunk</code>, <code>show interfaces switchport</code>, ping entre deux postes d'un même VLAN situés sur deux commutateurs différents, et constat qu'un ping entre deux VLAN échoue tant que le routage n'est pas en place (m08-c03).</li>
  <li><strong>Enregistrer et documenter</strong> : <code>copy running-config startup-config</code> sur chaque équipement, schéma, tableaux à jour.</li>
</ol>

<h2>Conclusion</h2>
<p>Le VLAN transforme un ensemble de commutateurs en plusieurs réseaux logiques étanches : chaque VLAN est un domaine de diffusion et un réseau IP. Les ports d'accès appartiennent à un seul VLAN et ne manipulent que des trames ordinaires ; les trunks transportent plusieurs VLAN grâce à l'étiquette 802.1Q de 4 octets, les trames sans étiquette appartenant au VLAN natif. Une configuration professionnelle est explicite et minimale : ports d'accès statiques, trunks statiques avec DTP désactivé, VLAN natif dédié, liste de VLAN autorisés restreinte et modifiée avec <code>add</code>, VLAN 1 inutilisé, ports libres dans un VLAN parking, VTP en mode transparent. En reliant les commutateurs par plusieurs chemins pour la redondance, comme le lien de secours entre SW-SIE-02 et SW-SIE-03, nous avons créé une boucle. Le chapitre m07-c04 explique comment Spanning Tree la rend inoffensive.</p>
`,
  resume: [
    "Un VLAN est un domaine de diffusion logique : le commutateur apprend les adresses et inonde les trames par VLAN, et deux VLAN ne communiquent que par un routeur (m08-c03).",
    "Chaque VLAN correspond à un réseau IP ; chez Transports Durand : 10 SERVEURS, 20 UTILISATEURS, 30 VOIP, 40 WIFI-INVITES, 99 ADMIN, plus 998 PARKING et 999 NATIF.",
    "Les VLAN se créent par vlan n et name, et doivent exister sur tous les commutateurs qui les transportent ; supprimer un VLAN rend ses ports inactifs.",
    "Un port d'accès (switchport mode access, switchport access vlan n) appartient à un seul VLAN ; switchport voice vlan 30 ajoute un VLAN étiqueté pour le téléphone.",
    "L'étiquette 802.1Q de 4 octets (TPID 0x8100, PCP, DEI, VID sur 12 bits) s'insère après l'adresse MAC source ; les VLAN valides vont de 1 à 4094.",
    "Les trames sans étiquette d'un trunk appartiennent au VLAN natif, qui doit être identique aux deux extrémités et dédié (999) pour contrer le double étiquetage.",
    "Un trunk professionnel : switchport mode trunk, switchport trunk native vlan 999, switchport trunk allowed vlan avec la liste utile, switchport nonegotiate, aux deux extrémités.",
    "switchport trunk allowed vlan suivi d'une liste remplace la liste ; on ajoute un VLAN avec le mot-clé add.",
    "DTP négocie les trunks : deux ports en dynamic auto restent en accès ; aucun port ne doit rester en mode dynamique.",
    "Bonnes pratiques : VLAN 1 inutilisé, ports libres désactivés dans le VLAN parking, VTP en mode transparent.",
    "show vlan brief liste les ports d'accès ; show interfaces trunk montre mode, VLAN natif, VLAN autorisés, actifs et non bloqués ; show interfaces switchport détaille un port."
  ],
  glossaire: [
    { terme: "VLAN", definition: "Virtual Local Area Network : ensemble de ports de commutateurs formant un domaine de diffusion distinct, indépendamment de leur emplacement physique." },
    { terme: "Port d'accès", definition: "Port appartenant à un seul VLAN, qui émet et reçoit des trames sans étiquette." },
    { terme: "Trunk", definition: "Lien qui transporte plusieurs VLAN, chaque trame portant une étiquette 802.1Q indiquant son VLAN." },
    { terme: "802.1Q", definition: "Norme IEEE d'étiquetage des trames Ethernet par un champ de 4 octets contenant notamment le numéro de VLAN sur 12 bits." },
    { terme: "TPID", definition: "Tag Protocol Identifier : premier champ de l'étiquette 802.1Q, de valeur 0x8100, qui signale une trame étiquetée." },
    { terme: "VID", definition: "VLAN Identifier : champ de 12 bits de l'étiquette 802.1Q qui contient le numéro du VLAN (1 à 4094)." },
    { terme: "VLAN natif", definition: "VLAN auquel sont rattachées les trames sans étiquette circulant sur un trunk ; VLAN 1 par défaut, à remplacer par un VLAN dédié." },
    { terme: "VLAN voix", definition: "VLAN supplémentaire, étiqueté, associé à un port d'accès pour le trafic d'un téléphone IP, le poste branché derrière restant dans le VLAN de données." },
    { terme: "DTP", definition: "Dynamic Trunking Protocol : protocole Cisco de négociation automatique des trunks, à désactiver par la configuration statique et switchport nonegotiate." },
    { terme: "VTP", definition: "VLAN Trunking Protocol : protocole Cisco de propagation de la base des VLAN entre commutateurs, recommandé en mode transparent dans une PME." },
    { terme: "Numéro de révision VTP", definition: "Compteur incrémenté à chaque modification de la base VTP ; une base de révision supérieure est adoptée par les autres commutateurs du domaine." },
    { terme: "VLAN parking", definition: "VLAN sans adresse ni passerelle, non transporté par les trunks, dans lequel on place les ports inutilisés." },
    { terme: "Saut de VLAN (VLAN hopping)", definition: "Ensemble de techniques d'attaque permettant d'envoyer du trafic dans un autre VLAN sans passer par le routeur : usurpation de commutateur et double étiquetage." },
    { terme: "Double étiquetage", definition: "Attaque consistant à émettre, depuis le VLAN natif, une trame portant deux étiquettes afin qu'elle soit livrée dans le VLAN de la seconde." },
    { terme: "vlan.dat", definition: "Fichier de la mémoire flash d'un commutateur Cisco qui contient la base des VLAN de la plage normale." }
  ],
  videos: [
    { type: "chaine", titre: "Formip", detail: "Chaîne francophone orientée Cisco : rechercher ses vidéos sur les VLAN, les trunks 802.1Q et DTP." },
    { type: "recherche", titre: "VLAN trunk 802.1Q packet tracer configuration", detail: "Configuration pas à pas de VLAN sur deux commutateurs reliés par un trunk, avec vérification par show interfaces trunk." },
    { type: "recherche", titre: "vlan natif 802.1q explication", detail: "Rôle du VLAN natif, discordance entre les deux extrémités et attaque par double étiquetage." },
    { type: "recherche", titre: "DTP dynamic auto desirable switchport nonegotiate", detail: "Tableau des combinaisons de modes DTP et raisons de désactiver la négociation." },
    { type: "recherche", titre: "VTP mode transparent numéro de révision danger", detail: "Fonctionnement de VTP et illustration de l'effacement des VLAN par un commutateur de révision supérieure." }
  ]
});

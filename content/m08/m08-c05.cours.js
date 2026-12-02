COURSE.registerChapter({
  id: "m08-c05",
  objectifs: [
    "Expliquer le traitement d'une liste de contrôle d'accès : ordre des entrées, première correspondance, refus implicite final",
    "Calculer un masque générique pour un réseau, un hôte ou une plage alignée, et utiliser les mots-clés host et any",
    "Écrire des ACL standard, étendues et nommées sur un routeur Cisco et les appliquer avec ip access-group in ou out",
    "Placer une ACL standard près de la destination et une ACL étendue près de la source en justifiant ce choix",
    "Restreindre l'accès d'administration d'un routeur avec access-class sur les lignes vty",
    "Vérifier et modifier une ACL avec show access-lists, show ip interface et les numéros de séquence",
    "Isoler le VLAN des invités et filtrer les flux entre l'agence et le siège de Transports Durand"
  ],
  prerequis: [
    "Chapitre m08-c03 : routage inter-VLAN et sous-interfaces",
    "Chapitre m08-c04 : OSPF (protocole IP 89)",
    "Chapitre m06-c02 : masques, notation CIDR et première approche du masque générique",
    "Chapitre m05-c05 : TCP, UDP et numéros de ports"
  ],
  cours: `
<h2>Introduction : router, puis filtrer</h2>
<p>Les chapitres précédents ont rendu tout le réseau de Transports Durand joignable : chaque VLAN du siège communique avec les autres (m08-c03), et OSPF relie le siège à l'agence (m08-c04). C'était l'objectif, mais ce n'est pas souhaitable sans nuance. Un visiteur connecté au Wi-Fi des invités n'a aucune raison d'atteindre le contrôleur de domaine SRV-DC01 ; un poste de l'agence n'a rien à faire sur le réseau d'administration où se trouve l'hyperviseur. Le routeur, par lequel passent tous ces flux, est le point naturel où les filtrer.</p>
<p>Une <strong>liste de contrôle d'accès</strong> (<em>Access Control List</em>, ACL) est une liste ordonnée de règles qui autorisent (<code>permit</code>) ou refusent (<code>deny</code>) des paquets selon leurs adresses, leur protocole et leurs ports. Sur un routeur Cisco, les ACL servent à filtrer le trafic qui traverse une interface, mais aussi à <strong>désigner</strong> du trafic pour d'autres fonctions : vous en avez déjà rencontré une pour choisir les adresses à traduire par la NAT (m06-c05), et vous en utiliserez une pour protéger l'accès d'administration du routeur.</p>
<p>Une précision essentielle avant de commencer : les ACL d'un routeur sont des filtres <strong>sans état</strong> (<em>stateless</em>). Elles examinent chaque paquet isolément, sans savoir s'il appartient à une connexion déjà autorisée. Un pare-feu comme FW-SIE-01 est au contraire <strong>à états</strong> (<em>stateful</em>) : il suit les connexions et laisse passer automatiquement les réponses. Les ACL ne remplacent donc pas un pare-feu (m13-c03) ; elles le complètent, au plus près des réseaux internes.</p>

<h2>1. Comment une ACL est évaluée</h2>
<h3>Les règles de traitement</h3>
<p>Une ACL est composée d'<strong>entrées</strong> (<em>Access Control Entries</em>, ACE), chacune formée d'une action et de critères. Le routeur l'évalue selon quatre règles qu'il faut connaître par cœur :</p>
<ol>
  <li><strong>Lecture de haut en bas</strong> : les entrées sont examinées dans l'ordre de leurs numéros de séquence.</li>
  <li><strong>Première correspondance</strong> : dès qu'une entrée correspond au paquet, son action est appliquée et l'examen s'arrête. Les entrées suivantes ne sont jamais lues pour ce paquet.</li>
  <li><strong>Refus implicite</strong> : toute ACL se termine par une entrée invisible <code>deny any</code> (pour une ACL étendue, l'équivalent de <code>deny ip any any</code>). Un paquet qui ne correspond à aucune entrée est refusé. Une ACL qui ne contient que des <code>deny</code> refuse donc <strong>tout</strong>.</li>
  <li><strong>Une ACL par interface, par sens et par protocole</strong> : au plus une ACL IPv4 en entrée et une en sortie sur chaque interface ou sous-interface. Appliquer une seconde ACL dans le même sens remplace la première.</li>
</ol>
<figure class="schema">
  <svg viewBox="0 0 680 330" role="img" aria-label="Évaluation d'une ACL : chaque entrée est testée dans l'ordre ; la première qui correspond décide ; sans correspondance, le refus implicite final s'applique">
    <rect class="s-box" x="250" y="10" width="180" height="40" rx="8"/>
    <text class="s-text" x="340" y="35" text-anchor="middle">Paquet à examiner</text>
    <path class="s-line" d="M340 50 V70"/>
    <rect class="s-accent" x="220" y="70" width="240" height="44" rx="8"/>
    <text class="s-text" x="340" y="97" text-anchor="middle">Entrée 10 correspond ?</text>
    <path class="s-line" d="M340 114 V134"/>
    <rect class="s-accent" x="220" y="134" width="240" height="44" rx="8"/>
    <text class="s-text" x="340" y="161" text-anchor="middle">Entrée 20 correspond ?</text>
    <path class="s-line" d="M340 178 V198"/>
    <rect class="s-accent" x="220" y="198" width="240" height="44" rx="8"/>
    <text class="s-text" x="340" y="225" text-anchor="middle">Entrée n correspond ?</text>
    <path class="s-line" d="M340 242 V266"/>
    <rect class="s-warm" x="220" y="266" width="240" height="50" rx="8"/>
    <text class="s-text" x="340" y="288" text-anchor="middle">Refus implicite</text>
    <text class="s-small" x="340" y="305" text-anchor="middle">deny any (invisible)</text>
    <path class="s-line-accent" d="M460 92 H520 M460 156 H520 M460 220 H520"/>
    <rect class="s-ok" x="520" y="120" width="150" height="72" rx="8"/>
    <text class="s-text" x="595" y="148" text-anchor="middle">Appliquer l'action</text>
    <text class="s-small" x="595" y="168" text-anchor="middle">permit ou deny,</text>
    <text class="s-small" x="595" y="183" text-anchor="middle">fin de l'examen</text>
    <text class="s-small" x="490" y="86" text-anchor="middle">oui</text>
    <text class="s-small" x="352" y="128">non</text>
    <text class="s-small" x="352" y="192">non</text>
    <text class="s-small" x="352" y="258">non</text>
    <text class="s-small" x="110" y="160" text-anchor="middle">Ordre : des entrées</text>
    <text class="s-small" x="110" y="176" text-anchor="middle">les plus précises</text>
    <text class="s-small" x="110" y="192" text-anchor="middle">aux plus générales</text>
  </svg>
  <figcaption>La première entrée qui correspond décide du sort du paquet. Une entrée générale placée trop haut masque toutes les entrées plus précises écrites en dessous.</figcaption>
</figure>
<p>Conséquence pratique : <strong>écrivez les entrées des plus précises aux plus générales</strong>. Si une ACL commence par <code>permit ip any any</code>, aucune des entrées qui suivent n'aura jamais d'effet.</p>

<h3>En entrée ou en sortie</h3>
<p>Une ACL est appliquée à une interface dans un <strong>sens</strong>, toujours vu depuis le routeur :</p>
<ul>
  <li><strong>en entrée</strong> (<code>in</code>) : elle filtre les paquets qui <strong>arrivent</strong> sur l'interface, avant même la décision de routage. Un paquet refusé ne consomme aucune ressource de routage ;</li>
  <li><strong>en sortie</strong> (<code>out</code>) : elle filtre les paquets que le routeur s'apprête à <strong>émettre</strong> sur l'interface, après la décision de routage.</li>
</ul>
<p>Deux comportements piègent régulièrement les débutants. Une ACL en sortie ne filtre <strong>pas</strong> le trafic émis par le routeur lui-même (ses Hello OSPF, ses pings, ses messages syslog). Une ACL en entrée, à l'inverse, filtre aussi le trafic <strong>destiné au routeur</strong> : Hello OSPF des voisins, sessions SSH d'administration, pings vers la passerelle. C'est une source fréquente de pannes, illustrée en section 7.</p>

<h2>2. Le masque générique en pratique</h2>
<h3>Le calcul</h3>
<p>Le masque générique (<em>wildcard mask</em>) a été introduit en m06-c02 : un bit à 0 impose que le bit correspondant de l'adresse du paquet soit identique à celui de l'adresse écrite dans l'ACL ; un bit à 1 accepte n'importe quelle valeur. Pour un bloc CIDR, il s'obtient en retranchant le masque de sous-réseau de 255.255.255.255, octet par octet. Deux mots-clés évitent les écritures les plus fréquentes : <code>host 10.10.10.30</code> équivaut à <code>10.10.10.30 0.0.0.0</code> (une seule adresse) et <code>any</code> équivaut à <code>0.0.0.0 255.255.255.255</code> (toutes les adresses).</p>
<table>
  <thead><tr><th>Ce que l'on veut désigner</th><th>Bloc CIDR</th><th>Écriture dans l'ACL</th></tr></thead>
  <tbody>
    <tr><td>Le serveur SRV-LNX01</td><td>10.10.10.30/32</td><td><code>host 10.10.10.30</code></td></tr>
    <tr><td>Le VLAN 40 WIFI-INVITES</td><td>10.10.40.0/24</td><td><code>10.10.40.0 0.0.0.255</code></td></tr>
    <tr><td>Tout le siège</td><td>10.10.0.0/16</td><td><code>10.10.0.0 0.0.255.255</code></td></tr>
    <tr><td>Toute l'agence</td><td>10.20.0.0/16</td><td><code>10.20.0.0 0.0.255.255</code></td></tr>
    <tr><td>Tout le plan d'adressage privé en 10</td><td>10.0.0.0/8</td><td><code>10.0.0.0 0.255.255.255</code></td></tr>
    <tr><td>Le bloc privé 172.16.0.0/12</td><td>172.16.0.0/12</td><td><code>172.16.0.0 0.15.255.255</code></td></tr>
    <tr><td>La liaison inter-sites</td><td>10.255.0.0/30</td><td><code>10.255.0.0 0.0.0.3</code></td></tr>
    <tr><td>La première moitié du VLAN 20 (.0 à .127)</td><td>10.10.20.0/25</td><td><code>10.10.20.0 0.0.0.127</code></td></tr>
    <tr><td>Les adresses .128 à .191 du VLAN 20</td><td>10.10.20.128/26</td><td><code>10.10.20.128 0.0.0.63</code></td></tr>
  </tbody>
</table>
<p>Écrivez toujours comme adresse le <strong>début du bloc</strong>, cohérent avec le masque générique : <code>10.10.20.128 0.0.0.63</code> et non <code>10.10.20.150 0.0.0.63</code>. Les bits « libres » de l'adresse sont ignorés de toute façon, et l'IOS peut réécrire l'entrée à sa manière : le résultat ne correspond alors plus à ce que vous croyez avoir écrit.</p>

<h3>Les plages qui ne tombent pas juste</h3>
<p>Un masque générique issu d'un masque de sous-réseau désigne toujours un bloc dont la taille est une puissance de 2, aligné sur cette taille. Une plage quelconque doit donc être découpée en plusieurs blocs. La plage DHCP des utilisateurs du siège, de 10.10.20.100 à 10.10.20.200, exige six entrées :</p>
<table>
  <thead><tr><th>Bloc</th><th>Adresses couvertes</th><th>Écriture</th></tr></thead>
  <tbody>
    <tr><td>10.10.20.100/30</td><td>.100 à .103</td><td><code>10.10.20.100 0.0.0.3</code></td></tr>
    <tr><td>10.10.20.104/29</td><td>.104 à .111</td><td><code>10.10.20.104 0.0.0.7</code></td></tr>
    <tr><td>10.10.20.112/28</td><td>.112 à .127</td><td><code>10.10.20.112 0.0.0.15</code></td></tr>
    <tr><td>10.10.20.128/26</td><td>.128 à .191</td><td><code>10.10.20.128 0.0.0.63</code></td></tr>
    <tr><td>10.10.20.192/29</td><td>.192 à .199</td><td><code>10.10.20.192 0.0.0.7</code></td></tr>
    <tr><td>10.10.20.200/32</td><td>.200</td><td><code>host 10.10.20.200</code></td></tr>
  </tbody>
</table>
<p>Ce découpage montre l'intérêt d'un plan d'adressage pensé pour le filtrage (m06-c04) : si les postes à filtrer occupaient un bloc aligné, une seule ligne suffirait.</p>

<h2>3. Les ACL standard</h2>
<h3>Syntaxe</h3>
<p>Une ACL <strong>standard</strong> ne regarde que l'<strong>adresse source</strong> du paquet. Numérotée, elle porte un numéro de 1 à 99 ou de 1300 à 1999 :</p>
<pre><code class="lang-cisco">access-list &lt;numéro&gt; {permit | deny} {&lt;adresse&gt; &lt;masque-générique&gt; | host &lt;adresse&gt; | any}
access-list &lt;numéro&gt; remark &lt;commentaire&gt;</code></pre>
<p>Puisqu'elle ignore la destination, une ACL standard ne peut pas exprimer « interdire à l'agence d'accéder au VLAN 99 mais lui laisser tout le reste » autrement que par son <strong>emplacement</strong>.</p>

<h3>Placer l'ACL standard près de la destination</h3>
<p>Objectif : aucun poste de l'agence (10.20.0.0/16) ni aucun invité (10.10.40.0/24) ne doit atteindre le VLAN 99 ADMIN, où se trouvent l'hyperviseur SRV-HV01 et les interfaces d'administration. Si l'on plaçait une ACL standard « refuser 10.20.0.0/16 » en entrée sur RT-GRE-01, elle refuserait les paquets de l'agence <strong>quelle que soit leur destination</strong> : plus d'accès aux serveurs du siège, plus d'Internet. La seule position correcte est au plus près de la destination, en sortie de la sous-interface du VLAN 99 sur RT-SIE-01 : là, seuls les paquets qui entrent dans ce VLAN sont examinés.</p>
<pre><code class="lang-cisco">RT-SIE-01(config)# access-list 50 remark Protection du VLAN 99 ADMIN
RT-SIE-01(config)# access-list 50 deny   10.20.0.0 0.0.255.255
RT-SIE-01(config)# access-list 50 deny   10.10.40.0 0.0.0.255
RT-SIE-01(config)# access-list 50 permit any
RT-SIE-01(config)# interface GigabitEthernet0/0.99
RT-SIE-01(config-subif)# ip access-group 50 out</code></pre>
<p>La dernière ligne <code>permit any</code> est indispensable : sans elle, le refus implicite bloquerait aussi les serveurs et les postes du siège qui doivent légitimement joindre le VLAN 99, comme le serveur de supervision SRV-SUP01. La numérotation 50 est un choix local ; les listes 1 et 10 rencontrées en m06-c05 et m06-c02 étaient des exemples sur d'autres équipements.</p>

<h2>4. Les ACL étendues</h2>
<h3>Syntaxe</h3>
<p>Une ACL <strong>étendue</strong> examine la source <strong>et</strong> la destination, le protocole et, pour TCP et UDP, les ports. Numérotée, elle porte un numéro de 100 à 199 ou de 2000 à 2699 :</p>
<pre><code class="lang-cisco">access-list &lt;numéro&gt; {permit | deny} &lt;protocole&gt; &lt;source&gt; [opérateur port] &lt;destination&gt; [opérateur port] [established] [log]</code></pre>
<ul>
  <li><strong>protocole</strong> : <code>ip</code> (tout IPv4), <code>tcp</code>, <code>udp</code>, <code>icmp</code>, <code>ospf</code>, ou un numéro de protocole ;</li>
  <li><strong>source et destination</strong> : chacune sous la forme adresse et masque générique, <code>host</code> ou <code>any</code> ;</li>
  <li><strong>opérateurs de port</strong> : <code>eq</code> (égal), <code>neq</code> (différent), <code>lt</code> et <code>gt</code> (inférieur, supérieur), <code>range</code> (plage). L'IOS accepte des noms pour les ports courants : <code>www</code> (80), <code>domain</code> (53), <code>bootps</code> (67, serveur DHCP), <code>bootpc</code> (68, client DHCP). Les autres ports, comme 22 pour SSH ou 443 pour HTTPS, s'écrivent simplement en chiffres ;</li>
  <li><strong>position du port</strong> : un port écrit après la source concerne le port <strong>source</strong>, un port écrit après la destination le port <strong>destination</strong>. Un client web utilise un port source aléatoire et le port destination 443 : on filtre donc presque toujours sur le port de destination ;</li>
  <li><strong><code>established</code></strong> (TCP seulement) : correspond aux segments qui portent le drapeau ACK ou RST, c'est-à-dire qui appartiennent à une connexion déjà ouverte. C'est une approximation grossière du filtrage à états, qu'un pare-feu réalise correctement ;</li>
  <li><strong><code>log</code></strong> : journalise les correspondances. Utile en diagnostic, mais coûteux en processeur sur un trafic abondant.</li>
</ul>

<h3>Placer l'ACL étendue près de la source</h3>
<p>Une ACL étendue désigne précisément la destination : on peut donc la placer <strong>au plus près de la source</strong>. Le trafic indésirable est détruit dès son entrée dans le réseau, sans parcourir de liens ni consommer les ressources des routeurs suivants. La règle est classique : <strong>ACL standard près de la destination, ACL étendue près de la source</strong>.</p>
<figure class="schema">
  <svg viewBox="0 0 680 280" role="img" aria-label="Placement des ACL : les ACL étendues filtrent en entrée près des sources (VLAN 40, agence) ; l'ACL standard 50 filtre en sortie près de la destination (VLAN 99)">
    <rect class="s-warm" x="10" y="20" width="160" height="60" rx="8"/>
    <text class="s-text" x="90" y="45" text-anchor="middle">VLAN 40 invités</text>
    <text class="s-small" x="90" y="64" text-anchor="middle">10.10.40.0/24</text>
    <rect class="s-warm" x="10" y="190" width="160" height="60" rx="8"/>
    <text class="s-text" x="90" y="215" text-anchor="middle">Agence</text>
    <text class="s-small" x="90" y="234" text-anchor="middle">10.20.20.0/24</text>
    <rect class="s-accent" x="250" y="20" width="150" height="60" rx="8"/>
    <text class="s-text" x="325" y="45" text-anchor="middle">RT-SIE-01</text>
    <text class="s-small" x="325" y="64" text-anchor="middle">G0/0.40 in : étendue</text>
    <rect class="s-accent" x="250" y="190" width="150" height="60" rx="8"/>
    <text class="s-text" x="325" y="215" text-anchor="middle">RT-GRE-01</text>
    <text class="s-small" x="325" y="234" text-anchor="middle">G0/0 in : étendue</text>
    <path class="s-line" d="M170 50 H250 M170 220 H250 M325 190 V80"/>
    <text class="s-small" x="335" y="140">OSPF</text>
    <path class="s-line-accent" d="M400 50 H500"/>
    <rect class="s-ok" x="500" y="20" width="170" height="60" rx="8"/>
    <text class="s-text" x="585" y="45" text-anchor="middle">VLAN 99 ADMIN</text>
    <text class="s-small" x="585" y="64" text-anchor="middle">10.10.99.0/24</text>
    <text class="s-small" x="450" y="40" text-anchor="middle">G0/0.99 out</text>
    <text class="s-small" x="450" y="100" text-anchor="middle">ACL standard 50</text>
    <text class="s-small" x="450" y="116" text-anchor="middle">près de la destination</text>
    <text class="s-small" x="210" y="120" text-anchor="middle">ACL étendues</text>
    <text class="s-small" x="210" y="136" text-anchor="middle">près des sources</text>
  </svg>
  <figcaption>Une ACL étendue détruit le trafic indésirable dès son entrée ; une ACL standard, qui ne voit que la source, doit attendre que le paquet soit sur le point d'entrer dans le réseau protégé.</figcaption>
</figure>
<p>Cette règle admet des exceptions raisonnées. Lorsqu'un même réseau de serveurs doit être protégé contre de très nombreuses sources, il est parfois plus lisible de placer une ACL étendue unique en sortie de l'interface des serveurs que d'en répartir dix près de chaque source. L'essentiel est de savoir justifier l'emplacement choisi.</p>

<h2>5. Les ACL nommées : isoler le Wi-Fi des invités</h2>
<h3>Pourquoi nommer</h3>
<p>Une ACL <strong>nommée</strong> se crée avec <code>ip access-list standard NOM</code> ou <code>ip access-list extended NOM</code>, puis ses entrées se saisissent dans un sous-mode de configuration. Elle présente trois avantages décisifs sur les ACL numérotées : un nom parlant (<code>WIFI-INVITES-IN</code> plutôt que 120), des <strong>numéros de séquence</strong> visibles qui permettent d'insérer ou de supprimer une entrée isolée, et une configuration plus lisible. C'est la forme à privilégier dans tout nouveau projet.</p>

<h3>Le cahier des charges</h3>
<p>Le VLAN 40 accueille les smartphones et ordinateurs des visiteurs. Ils doivent obtenir une adresse par DHCP, résoudre des noms auprès d'un résolveur DNS public (le serveur DHCP leur en attribue un, et non SRV-DC01), naviguer sur le Web, et rien d'autre. Ils ne doivent atteindre <strong>aucune</strong> adresse privée : ni les VLAN du siège, ni l'agence, ni les équipements réseau. Seul le ping de leur passerelle reste permis, pour faciliter le diagnostic.</p>
<pre><code class="lang-cisco">RT-SIE-01(config)# ip access-list extended WIFI-INVITES-IN
RT-SIE-01(config-ext-nacl)# remark DHCP : requetes des clients vers le serveur ou le relais
RT-SIE-01(config-ext-nacl)# permit udp any any eq bootps
RT-SIE-01(config-ext-nacl)# remark Diagnostic : ping de la passerelle uniquement
RT-SIE-01(config-ext-nacl)# permit icmp 10.10.40.0 0.0.0.255 host 10.10.40.254 echo
RT-SIE-01(config-ext-nacl)# remark Aucun acces aux reseaux prives
RT-SIE-01(config-ext-nacl)# deny   ip any 10.0.0.0 0.255.255.255
RT-SIE-01(config-ext-nacl)# deny   ip any 172.16.0.0 0.15.255.255
RT-SIE-01(config-ext-nacl)# deny   ip any 192.168.0.0 0.0.255.255
RT-SIE-01(config-ext-nacl)# remark Internet : DNS, HTTP et HTTPS
RT-SIE-01(config-ext-nacl)# permit udp 10.10.40.0 0.0.0.255 any eq domain
RT-SIE-01(config-ext-nacl)# permit tcp 10.10.40.0 0.0.0.255 any eq domain
RT-SIE-01(config-ext-nacl)# permit tcp 10.10.40.0 0.0.0.255 any eq www
RT-SIE-01(config-ext-nacl)# permit tcp 10.10.40.0 0.0.0.255 any eq 443
RT-SIE-01(config-ext-nacl)# deny   ip any any
RT-SIE-01(config-ext-nacl)# exit
RT-SIE-01(config)# interface GigabitEthernet0/0.40
RT-SIE-01(config-subif)# ip access-group WIFI-INVITES-IN in</code></pre>
<p>Chaque ligne a sa raison d'être, et leur <strong>ordre</strong> est essentiel :</p>
<ul>
  <li><strong>DHCP en premier.</strong> Un client qui démarre n'a pas encore d'adresse : sa requête part de 0.0.0.0 vers 255.255.255.255, port UDP 67. Lors du renouvellement, il écrit directement au serveur DHCP, dont l'adresse est privée. Les deux cas doivent être autorisés <strong>avant</strong> les refus vers les réseaux privés, d'où la source et la destination <code>any</code>.</li>
  <li><strong>Le ping de la passerelle ensuite</strong>, pour la même raison : 10.10.40.254 appartient à 10.0.0.0/8 et serait refusé par la ligne suivante. N'oubliez pas qu'une ACL en entrée filtre aussi le trafic destiné au routeur lui-même.</li>
  <li><strong>Les trois refus</strong> couvrent les trois blocs d'adresses privées de la RFC 1918 (m06-c01) : le siège, l'agence, les liaisons, et tout réseau privé qui pourrait être ajouté plus tard.</li>
  <li><strong>Les autorisations vers Internet</strong> viennent après : leur destination <code>any</code> ne peut plus désigner un réseau privé, puisque ceux-ci ont déjà été refusés plus haut. DNS utilise surtout UDP, mais bascule sur TCP pour les grandes réponses : les deux sont permis.</li>
  <li><strong>Le refus final explicite</strong> <code>deny ip any any</code> ne change rien au comportement, puisque le refus implicite existe déjà ; il permet en revanche de <strong>compter</strong> les paquets refusés dans <code>show access-lists</code>.</li>
</ul>
<p>Les réponses du Web vers les invités ne sont pas concernées : elles arrivent par G0/2 et sortent par G0/0.40, où aucune ACL n'est appliquée en sortie. Notez enfin que les navigateurs récents tentent d'abord HTTP/3, transporté sur UDP 443 (protocole QUIC) ; faute d'autorisation, ils reviennent automatiquement à HTTPS sur TCP 443. On peut ajouter une entrée pour UDP 443 si l'on souhaite éviter ce délai.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Avant la mise en place de cette ACL, le responsable informatique de Transports Durand relève dans les journaux nginx de SRV-LNX01 des requêtes provenant d'adresses en 10.10.40.x : un chauffeur d'un sous-traitant, connecté au Wi-Fi invités en attendant son chargement, avait ouvert par curiosité l'adresse de l'application de suivi des tournées vue sur l'écran d'un poste. L'application exigeait une authentification et rien n'a fui, mais l'incident démontrait qu'un réseau « invités » simplement séparé en VLAN restait entièrement routé vers l'interne. L'ACL <code>WIFI-INVITES-IN</code> a été appliquée le soir même ; le compteur de l'entrée <code>deny ip any 10.0.0.0 0.255.255.255</code> a permis, les jours suivants, de constater que des appareils d'invités tentaient régulièrement de joindre des adresses internes, le plus souvent de manière automatique (recherche d'imprimantes ou de partages).</p></div>

<h3>Filtrer les flux de l'agence vers le siège</h3>
<p>Second cas d'usage, qui prépare le projet du module : les postes de l'agence (10.20.20.0/24) ne doivent atteindre au siège que les services dont ils ont besoin, mais conservent un accès complet à Internet, qui transite par le siège. L'ACL est placée en entrée de l'interface LAN de RT-GRE-01, au plus près de la source :</p>
<pre><code class="lang-cisco">RT-GRE-01(config)# ip access-list extended AGENCE-IN
RT-GRE-01(config-ext-nacl)# remark DHCP vers le relais
RT-GRE-01(config-ext-nacl)# permit udp any any eq bootps
RT-GRE-01(config-ext-nacl)# remark Controleurs de domaine : tous les services Active Directory
RT-GRE-01(config-ext-nacl)# permit ip 10.20.20.0 0.0.0.255 host 10.10.10.10
RT-GRE-01(config-ext-nacl)# permit ip 10.20.20.0 0.0.0.255 host 10.10.10.11
RT-GRE-01(config-ext-nacl)# remark Partages de fichiers sur SRV-FIC01
RT-GRE-01(config-ext-nacl)# permit tcp 10.20.20.0 0.0.0.255 host 10.10.10.20 eq 445
RT-GRE-01(config-ext-nacl)# remark Application de suivi des tournees sur SRV-LNX01
RT-GRE-01(config-ext-nacl)# permit tcp 10.20.20.0 0.0.0.255 host 10.10.10.30 eq 443
RT-GRE-01(config-ext-nacl)# permit tcp 10.20.20.0 0.0.0.255 host 10.10.10.30 eq www
RT-GRE-01(config-ext-nacl)# remark Diagnostic : ping vers le siege
RT-GRE-01(config-ext-nacl)# permit icmp 10.20.20.0 0.0.0.255 10.10.0.0 0.0.255.255 echo
RT-GRE-01(config-ext-nacl)# remark Rien d'autre vers le siege
RT-GRE-01(config-ext-nacl)# deny   ip 10.20.20.0 0.0.0.255 10.10.0.0 0.0.255.255
RT-GRE-01(config-ext-nacl)# remark Internet, via le siege
RT-GRE-01(config-ext-nacl)# permit ip 10.20.20.0 0.0.0.255 any
RT-GRE-01(config-ext-nacl)# exit
RT-GRE-01(config)# interface GigabitEthernet0/0
RT-GRE-01(config-if)# ip access-group AGENCE-IN in</code></pre>
<p>Les contrôleurs de domaine sont autorisés sans restriction de port : un poste membre du domaine les sollicite sur de nombreux services (DNS, Kerberos, LDAP, SMB, et des ports RPC attribués dynamiquement), dont l'énumération exhaustive dépasse le cadre de ce chapitre. C'est un compromis courant et assumé ; un filtrage plus fin relève du pare-feu. L'entrée <code>deny</code> vers 10.10.0.0/16 est placée <strong>avant</strong> l'autorisation générale vers Internet, sans quoi elle ne servirait à rien. Enfin, cette ACL ne gêne pas OSPF : elle est appliquée sur l'interface LAN, qui est passive, et non sur les liaisons inter-sites.</p>

<h2>6. Modifier une ACL et protéger l'administration</h2>
<h3>Numéros de séquence</h3>
<p>Dans une ACL nommée, chaque entrée reçoit un numéro de séquence, de 10 en 10 par défaut. On peut insérer une entrée entre deux autres en précisant son numéro, ou supprimer une entrée isolée :</p>
<pre><code class="lang-cisco">RT-SIE-01(config)# ip access-list extended WIFI-INVITES-IN
RT-SIE-01(config-ext-nacl)# 95 permit udp 10.10.40.0 0.0.0.255 any eq 443
RT-SIE-01(config-ext-nacl)# no 20
RT-SIE-01(config-ext-nacl)# exit
RT-SIE-01(config)# ip access-list resequence WIFI-INVITES-IN 10 10</code></pre>
<p>La première commande insère l'autorisation de QUIC juste avant le refus final (numéroté 100), la deuxième supprime l'entrée 20 (le ping de la passerelle), la dernière renumérote l'ensemble de 10 en 10 pour libérer de nouveau de la place. Les IOS récents acceptent aussi cette syntaxe pour les ACL numérotées, en entrant par <code>ip access-list extended 120</code>.</p>
<div class="callout warn"><strong>Piège : no access-list efface toute la liste</strong><p>Sur une ACL numérotée configurée en mode global, la commande <code>no access-list 50 deny 10.20.0.0 0.0.255.255</code> ne supprime pas une seule ligne : elle supprime <strong>toute</strong> la liste 50. Pire, si la liste reste appliquée à une interface alors qu'elle est vide ou inexistante, l'IOS laisse passer tout le trafic, sans aucun avertissement : le filtrage disparaît silencieusement. Modifiez toujours une ACL par ses numéros de séquence et relisez <code>show access-lists</code> après chaque changement.</p></div>

<h3>Restreindre l'accès SSH au routeur</h3>
<p>Les lignes virtuelles (<em>vty</em>) reçoivent les sessions d'administration à distance (la configuration de SSH sur un équipement Cisco est vue en m07-c02). Plutôt que de filtrer les connexions sur chaque interface, on applique une ACL standard directement aux lignes avec <code>access-class</code> : seule l'adresse source du client compte, quelle que soit l'interface par laquelle il arrive.</p>
<pre><code class="lang-cisco">RT-SIE-01(config)# ip access-list standard ADMIN-VTY
RT-SIE-01(config-std-nacl)# remark Administration depuis le VLAN 99 uniquement
RT-SIE-01(config-std-nacl)# permit 10.10.99.0 0.0.0.255
RT-SIE-01(config-std-nacl)# exit
RT-SIE-01(config)# line vty 0 4
RT-SIE-01(config-line)# access-class ADMIN-VTY in
RT-SIE-01(config-line)# transport input ssh</code></pre>
<p>Notez la différence de vocabulaire : <code>ip access-group</code> applique une ACL à une <strong>interface</strong>, <code>access-class</code> à des <strong>lignes</strong>. Vérifiez avec <code>show running-config | section line vty</code> s'il existe d'autres lignes virtuelles (par exemple <code>line vty 5 15</code>) : elles doivent recevoir la même protection, sans quoi l'accès reste ouvert par elles.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Quand vous modifiez à distance une ACL qui protège votre propre accès, programmez d'abord un redémarrage de secours avec <code>reload in 10</code> : si vous vous coupez l'accès, le routeur redémarre au bout de dix minutes sur sa configuration enregistrée, qui ne contient pas encore votre erreur. Si tout fonctionne, annulez avec <code>reload cancel</code> puis enregistrez. Construisez aussi toujours l'ACL <strong>avant</strong> de l'appliquer à une interface ou à des lignes.</p></div>

<h2>7. Vérifier et dépanner</h2>
<h3>Les commandes de vérification</h3>
<p><code>show access-lists</code> affiche toutes les ACL, leurs entrées numérotées et, pour chacune, le nombre de paquets qui y ont correspondu (exemple représentatif, relevé quelques heures après la mise en service ; les remarques n'apparaissent que dans la configuration) :</p>
<pre class="terminal">RT-SIE-01#show access-lists
Standard IP access list 50
    10 deny   10.20.0.0, wildcard bits 0.0.255.255 (4 matches)
    20 deny   10.10.40.0, wildcard bits 0.0.0.255
    30 permit any (1873 matches)
Standard IP access list ADMIN-VTY
    10 permit 10.10.99.0, wildcard bits 0.0.0.255 (2 matches)
Extended IP access list WIFI-INVITES-IN
    10 permit udp any any eq bootps (36 matches)
    20 permit icmp 10.10.40.0 0.0.0.255 host 10.10.40.254 echo (8 matches)
    30 deny ip any 10.0.0.0 0.255.255.255 (52 matches)
    40 deny ip any 172.16.0.0 0.15.255.255
    50 deny ip any 192.168.0.0 0.0.255.255 (3 matches)
    60 permit udp 10.10.40.0 0.0.0.255 any eq domain (412 matches)
    70 permit tcp 10.10.40.0 0.0.0.255 any eq domain
    80 permit tcp 10.10.40.0 0.0.0.255 any eq www (95 matches)
    90 permit tcp 10.10.40.0 0.0.0.255 any eq 443 (2304 matches)
    100 deny ip any any (17 matches)</pre>
<p>Les compteurs sont votre meilleur outil de diagnostic : générez le trafic à tester depuis un poste, relancez la commande et regardez quelle entrée a augmenté. Remettez-les à zéro avec <code>clear access-list counters</code> avant un test. L'entrée 20 de la liste 50 n'a aucune correspondance : c'est attendu, puisque les invités sont déjà arrêtés à la source par <code>WIFI-INVITES-IN</code>. La liste 50 constitue une seconde barrière, utile si l'ACL des invités était un jour modifiée par erreur.</p>
<p>Pour savoir quelle ACL est appliquée sur une interface, et dans quel sens, utilisez <code>show ip interface</code> (extrait, exemple représentatif) :</p>
<pre class="terminal">RT-SIE-01#show ip interface GigabitEthernet0/0.40 | include access list
  Outgoing access list is not set
  Inbound  access list is WIFI-INVITES-IN</pre>

<h3>Les pannes classiques</h3>
<table>
  <thead><tr><th>Symptôme</th><th>Cause probable</th></tr></thead>
  <tbody>
    <tr><td>Plus rien ne passe sur l'interface après l'application</td><td>ACL composée uniquement de <code>deny</code> : le refus implicite bloque le reste</td></tr>
    <tr><td>Une règle de refus n'a aucun effet</td><td>Une entrée plus générale placée au-dessus correspond la première</td></tr>
    <tr><td>Le flux est bloqué à l'aller ou passe dans le mauvais sens</td><td>ACL appliquée dans le mauvais sens (<code>in</code> au lieu de <code>out</code>) ou sur la mauvaise interface ; sources et destinations inversées</td></tr>
    <tr><td>Les postes n'obtiennent plus d'adresse IP</td><td>DHCP (UDP 67, source 0.0.0.0) non autorisé avant les refus</td></tr>
    <tr><td>Un voisin OSPF disparaît environ 40 secondes après l'application</td><td>ACL en entrée sur un lien entre routeurs qui n'autorise pas le protocole 89</td></tr>
    <tr><td>L'ACL ne filtre plus rien</td><td>Liste supprimée ou vide, mais toujours référencée par <code>ip access-group</code></td></tr>
  </tbody>
</table>
<div class="callout cas"><strong>Cas réel</strong><p>Dans une entreprise de négoce, un technicien veut empêcher qu'un site distant n'administre le routeur du siège. Il crée une ACL étendue qui autorise depuis le site distant TCP vers les serveurs, UDP pour le DNS et ICMP, puis l'applique en entrée sur l'interface de la liaison inter-sites du routeur du siège. Les premiers tests sont concluants. Quarante secondes plus tard, le site distant perd tout accès : le voisin OSPF a été déclaré perdu. Les Hello OSPF, transportés directement dans IP avec le numéro de protocole 89, n'étaient ni du TCP, ni de l'UDP, ni de l'ICMP, et tombaient dans le refus implicite. L'ajout en tête de liste de <code>permit ospf any any</code> a rétabli l'adjacence. Depuis, toute ACL posée en entrée sur un lien entre routeurs commence par l'autorisation explicite des protocoles de contrôle utilisés sur ce lien.</p></div>
<div class="callout info"><strong>À savoir</strong><p>Les ACL IPv6 obéissent aux mêmes principes, avec quelques différences : elles sont toujours nommées, appliquées par <code>ipv6 traffic-filter</code>, et leur refus implicite final est précédé d'autorisations implicites pour la découverte de voisins (ND), indispensable au fonctionnement d'IPv6 (voir m06-c06).</p></div>

<h2>Conclusion</h2>
<p>Une ACL est une liste ordonnée d'entrées évaluées de haut en bas : la première qui correspond décide, et un refus implicite termine toute liste. Le masque générique désigne des blocs alignés ; <code>host</code> et <code>any</code> couvrent les cas extrêmes. Les ACL standard, qui ne voient que la source, se placent près de la destination ; les ACL étendues, qui voient source, destination, protocole et ports, se placent près de la source. Les ACL nommées, modifiables par numéros de séquence, sont à privilégier. On les applique à une interface avec <code>ip access-group … in</code> ou <code>out</code>, aux lignes d'administration avec <code>access-class</code>, et on les vérifie par les compteurs de <code>show access-lists</code>. Chez Transports Durand, le VLAN des invités est désormais isolé de tout réseau privé, l'agence n'accède qu'aux services nécessaires du siège et l'administration des routeurs est réservée au VLAN 99. Ces filtres sans état complètent le pare-feu à états étudié en m13-c03 ; le projet du module vous demande d'assembler interconnexion et filtrage entre les deux sites.</p>
`,
  resume: [
    "Une ACL est une liste ordonnée d'entrées permit et deny, lue de haut en bas : la première correspondance décide et l'examen s'arrête.",
    "Toute ACL se termine par un refus implicite invisible (deny any) : une liste qui ne contient que des deny bloque tout.",
    "Au plus une ACL IPv4 par interface et par sens ; in filtre avant la décision de routage, out après ; une ACL out ne filtre pas le trafic émis par le routeur lui-même.",
    "Les ACL d'un routeur sont sans état : chaque paquet est examiné isolément, contrairement à un pare-feu à états.",
    "Masque générique = 255.255.255.255 moins le masque ; host = une adresse (0.0.0.0), any = toutes ; une plage non alignée exige plusieurs entrées.",
    "ACL standard (1-99, 1300-1999) : source uniquement, à placer près de la destination.",
    "ACL étendue (100-199, 2000-2699) : protocole, source, destination et ports (eq, neq, lt, gt, range), à placer près de la source.",
    "ACL nommée (ip access-list standard|extended NOM) : numéros de séquence pour insérer ou supprimer une entrée, resequence pour renuméroter.",
    "Application : ip access-group NOM in|out sur une interface, access-class NOM in sur les lignes vty.",
    "Autoriser DHCP (UDP 67) et le trafic destiné au routeur (ping, OSPF protocole 89) avant les refus généraux.",
    "Vérification : show access-lists (compteurs), show ip interface (ACL appliquées), clear access-list counters.",
    "Une ACL supprimée ou vide mais toujours appliquée laisse tout passer ; no access-list <n> efface toute une liste numérotée."
  ],
  glossaire: [
    { terme: "ACL", definition: "Access Control List : liste ordonnée de règles qui autorisent ou refusent des paquets selon leurs adresses, protocole et ports." },
    { terme: "ACE", definition: "Access Control Entry : une entrée (une ligne) d'une ACL, composée d'une action et de critères." },
    { terme: "Refus implicite", definition: "Entrée invisible deny any qui termine toute ACL et refuse les paquets qui n'ont correspondu à aucune entrée." },
    { terme: "Masque générique", definition: "Wildcard mask : masque dont les bits à 0 imposent une correspondance exacte et les bits à 1 acceptent toute valeur." },
    { terme: "ACL standard", definition: "ACL qui ne filtre que sur l'adresse source ; numéros 1 à 99 et 1300 à 1999." },
    { terme: "ACL étendue", definition: "ACL qui filtre sur le protocole, les adresses source et destination et les ports ; numéros 100 à 199 et 2000 à 2699." },
    { terme: "ACL nommée", definition: "ACL désignée par un nom, dont les entrées portent des numéros de séquence modifiables individuellement." },
    { terme: "Numéro de séquence", definition: "Numéro d'ordre d'une entrée d'ACL, qui permet d'insérer ou de supprimer une entrée précise." },
    { terme: "ip access-group", definition: "Commande d'interface qui applique une ACL en entrée (in) ou en sortie (out)." },
    { terme: "access-class", definition: "Commande de ligne qui applique une ACL standard aux sessions d'administration entrantes (lignes vty)." },
    { terme: "Filtrage sans état", definition: "Stateless : filtrage qui examine chaque paquet isolément, sans suivre les connexions ; cas des ACL de routeur." },
    { terme: "Filtrage à états", definition: "Stateful : filtrage qui suit les connexions et autorise automatiquement leurs réponses ; cas des pare-feu." },
    { terme: "established", definition: "Mot-clé d'ACL étendue qui correspond aux segments TCP portant le drapeau ACK ou RST, donc appartenant à une connexion ouverte." },
    { terme: "QUIC", definition: "Protocole de transport sur UDP utilisé par HTTP/3, généralement sur le port 443." }
  ],
  videos: [
    { type: "chaine", titre: "Formip", detail: "Cours réseau en français orientés certification Cisco : rechercher ses vidéos sur les ACL standard et étendues." },
    { type: "chaine", titre: "Hamza Kondah", detail: "Chaîne francophone orientée sécurité informatique, pour situer le filtrage réseau dans une démarche de sécurité." },
    { type: "recherche", titre: "ACL standard étendue cisco packet tracer", detail: "Création et application d'ACL numérotées et nommées, choix du sens in ou out." },
    { type: "recherche", titre: "wildcard mask calcul ACL exemples", detail: "Calcul du masque générique pour des réseaux, des hôtes et des plages." },
    { type: "recherche", titre: "access-class vty ACL SSH cisco", detail: "Restriction de l'accès d'administration à distance d'un routeur à un réseau d'administration." }
  ]
});

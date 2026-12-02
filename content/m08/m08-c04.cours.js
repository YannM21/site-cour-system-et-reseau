COURSE.registerChapter({
  id: "m08-c04",
  objectifs: [
    "Expliquer le fonctionnement d'un protocole à état de liens : Hello, base de données des états de liens, calcul SPF",
    "Décrire les états d'un voisin OSPF, les conditions d'adjacence et le rôle du DR et du BDR",
    "Calculer le coût OSPF d'un chemin et adapter la bande passante de référence avec auto-cost reference-bandwidth",
    "Configurer OSPFv2 en zone unique : router ospf, router-id, network avec masque générique, passive-interface, default-information originate",
    "Vérifier OSPF avec show ip ospf neighbor, show ip route, show ip protocols et show ip ospf interface",
    "Migrer un routage statique vers OSPF sans laisser de route statique prioritaire",
    "Diagnostiquer un voisinage OSPF qui ne se forme pas"
  ],
  prerequis: [
    "Chapitre m08-c01 : table de routage, distance administrative et métrique",
    "Chapitre m08-c02 : routage statique, route par défaut et route flottante",
    "Chapitre m06-c02 : masques et masque générique",
    "Chapitre m06-c01 : adresses de multidiffusion"
  ],
  cours: `
<h2>Introduction : laisser les routeurs se renseigner eux-mêmes</h2>
<p>Le chapitre m08-c02 s'est achevé sur une panne instructive : une liaison inter-sites tombée au cœur du réseau de l'opérateur, une interface restée active, une route statique qui continue d'envoyer le trafic dans le vide alors qu'une liaison de secours fonctionne. Le routage statique ne détecte que ce que le routeur voit de ses propres interfaces. Un <strong>protocole de routage dynamique</strong> fait davantage : les routeurs échangent en permanence des messages, apprennent les réseaux les uns des autres et, surtout, constatent qu'un voisin ne répond plus, puis recalculent leurs routes sans intervention humaine.</p>
<p><strong>OSPF</strong> (<em>Open Shortest Path First</em>) est le protocole de routage interne le plus répandu dans les entreprises. Normalisé par l'IETF (OSPFv2 pour IPv4 dans la RFC 2328, OSPFv3 pour IPv6), il est implémenté par tous les constructeurs : routeurs Cisco, mais aussi pare-feu, commutateurs de niveau 3 d'autres marques et serveurs Linux. Il converge rapidement, choisit ses chemins selon la bande passante et passe à l'échelle de réseaux de plusieurs centaines de routeurs grâce à son découpage en zones.</p>
<p>Ce chapitre se limite à OSPFv2 en <strong>zone unique</strong>, la zone 0, ce qui suffit largement pour Transports Durand et pour la plupart des PME. Les réseaux à plusieurs zones et OSPFv3 relèvent d'une spécialisation réseau. À la fin du chapitre, les routes statiques inter-sites de m08-c02 auront été remplacées par OSPF, sur la liaison principale comme sur la liaison de secours.</p>

<h2>1. Le principe d'un protocole à état de liens</h2>
<h3>Deux familles de protocoles</h3>
<p>Les protocoles <strong>à vecteur de distance</strong> (<em>distance vector</em>), comme RIP, fonctionnent par ouï-dire : chaque routeur transmet à ses voisins sa propre table de routage (« je connais tel réseau à telle distance »), sans connaître la topologie au-delà. Ils sont simples mais lents à converger et sujets aux boucles. Les protocoles <strong>à état de liens</strong> (<em>link state</em>), comme OSPF et IS-IS, procèdent autrement : chaque routeur décrit ses propres liens (ses interfaces, leurs réseaux, leurs coûts, ses voisins) et diffuse cette description à tous les routeurs de la zone. Chacun dispose ainsi d'une <strong>carte complète</strong> de la zone et calcule lui-même ses meilleurs chemins.</p>

<h3>Les trois étapes d'OSPF</h3>
<ol>
  <li><strong>Découvrir ses voisins.</strong> Chaque routeur émet périodiquement des paquets <strong>Hello</strong> sur ses interfaces OSPF, vers l'adresse de multidiffusion 224.0.0.5 (tous les routeurs OSPF, voir m06-c01). Par défaut, sur Ethernet et sur les liaisons point à point, un Hello part toutes les 10 secondes ; un voisin dont on n'a reçu aucun Hello pendant 40 secondes (le <em>dead interval</em>) est déclaré perdu.</li>
  <li><strong>Synchroniser les bases.</strong> Deux voisins qui doivent devenir adjacents échangent la description de leur <strong>base de données des états de liens</strong> (<em>Link State Database</em>, LSDB), composée d'annonces appelées <strong>LSA</strong> (<em>Link State Advertisements</em>). Chacun demande les annonces qui lui manquent. À l'issue de l'échange, tous les routeurs d'une même zone possèdent la même LSDB.</li>
  <li><strong>Calculer les routes.</strong> Chaque routeur applique à sa LSDB l'algorithme du plus court chemin d'abord (<em>Shortest Path First</em>, SPF), dû à Edsger Dijkstra : il construit un arbre des plus courts chemins dont il est la racine, puis installe dans sa table de routage les meilleures routes, avec le code <code>O</code> et la distance administrative 110.</li>
</ol>
<p>Lorsqu'un lien change d'état, le routeur concerné émet aussitôt une nouvelle LSA, que tous les routeurs de la zone recalculent. Il n'y a pas d'échange périodique des tables complètes : en régime stable, seuls les Hello circulent, et chaque LSA est rafraîchie toutes les 30 minutes.</p>
<table>
  <thead><tr><th>Paquet OSPF</th><th>Rôle</th></tr></thead>
  <tbody>
    <tr><td>Hello</td><td>Découvrir les voisins, vérifier qu'ils sont toujours présents, élire le DR et le BDR</td></tr>
    <tr><td>DBD (<em>Database Description</em>)</td><td>Résumer le contenu de sa LSDB pendant la synchronisation</td></tr>
    <tr><td>LSR (<em>Link State Request</em>)</td><td>Demander les LSA manquantes</td></tr>
    <tr><td>LSU (<em>Link State Update</em>)</td><td>Transporter des LSA, en réponse à une demande ou lors d'un changement</td></tr>
    <tr><td>LSAck</td><td>Accuser réception des LSA</td></tr>
  </tbody>
</table>
<div class="callout info"><strong>À savoir</strong><p>OSPF n'utilise ni TCP ni UDP : ses paquets sont transportés directement dans IP, avec le numéro de protocole <strong>89</strong>. Retenez-le, car une liste de contrôle d'accès qui ne laisse passer que TCP, UDP et ICMP bloque OSPF (voir m08-c05).</p></div>

<h2>2. Voisins et adjacences</h2>
<h3>L'identifiant de routeur</h3>
<p>Chaque routeur OSPF est désigné par un <strong>identifiant de routeur</strong> (<em>router ID</em>, RID) de 32 bits, écrit comme une adresse IPv4. Ce n'est pas une adresse : il n'a pas besoin d'être joignable ni même d'exister sur une interface. Il doit en revanche être <strong>unique</strong> dans le domaine OSPF. L'IOS le choisit dans cet ordre :</p>
<ol>
  <li>la valeur fixée par la commande <code>router-id</code> dans la configuration d'OSPF ;</li>
  <li>à défaut, la plus grande adresse IP d'une interface de bouclage (<em>loopback</em>) active ;</li>
  <li>à défaut, la plus grande adresse IP d'une interface physique active.</li>
</ol>
<p>Fixez toujours le RID explicitement : un identifiant déduit d'une adresse d'interface change si l'on réadresse cette interface, ce qui perturbe le diagnostic. Chez Transports Durand, on retient <strong>1.1.1.1</strong> pour RT-SIE-01 et <strong>2.2.2.2</strong> pour RT-GRE-01 : des valeurs volontairement étrangères au plan d'adressage, pour qu'on ne les confonde jamais avec des adresses. Un nouveau RID ne s'applique qu'au redémarrage du processus OSPF, avec <code>clear ip ospf process</code> (qui coupe brièvement les adjacences) ou au redémarrage du routeur.</p>

<h3>Les états d'un voisin</h3>
<pre class="schema">
 Down ----&gt; Init ----&gt; 2-Way ----&gt; ExStart ----&gt; Exchange ----&gt; Loading ----&gt; Full
  |          |           |            |              |              |             |
 aucun     Hello       chacun se    choix du       échange des    demande des   bases
 Hello     reçu, mais  voit cité    maître et de   résumés de     LSA           identiques :
 reçu      mon RID     dans le      l'esclave      LSDB (DBD)     manquantes    adjacence
           n'y figure  Hello de                                   (LSR/LSU)     complète
           pas         l'autre
</pre>
<table>
  <thead><tr><th>État</th><th>Signification</th><th>Si un voisin y reste bloqué</th></tr></thead>
  <tbody>
    <tr><td>Down</td><td>Aucun Hello reçu récemment</td><td>Lien coupé, OSPF non activé en face, filtrage</td></tr>
    <tr><td>Init</td><td>Un Hello reçu, mais le voisin ne m'a pas encore vu</td><td>Communication à sens unique (filtrage dans un sens)</td></tr>
    <tr><td>2-Way</td><td>Communication bidirectionnelle établie</td><td>Normal entre deux DROTHER sur un réseau multi-accès</td></tr>
    <tr><td>ExStart / Exchange</td><td>Négociation puis échange des résumés de base</td><td>Presque toujours une différence de MTU entre les deux interfaces</td></tr>
    <tr><td>Loading</td><td>Récupération des LSA manquantes</td><td>Rare : LSA corrompue ou perte de paquets</td></tr>
    <tr><td>Full</td><td>Bases synchronisées : adjacence complète</td><td>État normal attendu</td></tr>
  </tbody>
</table>

<h3>Les conditions pour devenir voisins</h3>
<p>Deux routeurs ne deviennent voisins que si leurs Hello concordent sur plusieurs points. Toute différence empêche le voisinage, en général sans autre symptôme que l'absence du voisin :</p>
<ul>
  <li>même <strong>numéro de zone</strong> sur le lien (ici, la zone 0) ;</li>
  <li>mêmes intervalles <strong>Hello</strong> et <strong>Dead</strong> ;</li>
  <li>même <strong>sous-réseau</strong> et même masque sur les deux interfaces ;</li>
  <li>même type et même clé d'<strong>authentification</strong>, si elle est activée ;</li>
  <li>des <strong>RID</strong> différents ;</li>
  <li>aucune des deux interfaces <strong>passive</strong> (voir section 4).</li>
</ul>
<p>La <strong>MTU</strong> n'empêche pas l'échange de Hello, mais deux MTU différentes bloquent l'adjacence en ExStart ou Exchange. Le numéro de processus OSPF (le « 1 » de <code>router ospf 1</code>), en revanche, est purement local et n'a pas besoin de correspondre entre routeurs.</p>

<h3>DR et BDR sur les réseaux multi-accès</h3>
<p>Sur un réseau multi-accès comme Ethernet, plusieurs routeurs peuvent partager un même segment. Si chacun formait une adjacence complète avec tous les autres, dix routeurs produiraient quarante-cinq adjacences et autant d'échanges de LSA redondants. OSPF élit donc sur chaque segment multi-accès un <strong>routeur désigné</strong> (<em>Designated Router</em>, DR) et un <strong>routeur désigné de secours</strong> (<em>Backup Designated Router</em>, BDR). Les autres routeurs, dits DROTHER, ne forment une adjacence complète (Full) qu'avec le DR et le BDR, et restent en 2-Way entre eux. Les mises à jour sont envoyées au DR et au BDR sur l'adresse 224.0.0.6, puis redistribuées par le DR à tous sur 224.0.0.5.</p>
<ul>
  <li><strong>L'élection</strong> retient la plus haute <strong>priorité</strong> d'interface (de 0 à 255, 1 par défaut, réglée par <code>ip ospf priority</code>), puis, à égalité, le plus haut RID. Une priorité de 0 interdit à un routeur de devenir DR ou BDR.</li>
  <li><strong>L'élection n'est pas préemptive</strong> : un routeur de priorité plus élevée qui arrive après l'élection ne prend pas la place du DR en fonction. Le résultat dépend donc aussi de l'ordre de démarrage des routeurs.</li>
  <li><strong>Sur une liaison point à point</strong> (liaison série, par exemple), il n'y a qu'un voisin possible : aucune élection n'a lieu et l'état affiché est <code>FULL/  -</code>.</li>
</ul>
<p>Sur la liaison Ethernet entre RT-SIE-01 et RT-GRE-01, qui ne compte que deux routeurs, l'élection a lieu quand même, car l'interface est de type Ethernet (type de réseau BROADCAST). Avec des priorités égales, RT-GRE-01 (RID 2.2.2.2) devient DR et RT-SIE-01 (1.1.1.1) BDR, si les deux routeurs démarrent ensemble. Sur un tel lien, les administrateurs déclarent souvent l'interface comme point à point avec <code>ip ospf network point-to-point</code>, ce qui supprime l'élection inutile et accélère l'établissement de l'adjacence ; ce réglage doit être identique aux deux extrémités.</p>

<h2>3. Le coût OSPF</h2>
<h3>Le calcul</h3>
<p>La métrique d'OSPF est le <strong>coût</strong> (<em>cost</em>). Chaque interface possède un coût, calculé par défaut selon la formule :</p>
<p><strong>coût = bande passante de référence / bande passante de l'interface</strong>, arrondi à l'entier inférieur, avec un minimum de 1.</p>
<p>Le coût d'une route est la <strong>somme des coûts des interfaces de sortie</strong> rencontrées le long du chemin, depuis le routeur qui calcule jusqu'au réseau de destination, en incluant l'interface du dernier routeur sur ce réseau. Le chemin de plus faible coût total est retenu ; à coût égal, OSPF répartit la charge entre plusieurs chemins (jusqu'à quatre par défaut sur Cisco).</p>
<p>Sur Cisco, la bande passante de référence vaut par défaut <strong>100 Mbit/s</strong>. La bande passante d'une interface est celle que l'IOS lui attribue (valeur <code>BW</code> de <code>show interfaces</code>) : 1 000 000 kbit/s pour une interface Gigabit Ethernet, 1 544 kbit/s par défaut pour une interface série. Elle peut être modifiée par la commande <code>bandwidth</code>, qui ne change rien au débit réel et ne sert qu'aux calculs des protocoles.</p>
<table>
  <thead><tr><th>Interface</th><th>Bande passante</th><th>Coût, référence 100 Mbit/s</th><th>Coût, référence 10 000 Mbit/s</th></tr></thead>
  <tbody>
    <tr><td>Série par défaut (T1)</td><td>1,544 Mbit/s</td><td>64</td><td>6476</td></tr>
    <tr><td>Ethernet</td><td>10 Mbit/s</td><td>10</td><td>1000</td></tr>
    <tr><td>Fast Ethernet</td><td>100 Mbit/s</td><td>1</td><td>100</td></tr>
    <tr><td>Gigabit Ethernet</td><td>1 Gbit/s</td><td>1</td><td>10</td></tr>
    <tr><td>10 Gigabit Ethernet</td><td>10 Gbit/s</td><td>1</td><td>1</td></tr>
  </tbody>
</table>

<h3>Le problème de la référence à 100 Mbit/s</h3>
<p>La valeur par défaut date d'une époque où 100 Mbit/s semblait considérable. Aujourd'hui, avec la référence par défaut, un lien Fast Ethernet, un lien Gigabit et un lien à 10 Gbit/s ont tous un coût de 1 : OSPF ne fait plus aucune différence entre eux et peut préférer un chemin à 100 Mbit/s plus court en nombre de sauts à un chemin à 10 Gbit/s. La correction consiste à relever la référence, en Mbit/s, sur <strong>tous</strong> les routeurs du domaine :</p>
<pre><code class="lang-cisco">RT-SIE-01(config)# router ospf 1
RT-SIE-01(config-router)# auto-cost reference-bandwidth 10000</code></pre>
<p>L'IOS répond par un avertissement qui rappelle de garder une référence <strong>identique sur tous les routeurs</strong>. Si un routeur calcule ses coûts avec une référence de 100 et son voisin avec une référence de 10 000, chacun choisit ses chemins selon une échelle différente, et le trafic peut emprunter des chemins différents à l'aller et au retour. On peut aussi imposer le coût d'une interface précise avec <code>ip ospf cost &lt;valeur&gt;</code>, qui l'emporte sur le calcul automatique.</p>

<figure class="schema">
  <svg viewBox="0 0 680 270" role="img" aria-label="Coûts OSPF entre RT-SIE-01 et RT-GRE-01 : chemin principal Gigabit de coût total 2, chemin de secours série de coût total 65 avec la référence par défaut">
    <rect class="s-box" x="10" y="80" width="130" height="80" rx="8"/>
    <text class="s-title" x="75" y="105" text-anchor="middle">Siège</text>
    <text class="s-small" x="75" y="125" text-anchor="middle">10.10.10.0/24</text>
    <text class="s-small" x="75" y="141" text-anchor="middle">G0/0.10 coût 1</text>
    <rect class="s-accent" x="190" y="90" width="120" height="60" rx="8"/>
    <text class="s-text" x="250" y="115" text-anchor="middle">RT-SIE-01</text>
    <text class="s-small" x="250" y="133" text-anchor="middle">RID 1.1.1.1</text>
    <rect class="s-accent" x="400" y="90" width="120" height="60" rx="8"/>
    <text class="s-text" x="460" y="115" text-anchor="middle">RT-GRE-01</text>
    <text class="s-small" x="460" y="133" text-anchor="middle">RID 2.2.2.2</text>
    <rect class="s-box" x="560" y="80" width="110" height="80" rx="8"/>
    <text class="s-title" x="615" y="105" text-anchor="middle">Agence</text>
    <text class="s-small" x="615" y="125" text-anchor="middle">10.20.20.0/24</text>
    <text class="s-small" x="615" y="141" text-anchor="middle">G0/0 coût 1</text>
    <path class="s-line" d="M140 120 H190 M520 120 H560"/>
    <path class="s-line-accent" d="M310 105 H400"/>
    <text class="s-small" x="355" y="64" text-anchor="middle">G0/1 : coût 1</text>
    <text class="s-small" x="355" y="80" text-anchor="middle">(10 si référence 10 000)</text>
    <path class="s-line" d="M310 140 H400" stroke-dasharray="6 4"/>
    <text class="s-small" x="355" y="162" text-anchor="middle">S0/0/0 : coût 64</text>
    <text class="s-small" x="355" y="178" text-anchor="middle">(6476 si référence 10 000)</text>
    <rect class="s-ok" x="40" y="205" width="290" height="50" rx="8"/>
    <text class="s-text" x="185" y="226" text-anchor="middle">De RT-GRE-01 vers 10.10.10.0/24</text>
    <text class="s-small" x="185" y="244" text-anchor="middle">par G0/1 : 1 + 1 = 2 (retenu)</text>
    <rect class="s-warm" x="350" y="205" width="290" height="50" rx="8"/>
    <text class="s-text" x="495" y="226" text-anchor="middle">Chemin de secours</text>
    <text class="s-small" x="495" y="244" text-anchor="middle">par S0/0/0 : 64 + 1 = 65</text>
  </svg>
  <figcaption>Le coût d'une route additionne les coûts des interfaces de sortie, y compris celle du routeur distant sur le réseau de destination. Le chemin de secours n'est utilisé que si le chemin principal disparaît.</figcaption>
</figure>

<h2>4. Configurer OSPF chez Transports Durand</h2>
<h3>Préparer la migration</h3>
<p>Le routage statique de m08-c02 doit être remplacé sans coupure, et surtout sans laisser derrière lui de route statique qui prendrait le pas sur OSPF. Rappelez-vous les règles de m08-c01 : la correspondance la plus longue passe en premier, puis, pour un même préfixe, la distance administrative la plus faible l'emporte. Or une route statique a une distance de 1, et une route OSPF de 110. Passons en revue les routes existantes :</p>
<table>
  <thead><tr><th>Route statique existante</th><th>Ce qui se passerait si on la laissait</th><th>Décision</th></tr></thead>
  <tbody>
    <tr><td>RT-GRE-01 : <code>0.0.0.0/0 via G0/1 10.255.0.1</code> (distance 1)</td><td>Elle l'emporterait sur la route par défaut apprise par OSPF et ne basculerait jamais sur le secours en cas de panne chez l'opérateur</td><td>À supprimer</td></tr>
    <tr><td>RT-GRE-01 : <code>0.0.0.0/0 via 10.255.0.9</code> (distance 200)</td><td>Inutile : OSPF gère désormais la liaison de secours</td><td>À supprimer</td></tr>
    <tr><td>RT-SIE-01 : <code>10.20.0.0/16 via G0/1 10.255.0.2</code> (distance 1)</td><td>OSPF annonce 10.20.20.0/24, préfixe plus long, donc retenu pour l'agence ; mais la /16 statique continuerait de couvrir le reste de 10.20.0.0/16 sans aucune détection de panne</td><td>À supprimer</td></tr>
    <tr><td>RT-SIE-01 : <code>10.20.0.0/16 via 10.255.0.10</code> (distance 200)</td><td>Une fois la /16 principale supprimée, elle deviendrait la seule route vers ce préfixe et s'installerait aussitôt : la distance ne départage que des préfixes identiques</td><td>À supprimer</td></tr>
    <tr><td>RT-SIE-01 : <code>0.0.0.0/0 via 10.255.0.6</code></td><td>Indispensable : c'est la sortie vers Internet, qu'OSPF va annoncer à l'agence</td><td>À conserver</td></tr>
    <tr><td>RT-SIE-01 : <code>10.0.0.0/8 via Null0</code></td><td>Toujours utile contre les boucles avec le pare-feu ; reste locale, car elle n'est pas annoncée</td><td>À conserver</td></tr>
  </tbody>
</table>
<p>L'ordre conseillé est le suivant : configurer OSPF sur les deux routeurs, vérifier que les voisins sont en état Full et que les routes <code>O</code> sont apprises, puis seulement supprimer les routes statiques devenues inutiles. Pendant la transition, les routes statiques restent prioritaires et le service n'est pas interrompu.</p>

<h3>La configuration de RT-SIE-01</h3>
<pre><code class="lang-cisco">RT-SIE-01(config)# router ospf 1
RT-SIE-01(config-router)# router-id 1.1.1.1
RT-SIE-01(config-router)# network 10.10.0.0 0.0.255.255 area 0
RT-SIE-01(config-router)# network 10.255.0.0 0.0.0.3 area 0
RT-SIE-01(config-router)# network 10.255.0.8 0.0.0.3 area 0
RT-SIE-01(config-router)# passive-interface GigabitEthernet0/0.10
RT-SIE-01(config-router)# passive-interface GigabitEthernet0/0.20
RT-SIE-01(config-router)# passive-interface GigabitEthernet0/0.30
RT-SIE-01(config-router)# passive-interface GigabitEthernet0/0.40
RT-SIE-01(config-router)# passive-interface GigabitEthernet0/0.99
RT-SIE-01(config-router)# default-information originate
RT-SIE-01(config-router)# end</code></pre>

<h3>La configuration de RT-GRE-01</h3>
<pre><code class="lang-cisco">RT-GRE-01(config)# router ospf 1
RT-GRE-01(config-router)# router-id 2.2.2.2
RT-GRE-01(config-router)# network 10.20.20.0 0.0.0.255 area 0
RT-GRE-01(config-router)# network 10.255.0.0 0.0.0.3 area 0
RT-GRE-01(config-router)# network 10.255.0.8 0.0.0.3 area 0
RT-GRE-01(config-router)# passive-interface GigabitEthernet0/0
RT-GRE-01(config-router)# end</code></pre>

<h3>Comprendre la commande network</h3>
<p>Contrairement à ce que son nom suggère, <code>network</code> n'annonce pas directement un réseau. Elle <strong>sélectionne des interfaces</strong> : toute interface dont l'adresse IP correspond à l'adresse et au <strong>masque générique</strong> (<em>wildcard mask</em>, voir m06-c02) indiqués est activée dans OSPF, dans la zone précisée. OSPF annonce ensuite les réseaux de ces interfaces et y émet des Hello. Dans le masque générique, un bit à 0 impose que le bit correspondant de l'adresse soit identique, un bit à 1 l'autorise à prendre n'importe quelle valeur.</p>
<ul>
  <li><code>network 10.10.0.0 0.0.255.255 area 0</code> sélectionne toutes les interfaces dont l'adresse commence par 10.10 : les cinq sous-interfaces du siège, en une seule ligne.</li>
  <li><code>network 10.255.0.0 0.0.0.3 area 0</code> sélectionne les adresses de 10.255.0.0 à 10.255.0.3 : l'interface G0/1 (10.255.0.1) au siège, G0/1 (10.255.0.2) à l'agence.</li>
  <li><code>network 10.255.0.8 0.0.0.3 area 0</code> sélectionne de 10.255.0.8 à 10.255.0.11 : les interfaces série de la liaison de secours.</li>
</ul>
<p>L'interface G0/2 de RT-SIE-01 (10.255.0.5, vers FW-SIE-01) n'est volontairement couverte par aucune ligne : OSPF n'y est pas activé, aucun Hello n'est émis vers le pare-feu et son réseau de transit n'est pas annoncé. Une ligne trop large comme <code>network 10.255.0.0 0.0.0.15 area 0</code>, qui couvre 10.255.0.0 à 10.255.0.15, aurait englobé 10.255.0.5 : la précision du masque générique est donc un enjeu de sécurité et pas seulement de style.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Pour activer OSPF sur une seule interface sans risque de débordement, utilisez l'adresse exacte de l'interface avec le masque générique 0.0.0.0 : <code>network 10.255.0.1 0.0.0.0 area 0</code>. Une autre méthode, disponible sur les IOS récents, consiste à activer OSPF directement dans l'interface, avec <code>ip ospf 1 area 0</code> ; la configuration se lit alors interface par interface.</p></div>

<h3>Les interfaces passives</h3>
<p>Sur les réseaux de postes et de serveurs, il n'y a aucun routeur OSPF avec qui dialoguer. Émettre des Hello sur ces réseaux serait inutile et dangereux : un poste malveillant pourrait répondre, se faire passer pour un routeur et injecter de fausses routes. La commande <code>passive-interface</code> règle le problème : le réseau de l'interface reste <strong>annoncé</strong> dans OSPF, mais aucun Hello n'y est émis et aucun voisin ne peut s'y former. Toutes les interfaces tournées vers des utilisateurs doivent être passives.</p>
<p>Lorsqu'un routeur compte de nombreuses interfaces de ce type, on inverse la logique : <code>passive-interface default</code> rend toutes les interfaces passives, puis <code>no passive-interface GigabitEthernet0/1</code> et <code>no passive-interface Serial0/0/0</code> réactivent seulement les liens vers d'autres routeurs.</p>

<h3>Annoncer la route par défaut</h3>
<p>La commande <code>default-information originate</code> demande à RT-SIE-01 d'annoncer une route par défaut à tous les routeurs de la zone, <strong>à condition qu'il en possède une lui-même</strong> dans sa table : c'est le cas, grâce à la route statique vers FW-SIE-01. Si cette route disparaît, l'annonce est retirée. Le mot-clé <code>always</code> forcerait l'annonce même en l'absence de route par défaut locale, ce qui risque d'attirer du trafic vers un routeur incapable de l'acheminer. La route par défaut ainsi apprise apparaît sur les autres routeurs avec le code <code>O*E2</code> : une route externe à OSPF, de type 2, dont le coût reste fixé à 1 quel que soit le chemin parcouru dans la zone.</p>

<h2>5. Vérifier le fonctionnement</h2>
<h3>Les voisins</h3>
<p>Première commande à lancer : la liste des voisins. Exemples représentatifs, relevés sur les deux routeurs après un démarrage simultané :</p>
<pre class="terminal">RT-SIE-01#show ip ospf neighbor

Neighbor ID     Pri   State           Dead Time   Address         Interface
2.2.2.2           1   FULL/DR         00:00:36    10.255.0.2      GigabitEthernet0/1
2.2.2.2           0   FULL/  -        00:00:31    10.255.0.10     Serial0/0/0</pre>
<pre class="terminal">RT-GRE-01#show ip ospf neighbor

Neighbor ID     Pri   State           Dead Time   Address         Interface
1.1.1.1           1   FULL/BDR        00:00:38    10.255.0.1      GigabitEthernet0/1
1.1.1.1           0   FULL/  -        00:00:34    10.255.0.9      Serial0/0/0</pre>
<ul>
  <li><strong>Neighbor ID</strong> est le RID du voisin, et non son adresse : le même voisin apparaît deux fois, une fois par lien.</li>
  <li><strong>State</strong> indique l'état puis le rôle <strong>du voisin</strong> sur ce lien : vu de RT-SIE-01, le voisin 2.2.2.2 est DR sur le lien Ethernet ; vu de RT-GRE-01, le voisin 1.1.1.1 est BDR. Sur la liaison série point à point, aucun rôle : <code>FULL/  -</code>.</li>
  <li><strong>Dead Time</strong> décompte le temps restant avant de déclarer le voisin perdu ; il remonte à 40 secondes à chaque Hello reçu, donc oscille entre 30 et 40 secondes en fonctionnement normal.</li>
  <li><strong>Address</strong> est l'adresse de l'interface du voisin sur ce lien ; <strong>Interface</strong> est l'interface locale.</li>
</ul>

<h3>La table de routage</h3>
<p>Une fois les routes statiques supprimées, la table de RT-GRE-01 se présente ainsi (exemple représentatif) :</p>
<pre class="terminal">RT-GRE-01#show ip route
(légende des codes omise)

Gateway of last resort is 10.255.0.1 to network 0.0.0.0

O*E2  0.0.0.0/0 [110/1] via 10.255.0.1, 00:05:12, GigabitEthernet0/1
      10.0.0.0/8 is variably subnetted, 11 subnets, 3 masks
O        10.10.10.0/24 [110/2] via 10.255.0.1, 00:05:12, GigabitEthernet0/1
O        10.10.20.0/24 [110/2] via 10.255.0.1, 00:05:12, GigabitEthernet0/1
O        10.10.30.0/24 [110/2] via 10.255.0.1, 00:05:12, GigabitEthernet0/1
O        10.10.40.0/24 [110/2] via 10.255.0.1, 00:05:12, GigabitEthernet0/1
O        10.10.99.0/24 [110/2] via 10.255.0.1, 00:05:12, GigabitEthernet0/1
C        10.20.20.0/24 is directly connected, GigabitEthernet0/0
L        10.20.20.254/32 is directly connected, GigabitEthernet0/0
C        10.255.0.0/30 is directly connected, GigabitEthernet0/1
L        10.255.0.2/32 is directly connected, GigabitEthernet0/1
C        10.255.0.8/30 is directly connected, Serial0/0/0
L        10.255.0.10/32 is directly connected, Serial0/0/0</pre>
<p>Chaque route OSPF affiche <code>[110/2]</code> : distance administrative 110, coût 2, soit le coût de G0/1 sur RT-GRE-01 (1) plus celui de la sous-interface du VLAN sur RT-SIE-01 (1). La durée (<code>00:05:12</code>) indique depuis combien de temps la route est installée : une valeur qui revient sans cesse à zéro trahit un lien instable. La route par défaut <code>O*E2</code> a un coût de 1, conformément au type externe 2. Le réseau de transit 10.255.0.4/30 n'apparaît pas : il n'est pas annoncé, et la route par défaut suffit pour l'atteindre.</p>
<p>Côté siège, <code>show ip route ospf</code> ne montre qu'une ligne utile (exemple représentatif) :</p>
<pre class="terminal">RT-SIE-01#show ip route ospf
(légende des codes omise)

Gateway of last resort is 10.255.0.6 to network 0.0.0.0

      10.0.0.0/8 is variably subnetted, 18 subnets, 4 masks
O        10.20.20.0/24 [110/2] via 10.255.0.2, 00:05:12, GigabitEthernet0/1</pre>

<h3>Le protocole et les interfaces</h3>
<p><code>show ip protocols</code> résume la configuration effective du processus : RID, réseaux sélectionnés, interfaces passives et voisins qui ont fourni des routes (exemple représentatif, extrait) :</p>
<pre class="terminal">RT-GRE-01#show ip protocols
Routing Protocol is "ospf 1"
  Outgoing update filter list for all interfaces is not set
  Incoming update filter list for all interfaces is not set
  Router ID 2.2.2.2
  Number of areas in this router is 1. 1 normal 0 stub 0 nssa
  Maximum path: 4
  Routing for Networks:
    10.20.20.0 0.0.0.255 area 0
    10.255.0.0 0.0.0.3 area 0
    10.255.0.8 0.0.0.3 area 0
  Passive Interface(s):
    GigabitEthernet0/0
  Routing Information Sources:
    Gateway         Distance      Last Update
    1.1.1.1              110      00:05:12
  Distance: (default is 110)</pre>
<p>Enfin, <code>show ip ospf interface brief</code> donne pour chaque interface OSPF son coût, son état et son nombre de voisins, et <code>show ip ospf interface GigabitEthernet0/1</code> détaille le type de réseau (<code>BROADCAST</code> ou <code>POINT_TO_POINT</code>), les intervalles Hello et Dead, la priorité et l'identité du DR et du BDR. C'est la commande à comparer ligne à ligne entre deux routeurs qui refusent de devenir voisins.</p>

<h3>Tester la convergence</h3>
<p>Coupez la liaison principale (<code>shutdown</code> sur G0/1 de RT-GRE-01). L'adjacence sur ce lien disparaît immédiatement, puisque l'interface tombe ; OSPF recalcule et installe les routes par la liaison série. Exemple représentatif d'une ligne de la nouvelle table :</p>
<pre class="terminal">O        10.10.10.0/24 [110/65] via 10.255.0.9, 00:00:07, Serial0/0/0</pre>
<p>Le coût est passé à 65 (64 pour l'interface série, plus 1). Si la panne survient au-delà de l'interface, chez l'opérateur, l'interface reste active : le voisin n'est déclaré perdu qu'à l'expiration du <em>dead interval</em>, au plus 40 secondes plus tard, puis la bascule a lieu. C'est exactement ce que la route statique de m08-c02 était incapable de faire.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Quelques semaines après la migration de Transports Durand vers OSPF, l'opérateur subit une nouvelle panne au cœur de son réseau. Au siège, le voisin 2.2.2.2 sur G0/1 disparaît au bout de 40 secondes et les routes vers l'agence basculent sur la liaison série. Les postes de Grenoble retrouvent bien les serveurs du siège, mais plus aucun site Internet ne répond. Sur RT-GRE-01, <code>show ip route</code> affiche en tête <code>S* 0.0.0.0/0 [1/0] via 10.255.0.1, GigabitEthernet0/1</code> : lors de la migration, le prestataire avait supprimé les routes statiques au siège mais oublié la route par défaut statique de l'agence. Distance 1 contre 110 : la route statique l'emportait sur la route <code>O*E2</code>, et l'interface G0/1 restant active, elle n'était jamais retirée. Les routes OSPF vers les VLAN du siège, plus précises, avaient basculé sur la liaison série ; tout le reste, donc Internet, suivait la route par défaut statique vers un lien mort. Sa suppression a immédiatement rétabli le service. Leçon : après une migration vers un protocole dynamique, contrôlez avec <code>show ip route static</code> qu'il ne reste aucune route statique superflue.</p></div>

<h2>6. Diagnostiquer un voisinage qui ne se forme pas</h2>
<p>Lorsque <code>show ip ospf neighbor</code> reste vide ou qu'un voisin ne dépasse pas un état intermédiaire, suivez cet ordre :</p>
<ol>
  <li><strong>Couche 1 à 3</strong> : l'interface est-elle <code>up/up</code> et le voisin répond-il au ping sur son adresse de lien ?</li>
  <li><strong>Activation d'OSPF</strong> : l'interface apparaît-elle dans <code>show ip ospf interface brief</code> ? Sinon, la commande <code>network</code> ne la couvre pas (erreur de masque générique) ou la zone diffère.</li>
  <li><strong>Interface passive</strong> : figure-t-elle dans la liste <code>Passive Interface(s)</code> de <code>show ip protocols</code> ?</li>
  <li><strong>Paramètres des Hello</strong> : comparez des deux côtés, avec <code>show ip ospf interface</code>, la zone, les intervalles Hello et Dead, le masque et l'authentification.</li>
  <li><strong>Filtrage</strong> : une liste de contrôle d'accès en entrée laisse-t-elle passer le protocole 89 (voir m08-c05) ?</li>
  <li><strong>Blocage en ExStart ou Exchange</strong> : comparez la MTU des deux interfaces.</li>
  <li><strong>RID en double</strong> : l'IOS journalise un message signalant un RID identique ; corrigez avec <code>router-id</code> puis <code>clear ip ospf process</code>.</li>
</ol>
<div class="callout warn"><strong>Prudence avec debug</strong><p>La commande <code>debug ip ospf adj</code> affiche en direct les étapes de formation des adjacences et la raison des refus, par exemple une différence de paramètres Hello. Elle est précieuse, mais toute commande <code>debug</code> consomme du processeur : sur un routeur de production chargé, limitez-la dans le temps et arrêtez-la avec <code>undebug all</code>.</p></div>
<div class="callout cas"><strong>Cas réel</strong><p>Dans une société de services, un administrateur durcit la configuration OSPF de ses routeurs en ajoutant <code>passive-interface default</code>, conformément à une recommandation d'audit. Quelques secondes plus tard, toutes les adjacences tombent et les sites distants perdent l'accès au siège : la commande a rendu passives les liaisons entre routeurs aussi bien que les réseaux de postes. Il fallait la compléter immédiatement par <code>no passive-interface</code> sur chaque lien vers un autre routeur. L'administrateur, qui travaillait à distance par l'un de ces liens, a dû se déplacer pour reprendre la main par le port console. Bonne pratique : préparez la modification complète dans un fichier texte, appliquez-la d'un bloc, et prévoyez un retour arrière automatique (par exemple la fonction <code>reload in</code>, qui redémarre le routeur sur sa configuration enregistrée si vous ne l'annulez pas).</p></div>

<h2>Conclusion</h2>
<p>OSPF est un protocole à état de liens : les routeurs découvrent leurs voisins par des Hello, synchronisent une base de données identique dans toute la zone, puis calculent chacun l'arbre des plus courts chemins. Les voisins doivent concorder sur la zone, les intervalles, le sous-réseau et l'authentification ; sur les réseaux multi-accès, un DR et un BDR sont élus selon la priorité puis le RID. La métrique est un coût fondé sur la bande passante, dont la référence de 100 Mbit/s doit être relevée de façon identique sur tous les routeurs. La configuration tient en quelques lignes : <code>router ospf 1</code>, <code>router-id</code>, <code>network</code> avec un masque générique précis, <code>passive-interface</code> sur les réseaux d'utilisateurs et <code>default-information originate</code> sur le routeur de sortie. Lors d'une migration, aucune route statique de distance 1 ne doit subsister là où OSPF doit décider. Le dernier chapitre du module (m08-c05) vous apprend à filtrer les flux que ces routes rendent désormais possibles.</p>
`,
  resume: [
    "OSPF est un protocole de routage à état de liens normalisé (OSPFv2 pour IPv4), de distance administrative 110 et de code O dans la table de routage.",
    "Les routeurs découvrent leurs voisins par des Hello (224.0.0.5, toutes les 10 s, voisin perdu après 40 s), synchronisent leurs LSDB par des LSA, puis calculent leurs routes par l'algorithme SPF de Dijkstra.",
    "États d'un voisin : Down, Init, 2-Way, ExStart, Exchange, Loading, Full ; un blocage en ExStart ou Exchange signale presque toujours une différence de MTU.",
    "Deux routeurs ne deviennent voisins que s'ils concordent sur la zone, les intervalles Hello et Dead, le sous-réseau, l'authentification, et si aucune interface n'est passive.",
    "Le RID identifie un routeur : commande router-id, sinon plus grande adresse de loopback, sinon plus grande adresse d'interface active ; il doit être unique.",
    "Sur un réseau multi-accès, un DR et un BDR sont élus (priorité puis RID, sans préemption) ; pas d'élection sur un lien point à point (FULL/  -).",
    "Coût = référence (100 Mbit/s par défaut) / bande passante de l'interface ; coût d'une route = somme des coûts des interfaces de sortie ; relever la référence avec auto-cost reference-bandwidth sur tous les routeurs.",
    "La commande network sélectionne des interfaces grâce au masque générique ; une ligne trop large active OSPF là où il ne devrait pas l'être.",
    "passive-interface annonce le réseau sans émettre de Hello : à appliquer à tous les réseaux d'utilisateurs et de serveurs.",
    "default-information originate annonce la route par défaut locale (O*E2 [110/1] chez les voisins), seulement si elle existe.",
    "Lors d'une migration, supprimer les routes statiques de distance 1 qui l'emporteraient sur OSPF, y compris les routes flottantes devenues seules pour leur préfixe.",
    "Vérification : show ip ospf neighbor, show ip route ospf, show ip protocols, show ip ospf interface brief."
  ],
  glossaire: [
    { terme: "OSPF", definition: "Open Shortest Path First : protocole de routage interne à état de liens, normalisé par l'IETF ; OSPFv2 pour IPv4, OSPFv3 pour IPv6." },
    { terme: "État de liens", definition: "Famille de protocoles où chaque routeur décrit ses propres liens à tous les routeurs de la zone, qui calculent chacun leurs routes." },
    { terme: "Hello", definition: "Paquet OSPF périodique qui découvre les voisins, vérifie leur présence et sert à l'élection du DR et du BDR." },
    { terme: "LSA", definition: "Link State Advertisement : annonce décrivant l'état des liens d'un routeur ou d'un réseau, diffusée dans toute la zone." },
    { terme: "LSDB", definition: "Link State Database : ensemble des LSA connues d'un routeur, identique sur tous les routeurs d'une même zone." },
    { terme: "SPF", definition: "Shortest Path First : algorithme de Dijkstra qui calcule l'arbre des plus courts chemins à partir de la LSDB." },
    { terme: "Router ID", definition: "Identifiant unique de 32 bits d'un routeur OSPF, écrit comme une adresse IPv4 sans en être une." },
    { terme: "Adjacence", definition: "Relation entre deux voisins OSPF dont les bases sont synchronisées (état Full)." },
    { terme: "DR", definition: "Designated Router : routeur élu sur un réseau multi-accès pour centraliser l'échange des LSA ; secondé par le BDR." },
    { terme: "BDR", definition: "Backup Designated Router : routeur prêt à remplacer immédiatement le DR en cas de défaillance." },
    { terme: "DROTHER", definition: "Routeur OSPF d'un réseau multi-accès qui n'est ni DR ni BDR ; il reste en 2-Way avec les autres DROTHER." },
    { terme: "Coût OSPF", definition: "Métrique d'OSPF : bande passante de référence divisée par la bande passante de l'interface, additionnée le long du chemin." },
    { terme: "Bande passante de référence", definition: "Valeur divisée par la bande passante d'une interface pour obtenir son coût ; 100 Mbit/s par défaut sur Cisco, modifiable par auto-cost reference-bandwidth." },
    { terme: "Zone OSPF", definition: "Area : ensemble de routeurs partageant la même LSDB ; la zone 0 est la zone dorsale (backbone)." },
    { terme: "Interface passive", definition: "Interface dont le réseau est annoncé par OSPF mais sur laquelle aucun Hello n'est émis ni aucun voisin accepté." },
    { terme: "Dead interval", definition: "Délai sans Hello au terme duquel un voisin est déclaré perdu ; 40 secondes par défaut sur Ethernet et point à point." },
    { terme: "Route externe de type 2", definition: "Route injectée dans OSPF depuis l'extérieur (code E2), dont le coût annoncé ne s'accroît pas dans la zone ; cas de la route par défaut O*E2." }
  ],
  videos: [
    { type: "chaine", titre: "Formip", detail: "Cours réseau en français orientés certification Cisco : rechercher ses vidéos sur OSPF, les voisins et l'élection du DR." },
    { type: "chaine", titre: "Cookie connecté", detail: "Explications accessibles des protocoles réseau, utiles pour revoir le principe du routage dynamique." },
    { type: "recherche", titre: "OSPF zone unique configuration cisco packet tracer", detail: "Configuration pas à pas de router ospf, network, router-id et passive-interface sur plusieurs routeurs." },
    { type: "recherche", titre: "OSPF états voisins DR BDR explication", detail: "Les états Init, 2-Way, ExStart, Exchange, Loading, Full et l'élection du DR et du BDR." },
    { type: "recherche", titre: "OSPF coût reference bandwidth calcul", detail: "Calcul du coût d'une interface et d'un chemin, effet de auto-cost reference-bandwidth." },
    { type: "recherche", titre: "default-information originate OSPF route par défaut", detail: "Annonce d'une route par défaut dans OSPF et lecture de la route O*E2." }
  ]
});

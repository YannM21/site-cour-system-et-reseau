COURSE.registerChapter({
  id: "m07-c05",
  objectifs: [
    "Expliquer l'intérêt de l'agrégation de liens EtherChannel par rapport à des liens parallèles gérés par Spanning Tree",
    "Choisir entre LACP, PAgP et le mode on, et prévoir si deux ports voisins forment un agrégat selon leurs modes",
    "Configurer un EtherChannel LACP en trunk, en respectant la cohérence des paramètres des ports membres, et le vérifier avec show etherchannel summary",
    "Configurer la sécurité des ports (port-security) : nombre maximal d'adresses, adresses collantes et mode de violation",
    "Comparer les modes de violation protect, restrict et shutdown et réactiver un port err-disabled, manuellement ou par errdisable recovery",
    "Décrire le rôle de DHCP snooping contre les serveurs DHCP illégitimes et le configurer sur un commutateur d'accès",
    "Assembler un modèle de configuration de port d'accès sécurisé pour le projet du module"
  ],
  prerequis: [
    "Chapitre m07-c04 : Spanning Tree, PortFast, BPDU Guard et état err-disabled",
    "Chapitre m07-c03 : ports d'accès, VLAN voix et trunks 802.1Q",
    "Chapitre m07-c01 : table MAC et attaque par débordement de table",
    "Notion de DHCP (attribution automatique des adresses IP) ; le processus détaillé est étudié au chapitre m09-c04"
  ],
  cours: `
<h2>Introduction : plus de débit, moins de risques</h2>
<p>Ce dernier chapitre du module m07 traite deux sujets qui concernent les mêmes équipements, mais pas les mêmes ports. Le premier porte sur les liens entre commutateurs : comment additionner plusieurs câbles pour obtenir plus de débit et de redondance sans que Spanning Tree en bloque la moitié ? C'est le rôle de l'agrégation de liens, appelée <strong>EtherChannel</strong> chez Cisco. Le second porte sur les ports d'accès, ceux où se branchent les utilisateurs : comment empêcher qu'un appareil inconnu, un petit commutateur ou un faux serveur DHCP n'y perturbe le réseau ? Ce sont les fonctions de <strong>sécurité des ports</strong> (<em>port-security</em>) et de <strong>DHCP snooping</strong>, qui complètent BPDU Guard, vu au chapitre m07-c04.</p>
<p>À la fin du chapitre, vous disposerez d'un modèle complet de configuration pour les trois commutateurs de la maquette de Transports Durand, directement réutilisable dans le projet du module.</p>

<h2>1. Pourquoi agréger des liens</h2>
<h3>Deux câbles valent-ils deux fois plus ?</h3>
<p>Imaginons que l'on relie deux commutateurs par deux câbles pour doubler le débit. Pour Spanning Tree, ces deux câbles forment une boucle : il en bloque un (le choix se fait sur l'identifiant de port, troisième critère de l'élection vu au chapitre m07-c04). On a donc toujours le débit d'un seul lien, et le second ne sert qu'en secours, après une reconvergence.</p>
<p>L'<strong>agrégation de liens</strong> regroupe plusieurs ports physiques en un seul <strong>port logique</strong>, appelé <em>Port-channel</em> chez Cisco (abrégé <code>Po</code>). Spanning Tree, la table MAC et la configuration des VLAN ne voient plus qu'une seule interface. Les avantages sont triples :</p>
<ul>
  <li><strong>Débit</strong> : le trafic est réparti sur tous les liens membres ;</li>
  <li><strong>Redondance sans reconvergence</strong> : la perte d'un membre ne fait que réduire le débit ; le Port-channel reste actif et Spanning Tree n'a rien à recalculer ;</li>
  <li><strong>Simplicité</strong> : la configuration se fait une fois, sur l'interface Port-channel.</li>
</ul>
<figure class="schema">
  <svg viewBox="0 0 640 260" role="img" aria-label="Comparaison : à gauche deux liens parallèles dont un est bloqué par Spanning Tree ; à droite les deux liens regroupés en un Port-channel vu comme un seul port">
    <text class="s-title" x="160" y="22" text-anchor="middle">Sans agrégation</text>
    <text class="s-title" x="480" y="22" text-anchor="middle">Avec EtherChannel</text>
    <rect class="s-accent" x="90" y="40" width="140" height="44" rx="8"/>
    <text class="s-text" x="160" y="67" text-anchor="middle">SW-SIE-02</text>
    <rect class="s-accent" x="90" y="190" width="140" height="44" rx="8"/>
    <text class="s-text" x="160" y="217" text-anchor="middle">SW-SIE-03</text>
    <path class="s-line-accent" d="M130 84 V190"/>
    <path class="s-line" d="M190 84 V190" stroke-dasharray="8 6"/>
    <text class="s-small" x="122" y="140" text-anchor="end">Fa0/23</text>
    <text class="s-small" x="198" y="130">Fa0/24</text>
    <text class="s-small" x="198" y="148">bloqué par STP</text>
    <rect class="s-accent" x="410" y="40" width="140" height="44" rx="8"/>
    <text class="s-text" x="480" y="67" text-anchor="middle">SW-SIE-02</text>
    <rect class="s-accent" x="410" y="190" width="140" height="44" rx="8"/>
    <text class="s-text" x="480" y="217" text-anchor="middle">SW-SIE-03</text>
    <path class="s-line-accent" d="M455 84 V190 M505 84 V190"/>
    <rect class="s-ok" x="420" y="110" width="120" height="56" rx="20"/>
    <text class="s-small" x="480" y="134" text-anchor="middle">Po1</text>
    <text class="s-small" x="480" y="152" text-anchor="middle">un seul port</text>
    <text class="s-small" x="320" y="252" text-anchor="middle">Spanning Tree traite Po1 comme un port unique : les deux liens transmettent ensemble</text>
  </svg>
  <figcaption>L'agrégation transforme deux liens parallèles, dont l'un serait bloqué, en un port logique unique.</figcaption>
</figure>
<h3>La répartition de charge</h3>
<p>Un EtherChannel regroupe jusqu'à <strong>8 liens actifs</strong> de même type. La répartition ne se fait pas trame par trame, ce qui désordonnerait les échanges, mais <strong>par flux</strong> : le commutateur calcule une empreinte à partir de certains champs de la trame (adresses MAC, adresses IP, ou les deux) et choisit un lien membre selon le résultat. Toutes les trames d'un même flux empruntent donc le même lien. Conséquence importante : <strong>un flux unique ne dépasse jamais le débit d'un seul lien</strong>. Une copie de fichier entre deux machines sur un agrégat de deux liens à 1 Gbit/s plafonne à 1 Gbit/s ; c'est l'ensemble des flux de nombreux postes qui profite des 2 Gbit/s.</p>
<p>Sur un 2960, la méthode par défaut se fonde sur l'adresse MAC source. Lorsque la majorité du trafic provient d'un même équipement (le routeur, par exemple), tout passe sur le même lien ; on préfère alors une méthode fondée sur les adresses IP source et destination :</p>
<pre><code class="lang-cisco">SW-SIE-02(config)# port-channel load-balance src-dst-ip
SW-SIE-02(config)# end
SW-SIE-02# show etherchannel load-balance</code></pre>
<p>La méthode est globale au commutateur et n'a pas besoin d'être identique aux deux extrémités : chaque commutateur répartit le trafic qu'il émet. Pour une répartition équilibrée, Cisco conseille un nombre de liens égal à 2, 4 ou 8.</p>

<h2>2. Les protocoles de négociation</h2>
<p>Former un agrégat entre deux commutateurs exige que les deux côtés soient d'accord : regrouper des ports d'un côté seulement crée un comportement incohérent, voire une boucle. Trois façons de procéder existent :</p>
<ul>
  <li><strong>LACP</strong> (<em>Link Aggregation Control Protocol</em>), normalisé par l'IEEE (802.3ad à l'origine, aujourd'hui 802.1AX). Il est compris par tous les constructeurs, par les cartes réseau des serveurs et par les hyperviseurs. Modes : <code>active</code> (propose l'agrégation) et <code>passive</code> (répond seulement).</li>
  <li><strong>PAgP</strong> (<em>Port Aggregation Protocol</em>), propriétaire Cisco et plus ancien. Modes : <code>desirable</code> (propose) et <code>auto</code> (répond seulement).</li>
  <li><strong>Mode on</strong> : agrégation forcée, sans aucun protocole. Aucune vérification n'est faite avec le voisin.</li>
</ul>
<table>
  <thead><tr><th>Côté A</th><th>Côté B</th><th>Résultat</th></tr></thead>
  <tbody>
    <tr><td>active</td><td>active</td><td>Agrégat LACP formé</td></tr>
    <tr><td>active</td><td>passive</td><td>Agrégat LACP formé</td></tr>
    <tr><td>passive</td><td>passive</td><td>Aucun agrégat : personne ne propose</td></tr>
    <tr><td>desirable</td><td>desirable ou auto</td><td>Agrégat PAgP formé</td></tr>
    <tr><td>auto</td><td>auto</td><td>Aucun agrégat</td></tr>
    <tr><td>on</td><td>on</td><td>Agrégat forcé, sans contrôle</td></tr>
    <tr><td>on</td><td>active ou desirable</td><td>Pas d'agrégat cohérent : le côté on regroupe ses ports sans rien vérifier, l'autre côté, faute de réponse à sa négociation, les laisse isolés ; risque de boucle</td></tr>
    <tr><td>LACP (active)</td><td>PAgP (desirable)</td><td>Aucun agrégat : protocoles incompatibles</td></tr>
  </tbody>
</table>
<p>Recommandation : utilisez <strong>LACP en mode active des deux côtés</strong>. Il est standard, il vérifie que les liens aboutissent bien au même équipement voisin, et il retire automatiquement de l'agrégat un lien défaillant ou mal câblé. Le mode <code>on</code> est à réserver aux équipements qui ne parlent aucun protocole : une erreur de câblage ou de configuration y passe inaperçue et peut créer une boucle.</p>
<h3>La cohérence des ports membres</h3>
<p>Tous les ports d'un agrégat doivent avoir des paramètres identiques, faute de quoi le commutateur refuse de les y intégrer ou les suspend :</p>
<ul>
  <li>même vitesse et même duplex (on n'agrège pas un port FastEthernet et un port GigabitEthernet) ;</li>
  <li>même mode (tous en accès, ou tous en trunk) ;</li>
  <li>en accès, même VLAN ; en trunk, même VLAN natif et même liste de VLAN autorisés ;</li>
  <li>des deux côtés du lien, des réglages concordants, comme pour tout trunk (m07-c03).</li>
</ul>
<p>La méthode sûre consiste à préparer les ports membres à l'identique, à les placer dans le groupe, puis à configurer l'interface Port-channel : les modifications ultérieures se font <strong>sur le Port-channel</strong>, qui les répercute sur ses membres. Modifier un seul membre crée justement l'incohérence qui le fait sortir de l'agrégat.</p>

<h2>3. EtherChannel sur la maquette de Transports Durand</h2>
<h3>Le choix du lien</h3>
<p>Dans la maquette, les commutateurs 2960-24TT ne disposent que de deux ports Gigabit, déjà utilisés par les liens montants. On agrège donc le lien de secours entre SW-SIE-02 et SW-SIE-03 : un second câble relie leurs ports <code>Fa0/23</code>, jusque-là inutilisés et réservés à cet usage (m07-c03), et les deux liens FastEthernet forment le Port-channel 1.</p>
<p>Soyons précis sur l'effet obtenu. Au chapitre m07-c04, le port <code>Fa0/24</code> de SW-SIE-03 était le port alternatif bloqué. Après l'agrégation, c'est le Port-channel 1 tout entier qui occupe cette position : Spanning Tree le traite comme un port unique et le bloque <strong>en bloc</strong> du côté de SW-SIE-03. En fonctionnement normal, il ne transporte donc aucune donnée. Son intérêt apparaît en cas de panne : si le lien <code>Gi0/1</code> de SW-SIE-03 tombe, Po1 devient port racine et l'étage dispose de 200 Mbit/s au lieu de 100 ; et si l'un des deux câbles du secours est lui-même défectueux, Po1 reste actif sur l'autre. En production, sur des Catalyst 9200 dotés de ports montants supplémentaires, on agrège plutôt les liens montants vers le cœur, qui portent le trafic au quotidien.</p>
<h3>La configuration</h3>
<pre><code class="lang-cisco">SW-SIE-02(config)# interface range FastEthernet0/23 - 24
SW-SIE-02(config-if-range)# shutdown
SW-SIE-02(config-if-range)# description Membre Po1 vers SW-SIE-03
SW-SIE-02(config-if-range)# switchport mode trunk
SW-SIE-02(config-if-range)# switchport trunk native vlan 999
SW-SIE-02(config-if-range)# switchport trunk allowed vlan 10,20,30,40,99
SW-SIE-02(config-if-range)# switchport nonegotiate
SW-SIE-02(config-if-range)# channel-group 1 mode active
Creating a port-channel interface Port-channel 1
SW-SIE-02(config-if-range)# exit
SW-SIE-02(config)# interface port-channel 1
SW-SIE-02(config-if)# description Po1 LACP vers SW-SIE-03
SW-SIE-02(config-if)# switchport mode trunk
SW-SIE-02(config-if)# switchport trunk native vlan 999
SW-SIE-02(config-if)# switchport trunk allowed vlan 10,20,30,40,99
SW-SIE-02(config-if)# switchport nonegotiate
SW-SIE-02(config-if)# exit
SW-SIE-02(config)# interface range FastEthernet0/23 - 24
SW-SIE-02(config-if-range)# no shutdown
SW-SIE-02(config-if-range)# end</code></pre>
<ul>
  <li>Les ports sont désactivés pendant la configuration : on évite ainsi qu'un état intermédiaire (un port déjà agrégé, l'autre pas encore) ne crée une boucle transitoire.</li>
  <li><code>Fa0/23</code> sortait du VLAN parking : il reçoit les mêmes paramètres de trunk que <code>Fa0/24</code> avant d'entrer dans le groupe.</li>
  <li><code>channel-group 1 mode active</code> crée le groupe 1 en LACP actif ; l'interface <code>Port-channel1</code> est créée automatiquement, comme l'indique le message (exemple représentatif).</li>
  <li>Le numéro de groupe n'a qu'une valeur locale ; on utilise par convention le même des deux côtés pour faciliter la lecture.</li>
</ul>
<p>La même configuration est appliquée sur SW-SIE-03, avec la description adaptée. Puis on vérifie :</p>
<pre class="terminal">SW-SIE-02# show etherchannel summary
Flags:  D - down        P - bundled in port-channel
        I - stand-alone s - suspended
        H - Hot-standby (LACP only)
        R - Layer3      S - Layer2
        U - in use      f - failed to allocate aggregator

        M - not in use, minimum links not met
        u - unsuitable for bundling
        w - waiting to be aggregated
        d - default port


Number of channel-groups in use: 1
Number of aggregators:           1

Group  Port-channel  Protocol    Ports
------+-------------+-----------+-----------------------------------------------
1      Po1(SU)         LACP      Fa0/23(P)   Fa0/24(P)</pre>
<p>Exemple représentatif. Lisez les drapeaux : <strong>SU</strong> pour le Port-channel signifie « de niveau 2 » (<em>S</em>) et « en service » (<em>U</em>) ; <strong>P</strong> pour chaque membre signifie « intégré à l'agrégat ». Les situations anormales se reconnaissent aussi par leurs drapeaux : <em>SD</em> (Port-channel hors service), <em>s</em> (membre suspendu, souvent pour un paramètre incohérent), <em>I</em> (port isolé, qui fonctionne seul parce que le voisin ne négocie pas), <em>D</em> (membre sans lien).</p>
<p>D'autres commandes complètent le contrôle : <code>show etherchannel port-channel</code> (détail du groupe et protocole), <code>show lacp neighbor</code> (le voisin LACP vu sur chaque port), <code>show interfaces port-channel 1</code> (débit cumulé et compteurs), <code>show interfaces trunk</code>, où le trunk apparaît désormais sous le nom <code>Po1</code> et non plus sous celui des ports membres, et <code>show spanning-tree vlan 20</code>, où <code>Po1</code> remplace <code>Fa0/23</code> et <code>Fa0/24</code>, avec le rôle alternatif sur SW-SIE-03.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Dans un entrepôt logistique, l'administrateur système relie son hyperviseur au commutateur par deux cartes réseau et les regroupe, côté serveur, en agrégation statique, l'équivalent du mode <code>on</code>. Côté commutateur, rien n'a été configuré : les deux ports sont de simples trunks indépendants. Le commutateur voit alors les mêmes adresses MAC de machines virtuelles arriver tantôt par un port, tantôt par l'autre. Le journal se remplit de messages <code>MACFLAP_NOTIF</code> (m07-c01), et les machines virtuelles subissent des pertes de paquets intermittentes, très difficiles à relier à leur cause. La correction consiste à configurer les deux côtés de façon cohérente : agrégat LACP <code>channel-group 2 mode active</code> sur les deux ports du commutateur, avec les mêmes paramètres de trunk, et mode LACP (802.3ad) sur l'agrégat de l'hyperviseur. Les messages de battement disparaissent aussitôt.</p></div>

<h2>4. La sécurité des ports</h2>
<h3>Le principe</h3>
<p>Le chapitre m07-c01 a montré deux menaces liées aux ports d'accès : le branchement d'un appareil non autorisé (le portable du stagiaire sur la prise du bureau 2.14) et l'attaque par débordement de table MAC. La <strong>sécurité des ports</strong> répond aux deux : elle limite le nombre d'adresses MAC autorisées sur un port et, éventuellement, fixe lesquelles. Toute trame venant d'une adresse en trop ou non autorisée déclenche une <strong>violation</strong>.</p>
<pre class="schema">
  Trame reçue sur un port protégé, adresse MAC source = M
        │
        ▼
  M fait-elle partie des adresses sécurisées du port ? ── oui ──► trame acceptée
        │ non
        ▼
  Le nombre maximal d'adresses est-il atteint ?
        ├── non ──► M est apprise (dynamique ou collante) ──► trame acceptée
        │
        └── oui ──► VIOLATION ──► action selon le mode :
                       protect  : trame rejetée, rien d'autre
                       restrict : trame rejetée, message, compteur +1
                       shutdown : port en err-disabled (défaut)
</pre>
<h3>Les prérequis</h3>
<p>La sécurité des ports ne s'active que sur un port configuré <strong>statiquement</strong> en accès (ou en trunk) : un port resté en mode dynamique refuse la commande avec un message du type « Command rejected: FastEthernet0/5 is a dynamic port » (exemple représentatif). C'est une raison de plus pour configurer explicitement chaque port en <code>switchport mode access</code> (m07-c03).</p>
<h3>La configuration</h3>
<p>Voici la configuration des ports utilisateurs de SW-SIE-02, qui accueillent chacun un téléphone IP et un poste :</p>
<pre><code class="lang-cisco">SW-SIE-02(config)# interface range FastEthernet0/1 - 20
SW-SIE-02(config-if-range)# switchport mode access
SW-SIE-02(config-if-range)# switchport port-security
SW-SIE-02(config-if-range)# switchport port-security maximum 3
SW-SIE-02(config-if-range)# switchport port-security violation shutdown
SW-SIE-02(config-if-range)# switchport port-security mac-address sticky
SW-SIE-02(config-if-range)# end</code></pre>
<ul>
  <li><code>switchport port-security</code> <strong>active</strong> la fonction. C'est l'oubli le plus courant : sans cette ligne, toutes les autres commandes sont acceptées et enregistrées, mais rien n'est appliqué.</li>
  <li><code>switchport port-security maximum 3</code> fixe le nombre d'adresses autorisées (1 par défaut). Sur un port doté d'un VLAN voix, la documentation Cisco recommande de compter deux adresses pour le téléphone, dont l'adresse peut être apprise à la fois dans le VLAN voix et dans le VLAN de données, plus le nombre de postes autorisés derrière lui : d'où 3 pour un téléphone et un poste. Sur un port sans téléphone (imprimante, poste seul), on garde 1.</li>
  <li><code>switchport port-security violation shutdown</code> choisit le mode de violation ; c'est la valeur par défaut, écrite ici pour être explicite.</li>
  <li><code>switchport port-security mac-address sticky</code> rend les adresses apprises <strong>collantes</strong> (<em>sticky</em>) : les premières adresses vues sur le port sont automatiquement inscrites dans la configuration en cours, comme si on les avait saisies à la main.</li>
</ul>
<p>Après quelques minutes de fonctionnement, la configuration du port contient les adresses apprises (exemple représentatif) :</p>
<pre class="terminal">SW-SIE-02# show running-config interface FastEthernet0/12
interface FastEthernet0/12
 description Poste utilisateur
 switchport access vlan 20
 switchport mode access
 switchport voice vlan 30
 switchport port-security maximum 3
 switchport port-security
 switchport port-security mac-address sticky
 switchport port-security mac-address sticky 3c52.8211.4a0c
 switchport port-security mac-address sticky 0021.a0f1.3c12 vlan voice
 spanning-tree portfast
 spanning-tree bpduguard enable</pre>
<div class="callout warn"><strong>Piège</strong><p>Les adresses collantes sont écrites dans la <strong>running-config</strong>. Si vous n'enregistrez pas (<code>copy running-config startup-config</code>), elles sont perdues au prochain redémarrage et le commutateur réapprend les premières adresses qui se présentent, y compris celle d'un éventuel intrus. À l'inverse, quand un poste est légitimement remplacé, l'ancienne adresse collante occupe toujours une place : il faut la retirer (<code>no switchport port-security mac-address sticky</code> suivi de l'adresse, ou, sur équipement réel, <code>clear port-security sticky interface</code> suivi du port).</p></div>
<p>On peut aussi déclarer une adresse statique, pour un équipement fixe comme une imprimante : <code>switchport port-security mac-address 0017.c8a2.5b10</code>. Enfin, un délai de vieillissement permet de libérer les adresses dynamiques inutilisées (<code>switchport port-security aging time 60</code>, en minutes, avec <code>aging type inactivity</code> pour ne compter que l'inactivité) ; il est utile sur les prises des salles de réunion, où se succèdent des portables différents.</p>
<h3>Les modes de violation</h3>
<table>
  <thead><tr><th>Mode</th><th>Trames de l'adresse fautive</th><th>Message dans le journal et alerte SNMP</th><th>Compteur de violations</th><th>Port</th></tr></thead>
  <tbody>
    <tr><td><code>protect</code></td><td>rejetées</td><td>non</td><td>non incrémenté</td><td>reste actif</td></tr>
    <tr><td><code>restrict</code></td><td>rejetées</td><td>oui</td><td>incrémenté</td><td>reste actif</td></tr>
    <tr><td><code>shutdown</code> (défaut)</td><td>rejetées, ainsi que tout le reste</td><td>oui</td><td>incrémenté</td><td>err-disabled</td></tr>
  </tbody>
</table>
<p>Le choix dépend du contexte. <code>shutdown</code> est le plus sûr et le plus visible : le port est coupé et l'utilisateur appelle le support, ce qui permet de constater l'anomalie. <code>restrict</code> laisse travailler les équipements légitimes tout en signalant l'intrusion au serveur de supervision (m14-c02) : c'est un bon compromis pour les ports sensibles à l'interruption. <code>protect</code> est déconseillé : il rejette en silence, et personne ne saura jamais qu'il s'est passé quelque chose. Transports Durand retient <code>shutdown</code> sur les ports utilisateurs.</p>
<h3>Vérifier</h3>
<pre class="terminal">SW-SIE-02# show port-security interface FastEthernet0/12
Port Security              : Enabled
Port Status                : Secure-up
Violation Mode             : Shutdown
Aging Time                 : 0 mins
Aging Type                 : Absolute
SecureStatic Address Aging : Disabled
Maximum MAC Addresses      : 3
Total MAC Addresses        : 2
Configured MAC Addresses   : 0
Sticky MAC Addresses       : 2
Last Source Address:Vlan   : 3c52.8211.4a0c:20
Security Violation Count   : 0</pre>
<p>Exemple représentatif. Les lignes essentielles sont l'état du port (<em>Secure-up</em> en fonctionnement normal, <em>Secure-shutdown</em> après une violation en mode shutdown), le mode, le maximum, le nombre d'adresses connues et le compteur de violations. <code>show port-security</code> sans argument résume tous les ports protégés en un tableau, et <code>show port-security address</code> liste toutes les adresses sécurisées du commutateur avec leur port et leur VLAN.</p>
<h3>Traiter une violation</h3>
<p>En mode shutdown, une violation produit les messages suivants, que l'on retrouvera au chapitre m15-c02 (exemple représentatif) :</p>
<pre class="terminal">%PORT_SECURITY-2-PSECURE_VIOLATION: Security violation occurred, caused by MAC address 9c6b.0047.a1d2 on port FastEthernet0/14.
%PM-4-ERR_DISABLE: psecure-violation error detected on Fa0/14, putting Fa0/14 in err-disable state</pre>
<p>La démarche est la même que pour BPDU Guard (m07-c04) : lire le journal, identifier l'adresse fautive et l'appareil correspondant, supprimer la cause, puis réactiver le port par <code>shutdown</code> suivi de <code>no shutdown</code> en mode interface. Si l'appareil est légitime (poste remplacé), mettez d'abord à jour les adresses autorisées.</p>
<h3>La réactivation automatique</h3>
<p>Sur un équipement réel, IOS peut réactiver automatiquement les ports err-disabled au bout d'un délai, cause par cause :</p>
<pre><code class="lang-cisco">SW-SIE-02(config)# errdisable recovery cause psecure-violation
SW-SIE-02(config)# errdisable recovery cause bpduguard
SW-SIE-02(config)# errdisable recovery interval 300
SW-SIE-02(config)# end
SW-SIE-02# show errdisable recovery
SW-SIE-02# show interfaces status err-disabled</code></pre>
<p>Le délai par défaut est de 300 secondes. Cette réactivation est pratique sur un site sans technicien, mais elle a un revers : si la cause n'est pas supprimée, le port retombe en err-disabled à chaque réactivation, et l'anomalie peut rester longtemps inaperçue si personne ne surveille les journaux. Elle ne remplace donc pas la supervision. La prise en charge de ces commandes par Packet Tracer n'est pas garantie : en TP, réactivez les ports à la main.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Trois semaines après la mise en place de la sécurité des ports chez Transports Durand, un commercial appelle le support : son poste et son téléphone du bureau 2.14 ne fonctionnent plus. Sur SW-SIE-02, <code>show interfaces status</code> montre <code>Fa0/14</code> en <em>err-disabled</em>, et le journal indique une violation causée par une adresse inconnue. Sur place, le technicien découvre un petit commutateur personnel glissé sous le bureau : le commercial voulait brancher en même temps son portable et une station d'accueil pour sa tablette. Au-delà de trois adresses, la violation a coupé le port. Le commutateur personnel est retiré, le port réactivé par <code>shutdown</code> puis <code>no shutdown</code>, et le besoin réel, une seconde prise, est traité par une demande de câblage. Sans la sécurité des ports, ce petit commutateur aurait pu, un jour, créer une boucle ou introduire un appareil non maîtrisé dans le VLAN des utilisateurs.</p></div>
<h3>Les limites</h3>
<p>La sécurité des ports contrôle des adresses MAC, et une adresse MAC se falsifie en une commande sur n'importe quel système. Un intrus qui relève l'adresse d'une imprimante peut la reprendre et se brancher à sa place. La protection complète repose sur l'authentification des équipements avant l'accès au réseau, la norme <strong>802.1X</strong>, couplée à un serveur RADIUS, qui dépasse le cadre de ce module. La sécurité des ports reste néanmoins une mesure simple, efficace contre les erreurs et les intrusions opportunistes, et elle neutralise l'attaque par débordement de table MAC (m07-c01).</p>

<h2>5. DHCP snooping : contre les faux serveurs DHCP</h2>
<h3>La menace</h3>
<p>Un poste qui démarre diffuse une demande DHCP et accepte la première offre reçue (m09-c04). Si un autre équipement du même VLAN joue le rôle de serveur DHCP, il peut répondre plus vite que le serveur légitime et distribuer des adresses fausses, voire désigner sa propre adresse comme passerelle ou comme serveur DNS pour intercepter le trafic. Le cas le plus fréquent n'a rien de malveillant : une box ou un petit routeur domestique branché par un port LAN sur une prise de l'entreprise.</p>
<h3>Le principe</h3>
<p><strong>DHCP snooping</strong> classe les ports du commutateur en deux catégories :</p>
<ul>
  <li>les ports <strong>de confiance</strong> (<em>trusted</em>) : ceux par lesquels arrivent les réponses du serveur légitime, c'est-à-dire les liens montants vers les autres commutateurs et vers le routeur qui assure le relais DHCP ;</li>
  <li>les ports <strong>non fiables</strong> (<em>untrusted</em>), tous les autres par défaut : les messages de serveur DHCP (offres, acquittements) qui y arrivent sont détruits. Les clients peuvent toujours y émettre leurs demandes.</li>
</ul>
<figure class="schema">
  <svg viewBox="0 0 640 272" role="img" aria-label="DHCP snooping sur SW-SIE-02 : le lien montant Gi0/1 vers le serveur DHCP légitime est de confiance, le port Fa0/7 où une box domestique est branchée est non fiable et ses offres DHCP sont rejetées">
    <rect class="s-ok" x="230" y="20" width="180" height="50" rx="8"/>
    <text class="s-text" x="320" y="42" text-anchor="middle">RT-SIE-01 (relais)</text>
    <text class="s-small" x="320" y="60" text-anchor="middle">vers SRV-DC01 10.10.10.10</text>
    <path class="s-line-accent" d="M320 70 V120"/>
    <text class="s-small" x="330" y="100">Gi0/1 : de confiance (via SW-SIE-01)</text>
    <rect class="s-accent" x="230" y="120" width="180" height="50" rx="8"/>
    <text class="s-title" x="320" y="150" text-anchor="middle">SW-SIE-02</text>
    <path class="s-line" d="M260 170 L120 200 M380 170 L520 200"/>
    <rect class="s-box" x="40" y="200" width="160" height="40" rx="6"/>
    <text class="s-small" x="120" y="224" text-anchor="middle">PC-SIE-012 (Fa0/12)</text>
    <rect class="s-warm" x="440" y="200" width="160" height="40" rx="6"/>
    <text class="s-small" x="520" y="224" text-anchor="middle">Box domestique (Fa0/7)</text>
    <text class="s-small" x="520" y="262" text-anchor="middle">non fiable : offres rejetées</text>
    <text class="s-small" x="120" y="262" text-anchor="middle">non fiable : demandes admises</text>
  </svg>
  <figcaption>Seuls les ports de confiance peuvent faire entrer des réponses de serveur DHCP ; une box branchée sur une prise d'accès ne peut plus distribuer d'adresses.</figcaption>
</figure>
<p>En observant les échanges légitimes, le commutateur construit en outre une <strong>table de liaisons</strong> (<em>binding table</em>) qui associe chaque adresse IP attribuée à une adresse MAC, un VLAN et un port. Cette table sert de base à d'autres protections, comme l'inspection ARP dynamique (DAI, <em>Dynamic ARP Inspection</em>), qui bloque les réponses ARP falsifiées ; sa mise en œuvre sort du cadre de ce chapitre.</p>
<h3>La configuration</h3>
<pre><code class="lang-cisco">SW-SIE-02(config)# ip dhcp snooping
SW-SIE-02(config)# ip dhcp snooping vlan 20,30
SW-SIE-02(config)# no ip dhcp snooping information option
SW-SIE-02(config)# interface GigabitEthernet0/1
SW-SIE-02(config-if)# ip dhcp snooping trust
SW-SIE-02(config-if)# exit
SW-SIE-02(config)# interface port-channel 1
SW-SIE-02(config-if)# ip dhcp snooping trust
SW-SIE-02(config-if)# exit
SW-SIE-02(config)# interface range FastEthernet0/1 - 20
SW-SIE-02(config-if-range)# ip dhcp snooping limit rate 15
SW-SIE-02(config-if-range)# end
SW-SIE-02# show ip dhcp snooping
SW-SIE-02# show ip dhcp snooping binding</code></pre>
<ul>
  <li>Deux commandes globales sont nécessaires : <code>ip dhcp snooping</code> active la fonction, <code>ip dhcp snooping vlan</code> précise les VLAN surveillés. L'une sans l'autre ne fait rien.</li>
  <li>Le lien montant <code>Gi0/1</code> est de confiance, ainsi que <code>Po1</code>, par lequel passeraient les réponses du serveur si le lien montant tombait. <strong>Oublier un port de confiance coupe le DHCP</strong> de tout le commutateur : c'est l'erreur la plus courante, et le premier point à vérifier si les postes n'obtiennent plus d'adresse après l'activation.</li>
  <li>Par défaut, le commutateur insère dans les demandes l'option DHCP 82, qui décrit le port d'origine. Selon le relais et le serveur, des demandes ainsi marquées peuvent être rejetées ; la commande <code>no ip dhcp snooping information option</code> est fréquemment nécessaire quand le relais est assuré par un routeur (m09-c05). Vérifiez le comportement sur votre infrastructure.</li>
  <li><code>ip dhcp snooping limit rate 15</code> limite à 15 le nombre de messages DHCP par seconde sur chaque port d'accès, contre l'épuisement volontaire de la plage d'adresses ; un port qui dépasse la limite passe en err-disabled.</li>
</ul>
<p>La prise en charge de DHCP snooping par Packet Tracer existe dans les versions récentes, mais certaines options peuvent manquer : en TP, vérifiez chaque commande et signalez celles qui sont refusées.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Un lundi matin, six postes du service Exploitation de Transports Durand, desservi par SW-SIE-03, n'accèdent plus à l'application de suivi des tournées. <code>ipconfig</code> montre des adresses en <code>192.168.1.x</code> et une passerelle <code>192.168.1.1</code> : un chauffeur avait branché, pour recharger et configurer un boîtier de géolocalisation, un petit routeur Wi-Fi personnel sur une prise libre, oubliée active. Ce routeur distribuait ses propres adresses aux postes qui renouvelaient leur bail. Le technicien localise le port grâce à la table MAC (m07-c01), retire l'appareil et force le renouvellement des baux (<code>ipconfig /release</code> puis <code>ipconfig /renew</code>). L'incident a conduit à activer DHCP snooping sur SW-SIE-02 et SW-SIE-03 et à vérifier que tous les ports libres étaient bien désactivés dans le VLAN parking.</p></div>

<h2>6. Le modèle complet de la maquette</h2>
<p>Ce chapitre clôt la configuration de commutation de la maquette. Voici le modèle d'un port d'accès utilisateur, qui rassemble les acquis des chapitres m07-c02 à m07-c05 :</p>
<pre><code class="lang-cisco">interface range FastEthernet0/1 - 20
 description Poste utilisateur
 switchport mode access
 switchport access vlan 20
 switchport voice vlan 30
 switchport port-security
 switchport port-security maximum 3
 switchport port-security violation shutdown
 switchport port-security mac-address sticky
 spanning-tree portfast
 spanning-tree bpduguard enable
 ip dhcp snooping limit rate 15
 no shutdown</code></pre>
<p>Et la liste de contrôle d'un commutateur d'accès prêt pour la production, que le projet du module vous demandera d'appliquer :</p>
<table>
  <thead><tr><th>Domaine</th><th>Contrôle</th><th>Commande de vérification</th></tr></thead>
  <tbody>
    <tr><td>Base (m07-c02)</td><td>Nom, enable secret, comptes locaux, SSH v2 seul, SVI dans le VLAN 99, passerelle</td><td><code>show running-config</code>, <code>show ip ssh</code>, <code>show ip interface brief</code></td></tr>
    <tr><td>VLAN (m07-c03)</td><td>VLAN créés et nommés, ports d'accès statiques, VLAN parking, VTP transparent</td><td><code>show vlan brief</code>, <code>show vtp status</code></td></tr>
    <tr><td>Trunks (m07-c03)</td><td>Mode trunk statique, natif 999, liste autorisée, DTP désactivé</td><td><code>show interfaces trunk</code></td></tr>
    <tr><td>Spanning Tree (m07-c04)</td><td>Rapid PVST+, racine et secours fixés, PortFast et BPDU Guard sur l'accès</td><td><code>show spanning-tree</code>, <code>show spanning-tree summary</code></td></tr>
    <tr><td>Agrégation (m07-c05)</td><td>LACP actif des deux côtés, membres cohérents</td><td><code>show etherchannel summary</code></td></tr>
    <tr><td>Sécurité d'accès (m07-c05)</td><td>Port-security activée, adresses collantes enregistrées, DHCP snooping et ports de confiance</td><td><code>show port-security</code>, <code>show ip dhcp snooping</code></td></tr>
    <tr><td>Enregistrement</td><td>Configuration enregistrée et archivée</td><td><code>show startup-config</code></td></tr>
  </tbody>
</table>

<h2>Conclusion</h2>
<p>EtherChannel regroupe plusieurs liens physiques en un port logique : le débit s'additionne entre flux, la perte d'un membre ne provoque aucune reconvergence, et Spanning Tree ne voit qu'un seul port. LACP en mode actif des deux côtés est le choix recommandé, à condition que tous les membres aient des paramètres identiques et que la configuration soit faite sur l'interface Port-channel. Côté utilisateurs, la sécurité des ports limite et fige les adresses MAC autorisées, avec trois réactions possibles à une violation, dont la mise en err-disabled par défaut ; DHCP snooping empêche les faux serveurs DHCP de distribuer des adresses ; BPDU Guard, vu au chapitre précédent, coupe les ports où apparaît un commutateur. Ensemble, ces mesures font d'un commutateur d'accès un équipement maîtrisé. Le module m08 franchit l'étape suivante : faire communiquer les VLAN entre eux et avec l'agence de Grenoble, en commençant par les principes du routage (m08-c01) puis le routage inter-VLAN (m08-c03).</p>
`,
  resume: [
    "EtherChannel regroupe jusqu'à 8 liens actifs en un port logique Port-channel, que Spanning Tree traite comme un port unique.",
    "La charge est répartie par flux selon une empreinte (MAC ou IP) : un flux unique ne dépasse jamais le débit d'un lien membre ; port-channel load-balance src-dst-ip améliore la répartition.",
    "LACP (IEEE 802.1AX, modes active et passive) est standard ; PAgP (desirable et auto) est propriétaire Cisco ; le mode on force l'agrégat sans aucune vérification.",
    "active avec active ou passive forme un agrégat ; passive avec passive, auto avec auto, on avec un protocole, ou LACP avec PAgP n'en forment pas.",
    "Les membres doivent avoir vitesse, duplex, mode, VLAN natif et VLAN autorisés identiques ; on configure ensuite l'interface Port-channel, qui répercute sur ses membres.",
    "show etherchannel summary : SU pour un Port-channel de niveau 2 en service, P pour un membre intégré, s pour suspendu, I pour isolé.",
    "La sécurité des ports exige un port en mode statique et la commande switchport port-security pour être active ; maximum, mac-address sticky et violation complètent la configuration.",
    "Avec un téléphone IP, Cisco recommande de compter deux adresses pour le téléphone plus les postes autorisés, soit 3 pour un poste.",
    "Les adresses collantes sont écrites dans la running-config et doivent être enregistrées par copy running-config startup-config.",
    "Violation : protect rejette en silence, restrict rejette et signale, shutdown (défaut) met le port en err-disabled.",
    "Un port err-disabled se réactive par shutdown puis no shutdown après suppression de la cause ; errdisable recovery automatise la réactivation sur équipement réel.",
    "DHCP snooping rejette les réponses DHCP reçues sur les ports non fiables ; les liens montants vers le serveur ou le relais doivent être déclarés ip dhcp snooping trust."
  ],
  glossaire: [
    { terme: "EtherChannel", definition: "Technologie Cisco d'agrégation de plusieurs liens Ethernet physiques en un seul lien logique." },
    { terme: "Port-channel", definition: "Interface logique (Po) qui représente un agrégat EtherChannel et porte sa configuration." },
    { terme: "LACP", definition: "Link Aggregation Control Protocol : protocole normalisé de négociation des agrégats de liens, avec les modes active et passive." },
    { terme: "PAgP", definition: "Port Aggregation Protocol : protocole propriétaire Cisco de négociation des agrégats, avec les modes desirable et auto." },
    { terme: "Mode on", definition: "Agrégation forcée sans protocole de négociation, donc sans vérification de la configuration du voisin." },
    { terme: "Répartition de charge par flux", definition: "Choix du lien membre d'un agrégat d'après une empreinte calculée sur les adresses de la trame, toutes les trames d'un flux suivant le même lien." },
    { terme: "Sécurité des ports (port-security)", definition: "Fonction qui limite le nombre d'adresses MAC autorisées sur un port de commutateur et réagit aux adresses en trop." },
    { terme: "Adresse collante (sticky)", definition: "Adresse MAC apprise dynamiquement par la sécurité des ports puis inscrite automatiquement dans la configuration en cours." },
    { terme: "Violation de sécurité", definition: "Arrivée sur un port protégé d'une trame dont l'adresse source n'est pas autorisée alors que le maximum est atteint." },
    { terme: "Mode protect", definition: "Mode de violation qui rejette les trames fautives sans message ni compteur." },
    { terme: "Mode restrict", definition: "Mode de violation qui rejette les trames fautives, journalise l'événement et incrémente le compteur de violations, le port restant actif." },
    { terme: "Mode shutdown", definition: "Mode de violation par défaut, qui place le port en état err-disabled." },
    { terme: "errdisable recovery", definition: "Mécanisme d'IOS qui réactive automatiquement, après un délai (300 secondes par défaut), les ports err-disabled pour les causes choisies." },
    { terme: "DHCP snooping", definition: "Fonction de commutateur qui rejette les réponses de serveur DHCP reçues sur les ports non fiables et construit une table des baux attribués." },
    { terme: "Port de confiance", definition: "Port déclaré par ip dhcp snooping trust, par lequel les réponses du serveur DHCP légitime sont autorisées à entrer." },
    { terme: "802.1X", definition: "Norme d'authentification des équipements avant l'accès à un port réseau, généralement couplée à un serveur RADIUS." }
  ],
  videos: [
    { type: "chaine", titre: "Formip", detail: "Chaîne francophone orientée Cisco : rechercher ses vidéos sur EtherChannel, LACP et la sécurité des ports." },
    { type: "recherche", titre: "etherchannel lacp packet tracer configuration", detail: "Configuration d'un agrégat LACP entre deux commutateurs et lecture de show etherchannel summary." },
    { type: "recherche", titre: "port security cisco sticky violation shutdown restrict protect", detail: "Démonstration des trois modes de violation et réactivation d'un port err-disabled." },
    { type: "recherche", titre: "dhcp snooping cisco explication rogue dhcp", detail: "Principe des ports de confiance et démonstration du blocage d'un faux serveur DHCP." },
    { type: "chaine", titre: "Hamza Kondah", detail: "Chaîne francophone consacrée à la sécurité informatique : rechercher ses contenus sur les attaques de niveau 2 et leurs contre-mesures." }
  ]
});

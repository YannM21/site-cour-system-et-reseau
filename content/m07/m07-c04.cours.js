COURSE.registerChapter({
  id: "m07-c04",
  objectifs: [
    "Expliquer pourquoi une boucle de commutation paralyse un réseau (tempête de diffusion, instabilité de la table MAC, trames dupliquées)",
    "Déterminer, à partir des priorités, des adresses et des coûts, le pont racine, les ports racine, les ports désignés et les ports bloqués d'une topologie",
    "Décrire les états des ports en STP 802.1D et en RSTP 802.1w, ainsi que leurs temps de convergence",
    "Configurer Rapid PVST+, fixer le pont racine et son secours par la priorité, et activer PortFast et BPDU Guard sur les ports d'accès",
    "Interpréter la sortie de show spanning-tree pour vérifier le rôle et l'état de chaque port",
    "Réagir à un port err-disabled par BPDU Guard en traitant la cause avant de le réactiver"
  ],
  prerequis: [
    "Chapitre m07-c03 : VLAN, trunks et maquette de Transports Durand",
    "Chapitre m07-c01 : inondation, table MAC et battement d'adresse MAC",
    "Chapitre m07-c02 : modes et commandes de base d'IOS"
  ],
  cours: `
<h2>Introduction : la redondance et son prix</h2>
<p>Un réseau d'entreprise ne doit pas dépendre d'un seul câble. Chez Transports Durand, si le lien entre SW-SIE-01 et SW-SIE-03 est coupé (câble arraché lors de travaux, port défectueux), tout un étage perd l'accès aux serveurs, à la téléphonie et à Internet. C'est pourquoi la maquette du module comporte un lien de secours entre SW-SIE-02 et SW-SIE-03 (<code>Fa0/24</code> de chaque côté, m07-c03). Mais ce lien crée un triangle, donc une <strong>boucle</strong> : une trame peut partir de SW-SIE-01 et y revenir par l'autre côté.</p>
<p>Au niveau 2, une boucle est une panne grave, capable de paralyser un site entier en quelques secondes. Le protocole Spanning Tree (STP, <em>Spanning Tree Protocol</em>, littéralement « arbre couvrant ») permet de conserver des liens redondants tout en évitant les boucles : il bloque logiquement les liens en trop, et les réactive automatiquement en cas de panne. Ce chapitre explique son fonctionnement, sa version rapide RSTP, sa configuration sur les commutateurs Cisco et les protections indispensables des ports d'accès. Il est court mais exigeant : la logique d'élection doit être parfaitement maîtrisée, car elle revient dans tous les diagnostics et tous les examens.</p>

<h2>1. Pourquoi une boucle est catastrophique</h2>
<p>Un paquet IP possède un champ TTL décrémenté à chaque routeur, qui le détruit au bout d'un certain nombre de sauts (m08-c01). <strong>Une trame Ethernet n'a rien d'équivalent</strong> : dans une boucle, elle peut tourner indéfiniment. Trois phénomènes se combinent :</p>
<ul>
  <li><strong>La tempête de diffusion</strong> (<em>broadcast storm</em>) : une diffusion, par exemple une requête ARP, est inondée par chaque commutateur sur tous ses ports ; elle revient par l'autre côté de la boucle, est de nouveau inondée, et ainsi de suite. Les copies se multiplient à chaque passage. En quelques secondes, les liens sont saturés, les processeurs des commutateurs sont à 100 % et chaque poste doit traiter des milliers de diffusions par seconde.</li>
  <li><strong>L'instabilité de la table MAC</strong> : le commutateur voit la même adresse source arriver alternativement par deux ports et réécrit sans cesse sa table. C'est le battement d'adresse MAC (<code>MACFLAP_NOTIF</code>) décrit au chapitre m07-c01.</li>
  <li><strong>Les trames dupliquées</strong> : une trame unicast inconnue arrive plusieurs fois à son destinataire, par plusieurs chemins.</li>
</ul>
<pre class="schema">
                 SW-SIE-01
               ▲  │    │  ▲
     copie 3   │  │    │  │   copie 2
               │  ▼    ▼  │
           SW-SIE-02 ◄──────► SW-SIE-03
                 ▲   copie 1    │
                 │              ▼
   PC-SIE-012 : une requête ARP (diffusion)
   → inondée par SW-SIE-02 vers SW-SIE-01 ET vers SW-SIE-03
   → chacun l'inonde à son tour vers l'autre… sans fin,
     et chaque nouvelle diffusion s'ajoute aux précédentes
</pre>
<p>Une boucle ne s'arrête pas d'elle-même : seule la suppression physique du lien, ou un mécanisme comme Spanning Tree, peut l'interrompre.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Dans une agence immobilière équipée de petits commutateurs non gérés, donc sans Spanning Tree, une personne de l'entretien rebranche « proprement » un câble qui pendait : elle le connecte entre deux prises murales libres de la salle de réunion. En moins d'une minute, plus rien ne fonctionne : postes figés, téléphones muets, voyants de tous les ports allumés en continu. Le prestataire, appelé en urgence, débranche les câbles un par un jusqu'à trouver celui qui fait revenir le réseau. Une heure et demie d'arrêt pour un seul câble. Avec des commutateurs gérés exécutant Spanning Tree et des ports d'accès protégés par BPDU Guard (section 6), l'incident se serait limité à la désactivation d'un port.</p></div>

<h2>2. Le principe de Spanning Tree</h2>
<h3>Un arbre sans boucle</h3>
<p>Spanning Tree, normalisé à l'origine par l'IEEE sous le nom 802.1D, transforme une topologie maillée en un <strong>arbre</strong> : un seul chemin actif entre deux points quelconques. Pour cela, les commutateurs (appelés « ponts » dans le vocabulaire du protocole, voir m07-c01) échangent des messages de service, les <strong>BPDU</strong> (<em>Bridge Protocol Data Units</em>), émis par défaut toutes les <strong>2 secondes</strong> (<em>hello time</em>). Grâce à ces messages, ils procèdent à une élection en trois temps :</p>
<ol>
  <li>élire un <strong>pont racine</strong> (<em>root bridge</em>), le sommet de l'arbre ;</li>
  <li>sur chaque autre commutateur, choisir un <strong>port racine</strong> (<em>root port</em>) : le port qui offre le meilleur chemin vers le pont racine ;</li>
  <li>sur chaque segment (chaque lien), choisir un <strong>port désigné</strong> (<em>designated port</em>) : celui qui offre le meilleur chemin vers le pont racine pour ce segment.</li>
</ol>
<p>Tous les ports qui ne sont ni racine ni désignés sont <strong>bloqués</strong> : ils ne transmettent aucune trame de données, mais continuent d'écouter les BPDU. Si un lien actif tombe, les BPDU cessent d'arriver ou changent, l'élection est refaite et un port bloqué peut passer en transmission.</p>
<h3>L'identifiant de pont</h3>
<p>Chaque commutateur possède un <strong>identifiant de pont</strong> (BID, <em>Bridge ID</em>) de 8 octets :</p>
<pre class="schema">
 ┌──────────────────┬────────────────────┬──────────────────┐
 │ Priorité         │ Extension d'ID     │ Adresse MAC      │
 │ 4 bits           │ système, 12 bits   │ 48 bits          │
 │ multiple de 4096 │ = numéro de VLAN   │                  │
 └──────────────────┴────────────────────┴──────────────────┘
   défaut : 32768     ex. VLAN 20 → 20     ex. 0019.e7a1.1100
   priorité affichée = 32768 + 20 = 32788
</pre>
<p>La priorité par défaut est <strong>32768</strong>. Comme Cisco exécute une instance de Spanning Tree par VLAN (section 4), le numéro de VLAN est ajouté à la priorité : un commutateur non configuré affiche une priorité de 32788 dans le VLAN 20 et de 32778 dans le VLAN 10. La priorité configurable ne peut prendre que des multiples de 4096 (0, 4096, 8192, jusqu'à 61440).</p>
<p><strong>Le pont racine est celui qui a le plus petit BID</strong> : la plus petite priorité, puis, à priorité égale, la plus petite adresse MAC. Si personne n'a touché aux priorités, c'est donc le commutateur à l'adresse MAC la plus basse qui est élu, souvent le plus ancien du réseau, qui n'est presque jamais le mieux placé. C'est pourquoi on fixe toujours le pont racine à la main.</p>
<h3>Le coût des liens</h3>
<p>Le meilleur chemin vers la racine est celui dont le <strong>coût cumulé</strong> (<em>root path cost</em>) est le plus faible. Chaque port a un coût qui dépend de son débit :</p>
<table>
  <thead><tr><th>Débit du lien</th><th>Coût, méthode courte (802.1D d'origine)</th><th>Coût, méthode longue (802.1D-2004)</th></tr></thead>
  <tbody>
    <tr><td>10 Mbit/s</td><td>100</td><td>2 000 000</td></tr>
    <tr><td>100 Mbit/s</td><td>19</td><td>200 000</td></tr>
    <tr><td>1 Gbit/s</td><td>4</td><td>20 000</td></tr>
    <tr><td>10 Gbit/s</td><td>2</td><td>2 000</td></tr>
  </tbody>
</table>
<p>Les commutateurs 2960 et Packet Tracer utilisent par défaut la méthode courte ; la ligne « Pathcost method used » de <code>show spanning-tree summary</code> l'indique. Certaines versions récentes d'IOS XE emploient par défaut la méthode longue : vérifiez-le sur votre matériel, et utilisez la même méthode sur tous les commutateurs d'un réseau. Le coût cumulé se calcule en additionnant les coûts des ports <strong>par lesquels on reçoit</strong> les BPDU, du pont racine jusqu'au commutateur considéré. Le pont racine annonce un coût de 0.</p>
<h3>Les règles d'élection, dans l'ordre</h3>
<p>Pour choisir un port racine ou un port désigné, chaque commutateur compare les candidats selon des critères successifs ; dès qu'un critère départage, on s'arrête :</p>
<ol>
  <li>le plus petit <strong>coût cumulé</strong> vers le pont racine ;</li>
  <li>le plus petit <strong>BID de l'émetteur</strong> (le voisin qui annonce ce chemin) ;</li>
  <li>le plus petit <strong>identifiant de port de l'émetteur</strong> (priorité de port, 128 par défaut, suivie du numéro de port : <code>128.25</code>).</li>
</ol>
<p>Le troisième critère ne sert que lorsque deux liens parallèles relient les deux mêmes commutateurs. Sur le pont racine, tous les ports actifs sont désignés : il est par définition au meilleur endroit sur chacun de ses segments.</p>

<h2>3. L'élection appliquée à la maquette</h2>
<p>Appliquons ces règles à la maquette de Transports Durand, dans le VLAN 20, avec les priorités que nous configurerons à la section 5 : SW-SIE-01 a la priorité 4096, SW-SIE-02 la priorité 8192, SW-SIE-03 garde la priorité par défaut. Les liens vers SW-SIE-01 sont en Gigabit (coût 4), le lien de secours en FastEthernet (coût 19).</p>
<figure class="schema">
  <svg viewBox="0 0 640 330" role="img" aria-label="Spanning Tree du VLAN 20 : SW-SIE-01 pont racine, ports racine Gi0/1 sur SW-SIE-02 et SW-SIE-03, port désigné Fa0/24 sur SW-SIE-02, port alternatif bloqué Fa0/24 sur SW-SIE-03">
    <rect class="s-ok" x="230" y="20" width="180" height="62" rx="8"/>
    <text class="s-title" x="320" y="44" text-anchor="middle">SW-SIE-01 : racine</text>
    <text class="s-small" x="320" y="64" text-anchor="middle">priorité 4116 · 0019.e7a1.1100</text>
    <rect class="s-accent" x="40" y="220" width="180" height="62" rx="8"/>
    <text class="s-title" x="130" y="244" text-anchor="middle">SW-SIE-02</text>
    <text class="s-small" x="130" y="264" text-anchor="middle">priorité 8212 · coût racine 4</text>
    <rect class="s-accent" x="420" y="220" width="180" height="62" rx="8"/>
    <text class="s-title" x="510" y="244" text-anchor="middle">SW-SIE-03</text>
    <text class="s-small" x="510" y="264" text-anchor="middle">priorité 32788 · coût racine 4</text>
    <path class="s-line-accent" d="M270 82 L130 220 M370 82 L510 220"/>
    <path class="s-line" d="M220 251 H420" stroke-dasharray="8 6"/>
    <text class="s-small" x="244" y="100" text-anchor="end">Gi0/1 : D</text>
    <text class="s-small" x="396" y="100">Gi0/2 : D</text>
    <text class="s-small" x="150" y="200">Gi0/1 : R (coût 4)</text>
    <text class="s-small" x="478" y="200" text-anchor="end">Gi0/1 : R (coût 4)</text>
    <text class="s-small" x="228" y="242">Fa0/24 : D</text>
    <text class="s-small" x="414" y="272" text-anchor="end">Fa0/24 : ALT, bloqué</text>
    <text class="s-small" x="320" y="308" text-anchor="middle">R = port racine · D = port désigné · ALT = port alternatif (aucune trame de données)</text>
  </svg>
  <figcaption>Résultat de l'élection dans le VLAN 20. Le lien de secours reste câblé et surveillé, mais un de ses deux ports est bloqué : il n'y a plus de boucle.</figcaption>
</figure>
<ol>
  <li><strong>Pont racine</strong> : les BID valent 4116 pour SW-SIE-01 (4096 + 20), 8212 pour SW-SIE-02 et 32788 pour SW-SIE-03. SW-SIE-01 a le plus petit : il est élu.</li>
  <li><strong>Port racine de SW-SIE-02</strong> : deux chemins vers la racine. Par <code>Gi0/1</code>, coût 4 ; par <code>Fa0/24</code> puis SW-SIE-03, coût 19 + 4 = 23. <code>Gi0/1</code> l'emporte, avec un coût cumulé de 4. Même raisonnement pour SW-SIE-03 : port racine <code>Gi0/1</code>, coût 4.</li>
  <li><strong>Ports désignés des liens vers la racine</strong> : sur le lien SW-SIE-01 – SW-SIE-02, le côté SW-SIE-01 annonce un coût de 0, contre 4 pour l'autre côté : <code>Gi0/1</code> de SW-SIE-01 est désigné. Idem pour <code>Gi0/2</code> de SW-SIE-01.</li>
  <li><strong>Port désigné du lien de secours</strong> : SW-SIE-02 et SW-SIE-03 annoncent tous deux un coût cumulé de 4 ; égalité. On compare alors les BID des émetteurs : 8212 contre 32788. <code>Fa0/24</code> de SW-SIE-02 est désigné.</li>
  <li><strong>Port restant</strong> : <code>Fa0/24</code> de SW-SIE-03 n'est ni racine ni désigné : il est <strong>bloqué</strong>. En RSTP, son rôle est « alternatif » : il offre un chemin de remplacement vers la racine.</li>
</ol>
<p>Le trafic d'un poste de SW-SIE-03 vers un poste de SW-SIE-02 passe donc par SW-SIE-01 : deux liens Gigabit plutôt que le lien FastEthernet direct. C'est exactement ce que l'on veut.</p>
<p>Supposons maintenant que le câble de <code>Gi0/1</code> de SW-SIE-03 soit arraché. SW-SIE-03 n'a plus qu'un chemin vers la racine : <code>Fa0/24</code>, par SW-SIE-02, avec un coût cumulé de 19 + 4 = 23. Le port alternatif devient port racine et passe en transmission. L'étage reste connecté, à 100 Mbit/s au lieu de 1 Gbit/s, le temps de réparer.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Pour trouver le port bloqué d'une topologie, raisonnez toujours dans cet ordre : racine, puis ports racine, puis ports désignés de chaque segment. Le port bloqué se trouve presque toujours sur le lien le plus éloigné de la racine, du côté du commutateur qui a le moins bon BID. Placer la racine au cœur du réseau garantit que ce sont les liens de secours qui sont bloqués, et non les liens principaux.</p></div>

<h2>4. Des états des ports à RSTP</h2>
<h3>Les états de STP 802.1D</h3>
<p>Dans la version d'origine du protocole, un port ne passe pas directement de l'état bloqué à la transmission, pour laisser à toute la topologie le temps de converger sans créer de boucle temporaire :</p>
<table>
  <thead><tr><th>État 802.1D</th><th>Reçoit les BPDU</th><th>Apprend les adresses MAC</th><th>Transmet les données</th><th>Durée</th></tr></thead>
  <tbody>
    <tr><td>Blocking (blocage)</td><td>oui</td><td>non</td><td>non</td><td>jusqu'à 20 s (<em>max age</em>) après la perte des BPDU</td></tr>
    <tr><td>Listening (écoute)</td><td>oui</td><td>non</td><td>non</td><td>15 s (<em>forward delay</em>)</td></tr>
    <tr><td>Learning (apprentissage)</td><td>oui</td><td>oui</td><td>non</td><td>15 s (<em>forward delay</em>)</td></tr>
    <tr><td>Forwarding (transmission)</td><td>oui</td><td>oui</td><td>oui</td><td>état stable</td></tr>
    <tr><td>Disabled (désactivé)</td><td>non</td><td>non</td><td>non</td><td>port en <code>shutdown</code></td></tr>
  </tbody>
</table>
<p>Conséquences pratiques : un port qui s'active met <strong>30 secondes</strong> à transmettre (écoute puis apprentissage) ; après une panne indirecte, la reconvergence peut prendre <strong>50 secondes</strong> (20 + 15 + 15). Trente secondes, c'est le temps pendant lequel un poste qui démarre n'a pas de réseau, ce qui fait échouer une demande DHCP ou un démarrage par le réseau (PXE). Cinquante secondes de coupure, c'est un appel téléphonique perdu.</p>
<h3>Les variantes : PVST+, RSTP, Rapid PVST+, MST</h3>
<ul>
  <li><strong>PVST+</strong> (<em>Per-VLAN Spanning Tree Plus</em>) : variante Cisco de 802.1D qui exécute une instance par VLAN. Chaque VLAN peut avoir son propre pont racine, ce qui permet de répartir la charge (VLAN pairs par un chemin, VLAN impairs par un autre). C'est le mode par défaut des 2960 (<code>spanning-tree mode pvst</code>).</li>
  <li><strong>RSTP</strong> (<em>Rapid Spanning Tree Protocol</em>, IEEE 802.1w, intégré depuis dans 802.1D-2004) : version rapide, qui converge en général en moins d'une seconde sur des liens point à point.</li>
  <li><strong>Rapid PVST+</strong> : la mise en œuvre de RSTP par Cisco, avec une instance par VLAN. C'est le mode recommandé sur les commutateurs Cisco d'une PME (<code>spanning-tree mode rapid-pvst</code>).</li>
  <li><strong>MST</strong> (<em>Multiple Spanning Tree</em>, IEEE 802.1s) : regroupe plusieurs VLAN dans une même instance, pour les grands réseaux comportant des centaines de VLAN ou des équipements de plusieurs constructeurs. Il dépasse le cadre de ce module.</li>
</ul>
<h3>Ce que change RSTP</h3>
<p>RSTP conserve l'élection du pont racine, des ports racine et des ports désignés. Il simplifie les états et enrichit les rôles :</p>
<table>
  <thead><tr><th>États 802.1D</th><th>État RSTP correspondant</th></tr></thead>
  <tbody>
    <tr><td>Disabled, Blocking, Listening</td><td>Discarding (rejet)</td></tr>
    <tr><td>Learning</td><td>Learning</td></tr>
    <tr><td>Forwarding</td><td>Forwarding</td></tr>
  </tbody>
</table>
<ul>
  <li><strong>Port alternatif</strong> (<em>alternate</em>) : port bloqué qui offre un autre chemin vers la racine, par un autre commutateur. En cas de perte du port racine, il prend le relais <strong>immédiatement</strong>, sans attendre de minuteur. C'est le cas de <code>Fa0/24</code> de SW-SIE-03.</li>
  <li><strong>Port de secours</strong> (<em>backup</em>) : port bloqué qui offre un chemin de remplacement vers un segment où le même commutateur possède déjà le port désigné. Il n'apparaît que sur un support partagé, par exemple quand deux ports d'un même commutateur sont reliés au même concentrateur : situation rare aujourd'hui.</li>
  <li><strong>Négociation proposition / accord</strong> (<em>proposal / agreement</em>) : sur un lien point à point (duplex intégral), deux commutateurs se mettent d'accord par un échange de BPDU pour passer immédiatement un port en transmission, au lieu d'attendre deux fois 15 secondes.</li>
  <li><strong>Ports de bordure</strong> (<em>edge ports</em>) : ports reliés à un équipement final, qui passent immédiatement en transmission. Chez Cisco, c'est la fonction PortFast (section 6).</li>
</ul>
<p>Attention à une conséquence souvent ignorée : un poste de travail ne participe pas à la négociation proposition / accord, puisqu'il n'émet pas de BPDU. Sur un port d'accès qui n'est pas déclaré port de bordure, RSTP retombe donc sur les minuteurs : environ 30 secondes (deux fois le <em>forward delay</em>) avant la transmission, comme en 802.1D. RSTP n'est rapide sur les ports d'accès que si PortFast y est activé.</p>
<p>Avec RSTP, un commutateur considère aussi qu'un voisin a disparu après trois intervalles hello sans BPDU (6 secondes), au lieu d'attendre l'expiration de <em>max age</em> (20 secondes). RSTP reste compatible avec un voisin qui ne parle que 802.1D : sur ce lien, il revient au fonctionnement lent.</p>

<h2>5. Configurer Spanning Tree sur les commutateurs Cisco</h2>
<h3>Passer en Rapid PVST+</h3>
<pre><code class="lang-cisco">SW-SIE-01(config)# spanning-tree mode rapid-pvst</code></pre>
<p>La commande se saisit sur <strong>chaque</strong> commutateur. Spanning Tree est actif par défaut sur les commutateurs Cisco : ne le désactivez jamais (<code>no spanning-tree vlan</code>) sur un réseau qui comporte des liens redondants, même pour un test.</p>
<h3>Choisir le pont racine</h3>
<p>Le pont racine doit être le commutateur central, celui par lequel passe la majorité du trafic : chez Transports Durand, SW-SIE-01, qui raccorde les serveurs et le routeur. On prévoit aussi un pont racine de secours, SW-SIE-02, qui prendra le relais si SW-SIE-01 tombe en panne.</p>
<pre><code class="lang-cisco">SW-SIE-01(config)# spanning-tree vlan 10,20,30,40,99 priority 4096

SW-SIE-02(config)# spanning-tree vlan 10,20,30,40,99 priority 8192</code></pre>
<p>Il existe aussi des commandes de commodité : <code>spanning-tree vlan 10,20,30,40,99 root primary</code> fixe la priorité à 24576, ou en dessous de celle du pont racine actuel si nécessaire, et <code>root secondary</code> fixe 28672. Attention : ce calcul n'est fait qu'une fois, au moment de la saisie. Un commutateur ajouté plus tard avec une priorité plus basse pourrait encore prendre la place de racine. Les valeurs explicites, documentées dans le plan du réseau, sont plus prévisibles.</p>
<h3>Vérifier : show spanning-tree</h3>
<p>Sur SW-SIE-03, pour le VLAN 20 (exemple représentatif, ports d'accès en partie omis) :</p>
<pre class="terminal">SW-SIE-03# show spanning-tree vlan 20

VLAN0020
  Spanning tree enabled protocol rstp
  Root ID    Priority    4116
             Address     0019.e7a1.1100
             Cost        4
             Port        25 (GigabitEthernet0/1)
             Hello Time   2 sec  Max Age 20 sec  Forward Delay 15 sec

  Bridge ID  Priority    32788  (priority 32768 sys-id-ext 20)
             Address     0019.e7c3.3300
             Hello Time   2 sec  Max Age 20 sec  Forward Delay 15 sec
             Aging Time  300 sec

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Fa0/1               Desg FWD 19        128.1    P2p Edge
Fa0/2               Desg FWD 19        128.2    P2p Edge
Fa0/24              Altn BLK 19        128.24   P2p
Gi0/1               Root FWD 4         128.25   P2p</pre>
<ul>
  <li><strong>Root ID</strong> décrit le pont racine : priorité 4116 (4096 + 20), adresse de SW-SIE-01, coût cumulé 4, atteint par le port 25, c'est-à-dire <code>Gi0/1</code> (sur un 2960-24TT, les ports <code>Fa0/1</code> à <code>Fa0/24</code> portent les numéros 1 à 24, <code>Gi0/1</code> et <code>Gi0/2</code> les numéros 25 et 26).</li>
  <li><strong>Bridge ID</strong> décrit le commutateur local : priorité par défaut 32768 plus l'extension 20.</li>
  <li>Le tableau donne pour chaque port son rôle (<em>Root</em>, <em>Desg</em>, <em>Altn</em>, <em>Back</em>), son état (<em>FWD</em> pour transmission, <em>BLK</em> pour rejet, <em>LRN</em> pour apprentissage), son coût, son identifiant et son type. <em>P2p</em> signale un lien point à point, <em>Edge</em> un port de bordure (PortFast).</li>
</ul>
<p>Sur SW-SIE-01, la même commande affiche « This bridge is the root » sous Root ID, et tous ses ports sont désignés (<em>Desg FWD</em>). Retenez cette vérification : après toute modification de la topologie, contrôlez sur chaque commutateur <strong>qui est la racine</strong> et <strong>quel port est bloqué</strong>, et comparez avec le schéma prévu.</p>
<p>D'autres commandes complètent le diagnostic : <code>show spanning-tree summary</code> (mode, méthode de coût, nombre de ports par état et par VLAN, état global de PortFast et de BPDU Guard), <code>show spanning-tree interface FastEthernet0/24</code> (rôle du port dans chaque VLAN) et <code>show spanning-tree root</code> (pont racine de chaque VLAN).</p>
<div class="callout cas"><strong>Cas réel</strong><p>Une entreprise de négoce découvre, en analysant des lenteurs entre ses deux bâtiments, que tout le trafic passe par un vieux commutateur Fast Ethernet installé dans l'atelier. Personne n'avait jamais configuré de priorité Spanning Tree : à priorité égale, ce commutateur, le plus ancien du parc, avait l'adresse MAC la plus basse et avait été élu pont racine. Les liens Gigabit du cœur de réseau, plus éloignés de cette racine improvisée, avaient été bloqués à sa place. Une seule commande de priorité sur le commutateur de cœur, assortie d'une priorité de secours sur le second, rétablit une topologie cohérente et des performances normales. La leçon vaut pour tout réseau : le pont racine se choisit, il ne se subit pas.</p></div>

<h2>6. Protéger les ports d'accès : PortFast et BPDU Guard</h2>
<h3>PortFast : la transmission immédiate</h3>
<p>Un port relié à un poste, une imprimante ou un téléphone ne peut pas créer de boucle : il est inutile de lui faire subir les états d'écoute et d'apprentissage, ou la négociation de RSTP. <strong>PortFast</strong> le déclare port de bordure : il passe en transmission dès que le lien s'établit.</p>
<pre><code class="lang-cisco">SW-SIE-02(config)# interface range FastEthernet0/1 - 20
SW-SIE-02(config-if-range)# spanning-tree portfast
SW-SIE-02(config-if-range)# exit</code></pre>
<p>IOS affiche alors un avertissement rappelant que PortFast ne doit être activé que sur des ports reliés à un seul équipement final, et jamais vers un concentrateur ou un autre commutateur, sous peine de boucle temporaire. On peut aussi l'activer d'un coup sur tous les ports en mode accès avec la commande globale <code>spanning-tree portfast default</code> ; sur les versions récentes d'IOS XE, la syntaxe devient <code>spanning-tree portfast edge default</code>. Un port PortFast qui reçoit malgré tout une BPDU perd immédiatement son statut de bordure et reprend un fonctionnement normal de Spanning Tree.</p>
<p>Sur la maquette, PortFast concerne les ports d'accès des trois commutateurs : serveurs et VLAN 99 sur SW-SIE-01, postes et téléphones sur SW-SIE-02 et SW-SIE-03. Il ne concerne <strong>jamais</strong> les trunks entre commutateurs.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Lors du déploiement de nouveaux postes par le réseau (démarrage PXE, voir m02-c01), une dizaine de postes de l'étage desservi par SW-SIE-02 affichent une erreur de délai d'attente avant même de contacter le serveur de déploiement, alors que ceux de SW-SIE-03 démarrent normalement. Le technicien constate avec <code>show spanning-tree vlan 20</code> que les ports de SW-SIE-02 n'ont pas la mention <em>Edge</em> : PortFast avait été oublié sur ce commutateur, et le port restait une trentaine de secondes sans transmettre après chaque réinitialisation de la carte réseau, plus longtemps que la patience du micrologiciel PXE. Une fois PortFast activé sur la plage <code>Fa0/1 - 20</code>, le déploiement fonctionne du premier coup. Les symptômes typiques d'un PortFast manquant sont des échecs DHCP au démarrage, des adresses APIPA en 169.254.0.0/16 et des scripts d'ouverture de session qui ne trouvent pas le réseau.</p></div>
<h3>BPDU Guard : couper le port qui reçoit une BPDU</h3>
<p>Un port d'accès ne doit jamais recevoir de BPDU : s'il en reçoit, c'est qu'un commutateur y a été branché, ou qu'un câble relie deux prises du réseau. <strong>BPDU Guard</strong> désactive aussitôt un tel port en le plaçant en état <strong>err-disabled</strong>, avant qu'une boucle ou une prise de contrôle de la topologie ne puisse se produire (un équipement qui émettrait des BPDU de priorité 0 pourrait sinon se faire élire pont racine).</p>
<pre><code class="lang-cisco">SW-SIE-02(config)# interface range FastEthernet0/1 - 20
SW-SIE-02(config-if-range)# spanning-tree bpduguard enable
SW-SIE-02(config-if-range)# exit</code></pre>
<p>La variante globale <code>spanning-tree portfast bpduguard default</code> active BPDU Guard sur tous les ports où PortFast est actif : c'est la combinaison habituelle. Quand une BPDU arrive, le journal affiche des messages de ce type (exemple représentatif) :</p>
<pre class="terminal">%SPANTREE-2-BLOCK_BPDUGUARD: Received BPDU on port Fa0/7 with BPDU Guard enabled. Disabling port.
%PM-4-ERR_DISABLE: bpduguard error detected on Fa0/7, putting Fa0/7 in err-disable state</pre>
<p>Le port apparaît alors en <em>err-disabled</em> dans <code>show interfaces status</code>. Pour le réactiver, la méthode est toujours la même : <strong>identifier et supprimer la cause</strong> (aller voir ce qui est branché sur la prise), puis désactiver et réactiver le port :</p>
<pre><code class="lang-cisco">SW-SIE-02(config)# interface FastEthernet0/7
SW-SIE-02(config-if)# shutdown
SW-SIE-02(config-if)# no shutdown
SW-SIE-02(config-if)# end</code></pre>
<p>Réactiver le port sans retirer l'équipement fautif est inutile : il retomberait en err-disabled à la BPDU suivante, deux secondes plus tard. La réactivation automatique après un délai, avec <code>errdisable recovery</code>, est présentée au chapitre m07-c05.</p>
<div class="callout info"><strong>À savoir</strong><p>D'autres protections de Spanning Tree existent pour les réseaux plus grands. <strong>Root Guard</strong> (<code>spanning-tree guard root</code>), appliqué sur les ports qui descendent vers les commutateurs d'accès, empêche un commutateur situé derrière ces ports de devenir pont racine : le port est bloqué tant qu'il reçoit des BPDU meilleures que celles de la racine. <strong>Loop Guard</strong> protège contre les liens unidirectionnels. Leur mise en œuvre relève d'une formation de niveau supérieur.</p></div>

<h2>7. Le modèle de configuration Spanning Tree de la maquette</h2>
<p>En résumé, voici ce que la maquette applique, et que le projet du module réutilisera :</p>
<table>
  <thead><tr><th>Commutateur</th><th>Commandes</th><th>Résultat attendu</th></tr></thead>
  <tbody>
    <tr><td>SW-SIE-01</td><td><code>spanning-tree mode rapid-pvst</code> ; <code>spanning-tree vlan 10,20,30,40,99 priority 4096</code> ; PortFast et BPDU Guard sur <code>Fa0/1 - 8</code> et <code>Fa0/11 - 12</code></td><td>Pont racine de tous les VLAN ; tous ses ports désignés</td></tr>
    <tr><td>SW-SIE-02</td><td><code>spanning-tree mode rapid-pvst</code> ; <code>spanning-tree vlan 10,20,30,40,99 priority 8192</code> ; PortFast et BPDU Guard sur <code>Fa0/1 - 20</code></td><td>Racine de secours ; port racine <code>Gi0/1</code> ; <code>Fa0/24</code> désigné</td></tr>
    <tr><td>SW-SIE-03</td><td><code>spanning-tree mode rapid-pvst</code> ; PortFast et BPDU Guard sur <code>Fa0/1 - 16</code></td><td>Port racine <code>Gi0/1</code> ; <code>Fa0/24</code> alternatif, bloqué</td></tr>
  </tbody>
</table>
<p>Les ports trunk vers les bornes Wi-Fi (<code>Fa0/17 - 20</code> de SW-SIE-03) et vers l'hyperviseur (<code>Fa0/9 - 10</code> de SW-SIE-01) relient des équipements finaux, mais ce sont des trunks : PortFast ne s'y active qu'avec la forme <code>spanning-tree portfast trunk</code>, à n'utiliser que si l'équipement en face n'émet jamais de BPDU. Dans le doute, laissez-les en fonctionnement normal : comme l'équipement en face ne répond pas à la négociation RSTP, ces ports passeront en transmission au bout d'une trentaine de secondes, ce qui reste acceptable pour une borne ou un hyperviseur qui redémarre rarement.</p>
<p>Pour valider la redondance sur la maquette, lancez un <code>ping -t</code> continu d'un poste de SW-SIE-03 vers un poste du VLAN 20 branché sur SW-SIE-02, puis débranchez le câble de <code>Gi0/1</code> de SW-SIE-03 : avec Rapid PVST+, seuls quelques paquets sont perdus, et <code>show spanning-tree vlan 20</code> montre <code>Fa0/24</code> devenu port racine. Rebranchez : la topologie revient à son état initial. Packet Tracer simule le protocole avec des délais qui ne reflètent pas toujours ceux d'un équipement réel ; jugez la convergence sur du matériel réel.</p>

<h2>Conclusion</h2>
<p>Spanning Tree concilie redondance et absence de boucle. Les commutateurs élisent un pont racine (le plus petit identifiant de pont), puis un port racine par commutateur et un port désigné par segment, en comparant successivement le coût cumulé, l'identifiant du pont émetteur et l'identifiant de port ; les autres ports sont bloqués et prennent le relais en cas de panne. RSTP, dans sa version Cisco Rapid PVST+, ramène la convergence de 30 à 50 secondes à moins d'une seconde dans la plupart des cas, grâce aux ports alternatifs, à la négociation sur les liens point à point et aux ports de bordure. Sur le terrain, trois règles suffisent à éviter la plupart des incidents : choisir le pont racine et son secours, activer PortFast sur les ports d'accès, et les protéger par BPDU Guard. Le lien de secours de la maquette est pour l'instant un simple lien FastEthernet bloqué. Le chapitre m07-c05 montre comment doubler un lien sans le faire bloquer, grâce à l'agrégation EtherChannel, puis comment sécuriser les ports d'accès au-delà de BPDU Guard.</p>
`,
  resume: [
    "Une boucle de niveau 2 provoque une tempête de diffusion, l'instabilité de la table MAC et des trames dupliquées, car la trame Ethernet n'a pas de TTL.",
    "Spanning Tree élit un pont racine, puis un port racine par commutateur et un port désigné par segment ; les autres ports sont bloqués et surveillés grâce aux BPDU émises toutes les 2 secondes.",
    "Le pont racine est celui qui a le plus petit identifiant de pont : priorité (32768 par défaut, multiple de 4096, augmentée du numéro de VLAN), puis adresse MAC.",
    "Critères de choix d'un port, dans l'ordre : plus petit coût cumulé vers la racine, plus petit BID de l'émetteur, plus petit identifiant de port de l'émetteur.",
    "Coûts en méthode courte : 19 pour 100 Mbit/s, 4 pour 1 Gbit/s, 2 pour 10 Gbit/s ; la méthode longue utilise 200 000, 20 000 et 2 000.",
    "En 802.1D, un port passe par blocking, listening (15 s) et learning (15 s) : 30 à 50 secondes de convergence.",
    "RSTP (802.1w) ramène les états à discarding, learning et forwarding, ajoute les rôles alternatif et de secours et converge en général en moins d'une seconde.",
    "Cisco exécute une instance par VLAN : PVST+ par défaut, Rapid PVST+ recommandé (spanning-tree mode rapid-pvst).",
    "On fixe le pont racine et son secours par spanning-tree vlan … priority (4096 sur SW-SIE-01, 8192 sur SW-SIE-02) plutôt que de laisser élire le commutateur à la MAC la plus basse.",
    "PortFast fait passer un port d'accès en transmission immédiate ; BPDU Guard le place en err-disabled s'il reçoit une BPDU ; on le réactive par shutdown puis no shutdown après avoir supprimé la cause.",
    "show spanning-tree vlan n indique la racine, le coût, le port racine et, pour chaque port, son rôle (Root, Desg, Altn) et son état (FWD, BLK)."
  ],
  glossaire: [
    { terme: "Spanning Tree (STP)", definition: "Protocole IEEE 802.1D qui supprime les boucles d'un réseau commuté en bloquant logiquement les liens redondants." },
    { terme: "Boucle de commutation", definition: "Chemin circulaire entre commutateurs dans lequel les trames tournent indéfiniment, faute de TTL au niveau 2." },
    { terme: "Tempête de diffusion", definition: "Multiplication incontrôlée des trames de diffusion dans une boucle, qui sature les liens et les équipements." },
    { terme: "BPDU", definition: "Bridge Protocol Data Unit : message échangé entre commutateurs par Spanning Tree, toutes les 2 secondes par défaut." },
    { terme: "Identifiant de pont (BID)", definition: "Valeur de 8 octets composée de la priorité, de l'extension d'identifiant système (numéro de VLAN) et de l'adresse MAC du commutateur." },
    { terme: "Pont racine", definition: "Commutateur au plus petit identifiant de pont, sommet de l'arbre Spanning Tree ; tous ses ports actifs sont désignés." },
    { terme: "Port racine", definition: "Sur un commutateur autre que la racine, port qui offre le chemin de plus faible coût vers le pont racine." },
    { terme: "Port désigné", definition: "Sur chaque segment, port qui offre le meilleur chemin vers le pont racine et qui transmet le trafic de ce segment." },
    { terme: "Port alternatif", definition: "Rôle RSTP d'un port bloqué qui offre un chemin de remplacement vers la racine et prend le relais immédiatement en cas de panne du port racine." },
    { terme: "Coût de chemin", definition: "Valeur associée au débit d'un port (19 pour 100 Mbit/s, 4 pour 1 Gbit/s en méthode courte), additionnée jusqu'à la racine." },
    { terme: "RSTP", definition: "Rapid Spanning Tree Protocol (IEEE 802.1w) : version rapide de Spanning Tree, avec les états discarding, learning et forwarding." },
    { terme: "Rapid PVST+", definition: "Mise en œuvre de RSTP par Cisco avec une instance de Spanning Tree par VLAN." },
    { terme: "PortFast", definition: "Fonction Cisco qui déclare un port d'accès comme port de bordure et le fait passer immédiatement en transmission." },
    { terme: "BPDU Guard", definition: "Protection qui place en état err-disabled un port PortFast recevant une BPDU, signe qu'un commutateur ou une boucle y a été branché." },
    { terme: "Root Guard", definition: "Protection qui bloque un port s'il reçoit des BPDU meilleures que celles du pont racine, pour empêcher un commutateur périphérique de devenir racine." }
  ],
  videos: [
    { type: "chaine", titre: "Formip", detail: "Chaîne francophone orientée Cisco : rechercher ses vidéos sur Spanning Tree, l'élection du pont racine et RSTP." },
    { type: "recherche", titre: "spanning tree élection root bridge port racine port désigné", detail: "Exercices commentés de détermination des rôles des ports sur des topologies en triangle ou en carré." },
    { type: "recherche", titre: "RSTP rapid pvst cisco packet tracer", detail: "Configuration de Rapid PVST+, choix du pont racine par la priorité et observation de la convergence lors d'une coupure de lien." },
    { type: "recherche", titre: "portfast bpdu guard explication", detail: "Rôle de PortFast sur les ports d'accès et démonstration de la mise en err-disabled par BPDU Guard." },
    { type: "recherche", titre: "tempête de diffusion boucle réseau switch démonstration", detail: "Démonstration des effets d'une boucle de commutation lorsque Spanning Tree est absent." }
  ]
});

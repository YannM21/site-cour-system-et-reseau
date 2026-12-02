COURSE.registerExos({
  id: "m07-c04",
  exercices: [
    {
      titre: "Identifiants de pont et élection de la racine",
      niveau: 1,
      enonce: `
<p>Quatre commutateurs d'un même réseau exécutent PVST+. Leurs paramètres sont les suivants :</p>
<table>
  <thead><tr><th>Commutateur</th><th>Priorité configurée</th><th>Adresse MAC</th></tr></thead>
  <tbody>
    <tr><td>A</td><td>32768 (défaut)</td><td>0019.e7a1.1100</td></tr>
    <tr><td>B</td><td>32768 (défaut)</td><td>000a.41c3.3300</td></tr>
    <tr><td>C</td><td>8192</td><td>0050.0f12.4400</td></tr>
    <tr><td>D</td><td>8192</td><td>0050.0f12.3a00</td></tr>
  </tbody>
</table>
<ol>
  <li>Quelle priorité chaque commutateur affiche-t-il dans <code>show spanning-tree vlan 30</code> ?</li>
  <li>Quel commutateur est élu pont racine du VLAN 30 ? Justifiez.</li>
  <li>Si l'on retire toute priorité configurée (retour aux valeurs par défaut), qui devient pont racine ? Pourquoi est-ce souvent un mauvais choix ?</li>
  <li>Un collègue veut donner la priorité 10000 au commutateur A pour en faire le pont racine de secours. Que se passe-t-il ? Proposez un plan de priorités valides qui fasse de D le pont racine et de A la racine de secours, sans que l'élection dépende des adresses MAC.</li>
</ol>`,
      correction: `
<ol>
  <li>La priorité affichée est la priorité configurée plus l'extension d'identifiant système, égale au numéro de VLAN : A et B affichent <strong>32798</strong> (32768 + 30), C et D <strong>8222</strong> (8192 + 30).</li>
  <li>On compare d'abord les priorités : C et D sont à égalité avec 8222, plus petite que 32798. On départage par l'adresse MAC : <code>0050.0f12.3a00</code> est plus petite que <code>0050.0f12.4400</code> (au cinquième octet, 0x3a est inférieur à 0x44). <strong>D est pont racine.</strong></li>
  <li>Toutes les priorités sont égales : c'est la plus petite adresse MAC qui l'emporte, <code>000a.41c3.3300</code>, donc <strong>B</strong>. L'adresse la plus basse appartient souvent au commutateur le plus ancien, rarement le mieux placé ni le plus rapide : c'est le cas réel du cours, où un vieux commutateur Fast Ethernet de l'atelier était devenu racine. Le pont racine se choisit, il ne se subit pas.</li>
  <li>La commande est <strong>refusée</strong> : la priorité ne peut prendre que des multiples de 4096 (0, 4096, 8192 jusqu'à 61440). Plan proposé : <strong>D à 4096</strong> (racine), <strong>A à 8192</strong> (secours), <strong>C remis à la valeur par défaut</strong> (32768), B inchangé. Chaque priorité étant différente, l'ordre ne dépend plus des adresses MAC : si D tombe, A est élu. Si l'on se contentait de donner 8192 à A sans toucher à C, A et C seraient à égalité et le secours serait départagé par la MAC, ce qu'on veut justement éviter.</li>
</ol>`
    },
    {
      titre: "Quand le pont racine n'a pas été choisi",
      niveau: 2,
      enonce: `
<p>Sur la maquette du siège, un technicien a raccordé les trois commutateurs sans configurer de priorité Spanning Tree. Rappel du câblage : SW-SIE-01 <code>Gi0/1</code> vers SW-SIE-02 <code>Gi0/1</code>, SW-SIE-01 <code>Gi0/2</code> vers SW-SIE-03 <code>Gi0/1</code>, lien de secours <code>Fa0/24</code> entre SW-SIE-02 et SW-SIE-03. Coûts en méthode courte : 4 pour 1 Gbit/s, 19 pour 100 Mbit/s. Adresses MAC :</p>
<ul>
  <li>SW-SIE-01 : <code>0019.e7a1.1100</code> ;</li>
  <li>SW-SIE-02 : <code>0019.e7b2.2200</code> ;</li>
  <li>SW-SIE-03 : <code>000a.41c3.3300</code> (un modèle plus ancien, récupéré du stock).</li>
</ul>
<ol>
  <li>Déterminez, pour le VLAN 20, le pont racine, le port racine de chaque autre commutateur avec son coût cumulé, le port désigné de chaque lien et le port bloqué.</li>
  <li>Par quel chemin passe une trame d'un poste de SW-SIE-02 vers SRV-FIC01, branché sur SW-SIE-01 ? Et d'un poste de SW-SIE-02 vers un poste de SW-SIE-03 ?</li>
  <li>Le technicien applique ensuite les priorités du cours (4096 sur SW-SIE-01, 8192 sur SW-SIE-02). Quel port est désormais bloqué ?</li>
  <li>Avec ces priorités, le câble de <code>Gi0/1</code> de SW-SIE-03 est arraché. Donnez le nouveau port racine de SW-SIE-03 et son coût cumulé.</li>
</ol>`,
      correction: `
<ol>
  <li>Élection :
    <ul>
      <li><strong>Pont racine : SW-SIE-03</strong>. Les trois priorités valent 32788 (32768 + 20) ; la plus petite adresse MAC est <code>000a.41c3.3300</code>.</li>
      <li><strong>Port racine de SW-SIE-01</strong> : <code>Gi0/2</code>, coût 4 (lien direct Gigabit vers la racine). L'autre chemin, par SW-SIE-02 puis <code>Fa0/24</code>, coûterait 4 + 19 = 23.</li>
      <li><strong>Port racine de SW-SIE-02</strong> : deux chemins, <code>Fa0/24</code> direct (coût 19) ou <code>Gi0/1</code> par SW-SIE-01 (4 + 4 = 8). <code>Gi0/1</code> l'emporte, coût cumulé <strong>8</strong>.</li>
      <li><strong>Ports désignés</strong> : sur les liens de la racine, ses deux ports (<code>Gi0/1</code> et <code>Fa0/24</code> de SW-SIE-03) ; sur le lien SW-SIE-01 – SW-SIE-02, SW-SIE-01 annonce 4 et SW-SIE-02 annonce 8 : <code>Gi0/1</code> de SW-SIE-01 est désigné.</li>
      <li><strong>Port bloqué</strong> : <code>Fa0/24</code> de SW-SIE-02, ni racine ni désigné (port alternatif en RSTP).</li>
    </ul>
  </li>
  <li>Vers SRV-FIC01 : SW-SIE-02 <code>Gi0/1</code> puis SW-SIE-01, chemin direct, sans dommage. D'un poste de SW-SIE-02 vers un poste de SW-SIE-03 : SW-SIE-02, SW-SIE-01, SW-SIE-03, par deux liens Gigabit. Le résultat paraît acceptable dans ce petit triangle, mais il est <strong>subi</strong> : la racine est un commutateur d'étage ancien, et si SW-SIE-03 redémarre, toute la topologie se recalcule. Dans un réseau plus grand, ce type de racine improvisée fait bloquer des liens principaux.</li>
  <li>On retrouve le résultat du cours : SW-SIE-01 racine (4116), ports racine <code>Gi0/1</code> sur SW-SIE-02 et SW-SIE-03 (coût 4 chacun) ; sur le lien de secours, égalité de coût (4 contre 4), départagée par le BID de l'émetteur : 8212 pour SW-SIE-02, 32788 pour SW-SIE-03. <strong><code>Fa0/24</code> de SW-SIE-03 est bloqué.</strong></li>
  <li>SW-SIE-03 n'a plus qu'un chemin : <code>Fa0/24</code> par SW-SIE-02, coût 19 + 4 = <strong>23</strong>. L'ancien port alternatif devient port racine et passe en transmission ; l'étage reste connecté à 100 Mbit/s.</li>
</ol>`
    },
    {
      titre: "Lire show spanning-tree sur SW-SIE-02",
      niveau: 2,
      enonce: `
<p>Exemple représentatif relevé sur SW-SIE-02 :</p>
<pre class="terminal">SW-SIE-02# show spanning-tree vlan 30

VLAN0030
  Spanning tree enabled protocol rstp
  Root ID    Priority    4126
             Address     0019.e7a1.1100
             Cost        4
             Port        25 (GigabitEthernet0/1)
             Hello Time   2 sec  Max Age 20 sec  Forward Delay 15 sec

  Bridge ID  Priority    8222  (priority 8192 sys-id-ext 30)
             Address     0019.e7b2.2200
             Hello Time   2 sec  Max Age 20 sec  Forward Delay 15 sec
             Aging Time  300 sec

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Fa0/3               Desg FWD 19        128.3    P2p Edge
Fa0/4               Desg FWD 19        128.4    P2p Edge
Fa0/5               Desg FWD 19        128.5    P2p
Fa0/24              Desg FWD 19        128.24   P2p
Gi0/1               Root FWD 4         128.25   P2p</pre>
<ol>
  <li>Quel protocole est exécuté ? Quel commutateur est racine du VLAN 30, et comment le savez-vous sans vous connecter à lui ?</li>
  <li>Retrouvez par le calcul la priorité configurée sur la racine et sur SW-SIE-02.</li>
  <li>Expliquez la ligne <code>Gi0/1</code> et la valeur 25.</li>
  <li><code>Fa0/24</code> est désigné et en transmission : est-ce normal ? Où se trouve le port bloqué de la boucle ?</li>
  <li>Une ligne révèle un oubli de configuration. Laquelle, et quels symptômes l'utilisateur du port concerné peut-il rencontrer ?</li>
</ol>`,
      correction: `
<ol>
  <li><strong>RSTP</strong>, dans sa mise en œuvre Cisco Rapid PVST+ (« enabled protocol rstp »). La racine a l'adresse <code>0019.e7a1.1100</code> : c'est SW-SIE-01 d'après la maquette. On le sait aussi parce que le port racine de SW-SIE-02 est <code>Gi0/1</code>, le lien vers SW-SIE-01, avec un coût cumulé de 4, soit un seul lien Gigabit.</li>
  <li>Racine : 4126 - 30 = <strong>4096</strong>. SW-SIE-02 : 8222 - 30 = <strong>8192</strong> (confirmé par la parenthèse). C'est le plan du cours : SW-SIE-01 racine, SW-SIE-02 racine de secours.</li>
  <li><code>Gi0/1</code> est le <strong>port racine</strong> (<em>Root</em>), en transmission (<em>FWD</em>), de coût 4 (Gigabit, méthode courte), lien point à point. Sur un 2960-24TT, les ports <code>Fa0/1</code> à <code>Fa0/24</code> portent les numéros 1 à 24, <code>Gi0/1</code> le numéro 25 : d'où l'identifiant de port <code>128.25</code> (priorité de port 128 par défaut).</li>
  <li><strong>Oui.</strong> Sur le lien de secours, SW-SIE-02 et SW-SIE-03 annoncent le même coût (4) ; SW-SIE-02 a le meilleur BID (8222 contre 32798), donc son <code>Fa0/24</code> est désigné. Le port bloqué est <code>Fa0/24</code> de <strong>SW-SIE-03</strong>, à vérifier sur ce commutateur (rôle <em>Altn</em>, état <em>BLK</em>).</li>
  <li><strong><code>Fa0/5</code></strong> n'a pas la mention <em>Edge</em> : <strong>PortFast</strong> n'y est pas activé, contrairement aux ports voisins. Faute de BPDU de la part du poste, RSTP retombe sur les minuteurs : environ 30 secondes sans transmission après chaque établissement du lien. Symptômes : échec DHCP au démarrage et adresse APIPA en 169.254.0.0/16, démarrage PXE en échec, scripts d'ouverture de session qui ne trouvent pas le réseau. Correction : <code>spanning-tree portfast</code> et <code>spanning-tree bpduguard enable</code> sur <code>Fa0/5</code>, ou mieux sur toute la plage <code>Fa0/1 - 20</code>.</li>
</ol>`
    },
    {
      titre: "Minuteurs, convergence et ports de bordure",
      niveau: 2,
      enonce: `
<ol>
  <li>Avec STP 802.1D et les minuteurs par défaut, combien de temps un port d'accès met-il à transmettre après le branchement d'un poste ? Combien de temps peut durer une coupure après la panne indirecte d'un lien ? Détaillez les états traversés.</li>
  <li>Le réseau passe en Rapid PVST+. Un collègue affirme : « Avec RSTP, plus besoin de PortFast, tout converge en moins d'une seconde. » Corrigez-le.</li>
  <li>Sur la maquette, indiquez pour chaque groupe de ports si PortFast et BPDU Guard doivent être activés, et justifiez : <code>Fa0/1 - 8</code> de SW-SIE-01 (serveurs), <code>Gi0/1</code> de SW-SIE-02, <code>Fa0/17 - 20</code> de SW-SIE-03 (bornes Wi-Fi en trunk), <code>Fa0/1 - 16</code> de SW-SIE-03.</li>
  <li>Avec RSTP, au bout de combien de temps un commutateur considère-t-il qu'un voisin a disparu, et pourquoi est-ce plus rapide qu'en 802.1D ?</li>
</ol>`,
      correction: `
<ol>
  <li>En 802.1D, le port passe par <em>listening</em> (15 s de <em>forward delay</em>) puis <em>learning</em> (15 s) avant <em>forwarding</em> : <strong>30 secondes</strong>. Après une panne indirecte, le commutateur attend d'abord l'expiration de <em>max age</em> (20 s) sans BPDU, puis 15 + 15 s : <strong>50 secondes</strong>, soit un appel téléphonique perdu.</li>
  <li>Le collègue a tort pour les ports d'accès. La convergence rapide de RSTP repose sur la négociation proposition / accord entre <strong>commutateurs</strong> ; un poste n'émet pas de BPDU et n'y participe pas. Sans PortFast, RSTP retombe sur les minuteurs : environ 30 secondes (deux fois le <em>forward delay</em>). RSTP n'est rapide sur un port d'accès que si celui-ci est déclaré port de bordure, c'est-à-dire avec PortFast.</li>
  <li>
    <ul>
      <li><code>Fa0/1 - 8</code> de SW-SIE-01 : <strong>oui</strong>, ce sont des ports d'accès reliés à des serveurs (équipements finaux) ;</li>
      <li><code>Gi0/1</code> de SW-SIE-02 : <strong>jamais</strong>, c'est un trunk vers un commutateur ; PortFast y créerait un risque de boucle temporaire et BPDU Guard le couperait aussitôt ;</li>
      <li><code>Fa0/17 - 20</code> de SW-SIE-03 : <strong>non</strong> par défaut. Ce sont des trunks vers des équipements finaux : PortFast n'y fonctionnerait qu'avec <code>spanning-tree portfast trunk</code>, à réserver à un équipement qui n'émet jamais de BPDU. Dans le doute, on les laisse en fonctionnement normal, une trentaine de secondes de délai étant acceptable pour une borne qui redémarre rarement ;</li>
      <li><code>Fa0/1 - 16</code> de SW-SIE-03 : <strong>oui</strong>, postes et téléphones.</li>
    </ul>
  </li>
  <li>Après <strong>trois intervalles hello sans BPDU, soit 6 secondes</strong>, au lieu d'attendre l'expiration de <em>max age</em> (20 secondes). De plus, un port alternatif prend le relais immédiatement, sans repasser par les états d'écoute et d'apprentissage.</li>
</ol>`
    },
    {
      titre: "Trois incidents Spanning Tree au siège",
      niveau: 3,
      enonce: `
<p>Pour chaque incident, expliquez ce qui s'est passé, la vérification qui le confirme et la marche à suivre.</p>
<p><strong>Incident A</strong>. Un lundi, le poste du bureau 2.07 n'a plus de réseau. Exemple représentatif du journal de SW-SIE-02 :</p>
<pre class="terminal">%SPANTREE-2-BLOCK_BPDUGUARD: Received BPDU on port Fa0/7 with BPDU Guard enabled. Disabling port.
%PM-4-ERR_DISABLE: bpduguard error detected on Fa0/7, putting Fa0/7 in err-disable state</pre>
<p>L'utilisateur explique qu'il a apporté un petit commutateur administrable de chez lui « pour brancher son portable et son poste sur la même prise ». Un collègue propose de saisir tout de suite <code>shutdown</code> puis <code>no shutdown</code> sur <code>Fa0/7</code>.</p>
<p><strong>Incident B</strong>. Pour « exploiter les deux liens » entre SW-SIE-02 et SW-SIE-03, un stagiaire saisit <code>no spanning-tree vlan 20</code> sur les trois commutateurs pendant la pause de midi.</p>
<p><strong>Incident C</strong>. Après l'ajout d'un commutateur de prêt configuré par un prestataire, relié par deux câbles aux ports <code>Fa0/23</code> de SW-SIE-02 et de SW-SIE-03 (réservés et sans protection particulière), les utilisateurs se plaignent de lenteurs entre les étages. <code>show spanning-tree root</code> sur SW-SIE-01 montre que le pont racine de tous les VLAN a désormais une priorité de 0 et une adresse MAC inconnue.</p>`,
      correction: `
<p><strong>Incident A : BPDU Guard a fait son travail.</strong></p>
<ul>
  <li>Le commutateur de l'utilisateur émet des BPDU ; <code>Fa0/7</code> étant protégé par BPDU Guard, il a été placé en <em>err-disabled</em> avant toute boucle ou toute prise de contrôle de la topologie. Vérification : <code>show interfaces status</code> affiche <em>err-disabled</em> sur <code>Fa0/7</code>.</li>
  <li>La proposition du collègue est inutile tant que l'équipement est branché : à la BPDU suivante, deux secondes plus tard, le port retomberait en err-disabled. Il faut d'abord <strong>retirer le commutateur personnel</strong>, puis <code>shutdown</code> et <code>no shutdown</code> sur <code>Fa0/7</code>.</li>
  <li>Le besoin réel (deux équipements à un poste de travail) se traite par une prise supplémentaire, ou par le commutateur intégré d'un téléphone IP pour le poste, jamais par un commutateur personnel.</li>
</ul>
<p><strong>Incident B : boucle et tempête de diffusion dans le VLAN 20.</strong></p>
<ul>
  <li>Sans Spanning Tree dans le VLAN 20, le port alternatif <code>Fa0/24</code> de SW-SIE-03 passe en transmission : le triangle forme une boucle. La première diffusion (requête ARP, DHCP) tourne indéfiniment et se multiplie : liens saturés, processeurs à 100 %, messages <code>MACFLAP_NOTIF</code>, postes du VLAN 20 inutilisables. Les autres VLAN, qui ont encore leur instance, sont eux aussi ralentis par la saturation des liens.</li>
  <li>Action immédiate : débrancher ou désactiver un des deux ports <code>Fa0/24</code> (en console si le SSH ne répond plus), puis réactiver <code>spanning-tree vlan 20</code> sur les trois commutateurs et rebrancher.</li>
  <li>Règle du cours : ne jamais désactiver Spanning Tree sur un réseau comportant des liens redondants, même pour un test. Pour utiliser deux liens à la fois entre deux commutateurs, il existe l'agrégation EtherChannel (m07-c05).</li>
</ul>
<p><strong>Incident C : prise de contrôle de la racine.</strong></p>
<ul>
  <li>Le commutateur de prêt annonce une priorité de 0, plus petite que 4096 : il est élu pont racine de tous les VLAN. Tout l'arbre se recalcule autour d'un équipement d'étage branché sur un port FastEthernet : des liens Gigabit peuvent être bloqués et le trafic entre étages passe par ce port à 100 Mbit/s, d'où les lenteurs. Vérification : <code>show spanning-tree vlan 20</code> sur chaque commutateur (Root ID, port racine, ports bloqués).</li>
  <li>Action : débrancher le commutateur de prêt ; la racine revient à SW-SIE-01. Le remettre à zéro avant tout raccordement.</li>
  <li>Prévention : un port réservé doit rester désactivé dans le VLAN parking (m07-c03) ; tout port d'accès doit avoir PortFast et BPDU Guard, qui aurait coupé les deux ports <code>Fa0/23</code> à la première BPDU. Sur des réseaux plus grands, <strong>Root Guard</strong> sur les ports qui descendent vers les commutateurs d'accès empêche un équipement périphérique de devenir racine.</li>
</ul>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Pourquoi une boucle de niveau 2 ne s'arrête-t-elle jamais d'elle-même ?", choix: ["Parce que les commutateurs inondent les unicast connus", "Parce que les commutateurs n'ont pas de table MAC", "Parce que la trame Ethernet n'a pas de champ TTL", "Parce que les BPDU circulent toutes les 2 secondes"], bonne: 2, explication: "Un paquet IP est détruit quand son TTL atteint zéro ; une trame Ethernet n'a rien d'équivalent et peut tourner indéfiniment, en se multipliant à chaque inondation. Seuls la suppression du lien ou Spanning Tree arrêtent la boucle." },
      { q: "Selon quel critère le pont racine est-il élu ?", choix: ["Le plus petit identifiant de pont : priorité, puis adresse MAC", "Le plus grand nombre de ports", "Le commutateur le plus rapide", "Le premier commutateur démarré"], bonne: 0, explication: "Le pont racine est celui qui a le plus petit BID : la plus petite priorité, et à priorité égale la plus petite adresse MAC. Ni le nombre de ports, ni le débit, ni l'ordre de démarrage n'interviennent." },
      { q: "Un commutateur non configuré affiche quelle priorité dans le VLAN 40 ?", choix: ["32768", "32808", "40", "4096"], bonne: 1, explication: "La priorité par défaut est 32768 ; Cisco y ajoute l'extension d'identifiant système, égale au numéro de VLAN : 32768 + 40 = 32808. C'est la conséquence de l'exécution d'une instance par VLAN." },
      { q: "Quelle valeur de priorité peut-on configurer avec spanning-tree vlan 20 priority ?", choix: ["5000", "32769", "100", "8192"], bonne: 3, explication: "La priorité configurable doit être un multiple de 4096 (0, 4096, 8192 jusqu'à 61440), car seuls 4 bits lui sont réservés dans le BID, les 12 autres portant le numéro de VLAN. 5000, 32769 et 100 sont refusées." },
      { q: "Quel est l'ordre des critères pour choisir un port racine ?", choix: ["Coût cumulé vers la racine, puis BID de l'émetteur, puis identifiant de port de l'émetteur", "Adresse MAC du port, puis débit, puis numéro de VLAN", "BID de l'émetteur, puis coût, puis numéro de port local", "Numéro de port, puis coût, puis priorité"], bonne: 0, explication: "On compare d'abord le coût cumulé vers la racine, puis le plus petit BID du voisin qui annonce le chemin, puis le plus petit identifiant de port de ce voisin (utile seulement pour deux liens parallèles entre les mêmes commutateurs)." },
      { q: "Quels sont les coûts Spanning Tree d'un lien à 100 Mbit/s et d'un lien à 1 Gbit/s en méthode courte ?", choix: ["100 et 10", "200 000 et 20 000", "19 et 4", "10 et 1"], bonne: 2, explication: "En méthode courte (802.1D d'origine), 100 Mbit/s coûte 19 et 1 Gbit/s coûte 4. 200 000 et 20 000 sont les valeurs de la méthode longue ; les autres propositions n'existent pas." },
      { q: "Sur le pont racine, quel est le rôle de tous les ports actifs ?", choix: ["Racine", "Alternatif", "Bloqué", "Désigné"], bonne: 3, explication: "Le pont racine annonce un coût de 0 : il est par définition le meilleur sur chacun de ses segments, donc tous ses ports actifs sont désignés. Il n'a pas de port racine, puisqu'il est lui-même la racine." },
      { q: "Combien de temps un port d'accès sans PortFast met-il à transmettre avec 802.1D et les minuteurs par défaut ?", choix: ["2 secondes", "30 secondes", "6 secondes", "Immédiatement"], bonne: 1, explication: "Le port traverse listening (15 s) puis learning (15 s), soit 30 secondes, pendant lesquelles un poste qui démarre peut échouer à obtenir une adresse DHCP. Après une panne indirecte, la reconvergence peut atteindre 50 secondes." },
      { q: "En RSTP, quel rôle a un port bloqué qui offre un autre chemin vers la racine par un autre commutateur ?", choix: ["Port de secours (backup)", "Port désigné", "Port alternatif (alternate)", "Port de bordure (edge)"], bonne: 2, explication: "Le port alternatif offre un chemin de remplacement vers la racine et prend le relais immédiatement si le port racine tombe. Le port de secours protège un segment partagé où le même commutateur a déjà le port désigné ; le port de bordure relie un équipement final." },
      { q: "Quelle commande passe un commutateur Cisco en Rapid PVST+ ?", choix: ["spanning-tree rstp enable", "spanning-tree mode rapid-pvst", "spanning-tree mode mst", "spanning-tree vlan 1-4094 rapid"], bonne: 1, explication: "spanning-tree mode rapid-pvst active la mise en œuvre Cisco de RSTP, avec une instance par VLAN ; elle se saisit sur chaque commutateur. Le mode mst correspond à 802.1s, et les deux autres syntaxes n'existent pas." },
      { q: "Le matin, une dizaine de postes de SW-SIE-02 démarrent avec une adresse en 169.254.x.x, puis tout rentre dans l'ordre après un ipconfig /renew. show spanning-tree vlan 20 ne montre aucune mention Edge sur leurs ports. Que faites-vous ?", choix: ["J'active PortFast (et BPDU Guard) sur les ports d'accès des postes", "Je désactive Spanning Tree dans le VLAN 20", "J'augmente la durée du bail DHCP", "Je change la priorité de SW-SIE-02"], bonne: 0, explication: "Sans PortFast, le port reste environ 30 secondes sans transmettre après l'établissement du lien : la demande DHCP du poste expire et il prend une adresse APIPA. PortFast fait passer le port en transmission immédiatement. Désactiver Spanning Tree exposerait à une boucle." },
      { q: "Un port protégé par BPDU Guard passe en err-disabled. Quelle est la bonne marche à suivre ?", choix: ["Saisir immédiatement shutdown puis no shutdown", "Désactiver BPDU Guard sur ce port", "Redémarrer le commutateur", "Identifier et retirer l'équipement qui émet des BPDU, puis shutdown et no shutdown"], bonne: 3, explication: "Tant que l'équipement fautif est branché, le port retombe en err-disabled à la BPDU suivante. On supprime d'abord la cause, puis on réactive le port. Désactiver la protection ou redémarrer le commutateur laisserait le risque de boucle intact." },
      { q: "Un technicien saisit spanning-tree vlan 10,20,30,40,99 root primary sur SW-SIE-01, puis on ajoute un an plus tard un commutateur configuré avec la priorité 0. Que se passe-t-il ?", choix: ["SW-SIE-01 reste racine, car root primary est permanent", "Les deux commutateurs deviennent racines conjointes", "Le nouveau commutateur devient racine, car root primary n'a calculé la priorité qu'une fois", "Le nouveau commutateur est mis en err-disabled automatiquement"], bonne: 2, explication: "root primary fixe une priorité calculée au moment de la saisie (24576, ou moins si nécessaire) ; elle ne s'adapte pas ensuite. Un commutateur de priorité plus basse prend la racine. D'où l'intérêt de valeurs explicites documentées, et de protections comme BPDU Guard ou Root Guard." }
    ]
  },
  tp: {
    titre: "Maîtriser Spanning Tree sur la maquette du siège",
    duree: "2 h",
    objectif: "Observer l'élection Spanning Tree par défaut sur la maquette Packet Tracer, imposer le pont racine et son secours en Rapid PVST+, vérifier les rôles des ports, tester la reprise sur panne et protéger les ports d'accès par PortFast et BPDU Guard.",
    materiel: [
      "Cisco Packet Tracer 8.2 ou plus récent",
      "La maquette du TP du chapitre m07-c03 : SW-SIE-01, SW-SIE-02 et SW-SIE-03 (Catalyst 2960-24TT) reliés par des trunks, y compris le lien de secours Fa0/24",
      "Les PC PC-SIE-001 (SW-SIE-02 Fa0/1) et PC-SIE-021 (SW-SIE-03 Fa0/1) dans le VLAN 20, PC-ADMIN (SW-SIE-01 Fa0/12) dans le VLAN 99",
      "Un commutateur 2960 supplémentaire, sans configuration, pour le test de BPDU Guard"
    ],
    etapes: [
      { titre: "Relever l'élection par défaut", html: `
<p>Sur chaque commutateur, relevez son adresse MAC et l'état de Spanning Tree dans le VLAN 20 :</p>
<pre><code class="lang-cisco">show spanning-tree vlan 20
show spanning-tree summary</code></pre>
<p>Notez le mode (<em>pvst</em> par défaut), la méthode de coût (<em>short</em>), le pont racine élu et le port bloqué. Vérifiez par le calcul que la racine est bien le commutateur à la plus petite adresse MAC, puis déterminez à la main les ports racine et désignés : votre prédiction doit correspondre à la sortie.</p>` },
      { titre: "Passer en Rapid PVST+ et choisir la racine", html: `
<pre><code class="lang-cisco">SW-SIE-01(config)# spanning-tree mode rapid-pvst
SW-SIE-01(config)# spanning-tree vlan 10,20,30,40,99 priority 4096

SW-SIE-02(config)# spanning-tree mode rapid-pvst
SW-SIE-02(config)# spanning-tree vlan 10,20,30,40,99 priority 8192

SW-SIE-03(config)# spanning-tree mode rapid-pvst</code></pre>
<p>Essayez aussi <code>spanning-tree vlan 20 priority 5000</code> sur SW-SIE-03 et relevez le message de refus. Puis vérifiez sur chaque commutateur avec <code>show spanning-tree vlan 20</code> et <code>show spanning-tree root</code>.</p>` },
      { titre: "Comparer avec le schéma attendu", html: `
<p>Complétez le tableau suivant à partir de vos sorties et comparez-le au résultat du cours :</p>
<table>
  <thead><tr><th>Commutateur</th><th>Priorité affichée (VLAN 20)</th><th>Port racine et coût</th><th>Gi0/1</th><th>Gi0/2</th><th>Fa0/24</th></tr></thead>
  <tbody>
    <tr><td>SW-SIE-01</td><td>4116 attendu</td><td>aucun (racine)</td><td>Desg FWD</td><td>Desg FWD</td><td>vers RT-SIE-01, si câblé</td></tr>
    <tr><td>SW-SIE-02</td><td>8212 attendu</td><td>Gi0/1, coût 4</td><td>Root FWD</td><td>désactivé</td><td>Desg FWD</td></tr>
    <tr><td>SW-SIE-03</td><td>32788 attendu</td><td>Gi0/1, coût 4</td><td>Root FWD</td><td>désactivé</td><td>Altn BLK</td></tr>
  </tbody>
</table>
<p>Faites de même pour le VLAN 99 : les résultats sont identiques, seule l'extension change (4195, 8291, 32867).</p>` },
      { titre: "Tester la reprise sur panne", html: `
<p>Depuis PC-SIE-021, lancez un ping continu vers PC-SIE-001 : <code>ping -t 10.10.20.11</code> (si votre version de Packet Tracer refuse l'option <code>-t</code>, utilisez <code>ping -n 200 10.10.20.11</code>). Supprimez alors le câble entre <code>Gi0/2</code> de SW-SIE-01 et <code>Gi0/1</code> de SW-SIE-03. Observez le nombre de réponses perdues, puis sur SW-SIE-03 :</p>
<pre><code class="lang-cisco">SW-SIE-03# show spanning-tree vlan 20</code></pre>
<p><code>Fa0/24</code> doit être devenu <em>Root FWD</em> avec un coût cumulé de 23 (19 + 4). Recâblez : la topologie revient à l'état initial. Les délais de Packet Tracer ne reflètent pas toujours ceux d'un équipement réel ; notez-les sans en tirer de conclusion chiffrée.</p>` },
      { titre: "Activer PortFast et BPDU Guard", html: `
<pre><code class="lang-cisco">SW-SIE-01(config)# interface range FastEthernet0/1 - 8 , FastEthernet0/11 - 12
SW-SIE-01(config-if-range)# spanning-tree portfast
SW-SIE-01(config-if-range)# spanning-tree bpduguard enable

SW-SIE-02(config)# interface range FastEthernet0/1 - 20
SW-SIE-02(config-if-range)# spanning-tree portfast
SW-SIE-02(config-if-range)# spanning-tree bpduguard enable

SW-SIE-03(config)# interface range FastEthernet0/1 - 16
SW-SIE-03(config-if-range)# spanning-tree portfast
SW-SIE-03(config-if-range)# spanning-tree bpduguard enable</code></pre>
<p>Lisez l'avertissement affiché par IOS. Vérifiez avec <code>show spanning-tree vlan 20</code> que les ports d'accès occupés portent la mention <em>Edge</em> et que les trunks ne la portent pas. Débranchez puis rebranchez PC-SIE-001 : son voyant passe au vert sans la phase orange d'une trentaine de secondes observée auparavant.</p>` },
      { titre: "Déclencher BPDU Guard", html: `
<p>Reliez le commutateur supplémentaire, sans configuration, au port <code>Fa0/2</code> de SW-SIE-02. Quelques secondes plus tard :</p>
<pre><code class="lang-cisco">SW-SIE-02# show interfaces status
SW-SIE-02# show logging</code></pre>
<p><code>Fa0/2</code> est en <em>err-disabled</em> et le journal contient les messages <code>BLOCK_BPDUGUARD</code> et <code>ERR_DISABLE</code> (si <code>show logging</code> n'affiche rien dans Packet Tracer, relevez les messages apparus dans la console). Saisissez <code>shutdown</code> puis <code>no shutdown</code> sur <code>Fa0/2</code> <strong>sans</strong> débrancher le commutateur : le port retombe en err-disabled. Retirez enfin le commutateur, réactivez le port et rebranchez PC-INVITE ou un PC à sa place : il fonctionne.</p>` },
      { titre: "Documenter et enregistrer", html: `
<p>Dessinez le schéma Spanning Tree final de la maquette pour le VLAN 20 (racine, rôle et état de chaque port de trunk), sur le modèle de la figure du cours. Enregistrez les trois configurations avec <code>copy running-config startup-config</code> : cette maquette servira au chapitre m07-c05.</p>` }
    ],
    verification: [
      "La prédiction manuelle de l'élection par défaut correspond à la sortie de show spanning-tree",
      "show spanning-tree vlan 20 indique le protocole rstp sur les trois commutateurs, SW-SIE-01 racine (priorité 4116) et Fa0/24 de SW-SIE-03 en Altn BLK",
      "Lors de la coupure de Gi0/1 de SW-SIE-03, Fa0/24 devient port racine de coût 23 et le ping reprend",
      "Les ports d'accès portent la mention Edge, les trunks non",
      "Le branchement d'un commutateur sur Fa0/2 de SW-SIE-02 provoque l'état err-disabled, et la réactivation n'aboutit qu'après retrait de l'équipement",
      "Le schéma Spanning Tree final est dessiné et les configurations sont enregistrées"
    ],
    pourAllerPlusLoin: `
<p>Répartissez la charge entre les deux commutateurs d'étage : rendez SW-SIE-02 racine des VLAN 30 et 40 (priorité 4096) tout en laissant SW-SIE-01 racine des VLAN 10, 20 et 99, et observez que le port bloqué du lien de secours n'est plus le même selon le VLAN. Revenez ensuite au plan du cours, plus simple à documenter dans un petit réseau. Enfin, consultez la ligne « Pathcost method used » de <code>show spanning-tree summary</code> et recherchez dans la documentation de votre matériel la méthode utilisée par défaut sur les Catalyst 9200.</p>`
  }
});

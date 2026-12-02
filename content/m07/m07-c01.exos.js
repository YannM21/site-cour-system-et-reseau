COURSE.registerExos({
  id: "m07-c01",
  exercices: [
    {
      titre: "Transmettre, filtrer ou inonder : suivre la table MAC trame par trame",
      niveau: 1,
      enonce: `
<p>Le commutateur de l'agence de Grenoble vient de redémarrer : sa table MAC est vide. Il est câblé comme le schéma du cours, avec une différence : sur le port 2, un collègue a branché un vieux concentrateur retrouvé dans un placard, qui relie PC-GRE-002 et PC-GRE-004.</p>
<pre class="schema">
 port 1 : PC-GRE-001 (…:0a:01)
 port 2 : concentrateur ── PC-GRE-002 (…:0a:02)
                        └── PC-GRE-004 (…:0a:04)
 port 3 : PC-GRE-003 (…:0a:03)
 port 4 : RT-GRE-01  (…:fe:01)
</pre>
<p>Les trames suivantes arrivent dans cet ordre. Pour chacune, indiquez ce que le commutateur <strong>apprend</strong>, sa <strong>décision</strong> (transmission, filtrage ou inondation) et le ou les ports de sortie.</p>
<table>
  <thead><tr><th>N°</th><th>Émetteur</th><th>MAC source</th><th>MAC destination</th><th>Nature</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>PC-GRE-001</td><td>…:0a:01</td><td>ff:ff:ff:ff:ff:ff</td><td>Requête ARP</td></tr>
    <tr><td>2</td><td>PC-GRE-003</td><td>…:0a:03</td><td>…:0a:01</td><td>Réponse ARP</td></tr>
    <tr><td>3</td><td>PC-GRE-001</td><td>…:0a:01</td><td>…:fe:01</td><td>Paquet vers Internet, via le routeur</td></tr>
    <tr><td>4</td><td>RT-GRE-01</td><td>…:fe:01</td><td>…:0a:01</td><td>Réponse du routeur</td></tr>
    <tr><td>5</td><td>PC-GRE-004</td><td>…:0a:04</td><td>…:0a:02</td><td>Copie de fichier vers PC-GRE-002</td></tr>
    <tr><td>6</td><td>PC-GRE-002</td><td>…:0a:02</td><td>…:0a:04</td><td>Accusé de réception</td></tr>
  </tbody>
</table>
<p>Donnez enfin le contenu de la table après la trame 6.</p>`,
      correction: `
<table>
  <thead><tr><th>N°</th><th>Apprentissage</th><th>Décision</th><th>Ports de sortie</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>…:0a:01 sur le port 1</td><td>Inondation (diffusion)</td><td>2, 3, 4</td></tr>
    <tr><td>2</td><td>…:0a:03 sur le port 3</td><td>Transmission (…:0a:01 est connue)</td><td>1</td></tr>
    <tr><td>3</td><td>…:0a:01 déjà connue : minuteur remis à zéro</td><td>Inondation (unicast inconnu : …:fe:01 n'a encore rien émis)</td><td>2, 3, 4</td></tr>
    <tr><td>4</td><td>…:fe:01 sur le port 4</td><td>Transmission</td><td>1</td></tr>
    <tr><td>5</td><td>…:0a:04 sur le port 2</td><td>Inondation (unicast inconnu : …:0a:02 n'a encore rien émis)</td><td>1, 3, 4</td></tr>
    <tr><td>6</td><td>…:0a:02 sur le port 2</td><td>Filtrage : …:0a:04 est derrière le port 2, celui d'arrivée</td><td>aucun</td></tr>
  </tbody>
</table>
<p>Table après la trame 6 (toutes les entrées sont dynamiques, dans le VLAN 1) :</p>
<pre class="schema">
 …:0a:01  port 1
 …:0a:03  port 3
 …:fe:01  port 4
 …:0a:04  port 2
 …:0a:02  port 2
</pre>
<ul>
  <li>La trame 3 est le piège : PC-GRE-001 connaît l'adresse MAC du routeur (elle est dans son cache ARP), mais le <strong>commutateur</strong>, lui, ne l'a jamais vue en source. C'est un <strong>unicast inconnu</strong>, inondé, et non une diffusion.</li>
  <li>Le port 2 porte deux adresses : c'est le signe, cité par le cours, qu'un concentrateur ou un autre commutateur y est branché.</li>
  <li>Trame 6 : le concentrateur répète le signal sur tous ses ports ; la trame atteint donc PC-GRE-004 directement, et aussi le commutateur de l'agence. Celui-ci sait que …:0a:04 est derrière le port 2, celui d'arrivée : il ne renvoie rien. Avec un petit commutateur à la place du concentrateur, la trame 6 n'aurait même pas atteint le commutateur de l'agence, puisque ce petit commutateur aurait appris …:0a:04 lors de la trame 5.</li>
</ul>`
    },
    {
      titre: "Compter les domaines de collision et de diffusion",
      niveau: 1,
      enonce: `
<p>Un client de votre société de services, une petite imprimerie, possède le réseau suivant :</p>
<pre class="schema">
                         ┌──────────────┐
                         │   Routeur    │
                         └──┬────────┬──┘
                   interface 1      interface 2
                            │        │
                  ┌─────────┴──┐   ┌─┴──────────┐
                  │Commutateur │   │Commutateur │
                  │     S1     │   │     S2     │
                  └┬──┬──┬──┬─┬┘   └┬──┬──┬──┬─┬┘
                   4 postes   │     5 postes
                              │
                       ┌──────┴───────┐
                       │ Concentrateur│
                       └──┬───┬───┬───┘
                          3 postes
</pre>
<p>Aucun VLAN n'est configuré. On compte <strong>tous les liens</strong>, y compris les liens entre équipements (routeur vers commutateurs, commutateur vers concentrateur).</p>
<ol>
  <li>Combien de domaines de diffusion ce réseau comporte-t-il ? Justifiez.</li>
  <li>Combien de domaines de collision ? Détaillez le décompte.</li>
  <li>Le patron propose de remplacer le concentrateur par un second routeur « pour aller plus vite ». Que lui conseillez-vous, et combien de domaines de collision obtiendrait-on avec votre solution ?</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Deux domaines de diffusion</strong>, un par interface du routeur. Les commutateurs et le concentrateur propagent les diffusions ; seul le routeur les arrête. Tout ce qui est derrière l'interface 1 (S1, ses 4 postes, le concentrateur et ses 3 postes) forme un seul domaine de diffusion.</li>
  <li><strong>Douze domaines de collision</strong> :
    <ul>
      <li>côté S1 : 4 liens vers les postes + 1 lien vers le routeur + 1 domaine pour le port relié au concentrateur, soit 6 ; les 3 postes du concentrateur et le lien vers S1 partagent le même support et ne forment qu'<strong>un</strong> domaine ;</li>
      <li>côté S2 : 5 liens vers les postes + 1 lien vers le routeur, soit 6.</li>
    </ul>
    Total : 6 + 6 = 12. Si l'on ne comptait que les liens vers les postes, on obtiendrait 4 + 1 + 5 = 10.</li>
  <li>Un routeur est inutile ici : les postes du concentrateur appartiennent au même réseau IP que ceux de S1, et un routeur créerait un nouveau réseau à adresser. La bonne solution est de <strong>remplacer le concentrateur par un commutateur</strong> : chaque poste obtient son propre domaine de collision et le duplex intégral (microsegmentation). Décompte : le port de S1 vers le nouveau commutateur (1) + 3 liens vers les postes (3) remplacent l'ancien domaine unique, soit 12 - 1 + 4 = <strong>15</strong> domaines de collision, et toujours 2 domaines de diffusion.</li>
</ol>
<p><strong>Erreur fréquente</strong> : croire qu'un commutateur sépare les domaines de diffusion. Il ne le fait qu'entre VLAN différents (m07-c03).</p>`
    },
    {
      titre: "Localiser un poste à partir de son adresse MAC",
      niveau: 2,
      enonce: `
<p>Au siège de Transports Durand, avant la mise en place des VLAN (tout est dans le VLAN 1), la supervision signale qu'une adresse inconnue émet un trafic anormal. Sur le poste de l'administrateur, la commande <code>arp -a</code> donne pour elle l'adresse physique <code>3C-52-82-11-4B-19</code>. Rappel de la maquette : SW-SIE-01 est relié à SW-SIE-02 par son port <code>Gi0/1</code> et à SW-SIE-03 par son port <code>Gi0/2</code> ; SW-SIE-02 et SW-SIE-03 remontent par leur <code>Gi0/1</code>.</p>
<p>Exemple représentatif, sur SW-SIE-01 :</p>
<pre class="terminal">SW-SIE-01# show mac address-table address 3c52.8211.4b19
          Mac Address Table
-------------------------------------------

Vlan    Mac Address       Type        Ports
----    -----------       --------    -----
   1    3c52.8211.4b19    DYNAMIC     Gi0/2
Total Mac Addresses for this criterion: 1</pre>
<p>Puis sur le commutateur suivant :</p>
<pre class="terminal">SW-SIE-03# show mac address-table dynamic
          Mac Address Table
-------------------------------------------

Vlan    Mac Address       Type        Ports
----    -----------       --------    -----
   1    0019.e7a1.1119    DYNAMIC     Gi0/1
   1    0015.5db2.1a20    DYNAMIC     Gi0/1
   1    3c52.8211.4b02    DYNAMIC     Fa0/2
   1    3c52.8211.4b19    DYNAMIC     Fa0/9
   1    3c52.8211.4b31    DYNAMIC     Fa0/15
   1    3c52.8211.4b32    DYNAMIC     Fa0/15
   1    3c52.8211.4b33    DYNAMIC     Fa0/15
   1    a4bb.6d20.7c01    DYNAMIC     Fa0/15
Total Mac Addresses for this criterion: 8</pre>
<ol>
  <li>Écrivez l'adresse <code>3C-52-82-11-4B-19</code> au format Cisco et au format Linux.</li>
  <li>Pourquoi l'administrateur s'est-il connecté à SW-SIE-03 et non à SW-SIE-02 ?</li>
  <li>Sur quel port l'équipement suspect est-il branché ? Comment trouver la prise murale ?</li>
  <li>Que pouvez-vous déduire du port <code>Fa0/15</code> ? Et des adresses apprises sur <code>Gi0/1</code> ?</li>
  <li>Une heure plus tard, après avoir débranché le portable suspect, l'administrateur relance la commande : l'adresse a disparu. Un collègue affirme que « le commutateur l'a effacée parce qu'il a détecté le débranchement ». Est-ce la seule explication possible ?</li>
</ol>`,
      correction: `
<ol>
  <li>Format Cisco : <code>3c52.8211.4b19</code> (trois groupes de quatre chiffres hexadécimaux séparés par des points). Format Linux : <code>3c:52:82:11:4b:19</code>. Seule la présentation change, l'adresse est identique.</li>
  <li>SW-SIE-01 a appris l'adresse sur <code>Gi0/2</code>, qui est d'après la maquette le lien vers <strong>SW-SIE-03</strong>. L'adresse se trouve donc « derrière » ce port : on suit le chemin de commutateur en commutateur. Sur le terrain, <code>show cdp neighbors</code> confirme le nom du voisin branché sur <code>Gi0/2</code>.</li>
  <li>Sur <strong><code>Fa0/9</code> de SW-SIE-03</strong>, port qui ne porte que cette adresse : c'est là que l'équipement est branché. La description du port (configurée au chapitre m07-c02) ou la documentation de brassage donnent la prise murale.</li>
  <li><code>Fa0/15</code> porte <strong>quatre adresses</strong> pour un port d'étage : quelqu'un y a très probablement branché un petit commutateur (ou un hyperviseur) qui raccorde plusieurs machines. C'est à vérifier sur place : ce branchement n'est pas documenté. Les adresses apprises sur <code>Gi0/1</code> sont celles de machines situées derrière SW-SIE-01 (serveurs, routeur) : leur trafic arrive à SW-SIE-03 par son lien montant.</li>
  <li>Non. Un commutateur supprime effectivement les entrées dynamiques d'un port qui passe à l'état <code>down</code>, mais même sans cela, l'entrée aurait <strong>vieilli</strong> : sans trafic de cette adresse pendant 300 secondes (valeur par défaut chez Cisco), elle est supprimée. Au bout d'une heure, elle aurait disparu dans tous les cas. Conséquence pratique : pour localiser un équipement, il faut qu'il ait émis récemment (un <code>ping</code> vers lui juste avant la recherche suffit à le faire répondre).</li>
</ol>`
    },
    {
      titre: "Modes de commutation et choix des équipements",
      niveau: 2,
      enonce: `
<ol>
  <li>Calculez le temps nécessaire pour recevoir entièrement une trame de 1 518 octets à 100 Mbit/s, puis à 1 Gbit/s. Quel mode de commutation subit ce délai à chaque commutateur traversé ?</li>
  <li>Sur SW-SIE-02, un poste branché sur <code>Fa0/5</code> (100 Mbit/s) envoie un fichier à un serveur joint par <code>Gi0/1</code> (1 Gbit/s). Le mode cut-through est-il possible pour ces trames ? Pourquoi ?</li>
  <li>Un technicien propose de passer en cut-through « pour accélérer la bureautique ». Que lui répondez-vous ?</li>
  <li>Pour chaque besoin, proposez un type de commutateur (non géré, géré de niveau 2, niveau 3, pile, PoE) en justifiant :
    <ol>
      <li>l'agence de Grenoble : 10 postes, 10 téléphones IP à alimenter, des VLAN à créer comme au siège ;</li>
      <li>la salle de réunion du siège : 3 prises supplémentaires pour un écran et deux portables d'invités, à brancher sur une prise murale existante ;</li>
      <li>le cœur du réseau du siège, qui devra router entre les VLAN 10, 20, 30, 40 et 99.</li>
    </ol>
  </li>
</ol>`,
      correction: `
<ol>
  <li>1 518 × 8 = 12 144 bits. À 100 Mbit/s : 12 144 / 10<sup>8</sup> = environ <strong>121 microsecondes</strong>. À 1 Gbit/s : environ <strong>12 microsecondes</strong>. Ce délai de réception complète est subi en <strong>store-and-forward</strong>, puisque la trame doit être entièrement reçue et sa FCS vérifiée avant d'être retransmise.</li>
  <li><strong>Non.</strong> Le cut-through est impossible entre ports de débits différents : le port de sortie à 1 Gbit/s irait plus vite que l'arrivée des bits à 100 Mbit/s et manquerait de données. La trame doit être stockée entièrement : c'est l'un des avantages du store-and-forward cités par le cours.</li>
  <li>Le gain se mesure en microsecondes, imperceptible pour la bureautique, la téléphonie ou la vidéo. En revanche, le cut-through propage les trames corrompues, que le store-and-forward détruit. Les Catalyst 2960 et 9200 fonctionnent d'ailleurs en store-and-forward ; le cut-through se justifie dans les centres de données à très faible latence.</li>
  <li>Choix :
    <ol>
      <li>un <strong>commutateur géré de niveau 2 PoE</strong> (PoE+ pour garder de la marge) de 24 ports : les VLAN imposent un équipement géré, les téléphones l'alimentation par le câble ; vérifier le budget PoE total (10 téléphones) ;</li>
      <li>dans l'absolu, un petit commutateur non géré suffit techniquement, mais il est invisible pour l'administration et ne permet aucune sécurisation ; c'est précisément le type de branchement repéré à l'exercice 3. Mieux vaut <strong>câbler des prises supplémentaires</strong> vers SW-SIE-02 ou installer un petit commutateur <strong>géré</strong> ;</li>
      <li>un <strong>commutateur de niveau 3</strong>, idéalement doublé, qui route entre VLAN à la vitesse du matériel (le routage entre VLAN est étudié au chapitre m08-c03).</li>
    </ol>
  </li>
</ol>`
    },
    {
      titre: "Diagnostiquer trois incidents de commutation",
      niveau: 3,
      enonce: `
<p>Vous êtes de permanence au support de Transports Durand. Trois incidents se succèdent dans la semaine.</p>
<p><strong>Incident A</strong>. Le lundi à 9 h, tout l'étage de SW-SIE-02 est très lent ; les voyants de tous les ports clignotent sans arrêt, y compris ceux des postes éteints. Exemple représentatif :</p>
<pre class="terminal">SW-SIE-02# show mac address-table count

Mac Entries for Vlan 1:
---------------------------
Dynamic Address Count  : 8192
Static  Address Count  : 0
Total Mac Addresses    : 8192

Total Mac Address Space Available: 0</pre>
<p>La commande <code>show mac address-table interface FastEthernet0/18</code> affiche plusieurs milliers d'adresses, toutes différentes.</p>
<p><strong>Incident B</strong>. Le mercredi, le journal de SW-SIE-02 se remplit de messages identiques, et le réseau de l'étage devient inutilisable en quelques secondes :</p>
<pre class="terminal">%SW_MATM-4-MACFLAP_NOTIF: Host 3c52.8211.4a07 in vlan 1 is flapping between port Fa0/7 and port Fa0/8</pre>
<p>Sous le bureau 2.07, on trouve un petit commutateur non géré relié par <strong>deux</strong> câbles aux prises murales des ports <code>Fa0/7</code> et <code>Fa0/8</code>.</p>
<p><strong>Incident C</strong>. Le vendredi, un commercial déplace son portable du bureau 2.07 (port <code>Fa0/7</code>) à la salle de réunion (port <code>Fa0/12</code>). Un collègue affirme : « Il ne pourra pas travailler pendant cinq minutes, le temps que l'ancienne entrée de la table expire. »</p>
<p>Pour chaque incident : expliquez le mécanisme en cause, les actions immédiates et la mesure durable. Pour l'incident A, dites aussi pourquoi l'attaquant y trouve un intérêt, et si augmenter le délai de vieillissement serait une parade.</p>`,
      correction: `
<p><strong>Incident A : débordement de table MAC (MAC flooding).</strong></p>
<ul>
  <li>Mécanisme : un équipement sur <code>Fa0/18</code> émet des trames avec des milliers d'adresses sources aléatoires. La table CAM est pleine (aucun espace disponible), les entrées légitimes vieillissent et disparaissent, et le commutateur ne peut plus les réapprendre : toutes les trames deviennent des <strong>unicast inconnus</strong>, inondés sur tous les ports. Le commutateur se comporte comme un concentrateur, d'où les voyants qui clignotent partout et la lenteur.</li>
  <li>Intérêt pour l'attaquant : le trafic des autres postes arrive désormais sur son port, il peut l'écouter avec un analyseur comme Wireshark.</li>
  <li>Actions immédiates : désactiver le port (<code>shutdown</code> sur <code>Fa0/18</code>), vider la table avec <code>clear mac address-table dynamic</code>, vérifier avec <code>show mac address-table count</code> que la situation redevient normale, identifier la machine branchée et prévenir le responsable de la sécurité.</li>
  <li>Augmenter le délai de vieillissement n'aiderait pas : les fausses adresses occuperaient la table encore plus longtemps. La parade durable est la <strong>sécurité des ports</strong> limitant le nombre d'adresses par port (m07-c05) ; les VLAN (m07-c03) limitent en outre l'étendue des dégâts.</li>
</ul>
<p><strong>Incident B : boucle de commutation.</strong></p>
<ul>
  <li>Mécanisme : le petit commutateur relié deux fois à SW-SIE-02 forme une boucle. Les diffusions tournent indéfiniment (une trame Ethernet n'a pas de durée de vie), et SW-SIE-02 voit la même adresse source arriver alternativement par <code>Fa0/7</code> et <code>Fa0/8</code> : c'est le <strong>battement</strong> (flapping) signalé par le message.</li>
  <li>Actions immédiates : débrancher l'un des deux câbles (ou désactiver <code>Fa0/8</code>), vérifier que les messages cessent et que le réseau revient.</li>
  <li>Mesure durable : le protocole <strong>Spanning Tree</strong> (m07-c04) bloque automatiquement les liens redondants ; il faut aussi interdire les commutateurs non déclarés sous les bureaux.</li>
</ul>
<p><strong>Incident C : aucune panne.</strong></p>
<ul>
  <li>Le collègue se trompe : dès la première trame émise par le portable sur <code>Fa0/12</code>, le commutateur apprend l'adresse sur ce nouveau port et <strong>met immédiatement l'entrée à jour</strong>. Le délai de 300 secondes ne concerne que les adresses qui ne sont plus vues du tout.</li>
  <li>En pratique, le portable émet dès son branchement (DHCP, ARP), donc la mise à jour est instantanée.</li>
</ul>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Sur quelle information un commutateur s'appuie-t-il pour remplir sa table MAC ?", choix: ["L'adresse MAC de destination des trames reçues", "L'adresse MAC source des trames reçues", "L'adresse IP source des paquets", "Les réponses ARP uniquement"], bonne: 1, explication: "L'apprentissage se fait toujours sur l'adresse MAC source : le commutateur note que cette adresse se trouve derrière le port de réception. L'adresse de destination sert à décider où envoyer la trame ; un commutateur de niveau 2 ne lit pas les adresses IP, et toutes les trames servent à l'apprentissage, pas seulement ARP." },
      { q: "Un commutateur reçoit une trame unicast dont l'adresse de destination n'est pas dans sa table. Que fait-il ?", choix: ["Il la détruit", "Il la renvoie à l'émetteur", "Il émet une requête ARP pour trouver le destinataire", "Il l'inonde sur tous les ports du VLAN sauf celui d'arrivée"], bonne: 3, explication: "C'est un unicast inconnu : le commutateur l'inonde. Dès que le destinataire répondra, son adresse sera apprise et les trames suivantes seront transmises sur un seul port. Un commutateur de niveau 2 n'émet pas de requête ARP pour le compte des postes." },
      { q: "Dans quel cas un commutateur filtre-t-il une trame (la détruit sans la retransmettre) ?", choix: ["Quand le destinataire se trouve derrière le port d'arrivée de la trame", "Quand la trame est une diffusion", "Quand la table MAC est pleine", "Quand le destinataire est inconnu"], bonne: 0, explication: "Si le destinataire est derrière le port même d'où vient la trame (par exemple derrière un petit commutateur ou un concentrateur branché sur ce port), il l'a déjà reçue : renvoyer la trame est inutile. Une diffusion, un destinataire inconnu ou une table pleine provoquent au contraire une inondation." },
      { q: "Combien de domaines de collision et de diffusion compte un commutateur de 24 ports, sans VLAN, dont 20 ports sont reliés à des postes ?", choix: ["1 domaine de collision et 20 domaines de diffusion", "1 domaine de collision et 1 domaine de diffusion", "20 domaines de collision et 1 domaine de diffusion", "20 domaines de collision et 20 domaines de diffusion"], bonne: 2, explication: "Chaque port de commutateur relié forme un domaine de collision distinct (microsegmentation), soit 20. Sans VLAN, le commutateur inonde les diffusions sur tous ses ports : tout le commutateur est un seul domaine de diffusion. Seul un routeur, ou un découpage en VLAN, sépare les domaines de diffusion." },
      { q: "Quel équipement délimite un domaine de diffusion sur chacune de ses interfaces ?", choix: ["Le concentrateur", "Le commutateur non géré", "Le routeur", "Le répéteur"], bonne: 2, explication: "Le routeur n'achemine pas les trames de diffusion d'une interface à une autre : chaque interface délimite un domaine de diffusion. Le concentrateur et le répéteur (couche 1) ainsi que le commutateur (couche 2, sans VLAN) propagent les diffusions." },
      { q: "Quel est le délai de vieillissement par défaut des entrées dynamiques de la table MAC sur un commutateur Cisco ?", choix: ["300 secondes", "30 secondes", "4 heures", "Les entrées ne vieillissent jamais"], bonne: 0, explication: "Par défaut, une entrée dynamique disparaît après 300 secondes (5 minutes) sans trafic de l'adresse concernée ; la valeur se lit avec show mac address-table aging-time. Seules les entrées statiques, configurées par l'administrateur, ne vieillissent pas." },
      { q: "Quel mode de commutation vérifie la somme de contrôle (FCS) avant de retransmettre la trame ?", choix: ["Cut-through", "Fragment-free", "Aucun : la FCS n'est vérifiée que par la carte réseau du destinataire", "Store-and-forward"], bonne: 3, explication: "En store-and-forward, la trame est entièrement reçue et sa FCS vérifiée : une trame corrompue est détruite. Le cut-through commence à retransmettre dès la lecture de l'adresse de destination et propage les trames corrompues ; le fragment-free n'attend que les 64 premiers octets." },
      { q: "Pourquoi le cut-through est-il impossible entre un port à 100 Mbit/s et un port à 1 Gbit/s ?", choix: ["Parce que les deux ports n'appartiennent pas au même VLAN", "Parce que le port de sortie, plus rapide, manquerait de données à émettre", "Parce que le cut-through ne fonctionne qu'en semi-duplex", "Parce que la FCS change avec le débit"], bonne: 1, explication: "Le port de sortie à 1 Gbit/s émettrait plus vite que les bits n'arrivent à 100 Mbit/s : la trame doit être stockée entièrement avant d'être retransmise. C'est l'un des avantages du store-and-forward. Le VLAN, le duplex et la FCS n'interviennent pas ici." },
      { q: "Sur SW-SIE-02, show mac address-table montre une seule adresse sur Fa0/7 et vingt-cinq adresses sur Gi0/1. Que pouvez-vous en déduire ?", choix: ["Gi0/1 est un lien vers un autre commutateur, Fa0/7 un port où est branché un équipement final", "Gi0/1 subit une attaque par débordement de table MAC", "Fa0/7 est défectueux et n'apprend qu'une adresse", "Les vingt-cinq adresses sont des entrées statiques"], bonne: 0, explication: "Un port qui porte une seule adresse est un port d'accès relié à un équipement final ; un port qui en porte des dizaines est un lien vers un autre commutateur (ici le lien montant vers SW-SIE-01) ou un port où l'on a branché un petit commutateur. Vingt-cinq adresses sur un lien montant sont normales, pas une attaque." },
      { q: "Un utilisateur signale que son portable, déplacé de Fa0/7 à Fa0/12, n'a pas de réseau. Un collègue propose d'attendre cinq minutes « que la table MAC se mette à jour ». Qu'en pensez-vous ?", choix: ["Il a raison : il faut attendre l'expiration du délai de vieillissement", "Il faut vider la table MAC avec clear mac address-table dynamic avant tout", "Il faut redémarrer le commutateur", "La table est mise à jour dès la première trame émise sur Fa0/12 : la cause est ailleurs (câble, port désactivé, configuration)"], bonne: 3, explication: "Une adresse vue sur un nouveau port met immédiatement à jour son entrée, sans attendre le vieillissement. Si le portable n'a pas de réseau, il faut chercher une autre cause : prise non brassée, port administrativement désactivé, câble défectueux. Vider la table ou redémarrer le commutateur ne traite pas la cause." },
      { q: "Quel est le but d'une attaque par débordement de table MAC (MAC flooding) ?", choix: ["Faire redémarrer le commutateur", "Remplir la table d'adresses fictives pour que le commutateur inonde tout le trafic, que l'attaquant peut alors écouter", "Usurper l'adresse IP de la passerelle", "Désactiver le Spanning Tree"], bonne: 1, explication: "Une table pleine ne peut plus apprendre les adresses légitimes : leurs trames deviennent des unicast inconnus, inondés jusqu'au port de l'attaquant. La parade est la limitation du nombre d'adresses par port (sécurité des ports, m07-c05). L'usurpation d'adresse IP et le Spanning Tree relèvent d'autres mécanismes." },
      { q: "Le journal d'un commutateur affiche en boucle %SW_MATM-4-MACFLAP_NOTIF pour plusieurs adresses entre deux ports d'étage, et le réseau ralentit fortement. Quelle cause recherchez-vous en premier ?", choix: ["Une boucle de commutation, par exemple un petit commutateur relié deux fois au réseau", "Un délai de vieillissement trop court", "Un poste dont la carte réseau est en semi-duplex", "Une entrée statique mal configurée"], bonne: 0, explication: "Le battement d'adresse (une même adresse vue alternativement sur deux ports) associé à une dégradation brutale signale le plus souvent une boucle : les trames tournent indéfiniment. Le Spanning Tree (m07-c04) existe pour l'empêcher. Les autres propositions ne font pas apparaître une même adresse sur deux ports." }
    ]
  },
  tp: {
    titre: "Observer l'apprentissage, l'inondation et le filtrage dans Packet Tracer",
    duree: "1 h 30",
    objectif: "Construire une maquette de deux commutateurs du siège dans Cisco Packet Tracer, observer en mode simulation l'apprentissage des adresses et les trois décisions du commutateur, lire la table MAC et localiser un poste.",
    materiel: [
      "Cisco Packet Tracer 8.2 ou plus récent",
      "Deux commutateurs Catalyst 2960-24TT (SW-SIE-01 et SW-SIE-02)",
      "Un concentrateur (Hub-PT)",
      "Six PC (PC-SIE-001 à PC-SIE-006)"
    ],
    etapes: [
      { titre: "Construire la maquette", html: `
<p>Placez les équipements et câblez-les ainsi (câble droit pour les PC, câble croisé entre les deux commutateurs ; Packet Tracer choisit seul avec le câble « automatique ») :</p>
<pre class="schema">
 SW-SIE-01 Gi0/1 ──────────── Gi0/1 SW-SIE-02
 SW-SIE-01 Fa0/1 ── PC-SIE-004       SW-SIE-02 Fa0/1 ── PC-SIE-001
                                     SW-SIE-02 Fa0/2 ── PC-SIE-002
                                     SW-SIE-02 Fa0/7 ── PC-SIE-003
                                     SW-SIE-02 Fa0/10 ── Hub-PT ── PC-SIE-005
                                                              └── PC-SIE-006
</pre>
<p>Nommez les commutateurs (<code>hostname SW-SIE-01</code> et <code>hostname SW-SIE-02</code> en mode configuration). Comme dans le chapitre, tout reste dans le VLAN 1 : donnez aux PC des adresses statiques du même réseau, de <code>10.10.20.11/24</code> (PC-SIE-001) à <code>10.10.20.16/24</code> (PC-SIE-006). Relevez l'adresse MAC de chaque PC (onglet Config, interface FastEthernet0) dans un tableau.</p>` },
      { titre: "Constater que la table est vide", html: `
<p>Attendez que tous les voyants soient verts. Sur chaque commutateur, en mode privilégié :</p>
<pre><code class="lang-cisco">SW-SIE-02# show mac address-table</code></pre>
<p>Aucune entrée dynamique n'apparaît, ou seulement quelques-unes si un PC a déjà émis. Si besoin, videz la table avec <code>clear mac address-table dynamic</code> sur les deux commutateurs.</p>` },
      { titre: "Observer inondation et transmission en mode simulation", html: `
<p>Passez en mode <strong>Simulation</strong> (en bas à droite). Dans <em>Edit Filters</em>, ne gardez que <strong>ARP</strong> et <strong>ICMP</strong>. Depuis PC-SIE-001, lancez <code>ping 10.10.20.14</code> (PC-SIE-004) dans l'invite de commandes, puis avancez avec <em>Capture/Forward</em>.</p>
<ul>
  <li>La requête ARP (diffusion) est copiée par SW-SIE-02 vers tous ses autres ports, y compris le concentrateur et le lien Gi0/1, puis par SW-SIE-01 vers PC-SIE-004 : c'est l'<strong>inondation</strong>.</li>
  <li>La réponse ARP de PC-SIE-004 ne suit qu'un seul chemin jusqu'à PC-SIE-001 : c'est la <strong>transmission</strong>.</li>
</ul>
<p>Cliquez sur une enveloppe pour ouvrir le détail du PDU et lisez les adresses MAC source et destination de la trame.</p>` },
      { titre: "Lire les tables MAC", html: `
<p>Repassez en mode <strong>Realtime</strong> et relancez le ping (les entrées disparaissent après 300 secondes sans trafic : faites toujours un ping juste avant de lire la table). Puis :</p>
<pre><code class="lang-cisco">SW-SIE-02# show mac address-table
SW-SIE-01# show mac address-table</code></pre>
<p>Exemple représentatif sur SW-SIE-02 (vos adresses seront différentes) :</p>
<pre class="terminal">          Mac Address Table
-------------------------------------------

Vlan    Mac Address       Type        Ports
----    -----------       --------    -----

   1    0001.4278.a502    DYNAMIC     Fa0/1
   1    00d0.bc3e.1a04    DYNAMIC     Gi0/1</pre>
<p>Vérifiez avec votre tableau : sur SW-SIE-02, l'adresse de PC-SIE-004 est apprise sur <code>Gi0/1</code> ; sur SW-SIE-01, celle de PC-SIE-001 l'est aussi sur <code>Gi0/1</code>. Faites ensuite un ping de PC-SIE-001 vers tous les autres PC et relisez les tables : combien d'adresses porte <code>Fa0/10</code> ? Pourquoi ?</p>` },
      { titre: "Observer le filtrage derrière le concentrateur", html: `
<p>En mode Simulation, lancez depuis PC-SIE-005 un <code>ping 10.10.20.16</code> (PC-SIE-006). Suivez les trames :</p>
<ul>
  <li>le concentrateur recopie chaque trame vers PC-SIE-006 <strong>et</strong> vers SW-SIE-02 ;</li>
  <li>la réponse de PC-SIE-006, adressée à PC-SIE-005, arrive à SW-SIE-02 par <code>Fa0/10</code>, le port derrière lequel il a déjà appris PC-SIE-005 : le commutateur ne la retransmet pas, c'est le <strong>filtrage</strong>. La trame s'arrête au commutateur.</li>
</ul>` },
      { titre: "Déplacer un poste", html: `
<p>En mode Realtime, débranchez PC-SIE-002 de <code>Fa0/2</code> et rebranchez-le sur <code>Fa0/5</code>. Lancez immédiatement un ping depuis PC-SIE-002 vers PC-SIE-001, puis :</p>
<pre><code class="lang-cisco">SW-SIE-02# show mac address-table interface FastEthernet0/5</code></pre>
<p>L'adresse de PC-SIE-002 apparaît sur <code>Fa0/5</code> sans attendre cinq minutes : l'entrée est mise à jour dès la première trame. Affichez enfin le délai de vieillissement avec <code>show mac address-table aging-time</code> (si votre version de Packet Tracer ne reconnaît pas cette commande, notez-le : la valeur par défaut est de 300 secondes).</p>` },
      { titre: "Localiser un poste et compter les domaines", html: `
<p>Un collègue choisit un PC au hasard et vous donne seulement son adresse MAC. Retrouvez sur quel commutateur et quel port il est branché en suivant la méthode du cours : commencez par SW-SIE-01, avec <code>show mac address-table address &lt;adresse&gt;</code>, puis suivez le lien indiqué. Si votre version de Packet Tracer refuse la variante <code>address</code>, lisez la table complète avec <code>show mac address-table</code> et cherchez l'adresse à l'œil.</p>
<p>Enfin, comptez pour votre maquette, en incluant tous les liens : les domaines de collision (liens des PC sur les commutateurs, domaine du concentrateur, lien entre commutateurs) et les domaines de diffusion.</p>` }
    ],
    verification: [
      "En mode simulation, l'inondation de la requête ARP et la transmission sur un seul chemin de la réponse ont été observées et décrites",
      "Les tables MAC des deux commutateurs sont relevées et chaque entrée est associée au bon PC grâce au tableau des adresses",
      "Le port Fa0/10 de SW-SIE-02 porte deux adresses et le filtrage de la réponse de PC-SIE-006 a été observé",
      "Après déplacement, l'adresse de PC-SIE-002 apparaît immédiatement sur Fa0/5",
      "Le décompte final donne 6 domaines de collision (4 PC branchés directement sur un commutateur, 1 domaine pour le concentrateur et ses deux PC, 1 lien entre commutateurs) et 1 seul domaine de diffusion"
    ],
    pourAllerPlusLoin: `
<p>Ajoutez un troisième commutateur (SW-SIE-03) relié à SW-SIE-01 par <code>Gi0/2</code>, puis reliez par erreur SW-SIE-02 et SW-SIE-03 par leurs ports <code>Fa0/24</code>. Observez que le réseau fonctionne toujours : le Spanning Tree, actif par défaut, a bloqué un port (voyant orange). Ce mécanisme est l'objet du chapitre m07-c04. Vous pouvez aussi rechercher dans la documentation de votre commutateur la capacité de sa table MAC et la comparer aux chiffres du cours.</p>`
  }
});

COURSE.registerExos({
  id: "m08-c01",
  exercices: [
    {
      titre: "Lire la table de routage de RT-SIE-01",
      niveau: 1,
      enonce: `
<p>Voici un extrait de la table de routage de RT-SIE-01 (légende omise) :</p>
<pre class="terminal">RT-SIE-01#show ip route
Gateway of last resort is 10.255.0.6 to network 0.0.0.0

S*    0.0.0.0/0 [1/0] via 10.255.0.6
      10.0.0.0/8 is variably subnetted, 15 subnets, 4 masks
C        10.10.10.0/24 is directly connected, GigabitEthernet0/0.10
L        10.10.10.254/32 is directly connected, GigabitEthernet0/0.10
C        10.10.20.0/24 is directly connected, GigabitEthernet0/0.20
L        10.10.20.254/32 is directly connected, GigabitEthernet0/0.20
(lignes des VLAN 30, 40 et 99 omises)
S        10.20.0.0/16 [1/0] via 10.255.0.2
C        10.255.0.0/30 is directly connected, GigabitEthernet0/1
L        10.255.0.1/32 is directly connected, GigabitEthernet0/1
C        10.255.0.4/30 is directly connected, GigabitEthernet0/2
L        10.255.0.5/32 is directly connected, GigabitEthernet0/2</pre>
<ol>
  <li>Que signifient les codes <code>S*</code>, <code>C</code>, <code>L</code> et <code>S</code> ?</li>
  <li>Que signifie <code>[1/0]</code> dans la ligne de la route vers 10.20.0.0/16 ?</li>
  <li>Quel équipement se trouve derrière l'adresse 10.255.0.6 ? Que deviendrait un paquet pour 192.0.2.80 si la ligne <code>S*</code> disparaissait ?</li>
  <li>Pourquoi le routeur possède-t-il une route vers 10.10.20.254/32 alors qu'il connaît déjà 10.10.20.0/24 ?</li>
  <li>La ligne <code>10.0.0.0/8 is variably subnetted, 15 subnets, 4 masks</code> est-elle une route ? Quelles sont les quatre longueurs de masque ?</li>
</ol>`,
      correction: `
<ol>
  <li><code>S*</code> : route statique <strong>candidate par défaut</strong>, ici la route par défaut 0.0.0.0/0. <code>C</code> : réseau <strong>directement connecté</strong>, ajouté automatiquement dès qu'une interface adressée est active. <code>L</code> : route <strong>locale</strong> /32 vers une adresse du routeur lui-même (depuis IOS 15). <code>S</code> : route <strong>statique</strong> saisie par l'administrateur.</li>
  <li>Entre crochets : <strong>distance administrative / métrique</strong>. Distance 1, celle d'une route statique ; métrique 0, car une route statique n'a pas de coût calculé.</li>
  <li>10.255.0.6 est le pare-feu <strong>FW-SIE-01</strong>, au bout du réseau de transit 10.255.0.4/30 (G0/2 de RT-SIE-01 en .5). Sans la ligne <code>S*</code>, aucune entrée ne contiendrait 192.0.2.80 : l'en-tête afficherait <code>Gateway of last resort is not set</code> et le paquet serait <strong>détruit</strong>, avec renvoi d'un message ICMP « destination inaccessible » à l'émetteur.</li>
  <li>La route <code>L</code> sert au routeur à reconnaître les paquets qui lui sont <strong>destinés</strong> : un ping vers sa passerelle 10.10.20.254, une session SSH d'administration. La route <code>C</code> sert, elle, à acheminer les paquets vers les autres machines du VLAN 20.</li>
  <li>Non, c'est une <strong>ligne de regroupement</strong> : elle annonce que les quinze entrées suivantes sont des sous-réseaux de 10.0.0.0/8. Les quatre masques sont <strong>/16</strong> (route vers l'agence), <strong>/24</strong> (VLAN du siège), <strong>/30</strong> (liaison inter-sites et transit) et <strong>/32</strong> (routes locales).</li>
</ol>
<p><strong>Erreur fréquente</strong> : lire <code>[1/0]</code> comme « 1 saut, 0 milliseconde ». Le premier nombre est une note de confiance sur l'origine de la route, pas une distance physique.</p>`
    },
    {
      titre: "Direct ou par la passerelle ?",
      niveau: 1,
      enonce: `
<p>Le poste PC-SIE-012 est configuré en 10.10.20.112, masque 255.255.255.0, passerelle 10.10.20.254. Pour chaque destination, indiquez si le poste envoie la trame <strong>directement</strong> au destinataire ou à sa <strong>passerelle</strong>, et quelle adresse MAC il cherche à résoudre par ARP.</p>
<ol>
  <li>L'imprimante du service, en 10.10.20.60.</li>
  <li>SRV-FIC01, en 10.10.10.20.</li>
  <li>PC-GRE-003, à l'agence, en 10.20.20.13.</li>
  <li>Un site web en 198.51.100.80.</li>
</ol>
<p>Un collègue a configuré par erreur le poste voisin, PC-SIE-013 (10.10.20.113/24), avec la passerelle 10.10.10.254. Décrivez précisément ce que cet utilisateur peut et ne peut pas faire.</p>`,
      correction: `
<table>
  <thead><tr><th>Destination</th><th>Dans 10.10.20.0/24 ?</th><th>Envoi</th><th>MAC résolue par ARP</th></tr></thead>
  <tbody>
    <tr><td>10.10.20.60</td><td>Oui</td><td>Direct</td><td>Celle de l'imprimante</td></tr>
    <tr><td>10.10.10.20</td><td>Non</td><td>Passerelle</td><td>Celle de 10.10.20.254 (sous-interface G0/0.20 de RT-SIE-01)</td></tr>
    <tr><td>10.20.20.13</td><td>Non</td><td>Passerelle</td><td>Celle de 10.10.20.254</td></tr>
    <tr><td>198.51.100.80</td><td>Non</td><td>Passerelle</td><td>Celle de 10.10.20.254</td></tr>
  </tbody>
</table>
<p>Le poste applique son masque : seules les adresses de 10.10.20.0 à 10.10.20.255 sont dans son réseau. Dans les trois derniers cas, l'<strong>adresse IP de destination</strong> du paquet reste celle de la machine finale ; seule l'<strong>adresse MAC</strong> de destination est celle du routeur.</p>
<p><strong>PC-SIE-013</strong> : 10.10.10.254 n'appartient pas à son réseau 10.10.20.0/24. La passerelle est donc <strong>inutilisable</strong> : le poste ne peut pas l'atteindre directement. Il communique normalement avec tout le VLAN 20 (imprimante, collègues), mais avec <strong>aucun autre réseau</strong> : ni les serveurs du VLAN 10, ni l'agence, ni Internet. C'est le symptôme typique « je vois l'imprimante du service mais pas le serveur de fichiers ». La vérification se fait en une commande, <code>ipconfig</code>, avant de soupçonner le moindre serveur.</p>`
    },
    {
      titre: "Appliquer la correspondance la plus longue",
      niveau: 2,
      enonce: `
<p>Un routeur de laboratoire possède la table simplifiée suivante :</p>
<table>
  <thead><tr><th>Préfixe</th><th>Origine</th><th>Prochain saut</th></tr></thead>
  <tbody>
    <tr><td>0.0.0.0/0</td><td>Statique [1/0]</td><td>10.255.0.6</td></tr>
    <tr><td>10.0.0.0/8</td><td>Statique [1/0]</td><td>10.255.0.6</td></tr>
    <tr><td>10.20.0.0/16</td><td>Statique [1/0]</td><td>10.255.0.2</td></tr>
    <tr><td>10.20.20.0/24</td><td>OSPF [110/2]</td><td>10.255.0.2</td></tr>
    <tr><td>10.20.20.128/25</td><td>Statique [1/0]</td><td>10.255.0.10</td></tr>
    <tr><td>10.20.20.10/32</td><td>Statique [1/0]</td><td>10.255.0.2</td></tr>
  </tbody>
</table>
<ol>
  <li>Pour chacune des destinations suivantes, indiquez les entrées qui correspondent et celle qui est retenue : 10.20.20.10, 10.20.20.15, 10.20.20.200, 10.20.20.127, 10.20.5.1, 10.10.10.20, 198.51.100.7.</li>
  <li>Un collègue affirme : « pour 10.20.20.15, la route statique 10.20.0.0/16 gagne, car sa distance administrative (1) est plus faible que celle d'OSPF (110) ». Que lui répondez-vous ?</li>
  <li>Le routeur apprend aussi par RIP le préfixe 10.20.20.0/24 avec <code>[120/1]</code>. Laquelle des deux routes vers 10.20.20.0/24 est installée dans la table, et pourquoi ?</li>
</ol>`,
      correction: `
<table>
  <thead><tr><th>Destination</th><th>Entrées qui correspondent</th><th>Route retenue</th></tr></thead>
  <tbody>
    <tr><td>10.20.20.10</td><td>/32, /24, /16, /8, /0</td><td><strong>10.20.20.10/32</strong></td></tr>
    <tr><td>10.20.20.15</td><td>/24, /16, /8, /0</td><td><strong>10.20.20.0/24</strong> (OSPF)</td></tr>
    <tr><td>10.20.20.200</td><td>/25, /24, /16, /8, /0</td><td><strong>10.20.20.128/25</strong>, via 10.255.0.10</td></tr>
    <tr><td>10.20.20.127</td><td>/24, /16, /8, /0 (la /25 commence à .128)</td><td><strong>10.20.20.0/24</strong></td></tr>
    <tr><td>10.20.5.1</td><td>/16, /8, /0</td><td><strong>10.20.0.0/16</strong></td></tr>
    <tr><td>10.10.10.20</td><td>/8, /0</td><td><strong>10.0.0.0/8</strong></td></tr>
    <tr><td>198.51.100.7</td><td>/0 seulement</td><td><strong>0.0.0.0/0</strong></td></tr>
  </tbody>
</table>
<p>Pour 10.20.20.128/25, l'entrée couvre de .128 à .255 : 10.20.20.200 y appartient, 10.20.20.127 non. L'ordre des lignes n'a aucune importance : seule compte la longueur du préfixe.</p>
<p><strong>Réponse au collègue</strong> : la correspondance la plus longue passe <strong>avant</strong> la distance administrative. 10.20.0.0/16 et 10.20.20.0/24 sont deux préfixes différents ; les deux routes coexistent dans la table et le paquet pour 10.20.20.15 suit la /24, plus précise, même si elle est apprise par OSPF. La distance administrative ne départage que des routes vers <strong>exactement le même préfixe</strong>.</p>
<p><strong>OSPF contre RIP pour 10.20.20.0/24</strong> : cette fois le préfixe est identique. Le routeur n'installe que la source de plus faible distance : OSPF (110) l'emporte sur RIP (120). La route RIP n'apparaît pas dans <code>show ip route</code> ; elle ne serait installée que si la route OSPF disparaissait. Comparer les métriques (2 et 1) n'aurait aucun sens : elles ne sont pas exprimées dans la même unité.</p>`
    },
    {
      titre: "Suivre la réponse de PC-GRE-003 saut par saut",
      niveau: 2,
      enonce: `
<p>PC-SIE-012 (Windows 11, 10.10.20.112, VLAN 20 du siège) envoie un ping à PC-GRE-003 (Windows 11, 10.20.20.13, agence). On s'intéresse à la <strong>réponse</strong>, qui fait le chemin inverse : PC-GRE-003, RT-GRE-01, liaison 10.255.0.0/30, RT-SIE-01, VLAN 20.</p>
<ol>
  <li>Remplissez pour chacun des trois réseaux traversés par la réponse : adresse MAC source, adresse MAC destination, adresse IP source, adresse IP destination, valeur du TTL.</li>
  <li>Sur quel tronçon la trame porte-t-elle une étiquette 802.1Q, et pourquoi ?</li>
  <li>Quelle route RT-GRE-01 doit-il posséder pour que cette réponse parte ? Que se passe-t-il si elle manque ?</li>
  <li>Depuis PC-GRE-003, un ping vers SRV-LNX01 (Debian 13, 10.10.10.30) affiche <code>TTL=62</code>, et un ping vers sa passerelle 10.20.20.254 affiche <code>TTL=255</code>. Expliquez ces deux valeurs.</li>
</ol>`,
      correction: `
<table>
  <thead><tr><th>Réseau</th><th>MAC source</th><th>MAC destination</th><th>IP source</th><th>IP destination</th><th>TTL</th></tr></thead>
  <tbody>
    <tr><td>Agence 10.20.20.0/24</td><td>PC-GRE-003</td><td>RT-GRE-01 (G0/0)</td><td>10.20.20.13</td><td>10.10.20.112</td><td>128</td></tr>
    <tr><td>Liaison 10.255.0.0/30</td><td>RT-GRE-01 (G0/1)</td><td>RT-SIE-01 (G0/1)</td><td>10.20.20.13</td><td>10.10.20.112</td><td>127</td></tr>
    <tr><td>VLAN 20 du siège</td><td>RT-SIE-01 (G0/0, sous-interface G0/0.20)</td><td>PC-SIE-012</td><td>10.20.20.13</td><td>10.10.20.112</td><td>126</td></tr>
  </tbody>
</table>
<ul>
  <li>Les <strong>adresses MAC changent à chaque réseau</strong> : chaque routeur retire l'en-tête Ethernet reçu et en construit un nouveau, avec sa propre MAC en source et la MAC du prochain équipement (obtenue par ARP) en destination. Les <strong>adresses IP restent identiques</strong> de bout en bout (pas de NAT entre les sites).</li>
  <li>Le TTL vaut 128 au départ d'un poste Windows et chaque routeur le décrémente : 127 après RT-GRE-01, 126 après RT-SIE-01. PC-SIE-012 reçoit donc la réponse avec <code>TTL=126</code>.</li>
</ul>
<p><strong>Étiquette 802.1Q</strong> : uniquement sur le tronçon entre RT-SIE-01 et SW-SIE-01, qui est un trunk (routeur sur un bâton, voir m08-c03). Le routeur émet la trame sur la sous-interface G0/0.20 avec l'étiquette du VLAN 20 ; le commutateur la retire avant de la remettre au poste, branché sur un port d'accès.</p>
<p><strong>Route nécessaire sur RT-GRE-01</strong> : une route qui contient 10.10.20.112, en pratique la route par défaut vers 10.255.0.1. Sans elle, RT-GRE-01 détruit la réponse : le ping de PC-SIE-012 arrive, mais la réponse se perd au retour. C'est la panne « aller sans retour » : pensez toujours aller <strong>et</strong> retour.</p>
<p><strong>TTL=62</strong> : Linux émet avec un TTL de 64 ; la réponse de SRV-LNX01 traverse RT-SIE-01 puis RT-GRE-01, soit deux décréments. <strong>TTL=255</strong> : la réponse vient du routeur lui-même, qui émet avec 255 et qu'aucun routeur ne décrémente avant le poste. Le TTL reçu donne ainsi un indice sur le système de l'émetteur et sur le nombre de routeurs traversés.</p>`
    },
    {
      titre: "Diagnostiquer une agence coupée du siège",
      niveau: 3,
      enonce: `
<p>Un lundi matin, les postes de l'agence de Grenoble n'accèdent plus au partage de SRV-FIC01 (10.10.10.20). Vous relevez, depuis PC-GRE-003 (10.20.20.13) puis sur les routeurs, les éléments suivants (exemples représentatifs) :</p>
<pre class="terminal">C:&#92;&gt;ipconfig
   Adresse IPv4. . . . . . . . . . . . . .: 10.20.20.13
   Masque de sous-réseau. . . . . . . . . : 255.255.255.0
   Passerelle par défaut. . . . . . . . . : 10.20.20.254

C:&#92;&gt;tracert -d 10.10.10.20

Détermination de l'itinéraire vers 10.10.10.20 avec un maximum de 30 sauts.

  1    &lt;1 ms    &lt;1 ms    &lt;1 ms  10.20.20.254
  2     *        *        *     Délai d'attente de la demande dépassé.
  3     *        *        *     Délai d'attente de la demande dépassé.
  4     *        *        *     Délai d'attente de la demande dépassé.</pre>
<pre class="terminal">RT-GRE-01#show ip route
(légende omise)
Gateway of last resort is 10.255.0.1 to network 0.0.0.0

S*    0.0.0.0/0 [1/0] via 10.255.0.1
      10.0.0.0/8 is variably subnetted, 4 subnets, 3 masks
C        10.20.20.0/24 is directly connected, GigabitEthernet0/0
L        10.20.20.254/32 is directly connected, GigabitEthernet0/0
C        10.255.0.0/30 is directly connected, GigabitEthernet0/1
L        10.255.0.2/32 is directly connected, GigabitEthernet0/1

RT-GRE-01#ping 10.10.10.20
Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.10.20, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/1/2 ms</pre>
<pre class="terminal">RT-SIE-01#show ip route
(légende et lignes des VLAN 30, 40 et 99 omises)
Gateway of last resort is 10.255.0.6 to network 0.0.0.0

S*    0.0.0.0/0 [1/0] via 10.255.0.6
      10.0.0.0/8 is variably subnetted, 14 subnets, 3 masks
C        10.10.10.0/24 is directly connected, GigabitEthernet0/0.10
L        10.10.10.254/32 is directly connected, GigabitEthernet0/0.10
C        10.10.20.0/24 is directly connected, GigabitEthernet0/0.20
L        10.10.20.254/32 is directly connected, GigabitEthernet0/0.20
C        10.255.0.0/30 is directly connected, GigabitEthernet0/1
L        10.255.0.1/32 is directly connected, GigabitEthernet0/1
C        10.255.0.4/30 is directly connected, GigabitEthernet0/2
L        10.255.0.5/32 is directly connected, GigabitEthernet0/2</pre>
<ol>
  <li>Le poste est-il correctement configuré ? Que prouve le premier saut du <code>tracert</code> ?</li>
  <li>Le paquet de PC-GRE-003 arrive-t-il jusqu'à SRV-FIC01 ? Justifiez à l'aide des tables.</li>
  <li>Pourquoi le saut 2 (RT-SIE-01) ne répond-il pas, alors qu'il reçoit bien les paquets ?</li>
  <li>Pourquoi le ping lancé depuis RT-GRE-01 réussit-il, alors que les postes échouent ?</li>
  <li>Quelle est la cause de la panne, et comment la corriger ? Qu'aurait changé la ligne <code>14 subnets, 3 masks</code> si la configuration avait été correcte ?</li>
</ol>`,
      correction: `
<ol>
  <li>Oui : adresse, masque et passerelle sont cohérents, et le saut 1 prouve que la passerelle 10.20.20.254 reçoit les paquets du poste et sait lui répondre. Le problème n'est pas local.</li>
  <li><strong>Oui, l'aller fonctionne.</strong> RT-GRE-01 n'a pas de route précise vers 10.10.10.20, mais sa route par défaut l'envoie vers 10.255.0.1. RT-SIE-01 trouve 10.10.10.20 dans le réseau connecté 10.10.10.0/24 et livre le paquet à SRV-FIC01.</li>
  <li>Le message ICMP « délai dépassé » que RT-SIE-01 émet vers 10.20.20.13 doit être routé <strong>par RT-SIE-01 lui-même</strong>. Or sa table ne contient plus aucune route vers 10.20.0.0/16 : seule la route par défaut correspond, et le message part vers le pare-feu FW-SIE-01, qui ne peut pas le remettre à l'agence (il le renvoie vers le réseau interne, phénomène de boucle étudié en m08-c02). Pour la même raison, la réponse de SRV-FIC01 (saut 3) se perd : c'est le <strong>chemin du retour</strong> qui est cassé.</li>
  <li>Un ping lancé depuis RT-GRE-01 sort avec l'adresse de l'interface de sortie, <strong>10.255.0.2</strong>. RT-SIE-01 connaît 10.255.0.0/30 comme réseau connecté : la réponse revient sans difficulté. Ce test prouve que l'aller fonctionne, mais il ne prouve rien pour le réseau 10.20.20.0/24 des postes.</li>
  <li><strong>Cause</strong> : la route statique <code>S 10.20.0.0/16 [1/0] via 10.255.0.2</code> a disparu de RT-SIE-01 (suppression par erreur lors d'une intervention, ou configuration non enregistrée avant un redémarrage). <strong>Correction</strong> : rétablir sur RT-SIE-01 une route vers 10.20.0.0/16 via 10.255.0.2 (commande <code>ip route</code> détaillée en m08-c02), l'enregistrer, puis relancer le <code>tracert</code> : on doit voir 10.20.20.254, 10.255.0.1, puis 10.10.10.20. Avec la route, la table compterait <strong>15 subnets, 4 masks</strong> : la /16 ajoute une entrée et une quatrième longueur de masque.</li>
</ol>
<p><strong>Méthode</strong> : du plus proche au plus lointain (configuration du poste, passerelle, chemin par <code>tracert</code>, table du dernier routeur qui répond), puis <strong>chemin du retour</strong>. Des étoiles qui commencent juste après un routeur dont la table de l'aller est correcte orientent vers une route de retour manquante.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Un routeur connaît 10.20.0.0/16 par une route statique et 10.20.20.0/24 par OSPF. Quelle route suit un paquet destiné à 10.20.20.15 ?", choix: ["La route statique, car sa distance administrative est plus faible", "La route OSPF, car son préfixe est plus long", "Les deux, en partage de charge", "La route par défaut"], bonne: 1, explication: "La correspondance la plus longue passe avant la distance administrative : la /24 est plus précise que la /16. La distance ne départage que des routes vers exactement le même préfixe, et le partage de charge ne concerne que des chemins de même métrique vers un même préfixe." },
      { q: "Quelle est la distance administrative par défaut d'une route OSPF sur un routeur Cisco ?", choix: ["1", "90", "110", "120"], bonne: 2, explication: "OSPF a une distance de 110. 1 correspond aux routes statiques, 90 aux routes internes EIGRP et 120 à RIP." },
      { q: "Dans show ip route, que désigne une ligne marquée L ?", choix: ["Une route /32 vers une adresse IP du routeur lui-même", "Une route apprise par OSPF à l'intérieur de la zone dorsale", "Une route de secours configurée mais pas encore installée", "Une route vers un réseau local de l'agence"], bonne: 0, explication: "Depuis IOS 15, chaque adresse du routeur apparaît en route locale /32 (code L) ; elle sert à reconnaître les paquets destinés au routeur. Les routes OSPF portent le code O, et une route de secours inactive n'apparaît pas dans la table." },
      { q: "Une utilisatrice imprime sans problème sur l'imprimante de son service mais n'atteint ni le serveur de fichiers ni Internet. Que vérifiez-vous en premier sur son poste ?", choix: ["La version du pilote d'impression installé sur le poste", "L'espace libre sur le disque système", "Le contenu du cache DNS du poste", "La passerelle par défaut (ipconfig)"], bonne: 3, explication: "Un poste sans passerelle, ou avec une passerelle erronée ou hors de son réseau, communique avec son propre réseau mais avec aucun autre. C'est la première vérification, avant de soupçonner les serveurs." },
      { q: "Que signifie [110/2] dans une ligne de show ip route ?", choix: ["110 paquets envoyés, 2 perdus", "Distance administrative 110, métrique 2", "Métrique 110, distance administrative 2", "Délai de 110 ms, 2 sauts"], bonne: 1, explication: "Entre crochets figurent la distance administrative puis la métrique. 110 indique une route OSPF ; 2 est son coût OSPF." },
      { q: "La table d'un routeur affiche « Gateway of last resort is not set ». Que devient un paquet pour 192.0.2.80 si aucune autre entrée ne le couvre ?", choix: ["Il est envoyé sur toutes les interfaces actives du routeur", "Il est mis en attente jusqu'à l'apparition d'une route", "Il est détruit, avec un ICMP « destination inaccessible »", "Il est renvoyé tel quel à l'émetteur, sans aucune modification"], bonne: 2, explication: "Sans route correspondante et sans route par défaut, le routeur détruit le paquet et signale l'échec par ICMP. Un routeur ne diffuse jamais un paquet sans route et ne le met pas en attente." },
      { q: "Sur un serveur Debian, quelle commande indique la route, l'interface et l'adresse source réellement utilisées pour joindre 10.20.20.10 ?", choix: ["ip route get 10.20.20.10", "ip neigh show 10.20.20.10", "ip address show dev ens18", "route -n"], bonne: 0, explication: "ip route get demande au noyau la décision qu'il prendrait pour cette destination. ip neigh montre le cache ARP (voir m05-c04), ip address les adresses de l'interface, et route -n, issue du paquet net-tools obsolète, affiche toute la table sans faire le choix." },
      { q: "Un routeur reçoit un paquet dont le TTL vaut 1 et qui doit être relayé. Que fait-il ?", choix: ["Il le transmet avec un TTL de 0 au routeur suivant", "Il le transmet en remettant le TTL à sa valeur initiale", "Il le transmet sans toucher au TTL", "Il le détruit et renvoie un ICMP Time Exceeded"], bonne: 3, explication: "Le routeur décrémente le TTL ; à 0, il détruit le paquet et renvoie un message ICMP de type 11 (délai dépassé). C'est le garde-fou contre les boucles et le principe même de traceroute." },
      { q: "Un poste reçoit la réponse à un ping avec TTL=126. Que pouvez-vous en déduire ?", choix: ["Probablement un Linux situé à deux routeurs de distance", "Probablement un Windows situé à deux routeurs", "La réponse a mis 126 ms pour revenir jusqu'au poste", "Le chemin comporte 126 routeurs"], bonne: 1, explication: "Windows émet avec un TTL de 128 : 128 - 2 = 126, soit deux routeurs traversés. Un Linux part de 64. Le TTL n'est pas une durée, malgré son nom." },
      { q: "Un tracert affiche des étoiles au saut 3, mais les sauts 4 et 5 répondent, et le saut 5 est la destination. Que concluez-vous ?", choix: ["Le saut 3 ne renvoie pas d'ICMP : ce n'est pas une panne", "Le lien situé juste après le saut 3 est coupé par intermittence", "La destination filtre les messages ICMP de délai dépassé", "Le chemin du retour est cassé à partir du saut 3"], bonne: 0, explication: "Si la destination finale répond, le chemin fonctionne : le routeur du saut 3 choisit simplement de ne pas émettre de messages ICMP, ce qui est fréquent chez les opérateurs. Une panne se traduit par des étoiles jusqu'à la fin." },
      { q: "Qu'est-ce qui change à chaque routeur traversé par un paquet entre le siège et l'agence (sans NAT) ?", choix: ["L'adresse IP source, remplacée par celle du routeur traversé", "L'adresse IP de destination, remplacée par celle du saut suivant", "Les adresses MAC source et destination de la trame", "Le numéro de port de destination"], bonne: 2, explication: "Chaque routeur reconstruit l'en-tête Ethernet pour le réseau suivant : les adresses MAC changent à chaque saut. Les adresses IP et les ports restent identiques de bout en bout, sauf traduction d'adresses." },
      { q: "Un poste en 10.10.20.40/24 a pour passerelle 10.10.10.254. Que se passe-t-il ?", choix: ["Le poste joint tous les réseaux, car 10.10.10.254 est un routeur du siège", "Le poste ne joint plus aucune machine, même dans son réseau", "Le poste utilise automatiquement 10.10.20.254 à la place", "La passerelle est inutilisable : le poste ne joint que son propre réseau"], bonne: 3, explication: "La passerelle doit appartenir au réseau du poste pour être jointe directement par ARP. Hors de 10.10.20.0/24, elle est inutilisable ; le poste continue de communiquer avec son propre réseau. Windows ne corrige pas lui-même une passerelle erronée." },
      { q: "Un portable a une route par défaut par sa carte filaire (métrique totale 25) et une autre par son Wi-Fi (métrique totale 50). Laquelle Windows utilise-t-il ?", choix: ["Le Wi-Fi : la métrique la plus élevée est prioritaire", "La filaire : la métrique la plus faible l'emporte", "Les deux alternativement, paquet par paquet", "Celle des deux qui a été créée en premier au démarrage"], bonne: 1, explication: "Quand plusieurs routes par défaut existent, Windows choisit celle dont la métrique (route plus interface) est la plus faible. C'est pourquoi un client VPN ou une seconde carte peuvent détourner le trafic si leur métrique est plus basse." },
      { q: "Dans route print, que signifie la mention On-link dans la colonne Adr. passerelle ?", choix: ["La route est désactivée jusqu'au prochain redémarrage", "La route a été apprise automatiquement par DHCP", "Le réseau est joignable directement, sans passerelle", "La passerelle est en ligne et répond actuellement au ping"], bonne: 2, explication: "On-link est l'équivalent d'une route connectée : les machines de ce réseau sont jointes directement. Les autres réponses inventent un sens que la mention n'a pas." }
    ]
  },
  tp: {
    titre: "Observer le routage entre le siège et l'agence dans Packet Tracer",
    duree: "1 h 30",
    objectif: "Construire une maquette à deux routeurs du siège et de l'agence de Transports Durand, lire les tables de routage avant et après l'ajout des routes, vérifier la correspondance la plus longue, observer la réécriture des adresses MAC et la décrémentation du TTL, puis lire la table de routage d'un hôte Windows et Linux.",
    materiel: [
      "Cisco Packet Tracer 8.2 ou plus récent",
      "Deux routeurs 2911 (RT-SIE-01 et RT-GRE-01), deux commutateurs 2960, deux PC (PC-SIE-012 et PC-GRE-003)",
      "Votre poste Windows 10 ou 11 (machine hôte) pour l'étape 8",
      "Facultatif : une VM Debian 13 (par exemple celle du TP m01-c01) pour la partie Linux de l'étape 8"
    ],
    etapes: [
      { titre: "Construire la topologie", html: `
<p>Reproduisez la maquette suivante. Pour se concentrer sur le routage, le VLAN 20 du siège est porté directement par l'interface physique G0/0 de RT-SIE-01, sans sous-interface (le routeur sur un bâton est l'objet du chapitre m08-c03).</p>
<pre class="schema">
 PC-SIE-012 ── SW ── G0/0 RT-SIE-01 G0/1 ─────────── G0/1 RT-GRE-01 G0/0 ── SW ── PC-GRE-003
 10.10.20.112       10.10.20.254   10.255.0.1   10.255.0.2   10.20.20.254       10.20.20.13
 passerelle .254                   (liaison inter-sites /30)                    passerelle .254
</pre>
<p>Utilisez des câbles droits (cuivre) entre routeurs et commutateurs, et un câble croisé, ou la détection automatique de Packet Tracer, entre les deux routeurs. Configurez les deux PC en adressage statique (onglet <em>Desktop</em> &gt; <em>IP Configuration</em>), masque 255.255.255.0, avec leur passerelle.</p>` },
      { titre: "Configurer les interfaces et lire la table initiale", html: `
<pre><code class="lang-cisco">enable
configure terminal
hostname RT-SIE-01
interface GigabitEthernet0/0
 ip address 10.10.20.254 255.255.255.0
 no shutdown
interface GigabitEthernet0/1
 ip address 10.255.0.1 255.255.255.252
 no shutdown
end</code></pre>
<pre><code class="lang-cisco">enable
configure terminal
hostname RT-GRE-01
interface GigabitEthernet0/0
 ip address 10.20.20.254 255.255.255.0
 no shutdown
interface GigabitEthernet0/1
 ip address 10.255.0.2 255.255.255.252
 no shutdown
end</code></pre>
<p>Sur chaque routeur, lancez <code>show ip route</code>. Relevez : la ligne <code>Gateway of last resort</code>, les lignes <code>C</code> et <code>L</code>, et le nombre de sous-réseaux et de masques annoncé sous 10.0.0.0/8. Attendu sur RT-SIE-01 : deux routes connectées (10.10.20.0/24, 10.255.0.0/30), deux routes locales (10.10.20.254/32, 10.255.0.1/32), aucune route par défaut.</p>` },
      { titre: "Constater qu'il faut des routes dans les deux sens", html: `
<p>Depuis PC-SIE-012 (onglet <em>Desktop</em> &gt; <em>Command Prompt</em>), lancez successivement :</p>
<pre><code class="lang-cmd">ping 10.10.20.254
ping 10.255.0.1
ping 10.255.0.2
ping 10.20.20.13</code></pre>
<p>Les deux premiers réussissent : ce sont des adresses de RT-SIE-01. Le troisième échoue, alors que RT-SIE-01 connaît 10.255.0.0/30 et livre bien la requête à RT-GRE-01 : c'est la <strong>réponse</strong> qui ne peut pas partir, car RT-GRE-01 n'a aucune route vers 10.10.20.0/24. Le quatrième échoue dès RT-SIE-01, qui ignore 10.20.20.0/24. Notez pour chaque cas, sur le routeur concerné, la route qui manque.</p>` },
      { titre: "Ajouter les routes et relire les tables", html: `
<p>La syntaxe de la commande <code>ip route</code> est détaillée au chapitre m08-c02 ; saisissez-la telle quelle. Commencez par RT-SIE-01 seul :</p>
<pre><code class="lang-cisco">configure terminal
ip route 10.20.0.0 255.255.0.0 10.255.0.2
end</code></pre>
<p>Relancez <code>ping 10.20.20.13</code> depuis PC-SIE-012 : il échoue encore, car le retour manque toujours. Ajoutez alors sur RT-GRE-01 :</p>
<pre><code class="lang-cisco">configure terminal
ip route 0.0.0.0 0.0.0.0 10.255.0.1
end</code></pre>
<p>Le ping réussit désormais (les premières réponses peuvent manquer le temps des résolutions ARP). Relisez les deux tables : repérez la ligne <code>S</code> avec <code>[1/0]</code> sur RT-SIE-01, la ligne <code>S*</code> et le texte <code>Gateway of last resort is 10.255.0.1</code> sur RT-GRE-01.</p>` },
      { titre: "Vérifier la correspondance la plus longue", html: `
<p>Sur RT-SIE-01, ajoutez une route d'hôte /32 vers PC-GRE-003, puis interrogez le routeur pour deux adresses :</p>
<pre><code class="lang-cisco">configure terminal
ip route 10.20.20.13 255.255.255.255 10.255.0.2
end
show ip route 10.20.20.13
show ip route 10.20.20.50</code></pre>
<p>La première commande doit désigner l'entrée 10.20.20.13/32, la seconde l'entrée 10.20.0.0/16 : le routeur a retenu à chaque fois le préfixe le plus long qui contient l'adresse. Vérifiez dans <code>show ip route</code> que les deux routes statiques coexistent, puis supprimez la route d'hôte avec <code>no ip route 10.20.20.13 255.255.255.255 10.255.0.2</code>.</p>` },
      { titre: "Observer la réécriture des adresses MAC et le TTL", html: `
<p>Passez en mode <em>Simulation</em> (en bas à droite). Dans les filtres d'événements, ne gardez que ICMP et ARP. Depuis PC-SIE-012, lancez <code>ping -n 1 10.20.20.13</code>, puis avancez pas à pas avec <em>Capture/Forward</em>. Pour chaque tronçon parcouru par la requête, cliquez sur l'enveloppe et relevez dans les détails de la PDU (couches 2 et 3) :</p>
<table>
  <thead><tr><th>Tronçon</th><th>MAC source</th><th>MAC destination</th><th>IP source</th><th>IP destination</th><th>TTL</th></tr></thead>
  <tbody>
    <tr><td>PC-SIE-012 vers RT-SIE-01</td><td></td><td></td><td></td><td></td><td></td></tr>
    <tr><td>RT-SIE-01 vers RT-GRE-01</td><td></td><td></td><td></td><td></td><td></td></tr>
    <tr><td>RT-GRE-01 vers PC-GRE-003</td><td></td><td></td><td></td><td></td><td></td></tr>
  </tbody>
</table>
<p>Comparez les adresses MAC relevées avec celles des interfaces (<code>show interfaces GigabitEthernet0/1</code> sur chaque routeur, ligne <code>address is</code>, et <code>ipconfig /all</code> sur les PC). Vous devez constater que les adresses MAC changent à chaque tronçon, que les adresses IP restent identiques et que le TTL diminue de 1 à chaque routeur. Revenez ensuite en mode <em>Realtime</em>.</p>` },
      { titre: "Suivre le chemin et localiser une panne de retour", html: `
<p>Depuis PC-SIE-012, lancez <code>tracert -d 10.20.20.13</code>, puis depuis RT-SIE-01 <code>traceroute 10.20.20.13</code>. Attendu sur le PC : 10.10.20.254, 10.255.0.2, puis 10.20.20.13. Remarquez que RT-GRE-01 répond avec l'adresse de son interface d'entrée.</p>
<p>Provoquez maintenant une panne de retour : sur PC-GRE-003, remplacez la passerelle par 10.20.20.250 (adresse inexistante). Relancez <code>tracert -d 10.20.20.13</code> depuis PC-SIE-012 : les deux routeurs répondent encore, mais la destination ne répond plus et des étoiles s'affichent jusqu'à la fin. Expliquez : la requête arrive bien à PC-GRE-003, mais sa réponse, destinée à un autre réseau, part vers une passerelle qui n'existe pas. Rétablissez la passerelle 10.20.20.254.</p>` },
      { titre: "Lire la table de routage d'un hôte réel", html: `
<p>Sur votre poste Windows, dans une invite de commandes puis dans PowerShell (inutile d'être administrateur) :</p>
<pre><code class="lang-cmd">route print -4</code></pre>
<pre><code class="lang-powershell">Get-NetRoute -DestinationPrefix 0.0.0.0/0
Find-NetRoute -RemoteIPAddress 192.0.2.1</code></pre>
<p>Relevez votre passerelle par défaut, la métrique de la route par défaut, les lignes <code>On-link</code> de votre réseau local, et, dans la sortie de <code>Find-NetRoute</code>, l'adresse source que Windows utiliserait pour joindre 192.0.2.1 (adresse de documentation : la commande ne fait qu'interroger la table, aucun paquet n'est envoyé). Si vous avez plusieurs cartes actives (filaire, Wi-Fi, VPN), comparez leurs métriques.</p>
<p>Sur la VM Debian 13, si vous en disposez :</p>
<pre><code class="lang-bash">ip route
ip route get 192.0.2.1</code></pre>
<p>Identifiez la ligne <code>default via</code> et la ligne <code>proto kernel scope link</code>, puis l'interface et l'adresse source (<code>src</code>) annoncées par <code>ip route get</code>.</p>` }
    ],
    verification: [
      "Avant l'ajout des routes, les tables ne contiennent que des routes C et L et indiquent Gateway of last resort is not set",
      "L'échec de ping 10.255.0.2 depuis PC-SIE-012 avant toute route est expliqué par l'absence de route de retour sur RT-GRE-01",
      "Après l'ajout des deux routes, PC-SIE-012 et PC-GRE-003 se joignent et les lignes S [1/0] et S* sont identifiées",
      "show ip route 10.20.20.13 désigne la /32 et show ip route 10.20.20.50 la /16 tant que la route d'hôte existe",
      "Le tableau des trois tronçons est rempli : MAC différentes à chaque tronçon, IP identiques, TTL décrémenté à chaque routeur",
      "La panne de passerelle de PC-GRE-003 est localisée grâce au tracert et corrigée",
      "La passerelle, la métrique de la route par défaut et l'adresse source choisie sont relevées sur l'hôte Windows (et Linux le cas échéant)"
    ],
    pourAllerPlusLoin: `
<p>Ajoutez à la maquette un troisième routeur, FW-SIE-01, relié à G0/2 de RT-SIE-01 par le réseau 10.255.0.4/30 (RT-SIE-01 en .5, FW-SIE-01 en .6), et dotez-le d'une interface de bouclage <code>Loopback0</code> en 198.51.100.1/24 qui jouera le rôle d'Internet. Quelles routes faut-il ajouter, et sur quels routeurs, pour que PC-GRE-003 puisse joindre 198.51.100.1 ? Vérifiez votre réponse avec <code>tracert -d</code>, puis comparez avec la table de RT-SIE-01 commentée dans le cours. Le chapitre m08-c02 explique pourquoi cette configuration crée un risque de boucle et comment le supprimer.</p>`
  }
});

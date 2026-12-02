COURSE.registerExos({
  id: "m08-c04",
  exercices: [
    {
      titre: "Quelles interfaces la commande network active-t-elle ?",
      niveau: 1,
      enonce: `
<p>RT-SIE-01 possède les interfaces suivantes : G0/0.10 à G0/0.99 (10.10.10.254 à 10.10.99.254), G0/1 (10.255.0.1/30, vers RT-GRE-01), G0/2 (10.255.0.5/30, vers FW-SIE-01) et S0/0/0 (10.255.0.9/30, secours vers RT-GRE-01).</p>
<ol>
  <li>Pour chacune des commandes suivantes, saisie seule sous <code>router ospf 1</code>, indiquez les interfaces activées dans OSPF :
    <ul>
      <li>a. <code>network 10.10.0.0 0.0.255.255 area 0</code></li>
      <li>b. <code>network 10.255.0.0 0.0.0.3 area 0</code></li>
      <li>c. <code>network 10.255.0.0 0.0.0.15 area 0</code></li>
      <li>d. <code>network 10.255.0.0 0.0.0.7 area 0</code></li>
      <li>e. <code>network 10.0.0.0 0.255.255.255 area 0</code></li>
      <li>f. <code>network 10.255.0.9 0.0.0.0 area 0</code></li>
    </ul>
  </li>
  <li>Lesquelles de ces commandes posent un problème de sécurité ? Pourquoi ?</li>
  <li>Écrivez les commandes <code>network</code> de RT-GRE-01 (G0/0 10.20.20.254/24, G0/1 10.255.0.2/30, S0/0/0 10.255.0.10/30), puis une variante qui n'active que des interfaces exactes, avec le masque générique 0.0.0.0.</li>
  <li>Un collègue affirme que <code>network 10.255.0.0 0.0.0.3 area 0</code> « annonce le réseau 10.255.0.0/30 à tous les routeurs ». Corrigez son propos.</li>
</ol>`,
      correction: `
<table>
  <thead><tr><th>Commande</th><th>Plage d'adresses couverte</th><th>Interfaces activées</th></tr></thead>
  <tbody>
    <tr><td>a. 10.10.0.0 0.0.255.255</td><td>10.10.0.0 à 10.10.255.255</td><td>Les cinq sous-interfaces G0/0.10 à G0/0.99</td></tr>
    <tr><td>b. 10.255.0.0 0.0.0.3</td><td>10.255.0.0 à 10.255.0.3</td><td>G0/1</td></tr>
    <tr><td>c. 10.255.0.0 0.0.0.15</td><td>10.255.0.0 à 10.255.0.15</td><td>G0/1, <strong>G0/2</strong>, S0/0/0</td></tr>
    <tr><td>d. 10.255.0.0 0.0.0.7</td><td>10.255.0.0 à 10.255.0.7</td><td>G0/1, <strong>G0/2</strong></td></tr>
    <tr><td>e. 10.0.0.0 0.255.255.255</td><td>tout 10.0.0.0/8</td><td>Toutes : sous-interfaces, G0/1, <strong>G0/2</strong>, S0/0/0</td></tr>
    <tr><td>f. 10.255.0.9 0.0.0.0</td><td>la seule adresse 10.255.0.9</td><td>S0/0/0</td></tr>
  </tbody>
</table>
<p>Rappel : un bit à 0 du masque générique impose l'égalité, un bit à 1 laisse libre. 0.0.0.15 laisse libres les 4 derniers bits : 16 adresses, de .0 à .15.</p>
<p><strong>Problème de sécurité</strong> : c, d et e activent OSPF sur G0/2, vers le pare-feu. Des Hello y sont émis et le réseau de transit est annoncé, alors que le cours le laisse volontairement hors d'OSPF. Un équipement de ce côté pourrait former un voisinage et injecter des routes. La précision du masque générique est un enjeu de sécurité, pas seulement de style.</p>
<pre><code class="lang-cisco">! RT-GRE-01, forme du cours
router ospf 1
 router-id 2.2.2.2
 network 10.20.20.0 0.0.0.255 area 0
 network 10.255.0.0 0.0.0.3 area 0
 network 10.255.0.8 0.0.0.3 area 0
 passive-interface GigabitEthernet0/0

! Variante par adresses exactes
router ospf 1
 network 10.20.20.254 0.0.0.0 area 0
 network 10.255.0.2 0.0.0.0 area 0
 network 10.255.0.10 0.0.0.0 area 0</code></pre>
<p><strong>Correction du propos</strong> : la commande <code>network</code> n'annonce rien directement ; elle <strong>sélectionne des interfaces</strong> dont l'adresse correspond. OSPF y émet ensuite des Hello (sauf interface passive) et annonce le réseau de chacune. Si aucune interface n'a d'adresse dans la plage, la ligne n'a aucun effet.</p>`
    },
    {
      titre: "Calculer des coûts OSPF",
      niveau: 1,
      enonce: `
<ol>
  <li>Complétez le tableau des coûts d'interface (bande passante de l'interface selon l'IOS) :
    <table>
      <thead><tr><th>Interface</th><th>Bande passante</th><th>Coût, référence 100 Mbit/s</th><th>Coût, référence 10 000 Mbit/s</th></tr></thead>
      <tbody>
        <tr><td>Série (valeur par défaut)</td><td>1 544 kbit/s</td><td></td><td></td></tr>
        <tr><td>Fast Ethernet</td><td>100 Mbit/s</td><td></td><td></td></tr>
        <tr><td>Gigabit Ethernet</td><td>1 Gbit/s</td><td></td><td></td></tr>
        <tr><td>10 Gigabit Ethernet</td><td>10 Gbit/s</td><td></td><td></td></tr>
      </tbody>
    </table>
  </li>
  <li>Avec la référence par défaut, calculez le coût de la route de RT-GRE-01 vers 10.10.20.0/24 par la liaison Gigabit, puis par la liaison série. Même question avec la référence 10 000 sur les deux routeurs.</li>
  <li>Pourquoi la référence par défaut pose-t-elle problème dans un réseau qui mélange liens à 100 Mbit/s, 1 Gbit/s et 10 Gbit/s ?</li>
  <li>Un technicien a saisi <code>auto-cost reference-bandwidth 10000</code> sur RT-SIE-01 seulement. Quel coût RT-SIE-01 calcule-t-il vers 10.20.20.0/24 par G0/1, et quel coût RT-GRE-01 calcule-t-il vers 10.10.20.0/24 par G0/1 ? Quel est le risque général d'une telle situation ?</li>
</ol>`,
      correction: `
<table>
  <thead><tr><th>Interface</th><th>Calcul</th><th>Référence 100</th><th>Référence 10 000</th></tr></thead>
  <tbody>
    <tr><td>Série 1 544 kbit/s</td><td>100 / 1,544 = 64,8 ; 10 000 / 1,544 = 6 476,7</td><td>64</td><td>6476</td></tr>
    <tr><td>Fast Ethernet</td><td>100 / 100 ; 10 000 / 100</td><td>1</td><td>100</td></tr>
    <tr><td>Gigabit Ethernet</td><td>100 / 1 000 = 0,1 ramené au minimum ; 10 000 / 1 000</td><td>1</td><td>10</td></tr>
    <tr><td>10 Gigabit Ethernet</td><td>minimum 1 ; 10 000 / 10 000</td><td>1</td><td>1</td></tr>
  </tbody>
</table>
<p>Le résultat est arrondi à l'entier inférieur, avec un minimum de 1.</p>
<p><strong>Coûts des routes</strong> (somme des coûts des interfaces de sortie, y compris celle de RT-SIE-01 sur le VLAN 20, une sous-interface Gigabit) :</p>
<ul>
  <li>Référence 100 : par G0/1, 1 + 1 = <strong>2</strong> ; par la série, 64 + 1 = <strong>65</strong>. La liaison Gigabit est retenue.</li>
  <li>Référence 10 000 : par G0/1, 10 + 10 = <strong>20</strong> ; par la série, 6476 + 10 = <strong>6486</strong>.</li>
</ul>
<p><strong>Problème de la référence 100</strong> : Fast Ethernet, Gigabit et 10 Gigabit ont tous un coût de 1. OSPF ne les distingue plus et peut préférer un chemin à 100 Mbit/s comportant moins de sauts à un chemin à 10 Gbit/s.</p>
<p><strong>Référence différente sur un seul routeur</strong> : chaque routeur calcule le coût de ses propres interfaces, et l'annonce dans ses LSA.</p>
<ul>
  <li>RT-SIE-01 vers 10.20.20.0/24 : son G0/1 vaut 10 (référence 10 000) ; l'interface G0/0 de RT-GRE-01 est annoncée à 1 (référence 100) ; total <strong>11</strong>.</li>
  <li>RT-GRE-01 vers 10.10.20.0/24 : son G0/1 vaut 1 ; la sous-interface du VLAN 20 de RT-SIE-01 est annoncée à 10 ; total <strong>11</strong>.</li>
</ul>
<p>Ici, le chemin choisi ne change pas, mais les coûts n'ont plus d'échelle commune. Dans un réseau à plusieurs chemins, les routeurs choisiraient selon des échelles différentes, et le trafic pourrait prendre des chemins différents à l'aller et au retour. D'où la règle : une référence <strong>identique sur tous les routeurs</strong> (l'IOS le rappelle par un avertissement).</p>`
    },
    {
      titre: "Lire les voisins, les rôles et les routes OSPF",
      niveau: 2,
      enonce: `
<p>Relevés sur les deux routeurs de Transports Durand après la migration (exemples représentatifs) :</p>
<pre class="terminal">RT-GRE-01#show ip ospf neighbor

Neighbor ID     Pri   State           Dead Time   Address         Interface
1.1.1.1           1   FULL/BDR        00:00:33    10.255.0.1      GigabitEthernet0/1
1.1.1.1           0   FULL/  -        00:00:37    10.255.0.9      Serial0/0/0

RT-GRE-01#show ip ospf interface GigabitEthernet0/1
GigabitEthernet0/1 is up, line protocol is up
  Internet Address 10.255.0.2/30, Area 0
  Process ID 1, Router ID 2.2.2.2, Network Type BROADCAST, Cost: 1
  Transmit Delay is 1 sec, State DR, Priority 1
  Designated Router (ID) 2.2.2.2, Interface address 10.255.0.2
  Backup Designated router (ID) 1.1.1.1, Interface address 10.255.0.1
  Timer intervals configured, Hello 10, Dead 40, Wait 40, Retransmit 5
  (lignes suivantes omises)

RT-GRE-01#show ip route
(légende des codes omise)
Gateway of last resort is 10.255.0.1 to network 0.0.0.0

O*E2  0.0.0.0/0 [110/1] via 10.255.0.1, 00:12:40, GigabitEthernet0/1
      10.0.0.0/8 is variably subnetted, 11 subnets, 3 masks
O        10.10.10.0/24 [110/2] via 10.255.0.1, 00:12:40, GigabitEthernet0/1
(lignes des VLAN 20, 30, 40 et 99 du siège identiques, omises)
C        10.20.20.0/24 is directly connected, GigabitEthernet0/0
(routes L et routes connectées des liaisons omises)</pre>
<ol>
  <li>Que désigne <code>1.1.1.1</code> ? Pourquoi apparaît-il deux fois ?</li>
  <li>Quel est le rôle de RT-GRE-01 et celui de RT-SIE-01 sur la liaison Ethernet ? Pourquoi n'y a-t-il aucun rôle sur la liaison série ?</li>
  <li>Le lendemain, RT-GRE-01 redémarre seul. Quel rôle chacun aura-t-il sur G0/1 une fois l'adjacence rétablie ? Et si l'on avait réglé <code>ip ospf priority 0</code> sur G0/1 de RT-GRE-01 avant le premier démarrage ?</li>
  <li>Décomposez <code>[110/2]</code> et <code>[110/1]</code>. Pourquoi la route par défaut a-t-elle un coût plus faible que les VLAN du siège, pourtant plus proches ?</li>
  <li>Que représente la valeur <code>Dead Time</code> ? Entre quelles valeurs oscille-t-elle en fonctionnement normal ?</li>
  <li>Pourquoi le réseau de transit 10.255.0.4/30 n'apparaît-il pas dans la table de RT-GRE-01, et pourquoi n'est-ce pas gênant ?</li>
</ol>`,
      correction: `
<ol>
  <li><code>1.1.1.1</code> est le <strong>RID</strong> de RT-SIE-01, fixé par <code>router-id</code> ; ce n'est pas une adresse joignable. Le même voisin apparaît une fois <strong>par lien</strong> : par la liaison Gigabit (adresse 10.255.0.1) et par la liaison série (10.255.0.9).</li>
  <li>Sur G0/1 (type BROADCAST), RT-GRE-01 est <strong>DR</strong> (<code>State DR</code>) et RT-SIE-01 <strong>BDR</strong> : la colonne <code>State</code> de <code>show ip ospf neighbor</code> indique le rôle <strong>du voisin</strong>. À priorités égales (1), le plus haut RID l'emporte : 2.2.2.2. Sur une liaison série point à point, il n'y a qu'un voisin possible : pas d'élection, d'où <code>FULL/  -</code>.</li>
  <li>Pendant le redémarrage de RT-GRE-01, RT-SIE-01, seul sur le segment, devient DR. L'élection n'étant <strong>pas préemptive</strong>, RT-GRE-01 à son retour ne reprend pas la place malgré son RID plus élevé : <strong>RT-SIE-01 DR, RT-GRE-01 BDR</strong>. Avec <code>ip ospf priority 0</code> sur G0/1 de RT-GRE-01, celui-ci ne peut jamais être DR ni BDR : RT-SIE-01 serait DR, et RT-GRE-01 apparaîtrait chez son voisin en <code>FULL/DROTHER</code>.</li>
  <li><code>[110/2]</code> : distance administrative 110 (OSPF), coût 2 = G0/1 de RT-GRE-01 (1) + sous-interface du VLAN 10 de RT-SIE-01 (1). <code>[110/1]</code> : la route par défaut est injectée par <code>default-information originate</code> comme route <strong>externe de type 2</strong> (<code>E2</code>) : son coût annoncé, 1, ne s'accroît pas en traversant la zone. Il ne se compare donc pas aux coûts internes.</li>
  <li>Le temps restant avant de déclarer le voisin perdu. Il repart à 40 secondes à chaque Hello reçu (toutes les 10 secondes), donc oscille <strong>entre 30 et 40 secondes</strong>. Une valeur qui descend sous 30 signale des Hello perdus.</li>
  <li>G0/2 de RT-SIE-01 n'est couverte par aucune commande <code>network</code> : le réseau n'est pas annoncé, volontairement. RT-GRE-01 n'en a pas besoin : sa route par défaut <code>O*E2</code> mène au siège, qui connaît ce réseau comme connecté.</li>
</ol>`
    },
    {
      titre: "Quatre voisinages qui ne se forment pas",
      niveau: 2,
      enonce: `
<p>Pour chaque cas, identifiez la cause et la correction (exemples représentatifs).</p>
<p><strong>Cas A</strong> : sur RT-SIE-01, le voisin 2.2.2.2 n'apparaît que sur Serial0/0/0, plus sur G0/1. Le ping 10.255.0.2 réussit.</p>
<pre class="terminal">RT-GRE-01#show ip protocols
Routing Protocol is "ospf 1"
  (lignes omises)
  Routing for Networks:
    10.20.20.0 0.0.0.255 area 0
    10.255.0.0 0.0.0.3 area 1
    10.255.0.8 0.0.0.3 area 0</pre>
<p><strong>Cas B</strong> : depuis le remplacement du boîtier de l'opérateur, le voisin reste bloqué :</p>
<pre class="terminal">RT-SIE-01#show ip ospf neighbor

Neighbor ID     Pri   State           Dead Time   Address         Interface
2.2.2.2           1   EXSTART/DR      00:00:36    10.255.0.2      GigabitEthernet0/1
2.2.2.2           0   FULL/  -        00:00:31    10.255.0.10     Serial0/0/0</pre>
<p><strong>Cas C</strong> : à la suite d'un audit, un administrateur ajoute une seule commande sous <code>router ospf 1</code> sur RT-SIE-01. Quarante secondes plus tard au plus, les deux adjacences tombent.</p>
<pre class="terminal">RT-SIE-01#show ip protocols
  (lignes omises)
  Passive Interface(s):
    GigabitEthernet0/0.10
    GigabitEthernet0/0.20
    GigabitEthernet0/0.30
    GigabitEthernet0/0.40
    GigabitEthernet0/0.99
    GigabitEthernet0/1
    GigabitEthernet0/2
    Serial0/0/0</pre>
<p><strong>Cas D</strong> : aucun voisin sur la liaison série. Extraits de <code>show ip ospf interface Serial0/0/0</code> :</p>
<pre class="terminal">RT-SIE-01 : Timer intervals configured, Hello 10, Dead 40, Wait 40, Retransmit 5
RT-GRE-01 : Timer intervals configured, Hello 5, Dead 20, Wait 20, Retransmit 5</pre>`,
      correction: `
<ol>
  <li><strong>Cas A : zone différente.</strong> RT-GRE-01 a activé G0/1 dans la zone 1, RT-SIE-01 dans la zone 0 : les Hello ne concordent pas, aucun voisinage ne se forme, sans autre symptôme. Correction : <code>router ospf 1</code>, <code>no network 10.255.0.0 0.0.0.3 area 1</code>, puis <code>network 10.255.0.0 0.0.0.3 area 0</code>. Le ping réussit car le problème n'est pas de niveau 3.</li>
  <li><strong>Cas B : blocage en ExStart</strong>, signe presque certain d'une <strong>différence de MTU</strong> entre les deux interfaces. Les Hello passent (le voisin est vu), mais l'échange des descriptions de base échoue. Comparer la MTU des deux côtés (<code>show interfaces GigabitEthernet0/1</code>, ligne MTU) et rétablir la même valeur, en retirant le réglage modifié lors de l'intervention ; puis vérifier le passage en <code>FULL</code>.</li>
  <li><strong>Cas C : <code>passive-interface default</code></strong> rend passives toutes les interfaces, y compris G0/1 et S0/0/0 vers RT-GRE-01 : plus aucun Hello n'y est émis et les voisins expirent au bout du délai Dead. Il faut compléter immédiatement par :
<pre><code class="lang-cisco">router ospf 1
 no passive-interface GigabitEthernet0/1
 no passive-interface Serial0/0/0</code></pre>
  G0/2 peut rester passive (elle n'est d'ailleurs couverte par aucune commande <code>network</code>). Bonne pratique : préparer la modification complète, l'appliquer d'un bloc, et prévoir un retour arrière (<code>reload in</code>) quand on travaille à distance par l'un de ces liens.</li>
  <li><strong>Cas D : intervalles Hello et Dead différents</strong> (10/40 contre 5/20). Deux routeurs ne deviennent voisins que si ces intervalles sont identiques. Rechercher dans <code>show running-config interface Serial0/0/0</code> de RT-GRE-01 la ligne qui les a modifiés et la retirer, pour revenir aux valeurs par défaut des deux côtés.</li>
</ol>
<p><strong>Ordre de diagnostic du cours</strong> : couches 1 à 3 (interface <code>up/up</code>, ping du voisin), activation d'OSPF sur l'interface, interface passive, paramètres des Hello (zone, intervalles, masque, authentification), filtrage du protocole 89, MTU en cas de blocage en ExStart ou Exchange, RID en double.</p>`
    },
    {
      titre: "Migrer le routage statique vers OSPF sans piège",
      niveau: 3,
      enonce: `
<p>Avant la migration, les routes statiques sont celles de la fin du chapitre m08-c02 :</p>
<pre><code class="lang-cisco">! RT-SIE-01
ip route 0.0.0.0 0.0.0.0 10.255.0.6
ip route 10.0.0.0 255.0.0.0 Null0
ip route 10.20.0.0 255.255.0.0 GigabitEthernet0/1 10.255.0.2
ip route 10.20.0.0 255.255.0.0 10.255.0.10 200
! RT-GRE-01
ip route 0.0.0.0 0.0.0.0 GigabitEthernet0/1 10.255.0.1
ip route 0.0.0.0 0.0.0.0 10.255.0.9 200</code></pre>
<ol>
  <li>Proposez l'ordre des opérations pour migrer sans coupure.</li>
  <li>Pour chaque route statique, indiquez s'il faut la conserver ou la supprimer, en justifiant.</li>
  <li>Le prestataire a supprimé les routes de RT-SIE-01 mais oublié celles de RT-GRE-01. Lors d'une panne au cœur du réseau de l'opérateur (G0/1 reste active des deux côtés), RT-GRE-01 affiche (exemple représentatif) :
<pre class="terminal">S*    0.0.0.0/0 [1/0] via 10.255.0.1, GigabitEthernet0/1
O        10.10.10.0/24 [110/65] via 10.255.0.9, 00:00:12, Serial0/0/0
(autres VLAN du siège identiques)</pre>
  Expliquez pourquoi les postes de Grenoble atteignent les serveurs du siège mais plus Internet.</li>
  <li>Si l'on avait supprimé la route principale vers 10.20.0.0/16 de RT-SIE-01 mais oublié la route flottante <code>10.20.0.0 255.255.0.0 10.255.0.10 200</code>, que se passerait-il ?</li>
  <li>Écrivez les commandes de nettoyage et la commande de vérification finale.</li>
  <li>FW-SIE-01 est arrêté pour maintenance et G0/2 de RT-SIE-01 tombe. Que devient la route par défaut de RT-GRE-01 ? Et si l'on avait écrit <code>default-information originate always</code> ?</li>
</ol>`,
      correction: `
<ol>
  <li>Configurer OSPF sur les deux routeurs, vérifier que les voisins sont <code>FULL</code> sur les deux liens et que les routes <code>O</code> sont apprises, puis seulement supprimer les routes statiques devenues inutiles. Pendant la transition, les statiques (distance 1) restent prioritaires pour leurs préfixes : le service n'est pas interrompu.</li>
  <li>
    <table>
      <thead><tr><th>Route</th><th>Décision</th><th>Justification</th></tr></thead>
      <tbody>
        <tr><td>RT-SIE-01 0.0.0.0/0 via 10.255.0.6</td><td>Conserver</td><td>Sortie vers Internet, annoncée à l'agence par <code>default-information originate</code></td></tr>
        <tr><td>RT-SIE-01 10.0.0.0/8 vers Null0</td><td>Conserver</td><td>Protection contre la boucle avec le pare-feu ; reste locale, non annoncée</td></tr>
        <tr><td>RT-SIE-01 10.20.0.0/16 via G0/1 10.255.0.2</td><td>Supprimer</td><td>OSPF apporte 10.20.20.0/24 ; la /16 statique couvrirait le reste du bloc sans détection de panne</td></tr>
        <tr><td>RT-SIE-01 10.20.0.0/16 via 10.255.0.10, 200</td><td>Supprimer</td><td>Seule pour son préfixe une fois la principale supprimée, elle s'installerait aussitôt</td></tr>
        <tr><td>RT-GRE-01 0.0.0.0/0 via G0/1 10.255.0.1</td><td>Supprimer</td><td>Distance 1 contre 110 : elle l'emporterait sur la route <code>O*E2</code> et ne basculerait pas lors d'une panne chez l'opérateur</td></tr>
        <tr><td>RT-GRE-01 0.0.0.0/0 via 10.255.0.9, 200</td><td>Supprimer</td><td>Inutile : OSPF gère désormais la liaison de secours</td></tr>
      </tbody>
    </table>
  </li>
  <li>La panne est au-delà de l'interface : OSPF déclare le voisin perdu au bout du délai Dead, et les routes <code>O</code> vers les VLAN du siège, plus précises que la route par défaut, basculent sur la série (coût 64 + 1 = 65). Mais la route par défaut statique, de distance 1, l'emporte sur la route <code>O*E2</code> pour le même préfixe 0.0.0.0/0 ; liée à G0/1, restée active, elle n'est jamais retirée. Tout ce qui n'est pas un réseau du siège, donc Internet, part vers un lien mort. C'est le cas réel du cours.</li>
  <li>Elle deviendrait la seule route vers 10.20.0.0/16 et <strong>s'installerait aussitôt</strong> : la distance ne départage que des préfixes identiques. Le trafic vers 10.20.20.0/24 suivrait encore la route OSPF, plus précise ; mais toute autre adresse de 10.20.0.0/16 (par exemple un futur VLAN de l'agence non encore annoncé) partirait en permanence par la liaison série à bas débit.</li>
  <li>
<pre><code class="lang-cisco">! RT-SIE-01
no ip route 10.20.0.0 255.255.0.0 GigabitEthernet0/1 10.255.0.2
no ip route 10.20.0.0 255.255.0.0 10.255.0.10 200
! RT-GRE-01
no ip route 0.0.0.0 0.0.0.0 GigabitEthernet0/1 10.255.0.1
no ip route 0.0.0.0 0.0.0.0 10.255.0.9 200
! Vérification sur chaque routeur, puis enregistrement
show ip route static
copy running-config startup-config</code></pre>
  Attendu : sur RT-GRE-01, <code>show ip route static</code> ne montre plus aucune route ; la route par défaut apparaît en <code>O*E2 0.0.0.0/0 [110/1]</code>. Sur RT-SIE-01, ne restent que la route par défaut vers 10.255.0.6 et la route vers Null0.</li>
  <li>Si G0/2 tombe, le réseau connecté 10.255.0.4/30 disparaît ; mais la route par défaut statique de RT-SIE-01, écrite avec son seul prochain saut, reste installée, car 10.255.0.6 est encore résolu par la route 10.0.0.0/8 vers Null0 (le piège décrit en m08-c02 pour les routes flottantes) : l'annonce continuerait et le trafic Internet de l'agence finirait dans Null0. Pour que l'annonce suive l'état du lien, écrivez cette route sous la forme complète, <code>ip route 0.0.0.0 0.0.0.0 GigabitEthernet0/2 10.255.0.6</code> : elle quitte alors la table dès que G0/2 tombe. <code>default-information originate</code> ne l'annonce qu'<strong>à condition qu'elle existe</strong> : l'annonce est retirée et RT-GRE-01 perd sa route <code>O*E2</code>. Les postes de l'agence joignent toujours le siège ; vers Internet, ils reçoivent une erreur immédiate. Avec <code>always</code>, l'annonce serait maintenue : le trafic Internet de l'agence serait attiré vers RT-SIE-01, qui ne peut plus l'acheminer.</li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Comment un routeur OSPF découvre-t-il ses voisins ?", choix: ["En recevant leur table de routage complète toutes les 30 secondes", "Par des paquets Hello envoyés en multidiffusion sur 224.0.0.5", "Par une requête ARP sur chaque interface", "Par une configuration manuelle obligatoire de chaque voisin"], bonne: 1, explication: "Les Hello partent toutes les 10 secondes sur Ethernet et point à point, vers 224.0.0.5. L'envoi périodique de la table complète caractérise les protocoles à vecteur de distance comme RIP." },
      { q: "Comment les paquets OSPF sont-ils transportés ?", choix: ["Par le port TCP 89", "Par le port UDP 520", "Par le protocole IP 89", "Par le type ICMP 89, code 0"], bonne: 2, explication: "OSPF n'utilise ni TCP ni UDP : il est transporté directement dans IP avec le numéro de protocole 89. Une ACL qui n'autorise que TCP, UDP et ICMP bloque donc OSPF. UDP 520 correspond à RIP." },
      { q: "Dans quel ordre l'IOS choisit-il le RID d'un routeur OSPF ?", choix: ["router-id, puis loopback la plus haute, puis interface la plus haute", "La plus petite adresse d'interface active, puis la loopback", "L'adresse de l'interface qui reçoit le premier Hello du voisin", "L'adresse MAC de l'interface G0/0, convertie en notation décimale pointée"], bonne: 0, explication: "La commande router-id prime ; à défaut, la plus grande adresse de loopback active ; sinon la plus grande adresse d'interface active. Le cours recommande de le fixer explicitement, car un RID déduit change avec l'adressage." },
      { q: "Un voisin OSPF reste bloqué à l'état EXSTART. Quelle est la cause la plus probable ?", choix: ["Une zone différente", "Un RID identique au vôtre", "Une interface passive", "Une MTU différente"], bonne: 3, explication: "Les Hello passent puisque le voisin est vu, mais l'échange des descriptions de base échoue : c'est presque toujours une différence de MTU entre les deux interfaces. Une zone différente, une interface passive ou des Hello incompatibles empêcheraient le voisin d'apparaître." },
      { q: "Sur un lien Ethernet entre deux routeurs de même priorité, RID 1.1.1.1 et 2.2.2.2, démarrés ensemble, lequel devient DR ?", choix: ["2.2.2.2, le plus grand RID", "1.1.1.1, le plus petit RID", "Aucun : il n'y a pas d'élection entre deux routeurs", "Celui qui a l'adresse IP la plus petite sur le lien"], bonne: 0, explication: "L'élection retient la plus haute priorité puis le plus haut RID. Le lien Ethernet est de type BROADCAST : l'élection a lieu même avec deux routeurs, sauf si l'on déclare l'interface en point à point." },
      { q: "Un routeur de priorité 200 arrive sur un segment où un DR de priorité 1 est déjà élu. Que se passe-t-il ?", choix: ["Il devient DR immédiatement, grâce à sa priorité", "Rien : l'élection du DR n'est pas préemptive", "Il devient DR au prochain Hello émis sur le segment", "Les deux routeurs deviennent DR en même temps"], bonne: 1, explication: "L'élection du DR n'est pas préemptive : le résultat dépend aussi de l'ordre de démarrage. Le nouveau routeur ne deviendra DR que si le DR en place disparaît (le BDR prenant d'abord sa place)." },
      { q: "Avec la bande passante de référence par défaut, quel est le coût OSPF d'une interface série à 1 544 kbit/s ?", choix: ["1", "10", "64", "6476"], bonne: 2, explication: "100 000 kbit/s divisé par 1 544 donne 64,8, arrondi à l'entier inférieur : 64. 6476 correspond à une référence de 10 000 Mbit/s." },
      { q: "Pourquoi relever la bande passante de référence avec auto-cost reference-bandwidth 10000 ?", choix: ["Pour accélérer l'envoi des paquets Hello sur les liens rapides", "Pour augmenter le débit réel des interfaces Gigabit", "Fast Ethernet, Gigabit et 10 Gigabit ont tous le coût 1", "Pour réduire le nombre de LSA échangées dans la zone"], bonne: 2, explication: "La référence par défaut (100 Mbit/s) ne distingue plus les liens à 100 Mbit/s et au-delà. La commande ne change que le calcul des coûts, jamais le débit réel ; elle doit être identique sur tous les routeurs du domaine." },
      { q: "Que fait passive-interface GigabitEthernet0/0.20 sous router ospf 1 ?", choix: ["Le réseau reste annoncé, mais sans Hello ni voisin", "Le réseau du VLAN 20 n'est plus annoncé dans la zone", "L'interface est désactivée jusqu'au prochain redémarrage", "OSPF n'y écoute plus que les Hello des postes"], bonne: 0, explication: "Une interface passive reste annoncée dans OSPF mais n'émet pas de Hello et n'accepte aucun voisin : un poste malveillant ne peut pas se faire passer pour un routeur. Toutes les interfaces tournées vers des utilisateurs et des serveurs doivent l'être." },
      { q: "Un administrateur ajoute passive-interface default sur RT-SIE-01. Que doit-il saisir aussitôt ?", choix: ["clear ip ospf process pour relancer les adjacences", "default-information originate", "router-id 1.1.1.1 pour fixer l'identifiant", "no passive-interface sur les liens entre routeurs"], bonne: 3, explication: "passive-interface default rend aussi passives les liaisons G0/1 et S0/0/0 : les adjacences tombent au bout du délai Dead. Il faut réactiver les liens entre routeurs par no passive-interface ; relancer le processus n'y changerait rien." },
      { q: "Sur RT-GRE-01, que signifie la ligne O*E2 0.0.0.0/0 [110/1] ?", choix: ["Une route par défaut statique de distance 110 et de coût 1", "Une route OSPF interne de coût 1 vers un VLAN du siège", "Une route par défaut OSPF externe de type 2, de coût fixe", "Une route de secours inactive, gardée en réserve"], bonne: 2, explication: "La route par défaut injectée par default-information originate apparaît comme externe de type 2 : son coût annoncé reste fixé à 1 quel que soit le chemin parcouru dans la zone. L'astérisque la désigne comme candidate par défaut." },
      { q: "Sur RT-SIE-01, la route par défaut statique vers FW-SIE-01 disparaît. Que devient l'annonce faite par default-information originate (sans always) ?", choix: ["Elle est retirée tant que la route locale manque", "Elle est maintenue, avec un coût plus élevé", "Elle est remplacée par l'annonce de la route vers Null0", "Elle passe en externe de type 1 (E1)"], bonne: 0, explication: "Sans le mot-clé always, l'annonce suit la présence de la route par défaut locale. always forcerait l'annonce et attirerait le trafic vers un routeur incapable de l'acheminer." },
      { q: "Après la migration vers OSPF, une route statique 0.0.0.0/0 de distance 1 subsiste sur RT-GRE-01. Lors d'une panne chez l'opérateur avec interfaces actives, quel est le symptôme ?", choix: ["L'agence perd à la fois le siège et Internet", "L'agence garde tous ses accès grâce à OSPF", "L'adjacence OSPF reste établie malgré la panne de l'opérateur", "Le siège reste joignable par la série, mais pas Internet"], bonne: 3, explication: "Les routes OSPF vers les VLAN du siège, plus précises, basculent sur la série ; mais pour 0.0.0.0/0, la statique de distance 1 l'emporte sur O*E2 (110) et, liée à une interface active, n'est jamais retirée. D'où la vérification par show ip route static." },
      { q: "La panne d'un lien survient chez l'opérateur, l'interface Ethernet du routeur restant active. Combien de temps OSPF met-il au plus, avec les valeurs par défaut, pour déclarer le voisin perdu ?", choix: ["Immédiatement", "40 secondes", "10 secondes", "30 minutes"], bonne: 1, explication: "Sans Hello pendant le délai Dead (40 secondes par défaut), le voisin est déclaré perdu et les routes recalculées. La perte est immédiate seulement si l'interface elle-même tombe ; 10 secondes est l'intervalle Hello et 30 minutes la période de rafraîchissement des LSA." }
    ]
  },
  tp: {
    titre: "Remplacer le routage statique par OSPF entre le siège et l'agence dans Packet Tracer",
    duree: "2 h 30",
    objectif: "Configurer OSPFv2 en zone unique entre RT-SIE-01 et RT-GRE-01, vérifier voisins, rôles DR/BDR et routes, migrer sans laisser de route statique prioritaire, ajuster la bande passante de référence, puis tester la convergence face à une panne d'interface et à une panne au-delà de l'interface, et diagnostiquer un voisinage cassé.",
    materiel: [
      "Cisco Packet Tracer 8.2 ou plus récent",
      "La maquette du TP m08-c02 enregistrée (RT-SIE-01, RT-GRE-01, FW-SIE-01, OP-LYON, OP-GRE, SRV-LNX01, PC-GRE-003, liaison série de secours), ou la même topologie reconstruite à partir de ce TP"
    ],
    etapes: [
      { titre: "Repartir de la maquette du routage statique", html: `
<p>Ouvrez la maquette du TP m08-c02. Rappel des adresses : siège 10.10.10.0/24 sur G0/0 de RT-SIE-01 (SRV-LNX01 en .30), liaison principale 10.255.0.0/30 (RT-SIE-01 G0/1 en .1, RT-GRE-01 G0/1 en .2, à travers OP-LYON et OP-GRE), secours série 10.255.0.8/30 (.9 au siège, .10 à l'agence), transit 10.255.0.4/30 vers FW-SIE-01 (.5 et .6), agence 10.20.20.0/24 (PC-GRE-003 en .13), « Internet » 198.51.100.1 sur la loopback de FW-SIE-01.</p>
<p>Relevez sur chaque routeur <code>show running-config | include ip route</code> et vérifiez qu'on y trouve les routes de la fin du TP précédent : sur RT-SIE-01, la route par défaut vers 10.255.0.6, la route vers Null0, la route principale vers 10.20.0.0/16 et sa route flottante ; sur RT-GRE-01, la route par défaut principale et sa route flottante. Vérifiez que PC-GRE-003 joint SRV-LNX01 et 198.51.100.1.</p>` },
      { titre: "Configurer OSPF sur les deux routeurs", html: `
<pre><code class="lang-cisco">! RT-SIE-01
router ospf 1
 router-id 1.1.1.1
 network 10.10.0.0 0.0.255.255 area 0
 network 10.255.0.0 0.0.0.3 area 0
 network 10.255.0.8 0.0.0.3 area 0
 passive-interface GigabitEthernet0/0
 default-information originate</code></pre>
<pre><code class="lang-cisco">! RT-GRE-01
router ospf 1
 router-id 2.2.2.2
 network 10.20.20.0 0.0.0.255 area 0
 network 10.255.0.0 0.0.0.3 area 0
 network 10.255.0.8 0.0.0.3 area 0
 passive-interface GigabitEthernet0/0</code></pre>
<p>Dans la maquette, le siège n'a qu'un réseau, porté par G0/0 : c'est donc cette interface qui est passive. G0/2, vers FW-SIE-01, n'est couverte par aucune ligne <code>network</code>. Des messages de changement d'état d'adjacence doivent s'afficher en console quelques secondes plus tard.</p>` },
      { titre: "Vérifier les voisins et les rôles", html: `
<pre><code class="lang-cisco">show ip ospf neighbor
show ip ospf interface GigabitEthernet0/1
show ip protocols</code></pre>
<p>Attendu : le voisin apparaît deux fois sur chaque routeur, une fois par lien, à l'état <code>FULL</code>. Sur G0/1, relevez qui est DR et qui est BDR : le résultat dépend de l'ordre dans lequel les deux routeurs ont activé OSPF, puisque l'élection n'est pas préemptive. Sur Serial0/0/0, aucun rôle : <code>FULL/  -</code>. Dans <code>show ip ospf interface</code>, notez le type de réseau (<code>BROADCAST</code>), le coût, les intervalles Hello et Dead. Dans <code>show ip protocols</code>, retrouvez le RID, les réseaux sélectionnés et l'interface passive.</p>` },
      { titre: "Observer la cohabitation avec les routes statiques", html: `
<p>Avant toute suppression, lisez <code>show ip route</code> sur les deux routeurs et répondez :</p>
<ul>
  <li>Sur RT-SIE-01, la route <code>O 10.20.20.0/24</code> est-elle installée à côté de la route <code>S 10.20.0.0/16</code> ? Laquelle est utilisée pour joindre 10.20.20.13 (<code>show ip route 10.20.20.13</code>) ?</li>
  <li>Sur RT-GRE-01, voyez-vous une route <code>O*E2</code> ? Pourquoi la route par défaut statique, de distance 1, l'en empêche-t-elle, alors que les routes <code>O</code> vers 10.10.10.0/24 sont installées ?</li>
</ul>
<p>Concluez : la correspondance la plus longue fait déjà passer le trafic entre sites par OSPF, mais la route par défaut de l'agence reste statique.</p>` },
      { titre: "Migrer : supprimer les routes statiques superflues", html: `
<pre><code class="lang-cisco">! RT-SIE-01
no ip route 10.20.0.0 255.255.0.0 GigabitEthernet0/1 10.255.0.2
no ip route 10.20.0.0 255.255.0.0 10.255.0.10 200
! RT-GRE-01
no ip route 0.0.0.0 0.0.0.0 GigabitEthernet0/1 10.255.0.1
no ip route 0.0.0.0 0.0.0.0 10.255.0.9 200</code></pre>
<p>Vérifiez : sur RT-GRE-01, <code>show ip route static</code> ne renvoie plus rien (si la variante n'est pas acceptée, utilisez <code>show ip route</code> et cherchez les lignes <code>S</code>) et la table contient <code>O*E2 0.0.0.0/0 [110/1]</code> ; sur RT-SIE-01, ne restent en statique que la route par défaut et la route vers Null0. Depuis PC-GRE-003, <code>ping 10.10.10.30</code> et <code>ping 198.51.100.1</code> réussissent. Enregistrez la configuration des deux routeurs.</p>` },
      { titre: "Ajuster la bande passante de référence", html: `
<p>Relevez le coût de G0/1 et de S0/0/0 (<code>show ip ospf interface</code>) et celui de la route vers 10.10.10.0/24 sur RT-GRE-01 : attendu 1, 64 et <code>[110/2]</code>. Saisissez ensuite sur <strong>les deux</strong> routeurs :</p>
<pre><code class="lang-cisco">router ospf 1
 auto-cost reference-bandwidth 10000</code></pre>
<p>Lisez l'avertissement affiché. Relevez les nouveaux coûts : 10 pour G0/1, 6476 pour S0/0/0, et <code>[110/20]</code> pour la route vers 10.10.10.0/24. Si un coût vous surprend (G0/1 des routeurs, ou G0/0 de RT-SIE-01, qui entre dans le [110/20]), vérifiez la bande passante de l'interface (<code>show interfaces GigabitEthernet0/1</code>, valeur <code>BW</code>) : un lien négocié à 100 Mbit/s donne un coût de 100.</p>` },
      { titre: "Tester la convergence sur perte d'interface", html: `
<p>Sur RT-GRE-01, désactivez G0/1 (<code>shutdown</code>). L'adjacence sur ce lien disparaît aussitôt, puisque l'interface tombe. Relevez sur RT-GRE-01 la route vers 10.10.10.0/24 : elle passe par Serial0/0/0 avec un coût de 6476 + 10 = 6486. Vérifiez que PC-GRE-003 joint toujours SRV-LNX01 et 198.51.100.1. Réactivez G0/1 et constatez le retour sur la liaison principale.</p>` },
      { titre: "Tester une panne au-delà de l'interface", html: `
<p>Sur OP-LYON, désactivez le lien vers OP-GRE (<code>interface GigabitEthernet0/1</code>, <code>shutdown</code>). Les interfaces G0/1 des routeurs restent <code>up/up</code>. Sur RT-SIE-01, lancez plusieurs fois <code>show ip ospf neighbor</code> : le <code>Dead Time</code> du voisin sur G0/1 décroît sans remonter, puis le voisin disparaît (40 secondes au plus). Les routes basculent alors sur la liaison série, et les pings de PC-GRE-003 reprennent, vers le siège comme vers 198.51.100.1. Comparez avec le même test au TP m08-c02, où le routage statique laissait le trafic dans un trou noir. Rétablissez le lien d'OP-LYON.</p>` },
      { titre: "Diagnostiquer un voisinage cassé", html: `
<p>Sur RT-GRE-01, reproduisez le cas réel du cours :</p>
<pre><code class="lang-cisco">router ospf 1
 passive-interface default</code></pre>
<p>Observez sur les deux routeurs la disparition des voisins (au plus 40 secondes) et la perte des routes <code>O</code>. Diagnostiquez avec <code>show ip protocols</code> (section des interfaces passives) et corrigez par <code>no passive-interface GigabitEthernet0/1</code> et <code>no passive-interface Serial0/0/0</code>. G0/0 reste passive, comme il se doit. Vérifiez le retour des voisins à l'état <code>FULL</code> et des routes.</p>
<p>Recommencez avec une autre erreur : sur RT-GRE-01, remplacez la ligne <code>network 10.255.0.8 0.0.0.3 area 0</code> par la même en <code>area 1</code>. Notez les symptômes et les commandes qui révèlent la cause, puis corrigez.</p>` }
    ],
    verification: [
      "show ip ospf neighbor : le voisin apparaît deux fois sur chaque routeur, FULL/DR ou FULL/BDR sur G0/1 et FULL/  - sur Serial0/0/0",
      "La cohabitation avec les routes statiques est expliquée : routes O plus précises utilisées, O*E2 masquée par la route par défaut statique de RT-GRE-01",
      "Après la migration, RT-GRE-01 n'a plus aucune route statique et reçoit O*E2 0.0.0.0/0 [110/1] ; RT-SIE-01 ne garde que la route par défaut et la route vers Null0",
      "Avec auto-cost reference-bandwidth 10000 sur les deux routeurs, les coûts relevés sont 10 (G0/1), 6476 (S0/0/0) et [110/20] vers 10.10.10.0/24",
      "Sur perte d'interface comme sur panne au-delà de l'interface, le trafic bascule sur la liaison série (au plus 40 secondes dans le second cas)",
      "Les pannes passive-interface default et zone différente sont diagnostiquées avec show ip protocols et corrigées"
    ],
    pourAllerPlusLoin: `
<p>Sur le lien G0/1, qui ne relie que deux routeurs, supprimez l'élection inutile du DR : saisissez <code>ip ospf network point-to-point</code> dans l'interface G0/1 des <strong>deux</strong> routeurs, puis observez dans <code>show ip ospf neighbor</code> le passage à <code>FULL/  -</code> et, dans <code>show ip ospf interface GigabitEthernet0/1</code>, le nouveau type de réseau. Que se passe-t-il si vous ne le faites que d'un côté ? Ensuite, ajoutez à l'agence un second réseau : adressez G0/2 de RT-GRE-01 en 10.20.30.254/24, branchez-y un PC pour qu'elle passe up/up, couvrez-la par <code>network 10.20.30.0 0.0.0.255 area 0</code> et rendez-la passive ; vérifiez que 10.20.30.0/24 apparaît au siège sans aucune modification de RT-SIE-01 : c'est le gain d'un protocole dynamique par rapport à la route de résumé statique.</p>`
  }
});

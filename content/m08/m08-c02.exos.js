COURSE.registerExos({
  id: "m08-c02",
  exercices: [
    {
      titre: "Écrire les routes du siège et de l'agence",
      niveau: 1,
      enonce: `
<p>On repart de la topologie du cours, sans liaison de secours : RT-SIE-01 porte les cinq VLAN du siège (10.10.10.0/24 à 10.10.99.0/24), la liaison inter-sites 10.255.0.0/30 (lui en .1, RT-GRE-01 en .2) et le transit 10.255.0.4/30 vers FW-SIE-01 (lui en .5, le pare-feu en .6). RT-GRE-01 porte l'agence 10.20.20.0/24 et la liaison inter-sites.</p>
<ol>
  <li>Pour chaque routeur, listez les réseaux connectés et les réseaux à apprendre.</li>
  <li>Écrivez, en mode de configuration globale, les routes statiques de RT-SIE-01 et de RT-GRE-01, puis la commande qui enregistre la configuration.</li>
  <li>Quelle route le pare-feu doit-il posséder pour que les réponses d'Internet reviennent aux postes du siège et de l'agence ?</li>
  <li>L'agence ouvre l'an prochain un VLAN de téléphonie en 10.20.30.0/24. Quelles routes faudra-t-il modifier au siège et à l'agence ? Justifiez.</li>
  <li>Écrivez la commande qui supprimerait la route vers l'agence sur RT-SIE-01.</li>
</ol>`,
      correction: `
<table>
  <thead><tr><th>Routeur</th><th>Réseaux connectés</th><th>À apprendre</th></tr></thead>
  <tbody>
    <tr><td>RT-SIE-01</td><td>Les cinq VLAN, 10.255.0.0/30, 10.255.0.4/30</td><td>L'agence et Internet</td></tr>
    <tr><td>RT-GRE-01</td><td>10.20.20.0/24, 10.255.0.0/30</td><td>Tout le reste (siège et Internet)</td></tr>
  </tbody>
</table>
<pre><code class="lang-cisco">RT-SIE-01(config)# ip route 10.20.0.0 255.255.0.0 10.255.0.2
RT-SIE-01(config)# ip route 0.0.0.0 0.0.0.0 10.255.0.6
RT-SIE-01(config)# end
RT-SIE-01# copy running-config startup-config

RT-GRE-01(config)# ip route 0.0.0.0 0.0.0.0 10.255.0.1
RT-GRE-01(config)# end
RT-GRE-01# copy running-config startup-config</code></pre>
<ul>
  <li>La route vers l'agence est une <strong>route de résumé</strong> : 10.20.0.0/16 couvre tout le bloc réservé à l'agence par le plan d'adressage, et pas seulement 10.20.20.0/24.</li>
  <li>L'agence est un <strong>réseau terminal</strong> : une seule sortie, donc une seule route par défaut vers le siège, aussi bien pour les serveurs de Lyon que pour Internet.</li>
  <li>Le pare-feu doit connaître le retour vers tous les réseaux internes : la route <strong>10.0.0.0/8 via 10.255.0.5</strong> (vue en m06-c05) couvre à la fois le siège et l'agence. Sans elle, les réponses d'Internet ne reviendraient jamais.</li>
  <li><strong>Nouveau VLAN 10.20.30.0/24</strong> : <strong>aucune route à modifier</strong>. Au siège, 10.20.30.0/24 est déjà couvert par 10.20.0.0/16 ; à l'agence, le nouveau réseau sera connecté à RT-GRE-01 et sa route par défaut couvre déjà le reste du monde. C'est tout l'intérêt de la route de résumé et d'un plan d'adressage hiérarchique.</li>
  <li>Suppression : <code>no ip route 10.20.0.0 255.255.0.0 10.255.0.2</code>, c'est-à-dire exactement la même ligne précédée de <code>no</code>.</li>
</ul>`
    },
    {
      titre: "Corriger cinq commandes ip route",
      niveau: 1,
      enonce: `
<p>Un stagiaire a préparé les lignes suivantes pour RT-SIE-01 et RT-GRE-01. Pour chacune, indiquez si elle est refusée par l'IOS, acceptée mais fausse, ou acceptée mais dangereuse, expliquez pourquoi, puis écrivez la ligne correcte.</p>
<pre><code class="lang-cisco">! sur RT-SIE-01
ip route 10.20.0.0/16 10.255.0.2
ip route 10.20.20.0 255.255.0.0 10.255.0.2
ip route 0.0.0.0 0.0.0.0 GigabitEthernet0/2
ip route 10.20.0.0 255.255.0.0 10.255.0.6
! sur RT-GRE-01, pour la liaison de secours série
ip route 0.0.0.0 0.0.0.0 GigabitEthernet0/1 10.255.0.1
ip route 0.0.0.0 0.0.0.0 10.255.0.9 1</code></pre>`,
      correction: `
<ol>
  <li><code>ip route 10.20.0.0/16 10.255.0.2</code> : <strong>refusée</strong>. La commande <code>ip route</code> n'accepte pas la notation CIDR : le masque s'écrit en décimal pointé. Correct : <code>ip route 10.20.0.0 255.255.0.0 10.255.0.2</code>.</li>
  <li><code>ip route 10.20.20.0 255.255.0.0 10.255.0.2</code> : <strong>refusée</strong>, avec un message du type <code>%Inconsistent address and mask</code> : 10.20.20.0 n'est pas l'adresse de réseau d'un /16. Correct : <code>10.20.0.0 255.255.0.0</code> (ou <code>10.20.20.0 255.255.255.0</code> si l'on ne voulait que le /24, ce qui ferait perdre l'avantage du résumé).</li>
  <li><code>ip route 0.0.0.0 0.0.0.0 GigabitEthernet0/2</code> : <strong>acceptée mais dangereuse</strong>. Sur Ethernet, désigner l'interface seule fait croire au routeur que toutes les adresses d'Internet sont directement connectées : il émet une requête ARP pour chaque destination et dépend du proxy ARP du pare-feu, désactivé en général. Table ARP gonflée, processeur chargé, puis panne. Correct : <code>ip route 0.0.0.0 0.0.0.0 10.255.0.6</code>.</li>
  <li><code>ip route 10.20.0.0 255.255.0.0 10.255.0.6</code> : <strong>acceptée mais fausse</strong>. 10.255.0.6 est le pare-feu, pas RT-GRE-01 : le trafic vers l'agence part vers FW-SIE-01, qui le renvoie vers RT-SIE-01 par sa route 10.0.0.0/8, et ainsi de suite jusqu'à l'expiration du TTL. Correct : prochain saut <code>10.255.0.2</code>.</li>
  <li><code>ip route 0.0.0.0 0.0.0.0 GigabitEthernet0/1 10.255.0.1</code> : <strong>correcte</strong>. C'est la forme complète recommandée pour une route principale doublée d'une route flottante : elle disparaît dès que G0/1 tombe.</li>
  <li><code>ip route 0.0.0.0 0.0.0.0 10.255.0.9 1</code> : <strong>acceptée mais fausse</strong>. Avec la même distance 1 que la route principale, ce n'est plus une route de secours : les deux routes vers le même préfixe, de même distance, sont installées ensemble et le trafic est réparti entre la liaison Gigabit et la liaison série à bas débit. Correct : une distance supérieure, <code>ip route 0.0.0.0 0.0.0.0 10.255.0.9 200</code>.</li>
</ol>
<p><strong>Réflexe</strong> : après toute saisie, relire <code>show running-config | include ip route</code> (ce qui est configuré) puis <code>show ip route static</code> (ce qui est installé).</p>`
    },
    {
      titre: "Une route configurée mais absente de la table",
      niveau: 2,
      enonce: `
<p>Après le remplacement du câble de la liaison inter-sites à Grenoble, plus aucun poste de l'agence ne sort. Sur RT-GRE-01, vous relevez (exemples représentatifs) :</p>
<pre class="terminal">RT-GRE-01#show running-config | include ip route
ip route 0.0.0.0 0.0.0.0 10.255.0.1

RT-GRE-01#show ip route
(légende des codes omise)

Gateway of last resort is not set

      10.0.0.0/8 is variably subnetted, 2 subnets, 2 masks
C        10.20.20.0/24 is directly connected, GigabitEthernet0/0
L        10.20.20.254/32 is directly connected, GigabitEthernet0/0

RT-GRE-01#show ip interface brief
Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     10.20.20.254    YES manual up                    up
GigabitEthernet0/1     10.255.0.2      YES manual administratively down down
GigabitEthernet0/2     unassigned      YES unset  administratively down down</pre>
<ol>
  <li>La route par défaut a-t-elle été effacée ? Expliquez pourquoi elle n'apparaît pas dans la table.</li>
  <li>Quelle est la cause probable, et quelle commande corrige le problème ?</li>
  <li>Une fois la correction faite, quelles lignes doivent réapparaître dans <code>show ip route</code>, sans aucune nouvelle commande <code>ip route</code> ?</li>
  <li>Quel test lancez-vous depuis RT-GRE-01 pour vérifier le chemin réellement suivi par les postes, et pourquoi pas un simple <code>ping</code> ?</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Non</strong>, elle est toujours dans la configuration (<code>show running-config</code>). Mais un routeur n'installe une route statique que si son <strong>prochain saut est joignable</strong>. G0/1 étant inactive, le réseau connecté 10.255.0.0/30 a disparu de la table, 10.255.0.1 n'est plus joignable, et la route par défaut est retirée : <code>Gateway of last resort is not set</code>.</li>
  <li><code>administratively down</code> signifie que l'interface a été désactivée par la commande <code>shutdown</code> (probablement lors de l'intervention sur le câble, ou une configuration de départ jamais complétée). Correction :
<pre><code class="lang-cisco">RT-GRE-01(config)# interface GigabitEthernet0/1
RT-GRE-01(config-if)# no shutdown
RT-GRE-01(config-if)# end
RT-GRE-01# copy running-config startup-config</code></pre></li>
  <li>Réapparaissent automatiquement : <code>C 10.255.0.0/30</code>, <code>L 10.255.0.2/32</code>, puis <code>S* 0.0.0.0/0 [1/0] via 10.255.0.1</code> et l'en-tête <code>Gateway of last resort is 10.255.0.1 to network 0.0.0.0</code>. La ligne de regroupement passe à 4 sous-réseaux et 3 masques. La route statique se réinstalle d'elle-même dès que son prochain saut redevient joignable.</li>
  <li>Un <strong>ping étendu</strong> avec l'adresse LAN comme source : <code>ping</code> sans argument, destination par exemple 10.10.10.30, <code>Extended commands</code> à <code>y</code>, <code>Source address or interface</code> à 10.20.20.254. Un ping simple partirait avec la source 10.255.0.2 : il prouverait que RT-GRE-01 joint le siège, pas que le siège sait répondre au réseau 10.20.20.0/24 des postes.</li>
</ol>
<p><strong>À retenir</strong> : quand <code>show running-config</code> montre une route que <code>show ip route</code> ignore, cherchez du côté du prochain saut (interface inactive, erreur de frappe).</p>`
    },
    {
      titre: "Ping simple réussi, ping étendu en échec",
      niveau: 2,
      enonce: `
<p>RT-SIE-01 a été reconfiguré à partir d'une ancienne sauvegarde. Depuis, les postes de l'agence n'atteignent plus l'application de suivi des tournées sur SRV-LNX01 (10.10.10.30). Sur RT-GRE-01 (exemples représentatifs) :</p>
<pre class="terminal">RT-GRE-01#ping 10.10.10.30
Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.10.30, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/1/2 ms

RT-GRE-01#ping
Protocol [ip]:
Target IP address: 10.10.10.30
Repeat count [5]:
Datagram size [100]:
Timeout in seconds [2]:
Extended commands [n]: y
Source address or interface: 10.20.20.254
(questions suivantes laissées par défaut)
Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.10.10.30, timeout is 2 seconds:
Packet sent with a source address of 10.20.20.254
.....
Success rate is 0 percent (0/5)</pre>
<ol>
  <li>Quelle adresse source le premier ping utilise-t-il ? Que prouve-t-il exactement ?</li>
  <li>Que prouve l'échec du second ? Où se trouve très probablement l'erreur ?</li>
  <li>Sur RT-SIE-01, quelle commande lancez-vous pour le confirmer, et quelle ligne y cherchez-vous ?</li>
  <li>Que signifient les symboles <code>!</code>, <code>.</code> et <code>U</code> dans la sortie d'un ping Cisco ? Le second ping aurait-il pu afficher des <code>U</code> ?</li>
  <li>Une fois la route rétablie, comment confirmez-vous le chemin saut par saut depuis un poste de l'agence ?</li>
</ol>`,
      correction: `
<ol>
  <li>L'adresse de l'interface de sortie, <strong>10.255.0.2</strong>. Il prouve que RT-GRE-01 sait joindre SRV-LNX01 (aller) et que SRV-LNX01 et RT-SIE-01 savent répondre à 10.255.0.2, réseau directement connecté à RT-SIE-01.</li>
  <li>La requête partie de 10.20.20.254 suit le même aller ; c'est donc la <strong>réponse vers 10.20.20.0/24</strong> qui se perd. La route de retour manque, presque certainement sur RT-SIE-01 : l'ancienne sauvegarde ne contenait pas la route vers l'agence. Sans elle, la réponse suit la route par défaut vers FW-SIE-01 et n'arrive jamais. (Autre possibilité, à vérifier ensuite : une passerelle erronée sur SRV-LNX01, mais elle ferait aussi échouer le premier ping.)</li>
  <li><code>show ip route 10.20.20.254</code> (ou <code>show ip route static</code>) : on cherche une ligne <code>S 10.20.0.0/16 [1/0] via 10.255.0.2</code>. Si la commande renvoie la route par défaut ou indique que le réseau n'est pas dans la table, la route manque. On la rétablit par <code>ip route 10.20.0.0 255.255.0.0 10.255.0.2</code>, puis on enregistre.</li>
  <li><code>!</code> : réponse reçue. <code>.</code> : délai dépassé, aucune réponse dans le temps imparti. <code>U</code> : un routeur a renvoyé un message ICMP « destination inaccessible » parce qu'il n'avait pas de route. Ici, aucun <code>U</code> n'est possible : la requête arrive bien et SRV-LNX01 répond ; c'est la réponse qui part vers le pare-feu et se perd, sans qu'aucun message ne revienne à RT-GRE-01.</li>
  <li><code>tracert -d 10.10.10.30</code> depuis un poste de l'agence : attendu 10.20.20.254, puis 10.255.0.1, puis 10.10.10.30. Sur un IOS réel, <code>traceroute 10.10.10.30 source 10.20.20.254</code> depuis RT-GRE-01 donne la même information.</li>
</ol>
<p><strong>Méthode en deux temps</strong> : ping simple réussi et ping étendu en échec = route aller correcte, route de retour vers le réseau source manquante sur l'un des équipements du chemin.</p>`
    },
    {
      titre: "Supprimer une boucle avec une route vers Null0",
      niveau: 2,
      enonce: `
<p>Configuration en place : RT-GRE-01 a une route par défaut vers 10.255.0.1 ; RT-SIE-01 a <code>10.20.0.0/16 via 10.255.0.2</code> et une route par défaut vers 10.255.0.6 ; FW-SIE-01 a une route 10.0.0.0/8 vers 10.255.0.5. Un logiciel d'inventaire de l'agence balaie par erreur la plage 10.30.0.0/16, qui n'existe nulle part chez Transports Durand. Depuis PC-GRE-003, un technicien lance (exemple représentatif, le pare-feu acceptant ici de répondre) :</p>
<pre class="terminal">C:&#92;&gt;tracert -d 10.30.0.1

Détermination de l'itinéraire vers 10.30.0.1 avec un maximum de 30 sauts.

  1    &lt;1 ms    &lt;1 ms    &lt;1 ms  10.20.20.254
  2     1 ms     1 ms     1 ms  10.255.0.1
  3     1 ms     1 ms     1 ms  10.255.0.6
  4     1 ms     1 ms     1 ms  10.255.0.5
  5     1 ms     2 ms     1 ms  10.255.0.6
  6     2 ms     1 ms     2 ms  10.255.0.5
  7     2 ms     2 ms     2 ms  10.255.0.6
  8     2 ms     2 ms     2 ms  10.255.0.5
(les sauts 9 à 30 alternent de la même façon)</pre>
<ol>
  <li>Décrivez ce qui arrive au paquet et expliquez pourquoi les mêmes adresses se répètent.</li>
  <li>Pourquoi ce phénomène peut-il saturer le lien de transit ?</li>
  <li>Écrivez la commande qui supprime la boucle, et indiquez sur quel équipement.</li>
  <li>Après cette commande, que devient un paquet vers 10.30.0.1 ? vers 10.20.20.13 ? vers 10.255.0.6 ? vers 198.51.100.80 ? Justifiez chaque cas.</li>
</ol>`,
      correction: `
<ol>
  <li>RT-GRE-01 envoie le paquet au siège par sa route par défaut. RT-SIE-01 ne trouve 10.30.0.1 ni dans ses réseaux connectés ni dans 10.20.0.0/16 : route par défaut vers FW-SIE-01 (10.255.0.6). Le pare-feu constate que 10.30.0.1 appartient à 10.0.0.0/8 et le renvoie à RT-SIE-01 (10.255.0.5), qui le renvoie au pare-feu, et ainsi de suite : c'est une <strong>boucle de routage</strong> entre deux routes qui se renvoient le trafic. Chaque passage décrémente le TTL ; <code>tracert</code>, qui augmente le TTL d'une unité à chaque série, fait répondre alternativement les deux équipements.</li>
  <li>Chaque paquet traverse le lien de transit des dizaines de fois avant que son TTL n'atteigne 0 (128 au départ d'un poste Windows). Un balayage de milliers d'adresses inexistantes multiplie d'autant la charge du lien et des deux équipements.</li>
  <li>Sur <strong>RT-SIE-01</strong>, le routeur qui porte la route par défaut :
<pre><code class="lang-cisco">RT-SIE-01(config)# ip route 10.0.0.0 255.0.0.0 Null0</code></pre></li>
  <li>
    <ul>
      <li><strong>10.30.0.1</strong> : seule la route 10.0.0.0/8 (plus longue que la route par défaut) correspond ; le paquet est détruit par Null0 dès son premier passage sur RT-SIE-01, qui renvoie un message ICMP « destination inaccessible » à l'émetteur. Le <code>tracert</code> s'arrête au saut 3 : au saut 2, RT-SIE-01 (10.255.0.1) répond encore par un « délai dépassé » (TTL arrivé à 0 chez lui) ; au saut 3, il répond « Impossible de joindre l'hôte de destination » au lieu de transmettre.</li>
      <li><strong>10.20.20.13</strong> : la route 10.20.0.0/16, plus longue que la /8, l'emporte ; le trafic vers l'agence n'est pas affecté.</li>
      <li><strong>10.255.0.6</strong> : la route connectée 10.255.0.4/30 est plus longue ; le pare-feu reste joignable.</li>
      <li><strong>198.51.100.80</strong> : cette adresse n'appartient pas à 10.0.0.0/8 ; seule la route par défaut correspond, Internet fonctionne toujours.</li>
    </ul>
  </li>
</ol>
<p><strong>Principe</strong> : un routeur qui porte la route par défaut et couvre tout un plan d'adressage doit posséder une route de résumé de ce plan vers Null0. La correspondance la plus longue garantit que seules les adresses internes inconnues y tombent.</p>`
    },
    {
      titre: "Une route flottante qui ne bascule pas",
      niveau: 3,
      enonce: `
<p>Un collègue a mis en place la liaison de secours série 10.255.0.8/30 (RT-SIE-01 S0/0/0 en .9, RT-GRE-01 S0/0/0 en .10). Configuration des routes :</p>
<pre><code class="lang-cisco">! RT-SIE-01
ip route 0.0.0.0 0.0.0.0 10.255.0.6
ip route 10.0.0.0 255.0.0.0 Null0
ip route 10.20.0.0 255.255.0.0 10.255.0.2
ip route 10.20.0.0 255.255.0.0 10.255.0.10 200
! RT-GRE-01
ip route 0.0.0.0 0.0.0.0 GigabitEthernet0/1 10.255.0.1
ip route 0.0.0.0 0.0.0.0 10.255.0.9 200</code></pre>
<p>Pour tester, il désactive G0/1 sur RT-GRE-01 (la liaison étant directe, G0/1 de RT-SIE-01 tombe aussi). Constat : RT-GRE-01 affiche bien <code>S* 0.0.0.0/0 [200/0] via 10.255.0.9</code>, mais les postes de l'agence n'atteignent toujours pas le siège. Sur RT-SIE-01 (exemple représentatif) :</p>
<pre class="terminal">RT-SIE-01#show ip route 10.20.20.13
Routing entry for 10.20.0.0/16
  Known via "static", distance 1, metric 0
  Routing Descriptor Blocks:
  * 10.255.0.2
      Route metric is 0, traffic share count is 1

RT-SIE-01#show ip route 10.255.0.2
Routing entry for 10.0.0.0/8
  Known via "static", distance 1, metric 0 (connected)
  Routing Descriptor Blocks:
  * directly connected, via Null0
      Route metric is 0, traffic share count is 1</pre>
<ol>
  <li>Expliquez pourquoi la route flottante de RT-SIE-01 ne s'installe pas, et où partent les réponses destinées à l'agence.</li>
  <li>Pourquoi le même problème ne se produit-il pas sur RT-GRE-01 ?</li>
  <li>Corrigez la configuration de RT-SIE-01.</li>
  <li>Pourquoi choisir la distance 200 plutôt que 2 ?</li>
  <li>Le test corrigé réussit. Trois semaines plus tard, une panne survient au cœur du réseau de l'opérateur : le boîtier de l'opérateur reste allumé et G0/1 reste active des deux côtés. Que se passe-t-il ? Que retenez-vous pour les tests de secours, et quelles solutions le cours propose-t-il ?</li>
</ol>`,
      correction: `
<ol>
  <li>La route principale est écrite avec son <strong>seul prochain saut</strong>. Elle reste installée tant que 10.255.0.2 est joignable par <strong>n'importe quelle</strong> route. G0/1 tombée, le réseau connecté 10.255.0.0/30 disparaît, mais 10.255.0.2 reste couvert par la route de résumé <strong>10.0.0.0/8 vers Null0</strong> (à défaut, il le serait par la route par défaut). Pour le routeur, la route principale de distance 1 reste valide : la route flottante de distance 200 ne s'installe jamais. Les requêtes de l'agence arrivent bien au siège par la liaison série, mais les <strong>réponses</strong> pour 10.20.0.0/16 partent vers 10.255.0.2, résolu par Null0 : elles sont détruites.</li>
  <li>Sur RT-GRE-01, la route principale est écrite sous la <strong>forme complète</strong>, interface et prochain saut : elle est liée à G0/1 et disparaît dès que G0/1 tombe, ce qui laisse la place à la route flottante.</li>
  <li>Réécrire la route principale sous la forme complète, en supprimant d'abord l'ancienne ligne :
<pre><code class="lang-cisco">RT-SIE-01(config)# no ip route 10.20.0.0 255.255.0.0 10.255.0.2
RT-SIE-01(config)# ip route 10.20.0.0 255.255.0.0 GigabitEthernet0/1 10.255.0.2
RT-SIE-01(config)# end
RT-SIE-01# copy running-config startup-config</code></pre>
  Puis refaire le test : <code>show ip route 10.20.20.13</code> doit désigner, pendant la panne, une entrée de distance 200 via 10.255.0.10, et revenir à la distance 1 après <code>no shutdown</code>.</li>
  <li>La distance doit seulement dépasser celle de la route principale. Une valeur élevée comme 200 garantit en plus que la route reste flottante si la route principale vers le même préfixe est un jour apprise par OSPF (distance 110) : avec 2, la route de secours l'emporterait sur OSPF et le trafic passerait en permanence par la liaison à bas débit.</li>
  <li>Les interfaces restant actives, les routes principales ne sont <strong>jamais retirées</strong> : aucune bascule, tout le trafic entre les sites part dans un <strong>trou noir</strong> alors que la liaison de secours fonctionne. Leçons : un test de secours doit simuler la panne <strong>là où elle se produira réellement</strong> (par exemple en coupant la liaison au-delà du boîtier, et pas seulement en désactivant l'interface du routeur) ; une route statique ne détecte que la perte de son interface. Solutions du cours : associer la route principale à une sonde (IP SLA et suivi, propres à Cisco) qui la retire quand le routeur distant ne répond plus, ou confier la détection à un protocole dynamique comme OSPF, dont les voisins se déclarent perdus au bout du délai Dead (m08-c04).</li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Quelle est la distance administrative d'une route statique saisie sans préciser de distance ?", choix: ["0", "1", "110", "200"], bonne: 1, explication: "Une route statique a par défaut une distance de 1. 0 est réservé aux réseaux directement connectés, 110 correspond à OSPF, et 200 est une valeur choisie à la main pour une route flottante." },
      { q: "Quelle configuration suffit pour l'agence de Grenoble, réseau terminal relié au seul siège ?", choix: ["Une route statique vers chaque VLAN du siège et une vers Internet", "ip route 10.10.0.0 255.255.0.0 10.255.0.2", "Aucune route : les réseaux connectés suffisent", "ip route 0.0.0.0 0.0.0.0 10.255.0.1"], bonne: 3, explication: "Un réseau terminal n'a qu'une sortie : une route par défaut vers le siège couvre les serveurs de Lyon comme Internet. 10.255.0.2 est l'adresse de RT-GRE-01 lui-même, et sans route l'agence ne joint que ses réseaux connectés." },
      { q: "Pourquoi éviter ip route 0.0.0.0 0.0.0.0 GigabitEthernet0/2 vers le pare-feu ?", choix: ["Le routeur fait de l'ARP pour chaque destination d'Internet", "La commande est refusée sur une interface Gigabit Ethernet", "La route aurait une distance de 0 et masquerait les routes connectées", "Elle désactive le proxy ARP du pare-feu FW-SIE-01"], bonne: 0, explication: "Sur Ethernet, une interface seule fait croire que toute destination est sur le segment : une requête ARP par destination, dépendance au proxy ARP du voisin, table ARP gonflée. La commande est acceptée, avec la distance 1 habituelle ; sur Ethernet, on désigne le prochain saut ou la forme complète." },
      { q: "show running-config | include ip route montre une route que show ip route n'affiche pas. Quelle est la cause la plus probable ?", choix: ["La configuration n'a pas encore été enregistrée en mémoire", "La route a une distance administrative de 1", "Son prochain saut n'est pas joignable", "La table de routage du routeur est saturée"], bonne: 2, explication: "Une route statique n'est installée que si son prochain saut est joignable, par exemple parce que l'interface vers ce voisin est inactive. L'enregistrement ne joue que sur le redémarrage, et une distance de 1 est justement la valeur par défaut." },
      { q: "Depuis RT-GRE-01, ping 10.10.10.30 réussit mais le ping étendu avec la source 10.20.20.254 échoue. Que manque-t-il ?", choix: ["Une route de retour vers 10.20.20.0/24", "La route par défaut de RT-GRE-01 vers le siège", "Le service ICMP sur le serveur SRV-LNX01", "Une route vers 10.255.0.0/30 sur RT-SIE-01"], bonne: 0, explication: "L'aller est le même dans les deux cas ; seul le retour diffère. Le ping simple part de 10.255.0.2, réseau connecté au siège ; le ping étendu part du réseau des postes, qu'un équipement du chemin ne sait pas joindre. SRV-LNX01 répond, puisque le premier ping réussit." },
      { q: "Dans la sortie d'un ping Cisco, que signifie le symbole U ?", choix: ["Une réponse reçue avec un TTL anormalement bas", "Un délai dépassé sans aucune réponse reçue", "Un paquet perdu par l'interface de sortie du routeur local", "Un routeur a signalé « destination inaccessible »"], bonne: 3, explication: "U signale qu'un routeur du chemin n'avait pas de route et l'a fait savoir par un message ICMP. Le point correspond à un délai dépassé sans aucune réponse, et le point d'exclamation à une réponse reçue." },
      { q: "Qu'est-ce qu'une route flottante ?", choix: ["Une route qui alterne régulièrement entre deux prochains sauts", "Une route statique de secours, de distance plus élevée", "Une route apprise par OSPF depuis un autre site", "Une route de résumé dirigée vers l'interface Null0"], bonne: 1, explication: "Configurée avec une distance supérieure à celle de la route principale (par exemple 200), elle reste dans la configuration sans être installée tant que la route principale existe, puis la remplace quand celle-ci quitte la table." },
      { q: "Pourquoi écrire sous la forme complète (interface et prochain saut) une route principale doublée d'une route flottante ?", choix: ["La forme complète a une distance administrative plus faible", "Une route par prochain saut seul peut rester résolue par Null0", "La forme par prochain saut seul est refusée sur une interface Ethernet", "Seule la forme complète est conservée dans la configuration"], bonne: 1, explication: "Une route récursive reste valide tant que son prochain saut est joignable par une route quelconque : un résumé vers Null0 ou la route par défaut suffit à la maintenir. Liée à son interface, elle disparaît dès que l'interface tombe. Les deux formes ont la même distance et sont acceptées sur Ethernet." },
      { q: "Une panne survient chez l'opérateur, mais l'interface G0/1 de chaque routeur reste active. Que fait la route flottante statique ?", choix: ["Elle s'active aussitôt sur les deux routeurs", "Elle s'active au bout de 40 secondes, quand le voisin est déclaré perdu", "Aucune bascule : la route principale reste et le trafic est perdu", "Elle s'active seulement sur le routeur du siège à Lyon"], bonne: 2, explication: "Une route statique ne détecte que la perte de son interface. Les 40 secondes évoquent le délai Dead d'OSPF, qui détecte justement ce type de panne ; IP SLA est l'autre solution citée par le cours." },
      { q: "À quoi sert la route ip route 10.0.0.0 255.0.0.0 Null0 sur RT-SIE-01 ?", choix: ["À annoncer l'ensemble des réseaux du siège à l'agence", "À remplacer la route par défaut vers le pare-feu FW-SIE-01", "À bloquer tout le trafic de l'agence vers le siège", "À détruire le trafic vers les adresses internes inconnues"], bonne: 3, explication: "Grâce à la correspondance la plus longue, seules les adresses en 10 qui ne correspondent à aucune route plus précise tombent dans Null0, ce qui supprime la boucle avec le pare-feu. Le trafic vers l'agence (/16), les VLAN (/24) et Internet (route par défaut) n'est pas touché." },
      { q: "Sur un serveur Windows, quelle commande ajoute une route vers 198.51.100.0/24 par 10.10.10.250 qui survit au redémarrage ?", choix: ["route add 198.51.100.0 mask 255.255.255.0 10.10.10.250", "route -p add 198.51.100.0 mask 255.255.255.0 10.10.10.250", "route add 198.51.100.0 mask 255.255.255.0 10.10.10.250 metric 5", "Get-NetRoute -DestinationPrefix 198.51.100.0/24"], bonne: 1, explication: "L'option -p rend la route persistante ; sans elle, la route disparaît au redémarrage, cause classique de panne qui revient après une mise à jour. Préciser une métrique ne change rien à la persistance, et Get-NetRoute ne fait qu'afficher." },
      { q: "SRV-LNX01 doit joindre le réseau d'un partenaire par le routeur 10.10.10.250. Que ne faut-il surtout pas faire ?", choix: ["Ajouter sur le serveur une route précise vers le réseau du partenaire", "Ajouter la route sur RT-SIE-01 plutôt que sur le serveur", "Vérifier le choix du noyau avec ip route get", "Déclarer 10.10.10.250 comme seconde passerelle par défaut"], bonne: 3, explication: "Avec deux passerelles par défaut, le système choisit selon la métrique et une partie du trafic partirait chez le partenaire. La règle : une passerelle par défaut unique et des routes précises pour les exceptions." },
      { q: "Sur SRV-LNX01 (Debian 13, réseau géré par ifupdown), comment rendre persistante une route ajoutée par ip route add ?", choix: ["Ajouter une ligne up ip route add … dans /etc/network/interfaces", "Relancer la commande ip route add avec l'option -p", "Recopier la route dans le fichier /etc/hosts du serveur", "Rien : une route ajoutée par ip route add survit déjà au redémarrage"], bonne: 0, explication: "ip route add est immédiate mais perdue au redémarrage ; avec ifupdown, une ligne up dans la déclaration de l'interface la recrée à chaque activation. NetworkManager et systemd-networkd ont leurs propres méthodes, d'où l'importance d'identifier l'outil en place." },
      { q: "Dans Packet Tracer, sur quel routeur saisit-on clock rate 64000 pour la liaison série de secours ?", choix: ["Sur les deux routeurs", "Sur le routeur qui porte la route par défaut", "Sur l'extrémité DCE du câble série", "Sur l'extrémité DTE du câble série"], bonne: 2, explication: "Seule l'extrémité DCE fournit l'horloge ; dans Packet Tracer, c'est le côté où le connecteur DCE du câble est branché, ce qu'indique show controllers Serial0/0/0." }
    ]
  },
  tp: {
    titre: "Routage statique, route vers Null0 et route flottante entre le siège et l'agence dans Packet Tracer",
    duree: "2 h",
    objectif: "Configurer dans Cisco Packet Tracer le routage statique entre le siège et l'agence de Transports Durand et la sortie vers un pare-feu simulé, localiser une route de retour manquante avec le ping étendu, supprimer une boucle par une route vers Null0, puis mettre en place et tester une route flottante, y compris face à une panne située au-delà de l'interface.",
    materiel: [
      "Cisco Packet Tracer 8.2 ou plus récent",
      "Trois routeurs 2911 (RT-SIE-01, RT-GRE-01, FW-SIE-01), dont deux équipés d'un module HWIC-2T",
      "Quatre commutateurs 2960 : un par réseau local et deux qui jouent les boîtiers de l'opérateur (OP-LYON et OP-GRE)",
      "Un serveur (SRV-LNX01) et un PC (PC-GRE-003)",
      "Un câble série DCE et des câbles cuivre droits"
    ],
    etapes: [
      { titre: "Construire la topologie", html: `
<pre class="schema">
 SRV-LNX01 ── SW ── G0/0 RT-SIE-01 G0/1 ── Gi0/2 OP-LYON Gi0/1 ── Gi0/1 OP-GRE Gi0/2 ── G0/1 RT-GRE-01 G0/0 ── SW ── PC-GRE-003
 10.10.10.30        10.10.10.254   10.255.0.1                                          10.255.0.2   10.20.20.254       10.20.20.13
                    S0/0/0 10.255.0.9 (DCE) ════════ liaison série de secours ════════ S0/0/0 10.255.0.10
                    G0/2 10.255.0.5
                      |
                    G0/0 FW-SIE-01 10.255.0.6     Loopback0 198.51.100.1/24 (joue le rôle d'Internet)
</pre>
<p>Simplifications de laboratoire : au siège, un seul réseau (le VLAN 10 des serveurs) est porté directement par G0/0 ; FW-SIE-01 est remplacé par un routeur sans traduction d'adresses. Les deux commutateurs OP-LYON et OP-GRE représentent le réseau de l'opérateur : couper le lien qui les relie simulera une panne « au-delà de l'interface ».</p>
<p>Sur RT-SIE-01 et RT-GRE-01, onglet <em>Physical</em> : éteignez le routeur, glissez un module <strong>HWIC-2T</strong> dans un emplacement libre, rallumez. Reliez les deux S0/0/0 par un câble <em>Serial DCE</em> en cliquant d'abord sur RT-SIE-01, qui sera ainsi l'extrémité DCE. Configurez SRV-LNX01 (passerelle 10.10.10.254) et PC-GRE-003 (passerelle 10.20.20.254) en statique.</p>` },
      { titre: "Adresser les interfaces", html: `
<pre><code class="lang-cisco">hostname RT-SIE-01
interface GigabitEthernet0/0
 ip address 10.10.10.254 255.255.255.0
 no shutdown
interface GigabitEthernet0/1
 description Liaison inter-sites vers RT-GRE-01
 ip address 10.255.0.1 255.255.255.252
 no shutdown
interface GigabitEthernet0/2
 description Transit vers FW-SIE-01
 ip address 10.255.0.5 255.255.255.252
 no shutdown
interface Serial0/0/0
 description Secours vers RT-GRE-01
 ip address 10.255.0.9 255.255.255.252
 clock rate 64000
 no shutdown</code></pre>
<pre><code class="lang-cisco">hostname RT-GRE-01
interface GigabitEthernet0/0
 ip address 10.20.20.254 255.255.255.0
 no shutdown
interface GigabitEthernet0/1
 description Liaison inter-sites vers RT-SIE-01
 ip address 10.255.0.2 255.255.255.252
 no shutdown
interface Serial0/0/0
 description Secours vers RT-SIE-01
 ip address 10.255.0.10 255.255.255.252
 no shutdown</code></pre>
<pre><code class="lang-cisco">hostname FW-SIE-01
interface GigabitEthernet0/0
 ip address 10.255.0.6 255.255.255.252
 no shutdown
interface Loopback0
 ip address 198.51.100.1 255.255.255.0
exit
ip route 10.0.0.0 255.0.0.0 10.255.0.5</code></pre>
<p>Vérifiez avec <code>show ip interface brief</code> que toutes les interfaces utilisées sont <code>up/up</code>, et avec <code>show controllers Serial0/0/0</code> que RT-SIE-01 est bien côté DCE. Depuis chaque routeur, pinguez l'adresse du voisin sur chaque lien.</p>` },
      { titre: "Écrire les routes principales et les vérifier", html: `
<pre><code class="lang-cisco">! RT-SIE-01
ip route 10.20.0.0 255.255.0.0 GigabitEthernet0/1 10.255.0.2
ip route 0.0.0.0 0.0.0.0 10.255.0.6
! RT-GRE-01
ip route 0.0.0.0 0.0.0.0 GigabitEthernet0/1 10.255.0.1</code></pre>
<p>Les routes vers l'autre site sont écrites d'emblée sous la forme complète, en prévision de la route flottante de l'étape 6. Contrôlez <code>show ip route</code> sur les deux routeurs (lignes <code>S</code> et <code>S*</code>, <code>Gateway of last resort</code>) et <code>show running-config | include ip route</code>. Depuis PC-GRE-003 : <code>ping 10.10.10.30</code>, <code>ping 198.51.100.1</code>, puis <code>tracert -d 10.10.10.30</code> (attendu : 10.20.20.254, 10.255.0.1, 10.10.10.30).</p>` },
      { titre: "Localiser une route de retour manquante", html: `
<p>Sur RT-SIE-01, supprimez provisoirement la route vers l'agence :</p>
<pre><code class="lang-cisco">no ip route 10.20.0.0 255.255.0.0 GigabitEthernet0/1 10.255.0.2</code></pre>
<p>Sur RT-GRE-01, lancez un ping simple vers 10.10.10.30, puis un ping étendu : tapez <code>ping</code> seul, destination 10.10.10.30, <code>Extended commands</code> à <code>y</code>, <code>Source address or interface</code> à 10.20.20.254, Entrée pour les autres questions. Le premier réussit, le second échoue : notez la ligne <code>Packet sent with a source address of 10.20.20.254</code> et expliquez le résultat. Si votre version de Packet Tracer ne propose pas la forme interactive, faites le même constat avec un <code>ping 10.10.10.30</code> lancé depuis PC-GRE-003. Rétablissez la route.</p>` },
      { titre: "Provoquer puis supprimer une boucle", html: `
<p>Depuis PC-GRE-003, lancez <code>tracert -d 10.30.0.1</code>, adresse qui n'existe nulle part. Observez l'alternance de 10.255.0.6 et 10.255.0.5 : le paquet fait le ping-pong entre RT-SIE-01 et FW-SIE-01 jusqu'à l'expiration du TTL (le relevé va jusqu'à 30 sauts : patientez, ou interrompez-le avec Ctrl+C si votre version le permet). Ajoutez sur RT-SIE-01 la route de résumé vers Null0 :</p>
<pre><code class="lang-cisco">ip route 10.0.0.0 255.0.0.0 Null0</code></pre>
<p>Relancez le <code>tracert</code> : il doit s'arrêter au troisième saut, où RT-SIE-01 (10.255.0.1, déjà affiché au deuxième saut) signale la destination comme inaccessible. Vérifiez que <code>ping 10.10.10.30</code>, <code>ping 198.51.100.1</code> et <code>ping 10.255.0.6</code> réussissent toujours depuis PC-GRE-003, et justifiez chacun par la correspondance la plus longue.</p>` },
      { titre: "Ajouter les routes flottantes", html: `
<pre><code class="lang-cisco">! RT-SIE-01
ip route 10.20.0.0 255.255.0.0 10.255.0.10 200
! RT-GRE-01
ip route 0.0.0.0 0.0.0.0 10.255.0.9 200</code></pre>
<p>Vérifiez que ces routes figurent dans <code>show running-config | include ip route</code> mais <strong>pas</strong> dans <code>show ip route</code> : elles flottent, car la route principale, de distance 1, est présente pour le même préfixe. Notez la ligne <code>C 10.255.0.8/30</code> apparue avec la liaison série.</p>` },
      { titre: "Tester la bascule sur perte d'interface", html: `
<p>Lancez depuis PC-GRE-003 une série de pings vers 10.10.10.30 (<code>ping -n 20 10.10.10.30</code>, ou plusieurs <code>ping</code> successifs si l'option n'est pas acceptée). Pendant ce temps, désactivez G0/1 sur RT-GRE-01, puis la même interface sur RT-SIE-01 (les deux routeurs sont branchés sur les boîtiers OP-GRE et OP-LYON, et non l'un sur l'autre : désactiver G0/1 d'un seul côté laisserait G0/1 de RT-SIE-01 active, avec sa route de distance 1 vers 10.255.0.2, et les réponses du siège seraient perdues) :</p>
<pre><code class="lang-cisco">configure terminal
interface GigabitEthernet0/1
 shutdown
end
show ip route</code></pre>
<p>Attendu : <code>S* 0.0.0.0/0 [200/0] via 10.255.0.9</code> sur RT-GRE-01, et sur RT-SIE-01 (dont vous avez aussi désactivé G0/1) une route vers 10.20.0.0/16 de distance 200 via 10.255.0.10. Après quelques pertes, les pings reprennent. <code>tracert -d 10.10.10.30</code> passe désormais par 10.255.0.9. Remettez G0/1 en service sur les deux routeurs (<code>no shutdown</code>) et vérifiez le retour aux routes de distance 1.</p>` },
      { titre: "Tester une panne au-delà de l'interface", html: `
<p>Simulez maintenant une panne au cœur du réseau de l'opérateur : sur OP-LYON, désactivez le lien vers OP-GRE.</p>
<pre><code class="lang-cisco">enable
configure terminal
interface GigabitEthernet0/1
 shutdown
end</code></pre>
<p>Contrôlez sur les deux routeurs : <code>show ip interface brief</code> montre G0/1 toujours <code>up/up</code> (chaque routeur reste branché à son boîtier), <code>show ip route</code> montre toujours les routes de distance 1, et les pings de PC-GRE-003 vers 10.10.10.30 échouent indéfiniment, alors que la liaison série fonctionne (<code>ping 10.255.0.9</code> depuis RT-GRE-01 réussit). Concluez sur la limite du routage statique. Rétablissez le lien d'OP-LYON (<code>no shutdown</code>). Le chapitre m08-c04 refait ce test avec OSPF.</p>` }
    ],
    verification: [
      "show ip interface brief : toutes les interfaces utilisées sont up/up et RT-SIE-01 est l'extrémité DCE de la liaison série",
      "PC-GRE-003 joint SRV-LNX01 et 198.51.100.1, et tracert -d montre 10.20.20.254, 10.255.0.1 puis la destination",
      "Sans la route vers l'agence, le ping simple de RT-GRE-01 réussit et le ping étendu avec la source 10.20.20.254 échoue ; l'explication est rédigée",
      "Avant la route vers Null0, tracert -d 10.30.0.1 alterne 10.255.0.6 et 10.255.0.5 ; après, il s'arrête au troisième saut sur « Impossible de joindre l'hôte de destination » renvoyé par 10.255.0.1, et le siège, Internet et le pare-feu restent joignables",
      "Les routes flottantes apparaissent dans la configuration mais pas dans la table tant que G0/1 est active",
      "G0/1 désactivée : les deux routeurs affichent des routes [200/0] et le trafic passe par la liaison série ; tout revient à la distance 1 après no shutdown",
      "Lien entre OP-LYON et OP-GRE coupé : aucune bascule, les routes [1/0] restent installées et le trafic est perdu ; la limite est expliquée"
    ],
    pourAllerPlusLoin: `
<p>Sur RT-SIE-01, remplacez la route principale vers l'agence par sa forme à prochain saut seul (<code>no ip route 10.20.0.0 255.255.0.0 GigabitEthernet0/1 10.255.0.2</code>, puis <code>ip route 10.20.0.0 255.255.0.0 10.255.0.2</code>) et refaites le test de l'étape 7. Selon le cours, la route principale doit rester installée pendant la panne, son prochain saut étant résolu par la route vers Null0 : vérifiez-le avec <code>show ip route 10.255.0.2</code> et notez si Packet Tracer se comporte comme un IOS réel. Restaurez la forme complète. Enfin, sur votre poste Windows, dans une session d'administrateur, ajoutez une route persistante de test vers le réseau de documentation 192.0.2.0/24 par votre passerelle (<code>route -p add 192.0.2.0 mask 255.255.255.0</code> suivi de l'adresse de votre passerelle), repérez-la dans la section « Itinéraires persistants » de <code>route print</code> et dans <code>Get-NetRoute -DestinationPrefix 192.0.2.0/24 -PolicyStore PersistentStore</code>, puis supprimez-la avec <code>route delete 192.0.2.0</code>.</p>`
  }
});

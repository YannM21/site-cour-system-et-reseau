COURSE.registerExos({
  id: "m08-c03",
  exercices: [
    {
      titre: "Choisir une méthode de routage inter-VLAN",
      niveau: 1,
      enonce: `
<p>Pour chacune des situations suivantes, choisissez la méthode de routage inter-VLAN la plus adaptée (une interface par VLAN, routeur sur un bâton, commutateur de niveau 3) et justifiez votre choix par au moins deux critères du cours.</p>
<ol>
  <li>Le siège de Transports Durand : 40 personnes, cinq VLAN, un routeur 2911 déjà en place ; l'essentiel du trafic va vers quelques serveurs et vers Internet.</li>
  <li>Une maquette de formation : deux VLAN, un routeur dont deux ports Gigabit Ethernet sont libres, aucune contrainte de débit.</li>
  <li>Une plateforme logistique d'un client : 400 postes, douze VLAN, de la vidéosurveillance enregistrée sur un serveur d'un autre VLAN, et des sauvegardes nocturnes massives entre VLAN.</li>
  <li>Le siège de Transports Durand dans trois ans, après l'arrivée de la vidéosurveillance et le doublement des sauvegardes entre le VLAN 20 et le VLAN 10.</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Routeur sur un bâton.</strong> C'est le choix du cours : coût le plus faible (un routeur existant, un seul lien trunk), évolutivité suffisante pour quelques dizaines de postes actifs, et un trafic inter-VLAN modéré. Ses limites (débit partagé, point unique de défaillance) ne sont pas atteintes.</li>
  <li><strong>Une interface par VLAN</strong> est acceptable : deux VLAN, deux ports libres, aucun enjeu de débit. C'est le seul contexte où le cours la juge encore pertinente (exercices, très petits sites). Le routeur sur un bâton conviendrait aussi et libérerait un port.</li>
  <li><strong>Commutateur de niveau 3.</strong> Le routage se fait dans la matrice de commutation, à très haut débit et sans aller-retour sur un câble. Un routeur sur un bâton ferait passer deux fois chaque flux de vidéosurveillance et de sauvegarde sur le même trunk et plafonnerait au débit de traitement de son processeur ; un routeur à douze ports dédiés ne passerait pas à l'échelle.</li>
  <li><strong>Commutateur de niveau 3</strong>, présenté par le cours comme l'évolution naturelle du siège : le routeur ne traiterait plus que le trafic qui sort du site (agence, Internet), relié au commutateur par un port routé. Les postes ne verraient aucun changement : leur passerelle reste en .254.</li>
</ol>
<p><strong>Critères à citer</strong> : nombre de liens physiques, débit inter-VLAN, coût, évolutivité, point unique de défaillance.</p>`
    },
    {
      titre: "Remettre en ordre la configuration des sous-interfaces",
      niveau: 1,
      enonce: `
<p>Un technicien a saisi les commandes suivantes sur RT-SIE-01 pour créer la passerelle du VLAN 30 VOIP. Plusieurs sont refusées ou sans effet, et le VLAN 30 ne fonctionne pas.</p>
<pre><code class="lang-cisco">RT-SIE-01(config)# interface GigabitEthernet0/0
RT-SIE-01(config-if)# ip address 10.10.30.254 255.255.255.0
RT-SIE-01(config-if)# shutdown
RT-SIE-01(config-if)# exit
RT-SIE-01(config)# interface GigabitEthernet0/0.30
RT-SIE-01(config-subif)# ip address 10.10.30.254 255.255.255.0
RT-SIE-01(config-subif)# encapsulation dot1Q 30
RT-SIE-01(config-subif)# end</code></pre>
<ol>
  <li>Relevez les erreurs et expliquez l'effet de chacune.</li>
  <li>Écrivez la configuration correcte de l'interface physique et de la sous-interface du VLAN 30, avec une description.</li>
  <li>La sous-interface aurait-elle pu s'appeler <code>GigabitEthernet0/0.300</code> ? Qu'est-ce qui détermine réellement le VLAN ?</li>
  <li>Quelle commande faut-il vérifier côté SW-SIE-01 pour que le VLAN 30 arrive jusqu'au routeur ?</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li><strong>Adresse IP sur l'interface physique</strong> : en routeur sur un bâton, l'interface physique ne porte pas d'adresse ; les passerelles sont sur les sous-interfaces. Placer 10.10.30.254 sur G0/0 créerait de plus un conflit avec la sous-interface (même réseau sur deux interfaces).</li>
      <li><strong><code>shutdown</code> sur l'interface physique</strong> : les sous-interfaces héritent de son état. G0/0 désactivée, ce sont les <strong>cinq</strong> passerelles du siège qui tombent d'un coup, pas seulement celle du VLAN 30.</li>
      <li><strong><code>ip address</code> avant <code>encapsulation dot1Q</code></strong> : l'IOS refuse d'adresser une sous-interface LAN qui n'est encore associée à aucun VLAN. L'adresse n'a donc pas été enregistrée ; la commande d'encapsulation, saisie ensuite, est acceptée, mais la sous-interface reste sans adresse.</li>
    </ul>
  </li>
  <li>
<pre><code class="lang-cisco">RT-SIE-01(config)# interface GigabitEthernet0/0
RT-SIE-01(config-if)# description Trunk vers SW-SIE-01 Gi0/2
RT-SIE-01(config-if)# no ip address
RT-SIE-01(config-if)# no shutdown
RT-SIE-01(config-if)# exit
RT-SIE-01(config)# interface GigabitEthernet0/0.30
RT-SIE-01(config-subif)# description VLAN 30 VOIP
RT-SIE-01(config-subif)# encapsulation dot1Q 30
RT-SIE-01(config-subif)# ip address 10.10.30.254 255.255.255.0
RT-SIE-01(config-subif)# end
RT-SIE-01# copy running-config startup-config</code></pre></li>
  <li>Oui. Le numéro de sous-interface n'est qu'un <strong>identifiant local</strong>. C'est la commande <code>encapsulation dot1Q 30</code>, et elle seule, qui associe la sous-interface au VLAN 30. Faire correspondre les deux numéros reste une convention universelle qui évite les erreurs de lecture.</li>
  <li>Le port Gi0/2 doit être en <code>switchport mode trunk</code> (un routeur ne négocie pas le trunk par DTP) et sa liste <code>switchport trunk allowed vlan</code> doit contenir 30. Vérification : <code>show interfaces trunk</code>.</li>
</ol>`
    },
    {
      titre: "Quatre tickets inter-VLAN au siège",
      niveau: 2,
      enonce: `
<p>Pour chaque ticket, identifiez la cause à partir des relevés (exemples représentatifs) et proposez la correction.</p>
<p><strong>Ticket 1</strong> : depuis la reconfiguration de la veille, aucun appareil du Wi-Fi invités (VLAN 40) ne joint sa passerelle 10.10.40.254. Les autres VLAN fonctionnent ; <code>show interfaces trunk</code> sur SW-SIE-01 montre bien le VLAN 40 autorisé et actif.</p>
<pre class="terminal">RT-SIE-01#show interfaces GigabitEthernet0/0.40
GigabitEthernet0/0.40 is up, line protocol is up
  (ligne Hardware omise)
  Description: VLAN 40 WIFI-INVITES
  Internet address is 10.10.40.254/24
  (lignes intermédiaires omises)
  Encapsulation 802.1Q Virtual LAN, Vlan ID  41.</pre>
<p><strong>Ticket 2</strong> : les téléphones IP récemment déployés restent sur « Obtention de l'adresse IP » ; les postes fonctionnent.</p>
<pre class="terminal">SW-SIE-01#show interfaces trunk
Port        Mode         Encapsulation  Status        Native vlan
Gi0/2       on           802.1q         trunking      1

Port        Vlans allowed on trunk
Gi0/2       10,20,40,99
(sections suivantes omises)</pre>
<p><strong>Ticket 3</strong> : après le remplacement de RT-SIE-01 par un routeur neuf, les postes du VLAN 20 obtiennent une adresse APIPA en 169.254.x.x. Un poste configuré à la main en 10.10.20.150 fonctionne parfaitement. Le service DHCP est hébergé par SRV-DC01 (10.10.10.10).</p>
<pre class="terminal">RT-SIE-01#show running-config interface GigabitEthernet0/0.20
interface GigabitEthernet0/0.20
 description VLAN 20 UTILISATEURS
 encapsulation dot1Q 20
 ip address 10.10.20.254 255.255.255.0
end</pre>
<p><strong>Ticket 4</strong> : le serveur de sauvegarde SRV-SAV01 (10.10.10.50) répond aux autres serveurs du VLAN 10, mais n'est joignable depuis aucun autre VLAN.</p>
<pre class="terminal">adm.dupont@SRV-SAV01:~$ ip route
default via 10.10.10.1 dev ens18 onlink
10.10.10.0/24 dev ens18 proto kernel scope link src 10.10.10.50</pre>`,
      correction: `
<ol>
  <li><strong>Ticket 1 : mauvais numéro de VLAN</strong> dans <code>encapsulation dot1Q</code>. La sous-interface G0/0.40 attend des trames étiquetées 41 : celles du VLAN 40 ne lui sont jamais remises. Le nom « .40 » et la description sont trompeurs ; seule la ligne <code>Vlan ID</code> fait foi. Correction : <code>interface GigabitEthernet0/0.40</code> puis <code>encapsulation dot1Q 40</code> ; vérifier ensuite que l'adresse IP est toujours présente et la ressaisir si nécessaire.</li>
  <li><strong>Ticket 2 : VLAN 30 absent de la liste autorisée du trunk</strong> (liste saisie avant la création du VLAN 30). Les trames des téléphones ne montent jamais jusqu'au routeur, donc ni DHCP ni passerelle. Correction sur SW-SIE-01 : <code>interface GigabitEthernet0/2</code> puis <code>switchport trunk allowed vlan add 30</code>. Sans le mot-clé <code>add</code>, la liste serait <strong>remplacée</strong> par le seul VLAN 30 et les quatre autres VLAN seraient coupés.</li>
  <li><strong>Ticket 3 : relais DHCP absent.</strong> La requête DHCP est une diffusion que le routeur ne transmet pas d'un VLAN à l'autre ; sans <code>ip helper-address</code>, elle n'atteint jamais SRV-DC01. Les postes s'attribuent une adresse APIPA, alors qu'une adresse fixe fonctionne puisque le routage est correct. Correction : <code>interface GigabitEthernet0/0.20</code> puis <code>ip helper-address 10.10.10.10</code>, à reproduire sur chaque sous-interface d'un VLAN client (le relais est détaillé en m09-c05).</li>
  <li><strong>Ticket 4 : passerelle erronée sur le serveur.</strong> SRV-SAV01 utilise 10.10.10.1, qui n'est pas la passerelle du VLAN 10 (10.10.10.254). Il reçoit les requêtes des autres VLAN, mais renvoie ses réponses vers une adresse inexistante. Les serveurs du VLAN 10, eux, sont joints directement, sans passerelle. Correction dans la configuration réseau du serveur (fichier de l'outil en place, voir m03-c01) : passerelle 10.10.10.254. Le routeur n'est pas en cause.</li>
</ol>
<p><strong>Méthode</strong> : le poste joint-il sa passerelle ? Si non, couche 2 (trunk, numéro de VLAN, état des interfaces). Si oui, joint-il la passerelle de l'autre VLAN ? Si oui mais pas la machine, regarder la configuration de la machine elle-même.</p>`
    },
    {
      titre: "Suivre une copie de fichier et estimer la charge du trunk",
      niveau: 2,
      enonce: `
<p>PC-SIE-012 (10.10.20.112, VLAN 20) copie un fichier depuis SRV-FIC01 (10.10.10.20, VLAN 10). Le siège utilise le routeur sur un bâton : SW-SIE-01 relié à RT-SIE-01 par le trunk Gi0/2 – G0/0 à 1 Gbit/s en duplex intégral.</p>
<ol>
  <li>Décrivez le trajet d'une trame de <strong>SRV-FIC01 vers PC-SIE-012</strong> (le sens des données de la copie) : pour chaque tronçon, indiquez l'adresse MAC de destination et la présence éventuelle d'une étiquette 802.1Q, avec son numéro.</li>
  <li>Combien de fois cette trame traverse-t-elle le trunk ? Dans quels sens ?</li>
  <li>La nuit, deux sauvegardes tournent en même temps : SRV-FIC01 vers SRV-SAV01 (10.10.10.50, VLAN 10), et 30 postes du VLAN 20 vers SRV-SAV01. Laquelle charge le routeur et le trunk ? Pourquoi ?</li>
  <li>Si les sauvegardes des postes totalisent 400 Mbit/s, quel débit circule sur le trunk dans chaque sens ? Quelles limites du routeur sur un bâton le cours évoque-t-il au-delà du simple débit du lien ?</li>
  <li>Toutes les sous-interfaces affichent la même adresse MAC. Est-ce un problème ?</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li>SRV-FIC01 vers SW-SIE-01 : destination 10.10.20.112 hors de 10.10.10.0/24, donc trame vers la <strong>MAC de sa passerelle</strong> 10.10.10.254 (interface G0/0 du routeur), sans étiquette : le serveur est sur un port d'accès du VLAN 10.</li>
      <li>SW-SIE-01 vers RT-SIE-01, sur le trunk : même trame, avec une <strong>étiquette VLAN 10</strong> ajoutée par le commutateur ; elle est remise à la sous-interface G0/0.10.</li>
      <li>Routage : 10.10.20.112 appartient au réseau connecté de G0/0.20. RT-SIE-01 résout par ARP la MAC de PC-SIE-012.</li>
      <li>RT-SIE-01 vers SW-SIE-01, sur le trunk : nouvelle trame, MAC destination <strong>PC-SIE-012</strong>, MAC source celle du routeur, <strong>étiquette VLAN 20</strong>.</li>
      <li>SW-SIE-01 vers PC-SIE-012 : le commutateur retire l'étiquette et émet sur le port d'accès du poste.</li>
    </ul>
  </li>
  <li><strong>Deux fois</strong> : une fois en montant vers le routeur (de SW-SIE-01 vers RT-SIE-01, étiquette 10), une fois en redescendant (de RT-SIE-01 vers SW-SIE-01, étiquette 20).</li>
  <li>La sauvegarde de SRV-FIC01 reste <strong>dans le VLAN 10</strong> : le serveur joint SRV-SAV01 directement, la trame est commutée par SW-SIE-01 sans jamais atteindre le routeur. Seule la sauvegarde des <strong>postes du VLAN 20</strong> est inter-VLAN : elle traverse le routeur et deux fois le trunk.</li>
  <li>Les 400 Mbit/s montent vers le routeur (étiquette 20) et redescendent vers le VLAN 10 (étiquette 10) : <strong>400 Mbit/s dans chaque sens</strong> du trunk, qui fonctionne en duplex intégral. Les deux sens ne se gênent pas directement, mais il ne reste qu'environ 600 Mbit/s par sens pour tout le reste du trafic inter-VLAN et pour le trafic qui sort du siège. Surtout, un routeur de la gamme 2911 achemine les paquets par son processeur et plafonne, selon les services activés (listes d'accès, traduction d'adresses), bien en dessous d'un gigabit par seconde de trafic réel : c'est souvent lui qui sature avant le lien. Le routeur et le trunk sont en outre un point unique de défaillance.</li>
  <li><strong>Non.</strong> Chaque sous-interface se trouve dans un domaine de diffusion différent (un VLAN distinct) : une même MAC n'y apparaît qu'une fois par VLAN, sans conflit. C'est le fonctionnement normal du routeur sur un bâton.</li>
</ol>`
    },
    {
      titre: "Déboguer la migration vers un commutateur de niveau 3",
      niveau: 3,
      enonce: `
<p>Un vendredi soir, un prestataire remplace SW-SIE-01 par un commutateur de niveau 3 (modèle 3650 dans la maquette). Les VLAN 10, 20, 40 et 99 ont été recréés, mais pas le VLAN 30. Il saisit :</p>
<pre><code class="lang-cisco">interface Vlan10
 ip address 10.10.10.254 255.255.255.0
 no shutdown
interface Vlan20
 ip address 10.10.20.254 255.255.255.0
 no shutdown
interface Vlan30
 ip address 10.10.30.254 255.255.255.0
 no shutdown
interface Vlan40
 ip address 10.10.40.254 255.255.255.0
 no shutdown
interface Vlan99
 ip address 10.10.99.254 255.255.255.0
 no shutdown
interface GigabitEthernet1/0/24
 description Lien route vers RT-SIE-01 G0/0
 ip address 10.255.0.13 255.255.255.252
exit
ip default-gateway 10.255.0.14</code></pre>
<p>Sur RT-SIE-01, il remplace les sous-interfaces par l'adresse 10.255.0.14/30 sur G0/0 et ne touche à rien d'autre. Lundi matin, relevés (exemples représentatifs) :</p>
<pre class="terminal">SW-SIE-01#show ip interface brief | include Vlan
Vlan10                 10.10.10.254    YES manual up                    up
Vlan20                 10.10.20.254    YES manual up                    up
Vlan30                 10.10.30.254    YES manual up                    down
Vlan40                 10.10.40.254    YES manual up                    up
Vlan99                 10.10.99.254    YES manual up                    up

SW-SIE-01#show ip route
Default gateway is 10.255.0.14

Host               Gateway           Last Use    Total Uses  Interface
ICMP redirect cache is empty</pre>
<p>Symptômes : chaque poste joint sa passerelle, mais rien ne passe entre les VLAN ; les téléphones ne fonctionnent pas ; personne ne sort du siège.</p>
<ol>
  <li>Relevez toutes les erreurs de configuration, du commutateur comme du routeur (il y en a cinq), et l'effet de chacune.</li>
  <li>Expliquez pourquoi les postes joignent leur passerelle alors que rien n'est routé.</li>
  <li>Écrivez les commandes de correction sur SW-SIE-01 et sur RT-SIE-01.</li>
  <li>Quel test de bout en bout ajoutez-vous à la procédure de bascule, et pourquoi un ping des passerelles ne suffit-il pas ?</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li><strong><code>ip routing</code> absent</strong> sur le commutateur : le routage IPv4 est désactivé par défaut. <code>show ip route</code> le trahit : au lieu d'une table, il n'affiche qu'une passerelle d'hôte (<code>Default gateway is …</code>). Rien n'est routé entre les SVI.</li>
      <li><strong>VLAN 30 inexistant</strong> : la SVI Vlan30 reste <code>up/down</code> (mécanisme <em>autostate</em> : il faut que le VLAN existe et qu'au moins un port de ce VLAN soit actif). Sa route connectée n'apparaît pas ; les téléphones n'ont ni passerelle ni VLAN.</li>
      <li><strong><code>no switchport</code> oublié</strong> sur Gi1/0/24 : un port de commutateur reste un port de niveau 2, et l'IOS refuse d'y placer une adresse IP. Le lien vers le routeur n'a donc pas d'adresse.</li>
      <li><strong><code>ip default-gateway</code> au lieu d'une route par défaut</strong> : une fois <code>ip routing</code> activé, cette commande est ignorée ; il faut <code>ip route 0.0.0.0 0.0.0.0 10.255.0.14</code>.</li>
      <li><strong>Route de retour absente sur RT-SIE-01</strong> : le routeur ne connaît plus les réseaux du siège, qui ne lui sont plus connectés ; il lui faut <code>ip route 10.10.0.0 255.255.0.0 10.255.0.13</code>. Sans elle, les réponses d'Internet et de l'agence partent par sa route par défaut vers le pare-feu.</li>
    </ul>
  </li>
  <li>Le commutateur possède bien les adresses .254 de ses SVI <strong>en tant qu'hôte</strong> : il répond aux pings qui lui sont adressés. Sans <code>ip routing</code>, il ne fait simplement passer aucun paquet d'une SVI à une autre.</li>
  <li>
<pre><code class="lang-cisco">! SW-SIE-01
configure terminal
ip routing
vlan 30
 name VOIP
exit
interface GigabitEthernet1/0/24
 no switchport
 ip address 10.255.0.13 255.255.255.252
 no shutdown
exit
no ip default-gateway 10.255.0.14
ip route 0.0.0.0 0.0.0.0 10.255.0.14
end
copy running-config startup-config

! RT-SIE-01
configure terminal
ip route 10.10.0.0 255.255.0.0 10.255.0.13
end
copy running-config startup-config</code></pre>
  Il faut ensuite affecter les ports des téléphones au VLAN 30 (m07-c03) pour que Vlan30 passe <code>up/up</code>, et reporter sur les SVI des VLAN clients les relais DHCP (<code>ip helper-address</code>) qui figuraient sur les sous-interfaces. Vérification : <code>show ip interface brief | include Vlan</code>, puis <code>show ip route</code>, qui doit afficher les routes <code>C</code> des cinq SVI, celle de 10.255.0.12/30 et <code>S* 0.0.0.0/0 [1/0] via 10.255.0.14</code>.</li>
  <li>Un <strong>test entre deux VLAN</strong> (par exemple <code>tracert -d 10.10.10.20</code> depuis un poste du VLAN 20, attendu : 10.10.20.254 puis 10.10.10.20) et un test vers l'extérieur du siège (agence, Internet). Un ping des passerelles prouve seulement que le commutateur possède ses adresses, pas qu'il route ; c'est exactement le piège du cas réel du cours.</li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Pourquoi un poste du VLAN 20 ne peut-il pas joindre un serveur du VLAN 10 à travers un simple commutateur de niveau 2 ?", choix: ["Le commutateur bloque les requêtes ARP entre les ports", "Chaque VLAN est un sous-réseau distinct : il faut un routage", "Les adresses MAC des deux VLAN sont incompatibles entre elles", "Le trunk chiffre les trames de chaque VLAN"], bonne: 1, explication: "Un commutateur de niveau 2 ne fait jamais passer une trame d'un VLAN à un autre : c'est ce qui définit un VLAN. Deux sous-réseaux différents communiquent par leur passerelle, qui route le paquet." },
      { q: "Sur un routeur sur un bâton, quelle commande associe la sous-interface G0/0.20 au VLAN 20 ?", choix: ["switchport access vlan 20", "interface GigabitEthernet0/0.20", "encapsulation dot1Q 20", "vlan 20"], bonne: 2, explication: "Le numéro de sous-interface est un simple identifiant local ; seule encapsulation dot1Q 20 lie la sous-interface au VLAN. switchport access vlan et vlan sont des commandes de commutateur." },
      { q: "Dans quel ordre configure-t-on une sous-interface de routeur sur un bâton ?", choix: ["encapsulation dot1Q, puis ip address", "ip address, puis encapsulation dot1Q", "L'ordre n'a aucune importance", "no shutdown, puis ip address, puis encapsulation"], bonne: 0, explication: "L'IOS refuse d'adresser une sous-interface LAN qui n'est encore associée à aucun VLAN : l'encapsulation vient d'abord. C'est l'interface physique qui reçoit le no shutdown dont héritent les sous-interfaces." },
      { q: "Le matin, les cinq VLAN du siège ont perdu leur passerelle en même temps. Que vérifiez-vous en premier sur RT-SIE-01 ?", choix: ["L'adresse IP de la sous-interface G0/0.20", "Le contenu de la table ARP du routeur", "La route par défaut vers le pare-feu FW-SIE-01", "L'état de l'interface physique G0/0"], bonne: 3, explication: "Les sous-interfaces héritent de l'état de l'interface physique : un shutdown ou un câble débranché sur G0/0 fait tomber les cinq passerelles d'un coup. Une erreur sur une sous-interface ne toucherait qu'un VLAN, et la route par défaut ne concerne pas les passerelles." },
      { q: "Quelle commande, sur SW-SIE-01, ajoute le VLAN 30 au trunk Gi0/2 sans supprimer les autres VLAN autorisés ?", choix: ["switchport trunk allowed vlan 30", "switchport trunk allowed vlan add 30", "switchport access vlan 30", "switchport trunk native vlan 30"], bonne: 1, explication: "Le mot-clé add ajoute le VLAN à la liste existante. Sans lui, la liste serait remplacée par le seul VLAN 30 et tous les autres VLAN seraient coupés. Les deux dernières commandes changent tout autre chose : le VLAN d'un port d'accès et le VLAN natif." },
      { q: "Combien de fois un paquet routé du VLAN 20 vers le VLAN 10 traverse-t-il le trunk d'un routeur sur un bâton ?", choix: ["Aucune", "Une fois", "Deux fois", "Autant de fois qu'il y a de VLAN"], bonne: 2, explication: "Il monte vers le routeur étiqueté VLAN 20, puis redescend sur le même lien étiqueté VLAN 10. C'est la principale limite de débit de la méthode." },
      { q: "Les postes du VLAN 20 obtiennent une adresse en 169.254.x.x, alors qu'une adresse fixe fonctionne. Le serveur DHCP est dans le VLAN 10. Que manque-t-il probablement ?", choix: ["ip helper-address sur la passerelle du VLAN 20", "Le VLAN 20 dans la liste des VLAN autorisés du trunk", "La commande ip routing sur le routeur RT-SIE-01", "Une route par défaut du routeur vers le pare-feu"], bonne: 0, explication: "La requête DHCP est une diffusion que le routeur ne relaie pas sans ip helper-address. Le trunk et le routage fonctionnent, puisque l'adresse fixe fonctionne ; ip routing ne concerne que les commutateurs de niveau 3." },
      { q: "Que désigne une SVI sur un commutateur de niveau 3 ?", choix: ["Un port physique sorti de la commutation par no switchport", "Un trunk 802.1Q établi entre deux commutateurs", "Le VLAN dont les trames circulent sans étiquette", "Une interface virtuelle de VLAN, qui sert de passerelle"], bonne: 3, explication: "La SVI (interface Vlan20, par exemple) porte l'adresse de passerelle du VLAN. Un port sorti de la commutation par no switchport est un port routé ; le VLAN sans étiquette est le VLAN natif." },
      { q: "Sur un commutateur de niveau 3, toutes les SVI sont up/up et répondent au ping, mais rien ne passe d'un VLAN à l'autre. Quelle commande manque probablement ?", choix: ["no shutdown", "ip routing", "switchport mode trunk", "encapsulation dot1Q"], bonne: 1, explication: "Sans ip routing, le commutateur possède ses adresses en tant qu'hôte mais ne route pas ; show ip route n'affiche alors qu'une passerelle d'hôte. encapsulation dot1Q concerne les sous-interfaces d'un routeur." },
      { q: "Une SVI nouvellement créée reste up/down. Quelle cause est la plus probable ?", choix: ["Le VLAN n'existe pas ou n'a aucun port actif", "L'adresse IP de la SVI est en double sur le réseau", "La commande ip routing est activée sur le commutateur", "La SVI n'a pas de description"], bonne: 0, explication: "Par le mécanisme autostate, une SVI n'est active que si son VLAN existe et compte au moins un port actif (port d'accès connecté ou trunk qui le transporte). ip routing n'a pas d'effet sur l'état des SVI." },
      { q: "À quoi sert la commande no switchport sur le port Gi1/0/24 d'un commutateur de niveau 3 ?", choix: ["Le désactiver jusqu'à la prochaine commande no shutdown", "Le passer en trunk statique, sans négociation DTP", "En faire un port routé, avec sa propre adresse IP", "Le retirer de la liste des VLAN autorisés du trunk"], bonne: 2, explication: "no switchport transforme le port en port routé : il se comporte comme une interface de routeur, idéal pour un lien point à point vers RT-SIE-01. Le désactiver serait shutdown." },
      { q: "Après le passage à un commutateur de niveau 3, que faut-il ajouter sur RT-SIE-01, relié par le port routé 10.255.0.13/30 ?", choix: ["Une sous-interface par VLAN", "ip route 10.10.0.0 255.255.0.0 10.255.0.13", "ip default-gateway 10.255.0.13", "Rien : les réseaux du siège restent connectés au routeur"], bonne: 1, explication: "Les VLAN du siège ne sont plus connectés au routeur : il doit apprendre qu'ils se trouvent derrière le commutateur. Les sous-interfaces disparaissent, et ip default-gateway est une commande d'hôte sans effet sur un routeur." },
      { q: "Un seul serveur du VLAN 10 est injoignable depuis les autres VLAN, mais répond à ses voisins du VLAN 10. Où cherchez-vous ?", choix: ["Dans la liste des VLAN du trunk", "Dans l'encapsulation de la sous-interface G0/0.10", "Dans la configuration ip routing", "Dans la passerelle configurée sur le serveur"], bonne: 3, explication: "Si le VLAN 10 fonctionnait mal au niveau du trunk ou de la sous-interface, tous ses serveurs seraient touchés. Un serveur isolé qui répond à ses voisins mais pas aux autres réseaux a presque toujours une passerelle absente ou erronée." }
    ]
  },
  tp: {
    titre: "Configurer le routeur sur un bâton du siège dans Packet Tracer",
    duree: "2 h",
    objectif: "Mettre en place le routage inter-VLAN du siège de Transports Durand par un routeur sur un bâton (trunk 802.1Q et sous-interfaces), le vérifier, observer l'étiquetage des trames sur le trunk, puis provoquer et corriger les pannes inter-VLAN les plus fréquentes.",
    materiel: [
      "Cisco Packet Tracer 8.2 ou plus récent",
      "Un routeur 2911 (RT-SIE-01) et un commutateur 2960 (SW-SIE-01)",
      "Un serveur (SRV-FIC01) et quatre PC : PC-SIE-012 et trois PC de test pour les VLAN 30, 40 et 99",
      "Facultatif, pour « Pour aller plus loin » : un commutateur de niveau 3 3650"
    ],
    etapes: [
      { titre: "Construire la topologie et adresser les hôtes", html: `
<table>
  <thead><tr><th>Équipement</th><th>Port de SW-SIE-01</th><th>VLAN</th><th>Adresse</th><th>Passerelle</th></tr></thead>
  <tbody>
    <tr><td>SRV-FIC01 (serveur)</td><td>Fa0/1</td><td>10</td><td>10.10.10.20/24</td><td>10.10.10.254</td></tr>
    <tr><td>PC-SIE-012</td><td>Fa0/10</td><td>20</td><td>10.10.20.112/24</td><td>10.10.20.254</td></tr>
    <tr><td>PC-TEST-30</td><td>Fa0/15</td><td>30</td><td>10.10.30.10/24</td><td>10.10.30.254</td></tr>
    <tr><td>PC-TEST-40</td><td>Fa0/20</td><td>40</td><td>10.10.40.50/24</td><td>10.10.40.254</td></tr>
    <tr><td>PC-TEST-99</td><td>Fa0/24</td><td>99</td><td>10.10.99.20/24</td><td>10.10.99.254</td></tr>
    <tr><td>RT-SIE-01 G0/0</td><td>Gi0/2 (trunk)</td><td>10, 20, 30, 40, 99</td><td>aucune sur l'interface physique</td><td></td></tr>
  </tbody>
</table>
<p>Tous les hôtes sont en adressage statique (le relais DHCP est hors du périmètre de ce TP). Reliez G0/0 de RT-SIE-01 au port Gi0/2 de SW-SIE-01 par un câble droit.</p>` },
      { titre: "Configurer les VLAN, les ports d'accès et le trunk", html: `
<pre><code class="lang-cisco">enable
configure terminal
hostname SW-SIE-01
vlan 10
 name SERVEURS
vlan 20
 name UTILISATEURS
vlan 30
 name VOIP
vlan 40
 name WIFI-INVITES
vlan 99
 name ADMIN
exit
interface FastEthernet0/1
 switchport mode access
 switchport access vlan 10
interface FastEthernet0/10
 switchport mode access
 switchport access vlan 20
interface FastEthernet0/15
 switchport mode access
 switchport access vlan 30
interface FastEthernet0/20
 switchport mode access
 switchport access vlan 40
interface FastEthernet0/24
 switchport mode access
 switchport access vlan 99
interface GigabitEthernet0/2
 description Trunk vers RT-SIE-01 G0/0
 switchport mode trunk
 switchport trunk allowed vlan 10,20,30,40,99
end</code></pre>
<p>Vérifiez avec <code>show vlan brief</code> l'affectation des ports, puis avec <code>show interfaces trunk</code> le mode et la liste des VLAN autorisés sur Gi0/2 (le trunk n'apparaîtra comme actif qu'une fois l'interface du routeur activée).</p>` },
      { titre: "Configurer les sous-interfaces de RT-SIE-01", html: `
<pre><code class="lang-cisco">enable
configure terminal
hostname RT-SIE-01
interface GigabitEthernet0/0
 description Trunk vers SW-SIE-01 Gi0/2
 no ip address
 no shutdown
interface GigabitEthernet0/0.10
 description VLAN 10 SERVEURS
 encapsulation dot1Q 10
 ip address 10.10.10.254 255.255.255.0
interface GigabitEthernet0/0.20
 description VLAN 20 UTILISATEURS
 encapsulation dot1Q 20
 ip address 10.10.20.254 255.255.255.0
interface GigabitEthernet0/0.30
 description VLAN 30 VOIP
 encapsulation dot1Q 30
 ip address 10.10.30.254 255.255.255.0
interface GigabitEthernet0/0.40
 description VLAN 40 WIFI-INVITES
 encapsulation dot1Q 40
 ip address 10.10.40.254 255.255.255.0
interface GigabitEthernet0/0.99
 description VLAN 99 ADMIN
 encapsulation dot1Q 99
 ip address 10.10.99.254 255.255.255.0
end
copy running-config startup-config</code></pre>
<p>Pour constater la règle d'ordre, essayez d'abord sur une sous-interface de test (<code>interface GigabitEthernet0/0.50</code>) de saisir <code>ip address 10.10.50.254 255.255.255.0</code> avant toute encapsulation : notez la réaction de l'IOS, puis supprimez la sous-interface de test avec <code>no interface GigabitEthernet0/0.50</code>.</p>` },
      { titre: "Vérifier la configuration", html: `
<p>Sur RT-SIE-01 :</p>
<pre><code class="lang-cisco">show ip interface brief
show interfaces GigabitEthernet0/0.20
show ip route</code></pre>
<p>Attendu : G0/0 en <code>unassigned</code> mais <code>up/up</code>, les cinq sous-interfaces <code>up/up</code> avec leur adresse ; dans la sortie de <code>show interfaces</code>, la ligne <code>Encapsulation 802.1Q Virtual LAN, Vlan ID 20</code> ; dans la table, une route <code>C</code> et une route <code>L</code> par sous-interface. Sur SW-SIE-01, <code>show interfaces trunk</code> doit maintenant montrer Gi0/2 en état <code>trunking</code> avec les cinq VLAN.</p>` },
      { titre: "Tester le routage inter-VLAN", html: `
<p>Depuis PC-SIE-012 :</p>
<pre><code class="lang-cmd">ping 10.10.20.254
ping 10.10.10.254
ping 10.10.10.20
tracert -d 10.10.10.20</code></pre>
<p>Attendu pour le <code>tracert</code> : 10.10.20.254 puis 10.10.10.20, soit un seul routeur. Testez de même depuis PC-TEST-40 vers SRV-FIC01 et vers PC-TEST-99 : à ce stade, tout le siège communique, y compris le Wi-Fi des invités avec le VLAN d'administration. Le filtrage de ces flux est l'objet du chapitre m08-c05.</p>` },
      { titre: "Observer l'étiquetage sur le trunk", html: `
<p>Passez en mode <em>Simulation</em>, filtre ICMP seulement. Depuis PC-SIE-012, lancez <code>ping -n 1 10.10.10.20</code> (ou un ping simple, si l'option n'est pas acceptée) et avancez pas à pas. Ouvrez la PDU à chaque passage sur le lien Gi0/2 – G0/0 et relevez, dans la couche 2, la présence d'un en-tête 802.1Q et son numéro de VLAN. Vous devez observer le même paquet IP passer <strong>deux fois</strong> sur le trunk : en montant, étiqueté 20 ; en redescendant, étiqueté 10, avec une MAC de destination différente. Comparez la MAC source de la trame descendante avec celle affichée par <code>show interfaces GigabitEthernet0/0</code> (ligne <code>address is</code>).</p>` },
      { titre: "Panne 1 : un VLAN absent du trunk", html: `
<p>Sur SW-SIE-01, reproduisez l'erreur du cas réel du cours :</p>
<pre><code class="lang-cisco">configure terminal
interface GigabitEthernet0/2
 switchport trunk allowed vlan 10,20,40,99
end</code></pre>
<p>PC-TEST-30 ne joint plus sa passerelle 10.10.30.254, alors que la sous-interface G0/0.30 est toujours <code>up/up</code> sur le routeur. Diagnostiquez avec <code>show interfaces trunk</code>, puis corrigez avec <code>switchport trunk allowed vlan add 30</code>. Mesurez ensuite le danger de l'oubli du mot-clé <code>add</code> : saisissez <code>switchport trunk allowed vlan 30</code> seul, constatez que plus aucun autre VLAN ne joint sa passerelle, puis rétablissez la liste complète <code>10,20,30,40,99</code>.</p>` },
      { titre: "Panne 2 : un mauvais numéro de VLAN, puis l'interface physique", html: `
<p>Sur RT-SIE-01 :</p>
<pre><code class="lang-cisco">configure terminal
interface GigabitEthernet0/0.40
 encapsulation dot1Q 41
end</code></pre>
<p>PC-TEST-40 ne joint plus sa passerelle. Retrouvez la cause avec <code>show interfaces GigabitEthernet0/0.40</code> (ligne <code>Vlan ID</code>), puis corrigez avec <code>encapsulation dot1Q 40</code>. Vérifiez ensuite par <code>show ip interface brief</code> que l'adresse 10.10.40.254 est toujours présente ; si le changement d'encapsulation l'a effacée, ressaisissez-la.</p>
<p>Enfin, désactivez l'interface physique (<code>interface GigabitEthernet0/0</code> puis <code>shutdown</code>) : constatez dans <code>show ip interface brief</code> que les cinq sous-interfaces passent à l'état inactif, et qu'aucun VLAN ne joint plus sa passerelle. Réactivez-la avec <code>no shutdown</code>.</p>` }
    ],
    verification: [
      "show vlan brief : chaque hôte est dans son VLAN ; show interfaces trunk : Gi0/2 en trunking avec les VLAN 10, 20, 30, 40 et 99",
      "show ip interface brief : G0/0 unassigned et up/up, cinq sous-interfaces up/up avec leurs adresses en .254",
      "show interfaces GigabitEthernet0/0.20 affiche Vlan ID 20 ; show ip route contient une route C et une route L par VLAN",
      "tracert -d 10.10.10.20 depuis PC-SIE-012 montre 10.10.20.254 puis 10.10.10.20",
      "En mode Simulation, le même paquet passe deux fois sur le trunk, étiqueté 20 puis 10",
      "Les pannes VLAN absent du trunk, mauvais numéro dans encapsulation dot1Q et interface physique désactivée sont diagnostiquées par la bonne commande et corrigées"
    ],
    pourAllerPlusLoin: `
<p>Remplacez le routage par un commutateur de niveau 3, sur le modèle de la variante du cours. Ajoutez un 3650 (onglet <em>Physical</em> : glissez d'abord un bloc d'alimentation dans son emplacement, sinon il reste éteint), recréez-y les VLAN, une SVI par VLAN avec l'adresse .254, activez <code>ip routing</code>, et passez les hôtes sur ses ports d'accès. Avant de saisir <code>ip routing</code>, testez un ping entre deux VLAN et observez la sortie de <code>show ip route</code> ; après, comparez. Reliez enfin le port Gi1/0/24 (<code>no switchport</code>, 10.255.0.13/30) à G0/0 de RT-SIE-01, que vous réadresserez en 10.255.0.14/30 après avoir supprimé ses sous-interfaces, et ajoutez les deux routes statiques nécessaires, une sur chaque équipement. Quel équipement porte désormais la passerelle des postes, et qu'est-ce qui a changé pour eux ?</p>`
  }
});

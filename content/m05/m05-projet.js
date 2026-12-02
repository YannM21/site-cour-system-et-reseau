COURSE.registerProjet({
  module: "m05",
  titre: "Analyser une capture Wireshark d'une connexion web complète",
  duree: "4 h",
  contexte: `
<p>Transports Durand, PME de transport et de logistique de 50 salariés, héberge son application web de suivi des tournées sur <strong>SRV-LNX01</strong> (10.10.10.30, Debian 13, nginx), dans le VLAN 10 des serveurs. Chaque semaine, le support reçoit des tickets « l'application des tournées ne marche pas ». Les causes réelles sont très variées : poste sans passerelle, nom qui ne se résout plus, service nginx arrêté, câble abîmé. Le responsable informatique vous confie la mission suivante :</p>
<blockquote><p>« Je veux un document de référence qui montre, trame par trame, ce qui se passe quand un poste ouvre l'application des tournées et que tout fonctionne. Chaque technicien du support doit pouvoir poser une capture de panne à côté et voir immédiatement à quelle étape elle s'écarte de la normale. Au passage, expliquez-moi pourquoi l'affichage a parfois un léger temps de retard. »</p></blockquote>

<h3>Le scénario capturé</h3>
<p>Un technicien s'est installé sur le poste <strong>PC-SIE-012</strong> (Windows 11, 10.10.20.117/24, VLAN 20, passerelle 10.10.20.254, serveur DNS <strong>SRV-DC01</strong> 10.10.10.10). Pour que la capture montre toutes les étapes, il a d'abord fermé le navigateur, vidé le cache ARP du poste (<code>arp -d *</code>, vu en m05-c04) et son cache DNS (<code>ipconfig /flushdns</code>, qui efface les noms déjà résolus, voir m09-c01). Il a lancé Wireshark sur l'interface Ethernet, puis l'utilisatrice a ouvert son favori <code>http://srv-lnx01.ad.durand-transports.example/tournees/</code>, a lu la page et n'a plus rien fait pendant plus d'une minute.</p>
<p>Le technicien a ensuite exporté les seules trames de cet accès (<em>Fichier</em> &gt; <em>Exporter Paquets Spécifiques…</em>, <em>File</em> &gt; <em>Export Specified Packets…</em> dans l'interface en anglais) : ce fichier, la <strong>capture A</strong>, est renuméroté à partir de 1 et ses temps partent de 0. Il a ajouté à la liste une colonne qui affiche le TTL de l'en-tête IP. Au même moment, un collègue capturait sur le serveur avec <code>sudo tcpdump -i enp0s3 -n -w /tmp/reference.pcap host 10.10.20.117 and port 80</code> (commande vue en m05-c03) : c'est la <strong>capture B</strong>, ouverte ensuite dans Wireshark.</p>
<p>Comme dans l'exemple du chapitre m05-c03, l'application est encore servie en HTTP, sur le port 80, ce qui permet de lire la requête en clair ; son passage en HTTPS est prévu (TLS est étudié en m13-c04), et l'étape 6 vous demande ce que cela changerait dans la capture.</p>
<pre class="schema">
  PC-SIE-012 (Windows 11)          Passerelle du siège (routage inter-VLAN)         VLAN 10 SERVEURS
  10.10.20.117/24                  interface VLAN 20 : 10.10.20.254                 SRV-DC01   10.10.10.10 (DNS)
  3c:52:82:1a:4f:07                                    00:1a:2b:3c:4d:5e            SRV-LNX01  10.10.10.30 (nginx)
        |                          interface VLAN 10 : 10.10.10.254                 08:00:27:5d:1c:3a
        |                                              00:1a:2b:3c:4d:61                   |
  [commutateur d'étage] ------------------ [passerelle] ------------------- [commutateur des serveurs]
     VLAN 20                                                                    VLAN 10
     capture A (Wireshark sur le poste)                                         capture B (tcpdump sur SRV-LNX01)
</pre>
<div class="callout warn"><strong>Exemple représentatif construit</strong><p>Les captures A et B ne sont pas des captures réelles : elles ont été construites pour ce projet, en cohérence avec les cours du module (adresses, tailles, numéros de séquence, options TCP, TTL). Les horodatages, les numéros de séquence bruts, l'identifiant de transaction DNS et le port éphémère sont plausibles mais inventés, et le libellé exact de certaines mentions peut varier selon la version de Wireshark. L'étape 7 vous fait produire une vraie capture, que vous comparerez à cette référence.</p></div>

<h3>Mémo : les quelques notions utiles au-delà du module</h3>
<ul>
  <li><strong>DNS</strong> (détaillé en m09-c01) : un enregistrement de type <strong>A</strong> associe un nom à une adresse IPv4. La requête et la réponse portent le même <strong>identifiant de transaction</strong> (ici <code>0x5c1e</code>), qui permet au client de reconnaître la réponse à sa question. La réponse indique aussi une durée de conservation en cache (<em>Time to live</em> du DNS, en secondes), sans rapport avec le TTL de l'en-tête IP.</li>
  <li><strong>Connexion HTTP persistante</strong> : en HTTP/1.1, la connexion TCP reste ouverte après la réponse, pour servir d'éventuelles requêtes suivantes sans refaire la poignée de main. Le serveur la ferme après un délai d'inactivité ; sur SRV-LNX01, la configuration de nginx fixe ce délai à 65 secondes (directive <code>keepalive_timeout</code>).</li>
  <li><strong>Mentions de Wireshark</strong> : <code>[TCP Retransmission]</code> signale un segment renvoyé (vu en m05-c05). <code>[TCP PDU reassembled in 14]</code> (libellé de Wireshark 4.x ; les versions plus anciennes affichaient <code>[TCP segment of a reassembled PDU]</code>) signale un segment qui porte une partie d'un message applicatif trop grand pour un seul segment : Wireshark réassemble le message et l'affiche sur la trame indiquée, celle qui en contient la fin.</li>
  <li><strong>Filtres d'affichage supplémentaires</strong> : <code>tcp.flags.syn == 1</code> ne montre que les segments qui portent le drapeau <code>SYN</code>, c'est-à-dire les ouvertures de connexion ; <code>tcp.analysis.retransmission</code> ne montre que les retransmissions détectées par Wireshark.</li>
</ul>

<h3>Capture A : réalisée sur PC-SIE-012</h3>
<table>
  <thead><tr><th>N°</th><th>Temps (s)</th><th>Source</th><th>Destination</th><th>Protocole</th><th>Longueur</th><th>TTL</th><th>Info</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>0.000000</td><td>3c:52:82:1a:4f:07</td><td>ff:ff:ff:ff:ff:ff</td><td>ARP</td><td>42</td><td></td><td>Who has 10.10.20.254? Tell 10.10.20.117</td></tr>
    <tr><td>2</td><td>0.000418</td><td>00:1a:2b:3c:4d:5e</td><td>3c:52:82:1a:4f:07</td><td>ARP</td><td>60</td><td></td><td>10.10.20.254 is at 00:1a:2b:3c:4d:5e</td></tr>
    <tr><td>3</td><td>0.000702</td><td>10.10.20.117</td><td>10.10.10.10</td><td>DNS</td><td>98</td><td>128</td><td>Standard query 0x5c1e A srv-lnx01.ad.durand-transports.example</td></tr>
    <tr><td>4</td><td>0.001655</td><td>10.10.10.10</td><td>10.10.20.117</td><td>DNS</td><td>114</td><td>127</td><td>Standard query response 0x5c1e A srv-lnx01.ad.durand-transports.example A 10.10.10.30</td></tr>
    <tr><td>5</td><td>0.002204</td><td>10.10.20.117</td><td>10.10.10.30</td><td>TCP</td><td>66</td><td>128</td><td>52418 → 80 [SYN] Seq=0 Win=64240 Len=0 MSS=1460 WS=256 SACK_PERM</td></tr>
    <tr><td>6</td><td>0.002611</td><td>10.10.10.30</td><td>10.10.20.117</td><td>TCP</td><td>66</td><td>63</td><td>80 → 52418 [SYN, ACK] Seq=0 Ack=1 Win=64240 Len=0 MSS=1460 SACK_PERM WS=128</td></tr>
    <tr><td>7</td><td>0.002676</td><td>10.10.20.117</td><td>10.10.10.30</td><td>TCP</td><td>54</td><td>128</td><td>52418 → 80 [ACK] Seq=1 Ack=1 Win=262656 Len=0</td></tr>
    <tr><td>8</td><td>0.002905</td><td>10.10.20.117</td><td>10.10.10.30</td><td>HTTP</td><td>474</td><td>128</td><td>GET /tournees/ HTTP/1.1</td></tr>
    <tr><td>9</td><td>0.305921</td><td>10.10.20.117</td><td>10.10.10.30</td><td>TCP</td><td>474</td><td>128</td><td>[TCP Retransmission] 52418 → 80 [PSH, ACK] Seq=1 Ack=1 Win=262656 Len=420</td></tr>
    <tr><td>10</td><td>0.306388</td><td>10.10.10.30</td><td>10.10.20.117</td><td>TCP</td><td>60</td><td>63</td><td>80 → 52418 [ACK] Seq=1 Ack=421 Win=64128 Len=0</td></tr>
    <tr><td>11</td><td>0.307962</td><td>10.10.10.30</td><td>10.10.20.117</td><td>TCP</td><td>1514</td><td>63</td><td>80 → 52418 [ACK] Seq=1 Ack=421 Win=64128 Len=1460 [TCP PDU reassembled in 14]</td></tr>
    <tr><td>12</td><td>0.307964</td><td>10.10.10.30</td><td>10.10.20.117</td><td>TCP</td><td>1514</td><td>63</td><td>80 → 52418 [ACK] Seq=1461 Ack=421 Win=64128 Len=1460 [TCP PDU reassembled in 14]</td></tr>
    <tr><td>13</td><td>0.308031</td><td>10.10.20.117</td><td>10.10.10.30</td><td>TCP</td><td>54</td><td>128</td><td>52418 → 80 [ACK] Seq=421 Ack=2921 Win=262656 Len=0</td></tr>
    <tr><td>14</td><td>0.308097</td><td>10.10.10.30</td><td>10.10.20.117</td><td>HTTP</td><td>1243</td><td>63</td><td>HTTP/1.1 200 OK  (text/html)</td></tr>
    <tr><td>15</td><td>0.308160</td><td>10.10.20.117</td><td>10.10.10.30</td><td>TCP</td><td>54</td><td>128</td><td>52418 → 80 [ACK] Seq=421 Ack=4110 Win=262656 Len=0</td></tr>
    <tr><td>16</td><td>65.308402</td><td>10.10.10.30</td><td>10.10.20.117</td><td>TCP</td><td>60</td><td>63</td><td>80 → 52418 [FIN, ACK] Seq=4110 Ack=421 Win=64128 Len=0</td></tr>
    <tr><td>17</td><td>65.308470</td><td>10.10.20.117</td><td>10.10.10.30</td><td>TCP</td><td>54</td><td>128</td><td>52418 → 80 [ACK] Seq=421 Ack=4111 Win=262656 Len=0</td></tr>
    <tr><td>18</td><td>65.309118</td><td>10.10.20.117</td><td>10.10.10.30</td><td>TCP</td><td>54</td><td>128</td><td>52418 → 80 [FIN, ACK] Seq=421 Ack=4111 Win=262656 Len=0</td></tr>
    <tr><td>19</td><td>65.309502</td><td>10.10.10.30</td><td>10.10.20.117</td><td>TCP</td><td>60</td><td>63</td><td>80 → 52418 [ACK] Seq=4111 Ack=422 Win=64128 Len=0</td></tr>
  </tbody>
</table>

<h3>Détail de quelques trames de la capture A</h3>
<pre class="terminal">Frame 1: 42 bytes on wire (336 bits), 42 bytes captured (336 bits) on interface &#92;Device&#92;NPF_{6B1E0F52-…}, id 0
Ethernet II, Src: 3c:52:82:1a:4f:07, Dst: ff:ff:ff:ff:ff:ff
    Type: ARP (0x0806)
Address Resolution Protocol (request)
    Opcode: request (1)
    Sender MAC address: 3c:52:82:1a:4f:07
    Sender IP address: 10.10.20.117
    Target MAC address: 00:00:00:00:00:00
    Target IP address: 10.10.20.254</pre>
<pre class="terminal">Frame 3: 98 bytes on wire (784 bits), 98 bytes captured (784 bits) on interface &#92;Device&#92;NPF_{6B1E0F52-…}, id 0
Ethernet II, Src: 3c:52:82:1a:4f:07, Dst: 00:1a:2b:3c:4d:5e
    Type: IPv4 (0x0800)
Internet Protocol Version 4, Src: 10.10.20.117, Dst: 10.10.10.10
    Total Length: 84
    Time to Live: 128
    Protocol: UDP (17)
User Datagram Protocol, Src Port: 61847, Dst Port: 53
    Length: 64
Domain Name System (query)
    Transaction ID: 0x5c1e
    Queries
        srv-lnx01.ad.durand-transports.example: type A, class IN</pre>
<pre class="terminal">Frame 4: 114 bytes on wire (912 bits), 114 bytes captured (912 bits) on interface &#92;Device&#92;NPF_{6B1E0F52-…}, id 0
Ethernet II, Src: 00:1a:2b:3c:4d:5e, Dst: 3c:52:82:1a:4f:07
Internet Protocol Version 4, Src: 10.10.10.10, Dst: 10.10.20.117
    Time to Live: 127
User Datagram Protocol, Src Port: 53, Dst Port: 61847
Domain Name System (response)
    Transaction ID: 0x5c1e
    Answers
        srv-lnx01.ad.durand-transports.example: type A, class IN, addr 10.10.10.30
            Time to live: 3600 (1 hour)</pre>
<pre class="terminal">Frame 5: 66 bytes on wire (528 bits), 66 bytes captured (528 bits) on interface &#92;Device&#92;NPF_{6B1E0F52-…}, id 0
Ethernet II, Src: 3c:52:82:1a:4f:07, Dst: 00:1a:2b:3c:4d:5e
Internet Protocol Version 4, Src: 10.10.20.117, Dst: 10.10.10.30
    Total Length: 52
    Flags: 0x2, Don't fragment
    Time to Live: 128
    Protocol: TCP (6)
Transmission Control Protocol, Src Port: 52418, Dst Port: 80, Seq: 0, Len: 0
    Sequence Number: 0    (relative sequence number)
    Sequence Number (raw): 2847193020
    1000 .... = Header Length: 32 bytes (8)
    Flags: 0x002 (SYN)
    Window: 64240
    Options: (12 bytes), Maximum segment size, No-Operation (NOP), Window scale, No-Operation (NOP), No-Operation (NOP), SACK permitted</pre>
<pre class="terminal">Frame 6: 66 bytes on wire (528 bits), 66 bytes captured (528 bits) on interface &#92;Device&#92;NPF_{6B1E0F52-…}, id 0
Ethernet II, Src: 00:1a:2b:3c:4d:5e, Dst: 3c:52:82:1a:4f:07
Internet Protocol Version 4, Src: 10.10.10.30, Dst: 10.10.20.117
    Time to Live: 63
Transmission Control Protocol, Src Port: 80, Dst Port: 52418, Seq: 0, Ack: 1, Len: 0
    Sequence Number: 0    (relative sequence number)
    Sequence Number (raw): 1937284561
    Acknowledgment Number: 1    (relative ack number)
    Acknowledgment number (raw): 2847193021
    Flags: 0x012 (SYN, ACK)
    Options: (12 bytes), Maximum segment size, No-Operation (NOP), No-Operation (NOP), SACK permitted, No-Operation (NOP), Window scale</pre>
<pre class="terminal">Frame 8: 474 bytes on wire (3792 bits), 474 bytes captured (3792 bits) on interface &#92;Device&#92;NPF_{6B1E0F52-…}, id 0
Ethernet II, Src: 3c:52:82:1a:4f:07, Dst: 00:1a:2b:3c:4d:5e
Internet Protocol Version 4, Src: 10.10.20.117, Dst: 10.10.10.30
Transmission Control Protocol, Src Port: 52418, Dst Port: 80, Seq: 1, Ack: 1, Len: 420
Hypertext Transfer Protocol
    GET /tournees/ HTTP/1.1&#92;r&#92;n
    Host: srv-lnx01.ad.durand-transports.example&#92;r&#92;n
    [...]</pre>

<h3>Capture B : réalisée au même moment sur SRV-LNX01 (extrait)</h3>
<p>Les temps sont comptés à partir de la trame <code>SYN</code>, définie comme référence de temps (m05-c03). La suite de la capture B, identique en contenu à la fin de la capture A, n'est pas reproduite.</p>
<table>
  <thead><tr><th>N°</th><th>Temps (s)</th><th>Source</th><th>Destination</th><th>Protocole</th><th>Longueur</th><th>TTL</th><th>Info</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>0.000000</td><td>10.10.20.117</td><td>10.10.10.30</td><td>TCP</td><td>66</td><td>127</td><td>52418 → 80 [SYN] Seq=0 Win=64240 Len=0 MSS=1460 WS=256 SACK_PERM</td></tr>
    <tr><td>2</td><td>0.000058</td><td>10.10.10.30</td><td>10.10.20.117</td><td>TCP</td><td>66</td><td>64</td><td>80 → 52418 [SYN, ACK] Seq=0 Ack=1 Win=64240 Len=0 MSS=1460 SACK_PERM WS=128</td></tr>
    <tr><td>3</td><td>0.000472</td><td>10.10.20.117</td><td>10.10.10.30</td><td>TCP</td><td>60</td><td>127</td><td>52418 → 80 [ACK] Seq=1 Ack=1 Win=262656 Len=0</td></tr>
    <tr><td>4</td><td>0.303717</td><td>10.10.20.117</td><td>10.10.10.30</td><td>HTTP</td><td>474</td><td>127</td><td>GET /tournees/ HTTP/1.1</td></tr>
    <tr><td>5</td><td>0.303835</td><td>10.10.10.30</td><td>10.10.20.117</td><td>TCP</td><td>54</td><td>64</td><td>80 → 52418 [ACK] Seq=1 Ack=421 Win=64128 Len=0</td></tr>
  </tbody>
</table>
<pre class="terminal">Frame 4: 474 bytes on wire (3792 bits), 474 bytes captured (3792 bits)
Ethernet II, Src: 00:1a:2b:3c:4d:61, Dst: 08:00:27:5d:1c:3a</pre>`,
  cahierDesCharges: [
    "Analyser les 19 trames de la capture A dans un tableau : numéro, machine émettrice et machine destinataire réelles (noms du référentiel), protocole, couche du modèle TCP/IP et couche du modèle OSI, rôle de la trame en une phrase.",
    "Expliquer chaque adresse MAC rencontrée et l'échange ARP : pourquoi le poste résout l'adresse de sa passerelle, pourquoi la requête est diffusée et la réponse unicast, pourquoi les adresses MAC diffèrent entre les captures A et B alors que les adresses IP restent identiques.",
    "Représenter l'encapsulation des trames 1, 3, 5, 8 et 11 avec la taille de chaque en-tête, et justifier chaque longueur affichée par Wireshark, bourrage et FCS compris.",
    "Vérifier par le calcul tous les numéros de séquence et d'acquittement de la connexion TCP en numéros relatifs, et retrouver les numéros bruts manquants à partir du détail des trames 5 et 6.",
    "Interpréter les ports (port de service, port éphémère, quintuplet), les TTL observés et les options du SYN (MSS, facteur d'échelle de la fenêtre, SACK).",
    "Identifier l'anomalie de la capture A, mesurer son effet sur le temps d'affichage, la localiser à l'aide de la capture B et proposer les vérifications suivantes.",
    "Décrire la fermeture de la connexion : côté qui ferme en premier et pourquoi, états TCP successifs de chaque côté, machine qui conserve l'état TIME-WAIT et commande pour le constater.",
    "Indiquer ce qui resterait lisible et ce qui deviendrait illisible dans la capture si l'application passait en HTTPS.",
    "Réaliser une capture réelle (variante A ou B de l'étape 7), l'analyser avec les filtres arp, dns, tcp.flags.syn == 1 et tcp.port == 443 (ou 80), avec Statistiques > Conversations et Suivre > Flux TCP, puis la comparer à la capture de référence.",
    "Ne capturer que sur une machine et un réseau dont vous avez la charge, et ne laisser aucune donnée personnelle ni aucun cookie de session dans les fichiers remis."
  ],
  livrables: [
    "Le dossier d'analyse de la capture de référence : table de correspondance des adresses, tableau trame par trame et réponses argumentées aux questions des étapes 1 à 6",
    "Le schéma d'encapsulation des trames 1, 3, 5, 8 et 11",
    "Le chronogramme de la connexion TCP avec numéros de séquence, acquittements et états de chaque côté",
    "La note d'analyse de l'anomalie : constat, mesure, localisation, vérifications proposées",
    "Votre capture réelle (fichier .pcapng limité aux trames utiles), trois à cinq captures d'écran commentées et le tableau de comparaison avec la référence",
    "Une fiche réflexe d'une page pour le support : étapes normales d'un accès web, filtre d'affichage pour chacune, piste de diagnostic quand l'une d'elles manque"
  ],
  etapes: [
    { titre: "Situer la capture et préparer le tableau d'analyse", html: `
<p>Avant de lire la moindre trame, identifiez les acteurs. Construisez une <strong>table de correspondance</strong> : pour chaque adresse IP et chaque adresse MAC des captures A et B, la machine ou l'interface qui la porte. Répondez ensuite :</p>
<ul>
  <li>Sur quelle machine la capture A a-t-elle été réalisée ? Donnez trois indices tirés de la capture elle-même (interface de capture, adresses présentes dans toutes les trames, trames de 42 et 54 octets comparées aux trames de 60 octets).</li>
  <li>Quelles machines échangent avec PC-SIE-012 sans que leur adresse MAC n'apparaisse jamais dans la capture A ? Pourquoi ?</li>
  <li>Regroupez les 19 trames en cinq phases et donnez un titre à chacune.</li>
</ul>
<p>Préparez enfin le tableau d'analyse, à remplir au fil des étapes 2 à 6, avec les colonnes : N°, de (machine), vers (machine), protocole, couche TCP/IP, couche OSI, rôle de la trame.</p>
<p><strong>Point de contrôle</strong> : chaque adresse de votre table est attribuée sans ambiguïté, y compris les deux adresses MAC de la passerelle (une par VLAN), et vos cinq phases couvrent les 19 trames sans recouvrement.</p>` },
    { titre: "Couche 2 : ARP et adresses MAC (trames 1 et 2)", html: `
<p>Appuyez-vous sur le chapitre m05-c04 et répondez :</p>
<ol>
  <li>Le poste veut joindre 10.10.10.10, puis 10.10.10.30. Pourquoi cherche-t-il l'adresse MAC de 10.10.20.254 ?</li>
  <li>À qui la trame 1 est-elle remise par le commutateur ? Quel bit de l'adresse de destination le prouve ? Que font les autres postes du VLAN 20 qui la reçoivent ?</li>
  <li>Pourquoi la réponse (trame 2) est-elle envoyée en unicast ? Quelle information la passerelle a-t-elle apprise au passage, et pourquoi n'aura-t-elle pas besoin d'interroger le poste par ARP pour lui renvoyer la réponse DNS ?</li>
  <li>Expliquez à l'octet près les longueurs de 42 et de 60 octets des trames 1 et 2.</li>
  <li>La connexion TCP (trame 5) vise une autre machine que la requête DNS. Pourquoi aucune nouvelle requête ARP n'apparaît-elle avant la trame 5 ?</li>
  <li>Relevez les adresses MAC source et destination des trames 3, 4, 6 et 8 (capture A, détail), puis de la trame 4 de la capture B. Énoncez la règle qui relie ces observations, et dites ce qui, à l'inverse, est resté identique.</li>
  <li>Qu'auriez-vous observé dans la capture A si SRV-LNX01 avait été placé dans le VLAN 20, avec une adresse en 10.10.20.0/24 ? Citez trois différences.</li>
</ol>
<p><strong>Point de contrôle</strong> : aucune de vos réponses n'affirme que le poste connaît ou demande l'adresse MAC de SRV-DC01 ou de SRV-LNX01.</p>` },
    { titre: "Résolution du nom : DNS sur UDP (trames 3 et 4)", html: `
<p>Appuyez-vous sur le mémo du contexte et sur le chapitre m05-c05 :</p>
<ol>
  <li>Quel protocole de transport porte le DNS ici ? Pourquoi convient-il à ce type d'échange ?</li>
  <li>Dans la trame 3, quel port est le port de service et quel port est éphémère ? Comment les ports de la trame 4 se déduisent-ils de ceux de la trame 3 ?</li>
  <li>Deux éléments permettent au poste d'associer la trame 4 à la trame 3. Lesquels ?</li>
  <li>Combien de temps la résolution du nom a-t-elle pris ?</li>
  <li>La trame 3 porte un TTL de 128 et la trame 4 un TTL de 127. Que pouvez-vous en déduire sur les systèmes et sur le chemin ? Pourquoi ne faut-il pas confondre ces valeurs avec la valeur de 3600 du détail de la trame 4 ?</li>
  <li>Décomposez la longueur de 98 octets de la trame 3 en en-têtes successifs, en vous aidant des champs <em>Total Length</em> et <em>Length</em> du détail.</li>
  <li>Si la trame 4 n'arrivait jamais, que verriez-vous dans la suite de la capture et que constaterait l'utilisatrice ?</li>
</ol>
<p><strong>Point de contrôle</strong> : la somme de vos en-têtes de la trame 3 redonne exactement 98 octets.</p>` },
    { titre: "Ouverture de la connexion TCP (trames 5 à 7)", html: `
<p>Appuyez-vous sur les chapitres m05-c03 (MTU et MSS) et m05-c05 (en-tête TCP, poignée de main, états) :</p>
<ol>
  <li>Pour chaque trame de 5 à 7, indiquez les drapeaux, le numéro de séquence et le numéro d'acquittement relatifs. Pourquoi la trame 6 acquitte-t-elle 1, alors que le <code>SYN</code> ne contient aucune donnée ?</li>
  <li>À partir du détail des trames 5 et 6, calculez le numéro d'acquittement brut que porte la trame 7, et le numéro de séquence brut du premier octet de la requête HTTP.</li>
  <li>Écrivez le quintuplet de la connexion. Le port 52418 est-il cohérent avec la plage de ports éphémères de Windows ?</li>
  <li>Expliquez la valeur 1460 annoncée par les deux extrémités, puis le sens de <code>WS=256</code>, <code>WS=128</code> et <code>SACK_PERM</code>. Vérifiez que la fenêtre de 262656 octets de la trame 7 et celle de 64128 octets annoncée plus loin par le serveur sont bien des multiples de leur facteur d'échelle.</li>
  <li>Justifiez la longueur de 66 octets de la trame 5 à l'aide du champ <em>Header Length</em>.</li>
  <li>Que révèle le TTL de 63 de la trame 6 sur le système de SRV-LNX01 et sur le nombre de routeurs traversés ? Comparez avec la capture B.</li>
  <li>Mesurez le temps d'aller-retour entre le poste et le serveur.</li>
  <li>Donnez l'état TCP de chaque côté après l'émission ou la réception de chacune des trames 5, 6 et 7.</li>
</ol>
<p><strong>Point de contrôle</strong> : votre numéro d'acquittement brut de la trame 7 vaut le numéro de séquence brut de la trame 6 plus 1.</p>` },
    { titre: "Requête, transfert et anomalie (trames 8 à 15)", html: `
<p><strong>Encapsulation et tailles.</strong> Dessinez l'encapsulation de la trame 8 et de la trame 11, en indiquant pour chaque en-tête sa taille et la couche qui le lit. Pourquoi 1514 octets est-il la plus grande longueur que vous puissiez voir dans cette capture ? Combien d'octets mesure la réponse HTTP complète, et pourquoi a-t-elle été découpée en trois segments ?</p>
<p><strong>Séquences et acquittements.</strong> Construisez le tableau suivant pour les trames 8 à 15 et vérifiez chaque acquittement par le calcul :</p>
<table>
  <thead><tr><th>Trame</th><th>Sens</th><th>Seq</th><th>Len</th><th>Seq + Len (prochain octet)</th><th>Ack</th><th>Commentaire</th></tr></thead>
  <tbody>
    <tr><td>8</td><td>PC → SRV-LNX01</td><td>1</td><td>420</td><td>à calculer</td><td>1</td><td>Requête GET</td></tr>
    <tr><td>9 à 15</td><td>à remplir</td><td></td><td></td><td></td><td></td><td></td></tr>
  </tbody>
</table>
<p>Pourquoi la trame 13 acquitte-t-elle d'un coup les trames 11 et 12 ? Quel drapeau porte en plus la trame 14, et pourquoi ?</p>
<p><strong>L'anomalie.</strong> Avec le filtre <code>tcp.analysis.retransmission</code>, Wireshark n'afficherait qu'une trame. Répondez :</p>
<ol>
  <li>Quelle trame est retransmise, par quelle machine, et au bout de combien de temps ? Qu'est-ce qui a déclenché cette retransmission ?</li>
  <li>À l'aide de la capture B, dites si la trame 8 a atteint le serveur. Justifiez par les temps : comparez l'écart entre le <code>SYN</code> et la requête dans chacune des deux captures.</li>
  <li>Entre quels points la trame 8 a-t-elle pu se perdre ? Quels relevés proposez-vous pour le préciser (chapitres m05-c04 et m05-c06) ?</li>
  <li>Combien de temps l'utilisatrice a-t-elle attendu sa page entre le début de la capture et la trame 14 ? Combien aurait-elle attendu sans l'anomalie ?</li>
  <li>Une retransmission isolée justifie-t-elle un ticket d'incident ? À partir de quand faut-il s'inquiéter ?</li>
</ol>
<p><strong>Point de contrôle</strong> : votre tableau aboutit à un acquittement final de 4110, cohérent avec une réponse de 4 109 octets.</p>` },
    { titre: "Fermeture et synthèse (trames 16 à 19)", html: `
<ol>
  <li>Quelle machine ferme la connexion en premier ? Après combien de temps d'inactivité, et pourquoi (voir le mémo) ?</li>
  <li>Vérifiez les numéros des trames 16 à 19. Pourquoi l'acquittement de la trame 17 vaut-il 4111, et celui de la trame 19 vaut-il 422 ?</li>
  <li>Donnez la suite des états TCP de chaque côté, de la trame 16 jusqu'à la libération complète de la connexion. Quelle machine passe par l'état TIME-WAIT, pendant combien de temps environ, et avec quelle commande le constateriez-vous ? Attention : le schéma du cours montre le cas où le client ferme en premier, ce n'est pas le cas ici.</li>
  <li>Le cours indique que la fermeture se fait souvent en trois segments. Dans quel cas la capture A en aurait-elle montré trois, et lesquels ?</li>
  <li>Synthèse HTTPS : si l'application était servie en HTTPS sur le port 443, quelles trames de la capture A resteraient identiques, quels champs resteraient lisibles, lesquels deviendraient illisibles, et où apparaîtraient de nouvelles trames ?</li>
</ol>
<p><strong>Point de contrôle</strong> : votre chronogramme complet (trames 5 à 19) place l'état TIME-WAIT du côté de SRV-LNX01.</p>` },
    { titre: "Reproduire en vrai avec Wireshark", html: `
<p>Produisez maintenant votre propre capture. Ne capturez que sur votre propre machine ou sur les machines virtuelles de votre laboratoire (cadre légal rappelé en m05-c03). Choisissez l'une des deux variantes ; la variante A est recommandée car elle montre toutes les phases.</p>
<h4>Variante A : votre poste et un site HTTPS</h4>
<ol>
  <li>Fermez complètement le navigateur. Dans une console PowerShell ouverte en administrateur, videz les caches : <code>arp -d *</code> puis <code>ipconfig /flushdns</code>.</li>
  <li>Lancez Wireshark et double-cliquez sur votre interface active (Ethernet ou Wi-Fi) : la capture démarre.</li>
  <li>Ouvrez le navigateur sur un site HTTPS de votre choix, attendez l'affichage complet, fermez le navigateur, puis attendez une à deux minutes avant d'arrêter la capture. Enregistrez-la sous <code>projet-m05.pcapng</code>.</li>
  <li>Appliquez successivement les filtres d'affichage <code>arp</code>, <code>dns</code>, <code>tcp.flags.syn == 1</code> et <code>tcp.port == 443</code>. Pour chacun, notez ce que vous retrouvez de la capture de référence et ce qui diffère.</li>
  <li>Sur une connexion vers le site, faites un clic droit, <em>Suivre</em> &gt; <em>Flux TCP</em>, et comparez avec ce que montrerait le même outil sur la capture A.</li>
  <li>Ouvrez <em>Statistiques</em> &gt; <em>Conversations</em>, qui récapitule les échanges par paire d'adresses : relevez dans les onglets IPv4, TCP et UDP le nombre de conversations, de paquets et d'octets.</li>
  <li>Si le filtre <code>tcp.port == 443</code> ne montre rien vers le site, essayez <code>udp.port == 443</code> : votre navigateur utilise peut-être QUIC (m05-c05).</li>
</ol>
<h4>Variante B : le laboratoire SRV-LNX01 et PC-SIE-012</h4>
<p>Reprenez les machines virtuelles des TP du module : SRV-LNX01 (10.10.10.30/24, nginx) et PC-SIE-012 (10.10.10.117/24) sur le réseau interne LAB, sans routeur ni serveur DNS. Sur le poste, videz le cache ARP, lancez Wireshark, ouvrez <code>http://10.10.10.30/</code> dans Edge, attendez une à deux minutes puis arrêtez la capture. Ensuite, toujours avec Wireshark actif, provoquez les deux situations du TP de m05-c05 : un port fermé (<code>Test-NetConnection -ComputerName 10.10.10.30 -Port 8080</code> depuis le poste, filtre <code>tcp.port == 8080</code>) et un port filtré par le pare-feu de Windows (<code>nc -zv -w 10 10.10.10.117 9999</code> depuis SRV-LNX01, filtre <code>tcp.port == 9999</code>). Relevez ce qui diffère de la capture A pour l'accès web, puis observez le <code>RST</code> du premier cas et les mentions <code>[TCP Retransmission]</code> du second.</p>
<p><strong>Point de contrôle</strong> : votre tableau de comparaison explique chaque différence avec la référence (adresses, TTL, présence ou absence d'ARP et de DNS, nombre de connexions, chiffrement) par une notion du module.</p>` },
    { titre: "Rédiger le dossier et la fiche réflexe", html: `
<p>Assemblez le dossier d'analyse : table de correspondance, tableau trame par trame, schéma d'encapsulation, chronogramme TCP avec les états, note d'analyse de l'anomalie, synthèse HTTPS, puis la partie « capture réelle » avec vos captures d'écran commentées. Avant de remettre votre fichier <code>.pcapng</code>, ne gardez que les trames utiles (<em>Fichier</em> &gt; <em>Exporter Paquets Spécifiques…</em>, avec le filtre d'affichage actif) et vérifiez, avec <em>Suivre</em> &gt; <em>Flux TCP</em>, qu'il ne contient ni cookie de session ni donnée personnelle.</p>
<p>Rédigez enfin la <strong>fiche réflexe</strong> d'une page destinée au support : les étapes normales d'un accès web dans l'ordre, le filtre d'affichage qui permet de vérifier chacune, et la piste de diagnostic à suivre quand l'une d'elles manque ou échoue.</p>
<p><strong>Point de contrôle final</strong> : un collègue du support qui n'a pas suivi le projet doit pouvoir, avec votre seule fiche, dire à quelle étape une capture de panne s'écarte de la référence et quelle couche examiner ensuite.</p>` }
  ],
  corrige: `
<h3>1. Lecture d'ensemble</h3>
<table>
  <thead><tr><th>Adresse</th><th>Machine ou interface</th><th>Où elle apparaît</th></tr></thead>
  <tbody>
    <tr><td>10.10.20.117 · 3c:52:82:1a:4f:07</td><td>PC-SIE-012</td><td>Captures A et B (adresse MAC dans A seulement)</td></tr>
    <tr><td>10.10.20.254 · 00:1a:2b:3c:4d:5e</td><td>Passerelle, interface du VLAN 20</td><td>Capture A (adresse IP seulement dans les messages ARP)</td></tr>
    <tr><td>00:1a:2b:3c:4d:61</td><td>Passerelle, interface du VLAN 10 (10.10.10.254)</td><td>Capture B</td></tr>
    <tr><td>10.10.10.10</td><td>SRV-DC01, serveur DNS</td><td>Capture A, jamais par son adresse MAC</td></tr>
    <tr><td>10.10.10.30 · 08:00:27:5d:1c:3a</td><td>SRV-LNX01, nginx</td><td>Captures A et B (adresse MAC dans B seulement)</td></tr>
    <tr><td>ff:ff:ff:ff:ff:ff</td><td>Diffusion : toutes les machines du VLAN 20</td><td>Trame 1</td></tr>
  </tbody>
</table>
<p><strong>Point de capture.</strong> La capture A a été faite sur PC-SIE-012 : l'interface <code>&#92;Device&#92;NPF_{…}</code> est celle du pilote Npcap de Windows ; l'adresse MAC du poste figure dans toutes les trames, en source ou en destination ; surtout, les trames courtes émises par le poste (1, 7, 13, 15, 17, 18) mesurent 42 ou 54 octets, alors que les trames courtes reçues (2, 10, 16, 19) en mesurent 60. Le poste capture ses propres trames avant que la carte réseau n'ajoute le bourrage, tandis que les trames reçues ont été complétées par leur émetteur, la passerelle (m05-c03 et m05-c04).</p>
<p><strong>Machines invisibles en couche 2.</strong> SRV-DC01 et SRV-LNX01 ne sont pas dans le réseau du poste : toutes les trames qui les concernent sont échangées avec l'interface VLAN 20 de la passerelle. Leur adresse MAC n'a aucune raison d'apparaître dans la capture A ; celle de SRV-LNX01 n'apparaît que dans la capture B, prise de son côté.</p>
<p><strong>Les cinq phases</strong> : trames 1-2, résolution de l'adresse MAC de la passerelle (ARP) ; 3-4, résolution du nom (DNS) ; 5-7, ouverture de la connexion TCP ; 8-15, requête HTTP, réponse et acquittements, avec une retransmission ; 16-19, fermeture de la connexion.</p>

<h3>2. Tableau trame par trame</h3>
<table>
  <thead><tr><th>N°</th><th>De → vers</th><th>Couche TCP/IP (OSI)</th><th>Rôle et lecture</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>PC-SIE-012 → tout le VLAN 20</td><td>Accès réseau (2 ; ARP, entre 2 et 3)</td><td>Requête ARP diffusée : « qui a 10.10.20.254 ? ». 42 octets = 14 + 28, capturés avant bourrage.</td></tr>
    <tr><td>2</td><td>Passerelle (VLAN 20) → PC-SIE-012</td><td>Accès réseau (2)</td><td>Réponse ARP unicast : 10.10.20.254 est à 00:1a:2b:3c:4d:5e. 60 octets = 14 + 28 + 18 de bourrage.</td></tr>
    <tr><td>3</td><td>PC-SIE-012 → SRV-DC01</td><td>Application (7), sur UDP</td><td>Requête DNS de type A, du port éphémère 61847 vers le port 53. TTL 128 : émise par Windows.</td></tr>
    <tr><td>4</td><td>SRV-DC01 → PC-SIE-012</td><td>Application (7), sur UDP</td><td>Réponse : 10.10.10.30, même identifiant 0x5c1e, ports inversés. TTL 127 : Windows, un routeur traversé. Durée : 0,953 ms.</td></tr>
    <tr><td>5</td><td>PC-SIE-012 → SRV-LNX01</td><td>Transport (4)</td><td><code>SYN</code> : demande d'ouverture, numéro initial brut 2847193020, options MSS 1460, facteur d'échelle 256, SACK.</td></tr>
    <tr><td>6</td><td>SRV-LNX01 → PC-SIE-012</td><td>Transport (4)</td><td><code>SYN, ACK</code> : le serveur écoute, annonce son numéro initial et acquitte le <code>SYN</code> (Ack=1). TTL 63 : Linux, un routeur.</td></tr>
    <tr><td>7</td><td>PC-SIE-012 → SRV-LNX01</td><td>Transport (4)</td><td><code>ACK</code> : la connexion est établie des deux côtés.</td></tr>
    <tr><td>8</td><td>PC-SIE-012 → SRV-LNX01</td><td>Application (7), HTTP</td><td>Requête <code>GET /tournees/</code> de 420 octets, Seq=1. Elle n'atteindra jamais le serveur.</td></tr>
    <tr><td>9</td><td>PC-SIE-012 → SRV-LNX01</td><td>Transport (4)</td><td>Retransmission de la trame 8, à l'identique (Seq=1, Len=420), 303 ms plus tard, faute d'acquittement.</td></tr>
    <tr><td>10</td><td>SRV-LNX01 → PC-SIE-012</td><td>Transport (4)</td><td>Acquittement de la requête : Ack = 1 + 420 = 421.</td></tr>
    <tr><td>11</td><td>SRV-LNX01 → PC-SIE-012</td><td>Transport (4)</td><td>Premier segment de la réponse : 1 460 octets (MSS), trame de 1 514 octets, la plus grande possible.</td></tr>
    <tr><td>12</td><td>SRV-LNX01 → PC-SIE-012</td><td>Transport (4)</td><td>Deuxième segment : Seq = 1 + 1460 = 1461, 1 460 octets.</td></tr>
    <tr><td>13</td><td>PC-SIE-012 → SRV-LNX01</td><td>Transport (4)</td><td>Acquittement cumulatif des trames 11 et 12 : Ack = 1461 + 1460 = 2921.</td></tr>
    <tr><td>14</td><td>SRV-LNX01 → PC-SIE-012</td><td>Application (7), HTTP</td><td>Dernier segment (Seq=2921, 1 189 octets, drapeau <code>PSH</code>). Wireshark y affiche la réponse réassemblée : <code>200 OK</code>, 4 109 octets.</td></tr>
    <tr><td>15</td><td>PC-SIE-012 → SRV-LNX01</td><td>Transport (4)</td><td>Acquittement de toute la réponse : Ack = 2921 + 1189 = 4110.</td></tr>
    <tr><td>16</td><td>SRV-LNX01 → PC-SIE-012</td><td>Transport (4)</td><td><code>FIN, ACK</code> du serveur, 65 s après la réponse : fin de la connexion persistante. Seq=4110.</td></tr>
    <tr><td>17</td><td>PC-SIE-012 → SRV-LNX01</td><td>Transport (4)</td><td>Acquittement du <code>FIN</code>, qui compte pour un octet : Ack=4111.</td></tr>
    <tr><td>18</td><td>PC-SIE-012 → SRV-LNX01</td><td>Transport (4)</td><td><code>FIN, ACK</code> du poste, qui ferme à son tour son sens d'émission : Seq=421.</td></tr>
    <tr><td>19</td><td>SRV-LNX01 → PC-SIE-012</td><td>Transport (4)</td><td>Dernier acquittement : Ack = 421 + 1 = 422. Le serveur entre en TIME-WAIT.</td></tr>
  </tbody>
</table>
<p>La colonne « couche » retient le protocole le plus élevé de la trame, celui que Wireshark affiche dans la colonne <em>Protocol</em>. Une trame HTTP contient bien sûr aussi des en-têtes TCP, IP et Ethernet : c'est l'encapsulation de la section 5.</p>

<h3>3. Couche 2 : ARP et adresses MAC</h3>
<ol>
  <li>10.10.10.10 et 10.10.10.30 sont hors du réseau 10.10.20.0/24 du poste : le poste doit remettre ses paquets à sa passerelle, et c'est donc l'adresse MAC de la passerelle qu'il lui faut. Il ne cherche jamais l'adresse MAC d'une machine distante : elle ne lui servirait à rien (m05-c04).</li>
  <li>La destination <code>ff:ff:ff:ff:ff:ff</code> est l'adresse de diffusion : son premier octet vaut 1111 1111, donc le bit I/G (bit de poids faible du premier octet) vaut 1, adresse de groupe. Le commutateur transmet la trame sur tous les ports du VLAN 20. Les autres postes la lisent, constatent que l'adresse IP recherchée n'est pas la leur et l'ignorent.</li>
  <li>La passerelle connaît l'adresse MAC du demandeur, qui figure dans la requête (<em>Sender MAC address</em>) : inutile de diffuser la réponse. Au passage, elle enregistre dans son cache la correspondance 10.10.20.117 → 3c:52:82:1a:4f:07 ; elle pourra donc remettre la réponse DNS au poste sans émettre elle-même de requête ARP.</li>
  <li>Trame 1 : 14 octets d'en-tête Ethernet + 28 octets de message ARP = 42 octets, capturés sur l'émetteur avant l'ajout du bourrage. Trame 2 : les mêmes 42 octets + 18 octets de bourrage, pour atteindre 46 octets de données au minimum, soit 60 octets ; avec le FCS de 4 octets, que Wireshark n'affiche pas, la trame atteint la taille minimale de 64 octets sur le câble.</li>
  <li>SRV-LNX01 est lui aussi hors du réseau du poste : le prochain saut est la même passerelle, dont l'adresse MAC est déjà dans le cache ARP depuis la trame 2.</li>
  <li>Trames 3 et 8 (et 5) : source 3c:52:82:1a:4f:07 (poste), destination 00:1a:2b:3c:4d:5e (passerelle, VLAN 20). Trames 4 et 6 : source 00:1a:2b:3c:4d:5e, destination 3c:52:82:1a:4f:07. Capture B, trame 4 : source 00:1a:2b:3c:4d:61 (passerelle, VLAN 10), destination 08:00:27:5d:1c:3a (SRV-LNX01). Règle : <strong>les adresses MAC changent à chaque réseau traversé</strong>, car la passerelle reconstruit une nouvelle trame ; les adresses IP (10.10.20.117 vers 10.10.10.30) et les ports (52418 vers 80) restent identiques de bout en bout, et seul le TTL a diminué de 1 (128 dans A, 127 dans B).</li>
  <li>Avec SRV-LNX01 dans le VLAN 20 : la requête ARP porterait sur l'adresse du serveur lui-même (une seconde requête ARP apparaîtrait donc avant le <code>SYN</code>, la première servant toujours à joindre SRV-DC01) ; les trames vers le serveur porteraient l'adresse MAC du serveur en destination ; le TTL des réponses du serveur serait de 64, puisqu'aucun routeur ne serait traversé.</li>
</ol>

<h3>4. Résolution du nom</h3>
<ol>
  <li>UDP. Une question courte suivie d'une réponse courte : ouvrir une connexion TCP coûterait plus d'échanges que la question elle-même. Si la réponse se perd, c'est le client DNS qui repose la question (m05-c05).</li>
  <li>Port de service : 53 (DNS). Port éphémère : 61847, choisi par le poste dans la plage de Windows (49 152 à 65 535). La réponse inverse simplement les ports : source 53, destination 61847.</li>
  <li>L'identifiant de transaction <code>0x5c1e</code>, identique dans la question et la réponse, et le couple adresses et ports inversés (10.10.10.10:53 vers 10.10.20.117:61847).</li>
  <li>0,001655 − 0,000702 = 0,000953 s, soit 0,95 ms : un serveur DNS local qui connaît la réponse, puisqu'il fait autorité sur la zone <code>ad.durand-transports.example</code>.</li>
  <li>128 est la valeur initiale de Windows : la trame 3 vient du poste, capturée avant tout routeur. 127 = 128 − 1 : la réponse a été émise par un système Windows (SRV-DC01, Windows Server 2025) et a traversé un routeur, la passerelle. La valeur 3600 est la durée de vie de l'enregistrement DNS : le poste peut garder la réponse en cache une heure. C'est une notion de la couche application, sans rapport avec le TTL de l'en-tête IP, qui compte des routeurs.</li>
  <li>98 = 14 (Ethernet) + 20 (IPv4) + 8 (UDP) + 56 (message DNS). Vérification par le détail : <em>Total Length</em> IP = 84 = 20 + 64, et <em>Length</em> UDP = 64 = 8 + 56. Pour les curieux, les 56 octets DNS se décomposent en 12 octets d'en-tête, 40 octets pour le nom encodé et 4 octets pour le type et la classe.</li>
  <li>Le poste répéterait sa requête, et pourrait interroger un second serveur DNS s'il en a un configuré, mais aucun <code>SYN</code> n'apparaîtrait : sans adresse IP, le navigateur ne sait pas où se connecter. L'utilisatrice verrait une page d'erreur indiquant que le site est introuvable. C'est la signature d'un problème de résolution de noms (couche 7), alors que le réseau peut être parfaitement sain.</li>
</ol>

<h3>5. Encapsulation</h3>
<pre class="schema">
 Trame 1 (ARP) : 42 octets capturés
 |Ethernet 14|ARP 28|
   sur le câble : + 18 octets de bourrage + FCS 4 = 64 octets (taille minimale)

 Trame 3 (DNS) : 98 octets
 |Ethernet 14|IPv4 20|UDP 8|DNS 56|
                     |&lt;-- UDP Length 64 --&gt;|
              |&lt;-------- IP Total Length 84 ----&gt;|

 Trame 5 (SYN) : 66 octets
 |Ethernet 14|IPv4 20|TCP 32 = 20 + 12 d'options|      aucune donnée (Len=0)

 Trame 8 (GET) : 474 octets capturés, 478 sur le câble avec le FCS
 |Ethernet 14|IPv4 20|TCP 20|HTTP 420|
   dst MAC passerelle   10.10.20.117    52418 -&gt; 80    GET /tournees/ HTTP/1.1
   src MAC PC-SIE-012   -&gt; 10.10.10.30   Seq=1          Host: srv-lnx01...
   type 0x0800          protocole 6

 Trame 11 (segment plein) : 1 514 octets capturés, 1 518 avec le FCS
 |Ethernet 14|IPv4 20|TCP 20|données 1 460 = MSS|
              |&lt;------- paquet IP de 1 500 octets = MTU -------&gt;|
</pre>
<p>Chaque en-tête n'est lu que par la couche correspondante de l'équipement qui le reçoit : l'en-tête Ethernet par la carte réseau et les commutateurs (adresses MAC, type 0x0800 ou 0x0806) ; l'en-tête IP par la passerelle et le destinataire (adresses IP, TTL, protocole 6 ou 17) ; l'en-tête TCP ou UDP par le seul destinataire (ports, séquences, drapeaux) ; les données applicatives par nginx ou le serveur DNS. La trame 11 est la plus grande possible ici : un paquet IP de 1 500 octets (MTU d'Ethernet) dans une trame de 1 514 octets, 1 518 avec le FCS. La réponse HTTP de 4 109 octets dépasse la MSS de 1 460 octets : TCP la découpe en 1 460 + 1 460 + 1 189 octets.</p>

<h3>6. Ouverture de la connexion</h3>
<ol>
  <li>Trame 5 : <code>SYN</code>, Seq=0. Trame 6 : <code>SYN, ACK</code>, Seq=0, Ack=1. Trame 7 : <code>ACK</code>, Seq=1, Ack=1. Le drapeau <code>SYN</code> compte pour un octet de séquence : acquitter 1, c'est dire « j'ai reçu ton <code>SYN</code>, j'attends ton octet numéro 1 ».</li>
  <li>Trame 7 : Ack brut = 1937284561 + 1 = <strong>1937284562</strong>. Premier octet de la requête : Seq brut = 2847193020 + 1 = <strong>2847193021</strong>, valeur que l'on retrouve dans l'acquittement brut de la trame 6. Les numéros relatifs de Wireshark sont ces valeurs diminuées du numéro initial de chaque côté.</li>
  <li>Quintuplet : TCP, 10.10.20.117, 52418, 10.10.10.30, 80. Le port 52418 appartient bien à la plage éphémère de Windows (49 152 à 65 535) ; le port 80 est le port de service de HTTP.</li>
  <li>MSS = 1 500 (MTU Ethernet) − 20 (IP) − 20 (TCP) = 1 460 octets de données par segment ; les deux extrémités sont sur Ethernet, elles annoncent la même valeur. <code>WS=256</code> : le poste multipliera la valeur brute de ses fenêtres par 256 ; <code>WS=128</code> : le serveur multipliera les siennes par 128. Vérification : 262656 = 1026 × 256 et 64128 = 501 × 128. <code>SACK_PERM</code> : chaque côté accepte les acquittements sélectifs, qui permettent de ne retransmettre que les blocs manquants. Les fenêtres des segments <code>SYN</code> (64240) ne sont jamais multipliées.</li>
  <li>66 = 14 (Ethernet) + 20 (IP) + 32 (TCP). Le champ <em>Header Length</em> vaut 8 mots de 4 octets, soit 32 octets : 20 octets fixes et 12 octets d'options (MSS 4, facteur d'échelle 3, SACK autorisé 2, et trois octets de bourrage NOP). Le <em>Total Length</em> IP de 52 octets le confirme : 20 + 32.</li>
  <li>63 = 64 − 1 : valeur initiale de Linux, un routeur traversé. La capture B le confirme : le serveur émet avec un TTL de 64, et reçoit les trames du poste avec un TTL de 127 (128 − 1).</li>
  <li>Temps d'aller-retour : 0,002611 − 0,002204 = 0,000407 s, soit environ 0,4 ms, valeur normale dans un réseau local.</li>
  <li>Après la trame 5, le poste est en SYN-SENT (le serveur est en LISTEN) ; à l'émission de la trame 6, le serveur passe en SYN-RECEIVED ; à sa réception, le poste passe en ESTABLISHED et émet la trame 7 ; à la réception de la trame 7, le serveur passe à son tour en ESTABLISHED.</li>
</ol>

<h3>7. Séquences, acquittements et chronogramme</h3>
<table>
  <thead><tr><th>Trame</th><th>Sens</th><th>Seq</th><th>Len</th><th>Seq + Len</th><th>Ack</th><th>Commentaire</th></tr></thead>
  <tbody>
    <tr><td>8</td><td>PC → SRV-LNX01</td><td>1</td><td>420</td><td>421</td><td>1</td><td>Requête GET, perdue en chemin</td></tr>
    <tr><td>9</td><td>PC → SRV-LNX01</td><td>1</td><td>420</td><td>421</td><td>1</td><td>Retransmission identique</td></tr>
    <tr><td>10</td><td>SRV-LNX01 → PC</td><td>1</td><td>0</td><td>1</td><td>421</td><td>1 + 420 : requête reçue en entier</td></tr>
    <tr><td>11</td><td>SRV-LNX01 → PC</td><td>1</td><td>1460</td><td>1461</td><td>421</td><td>Segment plein</td></tr>
    <tr><td>12</td><td>SRV-LNX01 → PC</td><td>1461</td><td>1460</td><td>2921</td><td>421</td><td>Segment plein</td></tr>
    <tr><td>13</td><td>PC → SRV-LNX01</td><td>421</td><td>0</td><td>421</td><td>2921</td><td>Acquitte 11 et 12 d'un coup</td></tr>
    <tr><td>14</td><td>SRV-LNX01 → PC</td><td>2921</td><td>1189</td><td>4110</td><td>421</td><td>Fin de la réponse, drapeau <code>PSH</code></td></tr>
    <tr><td>15</td><td>PC → SRV-LNX01</td><td>421</td><td>0</td><td>421</td><td>4110</td><td>Réponse reçue en entier : 4 109 octets</td></tr>
  </tbody>
</table>
<p>Les acquittements sont <strong>cumulatifs</strong> : Ack=2921 signifie « j'ai reçu tout ce qui précède l'octet 2921 », ce qui couvre les trames 11 et 12. Le destinataire n'est pas tenu d'acquitter chaque segment (acquittement retardé, m05-c05). Le drapeau <code>PSH</code> de la trame 14, qui n'apparaît pas dans la colonne <em>Info</em> d'une trame HTTP mais dans son détail, demande au poste de livrer sans attendre les données à l'application : c'est la fin de la réponse. Pendant tout l'échange, le poste n'a envoyé aucune donnée après sa requête : son numéro de séquence reste à 421.</p>
<pre class="schema">
 PC-SIE-012 10.10.20.117:52418                              SRV-LNX01 10.10.10.30:80
 SYN-SENT     5  SYN seq 0 -------------------------------------------&gt;  LISTEN
 ESTABLISHED  6  &lt;------------------------------- SYN, ACK seq 0 ack 1   SYN-RECEIVED
              7  ACK seq 1 ack 1 -------------------------------------&gt;  ESTABLISHED
              8  PSH, ACK seq 1, 420 octets -------X  (perdu en chemin)
              9  PSH, ACK seq 1, 420 octets (retransmission, +303 ms) -&gt;
             10  &lt;------------------------------------------- ACK ack 421
             11  &lt;--------------------------------- seq 1, 1 460 octets
             12  &lt;------------------------------ seq 1461, 1 460 octets
             13  ACK ack 2921 ----------------------------------------&gt;
             14  &lt;------------------- PSH, ACK seq 2921, 1 189 octets
             15  ACK ack 4110 ----------------------------------------&gt;
                         65 secondes sans aucun échange
 CLOSE-WAIT  16  &lt;------------------------ FIN, ACK seq 4110 ack 421   FIN-WAIT-1
             17  ACK ack 4111 ----------------------------------------&gt;  FIN-WAIT-2
 LAST-ACK    18  FIN, ACK seq 421 ack 4111 ----------------------------&gt;  TIME-WAIT
 CLOSED      19  &lt;------------------------------------------- ACK ack 422
                                         (SRV-LNX01 : CLOSED environ 60 s plus tard)
</pre>

<h3>8. L'anomalie : une requête perdue puis retransmise</h3>
<ol>
  <li>La trame 9 est la copie exacte de la trame 8 (même Seq=1, même Len=420), émise par le poste 0,305921 − 0,002905 = 0,303 s plus tard. Aucune trame n'acquitte la trame 8 : le délai de retransmission du poste a expiré et TCP a renvoyé le segment. Ce délai d'environ 0,3 s est celui de cet exemple ; il dépend du système et des allers-retours mesurés.</li>
  <li>La capture B ne contient qu'<strong>une seule</strong> requête GET. Dans la capture A, la trame 9 part 0,305921 − 0,002204 = 0,303717 s après le <code>SYN</code> ; dans la capture B, la requête arrive 0,303717 s après le <code>SYN</code>. C'est donc la trame 9 qui est arrivée : la trame 8 n'a jamais atteint le serveur. Ce n'est ni le serveur qui a tardé à répondre, ni un acquittement perdu au retour : dans ce dernier cas, la capture B aurait montré deux requêtes et deux acquittements.</li>
  <li>La trame 8 s'est perdue quelque part entre la carte réseau du poste et celle du serveur : câble ou port du commutateur d'étage, passerelle, commutateur des serveurs. Une cause classique sur un réseau local est une trame jetée pour erreur de FCS. Vérifications proposées : relever les compteurs d'erreurs du port du commutateur où est branché PC-SIE-012 (<code>show interfaces</code>, lignes <em>input errors</em> et <em>CRC</em>, m05-c04) et vérifier son mode de duplex ; tester le câble et la prise murale (m05-c06) ; relever les mêmes compteurs sur les interfaces de la passerelle ; refaire des captures à plusieurs moments avec le filtre <code>tcp.analysis.retransmission</code> pour mesurer la fréquence du phénomène et voir s'il touche d'autres postes. Si seul ce poste est concerné, on soupçonne d'abord son câble ou son port.</li>
  <li>La page complète est arrivée à 0,308097 s après le début de la capture. Sans la perte, la réponse serait arrivée environ 0,303 s plus tôt, soit vers 0,005 s : l'anomalie a multiplié par soixante le temps de chargement, sans que l'utilisatrice puisse percevoir autre chose qu'un léger retard.</li>
  <li>Une retransmission isolée n'est pas un incident : TCP est conçu pour corriger ces pertes, et quelques-unes sont normales (m05-c05). Il faut s'inquiéter quand les retransmissions deviennent nombreuses ou régulières, quand elles touchent toujours le même poste ou le même lien, ou quand les utilisateurs ressentent des lenteurs : c'est exactement le « léger temps de retard » du ticket, qui justifie la vérification des compteurs du port de PC-SIE-012.</li>
</ol>

<h3>9. Fermeture</h3>
<ol>
  <li>SRV-LNX01 ferme en premier (trame 16), 65,308402 − 0,308097 = 65,0003 s après la fin de la réponse : la connexion persistante est restée ouverte sans échange, et nginx l'a fermée à l'expiration du délai d'inactivité de 65 s fixé dans sa configuration.</li>
  <li>Trame 16 : Seq=4110, le prochain octet du serveur. Le <code>FIN</code> compte pour un octet : le poste acquitte 4111 (trame 17). Trame 18 : le poste ferme son propre sens avec Seq=421, son prochain octet ; le serveur acquitte 421 + 1 = 422 (trame 19).</li>
  <li>Côté SRV-LNX01 : ESTABLISHED, FIN-WAIT-1 (après la trame 16), FIN-WAIT-2 (réception de 17), TIME-WAIT (réception de 18, émission de 19), puis CLOSED environ 60 secondes plus tard sous Linux. Côté PC-SIE-012 : ESTABLISHED, CLOSE-WAIT (réception de 16, le navigateur doit encore fermer sa socket), LAST-ACK (émission de 18), CLOSED (réception de 19). C'est donc <strong>le serveur</strong>, qui a fermé en premier, qui conserve l'état TIME-WAIT. Dans la minute qui suit, sur SRV-LNX01, <code>ss -tn state time-wait</code> afficherait une ligne <code>10.10.10.30:80</code> vers <code>10.10.20.117:52418</code> ; sur le poste, <code>netstat -ano</code> n'afficherait plus cette connexion, car l'état CLOSE-WAIT n'a duré que quelques fractions de milliseconde.</li>
  <li>Trois segments si le poste avait envoyé son <code>FIN</code> en même temps que l'acquittement du <code>FIN</code> du serveur : les trames 17 et 18 auraient alors été fusionnées en un seul segment <code>FIN, ACK</code> avec Seq=421 et Ack=4111.</li>
  <li><strong>En HTTPS</strong> : les trames ARP (1-2) et DNS (3-4) resteraient identiques, et la requête DNS montrerait toujours en clair le nom demandé. La poignée de main TCP serait identique, avec le port 443 au lieu de 80. Resteraient lisibles : adresses MAC et IP, ports, TTL, drapeaux, numéros de séquence, tailles et instants de chaque trame. De nouvelles trames apparaîtraient entre la trame 7 et la requête : la négociation TLS (messages <em>Client Hello</em> puis <em>Server Hello</em>, étudiés en m13-c04). Deviendraient illisibles : la ligne de requête et l'URL <code>/tournees/</code>, les en-têtes HTTP (dont les cookies), le code de réponse et le contenu de la page. <em>Suivre le flux TCP</em> n'afficherait plus que des octets incompréhensibles. Le chiffrement protège les données applicatives, pas les métadonnées des couches inférieures (m05-c03).</li>
</ol>

<h3>10. La capture réelle : ce qui est attendu</h3>
<p><strong>Valeurs de comparaison.</strong> Ouverte dans <em>Statistiques</em> &gt; <em>Conversations</em>, la capture A donnerait : une conversation UDP (61847 et 53, 2 paquets, 212 octets) ; une conversation TCP (52418 et 80, 15 paquets, 5 801 octets, dont 8 paquets et 1 284 octets du poste vers le serveur et 7 paquets et 4 517 octets en sens inverse, sur environ 65,3 s) ; deux conversations IPv4 (avec 10.10.10.10 et avec 10.10.10.30) ; et, côté Ethernet, 18 trames échangées avec la passerelle plus une trame de diffusion.</p>
<p><strong>Variante A</strong> : différences normales avec la référence, à expliquer dans le tableau de comparaison.</p>
<table>
  <thead><tr><th>Observation fréquente</th><th>Explication</th></tr></thead>
  <tbody>
    <tr><td>La requête ARP pour la passerelle de la box apparaît dès le début de la capture, ou avant l'ouverture du navigateur</td><td>Le trafic d'arrière-plan du système a besoin de la passerelle aussitôt le cache vidé</td></tr>
    <tr><td>Plusieurs requêtes DNS, de type A et AAAA, pour plusieurs noms</td><td>Une page charge des ressources depuis plusieurs serveurs ; le type AAAA demande une adresse IPv6</td></tr>
    <tr><td>Aucune requête DNS pour le site</td><td>Nom resté en cache (navigateur pas complètement fermé), ou résolution DNS chiffrée configurée dans le navigateur</td></tr>
    <tr><td>Plusieurs <code>SYN</code> avec <code>tcp.flags.syn == 1</code>, vers plusieurs adresses</td><td>Le navigateur ouvre plusieurs connexions en parallèle, chacune avec son port éphémère (quintuplets distincts)</td></tr>
    <tr><td>Avec <code>tcp.port == 443</code> : <em>Client Hello</em>, <em>Server Hello</em>, puis <em>Application Data</em></td><td>Négociation TLS puis données chiffrées : <em>Suivre le flux TCP</em> n'affiche rien de lisible</td></tr>
    <tr><td>Rien avec <code>tcp.port == 443</code>, du trafic avec <code>udp.port == 443</code></td><td>Le navigateur utilise QUIC (HTTP/3) sur UDP</td></tr>
    <tr><td>TTL de 50 à 60 environ, ou de 110 à 120 environ, sur les réponses</td><td>Le site est à plusieurs routeurs de distance : 64 ou 128 au départ, moins un par routeur</td></tr>
    <tr><td>Un nom de fabricant à la place du début de certaines adresses MAC</td><td>Wireshark traduit l'OUI en nom de fabricant (m05-c04)</td></tr>
    <tr><td>Des trames de plus de 1 514 octets émises par votre machine</td><td>La carte réseau découpe elle-même les gros segments : Wireshark voit le segment avant ce découpage</td></tr>
  </tbody>
</table>
<p><strong>Variante B</strong> : aucune trame DNS (adresse IP saisie, pas de serveur DNS au laboratoire) ; la requête ARP porte sur 10.10.10.30 lui-même, puisque le serveur est dans le réseau du poste ; le serveur répond avec un TTL de 64 (aucun routeur) et son adresse MAC apparaît directement ; HTTP circule en clair et <em>Suivre le flux TCP</em> montre la requête et la réponse ; une seconde requête, pour l'icône du site (<code>/favicon.ico</code>), peut apparaître après la première, alors que la référence n'en montre qu'une. Le test du port 8080 montre un <code>SYN</code> suivi aussitôt d'un <code>RST, ACK</code> du serveur, et Windows retente brièvement : refus, aucun programme à l'écoute. Le test vers le port 9999 du poste montre des <code>SYN</code> sans réponse, marqués <code>[TCP Retransmission]</code> à intervalles croissants, jusqu'à l'abandon de <code>nc</code> après 10 secondes : filtrage par le pare-feu de Windows. Wireshark voit ces <code>SYN</code> arriver, car il capture avant le pare-feu local du poste. Si votre installation se comporte autrement, décrivez l'écart et la configuration en cause.</p>

<h3>11. Modèle de fiche réflexe</h3>
<table>
  <thead><tr><th>Étape normale</th><th>Filtre d'affichage</th><th>Si elle manque ou échoue</th><th>Piste</th></tr></thead>
  <tbody>
    <tr><td>1. ARP vers la passerelle (si le cache est vide)</td><td><code>arp</code></td><td>Requêtes répétées sans réponse</td><td>Couches 1-2 : câble, port, VLAN du port, passerelle hors service (m05-c04)</td></tr>
    <tr><td>2. Requête et réponse DNS</td><td><code>dns</code></td><td>Pas de réponse, ou réponse <em>No such name</em></td><td>Serveur DNS injoignable ou nom inconnu : couche 7 (m09-c01)</td></tr>
    <tr><td>3. <code>SYN</code>, <code>SYN, ACK</code>, <code>ACK</code></td><td><code>tcp.flags.syn == 1</code></td><td><code>SYN</code> retransmis sans réponse</td><td>Filtrage ou machine injoignable : pare-feu, routage (m05-c05)</td></tr>
    <tr><td>3 bis. Réponse au <code>SYN</code></td><td><code>tcp.port == 80</code> ou <code>443</code></td><td><code>RST, ACK</code> immédiat</td><td>Service arrêté ou à l'écoute sur une autre adresse : <code>ss -tlnp</code> sur le serveur</td></tr>
    <tr><td>4. Requête puis réponse applicative</td><td><code>http</code> (en clair), ou délai entre requête et première réponse</td><td>Requête acquittée, réponse très tardive ou absente</td><td>Application ou serveur : journaux de nginx et de l'application, pas le réseau</td></tr>
    <tr><td>5. Transfert sans incident</td><td><code>tcp.analysis.retransmission</code></td><td>Retransmissions nombreuses</td><td>Lien de mauvaise qualité ou saturé : compteurs CRC, duplex, câble (m05-c04, m05-c06)</td></tr>
    <tr><td>6. Fermeture par <code>FIN</code></td><td><code>tcp.flags.fin == 1</code> ou <code>tcp.flags.reset == 1</code></td><td><code>RST</code> au milieu de l'échange</td><td>Coupure brutale : application interrompue ou pare-feu qui coupe la session</td></tr>
  </tbody>
</table>

<h3>12. Erreurs fréquentes relevées lors des corrections</h3>
<ul>
  <li>Affirmer que le poste demande l'adresse MAC de SRV-LNX01 ou de SRV-DC01 : il ne résout que celle de sa passerelle.</li>
  <li>Prendre les longueurs de 42 et 54 octets pour des trames trop courtes, ou des <em>runts</em> : ce sont des trames capturées avant le bourrage, normales sur l'émetteur.</li>
  <li>Confondre le TTL de l'en-tête IP (nombre de routeurs) avec la durée de vie de l'enregistrement DNS (durée de mise en cache).</li>
  <li>Oublier que <code>SYN</code> et <code>FIN</code> comptent chacun pour un octet de séquence, d'où des acquittements décalés de 1.</li>
  <li>Attribuer la retransmission au serveur, ou conclure à une saturation du réseau à partir d'une seule perte.</li>
  <li>Recopier le schéma de fermeture du cours, où le client ferme en premier : ici, c'est le serveur, et c'est lui qui conserve l'état TIME-WAIT.</li>
  <li>Saisir un filtre de capture (<code>host 10.10.10.30</code>) dans la barre des filtres d'affichage : la barre devient rouge, la bonne syntaxe est <code>ip.addr == 10.10.10.30</code> (m05-c03).</li>
  <li>Remettre une capture complète, avec le trafic personnel et les cookies de session, au lieu des seules trames utiles.</li>
</ul>`,
  grille: [
    { critere: "Lecture trame par trame : table de correspondance des adresses, point de capture justifié, protocole, couches et rôle de chacune des 19 trames", points: 4 },
    { critere: "Couche 2 : ARP, diffusion et unicast, bourrage, adresses MAC qui changent d'un réseau à l'autre alors que les adresses IP restent identiques", points: 3 },
    { critere: "Encapsulation : schémas des trames 1, 3, 5, 8 et 11 justes, longueurs justifiées à l'octet près, MTU et MSS expliquées", points: 3 },
    { critere: "TCP : poignée de main, numéros relatifs et bruts, ports et quintuplet, options, TTL, fermeture et états de chaque côté", points: 4 },
    { critere: "Anomalie : retransmission identifiée et mesurée, perte localisée grâce à la capture B, vérifications pertinentes proposées", points: 2 },
    { critere: "Capture réelle : variante réalisée, filtres, Conversations et Suivre le flux utilisés, différences avec la référence expliquées, fichier nettoyé", points: 2 },
    { critere: "Fiche réflexe utilisable par le support et qualité rédactionnelle du dossier", points: 2 }
  ]
});

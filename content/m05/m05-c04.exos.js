COURSE.registerExos({
  id: "m05-c04",
  exercices: [
    {
      titre: "Analyser des adresses MAC",
      niveau: 1,
      enonce: `
<p>Pour chacune des adresses suivantes, relevées dans des captures et des tables de Transports Durand, indiquez : unicast ou groupe (multicast, diffusion) ; universelle ou administrée localement ; et ce que vous pouvez en déduire sur l'appareil ou le trafic.</p>
<ol>
  <li><code>3C-52-82-1A-4F-07</code> (sortie de <code>Get-NetAdapter</code> sur PC-SIE-012)</li>
  <li><code>ff:ff:ff:ff:ff:ff</code></li>
  <li><code>01:00:5e:7f:ff:fa</code></li>
  <li><code>33:33:00:00:00:01</code></li>
  <li><code>da:a1:19:7c:e3:42</code> (smartphone d'un commercial sur le Wi-Fi DURAND)</li>
  <li><code>08:00:27:5d:1c:3a</code> (relevée dans la table ARP de la passerelle)</li>
  <li><code>00:15:5d:0a:14:02</code></li>
</ol>
<p>Enfin, réécrivez l'adresse n° 1 dans la notation de Linux et de Wireshark, puis dans celle de Cisco IOS.</p>`,
      correction: `
<table>
  <thead><tr><th>Adresse</th><th>Premier octet en binaire</th><th>Type</th><th>Déduction</th></tr></thead>
  <tbody>
    <tr><td>1. 3C-52-82-1A-4F-07</td><td>0011 1100</td><td>Unicast, universelle</td><td>Carte gravée par un fabricant ; l'OUI <code>3C-52-82</code> identifie ce fabricant</td></tr>
    <tr><td>2. ff:ff:ff:ff:ff:ff</td><td>1111 1111</td><td>Diffusion</td><td>Trame destinée à toutes les machines du domaine de diffusion (requête ARP, par exemple)</td></tr>
    <tr><td>3. 01:00:5e:7f:ff:fa</td><td>0000 0001</td><td>Groupe (multicast)</td><td>Préfixe <code>01:00:5E</code> : multicast IPv4</td></tr>
    <tr><td>4. 33:33:00:00:00:01</td><td>0011 0011</td><td>Groupe (multicast)</td><td>Préfixe <code>33:33</code> : multicast IPv6</td></tr>
    <tr><td>5. da:a1:19:7c:e3:42</td><td>1101 1010</td><td>Unicast, administrée localement</td><td>Deuxième chiffre <code>A</code> : adresse aléatoire du Wi-Fi, qui ne correspond pas à l'étiquette de l'appareil</td></tr>
    <tr><td>6. 08:00:27:5d:1c:3a</td><td>0000 1000</td><td>Unicast, universelle</td><td>Préfixe VirtualBox : une machine virtuelle</td></tr>
    <tr><td>7. 00:15:5d:0a:14:02</td><td>0000 0000</td><td>Unicast, universelle</td><td>Préfixe Hyper-V : une machine virtuelle</td></tr>
  </tbody>
</table>
<p>Règle rapide : un <strong>deuxième chiffre hexadécimal impair</strong> (1, 3, 5, 7, 9, B, D, F) signale une adresse de groupe ; un deuxième chiffre <strong>2, 6, A ou E</strong> signale une adresse unicast administrée localement.</p>
<p>Notations de l'adresse n° 1 : <code>3c:52:82:1a:4f:07</code> (Linux, Wireshark) et <code>3c52.821a.4f07</code> (Cisco IOS). C'est la même adresse : seule l'écriture change.</p>
<p><strong>Erreurs fréquentes</strong> : regarder le premier chiffre au lieu du deuxième ; croire qu'une adresse de groupe peut apparaître comme adresse source (une source est toujours unicast) ; conclure qu'un smartphone est « inconnu » ou malveillant parce que son adresse ne figure pas dans l'inventaire, alors qu'il utilise simplement une adresse aléatoire.</p>`
    },
    {
      titre: "Décoder une trame ARP octet par octet",
      niveau: 2,
      enonce: `
<p>Voici, en hexadécimal, les 42 octets d'une trame capturée sur <code>PC-SIE-012</code> (volet des octets bruts de Wireshark) :</p>
<pre class="terminal">0000   ff ff ff ff ff ff 3c 52 82 1a 4f 07 08 06 00 01
0010   08 00 06 04 00 01 3c 52 82 1a 4f 07 0a 0a 14 75
0020   00 00 00 00 00 00 0a 0a 14 fe</pre>
<ol>
  <li>Découpez l'en-tête Ethernet : adresse MAC de destination, adresse MAC source, EtherType. Quel protocole est transporté ?</li>
  <li>Décodez le message ARP : type de matériel, type de protocole, longueurs d'adresses, code d'opération, adresses de l'émetteur et de la cible (convertissez les adresses IP en notation décimale).</li>
  <li>Rédigez la ligne <em>Info</em> que Wireshark affiche pour cette trame.</li>
  <li>La trame mesure 42 octets dans la capture. Quelle sera sa taille réelle sur le câble, sans le préambule ? Combien d'octets de bourrage la carte ajoute-t-elle ?</li>
  <li>Que contiendrait le champ EtherType si la trame transportait un paquet IPv4 ? un paquet IPv6 ? Et une valeur de <code>05 dc</code> (1 500) dans ce champ ?</li>
</ol>`,
      correction: `
<ol>
  <li>Octets 1 à 6 : <code>ff:ff:ff:ff:ff:ff</code>, la <strong>diffusion</strong> ; octets 7 à 12 : <code>3c:52:82:1a:4f:07</code>, la carte de PC-SIE-012 ; octets 13 et 14 : <code>08 06</code>, EtherType <strong>0x0806, ARP</strong>.</li>
  <li>Message ARP (28 octets) :
    <ul>
      <li><code>00 01</code> : type de matériel 1, Ethernet ; <code>08 00</code> : type de protocole IPv4 ;</li>
      <li><code>06</code> et <code>04</code> : adresses matérielles de 6 octets, adresses de protocole de 4 octets ;</li>
      <li><code>00 01</code> : opération 1, une <strong>requête</strong> (2 serait une réponse) ;</li>
      <li>émetteur : MAC <code>3c:52:82:1a:4f:07</code>, IP <code>0a 0a 14 75</code> = <strong>10.10.20.117</strong> (0x0a = 10, 0x14 = 20, 0x75 = 117) ;</li>
      <li>cible : MAC <code>00:00:00:00:00:00</code> (inconnue, c'est justement la question posée), IP <code>0a 0a 14 fe</code> = <strong>10.10.20.254</strong> (0xfe = 254).</li>
    </ul>
  </li>
  <li><code>Who has 10.10.20.254? Tell 10.10.20.117</code> : le poste cherche l'adresse MAC de sa passerelle.</li>
  <li>14 (en-tête) + 28 (ARP) = 42 octets, en dessous du minimum. La carte complète les données à 46 octets avec <strong>18 octets de bourrage</strong> et ajoute le FCS : 14 + 46 + 4 = <strong>64 octets</strong> sur le câble. La réponse de la passerelle, reçue du réseau, apparaîtra à 60 octets dans la capture (bourrage compris, FCS non affiché).</li>
  <li>IPv4 : <code>08 00</code> ; IPv6 : <code>86 dd</code>. Une valeur inférieure ou égale à 1 500 n'est pas un EtherType mais une <strong>longueur</strong>, dans l'ancien format IEEE 802.3 avec en-tête LLC (utilisé par exemple par Spanning Tree) ; les EtherType commencent à 0x0600 (1 536).</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : chercher l'adresse IP dans l'en-tête Ethernet (ARP n'utilise pas IP : les adresses IP sont dans le message ARP lui-même) ; convertir 0x14 en 14 au lieu de 20 ; s'étonner de la cible à zéro, alors qu'une requête ne connaît pas encore la réponse.</p>`
    },
    {
      titre: "Quelle adresse ARP résout-il ?",
      niveau: 2,
      enonce: `
<p><code>PC-SIE-012</code> (10.10.20.117/24, passerelle 10.10.20.254) vient de démarrer : son cache ARP est vide. L'utilisatrice effectue successivement les actions ci-dessous. Pour chacune, indiquez quelle adresse IP le poste cherche à résoudre par ARP (ou s'il n'émet aucune requête), et à quelle adresse MAC la trame de données sera finalement envoyée.</p>
<ol>
  <li>Elle imprime sur l'imprimante du service, en 10.10.20.21.</li>
  <li>Elle ouvre l'application de suivi des tournées sur <code>SRV-LNX01</code> (10.10.10.30).</li>
  <li>Elle consulte un site Internet hébergé en 203.0.113.80.</li>
  <li>Deux minutes plus tard, elle rouvre l'application des tournées.</li>
</ol>
<p>Puis, sur <code>SRV-LNX01</code>, un administrateur obtient :</p>
<pre class="terminal">$ ip neigh
10.10.10.254 dev enp0s3 lladdr 00:1a:2b:3c:4d:61 REACHABLE
10.10.10.20 dev enp0s3 lladdr 3c:52:82:7d:10:14 STALE
10.10.10.45 dev enp0s3 FAILED</pre>
<p>Interprétez chacune des trois lignes. Un collègue propose d'ouvrir le pare-feu pour joindre 10.10.10.45. Qu'en pensez-vous ?</p>`,
      correction: `
<ol>
  <li>10.10.20.21 est dans le même réseau : le poste diffuse une requête ARP pour <strong>10.10.20.21</strong>, et la trame part vers la MAC de l'imprimante.</li>
  <li>10.10.10.30 est dans un autre réseau : le poste cherche la MAC de sa <strong>passerelle 10.10.20.254</strong> (jamais celle du serveur), puis envoie la trame à la passerelle.</li>
  <li>Internet est aussi « un autre réseau » : la MAC de la passerelle est déjà dans le cache depuis l'action 2, <strong>aucune requête ARP</strong> n'est émise ; la trame part vers la passerelle.</li>
  <li>Si l'entrée de la passerelle est encore dans le cache, aucune requête n'est émise ; si elle a expiré entre-temps, une nouvelle requête pour <strong>10.10.20.254</strong> est diffusée. Dans les deux cas, la trame part vers la MAC de la passerelle.</li>
</ol>
<p>Lecture de <code>ip neigh</code> :</p>
<ul>
  <li><code>REACHABLE</code> : correspondance confirmée récemment (ici la passerelle du VLAN 10, d'adresse MAC <code>00:1a:2b:3c:4d:61</code>) ;</li>
  <li><code>STALE</code> : entrée périmée, toujours utilisable, qui sera vérifiée à sa prochaine utilisation ;</li>
  <li><code>FAILED</code> : une requête ARP pour 10.10.10.45 est restée sans réponse. La machine est éteinte, débranchée ou n'existe pas.</li>
</ul>
<p>Ouvrir le pare-feu ne servirait à rien : sans réponse ARP, aucune trame ne peut même être adressée à 10.10.10.45. Le problème se situe aux <strong>couches 1 ou 2</strong> (machine, câble, port, VLAN), pas dans un filtrage. Un pare-feu qui bloquerait le ping laisserait en revanche une entrée avec une adresse MAC dans la table.</p>
<p><strong>Erreurs fréquentes</strong> : croire que le poste demande par ARP l'adresse MAC du serveur distant ou du site Internet ; penser que chaque connexion déclenche une requête ARP, alors que le cache l'évite ; confondre <code>STALE</code> (encore utilisable) avec <code>FAILED</code> (aucune réponse).</p>`
    },
    {
      titre: "Diagnostiquer un défaut de duplex",
      niveau: 2,
      enonce: `
<p>Le poste du quai, branché sur le port <code>Gi1/0/7</code> de <code>SW-SIE-03</code>, transfère ses fichiers très lentement et de façon irrégulière, alors que le ping fonctionne. Un ancien technicien avait « optimisé » ce port. Vous relevez :</p>
<pre class="terminal">SW-SIE-03# show interfaces GigabitEthernet1/0/7
GigabitEthernet1/0/7 is up, line protocol is up (connected)
  [...]
  Full-duplex, 100Mb/s, media type is 10/100/1000BaseTX
  [...]
     3518 input errors, 3402 CRC, 0 frame, 0 overrun, 0 ignored
     [...]
     0 output errors, 0 collisions, 0 interface resets</pre>
<pre class="terminal">PS&gt; Get-NetAdapter -Name Ethernet | Select-Object Name, Status, LinkSpeed, FullDuplex

Name     Status LinkSpeed FullDuplex
----     ------ --------- ----------
Ethernet Up     100 Mbps       False</pre>
<ol>
  <li>Quel est le mode de chaque côté du lien ? Comment en est-on arrivé là ?</li>
  <li>Pourquoi le commutateur compte-t-il des erreurs CRC ? Quel compteur augmenterait du côté du poste, s'il était visible ?</li>
  <li>Pourquoi le ping passe-t-il alors que les transferts sont lents ?</li>
  <li>Quelle correction appliquez-vous, et comment vérifiez-vous qu'elle a fonctionné ?</li>
</ol>`,
      correction: `
<ol>
  <li>Le commutateur est forcé en <strong>100 Mbit/s, duplex intégral</strong> ; le poste est en <strong>semi-duplex</strong> (<code>FullDuplex False</code>) à 100 Mbit/s. Le côté resté en automatique ne reçoit plus d'annonce de duplex de la part du côté forcé : il détecte la vitesse, mais se replie par prudence en semi-duplex. C'est le <strong>défaut de duplex</strong> décrit dans le cours.</li>
  <li>Le poste, en semi-duplex, interrompt ses émissions dès qu'il reçoit des données (il croit à une collision) : le commutateur reçoit alors des trames tronquées ou abîmées, qu'il compte comme erreurs CRC (et souvent comme trames trop courtes, <em>runts</em>). Côté semi-duplex, ce sont les <strong>collisions tardives</strong> (<em>late collisions</em>) qui augmentent.</li>
  <li>Le ping échange de petits paquets espacés : les deux côtés émettent rarement en même temps. Un transfert de fichier fait circuler des données dans les deux sens en continu (données et acquittements) : les « collisions » et les trames abîmées se multiplient, et les retransmissions effondrent le débit.</li>
  <li>Laisser l'<strong>autonégociation des deux côtés</strong> : remettre le port du commutateur en automatique (sur Cisco IOS, <code>speed auto</code> et <code>duplex auto</code> dans la configuration de l'interface, syntaxe détaillée en m07-c02), et vérifier que la carte du poste est elle aussi en automatique. Vérification : <code>show interfaces</code> doit afficher <code>Full-duplex, 1000Mb/s</code> et des compteurs d'erreurs qui n'augmentent plus (on peut les remettre à zéro avant le test) ; côté poste, <code>LinkSpeed 1 Gbps</code> et <code>FullDuplex True</code>. Refaire enfin un transfert pour mesurer le gain.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : changer le câble (le lien monte, et les erreurs viennent de la configuration) ; forcer aussi le poste en 100 Mbit/s duplex intégral, ce qui supprime le défaut mais bride un poste capable de 1 Gbit/s, alors que l'autonégociation est obligatoire en 1000BASE-T ; croire que les collisions existent encore sur un lien en duplex intégral sain.</p>`
    },
    {
      titre: "Conflit d'adresse ou empoisonnement ARP ?",
      niveau: 3,
      enonce: `
<p>Partie A. Deux signalements arrivent le même matin. Pour chacun, analysez les relevés, posez un diagnostic argumenté et proposez la conduite à tenir.</p>
<p><strong>Signalement 1</strong> : un poste du service Commercial, 10.10.20.150 (attribuée par DHCP), perd le réseau quelques minutes plusieurs fois par jour. Depuis un autre poste, à deux instants différents :</p>
<pre class="terminal">10:02  10.10.20.150          3c-52-82-44-10-9e     dynamique
10:17  10.10.20.150          a4-14-37-2c-81-05     dynamique</pre>
<p>Wireshark signale : <code>duplicate use of 10.10.20.150 detected!</code>. L'OUI <code>a4-14-37</code> correspond à un fabricant de caméras de surveillance.</p>
<p><strong>Signalement 2</strong> : plusieurs postes du VLAN 20 ont des lenteurs. Sur trois postes différents, <code>arp -a</code> affiche :</p>
<pre class="terminal">  10.10.20.188          3c-52-82-7a-21-c4     dynamique
  10.10.20.254          3c-52-82-7a-21-c4     dynamique</pre>
<p>L'adresse MAC réelle de la passerelle est <code>00-1a-2b-3c-4d-5e</code>. Une capture montre, toutes les deux secondes, une trame <code>ARP</code> de <code>3c:52:82:7a:21:c4</code> : <code>10.10.20.254 is at 3c:52:82:7a:21:c4</code>, qu'aucune requête n'a précédée.</p>
<p>Partie B. Lors du remplacement de <code>FW-SIE-01</code> à 6 h 00 (cas réel du cours), le routeur de l'opérateur avait rafraîchi pour la dernière fois son entrée ARP pour 203.0.113.11 à 5 h 58. Si personne n'était intervenu, à quelle heure au plus tard le VPN des télétravailleurs serait-il revenu de lui-même ? Quelle étape de procédure évite cette attente ?</p>`,
      correction: `
<p><strong>Signalement 1 : conflit d'adresses IP.</strong> Une même adresse IP est associée tour à tour à deux adresses MAC : celle d'un poste (OUI identique à celui des autres postes du parc) et celle d'une caméra. Chaque fois que l'un ou l'autre s'annonce, les voisins mettent leur cache à jour et le trafic part vers le mauvais appareil. Hypothèse la plus probable : une caméra installée avec une adresse fixe 10.10.20.150, au milieu de la plage DHCP (10.10.20.100 à 10.10.20.200). Conduite à tenir : localiser la caméra (sur le commutateur, le port où son adresse MAC est apprise), lui attribuer une adresse hors de la plage distribuée, la documenter dans le plan d'adressage (voir m06-c04 et m09-c05), puis vérifier que les caches redeviennent stables.</p>
<p><strong>Signalement 2 : empoisonnement ARP probable.</strong> L'adresse IP de la passerelle est associée, sur plusieurs postes, à la MAC d'un poste ordinaire (10.10.20.188) ; cette MAC envoie à intervalle régulier des réponses ARP que personne n'a demandées. Ce n'est pas un conflit accidentel : c'est la signature d'une attaque de l'homme du milieu, qui détourne vers ce poste le trafic sortant des victimes (d'où les lenteurs, le trafic étant relayé). Conduite à tenir :</p>
<ul>
  <li>traiter l'événement comme un <strong>incident de sécurité</strong> : prévenir immédiatement le responsable informatique ou le responsable de la sécurité ;</li>
  <li>conserver les preuves (fichier de capture, tables ARP horodatées) ;</li>
  <li>sur décision du responsable, isoler le poste en cause (désactivation de son port sur le commutateur) ; ne jamais « répliquer » par des messages ARP de son côté ;</li>
  <li>vider ensuite les caches ARP des postes touchés (<code>arp -d *</code>) et vérifier qu'ils retrouvent <code>00-1a-2b-3c-4d-5e</code> ;</li>
  <li>à moyen terme : surveillance DHCP et inspection ARP dynamique (DAI) sur les commutateurs (voir m07-c05), 802.1X pour empêcher un appareil inconnu de se raccorder, et chiffrement généralisé (HTTPS, SMB chiffré), qui rend le trafic détourné illisible.</li>
</ul>
<p>Critères de distinction : dans un conflit, deux appareils légitimes revendiquent chacun <em>leur</em> adresse, sans régularité ; dans un empoisonnement, une machine revendique l'adresse <em>d'une autre</em> (souvent la passerelle), par des réponses non sollicitées répétées, et sa MAC apparaît pour deux adresses IP.</p>
<p><strong>Partie B.</strong> Les entrées ARP des routeurs Cisco vivent 4 heures par défaut : l'entrée rafraîchie à 5 h 58 aurait expiré au plus tard à <strong>9 h 58</strong>. Le routeur aurait alors émis une nouvelle requête ARP, à laquelle le nouveau pare-feu aurait répondu. L'étape de procédure qui évite cette attente : faire émettre par le nouvel équipement un <strong>ARP gratuit pour chacune de ses adresses</strong> (principale et publiées), puis vérifier les caches ARP des voisins.</p>
<p><strong>Erreurs fréquentes</strong> : traiter le signalement 2 comme un simple conflit d'adresses et le « corriger » sans alerter ; débrancher le poste suspect sans conserver de trace ; croire que l'empoisonnement pourrait venir d'Internet (il ne fonctionne qu'à l'intérieur d'un même domaine de diffusion) ; oublier que l'ARP gratuit d'un équipement ne concerne que les adresses qu'il annonce.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Dans une trame Ethernet II, quel champ vient en premier après le préambule et le SFD ?", choix: ["L'adresse MAC source", "Le champ EtherType", "L'adresse MAC de destination", "Le FCS"], bonne: 2, explication: "L'adresse de destination est placée en tête pour qu'une carte ou un commutateur sache dès les premiers octets si la trame le concerne ou vers quel port l'envoyer. Viennent ensuite la MAC source, l'EtherType, les données et, en fin de trame, le FCS." },
      { q: "Quel protocole une trame dont l'EtherType vaut 0x0806 transporte-t-elle ?", choix: ["ARP", "IPv4", "IPv6", "Une étiquette de VLAN 802.1Q"], bonne: 0, explication: "0x0806 désigne ARP. IPv4 correspond à 0x0800, IPv6 à 0x86DD et l'étiquette de VLAN 802.1Q à 0x8100." },
      { q: "Une trame doit transporter un message de 28 octets. Que fait l'émetteur ?", choix: ["Il refuse de l'émettre car elle est trop courte", "Il la fusionne avec la trame suivante", "Il l'envoie telle quelle, à 46 octets FCS compris", "Il ajoute du bourrage jusqu'à 64 octets"], bonne: 3, explication: "Les données d'une trame comptent au moins 46 octets : en dessous, l'émetteur complète par du bourrage pour atteindre 64 octets FCS compris. La trame n'est ni refusée ni fusionnée, et une trame de moins de 64 octets serait un « runt », signe d'anomalie." },
      { q: "Que représentent les trois premiers octets d'une adresse MAC universelle ?", choix: ["Le numéro de série unique de la carte réseau", "L'OUI du fabricant", "Le numéro du VLAN auquel appartient la carte", "L'adresse IP de la machine, codée en hexadécimal"], bonne: 1, explication: "Une adresse MAC de 48 bits combine l'OUI (3 octets, attribué par l'IEEE à un fabricant) et 3 octets attribués par le fabricant à chaque carte. Elle ne contient ni numéro de VLAN ni adresse IP." },
      { q: "Le smartphone d'un commercial se connecte au Wi-Fi avec l'adresse da:a1:19:7c:e3:42. De quel type d'adresse s'agit-il ?", choix: ["Une adresse multicast IPv4 réservée aux smartphones", "Une adresse de diffusion vers tous les points d'accès", "Une adresse unicast locale (aléatoire)", "Une adresse universelle gravée par le fabricant"], bonne: 2, explication: "Le deuxième chiffre hexadécimal, A, est pair : l'adresse est unicast ; c'est aussi 2, 6, A ou E, donc le bit U/L vaut 1 : adresse administrée localement, comme les adresses aléatoires du Wi-Fi. Une adresse multicast IPv4 commence par 01:00:5E et la diffusion vaut FF:FF:FF:FF:FF:FF." },
      { q: "La réservation DHCP d'un smartphone, faite à partir de l'adresse MAC inscrite sur son étiquette, ne fonctionne pas. Quelle cause recherchez-vous d'abord ?", choix: ["Une adresse MAC aléatoire", "Le serveur DHCP ne sait pas attribuer d'adresse aux smartphones", "Le point d'accès bloque les adresses MAC dont le dernier chiffre est impair", "La carte Wi-Fi du téléphone est défectueuse et change d'adresse"], bonne: 0, explication: "Android et iOS utilisent par défaut une adresse différente pour chaque réseau Wi-Fi : l'adresse vue par le serveur DHCP n'est pas celle de l'étiquette. On désactive l'option pour ce réseau, idéalement par la gestion centralisée des terminaux. Les autres propositions ne correspondent à aucun mécanisme réel." },
      { q: "Dans la table ARP de la passerelle, une adresse MAC commence par 08:00:27. Qu'en déduisez-vous ?", choix: ["Il s'agit d'un équipement Cisco", "Il s'agit d'une adresse de diffusion", "Il s'agit d'une adresse aléatoire de smartphone", "Il s'agit d'une machine virtuelle VirtualBox"], bonne: 3, explication: "08:00:27 est le préfixe par défaut des cartes virtuelles de VirtualBox (Hyper-V utilise 00:15:5D, VMware 00:50:56 ou 00:0C:29). Le deuxième chiffre 8 est pair et n'est ni 2, 6, A ni E : unicast universelle, ni diffusion ni adresse aléatoire." },
      { q: "Un port de commutateur est forcé en 100 Mbit/s duplex intégral ; le poste en face est resté en automatique. Que constatez-vous ?", choix: ["Le lien ne monte pas du tout, faute d'accord entre les deux côtés", "Le poste se replie en semi-duplex", "Le lien monte en 1 Gbit/s duplex intégral grâce au côté automatique", "Aucun effet, l'autonégociation corrige d'elle-même l'erreur de réglage"], bonne: 1, explication: "Le côté automatique ne reçoit plus d'annonce de duplex : il détecte la vitesse mais se replie en semi-duplex. Le lien monte et le ping passe, mais les transferts sont lents, avec erreurs CRC côté duplex intégral et collisions tardives côté semi-duplex. Le lien ne peut pas monter en 1 Gbit/s puisqu'un côté est forcé à 100." },
      { q: "Que devient CSMA/CD sur un port de commutateur en duplex intégral ?", choix: ["Il détecte davantage de collisions qu'avec un concentrateur", "Il est remplacé par le FCS", "Il est désactivé : aucune collision n'est possible", "Il est obligatoire à partir de 10 Gbit/s"], bonne: 2, explication: "En duplex intégral, chaque sens dispose de son propre canal et le port n'est relié qu'à une seule machine : il n'y a plus personne avec qui entrer en collision, CSMA/CD est désactivé. Le FCS détecte les erreurs, sans rapport avec l'accès au support ; à partir de 10 Gbit/s, le semi-duplex n'est même plus prévu." },
      { q: "PC-SIE-012 (10.10.20.117/24, passerelle 10.10.20.254) doit joindre SRV-LNX01 en 10.10.10.30. Pour quelle adresse IP émet-il une requête ARP ?", choix: ["10.10.20.254, sa passerelle", "10.10.10.30, le serveur", "10.10.10.254, la passerelle du VLAN des serveurs", "Aucune : ARP n'est utilisé que sur Internet"], bonne: 0, explication: "La destination est dans un autre réseau : le poste cherche la MAC de sa propre passerelle. Il ne demande jamais la MAC d'une machine distante, personne ne lui répondrait ; 10.10.10.254 n'est pas dans son réseau, et ARP ne fonctionne qu'à l'intérieur d'un réseau local." },
      { q: "Comment la requête et la réponse ARP sont-elles envoyées ?", choix: ["Les deux en diffusion", "Les deux en unicast", "La requête en unicast, la réponse en diffusion", "La requête en diffusion, la réponse en unicast"], bonne: 3, explication: "Le demandeur ignore la MAC recherchée : sa requête part en diffusion vers ff:ff:ff:ff:ff:ff. Seule la machine concernée répond, directement au demandeur, en unicast, puisqu'elle connaît sa MAC grâce à la requête." },
      { q: "Un ping vers 10.10.10.45, dans le même réseau, échoue et ip neigh affiche « 10.10.10.45 dev enp0s3 FAILED ». Que concluez-vous ?", choix: ["Un pare-feu bloque le ping sur la machine 10.10.10.45", "Aucune réponse en couche 2", "Le DNS ne connaît pas cette adresse et refuse de la résoudre", "La passerelle du réseau est en panne"], bonne: 1, explication: "FAILED signifie qu'aucune réponse ARP n'est revenue : le problème se situe aux couches 1 ou 2. Un pare-feu qui bloquerait le ping laisserait une entrée avec une adresse MAC ; aucun nom n'est en jeu, et la passerelle n'intervient pas dans le même réseau." },
      { q: "Le pare-feu de secours d'un cluster reprend l'adresse IP du pare-feu principal tombé en panne. Que doit-il émettre pour que le basculement soit immédiat ?", choix: ["Une requête DHCP", "Un ping vers chaque poste", "Un ARP gratuit pour l'adresse reprise", "Un message ICMP de redirection"], bonne: 2, explication: "L'ARP gratuit annonce spontanément la nouvelle correspondance entre l'adresse IP et la MAC du pare-feu de secours : les voisins mettent à jour leur cache sans attendre son expiration. DHCP, ping et ICMP ne modifient pas les caches ARP des voisins." },
      { q: "Sur plusieurs postes, arp -a associe l'adresse de la passerelle à la MAC d'un poste ordinaire du même VLAN, qui envoie sans cesse des réponses ARP non sollicitées. Que faites-vous ?", choix: ["Vous ajoutez une seconde passerelle pour répartir la charge", "Vous changez l'adresse IP de la passerelle", "Vous envoyez vous-même de fausses réponses ARP pour rétablir la situation", "Vous traitez un incident de sécurité"], bonne: 3, explication: "C'est la signature d'un empoisonnement ARP (attaque de l'homme du milieu). On conserve les preuves, on alerte et on isole le poste sur décision du responsable ; riposter par des messages ARP est à proscrire. Changer l'adresse de la passerelle ou en ajouter une ne règle rien : l'attaquant revendiquerait la nouvelle." },
      { q: "Quelle protection, configurée sur les commutateurs administrables, rejette les messages ARP incohérents ?", choix: ["L'autonégociation de la vitesse et du duplex", "L'inspection ARP dynamique", "Le filtrage des adresses MAC dont le deuxième chiffre est impair", "La réduction de la durée du cache ARP à 4 heures"], bonne: 1, explication: "La surveillance DHCP apprend quelle adresse IP a été attribuée sur quel port, et l'inspection ARP dynamique rejette les messages ARP qui contredisent cette table. L'autonégociation règle vitesse et duplex, le filtrage « impair » n'existe pas, et 4 heures est déjà la valeur par défaut chez Cisco, sans effet protecteur." }
    ]
  },
  tp: {
    titre: "Observer Ethernet, les adresses MAC et ARP",
    duree: "1 h 30",
    objectif: "Relever et analyser les adresses MAC et le duplex de deux machines, lire et vider les caches ARP sous Windows et Linux, capturer et décoder un échange ARP avec Wireshark et tcpdump, et observer les annonces ARP d'une interface qui s'active.",
    materiel: [
      "VirtualBox 7 sur votre poste",
      "La VM Debian 13 SRV-LNX01 (10.10.10.30/24) avec tcpdump, et le paquet ethtool installé pendant une phase en mode NAT",
      "La VM Windows 11 PC-SIE-012 (10.10.10.117/24) avec Wireshark et Npcap (TP de m05-c03)",
      "Réseau interne VirtualBox LAB"
    ],
    etapes: [
      { titre: "Relever les adresses MAC et le duplex", html: `
<p>Sur PC-SIE-012 :</p>
<pre><code class="lang-powershell">Get-NetAdapter | Select-Object Name, Status, LinkSpeed, FullDuplex, MacAddress
getmac /v</code></pre>
<p>Sur SRV-LNX01 (si <code>ethtool</code> manque, installez-le avec <code>sudo apt install -y ethtool</code> pendant une phase en mode NAT) :</p>
<pre><code class="lang-bash">ip -br link
sudo ethtool enp0s3 | grep -E "Speed|Duplex|Auto-negotiation"</code></pre>
<p>Pour chaque adresse MAC relevée : écrivez-la dans les trois notations (Windows, Linux, Cisco), convertissez le premier octet en binaire et déterminez les bits I/G et U/L. Les deux adresses doivent commencer par <code>08:00:27</code>, préfixe de VirtualBox. Relevez aussi la vitesse et le duplex négociés (<code>Full</code> attendu).</p>` },
      { titre: "Lire les caches ARP", html: `
<p>Après un ping qui garantit au moins une entrée, affichez le cache sous Windows et sous Linux :</p>
<pre><code class="lang-powershell">ping -n 1 10.10.10.30
arp -a
Get-NetNeighbor -AddressFamily IPv4</code></pre>
<pre><code class="lang-bash">ip neigh</code></pre>
<p>Classez chaque entrée de la sortie Windows : dynamique (apprise par ARP) ou statique (calculée par le système : diffusion du réseau, multicast). Repérez les adresses commençant par <code>01-00-5e</code> et expliquez-les. Côté Linux, notez l'état de l'entrée de 10.10.10.117 : le serveur a appris l'adresse du poste grâce à la requête reçue, sans avoir rien demandé.</p>` },
      { titre: "Capturer un échange ARP dans Wireshark", html: `
<p>Sur PC-SIE-012, lancez une capture Wireshark sur l'interface <em>Ethernet</em> avec le filtre d'affichage <code>arp</code>. Dans un PowerShell lancé en administrateur, videz le cache puis provoquez une résolution :</p>
<pre><code class="lang-powershell">arp -d *
ping -n 1 10.10.10.30</code></pre>
<p>Vous devez voir deux trames : <code>Who has 10.10.10.30? Tell 10.10.10.117</code> vers <code>Broadcast</code>, puis <code>10.10.10.30 is at 08:00:27:…</code>. Dépliez chacune et relevez : adresses MAC de la trame, EtherType, code d'opération (<code>request (1)</code> ou <code>reply (2)</code>), adresses de l'émetteur et de la cible. Notez la longueur des deux trames et justifiez-la (42 octets pour la requête capturée à l'émission, 60 octets pour la réponse reçue, bourrage compris).</p>` },
      { titre: "Observer la même scène depuis le serveur", html: `
<p>Sur SRV-LNX01, videz le cache et lancez tcpdump sur ARP ; puis, depuis le poste, relancez <code>arp -d *</code> et <code>ping -n 1 10.10.10.30</code> :</p>
<pre><code class="lang-bash">sudo ip neigh flush dev enp0s3
sudo tcpdump -i enp0s3 -n -c 4 arp</code></pre>
<pre class="terminal">tcpdump: verbose output suppressed, use -v[v]... for full protocol decode
listening on enp0s3, link-type EN10MB (Ethernet), snapshot length 262144 bytes
10:14:02.118204 ARP, Request who-has 10.10.10.30 tell 10.10.10.117, length 46
10:14:02.118241 ARP, Reply 10.10.10.30 is-at 08:00:27:5d:1c:3a, length 28</pre>
<p>Cette sortie est représentative : horaires et adresses varient. Expliquez les longueurs : tcpdump indique ici la longueur du contenu de la trame, 46 octets pour la requête reçue (28 octets d'ARP et 18 de bourrage), 28 pour la réponse émise par le serveur, avant bourrage. Arrêtez tcpdump avec <kbd>Ctrl</kbd>+<kbd>C</kbd> s'il attend encore des trames.</p>` },
      { titre: "Suivre les états d'une entrée de voisinage", html: `
<p>Sur SRV-LNX01, observez l'évolution de l'entrée du poste, puis provoquez une résolution impossible vers une adresse inutilisée du réseau :</p>
<pre><code class="lang-bash">ip neigh show 10.10.10.117
sleep 60 ; ip neigh show 10.10.10.117
ping -c 2 -W 1 10.10.10.45
ip neigh show 10.10.10.45</code></pre>
<p>Attendu : l'entrée est passée de <code>REACHABLE</code> à <code>STALE</code> pendant la minute d'attente (au bout d'une trentaine de secondes sans confirmation, comme l'indique le cours) ; pour 10.10.10.45, le ping échoue et l'entrée finit en <code>FAILED</code> (ou <code>INCOMPLETE</code> pendant la résolution). Rédigez la conclusion de diagnostic : panne de couche 1 ou 2, pas de pare-feu en cause. Sur le poste, <code>Get-NetNeighbor -IPAddress 10.10.10.45</code> après un ping montre l'état équivalent sous Windows.</p>` },
      { titre: "Observer les annonces ARP d'une interface qui s'active", html: `
<p>Sur SRV-LNX01, relancez <code>sudo tcpdump -i enp0s3 -n arp</code>. Sur PC-SIE-012, en administrateur, désactivez puis réactivez la carte :</p>
<pre><code class="lang-powershell">Disable-NetAdapter -Name "Ethernet" -Confirm:$false
Start-Sleep -Seconds 5
Enable-NetAdapter -Name "Ethernet"</code></pre>
<p>Vous devriez voir passer des messages ARP émis spontanément par le poste à propos de sa propre adresse : des sondes dont l'adresse IP d'émetteur vaut <code>0.0.0.0</code>, qui vérifient que personne n'utilise déjà 10.10.10.117, puis une annonce (ARP gratuit). Le nombre et l'ordre exacts des messages dépendent de la version de Windows. Reliez chacun aux usages de l'ARP gratuit vus dans le cours (annonce, détection de conflit).</p>` },
      { titre: "Montrer qu'une adresse MAC n'est pas une preuve d'identité", html: `
<p>Sur SRV-LNX01, notez l'adresse MAC actuelle, puis remplacez-la temporairement par une adresse administrée localement :</p>
<pre><code class="lang-bash">ip -br link show enp0s3
sudo ip link set dev enp0s3 down
sudo ip link set dev enp0s3 address 02:00:00:00:00:30
sudo ip link set dev enp0s3 up
ip -br link show enp0s3
ip -br addr show enp0s3</code></pre>
<p>Si l'adresse IP a disparu, rajoutez-la avec <code>sudo ip addr add 10.10.10.30/24 dev enp0s3</code>. Sur le poste, videz le cache (<code>arp -d *</code>), refaites un ping et affichez <code>arp -a</code> : l'adresse 10.10.10.30 est désormais associée à <code>02-00-00-00-00-30</code>. Analysez le premier octet (bit U/L à 1) et concluez sur la valeur d'un filtrage par adresse MAC. Rétablissez enfin l'adresse d'origine avec la même suite de commandes, ou redémarrez la VM (la modification n'est pas permanente).</p>` },
      { titre: "Rédiger la fiche de synthèse", html: `
<p>Rassemblez : le tableau d'analyse des adresses MAC (notations, bits I/G et U/L, OUI) ; la vitesse et le duplex des deux machines ; le décodage champ par champ de la requête et de la réponse ARP avec la justification des longueurs ; la chronologie des états de voisinage ; les messages observés à l'activation de la carte ; la conclusion sur le filtrage par adresse MAC.</p>` }
    ],
    verification: [
      "Les deux adresses MAC sont écrites dans les trois notations et leurs bits I/G et U/L sont justifiés en binaire",
      "La capture Wireshark montre une requête ARP en diffusion de 42 octets et une réponse unicast de 60 octets, et chaque champ est décodé",
      "Le serveur possède une entrée pour 10.10.10.117 apprise à partir de la requête reçue",
      "L'entrée de 10.10.10.45 finit en FAILED et la conclusion attribue la panne aux couches 1 ou 2",
      "Après le changement d'adresse MAC, arp -a sur le poste associe 10.10.10.30 à 02-00-00-00-00-30, puis l'adresse d'origine est rétablie"
    ],
    pourAllerPlusLoin: `
<p>Dans Wireshark, ouvrez <em>Statistiques</em> &gt; <em>Points de terminaison</em> (onglet Ethernet) sur une capture de votre réseau domestique ou de votre établissement, avec l'accord de son responsable, et cochez la résolution des noms de fabricants : identifiez chaque appareil grâce à son OUI et repérez les adresses administrées localement (téléphones en adresse aléatoire). Puis lisez dans le chapitre m07-c05 comment la sécurité des ports, la surveillance DHCP et l'inspection ARP dynamique protègent un commutateur, sans jamais reproduire d'attaque hors d'un laboratoire autorisé.</p>`
  }
});

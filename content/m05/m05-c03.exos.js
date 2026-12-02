COURSE.registerExos({
  id: "m05-c03",
  exercices: [
    {
      titre: "Ranger les protocoles dans les couches TCP/IP",
      niveau: 1,
      enonce: `
<ol>
  <li>Citez les quatre couches du modèle TCP/IP, de bas en haut, et indiquez pour chacune la ou les couches OSI correspondantes.</li>
  <li>Classez dans ces quatre couches : <code>DNS</code>, <code>Ethernet</code>, <code>TCP</code>, <code>ICMP</code>, <code>HTTP</code>, <code>ARP</code>, <code>IPv6</code>, <code>DHCP</code>, <code>UDP</code>, <code>SSH</code>, <code>Wi-Fi</code>, <code>IPv4</code>.</li>
  <li>Complétez les phrases « X voyage dans Y » pour : HTTP, DNS (cas courant), ICMP, ARP.</li>
  <li>Un collègue affirme : « le ping vers SRV-LNX01 répond, donc l'application web sur le port 80 est forcément joignable ». Que lui répondez-vous ?</li>
</ol>`,
      correction: `
<ol>
  <li>
    <table>
      <thead><tr><th>Couche TCP/IP</th><th>Couches OSI</th></tr></thead>
      <tbody>
        <tr><td>Accès réseau</td><td>1 Physique et 2 Liaison</td></tr>
        <tr><td>Internet</td><td>3 Réseau</td></tr>
        <tr><td>Transport</td><td>4 Transport</td></tr>
        <tr><td>Application</td><td>5 Session, 6 Présentation et 7 Application</td></tr>
      </tbody>
    </table>
  </li>
  <li>Application : DNS, HTTP, DHCP, SSH. Transport : TCP, UDP. Internet : IPv4, IPv6, ICMP. Accès réseau : Ethernet, Wi-Fi, ARP.</li>
  <li>HTTP voyage dans <strong>TCP</strong> ; DNS voyage le plus souvent dans <strong>UDP</strong> (et dans TCP pour les réponses volumineuses) ; ICMP voyage directement dans des <strong>paquets IP</strong>, sans TCP ni UDP ; ARP voyage directement dans des <strong>trames Ethernet</strong>, sans IP.</li>
  <li>Le ping utilise ICMP, porté directement par IP : sa réussite prouve que la couche Internet fonctionne entre les deux machines, rien de plus. Il ne dit rien du port 80 : le service web peut être arrêté, ou le port filtré par un pare-feu. Il faut un test de couche transport (une connexion au port 80) pour conclure.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : placer ICMP en couche transport parce qu'il « transporte » des messages de diagnostic ; placer ARP en couche Internet parce qu'il manipule des adresses IP (le cours le range en accès réseau, car il ne passe pas par IP) ; oublier que la couche application de TCP/IP absorbe aussi les fonctions de session et de présentation.</p>`
    },
    {
      titre: "Calculer les tailles à chaque étape de l'encapsulation",
      niveau: 2,
      enonce: `
<p>Depuis <code>PC-SIE-012</code>, une responsable envoie au serveur <code>SRV-LNX01</code> un formulaire de saisie des tournées : la requête HTTP (en-têtes et contenu) représente <strong>3 000 octets</strong>. La MTU est de 1 500 octets ; les en-têtes IP et TCP n'ont pas d'options.</p>
<ol>
  <li>Quelle est la MSS ? En combien de segments TCP la requête est-elle découpée, et combien d'octets de données porte chacun ?</li>
  <li>Pour chaque segment, calculez la taille du segment, du paquet IP, de la trame Ethernet complète (FCS compris) et la longueur affichée par Wireshark.</li>
  <li>En comptant le préambule (8 octets) et le silence entre trames (12 octets), combien d'octets occupent le câble pour transporter ces 3 000 octets utiles ? Quelle est l'efficacité ?</li>
  <li>Reprenez la question 1 si TCP ajoute 12 octets d'options d'horodatage à chaque segment, comme c'est fréquent sous Linux.</li>
</ol>`,
      correction: `
<ol>
  <li>MSS = 1 500 − 20 (IP) − 20 (TCP) = <strong>1 460 octets</strong>. 3 000 = 1 460 + 1 460 + 80 : <strong>trois segments</strong>, de 1 460, 1 460 et 80 octets de données.</li>
  <li>
    <table>
      <thead><tr><th>Segment</th><th>Données</th><th>Segment TCP (+20)</th><th>Paquet IP (+20)</th><th>Trame (+14 +4)</th><th>Longueur Wireshark (sans FCS)</th></tr></thead>
      <tbody>
        <tr><td>1</td><td>1 460</td><td>1 480</td><td>1 500</td><td>1 518</td><td>1 514</td></tr>
        <tr><td>2</td><td>1 460</td><td>1 480</td><td>1 500</td><td>1 518</td><td>1 514</td></tr>
        <tr><td>3</td><td>80</td><td>100</td><td>120</td><td>138</td><td>134</td></tr>
      </tbody>
    </table>
    <p>Les deux premiers paquets atteignent exactement la MTU de 1 500 octets. Wireshark affiche 4 octets de moins que la trame réelle, car la carte réseau calcule et vérifie le FCS sans le transmettre au système.</p>
  </li>
  <li>Chaque trame occupe en plus 20 octets sur le câble : 1 538 + 1 538 + 158 = <strong>3 234 octets</strong>. Efficacité : 3 000 / 3 234 ≈ <strong>92,8 %</strong>. C'est moins que les 94,9 % d'une trame pleine, parce que le dernier petit segment paie les mêmes en-têtes pour seulement 80 octets utiles.</li>
  <li>Avec 12 octets d'options, la charge utile maximale tombe à 1 500 − 20 − 32 = <strong>1 448 octets</strong> ; 3 000 = 1 448 + 1 448 + 104, toujours trois segments, et les trames pleines restent à 1 514 octets dans Wireshark, puisque le paquet IP reste limité à 1 500 octets.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : appliquer la MTU à la trame entière (1 500 octets de trame au lieu de 1 500 octets de paquet) ; oublier le FCS dans la taille réelle ou, au contraire, le chercher dans Wireshark ; compter le préambule dans la taille de la trame (il appartient à la couche physique).</p>`
    },
    {
      titre: "Ce que modifie un routeur : adresses et TTL",
      niveau: 2,
      enonce: `
<ol>
  <li>Un paquet envoyé par <code>PC-SIE-012</code> (Windows 11) traverse la passerelle 10.10.20.254 pour atteindre <code>SRV-LNX01</code>. Complétez pour les deux trames (avant et après la passerelle) : MAC source, MAC destination, IP source, IP destination, TTL, ports TCP. Précisez quelles opérations la passerelle effectue, dans l'ordre.</li>
  <li>Combien de routeurs ont été traversés dans chacun des cas suivants ? Justifiez à partir des valeurs initiales de TTL du cours.
    <ul>
      <li>a) <code>SRV-LNX01</code> (Debian) répond au ping du poste avec <code>TTL=63</code>.</li>
      <li>b) <code>SRV-FIC01</code> (Windows Server) répond à un poste de l'agence de Grenoble avec <code>TTL=126</code>.</li>
      <li>c) Un serveur Linux sur Internet répond avec <code>TTL=52</code>.</li>
      <li>d) Un serveur Windows sur Internet répond avec <code>TTL=115</code>.</li>
    </ul>
  </li>
  <li>Pourquoi le TTL existe-t-il ? Que se passe-t-il quand il atteint 0 ?</li>
</ol>`,
      correction: `
<ol>
  <li>
    <table>
      <thead><tr><th>Champ</th><th>Trame 1 (VLAN 20)</th><th>Trame 2 (VLAN 10)</th></tr></thead>
      <tbody>
        <tr><td>MAC source</td><td>PC-SIE-012</td><td>Passerelle (interface du VLAN 10)</td></tr>
        <tr><td>MAC destination</td><td>Passerelle (interface du VLAN 20)</td><td>SRV-LNX01</td></tr>
        <tr><td>IP source</td><td>10.10.20.117</td><td>10.10.20.117</td></tr>
        <tr><td>IP destination</td><td>10.10.10.30</td><td>10.10.10.30</td></tr>
        <tr><td>TTL</td><td>128</td><td>127</td></tr>
        <tr><td>Ports TCP</td><td>51744 vers 80</td><td>51744 vers 80</td></tr>
      </tbody>
    </table>
    <p>Opérations de la passerelle : (1) vérifier le FCS, puis retirer l'en-tête et la fin de la trame Ethernet ; (2) lire l'adresse IP de destination et consulter la table de routage (le réseau 10.10.10.0/24 est directement raccordé) ; (3) décrémenter le TTL et recalculer la somme de contrôle de l'en-tête IP ; (4) construire une nouvelle trame avec ses propres adresses MAC et un nouveau FCS.</p>
  </li>
  <li>
    <ul>
      <li>a) Linux part de 64 : 64 − 63 = <strong>1 routeur</strong> (la passerelle entre les VLAN).</li>
      <li>b) Windows part de 128 : 128 − 126 = <strong>2 routeurs</strong>.</li>
      <li>c) 64 − 52 = <strong>12 routeurs</strong>.</li>
      <li>d) 128 − 115 = <strong>13 routeurs</strong>. Le piège serait de partir de 64 : une valeur supérieure à 64 ne peut venir que d'un TTL initial plus grand.</li>
    </ul>
  </li>
  <li>Le TTL fait disparaître un paquet égaré dans une boucle de routage : chaque routeur le décrémente de 1, et le paquet est détruit quand il atteint 0, au lieu de circuler indéfiniment et de saturer le réseau.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : croire que l'adresse IP source devient celle de la passerelle (cela n'arrive qu'avec une traduction d'adresses, voir m06-c05) ; penser que le commutateur décrémente aussi le TTL (il ne lit pas l'en-tête IP) ; oublier que la somme de contrôle de l'en-tête IP doit être recalculée, puisque le TTL en fait partie.</p>`
    },
    {
      titre: "Analyser une capture Wireshark d'un téléchargement",
      niveau: 2,
      enonce: `
<p>Sur <code>PC-SIE-012</code>, un technicien capture le téléchargement de l'export CSV des tournées depuis <code>SRV-LNX01</code>. Voici la liste des paquets, avec le filtre <code>tcp.port == 51802</code> :</p>
<pre class="terminal">No.  Time      Source        Destination   Protocol Length Info
 21  4.310022  10.10.20.117  10.10.10.30   TCP        66   51802 → 80 [SYN] Seq=0 Win=64240 Len=0 MSS=1460 WS=256 SACK_PERM
 22  4.310419  10.10.10.30   10.10.20.117  TCP        66   80 → 51802 [SYN, ACK] Seq=0 Ack=1 Win=64240 Len=0 MSS=1460 SACK_PERM WS=128
 23  4.310497  10.10.20.117  10.10.10.30   TCP        54   51802 → 80 [ACK] Seq=1 Ack=1 Win=262656 Len=0
 24  4.310702  10.10.20.117  10.10.10.30   HTTP      512   GET /tournees/export.csv HTTP/1.1
 25  4.311144  10.10.10.30   10.10.20.117  TCP        60   80 → 51802 [ACK] Seq=1 Ack=459 Win=64128 Len=0
 26  4.318930  10.10.10.30   10.10.20.117  TCP      1514   80 → 51802 [ACK] Seq=1 Ack=459 Win=64128 Len=1460 [TCP PDU reassembled in 28]
 27  4.318934  10.10.10.30   10.10.20.117  TCP      1514   80 → 51802 [ACK] Seq=1461 Ack=459 Win=64128 Len=1460 [TCP PDU reassembled in 28]
 28  4.318936  10.10.10.30   10.10.20.117  HTTP      134   HTTP/1.1 200 OK  (text/csv)
 29  4.319012  10.10.20.117  10.10.10.30   TCP        54   51802 → 80 [ACK] Seq=459 Ack=3001 Win=262656 Len=0</pre>
<ol>
  <li>Quelle trame porte la requête HTTP ? Calculez la taille de la requête HTTP elle-même, sachant que les en-têtes IP et TCP n'ont pas d'options.</li>
  <li>La trame 25 ne contient que des en-têtes (54 octets) mais mesure 60 octets. Expliquez.</li>
  <li>Pourquoi les trames 26 et 27 mesurent-elles 1 514 octets, et pas davantage ? Combien d'octets de données TCP portent-elles ?</li>
  <li>Quelle est la taille totale de la réponse HTTP (en-têtes et fichier) envoyée par le serveur ?</li>
  <li>En dépliant la trame 24, quelle adresse MAC de destination vous attendez-vous à trouver ? Et quel TTL dans l'en-tête IP de la trame 26 ?</li>
  <li>Écrivez le filtre d'affichage qui ne montre que les paquets émis par le serveur, puis celui qui montre tout le trafic web entre ces deux machines quelle que soit la connexion.</li>
</ol>`,
      correction: `
<ol>
  <li>La trame <strong>24</strong> (<code>GET /tournees/export.csv</code>). Taille HTTP : 512 − 14 (Ethernet) − 20 (IP) − 20 (TCP) = <strong>458 octets</strong>. L'acquittement de la trame 25 le confirme indirectement : <code>Ack=459</code>, soit 1 + 458 (ce calcul est détaillé en m05-c05).</li>
  <li>Une trame Ethernet doit mesurer au moins 64 octets FCS compris, soit 60 octets sans le FCS, tel que Wireshark l'affiche. L'émetteur de cette trame, la passerelle qui la reconstruit au dernier saut, a donc ajouté <strong>6 octets de bourrage</strong> à ses 54 octets d'en-têtes. Les trames émises par le poste lui-même (23, 29) apparaissent à 54 octets, car elles sont capturées avant que la carte n'ajoute le bourrage.</li>
  <li>Le paquet IP est limité par la MTU à 1 500 octets ; avec les 14 octets d'en-tête Ethernet, la trame affichée mesure 1 514 octets (1 518 sur le câble avec le FCS). Données TCP : 1 514 − 54 = <strong>1 460 octets</strong>, c'est-à-dire la MSS annoncée dans les trames 21 et 22.</li>
  <li>Trame 28 : 134 − 54 = 80 octets. Total : 1 460 + 1 460 + 80 = <strong>3 000 octets</strong>, ce que confirme l'acquittement final <code>Ack=3001</code>. Wireshark réassemble ces trois segments et affiche la réponse HTTP complète sur la dernière trame.</li>
  <li>Le serveur est dans un autre réseau : la trame 24 est adressée à la <strong>MAC de la passerelle</strong> 10.10.20.254 (<code>00:1a:2b:3c:4d:5e</code> dans les exemples du cours), pas à celle du serveur. La trame 26 a été émise par un serveur Linux (TTL initial 64) et a traversé un routeur : <strong>TTL = 63</strong>.</li>
  <li><code>ip.src == 10.10.10.30</code> ; puis <code>ip.addr == 10.10.10.30 &amp;&amp; tcp.port == 80</code> (ou <code>ip.addr == 10.10.10.30 and tcp.port == 80</code>).</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : soustraire aussi les 4 octets du FCS, que Wireshark n'affiche pas ; prendre le bourrage pour une anomalie ; chercher la MAC du serveur dans la trame émise par le poste ; utiliser <code>ip.addr = 10.10.10.30</code> avec un seul signe égal, que Wireshark refuse (barre rouge).</p>`
    },
    {
      titre: "Diagnostiquer un trou noir de MTU sur le VPN",
      niveau: 3,
      enonce: `
<p>Un commercial en télétravail, connecté au VPN de Transports Durand, voit la page de connexion de l'application de suivi des tournées, mais la liste des tournées ne se charge jamais. Le <code>ping</code> de <code>SRV-LNX01</code> fonctionne. Depuis son portable, le technicien obtient :</p>
<pre class="terminal">ping -n 1 -f -l 1472 10.10.10.30  →  Délai d'attente de la demande dépassé.
ping -n 1 -f -l 1400 10.10.10.30  →  Délai d'attente de la demande dépassé.
ping -n 1 -f -l 1372 10.10.10.30  →  Réponse de 10.10.10.30 : octets=1372 temps=18 ms TTL=62
ping -n 1 -f -l 1373 10.10.10.30  →  Délai d'attente de la demande dépassé.</pre>
<ol>
  <li>Que signifient les options <code>-f</code> et <code>-l</code> ? Pourquoi teste-t-on d'abord 1 472 octets ?</li>
  <li>Déduisez la MTU du chemin.</li>
  <li>Expliquez pourquoi la page de connexion s'affiche alors que la liste des tournées se fige.</li>
  <li>Le poste ne reçoit aucun message d'erreur, seulement des délais dépassés. Qu'est-ce que cela révèle ? Quel message aurait-il dû recevoir ?</li>
  <li>Proposez deux corrections complémentaires et calculez la valeur de MSS à imposer.</li>
  <li>En IPv6, quel message jouerait ce rôle, et un routeur pourrait-il fragmenter le paquet ?</li>
</ol>`,
      correction: `
<ol>
  <li><code>-f</code> positionne l'indicateur DF (ne pas fragmenter) ; <code>-l</code> fixe la taille des données ICMP. 1 472 octets de données + 8 (en-tête ICMP) + 20 (en-tête IP) = 1 500 : c'est le plus gros paquet qui passe sur un chemin Ethernet standard.</li>
  <li>1 372 passe et 1 373 ne passe pas : le plus gros paquet transmis mesure 1 372 + 8 + 20 = <strong>1 400 octets</strong>. La MTU du chemin est de 1 400 octets, réduite par les en-têtes du tunnel VPN.</li>
  <li>Les petits échanges (ouverture de la connexion TCP, page de connexion légère, ping par défaut de 32 octets) tiennent dans des paquets de moins de 1 400 octets. La liste des tournées est une grosse réponse, découpée en paquets pleins de 1 500 octets : ceux-ci ne franchissent pas le tunnel et disparaissent ; TCP les retransmet, en vain, et la page se fige.</li>
  <li>Avec DF positionné, l'équipement qui ne peut pas transmettre le paquet le détruit et doit renvoyer un message ICMP « destination inaccessible, fragmentation nécessaire » (type 3, code 4) indiquant la MTU du lien suivant. Ici, rien ne revient : ces messages sont filtrés en chemin, probablement par le pare-feu <code>FW-SIE-01</code>. C'est un <strong>trou noir de MTU</strong> : la découverte de la MTU du chemin (PMTUD) ne peut pas fonctionner, et les serveurs ne réduisent jamais la taille de leurs paquets.</li>
  <li>Corrections : (1) autoriser sur <code>FW-SIE-01</code> les messages ICMP « destination inaccessible », pour que la PMTUD fonctionne ; (2) activer sur l'équipement VPN l'ajustement de la MSS (<em>MSS clamping</em>) à 1 400 − 20 − 20 = <strong>1 360 octets</strong>, pour que les connexions TCP n'envoient jamais de paquets de plus de 1 400 octets dans le tunnel. La seconde mesure protège même si un autre équipement filtre encore ICMP.</li>
  <li>En IPv6, c'est le message ICMPv6 « Packet Too Big » ; les routeurs IPv6 ne fragmentent jamais, seul l'émetteur peut le faire. Le filtrer provoquerait exactement la même panne. Rappel : IPv6 impose une MTU d'au moins 1 280 octets sur tout lien.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : conclure à une MTU de 1 372 en oubliant les 28 octets d'en-têtes ICMP et IP ; « corriger » en bloquant encore davantage ICMP ; croire que le problème vient du serveur parce que seule une page échoue ; régler la MSS à 1 400 au lieu de 1 360 (la MSS ne compte que les données TCP).</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Quelles sont les quatre couches du modèle TCP/IP, de bas en haut ?", choix: ["Accès réseau, Internet, transport, application", "Physique, liaison, réseau, application", "Accès réseau, transport, Internet, session", "Liaison, Internet, présentation, application"], bonne: 0, explication: "Le modèle TCP/IP compte, de bas en haut : accès réseau, Internet, transport et application. Les autres listes mélangent des noms de couches OSI (physique, liaison, session, présentation) ou inversent transport et Internet." },
      { q: "Quelles couches OSI la couche application de TCP/IP regroupe-t-elle ?", choix: ["Les couches 1 et 2", "Les couches 3 et 4", "Les couches 5, 6 et 7", "La seule couche 7"], bonne: 2, explication: "La couche application de TCP/IP absorbe les fonctions de session, de présentation et d'application (5, 6 et 7). Les couches 1 et 2 forment la couche accès réseau ; les couches 3 et 4 correspondent aux couches Internet et transport." },
      { q: "Comment ICMP, utilisé par la commande ping, est-il transporté ?", choix: ["Dans des segments TCP sur le port 7", "Directement dans des paquets IP, sans TCP ni UDP", "Dans des datagrammes UDP sur le port 53", "Directement dans des trames Ethernet, sans IP"], bonne: 1, explication: "ICMP est porté directement par IP (numéro de protocole 1). Il n'utilise ni TCP ni UDP, donc aucun port. C'est ARP, et non ICMP, qui voyage directement dans des trames Ethernet sans IP." },
      { q: "Combien d'octets Ethernet ajoute-t-il autour d'un paquet IP dans une trame ?", choix: ["20 octets d'en-tête, comme IP et TCP", "8 octets de préambule et rien d'autre", "40 octets d'en-tête, FCS compris", "14 octets d'en-tête et 4 de FCS"], bonne: 3, explication: "L'en-tête Ethernet compte 14 octets (deux adresses MAC et le type) et la trame se termine par un FCS de 4 octets. 20 octets est la taille minimale des en-têtes IP et TCP ; le préambule appartient à la couche physique et n'est pas compté dans la trame." },
      { q: "PC-SIE-012 (10.10.20.117) envoie une requête à SRV-LNX01 (10.10.10.30). Quelle adresse MAC de destination porte la trame émise par le poste ?", choix: ["Celle de SRV-LNX01", "Celle de la passerelle 10.10.20.254", "L'adresse de diffusion FF:FF:FF:FF:FF:FF", "Celle du commutateur d'étage"], bonne: 1, explication: "Le serveur est dans un autre réseau : le poste remet la trame à sa passerelle, seul voisin direct capable de router le paquet. Il ne connaît pas la MAC du serveur et n'en a pas besoin ; la diffusion sert à ARP, et le commutateur n'est jamais la destination d'une trame de données." },
      { q: "Un poste reçoit la réponse au ping d'un serveur Windows avec TTL=126. Combien de routeurs le paquet a-t-il traversés ?", choix: ["126", "62", "2", "Impossible à savoir"], bonne: 2, explication: "Windows fixe le TTL initial à 128 et chaque routeur le décrémente de 1 : 128 − 126 = 2 routeurs. 62 suppose à tort un TTL initial de 64 (Linux) appliqué à l'envers ; 126 confond la valeur restante avec le nombre de sauts." },
      { q: "Sur Ethernet avec une MTU de 1 500 octets et des en-têtes sans options, combien d'octets de données porte au plus un segment TCP ?", choix: ["1 460 octets", "1 500 octets", "1 480 octets", "1 518 octets"], bonne: 0, explication: "1 500 − 20 (IP) − 20 (TCP) = 1 460 octets : c'est la MSS. 1 500 est la taille du paquet IP, 1 480 oublie l'en-tête TCP, 1 518 est la taille de la trame complète." },
      { q: "Après la mise en place d'un VPN, le ping vers un serveur fonctionne mais les pages volumineuses se figent. Le pare-feu bloque tout ICMP. Quel diagnostic posez-vous ?", choix: ["Le serveur web est surchargé et ne répond plus aux grosses requêtes", "Le DNS renvoie une mauvaise adresse pour les pages volumineuses", "Le câble du poste est défectueux et perd les gros paquets", "Un trou noir de MTU"], bonne: 3, explication: "Les petits paquets passent, les gros disparaissent sans message : la MTU du tunnel est plus faible et les messages ICMP qui permettraient d'adapter la taille sont filtrés. Le DNS ne dépend pas de la taille des pages, un câble défectueux toucherait aussi les petits paquets, et un serveur surchargé ne répondrait pas au cas par cas selon la taille." },
      { q: "Pourquoi teste-t-on une MTU de 1 500 octets avec ping -f -l 1472 ?", choix: ["Parce que 1 472 est la MSS de TCP", "Parce que 1 472 + 8 (ICMP) + 20 (IP) = 1 500", "Parce que Windows refuse les valeurs supérieures à 1 472", "Parce que 28 octets sont réservés au FCS et au préambule"], bonne: 1, explication: "Les données du ping sont précédées d'un en-tête ICMP de 8 octets et d'un en-tête IP de 20 octets : 1 472 de données remplissent exactement un paquet de 1 500. La MSS est 1 460, Windows accepte des tailles plus grandes (sans -f, il fragmente), et le FCS comme le préambule ne font pas partie du paquet IP." },
      { q: "Un routeur IPv4 doit transmettre un paquet de 1 500 octets, avec l'indicateur DF à 1, sur un lien de MTU 1 400. Que fait-il ?", choix: ["Il fragmente le paquet en deux morceaux que le destinataire réassemblera", "Il tronque le paquet à 1 400 octets et transmet le reste plus tard", "Il le détruit et renvoie un message ICMP (type 3, code 4)", "Il le transmet quand même, la MTU n'étant qu'une recommandation"], bonne: 2, explication: "DF interdit la fragmentation : le routeur détruit le paquet et informe l'émetteur, avec la MTU du lien suivant ; c'est la base de la découverte de la MTU du chemin. Il ne fragmente que si DF vaut 0, ne tronque jamais un paquet et ne peut pas dépasser la MTU d'un lien." },
      { q: "Qu'est-ce qui distingue IPv6 d'IPv4 en matière de fragmentation ?", choix: ["Seul l'émetteur peut fragmenter, jamais un routeur", "IPv6 fragmente systématiquement tous les paquets pour éviter les trous noirs", "IPv6 n'a pas de MTU : la taille des paquets est libre sur chaque lien", "IPv6 interdit les paquets de plus de 1 280 octets"], bonne: 0, explication: "En IPv6, seul l'émetteur fragmente ; un routeur renvoie un message ICMPv6 « Packet Too Big ». 1 280 octets est la MTU minimale que tout lien IPv6 doit accepter, pas un maximum ; IPv6 a bien une MTU et ne fragmente pas systématiquement." },
      { q: "Pourquoi le FCS n'apparaît-il pas dans les trames capturées par Wireshark sur un poste ?", choix: ["Parce que Wireshark le supprime de la capture pour gagner de la place", "Parce qu'il n'existe que sur les trames Wi-Fi, pas sur Ethernet", "Parce qu'il est chiffré par la carte réseau et donc illisible", "Parce que la carte le traite sans le remonter"], bonne: 3, explication: "Le FCS est traité par la carte réseau : elle le calcule à l'émission et le vérifie à la réception, puis ne remonte au système que la trame sans FCS. Ce n'est ni une suppression volontaire de Wireshark, ni un chiffrement, et toutes les trames Ethernet en ont un." },
      { q: "Quelle est la différence entre un filtre d'affichage et un filtre de capture dans Wireshark ?", choix: ["Aucune, ce sont deux noms pour la même chose selon la version de Wireshark", "Le premier décide de ce qui est enregistré, le second masque", "Le filtre d'affichage supprime définitivement les trames masquées du fichier", "Le filtre de capture utilise la syntaxe ip.addr == 10.10.10.30"], bonne: 1, explication: "Le filtre de capture, en syntaxe tcpdump (host 10.10.10.30 and port 80), décide de ce qui est enregistré : ce qu'il écarte est perdu. Le filtre d'affichage (ip.addr == 10.10.10.30) masque sans rien supprimer et se change à volonté. D'où la bonne pratique : capturer largement, filtrer à l'affichage." },
      { q: "Vous voulez isoler dans une capture le trafic web entre un poste et SRV-LNX01 (10.10.10.30). Quel filtre d'affichage saisissez-vous ?", choix: ["host 10.10.10.30 and port 80", "ip.addr = 10.10.10.30 + tcp.port = 80", "ip.addr == 10.10.10.30 && tcp.port == 80", "tcp == 80 && ip == 10.10.10.30"], bonne: 2, explication: "La syntaxe d'affichage utilise des champs (ip.addr, tcp.port), l'opérateur == et && (ou and). La première proposition est un filtre de capture, en syntaxe tcpdump ; la deuxième utilise un seul signe égal et un + invalides ; la dernière n'emploie pas de noms de champs valides." },
      { q: "L'application de suivi des tournées passe en HTTPS. Que voit encore un technicien qui capture le trafic entre un poste et le serveur ?", choix: ["Les adresses et les ports, pas l'URL", "Tout, y compris l'URL demandée et les cookies de session", "Rien du tout : même les adresses IP et les ports sont chiffrés", "Seulement les adresses MAC des deux machines"], bonne: 0, explication: "TLS chiffre les données applicatives, emballées entre l'application et TCP : les en-têtes Ethernet, IP et TCP restent lisibles, car les équipements du chemin en ont besoin. L'URL et le contenu HTTP, eux, deviennent illisibles." }
    ]
  },
  tp: {
    titre: "Observer l'encapsulation d'une requête web avec Wireshark",
    duree: "2 h",
    objectif: "Capturer une requête HTTP entre un poste Windows 11 et le serveur nginx de SRV-LNX01, retrouver chaque en-tête et chaque taille de l'encapsulation, utiliser les filtres d'affichage, capturer en ligne de commande avec tcpdump et vérifier la MTU avec ping.",
    materiel: [
      "VirtualBox 7 (ou Hyper-V) sur votre poste",
      "La VM Debian 13 SRV-LNX01 avec nginx installé (TP de m05-c02), 10.10.10.30/24",
      "La VM Windows 11 PC-SIE-012, 10.10.10.117/24 dans ce laboratoire sans routeur",
      "Wireshark (gratuit, site officiel wireshark.org), installé avec le pilote Npcap",
      "Réseau interne VirtualBox LAB, et réseau NAT pour l'installation des logiciels"
    ],
    etapes: [
      { titre: "Installer les outils et préparer le réseau", html: `
<p>Pendant que les VM sont encore en mode NAT : sur PC-SIE-012, installez Wireshark en acceptant l'installation de <strong>Npcap</strong> ; sur SRV-LNX01, installez tcpdump :</p>
<pre><code class="lang-bash">sudo apt update
sudo apt install -y tcpdump</code></pre>
<p>Repassez ensuite les deux VM sur le réseau interne <code>LAB</code> et rétablissez les adresses du TP précédent (10.10.10.30 et 10.10.10.117). Vérifiez depuis le poste :</p>
<pre><code class="lang-powershell">ping -n 2 10.10.10.30
Test-NetConnection -ComputerName 10.10.10.30 -Port 80</code></pre>
<p>Attendu : des réponses au ping et <code>TcpTestSucceeded : True</code>.</p>` },
      { titre: "Capturer le chargement d'une page", html: `
<p>Lancez Wireshark sur PC-SIE-012, double-cliquez sur l'interface <em>Ethernet</em> : la capture démarre. Ouvrez Edge et chargez <code>http://10.10.10.30/</code>, puis arrêtez la capture (carré rouge). Enregistrez le fichier sous <code>tp-m05c03.pcapng</code>.</p>
<p>Saisissez le filtre d'affichage <code>ip.addr == 10.10.10.30 &amp;&amp; tcp.port == 80</code> : la barre doit devenir verte. Repérez les trois trames de l'ouverture de connexion (<code>SYN</code>, <code>SYN, ACK</code>, <code>ACK</code>, expliquées en m05-c05), la requête <code>GET / HTTP/1.1</code> et la réponse <code>HTTP/1.1 200 OK</code>. Si le navigateur a ouvert plusieurs connexions, choisissez celle qui contient la requête.</p>` },
      { titre: "Lire les couches de la requête", html: `
<p>Sélectionnez la trame de la requête <code>GET</code> et dépliez le volet de détail. Relevez dans un tableau :</p>
<ul>
  <li><em>Frame</em> : la longueur de la trame en octets ;</li>
  <li><em>Ethernet II</em> : les adresses MAC source et destination, le champ <em>Type</em> (<code>IPv4 (0x0800)</code> attendu) ;</li>
  <li><em>Internet Protocol Version 4</em> : les adresses IP, le TTL, le champ <em>Protocol</em> (<code>TCP (6)</code>), la longueur d'en-tête (20 octets) et la longueur totale ;</li>
  <li><em>Transmission Control Protocol</em> : les ports source et destination, la longueur d'en-tête et le nombre d'octets de données (<code>Len</code>) ;</li>
  <li><em>Hypertext Transfer Protocol</em> : la ligne de requête et l'en-tête <code>Host</code>.</li>
</ul>
<p>Cliquez successivement sur chaque ligne du détail : la zone correspondante s'allume dans le volet des octets bruts. Vérifiez par le calcul que la longueur de la trame est égale à 14 + longueur totale IP, et que la longueur totale IP est égale à 20 + en-tête TCP + données HTTP.</p>` },
      { titre: "Comparer avec le cas du cours", html: `
<p>Dans le cours, le poste et le serveur sont dans deux VLAN différents ; dans ce laboratoire, ils sont dans le même réseau. Répondez dans votre compte rendu :</p>
<ul>
  <li>À qui appartient l'adresse MAC de destination de la requête : au serveur ou à une passerelle ? Pourquoi est-ce différent du cours ?</li>
  <li>Quel TTL porte la réponse du serveur Linux ? Comparez avec la valeur de 63 observée dans le cours, et déduisez le nombre de routeurs traversés dans chaque cas.</li>
  <li>Combien mesurent les trames du serveur qui ne contiennent que des en-têtes TCP ? Expliquez la valeur de 60 octets si vous l'observez.</li>
</ul>` },
      { titre: "Suivre le flux et manipuler les filtres", html: `
<p>Faites un clic droit sur la requête, puis <em>Suivre</em> &gt; <em>Flux TCP</em> : la requête et la réponse HTTP s'affichent en clair, l'une après l'autre. Fermez la fenêtre, puis essayez successivement les filtres suivants et notez ce que chacun affiche :</p>
<pre class="schema">ip.src == 10.10.10.30
tcp.port == 80
http
arp
icmp
!(arp || http)</pre>
<p>Terminez par un clic droit sur la trame <code>SYN</code> et <em>Fixer/Defixer le Temps de Réference</em> (<em>Set/Unset Time Reference</em> en anglais) : mesurez le délai entre la requête <code>GET</code> et la réponse <code>200 OK</code>. Sur un laboratoire local, il se compte en millisecondes ou moins.</p>` },
      { titre: "Capturer sur le serveur avec tcpdump", html: `
<p>Sur SRV-LNX01, lancez une capture limitée au trafic web du poste, enregistrée dans un fichier, puis rechargez la page depuis le poste. Arrêtez la capture avec <kbd>Ctrl</kbd>+<kbd>C</kbd> et relisez le fichier :</p>
<pre><code class="lang-bash">sudo tcpdump -i enp0s3 -n -w /tmp/tp-m05c03.pcap host 10.10.10.117 and port 80
sudo tcpdump -n -r /tmp/tp-m05c03.pcap | head -n 10</code></pre>
<p>Remarquez que l'expression <code>host 10.10.10.117 and port 80</code> est un filtre de <strong>capture</strong> (syntaxe tcpdump), et non un filtre d'affichage Wireshark. Comparez les lignes affichées avec la liste de Wireshark : vous devez retrouver les mêmes échanges, vus depuis le serveur.</p>` },
      { titre: "Vérifier la MTU avec ping", html: `
<p>Relancez une capture dans Wireshark avec le filtre d'affichage <code>icmp</code>, puis, sur PC-SIE-012 :</p>
<pre><code class="lang-powershell">ping -n 1 -f -l 1472 10.10.10.30
ping -n 1 -f -l 1473 10.10.10.30</code></pre>
<p>Attendu : une réponse pour 1 472 octets, et le message <code>Le paquet doit être fragmenté mais paramétré DF.</code> pour 1 473 octets. Dans Wireshark, la requête ICMP de 1 472 octets apparaît avec une longueur de 1 514 octets : retrouvez par le calcul 14 + 20 + 8 + 1 472. Sur le serveur, affichez la MTU de l'interface avec <code>ip link show enp0s3</code> (champ <code>mtu 1500</code>).</p>` },
      { titre: "Rédiger le compte rendu d'encapsulation", html: `
<p>Construisez pour la requête <code>GET</code> le schéma d'encapsulation réel, sur le modèle du cours : taille des données HTTP, du segment TCP, du paquet IP, de la trame affichée par Wireshark et de la trame réelle sur le câble (FCS compris). Ajoutez le tableau de l'étape 3, les réponses de l'étape 4 et le calcul de l'étape 7.</p>` }
    ],
    verification: [
      "Le filtre ip.addr == 10.10.10.30 && tcp.port == 80 est accepté (barre verte) et isole l'ouverture de connexion, la requête GET et la réponse 200 OK",
      "Le tableau de l'étape 3 contient les adresses MAC, IP, le TTL, les ports et les tailles, et la somme des en-têtes et des données est égale à la longueur de la trame",
      "Le compte rendu explique pourquoi la MAC de destination est celle du serveur dans ce laboratoire, et celle de la passerelle dans le cas du cours",
      "La relecture de /tmp/tp-m05c03.pcap avec tcpdump -r montre les mêmes échanges que Wireshark",
      "Le ping de 1 472 octets avec DF réussit, celui de 1 473 octets est refusé, et la longueur de 1 514 octets est justifiée par le calcul"
    ],
    pourAllerPlusLoin: `
<p>Sur le poste, lancez <code>curl.exe -I https://www.debian.org/</code> pendant une capture, puis filtrez avec <code>tcp.port == 443</code> : vérifiez que les adresses et les ports restent visibles alors que le contenu HTTP ne l'est plus, comme l'explique la sous-section du cours sur HTTPS (connexion Internet nécessaire, donc en mode NAT). Vous pouvez aussi tester sur le serveur <code>ping -c 1 -M do -s 1472</code> vers la passerelle du réseau NAT de VirtualBox, affichée par <code>ip route</code>.</p>`
  }
});

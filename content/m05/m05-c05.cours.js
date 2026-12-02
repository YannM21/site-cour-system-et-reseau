COURSE.registerChapter({
  id: "m05-c05",
  objectifs: [
    "Expliquer le rôle de la couche transport et la notion de port, en distinguant les plages de ports système, enregistrés et dynamiques",
    "Associer de mémoire les ports courants d'entreprise à leur service et à leur protocole de transport (TCP, UDP ou les deux)",
    "Décrire l'en-tête TCP, l'établissement d'une connexion en trois temps, le rôle des numéros de séquence et d'acquittement, de la fenêtre et de la fermeture",
    "Interpréter les principaux états d'une connexion TCP (LISTEN, ESTABLISHED, TIME-WAIT, CLOSE-WAIT) dans la sortie des outils",
    "Comparer TCP et UDP et justifier le choix de l'un ou de l'autre pour un service donné, y compris QUIC et HTTP/3",
    "Diagnostiquer l'accessibilité d'un service avec ss, netstat, Get-NetTCPConnection et Test-NetConnection, en distinguant port fermé et port filtré"
  ],
  prerequis: [
    "Chapitre m05-c03 : encapsulation, segment TCP, MTU et MSS",
    "Chapitre m05-c04 : trame Ethernet et ARP",
    "Utiliser un terminal PowerShell sous Windows et un shell Bash sous Linux (module m04)"
  ],
  cours: `
<h2>Introduction : à qui est destiné ce paquet ?</h2>
<p>La couche Internet sait acheminer un paquet jusqu'à la bonne machine. Mais sur <code>SRV-FIC01</code>, des dizaines de programmes attendent en même temps des données : le service de partage de fichiers, le bureau à distance, l'agent de supervision, la gestion à distance par PowerShell. Sur le poste d'un utilisateur, le navigateur, la messagerie et le client de visioconférence échangent simultanément avec Internet. Il faut donc un moyen de remettre chaque donnée au <strong>bon programme</strong>, et de le faire de façon plus ou moins fiable selon les besoins : c'est le rôle de la <strong>couche transport</strong>.</p>
<p>Ce chapitre présente les ports, la liste des ports que tout technicien doit connaître par cœur, puis les deux protocoles de transport historiques, <strong>TCP</strong> et <strong>UDP</strong>, et le plus récent, <strong>QUIC</strong>, qui porte HTTP/3. Il se termine par les outils qui permettent de voir quels ports écoutent sur une machine et de vérifier qu'un service est joignable. C'est l'un des chapitres les plus utiles au quotidien : une grande partie des tickets « l'application ne marche pas » se résolvent à ce niveau.</p>

<h2>1. Le rôle de la couche transport</h2>
<p>La couche transport rend plusieurs services, que TCP assure tous et qu'UDP réduit au strict minimum :</p>
<ul>
  <li><strong>le multiplexage</strong> : grâce aux numéros de ports, plusieurs applications partagent la même adresse IP et la même carte réseau ; c'est la seule fonction commune à TCP et UDP ;</li>
  <li><strong>la segmentation</strong> : découper un flux de données de taille quelconque (un fichier de 2 Go) en segments qui tiennent dans la MSS, puis les remettre dans l'ordre à l'arrivée ;</li>
  <li><strong>la fiabilité</strong> : détecter les pertes et retransmettre les données manquantes ;</li>
  <li><strong>le contrôle de flux</strong> : ne pas envoyer plus vite que le destinataire ne peut traiter ;</li>
  <li><strong>le contrôle de congestion</strong> : ne pas saturer le réseau entre les deux machines.</li>
</ul>
<p>La couche transport est la première couche <strong>de bout en bout</strong> : les routeurs et les commutateurs intermédiaires ne s'en occupent pas (sauf les pare-feu, qui filtrent sur les ports). Seuls le client et le serveur lisent et interprètent les en-têtes TCP ou UDP.</p>

<h2>2. Les ports</h2>
<h3>Numéros et plages</h3>
<p>Un <strong>port</strong> est un nombre de 16 bits, donc compris entre 0 et 65 535, qui identifie une application sur une machine. Chaque segment TCP et chaque datagramme UDP porte deux ports : le <strong>port source</strong>, celui de l'application émettrice, et le <strong>port de destination</strong>, celui de l'application destinataire. Les ports TCP et les ports UDP sont indépendants : le port 53 en TCP et le port 53 en UDP sont deux portes différentes.</p>
<p>L'IANA répartit les numéros en trois plages :</p>
<table>
  <thead><tr><th>Plage</th><th>Nom</th><th>Usage</th></tr></thead>
  <tbody>
    <tr><td>0 à 1 023</td><td>Ports système (<em>well-known ports</em>)</td><td>Services standard : SSH, HTTP, DNS. Sous Linux, seul un processus privilégié peut écouter sur ces ports.</td></tr>
    <tr><td>1 024 à 49 151</td><td>Ports enregistrés (<em>registered ports</em>)</td><td>Applications déclarées auprès de l'IANA : RDP (3389), WinRM (5985), bases de données.</td></tr>
    <tr><td>49 152 à 65 535</td><td>Ports dynamiques ou privés (<em>dynamic ports</em>)</td><td>Ports éphémères, attribués temporairement aux clients.</td></tr>
  </tbody>
</table>
<p>Un serveur écoute sur un port <strong>fixe et connu</strong>, pour que les clients sachent où le joindre. Le client, lui, n'a pas besoin d'un port connu : son système lui attribue un <strong>port éphémère</strong> au hasard, pour la durée de la connexion. Windows utilise par défaut les ports 49 152 à 65 535, conformément à la recommandation de l'IANA ; Linux utilise par défaut la plage 32 768 à 60 999.</p>
<pre><code class="lang-powershell"># Windows : plage de ports éphémères TCP
netsh int ipv4 show dynamicport tcp</code></pre>
<pre class="terminal">Plage de ports dynamique du protocole tcp
-------------------------------------------
Port de démarrage   : 49152
Nombre de ports     : 16384</pre>
<pre><code class="lang-bash"># Linux : plage de ports éphémères
sysctl net.ipv4.ip_local_port_range</code></pre>
<pre class="terminal">net.ipv4.ip_local_port_range = 32768	60999</pre>

<h3>Les ports à connaître</h3>
<p>Les ports suivants reviennent sans cesse dans les règles de pare-feu, les tickets et les entretiens d'embauche. Retenez pour chacun le service, le protocole de transport et le caractère chiffré ou non.</p>
<table>
  <thead><tr><th>Port</th><th>Transport</th><th>Service</th><th>Remarques</th></tr></thead>
  <tbody>
    <tr><td>20, 21</td><td>TCP</td><td>FTP (transfert de fichiers)</td><td>21 pour les commandes, 20 pour les données en mode actif. Tout circule en clair, mots de passe compris : à remplacer par SFTP (port 22) ou FTPS.</td></tr>
    <tr><td>22</td><td>TCP</td><td>SSH, et SFTP et SCP qui s'appuient dessus</td><td>Administration à distance chiffrée des serveurs Linux et des équipements réseau (voir m03-c06).</td></tr>
    <tr><td>23</td><td>TCP</td><td>Telnet</td><td>Ancêtre de SSH, entièrement en clair. À proscrire ; encore présent sur de vieux équipements.</td></tr>
    <tr><td>25</td><td>TCP</td><td>SMTP</td><td>Transfert du courrier entre serveurs de messagerie.</td></tr>
    <tr><td>53</td><td>UDP et TCP</td><td>DNS</td><td>UDP pour les requêtes courantes, TCP pour les réponses volumineuses et les transferts de zone (voir m09-c01).</td></tr>
    <tr><td>67, 68</td><td>UDP</td><td>DHCP</td><td>67 côté serveur, 68 côté client (voir m09-c04).</td></tr>
    <tr><td>80</td><td>TCP</td><td>HTTP</td><td>Web en clair ; sert surtout aujourd'hui à rediriger vers HTTPS.</td></tr>
    <tr><td>110</td><td>TCP</td><td>POP3</td><td>Relève du courrier par téléchargement, en clair.</td></tr>
    <tr><td>123</td><td>UDP</td><td>NTP</td><td>Synchronisation de l'heure, vitale pour Active Directory (voir m09-c06).</td></tr>
    <tr><td>143</td><td>TCP</td><td>IMAP</td><td>Consultation du courrier sur le serveur, en clair ou avec STARTTLS.</td></tr>
    <tr><td>161, 162</td><td>UDP</td><td>SNMP</td><td>161 pour interroger l'agent d'un équipement, 162 pour recevoir ses alertes (<em>traps</em>) sur le superviseur (voir m14-c02).</td></tr>
    <tr><td>389</td><td>TCP (et UDP)</td><td>LDAP</td><td>Interrogation de l'annuaire, notamment Active Directory.</td></tr>
    <tr><td>443</td><td>TCP (et UDP)</td><td>HTTPS</td><td>Web chiffré par TLS ; en UDP, HTTP/3 sur QUIC.</td></tr>
    <tr><td>445</td><td>TCP</td><td>SMB</td><td>Partage de fichiers et d'imprimantes Windows (voir m09-c06). Ne doit jamais être exposé sur Internet.</td></tr>
    <tr><td>465</td><td>TCP</td><td>SMTP de soumission avec TLS implicite</td><td>Envoi de courrier par un client authentifié, chiffré dès la connexion.</td></tr>
    <tr><td>587</td><td>TCP</td><td>SMTP de soumission avec STARTTLS</td><td>Envoi de courrier par un client authentifié ; la connexion passe en chiffré par la commande STARTTLS.</td></tr>
    <tr><td>636</td><td>TCP</td><td>LDAPS</td><td>LDAP chiffré par TLS.</td></tr>
    <tr><td>993</td><td>TCP</td><td>IMAPS</td><td>IMAP chiffré par TLS.</td></tr>
    <tr><td>995</td><td>TCP</td><td>POP3S</td><td>POP3 chiffré par TLS.</td></tr>
    <tr><td>3389</td><td>TCP (et UDP)</td><td>RDP, bureau à distance</td><td>UDP améliore la fluidité quand il est autorisé. Ne doit jamais être exposé directement sur Internet.</td></tr>
    <tr><td>5985</td><td>TCP</td><td>WinRM sur HTTP</td><td>Gestion à distance par PowerShell (<code>Enter-PSSession</code>) ; dans un domaine, les messages restent chiffrés par Kerberos.</td></tr>
    <tr><td>5986</td><td>TCP</td><td>WinRM sur HTTPS</td><td>Même service, protégé par TLS et un certificat.</td></tr>
  </tbody>
</table>
<p>Retenez aussi la logique des versions chiffrées : la plupart des protocoles historiques en clair ont un équivalent chiffré par TLS sur un autre port (HTTP 80 et HTTPS 443, IMAP 143 et IMAPS 993, POP3 110 et POP3S 995, LDAP 389 et LDAPS 636). Dans un domaine Active Directory, on rencontre en plus Kerberos (88), le service RPC (135) et le catalogue global (3268), présentés au module m10.</p>
<div class="callout warn"><strong>Piège</strong><p>Un numéro de port est une <strong>convention</strong>, pas une garantie. Rien n'empêche un serveur web d'écouter sur le port 8080, un serveur SSH sur le port 2222, ni un logiciel malveillant de faire passer son trafic par le port 443 pour traverser les pare-feu. Un port ouvert indique qu'un programme écoute, pas lequel ni ce qu'il fait : seuls l'inventaire des processus et l'inspection du trafic le prouvent.</p></div>

<h3>Sockets et connexions</h3>
<p>Une <strong>socket</strong> est le point de communication qu'un programme ouvre auprès du système : elle est caractérisée par un protocole, une adresse IP et un port. On note une socket <code>10.10.10.30:80</code> en IPv4 et <code>[2001:db8::30]:80</code> en IPv6. Un serveur crée une socket <strong>d'écoute</strong> ; l'adresse d'écoute détermine qui peut le joindre :</p>
<ul>
  <li><code>0.0.0.0:80</code> (ou <code>[::]:80</code> en IPv6) : le service écoute sur <strong>toutes</strong> les adresses de la machine ;</li>
  <li><code>10.10.10.30:80</code> : il n'écoute que sur cette adresse précise ;</li>
  <li><code>127.0.0.1:5432</code> : il n'écoute que sur l'adresse de bouclage, et n'est donc <strong>joignable que depuis la machine elle-même</strong>. C'est le réglage normal d'une base de données utilisée uniquement par une application locale.</li>
</ul>
<p>Une <strong>connexion</strong> TCP, elle, est identifiée de manière unique par cinq éléments, le <strong>quintuplet</strong> : protocole, adresse IP source, port source, adresse IP de destination, port de destination. C'est ce qui permet à un navigateur d'ouvrir six connexions simultanées vers le même serveur sur le port 443 : elles ne diffèrent que par leur port source éphémère. C'est aussi ce qui permet au serveur de distinguer des centaines de clients connectés au même port 80.</p>

<h2>3. TCP : le transport fiable</h2>
<h3>L'en-tête TCP</h3>
<p>TCP (<em>Transmission Control Protocol</em>, décrit aujourd'hui par la RFC 9293) est un protocole <strong>orienté connexion</strong> et <strong>fiable</strong> : avant tout échange, les deux extrémités établissent une connexion ; ensuite, chaque octet envoyé est numéroté, acquitté par le destinataire et retransmis s'il est perdu. Les applications voient un flux continu d'octets livrés dans l'ordre, sans trou ni doublon.</p>
<figure class="schema">
  <svg viewBox="0 0 680 310" role="img" aria-label="En-tête TCP sur 32 bits par ligne : ports, numéro de séquence, numéro d'acquittement, longueur d'en-tête, drapeaux, fenêtre, somme de contrôle, pointeur d'urgence, options">
    <text class="s-small" x="20" y="24">bit 0</text>
    <text class="s-small" x="340" y="24" text-anchor="middle">16</text>
    <text class="s-small" x="660" y="24" text-anchor="end">31</text>
    <rect class="s-accent" x="20" y="32" width="320" height="34"/>
    <text class="s-text" x="180" y="54" text-anchor="middle">Port source (16 bits)</text>
    <rect class="s-accent" x="340" y="32" width="320" height="34"/>
    <text class="s-text" x="500" y="54" text-anchor="middle">Port de destination (16 bits)</text>
    <rect class="s-box" x="20" y="66" width="640" height="34"/>
    <text class="s-text" x="340" y="88" text-anchor="middle">Numéro de séquence (32 bits)</text>
    <rect class="s-box" x="20" y="100" width="640" height="34"/>
    <text class="s-text" x="340" y="122" text-anchor="middle">Numéro d'acquittement (32 bits)</text>
    <rect class="s-box" x="20" y="134" width="80" height="34"/>
    <text class="s-small" x="60" y="155" text-anchor="middle">Longueur</text>
    <rect class="s-box" x="100" y="134" width="80" height="34"/>
    <text class="s-small" x="140" y="155" text-anchor="middle">Réservé</text>
    <rect class="s-warm" x="180" y="134" width="160" height="34"/>
    <text class="s-text" x="260" y="156" text-anchor="middle">Drapeaux</text>
    <rect class="s-ok" x="340" y="134" width="320" height="34"/>
    <text class="s-text" x="500" y="156" text-anchor="middle">Fenêtre (16 bits)</text>
    <rect class="s-box" x="20" y="168" width="320" height="34"/>
    <text class="s-text" x="180" y="190" text-anchor="middle">Somme de contrôle</text>
    <rect class="s-box" x="340" y="168" width="320" height="34"/>
    <text class="s-text" x="500" y="190" text-anchor="middle">Pointeur d'urgence</text>
    <rect class="s-box" stroke-dasharray="5 4" x="20" y="202" width="640" height="34"/>
    <text class="s-text" x="340" y="224" text-anchor="middle">Options (0 à 40 octets) : MSS, facteur d'échelle, SACK</text>
    <text class="s-small" x="340" y="262" text-anchor="middle">les 8 drapeaux, dans l'ordre : CWR, ECE, URG, ACK, PSH, RST, SYN, FIN</text>
    <text class="s-small" x="340" y="290" text-anchor="middle">20 octets sans options, 60 octets au maximum ; les données suivent l'en-tête</text>
  </svg>
  <figcaption>L'en-tête TCP, lu par lignes de 32 bits. Les cinq premières lignes forment les 20 octets obligatoires ; le champ « Longueur » indique la taille réelle de l'en-tête, options comprises.</figcaption>
</figure>
<ul>
  <li><strong>Ports source et destination</strong> : le multiplexage vu plus haut.</li>
  <li><strong>Numéro de séquence</strong> : position, dans le flux, du premier octet de données du segment.</li>
  <li><strong>Numéro d'acquittement</strong> : numéro du prochain octet attendu de l'autre côté ; il confirme la réception de tout ce qui précède.</li>
  <li><strong>Drapeaux</strong> (<em>flags</em>) : des bits qui donnent le rôle du segment. Les plus importants sont <code>SYN</code> (ouverture de connexion), <code>ACK</code> (le champ d'acquittement est valide, présent sur presque tous les segments), <code>FIN</code> (fin d'émission, fermeture normale), <code>RST</code> (réinitialisation, refus ou interruption brutale) et <code>PSH</code> (livrer immédiatement les données à l'application).</li>
  <li><strong>Fenêtre</strong> : quantité de données que l'émetteur du segment accepte encore de recevoir, en octets.</li>
  <li><strong>Somme de contrôle</strong> : détection des erreurs sur l'en-tête et les données.</li>
  <li><strong>Options</strong> : négociées à l'ouverture, notamment la MSS (chapitre m05-c03), le facteur d'échelle de la fenêtre et l'acquittement sélectif (SACK).</li>
</ul>

<h3>L'établissement de la connexion en trois temps</h3>
<p>Avant d'échanger des données, le client et le serveur se mettent d'accord sur leurs numéros de séquence initiaux et sur leurs options : c'est la <strong>poignée de main en trois temps</strong> (<em>three-way handshake</em>).</p>
<ol>
  <li>Le client envoie un segment <code>SYN</code> avec son numéro de séquence initial, tiré au hasard (ici 1000) : « je veux ouvrir une connexion, je numéroterai mes octets à partir de 1000 ».</li>
  <li>Le serveur, s'il écoute sur ce port, répond par un segment <code>SYN, ACK</code> : il annonce son propre numéro initial (ici 5000) et acquitte celui du client avec <code>ack = 1001</code>. Le drapeau <code>SYN</code> compte pour un octet de séquence, d'où le « + 1 ».</li>
  <li>Le client confirme par un segment <code>ACK</code> avec <code>ack = 5001</code>. La connexion est établie des deux côtés.</li>
</ol>
<figure class="schema">
  <svg viewBox="0 0 680 410" role="img" aria-label="Poignée de main TCP en trois temps entre le client et le serveur, puis échange de la requête et de la réponse HTTP avec les numéros de séquence et d'acquittement">
    <rect class="s-accent" x="70" y="12" width="160" height="46" rx="5"/>
    <text class="s-text" x="150" y="32" text-anchor="middle">Client</text>
    <text class="s-small" x="150" y="49" text-anchor="middle">10.10.20.117:51744</text>
    <rect class="s-warm" x="450" y="12" width="160" height="46" rx="5"/>
    <text class="s-text" x="530" y="32" text-anchor="middle">Serveur</text>
    <text class="s-small" x="530" y="49" text-anchor="middle">10.10.10.30:80</text>
    <path class="s-line" stroke-dasharray="4 4" d="M150 58 V400 M530 58 V400"/>
    <text class="s-small" x="540" y="80">LISTEN</text>
    <text class="s-small" x="340" y="98" text-anchor="middle">SYN · seq = 1000</text>
    <path class="s-line-accent" d="M150 106 H525"/>
    <polygon class="s-arrow" points="520,101 530,106 520,111"/>
    <text class="s-small" x="140" y="110" text-anchor="end">SYN-SENT</text>
    <text class="s-small" x="340" y="138" text-anchor="middle">SYN, ACK · seq = 5000 · ack = 1001</text>
    <path class="s-line-accent" d="M530 146 H155"/>
    <polygon class="s-arrow" points="160,141 150,146 160,151"/>
    <text class="s-small" x="540" y="150">SYN-RECEIVED</text>
    <text class="s-small" x="340" y="178" text-anchor="middle">ACK · seq = 1001 · ack = 5001</text>
    <path class="s-line-accent" d="M150 186 H525"/>
    <polygon class="s-arrow" points="520,181 530,186 520,191"/>
    <text class="s-small" x="140" y="190" text-anchor="end">ESTABLISHED</text>
    <text class="s-small" x="540" y="190">ESTABLISHED</text>
    <text class="s-title" x="340" y="222" text-anchor="middle">connexion établie</text>
    <text class="s-small" x="340" y="250" text-anchor="middle">PSH, ACK · seq = 1001 · 420 octets (requête HTTP)</text>
    <path class="s-line" d="M150 258 H525"/>
    <polygon class="s-arrow" points="520,253 530,258 520,263"/>
    <text class="s-small" x="340" y="290" text-anchor="middle">ACK · ack = 1421</text>
    <path class="s-line" d="M530 298 H155"/>
    <polygon class="s-arrow" points="160,293 150,298 160,303"/>
    <text class="s-small" x="340" y="330" text-anchor="middle">PSH, ACK · seq = 5001 · 1 024 octets (réponse HTTP)</text>
    <path class="s-line" d="M530 338 H155"/>
    <polygon class="s-arrow" points="160,333 150,338 160,343"/>
    <text class="s-small" x="340" y="370" text-anchor="middle">ACK · ack = 6025</text>
    <path class="s-line" d="M150 378 H525"/>
    <polygon class="s-arrow" points="520,373 530,378 520,383"/>
  </svg>
  <figcaption>Ouverture de connexion puis échange de données. Chaque acquittement vaut « numéro de séquence reçu + nombre d'octets reçus » : 1001 + 420 = 1421, puis 5001 + 1 024 = 6025.</figcaption>
</figure>
<p>Wireshark affiche par défaut des numéros <strong>relatifs</strong>, qui partent de 0 pour le <code>SYN</code> : c'est pourquoi la capture du chapitre m05-c03 montrait <code>Seq=0</code> pour le <code>SYN</code>, puis <code>Seq=1 Len=420</code> pour la requête et <code>Ack=421</code> pour son acquittement. Avec les numéros absolus du schéma, ce sont exactement les mêmes valeurs décalées de 1000. Le tirage au hasard du numéro initial n'est pas un détail : il empêche un attaquant de deviner les numéros d'une connexion pour y injecter de faux segments.</p>
<p>Si <strong>aucun programme n'écoute</strong> sur le port demandé, le serveur répond au <code>SYN</code> par un segment <code>RST</code> : le client affiche rapidement « connexion refusée », immédiatement sous Linux, après une à deux secondes sous Windows, qui retente brièvement la connexion. Si un <strong>pare-feu</strong> écarte silencieusement le <code>SYN</code>, le client ne reçoit rien ; il retransmet son <code>SYN</code> plusieurs fois, à intervalles croissants, puis abandonne. Avec les réglages par défaut, cela prend une vingtaine à une trentaine de secondes sous Windows (4 retransmissions) et environ deux minutes sous Linux (6 retransmissions). Cette différence est un indice de diagnostic majeur :</p>
<table>
  <thead><tr><th>Symptôme côté client</th><th>Ce qui s'est passé</th><th>Où chercher</th></tr></thead>
  <tbody>
    <tr><td>Refus rapide (« connexion refusée », <code>RST</code>)</td><td>La machine est joignable mais aucun programme n'écoute sur ce port, ou il écoute sur une autre adresse</td><td>Le service sur le serveur : est-il démarré ? sur quel port et quelle adresse écoute-t-il ?</td></tr>
    <tr><td>Attente puis échec (« délai dépassé »)</td><td>Le <code>SYN</code> ou sa réponse a été écarté en chemin, ou la machine est injoignable</td><td>Les pare-feu (réseau et local), le routage, la machine elle-même</td></tr>
    <tr><td>Connexion établie, puis rien ou erreur applicative</td><td>Le transport fonctionne ; le problème est au-dessus</td><td>Le service applicatif, ses journaux, l'authentification</td></tr>
  </tbody>
</table>

<h3>Séquences, acquittements et retransmissions</h3>
<p>Une fois la connexion établie, chaque segment de données porte le numéro de séquence de son premier octet, et le destinataire renvoie des acquittements <strong>cumulatifs</strong> : <code>ack = 1421</code> signifie « j'ai reçu tout ce qui précède l'octet 1421, envoie la suite ». Le destinataire n'acquitte pas forcément chaque segment : il peut attendre un court instant et acquitter deux segments d'un coup (acquittement retardé).</p>
<p>Si un segment se perd, deux mécanismes déclenchent sa retransmission. Le premier est un <strong>délai</strong> : si l'acquittement n'arrive pas dans un temps calculé à partir des allers-retours précédents, l'émetteur renvoie le segment. Le second est plus rapide : si le destinataire reçoit les segments suivants mais pas celui-là, il répète le même acquittement ; au bout de trois acquittements en double, l'émetteur retransmet sans attendre (<em>fast retransmit</em>). L'option <strong>SACK</strong> permet en plus au destinataire de signaler précisément les blocs reçus, pour ne renvoyer que ce qui manque. Dans Wireshark, ces événements apparaissent en noir sur fond rouge, avec des mentions comme <code>[TCP Retransmission]</code> ou <code>[TCP Dup ACK]</code> : quelques-unes sont normales, un grand nombre signale un lien de mauvaise qualité ou saturé.</p>

<h3>La fenêtre et le contrôle de flux</h3>
<p>Le champ <strong>fenêtre</strong> indique combien d'octets le destinataire peut encore accepter dans sa mémoire de réception. L'émetteur peut envoyer plusieurs segments à la suite sans attendre leur acquittement, tant qu'il ne dépasse pas cette fenêtre : c'est le <strong>contrôle de flux</strong>. Un destinataire débordé annonce une fenêtre nulle (<code>[TCP ZeroWindow]</code> dans Wireshark) et l'émetteur s'arrête jusqu'à ce qu'elle se rouvre.</p>
<p>Codée sur 16 bits, la fenêtre ne pourrait pas dépasser 65 535 octets. L'option de <strong>facteur d'échelle</strong> (<em>window scale</em>), négociée dans les segments <code>SYN</code>, multiplie la valeur par une puissance de 2 : la capture du chapitre m05-c03 annonçait <code>WS=256</code>, et une fenêtre de <code>262656</code> octets correspond à une valeur brute de 1 026 multipliée par 256. Cette option est indispensable sur les liaisons longues : le débit d'une connexion TCP ne peut pas dépasser la fenêtre divisée par le temps d'aller-retour. Avec 64 Ko de fenêtre et 20 ms d'aller-retour entre deux sites, on plafonne vers 26 Mbit/s, quel que soit le débit du lien.</p>
<p>Enfin, TCP adapte son débit à l'état du réseau : c'est le <strong>contrôle de congestion</strong>. L'émetteur démarre prudemment (« démarrage lent »), augmente son rythme tant que tout est acquitté et le réduit nettement à la moindre perte, interprétée comme un signe de saturation. Linux et les versions récentes de Windows utilisent par défaut l'algorithme CUBIC. C'est ce mécanisme qui permet à des milliers de connexions de se partager équitablement un lien Internet.</p>

<h3>La fermeture de la connexion</h3>
<p>Chaque sens de la connexion se ferme indépendamment. Celui qui a fini d'émettre envoie un segment <code>FIN</code>, que l'autre acquitte ; l'autre côté fait de même quand il a terminé. On observe donc quatre segments, souvent réduits à trois quand le second <code>FIN</code> voyage avec l'acquittement du premier.</p>
<pre class="schema">
  Client (ferme en premier)                              Serveur
  ESTABLISHED                                            ESTABLISHED
  FIN-WAIT-1    ---- FIN, ACK ------------------------&gt;  CLOSE-WAIT
  FIN-WAIT-2    &lt;------------------------------ ACK ----
                &lt;------------------------- FIN, ACK ----  LAST-ACK
  TIME-WAIT     ---- ACK -----------------------------&gt;  CLOSED
  (attend deux fois la durée de vie maximale d'un segment, puis CLOSED)
</pre>
<p>Un segment <code>RST</code>, à l'inverse, met fin à la connexion <strong>immédiatement</strong>, sans échange : refus d'une connexion vers un port fermé, application qui s'interrompt brutalement, pare-feu qui coupe une session. Un utilisateur qui voit « la connexion a été réinitialisée » a reçu un <code>RST</code>.</p>

<h3>Les états d'une connexion</h3>
<table>
  <thead><tr><th>État</th><th>Signification</th><th>Ce qu'il faut en penser</th></tr></thead>
  <tbody>
    <tr><td>LISTEN</td><td>Socket d'écoute : un serveur attend des connexions sur ce port</td><td>Normal pour chaque service ; un port en écoute inattendu doit être expliqué</td></tr>
    <tr><td>SYN-SENT</td><td>Le client a envoyé son <code>SYN</code> et attend la réponse</td><td>Durable, il signale un serveur injoignable ou un filtrage</td></tr>
    <tr><td>SYN-RECEIVED</td><td>Le serveur a répondu <code>SYN, ACK</code> et attend le dernier <code>ACK</code></td><td>Des centaines de connexions dans cet état évoquent une attaque par inondation de <code>SYN</code></td></tr>
    <tr><td>ESTABLISHED</td><td>Connexion ouverte, les données circulent</td><td>Normal</td></tr>
    <tr><td>FIN-WAIT-1, FIN-WAIT-2</td><td>Ce côté a fermé et attend la fermeture de l'autre</td><td>Transitoire</td></tr>
    <tr><td>CLOSE-WAIT</td><td>L'autre côté a fermé ; l'application locale n'a pas encore fermé sa socket</td><td>S'il s'accumule, c'est un défaut de l'application, qui oublie de fermer ses connexions</td></tr>
    <tr><td>TIME-WAIT</td><td>Ce côté a fermé en premier et patiente avant de libérer la connexion</td><td>Normal, même en grand nombre sur un serveur ou un client très actif</td></tr>
  </tbody>
</table>
<p>L'état <strong>TIME-WAIT</strong> intrigue souvent : pourquoi une connexion fermée reste-t-elle visible ? Le côté qui a fermé en premier attend deux fois la durée de vie maximale d'un segment sur le réseau, pour que d'éventuels segments retardés de l'ancienne connexion ne soient pas confondus avec ceux d'une nouvelle connexion utilisant le même quintuplet, et pour pouvoir renvoyer le dernier <code>ACK</code> s'il s'est perdu. Cette attente dure 60 secondes sous Linux et de l'ordre de deux minutes par défaut sous Windows. Voir des centaines de connexions en TIME-WAIT n'est donc pas une panne.</p>
<div class="callout info"><strong>À savoir</strong><p>Chaque outil écrit les états à sa manière, ce qui complique la lecture des documentations : <code>ss</code> sous Linux affiche <code>LISTEN</code>, <code>ESTAB</code>, <code>TIME-WAIT</code>, <code>CLOSE-WAIT</code> ; <code>netstat</code> sous Windows affiche <code>LISTENING</code>, <code>ESTABLISHED</code>, <code>TIME_WAIT</code>, <code>CLOSE_WAIT</code> (en anglais, même sur un Windows en français) ; <code>Get-NetTCPConnection</code> utilise <code>Listen</code>, <code>Established</code>, <code>TimeWait</code>, <code>CloseWait</code>, et ajoute l'état <code>Bound</code> pour une socket réservée qui n'est ni en écoute ni connectée. Ce sont les mêmes états.</p></div>

<h2>4. UDP : le transport minimal</h2>
<p>UDP (<em>User Datagram Protocol</em>, RFC 768) fait le strict minimum : il ajoute les ports à des données et les envoie. Son en-tête ne mesure que <strong>8 octets</strong> : port source, port de destination, longueur et somme de contrôle (facultative en IPv4, obligatoire en IPv6). Pas de connexion, pas de numéros de séquence, pas d'acquittement, pas de retransmission, pas de contrôle de flux : un datagramme perdu est perdu, et des datagrammes peuvent arriver dans le désordre.</p>
<p>Ce dépouillement est un avantage pour trois catégories de services :</p>
<ul>
  <li><strong>les échanges courts de type question-réponse</strong>, où établir une connexion coûterait plus cher que l'échange lui-même : DNS, DHCP, NTP, SNMP. L'application se charge de reposer la question si la réponse n'arrive pas ;</li>
  <li><strong>le temps réel</strong> : voix sur IP, visioconférence, jeux. Une donnée arrivée trop tard est inutile ; mieux vaut un bref grésillement qu'une conversation qui s'arrête pour attendre une retransmission ;</li>
  <li><strong>les protocoles qui construisent leur propre fiabilité</strong> au-dessus d'UDP, comme QUIC ou le VPN WireGuard.</li>
</ul>
<table>
  <thead><tr><th>Critère</th><th>TCP</th><th>UDP</th></tr></thead>
  <tbody>
    <tr><td>Connexion</td><td>Établie par la poignée de main en trois temps</td><td>Aucune</td></tr>
    <tr><td>Fiabilité</td><td>Acquittements, retransmissions, remise dans l'ordre</td><td>Aucune : à la charge de l'application</td></tr>
    <tr><td>Contrôle de flux et de congestion</td><td>Oui (fenêtre, CUBIC)</td><td>Non</td></tr>
    <tr><td>Taille de l'en-tête</td><td>20 à 60 octets</td><td>8 octets</td></tr>
    <tr><td>Unité de données</td><td>Segment</td><td>Datagramme</td></tr>
    <tr><td>Usages typiques</td><td>Web, messagerie, SSH, SMB, RDP, transferts de fichiers</td><td>DNS, DHCP, NTP, SNMP, syslog, voix et vidéo, QUIC</td></tr>
  </tbody>
</table>
<p>Pour le dépannage, UDP est plus délicat que TCP. Il n'y a pas de poignée de main pour prouver que le service écoute. Si le port est fermé, le système destinataire répond en général par un message ICMP « port inaccessible » ; si le port est ouvert, ou si un pare-feu filtre, le client peut ne rien recevoir du tout. Seul un test applicatif fait foi : une vraie requête DNS avec <code>Resolve-DnsName</code> ou <code>dig</code>, une vraie synchronisation NTP. <code>Test-NetConnection</code>, en particulier, ne teste que TCP.</p>

<div class="callout cas"><strong>Cas réel</strong><p>Lors de la mise en service d'un nouveau pare-feu à l'agence de Grenoble, le prestataire recopie les règles de l'ancien équipement et ouvre « le port 123 » vers les contrôleurs de domaine du siège, mais en TCP uniquement. Rien ne se passe pendant plusieurs semaines. Mais les postes de l'agence, qui ne se synchronisent plus, dérivent de plusieurs secondes par jour ; au bout d'un mois environ, l'écart avec les contrôleurs de domaine dépasse 5 minutes sur les postes qui dérivent le plus, la tolérance par défaut de Kerberos, et leurs utilisateurs ne peuvent plus ouvrir de session ni accéder aux partages. Le technicien constate l'écart d'horloge, puis vérifie la règle : NTP utilise UDP. La règle corrigée en UDP 123, les postes se resynchronisent en quelques minutes. Moralité : une règle de pare-feu se définit toujours par un port <strong>et</strong> un protocole de transport. La synchronisation de l'heure est étudiée au chapitre m09-c06.</p></div>

<h2>5. QUIC et HTTP/3, en introduction</h2>
<p>TCP a été conçu dans les années 1970 et souffre de deux défauts pour le web moderne. Ouvrir une connexion HTTPS demande d'abord la poignée de main TCP, puis celle de TLS : plusieurs allers-retours avant le premier octet utile. Et quand une page charge en parallèle des dizaines de ressources sur une même connexion, la perte d'un seul segment bloque toutes les autres ressources tant qu'il n'a pas été retransmis, puisque TCP livre les octets strictement dans l'ordre.</p>
<p><strong>QUIC</strong>, conçu à l'origine par Google et normalisé par l'IETF en 2021 (RFC 9000), répond à ces deux défauts. Il fonctionne <strong>au-dessus d'UDP</strong>, généralement sur le port 443, et réimplémente lui-même ce que fait TCP (connexion, acquittements, retransmissions, contrôle de congestion), avec plusieurs améliorations :</p>
<ul>
  <li><strong>le chiffrement TLS 1.3 est intégré</strong> à la poignée de main : une connexion s'établit en un seul aller-retour, voire sans aller-retour pour un serveur déjà visité ;</li>
  <li><strong>les flux sont indépendants</strong> : une perte ne bloque que la ressource concernée ;</li>
  <li><strong>la connexion survit à un changement d'adresse</strong> : un téléphone qui passe du Wi-Fi de l'entreprise au réseau mobile conserve ses connexions, identifiées par un identifiant de connexion et non par le quintuplet ;</li>
  <li><strong>presque tout l'en-tête est chiffré</strong>, numéros de paquets compris : les équipements intermédiaires ne voient pratiquement plus que les adresses et les ports.</li>
</ul>
<p><strong>HTTP/3</strong> (RFC 9114, 2022) est la version de HTTP qui s'appuie sur QUIC. Tous les navigateurs courants la prennent en charge, ainsi qu'une grande partie des grands sites et réseaux de diffusion de contenu. En pratique, un navigateur se connecte d'abord en HTTPS classique sur TCP, apprend que le serveur propose HTTP/3 (par un en-tête de réponse ou par le DNS), puis utilise QUIC pour les connexions suivantes. Si UDP 443 est bloqué, il revient de lui-même à TCP : l'utilisateur ne voit aucune erreur. Le même protocole sert à d'autres usages : Windows Server 2025 propose ainsi le partage de fichiers SMB sur QUIC, pour les utilisateurs nomades.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Transports Durand active sur <code>FW-SIE-01</code> le filtrage web par catégories, pour bloquer notamment les sites de jeux d'argent. Les tests depuis un navigateur montrent pourtant que certains sites interdits restent accessibles. L'analyse des journaux révèle que ces connexions passent en UDP sur le port 443 : une ancienne règle large autorisait tout le trafic sortant vers le port 443, sans préciser le protocole, et les navigateurs utilisaient QUIC, que le moteur de filtrage n'inspectait pas. La solution retenue, et recommandée par de nombreux constructeurs de pare-feu, consiste à bloquer UDP 443 en sortie pour les postes utilisateurs : les navigateurs se replient automatiquement sur TCP, où le filtrage s'applique. Le fonctionnement des pare-feu est étudié au chapitre m13-c03.</p></div>

<h2>6. Les outils du technicien</h2>
<h3>Sous Linux : ss</h3>
<p>La commande <code>ss</code> (<em>socket statistics</em>, paquet <code>iproute2</code>) affiche les sockets de la machine. Elle remplace <code>netstat</code>, issu du paquet <code>net-tools</code>, obsolète et absent des installations récentes de Debian et d'Ubuntu. Ses options se combinent : <code>-t</code> pour TCP, <code>-u</code> pour UDP, <code>-l</code> pour les seules sockets en écoute, <code>-n</code> pour afficher les numéros plutôt que les noms de services, <code>-p</code> pour le processus (avec <code>sudo</code> pour voir ceux des autres utilisateurs), <code>-a</code> pour toutes les sockets.</p>
<pre><code class="lang-bash"># Sur SRV-LNX01 : quels services TCP écoutent, et quel processus les porte ?
sudo ss -tlnp

# Connexions TCP établies, en numérique
ss -tn state established

# Sockets UDP ouvertes, avec le processus
sudo ss -ulnp

# Résumé : nombre de connexions par état
ss -s</code></pre>
<pre class="terminal">State   Recv-Q  Send-Q   Local Address:Port    Peer Address:Port  Process
LISTEN  0       511            0.0.0.0:80           0.0.0.0:*      users:(("nginx",pid=812,fd=5),("nginx",pid=811,fd=5))
LISTEN  0       128            0.0.0.0:22           0.0.0.0:*      users:(("sshd",pid=655,fd=6))
LISTEN  0       200          127.0.0.1:5432         0.0.0.0:*      users:(("postgres",pid=701,fd=6))
LISTEN  0       511               [::]:80              [::]:*      users:(("nginx",pid=812,fd=6),("nginx",pid=811,fd=6))
LISTEN  0       128               [::]:22              [::]:*      users:(("sshd",pid=655,fd=7))</pre>
<p>Cette sortie se lit ligne par ligne : nginx écoute sur le port 80 en IPv4 et en IPv6, sur toutes les adresses ; sshd sur le port 22 ; la base de données PostgreSQL de l'application, sur le port 5432, mais uniquement sur l'adresse de bouclage, ce qui est voulu : seule l'application locale doit l'interroger. Pour une socket en écoute, la colonne <code>Send-Q</code> indique la taille de la file d'attente des connexions.</p>

<h3>Sous Windows : netstat et Get-NetTCPConnection</h3>
<pre><code class="lang-powershell"># Toutes les connexions et ports en écoute, en numérique, avec le PID
netstat -ano

# Les ports TCP en écoute, triés, avec le processus propriétaire
Get-NetTCPConnection -State Listen | Sort-Object LocalPort |
    Select-Object LocalAddress, LocalPort, OwningProcess,
        @{ Name = 'Processus'; Expression = { (Get-Process -Id $_.OwningProcess).ProcessName } }

# Les connexions établies vers le serveur de fichiers (SMB)
Get-NetTCPConnection -RemotePort 445 -State Established

# Les sockets UDP
Get-NetUDPEndpoint | Sort-Object LocalPort</code></pre>
<pre class="terminal">Connexions actives

  Proto  Adresse locale         Adresse distante       État
  TCP    0.0.0.0:135            0.0.0.0:0              LISTENING       1036
  TCP    0.0.0.0:445            0.0.0.0:0              LISTENING       4
  TCP    0.0.0.0:3389           0.0.0.0:0              LISTENING       1288
  TCP    10.10.20.117:51744     10.10.10.30:80         ESTABLISHED     9876
  TCP    10.10.20.117:51790     10.10.10.20:445        ESTABLISHED     4
  TCP    10.10.20.117:51802     10.10.10.10:389        TIME_WAIT       0
  UDP    0.0.0.0:123            *:*                                    1592</pre>
<p>Dans la sortie française de <code>netstat -ano</code>, la dernière colonne n'a pas de titre : c'est le numéro de processus (PID), que l'on retrouve dans le Gestionnaire des tâches ou avec <code>Get-Process -Id 9876</code>. Le PID 4 est le noyau de Windows (processus « System ») : c'est lui qui porte SMB, côté serveur comme côté client. Une connexion en TIME-WAIT n'appartient plus à aucun processus, d'où le PID 0. Avec l'option <code>-b</code>, dans une console en administrateur, <code>netstat</code> affiche aussi le nom de l'exécutable.</p>

<h3>Tester un port à distance</h3>
<p>Pour savoir si un service est joignable depuis un poste, on tente une vraie connexion TCP vers son port. Sous Windows, <code>Test-NetConnection</code> (module NetTCPIP, disponible dans Windows PowerShell 5.1 et utilisable dans PowerShell 7 sous Windows) fait le travail ; son paramètre <code>-CommonTCPPort</code> accepte les raccourcis <code>HTTP</code>, <code>RDP</code>, <code>SMB</code> et <code>WINRM</code>. PowerShell 7 ajoute en outre à <code>Test-Connection</code> un paramètre <code>-TcpPort</code>, absent de Windows PowerShell 5.1.</p>
<pre><code class="lang-powershell"># Un service annoncé sur le port 8080 de SRV-LNX01 est-il joignable ?
Test-NetConnection -ComputerName SRV-LNX01 -Port 8080

# Raccourci pour le bureau à distance (port 3389) ; réponse True ou False seulement
Test-NetConnection -ComputerName SRV-FIC01 -CommonTCPPort RDP -InformationLevel Quiet

# PowerShell 7 uniquement : test d'un port TCP avec Test-Connection
Test-Connection -TargetName 10.10.10.20 -TcpPort 445</code></pre>
<pre class="terminal">AVERTISSEMENT : TCP connect to (10.10.10.30 : 8080) failed
ComputerName           : SRV-LNX01
RemoteAddress          : 10.10.10.30
RemotePort             : 8080
InterfaceAlias         : Ethernet
SourceAddress          : 10.10.20.117
PingSucceeded          : True
PingReplyDetails (RTT) : 0 ms
TcpTestSucceeded       : False</pre>
<p>Lisez cette sortie de haut en bas : le nom a été résolu (couche 7), le <code>ping</code> répond (couche 3), mais la connexion TCP au port 8080 échoue (couche 4). <code>Test-NetConnection</code> ne précise malheureusement pas si la connexion a été <strong>refusée</strong> ou si elle a <strong>expiré</strong>. Le temps qu'a mis la commande à répondre donne un indice ; sous Linux, <code>nc</code> (netcat) est plus explicite :</p>
<pre><code class="lang-bash"># -z : tester sans envoyer de données ; -v : afficher le résultat ; -w 3 : délai de 3 secondes
nc -zv -w 3 10.10.10.30 22
nc -zv -w 3 10.10.10.30 8080</code></pre>
<pre class="terminal">Connection to 10.10.10.30 22 port [tcp/ssh] succeeded!
nc: connect to 10.10.10.30 port 8080 (tcp) failed: Connection refused</pre>
<p>« Connection refused » signifie qu'un <code>RST</code> est revenu : la machine est joignable et aucun pare-feu n'a bloqué la tentative, mais rien n'écoute sur ce port. Un message « timed out » aurait orienté vers un filtrage. Ces outils et leur usage méthodique sont repris au chapitre m15-c03.</p>

<div class="callout cas"><strong>Cas réel</strong><p>Après une mise à jour de configuration de nginx sur <code>SRV-LNX01</code>, plus aucun poste ne peut ouvrir l'application de suivi des tournées. Sur le serveur lui-même, <code>curl http://localhost/</code> affiche pourtant la page. Depuis un poste, <code>Test-NetConnection -Port 80</code> échoue en deux secondes environ, sans attendre de délai d'expiration, et <code>nc -zv</code> depuis une autre machine Linux indique « Connection refused » : pas de pare-feu en cause, mais aucun programme à l'écoute sur l'adresse visée. Un <code>sudo ss -tlnp</code> sur le serveur donne la clé : nginx écoute sur <code>127.0.0.1:80</code> au lieu de <code>0.0.0.0:80</code>. La nouvelle configuration, copiée d'un environnement de test, contenait la directive <code>listen 127.0.0.1:80;</code>. Une fois la directive corrigée et nginx rechargé, <code>ss</code> affiche de nouveau <code>0.0.0.0:80</code> et l'application répond. Le réflexe à retenir : quand un service fonctionne en local mais pas à distance, vérifier <strong>l'adresse</strong> d'écoute, pas seulement le port.</p></div>

<div class="callout tip"><strong>Astuce de pro</strong><p>Pour vérifier un service après une modification, testez dans cet ordre, du serveur vers le client : le service écoute-t-il, sur la bonne adresse et le bon port (<code>ss -tlnp</code> ou <code>Get-NetTCPConnection -State Listen</code>) ? Répond-il en local ? Le pare-feu local du serveur l'autorise-t-il ? Est-il joignable depuis le poste (<code>Test-NetConnection</code>, <code>nc -zv</code>) ? Chaque réponse positive élimine une cause, et vous saurez précisément quoi écrire dans le ticket.</p></div>

<h2>Conclusion</h2>
<p>La couche transport remet les données à la bonne application grâce aux ports, nombres de 0 à 65 535 répartis en ports système, enregistrés et dynamiques ; un serveur écoute sur un port connu, le client utilise un port éphémère, et une connexion est identifiée par son quintuplet. TCP offre un transport fiable : poignée de main en trois temps (<code>SYN</code>, <code>SYN, ACK</code>, <code>ACK</code>), octets numérotés et acquittés, retransmissions, fenêtre pour le contrôle de flux, fermeture par <code>FIN</code> ou interruption par <code>RST</code>, et des états (LISTEN, ESTABLISHED, TIME-WAIT, CLOSE-WAIT) qu'il faut savoir lire. UDP, avec ses 8 octets d'en-tête, sert les échanges courts et le temps réel ; QUIC reconstruit au-dessus d'UDP un transport chiffré et plus rapide pour HTTP/3. Enfin, <code>ss</code>, <code>netstat</code>, <code>Get-NetTCPConnection</code>, <code>Test-NetConnection</code> et <code>nc</code> permettent de distinguer un service arrêté, un service mal configuré et un port filtré. Le chapitre suivant (m05-c06) redescend à la couche physique : câblage cuivre, fibre optique et Wi-Fi.</p>
`,
  resume: [
    "La couche transport assure le multiplexage par les ports ; TCP y ajoute segmentation, fiabilité, contrôle de flux et contrôle de congestion, UDP n'ajoute presque rien.",
    "Les ports vont de 0 à 65 535 : 0 à 1 023 ports système, 1 024 à 49 151 ports enregistrés, 49 152 à 65 535 ports dynamiques ; Windows utilise 49 152 à 65 535 comme ports éphémères, Linux 32 768 à 60 999.",
    "Ports à connaître : 20/21 FTP, 22 SSH, 23 Telnet, 25 SMTP, 53 DNS (UDP et TCP), 67/68 DHCP (UDP), 80 HTTP, 110 POP3, 123 NTP (UDP), 143 IMAP, 161/162 SNMP (UDP), 389 LDAP, 443 HTTPS, 445 SMB, 465/587 soumission SMTP, 636 LDAPS, 993 IMAPS, 995 POP3S, 3389 RDP, 5985/5986 WinRM.",
    "Une socket associe protocole, adresse IP et port ; un service qui écoute sur 127.0.0.1 n'est joignable que depuis la machine elle-même ; une connexion est identifiée par son quintuplet.",
    "TCP ouvre une connexion en trois temps : SYN, SYN-ACK, ACK ; le SYN consomme un numéro de séquence, d'où ack = seq initial + 1.",
    "L'acquittement TCP indique le prochain octet attendu (seq + longueur reçue) ; les pertes sont réparées par retransmission sur délai ou après trois acquittements en double.",
    "La fenêtre TCP limite les données en vol (contrôle de flux) ; le facteur d'échelle permet de dépasser 65 535 octets, indispensable sur les liens à forte latence.",
    "Fermeture normale par FIN dans chaque sens, interruption brutale par RST ; TIME-WAIT est normal, une accumulation de CLOSE-WAIT signale un défaut de l'application.",
    "Un port fermé répond par RST (refus immédiat) ; un port filtré ne répond pas (délai dépassé) : la différence oriente le diagnostic vers le service ou vers le pare-feu.",
    "UDP a un en-tête de 8 octets, sans connexion ni fiabilité : DNS, DHCP, NTP, SNMP, voix, vidéo ; Test-NetConnection ne teste que TCP.",
    "QUIC (RFC 9000) fonctionne sur UDP 443, intègre TLS 1.3 et porte HTTP/3 ; bloquer UDP 443 fait revenir les navigateurs à TCP.",
    "Outils : ss -tlnp sous Linux ; netstat -ano, Get-NetTCPConnection, Get-NetUDPEndpoint et Test-NetConnection sous Windows ; nc -zv pour distinguer refus et délai dépassé."
  ],
  glossaire: [
    { terme: "Couche transport", definition: "Couche qui assure la communication de bout en bout entre deux applications, identifiées par leurs ports." },
    { terme: "Port", definition: "Nombre de 0 à 65 535 qui identifie une application sur une machine, pour TCP ou pour UDP." },
    { terme: "Port éphémère", definition: "Port temporaire attribué par le système à un client pour la durée d'une connexion." },
    { terme: "Socket", definition: "Point de communication ouvert par un programme, caractérisé par un protocole, une adresse IP et un port." },
    { terme: "Quintuplet", definition: "Les cinq éléments qui identifient une connexion : protocole, adresse et port source, adresse et port de destination." },
    { terme: "TCP", definition: "Transmission Control Protocol : protocole de transport orienté connexion et fiable, qui numérote, acquitte et retransmet les données." },
    { terme: "UDP", definition: "User Datagram Protocol : protocole de transport sans connexion et sans fiabilité, à l'en-tête de 8 octets." },
    { terme: "Poignée de main en trois temps", definition: "Ouverture d'une connexion TCP par l'échange SYN, SYN-ACK, ACK." },
    { terme: "Numéro de séquence", definition: "Position dans le flux du premier octet de données d'un segment TCP." },
    { terme: "Numéro d'acquittement", definition: "Numéro du prochain octet attendu, qui confirme la réception de tous les octets précédents." },
    { terme: "Fenêtre TCP", definition: "Quantité de données qu'un destinataire accepte encore de recevoir ; base du contrôle de flux." },
    { terme: "RST", definition: "Drapeau TCP qui interrompt immédiatement une connexion ou refuse une tentative de connexion vers un port fermé." },
    { terme: "TIME-WAIT", definition: "État dans lequel reste temporairement le côté qui a fermé une connexion TCP en premier, avant de la libérer." },
    { terme: "CLOSE-WAIT", definition: "État d'une connexion fermée par l'autre côté mais pas encore par l'application locale." },
    { terme: "QUIC", definition: "Protocole de transport chiffré fonctionnant sur UDP, normalisé en 2021 (RFC 9000), qui porte HTTP/3." },
    { terme: "HTTP/3", definition: "Version de HTTP qui utilise QUIC au lieu de TCP, généralement sur le port UDP 443." },
    { terme: "ss", definition: "Commande Linux qui affiche les sockets, les ports en écoute et les connexions, en remplacement de netstat." },
    { terme: "Test-NetConnection", definition: "Cmdlet Windows qui teste la résolution de nom, le ping et la connexion TCP vers un port donné." }
  ],
  videos: [
    { type: "recherche", titre: "TCP UDP différence ports explication", detail: "Comparer les deux protocoles de transport et le rôle des ports." },
    { type: "recherche", titre: "TCP three-way handshake SYN SYN-ACK ACK Wireshark", detail: "Observer la poignée de main et les numéros de séquence dans une capture." },
    { type: "chaine", titre: "Formip", detail: "Rechercher ses vidéos sur la couche transport, TCP, UDP et les ports, dans le cadre de la préparation au CCNA." },
    { type: "recherche", titre: "liste des ports réseau à connaître technicien", detail: "Réviser les ports courants et leurs services." },
    { type: "recherche", titre: "QUIC HTTP/3 explication", detail: "Comprendre ce que QUIC change par rapport à TCP et TLS." },
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels francophones : rechercher les articles sur ss, netstat et Test-NetConnection." }
  ]
});

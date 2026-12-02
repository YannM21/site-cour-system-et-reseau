COURSE.registerExos({
  id: "m05-c05",
  exercices: [
    {
      titre: "Associer ports, services et protocoles de transport",
      niveau: 1,
      enonce: `
<p>Complétez le tableau de mémoire : pour chaque port, indiquez le service, le protocole de transport (TCP, UDP ou les deux) et si le trafic est chiffré par défaut.</p>
<table>
  <thead><tr><th>Port</th><th>Service</th><th>Transport</th><th>Chiffré ?</th></tr></thead>
  <tbody>
    <tr><td>22</td><td></td><td></td><td></td></tr>
    <tr><td>23</td><td></td><td></td><td></td></tr>
    <tr><td>53</td><td></td><td></td><td></td></tr>
    <tr><td>67 et 68</td><td></td><td></td><td></td></tr>
    <tr><td>123</td><td></td><td></td><td></td></tr>
    <tr><td>389 et 636</td><td></td><td></td><td></td></tr>
    <tr><td>443</td><td></td><td></td><td></td></tr>
    <tr><td>445</td><td></td><td></td><td></td></tr>
    <tr><td>587</td><td></td><td></td><td></td></tr>
    <tr><td>993</td><td></td><td></td><td></td></tr>
    <tr><td>3389</td><td></td><td></td><td></td></tr>
    <tr><td>5985</td><td></td><td></td><td></td></tr>
  </tbody>
</table>
<p>Questions complémentaires : (a) dans quelle plage de l'IANA se trouvent les ports 22, 3389 et 51744 ? (b) Quelle plage de ports éphémères utilisent par défaut Windows et Linux ?</p>`,
      correction: `
<table>
  <thead><tr><th>Port</th><th>Service</th><th>Transport</th><th>Chiffré ?</th></tr></thead>
  <tbody>
    <tr><td>22</td><td>SSH (et SFTP, SCP)</td><td>TCP</td><td>Oui</td></tr>
    <tr><td>23</td><td>Telnet</td><td>TCP</td><td>Non, à proscrire</td></tr>
    <tr><td>53</td><td>DNS</td><td>UDP et TCP</td><td>Non</td></tr>
    <tr><td>67 et 68</td><td>DHCP (67 serveur, 68 client)</td><td>UDP</td><td>Non</td></tr>
    <tr><td>123</td><td>NTP</td><td>UDP</td><td>Non</td></tr>
    <tr><td>389 et 636</td><td>LDAP et LDAPS</td><td>389 : TCP (et UDP) ; 636 : TCP</td><td>389 non, 636 oui (TLS)</td></tr>
    <tr><td>443</td><td>HTTPS (et HTTP/3 sur QUIC en UDP)</td><td>TCP et UDP</td><td>Oui</td></tr>
    <tr><td>445</td><td>SMB</td><td>TCP</td><td>Selon la configuration ; ne jamais l'exposer sur Internet</td></tr>
    <tr><td>587</td><td>SMTP de soumission avec STARTTLS</td><td>TCP</td><td>Oui, après la commande STARTTLS</td></tr>
    <tr><td>993</td><td>IMAPS</td><td>TCP</td><td>Oui</td></tr>
    <tr><td>3389</td><td>RDP, bureau à distance</td><td>TCP (et UDP)</td><td>Oui ; ne jamais l'exposer directement sur Internet</td></tr>
    <tr><td>5985</td><td>WinRM sur HTTP</td><td>TCP</td><td>Transport en clair, mais messages chiffrés par Kerberos dans un domaine</td></tr>
  </tbody>
</table>
<p>(a) 22 est un port système (0 à 1 023), 3389 un port enregistré (1 024 à 49 151), 51744 un port dynamique (49 152 à 65 535), typiquement un port éphémère de client. (b) Windows : 49 152 à 65 535 ; Linux : 32 768 à 60 999.</p>
<p><strong>Erreurs fréquentes</strong> : oublier que DNS utilise aussi TCP, ou que NTP et DHCP n'utilisent que UDP ; confondre 445 (SMB) et 443 (HTTPS) ; croire qu'un port « garantit » le service (un serveur web peut écouter sur 8080, un logiciel malveillant passer par 443).</p>`
    },
    {
      titre: "Calculer séquences et acquittements",
      niveau: 2,
      enonce: `
<p>Un poste ouvre une connexion vers <code>SRV-LNX01</code> sur le port 80. Le client tire le numéro de séquence initial <strong>2000</strong>, le serveur <strong>7000</strong>. Le client envoie une requête HTTP de <strong>517 octets</strong>, puis le serveur répond par <strong>3 232 octets</strong>, découpés en segments de 1 460, 1 460 et 312 octets. Le client ferme ensuite la connexion le premier.</p>
<ol>
  <li>Donnez les numéros <code>seq</code> et <code>ack</code> des trois segments de la poignée de main.</li>
  <li>Donnez le <code>seq</code> de la requête et l'<code>ack</code> que le serveur renvoie.</li>
  <li>Donnez le <code>seq</code> de chacun des trois segments de la réponse, et l'<code>ack</code> final du client.</li>
  <li>Donnez les numéros des quatre segments de la fermeture.</li>
  <li>Quelles valeurs Wireshark affiche-t-il par défaut pour la requête (<code>Seq</code>, <code>Len</code>) et pour l'acquittement final du client (<code>Ack</code>) ?</li>
  <li>Le deuxième segment de la réponse se perd ; les deux autres arrivent. Quel acquittement le client renvoie-t-il après le troisième ? Quels mécanismes déclenchent la retransmission ?</li>
</ol>`,
      correction: `
<ol>
  <li><code>SYN</code> : seq = 2000. <code>SYN, ACK</code> : seq = 7000, ack = 2001 (le <code>SYN</code> compte pour un octet). <code>ACK</code> : seq = 2001, ack = 7001.</li>
  <li>Requête : seq = <strong>2001</strong>, 517 octets. Acquittement du serveur : ack = 2001 + 517 = <strong>2518</strong>, le prochain octet attendu.</li>
  <li>Réponse : seq = <strong>7001</strong> (1 460 octets), <strong>8461</strong> (1 460 octets), <strong>9921</strong> (312 octets). Acquittement cumulatif du client : 7001 + 3 232 = <strong>10233</strong>.</li>
  <li>
    <ul>
      <li>Client <code>FIN, ACK</code> : seq = 2518, ack = 10233 ;</li>
      <li>serveur <code>ACK</code> : ack = 2519 (le <code>FIN</code> consomme lui aussi un numéro) ;</li>
      <li>serveur <code>FIN, ACK</code> : seq = 10233, ack = 2519 ;</li>
      <li>client <code>ACK</code> : seq = 2519, ack = 10234. Le client, qui a fermé en premier, passe en TIME-WAIT.</li>
    </ul>
  </li>
  <li>Wireshark affiche des numéros relatifs, à partir de 0 pour le <code>SYN</code> : la requête apparaît avec <code>Seq=1 Len=517</code>, et l'acquittement final du client avec <code>Ack=3233</code> (1 + 3 232).</li>
  <li>Le client a reçu jusqu'à l'octet 8460 ; il attend 8461. À l'arrivée du troisième segment (seq 9921), il renvoie à nouveau <strong>ack = 8461</strong>, un acquittement en double (<code>[TCP Dup ACK]</code> dans Wireshark), éventuellement accompagné d'une option SACK qui signale le bloc reçu. Le serveur retransmet le segment 8461 soit à l'expiration de son délai de retransmission, soit sans attendre après trois acquittements en double (<em>fast retransmit</em>) si d'autres segments suivent.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : oublier le « + 1 » du <code>SYN</code> et du <code>FIN</code> ; acquitter le numéro du dernier octet reçu au lieu du <em>prochain</em> attendu ; acquitter le segment 9921 alors qu'un trou subsiste (l'acquittement est cumulatif) ; confondre numéros relatifs et absolus en comparant une capture et un schéma.</p>`
    },
    {
      titre: "Lire les sockets d'un serveur et d'un poste",
      niveau: 2,
      enonce: `
<p>Le module API de l'application des tournées doit être joignable depuis les postes sur le port 8080 de <code>SRV-LNX01</code>. Les utilisateurs signalent des erreurs, puis le serveur devient lent en fin de journée. Vous relevez :</p>
<pre class="terminal">$ sudo ss -tlnp
State   Recv-Q  Send-Q   Local Address:Port    Peer Address:Port  Process
LISTEN  0       511            0.0.0.0:80           0.0.0.0:*      users:(("nginx",pid=812,fd=5),("nginx",pid=811,fd=5))
LISTEN  0       128            0.0.0.0:22           0.0.0.0:*      users:(("sshd",pid=655,fd=6))
LISTEN  0       200          127.0.0.1:5432         0.0.0.0:*      users:(("postgres",pid=701,fd=6))
LISTEN  0       4096         127.0.0.1:8080         0.0.0.0:*      users:(("tournees-api",pid=1043,fd=7))

$ ss -tn state close-wait | wc -l
188

$ ss -tn state close-wait | head -n 3
Recv-Q  Send-Q   Local Address:Port    Peer Address:Port
1       0            127.0.0.1:41822      127.0.0.1:5432
1       0            127.0.0.1:41830      127.0.0.1:5432</pre>
<p>Sur <code>PC-SIE-012</code>, quelques minutes après une série de consultations :</p>
<pre class="terminal">  TCP    10.10.20.117:51790     10.10.10.20:445        ESTABLISHED     4
  TCP    10.10.20.117:51802     10.10.10.30:80         TIME_WAIT       0
  TCP    10.10.20.117:51803     10.10.10.30:80         TIME_WAIT       0
  TCP    10.10.20.117:51804     10.10.10.30:80         TIME_WAIT       0</pre>
<ol>
  <li>Quels services de SRV-LNX01 sont joignables depuis le réseau ? Lesquels ne le sont que depuis le serveur lui-même ? Est-ce voulu pour chacun ?</li>
  <li>Pourquoi les postes ne peuvent-ils pas joindre l'API ? Quel message obtiendrait <code>nc -zv -w 3 10.10.10.30 8080</code> depuis une autre machine Linux ? Quelle correction demandez-vous ?</li>
  <li>Interprétez les 187 connexions en CLOSE-WAIT (la première ligne de la sortie est un en-tête). Qui est en défaut ?</li>
  <li>Les connexions en TIME_WAIT du poste sont-elles inquiétantes ? Pourquoi le PID vaut-il 0 ? Et que signifie le PID 4 ?</li>
</ol>`,
      correction: `
<ol>
  <li>Joignables depuis le réseau (écoute sur <code>0.0.0.0</code>, toutes les adresses) : <strong>nginx sur 80</strong> et <strong>sshd sur 22</strong>. Joignables seulement en local (écoute sur l'adresse de bouclage <code>127.0.0.1</code>) : <strong>PostgreSQL sur 5432</strong>, ce qui est voulu (seule l'application locale l'interroge), et <strong>tournees-api sur 8080</strong>, ce qui ne l'est pas, puisque l'API doit servir les postes.</li>
  <li>L'API n'écoute que sur <code>127.0.0.1</code> : une connexion arrivant sur 10.10.10.30:8080 ne trouve aucune socket d'écoute, le serveur répond par un <code>RST</code>. <code>nc</code> afficherait <code>Connection refused</code>, immédiatement, sans délai d'attente : pas de pare-feu en cause. Correction : configurer l'API pour écouter sur <code>0.0.0.0:8080</code> (ou sur <code>10.10.10.30:8080</code>), la redémarrer, puis vérifier avec <code>sudo ss -tlnp</code> et un test depuis un poste (<code>Test-NetConnection -ComputerName SRV-LNX01 -Port 8080</code>). C'est le même réflexe que dans le cas réel de nginx : vérifier l'<strong>adresse</strong> d'écoute, pas seulement le port.</li>
  <li>CLOSE-WAIT : l'autre côté (ici PostgreSQL, port 5432) a fermé la connexion, mais l'application locale n'a pas fermé sa socket. Les 187 connexions appartiennent à l'API (ports éphémères locaux vers 5432) : c'est un <strong>défaut de l'application</strong>, qui oublie de fermer ses connexions. Elles s'accumulent au fil de la journée et consomment des ressources, d'où la lenteur. Il faut le signaler à l'éditeur ; un redémarrage du service n'est qu'un palliatif.</li>
  <li>Non : TIME-WAIT est normal pour le côté qui a fermé en premier ; il attend de l'ordre de deux minutes sous Windows avant de libérer la connexion. Une connexion en TIME-WAIT n'appartient plus à aucun processus, d'où le PID 0. Le PID 4 est le noyau de Windows (processus « System »), qui porte SMB côté client comme côté serveur.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : chercher un pare-feu alors que le refus est immédiat ; « corriger » une accumulation de TIME-WAIT, qui est un fonctionnement normal ; inverser CLOSE-WAIT (défaut de l'application locale) et TIME-WAIT (attente normale) ; oublier de soustraire la ligne d'en-tête dans un comptage avec <code>wc -l</code>.</p>`
    },
    {
      titre: "Refus, filtrage et fenêtre : interpréter des échanges",
      niveau: 2,
      enonce: `
<p>Partie A. Trois tentatives de connexion depuis <code>PC-SIE-012</code> ont été capturées. Pour chacune, dites ce qui s'est passé et où chercher.</p>
<pre class="terminal">Cas 1
 51 0.000000  10.10.20.117  10.10.10.30  TCP  66  51810 → 8443 [SYN] Seq=0 Win=64240 Len=0 MSS=1460 WS=256 SACK_PERM
 52 0.000391  10.10.10.30   10.10.20.117 TCP  60  8443 → 51810 [RST, ACK] Seq=1 Ack=1 Win=0 Len=0

Cas 2
 71 0.000000  10.10.20.117  10.10.10.20  TCP  66  51822 → 3389 [SYN] Seq=0 Win=64240 Len=0 MSS=1460 WS=256 SACK_PERM
 72 1.003112  10.10.20.117  10.10.10.20  TCP  66  [TCP Retransmission] 51822 → 3389 [SYN] Seq=0 Win=64240 Len=0 MSS=1460 WS=256 SACK_PERM
 73 3.011845  10.10.20.117  10.10.10.20  TCP  66  [TCP Retransmission] 51822 → 3389 [SYN] Seq=0 Win=64240 Len=0 MSS=1460 WS=256 SACK_PERM

Cas 3
 91 0.000000  10.10.20.117  10.10.10.30  TCP  66  51830 → 80 [SYN] Seq=0 Win=64240 Len=0 MSS=1460 WS=256 SACK_PERM
 92 0.000412  10.10.10.30   10.10.20.117 TCP  66  80 → 51830 [SYN, ACK] Seq=0 Ack=1 Win=64240 Len=0 MSS=1460 SACK_PERM WS=128
 93 0.000488  10.10.20.117  10.10.10.30  TCP  54  51830 → 80 [ACK] Seq=1 Ack=1 Win=262656 Len=0
 94 0.000690  10.10.20.117  10.10.10.30  HTTP 571  GET /tournees/ HTTP/1.1
 95 30.00124  10.10.10.30   10.10.20.117 TCP  60  80 → 51830 [ACK] Seq=1 Ack=518 Win=64128 Len=0</pre>
<p>Partie B. Le facteur d'échelle de la fenêtre a été désactivé par erreur sur un serveur : la fenêtre est plafonnée à 65 535 octets. Entre l'agence de Grenoble et le siège, l'aller-retour est de 20 ms.</p>
<ol>
  <li>Quel débit maximal une connexion TCP peut-elle atteindre ?</li>
  <li>Même calcul avec la fenêtre de 262 656 octets vue dans la capture du cours.</li>
  <li>Quelle fenêtre faudrait-il pour remplir une liaison de 500 Mbit/s avec 12 ms d'aller-retour ?</li>
</ol>`,
      correction: `
<p><strong>Partie A</strong></p>
<ul>
  <li><strong>Cas 1 : connexion refusée.</strong> Le serveur répond immédiatement au <code>SYN</code> par un <code>RST</code> : la machine est joignable et aucun pare-feu n'a écarté la tentative, mais aucun programme n'écoute sur le port 8443 (ou il écoute sur une autre adresse). On cherche côté service : est-il démarré, sur quel port et quelle adresse écoute-t-il (<code>ss -tlnp</code>) ?</li>
  <li><strong>Cas 2 : filtrage ou machine injoignable.</strong> Aucune réponse : le poste retransmet son <code>SYN</code> à intervalles croissants (1 s, puis 2 s de plus), puis abandonnera après ses retransmissions, une vingtaine de secondes au total avec les réglages par défaut. Le <code>SYN</code> ou sa réponse a été écarté en chemin : on cherche dans les pare-feu (réseau et pare-feu Windows de SRV-FIC01, qui n'autorise peut-être pas le bureau à distance), le routage, ou la machine elle-même.</li>
  <li><strong>Cas 3 : transport fonctionnel, problème applicatif.</strong> La connexion s'établit, la requête de 517 octets est acquittée (<code>Ack=518</code> = 1 + 517)… mais seulement 30 secondes plus tard, et aucune réponse HTTP n'arrive. Le réseau et TCP ne sont pas en cause ; on cherche dans le service applicatif, ses journaux et ses dépendances (base de données, par exemple).</li>
</ul>
<p><strong>Partie B</strong> (débit maximal = fenêtre / temps d'aller-retour)</p>
<ol>
  <li>65 535 octets × 8 = 524 280 bits par 0,020 s, soit environ <strong>26,2 Mbit/s</strong>, quel que soit le débit de la liaison.</li>
  <li>262 656 × 8 / 0,020 ≈ <strong>105 Mbit/s</strong>.</li>
  <li>Fenêtre = débit × aller-retour = 500 000 000 × 0,012 / 8 = <strong>750 000 octets</strong>, soit plus de onze fois la fenêtre maximale sans facteur d'échelle. D'où l'importance de l'option <em>window scale</em> négociée dans les <code>SYN</code>.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : conclure au filtrage dans le cas 1 (un pare-feu qui écarte ne répond pas, il fait attendre) ; accuser le réseau dans le cas 3 alors que la connexion est établie et la requête acquittée ; oublier la conversion octets-bits dans le calcul de débit ; croire qu'une liaison plus rapide compense une fenêtre trop petite.</p>`
    },
    {
      titre: "Rédiger et corriger des règles de pare-feu",
      niveau: 3,
      enonce: `
<p>Le nouveau pare-feu de l'agence de Grenoble doit laisser passer les flux des postes de l'agence (10.20.20.0/24) vers le siège et Internet. Le prestataire propose les règles suivantes :</p>
<table>
  <thead><tr><th>N°</th><th>Source</th><th>Destination</th><th>Protocole et port</th><th>Action</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>Postes de l'agence</td><td>SRV-DC01, SRV-DC02</td><td>UDP 53</td><td>Autoriser</td></tr>
    <tr><td>2</td><td>Postes de l'agence</td><td>SRV-DC01, SRV-DC02</td><td>TCP 123</td><td>Autoriser</td></tr>
    <tr><td>3</td><td>Postes de l'agence</td><td>SRV-FIC01</td><td>TCP 445</td><td>Autoriser</td></tr>
    <tr><td>4</td><td>Postes de l'agence</td><td>Internet</td><td>Port 443, tous protocoles</td><td>Autoriser</td></tr>
    <tr><td>5</td><td>Postes de l'agence</td><td>Équipements réseau</td><td>TCP 23</td><td>Autoriser</td></tr>
    <tr><td>6</td><td>Internet</td><td>SRV-FIC01</td><td>TCP 3389</td><td>Autoriser</td></tr>
  </tbody>
</table>
<ol>
  <li>Relevez chaque erreur ou omission de ce tableau, expliquez sa conséquence concrète et proposez la règle corrigée.</li>
  <li>Ajoutez les règles manquantes pour : l'application des tournées sur <code>SRV-LNX01</code> (actuellement servie en HTTP), l'administration SSH des serveurs Linux réservée au VLAN 99 ADMIN du siège, la supervision par <code>SRV-SUP01</code> en SNMP (interrogation des équipements de l'agence et réception de leurs alertes).</li>
  <li>La direction veut que le filtrage web par catégories s'applique à tous les postes. Quelle règle sur le port 443 recommandez-vous, et quel sera l'effet pour les utilisateurs ?</li>
  <li>Un technicien vérifie la règle DNS avec <code>Test-NetConnection -ComputerName SRV-DC01 -Port 53</code> et conclut qu'elle fonctionne. Que pensez-vous de ce test ? Proposez un test fiable.</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li><strong>Règle 1, DNS</strong> : incomplète. DNS utilise UDP pour les requêtes courantes mais TCP pour les réponses volumineuses ; il faut <strong>UDP 53 et TCP 53</strong>, sinon certaines résolutions échouent de façon aléatoire.</li>
      <li><strong>Règle 2, NTP</strong> : erreur de protocole. NTP utilise <strong>UDP 123</strong>. En TCP, les postes ne se synchronisent plus, dérivent, et au-delà de 5 minutes d'écart Kerberos refuse l'ouverture de session : c'est exactement le cas réel du cours.</li>
      <li><strong>Règle 3, SMB</strong> : correcte (TCP 445 vers le serveur de fichiers interne).</li>
      <li><strong>Règle 4, « port 443, tous protocoles »</strong> : trop large. Elle autorise aussi UDP 443, donc QUIC et HTTP/3, que de nombreux moteurs de filtrage n'inspectent pas. À remplacer par <strong>TCP 443</strong> vers Internet, complété par une règle de blocage d'UDP 443 (voir question 3).</li>
      <li><strong>Règle 5, Telnet</strong> : à supprimer. Telnet circule entièrement en clair, mots de passe compris ; l'administration des équipements se fait en <strong>SSH (TCP 22)</strong>, et seulement depuis le VLAN d'administration, pas depuis tous les postes.</li>
      <li><strong>Règle 6, RDP depuis Internet</strong> : à supprimer. RDP ne doit jamais être exposé directement sur Internet (pas plus que SMB) ; l'accès distant passe par le VPN de l'entreprise.</li>
    </ul>
  </li>
  <li>Règles à ajouter :
    <table>
      <thead><tr><th>Source</th><th>Destination</th><th>Protocole et port</th><th>Justification</th></tr></thead>
      <tbody>
        <tr><td>Postes de l'agence</td><td>SRV-LNX01 (10.10.10.30)</td><td>TCP 80</td><td>Application des tournées en HTTP ; à basculer en TCP 443 quand elle passera en HTTPS</td></tr>
        <tr><td>VLAN 99 ADMIN (10.10.99.0/24)</td><td>Serveurs Linux</td><td>TCP 22</td><td>Administration chiffrée, réservée aux postes d'administration</td></tr>
        <tr><td>SRV-SUP01 (10.10.10.40)</td><td>Équipements réseau de l'agence</td><td>UDP 161</td><td>Interrogation des agents SNMP</td></tr>
        <tr><td>Équipements réseau de l'agence</td><td>SRV-SUP01</td><td>UDP 162</td><td>Réception des alertes (<em>traps</em>)</td></tr>
      </tbody>
    </table>
    <p>Chaque règle précise toujours <strong>un port et un protocole de transport</strong>, ainsi que des sources et destinations aussi restreintes que possible.</p>
  </li>
  <li><strong>Bloquer UDP 443 en sortie</strong> pour les postes et n'autoriser que TCP 443. Les navigateurs, qui tentent HTTP/3 sur QUIC, se replient d'eux-mêmes sur HTTPS classique en TCP, où le filtrage par catégories s'applique. Les utilisateurs ne voient aucune erreur ; tout au plus quelques sites un peu moins rapides à l'ouverture.</li>
  <li>Le test est insuffisant : <code>Test-NetConnection</code> ne teste que TCP. Il prouve que TCP 53 passe, pas que les requêtes DNS courantes, en UDP, sont autorisées. Un test fiable est une vraie requête applicative : <code>Resolve-DnsName -Name srv-lnx01.ad.durand-transports.example -Server 10.10.10.10</code> (en précisant le serveur à interroger).</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : écrire une règle « port 123 » sans protocole ; conserver Telnet « parce que les vieux équipements l'utilisent » au lieu de planifier leur remplacement ; ouvrir RDP sur Internet « provisoirement » ; valider une règle UDP avec un outil qui ne teste que TCP.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Quelle plage l'IANA réserve-t-elle aux ports dynamiques ou privés, utilisés comme ports éphémères ?", choix: ["0 à 1 023", "1 024 à 49 151", "32 768 à 60 999", "49 152 à 65 535"], bonne: 3, explication: "Les ports dynamiques vont de 49 152 à 65 535, plage que Windows utilise pour ses ports éphémères. 0 à 1 023 sont les ports système, 1 024 à 49 151 les ports enregistrés, et 32 768 à 60 999 est la plage choisie par défaut par Linux, qui ne correspond pas à la recommandation de l'IANA." },
      { q: "Quel service écoute par défaut sur le port TCP 3389 ?", choix: ["Le bureau à distance (RDP)", "WinRM sur HTTP", "Le partage de fichiers SMB", "L'annuaire LDAP"], bonne: 0, explication: "3389 est le port de RDP (avec UDP en complément). WinRM utilise 5985 (HTTP) et 5986 (HTTPS), SMB le port 445 et LDAP le port 389." },
      { q: "Quels ports et protocoles DNS utilise-t-il ?", choix: ["TCP 53 uniquement, pour garantir la fiabilité des réponses", "UDP 67 et 68, comme les autres services d'infrastructure", "UDP 53 et TCP 53", "UDP 123, le port des services de l'annuaire"], bonne: 2, explication: "DNS utilise le port 53 dans les deux protocoles : UDP pour l'essentiel des requêtes, TCP pour les réponses volumineuses et les transferts de zone. UDP 67 et 68 correspondent à DHCP, UDP 123 à NTP." },
      { q: "Sur SRV-LNX01, ss -tlnp montre PostgreSQL en écoute sur 127.0.0.1:5432. Qu'en déduisez-vous ?", choix: ["La base est joignable depuis tous les postes du siège", "La base n'est joignable que depuis le serveur lui-même", "La base n'écoute qu'en UDP", "La base est arrêtée"], bonne: 1, explication: "127.0.0.1 est l'adresse de bouclage : seule une connexion issue de la machine elle-même peut l'atteindre. C'est le réglage normal d'une base utilisée par une application locale. Joignable depuis le réseau, elle écouterait sur 0.0.0.0 ; -t ne montre que TCP, et une ligne LISTEN prouve que le service tourne." },
      { q: "Dans quel ordre se déroule l'ouverture d'une connexion TCP ?", choix: ["ACK, SYN, SYN-ACK", "SYN, ACK, FIN", "SYN, SYN-ACK, ACK", "SYN-ACK, SYN, ACK"], bonne: 2, explication: "Le client envoie SYN, le serveur répond SYN-ACK (son propre SYN et l'acquittement de celui du client), le client confirme par ACK. FIN sert à la fermeture ; les deux autres ordres sont impossibles, car on ne peut acquitter un SYN qui n'a pas été envoyé." },
      { q: "Un client envoie un segment avec seq = 1001 contenant 420 octets de données. Quel acquittement le serveur renvoie-t-il ?", choix: ["ack = 1421", "ack = 1420", "ack = 1001", "ack = 421"], bonne: 0, explication: "L'acquittement indique le prochain octet attendu : 1001 + 420 = 1421. 1420 est le dernier octet reçu, pas le suivant ; 1001 n'acquitterait rien de nouveau ; 421 est la valeur relative qu'afficherait Wireshark, pas le numéro absolu." },
      { q: "Depuis un poste, Test-NetConnection vers le port 8080 d'un serveur échoue en deux secondes, et nc -zv depuis une machine Linux affiche « Connection refused ». Que vérifiez-vous en premier ?", choix: ["Les règles du pare-feu situé entre les deux machines", "La table de routage du poste et sa passerelle par défaut", "Le câble réseau du serveur et le port du commutateur", "L'état et l'adresse d'écoute du service"], bonne: 3, explication: "Un refus immédiat signifie qu'un RST est revenu : la machine est joignable, rien n'a filtré la tentative, mais aucun programme n'écoute sur ce port et cette adresse. Un pare-feu qui écarte ferait attendre ; un problème de routage ou de câble empêcherait toute réponse." },
      { q: "Une tentative de connexion vers un serveur reste sans réponse, puis échoue au bout d'une vingtaine de secondes. Quelle est l'hypothèse principale ?", choix: ["Aucun service n'écoute sur le port demandé", "Un filtrage silencieux en chemin", "Le serveur a renvoyé un RST après un délai", "La connexion précédente est restée en TIME-WAIT"], bonne: 1, explication: "Sans réponse, le client retransmet son SYN plusieurs fois puis abandonne : c'est la signature d'un filtrage silencieux ou d'une machine injoignable. Un port sans service répondrait aussitôt par un RST, et TIME-WAIT concerne une connexion déjà fermée." },
      { q: "Un serveur accumule des centaines de connexions en CLOSE-WAIT. Que faut-il en penser ?", choix: ["C'est normal sur un serveur très actif, comme TIME-WAIT", "C'est le signe d'une attaque par inondation de SYN", "Un défaut de l'application locale", "Le pare-feu bloque les segments FIN envoyés par les clients"], bonne: 2, explication: "CLOSE-WAIT signifie que l'autre côté a fermé et que l'application locale n'a pas encore fermé sa socket ; une accumulation révèle une application qui oublie de fermer ses connexions. C'est TIME-WAIT qui est normal en grand nombre ; une inondation de SYN laisserait des connexions en SYN-RECEIVED." },
      { q: "netstat -ano sur un poste affiche des dizaines de connexions TIME_WAIT vers le serveur web, avec le PID 0. Que faites-vous ?", choix: ["Rien : c'est l'attente normale du côté qui a fermé en premier", "Redémarrer le poste pour libérer les connexions", "Tuer le processus de PID 0", "Ouvrir un ticket auprès de l'éditeur de l'application"], bonne: 0, explication: "Le côté qui ferme en premier patiente en TIME-WAIT (de l'ordre de deux minutes sous Windows) avant de libérer la connexion ; ces connexions n'appartiennent plus à aucun processus, d'où le PID 0. Aucune action n'est nécessaire, et il n'existe pas de processus de PID 0 à arrêter." },
      { q: "Quelle affirmation sur UDP est exacte ?", choix: ["Son en-tête mesure 20 octets et contient un numéro de séquence", "Il a un en-tête de 8 octets, sans connexion ni retransmission", "Il retransmet les datagrammes perdus après trois acquittements en double", "Il impose une poignée de main en trois temps"], bonne: 1, explication: "UDP n'ajoute que les ports, la longueur et une somme de contrôle : 8 octets, sans connexion, sans séquence ni acquittement. Les numéros de séquence, les retransmissions et la poignée de main sont propres à TCP." },
      { q: "Après la mise en service d'un pare-feu à l'agence, les postes dérivent de quelques secondes par jour, et au bout d'un mois des ouvertures de session échouent. La règle NTP autorise TCP 123. Que corrigez-vous ?", choix: ["Rien : le problème vient des horloges matérielles des postes", "Ajouter TCP 445 vers les contrôleurs de domaine", "Passer la règle en TCP 1230", "Autoriser UDP 123"], bonne: 3, explication: "NTP utilise UDP : la règle en TCP ne laisse passer aucune synchronisation. Les horloges dérivent, et au-delà de 5 minutes d'écart Kerberos refuse l'authentification. Une règle se définit toujours par un port et un protocole ; les autres propositions ne rétablissent pas la synchronisation." },
      { q: "Pourquoi bloquer UDP 443 en sortie permet-il d'appliquer un filtrage web qui ne sait pas inspecter QUIC ?", choix: ["Parce que QUIC fonctionne en réalité sur TCP 80, que le filtrage inspecte", "Parce que bloquer UDP 443 coupe tous les sites web, interdits compris", "Parce que les navigateurs se replient sur TCP", "Parce que HTTP/3 n'est pris en charge par aucun navigateur courant"], bonne: 2, explication: "QUIC, qui porte HTTP/3, utilise généralement UDP 443. S'il est bloqué, le navigateur revient de lui-même à HTTPS sur TCP 443, sans erreur visible. Les sites restent accessibles, QUIC ne passe pas par TCP 80, et HTTP/3 est pris en charge par tous les navigateurs courants." },
      { q: "Que fait précisément la commande sudo ss -tlnp ?", choix: ["Elle affiche toutes les connexions UDP établies, avec leur état", "Les sockets TCP en écoute et leur processus", "Elle teste la connexion vers un port distant et affiche le délai", "Elle ferme les connexions restées en TIME-WAIT"], bonne: 1, explication: "-t pour TCP, -l pour les seules sockets en écoute, -n pour les numéros au lieu des noms, -p pour le processus (sudo permet de voir ceux des autres utilisateurs). ss ne fait qu'afficher : il ne teste pas de port distant (c'est le rôle de nc) et ne ferme rien." },
      { q: "Sans facteur d'échelle, la fenêtre TCP plafonne à 65 535 octets. Quel débit maximal une connexion atteint-elle avec 20 ms d'aller-retour ?", choix: ["Environ 26 Mbit/s", "Environ 3,3 Mbit/s", "Environ 1 Gbit/s", "Environ 260 Mbit/s"], bonne: 0, explication: "Débit maximal = fenêtre / aller-retour : 65 535 × 8 / 0,02 ≈ 26,2 Mbit/s, quel que soit le débit de la liaison. 3,3 Mbit/s oublie la conversion en bits, 260 Mbit/s se trompe d'un facteur 10 sur le temps, et 1 Gbit/s ignore la limite imposée par la fenêtre." }
    ]
  },
  tp: {
    titre: "Observer TCP, UDP et les ports en écoute",
    duree: "2 h",
    objectif: "Inventorier les ports en écoute sous Linux et Windows, capturer une connexion TCP complète et vérifier ses numéros de séquence, distinguer un port fermé d'un port filtré, observer TIME-WAIT et le comportement d'UDP vers un port fermé.",
    materiel: [
      "VirtualBox 7 sur votre poste",
      "La VM Debian 13 SRV-LNX01 (10.10.10.30/24) avec nginx, curl, netcat-openbsd et tcpdump (TP précédents)",
      "La VM Windows 11 PC-SIE-012 (10.10.10.117/24) avec Wireshark",
      "Réseau interne VirtualBox LAB"
    ],
    etapes: [
      { titre: "Inventorier les ports en écoute sur le serveur", html: `
<p>Sur SRV-LNX01 :</p>
<pre><code class="lang-bash">sudo ss -tlnp
sudo ss -ulnp
ss -s
sysctl net.ipv4.ip_local_port_range</code></pre>
<p>Pour chaque ligne <code>LISTEN</code>, notez le port, l'adresse d'écoute (toutes les adresses ou bouclage seulement) et le processus. Attendu au minimum : nginx sur le port 80, en IPv4 (<code>0.0.0.0:80</code>) et en IPv6 (<code>[::]:80</code>), et sshd sur le port 22 si le serveur SSH est installé. Relevez la plage de ports éphémères (32 768 à 60 999 par défaut).</p>` },
      { titre: "Inventorier les ports en écoute sur le poste", html: `
<p>Sur PC-SIE-012, dans PowerShell :</p>
<pre><code class="lang-powershell">netstat -ano | Select-String "LISTENING"
Get-NetTCPConnection -State Listen | Sort-Object LocalPort |
    Select-Object LocalAddress, LocalPort, OwningProcess,
        @{ Name = 'Processus'; Expression = { (Get-Process -Id $_.OwningProcess).ProcessName } }
Get-NetUDPEndpoint | Sort-Object LocalPort | Select-Object -First 10
netsh int ipv4 show dynamicport tcp</code></pre>
<p>Identifiez les ports 135 et 445 (portés par des services Windows, le 445 par le PID 4, processus « System »), et toute autre écoute inattendue, que vous expliquerez. Relevez la plage de ports éphémères de Windows (port de démarrage 49152, 16384 ports).</p>` },
      { titre: "Capturer une connexion TCP complète", html: `
<p>Lancez Wireshark sur PC-SIE-012 avec le filtre d'affichage <code>tcp.port == 80</code>, puis :</p>
<pre><code class="lang-powershell">curl.exe -s -o NUL http://10.10.10.30/</code></pre>
<p><code>curl</code> ouvre une connexion, télécharge la page puis ferme lui-même la connexion. Repérez dans la capture : la poignée de main (<code>SYN</code>, <code>SYN, ACK</code>, <code>ACK</code>), la requête, la réponse, et la fermeture par <code>FIN</code> dans chaque sens. Notez les options du <code>SYN</code> (<code>MSS</code>, <code>WS</code>, <code>SACK_PERM</code>) et l'état final attendu sur le poste, qui a fermé en premier.</p>` },
      { titre: "Vérifier les numéros de séquence", html: `
<p>Dans le volet de détail d'un segment TCP, dépliez <em>Transmission Control Protocol</em> : Wireshark affiche le numéro relatif et, entre parenthèses ou sur une ligne <em>raw</em>, le numéro absolu. Relevez les numéros absolus du <code>SYN</code> et du <code>SYN, ACK</code>, la longueur de la requête (<code>Len</code>) et l'acquittement renvoyé par le serveur. Vérifiez par le calcul :</p>
<ul>
  <li>ack du <code>SYN, ACK</code> = seq du <code>SYN</code> + 1 ;</li>
  <li>ack du serveur après la requête = seq de la requête + <code>Len</code> ;</li>
  <li>ack du dernier segment du client = seq du <code>FIN</code> du serveur + 1.</li>
</ul>
<p>Juste après, affichez sur le poste les connexions en attente :</p>
<pre><code class="lang-powershell">netstat -ano | Select-String "TIME_WAIT"</code></pre>
<p>Attendu : une ligne <code>10.10.10.117:xxxxx 10.10.10.30:80 TIME_WAIT 0</code>, qui disparaît après environ deux minutes.</p>` },
      { titre: "Port fermé : un refus immédiat", html: `
<p>Aucun service n'écoute sur le port 8080 du serveur. Depuis le poste, avec Wireshark toujours actif (filtre <code>tcp.port == 8080</code>) :</p>
<pre><code class="lang-powershell">Measure-Command { Test-NetConnection -ComputerName 10.10.10.30 -Port 8080 } | Select-Object TotalSeconds</code></pre>
<p>Puis, sur SRV-LNX01, testez le même port en local :</p>
<pre><code class="lang-bash">nc -zv -w 3 127.0.0.1 8080
nc -zv -w 3 127.0.0.1 80</code></pre>
<p>Attendu : dans Wireshark, chaque <code>SYN</code> reçoit aussitôt un <code>[RST, ACK]</code> ; Windows retente brièvement, et la commande se termine en quelques secondes au plus. <code>nc</code> affiche <code>Connection refused</code> pour 8080 et <code>succeeded!</code> pour 80. Conclusion à rédiger : machine joignable, rien n'écoute, aucun filtrage.</p>` },
      { titre: "Port filtré : une attente puis un échec", html: `
<p>Le pare-feu de Windows 11, actif par défaut, écarte la plupart des connexions entrantes sur un réseau non identifié comme ce laboratoire. Depuis SRV-LNX01, avec tcpdump dans un second terminal (ou une seconde session) :</p>
<pre><code class="lang-bash">sudo tcpdump -i enp0s3 -n host 10.10.10.117 and tcp
time nc -zv -w 3 10.10.10.117 445
time nc -zv -w 3 10.10.10.117 9999</code></pre>
<p>Résultat attendu, à vérifier sur votre installation : aucune réponse ne revient, tcpdump ne montre que les <code>SYN</code> du serveur (éventuellement retransmis), et <code>nc</code> abandonne au bout du délai de 3 secondes avec un message de délai dépassé. Si une connexion réussit, le profil réseau ou le pare-feu de votre VM est réglé différemment : notez-le. Comparez avec l'étape précédente et complétez le tableau du cours : refus immédiat (service) ou attente puis échec (filtrage).</p>` },
      { titre: "UDP vers un port fermé", html: `
<p>Aucun serveur DNS ne tourne sur SRV-LNX01. Depuis le poste, avec Wireshark filtré sur <code>udp.port == 53 || icmp</code>, posez une vraie question DNS à cette machine :</p>
<pre><code class="lang-powershell">Resolve-DnsName -Name srv-lnx01.ad.durand-transports.example -Server 10.10.10.30 -DnsOnly</code></pre>
<p>Attendu : la requête part en UDP vers le port 53 ; le serveur, dont le port est fermé, répond par un message ICMP <em>Destination unreachable (Port unreachable)</em> ; la commande échoue avec un message d'erreur. Comparez avec TCP : il n'y a ni poignée de main ni <code>RST</code>, et <code>Test-NetConnection</code> ne pourrait pas tester ce port UDP. Notez que, derrière un pare-feu qui écarte silencieusement, le client n'aurait rien reçu du tout.</p>` },
      { titre: "Rédiger la synthèse", html: `
<p>Construisez un tableau de synthèse avec, pour chaque cas observé (connexion réussie, port fermé, port filtré, UDP fermé) : la commande, ce que montre la capture, le message obtenu, la durée et la conclusion de diagnostic. Ajoutez le calcul vérifié des numéros de séquence et d'acquittement, et l'inventaire commenté des ports en écoute des deux machines.</p>` }
    ],
    verification: [
      "L'inventaire des ports en écoute du serveur et du poste précise, pour chaque port, l'adresse d'écoute et le processus",
      "La capture montre la poignée de main, la requête, la réponse et la fermeture par FIN, et les trois égalités sur les numéros de séquence sont vérifiées",
      "Une ligne TIME_WAIT vers 10.10.10.30:80 apparaît sur le poste après le curl, avec le PID 0",
      "Le test du port 8080 montre un RST immédiat et nc affiche Connection refused",
      "Le test vers le poste depuis le serveur montre des SYN sans réponse et un abandon après le délai, ou l'écart de configuration est expliqué",
      "La requête DNS vers 10.10.10.30 provoque un message ICMP Port unreachable visible dans Wireshark"
    ],
    pourAllerPlusLoin: `
<p>Sur SRV-LNX01, lancez un petit service d'écoute avec <code>nc -l 8080</code> (netcat-openbsd), puis testez de nouveau le port 8080 depuis le poste : la connexion réussit. Recommencez avec <code>nc -l 127.0.0.1 8080</code> et observez le refus depuis le poste : vous venez de reproduire le cas réel de nginx qui écoutait sur la seule adresse de bouclage. Enfin, comparez à l'aide d'un poste disposant d'Internet le chargement d'un grand site avec le filtre <code>udp.port == 443</code> : vous y verrez peut-être QUIC, qui sera étudié plus en détail avec les pare-feu au chapitre m13-c03.</p>`
  }
});

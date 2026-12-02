COURSE.registerExos({
  id: "m05-c02",
  exercices: [
    {
      titre: "Ordonner les couches, nommer les PDU",
      niveau: 1,
      enonce: `
<p>Les sept couches du modèle OSI ont été mélangées : <em>Transport, Application, Liaison de données, Session, Physique, Réseau, Présentation</em>.</p>
<ol>
  <li>Remettez-les dans l'ordre, de la couche 1 à la couche 7, avec leur numéro.</li>
  <li>Pour chaque couche, indiquez le nom de son unité de données (PDU) et l'adresse ou l'identifiant qu'elle utilise, quand il y en a un.</li>
  <li>Placez chacun des éléments suivants dans la couche qui lui correspond le mieux : <code>HTTP</code>, câble RJ45, <code>IPv4</code>, commutateur, <code>UDP</code>, routeur, codage UTF-8, concentrateur, <code>Ethernet</code>, ouverture et reprise d'un dialogue (RPC), <code>SSH</code>, point d'accès Wi-Fi.</li>
</ol>`,
      correction: `
<table>
  <thead><tr><th>N°</th><th>Couche</th><th>PDU</th><th>Adresse utilisée</th><th>Éléments de la liste</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>Physique</td><td>Bit</td><td>Aucune</td><td>Câble RJ45, concentrateur</td></tr>
    <tr><td>2</td><td>Liaison de données</td><td>Trame</td><td>Adresse MAC</td><td>Ethernet, commutateur, point d'accès Wi-Fi</td></tr>
    <tr><td>3</td><td>Réseau</td><td>Paquet</td><td>Adresse IP</td><td>IPv4, routeur</td></tr>
    <tr><td>4</td><td>Transport</td><td>Segment (TCP) ou datagramme (UDP)</td><td>Numéro de port</td><td>UDP</td></tr>
    <tr><td>5</td><td>Session</td><td>Données</td><td>Aucune propre</td><td>Ouverture et reprise d'un dialogue (RPC)</td></tr>
    <tr><td>6</td><td>Présentation</td><td>Données</td><td>Aucune propre</td><td>Codage UTF-8</td></tr>
    <tr><td>7</td><td>Application</td><td>Données</td><td>Nom, URL</td><td>HTTP, SSH</td></tr>
  </tbody>
</table>
<p>Moyen mnémotechnique du cours, de la couche 1 à la couche 7 : « <strong>P</strong>our <strong>L</strong>e <strong>R</strong>éseau, <strong>T</strong>out <strong>S</strong>e <strong>P</strong>asse <strong>A</strong>utomatiquement ».</p>
<p><strong>Erreurs fréquentes</strong> : inverser session et présentation ; appeler « paquet » une trame Ethernet ou un segment TCP ; classer le point d'accès en couche 1 parce qu'il émet des ondes (il travaille avec des adresses MAC, comme le commutateur) ; classer le navigateur en couche 7 : c'est un logiciel qui <em>utilise</em> HTTP, la couche 7 est le protocole.</p>`
    },
    {
      titre: "À quelle couche ce symptôme ?",
      niveau: 1,
      enonce: `
<p>Le support de Transports Durand a reçu les signalements suivants. Pour chacun, indiquez la couche OSI la plus probablement en cause et justifiez en une phrase.</p>
<ol>
  <li>Windows affiche « Câble réseau non connecté » sur le poste d'un comptable.</li>
  <li>Un export CSV ouvert sur un poste affiche « TournÃ©es » au lieu de « Tournées ».</li>
  <li>Le poste répond au ping de sa passerelle et du serveur, mais <code>Test-NetConnection</code> vers le port 8443 de l'application échoue.</li>
  <li>Sur un serveur Linux, <code>ip -br link</code> affiche l'interface <code>DOWN</code>.</li>
  <li>Le poste a l'adresse 10.10.30.45 alors qu'il est branché dans le VLAN 20 des utilisateurs (réseau 10.10.20.0/24), et sa passerelle ne répond pas.</li>
  <li>Une nouvelle imprimante apparaît bien sur son port du commutateur, mais dans le VLAN 10 des serveurs au lieu du VLAN 20.</li>
  <li><code>Resolve-DnsName SRV-LNX01</code> échoue, alors que <code>ping 10.10.10.30</code> fonctionne.</li>
  <li>Le port d'un commutateur accumule des milliers d'erreurs en quelques minutes.</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Couche 1</strong> : aucun signal sur le support (câble débranché, abîmé, prise murale ou port défectueux).</li>
  <li><strong>Couche 6</strong> : les octets sont arrivés intacts, mais ils ne sont pas décodés avec le bon jeu de caractères (UTF-8 lu comme un autre codage). Le réseau n'est pas en cause.</li>
  <li><strong>Couche 4</strong> : le ping prouve que les couches 1 à 3 fonctionnent ; c'est l'accès au port du service qui échoue (service arrêté ou filtrage).</li>
  <li><strong>Couche 1</strong> : l'interface n'a pas de lien.</li>
  <li><strong>Couche 3</strong> : l'adressage logique ne correspond pas au réseau dans lequel le poste se trouve.</li>
  <li><strong>Couche 2</strong> : l'adresse MAC est vue (couche 2 fonctionnelle), mais dans un réseau de couche 2 (VLAN) qui ne correspond pas à l'adresse de couche 3 de l'imprimante. C'est le cas réel du cours.</li>
  <li><strong>Couche 7</strong> : la résolution de noms (DNS) est un service applicatif ; les couches 1 à 3 fonctionnent, puisque le ping par adresse réussit.</li>
  <li><strong>Couche 1</strong>, le plus souvent : des erreurs en grand nombre sur un port signalent un câble ou une connectique défectueux. Ce sont des trames rejetées par le contrôle de la couche 2 (FCS), mais la cause se situe au niveau du support.</li>
</ol>
<p><strong>Erreur fréquente</strong> : classer le cas 7 en couche 3 parce que « le DNS donne une adresse IP ». Le DNS est un protocole d'application qui <em>fournit</em> une adresse ; c'est le cas 5, une adresse incorrecte sur le poste, qui relève de la couche 3.</p>`
    },
    {
      titre: "Suivre une requête à travers le commutateur et le routeur",
      niveau: 2,
      enonce: `
<p><code>PC-SIE-012</code> (10.10.20.117, VLAN 20) ouvre un partage sur <code>SRV-FIC01</code> (10.10.10.20, VLAN 10), sur le port TCP 445 (SMB). La requête traverse dans l'ordre : le commutateur d'étage <code>SW-SIE-02</code>, la passerelle 10.10.20.254 (qui route entre les VLAN), le commutateur <code>SW-SIE-01</code>, puis arrive au serveur.</p>
<ol>
  <li>Pour chaque équipement traversé, indiquez la couche la plus haute qu'il traite et l'information qu'il examine pour décider.</li>
  <li>Complétez le tableau suivant pour la trame émise par le poste (avant la passerelle) et pour celle reçue par le serveur (après la passerelle) : adresse MAC source, adresse MAC de destination, adresse IP source, adresse IP de destination, port de destination.</li>
  <li>Quelles machines lisent l'en-tête TCP ? Comment s'appelle ce dialogue entre couches de même niveau ?</li>
  <li>Un collègue affirme : « le commutateur SW-SIE-02 a bloqué la connexion parce qu'il n'aime pas le port 445 ». Que lui répondez-vous ?</li>
</ol>`,
      correction: `
<ol>
  <li>
    <table>
      <thead><tr><th>Équipement</th><th>Couche la plus haute</th><th>Ce qu'il examine</th></tr></thead>
      <tbody>
        <tr><td>SW-SIE-02</td><td>2</td><td>Adresse MAC de destination</td></tr>
        <tr><td>Passerelle 10.10.20.254</td><td>3</td><td>Adresse IP de destination et table de routage</td></tr>
        <tr><td>SW-SIE-01</td><td>2</td><td>Adresse MAC de destination</td></tr>
        <tr><td>SRV-FIC01</td><td>7</td><td>Toutes les couches, jusqu'à la requête SMB</td></tr>
      </tbody>
    </table>
  </li>
  <li>
    <table>
      <thead><tr><th>Champ</th><th>Trame avant la passerelle (VLAN 20)</th><th>Trame après la passerelle (VLAN 10)</th></tr></thead>
      <tbody>
        <tr><td>MAC source</td><td>PC-SIE-012</td><td>Passerelle, interface du VLAN 10</td></tr>
        <tr><td>MAC destination</td><td>Passerelle, interface du VLAN 20</td><td>SRV-FIC01</td></tr>
        <tr><td>IP source</td><td>10.10.20.117</td><td>10.10.20.117 (inchangée)</td></tr>
        <tr><td>IP destination</td><td>10.10.10.20</td><td>10.10.10.20 (inchangée)</td></tr>
        <tr><td>Port de destination</td><td>445</td><td>445 (inchangé)</td></tr>
      </tbody>
    </table>
    <p>La passerelle reconstruit une nouvelle trame : les adresses MAC changent à chaque réseau traversé, alors que le paquet IP reste le même de bout en bout, à quelques champs près (le TTL est décrémenté). La trame émise par le poste n'est jamais adressée à la MAC du serveur, qui se trouve dans un autre réseau.</p>
  </li>
  <li>Seuls le poste et le serveur lisent l'en-tête TCP : c'est la <strong>communication de pair à pair</strong> entre les couches transport des deux extrémités. Les commutateurs et la passerelle ne remontent pas jusqu'à la couche 4 (sauf si un équipement applique un filtrage sur les ports, comme un pare-feu).</li>
  <li>Dans son rôle de base, un commutateur ne remonte qu'à la couche 2 : il ne voit ni les adresses IP ni, a fortiori, les ports TCP. S'il y a un blocage sur le port 445, il faut le chercher dans un pare-feu (réseau ou local) ou du côté du service sur le serveur.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : penser que la trame porte la MAC du serveur dès le départ ; croire que l'adresse IP source est remplacée par celle de la passerelle (cela n'arrive qu'avec une traduction d'adresses, voir m06-c05) ; attribuer aux commutateurs un filtrage par port TCP.</p>`
    },
    {
      titre: "Lire les relevés d'un ticket et situer la panne",
      niveau: 2,
      enonce: `
<p>Une utilisatrice de <code>PC-SIE-012</code> ne peut plus ouvrir le module de facturation de l'application de suivi des tournées, servi sur le port 8443 de <code>SRV-LNX01</code>. La messagerie et Internet fonctionnent. Le technicien de premier niveau a collé ces relevés dans le ticket :</p>
<pre class="terminal">PS&gt; Get-NetAdapter -Name Ethernet | Select-Object Name, Status, LinkSpeed

Name     Status LinkSpeed
----     ------ ---------
Ethernet Up     1 Gbps

PS&gt; Get-NetNeighbor -IPAddress 10.10.20.254

ifIndex IPAddress    LinkLayerAddress  State     PolicyStore
------- ---------    ----------------  -----     -----------
12      10.10.20.254 00-1A-2B-3C-4D-5E Reachable ActiveStore

PS&gt; ping -n 2 10.10.10.30

Envoi d'une requête 'Ping'  10.10.10.30 avec 32 octets de données :
Réponse de 10.10.10.30 : octets=32 temps&lt;1ms TTL=63
Réponse de 10.10.10.30 : octets=32 temps&lt;1ms TTL=63
[...]

PS&gt; Test-NetConnection -ComputerName SRV-LNX01 -Port 8443
AVERTISSEMENT : TCP connect to (10.10.10.30 : 8443) failed
ComputerName           : SRV-LNX01
RemoteAddress          : 10.10.10.30
RemotePort             : 8443
InterfaceAlias         : Ethernet
SourceAddress          : 10.10.20.117
PingSucceeded          : True
PingReplyDetails (RTT) : 0 ms
TcpTestSucceeded       : False</pre>
<ol>
  <li>Pour chaque relevé, indiquez la couche qu'il valide ou invalide.</li>
  <li>Le nom <code>SRV-LNX01</code> a-t-il été résolu ? Qu'en concluez-vous pour la couche 7 ?</li>
  <li>Où se situe la panne ? Quelle approche de dépannage adoptez-vous maintenant, et quelles sont vos deux prochaines vérifications ?</li>
  <li>Rédigez la note de ticket au format recommandé par le cours.</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li><code>Get-NetAdapter</code> : lien actif à 1 Gbps, <strong>couche 1 OK</strong>.</li>
      <li><code>Get-NetNeighbor</code> : le poste connaît l'adresse MAC de sa passerelle, entrée joignable, <strong>couche 2 OK</strong>.</li>
      <li><code>ping 10.10.10.30</code> : le serveur répond à travers la passerelle, <strong>couche 3 OK</strong> de bout en bout.</li>
      <li><code>Test-NetConnection -Port 8443</code> : <code>TcpTestSucceeded : False</code>, <strong>couche 4 KO</strong> vers ce port.</li>
    </ul>
  </li>
  <li>Oui : <code>RemoteAddress : 10.10.10.30</code> montre que le nom a été traduit en adresse. La résolution de noms fonctionne ; mais la couche 7 du service lui-même n'a pas pu être testée, puisque la connexion de couche 4 a échoué.</li>
  <li>La panne se situe à la <strong>couche 4</strong>, sur le chemin du port 8443 : soit aucun service n'écoute sur ce port de SRV-LNX01, soit un filtrage bloque ce port. Le symptôme est limité à une application alors que le reste fonctionne : on poursuit en <strong>approche descendante</strong>, côté serveur. Prochaines vérifications : sur SRV-LNX01, le service de facturation est-il démarré et écoute-t-il sur le port 8443 (<code>ss -tln</code>) ? Puis, s'il écoute, un pare-feu (local ou réseau) bloque-t-il ce port ?</li>
  <li>Note de ticket : « Couche 1 OK (lien 1 Gbps), couche 2 OK (MAC de la passerelle connue), couche 3 OK (ping de SRV-LNX01 réussi, nom résolu en 10.10.10.30), couche 4 KO (port 8443 injoignable depuis PC-SIE-012). Escalade vers l'administrateur de SRV-LNX01 : vérifier l'état du service de facturation et le filtrage du port 8443. »</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : redémarrer le poste ou changer son câble alors que les couches 1 à 3 sont validées ; conclure « le serveur est en panne » alors qu'il répond au ping ; écrire « réseau KO » dans le ticket sans préciser la couche, ce qui oblige le collègue suivant à tout refaire.</p>`
    },
    {
      titre: "Choisir l'approche de dépannage et classer les cas limites",
      niveau: 3,
      enonce: `
<p>Partie A. Pour chacun des trois incidents, choisissez l'approche (ascendante, descendante ou « diviser pour régner ») et justifiez-la. Puis proposez les quatre premiers tests dans l'ordre, avec pour chacun la commande (Windows ou Linux), le résultat attendu si tout va bien et la couche validée.</p>
<ol>
  <li>Après des travaux d'électricité, aucun poste du premier étage n'a de réseau ; les autres étages fonctionnent.</li>
  <li>Le logiciel de gestion du transport affiche « serveur indisponible » pour tous les utilisateurs du siège ; la messagerie et Internet fonctionnent.</li>
  <li>Un utilisateur appelle : « Internet ne marche pas », sans autre précision.</li>
</ol>
<p>Partie B. Un stagiaire veut ranger chaque protocole dans exactement une couche OSI. Expliquez pourquoi c'est délicat pour ARP, ICMP et TLS, et donnez deux autres limites du modèle OSI.</p>`,
      correction: `
<p><strong>Partie A</strong></p>
<ol>
  <li><strong>Approche ascendante.</strong> Tout un étage est touché, juste après des travaux : la cause probable est matérielle (alimentation ou câblage du commutateur d'étage, rocade coupée). Tests : (1) voyants et état du commutateur d'étage, puis <code>Get-NetAdapter</code> sur un poste : <code>Status Up</code> attendu, couche 1 ; (2) sur le commutateur, les ports actifs et les adresses MAC apprises, couche 2 ; (3) <code>ping</code> de la passerelle 10.10.20.254 depuis un poste, couche 3 ; (4) accès à une ressource applicative (partage sur SRV-FIC01), couches 4 à 7. Il est inutile d'aller plus haut tant qu'une couche basse échoue.</li>
  <li><strong>Approche descendante.</strong> Le symptôme est limité à une seule application alors que le reste fonctionne : les couches 1 à 3 des postes sont disculpées d'emblée. Tests : (1) le message exact de l'application, couche 7 ; (2) <code>Test-NetConnection -ComputerName SRV-LNX01 -Port</code> suivi du port de l'application, couche 4 ; (3) sur le serveur, <code>ss -tln</code> pour vérifier qu'un service écoute sur ce port ; (4) <code>ping 10.10.10.30</code> pour confirmer que le serveur est joignable, couche 3. C'est le cas réel du cours : un service non relancé après des mises à jour. Redémarrer un commutateur dans cette situation aggraverait l'incident.</li>
  <li><strong>Diviser pour régner.</strong> Le symptôme est vague : on commence au milieu par un test de couche 3. (1) <code>ping 10.10.20.254</code> (passerelle) : s'il échoue, on descend vers les couches 1 et 2 (<code>Get-NetAdapter</code>, <code>Get-NetNeighbor</code>) ; s'il réussit, (2) <code>ping</code> d'une adresse IP sur Internet, couche 3 de bout en bout ; (3) <code>Resolve-DnsName</code> d'un nom de site, couche 7 (résolution de noms) ; (4) ouverture du site dans le navigateur, couche 7. Un ping d'adresse qui réussit avec une résolution de noms qui échoue désigne le DNS, pas « Internet ».</li>
</ol>
<p><strong>Partie B</strong></p>
<ul>
  <li><strong>ARP</strong> fait le lien entre adresses IP (couche 3) et adresses MAC (couche 2), mais il est transporté directement dans des trames Ethernet, sans IP : on le place souvent « entre 2 et 3 ».</li>
  <li><strong>ICMP</strong> sert la couche 3 (messages d'erreur et de diagnostic, <code>ping</code>) mais voyage lui-même dans des paquets IP.</li>
  <li><strong>TLS</strong>, qui chiffre HTTPS, est classé selon les auteurs en couche 4, 5, 6 ou 7 : il assure un chiffrement (fonction de présentation) au-dessus de TCP, pour le compte d'une application.</li>
  <li>Autres limites : la pile réellement utilisée est TCP/IP, en quatre couches (m05-c03) ; les couches 5 et 6 n'existent pas comme entités distinctes dans la plupart des implémentations ; les équipements modernes enjambent les couches (commutateur de niveau 3, pare-feu de nouvelle génération) ; les tunnels et VPN transportent une couche basse au-dessus d'une couche haute.</li>
</ul>
<p>Le modèle reste utile comme langage commun et comme méthode ; ce qu'il faut éviter, c'est d'en faire un dogme.</p>
<p><strong>Erreurs fréquentes</strong> : appliquer la même approche à tous les tickets ; commencer par l'application quand tout un étage est noir ; oublier de valider chaque couche par un test dont on connaît le résultat attendu.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Dans quel ordre se succèdent les couches du modèle OSI, de la couche 1 à la couche 7 ?", choix: ["Physique, Réseau, Liaison, Transport, Présentation, Session, Application", "Physique, Liaison, Réseau, Transport, Session, Présentation, Application", "Application, Présentation, Session, Transport, Réseau, Liaison, Physique", "Physique, Liaison, Transport, Réseau, Session, Application, Présentation"], bonne: 1, explication: "De 1 à 7 : Physique, Liaison, Réseau, Transport, Session, Présentation, Application (« Pour Le Réseau, Tout Se Passe Automatiquement »). La troisième proposition donne l'ordre inverse, de 7 à 1 ; les deux autres intervertissent des couches." },
      { q: "Comment s'appelle l'unité de données (PDU) de la couche 3 ?", choix: ["La trame", "Le segment", "Le paquet", "Le bit"], bonne: 2, explication: "La couche réseau manipule des paquets. La trame est la PDU de la couche 2, le segment celle de la couche 4 avec TCP, et le bit celle de la couche 1." },
      { q: "Quelles sont les PDU de la couche transport ?", choix: ["Le segment pour TCP et le datagramme pour UDP", "Le paquet pour TCP et la trame pour UDP", "Les données pour TCP et le bit pour UDP", "La trame pour les deux protocoles"], bonne: 0, explication: "Avec TCP, la PDU de couche 4 est le segment ; avec UDP, le datagramme. Le paquet est la PDU de la couche 3, la trame celle de la couche 2, les données celles des couches 5 à 7." },
      { q: "Quel équipement, dans son rôle de base, ne remonte pas au-delà de la couche 2 ?", choix: ["Le routeur", "Le pare-feu de nouvelle génération", "Le serveur web", "Le commutateur"], bonne: 3, explication: "Le commutateur décide d'après les adresses MAC : couche 2. Le routeur lit les adresses IP (couche 3), le pare-feu de nouvelle génération va jusqu'au contenu applicatif (couche 7) et un serveur traite toutes les couches." },
      { q: "Un export s'affiche avec « Ã© » à la place de « é » sur le poste d'un utilisateur. À quelle couche se situe le problème ?", choix: ["Couche 1 : le câble abîmé altère certains bits, toujours les mêmes", "Couche 6 : les octets sont intacts mais mal décodés", "Couche 3 : le paquet a été fragmenté en chemin et mal réassemblé par le poste", "Couche 2 : le FCS a détecté une erreur et corrigé la trame"], bonne: 1, explication: "La représentation des données (codage UTF-8 ou autre) relève de la couche présentation. Un câble défectueux ou une erreur détectée par le FCS provoqueraient des trames jetées, pas des caractères remplacés de façon systématique ; aucune fragmentation n'altère le texte." },
      { q: "Un poste affiche « Câble réseau non connecté » et le voyant de sa carte est éteint. Par quoi commencez-vous ?", choix: ["Vérifier le cordon, la prise et le port", "Vider le cache DNS du poste puis relancer la résolution du nom du serveur", "Tester le port 445 du serveur de fichiers avec Test-NetConnection", "Réinstaller le navigateur et effacer son historique"], bonne: 0, explication: "Ces symptômes désignent la couche 1 : il n'y a pas de signal sur le support. Tant qu'elle n'est pas rétablie, rien au-dessus ne peut fonctionner ; DNS, ports et navigateur sont des tests de couches supérieures, inutiles à ce stade." },
      { q: "Lorsqu'un paquet traverse un routeur, qu'est-ce qui change ?", choix: ["Les adresses IP source et destination, remplacées par celles du routeur", "Les ports TCP, renumérotés à chaque saut", "Les adresses MAC (nouvelle trame)", "Rien du tout : le routeur transmet la trame telle quelle"], bonne: 2, explication: "Le routeur retire la trame reçue et en construit une nouvelle, avec ses propres adresses MAC ; le paquet IP reste le même de bout en bout, TTL décrémenté mis à part. Les adresses IP ne changent qu'en cas de traduction d'adresses, et les ports ne sont pas touchés." },
      { q: "Qui lit l'en-tête TCP ajouté par la couche transport de l'émetteur ?", choix: ["Chaque commutateur traversé", "Chaque routeur traversé", "La couche réseau du destinataire", "La couche transport du destinataire"], bonne: 3, explication: "C'est la communication de pair à pair : chaque couche dialogue avec son homologue distante et lit l'en-tête qu'elle a ajouté. Les commutateurs s'arrêtent à la couche 2, les routeurs à la couche 3 (hors filtrage), et la couche réseau du destinataire ne lit que l'en-tête IP." },
      { q: "Seul le logiciel de gestion du transport est en panne ; la messagerie et Internet fonctionnent. Quelle approche de dépannage choisissez-vous ?", choix: ["Ascendante, en commençant par les câbles des postes", "Descendante, en partant de l'application et du port du service", "Redémarrer d'abord tous les commutateurs", "Diviser pour régner en commençant par la couche 1"], bonne: 1, explication: "Le symptôme est limité à une application alors que le reste fonctionne : les couches 1 à 3 des postes sont disculpées, l'approche descendante est la plus rapide. Partir des câbles fait perdre du temps, redémarrer les commutateurs aggrave l'incident, et « diviser pour régner » commence au milieu (couche 3), pas à la couche 1." },
      { q: "Test-NetConnection vers SRV-FIC01 sur le port 445 renvoie TcpTestSucceeded : True, mais l'utilisateur n'accède pas à son partage. Où cherchez-vous ?", choix: ["Le câble du poste, qui a pu se débrancher entre deux tests", "La passerelle par défaut, qui filtre peut-être le partage", "Les droits, l'authentification ou le service de partage", "La carte réseau du serveur, qui négocie une vitesse trop basse"], bonne: 2, explication: "Une connexion TCP réussie prouve que les couches 1 à 4 fonctionnent de bout en bout, résolution du nom comprise. Câble, passerelle et carte réseau sont donc hors de cause ; le problème se situe dans les couches hautes." },
      { q: "Dans les normes IEEE 802, quelle couche est divisée en sous-couches MAC et LLC ?", choix: ["La couche 2, liaison de données", "La couche 1, physique", "La couche 3, réseau", "La couche 4, transport"], bonne: 0, explication: "La couche liaison est divisée en sous-couche MAC, propre à chaque technologie (Ethernet, Wi-Fi), et sous-couche LLC (IEEE 802.2), qui fait l'interface avec la couche réseau. Les autres couches ne sont pas découpées ainsi." },
      { q: "Que fait Ethernet d'une trame dont le FCS ne correspond pas au contenu ?", choix: ["Il la corrige grâce aux informations redondantes du FCS", "Il demande immédiatement sa retransmission à l'émetteur", "Il la transmet en signalant l'erreur à l'application", "Il la jette, sans retransmission"], bonne: 3, explication: "Le FCS permet seulement de détecter une trame corrompue. Ethernet la jette, sans correction ni retransmission ; TCP, par exemple, constatera l'absence d'acquittement et renverra les données. Aucune trame corrompue n'est livrée à l'application." },
      { q: "Pourquoi place-t-on souvent ARP « entre les couches 2 et 3 » ?", choix: ["Parce qu'il utilise les ports TCP pour transporter les adresses MAC", "Parce qu'il chiffre les adresses MAC avant de les confier à IP", "Parce qu'il relie IP et MAC mais voyage dans la trame, sans IP", "Parce qu'il ne fonctionne qu'en Wi-Fi, entre la radio et le réseau"], bonne: 2, explication: "ARP sert la couche 3 (trouver la MAC qui correspond à une adresse IP) mais voyage directement dans des trames Ethernet. Il n'utilise ni TCP ni le chiffrement, et fonctionne sur tout réseau Ethernet ou Wi-Fi." },
      { q: "Face à un vague « Internet ne marche pas », vous commencez par un ping de la passerelle, qui réussit. Que pouvez-vous en déduire ?", choix: ["Le problème vient forcément du câble, qu'il faut remplacer avant tout autre test", "Le problème vient forcément de la carte réseau du poste", "Il faut maintenant redescendre tester les couches 1 et 2 du poste", "Les couches 1 à 3 jusqu'à la passerelle sont validées"], bonne: 3, explication: "C'est le principe de « diviser pour régner » : un ping réussi valide les couches 1 à 3 entre le poste et la passerelle. Câble et carte sont disculpés, et il est inutile de redescendre ; on teste ensuite une adresse sur Internet, puis la résolution de noms." },
      { q: "Un pare-feu bloque l'accès aux sites de jeux d'argent en reconnaissant l'URL demandée. Jusqu'à quelle couche travaille-t-il ?", choix: ["Couche 3", "Couche 7", "Couche 2", "Couche 4"], bonne: 1, explication: "Reconnaître une URL ou une application suppose d'analyser le contenu applicatif : c'est le propre d'un pare-feu de nouvelle génération, en couche 7. Un pare-feu à filtrage de paquets s'arrête aux adresses et aux ports (couches 3 et 4), et la couche 2 ne voit que des adresses MAC." }
    ]
  },
  tp: {
    titre: "Diagnostiquer couche par couche entre un poste et un serveur",
    duree: "2 h",
    objectif: "Valider chaque couche du modèle OSI entre un poste Windows 11 et le serveur SRV-LNX01 avec les commandes du cours, puis provoquer et diagnostiquer des pannes de couches 1, 3, 4 et 7 en rédigeant des notes de ticket couche par couche.",
    materiel: [
      "VirtualBox 7 (ou Hyper-V) sur votre poste",
      "Une VM Debian 13 nommée SRV-LNX01 (2 Go de RAM, 20 Go de disque), sans interface graphique (voir m03-c01)",
      "Une VM Windows 11 en version d'évaluation nommée PC-SIE-012 (4 Go de RAM)",
      "Le réseau interne VirtualBox LAB, et le réseau NAT pour installer les paquets"
    ],
    etapes: [
      { titre: "Préparer le serveur pendant qu'il a accès à Internet", html: `
<p>La carte réseau de SRV-LNX01 étant encore en mode NAT, installez le serveur web et les outils du TP :</p>
<pre><code class="lang-bash">sudo apt update
sudo apt install -y nginx curl netcat-openbsd
systemctl status nginx --no-pager</code></pre>
<p>La dernière commande doit afficher <code>active (running)</code>. Arrêtez ensuite la VM, puis, dans ses paramètres VirtualBox, passez sa carte réseau en mode <strong>Réseau interne</strong>, nom <code>LAB</code>. Faites de même pour la VM PC-SIE-012.</p>` },
      { titre: "Adresser les deux machines", html: `
<p>Faute de routeur dans ce laboratoire, les deux machines sont placées dans le même réseau, 10.10.10.0/24 : le poste reçoit provisoirement l'adresse 10.10.10.117 (en production, il est en 10.10.20.117 derrière la passerelle). Sur SRV-LNX01 (adresse non permanente, perdue au redémarrage ; la configuration durable est vue au module m06) :</p>
<pre><code class="lang-bash">ip -br link
sudo ip link set enp0s3 up
sudo ip addr add 10.10.10.30/24 dev enp0s3
ip -br addr</code></pre>
<p>Sur PC-SIE-012, dans un PowerShell lancé en administrateur :</p>
<pre><code class="lang-powershell">New-NetIPAddress -InterfaceAlias "Ethernet" -IPAddress 10.10.10.117 -PrefixLength 24
Get-NetIPAddress -InterfaceAlias "Ethernet" -AddressFamily IPv4</code></pre>
<p>Le nom de l'interface Linux (<code>enp0s3</code>) et celui de la carte Windows (<code>Ethernet</code>) peuvent différer sur votre installation : relevez-les avec <code>ip -br link</code> et <code>Get-NetAdapter</code>.</p>` },
      { titre: "Établir la référence : toutes les couches fonctionnent", html: `
<p>Depuis PC-SIE-012, exécutez les tests du cours, couche par couche, et notez le résultat de chacun dans un tableau (couche, commande, résultat, OK ou KO) :</p>
<pre><code class="lang-powershell">Get-NetAdapter | Select-Object Name, Status, LinkSpeed
ping -n 2 10.10.10.30
Get-NetNeighbor -IPAddress 10.10.10.30
Test-NetConnection -ComputerName 10.10.10.30 -Port 80
curl.exe -I http://10.10.10.30/</code></pre>
<p>Sur SRV-LNX01 :</p>
<pre><code class="lang-bash">ip -br link
ip neigh
ss -tln
curl -I http://localhost/</code></pre>
<p>Résultats attendus : lien <code>Up</code>, réponses au ping, entrée de voisinage avec l'adresse MAC du serveur (préfixe <code>08-00-27</code> d'une carte VirtualBox), <code>TcpTestSucceeded : True</code>, et une première ligne <code>HTTP/1.1 200 OK</code> pour les deux <code>curl</code>. Sur le serveur, <code>ss -tln</code> montre une ligne <code>LISTEN</code> sur le port 80. Remarquez que le ping est lancé avant <code>Get-NetNeighbor</code> : c'est lui qui provoque l'apprentissage de l'adresse MAC.</p>` },
      { titre: "Panne de couche 1 : débrancher le câble virtuel", html: `
<p>Dans la fenêtre de la VM PC-SIE-012, menu <em>Périphériques</em> &gt; <em>Réseau</em>, décochez <em>Connecter le câble réseau</em> (ou, dans les paramètres de la carte, la case <em>Câble branché</em>). Relancez :</p>
<pre><code class="lang-powershell">Get-NetAdapter | Select-Object Name, Status, LinkSpeed
ping -n 2 10.10.10.30</code></pre>
<p>Attendu : <code>Status</code> passe à <code>Disconnected</code> et le ping échoue. Notez que les tests des couches supérieures sont inutiles : rien ne peut fonctionner au-dessus d'une couche 1 en panne. Rebranchez le câble virtuel et vérifiez le retour à l'état de référence.</p>` },
      { titre: "Panne de couche 3 : une adresse dans le mauvais réseau", html: `
<p>Sur PC-SIE-012 (administrateur), remplacez l'adresse par une adresse d'un autre réseau, puis testez :</p>
<pre><code class="lang-powershell">Remove-NetIPAddress -InterfaceAlias "Ethernet" -IPAddress 10.10.10.117 -Confirm:$false
New-NetIPAddress -InterfaceAlias "Ethernet" -IPAddress 10.10.11.117 -PrefixLength 24
Get-NetAdapter | Select-Object Name, Status, LinkSpeed
ping -n 2 10.10.10.30</code></pre>
<p>Attendu : le lien reste <code>Up</code> (couche 1 OK), mais le ping échoue, car le serveur n'appartient pas au réseau du poste et aucune passerelle n'est configurée. Rédigez la note de ticket correspondante, puis rétablissez l'adresse 10.10.10.117 avec les mêmes commandes, en inversant les adresses.</p>` },
      { titre: "Panne de couche 4 : arrêter le service web", html: `
<p>Sur SRV-LNX01 :</p>
<pre><code class="lang-bash">sudo systemctl stop nginx
ss -tln</code></pre>
<p>Sur PC-SIE-012 :</p>
<pre><code class="lang-powershell">ping -n 2 10.10.10.30
Test-NetConnection -ComputerName 10.10.10.30 -Port 80</code></pre>
<p>Attendu : le ping répond toujours (couches 1 à 3 OK), mais <code>TcpTestSucceeded : False</code> : la couche 4 est en échec, et <code>ss -tln</code> ne montre plus de ligne sur le port 80. C'est le cas réel du cours (un service non relancé). Redémarrez le service avec <code>sudo systemctl start nginx</code> et vérifiez le retour à la normale.</p>` },
      { titre: "Panne de couche 7 : le nom ne se résout pas", html: `
<p>Le laboratoire n'a pas de serveur DNS. Testez le service par son nom puis par son adresse :</p>
<pre><code class="lang-powershell">Test-NetConnection -ComputerName SRV-LNX01 -Port 80
Test-NetConnection -ComputerName 10.10.10.30 -Port 80
curl.exe -I http://10.10.10.30/page-inexistante</code></pre>
<p>Attendu : par le nom, un avertissement <code>Name resolution of SRV-LNX01 failed</code> et <code>PingSucceeded : False</code> ; par l'adresse, <code>TcpTestSucceeded : True</code>. La résolution de noms (couche 7) est en cause, pas le réseau. La dernière commande montre une autre réponse de couche 7 : le serveur répond <code>HTTP/1.1 404 Not Found</code>, preuve que toutes les couches fonctionnent mais que la ressource demandée n'existe pas.</p>` },
      { titre: "Panne mystère et notes de ticket", html: `
<p>Travaillez en binôme : l'un provoque, sans le dire, l'une des pannes précédentes (ou en invente une autre de même nature), l'autre la diagnostique. Le diagnostiqueur annonce d'abord l'approche choisie (ascendante, descendante ou à partir du milieu) en fonction du symptôme décrit, puis rédige la note de ticket au format :</p>
<pre class="schema">Couche 1 : OK / KO (preuve)
Couche 2 : OK / KO (preuve)
Couche 3 : OK / KO (preuve)
Couche 4 : OK / KO (preuve)
Couche 7 : OK / KO (preuve)
Cause : ...      Action : ...      Vérification après correction : ...</pre>
<p>Échangez les rôles au moins deux fois.</p>` }
    ],
    verification: [
      "Le tableau de référence indique, pour chaque couche testée, la commande utilisée et un résultat OK",
      "Avec le câble virtuel débranché, Get-NetAdapter affiche Disconnected et le diagnostic s'arrête à la couche 1",
      "Avec l'adresse 10.10.11.117, le lien reste Up mais le ping échoue, et la note de ticket situe la panne en couche 3",
      "Avec nginx arrêté, le ping réussit et TcpTestSucceeded vaut False ; ss -tln ne montre plus le port 80",
      "Le test par le nom échoue alors que le test par l'adresse réussit, et la panne est attribuée à la résolution de noms (couche 7)",
      "Chaque panne mystère est accompagnée d'une note de ticket couche par couche avec l'approche choisie et justifiée"
    ],
    pourAllerPlusLoin: `
<p>Ajoutez sur SRV-LNX01 une seconde page servie par nginx et enregistrez-la dans un codage différent d'UTF-8 (par exemple avec <code>iconv -f UTF-8 -t ISO-8859-1</code>) : ouvrez-la dans le navigateur du poste et observez les caractères accentués mal décodés, l'exemple type d'un problème de couche 6. Puis comparez votre démarche avec la méthodologie complète du chapitre m15-c02.</p>`
  }
});

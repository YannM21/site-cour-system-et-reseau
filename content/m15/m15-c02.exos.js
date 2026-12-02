COURSE.registerExos({
  id: "m15-c02",
  exercices: [
    {
      titre: "Situer chaque observation dans sa couche",
      niveau: 1,
      enonce: `
<p>Pour chaque observation relevée au support de Transports Durand, indiquez la couche OSI concernée (1, 2, 3, 4 ou 5 à 7), ce qu'elle prouve sur les couches inférieures et l'outil qui permet de poursuivre.</p>
<ol>
  <li><code>ip -br link</code> affiche <code>enp1s0 DOWN ... &lt;NO-CARRIER,BROADCAST,MULTICAST,UP&gt;</code>.</li>
  <li><code>Get-NetAdapter</code> affiche la carte Ethernet en état <code>Disabled</code>.</li>
  <li><code>ip neigh show</code> affiche <code>10.10.10.20 dev enp1s0 FAILED</code>.</li>
  <li><code>ping 10.10.10.20</code> réussit, mais <code>Test-NetConnection SRV-FIC01 -Port 445</code> renvoie <code>TcpTestSucceeded : False</code>.</li>
  <li>L'ouverture de <code>&#92;&#92;SRV-FIC01&#92;Commun</code> affiche « Accès refusé ».</li>
  <li>Le journal de SW-SIE-01 signale <code>MACFLAP_NOTIF</code> dans le VLAN 20.</li>
  <li><code>ping 198.51.100.53</code> réussit, <code>ping www.example.com</code> renvoie « La requête Ping n'a pas pu trouver l'hôte ».</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Couche 1</strong> : l'interface est activée par le système (<code>UP</code>) mais ne détecte aucun signal. On regarde le câble, la prise, le brassage et le port du commutateur (<code>show interfaces status</code>).</li>
  <li><strong>Couche 1, côté système</strong> : la carte a été désactivée dans Windows ; le câble n'y est pour rien. On la réactive après avoir compris pourquoi elle l'a été (utilisateur, script, stratégie).</li>
  <li><strong>Couche 2</strong> : la requête ARP vers 10.10.10.20 est restée sans réponse. La machine est éteinte, débranchée ou dans un autre VLAN. Outils suivants : <code>show mac address-table</code> sur le commutateur, état du serveur.</li>
  <li><strong>Couche 4</strong> : le ping réussi prouve que les couches 1 à 3 fonctionnent jusqu'au serveur. Le port 445 n'est pas joignable : service arrêté, pare-feu du serveur ou ACL. Outils : le détail de l'échec (refus ou délai), puis <code>Get-NetTCPConnection -State Listen</code> sur le serveur et les journaux du pare-feu.</li>
  <li><strong>Couches 5 à 7, authentification et droits</strong> : le message prouve que le serveur a été joint et a répondu ; le réseau est hors de cause. On vérifie le compte, ses groupes et les autorisations du partage.</li>
  <li><strong>Couche 2</strong> : une adresse MAC qui saute d'un port à l'autre signale une boucle. Correction immédiate : désactiver l'un des deux ports cités, puis comprendre pourquoi le Spanning Tree ou BPDU Guard n'a pas protégé le réseau.</li>
  <li><strong>Couche 7, DNS</strong> : l'étape 5 du ping par étapes réussit, donc tout le chemin jusqu'à Internet fonctionne ; seule la résolution de noms échoue. Le réseau n'a même pas été testé par le second ping. Outils : <code>ipconfig /all</code> (serveurs DNS), <code>Resolve-DnsName</code>, cache et fichier <code>hosts</code>.</li>
</ol>`
    },
    {
      titre: "Lire l'état des ports d'un commutateur",
      niveau: 1,
      enonce: `
<p>Le deuxième étage du siège est raccordé à SW-SIE-02. Plusieurs utilisateurs appellent ; vous relevez (sorties présentées comme exemples représentatifs) :</p>
<pre class="terminal">SW-SIE-02# show interfaces status

Port      Name               Status       Vlan       Duplex  Speed Type
Fa0/3     PC-SIE-003         err-disabled 20           auto   auto 10/100BaseTX
Fa0/4     PC-SIE-004         disabled     20           auto   auto 10/100BaseTX
Fa0/5     PC-SIE-005         notconnect   20           auto   auto 10/100BaseTX
Fa0/6     PC-SIE-006         connected    20         a-half  a-100 10/100BaseTX
Fa0/7     PC-SIE-007         connected    40         a-full  a-100 10/100BaseTX

SW-SIE-02# show logging | include Fa0/3
*Nov 20 08:47:02: %PORT_SECURITY-2-PSECURE_VIOLATION: Security violation occurred, caused by MAC address 0024.e8a1.77c3 on port FastEthernet0/3.
*Nov 20 08:47:02: %PM-4-ERR_DISABLE: psecure-violation error detected on Fa0/3, putting Fa0/3 in err-disable state</pre>
<p>Pour chacun des cinq ports, expliquez l'état, la cause probable et l'action à mener, dans l'ordre. Pour le port Fa0/3, écrivez les commandes de réactivation et dites ce qu'il faut avoir fait <strong>avant</strong> de les taper.</p>`,
      correction: `
<ul>
  <li><strong>Fa0/3, err-disabled</strong> : le commutateur a coupé le port après une violation de la sécurité des ports, causée par une adresse MAC inconnue (<code>0024.e8a1.77c3</code>). Avant de réactiver : se rendre au bureau ou appeler l'utilisateur, identifier l'appareil (petit commutateur personnel, portable privé, poste remplacé sans mise à jour de la sécurité des ports) et supprimer la cause. Ensuite :
<pre><code class="lang-cisco">SW-SIE-02# configure terminal
SW-SIE-02(config)# interface FastEthernet0/3
SW-SIE-02(config-if)# shutdown
SW-SIE-02(config-if)# no shutdown
SW-SIE-02(config-if)# end
SW-SIE-02# show interfaces FastEthernet0/3 status</code></pre>
  Sans traitement de la cause, le port retomberait en err-disabled quelques secondes plus tard.</li>
  <li><strong>Fa0/4, disabled</strong> : port désactivé par un administrateur (<code>shutdown</code>, « administratively down »). Avant de le réactiver, chercher pourquoi : un port de bureau vide est souvent coupé volontairement par sécurité. Vérifier le registre des changements ou le ticket qui l'a désactivé.</li>
  <li><strong>Fa0/5, notconnect</strong> : aucun signal. Câble, prise murale, brassage, poste éteint ou carte désactivée : on vérifie sur place, du poste vers la baie.</li>
  <li><strong>Fa0/6, connected en semi-duplex (a-half)</strong> : le lien fonctionne à 100 Mbit/s, la vitesse maximale de ce port Fast Ethernet, mais en semi-duplex, ce qui est anormal face à un poste récent. Cause classique : la carte du poste a été forcée à 100 Mbit/s en duplex intégral ; le commutateur, resté en négociation automatique, ne reçoit aucune annonce et se replie en semi-duplex. Ce désaccord de duplex provoque des collisions tardives et des lenteurs. Remettre la carte du poste en négociation automatique, puis effacer les compteurs (<code>clear counters FastEthernet0/6</code>) et vérifier qu'ils n'augmentent plus.</li>
  <li><strong>Fa0/7, connected dans le VLAN 40</strong> : le poste PC-SIE-007 est raccordé au VLAN WIFI-INVITES ; il obtient une adresse en 10.10.40.0/24, accède à Internet mais à aucun serveur interne. Corriger l'affectation du port (<code>switchport access vlan 20</code>) après vérification qu'il ne s'agit pas d'un choix documenté.</li>
</ul>
<p>Ordre de traitement : selon l'impact signalé par les utilisateurs ; techniquement, les ports err-disabled et dans le mauvais VLAN se corrigent par configuration du commutateur, le désaccord de duplex par un réglage du poste, les ports disabled et notconnect par une vérification (registre des changements, visite sur place).</p>`
    },
    {
      titre: "Interpréter un ping par étapes",
      niveau: 2,
      enonce: `
<p>Quatre postes du VLAN 20 du siège présentent un problème. Pour chacun, voici le résultat du ping par étapes ou de <code>ipconfig</code>. Localisez la zone de la panne, nommez les causes possibles et indiquez votre test suivant.</p>
<ol>
  <li><strong>Poste A</strong> : <code>ipconfig</code> affiche « Adresse d'autoconfiguration IPv4 : 169.254.83.17 », aucune passerelle. Son voisin, sur le même commutateur, a une adresse correcte.</li>
  <li><strong>Poste B</strong> (10.10.20.131) : <code>ping 10.10.20.254</code> réussit ; <code>ping 10.10.10.20</code> affiche « Réponse de 10.10.20.254 : Impossible de joindre l'hôte de destination ».</li>
  <li><strong>Poste C</strong> (10.10.20.144) : <code>ping 10.10.20.254</code> affiche « Réponse de 10.10.20.144 : Impossible de joindre l'hôte de destination ».</li>
  <li><strong>Poste D</strong> (10.10.20.158) : passerelle, serveur 10.10.10.20 et 198.51.100.53 répondent ; <code>ping www.example.com</code> réussit ; le navigateur affiche une erreur de connexion pour tous les sites.</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Poste A, APIPA</strong> : le poste n'a reçu aucune réponse DHCP. Ce n'est pas la panne, c'est un symptôme. Le voisin sur le même commutateur obtient une adresse : le serveur DHCP, l'étendue et le relais du VLAN 20 fonctionnent probablement. On cherche donc ce qui est propre à ce poste : couche 1 (câble, port) ou couche 2 (port dans un autre VLAN sans DHCP). Test suivant : <code>show interfaces status</code> et <code>show vlan brief</code> pour son port, puis <code>ipconfig /release</code> et <code>ipconfig /renew</code> après correction.</li>
  <li><strong>Poste B</strong> : la passerelle répond (couches 1 à 3 locales correctes) ; c'est le <strong>routeur</strong> qui répond qu'il ne sait pas atteindre la destination. On cherche au-delà de la passerelle : route manquante, interface du VLAN 10 désactivée sur le routeur, ACL. Test suivant : <code>tracert -d 10.10.10.20</code>, puis <code>show ip route</code> et <code>show ip interface brief</code> sur RT-SIE-01.</li>
  <li><strong>Poste C</strong> : la réponse vient de <strong>sa propre adresse</strong> : le poste ne sait pas joindre sa passerelle, pourtant dans son réseau. La requête ARP reste sans réponse : couche 2 (VLAN du port, trunk, conflit d'adresse) ou configuration erronée du poste (masque, adresse saisie à la main). Test suivant : <code>arp -a</code>, <code>ipconfig /all</code> (masque, passerelle), puis le port du commutateur.</li>
  <li><strong>Poste D</strong> : les six étapes réussissent, y compris la résolution de noms ; le réseau est hors de cause jusqu'à la couche 3, et le DNS fonctionne. On est en <strong>couche 7</strong>, côté navigateur : proxy mal configuré, filtrage web, extension, cache. Test suivant : un autre navigateur, <code>curl.exe -I https://www.example.com</code>, et <code>netsh winhttp show proxy</code> ainsi que les paramètres de proxy de Windows.</li>
</ol>`
    },
    {
      titre: "Refusé ou filtré ? Diagnostiquer la couche 4",
      niveau: 2,
      enonce: `
<p>L'application de suivi des tournées a été déplacée la veille : un service Node.js sur SRV-LNX01, port 8080, désormais placé derrière nginx. Depuis PC-SIE-012, vous testez (sorties présentées comme exemples représentatifs, sauf le format de l'avertissement de Test-NetConnection, relevé réellement) :</p>
<pre class="terminal">PS C:&#92;&gt; Test-NetConnection 10.10.10.30 -Port 8080
AVERTISSEMENT : TCP connect to (10.10.10.30 : 8080) failed

ComputerName           : 10.10.10.30
RemoteAddress          : 10.10.10.30
RemotePort             : 8080
InterfaceAlias         : Ethernet
SourceAddress          : 10.10.20.117
PingSucceeded          : True
PingReplyDetails (RTT) : 1 ms
TcpTestSucceeded       : False</pre>
<p>Depuis un autre serveur Debian du VLAN 10, puis sur SRV-LNX01 lui-même :</p>
<pre class="terminal">$ nc -zv -w 3 10.10.10.30 8080
nc: connect to 10.10.10.30 port 8080 (tcp) failed: Connection refused
$ nc -zv -w 3 10.10.10.30 443
Connection to 10.10.10.30 443 port [tcp/https] succeeded!
$ nc -zv -w 3 10.10.10.20 3389
nc: connect to 10.10.10.20 port 3389 (tcp) timed out: Operation now in progress

adm.dupont@srv-lnx01:~$ sudo ss -tlnp
State   Recv-Q  Send-Q   Local Address:Port   Peer Address:Port  Process
LISTEN  0       128            0.0.0.0:22          0.0.0.0:*      users:(("sshd",pid=712,fd=3))
LISTEN  0       511            0.0.0.0:443         0.0.0.0:*      users:(("nginx",pid=988,fd=7))
LISTEN  0       511          127.0.0.1:8080        0.0.0.0:*      users:(("node",pid=1504,fd=21))</pre>
<ol>
  <li>Que prouve le champ <code>PingSucceeded</code> ? Pourquoi ne suffit-il pas ?</li>
  <li>Interprétez chacun des trois résultats de <code>nc</code>.</li>
  <li>Le port 8080 est-il une panne ? Expliquez à partir de la sortie de <code>ss</code> et du contexte.</li>
  <li>Un collègue propose d'ouvrir le port 8080 dans le pare-feu de SRV-LNX01. Qu'en pensez-vous ?</li>
  <li>Par quelle adresse les utilisateurs doivent-ils accéder à l'application, et comment le vérifier ?</li>
</ol>`,
      correction: `
<ol>
  <li>Le ping réussi prouve que les couches 1 à 3 fonctionnent entre le poste et le serveur. Il ne dit rien du port de l'application : un ping réussi ne prouve pas que l'application fonctionne. D'où le test de couche 4.</li>
  <li>
    <ul>
      <li><strong>8080 : Connection refused</strong> : la machine a répondu par un refus (segment RST). Rien n'écoute sur ce port <strong>à cette adresse</strong>, ou un pare-feu rejette explicitement. Le chemin réseau, lui, fonctionne.</li>
      <li><strong>443 : succeeded</strong> : la connexion TCP vers nginx s'établit ; si l'application échoue par ce chemin, il faut chercher au-dessus (nginx, application, certificat).</li>
      <li><strong>3389 vers SRV-FIC01 : timed out</strong> : aucune réponse. Un pare-feu ou une ACL a supprimé silencieusement le paquet, ou la machine est injoignable. On regarde le pare-feu de SRV-FIC01, les ACL et le pare-feu sur le chemin.</li>
    </ul>
  </li>
  <li>Non : <code>node</code> écoute sur <code>127.0.0.1:8080</code>, il n'accepte que les connexions locales. C'est voulu, puisque nginx, sur le même serveur, relaie les requêtes du port 443 vers lui : l'application n'a pas à être exposée directement. Le refus observé est donc le comportement attendu après le déplacement.</li>
  <li>C'est inutile et contraire à la méthode : le refus ne vient pas du pare-feu mais de l'adresse d'écoute. Ouvrir le port ne changerait rien (aucun service n'écoute sur 10.10.10.30:8080) et laisserait une règle inutile, donc un risque. Il faut tester une hypothèse avant de modifier, et ne jamais ouvrir un pare-feu « pour voir ».</li>
  <li>Par nginx, en HTTPS sur le port 443, avec le nom qui figure dans le certificat. Vérifications : <code>Test-NetConnection 10.10.10.30 -Port 443</code> depuis le poste, puis <code>curl.exe -I https://</code> suivi du nom complet de l'application, et le navigateur. Si des postes utilisent encore un ancien favori vers le port 8080, la correction est côté utilisateurs (favori, documentation), pas côté serveur.</li>
</ol>`
    },
    {
      titre: "Un masque erroné, un mauvais VLAN et des serveurs DNS publics",
      niveau: 3,
      enonce: `
<p>Trois tickets arrivent le même lundi. Rappel : conformément à la politique de sécurité, le proxy ARP est désactivé sur les sous-interfaces de RT-SIE-01 (<code>no ip proxy-arp</code>).</p>
<p> Pour chacun, expliquez le mécanisme exact qui produit les symptômes, puis la correction.</p>
<ol>
  <li>PC-SIE-031, en adresse fixe saisie par un prestataire : 10.10.20.30, masque <strong>255.255.0.0</strong>, passerelle 10.10.20.254. L'utilisatrice accède à Internet et aux serveurs de l'agence de Grenoble, mais à aucun serveur du siège (10.10.10.0/24). Ses collègues n'ont aucun problème.</li>
  <li>Un comptable s'est installé dans une salle de réunion. Son portable, en Wi-Fi, accède à Internet mais ni aux lecteurs réseau ni à l'application de suivi des tournées. <code>ipconfig</code> montre une adresse en 10.10.40.0/24.</li>
  <li>PC-SIE-019 : ouverture de session très lente, stratégies de groupe non appliquées, Internet fonctionne. <code>ipconfig /all</code> affiche un seul serveur DNS, 198.51.100.53. <code>Resolve-DnsName srv-fic01.ad.durand-transports.example -Server 10.10.10.10</code> répond 10.10.10.20.</li>
</ol>
<p>Pour le ticket 1, précisez pourquoi la plage d'adresses fixe choisie par le prestataire pose un second problème.</p>`,
      correction: `
<ol>
  <li><strong>Masque /16 au lieu de /24</strong>. Pour chaque destination, le poste compare l'adresse avec son propre réseau, calculé avec son masque : 10.10.0.0/16.
    <ul>
      <li>10.10.10.20 appartient à 10.10.0.0/16 : le poste croit le serveur sur son réseau local et envoie une requête ARP au lieu de passer par la passerelle. Le serveur est dans le VLAN 10 : personne ne répond, échec.</li>
      <li>10.20.20.15 (agence) et les adresses Internet sont hors de 10.10.0.0/16 : le poste passe par la passerelle, qui route correctement. Succès.</li>
    </ul>
    Correction : masque 255.255.255.0. Second problème : 10.10.20.30 est hors de la plage DHCP (100 à 200), ce qui est correct pour une adresse fixe, mais une adresse fixe sur un poste utilisateur échappe à la gestion centralisée ; la bonne pratique est de repasser le poste en DHCP, ou de documenter l'adresse si elle est indispensable.</li>
  <li><strong>Mauvais réseau Wi-Fi</strong> : le portable est connecté au réseau des invités (VLAN 40 WIFI-INVITES), qui donne Internet mais aucun accès aux serveurs internes, par conception. Il ne s'agit pas d'une panne. Correction : connecter le portable au réseau interne (<code>netsh wlan show interfaces</code> montre le SSID utilisé), puis supprimer le profil du réseau invités pour éviter que le poste ne s'y reconnecte automatiquement.</li>
  <li><strong>DNS public sur un poste du domaine</strong> : le résolveur public ne connaît pas la zone <code>ad.durand-transports.example</code>. Le poste ne trouve plus les contrôleurs de domaine (enregistrements de service), d'où l'ouverture de session lente et les stratégies non appliquées ; Internet fonctionne, puisque le résolveur public résout les noms externes. Le test avec <code>-Server 10.10.10.10</code> prouve que le DNS interne fonctionne : seule la configuration du poste est en cause. Correction : rétablir 10.10.10.10 et 10.10.10.11 (en DHCP de préférence), <code>ipconfig /flushdns</code>, puis <code>gpupdate /force</code> et vérification par <code>gpresult /r</code>. Chercher aussi qui a modifié ce paramètre.</li>
</ol>`
    },
    {
      titre: "Télétravail : Wi-Fi, VPN et MTU",
      niveau: 3,
      enonce: `
<p>Lucas Petit (Commercial) travaille depuis un hôtel puis depuis chez lui. Il appelle quatre fois dans la semaine. Pour chaque appel, proposez le diagnostic, les commandes utiles et la correction ou le contournement.</p>
<ol>
  <li>Lundi, à l'hôtel : le client VPN affiche « délai de connexion dépassé ». Le navigateur ouvre une page de l'hôtel demandant un numéro de chambre.</li>
  <li>Mardi, chez lui : le VPN se connecte, l'ouverture de session et le ping de 10.10.10.20 fonctionnent, mais l'ouverture d'un fichier de 20 Mo sur SRV-FIC01 se bloque, ainsi que les grosses pages de l'intranet.</li>
  <li>Mercredi, chez lui : le VPN est connecté ; <code>&#92;&#92;10.10.10.20&#92;Commun</code> s'ouvre, mais <code>&#92;&#92;SRV-FIC01&#92;Commun</code> renvoie « Le chemin réseau est introuvable ».</li>
  <li>Jeudi, au siège, en salle de réunion : coupures du Wi-Fi toutes les dix minutes. <code>netsh wlan show interfaces</code> affiche le bon SSID, la bande 2,4 GHz et un signal de 28 %.</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Portail captif non validé</strong> : le poste n'a pas réellement accès à Internet tant que la page de l'hôtel n'est pas validée, et le tunnel ne peut pas s'établir. Contournement : valider le portail dans le navigateur, puis relancer le VPN. Si le tunnel échoue encore, le réseau de l'hôtel peut bloquer le protocole ou le port du VPN (certains réseaux publics ne laissent passer que 80 et 443) : essayer un partage de connexion depuis le téléphone pour le confirmer.</li>
  <li><strong>MTU</strong> : les petites requêtes passent, les gros transferts se bloquent : c'est le symptôme typique d'une taille de paquet trop grande pour le tunnel. Test :
<pre><code class="lang-cmd">ping -f -l 1400 10.10.10.20
ping -f -l 1300 10.10.10.20</code></pre>
  On répète avec des tailles décroissantes : la plus grande taille qui passe avec <code>-f</code> (ne pas fragmenter) donne la taille utile maximale. La correction (MTU de l'interface VPN ou réglage de la passerelle VPN) relève du niveau 2 ou de l'administrateur du VPN : on escalade avec les mesures.</li>
  <li><strong>DNS interne non fourni par le VPN</strong> : l'accès par adresse IP fonctionne, donc le tunnel et les routes sont corrects ; seul le nom échoue. Commandes : <code>ipconfig /all</code> (serveurs DNS de l'interface VPN), <code>Resolve-DnsName srv-fic01.ad.durand-transports.example -Server 10.10.10.10</code>. Si la résolution réussit en interrogeant explicitement 10.10.10.10, le VPN ne pousse pas les serveurs DNS internes : correction dans la configuration de la passerelle VPN, à escalader. Contournement temporaire : l'accès par adresse IP.</li>
  <li><strong>Signal faible en 2,4 GHz</strong> : 28 % suffit à expliquer des déconnexions ; la bande 2,4 GHz est en plus la plus exposée aux interférences. Le poste n'est pas en cause : la correction relève du placement ou de l'ajout d'un point d'accès, ou de la bande 5 GHz si elle est disponible. Contournement immédiat : un câble dans la salle de réunion, ou une place plus proche du point d'accès. On signale la zone mal couverte au responsable du réseau.</li>
</ol>
<p>Le cas du chevauchement d'adresses (box domestique en 10.10.20.0/24) produirait un autre symptôme : ni l'adresse IP ni le nom ne fonctionneraient, et <code>ipconfig</code> montrerait une adresse domestique dans la plage du siège.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Un ping réussi vers SRV-FIC01 prouve que :", choix: ["le partage SMB du serveur est accessible", "les couches 1 à 3 fonctionnent sur ce chemin", "l'authentification de l'utilisateur est correcte", "aucun pare-feu ne filtre le port 445"], bonne: 1, explication: "Une couche qui fonctionne prouve que les couches inférieures fonctionnent : le ping valide câble, commutateurs, VLAN, adressage et routage. Il ne dit rien du port 445, de l'authentification ni des droits." },
      { q: "Sous Linux, ip -br link affiche NO-CARRIER pour enp1s0. Où cherchez-vous ?", choix: ["Dans la configuration DNS du serveur et son fichier resolv.conf", "Dans les règles nftables", "Au niveau physique : câble, prise, port du commutateur", "Dans le fichier /etc/hosts"], bonne: 2, explication: "NO-CARRIER signifie que l'interface est activée mais ne détecte aucun signal : le problème est physique. Les autres pistes concernent des couches supérieures." },
      { q: "Un port de SW-SIE-01 est en état err-disabled. Que faites-vous en premier ?", choix: ["Lire le journal pour connaître la cause de la coupure", "Taper shutdown puis no shutdown sur le port pour le réactiver", "Remplacer le câble du poste", "Redémarrer le commutateur pendant la pause de midi"], bonne: 0, explication: "Le commutateur a coupé le port après une anomalie (violation de sécurité des ports, BPDU Guard). Sans traitement de la cause lue dans show logging, le port retombe en err-disabled, voire provoque une tempête de diffusion en cas de boucle." },
      { q: "Les compteurs de show interfaces montrent des erreurs CRC qui augmentent après un clear counters. Quelle cause est la plus probable ?", choix: ["Un VLAN absent du trunk vers le commutateur voisin", "Un serveur DHCP saturé", "Un mauvais serveur DNS sur le poste", "Un câble ou un connecteur défectueux"], bonne: 3, explication: "Des erreurs CRC qui augmentent signalent des trames corrompues : câble, connecteur ou perturbations électromagnétiques. Les autres causes ne corrompent pas les trames." },
      { q: "Le journal d'un commutateur signale MACFLAP_NOTIF : une adresse MAC alterne entre Fa0/17 et Fa0/18. Que suspectez-vous ?", choix: ["Un conflit d'adresse IP sur le poste", "Une boucle de couche 2", "Une erreur de masque de sous-réseau", "Un certificat expiré"], bonne: 1, explication: "Une adresse MAC vue alternativement sur deux ports est le symptôme typique d'une boucle. Correction immédiate : désactiver l'un des deux ports, puis comprendre pourquoi le Spanning Tree ou BPDU Guard n'a pas agi." },
      { q: "Un poste configuré en DHCP affiche l'adresse 169.254.83.17. Quelle conclusion est correcte ?", choix: ["Le poste a reçu une adresse du réseau des invités", "Le serveur DNS ne répond pas", "Le poste n'a reçu aucune réponse d'un serveur DHCP", "La passerelle a attribué une adresse de secours au poste du VLAN 20"], bonne: 2, explication: "Une adresse APIPA signale l'absence de réponse DHCP. C'est un symptôme : il reste à chercher pourquoi (câble, VLAN, relais, étendue, filtrage UDP 67 et 68)." },
      { q: "ping 10.10.20.254 affiche « Réponse de 10.10.20.144 : Impossible de joindre l'hôte de destination », 10.10.20.144 étant l'adresse du poste. Que signifie ce message ?", choix: ["Le poste lui-même ne parvient pas à joindre sa passerelle", "Le routeur RT-SIE-01 n'a pas de route vers la destination demandée", "La passerelle a bien répondu au ping", "Le nom de la passerelle n'a pas été résolu"], bonne: 0, explication: "Quand le message vient de votre propre adresse, c'est votre poste qui ne sait pas envoyer le paquet (ARP sans réponse, passerelle absente). S'il venait d'un routeur, ce serait ce routeur qui n'aurait pas de route." },
      { q: "nc -zv vers un serveur affiche « Connection refused ». Qu'en déduisez-vous ?", choix: ["Un pare-feu a supprimé silencieusement le paquet en chemin, sans répondre", "Le serveur est éteint", "La machine a répondu : rien n'écoute sur ce port, ou rejet explicite", "Le nom du serveur n'a pas été résolu par le DNS"], bonne: 2, explication: "Un refus est une réponse (segment RST) : la machine est joignable, mais aucun service n'écoute sur ce port, ou un pare-feu rejette explicitement. Un filtrage silencieux ou une machine éteinte donneraient un délai dépassé." },
      { q: "ss -tlnp montre que l'application écoute sur 127.0.0.1:8080. Les postes du réseau obtiennent un refus. Que faut-il faire ?", choix: ["Ouvrir le port 8080 dans le pare-feu du serveur, puis recharger les règles", "Redémarrer le serveur pour relancer l'application", "Vider le cache DNS des postes", "Changer l'adresse d'écoute, ou passer par un relais local"], bonne: 3, explication: "Un service à l'écoute sur 127.0.0.1 n'accepte que les connexions locales : il est injoignable depuis le réseau, pare-feu ouvert ou non. Il faut changer l'adresse d'écoute, ou passer par un relais local comme nginx si c'est voulu." },
      { q: "Resolve-DnsName réussit avec -Server 10.10.10.10 mais échoue sans préciser de serveur. Où est le problème ?", choix: ["Dans la zone DNS hébergée par le contrôleur de domaine SRV-DC01", "Dans les serveurs DNS configurés sur le poste", "Dans la passerelle du VLAN 20", "Dans le pare-feu FW-SIE-01"], bonne: 1, explication: "Le serveur 10.10.10.10 répond correctement : la zone est saine. Le poste interroge donc un autre serveur, à vérifier avec ipconfig /all." },
      { q: "Un utilisateur, seul dans son service, n'a plus Internet. Le ping de la passerelle et d'une adresse IP publique réussit, mais ping www.example.com indique que l'hôte est introuvable. Quelle branche de l'arbre suivez-vous ?", choix: ["Le DNS : serveurs configurés, cache, fichier hosts", "La couche 1 : câble et port", "Le routage : tracert vers l'adresse publique pour voir où cela s'arrête", "Le proxy du navigateur"], bonne: 0, explication: "Le ping par adresse IP publique réussit : le chemin jusqu'à Internet fonctionne. Seule la résolution du nom échoue : on suit la branche DNS de l'arbre de décision." },
      { q: "Toute l'entreprise appelle : plus personne n'a Internet. Que faites-vous en premier ?", choix: ["Lancer le ping par étapes complet sur le poste du premier utilisateur qui appelle", "Vérifier le câble du poste du premier appelant", "Consulter la supervision et l'état des éléments centraux, puis prévenir", "Vider le cache DNS de chaque poste"], bonne: 2, explication: "Si personne n'a Internet, inutile de diagnostiquer un poste : on regarde les éléments centraux (pare-feu, routeur, liaison, DNS) et on informe vite les utilisateurs pour éviter les appels en série." },
      { q: "En VPN, les pings et l'ouverture de session fonctionnent, mais les transferts de gros fichiers se bloquent. Quel test faites-vous ?", choix: ["nslookup du serveur de fichiers", "ping -f -l avec des tailles décroissantes vers le serveur", "Test-NetConnection sur le port 3389", "ipconfig /release puis ipconfig /renew sur la carte virtuelle du VPN"], bonne: 1, explication: "Petites requêtes qui passent, gros transferts bloqués : c'est le symptôme d'une MTU trop grande pour le tunnel. ping -f (ne pas fragmenter) avec -l et des tailles décroissantes trouve la taille maximale qui passe." },
      { q: "Un commercial en VPN depuis chez lui ne joint aucune ressource 10.10.x.x, ni par nom ni par adresse ; sa box lui a donné 10.10.20.37/24. Quelle est la cause ?", choix: ["Une MTU trop grande pour le tunnel", "Un certificat expiré sur la passerelle VPN de l'adresse publique 203.0.113.10", "L'absence de serveur DNS interne dans le VPN", "Un chevauchement d'adresses entre son réseau domestique et le siège"], bonne: 3, explication: "Son réseau local occupe la même plage que le VLAN 20 du siège : le poste envoie le trafic vers 10.10.x.x sur son réseau domestique au lieu du tunnel. Un problème de DNS laisserait fonctionner l'accès par adresse IP." }
    ]
  },
  tp: {
    titre: "Pannes réseau couche par couche dans Packet Tracer et sur les VM",
    duree: "2 h 30",
    objectif: "Provoquer puis diagnostiquer, couche par couche, des pannes de couche 1 à 4 dans une maquette Packet Tracer du siège (port désactivé, err-disabled, mauvais VLAN, relais DHCP absent, masque erroné), puis distinguer sur les VM un port refusé d'un port filtré avec Test-NetConnection, nc, ss et nftables.",
    materiel: [
      "Cisco Packet Tracer 8.2 ou plus récent",
      "La VM SRV-LNX01 (Debian 13, nginx) à l'adresse 10.10.10.30/24 sur le réseau interne VirtualBox LAB, avec le paquet netcat-openbsd",
      "Une VM Windows 11 (évaluation) sur le réseau LAB, à l'adresse de laboratoire 10.10.10.117/24 (même réseau que le serveur, faute de routeur entre VLAN dans ce laboratoire)",
      "Un journal d'intervention horodaté (fichier texte)"
    ],
    etapes: [
      { titre: "Construire la maquette Packet Tracer", html: `
<p>Placez un routeur 2911 (RT-SIE-01), un commutateur 2960 (SW-SIE-01), un serveur (SRV-DC01) et trois PC (PC-SIE-012, PC-SIE-013, PC-SIE-014). Câblage : SRV-DC01 sur Fa0/1, les PC sur Fa0/2 à Fa0/4, le routeur G0/0 sur Fa0/24 du commutateur, comme dans la maquette de m07-c03 (maquette simplifiée : au siège, les postes sont en réalité raccordés aux commutateurs d'étage SW-SIE-02 et SW-SIE-03). Sur le commutateur :</p>
<pre><code class="lang-cisco">hostname SW-SIE-01
vlan 10
 name SERVEURS
vlan 20
 name UTILISATEURS
vlan 40
 name WIFI-INVITES
interface FastEthernet0/1
 switchport mode access
 switchport access vlan 10
interface range FastEthernet0/2 - 4
 switchport mode access
 switchport access vlan 20
interface FastEthernet0/24
 switchport mode trunk</code></pre>
<p>Sur le routeur :</p>
<pre><code class="lang-cisco">hostname RT-SIE-01
interface GigabitEthernet0/0
 no shutdown
interface GigabitEthernet0/0.10
 encapsulation dot1Q 10
 ip address 10.10.10.254 255.255.255.0
interface GigabitEthernet0/0.20
 encapsulation dot1Q 20
 ip address 10.10.20.254 255.255.255.0
 ip helper-address 10.10.10.10
interface GigabitEthernet0/0.40
 encapsulation dot1Q 40
 ip address 10.10.40.254 255.255.255.0</code></pre>
<p>SRV-DC01 : 10.10.10.10/24, passerelle 10.10.10.254 ; service DHCP actif avec un pool pour 10.10.20.0/24 (passerelle 10.10.20.254, DNS 10.10.10.10, première adresse 10.10.20.100) ; service HTTP actif. Volontairement, aucun pool pour le VLAN 40. Les trois PC sont en DHCP : vérifiez qu'ils obtiennent une adresse et qu'ils pinguent 10.10.10.10. Enregistrez le fichier : c'est l'état sain.</p>` },
      { titre: "Couche 1 : port désactivé et lien absent", html: `
<p>Provoquez la panne : <code>interface FastEthernet0/3</code> puis <code>shutdown</code> sur SW-SIE-01. Sur PC-SIE-013, constatez le symptôme (onglet <em>Desktop</em>, <em>Command Prompt</em> : <code>ipconfig</code>, <code>ping 10.10.20.254</code>). Diagnostiquez depuis le commutateur :</p>
<pre><code class="lang-cisco">show interfaces status
show interfaces FastEthernet0/3</code></pre>
<p>Relevez l'état (<code>disabled</code>, « administratively down »). Puis débranchez le câble de PC-SIE-014 et comparez : <code>notconnect</code>. Notez dans votre journal la différence entre les deux états et ce qu'elle impose comme vérification. Rétablissez les deux.</p>` },
      { titre: "Couche 1 et 2 : sécurité des ports et err-disabled", html: `
<p>Activez la sécurité des ports sur le port de PC-SIE-012 :</p>
<pre><code class="lang-cisco">interface FastEthernet0/2
 switchport port-security
 switchport port-security maximum 1
 switchport port-security mac-address sticky
 switchport port-security violation shutdown</code></pre>
<p>Faites un ping depuis PC-SIE-012 pour que son adresse MAC soit apprise, puis remplacez-le sur Fa0/2 par un nouveau PC (« portable personnel ») et faites-lui émettre un ping. Constatez :</p>
<pre><code class="lang-cisco">show interfaces status
show port-security interface FastEthernet0/2</code></pre>
<p>Notez l'état <code>err-disabled</code>, le compteur de violations et l'adresse MAC en cause. Supprimez la cause (rebranchez PC-SIE-012), puis réactivez le port par <code>shutdown</code> et <code>no shutdown</code>. Réactivez une seconde fois avec le « portable personnel » branché et observez qu'il retombe immédiatement en err-disabled : c'est le piège du cours.</p>` },
      { titre: "Couche 2 et 3 : mauvais VLAN et APIPA", html: `
<p>Placez le port de PC-SIE-014 dans le VLAN 40 : <code>interface FastEthernet0/4</code>, <code>switchport access vlan 40</code>. Sur PC-SIE-014, redemandez une adresse (<em>IP Configuration</em>, Static puis DHCP). Il obtient une adresse APIPA en 169.254.x.x, puisqu'aucun serveur DHCP ne sert le VLAN 40 dans cette maquette. Suivez la démarche : l'APIPA est un symptôme ; le voisin PC-SIE-013 obtient une adresse, donc le serveur et le relais du VLAN 20 fonctionnent ; on regarde le port :</p>
<pre><code class="lang-cisco">show vlan brief
show mac address-table interface FastEthernet0/4</code></pre>
<p>Corrigez (<code>switchport access vlan 20</code>), puis redemandez une adresse.</p>` },
      { titre: "Couche 3 : relais absent et masque erroné", html: `
<p><strong>Relais</strong> : sur RT-SIE-01, sous <code>interface GigabitEthernet0/0.20</code>, tapez <code>no ip helper-address 10.10.10.10</code>, puis redemandez une adresse sur les trois PC. Tous passent en APIPA : le périmètre (tous les postes du VLAN, alors que le serveur fonctionne) oriente vers un élément commun. Vérifiez avec <code>show running-config interface GigabitEthernet0/0.20</code>, puis rétablissez le relais.</p>
<p><strong>Masque</strong> : sur RT-SIE-01, désactivez d'abord le proxy ARP de la sous-interface du VLAN 20 (<code>interface GigabitEthernet0/0.20</code> puis <code>no ip proxy-arp</code>) : activé par défaut sous IOS, il ferait répondre le routeur à la requête ARP à la place du serveur, et le ping réussirait malgré l'erreur de masque. Puis, sur PC-SIE-013, configurez en statique 10.10.20.30, masque 255.255.0.0, passerelle 10.10.20.254. Testez <code>ping 10.10.20.254</code>, <code>ping 10.10.10.10</code> et <code>ping 10.10.40.254</code>. Expliquez dans votre journal pourquoi le ping vers 10.10.10.10 échoue alors que celui vers la passerelle réussit (le poste croit le serveur sur son propre réseau). Repassez le PC en DHCP.</p>` },
      { titre: "Couche 4 sur les VM : port fermé par l'adresse d'écoute", html: `
<p>Sur SRV-LNX01, faites écouter nginx uniquement sur la boucle locale : dans <code>/etc/nginx/sites-available/default</code>, après en avoir fait une copie (<code>sudo cp -a /etc/nginx/sites-available/default /root/default.bak</code>), remplacez la ligne <code>listen 80 default_server;</code> par <code>listen 127.0.0.1:80 default_server;</code>, puis :</p>
<pre><code class="lang-bash">sudo nginx -t
sudo systemctl reload nginx
sudo ss -tlnp</code></pre>
<p>Depuis le client Windows :</p>
<pre><code class="lang-powershell">Test-NetConnection 10.10.10.30 -Port 80
Test-NetConnection 10.10.10.30 -Port 22</code></pre>
<p>Notez <code>PingSucceeded</code> et <code>TcpTestSucceeded</code> pour chaque port. Sur le serveur, <code>nc -zv -w 3 10.10.10.30 80</code> doit afficher <code>Connection refused</code>, alors que <code>nc -zv -w 3 127.0.0.1 80</code> réussit. Restaurez le fichier d'origine et rechargez nginx.</p>` },
      { titre: "Couche 4 sur les VM : refus explicite et filtrage silencieux", html: `
<p>Sur SRV-LNX01, créez une table nftables temporaire (le pare-feu Linux est étudié en m13-c03) qui <strong>supprime silencieusement</strong> le trafic vers le port 80 :</p>
<pre><code class="lang-bash">sudo nft add table inet tpm15
sudo nft add chain inet tpm15 entree '{ type filter hook input priority 0 ; policy accept ; }'
sudo nft add rule inet tpm15 entree tcp dport 80 drop
sudo nft list table inet tpm15</code></pre>
<p>Depuis le client, relancez <code>Test-NetConnection 10.10.10.30 -Port 80</code> et chronométrez la réponse. Remplacez ensuite la règle par un <strong>rejet explicite</strong> :</p>
<pre><code class="lang-bash">sudo nft flush chain inet tpm15 entree
sudo nft add rule inet tpm15 entree tcp dport 80 reject with tcp reset</code></pre>
<p>Testez de nouveau. Notez que nginx écoute pourtant bien sur le port 80 : un refus peut donc venir d'un pare-feu qui rejette explicitement. Supprimez enfin la table : <code>sudo nft delete table inet tpm15</code>, et vérifiez que la page s'affiche (<code>curl.exe -I http://10.10.10.30/</code>).</p>` },
      { titre: "Synthèse : tableau de diagnostic", html: `
<p>Construisez un tableau à cinq colonnes : panne provoquée, symptôme vu par l'utilisateur, première commande qui a localisé la couche, couche OSI, correction. Ajoutez une ligne pour chaque cas de l'étape 7 (filtrage silencieux, rejet explicite) en précisant la différence de comportement et de délai. Concluez en une phrase : quel test auriez-vous lancé en premier face à chaque symptôme si vous n'aviez pas su quelle panne était provoquée ?</p>` }
    ],
    verification: [
      "La maquette Packet Tracer fonctionne à l'état sain : les trois PC obtiennent une adresse en 10.10.20.0/24 et joignent 10.10.10.10",
      "Les états disabled, notconnect et err-disabled ont été provoqués, relevés avec show interfaces status et expliqués",
      "La réactivation d'un port err-disabled sans suppression de la cause a été observée et commentée",
      "L'APIPA par mauvais VLAN et l'APIPA par relais absent ont été distinguées grâce au périmètre",
      "L'échec du ping vers 10.10.10.10 avec un masque /16 est expliqué par le mécanisme ARP",
      "Sur les VM, un refus dû à l'adresse d'écoute, un filtrage silencieux (délai dépassé) et un rejet explicite (refus) ont été obtenus et distingués",
      "La configuration de nginx est restaurée, la table nftables tpm15 supprimée, et la page s'affiche de nouveau"
    ],
    pourAllerPlusLoin: `
<p>Dans Packet Tracer, reliez un second commutateur SW-SIE-02 à SW-SIE-01 par un trunk, placez-y un PC du VLAN 20, puis retirez le VLAN 20 de la liste des VLAN autorisés (<code>switchport trunk allowed vlan 10,40</code>). Diagnostiquez avec <code>show interfaces trunk</code>. Ajoutez ensuite un second câble entre les deux commutateurs, désactivez le Spanning Tree sur le VLAN 20 (<code>no spanning-tree vlan 20</code>) et observez en mode Simulation la tempête de diffusion ; rétablissez le Spanning Tree et notez le port bloqué.</p>`
  }
});

COURSE.registerChapter({
  id: "m15-c02",
  objectifs: [
    "Associer à chaque couche du modèle OSI les vérifications, les outils et les pannes typiques du dépannage réseau",
    "Diagnostiquer une panne de couche 1 et 2 sur un poste et sur un commutateur Cisco (lien, port désactivé, err-disabled, VLAN, table MAC, ARP, boucle)",
    "Mener la séquence de ping par étapes et interpréter chaque échec, y compris une adresse APIPA",
    "Distinguer un port fermé d'un flux filtré avec Test-NetConnection et nc",
    "Diagnostiquer une panne applicative liée au DNS, au proxy, à un certificat ou à l'authentification",
    "Dérouler l'arbre de décision « pas d'accès Internet » et l'adapter au Wi-Fi et au VPN"
  ],
  prerequis: [
    "Chapitre m15-c01 : méthodologie de dépannage",
    "Chapitre m05-c02 : le modèle OSI ; m05-c05 : TCP, UDP et ports",
    "Modules m06, m07 et m08 : adressage IP, VLAN, routage",
    "Chapitre m09-c01 et m09-c04 : DNS et DHCP"
  ],
  cours: `
<h2>Introduction : « le réseau ne marche pas »</h2>
<p>C'est la phrase la plus entendue au support, et la plus trompeuse. Pour l'utilisateur, « le réseau » désigne tout ce qui ne fonctionne pas dès qu'il y a un câble ou du Wi-Fi : une imprimante, un lecteur partagé, un site web, une application métier, une messagerie. Pour le technicien, chacun de ces symptômes peut venir d'une dizaine d'éléments différents, du câble au certificat. La seule façon de ne pas se perdre est de raisonner par couches.</p>
<p>Ce chapitre applique la démarche du chapitre m15-c01 au réseau, en s'appuyant sur le modèle OSI (m05-c02). Il ne réexplique pas les protocoles : il montre comment vérifier, couche par couche, que chacun fait son travail. Les outils sont présentés ici en situation ; leur référence complète (syntaxe Windows, Linux et Cisco) se trouve au chapitre m15-c03. Les exemples se déroulent chez Transports Durand : un poste du VLAN 20 UTILISATEURS du siège (10.10.20.0/24, passerelle 10.10.20.254) qui doit joindre les serveurs du VLAN 10 (10.10.10.0/24) et Internet.</p>

<h2>1. Appliquer le modèle OSI au dépannage</h2>
<p>Chaque couche dépend des couches inférieures : un serveur web ne peut pas répondre si le paquet IP n'arrive pas, et le paquet ne peut pas arriver si le câble est débranché. Inversement, une couche qui fonctionne prouve que toutes celles du dessous fonctionnent aussi. Un <code>ping</code> réussi vers le serveur prouve à lui seul que le câble, le commutateur, le VLAN, l'adressage et le routage sont corrects sur ce chemin. C'est le principe de l'approche « diviser pour régner » vue en m15-c01.</p>
<table>
  <thead><tr><th>Couche</th><th>Question à se poser</th><th>Vérifications et outils</th><th>Pannes typiques</th></tr></thead>
  <tbody>
    <tr><td>1 Physique</td><td>Le signal passe-t-il ?</td><td>Voyants, <code>Get-NetAdapter</code>, <code>ip link</code>, <code>show interfaces status</code></td><td>Câble débranché ou abîmé, port désactivé, err-disabled, Wi-Fi coupé</td></tr>
    <tr><td>2 Liaison</td><td>La trame atteint-elle le bon équipement, dans le bon VLAN ?</td><td><code>show vlan brief</code>, <code>show mac address-table</code>, <code>arp -a</code>, <code>ip neigh</code></td><td>Mauvais VLAN, trunk incomplet, boucle, conflit d'adresse</td></tr>
    <tr><td>3 Réseau</td><td>Le paquet trouve-t-il son chemin ?</td><td><code>ipconfig /all</code>, <code>ip a</code>, <code>ping</code>, <code>tracert</code>, <code>route print</code></td><td>APIPA, mauvais masque, passerelle absente, route manquante</td></tr>
    <tr><td>4 Transport</td><td>Le port de destination est-il joignable ?</td><td><code>Test-NetConnection -Port</code>, <code>nc -zv</code>, <code>ss -tlnp</code></td><td>Service arrêté, pare-feu, ACL</td></tr>
    <tr><td>5 à 7 Application</td><td>L'application obtient-elle ce qu'elle attend ?</td><td><code>nslookup</code>, <code>Resolve-DnsName</code>, <code>curl</code>, navigateur, journaux</td><td>DNS, proxy, certificat, authentification, droits</td></tr>
  </tbody>
</table>
<p>En pratique, les couches 5 et 6 se dépannent rarement isolément : on les regroupe avec la couche 7. Retenez aussi qu'un élément peut intervenir à plusieurs couches : un pare-feu filtre aux couches 3 et 4, et parfois 7 lorsqu'il inspecte le contenu.</p>

<h2>2. Couche 1 : le physique</h2>
<p>La couche physique paraît triviale ; elle est pourtant responsable d'une part importante des incidents réseau sur les postes : câbles de brassage arrachés, prises murales mal repérées, câbles écrasés, ports de station d'accueil défaillants. Commencez toujours par regarder.</p>
<h3>Les voyants et l'état du lien</h3>
<p>Sur la carte réseau comme sur le commutateur, un voyant de lien (<em>link</em>) allumé indique qu'un signal électrique est échangé ; un voyant d'activité qui clignote indique que des trames circulent. Aucun voyant des deux côtés : câble, prise, brassage ou port. Côté système :</p>
<pre class="terminal">PS C:&#92;&gt; Get-NetAdapter

Name       InterfaceDescription                     ifIndex Status       MacAddress         LinkSpeed
----       --------------------                     ------- ------       ----------         ---------
Ethernet   Intel(R) Ethernet Connection (17) I219-LM     12 Disconnected 3C-52-82-1A-4F-07      0 bps
Wi-Fi      Intel(R) Wi-Fi 6E AX211 160MHz                 9 Disabled     70-A8-D3-2C-91-5E      0 bps</pre>
<pre class="terminal">$ ip -br link
lo               UNKNOWN        00:00:00:00:00:00 &lt;LOOPBACK,UP,LOWER_UP&gt;
enp1s0           DOWN           52:54:00:3a:7c:10 &lt;NO-CARRIER,BROADCAST,MULTICAST,UP&gt;</pre>
<p>Sous Linux, <code>NO-CARRIER</code> signifie que l'interface est activée mais ne détecte aucun signal : le problème est physique. Un état <code>Disabled</code> sous Windows signifie au contraire que la carte a été désactivée dans le système : le câble n'y est pour rien.</p>
<p>Un lien établi à une vitesse anormale entre deux équipements Gigabit (100 Mbit/s au lieu de 1 Gbit/s ; sur les ports Fast Ethernet des commutateurs du siège, 100 Mbit/s est au contraire la vitesse normale) trahit souvent un câble dont une paire est coupée : le Gigabit Ethernet utilise les quatre paires, le Fast Ethernet seulement deux. Le testeur de câble (m15-c03) le confirme.</p>
<h3>Le port du commutateur</h3>
<p>Sur le commutateur d'accès, trois états doivent être reconnus immédiatement :</p>
<pre class="terminal">SW-SIE-02# show interfaces status

Port      Name               Status       Vlan       Duplex  Speed Type
Fa0/11    PC-SIE-011         err-disabled 20           auto   auto 10/100BaseTX
Fa0/12    PC-SIE-012         connected    20         a-full  a-100 10/100BaseTX
Fa0/14    PC-SIE-014         disabled     20           auto   auto 10/100BaseTX
Fa0/15    PC-SIE-015         notconnect   20           auto   auto 10/100BaseTX</pre>
<ul>
  <li><strong>connected</strong> : le lien est établi ; la couche 1 est correcte.</li>
  <li><strong>notconnect</strong> : aucun signal ; câble, prise, poste éteint ou carte désactivée.</li>
  <li><strong>disabled</strong> : le port a été désactivé par un administrateur (<code>shutdown</code>) ; <code>show interfaces</code> affiche alors « administratively down ». Avant de le réactiver, cherchez pourquoi il l'a été : un port de bureau vide est souvent désactivé volontairement par mesure de sécurité.</li>
  <li><strong>err-disabled</strong> : le commutateur a lui-même coupé le port après avoir détecté une anomalie (violation de la sécurité des ports, réception d'une BPDU sur un port protégé par BPDU Guard, erreurs de lien répétées).</li>
</ul>
<pre class="terminal">SW-SIE-02# show logging | include Fa0/11
*Nov 14 08:12:41: %PORT_SECURITY-2-PSECURE_VIOLATION: Security violation occurred, caused by MAC address 9c6b.0047.a1d2 on port FastEthernet0/11.
*Nov 14 08:12:41: %PM-4-ERR_DISABLE: psecure-violation error detected on Fa0/11, putting Fa0/11 in err-disable state</pre>
<p>Le journal indique la cause : un appareil inconnu (ici une adresse MAC différente de celle du poste autorisé) a été branché sur un port protégé par la sécurité des ports (m07-c05). Il faut d'abord <strong>comprendre</strong> la cause (un utilisateur a-t-il branché un petit commutateur personnel ou un portable privé ?), la supprimer, puis réactiver le port :</p>
<pre><code class="lang-cisco">SW-SIE-02# configure terminal
SW-SIE-02(config)# interface FastEthernet0/11
SW-SIE-02(config-if)# shutdown
SW-SIE-02(config-if)# no shutdown
SW-SIE-02(config-if)# end
SW-SIE-02# show interfaces FastEthernet0/11 status</code></pre>
<div class="callout warn"><strong>Piège</strong><p>Réactiver un port err-disabled sans traiter la cause ne sert à rien : il retombera en err-disabled quelques secondes plus tard. Pire, si la cause est une boucle détectée par BPDU Guard, la réactivation peut provoquer une tempête de diffusion qui paralyse tout le VLAN. Lisez toujours le journal avant d'agir.</p></div>
<h3>Les erreurs de lien</h3>
<p>Un lien établi peut être de mauvaise qualité. Les compteurs de <code>show interfaces</code> le révèlent : des erreurs CRC (<em>input errors</em>, <em>CRC</em>) qui augmentent signalent un câble ou un connecteur défectueux, ou des perturbations électromagnétiques ; des collisions tardives (<em>late collision</em>) sur un lien en duplex intégral signalent un désaccord de duplex, l'un des côtés étant forcé et l'autre en négociation automatique. Relevez les compteurs, effacez-les avec <code>clear counters FastEthernet0/12</code>, puis observez s'ils augmentent de nouveau.</p>

<h2>3. Couche 2 : la liaison de données</h2>
<h3>Le VLAN</h3>
<p>Un poste branché dans le mauvais VLAN obtient une adresse d'un autre réseau, ou n'en obtient aucune si ce VLAN n'a pas de serveur DHCP. Chez Transports Durand, un poste du service Comptabilité branché par erreur sur un port du VLAN 40 WIFI-INVITES reçoit une adresse en 10.10.40.0/24 et n'accède qu'à Internet, sans aucun serveur interne. Vérifiez l'affectation du port :</p>
<pre class="terminal">SW-SIE-02# show vlan brief

VLAN Name                             Status    Ports
---- -------------------------------- --------- -------------------------------
1    default                          active
10   SERVEURS                         active
20   UTILISATEURS                     active    Fa0/1, Fa0/2, Fa0/3, Fa0/4
                                                Fa0/5, Fa0/6, Fa0/7, Fa0/8
30   VOIP                             active
40   WIFI-INVITES                     active    Fa0/9
99   ADMIN                            active</pre>
<p>Exemple représentatif, abrégé : la liste du VLAN 20 se poursuit jusqu'à Fa0/20, les ports inutilisés figurent dans le VLAN 998 PARKING (m07-c03) et, selon la version d'IOS, les ports dotés du VLAN voix peuvent aussi apparaître sur la ligne du VLAN 30. Les ports en mode trunk n'apparaissent pas dans cette liste. Pour eux, <code>show interfaces trunk</code> indique les VLAN autorisés et actifs sur chaque lien entre commutateurs. Un VLAN absent de la liste des VLAN autorisés d'un trunk est une cause classique de panne après une intervention : les postes de ce VLAN raccordés au commutateur distant sont isolés (m07-c03).</p>
<h3>La table MAC</h3>
<p>La table d'adresses MAC du commutateur (m07-c01) indique sur quel port chaque appareil a été vu. Elle permet de localiser physiquement un poste, ou de vérifier que les trames du poste arrivent bien au commutateur :</p>
<pre class="terminal">SW-SIE-02# show mac address-table address 3c52.821a.4f07
          Mac Address Table
-------------------------------------------

Vlan    Mac Address       Type        Ports
----    -----------       --------    -----
  20    3c52.821a.4f07    DYNAMIC     Fa0/12
Total Mac Addresses for this criterion: 1</pre>
<p>Si l'adresse MAC du poste n'apparaît sur aucun port alors que le lien est établi, le poste n'émet rien (carte désactivée dans le système, pilote défaillant). Si elle apparaît dans un VLAN inattendu, la configuration du port est en cause.</p>
<h3>ARP</h3>
<p>Pour joindre sa passerelle, le poste doit connaître son adresse MAC grâce au protocole ARP (m05-c04). Si la passerelle n'apparaît pas dans le cache ARP ou apparaît comme incomplète, la couche 2 ne fonctionne pas entre le poste et le routeur :</p>
<pre class="terminal">C:&#92;&gt; arp -a

Interface : 10.10.20.117 --- 0xc
  Adresse Internet      Adresse physique      Type
  10.10.20.254          00-1e-7a-4b-20-fe     dynamique
  10.10.20.255          ff-ff-ff-ff-ff-ff     statique
  224.0.0.22            01-00-5e-00-00-16     statique</pre>
<pre class="terminal">$ ip neigh show
10.10.10.254 dev enp1s0 lladdr 00:1e:7a:4b:10:fe REACHABLE
10.10.10.20 dev enp1s0 FAILED</pre>
<p>Sous Linux, <code>FAILED</code> signifie que la requête ARP est restée sans réponse : la machine 10.10.10.20 est éteinte, débranchée ou dans un autre VLAN. Le cache ARP sert aussi à détecter un <strong>conflit d'adresse IP</strong> : deux machines qui répondent pour la même adresse font alterner l'adresse MAC associée. Windows le signale d'ailleurs par un message de conflit et un événement dans le journal système.</p>
<h3>Les boucles</h3>
<p>Une boucle de couche 2 (deux ports d'un même commutateur reliés entre eux, ou deux commutateurs reliés par deux câbles sans Spanning Tree fonctionnel) provoque une tempête de diffusion : les trames de diffusion tournent indéfiniment, saturent les liens et le processeur des commutateurs. Symptômes : tout un VLAN devient très lent ou inaccessible, les voyants d'activité clignotent frénétiquement, et le journal signale des adresses MAC qui « sautent » d'un port à l'autre :</p>
<pre class="terminal">%SW_MATM-4-MACFLAP_NOTIF: Host 00e0.4c68.0a11 in vlan 20 is flapping between port Fa0/17 and port Fa0/18</pre>
<p>Le Spanning Tree (m07-c04) et BPDU Guard empêchent normalement ces boucles. La correction immédiate consiste à débrancher ou désactiver l'un des deux ports en cause, puis à rechercher pourquoi la protection n'a pas fonctionné.</p>

<h2>4. Couche 3 : l'adressage et le routage</h2>
<h3>Vérifier la configuration IP</h3>
<p>La première commande sur un poste Windows est <code>ipconfig /all</code> ; sous Linux, <code>ip a</code> et <code>ip route</code>. Contrôlez quatre éléments : l'adresse, le masque, la passerelle et les serveurs DNS. Chez Transports Durand, un poste du VLAN 20 du siège doit avoir une adresse entre 10.10.20.100 et 10.10.20.200, un masque 255.255.255.0, la passerelle 10.10.20.254 et les serveurs DNS 10.10.10.10 et 10.10.10.11.</p>
<pre class="terminal">C:&#92;&gt; ipconfig

Configuration IP de Windows

Carte Ethernet Ethernet :

   Suffixe DNS propre à la connexion. . . :
   Adresse IPv6 de liaison locale. . . . .: fe80::5d1c:8a3e:19b2:7c41%12
   Adresse d'autoconfiguration IPv4 . . . : 169.254.83.17
   Masque de sous-réseau. . . . . . . . . : 255.255.0.0
   Passerelle par défaut. . . . . . . . . :</pre>
<h3>L'adresse APIPA</h3>
<p>Une adresse en <strong>169.254.0.0/16</strong> est une adresse APIPA (<em>Automatic Private IP Addressing</em>) : le poste, configuré en DHCP, n'a reçu aucune réponse d'un serveur DHCP et s'est attribué une adresse de liaison locale. Cette adresse ne permet de communiquer qu'avec d'autres machines du même segment également en APIPA ; elle n'a pas de passerelle. <strong>Une adresse APIPA n'est pas la panne, c'est un symptôme</strong> : la vraie question est « pourquoi le DHCP n'a-t-il pas répondu ? ». Les causes, de la plus fréquente à la plus rare :</p>
<ul>
  <li>couche 1 ou 2 : câble, port, mauvais VLAN, VLAN absent d'un trunk ;</li>
  <li>relais DHCP (<code>ip helper-address</code>) absent ou erroné sur l'interface du routeur pour ce VLAN (m09-c05) ;</li>
  <li>étendue DHCP pleine, désactivée ou service DHCP arrêté ;</li>
  <li>pare-feu bloquant les ports UDP 67 et 68 entre le relais et le serveur.</li>
</ul>
<p>Après correction, forcez une nouvelle demande avec <code>ipconfig /release</code> puis <code>ipconfig /renew</code> (sous Linux avec NetworkManager : <code>nmcli connection down</code> puis <code>up</code> sur la connexion concernée).</p>
<h3>Le masque et la passerelle</h3>
<p>Un masque erroné provoque des symptômes déroutants : le poste joint certaines machines et pas d'autres. Avec un masque 255.255.0.0 au lieu de 255.255.255.0, le poste 10.10.20.117 croit que 10.10.10.20 est sur son propre réseau : au lieu de passer par la passerelle, il envoie une requête ARP qui reste sans réponse si le proxy ARP est désactivé sur la passerelle, ce qui est la bonne pratique (<code>no ip proxy-arp</code>) ; activé par défaut sous Cisco IOS, il ferait répondre le routeur à la place du serveur et masquerait l'erreur de masque. Une passerelle absente ou erronée permet de joindre les machines du même sous-réseau, mais aucune autre. Revoyez les calculs de masque en m06-c02.</p>
<h3>La table de routage</h3>
<p>Sur un poste, la table de routage contient en général une seule route utile : la route par défaut vers la passerelle. Sur un serveur à plusieurs cartes ou un poste connecté à un VPN, plusieurs routes coexistent et la plus précise l'emporte (m08-c01). Affichez-la avec <code>route print</code> ou <code>Get-NetRoute</code> sous Windows, <code>ip route</code> sous Linux, <code>show ip route</code> sur un routeur Cisco :</p>
<pre class="terminal">$ ip route
default via 10.10.10.254 dev enp1s0 proto static
10.10.10.0/24 dev enp1s0 proto kernel scope link src 10.10.10.30</pre>
<h3>Le ping par étapes</h3>
<p>Le ping par étapes est la séquence de référence du dépannage de couche 3. Chaque étape teste un segment de plus du chemin ; la première qui échoue désigne la zone de la panne.</p>
<figure class="schema">
  <svg viewBox="0 0 680 270" role="img" aria-label="Séquence de ping par étapes : 127.0.0.1, adresse du poste, passerelle, serveur distant, Internet par adresse IP, Internet par nom">
    <rect class="s-accent" x="10" y="30" width="100" height="60" rx="8"/>
    <text class="s-text" x="60" y="56" text-anchor="middle">1. 127.0.0.1</text>
    <text class="s-small" x="60" y="74" text-anchor="middle">pile TCP/IP</text>
    <rect class="s-accent" x="122" y="30" width="100" height="60" rx="8"/>
    <text class="s-text" x="172" y="56" text-anchor="middle">2. Soi-même</text>
    <text class="s-small" x="172" y="74" text-anchor="middle">10.10.20.117</text>
    <rect class="s-warm" x="234" y="30" width="100" height="60" rx="8"/>
    <text class="s-text" x="284" y="56" text-anchor="middle">3. Passerelle</text>
    <text class="s-small" x="284" y="74" text-anchor="middle">10.10.20.254</text>
    <rect class="s-warm" x="346" y="30" width="100" height="60" rx="8"/>
    <text class="s-text" x="396" y="56" text-anchor="middle">4. Serveur</text>
    <text class="s-small" x="396" y="74" text-anchor="middle">10.10.10.20</text>
    <rect class="s-ok" x="458" y="30" width="100" height="60" rx="8"/>
    <text class="s-text" x="508" y="56" text-anchor="middle">5. Internet</text>
    <text class="s-small" x="508" y="74" text-anchor="middle">par adresse IP</text>
    <rect class="s-ok" x="570" y="30" width="100" height="60" rx="8"/>
    <text class="s-text" x="620" y="56" text-anchor="middle">6. Internet</text>
    <text class="s-small" x="620" y="74" text-anchor="middle">par nom</text>
    <path class="s-line-accent" d="M110 60 H122 M222 60 H234 M334 60 H346 M446 60 H458 M558 60 H570"/>
    <text class="s-small" x="60" y="122" text-anchor="middle">Échec : pile</text>
    <text class="s-small" x="60" y="138" text-anchor="middle">réseau du système</text>
    <text class="s-small" x="172" y="122" text-anchor="middle">Échec : carte,</text>
    <text class="s-small" x="172" y="138" text-anchor="middle">pilote, adresse</text>
    <text class="s-small" x="284" y="122" text-anchor="middle">Échec : couches</text>
    <text class="s-small" x="284" y="138" text-anchor="middle">1-2, VLAN, masque</text>
    <text class="s-small" x="396" y="122" text-anchor="middle">Échec : routage,</text>
    <text class="s-small" x="396" y="138" text-anchor="middle">ACL, serveur</text>
    <text class="s-small" x="508" y="122" text-anchor="middle">Échec : pare-feu,</text>
    <text class="s-small" x="508" y="138" text-anchor="middle">NAT, opérateur</text>
    <text class="s-small" x="620" y="122" text-anchor="middle">Échec seul :</text>
    <text class="s-small" x="620" y="138" text-anchor="middle">DNS</text>
    <rect class="s-box" x="10" y="175" width="660" height="70" rx="8"/>
    <text class="s-text" x="340" y="200" text-anchor="middle">Règle : la première étape en échec localise la panne.</text>
    <text class="s-text" x="340" y="224" text-anchor="middle">Si l'étape 5 réussit et l'étape 6 échoue, le réseau fonctionne : le problème est la résolution de noms.</text>
  </svg>
  <figcaption>Le ping par étapes : du plus proche au plus lointain, chaque réussite valide un segment supplémentaire du chemin.</figcaption>
</figure>
<pre class="terminal">C:&#92;&gt; ping 10.10.20.254

Envoi d'une requête 'Ping'  10.10.20.254 avec 32 octets de données :
Réponse de 10.10.20.254 : octets=32 temps&lt;1ms TTL=255
Réponse de 10.10.20.254 : octets=32 temps&lt;1ms TTL=255
Réponse de 10.10.20.254 : octets=32 temps=1 ms TTL=255
Réponse de 10.10.20.254 : octets=32 temps&lt;1ms TTL=255

Statistiques Ping pour 10.10.20.254:
    Paquets : envoyés = 4, reçus = 4, perdus = 0 (perte 0%),
Durée approximative des boucles en millisecondes :
    Minimum = 0ms, Maximum = 1ms, Moyenne = 0ms</pre>
<p>Pour l'étape 5, on utilise l'adresse IP d'un serveur public connu et réputé toujours disponible, par exemple le résolveur DNS de l'opérateur ou un grand résolveur public ; dans ce cours, nous utilisons l'adresse de documentation 198.51.100.53 pour le représenter. L'étape 6 utilise un nom (<code>ping www.example.com</code>). Trois nuances d'interprétation sont indispensables :</p>
<ul>
  <li><strong>« Délai d'attente de la demande dépassé »</strong> : aucune réponse ; la destination est injoignable, éteinte, ou un pare-feu bloque ICMP.</li>
  <li><strong>« Impossible de joindre l'hôte de destination »</strong> : si la réponse vient de votre propre adresse, votre poste ne sait pas où envoyer le paquet (passerelle absente, ARP sans réponse) ; si elle vient d'un routeur, c'est ce routeur qui n'a pas de route.</li>
  <li><strong>« La requête Ping n'a pas pu trouver l'hôte »</strong> : le nom n'a pas été résolu ; le réseau n'a même pas été testé.</li>
</ul>
<div class="callout warn"><strong>Piège</strong><p>Un ping qui échoue ne prouve pas que la machine est injoignable : le pare-feu de Windows bloque par défaut les requêtes d'écho ICMP entrantes sur les profils public et privé (il les autorise en général sur le profil domaine selon la configuration), et de nombreux serveurs et pare-feu Internet les filtrent. À l'inverse, un ping réussi ne prouve pas que l'application fonctionne. Complétez toujours par un test de la couche 4 vers le port réel du service.</p></div>
<p>Lorsque le ping vers une destination lointaine échoue alors que la passerelle répond, <code>tracert</code> (Windows) ou <code>traceroute</code> (Linux) indique le dernier routeur qui a répondu : c'est l'approche « suivre le chemin » de m15-c01.</p>

<h2>5. Couche 4 : les ports et le pare-feu</h2>
<p>Lorsque la machine répond au ping mais que l'application échoue, testez le port TCP du service : 445 pour un partage SMB, 3389 pour le Bureau à distance, 443 pour un site HTTPS, 22 pour SSH, 53 pour le DNS (les numéros de ports sont étudiés en m05-c05). Sous Windows, <code>Test-NetConnection</code> est l'outil de référence :</p>
<pre class="terminal">PS C:&#92;&gt; Test-NetConnection SRV-FIC01 -Port 445

ComputerName     : SRV-FIC01
RemoteAddress    : 10.10.10.20
RemotePort       : 445
InterfaceAlias   : Ethernet
SourceAddress    : 10.10.20.117
TcpTestSucceeded : True</pre>
<p>Sous Linux, <code>nc</code> (netcat) joue le même rôle. Son message distingue deux situations fondamentalement différentes :</p>
<pre class="terminal">$ nc -zv -w 3 10.10.10.30 22
Connection to 10.10.10.30 22 port [tcp/ssh] succeeded!
$ nc -zv -w 3 10.10.10.30 8080
nc: connect to 10.10.10.30 port 8080 (tcp) failed: Connection refused
$ nc -zv -w 3 10.10.10.20 3389
nc: connect to 10.10.10.20 port 3389 (tcp) timed out: Operation now in progress</pre>
<table>
  <thead><tr><th>Résultat</th><th>Ce qui s'est passé</th><th>Où chercher</th></tr></thead>
  <tbody>
    <tr><td>Succès</td><td>La connexion TCP est établie</td><td>Le problème est au-dessus : application, authentification, droits</td></tr>
    <tr><td>Refusé (<em>Connection refused</em>)</td><td>La machine a répondu par un refus (segment TCP RST) : aucun service n'écoute sur ce port, ou un pare-feu rejette explicitement</td><td>Le service est-il démarré ? Écoute-t-il sur ce port et sur cette adresse ?</td></tr>
    <tr><td>Délai dépassé (<em>timed out</em>)</td><td>Aucune réponse : un pare-feu ou une ACL a silencieusement supprimé le paquet, ou la machine est injoignable</td><td>Pare-feu du serveur, pare-feu FW-SIE-01, ACL du routeur</td></tr>
  </tbody>
</table>
<p>Sur le serveur, vérifiez que le service écoute réellement : <code>ss -tlnp</code> sous Linux, <code>Get-NetTCPConnection -State Listen</code> sous Windows. Un service qui écoute uniquement sur <code>127.0.0.1</code> est injoignable depuis le réseau, même avec un pare-feu ouvert :</p>
<pre class="terminal">$ sudo ss -tlnp
State   Recv-Q  Send-Q   Local Address:Port   Peer Address:Port  Process
LISTEN  0       128            0.0.0.0:22          0.0.0.0:*      users:(("sshd",pid=712,fd=3))
LISTEN  0       511          127.0.0.1:8080        0.0.0.0:*      users:(("node",pid=1504,fd=21))</pre>
<p>Ici, l'application sur le port 8080 n'accepte que les connexions locales : il faut modifier sa configuration pour qu'elle écoute sur 0.0.0.0 ou sur 10.10.10.30. Les pare-feu et leur journalisation sont étudiés en m13-c03, les ACL Cisco en m08-c05.</p>

<h2>6. Couche 7 : DNS, proxy, certificats, authentification</h2>
<h3>Le DNS</h3>
<p>Le symptôme typique : tout fonctionne par adresse IP, rien par nom. Interrogez directement le serveur DNS de l'entreprise :</p>
<pre class="terminal">PS C:&#92;&gt; Resolve-DnsName srv-fic01.ad.durand-transports.example -Server 10.10.10.10

Name                                           Type   TTL   Section    IPAddress
----                                           ----   ---   -------    ---------
srv-fic01.ad.durand-transports.example         A      3600  Answer     10.10.10.20</pre>
<p>Si la résolution réussit en interrogeant explicitement 10.10.10.10 mais échoue sans préciser de serveur, le poste utilise un mauvais serveur DNS (vérifiez <code>ipconfig /all</code>). Si elle échoue partout, le problème est sur le serveur DNS ou dans la zone. Pensez aussi au cache : après la correction d'un enregistrement, <code>ipconfig /flushdns</code> vide le cache du poste, et le fichier <code>hosts</code> peut contenir une entrée ancienne qui court-circuite le DNS. Dans un domaine Active Directory, un poste configuré avec un DNS public au lieu des contrôleurs de domaine ne trouve plus le domaine : ouverture de session lente, stratégies de groupe non appliquées. Le DNS est étudié en m09-c01 à m09-c03.</p>
<h3>Le proxy</h3>
<p>Dans une entreprise qui impose un proxy web, un navigateur mal configuré (ou un poste hors du réseau qui cherche un proxy inaccessible) affiche une erreur de connexion alors que le réseau fonctionne. Vérifiez les paramètres de proxy de Windows (Paramètres, Réseau et Internet, Proxy) et ceux du navigateur ; certaines applications utilisent le proxy du système (WinHTTP), visible avec <code>netsh winhttp show proxy</code>. Sous Linux, ce sont souvent les variables d'environnement <code>http_proxy</code> et <code>https_proxy</code>.</p>
<h3>Les certificats</h3>
<p>Une erreur de certificat sur un site HTTPS interne a quatre causes principales : le certificat a <strong>expiré</strong> ; le <strong>nom</strong> utilisé dans l'adresse ne figure pas dans le certificat (on accède par l'adresse IP ou par un nom court alors que le certificat porte le nom complet) ; l'<strong>autorité</strong> qui l'a signé n'est pas approuvée par le poste (certificat auto-signé, autorité interne non déployée) ; l'<strong>horloge</strong> du poste est fausse. Le navigateur détaille la cause en cliquant sur l'avertissement ; <code>curl -v</code> l'affiche aussi. Les certificats et la PKI sont étudiés en m13-c04.</p>
<h3>L'authentification</h3>
<p>Le réseau peut être parfait et l'accès refusé : compte verrouillé ou désactivé, mot de passe expiré, appartenance à un groupe manquante, ou horloge décalée de plus de cinq minutes qui fait échouer Kerberos (m10-c07). Un message « Accès refusé » est presque toujours une affaire de droits ou d'identité, pas de réseau : il prouve d'ailleurs que le serveur a été joint et a répondu.</p>

<div class="callout cas"><strong>Cas réel</strong><p>Un matin, cinq utilisateurs du siège de Transports Durand n'accèdent plus au partage <code>&#92;&#92;SRV-FIC01&#92;Commun</code>, avec le message « Le chemin réseau est introuvable ». Le technicien applique le ping par étapes depuis PC-SIE-008 : passerelle et serveur répondent par adresse IP. <code>Resolve-DnsName SRV-FIC01</code> échoue avec un délai dépassé. <code>ipconfig /all</code> montre un seul serveur DNS : 10.10.10.11 (SRV-DC02). Le premier contrôleur de domaine répond normalement, mais SRV-DC02 a été redémarré pendant la nuit et son service DNS n'a pas démarré. Les cinq postes sont précisément ceux dont l'étendue DHCP de test, oubliée lors de la mise en place, ne distribuait que le second serveur DNS. Le technicien redémarre le service DNS sur SRV-DC02, puis corrige l'option DHCP pour distribuer les deux serveurs. Prévention : une sonde de supervision sur le service DNS de chaque contrôleur de domaine (m14-c03).</p></div>

<h2>7. L'arbre de décision « pas d'accès Internet »</h2>
<p>L'arbre ci-dessous enchaîne les vérifications dans l'ordre le plus efficace pour le symptôme le plus courant. Chaque branche renvoie à la couche concernée.</p>
<pre class="schema">
  « Je n'ai pas Internet »
   │
   ├─ Les collègues ont-ils Internet ?
   │    └─ non, personne ──► élément central : FW-SIE-01, RT-SIE-01, liaison opérateur, DNS
   │                          (vérifier la supervision, prévenir, escalader)
   │ oui, seul ce poste
   ▼
  Lien établi ? (voyant, Get-NetAdapter, Wi-Fi connecté au bon SSID)
   │    └─ non ──► couche 1 : câble, prise, port du commutateur, Wi-Fi désactivé
   ▼ oui
  Adresse IP correcte ? (ipconfig /all)
   │    ├─ 169.254.x.x ──► DHCP sans réponse : VLAN, relais, étendue (couches 2-3)
   │    └─ mauvais réseau ou masque ──► port dans le mauvais VLAN, adresse fixe erronée
   ▼ oui
  ping passerelle 10.10.20.254 ?
   │    └─ échec ──► couche 2 : ARP, VLAN, conflit d'adresse
   ▼ réussite
  ping d'une adresse IP publique ?
   │    └─ échec ──► routage, pare-feu, NAT : tracert pour voir où cela s'arrête
   ▼ réussite
  ping par nom (www.example.com) ?
   │    └─ échec ──► DNS : serveurs configurés, Resolve-DnsName, cache, fichier hosts
   ▼ réussite
  Le navigateur échoue encore ?
        └─► couche 7 : proxy, certificat, filtrage web, extension, cache du navigateur
            (tester avec un autre navigateur et avec curl -I https://www.example.com)
</pre>
<p>La première question est essentielle et souvent oubliée : si personne n'a Internet, inutile de diagnostiquer le poste. Consultez la supervision, vérifiez l'état de la liaison et du pare-feu, et informez rapidement les utilisateurs pour éviter que le support ne soit submergé d'appels identiques.</p>

<h2>8. Le Wi-Fi : des causes spécifiques</h2>
<p>Le Wi-Fi ajoute à la couche physique des causes que le câble ne connaît pas (le fonctionnement du Wi-Fi est étudié en m05-c06) :</p>
<ul>
  <li><strong>Le mauvais réseau</strong> : le poste est connecté au réseau des invités (VLAN 40 WIFI-INVITES chez Transports Durand), qui donne accès à Internet mais à aucun serveur interne. Symptôme : Internet fonctionne, pas les lecteurs réseau.</li>
  <li><strong>Le signal</strong> : un signal faible provoque des déconnexions et des débits très bas. On vise au moins -67 dBm pour un usage professionnel confortable ; en dessous de -75 dBm, la connexion devient instable.</li>
  <li><strong>Les interférences</strong> : la bande des 2,4 GHz, encombrée (seulement trois canaux qui ne se chevauchent pas, micro-ondes, appareils Bluetooth), est plus sujette aux perturbations que les bandes de 5 et 6 GHz, qui portent en revanche moins loin.</li>
  <li><strong>L'authentification</strong> : changement de la clé partagée (WPA2/WPA3 personnel) non communiqué, ou en WPA2/WPA3 Entreprise (802.1X), certificat du serveur RADIUS expiré, compte désactivé, poste sorti du groupe autorisé.</li>
  <li><strong>Le poste lui-même</strong> : mode avion, interrupteur matériel, carte désactivée, pilote ancien, économie d'énergie trop agressive.</li>
</ul>
<pre class="terminal">C:&#92;&gt; netsh wlan show interfaces

Il existe 1 interface sur le système :

    Nom                    : Wi-Fi
    Description            : Intel(R) Wi-Fi 6E AX211 160MHz
    État                   : connecté
    SSID                   : DURAND-INTERNE
    Type de radio          : 802.11ax
    Authentification       : WPA2 - Entreprise
    Bande                  : 5 GHz
    Canal                  : 36
    Réception (Mbits/s)    : 72
    Transmission (Mbits/s) : 86
    Signal                 : 31%</pre>
<p>Un signal à 31 % (l'affichage de Windows est un pourcentage, pas une valeur en dBm) explique à lui seul des coupures. Sous Linux, <code>nmcli device wifi list</code> affiche les réseaux visibles avec leur canal et leur force de signal. La correction relève alors du placement ou de l'ajout d'un point d'accès, pas du poste.</p>

<h2>9. Le VPN : un réseau dans le réseau</h2>
<p>Un utilisateur nomade se connecte au siège par un VPN (m13-c04). Un VPN qui « ne marche pas » se décompose en deux questions bien distinctes : le tunnel s'établit-il ? Si oui, le trafic y passe-t-il correctement ?</p>
<h3>Le tunnel ne s'établit pas</h3>
<ul>
  <li>Accès Internet absent ou portail captif non validé (hôtel, gare) : le poste n'a pas réellement Internet.</li>
  <li>Le réseau d'accueil bloque le protocole ou le port du VPN (certains réseaux publics ne laissent passer que les ports 80 et 443).</li>
  <li>Authentification refusée : mot de passe expiré, MFA non validée, certificat client expiré, horloge du poste fausse.</li>
  <li>Côté siège : passerelle VPN arrêtée, licence d'accès saturée, adresse publique 203.0.113.10 injoignable.</li>
</ul>
<h3>Le tunnel est établi, mais rien ne fonctionne</h3>
<ul>
  <li><strong>Routes</strong> : en mode tunnel partagé (<em>split tunneling</em>), seules les routes des réseaux de l'entreprise (10.10.0.0/16, 10.20.0.0/16) passent par le VPN. Si elles manquent, <code>route print</code> le montre.</li>
  <li><strong>Chevauchement d'adresses</strong> : si le réseau domestique de l'utilisateur utilise la même plage que l'entreprise, le poste envoie le trafic sur son réseau local au lieu du tunnel. C'est l'une des raisons pour lesquelles on évite les plages trop courantes (192.168.0.0/24, 192.168.1.0/24) pour les réseaux d'entreprise.</li>
  <li><strong>DNS</strong> : les noms internes (<code>ad.durand-transports.example</code>) ne se résolvent que si le VPN pousse les serveurs DNS internes ; sinon, l'accès fonctionne par adresse IP mais pas par nom.</li>
  <li><strong>Taille des paquets (MTU)</strong> : l'encapsulation réduit la taille utile des paquets. Symptôme typique : les petites requêtes passent (ping, ouverture de session), mais les grosses pages ou les transferts de fichiers se bloquent. Le test <code>ping -f -l 1400 10.10.10.20</code> (Windows : ne pas fragmenter, taille 1 400 octets), répété avec des tailles décroissantes, permet de trouver la taille maximale qui passe.</li>
</ul>
<div class="callout cas"><strong>Cas réel</strong><p>Un commercial de Transports Durand, en télétravail, se connecte au VPN sans erreur mais ne peut ouvrir ni l'intranet ni ses lecteurs réseau. Le technicien lui fait lancer <code>ipconfig</code> : sa box domestique, installée par un opérateur qui utilise une plage peu courante, lui a attribué l'adresse 10.10.20.37/24, dans la même plage que le VLAN UTILISATEURS du siège. Tous les paquets vers 10.10.x.x restent sur son réseau domestique. Le contournement consiste à modifier la plage DHCP de la box de l'utilisateur, avec son accord et en le guidant par téléphone ; la mesure de fond, remontée au responsable du réseau, est de faire attribuer aux clients VPN un pool d'adresses distinct et de documenter cette contrainte dans la base de connaissances.</p></div>

<h2>Conclusion</h2>
<p>Le dépannage réseau est l'application la plus directe du modèle OSI : chaque couche se vérifie avec des outils précis, et une couche qui fonctionne prouve que celles du dessous fonctionnent aussi. Retenez la séquence de ping par étapes, la signification d'une adresse APIPA, la différence entre un port refusé et un port filtré, et l'arbre de décision « pas d'accès Internet », qui commence par la question la plus rentable : les autres ont-ils le même problème ? Le chapitre suivant (m15-c03) rassemble les outils utilisés ici dans un tableau de référence Windows, Linux et Cisco.</p>
`,
  resume: [
    "Chaque couche OSI dépend des couches inférieures : un test réussi à une couche valide toutes celles du dessous.",
    "Couche 1 : voyants, état du lien (Disconnected, NO-CARRIER), port Cisco notconnect, disabled ou err-disabled ; lire le journal avant de réactiver un port.",
    "Couche 2 : VLAN du port (show vlan brief), VLAN autorisés sur les trunks, table MAC, cache ARP et boucles (MAC flapping).",
    "Couche 3 : adresse, masque, passerelle et DNS avec ipconfig /all ; une adresse 169.254.x.x (APIPA) signale l'absence de réponse DHCP.",
    "Ping par étapes : 127.0.0.1, soi-même, passerelle, serveur, Internet par IP, puis par nom ; la première étape en échec localise la panne.",
    "Un ping qui échoue ne prouve pas l'injoignabilité (ICMP souvent filtré) ; un ping réussi ne prouve pas que l'application fonctionne.",
    "Couche 4 : Test-NetConnection -Port et nc -zv ; « refusé » signifie que rien n'écoute, « délai dépassé » signale un filtrage.",
    "Couche 7 : DNS (Resolve-DnsName, cache, hosts), proxy, certificats (expiration, nom, autorité, horloge) et authentification.",
    "Face à « pas d'Internet », la première question est : les collègues ont-ils le même problème ?",
    "Le Wi-Fi ajoute le mauvais SSID, le signal, les interférences et l'authentification 802.1X ; le VPN ajoute les routes, le chevauchement d'adresses, le DNS interne et la MTU."
  ],
  glossaire: [
    { terme: "err-disabled", definition: "État d'un port de commutateur Cisco désactivé automatiquement après détection d'une anomalie (violation de sécurité des ports, BPDU Guard)." },
    { terme: "Administratively down", definition: "État d'une interface Cisco désactivée volontairement par la commande shutdown." },
    { terme: "NO-CARRIER", definition: "Indication Linux d'une interface activée qui ne détecte aucun signal sur le support physique." },
    { terme: "Erreur CRC", definition: "Trame reçue dont la somme de contrôle est incorrecte, signe d'un câble ou d'un connecteur défectueux ou de perturbations." },
    { terme: "Désaccord de duplex", definition: "Situation où les deux extrémités d'un lien n'utilisent pas le même mode duplex, provoquant collisions tardives et lenteurs." },
    { terme: "MAC flapping", definition: "Adresse MAC vue alternativement sur deux ports d'un commutateur, symptôme typique d'une boucle de couche 2." },
    { terme: "APIPA", definition: "Automatic Private IP Addressing : adresse 169.254.0.0/16 qu'un poste s'attribue faute de réponse d'un serveur DHCP." },
    { terme: "Ping par étapes", definition: "Séquence de tests ping du plus proche au plus lointain (boucle locale, soi-même, passerelle, serveur, Internet par IP puis par nom)." },
    { terme: "Connection refused", definition: "Refus explicite d'une connexion TCP par la machine distante (segment RST) : aucun service n'écoute sur le port, ou un rejet explicite." },
    { terme: "Délai dépassé", definition: "Absence totale de réponse à une tentative de connexion, signe habituel d'un filtrage silencieux ou d'une machine injoignable." },
    { terme: "Proxy", definition: "Serveur intermédiaire par lequel les postes accèdent au Web ; une configuration erronée bloque la navigation alors que le réseau fonctionne." },
    { terme: "Split tunneling", definition: "Mode de VPN où seul le trafic destiné aux réseaux de l'entreprise passe par le tunnel." },
    { terme: "MTU", definition: "Maximum Transmission Unit : taille maximale d'un paquet sur un lien ; réduite par l'encapsulation VPN." },
    { terme: "Chevauchement d'adresses", definition: "Situation où deux réseaux à relier utilisent la même plage d'adresses, rendant le routage ambigu." }
  ],
  videos: [
    { type: "recherche", titre: "dépannage réseau modèle OSI couche par couche", detail: "Démonstrations de diagnostic réseau structuré à partir du modèle OSI." },
    { type: "recherche", titre: "adresse APIPA 169.254 explication DHCP", detail: "Comprendre pourquoi un poste s'attribue une adresse APIPA et comment remonter à la cause." },
    { type: "chaine", titre: "Formip", detail: "Préparation CCNA en français : rechercher les vidéos sur err-disabled, port-security et les commandes show." },
    { type: "recherche", titre: "Test-NetConnection port PowerShell tutoriel", detail: "Utilisation de Test-NetConnection pour tester un port TCP et tracer une route." },
    { type: "chaine", titre: "IT-Connect", detail: "Articles et vidéos en français sur le DNS, le DHCP et le dépannage réseau sous Windows." }
  ]
});

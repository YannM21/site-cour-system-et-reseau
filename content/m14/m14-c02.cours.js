COURSE.registerChapter({
  id: "m14-c02",
  objectifs: [
    "Décrire l'architecture SNMP (gestionnaire, agent, MIB, OID) et ses opérations GET, GETNEXT, GETBULK, SET, TRAP et INFORM",
    "Comparer SNMP v1, v2c et v3 du point de vue de la sécurité et justifier le choix de SNMPv3 en mode authPriv",
    "Configurer un agent SNMP sur un équipement Cisco IOS et sur un serveur Debian (net-snmp), puis l'interroger avec snmpget et snmpwalk",
    "Lire un message syslog : facilité, gravité, priorité, horodatage, et choisir un transport (UDP, TCP, TLS)",
    "Configurer l'envoi des journaux d'un équipement Cisco et d'un serveur Linux vers un serveur rsyslog sous Debian 13",
    "Situer journald, les journaux Windows et le transfert d'événements Windows (WEF) dans une architecture de collecte"
  ],
  prerequis: [
    "Chapitre m14-c01 : principes de la supervision",
    "Chapitre m05-c05 : TCP, UDP et ports",
    "Chapitre m07-c02 : configuration de base d'un switch Cisco IOS",
    "Chapitre m03-c04 : services systemd et journalctl",
    "Chapitre m09-c06 : NTP"
  ],
  cours: `
<h2>Introduction : les deux langues communes de l'infrastructure</h2>
<p>Un réseau d'entreprise réunit des équipements de dizaines de constructeurs : commutateurs Cisco, pare-feu, onduleurs, imprimantes, serveurs Linux et Windows, baies de stockage. Pour les superviser sans installer un logiciel sur chacun, il faut des protocoles que tous comprennent. Depuis la fin des années 1980, deux protocoles jouent ce rôle : <strong>SNMP</strong>, pour lire des mesures et recevoir des alertes, et <strong>syslog</strong>, pour transporter les journaux d'événements. Ils sont anciens, imparfaits, mais universels : tout technicien systèmes et réseaux les rencontre dès sa première semaine.</p>
<p>Ce chapitre présente leur fonctionnement, leur sécurité et leur configuration sur Cisco IOS et sur Debian 13, puis les mécanismes propres à Linux (journald) et à Windows (journaux d'événements et transfert WEF). Les principes de la supervision sont posés au chapitre m14-c01 ; l'exploitation de ces données dans un outil de supervision est traitée en m14-c03, et leur centralisation à grande échelle en m14-c04.</p>

<h2>1. SNMP : architecture et vocabulaire</h2>
<h3>Gestionnaire, agent et MIB</h3>
<p>SNMP (<em>Simple Network Management Protocol</em>) repose sur trois éléments :</p>
<ul>
  <li><strong>le gestionnaire</strong> (<em>manager</em>, ou NMS pour <em>Network Management Station</em>) : le serveur de supervision, chez Transports Durand SRV-SUP01 (10.10.10.40), qui interroge les équipements et reçoit leurs alertes ;</li>
  <li><strong>l'agent</strong> : un service intégré à l'équipement supervisé (commutateur, routeur, onduleur, imprimante) ou installé sur un serveur (net-snmp sous Linux), qui répond aux requêtes ;</li>
  <li><strong>la MIB</strong> (<em>Management Information Base</em>) : la description structurée des informations que l'agent peut fournir. Chaque information est un <strong>objet</strong> identifié de manière unique par un <strong>OID</strong> (<em>Object Identifier</em>).</li>
</ul>
<h3>L'arbre des OID</h3>
<p>Les OID forment un arbre mondial dont chaque nœud porte un numéro et un nom. Un OID s'écrit comme une suite de numéros séparés par des points, du sommet vers la feuille :</p>
<pre class="schema">
iso(1)
 └─ org(3)
     └─ dod(6)
         └─ internet(1)                                1.3.6.1
             ├─ mgmt(2)
             │   └─ mib-2(1)                           1.3.6.1.2.1   (MIB standard)
             │       ├─ system(1)                      1.3.6.1.2.1.1
             │       │   ├─ sysDescr(1)                1.3.6.1.2.1.1.1
             │       │   ├─ sysUpTime(3)               1.3.6.1.2.1.1.3
             │       │   └─ sysName(5)                 1.3.6.1.2.1.1.5
             │       ├─ interfaces(2)                  1.3.6.1.2.1.2
             │       │   └─ ifTable > ifEntry          1.3.6.1.2.1.2.2.1
             │       │       ├─ ifOperStatus(8)        1.3.6.1.2.1.2.2.1.8
             │       │       └─ ifInErrors(14)         1.3.6.1.2.1.2.2.1.14
             │       ├─ host(25)                       1.3.6.1.2.1.25  (HOST-RESOURCES-MIB)
             │       └─ ifMIB(31)                      1.3.6.1.2.1.31  (compteurs 64 bits)
             └─ private(4)
                 └─ enterprises(1)                     1.3.6.1.4.1
                     ├─ cisco(9)                       1.3.6.1.4.1.9
                     └─ netSnmp(8072)                  1.3.6.1.4.1.8072
</pre>
<p>La branche <code>mib-2</code> (<code>1.3.6.1.2.1</code>) contient les objets normalisés que tout agent devrait fournir : description du système, interfaces, adresses IP. La branche <code>enterprises</code> (<code>1.3.6.1.4.1</code>) accueille les MIB propriétaires des constructeurs, qui décrivent par exemple la température d'un châssis Cisco ou l'autonomie d'un onduleur. Ces MIB sont des fichiers texte fournis par le constructeur ; on les charge dans l'outil de supervision pour qu'il traduise les numéros en noms lisibles.</p>
<p>Deux détails pratiques :</p>
<ul>
  <li>un objet <strong>scalaire</strong> (une seule valeur) se lit avec le suffixe <code>.0</code> : <code>sysUpTime.0</code> = <code>1.3.6.1.2.1.1.3.0</code> ;</li>
  <li>un objet de <strong>table</strong> se lit avec un index : <code>ifOperStatus.3</code> est l'état opérationnel de l'interface d'index 3 (1 = up, 2 = down). L'index d'une interface (<em>ifIndex</em>) n'est pas son nom : la correspondance se lit dans <code>ifDescr</code> ou <code>ifName</code>.</li>
</ul>
<div class="callout warn"><strong>Piège fréquent</strong><p>Les compteurs d'octets historiques (<code>ifInOctets</code>, <code>ifOutOctets</code>) sont sur 32 bits : ils reviennent à zéro après environ 4,29 milliards d'octets, soit moins de 35 secondes sur un lien à 1 Gbit/s saturé. Pour mesurer le débit d'une interface rapide, utilisez les compteurs 64 bits de la <code>ifMIB</code> (<code>ifHCInOctets</code>, <code>ifHCOutOctets</code>), disponibles à partir de SNMPv2c. L'outil calcule le débit à partir de la différence entre deux lectures successives.</p></div>

<h3>Les opérations et les ports</h3>
<table>
  <thead><tr><th>Opération</th><th>Sens</th><th>Rôle</th><th>Version</th></tr></thead>
  <tbody>
    <tr><td>GET</td><td>gestionnaire → agent</td><td>Lire la valeur d'un ou plusieurs OID précis</td><td>toutes</td></tr>
    <tr><td>GETNEXT</td><td>gestionnaire → agent</td><td>Lire l'OID suivant dans l'arbre ; répété, il parcourt une branche (c'est ce que fait <code>snmpwalk</code>)</td><td>toutes</td></tr>
    <tr><td>GETBULK</td><td>gestionnaire → agent</td><td>Lire plusieurs OID suivants en une seule requête : beaucoup plus efficace pour les grandes tables</td><td>v2c et v3</td></tr>
    <tr><td>SET</td><td>gestionnaire → agent</td><td>Modifier une valeur (désactiver une interface, par exemple)</td><td>toutes</td></tr>
    <tr><td>TRAP</td><td>agent → gestionnaire</td><td>Notification spontanée, sans accusé de réception</td><td>toutes</td></tr>
    <tr><td>INFORM</td><td>agent → gestionnaire</td><td>Notification avec accusé de réception, renvoyée tant qu'elle n'est pas acquittée</td><td>v2c et v3</td></tr>
  </tbody>
</table>
<p>SNMP fonctionne sur UDP : l'agent écoute sur le <strong>port 161</strong> (requêtes), le gestionnaire reçoit les notifications sur le <strong>port 162</strong> (traps et informs). L'usage d'UDP explique pourquoi un trap peut se perdre : c'est la raison d'être de l'INFORM, et la raison pour laquelle on ne compte jamais uniquement sur les traps.</p>
<figure class="schema">
  <svg viewBox="0 0 680 240" role="img" aria-label="Échanges SNMP entre SRV-SUP01 et le routeur RT-SIE-01 : requêtes vers le port 161, traps vers le port 162">
    <rect class="s-accent" x="20" y="40" width="200" height="160" rx="10"/>
    <text class="s-title" x="120" y="70" text-anchor="middle">Gestionnaire</text>
    <text class="s-text" x="120" y="95" text-anchor="middle">SRV-SUP01</text>
    <text class="s-small" x="120" y="115" text-anchor="middle">10.10.10.40</text>
    <text class="s-small" x="120" y="175" text-anchor="middle">écoute UDP 162</text>
    <rect class="s-ok" x="460" y="40" width="200" height="160" rx="10"/>
    <text class="s-title" x="560" y="70" text-anchor="middle">Agent</text>
    <text class="s-text" x="560" y="95" text-anchor="middle">RT-SIE-01</text>
    <text class="s-small" x="560" y="115" text-anchor="middle">MIB : objets et OID</text>
    <text class="s-small" x="560" y="175" text-anchor="middle">écoute UDP 161</text>
    <path class="s-line-accent" d="M220 80 H460"/>
    <text class="s-small" x="340" y="72" text-anchor="middle">GET / GETNEXT / GETBULK vers 161</text>
    <path class="s-line" d="M460 110 H220"/>
    <text class="s-small" x="340" y="104" text-anchor="middle">réponse (valeurs)</text>
    <path class="s-line-accent" d="M460 165 H220"/>
    <text class="s-small" x="340" y="158" text-anchor="middle">TRAP / INFORM vers 162</text>
    <text class="s-small" x="340" y="190" text-anchor="middle">(ex. : linkDown sur GigabitEthernet0/1)</text>
  </svg>
  <figcaption>Le gestionnaire interroge l'agent sur le port UDP 161 ; l'agent envoie de lui-même ses notifications sur le port UDP 162 du gestionnaire.</figcaption>
</figure>

<h2>2. Les versions de SNMP et leur sécurité</h2>
<table>
  <thead><tr><th>Version</th><th>Authentification</th><th>Chiffrement</th><th>Statut</th></tr></thead>
  <tbody>
    <tr><td>SNMPv1 (1988)</td><td>Chaîne de communauté en clair</td><td>Aucun</td><td>Obsolète ; compteurs 32 bits seulement</td></tr>
    <tr><td>SNMPv2c</td><td>Chaîne de communauté en clair</td><td>Aucun</td><td>Très répandu ; ajoute GETBULK, INFORM et les compteurs 64 bits</td></tr>
    <tr><td>SNMPv3 (RFC 3411 à 3418)</td><td>Utilisateurs, avec authentification par hachage (HMAC SHA ; MD5 à proscrire)</td><td>Oui, AES (DES à proscrire)</td><td>Recommandé ; seule version sûre</td></tr>
  </tbody>
</table>
<h3>Les communautés de SNMPv1 et v2c</h3>
<p>En v1 et v2c, l'accès est contrôlé par une <strong>communauté</strong> (<em>community string</em>) : un simple mot partagé, envoyé <strong>en clair</strong> dans chaque paquet. Une communauté en lecture seule (RO) permet de lire, une communauté en lecture-écriture (RW) permet de modifier la configuration. Les risques sont importants :</p>
<ul>
  <li>n'importe qui capturant le trafic (voir le module m05 et Wireshark) lit la communauté ;</li>
  <li>les valeurs par défaut <code>public</code> (lecture) et <code>private</code> (écriture) sont les premières essayées par les outils d'attaque ;</li>
  <li>une communauté RW permet, sur certains équipements, de télécharger ou de modifier la configuration complète, mots de passe compris ;</li>
  <li>la MIB révèle la topologie, les adresses, les logiciels installés : une mine d'informations pour un attaquant.</li>
</ul>
<p>Si vous devez conserver du v2c (vieil équipement, imprimante, outil qui ne gère pas v3), appliquez au minimum : une communauté longue et unique, jamais <code>public</code> ; <strong>lecture seule uniquement</strong> ; une liste de contrôle d'accès qui n'autorise que l'adresse du gestionnaire ; et un flux SNMP qui ne circule que dans le VLAN d'administration.</p>
<h3>SNMPv3 : utilisateurs, authentification et chiffrement</h3>
<p>SNMPv3 remplace les communautés par des <strong>utilisateurs</strong> (modèle USM, <em>User-based Security Model</em>) et propose trois niveaux de sécurité :</p>
<ul>
  <li><code>noAuthNoPriv</code> : ni authentification ni chiffrement (aucun intérêt par rapport à v2c) ;</li>
  <li><code>authNoPriv</code> : authentification et intégrité des messages, mais contenu lisible ;</li>
  <li><code>authPriv</code> : authentification <strong>et</strong> chiffrement. C'est le niveau à exiger.</li>
</ul>
<p>Chaque utilisateur possède deux phrases secrètes : une pour l'authentification (algorithme SHA, ou SHA-2 quand l'équipement le permet), une pour le chiffrement (AES 128 au minimum). Elles doivent compter au moins 8 caractères ; choisissez des phrases robustes et différentes, stockées dans le gestionnaire de mots de passe de l'équipe.</p>

<h2>3. Configurer et interroger un agent SNMP</h2>
<h3>Sur un routeur ou un commutateur Cisco IOS</h3>
<p>Configuration de SNMPv3 sur RT-SIE-01, en lecture seule, accessible uniquement depuis SRV-SUP01 :</p>
<pre><code class="lang-cisco">RT-SIE-01(config)# ip access-list standard ACL-SUPERVISION
RT-SIE-01(config-std-nacl)# permit host 10.10.10.40
RT-SIE-01(config-std-nacl)# exit
RT-SIE-01(config)# snmp-server view VUE-LECTURE iso included
RT-SIE-01(config)# snmp-server group GRP-SUPERVISION v3 priv read VUE-LECTURE access ACL-SUPERVISION
RT-SIE-01(config)# snmp-server user sup-zabbix GRP-SUPERVISION v3 auth sha &lt;phrase-auth&gt; priv aes 128 &lt;phrase-chiffrement&gt;
RT-SIE-01(config)# snmp-server location Lyon - salle serveur
RT-SIE-01(config)# snmp-server contact informatique@durand-transports.example
RT-SIE-01(config)# snmp-server host 10.10.10.40 version 3 priv sup-zabbix
RT-SIE-01(config)# snmp-server enable traps snmp linkdown linkup coldstart warmstart
RT-SIE-01(config)# end
RT-SIE-01# copy running-config startup-config</code></pre>
<ul>
  <li>la <strong>vue</strong> définit les branches de la MIB visibles (ici tout l'arbre à partir de <code>iso</code>) ;</li>
  <li>le <strong>groupe</strong> fixe le niveau de sécurité exigé (<code>priv</code> = authPriv), la vue en lecture et l'ACL des gestionnaires autorisés ; aucune vue en écriture n'est accordée ;</li>
  <li>l'<strong>utilisateur</strong> porte les phrases secrètes. Il n'apparaît pas dans <code>show running-config</code> : vérifiez-le avec <code>show snmp user</code> ;</li>
  <li><code>snmp-server host</code> désigne le destinataire des traps.</li>
</ul>
<p>Pour un équipement limité à SNMPv2c, la configuration minimale en lecture seule, restreinte par une ACL standard numérotée, s'écrit :</p>
<pre><code class="lang-cisco">SW-SIE-02(config)# access-list 10 permit host 10.10.10.40
SW-SIE-02(config)# snmp-server community &lt;communaute-longue-et-unique&gt; RO 10
SW-SIE-02(config)# snmp-server host 10.10.10.40 version 2c &lt;communaute-longue-et-unique&gt;</code></pre>
<div class="callout info"><strong>À savoir</strong><p>Les algorithmes disponibles dépendent de la version d'IOS ou d'IOS XE : les versions récentes acceptent des variantes SHA-2 et AES 192 ou 256, les plus anciennes seulement SHA-1 et AES 128. Consultez <code>snmp-server user ?</code> sur votre équipement. Cisco Packet Tracer gère la configuration SNMP par communauté (v2c) ; sa prise en charge de SNMPv3 est limitée : pour pratiquer v3, préférez GNS3 avec une image IOS réelle ou un serveur Linux.</p></div>

<h3>Sur un serveur Debian 13 avec net-snmp</h3>
<p>Le paquet <code>snmpd</code> fournit l'agent, le paquet <code>snmp</code> les outils clients (<code>snmpget</code>, <code>snmpwalk</code>). Sur SRV-LNX01 :</p>
<pre><code class="lang-bash">sudo apt update
sudo apt install snmpd
sudo cp /etc/snmp/snmpd.conf /etc/snmp/snmpd.conf.origine</code></pre>
<p>Par défaut, l'agent n'écoute que sur l'adresse locale (<code>127.0.0.1</code>) et ne présente qu'une vue réduite (<code>systemonly</code>). On le fait écouter sur l'adresse du serveur, on supprime l'accès par communauté et on autorise un utilisateur v3 en authPriv. Extrait de <code>/etc/snmp/snmpd.conf</code> :</p>
<pre><code class="lang-text">agentaddress  udp:10.10.10.30:161
sysLocation   Lyon - salle serveur
sysContact    informatique@durand-transports.example
# Lignes rocommunity par défaut commentées : aucun accès v1/v2c
#rocommunity  public default -V systemonly
#rocommunity6 public default -V systemonly
# Utilisateur v3 en lecture seule, authentification et chiffrement exigés
rouser sup-zabbix authpriv</code></pre>
<p>L'utilisateur v3 se crée service arrêté, en ajoutant une ligne <code>createUser</code> dans le fichier de persistance de l'agent (sur Debian, <code>/var/lib/snmp/snmpd.conf</code>). Au démarrage, snmpd la remplace par une clé dérivée et efface la phrase en clair :</p>
<pre><code class="lang-bash">sudo systemctl stop snmpd
echo 'createUser sup-zabbix SHA "&lt;phrase-auth&gt;" AES "&lt;phrase-chiffrement&gt;"' | sudo tee -a /var/lib/snmp/snmpd.conf
sudo systemctl start snmpd
sudo ss -ulnp | grep 161</code></pre>
<p>L'utilitaire <code>net-snmp-create-v3-user</code> automatise cette opération ; selon la version de Debian, il est fourni par un paquet de développement (<code>libsnmp-dev</code>). N'oubliez pas d'ouvrir le port UDP 161 uniquement pour 10.10.10.40 dans le pare-feu local du serveur (voir m13-c03).</p>

<h3>Interroger l'agent : snmpget et snmpwalk</h3>
<p>Depuis SRV-SUP01, après installation du paquet <code>snmp</code> :</p>
<pre><code class="lang-bash"># Lire une valeur précise (temps écoulé depuis le démarrage de l'agent)
snmpget -v3 -l authPriv -u sup-zabbix -a SHA -A '&lt;phrase-auth&gt;' -x AES -X '&lt;phrase-chiffrement&gt;' 10.10.10.30 1.3.6.1.2.1.1.3.0

# Parcourir toute la branche system
snmpwalk -v3 -l authPriv -u sup-zabbix -a SHA -A '&lt;phrase-auth&gt;' -x AES -X '&lt;phrase-chiffrement&gt;' 10.10.10.30 1.3.6.1.2.1.1

# Équivalent en v2c (à éviter) : la communauté circule en clair
snmpwalk -v2c -c &lt;communaute&gt; 10.10.10.254 1.3.6.1.2.1.2.2.1.8</code></pre>
<p>Exemple de sortie de la deuxième commande (valeurs illustratives) :</p>
<pre class="terminal">SNMPv2-MIB::sysDescr.0 = STRING: Linux SRV-LNX01 6.12.48+deb13-amd64 #1 SMP PREEMPT_DYNAMIC Debian 6.12.48-1 (2025-09-20) x86_64
SNMPv2-MIB::sysObjectID.0 = OID: NET-SNMP-MIB::netSnmpAgentOIDs.10
DISMAN-EVENT-MIB::sysUpTimeInstance = Timeticks: (31470128) 3 days, 15:25:01.28
SNMPv2-MIB::sysContact.0 = STRING: informatique@durand-transports.example
SNMPv2-MIB::sysName.0 = STRING: SRV-LNX01
SNMPv2-MIB::sysLocation.0 = STRING: Lyon - salle serveur
SNMPv2-MIB::sysServices.0 = INTEGER: 72</pre>
<p>Notez que <code>sysUpTime</code> est exprimé en centièmes de seconde (<em>timeticks</em>) : 31 470 128 centièmes font 3 jours, 15 heures, 25 minutes et 1,28 seconde. Si les noms ne s'affichent pas et que vous ne voyez que des OID numériques, c'est que les fichiers MIB ne sont pas installés sur le gestionnaire : sur Debian, certains sont distribués dans un paquet séparé de la section <em>non-free</em> (<code>snmp-mibs-downloader</code>).</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Avant de configurer un équipement dans l'outil de supervision, testez toujours l'accès avec <code>snmpget</code> depuis le serveur de supervision lui-même. Un « Timeout: No Response » indique un problème de réseau, de pare-feu, d'ACL ou d'adresse d'écoute (ou, en v1 et v2c, une communauté erronée : l'agent ignore alors la requête sans répondre) ; une erreur « Authentication failure » ou « Unknown user name » indique un problème d'identifiants. Vous gagnez ainsi un temps considérable par rapport à un diagnostic depuis l'interface graphique de l'outil.</p></div>

<div class="callout cas"><strong>Cas réel</strong><p>Lors d'un audit de sécurité dans une entreprise de BTP, l'auditeur lance un simple balayage SNMP sur le réseau interne avec la communauté <code>public</code>. Trente-deux équipements répondent : imprimantes, onduleurs, et surtout deux commutateurs de cœur configurés avec la communauté <code>private</code> en lecture-écriture. En quelques minutes, l'auditeur obtient la configuration complète de l'un d'eux, avec les condensats de mots de passe. Le plan de remédiation prévoit le passage en SNMPv3 authPriv sur les équipements réseau, des communautés uniques en lecture seule limitées par ACL sur les imprimantes et onduleurs anciens, et le filtrage des ports UDP 161 et 162 hors du VLAN d'administration.</p></div>

<h2>4. Syslog : le transport des journaux</h2>
<h3>Le format d'un message</h3>
<p>Syslog est à la fois un format de message et un protocole de transport des journaux. Longtemps décrit de manière informelle (RFC 3164, format dit « BSD »), il est normalisé depuis 2009 par la <strong>RFC 5424</strong>. Chaque message porte :</p>
<ul>
  <li>une <strong>facilité</strong> (<em>facility</em>) : la catégorie de l'émetteur ;</li>
  <li>une <strong>gravité</strong> (<em>severity</em>) : de 0 (urgence) à 7 (débogage) ;</li>
  <li>un <strong>horodatage</strong>, le <strong>nom de la machine</strong>, le <strong>nom de l'application</strong>, puis le message lui-même.</li>
</ul>
<p>Facilité et gravité sont combinées en une <strong>priorité</strong> (PRI) placée en tête du message : <strong>PRI = facilité × 8 + gravité</strong>.</p>
<table>
  <thead><tr><th>Code</th><th>Gravité</th><th>Mot-clé Cisco</th><th>Exemple</th></tr></thead>
  <tbody>
    <tr><td>0</td><td>Emergency (urgence)</td><td>emergencies</td><td>Système inutilisable</td></tr>
    <tr><td>1</td><td>Alert (alerte)</td><td>alerts</td><td>Action immédiate requise (température critique)</td></tr>
    <tr><td>2</td><td>Critical (critique)</td><td>critical</td><td>Panne matérielle</td></tr>
    <tr><td>3</td><td>Error (erreur)</td><td>errors</td><td>Interface tombée</td></tr>
    <tr><td>4</td><td>Warning (avertissement)</td><td>warnings</td><td>Échec de connexion</td></tr>
    <tr><td>5</td><td>Notice (notification)</td><td>notifications</td><td>Changement d'état normal mais notable (configuration modifiée)</td></tr>
    <tr><td>6</td><td>Informational (information)</td><td>informational</td><td>Événement courant</td></tr>
    <tr><td>7</td><td>Debug (débogage)</td><td>debugging</td><td>Traces détaillées de diagnostic</td></tr>
  </tbody>
</table>
<p>Moyen mnémotechnique anglais : <em>« Every Awesome Cisco Engineer Will Need Ice cream Daily »</em>. Attention, <strong>plus le chiffre est petit, plus c'est grave</strong>. Les principales facilités sont : 0 <code>kern</code> (noyau), 1 <code>user</code>, 2 <code>mail</code>, 3 <code>daemon</code> (services), 4 <code>auth</code>, 9 <code>cron</code>, 10 <code>authpriv</code> (authentification, messages sensibles), et 16 à 23 <code>local0</code> à <code>local7</code>, réservées aux usages locaux. Les équipements Cisco émettent par défaut en <code>local7</code> (23).</p>
<p>Exemple : une interface Cisco qui tombe produit un message de gravité 3 en facilité <code>local7</code>, soit PRI = 23 × 8 + 3 = <strong>187</strong>. Un message au format RFC 5424 ressemble à ceci :</p>
<pre class="terminal">&lt;187&gt;1 2026-11-14T09:12:03.512+01:00 RT-SIE-01 - - - - %LINK-3-UPDOWN: Interface GigabitEthernet0/1, changed state to down</pre>
<p>On lit, dans l'ordre : la priorité entre chevrons, la version du format (1), l'horodatage complet avec fuseau horaire, le nom de l'émetteur, puis des champs facultatifs (application, processus, identifiant de message, données structurées) remplacés par un tiret quand ils sont absents, et enfin le texte. Dans le message Cisco lui-même, <code>%LINK-3-UPDOWN</code> se lit « fonctionnalité LINK, gravité 3, mnémonique UPDOWN ».</p>
<h3>Le transport</h3>
<table>
  <thead><tr><th>Transport</th><th>Port usuel</th><th>Avantages</th><th>Limites</th></tr></thead>
  <tbody>
    <tr><td>UDP (RFC 5426)</td><td>514/udp</td><td>Universel, léger, supporté par tous les équipements</td><td>Aucune garantie de livraison ; messages en clair ; usurpation facile de l'émetteur</td></tr>
    <tr><td>TCP (RFC 6587)</td><td>514/tcp en pratique (non normalisé)</td><td>Livraison fiable tant que la connexion existe</td><td>Messages en clair</td></tr>
    <tr><td>TLS (RFC 5425)</td><td>6514/tcp</td><td>Fiabilité, chiffrement, authentification par certificats</td><td>Configuration plus lourde (PKI, voir m13-c04) ; pas toujours disponible sur les équipements</td></tr>
  </tbody>
</table>
<h3>Horodatage et NTP : la condition de tout</h3>
<p>Des journaux venant de vingt machines ne sont exploitables que si leurs horloges sont synchronisées. Un écart de trois minutes entre le pare-feu et le contrôleur de domaine suffit à rendre une enquête incompréhensible : la connexion semble avoir lieu avant la tentative d'intrusion. Toutes les machines doivent donc être synchronisées par NTP sur une même source (chez Transports Durand, les contrôleurs de domaine, eux-mêmes synchronisés sur une source externe fiable ; voir m09-c06). Préférez aussi des horodatages complets : date avec l'année, millisecondes et fuseau horaire, ou heure UTC partout.</p>

<h2>5. Envoyer les journaux d'un équipement Cisco</h2>
<p>Configuration de RT-SIE-01 pour envoyer ses journaux à SRV-SUP01 :</p>
<pre><code class="lang-cisco">RT-SIE-01(config)# clock timezone CET 1 0
RT-SIE-01(config)# clock summer-time CEST recurring last Sun Mar 2:00 last Sun Oct 3:00
RT-SIE-01(config)# ntp server 10.10.10.10
RT-SIE-01(config)# ntp server 10.10.10.11
RT-SIE-01(config)# service timestamps log datetime msec localtime show-timezone year
RT-SIE-01(config)# service sequence-numbers
RT-SIE-01(config)# logging buffered 64000 informational
RT-SIE-01(config)# logging source-interface GigabitEthernet0/0.99
RT-SIE-01(config)# logging host 10.10.10.40
RT-SIE-01(config)# logging trap informational
RT-SIE-01(config)# end</code></pre>
<ul>
  <li><code>service timestamps log datetime msec localtime show-timezone year</code> : horodatage complet de chaque message, avec l'année et le fuseau ;</li>
  <li><code>logging buffered</code> : conserve aussi une copie en mémoire, consultable avec <code>show logging</code> (utile si le serveur est injoignable) ;</li>
  <li><code>logging source-interface</code> : fixe l'adresse source des messages (ici la sous-interface du VLAN 99 ADMIN), pour que le serveur identifie toujours l'équipement par la même adresse ;</li>
  <li><code>logging host</code> : le serveur de collecte (UDP 514 par défaut ; les versions récentes acceptent <code>logging host 10.10.10.40 transport tcp port 514</code>) ;</li>
  <li><code>logging trap informational</code> : n'envoie au serveur que les messages de gravité 0 à 6. C'est la valeur par défaut ; on la fixe explicitement pour la documenter. <code>debugging</code> inonderait le serveur.</li>
</ul>
<p>Vérifiez avec <code>show logging</code>, qui affiche les destinations configurées, le niveau de chaque destination et le nombre de messages envoyés :</p>
<pre class="terminal">RT-SIE-01# show logging | include Trap|Logging to
    Trap logging: level informational, 58 message lines logged
        Logging to 10.10.10.40  (udp port 514, audit disabled,
</pre>

<h2>6. Collecter avec rsyslog sur Debian 13</h2>
<h3>journald et rsyslog</h3>
<p>Sur un Debian récent, c'est <strong>journald</strong> (le service de journalisation de systemd) qui reçoit les journaux locaux, consultables avec <code>journalctl</code> (voir m03-c04). Depuis Debian 12, <strong>rsyslog n'est plus installé par défaut</strong> : le fichier <code>/var/log/syslog</code> n'existe plus sur une installation neuve. Pour recevoir les journaux d'autres machines, on installe rsyslog, le serveur syslog de référence sous Linux, qui sait lire les messages locaux de journald, écouter le réseau, filtrer et écrire dans des fichiers ou relayer vers d'autres destinations.</p>
<figure class="schema">
  <svg viewBox="0 0 680 270" role="img" aria-label="Architecture de collecte des journaux de Transports Durand vers SRV-SUP01 avec rsyslog">
    <rect class="s-box" x="20" y="20" width="190" height="44" rx="8"/>
    <text class="s-text" x="115" y="47" text-anchor="middle">RT-SIE-01, SW-SIE-0x</text>
    <rect class="s-box" x="20" y="80" width="190" height="44" rx="8"/>
    <text class="s-text" x="115" y="107" text-anchor="middle">FW-SIE-01</text>
    <rect class="s-box" x="20" y="140" width="190" height="44" rx="8"/>
    <text class="s-text" x="115" y="167" text-anchor="middle">SRV-LNX01 (rsyslog)</text>
    <rect class="s-warm" x="20" y="200" width="190" height="44" rx="8"/>
    <text class="s-text" x="115" y="227" text-anchor="middle">Serveurs Windows</text>
    <path class="s-line" d="M210 42 L380 120 M210 102 L380 128 M210 162 L380 136"/>
    <path class="s-line-accent" d="M210 222 L380 150"/>
    <text class="s-small" x="290" y="66" text-anchor="middle">syslog UDP 514</text>
    <text class="s-small" x="290" y="190" text-anchor="middle">TCP 514 ou agent</text>
    <rect class="s-accent" x="380" y="90" width="280" height="90" rx="10"/>
    <text class="s-title" x="520" y="117" text-anchor="middle">SRV-SUP01 · rsyslog</text>
    <text class="s-small" x="520" y="140" text-anchor="middle">imudp / imtcp : réception</text>
    <text class="s-small" x="520" y="160" text-anchor="middle">un répertoire par machine</text>
    <rect class="s-ok" x="430" y="205" width="180" height="40" rx="8"/>
    <text class="s-text" x="520" y="230" text-anchor="middle">/var/log/distant/</text>
    <path class="s-line-accent" d="M520 180 V205"/>
  </svg>
  <figcaption>Les équipements réseau envoient en syslog UDP, les serveurs Linux relaient en TCP avec rsyslog, les serveurs Windows passent par un agent ou par WEF : tout converge vers SRV-SUP01.</figcaption>
</figure>
<h3>Configurer la réception sur SRV-SUP01</h3>
<pre><code class="lang-bash">sudo apt install rsyslog
sudo mkdir -p /var/log/distant</code></pre>
<p>Créez le fichier <code>/etc/rsyslog.d/10-reception.conf</code> :</p>
<pre><code class="lang-text"># Réception réseau en UDP et TCP sur le port 514
module(load="imudp")
input(type="imudp" port="514")
module(load="imtcp")
input(type="imtcp" port="514")

# Un fichier par machine et par jour
template(name="ParMachine" type="string"
         string="/var/log/distant/%HOSTNAME%/%$YEAR%-%$MONTH%-%$DAY%.log")

# Messages reçus du réseau : écrits par machine, puis non traités davantage
if $fromhost-ip != "127.0.0.1" then {
    action(type="omfile" dynaFile="ParMachine")
    stop
}</code></pre>
<pre><code class="lang-bash">sudo rsyslogd -N1                  # vérifie la syntaxe sans redémarrer
sudo systemctl restart rsyslog
sudo ss -tulnp | grep 514          # rsyslog doit écouter en UDP et en TCP</code></pre>
<p>Le mot-clé <code>stop</code> empêche que les messages distants soient aussi écrits dans les fichiers locaux du serveur. Limitez ensuite l'accès au port 514 aux réseaux de l'entreprise (<code>10.10.0.0/16</code> et <code>10.20.0.0/16</code>) dans le pare-feu de SRV-SUP01 : syslog en UDP n'authentifie pas l'émetteur, et n'importe quelle machine pourrait sinon remplir le disque ou injecter de faux messages.</p>
<h3>Envoyer les journaux d'un serveur Linux</h3>
<p>Sur SRV-LNX01, rsyslog relaie tous les messages locaux (y compris ceux reçus de journald) vers SRV-SUP01. Fichier <code>/etc/rsyslog.d/90-vers-sup01.conf</code> :</p>
<pre><code class="lang-text"># Envoi en TCP avec file d'attente sur disque si SRV-SUP01 est injoignable
*.* action(type="omfwd" target="10.10.10.40" port="514" protocol="tcp"
           queue.type="LinkedList" queue.filename="vers_sup01"
           queue.saveOnShutdown="on" action.resumeRetryCount="-1")</code></pre>
<p>L'ancienne syntaxe, encore très répandue dans la documentation, s'écrit <code>*.* @@10.10.10.40:514</code> (deux arobases pour TCP, une seule pour UDP). La file d'attente évite de perdre les messages pendant une coupure du serveur de collecte. Testez ensuite l'envoi depuis n'importe quelle machine Linux avec la commande <code>logger</code> :</p>
<pre><code class="lang-bash">logger --server 10.10.10.40 --port 514 --tcp --rfc5424 "Test de collecte depuis SRV-LNX01"
# Puis, sur SRV-SUP01 :
sudo tail -n 3 /var/log/distant/SRV-LNX01/$(date +%Y-%m-%d).log</code></pre>
<h3>journald : persistance et transfert</h3>
<p>Quelques réglages de journald, dans <code>/etc/systemd/journald.conf</code> ou mieux dans un fichier du répertoire <code>/etc/systemd/journald.conf.d/</code>, comptent pour la supervision :</p>
<ul>
  <li><code>Storage=persistent</code> conserve les journaux sur disque (dans <code>/var/log/journal</code>) au lieu de les perdre au redémarrage ; vérifiez la présence de ce répertoire sur vos serveurs ;</li>
  <li><code>SystemMaxUse=</code> limite la place occupée (par exemple <code>SystemMaxUse=2G</code>) ; <code>journalctl --disk-usage</code> affiche l'occupation actuelle ;</li>
  <li><code>ForwardToSyslog=</code> transmet les messages à un service syslog local ; sur Debian, l'installation de rsyslog suffit à ce qu'il reçoive les messages de journald.</li>
</ul>
<p>Pour un environnement entièrement systemd, il existe aussi <code>systemd-journal-upload</code> et <code>systemd-journal-remote</code> (paquet <code>systemd-journal-remote</code>), qui transfèrent les journaux au format natif de journald. Ils restent moins répandus que rsyslog, car les équipements réseau ne parlent que syslog.</p>

<div class="callout cas"><strong>Cas réel</strong><p>Un dimanche, le routeur d'une agence d'un réseau de concessions automobiles redémarre trois fois. Le lundi, rien n'est visible : la commande <code>show logging</code> ne montre que les messages depuis le dernier démarrage, car le tampon en mémoire est vidé à chaque redémarrage. Heureusement, le routeur envoyait ses journaux à un serveur rsyslog central. On y lit, quelques secondes avant chaque redémarrage, des messages d'alerte sur l'alimentation électrique. L'onduleur de l'agence, dont la batterie était hors d'usage, laissait passer les micro-coupures du réseau électrique. Sans centralisation, le diagnostic aurait pris des semaines. Depuis, l'onduleur est lui aussi supervisé par SNMP.</p></div>

<h2>7. Les journaux Windows et leur transfert</h2>
<h3>Les journaux d'événements</h3>
<p>Windows n'utilise pas syslog. Il enregistre ses événements dans des <strong>journaux d'événements</strong> (fichiers <code>.evtx</code> du répertoire <code>C:&#92;Windows&#92;System32&#92;winevt&#92;Logs</code>), consultables avec l'Observateur d'événements (voir m02-c03) ou PowerShell :</p>
<ul>
  <li><strong>Système</strong> : pilotes, services, démarrages et arrêts ;</li>
  <li><strong>Application</strong> : événements des applications ;</li>
  <li><strong>Sécurité</strong> : ouvertures de session, gestion des comptes, accès aux objets, selon la stratégie d'audit configurée ;</li>
  <li><strong>Journaux des applications et des services</strong> : un journal par composant (DNS Server, DFS Replication, PowerShell, Windows Defender) ;</li>
  <li><strong>Événements transférés</strong> (<em>ForwardedEvents</em>) : le journal qui reçoit les événements d'autres machines sur un collecteur.</li>
</ul>
<p>Chaque événement porte un identifiant numérique (<em>Event ID</em>), une source (<em>provider</em>) et un niveau (1 critique, 2 erreur, 3 avertissement, 4 information). Par exemple, pour lister les erreurs et événements critiques du journal Système des dernières 24 heures :</p>
<pre><code class="lang-powershell">Get-WinEvent -FilterHashtable @{ LogName = 'System'; Level = 1, 2; StartTime = (Get-Date).AddDays(-1) } |
    Select-Object -First 20 TimeCreated, Id, ProviderName, Message</code></pre>
<p>La taille maximale des journaux est faible par défaut (20 Mo pour le journal Sécurité sur la plupart des versions) : sur un contrôleur de domaine, il est écrasé en quelques heures. Augmentez-la par stratégie de groupe et, surtout, centralisez. La liste des événements de sécurité à surveiller (4624, 4625, 4740 et les autres) est détaillée au chapitre m14-c04.</p>
<h3>Le transfert d'événements Windows (WEF)</h3>
<p>Windows dispose d'un mécanisme natif de centralisation : le <strong>transfert d'événements Windows</strong> (<em>Windows Event Forwarding</em>, WEF). Il repose sur WinRM (port 5985 en HTTP, chiffré par Kerberos dans un domaine, ou 5986 en HTTPS) et sur des <strong>abonnements</strong> (<em>subscriptions</em>) qui décrivent quels événements collecter.</p>
<ul>
  <li>Le <strong>collecteur</strong> est un serveur Windows sur lequel on active le service Collecteur d'événements Windows avec <code>wecutil qc</code>. Dans le laboratoire, SRV-FIC01 peut jouer ce rôle ; en production, on préfère un serveur membre dédié, jamais un contrôleur de domaine.</li>
  <li>En mode <strong>initié par la source</strong> (le plus pratique dans un domaine), une GPO indique aux machines l'adresse du gestionnaire d'abonnements (paramètre « Configurer le gestionnaire d'abonnements cible », dans Modèles d'administration, Composants Windows, Transfert d'événements). Les machines viennent elles-mêmes chercher leurs abonnements.</li>
  <li>Pour transférer le journal Sécurité, le compte Service réseau (<em>NETWORK SERVICE</em>), qui exécute le transfert, doit être autorisé à le lire : on l'ajoute au groupe local « Lecteurs des journaux d'événements » par GPO.</li>
  <li>On crée l'abonnement dans l'Observateur d'événements du collecteur, en ciblant des groupes d'ordinateurs AD et une requête qui ne retient que les identifiants utiles.</li>
</ul>
<p>WEF ne coûte rien et n'installe aucun logiciel sur les sources, mais il centralise vers un serveur Windows. Pour envoyer les journaux Windows vers un collecteur Linux comme SRV-SUP01 ou vers une plateforme d'analyse, on utilise un agent : l'agent de l'outil de supervision (l'agent Zabbix sait lire les journaux d'événements), ou un agent dédié aux journaux comme NXLog ou Winlogbeat, qui convertissent les événements en syslog ou en JSON. Ces plateformes sont présentées en m14-c04.</p>
<div class="callout warn"><strong>Piège fréquent</strong><p>Un journal centralisé n'est utile que si l'événement est produit. Par défaut, Windows n'audite pas tout : la création de comptes ou les modifications de groupes ne sont journalisées que si la stratégie d'audit avancée le prévoit (configurée par GPO, voir m10-c05 et m13-c02). Vérifiez la stratégie effective avec <code>auditpol /get /category:*</code> avant de vous étonner de ne rien recevoir.</p></div>

<h2>Conclusion</h2>
<p>SNMP et syslog sont les deux langues communes de l'infrastructure. SNMP permet au gestionnaire de lire des valeurs normalisées par leur OID (GET, GETNEXT, GETBULK) et de recevoir des notifications (TRAP, INFORM) sur les ports UDP 161 et 162 ; seule la version 3 en mode authPriv est sûre, et toute communauté v2c doit être unique, en lecture seule et filtrée. Syslog transporte des messages caractérisés par une facilité et une gravité de 0 à 7, en UDP 514, en TCP ou en TLS sur 6514, et n'a de valeur que si toutes les horloges sont synchronisées par NTP. Sous Debian, rsyslog collecte ce que journald et les équipements produisent ; sous Windows, WEF ou un agent prennent le relais. Le chapitre suivant (m14-c03) montre comment les outils de supervision exploitent toutes ces données.</p>
`,
  resume: [
    "SNMP : un gestionnaire interroge des agents ; les informations sont décrites dans des MIB et identifiées par des OID (mib-2 = 1.3.6.1.2.1, enterprises = 1.3.6.1.4.1).",
    "Opérations : GET, GETNEXT (snmpwalk), GETBULK (v2c et v3), SET, TRAP sans accusé, INFORM avec accusé ; l'agent écoute sur UDP 161, le gestionnaire reçoit les notifications sur UDP 162.",
    "v1 et v2c utilisent une communauté transmise en clair ; jamais public ni private, lecture seule, filtrage par ACL et VLAN d'administration.",
    "SNMPv3 introduit des utilisateurs et trois niveaux ; authPriv (authentification SHA et chiffrement AES) est le niveau à exiger.",
    "Pour mesurer le débit des liens rapides, utiliser les compteurs 64 bits ifHCInOctets et ifHCOutOctets.",
    "Syslog (RFC 5424) : PRI = facilité × 8 + gravité ; gravités de 0 (urgence) à 7 (débogage), plus le chiffre est petit, plus c'est grave ; Cisco émet en local7.",
    "Transport syslog : UDP 514 (sans garantie), TCP (fiable), TLS 6514 (chiffré) ; NTP sur toutes les machines est indispensable.",
    "Cisco : service timestamps, logging buffered, logging source-interface, logging host, logging trap informational ; vérification avec show logging.",
    "Depuis Debian 12, rsyslog n'est plus installé par défaut ; installé sur SRV-SUP01, il reçoit en UDP et TCP 514 et range les messages par machine ; rsyslogd -N1 vérifie la configuration.",
    "journald : Storage=persistent et SystemMaxUse ; logger permet de tester l'envoi.",
    "Windows : journaux .evtx (Système, Application, Sécurité), Get-WinEvent ; WEF centralise vers un collecteur Windows par abonnements ; un agent (NXLog, Winlogbeat, agent Zabbix) envoie vers Linux."
  ],
  glossaire: [
    { terme: "SNMP", definition: "Simple Network Management Protocol : protocole de lecture de mesures et de réception de notifications sur les équipements, sur UDP 161 et 162." },
    { terme: "Gestionnaire (NMS)", definition: "Serveur de supervision qui interroge les agents SNMP et reçoit leurs notifications." },
    { terme: "Agent SNMP", definition: "Service de l'équipement supervisé qui répond aux requêtes SNMP et émet les notifications." },
    { terme: "MIB", definition: "Management Information Base : description structurée des objets qu'un agent SNMP peut fournir." },
    { terme: "OID", definition: "Object Identifier : identifiant numérique hiérarchique unique d'un objet de la MIB, par exemple 1.3.6.1.2.1.1.3.0 pour sysUpTime." },
    { terme: "Communauté", definition: "Chaîne partagée qui sert d'authentification en SNMPv1 et v2c ; elle circule en clair." },
    { terme: "USM", definition: "User-based Security Model : modèle de sécurité de SNMPv3 fondé sur des utilisateurs, avec authentification et chiffrement." },
    { terme: "authPriv", definition: "Niveau de sécurité SNMPv3 qui impose l'authentification et le chiffrement des messages." },
    { terme: "Trap", definition: "Notification SNMP envoyée spontanément par l'agent, sans accusé de réception." },
    { terme: "Inform", definition: "Notification SNMP avec accusé de réception, renvoyée jusqu'à acquittement." },
    { terme: "Syslog", definition: "Format et protocole de transport des journaux d'événements, normalisés par la RFC 5424." },
    { terme: "Facilité", definition: "Catégorie de l'émetteur d'un message syslog (kern, auth, daemon, local0 à local7)." },
    { terme: "Gravité", definition: "Niveau d'importance d'un message syslog, de 0 (emergency) à 7 (debug)." },
    { terme: "rsyslog", definition: "Serveur syslog de référence sous Linux, capable de recevoir, filtrer, stocker et relayer les journaux." },
    { terme: "journald", definition: "Service de journalisation de systemd, consulté avec journalctl." },
    { terme: "WEF", definition: "Windows Event Forwarding : transfert natif des événements Windows vers un collecteur, par abonnements et WinRM." }
  ],
  videos: [
    { type: "recherche", titre: "SNMP explication MIB OID v2c v3", detail: "Comprendre l'architecture SNMP, l'arbre des OID et la différence de sécurité entre les versions." },
    { type: "recherche", titre: "configurer SNMPv3 Cisco tutoriel", detail: "Démonstrations de la configuration snmp-server group et user sur un routeur ou un commutateur." },
    { type: "recherche", titre: "serveur rsyslog centralisation logs Debian", detail: "Mettre en place un serveur de collecte rsyslog et y envoyer les journaux d'autres machines." },
    { type: "chaine", titre: "IT-Connect", detail: "Articles et vidéos en français sur rsyslog, SNMP et le transfert d'événements Windows (WEF)." },
    { type: "recherche", titre: "Windows Event Forwarding collecteur abonnement GPO", detail: "Configurer un collecteur d'événements Windows et des abonnements initiés par la source." }
  ]
});

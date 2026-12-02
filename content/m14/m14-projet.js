COURSE.registerProjet({
  module: "m14",
  titre: "Superviser l'infrastructure du laboratoire",
  duree: "8 h",
  contexte: `
<p>Transports Durand (50 salariés, siège à Lyon, agence à Grenoble) n'a aujourd'hui aucune supervision : les pannes sont découvertes par les utilisateurs, et la dernière sauvegarde réussie de SRV-LNX01 datait de dix-neuf jours quand quelqu'un a demandé une restauration. Le serveur SRV-SUP01 (10.10.10.40, Debian 13) a été installé pour héberger Zabbix. Le responsable informatique vous confie la mission suivante :</p>
<blockquote><p>« Je veux une maquette complète et documentée de la supervision avant de la déployer en production : Zabbix 7.0 sur SRV-SUP01, les serveurs SRV-DC01, SRV-FIC01 et SRV-LNX01 suivis par agent chiffré, un commutateur suivi en SNMPv3, des seuils que vous saurez justifier devant moi, une alerte qui me réveille seulement quand il le faut, les journaux des serveurs Linux et du commutateur centralisés sur SRV-SUP01, et un tableau de bord que l'équipe affichera au mur. Je veux aussi la preuve que chaque alerte fonctionne. »</p></blockquote>

<h3>La maquette</h3>
<pre class="schema">
 Réseau interne VirtualBox « LAB » (chaque VM Debian garde en plus une carte NAT pour installer ses paquets)

   SRV-SUP01  10.10.10.40  Debian 13            Zabbix 7.0 (serveur, MariaDB, interface web), rsyslog
   SRV-DC01   10.10.10.10  Windows Server 2025  AD DS et DNS ad.durand-transports.example, agent 2
   SRV-FIC01  10.10.10.20  Windows Server 2025  serveur de fichiers membre du domaine, agent 2
   SRV-LNX01  10.10.10.30  Debian 13            application web (nginx), agent 2, rsyslog, simule aussi SRV-SAV01
   SW-SIE-01  10.10.10.61  Debian 13 minimale   joue le commutateur : agent net-snmp (SNMPv3) et syslog UDP
</pre>
<p>Simplifications de laboratoire, à rappeler dans votre dossier :</p>
<ul>
  <li>toutes les VM sont sur un même réseau à plat ; en production, SW-SIE-01 est administré par 10.10.99.1 dans le VLAN 99, et SRV-SUP01 le joint à travers RT-SIE-01 ;</li>
  <li>le commutateur est <strong>joué par une petite VM Debian</strong> (512 Mo de mémoire suffisent) avec l'agent net-snmp, car Cisco Packet Tracer gère mal SNMPv3 (voir m14-c02). Si vous disposez de GNS3 et d'une image IOSvL2, utilisez un vrai commutateur avec la configuration Cisco du corrigé ; la notation est la même ;</li>
  <li>SRV-SAV01 n'est pas construit : SRV-LNX01 envoie à sa place le code de sauvegarde vers l'hôte SRV-SAV01 déclaré dans Zabbix ;</li>
  <li>la mémoire nécessaire est d'environ 4 Go pour SRV-SUP01, 4 Go pour SRV-DC01, 2 à 4 Go pour SRV-FIC01, 1 Go pour SRV-LNX01 et 512 Mo pour SW-SIE-01. Si votre poste manque de mémoire, traitez les serveurs Windows l'un après l'autre (SRV-DC01 d'abord, puis SRV-FIC01 en arrêtant SRV-DC01 une fois la jonction au domaine faite) : les déclencheurs de l'hôte arrêté s'ouvriront, ce qui fait partie des tests ;</li>
  <li>le transport TLS de syslog (m14-c04) est recommandé en production ; dans le projet, il est facultatif et non noté.</li>
</ul>`,
  cahierDesCharges: [
    "Installer Zabbix 7.0 LTS sur SRV-SUP01 depuis le dépôt officiel (MariaDB, interface Apache), changer le mot de passe du compte Admin, créer un compte nominatif adm.dupont et limiter l'accès à l'interface ; pare-feu de SRV-SUP01 : 10051 depuis les serveurs, 162/udp et 514 depuis les équipements et serveurs, interface web depuis le seul poste d'administration.",
    "Déployer l'agent 2 sur SRV-DC01, SRV-FIC01 et SRV-LNX01, chacun avec sa propre clé PSK (identités PSK-SRV-DC01, PSK-SRV-FIC01, PSK-SRV-LNX01), le port 10050 ouvert au seul 10.10.10.40, et prouver chaque agent par zabbix_get avant sa déclaration.",
    "Déclarer les hôtes dans les groupes Serveurs Windows, Serveurs Linux et Réseau siège, avec les modèles adaptés (Windows by Zabbix agent, Linux by Zabbix agent, Nginx by Zabbix agent pour SRV-LNX01, Zabbix server health pour SRV-SUP01).",
    "Superviser SW-SIE-01 en SNMPv3 authPriv (utilisateur sup-zabbix, SHA et AES, lecture seule, accès réservé à 10.10.10.40), après validation par snmpget ; aucun accès v1 ni v2c ne doit rester ouvert.",
    "Définir et justifier par écrit les seuils (avertissement et critique) de l'espace disque, du processeur, de la mémoire, de la disponibilité des agents et des services, en appliquant persistance, hystérésis et contrôle de fraîcheur ; adapter les seuils par macros d'hôte sans modifier les modèles.",
    "Créer un contrôle de disponibilité par ping de chaque hôte et rendre l'indisponibilité des serveurs dépendante de celle de SW-SIE-01, pour qu'une panne du commutateur ne produise qu'un seul problème.",
    "Remonter le code de la sauvegarde nocturne par zabbix_sender vers l'élément trappeur sauvegarde.rsnapshot de l'hôte SRV-SAV01, avec un déclencheur d'échec et un déclencheur de fraîcheur de 26 heures.",
    "Surveiller sur SRV-DC01 les événements de sécurité critiques (4728, 4732, 4756, 1102) et les rafales d'échecs d'ouverture de session et de verrouillages (4625, 4740) par des éléments eventlog actifs.",
    "Concevoir la politique d'alerte : gravités, un canal de notification de laboratoire, une action avec escalade non acquittée vers adm.dupont, une fiche d'alerte pour au moins deux déclencheurs, une période de maintenance mensuelle pour SRV-FIC01.",
    "Centraliser les journaux par rsyslog sur SRV-SUP01 : un fichier par machine et par jour sous /var/log/distant, SRV-LNX01 en TCP avec file d'attente, SW-SIE-01 en UDP, fichier commun des messages d'authentification, conservation d'un an avec compression à 7 jours ; toutes les machines synchronisées en heure.",
    "Construire un tableau de bord d'exploitation de six à dix widgets, problèmes non acquittés en premier.",
    "Prouver le fonctionnement de chaque alerte par un test provoqué et consigner le résultat dans une matrice de recette."
  ],
  livrables: [
    "Le dossier d'architecture : schéma de la maquette, simplifications, matrice des flux (source, destination, protocole, port, rôle)",
    "Les fichiers de configuration commentés : zabbix_agent2.conf de SRV-LNX01, extraits de snmpd.conf de SW-SIE-01, fichiers rsyslog de SRV-SUP01, SRV-LNX01 et SW-SIE-01, script et timer de purge",
    "Les relevés de validation : sorties de zabbix_get pour les trois agents, de snmpget vers SW-SIE-01, de rsyslogd -N1 et de ss sur SRV-SUP01",
    "Le tableau des seuils et déclencheurs, avec expression, gravité et justification de chaque valeur",
    "La politique d'alerte : table des gravités, action d'escalade, deux fiches d'alerte, période de maintenance",
    "Une capture du tableau de bord et la matrice de recette des alertes (test, résultat attendu, résultat obtenu, heure)"
  ],
  etapes: [
    { titre: "Préparer les machines et l'heure", html: `
<p>Créez les cinq VM sur le réseau interne LAB avec les noms et adresses de la maquette. Installez SRV-DC01 comme contrôleur du domaine <code>ad.durand-transports.example</code> (voir m10-c01) et joignez SRV-FIC01 au domaine. Synchronisez l'heure : SRV-DC01 sert de source NTP (voir m09-c06) ; sur les VM Debian, réglez <code>systemd-timesyncd</code> pour qu'il utilise 10.10.10.10, et vérifiez avec <code>timedatectl</code>. Rédigez la matrice des flux avant d'ouvrir le moindre port.</p>` },
    { titre: "Installer et sécuriser Zabbix sur SRV-SUP01", html: `
<p>Installez Zabbix 7.0 comme en m14-c03 (paquets, base MariaDB, import du schéma, <code>DBPassword</code>, services), ajoutez <code>zabbix-get</code>, <code>snmp</code> et <code>fping</code>, terminez l'assistant web (fuseau Europe/Paris), changez le mot de passe d'Admin et créez adm.dupont. Posez les règles de pare-feu de la matrice des flux (voir m13-c03).</p>` },
    { titre: "Déployer les trois agents chiffrés", html: `
<p>Générez une clé par hôte sur SRV-SUP01 (<code>openssl rand -hex 32</code>) dans <code>/etc/zabbix/psk/</code>. Installez l'agent 2 sur SRV-LNX01 (paquet) puis sur SRV-DC01 et SRV-FIC01 (MSI), avec <code>Server</code>, <code>ServerActive</code>, <code>Hostname</code> et la PSK, et la règle de pare-feu Windows du port 10050. Validez chaque agent par <code>zabbix_get</code> (clés <code>agent.version</code> et, sous Windows, <code>service.info[LanmanServer,state]</code>) avant de déclarer l'hôte, ses groupes, ses modèles et son chiffrement.</p>` },
    { titre: "Superviser le commutateur en SNMPv3", html: `
<p>Sur SW-SIE-01, installez <code>snmpd</code> et configurez-le comme en m14-c02 (écoute sur 10.10.10.61, aucune communauté, utilisateur <code>sup-zabbix</code> en authPriv créé service arrêté). Depuis SRV-SUP01, validez par <code>snmpget</code> (sysUpTime) et <code>snmpwalk</code> (ifDescr), puis vérifiez qu'une requête v2c <code>public</code> échoue. Déclarez l'hôte avec une interface SNMPv3 et le modèle SNMP adapté (Linux by SNMP pour la VM, Cisco IOS by SNMP pour un vrai commutateur).</p>` },
    { titre: "Écrire les seuils, les dépendances et le suivi de sauvegarde", html: `
<p>Établissez le tableau des seuils et redéfinissez les macros nécessaires sur les hôtes. Créez sur chaque hôte un élément de vérification simple <code>icmpping</code> et le déclencheur d'indisponibilité correspondant, puis les dépendances vers SW-SIE-01. Créez l'hôte SRV-SAV01, son élément trappeur et ses deux déclencheurs, et la tâche d'envoi sur SRV-LNX01. Ajoutez les éléments <code>eventlog</code> de SRV-DC01 et leurs déclencheurs.</p>` },
    { titre: "Mettre en place les alertes", html: `
<p>Créez le canal de notification de laboratoire (type de média Script écrivant dans un fichier, comme au TP de m14-c04), les médias des utilisateurs, l'action « Gravité Haut et plus » avec escalade non acquittée et messages de rétablissement, la période de maintenance de SRV-FIC01 et deux fiches d'alerte (sauvegarde et ajout à un groupe d'administration).</p>` },
    { titre: "Centraliser les journaux", html: `
<p>Sur SRV-SUP01 : réception rsyslog UDP et TCP 514, fichier par machine et par jour, fichier de tri <code>08-tri.conf</code>, script de purge et son timer systemd. Sur SRV-LNX01 : rsyslog en TCP avec file d'attente et journald persistant. Sur SW-SIE-01 : envoi en UDP, comme un équipement réseau. Testez avec <code>logger</code> et un échec SSH volontaire.</p>` },
    { titre: "Construire le tableau de bord et dérouler la recette", html: `
<p>Construisez le tableau de bord « Exploitation - siège ». Puis provoquez chaque situation de la matrice de recette (agent arrêté, disque rempli, service web arrêté, commutateur arrêté, sauvegarde en échec puis absente, ajout d'un compte à Admins du domaine, rafale d'échecs d'ouverture de session) et relevez pour chacune le problème, sa gravité, la notification et sa fermeture. Rédigez le dossier.</p>` }
  ],
  corrige: `
<h3>1. Matrice des flux</h3>
<table>
  <thead><tr><th>Source</th><th>Destination</th><th>Protocole et port</th><th>Rôle</th></tr></thead>
  <tbody>
    <tr><td>SRV-SUP01</td><td>SRV-DC01, SRV-FIC01, SRV-LNX01</td><td>TCP 10050</td><td>Vérifications passives de l'agent 2</td></tr>
    <tr><td>SRV-DC01, SRV-FIC01, SRV-LNX01</td><td>SRV-SUP01</td><td>TCP 10051</td><td>Vérifications actives (eventlog), zabbix_sender</td></tr>
    <tr><td>SRV-SUP01</td><td>SW-SIE-01</td><td>UDP 161</td><td>Interrogation SNMPv3</td></tr>
    <tr><td>SW-SIE-01</td><td>SRV-SUP01</td><td>UDP 162</td><td>Traps SNMP (production)</td></tr>
    <tr><td>SW-SIE-01</td><td>SRV-SUP01</td><td>UDP 514</td><td>Syslog d'un équipement réseau</td></tr>
    <tr><td>SRV-LNX01</td><td>SRV-SUP01</td><td>TCP 514 (TLS 6514 en production)</td><td>Relais rsyslog</td></tr>
    <tr><td>SRV-SUP01</td><td>tous les hôtes</td><td>ICMP</td><td>Contrôle de disponibilité (icmpping)</td></tr>
    <tr><td>Toutes les machines</td><td>SRV-DC01</td><td>UDP 123</td><td>Synchronisation de l'heure</td></tr>
    <tr><td>Poste d'administration (VLAN 99 en production)</td><td>SRV-SUP01</td><td>TCP 443 ou 80</td><td>Interface web</td></tr>
  </tbody>
</table>
<p>Le port 10051 et les ports 162 et 514 sont ouverts <strong>sur SRV-SUP01</strong> ; le port 10050 sur chaque serveur supervisé, pour la seule adresse 10.10.10.40. En production, le port 514 n'est accepté que depuis 10.10.0.0/16 et 10.20.0.0/16, car syslog en UDP n'authentifie pas l'émetteur.</p>

<h3>2. Zabbix sur SRV-SUP01</h3>
<pre><code class="lang-bash">sudo dpkg -i zabbix-release_latest_7.0+debian13_all.deb
sudo apt update
sudo apt install -y zabbix-server-mysql zabbix-frontend-php zabbix-apache-conf zabbix-sql-scripts zabbix-agent2 zabbix-get mariadb-server snmp fping
# base, compte et import du schéma : voir m14-c03
zcat /usr/share/zabbix-sql-scripts/mysql/server.sql.gz | mariadb --default-character-set=utf8mb4 -uzabbix -p zabbix
sudo mariadb -e "SET GLOBAL log_bin_trust_function_creators = 0;"
sudo systemctl restart zabbix-server zabbix-agent2 apache2
sudo systemctl enable zabbix-server zabbix-agent2 apache2
sudo tail -n 20 /var/log/zabbix/zabbix_server.log</code></pre>
<p>Points notés : mot de passe d'Admin changé dès la première connexion, compte nominatif adm.dupont, interface accessible depuis le seul poste d'administration (en production, HTTPS depuis le VLAN 99). Le paquet <code>fping</code> sert aux vérifications simples <code>icmpping</code>. L'hôte local « Zabbix server » reçoit les modèles Linux by Zabbix agent et Zabbix server health : la supervision se surveille elle-même, et l'on ajoute un contrôle externe (voir la section 9).</p>

<h3>3. Les agents chiffrés</h3>
<p>Une clé par hôte, générée sur SRV-SUP01 et conservée dans <code>/etc/zabbix/psk/</code> (droits 600) :</p>
<pre><code class="lang-bash">sudo mkdir -p /etc/zabbix/psk
for h in srv-dc01 srv-fic01 srv-lnx01; do openssl rand -hex 32 | sudo tee /etc/zabbix/psk/$h.psk &gt; /dev/null; done
sudo chown -R zabbix:zabbix /etc/zabbix/psk
sudo chmod 600 /etc/zabbix/psk/*.psk</code></pre>
<p>SRV-LNX01, <code>/etc/zabbix/zabbix_agent2.conf</code> (la clé de <code>srv-lnx01.psk</code> recopiée dans <code>/etc/zabbix/zabbix_agent2.psk</code>, propriétaire <code>zabbix</code>, droits 600) :</p>
<pre><code class="lang-text">Server=10.10.10.40
ServerActive=10.10.10.40
Hostname=SRV-LNX01
TLSConnect=psk
TLSAccept=psk
TLSPSKIdentity=PSK-SRV-LNX01
TLSPSKFile=/etc/zabbix/zabbix_agent2.psk</code></pre>
<p>SRV-DC01 et SRV-FIC01 : installation du MSI de l'agent 2 (assistant graphique ou propriétés de ligne de commande à vérifier dans la documentation de la version), avec les mêmes paramètres, l'identité <code>PSK-SRV-DC01</code> ou <code>PSK-SRV-FIC01</code> et la clé correspondante ; configuration écrite dans <code>C:&#92;Program Files&#92;Zabbix Agent 2&#92;zabbix_agent2.conf</code>. Pare-feu :</p>
<pre><code class="lang-powershell">New-NetFirewallRule -DisplayName 'Zabbix Agent 2' -Direction Inbound -Protocol TCP -LocalPort 10050 -RemoteAddress 10.10.10.40 -Action Allow
Get-Service -Name 'Zabbix Agent 2'</code></pre>
<p>Validation depuis SRV-SUP01, avant toute déclaration dans l'interface :</p>
<pre><code class="lang-bash">sudo zabbix_get -s 10.10.10.30 -k agent.version --tls-connect psk --tls-psk-identity PSK-SRV-LNX01 --tls-psk-file /etc/zabbix/psk/srv-lnx01.psk
sudo zabbix_get -s 10.10.10.10 -k agent.version --tls-connect psk --tls-psk-identity PSK-SRV-DC01 --tls-psk-file /etc/zabbix/psk/srv-dc01.psk
sudo zabbix_get -s 10.10.10.20 -k 'service.info[LanmanServer,state]' --tls-connect psk --tls-psk-identity PSK-SRV-FIC01 --tls-psk-file /etc/zabbix/psk/srv-fic01.psk</code></pre>
<table>
  <thead><tr><th>Hôte</th><th>Groupe</th><th>Interface</th><th>Modèles</th></tr></thead>
  <tbody>
    <tr><td>SRV-DC01, SRV-FIC01</td><td>Serveurs Windows</td><td>Agent, PSK</td><td>Windows by Zabbix agent</td></tr>
    <tr><td>SRV-LNX01</td><td>Serveurs Linux</td><td>Agent, PSK</td><td>Linux by Zabbix agent, Nginx by Zabbix agent</td></tr>
    <tr><td>SRV-SUP01 (Zabbix server)</td><td>Serveurs Linux</td><td>Agent local</td><td>Linux by Zabbix agent, Zabbix server health</td></tr>
    <tr><td>SW-SIE-01</td><td>Réseau siège</td><td>SNMPv3 authPriv</td><td>Linux by SNMP (VM) ou Cisco IOS by SNMP (vrai commutateur)</td></tr>
    <tr><td>SRV-SAV01</td><td>Serveurs Linux</td><td>Aucune (trappeur)</td><td>Aucun</td></tr>
  </tbody>
</table>
<p>Le <code>Hostname</code> de chaque agent est identique, casse comprise, au nom de l'hôte : sans cela, les éléments actifs (eventlog) ne reçoivent rien.</p>

<h3>4. SW-SIE-01 en SNMPv3</h3>
<p>VM qui joue le commutateur, extrait de <code>/etc/snmp/snmpd.conf</code> (lignes <code>rocommunity</code> commentées) et création de l'utilisateur :</p>
<pre><code class="lang-text">agentaddress  udp:10.10.10.61:161
sysLocation   Lyon - baie du siège
sysContact    informatique@durand-transports.example
rouser sup-zabbix authpriv</code></pre>
<pre><code class="lang-bash">sudo systemctl stop snmpd
echo 'createUser sup-zabbix SHA "&lt;phrase-auth&gt;" AES "&lt;phrase-chiffrement&gt;"' | sudo tee -a /var/lib/snmp/snmpd.conf
sudo systemctl start snmpd
# depuis SRV-SUP01
snmpget -v3 -l authPriv -u sup-zabbix -a SHA -A '&lt;phrase-auth&gt;' -x AES -X '&lt;phrase-chiffrement&gt;' 10.10.10.61 1.3.6.1.2.1.1.3.0
snmpget -v2c -c public 10.10.10.61 1.3.6.1.2.1.1.3.0    # doit échouer (délai dépassé)</code></pre>
<p>Équivalent sur un vrai commutateur Cisco (production, adresse 10.10.99.1, interface <code>Vlan99</code>) :</p>
<pre><code class="lang-cisco">SW-SIE-01(config)# ip access-list standard ACL-SUPERVISION
SW-SIE-01(config-std-nacl)# permit host 10.10.10.40
SW-SIE-01(config-std-nacl)# exit
SW-SIE-01(config)# snmp-server view VUE-LECTURE iso included
SW-SIE-01(config)# snmp-server group GRP-SUPERVISION v3 priv read VUE-LECTURE access ACL-SUPERVISION
SW-SIE-01(config)# snmp-server user sup-zabbix GRP-SUPERVISION v3 auth sha &lt;phrase-auth&gt; priv aes 128 &lt;phrase-chiffrement&gt;
SW-SIE-01(config)# snmp-server host 10.10.10.40 version 3 priv sup-zabbix
SW-SIE-01(config)# snmp-server enable traps snmp linkdown linkup coldstart warmstart
SW-SIE-01(config)# logging source-interface Vlan99
SW-SIE-01(config)# logging host 10.10.10.40
SW-SIE-01(config)# logging trap informational</code></pre>
<p>Dans Zabbix, l'interface SNMP de l'hôte porte la version 3, le nom de sécurité <code>sup-zabbix</code>, le niveau authPriv, SHA1 et AES128 et les deux phrases. Le modèle découvre les interfaces et lit les compteurs 64 bits pour le débit.</p>

<h3>5. Seuils, déclencheurs et dépendances</h3>
<table>
  <thead><tr><th>Indicateur</th><th>Expression ou réglage</th><th>Gravité</th><th>Justification</th></tr></thead>
  <tbody>
    <tr><td>Espace des systèmes de fichiers (tous les hôtes à agent)</td><td>Macros du modèle redéfinies sur l'hôte si besoin : avertissement 85 %, critique 95 % ; rétablissement sous le seuil moins 5 points</td><td>Avertissement / Haut</td><td>Laisse plusieurs jours entre les deux seuils ; sur le volume de données de SRV-FIC01, on raisonne aussi en Go libres, car 85 % d'un grand volume laissent beaucoup d'espace</td></tr>
    <tr><td>Processeur de SRV-FIC01</td><td><code>min(/SRV-FIC01/system.cpu.util,15m)&gt;85</code> puis <code>min(/SRV-FIC01/system.cpu.util,15m)&gt;95</code></td><td>Avertissement / Moyen</td><td>Persistance de 15 minutes : les pics des sauvegardes et des antivirus ne déclenchent rien</td></tr>
    <tr><td>Mémoire disponible de SRV-LNX01</td><td><code>avg(/SRV-LNX01/vm.memory.size[pavailable],10m)&lt;10</code></td><td>Moyen</td><td>On mesure la mémoire disponible, pas la mémoire « utilisée » qui inclut le cache</td></tr>
    <tr><td>Agent muet</td><td><code>nodata(/SRV-DC01/agent.ping,5m)=1</code> (de même pour SRV-FIC01 et SRV-LNX01)</td><td>Haut</td><td>Contrôle de fraîcheur : un agent arrêté ne signale rien de lui-même</td></tr>
    <tr><td>Disponibilité réseau de chaque hôte</td><td>Élément simple <code>icmpping</code> ; <code>avg(/SRV-LNX01/icmpping,3m)=0</code></td><td>Haut</td><td>Une moyenne nulle signifie que tous les pings des 3 minutes ont échoué : pas d'alerte sur une perte isolée</td></tr>
    <tr><td>Application web de SRV-LNX01</td><td><code>avg(/SRV-LNX01/net.tcp.service[http,,80],3m)=0</code></td><td>Haut</td><td>Le service métier vu de l'extérieur ; complété par les éléments du modèle Nginx</td></tr>
    <tr><td>Commutateur</td><td><code>avg(/SW-SIE-01/icmpping,3m)=0</code>, et état des interfaces par le modèle SNMP</td><td>Haut</td><td>Tous les serveurs dépendent du commutateur</td></tr>
    <tr><td>Sauvegarde</td><td><code>last(/SRV-SAV01/sauvegarde.rsnapshot)&lt;&gt;0</code> et <code>nodata(/SRV-SAV01/sauvegarde.rsnapshot,26h)=1</code></td><td>Moyen</td><td>Échec et absence d'exécution ; 26 h absorbent la variation de l'heure de fin</td></tr>
    <tr><td>Sécurité de SRV-DC01</td><td>Élément actif <code>eventlog[Security,,,,^(4728|4732|4756|1102)$,,skip]</code> ; déclencheur <code>nodata(/SRV-DC01/eventlog[Security,,,,^(4728|4732|4756|1102)$,,skip],10m)=0</code></td><td>Désastre</td><td>L'élément ne reçoit une valeur que si l'un de ces événements se produit : « des données reçues depuis moins de 10 minutes » signifie donc « un événement critique vient d'arriver ». Le problème se referme seul après 10 minutes, mais il a été notifié et doit être acquitté avec l'analyse</td></tr>
    <tr><td>Échecs et verrouillages</td><td>Élément actif <code>eventlog[Security,,,,^(4625|4740)$,,skip]</code> ; déclencheur sur l'arrivée de données, comme ci-dessus, en gravité Avertissement</td><td>Avertissement</td><td>Visible et tracé sans réveiller personne ; une rafale relève d'un outil de corrélation (m14-c04)</td></tr>
  </tbody>
</table>
<p>Les déclencheurs d'indisponibilité de SRV-DC01, SRV-FIC01 et SRV-LNX01 dépendent de celui de SW-SIE-01 : un commutateur arrêté produit un seul problème. On ne rend pas SRV-SUP01 dépendant du commutateur. Les éléments non pris en charge sont recherchés avec le filtre d'état et traités comme des anomalies.</p>
<p>Tâche d'envoi sur SRV-LNX01 (qui joue SRV-SAV01), à la fin du script de sauvegarde, après installation de <code>zabbix-sender</code> ; l'élément trappeur de l'hôte SRV-SAV01 autorise 10.10.10.30 dans le laboratoire, 10.10.10.50 en production :</p>
<pre><code class="lang-bash">code=0
rsnapshot quotidien || code=$?
zabbix_sender -z 10.10.10.40 -s SRV-SAV01 -k sauvegarde.rsnapshot -o "$code"</code></pre>

<h3>6. Politique d'alerte</h3>
<ul>
  <li>Gravités : information (tableau de bord), avertissement (ticket, dans la journée), moyen (courriel et ticket, 2 heures ouvrées), haut (SMS, 30 minutes), désastre (appel, 15 minutes).</li>
  <li>Canal de laboratoire : type de média Script qui écrit dans <code>/var/log/zabbix/notifications.log</code> ; en production, courriel vers <code>supervision@durand-transports.example</code> et SMS par modem GSM pour les gravités les plus fortes.</li>
  <li>Action « Gravité Haut et plus » : étape 1 immédiate vers la permanence ; étape 2 à 30 minutes vers adm.dupont si non acquitté ; étape 3 à 2 heures vers la direction si non acquitté ; messages de rétablissement à tous les destinataires prévenus.</li>
  <li>Période de maintenance récurrente de SRV-FIC01 : le deuxième mercredi du mois, de 22 h à 23 h, avec collecte des données.</li>
</ul>
<pre class="schema">
FICHE D'ALERTE  SUP-020                                   Gravité : Désastre
Déclencheur   : Ajout à un groupe d'administration ou journal effacé (SRV-DC01)
Destinataire  : permanence (SMS) puis adm.dupont à 30 min si non acquitté
Vérifier      : 1. événement exact (ID, compte cible, compte auteur, machine)
                2. changement prévu ? ticket ou intervention planifiée correspondante
Corriger      : sinon, désactiver le compte auteur, retirer le membre ajouté,
                isoler la machine d'origine, préserver les journaux centralisés
Escalader     : toujours au responsable informatique ; prestataire de sécurité si
                l'ajout n'est pas expliqué
</pre>
<p>La fiche SUP-012 du cours (sauvegarde) sert de seconde fiche.</p>

<h3>7. Journaux centralisés</h3>
<p>SRV-SUP01 : <code>/etc/rsyslog.d/10-reception.conf</code> de m14-c02 (UDP et TCP 514, modèle <code>ParMachine</code>, règle avec <code>stop</code>) et <code>/etc/rsyslog.d/08-tri.conf</code>, lu avant :</p>
<pre><code class="lang-text">if $fromhost-ip != "127.0.0.1" and ($syslogfacility-text == "auth" or $syslogfacility-text == "authpriv") then {
    action(type="omfile" file="/var/log/distant/authentification.log")
}</code></pre>
<p>SRV-LNX01 : <code>/etc/rsyslog.d/90-vers-sup01.conf</code> en TCP avec file d'attente sur disque, et journald persistant (<code>Storage=persistent</code>, <code>SystemMaxUse=2G</code>). SW-SIE-01 (VM), comme un équipement réseau :</p>
<pre><code class="lang-text">*.* action(type="omfwd" target="10.10.10.40" port="514" protocol="udp")</code></pre>
<p>Conservation : script du cours dans <code>/usr/local/sbin/purge-journaux.sh</code>, planifié par un timer systemd (voir m04-c05) :</p>
<pre><code class="lang-text"># /etc/systemd/system/purge-journaux.service
[Unit]
Description=Compression et purge des journaux centralisés

[Service]
Type=oneshot
ExecStart=/usr/local/sbin/purge-journaux.sh

# /etc/systemd/system/purge-journaux.timer
[Unit]
Description=Purge quotidienne des journaux centralisés

[Timer]
OnCalendar=*-*-* 03:30:00
Persistent=true

[Install]
WantedBy=timers.target</code></pre>
<pre><code class="lang-bash">sudo systemctl daemon-reload
sudo systemctl enable --now purge-journaux.timer
systemctl list-timers purge-journaux.timer
sudo rsyslogd -N1 &amp;&amp; sudo systemctl restart rsyslog
sudo ss -tulnp | grep 514
logger --server 10.10.10.40 --port 514 --tcp --rfc5424 "Recette projet m14 depuis SRV-LNX01"</code></pre>
<p>Toutes les machines sont synchronisées sur SRV-DC01 : sans cela, les journaux du commutateur, de SRV-LNX01 et les événements Windows ne se corrèlent pas. Accès à SRV-SUP01 réservé aux administrateurs nominatifs ; les journaux sont sauvegardés vers un stockage en ajout seul.</p>

<h3>8. Tableau de bord « Exploitation - siège »</h3>
<p>Sept widgets : problèmes non acquittés (en haut à gauche, sur toute la largeur) ; disponibilité des hôtes par groupe ; graphique du débit de l'interface montante de SW-SIE-01 ; graphique processeur et mémoire de SRV-LNX01 ; occupation des volumes de SRV-FIC01 ; dernière valeur de <code>sauvegarde.rsnapshot</code> avec son heure ; horloge. Rafraîchissement court. Couleur d'alarme réservée aux problèmes. La direction reçoit à part un rapport mensuel : disponibilité des services essentiels, incidents, tendance de remplissage.</p>

<h3>9. Matrice de recette</h3>
<table>
  <thead><tr><th>Test provoqué</th><th>Résultat attendu</th></tr></thead>
  <tbody>
    <tr><td>Arrêt de zabbix-agent2 sur SRV-LNX01</td><td>Problème « agent muet » de gravité Haut en 5 minutes environ ; notification à la permanence, puis à adm.dupont si non acquitté ; rétablissement au redémarrage</td></tr>
    <tr><td>Remplissage d'un système de fichiers de test au-delà de 95 %, puis retour à 92 %</td><td>Problème ouvert, qui reste ouvert à 92 % (hystérésis), fermé sous 90 %</td></tr>
    <tr><td><code>systemctl stop nginx</code> sur SRV-LNX01</td><td>Problème « application web » en 3 minutes environ</td></tr>
    <tr><td>Arrêt de la VM SW-SIE-01</td><td>Un seul problème notifié (commutateur) ; avec une vraie maquette où les serveurs passent par le commutateur, leurs problèmes sont masqués par la dépendance</td></tr>
    <tr><td>Envoi de la valeur 23, puis 0, puis plus rien (période réduite pour le test)</td><td>Problème d'échec ouvert puis fermé ; problème de fraîcheur à l'échéance</td></tr>
    <tr><td>Ajout d'un compte de test à Admins du domaine sur SRV-DC01</td><td>Problème de gravité Désastre en moins de quelques minutes, notification immédiate</td></tr>
    <tr><td>Cinq mots de passe erronés pour un compte de test</td><td>Événements 4625 puis 4740 reçus, problème Avertissement sans notification</td></tr>
    <tr><td>Échec SSH vers SRV-LNX01</td><td>Ligne <code>Failed password</code> dans <code>authentification.log</code> et dans le fichier du jour de SRV-LNX01</td></tr>
    <tr><td>Arrêt de rsyslog sur SRV-SUP01 pendant l'envoi de messages</td><td>Aucun message perdu après le redémarrage (file d'attente)</td></tr>
  </tbody>
</table>
<p>Reste à prévoir, et à écrire dans le dossier : la surveillance de SRV-SUP01 par un outil externe léger ou un message quotidien « je suis vivant », car le serveur de supervision ne peut pas signaler sa propre panne ; le passage de syslog en TLS sur 6514 entre serveurs ; et une revue hebdomadaire des déclencheurs les plus bavards.</p>`,
  grille: [
    { critere: "Zabbix installé et sécurisé : Admin changé, compte nominatif, accès à l'interface restreint, pare-feu conforme à la matrice des flux", points: 3 },
    { critere: "Trois agents 2 chiffrés par une PSK propre à chaque hôte, validés par zabbix_get, déclarés avec Hostname, groupes et modèles corrects", points: 4 },
    { critere: "Commutateur en SNMPv3 authPriv validé par snmpget, aucun accès v2c, modèle SNMP lié", points: 2 },
    { critere: "Seuils justifiés (persistance, hystérésis, fraîcheur, macros), dépendances, suivi de sauvegarde et événements de sécurité de SRV-DC01", points: 4 },
    { critere: "Politique d'alerte : gravités, action avec escalade et rétablissement, deux fiches d'alerte, période de maintenance", points: 2 },
    { critere: "Journaux centralisés par rsyslog (par machine et par jour, TCP avec file d'attente, UDP du commutateur, tri, purge planifiée) et heure synchronisée", points: 3 },
    { critere: "Tableau de bord lisible et matrice de recette complète, chaque alerte prouvée par un test", points: 2 }
  ]
});

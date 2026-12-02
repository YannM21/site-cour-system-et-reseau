COURSE.registerChapter({
  id: "m14-c03",
  objectifs: [
    "Décrire l'architecture de Zabbix (serveur, base de données, interface web, agents, proxy) et les ports utilisés",
    "Installer Zabbix 7.0 LTS sur SRV-SUP01 (Debian 13) et déployer l'agent 2 sur un serveur Linux et un serveur Windows avec chiffrement PSK",
    "Expliquer la chaîne modèle, hôte, élément, déclencheur, et lier les modèles adaptés à chaque type d'équipement, y compris en SNMPv3",
    "Écrire des expressions de déclencheurs simples (last, min, avg, nodata) et utiliser les dépendances pour éviter les tempêtes d'alertes",
    "Contrôler un agent avec zabbix_get et remonter un résultat de sauvegarde avec zabbix_sender",
    "Écrire une sonde au format Nagios (codes de sortie 0 à 3, données de performance)",
    "Comparer Zabbix, Centreon, Nagios et leurs principales alternatives pour choisir un outil adapté à une PME"
  ],
  prerequis: [
    "Chapitre m14-c01 : indicateurs, seuils, états, supervision active et passive",
    "Chapitre m14-c02 : SNMP (v3, utilisateur sup-zabbix) et syslog",
    "Chapitre m03-c04 : paquets et services systemd",
    "Chapitre m12-c03 : scripts de sauvegarde et codes de sortie"
  ],
  cours: `
<h2>Introduction : choisir et faire vivre un outil</h2>
<p>Les deux premiers chapitres du module ont posé les principes (m14-c01) et les protocoles (m14-c02). Il faut maintenant un outil qui interroge les équipements, stocke les mesures, compare les valeurs aux seuils et déclenche les alertes. Dans les PME et les collectivités françaises, trois noms reviennent constamment dans les offres d'emploi : <strong>Zabbix</strong>, <strong>Centreon</strong> et <strong>Nagios</strong>, auxquels s'ajoutent des alternatives plus récentes. Ce chapitre prend Zabbix comme fil rouge, parce qu'il est libre, complet et très répandu, puis présente Centreon et Nagios en comparaison.</p>
<p>Chez Transports Durand, le serveur de supervision est <code>SRV-SUP01</code> (10.10.10.40, Debian 13, VLAN 10 SERVEURS). Il reçoit déjà les journaux par rsyslog (voir m14-c02) ; il va maintenant héberger Zabbix. La conception des alertes et des tableaux de bord est traitée en m14-c04 : nous nous arrêtons ici au moment où un problème est détecté.</p>

<h2>1. Zabbix : architecture et versions</h2>
<h3>Les composants</h3>
<p>Zabbix est un logiciel libre (licence AGPL depuis la version 7.0) développé par la société lettone Zabbix SIA. Il comprend plusieurs composants :</p>
<ul>
  <li>le <strong>serveur Zabbix</strong> (<code>zabbix_server</code>) : le cœur, qui planifie les vérifications, reçoit les données, évalue les déclencheurs et lance les actions ;</li>
  <li>la <strong>base de données</strong> (MariaDB, MySQL ou PostgreSQL) : elle stocke la configuration, l'historique des valeurs et les événements. C'est elle qui grossit le plus et qu'il faut sauvegarder (voir m12-c03) ;</li>
  <li>l'<strong>interface web</strong> (<em>frontend</em>, en PHP, servie par Apache ou nginx) : configuration, tableaux de bord, consultation des problèmes ;</li>
  <li>les <strong>agents</strong> : l'agent historique (<code>zabbix_agentd</code>, écrit en C) et l'<strong>agent 2</strong> (<code>zabbix_agent2</code>, écrit en Go, extensible par greffons), installés sur les machines supervisées ;</li>
  <li>le <strong>proxy</strong> (facultatif) : un relais qui collecte les données d'un site distant pour le compte du serveur et les lui transmet, même après une coupure de la liaison.</li>
</ul>
<figure class="schema">
  <svg viewBox="0 0 680 320" role="img" aria-label="Architecture Zabbix de Transports Durand : SRV-SUP01 avec serveur, base et interface web ; agents sur les serveurs ; SNMP vers les équipements réseau ; proxy facultatif à Grenoble">
    <text class="s-title" x="340" y="22" text-anchor="middle">Zabbix chez Transports Durand</text>
    <rect class="s-accent" x="240" y="40" width="200" height="120" rx="10"/>
    <text class="s-title" x="340" y="64" text-anchor="middle">SRV-SUP01</text>
    <text class="s-small" x="340" y="84" text-anchor="middle">10.10.10.40, Debian 13</text>
    <text class="s-small" x="340" y="104" text-anchor="middle">serveur Zabbix (10051)</text>
    <text class="s-small" x="340" y="122" text-anchor="middle">MariaDB + interface web</text>
    <text class="s-small" x="340" y="140" text-anchor="middle">http://10.10.10.40/zabbix</text>
    <rect class="s-box" x="20" y="200" width="180" height="56" rx="8"/>
    <text class="s-text" x="110" y="222" text-anchor="middle">Agents 2 (10050)</text>
    <text class="s-small" x="110" y="242" text-anchor="middle">DC01, DC02, FIC01, LNX01</text>
    <rect class="s-box" x="250" y="200" width="180" height="56" rx="8"/>
    <text class="s-text" x="340" y="222" text-anchor="middle">SNMPv3 (UDP 161)</text>
    <text class="s-small" x="340" y="242" text-anchor="middle">RT-SIE-01, SW-SIE-0x</text>
    <rect class="s-ok" x="480" y="200" width="180" height="56" rx="8"/>
    <text class="s-text" x="570" y="222" text-anchor="middle">Proxy de Grenoble</text>
    <text class="s-small" x="570" y="242" text-anchor="middle">facultatif, RT-GRE-01</text>
    <path class="s-line-accent" d="M280 160 L110 200 M340 160 V200 M400 160 L570 200"/>
    <rect class="s-warm" x="20" y="60" width="180" height="56" rx="8"/>
    <text class="s-text" x="110" y="82" text-anchor="middle">Technicien</text>
    <text class="s-small" x="110" y="102" text-anchor="middle">navigateur, VLAN 99</text>
    <path class="s-line" d="M200 88 H240"/>
    <rect class="s-warm" x="480" y="60" width="180" height="56" rx="8"/>
    <text class="s-text" x="570" y="82" text-anchor="middle">SRV-SAV01</text>
    <text class="s-small" x="570" y="102" text-anchor="middle">zabbix_sender vers 10051</text>
    <path class="s-line" d="M480 88 H440"/>
    <text class="s-small" x="340" y="295" text-anchor="middle">Mode passif : le serveur interroge l'agent sur 10050 ; mode actif : l'agent envoie au serveur sur 10051.</text>
  </svg>
  <figcaption>Le serveur Zabbix interroge les agents et les équipements SNMP, reçoit les données actives et celles envoyées par zabbix_sender ; un proxy peut relayer un site distant.</figcaption>
</figure>
<h3>Agent passif, agent actif</h3>
<p>Un élément d'agent peut être vérifié de deux façons, qui reprennent la distinction de m14-c01 :</p>
<ul>
  <li><strong>passif</strong> : le serveur se connecte à l'agent sur le <strong>port TCP 10050</strong> et lui demande une valeur. L'agent doit autoriser l'adresse du serveur (paramètre <code>Server</code>) ;</li>
  <li><strong>actif</strong> : l'agent demande au serveur la liste de ses vérifications, les exécute lui-même et envoie les résultats au serveur sur le <strong>port TCP 10051</strong> (paramètre <code>ServerActive</code>). Ce mode traverse mieux les pare-feu et le NAT, et il est obligatoire pour la surveillance des journaux.</li>
</ul>
<h3>Quelle version ?</h3>
<p>Zabbix publie une version à support long (<strong>LTS</strong>, <em>Long Term Support</em>) tous les deux ans environ, avec plusieurs années de support complet puis de support limité, et des versions intermédiaires à support court. <strong>Zabbix 7.0 LTS</strong>, sortie en juin 2024, est la version la plus déployée en production fin 2026 et celle de ce chapitre ; le dépôt officiel fournit ses paquets pour Debian 13. <strong>Zabbix 8.0 LTS</strong> est sortie en novembre 2026 : pour une nouvelle installation de production, elle mérite d'être évaluée après quelques versions correctives, en vérifiant le calendrier de support sur le site de l'éditeur. Les concepts de ce chapitre restent valables d'une version à l'autre ; les noms de menus et de modèles évoluent légèrement.</p>

<h2>2. Installer Zabbix 7.0 sur SRV-SUP01</h2>
<h3>Paquets et base de données</h3>
<p>On utilise le dépôt officiel de l'éditeur (<code>repo.zabbix.com</code>), plus à jour que les paquets de la distribution. Téléchargez depuis ce dépôt le paquet de configuration correspondant à Zabbix 7.0 et à Debian 13, puis :</p>
<pre><code class="lang-bash">sudo dpkg -i zabbix-release_latest_7.0+debian13_all.deb
sudo apt update
sudo apt install zabbix-server-mysql zabbix-frontend-php zabbix-apache-conf zabbix-sql-scripts zabbix-agent2 mariadb-server</code></pre>
<p>On crée ensuite la base et son compte. Dans la console <code>sudo mariadb</code> :</p>
<pre><code class="lang-text">CREATE DATABASE zabbix CHARACTER SET utf8mb4 COLLATE utf8mb4_bin;
CREATE USER zabbix@localhost IDENTIFIED BY 'mot-de-passe-robuste-de-votre-choix';
GRANT ALL PRIVILEGES ON zabbix.* TO zabbix@localhost;
SET GLOBAL log_bin_trust_function_creators = 1;
QUIT;</code></pre>
<p>Puis on importe le schéma fourni par le paquet <code>zabbix-sql-scripts</code> et on rétablit le paramètre de sécurité, qui n'était nécessaire que pendant l'import :</p>
<pre><code class="lang-bash">zcat /usr/share/zabbix-sql-scripts/mysql/server.sql.gz | mariadb --default-character-set=utf8mb4 -uzabbix -p zabbix
sudo mariadb -e "SET GLOBAL log_bin_trust_function_creators = 0;"</code></pre>
<p>Renseignez le mot de passe de la base dans <code>/etc/zabbix/zabbix_server.conf</code> (paramètre <code>DBPassword=</code>), puis démarrez les services :</p>
<pre><code class="lang-bash">sudo systemctl restart zabbix-server zabbix-agent2 apache2
sudo systemctl enable zabbix-server zabbix-agent2 apache2
sudo systemctl status zabbix-server --no-pager
sudo tail -n 20 /var/log/zabbix/zabbix_server.log</code></pre>
<p>L'assistant d'installation s'ouvre à l'adresse <code>http://10.10.10.40/zabbix</code> : il vérifie les prérequis PHP, demande les paramètres de la base et le fuseau horaire (<code>Europe/Paris</code>). La première connexion se fait avec le compte <code>Admin</code> et le mot de passe par défaut documenté par l'éditeur : <strong>changez-le immédiatement</strong>, créez un compte nominatif pour chaque technicien (<code>adm.dupont</code>), et n'exposez jamais l'interface hors du réseau d'administration. Selon les recommandations de m13-c02, l'accès se fait de préférence en HTTPS, depuis le VLAN 99 ADMIN.</p>
<div class="callout info"><strong>À savoir</strong><p>Zabbix 7.0 prend en charge MariaDB à partir de la version 10.5 et PostgreSQL à partir de la version 13 ; les versions fournies par Debian 13 entrent dans les plages documentées. Au-delà de quelques centaines d'hôtes, PostgreSQL avec l'extension TimescaleDB est souvent préféré pour l'historique. Dans tous les cas, prévoyez l'espace disque : l'historique et les tendances représentent l'essentiel du volume, et leur durée de conservation se règle dans l'administration (par exemple 90 jours d'historique détaillé et 1 an de tendances horaires).</p></div>
<h3>Le pare-feu de SRV-SUP01</h3>
<p>Le serveur doit accepter le port TCP 10051 depuis les agents actifs et les expéditeurs (<code>zabbix_sender</code>), et le port HTTP ou HTTPS de l'interface depuis le seul VLAN d'administration. En sens inverse, chaque serveur supervisé accepte le port TCP 10050 depuis 10.10.10.40 uniquement. Ces règles se posent avec l'outil de pare-feu du système (voir m13-c03).</p>

<h2>3. Déployer l'agent 2</h2>
<h3>Sur un serveur Linux : SRV-LNX01</h3>
<p>On ajoute le même dépôt sur <code>SRV-LNX01</code>, puis on installe le paquet <code>zabbix-agent2</code>. La configuration se trouve dans <code>/etc/zabbix/zabbix_agent2.conf</code> ; les quatre paramètres essentiels sont :</p>
<pre><code class="lang-text">Server=10.10.10.40
ServerActive=10.10.10.40
Hostname=SRV-LNX01
# Chiffrement par clé prépartagée (PSK)
TLSConnect=psk
TLSAccept=psk
TLSPSKIdentity=PSK-SRV-LNX01
TLSPSKFile=/etc/zabbix/zabbix_agent2.psk</code></pre>
<ul>
  <li><code>Server</code> : les adresses autorisées à interroger l'agent en mode passif. Laisser la valeur par défaut <code>127.0.0.1</code> est l'erreur la plus fréquente : l'hôte reste alors indisponible dans l'interface ;</li>
  <li><code>ServerActive</code> : le serveur auquel envoyer les vérifications actives ;</li>
  <li><code>Hostname</code> : le nom de l'hôte <strong>exactement</strong> tel qu'il est déclaré dans l'interface, sensible à la casse : c'est lui qui relie les données actives au bon hôte ;</li>
  <li>les paramètres <code>TLS</code> imposent le chiffrement par <strong>clé prépartagée</strong> (PSK, <em>pre-shared key</em>) : sans eux, les échanges entre agent et serveur circulent en clair.</li>
</ul>
<pre><code class="lang-bash"># Générer une clé PSK de 256 bits, lisible par le seul compte zabbix
openssl rand -hex 32 | sudo tee /etc/zabbix/zabbix_agent2.psk
sudo chown zabbix:zabbix /etc/zabbix/zabbix_agent2.psk
sudo chmod 600 /etc/zabbix/zabbix_agent2.psk
sudo systemctl restart zabbix-agent2
sudo ss -tlnp | grep 10050</code></pre>
<p>La même identité et la même clé sont saisies dans l'interface, onglet Chiffrement de l'hôte. Chaque serveur reçoit sa propre clé : la compromission d'une machine ne doit pas révéler la clé des autres.</p>
<h3>Vérifier depuis le serveur avec zabbix_get</h3>
<p>Avant de déclarer l'hôte dans l'interface, testez l'agent depuis <code>SRV-SUP01</code> avec l'outil <code>zabbix_get</code> (paquet <code>zabbix-get</code>), qui joue le rôle du serveur pour une seule requête passive. Le serveur doit disposer d'une copie de la clé :</p>
<pre><code class="lang-bash">zabbix_get -s 10.10.10.30 -k agent.version --tls-connect psk --tls-psk-identity PSK-SRV-LNX01 --tls-psk-file /etc/zabbix/psk/srv-lnx01.psk
zabbix_get -s 10.10.10.30 -k 'vfs.fs.size[/,pused]' --tls-connect psk --tls-psk-identity PSK-SRV-LNX01 --tls-psk-file /etc/zabbix/psk/srv-lnx01.psk</code></pre>
<p>Exemple représentatif de réponses :</p>
<pre class="terminal">7.0.32
23.418452</pre>
<p>La première commande renvoie la version de l'agent, la seconde le pourcentage d'occupation du système de fichiers racine. Si la connexion est refusée, vérifiez dans l'ordre : le service de l'agent, le pare-feu du serveur supervisé, le paramètre <code>Server</code>, puis l'identité et la clé PSK. C'est la même démarche que <code>snmpget</code> pour SNMP (voir m14-c02) : on teste en ligne de commande avant d'accuser l'interface.</p>
<h3>Sur un serveur Windows : SRV-FIC01</h3>
<p>L'agent 2 pour Windows est fourni sous forme de paquet MSI, déployable manuellement ou par stratégie de groupe. L'installation graphique demande les mêmes paramètres ; en ligne de commande, l'installeur accepte des propriétés comme <code>SERVER</code>, <code>SERVERACTIVE</code> et <code>HOSTNAME</code> (vérifiez leur liste dans la documentation de votre version). La configuration est écrite dans <code>C:&#92;Program Files&#92;Zabbix Agent 2&#92;zabbix_agent2.conf</code> et l'agent tourne comme service Windows. N'oubliez pas d'autoriser le port TCP 10050 depuis 10.10.10.40 dans le pare-feu Windows :</p>
<pre><code class="lang-powershell">New-NetFirewallRule -DisplayName 'Zabbix Agent 2' -Direction Inbound -Protocol TCP -LocalPort 10050 -RemoteAddress 10.10.10.40 -Action Allow
Get-Service -Name 'Zabbix Agent 2'</code></pre>
<p>L'agent Windows expose des clés propres à Windows : état d'un service (<code>service.info[LanmanServer,state]</code>), compteurs de performance (<code>perf_counter_en</code>, avec les noms anglais des compteurs, indépendants de la langue du système) et surtout la lecture des <strong>journaux d'événements</strong> avec la clé <code>eventlog</code>, en vérification active uniquement. Exemple d'élément qui remonte les échecs d'ouverture de session et les verrouillages de comptes du journal Sécurité d'un contrôleur de domaine :</p>
<pre><code class="lang-text">eventlog[Security,,,,^(4625|4740)$,,skip]</code></pre>
<p>Les paramètres sont, dans l'ordre : le journal, une expression régulière sur le texte, la gravité, la source, une expression régulière sur l'identifiant d'événement, le nombre maximal de lignes par seconde, et le mode (<code>skip</code> ignore l'historique existant au premier démarrage). Le choix des événements à surveiller est détaillé en m14-c04.</p>

<h2>4. Le modèle de données : du modèle à l'action</h2>
<pre class="schema">
  MODÈLE (template)       « Linux by Zabbix agent »  : éléments, déclencheurs, graphiques,
     │                    règles de découverte, macros, prêts à l'emploi
     │ lié à
     ▼
  HÔTE (host)             SRV-LNX01, interface agent 10.10.10.30, groupe « Serveurs Linux »
     │ possède
     ▼
  ÉLÉMENTS (items)        vfs.fs.size[/,pused], system.cpu.util, agent.ping ...
     │ valeurs évaluées par
     ▼
  DÉCLENCHEURS (triggers) last(/SRV-LNX01/vfs.fs.size[/,pused])&gt;90  → état PROBLÈME
     │ produisent
     ▼
  ÉVÉNEMENTS → ACTIONS    courriel, SMS, script, escalade (voir m14-c04)
</pre>
<h3>Hôtes et groupes</h3>
<p>Un <strong>hôte</strong> (<em>host</em>) représente une machine ou un équipement supervisé, avec une ou plusieurs <strong>interfaces</strong> : agent (adresse et port 10050), SNMP, IPMI ou JMX. Chaque hôte appartient à un ou plusieurs <strong>groupes d'hôtes</strong> (« Serveurs Windows », « Serveurs Linux », « Réseau siège », « Site Grenoble ») qui servent à attribuer les droits des utilisateurs, à filtrer les tableaux de bord et à cibler les actions.</p>
<h3>Les modèles</h3>
<p>On ne crée presque jamais les éléments à la main : on lie l'hôte à un ou plusieurs <strong>modèles</strong> (<em>templates</em>) fournis par l'éditeur, qui apportent d'un coup des dizaines d'éléments, de déclencheurs et de graphiques. Pour Transports Durand :</p>
<table>
  <thead><tr><th>Hôte</th><th>Interface</th><th>Modèles liés</th></tr></thead>
  <tbody>
    <tr><td>SRV-DC01, SRV-DC02, SRV-FIC01</td><td>Agent 2, PSK</td><td>Windows by Zabbix agent (plus un modèle Active Directory si disponible dans votre version)</td></tr>
    <tr><td>SRV-LNX01</td><td>Agent 2, PSK</td><td>Linux by Zabbix agent, Nginx by Zabbix agent</td></tr>
    <tr><td>SRV-SUP01</td><td>Agent 2 local</td><td>Linux by Zabbix agent, Zabbix server health</td></tr>
    <tr><td>RT-SIE-01, SW-SIE-01 à 03</td><td>SNMPv3 authPriv</td><td>Cisco IOS by SNMP</td></tr>
    <tr><td>FW-SIE-01, onduleur</td><td>SNMP</td><td>Modèle du constructeur ou générique</td></tr>
    <tr><td>Accès Internet (203.0.113.10)</td><td>Aucune (vérification simple)</td><td>ICMP Ping</td></tr>
  </tbody>
</table>
<p>Les modèles utilisent des <strong>macros</strong> (par exemple <code>{$VFS.FS.PUSED.MAX.WARN}</code> pour le seuil d'avertissement d'occupation d'un système de fichiers) : on adapte un seuil pour un hôte précis en redéfinissant la macro sur cet hôte, sans modifier le modèle. Ils utilisent aussi la <strong>découverte de bas niveau</strong> (LLD, <em>low-level discovery</em>) : le modèle découvre automatiquement les systèmes de fichiers, les interfaces réseau ou les services présents et crée les éléments correspondants. Un nouveau disque ajouté à <code>SRV-FIC01</code> est ainsi supervisé sans intervention.</p>
<h3>Un équipement en SNMPv3</h3>
<p>Pour <code>RT-SIE-01</code>, on crée l'hôte avec une interface SNMP sur l'adresse d'administration du routeur (<code>10.10.99.254</code>, passerelle du VLAN 99), version SNMPv3, nom de sécurité <code>sup-zabbix</code>, niveau <code>authPriv</code>, protocole d'authentification SHA1 et de chiffrement AES128, avec les deux phrases secrètes configurées en m14-c02. On lie le modèle Cisco IOS by SNMP : il découvre les interfaces, mesure les débits sur les compteurs 64 bits, les erreurs, le processeur, la mémoire et la température. Comme toujours, on valide d'abord l'accès avec <code>snmpget</code> depuis <code>SRV-SUP01</code>.</p>
<h3>Les éléments</h3>
<p>Un <strong>élément</strong> (<em>item</em>) est une mesure : une clé, un type de vérification, un intervalle, une durée de conservation. Quelques clés d'agent courantes :</p>
<table>
  <thead><tr><th>Clé</th><th>Mesure</th></tr></thead>
  <tbody>
    <tr><td><code>agent.ping</code></td><td>Agent joignable (1)</td></tr>
    <tr><td><code>system.cpu.util</code></td><td>Utilisation du processeur en %</td></tr>
    <tr><td><code>vm.memory.size[pavailable]</code></td><td>Mémoire disponible en %</td></tr>
    <tr><td><code>vfs.fs.size[/,pused]</code></td><td>Occupation du système de fichiers racine en %</td></tr>
    <tr><td><code>net.if.in[ens18]</code></td><td>Trafic entrant d'une interface, en octets par seconde après prétraitement</td></tr>
    <tr><td><code>proc.num[nginx]</code></td><td>Nombre de processus nginx</td></tr>
    <tr><td><code>net.tcp.service[http,,80]</code></td><td>Service HTTP qui répond sur le port 80</td></tr>
  </tbody>
</table>
<p>D'autres types d'éléments n'utilisent pas l'agent : <strong>vérification simple</strong> (<code>icmpping</code>, exécutée par le serveur), <strong>agent HTTP</strong> (requête web avec contrôle du code et du contenu, idéal pour la vérification « vue de l'utilisateur » de m14-c01), <strong>SNMP</strong>, <strong>trappeur Zabbix</strong> (valeur envoyée de l'extérieur, voir la section 6), <strong>calculé</strong> (formule sur d'autres éléments). Le <strong>prétraitement</strong> transforme la valeur brute avant stockage : conversion d'un compteur en débit par seconde, multiplication, extraction d'un champ JSON.</p>
<div class="callout warn"><strong>Piège : l'élément non pris en charge</strong><p>Quand Zabbix ne parvient pas à obtenir une valeur (clé inconnue de l'agent, OID absent, droits insuffisants), l'élément passe à l'état <strong>non pris en charge</strong> (<em>not supported</em>), l'équivalent de l'état UNKNOWN de m14-c01. Aucun déclencheur ne s'évalue alors sur des données absentes : un disque peut se remplir sans alerte. Consultez régulièrement la liste des éléments non pris en charge (filtre « État : non pris en charge » dans la configuration des hôtes) et traitez-les comme des anomalies.</p></div>

<h2>5. Les déclencheurs</h2>
<h3>Expressions</h3>
<p>Un <strong>déclencheur</strong> (<em>trigger</em>) est une expression logique évaluée à chaque nouvelle valeur. Quand elle devient vraie, le déclencheur passe à l'état PROBLÈME et génère un événement ; quand elle redevient fausse (ou quand l'expression de rétablissement est vraie), il revient à OK. La syntaxe, depuis Zabbix 5.4, désigne chaque élément par <code>/hôte/clé</code> :</p>
<pre><code class="lang-text">last(/SRV-LNX01/vfs.fs.size[/,pused])&gt;90
min(/SRV-LNX01/system.cpu.util,15m)&gt;95
avg(/RT-SIE-01/icmppingsec,5m)&gt;0.15
nodata(/SRV-LNX01/agent.ping,5m)=1</code></pre>
<ul>
  <li><code>last()</code> : la dernière valeur. Simple, mais sensible aux pics ;</li>
  <li><code>min(…,15m)&gt;95</code> : la plus petite valeur des 15 dernières minutes dépasse 95, c'est-à-dire que <strong>toutes</strong> les valeurs ont dépassé 95 : c'est la persistance de m14-c01 ;</li>
  <li><code>avg(…,5m)</code> : la moyenne sur 5 minutes ;</li>
  <li><code>nodata(…,5m)=1</code> : aucune donnée reçue depuis 5 minutes. C'est le contrôle de fraîcheur, indispensable pour détecter un agent arrêté ou une tâche qui ne s'exécute plus.</li>
</ul>
<p>Pour l'hystérésis, on renseigne une <strong>expression de rétablissement</strong> distincte : le problème s'ouvre au-dessus de 90 % et ne se ferme qu'en dessous de 85 %, par exemple. Les modèles fournis appliquent déjà ces bonnes pratiques.</p>
<h3>Gravités</h3>
<p>Zabbix utilise six niveaux de gravité : <strong>non classé</strong>, <strong>information</strong>, <strong>avertissement</strong>, <strong>moyen</strong>, <strong>haut</strong> et <strong>désastre</strong>. Ils sont plus fins que les états de Nagios et servent à router les alertes (voir m14-c04). Une correspondance simple pour démarrer : avertissement pour ce qui se traite dans la journée, haut pour ce qui exige une action immédiate, désastre pour un service métier arrêté.</p>
<h3>Les dépendances</h3>
<p>Si la liaison inter-sites tombe, tous les équipements et postes de l'agence de Grenoble deviennent injoignables en même temps : sans précaution, Zabbix lève des dizaines de problèmes, et la vraie cause est noyée. Une <strong>dépendance</strong> de déclencheur indique qu'un problème n'a pas à être signalé tant qu'un autre, dont il dépend, est actif. On rend donc les déclencheurs d'indisponibilité des hôtes de Grenoble dépendants de celui de <code>RT-GRE-01</code>, lui-même dépendant de celui de <code>RT-SIE-01</code>. Une coupure produit alors un seul problème, au bon endroit.</p>
<pre class="schema">
  RT-SIE-01 injoignable                 (aucune dépendance : la racine)
      └── RT-GRE-01 injoignable          dépend de RT-SIE-01
             ├── Imprimante de Grenoble injoignable    dépend de RT-GRE-01
             └── Borne Wi-Fi de Grenoble injoignable   dépend de RT-GRE-01
</pre>
<p>Pour un site distant plus important, un <strong>proxy Zabbix</strong> installé sur place (paquet <code>zabbix-proxy-sqlite3</code> sur une petite VM) collecte localement et conserve les données pendant une coupure, puis les transmet au serveur : l'historique reste complet.</p>

<div class="callout cas"><strong>Cas réel</strong><p>Dans une entreprise de distribution à quatre sites, la coupure du lien opérateur d'un entrepôt déclenchait systématiquement plus de soixante alertes en quelques minutes : chaque lecteur de codes-barres, chaque imprimante et chaque borne Wi-Fi « tombait ». Le technicien d'astreinte mettait vingt minutes à comprendre qu'un seul événement en était la cause, et l'équipe avait fini par désactiver les notifications des équipements de l'entrepôt. Le jour où un serveur local est réellement tombé, personne n'a été prévenu. La remise à plat a consisté à installer un proxy par site, à créer des dépendances vers le routeur de chaque site et à réactiver les notifications : une coupure de lien produit désormais une seule alerte explicite.</p></div>

<h2>6. Remonter un résultat de sauvegarde : zabbix_sender</h2>
<p>Les scripts de sauvegarde de m12-c03 renvoient un code de sortie. Pour que Zabbix le connaisse, on utilise la supervision passive : un élément de type <strong>trappeur Zabbix</strong> (<em>Zabbix trapper</em>) sur l'hôte <code>SRV-SAV01</code>, avec la clé <code>sauvegarde.rsnapshot</code> et le champ « hôtes autorisés » limité à 10.10.10.50, reçoit la valeur envoyée par l'outil <code>zabbix_sender</code> (paquet <code>zabbix-sender</code>) à la fin du script :</p>
<pre><code class="lang-bash">code=0
rsnapshot quotidien || code=$?
zabbix_sender -z 10.10.10.40 -s SRV-SAV01 -k sauvegarde.rsnapshot -o "$code"</code></pre>
<p>Exemple représentatif de sortie :</p>
<pre class="terminal">Response from "10.10.10.40:10051": "processed: 1; failed: 0; total: 1; seconds spent: 0.000052"
sent: 1; skipped: 0; total: 1</pre>
<p>Deux déclencheurs couvrent alors les deux façons d'échouer :</p>
<pre><code class="lang-text">last(/SRV-SAV01/sauvegarde.rsnapshot)&lt;&gt;0
nodata(/SRV-SAV01/sauvegarde.rsnapshot,26h)=1</code></pre>
<p>Le premier détecte une sauvegarde en échec, le second une sauvegarde qui ne s'est pas exécutée du tout : c'est le contrôle de fraîcheur de m14-c01, et la réponse à l'exigence « 0 erreur » de m12-c01. Le même principe s'applique au script PowerShell de contrôle de WSB (voir m12-c03), lancé par une tâche planifiée qui appelle <code>zabbix_sender.exe</code>, ou déclaré comme paramètre utilisateur de l'agent.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Un « faux » succès est pire qu'un échec visible. Testez vos déclencheurs comme vous testez vos sauvegardes : arrêtez volontairement l'agent d'un serveur de test, remplissez un disque de laboratoire, envoyez une valeur 23 avec <code>zabbix_sender</code>, et vérifiez que le problème apparaît puis se ferme. Notez ces tests dans la documentation de la supervision.</p></div>

<div class="callout cas"><strong>Cas réel</strong><p>Une collectivité supervisait ses sauvegardes uniquement par le code de retour envoyé à la fin de chaque tâche, avec un déclencheur « valeur différente de 0 ». Après une mise à jour, la tâche planifiée de sauvegarde n'a plus démarré, faute de droits sur un compte de service. Pendant dix-neuf jours, aucune valeur n'est arrivée, donc aucune valeur différente de 0 : le tableau de bord est resté au vert. L'incident a été découvert lors d'une demande de restauration. Un déclencheur <code>nodata</code> de 26 heures a été ajouté le jour même sur chaque élément de sauvegarde, et un test de restauration mensuel a été inscrit dans la politique de sauvegarde.</p></div>

<h2>7. Nagios et le format des sondes</h2>
<h3>L'héritage de Nagios</h3>
<p><strong>Nagios</strong>, créé à la fin des années 1990 sous le nom NetSaint, a façonné toute la supervision libre. Nagios Core (branche 4.5, toujours maintenue en 2026) est un ordonnanceur qui exécute des <strong>sondes</strong> (<em>plugins</em>) et interprète leur résultat ; sa configuration repose sur des fichiers texte d'objets (<code>define host</code>, <code>define service</code>) et son interface web est restée sommaire. La société Nagios Enterprises vend une version commerciale, Nagios XI. Nagios a donné naissance à de nombreux dérivés : <strong>Icinga 2</strong>, <strong>Naemon</strong>, et le moteur de <strong>Centreon</strong>. Il reste installé dans beaucoup d'entreprises, mais une nouvelle installation se tourne généralement vers ses successeurs.</p>
<h3>Le contrat d'une sonde</h3>
<p>L'apport durable de Nagios est le <strong>format des sondes</strong>, repris par Centreon, Icinga, Checkmk et utilisable dans Zabbix : un programme quelconque qui affiche une ligne de texte et se termine par un code de sortie normalisé.</p>
<table>
  <thead><tr><th>Code de sortie</th><th>État</th></tr></thead>
  <tbody>
    <tr><td>0</td><td>OK</td></tr>
    <tr><td>1</td><td>WARNING</td></tr>
    <tr><td>2</td><td>CRITICAL</td></tr>
    <tr><td>3</td><td>UNKNOWN</td></tr>
  </tbody>
</table>
<p>La ligne affichée contient un texte lisible, puis, après une barre verticale, des <strong>données de performance</strong> au format <code>nom=valeur[unité];avertissement;critique;min;max</code>, que l'outil stocke pour tracer des courbes. Exemple d'une sonde qui contrôle la fraîcheur du fichier témoin écrit par la dernière sauvegarde réussie :</p>
<pre><code class="lang-bash">#!/usr/bin/env bash
# check_fraicheur.sh FICHIER AVERT_HEURES CRIT_HEURES
# Sonde au format Nagios : âge du fichier témoin écrit par la dernière sauvegarde réussie
if [ $# -ne 3 ]; then
    echo "UNKNOWN - usage : $0 FICHIER AVERT_HEURES CRIT_HEURES"
    exit 3
fi
FICHIER=$1
AVERT=$(( $2 * 3600 ))
CRIT=$(( $3 * 3600 ))

if [ ! -f "$FICHIER" ]; then
    echo "UNKNOWN - fichier témoin $FICHIER introuvable"
    exit 3
fi

age=$(( $(date +%s) - $(stat -c %Y "$FICHIER") ))
heures=$(( age / 3600 ))
perf="age=$age""s;$AVERT;$CRIT;0"

if [ "$age" -ge "$CRIT" ]; then
    echo "CRITICAL - dernière sauvegarde réussie il y a $heures h | $perf"
    exit 2
elif [ "$age" -ge "$AVERT" ]; then
    echo "WARNING - dernière sauvegarde réussie il y a $heures h | $perf"
    exit 1
fi
echo "OK - dernière sauvegarde réussie il y a $heures h | $perf"
exit 0</code></pre>
<p>Sorties obtenues en exécutant réellement la sonde avec des seuils de 26 et 48 heures, sur un fichier témoin vieilli artificiellement :</p>
<pre class="terminal">$ ./check_fraicheur.sh /srv/sauvegardes/derniere-reussite 26 48
WARNING - dernière sauvegarde réussie il y a 30 h | age=108000s;93600;172800;0
$ echo $?
1
$ ./check_fraicheur.sh /srv/sauvegardes/absent 26 48
UNKNOWN - fichier témoin /srv/sauvegardes/absent introuvable</pre>
<p>Remarquez le traitement de l'état UNKNOWN : un fichier témoin absent n'est pas « OK », c'est une situation où la sonde ne sait pas répondre et qui doit être examinée. Sur Debian, la collection officielle des sondes s'installe avec le paquet <code>monitoring-plugins</code> (<code>check_disk</code>, <code>check_ping</code>, <code>check_http</code> remplacé progressivement par <code>check_curl</code>) ; sur un serveur distant, elles sont exécutées par un agent comme NRPE ou NCPA.</p>

<h2>8. Centreon et les autres outils</h2>
<h3>Centreon</h3>
<p><strong>Centreon</strong> est édité par une société française. Né comme une interface web pour Nagios, il possède aujourd'hui son propre moteur (Centreon Engine, dérivé de Nagios), un courtier de données (Centreon Broker) et un vaste catalogue de sondes maintenues par l'éditeur (les connecteurs de supervision, anciennement appelés <em>Plugin Packs</em>), qui couvrent les équipements et logiciels les plus courants. Il est très présent dans les collectivités, les hôpitaux et les grandes entreprises françaises. Ses versions sont numérotées selon l'année et le mois de sortie (24.10, 25.10, puis suivantes ; la gamme a été renommée Centreon Infra Monitoring en 2025). Une édition libre est disponible, et l'édition commerciale est proposée gratuitement jusqu'à 100 hôtes sous le nom IT-100 ; vérifiez les conditions de licence en vigueur au moment de votre choix. Son vocabulaire, hérité de Nagios (hôtes, services, commandes, modèles d'hôtes et de services, collecteurs ou <em>pollers</em>), diffère de celui de Zabbix, mais les principes sont identiques.</p>
<h3>Les autres outils</h3>
<ul>
  <li><strong>Prometheus et Grafana</strong> : le couple de référence dans le monde des conteneurs et du cloud. Prometheus collecte des métriques exposées en HTTP par des <em>exporters</em> (par exemple <code>node_exporter</code>), Grafana les affiche (voir m14-c04). Excellent en métrologie, plus exigeant pour l'inventaire d'un parc classique.</li>
  <li><strong>Checkmk</strong> : dérivé de Nagios, avec une découverte automatique très efficace ; édition libre et éditions commerciales.</li>
  <li><strong>PRTG</strong> : commercial, sous Windows, très simple à prendre en main, facturé par nombre de capteurs.</li>
  <li><strong>LibreNMS</strong> : libre, spécialisé dans les équipements réseau en SNMP, avec découverte automatique de la topologie.</li>
  <li><strong>Uptime Kuma</strong> : libre et léger, pour surveiller la disponibilité de services web et superviser la supervision (voir m14-c01).</li>
</ul>
<table>
  <thead><tr><th>Critère</th><th>Zabbix</th><th>Centreon</th><th>Nagios Core</th><th>Prometheus + Grafana</th></tr></thead>
  <tbody>
    <tr><td>Licence</td><td>Libre (AGPL)</td><td>Édition libre et éditions commerciales</td><td>Libre (GPL), Nagios XI commercial</td><td>Libres</td></tr>
    <tr><td>Configuration</td><td>Interface web, modèles, API</td><td>Interface web, modèles</td><td>Fichiers texte</td><td>Fichiers YAML, interface Grafana</td></tr>
    <tr><td>Collecte</td><td>Agent, SNMP, HTTP, IPMI, scripts</td><td>Sondes (agent, SNMP, scripts)</td><td>Sondes</td><td>Exporters HTTP</td></tr>
    <tr><td>Points forts</td><td>Tout-en-un, découverte, proxy, communauté</td><td>Catalogue de sondes, éditeur français, support</td><td>Simplicité du modèle, héritage</td><td>Métrologie, conteneurs</td></tr>
    <tr><td>Points faibles</td><td>Courbe d'apprentissage, base à dimensionner</td><td>Fonctions avancées payantes</td><td>Interface datée, configuration manuelle</td><td>Inventaire et alerting à construire</td></tr>
  </tbody>
</table>
<div class="callout tip"><strong>Astuce de pro</strong><p>Le meilleur outil est celui que l'équipe saura maintenir. Pour une PME de 50 salariés sans spécialiste dédié, Zabbix ou l'édition gratuite de Centreon couvrent largement le besoin ; l'important est moins l'outil que la discipline : chaque nouvel équipement est ajouté le jour de sa mise en service, chaque alerte a une procédure, et les éléments non pris en charge sont traités. Profitez des entretiens d'embauche pour demander quel outil est utilisé : apprendre le second après le premier prend quelques jours.</p></div>

<h2>Conclusion</h2>
<p>Zabbix réunit dans un même outil la collecte (agents passifs sur le port 10050, actifs vers le port 10051, SNMP, HTTP, trappeurs), le stockage, l'évaluation des seuils et les actions. Son modèle de données se lit de haut en bas : des modèles liés à des hôtes, qui portent des éléments, sur lesquels s'évaluent des déclencheurs. Les bonnes pratiques de m14-c01 s'y traduisent directement : persistance avec <code>min()</code> ou <code>avg()</code>, hystérésis avec l'expression de rétablissement, contrôle de fraîcheur avec <code>nodata()</code>, dépendances contre les tempêtes d'alertes, chiffrement PSK des agents et SNMPv3 pour le réseau. Nagios a légué le format universel des sondes (codes 0 à 3 et données de performance), que Centreon et bien d'autres reprennent. Le chapitre suivant (m14-c04) traite de ce qui se passe après la détection : alertes, escalade, tableaux de bord et centralisation des journaux.</p>
`,
  resume: [
    "Zabbix comprend un serveur, une base de données, une interface web, des agents (agent historique et agent 2) et, facultativement, des proxys pour les sites distants.",
    "Agent passif : le serveur interroge le port TCP 10050 (paramètre Server) ; agent actif : l'agent envoie au port TCP 10051 (paramètre ServerActive), obligatoire pour les journaux.",
    "Zabbix 7.0 LTS est installé sur SRV-SUP01 depuis le dépôt officiel ; schéma importé depuis /usr/share/zabbix-sql-scripts/mysql/server.sql.gz ; mot de passe Admin à changer immédiatement.",
    "Hostname de l'agent identique au nom de l'hôte dans l'interface ; Server laissé à 127.0.0.1 est l'erreur la plus fréquente ; chiffrement par PSK propre à chaque hôte.",
    "zabbix_get teste un agent en ligne de commande depuis le serveur, comme snmpget pour SNMP, avant toute configuration dans l'interface.",
    "Chaîne de configuration : modèle → hôte → éléments → déclencheurs → événements et actions ; les macros adaptent les seuils, la découverte de bas niveau crée les éléments.",
    "Un élément non pris en charge équivaut à un état UNKNOWN : aucun déclencheur ne l'évalue, il faut le traiter.",
    "Déclencheurs : last(), min() et avg() sur une durée pour la persistance, nodata() pour la fraîcheur, expression de rétablissement pour l'hystérésis ; six gravités de non classé à désastre.",
    "Les dépendances de déclencheurs évitent les tempêtes d'alertes quand un routeur ou une liaison tombe.",
    "zabbix_sender envoie le code de sortie d'une sauvegarde vers un élément trappeur ; on alerte sur une valeur non nulle et sur l'absence de valeur depuis 26 h.",
    "Format Nagios des sondes : codes 0 OK, 1 WARNING, 2 CRITICAL, 3 UNKNOWN, et données de performance après la barre verticale.",
    "Centreon (éditeur français, moteur dérivé de Nagios, catalogue de sondes), Nagios Core, Prometheus et Grafana, Checkmk, PRTG, LibreNMS sont les principales alternatives."
  ],
  glossaire: [
    { terme: "Zabbix", definition: "Logiciel libre de supervision et de métrologie réunissant collecte, stockage, évaluation de seuils et alertes." },
    { terme: "Agent 2", definition: "Agent Zabbix écrit en Go, extensible par greffons, installé sur les machines supervisées." },
    { terme: "Vérification passive", definition: "Mode où le serveur Zabbix interroge l'agent sur le port TCP 10050." },
    { terme: "Vérification active", definition: "Mode où l'agent exécute ses vérifications et envoie les résultats au serveur sur le port TCP 10051." },
    { terme: "Proxy Zabbix", definition: "Relais qui collecte les données d'un site distant, les conserve en cas de coupure et les transmet au serveur." },
    { terme: "PSK", definition: "Pre-shared key : clé secrète partagée entre agent et serveur pour chiffrer et authentifier leurs échanges." },
    { terme: "Hôte (host)", definition: "Machine ou équipement déclaré dans l'outil de supervision, avec ses interfaces et ses groupes." },
    { terme: "Modèle (template)", definition: "Ensemble réutilisable d'éléments, de déclencheurs, de graphiques et de règles de découverte, lié aux hôtes." },
    { terme: "Élément (item)", definition: "Mesure collectée par Zabbix, définie par une clé, un type, un intervalle et une durée de conservation." },
    { terme: "Déclencheur (trigger)", definition: "Expression logique sur des éléments qui fait passer un problème à l'état PROBLÈME quand elle est vraie." },
    { terme: "Macro", definition: "Variable de Zabbix, comme un seuil, définie dans un modèle et redéfinissable sur un hôte." },
    { terme: "Découverte de bas niveau (LLD)", definition: "Mécanisme qui découvre automatiquement disques, interfaces ou services et crée les éléments correspondants." },
    { terme: "Dépendance de déclencheur", definition: "Lien qui supprime la notification d'un problème tant qu'un problème dont il dépend est actif." },
    { terme: "Trappeur (trapper)", definition: "Type d'élément Zabbix qui reçoit des valeurs envoyées de l'extérieur, par exemple par zabbix_sender." },
    { terme: "zabbix_get", definition: "Outil en ligne de commande qui interroge un agent Zabbix pour une clé donnée, utilisé pour les tests." },
    { terme: "Sonde (plugin)", definition: "Programme de vérification au format Nagios qui affiche un texte et renvoie un code de 0 (OK) à 3 (UNKNOWN)." },
    { terme: "Données de performance", definition: "Valeurs numériques ajoutées après une barre verticale dans la sortie d'une sonde, stockées pour tracer des courbes." },
    { terme: "Centreon", definition: "Solution de supervision d'un éditeur français, à moteur dérivé de Nagios, avec édition libre et éditions commerciales." }
  ],
  videos: [
    { type: "recherche", titre: "installer Zabbix 7.0 Debian tutoriel", detail: "Installation du serveur, de la base et de l'interface web, puis ajout d'un premier hôte." },
    { type: "recherche", titre: "Zabbix agent 2 PSK chiffrement", detail: "Configurer le chiffrement par clé prépartagée entre l'agent et le serveur." },
    { type: "recherche", titre: "Zabbix déclencheur dépendance tutoriel", detail: "Écrire des expressions de déclencheurs et configurer des dépendances." },
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels en français sur Zabbix et Centreon, de l'installation à la supervision Windows et réseau." },
    { type: "recherche", titre: "Centreon installation supervision tutoriel", detail: "Découvrir l'interface de Centreon, ses modèles et ses connecteurs de supervision." },
    { type: "chaine", titre: "Xavki", detail: "Vidéos francophones sur la supervision et la métrologie, notamment Prometheus et Grafana." }
  ]
});

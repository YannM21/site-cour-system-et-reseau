COURSE.registerExos({
  id: "m14-c02",
  exercices: [
    {
      titre: "Lire une réponse SNMP sans fichiers MIB",
      niveau: 1,
      enonce: `
<p>SW-SIE-01 (adresse d'administration 10.10.99.1) a été configuré en SNMPv3 comme RT-SIE-01 dans le cours. Depuis SRV-SUP01, sur lequel les fichiers MIB ne sont pas installés, vous obtenez les réponses suivantes (exemple représentatif, phrases secrètes masquées). L'OID <code>1.3.6.1.2.1.2.2.1.2</code> est <code>ifDescr</code>, la description de chaque interface.</p>
<pre class="terminal">$ snmpwalk -v3 -l authPriv -u sup-zabbix -a SHA -A '&lt;phrase-auth&gt;' -x AES -X '&lt;phrase-chiffrement&gt;' 10.10.99.1 1.3.6.1.2.1.2.2.1.2
iso.3.6.1.2.1.2.2.1.2.1 = STRING: "Vlan1"
iso.3.6.1.2.1.2.2.1.2.99 = STRING: "Vlan99"
iso.3.6.1.2.1.2.2.1.2.10001 = STRING: "FastEthernet0/1"
iso.3.6.1.2.1.2.2.1.2.10002 = STRING: "FastEthernet0/2"
iso.3.6.1.2.1.2.2.1.2.10101 = STRING: "GigabitEthernet0/1"
iso.3.6.1.2.1.2.2.1.2.10102 = STRING: "GigabitEthernet0/2"
$ snmpwalk -v3 -l authPriv -u sup-zabbix -a SHA -A '&lt;phrase-auth&gt;' -x AES -X '&lt;phrase-chiffrement&gt;' 10.10.99.1 1.3.6.1.2.1.2.2.1.8
iso.3.6.1.2.1.2.2.1.8.1 = INTEGER: 2
iso.3.6.1.2.1.2.2.1.8.99 = INTEGER: 1
iso.3.6.1.2.1.2.2.1.8.10001 = INTEGER: 1
iso.3.6.1.2.1.2.2.1.8.10002 = INTEGER: 2
iso.3.6.1.2.1.2.2.1.8.10101 = INTEGER: 2
iso.3.6.1.2.1.2.2.1.8.10102 = INTEGER: 1
$ snmpget -v3 -l authPriv -u sup-zabbix -a SHA -A '&lt;phrase-auth&gt;' -x AES -X '&lt;phrase-chiffrement&gt;' 10.10.99.1 1.3.6.1.2.1.1.3.0
iso.3.6.1.2.1.1.3.0 = Timeticks: (123456789) 14 days, 6:56:07.89</pre>
<ol>
  <li>Quel objet de la MIB la deuxième commande parcourt-elle ? Que signifient les valeurs 1 et 2 ?</li>
  <li>Quelles interfaces sont hors service ? Sachant que Gi0/1 est le lien montant vers SW-SIE-02 et que Fa0/2 dessert un poste de travail, lesquelles justifient une alerte ?</li>
  <li>Que mesure la troisième commande, pourquoi son OID se termine-t-il par <code>.0</code>, et quelle durée représente la valeur 123 456 789 ?</li>
  <li>Pourquoi ne voit-on que des numéros (<code>iso.3.6.1…</code>) et non des noms comme <code>IF-MIB::ifOperStatus</code> ?</li>
</ol>`,
      correction: `
<ol>
  <li>L'OID <code>1.3.6.1.2.1.2.2.1.8</code> est <code>ifOperStatus</code>, l'état opérationnel des interfaces, dans la table <code>ifTable</code> de la branche <code>mib-2</code>. C'est un objet de table : le dernier nombre est l'index de l'interface (<em>ifIndex</em>). La valeur <strong>1 signifie up</strong>, <strong>2 signifie down</strong>.</li>
  <li>On rapproche les deux parcours par l'index : 1 = Vlan1 (down), 10002 = FastEthernet0/2 (down), 10101 = GigabitEthernet0/1 (down). Le reste est up.
    <ul>
      <li><strong>GigabitEthernet0/1 down : alerte critique</strong>. C'est le lien montant vers SW-SIE-02 : tous les équipements raccordés à SW-SIE-02 sont isolés.</li>
      <li>FastEthernet0/2 down : un poste éteint ou débranché, situation normale ; on ne déclenche pas d'alerte sur les ports d'accès des postes.</li>
      <li>Vlan1 down : l'interface du VLAN 1 n'est pas utilisée (l'administration passe par le VLAN 99) : normal.</li>
    </ul>
    Remarquez que l'index n'est pas le nom de l'interface : il faut toujours passer par <code>ifDescr</code> (ou <code>ifName</code>) pour savoir de quel port il s'agit.</li>
  <li><code>1.3.6.1.2.1.1.3.0</code> est <code>sysUpTime</code>, le temps écoulé depuis le démarrage de l'agent. C'est un objet <strong>scalaire</strong> (une seule valeur), d'où le suffixe <code>.0</code>. Les <em>timeticks</em> sont des centièmes de seconde : 123 456 789 / 100 = 1 234 567,89 s = 14 jours (1 209 600 s) + 24 967,89 s = 6 h + 56 min + 7,89 s. La traduction affichée par l'outil, « 14 days, 6:56:07.89 », le confirme. Une valeur qui revient soudain près de zéro signale un redémarrage.</li>
  <li>Les fichiers MIB, qui associent les numéros aux noms, ne sont pas installés sur le gestionnaire. Sur Debian, certains sont distribués par le paquet <code>snmp-mibs-downloader</code> de la section <em>non-free</em>. Les valeurs sont justes ; seule la lisibilité en souffre.</li>
</ol>`
    },
    {
      titre: "Décoder et calculer des priorités syslog",
      niveau: 1,
      enonce: `
<p>Rappel : PRI = facilité × 8 + gravité ; facilités 0 kern, 1 user, 2 mail, 3 daemon, 4 auth, 9 cron, 10 authpriv, 16 à 23 local0 à local7.</p>
<ol>
  <li>Décodez (facilité, gravité) les priorités suivantes, relevées dans des messages reçus par SRV-SUP01 : <code>&lt;187&gt;</code>, <code>&lt;38&gt;</code>, <code>&lt;86&gt;</code>, <code>&lt;165&gt;</code>, <code>&lt;30&gt;</code>.</li>
  <li>Calculez la priorité d'une erreur de la facilité cron, puis celle d'un message Cisco de gravité 5 (notification) émis en facilité par défaut.</li>
  <li>RT-SIE-01 est configuré avec <code>logging trap warnings</code>. Parmi les messages suivants, lesquels sont envoyés à SRV-SUP01 ? Lesquels restent visibles dans <code>show logging</code> avec <code>logging buffered 64000 informational</code> ?
    <ul>
      <li><code>%LINK-3-UPDOWN: Interface GigabitEthernet0/1, changed state to down</code></li>
      <li><code>%LINEPROTO-5-UPDOWN: Line protocol on Interface GigabitEthernet0/1, changed state to down</code></li>
      <li><code>%SYS-5-CONFIG_I: Configured from console by adm.dupont on vty0</code></li>
    </ul>
  </li>
  <li>Le responsable trouve que <code>warnings</code> fait perdre des informations utiles. Quel niveau rétablissez-vous et pourquoi pas <code>debugging</code> ?</li>
</ol>`,
      correction: `
<ol>
  <li>On divise par 8 : le quotient est la facilité, le reste la gravité.
    <ul>
      <li><code>&lt;187&gt;</code> : 187 = 23 × 8 + 3 → <strong>local7, erreur (3)</strong> : un message Cisco, par exemple une interface tombée ;</li>
      <li><code>&lt;38&gt;</code> : 38 = 4 × 8 + 6 → <strong>auth, information (6)</strong> ;</li>
      <li><code>&lt;86&gt;</code> : 86 = 10 × 8 + 6 → <strong>authpriv, information (6)</strong>, typiquement une ouverture de session SSH ou un usage de sudo ;</li>
      <li><code>&lt;165&gt;</code> : 165 = 20 × 8 + 5 → <strong>local4, notification (5)</strong> (local0 = 16, donc local4 = 20) ;</li>
      <li><code>&lt;30&gt;</code> : 30 = 3 × 8 + 6 → <strong>daemon, information (6)</strong>, le message d'un service.</li>
    </ul>
  </li>
  <li>cron, erreur : 9 × 8 + 3 = <strong>75</strong>. Cisco émet par défaut en local7 (23) : 23 × 8 + 5 = <strong>189</strong>.</li>
  <li><code>logging trap warnings</code> envoie les gravités <strong>0 à 4</strong> (plus le chiffre est petit, plus c'est grave). Seul <code>%LINK-3-UPDOWN</code> (gravité 3) part vers SRV-SUP01. <code>%LINEPROTO-5-UPDOWN</code> et <code>%SYS-5-CONFIG_I</code> (gravité 5) ne sont pas envoyés. Les trois restent dans le tampon local, réglé à <code>informational</code> (0 à 6), mais ce tampon est vidé au redémarrage.</li>
  <li>On rétablit <code>logging trap informational</code>, la valeur par défaut : les gravités 0 à 6, qui incluent les changements de configuration (<code>%SYS-5-CONFIG_I</code>, précieux pour savoir qui a modifié quoi et quand) et les changements d'état des protocoles. <code>debugging</code> (7) enverrait les traces de diagnostic et inonderait le serveur de collecte.</li>
</ol>`
    },
    {
      titre: "Sécuriser SNMP après un audit",
      niveau: 2,
      enonce: `
<p>Un audit relève la configuration suivante sur SW-SIE-02 (10.10.99.2) et sur l'onduleur de la salle serveur, qui ne gère que SNMPv2c :</p>
<pre><code class="lang-cisco">SW-SIE-02# show running-config | include snmp
snmp-server community public RO
snmp-server community private RW
snmp-server host 10.10.10.40 version 2c public</code></pre>
<ol>
  <li>Énumérez les risques de cette configuration.</li>
  <li>Écrivez les commandes qui suppriment l'existant et configurent sur SW-SIE-02 un accès SNMPv3 en lecture seule, de niveau authPriv, limité à SRV-SUP01, avec l'utilisateur <code>sup-zabbix</code> et l'envoi des traps de changement d'état des liens.</li>
  <li>Comment vérifiez-vous que l'utilisateur existe, puisqu'il n'apparaît pas dans <code>show running-config</code> ?</li>
  <li>Quelles mesures appliquez-vous à l'onduleur, qui ne connaît que SNMPv2c ?</li>
</ol>`,
      correction: `
<ol>
  <li>Risques :
    <ul>
      <li>les communautés <code>public</code> et <code>private</code> sont les valeurs par défaut, les premières essayées par tout outil d'attaque ;</li>
      <li>en v2c, la communauté circule <strong>en clair</strong> dans chaque paquet : une capture suffit à la lire ;</li>
      <li><code>private</code> est en lecture-écriture (RW) : sur certains équipements, elle permet de modifier ou de télécharger la configuration complète ;</li>
      <li>aucune ACL : n'importe quelle machine du réseau peut interroger le commutateur et lire la topologie, les adresses, les logiciels.</li>
    </ul>
  </li>
  <li>Configuration :
<pre><code class="lang-cisco">SW-SIE-02(config)# no snmp-server community public
SW-SIE-02(config)# no snmp-server community private
SW-SIE-02(config)# no snmp-server host 10.10.10.40 version 2c public
SW-SIE-02(config)# ip access-list standard ACL-SUPERVISION
SW-SIE-02(config-std-nacl)# permit host 10.10.10.40
SW-SIE-02(config-std-nacl)# exit
SW-SIE-02(config)# snmp-server view VUE-LECTURE iso included
SW-SIE-02(config)# snmp-server group GRP-SUPERVISION v3 priv read VUE-LECTURE access ACL-SUPERVISION
SW-SIE-02(config)# snmp-server user sup-zabbix GRP-SUPERVISION v3 auth sha &lt;phrase-auth&gt; priv aes 128 &lt;phrase-chiffrement&gt;
SW-SIE-02(config)# snmp-server host 10.10.10.40 version 3 priv sup-zabbix
SW-SIE-02(config)# snmp-server enable traps snmp linkdown linkup coldstart warmstart
SW-SIE-02(config)# end
SW-SIE-02# copy running-config startup-config</code></pre>
    Le groupe impose <code>priv</code> (authPriv), n'accorde qu'une vue en lecture et n'accepte que les gestionnaires de l'ACL. Les deux phrases secrètes sont différentes, robustes, d'au moins 8 caractères, et rangées dans le gestionnaire de mots de passe de l'équipe. Si l'IOS du commutateur propose SHA-2 ou AES 256 (<code>snmp-server user ?</code>), on les préfère.</li>
  <li><code>show snmp user</code> affiche l'utilisateur, son groupe et ses algorithmes. On valide ensuite l'accès réel depuis SRV-SUP01 avec <code>snmpget -v3 -l authPriv …</code> sur <code>1.3.6.1.2.1.1.3.0</code>, et l'on vérifie qu'une requête v2c avec <code>public</code> n'obtient plus de réponse.</li>
  <li>Pour l'onduleur : une communauté <strong>longue et unique</strong>, jamais <code>public</code> ; <strong>lecture seule</strong> ; accès limité à l'adresse 10.10.10.40 si l'équipement le permet ; interface d'administration placée dans le VLAN 99 et ports UDP 161 et 162 filtrés hors de ce VLAN. On inscrit son remplacement ou l'achat d'une carte réseau compatible SNMPv3 au plan de renouvellement.</li>
</ol>`
    },
    {
      titre: "Diagnostiquer un agent net-snmp muet",
      niveau: 2,
      enonce: `
<p>Vous venez d'installer <code>snmpd</code> sur SRV-LNX01 (10.10.10.30) et d'ajouter la ligne <code>rouser sup-zabbix authpriv</code>. Depuis SRV-SUP01, trois tentatives successives donnent (exemples représentatifs) :</p>
<pre class="terminal">$ snmpget -v3 -l authPriv -u sup-zabbix -a SHA -A '&lt;phrase-auth&gt;' -x AES -X '&lt;phrase-chiffrement&gt;' 10.10.10.30 1.3.6.1.2.1.1.5.0
Timeout: No Response from 10.10.10.30.</pre>
<p>Sur SRV-LNX01, vous lancez :</p>
<pre class="terminal">$ sudo ss -ulnp | grep 161
UNCONN 0      0          127.0.0.1:161        0.0.0.0:*    users:(("snmpd",pid=812,fd=6))</pre>
<p>Après correction, deuxième tentative :</p>
<pre class="terminal">snmpget: Unknown user name</pre>
<p>Après une nouvelle correction, troisième tentative :</p>
<pre class="terminal">snmpget: Authentication failure (incorrect password, community or key)</pre>
<ol>
  <li>Expliquez chaque message et la correction à apporter, dans l'ordre.</li>
  <li>Écrivez les commandes de la deuxième correction.</li>
  <li>Quelle vérification ajoutez-vous pour ne pas avoir ouvert l'agent à tout le réseau ?</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li><strong>Timeout</strong> : aucune réponse, donc un problème de <strong>réseau, de pare-feu, d'ACL ou d'adresse d'écoute</strong>, pas d'identifiants. La sortie de <code>ss</code> le confirme : snmpd n'écoute que sur <code>127.0.0.1</code>, la valeur par défaut. Correction : ligne <code>agentaddress udp:10.10.10.30:161</code> dans <code>/etc/snmp/snmpd.conf</code>, puis <code>sudo systemctl restart snmpd</code>. Si le délai persiste, vérifier ensuite le pare-feu local du serveur.</li>
      <li><strong>Unknown user name</strong> : l'agent répond, le réseau est bon, mais il ne connaît pas l'utilisateur. La ligne <code>rouser</code> donne des droits à un utilisateur qui n'a jamais été <strong>créé</strong> : il manque la ligne <code>createUser</code> dans le fichier de persistance.</li>
      <li><strong>Authentication failure</strong> : l'utilisateur existe, mais la phrase d'authentification saisie ne correspond pas à celle de <code>createUser</code> (faute de frappe, ou guillemets mal placés). Correction : refaire la création avec la bonne phrase, ou corriger la commande côté SRV-SUP01.</li>
    </ul>
  </li>
  <li>L'utilisateur se crée <strong>service arrêté</strong>, sinon snmpd réécrit son fichier de persistance à l'arrêt et la ligne ajoutée est perdue :
<pre><code class="lang-bash">sudo systemctl stop snmpd
echo 'createUser sup-zabbix SHA "&lt;phrase-auth&gt;" AES "&lt;phrase-chiffrement&gt;"' | sudo tee -a /var/lib/snmp/snmpd.conf
sudo systemctl start snmpd</code></pre>
    Au démarrage, snmpd remplace la ligne par une clé dérivée et efface la phrase en clair.</li>
  <li>Vérifier que les lignes <code>rocommunity</code> par défaut restent commentées (aucun accès v1 ou v2c), puis tester depuis SRV-SUP01 qu'une requête <code>snmpget -v2c -c public 10.10.10.30 1.3.6.1.2.1.1.5.0</code> n'obtient aucune réponse. Enfin, n'ouvrir le port UDP 161 du pare-feu local qu'à 10.10.10.40.</li>
</ol>
<p>La démarche est celle du cours : tester en ligne de commande depuis le serveur de supervision avant de configurer l'outil, et lire le message pour savoir si l'on cherche du côté du réseau (délai dépassé) ou des identifiants.</p>`
    },
    {
      titre: "Compteurs 32 bits et calcul de débit",
      niveau: 2,
      enonce: `
<p>Vous voulez mesurer le débit entrant de l'interface GigabitEthernet0/1 de RT-SIE-01 (index 2), interrogée toutes les 5 minutes.</p>
<ol>
  <li>Un compteur 32 bits revient à zéro après 2<sup>32</sup> octets. Calculez le temps qu'il met à revenir à zéro sur un lien saturé à 1 Gbit/s, à 100 Mbit/s et à 300 Mbit/s.</li>
  <li>Deux lectures successives de <code>ifHCInOctets.2</code>, à 300 secondes d'intervalle, donnent 7 181 277 390 puis 18 431 277 390. Calculez le débit moyen entrant en Mbit/s.</li>
  <li>Pourquoi le même calcul sur <code>ifInOctets.2</code> donnerait-il un résultat faux ? Quelle version de SNMP faut-il au minimum pour lire <code>ifHCInOctets</code> ?</li>
</ol>`,
      correction: `
<ol>
  <li>2<sup>32</sup> = 4 294 967 296 octets, soit 34 359 738 368 bits.
    <ul>
      <li>à 1 Gbit/s : 34 359 738 368 / 10<sup>9</sup> ≈ <strong>34,4 secondes</strong> (le « moins de 35 secondes » du cours) ;</li>
      <li>à 100 Mbit/s : ≈ <strong>343,6 secondes</strong>, soit environ 5 min 44 s ;</li>
      <li>à 300 Mbit/s : ≈ <strong>114,5 secondes</strong>.</li>
    </ul>
  </li>
  <li>Différence : 18 431 277 390 − 7 181 277 390 = 11 250 000 000 octets en 300 s. Débit : 11 250 000 000 × 8 / 300 = 300 000 000 bit/s, soit <strong>300 Mbit/s</strong>. C'est ainsi que l'outil de supervision calcule un débit : différence entre deux lectures d'un compteur, divisée par l'intervalle.</li>
  <li>À 300 Mbit/s, le compteur 32 bits revient à zéro toutes les 114,5 secondes : entre deux lectures espacées de 300 secondes, il a fait <strong>deux tours complets et une partie d'un troisième</strong>. La différence observée ne représente plus que le reste après ces retours à zéro, et l'outil ne peut pas savoir combien de tours ont eu lieu : le débit calculé est faux, et largement sous-estimé. Les compteurs 64 bits de la <code>ifMIB</code> (<code>ifHCInOctets</code>, <code>ifHCOutOctets</code>) ne reviennent à zéro qu'au bout de plusieurs milliers d'années à 1 Gbit/s. Ils exigent <strong>SNMPv2c au minimum</strong> (SNMPv1 ne connaît que les compteurs 32 bits) ; en pratique, on les lit en SNMPv3.</li>
</ol>`
    },
    {
      titre: "Concevoir la collecte des journaux du siège",
      niveau: 3,
      enonce: `
<p>Le responsable informatique vous confie la centralisation des journaux sur SRV-SUP01 (10.10.10.40, Debian 13, rsyslog non encore installé). Exigences :</p>
<ul>
  <li>SW-SIE-01 envoie ses journaux de gravité 0 à 6, horodatés à la milliseconde avec l'année et le fuseau horaire, depuis son adresse d'administration (interface <code>Vlan99</code>, 10.10.99.1), et conserve une copie locale ;</li>
  <li>SRV-LNX01 relaie tous ses journaux en TCP sans rien perdre pendant une coupure de SRV-SUP01, et ses journaux journald doivent survivre à un redémarrage, dans la limite de 2 Go ;</li>
  <li>sur SRV-SUP01, un fichier par machine et par jour sous <code>/var/log/distant</code>, sans mélanger ces messages avec les journaux locaux ;</li>
  <li>les événements de sécurité de SRV-DC01 doivent être centralisés sur un collecteur Windows (SRV-FIC01 dans le laboratoire).</li>
</ul>
<ol>
  <li>Écrivez la configuration de SW-SIE-01 (NTP sur les deux contrôleurs de domaine compris).</li>
  <li>Écrivez les fichiers rsyslog de SRV-SUP01 et de SRV-LNX01, et le réglage journald de SRV-LNX01, avec les commandes de vérification.</li>
  <li>Décrivez la mise en place du transfert d'événements pour SRV-DC01, et la vérification à faire si aucun événement de création de compte n'arrive.</li>
  <li>Citez trois erreurs qui rendraient cette collecte inutilisable ou dangereuse.</li>
</ol>`,
      correction: `
<p><strong>1. SW-SIE-01</strong></p>
<pre><code class="lang-cisco">SW-SIE-01(config)# clock timezone CET 1 0
SW-SIE-01(config)# clock summer-time CEST recurring last Sun Mar 2:00 last Sun Oct 3:00
SW-SIE-01(config)# ntp server 10.10.10.10
SW-SIE-01(config)# ntp server 10.10.10.11
SW-SIE-01(config)# service timestamps log datetime msec localtime show-timezone year
SW-SIE-01(config)# service sequence-numbers
SW-SIE-01(config)# logging buffered 64000 informational
SW-SIE-01(config)# logging source-interface Vlan99
SW-SIE-01(config)# logging host 10.10.10.40
SW-SIE-01(config)# logging trap informational
SW-SIE-01(config)# end
SW-SIE-01# copy running-config startup-config
SW-SIE-01# show logging | include Trap|Logging to</code></pre>
<p>Sur un commutateur, l'interface d'administration est l'interface VLAN <code>Vlan99</code>. <code>logging trap informational</code> correspond aux gravités 0 à 6 ; le tampon local garde une copie consultable si le serveur est injoignable.</p>
<p><strong>2. rsyslog et journald</strong></p>
<p>Sur SRV-SUP01 :</p>
<pre><code class="lang-bash">sudo apt install rsyslog
sudo mkdir -p /var/log/distant</code></pre>
<p>Fichier <code>/etc/rsyslog.d/10-reception.conf</code> :</p>
<pre><code class="lang-text">module(load="imudp")
input(type="imudp" port="514")
module(load="imtcp")
input(type="imtcp" port="514")

template(name="ParMachine" type="string"
         string="/var/log/distant/%HOSTNAME%/%$YEAR%-%$MONTH%-%$DAY%.log")

if $fromhost-ip != "127.0.0.1" then {
    action(type="omfile" dynaFile="ParMachine")
    stop
}</code></pre>
<pre><code class="lang-bash">sudo rsyslogd -N1
sudo systemctl restart rsyslog
sudo ss -tulnp | grep 514</code></pre>
<p>Sur SRV-LNX01, après <code>sudo apt install rsyslog</code> (absent par défaut depuis Debian 12), fichier <code>/etc/rsyslog.d/90-vers-sup01.conf</code> :</p>
<pre><code class="lang-text">*.* action(type="omfwd" target="10.10.10.40" port="514" protocol="tcp"
           queue.type="LinkedList" queue.filename="vers_sup01"
           queue.saveOnShutdown="on" action.resumeRetryCount="-1")</code></pre>
<p>La file d'attente sur disque (<code>queue.filename</code>), conservée à l'arrêt, et les tentatives illimitées (<code>-1</code>) évitent toute perte pendant une coupure. Fichier <code>/etc/systemd/journald.conf.d/persistance.conf</code> :</p>
<pre><code class="lang-text">[Journal]
Storage=persistent
SystemMaxUse=2G</code></pre>
<pre><code class="lang-bash">sudo rsyslogd -N1 &amp;&amp; sudo systemctl restart rsyslog
sudo systemctl restart systemd-journald
journalctl --disk-usage
logger --server 10.10.10.40 --port 514 --tcp --rfc5424 "Test de collecte depuis SRV-LNX01"
# puis, sur SRV-SUP01 :
sudo tail -n 3 /var/log/distant/SRV-LNX01/$(date +%Y-%m-%d).log</code></pre>
<p><strong>3. WEF pour SRV-DC01</strong> : sur SRV-FIC01, activer le collecteur avec <code>wecutil qc</code> ; par GPO appliquée aux contrôleurs de domaine, renseigner « Configurer le gestionnaire d'abonnements cible » avec l'adresse du collecteur et ajouter le compte Service réseau au groupe « Lecteurs des journaux d'événements » (sinon le journal Sécurité n'est pas lisible par le transfert) ; vérifier que WinRM (port 5985) est actif ; créer sur le collecteur un abonnement initié par la source, ciblant le groupe des contrôleurs de domaine, avec une requête limitée aux identifiants utiles. Les événements arrivent dans le journal <em>Événements transférés</em> (ForwardedEvents). Si aucune création de compte n'arrive, vérifier d'abord que l'événement est <strong>produit</strong> : <code>auditpol /get /category:*</code> sur SRV-DC01 doit montrer l'audit de la gestion des comptes d'utilisateurs activé par la stratégie d'audit avancée.</p>
<p><strong>4. Trois erreurs à éviter</strong> :</p>
<ul>
  <li><strong>des horloges non synchronisées</strong> : sans NTP commun, la corrélation entre le commutateur, le serveur et le contrôleur de domaine devient trompeuse ;</li>
  <li><strong>un port 514 ouvert à tous</strong> : syslog en UDP n'authentifie pas l'émetteur ; n'importe quelle machine pourrait remplir le disque ou injecter de faux messages. On limite l'accès aux réseaux 10.10.0.0/16 et 10.20.0.0/16 dans le pare-feu de SRV-SUP01 ;</li>
  <li><strong>oublier <code>stop</code></strong> : les messages distants seraient aussi écrits dans les fichiers locaux du serveur, mêlés à ses propres journaux. On peut citer aussi : envoyer en <code>debugging</code>, ou un journal Sécurité trop petit qui s'écrase avant d'être transféré.</li>
</ul>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Sur quel port un agent SNMP attend-il les requêtes du gestionnaire ?", choix: ["TCP 161", "UDP 162", "UDP 161", "UDP 514"], bonne: 2, explication: "L'agent écoute sur UDP 161. Le gestionnaire reçoit les traps et informs sur UDP 162. UDP 514 est le port de syslog, et SNMP n'utilise pas TCP dans ce rôle." },
      { q: "Quelle est la différence entre un TRAP et un INFORM ?", choix: ["L'INFORM est acquitté par le gestionnaire et renvoyé tant qu'il ne l'est pas", "Le TRAP est chiffré, l'INFORM circule en clair", "Le TRAP est envoyé par le gestionnaire à l'agent pour lui demander une valeur", "Il n'y en a aucune : ce sont deux noms pour la même notification"], bonne: 0, explication: "Les deux sont des notifications de l'agent vers le gestionnaire. Le TRAP part sans accusé de réception et peut se perdre (UDP) ; l'INFORM, apparu en v2c, est acquitté et renvoyé jusqu'à acquittement. Le chiffrement dépend de la version (v3 authPriv), pas du type de notification." },
      { q: "Quel OID désigne la branche des MIB propriétaires des constructeurs ?", choix: ["1.3.6.1.2.1", "1.3.6.1.4.1", "1.3.6.1.2.1.1.3.0", "1.3.6.1.2.1.31"], bonne: 1, explication: "1.3.6.1.4.1 est enterprises, sous laquelle chaque constructeur a son numéro (9 pour Cisco). 1.3.6.1.2.1 est mib-2 (objets normalisés), 1.3.6.1.2.1.1.3.0 est sysUpTime et 1.3.6.1.2.1.31 est la ifMIB." },
      { q: "Quel niveau de sécurité SNMPv3 faut-il exiger sur les équipements de Transports Durand ?", choix: ["noAuthNoPriv", "authNoPriv", "authPriv", "community RO"], bonne: 2, explication: "authPriv impose l'authentification et le chiffrement des messages. noAuthNoPriv n'apporte rien par rapport à v2c, authNoPriv laisse le contenu lisible, et la communauté appartient à v1 et v2c." },
      { q: "Depuis SRV-SUP01, snmpget vers un commutateur répond « Timeout: No Response ». Que vérifiez-vous en premier ?", choix: ["La longueur de la phrase de chiffrement de l'utilisateur", "Le réseau : routage, ACL, pare-feu, adresse d'écoute", "La présence des fichiers MIB sur le serveur de supervision", "Le niveau logging trap du commutateur"], bonne: 1, explication: "Un délai dépassé signifie qu'aucune réponse n'est revenue : problème de réseau, de filtrage ou d'adresse d'écoute. Une erreur d'identifiants produit un message explicite (Unknown user name, Authentication failure). Les fichiers MIB ne changent que l'affichage, et logging trap concerne syslog." },
      { q: "Pour mesurer le débit d'un lien à 1 Gbit/s interrogé toutes les 5 minutes, quel compteur lisez-vous ?", choix: ["ifInOctets, sur 32 bits", "ifOperStatus", "sysUpTime, converti en secondes", "ifHCInOctets, sur 64 bits"], bonne: 3, explication: "Un compteur 32 bits revient à zéro en moins de 35 secondes sur un lien à 1 Gbit/s saturé : entre deux lectures espacées de 5 minutes, le calcul serait faux. ifHCInOctets (ifMIB, à partir de v2c) ne déborde pas en pratique. ifOperStatus est l'état de l'interface, sysUpTime le temps depuis le démarrage." },
      { q: "Un message Cisco émis en facilité local7 (23) avec la gravité 4 (warning) porte quelle priorité PRI ?", choix: ["<188>", "<27>", "<184>", "<92>"], bonne: 0, explication: "PRI = facilité × 8 + gravité = 23 × 8 + 4 = 188. 184 serait la gravité 0, 27 correspond à daemon (3) avec la gravité 3, et 92 ne correspond pas à local7." },
      { q: "Quelles gravités syslog un routeur configuré avec « logging trap informational » envoie-t-il au serveur ?", choix: ["Uniquement la gravité 6", "Les gravités 6 et 7", "Les gravités 0 à 6", "Les gravités 0 à 4"], bonne: 2, explication: "Le niveau indiqué et tous les niveaux plus graves sont envoyés : informational (6) inclut 0 à 6. Le débogage (7) est exclu ; 0 à 4 correspond au niveau warnings." },
      { q: "Sur une installation neuve de Debian 13, un technicien ne trouve pas /var/log/syslog. Pourquoi ?", choix: ["Le fichier a été renommé /var/log/messages comme sur les anciennes distributions", "journald est désactivé par défaut", "Le disque est plein", "rsyslog n'est plus installé par défaut depuis Debian 12"], bonne: 3, explication: "Depuis Debian 12, journald suffit par défaut et rsyslog n'est pas installé : /var/log/syslog n'existe plus. On consulte journalctl, ou l'on installe rsyslog quand il faut recevoir ou relayer des journaux." },
      { q: "Dans la configuration rsyslog de SRV-SUP01, à quoi sert le mot-clé stop placé après l'écriture des messages distants ?", choix: ["À arrêter le service rsyslog une fois tous les messages écrits", "À ne pas écrire aussi ces messages dans les fichiers locaux", "À couper la réception UDP quand le disque est plein", "À supprimer les messages de gravité 7"], bonne: 1, explication: "stop interrompt le traitement du message : une fois rangé dans le fichier de sa machine, il ne passe plus par les règles suivantes, qui l'écriraient dans les journaux locaux de SRV-SUP01. Il n'arrête pas le service et ne filtre aucune gravité." },
      { q: "Dans une documentation ancienne, vous lisez la ligne « *.* @@10.10.10.40:514 ». Que fait-elle ?", choix: ["Elle reçoit les messages de 10.10.10.40", "Elle relaie tous les messages vers 10.10.10.40 en UDP", "Elle relaie tous les messages vers 10.10.10.40 en TCP", "Elle relaie vers 10.10.10.40 en TLS"], bonne: 2, explication: "Dans l'ancienne syntaxe de rsyslog, deux arobases désignent TCP et une seule UDP ; *.* sélectionne toutes les facilités et gravités. La réception se configure avec imudp et imtcp, et TLS demande un pilote dédié." },
      { q: "Quel réglage de journald conserve les journaux après un redémarrage de SRV-LNX01 ?", choix: ["SystemMaxUse=2G", "ForwardToSyslog=yes", "Storage=persistent", "MaxRetentionSec=1"], bonne: 2, explication: "Storage=persistent écrit les journaux sur disque, dans /var/log/journal. SystemMaxUse limite la place occupée, ForwardToSyslog transmet les messages à un service syslog local ; aucun des deux ne rend à lui seul les journaux persistants." },
      { q: "L'abonnement WEF du collecteur reçoit le journal Système de SRV-DC01, mais rien du journal Sécurité. Quelle est la cause la plus probable ?", choix: ["Le compte Service réseau ne peut pas lire le journal Sécurité", "WinRM utilise le port 5986 au lieu de 5985", "Le collecteur est un serveur membre et non un contrôleur de domaine", "rsyslog n'est pas installé sur le collecteur"], bonne: 0, explication: "Le transfert est exécuté par le compte Service réseau, qui doit pouvoir lire le journal Sécurité : on l'ajoute par GPO au groupe Lecteurs des journaux d'événements. Le journal Système arrive, donc WinRM fonctionne ; un collecteur doit justement être un serveur membre, et rsyslog n'a pas de rôle dans WEF." },
      { q: "Les événements de création de comptes n'arrivent jamais sur le collecteur, alors que les ouvertures de session arrivent. Que vérifiez-vous sur le contrôleur de domaine ?", choix: ["La taille maximale du journal ForwardedEvents sur le collecteur", "La stratégie d'audit effective avec auditpol /get /category:*", "Le service snmpd", "Le paramètre Storage de journald"], bonne: 1, explication: "Un journal centralisé ne reçoit que ce qui est produit : la gestion des comptes n'est journalisée que si la stratégie d'audit avancée l'active. auditpol affiche la stratégie effective. snmpd et journald concernent Linux, et un journal trop petit ne ferait pas disparaître une catégorie entière." }
    ]
  },
  tp: {
    titre: "Interroger un agent SNMPv3 et centraliser des journaux avec rsyslog",
    duree: "2 h",
    objectif: "Configurer un agent net-snmp en SNMPv3 authPriv sur SRV-LNX01, l'interroger depuis SRV-SUP01 en provoquant et en interprétant les erreurs courantes, puis mettre en place la réception rsyslog sur SRV-SUP01 et le relais fiable des journaux de SRV-LNX01, file d'attente comprise.",
    materiel: [
      "VirtualBox 7 (ou Hyper-V) avec deux VM Debian 13 sans interface graphique (1 Go de mémoire et 10 Go de disque chacune suffisent) : SRV-SUP01 et SRV-LNX01",
      "Sur chaque VM, une carte NAT pour installer les paquets et une carte sur le réseau interne LAB",
      "Adresses sur LAB : SRV-SUP01 10.10.10.40/24, SRV-LNX01 10.10.10.30/24",
      "Un compte membre du groupe sudo sur chaque VM"
    ],
    etapes: [
      { titre: "Préparer les deux machines", html: `
<p>Sur chaque VM, donnez son nom (<code>sudo hostnamectl set-hostname SRV-LNX01</code>, puis <code>SRV-SUP01</code> sur l'autre) et configurez l'adresse statique de la carte reliée à LAB (voir m03-c01), par exemple dans <code>/etc/network/interfaces</code> de SRV-LNX01, la carte LAB étant ici <code>enp0s8</code> :</p>
<pre><code class="lang-text">auto enp0s8
iface enp0s8 inet static
    address 10.10.10.30/24</code></pre>
<pre><code class="lang-bash">sudo systemctl restart networking
ip -br address
ping -c 3 10.10.10.40</code></pre>
<p>Vérifiez aussi la synchronisation de l'heure sur les deux machines avec <code>timedatectl</code> : des journaux mal horodatés sont inexploitables.</p>` },
      { titre: "Installer et configurer l'agent SNMPv3 sur SRV-LNX01", html: `
<pre><code class="lang-bash">sudo apt update
sudo apt install -y snmpd
sudo cp /etc/snmp/snmpd.conf /etc/snmp/snmpd.conf.origine
sudo ss -ulnp | grep 161</code></pre>
<p>Notez l'adresse d'écoute par défaut. Dans <code>/etc/snmp/snmpd.conf</code>, remplacez la ligne <code>agentaddress</code> par <code>agentaddress udp:10.10.10.30:161</code>, commentez les lignes <code>rocommunity</code> et <code>rocommunity6</code>, renseignez <code>sysLocation</code> et <code>sysContact</code>, et ajoutez <code>rouser sup-zabbix authpriv</code>. Créez ensuite l'utilisateur, service arrêté, avec deux phrases robustes et différentes de votre choix :</p>
<pre><code class="lang-bash">sudo systemctl stop snmpd
echo 'createUser sup-zabbix SHA "&lt;phrase-auth&gt;" AES "&lt;phrase-chiffrement&gt;"' | sudo tee -a /var/lib/snmp/snmpd.conf
sudo systemctl start snmpd
sudo ss -ulnp | grep 161
sudo grep -E 'usmUser|createUser' /var/lib/snmp/snmpd.conf</code></pre>
<p>La dernière commande doit montrer une ligne <code>usmUser</code> avec les clés dérivées (le nom d'utilisateur, qui contient un tiret, peut y figurer en hexadécimal) et plus aucune ligne <code>createUser</code> : la phrase en clair a disparu.</p>` },
      { titre: "Interroger l'agent et interpréter les erreurs", html: `
<p>Sur SRV-SUP01, installez les outils clients puis interrogez l'agent :</p>
<pre><code class="lang-bash">sudo apt install -y snmp
snmpget -v3 -l authPriv -u sup-zabbix -a SHA -A '&lt;phrase-auth&gt;' -x AES -X '&lt;phrase-chiffrement&gt;' 10.10.10.30 1.3.6.1.2.1.1.3.0
snmpwalk -v3 -l authPriv -u sup-zabbix -a SHA -A '&lt;phrase-auth&gt;' -x AES -X '&lt;phrase-chiffrement&gt;' 10.10.10.30 1.3.6.1.2.1.1</code></pre>
<p>Convertissez la valeur de <code>sysUpTime</code> (centièmes de seconde) en jours, heures, minutes. Provoquez ensuite volontairement trois erreurs et notez le message obtenu pour chacune : un nom d'utilisateur erroné (<code>-u sup-zabix</code>), une phrase d'authentification erronée, une requête v2c (<code>snmpget -v2c -c public 10.10.10.30 1.3.6.1.2.1.1.5.0</code>). Classez-les : problème de réseau ou problème d'identifiants ?</p>` },
      { titre: "Observer un changement d'état d'interface", html: `
<p>Sur SRV-SUP01, parcourez <code>ifDescr</code> puis <code>ifOperStatus</code> de SRV-LNX01 :</p>
<pre><code class="lang-bash">snmpwalk -v3 -l authPriv -u sup-zabbix -a SHA -A '&lt;phrase-auth&gt;' -x AES -X '&lt;phrase-chiffrement&gt;' 10.10.10.30 1.3.6.1.2.1.2.2.1.2
snmpwalk -v3 -l authPriv -u sup-zabbix -a SHA -A '&lt;phrase-auth&gt;' -x AES -X '&lt;phrase-chiffrement&gt;' 10.10.10.30 1.3.6.1.2.1.2.2.1.8</code></pre>
<p>Identifiez l'index de la carte NAT (<code>enp0s3</code>). Sur SRV-LNX01, désactivez-la avec <code>sudo ip link set enp0s3 down</code>, relancez le second parcours depuis SRV-SUP01 et constatez le passage de 1 à 2 pour cet index. Réactivez-la : <code>sudo ip link set enp0s3 up</code>.</p>` },
      { titre: "Mettre en place la réception rsyslog sur SRV-SUP01", html: `
<pre><code class="lang-bash">sudo apt install -y rsyslog
sudo mkdir -p /var/log/distant</code></pre>
<p>Créez <code>/etc/rsyslog.d/10-reception.conf</code> avec le contenu du cours (réception UDP et TCP 514, modèle <code>ParMachine</code>, règle avec <code>stop</code>), puis :</p>
<pre><code class="lang-bash">sudo rsyslogd -N1
sudo systemctl restart rsyslog
sudo ss -tulnp | grep 514</code></pre>
<p>Introduisez volontairement une faute (une accolade supprimée), relancez <code>rsyslogd -N1</code> et lisez le message d'erreur, puis corrigez.</p>` },
      { titre: "Relayer les journaux de SRV-LNX01", html: `
<p>Sur SRV-LNX01, installez rsyslog (absent par défaut) et créez <code>/etc/rsyslog.d/90-vers-sup01.conf</code> avec l'action <code>omfwd</code> du cours (TCP, file d'attente sur disque). Vérifiez et testez :</p>
<pre><code class="lang-bash">sudo apt install -y rsyslog
sudo rsyslogd -N1 &amp;&amp; sudo systemctl restart rsyslog
logger "Test TP m14-c02 depuis SRV-LNX01"
logger --server 10.10.10.40 --port 514 --tcp --rfc5424 "Test direct depuis SRV-LNX01"</code></pre>
<p>Sur SRV-SUP01 :</p>
<pre><code class="lang-bash">ls /var/log/distant/
sudo tail -n 5 /var/log/distant/SRV-LNX01/$(date +%Y-%m-%d).log</code></pre>` },
      { titre: "Prouver que la file d'attente évite les pertes", html: `
<p>Sur SRV-SUP01, arrêtez la réception : <code>sudo systemctl stop rsyslog</code>. Sur SRV-LNX01, envoyez cinq messages numérotés :</p>
<pre><code class="lang-bash">for i in 1 2 3 4 5; do logger "Message pendant la coupure n° $i"; done</code></pre>
<p>Les messages attendent dans la file de l'action : en mémoire tant qu'elle reste petite, sur disque (fichiers <code>vers_sup01</code> dans le répertoire de travail de rsyslog, <code>/var/spool/rsyslog</code> sur Debian) si elle grossit ou si rsyslog s'arrête, grâce à <code>queue.saveOnShutdown</code>. Pour le vérifier, redémarrez aussi rsyslog sur SRV-LNX01 pendant la coupure (<code>sudo systemctl restart rsyslog</code>) et listez <code>/var/spool/rsyslog</code>. Redémarrez enfin rsyslog sur SRV-SUP01, attendez la reprise (jusqu'à une minute) et vérifiez que les cinq messages sont arrivés dans le fichier du jour de SRV-LNX01.</p>` },
      { titre: "Rendre journald persistant sur SRV-LNX01", html: `
<pre><code class="lang-bash">sudo mkdir -p /etc/systemd/journald.conf.d
printf '[Journal]&#92;nStorage=persistent&#92;nSystemMaxUse=2G&#92;n' | sudo tee /etc/systemd/journald.conf.d/persistance.conf
sudo systemctl restart systemd-journald
ls /var/log/journal
journalctl --disk-usage</code></pre>
<p>Redémarrez SRV-LNX01 puis vérifiez avec <code>journalctl --list-boots</code> que les journaux du démarrage précédent sont toujours consultables.</p>` }
    ],
    verification: [
      "snmpget en SNMPv3 authPriv depuis SRV-SUP01 renvoie sysUpTime de SRV-LNX01, et sa conversion en jours, heures, minutes est juste",
      "Une requête v2c avec la communauté public n'obtient aucune réponse ; les trois erreurs provoquées sont correctement classées (réseau ou identifiants)",
      "ifOperStatus de la carte NAT passe de 1 à 2 après sa désactivation",
      "rsyslogd -N1 ne signale aucune erreur et rsyslog écoute en UDP et en TCP 514 sur SRV-SUP01",
      "Le fichier /var/log/distant/SRV-LNX01/ du jour contient les messages de test et les cinq messages envoyés pendant la coupure",
      "journalctl --list-boots affiche au moins deux démarrages sur SRV-LNX01"
    ],
    pourAllerPlusLoin: `
<p>Installez Wireshark sur votre poste hôte ou <code>tcpdump</code> sur SRV-SUP01 (<code>sudo tcpdump -i enp0s8 -A udp port 161</code>) et comparez une requête v2c, où la communauté apparaît en clair, et une requête v3 authPriv, illisible. Limitez ensuite les ports UDP 161 de SRV-LNX01 et 514 de SRV-SUP01 aux seules adresses autorisées avec le pare-feu local (voir m13-c03). Le chapitre m14-c04 ajoute le chiffrement TLS de ce transport.</p>`
  }
});

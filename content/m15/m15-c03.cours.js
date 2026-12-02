COURSE.registerChapter({
  id: "m15-c03",
  objectifs: [
    "Choisir l'outil de diagnostic adapté à la question posée (joignabilité, chemin, nom, configuration, port, contenu, processus, journaux, stratégies, matériel)",
    "Interpréter les sorties de ping, tracert, pathping, mtr, nslookup, Resolve-DnsName et dig pour localiser une panne",
    "Identifier le processus qui écoute ou communique sur un port avec netstat, ss, Get-NetTCPConnection et Test-NetConnection",
    "Réaliser une capture ciblée avec Wireshark ou tcpdump en appliquant un filtre de capture puis un filtre d'affichage",
    "Exploiter Process Explorer, Process Monitor et Autoruns pour diagnostiquer un poste Windows",
    "Filtrer les journaux avec Get-WinEvent et journalctl, et vérifier les stratégies appliquées avec gpresult",
    "Composer et tenir à jour une clé USB d'intervention fiable et sûre"
  ],
  prerequis: [
    "Chapitres m15-c01 (méthodologie) et m15-c02 (dépannage réseau couche par couche)",
    "Chapitres m02-c03 et m02-c05 : outils d'administration et dépannage Windows",
    "Chapitre m03-c04 : paquets, services systemd et journaux",
    "Chapitre m05-c05 : TCP, UDP et ports"
  ],
  cours: `
<h2>Introduction : une boîte à outils rangée par questions</h2>
<p>Un menuisier ne choisit pas son outil au hasard : il se demande d'abord ce qu'il doit faire (scier, percer, poncer), puis il prend l'outil qui répond à ce besoin. Le technicien de support doit raisonner de la même manière. Connaître cinquante commandes ne sert à rien si l'on ne sait pas laquelle lancer face à un symptôme donné ; à l'inverse, une dizaine d'outils bien maîtrisés suffit à résoudre l'immense majorité des incidents.</p>
<p>Les chapitres précédents ont présenté ces outils un par un, dans leur contexte : l'Observateur d'événements et les consoles d'administration en m02-c03, le dépannage Windows en m02-c05, les journaux systemd en m03-c04, les ports en m05-c05, les commandes Cisco en m07 et m08, la résolution DNS en m09-c01, les stratégies de groupe en m10-c05. Le chapitre m15-c02 les a mis en œuvre couche par couche. Ce chapitre ne les réexplique pas : il les <strong>range par question à résoudre</strong>, précise les options qui comptent sur le terrain, montre comment lire leurs sorties et termine par un tableau de référence Windows, Linux et Cisco, ainsi que par la composition d'une clé USB d'intervention.</p>
<p>Les exemples se déroulent chez Transports Durand, depuis le poste partagé PC-SIE-012 (adresse habituelle 10.10.20.117, obtenue par bail DHCP, passerelle 10.10.20.254) ou depuis le serveur Debian SRV-LNX01 (10.10.10.30).</p>

<h2>1. Dix questions, dix familles d'outils</h2>
<p>Face à un incident, la démarche de m15-c01 vous conduit à formuler des hypothèses ; chaque hypothèse se traduit par une question fermée à laquelle un outil répond. Le schéma suivant associe les questions les plus fréquentes aux outils qui y répondent.</p>
<figure class="schema">
  <svg viewBox="0 0 680 420" role="img" aria-label="Questions de diagnostic et outils associés : joignabilité, chemin, nom, configuration, ports, contenu, processus, journaux, stratégies, matériel">
    <rect class="s-accent" x="10" y="10" width="300" height="34" rx="6"/>
    <text class="s-text" x="160" y="32" text-anchor="middle">La machine répond-elle ?</text>
    <rect class="s-box" x="330" y="10" width="340" height="34" rx="6"/>
    <text class="s-text" x="500" y="32" text-anchor="middle">ping, Test-NetConnection</text>
    <rect class="s-accent" x="10" y="50" width="300" height="34" rx="6"/>
    <text class="s-text" x="160" y="72" text-anchor="middle">Par où passent les paquets ?</text>
    <rect class="s-box" x="330" y="50" width="340" height="34" rx="6"/>
    <text class="s-text" x="500" y="72" text-anchor="middle">tracert, traceroute, pathping, mtr</text>
    <rect class="s-accent" x="10" y="90" width="300" height="34" rx="6"/>
    <text class="s-text" x="160" y="112" text-anchor="middle">Le nom se résout-il ?</text>
    <rect class="s-box" x="330" y="90" width="340" height="34" rx="6"/>
    <text class="s-text" x="500" y="112" text-anchor="middle">nslookup, Resolve-DnsName, dig</text>
    <rect class="s-accent" x="10" y="130" width="300" height="34" rx="6"/>
    <text class="s-text" x="160" y="152" text-anchor="middle">Quelle est ma configuration ?</text>
    <rect class="s-box" x="330" y="130" width="340" height="34" rx="6"/>
    <text class="s-text" x="500" y="152" text-anchor="middle">ipconfig, ip, arp, route</text>
    <rect class="s-warm" x="10" y="170" width="300" height="34" rx="6"/>
    <text class="s-text" x="160" y="192" text-anchor="middle">Le port est-il ouvert ? Qui écoute ?</text>
    <rect class="s-box" x="330" y="170" width="340" height="34" rx="6"/>
    <text class="s-text" x="500" y="192" text-anchor="middle">Test-NetConnection, netstat, ss, curl</text>
    <rect class="s-warm" x="10" y="210" width="300" height="34" rx="6"/>
    <text class="s-text" x="160" y="232" text-anchor="middle">Que circule-t-il réellement ?</text>
    <rect class="s-box" x="330" y="210" width="340" height="34" rx="6"/>
    <text class="s-text" x="500" y="232" text-anchor="middle">Wireshark, tcpdump, pktmon</text>
    <rect class="s-warm" x="10" y="250" width="300" height="34" rx="6"/>
    <text class="s-text" x="160" y="272" text-anchor="middle">Que fait ce processus ?</text>
    <rect class="s-box" x="330" y="250" width="340" height="34" rx="6"/>
    <text class="s-text" x="500" y="272" text-anchor="middle">Process Explorer, Process Monitor</text>
    <rect class="s-ok" x="10" y="290" width="300" height="34" rx="6"/>
    <text class="s-text" x="160" y="312" text-anchor="middle">Que disent les journaux ?</text>
    <rect class="s-box" x="330" y="290" width="340" height="34" rx="6"/>
    <text class="s-text" x="500" y="312" text-anchor="middle">Observateur, Get-WinEvent, journalctl</text>
    <rect class="s-ok" x="10" y="330" width="300" height="34" rx="6"/>
    <text class="s-text" x="160" y="352" text-anchor="middle">Quelles stratégies s'appliquent ?</text>
    <rect class="s-box" x="330" y="330" width="340" height="34" rx="6"/>
    <text class="s-text" x="500" y="352" text-anchor="middle">gpresult, whoami /groups, Autoruns</text>
    <rect class="s-ok" x="10" y="370" width="300" height="34" rx="6"/>
    <text class="s-text" x="160" y="392" text-anchor="middle">Le matériel est-il sain ?</text>
    <rect class="s-box" x="330" y="370" width="340" height="34" rx="6"/>
    <text class="s-text" x="500" y="392" text-anchor="middle">testeur de câble, SMART, mdsched</text>
    <path class="s-line" d="M310 27 H330 M310 67 H330 M310 107 H330 M310 147 H330 M310 187 H330 M310 227 H330 M310 267 H330 M310 307 H330 M310 347 H330 M310 387 H330"/>
  </svg>
  <figcaption>On ne choisit pas un outil, on pose une question : l'outil découle de la question. Les quatre premières lignes relèvent des couches 1 à 3, les trois suivantes des couches 4 à 7 et du poste, les trois dernières du système et du matériel.</figcaption>
</figure>
<p>Deux principes accompagnent ce tableau. D'abord, commencez toujours par les outils <strong>non intrusifs</strong> (lecture, interrogation) avant ceux qui modifient l'état (vider un cache, redémarrer un service) : c'est la règle de m15-c01. Ensuite, <strong>conservez les sorties</strong> : copiez-les dans le ticket ou dans un fichier horodaté. Une sortie collée au ticket est une preuve ; un souvenir de sortie n'en est pas une.</p>

<h2>2. La machine répond-elle, et par quel chemin ?</h2>
<h3>ping : la question la plus simple</h3>
<p>Le <code>ping</code> envoie des requêtes d'écho ICMP et mesure le temps de réponse. Sa séquence d'utilisation par étapes et l'interprétation de ses messages d'erreur sont traitées en m15-c02 ; retenez ici les options utiles au quotidien.</p>
<table>
  <thead><tr><th>Besoin</th><th>Windows</th><th>Linux</th></tr></thead>
  <tbody>
    <tr><td>Ping continu (problème intermittent)</td><td><code>ping -t 10.10.10.20</code> (arrêt par <kbd>Ctrl</kbd>+<kbd>C</kbd>)</td><td><code>ping -D 10.10.10.20</code> (continu par défaut, horodaté)</td></tr>
    <tr><td>Nombre de requêtes</td><td><code>ping -n 10 10.10.10.20</code></td><td><code>ping -c 10 10.10.10.20</code></td></tr>
    <tr><td>Taille des paquets, sans fragmentation (MTU)</td><td><code>ping -f -l 1472 10.10.10.20</code></td><td><code>ping -M do -s 1472 10.10.10.20</code></td></tr>
    <tr><td>Forcer IPv4</td><td><code>ping -4 srv-fic01</code></td><td><code>ping -4 srv-fic01</code></td></tr>
  </tbody>
</table>
<p>La sortie d'un ping vers la boucle locale, relevée sur un poste Windows 11 en français, a la forme suivante :</p>
<pre class="terminal">C:&#92;&gt; ping -n 2 127.0.0.1

Envoi d'une requête 'Ping'  127.0.0.1 avec 32 octets de données :
Réponse de 127.0.0.1 : octets=32 temps&lt;1ms TTL=128
Réponse de 127.0.0.1 : octets=32 temps&lt;1ms TTL=128

Statistiques Ping pour 127.0.0.1:
    Paquets : envoyés = 2, reçus = 2, perdus = 0 (perte 0%),
Durée approximative des boucles en millisecondes :
    Minimum = 0ms, Maximum = 0ms, Moyenne = 0ms</pre>
<p>Le champ <strong>TTL</strong> de la réponse donne un indice sur le système distant : la valeur initiale vaut habituellement 128 pour Windows, 64 pour Linux et 255 pour de nombreux équipements réseau, puis diminue d'une unité à chaque routeur traversé. Une réponse avec un TTL de 63 vient donc probablement d'une machine Linux située derrière un routeur. C'est un indice, pas une preuve : ces valeurs se modifient.</p>

<h3>tracert et traceroute : suivre le chemin</h3>
<p>Ces outils envoient des paquets dont le TTL augmente progressivement (1, 2, 3...) ; chaque routeur qui fait tomber le TTL à zéro renvoie un message ICMP « délai dépassé », ce qui révèle son adresse. Sous Windows, <code>tracert</code> utilise des requêtes d'écho ICMP ; sous Linux, <code>traceroute</code> utilise par défaut des datagrammes UDP vers des ports élevés, <code>traceroute -I</code> des requêtes ICMP et <code>traceroute -T</code> des segments TCP (utile pour franchir un pare-feu qui ne laisse passer que le port 443). Sur Debian, le paquet <code>traceroute</code> n'est pas toujours installé ; <code>tracepath</code>, fourni avec les outils de base, rend un service proche sans droits d'administration.</p>
<p>L'option <code>-d</code> de <code>tracert</code> (et <code>-n</code> sous Linux) supprime la résolution inverse des adresses : la commande devient beaucoup plus rapide. Depuis PC-SIE-012 vers le serveur de l'agence de Grenoble, une sortie normale ressemble à ceci (exemple représentatif construit à partir du format relevé sur Windows 11) :</p>
<pre class="terminal">C:&#92;&gt; tracert -d 10.20.20.15

Détermination de l'itinéraire vers 10.20.20.15 avec un maximum de 30 sauts.

  1    &lt;1 ms    &lt;1 ms    &lt;1 ms  10.10.20.254
  2     1 ms     1 ms     1 ms  10.255.0.2
  3     9 ms     8 ms     9 ms  10.20.20.15

Itinéraire déterminé.</pre>
<p>Deux pièges d'interprétation. Une ligne d'astérisques (<code>*    *    *    Délai d'attente de la demande dépassé.</code>) au milieu d'un chemin qui aboutit ne signifie pas une panne : ce routeur refuse simplement de répondre aux sondes. En revanche, des astérisques jusqu'à la fin indiquent que le chemin s'interrompt après le dernier saut affiché : c'est là qu'il faut chercher (route manquante, ACL, pare-feu FW-SIE-01).</p>

<h3>pathping et mtr : mesurer la perte saut par saut</h3>
<p><code>tracert</code> montre le chemin, mais ne dit pas où se perdent les paquets lorsqu'une liaison est dégradée. <code>pathping</code> (Windows) combine les deux : il détermine d'abord le chemin, puis envoie par défaut 100 requêtes à chaque routeur à 250 ms d'intervalle, soit environ 25 secondes par saut. Prévenez l'utilisateur : la commande paraît bloquée pendant plusieurs minutes. Sur Linux, <code>mtr</code> (paquet <code>mtr-tiny</code> ou <code>mtr</code> sur Debian) affiche les mêmes statistiques en continu ; en mode rapport, il s'arrête seul :</p>
<pre><code class="lang-bash">mtr -n -r -c 100 10.20.20.15</code></pre>
<pre class="terminal">Start: 2026-11-20T09:14:02+0100
HOST: SRV-LNX01                   Loss%   Snt   Last   Avg  Best  Wrst StDev
  1.|-- 10.10.10.254               0.0%   100    0.4   0.5   0.3   1.1   0.1
  2.|-- 10.255.0.2                12.0%   100    9.8  11.2   8.7  48.3   6.0
  3.|-- 10.20.20.15               12.0%   100   10.1  11.6   9.0  51.2   6.4</pre>
<p>Cette sortie (exemple représentatif) se lit ainsi : la perte apparaît au saut 2, le routeur de l'agence, et se <strong>propage</strong> jusqu'à la destination. La liaison inter-sites est en cause. Si la perte n'apparaissait qu'à un saut intermédiaire et pas à la destination, ce serait au contraire un routeur qui limite ses réponses ICMP, sans conséquence pour le trafic réel. La règle est donc : <strong>seule la perte qui persiste jusqu'à la destination est significative</strong>.</p>

<h2>3. Le nom se résout-il ?</h2>
<p>La résolution de noms est étudiée en m09-c01 ; il s'agit ici de choisir le bon outil, car ils ne se comportent pas de la même manière.</p>
<table>
  <thead><tr><th>Outil</th><th>Système</th><th>Particularité utile au diagnostic</th></tr></thead>
  <tbody>
    <tr><td><code>nslookup</code></td><td>Windows et Linux</td><td>Interroge directement un serveur DNS, sans passer par le cache du poste ni par le fichier hosts : il teste le serveur, pas le poste</td></tr>
    <tr><td><code>Resolve-DnsName</code></td><td>Windows (PowerShell)</td><td>Passe par le client DNS de Windows ; options <code>-Server</code>, <code>-Type</code>, <code>-DnsOnly</code>, <code>-NoHostsFile</code> pour isoler chaque source</td></tr>
    <tr><td><code>dig</code></td><td>Linux (paquet <code>bind9-dnsutils</code>)</td><td>Sortie complète : drapeaux, section réponse, durée et serveur interrogé ; <code>+short</code> pour une sortie brève</td></tr>
    <tr><td><code>getent hosts</code>, <code>resolvectl query</code></td><td>Linux</td><td>Résolvent comme une application (fichier <code>/etc/hosts</code> compris, via le fichier <code>/etc/nsswitch.conf</code>)</td></tr>
  </tbody>
</table>
<p>Cette différence explique un piège classique : <code>nslookup</code> répond correctement alors que l'application échoue. Le serveur DNS est sain, mais le poste utilise une entrée ancienne de son cache ou de son fichier hosts. À l'inverse, une application qui fonctionne alors que <code>nslookup</code> échoue utilise peut-être le fichier hosts ou la résolution NetBIOS/LLMNR.</p>
<pre class="terminal">PS C:&#92;&gt; Resolve-DnsName durand-transports.example -Type MX -Server 10.10.10.10

Name                           Type   TTL   Section    NameExchange                    Preference
----                           ----   ---   -------    ------------                    ----------
durand-transports.example      MX     3600  Answer     mail.durand-transports.example  10</pre>
<pre class="terminal">$ dig @10.10.10.10 srv-fic01.ad.durand-transports.example +short
10.10.10.20
$ dig @10.10.10.10 srv-inconnu.ad.durand-transports.example | grep status
;; -&gt;&gt;HEADER&lt;&lt;- opcode: QUERY, status: NXDOMAIN, id: 40211</pre>
<p>Retenez les deux statuts essentiels de <code>dig</code> : <code>NXDOMAIN</code> (le nom n'existe pas dans la zone : erreur de saisie ou enregistrement manquant) et <code>SERVFAIL</code> (le serveur n'a pas pu répondre : redirecteur injoignable, problème de zone ou de DNSSEC). Un délai dépassé sans aucun statut signifie que le serveur n'a pas répondu du tout. Ces sorties sont des exemples représentatifs ; les commandes Linux du chapitre n'ont pas été exécutées sur le laboratoire.</p>
<p>Après la correction d'un enregistrement, videz le cache du poste : <code>ipconfig /flushdns</code> sous Windows (<code>Clear-DnsClientCache</code> en PowerShell), <code>resolvectl flush-caches</code> sous Linux avec systemd-resolved. Sur certaines versions récentes de Windows 11, l'affichage du cache (<code>ipconfig /displaydns</code>) demande une invite élevée ; <code>Get-DnsClientCache</code> constitue une alternative.</p>

<h2>4. Quelle est ma configuration ?</h2>
<p>Avant d'accuser le réseau, lisez la configuration du poste. Les commandes sont connues (m02-c03, m03-c02, m15-c02) ; voici ce qu'il faut y chercher en priorité :</p>
<ul>
  <li><code>ipconfig /all</code> : l'adresse (DHCP ou fixe, et le bail), le masque, la passerelle, les serveurs DNS, le suffixe DNS et l'adresse physique. Sous Linux : <code>ip -br a</code>, <code>ip route</code> et <code>resolvectl status</code>.</li>
  <li><code>arp -a</code> (Windows) ou <code>ip neigh</code> (Linux) : la passerelle a-t-elle une adresse MAC ? Est-ce la bonne ? Notez l'adresse MAC de la passerelle quand tout fonctionne : en cas de doute (conflit, usurpation ARP), vous pourrez comparer.</li>
  <li><code>route print</code> ou <code>Get-NetRoute</code> : une route inattendue, ajoutée par un VPN ou par un logiciel de virtualisation, peut détourner le trafic.</li>
  <li><code>netsh winhttp show proxy</code> et les paramètres de proxy de l'utilisateur : un proxy injoignable bloque la navigation sur un réseau parfaitement fonctionnel.</li>
</ul>
<div class="callout tip"><strong>Astuce de pro</strong><p>Sur un poste à plusieurs interfaces (Ethernet, Wi-Fi, carte virtuelle Hyper-V, VPN), <code>Get-NetIPConfiguration</code> présente une synthèse lisible par interface : adresse, passerelle et serveurs DNS. Une passerelle présente sur deux interfaces à la fois est une source fréquente de comportements aléatoires.</p></div>

<h2>5. Le port est-il ouvert, et qui l'utilise ?</h2>
<h3>Tester un port depuis le client</h3>
<p><code>Test-NetConnection</code> (alias <code>tnc</code>) teste un port TCP et indique la source et la destination utilisées ; la distinction entre refus et filtrage est expliquée en m15-c02. Quelques variantes à connaître :</p>
<pre><code class="lang-powershell">Test-NetConnection SRV-FIC01 -Port 445            # un port précis
Test-NetConnection SRV-DC01 -CommonTCPPort RDP    # ports nommés : HTTP, RDP, SMB, WINRM
Test-NetConnection 10.20.20.15 -TraceRoute        # chemin, comme tracert
Test-NetConnection SRV-LNX01 -Port 443 -InformationLevel Detailed</code></pre>
<p>Sous Linux, <code>nc -zv -w 3 hôte port</code> remplit le même rôle (m15-c02). Pour un service web, allez plus loin que le port : <code>curl</code> établit la connexion, négocie TLS et affiche les en-têtes HTTP.</p>
<pre><code class="lang-bash">curl -I https://suivi.durand-transports.example     # en-têtes seuls (requête HEAD)
curl -v https://suivi.durand-transports.example     # détail : DNS, TCP, TLS, certificat, en-têtes
curl -x http://10.10.10.60:3128 -I https://www.example.com   # test à travers un proxy</code></pre>
<div class="callout warn"><strong>Piège</strong><p>Dans Windows PowerShell 5.1, <code>curl</code> est un alias de <code>Invoke-WebRequest</code>, dont les options n'ont rien à voir avec celles de curl : <code>curl -I</code> y provoque une erreur. Tapez <code>curl.exe</code>, livré avec Windows 10 et 11. PowerShell 7 a supprimé cet alias : <code>curl</code> y appelle bien le vrai curl. N'utilisez <code>-k</code> (ignorer les erreurs de certificat) que pour confirmer un diagnostic, jamais comme solution.</p></div>

<h3>Savoir qui écoute et qui parle, sur le serveur</h3>
<p>Quand le port est refusé, la question devient : le service écoute-t-il, et sur quelle adresse ? Quand un poste se comporte bizarrement, la question est : quel processus ouvre ces connexions ?</p>
<pre><code class="lang-powershell"># Windows : connexions et ports en écoute, avec le PID du processus
netstat -ano | findstr LISTENING
# Windows : nom du programme (invite élevée obligatoire)
netstat -abno
# PowerShell : port en écoute et nom du processus propriétaire
Get-NetTCPConnection -State Listen -LocalPort 443 |
    Select-Object LocalAddress, LocalPort, OwningProcess,
        @{ Name = 'Processus'; Expression = { (Get-Process -Id $_.OwningProcess).ProcessName } }</code></pre>
<pre class="terminal">C:&#92;&gt; netstat -ano | findstr LISTENING
  TCP    0.0.0.0:135            0.0.0.0:0              LISTENING       1920
  TCP    0.0.0.0:445            0.0.0.0:0              LISTENING       4
  TCP    0.0.0.0:5040           0.0.0.0:0              LISTENING       3428
  TCP    127.0.0.1:8080         0.0.0.0:0              LISTENING       26672</pre>
<p>Le PID 4 correspond au processus <strong>System</strong> : c'est normal pour le port 445 (SMB), géré par le noyau. Le PID se retrouve dans le Gestionnaire des tâches (onglet Détails) ou avec <code>Get-Process -Id 26672</code>. Sous Linux, <code>sudo ss -tulpn</code> affiche les ports TCP et UDP en écoute avec le processus (les droits d'administration sont nécessaires pour voir les processus des autres utilisateurs) ; <code>ss -tn state established</code> liste les connexions établies.</p>

<h2>6. Que circule-t-il réellement ? La capture de trames</h2>
<p>Quand les outils précédents ne suffisent pas (une application qui échoue sans message clair, un échange qui se bloque au milieu, un doute entre deux équipes sur « qui ne répond pas »), la capture tranche : elle montre ce qui passe réellement sur le câble. C'est l'outil de dernier recours, le plus puissant, mais aussi le plus exigeant.</p>
<h3>Wireshark et tcpdump</h3>
<p><strong>Wireshark</strong> est l'analyseur graphique de référence, gratuit, sous Windows et Linux (il s'appuie sous Windows sur le pilote de capture Npcap). <strong>tcpdump</strong> est son équivalent en ligne de commande, présent sur la plupart des serveurs Linux et des appliances : on capture sur le serveur dans un fichier, puis on analyse le fichier dans Wireshark sur son poste. Sous Windows, l'outil intégré <code>pktmon</code> permet aussi une capture sans rien installer ; son fichier se convertit au format pcapng pour Wireshark.</p>
<pre><code class="lang-bash"># Sur SRV-LNX01 : capturer les échanges avec PC-SIE-012 sur le port 443, dans un fichier
sudo tcpdump -i enp1s0 -nn -w /tmp/pc-sie-012.pcap host 10.10.20.117 and port 443
# Afficher en direct les requêtes DNS envoyées au contrôleur de domaine
sudo tcpdump -i enp1s0 -nn host 10.10.10.10 and udp port 53</code></pre>
<p>Distinguez soigneusement deux types de filtres :</p>
<ul>
  <li>le <strong>filtre de capture</strong> (syntaxe BPF, commune à tcpdump et Wireshark : <code>host 10.10.20.117 and port 53</code>) décide de ce qui est enregistré ; il réduit la taille du fichier mais ce qui est exclu est perdu ;</li>
  <li>le <strong>filtre d'affichage</strong> (syntaxe propre à Wireshark) masque ou montre les paquets déjà capturés, sans rien perdre.</li>
</ul>
<table>
  <thead><tr><th>Filtre d'affichage Wireshark</th><th>Ce qu'il montre</th></tr></thead>
  <tbody>
    <tr><td><code>ip.addr == 10.10.20.117</code></td><td>Tout le trafic du poste, dans les deux sens</td></tr>
    <tr><td><code>dns</code> ou <code>dhcp</code></td><td>Les échanges DNS ou DHCP (le processus DORA complet, m09-c04)</td></tr>
    <tr><td><code>tcp.port == 445</code></td><td>Le trafic SMB</td></tr>
    <tr><td><code>tcp.flags.reset == 1</code></td><td>Les connexions refusées ou coupées brutalement</td></tr>
    <tr><td><code>tcp.analysis.retransmission</code></td><td>Les retransmissions, signe de pertes sur le chemin</td></tr>
    <tr><td><code>tls.handshake.type == 1</code></td><td>Les débuts de négociation TLS (Client Hello), avec le nom demandé</td></tr>
  </tbody>
</table>
<h3>Où capturer ?</h3>
<p>Un commutateur n'envoie à un port que les trames destinées à ce port : brancher un portable sur une prise libre ne permet pas de voir le trafic d'un autre poste. Trois solutions existent : capturer sur l'une des deux extrémités (le poste ou le serveur), configurer sur le commutateur un <strong>port miroir</strong> (SPAN chez Cisco) qui recopie le trafic d'un port vers celui de l'analyseur, ou insérer un TAP réseau, boîtier passif qui recopie le trafic d'un lien.</p>
<pre class="schema">
   PC-SIE-012 ─── Fa0/12 ┌───────────────┐ Gi0/1 ──── vers SW-SIE-01
   10.10.20.117          │   SW-SIE-02   │
                         │ SPAN : Fa0/12 │
                         │   ──► Fa0/21  │
                         └───────┬───────┘
                                 │ Fa0/21 (port de destination du miroir)
                                 │
                         Portable du technicien
                         Wireshark : reçoit une copie de tout le trafic de Fa0/12
</pre>
<pre><code class="lang-cisco">SW-SIE-02(config)# monitor session 1 source interface FastEthernet0/12 both
SW-SIE-02(config)# monitor session 1 destination interface FastEthernet0/21
SW-SIE-02(config)# end
SW-SIE-02# show monitor session 1</code></pre>
<p>Le port de destination Fa0/21 est un port inutilisé, placé dans le VLAN 998 et désactivé (m07-c03) : réactivez-le d'abord (<code>interface FastEthernet0/21</code>, <code>no shutdown</code>). Supprimez la session à la fin de l'analyse (<code>no monitor session 1</code>) et désactivez de nouveau ce port : un port miroir oublié est à la fois une fuite d'information et une source de saturation.</p>
<div class="callout warn"><strong>Piège</strong><p>Une capture contient des données personnelles et parfois des secrets (identifiants transmis en clair par d'anciens protocoles, contenus de fichiers, noms de sites visités). Ne capturez qu'avec l'autorisation de votre responsable, sur le périmètre strictement nécessaire, pour une durée limitée ; stockez le fichier dans un emplacement protégé et supprimez-le une fois le ticket clos. Le cadre réglementaire (RGPD, charte informatique) est présenté en m13-c06.</p></div>

<h2>7. Que fait ce processus ? Les outils Sysinternals</h2>
<p>La suite <strong>Sysinternals</strong>, publiée gratuitement par Microsoft, rassemble des outils de diagnostic que le Gestionnaire des tâches ne remplace pas. Téléchargez-la uniquement depuis le site officiel de Microsoft (rubrique Sysinternals de Microsoft Learn) ; les exécutables sont signés par Microsoft, ce que vous pouvez vérifier dans leurs propriétés. Trois outils couvrent l'essentiel des besoins du support.</p>
<h3>Process Explorer</h3>
<p>C'est un Gestionnaire des tâches détaillé : arborescence des processus (quel programme a lancé lequel), chemin complet de l'exécutable, ligne de commande, signature numérique, utilisateur, fichiers et clés de registre ouverts, connexions réseau (onglet TCP/IP des propriétés). La recherche <em>Find Handle or DLL</em> répond à une question fréquente : « quel processus verrouille ce fichier que je ne peux pas supprimer ? ». La colonne de vérification VirusTotal, activable dans le menu Options, soumet l'empreinte des exécutables au service en ligne : à n'utiliser que si la politique de l'entreprise l'autorise.</p>
<h3>Process Monitor</h3>
<p>Process Monitor (Procmon) enregistre en temps réel tous les accès aux fichiers, au registre, au réseau et les créations de processus. Il produit des centaines de milliers de lignes par minute : son efficacité tient entièrement aux <strong>filtres</strong>. La méthode type face à une application qui échoue sans explication :</p>
<ol>
  <li>lancer Procmon, arrêter la capture, vider l'affichage ;</li>
  <li>ajouter un filtre <em>Process Name is</em> le nom de l'exécutable de l'application ;</li>
  <li>reprendre la capture, reproduire l'erreur, arrêter immédiatement ;</li>
  <li>chercher dans la colonne <em>Result</em> les valeurs <code>ACCESS DENIED</code> (droits insuffisants sur un fichier ou une clé) et <code>NAME NOT FOUND</code> ou <code>PATH NOT FOUND</code> (fichier ou clé absent), en particulier les dernières avant l'erreur.</li>
</ol>
<p>Beaucoup de résultats <code>NAME NOT FOUND</code> sont normaux (une application cherche un fichier à plusieurs endroits) : c'est celui qui précède immédiatement l'échec qui compte.</p>
<h3>Autoruns</h3>
<p>Autoruns liste tout ce qui démarre automatiquement : programmes de démarrage, services, tâches planifiées, extensions de l'explorateur, pilotes, et bien d'autres emplacements que <code>msconfig</code> ignore. L'option <em>Hide Microsoft Entries</em> masque les éléments du système et fait ressortir les ajouts. Décochez une entrée pour la désactiver sans la supprimer : c'est réversible. Autoruns est précieux face à un poste lent au démarrage et face à un logiciel indésirable qui se réinstalle ; en cas de suspicion de compromission, en revanche, on observe sans modifier et on escalade (m13-c06). TCPView, de la même suite, affiche en temps réel les connexions réseau par processus, comme un <code>netstat</code> graphique.</p>

<h2>8. Que disent les journaux ?</h2>
<h3>Windows : l'Observateur d'événements et Get-WinEvent</h3>
<p>L'Observateur d'événements (<code>eventvwr.msc</code>, m02-c03) se consulte d'abord par ses <strong>affichages personnalisés</strong> : l'affichage « Événements d'administration » regroupe les erreurs et avertissements de tous les journaux. En PowerShell, <code>Get-WinEvent</code> avec <code>-FilterHashtable</code> filtre côté système, ce qui est bien plus rapide que de tout lire puis filtrer avec <code>Where-Object</code> :</p>
<pre><code class="lang-powershell"># Arrêts inattendus et redémarrages sur les 7 derniers jours
Get-WinEvent -FilterHashtable @{ LogName = 'System'; Id = 41, 1074, 6008; StartTime = (Get-Date).AddDays(-7) }

# Erreurs et avertissements système des dernières 24 heures
Get-WinEvent -FilterHashtable @{ LogName = 'System'; Level = 2, 3; StartTime = (Get-Date).AddDays(-1) }

# Sur un contrôleur de domaine (invite élevée) : verrouillages de compte
Get-WinEvent -ComputerName SRV-DC01 -FilterHashtable @{ LogName = 'Security'; Id = 4740 } -MaxEvents 20</code></pre>
<table>
  <thead><tr><th>Identifiant</th><th>Journal</th><th>Signification</th></tr></thead>
  <tbody>
    <tr><td>41 (Kernel-Power)</td><td>Système</td><td>Le système a redémarré sans arrêt propre (coupure, blocage, écran bleu)</td></tr>
    <tr><td>6008</td><td>Système</td><td>L'arrêt précédent était inattendu</td></tr>
    <tr><td>1074</td><td>Système</td><td>Arrêt ou redémarrage demandé, avec le processus et le compte à l'origine (par exemple Windows Update)</td></tr>
    <tr><td>7000, 7031, 7034</td><td>Système</td><td>Un service n'a pas démarré, ou s'est arrêté de façon inattendue</td></tr>
    <tr><td>4624, 4625</td><td>Sécurité</td><td>Ouverture de session réussie, ou échouée (avec un code de cause)</td></tr>
    <tr><td>4740</td><td>Sécurité (contrôleur de domaine)</td><td>Compte verrouillé, avec le nom de l'ordinateur d'où viennent les échecs</td></tr>
  </tbody>
</table>
<p>Le niveau se code par un nombre : 1 critique, 2 erreur, 3 avertissement, 4 information. La sortie relevée sur un poste Windows 11 a la forme suivante (message tronqué) :</p>
<pre class="terminal">   ProviderName : Microsoft-Windows-DistributedCOM

TimeCreated            Id LevelDisplayName Message
-----------            -- ---------------- -------
20/11/2026 18:29:00 10016 Avertissement    Les paramètres d'autorisation propres à l'application n'accordent pas...</pre>
<p>Cet événement DistributedCOM 10016 est un exemple utile : il apparaît sur presque tous les postes Windows et Microsoft le documente comme sans conséquence. Un journal contient toujours du bruit ; ce qui compte, c'est l'événement qui <strong>coïncide avec l'heure du symptôme</strong>, ou celui qui n'apparaît pas sur un poste sain (comparaison de m15-c01).</p>
<h3>Linux : journalctl</h3>
<p>Les options de <code>journalctl</code> (m03-c04) qui servent le plus au dépannage :</p>
<pre><code class="lang-bash">journalctl -u nginx --since "1 hour ago"      # un service, depuis une heure
journalctl -p err -b                         # erreurs et plus graves depuis le démarrage
journalctl -b -1 -e                          # fin du journal du démarrage précédent
journalctl -f -u ssh                         # suivre en direct (comme tail -f)
journalctl -u ssh --since today | grep "Failed password"</code></pre>
<p>L'option <code>-b -1</code>, qui permet de comprendre pourquoi une machine a redémarré, ne fonctionne que si le journal est conservé sur disque (journal persistant, m03-c04). Les fichiers propres à certaines applications restent par ailleurs dans <code>/var/log</code> : les journaux d'accès et d'erreurs de nginx se trouvent dans <code>/var/log/nginx/</code>.</p>

<h2>9. Quelles stratégies et quels droits s'appliquent ?</h2>
<p>Dans un domaine Active Directory, beaucoup d'incidents viennent d'une stratégie de groupe qui s'applique, ou au contraire ne s'applique pas (m10-c05). <code>gpresult</code> affiche le jeu de stratégies résultant :</p>
<pre><code class="lang-cmd">rem Résumé : GPO appliquées et filtrées, groupes de l'utilisateur
gpresult /r
rem Partie utilisateur seulement
gpresult /r /scope user
rem Rapport HTML détaillé (invite élevée pour la partie ordinateur)
gpresult /h C:&#92;Temp&#92;rsop.html /f
rem Réappliquer les stratégies : c'est une action, pas un diagnostic
gpupdate /force</code></pre>
<p>La section des objets <strong>filtrés</strong> est la plus instructive : elle indique pourquoi une GPO attendue ne s'applique pas (« Refusé (Sécurité) » pour un filtrage par groupe, « Filtre WMI refusé », « Vide »). Complétez par <code>whoami /groups</code>, qui liste les groupes du jeton de l'utilisateur. Un utilisateur ajouté à un groupe doit fermer puis rouvrir sa session pour que son jeton le contienne : c'est la première question à poser quand un nouveau droit « ne fonctionne pas ».</p>

<h2>10. Le matériel est-il sain ?</h2>
<p>Le diagnostic matériel est traité en m01-c04 ; voici les outils qu'un technicien de proximité doit avoir sous la main.</p>
<table>
  <thead><tr><th>Outil</th><th>Usage</th></tr></thead>
  <tbody>
    <tr><td>Testeur de câble</td><td>Vérifie la continuité et l'ordre des huit conducteurs d'un câble à paires torsadées ; détecte une paire coupée ou croisée (le lien qui s'établit à 100 Mbit/s au lieu de 1 Gbit/s, m15-c02)</td></tr>
    <tr><td>Générateur de tonalité et sonde</td><td>Retrouve dans la baie de brassage le câble qui aboutit à une prise murale non repérée</td></tr>
    <tr><td>Testeur réseau de poche</td><td>Branché sur une prise, indique le commutateur et le port (par LLDP ou CDP), le VLAN, l'obtention d'une adresse DHCP et la présence de PoE</td></tr>
    <tr><td>Diagnostic mémoire</td><td><code>mdsched.exe</code> (Diagnostic de la mémoire Windows) ou MemTest86 depuis une clé démarrable</td></tr>
    <tr><td>État des disques (SMART)</td><td><code>Get-PhysicalDisk | Get-StorageReliabilityCounter</code> (invite élevée) sous Windows ; <code>smartctl -a /dev/sda</code> (paquet <code>smartmontools</code>) sous Linux</td></tr>
    <tr><td>Outil du constructeur</td><td>Diagnostic intégré au micrologiciel (souvent accessible par une touche au démarrage) : c'est son code d'erreur que le support du constructeur demande pour une prise en garantie</td></tr>
  </tbody>
</table>
<p>Sur un équipement Cisco, <code>show cdp neighbors</code> ou <code>show lldp neighbors</code> indique quel appareil est branché sur quel port ; <code>show interfaces</code> donne les compteurs d'erreurs. Sous Linux, le démon <code>lldpd</code> fournit la commande <code>lldpctl</code>, qui affiche le commutateur et le port auxquels le serveur est raccordé, sans quitter son bureau.</p>

<div class="callout cas"><strong>Cas réel</strong><p>Le logiciel de facturation installé sur PC-SIE-012 refuse de démarrer pour l.petit avec le message « Erreur d'initialisation », alors qu'il fonctionne pour j.martin sur le même poste. Le technicien lance Process Monitor, filtre sur l'exécutable de l'application, reproduit l'erreur sous la session de l.petit et trouve, juste avant l'arrêt, une ligne <code>ACCESS DENIED</code> en écriture sur un fichier de configuration situé dans un dossier du programme, sous <code>C:&#92;ProgramData</code>. Les droits NTFS de ce dossier (m02-c02) n'accordaient la modification qu'au compte qui avait réalisé l'installation. Une modification ciblée des droits, validée avec l'éditeur, règle le problème pour tous les utilisateurs du poste partagé. Sans Procmon, la piste « réinstaller le logiciel » aurait coûté une heure sans rien résoudre, puisque la réinstallation aurait reproduit les mêmes droits.</p></div>

<h2>11. La clé USB d'intervention</h2>
<p>Un technicien de proximité arrive souvent sur un poste qui ne démarre pas, n'a plus de réseau ou dont les outils ont été désactivés. Une clé USB d'intervention bien préparée lui évite des allers-retours. Son contenu type :</p>
<ul>
  <li><strong>Un gestionnaire de démarrage multi-images</strong> : un outil libre comme Ventoy permet de copier plusieurs images ISO sur la même clé et de choisir au démarrage celle à lancer.</li>
  <li><strong>Un support d'installation de Windows 11</strong>, dont l'environnement de récupération (WinRE) donne accès à l'invite de commandes, à la restauration du système et à la réparation du démarrage (m02-c05).</li>
  <li><strong>Un système Linux autonome</strong> (une image « live » de Debian ou une distribution de secours spécialisée) pour lire un disque, copier des données ou tester le matériel quand Windows ne démarre plus.</li>
  <li><strong>MemTest86</strong> pour tester la mémoire indépendamment du système installé.</li>
  <li><strong>Les outils portables</strong> : la suite Sysinternals, l'outil de diagnostic du constructeur du parc, les pilotes réseau des modèles de postes (un poste neuf sans pilote réseau ne peut pas en télécharger).</li>
  <li><strong>Des scripts de collecte</strong> en lecture seule, comme celui présenté plus bas, et la documentation utile hors ligne : plan d'adressage, schéma réseau, procédures.</li>
</ul>
<p>À côté de la clé, la mallette contient un câble console USB vers RJ45 pour les équipements Cisco, un adaptateur USB vers Ethernet, quelques câbles de brassage de longueurs variées, le testeur de câble, et un petit commutateur non administré pour les dépannages temporaires.</p>
<div class="callout warn"><strong>Piège</strong><p>La clé d'intervention circule de poste en poste : c'est un vecteur idéal de propagation d'un logiciel malveillant et un risque de fuite si elle contient la documentation du réseau. Chiffrez-la (BitLocker To Go), activez si possible une protection en écriture, ne la branchez jamais sur un poste suspect de compromission, vérifiez l'empreinte de chaque image téléchargée avec <code>Get-FileHash</code> ou <code>sha256sum</code> par rapport à celle publiée par l'éditeur, et mettez-la à jour chaque trimestre. Respectez enfin la politique de l'entreprise sur les supports amovibles (m13-c02).</p></div>
<h3>Un script de collecte en lecture seule</h3>
<p>Ce script PowerShell relève l'état d'un poste dans un dossier horodaté avant toute intervention. Il ne modifie rien ; le dossier obtenu se joint au ticket ou se compare à celui d'un poste sain. Il a été exécuté sans erreur sous Windows PowerShell 5.1 ; enregistrez-le en UTF-8 avec BOM pour que les accents s'affichent correctement.</p>
<pre><code class="lang-powershell"># Collecte-Diag.ps1 : instantané d'un poste avant toute intervention (lecture seule)
$dossier = Join-Path $env:TEMP ("diag-{0}-{1:yyyyMMdd-HHmm}" -f $env:COMPUTERNAME, (Get-Date))
New-Item -ItemType Directory -Path $dossier -Force | Out-Null

ipconfig /all | Out-File (Join-Path $dossier 'ipconfig.txt') -Encoding utf8
route print   | Out-File (Join-Path $dossier 'routes.txt') -Encoding utf8
arp -a        | Out-File (Join-Path $dossier 'arp.txt') -Encoding utf8
netstat -ano  | Out-File (Join-Path $dossier 'netstat.txt') -Encoding utf8
gpresult /r   | Out-File (Join-Path $dossier 'gpresult.txt') -Encoding utf8
Get-HotFix | Sort-Object InstalledOn -Descending |
    Select-Object -First 10 | Out-File (Join-Path $dossier 'hotfix.txt') -Encoding utf8
Get-WinEvent -FilterHashtable @{ LogName = 'System'; Level = 1, 2; StartTime = (Get-Date).AddDays(-2) } -ErrorAction SilentlyContinue |
    Select-Object TimeCreated, Id, ProviderName, Message |
    Export-Csv (Join-Path $dossier 'erreurs-systeme.csv') -NoTypeInformation -Encoding UTF8

Write-Output "Collecte terminée : $dossier"</code></pre>
<pre class="terminal">PS C:&#92;&gt; .&#92;Collecte-Diag.ps1
Collecte terminée : C:&#92;Users&#92;adm.dupont&#92;AppData&#92;Local&#92;Temp&#92;diag-PC-SIE-012-20261120-0914</pre>

<div class="callout cas"><strong>Cas réel</strong><p>Les utilisateurs de l'agence de Grenoble se plaignent de coupures de quelques secondes dans leurs sessions sur l'application de suivi des tournées, plusieurs fois par heure. Les ping ponctuels réussissent tous. Le technicien lance depuis SRV-LNX01 un <code>mtr -n -r -c 600 10.20.20.254</code> (dix minutes) : 4 % de perte apparaissent au saut 2 et persistent jusqu'à la destination, avec des pointes de latence à plus de 200 ms. Une capture tcpdump sur SRV-LNX01, filtrée sur le réseau de l'agence, montre de nombreuses retransmissions TCP. Le dossier transmis à l'opérateur (sorties mtr horodatées, statistiques de retransmission) lui permet de localiser rapidement un défaut sur la ligne de l'agence. Sans mesure chiffrée, la réclamation « ça coupe de temps en temps » aurait été classée sans suite.</p></div>

<h2>12. Tableau de référence Windows, Linux et Cisco</h2>
<table>
  <thead><tr><th>Question</th><th>Windows</th><th>Linux</th><th>Cisco IOS</th></tr></thead>
  <tbody>
    <tr><td>État des interfaces</td><td><code>Get-NetAdapter</code></td><td><code>ip -br link</code></td><td><code>show ip interface brief</code>, <code>show interfaces status</code></td></tr>
    <tr><td>Configuration IP</td><td><code>ipconfig /all</code>, <code>Get-NetIPConfiguration</code></td><td><code>ip -br a</code>, <code>resolvectl status</code></td><td><code>show running-config interface</code></td></tr>
    <tr><td>Table de routage</td><td><code>route print</code>, <code>Get-NetRoute</code></td><td><code>ip route</code></td><td><code>show ip route</code></td></tr>
    <tr><td>Voisins de couche 2</td><td><code>arp -a</code>, <code>Get-NetNeighbor</code></td><td><code>ip neigh</code></td><td><code>show arp</code>, <code>show mac address-table</code></td></tr>
    <tr><td>Joignabilité</td><td><code>ping</code>, <code>Test-NetConnection</code></td><td><code>ping</code></td><td><code>ping</code></td></tr>
    <tr><td>Chemin</td><td><code>tracert</code>, <code>pathping</code></td><td><code>traceroute</code>, <code>tracepath</code>, <code>mtr</code></td><td><code>traceroute</code></td></tr>
    <tr><td>Résolution de noms</td><td><code>nslookup</code>, <code>Resolve-DnsName</code></td><td><code>dig</code>, <code>getent hosts</code></td><td><code>show hosts</code></td></tr>
    <tr><td>Port distant</td><td><code>Test-NetConnection -Port</code></td><td><code>nc -zv</code>, <code>curl</code></td><td><code>telnet 10.10.10.20 445</code> (test rudimentaire)</td></tr>
    <tr><td>Ports en écoute</td><td><code>netstat -ano</code>, <code>Get-NetTCPConnection</code></td><td><code>ss -tulpn</code></td><td><code>show control-plane host open-ports</code></td></tr>
    <tr><td>Capture</td><td>Wireshark, <code>pktmon</code></td><td><code>tcpdump</code></td><td><code>monitor session</code> (SPAN)</td></tr>
    <tr><td>Journaux</td><td><code>eventvwr.msc</code>, <code>Get-WinEvent</code></td><td><code>journalctl</code>, <code>/var/log</code></td><td><code>show logging</code></td></tr>
    <tr><td>Voisins d'équipement</td><td>(pas d'outil intégré)</td><td><code>lldpctl</code></td><td><code>show cdp neighbors</code>, <code>show lldp neighbors</code></td></tr>
  </tbody>
</table>

<h2>Conclusion</h2>
<p>Une boîte à outils efficace ne se juge pas au nombre d'outils mais à la rapidité avec laquelle on prend le bon. Rangez-les par question : répond-elle, par où, sous quel nom, avec quelle configuration, sur quel port, avec quel contenu, par quel processus, selon quels journaux, sous quelles stratégies, sur quel matériel. Préférez les outils non intrusifs, conservez leurs sorties, et sachez lire ce qu'elles disent vraiment : une perte qui ne persiste pas jusqu'à la destination, un <code>NXDOMAIN</code>, un PID 4, un événement 4740. Le chapitre suivant (m15-c04) traite l'autre moitié du métier : l'organisation du support, les tickets et la communication avec l'utilisateur.</p>
`,
  resume: [
    "On choisit un outil en fonction de la question posée : joignabilité, chemin, nom, configuration, port, contenu, processus, journaux, stratégies, matériel.",
    "Les outils non intrusifs passent avant ceux qui modifient l'état ; leurs sorties se conservent dans le ticket.",
    "tracert montre le chemin ; pathping et mtr mesurent la perte par saut ; seule la perte qui persiste jusqu'à la destination est significative.",
    "nslookup interroge directement le serveur DNS ; Resolve-DnsName et getent passent par le client du poste (cache, fichier hosts) ; NXDOMAIN et SERVFAIL n'ont pas le même sens.",
    "netstat -ano, Get-NetTCPConnection et ss -tulpn relient un port à un processus ; Test-NetConnection, nc et curl testent le port depuis le client.",
    "Dans Windows PowerShell 5.1, curl est un alias d'Invoke-WebRequest : il faut taper curl.exe.",
    "Une capture se prépare : filtre de capture BPF, filtre d'affichage Wireshark, point de capture (extrémité, port miroir SPAN, TAP) et autorisation préalable.",
    "Process Explorer détaille les processus, Process Monitor révèle les ACCESS DENIED et NAME NOT FOUND, Autoruns liste tout ce qui démarre automatiquement.",
    "Get-WinEvent -FilterHashtable et journalctl filtrent les journaux ; les identifiants 41, 6008, 1074, 4625 et 4740 sont à connaître.",
    "gpresult /r montre les GPO appliquées et filtrées ; un nouveau groupe n'entre dans le jeton qu'à la session suivante.",
    "La clé USB d'intervention (multi-images, WinRE, Linux autonome, MemTest86, outils portables, scripts de collecte) doit être chiffrée, vérifiée et tenue à jour."
  ],
  glossaire: [
    { terme: "TTL", definition: "Time To Live : compteur d'un paquet IP décrémenté à chaque routeur ; sa valeur dans une réponse ping donne un indice sur le système distant et le nombre de sauts." },
    { terme: "pathping", definition: "Outil Windows qui détermine le chemin vers une destination puis mesure la perte et la latence à chaque routeur." },
    { terme: "mtr", definition: "Outil Linux combinant traceroute et ping, qui mesure en continu la perte et la latence de chaque saut." },
    { terme: "NXDOMAIN", definition: "Réponse DNS indiquant que le nom demandé n'existe pas dans la zone." },
    { terme: "SERVFAIL", definition: "Réponse DNS indiquant que le serveur n'a pas pu traiter la requête (redirecteur injoignable, zone défaillante)." },
    { terme: "PID", definition: "Process Identifier : numéro unique attribué par le système à un processus en cours d'exécution." },
    { terme: "Filtre de capture", definition: "Expression BPF qui détermine les paquets enregistrés par tcpdump ou Wireshark ; ce qui est exclu est perdu." },
    { terme: "Filtre d'affichage", definition: "Expression Wireshark qui masque ou montre des paquets déjà capturés, sans rien supprimer." },
    { terme: "Port miroir", definition: "Fonction d'un commutateur qui recopie le trafic d'un ou plusieurs ports vers un port d'analyse (SPAN chez Cisco)." },
    { terme: "TAP réseau", definition: "Boîtier passif inséré sur un lien, qui recopie le trafic vers un analyseur sans le perturber." },
    { terme: "Sysinternals", definition: "Suite gratuite d'outils de diagnostic Windows publiée par Microsoft (Process Explorer, Process Monitor, Autoruns, TCPView)." },
    { terme: "Process Monitor", definition: "Outil Sysinternals qui enregistre en temps réel les accès aux fichiers, au registre et au réseau de chaque processus." },
    { terme: "Autoruns", definition: "Outil Sysinternals qui liste tous les programmes, services, tâches et extensions lancés automatiquement." },
    { terme: "SMART", definition: "Technologie d'autosurveillance des disques qui expose des compteurs annonçant une défaillance probable." },
    { terme: "Générateur de tonalité", definition: "Outil qui injecte un signal dans un câble pour le retrouver avec une sonde dans une baie de brassage." },
    { terme: "Clé USB d'intervention", definition: "Support amovible préparé par le technicien, contenant images démarrables, outils portables et scripts de diagnostic." }
  ],
  videos: [
    { type: "recherche", titre: "Wireshark tutoriel français filtres", detail: "Prise en main de Wireshark, différence entre filtres de capture et filtres d'affichage, analyse d'échanges DNS et TCP." },
    { type: "recherche", titre: "Process Monitor Sysinternals tutoriel français", detail: "Utilisation des filtres de Procmon pour retrouver un accès refusé ou un fichier manquant." },
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels en français sur PowerShell (Get-WinEvent, Test-NetConnection), gpresult et les outils Sysinternals." },
    { type: "recherche", titre: "commandes réseau Windows ping tracert pathping nslookup", detail: "Démonstrations des commandes de diagnostic réseau de Windows et de la lecture de leurs sorties." },
    { type: "chaine", titre: "Xavki", detail: "Vidéos en français sur Linux et les outils en ligne de commande : rechercher tcpdump, ss, dig et journalctl." }
  ]
});

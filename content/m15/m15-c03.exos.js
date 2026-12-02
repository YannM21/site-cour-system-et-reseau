COURSE.registerExos({
  id: "m15-c03",
  exercices: [
    {
      titre: "Une question, un outil",
      niveau: 1,
      enonce: `
<p>Pour chacune des questions suivantes, posées pendant des dépannages chez Transports Durand, citez l'outil ou la commande qui y répond, sous Windows et sous Linux quand les deux existent, et précisez s'il est intrusif.</p>
<ol>
  <li>Le service web de SRV-LNX01 écoute-t-il, et sur quelle adresse ?</li>
  <li>À quel saut se perdent les paquets entre le siège et l'agence de Grenoble ?</li>
  <li>Quel processus verrouille le fichier que l'utilisateur ne peut pas supprimer ?</li>
  <li>Le serveur DNS 10.10.10.10 connaît-il le nom <code>srv-fic01.ad.durand-transports.example</code>, indépendamment du cache du poste ?</li>
  <li>Pourquoi la GPO de mappage du lecteur P: ne s'applique-t-elle pas à j.martin ?</li>
  <li>Sur quel port du commutateur le serveur SRV-LNX01 est-il raccordé, sans se déplacer ?</li>
  <li>Quel compte a été verrouillé ce matin, et depuis quel ordinateur viennent les échecs ?</li>
  <li>Quels programmes se lancent au démarrage de ce poste lent, en dehors de ceux de Microsoft ?</li>
</ol>`,
      correction: `
<ol>
  <li>Sur le serveur : <code>sudo ss -tulpn</code> (Linux) ; l'équivalent Windows serait <code>netstat -ano</code> ou <code>Get-NetTCPConnection -State Listen</code>. Depuis un client : <code>Test-NetConnection 10.10.10.30 -Port 443</code> ou <code>nc -zv -w 3 10.10.10.30 443</code>. Non intrusif.</li>
  <li><code>pathping</code> (Windows) ou <code>mtr -n -r -c 100</code> (Linux), qui mesurent la perte à chaque saut ; <code>tracert</code> ne montre que le chemin. Non intrusif, mais <code>pathping</code> dure plusieurs minutes : prévenir l'utilisateur.</li>
  <li>Process Explorer, recherche <em>Find Handle or DLL</em> sur le nom du fichier. Non intrusif (la fermeture du descripteur, elle, le serait).</li>
  <li><code>nslookup srv-fic01.ad.durand-transports.example 10.10.10.10</code> ou <code>Resolve-DnsName ... -Server 10.10.10.10 -DnsOnly</code> sous Windows ; <code>dig @10.10.10.10 srv-fic01.ad.durand-transports.example</code> sous Linux. <code>nslookup</code> interroge directement le serveur, sans cache ni fichier hosts. Non intrusif.</li>
  <li><code>gpresult /r /scope user</code> sous la session de j.martin : la section des objets filtrés indique la raison (« Refusé (Sécurité) », filtre WMI). Compléter par <code>whoami /groups</code>. Non intrusif ; <code>gpupdate /force</code>, lui, est une action.</li>
  <li><code>lldpctl</code> sur SRV-LNX01 (démon <code>lldpd</code>), ou <code>show cdp neighbors</code> et <code>show mac address-table</code> sur les commutateurs. Non intrusif.</li>
  <li>Sur le contrôleur de domaine, l'événement <strong>4740</strong> du journal Sécurité : <code>Get-WinEvent -ComputerName SRV-DC01 -FilterHashtable @{ LogName = 'Security'; Id = 4740 } -MaxEvents 20</code> (invite élevée). Il indique le compte et l'ordinateur d'origine des échecs. Non intrusif.</li>
  <li>Autoruns avec l'option <em>Hide Microsoft Entries</em>. Lecture non intrusive ; décocher une entrée est une modification, réversible.</li>
</ol>`
    },
    {
      titre: "Relier un port à un processus et lire un TTL",
      niveau: 1,
      enonce: `
<p>Un technicien installe sur PC-SIE-012 un logiciel qui refuse de démarrer : « le port 8080 est déjà utilisé ». Il relève (sortie présentée comme exemple représentatif, au format relevé sur Windows 11) :</p>
<pre class="terminal">C:&#92;&gt; netstat -ano | findstr LISTENING
  TCP    0.0.0.0:135            0.0.0.0:0              LISTENING       1920
  TCP    0.0.0.0:445            0.0.0.0:0              LISTENING       4
  TCP    0.0.0.0:3389           0.0.0.0:0              LISTENING       1188
  TCP    127.0.0.1:8080         0.0.0.0:0              LISTENING       26672</pre>
<ol>
  <li>Quel PID occupe le port 8080, et sur quelle adresse ? Ce port est-il joignable depuis un autre poste ?</li>
  <li>Écrivez deux façons de retrouver le nom du programme correspondant, dont une commande PowerShell qui affiche directement le nom du processus à partir du port.</li>
  <li>Le PID 4 sur le port 445 est-il suspect ?</li>
  <li>Vous pinguez ensuite trois machines depuis PC-SIE-012 et relevez les TTL suivants : SRV-FIC01 : 127 ; SRV-LNX01 : 63 ; RT-SIE-01 (10.10.20.254) : 255. Que vous indiquent ces valeurs ? Quelle précaution faut-il garder ?</li>
</ol>`,
      correction: `
<ol>
  <li>Le PID <strong>26672</strong>, à l'écoute sur <strong>127.0.0.1:8080</strong> : seules les connexions locales sont acceptées ; le port n'est pas joignable depuis un autre poste. Il bloque néanmoins le nouveau logiciel, qui veut écouter sur le même port.</li>
  <li>
    <ul>
      <li><code>Get-Process -Id 26672</code>, ou le Gestionnaire des tâches, onglet Détails, colonne PID ; <code>netstat -abno</code> en invite élevée affiche aussi le nom du programme.</li>
      <li>En une commande :
<pre><code class="lang-powershell">Get-NetTCPConnection -State Listen -LocalPort 8080 |
    Select-Object LocalAddress, LocalPort, OwningProcess,
        @{ Name = 'Processus'; Expression = { (Get-Process -Id $_.OwningProcess).ProcessName } }</code></pre></li>
    </ul>
  Ensuite, on décide : arrêter ou reconfigurer l'autre programme, ou configurer le nouveau logiciel sur un autre port.</li>
  <li>Non : le PID 4 correspond au processus <strong>System</strong>. Le port 445 (SMB) est géré par le noyau : c'est normal sur tout poste Windows.</li>
  <li>Les TTL initiaux habituels sont 128 (Windows), 64 (Linux) et 255 (beaucoup d'équipements réseau), diminués de 1 par routeur traversé. SRV-FIC01 : 127, donc probablement Windows derrière un routeur (la passerelle du VLAN 20) ; SRV-LNX01 : 63, probablement Linux derrière un routeur ; RT-SIE-01 : 255, équipement réseau directement joint. Précaution : ce n'est qu'un <strong>indice</strong>, ces valeurs se modifient ; on ne conclut pas sur le seul TTL.</li>
</ol>`
    },
    {
      titre: "Lire tracert et mtr sans se tromper",
      niveau: 2,
      enonce: `
<p>Quatre relevés ont été faits pour des tickets différents (exemples représentatifs). Pour chacun, dites s'il révèle une panne, où chercher, et pourquoi.</p>
<p><strong>Relevé A</strong>, depuis PC-SIE-012 :</p>
<pre class="terminal">C:&#92;&gt; tracert -d 10.20.20.15

Détermination de l'itinéraire vers 10.20.20.15 avec un maximum de 30 sauts.

  1    &lt;1 ms    &lt;1 ms    &lt;1 ms  10.10.20.254
  2     *        *        *     Délai d'attente de la demande dépassé.
  3     9 ms     9 ms     8 ms  10.20.20.15

Itinéraire déterminé.</pre>
<p><strong>Relevé B</strong>, depuis PC-SIE-012 :</p>
<pre class="terminal">C:&#92;&gt; tracert -d 198.51.100.80

Détermination de l'itinéraire vers 198.51.100.80 avec un maximum de 30 sauts.

  1    &lt;1 ms    &lt;1 ms    &lt;1 ms  10.10.20.254
  2     *        *        *     Délai d'attente de la demande dépassé.
  3     *        *        *     Délai d'attente de la demande dépassé.
  4     *        *        *     Délai d'attente de la demande dépassé.</pre>
<p><strong>Relevé C</strong> et <strong>relevé D</strong>, depuis SRV-LNX01 :</p>
<pre class="terminal">$ mtr -n -r -c 100 10.20.20.15
HOST: SRV-LNX01                   Loss%   Snt   Last   Avg  Best  Wrst StDev
  1.|-- 10.10.10.254               0.0%   100    0.4   0.5   0.3   1.0   0.1
  2.|-- 10.255.0.2                35.0%   100    9.6  10.1   8.8  14.2   0.9
  3.|-- 10.20.20.15                0.0%   100    9.9  10.4   9.1  15.0   1.0

$ mtr -n -r -c 100 10.20.20.15
HOST: SRV-LNX01                   Loss%   Snt   Last   Avg  Best  Wrst StDev
  1.|-- 10.10.10.254               0.0%   100    0.5   0.5   0.3   0.9   0.1
  2.|-- 10.255.0.2                 8.0%   100   10.2  14.8   8.9  96.4  12.7
  3.|-- 10.20.20.15                8.0%   100   10.6  15.3   9.2  98.1  13.0</pre>
<p>Pour le relevé B, écrivez aussi la commande qui permettrait de savoir si un service web précis de 198.51.100.80 répond malgré tout, et expliquez pourquoi elle peut réussir là où <code>tracert</code> échoue.</p>`,
      correction: `
<ul>
  <li><strong>Relevé A : pas de panne.</strong> Le chemin aboutit (« Itinéraire déterminé », la destination répond au saut 3). Le saut 2, RT-GRE-01, ne répond pas aux sondes : il ne renvoie pas les messages ICMP de délai dépassé, ou une ACL les filtre. Une ligne d'astérisques au milieu d'un chemin qui aboutit n'est pas une panne.</li>
  <li><strong>Relevé B : le chemin s'interrompt après 10.10.20.254</strong>, puisque les astérisques persistent jusqu'à la fin. On cherche juste après le dernier saut qui a répondu : la route de RT-SIE-01 vers le pare-feu, FW-SIE-01 lui-même (règle, NAT) ou la liaison opérateur. Mais attention : <code>tracert</code> utilise ICMP ; un pare-feu qui filtre ICMP vers Internet produit la même sortie alors que le Web fonctionne. Test complémentaire :
<pre><code class="lang-powershell">Test-NetConnection 198.51.100.80 -Port 443
curl.exe -I https://198.51.100.80</code></pre>
  Ces tests utilisent TCP sur le port réel du service, que le pare-feu laisse passer s'il est autorisé : ils peuvent réussir alors que les sondes ICMP sont bloquées. Sous Linux, <code>traceroute -T -p 443</code> suit le chemin avec des segments TCP.</li>
  <li><strong>Relevé C : pas de panne.</strong> La perte n'apparaît qu'au saut 2 et ne persiste pas jusqu'à la destination (0 %) : le routeur limite simplement ses réponses ICMP. Seule la perte qui persiste jusqu'à la destination est significative.</li>
  <li><strong>Relevé D : panne réelle.</strong> 8 % de perte apparaissent au saut 2 et se propagent jusqu'à la destination, avec des pointes de latence (Wrst proche de 100 ms, écart type élevé). La liaison inter-sites est dégradée. On conserve les sorties horodatées, on lance une mesure plus longue (<code>-c 600</code>) et on transmet ce dossier chiffré à l'opérateur.</li>
</ul>`
    },
    {
      titre: "nslookup dit oui, l'application dit non",
      niveau: 2,
      enonce: `
<p>L'application de suivi des tournées a été migrée vendredi de 10.10.10.35 vers SRV-LNX01 (10.10.10.30), et l'enregistrement DNS a été mis à jour. Lundi, PC-SIE-012 n'atteint toujours pas l'application, alors que ses voisins y accèdent. Vous relevez (exemples représentatifs ; format de <code>nslookup</code> relevé sur Windows 11) :</p>
<pre class="terminal">C:&#92;&gt; nslookup suivi.durand-transports.example
Serveur :   srv-dc01.ad.durand-transports.example
Address:  10.10.10.10

Nom :    suivi.durand-transports.example
Address:  10.10.10.30</pre>
<p><code>Resolve-DnsName suivi.durand-transports.example</code> renvoie 10.10.10.35, alors que <code>Resolve-DnsName suivi.durand-transports.example -NoHostsFile</code> renvoie 10.10.10.30.</p>
<ol>
  <li>Pourquoi <code>nslookup</code> et <code>Resolve-DnsName</code> ne donnent-ils pas le même résultat ? Quelle est la cause ?</li>
  <li>Quelle correction appliquez-vous, et dans quel ordre ? Comment vérifiez-vous ?</li>
  <li>Sur un serveur Debian, trois appels à <code>dig</code> donnent respectivement : <code>status: NXDOMAIN</code> ; <code>status: SERVFAIL</code> ; aucune réponse et le message <code>;; no servers could be reached</code>. Interprétez chacun et indiquez où chercher.</li>
  <li>Sous Linux, quelle commande résout un nom « comme une application », fichier <code>/etc/hosts</code> compris ?</li>
</ol>`,
      correction: `
<ol>
  <li><code>nslookup</code> interroge <strong>directement le serveur DNS</strong> : il ne consulte ni le cache du poste ni le fichier hosts. Il prouve que le serveur 10.10.10.10 est à jour. <code>Resolve-DnsName</code> passe par le client DNS de Windows, comme les applications ; il renvoie l'ancienne adresse, que <code>-NoHostsFile</code> fait disparaître. Cause : une <strong>entrée ancienne dans le fichier hosts</strong> du poste (ajoutée par un ancien test ou par l'installateur de l'ancienne application), qui court-circuite le DNS. Les voisins, sans cette entrée, fonctionnent.</li>
  <li>Ouvrir le fichier hosts du poste avec un éditeur lancé en administrateur, supprimer (ou commenter) la ligne <code>10.10.10.35 suivi.durand-transports.example</code>, puis vider le cache : <code>ipconfig /flushdns</code> ou <code>Clear-DnsClientCache</code>. Vérification : <code>Resolve-DnsName suivi.durand-transports.example</code> sans option renvoie 10.10.10.30, puis l'utilisateur ouvre l'application. Noter dans le ticket l'origine probable de l'entrée et vérifier les autres postes qui ont connu l'ancienne application.</li>
  <li>
    <ul>
      <li><strong>NXDOMAIN</strong> : le serveur a répondu, et le nom n'existe pas dans la zone. Erreur de saisie ou enregistrement manquant : vérifier l'orthographe, puis la zone.</li>
      <li><strong>SERVFAIL</strong> : le serveur a répondu qu'il n'a pas pu traiter la requête : redirecteur injoignable, zone défaillante ou problème de DNSSEC. On regarde le serveur DNS et ses journaux.</li>
      <li><strong>Aucune réponse</strong> (« no servers could be reached ») : le serveur n'a pas répondu du tout : service DNS arrêté, serveur éteint ou filtrage du port 53. On teste la joignabilité du serveur et le port 53 (TCP avec <code>nc -zv</code>).</li>
    </ul>
  </li>
  <li><code>getent hosts suivi.durand-transports.example</code> (ou <code>resolvectl query</code> avec systemd-resolved) : la résolution suit <code>/etc/nsswitch.conf</code>, fichier <code>/etc/hosts</code> compris, comme une application.</li>
</ol>`
    },
    {
      titre: "Interroger les journaux et les stratégies",
      niveau: 2,
      enonce: `
<p>Écrivez la commande qui répond à chaque besoin, puis indiquez ce que vous cherchez dans le résultat.</p>
<ol>
  <li>PC-SIE-012 a redémarré tout seul plusieurs fois cette semaine : retrouvez les arrêts non propres et les redémarrages demandés sur les sept derniers jours.</li>
  <li>Un service d'impression s'arrête de façon inattendue sur SRV-FIC01 : affichez les événements correspondants des trois derniers jours.</li>
  <li>Le compte s.bernard se verrouille plusieurs fois par jour : identifiez l'ordinateur d'origine des échecs, depuis votre poste d'administration.</li>
  <li>Sur SRV-LNX01, affichez les erreurs depuis le démarrage, puis la fin du journal du démarrage précédent. À quelle condition la seconde commande fonctionne-t-elle ?</li>
  <li>Le groupe GG-Comptabilite a été ajouté ce matin au compte de Lucas Petit, mais il n'accède toujours pas au partage Comptabilité. <code>gpresult /r /scope user</code> ne mentionne pas ce groupe. Quelle est l'explication la plus probable, et que faites-vous ?</li>
</ol>`,
      correction: `
<ol>
  <li>
<pre><code class="lang-powershell">Get-WinEvent -FilterHashtable @{ LogName = 'System'; Id = 41, 6008, 1074; StartTime = (Get-Date).AddDays(-7) } |
    Select-Object TimeCreated, Id, ProviderName</code></pre>
  41 (Kernel-Power) et 6008 signalent un arrêt non propre (coupure, blocage, écran bleu) ; 1074 un arrêt demandé, avec le processus et le compte à l'origine. Si seuls des 1074 de Windows Update apparaissent, ce ne sont pas des pannes mais des redémarrages de mise à jour : piste toute différente. <code>-FilterHashtable</code> filtre côté système : bien plus rapide que <code>Where-Object</code>.</li>
  <li>
<pre><code class="lang-powershell">Get-WinEvent -ComputerName SRV-FIC01 -FilterHashtable @{ LogName = 'System'; Id = 7000, 7031, 7034; StartTime = (Get-Date).AddDays(-3) }</code></pre>
  7031 et 7034 indiquent un arrêt inattendu d'un service, 7000 un échec de démarrage. On relève les heures et on cherche ce qui coïncide (travail d'impression précis, pilote, mise à jour).</li>
  <li>
<pre><code class="lang-powershell">Get-WinEvent -ComputerName SRV-DC01 -FilterHashtable @{ LogName = 'Security'; Id = 4740 } -MaxEvents 20</code></pre>
  En invite élevée, avec le compte d'administration. L'événement 4740 contient le nom de l'ordinateur appelant : souvent un ancien poste, un téléphone ou un lecteur réseau qui garde l'ancien mot de passe.</li>
  <li><code>journalctl -p err -b</code>, puis <code>journalctl -b -1 -e</code>. La seconde ne fonctionne que si le <strong>journal est persistant</strong>, c'est-à-dire conservé sur disque ; sinon il n'existe aucun journal du démarrage précédent.</li>
  <li>Le <strong>jeton</strong> de l'utilisateur a été construit à l'ouverture de sa session, avant l'ajout au groupe : il ne contient pas le nouveau groupe. <code>whoami /groups</code> le confirme. Il faut <strong>fermer puis rouvrir la session</strong> ; ensuite, <code>whoami /groups</code> doit lister GG-Comptabilite, et l'accès doit fonctionner. Inutile de toucher aux droits du partage.</li>
</ol>`
    },
    {
      titre: "Préparer une capture et une analyse Sysinternals",
      niveau: 3,
      enonce: `
<p>Deux incidents résistent aux outils simples.</p>
<p><strong>Incident 1</strong> : depuis PC-SIE-012 (10.10.20.117), l'application de suivi des tournées (HTTPS, SRV-LNX01, 10.10.10.30) se bloque de temps en temps au milieu d'un chargement. Ping et tests de port réussissent. L'équipe réseau affirme que « le serveur ne répond pas », l'équipe système que « le réseau perd des paquets ».</p>
<ol>
  <li>Où capturez-vous, et pourquoi ne suffit-il pas de brancher votre portable sur une prise libre du commutateur ?</li>
  <li>Écrivez la commande tcpdump à lancer sur SRV-LNX01 (interface <code>enp1s0</code>) qui enregistre seulement ce flux dans un fichier.</li>
  <li>Donnez trois filtres d'affichage Wireshark utiles pour trancher le débat.</li>
  <li>Si l'on devait capturer côté poste avec un port miroir sur SW-SIE-02 (poste sur Fa0/12, portable sur le port inutilisé Fa0/21), écrivez la configuration et la commande à ne pas oublier à la fin.</li>
  <li>Quelles précautions s'imposent avant et après la capture ?</li>
</ol>
<p><strong>Incident 2</strong> : le logiciel fictif ScanDocPro, installé sur PC-SIE-012, affiche « Erreur d'initialisation » pour s.bernard et fonctionne pour adm.dupont. Le même poste démarre par ailleurs très lentement depuis l'installation.</p>
<ol start="6">
  <li>Décrivez pas à pas l'analyse avec Process Monitor, et ce que vous cherchez dans la colonne <em>Result</em>.</li>
  <li>Quel outil utilisez-vous pour la lenteur au démarrage, avec quelle option, et comment agir de façon réversible ?</li>
</ol>`,
      correction: `
<p><strong>Incident 1</strong></p>
<ol>
  <li>Un commutateur n'envoie à un port que les trames destinées à ce port : un portable branché sur une prise libre ne voit pas le trafic du poste. On capture à une <strong>extrémité</strong> (le serveur, le plus simple ici), ou par un port miroir, ou avec un TAP. Capturer aux deux extrémités en même temps est l'idéal pour trancher : un paquet émis d'un côté et absent de l'autre a été perdu en chemin.</li>
  <li>
<pre><code class="lang-bash">sudo tcpdump -i enp1s0 -nn -w /tmp/pc-sie-012.pcap host 10.10.20.117 and port 443</code></pre>
  Le filtre de capture BPF limite l'enregistrement à ce poste et à ce port ; ce qui est exclu est perdu, d'où un filtre ni trop large ni trop étroit. On reproduit le blocage, on arrête par <kbd>Ctrl</kbd>+<kbd>C</kbd>, puis on ouvre le fichier dans Wireshark.</li>
  <li><code>tcp.analysis.retransmission</code> (des retransmissions prouvent des pertes sur le chemin) ; <code>tcp.flags.reset == 1</code> (connexion coupée brutalement : par qui ?) ; <code>tls.handshake.type == 1</code> (débuts de négociation TLS et nom demandé). <code>ip.addr == 10.10.20.117</code> isole le poste s'il fallait élargir.</li>
  <li>
<pre><code class="lang-cisco">SW-SIE-02(config)# monitor session 1 source interface FastEthernet0/12 both
SW-SIE-02(config)# monitor session 1 destination interface FastEthernet0/21
SW-SIE-02(config)# end
SW-SIE-02# show monitor session 1</code></pre>
  Le port Fa0/21, désactivé dans le VLAN 998 comme tout port inutilisé (m07-c03), est réactivé au préalable (<code>no shutdown</code>). Et à la fin : <code>no monitor session 1</code> en configuration globale, puis <code>shutdown</code> sur Fa0/21. Un port miroir oublié est une fuite d'information et une source de saturation.</li>
  <li>Avant : autorisation du responsable, périmètre et durée strictement nécessaires. Après : fichier stocké dans un emplacement protégé, supprimé à la clôture du ticket. Une capture contient des données personnelles et parfois des secrets (cadre en m13-c06).</li>
</ol>
<p><strong>Incident 2</strong></p>
<ol start="6">
  <li>Sous la session de s.bernard (ou avec ses droits) : lancer Procmon, arrêter la capture, vider l'affichage ; filtre <em>Process Name is</em> l'exécutable de ScanDocPro ; reprendre la capture, reproduire l'erreur, arrêter immédiatement. Chercher dans <em>Result</em> les <code>ACCESS DENIED</code> (droits insuffisants sur un fichier ou une clé) et les <code>NAME NOT FOUND</code> ou <code>PATH NOT FOUND</code>, en se concentrant sur les <strong>dernières lignes avant l'erreur</strong> : beaucoup de NAME NOT FOUND sont normaux. Typiquement, un ACCESS DENIED en écriture sur un fichier de configuration sous <code>C:&#92;ProgramData</code>, réglé par une modification ciblée des droits NTFS validée avec l'éditeur ; réinstaller reproduirait les mêmes droits.</li>
  <li><strong>Autoruns</strong>, avec <em>Hide Microsoft Entries</em> pour faire ressortir les ajouts (programme de démarrage, service, tâche planifiée de ScanDocPro). On <strong>décoche</strong> l'entrée suspecte, ce qui la désactive sans la supprimer, on redémarre et on mesure. S'il y avait le moindre soupçon de compromission, on observerait sans rien modifier et on escaladerait.</li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Un utilisateur se plaint de coupures intermittentes. Quelle commande Linux laisse tourner un ping horodaté ?", choix: ["ping -c 4 10.10.10.20", "ping -D 10.10.10.20", "ping -t 10.10.10.20", "ping -n 10 10.10.10.20"], bonne: 1, explication: "Sous Linux, ping est continu par défaut et -D horodate chaque réponse, ce qui permet de corréler les coupures avec les journaux. -t et -n sont des options de la version Windows ; -c limite le nombre de requêtes." },
      { q: "Une réponse ping affiche TTL=63. Quelle est l'interprétation la plus prudente ?", choix: ["La machine est certainement un routeur Cisco", "La machine est un poste Windows directement joint", "Probablement une machine Linux située derrière un routeur, sans certitude", "La réponse a traversé 63 routeurs"], bonne: 2, explication: "Les TTL initiaux habituels sont 128 (Windows), 64 (Linux) et 255 (équipements réseau), diminués de 1 par routeur. 63 suggère Linux derrière un routeur, mais ces valeurs se modifient : c'est un indice, pas une preuve." },
      { q: "Dans un tracert, le saut 2 affiche des astérisques, mais le saut 3 est la destination, qui répond. Que concluez-vous ?", choix: ["Le routeur du saut 2 ne répond pas aux sondes, sans que ce soit une panne", "La liaison du saut 2 est coupée et le trafic passe par un autre chemin de secours", "La destination est injoignable", "Il faut redémarrer le routeur du saut 2"], bonne: 0, explication: "Le chemin aboutit : le routeur du saut 2 refuse seulement de répondre aux sondes. Seuls des astérisques persistants jusqu'à la fin signalent une interruption." },
      { q: "Un rapport mtr montre 35 % de perte au saut 2 et 0 % à la destination. Que faut-il en penser ?", choix: ["La liaison du saut 2 est gravement dégradée", "La destination ment sur ses statistiques", "Il faut ouvrir un ticket chez l'opérateur avec ces chiffres et les sorties horodatées", "Le routeur limite ses réponses ICMP : sans conséquence pour le trafic"], bonne: 3, explication: "Seule la perte qui persiste jusqu'à la destination est significative. Une perte limitée à un saut intermédiaire traduit un routeur qui limite ses réponses ICMP." },
      { q: "Pourquoi nslookup peut-il répondre correctement alors que l'application obtient une autre adresse ?", choix: ["nslookup utilise un protocole différent du DNS", "nslookup interroge le serveur, sans cache ni fichier hosts", "nslookup ne fonctionne qu'en IPv6", "nslookup interroge toujours un résolveur public au lieu des contrôleurs de domaine"], bonne: 1, explication: "nslookup teste le serveur DNS, pas le poste. L'application passe par le client DNS de Windows, qui consulte le cache et le fichier hosts : une entrée ancienne y court-circuite le DNS." },
      { q: "dig renvoie status: SERVFAIL. Quelle est la signification ?", choix: ["Le nom n'existe pas dans la zone", "Le serveur n'a pas répondu du tout dans le délai imparti à la requête", "Le serveur a répondu qu'il n'a pas pu traiter la requête", "La réponse vient du fichier /etc/hosts"], bonne: 2, explication: "SERVFAIL est une réponse du serveur : il n'a pas pu traiter la requête (redirecteur injoignable, zone défaillante, DNSSEC). NXDOMAIN signifierait un nom inexistant ; l'absence totale de réponse, un serveur muet." },
      { q: "netstat -ano montre le port 445 en écoute avec le PID 4. Qu'en pensez-vous ?", choix: ["C'est normal : le PID 4 est le processus System, qui gère SMB", "C'est suspect : un logiciel malveillant se cache derrière le PID 4", "Le partage de fichiers est désactivé sur ce poste", "Le port est réservé à un service tiers mal installé"], bonne: 0, explication: "Le PID 4 correspond au processus System : le port 445 (SMB) est géré par le noyau sur tout poste Windows." },
      { q: "Dans Windows PowerShell 5.1, curl -I https://suivi.durand-transports.example provoque une erreur. Pourquoi ?", choix: ["Le site refuse les requêtes HEAD", "curl n'est pas installé sur Windows 11", "L'option -I exige des droits d'administrateur", "curl y est un alias d'Invoke-WebRequest : il faut taper curl.exe"], bonne: 3, explication: "Dans Windows PowerShell 5.1, curl est un alias d'Invoke-WebRequest, dont les paramètres diffèrent. curl.exe, livré avec Windows 10 et 11, appelle le vrai curl. PowerShell 7 a supprimé cet alias." },
      { q: "Quelle est la différence entre un filtre de capture et un filtre d'affichage ?", choix: ["Aucune, ce sont deux noms pour la même syntaxe", "La capture choisit ce qui est enregistré ; l'affichage masque sans perdre", "Le filtre d'affichage s'applique avant l'enregistrement et réduit la taille du fichier", "Le filtre de capture n'existe que dans Wireshark"], bonne: 1, explication: "Le filtre de capture (BPF, commun à tcpdump et Wireshark) détermine ce qui est enregistré : ce qui est exclu est perdu. Le filtre d'affichage de Wireshark trie des paquets déjà capturés." },
      { q: "Vous branchez votre portable sur une prise libre de SW-SIE-02 pour observer le trafic de PC-SIE-012. Vous ne voyez presque rien. Pourquoi ?", choix: ["Wireshark ne fonctionne pas sur un portable", "Le poste chiffre tout son trafic", "Le commutateur n'envoie à un port que les trames qui lui sont destinées", "Il faut d'abord vider la table ARP du portable et celle du commutateur SW-SIE-02"], bonne: 2, explication: "Un commutateur aiguille les trames vers le seul port de destination. Pour voir le trafic d'un autre poste, on capture à une extrémité, par un port miroir (SPAN) ou avec un TAP." },
      { q: "Un logiciel échoue sans message clair pour un seul utilisateur. Dans Process Monitor filtré sur son exécutable, que cherchez-vous en priorité ?", choix: ["Un ACCESS DENIED juste avant l'erreur", "Le nombre total de lignes NAME NOT FOUND", "La première ligne de la capture", "Les accès réseau vers Internet"], bonne: 0, explication: "Un ACCESS DENIED ou un NAME NOT FOUND situé juste avant l'échec désigne la cause (droits, fichier absent). De nombreux NAME NOT FOUND sont normaux ailleurs dans la capture." },
      { q: "Quel identifiant d'événement, sur un contrôleur de domaine, indique un verrouillage de compte et l'ordinateur d'origine des échecs ?", choix: ["4624", "6008", "1074", "4740"], bonne: 3, explication: "4740 (journal Sécurité du contrôleur de domaine) signale le verrouillage et l'ordinateur appelant. 4624 est une ouverture de session réussie, 6008 un arrêt inattendu, 1074 un arrêt demandé." },
      { q: "Un utilisateur ajouté ce matin à un groupe n'a toujours pas le droit attendu. Que vérifiez-vous d'abord ?", choix: ["Les droits NTFS du partage, à modifier pour ajouter son compte directement", "S'il a rouvert sa session depuis l'ajout au groupe", "La version de Windows du poste", "La GPO de mappage des lecteurs"], bonne: 1, explication: "Le jeton de l'utilisateur est construit à l'ouverture de session : un nouveau groupe n'y figure qu'après une nouvelle ouverture. whoami /groups le confirme." },
      { q: "Quelle précaution s'impose pour une clé USB d'intervention ?", choix: ["La brancher en priorité sur les postes suspects de compromission", "La laisser non chiffrée pour démarrer sur tous les postes", "Ne jamais mettre à jour les images pour garder une version connue", "La chiffrer et vérifier l'empreinte de chaque image téléchargée"], bonne: 3, explication: "La clé circule de poste en poste : on la chiffre (BitLocker To Go), on vérifie les empreintes avec Get-FileHash ou sha256sum, on la met à jour chaque trimestre et on ne la branche jamais sur un poste suspect." }
    ]
  },
  tp: {
    titre: "Mettre la boîte à outils à l'épreuve sur le laboratoire",
    duree: "2 h 30",
    objectif: "Utiliser sur le laboratoire les outils du chapitre, rangés par question : collecte en lecture seule, chemin et TTL, résolution de noms et fichier hosts, ports et processus, capture ciblée, Process Monitor face à un accès refusé provoqué, journaux d'échec d'authentification et Autoruns, puis vérifier l'intégrité d'une image pour la clé d'intervention.",
    materiel: [
      "La VM SRV-LNX01 (Debian 13, nginx, SSH) à l'adresse 10.10.10.30/24 sur le réseau interne VirtualBox LAB, avec les paquets tcpdump, netcat-openbsd et mtr-tiny",
      "Une VM Windows 11 (évaluation) sur LAB, à l'adresse de laboratoire 10.10.10.117/24, avec un compte local standard « stagiaire » en plus du compte administrateur",
      "Wireshark et la suite Sysinternals installés au préalable sur la VM Windows (téléchargés depuis les sites officiels, par une carte NAT temporaire)",
      "Une image ISO téléchargée pour la clé d'intervention, par exemple l'image Debian 13 netinst, avec l'empreinte SHA256 publiée par l'éditeur"
    ],
    etapes: [
      { titre: "Collecter l'état du poste en lecture seule", html: `
<p>Sur la VM Windows, enregistrez le script <code>Collecte-Diag.ps1</code> du cours (UTF-8 avec BOM) et exécutez-le dans une console PowerShell en administrateur :</p>
<pre><code class="lang-powershell">powershell.exe -ExecutionPolicy Bypass -File .&#92;Collecte-Diag.ps1</code></pre>
<p>Ouvrez le dossier créé et retrouvez dans les fichiers : l'adresse et le masque, la table de routage, l'adresse MAC de 10.10.10.30 dans <code>arp.txt</code>, les ports en écoute et les dernières mises à jour. Conservez ce dossier : c'est la référence saine du poste.</p>` },
      { titre: "Joignabilité, TTL et chemin", html: `
<p>Depuis la VM Windows :</p>
<pre><code class="lang-cmd">ping -n 2 10.10.10.30
tracert -d 10.10.10.30
pathping -n -q 20 10.10.10.30</code></pre>
<p>Relevez le TTL de la réponse de SRV-LNX01 et expliquez sa valeur (Linux, aucun routeur entre les deux VM). L'option <code>-q 20</code> réduit le nombre de requêtes par saut pour raccourcir la mesure. Depuis SRV-LNX01, pinguez le poste Windows : la requête échoue probablement, car le pare-feu de Windows bloque par défaut l'écho ICMP entrant sur le profil public. Notez ce résultat : un ping qui échoue ne prouve pas que la machine est injoignable. Lancez enfin <code>mtr -n -r -c 50 10.10.10.117</code> et observez la perte affichée pour la même raison.</p>` },
      { titre: "Résolution de noms : serveur, cache et fichier hosts", html: `
<p>Sur la VM Windows, vérifiez que le fichier hosts (<code>C:/Windows/System32/drivers/etc/hosts</code>, chemin écrit avec des barres obliques, acceptées par Windows et PowerShell) contient la ligne <code>10.10.10.30 srv-lnx01</code>, ajoutée au TP de m15-c01 ; sinon, ajoutez-la avec le Bloc-notes lancé en administrateur. Comparez :</p>
<pre><code class="lang-powershell">Resolve-DnsName srv-lnx01
Resolve-DnsName srv-lnx01 -NoHostsFile
nslookup srv-lnx01
Get-DnsClientCache | Where-Object Entry -like "srv-lnx01*"</code></pre>
<p>Expliquez pourquoi seule la première commande réussit : <code>nslookup</code> interroge directement un serveur DNS (il n'y en a pas dans ce laboratoire) et <code>-NoHostsFile</code> écarte le fichier hosts. Sur SRV-LNX01, comparez de même <code>getent hosts localhost</code> et <code>getent hosts srv-lnx01</code> avec le contenu de <code>/etc/hosts</code>.</p>` },
      { titre: "Ports et processus", html: `
<p>Sur SRV-LNX01 :</p>
<pre><code class="lang-bash">sudo ss -tulpn
ss -tn state established</code></pre>
<p>Identifiez le processus qui écoute sur les ports 22 et 80. Depuis la VM Windows, ouvrez une session SSH vers SRV-LNX01 et relancez <code>ss -tn state established</code> : retrouvez la connexion de 10.10.10.117. Sur la VM Windows :</p>
<pre><code class="lang-powershell">netstat -ano | findstr LISTENING
Get-NetTCPConnection -State Listen -LocalPort 445 |
    Select-Object LocalAddress, LocalPort, OwningProcess,
        @{ Name = 'Processus'; Expression = { (Get-Process -Id $_.OwningProcess).ProcessName } }
Test-NetConnection 10.10.10.30 -Port 80
Test-NetConnection 10.10.10.30 -Port 8080
curl.exe -I http://10.10.10.30/</code></pre>
<p>Expliquez le PID 4 sur le port 445 et la différence entre les deux tests de port.</p>` },
      { titre: "Capturer et filtrer", html: `
<p>Sur SRV-LNX01 (vérifiez le nom de l'interface avec <code>ip -br link</code>, par exemple <code>enp0s3</code> sous VirtualBox), enregistrez seulement les échanges avec le poste :</p>
<pre><code class="lang-bash">sudo tcpdump -i enp0s3 -nn -w /tmp/tp-m15.pcap host 10.10.10.117</code></pre>
<p>Pendant la capture, depuis la VM Windows : <code>curl.exe -I http://10.10.10.30/</code> puis <code>curl.exe http://10.10.10.30:8080/</code> (port fermé). Arrêtez par <kbd>Ctrl</kbd>+<kbd>C</kbd> et relisez le fichier sur le serveur :</p>
<pre><code class="lang-bash">sudo tcpdump -nn -r /tmp/tp-m15.pcap | head -n 20</code></pre>
<p>Puis, sur la VM Windows, lancez Wireshark sur la carte du réseau LAB avec le filtre de capture <code>host 10.10.10.30</code>, refaites les deux requêtes et appliquez successivement les filtres d'affichage <code>tcp.port == 80</code>, <code>tcp.flags.reset == 1</code> et <code>ip.addr == 10.10.10.117</code>. Retrouvez la poignée de main TCP de la première requête et le segment RST qui répond à la seconde. Supprimez ensuite les fichiers de capture.</p>` },
      { titre: "Process Monitor face à un accès refusé", html: `
<p>En administrateur sur la VM Windows, créez un fichier de configuration et interdisez son écriture au groupe Utilisateurs (identifié par son SID, indépendant de la langue) :</p>
<pre><code class="lang-powershell">New-Item -ItemType Directory -Path C:&#92;ProgramData&#92;TestApp -Force
Set-Content -Path C:&#92;ProgramData&#92;TestApp&#92;config.ini -Value "version=1"
icacls C:&#92;ProgramData&#92;TestApp&#92;config.ini /deny "*S-1-5-32-545:(W)"</code></pre>
<p>Ouvrez une session avec le compte « stagiaire ». Lancez Procmon (il demande une élévation : saisissez les identifiants administrateur), arrêtez la capture, videz l'affichage, ajoutez le filtre <em>Process Name is powershell.exe</em>, reprenez la capture, puis exécutez dans une console PowerShell de stagiaire :</p>
<pre><code class="lang-powershell">Set-Content -Path C:&#92;ProgramData&#92;TestApp&#92;config.ini -Value "derniere_ouverture=$(Get-Date)"</code></pre>
<p>PowerShell affiche un accès refusé (exception <code>System.UnauthorizedAccessException</code>, relevée lors de la préparation de ce TP). Arrêtez la capture et trouvez la ligne <code>ACCESS DENIED</code> sur <code>config.ini</code>. Retirez enfin le refus en administrateur : <code>icacls C:&#92;ProgramData&#92;TestApp&#92;config.ini /remove:d "*S-1-5-32-545"</code>, et vérifiez que l'écriture fonctionne.</p>` },
      { titre: "Journaux d'échecs d'authentification", html: `
<p>Depuis la VM Windows, ouvrez une session SSH vers SRV-LNX01 en saisissant volontairement deux fois un mauvais mot de passe. Sur le serveur :</p>
<pre><code class="lang-bash">journalctl -u ssh --since "10 min ago"
journalctl -u ssh --since today | grep "Failed password"</code></pre>
<p>Sur la VM Windows, verrouillez la session puis saisissez deux fois un mauvais mot de passe pour le compte « stagiaire » avant de vous reconnecter. Dans une console PowerShell en administrateur :</p>
<pre><code class="lang-powershell">Get-WinEvent -FilterHashtable @{ LogName = 'Security'; Id = 4625; StartTime = (Get-Date).AddMinutes(-30) } |
    Select-Object TimeCreated, Id, Message -First 5</code></pre>
<p>Relevez l'heure, le compte et le motif de l'échec dans le message. Lancez aussi la commande des arrêts non propres du cours (identifiants 41, 6008, 1074) et interprétez le résultat.</p>` },
      { titre: "Autoruns : repérer un ajout au démarrage", html: `
<p>Sous le compte administrateur, simulez un logiciel non signé qui s'ajoute au démarrage (un programme de Microsoft comme le Bloc-notes serait masqué par l'option <em>Hide Microsoft Entries</em>, qui filtre sur l'éditeur de l'image) :</p>
<pre><code class="lang-powershell">Set-Content -Path C:&#92;ProgramData&#92;TestApp&#92;demarrage.cmd -Value "@echo Programme de demarrage du TP m15", "@pause"
New-ItemProperty -Path "HKCU:&#92;Software&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Run" -Name "TestTP" -Value "C:&#92;ProgramData&#92;TestApp&#92;demarrage.cmd" -PropertyType String</code></pre>
<p>Lancez Autoruns, activez <em>Options, Hide Microsoft Entries</em>, et retrouvez l'entrée « TestTP » dans l'onglet <em>Logon</em>. Décochez-la, fermez puis rouvrez la session : la fenêtre du programme de test ne s'ouvre plus. Recochez-la pour constater la réversibilité, puis supprimez-la définitivement :</p>
<pre><code class="lang-powershell">Remove-ItemProperty -Path "HKCU:&#92;Software&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Run" -Name "TestTP"</code></pre>` },
      { titre: "Préparer la clé d'intervention", html: `
<p>Calculez l'empreinte de l'image téléchargée et comparez-la à celle publiée par l'éditeur (fichier <code>SHA256SUMS</code> pour Debian) :</p>
<pre><code class="lang-powershell">Get-FileHash -Path D:&#92;ISO&#92;debian-13-amd64-netinst.iso -Algorithm SHA256</code></pre>
<p>Adaptez le chemin et le nom du fichier à votre téléchargement. Sous Linux, <code>sha256sum</code> joue le même rôle. Rédigez enfin l'inventaire de votre clé d'intervention selon la liste du cours (gestionnaire multi-images, WinRE, Linux autonome, MemTest86, outils portables, scripts de collecte, documentation hors ligne), avec pour chaque élément sa version, sa source officielle et la date de vérification, et les mesures de protection (chiffrement BitLocker To Go, mise à jour trimestrielle).</p>` }
    ],
    verification: [
      "Le dossier de collecte du poste est créé et ses fichiers sont exploités (adresse, routes, ARP, ports, mises à jour)",
      "Le TTL de SRV-LNX01 est relevé et expliqué, et l'échec du ping vers le poste Windows est attribué à son pare-feu",
      "La différence entre Resolve-DnsName, Resolve-DnsName -NoHostsFile et nslookup face au fichier hosts est démontrée",
      "Les processus en écoute sont identifiés sous Linux et sous Windows, PID 4 compris",
      "La capture contient la poignée de main de la requête réussie et le RST du port fermé, retrouvés par filtre d'affichage",
      "Process Monitor montre l'ACCESS DENIED provoqué, et le refus est retiré",
      "Les échecs d'authentification apparaissent dans journalctl et dans l'événement 4625",
      "L'entrée de démarrage simulée est repérée dans Autoruns, désactivée de façon réversible puis supprimée",
      "L'empreinte SHA256 de l'image correspond à celle de l'éditeur et l'inventaire de la clé est rédigé"
    ],
    pourAllerPlusLoin: `
<p>Sur la VM Windows, réalisez une capture sans rien installer avec l'outil intégré <code>pktmon</code> (consultez son aide avec <code>pktmon help</code>, en invite élevée), convertissez le fichier obtenu au format pcapng et ouvrez-le dans Wireshark. Complétez ensuite le script <code>Collecte-Diag.ps1</code> pour qu'il enregistre aussi <code>Get-NetIPConfiguration</code>, <code>whoami /groups</code> et les erreurs du journal Application, puis comparez le dossier d'un poste sain et celui d'un poste en panne avec <code>Compare-Object</code>, comme en m15-c01.</p>`
  }
});

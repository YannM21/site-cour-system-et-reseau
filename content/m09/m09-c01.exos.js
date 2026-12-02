COURSE.registerExos({
  id: "m09-c01",
  exercices: [
    {
      titre: "Décomposer des noms de domaine",
      niveau: 1,
      enonce: `
<p>Voici quelques noms rencontrés chez Transports Durand :</p>
<ol>
  <li><code>srv-fic01.ad.durand-transports.example.</code></li>
  <li><code>www.durand-transports.example</code></li>
  <li><code>srv-fic01</code></li>
  <li><code>20.10.10.10.in-addr.arpa.</code></li>
</ol>
<p>Questions :</p>
<ol>
  <li>Pour le nom 1, nommez chaque étiquette en partant de la droite (racine, domaine de premier niveau, domaine de deuxième niveau, sous-domaine, hôte).</li>
  <li>Lesquels de ces noms sont des FQDN au sens strict ? Lequel n'en est pas un du tout, et comment le poste le complète-t-il avant d'interroger son serveur DNS ?</li>
  <li>Sous quel domaine de premier niveau se trouve le nom 4, et à quoi ce domaine sert-il ?</li>
  <li>Pourquoi ce parcours utilise-t-il le domaine <code>durand-transports.example</code> et non un domaine en <code>.fr</code> ou en <code>.com</code> ?</li>
  <li>Un collègue écrit <code>SRV-FIC01.AD.Durand-Transports.example</code> dans un script. Le nom sera-t-il résolu ?</li>
</ol>`,
      correction: `
<ol>
  <li>De droite à gauche : le <strong>point final</strong> représente la racine ; <code>example</code> est le <strong>TLD</strong> ; <code>durand-transports</code> le <strong>domaine de deuxième niveau</strong>, celui que l'entreprise a réservé ; <code>ad</code> un <strong>sous-domaine</strong> créé librement par l'entreprise pour son Active Directory ; <code>srv-fic01</code> l'<strong>hôte</strong>. On lit donc un nom de la feuille vers la racine.</li>
  <li>Les noms 1 et 4 sont des FQDN complets, point final compris. Le nom 2 désigne lui aussi un nœud jusqu'à la racine : le point final est simplement omis, car le résolveur l'ajoute implicitement ; dans la pratique, on le considère comme un FQDN. Le nom 3, <code>srv-fic01</code>, est un <strong>nom court</strong> : le poste lui ajoute un <strong>suffixe DNS</strong> (ici <code>ad.durand-transports.example</code>, suffixe principal d'un poste joint au domaine) pour former un FQDN avant d'interroger son serveur.</li>
  <li>Le nom 4 est sous le TLD technique <code>arpa</code>, plus précisément sous <code>in-addr.arpa</code>, qui sert à la <strong>résolution inverse</strong> : retrouver un nom à partir d'une adresse IP (détaillé en m09-c02).</li>
  <li>Le nom <code>example</code> fait partie des noms réservés par la RFC 2606, avec <code>test</code>, <code>invalid</code> et <code>localhost</code> : il ne sera jamais attribué. Utiliser un vrai domaine dans un support de cours risquerait de désigner le domaine réel d'une autre organisation.</li>
  <li>Oui : le DNS ne distingue pas les majuscules des minuscules. Les deux écritures désignent le même nom.</li>
</ol>`
    },
    {
      titre: "Reconstituer une résolution récursive",
      niveau: 1,
      enonce: `
<p>Lundi à 8 h, le poste PC-SIE-012 veut joindre <code>www.durand-transports.example</code>. Ni le poste ni son serveur DNS, SRV-DC01, n'ont la réponse en cache. Les étapes suivantes sont données dans le désordre :</p>
<ol type="A">
  <li>Un serveur du TLD <code>example.</code> renvoie la liste des serveurs faisant autorité <code>ns1</code> et <code>ns2</code>.</li>
  <li>PC-SIE-012 envoie une requête à SRV-DC01.</li>
  <li>SRV-DC01 interroge un serveur racine choisi dans ses indications de racine.</li>
  <li><code>ns1.durand-transports.example</code> répond avec l'adresse et l'indicateur AA.</li>
  <li>SRV-DC01 met en cache les informations reçues et répond au poste.</li>
  <li>Le serveur racine renvoie les serveurs du TLD <code>example.</code> et leurs adresses.</li>
  <li>SRV-DC01 interroge <code>ns1.durand-transports.example</code>.</li>
  <li>SRV-DC01 interroge un serveur du TLD <code>example.</code></li>
</ol>
<ol>
  <li>Remettez les étapes dans l'ordre.</li>
  <li>Quelle requête est récursive ? Lesquelles sont itératives ? Que signifie chaque type de requête ?</li>
  <li>Comment appelle-t-on les réponses A et F ? Comment s'appellent les adresses fournies avec la réponse F ?</li>
  <li>À 8 h 05, un autre poste demande <code>mail.durand-transports.example</code> à SRV-DC01. Quels serveurs SRV-DC01 interroge-t-il cette fois, et pourquoi ?</li>
  <li>Comment SRV-DC01 connaît-il l'adresse des serveurs racine alors que son cache est vide ?</li>
</ol>`,
      correction: `
<ol>
  <li>Ordre : <strong>B, C, F, H, A, G, D, E</strong>.</li>
  <li>La requête B est <strong>récursive</strong> : le poste exige une réponse définitive (ou une erreur) et laisse tout le travail au serveur. Les requêtes C, H et G sont <strong>itératives</strong> : SRV-DC01 demande à chaque serveur la meilleure information dont il dispose, et accepte un renvoi.</li>
  <li>A et F sont des <strong>renvois</strong> (<em>referrals</em>) : le serveur interrogé ne connaît pas la réponse mais désigne des serveurs plus proches de celle-ci, sous forme d'enregistrements NS. Les adresses jointes par la racine sont les <strong>enregistrements de colle</strong> (<em>glue records</em>), qui évitent une résolution supplémentaire pour trouver l'adresse des serveurs du TLD.</li>
  <li>SRV-DC01 interroge <strong>directement <code>ns1</code> (ou <code>ns2</code>)</strong>. À l'étape E, il a mis en cache non seulement la réponse, mais aussi la liste des serveurs faisant autorité pour <code>durand-transports.example</code> ; tant que leur TTL n'a pas expiré, il n'a plus besoin de la racine ni du TLD. C'est ce qui rend le DNS rapide : la racine est rarement sollicitée.</li>
  <li>Par les <strong>indications de racine</strong> (<em>root hints</em>), un petit fichier livré avec le logiciel serveur, qui contient les noms et adresses IPv4 et IPv6 des 13 identités de serveurs racine.</li>
</ol>
<p><strong>Erreur fréquente</strong> : croire que le poste interroge lui-même la racine. Le résolveur client du poste ne parle qu'à son serveur DNS configuré.</p>`
    },
    {
      titre: "Lire des réponses de dig",
      niveau: 2,
      enonce: `
<p>Depuis SRV-LNX01, un technicien lance trois commandes. Les sorties ont été réduites aux lignes utiles.</p>
<pre class="terminal">$ dig www.durand-transports.example
;; -&gt;&gt;HEADER&lt;&lt;- opcode: QUERY, status: NOERROR, id: 20517
;; flags: qr rd ra; QUERY: 1, ANSWER: 2, AUTHORITY: 0, ADDITIONAL: 1
;; ANSWER SECTION:
www.durand-transports.example. 2140 IN	CNAME	durand-transports.example.
durand-transports.example. 2140	IN	A	198.51.100.20
;; SERVER: 10.10.10.10#53(10.10.10.10) (UDP)

$ dig @198.51.100.2 www.durand-transports.example
;; -&gt;&gt;HEADER&lt;&lt;- opcode: QUERY, status: NOERROR, id: 6031
;; flags: qr aa rd; QUERY: 1, ANSWER: 2, AUTHORITY: 0, ADDITIONAL: 1
;; ANSWER SECTION:
www.durand-transports.example. 3600 IN	CNAME	durand-transports.example.
durand-transports.example. 3600	IN	A	198.51.100.20
;; SERVER: 198.51.100.2#53(198.51.100.2) (UDP)

$ dig intarnet.ad.durand-transports.example
;; -&gt;&gt;HEADER&lt;&lt;- opcode: QUERY, status: NXDOMAIN, id: 50813
;; flags: qr aa rd ra; QUERY: 1, ANSWER: 0, AUTHORITY: 1, ADDITIONAL: 1
;; SERVER: 10.10.10.10#53(10.10.10.10) (UDP)</pre>
<p>Le serveur <code>198.51.100.2</code> est <code>ns1.durand-transports.example</code>, hébergé chez le prestataire.</p>
<ol>
  <li>Quel serveur a répondu à la première commande ? La réponse fait-elle autorité ? Justifiez par les indicateurs.</li>
  <li>Expliquez la différence de TTL entre la première réponse (2140) et la deuxième (3600). Dans combien de temps, au plus tard, SRV-DC01 redemandera-t-il ce nom ?</li>
  <li>Que signifie la première ligne de la section ANSWER ?</li>
  <li>Pourquoi le drapeau <code>ra</code> est-il absent de la deuxième réponse ?</li>
  <li>Interprétez la troisième réponse. Pour absorber cette faute de frappe fréquente, l'administrateur crée alors le nom <code>intarnet</code> comme alias de l'intranet… mais un collègue dont le poste avait demandé ce nom quelques secondes plus tôt affirme qu'il « n'existe toujours pas » juste après sa création. Est-ce possible ?</li>
</ol>`,
      correction: `
<ol>
  <li>La ligne <code>SERVER</code> indique <strong>10.10.10.10</strong>, c'est-à-dire SRV-DC01. Les indicateurs sont <code>qr rd ra</code> : <strong>pas de <code>aa</code></strong>, donc la réponse ne fait pas autorité. SRV-DC01 ne gère pas la zone publique : il a répondu depuis son cache ou après une recherche récursive. Ce n'est pas une erreur.</li>
  <li>Le serveur faisant autorité donne le TTL complet fixé par l'administrateur de la zone : 3600 secondes. SRV-DC01, lui, décompte le temps écoulé depuis la mise en cache : il reste <strong>2140 secondes</strong>, soit un peu moins de 36 minutes, avant qu'il ne doive redemander. La réponse a donc été mise en cache il y a 3600 − 2140 = 1460 secondes, environ 24 minutes.</li>
  <li><code>www</code> est un <strong>alias</strong> (enregistrement CNAME) du nom principal <code>durand-transports.example</code>, dont l'adresse est donnée à la ligne suivante.</li>
  <li><code>ra</code> signifie « récursion disponible ». Le serveur du prestataire fait autorité pour la zone mais ne propose pas de récursion à n'importe quel client d'Internet : il répond seulement pour ses zones, avec <code>aa</code>. <code>rd</code> est présent car <code>dig</code> demande la récursion par défaut.</li>
  <li><strong>NXDOMAIN</strong> : le nom n'existe pas. L'indicateur <code>aa</code> montre que SRV-DC01 fait autorité sur la zone interne <code>ad.durand-transports.example</code> : sa réponse est définitive. Oui, la remarque du collègue est possible : les <strong>réponses négatives sont elles aussi mises en cache</strong>, pendant une durée définie dans l'enregistrement SOA de la zone. Un cache qui a mémorisé l'inexistence du nom continue à la donner jusqu'à l'expiration de cette durée.</li>
</ol>
<p><strong>À retenir</strong> : status, flags et section ANSWER suffisent à lire l'essentiel d'une réponse. SERVFAIL aurait signalé un serveur incapable d'obtenir la réponse (délégation ou redirecteur en panne), REFUSED un serveur qui refuse de vous répondre.</p>`
    },
    {
      titre: "nslookup dit oui, l'application dit non",
      niveau: 2,
      enonce: `
<p>Sandrine Bernard (<code>s.bernard</code>, Exploitation, agence de Grenoble) n'accède plus à l'application de suivi des tournées, alors que ses collègues y accèdent. Sur son poste, vous obtenez :</p>
<pre class="terminal">C:&#92;&gt; nslookup srv-lnx01.ad.durand-transports.example
Serveur :   srv-dc01.ad.durand-transports.example
Address:  10.10.10.10

Nom :    srv-lnx01.ad.durand-transports.example
Address:  10.10.10.30

PS C:&#92;&gt; Resolve-DnsName srv-lnx01

Name                                           Type   TTL   Section    IPAddress
----                                           ----   ---   -------    ---------
srv-lnx01.ad.durand-transports.example         A      600   Answer     10.10.10.39</pre>
<ol>
  <li>Pourquoi les deux outils ne donnent-ils pas la même adresse ? Lequel reflète ce que voit le navigateur ?</li>
  <li>Quelles sont les deux causes possibles sur le poste ? Comment les départager ?</li>
  <li>Donnez les commandes PowerShell qui permettent de confirmer la cause, en isolant chaque étage de la résolution.</li>
  <li>Décrivez la correction et la vérification finale.</li>
  <li>Quelle mesure préventive proposez-vous pour l'ensemble du parc ?</li>
</ol>`,
      correction: `
<ol>
  <li><code>nslookup</code> interroge <strong>directement</strong> le serveur DNS, sans passer par le cache du client ni par le fichier hosts : il prouve que SRV-DC01 répond correctement (10.10.10.30). <code>Resolve-DnsName</code> passe par le <strong>client DNS de Windows</strong>, comme une application : c'est lui qui reflète ce que voit le navigateur.</li>
  <li>L'écart vient d'un étage local : une ancienne réponse encore présente dans le <strong>cache du client DNS</strong>, ou une entrée du <strong>fichier hosts</strong> (dont le contenu est préchargé dans ce cache). Pour les départager, on interroge le client DNS en excluant le fichier hosts, et on lit ce fichier : si l'adresse fautive y figure, c'est lui. Une simple entrée de cache, elle, disparaîtrait après un vidage du cache et ne reviendrait pas, puisque le serveur donne la bonne adresse ; une entrée du fichier hosts revient aussitôt après chaque vidage.</li>
  <li>Commandes :
<pre><code class="lang-powershell">Resolve-DnsName srv-lnx01 -NoHostsFile            # sans le fichier hosts
Resolve-DnsName srv-lnx01 -DnsOnly                # DNS seulement, sans LLMNR ni NetBIOS
Get-DnsClientCache -Entry "srv-lnx01*"            # contenu du cache pour ce nom
Get-Content -Path "$env:SystemRoot&#92;System32&#92;drivers&#92;e&#116;c&#92;hosts"</code></pre>
  Si <code>-NoHostsFile</code> donne 10.10.10.30 et que le fichier hosts contient une ligne pour <code>srv-lnx01</code>, la cause est confirmée.</li>
  <li>Ouvrir le fichier hosts dans un éditeur lancé <strong>en administrateur</strong>, supprimer la ligne fautive (en notant son contenu dans le ticket), enregistrer, puis vider le cache avec <code>ipconfig /flushdns</code> ou <code>Clear-DnsClientCache</code>. Vérifier : <code>Resolve-DnsName srv-lnx01</code> doit renvoyer 10.10.10.30 avec le TTL de la zone, puis l'application doit s'ouvrir dans le navigateur.</li>
  <li>Ajouter un contrôle du fichier hosts au script d'inventaire du parc et signaler toute entrée non standard : une entrée oubliée court-circuite le DNS pendant des années, et les logiciels malveillants modifient volontiers ce fichier.</li>
</ol>
<p><strong>La leçon du cours</strong> : <code>nslookup</code> teste le serveur, pas le poste.</p>`
    },
    {
      titre: "Cinq tickets, cinq causes",
      niveau: 3,
      enonce: `
<p>Pour chaque ticket, identifiez le mécanisme en cause, la vérification qui le confirme et la correction.</p>
<ol>
  <li>Sur un poste du siège, l'ouverture de session et l'accès aux partages échouent « une fois sur trois ». Sa configuration IP montre deux serveurs DNS : 10.10.10.10 et un résolveur public, ajouté par un prestataire « pour plus de fiabilité ».</li>
  <li>Après l'installation d'un nouveau pare-feu entre le siège et Internet, la quasi-totalité des sites s'affiche, mais quelques domaines dont les réponses DNS sont volumineuses ne se résolvent plus. Le nouveau pare-feu n'autorise que l'UDP 53 vers les redirecteurs.</li>
  <li>Le site public de l'entreprise change d'hébergeur ce soir à 20 h. L'enregistrement de <code>www</code> a un TTL de 86 400 secondes. Le responsable veut savoir pourquoi certains clients verront encore l'ancien site demain matin, et comment éviter cela lors de la prochaine migration.</li>
  <li>Sur un serveur Ubuntu Server 24.04, un technicien ouvre <code>/etc/resolv.conf</code> pour vérifier les serveurs DNS et n'y trouve que <code>nameserver 127.0.0.53</code>. Il pense que la configuration est cassée.</li>
  <li>Après une mise à jour, le navigateur de plusieurs postes n'ouvre plus l'application interne <code>tournees.ad.durand-transports.example</code>, alors que <code>Resolve-DnsName</code> la résout correctement sur ces mêmes postes.</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Serveur DNS public sur un poste du domaine.</strong> Le résolveur public ne connaît pas la zone interne <code>ad.durand-transports.example</code> ; dès que Windows bascule vers lui, l'ouverture de session, les stratégies de groupe et les partages échouent, de façon aléatoire. Vérification : <code>Get-DnsClientServerAddress -AddressFamily IPv4</code> (ou <code>ipconfig /all</code>), puis <code>nslookup srv-fic01.ad.durand-transports.example</code> en précisant le résolveur public comme serveur : la réponse est négative. Correction : ne configurer <strong>que</strong> les contrôleurs de domaine, 10.10.10.10 et 10.10.10.11 ; l'accès à Internet passe par leurs redirecteurs.</li>
  <li><strong>TCP 53 bloqué.</strong> Une réponse trop grande pour l'UDP revient tronquée (indicateur TC) et le client recommence en TCP, que le pare-feu rejette. Seuls les noms à grosses réponses échouent, d'où une panne partielle difficile à diagnostiquer. Vérification : les journaux du pare-feu montrent des rejets vers le port TCP 53. Correction : autoriser le DNS en <strong>UDP et en TCP</strong> sur le port 53 depuis les serveurs DNS vers leurs redirecteurs.</li>
  <li><strong>TTL et caches.</strong> Rien ne se « propage » : chaque serveur récursif qui a mis l'ancienne adresse en cache la garde jusqu'à l'expiration du TTL, soit jusqu'à 24 heures après sa dernière interrogation. Les clients dont le résolveur a interrogé le nom à 19 h 59 verront l'ancien site jusqu'à 19 h 59 le lendemain. Méthode pour la prochaine fois : abaisser le TTL (par exemple à 300 secondes) <strong>au moins un TTL complet avant</strong> le changement, soit plus de 24 heures avant ici, effectuer la bascule, puis remonter le TTL une fois la migration validée.</li>
  <li><strong>Fonctionnement normal de systemd-resolved</strong>, installé par défaut sur Ubuntu Server 24.04. <code>/etc/resolv.conf</code> pointe vers le résolveur local <code>127.0.0.53</code>, qui transmet ensuite aux vrais serveurs DNS. Vérification : <code>resolvectl status</code> affiche les serveurs et les domaines de recherche réellement utilisés par chaque interface. Aucune correction n'est nécessaire.</li>
  <li><strong>DNS chiffré du navigateur (DoH).</strong> Le navigateur envoie ses requêtes en HTTPS (TCP 443) directement à un résolveur public, qui ignore le domaine interne ; <code>Resolve-DnsName</code>, lui, passe par le client DNS du système et interroge les contrôleurs de domaine. Vérification : paramètres de sécurité du navigateur, option « DNS sécurisé » active avec un fournisseur public. Correction : imposer par stratégie de groupe l'utilisation du DNS du système sur tout le parc.</li>
</ol>
<p><strong>Fil conducteur</strong> : dans chaque cas, on identifie d'abord <strong>quel étage répond</strong> (navigateur, client du poste, serveur récursif, chaîne vers Internet) avant de corriger.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Dans le nom srv-fic01.ad.durand-transports.example., que représente le point final ?", choix: ["Le domaine de premier niveau", "Le suffixe DNS du poste", "La racine de l'arbre DNS", "Une erreur de saisie ignorée"], bonne: 2, explication: "Le point final représente la racine de l'espace de noms. Il est presque toujours omis car le résolveur l'ajoute implicitement, mais il compte dans les fichiers de zone. Le TLD est ici example, et le suffixe DNS est un domaine ajouté à un nom court." },
      { q: "Quel type de requête un poste client envoie-t-il à son serveur DNS ?", choix: ["Une requête récursive", "Une requête itérative", "Un transfert de zone", "Une requête en multidiffusion LLMNR"], bonne: 0, explication: "Le poste exige une réponse définitive ou une erreur : c'est une requête récursive. Les requêtes itératives sont celles du serveur récursif vers la racine, le TLD et les serveurs faisant autorité. Le transfert de zone concerne les serveurs entre eux ; LLMNR n'est qu'un mécanisme de secours." },
      { q: "Pourquoi n'existe-t-il que 13 identités de serveurs racine ?", choix: ["Parce qu'il n'existe que 13 machines dans le monde", "Parce que chaque continent en héberge deux", "Parce que l'ICANN en limite le nombre pour réduire les coûts d'exploitation mondiaux", "Parce que leur liste devait tenir dans une réponse UDP de 512 octets"], bonne: 3, explication: "Le chiffre de 13 vient d'une contrainte ancienne : la liste devait tenir dans une réponse UDP de 512 octets. Grâce à l'anycast, chaque identité est servie par de nombreuses instances : plus d'un millier de serveurs au total." },
      { q: "Un enregistrement a un TTL de 3600. Que signifie cette valeur ?", choix: ["Le serveur faisant autorité le supprime au bout d'une heure", "Il peut être conservé en cache pendant 3 600 secondes au plus", "Il traverse au plus 3 600 routeurs", "Il doit être renouvelé toutes les 3 600 requêtes"], bonne: 1, explication: "Le TTL d'un enregistrement DNS est une durée en secondes pendant laquelle un serveur ou un client peut le garder en cache, en décomptant le temps écoulé. Il ne supprime rien sur le serveur faisant autorité et n'a aucun rapport avec le TTL de l'en-tête IP." },
      { q: "Un responsable s'étonne que certains clients voient encore l'ancien site web une journée après un changement d'adresse. Quelle explication lui donnez-vous ?", choix: ["Les serveurs racine ne sont mis à jour qu'une fois par jour", "Les résolveurs gardent l'ancienne réponse en cache jusqu'à l'expiration du TTL", "Le serveur faisant autorité envoie les modifications aux résolveurs une fois par jour", "Les navigateurs ne consultent le DNS qu'une fois par jour"], bonne: 1, explication: "Rien ne se propage : chaque cache garde la réponse jusqu'à l'expiration de son TTL. D'où la bonne pratique : abaisser le TTL au moins un TTL complet avant la migration. Les serveurs racine ne connaissent pas les enregistrements des domaines et le serveur faisant autorité n'envoie rien aux résolveurs." },
      { q: "Sous Windows, quelle commande vide le cache du client DNS ?", choix: ["ipconfig /displaydns", "Get-DnsClientCache", "ipconfig /flushdns", "nslookup -flush"], bonne: 2, explication: "ipconfig /flushdns, ou Clear-DnsClientCache en PowerShell, vide le cache du client DNS. ipconfig /displaydns et Get-DnsClientCache l'affichent seulement ; nslookup n'a pas d'option de ce nom et n'utilise pas ce cache." },
      { q: "nslookup renvoie la bonne adresse d'un serveur, mais l'application du poste se connecte à une ancienne adresse. Quelle est la piste la plus probable ?", choix: ["Une entrée du fichier hosts ou du cache du poste", "Une panne du serveur DNS", "Un problème de délégation chez le prestataire", "Un serveur racine injoignable"], bonne: 0, explication: "nslookup interroge directement le serveur, sans le cache ni le fichier hosts : si le serveur répond correctement, l'écart vient du poste. Resolve-DnsName, qui suit le même chemin qu'une application, confirmera la piste." },
      { q: "Quel est l'ordre de résolution d'un nom sous Windows ?", choix: ["DNS avec suffixes, puis fichier hosts, puis cache du client DNS", "LLMNR, puis DNS, puis NetBIOS", "NetBIOS, puis cache, puis DNS", "Cache (hosts préchargé), DNS avec suffixes, puis LLMNR et NetBIOS"], bonne: 3, explication: "Windows consulte d'abord son propre nom et le cache du client DNS, dans lequel le fichier hosts est préchargé, puis les serveurs DNS de la carte avec les suffixes, et seulement en dernier recours LLMNR (et mDNS) puis NetBIOS." },
      { q: "Pourquoi les guides de durcissement recommandent-ils de désactiver LLMNR et NetBIOS dans un domaine dont le DNS est correct ?", choix: ["Parce qu'ils ralentissent l'ouverture de session", "Parce que toute machine du sous-réseau peut répondre à leur place", "Parce qu'ils sont incompatibles avec IPv6", "Parce qu'ils consomment trop de bande passante sur la liaison entre le siège et l'agence"], bonne: 1, explication: "Ces mécanismes de secours interrogent le réseau local par multidiffusion ou diffusion : n'importe quelle machine peut répondre « c'est moi ». Des outils d'attaque exploitent ce comportement quand un utilisateur tape un nom de partage erroné." },
      { q: "Un poste de Transports Durand utilise 10.10.10.10 en serveur DNS principal et un résolveur public en secondaire. Quel est le risque ?", choix: ["Aucun : c'est la redondance recommandée pour un poste membre d'un domaine", "La navigation sur Internet sera plus lente", "Des échecs aléatoires d'ouverture de session et d'accès aux partages", "Le cache du poste sera vidé à chaque requête"], bonne: 2, explication: "Le résolveur public ne connaît pas la zone ad.durand-transports.example : dès que Windows bascule vers lui, les services du domaine échouent. Un poste du domaine ne doit utiliser que les contrôleurs de domaine, l'accès à Internet passant par leurs redirecteurs." },
      { q: "Sur quels ports et protocoles faut-il autoriser le DNS classique sur un pare-feu ?", choix: ["UDP 53 et TCP 53", "UDP 53 seulement", "TCP 853 seulement", "TCP 443 et UDP 53"], bonne: 0, explication: "Les requêtes ordinaires utilisent l'UDP 53, mais le TCP 53 sert aux réponses tronquées, aux transferts de zone et aux grosses réponses. Bloquer le TCP 53 provoque des pannes partielles. TCP 853 est le port de DoT, TCP 443 celui de DoH." },
      { q: "Sur Ubuntu Server 24.04, /etc/resolv.conf contient seulement nameserver 127.0.0.53. Quelle commande affiche les serveurs DNS réellement utilisés ?", choix: ["cat /etc/hosts", "dig +trace", "getent hosts", "resolvectl status"], bonne: 3, explication: "Avec systemd-resolved, /etc/resolv.conf pointe vers le résolveur local 127.0.0.53 ; resolvectl status affiche les serveurs et domaines de recherche de chaque interface. /etc/hosts contient des associations locales, dig +trace suit une résolution depuis la racine, getent hosts résout un nom." },
      { q: "Quelle différence y a-t-il entre DoT et DoH ?", choix: ["DoT chiffre les enregistrements, DoH les signe", "DoT utilise le port dédié TCP 853, DoH passe dans HTTPS sur le port TCP 443", "DoT est réservé aux échanges entre serveurs racine, DoH aux échanges des postes clients", "DoT fonctionne en UDP 53, DoH en TCP 53"], bonne: 1, explication: "Les deux chiffrent le dialogue entre le client et son résolveur. DoT, sur le port dédié 853, est facile à identifier et à filtrer ; DoH se fond dans le trafic web sur le port 443. Signer les enregistrements est le rôle de DNSSEC." },
      { q: "Dans une réponse de dig, que signifie le status SERVFAIL ?", choix: ["Le nom demandé n'existe pas", "Le serveur refuse de répondre à ce client", "La réponse fait autorité", "Le serveur n'a pas pu obtenir de réponse"], bonne: 3, explication: "SERVFAIL signale un échec du serveur à obtenir la réponse, souvent à cause d'une délégation cassée ou d'un redirecteur en panne. NXDOMAIN indique un nom inexistant, REFUSED un refus de répondre, et le caractère faisant autorité se lit dans l'indicateur aa des flags." }
    ]
  },
  tp: {
    titre: "Observer et diagnostiquer la résolution de noms sous Windows et sous Linux",
    duree: "1 h 30",
    objectif: "Inspecter la configuration DNS d'un poste Windows et d'une machine Debian, observer le cache et le TTL, provoquer puis diagnostiquer une résolution faussée par le fichier hosts, et lire les réponses de nslookup, Resolve-DnsName et dig.",
    materiel: [
      "Un poste Windows 11 (votre machine ou une VM Windows 11 en version d'évaluation), avec un compte administrateur",
      "Une VM Debian 13 (1 Go de RAM, 10 Go de disque) en réseau NAT de l'hyperviseur, avec accès à Internet",
      "VirtualBox, Hyper-V ou Proxmox",
      "Un éditeur de texte et un fichier de compte rendu"
    ],
    etapes: [
      { titre: "Relever la configuration DNS du poste Windows", html: `
<p>Dans une console PowerShell (inutile d'être administrateur pour cette étape) :</p>
<pre><code class="lang-powershell">Get-DnsClientServerAddress -AddressFamily IPv4
Get-DnsClient | Select-Object InterfaceAlias, ConnectionSpecificSuffix
Get-DnsClientGlobalSetting</code></pre>
<p>Notez pour la carte active : les serveurs DNS, le suffixe propre à la connexion et la liste de recherche (<code>SuffixSearchList</code>). Comparez avec la section « Serveurs DNS » de <code>ipconfig /all</code>. Sur un poste personnel, le serveur DNS est souvent la box ; dans le laboratoire de Transports Durand, ce seraient 10.10.10.10 et 10.10.10.11.</p>` },
      { titre: "Observer le cache et le décompte du TTL", html: `
<pre><code class="lang-powershell">Clear-DnsClientCache
Resolve-DnsName www.example.com
Get-DnsClientCache -Entry "www.example.com*"
Start-Sleep -Seconds 20
Get-DnsClientCache -Entry "www.example.com*"</code></pre>
<p>Relevez le TTL lors des deux affichages du cache : il a diminué d'environ 20 secondes. Affichez ensuite le même cache avec <code>ipconfig /displaydns</code> et retrouvez le type d'enregistrement (1 pour A) et la durée de vie restante. Videz enfin le cache avec <code>ipconfig /flushdns</code> et vérifiez qu'il est vide pour ce nom.</p>` },
      { titre: "Comparer nslookup et Resolve-DnsName", html: `
<pre><code class="lang-cmd">nslookup www.example.com
nslookup -type=MX example.com
nslookup www.example.com 9.9.9.9</code></pre>
<pre><code class="lang-powershell">Resolve-DnsName www.example.com
Resolve-DnsName example.com -Type MX
Resolve-DnsName www.example.com -Server 9.9.9.9 -DnsOnly</code></pre>
<p>Pour chaque commande, notez le serveur interrogé et si la réponse fait autorité (« Réponse ne faisant pas autorité » dans nslookup). L'adresse 9.9.9.9 est celle d'un résolveur public, utilisé ici seulement pour le test : sur un poste membre d'un domaine, on ne le configurerait jamais.</p>` },
      { titre: "Fausser la résolution avec le fichier hosts", html: `
<p>Ouvrez le Bloc-notes <strong>en administrateur</strong> (clic droit, « Exécuter en tant qu'administrateur »), puis ouvrez le fichier <code>C:&#92;Windows&#92;System32&#92;drivers&#92;e&#116;c&#92;hosts</code> (type de fichier : « Tous les fichiers »). Ajoutez à la fin la ligne suivante, puis enregistrez :</p>
<pre><code class="lang-text">192.0.2.99    intranet-test.example</code></pre>
<p>Testez ensuite :</p>
<pre><code class="lang-powershell">Resolve-DnsName intranet-test.example
Resolve-DnsName intranet-test.example -NoHostsFile
Get-DnsClientCache -Entry "intranet-test*"</code></pre>
<pre><code class="lang-cmd">nslookup intranet-test.example</code></pre>
<p>Constatez que <code>Resolve-DnsName</code> renvoie 192.0.2.99 (une adresse de documentation), que le nom apparaît dans le cache du client, alors que <code>nslookup</code> et <code>-NoHostsFile</code> obtiennent un échec : le nom n'existe pas dans le DNS. Expliquez cet écart dans votre compte rendu.</p>` },
      { titre: "Remettre le poste en état", html: `
<p>Supprimez la ligne ajoutée dans le fichier hosts (toujours en administrateur), enregistrez, puis :</p>
<pre><code class="lang-powershell">Clear-DnsClientCache
Resolve-DnsName intranet-test.example</code></pre>
<p>La résolution doit maintenant échouer. Notez cette règle : toute modification du fichier hosts faite pour un test est retirée à la fin du test, et le ticket le mentionne.</p>` },
      { titre: "Interroger le DNS depuis Debian avec dig", html: `
<p>Sur la VM Debian 13, en root :</p>
<pre><code class="lang-bash">apt update
apt install -y bind9-dnsutils bind9-host
cat /etc/resolv.conf
grep '^hosts:' /etc/nsswitch.conf
dig www.example.com
dig example.com MX +short
dig @9.9.9.9 www.example.com
dig -x 9.9.9.9
host www.example.com</code></pre>
<p>Pour chaque réponse de <code>dig</code>, relevez le <strong>status</strong>, les <strong>flags</strong> et le serveur indiqué par la ligne <code>SERVER</code>. Relancez <code>dig www.example.com</code> deux fois de suite et comparez les TTL : le serveur récursif de l'hyperviseur décompte le temps passé en cache.</p>` },
      { titre: "Suivre une résolution depuis la racine", html: `
<pre><code class="lang-bash">dig +trace www.example.com
dig nom-qui-n-existe-pas.example.com</code></pre>
<p>Dans la sortie de <code>+trace</code>, repérez les trois étages : les serveurs racine (<code>a.root-servers.net</code> à <code>m.root-servers.net</code>), les serveurs du TLD <code>com</code>, puis les serveurs faisant autorité pour <code>example.com</code>. Pour la seconde commande, relevez le status NXDOMAIN.</p>
<p>Note : certains réseaux (box, réseau d'entreprise) filtrent les requêtes directes vers la racine ; si <code>+trace</code> échoue, notez-le et passez à l'étape suivante.</p>` },
      { titre: "Comparer dig et getent sous Linux", html: `
<pre><code class="lang-bash">echo "192.0.2.98    test-hosts.example" &gt;&gt; /etc/hosts
getent hosts test-hosts.example
dig test-hosts.example +short</code></pre>
<p><code>getent hosts</code> suit l'ordre de <code>/etc/nsswitch.conf</code> (<code>files</code> avant <code>dns</code>) et trouve l'entrée locale ; <code>dig</code> interroge directement le serveur DNS et ne renvoie rien. C'est l'équivalent Linux de l'écart entre <code>Resolve-DnsName</code> et <code>nslookup</code>. Retirez ensuite la ligne ajoutée en éditant <code>/etc/hosts</code> avec <code>nano</code>.</p>` }
    ],
    verification: [
      "Les serveurs DNS et la liste de suffixes du poste Windows sont relevés et comparés à ipconfig /all",
      "Deux relevés du cache montrent un TTL qui diminue pour le même nom",
      "Avec l'entrée du fichier hosts, Resolve-DnsName renvoie 192.0.2.99 alors que nslookup et -NoHostsFile échouent, et l'écart est expliqué",
      "Le fichier hosts de Windows et /etc/hosts de Debian sont revenus à leur état initial",
      "Les status, flags et serveurs de chaque réponse de dig sont relevés, et un NXDOMAIN a été observé",
      "Les étages racine, TLD et serveurs faisant autorité sont identifiés dans la sortie de dig +trace (ou l'échec est expliqué)"
    ],
    pourAllerPlusLoin: `
<p>Installez Wireshark sur le poste Windows, lancez une capture avec le filtre d'affichage <code>dns</code>, puis exécutez <code>Clear-DnsClientCache</code> et <code>Resolve-DnsName www.example.com</code>. Repérez la requête et la réponse, leur identifiant de transaction commun, le port 53 en UDP et le TTL de la réponse. Relancez la même commande sans vider le cache : aucune trame DNS ne doit apparaître. Enfin, cherchez dans les paramètres de votre navigateur l'option de DNS sécurisé (DoH) et notez son état et le fournisseur éventuellement configuré.</p>`
  }
});

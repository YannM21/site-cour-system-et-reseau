COURSE.registerChapter({
  id: "m09-c01",
  objectifs: [
    "Expliquer le rôle du DNS et la structure hiérarchique de l'espace de noms (racine, TLD, domaines, FQDN)",
    "Décrire pas à pas une résolution récursive et les requêtes itératives qu'elle déclenche",
    "Expliquer le rôle du cache et du TTL, et vider un cache DNS sous Windows et sous Linux",
    "Énoncer l'ordre de résolution des noms sous Windows (cache, hosts, DNS, LLMNR et NetBIOS) et le rôle des suffixes DNS",
    "Interroger le DNS avec nslookup, Resolve-DnsName, dig, host et resolvectl et interpréter leurs réponses",
    "Situer les ports du DNS (53 UDP et TCP) et les protocoles chiffrés DoH et DoT"
  ],
  prerequis: [
    "Chapitre m05-c05 : TCP, UDP et notion de port",
    "Chapitre m06-c01 : adresses IPv4 privées et publiques",
    "Chapitre m06-c06 : notions d'adresse IPv6",
    "Savoir ouvrir une console PowerShell et un terminal Linux (m03-c02, m04-c03)"
  ],
  cours: `
<h2>Introduction : le service dont tout dépend</h2>
<p>Quand un utilisateur de Transports Durand ouvre l'intranet, envoie un courriel ou ouvre une session sur son poste, il ne tape jamais d'adresse IP. Il utilise des noms : <code>intranet.ad.durand-transports.example</code>, <code>srv-fic01</code>, <code>www.example.com</code>. Or les machines ne savent communiquer qu'avec des adresses IP. Le <strong>DNS</strong> (<em>Domain Name System</em>, système de noms de domaine) est le service qui traduit les noms en adresses, et parfois l'inverse. Il est si fondamental que l'adage des équipes d'exploitation est devenu célèbre : « Ce n'est pas le DNS. Ce ne peut pas être le DNS. C'était le DNS. »</p>
<p>Pour le technicien, le DNS est à la fois un service à administrer et un réflexe de diagnostic : une grande partie des tickets « Internet ne marche pas », « le partage est inaccessible » ou « impossible d'ouvrir une session » a une cause DNS. Active Directory, étudié au module m10, repose entièrement sur lui. Ce chapitre explique comment fonctionne la résolution de noms côté client et côté Internet. Le chapitre m09-c02 détaille les zones et les enregistrements, et le chapitre m09-c03 la mise en œuvre d'un serveur DNS sous Windows Server et sous Linux (BIND).</p>

<h2>1. Pourquoi un système de noms ?</h2>
<h3>Des noms pour les humains, des adresses pour les machines</h3>
<p>Une adresse IP est difficile à retenir, surtout en IPv6 (<code>2001:db8:10::20</code>), et surtout elle <strong>change</strong> : un site web change d'hébergeur, un serveur de fichiers est migré vers une nouvelle machine, un service passe derrière un répartiteur de charge. Le nom, lui, reste stable. Le DNS ajoute donc une couche d'indirection : on modifie l'enregistrement DNS, et tous les clients suivent sans que personne ne reconfigure quoi que ce soit.</p>
<h3>Du fichier unique à la base distribuée</h3>
<p>Aux débuts d'ARPANET, l'ancêtre d'Internet, la correspondance entre noms et adresses tenait dans un unique fichier, <code>HOSTS.TXT</code>, maintenu par un organisme central et téléchargé régulièrement par chaque machine. Avec quelques milliers d'hôtes, ce modèle est devenu ingérable : fichier trop gros, mises à jour trop lentes, conflits de noms. Le DNS, normalisé en 1987 (RFC 1034 et 1035), l'a remplacé par une <strong>base de données distribuée et hiérarchique</strong> : personne ne détient la totalité des noms, chaque organisation gère sa propre partie et délègue ce qu'elle veut. Le vestige de l'ancien système existe encore sur chaque machine : le fichier <code>hosts</code>, étudié plus bas.</p>

<h2>2. L'espace de noms hiérarchique</h2>
<h3>Un arbre inversé</h3>
<p>Les noms DNS forment un arbre dont la racine est en haut. Chaque nœud porte une étiquette (<em>label</em>) de 63 caractères au plus ; un nom complet ne dépasse pas 253 caractères dans sa forme écrite. On lit un nom de la feuille vers la racine, de gauche à droite : dans <code>www.durand-transports.example.</code>, <code>www</code> est l'hôte, <code>durand-transports</code> le domaine, <code>example</code> le domaine de premier niveau, et le point final représente la racine.</p>
<figure class="schema">
  <svg viewBox="0 0 680 340" role="img" aria-label="Arbre de l'espace de noms DNS : racine, domaines de premier niveau, domaines et hôtes">
    <rect class="s-accent" x="290" y="15" width="100" height="40" rx="8"/>
    <text class="s-title" x="340" y="40" text-anchor="middle">racine « . »</text>
    <path class="s-line" d="M340 55 L110 100 M340 55 L270 100 M340 55 L420 100 M340 55 L580 100"/>
    <rect class="s-warm" x="70" y="100" width="80" height="34" rx="6"/>
    <text class="s-text" x="110" y="122" text-anchor="middle">fr</text>
    <rect class="s-warm" x="230" y="100" width="80" height="34" rx="6"/>
    <text class="s-text" x="270" y="122" text-anchor="middle">com</text>
    <rect class="s-warm" x="370" y="100" width="100" height="34" rx="6"/>
    <text class="s-text" x="420" y="122" text-anchor="middle">example</text>
    <rect class="s-warm" x="530" y="100" width="100" height="34" rx="6"/>
    <text class="s-text" x="580" y="122" text-anchor="middle">arpa</text>
    <text class="s-small" x="650" y="122" text-anchor="start">TLD</text>
    <path class="s-line" d="M110 134 L110 180 M420 134 L420 180 M580 134 L580 180"/>
    <rect class="s-box" x="50" y="180" width="120" height="34" rx="6"/>
    <text class="s-text" x="110" y="202" text-anchor="middle">service-public</text>
    <rect class="s-ok" x="330" y="180" width="180" height="34" rx="6"/>
    <text class="s-text" x="420" y="202" text-anchor="middle">durand-transports</text>
    <rect class="s-box" x="530" y="180" width="100" height="34" rx="6"/>
    <text class="s-text" x="580" y="202" text-anchor="middle">in-addr</text>
    <path class="s-line-accent" d="M420 214 L300 260 M420 214 L420 260 M420 214 L560 260"/>
    <rect class="s-box" x="250" y="260" width="100" height="34" rx="6"/>
    <text class="s-text" x="300" y="282" text-anchor="middle">www</text>
    <rect class="s-box" x="370" y="260" width="100" height="34" rx="6"/>
    <text class="s-text" x="420" y="282" text-anchor="middle">mail</text>
    <rect class="s-ok" x="500" y="260" width="120" height="34" rx="6"/>
    <text class="s-text" x="560" y="282" text-anchor="middle">ad (domaine AD)</text>
    <text class="s-small" x="340" y="325" text-anchor="middle">FQDN : www.durand-transports.example.  (lu de la feuille vers la racine)</text>
  </svg>
  <figcaption>L'espace de noms DNS : la racine délègue les domaines de premier niveau (TLD), qui délèguent les domaines des organisations, qui créent leurs hôtes et leurs sous-domaines.</figcaption>
</figure>
<h3>Les niveaux de l'arbre</h3>
<ul>
  <li><strong>La racine</strong> (<em>root</em>) : notée par un point unique. Elle ne contient presque rien d'autre que la liste des serveurs de chaque domaine de premier niveau.</li>
  <li><strong>Les domaines de premier niveau</strong> (TLD, <em>Top-Level Domains</em>) : génériques (<code>com</code>, <code>org</code>, <code>net</code>, et depuis 2013 des centaines de nouveaux comme <code>bzh</code> ou <code>paris</code>), nationaux (ccTLD : <code>fr</code>, <code>be</code>, <code>ch</code>), ainsi que le domaine technique <code>arpa</code> qui sert à la résolution inverse (voir m09-c02). Le TLD <code>.fr</code> est géré par l'Afnic. Les noms <code>example</code>, <code>test</code>, <code>invalid</code> et <code>localhost</code> sont réservés (RFC 2606) et ne seront jamais attribués : c'est pourquoi ce parcours utilise <code>durand-transports.example</code>.</li>
  <li><strong>Les domaines de deuxième niveau</strong> : ceux que les organisations achètent auprès d'un bureau d'enregistrement (<em>registrar</em>), comme <code>durand-transports.example</code>.</li>
  <li><strong>Les sous-domaines et les hôtes</strong> : créés librement par le propriétaire du domaine. Transports Durand a ainsi créé le sous-domaine <code>ad.durand-transports.example</code> pour son Active Directory, et des noms d'hôtes comme <code>www</code> ou <code>mail</code>.</li>
</ul>
<h3>Le FQDN et le point final</h3>
<p>Un <strong>FQDN</strong> (<em>Fully Qualified Domain Name</em>, nom de domaine pleinement qualifié) est un nom complet, qui désigne sans ambiguïté un nœud de l'arbre jusqu'à la racine : <code>srv-fic01.ad.durand-transports.example.</code>. Le point final, qui représente la racine, est presque toujours omis dans les navigateurs et les commandes, car le résolveur l'ajoute implicitement. Il prend en revanche toute son importance dans les fichiers de zone (m09-c02) : un nom sans point final y est considéré comme relatif et complété automatiquement, source d'erreurs classiques.</p>
<p>Un nom court comme <code>srv-fic01</code> n'est pas un FQDN : c'est un nom d'hôte que le poste complète avec un <strong>suffixe DNS</strong> avant de l'interroger (section 6).</p>
<div class="callout info"><strong>À savoir</strong><p>Le DNS ne distingue pas les majuscules des minuscules : <code>SRV-FIC01.AD.Durand-Transports.example</code> et <code>srv-fic01.ad.durand-transports.example</code> désignent le même nom. Les noms internationalisés (avec accents) existent, mais sont convertis en interne dans une forme ASCII commençant par <code>xn--</code> (Punycode) ; on les évite pour les noms de serveurs.</p></div>

<h2>3. Les acteurs de la résolution</h2>
<p>Quatre types d'acteurs interviennent quand un poste cherche l'adresse d'un nom :</p>
<table>
  <thead><tr><th>Acteur</th><th>Rôle</th><th>Exemple chez Transports Durand</th></tr></thead>
  <tbody>
    <tr><td>Résolveur client (<em>stub resolver</em>)</td><td>Composant du système d'exploitation qui pose la question et attend une réponse complète</td><td>Le service Client DNS de Windows 11 sur PC-SIE-012</td></tr>
    <tr><td>Serveur récursif (résolveur)</td><td>Accepte la question du client et fait tout le travail de recherche, puis met la réponse en cache</td><td>SRV-DC01 et SRV-DC02 pour les postes du domaine</td></tr>
    <tr><td>Serveurs racine</td><td>Indiquent quels serveurs gèrent chaque TLD</td><td>Les 13 identités <code>a.root-servers.net</code> à <code>m.root-servers.net</code></td></tr>
    <tr><td>Serveurs faisant autorité</td><td>Détiennent officiellement les enregistrements d'une zone et répondent pour elle</td><td>Les serveurs <code>ns1</code> et <code>ns2</code> de <code>durand-transports.example</code></td></tr>
  </tbody>
</table>
<h3>Les serveurs racine</h3>
<p>Il existe 13 identités de serveurs racine, nommées de <code>a</code> à <code>m</code>, exploitées par une douzaine d'organisations différentes (Verisign, l'ICANN, la NASA, le RIPE NCC, des universités). Ce chiffre de 13 date d'une contrainte technique ancienne : la liste devait tenir dans une réponse UDP de 512 octets. Il ne signifie pas qu'il n'existe que 13 machines : grâce à l'<strong>anycast</strong> (une même adresse IP annoncée depuis de nombreux points du globe), chaque identité est servie par de nombreuses instances, et l'ensemble dépasse le millier de serveurs répartis dans le monde. Une requête part vers l'instance la plus proche au sens du routage.</p>
<p>Chaque serveur récursif connaît la liste des serveurs racine grâce à un petit fichier livré avec le logiciel, les <strong>indications de racine</strong> (<em>root hints</em>), qui contient leurs noms et adresses IPv4 et IPv6.</p>

<h2>4. La résolution pas à pas : récursif et itératif</h2>
<h3>Deux façons de poser une question</h3>
<ul>
  <li><strong>Une requête récursive</strong> signifie : « Donnez-moi la réponse définitive, ou une erreur. » C'est ce que demande le poste client à son serveur DNS. Le serveur prend en charge toute la recherche.</li>
  <li><strong>Une requête itérative</strong> signifie : « Donnez-moi la meilleure information dont vous disposez. » Le serveur interrogé répond soit avec la réponse, soit avec un <strong>renvoi</strong> (<em>referral</em>) vers des serveurs plus proches de la réponse. C'est ce que fait le serveur récursif quand il interroge la racine, puis les TLD, puis les serveurs faisant autorité.</li>
</ul>
<h3>Exemple complet</h3>
<p>Le poste PC-SIE-012 veut joindre <code>www.durand-transports.example</code>. Ni lui ni SRV-DC01 n'ont la réponse en cache.</p>
<figure class="schema">
  <svg viewBox="0 0 680 360" role="img" aria-label="Résolution récursive : le poste interroge son serveur récursif, qui interroge successivement la racine, le TLD et le serveur faisant autorité">
    <rect class="s-box" x="20" y="150" width="120" height="60" rx="8"/>
    <text class="s-text" x="80" y="176" text-anchor="middle">PC-SIE-012</text>
    <text class="s-small" x="80" y="195" text-anchor="middle">résolveur client</text>
    <rect class="s-accent" x="230" y="150" width="140" height="60" rx="8"/>
    <text class="s-text" x="300" y="176" text-anchor="middle">SRV-DC01</text>
    <text class="s-small" x="300" y="195" text-anchor="middle">serveur récursif + cache</text>
    <rect class="s-warm" x="500" y="20" width="160" height="56" rx="8"/>
    <text class="s-text" x="580" y="44" text-anchor="middle">Serveur racine</text>
    <text class="s-small" x="580" y="62" text-anchor="middle">« . »</text>
    <rect class="s-warm" x="500" y="150" width="160" height="56" rx="8"/>
    <text class="s-text" x="580" y="174" text-anchor="middle">Serveur du TLD</text>
    <text class="s-small" x="580" y="192" text-anchor="middle">« example. »</text>
    <rect class="s-ok" x="500" y="280" width="160" height="56" rx="8"/>
    <text class="s-text" x="580" y="302" text-anchor="middle">Serveur faisant autorité</text>
    <text class="s-small" x="580" y="320" text-anchor="middle">durand-transports.example</text>
    <path class="s-line-accent" d="M140 172 H230"/>
    <text class="s-small" x="185" y="165" text-anchor="middle">1 récursive</text>
    <path class="s-line" d="M230 192 H140"/>
    <text class="s-small" x="185" y="225" text-anchor="middle">8 réponse</text>
    <path class="s-line" d="M370 160 L500 50"/>
    <text class="s-small" x="410" y="90" text-anchor="middle">2 / 3 renvoi</text>
    <path class="s-line" d="M370 180 H500"/>
    <text class="s-small" x="435" y="172" text-anchor="middle">4 / 5 renvoi</text>
    <path class="s-line" d="M370 200 L500 305"/>
    <text class="s-small" x="410" y="280" text-anchor="middle">6 / 7 réponse</text>
  </svg>
  <figcaption>Une requête récursive du poste (1) déclenche trois requêtes itératives du serveur récursif (2 à 7) ; la réponse finale (8) est mise en cache à chaque étage.</figcaption>
</figure>
<ol>
  <li>Le résolveur de PC-SIE-012 envoie à SRV-DC01 une requête récursive : « Quelle est l'adresse (enregistrement A) de <code>www.durand-transports.example</code> ? »</li>
  <li>SRV-DC01 n'a rien en cache. Il interroge un serveur racine, choisi dans ses indications de racine.</li>
  <li>Le serveur racine ne connaît pas la réponse, mais il sait qui gère <code>example.</code> : il renvoie la liste des serveurs du TLD (enregistrements NS) et, pour aller plus vite, leurs adresses (les enregistrements de colle, <em>glue records</em>).</li>
  <li>SRV-DC01 interroge un serveur du TLD <code>example.</code></li>
  <li>Celui-ci renvoie à son tour la liste des serveurs faisant autorité pour <code>durand-transports.example</code> : <code>ns1</code> et <code>ns2</code>.</li>
  <li>SRV-DC01 interroge <code>ns1.durand-transports.example</code>.</li>
  <li>Ce serveur fait autorité : il répond avec l'adresse demandée et l'indicateur AA (<em>Authoritative Answer</em>).</li>
  <li>SRV-DC01 met en cache toutes les informations reçues (y compris les serveurs du TLD) et renvoie la réponse au poste, qui la met lui aussi en cache.</li>
</ol>
<p>Lors de la requête suivante pour <code>mail.durand-transports.example</code>, SRV-DC01 n'aura plus besoin d'interroger la racine ni le TLD : il connaît déjà les serveurs faisant autorité grâce à son cache. C'est ce qui rend le DNS si rapide en pratique : la racine n'est interrogée que très rarement.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>La commande <code>dig +trace www.durand-transports.example</code> (sous Linux) reproduit exactement ce cheminement en partant de la racine et affiche chaque renvoi. C'est l'outil idéal pour comprendre où une délégation est cassée.</p></div>
<h3>Les redirecteurs</h3>
<p>Un serveur récursif n'est pas obligé de partir de la racine. Il peut être configuré avec des <strong>redirecteurs</strong> (<em>forwarders</em>) : il transmet alors les questions qu'il ne sait pas résoudre à un autre résolveur (celui du fournisseur d'accès ou un résolveur public), qui fait la recherche à sa place. C'est une configuration courante dans les PME. Sa mise en œuvre est détaillée au chapitre m09-c03.</p>

<h2>5. Le cache et le TTL</h2>
<h3>Le principe</h3>
<p>Chaque enregistrement DNS porte une durée de vie, le <strong>TTL</strong> (<em>Time To Live</em>), exprimée en secondes et fixée par l'administrateur de la zone. Tout serveur ou client qui reçoit l'enregistrement peut le conserver en cache pendant cette durée, en décomptant le temps écoulé. À l'expiration, il doit redemander. Valeurs typiques : 300 secondes (5 minutes) pour un enregistrement susceptible de changer, 3 600 secondes (1 heure) ou 86 400 secondes (1 jour) pour un enregistrement stable.</p>
<p>Les réponses négatives (« ce nom n'existe pas », code NXDOMAIN) sont elles aussi mises en cache, pendant une durée définie dans l'enregistrement SOA de la zone (voir m09-c02). Une faute de frappe dans un nom créé trop tard peut donc continuer à « ne pas exister » quelques minutes après sa création.</p>
<h3>Conséquence pratique : la « propagation »</h3>
<p>On parle souvent de « délai de propagation DNS ». En réalité, rien ne se propage : les serveurs du monde entier gardent simplement l'ancienne réponse en cache jusqu'à l'expiration de son TTL. Avant une migration, l'administrateur prévoyant abaisse donc le TTL de l'enregistrement concerné (par exemple à 300 secondes) au moins un TTL complet avant le changement. Le chapitre m09-c02 y revient.</p>
<h3>Consulter et vider les caches</h3>
<p>Il existe plusieurs étages de cache : le navigateur, le client DNS du système, le serveur récursif. Sous Windows, le service Client DNS (<code>Dnscache</code>) tient le cache du poste :</p>
<pre><code class="lang-cmd">REM Afficher le cache du client DNS
ipconfig /displaydns
REM Vider le cache du client DNS (console administrateur conseillée)
ipconfig /flushdns</code></pre>
<pre><code class="lang-powershell">Get-DnsClientCache                         # même contenu, sous forme d'objets
Get-DnsClientCache -Entry "srv-fic01*"     # filtrer sur un nom
Clear-DnsClientCache                       # équivalent de ipconfig /flushdns</code></pre>
<p>Extrait typique de <code>ipconfig /displaydns</code> :</p>
<pre class="terminal">    srv-fic01.ad.durand-transports.example
    ----------------------------------------
    Nom d'enregistrement. . . . . . . : srv-fic01.ad.durand-transports.example
    Type d'enregistrement . . . . . . : 1
    Durée de vie . . . . . . . . . . : 3412
    Longueur de données . . . . . . . : 4
    Section . . . . . . . . . . . . . : Réponse
    Enregistrement A (hôte) . . . . . : 10.10.10.20</pre>
<p>Le type 1 correspond à un enregistrement A, et la durée de vie restante (3 412 secondes) diminue à chaque affichage. Sous Linux, le cache dépend du composant utilisé : avec <code>systemd-resolved</code> (installé par défaut sur Ubuntu Server 24.04), on le vide avec <code>resolvectl flush-caches</code> ; sur une Debian 13 configurée simplement avec <code>/etc/resolv.conf</code>, il n'y a souvent aucun cache local et chaque requête part vers le serveur DNS. Le cache du serveur se vide sur le serveur lui-même (m09-c03).</p>
<div class="callout warn"><strong>Piège fréquent</strong><p>Vider le cache du poste ne sert à rien si le serveur récursif garde, lui, l'ancienne réponse. Et un navigateur peut avoir son propre cache, voire utiliser son propre résolveur chiffré (section 9). Quand une modification DNS « ne passe pas », identifiez d'abord quel étage répond.</p></div>

<h2>6. La résolution côté client</h2>
<h3>Le fichier hosts</h3>
<p>Le fichier <code>hosts</code> associe localement des noms à des adresses, sans aucun serveur. Il se trouve dans <code>/etc/hosts</code> sous Linux et dans <code>C:&#92;Windows&#92;System32&#92;drivers&#92;e&#116;c&#92;hosts</code> sous Windows (modifiable uniquement en administrateur). Une ligne par association :</p>
<pre><code class="lang-text"># Exemple : forcer l'accès à la nouvelle version de l'intranet avant sa bascule DNS
10.10.10.31    intranet.ad.durand-transports.example    intranet</code></pre>
<p>Il est utile pour un test ponctuel, mais il est dangereux à long terme : une entrée oubliée continue à court-circuiter le DNS des années plus tard. Les logiciels malveillants le modifient d'ailleurs volontiers pour détourner des sites bancaires ou bloquer les mises à jour de l'antivirus. Contrôler ce fichier fait partie de tout diagnostic.</p>
<h3>L'ordre de résolution sous Windows</h3>
<p>Quand une application demande l'adresse d'un nom, Windows procède dans cet ordre :</p>
<pre class="schema">
  Application : « srv-fic01 ? »
        |
        v
  1. Le nom est-il celui du poste lui-même ?
  2. Cache du client DNS  (le contenu du fichier hosts y est préchargé)
        |  non trouvé
        v
  3. Serveur(s) DNS de la carte réseau  (avec ajout des suffixes DNS)
        |  aucune réponse positive
        v
  4. Résolution locale par multidiffusion : LLMNR (et mDNS)
  5. NetBIOS : cache NetBIOS, serveur WINS, diffusion sur le sous-réseau
</pre>
<p>Les étapes 4 et 5 sont des mécanismes de secours hérités, qui fonctionnent sans serveur en interrogeant le réseau local : <strong>LLMNR</strong> (<em>Link-Local Multicast Name Resolution</em>) et <strong>NetBIOS</strong> sur TCP/IP. Elles posent un vrai problème de sécurité : n'importe quelle machine du sous-réseau peut répondre « c'est moi » à une requête en multidiffusion. Des outils d'attaque bien connus exploitent ce comportement pour capturer des empreintes de mots de passe quand un utilisateur tape un nom de partage erroné. Microsoft a annoncé l'abandon progressif de LLMNR et de NetBIOS au profit de mDNS, et les guides de durcissement (dont ceux de l'ANSSI) recommandent de les désactiver dans un domaine dont le DNS est correctement configuré (voir m13-c02).</p>
<h3>Les suffixes DNS</h3>
<p>Quand l'utilisateur tape un nom court (<code>&#92;&#92;srv-fic01&#92;compta</code>), le résolveur ajoute un suffixe DNS pour former un FQDN avant d'interroger le serveur. Sur un poste joint au domaine, le suffixe principal est le nom du domaine, <code>ad.durand-transports.example</code> ; le DHCP peut en fournir un autre (option 15, voir m09-c04) et une stratégie de groupe peut imposer une liste de recherche. Le poste essaie chaque suffixe de la liste jusqu'à obtenir une réponse.</p>
<pre><code class="lang-powershell">Get-DnsClient | Select-Object InterfaceAlias, ConnectionSpecificSuffix
Get-DnsClientGlobalSetting                 # suffixe principal et liste de recherche (SuffixSearchList)
Get-DnsClientServerAddress -AddressFamily IPv4   # serveurs DNS de chaque carte</code></pre>
<p>Sous Linux, la liste de recherche figure sur la ligne <code>search</code> de <code>/etc/resolv.conf</code>, à côté des lignes <code>nameserver</code> :</p>
<pre class="terminal">$ cat /etc/resolv.conf
search ad.durand-transports.example
nameserver 10.10.10.10
nameserver 10.10.10.11</pre>
<p>L'ordre de consultation entre le fichier <code>/etc/hosts</code> et le DNS est fixé par la ligne <code>hosts:</code> du fichier <code>/etc/nsswitch.conf</code> (typiquement <code>files dns</code>, parfois enrichie de <code>resolve</code> ou <code>mdns4_minimal</code>).</p>
<div class="callout warn"><strong>Piège fréquent</strong><p>Sur un poste ou un serveur membre d'un domaine Active Directory, les serveurs DNS configurés doivent être <strong>uniquement</strong> les contrôleurs de domaine (ici 10.10.10.10 et 10.10.10.11), jamais un résolveur public en second. Le résolveur public ne connaît pas la zone <code>ad.durand-transports.example</code> : dès que Windows bascule vers lui, l'ouverture de session, les stratégies de groupe et l'accès aux partages échouent de façon aléatoire. L'accès à Internet passe par les redirecteurs des contrôleurs de domaine.</p></div>

<h2>7. Le transport : ports 53 en UDP et en TCP</h2>
<p>Le DNS utilise le port <strong>53</strong>, en UDP et en TCP. Les requêtes ordinaires partent en UDP : une question, une réponse, sans établissement de connexion, donc très rapide. Le TCP est utilisé :</p>
<ul>
  <li>quand la réponse est trop grande pour UDP : le serveur renvoie alors une réponse tronquée (indicateur TC) et le client recommence en TCP ;</li>
  <li>pour les transferts de zone entre serveurs (m09-c02) ;</li>
  <li>de plus en plus pour les réponses volumineuses (DNSSEC, nombreux enregistrements TXT).</li>
</ul>
<p>La taille historique d'une réponse UDP était de 512 octets ; l'extension EDNS(0) permet d'en annoncer davantage, et la valeur de 1 232 octets est aujourd'hui recommandée pour éviter la fragmentation IP. Retenez surtout la règle pratique : <strong>un pare-feu doit laisser passer le DNS en UDP et en TCP</strong>. Bloquer le TCP 53 provoque des pannes partielles, très difficiles à diagnostiquer, sur les seuls noms qui ont de grosses réponses.</p>

<h2>8. Interroger le DNS : la boîte à outils</h2>
<h3>nslookup (Windows et Linux)</h3>
<p>Présent partout, <code>nslookup</code> interroge directement un serveur DNS. Point essentiel : <strong>il ne passe ni par le cache du client ni par le fichier hosts</strong>. Il montre donc ce que répond le serveur, pas ce que voit réellement l'application.</p>
<pre class="terminal">C:&#92;&gt; nslookup www.durand-transports.example
Serveur :   srv-dc01.ad.durand-transports.example
Address:  10.10.10.10

Réponse ne faisant pas autorité :
Nom :    durand-transports.example
Address:  198.51.100.20
Aliases:  www.durand-transports.example</pre>
<p>La mention « Réponse ne faisant pas autorité » (<em>Non-authoritative answer</em>) signifie que SRV-DC01 a répondu depuis son cache ou après une recherche récursive, sans être lui-même responsable de la zone. Ce n'est pas une erreur. On peut préciser le type d'enregistrement et le serveur à interroger :</p>
<pre><code class="lang-cmd">REM Type d'enregistrement précis
nslookup -type=MX durand-transports.example
REM Interroger SRV-DC02 explicitement (second argument : le serveur)
nslookup srv-fic01.ad.durand-transports.example 10.10.10.11
REM Résolution inverse (PTR)
nslookup 10.10.10.20</code></pre>
<h3>Resolve-DnsName (PowerShell)</h3>
<p><code>Resolve-DnsName</code>, à l'inverse de <code>nslookup</code>, passe par le client DNS de Windows : il utilise le cache, le fichier hosts et les suffixes, comme une application. Ses résultats sont des objets, donc filtrables.</p>
<pre><code class="lang-powershell">Resolve-DnsName srv-fic01                               # nom court : suffixes ajoutés
Resolve-DnsName durand-transports.example -Type MX
Resolve-DnsName www.durand-transports.example -Server 10.10.10.11 -DnsOnly
Resolve-DnsName 10.10.10.20                             # résolution inverse</code></pre>
<pre class="terminal">PS C:&#92;&gt; Resolve-DnsName srv-fic01

Name                                           Type   TTL   Section    IPAddress
----                                           ----   ---   -------    ---------
srv-fic01.ad.durand-transports.example         A      1200  Answer     10.10.10.20</pre>
<p>Les options <code>-DnsOnly</code> (pas de LLMNR ni de NetBIOS), <code>-NoHostsFile</code> et <code>-Server</code> permettent d'isoler chaque étage de la résolution.</p>
<h3>dig et host (Linux)</h3>
<p><code>dig</code> est l'outil de référence des administrateurs DNS. Sur Debian, il est fourni par le paquet <code>bind9-dnsutils</code> (l'ancien nom <code>dnsutils</code> est conservé comme paquet de transition), et <code>host</code> par le paquet <code>bind9-host</code>.</p>
<pre><code class="lang-bash">dig www.durand-transports.example              # enregistrement A par défaut
dig durand-transports.example MX +short       # réponse seule, sans les détails
dig @10.10.10.11 srv-fic01.ad.durand-transports.example   # interroger un serveur précis
dig -x 10.10.10.20                             # résolution inverse
dig +trace www.durand-transports.example       # suivre la résolution depuis la racine
host www.durand-transports.example             # sortie courte et lisible</code></pre>
<pre class="terminal">$ dig www.durand-transports.example

;; -&gt;&gt;HEADER&lt;&lt;- opcode: QUERY, status: NOERROR, id: 41872
;; flags: qr rd ra; QUERY: 1, ANSWER: 2, AUTHORITY: 0, ADDITIONAL: 1

;; QUESTION SECTION:
;www.durand-transports.example.	IN	A

;; ANSWER SECTION:
www.durand-transports.example. 3600 IN	CNAME	durand-transports.example.
durand-transports.example. 3600	IN	A	198.51.100.20

;; Query time: 18 msec
;; SERVER: 10.10.10.10#53(10.10.10.10) (UDP)</pre>
<p>Apprenez à lire trois éléments : le <strong>status</strong> (NOERROR : succès ; NXDOMAIN : le nom n'existe pas ; SERVFAIL : le serveur n'a pas pu obtenir de réponse, souvent un problème de délégation ou de redirecteur ; REFUSED : le serveur refuse de vous répondre), les <strong>flags</strong> (<code>aa</code> : réponse faisant autorité ; <code>rd</code> : récursion demandée ; <code>ra</code> : récursion disponible) et la section <strong>ANSWER</strong>, où l'on voit ici que <code>www</code> est un alias (CNAME) du nom principal.</p>
<h3>resolvectl (systemd-resolved)</h3>
<p>Sur les systèmes qui utilisent <code>systemd-resolved</code> (par défaut sur Ubuntu Server 24.04 ; paquet séparé et non installé par défaut sur Debian 13), <code>resolvectl</code> montre la configuration réellement utilisée par chaque interface et interroge le résolveur local :</p>
<pre><code class="lang-bash">resolvectl status                   # serveurs DNS et domaines de recherche par interface
resolvectl query srv-fic01.ad.durand-transports.example
resolvectl flush-caches             # vider le cache local
resolvectl statistics               # taux de réussite du cache</code></pre>
<p>Sur ces systèmes, <code>/etc/resolv.conf</code> pointe vers le résolveur local <code>127.0.0.53</code> : il ne faut pas s'étonner de ne pas y voir les vrais serveurs DNS, que seul <code>resolvectl status</code> affiche.</p>
<table>
  <thead><tr><th>Outil</th><th>Système</th><th>Utilise le cache et hosts ?</th><th>Usage privilégié</th></tr></thead>
  <tbody>
    <tr><td><code>nslookup</code></td><td>Windows, Linux</td><td>Non</td><td>Tester un serveur DNS précis</td></tr>
    <tr><td><code>Resolve-DnsName</code></td><td>Windows</td><td>Oui (sauf options)</td><td>Reproduire ce que voit une application, scripts</td></tr>
    <tr><td><code>dig</code></td><td>Linux (et Windows avec BIND)</td><td>Non</td><td>Diagnostic détaillé, <code>+trace</code></td></tr>
    <tr><td><code>host</code></td><td>Linux</td><td>Non</td><td>Vérification rapide</td></tr>
    <tr><td><code>resolvectl</code></td><td>Linux avec systemd-resolved</td><td>Oui</td><td>Configuration effective, cache local</td></tr>
    <tr><td><code>getent hosts</code></td><td>Linux</td><td>Oui (suit nsswitch.conf)</td><td>Reproduire ce que voit une application</td></tr>
  </tbody>
</table>

<div class="callout cas"><strong>Cas réel</strong><p>Au siège de Transports Durand, un comptable n'accède plus au logiciel de paie hébergé sur <code>paie.ad.durand-transports.example</code>, alors que ses collègues y accèdent. <code>nslookup paie.ad.durand-transports.example</code> renvoie pourtant la bonne adresse, 10.10.10.25. Le technicien lance alors <code>Resolve-DnsName paie</code>, qui renvoie 10.10.10.60 : l'adresse de l'ancien serveur. La différence entre les deux outils oriente immédiatement vers le fichier hosts, qui contient une ligne ajoutée deux ans plus tôt par un prestataire lors d'un test de migration. La ligne est supprimée, le cache vidé avec <code>ipconfig /flushdns</code>, et un contrôle du fichier hosts est ajouté au script d'inventaire du parc. La leçon : <code>nslookup</code> teste le serveur, pas le poste.</p></div>

<h2>9. Le DNS chiffré : DoH et DoT</h2>
<p>Le DNS classique circule <strong>en clair</strong> : tout intermédiaire (point d'accès Wi-Fi public, fournisseur d'accès, attaquant sur le réseau local) peut lire les noms consultés, voire falsifier les réponses. Deux protocoles chiffrent le dialogue entre le client et son résolveur :</p>
<ul>
  <li><strong>DoT</strong> (<em>DNS over TLS</em>, RFC 7858) : les requêtes DNS circulent dans une session TLS, sur le port dédié <strong>TCP 853</strong>. Facile à identifier, donc facile à autoriser ou à bloquer sur un pare-feu. Android l'utilise pour sa fonction « DNS privé ».</li>
  <li><strong>DoH</strong> (<em>DNS over HTTPS</em>, RFC 8484) : les requêtes sont encapsulées dans HTTPS, sur le port <strong>TCP 443</strong>, indiscernables du reste du trafic web. Les navigateurs (Firefox, Chrome, Edge) et Windows 11 savent l'utiliser.</li>
</ul>
<p>Pour l'entreprise, ces protocoles sont à double tranchant. Ils protègent la confidentialité des postes nomades, mais un navigateur qui envoie ses requêtes en DoH directement à un résolveur public <strong>contourne le DNS de l'entreprise</strong> : les noms internes ne se résolvent plus et le filtrage DNS est ignoré. Les navigateurs désactivent généralement d'eux-mêmes ce comportement quand ils détectent un environnement d'entreprise ou une stratégie de groupe, mais l'administrateur doit le vérifier et le paramétrer explicitement par stratégie. Il ne faut pas confondre ce chiffrement du transport avec <strong>DNSSEC</strong>, qui signe les enregistrements pour garantir leur authenticité sans les chiffrer : le chapitre m13-c04 traite des mécanismes cryptographiques.</p>

<div class="callout cas"><strong>Cas réel</strong><p>Après la mise à jour du navigateur, plusieurs commerciaux de l'agence de Grenoble n'atteignent plus l'application de suivi des tournées, publiée sous un nom interne. Depuis les mêmes postes, <code>Resolve-DnsName</code> fonctionne parfaitement. Le technicien constate dans les paramètres du navigateur que le DNS sécurisé est activé avec un fournisseur public : le navigateur ne demande plus rien aux contrôleurs de domaine, et le résolveur public ignore évidemment le domaine interne. Une stratégie de groupe imposant l'utilisation du DNS du système règle le problème sur tout le parc. Le diagnostic a été rapide parce que le technicien savait qu'un navigateur peut résoudre les noms sans passer par le système.</p></div>

<h2>10. Méthode de diagnostic d'un problème de résolution</h2>
<p>Face à « le site ne s'affiche pas » ou « le partage est introuvable », procédez du plus proche au plus lointain :</p>
<ol>
  <li><strong>Distinguer le nom de l'adresse</strong> : <code>ping 10.10.10.20</code> fonctionne mais <code>ping srv-fic01</code> échoue ? Le réseau est sain, le problème est la résolution.</li>
  <li><strong>Vérifier la configuration du client</strong> : <code>ipconfig /all</code> ou <code>Get-DnsClientServerAddress</code> ; sous Linux <code>resolvectl status</code> ou <code>/etc/resolv.conf</code>. Les serveurs DNS sont-ils les bons ? Le suffixe est-il présent ?</li>
  <li><strong>Interroger le serveur directement</strong> : <code>nslookup</code> ou <code>dig @serveur</code>. Si le serveur répond correctement, le problème est sur le poste (cache, hosts, suffixe, navigateur) ; sinon, il est sur le serveur ou plus loin.</li>
  <li><strong>Comparer avec le comportement du poste</strong> : <code>Resolve-DnsName</code> ou <code>getent hosts</code>. Un écart avec l'étape 3 désigne le cache ou le fichier hosts.</li>
  <li><strong>Vider les caches</strong> concernés, une fois la cause identifiée, et retester.</li>
  <li><strong>Tester la chaîne vers Internet</strong> si le nom est externe : <code>dig +trace</code> ou un autre serveur récursif, pour déterminer si le problème vient du redirecteur ou de la zone distante.</li>
</ol>
<p>Cette démarche s'inscrit dans la méthode générale de dépannage réseau du chapitre m15-c02.</p>

<h2>Conclusion</h2>
<p>Le DNS est une base de données mondiale, hiérarchique et distribuée, dans laquelle chaque organisation gère sa partie. Le poste client pose une question récursive à son serveur DNS, qui interroge de manière itérative la racine, le TLD puis les serveurs faisant autorité, et met chaque réponse en cache pendant son TTL. Côté poste, l'ordre de résolution (cache, hosts, DNS, puis mécanismes de secours) et les suffixes DNS expliquent la plupart des comportements surprenants. Le chapitre suivant (m09-c02) ouvre la boîte : les zones, leur délégation et les enregistrements qu'elles contiennent.</p>
`,
  resume: [
    "Le DNS traduit les noms en adresses IP (et inversement) grâce à une base distribuée et hiérarchique qui a remplacé le fichier HOSTS.TXT.",
    "L'espace de noms est un arbre : racine (le point final), TLD (com, fr, example), domaines, sous-domaines et hôtes ; un FQDN désigne un nœud jusqu'à la racine.",
    "Le client envoie une requête récursive à son serveur DNS ; celui-ci interroge de façon itérative la racine, le TLD puis les serveurs faisant autorité.",
    "Il existe 13 identités de serveurs racine, servies par plus d'un millier d'instances grâce à l'anycast.",
    "Chaque enregistrement a un TTL : il reste en cache jusqu'à son expiration ; la « propagation » n'est que l'expiration des caches.",
    "Sous Windows : cache du client DNS (avec le fichier hosts préchargé), serveurs DNS avec suffixes, puis LLMNR et NetBIOS, à désactiver de préférence.",
    "Un poste membre d'un domaine AD ne doit utiliser que les contrôleurs de domaine comme serveurs DNS.",
    "Le DNS utilise le port 53 en UDP et en TCP ; le TCP sert aux grosses réponses et aux transferts de zone.",
    "nslookup et dig interrogent directement un serveur ; Resolve-DnsName et getent hosts reproduisent le comportement d'une application.",
    "ipconfig /flushdns ou Clear-DnsClientCache vident le cache Windows ; resolvectl flush-caches celui de systemd-resolved.",
    "DoT (TCP 853) et DoH (TCP 443) chiffrent le DNS mais peuvent contourner le DNS de l'entreprise s'ils ne sont pas maîtrisés."
  ],
  glossaire: [
    { terme: "DNS", definition: "Domain Name System : système distribué et hiérarchique de résolution des noms de domaine en adresses IP et inversement." },
    { terme: "FQDN", definition: "Fully Qualified Domain Name : nom complet qui désigne un nœud de l'arbre DNS jusqu'à la racine, par exemple srv-fic01.ad.durand-transports.example." },
    { terme: "TLD", definition: "Top-Level Domain : domaine de premier niveau, juste sous la racine (com, fr, org, example)." },
    { terme: "Serveur racine", definition: "Serveur qui fait autorité pour la racine du DNS et indique quels serveurs gèrent chaque TLD." },
    { terme: "Requête récursive", definition: "Requête par laquelle le client exige une réponse définitive (ou une erreur) du serveur interrogé." },
    { terme: "Requête itérative", definition: "Requête à laquelle le serveur répond avec la meilleure information disponible, souvent un renvoi vers d'autres serveurs." },
    { terme: "Serveur faisant autorité", definition: "Serveur qui détient officiellement les enregistrements d'une zone et répond pour elle avec l'indicateur AA." },
    { terme: "Résolveur", definition: "Composant qui obtient la réponse à une question DNS : résolveur client du poste ou serveur récursif qui fait la recherche complète." },
    { terme: "TTL", definition: "Time To Live : durée en secondes pendant laquelle un enregistrement peut être conservé en cache." },
    { terme: "Fichier hosts", definition: "Fichier local qui associe des noms à des adresses sans interroger le DNS ; consulté avant le DNS." },
    { terme: "Suffixe DNS", definition: "Nom de domaine ajouté automatiquement à un nom court pour former un FQDN avant l'interrogation du serveur." },
    { terme: "Redirecteur", definition: "Serveur DNS auquel un serveur récursif transmet les questions qu'il ne résout pas lui-même (forwarder)." },
    { terme: "LLMNR", definition: "Link-Local Multicast Name Resolution : résolution de secours par multidiffusion sur le réseau local, vulnérable à l'usurpation." },
    { terme: "NXDOMAIN", definition: "Code de réponse DNS signifiant que le nom demandé n'existe pas." },
    { terme: "DoH", definition: "DNS over HTTPS : transport du DNS chiffré dans HTTPS, sur le port TCP 443." },
    { terme: "DoT", definition: "DNS over TLS : transport du DNS chiffré dans TLS, sur le port TCP 853." }
  ],
  videos: [
    { type: "recherche", titre: "comment fonctionne le DNS résolution récursive itérative explication", detail: "Une animation du parcours d'une requête : racine, TLD, serveur faisant autorité, cache." },
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels français d'administration Windows et Linux : rechercher ses vidéos sur le DNS et la commande nslookup." },
    { type: "recherche", titre: "nslookup Resolve-DnsName tutoriel français", detail: "Démonstration des outils d'interrogation DNS sous Windows et lecture de leurs réponses." },
    { type: "recherche", titre: "commande dig linux DNS explication", detail: "Lecture des sections d'une réponse dig et usage de l'option +trace." },
    { type: "recherche", titre: "DNS over HTTPS DoH DoT différence explication", detail: "Comprendre le chiffrement du DNS et ses conséquences pour un réseau d'entreprise." }
  ]
});

COURSE.registerChapter({
  id: "m13-c03",
  objectifs: [
    "Distinguer un pare-feu sans état, un pare-feu à états et un pare-feu de nouvelle génération (NGFW)",
    "Rédiger une politique de filtrage fondée sur le refus par défaut, avec des règles ordonnées et journalisées",
    "Concevoir une DMZ à un ou deux pare-feu et y placer correctement un service publié",
    "Établir la matrice des flux d'une entreprise segmentée en VLAN et en déduire les règles du pare-feu",
    "Expliquer le rôle d'un reverse proxy et d'un pare-feu applicatif web (WAF)",
    "Configurer le pare-feu local d'un serveur Windows (New-NetFirewallRule) et d'un serveur Linux (nftables)"
  ],
  prerequis: [
    "Chapitre m05-c05 : TCP, UDP et ports",
    "Chapitres m07-c03 et m08-c03 : VLAN et routage inter-VLAN",
    "Chapitre m08-c05 : listes de contrôle d'accès (ACL)",
    "Chapitre m06-c05 : NAT et PAT",
    "Chapitre m13-c01 : principes de sécurité (défense en profondeur, moindre privilège)"
  ],
  cours: `
<h2>Introduction : contrôler qui parle à qui</h2>
<p>Dans un réseau sans filtrage, toute machine peut joindre toute autre machine sur n'importe quel port. Un poste compromis au service Commercial peut alors interroger directement le serveur de sauvegarde, la console de l'hyperviseur ou l'interface d'administration d'un commutateur. Le <strong>pare-feu</strong> (<em>firewall</em>) applique une politique qui définit précisément les flux autorisés entre les zones du réseau et vers Internet ; tout le reste est bloqué et, idéalement, journalisé.</p>
<p>Ce chapitre présente les types de pare-feu, la manière de rédiger une politique de filtrage, l'architecture en DMZ, puis l'applique à Transports Durand en construisant la matrice des flux du pare-feu <code>FW-SIE-01</code>. Il termine par le filtrage sur les machines elles-mêmes, sous Windows et sous Linux. Les ACL des routeurs Cisco ont été étudiées en m08-c05 et la traduction d'adresses en m06-c05 : ce chapitre s'appuie sur ces deux notions sans les reprendre.</p>

<h2>1. Les types de pare-feu</h2>
<h3>Le filtrage sans état</h3>
<p>Un pare-feu <strong>sans état</strong> (<em>stateless</em>) examine chaque paquet isolément, en fonction de ses en-têtes : adresses IP source et destination, protocole, ports source et destination. Il ne garde aucune mémoire des paquets précédents. Les ACL standard et étendues d'un routeur Cisco fonctionnent ainsi (voir m08-c05).</p>
<p>Sa limite apparaît dès qu'il faut autoriser des réponses. Pour qu'un poste consulte un site web, il faut laisser sortir sa requête vers le port 443 du serveur, mais aussi laisser rentrer la réponse, qui arrive depuis le port 443 vers un port éphémère du poste (entre 49152 et 65535 sous Windows). Sans mémoire, le pare-feu doit ouvrir en entrée toute cette plage de ports, ce qui est trop large : un paquet forgé avec le port source 443 passerait.</p>
<h3>Le filtrage à états</h3>
<p>Un pare-feu <strong>à états</strong> (<em>stateful</em>) tient une <strong>table des connexions</strong>. Lorsqu'un paquet autorisé ouvre une connexion, il l'enregistre ; les paquets de réponse appartenant à cette connexion sont ensuite acceptés automatiquement, sans règle supplémentaire, et la connexion est retirée de la table à sa fermeture ou après un délai d'inactivité. On n'écrit donc que des règles dans le sens de l'initiation de la connexion. C'est le fonctionnement de tous les pare-feu modernes, y compris des pare-feu locaux de Windows et de Linux.</p>
<pre class="schema">
  Règle écrite : VLAN 20 (10.10.20.0/24) → Internet, TCP 443, AUTORISER

  Table des connexions de FW-SIE-01 (extrait)
  Proto  Source               Destination          État
  TCP    10.10.20.115:51544   198.51.100.20:443    ÉTABLIE      ← la réponse est acceptée
  TCP    10.10.20.142:60211   198.51.100.77:443    SYN envoyé
  UDP    10.10.10.10:53122    192.0.2.53:53        réponse reçue

  Paquet entrant 198.51.100.20:443 → 10.10.20.115:51544   correspond à une entrée : ACCEPTÉ
  Paquet entrant 198.51.100.99:443 → 10.10.20.115:40000   aucune entrée        : REFUSÉ
</pre>
<p>Le pare-feu à états sait aussi rejeter les paquets incohérents (un segment TCP qui prétend appartenir à une connexion inexistante), ce qui complique les techniques de contournement.</p>
<h3>Le pare-feu de nouvelle génération (NGFW)</h3>
<p>Les pare-feu dits de nouvelle génération (<em>Next-Generation Firewall</em>, NGFW) ajoutent au filtrage à états des capacités d'analyse du contenu :</p>
<ul>
  <li><strong>L'identification des applications</strong> : le pare-feu reconnaît l'application réelle (une messagerie instantanée, un service de partage de fichiers, un outil de prise en main à distance) quel que soit le port utilisé, et permet d'écrire des règles du type « autoriser le web, mais bloquer les outils de prise en main à distance non approuvés ».</li>
  <li><strong>L'identification des utilisateurs</strong>, par interrogation de l'Active Directory : une règle peut porter sur le groupe Comptabilité plutôt que sur une plage d'adresses.</li>
  <li><strong>La prévention d'intrusion</strong> (IPS, <em>Intrusion Prevention System</em>) : le trafic est comparé à des signatures d'attaques connues (tentative d'exploitation d'une faille référencée par son CVE) et bloqué en temps réel. Un IDS (<em>Intrusion Detection System</em>) se contente d'alerter.</li>
  <li><strong>Le filtrage d'URL et de réputation</strong> : blocage des catégories de sites et des domaines connus pour héberger des logiciels malveillants ou des pages d'hameçonnage.</li>
  <li><strong>L'inspection TLS</strong> : la quasi-totalité du trafic web étant chiffrée, le pare-feu ne voit rien du contenu. Pour l'analyser, il s'interpose dans la connexion : il déchiffre, inspecte, puis rechiffre avec un certificat émis à la volée par une autorité de certification interne, que l'on a déployée sur tous les postes (la notion de certificat et d'autorité est expliquée en m13-c04).</li>
</ul>
<div class="callout warn"><strong>Inspection TLS : prudence</strong><p>L'inspection TLS a un coût en performances, peut casser des applications qui vérifient précisément leur certificat, et donne au pare-feu accès à des données sensibles (banque en ligne, santé, messageries personnelles). On exclut habituellement ces catégories, on informe les salariés dans la charte informatique (voir m13-c06) et on s'assure de la conformité avec le droit du travail et le RGPD. C'est une décision de la direction, pas un réglage technique anodin.</p></div>
<table>
  <thead><tr><th>Type</th><th>Ce qu'il examine</th><th>Exemples</th></tr></thead>
  <tbody>
    <tr><td>Sans état</td><td>En-têtes de chaque paquet, sans mémoire</td><td>ACL de routeur ou de commutateur</td></tr>
    <tr><td>À états</td><td>En-têtes et état des connexions</td><td>Pare-feu Windows, nftables, pfSense et OPNsense en configuration de base</td></tr>
    <tr><td>NGFW</td><td>Connexions, applications, utilisateurs, contenu, signatures d'attaque</td><td>Pare-feu d'entreprise des grands constructeurs, pfSense ou OPNsense complétés de modules IPS</td></tr>
  </tbody>
</table>

<h2>2. Rédiger une politique de filtrage</h2>
<h3>Le refus par défaut</h3>
<p>La règle d'or est la <strong>politique de refus par défaut</strong> (<em>default deny</em>) : tout ce qui n'est pas explicitement autorisé est interdit. On part d'un pare-feu qui bloque tout, puis on ouvre un à un les flux nécessaires, chacun justifié par un besoin. La logique inverse (tout autoriser et bloquer ce qui est dangereux) est vouée à l'échec, car on ne peut pas énumérer toutes les menaces.</p>
<p>Ce principe s'applique dans les deux sens. Le <strong>filtrage sortant</strong> est souvent négligé : un pare-feu qui laisse tout sortir permet à un logiciel malveillant de contacter son serveur de commande et de contrôle sur n'importe quel port, et à un attaquant d'exfiltrer des données. Restreindre les sorties aux ports nécessaires (HTTP et HTTPS par le proxy, DNS seulement depuis les contrôleurs de domaine, SMTP seulement depuis le relais de messagerie) complique beaucoup la tâche d'un attaquant.</p>
<h3>Anatomie d'une règle</h3>
<p>Une règle de pare-feu précise au minimum :</p>
<ul>
  <li>l'interface ou la zone d'entrée (et parfois de sortie) ;</li>
  <li>la source (adresse, réseau, groupe d'objets, éventuellement utilisateur) ;</li>
  <li>la destination ;</li>
  <li>le service (protocole et port de destination, ou application) ;</li>
  <li>l'action : <strong>autoriser</strong>, <strong>rejeter</strong> (l'émetteur reçoit un refus explicite, réponse TCP RST ou message ICMP) ou <strong>ignorer</strong> (le paquet est jeté sans réponse, en anglais <em>drop</em>) ;</li>
  <li>la journalisation (oui ou non) ;</li>
  <li>une description : qui a demandé ce flux, pourquoi, quand, référence du ticket.</li>
</ul>
<h3>L'ordre des règles</h3>
<p>La plupart des pare-feu évaluent les règles <strong>de haut en bas</strong> et appliquent la <strong>première règle qui correspond</strong> ; les suivantes ne sont pas examinées. Une règle implicite de refus termine la liste. L'ordre est donc décisif :</p>
<ul>
  <li>les règles les plus spécifiques se placent avant les plus générales ;</li>
  <li>une règle placée sous une règle plus large qui la contient ne sera jamais évaluée (on parle de règle <strong>masquée</strong>, <em>shadowed</em>) ;</li>
  <li>les règles de blocage explicites (par exemple « interdire au VLAN invités de joindre tout réseau privé ») se placent avant les règles d'autorisation générales.</li>
</ul>
<div class="callout warn"><strong>Piège fréquent</strong><p>La règle temporaire « tout autoriser de A vers B » ajoutée pendant un dépannage est l'un des défauts les plus fréquents en audit. Elle « débloque » le problème, tout le monde l'oublie, et elle reste en place pendant des années. Toute règle temporaire porte une date d'expiration dans sa description, et une revue périodique des règles (au moins annuelle) supprime celles qui ne servent plus : la plupart des pare-feu affichent un compteur d'utilisation par règle, très utile pour repérer les règles mortes.</p></div>
<h3>La journalisation</h3>
<p>Un pare-feu qui ne journalise pas ne vous apprend rien. Journalisez au minimum :</p>
<ul>
  <li>les refus (y compris la règle de refus finale), pour diagnostiquer les flux légitimes oubliés et détecter les balayages de ports ou les tentatives de connexion d'un poste compromis ;</li>
  <li>les autorisations vers et depuis les zones sensibles (DMZ, serveurs, administration) ;</li>
  <li>les modifications de configuration du pare-feu lui-même, avec l'identité de l'administrateur.</li>
</ul>
<p>Les journaux sont envoyés en syslog vers un serveur central (voir m14-c02) et conservés pendant une durée définie : l'ANSSI recommande de conserver les journaux utiles à l'analyse d'incident pendant six mois à un an selon les cas, et certaines obligations légales imposent des durées précises pour certaines données de connexion. Un serveur et un pare-feu synchronisés sur la même source NTP rendent les journaux corrélables.</p>

<h2>3. La DMZ</h2>
<h3>Le principe</h3>
<p>Une entreprise qui publie un service sur Internet (site web, serveur de messagerie, portail extranet pour les clients) expose ce serveur à toutes les tentatives d'attaque du monde. S'il est placé dans le réseau interne et qu'il est compromis, l'attaquant se retrouve directement au cœur du système d'information. La <strong>zone démilitarisée</strong> (DMZ) est un réseau intermédiaire, séparé à la fois d'Internet et du réseau interne, qui héberge les serveurs exposés. Les règles qui la gouvernent sont simples :</p>
<ul>
  <li>Internet peut joindre la DMZ, uniquement sur les ports des services publiés ;</li>
  <li>la DMZ ne peut pas initier de connexion vers le réseau interne, ou seulement de manière exceptionnelle, ciblée et justifiée ;</li>
  <li>le réseau interne peut joindre la DMZ pour l'administration, depuis le VLAN d'administration uniquement ;</li>
  <li>les sorties de la DMZ vers Internet sont limitées au strict nécessaire (mises à jour).</li>
</ul>
<h3>Architecture à un ou deux pare-feu</h3>
<figure class="schema">
  <svg viewBox="0 0 660 340" role="img" aria-label="Comparaison d'une DMZ à un pare-feu à trois interfaces et d'une DMZ entre deux pare-feu">
    <text class="s-title" x="160" y="22" text-anchor="middle">DMZ à un pare-feu</text>
    <rect class="s-warm" x="100" y="35" width="120" height="40" rx="8"/>
    <text class="s-text" x="160" y="60" text-anchor="middle">Internet</text>
    <path class="s-line" d="M160 75 V120"/>
    <rect class="s-accent" x="100" y="120" width="120" height="50" rx="8"/>
    <text class="s-text" x="160" y="142" text-anchor="middle">Pare-feu</text>
    <text class="s-small" x="160" y="160" text-anchor="middle">3 interfaces</text>
    <path class="s-line" d="M100 145 H50 V220 M160 170 V250"/>
    <rect class="s-box" x="10" y="220" width="85" height="50" rx="8"/>
    <text class="s-text" x="52" y="243" text-anchor="middle">DMZ</text>
    <text class="s-small" x="52" y="260" text-anchor="middle">serveur web</text>
    <rect class="s-ok" x="110" y="250" width="110" height="50" rx="8"/>
    <text class="s-text" x="165" y="273" text-anchor="middle">Réseau</text>
    <text class="s-small" x="165" y="290" text-anchor="middle">interne</text>
    <text class="s-title" x="490" y="22" text-anchor="middle">DMZ entre deux pare-feu</text>
    <rect class="s-warm" x="430" y="35" width="120" height="36" rx="8"/>
    <text class="s-text" x="490" y="58" text-anchor="middle">Internet</text>
    <path class="s-line" d="M490 71 V90"/>
    <rect class="s-accent" x="420" y="90" width="140" height="40" rx="8"/>
    <text class="s-text" x="490" y="115" text-anchor="middle">Pare-feu externe</text>
    <path class="s-line" d="M490 130 V150"/>
    <rect class="s-box" x="420" y="150" width="140" height="50" rx="8"/>
    <text class="s-text" x="490" y="172" text-anchor="middle">DMZ</text>
    <text class="s-small" x="490" y="190" text-anchor="middle">serveur web, relais</text>
    <path class="s-line" d="M490 200 V220"/>
    <rect class="s-accent" x="420" y="220" width="140" height="40" rx="8"/>
    <text class="s-text" x="490" y="245" text-anchor="middle">Pare-feu interne</text>
    <path class="s-line" d="M490 260 V280"/>
    <rect class="s-ok" x="420" y="280" width="140" height="40" rx="8"/>
    <text class="s-text" x="490" y="305" text-anchor="middle">Réseau interne</text>
    <path class="s-line" d="M330 30 V330"/>
  </svg>
  <figcaption>À gauche, un seul pare-feu sépare trois zones : solution courante en PME. À droite, deux pare-feu successifs : la compromission de l'un ne suffit pas à atteindre le réseau interne.</figcaption>
</figure>
<p>L'architecture <strong>à un pare-feu</strong> (parfois appelée « à trois pattes ») utilise un seul équipement doté d'une interface par zone : Internet, DMZ, réseau interne. Elle est économique et simple à administrer ; c'est le choix habituel d'une PME. Sa faiblesse : une erreur de configuration ou une faille de ce pare-feu expose directement le réseau interne.</p>
<p>L'architecture <strong>à deux pare-feu</strong> place la DMZ entre un pare-feu externe et un pare-feu interne. Pour atteindre le réseau interne, un attaquant doit franchir deux équipements. L'ANSSI recommande dans ce cas d'utiliser deux produits de constructeurs différents, pour qu'une même faille ne permette pas de traverser les deux. Cette architecture est plus coûteuse et se rencontre dans les organisations de taille moyenne et grande ou les secteurs sensibles.</p>
<h3>Publier un service</h3>
<p>Pour rendre un serveur de la DMZ joignable depuis Internet avec une seule adresse publique, le pare-feu effectue une <strong>traduction d'adresse de destination</strong> (redirection de port, ou DNAT, voir m06-c05) : les connexions reçues sur <code>203.0.113.10</code>, port 443, sont redirigées vers l'adresse privée du serveur en DMZ. La règle NAT ne suffit pas : il faut aussi une règle de filtrage qui autorise ce flux, et seulement lui.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Un cabinet d'architectes avait publié le bureau à distance (RDP, port 3389) d'un serveur interne directement sur Internet, par une simple redirection de port sur sa box professionnelle, pour permettre le télétravail. Le serveur, qui hébergeait aussi les fichiers, recevait plusieurs milliers de tentatives de connexion par jour. Un mot de passe faible d'un compte de stagiaire a fini par céder ; quelques jours plus tard, toutes les données étaient chiffrées. Cette configuration, très fréquente, est l'une des premières causes de rançongiciel dans les petites structures. Un service d'administration ou de bureau à distance ne doit jamais être publié directement : on le place derrière un VPN avec double authentification (voir m13-c04) ou une passerelle dédiée, et on vérifie régulièrement, depuis l'extérieur, quels ports de l'adresse publique répondent.</p></div>
<h3>Reverse proxy et WAF</h3>
<p>Plutôt que d'exposer directement le serveur applicatif, on place souvent en DMZ un <strong>reverse proxy</strong> (proxy inverse) : il reçoit les requêtes des clients, termine la connexion TLS, puis transmet la requête au serveur applicatif, qui peut alors rester dans une zone moins exposée. Le client ne parle jamais directement au serveur réel. Le reverse proxy centralise les certificats, peut répartir la charge entre plusieurs serveurs et masque l'architecture interne. Nginx, HAProxy ou Apache remplissent couramment ce rôle.</p>
<p>Un <strong>pare-feu applicatif web</strong> (WAF, <em>Web Application Firewall</em>) analyse le contenu des requêtes HTTP pour bloquer les attaques visant les applications web : injection SQL, injection de scripts (XSS), accès à des chemins interdits, requêtes anormales. Il peut être un module du reverse proxy (par exemple le moteur libre ModSecurity avec le jeu de règles OWASP CRS), une fonction du NGFW ou un service en ligne placé devant le site. Le WAF protège contre des catégories d'attaques, mais ne remplace pas la mise à jour de l'application elle-même.</p>

<h2>4. Application : la matrice des flux de Transports Durand</h2>
<h3>La segmentation interne</h3>
<p>Le siège de Transports Durand est découpé en VLAN (voir m07-c03) : 10 SERVEURS, 20 UTILISATEURS, 30 VOIP, 40 WIFI-INVITES, 99 ADMIN. La segmentation n'apporte de sécurité que si le passage d'un VLAN à l'autre est <strong>filtré</strong>. Le routage inter-VLAN (voir m08-c03) peut être assuré par le routeur ou un commutateur de niveau 3, filtré par des ACL (voir m08-c05), ou par le pare-feu lui-même, qui porte alors les passerelles des VLAN. Dans un réseau de cette taille, faire porter les passerelles par <code>FW-SIE-01</code> donne une politique unique, à états, journalisée en un seul endroit : c'est l'hypothèse retenue ici.</p>
<p>Pour l'exemple, on ajoute une DMZ, qui n'existe pas encore dans le référentiel : le réseau <code>172.16.50.0/24</code>, sur une interface dédiée du pare-feu, avec un serveur web <code>SRV-WEB01</code> en <code>172.16.50.10</code> qui héberge le portail de suivi des livraisons destiné aux clients.</p>
<figure class="schema">
  <svg viewBox="0 0 660 330" role="img" aria-label="Zones du pare-feu FW-SIE-01 de Transports Durand : Internet, DMZ et les cinq VLAN du siège">
    <rect class="s-warm" x="250" y="10" width="160" height="44" rx="8"/>
    <text class="s-text" x="330" y="30" text-anchor="middle">Internet</text>
    <text class="s-small" x="330" y="46" text-anchor="middle">203.0.113.10 (WAN)</text>
    <path class="s-line" d="M330 54 V100"/>
    <rect class="s-accent" x="240" y="100" width="180" height="60" rx="10"/>
    <text class="s-title" x="330" y="127" text-anchor="middle">FW-SIE-01</text>
    <text class="s-small" x="330" y="147" text-anchor="middle">passerelles .254 des VLAN</text>
    <path class="s-line" d="M420 130 H500"/>
    <rect class="s-warm" x="500" y="105" width="150" height="50" rx="8"/>
    <text class="s-text" x="575" y="127" text-anchor="middle">DMZ 172.16.50.0/24</text>
    <text class="s-small" x="575" y="145" text-anchor="middle">SRV-WEB01 .10</text>
    <path class="s-line" d="M330 160 V200 M70 200 H590 M70 200 V230 M200 200 V230 M330 200 V230 M460 200 V230 M590 200 V230"/>
    <rect class="s-box" x="10" y="230" width="120" height="70" rx="8"/>
    <text class="s-text" x="70" y="255" text-anchor="middle">VLAN 10</text>
    <text class="s-small" x="70" y="272" text-anchor="middle">SERVEURS</text>
    <text class="s-small" x="70" y="288" text-anchor="middle">10.10.10.0/24</text>
    <rect class="s-box" x="140" y="230" width="120" height="70" rx="8"/>
    <text class="s-text" x="200" y="255" text-anchor="middle">VLAN 20</text>
    <text class="s-small" x="200" y="272" text-anchor="middle">UTILISATEURS</text>
    <text class="s-small" x="200" y="288" text-anchor="middle">10.10.20.0/24</text>
    <rect class="s-box" x="270" y="230" width="120" height="70" rx="8"/>
    <text class="s-text" x="330" y="255" text-anchor="middle">VLAN 30</text>
    <text class="s-small" x="330" y="272" text-anchor="middle">VOIP</text>
    <text class="s-small" x="330" y="288" text-anchor="middle">10.10.30.0/24</text>
    <rect class="s-warm" x="400" y="230" width="120" height="70" rx="8"/>
    <text class="s-text" x="460" y="255" text-anchor="middle">VLAN 40</text>
    <text class="s-small" x="460" y="272" text-anchor="middle">WIFI-INVITES</text>
    <text class="s-small" x="460" y="288" text-anchor="middle">10.10.40.0/24</text>
    <rect class="s-ok" x="530" y="230" width="120" height="70" rx="8"/>
    <text class="s-text" x="590" y="255" text-anchor="middle">VLAN 99</text>
    <text class="s-small" x="590" y="272" text-anchor="middle">ADMIN</text>
    <text class="s-small" x="590" y="288" text-anchor="middle">10.10.99.0/24</text>
  </svg>
  <figcaption>Les zones de FW-SIE-01 : chaque VLAN et la DMZ sont des zones distinctes ; tout passage d'une zone à l'autre traverse la politique de filtrage.</figcaption>
</figure>
<h3>La matrice des flux</h3>
<p>Avant de saisir la moindre règle, on construit une <strong>matrice des flux</strong> : un tableau qui liste chaque flux autorisé, avec sa justification. C'est le document de référence que l'on fait valider, que l'on tient à jour et que l'auditeur demandera. Extrait pour Transports Durand :</p>
<table>
  <thead><tr><th>N°</th><th>Source</th><th>Destination</th><th>Service</th><th>Action</th><th>Justification</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>VLAN 40 WIFI-INVITES</td><td>10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16</td><td>Tous</td><td>Refuser, journaliser</td><td>Les invités n'accèdent à aucun réseau interne</td></tr>
    <tr><td>2</td><td>VLAN 40 WIFI-INVITES</td><td>Internet</td><td>TCP 80, 443 ; UDP 53 vers un résolveur public</td><td>Autoriser</td><td>Accès web des visiteurs</td></tr>
    <tr><td>3</td><td>VLAN 20 UTILISATEURS</td><td>SRV-DC01, SRV-DC02</td><td>DNS, Kerberos, LDAP, SMB, RPC (ports AD)</td><td>Autoriser</td><td>Ouverture de session et GPO</td></tr>
    <tr><td>4</td><td>VLAN 20 UTILISATEURS</td><td>SRV-FIC01 (10.10.10.20)</td><td>TCP 445</td><td>Autoriser</td><td>Partages de fichiers</td></tr>
    <tr><td>5</td><td>VLAN 20 UTILISATEURS</td><td>Internet</td><td>TCP 80, 443</td><td>Autoriser, journaliser</td><td>Navigation web (filtrage d'URL actif)</td></tr>
    <tr><td>6</td><td>VLAN 10 SERVEURS (SRV-DC01, SRV-DC02)</td><td>Internet</td><td>UDP et TCP 53</td><td>Autoriser</td><td>Seuls les contrôleurs de domaine résolvent vers l'extérieur</td></tr>
    <tr><td>7</td><td>VLAN 30 VOIP</td><td>Opérateur de téléphonie (adresses fournies)</td><td>SIP et RTP (ports fournis par l'opérateur)</td><td>Autoriser</td><td>Téléphonie</td></tr>
    <tr><td>8</td><td>VLAN 99 ADMIN</td><td>Toutes zones internes et DMZ</td><td>TCP 22, 3389, 443, 5985-5986</td><td>Autoriser, journaliser</td><td>Administration depuis les postes dédiés uniquement</td></tr>
    <tr><td>9</td><td>Internet</td><td>203.0.113.10 → SRV-WEB01 (172.16.50.10)</td><td>TCP 443</td><td>Autoriser (DNAT), journaliser</td><td>Portail clients de suivi des livraisons</td></tr>
    <tr><td>10</td><td>SRV-WEB01 (DMZ)</td><td>Internet (dépôts de mises à jour)</td><td>TCP 443</td><td>Autoriser</td><td>Mises à jour du serveur</td></tr>
    <tr><td>11</td><td>Agence de Grenoble (10.20.0.0/16)</td><td>VLAN 10 SERVEURS</td><td>Ports AD, TCP 445</td><td>Autoriser</td><td>Accès des utilisateurs de l'agence aux services du siège</td></tr>
    <tr><td>12</td><td>Toute source</td><td>Toute destination</td><td>Tous</td><td>Refuser, journaliser</td><td>Règle finale de refus par défaut</td></tr>
  </tbody>
</table>
<p>Quelques remarques sur cette matrice :</p>
<ul>
  <li>La règle 1 est placée <strong>avant</strong> la règle 2 : si l'ordre était inversé, cela ne changerait rien ici, car la règle 2 ne vise qu'Internet, mais la règle de blocage explicite en tête protège contre une future règle trop large.</li>
  <li>Il n'existe <strong>aucune règle de la DMZ vers le réseau interne</strong>. Si le portail doit lire des données de suivi, on préférera que le serveur interne pousse les données vers la DMZ plutôt que l'inverse, ou on ouvrira un flux unique, vers un seul serveur et un seul port, documenté comme tel.</li>
  <li>Les utilisateurs n'ont <strong>aucun accès</strong> aux interfaces d'administration (SSH, RDP, consoles web des équipements, hyperviseur <code>SRV-HV01</code>) : ces flux ne partent que du VLAN 99 ADMIN.</li>
  <li>Aucun flux du VLAN 20 vers le serveur de sauvegarde <code>SRV-SAV01</code> n'est ouvert : les sauvegardes sont tirées par le serveur de sauvegarde, pas poussées par les postes. Un rançongiciel sur un poste ne peut donc pas l'atteindre directement.</li>
  <li>Les flux « ports AD » recouvrent plusieurs ports (53, 88, 135, 389, 445, 464, 636, 3268-3269 et une plage RPC dynamique) ; les documentations de Microsoft les détaillent, et c'est un flux que l'on prépare avec soin.</li>
</ul>
<div class="callout cas"><strong>Cas réel</strong><p>Dans une collectivité, le réseau Wi-Fi destiné au public et le réseau des agents étaient séparés en deux VLAN, ce qui donnait une impression de sécurité. Lors d'un audit, l'auditeur, connecté au Wi-Fi public, a pourtant pu joindre l'interface d'administration du NAS de sauvegarde : le routage inter-VLAN était assuré par le cœur de réseau sans aucune ACL. Les VLAN séparaient les domaines de diffusion, mais pas les flux. L'ajout d'une règle de refus de toute destination privée depuis le VLAN public, puis la construction d'une matrice des flux complète, ont été les deux premières actions du plan de remédiation. Une segmentation n'existe que si elle est filtrée, et ce filtrage doit être vérifié par un test depuis chaque zone.</p></div>

<h2>5. Pare-feu open source pour le laboratoire</h2>
<p>Deux distributions libres, fondées sur le système FreeBSD, permettent de monter un véritable pare-feu à états sur une machine virtuelle et de reproduire la matrice ci-dessus dans le laboratoire :</p>
<ul>
  <li><strong>pfSense</strong>, édité par la société Netgate, disponible en version communautaire gratuite (CE) et en version commerciale (Plus) ;</li>
  <li><strong>OPNsense</strong>, issu d'une scission de pfSense en 2015, entièrement libre, avec un rythme de publication régulier et une interface moderne.</li>
</ul>
<p>Tous deux s'administrent par une interface web et proposent pare-feu à états, NAT, VLAN, VPN (IPsec, OpenVPN, WireGuard), journalisation vers syslog et, par modules additionnels, IPS (Suricata), proxy et filtrage d'URL. Ils sont également utilisés en production dans de nombreuses PME. Dans le laboratoire, une VM avec une carte réseau « WAN » en NAT de l'hyperviseur et une carte « LAN » sur le réseau interne VirtualBox <code>LAB</code>, découpée en VLAN, suffit à reproduire <code>FW-SIE-01</code>.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Sur pfSense et OPNsense, les règles s'appliquent à l'interface par laquelle le trafic <strong>entre</strong> dans le pare-feu. Une règle qui autorise le VLAN 20 à joindre Internet se place donc sur l'interface du VLAN 20, pas sur l'interface WAN. Cette logique déroute souvent les débutants qui cherchent leurs règles sur la mauvaise interface.</p></div>

<h2>6. Le filtrage sur les machines</h2>
<p>Le pare-feu réseau filtre les flux entre zones ; il ne voit pas ce qui se passe à l'intérieur d'un même VLAN. Le <strong>pare-feu local</strong> de chaque machine complète la défense en profondeur : il empêche par exemple un poste du VLAN 20 compromis de se connecter en SMB ou en RDP aux autres postes du même VLAN, ce qui freine considérablement la propagation d'un rançongiciel.</p>
<h3>Le pare-feu Windows</h3>
<p>Le pare-feu Windows Defender applique des règles différentes selon le <strong>profil</strong> de la connexion réseau :</p>
<ul>
  <li><strong>Domaine</strong> : la machine est jointe à un domaine et a pu joindre un contrôleur de domaine sur ce réseau ; c'est le profil normal des postes de Transports Durand au bureau.</li>
  <li><strong>Privé</strong> : réseau de confiance choisi par l'utilisateur (domicile).</li>
  <li><strong>Public</strong> : tout autre réseau (gare, hôtel) ; c'est le profil le plus restrictif, appliqué par défaut à un réseau inconnu.</li>
</ul>
<p>Les règles se gèrent dans la console « Pare-feu Windows Defender avec fonctions avancées de sécurité » (<code>wf.msc</code>), par GPO pour tout un parc, ou en PowerShell :</p>
<pre><code class="lang-powershell"># Autoriser le bureau à distance uniquement depuis le VLAN ADMIN, sur le profil Domaine
New-NetFirewallRule -DisplayName "RDP depuis VLAN 99 ADMIN" -Direction Inbound -Protocol TCP -LocalPort 3389 -RemoteAddress 10.10.99.0/24 -Profile Domain -Action Allow

# Bloquer SMB entrant sur les postes utilisateurs (ils ne partagent rien)
New-NetFirewallRule -DisplayName "Blocage SMB entrant poste" -Direction Inbound -Protocol TCP -LocalPort 445 -Action Block

# Lister les règles entrantes actives qui autorisent un flux
Get-NetFirewallRule -Direction Inbound -Enabled True -Action Allow | Select-Object DisplayName, Profile | Sort-Object DisplayName

# Journaliser les paquets bloqués sur les trois profils
Set-NetFirewallProfile -Profile Domain,Private,Public -LogBlocked True -LogFileName "%SystemRoot%&#92;System32&#92;LogFiles&#92;Firewall&#92;pfirewall.log"</code></pre>
<p>Point essentiel : dans le pare-feu Windows, <strong>une règle de blocage l'emporte sur une règle d'autorisation</strong>, quel que soit leur ordre d'affichage. La règle de blocage SMB ci-dessus s'appliquerait donc même si une autre règle autorisait le partage de fichiers. Il n'y a pas de notion de « première règle qui correspond » comme sur un pare-feu réseau.</p>
<h3>nftables sous Linux</h3>
<p>Sur Debian 13, le pare-feu local se configure avec <strong>nftables</strong>, dans le fichier <code>/etc/nftables.conf</code> chargé au démarrage par le service <code>nftables</code>. Les règles sont regroupées en <strong>tables</strong> (la famille <code>inet</code> couvre à la fois IPv4 et IPv6), qui contiennent des <strong>chaînes</strong> rattachées à un point d'accroche du noyau : <code>input</code> pour le trafic destiné à la machine, <code>forward</code> pour le trafic qui la traverse, <code>output</code> pour le trafic qu'elle émet. Voici la politique de <code>SRV-LNX01</code>, serveur web administré depuis le VLAN 99 :</p>
<pre><code class="lang-bash">#!/usr/sbin/nft -f
# /etc/nftables.conf - SRV-LNX01 (10.10.10.30)
flush ruleset

table inet filtre {
    chain entree {
        type filter hook input priority filter; policy drop;

        ct state established,related accept      # réponses aux connexions existantes
        ct state invalid drop                    # paquets incohérents
        iif "lo" accept                          # trafic local de la machine
        meta l4proto ipv6-icmp accept            # indispensable au fonctionnement d'IPv6
        icmp type echo-request accept            # ping (supervision)

        ip saddr 10.10.99.0/24 tcp dport 22 accept   # SSH depuis le VLAN ADMIN uniquement
        tcp dport { 80, 443 } accept                 # service web

        log prefix "nft-refus: " counter         # journaliser avant le refus par défaut
    }
    chain transit {
        type filter hook forward priority filter; policy drop;
    }
    chain sortie {
        type filter hook output priority filter; policy accept;
    }
}</code></pre>
<pre><code class="lang-bash">sudo nft -c -f /etc/nftables.conf        # vérifier la syntaxe sans appliquer
sudo systemctl enable --now nftables     # appliquer et activer au démarrage
sudo nft list ruleset                    # afficher les règles en vigueur
sudo journalctl -k | grep nft-refus      # consulter les paquets refusés</code></pre>
<p>Remarquez les éléments de la politique : refus par défaut (<code>policy drop</code>), acceptation des connexions établies grâce au suivi d'état (<code>ct state</code>), règles précises par source et par port, journalisation de ce qui va être refusé. Ce sont exactement les principes d'un pare-feu réseau, appliqués à une seule machine. Si vous utilisez ufw (voir m13-c02), ne le combinez pas avec un fichier nftables écrit à la main : deux outils qui gèrent les mêmes règles se contredisent.</p>
<div class="callout warn"><strong>Piège fréquent</strong><p>La ligne <code>flush ruleset</code> efface toutes les règles existantes, y compris celles créées par d'autres outils (Docker, par exemple, gère ses propres règles). Sur un serveur qui héberge des conteneurs, adaptez la méthode et testez dans le laboratoire. Et, comme toujours à distance, gardez une console de secours ouverte avant d'appliquer une politique de refus par défaut.</p></div>

<h2>Conclusion</h2>
<p>Un pare-feu applique une politique : refus par défaut, règles ordonnées du plus spécifique au plus général, chacune justifiée, documentée et journalisée. Le pare-feu à états est aujourd'hui la norme ; les NGFW y ajoutent l'identification des applications, l'IPS et l'inspection TLS, à manier avec discernement. La DMZ isole les services exposés, la segmentation en VLAN n'a de valeur que si les flux entre VLAN sont filtrés, et la matrice des flux est le document qui rend tout cela cohérent et vérifiable. Le pare-feu local de chaque machine complète le dispositif au plus près des données. Le chapitre suivant (m13-c04) aborde la protection des flux eux-mêmes : chiffrement, certificats et VPN.</p>
`,
  resume: [
    "Un pare-feu sans état examine chaque paquet isolément ; un pare-feu à états suit les connexions et accepte automatiquement les réponses.",
    "Un NGFW ajoute l'identification des applications et des utilisateurs, l'IPS, le filtrage d'URL et l'inspection TLS, qui demande une décision de la direction.",
    "La politique de filtrage repose sur le refus par défaut, en entrée comme en sortie.",
    "Les règles sont évaluées de haut en bas, la première qui correspond s'applique : les plus spécifiques d'abord ; les règles masquées et temporaires oubliées sont des défauts classiques.",
    "On journalise les refus et les flux vers les zones sensibles, et on centralise les journaux.",
    "La DMZ héberge les services exposés ; elle ne doit pas pouvoir initier de connexion vers le réseau interne. Architecture à un pare-feu en PME, à deux pare-feu de constructeurs différents pour les besoins plus élevés.",
    "Publier un service combine une règle NAT de destination et une règle de filtrage ; RDP ne se publie jamais directement sur Internet.",
    "Un reverse proxy s'interpose devant les serveurs web ; un WAF filtre les attaques applicatives.",
    "La matrice des flux liste chaque flux autorisé avec sa justification ; une segmentation en VLAN n'a de valeur que si elle est filtrée.",
    "Le pare-feu local (profils et New-NetFirewallRule sous Windows, nftables sous Linux) freine les mouvements latéraux au sein d'un même VLAN ; sous Windows, un blocage l'emporte sur une autorisation."
  ],
  glossaire: [
    { terme: "Pare-feu", definition: "Firewall : équipement ou logiciel qui applique une politique de filtrage des flux entre des zones réseau." },
    { terme: "Pare-feu à états", definition: "Stateful firewall : pare-feu qui suit les connexions dans une table et accepte automatiquement les paquets de réponse." },
    { terme: "NGFW", definition: "Next-Generation Firewall : pare-feu qui ajoute au filtrage à états l'identification des applications et des utilisateurs, l'IPS et l'inspection du contenu." },
    { terme: "IPS / IDS", definition: "Système de prévention (IPS) ou de détection (IDS) d'intrusion, qui compare le trafic à des signatures d'attaques pour bloquer ou alerter." },
    { terme: "Inspection TLS", definition: "Déchiffrement du trafic chiffré par le pare-feu pour en analyser le contenu, à l'aide d'une autorité de certification interne déployée sur les postes." },
    { terme: "Refus par défaut", definition: "Default deny : politique selon laquelle tout flux non explicitement autorisé est interdit." },
    { terme: "Règle masquée", definition: "Shadowed rule : règle jamais évaluée car une règle plus large placée au-dessus correspond déjà au même trafic." },
    { terme: "Drop / Reject", definition: "Deux façons de refuser : ignorer le paquet sans réponse (drop) ou renvoyer un refus explicite à l'émetteur (reject)." },
    { terme: "DMZ", definition: "Zone démilitarisée : réseau intermédiaire isolé d'Internet et du réseau interne, qui héberge les serveurs exposés." },
    { terme: "DNAT", definition: "Traduction d'adresse de destination : redirection d'un port de l'adresse publique vers un serveur interne ou en DMZ." },
    { terme: "Reverse proxy", definition: "Proxy inverse : serveur placé devant les serveurs applicatifs, qui reçoit les requêtes des clients et les leur transmet." },
    { terme: "WAF", definition: "Web Application Firewall : pare-feu applicatif qui analyse les requêtes HTTP pour bloquer les attaques contre les applications web." },
    { terme: "Matrice des flux", definition: "Document qui liste chaque flux autorisé (source, destination, service, action) avec sa justification." },
    { terme: "Profil de pare-feu Windows", definition: "Ensemble de règles appliqué selon le type de réseau : domaine, privé ou public." },
    { terme: "nftables", definition: "Cadre de filtrage du noyau Linux, successeur d'iptables, configuré en tables, chaînes et règles avec la commande nft." },
    { terme: "pfSense / OPNsense", definition: "Distributions libres de pare-feu fondées sur FreeBSD, administrées par une interface web, utilisées en laboratoire et en PME." }
  ],
  videos: [
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels francophones sur pfSense, OPNsense, le pare-feu Windows et la mise en place d'une DMZ." },
    { type: "recherche", titre: "OPNsense installation configuration VLAN règles pare-feu", detail: "Installation d'OPNsense en machine virtuelle, création des interfaces et des règles." },
    { type: "recherche", titre: "pfSense DMZ redirection de port tutoriel", detail: "Publication d'un service en DMZ avec NAT et règle de filtrage associée." },
    { type: "recherche", titre: "nftables tutoriel débutant Debian", detail: "Syntaxe de nftables : tables, chaînes, policy drop, ct state." },
    { type: "recherche", titre: "pare-feu stateful stateless différence explication", detail: "Comprendre le suivi d'état des connexions et ses avantages." }
  ]
});

COURSE.registerChapter({
  id: "m06-c06",
  objectifs: [
    "Écrire une adresse IPv6 sous sa forme complète et sous sa forme abrégée en respectant les règles de notation",
    "Reconnaître les principaux types d'adresses IPv6 (globale, lien local, ULA, multidiffusion, bouclage) à leur préfixe",
    "Expliquer la structure d'une adresse globale : préfixe de site, identifiant de sous-réseau, identifiant d'interface sur 64 bits",
    "Décrire le rôle de NDP et comparer l'autoconfiguration SLAAC et DHCPv6",
    "Calculer un identifiant d'interface EUI-64 et expliquer pourquoi les systèmes préfèrent des identifiants aléatoires",
    "Lire la configuration IPv6 d'un poste avec ip -6, ipconfig et ping -6, et proposer un plan IPv6 pour une entreprise"
  ],
  prerequis: [
    "Chapitre m06-c01 : structure d'une adresse IPv4, adresses privées, pénurie d'adresses",
    "Chapitre m06-c04 : plan d'adressage hiérarchique",
    "Chapitre m05-c04 : adresses MAC, multidiffusion Ethernet et ARP",
    "Savoir convertir entre binaire et hexadécimal (un chiffre hexadécimal = 4 bits)"
  ],
  cours: `
<h2>Introduction : IPv6, déjà là</h2>
<p>Le chapitre m06-c01 a montré que le stock d'adresses IPv4 est épuisé, et le chapitre m06-c05 que le NAT permet de vivre avec cette pénurie, au prix de nombreuses complications. IPv6, normalisé dans sa version actuelle par la RFC 8200, est la réponse de fond : des adresses de <strong>128 bits</strong> au lieu de 32, soit 2<sup>128</sup> adresses, environ 3,4 × 10<sup>38</sup>. Il n'est plus nécessaire de partager les adresses ni de les traduire.</p>
<p>IPv6 n'est pas une technologie d'avenir : il est actif par défaut sur Windows 11, Windows Server 2025, Debian, Ubuntu, macOS, Android et iOS, et la majorité des accès fibre et mobiles des grands opérateurs français le fournissent. Même dans une entreprise qui « n'a pas déployé IPv6 », chaque poste possède au moins une adresse IPv6 de lien local et l'utilise pour dialoguer avec ses voisins. Le technicien doit donc savoir lire une adresse IPv6, reconnaître son type et comprendre comment un poste l'obtient. Ce chapitre en pose les bases ; le routage IPv6 et le DHCPv6 côté serveur dépassent le cadre de ce parcours de technicien et ne sont qu'évoqués.</p>

<h2>1. Écrire une adresse IPv6</h2>
<h3>Huit groupes hexadécimaux</h3>
<p>Une adresse IPv6 compte 128 bits. On les écrit en <strong>hexadécimal</strong>, en huit groupes de 16 bits (quatre chiffres hexadécimaux) séparés par deux-points :</p>
<pre class="schema">
 2001:0db8:0000:0000:0000:ff00:0042:8329
 |  | |  |
 16 bits par groupe = 4 chiffres hexadécimaux (0 à 9, a à f)
 8 groupes x 16 bits = 128 bits

 Exemple pour le groupe 0db8 :
   0     d     b     8
   0000  1101  1011  1000
</pre>
<p>Chaque chiffre hexadécimal représente exactement 4 bits : c'est ce qui rend la conversion entre binaire et hexadécimal immédiate, sans calcul de puissances. Les lettres peuvent s'écrire en majuscules ou en minuscules ; la recommandation (RFC 5952) est d'utiliser les minuscules.</p>
<h3>Les deux règles d'abréviation</h3>
<p>Une adresse complète est longue et pénible à lire. Deux règles permettent de l'abréger :</p>
<ol>
  <li><strong>Supprimer les zéros de tête de chaque groupe</strong> : <code>0db8</code> devient <code>db8</code>, <code>0042</code> devient <code>42</code>, <code>0000</code> devient <code>0</code>. On ne supprime jamais les zéros de fin : <code>ff00</code> reste <code>ff00</code>.</li>
  <li><strong>Remplacer une suite de groupes nuls consécutifs par <code>::</code></strong>, <strong>une seule fois</strong> dans l'adresse. Si on l'utilisait deux fois, on ne saurait plus combien de groupes chaque <code>::</code> représente.</li>
</ol>
<p>La forme canonique recommandée par la RFC 5952 ajoute trois précisions : le <code>::</code> remplace la <strong>plus longue</strong> suite de groupes nuls ; en cas d'égalité, la <strong>première</strong> ; et il ne remplace jamais un groupe nul isolé (on écrit <code>:0:</code>).</p>
<table>
  <thead><tr><th>Forme complète</th><th>Forme abrégée</th><th>Remarque</th></tr></thead>
  <tbody>
    <tr><td>2001:0db8:0000:0000:0000:ff00:0042:8329</td><td>2001:db8::ff00:42:8329</td><td>trois groupes nuls remplacés par ::</td></tr>
    <tr><td>2001:0db8:0010:0020:0000:0000:0000:0001</td><td>2001:db8:10:20::1</td><td>zéros de tête supprimés partout</td></tr>
    <tr><td>2001:0db8:0000:0001:0000:0000:0000:0001</td><td>2001:db8:0:1::1</td><td>le groupe nul isolé reste 0, :: prend la suite la plus longue</td></tr>
    <tr><td>2001:0db8:0000:0000:0001:0000:0000:0001</td><td>2001:db8::1:0:0:1</td><td>deux suites de même longueur : :: remplace la première</td></tr>
    <tr><td>2001:0db8:00a0:0000:0001:0000:0000:0000</td><td>2001:db8:a0:0:1::</td><td>le :: peut terminer l'adresse</td></tr>
    <tr><td>fe80:0000:0000:0000:0000:0000:0000:0001</td><td>fe80::1</td><td>adresse de lien local courante pour un routeur</td></tr>
    <tr><td>0000:0000:0000:0000:0000:0000:0000:0001</td><td>::1</td><td>adresse de bouclage</td></tr>
  </tbody>
</table>
<h3>Développer une adresse abrégée</h3>
<p>Pour retrouver la forme complète, on fait l'inverse : on complète chaque groupe à quatre chiffres par des zéros à gauche, puis on remplace <code>::</code> par autant de groupes <code>0000</code> qu'il en manque pour arriver à huit. Exemple avec <code>2001:db8:a::12</code> : on voit quatre groupes (<code>2001</code>, <code>db8</code>, <code>a</code>, <code>12</code>), il en manque donc quatre :</p>
<pre class="schema">
 2001:db8:a::12
 2001 : 0db8 : 000a : [0000 : 0000 : 0000 : 0000] : 0012
 =&gt; 2001:0db8:000a:0000:0000:0000:0000:0012
</pre>
<h3>Le préfixe</h3>
<p>Comme en IPv4 avec CIDR, la partie réseau se note par une <strong>longueur de préfixe</strong> : <code>2001:db8:10:20::/64</code> désigne les 64 premiers bits. Il n'existe pas de masque décimal en IPv6 : seule la notation <code>/n</code> est utilisée. Quand une adresse contient un numéro de port, on la place entre crochets pour éviter la confusion avec les deux-points : <code>[2001:db8::30]:443</code> (voir m05-c05).</p>

<h2>2. La structure d'une adresse globale</h2>
<h3>Le /64, taille standard d'un réseau</h3>
<p>En IPv6, un réseau local (un VLAN, un segment) a presque toujours un préfixe de <strong>/64</strong>. Les 64 bits restants forment l'<strong>identifiant d'interface</strong> (<em>interface ID</em>), qui désigne la machine dans le réseau. Un /64 contient 2<sup>64</sup> adresses, environ 1,8 × 10<sup>19</sup> : on ne compte plus les hôtes, et l'on ne découpe jamais un réseau local plus finement, car l'autoconfiguration (section 5) exige un /64.</p>
<p>Une entreprise reçoit de son opérateur un préfixe plus court, couramment un <strong>/48</strong> (recommandation habituelle pour un site professionnel) ou un <strong>/56</strong>. Elle le découpe elle-même en /64 :</p>
<figure class="schema">
  <svg viewBox="0 0 640 210" role="img" aria-label="Structure d'une adresse IPv6 globale : préfixe de site sur 48 bits, identifiant de sous-réseau sur 16 bits, identifiant d'interface sur 64 bits">
    <text class="s-title" x="320" y="22" text-anchor="middle">Adresse globale : 2001:db8:10:20:5c1a:9e3f:72b4:d108</text>
    <rect class="s-box" x="20" y="45" width="225" height="56" rx="6"/>
    <text class="s-text" x="132" y="70" text-anchor="middle">2001:db8:10</text>
    <text class="s-small" x="132" y="90" text-anchor="middle">préfixe de site : 48 bits</text>
    <rect class="s-accent" x="245" y="45" width="75" height="56" rx="6"/>
    <text class="s-text" x="282" y="70" text-anchor="middle">20</text>
    <text class="s-small" x="282" y="90" text-anchor="middle">16 bits</text>
    <rect class="s-ok" x="320" y="45" width="300" height="56" rx="6"/>
    <text class="s-text" x="470" y="70" text-anchor="middle">5c1a:9e3f:72b4:d108</text>
    <text class="s-small" x="470" y="90" text-anchor="middle">identifiant d'interface : 64 bits</text>
    <path class="s-line" d="M20 125 H320 M320 125 H620"/>
    <text class="s-small" x="170" y="145" text-anchor="middle">préfixe du réseau /64</text>
    <text class="s-small" x="470" y="145" text-anchor="middle">la machine dans ce réseau</text>
    <text class="s-small" x="132" y="172" text-anchor="middle">attribué par l'opérateur</text>
    <text class="s-small" x="282" y="172" text-anchor="middle">choisi par</text>
    <text class="s-small" x="282" y="188" text-anchor="middle">l'entreprise</text>
    <text class="s-small" x="470" y="172" text-anchor="middle">SLAAC, DHCPv6 ou manuel</text>
  </svg>
  <figcaption>Avec un /48, l'entreprise dispose de 16 bits d'identifiant de sous-réseau, soit 65 536 réseaux /64. Avec un /56, il lui en reste 8, soit 256 réseaux.</figcaption>
</figure>
<p>Comparez avec IPv4 : là où Transports Durand jongle avec des adresses privées, du NAT et une seule adresse publique, un /48 lui donnerait 65 536 réseaux de 2<sup>64</sup> adresses publiques chacun. La question n'est plus d'économiser les adresses, mais de les <strong>organiser</strong> lisiblement.</p>

<h2>3. Les types d'adresses</h2>
<p>En IPv6, une même interface porte <strong>plusieurs adresses</strong> en même temps : toujours une adresse de lien local, souvent une ou plusieurs adresses globales, et elle écoute plusieurs adresses de multidiffusion. Le type d'une adresse se reconnaît à ses premiers bits :</p>
<table>
  <thead><tr><th>Type</th><th>Préfixe</th><th>Reconnaître</th><th>Usage</th></tr></thead>
  <tbody>
    <tr><td>Globale (<em>global unicast</em>)</td><td>2000::/3</td><td>commence par 2 ou 3</td><td>Adresse publique, routée sur Internet, l'équivalent d'une adresse IPv4 publique</td></tr>
    <tr><td>Lien local (<em>link-local</em>)</td><td>fe80::/10</td><td>commence par fe80</td><td>Obligatoire sur toute interface IPv6 ; valable uniquement sur le lien (le VLAN), jamais routée ; utilisée par NDP et comme passerelle</td></tr>
    <tr><td>Unique locale (ULA)</td><td>fc00::/7</td><td>commence par fd en pratique</td><td>Équivalent des adresses privées : routée à l'intérieur de l'entreprise, jamais sur Internet</td></tr>
    <tr><td>Multidiffusion (<em>multicast</em>)</td><td>ff00::/8</td><td>commence par ff</td><td>Un message vers un groupe de machines ; remplace la diffusion</td></tr>
    <tr><td>Bouclage (<em>loopback</em>)</td><td>::1/128</td><td>::1</td><td>La machine elle-même, comme 127.0.0.1</td></tr>
    <tr><td>Non spécifiée</td><td>::/128</td><td>::</td><td>« Pas encore d'adresse » (source d'un paquet émis avant d'avoir une adresse) ; <code>[::]:80</code> signifie « toutes les adresses »</td></tr>
    <tr><td>Documentation</td><td>2001:db8::/32</td><td>2001:db8</td><td>Réservée aux exemples (RFC 3849), comme 192.0.2.0/24 en IPv4 ; utilisée dans tout ce parcours</td></tr>
  </tbody>
</table>
<ul>
  <li><strong>Lien local.</strong> Chaque interface se génère automatiquement une adresse en <code>fe80::/64</code> dès qu'IPv6 est actif, sans serveur ni routeur. Comme la même adresse de lien local peut exister sur plusieurs interfaces d'une machine, il faut préciser l'interface avec un <strong>identifiant de zone</strong> : <code>fe80::254%12</code> sous Windows (numéro d'interface), <code>fe80::254%enp0s3</code> sous Linux (nom d'interface).</li>
  <li><strong>ULA.</strong> Les adresses uniques locales (RFC 4193) commencent par <code>fd</code>, suivi de 40 bits <strong>tirés au hasard</strong> par chaque organisation, par exemple <code>fd4b:91c2:7e05::/48</code>. Ce tirage rend très improbable qu'une autre entreprise ait le même préfixe, ce qui évite les conflits lors d'une fusion ou d'un VPN, problème fréquent avec <code>192.168.1.0/24</code>. Les anciennes adresses « site local » en <code>fec0::/10</code> sont obsolètes depuis 2004.</li>
  <li><strong>Multidiffusion.</strong> Les adresses les plus courantes sont <code>ff02::1</code> (tous les nœuds du lien), <code>ff02::2</code> (tous les routeurs du lien) et <code>ff02::1:2</code> (serveurs et relais DHCPv6). Le deuxième octet indique la portée : <code>ff02</code> pour le lien, <code>ff05</code> pour le site, <code>ff0e</code> pour Internet.</li>
</ul>
<div class="callout info"><strong>À savoir</strong><p>Dans les journaux de certaines applications, vous verrez des adresses comme <code>::ffff:10.10.20.123</code>. Ce sont des <strong>adresses IPv4 mappées</strong> (<code>::ffff:0:0/96</code>) : une application qui écoute en IPv6 représente ainsi un client IPv4. Il s'agit bien du poste <code>10.10.20.123</code>, connecté en IPv4. Par ailleurs, un second bloc de documentation, <code>3fff::/20</code>, a été réservé en 2024 (RFC 9637) pour les exemples qui demandent des préfixes plus grands que <code>2001:db8::/32</code>.</p></div>

<h2>4. Pas de diffusion : NDP et la multidiffusion</h2>
<h3>La fin du broadcast</h3>
<p>IPv6 <strong>supprime la diffusion</strong> (<em>broadcast</em>). Il n'existe plus d'adresse qui désigne toutes les machines d'un réseau en dérangeant chacune d'elles : on utilise la <strong>multidiffusion</strong>, à laquelle seules les machines concernées s'abonnent. Il n'y a donc plus d'adresse « réseau » ni d'adresse « de diffusion » à retirer d'une plage : toutes les adresses d'un /64 sont utilisables.</p>
<h3>NDP, le remplaçant d'ARP</h3>
<p>Le protocole de découverte des voisins (<em>Neighbor Discovery Protocol</em>, NDP, RFC 4861) remplace ARP (voir m05-c04) et va bien au-delà. Il repose sur cinq messages ICMPv6 :</p>
<table>
  <thead><tr><th>Message</th><th>Type ICMPv6</th><th>Rôle</th></tr></thead>
  <tbody>
    <tr><td>Sollicitation de routeur (RS, <em>Router Solicitation</em>)</td><td>133</td><td>Un hôte qui démarre demande aux routeurs de se manifester</td></tr>
    <tr><td>Annonce de routeur (RA, <em>Router Advertisement</em>)</td><td>134</td><td>Le routeur annonce le préfixe du réseau, sa propre présence comme passerelle et la méthode de configuration à utiliser</td></tr>
    <tr><td>Sollicitation de voisin (NS, <em>Neighbor Solicitation</em>)</td><td>135</td><td>« Qui a cette adresse IPv6 ? Donnez-moi votre adresse MAC » ; sert aussi à détecter les doublons</td></tr>
    <tr><td>Annonce de voisin (NA, <em>Neighbor Advertisement</em>)</td><td>136</td><td>La réponse, avec l'adresse MAC</td></tr>
    <tr><td>Redirection</td><td>137</td><td>Un routeur signale un meilleur premier saut</td></tr>
  </tbody>
</table>
<p>Là où ARP diffuse sa question à toutes les machines du réseau, NDP l'envoie à une adresse de multidiffusion très ciblée, l'adresse <strong>de nœud sollicité</strong> (<em>solicited-node</em>) : <code>ff02::1:ff</code> suivi des 24 derniers bits de l'adresse recherchée. Seules les machines dont l'adresse se termine par ces 24 bits (en pratique, une seule) traitent le message.</p>
<pre class="schema">
 Adresse recherchée       2001:db8:10:10:a00:27ff:fe5d:1c3a
 24 derniers bits                                5d:1c3a
 Nœud sollicité           ff02::1:ff5d:1c3a
 MAC multicast Ethernet   33:33:ff:5d:1c:3a   (33:33 + 32 derniers bits)
</pre>
<p>Avant d'utiliser une nouvelle adresse, une machine vérifie qu'aucune autre ne la possède déjà en envoyant une sollicitation de voisin pour cette adresse : c'est la <strong>détection d'adresse dupliquée</strong> (DAD, <em>Duplicate Address Detection</em>).</p>
<div class="callout warn"><strong>Piège fréquent</strong><p>Bloquer tout ICMP « par sécurité » est déjà une erreur en IPv4 (voir m05-c03). En IPv6, c'est une panne assurée : sans ICMPv6, NDP ne fonctionne plus, les machines ne trouvent ni leurs voisins ni leur routeur, et la découverte de la MTU du chemin échoue. Un pare-feu IPv6 doit laisser passer les messages ICMPv6 indispensables (la RFC 4890 en dresse la liste).</p></div>

<h2>5. Obtenir une adresse : SLAAC et DHCPv6</h2>
<h3>L'autoconfiguration sans état (SLAAC)</h3>
<p>Avec <strong>SLAAC</strong> (<em>Stateless Address Autoconfiguration</em>, RFC 4862), un hôte se configure seul, sans serveur DHCP :</p>
<figure class="schema">
  <svg viewBox="0 0 640 290" role="img" aria-label="Échange SLAAC : l'hôte crée son adresse de lien local, envoie une sollicitation de routeur, reçoit une annonce avec le préfixe, construit son adresse globale et vérifie qu'elle est unique">
    <rect class="s-box" x="30" y="15" width="160" height="44" rx="8"/>
    <text class="s-text" x="110" y="42" text-anchor="middle">Poste</text>
    <rect class="s-accent" x="450" y="15" width="160" height="44" rx="8"/>
    <text class="s-text" x="530" y="42" text-anchor="middle">Routeur</text>
    <path class="s-line" d="M110 59 V280 M530 59 V280"/>
    <text class="s-small" x="120" y="84">1. crée fe80::... et vérifie (DAD)</text>
    <path class="s-line-accent" d="M110 112 H530"/>
    <text class="s-small" x="320" y="106" text-anchor="middle">2. RS vers ff02::2 (tous les routeurs)</text>
    <path class="s-line-accent" d="M530 160 H110"/>
    <text class="s-small" x="320" y="146" text-anchor="middle">3. RA : préfixe 2001:db8:10:20::/64,</text>
    <text class="s-small" x="320" y="174" text-anchor="middle">passerelle fe80::254, indicateurs M, O et A</text>
    <text class="s-small" x="120" y="210">4. préfixe + identifiant d'interface</text>
    <text class="s-small" x="120" y="228">= adresse globale, puis DAD</text>
    <text class="s-small" x="120" y="258">5. passerelle par défaut = fe80::254</text>
    <text class="s-small" x="545" y="258">RA périodiques</text>
  </svg>
  <figcaption>SLAAC : le routeur fournit le préfixe et se désigne comme passerelle ; l'hôte construit lui-même son identifiant d'interface.</figcaption>
</figure>
<p>Le routeur envoie aussi des annonces périodiques, sans attendre de sollicitation. La passerelle par défaut d'un hôte IPv6 est l'<strong>adresse de lien local</strong> du routeur, apprise par les annonces : c'est pourquoi on voit <code>fe80::254%12</code> comme passerelle dans <code>ipconfig</code>. Les annonces peuvent aussi transmettre l'adresse des serveurs DNS (option RDNSS, RFC 8106), reconnue par les systèmes actuels, dont Windows 10 et 11.</p>
<h3>DHCPv6</h3>
<p>DHCPv6 (RFC 8415) existe en deux variantes, et c'est l'annonce de routeur qui indique laquelle utiliser grâce à deux indicateurs :</p>
<table>
  <thead><tr><th>Indicateurs de l'annonce</th><th>Mode</th><th>L'hôte obtient</th></tr></thead>
  <tbody>
    <tr><td>M = 0, O = 0</td><td>SLAAC seul</td><td>Adresse par SLAAC ; DNS par l'option RDNSS de l'annonce</td></tr>
    <tr><td>M = 0, O = 1</td><td>SLAAC + DHCPv6 sans état</td><td>Adresse par SLAAC ; DNS, nom de domaine et autres options par DHCPv6</td></tr>
    <tr><td>M = 1</td><td>DHCPv6 avec état</td><td>Adresse et options attribuées et mémorisées par le serveur DHCPv6</td></tr>
  </tbody>
</table>
<p>Trois différences avec DHCP en IPv4 sont à retenir. DHCPv6 <strong>ne fournit pas la passerelle par défaut</strong> : elle vient toujours des annonces de routeur, sans lesquelles rien ne fonctionne. Les clients s'identifient par un <strong>DUID</strong> (<em>DHCP Unique Identifier</em>) et non par leur adresse MAC, ce qui complique les réservations. Enfin, tous les systèmes ne savent pas obtenir une adresse par DHCPv6 avec état : Android, historiquement, ne le fait pas, ce qui oblige à conserver SLAAC sur les réseaux où se connectent des smartphones. La mise en œuvre d'un serveur DHCP est étudiée en m09-c05.</p>
<h3>L'identifiant d'interface : EUI-64 ou aléatoire</h3>
<p>Avec SLAAC, l'hôte fabrique lui-même les 64 bits de son identifiant d'interface. Historiquement, il le dérivait de son adresse MAC selon la méthode <strong>EUI-64 modifiée</strong> : couper l'adresse MAC en deux, insérer <code>fffe</code> au milieu, puis inverser le septième bit du premier octet (bit universel/local). Exemple avec la carte de SRV-LNX01 (<code>08:00:27:5d:1c:3a</code>, voir m06-c01) :</p>
<pre class="schema">
 1. Adresse MAC                08:00:27 | 5d:1c:3a
 2. Insertion de ff:fe         08:00:27:ff:fe:5d:1c:3a
 3. Premier octet 08           0000 1000
    inversion du 7e bit        0000 1010  = 0a
 4. Identifiant d'interface    0a00:27ff:fe5d:1c3a

 Lien local                    fe80::a00:27ff:fe5d:1c3a
 Avec le préfixe du VLAN 10    2001:db8:10:10:a00:27ff:fe5d:1c3a
</pre>
<p>On reconnaît un identifiant EUI-64 au motif <code>ff:fe</code> au milieu des 64 derniers bits. Cette méthode a un défaut sérieux : l'identifiant ne change jamais, quel que soit le réseau. Un portable qui passe du bureau à un hôtel puis à un café garde le même identifiant, ce qui permet de suivre ses déplacements. Les systèmes actuels utilisent donc d'autres méthodes :</p>
<ul>
  <li>des <strong>identifiants stables mais opaques</strong> (RFC 7217) : calculés à partir d'un secret propre à la machine et du préfixe, ils restent identiques sur un même réseau mais changent d'un réseau à l'autre ;</li>
  <li>des <strong>adresses temporaires</strong> (extensions de confidentialité, RFC 8981) : des adresses aléatoires renouvelées régulièrement, utilisées de préférence pour les connexions sortantes.</li>
</ul>
<p>Windows 10 et 11 utilisent par défaut des identifiants aléatoires et des adresses temporaires : <code>ipconfig</code> affiche alors une « Adresse IPv6 » et une « Adresse IPv6 temporaire ». Sous Linux, la méthode dépend de la distribution et de l'outil de configuration du réseau : EUI-64, identifiants stables opaques ou adresses temporaires. Pour un serveur, on préfère de toute façon une <strong>adresse statique</strong>, documentée dans le plan d'adressage et enregistrée dans le DNS.</p>

<h2>6. La double pile</h2>
<p>IPv4 et IPv6 ne sont pas compatibles entre eux : un hôte uniquement IPv6 ne peut pas dialoguer directement avec un hôte uniquement IPv4. La transition se fait donc, dans l'immense majorité des réseaux, par la <strong>double pile</strong> (<em>dual stack</em>) : chaque interface porte à la fois une configuration IPv4 et une configuration IPv6, et chaque application choisit le protocole à utiliser pour chaque destination.</p>
<p>Lorsqu'un nom DNS possède à la fois une adresse IPv4 (enregistrement A) et une adresse IPv6 (enregistrement AAAA, voir m09-c02), les systèmes préfèrent IPv6 par défaut (RFC 6724), et les navigateurs appliquent l'algorithme <em>Happy Eyeballs</em> (RFC 8305) : ils tentent IPv6, puis basculent très vite sur IPv4 si IPv6 ne répond pas. L'utilisateur ne remarque rien… sauf quand IPv6 est mal configuré et provoque de légers délais. D'autres mécanismes de transition existent (tunnels, traduction NAT64 avec DNS64 chez certains opérateurs mobiles) ; ils relèvent des opérateurs et ne sont pas détaillés ici.</p>
<div class="callout warn"><strong>Piège fréquent</strong><p>Désactiver IPv6 sur les postes Windows en décochant la case dans les propriétés de la carte n'est pas une bonne pratique : Microsoft considère IPv6 comme un composant à part entière du système, certaines fonctions s'appuient dessus, et cette configuration n'est pas celle sur laquelle Windows est testé. Si une application pose problème en IPv6, on préfère faire passer IPv4 en priorité, selon la procédure documentée par Microsoft, plutôt que de désactiver IPv6.</p></div>
<div class="callout cas"><strong>Cas réel</strong><p>Dans une PME qui « n'utilise pas IPv6 », des postes deviennent soudain très lents à ouvrir les sites web et certains partages, une demi-journée après l'arrivée d'un stagiaire. L'analyse avec <code>ipconfig</code> montre que les postes ont reçu une adresse IPv6 globale et une passerelle <code>fe80::...</code> inconnue. Le stagiaire avait branché sur une prise réseau un petit routeur personnel, qui envoyait des annonces de routeur : les postes, qui préfèrent IPv6, tentaient de passer par lui et attendaient l'échec avant de basculer en IPv4. Le routeur débranché, tout est rentré dans l'ordre. Depuis, la fonction <strong>RA Guard</strong> des commutateurs (qui bloque les annonces de routeur sur les ports des utilisateurs) est activée. Retenez qu'un réseau « sans IPv6 » est en réalité un réseau IPv6 non maîtrisé.</p></div>
<div class="callout cas"><strong>Cas réel</strong><p>Un cabinet d'expertise active l'IPv6 proposé par son nouvel accès fibre. Son pare-feu est soigneusement configuré… en IPv4 seulement. Un audit externe découvre quelques semaines plus tard que l'interface d'administration du NAS, invisible en IPv4 derrière le NAT, est joignable depuis Internet par son adresse IPv6 globale. Sans NAT, chaque machine a une adresse publique : c'est le pare-feu, et lui seul, qui doit bloquer les connexions entrantes. Toute politique de filtrage doit être écrite pour les deux protocoles (voir m13-c03).</p></div>

<h2>7. Les commandes</h2>
<h3>Sous Linux</h3>
<pre><code class="lang-bash">ip -6 a                     # adresses IPv6 (forme courte de « ip -6 address show »)
ip -6 r                     # table de routage IPv6
ip -6 neigh                 # cache des voisins (l'équivalent du cache ARP)
ping -6 -c 4 2001:db8:10:20::254
ping -6 -c 4 fe80::254%enp0s3   # une adresse de lien local exige l'interface</code></pre>
<p>Exemple représentatif sur SRV-LNX01, configuré avec une adresse statique dans le VLAN 10 :</p>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ ip -6 a
1: lo: &lt;LOOPBACK,UP,LOWER_UP&gt; mtu 65536 state UNKNOWN qlen 1000
    inet6 ::1/128 scope host noprefixroute
       valid_lft forever preferred_lft forever
2: enp0s3: &lt;BROADCAST,MULTICAST,UP,LOWER_UP&gt; mtu 1500 state UP qlen 1000
    inet6 2001:db8:10:10::30/64 scope global
       valid_lft forever preferred_lft forever
    inet6 fe80::a00:27ff:fe5d:1c3a/64 scope link
       valid_lft forever preferred_lft forever
adm.dupont@SRV-LNX01:~$ ip -6 r
2001:db8:10:10::/64 dev enp0s3 proto kernel metric 256 pref medium
fe80::/64 dev enp0s3 proto kernel metric 256 pref medium
default via fe80::254 dev enp0s3 proto ra metric 1024 expires 1789sec hoplimit 64 pref medium</pre>
<p>On y lit le mot-clé <code>scope</code> : <code>global</code> pour l'adresse statique <code>2001:db8:10:10::30</code>, <code>link</code> pour l'adresse de lien local, construite ici en EUI-64 (motif <code>ff:fe</code>, identique au calcul de la section 5). La route par défaut pointe vers l'adresse de lien local du routeur, apprise par une annonce (<code>proto ra</code>).</p>
<h3>Sous Windows</h3>
<pre><code class="lang-cmd">ipconfig
ping -6 2001:db8:10:10::30
ping fe80::254%12</code></pre>
<p>Extrait représentatif sur le poste PC-SIE-012, dans le VLAN 20 :</p>
<pre class="terminal">Carte Ethernet Ethernet :

   Suffixe DNS propre à la connexion. . . : ad.durand-transports.example
   Adresse IPv6. . . . . . . . . . . . . .: 2001:db8:10:20:5c1a:9e3f:72b4:d108
   Adresse IPv6 temporaire . . . . . . . .: 2001:db8:10:20:a4c7:13e2:8f51:6b9d
   Adresse IPv6 de liaison locale. . . . .: fe80::5d1c:8a3e:19b2:7c41%12
   Adresse IPv4. . . . . . . . . . . . . .: 10.10.20.123
   Masque de sous-réseau. . . . . . . . . : 255.255.255.0
   Passerelle par défaut. . . . . . . . . : fe80::254%12
                                       10.10.20.254</pre>
<p>Le poste est en double pile : deux adresses IPv6 globales (l'une stable, l'autre temporaire, toutes deux à identifiant aléatoire, sans motif <code>ff:fe</code>), une adresse de lien local avec son identifiant de zone <code>%12</code>, et deux passerelles, une par protocole. Le test de connectivité :</p>
<pre class="terminal">Envoi d'une requête 'Ping'  2001:db8:10:10::30 avec 32 octets de données :
Réponse de 2001:db8:10:10::30 : temps=1 ms
Réponse de 2001:db8:10:10::30 : temps&lt;1ms
Réponse de 2001:db8:10:10::30 : temps&lt;1ms
Réponse de 2001:db8:10:10::30 : temps&lt;1ms</pre>
<p>Notez l'absence de valeur TTL dans les réponses IPv6 : le champ équivalent de l'en-tête s'appelle <em>Hop Limit</em>, et la commande ne l'affiche pas. En PowerShell, <code>Get-NetIPAddress -AddressFamily IPv6</code> liste les adresses avec leur origine : la colonne <code>PrefixOrigin</code> vaut <code>RouterAdvertisement</code> pour une adresse obtenue par SLAAC, et <code>SuffixOrigin</code> vaut <code>Random</code> pour un identifiant aléatoire ou <code>Link</code> pour une adresse de lien local. <code>Get-NetNeighbor -AddressFamily IPv6</code> affiche le cache des voisins.</p>

<h2>8. Un plan IPv6 pour Transports Durand</h2>
<p>Transports Durand n'a pas encore déployé IPv6. Préparons le plan, en supposant que l'opérateur attribue un /48 à chaque site (préfixes de documentation pour l'exemple) :</p>
<pre class="schema">
 2001:db8:10::/48          Siège de Lyon
   2001:db8:10:10::/64     VLAN 10 SERVEURS       (SRV-LNX01 : 2001:db8:10:10::30)
   2001:db8:10:20::/64     VLAN 20 UTILISATEURS
   2001:db8:10:30::/64     VLAN 30 VOIP
   2001:db8:10:40::/64     VLAN 40 WIFI-INVITES
   2001:db8:10:99::/64     VLAN 99 ADMIN
   2001:db8:10:ff00::/64   Liaisons d'infrastructure

 2001:db8:20::/48          Agence de Grenoble
   2001:db8:20:20::/64     VLAN 20 utilisateurs

 Routeur de chaque VLAN : ::254 (global) et fe80::254 (lien local)
</pre>
<p>Les choix reprennent les conventions du plan IPv4 (voir m06-c04) :</p>
<ul>
  <li><strong>Un /48 par site</strong>, comme un /16 par site en IPv4 : une seule route pour joindre chaque site.</li>
  <li><strong>Identifiant de sous-réseau = numéro de VLAN</strong>. Les 16 bits de l'identifiant de sous-réseau s'écrivent en hexadécimal ; écrire les chiffres du numéro de VLAN (<code>10</code>, <code>20</code>, <code>99</code>) est permis, puisque ce sont des chiffres hexadécimaux valides, même si <code>:10:</code> vaut en réalité 16 en décimal. Ce qui compte est la lisibilité : <code>2001:db8:10:30::</code> se lit « siège, VLAN 30 ».</li>
  <li><strong>Des adresses statiques lisibles pour les serveurs</strong>, qui reprennent le dernier octet IPv4 : SRV-LNX01, <code>10.10.10.30</code>, devient <code>2001:db8:10:10::30</code>.</li>
  <li><strong>Une passerelle reconnaissable</strong> : <code>::254</code> en adresse globale et <code>fe80::254</code>, configurée manuellement, en adresse de lien local. C'est cette dernière que les postes verront comme passerelle.</li>
  <li><strong>SLAAC</strong> pour les postes et le Wi-Fi invités, avec les serveurs DNS annoncés dans les RA (et en DHCPv6 sans état pour les systèmes qui le préfèrent) ; adresses statiques pour les serveurs et les équipements.</li>
  <li><strong>Pas de NAT</strong> : les postes ont des adresses globales, et c'est le pare-feu FW-SIE-01 qui interdit toute connexion entrante non autorisée, comme le montre le second cas réel ci-dessus.</li>
</ul>
<p>Avec 65 536 sous-réseaux /64 par site, la croissance ne posera jamais de problème d'adresses : la discipline porte uniquement sur la documentation et le filtrage.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Pour vérifier une abréviation ou un préfixe, <code>sipcalc</code> (voir m06-c03) traite aussi IPv6 : <code>sipcalc 2001:db8:10:20::254/64</code> affiche la forme développée, la forme compressée et la plage du réseau. Comme pour IPv4, calculez d'abord à la main, puis contrôlez.</p></div>

<h2>Conclusion</h2>
<p>Une adresse IPv6 compte 128 bits écrits en huit groupes hexadécimaux, abrégés en supprimant les zéros de tête et en remplaçant une seule suite de groupes nuls par <code>::</code>. Un réseau local est un /64 ; une entreprise reçoit un /48 ou un /56 qu'elle découpe en /64. On reconnaît le type d'une adresse à son début : <code>2</code> ou <code>3</code> pour une globale, <code>fe80</code> pour le lien local, <code>fd</code> pour une ULA, <code>ff</code> pour la multidiffusion, <code>::1</code> pour le bouclage. La diffusion disparaît au profit de la multidiffusion, ARP au profit de NDP, qui s'appuie sur ICMPv6. Les postes se configurent par SLAAC, éventuellement complété par DHCPv6, avec des identifiants d'interface aléatoires plutôt qu'EUI-64. La double pile est la règle, et le filtrage doit couvrir les deux protocoles. Ce chapitre clôt le module m06 ; le module m07 descend d'une couche pour étudier la commutation et les VLAN qui portent tous ces sous-réseaux.</p>
`,
  resume: [
    "Une adresse IPv6 compte 128 bits, écrits en 8 groupes de 4 chiffres hexadécimaux séparés par deux-points.",
    "Abréviation : supprimer les zéros de tête de chaque groupe et remplacer une seule fois la plus longue suite de groupes nuls par :: (jamais un groupe nul isolé).",
    "Un réseau local IPv6 est un /64 ; une entreprise reçoit en général un /48 (65 536 réseaux /64) ou un /56 (256 réseaux).",
    "Types : globale 2000::/3, lien local fe80::/10, ULA fc00::/7 (fd en pratique), multidiffusion ff00::/8, bouclage ::1, documentation 2001:db8::/32.",
    "Toute interface IPv6 porte une adresse de lien local ; elle s'utilise avec un identifiant de zone (%12 sous Windows, %enp0s3 sous Linux).",
    "IPv6 n'a pas de diffusion : NDP (ICMPv6 133 à 137) remplace ARP en utilisant la multidiffusion de nœud sollicité ff02::1:ffXX:XXXX.",
    "SLAAC : le routeur annonce le préfixe et se désigne comme passerelle (adresse de lien local) ; l'hôte construit son identifiant d'interface.",
    "Les indicateurs M et O des annonces de routeur choisissent entre SLAAC seul, DHCPv6 sans état et DHCPv6 avec état ; DHCPv6 ne fournit jamais la passerelle.",
    "EUI-64 dérive l'identifiant de l'adresse MAC (ff:fe inséré, 7e bit inversé) ; les systèmes actuels préfèrent des identifiants opaques ou temporaires.",
    "La double pile fait cohabiter IPv4 et IPv6 ; les systèmes préfèrent IPv6, et le pare-feu doit filtrer les deux protocoles.",
    "Commandes : ip -6 a, ip -6 r, ip -6 neigh, ipconfig, ping -6, Get-NetIPAddress -AddressFamily IPv6."
  ],
  glossaire: [
    { terme: "IPv6", definition: "Version 6 du protocole IP (RFC 8200), avec des adresses de 128 bits." },
    { terme: "Identifiant d'interface", definition: "Les 64 derniers bits d'une adresse IPv6, qui désignent l'interface dans son réseau /64." },
    { terme: "Adresse globale", definition: "Adresse IPv6 publique, routée sur Internet, dans le bloc 2000::/3." },
    { terme: "Adresse de lien local", definition: "Adresse IPv6 en fe80::/10, présente sur toute interface et valable uniquement sur le lien local." },
    { terme: "ULA", definition: "Unique Local Address : adresse IPv6 privée en fd00::/8, avec un identifiant global de 40 bits tiré au hasard." },
    { terme: "Identifiant de zone", definition: "Suffixe %n ou %interface qui précise l'interface à utiliser avec une adresse de lien local." },
    { terme: "NDP", definition: "Neighbor Discovery Protocol : protocole IPv6 de découverte des voisins et des routeurs, fondé sur ICMPv6 ; il remplace ARP." },
    { terme: "Nœud sollicité", definition: "Adresse de multidiffusion ff02::1:ff suivie des 24 derniers bits d'une adresse, utilisée par NDP pour joindre une seule machine." },
    { terme: "Annonce de routeur", definition: "Router Advertisement (RA) : message ICMPv6 par lequel un routeur annonce le préfixe, sa présence comme passerelle et le mode de configuration." },
    { terme: "SLAAC", definition: "Stateless Address Autoconfiguration : configuration automatique d'une adresse IPv6 à partir du préfixe annoncé par le routeur." },
    { terme: "DHCPv6", definition: "Version IPv6 de DHCP, avec ou sans état ; elle ne fournit pas la passerelle par défaut." },
    { terme: "EUI-64", definition: "Méthode qui construit un identifiant d'interface à partir de l'adresse MAC, en insérant ff:fe et en inversant le 7e bit." },
    { terme: "Adresse temporaire", definition: "Adresse IPv6 à identifiant aléatoire renouvelée régulièrement pour protéger la vie privée (RFC 8981)." },
    { terme: "DAD", definition: "Duplicate Address Detection : vérification, par NDP, qu'une adresse n'est pas déjà utilisée sur le lien." },
    { terme: "Double pile", definition: "Dual stack : fonctionnement simultané d'IPv4 et d'IPv6 sur une même interface." },
    { terme: "RA Guard", definition: "Fonction des commutateurs qui bloque les annonces de routeur reçues sur les ports où aucun routeur légitime n'est raccordé." }
  ],
  videos: [
    { type: "recherche", titre: "IPv6 les bases notation abréviation", detail: "Écriture et abréviation des adresses, types d'adresses." },
    { type: "recherche", titre: "SLAAC DHCPv6 NDP explication", detail: "Fonctionnement des annonces de routeur, des indicateurs M et O et de l'autoconfiguration." },
    { type: "chaine", titre: "Formip", detail: "Rechercher ses vidéos sur IPv6 dans le cadre du CCNA." },
    { type: "chaine", titre: "IT-Connect", detail: "Articles et vidéos sur IPv6 sous Windows et Linux." },
    { type: "recherche", titre: "EUI-64 calcul identifiant d'interface", detail: "Démonstration pas à pas du calcul EUI-64 et de l'inversion du bit U/L." }
  ]
});

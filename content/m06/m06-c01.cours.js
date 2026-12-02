COURSE.registerChapter({
  id: "m06-c01",
  objectifs: [
    "Convertir un octet du décimal vers le binaire et du binaire vers le décimal sans calculatrice",
    "Décrire la structure d'une adresse IPv4 en distinguant la partie réseau et la partie hôte",
    "Expliquer l'ancien système des classes A à E et la raison de son abandon au profit de CIDR",
    "Reconnaître les plages privées RFC 1918 et les adresses spéciales (bouclage, APIPA, CGNAT, documentation, diffusion)",
    "Distinguer les communications unicast, diffusion et multidiffusion",
    "Relever la configuration IP complète d'un poste sous Windows et sous Linux et repérer une anomalie"
  ],
  prerequis: [
    "Chapitre m05-c03 : le modèle TCP/IP et l'encapsulation",
    "Chapitre m05-c04 : Ethernet, adresses MAC et ARP",
    "Savoir ouvrir une invite de commandes ou PowerShell sous Windows et un terminal sous Linux"
  ],
  cours: `
<h2>Introduction : l'adresse IP, premier réflexe du technicien</h2>
<p>« Je n'ai plus Internet. » C'est sans doute la phrase la plus entendue par un technicien de support. Avant de redémarrer quoi que ce soit, le professionnel tape <code>ipconfig</code> ou <code>ip a</code> et lit la configuration IP du poste. En quelques secondes, il sait si la machine a obtenu une adresse valide, si elle se trouve dans le bon réseau, si elle connaît sa passerelle et ses serveurs DNS. Encore faut-il savoir lire ces nombres : reconnaître une adresse privée, une adresse attribuée automatiquement faute de serveur DHCP, ou une adresse qui n'a rien à faire sur ce réseau.</p>
<p>Ce chapitre ouvre le module m06, consacré à l'adressage. Il pose les bases indispensables : le binaire, la structure d'une adresse IPv4, les plages privées et publiques, les adresses spéciales et la lecture de la configuration d'un poste. Le masque de sous-réseau n'est ici qu'introduit : il est étudié en détail au chapitre m06-c02, le découpage en sous-réseaux au chapitre m06-c03, le plan d'adressage d'entreprise au chapitre m06-c04, la traduction d'adresses (NAT) au chapitre m06-c05 et IPv6 au chapitre m06-c06. Le rôle d'ARP, qui associe une adresse IP à une adresse MAC, a été présenté au chapitre m05-c04.</p>
<p>Les exemples s'appuient sur l'entreprise fil rouge Transports Durand : son siège de Lyon utilise le réseau <code>10.10.0.0/16</code>, son agence de Grenoble le réseau <code>10.20.0.0/16</code>, et le siège sort sur Internet avec l'adresse publique <code>203.0.113.10</code>.</p>

<h2>1. Le binaire : la langue des adresses IP</h2>
<h3>Pourquoi le binaire ?</h3>
<p>Un ordinateur ne manipule que des bits, c'est-à-dire des 0 et des 1. Une adresse IPv4 est un nombre de <strong>32 bits</strong>. Pour la rendre lisible par un humain, on la découpe en quatre <strong>octets</strong> (groupes de 8 bits) que l'on écrit en décimal, séparés par des points : c'est la <strong>notation décimale pointée</strong> (<em>dotted decimal</em>). L'adresse <code>10.10.20.123</code> n'est qu'une façon commode d'écrire une suite de 32 bits. Tant que l'on se contente de lire des adresses, le décimal suffit ; dès que l'on calcule un réseau, un masque ou un découpage, il faut revenir au binaire. C'est pourquoi la conversion doit devenir un automatisme.</p>

<h3>La table des puissances de 2</h3>
<p>Dans un octet, chaque bit a un poids, qui est une puissance de 2. Le bit le plus à gauche (bit de poids fort) vaut 128, le plus à droite (bit de poids faible) vaut 1. Apprenez cette ligne par cœur, vous l'écrirez en haut de chaque brouillon :</p>
<pre class="schema">
 Position du bit   7     6     5     4     3     2     1     0
 Puissance        2^7   2^6   2^5   2^4   2^3   2^2   2^1   2^0
 Poids            128    64    32    16     8     4     2     1
</pre>
<p>Un octet vaut la somme des poids des bits positionnés à 1. La plus petite valeur est <code>00000000</code> = 0, la plus grande <code>11111111</code> = 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = 255. Un octet peut donc prendre 256 valeurs, de 0 à 255 : c'est pourquoi une adresse comme <code>192.168.1.300</code> est invalide.</p>

<h3>Du binaire vers le décimal</h3>
<p>On place l'octet sous la table des poids et l'on additionne les poids des bits à 1. Exemple avec <code>10101100</code> :</p>
<pre class="schema">
 Poids     128   64   32   16    8    4    2    1
 Bits        1    0    1    0    1    1    0    0
 Retenu    128    .   32    .    8    4    .    .

 128 + 32 + 8 + 4 = 172
</pre>
<p>Deuxième exemple : <code>11001000</code> = 128 + 64 + 8 = 200. Troisième : <code>01111111</code> = 64 + 32 + 16 + 8 + 4 + 2 + 1 = 127 (ou, plus vite, 128 − 1).</p>

<h3>Du décimal vers le binaire : la méthode des soustractions</h3>
<p>On parcourt les poids de gauche à droite. Pour chaque poids, on se demande : « le reste est-il supérieur ou égal à ce poids ? » Si oui, on écrit 1 et on soustrait le poids ; sinon, on écrit 0 et on passe au suivant. Exemple avec 203 :</p>
<pre class="schema">
 Poids   Reste   Reste &gt;= poids ?   Bit   Nouveau reste
  128     203         oui            1    203 - 128 = 75
   64      75         oui            1     75 - 64  = 11
   32      11         non            0     11
   16      11         non            0     11
    8      11         oui            1     11 - 8   = 3
    4       3         non            0      3
    2       3         oui            1      3 - 2   = 1
    1       1         oui            1      1 - 1   = 0

 203 = 11001011
</pre>
<p>Vérifiez toujours le résultat en refaisant la conversion inverse : 128 + 64 + 8 + 2 + 1 = 203. Ce contrôle prend cinq secondes et évite la plupart des erreurs de calcul.</p>

<h3>Une autre méthode : les divisions successives par 2</h3>
<p>On divise le nombre par 2 et l'on note le reste, jusqu'à obtenir un quotient nul ; on lit ensuite les restes <strong>de bas en haut</strong>. Exemple avec 172 :</p>
<pre class="schema">
 172 / 2 = 86   reste 0   ^
  86 / 2 = 43   reste 0   |
  43 / 2 = 21   reste 1   |
  21 / 2 = 10   reste 1   |   lecture de bas en haut
  10 / 2 =  5   reste 0   |
   5 / 2 =  2   reste 1   |
   2 / 2 =  1   reste 0   |
   1 / 2 =  0   reste 1   |

 172 = 10101100   (on complète à gauche par des 0 pour obtenir 8 bits si besoin)
</pre>
<p>Cette méthode fonctionne pour n'importe quel nombre, mais en réseau la méthode des soustractions est plus rapide, car on travaille toujours sur des octets et l'on connaît déjà la table des poids.</p>

<h3>Les valeurs à reconnaître d'un coup d'œil</h3>
<p>Certaines valeurs reviennent sans cesse dans les masques de sous-réseau. Elles correspondent à des bits à 1 « remplis par la gauche » :</p>
<table>
  <thead><tr><th>Binaire</th><th>Décimal</th><th>Binaire</th><th>Décimal</th></tr></thead>
  <tbody>
    <tr><td><code>10000000</code></td><td>128</td><td><code>11111000</code></td><td>248</td></tr>
    <tr><td><code>11000000</code></td><td>192</td><td><code>11111100</code></td><td>252</td></tr>
    <tr><td><code>11100000</code></td><td>224</td><td><code>11111110</code></td><td>254</td></tr>
    <tr><td><code>11110000</code></td><td>240</td><td><code>11111111</code></td><td>255</td></tr>
  </tbody>
</table>
<p>Une adresse complète se convertit octet par octet. Pour un poste du VLAN utilisateurs de Transports Durand :</p>
<pre class="schema">
 Décimal   10        . 10        . 20        . 123
 Binaire   00001010  . 00001010  . 00010100  . 01111011
</pre>
<div class="callout tip"><strong>Astuce de pro</strong><p>La calculatrice de Windows, en mode « Programmeur », convertit instantanément entre décimal, binaire et hexadécimal. Utilisez-la pour vérifier vos exercices, jamais pour les faire à votre place : en entretien d'embauche, en certification ou devant un routeur en panne, vous n'aurez que votre tête et une feuille de papier.</p></div>

<h2>2. La structure d'une adresse IPv4</h2>
<h3>Partie réseau et partie hôte</h3>
<p>Une adresse IPv4 identifie une interface (une carte réseau, pas une machine : un routeur à trois interfaces possède trois adresses). Elle se compose de deux parties :</p>
<ul>
  <li><strong>la partie réseau</strong> (les bits de gauche) : elle est commune à toutes les machines du même réseau et sert aux routeurs pour acheminer les paquets ;</li>
  <li><strong>la partie hôte</strong> (les bits de droite) : elle distingue les machines à l'intérieur de ce réseau.</li>
</ul>
<p>C'est l'analogie de l'adresse postale : le nom de la rue (partie réseau) permet au facteur d'aller dans la bonne rue, le numéro (partie hôte) lui permet de trouver la bonne boîte aux lettres. Deux machines dont la partie réseau est identique sont dans le même réseau et communiquent directement ; sinon, elles doivent passer par un routeur.</p>
<figure class="schema">
  <svg viewBox="0 0 640 230" role="img" aria-label="Adresse 10.10.20.123 avec un préfixe /24 : 24 bits de partie réseau et 8 bits de partie hôte">
    <text class="s-title" x="320" y="26" text-anchor="middle">10.10.20.123/24</text>
    <rect class="s-accent" x="30" y="45" width="135" height="50" rx="6"/>
    <rect class="s-accent" x="170" y="45" width="135" height="50" rx="6"/>
    <rect class="s-accent" x="310" y="45" width="135" height="50" rx="6"/>
    <rect class="s-ok" x="450" y="45" width="160" height="50" rx="6"/>
    <text class="s-text" x="97" y="68" text-anchor="middle">10</text>
    <text class="s-small" x="97" y="86" text-anchor="middle">00001010</text>
    <text class="s-text" x="237" y="68" text-anchor="middle">10</text>
    <text class="s-small" x="237" y="86" text-anchor="middle">00001010</text>
    <text class="s-text" x="377" y="68" text-anchor="middle">20</text>
    <text class="s-small" x="377" y="86" text-anchor="middle">00010100</text>
    <text class="s-text" x="530" y="68" text-anchor="middle">123</text>
    <text class="s-small" x="530" y="86" text-anchor="middle">01111011</text>
    <path class="s-line-accent" d="M30 112 H445 M30 106 V118 M445 106 V118"/>
    <text class="s-text" x="237" y="138" text-anchor="middle">Partie réseau : 24 bits (identique pour tout le VLAN 20)</text>
    <path class="s-line" d="M450 112 H610 M450 106 V118 M610 106 V118"/>
    <text class="s-text" x="530" y="138" text-anchor="middle">Partie hôte : 8 bits</text>
    <rect class="s-box" x="30" y="160" width="580" height="54" rx="8"/>
    <text class="s-text" x="320" y="184" text-anchor="middle">Réseau 10.10.20.0 : 2^8 = 256 combinaisons d'hôte,</text>
    <text class="s-text" x="320" y="203" text-anchor="middle">dont 254 utilisables (.1 à .254) ; passerelle du VLAN en .254</text>
  </svg>
  <figcaption>La partie réseau et la partie hôte d'une adresse du VLAN utilisateurs de Transports Durand. La frontière entre les deux est fixée par le masque (ici /24).</figcaption>
</figure>

<h3>Le masque fixe la frontière</h3>
<p>Rien, dans l'adresse elle-même, n'indique où s'arrête la partie réseau. C'est le rôle du <strong>masque de sous-réseau</strong> (<em>subnet mask</em>), qui accompagne toujours une adresse : <code>255.255.255.0</code>, que l'on écrit aussi <code>/24</code> (notation CIDR), signifie que les 24 premiers bits sont la partie réseau. Une adresse sans masque est une information incomplète : <code>10.10.20.123</code> seule ne dit pas avec quelles machines ce poste peut dialoguer directement. Le calcul du masque est l'objet du chapitre m06-c02.</p>
<p>Dans chaque réseau, deux valeurs de la partie hôte sont réservées :</p>
<ul>
  <li><strong>tous les bits d'hôte à 0</strong> : c'est l'<strong>adresse du réseau</strong> lui-même (<code>10.10.20.0</code>), qui désigne le réseau dans les tables de routage et ne s'attribue pas à une machine ;</li>
  <li><strong>tous les bits d'hôte à 1</strong> : c'est l'<strong>adresse de diffusion</strong> (<em>broadcast</em>) du réseau (<code>10.10.20.255</code>), qui désigne toutes les machines du réseau à la fois.</li>
</ul>
<p>Un réseau /24 compte donc 256 adresses, dont 254 attribuables. Chez Transports Durand, la convention veut que la passerelle de chaque VLAN soit la dernière adresse utilisable, en <code>.254</code>.</p>

<h2>3. Les classes d'adresses : un héritage à connaître</h2>
<h3>Le système historique</h3>
<p>Lorsque IPv4 a été normalisé en 1981, la frontière entre réseau et hôte était déduite des premiers bits de l'adresse : c'est l'adressage par classes (<em>classful</em>). Les routeurs n'avaient pas besoin de masque, la classe suffisait.</p>
<table>
  <thead><tr><th>Classe</th><th>Premiers bits</th><th>Premier octet</th><th>Masque implicite</th><th>Nombre de réseaux</th><th>Hôtes par réseau</th></tr></thead>
  <tbody>
    <tr><td>A</td><td><code>0</code></td><td>0 à 127</td><td>/8 (255.0.0.0)</td><td>128 (126 utilisables)</td><td>16 777 214</td></tr>
    <tr><td>B</td><td><code>10</code></td><td>128 à 191</td><td>/16 (255.255.0.0)</td><td>16 384</td><td>65 534</td></tr>
    <tr><td>C</td><td><code>110</code></td><td>192 à 223</td><td>/24 (255.255.255.0)</td><td>2 097 152</td><td>254</td></tr>
    <tr><td>D</td><td><code>1110</code></td><td>224 à 239</td><td>sans objet</td><td colspan="2">multidiffusion (<em>multicast</em>)</td></tr>
    <tr><td>E</td><td><code>1111</code></td><td>240 à 255</td><td>sans objet</td><td colspan="2">réservée (expérimentale), jamais déployée</td></tr>
  </tbody>
</table>
<p>Les bornes se retrouvent par le binaire : une adresse de classe B commence par <code>10</code>, donc son premier octet va de <code>10000000</code> (128) à <code>10111111</code> (191). Les réseaux de classe A <code>0.0.0.0/8</code> et <code>127.0.0.0/8</code> étant réservés, il restait 126 réseaux de classe A utilisables.</p>

<h3>Pourquoi on n'en parle plus (ou presque)</h3>
<p>Ce système gaspillait énormément d'adresses. Une entreprise de 300 machines ne pouvait pas se contenter d'une classe C (254 hôtes) : elle recevait une classe B de 65 534 adresses, dont plus de 99 % restaient inutilisées. Au début des années 1990, la croissance d'Internet menaçait à la fois le stock d'adresses et la taille des tables de routage. En 1993, l'adressage par classes a été remplacé par <strong>CIDR</strong> (<em>Classless Inter-Domain Routing</em>) : la frontière réseau/hôte est désormais donnée explicitement par un préfixe de longueur quelconque (/20, /22, /27). Les routeurs actuels ignorent la notion de classe.</p>
<p>Vous rencontrerez cependant encore le vocabulaire des classes : dans des documentations anciennes, dans certains outils qui proposent par défaut le masque « de classe » quand on saisit une adresse (l'interface graphique de Windows propose 255.0.0.0 si vous tapez une adresse commençant par 10), ou dans des expressions comme « une classe C » pour désigner un /24. Comprenez-les, mais raisonnez toujours en préfixes.</p>
<div class="callout warn"><strong>Piège fréquent</strong><p>Quand vous saisissez une adresse en <code>10.x.x.x</code> dans la configuration IP de Windows, le champ du masque se remplit automatiquement avec <code>255.0.0.0</code>, le masque de la classe A. Sur le réseau de Transports Durand, qui utilise des /24, le poste se croirait dans un réseau géant : il tenterait de joindre directement (par ARP) des machines situées derrière le routeur, sans passer par la passerelle. Vérifiez toujours le masque proposé par défaut.</p></div>

<h2>4. Adresses publiques et adresses privées</h2>
<h3>Les adresses publiques</h3>
<p>Une adresse <strong>publique</strong> est unique sur tout Internet. Elle est attribuée selon une hiérarchie : l'IANA (<em>Internet Assigned Numbers Authority</em>) délègue des blocs aux cinq registres régionaux (RIR) — le RIPE NCC pour l'Europe, le Moyen-Orient et l'Asie centrale, l'ARIN pour l'Amérique du Nord, l'APNIC pour l'Asie-Pacifique, le LACNIC pour l'Amérique latine et l'AFRINIC pour l'Afrique —, qui les attribuent aux opérateurs et aux grandes organisations, qui les fournissent à leurs clients. L'adresse <code>203.0.113.10</code> du siège de Transports Durand joue ce rôle dans nos exemples (en réalité, elle appartient à une plage réservée à la documentation, voir plus bas).</p>

<h3>Les plages privées de la RFC 1918</h3>
<p>Pour économiser les adresses publiques, la RFC 1918 (1996) réserve trois plages à l'usage <strong>privé</strong>. Chacun peut les utiliser librement à l'intérieur de son réseau, sans rien demander à personne. En contrepartie, elles ne sont <strong>jamais routées sur Internet</strong> : les routeurs des opérateurs rejettent les paquets qui les portent. Pour sortir sur Internet, une machine en adresse privée passe par une traduction d'adresses (NAT, voir m06-c05).</p>
<table>
  <thead><tr><th>Plage</th><th>Préfixe</th><th>De</th><th>À</th><th>Nombre d'adresses</th><th>Usage courant</th></tr></thead>
  <tbody>
    <tr><td>10/8</td><td><code>10.0.0.0/8</code></td><td>10.0.0.0</td><td>10.255.255.255</td><td>16 777 216</td><td>Entreprises, opérateurs, cloud</td></tr>
    <tr><td>172.16/12</td><td><code>172.16.0.0/12</code></td><td>172.16.0.0</td><td>172.31.255.255</td><td>1 048 576</td><td>Entreprises, réseaux Docker</td></tr>
    <tr><td>192.168/16</td><td><code>192.168.0.0/16</code></td><td>192.168.0.0</td><td>192.168.255.255</td><td>65 536</td><td>Box domestiques, petites structures</td></tr>
  </tbody>
</table>
<div class="callout warn"><strong>Piège fréquent</strong><p>La plage 172.16/12 s'arrête à <code>172.31.255.255</code>. Une adresse comme <code>172.32.10.5</code> ou <code>172.15.0.1</code> est <strong>publique</strong>. L'explication est binaire : le préfixe /12 fixe les 4 premiers bits du deuxième octet à <code>0001</code>, ce qui donne les valeurs de <code>00010000</code> (16) à <code>00011111</code> (31).</p></div>
<p>Transports Durand utilise la plage 10/8 : <code>10.10.0.0/16</code> au siège, <code>10.20.0.0/16</code> à l'agence. Ce choix laisse une marge immense et évite les plages 192.168.0.0/24 et 192.168.1.0/24, utilisées par la plupart des box domestiques : un télétravailleur dont la box utilise le même réseau que l'entreprise aurait des conflits de routage une fois connecté au VPN.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Une entreprise de négoce avait numéroté son réseau en <code>192.168.1.0/24</code> lors de sa création, avec le matériel d'une box. Avec la généralisation du télétravail, les connexions VPN se sont mises à échouer de façon aléatoire : chez les salariés dont la box utilisait elle aussi 192.168.1.0/24, le poste ne savait plus si 192.168.1.20 désignait le serveur de fichiers de l'entreprise ou l'imprimante de la maison. La seule solution durable a été une renumérotation complète vers une plage en 10.x.x.x, un chantier de plusieurs semaines (serveurs, imprimantes, règles de pare-feu, DHCP, DNS). Choisir une plage peu courante dès le départ ne coûte rien ; en changer coûte cher.</p></div>

<h2>5. Les adresses spéciales</h2>
<p>En plus des plages privées, plusieurs blocs ont un rôle particulier. Vous devez les reconnaître immédiatement, car beaucoup d'entre eux signalent un problème quand ils apparaissent dans un diagnostic.</p>
<table>
  <thead><tr><th>Bloc</th><th>Nom</th><th>Rôle et signification pour le technicien</th></tr></thead>
  <tbody>
    <tr><td><code>0.0.0.0/8</code></td><td>« Ce réseau »</td><td><code>0.0.0.0</code> sert d'adresse source à un client DHCP qui n'a pas encore d'adresse. Sur un serveur, un service « à l'écoute sur 0.0.0.0 » écoute sur toutes ses adresses. En routage, <code>0.0.0.0/0</code> désigne la route par défaut (voir m08-c01).</td></tr>
    <tr><td><code>127.0.0.0/8</code></td><td>Bouclage (<em>loopback</em>)</td><td>Adresses internes à la machine, en pratique <code>127.0.0.1</code> (nom <code>localhost</code>). Un <code>ping 127.0.0.1</code> qui répond prouve seulement que la pile TCP/IP fonctionne : aucun paquet ne sort sur le réseau.</td></tr>
    <tr><td><code>169.254.0.0/16</code></td><td>Lien local, APIPA</td><td>Adresse que le poste s'attribue tout seul quand il n'obtient pas de réponse d'un serveur DHCP (<em>Automatic Private IP Addressing</em> chez Microsoft). Elle permet seulement de dialoguer avec les voisins du même segment. Sur un poste en entreprise, c'est <strong>le symptôme d'un problème DHCP</strong> ou de câblage.</td></tr>
    <tr><td><code>255.255.255.255</code></td><td>Diffusion limitée</td><td>Destination « toutes les machines du segment local ». Utilisée par exemple par le client DHCP pour trouver un serveur (voir m09-c04). Jamais transmise par un routeur.</td></tr>
    <tr><td><code>100.64.0.0/10</code></td><td>Espace partagé CGNAT (RFC 6598)</td><td>Plage réservée aux opérateurs qui font du NAT à grande échelle (de <code>100.64.0.0</code> à <code>100.127.255.255</code>). Si la box d'un site reçoit une adresse « WAN » dans cette plage, le site n'a pas d'adresse publique à lui (voir m06-c05).</td></tr>
    <tr><td><code>192.0.2.0/24</code>, <code>198.51.100.0/24</code>, <code>203.0.113.0/24</code></td><td>Documentation (RFC 5737)</td><td>Plages réservées aux exemples dans les livres, les cours et les procédures. Elles ne sont jamais attribuées à une vraie machine, ce qui évite qu'un exemple copié-collé vise le serveur de quelqu'un. L'adresse publique de Transports Durand en fait partie.</td></tr>
    <tr><td><code>224.0.0.0/4</code></td><td>Multidiffusion (ancienne classe D)</td><td>Adresses de groupe, de 224.0.0.0 à 239.255.255.255 (voir section 6).</td></tr>
    <tr><td><code>240.0.0.0/4</code></td><td>Réservé (ancienne classe E)</td><td>Non utilisable en pratique : la plupart des systèmes et équipements refusent ces adresses.</td></tr>
  </tbody>
</table>
<div class="callout info"><strong>À savoir</strong><p>Toutes ces réservations sont tenues à jour par l'IANA dans un registre des adresses à usage spécial (<em>IANA IPv4 Special-Purpose Address Registry</em>). On y trouve aussi des blocs plus rares, comme <code>198.18.0.0/15</code>, réservé aux tests de performance des équipements réseau. Si vous rencontrez une adresse qui ne ressemble à rien de connu, c'est le document de référence à consulter.</p></div>

<h2>6. Unicast, diffusion et multidiffusion</h2>
<p>Une adresse de destination ne désigne pas toujours une seule machine. On distingue trois modes de communication en IPv4 :</p>
<ul>
  <li><strong>Unicast</strong> (« un vers un ») : la destination est une seule interface. C'est l'immense majorité du trafic : navigation web, partage de fichiers, messagerie.</li>
  <li><strong>Diffusion</strong> (<em>broadcast</em>, « un vers tous ») : la destination est toutes les machines du réseau local. On distingue la diffusion limitée (<code>255.255.255.255</code>) et la diffusion dirigée vers un réseau (<code>10.10.20.255</code> pour le VLAN 20). Les routeurs ne transmettent pas les diffusions : un réseau IP est donc aussi un <strong>domaine de diffusion</strong>. C'est une raison majeure de découper un grand réseau en plusieurs petits (voir m06-c03).</li>
  <li><strong>Multidiffusion</strong> (<em>multicast</em>, « un vers un groupe ») : la destination est un groupe de machines qui se sont abonnées. Exemples : <code>224.0.0.5</code> et <code>224.0.0.6</code> pour les routeurs OSPF (voir m08-c04), <code>224.0.0.251</code> pour la découverte de services mDNS, la diffusion d'un flux vidéo à plusieurs écrans. La plage <code>239.0.0.0/8</code> est réservée à un usage privé, au sein d'une organisation.</li>
</ul>
<figure class="schema">
  <svg viewBox="0 0 640 220" role="img" aria-label="Comparaison unicast, diffusion et multidiffusion : un émetteur et quatre récepteurs">
    <text class="s-title" x="105" y="22" text-anchor="middle">Unicast</text>
    <text class="s-title" x="320" y="22" text-anchor="middle">Diffusion</text>
    <text class="s-title" x="535" y="22" text-anchor="middle">Multidiffusion</text>
    <rect class="s-accent" x="75" y="38" width="60" height="30" rx="5"/>
    <text class="s-small" x="105" y="58" text-anchor="middle">Émetteur</text>
    <rect class="s-accent" x="290" y="38" width="60" height="30" rx="5"/>
    <text class="s-small" x="320" y="58" text-anchor="middle">Émetteur</text>
    <rect class="s-accent" x="505" y="38" width="60" height="30" rx="5"/>
    <text class="s-small" x="535" y="58" text-anchor="middle">Émetteur</text>
    <rect class="s-ok" x="20" y="140" width="34" height="26" rx="4"/>
    <rect class="s-box" x="62" y="140" width="34" height="26" rx="4"/>
    <rect class="s-box" x="114" y="140" width="34" height="26" rx="4"/>
    <rect class="s-box" x="156" y="140" width="34" height="26" rx="4"/>
    <path class="s-line-accent" d="M105 68 L37 140"/>
    <rect class="s-ok" x="235" y="140" width="34" height="26" rx="4"/>
    <rect class="s-ok" x="277" y="140" width="34" height="26" rx="4"/>
    <rect class="s-ok" x="329" y="140" width="34" height="26" rx="4"/>
    <rect class="s-ok" x="371" y="140" width="34" height="26" rx="4"/>
    <path class="s-line-accent" d="M320 68 L252 140 M320 68 L294 140 M320 68 L346 140 M320 68 L388 140"/>
    <rect class="s-ok" x="450" y="140" width="34" height="26" rx="4"/>
    <rect class="s-box" x="492" y="140" width="34" height="26" rx="4"/>
    <rect class="s-ok" x="544" y="140" width="34" height="26" rx="4"/>
    <rect class="s-box" x="586" y="140" width="34" height="26" rx="4"/>
    <path class="s-line-accent" d="M535 68 L467 140 M535 68 L561 140"/>
    <text class="s-small" x="105" y="192" text-anchor="middle">une seule interface</text>
    <text class="s-small" x="320" y="192" text-anchor="middle">tout le réseau local</text>
    <text class="s-small" x="535" y="192" text-anchor="middle">les membres du groupe</text>
    <text class="s-small" x="320" y="212" text-anchor="middle">(en vert : les machines qui traitent le paquet)</text>
  </svg>
  <figcaption>Les trois modes de communication IPv4. La diffusion sollicite toutes les machines du réseau, ce qui devient coûteux quand le réseau est grand.</figcaption>
</figure>
<p>Notez qu'IPv6 supprime totalement la diffusion et la remplace par des adresses de multidiffusion bien choisies (voir m06-c06).</p>

<h2>7. La configuration IP d'un poste</h2>
<h3>Les quatre paramètres indispensables</h3>
<p>Pour communiquer normalement, un poste a besoin de quatre informations :</p>
<ol>
  <li><strong>une adresse IP</strong>, unique dans le réseau (par exemple <code>10.10.20.123</code>) ;</li>
  <li><strong>un masque</strong>, qui indique quelles adresses sont dans le réseau local (<code>255.255.255.0</code>, soit /24) ;</li>
  <li><strong>une passerelle par défaut</strong> (<em>default gateway</em>), l'adresse du routeur auquel envoyer tout ce qui n'est pas local (<code>10.10.20.254</code>) ; elle doit obligatoirement appartenir au réseau du poste ;</li>
  <li><strong>un ou plusieurs serveurs DNS</strong>, qui traduisent les noms en adresses (<code>10.10.10.10</code> et <code>10.10.10.11</code>, les contrôleurs de domaine SRV-DC01 et SRV-DC02 ; voir m09-c01).</li>
</ol>
<p>Ces paramètres sont soit saisis à la main (configuration <strong>statique</strong>, réservée aux serveurs, imprimantes et équipements réseau), soit fournis automatiquement par un serveur DHCP (configuration <strong>dynamique</strong>, la règle pour les postes ; voir m09-c04). Chez Transports Durand, les postes du VLAN 20 reçoivent une adresse entre <code>10.10.20.100</code> et <code>10.10.20.200</code>, avec un bail de 8 jours.</p>
<p>Chaque paramètre a ses symptômes quand il est faux : une adresse en double provoque des coupures intermittentes ; un mauvais masque empêche de joindre une partie des machines ; une passerelle absente ou erronée laisse le réseau local fonctionner mais coupe tout le reste ; un DNS erroné donne l'impression que « rien ne marche » alors que <code>ping 10.10.10.10</code> répond parfaitement.</p>

<h3>Sous Windows : ipconfig</h3>
<p>La commande historique, disponible dans l'invite de commandes comme dans PowerShell, est <code>ipconfig</code>. Avec <code>/all</code>, elle affiche aussi l'adresse MAC, le serveur DHCP, les serveurs DNS et les dates du bail. Voici la sortie (abrégée) sur le poste PC-SIE-012 :</p>
<pre><code class="lang-cmd">ipconfig /all</code></pre>
<pre class="terminal">Carte Ethernet Ethernet :

   Suffixe DNS propre à la connexion. . . : ad.durand-transports.example
   Description. . . . . . . . . . . . . . : Intel(R) Ethernet Connection (17) I219-LM
   Adresse physique . . . . . . . . . . . : 3C-52-82-1A-7E-40
   DHCP activé. . . . . . . . . . . . . . : Oui
   Adresse IPv4. . . . . . . . . . . . . .: 10.10.20.123(préféré)
   Masque de sous-réseau. . . . . . . . . : 255.255.255.0
   Bail obtenu. . . . . . . . . . . . . . : lundi 9 novembre 2026 08:02:11
   Bail expirant. . . . . . . . . . . . . : mardi 17 novembre 2026 08:02:11
   Passerelle par défaut. . . . . . . . . : 10.10.20.254
   Serveur DHCP . . . . . . . . . . . . . : 10.10.10.10
   Serveurs DNS. . .  . . . . . . . . . . : 10.10.10.10
                                       10.10.10.11</pre>
<p>Tout est cohérent : l'adresse est dans la plage DHCP, le masque est un /24, la passerelle est en .254 dans le même réseau, le bail dure 8 jours et les DNS sont les deux contrôleurs de domaine. Le serveur DHCP indiqué ici est SRV-DC01, une hypothèse de l'exemple : la mise en place du service est traitée en m09-c05.</p>
<p>En PowerShell, la cmdlet <code>Get-NetIPConfiguration</code> présente la même information sous forme d'objet, exploitable dans un script (voir m04-c03) :</p>
<pre><code class="lang-powershell">Get-NetIPConfiguration -InterfaceAlias Ethernet</code></pre>
<pre class="terminal">InterfaceAlias       : Ethernet
InterfaceIndex       : 12
InterfaceDescription : Intel(R) Ethernet Connection (17) I219-LM
NetProfile.Name      : ad.durand-transports.example
IPv4Address          : 10.10.20.123
IPv4DefaultGateway   : 10.10.20.254
DNSServer            : 10.10.10.10
                       10.10.10.11</pre>
<p>Les commandes complémentaires les plus utiles en dépannage :</p>
<pre><code class="lang-powershell"># Adresses IPv4 de toutes les interfaces, avec la longueur du préfixe
Get-NetIPAddress -AddressFamily IPv4 | Select-Object InterfaceAlias, IPAddress, PrefixLength, PrefixOrigin

# Renouveler le bail DHCP (invite de commandes ou PowerShell)
ipconfig /release
ipconfig /renew</code></pre>
<p>La colonne <code>PrefixOrigin</code> vaut <code>Dhcp</code> pour une adresse reçue d'un serveur DHCP, <code>Manual</code> pour une adresse statique et <code>WellKnown</code> pour l'adresse de bouclage ; une adresse APIPA apparaît avec la valeur <code>WellKnown</code> elle aussi, ce qui est un indice supplémentaire.</p>

<h3>Sous Linux : ip a et ip r</h3>
<p>Sous Linux, la commande moderne est <code>ip</code> (paquet iproute2). L'ancienne commande <code>ifconfig</code> (paquet net-tools) est obsolète et n'est plus installée par défaut sur Debian ni sur Ubuntu Server. Sur le serveur SRV-LNX01 :</p>
<pre><code class="lang-bash">ip a          # forme courte de « ip address show »
ip r          # forme courte de « ip route show »</code></pre>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ ip a
1: lo: &lt;LOOPBACK,UP,LOWER_UP&gt; mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000
    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00
    inet 127.0.0.1/8 scope host lo
       valid_lft forever preferred_lft forever
2: enp0s3: &lt;BROADCAST,MULTICAST,UP,LOWER_UP&gt; mtu 1500 qdisc fq_codel state UP group default qlen 1000
    link/ether 08:00:27:5d:1c:3a brd ff:ff:ff:ff:ff:ff
    inet 10.10.10.30/24 brd 10.10.10.255 scope global enp0s3
       valid_lft forever preferred_lft forever
adm.dupont@SRV-LNX01:~$ ip r
default via 10.10.10.254 dev enp0s3 onlink
10.10.10.0/24 dev enp0s3 proto kernel scope link src 10.10.10.30</pre>
<p>Lisez cette sortie ligne à ligne : l'interface <code>lo</code> porte l'adresse de bouclage <code>127.0.0.1/8</code> ; l'interface <code>enp0s3</code> est active (<code>UP</code>), porte l'adresse <code>10.10.10.30</code> avec un préfixe /24 et l'adresse de diffusion <code>10.10.10.255</code> (mot-clé <code>brd</code>). La table de routage contient la route du réseau local, créée automatiquement par le noyau, et la route par défaut vers la passerelle <code>10.10.10.254</code>. Les serveurs DNS se consultent avec <code>resolvectl status</code> lorsque systemd-resolved est utilisé, ou dans le fichier <code>/etc/resolv.conf</code>. La configuration permanente d'une adresse statique sous Debian et Ubuntu est traitée avec les services réseau (voir m03-c04 pour systemd).</p>
<div class="callout info"><strong>À savoir</strong><p>Le nom <code>enp0s3</code> suit les « noms d'interface prévisibles » de systemd : il dépend de l'emplacement matériel de la carte (ici une carte virtuelle sous VirtualBox). Vous rencontrerez aussi <code>ens18</code> (Proxmox), <code>eno1</code> (carte intégrée d'un serveur) ou <code>eth0</code> (conteneurs et anciens systèmes).</p></div>

<h3>Repérer une configuration anormale</h3>
<table>
  <thead><tr><th>Ce que vous lisez</th><th>Interprétation</th><th>Première vérification</th></tr></thead>
  <tbody>
    <tr><td>Adresse <code>169.254.x.x</code></td><td>Aucun serveur DHCP n'a répondu</td><td>Câble, port du commutateur, VLAN du port, service DHCP</td></tr>
    <tr><td>Adresse en <code>192.168.x.x</code> sur un poste de l'entreprise</td><td>Un serveur DHCP non autorisé répond (box ou routeur branché par erreur)</td><td>Identifier la passerelle annoncée et l'appareil qui distribue ces adresses</td></tr>
    <tr><td>Passerelle vide</td><td>Le poste ne peut joindre que son réseau local</td><td>Configuration statique incomplète, options du serveur DHCP</td></tr>
    <tr><td>Passerelle hors du réseau du poste</td><td>Configuration incohérente, la passerelle est injoignable</td><td>Masque et adresse saisis à la main</td></tr>
    <tr><td>Masque 255.0.0.0 sur une adresse 10.x</td><td>Masque « de classe » laissé par défaut</td><td>Corriger en 255.255.255.0 selon le plan d'adressage</td></tr>
  </tbody>
</table>
<div class="callout cas"><strong>Cas réel</strong><p>Un lundi matin, une dizaine d'utilisateurs du siège de Transports Durand signalent « pas de réseau ». Le technicien lance <code>ipconfig</code> sur l'un des postes : adresse <code>192.168.1.37</code>, passerelle <code>192.168.1.1</code>. Ce n'est pas le plan d'adressage de l'entreprise. Un commercial a branché, pour une démonstration, un petit routeur Wi-Fi sur une prise murale du VLAN 20 : son serveur DHCP intégré répond plus vite que le serveur légitime et distribue ses propres adresses. Une fois l'appareil débranché et les baux renouvelés (<code>ipconfig /release</code> puis <code>/renew</code>), tout rentre dans l'ordre. La protection durable, le filtrage DHCP sur les commutateurs (<em>DHCP snooping</em>), est présentée au chapitre m07-c05.</p></div>

<h2>8. La pénurie d'adresses IPv4</h2>
<p>Avec 32 bits, IPv4 offre 2^32 = 4 294 967 296 adresses, soit un peu moins de 4,3 milliards. Une fois retirées les plages privées, multicast, réservées et spéciales, il en reste environ 3,7 milliards réellement utilisables sur Internet, pour une population mondiale de plus de 8 milliards d'habitants et des dizaines de milliards d'objets connectés.</p>
<p>Les étapes de l'épuisement :</p>
<ul>
  <li><strong>février 2011</strong> : l'IANA distribue aux registres régionaux ses derniers blocs /8 ;</li>
  <li>entre <strong>2011 et 2020</strong>, les registres régionaux épuisent l'un après l'autre leurs réserves ; le RIPE NCC, dont dépend la France, a attribué son dernier bloc ordinaire en <strong>novembre 2019</strong> et ne gère plus depuis qu'une liste d'attente pour de très petits blocs, à partir des adresses récupérées ;</li>
  <li>aujourd'hui, les adresses IPv4 s'achètent et se louent sur un marché secondaire, à un prix de plusieurs dizaines de dollars par adresse, et les fournisseurs de cloud facturent désormais les adresses IPv4 publiques qu'ils attribuent.</li>
</ul>
<p>Trois réponses ont permis à IPv4 de survivre :</p>
<ol>
  <li><strong>CIDR</strong> (section 3), qui a mis fin au gaspillage des classes ;</li>
  <li><strong>les adresses privées et le NAT</strong>, qui permettent à des centaines de machines de partager une seule adresse publique, comme les 50 salariés de Transports Durand derrière <code>203.0.113.10</code> (voir m06-c05) ;</li>
  <li><strong>IPv6</strong>, la vraie solution, avec ses adresses de 128 bits (voir m06-c06), dont l'adoption progresse : une part importante du trafic vers les grands services d'Internet transite déjà en IPv6, en particulier sur les réseaux mobiles et les accès fibre des grands opérateurs français.</li>
</ol>
<div class="callout cas"><strong>Cas réel</strong><p>Une entreprise de services souscrit un abonnement fibre « professionnel d'entrée de gamme » pour une nouvelle agence et prévoit d'y publier un serveur de vidéosurveillance. Impossible de l'atteindre depuis l'extérieur : la box affiche une adresse WAN en <code>100.72.x.x</code>. L'opérateur pratique le NAT à grande échelle (CGNAT) et l'adresse publique est partagée entre plusieurs clients ; aucune redirection de port n'est possible. La solution a été de souscrire l'option « adresse IPv4 fixe » de l'opérateur. Savoir reconnaître la plage <code>100.64.0.0/10</code> a permis de diagnostiquer le problème en une minute au lieu de plusieurs heures passées à vérifier la configuration de la box.</p></div>

<h2>Conclusion</h2>
<p>Une adresse IPv4 est un nombre de 32 bits, découpé en quatre octets pour la lisibilité, composé d'une partie réseau et d'une partie hôte dont la frontière est fixée par le masque. Les classes appartiennent à l'histoire, CIDR les a remplacées. Pour le technicien, trois réflexes découlent de ce chapitre : convertir un octet sans hésiter, reconnaître au premier regard une adresse privée, APIPA, de bouclage, CGNAT ou de documentation, et lire une configuration IP complète (adresse, masque, passerelle, DNS) sous Windows comme sous Linux. Le chapitre suivant (m06-c02) donne l'outil qui permet de tout calculer : le masque et l'opération ET logique.</p>
`,
  resume: [
    "Une adresse IPv4 est un nombre de 32 bits, écrit en quatre octets décimaux séparés par des points ; chaque octet vaut de 0 à 255.",
    "Poids des bits d'un octet : 128, 64, 32, 16, 8, 4, 2, 1 ; on convertit par soustractions successives et on vérifie par la conversion inverse.",
    "Une adresse comprend une partie réseau et une partie hôte ; c'est le masque (ou le préfixe /n) qui fixe la frontière.",
    "Dans chaque réseau, l'adresse dont les bits d'hôte sont tous à 0 désigne le réseau, celle dont ils sont tous à 1 est l'adresse de diffusion.",
    "Les classes A, B, C, D et E sont historiques : depuis 1993, CIDR fixe la frontière par un préfixe de longueur quelconque.",
    "Plages privées RFC 1918 : 10.0.0.0/8, 172.16.0.0/12 (jusqu'à 172.31.255.255) et 192.168.0.0/16 ; elles ne sont pas routées sur Internet.",
    "Adresses spéciales : 127.0.0.0/8 bouclage, 169.254.0.0/16 APIPA (échec DHCP), 100.64.0.0/10 CGNAT, 192.0.2.0/24, 198.51.100.0/24 et 203.0.113.0/24 documentation, 255.255.255.255 diffusion limitée.",
    "Unicast vise une interface, la diffusion tout le réseau local, la multidiffusion (224.0.0.0/4) un groupe abonné ; les routeurs ne transmettent pas les diffusions.",
    "Un poste a besoin d'une adresse, d'un masque, d'une passerelle dans son réseau et de serveurs DNS.",
    "Commandes : ipconfig /all et Get-NetIPConfiguration sous Windows, ip a et ip r sous Linux (ifconfig est obsolète).",
    "Le stock IPv4 public est épuisé depuis les années 2010 ; CIDR, le NAT et IPv6 sont les trois réponses."
  ],
  glossaire: [
    { terme: "Adresse IPv4", definition: "Identifiant de 32 bits d'une interface réseau, écrit en notation décimale pointée (par exemple 10.10.20.123)." },
    { terme: "Octet", definition: "Groupe de 8 bits ; une adresse IPv4 en compte quatre, chacun valant de 0 à 255." },
    { terme: "Notation décimale pointée", definition: "Écriture d'une adresse IPv4 sous la forme de quatre nombres décimaux séparés par des points." },
    { terme: "Partie réseau", definition: "Bits de gauche d'une adresse, communs à toutes les interfaces d'un même réseau." },
    { terme: "Partie hôte", definition: "Bits de droite d'une adresse, qui distinguent les interfaces à l'intérieur d'un réseau." },
    { terme: "Adressage par classes", definition: "Système historique (classes A à E) où la frontière réseau/hôte était déduite des premiers bits de l'adresse ; remplacé par CIDR en 1993." },
    { terme: "CIDR", definition: "Classless Inter-Domain Routing : adressage sans classe où la longueur de la partie réseau est indiquée par un préfixe (/24, /20)." },
    { terme: "RFC 1918", definition: "Norme qui réserve les plages privées 10.0.0.0/8, 172.16.0.0/12 et 192.168.0.0/16, non routées sur Internet." },
    { terme: "Adresse publique", definition: "Adresse unique sur Internet, attribuée par un registre régional et un opérateur." },
    { terme: "APIPA", definition: "Automatic Private IP Addressing : adresse en 169.254.0.0/16 qu'un poste s'attribue quand aucun serveur DHCP ne répond." },
    { terme: "Bouclage", definition: "Loopback : plage 127.0.0.0/8, interne à la machine ; 127.0.0.1 correspond au nom localhost." },
    { terme: "CGNAT", definition: "Carrier-Grade NAT : traduction d'adresses pratiquée par un opérateur, qui utilise la plage partagée 100.64.0.0/10." },
    { terme: "Diffusion", definition: "Broadcast : envoi à toutes les machines du réseau local, non transmis par les routeurs." },
    { terme: "Multidiffusion", definition: "Multicast : envoi à un groupe de machines abonnées, avec des adresses de 224.0.0.0 à 239.255.255.255." },
    { terme: "Passerelle par défaut", definition: "Adresse du routeur, située dans le réseau du poste, à qui le poste confie tout trafic destiné à un autre réseau." },
    { terme: "RIR", definition: "Registre Internet régional (RIPE NCC, ARIN, APNIC, LACNIC, AFRINIC) qui attribue les adresses publiques dans sa région." }
  ],
  videos: [
    { type: "recherche", titre: "conversion binaire décimal adresse IP méthode", detail: "Démonstrations de la conversion d'octets avec la table des puissances de 2." },
    { type: "chaine", titre: "Formip", detail: "Chaîne francophone de formation réseau : rechercher ses vidéos sur l'adressage IPv4 et les adresses privées." },
    { type: "recherche", titre: "adresses IP privées publiques RFC 1918 explication", detail: "Comprendre pourquoi les plages privées ne sont pas routées sur Internet." },
    { type: "recherche", titre: "classes d'adresses IP A B C CIDR histoire", detail: "Le passage de l'adressage par classes à CIDR." },
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels Windows et Linux en français, notamment sur ipconfig, Get-NetIPConfiguration et la commande ip." }
  ]
});

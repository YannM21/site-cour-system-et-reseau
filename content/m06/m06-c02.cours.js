COURSE.registerChapter({
  id: "m06-c02",
  objectifs: [
    "Expliquer le rôle du masque de sous-réseau et vérifier qu'un masque est valide",
    "Appliquer le ET logique pour calculer l'adresse réseau d'une adresse IPv4",
    "Passer de la notation décimale d'un masque à la notation CIDR et inversement, de /8 à /32",
    "Calculer l'adresse de diffusion, la plage d'hôtes et le nombre d'hôtes d'un réseau, y compris les cas /31 et /32",
    "Déterminer si deux hôtes appartiennent au même réseau et en déduire s'ils passent par la passerelle",
    "Calculer le masque générique (wildcard) correspondant à un masque"
  ],
  prerequis: [
    "Chapitre m06-c01 : conversion binaire et décimal, structure d'une adresse IPv4",
    "Connaître la table des poids d'un octet : 128, 64, 32, 16, 8, 4, 2, 1"
  ],
  cours: `
<h2>Introduction : le masque, la moitié oubliée de l'adresse</h2>
<p>Au chapitre m06-c01, vous avez vu qu'une adresse IPv4 se compose d'une partie réseau et d'une partie hôte, et que rien dans l'adresse ne dit où passe la frontière. C'est le masque qui la fixe. Sans lui, impossible de savoir si deux machines peuvent dialoguer directement, quelle est l'adresse du réseau à déclarer dans un routeur ou combien de postes un réseau peut accueillir.</p>
<p>Le masque est aussi l'une des premières causes de panne « mystérieuse » : un poste qui joint certains serveurs mais pas d'autres, une imprimante accessible depuis un étage et pas depuis l'autre. Dans presque tous ces cas, un masque mal saisi fait croire à une machine qu'une autre est locale alors qu'elle ne l'est pas, ou l'inverse. Ce chapitre vous apprend à calculer tout ce que l'on peut tirer d'une adresse et d'un masque. Le découpage d'un réseau en plusieurs sous-réseaux, qui s'appuie sur ces calculs, est l'objet du chapitre m06-c03.</p>

<h2>1. Le rôle du masque</h2>
<h3>Une suite de 1 puis de 0</h3>
<p>Le masque de sous-réseau (<em>subnet mask</em>) est, lui aussi, un nombre de 32 bits. Il est formé d'une suite de bits à 1, qui recouvrent la partie réseau de l'adresse, suivie d'une suite de bits à 0, qui recouvrent la partie hôte. Les 1 sont toujours <strong>contigus et à gauche</strong> : un masque ne peut pas « alterner ».</p>
<pre class="schema">
 Adresse   00001010.00001010.00010100.01111011    10.10.20.123
 Masque    11111111.11111111.11111111.00000000    255.255.255.0
           |&lt;-------- partie réseau ------&gt;|&lt;hôte&gt;|
</pre>
<p>Conséquence : un octet de masque ne peut prendre que neuf valeurs, celles que vous avez rencontrées au chapitre précédent : 0, 128, 192, 224, 240, 248, 252, 254 et 255. Un masque <code>255.255.253.0</code> est invalide, car 253 s'écrit <code>11111101</code> (un 0 au milieu des 1). De même, <code>255.255.0.255</code> est invalide : un octet à 255 ne peut pas suivre un octet à 0.</p>

<h3>La notation CIDR</h3>
<p>Puisqu'un masque n'est qu'une suite de 1 suivie de 0, il suffit d'indiquer le nombre de bits à 1. C'est la <strong>notation CIDR</strong> (ou longueur de préfixe) : <code>/24</code> signifie 24 bits à 1, soit <code>255.255.255.0</code>. On écrit l'adresse suivie du préfixe : <code>10.10.20.123/24</code>. Cette notation est plus compacte, ne laisse aucune place à un masque invalide et c'est celle qu'utilisent Linux (<code>ip a</code>), PowerShell (<code>PrefixLength</code>), les pare-feu et la documentation moderne. Cisco IOS demande encore le masque en décimal pour configurer une interface, mais affiche le préfixe dans la table de routage : il faut savoir passer de l'un à l'autre instantanément.</p>
<p>Pour convertir un préfixe en masque, on remplit les octets de gauche à droite : chaque tranche de 8 bits donne un octet à 255, le reste donne un octet partiel. Exemple pour /20 : 20 = 8 + 8 + 4, donc 255.255, puis un octet avec 4 bits à 1 (<code>11110000</code> = 240), puis 0 : <code>255.255.240.0</code>. Dans l'autre sens, pour <code>255.255.255.192</code> : 8 + 8 + 8 bits, plus 192 = <code>11000000</code> soit 2 bits, total /26.</p>

<h3>La table des masques de /8 à /32</h3>
<p>Cette table est l'outil de référence du chapitre et du module. Les colonnes « adresses » et « hôtes » sont expliquées en section 3 ; le masque générique en section 5.</p>
<table>
  <thead><tr><th>Préfixe</th><th>Masque décimal</th><th>Masque générique</th><th>Adresses</th><th>Hôtes utilisables</th></tr></thead>
  <tbody>
    <tr><td>/8</td><td>255.0.0.0</td><td>0.255.255.255</td><td>16 777 216</td><td>16 777 214</td></tr>
    <tr><td>/9</td><td>255.128.0.0</td><td>0.127.255.255</td><td>8 388 608</td><td>8 388 606</td></tr>
    <tr><td>/10</td><td>255.192.0.0</td><td>0.63.255.255</td><td>4 194 304</td><td>4 194 302</td></tr>
    <tr><td>/11</td><td>255.224.0.0</td><td>0.31.255.255</td><td>2 097 152</td><td>2 097 150</td></tr>
    <tr><td>/12</td><td>255.240.0.0</td><td>0.15.255.255</td><td>1 048 576</td><td>1 048 574</td></tr>
    <tr><td>/13</td><td>255.248.0.0</td><td>0.7.255.255</td><td>524 288</td><td>524 286</td></tr>
    <tr><td>/14</td><td>255.252.0.0</td><td>0.3.255.255</td><td>262 144</td><td>262 142</td></tr>
    <tr><td>/15</td><td>255.254.0.0</td><td>0.1.255.255</td><td>131 072</td><td>131 070</td></tr>
    <tr><td>/16</td><td>255.255.0.0</td><td>0.0.255.255</td><td>65 536</td><td>65 534</td></tr>
    <tr><td>/17</td><td>255.255.128.0</td><td>0.0.127.255</td><td>32 768</td><td>32 766</td></tr>
    <tr><td>/18</td><td>255.255.192.0</td><td>0.0.63.255</td><td>16 384</td><td>16 382</td></tr>
    <tr><td>/19</td><td>255.255.224.0</td><td>0.0.31.255</td><td>8 192</td><td>8 190</td></tr>
    <tr><td>/20</td><td>255.255.240.0</td><td>0.0.15.255</td><td>4 096</td><td>4 094</td></tr>
    <tr><td>/21</td><td>255.255.248.0</td><td>0.0.7.255</td><td>2 048</td><td>2 046</td></tr>
    <tr><td>/22</td><td>255.255.252.0</td><td>0.0.3.255</td><td>1 024</td><td>1 022</td></tr>
    <tr><td>/23</td><td>255.255.254.0</td><td>0.0.1.255</td><td>512</td><td>510</td></tr>
    <tr><td>/24</td><td>255.255.255.0</td><td>0.0.0.255</td><td>256</td><td>254</td></tr>
    <tr><td>/25</td><td>255.255.255.128</td><td>0.0.0.127</td><td>128</td><td>126</td></tr>
    <tr><td>/26</td><td>255.255.255.192</td><td>0.0.0.63</td><td>64</td><td>62</td></tr>
    <tr><td>/27</td><td>255.255.255.224</td><td>0.0.0.31</td><td>32</td><td>30</td></tr>
    <tr><td>/28</td><td>255.255.255.240</td><td>0.0.0.15</td><td>16</td><td>14</td></tr>
    <tr><td>/29</td><td>255.255.255.248</td><td>0.0.0.7</td><td>8</td><td>6</td></tr>
    <tr><td>/30</td><td>255.255.255.252</td><td>0.0.0.3</td><td>4</td><td>2</td></tr>
    <tr><td>/31</td><td>255.255.255.254</td><td>0.0.0.1</td><td>2</td><td>2 (liaison point à point, RFC 3021)</td></tr>
    <tr><td>/32</td><td>255.255.255.255</td><td>0.0.0.0</td><td>1</td><td>1 (une seule adresse)</td></tr>
  </tbody>
</table>
<div class="callout tip"><strong>Astuce de pro</strong><p>Inutile d'apprendre la table entière. Retenez les quatre repères /8, /16, /24 et /32, puis la ligne des valeurs d'octet 128, 192, 224, 240, 248, 252, 254, 255 : chaque bit ajouté au préfixe fait passer à la valeur suivante, et chaque fois que l'on ajoute un bit, le nombre d'adresses est divisé par deux. Vous reconstruirez n'importe quelle ligne en quelques secondes.</p></div>

<h2>2. Le ET logique : calculer l'adresse du réseau</h2>
<h3>La règle</h3>
<p>Pour savoir à quel réseau appartient une adresse, la machine applique un <strong>ET logique</strong> (<em>AND</em>) bit à bit entre l'adresse et le masque. La règle du ET est simple : le résultat vaut 1 seulement si les deux bits valent 1.</p>
<table>
  <thead><tr><th>Bit de l'adresse</th><th>Bit du masque</th><th>Résultat (ET)</th></tr></thead>
  <tbody>
    <tr><td>0</td><td>0</td><td>0</td></tr>
    <tr><td>0</td><td>1</td><td>0</td></tr>
    <tr><td>1</td><td>0</td><td>0</td></tr>
    <tr><td>1</td><td>1</td><td>1</td></tr>
  </tbody>
</table>
<p>Autrement dit : là où le masque vaut 1 (partie réseau), on recopie le bit de l'adresse ; là où il vaut 0 (partie hôte), on écrit 0. Le résultat est l'<strong>adresse du réseau</strong>.</p>

<h3>Exemple 1 : un cas simple en /24</h3>
<pre class="schema">
 Adresse   10.10.20.123    00001010.00001010.00010100.01111011
 Masque    255.255.255.0   11111111.11111111.11111111.00000000
                           ----------------------------------- ET
 Réseau    10.10.20.0      00001010.00001010.00010100.00000000
</pre>
<p>Avec un masque dont les octets valent 255 ou 0, le calcul est immédiat : on recopie les octets à 255 et l'on remplace les autres par 0. Le binaire ne devient nécessaire que pour l'<strong>octet significatif</strong>, celui où le masque n'est ni 255 ni 0.</p>

<h3>Exemple 2 : un masque qui coupe un octet</h3>
<p>Prenons <code>172.16.45.200/20</code>. Le masque est <code>255.255.240.0</code> ; l'octet significatif est le troisième.</p>
<pre class="schema">
 Adresse   172.16.45.200   10101100.00010000.0010|1101.11001000
 Masque    255.255.240.0   11111111.11111111.1111|0000.00000000
                           --------------------------------------- ET
 Réseau    172.16.32.0     10101100.00010000.0010|0000.00000000

 Troisième octet : 45 = 0010 1101  ET  240 = 1111 0000  donne  0010 0000 = 32
</pre>
<p>L'adresse <code>172.16.45.200/20</code> appartient donc au réseau <code>172.16.32.0/20</code>.</p>

<h3>La méthode rapide : la taille de bloc</h3>
<p>Le calcul binaire est la méthode de référence, mais il existe un raccourci que les professionnels utilisent chaque jour. Dans l'octet significatif, la <strong>taille de bloc</strong> vaut <code>256 − valeur du masque</code>. Les réseaux commencent à tous les multiples de cette taille.</p>
<ul>
  <li>Pour /20, l'octet significatif du masque vaut 240 : bloc = 256 − 240 = 16. Les réseaux commencent en 0, 16, 32, 48, 64. L'octet de l'adresse vaut 45 : le plus grand multiple de 16 inférieur ou égal à 45 est 32. Réseau : <code>172.16.32.0</code>. Le réseau suivant commence en 48, donc celui-ci s'arrête juste avant.</li>
  <li>Pour <code>192.168.1.130/26</code> : masque 255.255.255.192, bloc = 256 − 192 = 64, réseaux en 0, 64, 128, 192. 130 se situe entre 128 et 191 : réseau <code>192.168.1.128</code>.</li>
</ul>
<p>Ce « nombre magique » est la clé du découpage en sous-réseaux (voir m06-c03). Vérifiez-le toujours au moins une fois en binaire tant que vous n'êtes pas parfaitement à l'aise.</p>

<h2>3. Diffusion, plage d'hôtes et nombre d'hôtes</h2>
<h3>Les quatre résultats à donner pour tout réseau</h3>
<p>Pour un réseau donné, un technicien doit savoir fournir :</p>
<ul>
  <li><strong>l'adresse réseau</strong> : tous les bits d'hôte à 0 (calculée par le ET logique) ;</li>
  <li><strong>l'adresse de diffusion</strong> : tous les bits d'hôte à 1 ; c'est la dernière adresse du réseau, juste avant le réseau suivant ;</li>
  <li><strong>la plage d'hôtes</strong> : de l'adresse réseau + 1 à l'adresse de diffusion − 1 ;</li>
  <li><strong>le nombre d'hôtes</strong> : 2<sup>n</sup> − 2, où n est le nombre de bits d'hôte (32 − préfixe). On retire 2 pour l'adresse réseau et l'adresse de diffusion.</li>
</ul>
<p>Reprenons <code>172.16.45.200/20</code>, en mettant les 12 bits d'hôte à 1 pour obtenir la diffusion :</p>
<pre class="schema">
 Réseau      172.16.32.0     10101100.00010000.0010|0000.00000000
 Diffusion   172.16.47.255   10101100.00010000.0010|1111.11111111
 1er hôte    172.16.32.1     10101100.00010000.0010|0000.00000001
 Dernier     172.16.47.254   10101100.00010000.0010|1111.11111110

 Bits d'hôte : 32 - 20 = 12     Hôtes : 2^12 - 2 = 4096 - 2 = 4094
</pre>
<p>Avec la méthode du bloc : le réseau commence en 32, le suivant en 32 + 16 = 48, donc la diffusion est <code>172.16.47.255</code> (l'adresse juste avant <code>172.16.48.0</code>). Notez que la plage d'hôtes traverse plusieurs valeurs du troisième octet : <code>172.16.40.0</code> ou <code>172.16.47.0</code> sont des adresses d'hôte parfaitement valides dans ce réseau, même si elles « finissent par 0 ». Seule compte la position des bits d'hôte.</p>
<figure class="schema">
  <svg viewBox="0 0 640 200" role="img" aria-label="Plage d'adresses du réseau 192.168.1.128/26 : adresse réseau .128, hôtes de .129 à .190, diffusion .191">
    <text class="s-title" x="320" y="24" text-anchor="middle">Réseau 192.168.1.128/26 : 64 adresses</text>
    <rect class="s-warm" x="30" y="50" width="70" height="50" rx="6"/>
    <rect class="s-ok" x="105" y="50" width="430" height="50" rx="6"/>
    <rect class="s-warm" x="540" y="50" width="70" height="50" rx="6"/>
    <text class="s-text" x="65" y="80" text-anchor="middle">.128</text>
    <text class="s-text" x="320" y="72" text-anchor="middle">.129 ... .190</text>
    <text class="s-small" x="320" y="90" text-anchor="middle">62 adresses attribuables (2^6 - 2)</text>
    <text class="s-text" x="575" y="80" text-anchor="middle">.191</text>
    <text class="s-small" x="65" y="122" text-anchor="middle">adresse</text>
    <text class="s-small" x="65" y="138" text-anchor="middle">réseau</text>
    <text class="s-small" x="575" y="122" text-anchor="middle">adresse de</text>
    <text class="s-small" x="575" y="138" text-anchor="middle">diffusion</text>
    <text class="s-small" x="65" y="158" text-anchor="middle">hôte = 000000</text>
    <text class="s-small" x="575" y="158" text-anchor="middle">hôte = 111111</text>
    <path class="s-line" d="M30 178 H610"/>
    <text class="s-small" x="30" y="195">réseau précédent : .64/26</text>
    <text class="s-small" x="610" y="195" text-anchor="end">réseau suivant : .192/26</text>
  </svg>
  <figcaption>Un réseau est un bloc d'adresses contigu : la première désigne le réseau, la dernière est la diffusion, toutes celles du milieu sont attribuables.</figcaption>
</figure>

<h3>Exemple 3 : 192.168.1.130/26 en entier</h3>
<table>
  <thead><tr><th>Élément</th><th>Valeur</th><th>Raisonnement</th></tr></thead>
  <tbody>
    <tr><td>Masque</td><td>255.255.255.192</td><td>26 = 8 + 8 + 8 + 2 ; <code>11000000</code> = 192</td></tr>
    <tr><td>Bloc</td><td>64</td><td>256 − 192</td></tr>
    <tr><td>Adresse réseau</td><td>192.168.1.128</td><td>plus grand multiple de 64 inférieur ou égal à 130</td></tr>
    <tr><td>Adresse de diffusion</td><td>192.168.1.191</td><td>128 + 64 − 1</td></tr>
    <tr><td>Plage d'hôtes</td><td>192.168.1.129 à 192.168.1.190</td><td>réseau + 1 à diffusion − 1</td></tr>
    <tr><td>Nombre d'hôtes</td><td>62</td><td>2<sup>6</sup> − 2</td></tr>
  </tbody>
</table>

<h3>Exemple 4 : les réseaux de Transports Durand</h3>
<table>
  <thead><tr><th>Réseau</th><th>Adresse réseau</th><th>Diffusion</th><th>Plage d'hôtes</th><th>Hôtes</th></tr></thead>
  <tbody>
    <tr><td>VLAN 20 siège <code>10.10.20.0/24</code></td><td>10.10.20.0</td><td>10.10.20.255</td><td>10.10.20.1 à 10.10.20.254</td><td>254</td></tr>
    <tr><td>Siège entier <code>10.10.0.0/16</code></td><td>10.10.0.0</td><td>10.10.255.255</td><td>10.10.0.1 à 10.10.255.254</td><td>65 534</td></tr>
    <tr><td>Liaison inter-sites <code>10.255.0.0/30</code></td><td>10.255.0.0</td><td>10.255.0.3</td><td>10.255.0.1 à 10.255.0.2</td><td>2</td></tr>
  </tbody>
</table>
<p>La liaison entre le routeur du siège (<code>10.255.0.1</code>) et celui de l'agence (<code>10.255.0.2</code>) n'a besoin que de deux adresses : le /30 est le plus petit réseau « classique » qui en offre deux.</p>

<h3>Les cas particuliers /31 et /32</h3>
<ul>
  <li><strong>/31</strong> : avec un seul bit d'hôte, la formule donne 2<sup>1</sup> − 2 = 0 hôte, ce qui rendrait le préfixe inutile. La RFC 3021 (2000) autorise une exception pour les <strong>liaisons point à point</strong> : les deux adresses sont attribuées aux deux extrémités, sans adresse réseau ni diffusion. On économise ainsi la moitié des adresses par rapport à un /30. Cisco IOS, Linux et les opérateurs le gèrent ; un /30 reste plus courant dans les petites entreprises et dans les supports de formation, car il fonctionne partout.</li>
  <li><strong>/32</strong> : le masque désigne une seule adresse. On l'utilise pour une <strong>route d'hôte</strong> (une route vers une seule machine), pour l'interface de bouclage d'un routeur (<em>loopback</em>, qui sert d'identifiant stable, voir m08-c04) et dans les règles de pare-feu qui visent un seul serveur, par exemple <code>10.10.10.30/32</code> pour SRV-LNX01.</li>
</ul>

<h3>Choisir un préfixe selon le nombre d'hôtes</h3>
<p>La question inverse est fréquente : « il faut 500 postes dans ce réseau, quel masque ? ». On cherche le plus petit n tel que 2<sup>n</sup> − 2 ≥ 500 : 2<sup>8</sup> − 2 = 254 est trop petit, 2<sup>9</sup> − 2 = 510 suffit. Il faut donc 9 bits d'hôte, soit un préfixe 32 − 9 = <strong>/23</strong> (<code>255.255.254.0</code>). Gardez à l'esprit que la passerelle, les imprimantes, les bornes Wi-Fi et la croissance consomment aussi des adresses : un réseau rempli à plus de 80 % dès sa création est mal dimensionné (voir m06-c04).</p>

<h2>4. Deux hôtes sont-ils dans le même réseau ?</h2>
<h3>La décision de l'émetteur</h3>
<p>Avant d'envoyer un paquet, une machine compare <strong>son propre réseau</strong> avec le réseau de la destination, en appliquant <strong>son propre masque</strong> aux deux adresses :</p>
<ul>
  <li>si les deux résultats sont égaux, la destination est locale : la machine cherche son adresse MAC par ARP (voir m05-c04) et lui envoie la trame directement ;</li>
  <li>sinon, la destination est distante : la machine envoie la trame à sa <strong>passerelle par défaut</strong>, qui se chargera du routage (voir m08-c01).</li>
</ul>
<figure class="schema">
  <svg viewBox="0 0 640 260" role="img" aria-label="Algorithme de décision d'un hôte : comparer le réseau local et le réseau de destination, puis envoyer en direct ou à la passerelle">
    <rect class="s-box" x="190" y="10" width="260" height="46" rx="8"/>
    <text class="s-text" x="320" y="30" text-anchor="middle">Paquet pour l'adresse D</text>
    <text class="s-small" x="320" y="47" text-anchor="middle">masque local M</text>
    <rect class="s-accent" x="150" y="80" width="340" height="50" rx="8"/>
    <text class="s-text" x="320" y="102" text-anchor="middle">(mon adresse ET M) = (D ET M) ?</text>
    <text class="s-small" x="320" y="120" text-anchor="middle">même adresse réseau ?</text>
    <path class="s-line-accent" d="M320 56 V80 M230 130 L130 175 M410 130 L510 175"/>
    <text class="s-small" x="160" y="152" text-anchor="middle">oui</text>
    <text class="s-small" x="480" y="152" text-anchor="middle">non</text>
    <rect class="s-ok" x="20" y="175" width="230" height="70" rx="8"/>
    <text class="s-text" x="135" y="200" text-anchor="middle">Destination locale</text>
    <text class="s-small" x="135" y="218" text-anchor="middle">ARP pour la MAC de D</text>
    <text class="s-small" x="135" y="234" text-anchor="middle">envoi direct</text>
    <rect class="s-warm" x="390" y="175" width="230" height="70" rx="8"/>
    <text class="s-text" x="505" y="200" text-anchor="middle">Destination distante</text>
    <text class="s-small" x="505" y="218" text-anchor="middle">ARP pour la MAC de la passerelle</text>
    <text class="s-small" x="505" y="234" text-anchor="middle">envoi au routeur</text>
  </svg>
  <figcaption>Chaque hôte décide seul, avec son propre masque, si la destination est locale ou distante. Un masque faux conduit donc à une mauvaise décision.</figcaption>
</figure>

<h3>Exemple : deux postes en /26</h3>
<p>Le poste A a l'adresse <code>192.168.1.60/26</code> et le poste B l'adresse <code>192.168.1.70/26</code>. Bloc de 64 : A appartient au réseau <code>192.168.1.0</code> (0 ≤ 60 &lt; 64), B au réseau <code>192.168.1.64</code> (64 ≤ 70 &lt; 128). Bien qu'ils ne soient séparés que de dix adresses, <strong>ils ne sont pas dans le même réseau</strong> : leurs échanges doivent passer par un routeur. En binaire, le dernier octet le montre sans ambiguïté :</p>
<pre class="schema">
 60  = 00|111100     réseau : 00|000000 = 0
 70  = 01|000110     réseau : 01|000000 = 64
 masque /26 sur le dernier octet : 11|000000 = 192
</pre>
<p>Avec un masque /24, en revanche, les deux postes seraient dans le même réseau <code>192.168.1.0/24</code>. La question « sont-ils dans le même réseau ? » n'a donc de sens qu'avec le masque.</p>

<h3>Exemple chez Transports Durand</h3>
<p>Le poste PC-SIE-012 (<code>10.10.20.123/24</code>) veut joindre le serveur de fichiers SRV-FIC01 (<code>10.10.10.20</code>). Avec le masque /24, le réseau du poste est <code>10.10.20.0</code> et celui du serveur <code>10.10.10.0</code> : ils diffèrent, le poste envoie donc le paquet à sa passerelle <code>10.10.20.254</code>, qui le route vers le VLAN 10 (le routage entre VLAN est l'objet du chapitre m08-c03).</p>
<div class="callout warn"><strong>Piège fréquent</strong><p>Si ce même poste reçoit par erreur un masque <code>255.255.0.0</code> (/16), il calcule que <code>10.10.10.20</code> est dans son réseau <code>10.10.0.0</code>. Il ne passe plus par la passerelle et envoie une requête ARP pour trouver directement la MAC du serveur. Mais le serveur se trouve dans un autre VLAN, donc dans un autre domaine de diffusion : la requête ARP reste sans réponse et la connexion échoue. Pendant ce temps, l'accès à Internet fonctionne, car les adresses publiques restent hors du réseau calculé. Le symptôme « Internet marche mais pas le serveur de fichiers » doit vous faire vérifier le masque.</p></div>
<div class="callout cas"><strong>Cas réel</strong><p>Dans une entreprise de logistique, l'imprimante d'un entrepôt est accessible depuis les postes de son propre réseau mais pas depuis ceux des bureaux, situés dans un autre réseau. Le ping depuis les bureaux part bien, l'imprimante reçoit la requête, mais la réponse ne revient jamais. En consultant la page de configuration de l'imprimante, le technicien découvre un masque <code>255.0.0.0</code> saisi lors de l'installation : l'imprimante considère toutes les adresses en 10.x comme locales et tente de répondre aux bureaux par ARP au lieu de passer par sa passerelle. La correction du masque règle le problème instantanément. Une adresse statique se vérifie toujours en entier : adresse, masque et passerelle.</p></div>
<div class="callout cas"><strong>Cas réel</strong><p>Une agence manque d'adresses dans son réseau <code>192.168.10.0/24</code>. Un prestataire élargit l'étendue DHCP en <code>192.168.10.0/23</code> (de 192.168.10.0 à 192.168.11.255) mais oublie de modifier le masque de l'interface du routeur et celui du serveur local, restés en /24. Les nouveaux postes reçoivent des adresses en <code>192.168.11.x</code> : ils joignent bien la passerelle, mais le routeur, qui ne connaît que <code>192.168.10.0/24</code>, ne sait pas où renvoyer leurs réponses, et le serveur leur répond via la passerelle au lieu de le faire directement. Les anciens postes fonctionnent, les nouveaux non. Règle absolue : <strong>toutes les interfaces d'un même réseau doivent porter le même masque</strong>, routeur compris.</p></div>

<h2>5. Le masque générique (wildcard) : une introduction</h2>
<p>Les équipements Cisco utilisent, dans les listes de contrôle d'accès (ACL) et dans la configuration d'OSPF, une notation inversée : le <strong>masque générique</strong> (<em>wildcard mask</em>). Ses bits à 0 signifient « ce bit doit correspondre », ses bits à 1 « ce bit est indifférent ». Pour un masque de sous-réseau classique, le masque générique s'obtient en soustrayant chaque octet de 255 :</p>
<pre class="schema">
   255.255.255.255
 - 255.255.255.192      (masque /26)
 -----------------
 =   0.  0.  0. 63      (masque générique)
</pre>
<table>
  <thead><tr><th>Réseau</th><th>Masque</th><th>Masque générique</th></tr></thead>
  <tbody>
    <tr><td>10.10.20.0/24</td><td>255.255.255.0</td><td>0.0.0.255</td></tr>
    <tr><td>10.10.0.0/16</td><td>255.255.0.0</td><td>0.0.255.255</td></tr>
    <tr><td>172.16.32.0/20</td><td>255.255.240.0</td><td>0.0.15.255</td></tr>
    <tr><td>10.255.0.0/30</td><td>255.255.255.252</td><td>0.0.0.3</td></tr>
    <tr><td>10.10.10.30/32</td><td>255.255.255.255</td><td>0.0.0.0 (mot-clé <code>host</code>)</td></tr>
  </tbody>
</table>
<p>Exemple de ligne d'ACL qui désigne tout le VLAN utilisateurs du siège :</p>
<pre><code class="lang-cisco">access-list 10 permit 10.10.20.0 0.0.0.255</code></pre>
<p>Vous retrouverez cette notation dans la configuration du NAT (voir m06-c05), puis dans les ACL (voir m08-c05) et dans OSPF (voir m08-c04). Retenez pour l'instant la soustraction à 255 ; les usages plus fins du masque générique sont vus avec les ACL.</p>

<h2>6. Lire le masque dans les outils</h2>
<p>Sous Windows, <code>ipconfig</code> affiche le masque en décimal (« Masque de sous-réseau : 255.255.255.0 »), tandis que PowerShell affiche la longueur du préfixe :</p>
<pre><code class="lang-powershell">Get-NetIPAddress -AddressFamily IPv4 -InterfaceAlias Ethernet | Select-Object IPAddress, PrefixLength</code></pre>
<pre class="terminal">IPAddress    PrefixLength
---------    ------------
10.10.20.123           24</pre>
<p>Sous Linux, <code>ip a</code> affiche directement la notation CIDR (<code>inet 10.10.10.30/24 brd 10.10.10.255</code>), et le mot-clé <code>brd</code> donne l'adresse de diffusion calculée par le noyau : un moyen simple de contrôler un calcul. Sur un routeur Cisco, <code>show ip interface brief</code> n'affiche pas le masque ; il faut utiliser <code>show ip interface</code> ou <code>show running-config</code>, qui affichent respectivement le préfixe (« Internet address is 10.10.20.254/24 ») et le masque décimal.</p>
<div class="callout info"><strong>À savoir</strong><p>Les calculatrices d'adresses (<code>ipcalc</code>, <code>sipcalc</code>) sont présentées au chapitre m06-c03, comme outils de contrôle. Avant de les utiliser, entraînez-vous jusqu'à obtenir à la main, en moins d'une minute, l'adresse réseau, la diffusion, la plage et le nombre d'hôtes de n'importe quelle adresse : c'est une compétence attendue de tout technicien réseau, et le seul moyen de repérer d'un coup d'œil un masque incohérent.</p></div>

<h2>Conclusion</h2>
<p>Le masque est une suite de bits à 1 suivie de bits à 0 qui sépare la partie réseau de la partie hôte. Le ET logique entre l'adresse et le masque donne l'adresse du réseau ; mettre tous les bits d'hôte à 1 donne la diffusion ; entre les deux se trouvent les 2<sup>n</sup> − 2 hôtes. La taille de bloc (256 moins l'octet significatif du masque) accélère tous ces calculs. Chaque machine décide avec son propre masque si une destination est locale ou distante : un masque faux suffit à provoquer des pannes partielles déroutantes. Vous disposez maintenant de tous les outils pour découper un réseau en sous-réseaux, ce que fait le chapitre m06-c03.</p>
`,
  resume: [
    "Le masque est une suite de bits à 1 (partie réseau) suivie de bits à 0 (partie hôte) ; un octet de masque vaut 0, 128, 192, 224, 240, 248, 252, 254 ou 255.",
    "La notation CIDR /n indique le nombre de bits à 1 du masque : /24 = 255.255.255.0, /20 = 255.255.240.0, /26 = 255.255.255.192.",
    "Adresse ET masque = adresse du réseau ; tous les bits d'hôte à 1 = adresse de diffusion.",
    "Taille de bloc = 256 moins la valeur de l'octet significatif du masque ; les réseaux commencent aux multiples du bloc.",
    "Nombre d'hôtes = 2^n - 2 avec n = 32 - préfixe ; plage d'hôtes = réseau + 1 à diffusion - 1.",
    "Le /31 (RFC 3021) sert aux liaisons point à point avec deux adresses utiles ; le /32 désigne une seule adresse (route d'hôte, loopback).",
    "Une machine applique son propre masque pour décider si la destination est locale (ARP direct) ou distante (passerelle).",
    "Un masque faux provoque des pannes partielles : toutes les interfaces d'un même réseau doivent porter le même masque.",
    "Le masque générique (wildcard) s'obtient par 255.255.255.255 moins le masque ; il est utilisé par Cisco dans les ACL, le NAT et OSPF."
  ],
  glossaire: [
    { terme: "Masque de sous-réseau", definition: "Nombre de 32 bits formé de 1 puis de 0 qui indique quelle partie d'une adresse IPv4 identifie le réseau." },
    { terme: "Préfixe (CIDR)", definition: "Nombre de bits à 1 du masque, noté /n après l'adresse (par exemple /24)." },
    { terme: "ET logique", definition: "Opération bit à bit qui donne 1 seulement si les deux bits valent 1 ; adresse ET masque donne l'adresse du réseau." },
    { terme: "Adresse réseau", definition: "Première adresse d'un réseau, dont tous les bits d'hôte sont à 0 ; elle identifie le réseau et ne s'attribue pas à un hôte." },
    { terme: "Adresse de diffusion", definition: "Dernière adresse d'un réseau, dont tous les bits d'hôte sont à 1 ; elle désigne tous les hôtes du réseau." },
    { terme: "Plage d'hôtes", definition: "Ensemble des adresses attribuables d'un réseau, de l'adresse réseau + 1 à l'adresse de diffusion - 1." },
    { terme: "Octet significatif", definition: "Octet du masque dont la valeur n'est ni 255 ni 0 ; c'est là que se font les calculs de bloc." },
    { terme: "Taille de bloc", definition: "Nombre d'adresses d'un réseau dans l'octet significatif, égal à 256 moins la valeur du masque dans cet octet." },
    { terme: "Route d'hôte", definition: "Route vers une seule adresse, avec un préfixe /32." },
    { terme: "Liaison point à point", definition: "Lien entre exactement deux équipements, adressé en /30 ou en /31." },
    { terme: "Masque générique", definition: "Wildcard mask : masque inversé utilisé par Cisco (ACL, NAT, OSPF), où un bit à 0 doit correspondre et un bit à 1 est indifférent." },
    { terme: "Passerelle par défaut", definition: "Routeur du réseau local auquel un hôte envoie les paquets destinés à un autre réseau." }
  ],
  videos: [
    { type: "recherche", titre: "masque de sous-réseau ET logique adresse réseau", detail: "Démonstrations pas à pas du calcul de l'adresse réseau en binaire." },
    { type: "recherche", titre: "calcul adresse réseau broadcast nombre d'hôtes CIDR", detail: "Exercices corrigés sur l'adresse de diffusion, la plage et le nombre d'hôtes." },
    { type: "chaine", titre: "Formip", detail: "Rechercher ses vidéos sur les masques, la notation CIDR et la méthode du nombre magique." },
    { type: "recherche", titre: "wildcard mask Cisco explication français", detail: "Introduction au masque générique avant les ACL du module m08." }
  ]
});

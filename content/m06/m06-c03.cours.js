COURSE.registerChapter({
  id: "m06-c03",
  objectifs: [
    "Expliquer pourquoi on découpe un réseau en sous-réseaux et ce que l'on y gagne",
    "Calculer le nombre de bits à emprunter à partir d'un nombre de sous-réseaux ou d'un nombre d'hôtes",
    "Appliquer la méthode du nombre magique pour lister tous les sous-réseaux d'un découpage",
    "Établir le tableau complet d'un découpage : adresse réseau, plage d'hôtes, diffusion, masque",
    "Repérer les erreurs fréquentes (adresse réseau mal alignée, diffusion attribuée, chevauchement) et vérifier un découpage",
    "Contrôler un calcul avec ipcalc, sipcalc ou un script PowerShell"
  ],
  prerequis: [
    "Chapitre m06-c01 : conversion binaire et décimal, structure d'une adresse IPv4",
    "Chapitre m06-c02 : masque, notation CIDR, ET logique, taille de bloc, adresse réseau et diffusion",
    "Connaître les puissances de 2 jusqu'à 2^16"
  ],
  cours: `
<h2>Introduction : découper, le geste quotidien de l'administrateur réseau</h2>
<p>Au chapitre m06-c02, vous avez appris à tout tirer d'une adresse et de son masque : adresse réseau, diffusion, plage d'hôtes. Ce chapitre fait l'opération inverse : on part d'un bloc d'adresses (celui que l'entreprise s'est réservé ou que l'opérateur lui a attribué) et on le <strong>découpe en plusieurs sous-réseaux</strong> (<em>subnetting</em>) de même taille. C'est ce que l'on fait en créant des VLAN, en préparant l'adressage d'une nouvelle agence, en ajoutant un réseau pour les caméras ou en réservant des liaisons entre routeurs.</p>
<p>Le découpage est aussi un passage obligé des entretiens d'embauche et des certifications : on attend d'un technicien qu'il découpe un /24 de tête et qu'il trouve en moins de deux minutes les sous-réseaux d'un /16. Ce chapitre vous donne une méthode unique, applicable à tous les cas, puis l'exerce sur plusieurs exemples complets. Les découpages en sous-réseaux de tailles différentes (VLSM) et la construction d'un plan d'adressage d'entreprise sont l'objet du chapitre m06-c04.</p>

<h2>1. Pourquoi découper un réseau ?</h2>
<p>Rien n'empêche techniquement de placer les 50 postes, les serveurs, les téléphones et les visiteurs de Transports Durand dans un unique réseau <code>10.10.0.0/16</code>. Ce serait pourtant une très mauvaise idée, pour quatre raisons.</p>
<ul>
  <li><strong>Limiter les domaines de diffusion.</strong> Les requêtes ARP (voir m05-c04), les découvertes DHCP et de nombreux protocoles de découverte sont diffusés à toutes les machines du réseau. Plus le réseau est grand, plus chaque machine traite de messages qui ne la concernent pas, et plus une tempête de diffusion (boucle, carte réseau défaillante) a d'impact. Un routeur ne transmet pas les diffusions : chaque sous-réseau est un domaine de diffusion séparé.</li>
  <li><strong>Sécuriser.</strong> Entre deux sous-réseaux, le trafic passe obligatoirement par un routeur ou un pare-feu, où l'on peut le filtrer (voir m08-c05 et m13-c03). Les visiteurs du Wi-Fi invités n'ont ainsi aucun accès direct aux serveurs.</li>
  <li><strong>Organiser.</strong> Un sous-réseau par fonction (serveurs, utilisateurs, téléphonie, administration) rend l'adressage lisible : une adresse en <code>10.10.30.x</code> est un téléphone, une adresse en <code>10.10.99.x</code> une interface d'administration. Le dépannage et la rédaction des règles de filtrage en sont grandement simplifiés.</li>
  <li><strong>Adapter la taille au besoin.</strong> Une liaison entre deux routeurs n'a besoin que de deux adresses ; lui réserver un /24 entier gaspillerait 252 adresses. Quand les adresses sont rares (adresses publiques notamment), le découpage fin est indispensable.</li>
</ul>
<p>Dans un réseau d'entreprise, chaque sous-réseau correspond en général à un VLAN : le VLAN sépare les machines au niveau 2 (voir m07-c03), le sous-réseau les sépare au niveau 3, et un routeur ou un commutateur de niveau 3 relie les deux (voir m08-c03). Au siège de Transports Durand, le bloc <code>10.10.0.0/16</code> est ainsi découpé en sous-réseaux /24, un par VLAN.</p>

<h2>2. Le principe : emprunter des bits à la partie hôte</h2>
<h3>Allonger le préfixe</h3>
<p>Découper un réseau, c'est <strong>allonger son préfixe</strong>. On prend des bits de la partie hôte et on les « prête » à la partie réseau : ces <strong>bits empruntés</strong> (bits de sous-réseau) servent à numéroter les sous-réseaux. Les bits restants désignent toujours les hôtes à l'intérieur de chaque sous-réseau.</p>
<figure class="schema">
  <svg viewBox="0 0 640 230" role="img" aria-label="Emprunt de 2 bits : un réseau /24 devient quatre sous-réseaux /26, avec 24 bits de réseau, 2 bits de sous-réseau et 6 bits d'hôte">
    <text class="s-title" x="320" y="22" text-anchor="middle">Avant : 192.168.10.0/24</text>
    <rect class="s-box" x="40" y="35" width="420" height="40" rx="6"/>
    <text class="s-text" x="250" y="60" text-anchor="middle">24 bits de réseau (fixés)</text>
    <rect class="s-ok" x="460" y="35" width="140" height="40" rx="6"/>
    <text class="s-text" x="530" y="60" text-anchor="middle">8 bits d'hôte</text>
    <text class="s-title" x="320" y="115" text-anchor="middle">Après : quatre sous-réseaux /26</text>
    <rect class="s-box" x="40" y="128" width="420" height="40" rx="6"/>
    <text class="s-text" x="250" y="153" text-anchor="middle">24 bits de réseau (fixés)</text>
    <rect class="s-accent" x="460" y="128" width="35" height="40" rx="6"/>
    <text class="s-text" x="477" y="153" text-anchor="middle">2</text>
    <rect class="s-ok" x="495" y="128" width="105" height="40" rx="6"/>
    <text class="s-text" x="547" y="153" text-anchor="middle">6 bits</text>
    <path class="s-line-accent" d="M477 168 V190"/>
    <text class="s-small" x="477" y="206" text-anchor="middle">bits empruntés : 2^2 = 4 sous-réseaux</text>
    <text class="s-small" x="540" y="224" text-anchor="middle">2^6 - 2 = 62 hôtes chacun</text>
  </svg>
  <figcaption>Emprunter 2 bits à la partie hôte d'un /24 produit 4 sous-réseaux /26 ; il reste 6 bits d'hôte par sous-réseau.</figcaption>
</figure>

<h3>Les deux formules</h3>
<p>Si l'on emprunte <strong>s</strong> bits et qu'il reste <strong>h</strong> bits d'hôte :</p>
<ul>
  <li><strong>nombre de sous-réseaux</strong> = 2<sup>s</sup> ;</li>
  <li><strong>nombre d'hôtes par sous-réseau</strong> = 2<sup>h</sup> − 2 (on retire l'adresse réseau et l'adresse de diffusion, comme au chapitre m06-c02).</li>
</ul>
<p>Le total des bits ne change pas : s + h est égal au nombre de bits d'hôte du réseau de départ. Chaque bit emprunté double le nombre de sous-réseaux et divise par deux leur taille. Pour un /24, le compromis se lit dans ce tableau :</p>
<table>
  <thead><tr><th>Bits empruntés</th><th>Nouveau préfixe</th><th>Masque</th><th>Sous-réseaux</th><th>Bloc</th><th>Hôtes par sous-réseau</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>/25</td><td>255.255.255.128</td><td>2</td><td>128</td><td>126</td></tr>
    <tr><td>2</td><td>/26</td><td>255.255.255.192</td><td>4</td><td>64</td><td>62</td></tr>
    <tr><td>3</td><td>/27</td><td>255.255.255.224</td><td>8</td><td>32</td><td>30</td></tr>
    <tr><td>4</td><td>/28</td><td>255.255.255.240</td><td>16</td><td>16</td><td>14</td></tr>
    <tr><td>5</td><td>/29</td><td>255.255.255.248</td><td>32</td><td>8</td><td>6</td></tr>
    <tr><td>6</td><td>/30</td><td>255.255.255.252</td><td>64</td><td>4</td><td>2</td></tr>
  </tbody>
</table>
<div class="callout info"><strong>À savoir : le « sous-réseau zéro »</strong><p>D'anciens cours appliquent la formule 2<sup>s</sup> − 2 au nombre de sous-réseaux : ils interdisaient le premier sous-réseau (bits empruntés tous à 0, appelé <em>subnet zero</em>) et le dernier (tous à 1), parce que des protocoles de routage des années 1980 ne savaient pas les distinguer du réseau d'origine. Cette restriction est obsolète depuis longtemps : la RFC 1878 (1995) la considère comme dépassée, Cisco IOS accepte le sous-réseau zéro par défaut (commande <code>ip subnet-zero</code>, active depuis IOS 12.0) et tous les systèmes actuels l'utilisent. Comptez 2<sup>s</sup> sous-réseaux, mais sachez reconnaître l'ancienne formule si un document la mentionne.</p></div>

<h2>3. La méthode du nombre magique</h2>
<p>Voici la méthode que vous appliquerez dans tous les exercices de découpage. Elle repose sur la taille de bloc vue au chapitre m06-c02, que l'on appelle aussi le <strong>nombre magique</strong> (<em>magic number</em>).</p>
<ol>
  <li><strong>Exprimer le besoin.</strong> On demande soit un nombre de sous-réseaux, soit un nombre d'hôtes par sous-réseau (parfois les deux).</li>
  <li><strong>Calculer les bits.</strong> Pour N sous-réseaux, chercher le plus petit s tel que 2<sup>s</sup> ≥ N. Pour H hôtes, chercher le plus petit h tel que 2<sup>h</sup> − 2 ≥ H, puis s = (bits d'hôte de départ) − h.</li>
  <li><strong>En déduire le nouveau préfixe et le masque.</strong> Nouveau préfixe = ancien préfixe + s. Convertir en masque décimal.</li>
  <li><strong>Repérer l'octet significatif et le nombre magique.</strong> L'octet significatif est celui où le nouveau masque n'est ni 255 ni 0. Nombre magique = 256 − valeur du masque dans cet octet.</li>
  <li><strong>Lister les sous-réseaux.</strong> Partir de l'adresse du réseau d'origine, puis ajouter le nombre magique dans l'octet significatif, autant de fois que nécessaire. Les octets situés à droite de l'octet significatif valent 0 dans chaque adresse de sous-réseau.</li>
  <li><strong>Compléter chaque ligne.</strong> Diffusion = adresse du sous-réseau suivant − 1 ; premier hôte = adresse du sous-réseau + 1 ; dernier hôte = diffusion − 1.</li>
</ol>
<div class="callout tip"><strong>Astuce de pro</strong><p>Le nombre magique est aussi égal à 2 puissance (nombre de bits d'hôte situés dans l'octet significatif). Pour un /26, il reste 6 bits d'hôte dans le dernier octet : 2<sup>6</sup> = 64. Pour un /21, il reste 3 bits d'hôte dans le troisième octet : 2<sup>3</sup> = 8. Les deux calculs doivent donner le même résultat : c'est un premier contrôle.</p></div>

<h2>4. Exemple 1 : découper 192.168.10.0/24 en 4 sous-réseaux</h2>
<h3>Le calcul</h3>
<ol>
  <li>Besoin : 4 sous-réseaux.</li>
  <li>2<sup>2</sup> = 4 : il faut emprunter <strong>2 bits</strong>.</li>
  <li>Nouveau préfixe : 24 + 2 = <strong>/26</strong>, masque <code>255.255.255.192</code>.</li>
  <li>Octet significatif : le quatrième (192). Nombre magique : 256 − 192 = <strong>64</strong>.</li>
  <li>Sous-réseaux : .0, .64, .128, .192.</li>
  <li>Chaque sous-réseau compte 2<sup>6</sup> − 2 = 62 hôtes.</li>
</ol>
<h3>La vérification en binaire</h3>
<p>Dans le dernier octet, les deux premiers bits (les bits empruntés) prennent successivement les valeurs 00, 01, 10 et 11 ; les six bits d'hôte sont à 0 pour l'adresse réseau et à 1 pour la diffusion. La barre verticale marque la frontière du nouveau préfixe /26.</p>
<pre class="schema">
 Masque /26        11111111.11111111.11111111.11|000000   255.255.255.192

 Sous-réseau 1     11000000.10101000.00001010.00|000000   192.168.10.0
   diffusion       11000000.10101000.00001010.00|111111   192.168.10.63
 Sous-réseau 2     11000000.10101000.00001010.01|000000   192.168.10.64
   diffusion       11000000.10101000.00001010.01|111111   192.168.10.127
 Sous-réseau 3     11000000.10101000.00001010.10|000000   192.168.10.128
   diffusion       11000000.10101000.00001010.10|111111   192.168.10.191
 Sous-réseau 4     11000000.10101000.00001010.11|000000   192.168.10.192
   diffusion       11000000.10101000.00001010.11|111111   192.168.10.255
                   &lt;--------- 24 bits -------&gt;ss|hhhhhh
                   (s = bit emprunté, h = bit d'hôte)
</pre>
<h3>Le tableau du découpage</h3>
<table>
  <thead><tr><th>N°</th><th>Adresse réseau</th><th>Premier hôte</th><th>Dernier hôte</th><th>Diffusion</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>192.168.10.0/26</td><td>192.168.10.1</td><td>192.168.10.62</td><td>192.168.10.63</td></tr>
    <tr><td>2</td><td>192.168.10.64/26</td><td>192.168.10.65</td><td>192.168.10.126</td><td>192.168.10.127</td></tr>
    <tr><td>3</td><td>192.168.10.128/26</td><td>192.168.10.129</td><td>192.168.10.190</td><td>192.168.10.191</td></tr>
    <tr><td>4</td><td>192.168.10.192/26</td><td>192.168.10.193</td><td>192.168.10.254</td><td>192.168.10.255</td></tr>
  </tbody>
</table>
<figure class="schema">
  <svg viewBox="0 0 640 170" role="img" aria-label="Le bloc 192.168.10.0/24 découpé en quatre sous-réseaux /26 de 64 adresses : .0, .64, .128 et .192">
    <text class="s-title" x="320" y="22" text-anchor="middle">192.168.10.0/24 = 4 blocs de 64 adresses</text>
    <rect class="s-ok" x="30" y="40" width="140" height="60" rx="6"/>
    <rect class="s-accent" x="175" y="40" width="140" height="60" rx="6"/>
    <rect class="s-ok" x="320" y="40" width="140" height="60" rx="6"/>
    <rect class="s-accent" x="465" y="40" width="140" height="60" rx="6"/>
    <text class="s-text" x="100" y="66" text-anchor="middle">.0/26</text>
    <text class="s-small" x="100" y="86" text-anchor="middle">hôtes .1 à .62</text>
    <text class="s-text" x="245" y="66" text-anchor="middle">.64/26</text>
    <text class="s-small" x="245" y="86" text-anchor="middle">hôtes .65 à .126</text>
    <text class="s-text" x="390" y="66" text-anchor="middle">.128/26</text>
    <text class="s-small" x="390" y="86" text-anchor="middle">hôtes .129 à .190</text>
    <text class="s-text" x="535" y="66" text-anchor="middle">.192/26</text>
    <text class="s-small" x="535" y="86" text-anchor="middle">hôtes .193 à .254</text>
    <path class="s-line" d="M30 120 H605"/>
    <text class="s-small" x="30" y="140">.0</text>
    <text class="s-small" x="175" y="140">.64</text>
    <text class="s-small" x="320" y="140">.128</text>
    <text class="s-small" x="465" y="140">.192</text>
    <text class="s-small" x="605" y="140" text-anchor="end">.255</text>
    <text class="s-small" x="320" y="162" text-anchor="middle">diffusion de chaque bloc = début du bloc suivant - 1 (.63, .127, .191, .255)</text>
  </svg>
  <figcaption>Les sous-réseaux sont contigus et de même taille : chacun commence là où le précédent s'arrête, à un multiple du nombre magique.</figcaption>
</figure>

<h2>5. Exemple 2 : un nombre de sous-réseaux qui n'est pas une puissance de 2</h2>
<p>Un cabinet comptable dispose de <code>192.168.50.0/24</code> et veut <strong>6 sous-réseaux</strong> : direction, comptables, accueil, imprimantes, Wi-Fi interne, Wi-Fi invités.</p>
<ol>
  <li>2<sup>2</sup> = 4 est insuffisant, 2<sup>3</sup> = 8 suffit : on emprunte <strong>3 bits</strong>. On obtient 8 sous-réseaux, dont 2 resteront en réserve, ce qui est une bonne chose.</li>
  <li>Nouveau préfixe : 24 + 3 = <strong>/27</strong>, masque <code>255.255.255.224</code>.</li>
  <li>Nombre magique : 256 − 224 = <strong>32</strong>. Il reste 5 bits d'hôte : 2<sup>5</sup> − 2 = <strong>30 hôtes</strong> par sous-réseau.</li>
</ol>
<pre class="schema">
 Bits empruntés   Dernier octet   Sous-réseau
      000           000|00000      192.168.50.0/27
      001           001|00000      192.168.50.32/27
      010           010|00000      192.168.50.64/27
      011           011|00000      192.168.50.96/27
      100           100|00000      192.168.50.128/27
      101           101|00000      192.168.50.160/27
      110           110|00000      192.168.50.192/27
      111           111|00000      192.168.50.224/27
</pre>
<table>
  <thead><tr><th>N°</th><th>Usage</th><th>Adresse réseau</th><th>Plage d'hôtes</th><th>Diffusion</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>Direction</td><td>192.168.50.0/27</td><td>.1 à .30</td><td>192.168.50.31</td></tr>
    <tr><td>2</td><td>Comptables</td><td>192.168.50.32/27</td><td>.33 à .62</td><td>192.168.50.63</td></tr>
    <tr><td>3</td><td>Accueil</td><td>192.168.50.64/27</td><td>.65 à .94</td><td>192.168.50.95</td></tr>
    <tr><td>4</td><td>Imprimantes</td><td>192.168.50.96/27</td><td>.97 à .126</td><td>192.168.50.127</td></tr>
    <tr><td>5</td><td>Wi-Fi interne</td><td>192.168.50.128/27</td><td>.129 à .158</td><td>192.168.50.159</td></tr>
    <tr><td>6</td><td>Wi-Fi invités</td><td>192.168.50.160/27</td><td>.161 à .190</td><td>192.168.50.191</td></tr>
    <tr><td>7</td><td>Réserve</td><td>192.168.50.192/27</td><td>.193 à .222</td><td>192.168.50.223</td></tr>
    <tr><td>8</td><td>Réserve</td><td>192.168.50.224/27</td><td>.225 à .254</td><td>192.168.50.255</td></tr>
  </tbody>
</table>
<p>Vérifiez toujours que la contrainte d'hôtes est respectée : si les comptables sont 35, un /27 (30 hôtes) ne suffit plus. Il faudrait alors soit un découpage en /26 (4 sous-réseaux de 62 hôtes, mais pas 6), soit des sous-réseaux de tailles différentes : c'est exactement le problème que résout le VLSM (voir m06-c04).</p>

<h2>6. Exemple 3 : partir d'un nombre d'hôtes, dans un /16</h2>
<p>Une société dispose de <code>172.16.0.0/16</code> et veut des sous-réseaux capables d'accueillir chacun <strong>500 hôtes</strong>.</p>
<ol>
  <li>2<sup>8</sup> − 2 = 254 est insuffisant ; 2<sup>9</sup> − 2 = 510 suffit : il faut <strong>9 bits d'hôte</strong>.</li>
  <li>Le /16 a 16 bits d'hôte : on en emprunte 16 − 9 = <strong>7</strong>. Nouveau préfixe : <strong>/23</strong>, masque <code>255.255.254.0</code>.</li>
  <li>Nombre de sous-réseaux : 2<sup>7</sup> = <strong>128</strong>, de 510 hôtes chacun.</li>
  <li>Octet significatif : le <strong>troisième</strong> (254). Nombre magique : 256 − 254 = <strong>2</strong>. Les sous-réseaux avancent donc de 2 en 2 dans le troisième octet, et le quatrième octet vaut 0.</li>
</ol>
<pre class="schema">
 Masque /23     11111111.11111111.1111111|0.00000000   255.255.254.0

 172.16.0.0     10101100.00010000.0000000|0.00000000   sous-réseau 1
 172.16.1.255   10101100.00010000.0000000|1.11111111   sa diffusion
 172.16.2.0     10101100.00010000.0000001|0.00000000   sous-réseau 2
 172.16.4.0     10101100.00010000.0000010|0.00000000   sous-réseau 3
 172.16.6.0     10101100.00010000.0000011|0.00000000   sous-réseau 4
</pre>
<table>
  <thead><tr><th>N°</th><th>Adresse réseau</th><th>Premier hôte</th><th>Dernier hôte</th><th>Diffusion</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>172.16.0.0/23</td><td>172.16.0.1</td><td>172.16.1.254</td><td>172.16.1.255</td></tr>
    <tr><td>2</td><td>172.16.2.0/23</td><td>172.16.2.1</td><td>172.16.3.254</td><td>172.16.3.255</td></tr>
    <tr><td>3</td><td>172.16.4.0/23</td><td>172.16.4.1</td><td>172.16.5.254</td><td>172.16.5.255</td></tr>
    <tr><td>4</td><td>172.16.6.0/23</td><td>172.16.6.1</td><td>172.16.7.254</td><td>172.16.7.255</td></tr>
    <tr><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>128</td><td>172.16.254.0/23</td><td>172.16.254.1</td><td>172.16.255.254</td><td>172.16.255.255</td></tr>
  </tbody>
</table>
<p>Remarquez qu'un sous-réseau /23 « enjambe » deux valeurs du troisième octet : dans <code>172.16.0.0/23</code>, l'adresse <code>172.16.0.255</code> est un hôte ordinaire, et <code>172.16.1.0</code> aussi. Seules <code>172.16.0.0</code> (réseau) et <code>172.16.1.255</code> (diffusion) sont réservées.</p>
<h3>Trouver directement le n-ième sous-réseau</h3>
<p>Inutile d'écrire les 128 lignes pour connaître le 10<sup>e</sup> sous-réseau : il commence à (10 − 1) × 2 = 18 dans l'octet significatif. C'est donc <code>172.16.18.0/23</code>, de diffusion <code>172.16.19.255</code> (le 11<sup>e</sup> commence en 20), plage <code>172.16.18.1</code> à <code>172.16.19.254</code>. De manière générale, le n-ième sous-réseau commence à <strong>(n − 1) × nombre magique</strong> dans l'octet significatif, à condition que le réseau d'origine commence à 0 dans cet octet.</p>

<h2>7. Exemple 4 : quand l'octet significatif est le deuxième</h2>
<p>La méthode ne change pas lorsque le découpage porte sur un octet plus à gauche. Découpons <code>10.0.0.0/8</code> en <strong>16 sous-réseaux</strong> : 2<sup>4</sup> = 16, on emprunte 4 bits, nouveau préfixe <strong>/12</strong>, masque <code>255.240.0.0</code>. L'octet significatif est le deuxième, le nombre magique vaut 256 − 240 = <strong>16</strong>. Les sous-réseaux sont <code>10.0.0.0/12</code>, <code>10.16.0.0/12</code>, <code>10.32.0.0/12</code>, jusqu'à <code>10.240.0.0/12</code>. Le premier va de <code>10.0.0.1</code> à <code>10.15.255.254</code>, diffusion <code>10.15.255.255</code> : les deux derniers octets de l'adresse de diffusion sont à 255, puisque tous leurs bits sont des bits d'hôte.</p>
<p>Même raisonnement pour <strong>20 sous-réseaux dans 172.20.0.0/16</strong> : 2<sup>4</sup> = 16 ne suffit pas, 2<sup>5</sup> = 32 suffit, d'où 5 bits empruntés et un préfixe <strong>/21</strong> (<code>255.255.248.0</code>). Nombre magique 256 − 248 = 8 dans le troisième octet : <code>172.20.0.0/21</code> (hôtes de <code>172.20.0.1</code> à <code>172.20.7.254</code>, diffusion <code>172.20.7.255</code>), puis <code>172.20.8.0/21</code>, <code>172.20.16.0/21</code>, jusqu'au 32<sup>e</sup>, <code>172.20.248.0/21</code>. Chaque sous-réseau offre 2<sup>11</sup> − 2 = 2 046 hôtes.</p>

<h2>8. Le découpage de Transports Durand</h2>
<h3>Le siège : un /16 découpé en /24</h3>
<p>Le siège dispose de <code>10.10.0.0/16</code>. Ses concepteurs ont choisi d'emprunter 8 bits : des sous-réseaux <strong>/24</strong> (nombre magique 1 dans le troisième octet), soit 256 sous-réseaux de 254 hôtes. C'est le découpage le plus lisible qui soit, car il tombe sur une frontière d'octet : le troisième octet <em>est</em> le numéro du sous-réseau. Ils ont ajouté une convention précieuse : <strong>le troisième octet est égal au numéro de VLAN</strong>.</p>
<table>
  <thead><tr><th>VLAN</th><th>Sous-réseau</th><th>Plage d'hôtes</th><th>Diffusion</th><th>Passerelle</th></tr></thead>
  <tbody>
    <tr><td>10 SERVEURS</td><td>10.10.10.0/24</td><td>10.10.10.1 à 10.10.10.254</td><td>10.10.10.255</td><td>10.10.10.254</td></tr>
    <tr><td>20 UTILISATEURS</td><td>10.10.20.0/24</td><td>10.10.20.1 à 10.10.20.254</td><td>10.10.20.255</td><td>10.10.20.254</td></tr>
    <tr><td>30 VOIP</td><td>10.10.30.0/24</td><td>10.10.30.1 à 10.10.30.254</td><td>10.10.30.255</td><td>10.10.30.254</td></tr>
    <tr><td>40 WIFI-INVITES</td><td>10.10.40.0/24</td><td>10.10.40.1 à 10.10.40.254</td><td>10.10.40.255</td><td>10.10.40.254</td></tr>
    <tr><td>99 ADMIN</td><td>10.10.99.0/24</td><td>10.10.99.1 à 10.10.99.254</td><td>10.10.99.255</td><td>10.10.99.254</td></tr>
  </tbody>
</table>
<p>Ce découpage « gaspille » des adresses (il y a moins de 20 serveurs dans un réseau qui pourrait en accueillir 254), mais dans l'espace privé <code>10.0.0.0/8</code> les adresses ne coûtent rien : la lisibilité et la marge de croissance l'emportent. Le chapitre m06-c04 revient en détail sur ce plan et sur ses justifications.</p>
<h3>Les liaisons : un /24 découpé en /30</h3>
<p>Pour les liaisons entre équipements, on découpe au contraire très finement. En découpant <code>10.255.0.0/24</code> en /30 (6 bits empruntés, nombre magique 4, 64 sous-réseaux de 2 hôtes), on obtient :</p>
<table>
  <thead><tr><th>N°</th><th>Sous-réseau</th><th>Hôtes</th><th>Diffusion</th><th>Usage chez Transports Durand</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>10.255.0.0/30</td><td>10.255.0.1 et 10.255.0.2</td><td>10.255.0.3</td><td>Liaison inter-sites (RT-SIE-01 en .1, RT-GRE-01 en .2)</td></tr>
    <tr><td>2</td><td>10.255.0.4/30</td><td>10.255.0.5 et 10.255.0.6</td><td>10.255.0.7</td><td>Transit RT-SIE-01 (.5) vers FW-SIE-01 (.6), voir m08-c01</td></tr>
    <tr><td>3</td><td>10.255.0.8/30</td><td>10.255.0.9 et 10.255.0.10</td><td>10.255.0.11</td><td>Libre</td></tr>
    <tr><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
    <tr><td>64</td><td>10.255.0.252/30</td><td>10.255.0.253 et 10.255.0.254</td><td>10.255.0.255</td><td>Libre</td></tr>
  </tbody>
</table>

<h2>9. Présenter un découpage : le tableau des sous-réseaux</h2>
<p>Un découpage n'existe vraiment que lorsqu'il est écrit. Le tableau des sous-réseaux est le document que l'on remet au client, que l'on joint au dossier d'exploitation et que l'on consulte avant toute modification. Il comporte au minimum, pour chaque sous-réseau : un numéro ou un nom, l'usage (VLAN, service, site), l'adresse réseau avec son préfixe, le masque décimal (utile pour les équipements qui l'exigent), la plage d'hôtes, l'adresse de diffusion et la passerelle. On y fait figurer aussi les sous-réseaux <strong>libres</strong> : ils montrent la réserve disponible et évitent qu'un collègue n'en invente un qui chevauche un réseau existant.</p>
<p>Rangez les lignes dans l'ordre des adresses. Un tableau trié permet de vérifier d'un coup d'œil que chaque sous-réseau commence juste après la diffusion du précédent, sans trou ni recouvrement involontaire.</p>

<h2>10. Les erreurs fréquentes</h2>
<ul>
  <li><strong>Oublier le « − 2 ».</strong> Un /27 compte 32 adresses mais 30 hôtes. Pour 32 postes, il faut un /26.</li>
  <li><strong>Choisir une adresse réseau mal alignée.</strong> <code>192.168.10.100/26</code> n'est pas une adresse de sous-réseau : 100 n'est pas un multiple de 64. Cette adresse est un hôte du sous-réseau <code>192.168.10.64/26</code>. Un routeur Cisco refuse d'ailleurs une route statique dont l'adresse réseau a des bits d'hôte à 1 (message <code>%Inconsistent address and mask</code>).</li>
  <li><strong>Attribuer l'adresse réseau ou la diffusion à un équipement.</strong> En /26, <code>.64</code> et <code>.127</code> ne sont pas des adresses d'hôte, alors que <code>.100</code> ou <code>.120</code> le sont. Avec un masque autre que /24, une adresse se terminant par 0 ou par 255 peut être valide, et une adresse se terminant par 63 peut être interdite : seul le calcul le dit.</li>
  <li><strong>Ajouter le nombre magique dans le mauvais octet.</strong> Pour un /23, le bloc de 2 s'applique au troisième octet ; écrire <code>172.16.0.2</code> comme deuxième sous-réseau est une erreur classique.</li>
  <li><strong>Créer des sous-réseaux qui se chevauchent.</strong> <code>192.168.1.0/25</code> (de .0 à .127) et <code>192.168.1.64/26</code> (de .64 à .127) se recouvrent. Le routage devient imprévisible : la route la plus précise, ici le /26, l'emporte (voir m08-c01).</li>
  <li><strong>Confondre nombre de sous-réseaux et nombre de bits.</strong> 6 sous-réseaux demandent 3 bits (8 sous-réseaux), pas 6 bits.</li>
</ul>
<div class="callout warn"><strong>Piège fréquent</strong><p>Le réflexe « une adresse finissant par .0 est une adresse réseau, une adresse finissant par .255 est une diffusion » n'est vrai qu'en /24. En /23, <code>172.16.0.255</code> et <code>172.16.1.0</code> sont des hôtes valides. En /26, <code>192.168.10.63</code> est une diffusion. Ne jugez jamais une adresse sans son masque.</p></div>
<div class="callout cas"><strong>Cas réel</strong><p>Dans un entrepôt, le réseau des caméras de vidéosurveillance est <code>192.168.10.64/26</code>. Un installateur configure la dernière caméra en <code>192.168.10.127</code>, « la dernière adresse de la plage ». La caméra accepte la configuration, mais elle reste injoignable : <code>.127</code> est l'adresse de diffusion du sous-réseau. Le routeur considère les paquets qui lui sont destinés comme une diffusion dirigée (<em>directed broadcast</em>) et, comme tous les routeurs Cisco depuis IOS 12.0, refuse par défaut de les relayer. Le technicien appelé en renfort calcule la plage (<code>.65</code> à <code>.126</code>), réattribue <code>.126</code> à la caméra et ajoute la plage d'hôtes au tableau affiché dans la baie, pour que l'erreur ne se reproduise pas.</p></div>

<h2>11. Vérifier un découpage</h2>
<p>Un découpage se contrôle par quelques vérifications simples, à faire systématiquement avant de le publier :</p>
<ol>
  <li><strong>Le compte est bon.</strong> Nombre de sous-réseaux × taille de chaque sous-réseau = taille du réseau d'origine. Pour l'exemple 3 : 128 × 512 = 65 536 = 2<sup>16</sup>.</li>
  <li><strong>Le dernier sous-réseau se termine pile à la fin du bloc d'origine.</strong> La diffusion du 128<sup>e</sup> /23 est <code>172.16.255.255</code>, qui est aussi la diffusion de <code>172.16.0.0/16</code>. Si vous tombez « à côté », une erreur s'est glissée dans le nombre magique.</li>
  <li><strong>Chaque adresse de sous-réseau est alignée.</strong> Dans l'octet significatif, elle est un multiple du nombre magique, et tous les octets situés à sa droite valent 0.</li>
  <li><strong>Le contrôle binaire.</strong> Pour une ligne prise au hasard, écrivez l'octet significatif en binaire : les bits d'hôte doivent être tous à 0 (réseau) ou tous à 1 (diffusion).</li>
  <li><strong>Le besoin est couvert.</strong> Nombre de sous-réseaux suffisant, nombre d'hôtes suffisant, avec une marge raisonnable.</li>
</ol>

<h2>12. Les calculatrices : des outils de contrôle</h2>
<p>Une fois la méthode maîtrisée à la main, les calculatrices d'adresses vous font gagner du temps et sécurisent les plans importants. Elles ne remplacent pas la compréhension : un outil mal utilisé (mauvais préfixe saisi) donne un résultat faux avec assurance, et seul un technicien qui sait calculer repère l'incohérence.</p>
<h3>ipcalc</h3>
<p>Sur Debian et Ubuntu, le paquet <code>ipcalc</code> installe une calculatrice en ligne de commande. L'option <code>-b</code> masque l'affichage binaire, qui reste très instructif quand on l'omet.</p>
<pre><code class="lang-bash">sudo apt install ipcalc
ipcalc -b 192.168.10.77/26</code></pre>
<pre class="terminal">Address:   192.168.10.77
Netmask:   255.255.255.192 = 26
Wildcard:  0.0.0.63
=&gt;
Network:   192.168.10.64/26
HostMin:   192.168.10.65
HostMax:   192.168.10.126
Broadcast: 192.168.10.127
Hosts/Net: 62                    Class C, Private Internet</pre>
<p>Si l'on ajoute un second masque, <code>ipcalc</code> liste les sous-réseaux obtenus en passant de l'un à l'autre : c'est une vérification directe d'un découpage.</p>
<pre><code class="lang-bash">ipcalc -b 192.168.10.0/24 26</code></pre>
<pre class="terminal">[...]
Subnets after transition from /24 to /26

Netmask:   255.255.255.192 = 26
Wildcard:  0.0.0.63

 1.
Network:   192.168.10.0/26
HostMin:   192.168.10.1
HostMax:   192.168.10.62
Broadcast: 192.168.10.63
Hosts/Net: 62                    Class C, Private Internet
[...]
 4.
Network:   192.168.10.192/26
HostMin:   192.168.10.193
HostMax:   192.168.10.254
Broadcast: 192.168.10.255
Hosts/Net: 62                    Class C, Private Internet


Subnets:   4
Hosts:     248</pre>
<div class="callout info"><strong>À savoir</strong><p>Deux programmes différents portent le nom <code>ipcalc</code>. Sur Debian et Ubuntu, le paquet <code>ipcalc</code> fournit la version illustrée ici. Sur Red Hat Enterprise Linux, Rocky Linux ou Fedora, la commande <code>ipcalc</code> est un autre outil, aux options et à l'affichage différents (Debian le propose sous le nom de paquet <code>ipcalc-ng</code>). Consultez <code>ipcalc --help</code> avant de vous fier à une option.</p></div>
<h3>sipcalc</h3>
<p>Le paquet <code>sipcalc</code> présente les mêmes informations sous une autre forme, y compris l'adresse en décimal et en hexadécimal, et le masque générique utilisé par Cisco. Il traite aussi les adresses IPv6 (voir m06-c06).</p>
<pre><code class="lang-bash">sudo apt install sipcalc
sipcalc 192.168.10.77/26</code></pre>
<pre class="terminal">-[ipv4 : 192.168.10.77/26] - 0

[CIDR]
Host address            - 192.168.10.77
Host address (decimal)  - 3232238157
Host address (hex)      - C0A80A4D
Network address         - 192.168.10.64
Network mask            - 255.255.255.192
Network mask (bits)     - 26
Network mask (hex)      - FFFFFFC0
Broadcast address       - 192.168.10.127
Cisco wildcard          - 0.0.0.63
Addresses in network    - 64
Network range           - 192.168.10.64 - 192.168.10.127
Usable range            - 192.168.10.65 - 192.168.10.126

-</pre>
<h3>Sous Windows : une fonction PowerShell de contrôle</h3>
<p>Windows ne fournit pas de calculatrice d'adresses en ligne de commande. La courte fonction suivante, compatible Windows PowerShell 5.1 et PowerShell 7, calcule les mêmes valeurs. Elle convertit l'adresse en entier, retire le reste de la division par la taille du réseau pour obtenir l'adresse réseau, puis en déduit le reste. Le type <code>[ipaddress]</code> refuse d'office une adresse mal formée et <code>ValidateRange</code> un préfixe hors de 0 à 32.</p>
<pre><code class="lang-powershell">function Get-InfoReseau {
    param(
        [Parameter(Mandatory)][ipaddress]$Adresse,
        [Parameter(Mandatory)][ValidateRange(0, 32)][int]$Prefixe
    )
    $octets = $Adresse.GetAddressBytes()
    [Array]::Reverse($octets)
    $ip     = [uint64][BitConverter]::ToUInt32($octets, 0)
    $taille = [uint64][math]::Pow(2, 32 - $Prefixe)
    $reseau = $ip - ($ip % $taille)
    $versIp = { param([uint64]$n) $b = [BitConverter]::GetBytes([uint32]$n); [Array]::Reverse($b); ([ipaddress]$b).ToString() }
    [pscustomobject]@{
        Reseau    = "$(&amp; $versIp $reseau)/$Prefixe"
        Premier   = &amp; $versIp ($reseau + 1)
        Dernier   = &amp; $versIp ($reseau + $taille - 2)
        Diffusion = &amp; $versIp ($reseau + $taille - 1)
        Hotes     = [math]::Max([int64]$taille - 2, 0)
    }
}
Get-InfoReseau -Adresse 10.10.20.77 -Prefixe 27</code></pre>
<pre class="terminal">Reseau    : 10.10.20.64/27
Premier   : 10.10.20.65
Dernier   : 10.10.20.94
Diffusion : 10.10.20.95
Hotes     : 30</pre>
<p>La fonction ne traite pas les cas particuliers /31 et /32 (voir m06-c02) : pour eux, elle affiche 0 hôte et des valeurs de premier et dernier hôte sans signification.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Prenez l'habitude de calculer d'abord à la main, puis de contrôler avec l'outil. Si les deux résultats diffèrent, ne supposez pas que l'outil a raison : vérifiez d'abord ce que vous lui avez donné (préfixe, adresse). Sous Linux, <code>ip a</code> affiche aussi, après <code>brd</code>, la diffusion calculée par le noyau : un contrôle gratuit d'une configuration en place.</p></div>
<div class="callout cas"><strong>Cas réel</strong><p>Une PME de négoce utilise <code>192.168.1.0/24</code> au bureau, l'adressage par défaut de nombreuses box. Elle met en place un VPN pour le télétravail : chez la moitié des salariés, rien ne fonctionne. Leurs box domestiques utilisent, elles aussi, <code>192.168.1.0/24</code> : pour le poste, le serveur de fichiers <code>192.168.1.20</code> est sur le réseau local de la maison, et les paquets ne partent jamais dans le tunnel. L'entreprise a dû renuméroter son réseau dans un bloc peu courant, <code>10.42.0.0/16</code>, découpé en /24 par service. Choisir un bloc privé original et le découper proprement dès le départ évite ce type de conflit ; c'est l'une des raisons pour lesquelles Transports Durand utilise <code>10.10.0.0/16</code> et <code>10.20.0.0/16</code> plutôt que <code>192.168.0.0/24</code> ou <code>192.168.1.0/24</code>.</p></div>

<h2>Conclusion</h2>
<p>Découper un réseau, c'est emprunter des bits à la partie hôte pour numéroter des sous-réseaux : s bits empruntés donnent 2<sup>s</sup> sous-réseaux, h bits restants donnent 2<sup>h</sup> − 2 hôtes chacun. La méthode du nombre magique (256 moins la valeur du masque dans l'octet significatif) permet de lister tous les sous-réseaux par simples additions, quel que soit l'octet concerné. Un découpage se présente dans un tableau trié et se vérifie : le compte des adresses, l'alignement de chaque sous-réseau, la fin du dernier bloc. Les calculatrices comme <code>ipcalc</code> et <code>sipcalc</code> servent à contrôler, pas à comprendre. Le chapitre m06-c04 lève la dernière contrainte de ce chapitre, la taille identique de tous les sous-réseaux, avec le VLSM.</p>
`,
  resume: [
    "Découper un réseau limite les domaines de diffusion, permet de filtrer entre sous-réseaux, organise l'adressage et adapte la taille au besoin.",
    "Découper revient à allonger le préfixe en empruntant s bits à la partie hôte : 2^s sous-réseaux de 2^h - 2 hôtes chacun.",
    "Pour N sous-réseaux, prendre le plus petit s tel que 2^s >= N ; pour H hôtes, le plus petit h tel que 2^h - 2 >= H.",
    "Nombre magique = 256 - valeur du masque dans l'octet significatif ; les sous-réseaux commencent aux multiples de ce nombre.",
    "Diffusion d'un sous-réseau = adresse du sous-réseau suivant - 1 ; plage d'hôtes = réseau + 1 à diffusion - 1.",
    "Le n-ième sous-réseau commence à (n - 1) x nombre magique dans l'octet significatif.",
    "Le sous-réseau zéro est utilisable : la règle 2^s - 2 pour les sous-réseaux est obsolète.",
    "Une adresse en .0 ou en .255 n'est réservée qu'en fonction du masque : seul le calcul dit si une adresse est un hôte.",
    "Un découpage se vérifie : total des adresses, alignement, fin du dernier sous-réseau sur la fin du bloc, contrôle binaire.",
    "ipcalc, sipcalc ou une fonction PowerShell contrôlent un calcul ; ils ne dispensent pas de savoir le faire à la main."
  ],
  glossaire: [
    { terme: "Découpage en sous-réseaux", definition: "Subnetting : division d'un bloc d'adresses en plusieurs réseaux plus petits, en allongeant le préfixe." },
    { terme: "Bits empruntés", definition: "Bits pris à la partie hôte pour numéroter les sous-réseaux ; s bits empruntés donnent 2^s sous-réseaux." },
    { terme: "Nombre magique", definition: "Taille de bloc dans l'octet significatif, égale à 256 moins la valeur du masque dans cet octet ; écart entre deux sous-réseaux consécutifs." },
    { terme: "Octet significatif", definition: "Octet du masque qui n'est ni 255 ni 0, dans lequel les sous-réseaux se succèdent." },
    { terme: "Sous-réseau zéro", definition: "Premier sous-réseau d'un découpage, dont les bits empruntés sont tous à 0 ; autrefois évité, il est aujourd'hui utilisé normalement." },
    { terme: "Tableau des sous-réseaux", definition: "Document qui liste, pour chaque sous-réseau, son usage, son adresse, son masque, sa plage d'hôtes, sa diffusion et sa passerelle." },
    { terme: "Chevauchement", definition: "Situation où deux sous-réseaux déclarés partagent des adresses ; elle rend le routage imprévisible." },
    { terme: "Diffusion dirigée", definition: "Directed broadcast : paquet adressé à la diffusion d'un réseau distant ; les routeurs refusent par défaut de le relayer." },
    { terme: "Domaine de diffusion", definition: "Ensemble des machines qui reçoivent une même diffusion ; un routeur le délimite, chaque sous-réseau en forme un." },
    { terme: "ipcalc", definition: "Calculatrice d'adresses IPv4 en ligne de commande ; sur Debian, elle affiche réseau, plage, diffusion et sait lister les sous-réseaux d'un découpage." },
    { terme: "sipcalc", definition: "Calculatrice d'adresses IPv4 et IPv6 en ligne de commande, qui affiche aussi le masque générique et les formes décimale et hexadécimale." }
  ],
  videos: [
    { type: "recherche", titre: "découpage en sous-réseaux méthode nombre magique", detail: "Démonstrations de la méthode du bloc sur des /24 et des /16." },
    { type: "recherche", titre: "subnetting exercice corrigé emprunt de bits", detail: "Exercices corrigés pas à pas : nombre de bits, nouveau masque, tableau des sous-réseaux." },
    { type: "chaine", titre: "Formip", detail: "Rechercher ses vidéos sur le subnetting et la préparation au CCNA en français." },
    { type: "chaine", titre: "IT-Connect", detail: "Articles et vidéos sur l'adressage IP, les sous-réseaux et les VLAN en entreprise." },
    { type: "recherche", titre: "ipcalc linux calcul sous-réseau", detail: "Utilisation d'ipcalc pour contrôler un découpage." }
  ]
});

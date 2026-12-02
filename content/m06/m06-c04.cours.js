COURSE.registerChapter({
  id: "m06-c04",
  objectifs: [
    "Expliquer pourquoi des sous-réseaux de même taille ne conviennent pas à tous les besoins et ce qu'apporte le VLSM",
    "Construire un adressage VLSM en traitant les besoins du plus grand au plus petit, sans chevauchement",
    "Calculer la route résumée (agrégation) d'un ensemble de réseaux contigus et repérer un résumé trop large",
    "Rédiger un plan d'adressage documenté : sous-réseaux, passerelles, plages DHCP, réservations, adresses statiques",
    "Expliquer et justifier le plan d'adressage de Transports Durand",
    "Prévoir la croissance d'un réseau en réservant de la marge à chaque niveau du plan"
  ],
  prerequis: [
    "Chapitre m06-c02 : masque, notation CIDR, adresse réseau et diffusion",
    "Chapitre m06-c03 : découpage en sous-réseaux et méthode du nombre magique",
    "Notion de VLAN et de passerelle par défaut (m06-c02, section 4)"
  ],
  cours: `
<h2>Introduction : du découpage au plan d'adressage</h2>
<p>Au chapitre m06-c03, vous avez découpé des réseaux en sous-réseaux de taille identique. Dans la réalité, les besoins sont rarement identiques : un service de production compte cent postes, la salle serveurs une dizaine de machines, une liaison entre deux routeurs exactement deux adresses. Le <strong>VLSM</strong> (<em>Variable Length Subnet Masking</em>, masques de longueur variable) consiste à donner à chaque sous-réseau la taille qui lui convient, à l'intérieur d'un même bloc d'adresses.</p>
<p>Ce chapitre présente la méthode VLSM sur un exemple complet, puis l'opération inverse, le <strong>résumé de routes</strong>, qui permet de désigner plusieurs réseaux par une seule entrée. Il montre enfin comment on passe de calculs justes à un <strong>plan d'adressage</strong> utilisable par toute une équipe : un document qui fixe pour chaque réseau sa passerelle, ses plages dynamiques, ses adresses fixes et sa marge de croissance. Le plan de Transports Durand sert de fil conducteur ; vous le retrouverez dans tous les modules suivants.</p>

<h2>1. Les limites du découpage à taille fixe</h2>
<p>Une coopérative agricole fictive, les Vergers du Grésivaudan, dispose du bloc <code>192.168.100.0/24</code> pour son site principal. Ses besoins sont les suivants :</p>
<table>
  <thead><tr><th>Réseau</th><th>Hôtes nécessaires</th></tr></thead>
  <tbody>
    <tr><td>Production (atelier de conditionnement)</td><td>100</td></tr>
    <tr><td>Bureaux</td><td>50</td></tr>
    <tr><td>Wi-Fi des employés</td><td>25</td></tr>
    <tr><td>Serveurs</td><td>10</td></tr>
    <tr><td>Liaison A vers l'entrepôt (deux routeurs)</td><td>2</td></tr>
    <tr><td>Liaison B vers le pare-feu</td><td>2</td></tr>
  </tbody>
</table>
<p>Avec la méthode du chapitre m06-c03, il faut choisir une taille unique. Pour loger 100 hôtes, il faut un /25 : on n'obtient que <strong>deux</strong> sous-réseaux, alors qu'il en faut six. Pour obtenir six sous-réseaux, il faut un /27 : chacun n'offre que 30 hôtes, ce qui ne suffit ni à la production ni aux bureaux. Le découpage à taille fixe est impossible. Pourtant, le total des besoins tient largement dans 256 adresses. La solution est de mélanger les tailles.</p>

<h2>2. Le principe du VLSM</h2>
<h3>Découper un sous-réseau déjà découpé</h3>
<p>Le VLSM repose sur une idée simple : <strong>un sous-réseau peut lui-même être redécoupé</strong>. On coupe le /24 en deux /25 ; on garde le premier pour la production et l'on recoupe le second en deux /26 ; on garde le premier /26 pour les bureaux et l'on recoupe le second, et ainsi de suite. Chaque réseau reçoit exactement le préfixe dont il a besoin.</p>
<p>Le VLSM n'est possible qu'avec des protocoles et des équipements qui transportent le masque avec chaque réseau : c'est le cas de tout ce qui est actuel (routage statique, OSPF, configuration des hôtes). Les anciens protocoles de routage dits « par classe », comme RIP version 1, ne le permettaient pas ; ils sont obsolètes.</p>
<h3>La règle d'or : du plus grand au plus petit</h3>
<p>Un sous-réseau doit toujours commencer à un multiple de sa propre taille (son adresse réseau doit avoir tous ses bits d'hôte à 0, voir m06-c03). Si l'on attribue les réseaux <strong>du plus grand au plus petit</strong>, cette condition est remplie automatiquement : chaque bloc se termine sur un multiple de la taille du bloc suivant, puisque toutes les tailles sont des puissances de 2 décroissantes. Les blocs s'enchaînent sans trou et l'espace libre reste groupé à la fin, en un seul bloc réutilisable.</p>

<h2>3. La méthode VLSM</h2>
<ol>
  <li><strong>Lister les besoins</strong> en hôtes de chaque réseau, en ajoutant la passerelle et une marge de croissance.</li>
  <li><strong>Trier</strong> les besoins du plus grand au plus petit.</li>
  <li>Pour chaque besoin, <strong>calculer le préfixe</strong> : le plus petit h tel que 2<sup>h</sup> − 2 ≥ besoin, puis préfixe = 32 − h.</li>
  <li><strong>Attribuer</strong> le premier réseau à l'adresse de début du bloc.</li>
  <li><strong>Avancer</strong> : l'adresse suivante disponible est la diffusion du réseau précédent + 1. Y placer le réseau suivant de la liste.</li>
  <li><strong>Contrôler</strong> l'alignement de chaque réseau et noter l'espace restant comme réserve.</li>
</ol>

<h2>4. Exemple complet : les Vergers du Grésivaudan</h2>
<h3>Calcul des préfixes</h3>
<table>
  <thead><tr><th>Réseau</th><th>Hôtes</th><th>Bits d'hôte</th><th>Préfixe</th><th>Masque</th><th>Taille</th><th>Hôtes offerts</th></tr></thead>
  <tbody>
    <tr><td>Production</td><td>100</td><td>7 (2<sup>7</sup> − 2 = 126)</td><td>/25</td><td>255.255.255.128</td><td>128</td><td>126</td></tr>
    <tr><td>Bureaux</td><td>50</td><td>6 (2<sup>6</sup> − 2 = 62)</td><td>/26</td><td>255.255.255.192</td><td>64</td><td>62</td></tr>
    <tr><td>Wi-Fi</td><td>25</td><td>5 (2<sup>5</sup> − 2 = 30)</td><td>/27</td><td>255.255.255.224</td><td>32</td><td>30</td></tr>
    <tr><td>Serveurs</td><td>10</td><td>4 (2<sup>4</sup> − 2 = 14)</td><td>/28</td><td>255.255.255.240</td><td>16</td><td>14</td></tr>
    <tr><td>Liaison A</td><td>2</td><td>2 (2<sup>2</sup> − 2 = 2)</td><td>/30</td><td>255.255.255.252</td><td>4</td><td>2</td></tr>
    <tr><td>Liaison B</td><td>2</td><td>2</td><td>/30</td><td>255.255.255.252</td><td>4</td><td>2</td></tr>
  </tbody>
</table>
<p>Total consommé : 128 + 64 + 32 + 16 + 4 + 4 = 248 adresses sur 256. Il restera 8 adresses.</p>
<h3>Attribution pas à pas</h3>
<ol>
  <li>Production, /25, au début du bloc : <code>192.168.100.0/25</code>, diffusion <code>.127</code>. Adresse suivante : <code>.128</code>.</li>
  <li>Bureaux, /26, en <code>.128</code> (128 est bien un multiple de 64) : <code>192.168.100.128/26</code>, diffusion <code>.191</code>. Suivante : <code>.192</code>.</li>
  <li>Wi-Fi, /27, en <code>.192</code> (multiple de 32) : <code>192.168.100.192/27</code>, diffusion <code>.223</code>. Suivante : <code>.224</code>.</li>
  <li>Serveurs, /28, en <code>.224</code> (multiple de 16) : <code>192.168.100.224/28</code>, diffusion <code>.239</code>. Suivante : <code>.240</code>.</li>
  <li>Liaison A, /30, en <code>.240</code> : <code>192.168.100.240/30</code>, diffusion <code>.243</code>. Suivante : <code>.244</code>.</li>
  <li>Liaison B, /30, en <code>.244</code> : <code>192.168.100.244/30</code>, diffusion <code>.247</code>. Suivante : <code>.248</code>.</li>
  <li>Réserve : de <code>.248</code> à <code>.255</code>, soit un bloc <code>192.168.100.248/29</code> intact, utilisable plus tard pour deux nouvelles liaisons /30 ou un petit réseau de 6 hôtes.</li>
</ol>
<h3>La vérification en binaire</h3>
<p>Sur le dernier octet, la barre sépare la partie réseau (préfixe propre à chaque ligne) de la partie hôte. Tous les bits à droite de la barre sont à 0 : chaque adresse réseau est correctement alignée.</p>
<pre class="schema">
 Réseau        Préfixe   Dernier octet   Adresses
 Production      /25       0|0000000     .0   à .127
 Bureaux         /26       10|000000     .128 à .191
 Wi-Fi           /27       110|00000     .192 à .223
 Serveurs        /28       1110|0000     .224 à .239
 Liaison A       /30       111100|00     .240 à .243
 Liaison B       /30       111101|00     .244 à .247
 Réserve         /29       11111|000     .248 à .255
</pre>
<h3>Le tableau final</h3>
<table>
  <thead><tr><th>Réseau</th><th>Adresse</th><th>Masque</th><th>Plage d'hôtes</th><th>Diffusion</th></tr></thead>
  <tbody>
    <tr><td>Production</td><td>192.168.100.0/25</td><td>255.255.255.128</td><td>.1 à .126</td><td>.127</td></tr>
    <tr><td>Bureaux</td><td>192.168.100.128/26</td><td>255.255.255.192</td><td>.129 à .190</td><td>.191</td></tr>
    <tr><td>Wi-Fi</td><td>192.168.100.192/27</td><td>255.255.255.224</td><td>.193 à .222</td><td>.223</td></tr>
    <tr><td>Serveurs</td><td>192.168.100.224/28</td><td>255.255.255.240</td><td>.225 à .238</td><td>.239</td></tr>
    <tr><td>Liaison A</td><td>192.168.100.240/30</td><td>255.255.255.252</td><td>.241 et .242</td><td>.243</td></tr>
    <tr><td>Liaison B</td><td>192.168.100.244/30</td><td>255.255.255.252</td><td>.245 et .246</td><td>.247</td></tr>
    <tr><td>Réserve</td><td>192.168.100.248/29</td><td>255.255.255.248</td><td>libre</td><td>.255</td></tr>
  </tbody>
</table>
<figure class="schema">
  <svg viewBox="0 0 640 190" role="img" aria-label="Répartition VLSM du bloc 192.168.100.0/24 : un /25, un /26, un /27, un /28, deux /30 et une réserve /29">
    <text class="s-title" x="320" y="22" text-anchor="middle">192.168.100.0/24 découpé en VLSM</text>
    <rect class="s-ok" x="20" y="40" width="300" height="60" rx="4"/>
    <text class="s-text" x="170" y="66" text-anchor="middle">Production /25</text>
    <text class="s-small" x="170" y="86" text-anchor="middle">.0 à .127 (126 hôtes)</text>
    <rect class="s-accent" x="320" y="40" width="150" height="60" rx="4"/>
    <text class="s-text" x="395" y="66" text-anchor="middle">Bureaux /26</text>
    <text class="s-small" x="395" y="86" text-anchor="middle">.128 à .191</text>
    <rect class="s-ok" x="470" y="40" width="75" height="60" rx="4"/>
    <text class="s-text" x="507" y="66" text-anchor="middle">Wi-Fi</text>
    <text class="s-small" x="507" y="86" text-anchor="middle">/27</text>
    <rect class="s-accent" x="545" y="40" width="38" height="60" rx="4"/>
    <text class="s-small" x="564" y="74" text-anchor="middle">/28</text>
    <rect class="s-warm" x="583" y="40" width="9" height="60" rx="1"/>
    <rect class="s-warm" x="592" y="40" width="9" height="60" rx="1"/>
    <rect class="s-box" x="601" y="40" width="19" height="60" rx="2"/>
    <path class="s-line" d="M592 100 L540 130 M610 100 L610 160"/>
    <text class="s-small" x="540" y="146" text-anchor="middle">2 liaisons /30</text>
    <text class="s-small" x="540" y="162" text-anchor="middle">.240 et .244</text>
    <text class="s-small" x="620" y="178" text-anchor="end">réserve /29 : .248 à .255</text>
    <text class="s-small" x="170" y="130" text-anchor="middle">la moitié du bloc</text>
    <text class="s-small" x="395" y="130" text-anchor="middle">un quart</text>
  </svg>
  <figcaption>Attribués du plus grand au plus petit, les réseaux s'enchaînent sans trou ; l'espace libre reste groupé en fin de bloc.</figcaption>
</figure>
<div class="callout warn"><strong>Piège fréquent</strong><p>Si l'on attribue dans le désordre, l'alignement n'est plus garanti. Un technicien place les serveurs (/28) en <code>192.168.100.0</code>, de .0 à .15, puis le Wi-Fi (/27) « juste après », en <code>.16</code>. Or 16 n'est pas un multiple de 32 : <code>192.168.100.16/27</code> n'est pas une adresse de réseau, et le /27 qui contient <code>.16</code> est <code>192.168.100.0/27</code>, qui recouvre déjà les serveurs. Un routeur Cisco signale le recouvrement (message « overlaps with ») si l'on configure ces deux réseaux sur deux de ses interfaces, mais un tableur, un serveur DHCP ou un pare-feu peut l'accepter sans rien dire. Triez toujours les besoins avant d'attribuer.</p></div>

<h2>5. L'agrégation de routes</h2>
<h3>Le principe</h3>
<p>L'agrégation (ou <strong>résumé de routes</strong>, <em>route summarization</em>, ou encore <em>supernetting</em>) est l'opération inverse du découpage : on désigne plusieurs réseaux contigus par un seul préfixe plus court. Un routeur qui doit joindre quatre réseaux /24 situés derrière le même voisin peut se contenter d'une seule route au lieu de quatre. Les tables de routage sont plus courtes, la configuration plus simple, et l'ajout d'un nouveau réseau dans le bloc ne demande aucune modification ailleurs. Internet entier ne fonctionne que grâce à l'agrégation : sans elle, les routeurs des opérateurs devraient connaître chaque réseau de chaque entreprise.</p>
<h3>La méthode des bits communs</h3>
<ol>
  <li>Écrire les adresses réseau en binaire, au moins l'octet où elles diffèrent.</li>
  <li>Compter les bits identiques en partant de la gauche : c'est la longueur du préfixe résumé.</li>
  <li>Garder ces bits communs et mettre tous les autres à 0 : c'est l'adresse du résumé.</li>
  <li>Vérifier que le résumé ne couvre <strong>que</strong> les réseaux voulus (ou des adresses inutilisées dont on est sûr).</li>
</ol>
<p>Exemple : les réseaux <code>172.16.0.0/24</code>, <code>172.16.1.0/24</code>, <code>172.16.2.0/24</code> et <code>172.16.3.0/24</code>.</p>
<pre class="schema">
 172.16.0.0    10101100.00010000.000000|00.00000000
 172.16.1.0    10101100.00010000.000000|01.00000000
 172.16.2.0    10101100.00010000.000000|10.00000000
 172.16.3.0    10101100.00010000.000000|11.00000000
               &lt;--- 22 bits communs --&gt;

 Résumé : 172.16.0.0/22  (255.255.252.0), de 172.16.0.0 à 172.16.3.255
</pre>
<p>Les 22 premiers bits sont identiques : le résumé est <code>172.16.0.0/22</code>. Il couvre exactement les quatre /24, ni plus ni moins. Autre exemple pris chez Transports Durand : les deux /30 <code>10.255.0.0/30</code> (liaison inter-sites) et <code>10.255.0.4/30</code> (transit vers le pare-feu) se résument en <code>10.255.0.0/29</code>, de <code>10.255.0.0</code> à <code>10.255.0.7</code>.</p>
<h3>Le piège du résumé trop large</h3>
<p>Un résumé n'est exact que si les réseaux forment un bloc aligné sur une puissance de 2. Prenons <code>192.168.5.0/24</code>, <code>192.168.6.0/24</code>, <code>192.168.7.0/24</code> et <code>192.168.8.0/24</code> :</p>
<pre class="schema">
 192.168.5.0   11000000.10101000.0000|0101.00000000
 192.168.6.0   11000000.10101000.0000|0110.00000000
 192.168.7.0   11000000.10101000.0000|0111.00000000
 192.168.8.0   11000000.10101000.0000|1000.00000000
               &lt;- 20 bits communs --&gt;

 Résumé exact le plus court : 192.168.0.0/20, de 192.168.0.0 à 192.168.15.255
</pre>
<p>Le passage de 7 (<code>0111</code>) à 8 (<code>1000</code>) change quatre bits d'un coup : les bits communs ne sont plus que 20, et le résumé <code>192.168.0.0/20</code> couvre seize réseaux /24 alors qu'il n'en faut que quatre. Si les réseaux <code>192.168.0.0/24</code> à <code>192.168.4.0/24</code> ou <code>192.168.9.0/24</code> à <code>192.168.15.0/24</code> existent ailleurs, une partie du trafic sera envoyée au mauvais endroit. La solution exacte demande ici trois routes : <code>192.168.5.0/24</code>, <code>192.168.6.0/23</code> et <code>192.168.8.0/24</code>. La leçon vaut pour la conception : <strong>attribuez les réseaux d'un même site dans un bloc aligné</strong>, pour qu'un seul préfixe les résume.</p>
<h3>L'agrégation chez Transports Durand</h3>
<p>Le plan de Transports Durand a été pensé pour l'agrégation : chaque site possède son propre /16. Le routeur du siège RT-SIE-01 n'a besoin que d'une route <code>10.20.0.0/16</code> vers RT-GRE-01 pour joindre tous les réseaux, présents et futurs, de l'agence (c'est la route statique étudiée en m08-c01). Le routeur de l'agence peut de même désigner tout le siège par <code>10.10.0.0/16</code>. Côté pare-feu, une seule route <code>10.0.0.0/8</code> vers RT-SIE-01 couvre tous les réseaux internes, sièges, agences et liaisons comprises.</p>
<p>Remarquez que les cinq VLAN actuels du siège (de <code>10.10.10.0</code> à <code>10.10.99.0</code>) auraient pour plus court résumé <code>10.10.0.0/17</code>, résumé trop large (128 /24 couverts pour 5 utilisés) ; on annonce pourtant le /16 entier, car c'est le bloc <strong>réservé</strong> au siège. Un futur VLAN 150 (<code>10.10.150.0/24</code>) sera couvert sans toucher aux routes. Les deux sites ensemble se résument en <code>10.0.0.0/11</code> (bits communs : <code>00001010.000</code>), qui couvre <code>10.0.0.0</code> à <code>10.31.255.255</code>.</p>

<h2>6. Le plan d'adressage documenté</h2>
<h3>Ce que contient un plan d'adressage</h3>
<p>Un plan d'adressage est bien plus qu'une liste de sous-réseaux. C'est le document de référence qui dit, pour chaque réseau :</p>
<ul>
  <li>son <strong>identité</strong> : site, numéro et nom de VLAN, usage ;</li>
  <li>son <strong>adressage</strong> : adresse réseau, préfixe, masque décimal, diffusion ;</li>
  <li>sa <strong>passerelle</strong> : adresse fixe et convention unique pour tout le réseau de l'entreprise ;</li>
  <li>son <strong>découpage interne</strong> : plages réservées aux adresses statiques, plage distribuée par DHCP, réservations DHCP ;</li>
  <li>son <strong>taux de remplissage</strong> et sa marge.</li>
</ul>
<p>Un plan s'accompagne d'un <strong>registre des adresses fixes</strong> (souvent appelé IPAM, <em>IP Address Management</em>) qui liste, adresse par adresse, l'équipement qui l'occupe. Une simple feuille de calcul tenue à jour suffit dans une PME ; des outils libres comme phpIPAM ou NetBox l'automatisent dans les structures plus grandes. Le registre est consulté <strong>avant</strong> toute attribution : c'est la seule protection contre les conflits d'adresses.</p>
<h3>Les conventions à fixer</h3>
<ul>
  <li><strong>La passerelle à une position fixe.</strong> Transports Durand place la passerelle de chaque VLAN en <code>.254</code>, d'autres organisations choisissent <code>.1</code>. Le choix importe peu, la constance est essentielle : un technicien doit pouvoir deviner la passerelle de n'importe quel réseau sans consulter de document.</li>
  <li><strong>Des plages par type d'équipement.</strong> Serveurs et équipements réseau en adresses statiques, dans une plage basse ; postes en DHCP, dans une plage centrale ; marge libre entre les deux.</li>
  <li><strong>Les serveurs et équipements d'infrastructure en statique.</strong> Un contrôleur de domaine, un serveur DNS, un serveur DHCP, un commutateur administrable ne doivent pas dépendre d'un serveur DHCP pour obtenir leur adresse.</li>
  <li><strong>Les réservations DHCP pour les équipements qui doivent garder une adresse stable sans configuration manuelle</strong> : imprimantes, copieurs, bornes Wi-Fi, parfois les postes d'administration. Le serveur DHCP associe une adresse précise à l'adresse MAC de l'équipement (mise en œuvre en m09-c05). On les place hors de la plage dynamique, pour qu'une réservation ne puisse jamais être distribuée à une autre machine.</li>
</ul>
<div class="callout cas"><strong>Cas réel</strong><p>Dans un cabinet médical, le prestataire a fixé l'imprimante de l'accueil en <code>192.168.1.50</code>, sans rien noter. Le serveur DHCP de la box distribue la plage <code>192.168.1.20</code> à <code>192.168.1.200</code>. Un vendredi soir, l'imprimante étant éteinte, un portable reçoit <code>.50</code>. Le lundi, l'imprimante redémarre : deux machines portent la même adresse, l'impression échoue une fois sur deux et le portable perd régulièrement le réseau. La correction prend cinq minutes : réduire la plage DHCP à <code>.100</code>-<code>.200</code>, laisser les adresses basses aux équipements fixes et créer un tableau partagé des adresses attribuées. Sans plan documenté, ce type de panne revient à chaque intervention d'un nouveau prestataire.</p></div>

<h2>7. Le plan de Transports Durand expliqué</h2>
<h3>Vue d'ensemble</h3>
<pre class="schema">
 10.0.0.0/8 : tout l'adressage interne de Transports Durand
 |
 +-- 10.10.0.0/16   Siège de Lyon (40 personnes)
 |     +-- 10.10.10.0/24   VLAN 10 SERVEURS        passerelle 10.10.10.254
 |     +-- 10.10.20.0/24   VLAN 20 UTILISATEURS    passerelle 10.10.20.254
 |     +-- 10.10.30.0/24   VLAN 30 VOIP            passerelle 10.10.30.254
 |     +-- 10.10.40.0/24   VLAN 40 WIFI-INVITES    passerelle 10.10.40.254
 |     +-- 10.10.99.0/24   VLAN 99 ADMIN           passerelle 10.10.99.254
 |
 +-- 10.20.0.0/16   Agence de Grenoble (10 personnes)
 |     +-- 10.20.20.0/24   VLAN 20 utilisateurs    passerelle 10.20.20.254
 |
 +-- 10.255.0.0/16  Infrastructure (liaisons entre équipements)
       +-- 10.255.0.0/30   Liaison inter-sites     RT-SIE-01 .1 / RT-GRE-01 .2
       +-- 10.255.0.4/30   Transit vers le pare-feu RT-SIE-01 .5 / FW-SIE-01 .6

 Hors de 10.0.0.0/8 :
   172.16.50.0/24   DMZ (SRV-WEB01 en .10, voir m13-c03)
   203.0.113.10     adresse publique du siège (NAT, voir m06-c05)
</pre>
<h3>Les choix et leurs justifications</h3>
<ul>
  <li><strong>Un /16 par site.</strong> Le premier niveau du plan est le site : le deuxième octet indique où se trouve une machine (10 pour Lyon, 20 pour Grenoble). Chaque site se résume par une seule route, et chaque site dispose de 256 sous-réseaux /24 possibles, bien plus que nécessaire. Les numéros intermédiaires (<code>10.11</code> à <code>10.19</code>, <code>10.21</code> et au-delà) restent libres pour de futurs sites.</li>
  <li><strong>Des /24 pour les VLAN, avec le numéro de VLAN en troisième octet.</strong> Ce n'est pas un découpage VLSM optimal : le VLAN SERVEURS, avec ses six serveurs, n'aurait besoin que d'un /28. Mais dans l'espace privé <code>10.0.0.0/8</code>, les adresses sont abondantes, et la lisibilité vaut plus que l'économie. Un technicien qui lit <code>10.10.30.17</code> sait immédiatement qu'il s'agit d'un téléphone du siège, sur le VLAN 30. Les calculs sont triviaux (masque <code>255.255.255.0</code> partout), ce qui réduit le risque d'erreur de saisie.</li>
  <li><strong>La passerelle en .254.</strong> Elle est portée par les sous-interfaces de RT-SIE-01 au siège (voir m08-c01 et m08-c03) et par RT-GRE-01 à l'agence. Les adresses basses restent disponibles pour les équipements fixes.</li>
  <li><strong>Un bloc dédié à l'infrastructure.</strong> Les liaisons entre équipements sont regroupées dans <code>10.255.0.0/16</code>, découpé en /30 (voir m06-c03). Elles sont ainsi faciles à repérer dans une table de routage et à exclure ou inclure dans une règle de filtrage. C'est là que le VLSM s'exprime : des /24 pour les utilisateurs, des /30 pour les liaisons.</li>
  <li><strong>Une DMZ dans un autre bloc privé.</strong> En plaçant la DMZ dans <code>172.16.0.0/12</code>, hors de <code>10.0.0.0/8</code>, on évite qu'une règle ou une route qui vise « tout l'interne » (<code>10.0.0.0/8</code>) inclue par mégarde les serveurs exposés à Internet.</li>
  <li><strong>Un bloc privé peu courant.</strong> <code>10.10.0.0/16</code> et <code>10.20.0.0/16</code> évitent les conflits avec les box domestiques (<code>192.168.0.0/24</code>, <code>192.168.1.0/24</code>) des télétravailleurs connectés par VPN (voir le cas réel du chapitre m06-c03).</li>
</ul>
<h3>Le détail des plages au siège</h3>
<p>Les conventions internes à chaque VLAN complètent le plan. Celles du VLAN 20 découlent du référentiel ; celles des autres VLAN sont les choix retenus pour la suite du parcours.</p>
<table>
  <thead><tr><th>VLAN</th><th>Adresses statiques et réservations</th><th>Plage DHCP</th><th>Passerelle</th><th>Remarques</th></tr></thead>
  <tbody>
    <tr><td>10 SERVEURS</td><td>.10 à .99 : SRV-DC01 .10, SRV-DC02 .11, SRV-FIC01 .20, SRV-LNX01 .30, SRV-SUP01 .40, SRV-SAV01 .50</td><td>aucune</td><td>.254</td><td>Tous les serveurs en statique ; espacement par dizaines pour regrouper les rôles</td></tr>
    <tr><td>20 UTILISATEURS</td><td>.1 à .99 : imprimantes, copieurs, réservations</td><td>.100 à .200, bail de 8 jours</td><td>.254</td><td>101 adresses dynamiques pour 40 postes, portables et smartphones professionnels compris ; .201 à .253 en réserve</td></tr>
    <tr><td>30 VOIP</td><td>.1 à .99 : passerelle téléphonique, équipements fixes</td><td>.100 à .200</td><td>.254</td><td>Les téléphones IP obtiennent leur adresse par DHCP</td></tr>
    <tr><td>40 WIFI-INVITES</td><td>.1 à .9 : bornes Wi-Fi</td><td>.10 à .250, bail court (quelques heures)</td><td>.254</td><td>Les visiteurs se succèdent : un bail long épuiserait la plage</td></tr>
    <tr><td>99 ADMIN</td><td>.1 à .9 : interfaces d'administration des équipements réseau ; .10 à .19 : hyperviseur SRV-HV01 (.10) et postes d'administration ; .20 à .29 : cartes de gestion des serveurs (BMC)</td><td>aucune</td><td>.254</td><td>Tout est statique et inscrit au registre des adresses</td></tr>
  </tbody>
</table>
<p>Le serveur DHCP du siège est <code>SRV-DC01</code> (<code>10.10.10.10</code>) ; les postes des autres VLAN l'atteignent grâce à un relais DHCP configuré sur le routeur (voir m09-c05). L'agence de Grenoble applique les mêmes conventions dans <code>10.20.20.0/24</code>, avec sa passerelle en <code>10.20.20.254</code>.</p>
<figure class="schema">
  <svg viewBox="0 0 640 190" role="img" aria-label="Découpage interne du VLAN 20 du siège : adresses statiques de .1 à .99, plage DHCP de .100 à .200, réserve de .201 à .253, passerelle en .254">
    <text class="s-title" x="320" y="22" text-anchor="middle">VLAN 20 UTILISATEURS : 10.10.20.0/24</text>
    <rect class="s-accent" x="20" y="40" width="230" height="60" rx="4"/>
    <text class="s-text" x="135" y="66" text-anchor="middle">.1 à .99</text>
    <text class="s-small" x="135" y="86" text-anchor="middle">statiques et réservations</text>
    <rect class="s-ok" x="250" y="40" width="235" height="60" rx="4"/>
    <text class="s-text" x="367" y="66" text-anchor="middle">.100 à .200</text>
    <text class="s-small" x="367" y="86" text-anchor="middle">plage DHCP, bail 8 jours</text>
    <rect class="s-box" x="485" y="40" width="115" height="60" rx="4"/>
    <text class="s-text" x="542" y="66" text-anchor="middle">.201 à .253</text>
    <text class="s-small" x="542" y="86" text-anchor="middle">réserve</text>
    <rect class="s-warm" x="600" y="40" width="20" height="60" rx="2"/>
    <path class="s-line" d="M610 100 V130"/>
    <text class="s-small" x="620" y="146" text-anchor="end">.254 passerelle (RT-SIE-01)</text>
    <text class="s-small" x="20" y="146">.0 adresse réseau</text>
    <text class="s-small" x="320" y="176" text-anchor="middle">.255 diffusion · aucune réservation dans la plage DHCP</text>
  </svg>
  <figcaption>Chaque VLAN est découpé en zones fixes ; une adresse se lit alors comme une indication : statique, dynamique ou passerelle.</figcaption>
</figure>

<h2>8. Prévoir la croissance</h2>
<h3>La marge à chaque niveau</h3>
<p>Un plan d'adressage doit survivre plusieurs années, à travers des embauches, des déménagements et des projets que personne n'a encore imaginés. Renuméroter un réseau en production est long et risqué : il faut modifier les serveurs, les règles de pare-feu, les étendues DHCP, les enregistrements DNS, la supervision. Il faut donc prévoir la marge dès la conception, à chaque niveau :</p>
<ul>
  <li><strong>Dans chaque sous-réseau</strong> : un réseau rempli à plus de 70 à 80 % dès sa création est sous-dimensionné. Comptez les postes, mais aussi les portables, les smartphones professionnels, les imprimantes, les bornes, les équipements à venir.</li>
  <li><strong>Dans chaque site</strong> : laissez des sous-réseaux libres pour de nouveaux VLAN (caméras, objets connectés, laboratoire).</li>
  <li><strong>Dans l'entreprise</strong> : réservez des blocs pour de futurs sites.</li>
</ul>
<h3>Exemple : un nouveau site pour Transports Durand</h3>
<p>Supposons que l'entreprise ouvre un entrepôt à Valence (hypothèse d'exercice, absente du référentiel). Le plan absorbe ce changement sans rien modifier de l'existant : le site reçoit <code>10.30.0.0/16</code>, son VLAN utilisateurs devient <code>10.30.20.0/24</code> avec sa passerelle en <code>10.30.20.254</code>, et la liaison vers le siège prend le prochain /30 libre du bloc d'infrastructure, <code>10.255.0.8/30</code> (hôtes <code>.9</code> et <code>.10</code>, diffusion <code>.11</code>). Une route <code>10.30.0.0/16</code> au siège suffit à le joindre.</p>
<h3>Quand un sous-réseau devient trop petit</h3>
<p>Si le VLAN 20 du siège devait un jour dépasser 254 hôtes, deux options s'offriraient :</p>
<ul>
  <li><strong>agrandir le réseau</strong> en <code>10.10.20.0/23</code> (de <code>10.10.20.0</code> à <code>10.10.21.255</code>) : possible car <code>10.10.21.0/24</code> est libre, mais il faut changer le masque sur <strong>toutes</strong> les interfaces du réseau, routeur compris (voir le cas réel du chapitre m06-c02), et la règle « troisième octet = VLAN » est rompue ;</li>
  <li><strong>créer un second VLAN</strong> utilisateurs, par exemple un VLAN 21 en <code>10.10.21.0/24</code>, et y placer un étage ou un service : plus simple, cohérent avec le plan, et cela limite la taille du domaine de diffusion.</li>
</ul>
<p>La seconde option est généralement préférée. Dans les deux cas, c'est la marge laissée autour de <code>10.10.20.0/24</code> qui rend l'évolution possible.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Une entreprise de distribution avait adressé ses trois agences en <code>192.168.1.0/24</code>, <code>192.168.2.0/24</code> et <code>192.168.3.0/24</code>, et son siège en <code>192.168.4.0/24</code>, sans réserve. Cinq ans plus tard, le siège doit accueillir la téléphonie IP, les caméras et un Wi-Fi invités : il n'existe aucun bloc contigu libre autour de <code>192.168.4.0</code>, et les nouveaux réseaux sont dispersés en <code>192.168.10.0</code>, <code>192.168.27.0</code> et <code>192.168.40.0</code>. Les règles de pare-feu se multiplient, aucun résumé de route n'est possible, et le conflit avec les box des télétravailleurs (<code>192.168.1.0/24</code>) bloque une agence entière en VPN. Le projet de renumérotation, sur un week-end, a mobilisé trois techniciens. Un plan hiérarchique dès le départ (un bloc par site, une marge par site) l'aurait évité.</p></div>
<div class="callout tip"><strong>Astuce de pro</strong><p>Avant de valider un plan, posez-vous trois questions : « Que se passe-t-il si l'effectif double ? », « Où mettrai-je un nouveau site ? », « Où mettrai-je un nouveau type d'équipement (caméras, objets connectés) ? ». Si la réponse oblige à modifier un réseau existant, le plan manque de marge.</p></div>

<h2>Conclusion</h2>
<p>Le VLSM permet de donner à chaque réseau le préfixe qui correspond à son besoin, en traitant les besoins du plus grand au plus petit pour garantir l'alignement et grouper l'espace libre. L'agrégation fait l'inverse : elle désigne plusieurs réseaux contigus par un seul préfixe, à condition qu'ils forment un bloc aligné, ce qui se prépare dès la conception. Un plan d'adressage réussit lorsqu'il est hiérarchique (site, puis fonction), lisible (conventions de passerelle et de plages), documenté (registre des adresses) et généreux en marge. Celui de Transports Durand privilégie la lisibilité des /24 dans l'espace privé et réserve le découpage fin aux liaisons. Le chapitre m06-c05 montre comment ces adresses privées sortent sur Internet grâce à la traduction d'adresses.</p>
`,
  resume: [
    "Le VLSM donne à chaque sous-réseau le préfixe adapté à son besoin, à l'intérieur d'un même bloc.",
    "On attribue les réseaux du plus grand au plus petit : chaque bloc reste aligné et l'espace libre reste groupé en fin de bloc.",
    "Préfixe d'un besoin de H hôtes : 32 - h, avec h le plus petit entier tel que 2^h - 2 >= H.",
    "Une adresse de sous-réseau est toujours un multiple de la taille du sous-réseau ; sinon elle chevauche un autre réseau.",
    "L'agrégation résume plusieurs réseaux contigus par leurs bits communs : 172.16.0.0/24 à 172.16.3.0/24 donnent 172.16.0.0/22.",
    "Un résumé n'est exact que si les réseaux forment un bloc aligné ; sinon il couvre des adresses en trop.",
    "Un plan d'adressage fixe pour chaque réseau : VLAN, adresse, masque, passerelle, plages statiques, plage DHCP, réservations et marge.",
    "Serveurs et équipements d'infrastructure en statique, imprimantes en réservation hors plage DHCP, postes en DHCP.",
    "Transports Durand : un /16 par site, un /24 par VLAN (troisième octet = VLAN), passerelle en .254, liaisons en /30 dans 10.255.0.0/16.",
    "Prévoir la marge à chaque niveau : sous-réseau rempli à moins de 70 à 80 %, VLAN libres par site, blocs libres pour de futurs sites."
  ],
  glossaire: [
    { terme: "VLSM", definition: "Variable Length Subnet Masking : utilisation de masques de longueurs différentes dans un même bloc d'adresses." },
    { terme: "Agrégation de routes", definition: "Résumé de plusieurs réseaux contigus par un seul préfixe plus court (route summarization)." },
    { terme: "Route résumée", definition: "Entrée de table de routage qui couvre plusieurs réseaux, par exemple 10.20.0.0/16 pour tous les réseaux d'un site." },
    { terme: "Supernetting", definition: "Autre nom de l'agrégation : regroupement de réseaux en un préfixe plus court que celui de chacun d'eux." },
    { terme: "Plan d'adressage", definition: "Document de référence qui décrit l'organisation des adresses d'une entreprise : sites, réseaux, passerelles, plages et conventions." },
    { terme: "IPAM", definition: "IP Address Management : registre, simple tableau ou logiciel, qui recense l'occupation de chaque adresse." },
    { terme: "Plage DHCP", definition: "Ensemble d'adresses qu'un serveur DHCP distribue dynamiquement aux clients d'un réseau." },
    { terme: "Réservation DHCP", definition: "Association permanente, sur le serveur DHCP, d'une adresse IP à l'adresse MAC d'un équipement." },
    { terme: "Adresse statique", definition: "Adresse configurée manuellement sur l'équipement, sans recours au DHCP." },
    { terme: "Bloc aligné", definition: "Ensemble d'adresses dont la taille est une puissance de 2 et dont l'adresse de début est un multiple de cette taille." },
    { terme: "Réseau de transit", definition: "Petit réseau, souvent un /30, qui relie deux équipements d'infrastructure, par exemple un routeur et un pare-feu." },
    { terme: "Renumérotation", definition: "Changement de l'adressage d'un réseau existant ; opération longue et risquée qu'un bon plan permet d'éviter." }
  ],
  videos: [
    { type: "recherche", titre: "VLSM exercice corrigé français", detail: "Démonstrations de la méthode du plus grand au plus petit sur un /24." },
    { type: "recherche", titre: "agrégation de routes résumé supernetting", detail: "Calcul d'une route résumée par les bits communs." },
    { type: "chaine", titre: "Formip", detail: "Rechercher ses vidéos sur le VLSM et le résumé de routes dans le cadre du CCNA." },
    { type: "recherche", titre: "plan d'adressage IP entreprise VLAN", detail: "Exemples de plans d'adressage hiérarchiques et de conventions de passerelle." },
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels sur la conception de réseaux d'entreprise et la gestion des adresses (IPAM)." }
  ]
});

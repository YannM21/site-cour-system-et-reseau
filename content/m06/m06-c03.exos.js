COURSE.registerExos({
  id: "m06-c03",
  exercices: [
    {
      titre: "Découper un /24 en douze sous-réseaux",
      niveau: 1,
      enonce: `
<p>Un cabinet d'architectes dispose du bloc <code>192.168.80.0/24</code>. Il veut <strong>12 sous-réseaux</strong> de même taille (un par équipe, plus les imprimantes, le Wi-Fi et l'administration).</p>
<ol>
  <li>Combien de bits faut-il emprunter ? Quel est le nouveau préfixe, le masque décimal, le nombre de sous-réseaux obtenus et le nombre d'hôtes par sous-réseau ?</li>
  <li>Quel est le nombre magique ? Contrôlez-le par la seconde méthode (2 puissance le nombre de bits d'hôte de l'octet significatif).</li>
  <li>Établissez le tableau complet des sous-réseaux 1 à 4, puis des sous-réseaux 9 et 16 : adresse réseau, premier hôte, dernier hôte, diffusion.</li>
  <li>Combien de sous-réseaux restent en réserve ?</li>
</ol>`,
      correction: `
<p><strong>1.</strong> 2^3 = 8 est insuffisant, 2^4 = 16 suffit : on emprunte <strong>4 bits</strong>. Nouveau préfixe : 24 + 4 = <strong>/28</strong>, masque <code>255.255.255.240</code> (<code>11110000</code> = 240). On obtient 16 sous-réseaux ; il reste 4 bits d'hôte, soit 2^4 − 2 = <strong>14 hôtes</strong> par sous-réseau.</p>
<p><strong>2.</strong> Nombre magique : 256 − 240 = <strong>16</strong>, dans le quatrième octet. Contrôle : il reste 4 bits d'hôte dans cet octet, 2^4 = 16. Les deux calculs concordent.</p>
<p><strong>3.</strong> On part de <code>.0</code> et l'on ajoute 16 à chaque ligne ; le n-ième sous-réseau commence en (n − 1) × 16.</p>
<table>
  <thead><tr><th>N°</th><th>Adresse réseau</th><th>Premier hôte</th><th>Dernier hôte</th><th>Diffusion</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>192.168.80.0/28</td><td>192.168.80.1</td><td>192.168.80.14</td><td>192.168.80.15</td></tr>
    <tr><td>2</td><td>192.168.80.16/28</td><td>192.168.80.17</td><td>192.168.80.30</td><td>192.168.80.31</td></tr>
    <tr><td>3</td><td>192.168.80.32/28</td><td>192.168.80.33</td><td>192.168.80.46</td><td>192.168.80.47</td></tr>
    <tr><td>4</td><td>192.168.80.48/28</td><td>192.168.80.49</td><td>192.168.80.62</td><td>192.168.80.63</td></tr>
    <tr><td>9</td><td>192.168.80.128/28</td><td>192.168.80.129</td><td>192.168.80.142</td><td>192.168.80.143</td></tr>
    <tr><td>16</td><td>192.168.80.240/28</td><td>192.168.80.241</td><td>192.168.80.254</td><td>192.168.80.255</td></tr>
  </tbody>
</table>
<p>Sous-réseau 9 : (9 − 1) × 16 = 128. Sous-réseau 16 : (16 − 1) × 16 = 240, et sa diffusion <code>.255</code> coïncide avec la fin du bloc d'origine : le compte est bon (16 × 16 = 256).</p>
<p><strong>Contrôle binaire du sous-réseau 9</strong> : 128 = <code>1000|0000</code> (bits empruntés 1000, soit le numéro 8 en partant de 0), diffusion <code>1000|1111</code> = 143.</p>
<p><strong>4.</strong> 16 − 12 = <strong>4 sous-réseaux</strong> en réserve : une marge bienvenue pour un futur service.</p>
<p><strong>Erreurs fréquentes</strong> : emprunter 12 bits (confusion entre nombre de sous-réseaux et nombre de bits) ; annoncer 16 hôtes par sous-réseau ; numéroter à partir de 1 dans la formule et placer le 9<sup>e</sup> sous-réseau en .144.</p>`
    },
    {
      titre: "Combien de bits emprunter ? Six besoins à traduire",
      niveau: 1,
      enonce: `
<p>Pour chaque demande, donnez le nombre de bits empruntés, le nouveau préfixe, le masque, le nombre de sous-réseaux obtenus et le nombre d'hôtes par sous-réseau.</p>
<table>
  <thead><tr><th>N°</th><th>Bloc de départ</th><th>Demande</th></tr></thead>
  <tbody>
    <tr><td>a</td><td>192.168.30.0/24</td><td>5 sous-réseaux</td></tr>
    <tr><td>b</td><td>192.168.30.0/24</td><td>des sous-réseaux d'au moins 12 hôtes, le plus grand nombre possible</td></tr>
    <tr><td>c</td><td>172.22.0.0/16</td><td>50 sous-réseaux</td></tr>
    <tr><td>d</td><td>172.22.0.0/16</td><td>des sous-réseaux d'au moins 4 000 hôtes</td></tr>
    <tr><td>e</td><td>10.0.0.0/8</td><td>200 sous-réseaux</td></tr>
    <tr><td>f</td><td>172.22.0.0/16</td><td>300 sous-réseaux</td></tr>
  </tbody>
</table>`,
      correction: `
<p><strong>Méthode</strong> : pour N sous-réseaux, le plus petit s tel que 2^s ≥ N ; pour H hôtes, le plus petit h tel que 2^h − 2 ≥ H, puis s = bits d'hôte de départ − h.</p>
<table>
  <thead><tr><th>N°</th><th>Calcul</th><th>s</th><th>Préfixe</th><th>Masque</th><th>Sous-réseaux</th><th>Hôtes chacun</th></tr></thead>
  <tbody>
    <tr><td>a</td><td>2^2 = 4 &lt; 5 ≤ 2^3 = 8</td><td>3</td><td>/27</td><td>255.255.255.224</td><td>8</td><td>30</td></tr>
    <tr><td>b</td><td>2^3 − 2 = 6 &lt; 12 ≤ 2^4 − 2 = 14 : h = 4, s = 8 − 4</td><td>4</td><td>/28</td><td>255.255.255.240</td><td>16</td><td>14</td></tr>
    <tr><td>c</td><td>2^5 = 32 &lt; 50 ≤ 2^6 = 64</td><td>6</td><td>/22</td><td>255.255.252.0</td><td>64</td><td>1 022</td></tr>
    <tr><td>d</td><td>2^11 − 2 = 2 046 &lt; 4 000 ≤ 2^12 − 2 = 4 094 : h = 12, s = 16 − 12</td><td>4</td><td>/20</td><td>255.255.240.0</td><td>16</td><td>4 094</td></tr>
    <tr><td>e</td><td>2^7 = 128 &lt; 200 ≤ 2^8 = 256</td><td>8</td><td>/16</td><td>255.255.0.0</td><td>256</td><td>65 534</td></tr>
    <tr><td>f</td><td>2^8 = 256 &lt; 300 ≤ 2^9 = 512</td><td>9</td><td>/25</td><td>255.255.255.128</td><td>512</td><td>126</td></tr>
  </tbody>
</table>
<ul>
  <li><strong>Cas b</strong> : « le plus grand nombre possible » impose de prendre le plus petit sous-réseau qui convient, donc h minimal et s maximal.</li>
  <li><strong>Cas f</strong> : 9 bits empruntés à un /16 dépassent le troisième octet ; l'octet significatif devient le quatrième (masque 128, nombre magique 128). Les sous-réseaux sont <code>172.22.0.0/25</code>, <code>172.22.0.128/25</code>, <code>172.22.1.0/25</code>, et ainsi de suite.</li>
  <li>Dans chaque cas, s + h est égal au nombre de bits d'hôte du bloc de départ : 3 + 5 = 8 pour le cas a, 4 + 12 = 16 pour le cas d.</li>
</ul>
<p><strong>Erreurs fréquentes</strong> : appliquer l'ancienne formule 2^s − 2 au nombre de sous-réseaux ; oublier le « − 2 » pour les hôtes (dans le cas d, 2^11 = 2 048 laisserait croire qu'un /21 accueille 4 000 hôtes, ce qui est faux) ; ajouter les bits empruntés au préfixe /24 alors que le bloc est un /16.</p>`
    },
    {
      titre: "Quand l'octet significatif est le deuxième",
      niveau: 2,
      enonce: `
<p>Un opérateur réseau interne découpe le bloc privé <code>10.0.0.0/8</code> en <strong>64 sous-réseaux</strong> de même taille, un par région.</p>
<ol>
  <li>Donnez le nouveau préfixe, le masque, le nombre magique et l'octet significatif.</li>
  <li>Combien d'hôtes compte chaque sous-réseau ?</li>
  <li>Donnez l'adresse réseau, la plage d'hôtes et la diffusion du premier, du deuxième, du dixième et du dernier sous-réseau.</li>
  <li>À quel sous-réseau appartient l'adresse <code>10.77.3.4</code> ?</li>
</ol>`,
      correction: `
<p><strong>1.</strong> 2^6 = 64 : 6 bits empruntés, préfixe 8 + 6 = <strong>/14</strong>, masque <code>255.252.0.0</code> (252 = <code>11111100</code>). L'octet significatif est le <strong>deuxième</strong> ; nombre magique 256 − 252 = <strong>4</strong>.</p>
<p><strong>2.</strong> Il reste 32 − 14 = 18 bits d'hôte : 2^18 − 2 = <strong>262 142 hôtes</strong> par sous-réseau.</p>
<p><strong>3.</strong> Les sous-réseaux avancent de 4 en 4 dans le deuxième octet ; les troisième et quatrième octets valent 0 pour le réseau et 255 pour la diffusion.</p>
<table>
  <thead><tr><th>N°</th><th>Réseau</th><th>Plage d'hôtes</th><th>Diffusion</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>10.0.0.0/14</td><td>10.0.0.1 à 10.3.255.254</td><td>10.3.255.255</td></tr>
    <tr><td>2</td><td>10.4.0.0/14</td><td>10.4.0.1 à 10.7.255.254</td><td>10.7.255.255</td></tr>
    <tr><td>10</td><td>10.36.0.0/14</td><td>10.36.0.1 à 10.39.255.254</td><td>10.39.255.255</td></tr>
    <tr><td>64</td><td>10.252.0.0/14</td><td>10.252.0.1 à 10.255.255.254</td><td>10.255.255.255</td></tr>
  </tbody>
</table>
<p>Dixième sous-réseau : (10 − 1) × 4 = 36. Dernier : (64 − 1) × 4 = 252, et sa diffusion <code>10.255.255.255</code> est celle du /8 d'origine : le découpage se termine pile à la fin du bloc.</p>
<p><strong>4.</strong> Dans le deuxième octet, 77 se situe entre 76 (multiple de 4) et 79 : l'adresse appartient à <code>10.76.0.0/14</code>, de diffusion <code>10.79.255.255</code>. C'est le 20<sup>e</sup> sous-réseau (76 / 4 + 1).</p>
<p><strong>Erreurs fréquentes</strong> : ajouter 4 dans le troisième octet (<code>10.0.4.0</code>) ; écrire la diffusion <code>10.3.0.255</code> en oubliant que tout le troisième octet est fait de bits d'hôte.</p>`
    },
    {
      titre: "Relire le découpage d'un collègue",
      niveau: 2,
      enonce: `
<p>Un collègue a découpé <code>192.168.60.0/24</code> en sous-réseaux /26 pour un entrepôt, puis a ajouté un réseau Wi-Fi. Voici son tableau. Relevez <strong>toutes</strong> les erreurs et proposez un tableau corrigé.</p>
<table>
  <thead><tr><th>N°</th><th>Usage</th><th>Adresse réseau</th><th>Plage d'hôtes</th><th>Diffusion</th><th>Hôtes</th><th>Passerelle</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>Bureaux</td><td>192.168.60.0/26</td><td>.1 à .63</td><td>.64</td><td>64</td><td>.1</td></tr>
    <tr><td>2</td><td>Quais</td><td>192.168.60.64/26</td><td>.65 à .126</td><td>.127</td><td>62</td><td>.65</td></tr>
    <tr><td>3</td><td>Caméras</td><td>192.168.60.100/26</td><td>.101 à .162</td><td>.163</td><td>62</td><td>.101</td></tr>
    <tr><td>4</td><td>Serveurs</td><td>192.168.60.192/26</td><td>.193 à .254</td><td>.255</td><td>62</td><td>.255</td></tr>
    <tr><td>5</td><td>Wi-Fi</td><td>192.168.60.224/27</td><td>.225 à .254</td><td>.255</td><td>30</td><td>.225</td></tr>
  </tbody>
</table>`,
      correction: `
<ul>
  <li><strong>Ligne 1</strong> : la plage s'arrête à <code>.62</code>, la diffusion est <code>.63</code> et non <code>.64</code> (qui est l'adresse du sous-réseau suivant), et le nombre d'hôtes est 62 et non 64 (le « − 2 » a été oublié).</li>
  <li><strong>Ligne 3</strong> : <code>192.168.60.100/26</code> n'est pas une adresse de sous-réseau, car 100 n'est pas un multiple de 64. C'est un hôte du sous-réseau <code>.64/26</code> : la ligne chevauche la ligne 2. Le troisième sous-réseau est <code>192.168.60.128/26</code> (hôtes .129 à .190, diffusion .191).</li>
  <li><strong>Ligne 4</strong> : la passerelle est placée sur l'adresse de diffusion <code>.255</code>, inutilisable pour un équipement.</li>
  <li><strong>Ligne 5</strong> : <code>192.168.60.224/27</code> (de .224 à .255) est entièrement compris dans <code>192.168.60.192/26</code> (de .192 à .255) : les deux réseaux se chevauchent, le routage devient imprévisible.</li>
  <li><strong>Remarque de cohérence</strong> : les passerelles changent de position d'une ligne à l'autre (.1, .65, .101) ; fixez une convention unique, par exemple la dernière adresse utilisable.</li>
</ul>
<p><strong>Tableau corrigé</strong> (passerelle sur le dernier hôte ; le découpage en /26 ne donne que 4 sous-réseaux, le Wi-Fi doit donc prendre la place d'un autre usage ou faire l'objet d'un autre découpage, traité au chapitre m06-c04) :</p>
<table>
  <thead><tr><th>N°</th><th>Usage</th><th>Adresse réseau</th><th>Plage d'hôtes</th><th>Diffusion</th><th>Hôtes</th><th>Passerelle</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>Bureaux</td><td>192.168.60.0/26</td><td>.1 à .62</td><td>.63</td><td>62</td><td>.62</td></tr>
    <tr><td>2</td><td>Quais</td><td>192.168.60.64/26</td><td>.65 à .126</td><td>.127</td><td>62</td><td>.126</td></tr>
    <tr><td>3</td><td>Caméras</td><td>192.168.60.128/26</td><td>.129 à .190</td><td>.191</td><td>62</td><td>.190</td></tr>
    <tr><td>4</td><td>Serveurs</td><td>192.168.60.192/26</td><td>.193 à .254</td><td>.255</td><td>62</td><td>.254</td></tr>
  </tbody>
</table>
<p><strong>Méthode de relecture</strong> : vérifier que chaque adresse réseau est un multiple du nombre magique, que chaque ligne commence juste après la diffusion de la précédente, que le dernier sous-réseau se termine en fin de bloc et qu'aucune adresse réservée (réseau, diffusion) n'est attribuée.</p>`
    },
    {
      titre: "Un découpage complet de /16, vérifié et contrôlé",
      niveau: 3,
      enonce: `
<p>Une société de distribution dispose de <code>172.25.0.0/16</code>. Elle demande <strong>au moins 25 sous-réseaux</strong> de même taille, chacun capable d'accueillir <strong>au moins 1 500 hôtes</strong>.</p>
<ol>
  <li>Trouvez le préfixe qui satisfait les deux contraintes. Donnez le masque, le nombre magique, le nombre de sous-réseaux et d'hôtes.</li>
  <li>Donnez le 1<sup>er</sup>, le 2<sup>e</sup>, le 10<sup>e</sup> et le dernier sous-réseau, avec plage et diffusion.</li>
  <li>Pour chacune des adresses suivantes, dites dans quel sous-réseau elle se trouve et si elle peut être attribuée à un équipement : <code>172.25.77.200</code>, <code>172.25.88.0</code>, <code>172.25.95.255</code>, <code>172.25.72.255</code>.</li>
  <li>Appliquez les cinq vérifications du cours à votre découpage.</li>
  <li>Un collègue a contrôlé l'adresse <code>172.25.77.200</code> avec <code>ipcalc</code> et obtient <code>Network: 172.25.76.0/22</code>, <code>Hosts/Net: 1022</code>. Il conclut que votre calcul est faux. Qu'en pensez-vous ?</li>
</ol>`,
      correction: `
<p><strong>1. Les deux contraintes</strong> :</p>
<ul>
  <li>25 sous-réseaux : 2^4 = 16 &lt; 25 ≤ 2^5 = 32, il faut au moins 5 bits empruntés, soit un préfixe d'au moins /21.</li>
  <li>1 500 hôtes : 2^10 − 2 = 1 022 &lt; 1 500 ≤ 2^11 − 2 = 2 046, il faut au moins 11 bits d'hôte, soit un préfixe d'au plus /21.</li>
</ul>
<p>Seul <strong>/21</strong> satisfait les deux : masque <code>255.255.248.0</code>, nombre magique 256 − 248 = <strong>8</strong> dans le troisième octet, <strong>32 sous-réseaux</strong> de <strong>2 046 hôtes</strong>.</p>
<p><strong>2.</strong></p>
<table>
  <thead><tr><th>N°</th><th>Réseau</th><th>Plage d'hôtes</th><th>Diffusion</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>172.25.0.0/21</td><td>172.25.0.1 à 172.25.7.254</td><td>172.25.7.255</td></tr>
    <tr><td>2</td><td>172.25.8.0/21</td><td>172.25.8.1 à 172.25.15.254</td><td>172.25.15.255</td></tr>
    <tr><td>10</td><td>172.25.72.0/21</td><td>172.25.72.1 à 172.25.79.254</td><td>172.25.79.255</td></tr>
    <tr><td>32</td><td>172.25.248.0/21</td><td>172.25.248.1 à 172.25.255.254</td><td>172.25.255.255</td></tr>
  </tbody>
</table>
<p><strong>3.</strong></p>
<ul>
  <li><code>172.25.77.200</code> : 77 est entre 72 et 79, sous-réseau <code>172.25.72.0/21</code> (le 10<sup>e</sup>) ; hôte valide.</li>
  <li><code>172.25.88.0</code> : 88 est un multiple de 8 et le dernier octet vaut 0 : c'est l'<strong>adresse réseau</strong> de <code>172.25.88.0/21</code> ; non attribuable.</li>
  <li><code>172.25.95.255</code> : diffusion de ce même sous-réseau (le suivant commence en 96) ; non attribuable.</li>
  <li><code>172.25.72.255</code> : hôte valide de <code>172.25.72.0/21</code>, malgré son « .255 » ; ses bits d'hôte ne sont pas tous à 1 (le troisième octet 72 = <code>01001|000</code> a encore des bits d'hôte à 0).</li>
</ul>
<p><strong>4. Vérifications</strong> :</p>
<ol>
  <li>Le compte est bon : 32 × 2 048 = 65 536 = 2^16.</li>
  <li>Le dernier sous-réseau se termine en <code>172.25.255.255</code>, diffusion du /16 d'origine.</li>
  <li>Chaque adresse de sous-réseau a un troisième octet multiple de 8 et un quatrième octet à 0.</li>
  <li>Contrôle binaire du 10<sup>e</sup> : 72 = <code>01001|000</code> (réseau, bits d'hôte à 0), 79 = <code>01001|111</code> (diffusion avec .255).</li>
  <li>Le besoin est couvert : 32 ≥ 25 sous-réseaux, 2 046 ≥ 1 500 hôtes, avec 7 sous-réseaux en réserve.</li>
</ol>
<p><strong>5.</strong> L'outil a calculé juste… avec un préfixe faux. <code>/22</code> et 1 022 hôtes montrent que le collègue a saisi <code>172.25.77.200/22</code> au lieu de <code>/21</code>. Avec le bon préfixe, <code>ipcalc</code> affiche <code>Network: 172.25.72.0/21</code> et <code>Hosts/Net: 2046</code>. C'est exactement la mise en garde du cours : un outil mal alimenté donne un résultat faux avec assurance ; on vérifie d'abord ce qu'on lui a donné.</p>
<p><strong>Erreurs fréquentes</strong> : retenir /20 (16 sous-réseaux, trop peu) ou /22 (1 022 hôtes, trop peu) en ne vérifiant qu'une contrainte ; déclarer <code>172.25.72.255</code> non attribuable par réflexe « .255 ».</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Combien de bits faut-il emprunter à un /24 pour obtenir 6 sous-réseaux ?", choix: ["2", "3", "6", "4"], bonne: 1, explication: "2^2 = 4 sous-réseaux ne suffisent pas, 2^3 = 8 suffisent : 3 bits, d'où un /27. Emprunter 6 bits confond le nombre de sous-réseaux avec le nombre de bits ; 4 bits fonctionneraient mais avec des sous-réseaux inutilement petits." },
      { q: "Un /24 découpé en /28 donne :", choix: ["16 sous-réseaux de 14 hôtes", "14 sous-réseaux de 16 hôtes", "16 sous-réseaux de 16 hôtes", "8 sous-réseaux de 30 hôtes"], bonne: 0, explication: "4 bits empruntés donnent 2^4 = 16 sous-réseaux ; les 4 bits d'hôte restants donnent 2^4 - 2 = 14 hôtes. 16 est le nombre d'adresses de chaque sous-réseau, pas d'hôtes ; 8 sous-réseaux de 30 hôtes correspondent à un /27." },
      { q: "On découpe 172.22.0.0/16 en /22. Quel est le 5e sous-réseau ?", choix: ["172.22.20.0/22", "172.22.5.0/22", "172.22.16.0/22", "172.22.0.16/22"], bonne: 2, explication: "Nombre magique 256 - 252 = 4 dans le troisième octet : le n-ième sous-réseau commence en (n - 1) x 4, soit 16 pour le 5e. 172.22.20.0 est le 6e, 172.22.5.0 n'est pas aligné, et 172.22.0.16 ajoute le bloc dans le mauvais octet." },
      { q: "Pourquoi 192.168.10.100/26 n'est-elle pas une adresse de sous-réseau ?", choix: ["Parce qu'une adresse de sous-réseau finit toujours par 0", "Parce qu'un /26 ne peut pas exister dans un /24", "Parce que 100 dépasse le nombre d'hôtes d'un /26", "Parce que 100 n'est pas un multiple de 64"], bonne: 3, explication: "Les sous-réseaux /26 commencent aux multiples de 64 (0, 64, 128, 192). 100 se trouve entre 64 et 127 : c'est un hôte. Une adresse de sous-réseau ne finit pas toujours par 0 (192.168.10.64 en est une), et le /26 est un découpage courant d'un /24." },
      { q: "Dans le sous-réseau 172.16.0.0/23, l'adresse 172.16.0.255 est :", choix: ["l'adresse de diffusion", "un hôte valide", "l'adresse du réseau"], bonne: 1, explication: "Le /23 va de 172.16.0.0 (réseau) à 172.16.1.255 (diffusion). 172.16.0.255 est au milieu de la plage : c'est un hôte ordinaire. Le réflexe .255 = diffusion n'est vrai qu'en /24." },
      { q: "Qu'en est-il aujourd'hui du sous-réseau zéro (bits empruntés tous à 0) ?", choix: ["Il est interdit : il faut toujours compter 2^s - 2 sous-réseaux", "Il s'utilise normalement ; la règle 2^s - 2 est obsolète", "Il est réservé aux liaisons entre routeurs", "Il n'est utilisable qu'en IPv6"], bonne: 1, explication: "La restriction venait de protocoles de routage des années 1980. La RFC 1878 la considère comme dépassée, Cisco IOS accepte le sous-réseau zéro par défaut depuis IOS 12.0 : on compte 2^s sous-réseaux." },
      { q: "Une caméra configurée en 192.168.10.127 dans le réseau 192.168.10.64/26 est injoignable. Pourquoi ?", choix: ["Le /26 n'accepte pas plus de 60 caméras", "La caméra est hors du réseau 192.168.10.64/26", "C'est l'adresse de diffusion du sous-réseau", "Le routeur refuse toutes les adresses impaires"], bonne: 2, explication: "Le /26 .64 s'étend de .64 à .127 : .127 a tous ses bits d'hôte à 1, c'est la diffusion. Le routeur traite les paquets qui lui sont destinés comme une diffusion dirigée et ne les relaie pas. La plage d'hôtes va de .65 à .126." },
      { q: "Un tableau déclare 192.168.1.0/25 et 192.168.1.64/26. Quel est le problème ?", choix: ["Aucun, les deux préfixes sont différents", "Le /26 est mal aligné", "Le /25 est trop grand pour un /24", "Ils se chevauchent de .64 à .127"], bonne: 3, explication: "192.168.1.0/25 va de .0 à .127 et contient entièrement 192.168.1.64/26 (.64 à .127). Le /26 est pourtant bien aligné (64 est un multiple de 64) : le défaut est le recouvrement, qui rend le routage imprévisible." },
      { q: "Quel contrôle confirme qu'un /16 découpé en /23 est complet ?", choix: ["128 x 512 = 65 536", "64 x 1 024 = 65 536", "256 x 256 = 65 536", "128 x 510 = 65 280"], bonne: 0, explication: "Un /23 compte 2^9 = 512 adresses et l'on obtient 2^7 = 128 sous-réseaux : 128 x 512 = 2^16. On compte les adresses, pas les hôtes (510), et 64 x 1 024 correspondrait à un découpage en /22." },
      { q: "Une société veut des sous-réseaux d'au moins 100 hôtes dans 10.50.0.0/16. Quel préfixe choisir pour en obtenir le plus grand nombre ?", choix: ["/24", "/25", "/26", "/23"], bonne: 1, explication: "2^6 - 2 = 62 est insuffisant, 2^7 - 2 = 126 suffit : 7 bits d'hôte, soit un /25, qui donne 512 sous-réseaux. Le /26 n'offre que 62 hôtes ; /24 et /23 conviennent mais réduisent le nombre de sous-réseaux." },
      { q: "Sous Debian, quelle commande liste les sous-réseaux /26 obtenus à partir de 192.168.10.0/24 ?", choix: ["ip a 192.168.10.0/26", "sipcalc -b 26", "ipcalc -b 192.168.10.0/24 26", "ipconfig /all /subnet 192.168.10.0/26"], bonne: 2, explication: "Avec un second masque, ipcalc liste les sous-réseaux obtenus en passant de /24 à /26 ; -b masque l'affichage binaire. ip a affiche les adresses des interfaces, et ipconfig est une commande Windows sans option de découpage." },
      { q: "Pourquoi vérifier les options d'ipcalc avant de l'utiliser sur un autre système que Debian ?", choix: ["Parce qu'ipcalc ne traite que l'IPv6 sur les systèmes Red Hat", "Parce que l'outil est obsolète depuis Debian 12", "Parce qu'ipcalc exige des droits root", "Parce que deux outils différents portent ce nom"], bonne: 3, explication: "Sur Red Hat, Rocky Linux ou Fedora, la commande ipcalc est un autre programme (proposé sous Debian par le paquet ipcalc-ng), avec d'autres options et un autre affichage. ipcalc n'a pas besoin de droits particuliers et traite bien l'IPv4." },
      { q: "On découpe 172.16.0.0/16 en /23. Quelle est la diffusion du 10e sous-réseau ?", choix: ["172.16.19.255", "172.16.20.255", "172.16.18.255", "172.16.10.255"], bonne: 0, explication: "Nombre magique 2 dans le troisième octet : le 10e sous-réseau commence en (10 - 1) x 2 = 18, soit 172.16.18.0/23, et le 11e en 20. La diffusion est l'adresse juste avant : 172.16.19.255. 172.16.18.255 est un hôte de ce sous-réseau." },
      { q: "Quel bénéfice apporte le découpage d'un grand réseau plat en sous-réseaux ?", choix: ["Il augmente le nombre total d'adresses disponibles dans le bloc d'origine", "Il limite les domaines de diffusion et permet le filtrage", "Il rend le routeur inutile", "Il supprime le besoin de masque sur les postes"], bonne: 1, explication: "Chaque sous-réseau est un domaine de diffusion séparé, et le trafic entre sous-réseaux passe par un routeur ou un pare-feu où il peut être filtré. Le découpage n'ajoute aucune adresse (il en consomme même, deux par sous-réseau) et rend le routeur indispensable." }
    ]
  },
  tp: {
    titre: "Découper à la main, puis contrôler avec ipcalc, sipcalc et PowerShell",
    duree: "2 h",
    objectif: "Réaliser deux découpages complets à la main, puis les contrôler avec les calculatrices ipcalc et sipcalc sous Debian 13 et avec une fonction PowerShell sous Windows, en apprenant à repérer une saisie erronée dans un outil.",
    materiel: [
      "La VM Debian 13 SRV-LNX01 (interface enp0s3) ; l'installation des paquets demande un accès à Internet : basculez temporairement sa carte réseau en mode NAT de l'hyperviseur, puis revenez sur le réseau interne LAB",
      "La VM Windows 11 PC-SIE-012 avec Windows PowerShell 5.1 (aucun réseau nécessaire pour la partie PowerShell)",
      "Le tableau des sous-réseaux des exercices 1 et 5, rempli à la main avant le TP"
    ],
    etapes: [
      { titre: "Préparer les calculs à la main", html: `
<p>Avant d'allumer les machines, établissez sur papier le tableau complet (16 lignes) du découpage de <code>192.168.80.0/24</code> en /28, puis les lignes 1, 2, 10 et 32 du découpage de <code>172.25.0.0/16</code> en /21. Les outils ne serviront qu'à contrôler : n'en lancez aucun avant d'avoir terminé.</p>` },
      { titre: "Installer ipcalc et sipcalc", html: `
<p>Carte de SRV-LNX01 en mode NAT, connectez-vous avec <code>adm.dupont</code> :</p>
<pre><code class="lang-bash">sudo apt update
sudo apt install ipcalc sipcalc
ipcalc --help | head -n 5</code></pre>
<p>Remettez ensuite la carte sur le réseau interne <code>LAB</code> : les calculatrices fonctionnent sans réseau.</p>` },
      { titre: "Contrôler le découpage en /28", html: `
<pre><code class="lang-bash">ipcalc -b 192.168.80.0/24 28</code></pre>
<p>Exemple représentatif (sortie abrégée) :</p>
<pre class="terminal">Subnets after transition from /24 to /28

Netmask:   255.255.255.240 = 28
Wildcard:  0.0.0.15

 1.
Network:   192.168.80.0/28
HostMin:   192.168.80.1
HostMax:   192.168.80.14
Broadcast: 192.168.80.15
Hosts/Net: 14                    Class C, Private Internet
[...]
16.
Network:   192.168.80.240/28
HostMin:   192.168.80.241
HostMax:   192.168.80.254
Broadcast: 192.168.80.255
Hosts/Net: 14                    Class C, Private Internet


Subnets:   16
Hosts:     224</pre>
<p>Comparez ligne à ligne avec votre tableau. Le total <code>Hosts: 224</code> vaut 16 × 14 : vérifiez-le.</p>` },
      { titre: "Contrôler des adresses isolées avec ipcalc et sipcalc", html: `
<pre><code class="lang-bash">ipcalc -b 172.25.77.200/21
ipcalc -b 172.25.88.0/21
sipcalc 172.25.95.255/21</code></pre>
<p>Pour chaque adresse, relevez <code>Network</code>, <code>HostMin</code>, <code>HostMax</code> et <code>Broadcast</code> (ou leurs équivalents dans <code>sipcalc</code> : <code>Network address</code>, <code>Usable range</code>, <code>Broadcast address</code>) et indiquez si l'adresse saisie est attribuable. Vous devez retrouver <code>172.25.72.0/21</code> pour la première et <code>172.25.88.0/21</code> pour les deux suivantes, dont elles sont l'adresse réseau et la diffusion.</p>` },
      { titre: "Provoquer et repérer une erreur de saisie", html: `
<pre><code class="lang-bash">ipcalc -b 172.25.77.200/22</code></pre>
<p>L'outil répond sans broncher <code>Network: 172.25.76.0/22</code> et <code>Hosts/Net: 1022</code>. Rédigez dans votre compte rendu comment vous auriez repéré l'erreur sans connaître le bon préfixe : le nombre d'hôtes ne couvre pas le besoin de 1 500 hôtes, et <code>76</code> n'est pas un multiple de 8.</p>` },
      { titre: "La même vérification en PowerShell", html: `
<p>Sur PC-SIE-012, créez le dossier <code>C:&#92;TP-m06</code>, puis enregistrez la fonction <code>Get-InfoReseau</code> du cours (section 12) dans <code>C:&#92;TP-m06&#92;InfoReseau.ps1</code>, en UTF-8 avec BOM. Chargez-la dans la session et listez les 16 sous-réseaux du /28 :</p>
<pre><code class="lang-powershell">Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
. C:&#92;TP-m06&#92;InfoReseau.ps1
0..15 | ForEach-Object { Get-InfoReseau -Adresse "192.168.80.$($_ * 16)" -Prefixe 28 } | Format-Table -AutoSize</code></pre>
<pre class="terminal">Reseau            Premier        Dernier        Diffusion      Hotes
------            -------        -------        ---------      -----
192.168.80.0/28   192.168.80.1   192.168.80.14  192.168.80.15     14
192.168.80.16/28  192.168.80.17  192.168.80.30  192.168.80.31     14
192.168.80.32/28  192.168.80.33  192.168.80.46  192.168.80.47     14
[...]
192.168.80.240/28 192.168.80.241 192.168.80.254 192.168.80.255    14</pre>
<p>Le point suivi d'une espace (<em>dot-sourcing</em>) charge la fonction dans la session courante ; <code>Set-ExecutionPolicy -Scope Process</code> n'autorise les scripts que pour cette fenêtre, et <code>-Force</code> évite la demande de confirmation. Faites ensuite la même chose pour le découpage en /21 : le n-ième sous-réseau commence à <code>($_ * 8)</code> dans le troisième octet.</p>
<pre><code class="lang-powershell">0..31 | ForEach-Object { Get-InfoReseau -Adresse "172.25.$($_ * 8).0" -Prefixe 21 } | Format-Table -AutoSize</code></pre>` },
      { titre: "Tester les garde-fous de la fonction", html: `
<pre><code class="lang-powershell">Get-InfoReseau -Adresse 10.10.20.300 -Prefixe 24
Get-InfoReseau -Adresse 10.10.20.3 -Prefixe 33</code></pre>
<p>Les deux appels échouent avant tout calcul. Sous Windows PowerShell 5.1, le premier affiche « Impossible de convertir la valeur « 10.10.20.300 » en type « System.Net.IPAddress » » et le second « L'argument 33 est supérieur à la plage maximale autorisée de 32 ». Expliquez quel élément de la fonction produit chaque refus (le type <code>[ipaddress]</code> et l'attribut <code>ValidateRange</code>).</p>` },
      { titre: "Rédiger le tableau des sous-réseaux", html: `
<p>Mettez au propre, dans une feuille de calcul, le tableau du découpage de l'exercice 1 tel qu'on le remettrait au cabinet d'architectes : numéro, usage, adresse et préfixe, masque décimal, plage d'hôtes, diffusion, passerelle (dernière adresse utilisable) et une ligne « libre » pour chacun des quatre sous-réseaux de réserve. Triez les lignes par adresse et vérifiez que chaque sous-réseau commence juste après la diffusion du précédent.</p>` }
    ],
    verification: [
      "Les tableaux faits à la main avant le TP concordent avec ipcalc pour les 16 sous-réseaux /28 et les 4 lignes du découpage en /21",
      "Le total Hosts: 224 d'ipcalc est justifié par le calcul 16 x 14",
      "172.25.88.0 et 172.25.95.255 sont identifiées comme l'adresse réseau et la diffusion de 172.25.88.0/21, 172.25.77.200 comme un hôte de 172.25.72.0/21",
      "L'erreur de saisie /22 est expliquée par le nombre d'hôtes (1 022) et par l'alignement (76 n'est pas un multiple de 8)",
      "La fonction PowerShell liste les 16 sous-réseaux /28 et les 32 sous-réseaux /21 avec les mêmes valeurs qu'ipcalc",
      "Le tableau final du cabinet est trié, sans trou ni chevauchement, et fait apparaître les 4 sous-réseaux libres"
    ],
    pourAllerPlusLoin: `
<p>Écrivez une seconde fonction PowerShell, <code>Get-SousReseaux</code>, qui prend un bloc, son préfixe et le nouveau préfixe, et qui renvoie la liste des sous-réseaux en appelant <code>Get-InfoReseau</code> pour chacun : vous éviterez de calculer vous-même le pas de la boucle. Testez-la sur <code>10.0.0.0/8</code> découpé en /14 (exercice 3) et comparez le premier et le dernier résultat avec votre correction. Sous Debian, comparez enfin la sortie de <code>ipcalc</code> et celle de <code>sipcalc</code> pour la même adresse, et repérez dans <code>sipcalc</code> la ligne <code>Cisco wildcard</code> : vous la réutiliserez avec les listes de contrôle d'accès du module m08.</p>`
  }
});

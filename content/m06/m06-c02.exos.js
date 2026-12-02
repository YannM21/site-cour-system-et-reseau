COURSE.registerExos({
  id: "m06-c02",
  exercices: [
    {
      titre: "Passer du préfixe au masque, et repérer les masques invalides",
      niveau: 1,
      enonce: `
<ol>
  <li>Donnez le masque décimal des préfixes suivants : /19, /27, /12, /30, /21.</li>
  <li>Donnez le préfixe des masques suivants : <code>255.255.255.248</code>, <code>255.255.192.0</code>, <code>255.128.0.0</code>, <code>255.254.0.0</code>.</li>
  <li>Parmi les masques suivants, lesquels sont invalides ? Justifiez en binaire : <code>255.255.253.0</code>, <code>255.255.255.0</code>, <code>255.255.0.255</code>, <code>255.255.255.196</code>.</li>
</ol>`,
      correction: `
<p><strong>1. Du préfixe au masque</strong> : on remplit les octets de gauche à droite, 8 bits par octet à 255, puis un octet partiel avec les bits restants, puis des 0.</p>
<table>
  <thead><tr><th>Préfixe</th><th>Découpage</th><th>Octet partiel</th><th>Masque</th></tr></thead>
  <tbody>
    <tr><td>/19</td><td>8 + 8 + 3</td><td><code>11100000</code> = 224</td><td>255.255.224.0</td></tr>
    <tr><td>/27</td><td>8 + 8 + 8 + 3</td><td><code>11100000</code> = 224</td><td>255.255.255.224</td></tr>
    <tr><td>/12</td><td>8 + 4</td><td><code>11110000</code> = 240</td><td>255.240.0.0</td></tr>
    <tr><td>/30</td><td>8 + 8 + 8 + 6</td><td><code>11111100</code> = 252</td><td>255.255.255.252</td></tr>
    <tr><td>/21</td><td>8 + 8 + 5</td><td><code>11111000</code> = 248</td><td>255.255.248.0</td></tr>
  </tbody>
</table>
<p><strong>2. Du masque au préfixe</strong> : on compte les bits à 1.</p>
<ul>
  <li><code>255.255.255.248</code> : 24 + 5 (248 = <code>11111000</code>) = <strong>/29</strong>.</li>
  <li><code>255.255.192.0</code> : 16 + 2 (192 = <code>11000000</code>) = <strong>/18</strong>.</li>
  <li><code>255.128.0.0</code> : 8 + 1 (128 = <code>10000000</code>) = <strong>/9</strong>.</li>
  <li><code>255.254.0.0</code> : 8 + 7 (254 = <code>11111110</code>) = <strong>/15</strong>.</li>
</ul>
<p><strong>3. Masques invalides</strong> : un masque est une suite de 1 contigus puis de 0.</p>
<ul>
  <li><code>255.255.253.0</code> : invalide, 253 = <code>11111101</code> contient un 0 au milieu des 1.</li>
  <li><code>255.255.255.0</code> : valide (/24).</li>
  <li><code>255.255.0.255</code> : invalide, un octet à 255 ne peut pas suivre un octet à 0.</li>
  <li><code>255.255.255.196</code> : invalide, 196 = <code>11000100</code> ; 196 ne fait pas partie des neuf valeurs possibles (0, 128, 192, 224, 240, 248, 252, 254, 255).</li>
</ul>
<p><strong>Erreurs fréquentes</strong> : confondre /19 et /29 (le premier coupe le troisième octet, le second le quatrième) ; compter les bits d'un octet partiel à partir de la droite ; accepter un masque « presque valide » comme 255.255.255.196 sans le convertir.</p>`
    },
    {
      titre: "Les quatre résultats pour quatre adresses",
      niveau: 1,
      enonce: `
<p>Pour chaque adresse, donnez le masque, la taille de bloc, l'adresse réseau, l'adresse de diffusion, la plage d'hôtes et le nombre d'hôtes. Utilisez la méthode de la taille de bloc et contrôlez au moins une ligne en binaire.</p>
<ol>
  <li><code>192.168.50.100/27</code></li>
  <li><code>172.20.77.9/21</code></li>
  <li><code>10.200.37.5/12</code></li>
  <li><code>10.255.0.2/30</code> (l'adresse de RT-GRE-01 sur la liaison inter-sites)</li>
</ol>`,
      correction: `
<table>
  <thead><tr><th>Adresse</th><th>Masque</th><th>Bloc (octet)</th><th>Réseau</th><th>Diffusion</th><th>Plage d'hôtes</th><th>Hôtes</th></tr></thead>
  <tbody>
    <tr><td>192.168.50.100/27</td><td>255.255.255.224</td><td>32 (4e)</td><td>192.168.50.96</td><td>192.168.50.127</td><td>.97 à .126</td><td>2^5 − 2 = 30</td></tr>
    <tr><td>172.20.77.9/21</td><td>255.255.248.0</td><td>8 (3e)</td><td>172.20.72.0</td><td>172.20.79.255</td><td>172.20.72.1 à 172.20.79.254</td><td>2^11 − 2 = 2 046</td></tr>
    <tr><td>10.200.37.5/12</td><td>255.240.0.0</td><td>16 (2e)</td><td>10.192.0.0</td><td>10.207.255.255</td><td>10.192.0.1 à 10.207.255.254</td><td>2^20 − 2 = 1 048 574</td></tr>
    <tr><td>10.255.0.2/30</td><td>255.255.255.252</td><td>4 (4e)</td><td>10.255.0.0</td><td>10.255.0.3</td><td>10.255.0.1 et 10.255.0.2</td><td>2^2 − 2 = 2</td></tr>
  </tbody>
</table>
<p><strong>Raisonnement détaillé</strong> :</p>
<ul>
  <li><strong>/27</strong> : bloc 256 − 224 = 32, réseaux en 0, 32, 64, 96, 128. 100 est entre 96 et 127 : réseau .96, diffusion .127 (le suivant commence en 128).</li>
  <li><strong>/21</strong> : bloc 256 − 248 = 8 dans le <em>troisième</em> octet, réseaux en 64, 72, 80. 77 est entre 72 et 79 : réseau <code>172.20.72.0</code>, diffusion <code>172.20.79.255</code> (juste avant <code>172.20.80.0</code>). Le quatrième octet vaut 0 pour le réseau et 255 pour la diffusion.</li>
  <li><strong>/12</strong> : bloc 256 − 240 = 16 dans le <em>deuxième</em> octet, réseaux en 176, 192, 208. 200 est entre 192 et 207 : réseau <code>10.192.0.0</code>, diffusion <code>10.207.255.255</code>. Les deux derniers octets sont entièrement des bits d'hôte.</li>
  <li><strong>/30</strong> : bloc 4, réseaux en 0, 4, 8. 2 est dans le premier : deux hôtes, .1 (RT-SIE-01) et .2 (RT-GRE-01).</li>
</ul>
<p><strong>Contrôle binaire de la ligne 1</strong> :</p>
<pre class="schema">
 100 = 011|00100     masque 224 = 111|00000
 réseau   : 011|00000 = 96
 diffusion: 011|11111 = 127
</pre>
<p><strong>Erreurs fréquentes</strong> : appliquer le bloc dans le mauvais octet (écrire <code>172.20.77.8</code> comme réseau du /21) ; oublier de mettre les octets de droite à 255 pour la diffusion ; donner 2^n hôtes au lieu de 2^n − 2.</p>`
    },
    {
      titre: "Le ET logique en binaire, sans raccourci",
      niveau: 2,
      enonce: `
<p>Un serveur d'un client est configuré en <code>172.18.153.77/19</code>. Sans utiliser la méthode du bloc :</p>
<ol>
  <li>Écrivez l'adresse et le masque en binaire, sur 32 bits.</li>
  <li>Appliquez le ET logique bit à bit et donnez l'adresse réseau.</li>
  <li>Mettez tous les bits d'hôte à 1 pour obtenir la diffusion ; donnez le premier et le dernier hôte et le nombre d'hôtes.</li>
  <li>Contrôlez ensuite votre résultat avec la méthode du bloc.</li>
</ol>`,
      correction: `
<p><strong>1 et 2.</strong> /19 = 8 + 8 + 3 : masque <code>255.255.224.0</code>. L'octet significatif est le troisième.</p>
<pre class="schema">
 Adresse   172.18.153.77    10101100.00010010.100|11001.01001101
 Masque    255.255.224.0    11111111.11111111.111|00000.00000000
                            ------------------------------------- ET
 Réseau    172.18.128.0     10101100.00010010.100|00000.00000000
</pre>
<p>Troisième octet : 153 = <code>10011001</code>, ET 224 = <code>11100000</code>, donne <code>10000000</code> = 128. Les octets à 255 du masque recopient l'adresse (172, 18), l'octet à 0 donne 0.</p>
<p><strong>3.</strong> Les 13 bits d'hôte (5 dans le troisième octet, 8 dans le quatrième) passent à 1 :</p>
<pre class="schema">
 Diffusion 172.18.159.255   10101100.00010010.100|11111.11111111
 1er hôte  172.18.128.1     10101100.00010010.100|00000.00000001
 Dernier   172.18.159.254   10101100.00010010.100|11111.11111110
 Hôtes : 2^13 - 2 = 8192 - 2 = 8190
</pre>
<p>Troisième octet de la diffusion : <code>10011111</code> = 128 + 16 + 8 + 4 + 2 + 1 = 159.</p>
<p><strong>4. Contrôle par le bloc</strong> : 256 − 224 = 32 ; réseaux en 96, 128, 160. 153 est entre 128 et 159 : réseau <code>172.18.128.0</code>, diffusion juste avant <code>172.18.160.0</code>, soit <code>172.18.159.255</code>. Les deux méthodes concordent.</p>
<p><strong>Erreurs fréquentes</strong> : faire le ET sur le quatrième octet alors que l'octet significatif est le troisième ; écrire la diffusion <code>172.18.159.0</code> en oubliant que les bits d'hôte du quatrième octet passent eux aussi à 1.</p>`
    },
    {
      titre: "Local ou distant ? Cinq décisions d'émission",
      niveau: 2,
      enonce: `
<p>Pour chaque situation, indiquez si l'émetteur considère la destination comme <strong>locale</strong> (requête ARP pour la destination elle-même) ou <strong>distante</strong> (envoi à sa passerelle). Rappel : l'émetteur applique <strong>son propre masque</strong> aux deux adresses.</p>
<table>
  <thead><tr><th>N°</th><th>Émetteur</th><th>Destination</th></tr></thead>
  <tbody>
    <tr><td>1</td><td><code>192.168.7.94/27</code></td><td><code>192.168.7.97</code></td></tr>
    <tr><td>2</td><td><code>172.20.33.5/20</code></td><td><code>172.20.46.200</code></td></tr>
    <tr><td>3</td><td>PC-SIE-012 <code>10.10.20.123/24</code></td><td>SRV-FIC01 <code>10.10.10.20</code></td></tr>
    <tr><td>4</td><td>PC-SIE-012 configuré par erreur en <code>10.10.20.123/16</code></td><td>SRV-FIC01 <code>10.10.10.20</code></td></tr>
    <tr><td>5</td><td>Poste A <code>192.168.10.20/23</code>, puis le poste B <code>192.168.11.30/24</code> qui lui répond (passerelle de B : <code>192.168.11.254</code>)</td><td>B, puis A</td></tr>
  </tbody>
</table>
<p>Pour les cas 4 et 5, expliquez ce que l'utilisateur constate.</p>`,
      correction: `
<table>
  <thead><tr><th>N°</th><th>Réseau de l'émetteur</th><th>Réseau de la destination (masque de l'émetteur)</th><th>Décision</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>192.168.7.64 (bloc 32 : .64 à .95)</td><td>192.168.7.96</td><td>Distante : passerelle</td></tr>
    <tr><td>2</td><td>172.20.32.0 (bloc 16 dans le 3e octet : 32 à 47)</td><td>172.20.32.0</td><td>Locale : ARP direct</td></tr>
    <tr><td>3</td><td>10.10.20.0</td><td>10.10.10.0</td><td>Distante : passerelle 10.10.20.254</td></tr>
    <tr><td>4</td><td>10.10.0.0</td><td>10.10.0.0</td><td>Locale (à tort)</td></tr>
    <tr><td>5a</td><td>A : 192.168.10.0/23 (de .10.0 à .11.255)</td><td>192.168.10.0</td><td>A croit B local</td></tr>
    <tr><td>5b</td><td>B : 192.168.11.0/24</td><td>192.168.10.0</td><td>B croit A distant</td></tr>
  </tbody>
</table>
<ul>
  <li><strong>Cas 1</strong> : deux adresses voisines, mais 94 est le dernier hôte du réseau .64/27 et 97 le premier hôte du réseau .96/27. En binaire : 94 = <code>010|11110</code>, 97 = <code>011|00001</code> ; les trois bits de réseau du dernier octet diffèrent.</li>
  <li><strong>Cas 2</strong> : 33 = <code>0010|0001</code> et 46 = <code>0010|1110</code> ; avec le masque 240, les deux donnent 32. Même réseau malgré des troisièmes octets différents.</li>
  <li><strong>Cas 4</strong> : le poste envoie une requête ARP pour <code>10.10.10.20</code>, mais le serveur est dans un autre VLAN, donc un autre domaine de diffusion : aucune réponse, la connexion échoue. Internet fonctionne toujours, car les adresses publiques restent hors de <code>10.10.0.0/16</code>. Symptôme typique : « Internet marche, mais pas le serveur de fichiers ».</li>
  <li><strong>Cas 5</strong> : A envoie directement à B, mais B, avec son /24, considère A comme distant et lui répond via sa passerelle. Le chemin devient incohérent : selon la configuration du routeur, la réponse se perd ou fait un détour. C'est la situation du cas réel du cours (un réseau élargi en /23 sur les postes mais pas sur toutes les interfaces). Correction : <strong>le même masque sur toutes les interfaces du réseau</strong>, routeur compris.</li>
</ul>
<p><strong>Erreurs fréquentes</strong> : comparer seulement le dernier octet ; appliquer le masque de la destination au lieu de celui de l'émetteur ; conclure « même réseau » parce que les deux adresses commencent par les mêmes chiffres.</p>`
    },
    {
      titre: "Choisir un préfixe et son masque générique",
      niveau: 3,
      enonce: `
<p>Le responsable informatique d'un client vous transmet plusieurs besoins. Pour chacun, donnez le préfixe le plus adapté, le masque décimal, le nombre d'hôtes offerts et le masque générique (pour une future liste de contrôle d'accès). Appliquez la règle du cours : un réseau rempli à plus de 80 % dès sa création est mal dimensionné.</p>
<ol>
  <li>Un réseau de 700 postes.</li>
  <li>Un réseau de 60 postes, appelé à grandir.</li>
  <li>Un réseau de 12 caméras de vidéosurveillance.</li>
  <li>La liaison entre deux routeurs (deux solutions possibles).</li>
  <li>Une règle de pare-feu qui ne vise que le serveur SRV-LNX01 (<code>10.10.10.30</code>).</li>
</ol>`,
      correction: `
<p><strong>Méthode</strong> : chercher le plus petit n tel que 2^n − 2 ≥ besoin, vérifier le taux de remplissage, puis préfixe = 32 − n et masque générique = 255.255.255.255 − masque.</p>
<table>
  <thead><tr><th>Besoin</th><th>Calcul</th><th>Préfixe retenu</th><th>Masque</th><th>Hôtes</th><th>Masque générique</th></tr></thead>
  <tbody>
    <tr><td>700 postes</td><td>2^9 − 2 = 510 &lt; 700 ; 2^10 − 2 = 1 022 ; remplissage d'environ 68 %</td><td>/22</td><td>255.255.252.0</td><td>1 022</td><td>0.0.3.255</td></tr>
    <tr><td>60 postes</td><td>2^6 − 2 = 62 suffit mais 97 % de remplissage ; 2^7 − 2 = 126 (48 %)</td><td>/25</td><td>255.255.255.128</td><td>126</td><td>0.0.0.127</td></tr>
    <tr><td>12 caméras</td><td>2^4 − 2 = 14 (86 %) ; 2^5 − 2 = 30 (40 %)</td><td>/27</td><td>255.255.255.224</td><td>30</td><td>0.0.0.31</td></tr>
    <tr><td>Liaison</td><td>2 adresses utiles</td><td>/30 (ou /31)</td><td>255.255.255.252 (ou .254)</td><td>2</td><td>0.0.0.3 (ou 0.0.0.1)</td></tr>
    <tr><td>Un seul serveur</td><td>une seule adresse</td><td>/32</td><td>255.255.255.255</td><td>1</td><td>0.0.0.0 (mot-clé <code>host</code>)</td></tr>
  </tbody>
</table>
<ul>
  <li><strong>60 postes</strong> : un /26 « tient » mais ne laisse que deux adresses, alors qu'il faut aussi la passerelle, les imprimantes et la croissance annoncée. Le /25 est le bon choix.</li>
  <li><strong>12 caméras</strong> : même raisonnement ; un /28 serait rempli à 86 % dès le premier jour (et à 93 % avec la passerelle).</li>
  <li><strong>Liaison</strong> : le /30 fonctionne partout et reste le plus courant dans une PME ; le /31 (RFC 3021) attribue les deux adresses aux extrémités, sans adresse réseau ni diffusion, et économise la moitié des adresses.</li>
  <li><strong>Masque générique</strong> : pour /22, 255 − 252 = 3 dans le troisième octet et 255 − 0 = 255 dans le quatrième, d'où <code>0.0.3.255</code>. Exemple d'utilisation pour le serveur : <code>access-list 10 permit host 10.10.10.30</code>, équivalent de <code>10.10.10.30 0.0.0.0</code>.</li>
</ul>
<p><strong>Erreurs fréquentes</strong> : choisir le préfixe sans tenir compte de la passerelle et de la croissance ; écrire le masque générique d'un /22 sous la forme <code>0.0.252.255</code> (soustraction faite à l'envers) ; oublier qu'un /31 n'est valable que pour une liaison point à point.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Quel est le masque décimal d'un préfixe /27 ?", choix: ["255.255.255.224", "255.255.255.240", "255.255.255.192", "255.255.224.0"], bonne: 0, explication: "27 = 8 + 8 + 8 + 3 : trois octets à 255 et un octet 11100000 = 224. 255.255.255.240 correspond à /28, 255.255.255.192 à /26 et 255.255.224.0 à /19." },
      { q: "Lequel de ces masques est invalide ?", choix: ["255.255.254.0", "255.255.255.196", "255.128.0.0", "255.255.255.252"], bonne: 1, explication: "196 s'écrit 11000100 : un 1 apparaît après des 0, ce qui est impossible dans un masque. Les trois autres sont valides : /23, /9 et /30." },
      { q: "Quelle est l'adresse réseau de 192.168.50.100/27 ?", choix: ["192.168.50.64", "192.168.50.100", "192.168.50.128", "192.168.50.96"], bonne: 3, explication: "Bloc de 256 - 224 = 32 : les réseaux commencent en 0, 32, 64, 96, 128. 100 est compris entre 96 et 127, le réseau est donc 192.168.50.96. 192.168.50.64 serait le réseau d'un /26, et .128 est le réseau suivant." },
      { q: "Quelle est l'adresse de diffusion de 172.20.77.9/21 ?", choix: ["172.20.77.255", "172.20.71.255", "172.20.79.255", "172.20.80.255"], bonne: 2, explication: "Masque 255.255.248.0, bloc de 8 dans le troisième octet : réseaux en 64, 72, 80. 77 est entre 72 et 79 ; la diffusion est l'adresse juste avant 172.20.80.0, soit 172.20.79.255. 172.20.77.255 est une adresse d'hôte ordinaire de ce réseau." },
      { q: "Combien d'hôtes peut accueillir un réseau /28 ?", choix: ["16", "12", "30", "14"], bonne: 3, explication: "Il reste 32 - 28 = 4 bits d'hôte : 2^4 - 2 = 14. 16 est le nombre total d'adresses, qui inclut l'adresse réseau et la diffusion ; 30 correspond à un /27." },
      { q: "Un réseau doit accueillir 300 postes. Quel est le plus petit préfixe qui convient ?", choix: ["/24", "/22", "/23", "/25"], bonne: 2, explication: "2^8 - 2 = 254 est insuffisant, 2^9 - 2 = 510 suffit : 9 bits d'hôte, soit 32 - 9 = /23. Un /24 manque d'adresses et un /22 (1 022 hôtes) n'est pas le plus petit." },
      { q: "PC-SIE-012 (10.10.20.123) a reçu par erreur le masque 255.255.0.0. Internet fonctionne, mais pas SRV-FIC01 (10.10.10.20). Pourquoi ?", choix: ["Le poste croit le serveur local et le cherche par ARP, alors qu'il est dans un autre VLAN", "Le serveur de fichiers a été arrêté par la mise à jour de la nuit", "Un masque /16 bloque les connexions vers les serveurs internes du siège", "Le DNS ne sait plus résoudre le nom du serveur depuis ce poste"], bonne: 0, explication: "Avec /16, 10.10.10.20 tombe dans le réseau calculé 10.10.0.0 : le poste n'utilise plus la passerelle et sa requête ARP reste sans réponse, le serveur étant dans un autre domaine de diffusion. Les adresses d'Internet restent distantes et passent par la passerelle, d'où le symptôme partiel." },
      { q: "Le poste A (192.168.7.94/27) et le poste B (192.168.7.97/27) sont-ils dans le même réseau ?", choix: ["Oui, leurs adresses ne diffèrent que de 2", "Non : A est dans 192.168.7.64/27 et B dans 192.168.7.96/27", "Oui, puisqu'ils utilisent le même masque", "Impossible à dire sans la passerelle"], bonne: 1, explication: "Bloc de 32 : A appartient au réseau .64 à .95, B au réseau .96 à .127. Partager un masque ne suffit pas, et la passerelle n'intervient pas dans le calcul." },
      { q: "Quel est le masque générique (wildcard) correspondant à un /22 ?", choix: ["0.0.255.252", "0.0.7.255", "255.255.252.0", "0.0.3.255"], bonne: 3, explication: "Le masque /22 vaut 255.255.252.0 ; on soustrait chaque octet de 255 : 0.0.3.255. 0.0.7.255 correspond à /21, et 255.255.252.0 est le masque lui-même, pas son inverse." },
      { q: "À quoi sert un préfixe /31 selon la RFC 3021 ?", choix: ["À une liaison point à point : les deux adresses servent", "À une route vers une seule machine", "À rien, puisque la formule 2^n - 2 donne 0 hôte utilisable", "À désigner une adresse de diffusion dirigée"], bonne: 0, explication: "La RFC 3021 fait exception à la règle des 2^n - 2 pour les liaisons point à point : pas d'adresse réseau ni de diffusion, les deux adresses servent. La route vers une seule machine est un /32." },
      { q: "Sur un routeur Cisco, quelle commande affiche le préfixe d'une interface, sous la forme Internet address is 10.10.20.254/24 ?", choix: ["show ip interface brief", "show interfaces status", "show ip interface", "show ip route summary"], bonne: 2, explication: "show ip interface détaille chaque interface, préfixe compris. show ip interface brief n'affiche que l'adresse et l'état, sans masque ; show interfaces status est une commande de commutateur ; show ip route summary résume la table de routage." },
      { q: "Pour le masque 255.255.248.0, quelle est la taille de bloc et dans quel octet s'applique-t-elle ?", choix: ["8, dans le troisième octet", "248, dans le troisième octet", "8, dans le quatrième octet", "3, dans le troisième octet"], bonne: 0, explication: "L'octet significatif est celui qui n'est ni 255 ni 0 : le troisième. Taille de bloc : 256 - 248 = 8. Le quatrième octet vaut 0 dans le masque et n'est pas l'octet significatif ; 3 est le nombre de bits d'hôte de cet octet, pas la taille du bloc." },
      { q: "Dans le réseau 172.16.200.0/22, que représente l'adresse 172.16.201.0 ?", choix: ["L'adresse du réseau", "L'adresse de diffusion", "Une adresse d'hôte valide", "Une adresse hors du réseau"], bonne: 2, explication: "Le /22 s'étend de 172.16.200.0 (réseau) à 172.16.203.255 (diffusion). 172.16.201.0 est au milieu : ses bits d'hôte ne sont ni tous à 0 ni tous à 1. Une adresse finissant par 0 n'est une adresse réseau qu'en fonction du masque." },
      { q: "Le poste A est en 192.168.10.20/23, le poste B en 192.168.11.30/24 avec la passerelle 192.168.11.254. Que fait B pour répondre à A ?", choix: ["Il envoie la réponse directement à A après une requête ARP réussie", "Il passe par sa passerelle, car A est hors de 192.168.11.0/24", "Il ne répond pas, car les deux masques sont différents", "Il diffuse la réponse à tout le réseau local"], bonne: 1, explication: "Chaque hôte décide avec son propre masque : pour B, 192.168.10.20 n'appartient pas à 192.168.11.0/24, donc il passe par sa passerelle, alors que A, avec son /23, croyait B local. D'où la règle : même masque sur toutes les interfaces d'un réseau." }
    ]
  },
  tp: {
    titre: "Observer l'effet du masque sur la décision locale ou distante",
    duree: "1 h 30",
    objectif: "Prévoir par le calcul, puis vérifier sur deux machines virtuelles, comment le masque d'un poste détermine s'il joint une destination directement ou par sa passerelle.",
    materiel: [
      "VirtualBox (ou Hyper-V)",
      "La VM Windows 11 PC-SIE-012 du TP m06-c01, sur le réseau interne VirtualBox LAB",
      "La VM Debian 13 SRV-LNX01 (10.10.10.30/24, interface enp0s3), sur le réseau interne LAB",
      "Une feuille de calcul ou de papier pour le tableau de prévision"
    ],
    etapes: [
      { titre: "Prévoir avant de tester", html: `
<p>Le laboratoire <code>LAB</code> ne contient aucun routeur : une destination jugée « distante » est donc injoignable. Remplissez d'abord ce tableau <strong>à la main</strong>, pour une destination fixe, SRV-LNX01 en <code>10.10.10.30</code> :</p>
<table>
  <thead><tr><th>Config.</th><th>Adresse de PC-SIE-012</th><th>Masque</th><th>Réseau du poste</th><th>Diffusion</th><th>10.10.10.30 est-il local ?</th></tr></thead>
  <tbody>
    <tr><td>A</td><td>10.10.10.123</td><td>255.255.255.0</td><td></td><td></td><td></td></tr>
    <tr><td>B</td><td>10.10.10.123</td><td>255.255.255.128</td><td></td><td></td><td></td></tr>
    <tr><td>C</td><td>10.10.10.150</td><td>255.255.255.128</td><td></td><td></td><td></td></tr>
    <tr><td>D</td><td>10.10.10.150</td><td>255.255.255.0</td><td></td><td></td><td></td></tr>
  </tbody>
</table>
<p>Résultats attendus, à vérifier après coup : A, réseau <code>10.10.10.0</code>, diffusion <code>.255</code>, local ; B, réseau <code>10.10.10.0/25</code>, diffusion <code>.127</code>, local ; C, réseau <code>10.10.10.128/25</code>, diffusion <code>.255</code>, <strong>distant</strong> ; D, comme A, local.</p>` },
      { titre: "Configuration A : la référence", html: `
<p>Sur PC-SIE-012, ouvrez <code>ncpa.cpl</code>, puis les propriétés IPv4 de la carte (voir le TP m06-c01) et saisissez : adresse <code>10.10.10.123</code>, masque <code>255.255.255.0</code>, passerelle <code>10.10.10.254</code>, DNS <code>10.10.10.10</code>. Dans PowerShell :</p>
<pre><code class="lang-powershell">ipconfig
Get-NetIPAddress -AddressFamily IPv4 -InterfaceAlias Ethernet | Select-Object IPAddress, PrefixLength
Find-NetRoute -RemoteIPAddress 10.10.10.30 | Select-Object -Last 1 DestinationPrefix, NextHop
ping 10.10.10.30</code></pre>
<p><code>Find-NetRoute</code> demande à Windows quelle route il utiliserait pour une destination ; la dernière ligne de son résultat est la route choisie. Exemple représentatif :</p>
<pre class="terminal">DestinationPrefix NextHop
----------------- -------
10.10.10.0/24     0.0.0.0</pre>
<p>Un <code>NextHop</code> à <code>0.0.0.0</code> signifie « directement sur le lien » : la destination est jugée locale. Le ping répond. Notez que <code>ipconfig</code> affiche le masque décimal et <code>Get-NetIPAddress</code> la longueur du préfixe (24).</p>` },
      { titre: "Configurations B et C : couper le réseau en deux", html: `
<p>Configuration B : gardez l'adresse <code>10.10.10.123</code>, remplacez le masque par <code>255.255.255.128</code> et videz le champ Passerelle par défaut : 10.10.10.254 n'appartient pas à 10.10.10.0/25 et Windows afficherait un avertissement (la passerelle doit être dans le réseau du poste, m06-c01). Relancez les trois dernières commandes de l'étape 2 : la route choisie devient <code>10.10.10.0/25</code>, toujours avec <code>NextHop 0.0.0.0</code>, et le ping répond.</p>
<p>Configuration C : changez l'adresse en <code>10.10.10.150</code>, masque <code>255.255.255.128</code>, passerelle <code>10.10.10.254</code>. Relancez les commandes :</p>
<pre class="terminal">DestinationPrefix NextHop
----------------- -----------
0.0.0.0/0         10.10.10.254</pre>
<p>Windows confie désormais le paquet à sa passerelle (route par défaut <code>0.0.0.0/0</code>), qui n'existe pas dans le laboratoire : le ping échoue. Le message exact (délai d'attente ou hôte inaccessible) dépend de la version de Windows ; ce qui compte est la décision « distant », lisible dans <code>NextHop</code>. Rien n'a changé sur le serveur : seul le masque du poste a modifié la décision.</p>` },
      { titre: "Configuration D : retour au /24", html: `
<p>Gardez l'adresse <code>10.10.10.150</code> et remettez le masque <code>255.255.255.0</code>. Le ping vers <code>10.10.10.30</code> répond de nouveau et <code>Find-NetRoute</code> indique <code>10.10.10.0/24</code> avec <code>NextHop 0.0.0.0</code>. Comparez avec votre tableau de prévision et corrigez les cases fausses en expliquant l'erreur.</p>` },
      { titre: "La décision vue depuis SRV-LNX01", html: `
<p>Sur SRV-LNX01, la commande <code>ip route get</code> affiche la décision du noyau pour une destination donnée, sans rien envoyer :</p>
<pre><code class="lang-bash">ip a show enp0s3
ip route get 10.10.10.150
ip route get 10.10.20.123</code></pre>
<p>Exemple représentatif :</p>
<pre class="terminal">10.10.10.150 dev enp0s3 src 10.10.10.30 uid 1001
    cache
10.10.20.123 via 10.10.10.254 dev enp0s3 src 10.10.10.30 uid 1001
    cache</pre>
<p>La première destination est dans <code>10.10.10.0/24</code> : la ligne ne contient pas de <code>via</code>, elle est locale. La seconde, un poste du VLAN 20, passe <code>via 10.10.10.254</code>, la passerelle. Relevez aussi la diffusion affichée après <code>brd</code> dans <code>ip a</code> et vérifiez qu'elle correspond à votre calcul pour <code>10.10.10.30/24</code>.</p>` },
      { titre: "Calculer pour les autres VLAN du siège", html: `
<p>Sans machine, complétez pour chaque VLAN du siège (10, 20, 30, 40, 99) l'adresse réseau, la diffusion, la plage d'hôtes, la passerelle et le masque générique. Pour vous contrôler, utilisez <code>brd</code> et <code>ip route get</code> : par exemple, <code>ip route get 10.10.99.10</code> doit indiquer un passage <code>via 10.10.10.254</code>, puisque SRV-HV01 est dans un autre réseau que SRV-LNX01.</p>` },
      { titre: "Remettre le poste en configuration automatique", html: `
<p>Dans les propriétés IPv4 de PC-SIE-012, cochez de nouveau « Obtenir une adresse IP automatiquement » et « Obtenir les adresses des serveurs DNS automatiquement ». Rédigez enfin, en trois phrases, la règle que vous avez observée : qui prend la décision, avec quel masque, et ce qui se passe quand la destination est jugée distante.</p>` }
    ],
    verification: [
      "Le tableau de prévision est rempli à la main avant les essais, avec les réseaux 10.10.10.0/24, 10.10.10.0/25, 10.10.10.128/25 et 10.10.10.0/24",
      "Pour la configuration C, Find-NetRoute affiche la route 0.0.0.0/0 avec NextHop 10.10.10.254, et le ping vers 10.10.10.30 échoue",
      "Pour les configurations A, B et D, NextHop vaut 0.0.0.0 et le ping vers 10.10.10.30 répond",
      "ip route get affiche une destination locale sans via pour 10.10.10.150 et via 10.10.10.254 pour 10.10.20.123",
      "Le tableau des VLAN du siège donne pour chacun réseau, diffusion, plage, passerelle en .254 et masque générique 0.0.0.255",
      "PC-SIE-012 est revenu en configuration automatique à la fin du TP"
    ],
    pourAllerPlusLoin: `
<p>Reproduisez la situation asymétrique de l'exercice 4 : donnez à PC-SIE-012 l'adresse <code>10.10.10.123</code> avec un masque <code>255.255.254.0</code> (/23), puis comparez <code>Find-NetRoute -RemoteIPAddress 10.10.11.5</code> sur le poste et <code>ip route get 10.10.11.5</code> sur SRV-LNX01 : le premier juge l'adresse locale, le second distante. Expliquez pourquoi cette différence suffit à rendre des échanges impossibles, même si aucune machine n'est en panne. Entraînez-vous ensuite à calculer réseau, diffusion et nombre d'hôtes pour dix adresses tirées au hasard, avec des préfixes de /17 à /30, en moins d'une minute chacune : c'est le prérequis du découpage en sous-réseaux du chapitre m06-c03.</p>`
  }
});

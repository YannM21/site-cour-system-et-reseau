COURSE.registerExos({
  id: "m06-c01",
  exercices: [
    {
      titre: "Convertir des octets sans calculatrice",
      niveau: 1,
      enonce: `
<p>Écrivez en haut de votre feuille la table des poids d'un octet, puis effectuez les conversions suivantes <strong>à la main</strong>. Pour chaque résultat, faites la conversion inverse pour vous contrôler.</p>
<ol>
  <li>Du décimal vers le binaire (8 bits) : 10, 20, 99, 113, 168, 250.</li>
  <li>Du binaire vers le décimal : <code>11100000</code>, <code>01100100</code>, <code>00101101</code>, <code>11011111</code>, <code>01111111</code>.</li>
  <li>Parmi les valeurs obtenues à la question 2, lesquelles font partie des neuf valeurs « remplies par la gauche » que l'on retrouve dans les masques ?</li>
</ol>`,
      correction: `
<p><strong>Table des poids</strong> (à écrire systématiquement) :</p>
<pre class="schema">
 Poids   128   64   32   16    8    4    2    1
</pre>
<p><strong>1. Méthode des soustractions</strong> : pour chaque poids, de gauche à droite, on écrit 1 si le reste est supérieur ou égal au poids (et on le soustrait), 0 sinon.</p>
<table>
  <thead><tr><th>Décimal</th><th>Raisonnement</th><th>Binaire</th><th>Contrôle</th></tr></thead>
  <tbody>
    <tr><td>10</td><td>8 (reste 2), 2 (reste 0)</td><td><code>00001010</code></td><td>8 + 2 = 10</td></tr>
    <tr><td>20</td><td>16 (reste 4), 4 (reste 0)</td><td><code>00010100</code></td><td>16 + 4 = 20</td></tr>
    <tr><td>99</td><td>64 (reste 35), 32 (reste 3), 2 (reste 1), 1 (reste 0)</td><td><code>01100011</code></td><td>64 + 32 + 2 + 1 = 99</td></tr>
    <tr><td>113</td><td>64 (reste 49), 32 (reste 17), 16 (reste 1), 1 (reste 0)</td><td><code>01110001</code></td><td>64 + 32 + 16 + 1 = 113</td></tr>
    <tr><td>168</td><td>128 (reste 40), 32 (reste 8), 8 (reste 0)</td><td><code>10101000</code></td><td>128 + 32 + 8 = 168</td></tr>
    <tr><td>250</td><td>128 (122), 64 (58), 32 (26), 16 (10), 8 (2), 2 (0)</td><td><code>11111010</code></td><td>255 − 4 − 1 = 250</td></tr>
  </tbody>
</table>
<p>Pour 250, un raccourci : 250 = 255 − 5, et 5 = 4 + 1. On part de <code>11111111</code> et l'on met à 0 les bits de poids 4 et 1 : <code>11111010</code>.</p>
<p><strong>2. Addition des poids des bits à 1</strong> :</p>
<table>
  <thead><tr><th>Binaire</th><th>Poids retenus</th><th>Décimal</th></tr></thead>
  <tbody>
    <tr><td><code>11100000</code></td><td>128 + 64 + 32</td><td>224</td></tr>
    <tr><td><code>01100100</code></td><td>64 + 32 + 4</td><td>100</td></tr>
    <tr><td><code>00101101</code></td><td>32 + 8 + 4 + 1</td><td>45</td></tr>
    <tr><td><code>11011111</code></td><td>128 + 64 + 16 + 8 + 4 + 2 + 1</td><td>223</td></tr>
    <tr><td><code>01111111</code></td><td>tous sauf 128 : 255 − 128</td><td>127</td></tr>
  </tbody>
</table>
<p><strong>3.</strong> Seul <code>11100000</code> (224) est « rempli par la gauche » : une suite de 1 suivie d'une suite de 0. Les autres valeurs ont un 0 au milieu des 1 ou commencent par 0, ce qui est impossible dans un octet de masque (sauf la valeur 0 elle-même). Les neuf valeurs possibles sont 0, 128, 192, 224, 240, 248, 252, 254 et 255.</p>
<p><strong>Erreurs fréquentes</strong> : écrire moins de 8 bits (<code>1010</code> au lieu de <code>00001010</code>), ce qui fausse la lecture d'une adresse complète ; lire les restes de la méthode des divisions de haut en bas au lieu de bas en haut ; oublier le contrôle par la conversion inverse, qui ne prend que quelques secondes.</p>`
    },
    {
      titre: "Classer des adresses relevées sur le terrain",
      niveau: 1,
      enonce: `
<p>Au cours d'une semaine de support chez Transports Durand et chez des clients, vous avez noté les adresses suivantes. Pour chacune, indiquez sa catégorie (privée RFC 1918, publique, bouclage, APIPA, CGNAT, documentation, multidiffusion, diffusion limitée) et, pour celles qui posent question, ce qu'elle vous apprend sur la situation.</p>
<table>
  <thead><tr><th>N°</th><th>Adresse</th><th>Où vous l'avez vue</th></tr></thead>
  <tbody>
    <tr><td>1</td><td><code>10.20.20.15</code></td><td>Un poste de l'agence de Grenoble</td></tr>
    <tr><td>2</td><td><code>172.20.4.8</code></td><td>Serveur d'un client</td></tr>
    <tr><td>3</td><td><code>172.32.10.5</code></td><td>Règle de pare-feu d'un client, commentée « réseau interne »</td></tr>
    <tr><td>4</td><td><code>169.254.12.40</code></td><td>Poste d'un utilisateur qui « n'a plus de réseau »</td></tr>
    <tr><td>5</td><td><code>127.0.0.1</code></td><td>Fichier de configuration d'une application, « écoute sur 127.0.0.1:5432 »</td></tr>
    <tr><td>6</td><td><code>100.72.14.9</code></td><td>Adresse WAN affichée par la box d'un nouveau site</td></tr>
    <tr><td>7</td><td><code>203.0.113.10</code></td><td>Adresse publique du siège dans la documentation du cours</td></tr>
    <tr><td>8</td><td><code>224.0.0.5</code></td><td>Capture de trafic entre deux routeurs</td></tr>
    <tr><td>9</td><td><code>255.255.255.255</code></td><td>Destination d'un paquet émis par un poste qui démarre</td></tr>
    <tr><td>10</td><td><code>172.15.255.1</code></td><td>Passerelle saisie à la main sur une imprimante</td></tr>
    <tr><td>11</td><td><code>239.1.1.10</code></td><td>Flux vidéo diffusé sur les écrans de l'accueil</td></tr>
  </tbody>
</table>`,
      correction: `
<table>
  <thead><tr><th>N°</th><th>Catégorie</th><th>Raisonnement et conséquence</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>Privée (10.0.0.0/8)</td><td>Adresse normale de l'agence, dans <code>10.20.0.0/16</code> et le VLAN utilisateurs <code>10.20.20.0/24</code>.</td></tr>
    <tr><td>2</td><td>Privée (172.16.0.0/12)</td><td>Le deuxième octet 20 est compris entre 16 et 31.</td></tr>
    <tr><td>3</td><td><strong>Publique</strong></td><td>32 dépasse 31 : la plage 172.16/12 s'arrête à <code>172.31.255.255</code>. Le commentaire est faux : la règle vise des adresses d'Internet. À signaler immédiatement.</td></tr>
    <tr><td>4</td><td>APIPA (169.254.0.0/16)</td><td>Le poste n'a reçu aucune réponse d'un serveur DHCP. Vérifier le câble, le port du commutateur, son VLAN et le service DHCP.</td></tr>
    <tr><td>5</td><td>Bouclage (127.0.0.0/8)</td><td>Le service n'écoute que sur la machine elle-même : il est inaccessible depuis le réseau, ce qui est souvent voulu pour une base de données locale.</td></tr>
    <tr><td>6</td><td>CGNAT (100.64.0.0/10)</td><td>Le second octet 72 est entre 64 et 127. L'opérateur partage une adresse publique entre plusieurs clients : aucune redirection de port vers ce site ne sera possible.</td></tr>
    <tr><td>7</td><td>Documentation (203.0.113.0/24)</td><td>Elle joue le rôle d'une adresse publique dans les exemples, mais n'est attribuée à aucune vraie machine.</td></tr>
    <tr><td>8</td><td>Multidiffusion (224.0.0.0/4)</td><td>Adresse de groupe des routeurs OSPF : trafic normal entre routeurs.</td></tr>
    <tr><td>9</td><td>Diffusion limitée</td><td>Toutes les machines du segment local ; c'est typiquement un client DHCP qui cherche un serveur. Jamais transmise par un routeur.</td></tr>
    <tr><td>10</td><td><strong>Publique</strong></td><td>15 est inférieur à 16 : hors de la plage privée. Une passerelle publique sur une imprimante interne est une erreur de saisie ; de plus, une passerelle doit appartenir au réseau de l'équipement.</td></tr>
    <tr><td>11</td><td>Multidiffusion, plage privée 239.0.0.0/8</td><td>Plage réservée à un usage interne à l'organisation : cohérent pour un flux vidéo vers plusieurs écrans.</td></tr>
  </tbody>
</table>
<p><strong>La justification binaire des cas 3 et 10</strong> : le préfixe /12 fixe les 4 premiers bits du deuxième octet à <code>0001</code>. Or 16 = <code>00010000</code> et 31 = <code>00011111</code> respectent ce motif, alors que 32 = <code>00100000</code> et 15 = <code>00001111</code> ne le respectent pas.</p>
<p><strong>Erreurs fréquentes</strong> : croire que toute adresse en 172 est privée ; confondre APIPA (169.254) et CGNAT (100.64) ; considérer 203.0.113.10 comme une vraie adresse d'Internet.</p>`
    },
    {
      titre: "Disséquer une adresse de l'agence de Grenoble",
      niveau: 2,
      enonce: `
<p>Un poste de l'agence de Grenoble a reçu l'adresse <code>10.20.20.37</code> avec le masque <code>255.255.255.0</code> (/24).</p>
<ol>
  <li>Écrivez l'adresse complète en binaire, octet par octet.</li>
  <li>Encadrez la partie réseau et la partie hôte. Combien de bits compte chacune ?</li>
  <li>Donnez l'adresse du réseau, l'adresse de diffusion, le nombre d'adresses attribuables et la passerelle selon la convention de l'entreprise.</li>
  <li>Le poste doit joindre le serveur de fichiers SRV-FIC01 (<code>10.10.10.20</code>, masque /24). Les deux machines sont-elles dans le même réseau ? Qui transmet le paquet ?</li>
  <li>Dans l'ancien système des classes, à quelle classe appartiendrait cette adresse ? Quel masque l'interface graphique de Windows propose-t-elle par défaut si l'on saisit cette adresse à la main, et quelle serait la conséquence si le technicien le laissait ?</li>
</ol>`,
      correction: `
<p><strong>1. Conversion</strong> :</p>
<pre class="schema">
 Décimal   10        . 20        . 20        . 37
 Binaire   00001010  . 00010100  . 00010100  . 00100101
           (8 + 2)     (16 + 4)    (16 + 4)    (32 + 4 + 1)
</pre>
<p><strong>2.</strong> Avec un /24, les 24 premiers bits (<code>00001010.00010100.00010100</code>) forment la partie réseau et les 8 derniers (<code>00100101</code>) la partie hôte.</p>
<p><strong>3.</strong></p>
<ul>
  <li>Adresse du réseau (bits d'hôte à 0) : <code>10.20.20.0</code>.</li>
  <li>Adresse de diffusion (bits d'hôte à 1) : <code>10.20.20.255</code>.</li>
  <li>Adresses attribuables : 256 − 2 = 254, de <code>10.20.20.1</code> à <code>10.20.20.254</code>.</li>
  <li>Passerelle : <code>10.20.20.254</code>, la dernière adresse utilisable, selon la convention du référentiel (RT-GRE-01).</li>
</ul>
<p><strong>4.</strong> La partie réseau du poste est <code>10.20.20</code>, celle du serveur <code>10.10.10</code> : elles diffèrent dès le deuxième octet. Les machines ne sont pas dans le même réseau ; le poste confie le paquet à sa passerelle <code>10.20.20.254</code>, qui l'achemine vers le siège par la liaison inter-sites.</p>
<p><strong>5.</strong> Le premier octet 10 s'écrit <code>00001010</code> : il commence par 0, donc classe A, de masque implicite /8. La boîte de dialogue de Windows propose <code>255.0.0.0</code>. Si le technicien le laissait, le poste calculerait que tout <code>10.0.0.0</code> à <code>10.255.255.255</code> est local : il tenterait de joindre SRV-FIC01 directement par ARP, sans passer par la passerelle, et la connexion échouerait, puisque le serveur est sur un autre site. Il faut corriger le masque en <code>255.255.255.0</code>.</p>
<p><strong>Erreurs fréquentes</strong> : oublier les zéros de tête (<code>1010</code> pour 10) ; donner 256 adresses attribuables ; attribuer la classe A à un « réseau /8 » alors que, depuis CIDR, la classe ne dit plus rien du masque réel.</p>`
    },
    {
      titre: "Diagnostiquer quatre postes à partir de leur configuration",
      niveau: 2,
      enonce: `
<p>Un lundi matin, quatre postes du siège (VLAN 20 UTILISATEURS, <code>10.10.20.0/24</code>, DHCP de <code>10.10.20.100</code> à <code>10.10.20.200</code>, DNS <code>10.10.10.10</code> et <code>10.10.10.11</code>) font l'objet d'un ticket. Voici ce que vous relevez avec <code>ipconfig /all</code> :</p>
<table>
  <thead><tr><th>Poste</th><th>Adresse IPv4</th><th>Masque</th><th>Passerelle</th><th>DNS</th><th>Plainte</th></tr></thead>
  <tbody>
    <tr><td>A</td><td>169.254.201.7</td><td>255.255.0.0</td><td>(vide)</td><td>(vide)</td><td>« Plus rien ne marche »</td></tr>
    <tr><td>B</td><td>10.10.20.142</td><td>255.255.255.0</td><td>10.10.20.254</td><td>10.10.10.10, 10.10.10.11</td><td>« Tout fonctionne, mais je voulais signaler une lenteur hier »</td></tr>
    <tr><td>C</td><td>192.168.1.37</td><td>255.255.255.0</td><td>192.168.1.1</td><td>192.168.1.1</td><td>« Internet marche mais pas le serveur de fichiers »</td></tr>
    <tr><td>D</td><td>10.10.20.42</td><td>255.0.0.0</td><td>10.10.2.254</td><td>10.10.10.10</td><td>« Je n'ai accès qu'à l'imprimante de l'étage » (poste configuré à la main par un stagiaire)</td></tr>
  </tbody>
</table>
<p>Pour chaque poste : interprétez la configuration, donnez la cause probable et la première vérification ou correction.</p>`,
      correction: `
<ul>
  <li><strong>Poste A — adresse APIPA.</strong> <code>169.254.0.0/16</code> signifie qu'aucun serveur DHCP n'a répondu ; le poste s'est attribué une adresse de lien local et n'a ni passerelle ni DNS. Première vérification : la couche physique et le commutateur (câble, voyant, port activé, VLAN 20 sur le port), puis le service DHCP. Si plusieurs postes sont touchés en même temps, le serveur DHCP ou le relais est le premier suspect.</li>
  <li><strong>Poste B — configuration normale.</strong> Adresse dans la plage DHCP, masque /24, passerelle en .254 dans le même réseau, les deux contrôleurs de domaine en DNS. La lenteur signalée n'a rien à voir avec l'adressage : on la traite comme un autre incident.</li>
  <li><strong>Poste C — serveur DHCP non autorisé.</strong> <code>192.168.1.0/24</code> n'appartient pas au plan d'adressage : un appareil (box, routeur Wi-Fi branché sur une prise du VLAN 20) distribue ses propres adresses. Internet fonctionne à travers lui, mais le serveur de fichiers interne est inaccessible. Action : identifier et débrancher l'appareil (son adresse est <code>192.168.1.1</code>, passerelle annoncée), puis <code>ipconfig /release</code> et <code>ipconfig /renew</code> sur les postes concernés.</li>
  <li><strong>Poste D — deux erreurs de saisie.</strong> Le masque <code>255.0.0.0</code> est le masque « de classe » laissé par défaut : le poste croit que tout <code>10.x.x.x</code> est local et tente de joindre les serveurs du VLAN 10 directement. La passerelle <code>10.10.2.254</code> n'existe pas dans le plan (faute de frappe pour <code>10.10.20.254</code>). Seule l'imprimante du même VLAN répond. Correction : masque <code>255.255.255.0</code>, passerelle <code>10.10.20.254</code>, et de préférence retour en DHCP, comme les autres postes du VLAN.</li>
</ul>
<p><strong>Méthode à retenir</strong> : lisez toujours les quatre paramètres ensemble (adresse, masque, passerelle, DNS) et comparez-les au plan d'adressage. Une seule valeur hors plan suffit à expliquer la panne.</p>
<p><strong>Erreurs fréquentes</strong> : redémarrer le poste A sans vérifier le câble ou le port ; corriger le poste C sans rechercher l'appareil qui distribue les adresses, qui contaminera d'autres postes ; ne corriger que la passerelle du poste D.</p>`
    },
    {
      titre: "Justifier en binaire les bornes des plages réservées",
      niveau: 3,
      enonce: `
<p>Un collègue affirme : « Inutile d'apprendre les bornes des plages par cœur, elles se retrouvent toutes avec le binaire. » Démontrez-le.</p>
<ol>
  <li>La classe B historique commençait par les bits <code>10</code>. Retrouvez la plage de valeurs du premier octet. Même question pour la classe C (<code>110</code>).</li>
  <li>La plage CGNAT est <code>100.64.0.0/10</code>. Combien de bits du deuxième octet sont fixés ? Retrouvez la dernière adresse de la plage et le nombre total d'adresses.</li>
  <li>Combien d'adresses compte la plage privée <code>192.168.0.0/16</code> ? Et l'espace IPv4 entier ?</li>
  <li>Une entreprise de 300 machines recevait autrefois une classe B. Quelle part des adresses utilisait-elle réellement ? Que conclure sur l'abandon des classes ?</li>
</ol>`,
      correction: `
<p><strong>1. Classes B et C.</strong> Avec les deux premiers bits fixés à <code>10</code>, les six autres varient de <code>000000</code> à <code>111111</code> :</p>
<pre class="schema">
 Classe B   10|000000 = 128     ...     10|111111 = 128 + 63 = 191
 Classe C  110|00000  = 192     ...    110|11111  = 192 + 31 = 223
</pre>
<p><strong>2. CGNAT.</strong> /10 = 8 bits du premier octet + 2 bits du deuxième. Le deuxième octet vaut 64 = <code>01000000</code> : ses deux premiers bits sont fixés à <code>01</code>, les six suivants varient. Il va donc de <code>01|000000</code> (64) à <code>01|111111</code> (127). Les deux derniers octets sont entièrement libres. Dernière adresse : <code>100.127.255.255</code>. Il reste 32 − 10 = 22 bits libres : 2^22 = 4 194 304 adresses.</p>
<p><strong>3.</strong> /16 laisse 16 bits libres : 2^16 = 65 536 adresses dans <code>192.168.0.0/16</code>. L'espace IPv4 entier compte 2^32 = 4 294 967 296 adresses.</p>
<p><strong>4.</strong> Une classe B offrait 65 534 adresses d'hôte : 300 machines en utilisent environ 0,46 %, plus de 99 % restent inutilisées. C'est ce gaspillage, ajouté à la croissance des tables de routage, qui a conduit à remplacer les classes par CIDR en 1993 : on attribue désormais un préfixe de la taille du besoin.</p>
<p><strong>Méthode générale</strong> : pour un préfixe /n, repérez l'octet où tombe la frontière, écrivez sa valeur en binaire, séparez les bits fixés des bits libres, puis mettez les bits libres tous à 0 (début de plage) et tous à 1 (fin de plage). Les octets entièrement à droite de la frontière vont de 0 à 255.</p>
<p><strong>Erreurs fréquentes</strong> : penser que 100.64.0.0/10 s'arrête à 100.64.255.255 ; oublier que le nombre d'adresses double à chaque bit libéré ; confondre « adresses » et « adresses attribuables » (on retire 2 pour un réseau, pas pour une plage réservée qui en contient beaucoup).</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Combien vaut l'octet binaire 10010110 en décimal ?", choix: ["150", "146", "105", "214"], bonne: 0, explication: "128 + 16 + 4 + 2 = 150. 146 s'écrit 10010010, 214 s'écrit 11010110, et 105 correspond à la lecture du même octet à l'envers (01101001)." },
      { q: "Quelle est l'écriture binaire de 99 ?", choix: ["01100110", "11000110", "01100011", "01100001"], bonne: 2, explication: "99 = 64 + 32 + 2 + 1, soit 01100011. 01100110 vaut 102, 11000110 vaut 198 et 01100001 vaut 97 : un seul bit mal placé change complètement la valeur." },
      { q: "Parmi ces adresses, laquelle est publique ?", choix: ["172.31.200.4", "172.32.10.5", "192.168.254.1", "10.255.0.2"], bonne: 1, explication: "La plage privée 172.16.0.0/12 s'arrête à 172.31.255.255 : 172.32.10.5 est donc publique. 172.31.200.4 est la toute fin de cette plage privée, 192.168.254.1 et 10.255.0.2 appartiennent aux plages 192.168/16 et 10/8." },
      { q: "Un utilisateur du siège appelle : plus de réseau. ipconfig affiche 169.254.71.18, masque 255.255.0.0, aucune passerelle. Que vérifiez-vous en premier ?", choix: ["Les serveurs DNS SRV-DC01 et SRV-DC02, qui ne répondent sans doute plus", "Le câble, le port du commutateur et son VLAN, puis le service DHCP", "Le proxy configuré dans le navigateur", "La disponibilité de l'adresse publique 203.0.113.10"], bonne: 1, explication: "Une adresse en 169.254.0.0/16 (APIPA) signifie qu'aucun serveur DHCP n'a répondu. On remonte donc le chemin de la requête DHCP : liaison physique, port et VLAN, puis serveur. Le DNS, le proxy et l'adresse publique n'interviennent qu'une fois le poste correctement adressé." },
      { q: "Quelle plage est réservée aux exemples de documentation par la RFC 5737 ?", choix: ["100.64.0.0/10", "198.18.0.0/15", "192.168.100.0/24", "198.51.100.0/24"], bonne: 3, explication: "Les trois plages de documentation sont 192.0.2.0/24, 198.51.100.0/24 et 203.0.113.0/24. 100.64.0.0/10 est l'espace partagé du CGNAT, 198.18.0.0/15 sert aux tests de performance et 192.168.100.0/24 appartient à la plage privée 192.168.0.0/16." },
      { q: "Que prouve un ping 127.0.0.1 qui répond ?", choix: ["Que la pile TCP/IP de la machine fonctionne, sans plus", "Que la carte réseau, le câble et le port du commutateur sont en bon état", "Que la passerelle par défaut est joignable", "Que la résolution DNS fonctionne"], bonne: 0, explication: "127.0.0.1 est l'adresse de bouclage : le paquet ne quitte jamais la machine. Ce test ne dit rien de la carte, du câble, de la passerelle ni du DNS, qui exigent de vrais échanges sur le réseau." },
      { q: "Dans l'adressage par classes, à quelle classe appartenait une adresse dont le premier octet vaut 191 ?", choix: ["Classe A", "Classe C", "Classe B", "Classe D"], bonne: 2, explication: "191 s'écrit 10111111 : il commence par les bits 10, marque de la classe B (premier octet de 128 à 191). La classe A va de 0 à 127, la classe C de 192 à 223, la classe D (multidiffusion) de 224 à 239." },
      { q: "Pourquoi l'adressage par classes a-t-il été remplacé par CIDR en 1993 ?", choix: ["Parce qu'IPv6 venait de le rendre inutile", "Parce que les routeurs de l'époque ne savaient pas lire le premier octet d'une adresse IP", "Parce que les adresses de classe E étaient toutes attribuées", "Parce qu'il gaspillait les adresses et faisait grossir les tables de routage"], bonne: 3, explication: "Une organisation de 300 machines recevait une classe B de 65 534 hôtes : plus de 99 % d'adresses perdues. CIDR attribue un préfixe de longueur quelconque, ajusté au besoin. IPv6 n'existait pas encore sous sa forme actuelle et la classe E n'a jamais été déployée." },
      { q: "Dans le VLAN 20 du siège (10.10.20.0/24), que désigne l'adresse 10.10.20.255 ?", choix: ["La passerelle du VLAN", "Le dernier poste attribuable du réseau", "L'adresse de diffusion du réseau", "L'adresse du réseau lui-même"], bonne: 2, explication: "En /24, la partie hôte est le dernier octet : 255 correspond à tous les bits d'hôte à 1, c'est la diffusion. L'adresse du réseau est 10.10.20.0, le dernier hôte attribuable 10.10.20.254, qui est aussi la passerelle selon la convention de l'entreprise." },
      { q: "Au siège, un poste reçoit 192.168.1.37 avec la passerelle 192.168.1.1. Quelle est la cause la plus probable ?", choix: ["Le bail DHCP de 8 jours est arrivé à échéance", "Le poste s'est attribué lui-même une adresse APIPA", "Le serveur DNS SRV-DC01 est arrêté et ne répond plus aux postes", "Un routeur Wi-Fi non autorisé distribue des adresses sur le VLAN"], bonne: 3, explication: "192.168.1.0/24 ne figure pas dans le plan d'adressage : un serveur DHCP étranger répond plus vite que le serveur légitime. Un bail expiré serait simplement renouvelé dans 10.10.20.0/24, une adresse APIPA serait en 169.254 et un DNS arrêté ne change pas l'adresse du poste." },
      { q: "La box d'un nouveau site affiche l'adresse WAN 100.72.14.9. Qu'en déduisez-vous ?", choix: ["L'opérateur pratique le CGNAT : pas de redirection de port possible", "Le site dispose d'une adresse publique fixe", "La box n'a obtenu aucun bail de l'opérateur et s'est attribué une adresse APIPA", "L'adresse est privée au sens de la RFC 1918"], bonne: 0, explication: "100.64.0.0/10 (de 100.64.0.0 à 100.127.255.255) est l'espace partagé réservé au NAT des opérateurs : l'adresse publique est partagée entre plusieurs clients. Ce n'est ni une plage RFC 1918, ni une adresse APIPA (169.254), ni une adresse publique propre au site." },
      { q: "Quelle commande affiche les adresses IP des interfaces sur un serveur Debian 13 ?", choix: ["ipconfig /all", "ip a", "ip r", "ifconfig /all"], bonne: 1, explication: "ip a (forme courte de ip address show) affiche les adresses des interfaces ; ip r affiche la table de routage. ipconfig est une commande Windows et ifconfig, issu de net-tools, est obsolète et n'est plus installé par défaut sur Debian." },
      { q: "Quel mode de communication vise toutes les machines du réseau local et n'est jamais transmis par un routeur ?", choix: ["Unicast", "Multidiffusion", "Diffusion"], bonne: 2, explication: "La diffusion (broadcast) s'adresse à toutes les machines du réseau local ; les routeurs ne la transmettent pas, si bien qu'un réseau IP forme un domaine de diffusion. L'unicast vise une seule interface, la multidiffusion un groupe de machines abonnées." },
      { q: "Combien d'adresses compte la plage privée 192.168.0.0/16 ?", choix: ["256", "65 536", "16 777 216", "1 048 576"], bonne: 1, explication: "Un /16 laisse 16 bits libres : 2^16 = 65 536 adresses. 256 correspond à un /24, 1 048 576 à la plage 172.16.0.0/12 et 16 777 216 à la plage 10.0.0.0/8." }
    ]
  },
  tp: {
    titre: "Lire et interpréter la configuration IP d'un poste Windows 11 et d'un serveur Debian 13",
    duree: "1 h 30",
    objectif: "Convertir des adresses en binaire, observer une adresse APIPA, configurer une adresse statique sous Windows en déjouant le piège du masque de classe, puis lire la configuration IP d'un serveur Debian avec ip a et ip r.",
    materiel: [
      "VirtualBox (ou Hyper-V) sur le poste de travail",
      "Une VM Windows 11 en version d'évaluation nommée PC-SIE-012 (4 Go de RAM), carte réseau sur le réseau interne VirtualBox LAB",
      "La VM Debian 13 SRV-LNX01 du module m03 (10.10.10.30/24, interface enp0s3), carte réseau sur le réseau interne LAB",
      "La calculatrice de Windows, en mode Programmeur, uniquement pour contrôler les conversions",
      "Une feuille de relevé (tableau à quatre colonnes : machine, adresse, masque ou préfixe, passerelle)"
    ],
    etapes: [
      { titre: "Convertir à la main, contrôler à la calculatrice", html: `
<p>Sur papier, convertissez en binaire les adresses <code>10.10.20.123</code> (PC-SIE-012), <code>10.10.10.30</code> (SRV-LNX01) et <code>203.0.113.10</code> (adresse publique du siège), octet par octet, avec la méthode des soustractions.</p>
<p>Ouvrez ensuite la calculatrice de Windows, menu Programmeur, sélectionnez DEC, tapez chaque octet et lisez la ligne BIN. La calculatrice n'affiche pas les zéros de tête : complétez à 8 bits. Vous devez obtenir :</p>
<pre class="schema">
 10.10.20.123   00001010.00001010.00010100.01111011
 10.10.10.30    00001010.00001010.00001010.00011110
 203.0.113.10   11001011.00000000.01110001.00001010
</pre>
<p>Notez dans votre compte rendu chaque octet que vous aviez faux et l'étape de la méthode où l'erreur s'est produite.</p>` },
      { titre: "Observer une adresse APIPA sur PC-SIE-012", html: `
<p>Le réseau interne <code>LAB</code> ne contient aucun serveur DHCP. Démarrez PC-SIE-012, laissez sa carte en configuration automatique (le réglage par défaut), ouvrez PowerShell et tapez :</p>
<pre><code class="lang-powershell">ipconfig /all
Get-NetIPAddress -AddressFamily IPv4 | Select-Object InterfaceAlias, IPAddress, PrefixLength, PrefixOrigin, SuffixOrigin</code></pre>
<p>Exemple représentatif (l'adresse exacte est tirée au hasard par Windows) :</p>
<pre class="terminal">InterfaceAlias              IPAddress      PrefixLength PrefixOrigin SuffixOrigin
--------------              ---------      ------------ ------------ ------------
Ethernet                    169.254.83.12            16    WellKnown         Link
Loopback Pseudo-Interface 1 127.0.0.1                 8    WellKnown    WellKnown</pre>
<p>Dans <code>ipconfig /all</code>, repérez la ligne « DHCP activé. . . : Oui », l'adresse en <code>169.254</code>, le masque <code>255.255.0.0</code> et la passerelle vide. Expliquez dans votre compte rendu pourquoi le poste se trouve dans cet état et ce qu'il peut encore faire (dialoguer avec un voisin du même segment, lui aussi en APIPA) et ne pas faire.</p>` },
      { titre: "Tester la pile TCP/IP locale", html: `
<pre><code class="lang-powershell">ping 127.0.0.1
ping 10.10.10.30</code></pre>
<p>Le premier test répond (la pile TCP/IP fonctionne), le second échoue : le poste en APIPA n'a ni adresse dans <code>10.10.10.0/24</code> ni passerelle. Retenez que la réponse de <code>127.0.0.1</code> ne prouve rien sur le réseau.</p>` },
      { titre: "Configurer une adresse statique et déjouer le masque de classe", html: `
<p>Pour pouvoir joindre SRV-LNX01 sans routeur, donnez provisoirement à PC-SIE-012 une adresse dans le réseau du serveur : <code>10.10.10.123/24</code> (adresse de test, propre à ce TP). Ouvrez la boîte de dialogue classique : touche <kbd>Windows</kbd> + <kbd>R</kbd>, tapez <code>ncpa.cpl</code>, clic droit sur la carte Ethernet, Propriétés, « Protocole Internet version 4 (TCP/IPv4) », Propriétés, puis « Utiliser l'adresse IP suivante ».</p>
<ol>
  <li>Saisissez l'adresse <code>10.10.10.123</code>, puis cliquez dans le champ du masque : Windows y place <code>255.0.0.0</code>, le masque de l'ancienne classe A. Notez-le.</li>
  <li>Remplacez-le par <code>255.255.255.0</code>.</li>
  <li>Passerelle par défaut : <code>10.10.10.254</code> ; serveur DNS préféré : <code>10.10.10.10</code>. Validez.</li>
</ol>
<pre><code class="lang-powershell">ipconfig /all
Get-NetIPAddress -AddressFamily IPv4 -InterfaceAlias Ethernet | Select-Object IPAddress, PrefixLength, PrefixOrigin
ping 10.10.10.30</code></pre>
<p>La colonne <code>PrefixOrigin</code> vaut désormais <code>Manual</code> et le ping vers SRV-LNX01 répond. Le nom de la carte (<code>Ethernet</code>) peut différer sur votre VM : relevez-le avec <code>Get-NetAdapter</code>. Les passerelles et DNS saisis n'existent pas dans le laboratoire : seule la communication dans le réseau local est testée ici.</p>` },
      { titre: "Lire la configuration de SRV-LNX01", html: `
<p>Connectez-vous à SRV-LNX01 en console avec <code>adm.dupont</code> :</p>
<pre><code class="lang-bash">ip a
ip r
cat /etc/resolv.conf</code></pre>
<p>Exemple représentatif (adresse MAC propre à votre VM) :</p>
<pre class="terminal">1: lo: &lt;LOOPBACK,UP,LOWER_UP&gt; mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000
    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00
    inet 127.0.0.1/8 scope host lo
       valid_lft forever preferred_lft forever
    inet6 ::1/128 scope host noprefixroute
       valid_lft forever preferred_lft forever
2: enp0s3: &lt;BROADCAST,MULTICAST,UP,LOWER_UP&gt; mtu 1500 qdisc fq_codel state UP group default qlen 1000
    link/ether 08:00:27:5d:1c:3a brd ff:ff:ff:ff:ff:ff
    inet 10.10.10.30/24 brd 10.10.10.255 scope global enp0s3
       valid_lft forever preferred_lft forever
    inet6 fe80::a00:27ff:fe5d:1c3a/64 scope link
       valid_lft forever preferred_lft forever
default via 10.10.10.254 dev enp0s3 onlink
10.10.10.0/24 dev enp0s3 proto kernel scope link src 10.10.10.30</pre>
<p>Comme dans le cours, l'interface s'appelle <code>enp0s3</code> sous VirtualBox. Relevez l'adresse, le préfixe, la diffusion (mot-clé <code>brd</code>), la passerelle et les serveurs DNS. Les lignes <code>inet6</code> sont des adresses IPv6, étudiées au chapitre m06-c06.</p>` },
      { titre: "Comparer les deux systèmes et constater l'effet du pare-feu Windows", html: `
<p>Depuis SRV-LNX01, tentez à votre tour de joindre le poste :</p>
<pre><code class="lang-bash">ping -c 4 10.10.10.123</code></pre>
<p>Il est probable que ce ping échoue alors que le ping inverse a réussi. Ce n'est pas un problème d'adressage : le pare-feu de Windows 11 bloque par défaut les demandes d'écho ICMP entrantes. Retenez cette asymétrie, elle trompe souvent les débutants. Complétez ensuite votre feuille de relevé pour les deux machines et ajoutez une colonne « catégorie d'adresse » (privée, APIPA, bouclage).</p>` },
      { titre: "Remettre le poste en configuration automatique", html: `
<p>Dans la même boîte de dialogue IPv4, cochez de nouveau « Obtenir une adresse IP automatiquement » et « Obtenir les adresses des serveurs DNS automatiquement », puis vérifiez avec <code>ipconfig</code> que le poste est revenu en <code>169.254.x.x</code> (toujours aucun serveur DHCP dans <code>LAB</code>). La mise en place d'un serveur DHCP fait l'objet du chapitre m09-c05.</p>` }
    ],
    verification: [
      "Les trois adresses de l'étape 1 sont converties en binaire sur 8 bits par octet, sans erreur, et chaque octet a été contrôlé par la conversion inverse",
      "Le relevé de l'étape 2 montre une adresse en 169.254 avec PrefixOrigin WellKnown et SuffixOrigin Link, et le compte rendu en explique la cause",
      "Le masque 255.0.0.0 proposé par défaut par Windows a été noté puis corrigé en 255.255.255.0",
      "Get-NetIPAddress affiche 10.10.10.123, PrefixLength 24, PrefixOrigin Manual, et le ping de PC-SIE-012 vers 10.10.10.30 répond",
      "Le compte rendu explique l'échec du ping de SRV-LNX01 vers le poste par le pare-feu de Windows et non par l'adressage",
      "La feuille de relevé indique, pour chaque machine, l'adresse, le préfixe, la diffusion, la passerelle et la catégorie de chaque adresse"
    ],
    pourAllerPlusLoin: `
<p>Sur votre propre ordinateur, relevez toutes les adresses IPv4 avec <code>Get-NetIPAddress -AddressFamily IPv4</code> et classez-les : adresse de la box (souvent en <code>192.168.x.x</code>), adresses APIPA de cartes virtuelles déconnectées, adresse de bouclage. Consultez ensuite, dans le registre IANA des adresses IPv4 à usage spécial (<em>IANA IPv4 Special-Purpose Address Registry</em>), les blocs cités dans le cours, et cherchez à quoi sert <code>198.18.0.0/15</code>. Enfin, entraînez-vous chaque jour pendant une semaine à convertir cinq octets tirés au hasard, jusqu'à descendre sous les dix secondes par octet : c'est la condition pour aborder sereinement les calculs de masques du chapitre m06-c02.</p>`
  }
});

COURSE.registerExos({
  id: "m06-c06",
  exercices: [
    {
      titre: "Abréger, développer et valider des adresses IPv6",
      niveau: 1,
      enonce: `
<p><strong>A. Abréviation.</strong> Écrivez la forme abrégée canonique (RFC 5952) de chaque adresse :</p>
<ol>
  <li><code>2001:0db8:0000:0000:0000:0000:0000:0030</code></li>
  <li><code>2001:0db8:0010:0020:0000:0000:0000:0254</code></li>
  <li><code>fe80:0000:0000:0000:021a:2bff:fe3c:4d5e</code></li>
  <li><code>2001:0db8:0000:0010:0000:0000:0a00:0000</code></li>
  <li><code>2001:0db8:0000:0000:0001:0000:0000:0000</code></li>
</ol>
<p><strong>B. Développement.</strong> Écrivez la forme complète (huit groupes de quatre chiffres) de :</p>
<ol>
  <li><code>2001:db8:10:99::1</code></li>
  <li><code>ff02::1:2</code></li>
  <li><code>2001:db8::</code></li>
  <li><code>fd4b:91c2:7e05:20::15</code></li>
</ol>
<p><strong>C. Validité.</strong> Un collègue a saisi ces adresses dans un tableur. Lesquelles sont invalides, et pourquoi ? Laquelle est valide mais pas sous sa forme recommandée ?</p>
<ol>
  <li><code>2001:db8::10::1</code></li>
  <li><code>2001:db8:10:20:0:0:1</code></li>
  <li><code>fe80::2a0:c9ff:fe12:3g45</code></li>
  <li><code>2001:db8:10:20:abcd1::1</code></li>
  <li><code>2001:db8:0:0:0:0:0:1</code></li>
</ol>`,
      correction: `
<p><strong>A.</strong></p>
<table>
  <thead><tr><th>Adresse</th><th>Forme canonique</th><th>Raisonnement</th></tr></thead>
  <tbody>
    <tr><td>1</td><td><code>2001:db8::30</code></td><td>Cinq groupes nuls consécutifs remplacés par <code>::</code> ; <code>0030</code> perd ses zéros de tête.</td></tr>
    <tr><td>2</td><td><code>2001:db8:10:20::254</code></td><td>Zéros de tête supprimés dans <code>0010</code> et <code>0020</code>, puis les trois groupes nuls remplacés par <code>::</code>.</td></tr>
    <tr><td>3</td><td><code>fe80::21a:2bff:fe3c:4d5e</code></td><td><code>021a</code> perd son zéro de tête et devient <code>21a</code> ; les trois groupes nuls deviennent <code>::</code>. Le motif <code>ff:fe</code> signale un identifiant EUI-64.</td></tr>
    <tr><td>4</td><td><code>2001:db8:0:10::a00:0</code></td><td>Trois suites de zéros : le groupe 3 (un groupe), les groupes 5 et 6 (deux groupes), le groupe 8 (un groupe). Le <code>::</code> prend la plus longue, les groupes isolés restent <code>0</code>. <code>0a00</code> devient <code>a00</code> et non <code>a</code> : on ne supprime jamais les zéros de fin.</td></tr>
    <tr><td>5</td><td><code>2001:db8:0:0:1::</code></td><td>Deux suites : groupes 3-4 (deux groupes) et groupes 6 à 8 (trois groupes). La plus longue, en fin d'adresse, est remplacée ; le <code>::</code> termine alors l'adresse.</td></tr>
  </tbody>
</table>
<p><strong>B.</strong> On complète chaque groupe à quatre chiffres, puis on remplace <code>::</code> par autant de groupes <code>0000</code> qu'il en manque pour arriver à huit.</p>
<ol>
  <li><code>2001:0db8:0010:0099:0000:0000:0000:0001</code> : cinq groupes visibles, il en manque trois.</li>
  <li><code>ff02:0000:0000:0000:0000:0000:0001:0002</code> : trois groupes visibles, il en manque cinq. C'est l'adresse de multidiffusion des serveurs et relais DHCPv6.</li>
  <li><code>2001:0db8:0000:0000:0000:0000:0000:0000</code> : deux groupes visibles, six groupes nuls.</li>
  <li><code>fd4b:91c2:7e05:0020:0000:0000:0000:0015</code> : cinq groupes visibles, il en manque trois.</li>
</ol>
<p><strong>C.</strong></p>
<ol>
  <li><strong>Invalide</strong> : deux <code>::</code>. On ne saurait pas répartir les quatre groupes nuls manquants (un et trois ? deux et deux ?).</li>
  <li><strong>Invalide</strong> : sept groupes seulement, sans <code>::</code> pour indiquer où se trouvent les zéros manquants.</li>
  <li><strong>Invalide</strong> : <code>g</code> n'est pas un chiffre hexadécimal (0 à 9 et a à f).</li>
  <li><strong>Invalide</strong> : <code>abcd1</code> compte cinq chiffres, soit 20 bits ; un groupe en compte au plus quatre (16 bits).</li>
  <li><strong>Valide mais non canonique</strong> : la forme recommandée est <code>2001:db8::1</code>. Les deux écritures désignent la même adresse, mais un plan d'adressage, un enregistrement DNS ou une règle de pare-feu doivent utiliser la forme canonique pour que les recherches de texte fonctionnent.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : supprimer les zéros de fin (<code>a00</code> écrit <code>a</code>), remplacer un groupe nul isolé par <code>::</code> alors qu'une suite plus longue existe, oublier de compter les groupes visibles avant de développer.</p>`
    },
    {
      titre: "Reconnaître le type et la portée d'une adresse",
      niveau: 1,
      enonce: `
<p>En lisant les journaux et les sorties de commandes des machines de Transports Durand, vous relevez les adresses suivantes. Pour chacune, donnez son type et dites jusqu'où elle peut être utilisée (la machine elle-même, le lien, l'entreprise, Internet).</p>
<ol>
  <li><code>fe80::254%12</code>, affichée comme passerelle par <code>ipconfig</code> sur PC-SIE-012</li>
  <li><code>2001:db8:10:10::30</code>, configurée sur SRV-LNX01</li>
  <li><code>fd4b:91c2:7e05:20::15</code>, relevée sur le serveur d'une entreprise partenaire</li>
  <li><code>ff02::2</code>, destination d'un paquet émis par un poste qui démarre</li>
  <li><code>ff02::1:ff00:30</code>, destination d'un paquet ICMPv6 de type 135</li>
  <li><code>::1</code></li>
  <li><code>::</code>, adresse source d'un paquet émis par un poste qui vérifie son adresse</li>
  <li><code>::ffff:10.10.20.123</code>, dans le journal d'une application web</li>
  <li><code>fec0::1</code>, dans la documentation d'un vieil équipement</li>
</ol>`,
      correction: `
<table>
  <thead><tr><th>Adresse</th><th>Type</th><th>Portée et commentaire</th></tr></thead>
  <tbody>
    <tr><td>1. <code>fe80::254%12</code></td><td>Lien local (<code>fe80::/10</code>)</td><td>Le seul lien (le VLAN). <code>%12</code> est l'identifiant de zone Windows : le numéro de l'interface. C'est l'adresse de lien local du routeur, apprise par les annonces de routeur : la passerelle IPv6 est toujours une adresse de lien local.</td></tr>
    <tr><td>2. <code>2001:db8:10:10::30</code></td><td>Globale (<code>2000::/3</code>), mais dans le bloc de documentation <code>2001:db8::/32</code></td><td>Dans la réalité, une adresse globale est routée sur Internet. Ici, le préfixe de documentation tient lieu du préfixe que l'opérateur attribuerait ; le plan du cours lit « siège, VLAN 10, SRV-LNX01 ».</td></tr>
    <tr><td>3. <code>fd4b:91c2:7e05:20::15</code></td><td>Unique locale (ULA, <code>fc00::/7</code>)</td><td>L'entreprise partenaire, jamais Internet : c'est l'équivalent des adresses privées. Les 40 bits <code>4b:91c2:7e05</code> ont été tirés au hasard, ce qui rend improbable un conflit avec un autre réseau lors d'un VPN.</td></tr>
    <tr><td>4. <code>ff02::2</code></td><td>Multidiffusion (<code>ff00::/8</code>)</td><td>Le lien (<code>ff02</code>). Le groupe « tous les routeurs » : le poste envoie une sollicitation de routeur (RS, type 133).</td></tr>
    <tr><td>5. <code>ff02::1:ff00:30</code></td><td>Multidiffusion de nœud sollicité</td><td>Le lien. Elle vise les machines dont l'adresse se termine par les 24 bits <code>00:0030</code>, par exemple <code>2001:db8:10:10::30</code>. Le type 135 est une sollicitation de voisin (NS) : NDP cherche l'adresse MAC de SRV-LNX01.</td></tr>
    <tr><td>6. <code>::1</code></td><td>Bouclage</td><td>La machine elle-même, comme <code>127.0.0.1</code>.</td></tr>
    <tr><td>7. <code>::</code></td><td>Non spécifiée</td><td>« Pas encore d'adresse ». Un poste qui effectue la détection d'adresse dupliquée (DAD) n'a pas encore le droit d'utiliser l'adresse qu'il teste : il émet donc sa sollicitation avec la source <code>::</code>.</td></tr>
    <tr><td>8. <code>::ffff:10.10.20.123</code></td><td>Adresse IPv4 mappée</td><td>Ce n'est pas une adresse IPv6 réelle : l'application écoute en IPv6 et représente ainsi un client IPv4. Le client est PC-SIE-012, connecté en IPv4.</td></tr>
    <tr><td>9. <code>fec0::1</code></td><td>Ancienne adresse « site local » (<code>fec0::/10</code>)</td><td>Obsolète depuis 2004 : à remplacer par une ULA en <code>fd</code> si un adressage privé est vraiment nécessaire.</td></tr>
  </tbody>
</table>
<p><strong>Méthode</strong> : regardez le début de l'adresse. <code>2</code> ou <code>3</code> : globale ; <code>fe80</code> : lien local ; <code>fd</code> : ULA ; <code>ff</code> : multidiffusion, dont le deuxième octet donne la portée (<code>ff02</code> = lien) ; <code>::1</code> et <code>::</code> : cas particuliers.</p>`
    },
    {
      titre: "Calculer des identifiants EUI-64 et des adresses de nœud sollicité",
      niveau: 2,
      enonce: `
<ol>
  <li>L'interface du VLAN 20 de la passerelle du siège a l'adresse MAC <code>00:1a:2b:3c:4d:5e</code>. Calculez son identifiant d'interface EUI-64, puis l'adresse de lien local qu'elle obtiendrait par cette méthode.</li>
  <li>Un poste a l'adresse MAC <code>3c:52:82:1a:4f:07</code> et utilise EUI-64. Quelle adresse globale construit-il avec le préfixe annoncé <code>2001:db8:10:20::/64</code> ? Détaillez l'inversion du septième bit en binaire.</li>
  <li>Sur SRV-LNX01, la commande <code>ip -6 neigh</code> affiche un voisin <code>fe80::5054:ff:fe12:3456</code>. Cet identifiant est-il de type EUI-64 ? Si oui, retrouvez l'adresse MAC de la machine.</li>
  <li>Quelle adresse de nœud sollicité, et quelle adresse MAC de multidiffusion Ethernet, une machine doit-elle utiliser pour chercher le poste de la question 2 par son adresse globale ? Et pour le chercher par son adresse de lien local EUI-64 ? Que constatez-vous ?</li>
  <li>Le portable d'un commercial utilise EUI-64. Expliquez en deux phrases pourquoi c'est un problème de vie privée, et ce que font les systèmes actuels.</li>
</ol>`,
      correction: `
<p><strong>1.</strong></p>
<pre class="schema">
 Adresse MAC                00:1a:2b | 3c:4d:5e
 Insertion de ff:fe         00:1a:2b:ff:fe:3c:4d:5e
 Premier octet 00           0000 0000
 inversion du 7e bit        0000 0010  = 02
 Identifiant d'interface    021a:2bff:fe3c:4d5e
 Lien local                 fe80::21a:2bff:fe3c:4d5e
</pre>
<p>Le septième bit (bit universel/local) vaut 0 dans une adresse MAC attribuée par le constructeur : l'inversion le fait passer à 1. Écrire <code>001a</code> est l'erreur classique ; écrire <code>021a</code> puis l'abréger en <code>21a</code> est juste.</p>
<p><strong>2.</strong></p>
<pre class="schema">
 Adresse MAC                3c:52:82 | 1a:4f:07
 Insertion de ff:fe         3c:52:82:ff:fe:1a:4f:07
 Premier octet 3c           0011 1100
 inversion du 7e bit        0011 1110  = 3e
 Identifiant d'interface    3e52:82ff:fe1a:4f07
 Adresse globale            2001:db8:10:20:3e52:82ff:fe1a:4f07
</pre>
<p>Le septième bit en partant de la gauche est celui qui vaut 2 en décimal. Inverser ce bit revient donc à ajouter 2 au premier octet s'il était à 0, à retirer 2 s'il était à 1.</p>
<p><strong>3.</strong> Oui : l'identifiant s'écrit en entier <code>5054:00ff:fe12:3456</code>, et l'on retrouve le motif <code>ff:fe</code> au milieu des 64 bits. On fait le calcul à l'envers : on retire <code>ff:fe</code>, ce qui laisse <code>50:54:00</code> et <code>12:34:56</code>, puis on réinverse le septième bit du premier octet : <code>50</code> = <code>0101 0000</code> devient <code>0101 0010</code> = <code>52</code>. L'adresse MAC est <strong><code>52:54:00:12:34:56</code></strong>. Remarquez que le voisin est connu par son adresse de lien local : NDP l'utilise même lorsque des adresses globales existent.</p>
<p><strong>4.</strong> L'adresse de nœud sollicité est <code>ff02::1:ff</code> suivi des 24 derniers bits de l'adresse cherchée, ici <code>1a:4f07</code> : <strong><code>ff02::1:ff1a:4f07</code></strong>. L'adresse MAC de multidiffusion est <code>33:33</code> suivi des 32 derniers bits de cette adresse de groupe : <strong><code>33:33:ff:1a:4f:07</code></strong>. Pour l'adresse de lien local <code>fe80::3e52:82ff:fe1a:4f07</code>, le résultat est <strong>exactement le même</strong>, puisque les 24 derniers bits sont identiques. Un seul abonnement suffit donc au poste pour ses deux adresses : c'est l'intérêt de construire le groupe à partir de la fin de l'adresse.</p>
<p><strong>5.</strong> Avec EUI-64, les 64 derniers bits de l'adresse restent les mêmes sur tous les réseaux, au bureau, à l'hôtel ou au café : un site web ou un observateur peut reconnaître et suivre l'appareil d'un réseau à l'autre. Les systèmes actuels utilisent des identifiants stables mais opaques (RFC 7217), qui changent d'un réseau à l'autre, et des adresses temporaires aléatoires (RFC 8981) pour les connexions sortantes ; c'est le comportement par défaut de Windows 10 et 11.</p>`
    },
    {
      titre: "Diagnostiquer des lenteurs dans un réseau « sans IPv6 »",
      niveau: 2,
      enonce: `
<p>Transports Durand n'a pas encore déployé IPv6. Ce matin, plusieurs utilisateurs du VLAN 20 se plaignent : l'ouverture des sites web prend plusieurs secondes, puis la page s'affiche normalement. Sur PC-SIE-012, <code>ipconfig</code> affiche :</p>
<pre class="terminal">Carte Ethernet Ethernet :

   Suffixe DNS propre à la connexion. . . : ad.durand-transports.example
   Adresse IPv6. . . . . . . . . . . . . .: 2001:db8:bad:1:9c4e:21f7:c3a0:5e12
   Adresse IPv6 temporaire . . . . . . . .: 2001:db8:bad:1:e1d5:6a28:b7c:91f3
   Adresse IPv6 de liaison locale. . . . .: fe80::5d1c:8a3e:19b2:7c41%12
   Adresse IPv4. . . . . . . . . . . . . .: 10.10.20.123
   Masque de sous-réseau. . . . . . . . . : 255.255.255.0
   Passerelle par défaut. . . . . . . . . : fe80::c2a5:11ff:fe8d:2e04%12
                                       10.10.20.254</pre>
<ol>
  <li>Classez les quatre adresses IPv6 de cette sortie par type. Comment le poste a-t-il obtenu ses adresses globales ? Les identifiants d'interface sont-ils de type EUI-64 ?</li>
  <li>Puisque l'entreprise n'a pas déployé IPv6, d'où peuvent venir ce préfixe et cette passerelle ?</li>
  <li>Quelle information l'adresse de la passerelle IPv6 vous donne-t-elle pour retrouver l'équipement en cause ?</li>
  <li>Expliquez le lien entre cette situation et les lenteurs constatées.</li>
  <li>Quelles commandes PowerShell lancez-vous pour confirmer le diagnostic ? Que doivent-elles montrer ?</li>
  <li>Le responsable propose de décocher IPv6 dans les propriétés de la carte de tous les postes. Que lui répondez-vous, et quelle mesure durable proposez-vous ?</li>
</ol>`,
      correction: `
<ol>
  <li><code>2001:db8:bad:1:9c4e:21f7:c3a0:5e12</code> et <code>2001:db8:bad:1:e1d5:6a28:b7c:91f3</code> sont deux adresses <strong>globales</strong> du même préfixe <code>2001:db8:bad:1::/64</code> : l'une stable, l'autre temporaire. <code>fe80::5d1c:8a3e:19b2:7c41%12</code> est l'adresse de <strong>lien local</strong> du poste, et <code>fe80::c2a5:11ff:fe8d:2e04%12</code> celle de la passerelle. Le poste a construit ses adresses globales par <strong>SLAAC</strong>, à partir d'un préfixe reçu dans une annonce de routeur. Ses identifiants n'ont pas le motif <code>ff:fe</code> : ils sont aléatoires, comportement par défaut de Windows 11.</li>
  <li>Une <strong>annonce de routeur</strong> (RA) a forcément été émise sur le VLAN 20 : c'est le seul moyen pour un poste d'apprendre un préfixe et une passerelle IPv6 par SLAAC. Comme aucun routeur de l'entreprise n'est configuré en IPv6, il s'agit d'un équipement non autorisé : un petit routeur personnel, une box ou un point d'accès branché sur une prise réseau, comme dans le cas réel du cours.</li>
  <li>L'identifiant de la passerelle contient <code>ff:fe</code> : il est de type EUI-64. En retirant <code>ff:fe</code> et en réinversant le septième bit (<code>c2</code> = <code>1100 0010</code> devient <code>1100 0000</code> = <code>c0</code>), on obtient l'adresse MAC <strong><code>c0:a5:11:8d:2e:04</code></strong>. Ses trois premiers octets désignent le constructeur ; l'adresse complète permet de retrouver la prise sur laquelle l'équipement est branché, dans la table d'adresses MAC du commutateur.</li>
  <li>Les systèmes préfèrent IPv6 lorsqu'ils ont une adresse globale et qu'un nom possède un enregistrement AAAA. Le poste tente donc de joindre les sites en IPv6 par la passerelle pirate, qui ne mène nulle part ; il n'obtient pas de réponse et bascule ensuite en IPv4 (algorithme <em>Happy Eyeballs</em> dans les navigateurs, attente plus longue dans d'autres applications). D'où le délai, puis l'affichage normal.</li>
  <li>
<pre><code class="lang-powershell">Get-NetIPAddress -AddressFamily IPv6 | Format-Table IPAddress, PrefixOrigin, SuffixOrigin
Get-NetNeighbor -AddressFamily IPv6 -InterfaceIndex 12
ping fe80::c2a5:11ff:fe8d:2e04%12</code></pre>
<p>La première commande doit montrer <code>PrefixOrigin</code> à <code>RouterAdvertisement</code> pour les deux adresses globales, et <code>SuffixOrigin</code> à <code>Random</code> : elles viennent bien d'une annonce. La deuxième affiche le cache des voisins, avec la passerelle <code>fe80::c2a5:11ff:fe8d:2e04</code> et son adresse MAC, affichée <code>C0-A5-11-8D-2E-04</code>. Constater ce même préfixe sur plusieurs postes du VLAN confirme la source commune. Le <code>ping</code> de la passerelle par son adresse de lien local, avec l'identifiant de zone <code>%12</code>, montre que l'équipement est bien présent sur le VLAN.</p></li>
  <li>Décocher IPv6 n'est pas une bonne pratique : Microsoft considère IPv6 comme un composant à part entière de Windows, certaines fonctions s'appuient dessus, et c'est une configuration non testée. La solution immédiate est de <strong>débrancher l'équipement</strong> en cause. La mesure durable est d'activer <strong>RA Guard</strong> sur les commutateurs, pour bloquer les annonces de routeur sur les ports des utilisateurs, puis, à terme, de déployer IPv6 de façon maîtrisée. Un réseau « sans IPv6 » est un réseau IPv6 non maîtrisé.</li>
</ol>`
    },
    {
      titre: "Adapter le plan IPv6 de Transports Durand à un préfixe /56",
      niveau: 3,
      enonce: `
<p>Le cours a préparé un plan IPv6 en supposant un /48 par site. L'opérateur retenu n'attribue finalement qu'un <strong>/56</strong> par site : <code>2001:db8:4c:1e00::/56</code> pour le siège et <code>2001:db8:4c:2f00::/56</code> pour l'agence de Grenoble (préfixes de documentation).</p>
<ol>
  <li>Combien de réseaux /64 chaque site peut-il créer ? Quelles valeurs peut prendre le quatrième groupe des préfixes /64 du siège ?</li>
  <li>Proposez le préfixe /64 des VLAN 10, 20, 30, 40 et 99 du siège, celui des liaisons d'infrastructure et celui du VLAN 20 de l'agence, en conservant la convention « identifiant de sous-réseau = numéro de VLAN ». Pourquoi est-ce possible ici ?</li>
  <li>Donnez l'adresse globale de SRV-LNX01, celle de SRV-DC01 et les deux adresses de la passerelle du VLAN 20 du siège, selon les conventions du cours.</li>
  <li>L'entreprise prévoit un jour un VLAN 120 pour des caméras. Pourquoi la convention ne fonctionne-t-elle plus pour ce VLAN ? Que faut-il faire ?</li>
  <li>Indiquez, pour les postes du VLAN 20, le Wi-Fi invités et les serveurs, le mode d'obtention des adresses et les valeurs des indicateurs M et O des annonces de routeur. Justifiez le choix pour le Wi-Fi invités.</li>
  <li>Quelles sont les deux précautions de sécurité indispensables, que le plan IPv4 avec NAT rendait moins visibles ?</li>
  <li>Le prestataire propose de découper le /56 en /72 « pour avoir plus de réseaux ». Que lui répondez-vous ?</li>
</ol>`,
      correction: `
<ol>
  <li>Un /56 laisse 64 − 56 = <strong>8 bits</strong> d'identifiant de sous-réseau : 2<sup>8</sup> = <strong>256 réseaux /64</strong> par site, contre 65 536 avec un /48. Les huit bits libres sont les deux derniers chiffres hexadécimaux du quatrième groupe : celui-ci va de <code>1e00</code> à <code>1eff</code>. Le préfixe du site, lui, impose les deux premiers chiffres <code>1e</code> (<code>0001 1110</code>).</li>
  <li>
<pre class="schema">
 2001:db8:4c:1e00::/56       Siège de Lyon (256 réseaux /64)
   2001:db8:4c:1e10::/64     VLAN 10 SERVEURS
   2001:db8:4c:1e20::/64     VLAN 20 UTILISATEURS
   2001:db8:4c:1e30::/64     VLAN 30 VOIP
   2001:db8:4c:1e40::/64     VLAN 40 WIFI-INVITES
   2001:db8:4c:1e99::/64     VLAN 99 ADMIN
   2001:db8:4c:1eff::/64     Liaisons d'infrastructure

 2001:db8:4c:2f00::/56       Agence de Grenoble
   2001:db8:4c:2f20::/64     VLAN 20 utilisateurs
</pre>
<p>C'est possible parce que les numéros de VLAN 10 à 99 s'écrivent avec deux chiffres, tous valides en hexadécimal, et tiennent donc dans les huit bits disponibles : même <code>99</code>, lu en hexadécimal, vaut 153, inférieur à 256. Comme dans le cours, <code>1e20</code> ne « vaut » pas 20 en décimal : seule compte la lisibilité.</p></li>
  <li>SRV-LNX01 : <code>2001:db8:4c:1e10::30</code> ; SRV-DC01 : <code>2001:db8:4c:1e10::10</code> (le dernier octet IPv4 est repris). Passerelle du VLAN 20 : <code>2001:db8:4c:1e20::254</code> en adresse globale et <code>fe80::254</code> en lien local, configurée manuellement ; c'est cette dernière que les postes verront comme passerelle.</li>
  <li><code>120</code> compte trois chiffres : <code>1e120</code> aurait cinq chiffres, ce qui est impossible, et <code>0x120</code> = 288 dépasse les 256 valeurs disponibles. La convention se rompt : il faut choisir un identifiant libre (par exemple <code>2001:db8:4c:1e12::/64</code>, s'il n'existe pas de VLAN 12), et l'inscrire dans le tableau de correspondance du plan d'adressage. Avec un /48, l'identifiant <code>120</code> aurait tenu dans les 16 bits disponibles : c'est l'une des raisons pour lesquelles on recommande un /48 aux entreprises.</li>
  <li>
<table>
  <thead><tr><th>Réseau</th><th>Mode</th><th>Indicateurs</th></tr></thead>
  <tbody>
    <tr><td>VLAN 20 UTILISATEURS</td><td>SLAAC, DNS annoncés dans les RA (option RDNSS), DHCPv6 sans état pour le nom de domaine et les systèmes qui le préfèrent</td><td>M = 0, O = 1</td></tr>
    <tr><td>VLAN 40 WIFI-INVITES</td><td>SLAAC seul, DNS par RDNSS</td><td>M = 0, O = 0</td></tr>
    <tr><td>VLAN 10 SERVEURS</td><td>Adresses statiques, documentées et enregistrées dans le DNS</td><td>Indifférents pour les serveurs configurés en statique ; les RA restent indispensables pour la passerelle</td></tr>
  </tbody>
</table>
<p>Pour le Wi-Fi invités, le DHCPv6 avec état est exclu : Android, historiquement, ne sait pas obtenir une adresse par DHCPv6 avec état, et les smartphones resteraient sans IPv6. Rappelez-vous aussi que DHCPv6 ne fournit jamais la passerelle : quel que soit le mode, le routeur doit envoyer des annonces.</p></li>
  <li><strong>Le filtrage</strong> : sans NAT, chaque poste a une adresse globale joignable ; FW-SIE-01 doit interdire en IPv6 toute connexion entrante non autorisée, avec une politique écrite pour les deux protocoles, tout en laissant passer les messages ICMPv6 indispensables à NDP et à la découverte de la MTU. <strong>Le contrôle des annonces de routeur</strong> : activer RA Guard sur les ports des utilisateurs, pour qu'aucun équipement non autorisé ne puisse se déclarer passerelle.</li>
  <li>Refus : un réseau local IPv6 est toujours un <strong>/64</strong>. SLAAC exige un identifiant d'interface de 64 bits ; avec un /72, les postes ne pourraient plus s'autoconfigurer. Et 256 réseaux suffisent largement à une entreprise de deux sites qui en utilise sept.</li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Combien de bits compte une adresse IPv6 ?", choix: ["32", "64", "128", "256"], bonne: 2, explication: "Une adresse IPv6 compte 128 bits, écrits en 8 groupes de 16 bits. 32 bits est la taille d'une adresse IPv4, et 64 bits la taille de l'identifiant d'interface, c'est-à-dire la moitié de l'adresse." },
      { q: "Quelle est la forme canonique de 2001:0db8:0000:0000:0001:0000:0000:0001 ?", choix: ["2001:db8::1:0:0:1", "2001:db8::1::1", "2001:db8:0:0:1::1", "2001:db8:0:0:1:0:0:1"], bonne: 0, explication: "Deux suites de deux groupes nuls sont de même longueur : la RFC 5952 fait remplacer la première par ::. 2001:db8::1::1 est invalide (deux ::) ; 2001:db8:0:0:1::1 désigne la même adresse mais n'est pas la forme recommandée ; la dernière n'est pas abrégée." },
      { q: "Une adresse commence par fe80. De quel type est-elle ?", choix: ["Globale", "Unique locale (ULA)", "Multidiffusion", "Lien local"], bonne: 3, explication: "fe80::/10 désigne les adresses de lien local, présentes sur toute interface IPv6 et jamais routées. Une globale commence par 2 ou 3, une ULA par fd en pratique, une adresse de multidiffusion par ff." },
      { q: "Quelle est la taille standard d'un réseau local (un VLAN) en IPv6 ?", choix: ["/48", "/64", "/56", "/120"], bonne: 1, explication: "Un réseau local est presque toujours un /64 : les 64 bits restants forment l'identifiant d'interface, et SLAAC exige un /64. /48 et /56 sont les préfixes qu'un opérateur attribue à un site, qui les découpe en /64." },
      { q: "Une entreprise reçoit un /48. Combien de réseaux /64 peut-elle créer ?", choix: ["256", "4 096", "65 536", "16 777 216"], bonne: 2, explication: "Entre /48 et /64, il reste 16 bits d'identifiant de sous-réseau, soit 2^16 = 65 536 réseaux. 256 réseaux correspondent à un /56 (8 bits)." },
      { q: "Sous Linux, ping -6 fe80::254 échoue alors que ping -6 fe80::254%enp0s3 répond. Pourquoi ?", choix: ["Une adresse de lien local doit être accompagnée de l'interface (identifiant de zone)", "Le routeur bloque les ping sans identifiant", "fe80::254 n'est pas une adresse valide", "ping -6 ne fonctionne qu'avec les adresses globales"], bonne: 0, explication: "La même adresse de lien local peut exister sur plusieurs interfaces : le système doit savoir sur quel lien envoyer le paquet. On ajoute l'identifiant de zone, %enp0s3 sous Linux ou le numéro d'interface (%12) sous Windows. L'adresse est valide et ping -6 accepte les adresses de lien local." },
      { q: "Quel protocole IPv6 remplace ARP ?", choix: ["DHCPv6", "NDP, qui s'appuie sur ICMPv6", "SLAAC", "RA Guard"], bonne: 1, explication: "Le protocole de découverte des voisins (NDP) résout les adresses MAC avec les messages ICMPv6 de sollicitation (135) et d'annonce de voisin (136), en multidiffusion de nœud sollicité. DHCPv6 et SLAAC attribuent des adresses, RA Guard est une fonction de sécurité des commutateurs." },
      { q: "Un administrateur bloque tout ICMPv6 sur un pare-feu interne « par sécurité ». Quelle conséquence est la plus probable ?", choix: ["Aucune, ICMPv6 ne sert qu'au ping", "Seul le ping est bloqué", "Les machines ne trouvent plus ni leurs voisins ni leur routeur, et la découverte de la MTU échoue", "Les adresses de lien local disparaissent"], bonne: 2, explication: "NDP repose entièrement sur ICMPv6 : sans lui, plus de résolution d'adresses MAC ni d'annonces de routeur, et la découverte de la MTU du chemin échoue. Le pare-feu doit laisser passer les messages ICMPv6 indispensables (RFC 4890). Les adresses de lien local existent toujours, mais deviennent inutilisables." },
      { q: "Une annonce de routeur porte les indicateurs M = 0 et O = 1. Comment l'hôte se configure-t-il ?", choix: ["Adresse et options par DHCPv6 avec état", "Adresse par SLAAC, DNS et autres options par DHCPv6 sans état", "Adresse par SLAAC, sans aucun DHCPv6", "Adresse statique obligatoire"], bonne: 1, explication: "M = 0 : pas de DHCPv6 pour l'adresse, qui est construite par SLAAC. O = 1 : les autres informations (DNS, nom de domaine) sont demandées à un serveur DHCPv6 sans état. M = 1 signifierait DHCPv6 avec état ; M = 0 et O = 0, SLAAC seul." },
      { q: "Quelle information un serveur DHCPv6 ne fournit-il jamais ?", choix: ["Les serveurs DNS", "Le nom de domaine", "Une adresse IPv6", "La passerelle par défaut"], bonne: 3, explication: "La passerelle par défaut vient toujours des annonces de routeur : sans RA, rien ne fonctionne, même avec un serveur DHCPv6. Les serveurs DNS et le nom de domaine sont des options DHCPv6, et le mode avec état attribue des adresses." },
      { q: "Quel identifiant d'interface EUI-64 correspond à l'adresse MAC 00:1a:2b:3c:4d:5e ?", choix: ["1a:2bff:fe3c:4d5e", "21a:2bff:fe3c:4d5e", "1a2b:3cff:fe4d:5e00", "21a:2bfe:ff3c:4d5e"], bonne: 1, explication: "On insère ff:fe au milieu (00:1a:2b:ff:fe:3c:4d:5e), puis on inverse le 7e bit du premier octet : 00 devient 02, d'où 021a:2bff:fe3c:4d5e, abrégé 21a:2bff:fe3c:4d5e. La première réponse oublie l'inversion, la troisième place mal ff:fe, la quatrième inverse ff et fe." },
      { q: "Quelle adresse de nœud sollicité NDP utilise-t-il pour chercher 2001:db8:10:10::30 ?", choix: ["ff02::1", "ff02::2", "ff02::1:ff00:30", "ff02::1:2"], bonne: 2, explication: "L'adresse de nœud sollicité est ff02::1:ff suivi des 24 derniers bits de l'adresse cherchée (00:0030). ff02::1 désigne tous les nœuds du lien, ff02::2 tous les routeurs, ff02::1:2 les serveurs et relais DHCPv6." },
      { q: "Dans une PME « sans IPv6 », des postes ont soudain des adresses IPv6 globales et une passerelle fe80 inconnue, et le web devient lent. Quelle est la cause la plus probable ?", choix: ["Un serveur DHCPv6 mal configuré", "Une panne du serveur DNS", "La fin du bail DHCP IPv4", "Un équipement non autorisé qui envoie des annonces de routeur"], bonne: 3, explication: "Préfixe et passerelle IPv6 ne peuvent venir que d'annonces de routeur. Les postes, qui préfèrent IPv6, tentent de passer par ce faux routeur puis basculent en IPv4, d'où les délais. On retire l'équipement et on active RA Guard. Un DHCPv6 ne fournit jamais la passerelle." },
      { q: "Un collègue propose de décocher IPv6 sur tous les postes Windows pour éviter les problèmes. Quelle réponse est conforme au cours ?", choix: ["Ce n'est pas une bonne pratique : si une application pose problème, on fait passer IPv4 en priorité selon la procédure de Microsoft", "C'est la recommandation officielle de Microsoft", "C'est indispensable tant qu'IPv6 n'est pas déployé", "C'est sans effet, Windows réactive IPv6 au démarrage"], bonne: 0, explication: "Microsoft considère IPv6 comme un composant à part entière de Windows, et la désactivation n'est pas une configuration testée. En cas de problème applicatif, on donne la priorité à IPv4 ; contre les annonces pirates, on active RA Guard sur les commutateurs." }
    ]
  },
  tp: {
    titre: "Explorer IPv6 sur le lien local entre PC-SIE-012 et SRV-LNX01",
    duree: "2 h",
    objectif: "Observer les adresses IPv6 qu'un poste Windows 11 et un serveur Debian 13 se donnent seuls, joindre le lien local avec un identifiant de zone, poser des adresses statiques du plan de Transports Durand, puis observer NDP et la détection d'adresse dupliquée.",
    materiel: [
      "La VM Windows 11 PC-SIE-012 des TP du module, carte réseau sur le réseau interne VirtualBox LAB",
      "La VM Debian 13 SRV-LNX01 (interface enp0s3), carte réseau sur le réseau interne LAB",
      "Les outils sipcalc (installé au TP m06-c03) et tcpdump sur SRV-LNX01 ; s'ils manquent, installez-les avec sudo apt install sipcalc tcpdump en basculant temporairement la carte en mode NAT de l'hyperviseur",
      "Une console PowerShell ouverte en administrateur sur PC-SIE-012, deux consoles sur SRV-LNX01 (la console de la VM et une seconde session, par exemple avec Alt+F2)"
    ],
    etapes: [
      { titre: "Relever les adresses IPv6 existantes", html: `
<p>Le réseau <code>LAB</code> ne contient ni routeur ni serveur DHCP. Sur SRV-LNX01 :</p>
<pre><code class="lang-bash">ip link show enp0s3      # adresse MAC (ligne link/ether)
ip -6 a show enp0s3      # adresses IPv6 de l'interface
ip -6 r                  # routes IPv6</code></pre>
<p>Exemple représentatif (sous VirtualBox, l'adresse MAC commence par <code>08:00:27</code>) :</p>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ ip -6 a show enp0s3
2: enp0s3: &lt;BROADCAST,MULTICAST,UP,LOWER_UP&gt; mtu 1500 state UP qlen 1000
    inet6 fe80::a00:27ff:fe5d:1c3a/64 scope link
       valid_lft forever preferred_lft forever
adm.dupont@SRV-LNX01:~$ ip -6 r
fe80::/64 dev enp0s3 proto kernel metric 256 pref medium</pre>
<p>Sur PC-SIE-012, dans PowerShell :</p>
<pre><code class="lang-powershell">ipconfig
Get-NetIPAddress -AddressFamily IPv6 | Format-Table IPAddress, InterfaceIndex, PrefixOrigin, SuffixOrigin
Get-NetAdapter | Format-Table Name, InterfaceIndex, MacAddress</code></pre>
<p>Notez pour chaque machine : l'adresse MAC, l'adresse de lien local, le numéro d'interface Windows (le nombre après <code>%</code>, aussi visible dans la colonne <code>InterfaceIndex</code>). Constatez qu'il n'y a <strong>aucune adresse globale ni passerelle IPv6</strong> : sans routeur, personne n'envoie d'annonce de routeur, donc ni SLAAC ni route par défaut. Seule l'adresse de lien local, que chaque interface se génère seule, est présente. Dans la sortie de <code>Get-NetIPAddress</code>, retrouvez <code>::1</code> (le bouclage) et la valeur <code>Link</code> de <code>SuffixOrigin</code> pour l'adresse de lien local.</p>` },
      { titre: "Identifier la méthode de construction des identifiants", html: `
<p>Calculez <strong>à la main</strong> l'identifiant EUI-64 de l'adresse MAC de SRV-LNX01 (insertion de <code>ff:fe</code>, inversion du septième bit du premier octet), puis comparez-le aux 64 derniers bits de son adresse de lien local. Avec l'adresse MAC <code>08:00:27:5d:1c:3a</code> de l'exemple, on obtient <code>0a00:27ff:fe5d:1c3a</code> (<code>08</code> = <code>0000 1000</code> devient <code>0000 1010</code> = <code>0a</code>).</p>
<ul>
  <li>Si vous retrouvez exactement votre calcul, le serveur utilise EUI-64 pour cette adresse.</li>
  <li>Si l'identifiant ne présente pas le motif <code>ff:fe</code>, le système utilise des identifiants opaques : le cours rappelle que la méthode dépend de la distribution et de l'outil de configuration du réseau.</li>
</ul>
<p>Faites la même comparaison pour PC-SIE-012 : vous ne devez pas retrouver l'adresse MAC dans l'identifiant de lien local, car Windows 11 utilise des identifiants aléatoires. Vérifiez enfin votre écriture avec <code>sipcalc</code> sur le serveur, qui développe et compresse l'adresse :</p>
<pre><code class="lang-bash">sipcalc fe80::a00:27ff:fe5d:1c3a/64</code></pre>
<p>Remplacez l'adresse par la vôtre et relevez les lignes <em>Expanded Address</em> et <em>Compressed address</em>.</p>` },
      { titre: "Joindre le voisin par son adresse de lien local", html: `
<p>Le pare-feu de Windows bloque par défaut les demandes d'écho entrantes sur certains profils. Vérifiez la règle correspondante et activez-la si elle ne l'est pas :</p>
<pre><code class="lang-powershell">Get-NetFirewallRule -Name FPS-ICMP6-ERQ-In | Format-Table Name, Enabled, Profile
Enable-NetFirewallRule -Name FPS-ICMP6-ERQ-In</code></pre>
<p>Depuis SRV-LNX01, testez d'abord sans identifiant de zone, puis avec (remplacez l'adresse par celle du poste) :</p>
<pre><code class="lang-bash">ping -6 -c 4 fe80::5d1c:8a3e:19b2:7c41
ping -6 -c 4 fe80::5d1c:8a3e:19b2:7c41%enp0s3</code></pre>
<p>La première commande échoue (le message exact dépend de la version de <code>ping</code>) : le système ne sait pas sur quel lien envoyer le paquet. La seconde répond. Depuis PC-SIE-012, faites de même avec le numéro d'interface relevé à l'étape 1 (ici 12) :</p>
<pre><code class="lang-cmd">ping fe80::a00:27ff:fe5d:1c3a%12</code></pre>
<p>Notez que les réponses n'affichent pas de TTL : le champ équivalent de l'en-tête IPv6 s'appelle <em>Hop Limit</em>.</p>` },
      { titre: "Lire le cache des voisins", html: `
<pre><code class="lang-bash">ip -6 neigh show dev enp0s3</code></pre>
<pre><code class="lang-powershell">Get-NetNeighbor -AddressFamily IPv6 -InterfaceIndex 12</code></pre>
<p>Sur chaque machine, retrouvez l'adresse de lien local du voisin et son adresse MAC : c'est l'équivalent IPv6 du cache ARP, rempli par NDP. Sous Windows, vous verrez aussi des entrées permanentes pour des adresses en <code>ff02::</code> associées à des adresses MAC en <code>33-33-…</code> : ce sont les groupes de multidiffusion, dont les adresses MAC se déduisent directement de l'adresse IPv6 (<code>33:33</code> suivi des 32 derniers bits).</p>` },
      { titre: "Poser des adresses statiques du plan", html: `
<p>Faute de routeur, les deux machines doivent être dans le <strong>même /64</strong> pour communiquer. On place donc provisoirement le poste dans le préfixe du VLAN 10 du plan du cours, <code>2001:db8:10:10::/64</code>. Sur SRV-LNX01 (adresse temporaire, perdue au redémarrage) :</p>
<pre><code class="lang-bash">sudo ip -6 addr add 2001:db8:10:10::30/64 dev enp0s3
ip -6 a show enp0s3
ip -6 r</code></pre>
<p>Sur PC-SIE-012 (remplacez 12 par votre numéro d'interface) :</p>
<pre><code class="lang-powershell">New-NetIPAddress -InterfaceIndex 12 -IPAddress 2001:db8:10:10::123 -PrefixLength 64
ipconfig
ping -6 2001:db8:10:10::30</code></pre>
<p>Vérifiez que le serveur affiche désormais deux adresses (<code>scope global</code> et <code>scope link</code>) et une route <code>2001:db8:10:10::/64</code>, mais toujours <strong>aucune route par défaut</strong>. Depuis le serveur, <code>ping -6 -c 4 2001:db8:10:10::123</code> doit répondre sans identifiant de zone : une adresse globale n'est pas ambiguë. Contrôlez enfin la forme compressée avec <code>sipcalc 2001:db8:10:10::30/64</code>.</p>` },
      { titre: "Observer NDP en action", html: `
<p>Avant la capture, calculez à la main l'adresse de nœud sollicité de <code>2001:db8:10:10::123</code> et l'adresse MAC de multidiffusion correspondante. Videz ensuite le cache des voisins du serveur et lancez la capture dans la première console :</p>
<pre><code class="lang-bash">sudo ip -6 neigh flush dev enp0s3
sudo tcpdump -i enp0s3 -n -e icmp6</code></pre>
<p>Dans la seconde console, lancez <code>ping -6 -c 2 2001:db8:10:10::123</code>, puis arrêtez la capture avec <kbd>Ctrl</kbd>+<kbd>C</kbd>. Exemple représentatif des deux premières lignes (horodatages et adresse MAC du poste inventés) :</p>
<pre class="terminal">10:42:07.112233 08:00:27:5d:1c:3a &gt; 33:33:ff:00:01:23, ethertype IPv6 (0x86dd), length 86: 2001:db8:10:10::30 &gt; ff02::1:ff00:123: ICMP6, neighbor solicitation, who has 2001:db8:10:10::123, length 32
10:42:07.112671 08:00:27:a4:6b:12 &gt; 08:00:27:5d:1c:3a, ethertype IPv6 (0x86dd), length 86: 2001:db8:10:10::123 &gt; 2001:db8:10:10::30: ICMP6, neighbor advertisement, tgt is 2001:db8:10:10::123, length 32</pre>
<p>Vérifiez que votre calcul est juste : la sollicitation de voisin part vers <code>ff02::1:ff00:123</code> et la MAC <code>33:33:ff:00:01:23</code>, pas vers une adresse de diffusion ; l'annonce de voisin revient en unicast. Viennent ensuite les demandes et réponses d'écho. Comparez avec la requête ARP du module m05, envoyée à <code>ff:ff:ff:ff:ff:ff</code> : ici, les autres machines du lien ne sont pas dérangées.</p>` },
      { titre: "Provoquer une détection d'adresse dupliquée", html: `
<p>Sur PC-SIE-012, attribuez l'adresse déjà utilisée par le serveur, puis consultez son état :</p>
<pre><code class="lang-powershell">New-NetIPAddress -InterfaceIndex 12 -IPAddress 2001:db8:10:10::30 -PrefixLength 64
Get-NetIPAddress -IPAddress 2001:db8:10:10::30 | Format-Table IPAddress, AddressState
Remove-NetIPAddress -IPAddress 2001:db8:10:10::30 -Confirm:$false</code></pre>
<p>La colonne <code>AddressState</code> doit indiquer <code>Duplicate</code> (si elle affiche encore <code>Tentative</code>, relancez la deuxième commande quelques secondes plus tard) : avant d'utiliser l'adresse, Windows a envoyé une sollicitation de voisin depuis <code>::</code>, SRV-LNX01 a répondu qu'il la possédait, et Windows renonce à l'utiliser. Faites l'expérience inverse sur le serveur :</p>
<pre><code class="lang-bash">sudo ip -6 addr add 2001:db8:10:10::123/64 dev enp0s3
ip -6 a show enp0s3
sudo ip -6 addr del 2001:db8:10:10::123/64 dev enp0s3</code></pre>
<p>La ligne de l'adresse <code>2001:db8:10:10::123</code> doit porter les mentions <code>tentative</code> et <code>dadfailed</code> : le noyau ne l'utilisera pas.</p>` },
      { titre: "Remettre le laboratoire en état et conclure", html: `
<pre><code class="lang-bash">sudo ip -6 addr del 2001:db8:10:10::30/64 dev enp0s3</code></pre>
<pre><code class="lang-powershell">Remove-NetIPAddress -IPAddress 2001:db8:10:10::123 -Confirm:$false</code></pre>
<p>Vérifiez avec <code>ip -6 a</code> et <code>ipconfig</code> qu'il ne reste que les adresses de lien local. Rédigez ensuite en cinq lignes ce qui changerait si un routeur du VLAN envoyait des annonces avec le préfixe <code>2001:db8:10:20::/64</code> : adresses que construirait chaque machine, passerelle par défaut affichée, origine visible dans <code>Get-NetIPAddress</code>, route ajoutée côté Linux (mot-clé <code>proto ra</code>).</p>` }
    ],
    verification: [
      "Avant toute configuration, chaque machine n'a qu'une adresse de lien local (plus ::1) et aucune route IPv6 par défaut, faute d'annonce de routeur",
      "La méthode de construction de l'identifiant de SRV-LNX01 (EUI-64 ou opaque) est justifiée par un calcul écrit, et l'identifiant aléatoire de PC-SIE-012 est constaté",
      "Le ping de lien local échoue sans identifiant de zone et réussit avec %enp0s3 sous Linux et %numéro sous Windows",
      "Les deux machines se joignent en 2001:db8:10:10::30 et 2001:db8:10:10::123 sans identifiant de zone",
      "La capture tcpdump montre une sollicitation de voisin vers ff02::1:ff00:123 et la MAC 33:33:ff:00:01:23, conformes au calcul préalable",
      "L'adresse dupliquée est refusée des deux côtés (état Duplicate sous Windows, mention dadfailed sous Linux)",
      "En fin de TP, seules les adresses de lien local subsistent"
    ],
    pourAllerPlusLoin: `
<p>Installez Wireshark sur PC-SIE-012 (prise en main au chapitre m05-c03) et capturez avec le filtre d'affichage <code>icmpv6</code>, puis désactivez et réactivez la carte réseau du poste (<code>Disable-NetAdapter</code> puis <code>Enable-NetAdapter</code>, avec le nom relevé à l'étape 1). Repérez les sollicitations de routeur (type 133) vers <code>ff02::2</code>, restées sans réponse, et la détection d'adresse dupliquée de l'adresse de lien local (type 135, source <code>::</code>). Réfléchissez ensuite : si un collègue démarrait sur le réseau <code>LAB</code> une VM qui envoie des annonces de routeur, que verriez-vous apparaître sur PC-SIE-012, et quelle fonction des commutateurs l'empêcherait sur un vrai réseau d'entreprise ?</p>`
  }
});

COURSE.registerExos({
  id: "m05-c01",
  exercices: [
    {
      titre: "Classer des réseaux et des architectures",
      niveau: 1,
      enonce: `
<p>Pour chacune des situations suivantes, rencontrées chez Transports Durand ou chez ses partenaires, indiquez : (a) la catégorie de réseau concernée (PAN, LAN, WLAN, MAN ou WAN) ; (b) quand la question se pose, l'architecture utilisée (client-serveur ou pair à pair).</p>
<ol>
  <li>Un commercial écoute ses messages vocaux avec un casque Bluetooth relié à son smartphone.</li>
  <li>Le poste <code>PC-SIE-012</code>, branché par câble au siège de Lyon, ouvre un fichier sur le serveur <code>SRV-FIC01</code>.</li>
  <li>Une préparatrice de l'entrepôt de Grenoble scanne des colis avec un terminal relié au Wi-Fi de l'agence.</li>
  <li>Le logiciel de l'agence de Grenoble interroge la base de données hébergée au siège de Lyon.</li>
  <li>La métropole de Lyon relie par sa propre fibre ses mairies d'arrondissement et ses médiathèques.</li>
  <li>Dans un cabinet comptable voisin de trois personnes, chaque poste partage un dossier avec les deux autres, sans serveur.</li>
</ol>
<p>Question complémentaire : citez deux conséquences pratiques de la différence entre LAN et WAN pour l'entreprise.</p>`,
      correction: `
<table>
  <thead><tr><th>Situation</th><th>Catégorie</th><th>Architecture</th></tr></thead>
  <tbody>
    <tr><td>1. Casque Bluetooth</td><td>PAN (quelques mètres autour d'une personne)</td><td>Sans objet</td></tr>
    <tr><td>2. Poste filaire vers SRV-FIC01</td><td>LAN du siège</td><td>Client-serveur : SRV-FIC01 fournit le service, le poste le consomme</td></tr>
    <tr><td>3. Terminal de l'entrepôt</td><td>WLAN (réseau local sans fil de l'agence)</td><td>Client-serveur (le terminal est client d'une application)</td></tr>
    <tr><td>4. Agence vers base du siège</td><td>WAN : la liaison entre Lyon et Grenoble est fournie par un opérateur</td><td>Client-serveur</td></tr>
    <tr><td>5. Réseau de la métropole</td><td>MAN (une agglomération)</td><td>Sans objet</td></tr>
    <tr><td>6. Cabinet comptable</td><td>LAN</td><td>Pair à pair : chaque poste est à la fois client et serveur</td></tr>
  </tbody>
</table>
<p><strong>Question complémentaire.</strong> Le LAN appartient à l'entreprise : débit élevé (1 Gbit/s jusqu'au poste), aucun coût à l'usage. Le WAN est loué à un opérateur : débit plus faible, latence plus élevée, et chaque Mbit/s supplémentaire se paie chaque mois. Conséquence directe : une application qui échange beaucoup de données avec un serveur du siège peut être rapide à Lyon et lente à Grenoble.</p>
<p><strong>Erreurs fréquentes</strong> : classer le Wi-Fi de l'agence en WAN parce qu'il est « sans fil » (l'étendue reste locale) ; croire que « pair à pair » désigne seulement le téléchargement illégal, alors qu'un groupe de travail Windows sans serveur en est un exemple d'entreprise ; oublier que le pair à pair du cabinet pose un problème de sauvegarde : les données sont éparpillées et un dossier disparaît quand le poste qui le partage est éteint.</p>`
    },
    {
      titre: "Reconnaître l'équipement et décomposer une box",
      niveau: 1,
      enonce: `
<p>Partie A. Associez chaque description à l'équipement correspondant : carte réseau, concentrateur, commutateur, routeur, point d'accès, pare-feu.</p>
<ol>
  <li>Il recopie électriquement sur tous ses ports le signal reçu sur l'un d'eux ; deux émissions simultanées provoquent une collision.</li>
  <li>Il lit l'adresse MAC de destination de chaque trame et ne l'envoie que sur le port du destinataire.</li>
  <li>Il relie le VLAN des utilisateurs au VLAN des serveurs et choisit le chemin des paquets d'après les adresses IP.</li>
  <li>Il autorise ou bloque les communications selon leur origine, leur destination et le service visé.</li>
  <li>Il raccorde les terminaux sans fil de l'entrepôt au réseau filaire, sur lequel il est branché.</li>
  <li>Elle possède un identifiant matériel et relie un hôte au support de transmission.</li>
</ol>
<p>Partie B. Un artisan client de Transports Durand vous dit : « chez moi, tout passe par la box ». Citez les fonctions réunies dans ce boîtier et indiquez, pour chacune, l'équipement dédié qui la remplace dans un réseau d'entreprise comme celui du siège.</p>`,
      correction: `
<p><strong>Partie A</strong> : 1 concentrateur (hub), 2 commutateur (switch), 3 routeur, 4 pare-feu, 5 point d'accès, 6 carte réseau (NIC).</p>
<p>Le piège classique oppose 1 et 2 : les deux boîtiers ont le même aspect (une rangée de ports RJ45), mais le concentrateur ne comprend rien aux données et partage le support entre tous, alors que le commutateur crée un lien privé par port. Le concentrateur est obsolète ; en trouver un dans un local technique est une piste de panne, pas une curiosité. Autre confusion : le routeur (3) et le commutateur (2). Le commutateur travaille avec les adresses MAC à l'intérieur d'un réseau ; le routeur travaille avec les adresses IP pour passer d'un réseau à un autre.</p>
<p><strong>Partie B</strong> :</p>
<table>
  <thead><tr><th>Fonction de la box</th><th>Équipement dédié en entreprise</th></tr></thead>
  <tbody>
    <tr><td>Modem ou module optique (ONT pour la fibre)</td><td>Modem ou boîtier de l'opérateur, ou la box elle-même réglée en mode « bridge »</td></tr>
    <tr><td>Routeur avec traduction d'adresses (NAT)</td><td>Le pare-feu <code>FW-SIE-01</code>, qui assure aussi le routage vers Internet</td></tr>
    <tr><td>Petit commutateur de quatre ports</td><td>Les commutateurs administrables <code>SW-SIE-01</code> à <code>SW-SIE-03</code></td></tr>
    <tr><td>Point d'accès Wi-Fi</td><td>Des points d'accès gérés de façon centralisée</td></tr>
    <tr><td>Serveur DHCP (et souvent relais DNS)</td><td>Un serveur dédié (voir m09-c04)</td></tr>
    <tr><td>Pare-feu sommaire</td><td>Un pare-feu d'entreprise, souvent de nouvelle génération</td></tr>
  </tbody>
</table>
<p><strong>Erreur fréquente</strong> : répondre « la box est un routeur ». C'est vrai, mais incomplet : quand un particulier dit que « la box ne marche plus », le problème peut venir de l'une des six fonctions (le Wi-Fi seul, par exemple), et le diagnostic consiste justement à savoir laquelle.</p>`
    },
    {
      titre: "Convertir bits et octets, estimer des durées",
      niveau: 2,
      enonce: `
<p>Répondez en détaillant chaque calcul. On prend 1 Go = 1 000 Mo, comme dans le cours.</p>
<ol>
  <li>Convertissez en Mo/s les débits théoriques suivants : 100 Mbit/s, 1 Gbit/s, 2,5 Gbit/s.</li>
  <li>Un technicien copie l'image d'un poste de 4,5 Go depuis <code>SRV-FIC01</code>. Calculez la durée théorique de la copie sur un lien à 100 Mbit/s, puis à 1 Gbit/s. Estimez ensuite la durée réelle avec les débits pratiques du cours (environ 11 Mo/s et 115 Mo/s).</li>
  <li>La sauvegarde nocturne de l'agence de Grenoble représente 60 Go à envoyer au siège. La liaison WAN offre 50 Mbit/s dans le sens agence vers siège. La fenêtre de sauvegarde va de 22 h à 6 h. La sauvegarde tient-elle dans la fenêtre ?</li>
  <li>L'Explorateur Windows affiche une vitesse de copie de 112 Mo/s sur le poste d'un utilisateur, qui se plaint : « on m'avait promis du 1 000 ». Que lui répondez-vous, chiffres à l'appui ?</li>
  <li>Le responsable veut relier les cinq routeurs d'un futur réseau régional en maillage complet. Combien de liaisons faut-il ? Et pour huit routeurs ?</li>
</ol>`,
      correction: `
<ol>
  <li>On divise par 8 : 100 / 8 = <strong>12,5 Mo/s</strong> ; 1 000 / 8 = <strong>125 Mo/s</strong> ; 2 500 / 8 = <strong>312,5 Mo/s</strong>.</li>
  <li>4,5 Go = 4 500 Mo = 4 500 × 8 = 36 000 Mbit.
    <ul>
      <li>À 100 Mbit/s : 36 000 / 100 = <strong>360 s, soit 6 minutes</strong> en théorie ; en pratique 4 500 / 11 ≈ 409 s, soit <strong>environ 6 min 50 s</strong>.</li>
      <li>À 1 Gbit/s : 36 000 / 1 000 = <strong>36 s</strong> en théorie ; en pratique 4 500 / 115 ≈ <strong>39 s</strong>.</li>
    </ul>
  </li>
  <li>60 Go = 60 000 Mo = 480 000 Mbit ; 480 000 / 50 = 9 600 s, soit <strong>2 h 40 min</strong>. La fenêtre dure 8 heures : la sauvegarde tient largement, même si le débit réel est inférieur au débit théorique de 30 % environ. Attention cependant : c'est une durée minimale, qui suppose que la liaison n'est utilisée par rien d'autre pendant la nuit.</li>
  <li>112 Mo/s × 8 = <strong>896 Mbit/s</strong>. Le « 1 000 » promis est la bande passante du lien en <strong>bits</strong> par seconde, soit au mieux 125 Mo/s ; les en-têtes des protocoles consomment quelques pourcents, d'où le plafond de 110 à 118 Mo/s indiqué dans le cours. Le poste fonctionne donc parfaitement : il utilise près de 90 % de la bande passante. La confusion vient du b minuscule (bit) et du o ou B majuscule (octet).</li>
  <li>Maillage complet : <em>n</em> × (<em>n</em> − 1) / 2. Pour 5 routeurs : 5 × 4 / 2 = <strong>10 liaisons</strong> ; pour 8 routeurs : 8 × 7 / 2 = <strong>28 liaisons</strong>. Le nombre de liaisons croît beaucoup plus vite que le nombre de nœuds, d'où le maillage partiel en pratique.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : multiplier au lieu de diviser par 8 (on obtiendrait 800 Mo/s pour un lien à 100 Mbit/s) ; oublier de convertir les Go en Mbit avant de diviser par un débit ; comparer une durée théorique avec une fenêtre sans marge ; écrire « 112 Mb/s » au lieu de « 112 Mo/s » dans un ticket, ce qui change le sens d'un facteur 8.</p>`
    },
    {
      titre: "Interpréter des relevés : copie lente à l'agence",
      niveau: 2,
      enonce: `
<p>Ticket : « Sur <code>PC-GRE-004</code>, la copie d'un dossier de 1,5 Go depuis <code>SRV-FIC01</code> (au siège) dure 2 min 20 s. Mon collègue sur <code>PC-GRE-005</code> fait la même copie en moins de 30 secondes. » L'agence est reliée au siège par une liaison WAN de 500 Mbit/s. Vous relevez à distance :</p>
<pre class="terminal">PC-GRE-004&gt; Get-NetAdapter | Select-Object Name, Status, LinkSpeed, MacAddress

Name     Status       LinkSpeed MacAddress
----     ------       --------- ----------
Ethernet Up           100 Mbps  3C-52-82-2B-70-11

PC-GRE-004&gt; ping 10.10.10.20

Envoi d'une requête 'Ping'  10.10.10.20 avec 32 octets de données :
Réponse de 10.10.10.20 : octets=32 temps=13 ms TTL=126
Réponse de 10.10.10.20 : octets=32 temps=12 ms TTL=126
Réponse de 10.10.10.20 : octets=32 temps=12 ms TTL=126
Réponse de 10.10.10.20 : octets=32 temps=11 ms TTL=126

Statistiques Ping pour 10.10.10.20:
    Paquets : envoyés = 4, reçus = 4, perdus = 0 (perte 0%),
Durée approximative des boucles en millisecondes :
    Minimum = 11ms, Maximum = 13ms, Moyenne = 12ms

PC-GRE-005&gt; Get-NetAdapter | Select-Object Name, Status, LinkSpeed

Name     Status       LinkSpeed
----     ------       ---------
Ethernet Up           1 Gbps</pre>
<ol>
  <li>Calculez le débit moyen de la copie sur PC-GRE-004, en Mo/s puis en Mbit/s. Que constatez-vous en le comparant à la vitesse de lien affichée ?</li>
  <li>La latence de 12 ms est-elle anormale ? Explique-t-elle la lenteur ?</li>
  <li>PC-GRE-005 copie à environ 55 Mo/s. Quel élément limite alors son débit ?</li>
  <li>Quelle est la cause probable sur PC-GRE-004 et que faites-vous ?</li>
</ol>`,
      correction: `
<ol>
  <li>2 min 20 s = 140 s ; 1 500 Mo / 140 s ≈ <strong>10,7 Mo/s</strong>, soit 10,7 × 8 ≈ <strong>86 Mbit/s</strong>. Le débit est presque égal à la bande passante du lien local, 100 Mbit/s, moins la part des en-têtes : le poste est limité par sa propre carte, qui a négocié 100 Mbit/s au lieu de 1 Gbit/s.</li>
  <li>Non. 12 ms d'aller-retour entre Lyon et Grenoble à travers une liaison d'opérateur est un ordre de grandeur normal pour un WAN (la latence d'un LAN est inférieure à 1 ms). Elle est identique pour PC-GRE-005, qui copie vite : elle n'explique donc pas la différence. Aucun paquet n'est perdu (perte 0 %).</li>
  <li>55 Mo/s × 8 = 440 Mbit/s : PC-GRE-005, relié en 1 Gbit/s, est limité par la liaison WAN de 500 Mbit/s (moins les en-têtes). C'est le maillon le plus lent de la chaîne qui fixe le débit.</li>
  <li>Cause probable : un <strong>câble ou un cordon défectueux</strong> (une paire écrasée ou coupée), qui oblige la carte et le commutateur à se rabattre sur 100 Mbit/s, comme dans le cas réel du cours. Actions : remplacer le cordon de brassage du poste et, si besoin, celui du local technique ; vérifier ensuite que <code>Get-NetAdapter</code> affiche <code>1 Gbps</code> et refaire la copie (environ 27 s attendues à 55 Mo/s). Si la vitesse ne remonte pas, faire tester la prise et le câble posé (voir m05-c06).</li>
</ol>
<p><strong>Méthode à retenir</strong> : convertir le symptôme en chiffres (Mo/s puis Mbit/s) et le comparer à chaque maillon (lien local, WAN). Le maillon dont la capacité correspond au débit mesuré est le goulot d'étranglement.</p>
<p><strong>Erreurs fréquentes</strong> : accuser la liaison WAN alors que le collègue de la même agence copie vite ; accuser la latence, alors qu'elle est la même pour les deux postes ; oublier de convertir 10,7 Mo/s en bits avant de comparer à 100 Mbps.</p>`
    },
    {
      titre: "Argumenter un choix pour l'agence de Grenoble",
      niveau: 3,
      enonce: `
<p>L'agence de Grenoble se plaint de son logiciel de gestion du transport, installé sur un serveur du siège : l'ouverture d'un dossier client prend plusieurs secondes, alors qu'elle est instantanée à Lyon. Un relevé montre que l'ouverture d'un dossier provoque <strong>600 allers-retours</strong> successifs entre le poste et le serveur, pour seulement 2 Mo de données au total. La latence aller-retour est de 0,5 ms sur le LAN du siège et de 12 ms entre Grenoble et Lyon. La liaison WAN actuelle offre 100 Mbit/s.</p>
<ol>
  <li>Calculez le temps passé à attendre les allers-retours, au siège puis à l'agence, et le temps de transfert des 2 Mo sur la liaison WAN.</li>
  <li>La direction propose de passer la liaison à 200 Mbit/s. Quel gain obtiendra l'agence ? Justifiez.</li>
  <li>Proposez deux pistes réellement efficaces.</li>
  <li>L'agence n'a qu'un accès Internet en fibre mutualisée. Lors d'une coupure, l'opérateur a annoncé un rétablissement sous 72 heures ; on estime le coût d'une journée d'arrêt de l'agence à 2 500 €. Une fibre dédiée avec GTR de 4 heures coûterait 390 € par mois au lieu de 90 €, et un routeur de secours 4G 35 € par mois. Calculez le coût annuel de la solution sécurisée et comparez-le au coût d'une seule coupure de trois jours. Rédigez la recommandation en trois phrases pour la direction.</li>
</ol>`,
      correction: `
<ol>
  <li>Attente des allers-retours : au siège, 600 × 0,5 ms = <strong>0,3 s</strong> ; à l'agence, 600 × 12 ms = <strong>7,2 s</strong>. Transfert des données : 2 Mo = 16 Mbit ; 16 / 100 = <strong>0,16 s</strong>. Le temps d'ouverture à l'agence est donc dominé à plus de 95 % par la latence, pas par le volume.</li>
  <li>À 200 Mbit/s, le transfert passe de 0,16 s à 0,08 s : on gagne <strong>8 centièmes de seconde</strong> sur plus de 7 secondes. Augmenter la bande passante (la largeur de l'autoroute) ne réduit pas la latence (la durée du trajet), qui dépend de la distance et des équipements traversés. Pour 2 × 120 km de fibre environ, la seule propagation de la lumière coûte déjà plus de 1 ms par aller-retour, et aucune offre commerciale ne la supprimera.</li>
  <li>Pistes efficaces :
    <ul>
      <li><strong>faire exécuter l'application au siège</strong>, près du serveur, et n'envoyer à Grenoble que l'affichage (bureau à distance ou version web de l'application) : les 600 allers-retours restent sur le LAN du siège ;</li>
      <li><strong>demander à l'éditeur</strong> une version qui regroupe ses échanges (moins d'allers-retours), ou installer à l'agence un serveur local synchronisé avec le siège, si l'application le permet.</li>
    </ul>
  </li>
  <li>Surcoût de la fibre dédiée : (390 − 90) × 12 = <strong>3 600 € par an</strong> ; secours 4G : 35 × 12 = <strong>420 € par an</strong> ; total <strong>4 020 € par an</strong>. Une seule coupure de trois jours coûte 3 × 2 500 = <strong>7 500 €</strong>, soit près de deux années de surcoût.
    <p>Recommandation : « Une coupure de trois jours, conforme au contrat actuel, coûterait 7 500 € à l'agence. Pour 4 020 € par an, une fibre dédiée avec rétablissement garanti sous 4 heures et un secours 4G automatique ramènent l'arrêt à quelques minutes. Nous recommandons de souscrire les deux et d'en inscrire les engagements dans le contrat de service (SLA). »</p>
  </li>
</ol>
<p><strong>Erreurs fréquentes</strong> : traiter un problème de latence par une hausse de débit ; additionner des millisecondes et des secondes sans conversion ; présenter à la direction un argument technique (« la GTR ») sans le traduire en euros et en heures d'arrêt.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Quelle affirmation distingue correctement un LAN d'un WAN ?", choix: ["Un LAN utilise toujours le Wi-Fi, un WAN toujours la fibre", "Un LAN est plus lent qu'un WAN car il traverse moins d'équipements", "Le LAN appartient à l'entreprise, le WAN est généralement loué à un opérateur et chaque Mbit/s supplémentaire se paie", "Un WAN relie les postes d'un même bâtiment"], bonne: 2, explication: "Le LAN couvre un bâtiment ou un site et appartient à l'entreprise ; le WAN relie des sites distants par des liaisons louées à un opérateur, plus lentes et payantes au débit. Le support (câble, Wi-Fi, fibre) ne définit pas la catégorie, un LAN est au contraire plus rapide qu'un WAN, et les postes d'un même bâtiment forment un LAN." },
      { q: "Des postes sont reliés chacun par son câble à un concentrateur. Quelles sont leurs topologies physique et logique ?", choix: ["Physique en bus, logique en étoile", "Physique en étoile, logique en bus", "Physique et logique en anneau", "Physique et logique maillées"], bonne: 1, explication: "Chaque poste a son propre câble vers le boîtier central : la topologie physique est une étoile. Mais le concentrateur recopie tout sur tous les ports, comme un câble unique partagé : la topologie logique est un bus. Aucun anneau ni maillage n'intervient, et l'inversion des deux termes est le contresens classique." },
      { q: "Combien de liaisons faut-il pour relier six équipements en maillage complet ?", choix: ["6", "12", "36", "15"], bonne: 3, explication: "Un maillage complet de n nœuds demande n × (n − 1) / 2 liaisons : 6 × 5 / 2 = 15. Six serait un anneau, 36 compte chaque nœud relié à lui-même et chaque liaison deux fois, 12 ne correspond à aucune formule." },
      { q: "Les terminaux d'un quai de chargement subissent lenteurs et déconnexions. Vous découvrez qu'ils sont branchés sur un vieux concentrateur 10 Mbit/s. Que faites-vous ?", choix: ["Remplacer le concentrateur par un commutateur", "Ajouter un second concentrateur pour répartir la charge", "Remplacer les câbles par des câbles plus longs", "Configurer une adresse IP fixe sur chaque terminal"], bonne: 0, explication: "Le concentrateur partage la bande passante entre tous et provoque des collisions dès que deux équipements émettent ensemble. Un commutateur crée un lien privé par port et supprime les collisions. Un second concentrateur agrandirait le problème, la longueur des câbles et l'adressage IP n'y sont pour rien." },
      { q: "Quel équipement relie des réseaux différents et choisit le chemin des paquets d'après les adresses IP ?", choix: ["Le commutateur", "Le point d'accès", "Le routeur", "Le concentrateur"], bonne: 2, explication: "Le routeur travaille avec les adresses IP pour passer d'un réseau à un autre ; c'est la passerelle par défaut des postes. Le commutateur travaille avec les adresses MAC à l'intérieur d'un réseau, le point d'accès raccorde le sans-fil au filaire, et le concentrateur ne comprend rien aux données." },
      { q: "Parmi ces fonctions, laquelle ne fait pas partie d'une box opérateur ?", choix: ["Serveur DHCP", "Routeur avec traduction d'adresses (NAT)", "Contrôleur de domaine Active Directory", "Point d'accès Wi-Fi"], bonne: 2, explication: "Une box réunit modem, routeur avec NAT, petit commutateur, point d'accès Wi-Fi, serveur DHCP et pare-feu sommaire. Un contrôleur de domaine est un serveur d'entreprise (module m10) ; aucune box n'en contient." },
      { q: "Combien de mégaoctets par seconde transfère au mieux, en théorie, une connexion à 500 Mbit/s ?", choix: ["500 Mo/s", "62,5 Mo/s", "4 000 Mo/s", "50 Mo/s"], bonne: 1, explication: "Un octet vaut 8 bits : 500 / 8 = 62,5 Mo/s. 500 Mo/s confond bits et octets, 4 000 Mo/s multiplie au lieu de diviser, 50 Mo/s divise par 10, ce qui ne correspond à aucune conversion." },
      { q: "Un utilisateur relié en 1 Gbit/s constate une copie à 112 Mo/s et pense que son lien est défaillant. Que lui répondez-vous ?", choix: ["C'est normal : 112 Mo/s font environ 900 Mbit/s, le reste est consommé par les en-têtes", "Il faut remplacer sa carte réseau, qui devrait atteindre 1 000 Mo/s", "Le lien est passé en 100 Mbit/s, il faut changer le câble", "Le serveur est saturé, il faut le redémarrer"], bonne: 0, explication: "112 × 8 = 896 Mbit/s, très proche du maximum pratique d'un lien Gigabit (110 à 118 Mo/s). 1 000 Mo/s serait 8 Gbit/s ; un lien à 100 Mbit/s plafonnerait vers 11 Mo/s ; rien n'indique une saturation du serveur." },
      { q: "Un logiciel multiplie les petits allers-retours avec le serveur et reste lent à l'agence. Pourquoi doubler le débit de la liaison WAN ne l'accélère-t-il presque pas ?", choix: ["Parce que le débit doublé n'est disponible que la nuit, une fois les sauvegardes terminées","Parce que le logiciel n'utilise que des octets et pas des bits", "Parce que la liaison est en Wi-Fi", "Parce que le temps est dominé par la latence, que la bande passante ne réduit pas"], bonne: 3, explication: "Chaque aller-retour coûte la latence du trajet, quelle que soit la largeur du lien. Augmenter la bande passante accélère le transfert de gros volumes, pas l'attente de centaines de petites réponses. Les autres propositions sont sans fondement : bits et octets mesurent la même chose à un facteur 8 près, et rien n'indique du Wi-Fi." },
      { q: "Quels indicateurs comptent le plus pour la qualité d'une communication en voix sur IP ?", choix: ["La bande passante maximale et la taille des fichiers", "La gigue et le taux de perte de paquets", "Le nombre de ports du commutateur", "La catégorie de réseau (LAN ou MAN)"], bonne: 1, explication: "La voix sur IP supporte mal la variation de latence (gigue) et les pertes : une communication devient hachée dès quelques dizaines de millisecondes de gigue ou environ 1 % de pertes. Un appel consomme peu de bande passante ; les ports du commutateur et la catégorie de réseau ne mesurent pas la qualité." },
      { q: "Get-NetAdapter affiche LinkSpeed « 100 Mbps » sur un poste récent relié à un commutateur Gigabit. Quelle cause recherchez-vous en premier ?", choix: ["Un pare-feu qui limite volontairement le débit de ce poste pour économiser la bande passante","Une latence trop élevée vers le serveur", "Un abonnement Internet insuffisant", "Un câble ou un cordon abîmé, dont une ou deux paires ne fonctionnent plus"], bonne: 3, explication: "Le Gigabit utilise les quatre paires ; s'il en manque, la carte et le commutateur se rabattent sur 100 Mbit/s, qui n'en utilise que deux. La vitesse de lien est négociée localement, entre la carte et le commutateur : ni un pare-feu, ni la latence vers un serveur, ni l'abonnement Internet ne la modifient." },
      { q: "Quelle affirmation sur les RFC est exacte ?", choix: ["Elles sont publiées par l'IEEE et décrivent le câblage", "Une RFC est modifiée à chaque évolution du protocole", "Ce sont des documents numérotés de l'IETF ; une RFC publiée n'est plus modifiée, une nouvelle la remplace", "Toutes les RFC sont des normes obligatoires"], bonne: 2, explication: "L'IETF publie les RFC ; quand un protocole évolue, une nouvelle RFC rend l'ancienne obsolète (TCP : RFC 793 puis RFC 9293). L'IEEE normalise les couches basses (802.3, 802.11), et certaines RFC sont seulement informatives, expérimentales, voire humoristiques." },
      { q: "Quel organisme normalise Ethernet (802.3) et le Wi-Fi (802.11) ?", choix: ["L'IEEE", "L'IETF", "L'IANA", "L'Arcep"], bonne: 0, explication: "La famille 802 est publiée par l'IEEE. L'IETF publie les protocoles d'Internet sous forme de RFC, l'IANA attribue les numéros uniques (adresses, AS, ports) et l'Arcep régule les communications électroniques en France." },
      { q: "La direction ne veut plus jamais subir trois jours sans Internet comme lors d'une coupure de fibre mutualisée. Que proposez-vous ?", choix: ["Doubler le débit de l'offre mutualisée actuelle pour absorber plus vite la reprise après une coupure","Une fibre dédiée avec garantie de temps de rétablissement et un accès de secours 4G ou 5G", "Un second point d'accès Wi-Fi", "Un commutateur de cœur plus puissant"], bonne: 1, explication: "La fibre dédiée apporte une GTR de quelques heures, et le secours 4G ou 5G évite de dépendre d'un seul lien. Plus de débit sur la même fibre mutualisée ne change rien à une coupure ; le Wi-Fi et le commutateur sont des équipements du LAN, sans effet sur l'accès opérateur." },
      { q: "Un petit bureau fonctionne en groupe de travail : chaque poste partage ses dossiers. Quel inconvénient constatez-vous ?", choix: ["Les postes ne peuvent pas accéder à Internet tant qu'aucun serveur central n'est installé","Le partage de fichiers est impossible sans serveur", "Les dossiers sont plus rapides à ouvrir qu'avec un serveur", "Les données sont éparpillées, rarement sauvegardées, et disparaissent quand le poste qui les partage est éteint"], bonne: 3, explication: "En pair à pair, chaque poste gère ses partages : pas d'administration ni de sauvegarde centralisées, et un dossier devient inaccessible quand son poste est éteint. L'accès à Internet et le partage fonctionnent pourtant très bien, et la rapidité n'est pas l'enjeu." }
    ]
  },
  tp: {
    titre: "Mesurer son réseau et comparer concentrateur, commutateur et routeur",
    duree: "2 h",
    objectif: "Relever les interfaces et les performances d'un poste réel (vitesse de lien, latence, débit), puis construire dans Cisco Packet Tracer un réseau à concentrateur, un réseau à commutateur et deux réseaux reliés par un routeur, pour observer le comportement de chaque équipement.",
    materiel: [
      "Votre poste Windows 10 ou 11, relié si possible par câble et par Wi-Fi",
      "Cisco Packet Tracer 8.2 ou plus récent (gratuit avec un compte Cisco Networking Academy)",
      "Une connexion Internet",
      "Un tableur ou un éditeur de texte pour le compte rendu"
    ],
    etapes: [
      { titre: "Relever les interfaces du poste", html: `
<p>Ouvrez PowerShell (inutile d'être administrateur) et listez les cartes réseau :</p>
<pre><code class="lang-powershell">Get-NetAdapter | Select-Object Name, Status, LinkSpeed, MacAddress</code></pre>
<pre class="terminal">Name     Status       LinkSpeed MacAddress
----     ------       --------- ----------
Ethernet Up           1 Gbps    3C-52-82-1A-4F-07
Wi-Fi    Disconnected 0 bps     A4-C3-F0-55-21-9B</pre>
<p>Notez pour chaque carte son type (filaire ou sans fil), son état et sa vitesse de lien. Une carte filaire à <code>100 Mbps</code> sur un poste récent mérite d'être signalée : c'est souvent un câble abîmé. Les noms et adresses de votre poste seront différents de l'exemple.</p>` },
      { titre: "Identifier la passerelle et décomposer la box", html: `
<p>Affichez la configuration IP résumée de la carte active ; la ligne <code>IPv4DefaultGateway</code> donne l'adresse de la passerelle par défaut, c'est-à-dire du routeur de votre réseau (à domicile, la box) :</p>
<pre><code class="lang-powershell">Get-NetIPConfiguration | Select-Object InterfaceAlias, IPv4Address, IPv4DefaultGateway</code></pre>
<p>Si vous êtes à domicile, dressez la liste des fonctions de votre box (modem ou module optique, routeur avec NAT, commutateur, point d'accès Wi-Fi, serveur DHCP, pare-feu) en vous aidant de son interface d'administration, sans rien modifier. Pour chacune, indiquez l'équipement dédié qui la remplacerait en entreprise.</p>` },
      { titre: "Mesurer la latence vers la passerelle et vers Internet", html: `
<p>Remplacez <code>192.168.1.254</code> par l'adresse de votre passerelle, puis comparez avec un site Internet de votre choix :</p>
<pre><code class="lang-powershell">ping -n 10 192.168.1.254
ping -n 10 www.wikipedia.org
Test-Connection -ComputerName 192.168.1.254 -Count 4</code></pre>
<p>Relevez le minimum, le maximum et la moyenne. Ordres de grandeur attendus : moins de 1 ms vers la passerelle en filaire, quelques millisecondes et des valeurs plus dispersées en Wi-Fi, de 2 à 15 ms environ vers un serveur en France sur un accès fibre. Si votre poste a les deux interfaces, refaites la mesure vers la passerelle en Wi-Fi puis en filaire : l'écart entre minimum et maximum illustre la gigue.</p>` },
      { titre: "Mesurer un débit réel et le convertir", html: `
<p>Téléchargez depuis le site officiel debian.org l'image ISO Debian 13 « netinst » (environ 750 Mo), qui servira dans les TP suivants. Notez le débit affiché par le navigateur, en Mo/s, et la durée totale.</p>
<p>Convertissez le débit en Mbit/s (multipliez par 8), puis comparez-le à la vitesse de lien de l'étape 1 et au débit annoncé par votre abonnement. Exemple : 750 Mo en 60 s font 12,5 Mo/s, soit 100 Mbit/s. Concluez : quel maillon limite le débit (la carte, le Wi-Fi, l'accès Internet, le serveur distant) ?</p>` },
      { titre: "Packet Tracer : un réseau à concentrateur", html: `
<p>Dans Packet Tracer, placez un concentrateur (catégorie <em>Network Devices</em> &gt; <em>Hubs</em>, modèle Hub-PT) et quatre PC, reliés par des câbles droits en cuivre. Dans l'onglet <em>Desktop</em> &gt; <em>IP Configuration</em> de chaque PC, saisissez les adresses <code>10.10.20.11</code> à <code>10.10.20.14</code>, masque <code>255.255.255.0</code>.</p>
<p>Passez en mode <strong>Simulation</strong> (en bas à droite), ne conservez que le protocole ICMP dans les filtres d'événements, puis envoyez un ping de PC1 vers PC3 avec l'outil enveloppe (<em>Add Simple PDU</em>). Avancez pas à pas avec <em>Capture/Forward</em> : le concentrateur recopie le message vers <strong>tous</strong> les autres PC, qui le rejettent sauf le destinataire.</p>` },
      { titre: "Packet Tracer : remplacer le concentrateur par un commutateur", html: `
<p>Dupliquez la maquette (ou remplacez l'équipement) avec un commutateur, par exemple un 2960. Refaites le même ping, toujours en mode Simulation. Au premier envoi, vous verrez peut-être un message de recherche diffusé à tous (le protocole ARP, étudié en m05-c04) ; relancez ensuite le ping : les messages ICMP ne vont plus que vers PC3.</p>
<p>Notez dans votre compte rendu la différence de comportement et reliez-la au cours : confidentialité, collisions, conversations simultanées.</p>` },
      { titre: "Packet Tracer : relier deux réseaux par un routeur", html: `
<p>Ajoutez un routeur (par exemple un 2911) et un serveur (Server-PT). Reliez le commutateur à l'interface <code>GigabitEthernet0/0</code> du routeur, et le serveur à <code>GigabitEthernet0/1</code>. Configurez le routeur dans son onglet <em>CLI</em> (ces commandes sont expliquées au module m08 ; recopiez-les telles quelles) :</p>
<pre><code class="lang-cisco">enable
configure terminal
interface GigabitEthernet0/0
 ip address 10.10.20.254 255.255.255.0
 no shutdown
interface GigabitEthernet0/1
 ip address 10.10.10.254 255.255.255.0
 no shutdown
end</code></pre>
<p>Donnez au serveur l'adresse <code>10.10.10.30</code>, masque <code>255.255.255.0</code>, passerelle <code>10.10.10.254</code>, et à chaque PC la passerelle <code>10.10.20.254</code>. Depuis PC1, <em>Desktop</em> &gt; <em>Command Prompt</em>, tapez <code>ping 10.10.10.30</code>. Retirez ensuite la passerelle de PC1 et recommencez : le ping échoue, car le poste ne sait plus à qui confier les paquets destinés à un autre réseau.</p>` },
      { titre: "Rédiger le compte rendu", html: `
<p>Rassemblez dans un document :</p>
<ul>
  <li>le tableau des interfaces de votre poste et les mesures de latence (minimum, moyenne, maximum) ;</li>
  <li>le calcul de conversion du débit mesuré et le maillon limitant identifié ;</li>
  <li>la décomposition de la box (ou du réseau de votre établissement) en équipements ;</li>
  <li>pour chaque maquette Packet Tracer, la topologie physique, la topologie logique et le comportement observé de l'équipement central.</li>
</ul>` }
    ],
    verification: [
      "Le tableau des interfaces indique, pour chaque carte, son type, son état et sa vitesse de lien",
      "Les mesures de latence vers la passerelle et vers Internet sont relevées et l'écart entre les deux est expliqué",
      "Le débit de téléchargement est converti de Mo/s en Mbit/s sans erreur de facteur 8",
      "En mode Simulation, le message ICMP est recopié vers tous les PC avec le concentrateur, et vers le seul destinataire avec le commutateur",
      "Le ping de PC1 vers 10.10.10.30 réussit à travers le routeur, puis échoue quand la passerelle de PC1 est retirée",
      "Le compte rendu distingue topologie physique et topologie logique pour la maquette à concentrateur"
    ],
    pourAllerPlusLoin: `
<p>Dans Packet Tracer, construisez un maillage complet de quatre routeurs et vérifiez que vous obtenez bien 4 × 3 / 2 = 6 liaisons ; coupez une liaison et réfléchissez à ce que deviendrait le trafic avec un protocole de routage dynamique (module m08). Puis recherchez la fiche technique d'un commutateur administrable du marché et relevez la liste des normes IEEE qu'il prend en charge (802.3ab, 802.1Q, 802.3at ou bt) : c'est le réflexe à prendre avant tout achat.</p>`
  }
});

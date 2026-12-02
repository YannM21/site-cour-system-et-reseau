COURSE.registerExos({
  id: "m09-c04",
  exercices: [
    {
      titre: "Décrire les quatre messages DORA",
      niveau: 1,
      enonce: `
<p>Dans un réseau de laboratoire, un poste sans adresse et un serveur DHCP (10.10.20.10) sont branchés sur le même commutateur, dans le réseau 10.10.20.0/24. Le poste vient de démarrer et n'a jamais obtenu de bail. Complétez le tableau pour chacun des quatre messages de l'échange.</p>
<table>
  <thead><tr><th>Message</th><th>Émetteur</th><th>IP source</th><th>IP destination</th><th>Port source → destination</th><th>Contenu essentiel</th></tr></thead>
  <tbody>
    <tr><td>1</td><td></td><td></td><td></td><td></td><td></td></tr>
    <tr><td>2</td><td></td><td></td><td></td><td></td><td></td></tr>
    <tr><td>3</td><td></td><td></td><td></td><td></td><td></td></tr>
    <tr><td>4</td><td></td><td></td><td></td><td></td><td></td></tr>
  </tbody>
</table>
<p>Répondez ensuite :</p>
<ol>
  <li>Pourquoi le client utilise-t-il la source 0.0.0.0 et la destination 255.255.255.255 ?</li>
  <li>Le troisième message est diffusé alors que le client connaît désormais l'adresse du serveur. Pourquoi ?</li>
  <li>Quel champ permet au client d'associer une offre à sa propre découverte, alors que d'autres postes démarrent en même temps ?</li>
  <li>Que fait le client juste après le quatrième message, et quel message envoie-t-il si ce contrôle échoue ?</li>
</ol>`,
      correction: `
<table>
  <thead><tr><th>Message</th><th>Émetteur</th><th>IP source</th><th>IP destination</th><th>Ports</th><th>Contenu essentiel</th></tr></thead>
  <tbody>
    <tr><td>1. DHCPDISCOVER</td><td>Client</td><td>0.0.0.0</td><td>255.255.255.255</td><td>68 → 67</td><td>Adresse MAC du client (<code>chaddr</code>), identifiant de transaction (<code>xid</code>), liste des options souhaitées (option 55)</td></tr>
    <tr><td>2. DHCPOFFER</td><td>Serveur</td><td>10.10.20.10</td><td>Adresse proposée ou diffusion, selon l'indicateur de diffusion du client</td><td>67 → 68</td><td>Adresse proposée (<code>yiaddr</code>), masque, options, durée du bail</td></tr>
    <tr><td>3. DHCPREQUEST</td><td>Client</td><td>0.0.0.0</td><td>255.255.255.255</td><td>68 → 67</td><td>Adresse demandée (option 50), identifiant du serveur choisi (option 54)</td></tr>
    <tr><td>4. DHCPACK</td><td>Serveur</td><td>10.10.20.10</td><td>Comme l'offre</td><td>67 → 68</td><td>Adresse, options et durée du bail confirmées</td></tr>
  </tbody>
</table>
<ol>
  <li>Le client n'a pas encore d'adresse et ne connaît aucun serveur : il ne peut que <strong>diffuser</strong>. La trame Ethernet est elle aussi diffusée (<code>ff:ff:ff:ff:ff:ff</code>). D'où la conséquence : sans relais, le serveur doit être dans le même réseau, car une diffusion ne franchit pas un routeur.</li>
  <li>La diffusion informe <strong>tous</strong> les serveurs qui ont fait une offre : celui qui est retenu (option 54) enregistre le bail, les autres libèrent l'adresse qu'ils avaient réservée provisoirement. De plus, le client n'a toujours pas d'adresse validée à ce stade.</li>
  <li>L'<strong>identifiant de transaction</strong> (<code>xid</code>), nombre aléatoire choisi par le client et repris dans toutes les réponses ; l'adresse MAC du client (<code>chaddr</code>) figure aussi dans les messages.</li>
  <li>Il vérifie par une <strong>requête ARP</strong> qu'aucune machine n'utilise déjà l'adresse. Si quelqu'un répond, il refuse l'adresse par un <strong>DHCPDECLINE</strong> et recommence ; le serveur marque l'adresse comme indisponible.</li>
</ol>`
    },
    {
      titre: "Lire une configuration à travers les options",
      niveau: 1,
      enonce: `
<p>Voici un extrait de <code>ipconfig /all</code> sur PC-SIE-012 :</p>
<pre class="terminal">   Suffixe DNS propre à la connexion. . . : ad.durand-transports.example
   DHCP activé. . . . . . . . . . . . . . : Oui
   Adresse IPv4. . . . . . . . . . . . . .: 10.10.20.117(préféré)
   Masque de sous-réseau. . . . . . . . . : 255.255.255.0
   Bail obtenu. . . . . . . . . . . . . . : lundi 16 novembre 2026 08:12:04
   Bail expirant. . . . . . . . . . . . . : mardi 24 novembre 2026 08:12:04
   Passerelle par défaut. . . . . . . . . : 10.10.20.254
   Serveur DHCP . . . . . . . . . . . . . : 10.10.10.10
   Serveurs DNS. . .  . . . . . . . . . . : 10.10.10.10
                                       10.10.10.11</pre>
<ol>
  <li>Pour chaque ligne, indiquez le champ ou le numéro d'option DHCP dont elle provient.</li>
  <li>Quelle valeur, en secondes, l'option 51 contenait-elle ? Quelle valeur faudrait-il pour un bail de 2 heures sur le Wi-Fi invités ?</li>
  <li>Le serveur DHCP (10.10.10.10) n'est pas dans le réseau du poste. Comment le poste a-t-il pu obtenir ce bail ?</li>
  <li>Quelles options faudra-t-il configurer pour : a) des téléphones IP Cisco qui doivent télécharger leur configuration ; b) des postes qui démarrent par le réseau (PXE) ; c) une imprimante, non jointe au domaine, qui doit résoudre les noms courts des serveurs ?</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li>Suffixe DNS propre à la connexion : <strong>option 15</strong> (nom de domaine DNS).</li>
      <li>Adresse IPv4 : champ <strong><code>yiaddr</code></strong> de l'offre et de l'acquittement (ce n'est pas une option).</li>
      <li>Masque : <strong>option 1</strong>.</li>
      <li>Bail obtenu et bail expirant : calculés à partir de l'<strong>option 51</strong> (durée du bail), à partir de l'heure de l'acquittement.</li>
      <li>Passerelle : <strong>option 3</strong> (routeur).</li>
      <li>Serveur DHCP : <strong>option 54</strong> (identifiant du serveur).</li>
      <li>Serveurs DNS : <strong>option 6</strong>.</li>
    </ul>
  </li>
  <li>8 jours = 8 × 24 × 3 600 = <strong>691 200 secondes</strong>, ce que confirment les deux dates. Pour 2 heures : 2 × 3 600 = <strong>7 200 secondes</strong>.</li>
  <li>Grâce au <strong>relais DHCP</strong> configuré sur la passerelle du VLAN (RT-SIE-01) : il reçoit les diffusions du poste et les transmet au serveur, puis réémet les réponses dans le VLAN du client. La mise en œuvre est l'objet de m09-c05.</li>
  <li>a) <strong>option 150</strong> (adresse du serveur TFTP, propre à Cisco), dans l'étendue du VLAN VOIP ; b) <strong>options 66 et 67</strong> (serveur TFTP et nom du fichier de démarrage) ; c) <strong>option 15</strong>, cohérente avec le suffixe du domaine, avec l'option 6 qui désigne les contrôleurs de domaine. Pour un poste joint au domaine, le suffixe principal vient du domaine ; pour l'imprimante, seule l'option 15 le fournit.</li>
</ol>`
    },
    {
      titre: "Suivre la vie d'un bail",
      niveau: 2,
      enonce: `
<p>Reprenez le bail de PC-SIE-012 obtenu le <strong>lundi 16 novembre 2026 à 08:12:04</strong> pour 8 jours, accordé par SRV-DC01.</p>
<ol>
  <li>Calculez les dates et heures de T1, de T2 et de l'expiration. Quel message le poste envoie-t-il à chacune de ces échéances, à qui, et en unicast ou en diffusion ?</li>
  <li>Le poste reste allumé et SRV-DC01 renouvelle normalement le bail à T1. Quelle est la nouvelle date d'expiration ?</li>
  <li>Autre scénario : SRV-DC01 tombe en panne le jeudi 19 novembre et n'est réparé que le mardi 24 novembre à midi ; aucun autre serveur DHCP n'existe. Décrivez ce qui se passe sur le poste, échéance par échéance.</li>
  <li>Le vendredi soir, Sandrine Bernard emporte un portable du siège, qui détient un bail valide en 10.10.20.131, et le rallume le lundi à l'agence de Grenoble (10.20.20.0/24). Décrivez l'échange DHCP au démarrage.</li>
  <li>Un utilisateur éteint normalement son poste le vendredi soir. Son adresse est-elle libérée ? Pourquoi ce comportement est-il utile ?</li>
  <li>Pour un Wi-Fi invités avec un bail de 2 heures, calculez T1 et T2.</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li><strong>T1 = 50 %</strong> de 8 jours = 4 jours : <strong>vendredi 20 novembre à 08:12:04</strong>. Le poste envoie un <strong>DHCPREQUEST en unicast</strong> à SRV-DC01, le serveur qui a accordé le bail, et le répète jusqu'à obtenir une réponse.</li>
      <li><strong>T2 = 87,5 %</strong> de 8 jours = 7 jours : <strong>lundi 23 novembre à 08:12:04</strong>. Sans réponse de SRV-DC01, le poste <strong>diffuse</strong> un DHCPREQUEST à destination de tout serveur capable de prolonger le bail.</li>
      <li><strong>Expiration</strong> : mardi 24 novembre à 08:12:04 (la ligne « Bail expirant » de <code>ipconfig /all</code>). Sans réponse, le poste abandonne l'adresse et reprend au DHCPDISCOVER.</li>
    </ul>
  </li>
  <li>Le DHCPACK remet le compteur à zéro : nouveau bail de 8 jours à partir du vendredi 20 novembre 08:12:04, donc expiration le <strong>samedi 28 novembre à 08:12:04</strong>. Un poste allumé tous les jours renouvelle ainsi son bail indéfiniment.</li>
  <li>Le jeudi, le bail est intact : aucun échange. Vendredi 08:12:04 (T1) : les demandes en unicast restent sans réponse ; le poste garde son adresse et continue de fonctionner normalement. Lundi 08:12:04 (T2) : les demandes diffusées restent elles aussi sans réponse, aucun autre serveur n'existant. Mardi 08:12:04 : le bail expire, le poste <strong>abandonne son adresse</strong>, diffuse des Discover sans réponse et finit par prendre une <strong>adresse APIPA</strong> en 169.254.0.0/16 : il ne communique plus. À midi, SRV-DC01 répond enfin ; le poste, qui continue d'essayer en arrière-plan, obtient une adresse à la tentative suivante. Une panne de serveur DHCP ne se voit donc qu'au bout de la durée du bail, ce qui laisse le temps d'agir, d'où l'intérêt d'un serveur de basculement (m09-c05) qui répondrait dès T2.</li>
  <li>Au démarrage, le portable, qui a un bail encore valide, <strong>diffuse un DHCPREQUEST</strong> pour confirmer 10.10.20.131. Le serveur constate que cette adresse n'appartient pas au réseau 10.20.20.0/24 d'où vient la demande et répond <strong>DHCPNAK</strong>. Le portable reprend alors au DHCPDISCOVER et obtient en quelques secondes une adresse de l'étendue de Grenoble.</li>
  <li><strong>Non</strong> : un poste Windows qui s'arrête normalement ne libère pas son bail. L'adresse lui reste réservée jusqu'à l'expiration et il la retrouve le lundi, ce qui stabilise l'adressage (journaux, prise en main à distance). Seul <code>ipconfig /release</code> envoie un DHCPRELEASE.</li>
  <li>T1 = 1 heure, T2 = 87,5 % de 120 minutes = <strong>105 minutes</strong>, soit 1 h 45 après l'obtention du bail.</li>
</ol>`
    },
    {
      titre: "Analyser quatre captures DHCP",
      niveau: 2,
      enonce: `
<p>Les listes suivantes ont été obtenues avec le filtre d'affichage <code>dhcp</code> sur quatre postes différents du siège (VLAN 20, relais sur RT-SIE-01). Pour chacune, décrivez ce qui s'est passé, l'état final du poste et la suite à donner.</p>
<p><strong>Capture A</strong></p>
<pre class="terminal">No.  Time    Source        Destination       Protocol  Info
 1   0.000   0.0.0.0       255.255.255.255   DHCP      DHCP Discover - Transaction ID 0x3a71c0de
 2   4.012   0.0.0.0       255.255.255.255   DHCP      DHCP Discover - Transaction ID 0x3a71c0de
 3  12.031   0.0.0.0       255.255.255.255   DHCP      DHCP Discover - Transaction ID 0x3a71c0de
 4  28.055   0.0.0.0       255.255.255.255   DHCP      DHCP Discover - Transaction ID 0x3a71c0de</pre>
<p><strong>Capture B</strong></p>
<pre class="terminal">No.  Source        Destination       Protocol  Info
 1   0.0.0.0       255.255.255.255   DHCP      DHCP Discover - Transaction ID 0x71d2e95b
 2   192.168.0.1   192.168.0.23      DHCP      DHCP Offer    - Transaction ID 0x71d2e95b
 3   10.10.20.254  10.10.20.142      DHCP      DHCP Offer    - Transaction ID 0x71d2e95b
 4   0.0.0.0       255.255.255.255   DHCP      DHCP Request  - Transaction ID 0x71d2e95b
 5   192.168.0.1   192.168.0.23      DHCP      DHCP ACK      - Transaction ID 0x71d2e95b</pre>
<p><strong>Capture C</strong></p>
<pre class="terminal">No.  Source        Destination       Protocol  Info
 1   0.0.0.0       255.255.255.255   DHCP      DHCP Request  - Transaction ID 0x0c4be217
 2   10.10.20.254  255.255.255.255   DHCP      DHCP NAK      - Transaction ID 0x0c4be217
 3   0.0.0.0       255.255.255.255   DHCP      DHCP Discover - Transaction ID 0x5d90a3f4
 4   10.10.20.254  10.10.20.128      DHCP      DHCP Offer    - Transaction ID 0x5d90a3f4
 5   0.0.0.0       255.255.255.255   DHCP      DHCP Request  - Transaction ID 0x5d90a3f4
 6   10.10.20.254  10.10.20.128      DHCP      DHCP ACK      - Transaction ID 0x5d90a3f4</pre>
<p><strong>Capture D</strong></p>
<pre class="terminal">No.  Source        Destination       Protocol  Info
 1   0.0.0.0       255.255.255.255   DHCP      DHCP Discover - Transaction ID 0x2f6b1a90
 2   10.10.20.254  10.10.20.150      DHCP      DHCP Offer    - Transaction ID 0x2f6b1a90
 3   0.0.0.0       255.255.255.255   DHCP      DHCP Request  - Transaction ID 0x2f6b1a90
 4   10.10.20.254  10.10.20.150      DHCP      DHCP ACK      - Transaction ID 0x2f6b1a90
 5   0.0.0.0       255.255.255.255   DHCP      DHCP Decline  - Transaction ID 0x2f6b1a90
 6   0.0.0.0       255.255.255.255   DHCP      DHCP Discover - Transaction ID 0x8e4417c2</pre>
<p>Ces listes sont des exemples représentatifs construits pour l'exercice.</p>`,
      correction: `
<ul>
  <li><strong>Capture A : aucune réponse.</strong> Le même Discover est répété, à intervalles croissants, sans aucune offre. Le poste finira avec une <strong>adresse APIPA</strong> (169.254.x.x). La panne est entre le poste et le serveur : vérifier d'abord le VLAN du port du commutateur, puis si les autres postes du VLAN obtiennent une adresse ; si aucun n'y parvient, contrôler le relais sur la passerelle du VLAN, l'état du service DHCP et les adresses libres de l'étendue. Ne surtout pas poser une adresse fixe « pour dépanner ».</li>
  <li><strong>Capture B : faux serveur DHCP.</strong> Deux offres répondent au même Discover : l'une de <code>192.168.0.1</code>, hors du plan d'adressage, l'autre du serveur légitime via le relais <code>10.10.20.254</code>. Le client a retenu la première reçue, celle du faux serveur, et l'a confirmée (Request puis ACK de 192.168.0.1). Le poste a une adresse en 192.168.0.23 et une passerelle étrangère : partages et applications internes inaccessibles, trafic détourné. Suite : localiser l'appareil (box, routeur Wi-Fi branché par son port LAN), le débrancher, faire renouveler les baux, puis activer DHCP snooping sur les commutateurs (m07-c05).</li>
  <li><strong>Capture C : changement de réseau.</strong> Au démarrage, le poste diffuse un Request pour confirmer un ancien bail ; le serveur répond <strong>NAK</strong> (adresse d'un autre réseau, par exemple un portable revenu de l'agence, ou adresse attribuée entre-temps). Le poste reprend au Discover, avec un nouvel identifiant de transaction, et obtient 10.10.20.128. État final : correct. Rien à faire : c'est le fonctionnement normal.</li>
  <li><strong>Capture D : conflit d'adresse.</strong> L'échange DORA aboutit pour 10.10.20.150, mais la vérification ARP du client révèle qu'une autre machine utilise déjà cette adresse : il envoie <strong>DHCPDECLINE</strong> et recommence. Le serveur marque l'adresse comme indisponible. Suite : trouver la machine configurée en statique dans la plage distribuée (ici, l'adresse du copieur de la Comptabilité) et la sortir de l'étendue par une exclusion, ou déplacer le copieur hors de la plage (m09-c05).</li>
</ul>
<p>Dans les captures B à D, l'offre et l'acquittement légitimes viennent de <code>10.10.20.254</code> et non de SRV-DC01 : c'est la signature du relais, qui réémet les réponses du serveur dans le VLAN du client.</p>`
    },
    {
      titre: "Cinq appels au support",
      niveau: 3,
      enonce: `
<p>Pour chaque appel, indiquez la cause la plus probable, les commandes de vérification (Windows ou Linux selon le cas) et la correction.</p>
<ol>
  <li>Julien Martin (<code>j.martin</code>, Comptabilité) n'a plus accès à rien après le déménagement de son bureau. <code>ipconfig /all</code> affiche 169.254.83.17. Ses voisins de bureau n'ont aucun problème.</li>
  <li>Le lundi matin, tous les appareils branchés pour la première fois depuis le week-end dans le VLAN UTILISATEURS (postes neufs, portables de visiteurs) restent sans adresse ; les postes habituels, qui détiennent un bail valide, fonctionnent. Le serveur DHCP est démarré.</li>
  <li>Dans le VLAN VOIP, les nouveaux téléphones obtiennent une adresse mais restent bloqués sur « Configuration en cours ».</li>
  <li>Sur une VM Debian 13 configurée avec <code>iface ens18 inet dhcp</code>, un technicien veut vérifier l'adresse obtenue, le temps de bail restant et la passerelle reçue, puis forcer une nouvelle demande.</li>
  <li>Le journal du commutateur d'étage montre des milliers d'adresses MAC différentes apparues en quelques minutes sur une seule prise ; peu après, l'étendue est pleine.</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Port dans le mauvais VLAN</strong> (ou câble défectueux). L'adresse APIPA prouve qu'aucun serveur n'a répondu ; comme les voisins fonctionnent, le problème est propre à sa prise. Vérification : <code>ipconfig /renew</code> échoue après un délai d'attente ; <code>Get-NetIPAddress -AddressFamily IPv4 | Select-Object InterfaceAlias, IPAddress, PrefixOrigin</code> montre <code>WellKnown</code> ; côté commutateur, vérifier l'état et le VLAN du port (m07-c03). Correction : remettre le port dans le VLAN 20, puis <code>ipconfig /renew</code>. Ne pas poser d'adresse fixe.</li>
  <li><strong>Étendue épuisée.</strong> Les postes qui détiennent un bail le renouvellent ou le confirment au démarrage et gardent leur adresse ; les nouveaux venus n'en trouvent plus de libre. Causes possibles : trop d'appareils pour la plage de 101 adresses (10.10.20.100 à 10.10.20.200) avec un bail de 8 jours, appareils de passage rattachés au mauvais réseau, ou attaque par épuisement. Vérification : statistiques de l'étendue sur le serveur (adresses libres), liste des baux (m09-c05), capture montrant des Discover sans offre. Correction : identifier et retirer les baux indus, élargir la plage si le plan d'adressage le permet, adapter la durée du bail à la population du réseau.</li>
  <li><strong>Options de démarrage manquantes.</strong> L'adresse est obtenue, donc le DORA fonctionne ; c'est la récupération de la configuration qui échoue. Vérification : options de l'étendue du VLAN VOIP ; l'<strong>option 150</strong> (serveur TFTP, téléphones Cisco), ou 66 et 67 selon les modèles, est absente ou erronée. Correction : ajouter l'option dans l'étendue VOIP, puis redémarrer un téléphone pour tester, avant de mettre en cause le serveur de téléphonie.</li>
  <li>Commandes :
<pre><code class="lang-bash">ip -4 addr show ens18          # adresse, mot-clé dynamic, valid_lft = durée de bail restante en secondes
ip route show default          # passerelle reçue (option 3)
journalctl -b | grep -i dhcp   # messages du client DHCP depuis le démarrage
sudo ifdown ens18; sudo ifup ens18   # libère puis redemande une adresse</code></pre>
  Le client utilisé avec ifupdown est <code>dhclient</code> ou <code>dhcpcd</code> selon les paquets installés ; les commandes d'observation sont les mêmes. Attention : à distance par SSH, <code>ifdown</code> coupe la connexion, d'où l'enchaînement des deux commandes sur une même ligne.</li>
  <li><strong>Attaque par épuisement d'étendue</strong> (<em>DHCP starvation</em>) : un outil envoie des Discover avec des adresses MAC inventées et consomme toutes les adresses, souvent pour préparer l'arrivée d'un faux serveur. Vérification : table des adresses MAC du commutateur sur ce port, liste des baux pleine d'adresses MAC inconnues. Correction : isoler la prise et la machine en cause, purger les baux indus, puis activer la <strong>sécurité des ports</strong> (limite d'adresses MAC par prise) et <strong>DHCP snooping</strong> (m07-c05).</li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Sur quels ports écoutent le serveur et le client DHCP ?", choix: ["Serveur TCP 67, client TCP 68", "Serveur UDP 67, client UDP 68", "Serveur UDP 68, client UDP 67", "Serveur UDP 53, client UDP 67"], bonne: 1, explication: "Hérités de BOOTP, les ports sont bootps (UDP 67) pour le serveur et bootpc (UDP 68) pour le client. DHCP fonctionne sur UDP, sans connexion, puisque le client n'a pas encore d'adresse. Le port 53 est celui du DNS." },
      { q: "Quelles sont les adresses IP source et destination d'un DHCPDISCOVER ?", choix: ["L'adresse du poste vers l'adresse du serveur", "L'adresse APIPA vers 255.255.255.255", "0.0.0.0 vers l'adresse de la passerelle", "0.0.0.0 vers 255.255.255.255"], bonne: 3, explication: "Le client n'a pas d'adresse et ne connaît aucun serveur : il diffuse depuis 0.0.0.0 vers 255.255.255.255. C'est pourquoi le serveur doit être dans le même réseau, sauf relais." },
      { q: "Pourquoi le DHCPREQUEST qui suit une offre est-il diffusé ?", choix: ["Pour informer tous les serveurs de l'offre retenue", "Parce que le client a perdu l'adresse du serveur", "Pour vérifier qu'aucune autre machine n'a la même adresse", "Pour que la passerelle enregistre le poste"], bonne: 0, explication: "La diffusion informe tous les serveurs qui ont fait une offre : le serveur retenu, désigné par l'option 54, enregistre le bail, les autres libèrent l'adresse réservée. La vérification d'adresse se fait ensuite par ARP." },
      { q: "Après le DHCPACK, le client découvre par ARP que l'adresse est déjà utilisée. Quel message envoie-t-il ?", choix: ["DHCPNAK", "DHCPRELEASE", "DHCPDECLINE", "DHCPINFORM"], bonne: 2, explication: "Le client refuse l'adresse par DHCPDECLINE et recommence ; le serveur marque l'adresse comme indisponible. DHCPNAK est un refus émis par le serveur, DHCPRELEASE une restitution volontaire, DHCPINFORM une demande d'options seules." },
      { q: "Pour un bail de 8 jours, quand le client tente-t-il le premier renouvellement, et comment ?", choix: ["Après 4 jours, en unicast vers le serveur qui a accordé le bail", "Après 7 jours, en diffusion vers n'importe quel serveur DHCP du réseau", "Après 8 jours, par un nouveau DHCPDISCOVER", "Toutes les 24 heures, en diffusion"], bonne: 0, explication: "T1 tombe à 50 % du bail : le client demande en unicast au serveur d'origine de prolonger. À T2 (87,5 %, 7 jours) il diffuse sa demande à tout serveur ; à l'expiration, il repart du Discover." },
      { q: "Le serveur DHCP est en panne depuis deux jours ; les postes du VLAN 20 ont des baux de 8 jours renouvelés la veille de la panne. Que constatent les utilisateurs ?", choix: ["Tous les postes perdent leur adresse immédiatement", "Les postes passent en APIPA à T1", "Les postes perdent leur passerelle mais conservent leur adresse IP actuelle", "Rien : ils gardent leur adresse jusqu'à l'expiration du bail"], bonne: 3, explication: "Un bail reste valide jusqu'à son expiration, même si les renouvellements échouent à T1 puis à T2. La panne ne se voit qu'au bout de la durée du bail pour les postes allumés, mais immédiatement pour les nouveaux arrivants." },
      { q: "Un portable du siège, avec un bail valide en 10.10.20.131, est rallumé à l'agence de Grenoble. Que se passe-t-il ?", choix: ["Il garde 10.10.20.131 jusqu'à l'expiration de son bail", "Le serveur lui répond DHCPNAK, puis il refait un DORA", "Il passe en APIPA", "Il envoie un DHCPDECLINE"], bonne: 1, explication: "Au démarrage, le poste diffuse un DHCPREQUEST pour confirmer son ancienne adresse. Comme elle n'appartient pas au réseau 10.20.20.0/24, le serveur répond DHCPNAK et le client reprend au Discover." },
      { q: "Quelle option DHCP fournit le suffixe DNS propre à la connexion ?", choix: ["L'option 6", "L'option 3", "L'option 15", "L'option 51"], bonne: 2, explication: "L'option 15 fournit le nom de domaine DNS, ajouté aux noms courts. L'option 6 donne les serveurs DNS, la 3 la passerelle et la 51 la durée du bail." },
      { q: "Un Wi-Fi invités de 200 adresses, avec un bail de 8 jours, est saturé lors d'une journée portes ouvertes. Quelle correction est la plus pertinente ?", choix: ["Passer les invités en adressage fixe", "Augmenter le bail à 30 jours", "Désactiver l'option 15", "Réduire le bail à quelques heures"], bonne: 3, explication: "Chaque appareil de passage garde son bail une semaine après son départ. Un bail court recycle vite les adresses des appareils qui ne reviennent pas. L'allonger aggraverait la saturation." },
      { q: "Un poste affiche l'adresse 169.254.20.7. Que signifie-t-elle ?", choix: ["Le poste a reçu une adresse du Wi-Fi invités", "Aucun serveur DHCP n'a répondu au poste", "Le poste a une adresse fixe mal saisie", "Le serveur DHCP a attribué une adresse de secours"], bonne: 1, explication: "Une adresse APIPA (169.254.0.0/16) est celle que le poste s'attribue faute de réponse DHCP. La panne est entre le poste et le serveur ; la remplacer par une adresse fixe masquerait le problème." },
      { q: "Quelle ligne d'ipconfig /all révèle en une minute la présence d'un faux serveur DHCP ?", choix: ["Serveur DHCP", "DHCP activé", "Suffixe DNS propre à la connexion", "Bail expirant"], bonne: 0, explication: "La ligne Serveur DHCP donne l'adresse du serveur qui a accordé le bail (option 54). Une adresse étrangère au plan d'adressage, comme 192.168.0.1, désigne immédiatement un appareil non autorisé." },
      { q: "Dans une capture faite sur un poste du VLAN 20, l'offre et l'acquittement viennent de 10.10.20.254 et non de 10.10.10.10. Pourquoi ?", choix: ["La passerelle 10.10.20.254 se comporte comme un faux serveur DHCP", "Le serveur a changé d'adresse", "Le relais DHCP de la passerelle réémet les réponses du serveur", "Le poste a reçu une adresse APIPA"], bonne: 2, explication: "Le relais configuré sur RT-SIE-01 transmet les diffusions du poste au serveur, puis réémet ses réponses dans le VLAN du client depuis son interface. Ce n'est pas une anomalie mais la signature du relais." },
      { q: "Quelle fonction des commutateurs empêche un routeur Wi-Fi personnel de distribuer des adresses sur le réseau de l'entreprise ?", choix: ["Le DNS sécurisé", "DHCP snooping", "L'autorisation du serveur dans Active Directory", "Le protocole APIPA"], bonne: 1, explication: "DHCP snooping n'accepte les réponses de serveur que sur les ports de confiance. L'autorisation dans Active Directory ne concerne que les serveurs DHCP Windows du domaine, pas une box ni un routeur personnel." }
    ]
  },
  tp: {
    titre: "Observer DHCP côté client sous Windows et Debian",
    duree: "1 h 30",
    objectif: "Lire un bail DHCP sous Windows et sous Linux, capturer un échange DORA complet avec Wireshark, puis provoquer l'absence de serveur DHCP pour observer l'adresse APIPA et le comportement du client Linux.",
    materiel: [
      "Une VM Windows 11 en version d'évaluation (4 Go de RAM) avec Wireshark installé",
      "Une VM Debian 13 (1 Go de RAM, 10 Go de disque) avec tcpdump installé",
      "VirtualBox : réseau NAT (qui fournit un serveur DHCP) et réseau interne LAB (sans serveur DHCP à ce stade)",
      "Un fichier de compte rendu"
    ],
    etapes: [
      { titre: "Lire le bail sur la VM Windows", html: `
<p>Les deux VM sont d'abord en mode NAT : VirtualBox y joue lui-même le rôle de serveur DHCP. Sur la VM Windows :</p>
<pre><code class="lang-cmd">ipconfig /all</code></pre>
<pre><code class="lang-powershell">Get-NetIPConfiguration -Detailed
Get-NetIPInterface -AddressFamily IPv4 | Select-Object InterfaceAlias, Dhcp
Get-NetIPAddress -AddressFamily IPv4 | Select-Object InterfaceAlias, IPAddress, PrefixOrigin, ValidLifetime</code></pre>
<p>Relevez : l'adresse, le masque, la passerelle, les serveurs DNS, le serveur DHCP, les dates « Bail obtenu » et « Bail expirant ». Calculez la durée du bail, puis T1 et T2. Associez chaque ligne au champ ou au numéro d'option qui la fournit. Vérifiez que <code>PrefixOrigin</code> vaut <code>Dhcp</code>.</p>` },
      { titre: "Capturer un échange DORA complet", html: `
<p>Lancez Wireshark sur la carte réseau de la VM Windows avec le filtre d'affichage <code>dhcp</code>. Dans une invite de commandes ouverte en administrateur :</p>
<pre><code class="lang-cmd">ipconfig /release
ipconfig /renew</code></pre>
<p>Arrêtez la capture. Vous devez voir un Release, puis Discover, Offer, Request et ACK. Pour chaque paquet, relevez les adresses IP et les ports source et destination, et vérifiez que les quatre messages DORA partagent le même identifiant de transaction. Dans le détail de l'offre, développez les options et retrouvez les options 1, 3, 6, 51 et 54 ; dans le Discover, l'option 55 (liste des paramètres demandés).</p>` },
      { titre: "Observer le renouvellement sans DORA complet", html: `
<p>Relancez la capture, puis exécutez seulement :</p>
<pre><code class="lang-cmd">ipconfig /renew</code></pre>
<p>Le poste ayant un bail valide, seuls un Request et un ACK apparaissent. Relevez si le Request part en unicast ou en diffusion, et comparez la nouvelle date « Bail expirant » avec la précédente : le compteur du bail est reparti de zéro.</p>` },
      { titre: "Lire le bail sur la VM Debian", html: `
<p>Repérez d'abord le nom de l'interface (<code>enp0s3</code> sous VirtualBox, <code>ens18</code> sous Proxmox), puis :</p>
<pre><code class="lang-bash">ip -br link
ip -4 addr show enp0s3
ip route show default
cat /etc/network/interfaces
journalctl -b | grep -i dhcp</code></pre>
<p>Relevez le mot-clé <code>dynamic</code> et la valeur de <code>valid_lft</code>. Relancez <code>ip -4 addr show enp0s3</code> une minute plus tard : la valeur a diminué d'environ 60 secondes. Identifiez dans le journal le client DHCP utilisé (<code>dhclient</code> ou <code>dhcpcd</code>) et ses messages.</p>` },
      { titre: "Capturer l'échange côté Linux", html: `
<p>Ouvrez une seconde console sur la VM Debian (ou travaillez directement sur la console de la VM, pas en SSH) :</p>
<pre><code class="lang-bash">sudo tcpdump -n -i enp0s3 port 67 or port 68</code></pre>
<p>Dans la première console :</p>
<pre><code class="lang-bash">sudo ifdown enp0s3; sudo ifup enp0s3</code></pre>
<p>Arrêtez tcpdump (Ctrl + C) et retrouvez dans les lignes affichées les quatre messages, les adresses 0.0.0.0 et 255.255.255.255, et les ports 68 et 67.</p>` },
      { titre: "Provoquer l'absence de serveur : APIPA sous Windows", html: `
<p>Éteignez la carte de la VM Windows du réseau NAT et rattachez-la au réseau interne <code>LAB</code>, dans lequel aucun serveur DHCP n'existe encore. Puis :</p>
<pre><code class="lang-cmd">ipconfig /renew
ipconfig /all</code></pre>
<pre><code class="lang-powershell">Get-NetIPAddress -AddressFamily IPv4 | Select-Object InterfaceAlias, IPAddress, PrefixOrigin</code></pre>
<p>Relevez le message d'erreur de <code>ipconfig /renew</code>, l'adresse en 169.254.0.0/16, l'absence de passerelle et la valeur <code>WellKnown</code> de <code>PrefixOrigin</code>. Gardez Wireshark ouvert : les Discover répétés sans aucune offre apparaissent.</p>` },
      { titre: "Provoquer l'absence de serveur sous Debian", html: `
<p>Rattachez de même la VM Debian au réseau <code>LAB</code>, puis, depuis la console de la VM :</p>
<pre><code class="lang-bash">sudo ifdown enp0s3; sudo ifup enp0s3
ip -4 addr show enp0s3
journalctl -b | grep -i dhcp | tail -n 20</code></pre>
<p>Constatez que la demande finit par échouer et que l'interface reste sans adresse IPv4 : contrairement à Windows, Debian ne s'attribue pas d'adresse APIPA dans cette configuration. Notez cette différence dans votre compte rendu. Les deux VM resteront dans le réseau LAB : au TP du chapitre m09-c05, vous y installerez le serveur DHCP qui leur manque.</p>` },
      { titre: "Rédiger la fiche réflexe", html: `
<p>Rédigez une fiche d'une demi-page pour le support : « Un poste n'a pas d'adresse ou a une adresse inattendue ». Elle reprend la méthode du cours (constater, couche physique et VLAN, nouvel essai, élargir aux autres postes, côté serveur, capture) et, pour chaque étape, la commande Windows et la commande Linux correspondantes. Ajoutez la lecture de la ligne « Serveur DHCP » pour détecter un faux serveur.</p>` }
    ],
    verification: [
      "Chaque ligne d'ipconfig /all relative au bail est associée à son champ ou à son option DHCP, et T1 et T2 sont calculés",
      "La capture Wireshark montre Release, Discover, Offer, Request et ACK avec le même identifiant de transaction pour les quatre messages DORA",
      "Un renouvellement simple ne montre que Request et ACK, et la nouvelle date d'expiration est relevée",
      "Sous Debian, dynamic et valid_lft sont relevés et la capture tcpdump montre les ports 67 et 68",
      "Dans le réseau LAB, la VM Windows obtient une adresse APIPA (PrefixOrigin WellKnown) et la VM Debian reste sans adresse, différence expliquée",
      "La fiche réflexe du support est rédigée avec les commandes Windows et Linux"
    ],
    pourAllerPlusLoin: `
<p>Dans la capture Wireshark de l'étape 2, ouvrez le détail du Discover et relevez l'indicateur de diffusion (<em>Bootp flags</em>), puis vérifiez si l'offre a été envoyée en diffusion ou directement au poste, comme l'explique le cours. Ensuite, comparez la liste d'options demandées (option 55) par Windows et par Debian. Enfin, sur la VM Windows, exécutez <code>Get-NetIPConfiguration -Detailed</code> et repérez les informations qui n'apparaissent pas dans <code>ipconfig /all</code>.</p>`
  }
});

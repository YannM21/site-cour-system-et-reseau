COURSE.registerChapter({
  id: "m08-c03",
  objectifs: [
    "Expliquer pourquoi deux VLAN ne peuvent communiquer qu'à travers une fonction de routage",
    "Comparer les trois méthodes de routage inter-VLAN : une interface par VLAN, routeur sur un bâton et commutateur de niveau 3",
    "Configurer le routage inter-VLAN sur un routeur Cisco avec des sous-interfaces et encapsulation dot1Q",
    "Configurer des interfaces VLAN (SVI) et un port routé sur un commutateur de niveau 3 après avoir activé ip routing",
    "Vérifier le fonctionnement avec show ip interface brief, show interfaces, show ip route et tracert",
    "Diagnostiquer les pannes inter-VLAN les plus fréquentes (VLAN absent du trunk, mauvais numéro de VLAN, SVI inactive)"
  ],
  prerequis: [
    "Chapitre m07-c03 : VLAN, 802.1Q et trunks",
    "Chapitre m08-c01 : principes du routage et table de routage",
    "Chapitre m08-c02 : routage statique et route par défaut",
    "Chapitre m06-c03 : découpage en sous-réseaux"
  ],
  cours: `
<h2>Introduction : des VLAN isolés qui doivent pourtant se parler</h2>
<p>Le chapitre m07-c03 a découpé le réseau du siège de Transports Durand en cinq VLAN : 10 SERVEURS, 20 UTILISATEURS, 30 VOIP, 40 WIFI-INVITES et 99 ADMIN. Chaque VLAN est un domaine de diffusion distinct et, conformément au plan d'adressage (m06-c03), un sous-réseau IP distinct. Cet isolement est voulu : il limite les diffusions, contient les incidents et prépare le filtrage. Mais il pose immédiatement un problème : le poste PC-SIE-012, dans le VLAN 20, doit accéder au serveur de fichiers SRV-FIC01, dans le VLAN 10.</p>
<p>Un commutateur de niveau 2 ne fera jamais passer une trame d'un VLAN à un autre : c'est précisément ce qui définit un VLAN. Pour que deux VLAN communiquent, il faut une fonction de <strong>routage</strong> entre leurs sous-réseaux : c'est le <strong>routage inter-VLAN</strong> (<em>inter-VLAN routing</em>). Il obéit exactement aux principes du chapitre m08-c01 : le poste envoie le paquet à sa passerelle par défaut, qui le route vers le sous-réseau de destination. La seule question est de savoir <strong>où</strong> placer cette passerelle et <strong>comment</strong> la relier aux VLAN.</p>
<p>Ce chapitre présente les trois réponses possibles, met en œuvre celle retenue pour le siège (le routeur sur un bâton sur RT-SIE-01, annoncé en m08-c01) puis étudie la solution des réseaux plus importants : le commutateur de niveau 3. Le fonctionnement des trunks et de l'étiquette 802.1Q a été vu en m07-c03 : il est utilisé ici sans être réexpliqué.</p>

<h2>1. Trois méthodes de routage inter-VLAN</h2>
<h3>Une interface physique par VLAN</h3>
<p>La méthode historique relie chaque VLAN à une interface physique distincte du routeur : un port d'accès du commutateur dans le VLAN 10 vers l'interface G0/0 du routeur, un autre dans le VLAN 20 vers G0/1, et ainsi de suite. C'est simple à comprendre et chaque VLAN dispose d'un lien dédié, mais cela ne passe pas à l'échelle : un routeur 2911 n'a que trois ports Gigabit Ethernet intégrés, alors que le siège compte cinq VLAN. Cette méthode ne se rencontre plus que dans de très petites installations ou dans des exercices.</p>

<h3>Le routeur sur un bâton</h3>
<p>Le <strong>routeur sur un bâton</strong> (<em>router-on-a-stick</em>) relie le routeur au commutateur par <strong>un seul lien, configuré en trunk 802.1Q</strong>. Côté routeur, l'interface physique est découpée en <strong>sous-interfaces</strong> (<em>subinterfaces</em>), une par VLAN. Chaque sous-interface est associée à un numéro de VLAN par la commande <code>encapsulation dot1Q</code> et porte l'adresse de passerelle de ce VLAN. Le routeur reçoit une trame étiquetée VLAN 20, la confie à la sous-interface correspondante, route le paquet, puis le réémet sur le même lien physique avec l'étiquette du VLAN de destination.</p>

<h3>Le commutateur de niveau 3</h3>
<p>Un <strong>commutateur de niveau 3</strong> (<em>Layer 3 switch</em>, ou commutateur multicouche) est un commutateur doté d'une fonction de routage réalisée par des circuits spécialisés. On y crée une <strong>interface VLAN virtuelle</strong> (<em>Switch Virtual Interface</em>, SVI) par VLAN, qui porte l'adresse de passerelle. Le routage entre VLAN se fait à l'intérieur du commutateur, à la vitesse de commutation, sans aucun aller-retour sur un câble. Le routeur ne sert plus alors qu'à la sortie du site (Internet, liaison inter-sites).</p>

<table>
  <thead><tr><th>Critère</th><th>Une interface par VLAN</th><th>Routeur sur un bâton</th><th>Commutateur de niveau 3 (SVI)</th></tr></thead>
  <tbody>
    <tr><td>Liens physiques</td><td>Un par VLAN</td><td>Un seul trunk</td><td>Aucun pour le routage interne</td></tr>
    <tr><td>Débit inter-VLAN</td><td>Débit d'un port par VLAN</td><td>Partagé : le trafic traverse deux fois le même lien</td><td>Celui de la matrice de commutation (très élevé)</td></tr>
    <tr><td>Coût</td><td>Routeur à nombreux ports</td><td>Le plus faible : un routeur, un lien</td><td>Commutateur de niveau 3, plus cher qu'un commutateur d'accès</td></tr>
    <tr><td>Évolutivité</td><td>Très faible</td><td>Bonne jusqu'à quelques dizaines de postes actifs</td><td>Excellente</td></tr>
    <tr><td>Point unique de défaillance</td><td>Le routeur</td><td>Le routeur et le lien trunk</td><td>Le commutateur (redondance possible)</td></tr>
    <tr><td>Usage typique</td><td>Exercices, très petits sites</td><td>PME, agences</td><td>Cœur de réseau des entreprises moyennes et grandes</td></tr>
  </tbody>
</table>
<p>Pour un siège de quarante personnes dont l'essentiel du trafic va vers quelques serveurs et vers Internet, le routeur sur un bâton est un choix raisonnable : c'est celui de Transports Durand. Le commutateur de niveau 3 est présenté en section 4 comme l'évolution naturelle lorsque le site grandit.</p>

<h2>2. Le routeur sur un bâton chez Transports Durand</h2>
<figure class="schema">
  <svg viewBox="0 0 680 330" role="img" aria-label="Routeur sur un bâton : RT-SIE-01 relié à SW-SIE-01 par un trunk unique ; une trame du VLAN 20 monte vers la sous-interface G0/0.20 et redescend étiquetée VLAN 10 vers SRV-FIC01">
    <rect class="s-accent" x="215" y="15" width="250" height="90" rx="8"/>
    <text class="s-text" x="340" y="38" text-anchor="middle">RT-SIE-01 — G0/0</text>
    <text class="s-small" x="340" y="58" text-anchor="middle">G0/0.10  10.10.10.254  (dot1Q 10)</text>
    <text class="s-small" x="340" y="74" text-anchor="middle">G0/0.20  10.10.20.254  (dot1Q 20)</text>
    <text class="s-small" x="340" y="90" text-anchor="middle">G0/0.30 .40 .99 : même principe</text>
    <path class="s-line-accent" d="M320 105 V180"/>
    <path class="s-line-accent" d="M360 105 V180"/>
    <polygon class="s-arrow" points="314,115 320,105 326,115"/>
    <polygon class="s-arrow" points="354,170 360,180 366,170"/>
    <text class="s-small" x="310" y="140" text-anchor="end">trame étiquetée VLAN 20</text>
    <text class="s-small" x="370" y="140">trame étiquetée VLAN 10</text>
    <text class="s-small" x="340" y="125" text-anchor="middle">trunk</text>
    <rect class="s-box" x="160" y="180" width="360" height="50" rx="8"/>
    <text class="s-text" x="340" y="203" text-anchor="middle">SW-SIE-01</text>
    <text class="s-small" x="340" y="220" text-anchor="middle">Gi0/2 en trunk : VLAN 10, 20, 30, 40, 99 autorisés</text>
    <path class="s-line" d="M250 230 V265 M430 230 V265"/>
    <rect class="s-warm" x="150" y="265" width="200" height="54" rx="8"/>
    <text class="s-text" x="250" y="288" text-anchor="middle">PC-SIE-012 (VLAN 20)</text>
    <text class="s-small" x="250" y="306" text-anchor="middle">10.10.20.112, passerelle .254</text>
    <rect class="s-ok" x="360" y="265" width="200" height="54" rx="8"/>
    <text class="s-text" x="460" y="288" text-anchor="middle">SRV-FIC01 (VLAN 10)</text>
    <text class="s-small" x="460" y="306" text-anchor="middle">10.10.10.20, passerelle .254</text>
  </svg>
  <figcaption>Le paquet du VLAN 20 monte vers le routeur, est routé entre les sous-interfaces G0/0.20 et G0/0.10, puis redescend sur le même câble avec l'étiquette du VLAN 10.</figcaption>
</figure>

<h3>Côté commutateur : le trunk</h3>
<p>Le port de SW-SIE-01 relié au routeur (Gi0/2 dans la maquette du parcours) doit être un trunk qui transporte les cinq VLAN. Un routeur ne négocie pas le mode trunk par DTP : le mode doit être imposé de manière statique. La configuration détaillée des trunks est l'objet de m07-c03 ; rappelons l'essentiel :</p>
<pre><code class="lang-cisco">SW-SIE-01(config)# interface GigabitEthernet0/2
SW-SIE-01(config-if)# description Trunk vers RT-SIE-01 G0/0
SW-SIE-01(config-if)# switchport mode trunk
SW-SIE-01(config-if)# switchport trunk allowed vlan 10,20,30,40,99</code></pre>

<h3>Côté routeur : les sous-interfaces</h3>
<pre><code class="lang-cisco">RT-SIE-01(config)# interface GigabitEthernet0/0
RT-SIE-01(config-if)# description Trunk vers SW-SIE-01 Gi0/2
RT-SIE-01(config-if)# no ip address
RT-SIE-01(config-if)# no shutdown
RT-SIE-01(config-if)# exit
RT-SIE-01(config)# interface GigabitEthernet0/0.10
RT-SIE-01(config-subif)# description VLAN 10 SERVEURS
RT-SIE-01(config-subif)# encapsulation dot1Q 10
RT-SIE-01(config-subif)# ip address 10.10.10.254 255.255.255.0
RT-SIE-01(config-subif)# exit
RT-SIE-01(config)# interface GigabitEthernet0/0.20
RT-SIE-01(config-subif)# description VLAN 20 UTILISATEURS
RT-SIE-01(config-subif)# encapsulation dot1Q 20
RT-SIE-01(config-subif)# ip address 10.10.20.254 255.255.255.0
RT-SIE-01(config-subif)# exit
RT-SIE-01(config)# interface GigabitEthernet0/0.30
RT-SIE-01(config-subif)# description VLAN 30 VOIP
RT-SIE-01(config-subif)# encapsulation dot1Q 30
RT-SIE-01(config-subif)# ip address 10.10.30.254 255.255.255.0
RT-SIE-01(config-subif)# exit
RT-SIE-01(config)# interface GigabitEthernet0/0.40
RT-SIE-01(config-subif)# description VLAN 40 WIFI-INVITES
RT-SIE-01(config-subif)# encapsulation dot1Q 40
RT-SIE-01(config-subif)# ip address 10.10.40.254 255.255.255.0
RT-SIE-01(config-subif)# exit
RT-SIE-01(config)# interface GigabitEthernet0/0.99
RT-SIE-01(config-subif)# description VLAN 99 ADMIN
RT-SIE-01(config-subif)# encapsulation dot1Q 99
RT-SIE-01(config-subif)# ip address 10.10.99.254 255.255.255.0
RT-SIE-01(config-subif)# end</code></pre>
<p>Quelques règles à retenir :</p>
<ul>
  <li><strong>L'interface physique ne porte pas d'adresse IP</strong>, mais elle doit être activée par <code>no shutdown</code> : les sous-interfaces héritent de son état. Une interface physique restée en <code>shutdown</code> rend les cinq passerelles inactives d'un coup.</li>
  <li><strong>Le numéro de sous-interface</strong> (le « .20 » de G0/0.20) est un simple identifiant local, de 1 à plus de quatre milliards. Le faire correspondre au numéro de VLAN n'est pas obligatoire, mais c'est une convention universelle qui évite bien des erreurs.</li>
  <li><strong>C'est la commande <code>encapsulation dot1Q 20</code></strong>, et elle seule, qui associe la sous-interface au VLAN 20. Elle doit être saisie <strong>avant</strong> l'adresse IP : l'IOS refuse d'adresser une sous-interface LAN qui n'est encore associée à aucun VLAN.</li>
  <li><strong>Le VLAN natif</strong> du trunk, dont les trames circulent sans étiquette (voir m07-c03), n'a pas besoin de sous-interface s'il n'est pas utilisé, ce qui est la bonne pratique. Si un VLAN natif devait néanmoins être routé, sa sous-interface porterait la forme <code>encapsulation dot1Q &lt;numéro&gt; native</code>, et le numéro de VLAN natif devrait être identique des deux côtés du trunk.</li>
  <li><strong>Toutes les sous-interfaces partagent l'adresse MAC</strong> de l'interface physique : c'est normal, car elles se trouvent chacune dans un domaine de diffusion différent.</li>
</ul>
<div class="callout info"><strong>À savoir</strong><p>Les postes obtiennent leur adresse par DHCP. Or une requête DHCP est une diffusion, que le routeur ne transmet pas d'un VLAN à l'autre. Si le serveur DHCP se trouve dans le VLAN 10, il faut configurer un <strong>relais DHCP</strong> sur chaque sous-interface des VLAN clients, avec la commande <code>ip helper-address</code> suivie de l'adresse du serveur (par exemple <code>ip helper-address 10.10.10.10</code> si le service DHCP est hébergé par SRV-DC01). Le relais et le serveur DHCP sont étudiés en m09-c05.</p></div>

<h3>Vérifier la configuration</h3>
<p>Première vérification : l'état et l'adresse de chaque interface (exemple représentatif ; la ligne Serial0/0/0 correspond à la liaison de secours ajoutée en m08-c02) :</p>
<pre class="terminal">RT-SIE-01#show ip interface brief
Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     unassigned      YES unset  up                    up
GigabitEthernet0/0.10  10.10.10.254    YES manual up                    up
GigabitEthernet0/0.20  10.10.20.254    YES manual up                    up
GigabitEthernet0/0.30  10.10.30.254    YES manual up                    up
GigabitEthernet0/0.40  10.10.40.254    YES manual up                    up
GigabitEthernet0/0.99  10.10.99.254    YES manual up                    up
GigabitEthernet0/1     10.255.0.1      YES manual up                    up
GigabitEthernet0/2     10.255.0.5      YES manual up                    up
Serial0/0/0            10.255.0.9      YES manual up                    up</pre>
<p>Deuxième vérification : l'association entre sous-interface et VLAN, que <code>show ip interface brief</code> n'affiche pas. Extrait de <code>show interfaces</code> (exemple représentatif) :</p>
<pre class="terminal">RT-SIE-01#show interfaces GigabitEthernet0/0.20
GigabitEthernet0/0.20 is up, line protocol is up
  (ligne Hardware omise)
  Description: VLAN 20 UTILISATEURS
  Internet address is 10.10.20.254/24
  MTU 1500 bytes, BW 1000000 Kbit/sec, DLY 10 usec,
  (lignes de fiabilité et de charge omises)
  Encapsulation 802.1Q Virtual LAN, Vlan ID  20.</pre>
<p>La commande <code>show vlans</code>, propre aux routeurs, récapitule pour chaque VLAN la sous-interface associée et ses compteurs de paquets. Dans la table de routage, chaque sous-interface produit une route connectée (<code>C</code>) et une route locale (<code>L</code>), exactement comme dans la table commentée en m08-c01.</p>
<p>Dernière vérification, depuis un poste : le trafic inter-VLAN doit passer par un seul routeur (exemple représentatif).</p>
<pre class="terminal">C:&#92;&gt;tracert -d 10.10.10.20

Détermination de l'itinéraire vers 10.10.10.20 avec un maximum de 30 sauts.

  1    &lt;1 ms    &lt;1 ms    &lt;1 ms  10.10.20.254
  2    &lt;1 ms    &lt;1 ms    &lt;1 ms  10.10.10.20

Itinéraire déterminé.</pre>
<div class="callout tip"><strong>Astuce de pro</strong><p>Testez dans l'ordre : le poste joint-il sa passerelle (<code>ping 10.10.20.254</code>) ? Si non, le problème se situe entre le poste et le routeur, donc dans le VLAN ou le trunk (couche 2). Si oui, le poste joint-il la passerelle de l'autre VLAN (<code>ping 10.10.10.254</code>) ? Si oui, mais pas le serveur, regardez la configuration réseau du serveur, et notamment sa passerelle, avant de soupçonner le routeur. Un serveur sans passerelle, ou avec une passerelle erronée, reçoit les requêtes mais ne sait pas où renvoyer les réponses.</p></div>

<h2>3. Le trajet d'une trame et les limites de la méthode</h2>
<p>Suivons un paquet de PC-SIE-012 vers SRV-FIC01 :</p>
<pre class="schema">
 PC-SIE-012 (VLAN 20)                                        SRV-FIC01 (VLAN 10)
      |  1. trame vers la MAC de 10.10.20.254 (sans étiquette, port d'accès)
      v
 SW-SIE-01 --- 2. ajoute l'étiquette VLAN 20, émet sur le trunk Gi0/2 ---&gt; RT-SIE-01 G0/0.20
                                                                               |
                                                   3. routage : 10.10.10.20 appartient
                                                      au réseau connecté de G0/0.10
                                                                               |
 SW-SIE-01 &lt;--- 4. trame vers la MAC de SRV-FIC01, étiquette VLAN 10 ---- RT-SIE-01 G0/0.10
      |  5. retire l'étiquette, émet sur le port d'accès du serveur
      v
 SRV-FIC01
</pre>
<p>Le paquet traverse <strong>deux fois</strong> le lien trunk : une fois en montant dans le VLAN 20, une fois en redescendant dans le VLAN 10. Le lien Gigabit Ethernet fonctionne en duplex intégral, donc les deux sens ne se gênent pas directement, mais tout le trafic inter-VLAN et tout le trafic vers l'extérieur du siège se partagent ce seul gigabit par seconde dans chaque sens. S'y ajoutent les limites du routeur lui-même : un routeur de la gamme 2911 achemine les paquets par son processeur et plafonne, selon les services activés (listes d'accès, traduction d'adresses), bien en dessous d'un gigabit par seconde de trafic réel.</p>
<p>Pour Transports Durand, où l'essentiel du trafic est constitué d'accès aux fichiers, à l'application web de SRV-LNX01 et à Internet, ces limites ne sont pas atteintes. Elles le seraient avec des sauvegardes massives entre VLAN, de la vidéosurveillance ou plusieurs centaines de postes. Le routeur et son lien trunk constituent en outre un point unique de défaillance : si l'un ou l'autre tombe, plus aucun VLAN ne communique avec un autre.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Lors du déploiement de la téléphonie IP au siège de Transports Durand, les téléphones branchés dans les bureaux restent bloqués sur « Obtention de l'adresse IP ». Les postes de travail, eux, fonctionnent normalement. Le technicien vérifie la sous-interface G0/0.30 : elle est active, correctement adressée en 10.10.30.254 et dotée de son relais DHCP. Sur SW-SIE-01, <code>show interfaces trunk</code> livre la clé : la liste des VLAN autorisés sur le port Gi0/2 a été saisie lors de la mise en service initiale, avant la création du VLAN 30, et vaut <code>10,20,40,99</code>. Les trames du VLAN 30 ne montent donc jamais jusqu'au routeur. La commande <code>switchport trunk allowed vlan add 30</code> corrige le problème. Notez le mot-clé <code>add</code> : sans lui, la liste serait remplacée par le seul VLAN 30 et tous les autres VLAN seraient coupés.</p></div>

<h2>4. Le commutateur de niveau 3 et les SVI</h2>
<h3>Le principe</h3>
<p>Sur un commutateur de niveau 3, chaque VLAN peut recevoir une interface virtuelle, la SVI, désignée par <code>interface Vlan10</code>, <code>interface Vlan20</code>, et ainsi de suite. Vous avez déjà rencontré une SVI en m07-c02 : l'interface de gestion d'un commutateur de niveau 2 (par exemple <code>interface Vlan99</code>) en est une. La différence est qu'un commutateur de niveau 2 n'utilise sa SVI que pour être lui-même administré, alors qu'un commutateur de niveau 3, une fois le routage activé, <strong>route</strong> entre toutes ses SVI.</p>
<figure class="schema">
  <svg viewBox="0 0 680 300" role="img" aria-label="Commutateur de niveau 3 : les SVI Vlan10 à Vlan99 sont reliées au moteur de routage interne ; un port routé relie le commutateur à RT-SIE-01">
    <rect class="s-box" x="20" y="20" width="460" height="260" rx="10"/>
    <text class="s-title" x="250" y="44" text-anchor="middle">SW-SIE-01 (commutateur de niveau 3, ip routing)</text>
    <rect class="s-accent" x="160" y="70" width="180" height="50" rx="8"/>
    <text class="s-text" x="250" y="92" text-anchor="middle">Moteur de routage</text>
    <text class="s-small" x="250" y="110" text-anchor="middle">table de routage du commutateur</text>
    <rect class="s-ok" x="28" y="170" width="84" height="44" rx="6"/>
    <text class="s-text" x="70" y="190" text-anchor="middle">Vlan10</text>
    <text class="s-small" x="70" y="206" text-anchor="middle">10.10.10.254</text>
    <rect class="s-ok" x="118" y="170" width="84" height="44" rx="6"/>
    <text class="s-text" x="160" y="190" text-anchor="middle">Vlan20</text>
    <text class="s-small" x="160" y="206" text-anchor="middle">10.10.20.254</text>
    <rect class="s-ok" x="208" y="170" width="84" height="44" rx="6"/>
    <text class="s-text" x="250" y="190" text-anchor="middle">Vlan30</text>
    <text class="s-small" x="250" y="206" text-anchor="middle">10.10.30.254</text>
    <rect class="s-ok" x="298" y="170" width="84" height="44" rx="6"/>
    <text class="s-text" x="340" y="190" text-anchor="middle">Vlan40</text>
    <text class="s-small" x="340" y="206" text-anchor="middle">10.10.40.254</text>
    <rect class="s-ok" x="388" y="170" width="84" height="44" rx="6"/>
    <text class="s-text" x="430" y="190" text-anchor="middle">Vlan99</text>
    <text class="s-small" x="430" y="206" text-anchor="middle">10.10.99.254</text>
    <path class="s-line" d="M70 170 L200 120 M160 170 L225 120 M250 170 V120 M340 170 L275 120 M430 170 L300 120"/>
    <text class="s-small" x="250" y="245" text-anchor="middle">ports d'accès et trunks vers SW-SIE-02 et SW-SIE-03 (niveau 2)</text>
    <path class="s-line-accent" d="M340 95 H560"/>
    <text class="s-small" x="420" y="86" text-anchor="middle">Gi1/0/24 (no switchport)</text>
    <text class="s-small" x="420" y="112" text-anchor="middle">10.255.0.13/30</text>
    <rect class="s-accent" x="560" y="65" width="110" height="60" rx="8"/>
    <text class="s-text" x="615" y="90" text-anchor="middle">RT-SIE-01</text>
    <text class="s-small" x="615" y="108" text-anchor="middle">G0/0 10.255.0.14</text>
    <text class="s-small" x="615" y="150" text-anchor="middle">vers l'agence</text>
    <text class="s-small" x="615" y="166" text-anchor="middle">et FW-SIE-01</text>
  </svg>
  <figcaption>Variante d'évolution : le routage entre VLAN est assuré à l'intérieur du commutateur ; le routeur, relié par un port routé, ne traite plus que le trafic qui sort du siège.</figcaption>
</figure>

<h3>Une variante d'évolution pour le siège</h3>
<p>Imaginons que Transports Durand remplace SW-SIE-01 par un commutateur de niveau 3. Dans Cisco Packet Tracer, on utilise le modèle 3650 (ports <code>GigabitEthernet1/0/1</code> à <code>1/0/24</code>) ; dans un achat réel en 2026, ce serait plutôt un Catalyst de la gamme 9300 sous IOS XE, dont les commandes sont identiques pour ce qui nous concerne. Cette variante n'est pas la topologie de référence du module : la suite du module (m08-c04, m08-c05) reste sur le routeur sur un bâton.</p>
<p>La configuration se fait en quatre temps. Les VLAN sont supposés déjà créés sur le commutateur (m07-c03).</p>
<pre><code class="lang-cisco">! 1. Activer le routage IPv4 (désactivé par défaut sur un commutateur)
SW-SIE-01(config)# ip routing
!
! 2. Une SVI par VLAN, avec l'adresse de passerelle habituelle
SW-SIE-01(config)# interface Vlan10
SW-SIE-01(config-if)# description Passerelle VLAN 10 SERVEURS
SW-SIE-01(config-if)# ip address 10.10.10.254 255.255.255.0
SW-SIE-01(config-if)# no shutdown
SW-SIE-01(config-if)# interface Vlan20
SW-SIE-01(config-if)# description Passerelle VLAN 20 UTILISATEURS
SW-SIE-01(config-if)# ip address 10.10.20.254 255.255.255.0
SW-SIE-01(config-if)# no shutdown
SW-SIE-01(config-if)# exit
! (Vlan30, Vlan40 et Vlan99 sur le même modèle)
!
! 3. Un port routé vers le routeur
SW-SIE-01(config)# interface GigabitEthernet1/0/24
SW-SIE-01(config-if)# description Lien route vers RT-SIE-01 G0/0
SW-SIE-01(config-if)# no switchport
SW-SIE-01(config-if)# ip address 10.255.0.13 255.255.255.252
SW-SIE-01(config-if)# no shutdown
SW-SIE-01(config-if)# exit
!
! 4. Tout ce qui n'est pas au siège part vers le routeur
SW-SIE-01(config)# ip route 0.0.0.0 0.0.0.0 10.255.0.14</code></pre>
<p>Côté routeur, les sous-interfaces disparaissent : G0/0 reçoit l'adresse 10.255.0.14/30, et RT-SIE-01 doit apprendre que tout le siège se trouve derrière le commutateur, avec <code>ip route 10.10.0.0 255.255.0.0 10.255.0.13</code> (m08-c02). Pour les postes, rien ne change : leur passerelle reste en .254. C'est l'avantage d'un plan d'adressage stable : on peut déplacer la passerelle d'un équipement à un autre sans toucher aux postes ni au DHCP.</p>
<ul>
  <li><strong><code>ip routing</code></strong> est la commande que l'on oublie. Sans elle, le commutateur répond aux pings sur chacune de ses SVI, mais ne fait passer aucun paquet de l'une à l'autre. La commande <code>show ip route</code> le trahit : au lieu d'une table de routage, elle n'affiche que des informations de passerelle d'hôte, du type <code>Default gateway is not set</code>.</li>
  <li><strong><code>no switchport</code></strong> transforme un port de commutateur en <strong>port routé</strong> (<em>routed port</em>) : il n'appartient plus à aucun VLAN et se comporte comme une interface de routeur, avec sa propre adresse IP. On l'emploie pour les liens point à point vers un routeur ou un autre commutateur de niveau 3.</li>
  <li><strong>Une fois <code>ip routing</code> activé</strong>, la commande <code>ip default-gateway</code> utilisée sur les commutateurs de niveau 2 (m07-c02) est ignorée : le commutateur se sert de sa table de routage, d'où la route par défaut statique de l'étape 4.</li>
</ul>
<div class="callout warn"><strong>Piège : la SVI qui reste inactive</strong><p>Une SVI n'est active (<em>up/up</em>) que si deux conditions sont réunies : le VLAN existe dans la base VLAN du commutateur, et au moins un port de ce VLAN est actif (port d'accès connecté, ou trunk qui transporte le VLAN et se trouve en état de transmission). C'est le mécanisme dit d'<em>autostate</em>. Une SVI créée pour un VLAN qui n'existe pas encore, ou dont aucun équipement n'est branché, reste <code>up/down</code> et sa route connectée n'apparaît pas. Créez le VLAN, raccordez au moins un équipement, puis vérifiez avec <code>show ip interface brief | include Vlan</code>.</p></div>
<div class="callout tip"><strong>Astuce de pro</strong><p>Dans Packet Tracer, le 3650 est livré sans bloc d'alimentation : il reste éteint tant que vous n'avez pas glissé un module d'alimentation dans son emplacement, depuis l'onglet <em>Physical</em>. Par ailleurs, sur certains commutateurs de niveau 3 plus anciens, comme le 3560, il faut choisir l'encapsulation avec <code>switchport trunk encapsulation dot1q</code> avant de pouvoir passer un port en <code>switchport mode trunk</code> ; si l'IOS refuse la commande de mode trunk, c'est la première chose à vérifier.</p></div>

<h3>Vérifier le commutateur de niveau 3</h3>
<p>Une fois le routage activé et les SVI actives, la table de routage du commutateur ressemble à celle d'un routeur (exemple représentatif) :</p>
<pre class="terminal">SW-SIE-01#show ip route
(légende des codes omise)

Gateway of last resort is 10.255.0.14 to network 0.0.0.0

S*    0.0.0.0/0 [1/0] via 10.255.0.14
      10.0.0.0/8 is variably subnetted, 12 subnets, 3 masks
C        10.10.10.0/24 is directly connected, Vlan10
L        10.10.10.254/32 is directly connected, Vlan10
C        10.10.20.0/24 is directly connected, Vlan20
L        10.10.20.254/32 is directly connected, Vlan20
C        10.10.30.0/24 is directly connected, Vlan30
L        10.10.30.254/32 is directly connected, Vlan30
C        10.10.40.0/24 is directly connected, Vlan40
L        10.10.40.254/32 is directly connected, Vlan40
C        10.10.99.0/24 is directly connected, Vlan99
L        10.10.99.254/32 is directly connected, Vlan99
C        10.255.0.12/30 is directly connected, GigabitEthernet1/0/24
L        10.255.0.13/32 is directly connected, GigabitEthernet1/0/24</pre>
<p>Les interfaces de sortie des routes connectées sont désormais des SVI (<code>Vlan10</code>, <code>Vlan20</code>) et non plus des sous-interfaces. Le reste de la lecture est identique à celle de m08-c01. Les listes de contrôle d'accès du chapitre m08-c05 s'appliqueraient alors aux SVI (<code>interface Vlan40</code>) au lieu des sous-interfaces.</p>

<h2>5. Méthode de dépannage du routage inter-VLAN</h2>
<p>Les pannes inter-VLAN se répartissent entre la couche 2 (le VLAN n'arrive pas jusqu'à la passerelle) et la couche 3 (la passerelle existe mais le routage ou la configuration des hôtes est fautif). Le tableau suivant regroupe les causes les plus fréquentes.</p>
<table>
  <thead><tr><th>Symptôme</th><th>Cause probable</th><th>Commande de vérification</th></tr></thead>
  <tbody>
    <tr><td>Aucun poste d'un VLAN ne joint sa passerelle</td><td>VLAN absent de la liste autorisée du trunk</td><td><code>show interfaces trunk</code> sur le commutateur</td></tr>
    <tr><td>Idem, trunk correct</td><td>Mauvais numéro dans <code>encapsulation dot1Q</code> (21 au lieu de 20)</td><td><code>show interfaces G0/0.20</code> ou <code>show vlans</code> sur le routeur</td></tr>
    <tr><td>Aucun VLAN ne fonctionne</td><td>Interface physique en <code>shutdown</code>, port du commutateur en mode accès au lieu de trunk</td><td><code>show ip interface brief</code>, <code>show interfaces switchport</code></td></tr>
    <tr><td>SVI en <code>up/down</code></td><td>VLAN inexistant ou sans port actif</td><td><code>show vlan brief</code>, <code>show ip interface brief</code></td></tr>
    <tr><td>Les postes joignent leur passerelle mais aucun autre VLAN</td><td><code>ip routing</code> absent sur le commutateur de niveau 3</td><td><code>show running-config | include ip routing</code>, <code>show ip route</code></td></tr>
    <tr><td>Un seul serveur injoignable depuis les autres VLAN</td><td>Passerelle absente ou erronée sur le serveur</td><td><code>ipconfig</code> ou <code>ip route</code> sur le serveur</td></tr>
    <tr><td>Les postes n'obtiennent pas d'adresse, mais une adresse fixe fonctionne</td><td>Relais DHCP absent sur la passerelle du VLAN</td><td><code>show running-config interface G0/0.20</code> (ligne <code>ip helper-address</code>)</td></tr>
  </tbody>
</table>
<div class="callout cas"><strong>Cas réel</strong><p>Une entreprise de logistique remplace son routeur sur un bâton par un commutateur de niveau 3 un vendredi soir. Le prestataire recopie les adresses des sous-interfaces sur les SVI, configure le port routé vers le routeur et vérifie que toutes les SVI sont <code>up/up</code>. Lundi matin, chaque poste joint sa passerelle, mais aucun service ne fonctionne entre les étages et la salle serveurs. Le technicien d'astreinte lance <code>show ip route</code> sur le nouveau commutateur et obtient <code>Default gateway is not set</code> au lieu d'une table de routage : la commande <code>ip routing</code> n'avait jamais été saisie. Les SVI répondaient aux pings parce que le commutateur, en tant qu'hôte, possédait bien ces adresses ; il ne routait simplement rien. Une ligne de configuration a rétabli le service. Depuis, la procédure de bascule de l'entreprise comporte un test de bout en bout entre deux VLAN, et pas seulement un ping des passerelles.</p></div>

<h2>Conclusion</h2>
<p>Deux VLAN ne communiquent qu'à travers une fonction de routage, assurée par la passerelle de chaque sous-réseau. Le routeur sur un bâton, retenu au siège de Transports Durand, place ces passerelles sur des sous-interfaces de RT-SIE-01, chacune associée à un VLAN par <code>encapsulation dot1Q</code>, au bout d'un unique trunk ; il est économique mais fait passer deux fois le trafic inter-VLAN sur le même lien. Le commutateur de niveau 3 route entre ses SVI à la vitesse de commutation, à condition de ne pas oublier <code>ip routing</code>, et se relie au routeur par un port routé. Dans les deux cas, la méthode de diagnostic remonte les couches : le VLAN arrive-t-il jusqu'à la passerelle, la passerelle est-elle active, le routage est-il activé, les hôtes ont-ils la bonne passerelle ? Le chapitre suivant (m08-c04) automatise le routage entre le siège et l'agence avec OSPF.</p>
`,
  resume: [
    "Deux VLAN sont deux domaines de diffusion et deux sous-réseaux : ils ne communiquent qu'à travers une fonction de routage.",
    "Trois méthodes : une interface physique par VLAN (historique), routeur sur un bâton (un trunk et des sous-interfaces), commutateur de niveau 3 (SVI).",
    "Routeur sur un bâton : interface physique sans adresse mais activée, une sous-interface par VLAN avec encapsulation dot1Q <vlan> saisie avant ip address.",
    "Le port du commutateur relié au routeur est un trunk statique (switchport mode trunk) qui doit autoriser tous les VLAN routés.",
    "Le trafic inter-VLAN traverse deux fois le trunk et passe par le processeur du routeur : méthode adaptée aux PME et aux agences.",
    "Commutateur de niveau 3 : ip routing, une SVI par VLAN (interface Vlan10), un port routé (no switchport) vers le routeur et une route par défaut.",
    "Une SVI n'est active que si le VLAN existe et compte au moins un port actif (autostate).",
    "Sans ip routing, un commutateur répond sur ses SVI mais ne route pas : show ip route affiche « Default gateway is not set ».",
    "Le relais DHCP (ip helper-address) est nécessaire sur chaque passerelle de VLAN client lorsque le serveur DHCP est dans un autre VLAN.",
    "Diagnostic : liste des VLAN du trunk, numéro dans encapsulation dot1Q, état des interfaces, ip routing, passerelle des hôtes."
  ],
  glossaire: [
    { terme: "Routage inter-VLAN", definition: "Acheminement des paquets entre les sous-réseaux de VLAN différents par un routeur ou un commutateur de niveau 3." },
    { terme: "Routeur sur un bâton", definition: "Router-on-a-stick : routage inter-VLAN par un routeur relié au commutateur par un seul trunk découpé en sous-interfaces." },
    { terme: "Sous-interface", definition: "Interface logique créée sur une interface physique (G0/0.20), associée à un VLAN et dotée de sa propre adresse IP." },
    { terme: "encapsulation dot1Q", definition: "Commande qui associe une sous-interface de routeur Cisco à un numéro de VLAN 802.1Q." },
    { terme: "Commutateur de niveau 3", definition: "Commutateur capable de router entre ses VLAN par des circuits spécialisés, en plus de la commutation de niveau 2." },
    { terme: "SVI", definition: "Switch Virtual Interface : interface virtuelle d'un commutateur associée à un VLAN (interface Vlan20), qui peut servir de passerelle." },
    { terme: "ip routing", definition: "Commande qui active le routage IPv4 sur un commutateur de niveau 3 ; elle est désactivée par défaut." },
    { terme: "Port routé", definition: "Port de commutateur de niveau 3 sorti de la commutation par no switchport, qui se comporte comme une interface de routeur." },
    { terme: "Autostate", definition: "Mécanisme qui maintient une SVI inactive tant qu'aucun port actif n'appartient à son VLAN." },
    { terme: "Relais DHCP", definition: "Fonction d'une passerelle (ip helper-address) qui transmet en unicast les requêtes DHCP diffusées vers un serveur situé dans un autre réseau." },
    { terme: "VLAN natif", definition: "VLAN dont les trames circulent sans étiquette sur un trunk 802.1Q ; il doit être identique aux deux extrémités." }
  ],
  videos: [
    { type: "chaine", titre: "Formip", detail: "Cours réseau en français orientés certification Cisco : rechercher ses vidéos sur le routage inter-VLAN et les sous-interfaces." },
    { type: "chaine", titre: "IT-Connect", detail: "Site et chaîne francophones d'administration systèmes et réseaux, avec des tutoriels sur les VLAN et le routage." },
    { type: "recherche", titre: "routage inter vlan router on a stick packet tracer", detail: "Configuration pas à pas des sous-interfaces dot1Q et du trunk côté commutateur." },
    { type: "recherche", titre: "routage inter vlan switch niveau 3 SVI ip routing", detail: "Mise en place des SVI sur un commutateur de niveau 3 et rôle de la commande ip routing." },
    { type: "recherche", titre: "dépannage routage inter vlan cisco", detail: "Méthodes de diagnostic : trunk, VLAN autorisés, encapsulation et passerelles." }
  ]
});

COURSE.registerChapter({
  id: "m09-c04",
  objectifs: [
    "Expliquer le rôle de DHCP et les ports qu'il utilise (UDP 67 et 68)",
    "Décrire les quatre messages de l'échange DORA, leurs adresses source et destination et leur contenu essentiel",
    "Expliquer le cycle de vie d'un bail : obtention, renouvellement à T1, réattribution à T2, expiration et libération",
    "Identifier les options DHCP courantes (masque, passerelle, DNS, suffixe, NTP, démarrage réseau) par leur numéro",
    "Observer et piloter le client DHCP sous Windows et sous Linux, et reconnaître une adresse APIPA",
    "Analyser un échange DHCP dans une capture Wireshark et en déduire la cause d'un échec"
  ],
  prerequis: [
    "Chapitre m05-c04 : Ethernet, adresses MAC, diffusion et ARP",
    "Chapitre m05-c05 : UDP et notion de port",
    "Chapitre m06-c02 : masques et notation CIDR",
    "Chapitre m09-c01 : rôle des serveurs DNS et des suffixes DNS"
  ],
  cours: `
<h2>Introduction : cinquante postes, zéro saisie</h2>
<p>Un poste ne peut communiquer en IP qu'avec quatre informations au minimum : une adresse, un masque, une passerelle et des serveurs DNS. Au siège de Transports Durand, le VLAN UTILISATEURS compte une quarantaine de postes, auxquels s'ajoutent les portables qui passent de Lyon à Grenoble, les téléphones IP du VLAN VOIP et les smartphones des visiteurs sur le Wi-Fi invités. Configurer tout cela à la main serait long, et surtout source d'erreurs : doublons d'adresses, passerelle mal saisie, serveur DNS obsolète resté sur un poste pendant des années.</p>
<p>Le protocole <strong>DHCP</strong> (<em>Dynamic Host Configuration Protocol</em>, protocole de configuration dynamique des hôtes) règle ce problème : un serveur central <strong>prête</strong> une adresse et une configuration à chaque machine qui en fait la demande, pour une durée limitée. La configuration manuelle (statique) reste réservée aux serveurs, aux équipements réseau et aux imprimantes, comme le prévoit le plan d'adressage (m06-c04). Ce chapitre explique le protocole, vu du réseau et du poste client ; la mise en œuvre d'un serveur, les réservations et le relais entre VLAN font l'objet de m09-c05.</p>

<h2>1. Le protocole en bref</h2>
<h3>Héritier de BOOTP</h3>
<p>DHCP, normalisé en 1997 par la RFC 2131 (et la RFC 2132 pour ses options), est l'extension d'un protocole plus ancien, BOOTP, conçu pour démarrer des stations sans disque. Il en a gardé le format de message et les ports, ce qui explique que Wireshark parle encore parfois de « Bootstrap Protocol » et que les ports portent les noms <code>bootps</code> et <code>bootpc</code> (m05-c05) :</p>
<ul>
  <li>le <strong>serveur</strong> écoute sur le port <strong>UDP 67</strong> ;</li>
  <li>le <strong>client</strong> écoute sur le port <strong>UDP 68</strong>.</li>
</ul>
<p>DHCP fonctionne sur UDP, sans connexion, et pour cause : au moment où il commence, le client n'a pas d'adresse IP. Il doit donc parler en <strong>diffusion</strong> (<em>broadcast</em>), avec l'adresse source <code>0.0.0.0</code> et l'adresse de destination <code>255.255.255.255</code>. Conséquence capitale, déjà rencontrée en m08-c03 : une diffusion ne franchit pas un routeur. Sans dispositif particulier, le serveur DHCP doit se trouver dans le même réseau que ses clients. Ce dispositif, le relais DHCP, est étudié en m09-c05.</p>
<h3>Ce que le serveur gère</h3>
<ul>
  <li>Une <strong>étendue</strong> (<em>scope</em>) par réseau : la plage d'adresses distribuables. Pour le VLAN UTILISATEURS du siège, de 10.10.20.100 à 10.10.20.200.</li>
  <li>Des <strong>options</strong> : les paramètres transmis avec l'adresse (masque, passerelle, DNS, suffixe).</li>
  <li>Une <strong>durée de bail</strong> : ici 8 jours, la valeur par défaut du serveur DHCP de Windows Server.</li>
  <li>Une <strong>base des baux</strong> : la liste des adresses attribuées, à quelle adresse MAC et jusqu'à quand.</li>
</ul>

<h2>2. L'échange DORA</h2>
<p>L'obtention d'une adresse se fait en quatre messages, dont les initiales forment l'acronyme <strong>DORA</strong> : <em>Discover</em>, <em>Offer</em>, <em>Request</em>, <em>Acknowledge</em>. Suivons le portable PC-SIE-012, dont l'adresse MAC se termine par <code>4f:a2:c1</code>, branché dans le VLAN UTILISATEURS.</p>
<figure class="schema">
  <svg viewBox="0 0 680 380" role="img" aria-label="Diagramme de séquence DORA entre le poste client et le serveur DHCP : Discover et Request en diffusion, Offer et Ack depuis le serveur">
    <rect class="s-box" x="40" y="15" width="170" height="44" rx="8"/>
    <text class="s-text" x="125" y="42" text-anchor="middle">PC-SIE-012 (client)</text>
    <rect class="s-accent" x="470" y="15" width="170" height="44" rx="8"/>
    <text class="s-text" x="555" y="42" text-anchor="middle">Serveur DHCP</text>
    <path class="s-line" d="M125 59 V360 M555 59 V360"/>
    <path class="s-line-accent" d="M125 100 H555"/>
    <text class="s-text" x="340" y="92" text-anchor="middle">1. DHCPDISCOVER (diffusion)</text>
    <text class="s-small" x="340" y="116" text-anchor="middle">0.0.0.0:68 vers 255.255.255.255:67 : « un serveur DHCP ? »</text>
    <path class="s-line" d="M555 160 H125"/>
    <text class="s-text" x="340" y="152" text-anchor="middle">2. DHCPOFFER</text>
    <text class="s-small" x="340" y="176" text-anchor="middle">« je vous propose 10.10.20.117, masque, passerelle, DNS, bail 8 j »</text>
    <path class="s-line-accent" d="M125 225 H555"/>
    <text class="s-text" x="340" y="217" text-anchor="middle">3. DHCPREQUEST (diffusion)</text>
    <text class="s-small" x="340" y="241" text-anchor="middle">« j'accepte l'offre du serveur 10.10.10.10 pour 10.10.20.117 »</text>
    <path class="s-line" d="M555 290 H125"/>
    <text class="s-text" x="340" y="282" text-anchor="middle">4. DHCPACK</text>
    <text class="s-small" x="340" y="306" text-anchor="middle">« confirmé : le bail court à partir de maintenant »</text>
    <rect class="s-ok" x="40" y="325" width="170" height="34" rx="6"/>
    <text class="s-small" x="125" y="346" text-anchor="middle">vérification ARP, puis 10.10.20.117</text>
  </svg>
  <figcaption>Les quatre messages DORA. Le client parle en diffusion tant qu'il n'a pas d'adresse ; la demande (Request) est elle aussi diffusée pour que tous les serveurs sachent quelle offre a été retenue.</figcaption>
</figure>
<h3>1. DHCPDISCOVER : « Y a-t-il un serveur DHCP ? »</h3>
<p>Le client diffuse un message de découverte, de <code>0.0.0.0</code> port 68 vers <code>255.255.255.255</code> port 67. La trame Ethernet est elle-même diffusée (adresse MAC de destination <code>ff:ff:ff:ff:ff:ff</code>, m05-c04). Le message contient l'adresse MAC du client (champ <code>chaddr</code>), un identifiant de transaction aléatoire (<code>xid</code>) qui permettra d'associer les réponses à la demande, et souvent l'adresse que le client avait auparavant, qu'il aimerait retrouver.</p>
<h3>2. DHCPOFFER : « Je vous propose cette adresse »</h3>
<p>Chaque serveur DHCP qui reçoit la découverte et dispose d'une adresse libre dans l'étendue correspondante répond par une offre : l'adresse proposée (champ <code>yiaddr</code>, <em>your IP address</em>), le masque, les options et la durée du bail. Le serveur réserve provisoirement l'adresse. Selon un indicateur positionné par le client dans sa découverte (<em>broadcast flag</em>), l'offre est envoyée en diffusion ou directement à l'adresse MAC du client.</p>
<h3>3. DHCPREQUEST : « J'accepte l'offre de tel serveur »</h3>
<p>Le client retient une offre (en pratique la première reçue) et répond par une demande, <strong>toujours en diffusion</strong> à ce stade. Elle contient l'adresse demandée (option 50) et l'identifiant du serveur choisi (option 54). La diffusion n'est pas une maladresse : elle informe <strong>tous</strong> les serveurs qui ont fait une offre. Ceux qui n'ont pas été retenus libèrent l'adresse qu'ils avaient réservée.</p>
<h3>4. DHCPACK : « Confirmé »</h3>
<p>Le serveur choisi enregistre le bail dans sa base et envoie un acquittement qui reprend l'adresse, les options et la durée du bail. Avant d'utiliser l'adresse, le client vérifie qu'aucune autre machine ne l'occupe déjà, par une requête ARP sur sa future adresse (m05-c04). Si quelqu'un répond, le client refuse l'adresse par un message <strong>DHCPDECLINE</strong> et recommence ; le serveur marque l'adresse comme indisponible. Si le serveur ne peut finalement pas honorer la demande (adresse attribuée entre-temps, client qui demande une adresse d'un autre réseau), il répond <strong>DHCPNAK</strong> et le client reprend au Discover.</p>
<h3>Les huit types de messages</h3>
<table>
  <thead><tr><th>Message</th><th>Émetteur</th><th>Rôle</th></tr></thead>
  <tbody>
    <tr><td>DHCPDISCOVER</td><td>Client</td><td>Recherche d'un serveur</td></tr>
    <tr><td>DHCPOFFER</td><td>Serveur</td><td>Proposition d'adresse et d'options</td></tr>
    <tr><td>DHCPREQUEST</td><td>Client</td><td>Acceptation d'une offre, renouvellement ou confirmation d'un bail existant</td></tr>
    <tr><td>DHCPACK</td><td>Serveur</td><td>Confirmation du bail</td></tr>
    <tr><td>DHCPNAK</td><td>Serveur</td><td>Refus : le client doit recommencer</td></tr>
    <tr><td>DHCPDECLINE</td><td>Client</td><td>Refus d'une adresse déjà utilisée sur le réseau</td></tr>
    <tr><td>DHCPRELEASE</td><td>Client</td><td>Restitution anticipée de l'adresse</td></tr>
    <tr><td>DHCPINFORM</td><td>Client</td><td>Demande d'options seules, pour une machine qui a déjà une adresse fixe</td></tr>
  </tbody>
</table>

<h2>3. Le cycle de vie d'un bail</h2>
<h3>Renouvellement et réattribution</h3>
<p>L'adresse est prêtée, pas donnée. Le client doit prolonger son bail avant son expiration, selon deux échéances calculées à partir de sa durée :</p>
<pre class="schema">
  Bail de 8 jours obtenu le lundi à 8 h (DHCPACK)

  0 j                      4 j (T1 = 50 %)              7 j (T2 = 87,5 %)       8 j
  |------------------------|----------------------------|-----------------------|
  |   bail valide          | RENOUVELLEMENT             | RÉATTRIBUTION         | expiration :
  |   aucun échange        | DHCPREQUEST en unicast     | DHCPREQUEST en        | le client abandonne
  |                        | au serveur qui a accordé   | diffusion, à n'importe| l'adresse et reprend
  |                        | le bail ; répété jusqu'à   | quel serveur          | au DHCPDISCOVER
  |                        | réponse                    |                       |
</pre>
<ul>
  <li>À <strong>T1</strong> (50 % du bail, soit 4 jours ici), le client demande directement au serveur qui lui a accordé le bail de le prolonger, en unicast puisqu'il a désormais une adresse. Un DHCPACK remet le compteur à zéro. C'est le cas normal : un poste allumé tous les jours renouvelle son bail sans que personne ne s'en aperçoive.</li>
  <li>Si ce serveur reste muet jusqu'à <strong>T2</strong> (87,5 %, soit 7 jours), le client diffuse sa demande à destination de n'importe quel serveur DHCP capable de prolonger le bail, par exemple le serveur partenaire d'une configuration de basculement (m09-c05).</li>
  <li>À l'<strong>expiration</strong>, sans réponse, le client cesse d'utiliser l'adresse et repart de zéro.</li>
</ul>
<h3>Au démarrage du poste</h3>
<p>Un poste qui redémarre avec un bail encore valide ne refait pas un DORA complet : il diffuse directement un DHCPREQUEST pour confirmer son adresse précédente. Si le portable a changé de réseau, par exemple s'il a été emporté à l'agence de Grenoble, le serveur répond DHCPNAK puisque l'adresse 10.10.20.117 n'appartient pas au réseau 10.20.20.0/24, et le client repart au Discover. C'est pour cette raison qu'un portable retrouve en quelques secondes une adresse correcte en changeant de site.</p>
<h3>La libération</h3>
<p>Un client peut rendre son adresse avant l'échéance par un DHCPRELEASE : c'est ce que fait <code>ipconfig /release</code>. En revanche, un poste Windows qui s'arrête normalement ne libère pas son bail : l'adresse lui reste réservée jusqu'à l'expiration, ce qui lui permet de la retrouver le lendemain.</p>
<h3>Choisir la durée du bail</h3>
<p>La durée du bail est un compromis. Longue, elle limite les échanges et permet à un poste de garder son adresse pendant des congés ; courte, elle recycle vite les adresses des appareils de passage. Les valeurs usuelles :</p>
<table>
  <thead><tr><th>Réseau</th><th>Durée typique</th><th>Justification</th></tr></thead>
  <tbody>
    <tr><td>Postes fixes (VLAN UTILISATEURS)</td><td>8 jours</td><td>Population stable, adresses en nombre suffisant</td></tr>
    <tr><td>Téléphones IP (VLAN VOIP)</td><td>1 à 8 jours</td><td>Population stable</td></tr>
    <tr><td>Wi-Fi invités</td><td>1 à 4 heures</td><td>Rotation forte d'appareils qui ne reviennent pas</td></tr>
    <tr><td>Salle de formation, accueil d'événements</td><td>quelques heures</td><td>Population renouvelée chaque jour</td></tr>
  </tbody>
</table>
<div class="callout cas"><strong>Cas réel</strong><p>Une concession automobile ouvre un Wi-Fi pour ses clients, avec une étendue de 200 adresses et le bail par défaut de 8 jours. Un samedi de journées portes ouvertes, plus de 300 visiteurs passent dans le hall ; chaque smartphone qui capte le réseau obtient un bail et le conserve pour une semaine, même après le départ de son propriétaire. En début d'après-midi, l'étendue est épuisée : les nouveaux visiteurs restent connectés au Wi-Fi mais sans adresse, et la tablette du vendeur, rattachée par erreur au même réseau, ne peut plus éditer les bons de commande. Le technicien réduit le bail à deux heures et sépare la tablette dans le réseau du personnel. L'étendue n'a jamais été saturée depuis. Le dimensionnement d'une étendue se raisonne toujours avec la durée du bail.</p></div>

<h2>4. Les options DHCP</h2>
<p>Au-delà de l'adresse, DHCP transporte des <strong>options</strong>, identifiées par un numéro normalisé (RFC 2132 et suivantes). Le client indique dans sa demande la liste des options qui l'intéressent (option 55), le serveur fournit celles qu'il a configurées.</p>
<table>
  <thead><tr><th>N°</th><th>Option</th><th>Valeur au siège de Transports Durand (VLAN 20)</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>Masque de sous-réseau</td><td>255.255.255.0</td></tr>
    <tr><td>3</td><td>Routeur (passerelle par défaut)</td><td>10.10.20.254</td></tr>
    <tr><td>6</td><td>Serveurs DNS</td><td>10.10.10.10, 10.10.10.11</td></tr>
    <tr><td>15</td><td>Nom de domaine DNS (suffixe)</td><td><code>ad.durand-transports.example</code></td></tr>
    <tr><td>42</td><td>Serveurs NTP</td><td>10.10.10.10 (rarement utile pour des postes du domaine, voir m09-c06)</td></tr>
    <tr><td>51</td><td>Durée du bail</td><td>691 200 secondes (8 jours)</td></tr>
    <tr><td>53</td><td>Type de message DHCP</td><td>DISCOVER, OFFER (rempli automatiquement)</td></tr>
    <tr><td>54</td><td>Identifiant du serveur</td><td>10.10.10.10 (rempli automatiquement)</td></tr>
    <tr><td>60 / 43</td><td>Classe du fournisseur / informations propres au fournisseur</td><td>Utilisées par les bornes Wi-Fi et certains téléphones</td></tr>
    <tr><td>66 / 67</td><td>Serveur TFTP / fichier de démarrage</td><td>Démarrage réseau (PXE) et approvisionnement des téléphones IP</td></tr>
    <tr><td>82</td><td>Informations de l'agent relais</td><td>Ajoutée par le relais (m09-c05)</td></tr>
  </tbody>
</table>
<p>Quatre de ces options suffisent à un poste : 1, 3, 6 et 15. L'option 15 répond à la promesse de m09-c01 : elle fournit le <strong>suffixe DNS propre à la connexion</strong>, celui que le poste ajoute aux noms courts. Sur un poste joint au domaine, le suffixe principal vient déjà du domaine ; l'option 15 reste indispensable pour les appareils non joints (imprimantes, téléphones, postes Linux) et doit être cohérente avec lui.</p>
<p>Le serveur DHCP Windows permet de définir des options à trois niveaux : <strong>serveur</strong> (valables pour toutes les étendues, par exemple les serveurs DNS), <strong>étendue</strong> (par exemple la passerelle, propre à chaque réseau) et <strong>réservation</strong> (pour une seule machine). Le niveau le plus précis l'emporte. La configuration est détaillée en m09-c05.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Les téléphones IP et les postes qui démarrent par le réseau dépendent d'options particulières : 66 et 67 pour PXE, 150 chez Cisco pour l'adresse du serveur TFTP qui fournit leur configuration aux téléphones. Quand des téléphones obtiennent une adresse mais restent bloqués sur « Configuration en cours », vérifiez ces options dans l'étendue du VLAN VOIP avant de mettre en cause le serveur de téléphonie.</p></div>

<h2>5. Le client DHCP sous Windows et Linux</h2>
<h3>Windows</h3>
<p>Le client DHCP de Windows est un service (<code>Dhcp</code>, « Client DHCP »). Les commandes à connaître :</p>
<pre><code class="lang-cmd">REM Configuration complète : serveur DHCP, bail obtenu et expirant
ipconfig /all
REM DHCPRELEASE : rend l'adresse
ipconfig /release
REM DHCPREQUEST, ou DORA complet si le poste n'a plus de bail
ipconfig /renew</code></pre>
<p>Exemple représentatif d'extrait de <code>ipconfig /all</code> sur PC-SIE-012, avec les libellés relevés sur un Windows 11 en français :</p>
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
<p>Cette sortie se lit comme le résultat du DORA : l'adresse (champ yiaddr), le masque (option 1), la passerelle (option 3), les DNS (option 6), le suffixe (option 15), le serveur qui a accordé le bail (option 54) et les deux dates du bail (option 51). La ligne « Serveur DHCP » est précieuse en dépannage : elle révèle immédiatement un faux serveur DHCP.</p>
<p>En PowerShell, le module <code>NetTCPIP</code> donne les mêmes informations sous forme d'objets :</p>
<pre><code class="lang-powershell">Get-NetIPConfiguration -InterfaceAlias "Ethernet" -Detailed
Get-NetIPInterface -AddressFamily IPv4 | Select-Object InterfaceAlias, Dhcp
Get-NetIPAddress -AddressFamily IPv4 | Select-Object InterfaceAlias, IPAddress, PrefixOrigin, ValidLifetime</code></pre>
<p>La propriété <code>PrefixOrigin</code> vaut <code>Dhcp</code> pour une adresse obtenue par DHCP, <code>Manual</code> pour une adresse fixe et <code>WellKnown</code> pour une adresse APIPA ; <code>ValidLifetime</code> indique le temps restant avant l'expiration du bail.</p>
<h3>Linux</h3>
<p>Sous Linux, le client DHCP dépend du gestionnaire de réseau. Sur Ubuntu Server 24.04, netplan confie l'interface à <code>systemd-networkd</code>, qui intègre son propre client DHCP. Sur Debian 13 configurée avec <code>ifupdown</code> (fichier <code>/etc/network/interfaces</code>, ligne <code>iface ens18 inet dhcp</code>), le client est <code>dhclient</code> (paquet <code>isc-dhcp-client</code>, toujours fourni mais déclaré obsolète) ou <code>dhcpcd</code>, selon les paquets installés. Les commandes d'observation, elles, sont communes :</p>
<pre><code class="lang-bash">ip -4 addr show ens18                  # adresse obtenue, mention « dynamic » et durée de validité restante
ip route show default                  # passerelle reçue (option 3)
journalctl -b | grep -i dhcp           # messages du client DHCP depuis le démarrage
networkctl status ens18                # (systemd-networkd, Ubuntu) adresse, passerelle, DNS, serveur DHCP
sudo ifdown ens18; sudo ifup ens18     # (ifupdown, Debian) libère puis redemande une adresse</code></pre>
<p>Sur une adresse obtenue par DHCP, <code>ip addr</code> affiche le mot-clé <code>dynamic</code> et un compteur <code>valid_lft</code> qui décroît jusqu'au renouvellement : c'est la durée de bail restante, en secondes.</p>

<h2>6. Quand rien ne répond : APIPA</h2>
<p>Si aucun serveur ne répond au Discover, après plusieurs tentatives, un poste Windows (comme la plupart des systèmes) s'attribue une <strong>adresse APIPA</strong> (<em>Automatic Private IP Addressing</em>) dans le réseau <code>169.254.0.0/16</code>, sans passerelle. Elle permet de dialoguer avec les machines du même segment qui sont dans le même cas, et rien d'autre. Le client continue d'essayer en arrière-plan (environ toutes les cinq minutes sous Windows) et remplace l'adresse APIPA dès qu'un serveur répond.</p>
<div class="callout warn"><strong>Piège fréquent</strong><p>Une adresse en <code>169.254.x.x</code> n'est <strong>jamais</strong> une adresse « mal configurée » à corriger sur le poste : c'est le symptôme d'un DHCP qui n'a pas répondu. Le poste fait son travail ; la panne est entre lui et le serveur. Remplacer l'adresse par une adresse fixe « pour dépanner » masque le problème et crée un futur conflit d'adresse.</p></div>
<h3>Méthode de diagnostic</h3>
<ol>
  <li><strong>Constater</strong> : <code>ipconfig /all</code>. Adresse APIPA, ou adresse d'un réseau inattendu (faux serveur DHCP, voir section 8) ?</li>
  <li><strong>Couche physique et liaison</strong> : câble, port du commutateur actif et dans le <strong>bon VLAN</strong>. Un port d'accès placé par erreur dans un VLAN sans DHCP produit exactement ce symptôme (m07-c03).</li>
  <li><strong>Provoquer un nouvel essai</strong> : <code>ipconfig /renew</code>. L'erreur « Une erreur s'est produite lors du renouvellement de l'interface » suivie d'un délai d'attente confirme l'absence de réponse.</li>
  <li><strong>Élargir</strong> : les autres postes du même VLAN obtiennent-ils une adresse ? Si aucun n'y parvient, le problème est commun : relais absent ou erroné sur la passerelle du VLAN (m08-c03, m09-c05), service DHCP arrêté, étendue épuisée ou désactivée.</li>
  <li><strong>Côté serveur</strong> : état du service, statistiques de l'étendue (adresses libres), journal des baux (m09-c05).</li>
  <li><strong>Capturer</strong> si le doute persiste (section 7) : le Discover part-il ? Une offre revient-elle ?</li>
</ol>

<h2>7. Observer DHCP avec Wireshark</h2>
<p>DHCP se prête parfaitement à la capture : les messages sont peu nombreux et lisibles. Dans Wireshark, le filtre d'affichage s'écrit <code>dhcp</code> (les versions antérieures à la 3.0 utilisaient <code>bootp</code>). Pour capturer le DORA, on lance la capture sur le poste, puis on exécute <code>ipconfig /release</code> et <code>ipconfig /renew</code>. Exemple représentatif de la liste des paquets obtenue :</p>
<pre class="terminal">No.  Source        Destination       Protocol  Info
 1   10.10.20.117  10.10.10.10       DHCP      DHCP Release  - Transaction ID 0x5e2c91a7
 2   0.0.0.0       255.255.255.255   DHCP      DHCP Discover - Transaction ID 0x9b03d4e2
 3   10.10.20.254  10.10.20.117      DHCP      DHCP Offer    - Transaction ID 0x9b03d4e2
 4   0.0.0.0       255.255.255.255   DHCP      DHCP Request  - Transaction ID 0x9b03d4e2
 5   10.10.20.254  10.10.20.117      DHCP      DHCP ACK      - Transaction ID 0x9b03d4e2</pre>
<p>Plusieurs détails méritent l'attention. Le même identifiant de transaction relie les quatre messages DORA. Le Release, lui, part en unicast directement vers le serveur, puisque le poste a encore une adresse. Enfin, l'offre et l'acquittement semblent venir de <code>10.10.20.254</code>, la passerelle, et non de SRV-DC01 : c'est la signature du <strong>relais DHCP</strong> configuré sur RT-SIE-01, qui réémet les réponses du serveur dans le VLAN du client (m09-c05). Dans le détail d'un paquet, le champ « Option: (53) DHCP Message Type » donne le type, et les options 1, 3, 6, 15, 51 et 54 se lisent une à une.</p>
<div class="callout info"><strong>À savoir</strong><p>Une capture faite sur le poste ne montre que ce qui arrive jusqu'à lui. Si elle contient des Discover répétés sans aucune offre, la question devient : le Discover arrive-t-il au relais ? Le relais transmet-il au serveur ? Le serveur répond-il ? On remonte alors la chaîne, en capturant sur le serveur ou avec les commandes de diagnostic du routeur.</p></div>

<h2>8. Sécurité : un protocole qui fait confiance</h2>
<p>DHCP ne prévoit <strong>aucune authentification</strong> : le client accepte la première offre reçue, quel que soit son émetteur. Deux menaces en découlent :</p>
<ul>
  <li><strong>Le faux serveur DHCP</strong> (<em>rogue DHCP</em>) : une box, un routeur Wi-Fi personnel ou une machine malveillante branchée sur le réseau répond plus vite que le serveur légitime. Les postes reçoivent une mauvaise passerelle ou de mauvais serveurs DNS. Par erreur, c'est une panne ; par malveillance, c'est une attaque de l'homme du milieu, puisque tout le trafic passe par la machine de l'attaquant.</li>
  <li><strong>L'épuisement de l'étendue</strong> (<em>DHCP starvation</em>) : un outil envoie des milliers de Discover avec des adresses MAC inventées et consomme toutes les adresses. Les vrais postes n'obtiennent plus rien, ce qui prépare souvent l'arrivée d'un faux serveur.</li>
</ul>
<p>La parade se trouve dans les commutateurs : <strong>DHCP snooping</strong> n'accepte les réponses de serveur que sur les ports de confiance, et la sécurité des ports limite le nombre d'adresses MAC par prise. Ces deux fonctions sont configurées en m07-c05. Côté serveur, Windows Server ajoute l'<strong>autorisation dans Active Directory</strong> : un serveur DHCP Windows membre du domaine et non autorisé refuse de distribuer des adresses (m09-c05). Cette protection ne vaut que pour les serveurs Windows du domaine, pas pour une box ou un routeur Wi-Fi.</p>
<div class="callout cas"><strong>Cas réel</strong><p>À l'agence de Grenoble de Transports Durand, plusieurs postes perdent l'accès aux partages et à l'application de suivi des tournées un mardi matin, tandis qu'Internet fonctionne. <code>ipconfig /all</code> montre une adresse en <code>192.168.0.23</code>, une passerelle en <code>192.168.0.1</code> et un « Serveur DHCP » en <code>192.168.0.1</code> : rien à voir avec le plan d'adressage. Un commercial a branché la veille, dans la salle de réunion, un routeur Wi-Fi personnel pour améliorer la couverture, en reliant son port LAN au réseau. Ce routeur distribue ses propres adresses et répond plus vite que le serveur du siège, situé derrière la liaison inter-sites. Le technicien débranche l'appareil, fait renouveler les baux, puis active DHCP snooping sur le commutateur de l'agence. La ligne « Serveur DHCP » d'<code>ipconfig /all</code> a donné le diagnostic en une minute.</p></div>

<h2>9. Et en IPv6 ?</h2>
<p>En IPv6, un poste peut construire seul son adresse grâce aux annonces des routeurs (SLAAC), ou l'obtenir d'un serveur DHCPv6, qui utilise d'autres messages (<em>Solicit, Advertise, Request, Reply</em>) et les ports UDP 546 et 547. Ces mécanismes ont été présentés en m06-c06 ; leur mise en œuvre côté serveur dépasse le cadre de ce parcours. Retenez seulement qu'un poste Windows sollicite DHCPv6 selon les indicateurs des annonces de routeur, et qu'un faux routeur IPv6 sur le réseau pose le même type de problème qu'un faux serveur DHCP.</p>

<h2>Conclusion</h2>
<p>DHCP prête une adresse et une configuration complète au terme d'un échange en quatre messages, Discover, Offer, Request et Acknowledge, dont les deux messages du client sont diffusés. Le bail se renouvelle à 50 % puis à 87,5 % de sa durée, et sa durée se choisit selon la population du réseau. Les options transmettent masque, passerelle, serveurs DNS, suffixe et paramètres spécialisés. Côté poste, <code>ipconfig /all</code> et <code>ip addr</code> suffisent presque toujours à lire le résultat ; une adresse APIPA signale l'absence de réponse et une adresse inattendue un faux serveur. Le chapitre suivant (m09-c05) installe le serveur : étendues, exclusions, réservations, basculement et relais entre VLAN.</p>
`,
  resume: [
    "DHCP prête pour une durée limitée une adresse IP et des options ; le serveur écoute sur UDP 67, le client sur UDP 68.",
    "Le client sans adresse parle en diffusion (0.0.0.0 vers 255.255.255.255) : sans relais, le serveur doit être dans le même réseau.",
    "DORA : Discover (diffusion), Offer, Request (diffusion, pour informer tous les serveurs), Acknowledge.",
    "Le client vérifie par ARP que l'adresse est libre ; si elle est occupée, il envoie DHCPDECLINE. Un DHCPNAK l'oblige à recommencer.",
    "Le bail se renouvelle à T1 (50 %) en unicast auprès du serveur d'origine, puis à T2 (87,5 %) en diffusion vers tout serveur ; à l'expiration, le client repart de zéro.",
    "La durée du bail se choisit selon la population : 8 jours pour des postes fixes, quelques heures pour un Wi-Fi invités.",
    "Options essentielles : 1 masque, 3 passerelle, 6 serveurs DNS, 15 suffixe DNS, 51 durée du bail, 54 identifiant du serveur ; 66, 67 et 150 servent au démarrage réseau et aux téléphones.",
    "ipconfig /all affiche le serveur DHCP et les dates du bail ; ipconfig /release et /renew rendent et redemandent l'adresse ; ip addr montre dynamic et valid_lft sous Linux.",
    "Une adresse 169.254.x.x (APIPA) signale qu'aucun serveur DHCP n'a répondu : la panne est entre le poste et le serveur.",
    "DHCP n'a aucune authentification : faux serveurs et épuisement d'étendue se combattent par DHCP snooping et la sécurité des ports (m07-c05)."
  ],
  glossaire: [
    { terme: "DHCP", definition: "Dynamic Host Configuration Protocol : protocole qui attribue dynamiquement une adresse IP et des paramètres réseau à un client pour une durée limitée." },
    { terme: "DORA", definition: "Séquence Discover, Offer, Request, Acknowledge par laquelle un client obtient un bail DHCP." },
    { terme: "Bail", definition: "Attribution temporaire d'une adresse IP à un client, pour une durée fixée par le serveur (lease)." },
    { terme: "Étendue", definition: "Plage d'adresses qu'un serveur DHCP peut distribuer dans un réseau, avec ses options (scope)." },
    { terme: "T1 et T2", definition: "Échéances de renouvellement du bail : à 50 % de sa durée auprès du serveur d'origine, à 87,5 % auprès de tout serveur." },
    { terme: "Option DHCP", definition: "Paramètre numéroté transmis avec l'adresse : masque (1), passerelle (3), DNS (6), suffixe (15), durée du bail (51)." },
    { terme: "DHCPNAK", definition: "Refus du serveur qui oblige le client à recommencer l'échange, par exemple quand il demande une adresse d'un autre réseau." },
    { terme: "DHCPDECLINE", definition: "Message par lequel le client refuse une adresse qu'il a détectée comme déjà utilisée sur le réseau." },
    { terme: "DHCPRELEASE", definition: "Message par lequel le client restitue son adresse avant la fin du bail." },
    { terme: "APIPA", definition: "Automatic Private IP Addressing : adresse 169.254.0.0/16 que s'attribue un client faute de réponse d'un serveur DHCP." },
    { terme: "Faux serveur DHCP", definition: "Serveur non autorisé qui distribue des adresses et des options erronées ou malveillantes sur le réseau (rogue DHCP)." },
    { terme: "Épuisement d'étendue", definition: "Attaque qui consomme toutes les adresses d'une étendue par des demandes portant de fausses adresses MAC (DHCP starvation)." },
    { terme: "Identifiant de transaction", definition: "Nombre aléatoire choisi par le client (xid) qui relie entre eux les messages d'un même échange DHCP." }
  ],
  videos: [
    { type: "recherche", titre: "DHCP DORA explication français", detail: "Animation des quatre messages et de leurs adresses source et destination." },
    { type: "recherche", titre: "capture Wireshark DHCP discover offer request ack", detail: "Analyse d'un échange réel et lecture des options dans le détail des paquets." },
    { type: "chaine", titre: "Formip", detail: "Cours réseau en français orientés certification : rechercher ses vidéos sur DHCP et sur le bail." },
    { type: "recherche", titre: "adresse APIPA 169.254 dépannage DHCP", detail: "Comprendre le symptôme et la démarche de diagnostic côté poste." },
    { type: "recherche", titre: "rogue DHCP faux serveur DHCP attaque explication", detail: "Les risques d'un faux serveur et les protections côté commutateur." }
  ]
});

COURSE.registerProjet({
  module: "m07",
  titre: "Segmenter le réseau d'une PME en VLAN",
  duree: "6 h",
  contexte: `
<p>Transports Durand, PME de transport et de logistique de 50 salariés, occupe à Lyon un siège de 40 personnes réparties sur deux étages. Le réseau du siège repose sur trois commutateurs Cisco : <strong>SW-SIE-01</strong> en salle serveurs, <strong>SW-SIE-02</strong> au deuxième étage (Direction, Comptabilité, Commercial) et <strong>SW-SIE-03</strong> au premier étage (Exploitation, Informatique). Ils ont été installés il y a plusieurs années par un prestataire et n'ont jamais été reconfigurés : tous les ports sont dans le VLAN 1, l'administration se fait en Telnet sur une adresse du VLAN 1, aucun pont racine n'est choisi et les prises libres sont actives.</p>
<p>En un trimestre, trois incidents ont alerté la direction :</p>
<ul>
  <li>un visiteur, branché sur une prise de la salle de réunion, a pu parcourir les partages de SRV-FIC01 ;</li>
  <li>un câble rebranché « proprement » entre deux prises murales a paralysé le siège pendant une heure, le prestataire ayant désactivé Spanning Tree « pour accélérer le démarrage des postes » ;</li>
  <li>un petit routeur Wi-Fi personnel a distribué des adresses en <code>192.168.1.x</code> à six postes de l'Exploitation.</li>
</ul>
<p>Le responsable informatique vous confie le chantier :</p>
<blockquote><p>« Je veux que le réseau du siège soit découpé selon notre plan d'adressage : serveurs, utilisateurs, téléphonie, invités et administration chacun dans son VLAN, avec des commutateurs administrables uniquement en SSH depuis le VLAN d'administration. Je veux aussi qu'un câble mal branché, un commutateur personnel ou une box ne puissent plus mettre le siège à terre. Avant d'intervenir en production un samedi, vous me livrez une maquette Packet Tracer complète, testée, avec les configurations prêtes à coller et le cahier de recette. Le routage entre VLAN sera mis en place plus tard sur RT-SIE-01 : prévoyez seulement le lien. »</p></blockquote>

<h3>Le plan de VLAN imposé</h3>
<table>
  <thead><tr><th>VLAN</th><th>Nom</th><th>Réseau</th><th>Passerelle prévue</th><th>Usage</th></tr></thead>
  <tbody>
    <tr><td>10</td><td>SERVEURS</td><td>10.10.10.0/24</td><td>10.10.10.254</td><td>SRV-DC01 (.10), SRV-DC02 (.11), SRV-FIC01 (.20), SRV-LNX01 (.30), SRV-SUP01 (.40), SRV-SAV01 (.50)</td></tr>
    <tr><td>20</td><td>UTILISATEURS</td><td>10.10.20.0/24</td><td>10.10.20.254</td><td>Postes PC-SIE-001 à 040, Wi-Fi interne ; DHCP de .100 à .200</td></tr>
    <tr><td>30</td><td>VOIP</td><td>10.10.30.0/24</td><td>10.10.30.254</td><td>Téléphones IP</td></tr>
    <tr><td>40</td><td>WIFI-INVITES</td><td>10.10.40.0/24</td><td>10.10.40.254</td><td>Visiteurs, Internet seul</td></tr>
    <tr><td>99</td><td>ADMIN</td><td>10.10.99.0/24</td><td>10.10.99.254</td><td>Commutateurs (.1 à .3), SRV-HV01 (.10), poste d'administration (.12)</td></tr>
    <tr><td>998</td><td>PARKING</td><td>aucun</td><td>aucune</td><td>Ports inutilisés</td></tr>
    <tr><td>999</td><td>NATIF</td><td>aucun</td><td>aucune</td><td>VLAN natif des trunks</td></tr>
  </tbody>
</table>

<h3>Le câblage existant</h3>
<pre class="schema">
                       RT-SIE-01 G0/0 (routage entre VLAN : plus tard, m08-c03)
                              │
                           Fa0/24
   serveurs Fa0/1 - 8 ── SW-SIE-01 ── Fa0/9 - 10 : SRV-HV01 (deux cartes)
   PC-ADMIN Fa0/12        │      │    Fa0/11 : BMC de SRV-HV01
                      Gi0/1      Gi0/2
                        │          │
                      Gi0/1      Gi0/1
   postes Fa0/1 - 20 ─ SW-SIE-02 ══ Fa0/23 + Fa0/24 ══ SW-SIE-03 ─ postes Fa0/1 - 16
                                   (deux câbles)        bornes Wi-Fi Fa0/17 - 20
</pre>
<p>La table d'affectation des ports à respecter est celle du chapitre m07-c03 (section 5), complétée au chapitre m07-c05 par l'agrégation des deux câbles <code>Fa0/23</code> et <code>Fa0/24</code> entre SW-SIE-02 et SW-SIE-03.</p>

<h3>La maquette Packet Tracer</h3>
<p>La maquette reproduit les trois commutateurs (Catalyst <strong>2960-24TT</strong>) et un échantillon d'équipements, en adressage statique puisqu'aucun serveur DHCP ni routeur n'y est encore configuré :</p>
<table>
  <thead><tr><th>Équipement</th><th>Branché sur</th><th>Adresse</th></tr></thead>
  <tbody>
    <tr><td>SRV-DC01 (Server-PT)</td><td>SW-SIE-01 Fa0/1</td><td>10.10.10.10/24</td></tr>
    <tr><td>SRV-FIC01 (Server-PT)</td><td>SW-SIE-01 Fa0/3</td><td>10.10.10.20/24</td></tr>
    <tr><td>PC-ADMIN</td><td>SW-SIE-01 Fa0/12</td><td>10.10.99.12/24</td></tr>
    <tr><td>PC-SIE-001, PC-SIE-002</td><td>SW-SIE-02 Fa0/1, Fa0/2</td><td>10.10.20.11/24, 10.10.20.12/24</td></tr>
    <tr><td>PC-SIE-021, PC-SIE-022</td><td>SW-SIE-03 Fa0/1, Fa0/2</td><td>10.10.20.31/24, 10.10.20.32/24</td></tr>
    <tr><td>PC-INVITE (portable de visiteur)</td><td>voir l'étape 8</td><td>10.10.40.50/24</td></tr>
  </tbody>
</table>
<p>Chaque machine reçoit la passerelle <code>.254</code> de son VLAN, même si elle n'existe pas encore dans la maquette. Les bornes Wi-Fi, SRV-HV01, son BMC et les téléphones ne sont pas représentés : leurs ports sont configurés comme en production et restent sans câble.</p>`,
  cahierDesCharges: [
    "Établir le plan de VLAN et la table d'affectation complète des ports des trois commutateurs, conformes au plan imposé et au câblage existant, avant toute configuration.",
    "Appliquer à chaque commutateur la configuration de base du chapitre m07-c02 : nom, enable secret, compte adm.dupont en privilège 15, bannière, console et lignes VTY 0 à 15 en login local avec délai d'inactivité, service password-encryption, no ip domain-lookup.",
    "Rendre les commutateurs administrables uniquement en SSH version 2 depuis le VLAN 99 : SVI 10.10.99.1, .2 et .3, passerelle 10.10.99.254, interface Vlan1 sans adresse et désactivée, Telnet refusé.",
    "Passer VTP en mode transparent et créer, nommer à l'identique les VLAN 10, 20, 30, 40, 99, 998 et 999 sur les trois commutateurs.",
    "Configurer chaque port d'accès en mode statique dans son VLAN, avec le VLAN voix 30 sur les ports des postes, une description sur chaque port et aucun port dans le VLAN 1.",
    "Placer tous les ports inutilisés dans le VLAN 998 PARKING, désactivés et décrits INUTILISE.",
    "Configurer les trunks en mode statique aux deux extrémités, avec VLAN natif 999, liste de VLAN autorisés strictement nécessaire et DTP désactivé ; préparer le trunk vers RT-SIE-01 sur Fa0/24 de SW-SIE-01.",
    "Mettre en place Rapid PVST+ avec SW-SIE-01 pont racine (priorité 4096) et SW-SIE-02 racine de secours (priorité 8192) pour les VLAN 10, 20, 30, 40 et 99, et PortFast avec BPDU Guard sur tous les ports d'accès.",
    "Agréger les deux câbles entre SW-SIE-02 et SW-SIE-03 en un Port-channel 1 LACP actif des deux côtés.",
    "Activer la sécurité des ports sur les ports des postes (3 adresses, adresses collantes, violation shutdown) et DHCP snooping sur SW-SIE-02 et SW-SIE-03 pour les VLAN 20 et 30, avec les bons ports de confiance.",
    "Dérouler le cahier de recette fourni à l'étape 8, y compris les pannes provoquées, et conserver les preuves (sorties de commandes, captures d'écran).",
    "Enregistrer toutes les configurations (copy running-config startup-config) et ne laisser aucun mot de passe réel dans les documents remis : écrire « mot de passe robuste de votre choix »."
  ],
  livrables: [
    "Le fichier Packet Tracer de la maquette (.pkt), configurations enregistrées",
    "Le plan de VLAN et la table d'affectation des ports des trois commutateurs",
    "Les trois configurations complètes, commentées, prêtes à coller en production (mots de passe remplacés par une mention)",
    "Le schéma Spanning Tree du VLAN 20 : pont racine, rôle et état de chaque port de trunk, avant et après la coupure de Gi0/1 de SW-SIE-03",
    "Le cahier de recette rempli : pour chaque test, commande, résultat attendu, résultat obtenu et preuve",
    "Une note de synthèse d'une page pour le responsable : ce qui a été fait, ce que chaque mesure empêche, ce qui reste à faire (routage entre VLAN, filtrage, DHCP par relais)"
  ],
  etapes: [
    { titre: "Analyser la demande et établir la table d'affectation", html: `
<p>Avant d'ouvrir Packet Tracer, rédigez la table d'affectation de chaque commutateur (port, mode, VLAN, VLAN voix, description, protections). Partez de la table du chapitre m07-c03 et intégrez :</p>
<ul>
  <li>le Port-channel 1 sur <code>Fa0/23</code> et <code>Fa0/24</code> de SW-SIE-02 et SW-SIE-03 (m07-c05) : les ports inutilisés de ces commutateurs deviennent donc <code>Fa0/21</code>, <code>Fa0/22</code> et <code>Gi0/2</code> ;</li>
  <li>les protections de chaque port d'accès : PortFast, BPDU Guard, sécurité des ports, limitation DHCP ;</li>
  <li>les ports de confiance DHCP snooping.</li>
</ul>
<p>Pour chaque trunk, notez la liste des VLAN autorisés et justifiez-la : pourquoi les trunks vers les bornes ne transportent-ils que les VLAN 20 et 40, et ceux vers SRV-HV01 que les VLAN 10 et 99 ?</p>` },
    { titre: "Construire la maquette", html: `
<p>Placez les trois 2960-24TT, les deux serveurs, PC-ADMIN et les quatre postes. Câblez les liens montants (<code>Gi0/1</code> de SW-SIE-01 vers <code>Gi0/1</code> de SW-SIE-02, <code>Gi0/2</code> de SW-SIE-01 vers <code>Gi0/1</code> de SW-SIE-03) et les deux câbles <code>Fa0/23</code> et <code>Fa0/24</code> entre SW-SIE-02 et SW-SIE-03. Configurez les adresses statiques des machines. Si vous reprenez la maquette des TP du module, remettez d'abord chaque commutateur à zéro (<code>erase startup-config</code>, <code>delete flash:vlan.dat</code>, <code>reload</code>) pour partir d'un état connu.</p>
<p>Ne branchez pas encore les deux câbles <code>Fa0/23</code> et <code>Fa0/24</code> si vous craignez une confusion : Spanning Tree, actif par défaut, empêche de toute façon la boucle.</p>` },
    { titre: "Configuration de base et administration", html: `
<p>Appliquez le modèle du chapitre m07-c02 à chaque commutateur, par petits blocs, en vérifiant les messages. Créez le VLAN 99 avant la SVI. Vérifiez sur chacun : <code>show running-config</code> (aucun <code>enable password</code>, <code>line vty 0 15</code>), <code>show ip ssh</code> (version 2). La SVI ne sera <em>up/up</em> qu'une fois un port actif dans le VLAN 99 (PC-ADMIN sur SW-SIE-01, trunks sur les deux autres).</p>` },
    { titre: "VLAN, ports d'accès et VLAN parking", html: `
<p>Sur chaque commutateur : <code>vtp mode transparent</code>, création et nommage des sept VLAN, puis configuration des ports d'accès selon votre table (mode statique, VLAN, VLAN voix, description) et des ports inutilisés (VLAN 998, désactivés). Vérifiez avec <code>show vlan brief</code> et <code>show vtp status</code>. Aucun port ne doit apparaître dans le VLAN 1.</p>` },
    { titre: "Trunks", html: `
<p>Configurez les trunks aux deux extrémités, en commençant par l'extrémité la plus éloignée comme si vous travailliez à distance : liens montants, trunk vers RT-SIE-01, trunks vers SRV-HV01 et vers les bornes. Le lien entre SW-SIE-02 et SW-SIE-03 sera configuré à l'étape suivante, dans le Port-channel. Vérifiez avec <code>show interfaces trunk</code> en lisant les quatre blocs, et surveillez les messages <code>NATIVE_VLAN_MISMATCH</code>.</p>` },
    { titre: "Spanning Tree et EtherChannel", html: `
<p>Passez les trois commutateurs en Rapid PVST+, fixez les priorités, activez PortFast et BPDU Guard sur tous les ports d'accès (jamais sur les trunks). Formez ensuite le Port-channel 1 en LACP actif selon la méthode du chapitre m07-c05 (membres désactivés pendant la configuration, paramètres identiques, configuration de l'interface Port-channel, réactivation). Vérifiez : <code>show spanning-tree vlan 20</code> sur chaque commutateur, <code>show spanning-tree root</code>, <code>show etherchannel summary</code>. Dessinez le schéma Spanning Tree du VLAN 20.</p>` },
    { titre: "Sécurité des ports et DHCP snooping", html: `
<p>Sur SW-SIE-02 et SW-SIE-03, activez la sécurité des ports sur les ports des postes (n'oubliez pas la ligne <code>switchport port-security</code>), puis DHCP snooping pour les VLAN 20 et 30, avec les ports de confiance adaptés et la limitation à 15 messages par seconde sur les ports des postes. Faites un ping depuis chaque poste pour que les adresses collantes s'inscrivent, contrôlez avec <code>show port-security</code> et <code>show ip dhcp snooping</code>, puis enregistrez.</p>` },
    { titre: "Dérouler le cahier de recette", html: `
<p>Réalisez les tests suivants et consignez pour chacun la commande, le résultat attendu, le résultat obtenu et la preuve.</p>
<table>
  <thead><tr><th>N°</th><th>Test</th></tr></thead>
  <tbody>
    <tr><td>T1</td><td>Ping de PC-SIE-001 (SW-SIE-02) vers PC-SIE-021 (SW-SIE-03), puis vers PC-SIE-022</td></tr>
    <tr><td>T2</td><td>Ping de PC-SIE-001 vers SRV-FIC01</td></tr>
    <tr><td>T3</td><td>Branchez PC-INVITE sur <code>Fa0/20</code> de SW-SIE-03, que vous passez provisoirement en accès dans le VLAN 40 (une borne Wi-Fi ne peut pas être simulée simplement). Ping vers PC-SIE-021, puis, en donnant provisoirement à PC-INVITE l'adresse <code>10.10.20.50</code>, nouveau ping. Remettez ensuite <code>Fa0/20</code> dans sa configuration de trunk.</td></tr>
    <tr><td>T4</td><td>Depuis PC-ADMIN : ping puis <code>ssh -l adm.dupont</code> vers 10.10.99.1, .2 et .3 ; tentative <code>telnet 10.10.99.2</code></td></tr>
    <tr><td>T5</td><td>Ping continu de PC-SIE-021 vers PC-SIE-001, puis suppression du câble <code>Gi0/1</code> de SW-SIE-03 ; relevé de <code>show spanning-tree vlan 20</code> sur SW-SIE-03 ; recâblage</td></tr>
    <tr><td>T6</td><td>Suppression d'un des deux câbles du Port-channel pendant T5 (Gi0/1 de SW-SIE-03 toujours coupé)</td></tr>
    <tr><td>T7</td><td>Branchement d'un commutateur 2960 neuf sur <code>Fa0/5</code> de SW-SIE-02</td></tr>
    <tr><td>T8</td><td>Sur <code>Fa0/6</code> de SW-SIE-02, maximum abaissé provisoirement à 1, concentrateur et deux PC du VLAN 20 qui émettent tour à tour ; puis retour au maximum de 3</td></tr>
    <tr><td>T9</td><td>Un Server-PT nommé ROUTEUR-PERSO (<code>192.168.1.1/24</code>, service DHCP actif) branché sur <code>Fa0/5</code> de SW-SIE-03 ; PC-SIE-022 passé en DHCP</td></tr>
    <tr><td>T10</td><td><code>reload</code> de SW-SIE-02, puis contrôle de la configuration, des adresses collantes et de l'agrégat</td></tr>
    <tr><td>T11</td><td>Sur chaque commutateur, recherche de tout port resté en mode dynamique ou dans le VLAN 1</td></tr>
  </tbody>
</table>` },
    { titre: "Documenter et rédiger la note de synthèse", html: `
<p>Exportez les trois configurations (<code>show running-config</code>), remplacez les empreintes de mots de passe par la mention « mot de passe robuste de votre choix », commentez chaque bloc. Mettez à jour la table d'affectation, le schéma Spanning Tree et le cahier de recette. Rédigez enfin la note de synthèse : pour chacun des trois incidents du trimestre, indiquez la mesure qui l'empêche désormais, puis listez ce qui reste à faire (routage entre VLAN sur RT-SIE-01, filtrage entre VLAN, relais DHCP vers SRV-DC01, supervision des journaux).</p>` }
  ],
  corrige: `
<h3>1. Table d'affectation retenue</h3>
<table>
  <thead><tr><th>Commutateur</th><th>Ports</th><th>Configuration</th><th>Protections</th></tr></thead>
  <tbody>
    <tr><td>SW-SIE-01 (10.10.99.1)</td><td>Fa0/1 - 8</td><td>accès VLAN 10, serveurs</td><td>PortFast, BPDU Guard</td></tr>
    <tr><td>SW-SIE-01</td><td>Fa0/9 - 10</td><td>trunk 10,99, natif 999 vers SRV-HV01</td><td>aucune (trunk)</td></tr>
    <tr><td>SW-SIE-01</td><td>Fa0/11, Fa0/12</td><td>accès VLAN 99 (BMC de SRV-HV01, PC-ADMIN)</td><td>PortFast, BPDU Guard</td></tr>
    <tr><td>SW-SIE-01</td><td>Fa0/13 - 23</td><td>VLAN 998, désactivés</td><td>sans objet</td></tr>
    <tr><td>SW-SIE-01</td><td>Fa0/24</td><td>trunk 10,20,30,40,99, natif 999 vers RT-SIE-01</td><td>aucune (trunk)</td></tr>
    <tr><td>SW-SIE-01</td><td>Gi0/1, Gi0/2</td><td>trunks 10,20,30,40,99 vers SW-SIE-02 et SW-SIE-03</td><td>aucune (trunk)</td></tr>
    <tr><td>SW-SIE-02 (10.10.99.2)</td><td>Fa0/1 - 20</td><td>accès VLAN 20, voix 30</td><td>PortFast, BPDU Guard, port-security 3 sticky, DHCP 15/s</td></tr>
    <tr><td>SW-SIE-02</td><td>Fa0/21 - 22, Gi0/2</td><td>VLAN 998, désactivés</td><td>sans objet</td></tr>
    <tr><td>SW-SIE-02</td><td>Fa0/23 - 24 (Po1)</td><td>trunk 10,20,30,40,99 vers SW-SIE-03, LACP actif</td><td>DHCP snooping trust</td></tr>
    <tr><td>SW-SIE-02</td><td>Gi0/1</td><td>trunk vers SW-SIE-01</td><td>DHCP snooping trust</td></tr>
    <tr><td>SW-SIE-03 (10.10.99.3)</td><td>Fa0/1 - 16</td><td>accès VLAN 20, voix 30</td><td>PortFast, BPDU Guard, port-security 3 sticky, DHCP 15/s</td></tr>
    <tr><td>SW-SIE-03</td><td>Fa0/17 - 20</td><td>trunk 20,40, natif 999 vers les bornes Wi-Fi</td><td>aucune (trunk)</td></tr>
    <tr><td>SW-SIE-03</td><td>Fa0/21 - 22, Gi0/2</td><td>VLAN 998, désactivés</td><td>sans objet</td></tr>
    <tr><td>SW-SIE-03</td><td>Fa0/23 - 24 (Po1), Gi0/1</td><td>trunks vers SW-SIE-02 et SW-SIE-01</td><td>DHCP snooping trust</td></tr>
  </tbody>
</table>
<p>Justification des listes réduites : une borne Wi-Fi diffuse deux réseaux sans fil, interne (VLAN 20) et invités (VLAN 40), elle n'a besoin de rien d'autre ; SRV-HV01 héberge des serveurs (VLAN 10) et s'administre dans le VLAN 99. N'autoriser que le nécessaire réduit les diffusions inutiles et la surface d'attaque (m07-c03). Le VLAN natif 999 et le VLAN 1 ne figurent dans aucune liste.</p>

<h3>2. Configuration de SW-SIE-01</h3>
<pre><code class="lang-cisco">enable
configure terminal
! --- Base et administration (m07-c02)
 hostname SW-SIE-01
 no ip domain-lookup
 service timestamps log datetime msec
 service password-encryption
 enable secret &lt;mot-de-passe-robuste&gt;
 username adm.dupont privilege 15 secret &lt;mot-de-passe-robuste&gt;
 banner motd #Acces reserve au personnel autorise de Transports Durand. Toute connexion est journalisee.#
 ip domain-name durand-transports.example
 crypto key generate rsa general-keys modulus 2048
 ip ssh version 2
! --- VLAN (m07-c03)
 vtp mode transparent
 vlan 10
  name SERVEURS
 vlan 20
  name UTILISATEURS
 vlan 30
  name VOIP
 vlan 40
  name WIFI-INVITES
 vlan 99
  name ADMIN
 vlan 998
  name PARKING
 vlan 999
  name NATIF
 exit
! --- Spanning Tree (m07-c04) : pont racine
 spanning-tree mode rapid-pvst
 spanning-tree vlan 10,20,30,40,99 priority 4096
! --- Ports d'accès
 interface range FastEthernet0/1 - 8
  description Serveur VLAN 10
  switchport mode access
  switchport access vlan 10
  spanning-tree portfast
  spanning-tree bpduguard enable
  no shutdown
 exit
 interface FastEthernet0/11
  description BMC SRV-HV01
  switchport mode access
  switchport access vlan 99
  spanning-tree portfast
  spanning-tree bpduguard enable
  no shutdown
 exit
 interface FastEthernet0/12
  description Poste d'administration
  switchport mode access
  switchport access vlan 99
  spanning-tree portfast
  spanning-tree bpduguard enable
  no shutdown
 exit
 interface range FastEthernet0/13 - 23
  description INUTILISE
  switchport mode access
  switchport access vlan 998
  shutdown
 exit
! --- Trunks
 interface range FastEthernet0/9 - 10
  description Trunk vers SRV-HV01
  switchport mode trunk
  switchport trunk native vlan 999
  switchport trunk allowed vlan 10,99
  switchport nonegotiate
  no shutdown
 exit
 interface FastEthernet0/24
  description Trunk vers RT-SIE-01 G0/0
  switchport mode trunk
  switchport trunk native vlan 999
  switchport trunk allowed vlan 10,20,30,40,99
  switchport nonegotiate
  no shutdown
 exit
 interface GigabitEthernet0/1
  description Liaison vers SW-SIE-02 Gi0/1
 exit
 interface GigabitEthernet0/2
  description Liaison vers SW-SIE-03 Gi0/1
 exit
 interface range GigabitEthernet0/1 - 2
  switchport mode trunk
  switchport trunk native vlan 999
  switchport trunk allowed vlan 10,20,30,40,99
  switchport nonegotiate
  no shutdown
 exit
! --- Interface d'administration
 interface vlan 99
  description Administration du commutateur
  ip address 10.10.99.1 255.255.255.0
  no shutdown
 exit
 interface vlan 1
  no ip address
  shutdown
 exit
 ip default-gateway 10.10.99.254
! --- Lignes
 line console 0
  login local
  exec-timeout 10 0
  logging synchronous
 exit
 line vty 0 15
  login local
  transport input ssh
  exec-timeout 10 0
  logging synchronous
 end
copy running-config startup-config</code></pre>
<p>Commentaires : SW-SIE-01 n'a pas de ports utilisateurs, donc ni sécurité des ports ni DHCP snooping dans ce corrigé ; c'est le choix du cours. Les trunks vers SRV-HV01 ne reçoivent pas PortFast : ce sont des trunks, et dans le doute on les laisse en fonctionnement normal (m07-c04). Le trunk <code>Fa0/24</code> reste <em>notconnect</em> tant que RT-SIE-01 n'est pas câblé.</p>

<h3>3. Configuration de SW-SIE-02</h3>
<p>Le bloc de base est identique à celui de SW-SIE-01, avec <code>hostname SW-SIE-02</code> ; la création des VLAN et <code>vtp mode transparent</code> aussi. Le reste :</p>
<pre><code class="lang-cisco">configure terminal
! --- Spanning Tree : racine de secours
 spanning-tree mode rapid-pvst
 spanning-tree vlan 10,20,30,40,99 priority 8192
! --- DHCP snooping (global)
 ip dhcp snooping
 ip dhcp snooping vlan 20,30
 no ip dhcp snooping information option
! --- Ports des postes : modèle complet (m07-c05, section 6)
 interface range FastEthernet0/1 - 20
  description Poste utilisateur
  switchport mode access
  switchport access vlan 20
  switchport voice vlan 30
  switchport port-security
  switchport port-security maximum 3
  switchport port-security violation shutdown
  switchport port-security mac-address sticky
  spanning-tree portfast
  spanning-tree bpduguard enable
  ip dhcp snooping limit rate 15
  no shutdown
 exit
 interface range FastEthernet0/21 - 22 , GigabitEthernet0/2
  description INUTILISE
  switchport mode access
  switchport access vlan 998
  shutdown
 exit
! --- Lien montant
 interface GigabitEthernet0/1
  description Liaison montante vers SW-SIE-01 Gi0/1
  switchport mode trunk
  switchport trunk native vlan 999
  switchport trunk allowed vlan 10,20,30,40,99
  switchport nonegotiate
  ip dhcp snooping trust
  no shutdown
 exit
! --- Port-channel 1 vers SW-SIE-03 (LACP actif)
 interface range FastEthernet0/23 - 24
  shutdown
  description Membre Po1 vers SW-SIE-03
  switchport mode trunk
  switchport trunk native vlan 999
  switchport trunk allowed vlan 10,20,30,40,99
  switchport nonegotiate
  channel-group 1 mode active
 exit
 interface port-channel 1
  description Po1 LACP vers SW-SIE-03
  switchport mode trunk
  switchport trunk native vlan 999
  switchport trunk allowed vlan 10,20,30,40,99
  switchport nonegotiate
  ip dhcp snooping trust
 exit
 interface range FastEthernet0/23 - 24
  no shutdown
 exit
! --- Administration
 interface vlan 99
  description Administration du commutateur
  ip address 10.10.99.2 255.255.255.0
  no shutdown
 exit
 interface vlan 1
  no ip address
  shutdown
 exit
 ip default-gateway 10.10.99.254
 end
copy running-config startup-config</code></pre>

<h3>4. Configuration de SW-SIE-03</h3>
<p>Même base et mêmes VLAN, avec <code>hostname SW-SIE-03</code> ; pas de priorité Spanning Tree (valeur par défaut 32768).</p>
<pre><code class="lang-cisco">configure terminal
 spanning-tree mode rapid-pvst
 ip dhcp snooping
 ip dhcp snooping vlan 20,30
 no ip dhcp snooping information option
 interface range FastEthernet0/1 - 16
  description Poste utilisateur
  switchport mode access
  switchport access vlan 20
  switchport voice vlan 30
  switchport port-security
  switchport port-security maximum 3
  switchport port-security violation shutdown
  switchport port-security mac-address sticky
  spanning-tree portfast
  spanning-tree bpduguard enable
  ip dhcp snooping limit rate 15
  no shutdown
 exit
 interface range FastEthernet0/17 - 20
  description Borne Wi-Fi (trunk 20,40)
  switchport mode trunk
  switchport trunk native vlan 999
  switchport trunk allowed vlan 20,40
  switchport nonegotiate
  no shutdown
 exit
 interface range FastEthernet0/21 - 22 , GigabitEthernet0/2
  description INUTILISE
  switchport mode access
  switchport access vlan 998
  shutdown
 exit
 interface GigabitEthernet0/1
  description Liaison montante vers SW-SIE-01 Gi0/2
  switchport mode trunk
  switchport trunk native vlan 999
  switchport trunk allowed vlan 10,20,30,40,99
  switchport nonegotiate
  ip dhcp snooping trust
  no shutdown
 exit
 interface range FastEthernet0/23 - 24
  shutdown
  description Membre Po1 vers SW-SIE-02
  switchport mode trunk
  switchport trunk native vlan 999
  switchport trunk allowed vlan 10,20,30,40,99
  switchport nonegotiate
  channel-group 1 mode active
 exit
 interface port-channel 1
  description Po1 LACP vers SW-SIE-02
  switchport mode trunk
  switchport trunk native vlan 999
  switchport trunk allowed vlan 10,20,30,40,99
  switchport nonegotiate
  ip dhcp snooping trust
 exit
 interface range FastEthernet0/23 - 24
  no shutdown
 exit
 interface vlan 99
  description Administration du commutateur
  ip address 10.10.99.3 255.255.255.0
  no shutdown
 exit
 interface vlan 1
  no ip address
  shutdown
 exit
 ip default-gateway 10.10.99.254
 end
copy running-config startup-config</code></pre>
<p>Points de vigilance communs aux trois configurations :</p>
<ul>
  <li>l'ordre de la base compte : nom d'hôte et domaine avant la clé RSA, <code>ip ssh version 2</code> après ; le VLAN 99 existe avant la SVI ;</li>
  <li><code>vtp mode transparent</code> avant la création des VLAN, pour qu'aucune base reçue ne les écrase ;</li>
  <li>les trunks ne reçoivent jamais PortFast ni BPDU Guard ; les membres du Port-channel non plus, car ils reçoivent des BPDU de SW-SIE-02 ;</li>
  <li>la ligne <code>switchport port-security</code> active la fonction : sans elle, le reste est inopérant ;</li>
  <li>sur Packet Tracer, notez toute commande refusée (par exemple l'option <code>modulus</code>, à remplacer par la question interactive, ou <code>ip dhcp snooping limit rate</code> selon la version) : la configuration de production les conserve.</li>
</ul>

<h3>5. Vérifications et résultats attendus</h3>
<ul>
  <li><code>show vlan brief</code> : les sept VLAN sur chaque commutateur ; aucun port dans le VLAN 1 ; les trunks et Po1 n'apparaissent pas.</li>
  <li><code>show interfaces trunk</code> : mode <em>on</em>, natif 999 partout ; sur SW-SIE-02, <code>Gi0/1</code> et <code>Po1</code> (et non <code>Fa0/23</code>, <code>Fa0/24</code>) ; sur SW-SIE-03, <code>Fa0/17</code> à <code>Fa0/20</code> avec les seuls VLAN 20 et 40 (et seulement s'ils sont câblés : un trunk sans câble n'est pas listé), <code>Gi0/1</code> et <code>Po1</code>.</li>
  <li><code>show etherchannel summary</code> : <code>Po1(SU)</code>, <code>Fa0/23(P)</code>, <code>Fa0/24(P)</code> des deux côtés.</li>
  <li><code>show spanning-tree vlan 20</code> :
    <table>
      <thead><tr><th>Commutateur</th><th>Priorité affichée</th><th>Ports de trunk</th></tr></thead>
      <tbody>
        <tr><td>SW-SIE-01</td><td>4116, « This bridge is the root »</td><td>Gi0/1 Desg FWD, Gi0/2 Desg FWD</td></tr>
        <tr><td>SW-SIE-02</td><td>8212</td><td>Gi0/1 Root FWD (coût 4), Po1 Desg FWD</td></tr>
        <tr><td>SW-SIE-03</td><td>32788</td><td>Gi0/1 Root FWD (coût 4), Po1 Altn BLK</td></tr>
      </tbody>
    </table>
  Sur le lien agrégé, SW-SIE-02 et SW-SIE-03 annoncent le même coût (4) ; le BID de SW-SIE-02 (8212) l'emporte sur celui de SW-SIE-03 (32788) : Po1 est désigné du côté de SW-SIE-02 et alternatif, bloqué, du côté de SW-SIE-03. Le coût exact de Po1 dépend de la façon dont le commutateur évalue l'agrégat ; il reste supérieur à 4 et ne change pas le résultat.</li>
  <li><code>show port-security</code> : ports <code>Fa0/1</code> à <code>Fa0/20</code> (SW-SIE-02) et <code>Fa0/1</code> à <code>Fa0/16</code> (SW-SIE-03), maximum 3, mode Shutdown ; après un ping, une adresse collante par poste branché.</li>
  <li><code>show ip dhcp snooping</code> : VLAN 20 et 30 ; <code>Gi0/1</code> et <code>Po1</code> en <em>yes</em> (de confiance), les autres en <em>no</em>.</li>
</ul>

<h3>6. Cahier de recette corrigé</h3>
<table>
  <thead><tr><th>N°</th><th>Résultat attendu</th><th>Explication</th></tr></thead>
  <tbody>
    <tr><td>T1</td><td>Succès des deux pings</td><td>Même VLAN 20 ; la trame monte étiquetée 20 par <code>Gi0/1</code> de SW-SIE-02, traverse SW-SIE-01 et redescend par <code>Gi0/2</code> ; Po1 est bloqué côté SW-SIE-03.</td></tr>
    <tr><td>T2</td><td>Échec</td><td>VLAN 20 et VLAN 10 sont deux réseaux IP ; la passerelle <code>10.10.20.254</code> n'existe pas encore (m08-c03). C'est la preuve de l'isolement.</td></tr>
    <tr><td>T3</td><td>Échec dans les deux cas</td><td>Dans le VLAN 40, même avec une adresse du réseau <code>10.10.20.0/24</code>, PC-INVITE est dans un autre domaine de diffusion : sa requête ARP n'atteint jamais PC-SIE-021. C'est exactement l'incident du visiteur qui est désormais impossible au niveau 2. Penser à remettre <code>Fa0/20</code> en trunk 20,40.</td></tr>
    <tr><td>T4</td><td>Pings et SSH réussis vers les trois commutateurs ; Telnet refusé</td><td>Le VLAN 99 traverse les trunks ; <code>transport input ssh</code> sur <code>line vty 0 15</code>.</td></tr>
    <tr><td>T5</td><td>Quelques pertes au plus, puis reprise ; sur SW-SIE-03, Po1 devient <em>Root FWD</em></td><td>Po1 était le port alternatif : RSTP le promeut immédiatement. Packet Tracer peut afficher des délais différents d'un équipement réel.</td></tr>
    <tr><td>T6</td><td>Le ping continue ; <code>show etherchannel summary</code> montre un membre <em>D</em> et Po1 toujours en service</td><td>La perte d'un membre réduit le débit sans reconvergence de Spanning Tree.</td></tr>
    <tr><td>T7</td><td><code>Fa0/5</code> en <em>err-disabled</em>, messages <code>BLOCK_BPDUGUARD</code> et <code>ERR_DISABLE</code></td><td>BPDU Guard coupe le port à la première BPDU. Retirer le commutateur, puis <code>shutdown</code> et <code>no shutdown</code>. C'est la parade à l'incident du câble rebranché ou du commutateur personnel.</td></tr>
    <tr><td>T8</td><td>Avec un maximum de 1, le second PC déclenche une violation : <em>Secure-shutdown</em>, compteur à 1, port en err-disabled</td><td>Mode shutdown. Après le test : retrait du concentrateur, retrait des adresses collantes indésirables, <code>switchport port-security maximum 3</code>, réactivation, enregistrement.</td></tr>
    <tr><td>T9</td><td>PC-SIE-022 n'obtient <strong>aucune</strong> adresse de ROUTEUR-PERSO (adresse APIPA en 169.254.x.x, puisque la maquette n'a pas encore de serveur DHCP légitime joignable)</td><td><code>Fa0/5</code> est non fiable : les offres DHCP qui y arrivent sont détruites. Sans DHCP snooping, le poste aurait reçu une adresse en <code>192.168.1.x</code>, comme lors de l'incident de l'Exploitation. Remettre ensuite PC-SIE-022 en adresse statique.</td></tr>
    <tr><td>T10</td><td>Configuration, VLAN, adresses collantes et Po1 retrouvés après redémarrage</td><td>Tout a été enregistré ; en mode VTP transparent, les VLAN figurent aussi dans la configuration.</td></tr>
    <tr><td>T11</td><td>Aucun port en <em>dynamic auto</em> ni dans le VLAN 1</td><td><code>show interfaces switchport</code> (ligne <em>Administrative Mode</em>) et <code>show vlan brief</code>. Un port dynamique oublié rouvrirait l'usurpation de commutateur.</td></tr>
  </tbody>
</table>

<h3>7. Note de synthèse attendue (éléments)</h3>
<ul>
  <li><strong>Visiteur sur les partages</strong> : les invités sont dans le VLAN 40, isolés au niveau 2 ; le passage vers les serveurs exigera le routeur, où un filtrage interdira le VLAN 40 vers le VLAN 10 (m08-c05). Les prises libres sont désactivées dans le VLAN parking.</li>
  <li><strong>Câble entre deux prises, commutateur personnel</strong> : Rapid PVST+ avec racine maîtrisée, BPDU Guard sur tous les ports d'accès, sécurité des ports limitant les appareils par prise.</li>
  <li><strong>Routeur Wi-Fi personnel</strong> : DHCP snooping sur les commutateurs d'étage, ports de confiance limités aux liens montants et à l'agrégat.</li>
  <li><strong>Administration</strong> : SSH version 2 uniquement, comptes nominatifs, VLAN 99 dédié, Telnet et <code>enable password</code> supprimés.</li>
  <li><strong>Reste à faire</strong> : routage entre VLAN sur RT-SIE-01 par le trunk déjà prêt (m08-c03), listes de contrôle d'accès entre VLAN (m08-c05), relais DHCP vers SRV-DC01 (m09-c05), envoi des journaux et alertes des commutateurs à la supervision (m14-c02), et, à terme, authentification 802.1X des équipements.</li>
</ul>

<h3>8. Erreurs fréquentes</h3>
<ul>
  <li>VLAN créés sur les commutateurs d'étage mais pas sur SW-SIE-01 : le trafic ne traverse pas le cœur (VLAN absent du troisième bloc de <code>show interfaces trunk</code>).</li>
  <li>VLAN natif modifié d'un seul côté : messages <code>NATIVE_VLAN_MISMATCH</code>.</li>
  <li><code>switchport trunk allowed vlan 40</code> au lieu de <code>add 40</code> lors d'un ajout : tous les autres VLAN coupés.</li>
  <li>PortFast ou BPDU Guard appliqués par erreur à une plage qui inclut un trunk ou un membre de Po1 : port en err-disabled dès la première BPDU.</li>
  <li>Membre de Po1 modifié seul : membre suspendu (<em>s</em>).</li>
  <li>Oubli des ports de confiance DHCP snooping : plus aucun poste n'obtient d'adresse une fois le serveur légitime en place.</li>
  <li>Oubli de <code>copy running-config startup-config</code> : configurations et adresses collantes perdues au premier redémarrage.</li>
</ul>`,
  grille: [
    { critere: "Plan de VLAN, table d'affectation complète et justifiée, schéma de la maquette", points: 3 },
    { critere: "Configuration de base et administration sécurisée : SSH version 2 seul, comptes nominatifs, SVI dans le VLAN 99, Vlan1 désactivée, passerelle", points: 3 },
    { critere: "VLAN et ports d'accès : VTP transparent, sept VLAN nommés partout, ports statiques avec VLAN voix, VLAN parking, aucun port dans le VLAN 1", points: 3 },
    { critere: "Trunks : mode statique aux deux extrémités, natif 999, listes de VLAN minimales, DTP désactivé, trunk vers RT-SIE-01 préparé", points: 3 },
    { critere: "Spanning Tree et EtherChannel : Rapid PVST+, racine et secours conformes, PortFast et BPDU Guard sur l'accès seulement, Po1 LACP opérationnel, schéma juste", points: 3 },
    { critere: "Sécurité des ports et DHCP snooping fonctionnels, ports de confiance corrects", points: 2 },
    { critere: "Cahier de recette complet : onze tests réalisés, résultats expliqués, preuves fournies", points: 2 },
    { critere: "Configurations enregistrées et commentées, note de synthèse claire, aucun mot de passe réel", points: 1 }
  ]
});

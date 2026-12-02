COURSE.registerExos({
  id: "m07-c03",
  exercices: [
    {
      titre: "Décoder une étiquette 802.1Q",
      niveau: 1,
      enonce: `
<p>Dans une capture réalisée sur le trunk <code>Gi0/1</code> entre SW-SIE-01 et SW-SIE-02, vous relevez les quatre octets qui suivent l'adresse MAC source de deux trames :</p>
<ul>
  <li>trame A : <code>81 00 00 14</code> ;</li>
  <li>trame B : <code>81 00 A0 1E</code>.</li>
</ul>
<ol>
  <li>À quoi reconnaît-on qu'il s'agit de trames étiquetées ?</li>
  <li>Pour chaque trame, donnez la priorité (PCP), le bit DEI et le numéro de VLAN, puis le service de Transports Durand concerné.</li>
  <li>La trame B transporte 1 500 octets de données. Quelle est la taille de la trame sur le trunk, et que devient-elle quand SW-SIE-02 la remet sur le port d'accès d'un téléphone ? Corrigez l'énoncé si besoin.</li>
  <li>Pourquoi le numéro de VLAN le plus élevé utilisable est-il 4094 ?</li>
</ol>`,
      correction: `
<ol>
  <li>Les deux premiers octets valent <code>0x8100</code> : c'est le <strong>TPID</strong>, placé là où l'on attendrait l'EtherType. Il signale une étiquette 802.1Q de 4 octets.</li>
  <li>Les deux octets suivants se lisent en binaire : 3 bits de PCP, 1 bit de DEI, 12 bits de VID.
    <ul>
      <li>Trame A : <code>00 14</code> = 0000 0000 0001 0100. PCP = 000 (0), DEI = 0, VID = 0000 0001 0100 = 0x014 = <strong>20</strong> : VLAN UTILISATEURS, trafic ordinaire sans priorité.</li>
      <li>Trame B : <code>A0 1E</code> = 1010 0000 0001 1110. PCP = 101 (<strong>5</strong>), DEI = 0, VID = 0x01E = <strong>30</strong> : VLAN VOIP. La priorité 5 est celle qu'on attribue habituellement à la voix.</li>
    </ul>
  </li>
  <li>Avec 1 500 octets de données, la trame étiquetée mesure 6 + 6 + 4 + 2 + 1 500 + 4 = <strong>1 522 octets</strong> (1 518 sans étiquette). Mais un téléphone IP ne se trouve pas derrière un port d'accès « ordinaire » : avec le VLAN voix, le téléphone <strong>reçoit et émet sa voix étiquetée</strong> dans le VLAN 30 ; SW-SIE-02 conserve donc l'étiquette vers lui. C'est le PC branché derrière le téléphone qui reçoit des trames sans étiquette, dans le VLAN 20.</li>
  <li>Le VID tient sur 12 bits, soit 4 096 valeurs (0 à 4095) ; 0 et 4095 sont réservés, d'où les VLAN 1 à 4094.</li>
</ol>`
    },
    {
      titre: "Prévoir le résultat de la négociation DTP",
      niveau: 1,
      enonce: `
<p>Pour chaque paire de ports reliés par un câble, indiquez si le lien devient un trunk, un lien d'accès ou un lien incohérent, et jugez la configuration.</p>
<ol>
  <li>Deux Catalyst 2960 neufs, reliés par leurs <code>Gi0/1</code>, sans aucune configuration.</li>
  <li><code>switchport mode dynamic desirable</code> d'un côté, configuration par défaut de l'autre.</li>
  <li><code>switchport mode trunk</code> et <code>switchport nonegotiate</code> d'un côté, configuration par défaut de l'autre.</li>
  <li><code>switchport mode trunk</code> et <code>switchport nonegotiate</code> des deux côtés.</li>
  <li>Une prise murale dont le port est resté dans la configuration par défaut, sur laquelle quelqu'un branche un portable capable d'émettre des messages DTP proposant un trunk.</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Lien d'accès</strong> dans le VLAN 1 : le mode par défaut d'un 2960 récent est <em>dynamic auto</em>, qui accepte un trunk mais ne le propose pas. Deux ports « auto » ne forment jamais de trunk, source classique de confusion en TP.</li>
  <li><strong>Trunk</strong> : le port <em>desirable</em> propose, le port <em>auto</em> accepte. Cela fonctionne, mais c'est une configuration à proscrire : aucun port ne doit rester en mode dynamique.</li>
  <li><strong>Lien incohérent</strong> : avec <code>nonegotiate</code>, le premier port n'envoie aucun message DTP ; l'autre, en <em>auto</em>, n'en reçoit pas et reste en accès. Un côté étiquette, l'autre non : le trafic ne passe que très partiellement. C'est le piège signalé par le cours.</li>
  <li><strong>Trunk</strong> statique, sans DTP : c'est la configuration recommandée, complétée par le VLAN natif dédié et la liste des VLAN autorisés.</li>
  <li><strong>Trunk</strong> : le port <em>dynamic auto</em> accepte la proposition. C'est l'attaque par <strong>usurpation de commutateur</strong> : le portable peut émettre et recevoir dans tous les VLAN autorisés. Parade : <code>switchport mode access</code> sur tous les ports d'accès, et ports inutilisés désactivés dans le VLAN parking.</li>
</ol>`
    },
    {
      titre: "Configurer les VLAN et les trunks de SW-SIE-02",
      niveau: 2,
      enonce: `
<p>SW-SIE-02 a reçu sa configuration de base (m07-c02). En vous appuyant sur la table d'affectation des ports du cours, écrivez les commandes qui :</p>
<ol>
  <li>neutralisent VTP ;</li>
  <li>créent et nomment tous les VLAN du plan de Transports Durand, VLAN techniques compris ;</li>
  <li>configurent <code>Fa0/1</code> à <code>Fa0/20</code> pour des postes avec téléphone IP ;</li>
  <li>placent les ports inutilisés dans le VLAN parking ;</li>
  <li>configurent le lien montant et le lien de secours en trunks conformes aux bonnes pratiques.</li>
</ol>
<p>Indiquez ensuite les trois commandes de vérification et ce que vous attendez de chacune.</p>`,
      correction: `
<pre><code class="lang-cisco">configure terminal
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
 interface range FastEthernet0/1 - 20
  switchport mode access
  switchport access vlan 20
  switchport voice vlan 30
  no shutdown
 exit
 interface range FastEthernet0/21 - 23 , GigabitEthernet0/2
  switchport mode access
  switchport access vlan 998
  description INUTILISE
  shutdown
 exit
 interface range GigabitEthernet0/1 , FastEthernet0/24
  switchport mode trunk
  switchport trunk native vlan 999
  switchport trunk allowed vlan 10,20,30,40,99
  switchport nonegotiate
  no shutdown
 end
copy running-config startup-config</code></pre>
<ul>
  <li><strong>Tous</strong> les VLAN sont créés, même le 10 qui n'a aucun port d'accès sur SW-SIE-02 : SW-SIE-02 le transporte sur le lien de secours vers SW-SIE-03, et un commutateur ne transmet pas sur un trunk un VLAN qu'il ne connaît pas.</li>
  <li>Le VLAN natif 999 n'est pas dans la liste des VLAN autorisés : aucune trame de données sans étiquette ne circule. Le VLAN 1 n'y est pas non plus.</li>
  <li>La même configuration de trunk doit être appliquée aux extrémités opposées : <code>Gi0/1</code> de SW-SIE-01 et <code>Fa0/24</code> de SW-SIE-03.</li>
  <li>Sur un équipement en production joint par SSH, on commence par <code>reload in 10</code> et l'on configure l'extrémité la plus éloignée en premier.</li>
</ul>
<p>Vérifications :</p>
<ul>
  <li><code>show vlan brief</code> : les sept VLAN existent ; <code>Fa0/1</code> à <code>Fa0/20</code> dans le VLAN 20, les ports inutilisés dans le 998 ; les trunks n'apparaissent pas ;</li>
  <li><code>show interfaces trunk</code> : <code>Gi0/1</code> et <code>Fa0/24</code> en mode <em>on</em>, natif 999, VLAN 10, 20, 30, 40 et 99 autorisés et actifs ;</li>
  <li><code>show interfaces FastEthernet0/5 switchport</code> : <em>static access</em>, <em>Negotiation of Trunking: Off</em>, VLAN d'accès 20, VLAN voix 30.</li>
</ul>`
    },
    {
      titre: "Lire les sorties de SW-SIE-03 et trouver trois erreurs",
      niveau: 2,
      enonce: `
<p>Depuis la reconfiguration de SW-SIE-03 par un stagiaire, les téléphones du premier étage ne fonctionnent plus, et le journal de SW-SIE-01 affiche régulièrement un message. Exemples représentatifs :</p>
<pre class="terminal">SW-SIE-01# show logging | include NATIVE
%CDP-4-NATIVE_VLAN_MISMATCH: Native VLAN mismatch discovered on GigabitEthernet0/2 (999), with SW-SIE-03 GigabitEthernet0/1 (1).</pre>
<pre class="terminal">SW-SIE-03# show interfaces trunk

Port        Mode             Encapsulation  Status        Native vlan
Gi0/1       on               802.1q         trunking      1

Port        Vlans allowed on trunk
Gi0/1       10,20,30,40,99

Port        Vlans allowed and active in management domain
Gi0/1       10,20,40,99

Port        Vlans in spanning tree forwarding state and not pruned
Gi0/1       10,20,40,99</pre>
<pre class="terminal">SW-SIE-03# show interfaces FastEthernet0/24 switchport
Name: Fa0/24
Switchport: Enabled
Administrative Mode: dynamic auto
Operational Mode: static access
Administrative Trunking Encapsulation: dot1q
Operational Trunking Encapsulation: native
Negotiation of Trunking: On
Access Mode VLAN: 1 (default)
Trunking Native Mode VLAN: 1 (default)
Voice VLAN: none</pre>
<p>Identifiez les trois erreurs, leurs conséquences, et donnez les commandes de correction sur SW-SIE-03.</p>`,
      correction: `
<ol>
  <li><strong>VLAN natif discordant sur <code>Gi0/1</code></strong> : SW-SIE-03 utilise le VLAN 1, SW-SIE-01 le VLAN 999 (message CDP et colonne <em>Native vlan</em>). Les trames sans étiquette d'un côté arrivent dans un autre VLAN de l'autre côté ; selon les versions, Spanning Tree peut aussi bloquer le port. Correction : <code>switchport trunk native vlan 999</code>.</li>
  <li><strong>VLAN 30 non créé sur SW-SIE-03</strong> : il est autorisé (deuxième bloc) mais absent du troisième bloc, « autorisés et actifs ». Les ports d'accès ont beau avoir <code>switchport voice vlan 30</code>, le commutateur ne transporte pas ce VLAN : c'est la panne des téléphones. Correction : <code>vlan 30</code> puis <code>name VOIP</code>.</li>
  <li><strong><code>Fa0/24</code> n'est pas un trunk</strong> : il est resté en <em>dynamic auto</em> et fonctionne en accès dans le VLAN 1 (il est d'ailleurs absent de <code>show interfaces trunk</code>). Face à un <code>Fa0/24</code> de SW-SIE-02 en trunk statique avec <code>nonegotiate</code>, le lien de secours est incohérent : il ne servirait à rien en cas de panne de <code>Gi0/1</code>. Correction : configuration de trunk complète.</li>
</ol>
<pre><code class="lang-cisco">SW-SIE-03# configure terminal
SW-SIE-03(config)# vlan 30
SW-SIE-03(config-vlan)# name VOIP
SW-SIE-03(config-vlan)# exit
SW-SIE-03(config)# interface GigabitEthernet0/1
SW-SIE-03(config-if)# switchport trunk native vlan 999
SW-SIE-03(config-if)# exit
SW-SIE-03(config)# interface FastEthernet0/24
SW-SIE-03(config-if)# switchport mode trunk
SW-SIE-03(config-if)# switchport trunk native vlan 999
SW-SIE-03(config-if)# switchport trunk allowed vlan 10,20,30,40,99
SW-SIE-03(config-if)# switchport nonegotiate
SW-SIE-03(config-if)# end
SW-SIE-03# show interfaces trunk
SW-SIE-03# copy running-config startup-config</code></pre>
<p>Après correction, le message de discordance cesse, <code>Gi0/1</code> et <code>Fa0/24</code> apparaissent tous deux avec le natif 999, et le VLAN 30 figure dans les quatre blocs (sauf, pour <code>Fa0/24</code>, dans le dernier si Spanning Tree bloque ce lien redondant, ce qui est normal : voir m07-c04).</p>`
    },
    {
      titre: "Quatre incidents de VLAN chez Transports Durand",
      niveau: 3,
      enonce: `
<p>Pour chaque incident, expliquez le mécanisme, la vérification qui le prouve et la correction. Dites aussi comment l'éviter à l'avenir.</p>
<ol>
  <li>Un technicien veut autoriser le VLAN 40 vers SW-SIE-03 pour deux nouvelles bornes Wi-Fi. Sur <code>Gi0/2</code> de SW-SIE-01, il saisit <code>switchport trunk allowed vlan 40</code>, alors que le lien de secours Fa0/24 est débranché pour maintenance. Sa session SSH se fige aussitôt et les téléphones de l'étage redémarrent.</li>
  <li>Une nouvelle comptable de PC-SIE-031 obtient une adresse <code>10.10.40.57</code> ; elle accède à Internet mais ni aux lecteurs réseau ni à l'application de comptabilité.</li>
  <li>Pour « faire le ménage », un administrateur saisit <code>no vlan 20</code> sur SW-SIE-02, pensant que les ports reviendraient dans le VLAN 1. Tous les postes de l'étage perdent le réseau et les ports <code>Fa0/1</code> à <code>Fa0/20</code> ont disparu de <code>show vlan brief</code>.</li>
  <li>Un commutateur de prêt, qui avait servi aux essais d'un prestataire, est branché en trunk sur SW-SIE-01 pendant la réparation de SW-SIE-03. Quelques secondes plus tard, tous les postes du siège perdent le réseau, et <code>show vlan brief</code> ne montre plus que le VLAN 1 et les VLAN 1002 à 1005 sur les trois commutateurs, qui sont restés en mode VTP serveur.</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Liste remplacée au lieu d'être complétée.</strong> <code>switchport trunk allowed vlan</code> suivi d'une liste <strong>remplace</strong> la liste : seul le VLAN 40 passe encore, les VLAN 20, 30 et 99 (dont l'administration, d'où la session figée) sont coupés. Preuve : deuxième bloc de <code>show interfaces trunk</code> sur SW-SIE-01, à lire en console. Correction : <code>switchport trunk allowed vlan add 10,20,30,99</code>. La bonne commande était <code>switchport trunk allowed vlan add 40</code>. Prévention : toujours le mot-clé <code>add</code>, et <code>reload in 10</code> avant toute modification d'un trunk à distance.</li>
  <li><strong>Port dans le mauvais VLAN.</strong> L'adresse en <code>10.10.40.0/24</code> prouve que le port du poste est dans le VLAN 40 WIFI-INVITES, qui n'accède qu'à Internet. Vérification : <code>show interfaces status</code> ou <code>show vlan brief</code> sur le commutateur de l'étage, en cherchant le port relié à PC-SIE-031. Correction : <code>switchport access vlan 20</code> sur ce port, puis renouvellement du bail sur le poste (<code>ipconfig /renew</code>). Prévention : tenir à jour la table d'affectation des ports et décrire chaque port.</li>
  <li><strong>Suppression d'un VLAN utilisé.</strong> Les ports ne reviennent pas dans le VLAN 1 : ils restent affectés à un VLAN inexistant et deviennent <strong>inactifs</strong>, d'où leur disparition de <code>show vlan brief</code>. <code>show interfaces FastEthernet0/1 switchport</code> montre encore <em>Access Mode VLAN: 20</em>. Correction : recréer le VLAN (<code>vlan 20</code>, <code>name UTILISATEURS</code>) ; les ports reprennent immédiatement. Prévention : avant de supprimer un VLAN, réaffecter ses ports.</li>
  <li><strong>Écrasement par VTP.</strong> Le commutateur de prêt, en mode serveur, dans le même domaine VTP et avec un numéro de révision supérieur, a diffusé sa base qui ne contenait que le VLAN 1 : les trois commutateurs l'ont adoptée, et tous les ports d'accès sont devenus inactifs. Vérification : <code>show vtp status</code> (numéro de révision et commutateur à l'origine de la dernière modification). Correction : débrancher le commutateur de prêt, passer les commutateurs du siège en <code>vtp mode transparent</code>, recréer tous les VLAN sur chacun à partir de la table du cours ou d'une sauvegarde. Prévention : VTP transparent partout, et tout équipement de secours remis à zéro (<code>erase startup-config</code>, <code>delete flash:vlan.dat</code>) avant raccordement. En mode transparent, les VLAN figurent en outre dans la running-config et sont sauvegardés avec elle.</li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Deux postes sont branchés sur le même commutateur, l'un dans le VLAN 20, l'autre dans le VLAN 40. Que se passe-t-il quand le premier émet une requête ARP ?", choix: ["Elle n'est inondée que sur les ports du VLAN 20 : le second poste ne la reçoit pas", "Elle est inondée sur tous les ports du commutateur", "Elle est transmise au second poste par le trunk", "Elle est convertie en unicast par le commutateur"], bonne: 0, explication: "Le commutateur n'inonde une diffusion que sur les ports du même VLAN : chaque VLAN est un domaine de diffusion distinct. Pour communiquer, les deux postes doivent passer par un routeur (m08-c03)." },
      { q: "Combien d'octets l'étiquette 802.1Q ajoute-t-elle à une trame Ethernet, et où s'insère-t-elle ?", choix: ["2 octets, avant l'adresse MAC de destination", "8 octets, à la fin de la trame", "4 octets, entre l'adresse MAC source et l'EtherType", "4 octets, après le FCS"], bonne: 2, explication: "L'étiquette de 4 octets (TPID 0x8100, PCP, DEI, VID) s'insère après l'adresse MAC source, à l'emplacement de l'EtherType, qui est décalé. La trame maximale passe de 1 518 à 1 522 octets, et le FCS est recalculé." },
      { q: "Sur combien de bits est codé le numéro de VLAN dans l'étiquette 802.1Q ?", choix: ["8 bits", "12 bits", "16 bits", "10 bits"], bonne: 1, explication: "Le VID tient sur 12 bits, soit 4 096 valeurs ; 0 et 4095 étant réservés, les VLAN utilisables vont de 1 à 4094. Les 16 bits correspondent au TPID, et les 3 bits de PCP à la priorité." },
      { q: "Pourquoi Transports Durand utilise-t-il le VLAN 999 comme VLAN natif de ses trunks ?", choix: ["Parce que le VLAN 1 ne peut pas transporter de trafic", "Parce que 802.1Q impose un VLAN natif supérieur à 900", "Pour économiser des adresses IP", "Pour qu'aucun port d'accès n'appartienne au VLAN natif, ce qui contre le double étiquetage"], bonne: 3, explication: "Le double étiquetage n'est possible que depuis un port d'accès du VLAN natif. Un VLAN natif dédié, sans port d'accès ni adresse, rend l'attaque impossible. Le VLAN 1 fonctionnerait techniquement, et 802.1Q n'impose aucune plage." },
      { q: "Le journal de SW-SIE-01 affiche %CDP-4-NATIVE_VLAN_MISMATCH sur Gi0/1. Que vérifiez-vous ?", choix: ["La vitesse et le duplex de Gi0/1", "Le VLAN natif configuré aux deux extrémités du trunk", "La version de VTP", "Le VLAN voix des ports d'accès"], bonne: 1, explication: "CDP signale que les deux extrémités du trunk n'ont pas le même VLAN natif ; les trames sans étiquette changeraient de VLAN en traversant le lien. On aligne switchport trunk native vlan des deux côtés. Les autres paramètres ne produisent pas ce message." },
      { q: "Quel est le mode DTP par défaut des ports d'un Catalyst 2960 avec les versions d'IOS courantes, et que donnent deux de ces ports reliés entre eux ?", choix: ["dynamic auto : un lien d'accès, pas de trunk", "dynamic desirable : un trunk", "trunk : un trunk", "access : un lien d'accès"], bonne: 0, explication: "dynamic auto accepte de former un trunk mais ne le propose pas : deux ports auto restent en accès dans le VLAN 1. D'anciennes versions utilisaient dynamic desirable, qui aurait formé un trunk." },
      { q: "Un trunk de SW-SIE-01 autorise les VLAN 10,20,30,99. Vous devez ajouter le VLAN 40. Quelle commande saisissez-vous ?", choix: ["switchport trunk allowed vlan 40", "switchport trunk allowed vlan all", "switchport trunk native vlan 40", "switchport trunk allowed vlan add 40"], bonne: 3, explication: "Le mot-clé add ajoute le VLAN à la liste existante. Sans lui, la liste est remplacée et seul le VLAN 40 passerait, ce qui couperait tous les autres. all ouvrirait tous les VLAN, et native vlan change le VLAN des trames sans étiquette." },
      { q: "Dans show interfaces trunk, le VLAN 30 figure dans le bloc « Vlans allowed on trunk » mais pas dans « Vlans allowed and active in management domain ». Quelle est la cause ?", choix: ["Spanning Tree bloque le VLAN 30 sur ce port", "Le VLAN 30 est le VLAN natif", "Le VLAN 30 n'existe pas sur ce commutateur", "Le port n'est pas un trunk"], bonne: 2, explication: "Le troisième bloc ne garde que les VLAN autorisés qui existent localement. Un VLAN absent de ce bloc n'a pas été créé : le commutateur ne le transporte pas. Un blocage Spanning Tree se verrait dans le quatrième bloc, et un port qui n'est pas trunk n'apparaîtrait pas du tout." },
      { q: "Un poste branché derrière un téléphone IP, sur un port configuré avec switchport access vlan 20 et switchport voice vlan 30, obtient quelle adresse ?", choix: ["Une adresse en 10.10.30.0/24", "Une adresse en 10.10.20.0/24", "Une adresse APIPA, car le port est en trunk", "L'adresse du téléphone"], bonne: 1, explication: "Le PC émet des trames sans étiquette, rangées dans le VLAN d'accès 20 : il obtient une adresse en 10.10.20.0/24. Seul le téléphone, informé du VLAN voix par CDP ou LLDP-MED, étiquette sa voix dans le VLAN 30. Le port reste un port d'accès." },
      { q: "Un administrateur saisit no vlan 20 sur un commutateur dont 20 ports sont dans ce VLAN. Que deviennent ces ports ?", choix: ["Ils restent affectés au VLAN 20 inexistant et deviennent inactifs", "Ils reviennent automatiquement dans le VLAN 1", "Ils passent dans le VLAN natif", "Ils deviennent des trunks"], bonne: 0, explication: "Les ports ne sont pas réaffectés : ils restent dans un VLAN qui n'existe plus et cessent de fonctionner ; ils disparaissent même de show vlan brief. Il faut réaffecter les ports avant de supprimer un VLAN, ou recréer le VLAN pour réparer." },
      { q: "Pourquoi recommande-t-on le mode VTP transparent dans une PME de trois commutateurs ?", choix: ["Parce qu'il propage automatiquement les VLAN", "Parce qu'il est obligatoire pour 802.1Q", "Parce qu'il empêche un commutateur de révision supérieure d'écraser la base des VLAN", "Parce qu'il accélère les trunks"], bonne: 2, explication: "En mode transparent, le commutateur gère ses propres VLAN et n'adopte pas les bases reçues : un commutateur de laboratoire en mode serveur ne peut plus effacer les VLAN du réseau. Le gain de la propagation est nul avec trois commutateurs, et VTP n'a aucun lien avec 802.1Q ni avec le débit." },
      { q: "Quelle configuration neutralise l'usurpation de commutateur sur les prises murales ?", choix: ["switchport mode dynamic desirable sur tous les ports", "Un VLAN natif identique sur tous les trunks", "La suppression du VLAN 1", "switchport mode access sur tous les ports d'accès, et les ports inutilisés désactivés dans le VLAN parking"], bonne: 3, explication: "Un port en mode access ne devient jamais trunk, quoi que propose l'équipement branché. Le mode desirable faciliterait au contraire l'attaque ; le VLAN natif dédié contre le double étiquetage, et le VLAN 1 ne peut pas être supprimé." },
      { q: "Un technicien relie deux commutateurs, configure les VLAN 10 et 20 sur chacun, met un poste du VLAN 10 de chaque côté, mais le ping entre les deux postes échoue. show interfaces trunk ne renvoie aucune ligne. Quelle est la cause ?", choix: ["Le VLAN 10 n'est pas autorisé sur le trunk", "Le lien n'est pas un trunk : les ports sont restés dans leur mode par défaut", "Les postes doivent être dans des VLAN différents", "Il manque une passerelle par défaut sur les postes"], bonne: 1, explication: "Un port absent de show interfaces trunk n'est pas un trunk : deux ports en dynamic auto forment un lien d'accès dans le VLAN 1, qui ne transporte pas le VLAN 10. Il faut switchport mode trunk aux deux extrémités. Une passerelle n'est pas nécessaire entre deux postes du même VLAN." }
    ]
  },
  tp: {
    titre: "Segmenter la maquette du siège en VLAN et relier les commutateurs par des trunks",
    duree: "2 h 30",
    objectif: "Créer le plan de VLAN de Transports Durand sur les trois commutateurs de la maquette Packet Tracer, configurer ports d'accès, VLAN voix, VLAN parking et trunks 802.1Q, prouver l'isolement entre VLAN et provoquer trois pannes classiques.",
    materiel: [
      "Cisco Packet Tracer 8.2 ou plus récent",
      "Trois commutateurs Catalyst 2960-24TT (SW-SIE-01, SW-SIE-02, SW-SIE-03), idéalement ceux du TP du chapitre m07-c02 avec leur configuration de base",
      "Un serveur (SRV-FIC01), trois PC (PC-SIE-001, PC-SIE-021, PC-ADMIN) et un portable (PC-INVITE)"
    ],
    etapes: [
      { titre: "Câbler la maquette", html: `
<pre class="schema">
                     SW-SIE-01
   SRV-FIC01 ─ Fa0/3 │ Fa0/12 ─ PC-ADMIN
            Gi0/1 ┌──┴──┐ Gi0/2
                  │     │
            Gi0/1 │     │ Gi0/1
            SW-SIE-02 ─ Fa0/24 ── Fa0/24 ─ SW-SIE-03
   PC-SIE-001 ─ Fa0/1                Fa0/1 ─ PC-SIE-021
   PC-INVITE  ─ Fa0/2
</pre>
<p>Adresses statiques : SRV-FIC01 <code>10.10.10.20/24</code> (passerelle <code>10.10.10.254</code>), PC-SIE-001 <code>10.10.20.11/24</code>, PC-SIE-021 <code>10.10.20.31/24</code> (passerelle <code>10.10.20.254</code>), PC-ADMIN <code>10.10.99.12/24</code> (passerelle <code>10.10.99.254</code>), PC-INVITE <code>10.10.40.50/24</code> (passerelle <code>10.10.40.254</code>). Les passerelles <code>.254</code> n'existent pas dans cette maquette : le routage entre VLAN est l'objet du chapitre m08-c03. Si vos commutateurs n'ont pas la configuration de base de m07-c02, donnez-leur au minimum leur nom d'hôte.</p>` },
      { titre: "Neutraliser VTP et créer les VLAN partout", html: `
<p>Sur <strong>chacun</strong> des trois commutateurs :</p>
<pre><code class="lang-cisco">configure terminal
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
 end
show vlan brief</code></pre>` },
      { titre: "Configurer les ports d'accès", html: `
<pre><code class="lang-cisco">SW-SIE-01(config)# interface FastEthernet0/3
SW-SIE-01(config-if)# switchport mode access
SW-SIE-01(config-if)# switchport access vlan 10
SW-SIE-01(config-if)# interface FastEthernet0/12
SW-SIE-01(config-if)# switchport mode access
SW-SIE-01(config-if)# switchport access vlan 99

SW-SIE-02(config)# interface range FastEthernet0/1 - 20
SW-SIE-02(config-if-range)# switchport mode access
SW-SIE-02(config-if-range)# switchport access vlan 20
SW-SIE-02(config-if-range)# switchport voice vlan 30
SW-SIE-02(config-if-range)# interface FastEthernet0/2
SW-SIE-02(config-if)# switchport access vlan 40

SW-SIE-03(config)# interface range FastEthernet0/1 - 16
SW-SIE-03(config-if-range)# switchport mode access
SW-SIE-03(config-if-range)# switchport access vlan 20
SW-SIE-03(config-if-range)# switchport voice vlan 30</code></pre>
<p>Le port <code>Fa0/2</code> de SW-SIE-02 est placé provisoirement dans le VLAN 40 pour simuler un visiteur. Placez ensuite sur chaque commutateur tous les ports qui ne sont pas câblés dans cette maquette dans le VLAN 998 et désactivez-les (par exemple <code>interface range FastEthernet0/21 - 23 , GigabitEthernet0/2</code> sur SW-SIE-02). Vérifiez avec <code>show vlan brief</code>.</p>` },
      { titre: "Configurer les trunks aux deux extrémités", html: `
<pre><code class="lang-cisco">SW-SIE-01(config)# interface range GigabitEthernet0/1 - 2
SW-SIE-02(config)# interface range GigabitEthernet0/1 , FastEthernet0/24
SW-SIE-03(config)# interface range GigabitEthernet0/1 , FastEthernet0/24</code></pre>
<p>puis, dans chacun de ces trois modes <code>config-if-range</code> :</p>
<pre><code class="lang-cisco">switchport mode trunk
switchport trunk native vlan 999
switchport trunk allowed vlan 10,20,30,40,99
switchport nonegotiate
no shutdown</code></pre>
<p>Pendant la configuration, guettez le message <code>NATIVE_VLAN_MISMATCH</code> sur le commutateur que vous n'avez pas encore modifié : il disparaît quand les deux extrémités sont alignées. Vérifiez sur chaque commutateur avec <code>show interfaces trunk</code> et lisez les quatre blocs. Sur le lien <code>Fa0/24</code>, un port est en général bloqué par Spanning Tree (dernier bloc incomplet d'un côté) : c'est normal, c'est l'objet du chapitre m07-c04.</p>` },
      { titre: "Prouver la connectivité et l'isolement", html: `
<ul>
  <li>Depuis PC-SIE-001, <code>ping 10.10.20.31</code> (PC-SIE-021) : <strong>succès</strong>. Les deux postes sont dans le VLAN 20, sur deux commutateurs différents ; la trame traverse SW-SIE-01 étiquetée 20.</li>
  <li>Depuis PC-SIE-001, <code>ping 10.10.10.20</code> (SRV-FIC01) : <strong>échec</strong>, VLAN différent et pas encore de routage.</li>
  <li>Depuis PC-INVITE, <code>ping 10.10.20.11</code> : <strong>échec</strong>, même en changeant provisoirement l'adresse de PC-INVITE en <code>10.10.20.50</code> : un poste du VLAN 40 ne peut joindre le VLAN 20 sans routeur.</li>
  <li>Depuis PC-ADMIN, <code>ping 10.10.99.2</code> et <code>ping 10.10.99.3</code> (si les SVI du TP m07-c02 sont configurées) : <strong>succès</strong>, le VLAN 99 traverse les trunks.</li>
</ul>
<p>En mode Simulation, suivez un ping de PC-SIE-001 vers PC-SIE-021 et ouvrez le détail du PDU sur le trunk <code>Gi0/1</code> : repérez l'en-tête 802.1Q et le VLAN 20.</p>` },
      { titre: "Panne 1 : la liste autorisée remplacée", html: `
<pre><code class="lang-cisco">SW-SIE-01(config)# interface GigabitEthernet0/2
SW-SIE-01(config-if)# switchport trunk allowed vlan 40
SW-SIE-01(config-if)# do show interfaces trunk</code></pre>
<p>Relancez le ping de PC-SIE-001 vers PC-SIE-021 : selon l'état de Spanning Tree, il échoue ou emprunte le lien de secours. Constatez dans <code>show interfaces trunk</code> que seul le VLAN 40 est autorisé sur <code>Gi0/2</code>. Réparez avec <code>switchport trunk allowed vlan add 10,20,30,99</code> et vérifiez.</p>` },
      { titre: "Panne 2 : un VLAN supprimé", html: `
<pre><code class="lang-cisco">SW-SIE-03(config)# no vlan 20
SW-SIE-03(config)# do show vlan brief
SW-SIE-03(config)# do show interfaces FastEthernet0/1 switchport</code></pre>
<p>Les ports <code>Fa0/1</code> à <code>Fa0/16</code> ont disparu de <code>show vlan brief</code>, mais le port affiche toujours <em>Access Mode VLAN: 20</em>, et PC-SIE-021 est isolé. Recréez le VLAN (<code>vlan 20</code>, <code>name UTILISATEURS</code>) et constatez le retour immédiat du ping.</p>` },
      { titre: "Panne 3 : deux commutateurs neufs", html: `
<p>Ajoutez un quatrième 2960 neuf, sans configuration, relié à un 2960 neuf supplémentaire par <code>Gi0/1</code>. Sur l'un d'eux, saisissez <code>show interfaces trunk</code> puis <code>show interfaces GigabitEthernet0/1 switchport</code> : aucun trunk n'est formé (<em>dynamic auto</em> des deux côtés, mode opérationnel <em>static access</em>). Passez un seul côté en <code>switchport mode dynamic desirable</code> et observez le trunk se former, puis expliquez pourquoi cette configuration reste à proscrire. Supprimez ces deux commutateurs, et enregistrez la configuration des trois commutateurs de la maquette.</p>` }
    ],
    verification: [
      "show vlan brief montre les VLAN 10, 20, 30, 40, 99, 998 et 999 sur les trois commutateurs, avec les ports d'accès dans le bon VLAN",
      "show interfaces trunk montre Gi0/1, Gi0/2 (SW-SIE-01) et Gi0/1, Fa0/24 (SW-SIE-02 et SW-SIE-03) en mode on, natif 999, VLAN 10,20,30,40,99 autorisés",
      "Le ping PC-SIE-001 vers PC-SIE-021 réussit ; les pings vers SRV-FIC01 et depuis PC-INVITE échouent",
      "L'en-tête 802.1Q avec le VLAN 20 a été observé sur le trunk en mode simulation",
      "Les pannes de liste autorisée et de VLAN supprimé ont été provoquées, expliquées et réparées",
      "Aucun port ne reste en mode dynamique dans la maquette (show interfaces switchport)"
    ],
    pourAllerPlusLoin: `
<p>Ajoutez un téléphone IP 7960 sur un port de SW-SIE-02 (il doit être alimenté par son adaptateur dans Packet Tracer) et observez dans <code>show interfaces switchport</code> le VLAN voix. Sans serveur DHCP ni serveur d'appels, le téléphone n'obtiendra pas d'adresse : la suite relève des modules m08 et m09. Rédigez ensuite la table d'affectation des ports de votre maquette sur le modèle du cours : elle servira de base au projet du module.</p>`
  }
});

COURSE.registerExos({
  id: "m07-c05",
  exercices: [
    {
      titre: "Prévoir la formation d'un agrégat",
      niveau: 1,
      enonce: `
<p>Pour chaque paire de configurations appliquées aux deux extrémités de deux câbles parallèles, dites si un agrégat se forme, avec quel protocole, et jugez la configuration.</p>
<ol>
  <li><code>channel-group 1 mode active</code> des deux côtés.</li>
  <li><code>channel-group 1 mode passive</code> des deux côtés.</li>
  <li><code>channel-group 1 mode active</code> d'un côté, <code>channel-group 1 mode passive</code> de l'autre.</li>
  <li><code>channel-group 1 mode desirable</code> d'un côté, <code>channel-group 1 mode active</code> de l'autre.</li>
  <li><code>channel-group 1 mode on</code> d'un côté, <code>channel-group 1 mode active</code> de l'autre.</li>
  <li><code>channel-group 3 mode active</code> sur SW-SIE-02, <code>channel-group 1 mode active</code> sur SW-SIE-03.</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Agrégat LACP formé.</strong> C'est la configuration recommandée : standard, avec vérification que les liens aboutissent au même voisin et retrait automatique d'un lien défaillant.</li>
  <li><strong>Aucun agrégat</strong> : les deux côtés attendent une proposition, personne ne la fait. Les deux liens restent indépendants, et Spanning Tree en bloque un.</li>
  <li><strong>Agrégat LACP formé</strong> : le côté actif propose, le côté passif répond. Fonctionnel, mais <em>active</em> des deux côtés est plus simple à documenter.</li>
  <li><strong>Aucun agrégat</strong> : <em>desirable</em> est un mode PAgP, <em>active</em> un mode LACP ; les deux protocoles sont incompatibles.</li>
  <li><strong>Pas d'agrégat cohérent</strong> : le côté <em>on</em> regroupe ses ports sans rien vérifier, l'autre ne reçoit aucune réponse LACP et laisse ses ports isolés. Risque de boucle. Le mode <em>on</em> est à réserver aux équipements qui ne parlent aucun protocole, et alors des deux côtés.</li>
  <li><strong>Agrégat LACP formé</strong> : le numéro de groupe n'a qu'une valeur locale. On utilise néanmoins par convention le même numéro des deux côtés pour faciliter la lecture.</li>
</ol>`
    },
    {
      titre: "Choisir et comprendre les modes de violation",
      niveau: 1,
      enonce: `
<p>La sécurité des ports est activée sur SW-SIE-02.</p>
<ol>
  <li>Le port <code>Fa0/9</code> raccorde une imprimante seule ; il est configuré avec <code>switchport port-security</code>, <code>maximum 1</code> et <code>mac-address sticky</code>. L'imprimante a été apprise. Un visiteur débranche l'imprimante et branche son portable. Que se passe-t-il en mode <code>shutdown</code>, en mode <code>restrict</code>, en mode <code>protect</code> ? Pour chacun, l'imprimante fonctionnerait-elle si on la rebranchait aussitôt ?</li>
  <li>Quel mode recommandez-vous pour les ports utilisateurs, et pourquoi le cours déconseille-t-il <code>protect</code> ?</li>
  <li>Combien d'adresses faut-il autoriser sur un port qui accueille un téléphone IP avec un poste branché derrière ? Et sur le port d'une imprimante ?</li>
  <li>L'imprimante, en panne, est remplacée par un modèle neuf. Que faut-il faire sur le commutateur, et pourquoi ?</li>
</ol>`,
      correction: `
<ol>
  <li>L'adresse du portable n'est pas l'adresse sécurisée, et le maximum (1) est atteint : c'est une <strong>violation</strong>.
    <ul>
      <li><code>shutdown</code> (défaut) : le port passe en <strong>err-disabled</strong>, message dans le journal, compteur incrémenté. L'imprimante rebranchée <strong>ne fonctionne pas</strong> : le port est coupé jusqu'à une réactivation manuelle (<code>shutdown</code> puis <code>no shutdown</code>) ou automatique (<code>errdisable recovery</code>).</li>
      <li><code>restrict</code> : les trames du portable sont rejetées, un message est émis et le compteur augmente ; le port reste actif. L'imprimante rebranchée <strong>fonctionne</strong>.</li>
      <li><code>protect</code> : les trames du portable sont rejetées en silence, sans message ni compteur ; l'imprimante rebranchée fonctionne.</li>
    </ul>
  </li>
  <li><code>shutdown</code>, retenu par Transports Durand : c'est le plus sûr et le plus visible, l'utilisateur appelle le support et l'anomalie est constatée. <code>restrict</code> est un bon compromis pour les ports qu'une coupure pénaliserait, à condition que les journaux soient supervisés. <code>protect</code> est déconseillé : il rejette sans rien signaler, personne ne saura qu'une intrusion a été tentée.</li>
  <li><strong>3</strong> pour un téléphone et un poste : la documentation Cisco recommande de compter deux adresses pour le téléphone (son adresse peut être apprise dans le VLAN voix et dans le VLAN de données), plus le poste. <strong>1</strong> pour une imprimante seule.</li>
  <li>L'ancienne adresse collante occupe toujours l'unique place : la nouvelle imprimante provoquerait une violation. Il faut retirer l'ancienne adresse (<code>no switchport port-security mac-address sticky</code> suivi de l'adresse), laisser la nouvelle s'apprendre, puis <strong>enregistrer</strong> avec <code>copy running-config startup-config</code>, car les adresses collantes sont écrites dans la running-config.</li>
</ol>`
    },
    {
      titre: "Mettre en place et dépanner le Port-channel 1",
      niveau: 2,
      enonce: `
<p>SW-SIE-02 est configuré comme dans le cours : <code>Fa0/23</code> et <code>Fa0/24</code> en trunk (natif 999, VLAN 10, 20, 30, 40 et 99, DTP désactivé) dans le groupe 1 en LACP actif.</p>
<ol>
  <li>Rédigez la configuration de l'autre extrémité, sur <strong>SW-SIE-03</strong>, en évitant toute boucle transitoire.</li>
  <li>Après votre intervention, un collègue modifie un seul port sur SW-SIE-03. Exemple représentatif :
<pre class="terminal">SW-SIE-03# show etherchannel summary
(légende des drapeaux omise)
Number of channel-groups in use: 1
Number of aggregators:           1

Group  Port-channel  Protocol    Ports
------+-------------+-----------+-----------------------------------------------
1      Po1(SU)         LACP      Fa0/23(s)   Fa0/24(P)</pre>
  Interprétez la sortie. Quelle est la cause probable, et comment l'éviter ?</li>
  <li>Sur un autre site, la même commande affiche <code>Po1(SD)</code> avec <code>Fa0/23(I)</code> et <code>Fa0/24(I)</code>. Que signifient ces drapeaux, et que vérifiez-vous en premier ?</li>
  <li>En fonctionnement normal, Po1 transporte-t-il des données sur la maquette ? Quel est son intérêt ?</li>
</ol>`,
      correction: `
<ol>
  <li>Configuration de SW-SIE-03 :
<pre><code class="lang-cisco">SW-SIE-03(config)# interface range FastEthernet0/23 - 24
SW-SIE-03(config-if-range)# shutdown
SW-SIE-03(config-if-range)# description Membre Po1 vers SW-SIE-02
SW-SIE-03(config-if-range)# switchport mode trunk
SW-SIE-03(config-if-range)# switchport trunk native vlan 999
SW-SIE-03(config-if-range)# switchport trunk allowed vlan 10,20,30,40,99
SW-SIE-03(config-if-range)# switchport nonegotiate
SW-SIE-03(config-if-range)# channel-group 1 mode active
SW-SIE-03(config-if-range)# exit
SW-SIE-03(config)# interface port-channel 1
SW-SIE-03(config-if)# description Po1 LACP vers SW-SIE-02
SW-SIE-03(config-if)# switchport mode trunk
SW-SIE-03(config-if)# switchport trunk native vlan 999
SW-SIE-03(config-if)# switchport trunk allowed vlan 10,20,30,40,99
SW-SIE-03(config-if)# switchport nonegotiate
SW-SIE-03(config-if)# exit
SW-SIE-03(config)# interface range FastEthernet0/23 - 24
SW-SIE-03(config-if-range)# no shutdown
SW-SIE-03(config-if-range)# end
SW-SIE-03# show etherchannel summary
SW-SIE-03# copy running-config startup-config</code></pre>
  Les ports sont désactivés pendant la configuration pour éviter qu'un port déjà agrégé et un port encore isolé ne forment une boucle transitoire. <code>Fa0/23</code> sort du VLAN parking et reçoit les mêmes paramètres que <code>Fa0/24</code> avant d'entrer dans le groupe.</li>
  <li>Po1 est de niveau 2 et en service (<em>SU</em>) ; <code>Fa0/24</code> est intégré (<em>P</em>), mais <code>Fa0/23</code> est <strong>suspendu</strong> (<em>s</em>) : un de ses paramètres n'est plus identique à celui des autres membres (liste de VLAN autorisés, VLAN natif, mode, vitesse ou duplex). Le collègue a modifié le membre au lieu du Port-channel. Prévention : toute modification ultérieure se fait <strong>sur l'interface Port-channel</strong>, qui la répercute sur ses membres. Correction : réaligner <code>Fa0/23</code> (ou réappliquer la configuration sur <code>interface port-channel 1</code>).</li>
  <li><em>SD</em> : le Port-channel est de niveau 2 mais hors service ; <em>I</em> : chaque port fonctionne isolé, car <strong>le voisin ne négocie pas</strong>. Premier contrôle : la configuration de l'autre extrémité (groupe absent, mode <em>on</em>, mode PAgP face à LACP, ou <em>passive</em> face à <em>passive</em>), avec <code>show lacp neighbor</code>, qui ne montrera aucun voisin LACP.</li>
  <li><strong>Non</strong> : Po1 occupe la position de l'ancien port alternatif <code>Fa0/24</code> de SW-SIE-03 ; Spanning Tree le bloque en bloc de ce côté. Son intérêt est la panne : si <code>Gi0/1</code> de SW-SIE-03 tombe, Po1 devient port racine et l'étage dispose de 200 Mbit/s au lieu de 100 ; et si l'un des deux câbles de secours est lui-même défectueux, Po1 reste actif sur l'autre, sans reconvergence.</li>
</ol>`
    },
    {
      titre: "Analyser un incident de sécurité des ports",
      niveau: 2,
      enonce: `
<p>Un commercial signale que ni son poste ni son téléphone du bureau 2.14 ne fonctionnent. Exemples représentatifs relevés sur SW-SIE-02 :</p>
<pre class="terminal">%PORT_SECURITY-2-PSECURE_VIOLATION: Security violation occurred, caused by MAC address 9c6b.0047.a1d2 on port FastEthernet0/14.
%PM-4-ERR_DISABLE: psecure-violation error detected on Fa0/14, putting Fa0/14 in err-disable state</pre>
<pre class="terminal">SW-SIE-02# show port-security interface FastEthernet0/14
Port Security              : Enabled
Port Status                : Secure-shutdown
Violation Mode             : Shutdown
Aging Time                 : 0 mins
Aging Type                 : Absolute
SecureStatic Address Aging : Disabled
Maximum MAC Addresses      : 3
Total MAC Addresses        : 3
Configured MAC Addresses   : 0
Sticky MAC Addresses       : 3
Last Source Address:Vlan   : 9c6b.0047.a1d2:20
Security Violation Count   : 1</pre>
<p>Par ailleurs, en contrôlant le port voisin <code>Fa0/15</code>, vous relevez cet extrait :</p>
<pre class="terminal">SW-SIE-02# show running-config interface FastEthernet0/15
interface FastEthernet0/15
 switchport access vlan 20
 switchport mode access
 switchport voice vlan 30
 switchport port-security maximum 3
 switchport port-security mac-address sticky
 spanning-tree portfast
 spanning-tree bpduguard enable</pre>
<ol>
  <li>Interprétez la sortie de <code>Fa0/14</code> : pourquoi le port est-il coupé, et pourquoi le téléphone ne fonctionne-t-il plus non plus ?</li>
  <li>Décrivez la marche à suivre complète, de l'appel à la clôture du ticket.</li>
  <li>Qu'est-ce qui ne va pas sur <code>Fa0/15</code> ? Quel est le risque ?</li>
  <li>Le responsable propose de configurer <code>errdisable recovery cause psecure-violation</code> pour « ne plus être dérangé ». Votre avis ?</li>
</ol>`,
      correction: `
<ol>
  <li>Le port avait déjà appris ses <strong>trois</strong> adresses autorisées (le maximum, toutes collantes). Une quatrième adresse, <code>9c6b.0047.a1d2</code>, est apparue dans le VLAN 20 : violation, et en mode <code>shutdown</code> le port passe en <strong>err-disabled</strong> (<em>Secure-shutdown</em>, compteur à 1). En err-disabled, <strong>tout</strong> le trafic du port est coupé, y compris celui du téléphone et du poste légitimes. Plusieurs adresses supplémentaires derrière une seule prise font penser à un petit commutateur ajouté sous le bureau.</li>
  <li>Démarche :
    <ul>
      <li>lire le journal et relever l'adresse fautive et le port ;</li>
      <li>se rendre sur place, identifier l'appareil (ici, comme dans le cas réel du cours, un petit commutateur personnel pour brancher un portable et une station d'accueil) et le <strong>retirer</strong> ;</li>
      <li>réactiver le port : <code>interface FastEthernet0/14</code>, <code>shutdown</code>, <code>no shutdown</code> ; vérifier <em>Secure-up</em> avec <code>show port-security interface FastEthernet0/14</code> et le retour du poste et du téléphone ;</li>
      <li>si un appareil légitime a remplacé l'ancien, retirer d'abord l'ancienne adresse collante et enregistrer ;</li>
      <li>traiter le besoin réel (une prise supplémentaire), documenter l'incident et clôturer le ticket.</li>
    </ul>
  </li>
  <li>La ligne <code>switchport port-security</code> <strong>manque</strong> : toutes les autres commandes ont été acceptées et enregistrées, mais la fonction n'est pas active. C'est l'oubli le plus courant selon le cours. Le port n'est donc pas protégé : n'importe quel nombre d'appareils peut s'y brancher, et l'attaque par débordement de table MAC (m07-c01) redevient possible. Correction : <code>interface FastEthernet0/15</code> puis <code>switchport port-security</code>, et vérification avec <code>show port-security interface FastEthernet0/15</code> (<em>Port Security : Enabled</em>).</li>
  <li>La réactivation automatique peut se justifier sur un site sans technicien, mais elle ne supprime pas la cause : avec le petit commutateur toujours branché, le port retomberait en err-disabled à chaque réactivation, et l'anomalie passerait inaperçue si personne ne surveille les journaux. Elle ne remplace ni l'intervention ni la supervision (m14-c02). Sur Packet Tracer, sa prise en charge n'est d'ailleurs pas garantie.</li>
</ol>`
    },
    {
      titre: "Faux serveurs DHCP et agrégation mal configurée",
      niveau: 3,
      enonce: `
<p>Trois situations se présentent à Transports Durand.</p>
<p><strong>Situation A</strong>. Un lundi, six postes de l'Exploitation, sur SW-SIE-03, ont des adresses en <code>192.168.1.x</code> avec la passerelle <code>192.168.1.1</code>. Rédigez la configuration DHCP snooping de SW-SIE-03 (VLAN surveillés 20 et 30, relais DHCP assuré par RT-SIE-01, limitation à 15 messages par seconde sur les ports des postes) et expliquez le choix des ports de confiance.</p>
<p><strong>Situation B</strong>. Le lendemain de l'activation de DHCP snooping sur SW-SIE-02, plus aucun poste de l'étage n'obtient d'adresse ; les postes de SW-SIE-03 fonctionnent. Exemple représentatif :</p>
<pre class="terminal">SW-SIE-02# show ip dhcp snooping
Switch DHCP snooping is enabled
DHCP snooping is configured on following VLANs:
20,30
Insertion of option 82 is disabled
Interface                  Trusted    Rate limit (pps)
-----------------------    -------    ----------------
FastEthernet0/1            no         15
FastEthernet0/2            no         15
(lignes suivantes omises : aucun port de confiance)</pre>
<p><strong>Situation C</strong>. L'administrateur système a regroupé les deux cartes de SRV-HV01, branchées sur <code>Fa0/9</code> et <code>Fa0/10</code> de SW-SIE-01, en agrégation statique côté serveur. Côté commutateur, les deux ports sont restés des trunks indépendants. Le journal de SW-SIE-01 affiche des messages <code>MACFLAP_NOTIF</code> pour les adresses des machines virtuelles, qui subissent des pertes de paquets intermittentes.</p>
<p>Pour B et C, donnez la cause et la correction.</p>`,
      correction: `
<p><strong>Situation A : configuration de SW-SIE-03.</strong></p>
<pre><code class="lang-cisco">SW-SIE-03(config)# ip dhcp snooping
SW-SIE-03(config)# ip dhcp snooping vlan 20,30
SW-SIE-03(config)# no ip dhcp snooping information option
SW-SIE-03(config)# interface GigabitEthernet0/1
SW-SIE-03(config-if)# ip dhcp snooping trust
SW-SIE-03(config-if)# exit
SW-SIE-03(config)# interface port-channel 1
SW-SIE-03(config-if)# ip dhcp snooping trust
SW-SIE-03(config-if)# exit
SW-SIE-03(config)# interface range FastEthernet0/1 - 16
SW-SIE-03(config-if-range)# ip dhcp snooping limit rate 15
SW-SIE-03(config-if-range)# end
SW-SIE-03# show ip dhcp snooping</code></pre>
<ul>
  <li>Les deux commandes globales sont indispensables : l'une sans l'autre ne fait rien.</li>
  <li>Ports de confiance : <code>Gi0/1</code>, lien montant vers SW-SIE-01 par lequel arrivent les réponses relayées par RT-SIE-01, et <code>Po1</code>, par lequel elles arriveraient si <code>Gi0/1</code> tombait. Tous les autres ports, dont celui où le routeur personnel était branché, restent non fiables : les offres DHCP qui y arrivent sont détruites.</li>
  <li><code>no ip dhcp snooping information option</code> évite le rejet des demandes marquées par l'option 82, fréquent quand le relais est un routeur (à vérifier sur l'infrastructure réelle, m09-c05).</li>
  <li>Sur les postes touchés : <code>ipconfig /release</code> puis <code>ipconfig /renew</code>, après avoir retiré l'appareil, localisé grâce à la table MAC (m07-c01). Vérifier aussi que tous les ports libres sont désactivés dans le VLAN parking.</li>
</ul>
<p><strong>Situation B : aucun port de confiance.</strong> Les réponses du serveur légitime arrivent par <code>Gi0/1</code>, non fiable : elles sont détruites, et tout l'étage perd le DHCP. C'est l'erreur la plus courante, signalée par le cours. Correction : <code>ip dhcp snooping trust</code> sur <code>Gi0/1</code> et sur <code>Po1</code>, puis <code>show ip dhcp snooping</code> (les deux interfaces en <em>yes</em>) et renouvellement des baux.</p>
<p><strong>Situation C : agrégation d'un seul côté.</strong> Le serveur répartit ses trames sur ses deux cartes ; le commutateur, qui voit deux ports indépendants, apprend les mêmes adresses MAC tantôt sur <code>Fa0/9</code>, tantôt sur <code>Fa0/10</code> : battement d'adresse et pertes de paquets. Correction : un agrégat cohérent des deux côtés, LACP de préférence. Sur SW-SIE-01 :</p>
<pre><code class="lang-cisco">SW-SIE-01(config)# interface range FastEthernet0/9 - 10
SW-SIE-01(config-if-range)# shutdown
SW-SIE-01(config-if-range)# switchport mode trunk
SW-SIE-01(config-if-range)# switchport trunk native vlan 999
SW-SIE-01(config-if-range)# switchport trunk allowed vlan 10,99
SW-SIE-01(config-if-range)# switchport nonegotiate
SW-SIE-01(config-if-range)# channel-group 2 mode active
SW-SIE-01(config-if-range)# exit
SW-SIE-01(config)# interface port-channel 2
SW-SIE-01(config-if)# switchport mode trunk
SW-SIE-01(config-if)# switchport trunk native vlan 999
SW-SIE-01(config-if)# switchport trunk allowed vlan 10,99
SW-SIE-01(config-if)# switchport nonegotiate
SW-SIE-01(config-if)# exit
SW-SIE-01(config)# interface range FastEthernet0/9 - 10
SW-SIE-01(config-if-range)# no shutdown</code></pre>
<p>Côté hyperviseur, l'agrégat passe en mode LACP (802.3ad). Les messages de battement disparaissent et <code>show etherchannel summary</code> affiche <code>Po2(SU)</code> avec deux membres <em>P</em>.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Pourquoi deux câbles parallèles non agrégés entre deux commutateurs n'offrent-ils pas le double de débit ?", choix: ["Parce que les ports FastEthernet ne peuvent pas être reliés deux fois", "Parce que Spanning Tree bloque l'un des deux liens", "Parce que la table MAC ne peut retenir qu'un port par commutateur", "Parce que DTP désactive le second trunk"], bonne: 1, explication: "Les deux câbles forment une boucle : Spanning Tree en bloque un, départagé par l'identifiant de port. Le second ne sert qu'après une reconvergence. L'agrégation en fait un seul port logique, que Spanning Tree ne bloque pas en partie." },
      { q: "Un serveur copie un gros fichier vers un autre serveur à travers un EtherChannel de deux liens à 1 Gbit/s. Quel débit maximal peut atteindre cette copie ?", choix: ["2 Gbit/s", "500 Mbit/s", "Le débit dépend du VLAN natif", "1 Gbit/s"], bonne: 3, explication: "La répartition se fait par flux : toutes les trames d'un même flux empruntent le même lien membre. Une copie unique plafonne donc au débit d'un lien ; c'est l'ensemble des flux de nombreux équipements qui profite des 2 Gbit/s." },
      { q: "Quel protocole d'agrégation est normalisé par l'IEEE et compris par les cartes réseau des serveurs ?", choix: ["LACP", "PAgP", "DTP", "VTP"], bonne: 0, explication: "LACP (802.3ad à l'origine, aujourd'hui 802.1AX) est la norme, avec les modes active et passive. PAgP est propriétaire Cisco ; DTP négocie les trunks et VTP propage les VLAN." },
      { q: "Les deux extrémités d'un lien sont configurées en channel-group 1 mode passive. Que se passe-t-il ?", choix: ["Un agrégat LACP se forme", "Un agrégat PAgP se forme", "Aucun agrégat ne se forme, car personne ne propose", "Les ports passent en err-disabled"], bonne: 2, explication: "Le mode passive ne fait que répondre à une proposition LACP ; si les deux côtés attendent, rien ne se passe et les liens restent indépendants. Il faut au moins un côté en active, idéalement les deux." },
      { q: "Dans show etherchannel summary, un membre affiche le drapeau (s). Quelle en est la cause la plus probable ?", choix: ["Le membre est intégré et fonctionne", "Le voisin ne négocie pas", "Le câble est débranché", "Un paramètre du membre diffère de ceux des autres membres"], bonne: 3, explication: "s signifie suspendu : le commutateur écarte un membre dont la vitesse, le duplex, le mode, le VLAN natif ou la liste de VLAN diffèrent. P signale un membre intégré, I un port isolé faute de négociation du voisin, D un membre sans lien." },
      { q: "Où faut-il faire les modifications d'un agrégat déjà formé ?", choix: ["Sur l'interface Port-channel, qui les répercute sur ses membres", "Sur un seul membre, les autres suivent", "Sur chaque membre, l'un après l'autre, lien actif", "Dans le sous-mode VLAN"], bonne: 0, explication: "L'interface Port-channel répercute ses paramètres sur tous les membres. Modifier un seul membre crée l'incohérence qui le fait suspendre de l'agrégat." },
      { q: "Un technicien saisit switchport port-security maximum 3 et switchport port-security mac-address sticky sur un port, mais aucune violation n'est jamais détectée. Que manque-t-il probablement ?", choix: ["switchport port-security violation protect", "La commande switchport port-security qui active la fonction", "Un VLAN voix", "spanning-tree portfast"], bonne: 1, explication: "Sans switchport port-security, les autres commandes sont acceptées et enregistrées mais rien n'est appliqué : c'est l'oubli le plus courant. Le mode protect supprimerait au contraire tout signalement." },
      { q: "Sur un port en mode dynamic auto, la commande switchport port-security est refusée. Pourquoi ?", choix: ["Parce que la sécurité des ports exige un port configuré statiquement en accès ou en trunk", "Parce que le port n'a pas de VLAN voix", "Parce que le port est dans le VLAN 1", "Parce que PortFast n'est pas activé"], bonne: 0, explication: "Un port dynamique peut changer de rôle : IOS refuse d'y activer la sécurité des ports. Il faut d'abord switchport mode access. C'est une raison de plus de ne laisser aucun port en mode dynamique." },
      { q: "Quel mode de violation rejette les trames de l'adresse fautive, émet un message et incrémente le compteur, tout en laissant le port actif ?", choix: ["protect", "shutdown", "restrict", "sticky"], bonne: 2, explication: "restrict rejette et signale, sans couper le port. protect rejette en silence ; shutdown, le mode par défaut, met le port en err-disabled ; sticky n'est pas un mode de violation mais l'apprentissage collant des adresses." },
      { q: "Le commutateur a appris des adresses collantes la veille, puis a redémarré après une coupure de courant. Elles ont disparu. Pourquoi ?", choix: ["Les adresses collantes expirent après 300 secondes", "Le redémarrage efface toujours la sécurité des ports", "Une violation a eu lieu", "Elles étaient écrites dans la running-config, qui n'avait pas été enregistrée"], bonne: 3, explication: "Les adresses collantes sont inscrites dans la configuration en cours. Sans copy running-config startup-config, elles sont perdues au redémarrage, et le commutateur réapprend les premières adresses qui se présentent, y compris celle d'un éventuel intrus." },
      { q: "Un port d'accès de SW-SIE-02 est en err-disabled après une violation de sécurité. Le poste légitime est seul sur la prise. Que faites-vous pour le réactiver ?", choix: ["shutdown puis no shutdown sur l'interface, après avoir vérifié la cause", "no switchport port-security sur l'interface", "reload du commutateur", "clear mac address-table dynamic"], bonne: 0, explication: "Un port err-disabled se réactive par shutdown puis no shutdown, une fois la cause supprimée. Retirer la sécurité ou redémarrer le commutateur ne traite rien ; vider la table MAC ne réactive pas un port err-disabled." },
      { q: "Après l'activation de DHCP snooping sur un commutateur, plus aucun poste n'obtient d'adresse. Que vérifiez-vous en premier ?", choix: ["La durée du bail sur le serveur", "Que le lien montant vers le serveur ou le relais est déclaré ip dhcp snooping trust", "Que PortFast est actif sur le lien montant", "Que le VLAN natif est le 999"], bonne: 1, explication: "Sans port de confiance, les réponses du serveur légitime arrivent sur un port non fiable et sont détruites : tout le commutateur perd le DHCP. C'est l'erreur la plus courante. PortFast ne s'applique jamais à un lien montant." },
      { q: "Un utilisateur branche une box domestique par un port LAN sur une prise de l'entreprise. Quelle fonction empêche la box de distribuer des adresses aux postes ?", choix: ["BPDU Guard", "EtherChannel", "DHCP snooping", "VTP transparent"], bonne: 2, explication: "DHCP snooping détruit les réponses de serveur DHCP reçues sur les ports non fiables, dont les prises d'accès. BPDU Guard réagit aux BPDU, pas au DHCP ; EtherChannel et VTP n'ont aucun rôle de filtrage." }
    ]
  },
  tp: {
    titre: "Agréger le lien de secours et sécuriser les ports d'accès dans Packet Tracer",
    duree: "2 h 30",
    objectif: "Sur la maquette du siège, former un EtherChannel LACP entre SW-SIE-02 et SW-SIE-03, provoquer et corriger une incohérence de membre, activer la sécurité des ports avec adresses collantes, déclencher une violation, puis neutraliser un faux serveur DHCP par DHCP snooping.",
    materiel: [
      "Cisco Packet Tracer 8.2 ou plus récent",
      "La maquette du TP du chapitre m07-c04 : SW-SIE-01, SW-SIE-02 et SW-SIE-03 en Rapid PVST+, avec PortFast et BPDU Guard sur les ports d'accès",
      "Un câble droit ou croisé supplémentaire pour relier Fa0/23 de SW-SIE-02 et SW-SIE-03",
      "Un concentrateur (Hub-PT) et deux PC supplémentaires pour le test de violation",
      "Deux serveurs Server-PT : SRV-DHCP-LAB (serveur DHCP légitime de laboratoire) et ROUTEUR-PERSO (faux serveur DHCP)"
    ],
    etapes: [
      { titre: "Former le Port-channel 1", html: `
<p>Reliez <code>Fa0/23</code> de SW-SIE-02 à <code>Fa0/23</code> de SW-SIE-03. Sur <strong>chacun</strong> des deux commutateurs, appliquez la configuration du cours (description adaptée) :</p>
<pre><code class="lang-cisco">interface range FastEthernet0/23 - 24
 shutdown
 switchport mode trunk
 switchport trunk native vlan 999
 switchport trunk allowed vlan 10,20,30,40,99
 switchport nonegotiate
 channel-group 1 mode active
 exit
interface port-channel 1
 switchport mode trunk
 switchport trunk native vlan 999
 switchport trunk allowed vlan 10,20,30,40,99
 switchport nonegotiate
 exit
interface range FastEthernet0/23 - 24
 no shutdown
 end</code></pre>
<p>Si <code>Fa0/23</code> avait reçu <code>spanning-tree bpduguard enable</code> au TP précédent, retirez-le d'abord (<code>no spanning-tree bpduguard enable</code>, <code>no spanning-tree portfast</code>) : un membre d'agrégat entre commutateurs reçoit des BPDU.</p>` },
      { titre: "Vérifier l'agrégat", html: `
<pre><code class="lang-cisco">show etherchannel summary
show lacp neighbor
show interfaces trunk
show spanning-tree vlan 20</code></pre>
<p>Attendu : <code>Po1(SU)</code> avec <code>Fa0/23(P)</code> et <code>Fa0/24(P)</code> sur les deux commutateurs ; <code>Po1</code> remplace les deux ports dans <code>show interfaces trunk</code> et dans Spanning Tree, avec le rôle <em>Altn BLK</em> sur SW-SIE-03 et <em>Desg FWD</em> sur SW-SIE-02.</p>` },
      { titre: "Provoquer une incohérence de membre", html: `
<pre><code class="lang-cisco">SW-SIE-03(config)# interface FastEthernet0/23
SW-SIE-03(config-if)# switchport trunk allowed vlan remove 40
SW-SIE-03(config-if)# do show etherchannel summary</code></pre>
<p>Observez le drapeau de <code>Fa0/23</code> (<em>s</em>, ou un retrait de l'agrégat selon la version de Packet Tracer) et les éventuels messages de la console. Corrigez en réalignant le membre (<code>switchport trunk allowed vlan add 40</code>), vérifiez le retour de <code>Fa0/23(P)</code>, et retenez la règle : on modifie l'interface Port-channel, jamais un membre seul.</p>` },
      { titre: "Tester la redondance par l'agrégat", html: `
<p>Depuis PC-SIE-021 (SW-SIE-03), lancez un ping continu vers PC-SIE-001 (SW-SIE-02). Supprimez le câble <code>Gi0/1</code> de SW-SIE-03 : <code>Po1</code> devient port racine (<code>show spanning-tree vlan 20</code>). Supprimez alors aussi le câble <code>Fa0/24</code> : <code>Po1</code> reste en service sur <code>Fa0/23</code> seul et le ping continue. Recâblez tout.</p>` },
      { titre: "Activer la sécurité des ports avec adresses collantes", html: `
<pre><code class="lang-cisco">SW-SIE-02(config)# interface range FastEthernet0/1 - 20
SW-SIE-02(config-if-range)# switchport mode access
SW-SIE-02(config-if-range)# switchport port-security
SW-SIE-02(config-if-range)# switchport port-security maximum 3
SW-SIE-02(config-if-range)# switchport port-security violation shutdown
SW-SIE-02(config-if-range)# switchport port-security mac-address sticky
SW-SIE-02(config-if-range)# exit
SW-SIE-02(config)# interface FastEthernet0/2
SW-SIE-02(config-if)# switchport port-security maximum 1
SW-SIE-02(config-if)# end</code></pre>
<p>Faites un ping depuis PC-SIE-001 (port <code>Fa0/1</code>), puis consultez <code>show port-security</code>, <code>show port-security interface FastEthernet0/1</code> et <code>show running-config interface FastEthernet0/1</code> : l'adresse du PC y figure en <em>sticky</em>. Enregistrez avec <code>copy running-config startup-config</code>.</p>` },
      { titre: "Déclencher et traiter une violation", html: `
<p>Remettez d'abord <code>Fa0/2</code> dans le VLAN 20 (<code>switchport access vlan 20</code>) : il avait été placé provisoirement dans le VLAN 40 pour PC-INVITE au TP m07-c03. Sur <code>Fa0/2</code> (maximum 1), branchez un concentrateur relié à deux PC du VLAN 20 (adresses statiques <code>10.10.20.41</code> et <code>10.10.20.42</code>). Faites pinguer PC-SIE-001 par le premier, puis par le second. Observez :</p>
<pre><code class="lang-cisco">show port-security interface FastEthernet0/2
show interfaces status</code></pre>
<p><code>Fa0/2</code> passe en <em>Secure-shutdown</em> / <em>err-disabled</em> et le compteur de violations vaut 1. Retirez le concentrateur et le second PC, retirez l'adresse collante indésirable si elle a été apprise (<code>no switchport port-security mac-address sticky</code> suivi de l'adresse), puis réactivez le port par <code>shutdown</code> et <code>no shutdown</code>. Recommencez en mode <code>restrict</code> et comparez : le port reste actif et seul le compteur augmente.</p>` },
      { titre: "Neutraliser un faux serveur DHCP", html: `
<p>Préparez le laboratoire :</p>
<ul>
  <li><strong>SRV-DHCP-LAB</strong>, serveur DHCP légitime de laboratoire (dans la réalité, c'est SRV-DC01 joint par le relais de RT-SIE-01, voir m09-c05) : branchez-le sur <code>Fa0/13</code> de SW-SIE-01, réactivé et placé provisoirement dans le VLAN 20 ; adresse <code>10.10.20.250/24</code> ; service DHCP actif, plage à partir de <code>10.10.20.100</code>, passerelle <code>10.10.20.254</code> ;</li>
  <li><strong>ROUTEUR-PERSO</strong>, faux serveur : branchez-le sur <code>Fa0/5</code> de SW-SIE-03 ; adresse <code>192.168.1.1/24</code> ; service DHCP actif, plage <code>192.168.1.100</code>, passerelle <code>192.168.1.1</code>.</li>
</ul>
<p>Passez PC-SIE-021 en DHCP et renouvelez plusieurs fois : selon le serveur qui répond le plus vite, il obtient parfois une adresse en <code>192.168.1.x</code>. Activez alors DHCP snooping sur SW-SIE-03 :</p>
<pre><code class="lang-cisco">SW-SIE-03(config)# ip dhcp snooping
SW-SIE-03(config)# ip dhcp snooping vlan 20,30
SW-SIE-03(config)# no ip dhcp snooping information option
SW-SIE-03(config)# interface GigabitEthernet0/1
SW-SIE-03(config-if)# ip dhcp snooping trust
SW-SIE-03(config-if)# interface port-channel 1
SW-SIE-03(config-if)# ip dhcp snooping trust
SW-SIE-03(config-if)# end
SW-SIE-03# show ip dhcp snooping</code></pre>
<p>Renouvelez de nouveau le bail de PC-SIE-021 : il n'obtient plus que des adresses en <code>10.10.20.x</code>. Retirez ensuite la ligne <code>ip dhcp snooping trust</code> de <code>Gi0/1</code> et de <code>Po1</code> : plus aucune adresse n'est attribuée. Rétablissez-les. Notez toute commande refusée par votre version de Packet Tracer.</p>` },
      { titre: "Contrôler et enregistrer", html: `
<p>Appliquez la liste de contrôle de la section 6 du cours aux trois commutateurs, en notant pour chaque ligne la commande de vérification et le résultat. Retirez SRV-DHCP-LAB et ROUTEUR-PERSO, remettez <code>Fa0/13</code> de SW-SIE-01 dans le VLAN 998 désactivé, puis enregistrez les trois configurations : la maquette est prête pour le projet du module.</p>` }
    ],
    verification: [
      "show etherchannel summary affiche Po1(SU) avec Fa0/23(P) et Fa0/24(P) sur SW-SIE-02 et SW-SIE-03",
      "Po1 apparaît dans show interfaces trunk et dans show spanning-tree vlan 20, en Altn BLK sur SW-SIE-03",
      "Le membre modifié seul a été suspendu puis réintégré après réalignement",
      "Les adresses collantes figurent dans la running-config et ont été enregistrées",
      "La violation sur Fa0/2 a mis le port en err-disabled en mode shutdown et l'a laissé actif en mode restrict",
      "Avec DHCP snooping et les ports de confiance Gi0/1 et Po1, PC-SIE-021 n'obtient plus d'adresse du faux serveur ; sans port de confiance, il n'en obtient plus aucune"
    ],
    pourAllerPlusLoin: `
<p>Sur SW-SIE-02, comparez <code>show etherchannel load-balance</code> avant et après <code>port-channel load-balance src-dst-ip</code>, et expliquez pourquoi le choix importe quand l'essentiel du trafic provient du routeur. Essayez ensuite les commandes <code>errdisable recovery cause psecure-violation</code> et <code>errdisable recovery interval 300</code> : relevez si Packet Tracer les accepte, et rédigez en quelques lignes votre position sur leur usage chez Transports Durand. Enfin, appliquez <code>ip dhcp snooping limit rate 15</code> aux ports des postes et lisez la colonne correspondante de <code>show ip dhcp snooping</code>.</p>`
  }
});

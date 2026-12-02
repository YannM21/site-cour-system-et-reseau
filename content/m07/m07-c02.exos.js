COURSE.registerExos({
  id: "m07-c02",
  exercices: [
    {
      titre: "Lire l'invite et interpréter les messages d'IOS",
      niveau: 1,
      enonce: `
<p>Un stagiaire saisit la suite de commandes suivante sur SW-SIE-02, à partir de l'invite <code>SW-SIE-02&gt;</code>. Pour chaque ligne, indiquez l'invite affichée <strong>avant</strong> la saisie et dites si la commande est acceptée. En cas de refus, donnez le message probable d'IOS et la correction.</p>
<ol>
  <li><code>show running-config</code></li>
  <li><code>enable</code></li>
  <li><code>hostname SW-SIE-02</code></li>
  <li><code>conf t</code></li>
  <li><code>interface FastEthernet0/14</code></li>
  <li><code>description Bureau 2.14 - prise B</code></li>
  <li><code>show interfaces status</code></li>
  <li><code>end</code></li>
  <li><code>co</code></li>
  <li><code>copy running-config startup-config</code></li>
</ol>`,
      correction: `
<table>
  <thead><tr><th>N°</th><th>Invite avant saisie</th><th>Résultat</th></tr></thead>
  <tbody>
    <tr><td>1</td><td><code>SW-SIE-02&gt;</code></td><td>Refusée (<code>% Invalid input detected at '^' marker.</code>) : <code>show running-config</code> demande le mode privilégié. Il faut d'abord <code>enable</code>.</td></tr>
    <tr><td>2</td><td><code>SW-SIE-02&gt;</code></td><td>Acceptée : passage en mode privilégié (après saisie du enable secret s'il est configuré).</td></tr>
    <tr><td>3</td><td><code>SW-SIE-02#</code></td><td>Refusée (<code>Invalid input</code>) : <code>hostname</code> est une commande de configuration globale.</td></tr>
    <tr><td>4</td><td><code>SW-SIE-02#</code></td><td>Acceptée : abréviation non ambiguë de <code>configure terminal</code>.</td></tr>
    <tr><td>5</td><td><code>SW-SIE-02(config)#</code></td><td>Acceptée : entrée dans le sous-mode interface.</td></tr>
    <tr><td>6</td><td><code>SW-SIE-02(config-if)#</code></td><td>Acceptée : la description est appliquée immédiatement à la running-config.</td></tr>
    <tr><td>7</td><td><code>SW-SIE-02(config-if)#</code></td><td>Refusée (<code>Invalid input</code>) : commande du mode privilégié saisie en mode configuration. Correction : <code>do show interfaces status</code>.</td></tr>
    <tr><td>8</td><td><code>SW-SIE-02(config-if)#</code></td><td>Acceptée : retour direct au mode privilégié (équivaut à Ctrl+Z).</td></tr>
    <tr><td>9</td><td><code>SW-SIE-02#</code></td><td>Refusée : <code>% Ambiguous command:  "co"</code>, car « co » peut désigner <code>configure</code>, <code>copy</code> ou <code>connect</code>.</td></tr>
    <tr><td>10</td><td><code>SW-SIE-02#</code></td><td>Acceptée : enregistrement dans la startup-config (Entrée pour valider le nom proposé).</td></tr>
  </tbody>
</table>
<p>Le nom d'hôte étant déjà SW-SIE-02, la ligne 3 n'avait de toute façon rien à changer. Retenez la règle : quand une commande pourtant juste est refusée par <code>Invalid input</code>, regardez d'abord l'invite.</p>`
    },
    {
      titre: "running-config, startup-config et vlan.dat",
      niveau: 1,
      enonce: `
<p>Pour chaque situation, dites ce que contient le commutateur après l'opération et justifiez.</p>
<ol>
  <li>Un technicien configure les descriptions de dix ports de SW-SIE-03, vérifie avec <code>show interfaces status</code>, puis part. Dans la nuit, une coupure de courant dépasse l'autonomie de l'onduleur.</li>
  <li>Sur SW-SIE-02, en télétravail, un administrateur s'apprête à modifier la configuration des lignes VTY par SSH. Il craint de se couper l'accès. Quelle précaution prend-il, et comment l'annule-t-il si tout se passe bien ?</li>
  <li>En laboratoire, un apprenant saisit <code>erase startup-config</code> puis <code>reload</code>. Au redémarrage, le nom d'hôte est redevenu « Switch », mais <code>show vlan brief</code> affiche toujours les VLAN 10, 20 et 99. Expliquez.</li>
  <li>Quelle est la première commande à saisir sur un commutateur inconnu pour connaître sa version d'IOS, son modèle et la durée écoulée depuis son dernier démarrage ?</li>
</ol>`,
      correction: `
<ol>
  <li>Les descriptions sont <strong>perdues</strong>. Elles n'étaient que dans la running-config, en RAM. Au redémarrage, le commutateur charge la startup-config (NVRAM), qui ne les contient pas. Il fallait terminer par <code>copy running-config startup-config</code>, puis comparer <code>show running-config</code> et <code>show startup-config</code>, comme l'impose désormais la procédure du cas réel du cours.</li>
  <li>Il programme un redémarrage de sécurité avec <code>reload in 10</code> <strong>sans enregistrer</strong>. Si la modification lui coupe l'accès, le commutateur redémarre seul dix minutes plus tard sur la startup-config, donc sur l'ancienne configuration. Si tout va bien, il annule avec <code>reload cancel</code>, puis enregistre avec <code>copy running-config startup-config</code>.</li>
  <li>La base des VLAN n'est pas stockée dans la startup-config mais dans le fichier <code>flash:vlan.dat</code> (sauf en mode VTP transparent). Pour une remise à zéro complète, il fallait aussi <code>delete flash:vlan.dat</code> avant <code>reload</code>.</li>
  <li><code>show version</code>.</li>
</ol>`
    },
    {
      titre: "Rédiger la configuration de base de SW-SIE-03",
      niveau: 2,
      enonce: `
<p>En vous appuyant sur le modèle du cours, rédigez la configuration complète de <strong>SW-SIE-03</strong>, à coller dans la console d'un commutateur neuf. Données :</p>
<ul>
  <li>adresse d'administration <code>10.10.99.3/24</code> dans le VLAN 99 ADMIN, passerelle <code>10.10.99.254</code> ; l'interface <code>Vlan1</code> ne doit porter aucune adresse ;</li>
  <li>compte d'administration <code>adm.dupont</code>, placé directement en mode privilégié ; accès console et distant par compte local uniquement, déconnexion après 10 minutes d'inactivité ;</li>
  <li>accès distant en SSH version 2 uniquement, clé RSA de 2048 bits, domaine <code>durand-transports.example</code> ;</li>
  <li>ports : <code>Fa0/1</code> à <code>Fa0/16</code> raccordent des postes (description « Poste utilisateur ») ; <code>Fa0/17</code> à <code>Fa0/20</code> raccordent les bornes Wi-Fi (description « Borne Wi-Fi ») ; <code>Gi0/1</code> remonte vers <code>Gi0/2</code> de SW-SIE-01 ; <code>Fa0/24</code> est le lien de secours vers <code>Fa0/24</code> de SW-SIE-02 ; tous les autres ports sont inutilisés.</li>
</ul>
<p>Indiquez ensuite les vérifications à faire, dans l'ordre.</p>`,
      correction: `
<pre><code class="lang-cisco">enable
configure terminal
 hostname SW-SIE-03
 no ip domain-lookup
 service timestamps log datetime msec
 service password-encryption
 enable secret &lt;mot-de-passe-robuste&gt;
 username adm.dupont privilege 15 secret &lt;mot-de-passe-robuste&gt;
 banner motd #Acces reserve au personnel autorise de Transports Durand. Toute connexion est journalisee.#
 ip domain-name durand-transports.example
 crypto key generate rsa general-keys modulus 2048
 ip ssh version 2
 vlan 99
  name ADMIN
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
 exit
 interface range FastEthernet0/1 - 16
  description Poste utilisateur
 exit
 interface range FastEthernet0/17 - 20
  description Borne Wi-Fi
 exit
 interface GigabitEthernet0/1
  description Liaison montante vers SW-SIE-01 Gi0/2
 exit
 interface FastEthernet0/24
  description Secours vers SW-SIE-02 Fa0/24
 exit
 interface range FastEthernet0/21 - 23 , GigabitEthernet0/2
  description INUTILISE
  shutdown
 end
copy running-config startup-config</code></pre>
<p>Points de contrôle de la correction :</p>
<ul>
  <li>le <strong>nom d'hôte et le domaine</strong> précèdent la génération de la clé RSA, qui est nommée d'après eux ; <code>ip ssh version 2</code> suit la génération (sinon « SSH 1.99 », versions 1 et 2 acceptées) ;</li>
  <li><code>line vty 0 15</code> et non <code>0 4</code> : les seize lignes d'un 2960 doivent être protégées ;</li>
  <li><code>enable secret</code>, jamais <code>enable password</code> ; <code>privilege 15</code> pour arriver directement en mode privilégié ;</li>
  <li>le VLAN 99 est créé avant la SVI, sinon elle ne peut pas s'activer ;</li>
  <li>la plage des ports inutilisés est écrite avec des espaces autour du tiret et de la virgule.</li>
</ul>
<p>Vérifications : <code>show running-config</code> (relecture, lignes VTY, absence de <code>enable password</code>), <code>show ip interface brief</code> (Vlan99 up/up une fois un port actif dans le VLAN 99), <code>show ip ssh</code> (« SSH Enabled - version 2.0 »), connexion SSH depuis le poste d'administration et échec d'un Telnet, <code>show interfaces status</code> (ports inutilisés <em>disabled</em>), puis comparaison avec <code>show startup-config</code>.</p>`
    },
    {
      titre: "Auditer la configuration d'un ancien commutateur",
      niveau: 2,
      enonce: `
<p>SW-SIE-03 est tombé en panne. Pour le remplacer en urgence, un collègue a ressorti du stock un ancien commutateur, configuré il y a des années par un prestataire. Vous relevez cet extrait de sa configuration. Relevez <strong>toutes</strong> les faiblesses, expliquez le risque de chacune et donnez les commandes de correction (cible : nom SW-SIE-03, administration dans le VLAN 99, adresse <code>10.10.99.3/24</code>, passerelle <code>10.10.99.254</code>).</p>
<pre><code class="lang-cisco">hostname Switch
enable password Durand2019
!
interface Vlan1
 ip address 10.10.99.3 255.255.255.0
!
line con 0
 password cisco
 login
line vty 0 4
 password cisco
 login
 transport input telnet ssh
line vty 5 15
 login
!
banner motd #Bienvenue sur le switch Catalyst 2960 du siege - admin : M. Dupont#</code></pre>`,
      correction: `
<ol>
  <li><strong><code>enable password</code> en clair</strong> : quiconque lit la configuration (sauvegarde, ticket, écran) obtient l'accès au mode privilégié. Remplacer par <code>enable secret</code> (empreinte) et supprimer l'ancien avec <code>no enable password</code>.</li>
  <li><strong>Mots de passe de ligne partagés (<code>password</code> + <code>login</code>)</strong>, de surcroît triviaux : aucune traçabilité de qui se connecte. Créer des comptes nominatifs et utiliser <code>login local</code>.</li>
  <li><strong>Telnet autorisé</strong> : identifiants lisibles dans une simple capture. N'autoriser que SSH version 2 (<code>transport input ssh</code>), ce qui suppose un nom d'hôte autre que « Switch », un domaine, une clé RSA et des comptes locaux.</li>
  <li><strong>Lignes 5 à 15 avec <code>login</code> mais sans mot de passe</strong> : sur IOS, une ligne qui demande un mot de passe sans en avoir refuse en fait la connexion, mais cette configuration est incohérente et fragile. Configurer <code>line vty 0 15</code> d'un seul bloc.</li>
  <li><strong>Administration dans le VLAN 1</strong>, VLAN de tous les ports non configurés : n'importe quel appareil branché sur une prise libre peut joindre l'interface d'administration. La déplacer dans le VLAN 99.</li>
  <li><strong>Aucune passerelle</strong> (<code>ip default-gateway</code> absente) : le commutateur est injoignable depuis les autres réseaux.</li>
  <li><strong>Aucun délai d'inactivité</strong> sur les lignes : une session oubliée reste ouverte.</li>
  <li><strong>Bannière inadaptée</strong> : elle souhaite la bienvenue et donne le modèle et le nom de l'administrateur, informations utiles à un attaquant.</li>
  <li><strong>Nom d'hôte par défaut</strong> : risque de configurer le mauvais équipement, et SSH impossible.</li>
</ol>
<pre><code class="lang-cisco">configure terminal
 hostname SW-SIE-03
 no enable password
 enable secret &lt;mot-de-passe-robuste&gt;
 username adm.dupont privilege 15 secret &lt;mot-de-passe-robuste&gt;
 service password-encryption
 ip domain-name durand-transports.example
 crypto key generate rsa general-keys modulus 2048
 ip ssh version 2
 vlan 99
  name ADMIN
 exit
 interface vlan 99
  ip address 10.10.99.3 255.255.255.0
  no shutdown
 exit
 interface vlan 1
  no ip address
  shutdown
 exit
 ip default-gateway 10.10.99.254
 line console 0
  no password
  login local
  exec-timeout 10 0
 exit
 line vty 0 15
  no password
  login local
  transport input ssh
  exec-timeout 10 0
 exit
 banner motd #Acces reserve au personnel autorise de Transports Durand. Toute connexion est journalisee.#
 end
copy running-config startup-config</code></pre>
<p>Attention à l'ordre si vous travaillez à distance par Telnet sur l'ancienne adresse du VLAN 1 : dès que l'adresse quitte <code>Vlan1</code> ou que <code>transport input ssh</code> est appliqué, la session tombe. Faites ce travail <strong>en console</strong>, ou protégez-vous par <code>reload in 10</code>.</p>`
    },
    {
      titre: "Trois pannes d'administration sur SW-SIE-02",
      niveau: 3,
      enonce: `
<p>Après la mise en place de la configuration de base, trois tickets arrivent. Pour chacun, identifiez la cause, la commande qui la prouve et la correction.</p>
<p><strong>Ticket 1</strong>. Depuis le poste d'administration (<code>10.10.99.12</code>, VLAN 99), le ping et le SSH vers SW-SIE-02 (<code>10.10.99.2</code>) fonctionnent. Depuis le serveur de supervision SRV-SUP01 (<code>10.10.10.40</code>, VLAN 10), SW-SIE-02 ne répond pas, alors qu'il répond depuis SW-SIE-01 et SW-SIE-03. Extrait :</p>
<pre class="terminal">SW-SIE-02# show running-config | include default-gateway
SW-SIE-02#</pre>
<p><strong>Ticket 2</strong>. Sur SW-SIE-03, fraîchement configuré mais pas encore raccordé, le technicien ne parvient pas à joindre l'interface d'administration depuis son portable branché sur <code>Fa0/3</code>. Exemple représentatif :</p>
<pre class="terminal">SW-SIE-03# show ip interface brief | include Vlan
Vlan1                  unassigned      YES unset  administratively down down
Vlan99                 10.10.99.3      YES manual up                    down</pre>
<p><strong>Ticket 3</strong>. L'imprimante du bureau 2.14 (port <code>Fa0/14</code>) fonctionne mais les impressions sont très lentes ; le ping passe. Quelqu'un a fixé la vitesse et le duplex de l'imprimante à « 100 Mbit/s, duplex intégral » dans son menu. Exemple représentatif :</p>
<pre class="terminal">SW-SIE-02# show interfaces status | include Fa0/14
Fa0/14    Bureau 2.14 - pris connected    1          a-half  a-100 10/100BaseTX</pre>`,
      correction: `
<p><strong>Ticket 1 : passerelle par défaut absente.</strong> Le filtre ne renvoie aucune ligne : <code>ip default-gateway</code> manque. SW-SIE-02 se comporte comme un hôte : il répond aux machines de son propre réseau (VLAN 99, dont les autres commutateurs), mais ne sait pas où envoyer ses réponses vers <code>10.10.10.0/24</code>. Correction :</p>
<pre><code class="lang-cisco">SW-SIE-02(config)# ip default-gateway 10.10.99.254</code></pre>
<p>C'est la panne « classique et déroutante » du cours : le ping depuis le VLAN 99 fonctionne, ce qui oriente à tort vers un problème de pare-feu ou de supervision.</p>
<p><strong>Ticket 2 : SVI up/down.</strong> La SVI est activée (<em>Status</em> up) mais son protocole est down : <strong>aucun port actif n'appartient au VLAN 99</strong>. Le commutateur n'est pas raccordé (pas de trunk) et le portable est sur <code>Fa0/3</code>, encore dans le VLAN 1. Correction provisoire, comme le propose le cours :</p>
<pre><code class="lang-cisco">SW-SIE-03(config)# interface FastEthernet0/3
SW-SIE-03(config-if)# switchport mode access
SW-SIE-03(config-if)# switchport access vlan 99</code></pre>
<p>Le portable doit en outre avoir une adresse du réseau <code>10.10.99.0/24</code>. Une fois SW-SIE-03 relié par un trunk qui transporte le VLAN 99 (m07-c03), ce bricolage est retiré.</p>
<p><strong>Ticket 3 : discordance de duplex.</strong> L'imprimante est fixée en duplex intégral, donc elle ne négocie plus ; le port du commutateur, resté en automatique, se replie en <strong>semi-duplex</strong> (<code>a-half</code>). Le lien fonctionne, le ping passe, mais les collisions tardives et les erreurs ralentissent tout. Preuve complémentaire : les compteurs d'erreurs et de collisions qui augmentent dans <code>show interfaces FastEthernet0/14</code>. Correction préférée : remettre l'imprimante en négociation automatique. Si elle négocie mal, fixer les <strong>deux</strong> côtés à l'identique :</p>
<pre><code class="lang-cisco">SW-SIE-02(config)# interface FastEthernet0/14
SW-SIE-02(config-if)# speed 100
SW-SIE-02(config-if)# duplex full</code></pre>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Quels paramètres utilise-t-on par défaut pour se connecter au port console d'un commutateur Cisco ?", choix: ["115 200 bauds, 8N1, contrôle de flux matériel", "9600 bauds, 7 bits, parité paire", "9600 bauds, 8 bits de données, pas de parité, 1 bit d'arrêt, pas de contrôle de flux", "19 200 bauds, 8N1, contrôle de flux logiciel"], bonne: 2, explication: "Les paramètres standard du port console sont 9600 bauds, 8N1, sans contrôle de flux. Les autres combinaisons ne permettent pas d'afficher correctement la console d'un commutateur Cisco dans sa configuration par défaut." },
      { q: "Quelle invite indique le mode de configuration globale ?", choix: ["SW-SIE-02(config)#", "SW-SIE-02#", "SW-SIE-02>", "SW-SIE-02(config-if)#"], bonne: 0, explication: "(config)# signale la configuration globale, obtenue par configure terminal. # seul est le mode privilégié, > le mode utilisateur, et (config-if)# le sous-mode de configuration d'une interface." },
      { q: "Vous êtes en mode (config-if)# et voulez vérifier l'état des ports sans quitter la configuration. Que saisissez-vous ?", choix: ["show interfaces status", "exit show interfaces status", "enable show interfaces status", "do show interfaces status"], bonne: 3, explication: "La commande do exécute une commande du mode privilégié depuis un mode de configuration. Sans do, show est refusée par Invalid input ; les deux autres propositions ne sont pas des syntaxes IOS valides." },
      { q: "Le soir, un technicien a reconfiguré un commutateur sans saisir copy running-config startup-config. Que se passe-t-il si une coupure de courant fait redémarrer le commutateur dans la nuit ?", choix: ["Le commutateur demande s'il faut enregistrer", "Les modifications sont perdues : la startup-config, non modifiée, est rechargée", "Les modifications sont conservées, car elles sont appliquées immédiatement", "Le commutateur démarre sans configuration"], bonne: 1, explication: "Les commandes modifient immédiatement la running-config, en RAM, mais seule la startup-config, en NVRAM, est chargée au démarrage. Une coupure de courant ne laisse aucune occasion d'enregistrer (seul un reload manuel le propose) : c'est le piège principal du chapitre." },
      { q: "Pourquoi faut-il proscrire enable password au profit de enable secret ?", choix: ["enable password n'est pas accepté par les commutateurs récents", "enable password stocke le mot de passe en clair dans la configuration", "enable password ne protège que la console", "enable password impose un mot de passe de 4 caractères"], bonne: 1, explication: "enable password apparaît en clair dans la configuration ; enable secret n'y stocke qu'une empreinte (type 5, ou type 9 avec scrypt) et l'emporte si les deux sont présents. Les deux commandes protègent l'accès au mode privilégié, quelle que soit la ligne utilisée." },
      { q: "Que vaut la protection apportée par service password-encryption ?", choix: ["Elle chiffre les mots de passe en AES-256", "Elle remplace enable secret", "Elle chiffre les sessions Telnet", "Elle masque les mots de passe en clair (type 7), masquage réversible en quelques secondes"], bonne: 3, explication: "Le type 7 est un simple masquage, renversé par des outils publics : il protège d'un regard par-dessus l'épaule, pas d'une fuite de configuration. Il ne chiffre ni les sessions ni ne dispense d'utiliser secret." },
      { q: "Sur un commutateur de niveau 2, où place-t-on l'adresse IP d'administration selon le plan de Transports Durand ?", choix: ["Sur la SVI interface vlan 99, dans 10.10.99.0/24", "Sur l'interface Vlan1", "Sur le port GigabitEthernet0/1", "Sur le port console"], bonne: 0, explication: "L'adresse d'administration est portée par une interface virtuelle (SVI) du VLAN 99 ADMIN. Le VLAN 1 est le VLAN par défaut de tous les ports, donc accessible à n'importe qui ; un port physique de 2960 ne porte pas d'adresse IP, et la console est une liaison série." },
      { q: "Un commutateur répond au ping des postes du VLAN 99 mais pas à celui de SRV-SUP01 dans le VLAN 10. Quelle commande manque probablement ?", choix: ["ip routing", "no shutdown sur interface vlan 1", "ip default-gateway 10.10.99.254", "transport input ssh"], bonne: 2, explication: "Sans passerelle par défaut, le commutateur de niveau 2 ne sait pas renvoyer ses réponses vers un autre réseau. ip routing active le routage sur un commutateur de niveau 3 et rendrait justement ip default-gateway inopérante ; les deux autres commandes n'ont pas d'effet sur ce problème." },
      { q: "show ip interface brief affiche Vlan99 « up » en Status et « down » en Protocol. Quelle est la cause la plus probable ?", choix: ["La SVI est désactivée par shutdown", "L'adresse IP est mal saisie", "La passerelle par défaut est absente", "Aucun port actif n'appartient au VLAN 99"], bonne: 3, explication: "Une SVI n'est up/up que si le VLAN existe, si elle n'est pas désactivée et si au moins un port actif (accès ou trunk) appartient au VLAN. Un shutdown donnerait « administratively down » ; l'adresse et la passerelle n'influent pas sur l'état de l'interface." },
      { q: "Quelle suite de prérequis est indispensable avant de générer la clé RSA pour SSH ?", choix: ["Un nom d'hôte autre que Switch et un nom de domaine", "Une adresse IP sur Vlan1", "Un serveur TFTP", "La commande transport input telnet"], bonne: 0, explication: "La clé RSA est nommée d'après le nom d'hôte et le domaine (par exemple SW-SIE-02.durand-transports.example) : IOS refuse de la générer sans eux. Il faut aussi des comptes locaux pour se connecter. Vlan1, TFTP et Telnet n'ont aucun rôle ici." },
      { q: "Après génération de la clé, le commutateur affiche « SSH 1.99 has been enabled ». Que faites-vous ?", choix: ["Rien : 1.99 est la dernière version de SSH", "Je saisis ip ssh version 2 pour n'accepter que la version 2", "Je régénère une clé de 512 bits", "J'active Telnet en secours"], bonne: 1, explication: "1.99 signifie que les versions 1 et 2 sont acceptées ; la version 1 a des faiblesses connues. ip ssh version 2 restreint aux seules connexions version 2, qui exigent une clé d'au moins 768 bits : 2048 bits est la valeur recommandée. Telnet transmet tout en clair." },
      { q: "Une imprimante fixée à 100 Mbit/s en duplex intégral est branchée sur un port resté en automatique. Le ping passe mais les impressions sont lentes. Que se passe-t-il ?", choix: ["Le port est en err-disabled", "Le câble est trop long", "Discordance de duplex : le port s'est replié en semi-duplex", "La table MAC est pleine"], bonne: 2, explication: "Le côté fixé ne négocie plus ; le côté automatique se replie en semi-duplex. Le lien fonctionne mais génère collisions tardives et erreurs. On remet les deux côtés en automatique, ou on fixe les deux à l'identique. Un port err-disabled ne laisserait passer aucun ping." },
      { q: "Pourquoi configure-t-on line vty 0 15 plutôt que line vty 0 4 sur un Catalyst 2960 ?", choix: ["Parce que les lignes 5 à 15 garderaient leurs paramètres par défaut", "Parce que line vty 0 4 n'existe pas sur les commutateurs", "Parce que SSH n'utilise que les lignes 5 à 15", "Parce que les lignes 0 à 4 sont réservées à la console"], bonne: 0, explication: "Un 2960 propose seize lignes virtuelles : n'en configurer que cinq laisse les onze autres avec leurs paramètres par défaut, donc une sécurité incohérente. SSH et Telnet utilisent indifféremment toutes les lignes VTY ; la console est une ligne distincte (line console 0)." }
    ]
  },
  tp: {
    titre: "Configurer et sécuriser SW-SIE-02 dans Packet Tracer",
    duree: "2 h",
    objectif: "Prendre en main un commutateur Catalyst 2960 par la console, appliquer la configuration de base de Transports Durand (identité, mots de passe, comptes, SVI d'administration dans le VLAN 99, SSH version 2, ports), la vérifier et constater le rôle de la startup-config.",
    materiel: [
      "Cisco Packet Tracer 8.2 ou plus récent",
      "Un commutateur Catalyst 2960-24TT (SW-SIE-02)",
      "Un PC : le poste d'administration PC-ADMIN (10.10.99.12/24, passerelle 10.10.99.254)",
      "Un câble console et un câble droit"
    ],
    etapes: [
      { titre: "Câbler et ouvrir la console", html: `
<p>Placez un 2960-24TT et un PC nommé PC-ADMIN. Reliez le port <strong>RS 232</strong> du PC au port <strong>Console</strong> du commutateur avec le câble console, et la carte FastEthernet0 du PC au port <code>Fa0/11</code> du commutateur avec un câble droit. Configurez sur le PC l'adresse <code>10.10.99.12</code>, le masque <code>255.255.255.0</code> et la passerelle <code>10.10.99.254</code> (qui n'existe pas encore dans cette maquette). Ouvrez l'application <em>Terminal</em> de l'onglet <em>Desktop</em> du PC : les paramètres par défaut (9600 bauds, 8N1) conviennent.</p>` },
      { titre: "Explorer les modes et l'aide", html: `
<pre><code class="lang-cisco">Switch&gt; ?
Switch&gt; enable
Switch# show ?
Switch# show version
Switch# configure termnal
Switch# co
Switch# conf t
Switch(config)# hostname
Switch(config)# show running-config
Switch(config)# do show running-config
Switch(config)# end</code></pre>
<p>Relevez dans <code>show version</code> la version d'IOS et la durée de fonctionnement. Notez les trois messages d'erreur obtenus (<em>Invalid input</em>, <em>Ambiguous command</em>, <em>Incomplete command</em>) et la commande qui a provoqué chacun.</p>` },
      { titre: "Identité, secrets et console", html: `
<pre><code class="lang-cisco">Switch# configure terminal
Switch(config)# hostname SW-SIE-02
SW-SIE-02(config)# no ip domain-lookup
SW-SIE-02(config)# service timestamps log datetime msec
SW-SIE-02(config)# service password-encryption
SW-SIE-02(config)# enable secret &lt;mot-de-passe-robuste&gt;
SW-SIE-02(config)# username adm.dupont privilege 15 secret &lt;mot-de-passe-robuste&gt;
SW-SIE-02(config)# banner motd #Acces reserve au personnel autorise de Transports Durand. Toute connexion est journalisee.#
SW-SIE-02(config)# line console 0
SW-SIE-02(config-line)# login local
SW-SIE-02(config-line)# exec-timeout 10 0
SW-SIE-02(config-line)# logging synchronous
SW-SIE-02(config-line)# end</code></pre>
<p>Choisissez des mots de passe robustes de votre choix et notez-les dans un fichier de laboratoire. Tapez <code>exit</code> pour fermer la session console, puis Entrée : la bannière s'affiche, suivie de la demande d'identifiant. Connectez-vous avec <code>adm.dupont</code> : vous arrivez directement à l'invite <code>#</code>. Vérifiez avec <code>show running-config | include secret</code> qu'aucun mot de passe n'apparaît en clair.</p>` },
      { titre: "Créer l'interface d'administration dans le VLAN 99", html: `
<pre><code class="lang-cisco">SW-SIE-02# configure terminal
SW-SIE-02(config)# vlan 99
SW-SIE-02(config-vlan)# name ADMIN
SW-SIE-02(config-vlan)# exit
SW-SIE-02(config)# interface vlan 99
SW-SIE-02(config-if)# description Administration du commutateur
SW-SIE-02(config-if)# ip address 10.10.99.2 255.255.255.0
SW-SIE-02(config-if)# no shutdown
SW-SIE-02(config-if)# exit
SW-SIE-02(config)# interface vlan 1
SW-SIE-02(config-if)# no ip address
SW-SIE-02(config-if)# shutdown
SW-SIE-02(config-if)# exit
SW-SIE-02(config)# ip default-gateway 10.10.99.254
SW-SIE-02(config)# do show ip interface brief</code></pre>
<p>Observez l'état de <code>Vlan99</code> : il est encore <em>up/down</em> (ou <em>down/down</em> selon le moment), car aucun port actif n'est dans le VLAN 99. Placez provisoirement le port du poste d'administration dans ce VLAN, comme le propose le cours :</p>
<pre><code class="lang-cisco">SW-SIE-02(config)# interface FastEthernet0/11
SW-SIE-02(config-if)# description Poste d'administration (provisoire)
SW-SIE-02(config-if)# switchport mode access
SW-SIE-02(config-if)# switchport access vlan 99
SW-SIE-02(config-if)# end
SW-SIE-02# show ip interface brief</code></pre>
<p><code>Vlan99</code> doit maintenant être <em>up/up</em>. Depuis l'invite de commandes de PC-ADMIN, <code>ping 10.10.99.2</code> doit réussir (le premier écho peut échouer, le temps de la résolution ARP).</p>` },
      { titre: "Activer SSH version 2 et interdire Telnet", html: `
<pre><code class="lang-cisco">SW-SIE-02# configure terminal
SW-SIE-02(config)# ip domain-name durand-transports.example
SW-SIE-02(config)# crypto key generate rsa general-keys modulus 2048
SW-SIE-02(config)# ip ssh version 2
SW-SIE-02(config)# line vty 0 15
SW-SIE-02(config-line)# login local
SW-SIE-02(config-line)# transport input ssh
SW-SIE-02(config-line)# exec-timeout 10 0
SW-SIE-02(config-line)# logging synchronous
SW-SIE-02(config-line)# end
SW-SIE-02# show ip ssh</code></pre>
<p>Si Packet Tracer refuse l'option <code>modulus</code>, saisissez <code>crypto key generate rsa</code> seul et répondez 2048. Depuis l'invite de commandes de PC-ADMIN :</p>
<pre><code class="lang-cmd">ssh -l adm.dupont 10.10.99.2
telnet 10.10.99.2</code></pre>
<p>La connexion SSH aboutit après saisie du mot de passe ; la tentative Telnet est refusée. Sur le commutateur, <code>show ssh</code> liste la session ouverte.</p>` },
      { titre: "Documenter et désactiver les ports", html: `
<pre><code class="lang-cisco">SW-SIE-02# configure terminal
SW-SIE-02(config)# interface range FastEthernet0/1 - 10 , FastEthernet0/12
SW-SIE-02(config-if-range)# description Poste utilisateur
SW-SIE-02(config-if-range)# exit
SW-SIE-02(config)# interface FastEthernet0/14
SW-SIE-02(config-if)# description Bureau 2.14 - prise B
SW-SIE-02(config-if)# exit
SW-SIE-02(config)# interface GigabitEthernet0/1
SW-SIE-02(config-if)# description Liaison montante vers SW-SIE-01 Gi0/1
SW-SIE-02(config-if)# exit
SW-SIE-02(config)# interface range FastEthernet0/21 - 23 , GigabitEthernet0/2
SW-SIE-02(config-if-range)# description INUTILISE
SW-SIE-02(config-if-range)# shutdown
SW-SIE-02(config-if-range)# end
SW-SIE-02# show interfaces status</code></pre>
<p>Repérez les états <em>connected</em> (Fa0/11), <em>notconnect</em> (ports sans câble) et <em>disabled</em> (ports désactivés), ainsi que la colonne VLAN : Fa0/11 est dans le VLAN 99, les autres encore dans le VLAN 1.</p>` },
      { titre: "Constater le rôle de la startup-config", html: `
<p>Enregistrez : <code>copy running-config startup-config</code>. Puis faites une modification <strong>sans l'enregistrer</strong> :</p>
<pre><code class="lang-cisco">SW-SIE-02# configure terminal
SW-SIE-02(config)# interface FastEthernet0/1
SW-SIE-02(config-if)# description TEST NON ENREGISTRE
SW-SIE-02(config-if)# end
SW-SIE-02# show running-config interface FastEthernet0/1
SW-SIE-02# show startup-config</code></pre>
<p>Comparez les deux descriptions de <code>Fa0/1</code>. Redémarrez avec <code>reload</code> (répondez <code>no</code> si l'on vous propose d'enregistrer, puis confirmez) : après le démarrage, la description de test a disparu, tout le reste est conservé. Enfin, relevez avec <code>show flash:</code> la présence du fichier <code>vlan.dat</code>.</p>` }
    ],
    verification: [
      "show running-config ne contient aucun enable password ni mot de passe en clair, et line vty 0 15 comporte login local et transport input ssh",
      "show ip interface brief affiche Vlan99 up/up avec 10.10.99.2 et Vlan1 administratively down sans adresse",
      "PC-ADMIN joint le commutateur par ping et par ssh -l adm.dupont 10.10.99.2 ; la tentative Telnet échoue",
      "show ip ssh indique la version 2",
      "show interfaces status montre Fa0/21 à Fa0/23 et Gi0/2 en disabled avec la description INUTILISE",
      "Après reload, la description non enregistrée a disparu et le reste de la configuration est présent"
    ],
    pourAllerPlusLoin: `
<p>Ajoutez deux autres 2960 nommés SW-SIE-01 et SW-SIE-03 et appliquez-leur le même modèle, avec les adresses <code>10.10.99.1</code> et <code>10.10.99.3</code>, en collant la configuration par petits blocs. Essayez ensuite <code>reload in 10</code> puis <code>reload cancel</code>, et observez les messages affichés. Enfin, remettez un commutateur à l'état d'usine (<code>erase startup-config</code>, <code>delete flash:vlan.dat</code>, <code>reload</code>) et vérifiez que le VLAN 99 a bien disparu : refaites l'essai sans supprimer <code>vlan.dat</code> pour constater le piège décrit dans le cours. Les trunks qui relieront les trois commutateurs sont l'objet du chapitre m07-c03.</p>`
  }
});

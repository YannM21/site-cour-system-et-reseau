COURSE.registerChapter({
  id: "m07-c02",
  objectifs: [
    "Se connecter à un commutateur Cisco par le port console puis par SSH, et naviguer entre les modes d'exécution et de configuration d'IOS",
    "Distinguer la configuration en cours (running-config) de la configuration de démarrage (startup-config) et enregistrer correctement ses modifications",
    "Appliquer une configuration de base sécurisée : nom d'hôte, bannière, enable secret, compte local, protection des lignes console et VTY",
    "Configurer une interface d'administration (SVI) dans le VLAN 99 avec sa passerelle par défaut et vérifier son état",
    "Activer l'accès SSH version 2 et interdire Telnet sur les lignes VTY",
    "Documenter les ports (description), régler vitesse et duplex et désactiver les ports inutilisés",
    "Lire les sorties show running-config, show ip interface brief et show interfaces status pour vérifier une configuration"
  ],
  prerequis: [
    "Chapitre m07-c01 : fonctionnement d'un commutateur et table MAC",
    "Chapitre m06-c04 : plan d'adressage de Transports Durand (VLAN 99 ADMIN en 10.10.99.0/24)",
    "Chapitre m03-c06 : principe de SSH (chiffrement, clé d'hôte, authentification)",
    "Chapitre m05-c05 : ports TCP 22 (SSH) et 23 (Telnet)"
  ],
  cours: `
<h2>Introduction : prendre en main un commutateur géré</h2>
<p>Le chapitre m07-c01 a montré ce que fait un commutateur sans aucune configuration : il apprend les adresses MAC et commute les trames. Un commutateur géré sorti de son carton fonctionne donc immédiatement, mais il est anonyme, inadministrable à distance et totalement ouvert : n'importe qui ayant accès à son port console peut le reconfigurer, aucun mot de passe ne protège le mode privilégié, et tous ses ports sont actifs. Avant de le mettre en production, le technicien lui applique une <strong>configuration de base</strong> : un nom, des mots de passe, une adresse d'administration, un accès distant chiffré, des ports documentés et les ports inutilisés désactivés.</p>
<p>Ce chapitre vous apprend à le faire sur un commutateur Cisco, sous le système IOS (<em>Internetwork Operating System</em>). C'est le socle de tout le module : les VLAN (m07-c03), le Spanning Tree (m07-c04), l'agrégation de liens et la sécurité des ports (m07-c05) se configurent tous avec les réflexes acquis ici. Le routage entre VLAN, qui demande un routeur ou un commutateur de niveau 3, est traité au chapitre m08-c03.</p>
<h3>La maquette du module</h3>
<p>Les exemples du module m07 s'appuient sur une maquette du siège de Transports Durand réalisable dans Cisco Packet Tracer (version 8.2 ou plus récente). Elle comporte trois commutateurs <strong>Catalyst 2960-24TT</strong>, qui possèdent chacun 24 ports FastEthernet (<code>Fa0/1</code> à <code>Fa0/24</code>) et deux ports GigabitEthernet (<code>Gi0/1</code> et <code>Gi0/2</code>) :</p>
<ul>
  <li><strong>SW-SIE-01</strong>, en salle serveurs : il raccorde les serveurs, l'hyperviseur SRV-HV01 et le routeur RT-SIE-01 ;</li>
  <li><strong>SW-SIE-02</strong> et <strong>SW-SIE-03</strong>, dans les étages : ils raccordent les postes, les téléphones IP et les bornes Wi-Fi, et remontent chacun vers SW-SIE-01 par leur port <code>Gi0/1</code> ;</li>
  <li>un lien de secours relie SW-SIE-02 et SW-SIE-03 par leurs ports <code>Fa0/24</code> ; il servira aux chapitres m07-c04 et m07-c05.</li>
</ul>
<figure class="schema">
  <svg viewBox="0 0 640 300" role="img" aria-label="Maquette du siège : RT-SIE-01 relié à SW-SIE-01 par Fa0/24, SW-SIE-01 relié à SW-SIE-02 et SW-SIE-03 par Gi0/1 et Gi0/2, lien de secours Fa0/24 entre SW-SIE-02 et SW-SIE-03">
    <rect class="s-warm" x="250" y="14" width="140" height="44" rx="8"/>
    <text class="s-text" x="320" y="34" text-anchor="middle">RT-SIE-01</text>
    <text class="s-small" x="320" y="50" text-anchor="middle">G0/0</text>
    <path class="s-line" d="M320 58 V108"/>
    <text class="s-small" x="328" y="90">Fa0/24</text>
    <rect class="s-accent" x="230" y="108" width="180" height="50" rx="8"/>
    <text class="s-title" x="320" y="130" text-anchor="middle">SW-SIE-01</text>
    <text class="s-small" x="320" y="148" text-anchor="middle">salle serveurs · 10.10.99.1</text>
    <path class="s-line" d="M260 158 L140 220 M380 158 L500 220"/>
    <text class="s-small" x="160" y="182">Gi0/1</text>
    <text class="s-small" x="440" y="182">Gi0/2</text>
    <text class="s-small" x="110" y="214">Gi0/1</text>
    <text class="s-small" x="500" y="214">Gi0/1</text>
    <rect class="s-accent" x="50" y="220" width="180" height="50" rx="8"/>
    <text class="s-title" x="140" y="242" text-anchor="middle">SW-SIE-02</text>
    <text class="s-small" x="140" y="260" text-anchor="middle">étage · 10.10.99.2</text>
    <rect class="s-accent" x="410" y="220" width="180" height="50" rx="8"/>
    <text class="s-title" x="500" y="242" text-anchor="middle">SW-SIE-03</text>
    <text class="s-small" x="500" y="260" text-anchor="middle">étage · 10.10.99.3</text>
    <path class="s-line-accent" d="M230 245 H410"/>
    <text class="s-small" x="320" y="238" text-anchor="middle">Fa0/24 ↔ Fa0/24 (secours)</text>
    <rect class="s-box" x="20" y="108" width="170" height="50" rx="8"/>
    <text class="s-text" x="105" y="130" text-anchor="middle">SRV-HV01, serveurs</text>
    <text class="s-small" x="105" y="148" text-anchor="middle">VLAN 10 et 99</text>
    <path class="s-line" d="M190 133 H230"/>
    <rect class="s-ok" x="450" y="108" width="170" height="50" rx="8"/>
    <text class="s-text" x="535" y="130" text-anchor="middle">Poste d'administration</text>
    <text class="s-small" x="535" y="148" text-anchor="middle">10.10.99.12</text>
    <path class="s-line" d="M410 133 H450"/>
  </svg>
  <figcaption>La maquette Packet Tracer du module m07. Les adresses 10.10.99.1 à 10.10.99.3 sont les interfaces d'administration des commutateurs, dans le VLAN 99 ADMIN.</figcaption>
</figure>
<div class="callout info"><strong>À savoir</strong><p>En production, les commutateurs actuels de Transports Durand sont des Catalyst de la gamme 9200 sous IOS XE, dont les ports se nomment <code>GigabitEthernet1/0/1</code> et suivants (voir m07-c01). Toutes les commandes de ce chapitre s'y saisissent à l'identique ; seuls les noms d'interfaces changent. La maquette utilise le 2960 parce qu'il est disponible et complet dans Packet Tracer.</p></div>

<h2>1. Accéder au commutateur</h2>
<h3>Le port console : l'accès de premier recours</h3>
<p>Un commutateur neuf n'a pas d'adresse IP : le seul moyen de le configurer est le <strong>port console</strong>, une liaison série locale. Selon les modèles, il s'agit d'un port RJ45 (câble console « bleu » RJ45 vers DB9, ou RJ45 vers USB) ou d'un port USB mini-B ou USB-C, qui demande parfois l'installation d'un pilote sur le poste. Côté poste, on utilise un émulateur de terminal comme PuTTY (type de connexion <em>Serial</em>, sur le port COM attribué par Windows, visible dans le Gestionnaire de périphériques). Les paramètres standard sont : <strong>9600 bauds, 8 bits de données, pas de parité, 1 bit d'arrêt, pas de contrôle de flux</strong> (on note souvent « 9600 8N1 »).</p>
<p>Le port console reste l'accès de secours tout au long de la vie de l'équipement : c'est par lui que l'on reprend la main quand une erreur de configuration a coupé l'accès réseau. Il doit donc lui aussi être protégé par un mot de passe, et le commutateur doit être installé dans un local fermé : celui qui a un accès physique à un équipement réseau peut, avec un peu de temps, en prendre le contrôle (des procédures de récupération de mot de passe existent pour les administrateurs légitimes, et elles fonctionnent aussi pour les autres).</p>
<p>Dans Packet Tracer, reliez le port RS-232 d'un PC au port Console du commutateur avec le câble « Console », puis ouvrez l'application <em>Terminal</em> de l'onglet <em>Desktop</em> du PC : les paramètres par défaut conviennent.</p>
<h3>Le premier démarrage</h3>
<p>Un commutateur réel sans configuration propose, à la fin de son démarrage, un assistant de configuration initiale (<em>setup mode</em>). La question ressemble à ceci (exemple représentatif) :</p>
<pre class="terminal">--- System Configuration Dialog ---

Would you like to enter the initial configuration dialog? [yes/no]: no

Press RETURN to get started!</pre>
<p>Répondez <code>no</code> : l'assistant est pratique mais limité, et un technicien configure toujours ses équipements en ligne de commande, avec des modèles de configuration documentés. Après la touche Entrée, l'invite <code>Switch&gt;</code> apparaît.</p>

<h2>2. Les modes d'exécution d'IOS</h2>
<h3>Une hiérarchie de modes</h3>
<p>L'interface en ligne de commande (CLI, <em>Command Line Interface</em>) d'IOS est organisée en modes successifs. L'invite indique toujours le mode courant, et chaque mode n'accepte que ses propres commandes. Savoir lire l'invite est le premier réflexe à acquérir.</p>
<figure class="schema">
  <svg viewBox="0 0 640 330" role="img" aria-label="Modes d'IOS : mode utilisateur, mode privilégié, configuration globale puis sous-modes interface, ligne et VLAN, avec les commandes de passage">
    <rect class="s-box" x="20" y="20" width="180" height="60" rx="8"/>
    <text class="s-title" x="110" y="44" text-anchor="middle">Utilisateur</text>
    <text class="s-small" x="110" y="66" text-anchor="middle">SW-SIE-02&gt;</text>
    <rect class="s-accent" x="230" y="20" width="180" height="60" rx="8"/>
    <text class="s-title" x="320" y="44" text-anchor="middle">Privilégié</text>
    <text class="s-small" x="320" y="66" text-anchor="middle">SW-SIE-02#</text>
    <rect class="s-warm" x="440" y="20" width="180" height="60" rx="8"/>
    <text class="s-title" x="530" y="44" text-anchor="middle">Configuration globale</text>
    <text class="s-small" x="530" y="66" text-anchor="middle">SW-SIE-02(config)#</text>
    <path class="s-line-accent" d="M200 42 H230 M410 42 H440"/>
    <text class="s-small" x="215" y="100" text-anchor="middle">enable</text>
    <text class="s-small" x="425" y="100" text-anchor="middle">configure terminal</text>
    <path class="s-line" d="M230 62 H200 M440 62 H410"/>
    <text class="s-small" x="215" y="118" text-anchor="middle">disable</text>
    <text class="s-small" x="425" y="118" text-anchor="middle">exit / end</text>
    <path class="s-line" d="M530 80 V150 M530 150 L110 190 M530 150 L320 190 M530 150 L530 190"/>
    <rect class="s-ok" x="20" y="190" width="180" height="60" rx="8"/>
    <text class="s-title" x="110" y="214" text-anchor="middle">Interface</text>
    <text class="s-small" x="110" y="236" text-anchor="middle">(config-if)#</text>
    <rect class="s-ok" x="230" y="190" width="180" height="60" rx="8"/>
    <text class="s-title" x="320" y="214" text-anchor="middle">Ligne</text>
    <text class="s-small" x="320" y="236" text-anchor="middle">(config-line)#</text>
    <rect class="s-ok" x="440" y="190" width="180" height="60" rx="8"/>
    <text class="s-title" x="530" y="214" text-anchor="middle">VLAN</text>
    <text class="s-small" x="530" y="236" text-anchor="middle">(config-vlan)#</text>
    <text class="s-small" x="110" y="272" text-anchor="middle">interface Fa0/5</text>
    <text class="s-small" x="320" y="272" text-anchor="middle">line vty 0 15</text>
    <text class="s-small" x="530" y="272" text-anchor="middle">vlan 99</text>
    <text class="s-small" x="320" y="306" text-anchor="middle">exit : remonte d'un niveau · end ou Ctrl+Z : retour direct au mode privilégié</text>
  </svg>
  <figcaption>Les modes d'IOS. Le mode privilégié donne accès à toutes les commandes de consultation ; la configuration globale et ses sous-modes modifient l'équipement.</figcaption>
</figure>
<table>
  <thead><tr><th>Mode</th><th>Invite</th><th>Comment y entrer</th><th>Usage</th></tr></thead>
  <tbody>
    <tr><td>Exécution utilisateur (<em>user EXEC</em>)</td><td><code>Switch&gt;</code></td><td>À la connexion</td><td>Quelques commandes de consultation limitées (<code>ping</code>, <code>show version</code>)</td></tr>
    <tr><td>Exécution privilégiée (<em>privileged EXEC</em>)</td><td><code>Switch#</code></td><td><code>enable</code></td><td>Toutes les commandes <code>show</code>, <code>copy</code>, <code>reload</code>, <code>debug</code> ; accès à la configuration</td></tr>
    <tr><td>Configuration globale</td><td><code>Switch(config)#</code></td><td><code>configure terminal</code></td><td>Paramètres de l'équipement entier (nom, mots de passe, VLAN)</td></tr>
    <tr><td>Configuration d'interface</td><td><code>Switch(config-if)#</code></td><td><code>interface FastEthernet0/5</code></td><td>Paramètres d'un port ou d'une interface virtuelle</td></tr>
    <tr><td>Configuration d'un groupe de ports</td><td><code>Switch(config-if-range)#</code></td><td><code>interface range Fa0/1 - 10</code></td><td>Même configuration appliquée à plusieurs ports</td></tr>
    <tr><td>Configuration de ligne</td><td><code>Switch(config-line)#</code></td><td><code>line console 0</code> ou <code>line vty 0 15</code></td><td>Accès console et accès distants</td></tr>
  </tbody>
</table>
<h3>Les aides à la saisie</h3>
<ul>
  <li><strong>Le point d'interrogation</strong> : <code>?</code> seul liste les commandes disponibles dans le mode courant ; <code>show ?</code> liste les arguments possibles ; <code>sh?</code> liste les commandes commençant par « sh ».</li>
  <li><strong>Les abréviations</strong> : IOS accepte toute abréviation non ambiguë. <code>conf t</code> vaut <code>configure terminal</code>, <code>sh ip int br</code> vaut <code>show ip interface brief</code>, <code>int fa0/5</code> vaut <code>interface FastEthernet0/5</code>. Dans la documentation et les scripts, écrivez les commandes en entier : elles restent lisibles par tous.</li>
  <li><strong>La touche Tab</strong> complète le mot en cours ; les flèches haut et bas rappellent les commandes précédentes.</li>
  <li><strong>La commande <code>do</code></strong> exécute une commande du mode privilégié depuis un mode de configuration : <code>do show ip interface brief</code> évite de sortir du mode de configuration pour vérifier son travail.</li>
  <li><strong>Le préfixe <code>no</code></strong> annule une commande de configuration : <code>no shutdown</code> active un port, <code>no ip domain-lookup</code> désactive la résolution de noms.</li>
  <li><strong>Ctrl+Maj+6</strong> interrompt une commande longue, comme un <code>ping</code> ou un <code>traceroute</code> qui n'aboutit pas.</li>
</ul>
<h3>Les messages d'erreur</h3>
<p>IOS signale les erreurs de saisie par trois messages qu'il faut savoir interpréter (exemples représentatifs) :</p>
<pre class="terminal">SW-SIE-02# configure termnal
                     ^
% Invalid input detected at '^' marker.

SW-SIE-02# co
% Ambiguous command:  "co"

SW-SIE-02(config)# hostname
% Incomplete command.</pre>
<p>Le premier indique, par l'accent circonflexe, l'endroit où la saisie devient incompréhensible : ici, la faute de frappe dans « terminal ». Le deuxième signale une abréviation qui correspond à plusieurs commandes (<code>configure</code>, <code>copy</code>, <code>connect</code>). Le troisième indique qu'il manque un argument. Le message « Invalid input » apparaît aussi, et c'est une erreur très fréquente chez les débutants, quand on saisit une commande dans le mauvais mode : <code>show running-config</code> est refusée en mode configuration (il faut écrire <code>do show running-config</code>), <code>hostname</code> est refusée en mode privilégié.</p>

<h2>3. Les fichiers de configuration et les mémoires</h2>
<h3>running-config et startup-config</h3>
<p>C'est la notion la plus importante du chapitre. Un commutateur Cisco manipule deux configurations distinctes :</p>
<ul>
  <li>la <strong>configuration en cours</strong> (<em>running-config</em>), stockée en mémoire vive (RAM). Toute commande saisie en mode configuration la modifie <strong>immédiatement</strong> : il n'y a ni bouton « Appliquer », ni confirmation. Elle disparaît à l'extinction ;</li>
  <li>la <strong>configuration de démarrage</strong> (<em>startup-config</em>), stockée en mémoire non volatile (NVRAM). Elle est chargée au démarrage pour devenir la configuration en cours. Elle ne change que lorsqu'on l'enregistre explicitement.</li>
</ul>
<pre class="schema">
  Flash           NVRAM                RAM
 ┌───────────┐   ┌────────────────┐   ┌────────────────┐
 │ image IOS │   │ startup-config │──►│ running-config │
 │ vlan.dat  │   │ (démarrage)    │◄──│ (en cours)     │
 └───────────┘   └────────────────┘   └────────────────┘
                   ──► : chargée au démarrage      ▲
                   ◄── : copy running-config       │ chaque commande
                         startup-config            │ la modifie aussitôt
</pre>
<p>L'enregistrement se fait en mode privilégié :</p>
<pre><code class="lang-cisco">SW-SIE-02# copy running-config startup-config
Destination filename [startup-config]?
Building configuration...
[OK]</code></pre>
<p>Appuyez sur Entrée à la question du nom de fichier pour accepter la valeur proposée. La commande historique <code>write memory</code> (abrégée <code>wr</code>) produit le même résultat ; elle reste très utilisée, mais Cisco recommande la forme <code>copy</code>.</p>
<p>Cette séparation est aussi une sécurité : tant que vous n'avez pas enregistré, un simple redémarrage (<code>reload</code>) annule toutes vos modifications. Sur un équipement distant, la commande <code>reload in 10</code> programme un redémarrage dans dix minutes : si une erreur vous coupe l'accès, le commutateur redémarre seul sur l'ancienne configuration ; si tout va bien, <code>reload cancel</code> annule le redémarrage avant d'enregistrer (cette méthode de retour arrière est reprise au chapitre m15-c01).</p>
<div class="callout warn"><strong>Piège</strong><p>Le commutateur ne propose d'enregistrer que si vous lancez vous-même <code>reload</code> (« System configuration has been modified. Save? [yes/no]: ») ; une coupure de courant, elle, ne prévient pas. Si vous oubliez <code>copy running-config startup-config</code>, tout fonctionne parfaitement… jusqu'à la prochaine coupure de courant, parfois des mois plus tard, quand plus personne ne se souvient de ce qui avait été modifié.</p></div>
<h3>Les autres mémoires</h3>
<ul>
  <li>La <strong>mémoire flash</strong> contient l'image du système IOS et, sur les commutateurs, le fichier <code>vlan.dat</code>, qui stocke la base des VLAN (voir m07-c03). Son contenu s'affiche avec <code>show flash:</code>.</li>
  <li>La <strong>ROM</strong> contient le programme d'amorçage, qui charge IOS.</li>
  <li><code>show version</code> affiche la version d'IOS, le modèle, le numéro de série, la durée de fonctionnement depuis le dernier démarrage (<em>uptime</em>) et la quantité de mémoire : c'est la première commande à saisir sur un équipement inconnu.</li>
</ul>
<h3>Consulter et remettre à zéro</h3>
<pre><code class="lang-cisco">SW-SIE-02# show running-config
SW-SIE-02# show running-config | include hostname
SW-SIE-02# show running-config | section line vty
SW-SIE-02# show running-config interface FastEthernet0/5
SW-SIE-02# show startup-config</code></pre>
<p>Les filtres après la barre verticale sont précieux sur une configuration de plusieurs centaines de lignes : <code>include</code> ne garde que les lignes contenant un motif, <code>section</code> affiche un bloc entier (une interface, les lignes VTY), <code>begin</code> commence l'affichage au premier motif trouvé.</p>
<p>Pour remettre un commutateur de laboratoire à l'état d'usine, on efface la configuration de démarrage et la base des VLAN, puis on redémarre :</p>
<pre><code class="lang-cisco">SW-SIE-02# erase startup-config
SW-SIE-02# delete flash:vlan.dat
SW-SIE-02# reload</code></pre>
<p>Oublier <code>delete flash:vlan.dat</code> est un piège classique : la configuration est vide, mais les anciens VLAN réapparaissent au redémarrage, car ils ne sont pas stockés dans la startup-config (sauf en mode VTP transparent, voir m07-c03). Ces trois commandes sont évidemment à proscrire sur un équipement de production.</p>
<p>Avant toute intervention importante, sauvegardez aussi la configuration hors de l'équipement : <code>copy running-config tftp:</code> l'envoie vers un serveur TFTP, ou plus simplement copiez la sortie de <code>show running-config</code> dans le ticket d'intervention. La sauvegarde automatisée des configurations réseau relève de la politique de sauvegarde (m12-c01).</p>
<div class="callout cas"><strong>Cas réel</strong><p>Un lundi matin, après une coupure électrique du week-end plus longue que l'autonomie de l'onduleur, les téléphones IP d'un étage de Transports Durand ne fonctionnent plus et une dizaine de postes n'obtiennent plus d'adresse. Le technicien se connecte en console à SW-SIE-03 : ses ports sont tous revenus dans le VLAN 1, sans description, et le nom d'hôte est redevenu « Switch ». Le prestataire qui avait reconfiguré le commutateur trois mois plus tôt n'avait jamais enregistré sa configuration. Heureusement, il en avait laissé une copie dans son rapport d'intervention : elle est recollée en mode configuration, vérifiée, puis enregistrée. Depuis, la procédure interne impose de terminer toute intervention par <code>copy running-config startup-config</code>, puis de comparer <code>show running-config</code> et <code>show startup-config</code>, et la configuration de chaque équipement est archivée chaque nuit.</p></div>

<h2>4. La configuration de base</h2>
<h3>Identité et confort de travail</h3>
<pre><code class="lang-cisco">Switch&gt; enable
Switch# configure terminal
Switch(config)# hostname SW-SIE-02
SW-SIE-02(config)# no ip domain-lookup
SW-SIE-02(config)# banner motd #Acces reserve au personnel autorise de Transports Durand. Toute connexion est journalisee.#
SW-SIE-02(config)# service timestamps log datetime msec</code></pre>
<ul>
  <li><code>hostname</code> donne son nom à l'équipement ; l'invite change immédiatement. Un nom conforme à la convention de l'entreprise évite de configurer le mauvais commutateur quand plusieurs sessions sont ouvertes.</li>
  <li><code>no ip domain-lookup</code> désactive la résolution DNS des commandes inconnues. Sans elle, une faute de frappe en mode privilégié (<code>shwo</code>) est interprétée comme un nom de machine à joindre, et la console reste bloquée plusieurs secondes sur un message du type <code>Translating "shwo"...domain server (255.255.255.255)</code>.</li>
  <li><code>banner motd</code> (<em>message of the day</em>) affiche un avertissement avant l'authentification. Le caractère qui suit le mot <code>motd</code> (ici <code>#</code>) délimite le texte : il ne doit pas apparaître dans le message. Le texte rappelle que l'accès est réservé ; il ne doit jamais donner d'information utile à un attaquant (modèle, version, nom de l'administrateur), ni souhaiter la « bienvenue ». Évitez les accents, mal affichés par certains terminaux.</li>
  <li><code>service timestamps log datetime msec</code> horodate les messages du journal, indispensable pour un diagnostic (la synchronisation de l'horloge par NTP est vue au chapitre m09-c06).</li>
</ul>
<h3>Protéger le mode privilégié : enable secret</h3>
<pre><code class="lang-cisco">SW-SIE-02(config)# enable secret &lt;mot-de-passe-robuste&gt;</code></pre>
<p>Remplacez <code>&lt;mot-de-passe-robuste&gt;</code> par un mot de passe robuste de votre choix, conservé dans le coffre-fort de mots de passe de l'équipe. Il est demandé à chaque passage en mode privilégié par la commande <code>enable</code>.</p>
<p>Il existe une commande voisine, <code>enable password</code>, qu'il ne faut <strong>jamais</strong> utiliser : elle stocke le mot de passe en clair dans la configuration. <code>enable secret</code> le stocke sous forme d'empreinte (de type 5, fondée sur MD5, sur les IOS 15 courants) ; si les deux sont présents, <code>enable secret</code> l'emporte. Sur les versions récentes d'IOS et d'IOS XE, la forme <code>enable algorithm-type scrypt secret</code> produit une empreinte de type 9, nettement plus résistante aux attaques par force brute ; elle est à privilégier sur équipement réel, mais Packet Tracer ne l'accepte pas forcément.</p>
<h3>Comptes locaux et lignes d'accès</h3>
<p>Plutôt qu'un mot de passe partagé par ligne, la bonne pratique consiste à créer des comptes nominatifs, afin que le journal indique qui s'est connecté. Chez Transports Durand, l'administrateur dispose du compte d'administration <code>adm.dupont</code>, distinct de son compte utilisateur :</p>
<pre><code class="lang-cisco">SW-SIE-02(config)# username adm.dupont privilege 15 secret &lt;mot-de-passe-robuste&gt;
SW-SIE-02(config)# line console 0
SW-SIE-02(config-line)# login local
SW-SIE-02(config-line)# exec-timeout 10 0
SW-SIE-02(config-line)# logging synchronous
SW-SIE-02(config-line)# exit
SW-SIE-02(config)# service password-encryption</code></pre>
<ul>
  <li><code>privilege 15</code> place l'utilisateur directement en mode privilégié après authentification. Sans cette option, il arrive en mode utilisateur et doit saisir <code>enable</code> puis le enable secret.</li>
  <li><code>login local</code> impose l'authentification par un compte local (nom et mot de passe). La variante <code>password</code> suivie de <code>login</code> n'utilise qu'un mot de passe commun à la ligne, sans nom d'utilisateur : à éviter.</li>
  <li><code>exec-timeout 10 0</code> ferme la session après 10 minutes et 0 seconde d'inactivité : une console ouverte et oubliée dans un local technique est une porte ouverte.</li>
  <li><code>logging synchronous</code> réaffiche la ligne en cours de saisie quand un message du journal s'intercale : sans elle, les messages coupent vos commandes à l'écran.</li>
  <li><code>service password-encryption</code> masque les mots de passe encore stockés en clair (type 7). Ce chiffrement est très faible et se renverse en quelques secondes avec des outils publics : il protège seulement d'un regard par-dessus l'épaule. Il ne dispense pas d'utiliser <code>secret</code> partout.</li>
</ul>
<p>Voici à quoi ressemblent ces lignes dans la configuration en cours (exemple représentatif, empreintes raccourcies) :</p>
<pre class="terminal">SW-SIE-02# show running-config | include secret|password
service password-encryption
enable secret 5 $1$mERr$hx5rVt7rPZ.ZT5Ow4r0Bf0
username adm.dupont privilege 15 secret 5 $1$pdQG$o8nrSzsGXeaL1wh3wPEe/1</pre>
<p>Sur un équipement réel, deux commandes complètent utilement ce socle : <code>security passwords min-length 12</code> impose une longueur minimale aux nouveaux mots de passe, et <code>login block-for 120 attempts 3 within 60</code> bloque les connexions pendant 120 secondes après trois échecs en une minute. Leur prise en charge par Packet Tracer n'est pas garantie : ne bâtissez pas un TP sur elles.</p>

<h2>5. L'interface d'administration dans le VLAN 99</h2>
<h3>Pourquoi une interface virtuelle</h3>
<p>Un commutateur de niveau 2 n'a pas besoin d'adresse IP pour commuter des trames. Il en faut une pour l'administrer à distance (SSH), le superviser (SNMP et syslog, m14-c02) ou le sauvegarder. Cette adresse n'est pas portée par un port physique, mais par une <strong>interface virtuelle de commutation</strong> (SVI, <em>Switch Virtual Interface</em>), nommée <code>interface vlan</code> suivie du numéro de VLAN. Le commutateur est alors joignable par toute machine qui peut atteindre ce VLAN.</p>
<p>Par défaut, l'interface <code>Vlan1</code> existe et beaucoup de tutoriels y placent l'adresse d'administration. C'est une mauvaise pratique : le VLAN 1 est le VLAN par défaut de tous les ports, donc celui où se retrouve n'importe quel appareil branché sur un port non configuré. Le plan de Transports Durand réserve le <strong>VLAN 99 ADMIN</strong> (<code>10.10.99.0/24</code>) à l'administration, et les adresses <code>.1</code> à <code>.9</code> de ce réseau aux équipements réseau (m06-c04). Les commutateurs reçoivent donc <code>10.10.99.1</code> (SW-SIE-01), <code>10.10.99.2</code> (SW-SIE-02) et <code>10.10.99.3</code> (SW-SIE-03) ; la passerelle du VLAN est RT-SIE-01, en <code>10.10.99.254</code>.</p>
<pre><code class="lang-cisco">SW-SIE-02(config)# vlan 99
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
SW-SIE-02(config)# ip default-gateway 10.10.99.254</code></pre>
<p>La création des VLAN (<code>vlan 99</code>, <code>name ADMIN</code>) est expliquée en détail au chapitre m07-c03 ; elle est indispensable ici, car une SVI ne s'active que si son VLAN existe.</p>
<h3>La passerelle par défaut d'un commutateur de niveau 2</h3>
<p>Un commutateur de niveau 2 ne route pas : il se comporte, pour son interface d'administration, comme un simple hôte. Pour répondre à une machine située dans un autre réseau (le poste d'un technicien du VLAN 20, le serveur de supervision SRV-SUP01 du VLAN 10), il doit connaître sa passerelle : c'est le rôle de <code>ip default-gateway</code>. Sans elle, le commutateur répond au ping des machines du VLAN 99, mais reste injoignable depuis tous les autres réseaux, panne classique et déroutante. Sur un commutateur de niveau 3 où le routage est activé (<code>ip routing</code>), cette commande est ignorée : on y configure une route par défaut (<code>ip route 0.0.0.0 0.0.0.0</code> suivi de l'adresse du prochain saut, voir m08-c02).</p>
<h3>L'état de la SVI</h3>
<p>Une SVI n'est active (<em>up/up</em>) que si trois conditions sont réunies : le VLAN existe, l'interface n'est pas désactivée (<code>no shutdown</code>), et <strong>au moins un port actif</strong> appartient à ce VLAN, qu'il s'agisse d'un port d'accès ou d'un lien trunk qui le transporte (m07-c03). Dans la maquette, tant que les trunks ne sont pas configurés, on peut tester l'interface en branchant le poste d'administration (<code>10.10.99.12</code>) sur un port placé provisoirement dans le VLAN 99 (<code>switchport mode access</code> puis <code>switchport access vlan 99</code>, commandes détaillées en m07-c03).</p>
<pre class="terminal">SW-SIE-02# show ip interface brief
Interface              IP-Address      OK? Method Status                Protocol
Vlan1                  unassigned      YES unset  administratively down down
Vlan99                 10.10.99.2      YES manual up                    up
FastEthernet0/1        unassigned      YES unset  up                    up
FastEthernet0/2        unassigned      YES unset  down                  down
FastEthernet0/3        unassigned      YES unset  down                  down
(lignes suivantes omises)
GigabitEthernet0/1     unassigned      YES unset  up                    up
GigabitEthernet0/2     unassigned      YES unset  down                  down</pre>
<p>Cette sortie est un exemple représentatif. Lisez les deux dernières colonnes : <em>Status</em> décrit la couche physique (ou l'état administratif), <em>Protocol</em> la couche liaison. « administratively down » signifie qu'un <code>shutdown</code> est configuré ; « up / down » sur une SVI signifie le plus souvent qu'aucun port actif n'appartient au VLAN ; « down / down » sur un port physique signifie qu'aucun câble n'est branché ou que l'équipement en face est éteint.</p>

<h2>6. L'accès distant par SSH</h2>
<h3>Pourquoi SSH et jamais Telnet</h3>
<p>Telnet (TCP 23) transmet tout en clair, y compris le nom d'utilisateur et le mot de passe : une simple capture Wireshark sur le chemin suffit à les lire (m05-c05). SSH (TCP 22) chiffre la session et authentifie le serveur par sa clé d'hôte (m03-c06). Sur un équipement réseau, seule la version 2 de SSH est acceptable ; la version 1 souffre de faiblesses connues.</p>
<h3>Les étapes de configuration</h3>
<p>SSH exige quatre éléments : un nom d'hôte autre que « Switch », un nom de domaine, une paire de clés RSA et des comptes locaux. L'ordre compte, car la clé est nommée d'après l'hôte et le domaine.</p>
<pre><code class="lang-cisco">SW-SIE-02(config)# ip domain-name durand-transports.example
SW-SIE-02(config)# crypto key generate rsa general-keys modulus 2048
SW-SIE-02(config)# ip ssh version 2
SW-SIE-02(config)# ip ssh time-out 60
SW-SIE-02(config)# ip ssh authentication-retries 3
SW-SIE-02(config)# line vty 0 15
SW-SIE-02(config-line)# login local
SW-SIE-02(config-line)# transport input ssh
SW-SIE-02(config-line)# exec-timeout 10 0
SW-SIE-02(config-line)# logging synchronous
SW-SIE-02(config-line)# end
SW-SIE-02# copy running-config startup-config</code></pre>
<p>La génération de la clé affiche un message du type suivant (exemple représentatif ; dans Packet Tracer, si l'option <code>modulus</code> n'est pas acceptée, saisissez <code>crypto key generate rsa</code> seul et répondez 2048 à la question sur la taille) :</p>
<pre class="terminal">The name for the keys will be: SW-SIE-02.durand-transports.example
% The key modulus size is 2048 bits
% Generating 2048 bit RSA keys, keys will be non-exportable...[OK]
*Mar  1 00:42:17.311: %SSH-5-ENABLED: SSH 1.99 has been enabled</pre>
<ul>
  <li>« SSH 1.99 » signifie que les versions 1 et 2 sont acceptées : c'est pourquoi <code>ip ssh version 2</code> est indispensable juste après. La version 2 exige une clé d'au moins 768 bits ; 2048 bits est la valeur recommandée aujourd'hui.</li>
  <li><code>line vty 0 15</code> configure les seize lignes virtuelles (<em>Virtual TeleType</em>) que propose un 2960, c'est-à-dire seize sessions distantes simultanées. Configurer seulement <code>0 4</code> laisserait les lignes 5 à 15 avec leurs paramètres par défaut.</li>
  <li><code>transport input ssh</code> n'autorise que SSH sur ces lignes : Telnet est refusé.</li>
  <li><code>login local</code> utilise les comptes créés par <code>username</code>. Sans compte local, la connexion SSH est impossible.</li>
</ul>
<p>Vérifiez avec <code>show ip ssh</code>, qui doit indiquer « SSH Enabled - version 2.0 », et <code>show ssh</code>, qui liste les sessions ouvertes. Restreindre l'accès SSH aux seuls postes du VLAN ADMIN demande une liste de contrôle d'accès appliquée aux lignes VTY par <code>access-class</code> : les ACL sont l'objet du chapitre m08-c05.</p>
<h3>Se connecter</h3>
<p>Depuis le poste d'administration sous Windows 11, le client OpenSSH intégré suffit :</p>
<pre><code class="lang-powershell">ssh adm.dupont@10.10.99.2</code></pre>
<p>À la première connexion, le client affiche l'empreinte de la clé d'hôte du commutateur et demande de la confirmer, exactement comme pour un serveur Linux (m03-c06). Dans Packet Tracer, l'invite de commandes d'un PC utilise une syntaxe différente : <code>ssh -l adm.dupont 10.10.99.2</code>.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Les commutateurs anciens ne proposent parfois que des algorithmes d'échange de clés que les clients OpenSSH récents ont désactivés : la connexion échoue avec un message « no matching key exchange method found ». La bonne réponse est de mettre à jour IOS ; en dépannage ponctuel, le client accepte des options pour réactiver un algorithme ancien, à n'utiliser qu'en connaissance de cause et sur un équipement réel identifié.</p></div>

<h2>7. Les interfaces physiques</h2>
<h3>Description, vitesse et duplex</h3>
<p>Chaque port utilisé reçoit une description qui indique ce qui y est branché. C'est elle qui permet, au chapitre m07-c01, de relier un port à une prise murale :</p>
<pre><code class="lang-cisco">SW-SIE-02(config)# interface FastEthernet0/14
SW-SIE-02(config-if)# description Bureau 2.14 - prise B
SW-SIE-02(config-if)# exit
SW-SIE-02(config)# interface GigabitEthernet0/1
SW-SIE-02(config-if)# description Liaison montante vers SW-SIE-01 Gi0/1
SW-SIE-02(config-if)# exit</code></pre>
<p>Par défaut, la vitesse et le duplex sont négociés automatiquement (<code>speed auto</code>, <code>duplex auto</code>), ce qui convient dans presque tous les cas. On ne les fixe à la main (<code>speed 100</code>, <code>duplex full</code>) que pour un équipement ancien qui négocie mal, et alors <strong>des deux côtés</strong> : si un côté est fixé et l'autre en automatique, la négociation échoue, le côté automatique se replie en semi-duplex et l'on obtient une <strong>discordance de duplex</strong> (<em>duplex mismatch</em>). Le lien fonctionne, mais lentement, avec des collisions tardives et des erreurs qui augmentent dans <code>show interfaces</code>, symptôme sournois parce que le ping passe.</p>
<h3>Configurer plusieurs ports à la fois</h3>
<p>La commande <code>interface range</code> applique les mêmes commandes à un groupe de ports, contigus ou non :</p>
<pre><code class="lang-cisco">SW-SIE-02(config)# interface range FastEthernet0/1 - 10 , FastEthernet0/12
SW-SIE-02(config-if-range)# description Poste utilisateur
SW-SIE-02(config-if-range)# exit</code></pre>
<p>Respectez les espaces autour du tiret et de la virgule : certaines versions d'IOS refusent la plage sans eux.</p>
<h3>Désactiver les ports inutilisés</h3>
<p>Un port actif et inutilisé est une invitation : n'importe qui peut y brancher un portable, un point d'accès Wi-Fi personnel ou un équipement malveillant. La règle est simple : <strong>tout port qui n'est pas utilisé est désactivé</strong> et documenté comme tel.</p>
<pre><code class="lang-cisco">SW-SIE-02(config)# interface range FastEthernet0/21 - 23 , GigabitEthernet0/2
SW-SIE-02(config-if-range)# description INUTILISE
SW-SIE-02(config-if-range)# shutdown
SW-SIE-02(config-if-range)# end</code></pre>
<p>Au chapitre m07-c03, ces ports seront en plus placés dans un VLAN « parking » qui ne mène nulle part : ainsi, même réactivés par erreur, ils ne donnent accès à aucun réseau. Activer un nouveau poste demandera alors une action volontaire : affectation au bon VLAN, description, <code>no shutdown</code>.</p>
<h3>Vérifier l'état des ports</h3>
<pre class="terminal">SW-SIE-02# show interfaces status

Port      Name               Status       Vlan       Duplex  Speed Type
Fa0/1     Poste utilisateur  connected    1          a-full  a-100 10/100BaseTX
Fa0/2     Poste utilisateur  notconnect   1            auto   auto 10/100BaseTX
Fa0/14    Bureau 2.14 - pris connected    1          a-full  a-100 10/100BaseTX
Fa0/21    INUTILISE          disabled     1            auto   auto 10/100BaseTX
Gi0/1     Liaison montante v connected    1          a-full a-1000 10/100/1000BaseTX
Gi0/2     INUTILISE          disabled     1            auto   auto 10/100/1000BaseTX</pre>
<p>Exemple représentatif, lignes intermédiaires omises. La description est tronquée à 18 caractères dans cette vue. Le préfixe « a- » signifie que la vitesse ou le duplex ont été négociés automatiquement. Les quatre états à reconnaître sont <em>connected</em> (lien établi), <em>notconnect</em> (rien de branché ou équipement éteint), <em>disabled</em> (<code>shutdown</code> configuré) et <em>err-disabled</em> (port coupé par le commutateur lui-même après une anomalie, voir m07-c04 et m07-c05). La colonne VLAN indique encore 1 pour tous les ports : c'est ce que corrigera le chapitre suivant.</p>
<p>Pour le détail d'un port, <code>show interfaces FastEthernet0/14</code> affiche les compteurs de trafic et d'erreurs (CRC, collisions), indispensables pour diagnostiquer un câble défectueux ou une discordance de duplex.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Lors d'un audit, le prestataire en sécurité de Transports Durand se branche sur une prise libre de la salle de réunion, au rez-de-chaussée. Le port de l'ancien commutateur est actif et dans le VLAN 1, comme l'interface d'administration du commutateur. En quelques minutes, il trouve l'adresse de l'équipement, s'y connecte en Telnet, encore autorisé, et lit dans la configuration un <code>enable password</code> en clair. Il aurait pu reconfigurer tout le réseau du siège. Le plan de remédiation reprend point par point ce chapitre : désactivation des ports libres, administration déplacée dans le VLAN 99, <code>enable secret</code> et comptes nominatifs, SSH version 2 seul, délai d'inactivité sur les lignes. L'audit suivant ne trouve plus rien à signaler sur les commutateurs.</p></div>

<h2>8. Le modèle de configuration de base</h2>
<p>Les techniciens expérimentés n'improvisent pas : ils appliquent un modèle validé, adapté à chaque équipement (nom, adresse), puis vérifient. Voici la synthèse pour SW-SIE-02, à adapter pour SW-SIE-01 (<code>10.10.99.1</code>) et SW-SIE-03 (<code>10.10.99.3</code>) :</p>
<pre><code class="lang-cisco">enable
configure terminal
 hostname SW-SIE-02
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
  ip address 10.10.99.2 255.255.255.0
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
 interface range FastEthernet0/21 - 23 , GigabitEthernet0/2
  description INUTILISE
  shutdown
 end
copy running-config startup-config</code></pre>
<p>Les espaces en début de ligne ne servent qu'à la lisibilité : IOS les ignore quand on colle ce texte dans une session console ou SSH. Collez toujours un modèle par petits blocs et vérifiez les messages : une ligne refusée au milieu d'un collage passe facilement inaperçue. Puis contrôlez le résultat :</p>
<ol>
  <li><code>show running-config</code> : relire l'ensemble, en particulier les lignes VTY et l'absence de <code>enable password</code> ;</li>
  <li><code>show ip interface brief</code> : la SVI Vlan99 est up/up avec la bonne adresse ;</li>
  <li><code>ping 10.10.99.254</code> depuis le commutateur, une fois la passerelle en place (le routage entre VLAN est configuré au chapitre m08-c03) ;</li>
  <li>connexion SSH depuis le poste d'administration, et échec attendu d'une tentative Telnet ;</li>
  <li><code>show interfaces status</code> : les ports inutilisés sont <em>disabled</em> ;</li>
  <li>enregistrement, puis comparaison de <code>show startup-config</code> avec la configuration en cours.</li>
</ol>

<h2>Conclusion</h2>
<p>Vous savez désormais prendre en main un commutateur Cisco : y accéder par la console puis par SSH, circuler entre les modes, distinguer la configuration en cours de la configuration de démarrage et ne jamais oublier d'enregistrer. Le socle de sécurité est posé : mots de passe stockés sous forme d'empreinte, comptes nominatifs, administration isolée dans le VLAN 99, Telnet interdit, ports inutilisés désactivés. Il reste un défaut majeur : tous les ports actifs sont encore dans le même VLAN 1, donc dans le même domaine de diffusion, serveurs, postes, téléphones et invités confondus. Le chapitre m07-c03 découpe le réseau en VLAN et relie les commutateurs par des liens trunk 802.1Q.</p>
`,
  resume: [
    "Un commutateur neuf se configure par le port console (9600 bauds, 8N1, sans contrôle de flux), qui reste ensuite l'accès de secours.",
    "IOS est organisé en modes : utilisateur (>), privilégié (#, par enable), configuration globale ((config)#, par configure terminal) et sous-modes interface, ligne, VLAN.",
    "Le point d'interrogation, la touche Tab, les abréviations non ambiguës et la commande do facilitent la saisie ; les messages Invalid input, Ambiguous command et Incomplete command signalent les erreurs.",
    "Chaque commande modifie immédiatement la running-config (RAM) ; seule copy running-config startup-config l'enregistre dans la startup-config (NVRAM) qui sera chargée au démarrage.",
    "La base des VLAN est stockée dans flash:vlan.dat : une remise à zéro de laboratoire demande erase startup-config, delete flash:vlan.dat et reload.",
    "enable secret stocke une empreinte du mot de passe ; enable password le stocke en clair et ne doit jamais être utilisé ; service password-encryption ne produit qu'un masquage réversible (type 7).",
    "Les comptes nominatifs (username adm.dupont privilege 15 secret) avec login local, exec-timeout et logging synchronous sécurisent la console et les lignes VTY.",
    "L'administration se fait par une SVI dans le VLAN 99 (10.10.99.1 à .3), avec ip default-gateway 10.10.99.254 ; la SVI n'est up/up que si le VLAN existe et compte un port actif.",
    "SSH version 2 exige un nom d'hôte, un nom de domaine, une clé RSA (2048 bits), des comptes locaux, puis transport input ssh sur line vty 0 15.",
    "Chaque port utilisé reçoit une description ; vitesse et duplex restent en automatique ou sont fixés des deux côtés pour éviter une discordance de duplex.",
    "Tout port inutilisé est désactivé (shutdown) et documenté ; show interfaces status distingue connected, notconnect, disabled et err-disabled."
  ],
  glossaire: [
    { terme: "IOS", definition: "Internetwork Operating System : système d'exploitation des routeurs et commutateurs Cisco ; IOS XE en est la version moderne, utilisée sur les Catalyst 9000." },
    { terme: "Port console", definition: "Port série local d'un équipement réseau, utilisé pour la configuration initiale et comme accès de secours." },
    { terme: "Mode privilégié", definition: "Mode d'exécution d'IOS (invite #) obtenu par la commande enable, qui donne accès à toutes les commandes de consultation et à la configuration." },
    { terme: "Configuration globale", definition: "Mode d'IOS (invite (config)#) obtenu par configure terminal, dans lequel on modifie les paramètres de l'équipement." },
    { terme: "running-config", definition: "Configuration en cours, en mémoire vive, modifiée immédiatement par chaque commande et perdue à l'extinction si elle n'est pas enregistrée." },
    { terme: "startup-config", definition: "Configuration de démarrage, stockée en NVRAM et chargée au démarrage ; elle se met à jour par copy running-config startup-config." },
    { terme: "NVRAM", definition: "Mémoire non volatile d'un équipement Cisco, qui conserve la configuration de démarrage sans alimentation." },
    { terme: "enable secret", definition: "Commande qui protège l'accès au mode privilégié par un mot de passe stocké sous forme d'empreinte, contrairement à enable password." },
    { terme: "SVI", definition: "Switch Virtual Interface : interface virtuelle associée à un VLAN (interface vlan 99), qui porte l'adresse IP d'administration d'un commutateur." },
    { terme: "ip default-gateway", definition: "Commande qui indique à un commutateur de niveau 2 la passerelle à utiliser pour répondre aux machines d'autres réseaux." },
    { terme: "Lignes VTY", definition: "Lignes virtuelles d'un équipement Cisco qui reçoivent les sessions distantes (SSH, Telnet) ; un 2960 en compte seize (0 à 15)." },
    { terme: "SSH", definition: "Secure Shell : protocole d'accès distant chiffré (TCP 22) ; seule la version 2 est acceptable sur un équipement réseau." },
    { terme: "Bannière MOTD", definition: "Message affiché avant l'authentification, qui rappelle que l'accès est réservé sans donner d'information exploitable." },
    { terme: "Discordance de duplex", definition: "Situation où un côté d'un lien fonctionne en duplex intégral et l'autre en semi-duplex, provoquant lenteurs et erreurs alors que la connectivité semble correcte." },
    { terme: "interface range", definition: "Commande qui applique une même configuration à un groupe de ports." },
    { terme: "err-disabled", definition: "État d'un port désactivé par le commutateur lui-même après la détection d'une anomalie, par exemple une violation de sécurité." }
  ],
  videos: [
    { type: "chaine", titre: "Formip", detail: "Chaîne francophone consacrée aux réseaux et aux certifications Cisco : rechercher ses vidéos sur la configuration de base d'un commutateur et sur SSH." },
    { type: "chaine", titre: "IT-Connect", detail: "Site et chaîne francophones de tutoriels d'administration : rechercher les contenus consacrés à la configuration d'un switch Cisco." },
    { type: "recherche", titre: "configuration de base switch cisco packet tracer ssh", detail: "Démonstration complète : nom d'hôte, enable secret, SVI d'administration, clé RSA et accès SSH depuis un PC de la maquette." },
    { type: "recherche", titre: "cisco running-config startup-config différence", detail: "Explication du rôle de la RAM et de la NVRAM et de la commande copy running-config startup-config." },
    { type: "recherche", titre: "cisco ios modes enable configure terminal débutant", detail: "Prise en main de la ligne de commande IOS : modes, aide contextuelle, abréviations et messages d'erreur." }
  ]
});

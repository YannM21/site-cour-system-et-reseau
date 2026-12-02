COURSE.registerExos({
  id: "m03-c01",
  exercices: [
    {
      titre: "Noyau, espace utilisateur ou politique de la distribution ?",
      niveau: 1,
      enonce: `
<p>Un collègue affirme : « Linux, c'est le noyau, donc tout ce qui tourne sur SRV-LNX01 est du noyau ». Pour lui montrer la différence entre le noyau et la distribution, classez chacun des éléments suivants dans l'une des trois colonnes : <strong>A. le noyau Linux</strong>, <strong>B. un programme de l'espace utilisateur assemblé par la distribution</strong>, <strong>C. un choix ou un service propre à la distribution</strong> (politique, organisation).</p>
<ol>
  <li>Le partage du temps du processeur entre les programmes en cours d'exécution.</li>
  <li>Le shell Bash.</li>
  <li>Le pilote de la carte réseau virtuelle de la VM.</li>
  <li>La commande <code>ls</code> (projet GNU coreutils).</li>
  <li>Le gestionnaire de services systemd.</li>
  <li>La durée du support de sécurité de Debian 13.</li>
  <li>La gestion du système de fichiers ext4 et de la pile TCP/IP.</li>
  <li>Le gestionnaire de paquets <code>apt</code> et le format <code>.deb</code>.</li>
  <li>La séparation des micrologiciels non libres dans le composant <code>non-free-firmware</code>.</li>
  <li>La bibliothèque C glibc.</li>
</ol>
<p>Question complémentaire : pourquoi Debian se nomme-t-elle officiellement <em>Debian GNU/Linux</em> ?</p>`,
      correction: `
<table>
  <thead><tr><th>Élément</th><th>Colonne</th><th>Justification</th></tr></thead>
  <tbody>
    <tr><td>1. Partage du processeur</td><td>A</td><td>La gestion des processus est l'une des quatre missions du noyau.</td></tr>
    <tr><td>2. Bash</td><td>B</td><td>Le shell est un programme ordinaire, issu du projet GNU ; il demande des services au noyau par des appels système.</td></tr>
    <tr><td>3. Pilote réseau</td><td>A</td><td>Les pilotes de périphériques sont intégrés au noyau ou chargés sous forme de modules du noyau.</td></tr>
    <tr><td>4. <code>ls</code></td><td>B</td><td>Les commandes de base viennent des coreutils GNU, en espace utilisateur.</td></tr>
    <tr><td>5. systemd</td><td>B</td><td>Premier programme lancé par le noyau, mais programme de l'espace utilisateur (couche « systemd et bibliothèques » du schéma du cours).</td></tr>
    <tr><td>6. Durée du support</td><td>C</td><td>C'est la politique de publication de Debian : environ trois ans de sécurité puis deux ans de LTS.</td></tr>
    <tr><td>7. ext4 et TCP/IP</td><td>A</td><td>Systèmes de fichiers et réseau font partie des missions du noyau.</td></tr>
    <tr><td>8. <code>apt</code> et <code>.deb</code></td><td>B et C</td><td><code>apt</code> est un programme de l'espace utilisateur (B) ; le choix du format de paquets et l'organisation des dépôts sont propres à la famille Debian (C). Les deux réponses sont acceptées si elles sont justifiées.</td></tr>
    <tr><td>9. <code>non-free-firmware</code></td><td>C</td><td>Règle d'inclusion des logiciels non libres décidée par Debian.</td></tr>
    <tr><td>10. glibc</td><td>B</td><td>Bibliothèque de l'espace utilisateur, sous licence LGPL.</td></tr>
  </tbody>
</table>
<p><strong>Question complémentaire</strong> : un noyau seul ne propose ni shell ni commande. Le système utilisable associe le noyau Linux aux outils du projet GNU (Bash, coreutils, compilateur) ; la Free Software Foundation insiste sur l'appellation « GNU/Linux », que Debian reprend dans son nom.</p>
<p><strong>Erreurs fréquentes</strong> : classer systemd dans le noyau parce qu'il porte le numéro de processus 1 (il est lancé <em>par</em> le noyau, il n'en fait pas partie) ; oublier que les pilotes sont dans le noyau, ce qui explique qu'un nouveau matériel puisse exiger un noyau plus récent ; croire que la durée du support est une propriété du noyau, alors que la même version du noyau est maintenue différemment par chaque distribution.</p>`
    },
    {
      titre: "Licences libres : quatre situations chez Transports Durand",
      niveau: 1,
      enonce: `
<p>Pour chacune des situations suivantes, indiquez si l'entreprise a une obligation au titre de la licence, laquelle, et justifiez en une ou deux phrases.</p>
<ol>
  <li>Le service informatique modifie un outil de sauvegarde sous licence GPL v3 pour l'adapter à SRV-SAV01. L'outil modifié n'est utilisé qu'en interne.</li>
  <li>Transports Durand s'associe à un fabricant pour vendre à d'autres transporteurs un boîtier de géolocalisation embarqué. Son micrologiciel contient un noyau Linux modifié par le fabricant.</li>
  <li>Une société informatique intègre du code d'OpenSSH (licence BSD) dans un logiciel propriétaire qu'elle vend.</li>
  <li>La carte réseau Wi-Fi d'un portable de test ne fonctionne sous Debian qu'avec un micrologiciel fourni par le constructeur sous licence propriétaire.</li>
</ol>
<p>Question complémentaire : « logiciel libre » signifie-t-il « gratuit » ? Appuyez-vous sur l'exemple de Red Hat.</p>`,
      correction: `
<ol>
  <li><strong>Aucune obligation de publication.</strong> Le copyleft de la GPL ne s'active qu'à la <em>distribution</em> du logiciel. Un usage interne, même modifié, n'impose pas de publier les sources.</li>
  <li><strong>Obligation de fournir le code source</strong> du noyau modifié aux acheteurs du boîtier, sous licence GPL v2 (celle du noyau). Ici, le logiciel est distribué à des clients : le copyleft s'applique. Le cours recommande de faire vérifier ces obligations par le service juridique.</li>
  <li><strong>Pas de copyleft</strong> : la licence BSD est permissive. Le code peut être intégré dans un produit fermé, à condition de conserver la mention de l'auteur et de la licence.</li>
  <li><strong>Pas d'obligation particulière, mais un choix à assumer</strong> : ce micrologiciel est propriétaire ; Debian le place à part, dans le composant <code>non-free-firmware</code>. Son usage est permis par le constructeur ; il faut simplement savoir qu'on ne peut ni l'étudier ni le modifier.</li>
</ol>
<p><strong>Question complémentaire</strong> : non. « Libre » désigne quatre libertés (exécuter, étudier, redistribuer, modifier). Red Hat vend des souscriptions de support pour RHEL, dont le code source est libre : on paie un service, pas un droit d'utilisation du code.</p>
<p><strong>Erreurs fréquentes</strong> : croire que toute modification d'un logiciel GPL doit être publiée (seule la distribution déclenche l'obligation) ; confondre GPL (copyleft) et licences permissives (MIT, BSD, Apache) ; penser qu'un logiciel libre n'a jamais de coût, alors que le support, la formation et le temps d'administration en ont un.</p>`
    },
    {
      titre: "Lire les cycles de vie d'un parc et prioriser les actions",
      niveau: 2,
      enonce: `
<p>Nous sommes le 21 novembre 2026. Vous réalisez un audit pour Meunier Logistique (entreprise fictive, cliente de votre employeur). Voici l'inventaire de ses serveurs Linux :</p>
<table>
  <thead><tr><th>Serveur</th><th>Système</th><th>Rôle</th></tr></thead>
  <tbody>
    <tr><td>ML-WEB01</td><td>Debian 11 Bullseye</td><td>site vitrine exposé sur Internet</td></tr>
    <tr><td>ML-SUP01</td><td>Debian 12 Bookworm</td><td>supervision interne</td></tr>
    <tr><td>ML-APP01</td><td>Debian 13 Trixie</td><td>application interne</td></tr>
    <tr><td>ML-GED01</td><td>Ubuntu Server 24.04 LTS</td><td>gestion électronique de documents</td></tr>
    <tr><td>ML-WMS01</td><td>CentOS 7</td><td>logiciel de gestion d'entrepôt, certifié par son éditeur « RHEL et compatibles »</td></tr>
  </tbody>
</table>
<ol>
  <li>Pour chaque serveur, indiquez l'état du support à la date de l'audit (support de sécurité, LTS, ou plus aucun correctif) en vous appuyant sur les dates du cours.</li>
  <li>Classez les serveurs du plus urgent au moins urgent et proposez une action pour chacun.</li>
  <li>Pour ML-WMS01, quelle distribution proposez-vous et pourquoi pas Debian 13, que l'équipe connaît pourtant mieux ?</li>
</ol>`,
      correction: `
<table>
  <thead><tr><th>Serveur</th><th>État au 21/11/2026</th><th>Priorité</th><th>Action</th></tr></thead>
  <tbody>
    <tr><td>ML-WMS01 (CentOS 7)</td><td>plus aucun correctif depuis juin 2024</td><td>1</td><td>migrer vers Rocky Linux 9 ou AlmaLinux 9 (ou RHEL 9 avec souscription)</td></tr>
    <tr><td>ML-WEB01 (Debian 11)</td><td>LTS terminé en août 2026 : plus aucun correctif</td><td>1</td><td>réinstaller en Debian 13 et y migrer le site ; serveur exposé à Internet, donc risque maximal</td></tr>
    <tr><td>ML-SUP01 (Debian 12)</td><td>support de sécurité terminé en juin 2026 ; en LTS jusqu'en juin 2028</td><td>2</td><td>planifier la mise à niveau vers Debian 13 (notes de publication, sauvegarde, tests)</td></tr>
    <tr><td>ML-GED01 (Ubuntu 24.04 LTS)</td><td>support standard jusqu'en 2029</td><td>3</td><td>maintenir à jour ; noter l'échéance dans l'inventaire</td></tr>
    <tr><td>ML-APP01 (Debian 13)</td><td>support de sécurité jusqu'en août 2028 (prévision), LTS jusqu'en juin 2030 (prévision)</td><td>3</td><td>maintenir à jour</td></tr>
  </tbody>
</table>
<p><strong>Raisonnement</strong> : un serveur sans correctifs accumule des failles connues et publiques. ML-WEB01 et ML-WMS01 sont tous deux dans ce cas ; on peut discuter de leur ordre, mais ML-WEB01, joignable depuis Internet, est le plus exposé, tandis que ML-WMS01 a le retard le plus ancien (plus de deux ans sans correctif). Les deux doivent être traités immédiatement, avec, en attendant, une réduction de l'exposition (filtrage par le pare-feu). Debian 12 n'est pas en danger immédiat grâce à la LTS, mais la migration se planifie maintenant plutôt qu'à la dernière minute.</p>
<p><strong>ML-WMS01</strong> : l'éditeur ne garantit son logiciel que sur RHEL et ses dérivées compatibles. Rocky Linux 9 ou AlmaLinux 9 restent dans cette matrice de compatibilité sans coût de souscription. Installer Debian 13 sortirait le serveur du périmètre de support de l'éditeur : en cas de panne, il pourrait refuser d'intervenir. C'est exactement la situation du cas réel du cours : on choisit la distribution d'abord en fonction des applications hébergées, ensuite en fonction des compétences de l'équipe.</p>
<p><strong>Erreurs fréquentes</strong> : considérer Debian 12 comme « plus supportée » (elle est en LTS jusqu'en 2028) ; croire que la LTS de Debian 11 court encore ; proposer « CentOS 8 » ou « CentOS Stream » comme remplacement de production (CentOS Stream préfigure la prochaine version mineure de RHEL, ce n'est pas une copie stable) ; oublier de noter les dates de fin de support dans l'inventaire.</p>`
    },
    {
      titre: "Contrôler une installation : trouver les écarts avec la fiche",
      niveau: 2,
      enonce: `
<p>Un technicien stagiaire vient d'installer SRV-LNX01 et vous assure que « tout est conforme à la fiche de préparation » (10.10.10.30/24, passerelle 10.10.10.254, DNS 10.10.10.10 et 10.10.10.11, Debian 13). Il ajoute que <code>sudo apt update</code> « n'arrive à joindre aucun serveur ». Voici ce que vous relevez en console :</p>
<pre class="terminal">admlocal@SRV-LNX01:~$ grep PRETTY /etc/os-release
PRETTY_NAME="Debian GNU/Linux 12 (bookworm)"
admlocal@SRV-LNX01:~$ ip -br address
lo               UNKNOWN        127.0.0.1/8 ::1/128
enp0s3           UP             10.10.10.30/8 fe80::a00:27ff:fe4e:66a1/64
admlocal@SRV-LNX01:~$ ip route
10.0.0.0/8 dev enp0s3 proto kernel scope link src 10.10.10.30
admlocal@SRV-LNX01:~$ cat /etc/resolv.conf
nameserver 10.10.10.254
admlocal@SRV-LNX01:~$ hostname -f
SRV-LNX01.ad.durand-transports.example</pre>
<ol>
  <li>Relevez chaque écart avec la fiche de préparation.</li>
  <li>Expliquez lequel de ces écarts empêche <code>apt update</code> de joindre les dépôts, et pourquoi.</li>
  <li>Le masque erroné a-t-il des conséquences, même une fois la passerelle ajoutée ? Prenez l'exemple d'un poste de l'agence de Grenoble (10.20.20.15).</li>
  <li>Écrivez le contenu corrigé de la partie concernée de <code>/etc/network/interfaces</code> et de <code>/etc/resolv.conf</code>, et indiquez depuis quel accès faire la modification.</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Quatre écarts</strong> (le nom complet, lui, est conforme) :
    <ul>
      <li>la version est <strong>Debian 12</strong> : le stagiaire a utilisé une ancienne image ; un nouveau serveur s'installe directement en Debian 13 ;</li>
      <li>le préfixe est <strong>/8</strong> au lieu de /24 (masque 255.0.0.0 au lieu de 255.255.255.0) ;</li>
      <li>il n'existe <strong>aucune route par défaut</strong> : la ligne <code>default via 10.10.10.254</code> manque, la passerelle n'a pas été saisie ;</li>
      <li>le DNS pointe vers <strong>10.10.10.254</strong> (la passerelle) au lieu de SRV-DC01 et SRV-DC02.</li>
    </ul>
  </li>
  <li><strong>L'absence de passerelle</strong> : sans route par défaut, le serveur ne sait joindre que les adresses de son propre réseau. Les miroirs Debian sont sur Internet : aucun paquet ne peut sortir vers eux. Le DNS erroné aggrave la situation (la résolution de <code>deb.debian.org</code> échoue si la passerelle n'assure pas ce service), mais même avec un DNS correct, la route manquante bloque tout.</li>
  <li><strong>Oui.</strong> Avec un /8, le serveur considère que toute adresse en 10.x.x.x est sur son réseau local. Pour répondre au poste 10.20.20.15 de Grenoble, il tentera de le joindre directement sur le VLAN SERVEURS au lieu de passer par la passerelle : la communication échoue. Le défaut ne se voit donc qu'avec certains correspondants, ce qui le rend difficile à diagnostiquer.</li>
  <li><strong>Correction</strong>, à faire <strong>depuis la console</strong> (une erreur de saisie dans ce fichier coupe l'accès réseau, ce qui interdirait toute correction par SSH), avec un éditeur lancé par <code>sudo</code> (voir m03-c02) :
<pre><code class="lang-text"># /etc/network/interfaces (partie concernée)
allow-hotplug enp0s3
iface enp0s3 inet static
        address 10.10.10.30/24
        gateway 10.10.10.254</code></pre>
<pre><code class="lang-text"># /etc/resolv.conf
nameserver 10.10.10.10
nameserver 10.10.10.11</code></pre>
  Redémarrez ensuite la machine depuis la console, puis vérifiez avec <code>ip -br address</code>, <code>ip route</code> (la ligne <code>default via 10.10.10.254 dev enp0s3</code> doit apparaître) et <code>sudo apt update</code>. Quant à la version, la seule réponse propre pour un serveur neuf est de <strong>réinstaller</strong> depuis une image Debian 13 : un serveur qui commence sa vie en Debian 12 devra être mis à niveau dans quelques mois.</li>
</ol>
<p><strong>Méthode à retenir</strong> : on contrôle une installation en comparant point par point la sortie des commandes de vérification (<code>grep PRETTY /etc/os-release</code>, <code>ip -br address</code>, <code>ip route</code>, <code>cat /etc/resolv.conf</code>, <code>hostname -f</code>) avec la fiche de préparation, et non en se fiant à la parole de l'installateur.</p>
<p><strong>Erreurs fréquentes</strong> : ne regarder que l'adresse sans lire le préfixe ; confondre passerelle et serveur DNS ; corriger le réseau depuis une session SSH ; se contenter d'ajouter la passerelle sans corriger le masque.</p>`
    },
    {
      titre: "Rédiger la procédure de mise en service après une installation en DHCP",
      niveau: 3,
      enonce: `
<p>Pour gagner du temps, SRV-LNX01 a été installé sur le réseau NAT de l'hyperviseur, en DHCP, avec le compte <code>admlocal</code> (membre de <code>sudo</code>) et un mot de passe root laissé vide. La VM vient d'être rebranchée sur le réseau interne <code>LAB</code> (VLAN SERVEURS). Son fichier <code>/etc/network/interfaces</code> contient la ligne <code>iface enp0s3 inet dhcp</code>.</p>
<p>Rédigez, dans l'ordre, la procédure complète de mise en service, avec les commandes intégrales et le résultat attendu de chaque contrôle :</p>
<ol>
  <li>passage en adresse fixe conforme à la fiche de préparation ;</li>
  <li>vérifications de l'installation ;</li>
  <li>mises à jour initiales ;</li>
  <li>création du compte nominatif <code>adm.dupont</code> avec les droits d'administration ;</li>
  <li>dernières vérifications et traçabilité.</li>
</ol>
<p>Expliquez au passage : pourquoi <code>su -</code> échoue sur ce serveur ; pourquoi la commande <code>sudo adduser adm.dupont</code> est refusée ; pourquoi on ne supprime pas <code>admlocal</code> une fois <code>adm.dupont</code> créé.</p>`,
      correction: `
<p><strong>1. Adresse fixe, depuis la console de l'hyperviseur</strong> (jamais en SSH : une erreur couperait l'accès). Ouvrez le fichier avec un éditeur en root (<code>sudo nano /etc/network/interfaces</code>, voir m03-c02) et remplacez la ligne <code>iface enp0s3 inet dhcp</code> par :</p>
<pre><code class="lang-text">iface enp0s3 inet static
        address 10.10.10.30/24
        gateway 10.10.10.254</code></pre>
<p>Puis, dans <code>/etc/resolv.conf</code>, remplacez les lignes <code>nameserver</code> obtenues par DHCP par :</p>
<pre><code class="lang-text">nameserver 10.10.10.10
nameserver 10.10.10.11</code></pre>
<pre><code class="lang-bash">sudo reboot</code></pre>
<p><strong>2. Vérifications</strong>, toujours en console :</p>
<pre><code class="lang-bash">hostname                       # SRV-LNX01
hostname -f                    # SRV-LNX01.ad.durand-transports.example
grep PRETTY /etc/os-release    # PRETTY_NAME="Debian GNU/Linux 13 (trixie)"
ip -br address                 # enp0s3 UP 10.10.10.30/24
ip route                       # default via 10.10.10.254 dev enp0s3
cat /etc/resolv.conf           # nameserver 10.10.10.10 et 10.10.10.11</code></pre>
<p>Puis, depuis un poste d'administration : <code>ssh admlocal@10.10.10.30</code>. L'empreinte de la clé du serveur est demandée à la première connexion ; sa vérification est traitée en m03-c06.</p>
<p><strong>3. Mises à jour initiales</strong> :</p>
<pre><code class="lang-bash">sudo apt update          # rafraîchit la liste des paquets disponibles
sudo apt full-upgrade    # installe toutes les mises à jour
sudo reboot              # si le noyau ou des bibliothèques essentielles ont changé</code></pre>
<p><strong>4. Compte nominatif</strong> :</p>
<pre><code class="lang-bash">sudo adduser --allow-bad-names adm.dupont    # mot de passe robuste de votre choix, nom complet
sudo usermod -aG sudo adm.dupont             # ajout au groupe des administrateurs
id adm.dupont</code></pre>
<pre class="terminal">uid=1001(adm.dupont) gid=1001(adm.dupont) groups=1001(adm.dupont),27(sudo)</pre>
<p>L'UID 1001 s'explique : <code>admlocal</code>, premier compte humain, a reçu 1000. Selon la configuration d'<code>adduser</code>, le groupe <code>users</code> (100) peut aussi apparaître. Déconnectez-vous (<code>exit</code>), reconnectez-vous en <code>adm.dupont</code> et contrôlez que <code>sudo apt update</code> fonctionne avec <em>son</em> mot de passe.</p>
<p><strong>5. Dernières vérifications et traçabilité</strong> : <code>timedatectl</code> (heure juste, fuseau Europe/Paris, synchronisation active) ; capture instantanée de la VM nommée par exemple « SRV-LNX01 installé et à jour » ; fiche d'inventaire : nom, adresse, Debian 13, date d'installation, fin du support de sécurité (août 2028, prévision), rôle.</p>
<p><strong>Explications demandées</strong> :</p>
<ul>
  <li><strong><code>su -</code> échoue</strong> : <code>su</code> demande le mot de passe du compte cible, ici root. Le mot de passe root a été laissé vide à l'installation : le compte root est verrouillé. C'est voulu : l'administration passe par <code>sudo</code>, qui rattache chaque action à une personne.</li>
  <li><strong><code>adduser adm.dupont</code> est refusé</strong> : <code>adduser</code>, comme l'installateur, refuse par défaut un point dans le nom ; l'option <code>--allow-bad-names</code> lève la restriction.</li>
  <li><strong>On garde <code>admlocal</code></strong> : c'est le compte local de secours, avec son mot de passe dans le coffre-fort du service. Il sert si le compte nominatif est bloqué ou en cas de problème d'annuaire ; sans lui, et avec root verrouillé, une erreur sur <code>adm.dupont</code> ne laisserait plus aucun accès d'administration.</li>
</ul>
<p><strong>Erreurs fréquentes</strong> : modifier le réseau en SSH ; oublier <code>/etc/resolv.conf</code> (le serveur répond au ping mais <code>apt update</code> échoue sur la résolution des noms) ; écrire <code>usermod -G sudo</code> sans <code>-a</code> (voir m03-c03) ; ne pas tester <code>sudo</code> avec le nouveau compte avant de se déconnecter d'<code>admlocal</code>.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Au sens strict, que désigne le mot « Linux » ?", choix: ["Une distribution complète prête à installer", "Un noyau de système d'exploitation", "Le gestionnaire de paquets de Debian", "L'interface graphique des serveurs"], bonne: 1, explication: "Linux est le noyau créé en 1991 par Linus Torvalds : il gère processus, mémoire, pilotes, systèmes de fichiers et réseau. Une distribution l'assemble avec des milliers d'autres logiciels ; le gestionnaire de paquets (apt) et l'interface graphique sont des programmes de l'espace utilisateur, et un serveur n'a d'ailleurs pas d'interface graphique." },
      { q: "Lequel de ces éléments n'est pas une mission du noyau, mais un apport de la distribution ?", choix: ["Les pilotes de périphériques", "La gestion de la mémoire", "Le gestionnaire de paquets et les dépôts", "La pile réseau TCP/IP utilisée par les cartes réseau"], bonne: 2, explication: "Le gestionnaire de paquets (apt, dnf, zypper) et l'organisation des dépôts sont propres à chaque distribution. Les pilotes, la mémoire et la pile TCP/IP font partie des quatre missions du noyau." },
      { q: "Le service informatique modifie un outil sous licence GPL pour son seul usage interne. Quelle est son obligation ?", choix: ["Aucune obligation de publier ses modifications tant qu'il ne distribue pas l'outil", "Publier le code source modifié sur un dépôt public, dans les 30 jours suivant sa mise en service", "Acheter une licence commerciale à l'auteur", "Placer l'outil modifié sous licence MIT"], bonne: 0, explication: "Le copyleft de la GPL ne s'active qu'à la distribution du logiciel. Un usage interne n'impose rien. Il n'existe ni délai de publication, ni licence à acheter, et l'on ne peut pas changer soi-même la licence d'un logiciel GPL pour une licence permissive." },
      { q: "Un éditeur de logiciel d'entrepôt ne supporte son produit que sur RHEL 9 et ses dérivées compatibles. L'équipe ne connaît que Debian et ne veut pas payer de souscription. Que proposez-vous ?", choix: ["Debian 13, puisque l'équipe la maîtrise", "Fedora, gratuite et issue de Red Hat", "Ubuntu Server 24.04 LTS", "Rocky Linux 9 ou AlmaLinux 9"], bonne: 3, explication: "Rocky Linux et AlmaLinux sont des reconstructions gratuites et compatibles de RHEL : le serveur reste dans la matrice de support de l'éditeur. Debian et Ubuntu en sortiraient ; Fedora est le laboratoire des nouveautés de Red Hat, avec des versions courtes, inadaptées à un serveur de production certifié." },
      { q: "Fin 2026, quelle est la situation de Debian 12 Bookworm ?", choix: ["Elle ne reçoit plus aucun correctif", "Elle est en LTS jusqu'en juin 2028 : sa migration se planifie", "Elle a toujours le support de sécurité complet de l'équipe Debian, jusqu'en 2030", "Elle a exactement le même support que Debian 13"], bonne: 1, explication: "Le support de sécurité de Debian 12 s'est terminé en juin 2026 ; la LTS prend le relais jusqu'en juin 2028. Elle reçoit donc encore des correctifs, mais la migration doit se planifier. 2030 correspond à la fin prévue de la LTS de Debian 13." },
      { q: "Quelle image choisir pour installer un serveur Debian 13 ?", choix: ["L'image live GNOME, pour tester avant d'installer", "L'image i386 pour économiser la mémoire", "L'image netinst amd64", "Le DVD complet avec l'environnement de bureau"], bonne: 2, explication: "L'image netinst amd64 contient le système de base et télécharge le reste à jour depuis les dépôts. Debian 13 ne fournit plus d'installateur i386 ; un serveur n'a pas d'interface graphique, donc ni image live de bureau ni DVD avec bureau." },
      { q: "Comment vérifier sous Windows que l'image ISO téléchargée n'est ni corrompue ni modifiée ?", choix: ["Calculer son empreinte avec Get-FileHash et la comparer à celle du fichier SHA256SUMS publié par Debian", "Vérifier que sa taille est inférieure à 1 Go", "L'ouvrir avec un gestionnaire d'archives", "La faire analyser par l'antivirus du poste, qui signale toute image modifiée ou corrompue pendant le téléchargement"], bonne: 0, explication: "Get-FileHash calcule l'empreinte SHA-256 (algorithme par défaut) ; elle doit être identique à celle publiée à côté des images. La taille ne prouve rien, l'ouverture d'archive ne détecte pas une modification, et l'antivirus ne vérifie pas l'intégrité au bit près." },
      { q: "À l'installation de Debian, que se passe-t-il si l'on laisse le mot de passe root vide ?", choix: ["Root devient accessible sans mot de passe", "L'installation s'arrête en erreur", "Root reçoit automatiquement le mot de passe du premier utilisateur créé, utilisable ensuite avec su", "Root est verrouillé, sudo est installé et le premier utilisateur est placé dans le groupe sudo"], bonne: 3, explication: "C'est le modèle recommandé pour un serveur d'entreprise : chaque action d'administration passe par sudo, avec le mot de passe de la personne, et est journalisée. Root n'est jamais ouvert sans mot de passe et ne reçoit pas celui d'un autre compte." },
      { q: "L'installateur refuse le nom d'utilisateur adm.dupont. Que faites-vous ?", choix: ["Vous recommencez l'installation en mode graphique", "Vous créez un compte de secours admlocal, puis adm.dupont après le premier démarrage avec adduser --allow-bad-names", "Vous écrivez Adm.Dupont en majuscules", "Vous utilisez root pour toute l'administration"], bonne: 1, explication: "L'installateur n'accepte que lettres minuscules, chiffres, tirets et soulignés : le point est refusé, en mode texte comme en mode graphique. Les majuscules sont également refusées. On crée donc admlocal, puis adm.dupont avec l'option --allow-bad-names d'adduser." },
      { q: "Pourquoi choisir « utiliser tout un disque avec LVM » au partitionnement ?", choix: ["Pour pouvoir agrandir les volumes plus tard sans réinstaller", "Parce que GRUB ne démarre que sur LVM", "Parce que LVM chiffre automatiquement le disque et protège ainsi les données en cas de vol", "Parce que LVM rend le disque plus rapide"], bonne: 0, explication: "LVM ajoute une couche de volumes logiques que l'on peut agrandir à chaud (voir m03-c05). Le chiffrement est une option distincte (LVM chiffré), GRUB démarre aussi sur des partitions classiques, et LVM n'accélère pas le disque." },
      { q: "Sur le VLAN SERVEURS, aucun serveur DHCP ne répond et l'installateur échoue à configurer le réseau. Que faites-vous ?", choix: ["Vous installez sans réseau et vous n'y touchez plus", "Vous demandez qu'on active le DHCP sur le VLAN SERVEURS", "Vous configurez le réseau manuellement : 10.10.10.30/24, passerelle 10.10.10.254, DNS 10.10.10.10 10.10.10.11", "Vous saisissez l'adresse 192.168.1.10, valeur par défaut des box"], bonne: 2, explication: "L'absence de DHCP sur ce VLAN est volontaire : un serveur reçoit une adresse fixe, issue du plan d'adressage. L'installateur propose alors la configuration manuelle. Une adresse inventée ne correspond pas au réseau, et une installation sans réseau empêche de récupérer les paquets à jour." },
      { q: "Sur un serveur Debian 13 installé sans environnement de bureau, où se trouve la configuration réseau saisie pendant l'installation ?", choix: ["Dans /etc/netplan/", "Dans la configuration de NetworkManager", "Dans /etc/hostname", "Dans /etc/network/interfaces"], bonne: 3, explication: "Debian sans bureau utilise ifupdown et le fichier /etc/network/interfaces ; les DNS sont dans /etc/resolv.conf. Netplan est l'outil d'Ubuntu, NetworkManager celui des postes avec bureau, et /etc/hostname ne contient que le nom de la machine." },
      { q: "Quelle commande affiche la passerelle par défaut du serveur ?", choix: ["ip -br address", "ip route", "hostname -f", "uname -r"], bonne: 1, explication: "ip route affiche la table de routage, dont la ligne default via 10.10.10.254. ip -br address montre les adresses des interfaces, hostname -f le nom complet et uname -r la version du noyau." },
      { q: "Un collègue veut corriger une erreur dans /etc/network/interfaces de SRV-LNX01 depuis sa session SSH, puis redémarrer le réseau. Que lui conseillez-vous ?", choix: ["De faire la modification depuis la console de l'hyperviseur, car une erreur couperait sa session SSH sans retour possible", "De procéder en SSH, c'est plus confortable pour copier-coller", "De ne rien redémarrer : la modification s'applique dès l'enregistrement", "De passer par apt, qui vérifie la syntaxe du fichier"], bonne: 0, explication: "La console fonctionne même sans réseau : c'est l'accès sûr pour toucher au réseau. En SSH, une faute de frappe coupe la connexion et il n'y a plus moyen de corriger. Le fichier n'est pas relu automatiquement à l'enregistrement, et apt n'a aucun rôle dans la configuration réseau." },
      { q: "Quelle est la toute première action à mener sur un serveur Debian fraîchement installé ?", choix: ["Installer un environnement de bureau léger", "Supprimer le compte de secours admlocal, devenu inutile maintenant que root est verrouillé", "Appliquer les mises à jour avec sudo apt update puis sudo apt full-upgrade", "Définir un mot de passe pour root"], bonne: 2, explication: "L'image date de plusieurs semaines ou mois : des correctifs de sécurité ont été publiés depuis. On met donc à jour avant tout. Un serveur n'a pas de bureau, admlocal est conservé comme compte de secours, et root reste verrouillé au profit de sudo." }
    ]
  },
  tp: {
    titre: "Installer SRV-LNX01 sous Debian 13 et le mettre en service",
    duree: "2 h",
    objectif: "Installer Debian 13 sans interface graphique sur une machine virtuelle conforme à la fiche de préparation de SRV-LNX01, vérifier l'installation, la mettre à jour, créer le compte d'administration nominatif adm.dupont et préparer le disque supplémentaire utilisé en m03-c05.",
    materiel: [
      "Un hyperviseur gratuit : VirtualBox 7, Hyper-V (Windows Pro) ou Proxmox VE",
      "L'image debian-13.x.y-amd64-netinst.iso et le fichier SHA256SUMS, téléchargés depuis le site officiel de Debian",
      "Réseau : carte reliée au réseau interne LAB (adresse fixe 10.10.10.30) si un routeur du laboratoire assure la sortie Internet ; sinon réseau NAT de l'hyperviseur avec DHCP et une redirection de port de l'hôte 2222 vers le port 22 de la VM",
      "Un terminal PowerShell sur l'hôte Windows (client OpenSSH intégré)",
      "Un mot de passe robuste de votre choix pour admlocal et un autre pour adm.dupont"
    ],
    etapes: [
      { titre: "Télécharger l'image et vérifier son empreinte", html: `
<p>Téléchargez l'image netinst amd64 et le fichier <code>SHA256SUMS</code> dans le même dossier. Dans PowerShell, placez-vous dans ce dossier puis calculez l'empreinte (le numéro de version de l'exemple est à adapter) :</p>
<pre><code class="lang-powershell">Get-FileHash .&#92;debian-13.2.0-amd64-netinst.iso
Select-String -Path .&#92;SHA256SUMS -Pattern "netinst"</code></pre>
<p>Comparez les deux empreintes. <code>Get-FileHash</code> l'affiche en majuscules et <code>SHA256SUMS</code> en minuscules : seule la suite de caractères compte. Vous pouvez faire comparer PowerShell lui-même, l'opérateur <code>-eq</code> ne tenant pas compte de la casse :</p>
<pre><code class="lang-powershell">(Get-FileHash .&#92;debian-13.2.0-amd64-netinst.iso).Hash -eq "collez-ici-l-empreinte-du-fichier-SHA256SUMS"</code></pre>
<p>Résultat attendu : <code>True</code>. Si vous obtenez <code>False</code>, retéléchargez l'image : ne démarrez jamais une installation sur une image dont l'empreinte ne correspond pas.</p>` },
      { titre: "Créer la machine virtuelle", html: `
<p>Créez une VM nommée <code>SRV-LNX01</code> : type Linux, Debian 64 bits, <strong>2 Go</strong> de mémoire, <strong>2 processeurs virtuels</strong>, <strong>un seul</strong> disque virtuel de <strong>20 Go</strong> à allocation dynamique, l'ISO dans le lecteur virtuel. Reliez la carte réseau au réseau interne <code>LAB</code> ou au réseau NAT selon votre laboratoire (voir le matériel).</p>
<p>Le disque supplémentaire de 5 Go ne sera ajouté qu'à la fin du TP : avec un seul disque pendant l'installation, aucun risque de partitionner le mauvais.</p>
<p>Notez dans votre compte rendu le mode de démarrage choisi (BIOS ou UEFI) : il change le partitionnement créé automatiquement (partition système EFI en UEFI).</p>` },
      { titre: "Installer : localisation, réseau, nom et domaine", html: `
<p>Démarrez la VM et choisissez <em>Install</em> (mode texte) ou <em>Graphical install</em> : les questions sont identiques. Répondez :</p>
<table>
  <thead><tr><th>Écran</th><th>Réponse</th></tr></thead>
  <tbody>
    <tr><td>Langue, pays, clavier</td><td>Français, France, Français (AZERTY)</td></tr>
    <tr><td>Réseau (réseau LAB)</td><td>l'auto-configuration DHCP échoue : choisissez la configuration manuelle, adresse <code>10.10.10.30/24</code>, passerelle <code>10.10.10.254</code>, DNS <code>10.10.10.10 10.10.10.11</code></td></tr>
    <tr><td>Réseau (réseau NAT)</td><td>acceptez l'adresse obtenue par DHCP</td></tr>
    <tr><td>Nom de la machine</td><td><code>SRV-LNX01</code></td></tr>
    <tr><td>Domaine</td><td><code>ad.durand-transports.example</code></td></tr>
  </tbody>
</table>
<p>Saisissez bien l'adresse <strong>avec</strong> son préfixe <code>/24</code> : sans lui, l'installateur propose un masque qui peut ne pas convenir.</p>` },
      { titre: "Installer : comptes, partitionnement et logiciels", html: `
<ul>
  <li><strong>Mot de passe root</strong> : laissez-le vide, deux fois. Root sera verrouillé et sudo installé.</li>
  <li><strong>Premier utilisateur</strong> : nom complet « Administration locale », identifiant <code>admlocal</code>, mot de passe robuste de votre choix. Essayez d'abord l'identifiant <code>adm.dupont</code> pour constater le refus, puis corrigez.</li>
  <li><strong>Partitionnement</strong> : « Assisté : utiliser tout un disque avec LVM », le disque de 20 Go, « Tout dans une seule partition ». Lisez l'écran récapitulatif avant de valider l'écriture des modifications.</li>
  <li><strong>Miroir</strong> : France, <code>deb.debian.org</code>, mandataire vide ; enquête de popularité : non.</li>
  <li><strong>Sélection des logiciels</strong> : décochez tout environnement de bureau, cochez « serveur SSH » et « utilitaires usuels du système », laissez « serveur web » décoché.</li>
  <li><strong>GRUB</strong> (mode BIOS) : installez-le sur le disque principal (<code>/dev/sda</code>). Retirez l'ISO quand l'installateur l'indique et laissez redémarrer.</li>
</ul>` },
      { titre: "Vérifier l'installation en console", html: `
<p>Connectez-vous en console avec <code>admlocal</code> (le mot de passe ne s'affiche pas pendant la frappe), puis :</p>
<pre><code class="lang-bash">hostname
hostname -f
grep PRETTY /etc/os-release
uname -r
ip -br address
ip route
cat /etc/resolv.conf</code></pre>
<pre class="terminal">admlocal@SRV-LNX01:~$ grep PRETTY /etc/os-release
PRETTY_NAME="Debian GNU/Linux 13 (trixie)"
admlocal@SRV-LNX01:~$ ip -br address
lo               UNKNOWN        127.0.0.1/8 ::1/128
enp0s3           UP             10.10.10.30/24 fe80::a00:27ff:fe4e:66a1/64
admlocal@SRV-LNX01:~$ ip route
default via 10.10.10.254 dev enp0s3 onlink
10.10.10.0/24 dev enp0s3 proto kernel scope link src 10.10.10.30</pre>
<p>Comparez chaque ligne avec la fiche de préparation. Le nom de l'interface (<code>enp0s3</code> sous VirtualBox, <code>ens18</code> sous Proxmox, <code>eth0</code> sous Hyper-V), l'adresse IPv6 de lien local et la version du noyau dépendent de votre VM. En réseau NAT, l'adresse et la passerelle sont celles de l'hyperviseur. Vérifiez enfin que <code>su -</code> échoue : root est bien verrouillé.</p>` },
      { titre: "Se connecter en SSH depuis l'hôte", html: `
<p>Depuis PowerShell sur l'hôte :</p>
<pre><code class="lang-powershell">ssh admlocal@10.10.10.30
# en réseau NAT avec redirection de port :
ssh -p 2222 admlocal@127.0.0.1</code></pre>
<p>À la première connexion, le client affiche l'empreinte de la clé du serveur et demande confirmation : répondez <code>yes</code> (la vérification de cette empreinte est expliquée en m03-c06). Sur un réseau interne VirtualBox, l'hôte ne joint la VM que si votre laboratoire comporte un poste d'administration sur ce réseau ; à défaut, utilisez la variante NAT ou restez en console.</p>` },
      { titre: "Appliquer les mises à jour initiales", html: `
<pre><code class="lang-bash">sudo apt update
sudo apt full-upgrade
sudo reboot</code></pre>
<p>Lors du premier <code>sudo</code>, un avertissement rappelle les responsabilités de l'administrateur, puis le mot de passe d'<code>admlocal</code> est demandé. Lisez la liste des paquets proposés par <code>full-upgrade</code> avant de confirmer. Après le redémarrage, reconnectez-vous et vérifiez <code>uname -r</code> : la version du noyau a peut-être changé.</p>` },
      { titre: "Créer le compte nominatif adm.dupont", html: `
<pre><code class="lang-bash">sudo adduser adm.dupont                      # refusé : le point n'est pas accepté par défaut
sudo adduser --allow-bad-names adm.dupont    # mot de passe robuste de votre choix, nom complet « Admin Dupont »
sudo usermod -aG sudo adm.dupont
id adm.dupont</code></pre>
<pre class="terminal">uid=1001(adm.dupont) gid=1001(adm.dupont) groups=1001(adm.dupont),27(sudo)</pre>
<p>Selon la configuration d'<code>adduser</code>, le groupe <code>users</code> (100) peut aussi apparaître. Déconnectez-vous (<code>exit</code>), reconnectez-vous en <code>adm.dupont</code>, puis testez ses droits :</p>
<pre><code class="lang-bash">whoami
sudo apt update</code></pre>
<p>L'invite doit être <code>adm.dupont@SRV-LNX01:~$</code> et <code>sudo</code> doit accepter le mot de passe d'<code>adm.dupont</code>. À partir de maintenant, <code>admlocal</code> ne sert plus qu'en secours.</p>` },
      { titre: "Ajouter le disque de 5 Go, prendre une capture et documenter", html: `
<p>Vérifiez l'heure avec <code>timedatectl</code>, puis arrêtez proprement la VM :</p>
<pre><code class="lang-bash">timedatectl
sudo poweroff</code></pre>
<p>Dans les paramètres de la VM, ajoutez un <strong>second disque virtuel de 5 Go</strong> (contrôleur SATA sous VirtualBox). Redémarrez, reconnectez-vous et vérifiez :</p>
<pre><code class="lang-bash">lsblk</code></pre>
<p>Un disque <code>sdb</code> de 5 Go, sans partition ni point de montage, doit apparaître : il sera partitionné en m03-c05. Prenez ensuite une <strong>capture instantanée</strong> nommée « SRV-LNX01 installé, à jour, adm.dupont » : elle servira de point de retour avant toutes les manipulations risquées des chapitres suivants. Rédigez enfin la fiche d'inventaire : nom, adresse, système et version, date d'installation, fin du support de sécurité (août 2028, prévision) et de la LTS (juin 2030, prévision), rôle, comptes créés.</p>` }
    ],
    verification: [
      "L'empreinte SHA-256 de l'image a été comparée à SHA256SUMS et la comparaison PowerShell renvoie True",
      "grep PRETTY /etc/os-release affiche Debian GNU/Linux 13 (trixie) et hostname -f affiche SRV-LNX01.ad.durand-transports.example",
      "En réseau LAB, ip -br address affiche 10.10.10.30/24 et ip route la ligne default via 10.10.10.254",
      "su - échoue (root verrouillé) et id adm.dupont montre le groupe 27(sudo)",
      "sudo apt update fonctionne en étant connecté en adm.dupont, en SSH ou en console",
      "lsblk montre le disque sdb de 5 Go vierge, et une capture instantanée de la VM existe",
      "La fiche d'inventaire contient la date de fin de support"
    ],
    pourAllerPlusLoin: `
<p>Installez une seconde VM en <strong>Ubuntu Server 24.04 LTS</strong> et comparez les écrans : l'installateur Subiquity, la configuration réseau par Netplan (<code>/etc/netplan/</code>), le premier utilisateur automatiquement administrateur. Notez les différences dans un tableau. Vous pouvez aussi vérifier la signature GPG du fichier <code>SHA256SUMS</code>, comme on le fait pour les environnements sensibles, en suivant la page de vérification d'authenticité du site de Debian. Enfin, une semaine après l'installation, lancez <code>sudo apt update</code> puis <code>apt list --upgradable</code> : la liste des paquets pour lesquels une nouvelle version est déjà disponible vous donnera une idée du rythme des correctifs.</p>`
  }
});

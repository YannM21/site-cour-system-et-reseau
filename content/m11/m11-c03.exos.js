COURSE.registerExos({
  id: "m11-c03",
  exercices: [
    {
      titre: "Se repérer dans l'architecture de Proxmox VE",
      niveau: 1,
      enonce: `
<ol>
  <li>Associez chaque élément (colonne de gauche) à son rôle (colonne de droite).
    <table>
      <thead><tr><th>Élément</th><th>Rôle</th></tr></thead>
      <tbody>
        <tr><td>1. Debian 13</td><td>A. Outil de ligne de commande qui gère les conteneurs</td></tr>
        <tr><td>2. KVM</td><td>B. Fournit le matériel virtuel de chaque VM (disques, cartes réseau, micrologiciel)</td></tr>
        <tr><td>3. QEMU</td><td>C. Assure la communication entre les nœuds d'un cluster</td></tr>
        <tr><td>4. LXC</td><td>D. Système de base de Proxmox VE 9</td></tr>
        <tr><td>5. qm</td><td>E. Module du noyau qui exploite VT-x/AMD-V</td></tr>
        <tr><td>6. pct</td><td>F. Outil de sauvegarde des VM et des conteneurs</td></tr>
        <tr><td>7. pveam</td><td>G. Conteneurs système partageant le noyau de l'hôte</td></tr>
        <tr><td>8. vzdump</td><td>H. Outil de ligne de commande qui gère les VM</td></tr>
        <tr><td>9. corosync</td><td>I. Gestion des modèles de conteneurs</td></tr>
      </tbody>
    </table>
  </li>
  <li>Pour chaque service, choisissez entre une VM et un conteneur LXC, et justifiez : (a) un contrôleur de domaine Windows Server 2025 ; (b) un serveur DNS secondaire sous Debian ; (c) un petit serveur web interne ; (d) une application qui exige un noyau Linux plus récent que celui de l'hôte.</li>
  <li>À quelle adresse se connecte-t-on à l'interface web d'un nœud installé en 10.10.99.10, avec quel utilisateur et quel domaine d'authentification ? Le navigateur signale un certificat non fiable : est-ce inquiétant ?</li>
</ol>`,
      correction: `
<ol>
  <li><strong>1-D, 2-E, 3-B, 4-G, 5-H, 6-A, 7-I, 8-F, 9-C.</strong> Proxmox VE n'est pas un hyperviseur écrit de zéro, mais un assemblage : Debian pour le système, KVM et QEMU pour les VM (KVM accélère, QEMU fournit le matériel virtuel), LXC pour les conteneurs, et des outils de pilotage (<code>qm</code>, <code>pct</code>, <code>pveam</code>, <code>pvesm</code>, <code>vzdump</code>).</li>
  <li>
    <ul>
      <li>(a) <strong>VM</strong> : un conteneur LXC partage le noyau Linux de l'hôte et ne peut pas exécuter Windows.</li>
      <li>(b) <strong>Conteneur</strong> : service Linux léger ; démarrage en une seconde, quelques dizaines de Mo de mémoire.</li>
      <li>(c) <strong>Conteneur</strong>, pour les mêmes raisons.</li>
      <li>(d) <strong>VM</strong> : un conteneur utilise forcément le noyau de l'hôte ; seule une VM peut avoir son propre noyau.</li>
    </ul>
  </li>
  <li><code>https://10.10.99.10:8006</code>, utilisateur <code>root</code>, domaine « Linux PAM ». Sur une installation neuve, le certificat est auto-signé : l'avertissement est attendu. On le remplacera par un certificat de l'autorité interne ou obtenu par ACME (m13-c04). Ce qui serait inquiétant, c'est que cette interface soit joignable depuis un autre réseau que le VLAN 99 ADMIN, ou depuis Internet. Au quotidien, on utilise des comptes nominatifs avec authentification à deux facteurs plutôt que <code>root</code>.</li>
</ol>`
    },
    {
      titre: "Remettre en état les mises à jour d'un nœud sans abonnement",
      niveau: 1,
      enonce: `
<p>Sur une maquette Proxmox VE 9 installée la veille, sans abonnement, un collègue lance les mises à jour :</p>
<pre class="terminal">root@srv-hv01:~# apt update
Err:4 https://enterprise.proxmox.com/debian/pve trixie InRelease
  401  Unauthorized [IP: 198.51.100.25 443]
Error: Failed to fetch https://enterprise.proxmox.com/debian/pve/dists/trixie/InRelease  401  Unauthorized [IP: 198.51.100.25 443]
Error: The repository 'https://enterprise.proxmox.com/debian/pve trixie InRelease' is not signed.</pre>
<ol>
  <li>Expliquez ce message. Pourquoi apparaît-il sur une installation neuve ?</li>
  <li>Décrivez la méthode recommandée pour corriger, puis écrivez le fichier de dépôt sans abonnement au format de Proxmox VE 9 (emplacement et contenu).</li>
  <li>Le collègue lance ensuite <code>apt upgrade</code>. Qu'en pensez-vous ? Quelle commande faut-il utiliser, et pourquoi ?</li>
  <li>Le directeur demande si ce dépôt convient à la production. Que répondez-vous ? Et pour le dépôt <code>pvetest</code> ?</li>
  <li>Six mois plus tard, une version majeure 10 sort. Le collègue propose de « modifier les dépôts et faire un full-upgrade ». Que lui conseillez-vous ?</li>
</ol>`,
      correction: `
<ol>
  <li>À l'installation, seul le dépôt <strong><code>pve-enterprise</code></strong> est activé. Il exige une clé d'abonnement payant : sans elle, le serveur répond <code>401 Unauthorized</code> et <code>apt update</code> échoue sur ce dépôt. Le même défaut d'abonnement provoque le message « No valid subscription » à chaque connexion à l'interface.</li>
  <li>Méthode recommandée : dans l'interface, nœud, « Mises à jour », « Dépôts », désactiver le dépôt entreprise puis ajouter le dépôt « No-Subscription ». Le résultat est un fichier deb822 :
<pre><code class="lang-text"># /etc/apt/sources.list.d/proxmox.sources
Types: deb
URIs: http://download.proxmox.com/debian/pve
Suites: trixie
Components: pve-no-subscription
Signed-By: /usr/share/keyrings/proxmox-archive-keyring.gpg</code></pre>
  <code>trixie</code> correspond à Debian 13, base de Proxmox VE 9. On relance ensuite <code>apt update</code>, qui doit se terminer sans erreur.</li>
  <li>À éviter : les mises à jour de Proxmox ajoutent ou retirent régulièrement des paquets, ce qu'<code>apt upgrade</code> refuse de faire ; le système resterait partiellement mis à jour. On utilise toujours :
<pre><code class="lang-bash">apt update
apt full-upgrade
pveversion -v | head -5</code></pre>
  La dernière commande vérifie la version installée de Proxmox VE et de ses composants.</li>
  <li><code>pve-no-subscription</code> contient les mêmes logiciels, publiés plus tôt et un peu moins éprouvés : il convient aux laboratoires et aux petites structures sans support. Pour une production qui doit pouvoir compter sur l'éditeur, on souscrit un abonnement (par processeur physique et par an) donnant accès à <code>pve-enterprise</code> et au support. <code>pvetest</code> contient des versions en test : <strong>jamais</strong> en production.</li>
  <li>Un passage de version majeure ne s'improvise pas : il suit la procédure officielle publiée par Proxmox, avec son outil de vérification préalable (sur le modèle de <code>pve8to9</code> pour le passage de 8 à 9), après une sauvegarde complète des VM et la lecture des notes de version. On le teste d'abord sur une maquette.</li>
</ol>`
    },
    {
      titre: "Diagnostiquer le stockage et le réseau d'un nœud",
      niveau: 2,
      enonce: `
<p><strong>Partie A.</strong> Les VM d'une maquette Proxmox VE commencent à signaler des erreurs d'écriture. Relevés (exemple représentatif) :</p>
<pre class="terminal">root@srv-hv01:~# pvesm status
Name             Type     Status           Total            Used       Available        %
local             dir     active        98497780        14327552        79120380   14.55%
local-lvm     lvmthin     active       832888832       764925103        67963729   91.84%
root@srv-hv01:~# lvs
  LV            VG  Attr       LSize    Pool Origin Data%  Meta%  Move Log Cpy%Sync Convert
  data          pve twi-aotz-- &lt;794.30g             91.84  4.12
  root          pve -wi-ao----   96.00g
  swap          pve -wi-ao----    8.00g
  vm-100-disk-0 pve Vwi-aotz--   64.00g data        71.20
  vm-102-disk-0 pve Vwi-aotz--  500.00g data        98.40
  vm-102-disk-1 pve Vwi-aotz--  400.00g data        50.10</pre>
<ol>
  <li>Quel stockage pose problème, de quel type est-il, et que signifient <code>Data%</code> et <code>Meta%</code> ?</li>
  <li>Additionnez les tailles déclarées des disques de VM visibles. Comparez avec la taille du pool. Que se passera-t-il s'il atteint 100 % ?</li>
  <li>Où rangeriez-vous les ISO, les modèles de conteneurs, les disques des VM et les sauvegardes ?</li>
</ol>
<p><strong>Partie B.</strong> Un stagiaire a modifié le réseau du même nœud à distance. Le port du commutateur relié à <code>eno1</code> est un trunk 802.1Q (VLAN 10 et 99 étiquetés). Après « Appliquer la configuration », l'interface web ne répond plus.</p>
<pre><code class="lang-text">auto lo
iface lo inet loopback

iface eno1 inet manual

auto vmbr0
iface vmbr0 inet static
        address 10.10.99.10/24
        gateway 10.10.99.254
        bridge-ports eno2
        bridge-stp off
        bridge-fd 0</code></pre>
<ol start="4">
  <li>Relevez les deux erreurs et leurs conséquences.</li>
  <li>Écrivez la configuration correcte, avec un pont compatible VLAN et l'adresse d'administration dans le VLAN 99.</li>
  <li>Comment le stagiaire aurait-il dû préparer cette modification ?</li>
</ol>`,
      correction: `
<ol>
  <li><code>local-lvm</code>, de type <strong>LVM-thin</strong> (pool <code>data</code>), rempli à <strong>91,84 %</strong>. <code>Data%</code> indique le remplissage réel du pool (blocs effectivement écrits), <code>Meta%</code> celui de ses métadonnées : les deux se surveillent. Pour chaque disque de VM, <code>Data%</code> indique la part de sa taille déclarée réellement écrite.</li>
  <li>64 + 500 + 400 = <strong>964 Go déclarés</strong> pour un pool d'environ 794 Go : surallocation d'environ 121 %. Le pool est en provisionnement fin, l'interface a laissé créer ces disques. Le disque <code>vm-102-disk-0</code> est presque plein (98,4 %) et <code>vm-102-disk-1</code> peut encore grossir de 200 Go, bien plus que les 65 Go environ restant dans le pool. À 100 %, toutes les VM qui utilisent le pool subissent des <strong>erreurs d'écriture</strong> : corruption possible des systèmes de fichiers et des bases. Actions : libérer de l'espace ou ajouter des disques au groupe de volumes et étendre le pool, revoir les tailles déclarées, et superviser <code>Data%</code> et <code>Meta%</code> avec des seuils d'alerte.</li>
  <li>ISO et modèles de conteneurs : <code>local</code> (répertoire <code>/var/lib/vz</code>). Disques des VM et des conteneurs : <code>local-lvm</code> (ou <code>local-zfs</code>, ou un stockage partagé pour la migration à chaud et la haute disponibilité). Sauvegardes : surtout pas uniquement sur le nœud lui-même ; un stockage de sauvegarde distinct, idéalement un Proxmox Backup Server sur une machine physique séparée (SRV-SAV01 pourrait jouer ce rôle). <code>local</code> accepte les sauvegardes, mais une sauvegarde sur le même serveur disparaît avec lui.</li>
  <li>
    <ul>
      <li><code>bridge-ports eno2</code> : le pont est rattaché à une autre carte que celle câblée sur le trunk (<code>eno1</code>). Plus rien ne sort par le bon port.</li>
      <li>L'adresse d'administration est posée sur <code>vmbr0</code> lui-même, donc émise <strong>sans étiquette</strong>, alors que le VLAN 99 est étiqueté sur le trunk : le trafic d'administration arrive dans le VLAN natif du port, où la passerelle 10.10.99.254 n'existe pas. Même avec la bonne carte, l'hôte resterait injoignable.</li>
    </ul>
  </li>
  <li>
<pre><code class="lang-text">auto lo
iface lo inet loopback

iface eno1 inet manual

auto vmbr0
iface vmbr0 inet manual
        bridge-ports eno1
        bridge-stp off
        bridge-fd 0
        bridge-vlan-aware yes
        bridge-vids 2-4094

auto vmbr0.99
iface vmbr0.99 inet static
        address 10.10.99.10/24
        gateway 10.10.99.254</code></pre>
  Chaque VM reçoit ensuite son VLAN dans sa carte réseau virtuelle (<code>tag=10</code> pour les serveurs).</li>
  <li>Préparer une <strong>console de secours</strong> avant de modifier le réseau d'un hyperviseur distant (écran et clavier, iDRAC ou iLO), relire la configuration avant de l'appliquer, vérifier le nom des cartes (<code>ip -br link</code>) et le mode du port côté commutateur, et faire la modification par l'interface web (nœud, Système, Réseau), qui montre les changements en attente avant de les appliquer.</li>
</ol>`
    },
    {
      titre: "Créer une VM, un conteneur et des sauvegardes en ligne de commande",
      niveau: 2,
      enonce: `
<p>Sur la maquette Proxmox VE (stockages <code>local</code> et <code>local-lvm</code>, pont <code>vmbr0</code> compatible VLAN, stockage de sauvegarde nommé <code>sauvegardes</code>) :</p>
<ol>
  <li>Écrivez la commande qui crée la VM 140, <code>SRV-SUP01</code> : Debian, 2 cœurs, 4 Go, disque de 100 Go sur <code>local-lvm</code> avec contrôleur VirtIO SCSI, carte VirtIO dans le VLAN 10, ISO <code>debian-13-amd64-netinst.iso</code>, démarrage sur le disque puis le CD, agent invité activé. Que reste-t-il à faire dans l'invité pour que l'agent fonctionne ?</li>
  <li>Écrivez les commandes qui téléchargent le modèle Debian 13 et créent le conteneur 121, <code>ct-dns01</code>, non privilégié, 1 cœur, 512 Mo, disque de 8 Go, adresse 10.10.10.62/24 dans le VLAN 10. Pourquoi « non privilégié » ?</li>
  <li>Pour chaque besoin, choisissez le mode de <code>vzdump</code> : (a) la sauvegarde nocturne de toutes les VM, sans interruption ; (b) une VM de base de données dépourvue d'agent invité, pour laquelle l'éditeur exige une cohérence maximale et accepte une coupure de dix minutes la nuit. Écrivez la commande de la sauvegarde manuelle de la VM 140 en mode (a), compressée en zstd.</li>
  <li>Le responsable veut garder une semaine de sauvegardes quotidiennes, un mois d'hebdomadaires et six mois de mensuelles. Où le configurez-vous ?</li>
  <li>Quels avantages apporterait un Proxmox Backup Server sur SRV-SAV01 par rapport à des archives vzdump sur un partage ?</li>
</ol>`,
      correction: `
<ol>
  <li>
<pre><code class="lang-bash">qm create 140 --name SRV-SUP01 --ostype l26 --cores 2 --memory 4096 &#92;
  --scsihw virtio-scsi-single --scsi0 local-lvm:100 &#92;
  --net0 virtio,bridge=vmbr0,tag=10 &#92;
  --ide2 local:iso/debian-13-amd64-netinst.iso,media=cdrom &#92;
  --boot 'order=scsi0;ide2' --agent enabled=1
qm start 140
qm list</code></pre>
  La mémoire s'exprime en Mo (4096), la taille du disque en Go après le nom du stockage (<code>local-lvm:100</code>). <code>--agent enabled=1</code> crée le canal de communication ; dans l'invité, il reste à installer et activer l'agent : <code>apt install qemu-guest-agent</code> puis <code>systemctl enable --now qemu-guest-agent</code>. Si l'option est cochée après coup sur une VM existante, un arrêt et un démarrage complets sont nécessaires (m11-c01).</li>
  <li>
<pre><code class="lang-bash">pveam update
pveam available --section system | grep debian-13
pveam download local debian-13-standard_13.1-2_amd64.tar.zst

pct create 121 local:vztmpl/debian-13-standard_13.1-2_amd64.tar.zst &#92;
  --hostname ct-dns01 --unprivileged 1 --cores 1 --memory 512 &#92;
  --rootfs local-lvm:8 &#92;
  --net0 name=eth0,bridge=vmbr0,tag=10,ip=10.10.10.62/24,gw=10.10.10.254
pct start 121
pct enter 121</code></pre>
  Le nom exact du modèle se relève dans la sortie de <code>pveam available</code>. Dans un conteneur <strong>non privilégié</strong>, l'utilisateur root du conteneur correspond à un utilisateur sans droits sur l'hôte : si le service DNS est compromis, l'attaquant ne devient pas root sur l'hyperviseur. C'est l'option par défaut de l'interface.</li>
  <li>(a) Mode <strong>snapshot</strong> : à chaud, sans interruption ; avec l'agent invité, le système de fichiers de l'invité est gelé un instant pour être cohérent. (b) Mode <strong>stop</strong> : la VM est arrêtée proprement, sauvegardée puis redémarrée ; cohérence maximale au prix d'une interruption, acceptée ici. Sans agent, le mode snapshot ne gèlerait pas le système de fichiers.
<pre><code class="lang-bash">vzdump 140 --storage sauvegardes --mode snapshot --compress zstd</code></pre></li>
  <li>Dans une <strong>tâche planifiée</strong> : « Centre de données », « Sauvegarde », en choisissant les VM, l'horaire, le stockage de destination et les règles de rétention : 7 quotidiennes, 4 hebdomadaires, 6 mensuelles.</li>
  <li>La <strong>déduplication</strong> (un bloc identique n'est stocké qu'une fois, toutes VM et toutes dates confondues), des sauvegardes <strong>incrémentales</strong> très rapides après la première, le <strong>chiffrement côté client</strong>, la <strong>vérification d'intégrité</strong> et la <strong>restauration de fichiers isolés</strong>. Installé sur une machine physique séparée, il survit à la perte de l'hyperviseur. La stratégie globale (3-2-1, copie hors site, tests de restauration) relève du module m12.</li>
</ol>`
    },
    {
      titre: "Reprendre un ESXi existant et conseiller une migration",
      niveau: 3,
      enonce: `
<p>Vous reprenez en maintenance l'infrastructure de la société fictive Bâtiplus (35 salariés) : un seul ESXi 7 administré par l'interface hôte, sans vCenter.</p>
<p><strong>1. Banque de données.</strong> L'alerte « banque de données presque pleine » est active. Dans le dossier de la VM <code>SRV-ERP01</code>, le navigateur affiche :</p>
<pre class="terminal">SRV-ERP01.vmx               4 Ko
SRV-ERP01.nvram           264 Ko
SRV-ERP01.vmdk              1 Ko
SRV-ERP01-flat.vmdk       300 Go
SRV-ERP01-000001.vmdk     118 Go
SRV-ERP01-000002.vmdk      96 Go
vmware.log                  2 Mo</pre>
<p>Le gestionnaire de snapshots de la VM n'affiche aucun snapshot.</p>
<p><strong>2. Réseau.</strong> Le vSwitch0, relié à <code>vmnic0</code>, porte les groupes de ports « VM Network » (ID 0), « VLAN20-POSTES » (ID 20), « FW-TRUNK » (ID 4095) et « Management Network » (ID 0, interface <code>vmk0</code>). Une nouvelle VM branchée sur « VLAN20-POSTES » n'obtient aucune adresse DHCP, alors que les VM de « VM Network » fonctionnent. Le port du commutateur physique relié à <code>vmnic0</code> est en mode accès dans le VLAN 1.</p>
<p><strong>3. Outils invités.</strong> L'interface signale « VMware Tools obsolètes » sur trois VM Windows et « non installés » sur une VM Debian.</p>
<ol>
  <li>Donnez le rôle de chaque fichier de la liste et expliquez l'alerte. Que faites-vous, dans quel ordre et à quel moment ?</li>
  <li>Expliquez le rôle de chaque identifiant de VLAN et de <code>vmk0</code>, puis la panne DHCP. Que faut-il corriger, sans couper l'administration de l'hôte ?</li>
  <li>Quelles conséquences ont des VMware Tools absents ou obsolètes ? Comment les corrigez-vous sur chaque système ?</li>
  <li>ESXi 7 arrive en fin de support. Bâtiplus a trois VM Debian, une VM Windows Server et pas de licence Windows Server Datacenter ; son prestataire maîtrise Linux. Recommandez une solution parmi Hyper-V, Proxmox VE et vSphere, en trois arguments au moins, et citez trois difficultés prévisibles de la migration.</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li><code>.vmx</code> : configuration de la VM (texte) ; <code>.nvram</code> : contenu du micrologiciel virtuel ; <code>.vmdk</code> (1 Ko) : descripteur du disque ; <code>-flat.vmdk</code> : données du disque ; <code>-000001.vmdk</code> et <code>-000002.vmdk</code> : <strong>disques delta</strong> créés par des snapshots ; <code>vmware.log</code> : journal de la VM.</li>
      <li>214 Go de deltas : des snapshots existent sur disque alors que le gestionnaire n'en montre aucun. Ce sont des deltas <strong>orphelins</strong>, typiquement laissés par un ancien logiciel de sauvegarde. Toutes les écritures de la VM vont dans le dernier delta, qui grossit jusqu'à saturer la banque de données ; les VM seraient alors bloquées.</li>
      <li>Ordre : vérifier qu'une <strong>sauvegarde complète</strong> récente et restaurable existe ; libérer de l'espace si la saturation est imminente (ISO, fichiers inutiles) ; utiliser la fonction de <strong>consolidation</strong> des disques pour fusionner les deltas dans le disque de base, <strong>de nuit</strong>, car l'opération est longue et charge le stockage ; vérifier ensuite que les fichiers <code>-00000x.vmdk</code> ont disparu. Enfin, identifier l'outil responsable et surveiller les snapshots.</li>
    </ul>
  </li>
  <li>
    <ul>
      <li>ID <strong>0</strong> : pas d'étiquette, le trafic sort tel quel. ID <strong>20</strong> : les trames des VM sont étiquetées VLAN 20 en sortant par la liaison montante. ID <strong>4095</strong> : toutes les étiquettes sont transmises à la VM, qui gère elle-même les VLAN (trunk vers l'invité, utile pour un pare-feu virtuel). <code>vmk0</code> : interface <strong>VMkernel</strong>, adresse IP de l'hyperviseur lui-même pour l'administration, portée par « Management Network ».</li>
      <li>Panne : le port physique est en <strong>mode accès VLAN 1</strong>. Les trames étiquetées 20 (et 99) n'y sont pas acceptées ; seules passent les trames sans étiquette, celles de « VM Network ». La VM du VLAN 20 ne joint donc pas le serveur DHCP.</li>
      <li>« VM Network » et « Management Network » (ID 0) fonctionnent parce que leur trafic sort sans étiquette, ce que le port d'accès accepte. Correction : passer le port en <strong>trunk 802.1Q</strong> autorisant le VLAN 20 étiqueté, en gardant le VLAN 1 comme VLAN natif pour que le trafic sans étiquette, dont celui de <code>vmk0</code>, continue de passer (m07-c03). Avant l'intervention, prévoir un accès par la console directe du serveur (DCUI), car une erreur couperait l'administration de l'hôte ; idéalement, ajouter une seconde liaison montante <code>vmnic1</code> pour la redondance.</li>
    </ul>
  </li>
  <li>Sans VMware Tools à jour : pilotes paravirtualisés absents (carte <code>vmxnet3</code>, contrôleur PVSCSI) donc performances médiocres, pas d'arrêt propre depuis la console, pas de remontée de l'adresse IP, pas de synchronisation, et pas de snapshot « suspendu » (<em>quiesce</em>) cohérent pour les applications. Windows : mise à jour depuis le menu de la VM. Debian : <code>apt install open-vm-tools</code>.</li>
  <li><strong>Proxmox VE</strong> :
    <ul>
      <li>coût : hyperviseur gratuit, abonnement de support facultatif par processeur et par an, alors que vSphere est désormais un abonnement en offres groupées, difficile à justifier pour un hôte et quatre VM ;</li>
      <li>compétences : le prestataire maîtrise Linux, et trois VM sur quatre sont sous Debian ;</li>
      <li>sauvegarde intégrée (vzdump) et Proxmox Backup Server gratuit, conteneurs LXC pour les petits services ;</li>
      <li>Hyper-V perd ici son avantage principal : sans licence Datacenter, l'argument de cohérence des licences ne joue pas. La licence de la VM Windows Server reste la même quel que soit l'hyperviseur.</li>
    </ul>
  Difficultés prévisibles : installer les <strong>pilotes VirtIO</strong> dans l'invité Windows <strong>avant</strong> de basculer son contrôleur de disque ; <strong>cartes réseau renommées</strong> dans les invités Linux, dont la configuration IP est à reprendre ; <strong>VMware Tools à désinstaller</strong> et agent invité QEMU à installer ; disques à convertir (assistant d'import ESXi de Proxmox VE ou <code>qemu-img convert</code>). Les informations de coût et de licence se datent et se font confirmer par des devis.</li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Sur quel système repose Proxmox VE 9 ?", choix: ["Ubuntu Server 24.04 LTS", "Debian 13 « Trixie »", "Red Hat Enterprise Linux", "Un noyau propriétaire écrit par Proxmox"], bonne: 1, explication: "Proxmox VE 9 repose sur Debian 13, la version 8 sur Debian 12. Tout ce qui s'applique à Debian (apt, systemd, journaux, SSH) s'applique donc au nœud." },
      { q: "Sur quel port l'interface web de Proxmox VE est-elle servie ?", choix: ["443", "8443", "8006", "9090"], bonne: 2, explication: "L'interface est accessible en HTTPS sur le port 8006, par exemple https://10.10.99.10:8006, et ne doit être joignable que depuis le réseau d'administration." },
      { q: "Sur un nœud neuf sans abonnement, apt update renvoie 401 Unauthorized pour enterprise.proxmox.com. Que faites-vous ?", choix: ["Vous désactivez le dépôt entreprise et ajoutez pve-no-subscription", "Vous réinstallez Proxmox VE avec l'image la plus récente publiée sur le site officiel", "Vous activez le dépôt pvetest à la place", "Vous ignorez l'erreur, sans conséquence"], bonne: 0, explication: "Le dépôt pve-enterprise exige une clé d'abonnement. Sans abonnement, on le désactive (nœud, Mises à jour, Dépôts) et on active pve-no-subscription. pvetest ne doit jamais servir en production." },
      { q: "Pourquoi met-on à jour un nœud Proxmox VE avec apt full-upgrade plutôt qu'apt upgrade ?", choix: ["Parce qu'apt upgrade n'existe pas sous Debian 13", "Parce que full-upgrade redémarre automatiquement le nœud", "Parce que full-upgrade fait passer automatiquement le nœud à la version majeure suivante", "Parce que les mises à jour ajoutent ou retirent des paquets, ce qu'upgrade refuse"], bonne: 3, explication: "apt upgrade n'installe ni ne supprime de paquet : le nœud resterait partiellement mis à jour. full-upgrade ne fait pas changer de version majeure, qui suit une procédure officielle avec un outil de vérification comme pve8to9." },
      { q: "De quel type est le stockage local-lvm créé à l'installation en ext4 ?", choix: ["Répertoire", "LVM-thin, à provisionnement fin", "ZFS", "Partage NFS monté depuis le serveur de sauvegarde"], bonne: 1, explication: "local-lvm est un pool LVM-thin : provisionnement fin et snapshots rapides au niveau du bloc. Son remplissage réel se lit dans les colonnes Data% et Meta% de lvs." },
      { q: "Un collègue veut héberger un contrôleur de domaine Windows Server dans un conteneur LXC. Que lui répondez-vous ?", choix: ["C'est possible avec un conteneur privilégié", "C'est possible à condition de télécharger le modèle Windows Server avec pveam", "C'est impossible : un conteneur partage le noyau Linux de l'hôte", "C'est possible, mais seulement en mode de sauvegarde stop"], bonne: 2, explication: "Un conteneur LXC exécute un système Linux en partageant le noyau de l'hôte : il ne peut exécuter ni Windows ni un autre noyau. Un contrôleur de domaine Windows demande une VM." },
      { q: "Quel est l'intérêt d'un conteneur LXC non privilégié ?", choix: ["Le root du conteneur correspond à un utilisateur sans droits sur l'hôte", "Il démarre plus vite qu'un conteneur privilégié", "Il peut exécuter son propre noyau, différent de celui de l'hôte, sans aucun risque", "Il n'a pas besoin de stockage"], bonne: 0, explication: "Dans un conteneur non privilégié, l'utilisateur root est associé à un utilisateur sans droits sur l'hôte : une compromission du conteneur a des conséquences bien plus limitées. C'est l'option par défaut de l'interface." },
      { q: "Quelle commande crée un conteneur sur Proxmox VE ?", choix: ["qm create", "pvesm add", "pveam download", "pct create"], bonne: 3, explication: "pct gère les conteneurs LXC, qm les VM, pvesm les stockages et pveam les modèles de conteneurs (pveam download ne fait que télécharger le modèle)." },
      { q: "Quel mode de vzdump arrête proprement la VM pendant la sauvegarde ?", choix: ["snapshot", "suspend", "stop"], bonne: 2, explication: "Le mode stop arrête proprement la VM, la sauvegarde puis la redémarre : cohérence maximale, interruption de service. snapshot sauvegarde à chaud ; suspend suspend la VM pendant une partie de l'opération." },
      { q: "Qu'apporte Proxmox Backup Server par rapport à de simples archives vzdump ?", choix: ["La haute disponibilité des VM", "La déduplication et des sauvegardes incrémentales rapides", "La migration à chaud entre nœuds", "La conversion automatique des disques VMDK lors de l'import depuis ESXi"], bonne: 1, explication: "PBS stocke une seule fois les blocs identiques, toutes VM et dates confondues, réalise des incrémentales très rapides après la première, chiffre côté client et vérifie l'intégrité." },
      { q: "Pourquoi recommande-t-on au moins trois nœuds pour un cluster Proxmox VE ?", choix: ["Parce que corosync exige un nombre impair de cartes réseau", "Parce que la licence gratuite commence à trois nœuds", "Parce que Ceph est obligatoire dans un cluster", "Parce que le quorum exige une majorité de nœuds joignables"], bonne: 3, explication: "Le cluster n'accepte les modifications que si la majorité des nœuds est joignable. À deux, la perte d'un nœud fait perdre la majorité ; on ajoute alors un petit arbitre externe (QDevice)." },
      { q: "Sur un vSwitch ESXi, que signifie l'identifiant de VLAN 4095 sur un groupe de ports ?", choix: ["Aucune étiquette n'est ajoutée", "Toutes les étiquettes sont transmises à la VM", "Le groupe de ports est désactivé", "Le groupe de ports est réservé au trafic vMotion entre hôtes"], bonne: 1, explication: "L'ID 4095 fait du groupe de ports un trunk vers l'invité : la VM reçoit les trames étiquetées et gère elle-même les VLAN. L'ID 0 signifie « pas d'étiquette »." },
      { q: "Dans le dossier d'une VM ESXi, à quoi correspond le fichier SRV-FIC01-000001.vmdk ?", choix: ["À la configuration de la VM", "Au journal de la VM", "Au disque delta d'un snapshot", "Au contenu du micrologiciel virtuel de la VM"], bonne: 2, explication: "Un snapshot crée un disque delta -00000x.vmdk qui reçoit toutes les écritures. La configuration est dans le .vmx, le journal dans vmware.log, le micrologiciel dans le .nvram." },
      { q: "Qu'est-ce que l'interface vmk0 d'un hôte ESXi ?", choix: ["Une interface VMkernel portant l'adresse d'administration de l'hôte", "La première carte réseau physique de l'hôte", "La carte réseau virtuelle de la première VM créée sur l'hôte ESXi", "Le commutateur distribué de vCenter"], bonne: 0, explication: "vmk0 est une interface IP de l'hyperviseur lui-même, portée par le groupe Management Network. Les cartes physiques s'appellent vmnic0, vmnic1 (liaisons montantes)." }
    ]
  },
  tp: {
    titre: "Installer Proxmox VE en laboratoire et y créer une VM, un conteneur et une sauvegarde",
    duree: "3 h",
    objectif: "Installer Proxmox VE 9 dans une VM Hyper-V grâce à la virtualisation imbriquée, configurer le dépôt sans abonnement, examiner le stockage, créer une VM en ligne de commande et un conteneur LXC non privilégié, puis sauvegarder et planifier les sauvegardes.",
    materiel: [
      "Le poste Windows 11 Pro avec Hyper-V du TP m11-c02, 16 Go de mémoire au minimum, de préférence relié au réseau par une carte filaire",
      "L'image ISO de Proxmox VE 9 et son empreinte SHA-256, téléchargées sur le site officiel de Proxmox",
      "Une VM LAB-PVE01 : 4 vCPU, 8 Go de mémoire fixe, disque de 64 Go, virtualisation imbriquée",
      "Une adresse IP libre de votre réseau local, hors de la plage DHCP de votre box ou de votre routeur"
    ],
    etapes: [
      { titre: "Vérifier l'image et préparer la VM imbriquée", html: `
<p>Contrôlez l'empreinte de l'ISO et comparez-la à celle publiée sur le site officiel :</p>
<pre><code class="lang-powershell">Get-FileHash "D:&#92;ISO&#92;proxmox-ve_9.iso" -Algorithm SHA256</code></pre>
<p>Renommez le fichier ou adaptez le chemin. Si vous ne disposez pas encore d'un commutateur externe, créez-le <strong>depuis la console locale du poste</strong>, jamais à distance, sur la carte filaire (nom relevé avec <code>Get-NetAdapter</code>) :</p>
<pre><code class="lang-powershell">New-VMSwitch -Name "vSwitch-Externe" -NetAdapterName "Ethernet" -AllowManagementOS $true

$nom = "LAB-PVE01"
New-VM -Name $nom -Generation 2 -Path "D:&#92;Hyper-V" -MemoryStartupBytes 8GB -NewVHDPath "D:&#92;Hyper-V&#92;$nom&#92;$nom.vhdx" -NewVHDSizeBytes 64GB -SwitchName "vSwitch-Externe"
Set-VMProcessor -VMName $nom -Count 4 -ExposeVirtualizationExtensions $true
Set-VMMemory -VMName $nom -DynamicMemoryEnabled $false -StartupBytes 8GB
Set-VMNetworkAdapter -VMName $nom -MacAddressSpoofing On
Set-VMFirmware -VMName $nom -SecureBootTemplate "MicrosoftUEFICertificateAuthority"
Add-VMDvdDrive -VMName $nom -Path "D:&#92;ISO&#92;proxmox-ve_9.iso"
Set-VMFirmware -VMName $nom -FirstBootDevice (Get-VMDvdDrive -VMName $nom)</code></pre>
<p>Justifiez chacune des trois commandes de la virtualisation imbriquée en vous appuyant sur m11-c02.</p>` },
      { titre: "Installer Proxmox VE", html: `
<p>Ouvrez la console, démarrez la VM et choisissez l'installation graphique. Renseignez :</p>
<ul>
  <li>disque cible : le disque de 64 Go, système de fichiers <strong>ext4</strong> (le disque virtuel n'a pas besoin de ZFS en laboratoire) ;</li>
  <li>pays France, fuseau Europe/Paris, clavier français ;</li>
  <li>mot de passe root robuste de votre choix et une adresse électronique ;</li>
  <li>nom complet <code>lab-pve01.ad.durand-transports.example</code>, l'adresse IP libre choisie, avec le masque, la passerelle et le serveur DNS de votre réseau.</li>
</ul>
<p>Au redémarrage, la console affiche l'adresse de l'interface web. Retirez l'ISO du lecteur si la VM redémarre sur l'installateur.</p>` },
      { titre: "Se connecter et vérifier la virtualisation imbriquée", html: `
<p>Depuis le poste, ouvrez <code>https://&lt;adresse-du-noeud&gt;:8006</code>, acceptez l'avertissement de certificat auto-signé et connectez-vous en <code>root</code>, domaine « Linux PAM ». Ouvrez le Shell du nœud et vérifiez que le nœud peut lui-même exécuter des VM accélérées :</p>
<pre><code class="lang-bash">grep -Ec '(vmx|svm)' /proc/cpuinfo
ls /dev/kvm
pveversion</code></pre>
<p>Le premier résultat doit être supérieur à 0 et <code>/dev/kvm</code> doit exister. Sinon, l'option <code>-ExposeVirtualizationExtensions</code> n'a pas été appliquée VM arrêtée : corrigez avant de continuer.</p>` },
      { titre: "Configurer le dépôt sans abonnement et mettre à jour", html: `
<p>Lancez <code>apt update</code> dans le Shell et relevez l'erreur <code>401 Unauthorized</code>. Dans l'interface : nœud, « Mises à jour », « Dépôts » ; désactivez le dépôt entreprise et ajoutez « No-Subscription ». Si un autre dépôt marqué entreprise subsiste (Ceph par exemple), désactivez-le aussi. Puis :</p>
<pre><code class="lang-bash">cat /etc/apt/sources.list.d/*.sources
apt update
apt full-upgrade
pveversion -v | head -5</code></pre>
<p>Relevez le contenu du fichier qui décrit le dépôt <code>pve-no-subscription</code> et vérifiez qu'<code>apt update</code> se termine sans erreur.</p>` },
      { titre: "Examiner le stockage", html: `
<pre><code class="lang-bash">pvesm status
lvs</code></pre>
<p>Identifiez <code>local</code> (répertoire) et <code>local-lvm</code> (LVM-thin), et relevez les colonnes <code>Data%</code> et <code>Meta%</code> du pool <code>data</code>. Dans l'interface, téléversez l'ISO <code>debian-13-amd64-netinst.iso</code> dans <code>local</code> (« ISO Images », « Téléverser », ou « Télécharger depuis une URL »).</p>` },
      { titre: "Créer la VM 110 en ligne de commande", html: `
<pre><code class="lang-bash">qm create 110 --name SRV-LNX01 --ostype l26 --cores 2 --memory 2048 &#92;
  --scsihw virtio-scsi-single --scsi0 local-lvm:16 &#92;
  --net0 virtio,bridge=vmbr0 &#92;
  --ide2 local:iso/debian-13-amd64-netinst.iso,media=cdrom &#92;
  --boot 'order=scsi0;ide2' --agent enabled=1
qm start 110
qm list
cat /etc/pve/qemu-server/110.conf</code></pre>
<p>Le pont n'étant pas compatible VLAN dans ce laboratoire, la carte n'a pas d'étiquette. Ouvrez la console de la VM dans l'interface et installez Debian 13 minimal. Une fois l'installation terminée, installez l'agent invité (<code>apt install qemu-guest-agent</code>, puis <code>systemctl enable --now qemu-guest-agent</code>) et vérifiez que l'onglet « Résumé » de la VM affiche son adresse IP. Relancez <code>lvs</code> : un volume <code>vm-110-disk-0</code> est apparu, dont le <code>Data%</code> montre le provisionnement fin.</p>` },
      { titre: "Créer un conteneur LXC non privilégié", html: `
<pre><code class="lang-bash">pveam update
pveam available --section system | grep debian-13
pveam download local &lt;nom-du-modele-releve&gt;
pct create 120 local:vztmpl/&lt;nom-du-modele-releve&gt; &#92;
  --hostname ct-web01 --unprivileged 1 --cores 1 --memory 512 &#92;
  --rootfs local-lvm:8 &#92;
  --net0 name=eth0,bridge=vmbr0,ip=dhcp
pct start 120
pct enter 120</code></pre>
<p><code>ip=dhcp</code> demande une adresse au serveur DHCP de votre réseau, ce qui évite d'en réserver une seconde. Dans le conteneur : définissez le mot de passe root avec <code>passwd</code>, installez nginx (<code>apt update</code>, puis <code>apt install -y nginx</code>), relevez l'adresse avec <code>ip -br address</code>, quittez avec <code>exit</code> et ouvrez cette adresse dans le navigateur du poste. Comparez dans l'interface la mémoire utilisée par le conteneur et par la VM 110, et chronométrez un redémarrage de chacun.</p>` },
      { titre: "Sauvegarder et planifier", html: `
<pre><code class="lang-bash">vzdump 120 --storage local --mode snapshot --compress zstd
ls -lh /var/lib/vz/dump/</code></pre>
<p>Restaurez cette sauvegarde dans un nouveau conteneur 125 depuis l'interface (stockage <code>local</code>, contenu « Sauvegardes », bouton « Restaurer »), démarrez-le, vérifiez que nginx répond, puis supprimez le conteneur 125. Créez ensuite une tâche planifiée dans « Centre de données », « Sauvegarde » : VM 110 et conteneur 120, chaque nuit à 1 h, mode snapshot, rétention 7 quotidiennes, 4 hebdomadaires, 6 mensuelles. Notez dans votre compte rendu pourquoi le stockage <code>local</code> ne conviendrait pas en production.</p>` }
    ],
    verification: [
      "Le nœud LAB-PVE01 est accessible sur le port 8006 et /dev/kvm existe dans le nœud (virtualisation imbriquée fonctionnelle)",
      "Le dépôt pve-no-subscription est actif, le dépôt entreprise désactivé, et apt update se termine sans erreur",
      "La VM 110 tourne avec un disque VirtIO SCSI sur local-lvm, et son adresse IP s'affiche grâce à l'agent invité",
      "Le conteneur 120 est non privilégié, sert une page nginx et a été sauvegardé puis restauré avec succès",
      "Une tâche de sauvegarde planifiée avec règles de rétention est définie, et la limite d'une sauvegarde sur le nœud lui-même est expliquée"
    ],
    pourAllerPlusLoin: `
<p>Ajoutez au nœud un second pont sans carte physique (<code>vmbr1</code>, <code>bridge-ports none</code>) depuis l'interface, reliez-y une seconde carte de la VM 110, et vérifiez que ce réseau est isolé : c'est l'équivalent d'un commutateur privé Hyper-V, que m11-c04 utilise pour reproduire le réseau LAB. Si vous disposez de deux PC capables d'héberger un nœud, montez un cluster de deux nœuds et observez ce qui se passe quand l'un s'arrête : expliquez le rôle du quorum et du QDevice.</p>`
  }
});

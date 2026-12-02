COURSE.registerChapter({
  id: "m11-c03",
  objectifs: [
    "Décrire l'architecture de Proxmox VE (Debian, KVM/QEMU, LXC) et l'installer sur un serveur",
    "Créer une VM et un conteneur LXC dans Proxmox VE, en choisissant le stockage et le pont réseau adaptés",
    "Configurer les dépôts de mises à jour de Proxmox VE selon la présence ou non d'un abonnement",
    "Planifier des sauvegardes vzdump et situer le rôle de Proxmox Backup Server",
    "Expliquer les concepts de VMware ESXi et vCenter : banques de données, vSwitch, groupes de ports, VMware Tools",
    "Comparer de façon argumentée Hyper-V, Proxmox VE et VMware ESXi pour une PME"
  ],
  prerequis: [
    "Concepts de virtualisation et hyperviseurs (m11-c01)",
    "Hyper-V en pratique (m11-c02)",
    "Paquets, services systemd et journaux sous Linux (m03-c04)",
    "Disques, partitions et LVM (m03-c05)",
    "VLAN et trunks 802.1Q (m07-c03)"
  ],
  cours: `
<h2>Introduction : connaître les trois grandes plateformes</h2>
<p>Un technicien qui change d'entreprise ou qui intervient chez plusieurs clients rencontre trois hyperviseurs dans l'immense majorité des PME françaises : <strong>Microsoft Hyper-V</strong>, vu au chapitre précédent, <strong>Proxmox VE</strong>, dont la part de marché a fortement progressé ces dernières années, et <strong>VMware ESXi</strong>, encore présent dans de nombreuses infrastructures installées avant le rachat de VMware par Broadcom (voir m11-c01). Savoir se repérer dans chacune de ces consoles, retrouver une VM, vérifier un stockage ou un réseau virtuel fait partie du socle attendu d'un technicien junior.</p>
<p>Ce chapitre présente Proxmox VE en détail, car vous pouvez l'installer gratuitement pour vos laboratoires, puis VMware ESXi et vCenter sous l'angle des concepts et de l'interface. Il se termine par une comparaison argumentée des trois solutions pour Transports Durand, dont l'hyperviseur <code>SRV-HV01</code> (<code>10.10.99.10</code>) héberge tous les serveurs. Pour illustrer Proxmox VE, les exemples des sections 2 à 7 imaginent que <code>SRV-HV01</code> en serait l'hyperviseur ; en réalité, l'entreprise a retenu Hyper-V (section 9).</p>

<h2>1. Proxmox VE : architecture</h2>
<p><strong>Proxmox Virtual Environment</strong> (Proxmox VE, souvent abrégé PVE) est une plateforme de virtualisation libre (licence AGPLv3) développée par une société autrichienne, Proxmox Server Solutions. Ce n'est pas un hyperviseur écrit de zéro, mais un assemblage cohérent de briques éprouvées :</p>
<ul>
  <li><strong>Debian GNU/Linux</strong> comme système de base : Proxmox VE 9, la version actuelle, repose sur Debian 13 « Trixie » ; la version 8, encore très répandue, sur Debian 12. Tout ce que vous savez de Debian (module m03) s'applique : <code>apt</code>, systemd, journaux, SSH.</li>
  <li><strong>KVM et QEMU</strong> pour les machines virtuelles complètes : KVM, module du noyau Linux, exploite les extensions VT-x/AMD-V ; QEMU fournit le matériel virtuel (disques, cartes réseau, micrologiciel).</li>
  <li><strong>LXC</strong> (<em>Linux Containers</em>) pour les conteneurs système : des environnements Linux isolés qui partagent le noyau de l'hôte, beaucoup plus légers qu'une VM (le principe des conteneurs est expliqué en m11-c05).</li>
  <li><strong>Une interface web</strong> et des outils en ligne de commande (<code>qm</code> pour les VM, <code>pct</code> pour les conteneurs, <code>pvesm</code> pour le stockage), ainsi qu'une API REST.</li>
  <li><strong>Des fonctions intégrées</strong> : cluster, haute disponibilité, stockage ZFS et Ceph, sauvegarde, pare-feu.</li>
</ul>
<figure class="schema">
  <svg viewBox="0 0 640 300" role="img" aria-label="Architecture en couches de Proxmox VE">
    <rect class="s-box" x="20" y="250" width="600" height="40" rx="8"/>
    <text class="s-text" x="320" y="275" text-anchor="middle">Serveur physique (processeurs avec VT-x/AMD-V, disques, cartes réseau)</text>
    <rect class="s-accent" x="20" y="190" width="600" height="50" rx="8"/>
    <text class="s-text" x="320" y="212" text-anchor="middle">Debian 13 et noyau Linux Proxmox</text>
    <text class="s-small" x="320" y="230" text-anchor="middle">module KVM · ZFS · LVM · ponts réseau vmbrX · corosync (cluster)</text>
    <rect class="s-warm" x="20" y="130" width="290" height="50" rx="8"/>
    <text class="s-text" x="165" y="152" text-anchor="middle">QEMU (une instance par VM)</text>
    <text class="s-small" x="165" y="170" text-anchor="middle">outil qm</text>
    <rect class="s-warm" x="330" y="130" width="290" height="50" rx="8"/>
    <text class="s-text" x="475" y="152" text-anchor="middle">LXC (conteneurs système)</text>
    <text class="s-small" x="475" y="170" text-anchor="middle">outil pct · noyau partagé</text>
    <rect class="s-ok" x="20" y="70" width="90" height="50" rx="6"/>
    <text class="s-small" x="65" y="92" text-anchor="middle">VM</text>
    <text class="s-small" x="65" y="108" text-anchor="middle">Windows</text>
    <rect class="s-ok" x="120" y="70" width="90" height="50" rx="6"/>
    <text class="s-small" x="165" y="92" text-anchor="middle">VM</text>
    <text class="s-small" x="165" y="108" text-anchor="middle">Debian</text>
    <rect class="s-ok" x="220" y="70" width="90" height="50" rx="6"/>
    <text class="s-small" x="265" y="98" text-anchor="middle">VM ...</text>
    <rect class="s-ok" x="330" y="70" width="90" height="50" rx="6"/>
    <text class="s-small" x="375" y="92" text-anchor="middle">CT 120</text>
    <text class="s-small" x="375" y="108" text-anchor="middle">web</text>
    <rect class="s-ok" x="430" y="70" width="90" height="50" rx="6"/>
    <text class="s-small" x="475" y="92" text-anchor="middle">CT 121</text>
    <text class="s-small" x="475" y="108" text-anchor="middle">DNS</text>
    <rect class="s-ok" x="530" y="70" width="90" height="50" rx="6"/>
    <text class="s-small" x="575" y="98" text-anchor="middle">CT ...</text>
    <rect class="s-box" x="20" y="10" width="600" height="46" rx="8"/>
    <text class="s-text" x="320" y="38" text-anchor="middle">Interface web (port 8006) · API REST · ligne de commande</text>
  </svg>
  <figcaption>Proxmox VE empile Debian, KVM/QEMU et LXC, et les pilote par une interface web et des outils en ligne de commande.</figcaption>
</figure>

<h2>2. Installer Proxmox VE</h2>
<h3>Préparation</h3>
<p>On télécharge l'image ISO de Proxmox VE sur le site officiel, on vérifie son empreinte SHA-256, puis on l'écrit sur une clé USB (avec Rufus en mode image DD sous Windows, ou <code>dd</code> sous Linux). Dans l'UEFI du serveur, on active la virtualisation (VT-x/AMD-V, et VT-d/IOMMU si l'on prévoit du passthrough). Pour un laboratoire, Proxmox VE s'installe aussi dans une VM Hyper-V ou VirtualBox grâce à la virtualisation imbriquée (voir m11-c02).</p>
<h3>L'assistant d'installation</h3>
<ol>
  <li><strong>Disque cible et système de fichiers</strong> : ext4 ou XFS sur un disque (avec LVM), ou <strong>ZFS</strong> sur un ou plusieurs disques, avec un niveau RAID logiciel (miroir, RAIDZ). Avec un contrôleur RAID matériel, on choisit ext4 ; ZFS veut voir les disques directement (contrôleur en mode HBA).</li>
  <li><strong>Pays, fuseau horaire, clavier</strong>.</li>
  <li><strong>Mot de passe root et adresse électronique</strong> : un mot de passe robuste de votre choix ; l'adresse reçoit les alertes (échec de sauvegarde, disque défaillant).</li>
  <li><strong>Réseau d'administration</strong> : carte réseau, nom complet (FQDN, par exemple <code>srv-hv01.ad.durand-transports.example</code>), adresse IP statique, passerelle, DNS.</li>
</ol>
<p>Après le redémarrage, l'écran de la console affiche l'adresse de l'interface web : <code>https://10.10.99.10:8006</code>. On s'y connecte avec l'utilisateur <code>root</code> et le domaine d'authentification « Linux PAM ». Le navigateur avertit que le certificat est auto-signé : c'est attendu sur une installation neuve ; on pourra le remplacer par un certificat de l'autorité interne ou obtenu par ACME (voir m13-c04).</p>
<div class="callout warn"><strong>Sécurité</strong><p>L'interface web de l'hyperviseur donne un contrôle total sur tous les serveurs de l'entreprise. Elle ne doit être joignable que depuis le réseau d'administration (VLAN 99 ADMIN chez Transports Durand), jamais depuis internet. Créez des comptes nominatifs avec authentification à deux facteurs plutôt que d'utiliser <code>root</code> au quotidien (voir m13-c05).</p></div>

<h3>Les dépôts de mises à jour : entreprise ou sans abonnement</h3>
<p>Proxmox VE est gratuit, mais la société vend des abonnements de support. Le logiciel est distribué par deux dépôts principaux :</p>
<table>
  <thead><tr><th>Dépôt</th><th>Accès</th><th>Contenu</th><th>Usage</th></tr></thead>
  <tbody>
    <tr><td><code>pve-enterprise</code></td><td>Clé d'abonnement payant (par processeur physique et par an)</td><td>Paquets les plus testés, publiés après une période de validation</td><td>Production avec support de l'éditeur</td></tr>
    <tr><td><code>pve-no-subscription</code></td><td>Libre</td><td>Mêmes logiciels, publiés plus tôt, un peu moins éprouvés</td><td>Laboratoires, petites structures sans support</td></tr>
    <tr><td><code>pvetest</code></td><td>Libre</td><td>Versions en test</td><td>Jamais en production</td></tr>
  </tbody>
</table>
<p>À l'installation, seul le dépôt entreprise est activé. Sans abonnement, la commande <code>apt update</code> échoue sur ce dépôt et un message « No valid subscription » s'affiche à chaque connexion à l'interface :</p>
<pre class="terminal">root@srv-hv01:~# apt update
Err:4 https://enterprise.proxmox.com/debian/pve trixie InRelease
  401  Unauthorized [IP: 198.51.100.25 443]
Error: Failed to fetch https://enterprise.proxmox.com/debian/pve/dists/trixie/InRelease  401  Unauthorized [IP: 198.51.100.25 443]
Error: The repository 'https://enterprise.proxmox.com/debian/pve trixie InRelease' is not signed.</pre>
<p>La méthode recommandée passe par l'interface : nœud, « Mises à jour », « Dépôts » (<em>Repositories</em>), désactiver le dépôt entreprise et ajouter le dépôt « No-Subscription ». Depuis Proxmox VE 9, les définitions de dépôts sont des fichiers au format deb822 (extension <code>.sources</code>) dans <code>/etc/apt/sources.list.d/</code> ; le dépôt sans abonnement ressemble à ceci :</p>
<pre><code class="lang-text"># /etc/apt/sources.list.d/proxmox.sources
Types: deb
URIs: http://download.proxmox.com/debian/pve
Suites: trixie
Components: pve-no-subscription
Signed-By: /usr/share/keyrings/proxmox-archive-keyring.gpg</code></pre>
<pre><code class="lang-bash"># Mise à jour d'un nœud Proxmox VE : toujours full-upgrade (dist-upgrade), jamais un simple upgrade
apt update
apt full-upgrade

# Version installée de Proxmox VE et de ses composants
pveversion -v | head -5</code></pre>
<div class="callout info"><strong>À savoir</strong><p>Sur Proxmox VE, on met à jour avec <code>apt full-upgrade</code> et non <code>apt upgrade</code> : les mises à jour de Proxmox ajoutent ou retirent régulièrement des paquets, ce qu'un simple <code>upgrade</code> refuse de faire, laissant le système dans un état partiellement mis à jour. Le passage d'une version majeure à la suivante (de 8 à 9 par exemple) suit une procédure officielle spécifique, avec l'outil de vérification <code>pve8to9</code> : on ne l'improvise pas.</p></div>

<h2>3. Le stockage dans Proxmox VE</h2>
<p>Proxmox VE désigne par « stockage » (<em>storage</em>) chaque emplacement déclaré dans la configuration, avec les types de contenus qu'il accepte : images disques de VM, volumes de conteneurs, images ISO, modèles de conteneurs, sauvegardes.</p>
<table>
  <thead><tr><th>Stockage</th><th>Type</th><th>Contenus usuels</th><th>Particularités</th></tr></thead>
  <tbody>
    <tr><td><code>local</code></td><td>Répertoire (<code>/var/lib/vz</code>)</td><td>ISO, modèles de conteneurs, sauvegardes</td><td>Créé à l'installation ; disques en fichiers qcow2 ou raw possibles</td></tr>
    <tr><td><code>local-lvm</code></td><td>LVM-thin</td><td>Disques de VM et de conteneurs</td><td>Créé à l'installation en ext4/XFS ; provisionnement fin et snapshots rapides au niveau du bloc</td></tr>
    <tr><td><code>local-zfs</code></td><td>ZFS</td><td>Disques de VM et de conteneurs</td><td>Créé si ZFS est choisi à l'installation ; sommes de contrôle, compression, snapshots, réplication entre nœuds ; gourmand en mémoire</td></tr>
    <tr><td>Partagé (NFS, SMB, iSCSI, Ceph)</td><td>Réseau</td><td>Selon le type</td><td>Indispensable à la migration à chaud sans copie des disques et à la haute disponibilité</td></tr>
    <tr><td>Proxmox Backup Server</td><td>Sauvegarde</td><td>Sauvegardes</td><td>Déduplication et sauvegardes incrémentales (section 6)</td></tr>
  </tbody>
</table>
<pre><code class="lang-bash">pvesm status          # état et occupation de chaque stockage
lvs                   # volumes LVM-thin (colonne Data% : remplissage réel du pool)
zpool status          # santé d'un pool ZFS, si ZFS est utilisé</code></pre>
<pre class="terminal">root@srv-hv01:~# pvesm status
Name             Type     Status           Total            Used       Available        %
local             dir     active        98497780        14327552        79120380   14.55%
local-lvm     lvmthin     active       832888832       512435200       320453632   61.53%</pre>
<div class="callout tip"><strong>Astuce de pro</strong><p>Le pool LVM-thin <code>local-lvm</code> est en provisionnement fin : l'interface peut vous laisser créer plus de disques virtuels que d'espace réel. Surveillez la colonne <code>Data%</code> de <code>lvs</code> pour le pool <code>data</code> et sa métadonnée <code>Meta%</code> : un pool LVM-thin plein provoque des erreurs d'écriture dans toutes les VM qui l'utilisent (voir m11-c01 sur la surallocation du stockage).</p></div>

<h2>4. Le réseau : les ponts Linux vmbr</h2>
<p>Proxmox VE relie les VM au réseau par des <strong>ponts Linux</strong> (<em>Linux bridges</em>), l'équivalent des commutateurs virtuels de Hyper-V. L'installation crée le pont <code>vmbr0</code>, rattaché à la première carte physique (par exemple <code>eno1</code>), qui porte aussi l'adresse IP d'administration de l'hôte. La configuration se trouve dans <code>/etc/network/interfaces</code> (paquet ifupdown2) et se modifie de préférence par l'interface web (nœud, « Système », « Réseau », puis « Appliquer la configuration »).</p>
<p>Chez Transports Durand, la carte de l'hôte est reliée à un port trunk du commutateur (voir m07-c03). On rend le pont <strong>compatible VLAN</strong> (<em>VLAN aware</em>), on place l'adresse d'administration dans le VLAN 99 et chaque VM reçoit son numéro de VLAN dans sa carte réseau virtuelle :</p>
<pre><code class="lang-text"># /etc/network/interfaces (extrait)
auto lo
iface lo inet loopback

iface eno1 inet manual

auto vmbr0
iface vmbr0 inet manual
        bridge-ports eno1
        bridge-stp off
        bridge-fd 0
        bridge-vlan-aware yes
        bridge-vids 2-4094

# Adresse d'administration de l'hôte dans le VLAN 99 ADMIN
auto vmbr0.99
iface vmbr0.99 inet static
        address 10.10.99.10/24
        gateway 10.10.99.254</code></pre>
<p>On peut créer d'autres ponts sans carte physique (<code>bridge-ports none</code>) : ils forment un réseau isolé entre VM, l'équivalent d'un commutateur privé Hyper-V, utile pour reproduire le réseau LAB du parcours (voir m11-c04). Pour les configurations avancées, la fonction SDN (<em>Software-Defined Networking</em>) de Proxmox VE définit zones et réseaux virtuels à l'échelle d'un cluster.</p>
<div class="callout warn"><strong>Piège classique</strong><p>Une erreur dans <code>/etc/network/interfaces</code> (mauvais nom de carte, passerelle dans le mauvais VLAN, port du commutateur resté en mode accès) coupe l'accès à l'interface web dès l'application. Préparez toujours une console de secours (écran et clavier, iDRAC ou iLO) avant de modifier le réseau d'un hyperviseur distant.</p></div>

<h2>5. Créer des VM et des conteneurs LXC</h2>
<h3>Une VM</h3>
<p>On téléverse d'abord l'ISO dans le stockage <code>local</code> (« ISO Images », « Téléverser », ou « Télécharger depuis une URL »). Le bouton « Créer une VM » enchaîne ensuite des onglets : identifiant numérique (VMID, à partir de 100) et nom, ISO, type de système invité, micrologiciel (SeaBIOS ou OVMF pour l'UEFI, avec disque EFI et TPM virtuel pour Windows 11), disque (bus SCSI avec contrôleur VirtIO SCSI), processeur, mémoire, réseau (pont, VLAN, modèle VirtIO). Les bons choix par défaut :</p>
<ul>
  <li><strong>Type de processeur</strong> : le type proposé par défaut (<code>x86-64-v2-AES</code> sur les versions récentes) garantit la migration entre hôtes de générations différentes ; <code>host</code> expose toutes les instructions du processeur réel, au prix de cette portabilité.</li>
  <li><strong>Disque et réseau en VirtIO</strong>, pour les performances (voir m11-c01). Pour un invité Windows, ajoutez un second lecteur CD contenant l'ISO <code>virtio-win</code> afin de charger le pilote de disque pendant l'installation.</li>
  <li><strong>Agent invité QEMU</strong> coché, puis le paquet <code>qemu-guest-agent</code> installé dans l'invité.</li>
</ul>
<p>La même création en ligne de commande, sur l'hôte :</p>
<pre><code class="lang-bash"># VM 110 : SRV-LNX01, Debian 13, 2 cœurs, 2 Go, disque de 32 Go sur local-lvm, carte VirtIO dans le VLAN 10
qm create 110 --name SRV-LNX01 --ostype l26 --cores 2 --memory 2048 &#92;
  --scsihw virtio-scsi-single --scsi0 local-lvm:32 &#92;
  --net0 virtio,bridge=vmbr0,tag=10 &#92;
  --ide2 local:iso/debian-13-amd64-netinst.iso,media=cdrom &#92;
  --boot 'order=scsi0;ide2' --agent enabled=1

qm start 110
qm list</code></pre>
<pre class="terminal">root@srv-hv01:~# qm list
      VMID NAME                 STATUS     MEM(MB)    BOOTDISK(GB) PID
       100 SRV-DC01             running    4096              64.00 2731
       101 SRV-DC02             running    4096              64.00 2856
       102 SRV-FIC01            running    6144             500.00 3012
       110 SRV-LNX01            running    2048              32.00 48213</pre>
<p>Le nom exact de l'ISO dépend de la version téléchargée : reprenez celui qui apparaît dans le stockage <code>local</code>. Chaque VM est décrite par un petit fichier texte, <code>/etc/pve/qemu-server/110.conf</code>, stocké dans le système de fichiers partagé du cluster.</p>

<h3>Un conteneur LXC</h3>
<p>Un conteneur LXC exécute un système Linux complet (services, utilisateurs, SSH) mais partage le noyau de l'hôte : il démarre en une seconde et ne consomme que quelques dizaines de mégaoctets de mémoire. Il convient aux services Linux légers (serveur DNS secondaire, petit serveur web, outil interne). Il ne peut pas exécuter Windows ni un noyau différent de celui de l'hôte.</p>
<pre><code class="lang-bash"># Mettre à jour la liste des modèles et télécharger un modèle Debian 13
pveam update
pveam available --section system | grep debian-13
pveam download local debian-13-standard_13.1-2_amd64.tar.zst

# Conteneur 120, non privilégié, 1 cœur, 512 Mo, disque de 8 Go, adresse fixe dans le VLAN 10
pct create 120 local:vztmpl/debian-13-standard_13.1-2_amd64.tar.zst &#92;
  --hostname ct-web01 --unprivileged 1 --cores 1 --memory 512 &#92;
  --rootfs local-lvm:8 &#92;
  --net0 name=eth0,bridge=vmbr0,tag=10,ip=10.10.10.60/24,gw=10.10.10.254 &#92;
  --ssh-public-keys /root/.ssh/id_ed25519.pub

pct start 120
pct enter 120</code></pre>
<p>Le nom exact du modèle (ici <code>13.1-2</code>) évolue avec les publications : relevez-le dans la sortie de <code>pveam available</code>. Créez des conteneurs <strong>non privilégiés</strong> (option par défaut dans l'interface) : l'utilisateur root du conteneur y correspond à un utilisateur sans droits sur l'hôte, ce qui limite fortement les conséquences d'une compromission.</p>

<h2>6. Sauvegarder : vzdump et Proxmox Backup Server</h2>
<p>Proxmox VE intègre l'outil de sauvegarde <strong>vzdump</strong>, qui produit une archive complète d'une VM ou d'un conteneur. Trois modes existent :</p>
<ul>
  <li><strong>snapshot</strong> : sauvegarde à chaud, sans interruption ; avec l'agent invité, le système de fichiers de l'invité est gelé un instant pour être cohérent. C'est le mode habituel.</li>
  <li><strong>suspend</strong> : la VM est suspendue pendant une partie de l'opération ; rarement utile aujourd'hui.</li>
  <li><strong>stop</strong> : la VM est arrêtée proprement, sauvegardée puis redémarrée ; cohérence maximale, interruption de service.</li>
</ul>
<pre><code class="lang-bash"># Sauvegarde manuelle de la VM 110 vers le stockage « sauvegardes », à chaud, compression zstd
vzdump 110 --storage sauvegardes --mode snapshot --compress zstd</code></pre>
<p>En pratique, on définit des <strong>tâches planifiées</strong> dans « Centre de données », « Sauvegarde » : sélection des VM, horaire, stockage de destination et règles de rétention (par exemple 7 sauvegardes quotidiennes, 4 hebdomadaires, 6 mensuelles).</p>
<p><strong>Proxmox Backup Server</strong> (PBS) est un produit distinct, lui aussi libre, à installer de préférence sur une machine physique séparée. Il apporte la <strong>déduplication</strong> (un bloc identique n'est stocké qu'une fois, toutes VM et toutes dates confondues), des sauvegardes incrémentales très rapides après la première, le chiffrement côté client, la vérification de l'intégrité et la restauration de fichiers isolés. Pour Transports Durand, <code>SRV-SAV01</code> pourrait jouer ce rôle. La stratégie de sauvegarde elle-même (règle 3-2-1, copies hors site, tests de restauration) est traitée au module m12 (m12-c01, m12-c03).</p>

<h2>7. Le cluster Proxmox VE en introduction</h2>
<p>Plusieurs nœuds Proxmox VE se regroupent en un <strong>cluster</strong> administré depuis n'importe quelle interface web. La communication repose sur <strong>corosync</strong>, et la configuration est partagée par le système de fichiers <code>/etc/pve</code> répliqué entre nœuds. Le cluster fonctionne avec un <strong>quorum</strong> : la majorité des nœuds doit être joignable pour autoriser les modifications. C'est pourquoi on recommande au moins trois nœuds, ou deux nœuds complétés par un petit arbitre externe (<em>QDevice</em>). Avec un stockage partagé ou la réplication ZFS, le cluster offre la migration à chaud et la haute disponibilité. Avec trois nœuds ou plus, Ceph fournit un stockage distribué intégré.</p>

<div class="callout cas"><strong>Cas réel</strong><p>Une communauté de communes exploitait trois hôtes VMware vSphere sous licence perpétuelle, avec vCenter. À l'échéance du contrat de support, la proposition de renouvellement en abonnement multipliait le coût annuel par un facteur important. Le service informatique, deux personnes, a monté une maquette Proxmox VE sur un serveur réformé, testé l'assistant d'import des VM ESXi intégré à Proxmox VE, puis migré vingt-cinq VM sur trois week-ends. Les difficultés rencontrées étaient prévisibles : pilotes VirtIO à installer dans les invités Windows avant de basculer le contrôleur de disque, cartes réseau renommées dans les invités Linux, et VMware Tools à désinstaller. Un abonnement Proxmox de niveau basique a été souscrit pour accéder au dépôt entreprise et au support, et un Proxmox Backup Server a remplacé l'ancienne solution de sauvegarde.</p></div>

<h2>8. VMware ESXi et vCenter</h2>
<h3>Les composants</h3>
<ul>
  <li><strong>ESXi</strong> : l'hyperviseur de type 1, un système minimal installé sur le serveur (souvent sur un petit disque ou une carte de démarrage dédiée). Les versions rencontrées en 2026 sont ESXi 7 (en fin de support), ESXi 8 et ESXi 9, livrée depuis 2025 avec l'offre VMware Cloud Foundation. ESXi est très exigeant sur le matériel : il faut vérifier la compatibilité du serveur, du contrôleur de stockage et des cartes réseau dans le guide de compatibilité de l'éditeur.</li>
  <li><strong>La console directe</strong> (DCUI), sur l'écran du serveur, touche <kbd>F2</kbd> : réglage de l'adresse IP d'administration, redémarrage des agents de gestion, activation temporaire de SSH.</li>
  <li><strong>L'interface hôte</strong> (<em>VMware Host Client</em>) : une interface web servie par chaque ESXi à l'adresse <code>https://&lt;adresse-de-l-hôte&gt;/ui</code>, qui gère un hôte isolé.</li>
  <li><strong>vCenter Server</strong> : une appliance virtuelle (VCSA) qui administre de manière centralisée de nombreux hôtes et apporte les fonctions avancées : vMotion (migration à chaud), HA (redémarrage automatique), DRS (répartition automatique de la charge), modèles, commutateurs distribués, gestion des droits. L'interface s'appelle le vSphere Client. Le couple ESXi et vCenter forme l'offre vSphere.</li>
</ul>

<h3>Les banques de données</h3>
<p>Une <strong>banque de données</strong> (<em>datastore</em>) est un espace de stockage dans lequel ESXi range les fichiers des VM. Elle peut être un volume <strong>VMFS</strong> (le système de fichiers en cluster de VMware, sur disque local ou LUN iSCSI ou Fibre Channel), un partage <strong>NFS</strong>, ou un stockage distribué <strong>vSAN</strong>. Le navigateur de banque de données montre les fichiers d'une VM :</p>
<table>
  <thead><tr><th>Fichier</th><th>Rôle</th></tr></thead>
  <tbody>
    <tr><td><code>SRV-FIC01.vmx</code></td><td>Configuration de la VM (texte)</td></tr>
    <tr><td><code>SRV-FIC01.vmdk</code> et <code>SRV-FIC01-flat.vmdk</code></td><td>Descripteur du disque et données du disque</td></tr>
    <tr><td><code>SRV-FIC01-000001.vmdk</code></td><td>Disque delta créé par un snapshot</td></tr>
    <tr><td><code>SRV-FIC01.nvram</code></td><td>Contenu du micrologiciel virtuel</td></tr>
    <tr><td><code>vmware.log</code></td><td>Journal de la VM, précieux en cas de panne</td></tr>
  </tbody>
</table>

<h3>Le réseau : vSwitch, groupes de ports et VMkernel</h3>
<p>Le réseau d'un hôte ESXi s'organise autour de trois notions :</p>
<ul>
  <li><strong>Le commutateur virtuel standard</strong> (<em>vSwitch</em>), propre à chaque hôte, relié à une ou plusieurs cartes physiques appelées <strong>liaisons montantes</strong> (<em>uplinks</em>, nommées <code>vmnic0</code>, <code>vmnic1</code>). Avec vCenter, le <strong>commutateur distribué</strong> (vDS) centralise cette configuration pour tous les hôtes.</li>
  <li><strong>Le groupe de ports</strong> (<em>port group</em>) : un ensemble de ports du vSwitch qui partagent les mêmes réglages, notamment un <strong>identifiant de VLAN</strong>. On branche la carte réseau d'une VM sur un groupe de ports, par exemple « VLAN10-SERVEURS » avec l'ID 10. L'ID 0 signifie « pas d'étiquette », l'ID 4095 transmet toutes les étiquettes à la VM (trunk vers l'invité).</li>
  <li><strong>L'interface VMkernel</strong> (<code>vmk0</code>, <code>vmk1</code>) : une interface IP de l'hyperviseur lui-même, pour l'administration, vMotion ou le stockage iSCSI et NFS. Le groupe « Management Network » porte <code>vmk0</code>, l'adresse d'administration de l'hôte.</li>
</ul>
<figure class="schema">
  <svg viewBox="0 0 640 300" role="img" aria-label="Réseau d'un hôte ESXi : groupes de ports, vSwitch, interface VMkernel et liaisons montantes vers un port trunk">
    <rect class="s-ok" x="30" y="20" width="110" height="44" rx="6"/>
    <text class="s-small" x="85" y="40" text-anchor="middle">VM SRV-DC01</text>
    <text class="s-small" x="85" y="55" text-anchor="middle">vmxnet3</text>
    <rect class="s-ok" x="160" y="20" width="110" height="44" rx="6"/>
    <text class="s-small" x="215" y="40" text-anchor="middle">VM SRV-FIC01</text>
    <text class="s-small" x="215" y="55" text-anchor="middle">vmxnet3</text>
    <rect class="s-warm" x="420" y="20" width="180" height="44" rx="6"/>
    <text class="s-small" x="510" y="40" text-anchor="middle">vmk0 : administration</text>
    <text class="s-small" x="510" y="55" text-anchor="middle">de l'hôte, 10.10.99.10</text>
    <path class="s-line" d="M85 64 V100 M215 64 V100 M510 64 V100"/>
    <rect class="s-accent" x="30" y="100" width="240" height="40" rx="6"/>
    <text class="s-small" x="150" y="125" text-anchor="middle">Groupe de ports VLAN10-SERVEURS (ID 10)</text>
    <rect class="s-accent" x="400" y="100" width="220" height="40" rx="6"/>
    <text class="s-small" x="510" y="125" text-anchor="middle">Management Network (ID 99)</text>
    <rect class="s-box" x="30" y="160" width="590" height="44" rx="8"/>
    <text class="s-text" x="325" y="187" text-anchor="middle">vSwitch0 (commutateur virtuel standard)</text>
    <path class="s-line" d="M150 140 V160 M510 140 V160"/>
    <rect class="s-box" x="200" y="224" width="100" height="30" rx="6"/>
    <text class="s-small" x="250" y="244" text-anchor="middle">vmnic0</text>
    <rect class="s-box" x="350" y="224" width="100" height="30" rx="6"/>
    <text class="s-small" x="400" y="244" text-anchor="middle">vmnic1</text>
    <path class="s-line-accent" d="M250 204 V224 M400 204 V224 M250 254 V280 M400 254 V280"/>
    <text class="s-small" x="325" y="292" text-anchor="middle">liaisons montantes vers deux ports trunk 802.1Q de SW-SIE-01 (VLAN 10 et 99 étiquetés)</text>
  </svg>
  <figcaption>Les VM et l'interface d'administration de l'hôte se branchent sur des groupes de ports porteurs d'un VLAN ; le vSwitch sort par deux liaisons montantes redondantes vers des ports trunk.</figcaption>
</figure>

<h3>Les VMware Tools</h3>
<p>Comme les services d'intégration de Hyper-V ou l'agent QEMU, les <strong>VMware Tools</strong> fournissent les pilotes paravirtualisés (carte réseau <code>vmxnet3</code>, contrôleur de disque PVSCSI), la synchronisation de l'heure, l'arrêt propre depuis la console et la remontée de l'adresse IP. Sous Windows, on les installe depuis le menu de la VM ; sous Linux, on installe le paquet <code>open-vm-tools</code> de la distribution. Une VM dont l'interface signale « VMware Tools non installés » ou « obsolètes » doit être corrigée.</p>

<h3>Les snapshots sous ESXi</h3>
<p>Le principe est le même que les points de contrôle Hyper-V : un disque delta (<code>-000001.vmdk</code>) reçoit les écritures. L'option « Suspendre le système de fichiers invité » (<em>quiesce</em>), qui s'appuie sur les VMware Tools, produit un snapshot cohérent pour les applications. Les mêmes règles s'appliquent : un snapshot se supprime vite, et un snapshot n'est pas une sauvegarde (voir m11-c04).</p>

<div class="callout cas"><strong>Cas réel</strong><p>Un technicien prend en charge l'infrastructure d'une PME restée sur un ESXi 7 gratuit, administré seulement par l'interface hôte. Une alerte indique que la banque de données est presque pleine. Le navigateur de banque de données révèle, dans le dossier du serveur de messagerie, une série de fichiers <code>-000001.vmdk</code> à <code>-000004.vmdk</code> totalisant près de 300 Go : un ancien logiciel de sauvegarde, désinstallé depuis, laissait derrière lui des snapshots qu'il ne supprimait plus. Le gestionnaire de snapshots de la VM n'en affichait aucun : il a fallu utiliser la fonction de « consolidation » des disques pour fusionner les deltas orphelins, de nuit, après une sauvegarde complète. Ce dossier a aussi servi d'argument pour planifier la migration de cette version arrivée en fin de support.</p></div>

<h2>9. Comparer les trois solutions pour Transports Durand</h2>
<p>Transports Durand compte 50 salariés, un service informatique d'une personne épaulée par un prestataire, six serveurs virtualisés majoritairement sous Windows Server 2025 et un seul hôte, <code>SRV-HV01</code>. Comparons les trois solutions sur les critères qui comptent pour une PME.</p>
<table>
  <thead><tr><th>Critère</th><th>Hyper-V (Windows Server 2025)</th><th>Proxmox VE</th><th>VMware vSphere (ESXi + vCenter)</th></tr></thead>
  <tbody>
    <tr><td>Coût de l'hyperviseur</td><td>Inclus dans la licence Windows Server de l'hôte</td><td>Gratuit ; abonnement de support facultatif, par processeur et par an</td><td>Abonnement depuis le rachat par Broadcom, en offres groupées ; coût souvent jugé élevé pour une PME</td></tr>
    <tr><td>Licences des VM Windows Server</td><td colspan="3">Identiques quel que soit l'hyperviseur : les cœurs physiques de l'hôte doivent être couverts par des licences Standard (deux VM par licence) ou Datacenter (VM illimitées)</td></tr>
    <tr><td>Compétences requises</td><td>Windows, PowerShell : proches de celles déjà présentes</td><td>Linux Debian, ligne de commande</td><td>Spécifiques VMware, très répandues chez les prestataires</td></tr>
    <tr><td>Interface</td><td>Gestionnaire Hyper-V, Windows Admin Center, PowerShell</td><td>Interface web complète, intégrée</td><td>Interface hôte limitée ; vCenter nécessaire pour les fonctions avancées</td></tr>
    <tr><td>Sauvegarde</td><td>Outils tiers recommandés (Veeam et autres), Windows Server Backup en dépannage</td><td>vzdump intégré, Proxmox Backup Server gratuit</td><td>Outils tiers indispensables</td></tr>
    <tr><td>Haute disponibilité</td><td>Cluster de basculement, Réplica Hyper-V entre deux hôtes</td><td>Cluster intégré (3 nœuds conseillés), réplication ZFS</td><td>HA et vMotion avec vCenter</td></tr>
    <tr><td>Conteneurs</td><td>Non intégré (conteneurs Windows à part)</td><td>LXC intégré</td><td>Non intégré dans les offres de base</td></tr>
    <tr><td>Support de l'éditeur</td><td>Microsoft, via le support Windows Server</td><td>Proxmox, si abonnement ; vaste communauté</td><td>Broadcom, inclus dans l'abonnement</td></tr>
  </tbody>
</table>
<h3>L'argumentation</h3>
<ul>
  <li><strong>VMware vSphere</strong> reste techniquement très abouti, mais son modèle commercial actuel est difficile à justifier pour un seul hôte et six VM. On l'écarte, sauf contrainte d'un éditeur de logiciel métier qui ne certifierait que VMware.</li>
  <li><strong>Proxmox VE</strong> est un excellent candidat : coût faible, sauvegarde intégrée et performante, conteneurs, cluster sans surcoût. Il suppose une aisance sous Linux et, en production, un abonnement de support pour accéder au dépôt entreprise.</li>
  <li><strong>Hyper-V</strong> s'impose ici par la cohérence : les licences Windows Server Datacenter de l'hôte sont de toute façon nécessaires pour les VM Windows et incluent l'hyperviseur ; le technicien maîtrise PowerShell et l'environnement Windows ; le Réplica Hyper-V permet une reprise d'activité simple le jour où un second hôte sera installé à Grenoble.</li>
</ul>
<p>Transports Durand a donc retenu Hyper-V pour <code>SRV-HV01</code>, ce que reflète le chapitre m11-c02. Ce choix n'est pas universel : une entreprise majoritairement sous Linux, sans licence Windows Server Datacenter, ou souhaitant un cluster de trois nœuds à moindre coût, aurait de bonnes raisons de choisir Proxmox VE. L'important, pour un technicien, est de savoir <strong>argumenter un choix sur des critères explicites</strong> et de dater les informations commerciales, qui évoluent rapidement.</p>
<div class="callout info"><strong>À savoir</strong><p>Les montants des abonnements et licences ne figurent pas dans ce chapitre : ils changent souvent et dépendent du nombre de processeurs et de cœurs. Pour un dossier réel, demandez des devis datés et vérifiez les conditions sur les sites officiels des éditeurs.</p></div>

<h2>Conclusion</h2>
<p>Proxmox VE assemble Debian, KVM/QEMU et LXC derrière une interface web sur le port 8006 ; on y retient les stockages <code>local</code>, <code>local-lvm</code> et ZFS, les ponts <code>vmbr0</code> compatibles VLAN, les outils <code>qm</code>, <code>pct</code> et <code>vzdump</code>, et le choix du bon dépôt de mises à jour. VMware ESXi s'organise autour des banques de données, des vSwitch et groupes de ports, et des VMware Tools, vCenter apportant les fonctions de cluster. Les trois solutions virtualisent très bien ; le choix se fait sur le coût total, les compétences de l'équipe et les besoins de continuité. Le chapitre suivant (m11-c04) approfondit les réseaux virtuels, les snapshots et les modèles sur ces différentes plateformes.</p>
`,
  resume: [
    "Proxmox VE est une plateforme libre fondée sur Debian (Debian 13 pour Proxmox VE 9), KVM/QEMU pour les VM et LXC pour les conteneurs.",
    "L'interface web est accessible en HTTPS sur le port 8006 et ne doit être joignable que depuis le réseau d'administration.",
    "Sans abonnement, on désactive le dépôt pve-enterprise et on active pve-no-subscription ; on met à jour avec apt full-upgrade.",
    "Stockages par défaut : local (ISO, modèles, sauvegardes) et local-lvm (LVM-thin, disques) ou local-zfs ; le provisionnement fin se surveille.",
    "Le pont vmbr0 relie les VM au réseau ; rendu compatible VLAN, il permet d'étiqueter chaque carte de VM sur un port trunk.",
    "qm gère les VM, pct les conteneurs LXC (de préférence non privilégiés), pveam les modèles de conteneurs.",
    "vzdump sauvegarde VM et conteneurs (modes snapshot, suspend, stop) ; Proxmox Backup Server ajoute déduplication, incrémental et chiffrement.",
    "Un cluster Proxmox repose sur corosync et un quorum : trois nœuds, ou deux plus un QDevice.",
    "VMware vSphere : ESXi (hyperviseur), Host Client (interface d'un hôte), vCenter (gestion centralisée, vMotion, HA, DRS).",
    "ESXi range les VM dans des banques de données (VMFS, NFS, vSAN) et les relie par des vSwitch, groupes de ports à VLAN et interfaces VMkernel.",
    "Les licences des VM Windows Server sont les mêmes quel que soit l'hyperviseur ; pour Transports Durand, Hyper-V a été retenu par cohérence de licences et de compétences."
  ],
  glossaire: [
    { terme: "Proxmox VE", definition: "Plateforme de virtualisation libre fondée sur Debian, KVM/QEMU et LXC, administrée par une interface web." },
    { terme: "KVM", definition: "Kernel-based Virtual Machine : module du noyau Linux qui exploite VT-x/AMD-V pour exécuter des VM." },
    { terme: "QEMU", definition: "Émulateur qui fournit le matériel virtuel des VM KVM (disques, cartes réseau, micrologiciel)." },
    { terme: "LXC", definition: "Linux Containers : conteneurs système qui exécutent un Linux complet en partageant le noyau de l'hôte." },
    { terme: "LVM-thin", definition: "Pool LVM à provisionnement fin, utilisé par défaut par Proxmox VE (local-lvm) pour les disques des VM." },
    { terme: "vmbr0", definition: "Premier pont Linux de Proxmox VE, qui relie les VM et l'hôte à une carte réseau physique." },
    { terme: "VLAN aware", definition: "Option d'un pont Linux qui lui permet de transporter plusieurs VLAN et d'étiqueter le trafic de chaque VM." },
    { terme: "vzdump", definition: "Outil de sauvegarde intégré à Proxmox VE pour les VM et les conteneurs." },
    { terme: "Proxmox Backup Server", definition: "Serveur de sauvegarde libre de Proxmox, avec déduplication, sauvegardes incrémentales et chiffrement." },
    { terme: "Quorum", definition: "Majorité de nœuds joignables qu'un cluster exige pour accepter des modifications et éviter les décisions contradictoires." },
    { terme: "ESXi", definition: "Hyperviseur de type 1 de VMware (Broadcom)." },
    { terme: "vCenter Server", definition: "Appliance de gestion centralisée des hôtes ESXi, qui apporte vMotion, HA, DRS et les commutateurs distribués." },
    { terme: "Banque de données", definition: "Espace de stockage d'ESXi qui contient les fichiers des VM (datastore : VMFS, NFS, vSAN)." },
    { terme: "VMFS", definition: "Système de fichiers en cluster de VMware, qui permet à plusieurs hôtes d'accéder au même volume." },
    { terme: "Groupe de ports", definition: "Ensemble de ports d'un vSwitch partageant les mêmes réglages, dont l'identifiant de VLAN (port group)." },
    { terme: "VMkernel", definition: "Interface IP propre à l'hyperviseur ESXi, utilisée pour l'administration, vMotion ou le stockage." },
    { terme: "VMware Tools", definition: "Pilotes et services invités de VMware ; open-vm-tools est leur équivalent libre sous Linux." }
  ],
  videos: [
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels Proxmox VE en français : installation, dépôts, stockage, sauvegardes, Proxmox Backup Server." },
    { type: "chaine", titre: "Xavki", detail: "Vidéos francophones sur Linux, la virtualisation et les conteneurs, utiles pour la partie LXC." },
    { type: "recherche", titre: "Proxmox VE 9 installation tutoriel français", detail: "Installation complète, premier accès à l'interface sur le port 8006 et configuration des dépôts." },
    { type: "recherche", titre: "Proxmox conteneur LXC créer tutoriel", detail: "Téléchargement d'un modèle et création d'un conteneur non privilégié." },
    { type: "recherche", titre: "VMware ESXi vSwitch groupe de ports VLAN", detail: "Comprendre le réseau d'un hôte ESXi et la configuration des groupes de ports." },
    { type: "recherche", titre: "migration VMware vers Proxmox import ESXi", detail: "Démonstrations de l'assistant d'import et retours d'expérience de migration." }
  ]
});

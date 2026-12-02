COURSE.registerChapter({
  id: "m03-c01",
  objectifs: [
    "Distinguer le noyau Linux d'une distribution et expliquer le rôle de chacun de leurs composants",
    "Comparer les grandes familles de distributions (Debian/Ubuntu, Red Hat, SUSE) et leurs cycles de support pour choisir celle d'un serveur",
    "Expliquer les principes des licences libres (GPL, licences permissives) et leurs conséquences pour une entreprise",
    "Installer Debian 13 sur une machine virtuelle à partir de l'image netinst : réseau statique, partitionnement guidé avec LVM, choix des logiciels, compte et sudo",
    "Se connecter au serveur installé en console puis en SSH, et vérifier sa version, son adresse et son nom",
    "Appliquer les mises à jour initiales et créer le compte d'administration nominatif du laboratoire"
  ],
  prerequis: [
    "Chapitre m01-c03 : démarrage (BIOS/UEFI, MBR/GPT)",
    "Savoir créer une machine virtuelle dans VirtualBox, Hyper-V ou Proxmox (rappelé dans le chapitre, détaillé en m11-c02 et m11-c03)",
    "Notions d'adresse IP, de masque et de passerelle (approfondies en m06-c01)"
  ],
  cours: `
<h2>Introduction : Linux, le système des serveurs</h2>
<p>Ouvrez la console d'administration de presque n'importe quelle entreprise et vous y trouverez du Linux : le serveur web de l'intranet, l'outil de supervision, le serveur de sauvegarde, le pare-feu, le NAS du service comptable, les conteneurs des applications métier, sans oublier les commutateurs et les bornes Wi-Fi dont le micrologiciel repose lui aussi sur un noyau Linux. Un technicien systèmes et réseaux qui ne sait administrer que Windows ne voit donc qu'une partie de l'infrastructure dont il a la charge.</p>
<p>Ce module m03 vous apprend à installer et à administrer un serveur Linux en ligne de commande. Ce premier chapitre pose le décor : ce qu'est Linux exactement, pourquoi il en existe tant de « versions », comment choisir celle d'un serveur d'entreprise, puis l'installation pas à pas de Debian 13 « Trixie » sur la machine virtuelle qui vous servira dans tout le module. Les chapitres suivants détaillent l'arborescence et les commandes de base (m03-c02), les comptes et les permissions (m03-c03), les paquets et les services (m03-c04), les processus et les disques (m03-c05), et l'administration à distance par SSH (m03-c06).</p>
<p>Le fil rouge reste l'entreprise Transports Durand. Son service informatique met en service le serveur <strong>SRV-LNX01</strong> (adresse 10.10.10.30, VLAN 10 SERVEURS) qui hébergera l'intranet de suivi des tournées et les scripts d'exploitation. C'est ce serveur que vous allez installer.</p>

<h2>1. Le noyau et la distribution</h2>
<h3>Ce que l'on appelle « Linux »</h3>
<p>Au sens strict, <strong>Linux est un noyau</strong> (<em>kernel</em>) : le programme qui démarre en premier après le chargeur d'amorçage, qui reste en mémoire en permanence et qui gère le matériel pour le compte de tous les autres programmes. Il a été créé en 1991 par Linus Torvalds, alors étudiant à Helsinki, et il est aujourd'hui développé par des milliers de contributeurs, dont une grande partie salariés d'entreprises comme Intel, Google, Red Hat, Huawei ou Meta. Le noyau assure quatre missions :</p>
<ul>
  <li><strong>la gestion des processus</strong> : il partage le temps du processeur entre les programmes en cours d'exécution (voir m03-c05) ;</li>
  <li><strong>la gestion de la mémoire</strong> : il attribue à chaque programme son espace mémoire et l'isole des autres ;</li>
  <li><strong>les pilotes de périphériques</strong> : disques, cartes réseau, USB ; la plupart des pilotes Linux sont intégrés au noyau ou chargés sous forme de modules ;</li>
  <li><strong>les systèmes de fichiers et le réseau</strong> : ext4, XFS, la pile TCP/IP, le pare-feu intégré (nftables).</li>
</ul>
<p>Un noyau seul ne sert à rien à un administrateur : il ne propose ni invite de commande, ni commande <code>ls</code>, ni serveur web. Il faut l'accompagner d'un ensemble de programmes en espace utilisateur : la bibliothèque C, le shell Bash, les commandes de base issues du projet GNU, le gestionnaire de services systemd, puis les logiciels qui rendent le service attendu (serveur web, base de données). C'est pourquoi la Free Software Foundation insiste sur l'appellation « GNU/Linux », que Debian reprend dans son nom officiel : <em>Debian GNU/Linux</em>.</p>
<figure class="schema">
  <svg viewBox="0 0 640 330" role="img" aria-label="Couches d'un système Linux : matériel, noyau, espace utilisateur avec systemd, bibliothèques et commandes, puis applications">
    <rect class="s-ok" x="40" y="20" width="560" height="50" rx="8"/>
    <text class="s-title" x="320" y="42" text-anchor="middle">Applications et services</text>
    <text class="s-small" x="320" y="60" text-anchor="middle">serveur web, base de données, OpenSSH, scripts d'exploitation</text>
    <rect class="s-box" x="40" y="80" width="270" height="70" rx="8"/>
    <text class="s-text" x="175" y="108" text-anchor="middle">Shell et commandes</text>
    <text class="s-small" x="175" y="128" text-anchor="middle">Bash, coreutils GNU (ls, cp)</text>
    <rect class="s-box" x="330" y="80" width="270" height="70" rx="8"/>
    <text class="s-text" x="465" y="108" text-anchor="middle">systemd et bibliothèques</text>
    <text class="s-small" x="465" y="128" text-anchor="middle">init, services, glibc</text>
    <text class="s-small" x="320" y="170" text-anchor="middle">--- appels système : la frontière entre espace utilisateur et noyau ---</text>
    <rect class="s-accent" x="40" y="180" width="560" height="70" rx="8"/>
    <text class="s-title" x="320" y="208" text-anchor="middle">Noyau Linux</text>
    <text class="s-small" x="320" y="230" text-anchor="middle">processus, mémoire, pilotes, systèmes de fichiers, réseau</text>
    <rect class="s-warm" x="40" y="262" width="560" height="50" rx="8"/>
    <text class="s-title" x="320" y="292" text-anchor="middle">Matériel (réel ou virtuel)</text>
    <path class="s-line-accent" d="M320 150 V180 M320 250 V262"/>
  </svg>
  <figcaption>Les couches d'un système Linux. Une distribution assemble le noyau et toute la partie supérieure, et garantit que l'ensemble fonctionne et se met à jour de façon cohérente.</figcaption>
</figure>

<h3>La distribution : un assemblage cohérent et maintenu</h3>
<p>Une <strong>distribution</strong> est un système d'exploitation complet construit autour du noyau Linux. Ses mainteneurs choisissent les versions de chaque logiciel, les compilent, les testent ensemble, les empaquettent et publient les correctifs de sécurité. Concrètement, une distribution apporte :</p>
<ul>
  <li>un <strong>format de paquets</strong> et un <strong>gestionnaire de paquets</strong> (<code>apt</code> et les paquets <code>.deb</code> chez Debian, <code>dnf</code> et les paquets <code>.rpm</code> chez Red Hat) qui installent les logiciels et leurs dépendances depuis des <strong>dépôts</strong> (voir m03-c04) ;</li>
  <li>un <strong>installateur</strong> et des choix par défaut (système de fichiers, gestionnaire réseau, pare-feu) ;</li>
  <li>une <strong>politique de publication</strong> : rythme des versions, durée du support, règles d'inclusion des logiciels non libres ;</li>
  <li>une <strong>documentation</strong> et une communauté, voire un éditeur qui vend du support.</li>
</ul>
<p>Toutes les distributions partagent donc l'essentiel (le noyau, Bash, les commandes GNU, systemd dans la grande majorité des cas) : ce que vous apprenez sur Debian vaut à 90 % sur les autres. Les différences portent surtout sur le gestionnaire de paquets, l'emplacement de certains fichiers de configuration et les outils d'administration propres à chaque famille.</p>

<h2>2. Les licences libres</h2>
<p>Linux et la quasi-totalité des logiciels d'une distribution sont des <strong>logiciels libres</strong> (<em>free software</em>) ou <strong>open source</strong>. Un logiciel libre garantit quatre libertés à son utilisateur : l'exécuter pour tout usage, étudier son fonctionnement (donc accéder au code source), le redistribuer, et le modifier puis distribuer ses versions modifiées. « Libre » ne veut pas dire « gratuit » au sens commercial : Red Hat vend des souscriptions de support pour un système dont le code source est libre.</p>
<table>
  <thead><tr><th>Licence</th><th>Principe</th><th>Exemples</th><th>Conséquence pour l'entreprise</th></tr></thead>
  <tbody>
    <tr><td>GPL (v2, v3)</td><td>Copyleft : toute version modifiée <em>distribuée</em> doit rester sous GPL, avec son code source</td><td>Noyau Linux (GPL v2), Bash, coreutils</td><td>Usage interne libre ; un fabricant qui vend un équipement contenant du code GPL modifié doit en fournir les sources</td></tr>
    <tr><td>LGPL</td><td>Copyleft limité à la bibliothèque elle-même</td><td>glibc</td><td>Un logiciel propriétaire peut s'y lier</td></tr>
    <tr><td>Permissives (MIT, BSD, Apache 2.0)</td><td>Réutilisation libre, y compris dans un produit fermé, à condition de conserver la mention de l'auteur</td><td>OpenSSH (BSD), Kubernetes (Apache)</td><td>Très peu de contraintes</td></tr>
    <tr><td>Propriétaires</td><td>Code fermé, usage soumis à un contrat</td><td>Certains pilotes et micrologiciels</td><td>Placés à part chez Debian (sections <code>non-free</code> et <code>non-free-firmware</code>)</td></tr>
  </tbody>
</table>
<div class="callout info"><strong>À savoir</strong><p>Le copyleft de la GPL ne s'active qu'à la <strong>distribution</strong> du logiciel. Une entreprise qui modifie un logiciel GPL pour son usage interne n'a aucune obligation de publier ses modifications. En revanche, un service informatique qui intègre du code GPL dans un produit vendu à des clients doit vérifier ses obligations avec le service juridique.</p></div>
<p>Pour le technicien, la conséquence pratique est double : il n'y a pas de licence à acheter ni de clé d'activation à gérer pour installer Debian, Ubuntu, Rocky Linux ou AlmaLinux ; mais il n'y a pas non plus de support contractuel, sauf souscription auprès d'un éditeur (Red Hat, Canonical, SUSE) ou d'un prestataire. Ce choix se fait en fonction de la criticité du service.</p>

<h2>3. Les grandes familles de distributions</h2>
<p>Il existe des centaines de distributions, mais en entreprise trois familles couvrent l'essentiel des serveurs.</p>
<pre class="schema">
 Famille Debian (.deb, apt)            Famille Red Hat (.rpm, dnf)          Famille SUSE (.rpm, zypper)
 ─────────────────────────            ───────────────────────────          ──────────────────────────
 Debian ──────► Ubuntu                 Fedora (nouveautés)                  openSUSE Tumbleweed (continue)
   │              │                       │                                openSUSE Leap (stable)
   │              ├─► Ubuntu Server       ▼                                SUSE Linux Enterprise
   │              └─► Linux Mint       CentOS Stream (préfiguration)          (SLES, commerciale)
   ├─► Proxmox VE                         │
   ├─► Raspberry Pi OS                    ▼
   └─► Kali Linux                      RHEL (commerciale) ──► Rocky Linux, AlmaLinux (gratuites,
                                                              compatibles RHEL)
</pre>
<h3>Debian et Ubuntu</h3>
<p><strong>Debian</strong>, fondée en 1993, est une distribution communautaire : aucune entreprise ne la possède, elle est maintenue par un millier de développeurs bénévoles selon un contrat social public. Sa branche <em>stable</em> est réputée pour sa fiabilité et sa sobriété : on n'installe que ce que l'on demande. Elle sert de base à de nombreuses autres distributions, dont Ubuntu et l'hyperviseur Proxmox VE (voir m11-c03). C'est la distribution de référence de ce parcours.</p>
<p><strong>Ubuntu</strong>, éditée par la société Canonical depuis 2004, dérive de Debian. Elle publie une version tous les six mois (avril et octobre, numérotées année.mois : 24.04, 25.10) et une version à support long (LTS) tous les deux ans en avril. Ubuntu Server 24.04 LTS est très répandu chez les hébergeurs et dans le cloud ; la LTS suivante, 26.04, est sortie en avril 2026. Les commandes d'administration sont presque identiques à celles de Debian ; les différences les plus visibles sont la configuration réseau (Netplan) et les paquets « snap ».</p>
<h3>Red Hat et ses dérivées</h3>
<p><strong>Red Hat Enterprise Linux</strong> (RHEL) est la distribution commerciale la plus utilisée dans les grandes entreprises, notamment parce que de nombreux éditeurs de logiciels métier (bases de données, ERP) ne certifient leur produit que sur elle. RHEL 9 et RHEL 10 (sortie en 2025) coexistent en production. <strong>Fedora</strong> sert de laboratoire aux nouveautés, et <strong>CentOS Stream</strong> préfigure la prochaine version mineure de RHEL. L'ancienne CentOS Linux, longtemps la copie gratuite de RHEL, a été arrêtée (CentOS 7 n'a plus de correctifs depuis juin 2024) ; <strong>Rocky Linux</strong> et <strong>AlmaLinux</strong> ont pris sa place comme reconstructions gratuites et compatibles.</p>
<h3>SUSE</h3>
<p><strong>SUSE Linux Enterprise Server</strong> (SLES), éditée par l'entreprise allemande SUSE, est très présente dans l'industrie et pour les serveurs SAP. Sa déclinaison communautaire, <strong>openSUSE</strong>, existe en version stable (Leap) et en publication continue (Tumbleweed). Son outil d'administration graphique et textuel YaST et son gestionnaire de paquets <code>zypper</code> la distinguent.</p>
<table>
  <thead><tr><th>Critère</th><th>Debian / Ubuntu</th><th>RHEL / Rocky / Alma</th><th>SLES / openSUSE</th></tr></thead>
  <tbody>
    <tr><td>Paquets</td><td><code>.deb</code>, <code>apt</code>, <code>dpkg</code></td><td><code>.rpm</code>, <code>dnf</code>, <code>rpm</code></td><td><code>.rpm</code>, <code>zypper</code></td></tr>
    <tr><td>Groupe des administrateurs (sudo)</td><td><code>sudo</code></td><td><code>wheel</code></td><td><code>wheel</code> (selon la configuration)</td></tr>
    <tr><td>Pare-feu par défaut</td><td>aucun actif (nftables disponible)</td><td>firewalld</td><td>firewalld</td></tr>
    <tr><td>Sécurité renforcée</td><td>AppArmor</td><td>SELinux</td><td>SELinux (SLES 16) ou AppArmor</td></tr>
    <tr><td>Support commercial</td><td>Canonical (Ubuntu Pro), prestataires pour Debian</td><td>Red Hat ; communautaire pour Rocky et Alma</td><td>SUSE</td></tr>
  </tbody>
</table>
<div class="callout cas"><strong>Cas réel</strong><p>Un transporteur régional doit installer un logiciel de gestion d'entrepôt dont l'éditeur ne garantit le fonctionnement et le support que sur RHEL 9 et ses dérivées compatibles. Le service informatique, habitué à Debian, déploie Rocky Linux 9 pour ce seul serveur, afin de ne pas payer de souscription tout en restant dans la matrice de compatibilité de l'éditeur. La leçon : le choix d'une distribution se fait d'abord en fonction des contraintes des applications hébergées, ensuite en fonction des compétences de l'équipe. Les commandes vues dans ce module restent valables ; il faut seulement apprendre <code>dnf</code> à la place d'<code>apt</code> et composer avec SELinux.</p></div>

<h2>4. Les cycles de vie et le support</h2>
<p>Un serveur reste souvent en service cinq ans ou plus. Il doit pendant toute cette durée recevoir des <strong>correctifs de sécurité</strong>. La durée du support est donc un critère de choix aussi important que les fonctionnalités : un système qui n'est plus maintenu accumule des failles connues et publiques.</p>
<h3>Le modèle de Debian</h3>
<p>Debian publie une nouvelle version stable environ tous les deux ans, désignée par un numéro et un nom de personnage de <em>Toy Story</em>. Chaque version reçoit environ trois ans de support complet par l'équipe de sécurité, puis deux ans de support à long terme (LTS) assuré par une équipe dédiée, soit environ cinq ans au total. Entre deux versions, des <strong>versions intermédiaires</strong> (13.1, 13.2) regroupent les correctifs : ce ne sont pas des mises à niveau, un simple <code>apt full-upgrade</code> suffit pour les obtenir.</p>
<table>
  <thead><tr><th>Version</th><th>Nom</th><th>Sortie</th><th>Fin du support de sécurité</th><th>Fin du support LTS</th></tr></thead>
  <tbody>
    <tr><td>Debian 11</td><td>Bullseye</td><td>août 2021</td><td>août 2024</td><td>août 2026 (terminé)</td></tr>
    <tr><td>Debian 12</td><td>Bookworm</td><td>juin 2023</td><td>juin 2026</td><td>juin 2028</td></tr>
    <tr><td>Debian 13</td><td>Trixie</td><td>9 août 2025</td><td>août 2028 (prévision)</td><td>juin 2030 (prévision)</td></tr>
  </tbody>
</table>
<p>Fin 2026, Debian 12 est donc encore très présente en production, mais elle est passée en phase LTS : il est temps de planifier sa mise à niveau vers Debian 13. Les nouveaux serveurs s'installent directement en Debian 13.</p>
<h3>Les autres modèles</h3>
<ul>
  <li><strong>Ubuntu LTS</strong> : cinq ans de support standard (24.04 jusqu'en 2029), prolongeables jusqu'à dix ans et plus avec l'abonnement Ubuntu Pro (gratuit pour un usage personnel limité).</li>
  <li><strong>RHEL et ses dérivées</strong> : dix ans de support par version majeure, avec des versions mineures tous les six mois environ.</li>
  <li><strong>Les distributions en publication continue</strong> (<em>rolling release</em> : Arch Linux, openSUSE Tumbleweed) : pas de version, tout est mis à jour en permanence. Elles conviennent à un poste de passionné, pas à un serveur de production qui doit rester prévisible.</li>
</ul>
<pre class="schema">
          2023        2024        2025        2026        2027        2028        2029        2030
Debian 12  |==== sécurité =========================|----- LTS -----------------|
Debian 13                          |==== sécurité ===========================|------ LTS -----|
                                                ▲
                                     aujourd'hui (fin 2026)
</pre>
<div class="callout cas"><strong>Cas réel</strong><p>Une PME de négoce découvre lors d'un audit que le serveur de son site marchand tourne encore sous Debian 9, installée en 2017 par un prestataire disparu depuis. Plus aucun correctif n'est publié depuis 2022 : le serveur web et OpenSSH présentent plusieurs failles publiques. Le serveur est finalement compromis et sert à envoyer des courriels frauduleux, ce qui fait placer l'adresse IP de l'entreprise sur des listes noires. La remise en état a coûté plusieurs jours de travail, alors qu'une mise à niveau planifiée tous les deux ans prend quelques heures. Notez la date de fin de support de chaque serveur dans l'inventaire et traitez-la comme une échéance.</p></div>

<h2>5. Linux en entreprise</h2>
<p>Linux est partout, mais rarement là où l'utilisateur le voit :</p>
<ul>
  <li><strong>Serveurs</strong> : serveurs web (nginx, Apache), bases de données (PostgreSQL, MariaDB), messagerie, serveurs de fichiers (Samba sait servir des partages aux postes Windows, voir m09-c06), supervision (voir m14-c03), sauvegarde. Chez Transports Durand, SRV-LNX01 et très probablement SRV-SUP01 sont des serveurs Linux.</li>
  <li><strong>Virtualisation et cloud</strong> : l'hyperviseur Proxmox VE est une Debian ; la majorité des machines virtuelles des grands fournisseurs de cloud exécutent Linux (voir m11-c06).</li>
  <li><strong>Conteneurs</strong> : un conteneur Docker n'embarque pas de noyau ; il partage celui de l'hôte Linux et n'apporte que l'espace utilisateur d'une distribution, souvent Debian ou Alpine (voir m11-c05).</li>
  <li><strong>Équipements</strong> : NAS, pare-feu, routeurs domestiques et professionnels, bornes Wi-Fi, caméras IP, téléphones IP, imprimantes : leur micrologiciel contient très souvent un noyau Linux.</li>
  <li><strong>Postes de travail</strong> : plus rares en entreprise, mais présents chez les développeurs et dans certaines administrations.</li>
</ul>
<p>Sur un serveur, on n'installe <strong>pas d'interface graphique</strong>. Elle consommerait de la mémoire et du processeur, élargirait la surface d'attaque et multiplierait les mises à jour, sans aucun bénéfice : tout s'administre en ligne de commande, le plus souvent à distance par SSH.</p>

<h2>6. Préparer l'installation de SRV-LNX01</h2>
<h3>La machine virtuelle</h3>
<p>Pour le laboratoire, créez une machine virtuelle avec les caractéristiques suivantes (la création d'une VM est détaillée en m11-c02 pour Hyper-V et m11-c03 pour Proxmox ; VirtualBox suit la même logique) :</p>
<ul>
  <li>type Linux, version Debian 64 bits ;</li>
  <li>2 Go de mémoire vive et 2 processeurs virtuels ;</li>
  <li>un disque virtuel de 20 Go à allocation dynamique ;</li>
  <li>une carte réseau reliée au réseau interne <code>LAB</code> si vos autres machines du laboratoire existent, ou au réseau NAT de l'hyperviseur pour une VM isolée (dans ce cas, l'installation pourra utiliser le DHCP de l'hyperviseur) ;</li>
  <li>pour les mises à jour pendant l'installation, la VM doit pouvoir joindre Internet : sur le réseau <code>LAB</code>, cela suppose qu'un routeur du laboratoire assure cette sortie ; sinon, installez d'abord en NAT puis basculez la carte réseau.</li>
</ul>
<h3>L'image d'installation</h3>
<p>Debian propose plusieurs images. Pour un serveur, prenez l'image <strong>netinst</strong> (<em>network install</em>) pour l'architecture <code>amd64</code> : elle pèse moins de 1 Go, ne contient que le système de base et télécharge le reste depuis les dépôts pendant l'installation, ce qui garantit des paquets à jour. Le nom du fichier suit la forme <code>debian-13.x.y-amd64-netinst.iso</code>. Debian 13 ne fournit plus d'installateur pour les PC 32 bits (<code>i386</code>).</p>
<p>Avant de démarrer sur une image téléchargée, vérifiez son intégrité en comparant son empreinte SHA-256 avec celle du fichier <code>SHA256SUMS</code> publié à côté des images sur le site officiel de Debian :</p>
<pre><code class="lang-powershell"># Sous Windows (PowerShell) : SHA256 est l'algorithme par défaut
Get-FileHash .&#92;debian-13.2.0-amd64-netinst.iso</code></pre>
<pre><code class="lang-bash"># Sous Linux
sha256sum debian-13.2.0-amd64-netinst.iso</code></pre>
<div class="callout tip"><strong>Astuce de pro</strong><p>Le numéro de version intermédiaire (13.2 dans l'exemple) n'a pas d'importance pour un serveur : quelle que soit l'image, le système sera mis à jour à la fin de l'installation. Ce qui compte, c'est de télécharger depuis le site officiel ou un miroir reconnu et de contrôler l'empreinte. Pour les environnements les plus sensibles, on vérifie aussi la signature GPG du fichier <code>SHA256SUMS</code>.</p></div>
<h3>La fiche de préparation</h3>
<p>Un professionnel ne découvre pas les paramètres en cours d'installation : il les prépare. Voici la fiche de SRV-LNX01, issue du plan d'adressage de Transports Durand :</p>
<table>
  <thead><tr><th>Paramètre</th><th>Valeur</th></tr></thead>
  <tbody>
    <tr><td>Nom de la machine</td><td><code>SRV-LNX01</code></td></tr>
    <tr><td>Domaine</td><td><code>ad.durand-transports.example</code></td></tr>
    <tr><td>Adresse IPv4 / masque</td><td><code>10.10.10.30/24</code> (masque 255.255.255.0)</td></tr>
    <tr><td>Passerelle</td><td><code>10.10.10.254</code></td></tr>
    <tr><td>Serveurs DNS</td><td><code>10.10.10.10</code> et <code>10.10.10.11</code> (SRV-DC01 et SRV-DC02)</td></tr>
    <tr><td>Compte créé à l'installation</td><td><code>admlocal</code> (compte local de secours, membre du groupe <code>sudo</code>)</td></tr>
    <tr><td>Mot de passe root</td><td>aucun (laissé vide : l'administration passe par sudo)</td></tr>
    <tr><td>Partitionnement</td><td>disque entier avec LVM, tout dans une seule partition (laboratoire)</td></tr>
    <tr><td>Logiciels</td><td>serveur SSH et utilitaires usuels, sans environnement de bureau</td></tr>
  </tbody>
</table>
<p>Un serveur reçoit toujours une <strong>adresse IP fixe</strong> : les postes et les scripts doivent pouvoir le joindre à une adresse connue, et les enregistrements DNS pointent vers elle. On la configure soit directement sur le serveur (c'est le cas ici), soit par une réservation DHCP (voir m09-c05).</p>

<h2>7. L'installation de Debian 13 pas à pas</h2>
<figure class="schema">
  <svg viewBox="0 0 640 250" role="img" aria-label="Étapes de l'installateur Debian : langue, réseau, comptes, partitionnement, système de base, logiciels, chargeur d'amorçage, redémarrage">
    <rect class="s-box" x="20" y="20" width="135" height="60" rx="8"/>
    <text class="s-text" x="87" y="46" text-anchor="middle">1. Langue,</text>
    <text class="s-text" x="87" y="64" text-anchor="middle">pays, clavier</text>
    <rect class="s-box" x="175" y="20" width="135" height="60" rx="8"/>
    <text class="s-text" x="242" y="46" text-anchor="middle">2. Réseau,</text>
    <text class="s-text" x="242" y="64" text-anchor="middle">nom, domaine</text>
    <rect class="s-box" x="330" y="20" width="135" height="60" rx="8"/>
    <text class="s-text" x="397" y="46" text-anchor="middle">3. Root et</text>
    <text class="s-text" x="397" y="64" text-anchor="middle">premier compte</text>
    <rect class="s-warm" x="485" y="20" width="135" height="60" rx="8"/>
    <text class="s-text" x="552" y="46" text-anchor="middle">4. Partition-</text>
    <text class="s-text" x="552" y="64" text-anchor="middle">nement</text>
    <rect class="s-box" x="485" y="150" width="135" height="60" rx="8"/>
    <text class="s-text" x="552" y="176" text-anchor="middle">5. Système</text>
    <text class="s-text" x="552" y="194" text-anchor="middle">de base, miroir</text>
    <rect class="s-accent" x="330" y="150" width="135" height="60" rx="8"/>
    <text class="s-text" x="397" y="176" text-anchor="middle">6. Choix des</text>
    <text class="s-text" x="397" y="194" text-anchor="middle">logiciels</text>
    <rect class="s-box" x="175" y="150" width="135" height="60" rx="8"/>
    <text class="s-text" x="242" y="176" text-anchor="middle">7. Chargeur</text>
    <text class="s-text" x="242" y="194" text-anchor="middle">GRUB</text>
    <rect class="s-ok" x="20" y="150" width="135" height="60" rx="8"/>
    <text class="s-text" x="87" y="176" text-anchor="middle">8. Redémarrage</text>
    <text class="s-text" x="87" y="194" text-anchor="middle">et connexion</text>
    <path class="s-line-accent" d="M155 50 H175 M310 50 H330 M465 50 H485 M552 80 V150 M485 180 H465 M330 180 H310 M175 180 H155"/>
    <text class="s-small" x="320" y="238" text-anchor="middle">L'étape 4 est la seule qui efface des données : relisez le résumé avant de valider.</text>
  </svg>
  <figcaption>Le déroulement de l'installateur Debian. L'ordre des écrans peut légèrement varier selon les réponses, mais ces étapes sont toujours présentes.</figcaption>
</figure>
<h3>Démarrage et localisation</h3>
<p>Insérez l'image ISO dans le lecteur virtuel et démarrez la VM. Le menu de l'installateur propose <em>Graphical install</em> et <em>Install</em> (mode texte) : les deux posent exactement les mêmes questions ; le mode texte fonctionne même dans une console d'hyperviseur sans accélération graphique. Choisissez ensuite la langue (français), le pays (France), qui détermine le fuseau horaire et les paramètres régionaux, puis la disposition du clavier (français, AZERTY).</p>
<h3>Réseau, nom et domaine</h3>
<p>L'installateur détecte la carte réseau et tente une configuration automatique par DHCP. Sur le VLAN SERVEURS de Transports Durand, aucun serveur DHCP ne répond, volontairement : la tentative échoue au bout de quelques secondes et l'installateur propose de <strong>configurer vous-même le réseau</strong>. Saisissez alors, dans l'ordre demandé, l'adresse avec son préfixe (<code>10.10.10.30/24</code>), la passerelle (<code>10.10.10.254</code>) et les serveurs DNS séparés par des espaces (<code>10.10.10.10 10.10.10.11</code>). Si votre VM est sur un réseau NAT avec DHCP, l'adresse obtenue automatiquement suffit pour le laboratoire : vous la fixerez plus tard.</p>
<p>Viennent ensuite le <strong>nom de la machine</strong> (<code>SRV-LNX01</code>, sans le domaine) et le <strong>domaine</strong> (<code>ad.durand-transports.example</code>). Le nom complet de la machine (FQDN) sera donc <code>SRV-LNX01.ad.durand-transports.example</code>.</p>
<h3>Le compte root et le premier utilisateur</h3>
<p>Sous Linux, le compte <strong>root</strong> (UID 0) est le super-utilisateur : il a tous les droits, sans aucune restriction. L'installateur Debian propose deux modèles :</p>
<ul>
  <li><strong>vous saisissez un mot de passe root</strong> : le compte root est utilisable directement, et le premier utilisateur créé est un utilisateur ordinaire, sans privilège ;</li>
  <li><strong>vous laissez le mot de passe root vide</strong> (deux fois) : le compte root est verrouillé, le paquet <code>sudo</code> est installé et le premier utilisateur est ajouté au groupe <code>sudo</code>. Il obtient les droits d'administration en préfixant ses commandes par <code>sudo</code> et en saisissant <em>son propre</em> mot de passe.</li>
</ul>
<p>Pour un serveur d'entreprise, le second modèle est préférable : chaque action d'administration est attribuée à une personne nommée et journalisée, et il n'existe pas de mot de passe root partagé à faire circuler ni à changer au départ d'un collaborateur. Le fonctionnement de sudo est détaillé en m03-c03.</p>
<div class="callout warn"><strong>Piège : le point dans les noms d'utilisateur</strong><p>La convention de Transports Durand (<code>prenom.nom</code>, compte d'administration <code>adm.dupont</code>) contient un point. Or l'installateur Debian n'accepte qu'un identifiant formé de lettres minuscules, de chiffres, de tirets et de soulignés, commençant par une lettre : il refuse <code>adm.dupont</code>. Créez donc à l'installation un compte local de secours, <code>admlocal</code> (nom complet : « Administration locale »), avec un mot de passe robuste de votre choix conservé dans le coffre-fort de mots de passe du service. Le compte nominatif <code>adm.dupont</code> sera créé après le premier démarrage (section 8).</p></div>
<h3>Le partitionnement</h3>
<p>Le partitionnement découpe le disque en zones et décide où chaque partie de l'arborescence sera stockée. Les notions de partition, de système de fichiers et de LVM sont détaillées en m03-c05 ; à ce stade, retenez les choix proposés :</p>
<ul>
  <li><strong>Assisté : utiliser un disque entier</strong> : partitions classiques ;</li>
  <li><strong>Assisté : utiliser tout un disque avec LVM</strong> : le disque est confié au gestionnaire de volumes logiques, qui permettra d'agrandir les volumes plus tard sans réinstaller ;</li>
  <li><strong>Assisté : utiliser tout un disque avec LVM chiffré</strong> : idem, avec chiffrement (une phrase secrète sera demandée à chaque démarrage, ce qui suppose un accès à la console) ;</li>
  <li><strong>Manuel</strong> : vous définissez vous-même chaque partition.</li>
</ul>
<p>Choisissez <strong>LVM sur le disque entier</strong>, puis le schéma. L'installateur propose de tout mettre dans une seule partition (recommandé aux débutants), de séparer <code>/home</code>, ou de séparer <code>/home</code>, <code>/var</code> et <code>/tmp</code>. En production, isoler <code>/var</code> évite qu'un journal ou une base de données qui grossit sans limite ne remplisse la partition racine et ne bloque tout le système ; pour le laboratoire, une seule partition suffit. L'installateur crée aussi automatiquement une zone d'échange (<em>swap</em>), une partition <code>/boot</code> pour le noyau, et une partition système EFI si la VM démarre en mode UEFI (voir m01-c03).</p>
<p>Un écran récapitulatif liste les partitions qui vont être créées. C'est le moment de vérifier que vous écrivez sur le bon disque : sur une machine physique qui contient déjà des données, cette validation est irréversible.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Un prestataire installe le serveur de supervision d'une collectivité avec un partitionnement manuel : 8 Go pour la racine, le reste du disque de 200 Go pour <code>/home</code>, qui ne contiendra jamais rien. Dix-huit mois plus tard, la base de données de supervision, stockée sous <code>/var</code>, sature la racine : le serveur ne peut plus écrire ses journaux, la supervision s'arrête sans alerte, et une mise à jour échoue faute de place. Sans LVM, il a fallu sauvegarder, repartitionner et restaurer. Avec LVM, une extension à chaud de quelques minutes aurait suffi (voir m03-c05). Dimensionnez selon l'usage réel du serveur, et préférez LVM pour garder de la souplesse.</p></div>
<h3>Le système de base et le miroir</h3>
<p>L'installateur copie le système de base, puis demande un <strong>miroir</strong> de l'archive Debian. Choisissez le pays France puis <code>deb.debian.org</code>, qui redirige automatiquement vers un serveur proche. Laissez le champ du mandataire HTTP vide, sauf si votre réseau impose un proxy pour sortir sur Internet. La question sur l'enquête de popularité des paquets (<em>popularity-contest</em>) est facultative : en entreprise, on répond généralement non.</p>
<h3>Le choix des logiciels</h3>
<p>L'écran « Sélection des logiciels » propose des ensembles prêts à l'emploi. Pour SRV-LNX01 :</p>
<ul>
  <li><strong>décochez</strong> « environnement de bureau Debian » et tous les environnements graphiques (GNOME, Xfce, KDE Plasma) ;</li>
  <li><strong>cochez</strong> « serveur SSH », indispensable pour l'administration à distance (voir m03-c06) ;</li>
  <li><strong>cochez</strong> « utilitaires usuels du système », qui ajoute des outils de confort (manuels, complétion, outils de base) ;</li>
  <li>laissez « serveur web » décoché : vous installerez le serveur web plus tard, en connaissant chaque paquet ajouté (voir m03-c04).</li>
</ul>
<h3>Le chargeur d'amorçage et la fin de l'installation</h3>
<p>En mode BIOS, l'installateur demande où installer le chargeur d'amorçage GRUB : choisissez le disque principal (<code>/dev/sda</code>, ou <code>/dev/vda</code> selon le type de disque virtuel). En mode UEFI, GRUB est installé dans la partition système EFI sans poser la question. Retirez l'image ISO du lecteur virtuel lorsque l'installateur l'indique et laissez la machine redémarrer.</p>

<h2>8. Le premier démarrage</h2>
<h3>Console ou SSH</h3>
<p>Après le menu GRUB et quelques secondes de démarrage, la machine affiche une invite de connexion en mode texte :</p>
<pre class="terminal">Debian GNU/Linux 13 SRV-LNX01 tty1

SRV-LNX01 login: admlocal
Password:
admlocal@SRV-LNX01:~$</pre>
<p>Le mot de passe ne s'affiche pas pendant la frappe, pas même sous forme d'étoiles : c'est normal. Vous êtes connecté sur la <strong>console</strong>, c'est-à-dire l'écran et le clavier de la machine, qui pour une VM sont ceux de la fenêtre de l'hyperviseur. La console fonctionne même quand le réseau est en panne ; c'est l'accès de dernier recours. En revanche, elle est peu pratique : pas de copier-coller fiable, une disposition de clavier parfois capricieuse, et il faut être devant l'hyperviseur.</p>
<p>Au quotidien, on administre un serveur <strong>par SSH</strong> depuis son poste. Windows 11 intègre un client OpenSSH : depuis un poste du VLAN ADMIN, ouvrez un terminal et tapez :</p>
<pre><code class="lang-powershell">ssh admlocal@10.10.10.30</code></pre>
<p>À la première connexion, le client affiche l'empreinte de la clé du serveur et demande de la confirmer : ce mécanisme, qui protège contre l'usurpation d'un serveur, est expliqué en m03-c06 avec l'authentification par clés et le durcissement du service. Pour l'instant, répondez <code>yes</code> : vous êtes dans votre laboratoire.</p>
<table>
  <thead><tr><th>Critère</th><th>Console</th><th>SSH</th></tr></thead>
  <tbody>
    <tr><td>Fonctionne sans réseau</td><td>oui</td><td>non</td></tr>
    <tr><td>Copier-coller, plusieurs fenêtres</td><td>difficile</td><td>oui</td></tr>
    <tr><td>Administration à distance</td><td>via l'hyperviseur ou une carte de gestion (iDRAC, iLO)</td><td>oui, depuis n'importe quel poste autorisé</td></tr>
    <tr><td>Usage typique</td><td>installation, panne réseau, démarrage en mode secours</td><td>toute l'administration courante</td></tr>
  </tbody>
</table>
<h3>Vérifier l'installation</h3>
<p>Quelques commandes permettent de contrôler que la machine correspond à la fiche de préparation :</p>
<pre><code class="lang-bash">hostname                       # nom court de la machine
hostname -f                    # nom complet (FQDN)
grep PRETTY /etc/os-release    # nom et version de la distribution
uname -r                       # version du noyau
ip -br address                 # adresses IP de chaque interface, en résumé
ip route                       # table de routage : la passerelle par défaut
cat /etc/resolv.conf           # serveurs DNS utilisés</code></pre>
<pre class="terminal">admlocal@SRV-LNX01:~$ grep PRETTY /etc/os-release
PRETTY_NAME="Debian GNU/Linux 13 (trixie)"
admlocal@SRV-LNX01:~$ uname -r
6.12.48+deb13-amd64
admlocal@SRV-LNX01:~$ ip -br address
lo               UNKNOWN        127.0.0.1/8 ::1/128
enp0s3           UP             10.10.10.30/24 fe80::a00:27ff:fe4e:66a1/64
admlocal@SRV-LNX01:~$ ip route
default via 10.10.10.254 dev enp0s3 onlink
10.10.10.0/24 dev enp0s3 proto kernel scope link src 10.10.10.30</pre>
<p>Le nom de l'interface réseau (<code>enp0s3</code> ici, <code>ens18</code> sous Proxmox, <code>eth0</code> sous Hyper-V) dépend du matériel virtuel : Linux nomme les cartes selon leur emplacement physique pour que ce nom reste stable d'un démarrage à l'autre. Le numéro exact du noyau dépend de la date d'installation. La commande <code>ip</code> est la commande moderne ; l'ancienne <code>ifconfig</code> n'est plus installée par défaut. Le diagnostic réseau est approfondi en m15-c02.</p>
<h3>Où se trouve la configuration réseau ?</h3>
<p>Sur une installation de Debian sans environnement graphique, la configuration réseau saisie pendant l'installation est écrite dans <code>/etc/network/interfaces</code> (outil <code>ifupdown</code>) et les serveurs DNS dans <code>/etc/resolv.conf</code>. Les postes avec bureau utilisent plutôt NetworkManager, et Ubuntu utilise Netplan.</p>
<pre><code class="lang-text"># /etc/network/interfaces (extrait)
allow-hotplug enp0s3
iface enp0s3 inet static
        address 10.10.10.30/24
        gateway 10.10.10.254</code></pre>
<p>Si vous avez installé en DHCP, remplacez la ligne <code>iface enp0s3 inet dhcp</code> par le bloc statique ci-dessus avec un éditeur (voir m03-c02), renseignez les lignes <code>nameserver 10.10.10.10</code> et <code>nameserver 10.10.10.11</code> dans <code>/etc/resolv.conf</code>, puis redémarrez la machine depuis la console. Une erreur de saisie dans ce fichier coupe l'accès réseau : faites cette opération depuis la console, jamais depuis une session SSH.</p>

<h2>9. Les mises à jour initiales</h2>
<p>L'image d'installation date de plusieurs semaines ou mois : des correctifs de sécurité ont forcément été publiés depuis. La toute première action sur un serveur neuf est donc de le mettre à jour :</p>
<pre><code class="lang-bash">sudo apt update          # télécharge la liste à jour des paquets disponibles
sudo apt full-upgrade    # installe toutes les mises à jour
sudo reboot              # redémarre si le noyau ou des bibliothèques essentielles ont changé</code></pre>
<p>La première commande précédée de <code>sudo</code> affiche un avertissement sur les responsabilités de l'administrateur, puis demande le mot de passe de <code>admlocal</code>. Le fonctionnement d'<code>apt</code>, des dépôts et des mises à jour automatiques de sécurité est l'objet du chapitre m03-c04.</p>
<h3>Créer le compte nominatif adm.dupont</h3>
<p>Il reste à créer le compte d'administration nominatif prévu par le référentiel. La commande <code>adduser</code> de Debian refuse elle aussi par défaut les noms qui contiennent un point ; l'option <code>--allow-bad-names</code> lève cette restriction (la commande de bas niveau <code>useradd</code>, elle, accepte le point). Ces commandes sont expliquées en détail en m03-c03 :</p>
<pre><code class="lang-bash">sudo adduser --allow-bad-names adm.dupont    # crée le compte, son groupe et son répertoire personnel
sudo usermod -aG sudo adm.dupont             # l'ajoute au groupe des administrateurs
id adm.dupont                                # vérifie l'appartenance au groupe sudo</code></pre>
<p>Déconnectez-vous (<code>exit</code>) et reconnectez-vous en <code>adm.dupont</code>. Le compte <code>admlocal</code> reste en réserve, avec son mot de passe dans le coffre-fort : il ne doit servir qu'en cas de problème avec l'annuaire ou avec le compte nominatif.</p>
<h3>Dernières vérifications</h3>
<ul>
  <li>Une <strong>capture instantanée</strong> (snapshot) de la VM à ce stade vous permettra de revenir à un serveur propre après vos expériences (voir m11-c04).</li>
  <li>L'heure doit être juste : <code>timedatectl</code> affiche l'heure, le fuseau horaire et l'état de la synchronisation NTP. Un écart d'horloge perturbe les journaux et l'authentification (voir m09-c06).</li>
  <li>Notez dans l'inventaire du parc : nom, adresse, version de Debian, date d'installation, date de fin de support, rôle du serveur.</li>
</ul>

<h2>Conclusion</h2>
<p>Linux désigne un noyau ; une distribution l'assemble avec des milliers de logiciels libres, un gestionnaire de paquets et une politique de support. En entreprise, on choisit une distribution stable, avec un support long, compatible avec les applications à héberger : Debian, Ubuntu LTS, RHEL ou ses dérivées, SLES. Vous avez installé SRV-LNX01 en Debian 13 sans interface graphique, avec une adresse fixe, LVM, un serveur SSH, un compte administrateur nominatif utilisant sudo, et vous l'avez mis à jour. Le chapitre suivant (m03-c02) vous apprend à vous déplacer dans son arborescence et à manipuler ses fichiers.</p>
`,
  resume: [
    "Linux est un noyau (processus, mémoire, pilotes, systèmes de fichiers, réseau) ; une distribution l'assemble avec les outils GNU, systemd, un gestionnaire de paquets, un installateur et une politique de support.",
    "Les logiciels libres garantissent quatre libertés ; la GPL (noyau) impose le copyleft uniquement en cas de distribution, les licences MIT, BSD et Apache sont permissives.",
    "Trois familles dominent : Debian/Ubuntu (.deb, apt), Red Hat avec RHEL, Rocky et Alma (.rpm, dnf), SUSE (.rpm, zypper).",
    "Debian 13 Trixie est sortie le 9 août 2025 ; Debian 12 est en LTS jusqu'en juin 2028 ; chaque version Debian a environ 5 ans de support au total.",
    "Un serveur sans support ne reçoit plus de correctifs : la date de fin de support figure dans l'inventaire et se traite comme une échéance.",
    "Sur un serveur, pas d'interface graphique : on installe l'image netinst amd64, après avoir vérifié son empreinte SHA-256.",
    "Un serveur a une adresse IP fixe ; sous Debian sans bureau, elle est configurée dans /etc/network/interfaces.",
    "Laisser le mot de passe root vide à l'installation verrouille root, installe sudo et place le premier utilisateur dans le groupe sudo.",
    "L'installateur et adduser refusent par défaut un point dans un nom d'utilisateur ; adduser --allow-bad-names ou useradd permettent de créer adm.dupont.",
    "LVM sur le disque entier garde la possibilité d'agrandir les volumes ; isoler /var protège la racine en production.",
    "La console sert en dernier recours, SSH pour l'administration courante ; la première action sur un serveur neuf est apt update puis apt full-upgrade."
  ],
  glossaire: [
    { terme: "Noyau (kernel)", definition: "Programme central du système qui gère le processeur, la mémoire, les périphériques, les systèmes de fichiers et le réseau pour les autres programmes." },
    { terme: "Distribution", definition: "Système d'exploitation complet construit autour du noyau Linux, avec ses outils, son gestionnaire de paquets, son installateur et sa politique de support." },
    { terme: "GNU", definition: "Projet de système d'exploitation libre lancé en 1983 dont proviennent de nombreux outils de base (Bash, coreutils, compilateur GCC)." },
    { terme: "Logiciel libre", definition: "Logiciel que l'on peut exécuter, étudier, modifier et redistribuer librement, son code source étant accessible." },
    { terme: "GPL", definition: "GNU General Public License : licence libre à copyleft, qui impose que les versions modifiées distribuées restent sous la même licence avec leur code source." },
    { terme: "Paquet", definition: "Archive contenant un logiciel prêt à installer, ses métadonnées et la liste de ses dépendances (.deb chez Debian, .rpm chez Red Hat et SUSE)." },
    { terme: "Dépôt", definition: "Serveur qui héberge les paquets d'une distribution et leurs index, interrogé par le gestionnaire de paquets." },
    { terme: "LTS", definition: "Long Term Support : période ou version bénéficiant d'un support de sécurité prolongé." },
    { terme: "Rolling release", definition: "Modèle de publication continue sans versions numérotées, où tout le système est mis à jour en permanence." },
    { terme: "netinst", definition: "Image d'installation réduite de Debian qui ne contient que le système de base et télécharge le reste depuis les dépôts." },
    { terme: "root", definition: "Compte super-utilisateur d'UID 0, qui dispose de tous les droits sur le système." },
    { terme: "sudo", definition: "Commande qui permet à un utilisateur autorisé d'exécuter une commande avec les droits d'un autre compte, généralement root, en s'authentifiant avec son propre mot de passe." },
    { terme: "LVM", definition: "Logical Volume Manager : couche de gestion de volumes logiques qui permet de redimensionner et de regrouper l'espace disque avec souplesse." },
    { terme: "FQDN", definition: "Fully Qualified Domain Name : nom complet d'une machine, composé de son nom court et de son domaine (SRV-LNX01.ad.durand-transports.example)." },
    { terme: "Console", definition: "Écran et clavier directement reliés à la machine (ou à la VM via l'hyperviseur), utilisables même sans réseau." },
    { terme: "SSH", definition: "Secure Shell : protocole d'administration à distance chiffré, utilisé pour ouvrir un terminal sur un serveur depuis un poste." }
  ],
  videos: [
    { type: "recherche", titre: "installer Debian 13 Trixie serveur netinst tutoriel", detail: "Suivre une installation complète en mode serveur, sans environnement de bureau, pour reconnaître chaque écran de l'installateur." },
    { type: "recherche", titre: "différence noyau Linux et distribution expliquée", detail: "Comprendre ce que contient une distribution autour du noyau et pourquoi il en existe autant." },
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels d'administration Linux en français : installation de Debian, premiers pas sur un serveur." },
    { type: "chaine", titre: "Adrien Linuxtricks", detail: "Chaîne francophone consacrée à Linux : présentations de distributions, installations, administration en ligne de commande." },
    { type: "recherche", titre: "Debian Ubuntu Red Hat Rocky Linux quelle distribution pour un serveur", detail: "Comparaisons des familles de distributions et de leurs cycles de support pour un usage professionnel." }
  ]
});

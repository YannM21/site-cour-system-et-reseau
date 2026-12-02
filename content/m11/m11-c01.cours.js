COURSE.registerChapter({
  id: "m11-c01",
  objectifs: [
    "Expliquer les bénéfices de la virtualisation (consolidation, isolation, reprise d'activité, laboratoires) et ses limites",
    "Distinguer un hyperviseur de type 1 d'un hyperviseur de type 2 et classer les produits du marché",
    "Vérifier qu'un processeur et un micrologiciel prennent en charge la virtualisation matérielle (VT-x/AMD-V, SLAT, IOMMU)",
    "Différencier virtualisation complète, assistée par le matériel et paravirtualisation, et justifier l'installation des pilotes paravirtualisés",
    "Évaluer les risques de la surallocation du processeur, de la mémoire et du stockage",
    "Choisir un format et un mode de provisionnement de disque virtuel adaptés à un usage"
  ],
  prerequis: [
    "Composants d'un ordinateur, processeur, mémoire et stockage (m01-c01, m01-c02)",
    "Serveurs, RAID et salle serveur (m01-c05)",
    "Démarrage UEFI et paramètres du micrologiciel (m01-c03)",
    "Notions de réseau local et de VLAN (m05, m07-c03)"
  ],
  cours: `
<h2>Introduction : la virtualisation, socle de l'infrastructure moderne</h2>
<p>Ouvrez la baie informatique d'une PME en 2026 : vous y trouverez rarement un serveur physique par service. Le contrôleur de domaine, le serveur de fichiers, la supervision et l'application métier tournent presque toujours sous forme de <strong>machines virtuelles</strong> (VM, <em>virtual machines</em>) hébergées par un ou deux serveurs physiques puissants. Le technicien systèmes et réseaux passe donc une bonne partie de son temps dans une console d'hyperviseur : créer une VM, ajouter de la mémoire, vérifier qu'un disque ne déborde pas, préparer une maintenance.</p>
<p>Ce chapitre pose les concepts indispensables avant toute manipulation : pourquoi virtualiser, comment fonctionne un hyperviseur, ce que le processeur doit savoir faire, et quels pièges guettent l'administrateur. Les chapitres suivants passent à la pratique : Hyper-V (m11-c02), Proxmox VE et VMware ESXi (m11-c03), réseaux virtuels et snapshots (m11-c04), puis conteneurs (m11-c05) et cloud (m11-c06).</p>
<p>Le fil rouge reste l'entreprise Transports Durand : son hyperviseur <code>SRV-HV01</code>, à l'adresse <code>10.10.99.10</code> dans le VLAN 99 ADMIN, héberge les serveurs du VLAN 10 SERVEURS (<code>SRV-DC01</code>, <code>SRV-FIC01</code>, <code>SRV-LNX01</code> et les autres).</p>

<h2>1. Pourquoi virtualiser ?</h2>
<h3>Le constat de départ : des serveurs physiques sous-utilisés</h3>
<p>Avant la généralisation de la virtualisation, on installait une application par serveur physique, par prudence : deux logiciels sur la même machine risquaient d'entrer en conflit (bibliothèques, ports, redémarrages imposés par l'un et subis par l'autre). Résultat : des salles serveurs remplies de machines utilisées à 5 ou 10 % de leur capacité, qui consommaient pourtant de l'électricité, de la climatisation, des contrats de maintenance et de la place en baie.</p>
<p>La virtualisation consiste à faire fonctionner plusieurs systèmes d'exploitation complets, chacun dans sa machine virtuelle, sur un même serveur physique appelé <strong>hôte</strong> (<em>host</em>). Chaque système installé dans une VM s'appelle un <strong>invité</strong> (<em>guest</em>). Un logiciel spécialisé, l'<strong>hyperviseur</strong>, partage les ressources physiques (processeur, mémoire, disques, cartes réseau) entre les VM et les isole les unes des autres.</p>

<h3>Les bénéfices concrets</h3>
<ul>
  <li><strong>La consolidation</strong> : dix serveurs peu chargés deviennent dix VM sur un ou deux hôtes. On économise du matériel, de l'énergie et de la place, et on simplifie la maintenance physique.</li>
  <li><strong>L'isolation</strong> : chaque VM a son propre système, ses propres mises à jour et ses propres redémarrages. Le plantage du serveur d'impression n'affecte pas le contrôleur de domaine voisin.</li>
  <li><strong>L'indépendance vis-à-vis du matériel</strong> : une VM voit toujours le même matériel virtuel, quel que soit le serveur physique. On la déplace d'un hôte Dell vers un hôte HPE sans réinstaller ni changer de pilotes.</li>
  <li><strong>La reprise d'activité</strong> (PRA, plan de reprise d'activité) : une VM n'est qu'un ensemble de fichiers (configuration et disques virtuels). On peut la sauvegarder entière, la répliquer vers un second site et la redémarrer ailleurs en quelques minutes. La stratégie de sauvegarde et le PRA sont étudiés au module m12 (m12-c01 et m12-c04).</li>
  <li><strong>La rapidité de déploiement</strong> : à partir d'un modèle, un nouveau serveur est prêt en quelques minutes au lieu de quelques jours de commande et d'installation (voir m11-c04).</li>
  <li><strong>Les laboratoires</strong> : le technicien teste une mise à jour, une GPO ou une migration sur des copies de VM avant de toucher la production. Tout ce parcours de formation repose d'ailleurs sur un laboratoire virtuel.</li>
</ul>

<h3>Les limites et les nouveaux risques</h3>
<p>La virtualisation n'est pas gratuite en complexité. Elle concentre les risques : si l'hôte unique tombe en panne, ce ne sont plus un mais dix serveurs qui s'arrêtent. Elle ajoute une couche à administrer, à mettre à jour et à sécuriser : l'hyperviseur lui-même, dont la compromission donne accès à toutes les VM. Elle introduit aussi des pièges propres, comme la surallocation et les snapshots oubliés, que ce chapitre et le chapitre m11-c04 détaillent. Enfin, certaines charges s'y prêtent mal : un logiciel sous licence liée au matériel physique, une application qui exige un accès direct à une carte spécialisée, ou un serveur qui sature déjà à lui seul toutes les ressources d'une machine.</p>

<div class="callout cas"><strong>Cas réel</strong><p>Chez Transports Durand, l'ancien informaticien avait accumulé six serveurs physiques de générations différentes : deux contrôleurs de domaine, un serveur de fichiers, un serveur d'application pour le logiciel de gestion des tournées, un serveur de supervision et une vieille machine Linux. Trois étaient hors garantie. Le projet de renouvellement a remplacé ces six machines par un seul serveur récent, <code>SRV-HV01</code> (deux processeurs de 16 cœurs, 256 Go de mémoire, disques SSD en RAID 10), qui héberge désormais les six serveurs sous forme de VM. La consommation électrique de la baie a été divisée par trois environ. Mais l'audit qui a suivi a pointé un point faible évident : <code>SRV-HV01</code> est devenu un point unique de défaillance. D'où les sauvegardes complètes des VM vers <code>SRV-SAV01</code> et le projet d'un second hôte, évoqué en fin de chapitre.</p></div>

<h2>2. Les hyperviseurs : type 1 et type 2</h2>
<p>On classe traditionnellement les hyperviseurs en deux familles selon l'endroit où ils s'exécutent.</p>
<figure class="schema">
  <svg viewBox="0 0 660 330" role="img" aria-label="Comparaison des hyperviseurs de type 1 et de type 2">
    <text class="s-title" x="160" y="24" text-anchor="middle">Type 1 (bare metal)</text>
    <rect class="s-ok" x="30" y="40" width="80" height="60" rx="6"/>
    <text class="s-small" x="70" y="66" text-anchor="middle">VM 1</text>
    <text class="s-small" x="70" y="84" text-anchor="middle">Windows</text>
    <rect class="s-ok" x="120" y="40" width="80" height="60" rx="6"/>
    <text class="s-small" x="160" y="66" text-anchor="middle">VM 2</text>
    <text class="s-small" x="160" y="84" text-anchor="middle">Debian</text>
    <rect class="s-ok" x="210" y="40" width="80" height="60" rx="6"/>
    <text class="s-small" x="250" y="66" text-anchor="middle">VM 3</text>
    <text class="s-small" x="250" y="84" text-anchor="middle">Linux</text>
    <rect class="s-accent" x="30" y="120" width="260" height="60" rx="8"/>
    <text class="s-text" x="160" y="148" text-anchor="middle">Hyperviseur</text>
    <text class="s-small" x="160" y="166" text-anchor="middle">ESXi, Hyper-V, Proxmox VE (KVM), Xen</text>
    <rect class="s-box" x="30" y="200" width="260" height="50" rx="8"/>
    <text class="s-text" x="160" y="230" text-anchor="middle">Matériel du serveur</text>
    <text class="s-title" x="500" y="24" text-anchor="middle">Type 2 (hébergé)</text>
    <rect class="s-ok" x="380" y="40" width="80" height="50" rx="6"/>
    <text class="s-small" x="420" y="70" text-anchor="middle">VM 1</text>
    <rect class="s-ok" x="470" y="40" width="80" height="50" rx="6"/>
    <text class="s-small" x="510" y="70" text-anchor="middle">VM 2</text>
    <rect class="s-warm" x="560" y="40" width="80" height="50" rx="6"/>
    <text class="s-small" x="600" y="62" text-anchor="middle">Navigateur,</text>
    <text class="s-small" x="600" y="78" text-anchor="middle">messagerie</text>
    <rect class="s-accent" x="380" y="100" width="170" height="44" rx="8"/>
    <text class="s-small" x="465" y="120" text-anchor="middle">VirtualBox,</text>
    <text class="s-small" x="465" y="136" text-anchor="middle">VMware Workstation</text>
    <rect class="s-box" x="380" y="154" width="260" height="44" rx="8"/>
    <text class="s-text" x="510" y="181" text-anchor="middle">Système hôte (Windows, Linux, macOS)</text>
    <rect class="s-box" x="380" y="208" width="260" height="42" rx="8"/>
    <text class="s-text" x="510" y="234" text-anchor="middle">Matériel du poste</text>
    <text class="s-small" x="160" y="285" text-anchor="middle">L'hyperviseur pilote directement le matériel</text>
    <text class="s-small" x="510" y="285" text-anchor="middle">L'hyperviseur est une application</text>
    <text class="s-small" x="510" y="303" text-anchor="middle">qui dépend du système hôte</text>
  </svg>
  <figcaption>Un hyperviseur de type 1 s'installe directement sur le matériel ; un hyperviseur de type 2 est un logiciel installé sur un système d'exploitation classique.</figcaption>
</figure>

<h3>Le type 1, ou hyperviseur « bare metal »</h3>
<p>Il s'exécute directement sur le matériel, sans système d'exploitation généraliste en dessous. C'est le choix des serveurs de production : surcouche minimale, performances proches du natif, stabilité et fonctions d'entreprise (haute disponibilité, migration à chaud, gestion centralisée).</p>
<ul>
  <li><strong>Microsoft Hyper-V</strong> : rôle intégré à Windows Server (2025 étant la version actuelle) et fonctionnalité de Windows 11 Pro et Entreprise. À l'activation, l'hyperviseur se glisse sous Windows : le système que vous voyez devient lui-même une partition particulière, dite <em>partition parente</em> ou racine, qui gère les pilotes et les VM. Hyper-V est donc bien de type 1, même s'il s'active depuis Windows (voir m11-c02).</li>
  <li><strong>VMware ESXi</strong> (Broadcom) : hyperviseur historique du marché des entreprises, piloté seul ou de manière centralisée par vCenter (voir m11-c03).</li>
  <li><strong>KVM</strong> (<em>Kernel-based Virtual Machine</em>) : un module du noyau Linux qui transforme Linux en hyperviseur, associé à l'émulateur QEMU. C'est le moteur de <strong>Proxmox VE</strong>, très répandu dans les PME, et de la plupart des grands clouds publics. Certains le classent à mi-chemin entre les deux types puisqu'il s'appuie sur un noyau généraliste ; l'usage le range parmi les types 1.</li>
  <li><strong>Xen</strong> : hyperviseur libre historique, utilisé notamment par la distribution XCP-ng (projet français) et longtemps par Amazon Web Services.</li>
</ul>

<h3>Le type 2, ou hyperviseur hébergé</h3>
<p>C'est une application installée sur un système classique (Windows, Linux ou macOS). Il partage la machine avec les autres programmes de l'utilisateur et dépend du système hôte pour accéder au matériel. Il convient parfaitement au poste du technicien, au formateur ou au développeur, pas à la production.</p>
<ul>
  <li><strong>Oracle VirtualBox</strong> : gratuit et libre (licence GPL pour le cœur), multiplateforme. Le pack d'extension (<em>Extension Pack</em>) relève d'une licence distincte, gratuite pour un usage personnel ou d'évaluation : en entreprise, lisez ses conditions avant de l'installer.</li>
  <li><strong>VMware Workstation Pro</strong> (Windows et Linux) et <strong>VMware Fusion Pro</strong> (macOS) : depuis fin 2024, Broadcom les propose gratuitement, y compris pour un usage professionnel. Ces conditions ont déjà changé plusieurs fois : vérifiez-les au moment du téléchargement.</li>
</ul>
<div class="callout info"><strong>À savoir</strong><p>Sur un poste Windows 11 où Hyper-V, le sous-système Windows pour Linux (WSL 2), la sécurité basée sur la virtualisation (VBS) ou Docker Desktop sont actifs, l'hyperviseur Microsoft occupe déjà les extensions de virtualisation du processeur. VirtualBox et VMware Workstation fonctionnent alors <em>au-dessus</em> de la plateforme d'hyperviseur Windows, avec des performances souvent réduites. Une VirtualBox qui affiche une petite tortue verte dans la barre d'état de la VM signale précisément cette situation.</p></div>

<h2>3. Ce que le processeur doit savoir faire</h2>
<h3>Le problème de départ</h3>
<p>Un système d'exploitation est conçu pour avoir le contrôle total du processeur : il exécute des instructions privilégiées (gestion de la mémoire, des interruptions, des périphériques). Si plusieurs systèmes invités exécutent ces instructions sur le même processeur, ils se marchent dessus. Les premiers hyperviseurs, à la fin des années 1990, contournaient le problème par la <strong>traduction binaire</strong> : ils réécrivaient à la volée les instructions sensibles du système invité. C'était ingénieux mais coûteux en performances.</p>

<h3>Les extensions matérielles de virtualisation</h3>
<p>Depuis le milieu des années 2000, les processeurs x86 intègrent des instructions dédiées qui rendent la virtualisation efficace. Leur rôle est de laisser l'invité s'exécuter directement sur le processeur, tout en rendant la main à l'hyperviseur dès qu'il tente une opération sensible.</p>
<table>
  <thead><tr><th>Fonction</th><th>Intel</th><th>AMD</th><th>À quoi elle sert</th></tr></thead>
  <tbody>
    <tr><td>Virtualisation du processeur</td><td>VT-x (VMX)</td><td>AMD-V (SVM)</td><td>Indispensable à tout hyperviseur moderne ; sans elle, pas de VM 64 bits</td></tr>
    <tr><td>Traduction d'adresses de second niveau (SLAT)</td><td>EPT</td><td>RVI, aussi appelée NPT</td><td>Le processeur traduit lui-même les adresses mémoire de l'invité : gain de performances majeur ; exigée par Hyper-V</td></tr>
    <tr><td>Virtualisation des entrées/sorties (IOMMU)</td><td>VT-d</td><td>AMD-Vi</td><td>Attribuer directement un périphérique PCIe physique (carte réseau, carte graphique) à une VM : c'est le « passthrough »</td></tr>
  </tbody>
</table>
<p>Presque tous les processeurs vendus depuis dix ans disposent de ces fonctions, mais elles sont souvent <strong>désactivées par défaut dans le micrologiciel UEFI</strong>. On les active dans les menus du micrologiciel (voir m01-c03), sous des noms variables : <em>Intel Virtualization Technology</em>, <em>SVM Mode</em>, <em>VT-d</em>, <em>IOMMU</em>.</p>

<h3>Vérifier la prise en charge</h3>
<p>Sous Windows, le Gestionnaire des tâches, onglet Performance puis Processeur, affiche la ligne « Virtualisation : Activé(e) ». En PowerShell, on interroge les prérequis d'Hyper-V :</p>
<pre><code class="lang-powershell"># Prérequis matériels d'Hyper-V (SLAT, extensions, activation dans le micrologiciel)
Get-ComputerInfo -Property "HyperV*"

# Un hyperviseur est-il déjà actif sur cette machine ?
(Get-CimInstance Win32_ComputerSystem).HypervisorPresent</code></pre>
<p>Si un hyperviseur est déjà actif, Windows ne peut plus tester les prérequis et les champs <code>HyperVRequirement…</code> restent vides : c'est normal, et cela prouve justement que la virtualisation fonctionne. La commande <code>systeminfo</code> donne la même information dans sa dernière section.</p>
<p>Sous Linux, les drapeaux <code>vmx</code> (Intel) ou <code>svm</code> (AMD) doivent apparaître dans la description du processeur :</p>
<pre><code class="lang-bash">grep -Ec '(vmx|svm)' /proc/cpuinfo   # nombre de processeurs logiques dotés des extensions (0 = absentes ou désactivées)
lscpu | grep -i virtualisation        # « Virtualisation : VT-x » ou « AMD-V » (« Virtualization » si le système est en anglais)
ls /dev/kvm                           # présent si le module KVM est chargé et utilisable</code></pre>
<pre class="terminal">$ grep -Ec '(vmx|svm)' /proc/cpuinfo
16
$ lscpu | grep -i virtualisation
Virtualisation :                        VT-x</pre>

<div class="callout warn"><strong>Piège fréquent</strong><p>Le message « VT-x is not available » ou « AMD-V is disabled in the BIOS » au démarrage d'une VM VirtualBox a deux causes possibles : les extensions sont désactivées dans le micrologiciel, ou elles sont déjà occupées par Hyper-V. Vérifiez les deux avant de conclure que le processeur est trop ancien.</p></div>

<h2>4. Virtualisation complète, paravirtualisation et pilotes</h2>
<h3>Trois approches</h3>
<ul>
  <li><strong>La virtualisation complète</strong> (<em>full virtualization</em>) : l'invité ne sait pas qu'il est virtualisé. L'hyperviseur lui présente du matériel émulé classique (une carte réseau Intel e1000, un contrôleur de disque IDE ou SATA) que n'importe quel système reconnaît sans pilote supplémentaire. C'est très compatible, mais l'émulation de ces vieux périphériques coûte cher en processeur.</li>
  <li><strong>La virtualisation assistée par le matériel</strong> : la virtualisation complète, accélérée par VT-x/AMD-V et SLAT. C'est le fonctionnement normal aujourd'hui pour le processeur et la mémoire.</li>
  <li><strong>La paravirtualisation</strong> : l'invité sait qu'il est virtualisé et utilise des pilotes conçus pour dialoguer efficacement avec l'hyperviseur, sans imiter un matériel réel. Historiquement, Xen exigeait un noyau modifié ; aujourd'hui, la paravirtualisation s'applique surtout aux <strong>périphériques</strong> (disque, réseau, horloge, mémoire), par des pilotes que l'on ajoute au système invité.</li>
</ul>

<h3>Les pilotes paravirtualisés en pratique</h3>
<table>
  <thead><tr><th>Hyperviseur</th><th>Pilotes et services invités</th><th>Où les trouver</th></tr></thead>
  <tbody>
    <tr><td>Hyper-V</td><td>Services d'intégration (réseau synthétique, stockage synthétique, synchronisation de l'heure, arrêt propre, échange de données, sauvegarde par VSS)</td><td>Intégrés à Windows récent et au noyau Linux ; rien à installer, sauf sur de très vieux systèmes</td></tr>
    <tr><td>KVM / Proxmox VE</td><td>Pilotes virtio (virtio-net, virtio-blk, virtio-scsi, ballon mémoire) et agent invité QEMU</td><td>Intégrés au noyau Linux ; pour Windows, image ISO « virtio-win » à monter pendant l'installation</td></tr>
    <tr><td>VMware ESXi</td><td>VMware Tools (carte vmxnet3, contrôleur PVSCSI, pilote graphique, synchronisation)</td><td>Windows : installation depuis la console ; Linux : paquet <code>open-vm-tools</code></td></tr>
    <tr><td>VirtualBox</td><td>Additions invité (<em>Guest Additions</em>)</td><td>Image ISO fournie avec VirtualBox</td></tr>
  </tbody>
</table>
<p>Ces pilotes ne sont pas un confort facultatif. Sans eux, la VM fonctionne, mais avec des débits disque et réseau médiocres, sans arrêt propre depuis la console de l'hyperviseur, sans remontée de l'adresse IP ni sauvegarde cohérente des applications. Une VM Windows sur Proxmox dont le disque est déclaré en virtio-scsi n'est même pas installable sans les pilotes virtio : l'installateur ne voit aucun disque. On charge alors le pilote depuis l'ISO virtio-win à l'étape du choix du disque (voir m11-c03).</p>
<pre><code class="lang-bash"># Debian 13 invitée sur Proxmox VE : agent invité QEMU (arrêt propre, adresse IP visible dans l'interface)
sudo apt install qemu-guest-agent
sudo systemctl enable --now qemu-guest-agent

# Debian invitée sur VMware ESXi : outils libres équivalents aux VMware Tools
sudo apt install open-vm-tools</code></pre>
<div class="callout info"><strong>À savoir</strong><p>Sur Proxmox VE, l'installation du paquet <code>qemu-guest-agent</code> dans l'invité ne suffit pas : il faut aussi cocher l'option « QEMU Guest Agent » dans les options de la VM, puis arrêter et redémarrer complètement la VM pour que le canal de communication soit créé.</p></div>

<h2>5. La surallocation des ressources</h2>
<p>La <strong>surallocation</strong> (<em>overcommitment</em>) consiste à attribuer aux VM, au total, plus de ressources que l'hôte n'en possède physiquement. Elle repose sur un pari raisonnable : toutes les VM n'utilisent pas toutes leurs ressources au même moment. Bien maîtrisée, elle améliore la densité ; mal maîtrisée, elle provoque des ralentissements inexplicables ou des arrêts brutaux.</p>

<h3>Le processeur</h3>
<p>Chaque VM reçoit des processeurs virtuels (vCPU). L'hyperviseur les répartit dans le temps sur les cœurs physiques, comme un système d'exploitation répartit ses processus. Allouer 48 vCPU au total sur un hôte de 32 threads (16 cœurs avec l'hyperthreading) est courant et sans danger pour des serveurs peu chargés. Le risque apparaît quand plusieurs VM sont chargées en même temps : elles attendent leur tour, ce qu'on mesure par le <strong>temps d'attente processeur</strong> (<em>CPU ready</em> chez VMware, <em>CPU steal</em> vu depuis un invité Linux dans la commande <code>top</code>, colonne <code>st</code>).</p>
<p>Contre-intuitivement, <strong>donner trop de vCPU à une VM peut la ralentir</strong> : l'hyperviseur doit trouver suffisamment de cœurs libres pour la faire avancer, et la VM attend plus souvent. On part donc de 2 vCPU pour un serveur d'infrastructure et l'on augmente seulement si la mesure le justifie.</p>

<h3>La mémoire</h3>
<p>La mémoire supporte beaucoup moins bien la surallocation, parce qu'une page mémoire utilisée ne peut pas être partagée dans le temps comme un cœur de processeur. Les hyperviseurs disposent de plusieurs mécanismes :</p>
<ul>
  <li><strong>La mémoire dynamique</strong> (Hyper-V) et le <strong>ballon mémoire</strong> (<em>ballooning</em>, KVM et VMware) : un pilote dans l'invité restitue à l'hôte la mémoire inutilisée, ou en réclame quand l'invité en a besoin ;</li>
  <li><strong>La déduplication de pages</strong> (KSM sous Linux/KVM, partage de pages transparent chez VMware, aujourd'hui limité par défaut pour des raisons de sécurité) : des pages identiques entre VM ne sont stockées qu'une fois ;</li>
  <li><strong>Le dernier recours</strong> : la compression mémoire et l'échange sur disque (<em>swap</em>) par l'hyperviseur, catastrophique pour les performances.</li>
</ul>
<p>En PME, la règle prudente est simple : la somme de la mémoire attribuée aux VM, plus la mémoire nécessaire à l'hyperviseur lui-même, doit rester inférieure à la mémoire physique. On garde la surallocation mémoire pour les laboratoires.</p>

<h3>Le stockage</h3>
<p>Les disques virtuels en provisionnement fin (présentés plus bas) n'occupent sur l'hôte que l'espace réellement écrit. On peut donc déclarer 3 To de disques virtuels sur un volume physique de 2 To. Tant que les VM ne remplissent pas leurs disques, tout va bien. Le jour où l'espace physique est épuisé, l'hyperviseur ne peut plus écrire : il <strong>suspend les VM concernées</strong> pour éviter la corruption de leurs données (Hyper-V affiche alors l'état « Interrompu-Critique », <em>Paused-Critical</em>). C'est la panne la plus classique des petites infrastructures virtualisées.</p>
<pre class="schema">
  Volume physique de l'hôte : 2 To
  ┌──────────────────────────────────────────────────────────────┐
  │ VM fichiers   1,5 To déclaré │ 900 Go écrits                  │
  │ VM DC01         80 Go déclaré │  35 Go écrits                  │
  │ VM LNX01       500 Go déclaré │ 200 Go écrits                  │
  │ VM SUP01       200 Go déclaré │  90 Go écrits                  │
  │ ... autres     720 Go déclaré │ 410 Go écrits                  │
  ├──────────────────────────────────────────────────────────────┤
  │ Déclaré : 3 To (taux de surallocation 150 %)                 │
  │ Réellement occupé : 1,63 To sur 2 To → 82 % : ALERTE         │
  └──────────────────────────────────────────────────────────────┘
  Si l'occupation réelle atteint 100 % : écritures impossibles,
  les VM sont mises en pause par l'hyperviseur.
</pre>

<div class="callout cas"><strong>Cas réel</strong><p>Un lundi matin, dans un cabinet d'architectes, plus personne ne peut ouvrir de session ni accéder aux plans. Le technicien découvre dans la console Hyper-V que quatre VM sur cinq sont à l'état « Interrompu-Critique ». Le volume D: de l'hôte, qui porte tous les disques virtuels en provisionnement dynamique, est plein à 100 %. La cause : un point de contrôle oublié depuis trois mois sur le serveur de fichiers, dont le fichier de différenciation avait grossi de 400 Go, ajouté à un week-end de numérisation massive. La remise en service a demandé de libérer de l'espace en urgence (déplacement d'ISO inutiles), de reprendre les VM, puis de fusionner le point de contrôle pendant la nuit. Depuis, une alerte de supervision se déclenche à 80 % d'occupation du volume (voir m14-c01) et les points de contrôle de plus de 72 heures sont signalés chaque matin.</p></div>

<h2>6. Les disques virtuels</h2>
<h3>Les formats</h3>
<p>Le disque d'une VM est le plus souvent un fichier (ou un volume logique) stocké sur l'hôte. Chaque hyperviseur a son format de prédilection :</p>
<table>
  <thead><tr><th>Format</th><th>Hyperviseur</th><th>Caractéristiques</th></tr></thead>
  <tbody>
    <tr><td>VHD</td><td>Hyper-V (ancien), Virtual PC</td><td>Limité à 2 To ; à n'utiliser que pour la compatibilité</td></tr>
    <tr><td>VHDX</td><td>Hyper-V</td><td>Jusqu'à 64 To, journalisation interne qui le protège mieux d'une coupure de courant ; format par défaut</td></tr>
    <tr><td>VMDK</td><td>VMware (ESXi, Workstation)</td><td>Un petit fichier descripteur et un ou plusieurs fichiers de données</td></tr>
    <tr><td>qcow2</td><td>KVM/QEMU, Proxmox VE</td><td>Provisionnement fin et snapshots internes au fichier</td></tr>
    <tr><td>raw</td><td>KVM/QEMU, Proxmox VE</td><td>Image brute, sans métadonnées : simple et rapide ; souvent utilisée sur LVM-thin ou ZFS, qui gèrent eux-mêmes le provisionnement fin et les snapshots</td></tr>
    <tr><td>VDI</td><td>VirtualBox</td><td>Format natif de VirtualBox, qui sait aussi lire VMDK et VHD</td></tr>
  </tbody>
</table>
<p>Les conversions entre formats sont possibles (outil <code>qemu-img convert</code> sous Linux, cmdlet <code>Convert-VHD</code> pour passer de VHD à VHDX sous Hyper-V, assistant d'import de Proxmox VE pour les VM ESXi), ce qui facilite les migrations d'un hyperviseur à un autre. Après une conversion, prévoyez toujours d'adapter les pilotes de l'invité au nouvel hyperviseur.</p>

<h3>Provisionnement fin et provisionnement épais</h3>
<ul>
  <li><strong>Le provisionnement fin</strong> (<em>thin provisioning</em> ; « disque dynamique » chez Hyper-V) : le fichier ne grossit qu'au fur et à mesure des écritures. Un disque de 100 Go qui contient 12 Go de données occupe environ 12 Go sur l'hôte. Avantage : économie d'espace et surallocation possible. Inconvénients : risque de saturation décrit plus haut, et légère pénalité lors des écritures qui agrandissent le fichier.</li>
  <li><strong>Le provisionnement épais</strong> (<em>thick provisioning</em> ; « taille fixe » chez Hyper-V) : tout l'espace est réservé à la création. Le disque de 100 Go occupe 100 Go immédiatement. Avantage : aucun risque de débordement et performances régulières. Inconvénient : consommation d'espace maximale dès le premier jour. VMware distingue en outre le mode « mise à zéro paresseuse » (<em>lazy zeroed</em>) et « mise à zéro immédiate » (<em>eager zeroed</em>), ce dernier étant exigé par certaines configurations en cluster.</li>
</ul>
<div class="callout tip"><strong>Astuce de pro</strong><p>Sur les SSD modernes, l'écart de performances entre fin et épais est devenu faible. Le vrai critère est la <strong>surveillance</strong> : le provisionnement fin est acceptable si l'occupation réelle du stockage est supervisée avec des seuils d'alerte. Un hôte en provisionnement fin que personne ne surveille finit toujours par saturer.</p></div>

<h2>7. Haute disponibilité et migration à chaud : première approche</h2>
<p>Un seul hôte est un point unique de défaillance. Les infrastructures plus exigeantes regroupent plusieurs hôtes dans un <strong>cluster</strong> qui partage un stockage commun (baie SAN en iSCSI ou Fibre Channel, partage SMB 3, ou stockage distribué comme Ceph, Storage Spaces Direct ou vSAN).</p>
<ul>
  <li><strong>La haute disponibilité</strong> (HA, <em>High Availability</em>) : si un hôte tombe, les VM qu'il hébergeait sont <em>redémarrées</em> automatiquement sur les autres hôtes du cluster. Il y a donc une interruption de quelques minutes (le temps du redémarrage), mais sans intervention humaine.</li>
  <li><strong>La migration à chaud</strong> (<em>live migration</em> ; vMotion chez VMware) : une VM en fonctionnement est déplacée d'un hôte à un autre sans interruption perceptible. La mémoire est copiée en plusieurs passes pendant que la VM tourne, puis la bascule finale ne dure qu'une fraction de seconde. On l'utilise pour vider un hôte avant une maintenance.</li>
  <li><strong>La réplication</strong> : une copie de la VM est tenue à jour sur un autre hôte, souvent sur un autre site, avec quelques minutes de décalage. En cas de sinistre, on démarre la copie. C'est un outil de PRA, moins cher qu'un cluster (voir Réplica Hyper-V en m11-c02).</li>
</ul>
<figure class="schema">
  <svg viewBox="0 0 640 270" role="img" aria-label="Cluster de deux hôtes avec stockage partagé, migration à chaud et redémarrage par la haute disponibilité">
    <rect class="s-box" x="30" y="30" width="230" height="120" rx="10"/>
    <text class="s-title" x="145" y="54" text-anchor="middle">Hôte A</text>
    <rect class="s-ok" x="50" y="70" width="85" height="60" rx="6"/>
    <text class="s-small" x="92" y="104" text-anchor="middle">VM DC01</text>
    <rect class="s-warm" x="155" y="70" width="85" height="60" rx="6"/>
    <text class="s-small" x="197" y="104" text-anchor="middle">VM FIC01</text>
    <rect class="s-box" x="380" y="30" width="230" height="120" rx="10"/>
    <text class="s-title" x="495" y="54" text-anchor="middle">Hôte B</text>
    <rect class="s-ok" x="400" y="70" width="85" height="60" rx="6"/>
    <text class="s-small" x="442" y="104" text-anchor="middle">VM LNX01</text>
    <rect class="s-warm" x="505" y="70" width="85" height="60" rx="6" stroke-dasharray="5 4"/>
    <text class="s-small" x="547" y="96" text-anchor="middle">FIC01</text>
    <text class="s-small" x="547" y="112" text-anchor="middle">déplacée</text>
    <path class="s-line-accent" d="M240 82 C 330 20, 420 20, 505 82"/>
    <polygon class="s-arrow" points="505,82 493,79 499,71"/>
    <text class="s-small" x="320" y="40" text-anchor="middle">migration à chaud</text>
    <rect class="s-accent" x="170" y="200" width="300" height="50" rx="10"/>
    <text class="s-text" x="320" y="230" text-anchor="middle">Stockage partagé (disques des VM)</text>
    <path class="s-line" d="M145 150 V200 M495 150 V200"/>
    <text class="s-small" x="320" y="180" text-anchor="middle">les deux hôtes voient les mêmes disques virtuels</text>
  </svg>
  <figcaption>Dans un cluster, seule la mémoire et l'état de la VM transitent lors d'une migration à chaud : ses disques restent sur le stockage partagé. Si l'hôte A tombe en panne, la haute disponibilité redémarre ses VM sur l'hôte B.</figcaption>
</figure>
<div class="callout warn"><strong>Attention</strong><p>Haute disponibilité et réplication ne remplacent pas la sauvegarde. Une suppression accidentelle, une corruption ou un chiffrement par un rançongiciel est fidèlement répliqué sur l'autre hôte en quelques minutes. Seule une sauvegarde versionnée et isolée permet de revenir en arrière (voir m12-c01).</p></div>

<h2>8. Le marché des hyperviseurs depuis le rachat de VMware</h2>
<p>Pendant quinze ans, VMware a dominé la virtualisation d'entreprise, et beaucoup de PME utilisaient la version gratuite d'ESXi. Le rachat de VMware par Broadcom, finalisé fin 2023, a profondément modifié la donne :</p>
<ul>
  <li>fin des licences perpétuelles au profit d'abonnements regroupés en offres larges, avec des hausses de coût souvent importantes pour les petites structures ;</li>
  <li>arrêt de la version gratuite d'ESXi au début de l'année 2024, puis, selon les annonces publiées en 2025, retour d'une édition gratuite d'ESXi 8 aux fonctions limitées ; la disponibilité et les conditions de cette édition restent à vérifier sur le site de l'éditeur au moment où vous lisez ce chapitre ;</li>
  <li>gratuité de VMware Workstation Pro et Fusion Pro pour tous les usages depuis fin 2024 ;</li>
  <li>cession de l'activité de postes de travail virtuels (Horizon) à une nouvelle société, Omnissa.</li>
</ul>
<p>En conséquence, de nombreuses PME et collectivités ont engagé une migration, principalement vers <strong>Microsoft Hyper-V</strong> (souvent déjà couvert par les licences Windows Server), <strong>Proxmox VE</strong> (libre, avec support payant optionnel) ou d'autres solutions comme XCP-ng et Nutanix. Le technicien de 2026 doit donc savoir lire une infrastructure VMware existante et accompagner sa migration éventuelle. La comparaison argumentée des trois principales solutions fait l'objet du chapitre m11-c03.</p>
<div class="callout info"><strong>À savoir</strong><p>Les conditions commerciales des éditeurs évoluent vite. Dans un dossier de choix technique, datez toujours vos informations de licence et faites-les confirmer par un revendeur ou par la documentation officielle de l'éditeur.</p></div>

<h2>9. Les postes de travail virtuels (VDI) : introduction</h2>
<p>La virtualisation ne concerne pas que les serveurs. Dans une infrastructure de <strong>postes de travail virtuels</strong> (VDI, <em>Virtual Desktop Infrastructure</em>), le bureau Windows de l'utilisateur s'exécute dans une VM au centre de données ; l'utilisateur y accède depuis un client léger, un vieux PC ou une tablette, par un protocole d'affichage à distance (RDP chez Microsoft, HDX chez Citrix, Blast chez Omnissa).</p>
<ul>
  <li><strong>Avantages</strong> : données qui ne quittent pas le centre de données, postes clients banalisés, déploiement et mise à jour centralisés, accès depuis n'importe où.</li>
  <li><strong>Inconvénients</strong> : coût élevé des serveurs et des licences, dépendance totale au réseau, expérience dégradée pour la vidéo ou la 3D sans accélération graphique, complexité d'exploitation.</li>
</ul>
<p>On distingue le VDI, où chaque utilisateur a sa VM, des <strong>services Bureau à distance</strong> (RDS), où plusieurs utilisateurs partagent la même session Windows Server, solution plus économique et très répandue dans les PME. Les offres en cloud (Azure Virtual Desktop, Windows 365) sont évoquées en m11-c06.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Une entreprise de transport régionale, comparable à Transports Durand, voulait donner aux exploitants de son agence l'accès au logiciel de planification sans y installer de serveur local. Plutôt qu'un VDI complet, jugé trop coûteux pour dix utilisateurs, elle a déployé au siège un serveur de sessions Bureau à distance virtualisé : les postes de l'agence ouvrent une session distante à travers la liaison inter-sites. Le choix s'est révélé pertinent tant que la liaison restait fiable ; une coupure de l'accès internet de l'agence a montré qu'il fallait aussi doubler ce lien. Leçon : centraliser l'informatique déplace la dépendance vers le réseau.</p></div>

<h2>Conclusion</h2>
<p>La virtualisation repose sur un hyperviseur qui partage et isole les ressources d'un hôte physique. En production, on utilise un hyperviseur de type 1 (Hyper-V, ESXi, Proxmox VE, Xen), sur un processeur dont les extensions VT-x/AMD-V et SLAT sont activées. Les pilotes paravirtualisés sont indispensables aux performances. La surallocation du processeur est courante, celle de la mémoire se limite aux laboratoires, et celle du stockage exige une supervision rigoureuse. Gardez enfin en tête que la consolidation crée un point unique de défaillance : sauvegarde, réplication et, si le budget le permet, cluster en sont les remèdes. Le chapitre suivant (m11-c02) met ces notions en pratique avec Hyper-V.</p>
`,
  resume: [
    "La virtualisation fait fonctionner plusieurs systèmes invités isolés sur un même hôte physique, grâce à un hyperviseur.",
    "Bénéfices : consolidation, isolation, indépendance matérielle, reprise d'activité facilitée, déploiement rapide, laboratoires ; revers : concentration des risques sur l'hôte.",
    "Type 1 (bare metal : Hyper-V, ESXi, Proxmox VE/KVM, Xen) pour la production ; type 2 (VirtualBox, VMware Workstation) pour le poste de travail.",
    "Les extensions VT-x/AMD-V sont indispensables, SLAT (EPT/RVI) est exigé par Hyper-V, VT-d/AMD-Vi (IOMMU) permet le passthrough ; elles s'activent dans l'UEFI.",
    "Les pilotes paravirtualisés (services d'intégration Hyper-V, virtio, VMware Tools, Guest Additions) sont nécessaires aux performances et à l'arrêt propre.",
    "Surallocation : courante pour le processeur, déconseillée en production pour la mémoire, risquée pour le stockage fin non supervisé.",
    "Un stockage plein met les VM en pause (état Interrompu-Critique sous Hyper-V).",
    "Formats de disques : VHDX (Hyper-V), VMDK (VMware), qcow2 et raw (KVM), VDI (VirtualBox) ; provisionnement fin (à la demande) ou épais (réservé).",
    "La haute disponibilité redémarre les VM sur un autre hôte ; la migration à chaud les déplace sans interruption ; ni l'une ni l'autre ne remplace une sauvegarde.",
    "Depuis le rachat de VMware par Broadcom, de nombreuses PME migrent vers Hyper-V ou Proxmox VE ; les conditions de licence évoluent et doivent être vérifiées.",
    "Le VDI héberge les postes de travail dans des VM ; les services Bureau à distance (RDS) sont une alternative plus économique."
  ],
  glossaire: [
    { terme: "Machine virtuelle (VM)", definition: "Ordinateur logiciel doté de processeurs, mémoire, disques et cartes réseau virtuels, dans lequel s'exécute un système invité." },
    { terme: "Hyperviseur", definition: "Logiciel qui crée et exécute les machines virtuelles, partage les ressources physiques entre elles et les isole." },
    { terme: "Hôte / invité", definition: "L'hôte est la machine physique qui exécute l'hyperviseur ; l'invité est le système d'exploitation installé dans une VM." },
    { terme: "Hyperviseur de type 1", definition: "Hyperviseur installé directement sur le matériel (bare metal) : Hyper-V, ESXi, KVM, Xen." },
    { terme: "Hyperviseur de type 2", definition: "Hyperviseur fonctionnant comme une application sur un système d'exploitation hôte : VirtualBox, VMware Workstation." },
    { terme: "VT-x / AMD-V", definition: "Extensions des processeurs Intel et AMD qui permettent une virtualisation efficace du processeur." },
    { terme: "SLAT", definition: "Second Level Address Translation (EPT chez Intel, RVI ou NPT chez AMD) : traduction matérielle des adresses mémoire des invités, exigée par Hyper-V." },
    { terme: "IOMMU", definition: "Unité de gestion mémoire des entrées/sorties (VT-d, AMD-Vi) qui permet d'attribuer un périphérique PCIe physique directement à une VM." },
    { terme: "Paravirtualisation", definition: "Technique où l'invité utilise des pilotes conscients de la virtualisation pour dialoguer efficacement avec l'hyperviseur." },
    { terme: "virtio", definition: "Famille de pilotes paravirtualisés de KVM/QEMU pour le disque, le réseau et la mémoire." },
    { terme: "Surallocation", definition: "Attribution aux VM de plus de ressources (vCPU, mémoire, espace disque) que l'hôte n'en possède physiquement." },
    { terme: "Ballon mémoire", definition: "Pilote invité qui restitue à l'hyperviseur la mémoire inutilisée par la VM (ballooning)." },
    { terme: "Provisionnement fin", definition: "Disque virtuel qui n'occupe sur l'hôte que l'espace réellement écrit (thin provisioning, disque dynamique)." },
    { terme: "Provisionnement épais", definition: "Disque virtuel dont tout l'espace est réservé dès sa création (thick provisioning, taille fixe)." },
    { terme: "VHDX", definition: "Format de disque virtuel d'Hyper-V, jusqu'à 64 To, résistant aux coupures de courant." },
    { terme: "qcow2", definition: "Format de disque virtuel de QEMU/KVM, avec provisionnement fin et snapshots internes." },
    { terme: "Migration à chaud", definition: "Déplacement d'une VM en fonctionnement d'un hôte à un autre sans interruption de service (live migration, vMotion)." },
    { terme: "Haute disponibilité (HA)", definition: "Mécanisme de cluster qui redémarre automatiquement sur un autre hôte les VM d'un hôte tombé en panne." },
    { terme: "VDI", definition: "Virtual Desktop Infrastructure : hébergement des postes de travail des utilisateurs dans des VM au centre de données." }
  ],
  videos: [
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels francophones sur Hyper-V, Proxmox VE et VMware ; rechercher leurs articles et vidéos d'introduction à la virtualisation." },
    { type: "recherche", titre: "hyperviseur type 1 type 2 différence explication", detail: "Une explication schématisée des deux familles d'hyperviseurs." },
    { type: "recherche", titre: "activer VT-x AMD-V BIOS UEFI virtualisation", detail: "Repérer l'option de virtualisation dans les menus de différents micrologiciels." },
    { type: "recherche", titre: "thin provisioning thick provisioning disque virtuel", detail: "Comprendre les deux modes de provisionnement et le risque de saturation." },
    { type: "recherche", titre: "Broadcom VMware licences migration Proxmox Hyper-V PME", detail: "Témoignages et analyses sur les migrations consécutives au rachat de VMware ; vérifier la date des vidéos." }
  ]
});

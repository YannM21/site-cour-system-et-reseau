COURSE.registerChapter({
  id: "m11-c04",
  objectifs: [
    "Concevoir le réseau virtuel d'un hyperviseur relié à un port trunk : VLAN des VM et VLAN d'administration de l'hôte",
    "Configurer l'étiquetage VLAN des cartes virtuelles sous Hyper-V et sous Proxmox VE, et un réseau isolé de laboratoire",
    "Choisir le mode réseau VirtualBox adapté à un besoin (NAT, réseau NAT, pont, réseau interne, réseau privé hôte)",
    "Expliquer le fonctionnement d'une chaîne d'instantanés et gérer leur cycle de vie (création, restauration, fusion)",
    "Justifier pourquoi on ne restaure pas un ancien instantané d'un contrôleur de domaine ou d'un serveur applicatif lié à d'autres",
    "Préparer un modèle de VM généralisé avec sysprep (Windows) ou cloud-init (Linux) et en déployer des clones liés ou complets"
  ],
  prerequis: [
    "Chapitres m11-c01 (concepts), m11-c02 (Hyper-V) et m11-c03 (Proxmox VE et ESXi)",
    "VLAN, étiquetage 802.1Q et ports trunk (m07-c03)",
    "Adressage IPv4 et NAT (m06-c02 et m06-c05)",
    "Notions d'Active Directory : contrôleur de domaine et réplication (m10-c02)"
  ],
  cours: `
<h2>Introduction : la couche que l'on ne voit pas</h2>
<p>Une fois l'hyperviseur installé et les premières VM créées, le travail d'un administrateur se concentre sur trois questions qui reviennent chaque semaine. Comment les VM sont-elles reliées au réseau, et dans quel VLAN ? Comment revenir en arrière si une mise à jour tourne mal ? Comment produire un nouveau serveur propre en dix minutes plutôt qu'en une demi-journée ? Ce chapitre répond à ces trois questions : les <strong>réseaux virtuels</strong>, les <strong>instantanés</strong> (<em>snapshots</em>, appelés points de contrôle sous Hyper-V) et les <strong>modèles</strong> (<em>templates</em>).</p>
<p>Il prolonge directement les chapitres précédents. Les trois types de commutateurs Hyper-V et les deux types de points de contrôle ont été présentés en m11-c02 ; le fichier <code>/etc/network/interfaces</code> d'un pont Proxmox compatible VLAN en m11-c03. Nous n'y revenons pas : nous passons à la conception, aux commandes de configuration et surtout aux pièges qui provoquent les incidents réels. La segmentation en VLAN elle-même est supposée connue (m07-c03).</p>

<h2>1. Ce qu'est un réseau virtuel</h2>
<p>Chaque VM possède une ou plusieurs <strong>cartes réseau virtuelles</strong> (vNIC), avec leur propre adresse MAC. Ces cartes se branchent sur un <strong>commutateur virtuel</strong> : un commutateur de niveau 2 réalisé en logiciel par l'hyperviseur, qui apprend les adresses MAC et commute les trames exactement comme un commutateur physique. Ce commutateur virtuel peut être relié à une ou plusieurs cartes physiques de l'hôte, appelées <strong>liaisons montantes</strong> (<em>uplinks</em>) : c'est par elles que le trafic des VM sort vers le réseau de l'entreprise.</p>
<p>Le vocabulaire change selon l'éditeur, mais les notions sont les mêmes :</p>
<table>
  <thead><tr><th>Notion</th><th>Hyper-V</th><th>Proxmox VE</th><th>VMware ESXi</th><th>VirtualBox</th></tr></thead>
  <tbody>
    <tr><td>Commutateur virtuel</td><td>Commutateur virtuel (vSwitch)</td><td>Pont Linux <code>vmbr0</code></td><td>vSwitch standard ou distribué</td><td>Mode de la carte (pont, réseau interne)</td></tr>
    <tr><td>Liaison montante</td><td>Carte liée au commutateur externe</td><td><code>bridge-ports eno1</code></td><td><code>vmnic0</code></td><td>Carte choisie en mode pont</td></tr>
    <tr><td>VLAN d'une VM</td><td>Réglage de la carte de la VM</td><td>Option <code>tag=</code> de la carte</td><td>Groupe de ports avec ID de VLAN</td><td>Pas de gestion native simple</td></tr>
    <tr><td>Réseau isolé</td><td>Commutateur privé</td><td>Pont sans port physique</td><td>vSwitch sans liaison montante</td><td>Réseau interne</td></tr>
    <tr><td>Préfixe MAC attribué</td><td><code>00:15:5d</code></td><td><code>bc:24:11</code> (versions récentes)</td><td><code>00:50:56</code> (<code>00:0c:29</code> pour une adresse générée par un hôte sans vCenter)</td><td><code>08:00:27</code></td></tr>
  </tbody>
</table>
<p>Le préfixe MAC est un indice précieux en dépannage : dans la table MAC d'un commutateur physique ou dans les baux d'un serveur DHCP, une adresse en <code>00:15:5d</code> désigne une VM Hyper-V, une adresse en <code>08:00:27</code> une VM VirtualBox. Chez Transports Durand, les VM de production tournent sur <code>SRV-HV01</code> (Hyper-V), celles du laboratoire de formation sous VirtualBox.</p>

<h2>2. Concevoir le réseau d'un hyperviseur de production</h2>
<h3>Le principe : un trunk et des VLAN</h3>
<p>Un hyperviseur héberge des serveurs qui appartiennent à des VLAN différents. Plutôt que de câbler une carte physique par VLAN, on relie l'hôte à un <strong>port trunk</strong> du commutateur physique, qui transporte plusieurs VLAN étiquetés (802.1Q, voir m07-c03). Le commutateur virtuel reçoit les trames étiquetées et les distribue : chaque carte de VM est réglée en <strong>mode accès</strong> sur un VLAN, l'hyperviseur ajoute ou retire l'étiquette au passage, et le système invité ne voit jamais d'étiquette. L'interface d'administration de l'hôte lui-même est placée dans un VLAN séparé, réservé aux administrateurs.</p>
<figure class="schema">
  <svg viewBox="0 0 660 330" role="img" aria-label="Réseau virtuel de SRV-HV01 : VM en VLAN 10, carte d'administration de l'hôte en VLAN 99, deux cartes physiques en équipe vers deux ports trunk">
    <rect class="s-box" x="10" y="10" width="640" height="230" rx="10"/>
    <text class="s-title" x="330" y="32" text-anchor="middle">SRV-HV01 (Hyper-V, Windows Server 2025)</text>
    <rect class="s-ok" x="30" y="50" width="120" height="46" rx="6"/>
    <text class="s-small" x="90" y="70" text-anchor="middle">SRV-DC01</text>
    <text class="s-small" x="90" y="86" text-anchor="middle">accès VLAN 10</text>
    <rect class="s-ok" x="165" y="50" width="120" height="46" rx="6"/>
    <text class="s-small" x="225" y="70" text-anchor="middle">SRV-FIC01</text>
    <text class="s-small" x="225" y="86" text-anchor="middle">accès VLAN 10</text>
    <rect class="s-ok" x="300" y="50" width="120" height="46" rx="6"/>
    <text class="s-small" x="360" y="70" text-anchor="middle">SRV-SUP01</text>
    <text class="s-small" x="360" y="86" text-anchor="middle">accès VLAN 10</text>
    <rect class="s-warm" x="450" y="50" width="180" height="46" rx="6"/>
    <text class="s-small" x="540" y="70" text-anchor="middle">vEthernet (hôte)</text>
    <text class="s-small" x="540" y="86" text-anchor="middle">VLAN 99 : 10.10.99.10</text>
    <path class="s-line" d="M90 96 V130 M225 96 V130 M360 96 V130 M540 96 V130"/>
    <rect class="s-accent" x="30" y="130" width="600" height="40" rx="8"/>
    <text class="s-text" x="330" y="155" text-anchor="middle">Commutateur virtuel externe vSwitch-Externe (équipe SET)</text>
    <rect class="s-box" x="200" y="192" width="110" height="32" rx="6"/>
    <text class="s-small" x="255" y="212" text-anchor="middle">Carte 1</text>
    <rect class="s-box" x="350" y="192" width="110" height="32" rx="6"/>
    <text class="s-small" x="405" y="212" text-anchor="middle">Carte 2</text>
    <path class="s-line" d="M255 170 V192 M405 170 V192"/>
    <path class="s-line-accent" d="M255 224 V270 M405 224 V270"/>
    <rect class="s-box" x="150" y="270" width="360" height="40" rx="8"/>
    <text class="s-small" x="330" y="288" text-anchor="middle">SW-SIE-01 : deux ports trunk 802.1Q</text>
    <text class="s-small" x="330" y="303" text-anchor="middle">VLAN 10 et 99 étiquetés</text>
  </svg>
  <figcaption>Les VM et la carte d'administration de l'hôte partagent le même commutateur virtuel, mais dans des VLAN différents ; les étiquettes 802.1Q ne circulent que sur les liens entre l'hôte et le commutateur physique.</figcaption>
</figure>
<p>Deux règles de conception découlent de ce schéma. D'abord, <strong>tout VLAN utilisé par une VM doit être autorisé sur le trunk</strong> côté commutateur physique ; sinon, la VM est configurée correctement mais ne joint personne. Ensuite, <strong>l'administration de l'hyperviseur ne doit pas être accessible depuis le VLAN des utilisateurs</strong> : qui contrôle l'hôte contrôle toutes les VM (le durcissement est traité en m13-c02).</p>

<h3>Mise en œuvre sous Hyper-V</h3>
<p>Sur Windows Server 2025, on regroupe de préférence deux cartes physiques dans une équipe intégrée au commutateur (<em>Switch Embedded Teaming</em>, SET), pour survivre à la panne d'une carte ou d'un câble. Lorsque le commutateur est créé avec <code>-AllowManagementOS $true</code>, Windows crée pour lui-même une carte virtuelle d'administration qui porte le nom du commutateur ; il suffit ensuite de lui affecter le VLAN 99.</p>
<pre><code class="lang-powershell"># Commutateur externe en équipe SET sur deux cartes physiques (depuis la console de l'hôte)
New-VMSwitch -Name "vSwitch-Externe" -NetAdapterName "Ethernet 1", "Ethernet 2" &#96;
  -EnableEmbeddedTeaming $true -AllowManagementOS $true

# La carte virtuelle d'administration de l'hôte passe dans le VLAN 99
Set-VMNetworkAdapterVlan -ManagementOS -VMNetworkAdapterName "vSwitch-Externe" -Access -VlanId 99

# Chaque VM serveur en mode accès dans le VLAN 10
"SRV-DC01", "SRV-DC02", "SRV-FIC01", "SRV-SUP01" | ForEach-Object {
  Set-VMNetworkAdapterVlan -VMName $_ -Access -VlanId 10
}

# Une VM qui doit recevoir plusieurs VLAN étiquetés (routeur ou pare-feu virtuel)
Set-VMNetworkAdapterVlan -VMName "LAB-FW01" -Trunk -AllowedVlanIdList "10,20,99" -NativeVlanId 0

# Contrôle
Get-VMNetworkAdapterVlan -VMName "SRV-FIC01"</code></pre>
<pre class="terminal">PS C:&#92;&gt; Get-VMNetworkAdapterVlan -VMName "SRV-FIC01"

VMName    VMNetworkAdapterName Mode   VlanList
------    -------------------- ----   --------
SRV-FIC01 Carte réseau         Access 10</pre>
<p>Cette sortie est un exemple représentatif ; le nom de la carte dépend de la langue du système hôte (« Network Adapter » sur un système en anglais). L'adresse IP de l'hôte (<code>10.10.99.10/24</code>, passerelle <code>10.10.99.254</code>) se configure ensuite sur la carte « vEthernet (vSwitch-Externe) » comme sur n'importe quelle carte Windows.</p>
<div class="callout warn"><strong>Piège classique</strong><p>Passer la carte d'administration dans le VLAN 99 coupe immédiatement votre session de bureau à distance si vous êtes connecté par l'ancienne adresse, et vous ne la retrouverez que si le port du commutateur laisse bien passer le VLAN 99 étiqueté. Faites cette opération depuis la console physique ou une console hors bande (iDRAC, iLO), après avoir vérifié la configuration du trunk avec l'administrateur réseau.</p></div>

<h3>Un laboratoire avec accès internet sous Hyper-V</h3>
<p>Le commutateur privé isole totalement les VM ; le commutateur interne les relie à l'hôte seulement. Pour qu'un laboratoire isolé puisse tout de même télécharger ses mises à jour, on ajoute une traduction d'adresses sur l'hôte. Cette méthode fonctionne sur Windows 11 comme sur Windows Server, avec une plage stable, contrairement au commutateur par défaut (m11-c02).</p>
<pre><code class="lang-powershell"># Commutateur interne, adresse de l'hôte sur ce réseau, puis règle de NAT
New-VMSwitch -Name "NAT-Lab" -SwitchType Internal
New-NetIPAddress -InterfaceAlias "vEthernet (NAT-Lab)" -IPAddress 192.168.100.1 -PrefixLength 24
New-NetNat -Name "NAT-Lab" -InternalIPInterfaceAddressPrefix "192.168.100.0/24"</code></pre>
<p>Aucun serveur DHCP n'est fourni : les VM reçoivent une adresse fixe de la plage <code>192.168.100.0/24</code>, avec <code>192.168.100.1</code> comme passerelle. Windows ne gère en pratique qu'une seule règle <code>NetNat</code> par hôte ; vérifiez avec <code>Get-NetNat</code> qu'aucune autre n'existe déjà (Docker Desktop ou une ancienne configuration peuvent en avoir créé une).</p>

<h3>Mise en œuvre sous Proxmox VE</h3>
<p>Une fois le pont <code>vmbr0</code> rendu compatible VLAN (fichier présenté en m11-c03), le VLAN d'une VM se règle dans l'option <code>tag</code> de sa carte. Un pont sans carte physique forme un réseau isolé, l'équivalent du commutateur privé Hyper-V :</p>
<pre><code class="lang-text"># /etc/network/interfaces (extrait ajouté) : pont isolé pour le laboratoire
auto vmbr1
iface vmbr1 inet manual
        bridge-ports none
        bridge-stp off
        bridge-fd 0
#Réseau isolé LAB</code></pre>
<pre><code class="lang-bash"># Lire la configuration réseau actuelle de la VM 110 pour relever son adresse MAC
qm config 110 | grep ^net

# Placer la VM 110 dans le VLAN 10 en conservant sa MAC (valeur relevée ci-dessus)
qm set 110 --net0 virtio=BC:24:11:6A:2F:10,bridge=vmbr0,tag=10

# Ajouter à la VM 110 une seconde carte sur le réseau isolé
qm set 110 --net1 virtio,bridge=vmbr1</code></pre>
<p>Si l'on redéfinit <code>--net0</code> sans préciser l'adresse MAC, Proxmox en génère une nouvelle. Pour l'invité, c'est une nouvelle carte : sous Debian ou Windows, la configuration IP peut ne plus s'appliquer, et une réservation DHCP liée à l'ancienne MAC est perdue. Le plus sûr reste de modifier le VLAN dans l'interface web (onglet « Matériel » de la VM, carte réseau, champ « Étiquette VLAN »), qui conserve la MAC.</p>

<h2>3. Les modes réseau de VirtualBox</h2>
<p>VirtualBox est l'hyperviseur de type 2 utilisé pour les TP du parcours. Chaque carte d'une VM est réglée dans l'un des modes suivants, qu'il faut savoir choisir sans hésiter.</p>
<table>
  <thead><tr><th>Mode</th><th>VM vers hôte</th><th>Hôte vers VM</th><th>VM entre elles</th><th>VM vers réseau et internet</th><th>Réseau vers VM</th></tr></thead>
  <tbody>
    <tr><td>NAT</td><td>Oui</td><td>Redirection de port</td><td>Non</td><td>Oui</td><td>Redirection de port</td></tr>
    <tr><td>Réseau NAT</td><td>Oui</td><td>Redirection de port</td><td>Oui</td><td>Oui</td><td>Redirection de port</td></tr>
    <tr><td>Accès par pont (<em>bridged</em>)</td><td>Oui</td><td>Oui</td><td>Oui</td><td>Oui</td><td>Oui</td></tr>
    <tr><td>Réseau interne</td><td>Non</td><td>Non</td><td>Oui</td><td>Non</td><td>Non</td></tr>
    <tr><td>Réseau privé hôte (<em>host-only</em>)</td><td>Oui</td><td>Oui</td><td>Oui</td><td>Non</td><td>Non</td></tr>
  </tbody>
</table>
<ul>
  <li><strong>NAT</strong> (mode par défaut) : chaque VM est seule derrière son propre routeur NAT. La première carte reçoit <code>10.0.2.15</code>, la passerelle est <code>10.0.2.2</code> et le DNS relayé <code>10.0.2.3</code>. Deux VM en mode NAT ne se voient pas, même si elles ont la même adresse.</li>
  <li><strong>Réseau NAT</strong> : un réseau nommé, partagé par plusieurs VM, avec DHCP et sortie vers internet. C'est le bon choix pour un TP qui a besoin d'internet et de plusieurs VM qui communiquent.</li>
  <li><strong>Accès par pont</strong> : la VM apparaît sur le réseau physique comme un poste de plus et obtient une adresse du DHCP de l'entreprise. À éviter sur un réseau d'entreprise sans accord : un serveur DHCP ou DNS de TP peut perturber les vrais postes. Le pont fonctionne aussi souvent mal sur le Wi-Fi.</li>
  <li><strong>Réseau interne</strong> : un commutateur isolé, identifié par son nom. Toutes les VM dont une carte porte le même nom de réseau interne sont sur le même segment. C'est le réseau <code>LAB</code> du parcours, où l'on reproduit les adresses de Transports Durand sans risque de conflit avec le réseau réel.</li>
  <li><strong>Réseau privé hôte</strong> : les VM et l'hôte communiquent sur un réseau dédié (par défaut en <code>192.168.56.0/24</code>, l'hôte en <code>.1</code>), sans sortie vers l'extérieur. Pratique pour administrer les VM en SSH depuis l'hôte.</li>
</ul>
<pre><code class="lang-powershell"># Les commandes VBoxManage s'utilisent VM arrêtée, depuis PowerShell ou une invite de commandes ; l'installateur n'ajoute pas C:&#92;Program Files&#92;Oracle&#92;VirtualBox au PATH : ajoutez-le ou appelez VBoxManage.exe par son chemin complet
# Carte 1 de SRV-LNX01 sur le réseau interne LAB
VBoxManage modifyvm "SRV-LNX01" --nic1 intnet --intnet1 LAB

# Réseau NAT partagé pour les TP qui ont besoin d'internet
VBoxManage natnetwork add --netname NatLab --network "192.168.15.0/24" --enable --dhcp on
VBoxManage modifyvm "SRV-LNX01" --nic2 natnetwork --nat-network2 NatLab

# VM isolée en NAT simple : rediriger le port 2222 de l'hôte vers le SSH de la VM
VBoxManage modifyvm "DEB-TEST" --nic1 nat --natpf1 "ssh,tcp,,2222,,22"</code></pre>
<p>Avec la dernière règle, <code>ssh -p 2222 adm.dupont@127.0.0.1</code> depuis l'hôte ouvre une session sur la VM. Les noms d'options de <code>VBoxManage</code> ont été harmonisés avec des tirets dans VirtualBox 7 (<code>--nat-network2</code>) ; les anciennes formes restent en général acceptées, mais la commande <code>VBoxManage modifyvm --help</code> de votre version fait foi.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Pour un laboratoire complet, donnez à chaque serveur une carte sur le réseau interne <code>LAB</code> (adresses du référentiel, par exemple <code>10.10.10.30</code> pour <code>SRV-LNX01</code>) et, seulement le temps des mises à jour, une seconde carte en réseau NAT. Vous gardez un laboratoire fidèle à la production sans jamais exposer vos serveurs de test au réseau réel.</p></div>

<div class="callout cas"><strong>Cas réel</strong><p>Une agence d'une société de services installe un nouvel hôte Hyper-V et y migre trois VM par export et import. Le lendemain, deux VM répondent, la troisième, un serveur d'impression, est injoignable alors qu'elle a gardé son adresse IP. Le technicien vérifie l'invité (configuration correcte), puis le commutateur virtuel avec <code>Get-VMNetworkAdapterVlan</code> : la VM est bien en accès dans le VLAN 30. Sur le commutateur physique, le port trunk du nouvel hôte n'autorise que les VLAN 10 et 99, recopiés de l'ancien hôte, qui n'hébergeait pas ce serveur. L'ajout du VLAN 30 à la liste autorisée du trunk règle le problème en une ligne. Méthode à retenir : on remonte le chemin de la trame, de l'invité au commutateur virtuel, puis au commutateur physique (voir m15-c02).</p></div>

<h2>4. Les instantanés : fonctionnement et cycle de vie</h2>
<h3>La chaîne de disques de différenciation</h3>
<p>Quel que soit l'hyperviseur, un instantané repose sur le même mécanisme. Au moment de sa création, le disque virtuel est figé en lecture seule ; un nouveau fichier, le <strong>disque de différenciation</strong> (AVHDX sous Hyper-V, <code>-000001.vmdk</code> sous ESXi, état interne du fichier qcow2 ou instantané LVM-thin ou ZFS sous Proxmox), reçoit toutes les écritures suivantes. Chaque nouvel instantané ajoute un maillon à la chaîne. Pour lire un bloc, l'hyperviseur cherche d'abord dans le maillon le plus récent, puis remonte jusqu'au disque de base.</p>
<pre class="schema">
  Disque de base       Instantané 1           Instantané 2           État courant
  SRV-FIC01.vhdx  &lt;--  ..._A1B2.avhdx    &lt;--  ..._C3D4.avhdx    &lt;--  ..._E5F6.avhdx
  lecture seule        lecture seule          lecture seule          reçoit les écritures
  (lundi 18 h)         (mardi 18 h)           (mercredi 18 h)        (maintenant)

  Lecture d'un bloc : E5F6 ? sinon C3D4 ? sinon A1B2 ? sinon disque de base
  Suppression d'un instantané = FUSION de son contenu dans le maillon voisin
</pre>
<p>Ce mécanisme explique toutes les règles pratiques :</p>
<ul>
  <li><strong>Le disque de différenciation grossit sans cesse</strong> : chaque bloc modifié y est recopié. Sur un serveur de fichiers ou une base de données, il peut atteindre la taille du disque d'origine en quelques semaines et remplir le volume de l'hôte ; toutes les VM de ce volume s'arrêtent alors.</li>
  <li><strong>Les performances se dégradent</strong> avec la longueur de la chaîne, puisque chaque lecture peut parcourir plusieurs fichiers.</li>
  <li><strong>Supprimer un instantané ne supprime pas les modifications</strong> : l'hyperviseur fusionne le disque de différenciation dans son parent. Cette fusion lit et réécrit des gigaoctets, elle est longue et consomme des entrées/sorties ; sur une grosse VM, on la lance en dehors des heures de travail.</li>
  <li><strong>Restaurer un instantané</strong> abandonne tout ce qui a été écrit depuis : fichiers des utilisateurs, transactions, journaux.</li>
  <li><strong>Un instantané n'est pas une sauvegarde</strong> : il est inutilisable sans le disque de base, stocké au même endroit. La stratégie de sauvegarde est traitée en m12-c01.</li>
</ul>
<div class="callout warn"><strong>Danger</strong><p>Ne supprimez ni ne déplacez jamais à la main un fichier AVHDX ou <code>-00000x.vmdk</code> depuis l'explorateur ou le navigateur de banque de données : la chaîne serait rompue et la VM ne démarrerait plus, ou démarrerait sur un état ancien. On passe toujours par l'outil de l'hyperviseur (supprimer l'instantané, consolider les disques).</p></div>

<h3>Ce que l'instantané capture</h3>
<p>Un instantané peut contenir les disques seuls ou les disques et la mémoire vive. Avec la mémoire, la VM reprend exactement où elle en était, applications ouvertes, mais l'état est « en vol » : une base de données peut avoir des transactions à moitié écrites. Sans la mémoire, la cohérence dépend de l'agent invité : services d'intégration et VSS sous Hyper-V (point de contrôle de production, m11-c02), agent QEMU et gel du système de fichiers sous Proxmox, VMware Tools avec l'option <em>quiesce</em> sous ESXi. Pour un serveur, on vise toujours un instantané cohérent pour les applications.</p>

<h3>Le cycle de vie, plateforme par plateforme</h3>
<p>La bonne pratique est identique partout : <strong>un instantané a une raison, un nom explicite, un propriétaire et une durée de vie</strong> de quelques heures à trois jours. Les commandes Hyper-V ont été vues en m11-c02 ; voici leurs équivalents.</p>
<pre><code class="lang-bash"># Proxmox VE : instantané de la VM 110 avant intervention, avec l'état de la mémoire
qm snapshot 110 avant_maj_202611 --description "Avant mise à jour nginx, ticket 5210" --vmstate 1
qm listsnapshot 110
# Retour arrière si l'intervention échoue, puis suppression une fois l'intervention validée
qm rollback 110 avant_maj_202611
qm delsnapshot 110 avant_maj_202611</code></pre>
<pre><code class="lang-powershell"># VirtualBox (laboratoire) : prendre, lister et restaurer un instantané de SRV-LNX01
VBoxManage snapshot "SRV-LNX01" take "avant-tp-m11" --description "Etat propre avant le TP"
VBoxManage snapshot "SRV-LNX01" list
VBoxManage snapshot "SRV-LNX01" restore "avant-tp-m11"

# Hyper-V : repérer les points de contrôle de plus de 3 jours sur SRV-HV01
Get-VM -ComputerName "SRV-HV01" | Get-VMSnapshot |
  Where-Object { $_.CreationTime -lt (Get-Date).AddDays(-3) } |
  Select-Object VMName, Name, CreationTime</code></pre>
<p>Le nom d'un instantané Proxmox n'accepte que des lettres, des chiffres, le tiret et le tiret bas, et doit commencer par une lettre. Le script Hyper-V ci-dessus est typiquement planifié chaque matin, avec envoi du résultat par courriel ; la supervision (m14-c01) peut aussi surveiller l'espace libre des volumes de l'hôte, premier symptôme d'un instantané oublié.</p>

<h3>Les serveurs qu'on ne restaure pas</h3>
<p>Restaurer un instantané revient à remonter le temps pour <strong>une seule</strong> machine, alors que les autres continuent d'avancer. Pour un serveur autonome, c'est sans conséquence. Pour un serveur qui échange un état avec d'autres, c'est une source d'incohérences graves.</p>
<p>Le cas le plus connu est le <strong>contrôleur de domaine</strong>. Chaque modification de l'annuaire porte un numéro de séquence (USN) que les autres contrôleurs mémorisent pour savoir ce qu'ils ont déjà répliqué. Si l'on ramène <code>SRV-DC02</code> à l'état d'il y a une semaine sans qu'il le sache, il réutilise des numéros déjà vus par <code>SRV-DC01</code> : ses nouvelles modifications ne sont plus répliquées. C'est la <strong>restauration USN</strong> (<em>USN rollback</em>), qui conduit à des comptes et des mots de passe différents selon le contrôleur interrogé. Le contrôleur victime finit par détecter l'anomalie, suspend la réplication et signale l'événement 2095 dans le journal « Directory Service ».</p>
<p>Depuis Windows Server 2012, une protection existe : l'hyperviseur expose à la VM un identifiant de génération (<em>VM-GenerationID</em>) qui change lors d'une restauration d'instantané. Le contrôleur de domaine qui détecte ce changement se protège : il réinitialise son identité de réplication et abandonne son lot d'identifiants (RID) réservé, puis se resynchronise depuis ses partenaires. Hyper-V, ESXi et Proxmox VE (option <code>vmgenid</code> de la VM) fournissent cet identifiant. Mais cette protection ne fait pas de miracle : tout ce qui n'a été écrit que sur ce contrôleur depuis l'instantané est perdu, et si l'entreprise n'a qu'un seul contrôleur, c'est l'annuaire entier qui revient en arrière. La règle reste donc : <strong>on ne restaure pas un instantané de contrôleur de domaine</strong> ; on répare l'annuaire par les outils d'AD ou par une restauration de sauvegarde (m12-c04, m10-c07).</p>
<p>Le même raisonnement s'applique à d'autres serveurs :</p>
<ul>
  <li>un <strong>poste ou serveur membre du domaine</strong> restauré à un état ancien peut présenter un mot de passe de compte d'ordinateur périmé (il change par défaut tous les 30 jours) : la relation d'approbation est rompue et les ouvertures de session échouent (diagnostic en m10-c03) ;</li>
  <li>une <strong>application en plusieurs tiers</strong> (serveur web et base de données sur deux VM) : restaurer une seule des deux VM désynchronise l'ensemble ;</li>
  <li>une <strong>base de données répliquée</strong> ou un serveur de messagerie en grappe : chaque produit a sa procédure de restauration, qui n'est pas un retour d'instantané.</li>
</ul>
<div class="callout cas"><strong>Cas réel</strong><p>Dans un cabinet d'expertise comptable, un prestataire teste un correctif sur l'unique contrôleur de domaine, après un instantané pris trois semaines plus tôt « au cas où ». Le correctif pose problème ; il restaure l'instantané. Le serveur redémarre sans erreur, mais dès le lendemain, une dizaine d'utilisateurs ne peuvent plus ouvrir de session : leurs mots de passe, changés depuis trois semaines, ont disparu, et une vingtaine de postes ont perdu leur relation d'approbation avec le domaine. Il faut réinitialiser les mots de passe, rejoindre les postes au domaine et recréer deux comptes de nouveaux arrivants. Une sauvegarde de l'état du système (m12) et un second contrôleur de domaine auraient évité deux jours de perturbations. Chez Transports Durand, <code>SRV-DC01</code> et <code>SRV-DC02</code> sont exclus de toute procédure de retour d'instantané.</p></div>

<h2>5. Les modèles de VM</h2>
<h3>Pourquoi un modèle et pas une simple copie</h3>
<p>Installer un système, appliquer les mises à jour, régler les paramètres de base, installer l'agent invité et l'agent de supervision : cela représente une à deux heures par serveur. Un <strong>modèle</strong> (<em>template</em>) est une VM préparée une fois pour toutes, puis figée, à partir de laquelle on déploie autant de serveurs que nécessaire. Mais un modèle n'est pas une simple copie : un système installé contient des <strong>identifiants qui doivent être uniques</strong> sur le réseau. Les dupliquer tels quels provoque des pannes difficiles à diagnostiquer.</p>
<table>
  <thead><tr><th>Identifiant</th><th>Système</th><th>Conséquence d'un doublon</th></tr></thead>
  <tbody>
    <tr><td>Nom d'ordinateur</td><td>Windows et Linux</td><td>Conflit de nom, enregistrements DNS écrasés, jonction au domaine impossible</td></tr>
    <tr><td>SID de la machine</td><td>Windows</td><td>Problèmes de sécurité et d'outillage ; non pris en charge par Microsoft pour les machines jointes à un domaine</td></tr>
    <tr><td>Identifiant client WSUS ou Intune</td><td>Windows</td><td>Les clones apparaissent comme une seule machine dans la console de gestion des mises à jour</td></tr>
    <tr><td><code>/etc/machine-id</code></td><td>Linux</td><td>Même identifiant DHCP, donc parfois même adresse IP ; journaux mélangés</td></tr>
    <tr><td>Clés d'hôte SSH</td><td>Linux</td><td>Toutes les VM présentent la même empreinte : impossible de détecter une usurpation (m03-c06)</td></tr>
    <tr><td>Adresse IP fixe</td><td>Windows et Linux</td><td>Conflit d'adresse dès le démarrage du clone</td></tr>
  </tbody>
</table>
<p>Préparer un modèle consiste donc à <strong>généraliser</strong> le système : retirer ce qui est propre à une machine, pour que chaque clone se personnalise à son premier démarrage.</p>
<pre class="schema">
  1. Installer   2. Mettre à jour   3. Généraliser        4. Convertir en   5. Cloner puis
     le système     et configurer      sysprep (Windows)     modèle figé        personnaliser
                    la base            cloud-init clean                         (nom, IP, clés)
                                       (Linux)
     [ VM ] ------&gt; [ VM ] ----------&gt; [ VM éteinte ] -----&gt; [ MODÈLE ] -----&gt; [ SRV-... ] x N
                                                                ^
                                        mise à jour : on clone, on met à jour, on regénéralise
</pre>

<h3>Windows : sysprep</h3>
<p>L'outil <strong>sysprep</strong>, fourni avec Windows, généralise une installation : il supprime le SID de la machine, le nom, les journaux et les informations matérielles, puis éteint la VM. Au démarrage suivant, chaque clone repasse par l'expérience de première configuration (OOBE), où l'on choisit le nom et le mot de passe, ou bien lit ces réponses dans un fichier de réponses <code>unattend.xml</code> (m02-c01).</p>
<pre><code class="lang-powershell"># Dans la VM de référence, en administrateur, une fois tout installé et à jour
&amp; "$env:WINDIR&#92;System32&#92;Sysprep&#92;sysprep.exe" /generalize /oobe /shutdown /mode:vm</code></pre>
<ul>
  <li><code>/generalize</code> retire les identifiants uniques ; <code>/oobe</code> relance la configuration initiale au prochain démarrage ; <code>/shutdown</code> éteint la machine à la fin.</li>
  <li><code>/mode:vm</code> accélère le premier démarrage des clones en sautant la redétection du matériel ; il n'est valable que si les clones tournent sur le même hyperviseur et la même configuration virtuelle.</li>
  <li>Ne démarrez plus la VM de référence après sysprep : elle se personnaliserait et ne serait plus généralisée. Copiez d'abord son disque, ou convertissez-la en modèle.</li>
  <li>Sysprep échoue fréquemment sur Windows 11 lorsqu'une application du Microsoft Store a été mise à jour ou installée pour un seul utilisateur : le journal <code>C:&#92;Windows&#92;System32&#92;Sysprep&#92;Panther&#92;setupact.log</code> nomme le paquet en cause. Préparez le modèle hors ligne d'internet et avec un seul compte local.</li>
</ul>
<p>Hyper-V n'a pas d'objet « modèle » : on conserve le VHDX généralisé dans un dossier de référence (par exemple <code>D:&#92;Modeles&#92;WS2025-Std-2026-11.vhdx</code>, en lecture seule) et l'on crée chaque nouvelle VM avec une copie de ce disque. System Center Virtual Machine Manager ajoute une bibliothèque de modèles pour les grands parcs.</p>

<h3>Linux : machine-id, clés SSH et cloud-init</h3>
<p>Sous Linux, généraliser à la main consiste à vider <code>/etc/machine-id</code>, à supprimer les clés d'hôte SSH (à régénérer sur chaque clone) et à retirer toute adresse IP fixe. L'approche moderne délègue ce travail à <strong>cloud-init</strong>, l'outil standard d'initialisation des images Linux dans le cloud et sur Proxmox VE. Au premier démarrage, cloud-init lit une configuration fournie par l'hyperviseur (nom, utilisateur, clé SSH publique, adresse IP, serveurs DNS) et l'applique. Debian publie des images prêtes pour cloud-init (« genericcloud »), qui évitent même l'installation.</p>
<pre><code class="lang-bash"># Sur l'hôte Proxmox : modèle 9000 à partir de l'image cloud officielle de Debian 13
qm create 9000 --name tpl-debian13 --ostype l26 --cores 2 --memory 2048 &#92;
  --scsihw virtio-scsi-single --net0 virtio,bridge=vmbr0,tag=10 --agent enabled=1
qm set 9000 --scsi0 local-lvm:0,import-from=/root/debian-13-genericcloud-amd64.qcow2
qm set 9000 --ide2 local-lvm:cloudinit --boot order=scsi0 --serial0 socket --vga serial0
qm template 9000

# Déployer SRV-WEB02 : clone complet, puis personnalisation cloud-init
qm clone 9000 111 --name SRV-WEB02 --full
qm set 111 --ciuser adm.dupont --sshkeys /root/cles/adm.dupont.pub &#92;
  --ipconfig0 ip=10.10.10.61/24,gw=10.10.10.254 &#92;
  --nameserver 10.10.10.10 --searchdomain ad.durand-transports.example
qm resize 111 scsi0 +30G
qm start 111</code></pre>
<p>L'image cloud ne contient ni mot de passe ni clé : l'accès se fait par la clé SSH injectée (m03-c06). Le nom exact du fichier image dépend de la version publiée sur le site de Debian ; vérifiez-le, ainsi que sa somme de contrôle, avant l'import. Si vous partez au contraire d'une VM installée à la main, généralisez-la avant <code>qm template</code> :</p>
<pre><code class="lang-bash"># Dans la VM de référence, juste avant de l'éteindre pour en faire un modèle
sudo cloud-init clean --logs          # si cloud-init est installé : il se réexécutera au prochain démarrage
sudo truncate -s 0 /etc/machine-id    # identifiant régénéré au démarrage
sudo rm -f /etc/ssh/ssh_host_*        # clés d'hôte : recréées par cloud-init au premier démarrage du clone
sudo poweroff</code></pre>
<p>Sur Debian, les clés d'hôte SSH supprimées ne sont recréées automatiquement que si cloud-init est présent ; sans lui, exécutez <code>sudo dpkg-reconfigure openssh-server</code> sur chaque clone. L'outil <code>virt-sysprep</code> (paquet <code>guestfs-tools</code>) automatise ces opérations sur un disque éteint.</p>

<div class="callout cas"><strong>Cas réel</strong><p>Une entreprise de distribution déploie six VM Ubuntu Server 24.04 en clonant une VM existante, sans généralisation. Les six serveurs démarrent, mais deux d'entre eux obtiennent la même adresse IP du serveur DHCP, et les autres changent d'adresse au fil des redémarrages. La cause : Ubuntu utilise systemd-networkd, qui calcule son identifiant client DHCP à partir de <code>/etc/machine-id</code>, identique sur toutes les copies ; le serveur DHCP croit voir une seule machine. Vider <code>/etc/machine-id</code>, redémarrer et libérer les anciens baux règle le problème. Depuis, l'équipe ne déploie plus qu'à partir d'un modèle cloud-init.</p></div>

<h2>6. Clones complets et clones liés</h2>
<p>Un <strong>clone complet</strong> (<em>full clone</em>) est une copie intégrale des disques : il est indépendant du modèle, qu'on peut modifier ou supprimer ensuite. Un <strong>clone lié</strong> (<em>linked clone</em>) ne copie rien : il crée un disque de différenciation au-dessus du disque du modèle, exactement comme un instantané. Il est prêt en une seconde et n'occupe que l'espace de ses modifications, mais il dépend définitivement du modèle.</p>
<table>
  <thead><tr><th>Critère</th><th>Clone complet</th><th>Clone lié</th></tr></thead>
  <tbody>
    <tr><td>Temps de création</td><td>Durée de la copie (minutes)</td><td>Quelques secondes</td></tr>
    <tr><td>Espace disque</td><td>Taille complète du disque</td><td>Seulement les blocs modifiés</td></tr>
    <tr><td>Dépendance</td><td>Aucune</td><td>Le modèle ne doit être ni supprimé, ni modifié, ni déplacé</td></tr>
    <tr><td>Performances</td><td>Normales</td><td>Lectures partagées sur le disque du modèle</td></tr>
    <tr><td>Usage</td><td>Serveurs de production</td><td>Laboratoires, formations, postes jetables</td></tr>
  </tbody>
</table>
<pre><code class="lang-bash"># Proxmox VE : un clone lié n'est possible qu'à partir d'un modèle, sur un stockage qui le permet (LVM-thin, ZFS, qcow2)
qm clone 9000 150 --name LAB-LNX01</code></pre>
<pre><code class="lang-powershell"># VirtualBox : clone lié de SRV-LNX01 à partir d'un instantané existant ; de nouvelles adresses MAC sont générées
VBoxManage clonevm "SRV-LNX01" --snapshot "avant-tp-m11" --name "LAB-LNX02" --options=Link --register

# Hyper-V : l'équivalent manuel est un disque de différenciation au-dessus du VHDX généralisé
New-VHD -Path "D:&#92;Hyper-V&#92;LAB-W11&#92;LAB-W11.vhdx" -ParentPath "D:&#92;Modeles&#92;W11-Ent-2026-11.vhdx" -Differencing</code></pre>
<p>Sous Proxmox, <code>qm clone</code> sans <code>--full</code> produit un clone lié lorsqu'il part d'un modèle ; avec <code>--full</code>, un clone complet. Un modèle dont dépendent des clones liés ne peut plus être supprimé : c'est une protection, pas un dysfonctionnement. Sous Hyper-V, le VHDX parent doit être protégé en lecture seule : le modifier corromprait tous les disques enfants.</p>
<div class="callout info"><strong>À savoir</strong><p>Un modèle vieillit. Six mois après sa création, chaque clone devra télécharger des centaines de mégaoctets de mises à jour à son premier démarrage. Planifiez une mise à jour trimestrielle des modèles (cloner le modèle, mettre à jour, regénéraliser, reconvertir) et datez-les dans leur nom, par exemple <code>tpl-debian13-2026-11</code>.</p></div>

<h2>Conclusion</h2>
<p>Le réseau virtuel n'est qu'un prolongement du réseau physique : les mêmes VLAN, les mêmes trunks, les mêmes règles de séparation de l'administration, avec un commutateur de plus dans le chemin. Les instantanés sont un outil de confort pour une intervention courte, avec une durée de vie de quelques jours, jamais une sauvegarde, et jamais pour un contrôleur de domaine. Les modèles, enfin, transforment l'installation d'un serveur en un déploiement reproductible, à condition de généraliser ce qui doit rester unique. Le chapitre suivant (m11-c05) change d'échelle : au lieu de virtualiser une machine entière, on isole une simple application dans un conteneur.</p>
`,
  resume: [
    "Une VM se branche par sa carte virtuelle sur un commutateur virtuel de niveau 2, relié au réseau physique par des liaisons montantes.",
    "En production, l'hôte est relié à un port trunk ; chaque carte de VM est en mode accès sur son VLAN et l'administration de l'hôte est dans un VLAN dédié (99 chez Transports Durand).",
    "Tout VLAN utilisé par une VM doit être autorisé sur le trunk du commutateur physique.",
    "Hyper-V : Set-VMNetworkAdapterVlan règle le VLAN des VM et de la carte d'administration ; New-NetNat ajoute un NAT sur un commutateur interne.",
    "Proxmox VE : option tag= de la carte, pont sans port physique pour un réseau isolé ; redéfinir net0 sans MAC en génère une nouvelle.",
    "VirtualBox : NAT (VM seule), réseau NAT (plusieurs VM et internet), pont (VM sur le réseau réel), réseau interne (LAB isolé), réseau privé hôte (VM et hôte).",
    "Un instantané fige le disque et dirige les écritures vers un disque de différenciation qui grossit sans cesse ; le supprimer déclenche une fusion.",
    "Un instantané a une raison, un nom, un propriétaire et une durée de vie de quelques jours ; ce n'est jamais une sauvegarde.",
    "On ne restaure pas l'instantané d'un contrôleur de domaine : risque de restauration USN ; VM-GenerationID limite les dégâts sans empêcher la perte de données.",
    "Un modèle doit être généralisé : sysprep /generalize sous Windows ; machine-id, clés SSH et cloud-init sous Linux.",
    "Un clone complet est indépendant ; un clone lié est instantané et économe mais dépend définitivement de son modèle."
  ],
  glossaire: [
    { terme: "Carte réseau virtuelle (vNIC)", definition: "Interface réseau d'une VM, avec sa propre adresse MAC, branchée sur un commutateur virtuel." },
    { terme: "Commutateur virtuel", definition: "Commutateur de niveau 2 réalisé en logiciel par l'hyperviseur, qui relie les VM entre elles et au réseau physique." },
    { terme: "Liaison montante (uplink)", definition: "Carte physique de l'hôte qui relie un commutateur virtuel au réseau de l'entreprise." },
    { terme: "SET", definition: "Switch Embedded Teaming : équipe de cartes physiques intégrée au commutateur virtuel Hyper-V, pour la redondance et la répartition de charge." },
    { terme: "Pont compatible VLAN", definition: "Pont Linux de Proxmox VE (option bridge-vlan-aware) qui étiquette ou désétiquette les trames selon le VLAN de chaque carte de VM." },
    { terme: "Réseau interne VirtualBox", definition: "Segment réseau isolé, identifié par un nom, partagé par toutes les VM dont une carte porte ce nom ; sans accès à l'hôte ni à internet." },
    { terme: "Réseau NAT VirtualBox", definition: "Réseau nommé partagé par plusieurs VM, avec DHCP et sortie vers internet par traduction d'adresses." },
    { terme: "Instantané (snapshot)", definition: "État figé d'une VM à un instant donné, auquel on peut revenir ; appelé point de contrôle sous Hyper-V." },
    { terme: "Disque de différenciation", definition: "Fichier qui reçoit les écritures faites après un instantané ou dans un clone lié, au-dessus d'un disque parent en lecture seule." },
    { terme: "Fusion (merge)", definition: "Intégration du contenu d'un disque de différenciation dans son parent, déclenchée par la suppression d'un instantané." },
    { terme: "Restauration USN", definition: "USN rollback : incohérence de réplication causée par le retour en arrière d'un contrôleur de domaine sans procédure prévue." },
    { terme: "VM-GenerationID", definition: "Identifiant fourni par l'hyperviseur, modifié lors d'une restauration d'instantané, qui permet à un contrôleur de domaine récent de se protéger." },
    { terme: "Modèle (template)", definition: "VM généralisée et figée, servant de base au déploiement rapide de nouveaux serveurs." },
    { terme: "Sysprep", definition: "Outil Windows qui généralise une installation (SID, nom, matériel) avant sa duplication." },
    { terme: "cloud-init", definition: "Outil d'initialisation des images Linux qui applique au premier démarrage le nom, l'utilisateur, la clé SSH et la configuration réseau fournis par la plateforme." },
    { terme: "machine-id", definition: "Identifiant unique d'un système Linux stocké dans /etc/machine-id, utilisé notamment par systemd et pour l'identifiant client DHCP." },
    { terme: "Clone lié", definition: "Copie d'une VM qui partage le disque du modèle et n'enregistre que ses propres modifications." },
    { terme: "Clone complet", definition: "Copie intégrale et indépendante des disques d'une VM ou d'un modèle." }
  ],
  videos: [
    { type: "recherche", titre: "Hyper-V VLAN Set-VMNetworkAdapterVlan commutateur virtuel", detail: "Démonstration du réglage des VLAN sur les cartes des VM et de l'hôte." },
    { type: "recherche", titre: "VirtualBox modes réseau NAT pont réseau interne explication", detail: "Comparaison visuelle des modes réseau de VirtualBox pour monter un laboratoire." },
    { type: "recherche", titre: "Proxmox template cloud-init Debian tutoriel", detail: "Création d'un modèle cloud-init et déploiement de clones sous Proxmox VE." },
    { type: "recherche", titre: "sysprep generalize créer image master Windows", detail: "Généralisation d'une installation Windows avant duplication." },
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels francophones sur Hyper-V, Proxmox et VirtualBox : rechercher les articles et vidéos sur les points de contrôle et les modèles." },
    { type: "chaine", titre: "Xavki", detail: "Formations Linux et virtualisation en français, dont Proxmox et cloud-init." }
  ]
});

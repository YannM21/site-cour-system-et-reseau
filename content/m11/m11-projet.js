COURSE.registerProjet({
  module: "m11",
  titre: "Construire le laboratoire virtuel du parcours",
  duree: "8 h",
  contexte: `
<p>Transports Durand recrute un technicien en alternance. Pour sa formation, et pour tester sans risque les évolutions de la production (mises à jour, GPO, nouvelle version de l'application de tournées), le responsable informatique veut un <strong>laboratoire virtuel</strong> qui reproduise le cœur du système d'information sur un simple PC. Il vous confie la mission suivante :</p>
<blockquote><p>« Je veux sur un PC de formation un laboratoire fidèle à la production : le contrôleur de domaine SRV-DC01, le serveur Linux SRV-LNX01 avec l'application web, et un poste Windows 11 du siège dans son propre réseau, avec un routeur entre les deux réseaux et un accès Internet pour les mises à jour. Rien ne doit toucher le réseau de l'entreprise. Je veux pouvoir remettre le laboratoire dans un état propre en cinq minutes, produire un nouveau serveur Linux en dix minutes, et savoir exactement ce que ce laboratoire consomme sur un PC de 16 Go, et ce qu'on y gagnerait avec 32 Go. »</p></blockquote>

<h3>L'architecture demandée</h3>
<pre class="schema">
                     PC de formation (Windows 11, VirtualBox 7)
  +------------------------------------------------------------------------------+
  |                                                                              |
  |   Réseau interne LAB (10.10.10.0/24)          Réseau interne LAB-USERS       |
  |   « VLAN 10 SERVEURS »                        (10.10.20.0/24)                |
  |                                               « VLAN 20 UTILISATEURS »       |
  |   SRV-DC01   10.10.10.10  (AD DS, DNS)                                       |
  |   SRV-LNX01  10.10.10.30  (nginx)             PC-SIE-012  10.10.20.117       |
  |        |                                            |                        |
  |        +---- enp0s8 10.10.10.254                    |                        |
  |                  RT-LAB01 (Debian 13) enp0s9 10.10.20.254 ----+              |
  |                  enp0s3 : carte NAT VirtualBox (adresse DHCP 10.0.2.15)      |
  |                         |  routage + traduction d'adresses (nftables)        |
  +-------------------------|----------------------------------------------------+
                            v
                  réseau du PC, puis Internet
</pre>
<p>Les deux réseaux internes jouent le rôle des VLAN 10 et 20 du siège ; RT-LAB01 joue le rôle de passerelle des deux réseaux (les <code>.254</code> du référentiel) et de sortie Internet. Simplifications de laboratoire, à rappeler dans votre dossier :</p>
<ul>
  <li>pas de VLAN étiquetés : chaque « VLAN » est un réseau interne VirtualBox distinct ;</li>
  <li>pas de serveur DHCP : PC-SIE-012 reçoit en adresse fixe 10.10.20.117, l'adresse que lui attribue habituellement le bail DHCP en production ;</li>
  <li>RT-LAB01 route et traduit les adresses sans filtrage ; le filtrage à états relève de m13-c03 ;</li>
  <li>la construction peut se faire de manière équivalente sous Hyper-V (commutateurs privés LAB et LAB-USERS, carte Internet du routeur sur un commutateur interne avec NetNat) : le corrigé indique les correspondances.</li>
</ul>

<h3>Les VM</h3>
<table>
  <thead><tr><th>VM</th><th>Système</th><th>Réseaux</th><th>Adresse, passerelle, DNS</th><th>Rôle</th></tr></thead>
  <tbody>
    <tr><td>TPL-DEB13</td><td>Debian 13</td><td>NAT (préparation)</td><td>DHCP</td><td>Modèle Debian généralisé, jamais démarré après généralisation</td></tr>
    <tr><td>RT-LAB01</td><td>Debian 13 (clone du modèle)</td><td>NAT, LAB, LAB-USERS</td><td>10.0.2.15 (DHCP), 10.10.10.254, 10.10.20.254</td><td>Routeur et NAT</td></tr>
    <tr><td>SRV-DC01</td><td>Windows Server 2025 (évaluation)</td><td>LAB</td><td>10.10.10.10/24, 10.10.10.254, DNS 127.0.0.1</td><td>AD DS et DNS de <code>ad.durand-transports.example</code></td></tr>
    <tr><td>SRV-LNX01</td><td>Debian 13 (clone du modèle)</td><td>LAB</td><td>10.10.10.30/24, 10.10.10.254, DNS 10.10.10.10</td><td>Application web (nginx)</td></tr>
    <tr><td>PC-SIE-012</td><td>Windows 11 Entreprise (évaluation)</td><td>LAB-USERS</td><td>10.10.20.117/24, 10.10.20.254, DNS 10.10.10.10</td><td>Poste du siège joint au domaine</td></tr>
  </tbody>
</table>`,
  cahierDesCharges: [
    "Construire le laboratoire sous VirtualBox 7 (ou de manière équivalente sous Hyper-V) avec les noms, réseaux et adresses imposés ; aucune carte en accès par pont.",
    "Dimensionner chaque VM (vCPU, mémoire, disque déclaré) pour un PC de 16 Go, puis proposer la variante pour 32 Go ; justifier la marge laissée au système hôte et estimer l'espace disque réellement occupé.",
    "Utiliser des disques à provisionnement dynamique et le prouver par un relevé taille déclarée et taille réelle.",
    "Créer un modèle Debian 13 généralisé (machine-id vidé, clés d'hôte SSH supprimées, aucune adresse fixe) et en déployer RT-LAB01 et SRV-LNX01 par clones complets, chacun personnalisé (nom, adresse, clés SSH, machine-id).",
    "Faire de RT-LAB01 la passerelle des deux réseaux internes et leur sortie Internet : routage IPv4 activé de façon persistante, traduction d'adresses nftables vers la carte NAT.",
    "Installer SRV-DC01 en contrôleur de domaine de la forêt ad.durand-transports.example (NetBIOS DURAND), avec un redirecteur DNS pour la résolution des noms Internet et un enregistrement pour srv-lnx01.",
    "Installer nginx sur SRV-LNX01 et le rendre joignable par son nom depuis le poste.",
    "Créer PC-SIE-012 (Windows 11, démarrage sécurisé et TPM 2.0), le placer dans LAB-USERS et le joindre au domaine avec le compte adm.dupont.",
    "Prendre des instantanés nommés et datés de l'ensemble du laboratoire validé, prouver la remise en état en moins de cinq minutes, et documenter les règles d'usage (contrôleur de domaine compris).",
    "Dérouler une recette complète : routage entre les deux réseaux, résolution de noms, accès web, accès Internet, isolation vis-à-vis du réseau du PC."
  ],
  livrables: [
    "Le tableau de dimensionnement 16 Go et 32 Go (mémoire, vCPU, disques déclarés et occupés) avec le calcul de la marge de l'hôte",
    "Les commandes VBoxManage (ou PowerShell Hyper-V) de création des réseaux, des cartes, des clones et des instantanés",
    "Les fichiers de configuration de RT-LAB01 (/etc/network/interfaces, fichier sysctl, /etc/nftables.conf) et de SRV-LNX01",
    "Les commandes PowerShell de configuration de SRV-DC01 et de PC-SIE-012",
    "La matrice de recette (source, destination, test, résultat attendu, résultat obtenu) avec les captures des sorties",
    "La fiche d'exploitation du laboratoire : démarrage et arrêt dans le bon ordre, remise en état, déploiement d'un nouveau serveur, règles des instantanés"
  ],
  etapes: [
    { titre: "Dimensionner avant de créer", html: `
<p>Relevez la mémoire, le nombre de processeurs logiques et l'espace disque libre du PC. Construisez le tableau de dimensionnement pour 16 Go puis pour 32 Go : vCPU, mémoire et disque déclaré de chaque VM, total de la mémoire des VM allumées simultanément, marge restant au système hôte, espace disque estimé après installation, instantanés compris. Appuyez-vous sur la règle prudente de m11-c01 : en dehors d'un laboratoire jetable, pas de surallocation de la mémoire.</p>` },
    { titre: "Créer les réseaux et le modèle Debian", html: `
<p>Les réseaux internes VirtualBox n'ont pas besoin d'être créés à part : ils existent dès qu'une carte porte leur nom. Installez TPL-DEB13 (Debian 13 minimal, serveur SSH, utilitaires usuels) sur une carte NAT, mettez-le à jour, créez le compte adm.dupont, puis généralisez-le selon m11-c04 et éteignez-le. Ne le redémarrez plus.</p>` },
    { titre: "Déployer et configurer RT-LAB01", html: `
<p>Créez RT-LAB01 par clone complet du modèle, donnez-lui trois cartes (NAT, LAB, LAB-USERS), personnalisez-le (nom, clés SSH), configurez les adresses, le routage IPv4 persistant et la traduction d'adresses nftables. Vérifiez <code>ip -br address</code>, <code>ip route</code>, <code>sysctl net.ipv4.ip_forward</code> et <code>nft list ruleset</code>.</p>` },
    { titre: "Déployer SRV-LNX01", html: `
<p>Clone complet du modèle, carte unique sur LAB, personnalisation, adresse 10.10.10.30/24 et passerelle 10.10.10.254. Installez nginx : l'accès Internet passe désormais par RT-LAB01. Vérifiez avec <code>ip route</code> et <code>apt update</code>, puis remplacez la page d'accueil par une page « Suivi des tournées - laboratoire ».</p>` },
    { titre: "Installer le contrôleur de domaine SRV-DC01", html: `
<p>Créez la VM (Windows Server 2025 en évaluation, avec ou sans expérience de bureau), carte sur LAB, puis : nom, adresse fixe, DNS sur lui-même, rôle AD DS et promotion en nouvelle forêt (m10-c03). Ajoutez un redirecteur DNS vers le résolveur de votre réseau, un enregistrement A pour <code>srv-lnx01</code>, et le compte adm.dupont dans le groupe des administrateurs du domaine (m10-c04). Basculez ensuite SRV-LNX01 sur le DNS 10.10.10.10.</p>` },
    { titre: "Créer et joindre PC-SIE-012", html: `
<p>Créez la VM Windows 11 (micrologiciel EFI, démarrage sécurisé, TPM 2.0 : VirtualBox 7 les propose pour le type Windows 11), carte sur LAB-USERS, installez Windows 11 Entreprise en évaluation, configurez l'adresse 10.10.20.117/24, la passerelle 10.10.20.254 et le DNS 10.10.10.10, puis joignez-le au domaine en le renommant PC-SIE-012. Ouvrez une session avec <code>DURAND&#92;j.martin</code> après avoir créé ce compte sur SRV-DC01.</p>` },
    { titre: "Dérouler la recette", html: `
<p>Testez, depuis chaque machine, chaque flux de la matrice : routage entre les réseaux, résolution de noms internes et externes, accès web à SRV-LNX01 par son nom, accès Internet, et isolation (le PC hôte ne doit pas joindre 10.10.10.30). Pour chaque échec, remontez le chemin : configuration de l'invité, réseau de la carte, routeur, DNS, pare-feu de l'invité.</p>` },
    { titre: "Figer, prouver la remise en état et documenter", html: `
<p>Arrêtez proprement toutes les VM, prenez un instantané nommé et daté de chacune, puis simulez une erreur (suppression d'un utilisateur, page web cassée) et chronométrez la remise en état de l'ensemble. Déployez un serveur supplémentaire LAB-LNX02 à partir du modèle et chronométrez-le. Rédigez la fiche d'exploitation et rassemblez les livrables.</p>` }
  ],
  corrige: `
<h3>1. Dimensionnement</h3>
<table>
  <thead><tr><th>VM</th><th>vCPU</th><th>Mémoire (PC 16 Go)</th><th>Mémoire (PC 32 Go)</th><th>Disque déclaré</th><th>Occupé après installation (ordre de grandeur)</th></tr></thead>
  <tbody>
    <tr><td>RT-LAB01</td><td>1</td><td>1 Go</td><td>1 Go</td><td>8 Go</td><td>2 Go</td></tr>
    <tr><td>SRV-DC01</td><td>2</td><td>3 Go</td><td>4 Go</td><td>60 Go</td><td>15 Go</td></tr>
    <tr><td>SRV-LNX01</td><td>1</td><td>1 Go</td><td>2 Go</td><td>20 Go</td><td>3 Go</td></tr>
    <tr><td>PC-SIE-012</td><td>2</td><td>4 Go</td><td>6 Go</td><td>64 Go</td><td>25 Go</td></tr>
    <tr><td><strong>Total</strong></td><td>6</td><td><strong>9 Go</strong></td><td><strong>13 Go</strong></td><td>152 Go</td><td>45 Go</td></tr>
  </tbody>
</table>
<ul>
  <li><strong>PC de 16 Go</strong> : 16 − 9 = <strong>7 Go</strong> pour Windows 11, VirtualBox et le navigateur de l'hôte, soit une marge confortable au-dessus des 4 Go que l'on réserve au minimum. La mémoire n'est pas surallouée. Le modèle TPL-DEB13 reste éteint et ne consomme rien.</li>
  <li><strong>PC de 32 Go</strong> : les VM existantes reçoivent plus de mémoire (13 Go au total) et il reste 19 Go ; on peut ajouter SRV-DC02 (4 Go) et SRV-DOCK01 (2 Go) pour les modules suivants : 13 + 4 + 2 = 19 Go, marge de 13 Go pour l'hôte.</li>
  <li><strong>Processeur</strong> : 6 vCPU sur un PC de 8 processeurs logiques ou plus, sans difficulté ; on évite de donner à une VM autant de vCPU que l'hôte a de cœurs (m11-c01).</li>
  <li><strong>Disque</strong> : 152 Go déclarés, environ 45 Go occupés après installation. Il faut ajouter le modèle (environ 2 Go), les instantanés (quelques Go chacun, davantage après des mises à jour Windows) et un clone supplémentaire : prévoir <strong>au moins 100 Go libres</strong> sur un SSD. Les tailles déclarées respectent les minimums des systèmes (64 Go pour Windows 11). Le relevé « taille virtuelle / taille réelle » du gestionnaire de médias virtuels de VirtualBox, ou la taille des fichiers <code>.vdi</code>, prouve le provisionnement dynamique.</li>
</ul>
<p>Les occupations sont des ordres de grandeur, à remplacer dans le dossier par les valeurs mesurées.</p>

<h3>2. Modèle Debian et clones</h3>
<pre><code class="lang-bash"># Dans TPL-DEB13, une fois installé, à jour, avec le compte adm.dupont
sudo apt install -y openssh-server
sudo truncate -s 0 /etc/machine-id
sudo rm -f /etc/ssh/ssh_host_*
sudo poweroff</code></pre>
<pre><code class="lang-powershell"># Sur le PC : clones complets (mode par défaut de clonevm), nouvelles adresses MAC générées
VBoxManage clonevm "TPL-DEB13" --name "RT-LAB01" --register
VBoxManage clonevm "TPL-DEB13" --name "SRV-LNX01" --register

# Cartes réseau (VM arrêtées)
VBoxManage modifyvm "RT-LAB01" --nic1 nat --nic2 intnet --intnet2 LAB --nic3 intnet --intnet3 LAB-USERS
VBoxManage modifyvm "SRV-LNX01" --nic1 intnet --intnet1 LAB
VBoxManage modifyvm "SRV-DC01" --nic1 intnet --intnet1 LAB
VBoxManage modifyvm "PC-SIE-012" --nic1 intnet --intnet1 LAB-USERS</code></pre>
<p>Sur chaque clone Debian, au premier démarrage (console de la VM) : <code>sudo hostnamectl set-hostname rt-lab01</code> (ou <code>srv-lnx01</code>), <code>sudo dpkg-reconfigure openssh-server</code> pour créer des clés d'hôte propres, puis vérification que <code>cat /etc/machine-id</code> diffère d'un clone à l'autre (il a été régénéré au démarrage). Sans cloud-init, la recréation des clés est manuelle : c'est l'oubli le plus fréquent. Le modèle n'est plus jamais démarré ; pour le mettre à jour, on le clone, on met à jour le clone, on le regénéralise et il devient le nouveau modèle, daté (<code>TPL-DEB13-2026-11</code>).</p>
<p><strong>Variante Windows</strong> : un modèle Windows Server 2025 se prépare de la même façon avec <code>sysprep /generalize /oobe /shutdown</code> ; ici, une seule VM Windows Server étant nécessaire, une installation directe est acceptable, à condition de le justifier.</p>

<h3>3. RT-LAB01, routeur et NAT</h3>
<pre><code class="lang-text"># /etc/network/interfaces (cartes à vérifier avec ip -br link : en général enp0s3, enp0s8, enp0s9)
auto lo
iface lo inet loopback

auto enp0s3
iface enp0s3 inet dhcp

auto enp0s8
iface enp0s8 inet static
    address 10.10.10.254/24

auto enp0s9
iface enp0s9 inet static
    address 10.10.20.254/24</code></pre>
<pre><code class="lang-bash"># Routage IPv4 persistant
echo "net.ipv4.ip_forward = 1" | sudo tee /etc/sysctl.d/99-routage.conf
sudo sysctl --system
sysctl net.ipv4.ip_forward</code></pre>
<pre><code class="lang-text">#!/usr/sbin/nft -f
# /etc/nftables.conf : traduction des adresses des deux réseaux internes vers la carte NAT
flush ruleset

table ip nat {
    chain postrouting {
        type nat hook postrouting priority srcnat; policy accept;
        oifname "enp0s3" masquerade
    }
}</code></pre>
<pre><code class="lang-bash">sudo systemctl enable --now nftables
sudo systemctl restart networking
sudo nft list ruleset
ip route</code></pre>
<ul>
  <li>Seule <code>enp0s3</code> reçoit une passerelle (par DHCP, 10.0.2.2) : le routeur a une seule route par défaut, vers la carte NAT. Les deux réseaux internes lui sont directement connectés.</li>
  <li>Le routage du noyau est désactivé par défaut sur Debian (m06-c05) : sans <code>ip_forward</code>, les paquets entre LAB et LAB-USERS sont jetés.</li>
  <li>Le <code>masquerade</code> traduit les adresses 10.10.x.x vers l'adresse de <code>enp0s3</code>, que le NAT de VirtualBox traduit à son tour vers l'adresse du PC : double traduction, sans conséquence pour un laboratoire. Le trafic entre LAB et LAB-USERS, qui ne sort pas par <code>enp0s3</code>, n'est pas traduit : le poste voit la vraie adresse des serveurs.</li>
  <li>Aucun filtrage : en production, ce rôle serait tenu par FW-SIE-01 avec une politique à états (m13-c03).</li>
</ul>
<p><strong>Équivalent Hyper-V</strong> : <code>New-VMSwitch -Name "LAB" -SwitchType Private</code>, de même pour LAB-USERS, et pour la carte Internet du routeur un commutateur interne <code>NAT-Lab</code> avec <code>New-NetNat</code> (m11-c04) ; la carte externe du routeur prend alors une adresse fixe 192.168.100.2/24, passerelle 192.168.100.1, au lieu du DHCP.</p>

<h3>4. SRV-LNX01</h3>
<pre><code class="lang-text"># /etc/network/interfaces (extrait)
auto enp0s3
iface enp0s3 inet static
    address 10.10.10.30/24
    gateway 10.10.10.254</code></pre>
<pre><code class="lang-bash">sudo systemctl restart networking
ip route
sudo apt update
sudo apt install -y nginx
echo "Suivi des tournées - laboratoire" | sudo tee /var/www/html/index.html
# Une fois SRV-DC01 en service : /etc/resolv.conf
#   nameserver 10.10.10.10
#   search ad.durand-transports.example</code></pre>
<p>Tant que SRV-DC01 n'existe pas, SRV-LNX01 utilise temporairement le résolveur de votre réseau dans <code>/etc/resolv.conf</code> pour installer nginx.</p>

<h3>5. SRV-DC01</h3>
<pre><code class="lang-powershell">Rename-Computer -NewName "SRV-DC01" -Restart

# Après le redémarrage
New-NetIPAddress -InterfaceAlias "Ethernet" -IPAddress 10.10.10.10 -PrefixLength 24 -DefaultGateway 10.10.10.254
Set-DnsClientServerAddress -InterfaceAlias "Ethernet" -ServerAddresses 127.0.0.1
Install-WindowsFeature AD-Domain-Services -IncludeManagementTools
Install-ADDSForest -DomainName "ad.durand-transports.example" -DomainNetbiosName "DURAND" -InstallDns

# Après la promotion et le redémarrage
$resolveur = "192.168.1.1"   # résolveur de votre réseau (box), à adapter
Add-DnsServerForwarder -IPAddress $resolveur
Add-DnsServerResourceRecordA -ZoneName "ad.durand-transports.example" -Name "srv-lnx01" -IPv4Address 10.10.10.30
Resolve-DnsName deb.debian.org</code></pre>
<ul>
  <li>Le nom de la carte (« Ethernet ») se relève avec <code>Get-NetAdapter</code>. La promotion demande un mot de passe du mode restauration des services d'annuaire : un mot de passe robuste de votre choix.</li>
  <li>Sans redirecteur, le DNS de SRV-DC01 interroge directement les serveurs racine : cela fonctionne souvent à travers le NAT, mais le redirecteur vers le résolveur local est plus fiable et plus rapide. Le résolveur doit être joignable depuis LAB, ce que permet RT-LAB01.</li>
  <li>Les comptes adm.dupont (groupe Admins du domaine) et j.martin se créent comme en m10-c04.</li>
</ul>

<h3>6. PC-SIE-012</h3>
<pre><code class="lang-powershell">New-NetIPAddress -InterfaceAlias "Ethernet" -IPAddress 10.10.20.117 -PrefixLength 24 -DefaultGateway 10.10.20.254
Set-DnsClientServerAddress -InterfaceAlias "Ethernet" -ServerAddresses 10.10.10.10
Resolve-DnsName ad.durand-transports.example
Add-Computer -DomainName "ad.durand-transports.example" -NewName "PC-SIE-012" -Credential "DURAND&#92;adm.dupont" -Restart</code></pre>
<p>Le poste est dans un autre réseau que le contrôleur : la jonction ne réussit que si le routage par RT-LAB01 fonctionne <strong>dans les deux sens</strong> (SRV-DC01 doit avoir 10.10.10.254 comme passerelle pour répondre à 10.10.20.117). C'est le test le plus complet du laboratoire. La VM Windows 11 doit être créée avec EFI, démarrage sécurisé et TPM 2.0, sans quoi l'installation est refusée.</p>

<h3>7. Matrice de recette</h3>
<table>
  <thead><tr><th>Source</th><th>Test</th><th>Attendu</th><th>Ce que cela prouve</th></tr></thead>
  <tbody>
    <tr><td>SRV-LNX01</td><td><code>ping -c 3 10.10.10.254</code> puis <code>ping -c 3 10.10.20.254</code></td><td>Réussi</td><td>Réseau LAB et routeur joignables</td></tr>
    <tr><td>SRV-LNX01</td><td><code>apt update</code> ; <code>traceroute -n deb.debian.org</code> (paquet traceroute)</td><td>Réussi, premier saut 10.10.10.254</td><td>Routage et NAT vers Internet</td></tr>
    <tr><td>PC-SIE-012</td><td><code>Resolve-DnsName srv-lnx01.ad.durand-transports.example</code></td><td>10.10.10.30</td><td>DNS du domaine joint à travers le routeur</td></tr>
    <tr><td>PC-SIE-012</td><td><code>Invoke-WebRequest http://srv-lnx01.ad.durand-transports.example -UseBasicParsing</code></td><td>Code 200, page du laboratoire</td><td>Routage LAB-USERS vers LAB dans les deux sens</td></tr>
    <tr><td>PC-SIE-012</td><td><code>Test-NetConnection deb.debian.org -Port 443</code></td><td><code>TcpTestSucceeded : True</code></td><td>Redirecteur DNS et sortie Internet</td></tr>
    <tr><td>PC-SIE-012</td><td><code>nltest /dsgetdc:ad.durand-transports.example</code></td><td>SRV-DC01 trouvé</td><td>Jonction et localisation du contrôleur</td></tr>
    <tr><td>PC-SIE-012</td><td><code>ping 10.10.10.10</code></td><td>Échec possible</td><td>Le pare-feu de Windows Server refuse l'écho ICMP entrant par défaut : ce n'est pas une panne réseau, d'où les tests DNS et TCP ci-dessus</td></tr>
    <tr><td>PC hôte</td><td><code>ping 10.10.10.30</code></td><td>Échec</td><td>Isolation : un réseau interne n'est pas joignable depuis l'hôte</td></tr>
    <tr><td>SRV-LNX01</td><td><code>ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub</code> comparé à RT-LAB01</td><td>Empreintes différentes</td><td>Modèle correctement généralisé</td></tr>
  </tbody>
</table>

<h3>8. Instantanés et remise en état</h3>
<pre><code class="lang-powershell"># Toutes les VM arrêtées proprement, dans l'ordre : PC-SIE-012, SRV-LNX01, SRV-DC01, RT-LAB01
"RT-LAB01", "SRV-DC01", "SRV-LNX01", "PC-SIE-012" | ForEach-Object {
  VBoxManage snapshot $_ take "socle-2026-11" --description "Laboratoire valide, recette OK"
}

# Remise en état de l'ensemble, VM arrêtées
"RT-LAB01", "SRV-DC01", "SRV-LNX01", "PC-SIE-012" | ForEach-Object {
  VBoxManage snapshot $_ restore "socle-2026-11"
}</code></pre>
<ul>
  <li>Ordre de démarrage : RT-LAB01, SRV-DC01 (attendre que l'annuaire soit prêt), SRV-LNX01, puis PC-SIE-012 ; arrêt dans l'ordre inverse.</li>
  <li><strong>Contrôleur de domaine</strong> : en production, on ne restaure jamais un instantané de contrôleur (restauration USN, relations d'approbation rompues, m11-c04). Dans ce laboratoire, la restauration est acceptable parce que <strong>toutes</strong> les VM sont ramenées <strong>ensemble</strong> au même instant, prises à l'arrêt : l'annuaire, le compte d'ordinateur de PC-SIE-012 et les données restent cohérents entre eux. Restaurer SRV-DC01 seul, ou PC-SIE-012 seul après plus de 30 jours, reproduirait les pannes du cours. Le dossier doit expliciter cette nuance.</li>
  <li>Les instantanés de travail (avant un TP) ont un nom, une raison et une durée de vie courte ; seul <code>socle-2026-11</code> est conservé durablement, et il est remplacé après chaque mise à jour importante du laboratoire.</li>
  <li>Un nouveau serveur se déploie en quelques minutes : <code>VBoxManage clonevm "TPL-DEB13" --name "LAB-LNX02" --register</code>, carte sur LAB, puis personnalisation (nom, adresse 10.10.10.31, clés SSH). Pour un clone lié jetable, on prend d'abord un instantané du modèle et l'on ajoute <code>--snapshot</code> et <code>--options=Link</code>.</li>
</ul>

<h3>9. Pièges fréquents</h3>
<ul>
  <li>Carte en accès par pont « pour avoir Internet » : le laboratoire touche le réseau réel, et SRV-DC01 risque de répondre aux requêtes DNS des vrais postes.</li>
  <li><code>ip_forward</code> activé par <code>sysctl -w</code> seulement : le routage disparaît au redémarrage de RT-LAB01.</li>
  <li>Passerelle oubliée sur SRV-DC01 : le poste joint le contrôleur, mais les réponses ne reviennent pas, et la jonction au domaine échoue.</li>
  <li>DNS de PC-SIE-012 pointé vers un résolveur public : impossible de localiser le domaine.</li>
  <li>Clones du modèle avec les mêmes clés SSH ou le même machine-id : modèle non généralisé, ou clé non recréée faute de cloud-init.</li>
  <li>Modèle démarré après généralisation : il se personnalise et n'est plus un modèle.</li>
  <li>VM Windows 11 créée sans TPM ni démarrage sécurisé : installation refusée.</li>
  <li>Mémoire surallouée sur un PC de 16 Go : l'hôte échange sur disque et tout le laboratoire devient inutilisable.</li>
</ul>`,
  grille: [
    { critere: "Dimensionnement 16 Go et 32 Go justifié (marge de l'hôte, minimums des systèmes, espace disque estimé puis mesuré, provisionnement dynamique prouvé)", points: 3 },
    { critere: "Réseaux internes LAB et LAB-USERS conformes, aucune carte en pont, isolation prouvée", points: 2 },
    { critere: "RT-LAB01 : adresses, routage persistant, traduction nftables, vérifications fournies", points: 3 },
    { critere: "Modèle Debian généralisé et clones personnalisés (nom, clés SSH, machine-id), déploiement d'un serveur supplémentaire chronométré", points: 3 },
    { critere: "SRV-DC01 promu, redirecteur DNS et enregistrement srv-lnx01 ; SRV-LNX01 avec nginx joignable par son nom", points: 3 },
    { critere: "PC-SIE-012 en EFI avec TPM, dans LAB-USERS, joint au domaine, session j.martin ouverte", points: 2 },
    { critere: "Instantanés nommés et datés, remise en état de l'ensemble chronométrée, règle du contrôleur de domaine expliquée", points: 2 },
    { critere: "Matrice de recette complète et interprétée, fiche d'exploitation claire", points: 2 }
  ]
});

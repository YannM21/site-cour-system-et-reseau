COURSE.registerExos({
  id: "m11-c04",
  exercices: [
    {
      titre: "Choisir le mode réseau VirtualBox et lire les préfixes MAC",
      niveau: 1,
      enonce: `
<ol>
  <li>Pour chaque besoin de laboratoire, indiquez le mode réseau VirtualBox adapté et justifiez :
    <ul>
      <li>a. SRV-DC01, SRV-LNX01 et un poste Windows 11 doivent communiquer avec les adresses de Transports Durand, sans aucun risque pour le réseau réel ;</li>
      <li>b. une VM Debian isolée doit seulement télécharger des paquets, et vous voulez vous y connecter en SSH depuis l'hôte ;</li>
      <li>c. trois VM doivent communiquer entre elles et accéder à Internet pour leurs mises à jour ;</li>
      <li>d. vous voulez administrer plusieurs VM en SSH depuis l'hôte, sans qu'elles sortent vers l'extérieur ;</li>
      <li>e. un collègue veut tester son serveur DHCP de TP directement sur le réseau de l'entreprise, « pour que ce soit réaliste ».</li>
    </ul>
  </li>
  <li>Deux VM en mode NAT simple ont toutes deux l'adresse 10.0.2.15. Y a-t-il un conflit ? Peuvent-elles se joindre ?</li>
  <li>Dans les baux du serveur DHCP du siège, vous relevez trois adresses MAC inconnues : <code>00:15:5d:0a:14:02</code>, <code>08:00:27:3e:91:c4</code> et <code>bc:24:11:7f:20:01</code>. Que pouvez-vous en déduire pour chacune, et laquelle mérite une enquête immédiate chez Transports Durand ?</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li>a. <strong>Réseau interne</strong> nommé <code>LAB</code> : segment isolé, sans hôte ni Internet ; les adresses du référentiel ne peuvent pas entrer en conflit avec le réseau réel.</li>
      <li>b. <strong>NAT</strong> avec une <strong>redirection de port</strong> (par exemple 2222 de l'hôte vers 22 de la VM) : la VM sort vers Internet et l'hôte la joint par <code>ssh -p 2222 &lt;compte&gt;@127.0.0.1</code>.</li>
      <li>c. <strong>Réseau NAT</strong> (par exemple <code>NatLab</code>) : réseau nommé partagé, avec DHCP et sortie vers Internet.</li>
      <li>d. <strong>Réseau privé hôte</strong> : VM et hôte communiquent (par défaut en 192.168.56.0/24, l'hôte en .1), sans sortie vers l'extérieur.</li>
      <li>e. Ce serait l'<strong>accès par pont</strong>, à refuser sans l'accord du responsable : un serveur DHCP de TP sur le réseau réel distribuerait de mauvaises adresses aux vrais postes. Le réseau interne permet le même test sans risque.</li>
    </ul>
  </li>
  <li>Aucun conflit : en mode NAT, chaque VM est seule derrière son propre routeur NAT (passerelle 10.0.2.2, DNS relayé 10.0.2.3). Les deux 10.0.2.15 sont dans deux réseaux distincts, invisibles l'un pour l'autre : les VM ne peuvent pas se joindre. Pour qu'elles communiquent, il faut un réseau NAT ou un réseau interne.</li>
  <li><code>00:15:5d</code> : VM <strong>Hyper-V</strong>, normale chez Transports Durand, dont les VM de production tournent sur SRV-HV01 ; on vérifie qu'elle correspond à une VM connue. <code>08:00:27</code> : VM <strong>VirtualBox</strong> ; les laboratoires VirtualBox sont censés rester sur le réseau interne LAB, donc une telle adresse sur le réseau du siège signale une VM en accès par pont : enquête immédiate. <code>bc:24:11</code> : VM <strong>Proxmox VE</strong> récent ; Transports Durand n'a pas d'hôte Proxmox en production : c'est vraisemblablement une maquette branchée sur le réseau réel, à identifier elle aussi. Les deux dernières se localisent dans la table MAC du commutateur pour trouver le port concerné.</li>
</ol>`
    },
    {
      titre: "Raisonner sur une chaîne d'instantanés",
      niveau: 1,
      enonce: `
<p>La VM SRV-FIC01 présente la chaîne suivante (disque de base de 400 Go, dont 300 Go occupés) :</p>
<pre class="schema">
  SRV-FIC01.vhdx  &lt;--  ..._A1B2.avhdx   &lt;--  ..._C3D4.avhdx   &lt;--  ..._E5F6.avhdx
  (lundi 18 h)         (mardi 18 h)          (mercredi 18 h)       (état courant)
                       45 Go                 38 Go                 22 Go
</pre>
<ol>
  <li>Dans quel fichier vont les écritures actuelles ? Dans quel ordre l'hyperviseur cherche-t-il un bloc à lire ?</li>
  <li>Quel espace la VM occupe-t-elle au total ? Pourquoi les performances de lecture se dégradent-elles ?</li>
  <li>Vous supprimez l'instantané de mardi. Les modifications faites entre mardi et mercredi sont-elles perdues ? Que se passe-t-il techniquement, et quand lancer l'opération ?</li>
  <li>Vous restaurez plutôt l'instantané de lundi. Que perdez-vous ?</li>
  <li>Pour gagner de la place, un stagiaire propose de supprimer ..._A1B2.avhdx dans l'explorateur de fichiers. Que se passerait-il ?</li>
  <li>Citez les quatre caractéristiques d'un instantané bien géré selon le cours.</li>
</ol>`,
      correction: `
<ol>
  <li>Les écritures vont dans le maillon le plus récent, <code>..._E5F6.avhdx</code>. Pour lire un bloc, l'hyperviseur cherche dans E5F6, sinon dans C3D4, sinon dans A1B2, sinon dans le disque de base.</li>
  <li>300 + 45 + 38 + 22 = <strong>405 Go</strong>, soit 105 Go de plus que le disque seul, et la chaîne grossit à chaque bloc modifié. Chaque lecture peut parcourir jusqu'à quatre fichiers : plus la chaîne est longue, plus les lectures sont lentes.</li>
  <li>Non : supprimer un instantané ne supprime pas les modifications. L'hyperviseur <strong>fusionne</strong> le disque de différenciation concerné dans le maillon voisin, pour que l'état courant reste identique. La fusion lit et réécrit des dizaines de gigaoctets et consomme des entrées/sorties : sur une grosse VM, on la lance en dehors des heures de travail, et l'on vérifie l'espace libre du volume.</li>
  <li>Tout ce qui a été écrit depuis lundi 18 h : fichiers déposés par les utilisateurs mardi, mercredi et aujourd'hui. Sur un serveur de fichiers en production, c'est presque toujours inacceptable.</li>
  <li>La chaîne serait rompue : C3D4 et E5F6 ne contiennent que des différences par rapport à A1B2. La VM ne démarrerait plus, ou sur un état incohérent. On ne touche jamais à ces fichiers à la main : on passe par l'outil de l'hyperviseur (suppression de l'instantané).</li>
  <li>Un instantané a <strong>une raison</strong>, <strong>un nom explicite</strong>, <strong>un propriétaire</strong> et <strong>une durée de vie</strong> de quelques heures à trois jours. Trois instantanés quotidiens anonymes ne respectent aucune de ces règles : ils ressemblent à une sauvegarde de fortune, ce qu'un instantané n'est jamais.</li>
</ol>`
    },
    {
      titre: "Configurer et dépanner le réseau virtuel de SRV-HV01",
      niveau: 2,
      enonce: `
<p>SRV-HV01 reçoit deux cartes physiques, « Ethernet 1 » et « Ethernet 2 », reliées à deux ports trunk de SW-SIE-01.</p>
<ol>
  <li>Écrivez les commandes PowerShell qui : créent le commutateur externe <code>vSwitch-Externe</code> en équipe SET sur les deux cartes, partagé avec l'hôte ; placent la carte d'administration de l'hôte dans le VLAN 99 ; placent SRV-DC01, SRV-DC02, SRV-FIC01 et SRV-SUP01 en accès dans le VLAN 10 ; configurent le pare-feu virtuel LAB-FW01 en trunk pour les VLAN 10, 20 et 99. D'où lancez-vous ces commandes, et pourquoi ?</li>
  <li>Un nouveau serveur d'impression, SRV-IMP01, est placé dans le VLAN 20 :
<pre class="terminal">PS C:&#92;&gt; Get-VMNetworkAdapterVlan -VMName "SRV-IMP01"

VMName    VMNetworkAdapterName Mode   VlanList
------    -------------------- ----   --------
SRV-IMP01 Carte réseau         Access 20</pre>
  Sa configuration IP est juste, mais il ne joint personne. Sur SW-SIE-01, la configuration des deux ports de l'hôte contient <code>switchport trunk allowed vlan 10,99</code>. Expliquez et corrigez. Quelle méthode de dépannage cette panne illustre-t-elle ?</li>
  <li>Sur une maquette Proxmox VE, un technicien place la VM 110 dans le VLAN 10 avec <code>qm set 110 --net0 virtio,bridge=vmbr0,tag=10</code>. Au redémarrage, la VM Debian n'a plus d'adresse IP, et le serveur DHCP ne lui attribue plus son adresse réservée. Pourquoi ? Écrivez la bonne démarche en ligne de commande, et donnez l'alternative la plus sûre.</li>
</ol>`,
      correction: `
<ol>
  <li>
<pre><code class="lang-powershell">New-VMSwitch -Name "vSwitch-Externe" -NetAdapterName "Ethernet 1", "Ethernet 2" -EnableEmbeddedTeaming $true -AllowManagementOS $true
Set-VMNetworkAdapterVlan -ManagementOS -VMNetworkAdapterName "vSwitch-Externe" -Access -VlanId 99
"SRV-DC01", "SRV-DC02", "SRV-FIC01", "SRV-SUP01" | ForEach-Object {
  Set-VMNetworkAdapterVlan -VMName $_ -Access -VlanId 10
}
Set-VMNetworkAdapterVlan -VMName "LAB-FW01" -Trunk -AllowedVlanIdList "10,20,99" -NativeVlanId 0
Get-VMNetworkAdapterVlan -VMName "SRV-FIC01"</code></pre>
  On les lance depuis la <strong>console physique</strong> ou une <strong>console hors bande</strong> (iDRAC, iLO) : la création du commutateur externe fait perdre le réseau à l'hôte quelques secondes, et le passage de la carte d'administration dans le VLAN 99 coupe toute session ouverte par l'ancienne adresse. On vérifie d'abord avec l'administrateur réseau que les ports laissent passer le VLAN 99 étiqueté. Ensuite, on configure 10.10.99.10/24, passerelle 10.10.99.254, sur la carte « vEthernet (vSwitch-Externe) ».</li>
  <li>Le commutateur virtuel étiquette correctement les trames de SRV-IMP01 en VLAN 20, mais le trunk physique n'autorise que les VLAN 10 et 99 : les trames du VLAN 20 sont rejetées par SW-SIE-01. Règle du cours : <strong>tout VLAN utilisé par une VM doit être autorisé sur le trunk</strong>. Correction, sur les deux ports de l'hôte (les noms d'interfaces sont à relever sur SW-SIE-01) :
<pre><code class="lang-cisco">interface range GigabitEthernet0/1 - 2
 switchport trunk allowed vlan add 20
end
show interfaces trunk</code></pre>
  Le mot-clé <code>add</code> évite de remplacer la liste existante, ce qui couperait les VLAN 10 et 99. La méthode : <strong>remonter le chemin de la trame</strong>, de l'invité (configuration IP) au commutateur virtuel (<code>Get-VMNetworkAdapterVlan</code>), puis au commutateur physique (trunk).</li>
  <li>Redéfinir <code>--net0</code> sans adresse MAC fait générer une <strong>nouvelle MAC</strong> par Proxmox. Pour Debian, c'est une nouvelle carte : la configuration IP peut ne plus s'appliquer, et la réservation DHCP, liée à l'ancienne MAC, ne correspond plus. Bonne démarche :
<pre><code class="lang-bash">qm config 110 | grep ^net
qm set 110 --net0 virtio=BC:24:11:6A:2F:10,bridge=vmbr0,tag=10</code></pre>
  en reprenant la MAC relevée par la première commande. Alternative la plus sûre : modifier l'étiquette VLAN dans l'interface web (onglet « Matériel », carte réseau, champ « Étiquette VLAN »), qui conserve la MAC. Ici, le plus simple est de remettre l'ancienne MAC, retrouvée dans les baux ou la réservation du serveur DHCP.</li>
</ol>`
    },
    {
      titre: "Décider quand on peut restaurer un instantané",
      niveau: 2,
      enonce: `
<p>Pour chaque situation, dites si la restauration d'un instantané est acceptable, et sinon, ce qu'il faut faire.</p>
<ol>
  <li>La mise à jour de nginx sur SRV-LNX01 a cassé l'application. Un instantané « avant_maj_202611 » a été pris il y a deux heures ; aucune donnée métier n'est stockée sur ce serveur depuis.</li>
  <li>Une GPO mal conçue a été appliquée hier ; un collègue propose de restaurer l'instantané de SRV-DC02 pris il y a une semaine.</li>
  <li>Le poste de laboratoire PC-SIE-001, membre du domaine, est restauré à un instantané vieux de deux mois. Le lendemain, plus personne ne peut s'y connecter avec un compte du domaine.</li>
  <li>L'application de tournées repose sur deux VM, un serveur web et une base de données ; seule la VM web a été mise à jour, et l'on veut revenir en arrière.</li>
</ol>
<p>Puis répondez :</p>
<ol start="5">
  <li>Expliquez la restauration USN, ce qui permet au contrôleur victime de la détecter, et ce qu'apporte l'identifiant VM-GenerationID. Pourquoi ne suffit-il pas, en particulier pour une entreprise à un seul contrôleur ?</li>
  <li>Écrivez les commandes Proxmox VE de la situation 1 : création de l'instantané avec l'état de la mémoire et une description, liste, retour arrière, suppression. Le nom « avant-maj nginx » serait-il accepté ?</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Acceptable</strong> : serveur autonome, instantané récent, rien d'important écrit depuis. On revient en arrière, puis on supprime l'instantané une fois la situation stabilisée.</li>
  <li><strong>Refus</strong> : on ne restaure pas l'instantané d'un contrôleur de domaine. Une GPO se corrige avec les outils d'AD : modifier ou désactiver le lien de la GPO, ou la restaurer depuis sa sauvegarde par la console de gestion des stratégies de groupe (m10-c05) ; l'annuaire, lui, se répare par les outils d'AD ou une restauration de sauvegarde (m12-c04, m10-c07).</li>
  <li>Le mot de passe du compte d'ordinateur change par défaut tous les 30 jours : l'instantané de deux mois contient un mot de passe périmé, la <strong>relation d'approbation</strong> avec le domaine est rompue et les ouvertures de session échouent. Il faut réparer la relation (diagnostic et méthodes en m10-c03), ou rejoindre le poste au domaine.</li>
  <li><strong>Non</strong> pour la seule VM web : restaurer un seul tiers désynchronise l'ensemble (une mise à jour peut avoir modifié le schéma de la base). On suit la procédure de retour arrière de l'éditeur ; si l'on a pris des instantanés cohérents des deux VM au même moment, application arrêtée, on peut restaurer les deux ensemble, avec la perte des données saisies entre-temps.</li>
  <li>Chaque modification de l'annuaire porte un numéro de séquence (<strong>USN</strong>) ; les partenaires mémorisent le dernier USN reçu. Un contrôleur ramené en arrière sans le savoir réutilise des USN déjà vus : ses nouvelles modifications ne sont plus répliquées, et l'on obtient des comptes et mots de passe différents selon le contrôleur interrogé. Le contrôleur victime finit par détecter l'anomalie, suspend la réplication et journalise l'<strong>événement 2095</strong> dans « Directory Service ». Depuis Windows Server 2012, l'hyperviseur fournit un <strong>VM-GenerationID</strong> qui change à la restauration : le contrôleur le détecte, réinitialise son identité de réplication, abandonne son lot de RID et se resynchronise depuis ses partenaires. Mais tout ce qui n'a été écrit que sur lui depuis l'instantané est perdu ; et avec un <strong>seul</strong> contrôleur, il n'a aucun partenaire : c'est l'annuaire entier qui revient en arrière (mots de passe changés, comptes créés, relations d'approbation), comme dans le cas réel du cabinet comptable.</li>
  <li>
<pre><code class="lang-bash">qm snapshot 110 avant_maj_202611 --description "Avant mise à jour nginx, ticket 5210" --vmstate 1
qm listsnapshot 110
qm rollback 110 avant_maj_202611
qm delsnapshot 110 avant_maj_202611</code></pre>
  « avant-maj nginx » serait refusé : le nom n'accepte que lettres, chiffres, tiret et tiret bas, et doit commencer par une lettre ; l'espace est interdit. <code>--vmstate 1</code> enregistre la mémoire : la VM reprend exactement où elle en était.</li>
</ol>`
    },
    {
      titre: "Mettre en place des modèles et réparer des clones ratés",
      niveau: 3,
      enonce: `
<p>Le responsable informatique veut déployer les futurs serveurs à partir de modèles.</p>
<p><strong>Partie A, l'existant.</strong> Pour gagner du temps, un prestataire a déjà déployé trois VM Debian 13 (SRV-WEB02, SRV-WEB03, SRV-WEB04) en copiant le disque de SRV-LNX01, sans rien préparer. Constats : SRV-WEB03 et SRV-WEB04 obtiennent parfois la même adresse IP du DHCP, et le premier <code>ssh adm.dupont@10.10.10.61</code> affiche exactement la même empreinte de clé que SRV-LNX01.</p>
<ol>
  <li>Expliquez les deux symptômes, puis donnez la correction à appliquer sur chaque clone existant.</li>
</ol>
<p><strong>Partie B, le modèle Windows.</strong></p>
<ol start="2">
  <li>Décrivez la préparation d'un modèle Windows Server 2025 sous Hyper-V : commande de généralisation et rôle de chaque option, précaution après la généralisation, emplacement et protection du disque de référence. Que manque-t-il à Hyper-V par rapport à Proxmox VE sur ce point ?</li>
  <li>Sur le modèle Windows 11 du laboratoire, sysprep échoue. Où chercher la cause, et quelle est la cause la plus fréquente ?</li>
</ol>
<p><strong>Partie C, le modèle Linux sur la maquette Proxmox VE.</strong></p>
<ol start="4">
  <li>Le modèle 9000 <code>tpl-debian13</code> existe (image cloud Debian, cloud-init). Écrivez les commandes qui déploient SRV-WEB05 (VM 112, clone complet, 10.10.10.63/24, utilisateur adm.dupont avec sa clé publique, DNS SRV-DC01, domaine de recherche ad.durand-transports.example, disque agrandi de 20 Go), puis démarrent la VM. Comment s'y connecte-t-on, puisque l'image n'a ni mot de passe ni clé ?</li>
  <li>Pour un TP de formation de dix stagiaires, faut-il des clones complets ou liés ? Écrivez la commande pour la VM 151. Après le TP, un collègue veut supprimer le modèle 9000 « devenu inutile » : que se passe-t-il ?</li>
  <li>Le modèle a six mois. Que prévoyez-vous ?</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li><strong>Même adresse IP</strong> : les copies partagent le même <code>/etc/machine-id</code>. Selon le client DHCP utilisé, l'identifiant présenté au serveur en est dérivé (c'est le cas de systemd-networkd, cas réel du cours) : le serveur croit voir une seule machine et distribue la même adresse. Les copies portent aussi le même nom d'hôte.</li>
      <li><strong>Même empreinte SSH</strong> : les clés d'hôte de <code>/etc/ssh</code> ont été copiées ; toutes les VM présentent la même identité, et une usurpation entre elles serait indétectable (m03-c06).</li>
      <li>Correction, sur chaque clone :
<pre><code class="lang-bash">sudo hostnamectl set-hostname srv-web03
sudo truncate -s 0 /etc/machine-id
sudo rm -f /etc/ssh/ssh_host_*
sudo dpkg-reconfigure openssh-server
sudo reboot</code></pre>
      Le machine-id vide est régénéré au démarrage ; sans cloud-init, les clés d'hôte se recréent par <code>dpkg-reconfigure openssh-server</code>. On libère ensuite les anciens baux sur le serveur DHCP, on corrige toute adresse fixe en double, et l'on prévient les utilisateurs que l'empreinte SSH a changé (mettre à jour leur <code>known_hosts</code>).</li>
    </ul>
  </li>
  <li>Dans la VM de référence installée, à jour et configurée, en administrateur :
<pre><code class="lang-powershell">&amp; "$env:WINDIR&#92;System32&#92;Sysprep&#92;sysprep.exe" /generalize /oobe /shutdown /mode:vm</code></pre>
  <code>/generalize</code> retire SID, nom, journaux et informations matérielles ; <code>/oobe</code> relance la première configuration au démarrage suivant (nom, mot de passe, ou fichier <code>unattend.xml</code>) ; <code>/shutdown</code> éteint la VM ; <code>/mode:vm</code> saute la redétection du matériel, valable seulement si les clones tournent sur le même hyperviseur et la même configuration virtuelle. Ne <strong>plus jamais démarrer</strong> la VM de référence ensuite : elle se personnaliserait. On range son VHDX dans <code>D:&#92;Modeles&#92;WS2025-Std-2026-11.vhdx</code>, en <strong>lecture seule</strong>, et chaque nouvelle VM reçoit une copie de ce disque (ou un disque de différenciation pour un laboratoire). Hyper-V n'a pas d'objet « modèle » (pas d'équivalent de <code>qm template</code>) ; System Center Virtual Machine Manager en ajoute un pour les grands parcs.</li>
  <li>Dans le journal <code>C:&#92;Windows&#92;System32&#92;Sysprep&#92;Panther&#92;setupact.log</code>, qui nomme le paquet en cause. Cause la plus fréquente sur Windows 11 : une application du Microsoft Store mise à jour ou installée pour un seul utilisateur. On prépare donc le modèle hors ligne d'Internet, avec un seul compte local.</li>
  <li>
<pre><code class="lang-bash">qm clone 9000 112 --name SRV-WEB05 --full
qm set 112 --ciuser adm.dupont --sshkeys /root/cles/adm.dupont.pub &#92;
  --ipconfig0 ip=10.10.10.63/24,gw=10.10.10.254 &#92;
  --nameserver 10.10.10.10 --searchdomain ad.durand-transports.example
qm resize 112 scsi0 +20G
qm start 112</code></pre>
  Au premier démarrage, cloud-init applique le nom, l'utilisateur, la clé publique et le réseau, et génère des clés d'hôte SSH propres à ce clone. On se connecte avec la clé privée correspondante : <code>ssh adm.dupont@10.10.10.63</code>. Le modèle est déjà dans le VLAN 10 (<code>tag=10</code> sur sa carte), hérité par le clone.</li>
  <li>Des <strong>clones liés</strong> : créés en quelques secondes, ils n'occupent que leurs modifications ; c'est l'usage type des laboratoires et formations. <code>qm clone 9000 151 --name LAB-LNX02</code> (sans <code>--full</code>, depuis un modèle, sur un stockage LVM-thin, ZFS ou qcow2). Un modèle dont dépendent des clones liés <strong>ne peut pas être supprimé</strong> : c'est une protection. Il faut d'abord supprimer les clones liés, ou les convertir en clones complets s'il faut les garder.</li>
  <li>Une mise à jour <strong>trimestrielle</strong> : cloner le modèle, démarrer le clone, appliquer les mises à jour, regénéraliser (<code>cloud-init clean --logs</code>, machine-id vidé, clés d'hôte supprimées), le reconvertir en modèle et le dater dans son nom (<code>tpl-debian13-2026-11</code>). Sinon, chaque nouveau clone télécharge des centaines de mégaoctets de mises à jour à son premier démarrage.</li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Sous Hyper-V, quel est l'équivalent d'un pont Proxmox sans carte physique (bridge-ports none) ?", choix: ["Le commutateur externe", "Le commutateur interne", "Le commutateur privé", "Le Default Switch"], bonne: 2, explication: "Un pont sans port physique forme un réseau isolé entre VM, comme le commutateur privé Hyper-V, le réseau interne VirtualBox ou un vSwitch ESXi sans liaison montante." },
      { q: "Une adresse MAC commençant par 08:00:27 apparaît dans les baux DHCP du siège. De quoi s'agit-il probablement ?", choix: ["D'une VM Hyper-V de SRV-HV01", "D'une VM VirtualBox branchée en accès par pont", "D'une VM hébergée sur un hôte VMware ESXi du siège", "D'un commutateur Cisco"], bonne: 1, explication: "08:00:27 est le préfixe de VirtualBox, 00:15:5d celui d'Hyper-V, 00:50:56 celui d'ESXi, bc:24:11 celui de Proxmox VE récent. Une VM VirtualBox n'apparaît sur le réseau réel qu'en accès par pont." },
      { q: "Une VM Hyper-V en accès VLAN 30 ne joint personne, alors que sa configuration IP est juste. Que vérifiez-vous ensuite ?", choix: ["Que le VLAN 30 est autorisé sur le trunk du commutateur physique", "Que la VM est bien de génération 2, avec démarrage sécurisé et TPM virtuel", "Que le pilote virtio est installé", "Que la mémoire dynamique est désactivée"], bonne: 0, explication: "On remonte le chemin de la trame : invité, commutateur virtuel (Get-VMNetworkAdapterVlan), puis commutateur physique. Tout VLAN utilisé par une VM doit être autorisé sur le trunk de l'hôte." },
      { q: "Quelle commande place la carte d'administration de l'hôte Hyper-V dans le VLAN 99 ?", choix: ["Set-VMNetworkAdapterVlan -VMName SRV-HV01 -Access -VlanId 99", "Set-VMNetworkAdapterVlan -VMName vEthernet -VMNetworkAdapterName vSwitch-Externe -Access -VlanId 99", "Set-NetAdapter -VlanID 99 -Name Ethernet", "Set-VMNetworkAdapterVlan -ManagementOS -VMNetworkAdapterName vSwitch-Externe -Access -VlanId 99"], bonne: 3, explication: "Le paramètre -ManagementOS désigne la carte virtuelle de l'hôte, qui porte le nom du commutateur créé avec -AllowManagementOS $true. -VMName vise une VM." },
      { q: "Vous voulez qu'un laboratoire Hyper-V sur commutateur interne accède à Internet avec une plage d'adresses stable. Que faites-vous ?", choix: ["Vous utilisez le Default Switch", "Vous ajoutez une règle New-NetNat pour la plage du commutateur interne", "Vous passez le commutateur en mode privé", "Vous activez l'usurpation d'adresse MAC sur la carte réseau de chaque VM du laboratoire"], bonne: 1, explication: "On donne une adresse à l'hôte sur le commutateur interne (192.168.100.1/24) puis on crée une règle NetNat pour 192.168.100.0/24. Le Default Switch peut changer de plage ; aucun DHCP n'est fourni par NetNat." },
      { q: "En mode NAT VirtualBox, deux VM ont l'adresse 10.0.2.15. Que se passe-t-il ?", choix: ["Rien : chaque VM est seule derrière son propre NAT", "Un conflit d'adresse bloque la seconde VM", "Les deux VM partagent la même session réseau", "VirtualBox attribue automatiquement 10.0.2.16 à la seconde"], bonne: 0, explication: "En mode NAT, chaque VM a son propre routeur NAT : les deux 10.0.2.15 sont dans des réseaux distincts. En contrepartie, les VM ne se voient pas : il faut un réseau NAT ou un réseau interne." },
      { q: "Vous supprimez un instantané pris mardi. Qu'advient-il des modifications faites depuis mardi ?", choix: ["Elles sont perdues", "Elles sont conservées : le disque de différenciation est fusionné", "Elles sont déplacées dans un nouvel instantané", "Elles restent dans un fichier AVHDX orphelin qu'il faudra supprimer à la main"], bonne: 1, explication: "Supprimer un instantané déclenche une fusion du disque de différenciation dans son parent ; l'état courant ne change pas. C'est restaurer un instantané qui abandonne les modifications ultérieures." },
      { q: "Pourquoi ne restaure-t-on pas l'instantané d'un contrôleur de domaine ?", choix: ["Parce que les instantanés sont techniquement interdits sur Windows Server 2025", "Parce que la VM ne redémarrerait pas", "Parce qu'il réutiliserait des USN déjà répliqués : restauration USN", "Parce que la licence serait invalidée"], bonne: 2, explication: "Remonté dans le temps, le contrôleur réutilise des numéros de séquence déjà vus par ses partenaires : ses nouvelles modifications ne se répliquent plus. VM-GenerationID limite les dégâts, sans empêcher la perte des écritures locales." },
      { q: "Un poste membre du domaine est restauré à un instantané de trois mois. Quel problème est le plus probable ?", choix: ["Un conflit d'adresse MAC", "La perte de la licence Windows", "Un disque de différenciation corrompu par la restauration de l'instantané", "Une relation d'approbation rompue avec le domaine"], bonne: 3, explication: "Le mot de passe du compte d'ordinateur change par défaut tous les 30 jours : l'instantané contient un mot de passe périmé, et les ouvertures de session de domaine échouent (m10-c03)." },
      { q: "Quel nom d'instantané Proxmox VE est valide ?", choix: ["avant_maj_202611", "2026-11 avant maj", "avant maj nginx", "_avant-maj"], bonne: 0, explication: "Le nom n'accepte que lettres, chiffres, tiret et tiret bas, et doit commencer par une lettre : pas d'espace, pas de chiffre ni de tiret bas en tête." },
      { q: "Six VM Ubuntu clonées sans généralisation obtiennent parfois la même adresse DHCP. Quelle est la cause ?", choix: ["Une adresse MAC identique sur toutes les copies, recopiée depuis la VM d'origine", "Le même /etc/machine-id, d'où le même identifiant client DHCP", "Un bail DHCP trop court", "Une passerelle mal configurée"], bonne: 1, explication: "systemd-networkd calcule son identifiant client DHCP à partir de /etc/machine-id : identique sur les copies, il fait croire au serveur DHCP qu'il voit une seule machine. On vide machine-id et on libère les baux." },
      { q: "Que fait l'option /generalize de sysprep ?", choix: ["Elle éteint la VM à la fin", "Elle relance l'expérience de première configuration", "Elle retire les identifiants uniques, dont le SID", "Elle saute la redétection du matériel"], bonne: 2, explication: "/generalize retire SID, nom, journaux et informations matérielles. /oobe relance la première configuration, /shutdown éteint la machine, /mode:vm saute la redétection du matériel." },
      { q: "Quel est l'inconvénient principal d'un clone lié ?", choix: ["Il met plusieurs minutes à se créer", "Il occupe toute la taille du disque du modèle", "Il ne peut pas démarrer sans réseau", "Il dépend définitivement de son modèle"], bonne: 3, explication: "Un clone lié est un disque de différenciation au-dessus du disque du modèle : créé en quelques secondes et économe, il exige que le modèle ne soit ni supprimé, ni modifié, ni déplacé. D'où son usage en laboratoire." },
      { q: "Avec qm clone 9000 150 --name LAB-LNX01, sans --full, que produit Proxmox VE à partir du modèle 9000 ?", choix: ["Un clone complet", "Un clone lié", "Un instantané du modèle", "Une sauvegarde vzdump"], bonne: 1, explication: "Depuis un modèle, qm clone sans --full produit un clone lié, sur un stockage qui le permet (LVM-thin, ZFS, qcow2) ; avec --full, un clone complet." }
    ]
  },
  tp: {
    titre: "Monter le réseau du laboratoire VirtualBox, gérer des instantanés et cloner proprement",
    duree: "2 h 30",
    objectif: "Mettre en œuvre les modes réseau NAT, réseau NAT et réseau interne de VirtualBox, gérer le cycle de vie d'un instantané, constater les identifiants dupliqués d'un clone non généralisé et les corriger.",
    materiel: [
      "Le poste du TP m11-c01 avec VirtualBox 7 et la VM DEB-TEST",
      "Une VM SRV-LNX01 sous Debian 13 (2 Go de mémoire, disque dynamique de 20 Go), installée comme DEB-TEST",
      "Une console PowerShell sur l'hôte, avec le dossier d'installation de VirtualBox dans le PATH (par défaut C:\\Program Files\\Oracle\\VirtualBox)"
    ],
    etapes: [
      { titre: "Mode NAT et redirection de port", html: `
<p>VM DEB-TEST arrêtée :</p>
<pre><code class="lang-powershell">VBoxManage modifyvm "DEB-TEST" --nic1 nat --natpf1 "ssh,tcp,,2222,,22"
VBoxManage startvm "DEB-TEST" --type headless</code></pre>
<p>Depuis l'hôte, connectez-vous avec <code>ssh -p 2222 &lt;votre-compte&gt;@127.0.0.1</code>. Dans la VM, relevez l'adresse (<code>ip -br address</code> : 10.0.2.15), la route par défaut (<code>ip route</code> : via 10.0.2.2) et le serveur DNS (<code>cat /etc/resolv.conf</code>). Arrêtez ensuite DEB-TEST (<code>sudo poweroff</code>).</p>` },
      { titre: "Créer le réseau NAT et brancher SRV-LNX01 sur LAB", html: `
<pre><code class="lang-powershell">VBoxManage natnetwork add --netname NatLab --network "192.168.15.0/24" --enable --dhcp on
VBoxManage modifyvm "SRV-LNX01" --nic1 intnet --intnet1 LAB
VBoxManage modifyvm "SRV-LNX01" --nic2 natnetwork --nat-network2 NatLab
VBoxManage showvminfo "SRV-LNX01" --machinereadable | Select-String "^nic|^intnet|^nat-network|^macaddress"</code></pre>
<p>Si votre version refuse <code>--nat-network2</code>, consultez <code>VBoxManage modifyvm --help</code> (ancienne forme <code>--natnetwork2</code>). Relevez les deux adresses MAC : elles commencent par <code>080027</code>.</p>` },
      { titre: "Configurer les deux cartes dans Debian", html: `
<p>Démarrez SRV-LNX01. Sous VirtualBox, la carte 1 s'appelle en général <code>enp0s3</code> et la carte 2 <code>enp0s8</code> (vérifiez avec <code>ip -br link</code>). Éditez <code>/etc/network/interfaces</code> :</p>
<pre><code class="lang-text">auto enp0s3
iface enp0s3 inet static
    address 10.10.10.30/24

auto enp0s8
iface enp0s8 inet dhcp</code></pre>
<p>La passerelle par défaut vient de la carte NAT (DHCP de NatLab) ; la carte LAB n'en a pas besoin tant qu'aucun routeur n'existe sur LAB. Appliquez (<code>sudo systemctl restart networking</code>), puis vérifiez : <code>ip -br address</code>, <code>ip route</code> et <code>sudo apt update</code>, qui doit fonctionner par la carte NAT.</p>` },
      { titre: "Cycle de vie d'un instantané", html: `
<p>Arrêtez SRV-LNX01, puis sur l'hôte :</p>
<pre><code class="lang-powershell">VBoxManage snapshot "SRV-LNX01" take "avant-tp-m11" --description "Etat propre avant le TP"
VBoxManage snapshot "SRV-LNX01" list</code></pre>
<p>Démarrez la VM, installez un paquet (<code>sudo apt install -y nginx</code>) et écrivez 1 Go de données (<code>dd if=/dev/urandom of=/var/tmp/essai.bin bs=1M count=1024</code>). Arrêtez la VM et observez le dossier <code>Snapshots</code> de la VM : un fichier <code>.vdi</code> de différenciation d'environ 1 Go est apparu, et le disque de base n'a pas changé. Restaurez :</p>
<pre><code class="lang-powershell">VBoxManage snapshot "SRV-LNX01" restore "avant-tp-m11"</code></pre>
<p>Redémarrez : nginx et le fichier ont disparu. Notez dans votre compte rendu ce que vous auriez perdu s'il s'agissait d'un serveur de fichiers en production.</p>` },
      { titre: "Créer un clone lié non généralisé", html: `
<p>VM arrêtée :</p>
<pre><code class="lang-powershell">VBoxManage clonevm "SRV-LNX01" --snapshot "avant-tp-m11" --name "LAB-LNX02" --options=Link --register
VBoxManage showvminfo "LAB-LNX02" --machinereadable | Select-String "^macaddress"</code></pre>
<p>Le clone est créé en quelques secondes, avec de nouvelles adresses MAC. Démarrez SRV-LNX01 puis LAB-LNX02 et, dans <strong>chacune</strong>, relevez :</p>
<pre><code class="lang-bash">hostnamectl --static
cat /etc/machine-id
ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
ip -br address show enp0s3</code></pre>
<p>Tout est identique sauf les MAC : même nom, même machine-id, même empreinte SSH, et surtout même adresse 10.10.10.30 sur LAB. Une troisième VM du réseau LAB qui lancerait <code>ping -c 3 10.10.10.30</code> ne pourrait plus savoir qui lui répond : c'est le conflit d'adresse annoncé par le cours.</p>` },
      { titre: "Généraliser le clone à la main", html: `
<p>Dans LAB-LNX02 :</p>
<pre><code class="lang-bash">sudo hostnamectl set-hostname lab-lnx02
sudo sed -i 's/10.10.10.30/10.10.10.31/' /etc/network/interfaces
sudo truncate -s 0 /etc/machine-id
sudo rm -f /etc/ssh/ssh_host_*
sudo dpkg-reconfigure openssh-server
sudo reboot</code></pre>
<p>Après le redémarrage, relancez les quatre commandes de l'étape précédente : nom, machine-id, empreinte et adresse sont désormais propres au clone. Depuis SRV-LNX01, <code>ping -c 3 10.10.10.31</code> doit réussir. Expliquez pourquoi <code>dpkg-reconfigure</code> est nécessaire ici, alors qu'il ne l'est pas avec un modèle cloud-init.</p>` },
      { titre: "Faire le ménage", html: `
<p>Dans l'interface de VirtualBox, essayez de supprimer l'instantané <code>avant-tp-m11</code> de SRV-LNX01 : notez ce qui se passe tant que le clone lié LAB-LNX02 en dépend. Supprimez ensuite LAB-LNX02 (« Supprimer tous les fichiers »), puis l'instantané : VirtualBox fusionne le disque de différenciation. Vérifiez avec <code>VBoxManage snapshot "SRV-LNX01" list</code> qu'il n'en reste aucun. Conservez SRV-LNX01 sur LAB et NatLab : il servira au projet du module.</p>` }
    ],
    verification: [
      "DEB-TEST est joignable en SSH par la redirection 2222 de l'hôte, et ses paramètres NAT (10.0.2.15, passerelle 10.0.2.2) sont relevés",
      "SRV-LNX01 a une carte sur le réseau interne LAB en 10.10.10.30 et une carte sur le réseau NAT NatLab qui lui donne accès aux dépôts",
      "La restauration de l'instantané avant-tp-m11 a fait disparaître nginx et le fichier de test, et le fichier de différenciation a été observé",
      "Les identifiants dupliqués du clone lié (nom, machine-id, empreinte SSH, adresse IP) ont été constatés puis corrigés, et les deux VM se joignent sur LAB",
      "Aucun instantané ni clone de test ne subsiste à la fin du TP"
    ],
    pourAllerPlusLoin: `
<p>Si votre poste dispose d'Hyper-V, reproduisez le laboratoire avec accès Internet du cours : commutateur interne <code>NAT-Lab</code>, adresse 192.168.100.1/24 sur « vEthernet (NAT-Lab) », règle <code>New-NetNat</code>, puis une VM en 192.168.100.10 avec 192.168.100.1 comme passerelle. Vérifiez d'abord avec <code>Get-NetNat</code> qu'aucune règle n'existe déjà. Sur la maquette Proxmox du TP m11-c03, créez enfin le modèle 9000 à partir de l'image cloud Debian 13 et déployez-en un clone complet et un clone lié ; comparez leur occupation avec <code>lvs</code>.</p>`
  }
});

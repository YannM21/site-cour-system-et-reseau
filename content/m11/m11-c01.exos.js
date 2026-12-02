COURSE.registerExos({
  id: "m11-c01",
  exercices: [
    {
      titre: "Classer les hyperviseurs et employer le bon vocabulaire",
      niveau: 1,
      enonce: `
<ol>
  <li>Pour chaque situation, indiquez s'il s'agit d'un hyperviseur de type 1 ou de type 2, et nommez le produit ou le moteur de virtualisation utilisé :
    <ul>
      <li>a. Proxmox VE installé sur un serveur Dell neuf ;</li>
      <li>b. Oracle VirtualBox installé sur le portable Windows 11 du technicien ;</li>
      <li>c. le rôle Hyper-V activé sur SRV-HV01, sous Windows Server 2025 ;</li>
      <li>d. VMware Workstation Pro installé sur le poste Linux d'un développeur ;</li>
      <li>e. VMware ESXi installé sur l'hôte d'un client que vous reprenez en maintenance ;</li>
      <li>f. XCP-ng installé sur un serveur de laboratoire.</li>
    </ul>
  </li>
  <li>Dans la situation c, désignez l'hôte, l'hyperviseur et deux invités, avec les noms du référentiel de Transports Durand.</li>
  <li>Un collègue affirme : « Hyper-V est forcément de type 2, puisqu'on l'active depuis Windows comme une simple fonctionnalité. » Répondez-lui en deux ou trois phrases.</li>
  <li>Pourquoi déconseille-t-on un hyperviseur de type 2 pour héberger le contrôleur de domaine de production ?</li>
</ol>`,
      correction: `
<ol>
  <li>
    <table>
      <thead><tr><th>Situation</th><th>Type</th><th>Produit ou moteur</th></tr></thead>
      <tbody>
        <tr><td>a. Proxmox VE</td><td>1</td><td>KVM, module du noyau Linux, associé à QEMU</td></tr>
        <tr><td>b. VirtualBox</td><td>2</td><td>Oracle VirtualBox, application du système hôte</td></tr>
        <tr><td>c. Hyper-V</td><td>1</td><td>Hyperviseur Microsoft, glissé sous Windows Server</td></tr>
        <tr><td>d. VMware Workstation Pro</td><td>2</td><td>Application VMware sur le système Linux du poste</td></tr>
        <tr><td>e. ESXi</td><td>1</td><td>Hyperviseur VMware (Broadcom), bare metal</td></tr>
        <tr><td>f. XCP-ng</td><td>1</td><td>Xen</td></tr>
      </tbody>
    </table>
  </li>
  <li>L'<strong>hôte</strong> est le serveur physique SRV-HV01 (10.10.99.10, VLAN 99 ADMIN). L'<strong>hyperviseur</strong> est Hyper-V. Les <strong>invités</strong> sont les systèmes installés dans les VM, par exemple Windows Server 2025 dans la VM SRV-DC01 et Debian 13 dans la VM SRV-LNX01.</li>
  <li>À l'activation du rôle, l'hyperviseur s'installe <strong>sous</strong> Windows et pilote directement le matériel. Le Windows que l'on voit devient une partition particulière, la <strong>partition parente</strong> (ou racine), qui gère les pilotes et les VM, mais n'est pas elle-même l'hyperviseur. Hyper-V est donc bien de type 1, même si on l'active depuis Windows.</li>
  <li>Un hyperviseur de type 2 n'est qu'une application : il dépend du système hôte pour accéder au matériel et partage la machine avec les autres programmes. Une mise à jour imposant un redémarrage du poste, un plantage du système hôte ou une session utilisateur fermée arrête toutes les VM. Il n'offre pas non plus les fonctions d'entreprise (haute disponibilité, migration à chaud, gestion centralisée) ; il est fait pour le poste du technicien, pas pour la production.</li>
</ol>`
    },
    {
      titre: "Diagnostiquer l'absence de virtualisation matérielle",
      niveau: 1,
      enonce: `
<p>Trois machines refusent de démarrer des VM. Pour chacune, interprétez la sortie et indiquez l'action à mener.</p>
<p><strong>Machine A</strong> : un PC de laboratoire neuf, sous Windows 11, sur lequel VirtualBox affiche « VT-x is not available » (exemple représentatif) :</p>
<pre class="terminal">PS C:&#92;&gt; Get-ComputerInfo -Property "HyperV*"

HyperVisorPresent                                 : False
HyperVRequirementDataExecutionPreventionAvailable : True
HyperVRequirementSecondLevelAddressTranslation    : True
HyperVRequirementVirtualizationFirmwareEnabled    : False
HyperVRequirementVMMonitorModeExtensions          : True</pre>
<p><strong>Machine B</strong> : le portable du technicien, sous Windows 11, avec WSL 2 installé. VirtualBox démarre les VM, mais lentement, avec une petite tortue verte dans la barre d'état :</p>
<pre class="terminal">PS C:&#92;&gt; Get-ComputerInfo -Property "HyperV*"

HyperVisorPresent                                 : True
HyperVRequirementDataExecutionPreventionAvailable :
HyperVRequirementSecondLevelAddressTranslation    :
HyperVRequirementVirtualizationFirmwareEnabled    :
HyperVRequirementVMMonitorModeExtensions          :</pre>
<p><strong>Machine C</strong> : un ancien serveur sous Debian 13, sur lequel on veut installer Proxmox VE (exemple représentatif) :</p>
<pre class="terminal">$ grep -Ec '(vmx|svm)' /proc/cpuinfo
0
$ ls /dev/kvm
ls: impossible d'accéder à '/dev/kvm': Aucun fichier ou dossier de ce type</pre>
<p>Enfin, sur la machine B, les champs <code>HyperVRequirement…</code> sont vides. Un stagiaire en conclut que le processeur ne prend pas en charge la virtualisation. Qu'en pensez-vous ?</p>`,
      correction: `
<ul>
  <li><strong>Machine A</strong> : le processeur possède les extensions (<code>VMMonitorModeExtensions : True</code>) et la SLAT (<code>SecondLevelAddressTranslation : True</code>), mais <code>VirtualizationFirmwareEnabled : False</code> indique qu'elles sont <strong>désactivées dans le micrologiciel UEFI</strong>. Action : redémarrer dans les menus du micrologiciel (m01-c03) et activer l'option, nommée selon le constructeur <em>Intel Virtualization Technology</em> ou <em>SVM Mode</em>. Le processeur n'est pas en cause.</li>
  <li><strong>Machine B</strong> : <code>HyperVisorPresent : True</code> signifie qu'un hyperviseur Microsoft est déjà actif ; ici, c'est WSL 2 qui l'utilise. Il occupe les extensions de virtualisation et VirtualBox fonctionne <em>au-dessus</em> de la plateforme d'hyperviseur Windows, d'où la tortue verte et les performances réduites. Deux choix : accepter ce fonctionnement dégradé pour un laboratoire, ou renoncer aux fonctions qui utilisent l'hyperviseur (Hyper-V, WSL 2, sécurité basée sur la virtualisation). Désactiver la sécurité basée sur la virtualisation affaiblit la protection du poste : ce n'est pas une décision à prendre seul.</li>
  <li><strong>Machine C</strong> : 0 processeur logique doté de <code>vmx</code> ou <code>svm</code>, et pas de <code>/dev/kvm</code> : les extensions sont absentes ou désactivées. On vérifie d'abord le micrologiciel ; si l'option n'existe pas, le processeur est trop ancien et ce serveur ne peut pas devenir un hôte Proxmox VE.</li>
  <li><strong>Remarque du stagiaire</strong> : elle est fausse. Quand un hyperviseur est déjà actif, Windows ne peut plus tester les prérequis et laisse ces champs vides. C'est au contraire la preuve que la virtualisation matérielle fonctionne. Le message « VT-x is not available » a toujours deux causes possibles à vérifier : option désactivée dans l'UEFI, ou extensions déjà occupées par Hyper-V.</li>
</ul>`
    },
    {
      titre: "Mesurer la surallocation du stockage de SRV-HV01",
      niveau: 2,
      enonce: `
<p>Le volume D: de SRV-HV01 offre 3 000 Go utilisables. Tous les disques virtuels y sont en provisionnement dynamique. Relevé du jour :</p>
<table>
  <thead><tr><th>Élément</th><th>Taille déclarée</th><th>Espace réellement occupé</th></tr></thead>
  <tbody>
    <tr><td>SRV-DC01, disque système</td><td>100 Go</td><td>38 Go</td></tr>
    <tr><td>SRV-DC02, disque système</td><td>100 Go</td><td>36 Go</td></tr>
    <tr><td>SRV-FIC01, disques système et données</td><td>3 000 Go</td><td>1 650 Go</td></tr>
    <tr><td>SRV-LNX01</td><td>200 Go</td><td>74 Go</td></tr>
    <tr><td>SRV-SUP01</td><td>300 Go</td><td>182 Go</td></tr>
    <tr><td>Point de contrôle de SRV-FIC01, créé il y a deux mois (fichier de différenciation)</td><td>sans objet</td><td>310 Go</td></tr>
    <tr><td>Images ISO d'installation</td><td>sans objet</td><td>140 Go</td></tr>
  </tbody>
</table>
<ol>
  <li>Calculez le total déclaré et le taux de surallocation du volume.</li>
  <li>Calculez l'occupation réelle, en Go et en pourcentage. L'alerte de supervision réglée à 80 % doit-elle se déclencher ?</li>
  <li>La direction prévoit de numériser 600 Go d'archives sur SRV-FIC01. Que se passera-t-il sans action préalable ? Décrivez ce que verront les utilisateurs et ce qu'affichera la console Hyper-V.</li>
  <li>Proposez des actions immédiates et des mesures durables.</li>
  <li>Un collègue propose de passer le disque de données de SRV-FIC01 en taille fixe « pour ne plus jamais saturer ». Est-ce faisable tel quel ? Que révèle cette proposition ?</li>
</ol>`,
      correction: `
<ol>
  <li>Total déclaré : 100 + 100 + 3 000 + 200 + 300 = <strong>3 700 Go</strong>. Taux de surallocation : 3 700 / 3 000 ≈ <strong>123 %</strong>. Les VM croient disposer de 700 Go de plus que ce qui existe.</li>
  <li>Occupation réelle : 38 + 36 + 1 650 + 74 + 182 = 1 980 Go pour les disques, plus 310 Go de point de contrôle et 140 Go d'ISO, soit <strong>2 430 Go</strong>, c'est-à-dire 2 430 / 3 000 = <strong>81 %</strong>. L'alerte à 80 % se déclenche : il reste 570 Go.</li>
  <li>600 Go à écrire pour 570 Go libres : le volume atteint 100 % en cours de numérisation. L'hyperviseur ne peut plus agrandir les disques dynamiques ; pour éviter de corrompre les données, il <strong>suspend les VM</strong> qui tentent d'écrire, et la console Hyper-V les affiche à l'état <strong>« Interrompu-Critique »</strong> (<em>Paused-Critical</em>). Les utilisateurs perdent l'accès aux fichiers, et, si les contrôleurs de domaine sont aussi suspendus, l'ouverture de session et la résolution DNS échouent. Ce n'est pas seulement SRV-FIC01 qui s'arrête : toutes les VM du volume qui écrivent sont touchées. C'est le scénario du cas réel du cabinet d'architectes.</li>
  <li>
    <ul>
      <li><strong>Immédiatement</strong> : déplacer les ISO sur un autre support (140 Go récupérés) ; traiter le point de contrôle oublié de deux mois : sa suppression fusionne le fichier de différenciation dans le disque parent (mécanisme détaillé en m11-c04), opération à planifier hors des heures de travail et à surveiller, car le disque parent peut lui-même grossir pendant la fusion. Reporter la numérisation tant que l'espace n'est pas garanti.</li>
      <li><strong>Durablement</strong> : conserver l'alerte à 80 % et en ajouter une critique, à 90 % par exemple ; signaler chaque matin les points de contrôle de plus de 72 heures ; tenir à jour un tableau « déclaré / occupé » ; prévoir l'achat de disques avant que l'occupation réelle n'approche du seuil, en tenant compte de la croissance prévisible de SRV-FIC01.</li>
    </ul>
  </li>
  <li>Non : un disque de taille fixe de 3 000 Go réserve tout son espace à la création, et le volume entier n'en fait que 3 000 Go, déjà occupés à 81 %. La création échouerait. La proposition révèle que la taille déclarée de SRV-FIC01 n'a jamais été dimensionnée : le provisionnement épais oblige à des tailles honnêtes. La bonne démarche consiste à fixer une taille réaliste (croissance sur deux ou trois ans), à agrandir le stockage physique en conséquence, puis à choisir le mode : fin et supervisé, ou épais pour supprimer tout risque de débordement sur ce disque.</li>
</ol>`
    },
    {
      titre: "Choisir le format, le provisionnement et les pilotes",
      niveau: 2,
      enonce: `
<p>Pour chaque situation, indiquez le format de disque ou le pilote adapté et justifiez en une ou deux phrases.</p>
<ol>
  <li>Un client migre une VM Debian de VMware ESXi vers Proxmox VE. Son disque est au format VMDK et la VM utilise les VMware Tools.</li>
  <li>Vous installez Windows Server 2025 dans une VM Proxmox VE dont le disque est déclaré en virtio-scsi. À l'étape du choix du disque, l'installateur n'en propose aucun.</li>
  <li>Sur Proxmox VE, le bouton d'arrêt d'une VM Debian 13 ne fait rien et l'interface n'affiche pas son adresse IP. Le paquet <code>qemu-guest-agent</code> est pourtant installé et le service actif.</li>
  <li>Une ancienne VM Hyper-V utilise un disque VHD de 1,9 To, qui doit passer à 2,5 To.</li>
  <li>Une VM Debian 13 tourne sur ESXi sans aucun outil invité.</li>
  <li>Vous montez sur votre poste un laboratoire VirtualBox de cinq VM, sur un SSD de 500 Go peu rempli.</li>
  <li>Un collègue juge les pilotes paravirtualisés « facultatifs puisque la VM fonctionne sans ». Citez trois conséquences de leur absence.</li>
</ol>`,
      correction: `
<ol>
  <li>Convertir le VMDK au format de Proxmox VE : <strong>qcow2</strong> sur un stockage de type répertoire, ou <strong>raw</strong> sur LVM-thin ou ZFS, qui gèrent eux-mêmes le provisionnement fin et les snapshots (outil <code>qemu-img convert</code> ou assistant d'import de Proxmox VE). Après la conversion, adapter les pilotes au nouvel hyperviseur : retirer les VMware Tools et installer l'agent invité QEMU ; les pilotes virtio sont déjà dans le noyau Linux.</li>
  <li>Windows ne contient pas les pilotes virtio : sans eux, il ne voit pas le contrôleur virtio-scsi. Monter l'ISO <strong>virtio-win</strong> comme second lecteur et charger le pilote depuis l'écran de choix du disque (procédure détaillée en m11-c03).</li>
  <li>Le paquet ne suffit pas : il faut cocher l'option <strong>« QEMU Guest Agent »</strong> dans les options de la VM, puis <strong>arrêter et redémarrer complètement</strong> la VM (un redémarrage depuis l'invité ne suffit pas) pour que le canal de communication soit créé.</li>
  <li>Le format VHD est limité à 2 To : convertir en <strong>VHDX</strong> (cmdlet <code>Convert-VHD</code>), qui va jusqu'à 64 To et résiste mieux aux coupures de courant grâce à sa journalisation, puis agrandir le disque.</li>
  <li>Installer le paquet <strong><code>open-vm-tools</code></strong>, équivalent libre des VMware Tools : arrêt propre depuis la console, remontée de l'adresse IP, synchronisation.</li>
  <li>Format <strong>VDI</strong>, natif de VirtualBox, en <strong>provisionnement dynamique</strong> : cinq disques de 50 Go déclarés n'occupent que les quelques Go réellement écrits. La surallocation est acceptable sur un laboratoire, à condition de surveiller l'espace libre du SSD.</li>
  <li>Débits disque et réseau médiocres, car l'hyperviseur émule de vieux périphériques (carte e1000, contrôleur IDE ou SATA) au prix de beaucoup de processeur ; pas d'arrêt propre depuis la console de l'hyperviseur ; pas de remontée de l'adresse IP ; pas de sauvegarde cohérente des applications (sous Hyper-V, le service invité de sauvegarde par VSS). Dans le cas du disque virtio sous Windows, l'installation est même impossible.</li>
</ol>`
    },
    {
      titre: "Dimensionner une nouvelle VM et garantir la continuité",
      niveau: 3,
      enonce: `
<p>SRV-HV01 dispose de deux processeurs de 16 cœurs avec hyperthreading et de 256 Go de mémoire. Il héberge :</p>
<table>
  <thead><tr><th>VM</th><th>vCPU</th><th>Mémoire</th></tr></thead>
  <tbody>
    <tr><td>SRV-DC01</td><td>2</td><td>8 Go</td></tr>
    <tr><td>SRV-DC02</td><td>2</td><td>8 Go</td></tr>
    <tr><td>SRV-FIC01</td><td>4</td><td>16 Go</td></tr>
    <tr><td>SRV-LNX01</td><td>4</td><td>8 Go</td></tr>
    <tr><td>SRV-SUP01</td><td>4</td><td>16 Go</td></tr>
  </tbody>
</table>
<p>Un prestataire demande, pour un serveur de sessions Bureau à distance destiné aux dix exploitants de l'agence, une VM de <strong>24 vCPU et 192 Go</strong>, « pour être tranquille ».</p>
<ol>
  <li>Combien de threads l'hôte offre-t-il ? Calculez le total de vCPU avec la nouvelle VM : la surallocation du processeur est-elle un problème ?</li>
  <li>Que penser des 24 vCPU attribués à une seule VM ?</li>
  <li>Calculez la mémoire attribuée avec la nouvelle VM. Que dit la règle prudente du cours ? Proposez une démarche de dimensionnement.</li>
  <li>Indépendamment de ce projet, les utilisateurs se plaignent de lenteurs de l'application de SRV-LNX01. Dans la VM, <code>top</code> affiche (exemple représentatif) :
<pre class="terminal">%Cpu(s): 41.2 us,  6.3 sy,  0.0 ni, 15.1 id,  1.8 wa,  0.0 hi,  0.4 si, 35.2 st</pre>
  Un collègue propose de passer SRV-LNX01 à 8 vCPU. Votre avis ?</li>
  <li>La direction veut acheter un second hôte. Pour chaque besoin, nommez le mécanisme adapté : (a) mettre à jour le micrologiciel de SRV-HV01 sans interrompre les services ; (b) que les VM redémarrent seules si un hôte tombe en panne ; (c) disposer sur un autre site d'une copie des VM, à quelques minutes près, en cas d'incendie.</li>
  <li>Le directeur conclut : « Avec la réplication, nous pourrons arrêter les sauvegardes. » Répondez-lui.</li>
</ol>`,
      correction: `
<ol>
  <li>2 × 16 cœurs = 32 cœurs, soit <strong>64 threads</strong> avec l'hyperthreading. Total : 2 + 2 + 4 + 4 + 4 = 16 vCPU aujourd'hui, <strong>40 vCPU</strong> avec la nouvelle VM. C'est moins que le nombre de threads : aucune surallocation, donc aucun problème global. Le cours rappelle d'ailleurs que 48 vCPU sur 32 threads restent courants pour des serveurs peu chargés.</li>
  <li>Le problème n'est pas le total, mais la taille de cette VM. Plus une VM a de vCPU, plus l'hyperviseur doit trouver de cœurs libres pour la faire avancer : elle attend davantage son tour, et <strong>trop de vCPU peut la ralentir</strong>. Dix sessions bureautiques ne justifient pas 24 vCPU : partir d'une valeur modeste, 4 vCPU par exemple, mesurer, puis augmenter seulement si la mesure le justifie.</li>
  <li>Mémoire actuelle : 8 + 8 + 16 + 8 + 16 = 56 Go ; avec la VM demandée : <strong>248 Go</strong> sur 256 Go. La règle prudente impose que la somme de la mémoire des VM, <strong>plus</strong> la mémoire nécessaire à l'hyperviseur lui-même, reste inférieure à la mémoire physique : avec 8 Go seulement pour l'hyperviseur, la règle n'est pas tenue, et il ne reste aucune marge pour une future VM ni pour accueillir les VM d'un autre hôte. Démarche : demander au prestataire la consommation par session constatée chez ses autres clients, dimensionner sur cette base avec une marge (quelques dizaines de Go suffisent largement pour dix sessions), puis surveiller l'utilisation réelle et ajuster.</li>
  <li><code>st</code> (<em>steal</em>) à 35 % : pendant plus d'un tiers du temps, la VM voulait s'exécuter mais l'hyperviseur ne lui a pas donné de cœur physique. La lenteur vient de la <strong>contention sur l'hôte</strong>, pas d'un manque de vCPU dans l'invité. Ajouter des vCPU aggraverait le problème, puisque la VM aurait encore plus de mal à obtenir des cœurs libres. Il faut chercher sur l'hôte quelles VM consomment le processeur au même moment, puis rééquilibrer (réduire les vCPU inutiles, déplacer une charge, ajouter un hôte).</li>
  <li>(a) <strong>Migration à chaud</strong> (<em>live migration</em>) : on déplace les VM en fonctionnement vers le second hôte, on fait la maintenance, puis on les ramène, sans interruption perceptible. (b) <strong>Haute disponibilité</strong> : dans un cluster à stockage partagé, les VM d'un hôte tombé sont redémarrées automatiquement sur l'autre, avec une interruption de quelques minutes. (c) <strong>Réplication</strong> : une copie tenue à jour avec quelques minutes de décalage, que l'on démarre en cas de sinistre ; c'est l'outil de PRA le moins coûteux (Réplica Hyper-V en m11-c02).</li>
  <li>Non. La réplication reproduit fidèlement, en quelques minutes, tout ce qui arrive à la VM d'origine : une suppression accidentelle, une corruption ou un chiffrement par rançongiciel se retrouvent dans la copie. Seule une <strong>sauvegarde versionnée et isolée</strong> permet de revenir à l'état d'avant l'incident (m12-c01). La réplication et la haute disponibilité protègent contre la panne matérielle ou le sinistre ; la sauvegarde protège contre la perte ou l'altération des données. Il faut les deux.</li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Lequel de ces produits est un hyperviseur de type 2 ?", choix: ["Proxmox VE", "VMware ESXi", "Oracle VirtualBox", "Microsoft Hyper-V"], bonne: 2, explication: "VirtualBox est une application installée sur un système hôte (Windows, Linux, macOS) : c'est un hyperviseur hébergé, de type 2. Proxmox VE (KVM), ESXi et Hyper-V s'exécutent directement sur le matériel : type 1." },
      { q: "Pourquoi Hyper-V est-il classé parmi les hyperviseurs de type 1, alors qu'on l'active depuis Windows ?", choix: ["Parce qu'il est livré avec toutes les éditions de Windows Server", "Windows devient une partition parente au-dessus de lui", "Parce qu'il n'exécute que des systèmes invités récents", "Parce qu'il remplace le micrologiciel UEFI"], bonne: 1, explication: "À l'activation, l'hyperviseur se glisse sous Windows et pilote le matériel ; le système visible devient la partition parente (racine), qui gère pilotes et VM. Le mode de livraison ou les invités pris en charge ne définissent pas le type." },
      { q: "Quelle fonction du processeur Hyper-V exige-t-il en plus de VT-x ou AMD-V ?", choix: ["La SLAT (EPT chez Intel, RVI chez AMD)", "L'IOMMU (VT-d chez Intel, AMD-Vi chez AMD)", "L'hyperthreading", "Un processeur d'au moins 16 cœurs"], bonne: 0, explication: "La traduction d'adresses de second niveau (SLAT) permet au processeur de traduire lui-même les adresses mémoire des invités ; Hyper-V l'exige. L'IOMMU ne sert qu'à attribuer directement un périphérique PCIe à une VM (passthrough)." },
      { q: "Sur un PC récent où WSL 2 est actif, VirtualBox affiche « VT-x is not available ». Que vérifiez-vous en premier ?", choix: ["Que le processeur n'est pas trop ancien pour la version actuelle de VirtualBox", "Que la VM dispose d'au moins 4 Go de mémoire", "Que VirtualBox a été installé en mode administrateur", "L'option de l'UEFI et la présence d'un hyperviseur Microsoft actif"], bonne: 3, explication: "Ce message a deux causes possibles : extensions désactivées dans le micrologiciel, ou déjà occupées par l'hyperviseur Microsoft (Hyper-V, WSL 2, VBS). Avec WSL 2 actif, la seconde est probable. On vérifie les deux avant d'accuser le processeur." },
      { q: "Sur un serveur Linux, grep -Ec '(vmx|svm)' /proc/cpuinfo renvoie 0. Que pouvez-vous en conclure ?", choix: ["Le module KVM est chargé et prêt", "Les extensions sont absentes ou désactivées", "Aucune machine virtuelle n'est en cours d'exécution sur ce serveur", "Le processeur est un modèle AMD"], bonne: 1, explication: "La commande compte les processeurs logiques dont la description contient vmx (Intel) ou svm (AMD). 0 signifie extensions absentes ou désactivées dans le micrologiciel ; /dev/kvm sera alors absent." },
      { q: "Sur un PC Windows 11, Get-ComputerInfo indique HyperVisorPresent : True et les champs HyperVRequirement sont vides. Que faut-il en penser ?", choix: ["Le processeur ne prend pas en charge la virtualisation matérielle", "La commande a échoué faute de droits d'administrateur", "Un hyperviseur est actif : la virtualisation fonctionne", "Il faut activer VT-x dans l'UEFI"], bonne: 2, explication: "Quand un hyperviseur est déjà actif, Windows ne peut plus tester les prérequis et laisse ces champs vides : c'est la preuve que la virtualisation matérielle est disponible et utilisée." },
      { q: "Vous installez Windows Server 2025 sur Proxmox VE avec un disque virtio-scsi, et l'installateur ne voit aucun disque. Que faites-vous ?", choix: ["Vous chargez le pilote depuis l'ISO virtio-win", "Vous convertissez le disque au format VHDX", "Vous installez qemu-guest-agent sur l'hôte", "Vous passez le disque en provisionnement épais"], bonne: 0, explication: "Windows ne contient pas les pilotes virtio : on monte l'ISO virtio-win comme second lecteur et on charge le pilote à l'étape du choix du disque. L'agent invité s'installe dans l'invité, après l'installation." },
      { q: "Sur Proxmox VE, qemu-guest-agent est installé et actif dans une VM Debian, mais l'interface n'affiche toujours pas son adresse IP. Que manque-t-il ?", choix: ["L'installation du paquet open-vm-tools dans l'invité Debian", "Un redémarrage du service SSH de la VM", "La conversion préalable du disque de la VM du format raw au format qcow2", "L'option QEMU Guest Agent, puis un arrêt et un démarrage complets"], bonne: 3, explication: "Il faut aussi cocher l'option QEMU Guest Agent dans les options de la VM, puis arrêter et redémarrer complètement la VM pour créer le canal de communication. open-vm-tools est destiné à VMware." },
      { q: "En production, quelle ressource supporte le moins bien la surallocation ?", choix: ["Le processeur", "La mémoire", "Le nombre de cartes réseau virtuelles"], bonne: 1, explication: "Un cœur se partage dans le temps entre les VM, une page mémoire utilisée ne le peut pas. Au-delà du ballon et de la déduplication, l'hyperviseur doit compresser ou échanger sur disque, ce qui effondre les performances. En PME, la mémoire attribuée plus celle de l'hyperviseur reste sous la mémoire physique." },
      { q: "Un lundi matin, quatre VM Hyper-V sont à l'état Interrompu-Critique. Quelle est la cause la plus probable ?", choix: ["Une mise à jour de Windows Server en attente", "Une carte réseau virtuelle déconnectée", "Le volume qui porte leurs disques dynamiques est plein", "Une licence d'évaluation de Windows Server arrivée à expiration ce week-end"], bonne: 2, explication: "Quand l'espace physique est épuisé, l'hyperviseur ne peut plus écrire : il suspend les VM concernées pour éviter la corruption de leurs données. C'est la panne classique du provisionnement fin non supervisé, souvent aggravée par un point de contrôle oublié." },
      { q: "Un disque virtuel dynamique de 100 Go contient 12 Go de données. Quelle place occupe-t-il sur l'hôte ?", choix: ["100 Go, réservés dès la création", "Environ 12 Go", "50 Go, la moitié de sa taille déclarée"], bonne: 1, explication: "En provisionnement fin (disque dynamique), le fichier ne grossit qu'au fur et à mesure des écritures. C'est un disque de taille fixe (provisionnement épais) qui réserverait les 100 Go à la création." },
      { q: "Vous devez créer sous Hyper-V un disque de données de 3 To. Quel format retenez-vous ?", choix: ["VHDX, qui va jusqu'à 64 To", "VHD, le format historique", "qcow2, pour ses snapshots internes", "VDI, plus compact"], bonne: 0, explication: "Le VHD est limité à 2 To et ne sert plus qu'à la compatibilité. VHDX, format par défaut d'Hyper-V, va jusqu'à 64 To et se protège mieux des coupures de courant. qcow2 et VDI sont les formats de KVM et de VirtualBox." },
      { q: "Vous devez mettre à jour le micrologiciel d'un hôte d'un cluster sans interrompre les services. Quel mécanisme utilisez-vous ?", choix: ["La haute disponibilité, qui redémarre les VM ailleurs", "La réplication vers un autre site", "La restauration depuis une sauvegarde", "La migration à chaud vers un autre hôte"], bonne: 3, explication: "La migration à chaud déplace les VM en fonctionnement sans interruption perceptible : on vide l'hôte avant la maintenance. La haute disponibilité redémarre les VM après une panne, donc avec une interruption de quelques minutes." },
      { q: "Dans une VM Linux lente, top affiche 35 % dans la colonne st. Quelle conclusion en tirez-vous ?", choix: ["La VM manque de vCPU : il faut lui en ajouter deux ou quatre de plus", "Le disque de la VM est saturé", "La VM attend des cœurs que l'hôte, surchargé, ne lui donne pas", "La VM swappe faute de mémoire"], bonne: 2, explication: "st (steal) mesure le temps pendant lequel la VM voulait s'exécuter sans obtenir de cœur physique : c'est de la contention sur l'hôte. Ajouter des vCPU l'aggraverait ; l'attente disque se lit dans la colonne wa." }
    ]
  },
  tp: {
    titre: "Préparer son poste à la virtualisation et observer une VM de près",
    duree: "2 h",
    objectif: "Vérifier la prise en charge de la virtualisation matérielle sur son poste, créer une VM Debian 13 sous VirtualBox avec un disque dynamique, observer la croissance du disque, comparer une carte réseau émulée et une carte paravirtualisée, puis calculer la surallocation de son propre laboratoire.",
    materiel: [
      "Un PC Windows 11 avec au moins 8 Go de mémoire et 40 Go d'espace libre",
      "Oracle VirtualBox 7 (gratuit) ; l'Extension Pack n'est pas nécessaire",
      "L'image ISO d'installation de Debian 13 (netinst)",
      "Une VM DEB-TEST : 2 vCPU, 2 Go de mémoire, disque VDI dynamique de 20 Go, réseau NAT"
    ],
    etapes: [
      { titre: "Vérifier les prérequis matériels", html: `
<p>Ouvrez le Gestionnaire des tâches, onglet Performance, puis Processeur, et relevez la ligne « Virtualisation ». Dans une console PowerShell :</p>
<pre><code class="lang-powershell">Get-ComputerInfo -Property "HyperV*"
(Get-CimInstance Win32_ComputerSystem).HypervisorPresent</code></pre>
<p>Interprétez le résultat avec le tableau suivant et notez-le dans votre compte rendu :</p>
<table>
  <thead><tr><th>Ce que vous lisez</th><th>Signification</th></tr></thead>
  <tbody>
    <tr><td><code>HyperVisorPresent : True</code>, champs <code>HyperVRequirement…</code> vides</td><td>Un hyperviseur Microsoft est déjà actif (Hyper-V, WSL 2, sécurité basée sur la virtualisation) : la virtualisation fonctionne, VirtualBox tournera au-dessus</td></tr>
    <tr><td><code>VirtualizationFirmwareEnabled : False</code></td><td>Extensions désactivées dans l'UEFI : passez à l'étape 2</td></tr>
    <tr><td>Tous les champs à <code>True</code></td><td>Extensions disponibles et libres</td></tr>
  </tbody>
</table>` },
      { titre: "Activer les extensions dans le micrologiciel si nécessaire", html: `
<p>Uniquement si l'étape 1 l'exige : redémarrez dans les menus du micrologiciel (touche propre au constructeur, ou Paramètres, Système, Récupération, Démarrage avancé, puis Paramètres du microprogramme UEFI). Cherchez l'option <em>Intel Virtualization Technology</em> (Intel) ou <em>SVM Mode</em> (AMD), activez-la, enregistrez et redémarrez. Relancez les commandes de l'étape 1 : <code>VirtualizationFirmwareEnabled</code> doit être passé à <code>True</code>. Notez l'emplacement exact de l'option sur votre modèle : c'est une information précieuse pour le jour où un poste du parc posera le même problème.</p>` },
      { titre: "Créer la VM DEB-TEST", html: `
<p>Installez VirtualBox, puis créez une VM nommée <code>DEB-TEST</code>, type Linux, Debian 64 bits : 2 Go de mémoire, 2 processeurs, disque dur virtuel au format <strong>VDI</strong>, de 20 Go, <strong>alloué dynamiquement</strong> (ne cochez pas la préallocation complète). Laissez la carte réseau en mode NAT. Avant de démarrer la VM, ouvrez le dossier de la VM (par défaut <code>C:&#92;Users&#92;&lt;votre compte&gt;&#92;VirtualBox VMs&#92;DEB-TEST</code>) et relevez la taille du fichier <code>DEB-TEST.vdi</code>.</p>
<p>Si une petite tortue verte apparaît dans la barre d'état de la VM après son démarrage, VirtualBox fonctionne au-dessus de l'hyperviseur Microsoft : notez-le, le TP reste réalisable.</p>` },
      { titre: "Installer Debian 13 et observer le disque dynamique", html: `
<p>Installez Debian 13 sans environnement graphique (seulement « serveur SSH » et « utilitaires usuels du système »), avec un compte administrateur et un mot de passe robuste de votre choix. Relevez de nouveau la taille de <code>DEB-TEST.vdi</code> : elle correspond à peu près à l'espace écrit par l'installation, loin des 20 Go déclarés.</p>
<p>Dans la VM, écrivez 2 Go de données aléatoires, puis relevez la taille du fichier sur l'hôte :</p>
<pre><code class="lang-bash">df -h /
dd if=/dev/urandom of=/var/tmp/essai.bin bs=1M count=2048 status=progress
sync
df -h /</code></pre>
<p>Le fichier VDI a grossi d'environ 2 Go. Supprimez ensuite le fichier dans l'invité (<code>sudo rm /var/tmp/essai.bin</code>) et relevez une dernière fois la taille du VDI : elle ne diminue pas. Notez la conséquence pour la supervision d'un hôte en provisionnement fin : l'espace écrit un jour reste occupé sur l'hôte, même si l'invité le libère.</p>` },
      { titre: "Vérifier la virtualisation vue depuis l'invité", html: `
<p>Dans la VM, lancez les commandes de vérification du cours :</p>
<pre><code class="lang-bash">grep -Ec '(vmx|svm)' /proc/cpuinfo
ls /dev/kvm
nproc
free -h</code></pre>
<p>Comparez avec l'hôte : la VM voit 2 processeurs et environ 2 Go de mémoire, quel que soit le matériel réel. Si <code>grep</code> renvoie 0 et que <code>/dev/kvm</code> est absent, l'invité ne dispose pas des extensions de virtualisation : il ne pourrait pas lui-même héberger des VM accélérées. C'est le comportement normal par défaut ; la virtualisation imbriquée, qui lève cette limite, est présentée en m11-c02.</p>` },
      { titre: "Comparer carte émulée et carte paravirtualisée", html: `
<p>Dans la VM, installez si nécessaire <code>pciutils</code>, puis identifiez la carte réseau :</p>
<pre><code class="lang-bash">sudo apt install pciutils
lspci | grep -i -E 'ethernet|network'
ip -br link</code></pre>
<p>Par défaut, VirtualBox présente une carte Intel PRO/1000 <strong>émulée</strong> (lignes contenant <code>Intel Corporation 82540EM</code>). Arrêtez la VM, puis dans Configuration, Réseau, Avancé, choisissez le type de carte <em>Paravirtualized Network (virtio-net)</em> (libellé selon la langue de VirtualBox). Redémarrez : <code>lspci</code> affiche désormais une ligne contenant <code>Virtio</code>, et la carte fonctionne immédiatement, car le pilote virtio est intégré au noyau Linux. Vérifiez l'accès réseau (<code>ping -c 3 deb.debian.org</code>). Notez ce qui se passerait avec un invité Windows : sans pilote virtio installé, la carte ne serait pas reconnue.</p>` },
      { titre: "Calculer la surallocation de votre laboratoire", html: `
<p>Relevez la mémoire et le nombre de processeurs logiques de votre poste (Gestionnaire des tâches), puis préparez le tableau des VM que vous prévoyez pour la suite du module : DEB-TEST, puis un contrôleur de domaine Windows Server 2025, SRV-LNX01 et un poste Windows 11. Pour chaque VM, indiquez vCPU, mémoire et taille de disque déclarée.</p>
<ul>
  <li>Mémoire : la somme attribuée aux VM allumées simultanément, plus ce qu'il faut à Windows et à vos applications (comptez au moins 4 Go), reste-t-elle sous la mémoire physique ?</li>
  <li>Processeur : combien de vCPU au total, pour combien de processeurs logiques ?</li>
  <li>Disque : taille totale déclarée, espace libre réel de votre disque, taux de surallocation.</li>
</ul>
<p>Concluez : quelles VM pourrez-vous faire tourner en même temps ?</p>` }
    ],
    verification: [
      "L'état de la virtualisation matérielle du poste est relevé et correctement interprété (extensions disponibles, désactivées dans l'UEFI, ou déjà utilisées par un hyperviseur Microsoft)",
      "La VM DEB-TEST fonctionne avec un disque VDI dynamique dont la taille sur l'hôte a été relevée à la création, après l'installation, après l'écriture de 2 Go et après leur suppression",
      "Le passage de la carte émulée Intel à la carte virtio-net est constaté avec lspci, et l'accès réseau fonctionne",
      "Le tableau de surallocation du laboratoire est rempli, avec une conclusion argumentée sur les VM utilisables simultanément"
    ],
    pourAllerPlusLoin: `
<p>Dans le gestionnaire de médias virtuels de VirtualBox (menu Fichier ou Outils, selon la version), comparez la taille virtuelle et la taille réelle de <code>DEB-TEST.vdi</code>. Créez ensuite un second disque de 2 Go en préallocation complète, attachez-le à la VM et comparez les deux fichiers sur l'hôte. Enfin, si une machine Linux avec un processeur récent est disponible, vérifiez avec <code>grep -Ec '(vmx|svm)' /proc/cpuinfo</code>, <code>lscpu</code> et <code>ls /dev/kvm</code> qu'elle pourrait servir d'hôte Proxmox VE (m11-c03).</p>`
  }
});

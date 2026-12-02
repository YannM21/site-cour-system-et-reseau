COURSE.registerExos({
  id: "m01-c01",
  exercices: [
    {
      titre: "Associer chaque composant à son rôle",
      niveau: 1,
      enonce: `
<p>Associez chaque composant (colonne de gauche) à son rôle (colonne de droite).</p>
<table>
  <thead><tr><th>Composant</th><th>Rôle</th></tr></thead>
  <tbody>
    <tr><td>1. Chipset</td><td>A. Maintenir l'horloge quand la machine est débranchée</td></tr>
    <tr><td>2. VRM</td><td>B. Exécuter les instructions des programmes</td></tr>
    <tr><td>3. Pile CMOS</td><td>C. Gérer une partie des entrées/sorties (SATA, USB, PCIe secondaires)</td></tr>
    <tr><td>4. Processeur</td><td>D. Contenir les programmes et les données en cours d'utilisation</td></tr>
    <tr><td>5. Mémoire vive</td><td>E. Fournir au processeur une tension basse et stable</td></tr>
    <tr><td>6. Bloc d'alimentation</td><td>F. Convertir le courant secteur en 12 V, 5 V et 3,3 V</td></tr>
  </tbody>
</table>`,
      correction: `
<p><strong>1-C, 2-E, 3-A, 4-B, 5-D, 6-F.</strong></p>
<ul>
  <li>Le <strong>chipset</strong> complète le processeur pour les entrées/sorties : depuis que le contrôleur mémoire et les principales voies PCIe sont intégrés au processeur, il gère surtout les ports SATA, une partie des ports USB et des voies PCIe secondaires.</li>
  <li>Le <strong>VRM</strong> transforme le 12 V fourni par le connecteur EPS en une tension proche de 1 V. Sa qualité conditionne la stabilité du processeur sous forte charge.</li>
  <li>La <strong>pile CMOS</strong> n'alimente que l'horloge temps réel (et, sur les cartes anciennes, la mémoire des réglages) quand le poste est hors tension.</li>
  <li>Piège classique : confondre l'alimentation (F), qui convertit le courant secteur, et le VRM (E), qui adapte une tension continue déjà convertie pour le seul processeur.</li>
</ul>`
    },
    {
      titre: "Lire un inventaire mémoire PowerShell",
      niveau: 1,
      enonce: `
<p>Un utilisateur se plaint de lenteurs. Vous exécutez à distance les commandes suivantes sur son poste, un mini-PC :</p>
<pre class="terminal">PS&gt; Get-CimInstance Win32_PhysicalMemory | Select-Object DeviceLocator, Capacity, Speed, PartNumber

DeviceLocator Capacity   Speed PartNumber
------------- --------   ----- ----------
DIMM 1        8589934592  3200 M471A1K43DB1-CWE

PS&gt; (Get-CimInstance Win32_PhysicalMemoryArray).MemoryDevices
2</pre>
<ol>
  <li>Quelle quantité de mémoire est installée, en Go ?</li>
  <li>Combien d'emplacements mémoire le poste possède-t-il, et combien sont libres ?</li>
  <li>Sachant que la référence <code>M471A1K43DB1-CWE</code> correspond à une barrette DDR4 SO-DIMM de 8 Go à 3200 MT/s, que commandez-vous pour passer à 16 Go ?</li>
</ol>`,
      correction: `
<ol>
  <li><strong>8 Go.</strong> La capacité est exprimée en octets : 8 589 934 592 = 8 × 1024 × 1024 × 1024 octets, soit 8 Gio (on parle couramment de 8 Go).</li>
  <li><strong>Deux emplacements</strong> (<code>MemoryDevices</code> vaut 2), dont <strong>un seul est occupé</strong> (une seule ligne, en DIMM 1). Un emplacement est donc libre.</li>
  <li>Une <strong>barrette DDR4 SO-DIMM de 8 Go à 3200 MT/s</strong>, idéalement la même référence. Deux barrettes identiques fonctionnent en double canal (<em>dual channel</em>), ce qui améliore aussi les performances de la puce graphique intégrée. Une barrette DIMM (format poste fixe) ou DDR5 ne rentrerait pas.</li>
</ol>
<p>Notez la démarche : on vérifie le format, la génération et le nombre d'emplacements libres <strong>avant</strong> de commander, sans ouvrir la machine.</p>`
    },
    {
      titre: "Dimensionner une alimentation",
      niveau: 2,
      enonce: `
<p>Le bureau d'études d'une PME cliente veut monter une station de travail de CAO avec :</p>
<ul>
  <li>un processeur d'une consommation maximale de 125 W ;</li>
  <li>une carte graphique d'une consommation maximale de 285 W, alimentée par deux connecteurs PCIe 8 broches ;</li>
  <li>la carte mère, 64 Go de mémoire, deux SSD NVMe et les ventilateurs : 60 W au total.</li>
</ul>
<ol>
  <li>Calculez la consommation maximale estimée.</li>
  <li>Appliquez une marge de 30 % et proposez une puissance d'alimentation du commerce.</li>
  <li>Quelle certification de rendement recommandez-vous pour un poste allumé dix heures par jour, et pourquoi ?</li>
  <li>Quels connecteurs l'alimentation doit-elle obligatoirement fournir ?</li>
</ol>`,
      correction: `
<ol>
  <li>125 + 285 + 60 = <strong>470 W</strong>.</li>
  <li>470 × 1,3 = 611 W. On retient la puissance standard immédiatement supérieure : <strong>650 W</strong>, voire <strong>750 W</strong> pour absorber les pics brefs de consommation des cartes graphiques récentes et garder une réserve pour une évolution.</li>
  <li>Une certification <strong>80 PLUS Gold</strong> au minimum : à 87-90 % de rendement, moins d'énergie est perdue en chaleur, donc la facture électrique, le bruit et l'échauffement diminuent. Sur un poste allumé dix heures par jour pendant plusieurs années, le surcoût initial est amorti.</li>
  <li>Un connecteur <strong>ATX 24 broches</strong> (carte mère), au moins un connecteur <strong>EPS 4+4 broches</strong> (processeur) et <strong>deux connecteurs PCIe 8 broches (6+2)</strong> pour la carte graphique. Les SSD NVMe sont alimentés par la carte mère via le port M.2 : aucun connecteur SATA d'alimentation n'est nécessaire pour eux.</li>
</ol>`
    },
    {
      titre: "Diagnostiquer une perte d'heure récurrente",
      niveau: 2,
      enonce: `
<p>Une assistante signale que, chaque lundi matin, son poste affiche une date en 2020, que le navigateur refuse d'ouvrir l'intranet (« Votre horloge est en retard ») et que l'ouverture de session sur le domaine échoue. Le problème disparaît après une resynchronisation manuelle de l'heure. Le poste est éteint et débranché par une multiprise à interrupteur chaque vendredi soir.</p>
<ol>
  <li>Quelle est la cause la plus probable ?</li>
  <li>Expliquez le lien entre cette cause et l'échec de l'intranet et de l'ouverture de session.</li>
  <li>Décrivez l'intervention, de la préparation à la clôture du ticket.</li>
</ol>`,
      correction: `
<ol>
  <li>La <strong>pile CMOS est usée</strong> : quand le poste est privé de courant tout le week-end, l'horloge temps réel n'est plus alimentée et repart d'une date par défaut.</li>
  <li>Les certificats HTTPS ont une période de validité : avec une date en 2020, le navigateur juge le certificat de l'intranet « pas encore valide ». L'authentification Kerberos du domaine refuse par défaut un écart d'horloge supérieur à cinq minutes entre le client et le contrôleur de domaine (voir m09-c06).</li>
  <li>Intervention :
    <ul>
      <li>relever le modèle et vérifier dans la documentation l'emplacement et le type de pile (en général CR2032) ;</li>
      <li>prévenir l'utilisatrice, sauvegarder son travail, arrêter le système, débrancher le secteur, appuyer sur le bouton d'alimentation pour décharger, se protéger de l'électricité statique ;</li>
      <li>remplacer la pile en respectant la polarité (face + visible en général) ;</li>
      <li>redémarrer, entrer dans l'UEFI pour vérifier la date et l'heure, et contrôler que les réglages (ordre de démarrage, Secure Boot) n'ont pas été réinitialisés ;</li>
      <li>vérifier sous Windows la synchronisation de l'heure, puis l'ouverture de session et l'accès à l'intranet ;</li>
      <li>clôturer le ticket en notant la cause, la pièce remplacée, et signaler que d'autres postes du même lot risquent le même problème (maintenance préventive).</li>
    </ul>
  </li>
</ol>`
    },
    {
      titre: "Planifier la mise à niveau de trois postes",
      niveau: 3,
      enonce: `
<p>Un responsable vous demande de « rendre plus rapides » trois postes avec un budget limité. Vos relevés :</p>
<table>
  <thead><tr><th>Poste</th><th>Format</th><th>Mémoire</th><th>Stockage</th><th>Remarque</th></tr></thead>
  <tbody>
    <tr><td>A</td><td>Tour micro-ATX, 2019</td><td>8 Go DDR4 (1 barrette DIMM, 4 emplacements)</td><td>Disque dur 1 To SATA</td><td>Démarrage en 3 minutes</td></tr>
    <tr><td>B</td><td>Mini-PC, 2023</td><td>16 Go DDR5 (2 × 8 Go SO-DIMM, 2 emplacements)</td><td>SSD NVMe 256 Go, plein à 95 %</td><td>Utilisateur en comptabilité</td></tr>
    <tr><td>C</td><td>Portable, 2022</td><td>8 Go soudés</td><td>SSD NVMe 512 Go</td><td>Mémoire utilisée à 95 % en permanence</td></tr>
  </tbody>
</table>
<p>Pour chaque poste, proposez l'action la plus efficace et justifiez-la. Indiquez les points à vérifier avant commande.</p>`,
      correction: `
<ul>
  <li><strong>Poste A</strong> : le goulot d'étranglement est le disque dur mécanique. Action prioritaire : <strong>remplacer le disque par un SSD</strong> (SATA 2,5 pouces, ou NVMe si la carte possède un port M.2 compatible, à vérifier dans sa documentation), avec clonage ou réinstallation. En second lieu, ajouter une barrette DDR4 DIMM de 8 Go identique pour passer à 16 Go en double canal. À vérifier : présence d'un port M.2 et protocole supporté, emplacement 2,5 pouces ou adaptateur, référence exacte de la barrette en place. Remarque : un poste de 2019 n'est pas forcément compatible Windows 11 ; vérifier le processeur et le TPM (voir m01-c03) avant d'investir.</li>
  <li><strong>Poste B</strong> : la mémoire est suffisante ; le problème est un SSD presque plein, ce qui dégrade fortement ses performances et empêche les mises à jour. Action : <strong>nettoyer</strong> (fichiers temporaires, anciennes mises à jour, données à déplacer sur le partage réseau) puis, si nécessaire, <strong>remplacer le SSD par un modèle de 512 Go ou 1 To</strong> avec clonage. À vérifier : longueur du SSD M.2 supportée (2230, 2242 ou 2280) et génération PCIe.</li>
  <li><strong>Poste C</strong> : la mémoire est soudée, donc <strong>non extensible</strong>. Actions possibles : identifier et réduire les applications gourmandes (onglets du navigateur, applications au démarrage), puis, si le besoin est durable, planifier le <strong>remplacement du portable</strong> par un modèle de 16 Go minimum. C'est un argument à présenter au responsable : sur ce poste, aucune pièce ne résoudra le problème.</li>
</ul>
<p>Dans les trois cas, la démarche est identique : <strong>mesurer</strong> (Gestionnaire des tâches, inventaire), <strong>identifier le goulot d'étranglement</strong>, vérifier la <strong>compatibilité</strong>, puis seulement commander.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Dans le modèle de von Neumann, où se trouve un programme au moment où le processeur l'exécute ?", choix: ["Sur le disque dur ou le SSD", "En mémoire vive (RAM)", "Dans le chipset", "Dans la pile CMOS"], bonne: 1, explication: "Un programme stocké sur le disque est copié en mémoire vive pour être exécuté : le processeur lit ses instructions en RAM. Le chipset gère des entrées/sorties et la pile CMOS n'alimente que l'horloge." },
      { q: "Quel composant convertit le 12 V de l'alimentation en une tension d'environ 1 V pour le processeur ?", choix: ["Le chipset", "Le bloc d'alimentation", "Le VRM de la carte mère", "Le contrôleur mémoire"], bonne: 2, explication: "Le VRM (Voltage Regulator Module) est l'étage d'alimentation situé autour du socket. Le bloc d'alimentation fournit le 12 V ; le VRM l'abaisse et le stabilise pour le processeur." },
      { q: "Un collègue veut ajouter une barrette DDR5 dans un emplacement DDR4 libre. Que se passe-t-il ?", choix: ["Cela fonctionne à la vitesse de la DDR4", "Cela fonctionne si les deux barrettes ont la même capacité", "Il suffit de mettre à jour l'UEFI", "La barrette ne rentre pas dans l'emplacement"], bonne: 3, explication: "La DDR4 et la DDR5 sont électriquement incompatibles et l'encoche de détrompage est à un endroit différent : la barrette ne rentre pas. Aucune mise à jour logicielle n'y change rien." },
      { q: "Quelle affirmation sur l'USB-C est exacte ?", choix: ["USB-C désigne une forme de connecteur, pas un débit", "USB-C garantit un débit de 40 Gbit/s", "USB-C est réservé à la recharge", "USB-C est le nom commercial de l'USB 3.0, renommé USB 3.2 Gen 1"], bonne: 0, explication: "USB-C décrit uniquement la forme du connecteur. Un port USB-C peut transporter de l'USB 2.0 (480 Mbit/s) comme de l'USB4 (40 Gbit/s ou plus), avec ou sans vidéo et alimentation." },
      { q: "Chaque lundi, plusieurs postes débranchés le week-end affichent une date erronée et refusent l'ouverture de session sur le domaine. Quelle est la cause la plus probable ?", choix: ["Un virus qui modifie l'heure", "Une alimentation défaillante", "Des piles CMOS usées", "Un disque dur en fin de vie"], bonne: 2, explication: "La pile CMOS maintient l'horloge hors tension. Usée, elle laisse l'horloge repartir d'une date par défaut ; l'écart d'heure fait échouer les certificats et l'authentification Kerberos (tolérance de cinq minutes par défaut)." },
      { q: "Une station de travail s'éteint brutalement uniquement lorsque sa carte graphique est très sollicitée, avec un événement Kernel-Power 41. Que vérifiez-vous en priorité ?", choix: ["La puissance et l'état de l'alimentation", "La pile CMOS", "La version du pilote de la souris", "Le câble réseau"], bonne: 0, explication: "Un arrêt brutal sous forte charge, sans écran bleu, oriente vers une alimentation insuffisante ou fatiguée qui ne tient pas les pics de consommation. Kernel-Power 41 signale seulement que le système ne s'est pas arrêté proprement." },
      { q: "Quelle commande PowerShell permet de relever le numéro de série d'un poste pour une demande de garantie ?", choix: ["Get-Service", "Get-CimInstance Win32_BIOS", "Get-PhysicalDisk", "Get-NetIPAddress"], bonne: 1, explication: "La classe WMI Win32_BIOS expose la propriété SerialNumber, qui contient le numéro de série renseigné par le constructeur. Les autres commandes concernent les services, les disques et la configuration IP." },
      { q: "Pourquoi éviter d'enseigner ou d'utiliser wmic sur un parc Windows 11 récent ?", choix: ["Elle ne fonctionne qu'en anglais", "Elle nécessite une licence d'entreprise payante pour chaque poste", "Elle modifie le registre", "Elle est dépréciée et n'est plus installée par défaut"], bonne: 3, explication: "Microsoft a déprécié wmic ; elle n'est plus installée par défaut sur Windows 11 24H2. Get-CimInstance en PowerShell interroge les mêmes informations WMI." },
      { q: "Sous Linux, quelle commande indique pour chaque disque s'il est rotatif et par quel bus il est relié ?", choix: ["free -h", "lscpu --extended=CPU,CORE,MAXMHZ", "lsblk -o NAME,SIZE,ROTA,TRAN", "lsusb"], bonne: 2, explication: "lsblk liste les périphériques de type bloc ; la colonne ROTA vaut 1 pour un disque rotatif et TRAN indique le transport (sata, nvme, usb). free concerne la mémoire, lscpu le processeur, lsusb les périphériques USB." },
      { q: "Vous devez remplacer l'alimentation d'un PC de marque en boîtier compact (SFF). Quelle est la bonne démarche ?", choix: ["Acheter une alimentation ATX standard de même puissance, plus facile à trouver", "Relever le numéro de série du poste et commander la référence constructeur", "Prendre l'alimentation la plus puissante disponible", "Réparer l'alimentation existante en changeant ses condensateurs"], bonne: 1, explication: "Les PC de marque en format compact utilisent souvent des alimentations et des connecteurs propriétaires. Le numéro de série permet d'obtenir la pièce exacte. On n'ouvre jamais une alimentation." },
      { q: "Quelle pratique protège un composant contre l'électricité statique ?", choix: ["Travailler sur une moquette pour isoler du sol", "Toucher les contacts dorés pour vérifier leur propreté", "Porter un bracelet antistatique relié à la masse du châssis", "Laisser le poste branché pour qu'il reste relié à la terre pendant l'intervention"], bonne: 2, explication: "Le bracelet relié à la masse égalise les potentiels et évite la décharge. La moquette favorise l'accumulation de charges, il ne faut jamais toucher les contacts, et on intervient toujours hors tension, câble secteur débranché." },
      { q: "Un disque dur réformé contient des données de l'entreprise. Que faites-vous ?", choix: ["Le jeter avec les ordures ménagères après formatage rapide", "L'effacer de façon sécurisée ou le faire détruire avec certificat", "Le donner à un salarié", "Le stocker indéfiniment dans un placard fermé à clé du service informatique"], bonne: 1, explication: "Un formatage rapide n'efface pas les données. Le disque doit être effacé de manière sécurisée ou détruit physiquement avec traçabilité (obligations RGPD), puis recyclé par la filière DEEE." }
    ]
  },
  tp: {
    titre: "Inventaire matériel d'un poste physique et d'une machine virtuelle",
    duree: "1 h 30",
    objectif: "Relever la configuration matérielle complète d'un poste Windows et d'une machine virtuelle Debian à l'aide des outils du système, comparer matériel physique et matériel virtuel, et rédiger une fiche d'inventaire.",
    materiel: [
      "Votre ordinateur sous Windows 10 ou 11 (machine hôte)",
      "Oracle VirtualBox 7 (gratuit) ou Hyper-V (Windows Pro)",
      "L'image ISO Debian 13 « netinst » (amd64), téléchargée depuis le site officiel debian.org",
      "4 Go de RAM et 25 Go d'espace disque libres sur l'hôte",
      "Un éditeur de texte ou un tableur pour la fiche d'inventaire"
    ],
    etapes: [
      { titre: "Relever la configuration de l'hôte avec les outils graphiques", html: `
<p>Sur votre poste Windows, ouvrez <code>msinfo32</code> (touche Windows + R, puis <code>msinfo32</code>). Notez : fabricant et modèle du système, processeur, mémoire physique installée, version du BIOS/UEFI et mode du BIOS (UEFI ou hérité).</p>
<p>Ouvrez ensuite le Gestionnaire des tâches (Ctrl + Maj + Échap), onglet <strong>Performance</strong>. Pour la mémoire, relevez la vitesse et la ligne « Emplacements utilisés ». Pour chaque disque, relevez le type (SSD ou HDD).</p>` },
      { titre: "Relever la configuration de l'hôte avec PowerShell", html: `
<p>Ouvrez PowerShell (inutile d'être administrateur) et exécutez :</p>
<pre><code class="lang-powershell">Get-CimInstance Win32_ComputerSystem | Select-Object Manufacturer, Model, TotalPhysicalMemory
Get-CimInstance Win32_BIOS | Select-Object SerialNumber, SMBIOSBIOSVersion
Get-CimInstance Win32_Processor | Select-Object Name, NumberOfCores, NumberOfLogicalProcessors
Get-CimInstance Win32_PhysicalMemory | Select-Object DeviceLocator, Capacity, Speed, PartNumber
(Get-CimInstance Win32_PhysicalMemoryArray).MemoryDevices
Get-PhysicalDisk | Select-Object FriendlyName, MediaType, BusType, Size</code></pre>
<p>Comparez avec vos relevés de l'étape 1. Déduisez le nombre d'emplacements mémoire libres.</p>
<p>Exportez l'inventaire des barrettes dans un fichier CSV lisible par un tableur :</p>
<pre><code class="lang-powershell">Get-CimInstance Win32_PhysicalMemory |
  Select-Object DeviceLocator, @{n='CapaciteGo';e={$_.Capacity / 1GB}}, Speed, PartNumber |
  Export-Csv -Path "$env:USERPROFILE&#92;Desktop&#92;memoire.csv" -NoTypeInformation -Encoding UTF8 -Delimiter ';'</code></pre>
<p>Ouvrez le fichier <code>memoire.csv</code> créé sur le Bureau avec votre tableur.</p>` },
      { titre: "Créer la machine virtuelle Debian", html: `
<p>Dans VirtualBox, créez une machine virtuelle nommée <code>DEB-INVENTAIRE</code> : type Linux, Debian 64 bits, <strong>2 processeurs</strong>, <strong>2048 Mo</strong> de mémoire, disque virtuel VDI dynamique de <strong>20 Go</strong>. Associez l'ISO Debian 13 netinst, et laissez la carte réseau en mode NAT (cette machine n'a besoin que d'Internet pour installer des paquets).</p>
<p>Installez Debian avec les choix par défaut. À l'écran « Sélection des logiciels », décochez l'environnement de bureau et conservez seulement « serveur SSH » et « utilitaires usuels du système ». Définissez un mot de passe pour root et créez un utilisateur. L'installation de Debian est détaillée au chapitre m03-c01 ; ici, l'objectif est seulement d'obtenir une machine pour l'inventaire.</p>` },
      { titre: "Relever la configuration de la machine virtuelle", html: `
<p>Connectez-vous, puis passez en root avec <code>su -</code>. Installez les outils d'inventaire s'ils sont absents :</p>
<pre><code class="lang-bash">apt update
apt install -y pciutils usbutils dmidecode</code></pre>
<p>Exécutez ensuite :</p>
<pre><code class="lang-bash">lscpu | head -n 20
free -h
lsblk -o NAME,SIZE,TYPE,ROTA,TRAN,MODEL
lspci
dmidecode -t system
dmidecode -t memory | grep -E "Size|Type:|Locator" </code></pre>
<p>Relevez le fabricant et le modèle annoncés par <code>dmidecode -t system</code>, le modèle du processeur, la mémoire, le modèle du disque et la carte réseau listée par <code>lspci</code>.</p>` },
      { titre: "Comparer le matériel physique et le matériel virtuel", html: `
<p>Construisez un tableau à trois colonnes : caractéristique, hôte, machine virtuelle. Répondez aux questions suivantes :</p>
<ul>
  <li>Quel fabricant et quel modèle la machine virtuelle annonce-t-elle ? (Avec VirtualBox : « innotek GmbH » et « VirtualBox ».)</li>
  <li>Le processeur de la machine virtuelle porte-t-il le même nom que celui de l'hôte ? Combien de cœurs voit-elle ?</li>
  <li>Quel modèle de disque voit-elle (par exemple « VBOX HARDDISK ») et est-il déclaré rotatif ?</li>
  <li>Quelle carte réseau voit-elle (par exemple Intel 82540EM émulée) ?</li>
</ul>
<p>Concluez : la machine virtuelle voit le <strong>vrai modèle de processeur</strong> de l'hôte (avec seulement les cœurs qui lui sont alloués), mais des périphériques <strong>émulés ou virtuels</strong> pour le disque, la carte réseau et la carte mère. La virtualisation est étudiée dans le module m11.</p>` },
      { titre: "Modifier le matériel virtuel et observer", html: `
<p>Arrêtez la machine virtuelle (<code>systemctl poweroff</code>). Dans ses paramètres, passez la mémoire à 3072 Mo et ajoutez un second disque virtuel de 5 Go sur le contrôleur SATA. Redémarrez et vérifiez :</p>
<pre><code class="lang-bash">free -h
lsblk</code></pre>
<p>Un nouveau disque <code>sdb</code> de 5 Go, sans partition, doit apparaître. Le partitionnement et le montage d'un tel disque sont étudiés au chapitre m03-c05.</p>` },
      { titre: "Rédiger la fiche d'inventaire", html: `
<p>Rédigez pour l'hôte une fiche d'inventaire telle qu'on la saisirait dans un outil de gestion de parc :</p>
<pre class="schema">Nom du poste       :
Fabricant / modèle :
Numéro de série    :
Processeur         :            cœurs / threads :
Mémoire            : ___ Go     type :       emplacements : ___ occupés / ___ au total
Stockage           : modèle, type (HDD / SSD SATA / NVMe), capacité
Micrologiciel      : version :              mode : UEFI / hérité
Évolution possible : (mémoire, stockage)
Date du relevé     :</pre>
<p>Ajoutez une ligne « évolution possible » argumentée, comme dans l'exercice 5.</p>` }
    ],
    verification: [
      "La fiche d'inventaire de l'hôte est complète, numéro de série compris",
      "Le nombre d'emplacements mémoire libres de l'hôte est déterminé et justifié",
      "Le fichier memoire.csv s'ouvre correctement dans un tableur",
      "Le tableau comparatif hôte / machine virtuelle est rempli et la conclusion sur les périphériques virtuels est rédigée",
      "Après modification, la machine virtuelle affiche environ 3 Go de mémoire et un disque sdb de 5 Go"
    ],
    pourAllerPlusLoin: `
<p>Installez sur l'hôte l'utilitaire gratuit CPU-Z ou HWiNFO et comparez ses informations (référence exacte de la carte mère, timings mémoire, températures) avec vos relevés. Puis écrivez un script PowerShell qui rassemble toutes les commandes de l'étape 2 et produit un seul fichier CSV par poste : c'est l'embryon du projet du module m04.</p>`
  }
});

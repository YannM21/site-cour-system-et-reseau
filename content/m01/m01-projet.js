COURSE.registerProjet({
  module: "m01",
  titre: "Diagnostiquer et chiffrer le renouvellement d'un parc de 20 postes et d'un serveur",
  duree: "5 h",
  contexte: `
<p>Transports Durand, PME de transport et de logistique de 50 salariés (siège à Lyon, agence à Grenoble), prépare son budget informatique. Le directeur administratif et financier vous transmet la demande suivante :</p>
<blockquote><p>« On me dit qu'il faut tout changer : les postes de Grenoble, l'hyperviseur, sans doute d'autres choses. Avant de signer quoi que ce soit, je veux un diagnostic poste par poste, des recommandations chiffrées et un plan de mise en œuvre qui ne bloque pas l'exploitation. L'enveloppe maximale est de 25 000 euros hors taxes ; si l'on peut faire mieux pour moins cher, tant mieux. »</p></blockquote>
<p>Le périmètre comprend <strong>vingt postes</strong> (les dix postes de l'agence de Grenoble et dix postes du siège qui ont fait l'objet de tickets récents) et <strong>l'hyperviseur <code>SRV-HV01</code></strong>, qui héberge les machines virtuelles des serveurs (<code>SRV-DC01</code>, <code>SRV-DC02</code>, <code>SRV-FIC01</code>, <code>SRV-LNX01</code>, <code>SRV-SUP01</code>). Le serveur de sauvegarde <code>SRV-SAV01</code>, physique, est hors périmètre.</p>
<h3>Inventaire des postes (relevés du 27 novembre 2026)</h3>
<table>
  <thead><tr><th>Postes</th><th>Service, format, achat</th><th>Processeur</th><th>Mémoire</th><th>Stockage</th><th>Démarrage, TPM, système</th><th>Garantie</th><th>Constats</th></tr></thead>
  <tbody>
    <tr><td>PC-GRE-001, PC-GRE-002</td><td>Exploitation, tour, 2017</td><td>Core i5-7500 (7e génération)</td><td>8 Go DDR4 (1 × 8 Go, 4 emplacements)</td><td>Disque dur 500 Go</td><td>Hérité, MBR ; Windows 10 22H2 avec mises à jour étendues (ESU) payantes</td><td>Expirée</td><td>Démarrage en 3 minutes ; « Contrôle d'intégrité du PC » : processeur non pris en charge</td></tr>
    <tr><td>PC-GRE-003 à PC-GRE-006</td><td>Exploitation et Commercial, mini-tour, 2019</td><td>Core i5-9500 (9e génération)</td><td>8 Go DDR4 (1 × 8 Go, 2 emplacements)</td><td>SSD SATA 256 Go</td><td>UEFI, GPT, TPM 2.0 (PTT) ; Windows 11 24H2 depuis la conversion de 2026</td><td>Expirée en 2024</td><td>Mémoire utilisée de 88 à 92 % en permanence</td></tr>
    <tr><td>PC-GRE-007</td><td>Commercial, mini-tour, 2019</td><td>Core i5-9500</td><td>8 Go DDR4 (1 × 8 Go, 2 emplacements)</td><td>SSD SATA 256 Go</td><td>Hérité, MBR (3 partitions principales), PTT désactivé, BitLocker non activé ; Windows 10 22H2 avec ESU</td><td>Expirée en 2024</td><td>Déclaré « incompatible Windows 11 » ; mémoire à 85 %</td></tr>
    <tr><td>PC-GRE-008</td><td>Exploitation, mini-tour, 2019</td><td>Core i5-9500</td><td>8 Go DDR4 (1 × 8 Go, 2 emplacements)</td><td>Disque dur 1 To</td><td>Hérité, MBR ; Windows 10 22H2 avec ESU</td><td>Expirée en 2024</td><td>SMART : 197 = 24, 198 = 24 ; autotest long en échec (voir m01-c04) ; données locales déjà copiées sur <code>SRV-FIC01</code></td></tr>
    <tr><td>PC-GRE-009, PC-GRE-010</td><td>Agence, portables, 2024</td><td>Core Ultra 5 125U</td><td>16 Go soudés</td><td>SSD NVMe 512 Go</td><td>UEFI, GPT, TPM 2.0, démarrage sécurisé ; Windows 11 24H2</td><td>Jusqu'en 2027, sur site</td><td>Aucun incident</td></tr>
    <tr><td>PC-SIE-011, 012, 015, 016</td><td>Exploitation, mini-tour, 2020</td><td>Core i5-10500</td><td>16 Go DDR4 en double canal (mise à niveau de 2026, voir m01-c02)</td><td>SSD NVMe 256 Go</td><td>UEFI, GPT, TPM 2.0 ; Windows 11 24H2</td><td>Expirée en 2023</td><td>Aucun incident depuis la mise à niveau</td></tr>
    <tr><td>PC-SIE-013</td><td>Exploitation, mini-tour, 2020</td><td>Core i5-10500</td><td>16 Go DDR4 en double canal</td><td>SSD NVMe 256 Go</td><td>UEFI, GPT, TPM 2.0 ; Windows 11 24H2</td><td>Expirée en 2023</td><td>SMART : Critical Warning 0x00, Percentage Used 9 %, Media and Data Integrity Errors 3 (0 au trimestre précédent)</td></tr>
    <tr><td>PC-SIE-014</td><td>Exploitation, mini-tour, 2020</td><td>Core i5-10500</td><td>16 Go DDR4 en double canal</td><td>SSD NVMe 256 Go</td><td>UEFI, GPT, TPM 2.0 ; Windows 11 24H2</td><td>Expirée en 2023</td><td>Volume C: rempli à 93 % (vidéos des quais copiées localement) ; lenteurs</td></tr>
    <tr><td>PC-SIE-025 à PC-SIE-028</td><td>Comptabilité, mini-PC, 2023</td><td>Core i5-13500T</td><td>16 Go DDR5 (2 × 8 Go)</td><td>SSD NVMe 512 Go</td><td>UEFI, GPT, TPM 2.0, démarrage sécurisé ; Windows 11 24H2</td><td>5 ans, jusqu'en 2028, sur site</td><td>Barrette de PC-SIE-027 remplacée sous garantie en 2026 (voir m01-c04) ; aucun autre incident</td></tr>
  </tbody>
</table>
<h3>L'hyperviseur SRV-HV01</h3>
<ul>
  <li>Serveur rack 2U acheté en 2019 ; garantie prolongée jusqu'au 31 mars 2027 ; une nouvelle prolongation est proposée à 1 900 euros par an.</li>
  <li>Deux processeurs Xeon Silver 4210 de 10 cœurs (20 cœurs en tout) ; charge moyenne 25 %, pointes à 55 %.</li>
  <li>128 Go de mémoire DDR4 RDIMM ECC, dont 96 Go attribués aux machines virtuelles.</li>
  <li>Contrôleur RAID matériel ; RAID 5 de quatre disques durs SAS 10 000 tr/min de 1,2 To. Les machines virtuelles occupent <strong>3,1 To</strong> ; la direction prévoit un <strong>doublement des données en cinq ans</strong>. L'application de suivi des tournées, sur <code>SRV-LNX01</code>, souffre de lenteurs aux heures de pointe.</li>
  <li>BMC joignable en <code>10.10.99.21</code> (VLAN 99 ADMIN). Son journal des événements montre une perte d'alimentation secteur sur PSU2 depuis le 2 novembre et des erreurs ECC corrigées de plus en plus fréquentes sur la barrette B3 (relevés détaillés à l'exercice 3 du chapitre m01-c05).</li>
  <li>Consommation mesurée : 450 W. La baie du siège consomme 1 090 W en tout ; l'onduleur est un modèle double conversion de 2 200 VA (1 980 W), dont les batteries ont été remplacées en 2026. Deux unités de hauteur (2U) sont libres dans la baie, au-dessus de <code>SRV-HV01</code>.</li>
</ul>
<h3>Prix indicatifs (ordres de grandeur hors taxes, fin 2026, à confirmer par devis)</h3>
<table>
  <thead><tr><th>Article</th><th>Prix unitaire HT</th></tr></thead>
  <tbody>
    <tr><td>Poste fixe compact professionnel (8 cœurs, gamme vPro ou PRO, 16 Go DDR5 en 2 × 8 Go, SSD NVMe TLC 512 Go, TPM 2.0, Windows 11 Professionnel, garantie 3 ans sur site)</td><td>850 €</td></tr>
    <tr><td>Portable professionnel 14 pouces équivalent</td><td>1 150 €</td></tr>
    <tr><td>Barrette DDR4 DIMM 8 Go 3200 MT/s</td><td>25 €</td></tr>
    <tr><td>SSD SATA 2,5 pouces TLC 512 Go</td><td>45 €</td></tr>
    <tr><td>SSD NVMe M.2 TLC 512 Go</td><td>50 €</td></tr>
    <tr><td>Châssis serveur 2U, 8 baies 2,5 pouces, 1 processeur 16 cœurs à 8 canaux mémoire, 2 alimentations de 800 W, contrôleur RAID matériel à cache protégé, BMC</td><td>6 500 €</td></tr>
    <tr><td>Barrette DDR5 RDIMM ECC 32 Go</td><td>230 €</td></tr>
    <tr><td>SSD de serveur 1,92 To, usage mixte (3 DWPD)</td><td>650 €</td></tr>
    <tr><td>SSD de serveur 3,84 To, usage mixte (3 DWPD)</td><td>1 150 €</td></tr>
    <tr><td>Carte de démarrage avec deux SSD M.2 de 480 Go en miroir</td><td>500 €</td></tr>
    <tr><td>Carte réseau 4 ports 10 GbE</td><td>450 €</td></tr>
    <tr><td>Licence avancée du BMC (console virtuelle, média virtuel)</td><td>350 €</td></tr>
    <tr><td>Extension de garantie serveur 5 ans, intervention sur site en 4 heures, conservation des disques</td><td>2 400 €</td></tr>
    <tr><td>Destruction certifiée d'un disque</td><td>15 €</td></tr>
    <tr><td>Main-d'œuvre interne (valorisation)</td><td>45 € par heure</td></tr>
  </tbody>
</table>
<p>Les licences logicielles (Windows Server, hyperviseur) ne sont pas à chiffrer ici : elles sont étudiées au chapitre m10-c01. Le nombre de cœurs du futur serveur doit toutefois tenir compte de la licence de Windows Server 2025 par cœur physique, avec un minimum de 8 cœurs par processeur et de 16 cœurs par serveur (m01-c02).</p>`,
  cahierDesCharges: [
    "Compléter et fiabiliser l'inventaire matériel des vingt postes et de SRV-HV01 à l'aide des outils vus dans le module (Get-CimInstance, Get-PhysicalDisk, Get-StorageReliabilityCounter, $env:firmware_type, Get-Tpm, smartctl, journal du BMC), sans rien modifier sur les machines.",
    "Diagnostiquer chaque poste : conformité aux exigences de Windows 11, goulot d'étranglement éventuel (processeur, mémoire, stockage), état de santé du stockage, âge et garantie.",
    "Classer chaque poste dans l'une des quatre catégories : conserver en l'état, faire évoluer (pièce), reconfigurer, remplacer ; justifier chaque décision par un critère mesuré.",
    "Diagnostiquer SRV-HV01 (capacité, performances, redondances, journal du BMC, garantie) et décider entre maintien et remplacement.",
    "Dimensionner le serveur de remplacement : processeur et nombre de cœurs, mémoire et peuplement des canaux, niveau RAID et capacité utile à cinq ans, disque de secours, support de démarrage, redondances, BMC, garantie.",
    "Vérifier l'environnement de la baie : place disponible, raccordement aux deux bandeaux de prises, puissance de l'onduleur avant, pendant et après la migration, raccordement du BMC au VLAN d'administration.",
    "Chiffrer les recommandations dans des tableaux cohérents (quantités, prix unitaires, totaux, main-d'œuvre), comparer au moins deux options pour le stockage du serveur et rester dans l'enveloppe de 25 000 euros HT.",
    "Proposer un plan de migration ordonné qui priorise les risques, protège les données (sauvegarde, BitLocker, destruction certifiée des disques réformés, filière DEEE) et prévoit un retour arrière pour le serveur."
  ],
  livrables: [
    "L'inventaire consolidé (tableau ou fichier CSV) avec, pour chaque machine, les relevés et leur source",
    "Le tableau de diagnostic et de décision des vingt postes",
    "La fiche de diagnostic de SRV-HV01 et la spécification argumentée du serveur de remplacement",
    "Les tableaux de chiffrage : postes, serveur, comparaison des options de stockage, total et écart à l'enveloppe",
    "Le plan de migration daté par phases, avec les risques et le retour arrière",
    "Une note de synthèse d'une page destinée au directeur administratif et financier"
  ],
  etapes: [
    { titre: "Compléter l'inventaire", html: `
<p>Les relevés du contexte ont été faits à la main : fiabilisez-les et complétez-les. Sur chaque poste, les commandes des chapitres m01-c01 à m01-c03 donnent l'essentiel ; le script suivant, exécuté en administrateur (par exemple au moyen de l'outil de gestion du parc), ajoute une ligne par poste à un fichier CSV commun :</p>
<pre><code class="lang-powershell"># Collecte-Poste.ps1 : une ligne d'inventaire par poste (lecture seule, sauf l'écriture du CSV)
$cs   = Get-CimInstance Win32_ComputerSystem
$bios = Get-CimInstance Win32_BIOS
$cpu  = Get-CimInstance Win32_Processor | Select-Object -First 1
$mem  = @(Get-CimInstance Win32_PhysicalMemory)
$disk = Get-Partition -DriveLetter C | Get-Disk
$phys = Get-PhysicalDisk | Where-Object DeviceId -eq $disk.Number
[PSCustomObject]@{
    Poste        = $env:COMPUTERNAME
    Modele       = "$($cs.Manufacturer) $($cs.Model)"
    NumeroSerie  = $bios.SerialNumber
    Processeur   = $cpu.Name
    Coeurs       = $cpu.NumberOfCores
    Threads      = $cpu.NumberOfLogicalProcessors
    MemoireGo    = [math]::Round(($mem | Measure-Object -Property Capacity -Sum).Sum / 1GB)
    Barrettes    = $mem.Count
    Emplacements = (Get-CimInstance Win32_PhysicalMemoryArray).MemoryDevices
    Disque       = "$($phys.FriendlyName) $($phys.MediaType) $($phys.BusType)"
    StyleDisque  = $disk.PartitionStyle
    Demarrage    = $env:firmware_type
    TpmPret      = (Get-Tpm).TpmReady
    DateReleve   = Get-Date -Format 'yyyy-MM-dd'
} | Export-Csv -Path '&#92;&#92;SRV-FIC01&#92;Inventaire$&#92;postes.csv' -Append -NoTypeInformation -Encoding UTF8 -Delimiter ';'</code></pre>
<p>Ajoutez pour chaque poste : l'état SMART (<code>Get-StorageReliabilityCounter</code> en administrateur, ou <code>smartctl</code> depuis une clé Linux pour les disques suspects), le taux de remplissage du volume C:, l'utilisation mémoire observée dans le Gestionnaire des tâches et la date de fin de garantie, retrouvée par le numéro de série sur le site du constructeur. Pour <code>SRV-HV01</code>, relevez le journal du BMC (<code>ipmitool ... sel list</code>), l'état de la grappe RAID et l'occupation des volumes.</p>` },
    { titre: "Diagnostiquer et classer les postes", html: `
<p>Appliquez à chaque poste la grille de décision suivante, dans l'ordre :</p>
<ol>
  <li><strong>Conformité Windows 11</strong> : le processeur figure-t-il sur la liste officielle ? Si non, le poste est à remplacer. Si oui, le mode de démarrage, le style de partition et le TPM sont-ils corrects ? Sinon, le poste est à reconfigurer (m01-c03).</li>
  <li><strong>Santé du stockage</strong> : un compteur 197 non nul, un autotest en échec ou des erreurs d'intégrité NVMe imposent le remplacement du support (m01-c02, m01-c04).</li>
  <li><strong>Goulot d'étranglement</strong> : mémoire saturée, disque dur mécanique, volume plein (m01-c02).</li>
  <li><strong>Âge et garantie</strong> : une pièce à 25 ou 50 euros sur un poste de sept ans se justifie si elle prolonge utilement sa vie de deux ans ; un poste sans issue de mise à niveau se remplace.</li>
</ol>
<p>Produisez le tableau de décision : poste, constat chiffré, catégorie, action, coût, priorité.</p>` },
    { titre: "Diagnostiquer l'hyperviseur actuel", html: `
<p>Analysez <code>SRV-HV01</code> sous quatre angles et concluez sur son avenir :</p>
<ul>
  <li><strong>Capacité</strong> : capacité utile du RAID actuel, taux de remplissage aujourd'hui, besoin dans cinq ans.</li>
  <li><strong>Performances</strong> : niveau RAID, type de disques, nature de la charge (machines virtuelles, base de l'application des tournées).</li>
  <li><strong>Redondances et santé</strong> : interprétation du journal du BMC (alimentation, mémoire).</li>
  <li><strong>Coût de maintien</strong> : âge, fin de garantie, coût de la prolongation.</li>
</ul>
<p>Indiquez aussi les actions immédiates, à mener quelle que soit la décision de remplacement.</p>` },
    { titre: "Dimensionner le serveur de remplacement", html: `
<p>Spécifiez le futur hyperviseur composant par composant, avec une justification pour chacun :</p>
<ul>
  <li>processeur : nombre de cœurs au regard de la charge actuelle et du minimum de licence par serveur ;</li>
  <li>mémoire : capacité, type (ECC, RDIMM) et répartition sur les canaux selon le guide de peuplement ;</li>
  <li>stockage des machines virtuelles : comparez au moins trois configurations RAID 10 (par exemple 6 × 1,92 To, 8 × 1,92 To, 6 × 3,84 To) en capacité utile, capacité affichée en Tio, taux de remplissage aujourd'hui et dans cinq ans, coût avec un disque de secours ;</li>
  <li>démarrage, réseau, alimentations, BMC et garantie.</li>
</ul>
<p>Rappel : en RAID 10, la capacité utile vaut (n / 2) × t ; un volume ne doit pas être rempli au-delà d'environ 80 %, au risque de manquer de place pour les instantanés et la croissance imprévue.</p>` },
    { titre: "Vérifier la baie et l'onduleur", html: `
<p>Contrôlez que le nouveau serveur peut être installé et alimenté sans risque :</p>
<ul>
  <li>place libre dans la baie et emplacement (le plus lourd en bas, obturateurs sur les emplacements restés vides) ;</li>
  <li>raccordement d'une alimentation sur chaque bandeau de prises (PDU A et PDU B) ;</li>
  <li>puissance de l'onduleur dans trois situations : aujourd'hui, pendant la migration (les deux serveurs allumés, le nouveau étant estimé à 480 W) et après le retrait de l'ancien, avec une marge de 25 % ;</li>
  <li>raccordement du BMC au VLAN 99 ADMIN et configuration de l'arrêt automatique du nouveau serveur par l'onduleur.</li>
</ul>` },
    { titre: "Chiffrer les recommandations", html: `
<p>Construisez trois tableaux : le chiffrage des postes (matériel, destruction des disques réformés, main-d'œuvre estimée en heures), celui du serveur (composants, garantie, destruction des disques de l'ancien serveur, main-d'œuvre), et le récapitulatif avec l'écart à l'enveloppe de 25 000 euros HT. Ajoutez une comparaison avec l'option « tout remplacer » pour les postes, et le coût des options de stockage écartées. Présentez tous les prix comme des ordres de grandeur à confirmer par devis.</p>` },
    { titre: "Planifier la migration et rédiger la note de synthèse", html: `
<p>Ordonnez les interventions par risque décroissant, puis par site. Pour le serveur, décrivez la préparation, la migration des machines virtuelles, la fenêtre d'intervention, le retour arrière et le retrait de l'ancien matériel. Rédigez enfin une note d'une page pour le directeur : constat, recommandations, coût total, calendrier, risques, et ce qu'il faudra prévoir dans les budgets des années suivantes.</p>` }
  ],
  corrige: `
<h3>1. Diagnostic et décision pour les vingt postes</h3>
<table>
  <thead><tr><th>Postes</th><th>Constat déterminant</th><th>Catégorie</th><th>Action</th><th>Priorité</th></tr></thead>
  <tbody>
    <tr><td>PC-GRE-008</td><td>Disque dur en fin de vie : 197 = 24, 198 = 24, autotest long en échec. Processeur pris en charge, mais démarrage hérité.</td><td>Faire évoluer</td><td>SSD SATA 512 Go, installation neuve de Windows 11 en <strong>UEFI sur disque GPT</strong> (PTT et démarrage sécurisé activés), barrette de 8 Go ; destruction certifiée de l'ancien disque.</td><td>1 : immédiate</td></tr>
    <tr><td>PC-SIE-013</td><td>Media and Data Integrity Errors = 3, contre 0 au trimestre précédent : des données n'ont pas pu être corrigées. L'usure (9 %) est faible : le SSD est défectueux, pas usé.</td><td>Faire évoluer</td><td>Sauvegarde, remplacement par un SSD NVMe 512 Go, restauration ; destruction de l'ancien SSD.</td><td>1 : immédiate</td></tr>
    <tr><td>PC-GRE-001, PC-GRE-002</td><td>Core i5-7500 absent de la liste des processeurs pris en charge par Windows 11 ; ESU payantes ; disque dur.</td><td>Remplacer</td><td>Deux postes fixes neufs ; destruction des deux disques durs ; DEEE.</td><td>2</td></tr>
    <tr><td>PC-GRE-007</td><td>Processeur pris en charge ; blocage dû au mode hérité, au disque MBR et au PTT désactivé ; mémoire à 85 %.</td><td>Reconfigurer</td><td>Sauvegarde, <code>mbr2gpt</code>, bascule en UEFI, activation du PTT et du démarrage sécurisé, migration vers Windows 11, puis activation de BitLocker avec le TPM ; barrette de 8 Go.</td><td>2</td></tr>
    <tr><td>PC-GRE-003 à PC-GRE-006</td><td>Mémoire à 88-92 % avec une seule barrette de 8 Go (simple canal) ; un emplacement libre.</td><td>Faire évoluer</td><td>Une barrette DDR4 de 8 Go identique par poste : 16 Go en double canal.</td><td>3</td></tr>
    <tr><td>PC-SIE-014</td><td>Volume C: rempli à 93 % : un SSD rempli au-delà de 85 à 90 % ralentit.</td><td>Conserver</td><td>Déplacer les vidéos sur <code>SRV-FIC01</code>, nettoyer ; aucun achat.</td><td>3</td></tr>
    <tr><td>PC-GRE-009, PC-GRE-010 ; PC-SIE-011, 012, 015, 016 ; PC-SIE-025 à 028</td><td>Conformes, sains, sans goulot ; les quatre postes de la Comptabilité sont sous garantie jusqu'en 2028.</td><td>Conserver</td><td>Suivi SMART trimestriel ; vérification des micrologiciels intégrant les certificats 2023 du démarrage sécurisé (m01-c03).</td><td>Suivi</td></tr>
  </tbody>
</table>
<p>Bilan : <strong>2 postes remplacés, 1 reconfiguré (avec ajout de mémoire), 6 mis à niveau par une pièce, 11 conservés</strong>, dont un après nettoyage. Les mises à niveau sont justifiées : 25 à 70 euros de pièces prolongent de deux ans des postes conformes à Windows 11, alors qu'un poste neuf coûte 850 euros. Les six postes de 2019 (PC-GRE-003 à 008) et les six postes de 2020 du siège arriveront toutefois en fin de vie : leur remplacement doit être inscrit aux budgets 2028 et 2029.</p>
<p>Deux pièges à éviter : remplacer <code>PC-GRE-007</code> parce que l'outil le déclare « incompatible » alors que seule sa configuration est en cause ; et appliquer <code>mbr2gpt</code> à <code>PC-GRE-008</code>, alors que son disque mourant est de toute façon remplacé : l'installation neuve se fait directement en UEFI et GPT.</p>

<h3>2. Diagnostic de SRV-HV01</h3>
<ul>
  <li><strong>Capacité</strong> : RAID 5 de quatre disques de 1,2 To, soit (4 − 1) × 1,2 = 3,6 To utiles, occupés à 3,1 To, soit <strong>86 %</strong>. Dans cinq ans, le besoin sera de 3,1 × 2 = <strong>6,2 To</strong> : la grappe actuelle ne peut pas suivre.</li>
  <li><strong>Performances</strong> : un RAID 5 sur disques durs pénalise les petites écritures des machines virtuelles et de la base de l'application des tournées (environ quatre opérations disque par écriture) ; les disques durs n'offrent que quelques centaines d'IOPS. Les lenteurs aux heures de pointe s'expliquent ainsi.</li>
  <li><strong>Redondances</strong> : PSU2 sans alimentation secteur depuis le 2 novembre, donc plus de redondance électrique ; barrette B3 accumulant des erreurs ECC corrigées, signe de panne prochaine.</li>
  <li><strong>Coût de maintien</strong> : serveur de 2019, garantie jusqu'au 31 mars 2027, prolongation à 1 900 euros par an sur une machine de huit ans dont le stockage est saturé.</li>
</ul>
<p><strong>Décision : remplacement avant le 31 mars 2027.</strong> Actions immédiates, quelle que soit la date : rétablir l'alimentation secteur de PSU2 (câble, bandeau PDU B), faire remplacer la barrette B3 sous garantie avec le rapport du BMC, et vérifier une restauration de sauvegarde de chaque machine virtuelle avant la migration.</p>

<h3>3. Spécification du nouveau serveur</h3>
<table>
  <thead><tr><th>Composant</th><th>Choix</th><th>Justification</th></tr></thead>
  <tbody>
    <tr><td>Processeur</td><td>1 processeur de 16 cœurs</td><td>Charge actuelle modérée (pointes à 55 % de 20 cœurs anciens) ; une génération récente offre plus de performance par cœur. 16 cœurs correspondent au minimum de licence par serveur de Windows Server 2025 : choisir davantage augmenterait le coût des licences sans besoin.</td></tr>
    <tr><td>Mémoire</td><td>256 Go en 8 × 32 Go DDR5 RDIMM ECC</td><td>96 Go attribués aujourd'hui, croissance et marge pour l'hôte ; une barrette par canal sur un processeur à 8 canaux, conformément au guide de peuplement ; vraie ECC avec consignation des erreurs corrigées.</td></tr>
    <tr><td>Stockage des VM</td><td>RAID 10 de 6 SSD de 3,84 To (usage mixte) + 1 SSD de secours</td><td>Voir la comparaison ci-dessous ; RAID 10 pour les écritures des VM et de la base, SSD pour les IOPS, 3 DWPD pour l'endurance.</td></tr>
    <tr><td>Démarrage</td><td>2 SSD M.2 de 480 Go en RAID 1</td><td>Système de l'hyperviseur séparé des données et protégé contre la panne d'un SSD.</td></tr>
    <tr><td>Alimentation</td><td>2 alimentations de 800 W enfichables à chaud</td><td>Une sur PDU A, une sur PDU B.</td></tr>
    <tr><td>Réseau</td><td>Carte 4 ports 10 GbE</td><td>Liens agrégés et répartis sur deux commutateurs (m07-c05).</td></tr>
    <tr><td>Gestion</td><td>BMC avec licence avancée</td><td>Console virtuelle et média virtuel pour réinstaller sans se déplacer ; port dédié sur le VLAN 99 ADMIN.</td></tr>
    <tr><td>Garantie</td><td>5 ans, sur site en 4 heures, conservation des disques</td><td>L'hyperviseur unique est un point de défaillance pour toute l'entreprise ; les SSD défectueux, porteurs de données, restent dans l'entreprise et sont détruits avec certificat.</td></tr>
  </tbody>
</table>
<p><strong>Comparaison des options de stockage</strong> (RAID 10, un disque de secours inclus dans le coût) :</p>
<table>
  <thead><tr><th>Option</th><th>Capacité utile</th><th>Affichée</th><th>Remplissage aujourd'hui (3,1 To)</th><th>Remplissage à 5 ans (6,2 To)</th><th>Coût des SSD</th></tr></thead>
  <tbody>
    <tr><td>A : 6 × 1,92 To</td><td>5,76 To</td><td>environ 5,24 Tio</td><td>54 %</td><td><strong>108 % : insuffisant</strong></td><td>7 × 650 = 4 550 €</td></tr>
    <tr><td>B : 8 × 1,92 To</td><td>7,68 To</td><td>environ 6,98 Tio</td><td>40 %</td><td>81 % : à la limite</td><td>9 × 650 = 5 850 € (exige un châssis d'au moins 9 baies)</td></tr>
    <tr><td>C : 6 × 3,84 To</td><td>11,52 To</td><td>environ 10,48 Tio</td><td>27 %</td><td>54 %</td><td>7 × 1 150 = 8 050 €</td></tr>
  </tbody>
</table>
<p>L'option A, celle des six SSD de 1,92 To évoquée au chapitre m01-c05, couvre le besoin actuel mais <strong>pas le doublement prévu</strong> : 5,76 To &lt; 6,2 To. L'option B tiendrait cinq ans à la limite des 80 % et dépasse le nombre de baies du châssis chiffré. <strong>L'option C est retenue</strong> : 2 200 euros de plus que B pour une marge confortable, une baie libre et aucune migration de stockage à mi-vie. Une option B argumentée, avec un châssis à 10 baies et une surveillance de l'occupation, est également acceptable.</p>

<h3>4. Baie et onduleur</h3>
<ul>
  <li>Le nouveau serveur (2U) prend les deux unités libres au-dessus de <code>SRV-HV01</code> ; après le retrait de l'ancien, des obturateurs ferment l'emplacement libéré.</li>
  <li>Aujourd'hui : 1 090 × 1,25 = 1 362,5 W. Pendant la migration : 1 090 + 480 = 1 570 W, soit 1 570 × 1,25 = <strong>1 962,5 W</strong>, à peine sous les 1 980 W de l'onduleur ; l'autonomie est réduite : migration courte, pendant une fenêtre planifiée. Après le retrait : 1 090 − 450 + 480 = 1 120 W, soit 1 400 W avec la marge. <strong>Aucun achat d'onduleur n'est nécessaire</strong>, mais l'arrêt automatique doit être reconfiguré pour le nouvel hôte.</li>
  <li>Le BMC est raccordé au VLAN 99 ; mot de passe d'usine changé dès la mise en service, comptes nominatifs, micrologiciel à jour, alertes vers <code>SRV-SUP01</code>.</li>
</ul>

<h3>5. Chiffrage (ordres de grandeur HT, à confirmer par devis)</h3>
<p><strong>Postes</strong></p>
<table>
  <thead><tr><th>Poste de dépense</th><th>Quantité</th><th>Prix unitaire</th><th>Total</th></tr></thead>
  <tbody>
    <tr><td>Poste fixe neuf (PC-GRE-001, PC-GRE-002)</td><td>2</td><td>850 €</td><td>1 700 €</td></tr>
    <tr><td>Barrette DDR4 8 Go (PC-GRE-003 à PC-GRE-008)</td><td>6</td><td>25 €</td><td>150 €</td></tr>
    <tr><td>SSD SATA 512 Go (PC-GRE-008)</td><td>1</td><td>45 €</td><td>45 €</td></tr>
    <tr><td>SSD NVMe 512 Go (PC-SIE-013)</td><td>1</td><td>50 €</td><td>50 €</td></tr>
    <tr><td>Destruction certifiée des disques réformés</td><td>4</td><td>15 €</td><td>60 €</td></tr>
    <tr><td>Main-d'œuvre : 2 postes neufs × 3 h, 6 barrettes × 0,5 h, reconfiguration 1,5 h, PC-GRE-008 3 h, PC-SIE-013 2,5 h, nettoyage 0,5 h</td><td>16,5 h</td><td>45 €</td><td>742,50 €</td></tr>
    <tr><td colspan="3"><strong>Sous-total postes</strong></td><td><strong>2 747,50 €</strong></td></tr>
  </tbody>
</table>
<p><strong>Serveur</strong></p>
<table>
  <thead><tr><th>Poste de dépense</th><th>Quantité</th><th>Prix unitaire</th><th>Total</th></tr></thead>
  <tbody>
    <tr><td>Châssis 2U, processeur 16 cœurs, 2 alimentations, contrôleur RAID, BMC</td><td>1</td><td>6 500 €</td><td>6 500 €</td></tr>
    <tr><td>DDR5 RDIMM ECC 32 Go</td><td>8</td><td>230 €</td><td>1 840 €</td></tr>
    <tr><td>SSD 3,84 To usage mixte (6 + 1 de secours)</td><td>7</td><td>1 150 €</td><td>8 050 €</td></tr>
    <tr><td>Carte de démarrage 2 × M.2 480 Go en miroir</td><td>1</td><td>500 €</td><td>500 €</td></tr>
    <tr><td>Carte réseau 4 × 10 GbE</td><td>1</td><td>450 €</td><td>450 €</td></tr>
    <tr><td>Licence avancée du BMC</td><td>1</td><td>350 €</td><td>350 €</td></tr>
    <tr><td>Garantie 5 ans, sur site en 4 h, conservation des disques</td><td>1</td><td>2 400 €</td><td>2 400 €</td></tr>
    <tr><td>Destruction certifiée des 4 disques de l'ancien serveur</td><td>4</td><td>15 €</td><td>60 €</td></tr>
    <tr><td>Main-d'œuvre : préparation 4 h, installation en baie 2 h, micrologiciels 1 h, hyperviseur 3 h, migration 6 h, tests 2 h, documentation 2 h</td><td>20 h</td><td>45 €</td><td>900 €</td></tr>
    <tr><td colspan="3"><strong>Sous-total serveur</strong></td><td><strong>21 050 €</strong></td></tr>
  </tbody>
</table>
<p><strong>Récapitulatif</strong> : 2 747,50 + 21 050 = <strong>23 797,50 € HT</strong>, soit 1 202,50 euros sous l'enveloppe de 25 000 euros. Dont décaissé auprès des fournisseurs (hors main-d'œuvre interne valorisée) : 23 797,50 − 742,50 − 900 = 22 155 € HT. À titre de comparaison, remplacer les vingt postes aurait coûté environ 20 × 850 + 60 h × 45 + 20 × 15 = <strong>20 000 € HT</strong> pour les seuls postes, dont dix encore sains et six sous garantie. Avec l'option de stockage A, le serveur aurait coûté 3 500 euros de moins, mais aurait été saturé avant la fin de sa garantie.</p>

<h3>6. Plan de migration</h3>
<ol>
  <li><strong>Semaine 1 : urgences.</strong> <code>PC-GRE-008</code> (données déjà copiées) : SSD, installation en UEFI, barrette ; <code>PC-SIE-013</code> : sauvegarde puis remplacement du SSD. Sur <code>SRV-HV01</code> : rétablissement de PSU2, demande de remplacement de la barrette B3, test de restauration de chaque machine virtuelle. Validation des devis et commande (délai de livraison du serveur de deux à quatre semaines).</li>
  <li><strong>Semaine 2 : agence de Grenoble, en une journée sur site.</strong> Pose des quatre barrettes de <code>PC-GRE-003</code> à <code>006</code>. Reconfiguration de <code>PC-GRE-007</code> : sauvegarde, <code>mbr2gpt /validate</code> puis <code>/convert</code>, bascule en UEFI, PTT et démarrage sécurisé, migration vers Windows 11, puis activation de BitLocker avec le TPM (BitLocker n'étant pas actif avant l'intervention, il n'y a rien à suspendre ; sur un poste chiffré, <code>Suspend-BitLocker</code> serait la première commande). Livraison des deux postes neufs préparés au siège (déploiement, voir m02-c01), données récupérées depuis <code>SRV-FIC01</code>. Retour des anciens disques au siège pour destruction certifiée, unités centrales confiées à la filière DEEE. Fin des ESU payantes.</li>
  <li><strong>Semaines 3 à 5 : préparation du serveur</strong>, sans interruption de service. Installation dans la baie, une alimentation sur chaque PDU ; BMC sur une adresse libre du VLAN 99, mot de passe changé, comptes nominatifs ; mise à jour des micrologiciels par le BMC ; création du RAID 1 de démarrage, du RAID 10 et du disque de secours ; installation de l'hyperviseur (m11) ; essai de bout en bout avec une machine virtuelle de test ; configuration de l'arrêt automatique par l'onduleur.</li>
  <li><strong>Week-end de migration</strong>, utilisateurs prévenus. Sauvegarde complète vérifiée la veille. Migration des machines virtuelles une par une, de la moins critique à la plus critique : <code>SRV-SUP01</code>, <code>SRV-LNX01</code>, <code>SRV-FIC01</code>, puis <code>SRV-DC02</code> et enfin <code>SRV-DC01</code>, en vérifiant chaque service avant de passer au suivant. <strong>Retour arrière</strong> : les machines virtuelles d'origine restent intactes et arrêtées sur l'ancien serveur pendant deux semaines ; en cas d'échec, on les redémarre. Le nouveau serveur reprend ensuite le nom <code>SRV-HV01</code>, l'adresse 10.10.99.10 et, pour son BMC, l'adresse 10.10.99.21.</li>
  <li><strong>Semaines 7 à 8 : clôture.</strong> Retrait de l'ancien serveur, effacement puis destruction certifiée de ses disques, DEEE ; obturateurs ; mise à jour de l'inventaire, du plan de baie, de l'étiquetage (aux deux extrémités des câbles) et de la documentation (numéros de série, fins de garantie, adresses des BMC) ; vérification que les alertes du BMC et du contrôleur RAID arrivent bien dans la supervision.</li>
</ol>

<h3>7. Note de synthèse (exemple)</h3>
<blockquote><p>Sur les vingt postes audités, onze sont sains et conservés, six sont prolongés de deux ans par une pièce à 70 euros au plus, un est simplement mal configuré et sera migré vers Windows 11, deux sont trop anciens pour Windows 11 et sont remplacés. Deux supports de stockage défaillants sont traités en urgence. L'hyperviseur, saturé à 86 %, lent et privé de sa redondance électrique, est remplacé avant la fin de sa garantie par un serveur dimensionné pour cinq ans de croissance. Coût total estimé : 23 800 euros HT, sous l'enveloppe de 25 000 euros. À prévoir : environ 5 100 euros en 2028 et 5 100 euros en 2029 pour renouveler les postes de 2019 et de 2020.</p></blockquote>
<p><strong>Erreurs fréquentes</strong> : tout remplacer sans diagnostic ; retenir six SSD de 1,92 To sans vérifier le besoin à cinq ans ; dimensionner le processeur sur « plus de cœurs, c'est mieux » sans penser aux licences ; oublier l'onduleur pendant la phase où les deux serveurs tournent ; migrer les deux contrôleurs de domaine en même temps ; renvoyer ou jeter des disques sans destruction certifiée.</p>`,
  grille: [
    { critere: "Inventaire complet et vérifiable : relevés de chaque machine avec leur source, état SMART, conformité Windows 11, garanties", points: 3 },
    { critere: "Diagnostic des postes : classement justifié par des critères mesurés, distinction entre poste à remplacer et poste à reconfigurer, traitement prioritaire des supports défaillants", points: 4 },
    { critere: "Diagnostic de SRV-HV01 et dimensionnement du serveur : capacité RAID à cinq ans calculée, comparaison d'options, mémoire, cœurs et licences, redondances, BMC, onduleur pendant la migration", points: 5 },
    { critere: "Chiffrage : tableaux cohérents (quantités, prix unitaires, totaux, main-d'œuvre), comparaison des options, respect de l'enveloppe, prix présentés comme ordres de grandeur", points: 4 },
    { critere: "Plan de migration : ordre fondé sur le risque, protection des données (sauvegarde, BitLocker, destruction certifiée, DEEE), retour arrière du serveur, mise à jour de la documentation", points: 3 },
    { critere: "Note de synthèse claire et compréhensible par un non-spécialiste", points: 1 }
  ]
});

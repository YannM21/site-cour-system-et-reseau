COURSE.registerExos({
  id: "m01-c04",
  exercices: [
    {
      titre: "Interpréter les codes d'erreur du Gestionnaire de périphériques",
      niveau: 1,
      enonce: `
<p><strong>Partie A.</strong> Associez chaque situation au code d'erreur qu'affiche le Gestionnaire de périphériques (codes possibles : 10, 22, 28, 43, 45, 52), puis indiquez la première action.</p>
<ol>
  <li>Une station d'accueil USB-C fonctionnait hier ; aujourd'hui, Windows indique qu'il a arrêté le périphérique car celui-ci a signalé des problèmes.</li>
  <li>Un utilisateur a désactivé la webcam de son portable « pour être tranquille » et ne s'en souvient plus.</li>
  <li>Un lecteur de badges, branché sur un poste neuf, apparaît comme « périphérique inconnu » : aucun pilote n'est installé.</li>
  <li>Un vieux scanner, dont le pilote date de 2012, est refusé : Windows ne peut pas vérifier la signature numérique du pilote.</li>
  <li>Une imprimante d'étiquettes USB, actuellement débranchée, apparaît dans la liste des périphériques masqués.</li>
  <li>Une carte réseau ne démarre pas après l'installation d'un pilote générique trouvé sur un site de téléchargement.</li>
</ol>
<p><strong>Partie B.</strong> Sur un poste de l'atelier, vous lancez dans une console en administrateur :</p>
<pre class="terminal">PS C:&#92;&gt; pnputil /enum-devices /problem
Utilitaire Plug-and-Play Microsoft

ID d'instance :                 USBSTOR&#92;Other&amp;Ven_WD&amp;Prod_SES_Device&amp;Rev_1034&#92;57584331413233343536&amp;1
Description de l'appareil :          WD SES Device USB Device
Nom de la classe :                 Inconnu
GUID de la classe :                 Inconnu
Nom du fabricant :           Inconnu
Statut :                     Problème
Code du problème :                28 (0x1C) [CM_PROB_FAILED_INSTALL]
Statut du problème :              0xC0000490</pre>
<p>Le disque dur externe Western Digital de l'atelier est pourtant accessible dans l'Explorateur. Interprétez cette sortie et proposez une conduite à tenir. Comment un script de surveillance pourrait-il détecter ce problème sur tout le parc ?</p>`,
      correction: `
<p><strong>Partie A</strong></p>
<table>
  <thead><tr><th>Situation</th><th>Code</th><th>Première action</th></tr></thead>
  <tbody>
    <tr><td>1. Station d'accueil</td><td>43</td><td>Origine souvent matérielle : tester un autre port, un autre câble, puis le périphérique sur un autre poste ; vérifier le micrologiciel de la station.</td></tr>
    <tr><td>2. Webcam</td><td>22</td><td>Réactiver le périphérique (après avoir vérifié qu'aucune stratégie de l'entreprise ne l'impose).</td></tr>
    <tr><td>3. Lecteur de badges</td><td>28</td><td>Relever les identifiants VID et PID (propriétés, onglet Détails, « Numéros d'identification du matériel »), puis installer le pilote du constructeur.</td></tr>
    <tr><td>4. Scanner ancien</td><td>52</td><td>Chercher un pilote récent et signé ; à défaut, remplacer le scanner. Jamais de désactivation de la vérification de signature ni de l'intégrité de la mémoire.</td></tr>
    <tr><td>5. Imprimante débranchée</td><td>45</td><td>Rien : c'est normal pour un matériel amovible non connecté.</td></tr>
    <tr><td>6. Carte réseau</td><td>10</td><td>Pilote inadapté : restaurer le pilote précédent (onglet Pilote, « Restaurer le pilote ») ou installer celui du constructeur du poste.</td></tr>
  </tbody>
</table>
<p><strong>Partie B</strong></p>
<ul>
  <li>Le disque lui-même fonctionne : il utilise le pilote de classe du stockage de masse USB, intégré à Windows. L'appareil en erreur est un <strong>second périphérique</strong> exposé par le boîtier, « WD SES Device » (fonctions de gestion propres au fabricant), pour lequel aucun pilote n'est installé : <strong>code 28</strong>, « Les pilotes ne sont pas installés ».</li>
  <li>Les identifiants <code>Ven_WD</code> et <code>Prod_SES_Device</code> désignent le fabricant et le produit, même si Windows indique « Inconnu » pour la classe et le fabricant.</li>
  <li>Conduite à tenir : si les fonctions du fabricant (gestion du boîtier, mise à jour de son micrologiciel) sont utiles, installer le pilote depuis le site de Western Digital ; sinon, l'erreur est sans conséquence pour l'accès aux fichiers. Dans les deux cas, on documente pour ne pas réanalyser ce cas à chaque inventaire.</li>
  <li>Détection par script : <code>pnputil</code> renvoie un code de sortie 0 même quand il trouve des périphériques en erreur, il faudrait donc analyser son texte. On préfère PowerShell, qui renvoie des objets :
<pre><code class="lang-powershell">Get-CimInstance Win32_PnPEntity | Where-Object ConfigManagerErrorCode -ne 0 |
    Select-Object Name, ConfigManagerErrorCode</code></pre>
  Ici, la commande renvoie la ligne <code>WD SES Device USB Device</code> avec le code 28. <code>Get-PnpDevice -PresentOnly | Where-Object Status -ne 'OK'</code> donne la même information avec un état <code>Error</code>.</li>
</ul>
<p><strong>Erreurs fréquentes</strong> : confondre le code 22 (désactivé) avec le code 45 (débranché) ; réinstaller le pilote du disque alors que le disque fonctionne ; s'appuyer sur le code de sortie de <code>pnputil</code> dans un script.</p>`
    },
    {
      titre: "Identifier un matériel et son pilote, sous Windows et sous Linux",
      niveau: 1,
      enonce: `
<p>Extrait de la liste des identifiants de fabricants : <code>8086</code> Intel, <code>10DE</code> NVIDIA, <code>10EC</code> Realtek.</p>
<ol>
  <li>Le Gestionnaire de périphériques d'un poste affiche un « Contrôleur Ethernet » en erreur, d'identifiant matériel <code>PCI&#92;VEN_10EC&amp;DEV_8168</code>. Que vous apprend cet identifiant, et où cherchez-vous le pilote ?</li>
  <li>Quelle est la différence entre les identifiants VEN/DEV et VID/PID ?</li>
</ol>
<p>Sur un portable de test installé en Debian 13, le Wi-Fi ne fonctionne pas. Vous relevez :</p>
<pre class="terminal">$ lspci -k -s 00:14.3
00:14.3 Network controller: Intel Corporation Alder Lake-P PCH CNVi WiFi (rev 01)
	Subsystem: Intel Corporation Wi-Fi 6E AX211 160MHz
	Kernel modules: iwlwifi
$ sudo dmesg -T --level=err,warn | grep iwlwifi
[jeu. 19 nov. 2026 10:02:11] iwlwifi 0000:00:14.3: firmware: failed to load iwlwifi-so-a0-gf-a0-89.ucode (-2)
[jeu. 19 nov. 2026 10:02:11] iwlwifi 0000:00:14.3: no suitable firmware found!</pre>
<ol start="3">
  <li>Le matériel est-il détecté ? Un pilote le gère-t-il ? Quelle est la cause et la correction ?</li>
  <li>Un collègue lance <code>dmesg</code> sans <code>sudo</code> et obtient une erreur de permission. Est-ce un problème ?</li>
  <li>Quelle commande liste les périphériques USB avec leurs identifiants, et laquelle permet d'observer en direct ce que le noyau détecte quand on branche une clé ?</li>
</ol>`,
      correction: `
<ol>
  <li><code>VEN_10EC</code> : le fabricant de la puce est <strong>Realtek</strong> ; <code>DEV_8168</code> : le modèle de contrôleur. Windows compare cet identifiant aux fichiers <code>.inf</code> des pilotes disponibles. On cherche le pilote d'abord sur le site ou dans l'outil du <strong>constructeur du poste</strong> (ensemble validé pour le modèle), puis, à défaut, chez le fabricant de la puce. On évite les sites de téléchargement de pilotes génériques.</li>
  <li>VEN et DEV identifient le fabricant et le modèle d'un périphérique <strong>PCI Express</strong> ; VID et PID jouent le même rôle pour un périphérique <strong>USB</strong>. Sous Linux, <code>lspci -nn</code> affiche les premiers entre crochets (par exemple <code>[8086:15bc]</code>) et <code>lsusb</code> les seconds.</li>
  <li>Le matériel est <strong>détecté</strong> (il apparaît dans <code>lspci</code>) et le module <code>iwlwifi</code> existe, mais la ligne <code>Kernel driver in use</code> est <strong>absente</strong> : aucun pilote ne le gère. Les messages du noyau donnent la cause : le fichier de <strong>micrologiciel</strong> que le pilote doit charger dans la carte est introuvable (<code>failed to load</code>). Correction : installer le paquet <code>firmware-iwlwifi</code>, de la section <code>non-free-firmware</code> (proposée par défaut par l'installateur depuis Debian 12), puis redémarrer et vérifier :
<pre><code class="lang-bash">sudo apt install firmware-iwlwifi
sudo systemctl reboot
lspci -k -s 00:14.3          # après redémarrage : la ligne « Kernel driver in use: iwlwifi » doit apparaître</code></pre>
  Cette panne illustre la distinction du cours : le <strong>pilote</strong> s'exécute dans le noyau, le <strong>micrologiciel</strong> dans le périphérique.</li>
  <li>Non : sur Debian et Ubuntu, la lecture de <code>dmesg</code> est réservée à l'administrateur (paramètre <code>kernel.dmesg_restrict</code>). Il faut <code>sudo dmesg</code>.</li>
  <li><code>lsusb</code> liste les périphériques USB avec leurs identifiants <code>VID:PID</code> ; <code>sudo dmesg -w</code> suit en direct les messages du noyau pendant qu'on branche le périphérique.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : réinstaller le système parce que « le Wi-Fi ne marche pas » ; confondre le module disponible (<code>Kernel modules</code>) et le module effectivement utilisé (<code>Kernel driver in use</code>) ; télécharger un pilote sur un site tiers à partir du seul nom affiché.</p>`
    },
    {
      titre: "Diagnostiquer le disque de PC-GRE-008",
      niveau: 2,
      enonce: `
<p>L'utilisatrice de <code>PC-GRE-008</code>, à l'agence de Grenoble, signale des gels de plusieurs secondes à l'ouverture des fichiers, de plus en plus fréquents. Le poste possède un disque dur de 1 To. Lors de l'inventaire du trimestre précédent, l'attribut 197 valait 0. Un collègue a démarré le poste sur une clé Linux et vous transmet :</p>
<pre class="terminal">$ sudo smartctl -H /dev/sda
SMART overall-health self-assessment test result: PASSED

$ sudo smartctl -A /dev/sda | grep -E "ID#|^  5|^  9|^197|^198"
ID# ATTRIBUTE_NAME          FLAG     VALUE WORST THRESH TYPE      UPDATED  WHEN_FAILED RAW_VALUE
  5 Reallocated_Sector_Ct   0x0033   100   100   010    Pre-fail  Always       -       8
  9 Power_On_Hours          0x0032   065   065   000    Old_age   Always       -       31207
197 Current_Pending_Sector  0x0012   100   100   000    Old_age   Always       -       24
198 Offline_Uncorrectable   0x0010   100   100   000    Old_age   Offline      -       24

$ sudo dmesg -T --level=err,warn | tail -n 3
[jeu. 19 nov. 2026 09:14:02] ata2.00: failed command: READ FPDMA QUEUED
[jeu. 19 nov. 2026 09:14:02] ata2.00: error: { UNC }
[jeu. 19 nov. 2026 09:14:03] I/O error, dev sda, sector 312581808 op 0x0:(READ) flags 0x0 phys_seg 1 prio class 0</pre>
<ol>
  <li>Interprétez chaque élément : verdict, attributs 5, 197 et 198, messages du noyau.</li>
  <li>Le collègue propose de lancer tout de suite un autotest long « pour être sûr ». Que répondez-vous, et dans quel ordre agissez-vous ?</li>
  <li>Le lendemain, vous obtenez le journal suivant. Que concluez-vous ?</li>
</ol>
<pre class="terminal">$ sudo smartctl -l selftest /dev/sda
SMART Self-test log structure revision number 1
Num  Test_Description    Status                  Remaining  LifeTime(hours)  LBA_of_first_error
# 1  Extended offline    Completed: read failure       40%     31209         312581808
# 2  Short offline       Completed without error       00%     31207         -</pre>
<ol start="4">
  <li>Un autre collègue suggère de lancer <code>chkdsk</code> sous Windows pour « réparer le disque ». Qu'en pensez-vous ?</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li><strong>PASSED</strong> : aucun seuil constructeur n'est franchi ; ce verdict, très tolérant, ne prouve rien.</li>
      <li><strong>5 = 8</strong> : huit secteurs ont déjà été réalloués.</li>
      <li><strong>197 = 24</strong> : 24 secteurs illisibles attendent une réallocation, contre 0 au trimestre précédent ; <strong>198 = 24</strong> : ils sont impossibles à lire ou à corriger. Un attribut 197 non nul impose de sauvegarder immédiatement.</li>
      <li>Les messages du noyau confirment : <code>UNC</code> (<em>uncorrectable</em>) et une erreur d'entrée/sortie en lecture sur <code>sda</code>, secteur 312581808. Les gels correspondent aux tentatives répétées de lecture de ces secteurs.</li>
    </ul>
  </li>
  <li><strong>Pas tout de suite.</strong> Un disque qui commence à défaillir peut mourir pendant un test de surface. L'ordre est :
    <ol>
      <li><strong>Sauvegarder d'abord</strong> : copier en priorité le dossier local de l'utilisatrice vers son espace sur <code>SRV-FIC01</code> (ou réaliser une image du disque).</li>
      <li><strong>Noter les compteurs</strong> dans le ticket et l'inventaire, pour suivre leur évolution.</li>
      <li>Lancer ensuite les autotests : <code>sudo smartctl -t short /dev/sda</code>, puis <code>sudo smartctl -t long /dev/sda</code> ; ils sont exécutés par le disque lui-même et le résultat se lit après coup avec <code>smartctl -l selftest</code>.</li>
      <li><strong>Décider</strong> : ici, le compteur 197 non nul suffit déjà à justifier le remplacement.</li>
    </ol>
  </li>
  <li>L'autotest long a <strong>échoué</strong> (« read failure ») avec 40 % du test restant, donc à environ 60 % de sa progression, et le premier secteur fautif (LBA 312581808) est celui des messages du noyau. Le diagnostic est confirmé : <strong>remplacement du disque</strong>, de préférence par un SSD, et réinstallation ou restauration du poste. Le disque retiré contient des données de l'entreprise : il est détruit ou effacé de manière sécurisée, avec traçabilité, avant de rejoindre la filière DEEE.</li>
  <li><code>chkdsk</code> vérifie la <strong>cohérence du système de fichiers</strong>, pas l'état physique du disque. Il ne répare pas une surface qui se dégrade et, sur un disque fragile, ses lectures intensives peuvent précipiter la panne avant la sauvegarde. Ce n'est pas l'outil du diagnostic matériel.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : se rassurer avec « PASSED » ; tester avant de sauvegarder ; lancer <code>chkdsk /r</code> sur un disque mourant ; oublier de comparer avec l'inventaire précédent.</p>`
    },
    {
      titre: "Remettre en service l'imprimante d'étiquettes du quai",
      niveau: 2,
      enonce: `
<p>Sur le quai de chargement du siège, le poste <code>PC-SIE-038</code> pilote en USB l'imprimante thermique <code>Etiquettes-Quai1</code>. Un lundi matin, plus rien ne sort ; vendredi, l'équipe avait signalé des étiquettes décalées et tronquées. Le chef de quai affirme que « rien n'a changé ». Vous relevez, dans une console PowerShell en administrateur :</p>
<pre class="terminal">PS C:&#92;&gt; Get-Printer -Name 'Etiquettes-Quai1' | Select-Object Name, DriverName, PortName, PrinterStatus

Name             DriverName            PortName PrinterStatus
----             ----------            -------- -------------
Etiquettes-Quai1 Pilote thermique v5.2 USB001   Error

PS C:&#92;&gt; Get-PrintJob -PrinterName 'Etiquettes-Quai1' | Select-Object Id, DocumentName, UserName, JobStatus

Id DocumentName              UserName JobStatus
-- ------------              -------- ---------
 4 Bordereau-1187.pdf        l.petit  Error, Printing
 5 Etiquettes-tournee-12.pdf l.petit
 6 Etiquettes-tournee-13.pdf j.martin
 7 Etiquettes-tournee-14.pdf j.martin</pre>
<p>L'historique de Windows Update du poste montre, jeudi soir, l'installation d'un pilote « Pilote thermique v5.2 » ; la version validée par le service informatique est la 4.8.</p>
<ol>
  <li>Expliquez les deux symptômes (étiquettes décalées vendredi, plus rien lundi).</li>
  <li>Écrivez, dans l'ordre, les actions et commandes pour remettre l'imprimante en service.</li>
  <li>Quelles mesures prenez-vous pour que l'incident ne se reproduise pas ?</li>
  <li>Le chef de quai, utilisateur standard, voulait installer lui-même l'ancien pilote depuis une clé USB. Pourquoi n'a-t-il pas pu ?</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Vendredi</strong> : le pilote installé automatiquement jeudi par Windows Update a des paramètres de format d'étiquette différents : impression décalée et tronquée. <strong>Lundi</strong> : le document <code>Bordereau-1187.pdf</code> est en erreur en tête de file ; un document en erreur ou corrompu <strong>bloque toute la file</strong>, et les impressions suivantes s'accumulent derrière lui. Le « rien n'a changé » est démenti par l'historique des mises à jour.</li>
  <li>Remise en service :
    <ol>
      <li>Vérifier les causes physiques triviales : capot fermé, rouleau d'étiquettes engagé, câble USB branché.</li>
      <li>Prévenir les utilisateurs du poste que les documents en attente vont être supprimés et devront être relancés.</li>
      <li>Purger la file dans une console PowerShell en administrateur :
<pre><code class="lang-powershell">Stop-Service -Name Spooler
Remove-Item -Path "$env:SystemRoot&#92;System32&#92;spool&#92;PRINTERS&#92;*" -Force
Start-Service -Name Spooler
Get-PrintJob -PrinterName 'Etiquettes-Quai1'     # ne doit plus rien renvoyer</code></pre></li>
      <li>Revenir au pilote validé : Gestionnaire de périphériques, propriétés de l'imprimante, onglet Pilote, <strong>Restaurer le pilote</strong> ; à défaut, réinstaller la version 4.8 du constructeur, par exemple avec <code>pnputil /add-driver</code> depuis le dossier de pilotes validés.</li>
      <li>Imprimer une étiquette de test, la faire lire par un scanner du transporteur, puis faire relancer les bordereaux et étiquettes de tournée.</li>
      <li>Documenter le ticket : cause (pilote installé par Windows Update), actions, version restaurée.</li>
    </ol>
  </li>
  <li>Prévention : <strong>exclure les pilotes des mises à jour Windows</strong> sur ces postes critiques, par stratégie de groupe, et déployer soi-même les versions validées ; conserver les paquets validés (<code>pnputil /export-driver</code>) pour pouvoir les réinstaller rapidement. Lors du prochain achat, vérifier la compatibilité de l'imprimante avec le pilote de classe IPP, car Microsoft réduit progressivement la distribution des pilotes d'impression tiers par Windows Update.</li>
  <li>Depuis les correctifs de 2021 contre la vulnérabilité <strong>PrintNightmare</strong>, Windows réserve par défaut l'installation des pilotes d'impression aux <strong>administrateurs</strong>. C'est au technicien de déployer le pilote. C'est d'ailleurs souhaitable : un pilote d'impression s'exécute avec des privilèges élevés.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : redémarrer le poste en boucle sans purger la file ; supprimer le dossier <code>PRINTERS</code> sans arrêter le spouleur ; oublier de prévenir que la purge touche les documents de <strong>tous</strong> les utilisateurs ; se contenter de restaurer le pilote sans empêcher sa réinstallation automatique.</p>`
    },
    {
      titre: "Écrans bleus, SSD défaillant et retours sous garantie",
      niveau: 3,
      enonce: `
<p>Deux portables du service Commercial, sous garantie constructeur avec intervention sur site le jour ouvré suivant, sont signalés le même jour. Tous deux sont chiffrés par BitLocker.</p>
<p><strong>PC-SIE-036</strong> : depuis trois semaines, un écran bleu tous les deux ou trois jours, chaque fois avec un code différent (<code>MEMORY_MANAGEMENT</code>, <code>PAGE_FAULT_IN_NONPAGED_AREA</code>, <code>IRQL_NOT_LESS_OR_EQUAL</code>). Aucun pilote n'a été mis à jour récemment. L'outil de diagnostic de la mémoire Windows n'a trouvé aucune erreur. Le portable contient deux barrettes SO-DIMM de 16 Go. La recherche des erreurs matérielles donne :</p>
<pre class="terminal">PS C:&#92;&gt; Get-WinEvent -FilterHashtable @{ LogName = 'System'; ProviderName = 'Microsoft-Windows-WHEA-Logger' } -MaxEvents 20
Get-WinEvent : Aucun événement correspondant aux critères de sélection spécifiés n'a été trouvé.</pre>
<p><strong>PC-SIE-037</strong> : le portable se fige plusieurs secondes, puis Windows signale des fichiers illisibles. Démarré sur une clé Linux :</p>
<pre class="terminal">$ sudo smartctl -a /dev/nvme0 | grep -E "Critical|Spare|Used|Integrity"
Critical Warning:                   0x04
Available Spare:                    100%
Available Spare Threshold:          10%
Percentage Used:                    7%
Media and Data Integrity Errors:    96</pre>
<ol>
  <li>Pour PC-SIE-036 : quelle hypothèse privilégiez-vous ? Les résultats de l'outil Windows et de la recherche WHEA l'écartent-ils ? Décrivez le plan de test jusqu'à l'identification de la pièce.</li>
  <li>Pour PC-SIE-037 : interprétez les indicateurs. Que faites-vous en premier ?</li>
  <li>Rédigez la procédure de retour sous garantie commune aux deux cas.</li>
  <li>Le constructeur exige le retour du SSD défectueux de PC-SIE-037 pour envoyer le neuf. Quel problème cela pose-t-il, et quelles solutions existent ?</li>
</ol>`,
      correction: `
<ol>
  <li><strong>PC-SIE-036 : hypothèse mémoire.</strong> Des écrans bleus aux codes variés, sans changement logiciel récent, orientent vers la mémoire vive.
    <ul>
      <li>L'outil <code>mdsched.exe</code> est un premier filtre aux tests limités : un résultat négatif <strong>ne disculpe pas</strong> la mémoire. L'absence d'événement WHEA n'est pas une erreur de la commande : le message signifie seulement qu'aucune erreur matérielle n'a été consignée, ce qui n'innocente pas non plus une barrette.</li>
      <li>Plan : démarrer <strong>MemTest86</strong> (signé, compatible avec le démarrage sécurisé) ou Memtest86+ depuis une clé USB et le laisser tourner <strong>plusieurs passes, idéalement une nuit</strong>. Une seule erreur condamne la configuration.</li>
      <li>En cas d'erreurs, <strong>isoler</strong> : tester chaque barrette <strong>seule, dans le même emplacement</strong>, pour distinguer une barrette défectueuse d'un emplacement de la carte mère ; vérifier qu'aucun profil XMP ou EXPO n'est activé dans le micrologiciel. On ne change qu'une chose à la fois.</li>
      <li>Conserver les preuves : photo de l'écran de MemTest86, emplacement et référence de la barrette fautive.</li>
    </ul>
  </li>
  <li><strong>PC-SIE-037 : SSD défaillant.</strong> <code>Critical Warning</code> devrait valoir 0 : toute autre valeur signale un problème. Surtout, <code>Media and Data Integrity Errors</code> vaut 96 au lieu de 0 : des données n'ont pas pu être corrigées, ce qui explique les fichiers illisibles. L'usure (7 %) et la réserve (100 %) sont normales : le SSD n'est pas usé, il est défectueux. Priorité absolue : <strong>sauvegarder</strong> ce qui peut encore l'être (dossiers locaux vers <code>SRV-FIC01</code>), en copiant d'abord les fichiers les plus importants.</li>
  <li>Procédure de retour :
    <ol>
      <li>Vérifier la garantie à partir du <strong>numéro de série</strong> (<code>Get-CimInstance Win32_BIOS</code>, propriété <code>SerialNumber</code>, ou étiquette).</li>
      <li>Lancer le <strong>diagnostic du constructeur</strong> (diagnostic avant démarrage) et conserver son <strong>code de validation</strong> ou d'échec : le support le demande presque toujours avant d'intervenir.</li>
      <li>Joindre ses propres éléments : résultats de MemTest86, compteurs SMART, photos.</li>
      <li>Ouvrir la demande par téléphone ou sur le portail ; noter le numéro de retour (RMA) ou le rendez-vous du technicien.</li>
      <li>Renvoyer la pièce défectueuse dans l'emballage fourni et dans le délai imparti, sous peine de facturation de la pièce neuve.</li>
      <li>Tracer dans le ticket et l'inventaire : pièce remplacée, numéros de série ancien et nouveau, date.</li>
    </ol>
  </li>
  <li>Le SSD renvoyé contient les données de l'entreprise, peut-être des données personnelles protégées par le RGPD, et un SSD en panne ne peut pas être effacé. Solutions :
    <ul>
      <li><strong>BitLocker</strong> : le disque étant chiffré, ses données sont illisibles sans la clé ; le risque est fortement réduit.</li>
      <li>L'<strong>option de conservation du disque défectueux</strong> (<em>keep your hard drive</em>, rétention des supports), à souscrire de préférence dès l'achat : le disque neuf est fourni sans retour de l'ancien, que l'entreprise détruit elle-même avec un certificat.</li>
      <li>Si le disque fonctionne encore partiellement, tenter un effacement sécurisé avant l'envoi.</li>
    </ul>
    Pour la barrette de PC-SIE-036, la question ne se pose pas : la mémoire vive ne conserve rien hors tension.
  </li>
</ol>
<p><strong>Erreurs fréquentes</strong> : conclure « mémoire saine » après <code>mdsched</code> ; changer les deux barrettes et la carte mère d'un coup ; appeler le support sans code de diagnostic du constructeur ; renvoyer un SSD non chiffré sans réfléchir aux données qu'il contient.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Quelle est la différence entre un pilote et le micrologiciel d'un périphérique ?", choix: ["Il n'y en a aucune, ce sont deux noms pour la même chose", "Le pilote s'exécute dans le périphérique, le micrologiciel dans le noyau", "Le pilote s'exécute dans le noyau, le micrologiciel dans le périphérique", "Le micrologiciel n'existe que sur les imprimantes"], bonne: 2, explication: "Le pilote traduit les demandes du système en commandes propres au matériel et s'exécute dans le noyau. Le micrologiciel est stocké et exécuté dans le périphérique (SSD, carte réseau, station d'accueil, imprimante). Les deux se mettent à jour séparément." },
      { q: "Un poste affiche un « périphérique inconnu ». Quel est le moyen le plus fiable d'identifier le matériel pour trouver son pilote ?", choix: ["Relever ses identifiants matériels (VEN/DEV ou VID/PID)", "Installer un logiciel de mise à jour automatique des pilotes trouvé sur Internet", "Ouvrir le boîtier et lire les étiquettes de toutes les puces", "Désinstaller puis réinstaller Windows"], bonne: 0, explication: "Les identifiants matériels désignent le fabricant et le modèle exacts, même quand Windows ne sait pas nommer le périphérique. On cherche ensuite le pilote sur le site du constructeur du poste. Les logiciels tiers de mise à jour de pilotes sont une source douteuse." },
      { q: "Dans le Gestionnaire de périphériques, une station d'accueil affiche « Windows a arrêté ce périphérique car il a signalé des problèmes ». De quel code s'agit-il et quelle piste privilégier ?", choix: ["Code 22 : réactiver le périphérique", "Code 43 : tester un autre port, câble ou poste", "Code 28 : installer le pilote fourni par le constructeur de la station", "Code 45 : rebrancher le périphérique"], bonne: 1, explication: "Le code 43 indique que le périphérique a signalé des problèmes ; l'origine est souvent matérielle (carte graphique, périphérique USB, station d'accueil). Le code 22 désigne un périphérique désactivé, le 28 un pilote absent et le 45 un périphérique débranché." },
      { q: "Une mise à jour du pilote graphique, la veille, a rendu l'affichage instable. Quelle action est la plus rapide et la plus sûre ?", choix: ["Réinstaller Windows", "Désactiver l'intégrité de la mémoire", "Remplacer la carte graphique", "Utiliser « Restaurer le pilote »"], bonne: 3, explication: "Restaurer le pilote revient à la version précédente, conservée par Windows, quand une mise à jour a introduit un problème. Rien ne justifie de réinstaller le système, de remplacer une pièce ou d'affaiblir une protection du noyau." },
      { q: "Pourquoi un script de surveillance ne doit-il pas se fier au code de sortie de pnputil /enum-devices /problem ?", choix: ["Parce que pnputil n'existe pas dans Windows 11", "Parce que pnputil renvoie 0 même s'il trouve des erreurs", "Parce que pnputil efface les pilotes en erreur", "Parce que pnputil ne fonctionne que dans l'invite de commandes"], bonne: 1, explication: "Que des périphériques soient en erreur ou non, la commande se termine avec le code 0 : elle a réussi à lister. Get-PnpDevice ou Win32_PnPEntity (ConfigManagerErrorCode) renvoient des objets filtrables. pnputil existe dans Windows 10 et 11, fonctionne aussi dans PowerShell et n'efface rien avec cette option." },
      { q: "Un fournisseur conseille d'exécuter bcdedit /set testsigning on pour faire fonctionner un vieux scanner. Que répondez-vous ?", choix: ["C'est la procédure normale pour tous les scanners", "C'est sans risque si l'antivirus est à jour", "Refuser : cela affaiblit la sécurité de tout le poste", "Il suffit de le faire en tant qu'utilisateur standard"], bonne: 2, explication: "Un pilote s'exécute dans le noyau : désactiver la vérification de signature ouvre la porte à des pilotes malveillants. Le mode de test est refusé tant que le démarrage sécurisé est actif. En entreprise, la réponse est un pilote à jour du constructeur ou le remplacement du matériel." },
      { q: "Sous Linux, comment savoir quel module du noyau gère effectivement une carte réseau ?", choix: ["lspci -k, ligne « Kernel driver in use »", "lsusb", "free -h", "modinfo sans argument"], bonne: 0, explication: "lspci -k affiche, pour chaque périphérique PCIe, le module utilisé (Kernel driver in use) et les modules capables de le gérer (Kernel modules). lsusb concerne l'USB, free la mémoire, et modinfo décrit un module dont on donne le nom." },
      { q: "Une carte Wi-Fi apparaît dans lspci, mais sans ligne « Kernel driver in use », et dmesg indique « failed to load firmware ». Que faites-vous ?", choix: ["Recompiler le noyau", "Changer la carte Wi-Fi", "Désactiver le démarrage sécurisé dans l'UEFI, puis redémarrer", "Installer le paquet firmware-* correspondant"], bonne: 3, explication: "Le pilote existe mais ne trouve pas le fichier de micrologiciel à charger dans la carte. Le paquet firmware-* adapté (firmware-iwlwifi, firmware-realtek) règle le problème. La carte n'est pas défectueuse, et le démarrage sécurisé n'est pas en cause." },
      { q: "Quelle règle fondamentale s'applique pendant l'étape d'isolement d'un diagnostic matériel ?", choix: ["Remplacer d'un coup toutes les pièces suspectes pour gagner du temps", "Ne changer qu'une chose à la fois, en partant du plus probable et du moins coûteux", "Commencer par remplacer la carte mère", "Réinstaller le système avant tout test"], bonne: 1, explication: "Changer plusieurs pièces à la fois peut faire disparaître la panne sans savoir laquelle était défectueuse. On procède par hypothèses successives, du plus probable et du moins coûteux au plus lourd. Commencer par la carte mère, la pièce la plus coûteuse et rarement en cause, ou réinstaller le système avant tout test, contredit cette règle et peut détruire des indices." },
      { q: "Un poste passe le POST avec une seule barrette mais pas avec les deux. Les codes du voyant d'alimentation clignotent selon une séquence. Où trouvez-vous leur signification ?", choix: ["Dans un tableau universel des codes de bips", "Dans l'Observateur d'événements de Windows", "Dans le manuel de maintenance du modèle exact", "Dans la documentation de la barrette mémoire ajoutée"], bonne: 2, explication: "Bips et clignotements sont propres à chaque constructeur, et même à chaque génération : il n'existe pas de tableau universel. L'Observateur d'événements ne voit rien puisque Windows n'a pas démarré." },
      { q: "Un poste fait des écrans bleus aux codes variés. L'outil de diagnostic de la mémoire Windows ne trouve rien. Qu'en concluez-vous ?", choix: ["La mémoire est saine : on cherche ailleurs", "Elle n'est pas innocentée : MemTest86 s'impose", "Il faut remplacer immédiatement le processeur", "Il faut désactiver le fichier d'échange pour soulager la mémoire"], bonne: 1, explication: "L'outil intégré de Windows effectue des tests limités : c'est un premier filtre. Des écrans bleus aux codes variés orientent vers la mémoire ; un test approfondi de plusieurs passes, hors système, est nécessaire. Une seule erreur suffit à condamner la configuration." },
      { q: "Un disque dur affiche « PASSED », mais l'attribut 197 vaut 24 et augmente. Un collègue propose chkdsk /r pour le réparer. Que répondez-vous ?", choix: ["Bonne idée, chkdsk répare les secteurs physiques", "Il faut d'abord défragmenter le disque pour regrouper les secteurs", "Il faut d'abord lancer un autotest long", "Non : sauvegarder d'abord, puis remplacer le disque"], bonne: 3, explication: "chkdsk contrôle la cohérence du système de fichiers et ne répare pas une surface qui se dégrade. Avec un compteur 197 non nul, la priorité est la sauvegarde, car un test intensif peut précipiter la panne ; le remplacement est justifié. La défragmentation ajouterait des accès inutiles." },
      { q: "La file d'attente d'une imprimante locale est bloquée par un document en erreur. Quelle procédure applique-t-on, en administrateur ?", choix: ["Arrêter Spooler, vider spool PRINTERS, relancer Spooler", "Désinstaller l'imprimante et la réinstaller", "Redémarrer le poste plusieurs fois", "Supprimer le pilote du magasin avec pnputil /delete-driver"], bonne: 0, explication: "On arrête le spouleur, on supprime les fichiers en attente du dossier spool PRINTERS, puis on le redémarre. La purge supprime les documents de tous les utilisateurs du poste, d'où la nécessité de prévenir. Supprimer le pilote ou réinstaller l'imprimante ne vide pas la file." },
      { q: "Pour une PME qui achète des postes pour son activité, quelle garantie joue en pratique quand une pièce tombe en panne ?", choix: ["La garantie légale de conformité du Code de la consommation", "Aucune garantie ne s'applique aux entreprises", "L'assurance multirisque de l'entreprise", "La garantie commerciale du constructeur"], bonne: 3, explication: "La garantie légale de conformité protège les consommateurs, pas une entreprise qui achète pour son activité. La garantie des vices cachés s'applique mais sa mise en œuvre est lourde. C'est la garantie contractuelle du constructeur, avec son niveau de service, qui joue en pratique." }
    ]
  },
  tp: {
    titre: "Pilotes, périphériques en erreur et file d'impression",
    duree: "2 h",
    objectif: "Identifier des périphériques par leurs identifiants matériels, inventorier et sauvegarder les pilotes, provoquer puis corriger un périphérique en erreur, consulter les journaux d'erreurs matérielles, débloquer une file d'impression et relever les pilotes d'une machine Linux.",
    materiel: [
      "Une machine virtuelle Windows 11 en version d'évaluation (4 Go de RAM, 64 Go de disque), nommée PC-SIE-TP, sur VirtualBox 7 ou Hyper-V : toutes les manipulations qui modifient le système se font dans cette VM",
      "La machine virtuelle Debian 13 DEB-INVENTAIRE du TP m01-c01",
      "Votre poste réel, utilisé en lecture seule pour l'étape 8",
      "Une clé USB quelconque, facultative, pour l'étape 7"
    ],
    etapes: [
      { titre: "Lire les identifiants matériels dans le Gestionnaire de périphériques", html: `
<p>Dans la VM Windows 11, ouvrez le Gestionnaire de périphériques (clic droit sur le bouton Démarrer). Développez « Cartes réseau », ouvrez les propriétés de la carte, onglet <strong>Détails</strong>, propriété « Numéros d'identification du matériel ». Sous VirtualBox, avec la carte par défaut, vous lisez une valeur de la forme <code>PCI&#92;VEN_8086&amp;DEV_100E&amp;SUBSYS_...</code> : une carte Intel PRO/1000 MT émulée. Sous Hyper-V, la carte est un périphérique virtuel de Microsoft, dont l'identifiant commence par <code>VMBUS</code> : relevez-le de la même façon.</p>
<p>Dans l'onglet <strong>Pilote</strong>, relevez le fournisseur, la date, la version et l'état du bouton « Restaurer le pilote ». Dans le menu Affichage, cochez « Afficher les périphériques cachés » : les périphériques grisés sont absents (débranchés).</p>
<p>Si un périphérique apparaît avec un triangle jaune (cas fréquent dans une VM VirtualBox sans les additions invité : un « Périphérique système de base » d'identifiant <code>PCI&#92;VEN_80EE&amp;DEV_CAFE</code>, où 80EE désigne le fabricant de VirtualBox), relevez son code d'erreur dans l'onglet Général.</p>` },
      { titre: "Inventorier les pilotes en ligne de commande", html: `
<p>Dans une console PowerShell <strong>en administrateur</strong> de la VM :</p>
<pre><code class="lang-powershell">pnputil /enum-devices /problem
pnputil /enum-drivers
pnputil /enum-devices /class Display /drivers</code></pre>
<p>Sur une VM sans périphérique en erreur, la première commande répond « Aucun appareil n'a été trouvé sur le système. ». Puis, dans une console ordinaire :</p>
<pre><code class="lang-powershell">Get-PnpDevice -PresentOnly | Where-Object Status -ne 'OK' |
    Select-Object Status, Class, FriendlyName, InstanceId
Get-CimInstance Win32_PnPEntity | Where-Object ConfigManagerErrorCode -ne 0 |
    Select-Object Name, ConfigManagerErrorCode
Get-CimInstance Win32_PnPSignedDriver | Where-Object DeviceClass -eq 'DISPLAY' |
    Select-Object DeviceName, DriverVersion, DriverDate, Signer</code></pre>
<p>Pour chaque paquet listé par <code>pnputil /enum-drivers</code>, repérez le nom publié (<code>oemNN.inf</code>), le nom d'origine et le fournisseur. Comparez le signataire du pilote graphique avec celui de l'exemple du cours.</p>` },
      { titre: "Sauvegarder les pilotes tiers", html: `
<p>Toujours en administrateur dans la VM, exportez les pilotes tiers du magasin, comme avant une réinstallation :</p>
<pre><code class="lang-powershell">New-Item -ItemType Directory -Path "C:&#92;Sauvegarde-pilotes" -Force
pnputil /export-driver * C:&#92;Sauvegarde-pilotes
Get-ChildItem -Path "C:&#92;Sauvegarde-pilotes" -Recurse -Filter *.inf | Select-Object FullName</code></pre>
<p>Chaque paquet est exporté dans un sous-dossier avec ses fichiers <code>.inf</code>, <code>.sys</code> et <code>.cat</code>. Ces dossiers se réinstallent avec <code>pnputil /add-driver C:&#92;Sauvegarde-pilotes&#92;*.inf /subdirs /install</code>. Si le magasin ne contient aucun pilote tiers, le dossier reste vide : notez-le.</p>` },
      { titre: "Provoquer puis corriger un périphérique en erreur", html: `
<p>Dans le Gestionnaire de périphériques de la VM, choisissez un périphérique non critique, par exemple le contrôleur audio, et désactivez-le (clic droit, « Désactiver l'appareil »). Relancez :</p>
<pre><code class="lang-powershell">Get-PnpDevice -PresentOnly | Where-Object Status -ne 'OK' | Select-Object Status, Class, FriendlyName
Get-CimInstance Win32_PnPEntity | Where-Object ConfigManagerErrorCode -ne 0 | Select-Object Name, ConfigManagerErrorCode</code></pre>
<p>Le périphérique apparaît avec le <strong>code 22</strong> (désactivé), et une flèche vers le bas dans le Gestionnaire. Réactivez-le et vérifiez que les deux commandes ne le renvoient plus.</p>
<p>Sous VirtualBox, si vous avez relevé à l'étape 1 un périphérique en <strong>code 28</strong>, installez les additions invité (menu Périphériques, « Insérer l'image CD des Additions invité », puis lancez le programme d'installation depuis le lecteur), redémarrez et vérifiez que le périphérique est désormais reconnu : vous venez de résoudre un code 28 en identifiant le fabricant par son identifiant.</p>` },
      { titre: "Consulter les erreurs matérielles et tester la mémoire", html: `
<pre><code class="lang-powershell">Get-WinEvent -FilterHashtable @{ LogName = 'System'; ProviderName = 'Microsoft-Windows-WHEA-Logger' } -MaxEvents 20 |
    Select-Object TimeCreated, Id, Message</code></pre>
<p>Sur une machine saine, vous obtenez « Aucun événement correspondant aux critères de sélection spécifiés n'a été trouvé. » : c'est une bonne nouvelle, pas un dysfonctionnement de la commande.</p>
<p>Lancez ensuite l'outil de diagnostic de la mémoire Windows dans la VM (<code>mdsched.exe</code>, « Redémarrer maintenant et rechercher les problèmes »). Après le redémarrage et l'ouverture de session, lisez le résultat :</p>
<pre><code class="lang-powershell">Get-WinEvent -FilterHashtable @{ LogName = 'System'; ProviderName = 'Microsoft-Windows-MemoryDiagnostics-Results' } -MaxEvents 1 |
    Format-List TimeCreated, Message</code></pre>
<p>Rappelez dans votre compte rendu pourquoi ce résultat ne suffit pas à innocenter la mémoire d'un poste réel qui fait des écrans bleus.</p>` },
      { titre: "Bloquer puis purger une file d'impression", html: `
<p>Cette étape modifie le système : faites-la <strong>uniquement dans la VM</strong>. Vous allez créer une imprimante de test reliée à une adresse de documentation qui ne répond pas (<code>192.0.2.50</code>), afin que les documents restent bloqués dans la file. Dans une console PowerShell en administrateur :</p>
<pre><code class="lang-powershell">$pilote = (Get-Printer -Name 'Microsoft Print to PDF').DriverName
Add-PrinterPort -Name 'IP_192.0.2.50' -PrinterHostAddress '192.0.2.50'
Add-Printer -Name 'Etiquettes-Quai1' -DriverName $pilote -PortName 'IP_192.0.2.50'
'Etiquette de test 1' | Out-Printer -Name 'Etiquettes-Quai1'
'Etiquette de test 2' | Out-Printer -Name 'Etiquettes-Quai1'
Get-Printer -Name 'Etiquettes-Quai1' | Select-Object Name, DriverName, PortName, PrinterStatus
Get-PrintJob -PrinterName 'Etiquettes-Quai1'</code></pre>
<p>Les deux documents restent dans la file : l'imprimante est injoignable. Appliquez la procédure de purge du cours :</p>
<pre><code class="lang-powershell">Stop-Service -Name Spooler
Get-ChildItem -Path "$env:SystemRoot&#92;System32&#92;spool&#92;PRINTERS"
Remove-Item -Path "$env:SystemRoot&#92;System32&#92;spool&#92;PRINTERS&#92;*" -Force
Start-Service -Name Spooler
Get-PrintJob -PrinterName 'Etiquettes-Quai1'</code></pre>
<p>Pendant l'arrêt du spouleur, le dossier contient les fichiers des travaux en attente (extensions <code>.SPL</code> et <code>.SHD</code>). Après la purge, <code>Get-PrintJob</code> ne renvoie plus rien. Nettoyez enfin :</p>
<pre><code class="lang-powershell">Remove-Printer -Name 'Etiquettes-Quai1'
Remove-PrinterPort -Name 'IP_192.0.2.50'</code></pre>` },
      { titre: "Relever les pilotes de la machine virtuelle Debian", html: `
<pre><code class="lang-bash">lspci -k
lspci -nn | grep -i ethernet
lsusb
lsmod | head -n 15
sudo dmesg -T --level=err,warn | tail -n 20</code></pre>
<p>Repérez la carte réseau dans <code>lspci -k</code> : sous VirtualBox, la carte Intel 82540EM émulée est gérée par le module <code>e1000</code> (et non <code>e1000e</code>, réservé aux contrôleurs plus récents comme celui de l'exemple du cours). Sous Hyper-V, les périphériques virtuels passent par le bus VMBus et la carte réseau n'apparaît pas dans <code>lspci</code> : elle est gérée par le module <code>hv_netvsc</code>, que vous repérerez avec <code>lsmod | grep hv_</code> et utiliserez à la place de <code>e1000</code> ci-dessous. Affichez sa description avec <code>modinfo</code> en utilisant le nom relevé :</p>
<pre><code class="lang-bash">modinfo e1000 | head -n 8</code></pre>
<p>Comparez les identifiants <code>[8086:100e]</code> de <code>lspci -nn</code> avec ceux relevés sous Windows à l'étape 1. Lancez <code>dmesg</code> sans <code>sudo</code> et notez l'erreur de permission obtenue. Si votre hyperviseur permet de connecter une clé USB à la VM, lancez <code>sudo dmesg -w</code>, connectez la clé, observez les messages de détection (périphérique USB, disque <code>sdX</code>), puis quittez avec <kbd>Ctrl</kbd> + <kbd>C</kbd>. Enfin, tentez <code>sudo smartctl -t short /dev/sda</code> si <code>smartmontools</code> est installé : expliquez pourquoi un disque virtuel ne peut pas exécuter d'autotest.</p>` },
      { titre: "Préparer la fiche de garantie de votre poste réel", html: `
<p>Sur votre poste réel, sans rien modifier, relevez les informations qu'exigerait une demande de prise en charge :</p>
<pre><code class="lang-powershell">Get-CimInstance Win32_BIOS | Select-Object SerialNumber, SMBIOSBIOSVersion
Get-CimInstance Win32_ComputerSystem | Select-Object Manufacturer, Model</code></pre>
<p>Cherchez dans la documentation de votre constructeur : la touche ou le menu qui lance son <strong>diagnostic avant démarrage</strong>, la durée et le niveau de service de la garantie (retour atelier, sur site le jour ouvré suivant) et l'existence d'une option de conservation du disque défectueux. Remplissez la fiche :</p>
<pre class="schema">Poste / utilisateur      :
Fabricant / modèle       :
Numéro de série          :          version du micrologiciel :
Garantie                 : fin le ___ ; niveau de service : ___ ; conservation du disque : oui / non
Diagnostic constructeur  : accès par ___ ; code obtenu : ___
Symptômes et tests       : (journaux, SMART, MemTest86, photos)
Données                  : sauvegardées le ___ ; disque chiffré : oui / non
Numéro de retour (RMA)   :          pièce renvoyée le :</pre>` }
    ],
    verification: [
      "Les identifiants VEN et DEV de la carte réseau sont relevés sous Windows et rapprochés de ceux affichés par lspci -nn sous Debian",
      "Les pilotes tiers de la VM Windows sont exportés dans C:\\Sauvegarde-pilotes, ou l'absence de pilote tiers est constatée",
      "Un périphérique désactivé apparaît avec le code 22 dans Win32_PnPEntity, puis disparaît de la liste après réactivation",
      "Le résultat de la recherche WHEA et celui de mdsched sont lus dans le journal Système et commentés",
      "Deux travaux bloqués dans la file de Etiquettes-Quai1 sont supprimés par la procédure de purge du spouleur, et l'imprimante de test est retirée",
      "Le module qui gère la carte réseau de la VM Debian est identifié avec lspci -k et décrit avec modinfo",
      "La fiche de garantie du poste réel est complète : numéro de série, accès au diagnostic constructeur, niveau de service"
    ],
    pourAllerPlusLoin: `
<p>Écrivez un script PowerShell qui, pour le poste local, produit un fichier CSV des périphériques dont <code>ConfigManagerErrorCode</code> est différent de 0, avec le nom du poste, la date, le nom du périphérique et le code, et un second CSV des pilotes graphiques (version, date, signataire). Planifié sur le parc, il deviendrait un tableau de bord des pilotes à surveiller ; l'écriture de scripts PowerShell est l'objet du module m04. Sous Linux, installez <code>lm-sensors</code> sur un ordinateur réel (pas dans une VM, qui n'expose pas de capteurs) et comparez les températures affichées par <code>sensors</code> au repos et sous charge avec les repères du cours.</p>`
  }
});

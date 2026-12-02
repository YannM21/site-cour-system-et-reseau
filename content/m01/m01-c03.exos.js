COURSE.registerExos({
  id: "m01-c03",
  exercices: [
    {
      titre: "Situer une panne dans la séquence de démarrage",
      niveau: 1,
      enonce: `
<p>Voici sept tickets reçus en une semaine par le support de Transports Durand. Pour chacun, indiquez l'étape du démarrage en cause (alimentation, POST, sélection du périphérique, chargeur, noyau et pilotes) ou précisez qu'il ne s'agit pas d'une panne, puis la première piste à vérifier.</p>
<ol>
  <li>Après un déménagement de bureau, <code>PC-SIE-019</code> ne montre aucun voyant et aucun ventilateur ne tourne.</li>
  <li>Les ventilateurs de <code>PC-SIE-022</code> tournent, l'écran reste noir et le voyant d'alimentation clignote en orange selon une séquence répétée.</li>
  <li>Un technicien a remplacé le SSD de <code>PC-GRE-002</code> par un modèle neuf vierge, sans rien installer. Au démarrage : logo du constructeur, puis « No bootable device ».</li>
  <li>Après le remplacement d'un disque, <code>SRV-LNX01</code> s'arrête sur une invite <code>grub&gt;</code>.</li>
  <li>Depuis la mise à jour d'un pilote graphique, <code>PC-SIE-031</code> affiche le logo de Windows puis un écran bleu, et redémarre en boucle.</li>
  <li>Vous venez d'ajouter deux barrettes DDR5 dans <code>PC-SIE-005</code>. Au premier démarrage, l'écran reste noir près de deux minutes et la machine redémarre une fois.</li>
  <li>Juste après une mise à jour du micrologiciel, <code>PC-SIE-012</code> affiche un écran bleu qui réclame une clé de récupération de 48 chiffres.</li>
</ol>`,
      correction: `
<table>
  <thead><tr><th>Ticket</th><th>Étape</th><th>Première piste</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>Alimentation</td><td>Prise et multiprise, câble secteur, interrupteur à l'arrière du bloc d'alimentation, souvent basculé pendant un transport.</td></tr>
    <tr><td>2</td><td>POST</td><td>Le clignotement codé désigne un composant (mémoire, carte mère, micrologiciel) : lire sa signification dans le <strong>manuel du modèle exact</strong>, retrouvé par le numéro de série. Il n'existe pas de tableau universel (méthode au chapitre m01-c04).</td></tr>
    <tr><td>3</td><td>Sélection du périphérique</td><td>Normal : le disque neuf ne contient aucun chargeur. Il faut installer ou restaurer le système (déploiement, voir m02-c01). Si un système était présent, on vérifierait l'ordre de démarrage et la cohérence du mode UEFI.</td></tr>
    <tr><td>4</td><td>Chargeur</td><td>GRUB est lancé mais ne trouve pas sa configuration ou le noyau : partition ou identifiant de disque modifié par le remplacement. Le micrologiciel et le POST ne sont pas en cause ; on répare le chargeur depuis un système de secours.</td></tr>
    <tr><td>5</td><td>Noyau et pilotes</td><td>Le pilote récemment mis à jour : revenir à la version précédente (outils de réparation et mode sans échec, voir m02-c05).</td></tr>
    <tr><td>6</td><td>Pas une panne</td><td><strong>Entraînement de la mémoire</strong> (<em>memory training</em>) : après un ajout de barrettes, surtout en DDR5, le micrologiciel calibre les signaux. Patienter avant de démonter quoi que ce soit.</td></tr>
    <tr><td>7</td><td>Chaîne de confiance (TPM)</td><td>La mise à jour a modifié les mesures du TPM ; BitLocker n'a pas été suspendu, donc le TPM refuse de libérer la clé. Fournir la clé de récupération après vérification de l'identité de l'utilisateur, puis corriger la procédure (exercice 5).</td></tr>
  </tbody>
</table>
<p><strong>Méthode</strong> : noter précisément <strong>où</strong> le démarrage s'arrête suffit souvent à éliminer la moitié des hypothèses.</p>
<p><strong>Erreurs fréquentes</strong> : démonter le poste du ticket 6 ; chercher la signification du clignotement du ticket 2 sur un forum générique ; réinstaller Windows au ticket 5 alors qu'un retour au pilote précédent suffit.</p>`
    },
    {
      titre: "Calculer les limites du MBR et lire un disque GPT",
      niveau: 1,
      enonce: `
<ol>
  <li>Une entrée de la table MBR code la position et la taille d'une partition sur 32 bits, en secteurs de 512 octets. Calculez la capacité maximale adressable, en octets, en Tio et en To.</li>
  <li>Un disque de 4 To (4 × 10<sup>12</sup> octets) est initialisé en MBR. Quelle part de sa capacité est inutilisable ?</li>
  <li>Quelle serait la limite du MBR avec des secteurs de 4 096 octets présentés tels quels (format 4Kn) ? Pourquoi la règle pratique reste-t-elle « tout disque de plus de 2 To en GPT » ?</li>
  <li>La table GPT par défaut compte 128 entrées de 128 octets. Combien de secteurs de 512 octets occupe-t-elle ? Où se trouve sa copie de secours ?</li>
  <li>Sur le disque 0 d'un portable, vous obtenez :</li>
</ol>
<pre class="terminal">PS C:&#92;&gt; Get-Partition -DiskNumber 0 | Format-Table PartitionNumber, DriveLetter, Size, Type

PartitionNumber DriveLetter         Size Type
--------------- -----------         ---- ----
              1                314572800 System
              2                134217728 Reserved
              3           C 482864005120 Basic
              4               1180696576 Recovery
              5              27615297536 Recovery</pre>
<p>Nommez chaque partition, donnez sa taille en Mio ou en Gio, son système de fichiers ou son absence de système de fichiers, et son rôle.</p>`,
      correction: `
<ol>
  <li>2<sup>32</sup> × 512 = <strong>2 199 023 255 552 octets</strong>, soit exactement <strong>2 Tio</strong>, ou environ <strong>2,2 To</strong>.</li>
  <li>4 × 10<sup>12</sup> octets ≈ 3,638 Tio. Seuls 2 Tio sont adressables : environ <strong>1,64 Tio</strong> (environ 1,8 To) restent inutilisables.</li>
  <li>2<sup>32</sup> × 4 096 = <strong>16 Tio</strong>. Mais la plupart des disques émulent encore des secteurs de 512 octets (format 512e) et restent limités à 2 Tio ; et le MBR n'apporte aucun avantage par rapport au GPT. D'où la règle simple : GPT pour tout disque de plus de 2 To, et pour tout disque système.</li>
  <li>128 × 128 = 16 384 octets = 16 Kio, soit <strong>32 secteurs</strong> (LBA 2 à 33, après le MBR protecteur en LBA 0 et l'en-tête GPT en LBA 1). Une <strong>copie de l'en-tête et de la table</strong> se trouve à la fin du disque, et des sommes de contrôle CRC32 permettent de détecter une corruption.</li>
  <li>
    <table>
      <thead><tr><th>N°</th><th>Partition</th><th>Taille</th><th>Système de fichiers</th><th>Rôle</th></tr></thead>
      <tbody>
        <tr><td>1</td><td>Partition système EFI (ESP)</td><td>300 Mio</td><td>FAT32, sans lettre</td><td>Chargeurs <code>.efi</code> (dont <code>&#92;EFI&#92;Microsoft&#92;Boot&#92;bootmgfw.efi</code>) et base BCD. Agrandie par le constructeur (100 Mo par défaut chez Microsoft).</td></tr>
        <tr><td>2</td><td>Partition réservée Microsoft (MSR)</td><td>128 Mio</td><td>Aucun</td><td>Réservée aux outils de gestion des disques de Windows (16 Mo sur les installations récentes, 128 Mo sur les images plus anciennes ou de constructeur).</td></tr>
        <tr><td>3</td><td>Windows (C:)</td><td>environ 449,7 Gio</td><td>NTFS</td><td>Système et données.</td></tr>
        <tr><td>4</td><td>Récupération Windows</td><td>environ 1,1 Gio</td><td>NTFS</td><td>Environnement de récupération WinRE, utilisé par la réparation automatique.</td></tr>
        <tr><td>5</td><td>Récupération du constructeur</td><td>environ 25,7 Gio</td><td>NTFS en général</td><td>Image d'usine du constructeur.</td></tr>
      </tbody>
    </table>
  </li>
</ol>
<p><strong>Erreurs fréquentes</strong> : confondre To et Tio (le facteur entre les deux, environ 1,1, suffit à fausser un dimensionnement) ; croire que la partition MSR est formatée ; vouloir attribuer une lettre à l'ESP pour « faire de la place ».</p>`
    },
    {
      titre: "Un poste « incompatible Windows 11 » : diagnostic et plan d'action",
      niveau: 2,
      enonce: `
<p>L'application « Contrôle d'intégrité du PC » déclare deux postes de Grenoble incompatibles avec Windows 11. Vos relevés :</p>
<table>
  <thead><tr><th>Relevé</th><th>PC-GRE-001</th><th>PC-GRE-007</th></tr></thead>
  <tbody>
    <tr><td>Processeur</td><td>Intel Core i5-7500 (7e génération)</td><td>Intel Core i5-9500 (9e génération)</td></tr>
    <tr><td>msinfo32, « Mode BIOS »</td><td>Hérité</td><td>Hérité</td></tr>
    <tr><td>msinfo32, « État du démarrage sécurisé »</td><td>Non pris en charge</td><td>Non pris en charge</td></tr>
    <tr><td>Disque système (<code>Get-Disk</code>)</td><td>MBR, 3 partitions principales</td><td>MBR, 3 partitions principales</td></tr>
    <tr><td>BitLocker</td><td>Non activé</td><td>Non activé</td></tr>
  </tbody>
</table>
<pre class="terminal">PS C:&#92;&gt; $env:firmware_type                      # sur PC-GRE-007
Legacy
PS C:&#92;&gt; Get-Tpm | Format-List TpmPresent, TpmReady   # console administrateur, sur PC-GRE-007

TpmPresent : False
TpmReady   : False</pre>
<p>La liste officielle des processeurs pris en charge contient le Core i5-9500 mais pas le Core i5-7500. La documentation du constructeur indique que la carte mère de <code>PC-GRE-007</code> intègre la technologie PTT, désactivée par défaut.</p>
<ol>
  <li>Pour chaque poste, listez les exigences de Windows 11 non satisfaites et dites si elles sont corrigeables par configuration.</li>
  <li>Rédigez, dans l'ordre, le plan d'intervention pour le poste récupérable, commandes comprises.</li>
  <li>Que se passerait-il si l'on désactivait le CSM <strong>avant</strong> de convertir le disque ? Quelle précaution supplémentaire faudrait-il prendre sur un poste dont le disque serait chiffré par BitLocker avec protection par TPM ?</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li><strong>PC-GRE-001</strong> : le processeur de 7e génération ne figure pas sur la liste officielle. Aucun réglage n'y remédie ; les méthodes de contournement placent le poste dans une configuration non prise en charge, qui n'a pas sa place en entreprise. Le support de Windows 10 ayant pris fin le 14 octobre 2025, ce poste est <strong>à remplacer</strong>.</li>
      <li><strong>PC-GRE-007</strong> : le processeur est pris en charge. Les blocages sont le démarrage en mode hérité (<code>Legacy</code>), donc pas de démarrage sécurisé possible, le disque MBR, et le TPM désactivé (<code>TpmPresent : False</code>, alors que la carte possède le PTT). Les trois se <strong>corrigent par configuration</strong> : « incompatible » signifiait ici « mal configuré ».</li>
    </ul>
  </li>
  <li>Plan pour <code>PC-GRE-007</code> :
    <ol>
      <li>Sauvegarder les données du poste (ou vérifier qu'elles sont sur le serveur de fichiers) : toute opération sur la table de partitions l'impose.</li>
      <li>Vérifier l'état de BitLocker : il n'est pas activé sur ce poste, faute de TPM utilisable, il n'y a donc rien à suspendre. Sur un poste chiffré avec protection par TPM, on le suspendrait ici, dans une console PowerShell en administrateur :
<pre><code class="lang-powershell">Suspend-BitLocker -MountPoint "C:" -RebootCount 2
Get-BitLockerVolume -MountPoint "C:" | Select-Object MountPoint, VolumeStatus, ProtectionStatus</code></pre>
      La valeur 2 couvrirait le redémarrage dans le setup puis le premier démarrage en UEFI ; <code>ProtectionStatus</code> devrait alors indiquer <code>Off</code>.</li>
      <li>Valider puis convertir le disque, dans une invite de commandes en administrateur :
<pre><code class="lang-cmd">mbr2gpt /validate /disk:0 /allowFullOS
mbr2gpt /convert /disk:0 /allowFullOS</code></pre>
      La validation vérifie notamment que le disque ne compte pas plus de trois partitions principales ; la conversion se fait sans perte de données et crée la partition système EFI.</li>
      <li>Redémarrer dans le setup (<kbd>F2</kbd>, <kbd>F10</kbd> ou <kbd>F1</kbd> selon le constructeur) : <strong>désactiver le CSM</strong> (démarrage UEFI seul), <strong>activer le PTT</strong>, puis le <strong>démarrage sécurisé</strong>.</li>
      <li>Vérifier sous Windows : <code>$env:firmware_type</code> renvoie <code>UEFI</code>, msinfo32 indique « État du démarrage sécurisé : Activé », <code>Get-Tpm</code> renvoie <code>TpmPresent : True</code> et <code>TpmReady : True</code>, <code>Get-Disk</code> affiche GPT, puis relancer le Contrôle d'intégrité du PC.</li>
      <li>Planifier la migration vers Windows 11, puis l'activation de BitLocker avec protection par le TPM désormais prêt (chiffrement traité au chapitre m13-c02) ; documenter l'intervention.</li>
    </ol>
  </li>
  <li>Si l'on désactive le CSM avant la conversion, le micrologiciel cherche un chargeur <code>.efi</code> sur une partition ESP qui n'existe pas encore : le poste <strong>ne démarre plus</strong> (« No bootable device »). Il suffit de réactiver le CSM pour revenir en arrière. Sur un poste chiffré par BitLocker avec protection par TPM, il faudrait en outre <strong>suspendre BitLocker</strong> avant l'intervention : le passage en UEFI et l'activation du démarrage sécurisé changent les mesures du TPM, et, sans suspension, BitLocker réclamerait la <strong>clé de récupération</strong> de 48 chiffres au démarrage suivant. Cette précaution vaudra pour toute intervention future sur le micrologiciel de <code>PC-GRE-007</code>, une fois BitLocker activé.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : remplacer <code>PC-GRE-007</code> sans lire la raison exacte du refus ; utiliser <code>diskpart clean</code> puis <code>convert gpt</code>, qui efface tout le disque ; oublier que la conversion seule ne suffit pas sans bascule du micrologiciel en UEFI.</p>`
    },
    {
      titre: "Lire les entrées de démarrage UEFI et dépanner un démarrage réseau",
      niveau: 2,
      enonce: `
<p>Sur un poste de test du service informatique, en double démarrage Windows 11 et Debian 13, vous obtenez :</p>
<pre class="terminal">$ sudo efibootmgr
BootCurrent: 0001
Timeout: 1 seconds
BootOrder: 0001,0000,0002
Boot0000* Windows Boot Manager	HD(1,GPT,...)/&#92;EFI&#92;Microsoft&#92;Boot&#92;bootmgfw.efi
Boot0001* debian	HD(1,GPT,...)/&#92;EFI&#92;debian&#92;shimx64.efi
Boot0002* UEFI: PXE IPv4 Intel(R) Ethernet Connection</pre>
<ol>
  <li>Sur quel système le poste a-t-il démarré ? Quel est le premier fichier exécuté, et pourquoi Debian ne lance-t-il pas directement <code>grubx64.efi</code> ?</li>
  <li>Comment l'utilisateur choisit-il Windows au démarrage, dans cette configuration ?</li>
  <li>Le service informatique veut déployer en série dix postes neufs par le réseau. Sur le premier, la touche du menu de démarrage ponctuel ne propose aucune entrée réseau. Quelle est la cause la plus probable ?</li>
  <li>Une fois l'entrée réseau visible, le poste obtient une adresse IP mais ne charge rien. Décrivez les échanges attendus et les deux informations que le serveur DHCP doit fournir.</li>
  <li>Une semaine après le déploiement, un poste s'est réinstallé tout seul après une coupure de courant. Quel réglage avait été mal laissé ?</li>
</ol>`,
      correction: `
<ol>
  <li><code>BootCurrent: 0001</code> : le poste a démarré sur l'entrée <strong>debian</strong>, la première de <code>BootOrder</code>. Le premier fichier exécuté est <code>shimx64.efi</code> : avec le démarrage sécurisé, le micrologiciel ne lance que des chargeurs dont la signature figure dans la base db. Le shim est signé par Microsoft (autorité UEFI), ce qui permet à la chaîne de confiance de continuer : il vérifie puis lance <code>grubx64.efi</code>, signé par la distribution.</li>
  <li>Par le <strong>menu de GRUB</strong>, qui propose Windows et Debian (double démarrage), ou par le menu de démarrage ponctuel du micrologiciel, qui liste les entrées 0000 et 0001. Pour faire de Windows le choix par défaut, on modifierait l'ordre des entrées ou le réglage de GRUB.</li>
  <li>La <strong>pile réseau de l'UEFI</strong> (« Network Stack », « PXE boot ») est désactivée dans le setup, ce qui est souvent le cas par défaut : tant qu'elle ne l'est pas, aucune entrée réseau n'apparaît. C'est à vérifier avant de suspecter le serveur.</li>
  <li>Le micrologiciel de la carte réseau envoie une requête <strong>DHCP</strong> en se signalant comme client PXE et en précisant son architecture (UEFI 64 bits). Le serveur DHCP doit fournir, en plus de l'adresse, <strong>l'adresse du serveur de démarrage</strong> et <strong>le nom du fichier à charger</strong> (options 66 et 67, ou réponse d'un service PXE dédié). Le client télécharge ce fichier par <strong>TFTP</strong>, puis celui-ci charge l'environnement complet (WinPE ou installateur Linux). Une adresse obtenue sans téléchargement oriente donc vers ces deux options ou vers le service TFTP. La configuration du DHCP est traitée aux chapitres m09-c04 et m09-c05.</li>
  <li>Le démarrage réseau avait été laissé <strong>en tête de l'ordre de démarrage</strong>. Sur un poste en production, le disque interne doit rester en premier ; on ne démarre en PXE que ponctuellement, par le menu de démarrage.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : croire que le shim affaiblit le démarrage sécurisé, alors qu'il en fait partie ; chercher la cause du point 3 dans le serveur DHCP ; confondre le fichier <code>.efi</code> téléchargé par TFTP avec l'image complète du système.</p>`
    },
    {
      titre: "Mettre à jour le micrologiciel de quarante postes sans incident",
      niveau: 3,
      enonce: `
<p>Le constructeur des quarante postes du siège publie un micrologiciel qui corrige une faille de sécurité exploitable avant le démarrage du système et intègre les certificats de 2023 du démarrage sécurisé. Tous les postes sont chiffrés par BitLocker avec protection par TPM. Le responsable vous demande :</p>
<ol>
  <li>de justifier cette mise à jour alors que la règle de la maison est « on ne touche pas au micrologiciel sans raison » ;</li>
  <li>de rédiger la procédure de déploiement, précautions comprises, avec les commandes PowerShell de suspension et de vérification de BitLocker ;</li>
  <li>de traiter l'incident suivant, survenu sur le groupe pilote : l'outil du constructeur a suspendu BitLocker pour un seul redémarrage, la mise à jour en a enchaîné trois, et <code>PC-SIE-012</code> réclame sa clé de récupération ;</li>
  <li>de préciser comment vérifier, après déploiement, que chaque poste a bien reçu la nouvelle version.</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Justification</strong> : la règle de prudence vaut pour les mises à jour de confort ; ici, il s'agit d'un <strong>correctif de sécurité</strong>, d'autant plus grave que la faille est exploitable avant le système, donc hors de portée de l'antivirus. En outre, les certificats Microsoft de 2011 du démarrage sécurisé expirent en 2026 : un poste dont les bases ne sont pas mises à jour continuerait en principe de démarrer, mais ne pourrait plus recevoir certaines mises à jour de sécurité de la chaîne de démarrage. Les micrologiciels font partie de la gestion des correctifs (voir m13-c02).</li>
  <li><strong>Procédure</strong> :
    <ol>
      <li>Identifier exactement le modèle (numéro de série ou référence) et télécharger le micrologiciel uniquement depuis le site ou l'outil du constructeur ; lire les notes de version.</li>
      <li>Constituer un <strong>groupe pilote</strong> de quelques postes (dont celui d'un technicien), en début de semaine.</li>
      <li>Garantir l'alimentation : postes fixes branchés, portables sur secteur avec batterie chargée ; prévenir les utilisateurs de ne pas éteindre.</li>
      <li>Suspendre BitLocker dans le même script que la mise à jour, avec un nombre de redémarrages suffisant :
<pre><code class="lang-powershell"># Console PowerShell en administrateur
Suspend-BitLocker -MountPoint "C:" -RebootCount 3
Get-BitLockerVolume -MountPoint "C:" | Select-Object MountPoint, VolumeStatus, ProtectionStatus</code></pre>
      L'équivalent en invite de commandes est <code>manage-bde -protectors -disable C: -RebootCount 3</code>. Pendant la suspension, la clé est accessible sans contrôle du TPM : la fenêtre doit rester courte.</li>
      <li>Lancer la mise à jour (Dell Command Update, HP Image Assistant, Lenovo System Update ou capsule distribuée par Windows Update) et ne rien interrompre : écran noir et redémarrages multiples sont normaux.</li>
      <li>Après validation du pilote pendant quelques jours, déployer par lots sur le reste du parc, puis noter la nouvelle version dans l'inventaire.</li>
    </ol>
  </li>
  <li><strong>Incident</strong> : la suspension ne couvrait qu'un redémarrage ; dès le deuxième, BitLocker a repris la protection alors que le micrologiciel venait de changer. Les mesures du TPM (registres PCR) ne correspondent plus à celles du scellement : le TPM refuse de libérer la clé. Conduite à tenir : vérifier l'identité de l'utilisateur, retrouver la clé de récupération correspondant à l'identifiant affiché à l'écran dans l'annuaire où elle est conservée (voir m13-c02), la lui communiquer, puis, une fois la session ouverte, contrôler l'état de la protection avec <code>Get-BitLockerVolume</code> (propriété <code>ProtectionStatus</code>). Correction de la procédure : augmenter <code>-RebootCount</code> à la valeur nécessaire (ici au moins 3), dans le script lui-même, sans compter sur l'outil du constructeur.</li>
  <li><strong>Vérification</strong> : la version du micrologiciel se lit avec <code>Get-CimInstance Win32_BIOS | Select-Object SMBIOSBIOSVersion</code> (vu en m01-c01), interrogeable sur tous les postes par script ; msinfo32 l'affiche aussi. On consolide le résultat dans l'inventaire et l'on relance les postes en échec.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : déployer un vendredi sur tout le parc ; compter sur l'outil du constructeur pour suspendre BitLocker ; laisser BitLocker suspendu « par sécurité » plusieurs jours, ce qui revient à laisser le disque sans protection.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Dans quel ordre se déroulent les étapes du démarrage d'un PC ?", choix: ["Mise sous tension, POST, choix du périphérique, chargeur, noyau", "POST, mise sous tension, noyau, gestionnaire de démarrage", "Mise sous tension, gestionnaire de démarrage, POST, sélection du périphérique, noyau", "Sélection du périphérique, POST, mise sous tension, noyau"], bonne: 0, explication: "L'alimentation envoie le signal Power Good, le micrologiciel exécute le POST, parcourt la liste de démarrage, lance le gestionnaire de démarrage du disque, qui charge le noyau. Les autres ordres sont impossibles : rien ne s'exécute avant la mise sous tension, et le POST précède toute lecture du disque." },
      { q: "Comment un micrologiciel UEFI démarre-t-il un système d'exploitation ?", choix: ["Il exécute les 446 octets de code du premier secteur du disque", "Il lance un fichier .efi de la partition système EFI", "Il charge directement le noyau depuis la partition NTFS", "Il télécharge toujours le système par le réseau"], bonne: 1, explication: "L'UEFI lit le système de fichiers FAT32 de la partition ESP et lance un fichier exécutable .efi désigné par une entrée de démarrage. Exécuter le premier secteur est le fonctionnement du BIOS hérité. Le démarrage réseau n'est qu'une option." },
      { q: "Pourquoi le CSM doit-il être désactivé sur un poste Windows 11 ?", choix: ["Il ralentit le POST", "Il empêche l'accès au setup", "Il émule un BIOS hérité, incompatible avec le démarrage sécurisé", "Il désactive la puce TPM et efface les clés BitLocker qu'elle contient"], bonne: 2, explication: "Le CSM permet de démarrer d'anciens systèmes sur des disques MBR en émulant un BIOS. Il est incompatible avec le démarrage sécurisé et Windows 11 exige l'UEFI. Il n'empêche pas l'accès au setup et ne désactive pas le TPM." },
      { q: "Sur un portable récent, la touche d'accès au setup ne réagit jamais au démarrage. Quelle méthode fiable utilisez-vous ?", choix: ["Retirer la pile CMOS", "Débrancher le SSD pour forcer l'affichage du setup", "Appuyer sur F8 pendant le chargement de Windows", "Exécuter shutdown /r /fw /t 0 en administrateur"], bonne: 3, explication: "Avec le Fast Boot du micrologiciel, la fenêtre pour appuyer sur la touche est trop courte. La commande shutdown /r /fw /t 0, ou Paramètres, Récupération, Démarrage avancé, redémarre directement dans l'interface UEFI. Retirer la pile ou un disque est inutile et risqué." },
      { q: "Pour activer Intel VMD, un collègue a basculé le contrôleur de stockage d'un poste installé de AHCI vers RAID. Windows ne démarre plus. Que faites-vous ?", choix: ["Remettre le contrôleur en mode AHCI", "Réinstaller immédiatement Windows", "Remplacer le SSD, probablement endommagé", "Désactiver le démarrage sécurisé"], bonne: 0, explication: "Changer le mode du contrôleur sur un système installé empêche généralement Windows de démarrer, car le pilote du disque système n'est plus le bon. Revenir au réglage d'origine rétablit le démarrage ; ce réglage se choisit avant l'installation. Le SSD et le démarrage sécurisé ne sont pas en cause." },
      { q: "D'où vient la limite de 2 Tio d'un disque partitionné en MBR ?", choix: ["Du système de fichiers NTFS", "Des adresses sur 32 bits en secteurs de 512 octets", "De la taille du premier secteur, 512 octets", "Du nombre maximal de 4 partitions principales par disque"], bonne: 1, explication: "Chaque entrée de la table MBR code la position et la taille d'une partition sur 32 bits, en nombre de secteurs de 512 octets, soit 2 199 023 255 552 octets, exactement 2 Tio. NTFS gère des volumes bien plus grands ; la taille du secteur 0 et le nombre de partitions n'expliquent pas cette limite." },
      { q: "Un technicien ajoute un disque vide de 4 To dans SRV-SAV01 et crée avec fdisk une table « dos » proposée par défaut. Il obtient une partition de 2 Tio. Que doit-il faire ?", choix: ["Créer une deuxième partition MBR principale pour utiliser les 1,6 Tio restants", "Formater la partition en ext4 avec une option spéciale", "Recréer une table GPT, puis une partition sur tout le disque", "Convertir le disque avec mbr2gpt"], bonne: 2, explication: "Le MBR ne peut pas adresser au-delà de 2 Tio, même avec plusieurs partitions. Le disque étant vide, on recrée simplement une table GPT. mbr2gpt est un outil Windows destiné aux disques système, et le système de fichiers n'y change rien." },
      { q: "Quel avantage du GPT protège contre la corruption de la table de partitions ?", choix: ["Le nombre de 128 partitions", "Le GUID de type de chaque partition", "Le MBR protecteur placé dans le premier secteur du disque", "La copie de secours de la table, avec sommes de contrôle"], bonne: 3, explication: "Le GPT conserve une copie de secours de l'en-tête et de la table à la fin du disque, et des sommes de contrôle permettent de détecter une corruption. Le MBR protecteur empêche un vieil outil de croire le disque vide, ce qui est une autre protection. Le nombre de partitions et les GUID ne protègent pas contre la corruption." },
      { q: "Quelle commande convertit un disque système Windows de MBR vers GPT sans perte de données ?", choix: ["mbr2gpt /convert /disk:0 /allowFullOS, après validation", "diskpart, puis clean et convert gpt", "parted /dev/sda mklabel gpt", "bcdedit /set gpt on"], bonne: 0, explication: "mbr2gpt convertit sans perte et crée la partition système EFI, après une validation avec /validate. Les commandes clean et convert gpt de diskpart, comme mklabel de parted, effacent toutes les partitions. bcdedit ne convertit pas de disque." },
      { q: "Sur un poste Windows 11 démarré en UEFI, où se trouvent le fichier bootmgfw.efi et la base BCD ?", choix: ["Sur la partition C:, dans le dossier Windows", "Dans la partition réservée Microsoft (MSR)", "Dans la mémoire NVRAM du micrologiciel", "Sur la partition système EFI (ESP), formatée en FAT32"], bonne: 3, explication: "L'ESP contient les chargeurs de tous les systèmes installés et, pour Windows, la base BCD. La partition MSR n'a pas de système de fichiers ; la NVRAM ne contient que les entrées de démarrage qui désignent ces fichiers." },
      { q: "Sur SRV-LNX01 (Debian 13), vous voulez porter le délai du menu GRUB à 10 secondes. Quelle méthode est correcte ?", choix: ["Modifier directement la ligne set timeout de /boot/grub/grub.cfg puis redémarrer", "Modifier GRUB_TIMEOUT dans /etc/default/grub, puis exécuter update-grub", "Modifier le délai dans l'UEFI uniquement", "Exécuter efibootmgr --timeout 10 puis redémarrer deux fois"], bonne: 1, explication: "grub.cfg est généré : une modification directe serait écrasée à la prochaine mise à jour du noyau. On modifie /etc/default/grub puis on régénère avec update-grub. Le délai du micrologiciel est un autre réglage, qui ne touche pas au menu de GRUB." },
      { q: "Quel est le rôle de la base dbx du démarrage sécurisé ?", choix: ["Stocker la clé BitLocker", "Contenir la clé du constructeur de la machine", "Lister les chargeurs et certificats révoqués", "Enregistrer les mesures du démarrage"], bonne: 2, explication: "dbx est la liste noire, mise à jour quand une faille est découverte dans un chargeur signé. La clé du constructeur est la PK ; la clé BitLocker est scellée par le TPM, qui enregistre les mesures du démarrage dans ses registres PCR." },
      { q: "Après une mise à jour du micrologiciel, un poste réclame la clé de récupération BitLocker de 48 chiffres. Quelle est l'explication ?", choix: ["Le disque est en panne", "Le mot de passe de l'utilisateur a expiré pendant la mise à jour", "La mise à jour a effacé le chiffrement", "Les mesures du TPM ont changé sans suspension de BitLocker"], bonne: 3, explication: "BitLocker scelle la clé sur les valeurs des registres PCR du TPM. Un micrologiciel modifié change ces mesures : sans suspension préalable, le TPM refuse de libérer la clé et seule la clé de récupération permet de démarrer. Le disque est intact et toujours chiffré." },
      { q: "Le démarrage PXE d'un poste repose sur deux services réseau. Lesquels ?", choix: ["DNS et HTTPS", "DHCP et TFTP", "SMB et NFS", "NTP et DHCP"], bonne: 1, explication: "Le client PXE obtient par DHCP son adresse, l'adresse du serveur de démarrage et le nom du fichier (options 66 et 67), puis télécharge ce fichier par TFTP. L'UEFI moderne propose aussi un démarrage HTTP, mais le PXE classique repose sur DHCP et TFTP." },
      { q: "Après l'ajout de deux barrettes DDR5, un poste reste écran noir près de deux minutes puis redémarre une fois avant d'afficher le logo. Que faites-vous ?", choix: ["Patienter : c'est l'entraînement de la mémoire", "Retirer immédiatement les barrettes, elles sont défectueuses", "Remplacer la pile CMOS", "Réinstaller Windows"], bonne: 0, explication: "Au premier démarrage après une modification de la mémoire, surtout en DDR5, le micrologiciel calibre longuement les signaux (memory training) et peut redémarrer une ou deux fois. Ce n'est pas une panne : il faut patienter avant de démonter. Ni la pile CMOS ni Windows ne sont en cause." }
    ]
  },
  tp: {
    titre: "Explorer la chaîne de démarrage : UEFI, GPT, MBR et GRUB",
    duree: "2 h",
    objectif: "Relever le mode de démarrage, le partitionnement et l'état du démarrage sécurisé et du TPM d'un poste réel, installer une machine virtuelle Debian 13 en mode UEFI, observer ses partitions, ses entrées de démarrage et GRUB, puis constater la limite des 2 Tio du MBR sur un disque virtuel.",
    materiel: [
      "Votre poste sous Windows 10 ou 11 (machine hôte), utilisé en lecture seule",
      "Oracle VirtualBox 7 (gratuit) ou Hyper-V (Windows Pro)",
      "L'image ISO Debian 13 « netinst » (amd64), téléchargée depuis le site officiel debian.org",
      "4 Go de RAM et 25 Go d'espace disque libres sur l'hôte (le disque virtuel de 3 Tio de l'étape 6 est à allocation dynamique et n'occupe que quelques mégaoctets)"
    ],
    etapes: [
      { titre: "Relever la chaîne de démarrage de l'hôte (lecture seule)", html: `
<p>Toutes les commandes de cette étape sont des lectures : elles ne modifient rien. Dans une console PowerShell ordinaire :</p>
<pre><code class="lang-powershell">$env:firmware_type
Get-Disk | Format-Table Number, FriendlyName, PartitionStyle, Size
Get-Partition -DiskNumber 0 | Format-Table PartitionNumber, DriveLetter, Size, Type</code></pre>
<p>Puis, dans une console PowerShell <strong>en administrateur</strong> :</p>
<pre><code class="lang-powershell">Confirm-SecureBootUEFI
Get-Tpm | Format-List TpmPresent, TpmReady
bcdedit /enum firmware</code></pre>
<p>Ouvrez aussi <code>msinfo32</code> et relevez « Mode BIOS » et « État du démarrage sécurisé ». Sur un poste récent, vous obtenez <code>UEFI</code>, un disque <code>GPT</code>, <code>True</code> pour le démarrage sécurisé et <code>True</code> pour <code>TpmPresent</code> et <code>TpmReady</code>.</p>
<p>Pour chaque partition du disque 0, convertissez la taille en Mio ou en Gio (divisez par 1 048 576 ou par 1 073 741 824) et identifiez l'ESP, la MSR, la partition Windows et la ou les partitions de récupération, comme dans l'exercice 2. Dans la sortie de <code>bcdedit /enum firmware</code>, repérez l'entrée « Windows Boot Manager » et le chemin <code>&#92;EFI&#92;Microsoft&#92;Boot&#92;bootmgfw.efi</code>.</p>` },
      { titre: "Créer une machine virtuelle en mode UEFI", html: `
<p><strong>VirtualBox</strong> : créez une machine virtuelle <code>DEB-BOOT</code> (Linux, Debian 64 bits, 2 processeurs, 2048 Mo, disque VDI dynamique de 20 Go, réseau NAT). Avant de la démarrer, ouvrez ses paramètres, rubrique <strong>Système</strong>, onglet <strong>Carte mère</strong>, et cochez l'option qui active l'<strong>EFI</strong>. Selon la version, une case permet aussi d'activer le démarrage sécurisé : relevez son état.</p>
<p><strong>Hyper-V</strong> : créez une machine virtuelle de <strong>génération 2</strong> (micrologiciel UEFI). Pour qu'elle démarre Debian avec le démarrage sécurisé actif, choisissez le modèle de certificat de l'autorité UEFI Microsoft, qui reconnaît le shim :</p>
<pre><code class="lang-powershell"># Console PowerShell en administrateur, machine virtuelle arrêtée
Set-VMFirmware -VMName 'DEB-BOOT' -SecureBootTemplate MicrosoftUEFICertificateAuthority</code></pre>
<p>Installez Debian 13 avec le partitionnement assisté « utiliser un disque entier », sans environnement de bureau (seulement « serveur SSH » et « utilitaires usuels du système »). En mode UEFI, l'installateur crée automatiquement une partition système EFI. L'installation de Debian est détaillée au chapitre m03-c01.</p>` },
      { titre: "Observer le démarrage UEFI dans la machine virtuelle", html: `
<pre><code class="lang-bash">[ -d /sys/firmware/efi ] &amp;&amp; echo "Démarrage UEFI" || echo "Démarrage BIOS hérité"
lsblk -o NAME,SIZE,FSTYPE,PARTTYPENAME,MOUNTPOINTS
sudo LC_ALL=C fdisk -l /dev/sda | head -n 12   # LC_ALL=C : libellés en anglais
sudo apt install -y efibootmgr mokutil
sudo efibootmgr
sudo ls /boot/efi/EFI/debian
mokutil --sb-state</code></pre>
<p>Exemple représentatif des premières lignes :</p>
<pre class="terminal">Démarrage UEFI
NAME     SIZE FSTYPE PARTTYPENAME     MOUNTPOINTS
sda       20G
├─sda1   976M vfat   EFI System       /boot/efi
├─sda2  18,1G ext4   Linux filesystem /
└─sda3   975M swap   Linux swap       [SWAP]</pre>
<p>Relevez : la taille de l'ESP et son système de fichiers (<code>vfat</code>, c'est-à-dire FAT32), la ligne <code>Disklabel type: gpt</code> de <code>fdisk</code>, l'entrée <code>debian</code> de <code>efibootmgr</code> qui désigne <code>shimx64.efi</code>, la présence de <code>shimx64.efi</code> et <code>grubx64.efi</code> dans <code>/boot/efi/EFI/debian</code>, et l'état du démarrage sécurisé (<code>SecureBoot enabled</code> ou <code>SecureBoot disabled</code>). Les tailles exactes des partitions dépendent de la version de l'installateur.</p>` },
      { titre: "Modifier le délai du menu GRUB", html: `
<p>Affichez l'en-tête du fichier généré, puis le réglage actuel :</p>
<pre><code class="lang-bash">sudo head -n 5 /boot/grub/grub.cfg
grep '^GRUB_TIMEOUT' /etc/default/grub</code></pre>
<pre class="terminal"># DO NOT EDIT THIS FILE
#
# It is automatically generated by grub-mkconfig using templates
# from /etc/grub.d and settings from /etc/default/grub
#
GRUB_TIMEOUT=5</pre>
<p>L'en-tête le dit explicitement : <code>grub.cfg</code> est généré, on ne le modifie pas. Ouvrez <code>/etc/default/grub</code> avec <code>sudo nano /etc/default/grub</code>, remplacez la valeur par <code>GRUB_TIMEOUT=10</code>, enregistrez, puis régénérez et redémarrez :</p>
<pre><code class="lang-bash">sudo update-grub
grep 'timeout=' /boot/grub/grub.cfg | head -n 3
sudo systemctl reboot</code></pre>
<p>Au redémarrage, le menu de GRUB reste affiché dix secondes. Connectez-vous de nouveau pour la suite.</p>` },
      { titre: "Provoquer et comprendre une incohérence de mode", html: `
<p>Arrêtez la VM (<code>sudo systemctl poweroff</code>). Dans VirtualBox, <strong>décochez</strong> l'option EFI (Système, Carte mère), puis démarrez la VM : le micrologiciel émule désormais un BIOS hérité, qui cherche du code de démarrage dans le premier secteur du disque. Or le disque est en GPT et le chargeur est un fichier <code>.efi</code> de l'ESP : la VM ne démarre plus (écran noir, ou message indiquant qu'aucun support amorçable n'a été trouvé, selon la version).</p>
<p>Arrêtez la VM, recochez l'option EFI et redémarrez : tout rentre dans l'ordre, rien n'a été perdu. Vous venez de reproduire la ligne « Logo du constructeur puis No bootable device » du tableau de diagnostic du cours : cause, mode UEFI ou hérité incohérent avec l'installation. Sous Hyper-V, la génération d'une VM ne se modifie pas après sa création : contentez-vous de lire cette étape.</p>` },
      { titre: "Constater la limite des 2 Tio du MBR", html: `
<p>VM arrêtée, créez sur l'hôte un disque virtuel <strong>dynamique</strong> de 3 Tio. Avec VirtualBox, dans une console PowerShell (la taille s'exprime en Mio : 3 × 1 048 576 = 3 145 728) :</p>
<pre><code class="lang-powershell">&amp; "C:&#92;Program Files&#92;Oracle&#92;VirtualBox&#92;VBoxManage.exe" createmedium disk --filename "$env:USERPROFILE&#92;VirtualBox VMs&#92;DEB-BOOT&#92;disque-3T.vdi" --size 3145728 --format VDI</code></pre>
<p>Attachez-le ensuite à la VM : paramètres, <strong>Stockage</strong>, contrôleur SATA, ajouter un disque dur, choisir <code>disque-3T.vdi</code>. Avec Hyper-V, dans une console PowerShell en administrateur (dans PowerShell, <code>3TB</code> vaut 3 × 2<sup>40</sup> octets, soit aussi 3 Tio) :</p>
<pre><code class="lang-powershell">New-VHD -Path "C:&#92;VM&#92;DEB-BOOT-disque-3T.vhdx" -SizeBytes 3TB -Dynamic
Add-VMHardDiskDrive -VMName 'DEB-BOOT' -Path "C:&#92;VM&#92;DEB-BOOT-disque-3T.vhdx"</code></pre>
<p>Démarrez la VM ; le nouveau disque apparaît comme <code>sdb</code> de 3 Tio (vérifiez avec <code>lsblk</code> : n'appliquez <strong>jamais</strong> ce qui suit à <code>sda</code>). Lancez <code>sudo fdisk /dev/sdb</code> et tapez successivement :</p>
<pre><code class="lang-text">o        crée une table de partitions DOS (MBR) ; lisez l'avertissement affiché
n        nouvelle partition
p        principale
1        numéro 1
Entrée   premier secteur par défaut
Entrée   dernier secteur par défaut
w        écrit la table et quitte</code></pre>
<p>Puis contrôlez :</p>
<pre><code class="lang-bash">lsblk /dev/sdb
sudo LC_ALL=C fdisk -l /dev/sdb | grep -E "^Disk|type"</code></pre>
<p>Malgré la valeur par défaut, la partition plafonne à <strong>2 Tio</strong> : 1 Tio reste inaccessible. <code>fdisk</code> vous avait prévenu, dès son ouverture ou à la commande <code>o</code>, que le format DOS ne peut pas dépasser 2 199 023 255 040 octets avec des secteurs de 512 octets. C'est exactement l'erreur du cas réel de <code>SRV-SAV01</code> dans le cours.</p>` },
      { titre: "Recréer le disque en GPT", html: `
<p>Le disque étant vide, la correction est immédiate. Relancez <code>sudo fdisk /dev/sdb</code> et tapez :</p>
<pre><code class="lang-text">g        crée une table de partitions GPT (remplace la table DOS)
n        nouvelle partition
Entrée   numéro par défaut (1)
Entrée   premier secteur par défaut
Entrée   dernier secteur par défaut
w        écrit la table et quitte</code></pre>
<pre><code class="lang-bash">lsblk /dev/sdb
sudo LC_ALL=C fdisk -l /dev/sdb | head -n 10</code></pre>
<p>La partition <code>sdb1</code> occupe désormais les 3 Tio, et <code>fdisk</code> indique <code>Disklabel type: gpt</code>. Sur un disque contenant des données, il aurait fallu sauvegarder, repartitionner puis restaurer. Le formatage et le montage de ce disque seront vus au chapitre m03-c05.</p>` },
      { titre: "Rédiger la fiche de synthèse", html: `
<p>Construisez un tableau comparatif à trois colonnes :</p>
<table>
  <thead><tr><th>Caractéristique</th><th>Hôte Windows</th><th>VM DEB-BOOT</th></tr></thead>
  <tbody>
    <tr><td>Mode de démarrage et commande de vérification</td><td></td><td></td></tr>
    <tr><td>Style de partition du disque système</td><td></td><td></td></tr>
    <tr><td>Taille et système de fichiers de l'ESP</td><td></td><td></td></tr>
    <tr><td>Chargeur lancé par le micrologiciel (fichier .efi)</td><td></td><td></td></tr>
    <tr><td>Démarrage sécurisé (état et commande)</td><td></td><td></td></tr>
    <tr><td>TPM (présent, prêt)</td><td></td><td>non relevé</td></tr>
  </tbody>
</table>
<p>Ajoutez trois phrases de conclusion : ce que vous vérifieriez en premier devant un poste « incompatible Windows 11 », pourquoi tout disque de plus de 2 To s'initialise en GPT, et pourquoi on ne modifie jamais <code>grub.cfg</code> à la main.</p>` }
    ],
    verification: [
      "Le mode de démarrage, le style de partition, l'état du démarrage sécurisé et du TPM de l'hôte sont relevés, et chaque partition du disque 0 est identifiée avec sa taille convertie",
      "La VM DEB-BOOT démarre en UEFI : le test de /sys/firmware/efi affiche « Démarrage UEFI » et fdisk indique une table gpt avec une ESP en vfat montée sur /boot/efi",
      "efibootmgr montre une entrée debian qui désigne shimx64.efi, et l'état du démarrage sécurisé est relevé avec mokutil",
      "Le menu GRUB reste affiché dix secondes après modification de /etc/default/grub et exécution de update-grub",
      "L'échec de démarrage provoqué en mode hérité est expliqué, puis la VM redémarre normalement en UEFI",
      "Sur le disque de 3 Tio, la partition MBR plafonne à 2 Tio, puis la partition GPT occupe tout le disque"
    ],
    pourAllerPlusLoin: `
<p>Observez un démarrage réseau : dans les paramètres de la VM, placez le réseau en tête de l'ordre de démarrage (VirtualBox) ou ajoutez une carte réseau en premier dans l'ordre du micrologiciel (Hyper-V), puis démarrez. Le client PXE de la carte réseau virtuelle envoie une requête DHCP ; sans serveur configuré pour le démarrage réseau, il abandonne après un délai et passe à l'entrée suivante. Notez les messages affichés : ils serviront quand vous configurerez les options DHCP au chapitre m09-c05. Remettez ensuite le disque en tête de l'ordre de démarrage, comme sur un poste en production.</p>`
  }
});

COURSE.registerChapter({
  id: "m01-c03",
  objectifs: [
    "Décrire les étapes du démarrage d'un ordinateur, de la mise sous tension au chargement du système d'exploitation",
    "Distinguer le BIOS hérité, l'UEFI et le mode de compatibilité CSM, et déterminer le mode de démarrage d'un poste sous Windows et sous Linux",
    "Comparer les schémas de partitionnement MBR et GPT et expliquer la limite des 2 Tio du MBR",
    "Identifier les partitions d'un disque système (ESP, MSR, partition de récupération) et le rôle des gestionnaires de démarrage Windows Boot Manager et GRUB",
    "Expliquer le rôle du démarrage sécurisé (Secure Boot) et de la puce TPM 2.0, et vérifier qu'un poste satisfait aux exigences de Windows 11",
    "Préparer une mise à jour du micrologiciel sans risque, BitLocker compris",
    "Décrire le principe du démarrage réseau PXE"
  ],
  prerequis: [
    "Chapitre m01-c01 : carte mère, pile CMOS, relevé de configuration avec msinfo32",
    "Chapitre m01-c02 : stockage (disque dur, SSD, NVMe)",
    "Notions d'unités binaires et décimales (Go, Gio, To, Tio)"
  ],
  cours: `
<h2>Introduction : ce qui se passe avant le logo de Windows</h2>
<p>Entre l'appui sur le bouton d'alimentation et l'apparition de l'écran de connexion, un ordinateur enchaîne en quelques secondes une série d'étapes dont l'utilisateur ne voit presque rien. Le technicien, lui, doit les connaître, car chacune peut échouer d'une manière qui lui est propre : un poste qui reste noir n'a pas le même problème qu'un poste qui affiche « No bootable device », et ni l'un ni l'autre ne se dépanne comme un Windows qui tourne en boucle sur la réparation automatique.</p>
<p>Ce chapitre suit le chemin du démarrage dans l'ordre : le micrologiciel de la carte mère (BIOS ou UEFI), les tests de mise sous tension (POST), la lecture du disque (MBR ou GPT), le gestionnaire de démarrage, puis la chaîne de confiance assurée par le démarrage sécurisé et la puce TPM. Il se termine par le démarrage réseau (PXE) et la mise à jour du micrologiciel. Le dépannage du démarrage de Windows (outils de réparation, mode sans échec) est traité au chapitre m02-c05 ; le partitionnement et le montage des disques sous Linux, au chapitre m03-c05.</p>

<h2>1. Vue d'ensemble de la séquence de démarrage</h2>
<figure class="schema">
  <svg viewBox="0 0 640 230" role="img" aria-label="Séquence de démarrage : alimentation, POST, UEFI, chargeur de démarrage, système d'exploitation">
    <text class="s-small" x="186" y="26" text-anchor="middle">Micrologiciel de la carte mère</text>
    <text class="s-small" x="436" y="26" text-anchor="middle">Disque : partition ESP puis système</text>
    <rect class="s-warm" x="12" y="40" width="104" height="90" rx="8"/>
    <text class="s-text" x="64" y="68" text-anchor="middle">Alimentation</text>
    <text class="s-small" x="64" y="92" text-anchor="middle">Power Good</text>
    <text class="s-small" x="64" y="108" text-anchor="middle">reset du CPU</text>
    <rect class="s-accent" x="136" y="40" width="104" height="90" rx="8"/>
    <text class="s-text" x="188" y="68" text-anchor="middle">POST</text>
    <text class="s-small" x="188" y="92" text-anchor="middle">tests matériel</text>
    <text class="s-small" x="188" y="108" text-anchor="middle">bips, voyants</text>
    <rect class="s-accent" x="260" y="40" width="104" height="90" rx="8"/>
    <text class="s-text" x="312" y="68" text-anchor="middle">UEFI</text>
    <text class="s-small" x="312" y="92" text-anchor="middle">lit les entrées</text>
    <text class="s-small" x="312" y="108" text-anchor="middle">de démarrage</text>
    <rect class="s-ok" x="384" y="40" width="104" height="90" rx="8"/>
    <text class="s-text" x="436" y="68" text-anchor="middle">Chargeur</text>
    <text class="s-small" x="436" y="92" text-anchor="middle">bootmgfw.efi</text>
    <text class="s-small" x="436" y="108" text-anchor="middle">ou GRUB</text>
    <rect class="s-ok" x="508" y="40" width="104" height="90" rx="8"/>
    <text class="s-text" x="560" y="68" text-anchor="middle">Système</text>
    <text class="s-small" x="560" y="92" text-anchor="middle">noyau, pilotes,</text>
    <text class="s-small" x="560" y="108" text-anchor="middle">services</text>
    <path class="s-line-accent" d="M116 85 H136 M240 85 H260 M364 85 H384 M488 85 H508"/>
    <rect class="s-box" x="12" y="155" width="600" height="56" rx="8"/>
    <text class="s-small" x="312" y="178" text-anchor="middle">Quelques secondes sur un poste récent ; plusieurs minutes sur un serveur,</text>
    <text class="s-small" x="312" y="196" text-anchor="middle">dont le POST inventorie la mémoire, les contrôleurs RAID et les cartes réseau.</text>
  </svg>
  <figcaption>Les grandes étapes du démarrage. Les trois premières dépendent de la carte mère et de son micrologiciel ; les deux dernières, du contenu du disque.</figcaption>
</figure>
<ol>
  <li><strong>Mise sous tension.</strong> L'alimentation stabilise ses tensions puis envoie à la carte mère un signal « Power Good ». Le processeur sort de son état de réinitialisation et exécute la première instruction du micrologiciel, stocké dans une puce de mémoire flash de la carte mère.</li>
  <li><strong>POST</strong> (<em>Power-On Self-Test</em>, autotest à la mise sous tension). Le micrologiciel initialise et vérifie le processeur, la mémoire, la carte graphique, les contrôleurs de stockage et les périphériques indispensables.</li>
  <li><strong>Sélection du périphérique de démarrage.</strong> Le micrologiciel parcourt la liste de démarrage configurée (disque interne, clé USB, réseau) et passe la main au premier chargeur valide qu'il trouve.</li>
  <li><strong>Gestionnaire de démarrage.</strong> Un petit programme stocké sur le disque (Windows Boot Manager, GRUB) choisit le système à lancer et charge son noyau en mémoire.</li>
  <li><strong>Noyau et services.</strong> Le noyau initialise les pilotes, monte le disque système, puis lance les services et l'écran de connexion.</li>
</ol>
<p>Ce découpage est l'outil de diagnostic le plus simple que vous possédiez : en notant précisément <strong>où</strong> le démarrage s'arrête, vous savez déjà quelle famille de causes examiner.</p>
<table>
  <thead><tr><th>Ce que l'on observe</th><th>Étape en cause</th><th>Pistes</th></tr></thead>
  <tbody>
    <tr><td>Aucun voyant, aucun ventilateur</td><td>Alimentation</td><td>Prise, câble, interrupteur du bloc d'alimentation, bouton de façade</td></tr>
    <tr><td>Ventilateurs qui tournent, écran noir, bips ou voyants clignotants</td><td>POST</td><td>Mémoire, processeur, carte graphique (méthode au chapitre m01-c04)</td></tr>
    <tr><td>Logo du constructeur puis « No bootable device » ou retour au setup</td><td>Sélection du périphérique</td><td>Ordre de démarrage, disque absent, mode UEFI/hérité incohérent</td></tr>
    <tr><td>Message du gestionnaire de démarrage, invite GRUB, écran de récupération</td><td>Chargeur</td><td>Partition ESP ou configuration de démarrage endommagée (voir m02-c05)</td></tr>
    <tr><td>Logo de Windows puis écran bleu ou redémarrage en boucle</td><td>Noyau et pilotes</td><td>Pilote, mise à jour, disque système (voir m02-c05 et m01-c04)</td></tr>
  </tbody>
</table>

<h2>2. Le micrologiciel : du BIOS à l'UEFI</h2>
<h3>Le BIOS hérité</h3>
<p>Le <strong>BIOS</strong> (<em>Basic Input/Output System</em>) est le micrologiciel historique des PC, apparu avec l'IBM PC en 1981. Il fonctionne en mode 16 bits, ne peut adresser directement que le premier mégaoctet de mémoire et démarre de façon rudimentaire : il charge en mémoire le tout premier secteur du disque (512 octets), puis exécute le code qui s'y trouve sans rien vérifier. Toute l'intelligence du démarrage repose sur ces 446 octets de code, qui chargent à leur tour un programme plus gros.</p>
<h3>L'UEFI</h3>
<p>L'<strong>UEFI</strong> (<em>Unified Extensible Firmware Interface</em>) est la norme qui a remplacé le BIOS ; elle est maintenue par un consortium industriel, l'UEFI Forum. Tous les PC vendus depuis une dizaine d'années utilisent un micrologiciel UEFI, que beaucoup de constructeurs et d'utilisateurs continuent d'appeler « BIOS » par habitude. Ses apports principaux :</p>
<ul>
  <li>il fonctionne en 32 ou 64 bits et dispose de ses propres pilotes (stockage, réseau, carte graphique, clavier et souris), ce qui permet une interface graphique et la gestion à la souris ;</li>
  <li>il sait lire un système de fichiers <strong>FAT32</strong> et lance des <strong>fichiers</strong> exécutables (extension <code>.efi</code>) au lieu d'exécuter aveuglément un secteur de disque ;</li>
  <li>il conserve une liste d'<strong>entrées de démarrage</strong> nommées (« Windows Boot Manager », « debian ») dans sa mémoire non volatile (NVRAM) ;</li>
  <li>il gère le partitionnement <strong>GPT</strong> et les disques de plus de 2 Tio ;</li>
  <li>il permet le <strong>démarrage sécurisé</strong> (Secure Boot), qui vérifie la signature de chaque programme lancé ;</li>
  <li>il intègre une pile réseau (démarrage PXE et HTTP) et souvent des outils de diagnostic et de mise à jour.</li>
</ul>
<h3>Le CSM : la compatibilité avec le BIOS</h3>
<p>Pendant la transition, les cartes mères UEFI ont embarqué un module de compatibilité, le <strong>CSM</strong> (<em>Compatibility Support Module</em>), qui émule un BIOS hérité pour démarrer d'anciens systèmes installés sur des disques MBR. Le CSM est incompatible avec le démarrage sécurisé, et Intel a retiré sa prise en charge de ses plateformes récentes : sur le matériel actuel, il n'existe souvent plus. Windows 11 exige un démarrage en mode UEFI.</p>
<table>
  <thead><tr><th>Critère</th><th>BIOS hérité (ou CSM)</th><th>UEFI</th></tr></thead>
  <tbody>
    <tr><td>Démarrage</td><td>Exécute le premier secteur du disque</td><td>Lance un fichier <code>.efi</code> depuis la partition système EFI</td></tr>
    <tr><td>Partitionnement</td><td>MBR</td><td>GPT (le MBR reste lisible pour les disques de données)</td></tr>
    <tr><td>Taille du disque de démarrage</td><td>2 Tio au maximum (secteurs de 512 octets)</td><td>Sans limite pratique</td></tr>
    <tr><td>Démarrage sécurisé</td><td>Impossible</td><td>Disponible, exigé par Windows 11</td></tr>
    <tr><td>Interface de configuration</td><td>Texte, clavier uniquement</td><td>Souvent graphique, souris possible</td></tr>
    <tr><td>Statut fin 2026</td><td>Obsolète ; à ne plus utiliser pour une nouvelle installation</td><td>Standard</td></tr>
  </tbody>
</table>

<h3>Accéder à l'interface de configuration</h3>
<p>Au démarrage, une touche donne accès à l'interface de configuration du micrologiciel (le « setup ») et une autre au menu de démarrage ponctuel. Elles varient selon le constructeur : <kbd>F2</kbd> ou <kbd>Suppr</kbd> pour le setup sur la plupart des cartes mères et chez Dell, <kbd>F10</kbd> chez HP, <kbd>F1</kbd> ou <kbd>F2</kbd> chez Lenovo ; <kbd>F12</kbd>, <kbd>F11</kbd> ou <kbd>F9</kbd> pour le menu de démarrage. Sur un poste récent à démarrage rapide, la fenêtre pour appuyer sur la touche est si courte qu'il vaut mieux passer par Windows :</p>
<ul>
  <li>Paramètres, Système, Récupération, « Démarrage avancé », puis Dépannage, Options avancées, « Paramètres du microprogramme UEFI » ;</li>
  <li>ou, dans une invite de commandes ouverte en administrateur :</li>
</ul>
<pre><code class="lang-cmd">shutdown /r /fw /t 0</code></pre>
<p>Cette commande redémarre directement dans l'interface du micrologiciel (elle n'est disponible qu'en mode UEFI). Les paramètres que vous y modifierez le plus souvent : l'ordre de démarrage, le mode de démarrage (UEFI ou CSM), le démarrage sécurisé, l'activation du TPM, la virtualisation du processeur (Intel VT-x, AMD-V, indispensable pour Hyper-V et les machines virtuelles, voir m11-c01), le mode du contrôleur de stockage (AHCI ou RAID) et le mot de passe d'administration du setup.</p>
<div class="callout warn"><strong>Piège fréquent</strong><p>Basculer le contrôleur de stockage d'un poste déjà installé de « RAID » (ou Intel RST/VMD) vers « AHCI », ou l'inverse, empêche généralement Windows de démarrer : le pilote du disque système n'est plus le bon. Ce réglage se choisit avant l'installation. De même, protégez l'accès au setup des postes de l'entreprise par un mot de passe d'administration : sans lui, n'importe qui peut démarrer sur une clé USB et contourner les protections du système.</p></div>

<h3>Savoir dans quel mode démarre un poste</h3>
<p>Sous Windows, <code>msinfo32</code> affiche la ligne « Mode BIOS » (UEFI ou Hérité) et « État du démarrage sécurisé ». En PowerShell, la variable d'environnement <code>firmware_type</code> donne la même information sans droits particuliers. Voici le résultat réel sur un portable récent :</p>
<pre class="terminal">PS C:&#92;&gt; $env:firmware_type
UEFI</pre>
<p>Sous Linux, la présence du répertoire <code>/sys/firmware/efi</code> indique un démarrage en mode UEFI :</p>
<pre><code class="lang-bash">[ -d /sys/firmware/efi ] &amp;&amp; echo "Démarrage UEFI" || echo "Démarrage BIOS hérité"</code></pre>

<h2>3. Le POST</h2>
<p>Le POST vérifie que le minimum vital est présent et fonctionne : processeur, mémoire, carte graphique, puis contrôleurs et périphériques. Sur un poste moderne, il se déroule en arrière-plan derrière le logo du constructeur. Quelques comportements à connaître :</p>
<ul>
  <li><strong>L'entraînement de la mémoire</strong> (<em>memory training</em>) : au premier démarrage après l'ajout ou le remplacement de barrettes, surtout en DDR5, le micrologiciel calibre longuement les signaux. L'écran peut rester noir une à plusieurs minutes, et la machine redémarrer une ou deux fois. Ce n'est pas une panne : patientez avant de démonter.</li>
  <li><strong>Les codes d'erreur</strong> : quand le POST échoue avant que l'affichage soit disponible, le micrologiciel signale le problème par une suite de bips (si un haut-parleur est présent), par des voyants de diagnostic sur la carte mère ou par un clignotement codé du voyant d'alimentation. Ces codes sont propres à chaque constructeur ; leur lecture et la méthode de diagnostic sont traitées au chapitre m01-c04.</li>
  <li><strong>Le démarrage rapide du micrologiciel</strong> (<em>Fast Boot</em>) : il saute une partie des initialisations, par exemple celle des claviers USB. Conséquence : la touche d'accès au setup ne réagit plus, d'où l'intérêt de la méthode passant par Windows.</li>
</ul>
<div class="callout info"><strong>À savoir</strong><p>Ne confondez pas le <em>Fast Boot</em> du micrologiciel avec le « Démarrage rapide » de Windows (<em>Fast Startup</em>). Ce dernier, actif par défaut, transforme l'arrêt en une mise en veille prolongée partielle : le noyau n'est pas réellement redémarré à l'allumage suivant. Quand une procédure exige un vrai redémarrage (installation d'un pilote, test matériel), utilisez « Redémarrer » et non « Arrêter » puis allumer. Ce comportement est approfondi au chapitre m02-c05.</p></div>

<h2>4. Le partitionnement : MBR et GPT</h2>
<p>Avant de démarrer sur un disque, le micrologiciel doit comprendre comment il est découpé. Ce découpage en <strong>partitions</strong> est décrit par une table placée au début du disque. Deux formats existent.</p>
<h3>Le MBR</h3>
<p>Le <strong>MBR</strong> (<em>Master Boot Record</em>) date de 1983. Il occupe le premier secteur du disque, soit 512 octets : 446 octets de code de démarrage, une table de 4 entrées de 16 octets (64 octets) et une signature de 2 octets (<code>55 AA</code>). Ses limites découlent directement de cette structure :</p>
<ul>
  <li><strong>4 partitions principales au maximum</strong>. Pour en avoir davantage, l'une d'elles devient une partition étendue qui contient des partitions logiques.</li>
  <li><strong>2 Tio adressables au maximum</strong>. Chaque entrée code la position et la taille d'une partition sur 32 bits, en nombre de secteurs de 512 octets : 2<sup>32</sup> × 512 = 2 199 023 255 552 octets, soit exactement 2 Tio (environ 2,2 To). Sur un disque MBR de 4 To, environ 1,64 Tio restent inutilisables.</li>
  <li><strong>Aucune redondance ni contrôle d'intégrité</strong> : si le premier secteur est endommagé, la table de partitions est perdue.</li>
</ul>
<h3>Le GPT</h3>
<p>Le <strong>GPT</strong> (<em>GUID Partition Table</em>) fait partie de la norme UEFI. Chaque partition y est identifiée par un identifiant unique (GUID) et un GUID de type qui indique son rôle (par exemple <code>C12A7328-F81F-11D2-BA4B-00A0C93EC93B</code> pour la partition système EFI). Ses atouts :</p>
<ul>
  <li><strong>128 partitions</strong> dans la configuration par défaut, sans notion de partition étendue ;</li>
  <li>des adresses sur 64 bits : la limite théorique (8 Zio avec des secteurs de 512 octets) n'a aucune portée pratique ;</li>
  <li>une <strong>copie de secours</strong> de l'en-tête et de la table à la fin du disque, et des sommes de contrôle (CRC32) qui permettent de détecter une corruption ;</li>
  <li>un <strong>MBR protecteur</strong> dans le premier secteur, qui déclare tout le disque comme occupé : un vieil outil qui ne connaît que le MBR ne croit pas voir un disque vide et ne l'efface pas par erreur.</li>
</ul>
<pre class="schema">
  Disque MBR (BIOS hérité)
  ┌──────────┬──────────────────┬──────────────────┬───────────────────────────────┐
  │ Secteur 0│  Partition 1     │  Partition 2     │  Partition étendue            │
  │ MBR      │  (principale)    │  (principale)    │  ┌ logique 5 ┬ logique 6 ┐   │
  │ 512 o    │                  │                  │  └───────────┴───────────┘   │
  └──────────┴──────────────────┴──────────────────┴───────────────────────────────┘

  Disque GPT (UEFI), installation type de Windows 11
  ┌────────┬────────┬──────────┬─────┬─────┬────────────────────────┬────────┬──────────┐
  │ LBA 0  │ LBA 1  │ LBA 2-33 │ ESP │ MSR │  C: (NTFS)             │ WinRE  │ Copie de │
  │ MBR    │ En-tête│ Table des│FAT32│     │  système et données    │ récup. │ la table │
  │ protec.│ GPT    │ 128 ent. │     │     │                        │        │ + en-tête│
  └────────┴────────┴──────────┴─────┴─────┴────────────────────────┴────────┴──────────┘
  (table : 128 entrées × 128 octets = 16 Kio = 32 secteurs de 512 octets)
</pre>
<table>
  <thead><tr><th>Critère</th><th>MBR</th><th>GPT</th></tr></thead>
  <tbody>
    <tr><td>Nombre de partitions</td><td>4 principales (ou 3 + 1 étendue)</td><td>128 par défaut</td></tr>
    <tr><td>Taille maximale (secteurs de 512 octets)</td><td>2 Tio</td><td>Sans limite pratique</td></tr>
    <tr><td>Redondance</td><td>Aucune</td><td>En-tête et table en double, sommes de contrôle</td></tr>
    <tr><td>Démarrage</td><td>BIOS hérité ou CSM</td><td>UEFI</td></tr>
    <tr><td>Usage fin 2026</td><td>Anciens systèmes, petites clés USB</td><td>Tout disque système et tout disque de plus de 2 Tio</td></tr>
  </tbody>
</table>
<div class="callout info"><strong>À savoir</strong><p>Les disques à secteurs physiques de 4 Ko présentés tels quels au système (format « 4Kn ») repoussent la limite du MBR à 16 Tio, mais la plupart des disques émulent encore des secteurs de 512 octets (format « 512e ») et restent soumis à la limite de 2 Tio. La seule règle à retenir : <strong>tout disque de plus de 2 To s'initialise en GPT</strong>.</p></div>

<h3>Les partitions d'un disque système</h3>
<p>Une installation de Windows 11 en mode UEFI crée quatre partitions :</p>
<ul>
  <li><strong>La partition système EFI</strong> (ESP, <em>EFI System Partition</em>) : formatée en FAT32, sans lettre de lecteur, elle contient les chargeurs de démarrage de tous les systèmes installés (<code>&#92;EFI&#92;Microsoft&#92;Boot&#92;bootmgfw.efi</code> pour Windows) et la base de configuration du démarrage de Windows (BCD). Windows la crée avec 100 Mo par défaut (260 Mo sur les disques 4Kn) ; les images des constructeurs l'agrandissent souvent.</li>
  <li><strong>La partition réservée Microsoft</strong> (MSR) : une petite zone sans système de fichiers, réservée aux outils de gestion des disques de Windows (16 Mo sur les installations récentes, 128 Mo sur des images plus anciennes ou de constructeur).</li>
  <li><strong>La partition Windows</strong> (C:), en NTFS.</li>
  <li><strong>La partition de récupération</strong> : elle contient l'environnement de récupération Windows (WinRE), utilisé par la réparation automatique. Les constructeurs y ajoutent parfois une seconde partition avec leur image d'usine.</li>
</ul>
<p>Voici la sortie réelle de deux commandes PowerShell sur un portable sous Windows 11 installé par son constructeur : la partition système EFI y fait 300 Mo et l'on observe deux partitions de récupération, celle de Windows et celle du constructeur.</p>
<pre class="terminal">PS C:&#92;&gt; Get-Disk | Format-Table Number, FriendlyName, PartitionStyle, Size

Number FriendlyName                   PartitionStyle          Size
------ ------------                   --------------          ----
     1 NVMe CT1000P3SSD8              GPT            1000204886016
     0 NVMe Micron_2400_MTFDKBA512QFM GPT             512110190592

PS C:&#92;&gt; Get-Partition -DiskNumber 0 | Format-Table PartitionNumber, DriveLetter, Size, Type

PartitionNumber DriveLetter         Size Type
--------------- -----------         ---- ----
              1                314572800 System
              2                134217728 Reserved
              3           C 482864005120 Basic
              4               1180696576 Recovery
              5              27615297536 Recovery</pre>
<p>La colonne <code>PartitionStyle</code> indique GPT ou MBR (la valeur RAW désigne un disque jamais initialisé). Dans l'outil graphique « Gestion des disques » (<code>diskmgmt.msc</code>), l'onglet Volumes des propriétés d'un disque donne la même information.</p>
<p>Sous Linux, l'ESP est montée sur <code>/boot/efi</code>. La commande suivante affiche les partitions, leur type et leur point de montage :</p>
<pre><code class="lang-bash">lsblk -o NAME,SIZE,FSTYPE,PARTTYPENAME,MOUNTPOINTS
sudo LC_ALL=C fdisk -l /dev/sda   # « Disklabel type: gpt » ou « dos » (MBR) ; LC_ALL=C : libellés en anglais</code></pre>

<div class="callout cas"><strong>Cas réel</strong><p>Le service informatique de Transports Durand ajoute un disque de 4 To dans le serveur de sauvegarde <code>SRV-SAV01</code> (Debian 13) pour allonger la rétention des sauvegardes. Le technicien crée la table de partitions avec <code>fdisk</code> en acceptant le type proposé par défaut, « dos » (MBR), sans lire l'avertissement qui signale que ce format ne peut pas dépasser 2 Tio. Résultat : une partition de 2 Tio, et plus de 1,6 Tio inaccessible. Le disque étant encore vide, la correction est immédiate : nouvelle table GPT (commande <code>g</code> de <code>fdisk</code>, ou <code>parted /dev/sdb mklabel gpt</code>), puis nouvelle partition sur tout le disque. Sur un disque déjà rempli, il aurait fallu sauvegarder, repartitionner et restaurer. Le partitionnement sous Linux est détaillé au chapitre m03-c05.</p></div>

<h3>Convertir un disque système de MBR vers GPT</h3>
<p>Un poste installé autrefois en mode hérité démarre sur un disque MBR : pour passer en UEFI (et donc pouvoir installer Windows 11), il faut convertir ce disque en GPT. Microsoft fournit l'outil <code>mbr2gpt</code>, qui effectue la conversion <strong>sans perte de données</strong> et crée la partition système EFI. On valide d'abord, puis on convertit, depuis une invite de commandes en administrateur :</p>
<pre><code class="lang-cmd">mbr2gpt /validate /disk:0 /allowFullOS
mbr2gpt /convert /disk:0 /allowFullOS</code></pre>
<p>Après la conversion, il faut basculer le micrologiciel en mode UEFI (désactiver le CSM), sans quoi le poste ne démarre plus. L'outil exige que le disque ne compte pas plus de trois partitions principales, et BitLocker doit être suspendu avant l'opération (voir la section 7). Comme pour toute opération sur la table de partitions, une sauvegarde préalable s'impose.</p>
<div class="callout warn"><strong>Danger</strong><p>Les commandes <code>clean</code> puis <code>convert gpt</code> de <code>diskpart</code>, ou <code>mklabel</code> de <code>parted</code>, convertissent aussi un disque en GPT, mais <strong>en effaçant toutes ses partitions</strong>. Elles ne conviennent qu'à un disque vide ou à un disque de données dont le contenu est sauvegardé. Vérifiez trois fois le numéro du disque sélectionné avant de valider.</p></div>

<h2>5. Les gestionnaires de démarrage</h2>
<h3>Le gestionnaire de démarrage de l'UEFI</h3>
<p>Le micrologiciel UEFI conserve dans sa NVRAM une liste d'entrées de démarrage ; chacune désigne un fichier <code>.efi</code> sur une partition ESP, et une variable fixe leur ordre. L'installation d'un système ajoute sa propre entrée. Si aucune entrée ne fonctionne, le micrologiciel cherche un chemin de secours normalisé, <code>&#92;EFI&#92;BOOT&#92;BOOTX64.EFI</code> : c'est ce fichier qui rend une clé USB d'installation démarrable sur n'importe quel PC.</p>
<p>Sous Linux, la commande <code>efibootmgr</code> affiche et modifie ces entrées. Exemple représentatif sur un serveur qui dispose aussi d'une entrée de démarrage réseau :</p>
<pre class="terminal">$ sudo efibootmgr
BootCurrent: 0001
Timeout: 1 seconds
BootOrder: 0001,0000,0002
Boot0000* Windows Boot Manager	HD(1,GPT,...)/&#92;EFI&#92;Microsoft&#92;Boot&#92;bootmgfw.efi
Boot0001* debian	HD(1,GPT,...)/&#92;EFI&#92;debian&#92;shimx64.efi
Boot0002* UEFI: PXE IPv4 Intel(R) Ethernet Connection</pre>
<p>Sous Windows, <code>bcdedit /enum firmware</code> (en administrateur) affiche les mêmes entrées.</p>
<h3>Windows Boot Manager</h3>
<p>Le gestionnaire de démarrage de Windows (<code>bootmgfw.efi</code>) lit sa configuration dans la base <strong>BCD</strong> (<em>Boot Configuration Data</em>) stockée sur l'ESP. Il lance ensuite le chargeur du système, <code>winload.efi</code>, qui charge le noyau (<code>ntoskrnl.exe</code>) et les pilotes nécessaires au démarrage. La base BCD se consulte avec <code>bcdedit</code> dans une invite de commandes en administrateur ; on évite de la modifier à la main hors procédure documentée. Sa reconstruction (commandes <code>bcdboot</code> et <code>bootrec</code>) relève du dépannage de Windows (voir m02-c05).</p>
<h3>GRUB</h3>
<p>Sur la plupart des distributions Linux, dont Debian et Ubuntu, le chargeur est <strong>GRUB</strong> (<em>GRand Unified Bootloader</em>). Avec le démarrage sécurisé, le micrologiciel lance d'abord un petit chargeur intermédiaire appelé <strong>shim</strong> (<code>shimx64.efi</code>), signé par Microsoft, qui vérifie et lance GRUB (<code>grubx64.efi</code>), signé par la distribution. GRUB affiche son menu, charge le noyau Linux (<code>vmlinuz</code>) et l'image de démarrage initiale (<code>initrd.img</code>, qui contient les pilotes nécessaires pour monter le disque), puis le noyau lance systemd.</p>
<pre><code class="lang-bash">sudo nano /etc/default/grub    # délai du menu, options du noyau
sudo update-grub               # régénère /boot/grub/grub.cfg (Debian, Ubuntu)</code></pre>
<p>Le fichier <code>/boot/grub/grub.cfg</code> est généré : ne le modifiez jamais directement, vos changements seraient écrasés à la prochaine mise à jour du noyau. GRUB est aussi le chargeur qui gère le double démarrage (<em>dual boot</em>) Windows et Linux sur un même poste, en proposant les deux systèmes dans son menu.</p>

<h2>6. Le démarrage sécurisé et la puce TPM</h2>
<h3>Le démarrage sécurisé (Secure Boot)</h3>
<p>Un logiciel malveillant qui s'installe dans la chaîne de démarrage (un <em>bootkit</em>) se charge avant le système et avant l'antivirus : il devient presque indétectable. Le <strong>démarrage sécurisé</strong> empêche ce scénario. Le micrologiciel ne lance un fichier <code>.efi</code> que si sa signature numérique est reconnue, puis chaque étape vérifie la suivante. Il s'appuie sur des bases de clés stockées dans le micrologiciel :</p>
<ul>
  <li><strong>PK</strong> (<em>Platform Key</em>) : la clé du constructeur de la machine, qui autorise les modifications de la base KEK ;</li>
  <li><strong>KEK</strong> (<em>Key Exchange Key</em>) : les clés autorisées à mettre à jour les bases db et dbx (celle de Microsoft notamment) ;</li>
  <li><strong>db</strong> : les certificats des éditeurs dont les chargeurs sont autorisés ;</li>
  <li><strong>dbx</strong> : la liste noire des chargeurs et certificats révoqués, mise à jour quand une faille est découverte dans un chargeur signé.</li>
</ul>
<figure class="schema">
  <svg viewBox="0 0 640 350" role="img" aria-label="Chaîne de confiance du démarrage sécurisé pour Windows et pour Linux, mesurée par la puce TPM">
    <rect class="s-accent" x="25" y="15" width="590" height="50" rx="8"/>
    <text class="s-title" x="320" y="36" text-anchor="middle">Micrologiciel UEFI (clés PK, KEK, db, dbx)</text>
    <text class="s-small" x="320" y="55" text-anchor="middle">vérifie la signature avec db, refuse tout ce qui figure dans dbx</text>
    <rect class="s-box" x="25" y="95" width="270" height="44" rx="6"/>
    <text class="s-text" x="160" y="113" text-anchor="middle">bootmgfw.efi</text>
    <text class="s-small" x="160" y="130" text-anchor="middle">Windows Boot Manager, signé Microsoft</text>
    <rect class="s-box" x="25" y="165" width="270" height="44" rx="6"/>
    <text class="s-text" x="160" y="183" text-anchor="middle">winload.efi</text>
    <text class="s-small" x="160" y="200" text-anchor="middle">chargeur du système Windows</text>
    <rect class="s-ok" x="25" y="235" width="270" height="44" rx="6"/>
    <text class="s-text" x="160" y="253" text-anchor="middle">Noyau Windows</text>
    <text class="s-small" x="160" y="270" text-anchor="middle">pilotes signés, antimaliciel ELAM</text>
    <rect class="s-box" x="345" y="95" width="270" height="44" rx="6"/>
    <text class="s-text" x="480" y="113" text-anchor="middle">shimx64.efi</text>
    <text class="s-small" x="480" y="130" text-anchor="middle">signé par Microsoft (UEFI CA)</text>
    <rect class="s-box" x="345" y="165" width="270" height="44" rx="6"/>
    <text class="s-text" x="480" y="183" text-anchor="middle">grubx64.efi</text>
    <text class="s-small" x="480" y="200" text-anchor="middle">signé par la distribution</text>
    <rect class="s-ok" x="345" y="235" width="270" height="44" rx="6"/>
    <text class="s-text" x="480" y="253" text-anchor="middle">Noyau Linux</text>
    <text class="s-small" x="480" y="270" text-anchor="middle">signé, modules vérifiés</text>
    <path class="s-line-accent" d="M160 65 V95 M160 139 V165 M160 209 V235 M480 65 V95 M480 139 V165 M480 209 V235"/>
    <rect class="s-warm" x="25" y="295" width="590" height="46" rx="8"/>
    <text class="s-text" x="320" y="314" text-anchor="middle">Puce TPM 2.0 : mesure chaque étape (registres PCR)</text>
    <text class="s-small" x="320" y="332" text-anchor="middle">BitLocker ne libère la clé du disque que si les mesures sont inchangées</text>
  </svg>
  <figcaption>La chaîne de confiance : chaque maillon vérifie la signature du suivant. Le démarrage sécurisé bloque ce qui n'est pas signé ; le TPM, lui, enregistre ce qui a été chargé.</figcaption>
</figure>
<p>Pour vérifier l'état du démarrage sécurisé : la ligne « État du démarrage sécurisé » de <code>msinfo32</code>, la cmdlet <code>Confirm-SecureBootUEFI</code> dans une console PowerShell ouverte en administrateur (elle renvoie <code>True</code> ou <code>False</code>, et une erreur sur une machine qui ne démarre pas en UEFI), et sous Linux la commande <code>mokutil --sb-state</code>.</p>
<p>Le démarrage sécurisé a des conséquences pratiques sous Linux : un module de noyau compilé localement (pilote propriétaire de carte graphique, modules de VirtualBox) n'est pas signé et sera refusé. Il faut alors l'inscrire au moyen d'une clé du propriétaire de la machine (MOK, <em>Machine Owner Key</em>) : on importe cette clé avec <code>mokutil --import</code>, puis on confirme son enregistrement au redémarrage suivant, dans l'utilitaire MokManager lancé par le shim.</p>
<div class="callout info"><strong>À savoir</strong><p>Les certificats Microsoft de 2011 qui servent au démarrage sécurisé de la quasi-totalité des PC arrivent à expiration au cours de l'année 2026 ; Microsoft les remplace par des certificats de 2023, déployés par Windows Update et par des mises à jour du micrologiciel des constructeurs. Une machine dont les bases n'ont pas été mises à jour continue en principe de démarrer, mais ne pourra plus recevoir certaines mises à jour de sécurité de la chaîne de démarrage. Vérifiez auprès de chaque constructeur que le parc a reçu les micrologiciels qui intègrent les nouveaux certificats.</p></div>

<h3>La puce TPM 2.0</h3>
<p>Le <strong>TPM</strong> (<em>Trusted Platform Module</em>) est un composant de sécurité normalisé par le Trusted Computing Group. Il peut s'agir d'une puce distincte sur la carte mère (TPM « discret ») ou d'une fonction intégrée au processeur, appelée fTPM chez AMD et PTT (<em>Platform Trust Technology</em>) chez Intel. Il offre trois services :</p>
<ul>
  <li><strong>Le stockage protégé de clés</strong> : une clé générée dans le TPM n'en sort jamais en clair, et le TPM se bloque temporairement après une série de tentatives erronées (protection contre les attaques par force brute).</li>
  <li><strong>La mesure du démarrage</strong> : chaque étape (micrologiciel, configuration, chargeur) est « mesurée » par une empreinte cumulée dans des registres appelés PCR (<em>Platform Configuration Registers</em>). Les PCR ne peuvent qu'être étendus, jamais réécrits librement.</li>
  <li><strong>Le scellement</strong> : une clé peut être liée à des valeurs précises des PCR. <strong>BitLocker</strong> scelle ainsi la clé de chiffrement du disque : si le micrologiciel, sa configuration ou le chargeur ont changé, les mesures diffèrent, le TPM refuse de libérer la clé et BitLocker demande la <strong>clé de récupération</strong> de 48 chiffres.</li>
</ul>
<p>Windows Hello Entreprise, les cartes à puce virtuelles et l'attestation de l'état de santé de l'appareil reposent aussi sur le TPM. Pour le vérifier : la console <code>tpm.msc</code> (ligne « Version de la spécification »), ou la cmdlet <code>Get-Tpm</code> dans une console PowerShell en administrateur, dont les propriétés <code>TpmPresent</code> et <code>TpmReady</code> doivent valoir <code>True</code>. La version 1.2, plus ancienne, ne suffit pas pour Windows 11.</p>

<h3>Les exigences matérielles de Windows 11</h3>
<table>
  <thead><tr><th>Exigence</th><th>Minimum officiel</th></tr></thead>
  <tbody>
    <tr><td>Processeur</td><td>64 bits, 1 GHz, 2 cœurs, figurant sur la liste des processeurs pris en charge publiée par Microsoft (en pratique, Intel de 8e génération et AMD Ryzen 2000 ou plus récents, avec quelques exceptions)</td></tr>
    <tr><td>Mémoire</td><td>4 Go (16 Go recommandés en entreprise, voir m01-c02)</td></tr>
    <tr><td>Stockage</td><td>64 Go</td></tr>
    <tr><td>Micrologiciel</td><td>UEFI, compatible avec le démarrage sécurisé</td></tr>
    <tr><td>TPM</td><td>Version 2.0</td></tr>
    <tr><td>Carte graphique et écran</td><td>Compatible DirectX 12 (pilote WDDM 2.0), écran 720p</td></tr>
  </tbody>
</table>
<p>L'application « Contrôle d'intégrité du PC » de Microsoft indique, poste par poste, quelle exigence bloque. Il existe des méthodes pour installer Windows 11 sur du matériel non conforme : elles placent le poste dans une configuration non prise en charge, qui peut être privée de mises à jour, et n'ont pas leur place dans un parc d'entreprise.</p>
<p>Le support de Windows 10 a pris fin le 14 octobre 2025. Les organisations peuvent souscrire, contre paiement, des mises à jour de sécurité étendues (ESU) pour une durée limitée ; c'est une solution d'attente, pas une stratégie. Un poste qui ne satisfait pas aux exigences de Windows 11 est un poste à remplacer.</p>
<div class="callout cas"><strong>Cas réel</strong><p>À l'agence de Grenoble de Transports Durand, quatre postes (<code>PC-GRE-003</code> à <code>PC-GRE-006</code>), achetés en 2019 avec des processeurs Intel de 9e génération, ont été déclarés « incompatibles Windows 11 » par l'outil de contrôle. Le technicien vérifie avant de commander du matériel : <code>msinfo32</code> affiche « Mode BIOS : Hérité », <code>Get-Disk</code> indique un disque MBR, et le TPM intégré au processeur (PTT) est désactivé dans le setup. Le processeur, lui, est sur la liste officielle. Après sauvegarde (BitLocker n'est pas actif sur ces postes, faute de TPM utilisable : il n'y a rien à suspendre), il convertit les disques avec <code>mbr2gpt</code>, désactive le CSM, active le PTT et le démarrage sécurisé. Les quatre postes passent le contrôle et migrent vers Windows 11 : quatre achats évités. La leçon : « incompatible » signifie souvent « mal configuré » ; lisez la raison exacte avant de conclure.</p></div>

<h2>7. Mettre à jour le micrologiciel</h2>
<h3>Pourquoi mettre à jour</h3>
<p>Le micrologiciel est un logiciel comme un autre : il contient des failles de sécurité, parfois graves car exploitables avant le démarrage du système, et des défauts corrigés au fil des versions. Une mise à jour apporte aussi la prise en charge de nouveaux processeurs ou de barrettes mémoire, des microcodes de processeur corrigés et, en 2026, les nouveaux certificats du démarrage sécurisé. Dans un parc, les mises à jour du micrologiciel font partie de la gestion des correctifs au même titre que celles du système (voir m13-c02). En dehors des correctifs de sécurité, la règle de prudence reste valable : on ne met pas à jour un micrologiciel sans raison, et on lit toujours les notes de version.</p>
<h3>Les méthodes</h3>
<ul>
  <li><strong>L'outil du constructeur sous Windows</strong> (Dell Command Update, HP Image Assistant, Lenovo System Update ou Commercial Vantage) : il détecte le modèle, télécharge la bonne version et prépare la mise à jour, qui s'applique au redémarrage.</li>
  <li><strong>Windows Update</strong> : de nombreux constructeurs y publient leurs micrologiciels sous forme de « capsules » UEFI, qui apparaissent dans les mises à jour facultatives ou sont distribuées par les outils de gestion du parc.</li>
  <li><strong>Sous Linux, fwupd</strong> : ce service récupère les micrologiciels publiés par les constructeurs sur le service LVFS (<em>Linux Vendor Firmware Service</em>) et les applique sous forme de capsules UEFI.</li>
  <li><strong>Depuis l'interface du micrologiciel</strong>, avec un fichier copié sur une clé USB en FAT32 : c'est la méthode des cartes mères grand public, et le recours quand le système ne démarre plus.</li>
  <li><strong>Par la carte de gestion à distance</strong> des serveurs (iDRAC, iLO), sans se déplacer : voir m01-c05.</li>
</ul>
<pre><code class="lang-bash">fwupdmgr refresh          # télécharge les métadonnées du service LVFS
fwupdmgr get-devices      # matériels gérés et versions installées
fwupdmgr get-updates      # mises à jour disponibles
fwupdmgr update           # applique les mises à jour (redémarrage souvent nécessaire)</code></pre>
<h3>Les précautions</h3>
<ol>
  <li><strong>Identifier exactement le modèle</strong> à l'aide du numéro de série ou de la référence (voir m01-c01) et télécharger uniquement depuis le site du constructeur. Un micrologiciel destiné à un autre modèle peut rendre la carte mère inutilisable.</li>
  <li><strong>Garantir l'alimentation</strong> : portable branché sur secteur avec la batterie chargée, poste fixe et serveur sur onduleur. Une coupure pendant l'écriture de la mémoire flash peut détruire le micrologiciel ; certaines cartes disposent d'une copie de secours (double BIOS) ou d'une fonction de récupération, mais pas toutes.</li>
  <li><strong>Suspendre BitLocker</strong> : la mise à jour modifie les mesures du TPM ; sans suspension, le poste demandera la clé de récupération au redémarrage suivant. Les outils des constructeurs le font souvent eux-mêmes, mais ne comptez pas dessus.</li>
  <li><strong>Ne rien interrompre</strong> : l'écran peut rester noir et la machine redémarrer plusieurs fois.</li>
  <li><strong>Commencer par un groupe pilote</strong> de quelques postes avant de déployer sur tout le parc, et noter dans l'inventaire la nouvelle version.</li>
</ol>
<pre><code class="lang-powershell"># Console PowerShell en administrateur : suspendre BitLocker jusqu'au prochain redémarrage
Suspend-BitLocker -MountPoint "C:" -RebootCount 1

# Vérifier l'état de la protection du volume
Get-BitLockerVolume -MountPoint "C:" | Select-Object MountPoint, VolumeStatus, ProtectionStatus</code></pre>
<p>Avec <code>-RebootCount 1</code>, la protection reprend automatiquement après un redémarrage ; si la mise à jour en enchaîne plusieurs, augmentez la valeur. L'équivalent en invite de commandes est <code>manage-bde -protectors -disable C: -RebootCount 1</code>. Pendant la suspension, la clé est accessible sans contrôle du TPM : la fenêtre doit rester courte. Le chiffrement BitLocker et la conservation des clés de récupération sont traités au chapitre m13-c02.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Une entreprise de distribution déploie un vendredi, par son outil de gestion de parc, une mise à jour du micrologiciel sur trente portables de commerciaux, sans suspendre BitLocker. Le lundi, une douzaine de commerciaux en clientèle se retrouvent devant l'écran bleu de récupération BitLocker. Les clés de récupération sont bien conservées dans l'annuaire, mais le support doit les dicter une à une par téléphone, chiffre par chiffre, à des utilisateurs sur des parkings. Depuis, la procédure impose la suspension de BitLocker dans le même script que la mise à jour, un groupe pilote de cinq postes et un déploiement en début de semaine.</p></div>

<h2>8. Le démarrage réseau (PXE)</h2>
<p>Le démarrage <strong>PXE</strong> (<em>Preboot eXecution Environment</em>) permet à une machine sans système, ou dont on veut réinstaller le système, de démarrer par sa carte réseau. Il sert à déployer des postes en série, à démarrer des outils de diagnostic ou de clonage, et à installer des serveurs sans clé USB. Son fonctionnement s'appuie sur deux services réseau :</p>
<ol>
  <li>Le micrologiciel de la carte réseau envoie une requête <strong>DHCP</strong> en signalant qu'il s'agit d'un client PXE et en précisant son architecture (BIOS hérité ou UEFI 64 bits).</li>
  <li>Le serveur DHCP répond avec une adresse IP, l'adresse du serveur de démarrage et le nom du fichier à charger (options 66 et 67, ou réponse d'un service PXE dédié).</li>
  <li>Le client télécharge ce fichier, le <strong>programme de démarrage réseau</strong>, par <strong>TFTP</strong>, un protocole de transfert très simple : <code>bootx64.efi</code> ou un shim signé pour un client UEFI, un autre fichier pour un client hérité.</li>
  <li>Ce programme charge à son tour un environnement plus complet (WinPE pour Windows, un noyau et un installateur pour Linux), qui poursuit l'installation.</li>
</ol>
<p>Les solutions courantes sont les outils de déploiement de Microsoft (avec WinPE), FOG Project et les installateurs réseau des distributions Linux ; l'UEFI moderne propose aussi le démarrage HTTP, plus rapide et plus fiable que TFTP. Le DHCP, ses options et le relais DHCP sont étudiés aux chapitres m09-c04 et m09-c05 ; le déploiement de Windows 11, au chapitre m02-c01.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Dans le setup d'un poste, la pile réseau de l'UEFI (« Network Stack », « PXE boot ») est souvent désactivée par défaut, et le démarrage réseau n'apparaît pas dans le menu de démarrage tant qu'elle ne l'est pas. Pensez-y avant de suspecter le serveur. À l'inverse, sur un poste en production, laissez le disque interne en tête de l'ordre de démarrage : un poste qui démarre en PXE à chaque allumage peut se faire réinstaller par erreur.</p></div>

<h2>Conclusion</h2>
<p>Le démarrage est une chaîne : micrologiciel, POST, lecture du disque, gestionnaire de démarrage, noyau. Sur le matériel actuel, cette chaîne est en UEFI, sur un disque GPT, protégée par le démarrage sécurisé et mesurée par le TPM, qui permet à BitLocker de chiffrer le disque sans demander de mot de passe à l'utilisateur. Retenez les réflexes du technicien : savoir où le démarrage s'arrête, vérifier le mode de démarrage et le style de partition avant de conclure à une incompatibilité, initialiser en GPT tout disque de plus de 2 To, et suspendre BitLocker avant de toucher au micrologiciel. Le chapitre suivant (m01-c04) aborde les périphériques, leurs pilotes et la méthode de diagnostic d'une panne matérielle.</p>
`,
  resume: [
    "Le démarrage enchaîne mise sous tension, POST, sélection du périphérique par le micrologiciel, gestionnaire de démarrage puis noyau : savoir où il s'arrête oriente le diagnostic.",
    "L'UEFI a remplacé le BIOS hérité : il lance des fichiers .efi depuis une partition FAT32, gère GPT, le démarrage sécurisé et le réseau ; le CSM, qui émule le BIOS, est obsolète.",
    "On accède au setup par une touche propre au constructeur ou, plus sûrement, par le démarrage avancé de Windows ou shutdown /r /fw /t 0.",
    "Le MBR limite à 4 partitions principales et à 2 Tio (2 puissance 32 secteurs de 512 octets) ; tout disque de plus de 2 To s'initialise en GPT.",
    "GPT offre 128 partitions, des sommes de contrôle et une copie de secours de la table en fin de disque.",
    "Un disque système Windows en UEFI comporte une partition système EFI (FAT32), une partition MSR, la partition C: et une partition de récupération.",
    "mbr2gpt convertit sans perte un disque système MBR en GPT ; diskpart clean et parted mklabel effacent tout.",
    "Windows Boot Manager lit la base BCD et lance winload.efi ; sous Linux, shim lance GRUB, qui charge le noyau et l'initrd ; grub.cfg se régénère avec update-grub.",
    "Le démarrage sécurisé n'exécute que des chargeurs signés (bases db et dbx) ; le TPM 2.0 mesure le démarrage et scelle la clé BitLocker.",
    "Windows 11 exige UEFI, démarrage sécurisé possible, TPM 2.0 et un processeur de la liste officielle ; un poste « incompatible » est parfois seulement mal configuré.",
    "Avant une mise à jour du micrologiciel : bon modèle, alimentation garantie, BitLocker suspendu, groupe pilote.",
    "Le démarrage PXE repose sur DHCP (adresse et nom du fichier) et TFTP (téléchargement du programme de démarrage)."
  ],
  glossaire: [
    { terme: "Micrologiciel", definition: "Logiciel stocké dans une mémoire flash de la carte mère (firmware), qui initialise le matériel et lance le démarrage." },
    { terme: "BIOS", definition: "Basic Input/Output System : micrologiciel historique des PC, 16 bits, qui démarre en exécutant le premier secteur du disque." },
    { terme: "UEFI", definition: "Unified Extensible Firmware Interface : norme de micrologiciel qui a remplacé le BIOS ; elle lance des fichiers .efi et gère GPT et le démarrage sécurisé." },
    { terme: "CSM", definition: "Compatibility Support Module : module d'émulation du BIOS hérité dans un micrologiciel UEFI, incompatible avec le démarrage sécurisé." },
    { terme: "POST", definition: "Power-On Self-Test : tests du matériel exécutés par le micrologiciel à la mise sous tension." },
    { terme: "MBR", definition: "Master Boot Record : premier secteur du disque contenant le code de démarrage et une table de 4 partitions, limitée à 2 Tio." },
    { terme: "GPT", definition: "GUID Partition Table : schéma de partitionnement de la norme UEFI, avec 128 partitions par défaut et une copie de secours de la table." },
    { terme: "ESP", definition: "EFI System Partition : partition FAT32 qui contient les chargeurs de démarrage .efi et, pour Windows, la base BCD." },
    { terme: "MSR", definition: "Microsoft Reserved Partition : petite partition réservée aux outils de gestion des disques de Windows sur un disque GPT." },
    { terme: "BCD", definition: "Boot Configuration Data : base de configuration du gestionnaire de démarrage de Windows, consultable avec bcdedit." },
    { terme: "GRUB", definition: "GRand Unified Bootloader : chargeur de démarrage de la plupart des distributions Linux." },
    { terme: "shim", definition: "Petit chargeur signé par Microsoft qui permet de démarrer GRUB et Linux avec le démarrage sécurisé actif." },
    { terme: "Secure Boot", definition: "Démarrage sécurisé : fonction de l'UEFI qui n'exécute que des chargeurs dont la signature est reconnue (bases db et dbx)." },
    { terme: "TPM", definition: "Trusted Platform Module : composant de sécurité qui protège des clés, mesure le démarrage dans ses registres PCR et scelle des secrets comme la clé BitLocker." },
    { terme: "PCR", definition: "Platform Configuration Register : registre du TPM qui accumule les empreintes des étapes du démarrage." },
    { terme: "PXE", definition: "Preboot eXecution Environment : démarrage par la carte réseau, au moyen de DHCP et TFTP." },
    { terme: "mbr2gpt", definition: "Outil de Microsoft qui convertit sans perte de données un disque système MBR en GPT." }
  ],
  videos: [
    { type: "recherche", titre: "BIOS UEFI différence explication français", detail: "Comprendre ce qui distingue le BIOS hérité de l'UEFI et le rôle du CSM." },
    { type: "recherche", titre: "MBR GPT différence partition explication", detail: "Visualiser la structure des deux tables de partitions et la limite des 2 To." },
    { type: "recherche", titre: "Secure Boot TPM 2.0 Windows 11 explication", detail: "Le fonctionnement du démarrage sécurisé, du TPM et leur lien avec BitLocker." },
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels en français sur BitLocker, mbr2gpt, le déploiement de Windows et le démarrage PXE." },
    { type: "recherche", titre: "processus de démarrage Linux UEFI GRUB systemd", detail: "Suivre étape par étape le démarrage d'une distribution Linux." }
  ]
});

COURSE.registerChapter({
  id: "m01-c04",
  objectifs: [
    "Expliquer le rôle d'un pilote et sa place entre le système d'exploitation et le matériel",
    "Diagnostiquer et corriger un périphérique en erreur avec le Gestionnaire de périphériques, pnputil et PowerShell sous Windows, lspci, lsusb et dmesg sous Linux",
    "Justifier l'exigence de signature des pilotes et reconnaître un blocage lié à la signature ou à l'intégrité de la mémoire",
    "Conduire un diagnostic matériel méthodique : symptômes, codes du POST, mémoire, disque, températures, outils constructeurs",
    "Dépanner un écran ou une imprimante locale (connexion, pilote, file d'attente)",
    "Préparer une demande de prise en charge sous garantie en protégeant les données de l'entreprise"
  ],
  prerequis: [
    "Chapitre m01-c01 : les composants d'un ordinateur et l'inventaire matériel par logiciel",
    "Chapitre m01-c02 : mémoire vive et stockage, dont les compteurs SMART",
    "Chapitre m01-c03 : la séquence de démarrage, le POST et le démarrage sécurisé"
  ],
  cours: `
<h2>Introduction : du « ça ne marche pas » au composant fautif</h2>
<p>Une bonne part des tickets d'un service informatique commence par une phrase vague : « mon écran reste noir », « l'imprimante ne veut plus », « l'ordinateur plante de temps en temps ». Derrière ces symptômes se cachent trois grandes familles de causes : un pilote absent, inadapté ou corrompu ; un composant matériel défaillant ; ou, plus souvent qu'on ne le croit, un simple problème de branchement ou de configuration. Le travail du technicien consiste à départager ces hypothèses avec méthode, sans remplacer des pièces au hasard ni réinstaller le système par réflexe.</p>
<p>Ce chapitre s'appuie sur les trois précédents : les composants (m01-c01), la mémoire et le stockage avec les compteurs SMART (m01-c02), la séquence de démarrage et le POST (m01-c03). Il présente d'abord les pilotes et les outils qui permettent de les gérer sous Windows et sous Linux, puis une méthode de diagnostic matériel applicable à tout poste, enfin les cas particuliers des écrans et des imprimantes locales, et la gestion des garanties. L'impression en réseau et les serveurs d'impression sont traités au chapitre m09-c06 ; la méthodologie générale de dépannage, au-delà du matériel, au chapitre m15-c01.</p>

<h2>1. Les pilotes de périphériques</h2>
<h3>Le rôle d'un pilote</h3>
<p>Un pilote (<em>driver</em>) est un logiciel qui permet au système d'exploitation de dialoguer avec un matériel précis. Le système ne sait pas, par lui-même, comment programmer les registres d'une carte réseau Intel, d'une puce graphique NVIDIA ou d'un contrôleur de stockage : il expose aux applications des interfaces génériques (« envoyer ce paquet », « afficher cette image », « lire ce bloc ») et délègue au pilote la traduction en commandes propres au matériel. Le pilote fonctionne en grande partie dans le noyau, avec les privilèges les plus élevés de la machine : un pilote défectueux peut donc provoquer un écran bleu sous Windows ou une erreur grave du noyau (<em>kernel panic</em>) sous Linux, et un pilote malveillant compromet tout le système.</p>
<figure class="schema">
  <svg viewBox="0 0 640 330" role="img" aria-label="Pile logicielle : application, système d'exploitation, pilote, micrologiciel du périphérique, matériel">
    <rect class="s-box" x="110" y="15" width="420" height="44" rx="8"/>
    <text class="s-text" x="320" y="42" text-anchor="middle">Application (traitement de texte, navigateur)</text>
    <rect class="s-box" x="110" y="78" width="420" height="44" rx="8"/>
    <text class="s-text" x="320" y="105" text-anchor="middle">Système d'exploitation (E/S, Plug-and-Play)</text>
    <rect class="s-accent" x="110" y="141" width="420" height="54" rx="8"/>
    <text class="s-title" x="320" y="164" text-anchor="middle">Pilote</text>
    <text class="s-small" x="320" y="183" text-anchor="middle">fichier .sys sous Windows, module du noyau sous Linux</text>
    <rect class="s-warm" x="110" y="214" width="420" height="44" rx="8"/>
    <text class="s-text" x="320" y="241" text-anchor="middle">Micrologiciel du périphérique (firmware)</text>
    <rect class="s-ok" x="110" y="277" width="420" height="44" rx="8"/>
    <text class="s-text" x="320" y="304" text-anchor="middle">Matériel (puce, contrôleur, moteur)</text>
    <path class="s-line-accent" d="M320 59 V78 M320 122 V141 M320 195 V214 M320 258 V277"/>
    <text class="s-small" x="560" y="110" text-anchor="start">mode</text>
    <text class="s-small" x="560" y="126" text-anchor="start">utilisateur</text>
    <text class="s-small" x="560" y="165" text-anchor="start">mode</text>
    <text class="s-small" x="560" y="181" text-anchor="start">noyau</text>
    <text class="s-small" x="20" y="241" text-anchor="start">dans le</text>
    <text class="s-small" x="20" y="257" text-anchor="start">périphérique</text>
  </svg>
  <figcaption>Le pilote traduit les demandes génériques du système en commandes propres au matériel. Il s'exécute dans le noyau ; le micrologiciel, lui, s'exécute dans le périphérique.</figcaption>
</figure>
<p>Ne confondez pas le pilote avec le <strong>micrologiciel</strong> (<em>firmware</em>) du périphérique : ce dernier est stocké et exécuté dans le périphérique lui-même (un SSD, une carte réseau, une station d'accueil, une imprimante). Les deux se mettent à jour séparément, et un défaut peut venir de l'un comme de l'autre. Sous Linux, de nombreux pilotes chargent au démarrage un micrologiciel fourni sous forme de fichier : c'est le rôle des paquets <code>firmware-*</code> de Debian (dans la section <code>non-free-firmware</code>, proposée par défaut par l'installateur depuis Debian 12).</p>

<h3>D'où viennent les pilotes</h3>
<ul>
  <li><strong>Les pilotes intégrés au système</strong> (<em>inbox drivers</em>) : Windows et le noyau Linux en contiennent des milliers. Les pilotes « de classe » gèrent toute une famille de périphériques qui respectent une norme : claviers et souris (HID), stockage de masse USB, webcams (UVC), contrôleurs de disques NVMe et AHCI. C'est pourquoi une clé USB fonctionne partout sans installation.</li>
  <li><strong>Windows Update</strong>, qui distribue les pilotes publiés par les constructeurs après validation par Microsoft. Pratique, mais la version proposée n'est pas toujours la plus récente ni celle que préconise le constructeur du poste.</li>
  <li><strong>Les outils et sites des constructeurs</strong> (Dell Command Update, HP Image Assistant, Lenovo System Update, déjà rencontrés pour les micrologiciels au chapitre m01-c03) : ils fournissent l'ensemble validé pour un modèle précis. C'est la source à privilégier pour un parc homogène.</li>
  <li><strong>Les fabricants de composants</strong> (Intel, AMD, NVIDIA, Realtek) : versions plus récentes, parfois plus génériques. Sur un portable, le pilote graphique adapté par le constructeur du portable est souvent plus sûr que la version générique du fabricant de la puce.</li>
</ul>
<p>Sous Windows, un pilote se présente comme un <strong>paquet</strong> : un fichier <code>.inf</code> qui décrit l'installation et la liste des matériels pris en charge, un ou plusieurs fichiers <code>.sys</code> (le code du pilote) et un catalogue <code>.cat</code> qui porte la signature. Windows copie les paquets dans un magasin de pilotes (<em>Driver Store</em>, dans <code>C:&#92;Windows&#92;System32&#92;DriverStore</code>) en les renommant <code>oem1.inf</code>, <code>oem2.inf</code> et ainsi de suite. Pour choisir le pilote d'un périphérique, il compare l'<strong>identifiant matériel</strong> que celui-ci annonce, par exemple <code>PCI&#92;VEN_8086&amp;DEV_15BC</code> (VEN : fabricant, ici Intel ; DEV : modèle), avec ceux déclarés dans les fichiers <code>.inf</code>, puis retient le pilote le mieux classé.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Face à un « périphérique inconnu », ouvrez ses propriétés, onglet Détails, propriété « Numéros d'identification du matériel ». Les valeurs VEN et DEV (ou VID et PID pour l'USB) identifient le fabricant et le modèle exacts, même quand Windows ne sait pas le nommer. C'est le moyen le plus fiable de trouver le bon pilote, en le cherchant ensuite sur le site du constructeur du poste.</p></div>

<h2>2. Gérer les pilotes sous Windows</h2>
<h3>Le Gestionnaire de périphériques</h3>
<p>Le Gestionnaire de périphériques (<code>devmgmt.msc</code>, ou clic droit sur le bouton Démarrer) présente tous les périphériques classés par catégorie. Un triangle jaune signale un périphérique en erreur, une flèche vers le bas un périphérique désactivé. Les propriétés d'un périphérique donnent, dans l'onglet Général, un <strong>code d'erreur</strong> qui oriente le diagnostic :</p>
<table>
  <thead><tr><th>Code</th><th>Signification</th><th>Piste</th></tr></thead>
  <tbody>
    <tr><td>Code 10</td><td>Le périphérique ne peut pas démarrer</td><td>Pilote inadapté ou matériel en défaut ; réinstaller le pilote du constructeur</td></tr>
    <tr><td>Code 22</td><td>Le périphérique est désactivé</td><td>Le réactiver (action volontaire ou stratégie de l'entreprise)</td></tr>
    <tr><td>Code 28</td><td>Les pilotes ne sont pas installés</td><td>Identifier le matériel par ses identifiants et installer le pilote</td></tr>
    <tr><td>Code 43</td><td>Windows a arrêté le périphérique car il a signalé des problèmes</td><td>Souvent matériel (carte graphique, périphérique USB, station d'accueil) ; tester sur un autre port ou un autre poste</td></tr>
    <tr><td>Code 45</td><td>Le périphérique n'est pas connecté</td><td>Périphérique débranché ; normal pour un matériel amovible</td></tr>
    <tr><td>Code 52</td><td>Windows ne peut pas vérifier la signature numérique du pilote</td><td>Pilote non signé ou signature refusée (section 3)</td></tr>
  </tbody>
</table>
<p>L'onglet Pilote offre les actions courantes : mettre à jour, désactiver, désinstaller et surtout <strong>Restaurer le pilote</strong> (<em>Roll Back Driver</em>), qui revient à la version précédente quand une mise à jour a introduit un problème. Le bouton n'est actif que si une version antérieure a été conservée.</p>

<h3>pnputil : les pilotes en ligne de commande</h3>
<p>L'utilitaire <code>pnputil</code>, présent dans Windows 10 et 11, gère le magasin de pilotes et les périphériques depuis une console ouverte en administrateur. Il fonctionne aussi bien dans l'invite de commandes que dans PowerShell, et se prête aux scripts et à l'administration à distance.</p>
<pre><code class="lang-powershell"># Périphériques en erreur
pnputil /enum-devices /problem

# Paquets de pilotes tiers présents dans le magasin (oemNN.inf)
pnputil /enum-drivers

# Pilotes candidats et pilote retenu pour les cartes graphiques
pnputil /enum-devices /class Display /drivers

# Ajouter et installer tous les pilotes d'un dossier (sous-dossiers compris)
pnputil /add-driver D:&#92;Pilotes&#92;*.inf /subdirs /install

# Exporter tous les pilotes tiers (avant une réinstallation, par exemple)
pnputil /export-driver * D:&#92;Sauvegarde-pilotes

# Supprimer un paquet du magasin et le désinstaller des périphériques qui l'utilisent
pnputil /delete-driver oem244.inf /uninstall

# Relancer la détection du matériel
pnputil /scan-devices</code></pre>
<p>Extrait réel de sortie (identifiant d'instance raccourci) de la commande qui liste les pilotes de la carte graphique. Notez le nom publié <code>oem244.inf</code>, le nom d'origine du fichier, la version, le signataire et le statut « Meilleur classement / Installé » :</p>
<pre class="terminal">PS C:&#92;&gt; pnputil /enum-devices /class Display /drivers
Utilitaire Plug-and-Play Microsoft

ID d'instance :                 PCI&#92;VEN_10DE&amp;DEV_2820&amp;SUBSYS_142E1462&amp;REV_A1&#92;4&amp;3b89e23&amp;0&amp;0008
Description de l'appareil :     NVIDIA GeForce RTX 4070 Laptop GPU
Nom de la classe :              Display
Nom du fabricant :              NVIDIA
Nom du pilote :                 oem244.inf
Pilotes correspondants :
    Nom du pilote:            oem244.inf
    Nom original:             nvmii.inf
    Nom du fournisseur:       NVIDIA
    Version du pilote:        11/07/2026 32.0.16.2124
    Nom du signataire:        Microsoft Windows Hardware Compatibility Publisher
    Statut du pilote:         Meilleur classement / Installé</pre>
<p>Sur un poste sans périphérique en erreur, <code>pnputil /enum-devices /problem</code> répond simplement « Aucun appareil n'a été trouvé sur le système. », avec un code de sortie 0 : un script qui veut détecter les pannes doit donc analyser le texte, ou mieux utiliser PowerShell.</p>

<h3>PowerShell pour l'inventaire et la détection</h3>
<p>Pour vérifier l'état de plusieurs postes ou produire un inventaire, PowerShell renvoie des objets que l'on peut filtrer et exporter (voir m04-c03) :</p>
<pre><code class="lang-powershell"># Périphériques présents dont l'état n'est pas OK (Error, Degraded, Unknown)
Get-PnpDevice -PresentOnly | Where-Object Status -ne 'OK' |
    Select-Object Status, Class, FriendlyName, InstanceId

# Code d'erreur du Gestionnaire de périphériques (0 = fonctionne correctement)
Get-CimInstance Win32_PnPEntity | Where-Object ConfigManagerErrorCode -ne 0 |
    Select-Object Name, ConfigManagerErrorCode

# Version, date et signataire des pilotes graphiques
Get-CimInstance Win32_PnPSignedDriver | Where-Object DeviceClass -eq 'DISPLAY' |
    Select-Object DeviceName, DriverVersion, DriverDate, Signer</code></pre>
<p>Ces commandes de lecture ne demandent pas de droits d'administration. La propriété <code>ConfigManagerErrorCode</code> contient le même numéro que le code affiché par le Gestionnaire de périphériques (10, 28, 43…).</p>

<div class="callout cas"><strong>Cas réel</strong><p>Sur le quai de chargement d'une plateforme logistique, une imprimante d'étiquettes thermique reliée en USB imprime soudain des étiquettes d'expédition décalées et tronquées, illisibles par les scanners du transporteur. Rien n'a été modifié, affirme l'équipe. L'historique de Windows Update révèle pourtant l'installation, la veille, d'un pilote plus récent proposé automatiquement, dont les paramètres par défaut de format d'étiquette diffèrent. La restauration du pilote précédent depuis le Gestionnaire de périphériques règle l'incident en dix minutes. Pour éviter la récidive sur ces postes critiques, le service informatique exclut les pilotes des mises à jour Windows par stratégie de groupe et déploie lui-même les versions validées. La leçon : un « rien n'a changé » se vérifie toujours dans l'historique des mises à jour.</p></div>

<h2>3. La signature des pilotes</h2>
<p>Parce qu'un pilote s'exécute dans le noyau, Windows exige qu'il soit <strong>signé</strong>. Sur les éditions 64 bits de Windows 10 et 11, le module d'intégrité du code (<em>Code Integrity</em>) refuse de charger un pilote en mode noyau dont la signature est absente ou invalide ; depuis Windows 10 version 1607, sur un poste où le démarrage sécurisé est actif, les nouveaux pilotes doivent en outre être signés par Microsoft, après passage par son portail (programme de compatibilité matérielle WHCP ou signature d'attestation). C'est le sens du signataire « Microsoft Windows Hardware Compatibility Publisher » vu dans la sortie de <code>pnputil</code>. Un pilote refusé apparaît avec le code 52.</p>
<p>Deux protections plus récentes s'ajoutent, qu'un technicien rencontre régulièrement :</p>
<ul>
  <li><strong>L'intégrité de la mémoire</strong> (<em>Memory Integrity</em>, ou HVCI), dans Sécurité Windows, Sécurité des appareils, Isolation du noyau. Elle fait vérifier les pilotes par une couche isolée grâce à la virtualisation ; elle est activée par défaut sur les installations neuves de Windows 11 sur matériel compatible. Un pilote ancien incompatible empêche son activation : Windows affiche alors la liste des pilotes en cause.</li>
  <li><strong>La liste de blocage des pilotes vulnérables</strong> de Microsoft, active par défaut sur Windows 11 depuis la version 22H2 : elle empêche le chargement de pilotes pourtant signés mais connus pour des failles exploitées par des attaquants.</li>
</ul>
<div class="callout warn"><strong>Piège fréquent</strong><p>Les tutoriels qui proposent de « désactiver la vérification de signature » (mode de test par <code>bcdedit /set testsigning on</code>, ou désactivation de l'intégrité de la mémoire) pour faire fonctionner un vieux scanner ou un logiciel douteux affaiblissent la sécurité du poste entier. Le mode de test est d'ailleurs refusé tant que le démarrage sécurisé est actif. En entreprise, la réponse est un pilote à jour du constructeur ou le remplacement du matériel, jamais l'affaiblissement des protections du noyau.</p></div>
<p>Sous Linux, la logique est comparable : quand le démarrage sécurisé est actif, les noyaux de Debian et d'Ubuntu n'acceptent que des modules signés. Un module compilé localement, par exemple le pilote propriétaire NVIDIA reconstruit par DKMS, doit être signé avec une clé enregistrée dans la liste MOK, comme vu au chapitre m01-c03.</p>

<h2>4. Les pilotes et le matériel sous Linux</h2>
<p>Sous Linux, la plupart des pilotes font partie du noyau et se chargent automatiquement sous forme de <strong>modules</strong> quand le matériel est détecté. Le technicien vérifie donc surtout trois choses : le matériel est-il vu, quel module le prend en charge, et le noyau signale-t-il des erreurs.</p>
<pre><code class="lang-bash">lspci -k                     # périphériques PCIe avec le pilote utilisé (Kernel driver in use)
lspci -nn                    # identifiants [fabricant:modèle], l'équivalent de VEN et DEV
lsusb                        # périphériques USB avec leurs identifiants VID:PID
lsmod                        # modules chargés
modinfo e1000e               # description, version et paramètres d'un module
sudo dmesg -T --level=err,warn   # messages d'erreur et d'avertissement du noyau, horodatés
journalctl -k -b             # messages du noyau depuis le dernier démarrage (droits requis selon le groupe)
sudo dmesg -w                # suivre en direct : branchez un périphérique et observez</code></pre>
<p>Sur Debian et Ubuntu, la lecture de <code>dmesg</code> est réservée à l'administrateur (paramètre du noyau <code>kernel.dmesg_restrict</code>) : sans <code>sudo</code>, la commande renvoie une erreur de permission. Exemple représentatif de sortie de <code>lspci -k</code> pour une carte réseau intégrée :</p>
<pre class="terminal">$ lspci -k -s 00:1f.6
00:1f.6 Ethernet controller: Intel Corporation Ethernet Connection (17) I219-LM (rev 11)
	Subsystem: Dell Device 0c06
	Kernel driver in use: e1000e
	Kernel modules: e1000e</pre>
<p>Si la ligne <code>Kernel driver in use</code> est absente, aucun pilote ne gère le matériel : il faut chercher le module ou le micrologiciel manquant. Les messages du noyau le disent souvent explicitement, par exemple une ligne indiquant qu'un fichier de micrologiciel n'a pas pu être chargé (<em>failed to load firmware</em>) : l'installation du paquet <code>firmware-*</code> correspondant (par exemple <code>firmware-realtek</code> ou <code>firmware-iwlwifi</code>) règle alors le problème. Exemple représentatif d'un disque qui commence à défaillir, tel qu'il apparaît dans les messages du noyau :</p>
<pre class="terminal">$ sudo dmesg -T --level=err,warn | tail -n 3
[jeu. 19 nov. 2026 09:14:02] ata2.00: failed command: READ FPDMA QUEUED
[jeu. 19 nov. 2026 09:14:02] ata2.00: error: { UNC }
[jeu. 19 nov. 2026 09:14:03] I/O error, dev sda, sector 312581808 op 0x0:(READ) flags 0x0 phys_seg 1 prio class 0</pre>
<p>Le mot <code>UNC</code> (<em>uncorrectable</em>) et les erreurs d'entrée/sortie sur <code>sda</code> désignent un secteur illisible : ce disque doit être sauvegardé et contrôlé sans attendre (section 6). La gestion des disques sous Linux est approfondie au chapitre m03-c05.</p>

<h2>5. Une méthode de diagnostic matériel</h2>
<p>Le diagnostic matériel obéit à une règle simple : <strong>on ne change qu'une chose à la fois, et l'on part du plus probable et du moins coûteux</strong>. Remplacer d'un coup la mémoire, l'alimentation et la carte mère peut faire disparaître la panne, mais sans savoir quelle pièce était défectueuse.</p>
<figure class="schema">
  <svg viewBox="0 0 640 250" role="img" aria-label="Méthode de diagnostic en cinq étapes : recueillir, reproduire, isoler, corriger, vérifier et documenter">
    <rect class="s-box" x="10" y="30" width="112" height="78" rx="8"/>
    <text class="s-title" x="66" y="58" text-anchor="middle">Recueillir</text>
    <text class="s-small" x="66" y="80" text-anchor="middle">symptômes,</text>
    <text class="s-small" x="66" y="96" text-anchor="middle">historique</text>
    <rect class="s-box" x="136" y="30" width="112" height="78" rx="8"/>
    <text class="s-title" x="192" y="58" text-anchor="middle">Reproduire</text>
    <text class="s-small" x="192" y="80" text-anchor="middle">quand, comment,</text>
    <text class="s-small" x="192" y="96" text-anchor="middle">à quel rythme</text>
    <rect class="s-accent" x="262" y="30" width="112" height="78" rx="8"/>
    <text class="s-title" x="318" y="58" text-anchor="middle">Isoler</text>
    <text class="s-small" x="318" y="80" text-anchor="middle">tests, échange</text>
    <text class="s-small" x="318" y="96" text-anchor="middle">pièce par pièce</text>
    <rect class="s-warm" x="388" y="30" width="112" height="78" rx="8"/>
    <text class="s-title" x="444" y="58" text-anchor="middle">Corriger</text>
    <text class="s-small" x="444" y="80" text-anchor="middle">pilote, pièce,</text>
    <text class="s-small" x="444" y="96" text-anchor="middle">garantie</text>
    <rect class="s-ok" x="514" y="30" width="116" height="78" rx="8"/>
    <text class="s-title" x="572" y="58" text-anchor="middle">Vérifier</text>
    <text class="s-small" x="572" y="80" text-anchor="middle">puis documenter</text>
    <text class="s-small" x="572" y="96" text-anchor="middle">dans le ticket</text>
    <path class="s-line-accent" d="M122 69 H136 M248 69 H262 M374 69 H388 M500 69 H514"/>
    <path class="s-line" d="M318 108 V150 H66 V108"/>
    <text class="s-small" x="192" y="170" text-anchor="middle">hypothèse infirmée : on revient aux symptômes</text>
    <rect class="s-box" x="60" y="195" width="520" height="40" rx="8"/>
    <text class="s-text" x="320" y="220" text-anchor="middle">Avant toute manipulation risquée : sauvegarder les données</text>
  </svg>
  <figcaption>Une démarche en cinq temps. L'étape d'isolement procède par hypothèses successives ; une hypothèse infirmée renvoie à l'analyse des symptômes.</figcaption>
</figure>
<h3>Recueillir et reproduire</h3>
<p>Interrogez l'utilisateur avec des questions précises : depuis quand, à quel moment (au démarrage, sous charge, après la mise en veille), avec quel message exact, après quel changement (déménagement de bureau, mise à jour, ajout d'un périphérique). Consultez ensuite les traces du système : sous Windows, l'Observateur d'événements (journal Système), les écrans bleus consignés et les erreurs matérielles signalées par le processeur sous la source <code>Microsoft-Windows-WHEA-Logger</code> ; sous Linux, <code>dmesg</code> et <code>journalctl</code>. Un symptôme qui se reproduit à volonté est à moitié diagnostiqué ; un symptôme intermittent impose de noter précisément chaque occurrence.</p>
<pre><code class="lang-powershell"># Les 20 dernières erreurs matérielles signalées (processeur, mémoire, bus PCIe)
Get-WinEvent -FilterHashtable @{ LogName = 'System'; ProviderName = 'Microsoft-Windows-WHEA-Logger' } -MaxEvents 20 |
    Select-Object TimeCreated, Id, Message</code></pre>
<p>Si aucun événement ne correspond, cette commande ne renvoie pas une liste vide mais une erreur indiquant qu'aucun événement ne correspond aux critères : c'est une bonne nouvelle, pas un dysfonctionnement de la commande.</p>

<h3>Les pannes au démarrage : bips, voyants et codes</h3>
<p>Quand la machine s'allume mais n'affiche rien, le POST (m01-c03) a souvent échoué. Le micrologiciel signale alors le composant en cause par un moyen propre à chaque constructeur :</p>
<ul>
  <li><strong>une suite de bips</strong>, si un haut-parleur est présent sur la carte mère (de plus en plus rare) : leur signification dépend de l'éditeur du micrologiciel (AMI, Phoenix) et du constructeur ;</li>
  <li><strong>des voyants de diagnostic</strong> sur les cartes mères grand public : quatre petites diodes marquées CPU, DRAM, VGA et BOOT, dont celle qui reste allumée indique l'étape bloquante ; les cartes haut de gamme affichent un code hexadécimal à deux chiffres ;</li>
  <li><strong>un clignotement codé du voyant d'alimentation</strong> chez Dell, HP et Lenovo : par exemple une alternance de clignotements orange et blancs dont le nombre désigne la mémoire, la carte mère ou le micrologiciel.</li>
</ul>
<div class="callout warn"><strong>Piège fréquent</strong><p>Il n'existe pas de tableau universel des bips ni des clignotements. Trois bips n'ont pas le même sens sur deux cartes mères différentes, et les codes d'un même constructeur changent d'une génération à l'autre. Cherchez toujours la signification dans le manuel de maintenance du modèle exact, retrouvé grâce à son numéro de série.</p></div>
<p>Sans code exploitable, la méthode classique est la <strong>configuration minimale</strong> : poste débranché, on ne laisse que le processeur, une seule barrette mémoire dans l'emplacement recommandé par le manuel, la puce graphique intégrée et l'alimentation, sans disque ni carte d'extension. Si la machine passe le POST, on rajoute les éléments un par un jusqu'à faire réapparaître la panne. Si elle ne passe toujours pas, on teste l'autre barrette, puis une alimentation connue pour fonctionner. N'oubliez pas les causes triviales : barrette mal enfoncée après un transport, connecteur EPS du processeur oublié, écran branché sur la mauvaise sortie (m01-c01), pile CMOS épuisée.</p>

<h3>Tester la mémoire vive</h3>
<p>Une mémoire défectueuse provoque des symptômes trompeurs : écrans bleus aux codes variés (<code>MEMORY_MANAGEMENT</code>, <code>PAGE_FAULT_IN_NONPAGED_AREA</code>, <code>IRQL_NOT_LESS_OR_EQUAL</code>), fichiers corrompus, plantages aléatoires d'applications. Deux outils sont à connaître :</p>
<ul>
  <li><strong>L'outil de diagnostic de la mémoire Windows</strong> (<code>mdsched.exe</code>) : il redémarre le poste et teste la mémoire avant le chargement de Windows. Le résultat s'affiche à l'ouverture de session suivante et se retrouve dans l'Observateur d'événements, journal Système, source <code>Microsoft-Windows-MemoryDiagnostics-Results</code>. Pratique, mais ses tests sont limités : un résultat négatif ne disculpe pas formellement la mémoire.</li>
  <li><strong>MemTest86</strong> (édité par PassMark, version gratuite disponible) et <strong>Memtest86+</strong> (logiciel libre, un projet distinct malgré la ressemblance des noms) : ils démarrent depuis une clé USB, hors de tout système, et enchaînent des motifs de test bien plus exigeants. MemTest86 est signé et démarre avec le démarrage sécurisé actif ; pour Memtest86+, selon la version et la manière dont elle est distribuée, il peut être nécessaire de désactiver temporairement le démarrage sécurisé, à réactiver après le test.</li>
</ul>
<p>Laissez tourner le test plusieurs passes complètes, idéalement une nuit : certaines erreurs n'apparaissent qu'à chaud. <strong>Une seule erreur suffit à condamner la configuration.</strong> Il reste alors à isoler la barrette fautive en testant chacune seule, dans le même emplacement, car l'erreur peut aussi venir d'un emplacement de la carte mère ou d'un profil de surcadencement mémoire (XMP ou EXPO) activé dans le micrologiciel : sur un poste professionnel, ces profils restent désactivés.</p>

<div class="callout cas"><strong>Cas réel</strong><p>Au siège de Transports Durand, le poste <code>PC-SIE-027</code> du service Comptabilité affiche depuis trois semaines un écran bleu tous les deux ou trois jours, chaque fois avec un code différent. Une réinstallation du logiciel de comptabilité, puis de Windows, n'y a rien changé. Le technicien consulte les journaux : les codes d'arrêt varient, aucune erreur de disque, aucun pilote récent. L'outil de diagnostic de la mémoire Windows ne trouve rien. Il démarre alors MemTest86 sur une clé USB en fin de journée : le lendemain matin, l'écran affiche une quarantaine d'erreurs, toutes à la même plage d'adresses. Testée seule, la barrette du deuxième emplacement reproduit les erreurs ; l'autre passe quatre cycles sans faute. La barrette est remplacée sous garantie par le constructeur du poste, et le ticket documente la démarche. La leçon : des écrans bleus aux codes variés orientent vers la mémoire, et l'outil intégré de Windows ne suffit pas à l'innocenter.</p></div>

<h2>6. Disques, températures et outils constructeurs</h2>
<h3>Diagnostiquer un disque suspect</h3>
<p>Les compteurs SMART et leur interprétation ont été présentés au chapitre m01-c02. La méthode face à un disque suspect (lenteurs, blocages de quelques secondes, bruits de cliquetis, erreurs d'entrée/sortie dans les journaux) tient en quatre temps :</p>
<ol>
  <li><strong>Sauvegarder d'abord.</strong> Un disque dur qui commence à défaillir peut mourir pendant un test de surface. Si les données ne sont pas déjà sauvegardées ailleurs, copiez en priorité les fichiers importants, ou réalisez une image du disque.</li>
  <li><strong>Lire les compteurs</strong> : réallocations (5), secteurs en attente (197), secteurs non corrigibles (198) pour un disque SATA ; avertissement critique, usure et erreurs d'intégrité pour un SSD NVMe. Notez les valeurs pour pouvoir constater leur évolution.</li>
  <li><strong>Lancer un autotest</strong> : court (quelques minutes), puis long (plusieurs heures pour un disque dur de grande capacité). L'autotest est exécuté par le disque lui-même ; on consulte le résultat après coup.</li>
  <li><strong>Décider</strong> : un compteur 197 non nul, un autotest en échec ou un nombre de réallocations qui augmente justifient le remplacement, même si le verdict global reste « PASSED ».</li>
</ol>
<pre><code class="lang-bash">sudo smartctl -t short /dev/sda      # autotest court, exécuté par le disque
sudo smartctl -t long /dev/sda       # autotest long (durée estimée affichée)
sudo smartctl -l selftest /dev/sda   # résultats des autotests
sudo smartctl -t short /dev/nvme0    # autotest d'un SSD NVMe, s'il le prend en charge</code></pre>
<p>Sous Windows, les outils des fabricants de disques (Seagate SeaTools, Western Digital Dashboard, Samsung Magician, Crucial Storage Executive) lancent les mêmes autotests et affichent les compteurs ; les diagnostics des constructeurs de postes les intègrent aussi. Ne confondez pas ces tests matériels avec <code>chkdsk</code>, qui vérifie la cohérence du système de fichiers et non l'état physique du disque (voir m02-c05).</p>

<div class="callout cas"><strong>Cas réel</strong><p>À l'agence de Grenoble, l'utilisatrice du poste <code>PC-GRE-008</code> signale des gels de plusieurs secondes à l'ouverture des fichiers, de plus en plus fréquents. Ce poste ancien a conservé un disque dur mécanique. Le technicien, en prise de main à distance, lit les compteurs SMART : verdict global « OK », mais 24 secteurs en attente de réallocation (197), contre 0 lors de l'inventaire du trimestre précédent. Il fait aussitôt copier le dossier local de l'utilisatrice vers son espace sur le serveur de fichiers, puis programme le remplacement du disque par un SSD et la réinstallation du poste. L'autotest long, lancé ensuite par curiosité, échoue à 60 % de sa progression. Sans la lecture des compteurs, la panne serait survenue quelques semaines plus tard, avec perte des données locales.</p></div>

<h3>Surveiller les températures</h3>
<p>La surchauffe produit des symptômes caractéristiques : ralentissements sous charge (étranglement thermique, m01-c01), arrêts brutaux pendant un calcul ou une visioconférence, ventilateur constamment à plein régime. Repères utiles, à confirmer dans la fiche du composant :</p>
<table>
  <thead><tr><th>Composant</th><th>Fonctionnement normal</th><th>Signal d'alerte</th></tr></thead>
  <tbody>
    <tr><td>Processeur de poste ou de portable</td><td>40 à 85 °C selon la charge</td><td>Plafonnement à la température maximale (souvent 95 à 105 °C) et baisse de fréquence</td></tr>
    <tr><td>Disque dur mécanique</td><td>30 à 45 °C</td><td>Au-delà de 50 à 55 °C de façon prolongée</td></tr>
    <tr><td>SSD NVMe</td><td>35 à 65 °C</td><td>Au-delà de 70 à 80 °C, le SSD réduit lui-même son débit</td></tr>
  </tbody>
</table>
<p>Sous Linux, le paquet <code>lm-sensors</code> fournit la commande <code>sensors</code> ; <code>smartctl</code> donne la température des disques. Sous Windows, il n'existe pas d'outil intégré fiable pour la température du processeur : on utilise les outils des constructeurs ou un utilitaire spécialisé, en vérifiant que sa licence autorise l'usage professionnel. Les remèdes sont presque toujours mécaniques : dépoussiérage, ventilateur bloqué, pâte thermique sèche, portable posé sur une surface molle qui obstrue les entrées d'air.</p>

<h3>Les diagnostics des constructeurs</h3>
<p>Les constructeurs de postes intègrent des tests matériels complets, accessibles même quand Windows ne démarre plus : Dell propose un diagnostic avant démarrage (menu de démarrage ponctuel par la touche F12, puis Diagnostics), HP fournit HP PC Hardware Diagnostics UEFI (touche F2 au démarrage sur la plupart des modèles), Lenovo propose Lenovo Diagnostics. Ces outils testent mémoire, disque, carte mère, batterie et ventilateurs, et produisent un <strong>code de validation</strong> ou un identifiant d'échec. Retenez ce point : le support du constructeur le demande presque toujours avant d'accepter une intervention sous garantie. Le lancer en premier fait gagner du temps et évite des échanges inutiles.</p>

<h2>7. Les écrans</h2>
<p>Les problèmes d'affichage sont parmi les plus fréquents, et la plupart se résolvent sans pièce. Suivez la chaîne du signal, de la source à l'écran :</p>
<ul>
  <li><strong>Alimentation et source</strong> : l'écran est-il allumé, le voyant indique-t-il une veille ? Le menu de l'écran est-il sur la bonne entrée (HDMI 1, DisplayPort, USB-C) ? Beaucoup d'écrans ne basculent pas automatiquement.</li>
  <li><strong>Câble et sortie</strong> : câble bien enfoncé, sortie de la carte graphique dédiée plutôt que celle de la carte mère (m01-c01), câble de remplacement pour comparer. Un câble trop ancien pour la définition demandée provoque scintillements et écrans noirs intermittents.</li>
  <li><strong>Station d'accueil</strong> : une station USB-C ou Thunderbolt possède son propre micrologiciel et, pour les modèles utilisant la technologie DisplayLink, son propre pilote. Avant d'incriminer l'écran, branchez-le directement sur le portable.</li>
  <li><strong>Paramètres d'affichage</strong> : définition native de l'écran (une définition différente donne une image floue), mise à l'échelle, fréquence de rafraîchissement, mode d'affichage multiple (dupliquer ou étendre, raccourci <kbd>Windows</kbd> + <kbd>P</kbd>).</li>
  <li><strong>Pilote graphique</strong> : une définition bloquée en 1024 × 768 ou l'impossibilité de détecter un second écran trahissent souvent le pilote générique « Carte graphique de base Microsoft ». Installez le pilote du constructeur.</li>
</ul>
<p>Restent les défauts matériels : pixels morts, bandes de couleur, rétroéclairage qui faiblit ou s'éteint. Pour les pixels défectueux, chaque constructeur publie une politique qui fixe le nombre de pixels tolérés avant remplacement sous garantie ; consultez-la avant d'ouvrir une demande. Un écran ne s'ouvre jamais : comme une alimentation, il contient des éléments dangereux (m01-c01).</p>

<h2>8. Les imprimantes locales</h2>
<p>Une imprimante locale est reliée directement au poste, presque toujours en USB. C'est le cas fréquent des imprimantes d'étiquettes, des imprimantes de tickets et des petites imprimantes de bureau individuelles. L'impression partagée en réseau, les serveurs d'impression et le déploiement des imprimantes par stratégie de groupe sont traités au chapitre m09-c06.</p>
<h3>Les types de pilotes d'impression</h3>
<ul>
  <li><strong>Le pilote du constructeur</strong> : il donne accès à toutes les fonctions (bacs, recto verso, formats d'étiquettes, réglages de densité). Indispensable pour les imprimantes spécialisées comme les imprimantes thermiques d'étiquettes.</li>
  <li><strong>Le pilote universel</strong> d'un constructeur : un seul pilote pour toute une gamme, apprécié pour standardiser un parc.</li>
  <li><strong>Le pilote de classe IPP</strong> intégré à Windows (norme Mopria) : il fonctionne sans installation avec les imprimantes compatibles, y compris en USB pour celles qui gèrent l'IPP sur USB. Microsoft a engagé la fin progressive de la distribution des pilotes d'impression tiers par Windows Update au profit de ce pilote de classe et d'un mode d'impression protégé : vérifiez la compatibilité IPP lors de l'achat de nouvelles imprimantes.</li>
</ul>
<div class="callout info"><strong>À savoir</strong><p>Depuis les correctifs de 2021 contre la vulnérabilité du spouleur d'impression baptisée PrintNightmare, Windows réserve par défaut l'installation des pilotes d'impression aux administrateurs. Un utilisateur standard qui branche une imprimante dont le pilote n'est pas déjà présent sur le poste ne pourra pas l'installer seul : le technicien déploie le pilote au préalable (avec <code>pnputil /add-driver</code> ou l'outil de gestion du parc).</p></div>
<h3>La file d'attente et le spouleur</h3>
<p>Les documents à imprimer passent par le <strong>spouleur d'impression</strong> (<em>Print Spooler</em>, service <code>Spooler</code>), qui les stocke dans une file d'attente avant de les envoyer à l'imprimante. Un document corrompu bloque toute la file : les impressions suivantes s'accumulent et rien ne sort. La procédure de déblocage, dans une console PowerShell ouverte en administrateur :</p>
<pre><code class="lang-powershell">Get-Printer | Select-Object Name, DriverName, PortName, PrinterStatus
Get-PrintJob -PrinterName 'Etiquettes-Quai1'      # documents en attente sur une imprimante

# Purger toutes les files : arrêter le spouleur, vider le dossier, redémarrer
Stop-Service -Name Spooler
Remove-Item -Path "$env:SystemRoot&#92;System32&#92;spool&#92;PRINTERS&#92;*" -Force
Start-Service -Name Spooler</code></pre>
<p>Attention, la purge supprime les documents en attente de <strong>tous</strong> les utilisateurs du poste ; prévenez-les. Sous Linux, l'impression repose sur CUPS : <code>lpstat -p</code> affiche l'état des imprimantes, <code>lpstat -o</code> les travaux en attente et <code>cancel -a</code> les supprime.</p>
<p>Les autres causes classiques d'une imprimante locale muette sont physiques ou triviales : bourrage, capot ouvert, consommable vide, rouleau d'étiquettes mal engagé, câble USB débranché, ou travail envoyé vers une autre imprimante définie par défaut (option « Laisser Windows gérer mon imprimante par défaut »).</p>

<h2>9. Garanties, retours et traçabilité</h2>
<p>Une pièce défectueuse sur un matériel encore garanti ne s'achète pas : elle se fait remplacer. Encore faut-il connaître les garanties et respecter la procédure du constructeur.</p>
<h3>Les garanties applicables</h3>
<ul>
  <li><strong>La garantie commerciale du constructeur</strong> : c'est elle qui joue en pratique pour une entreprise. Les gammes professionnelles sont livrées avec une garantie d'un à trois ans, extensible à cinq ans par contrat, avec un niveau de service défini : retour atelier, intervention sur site le jour ouvré suivant (<em>Next Business Day</em>), ou dans les quatre heures pour les serveurs critiques.</li>
  <li><strong>Les garanties légales</strong> : la garantie légale de conformité du Code de la consommation protège les consommateurs, pas une entreprise qui achète pour son activité professionnelle. La garantie contre les vices cachés du Code civil s'applique en revanche à tout acheteur, mais sa mise en œuvre est lourde. Pour une PME, la garantie contractuelle et son niveau de service sont donc les éléments à vérifier à l'achat ; en cas de doute juridique, le service achats ou le conseil de l'entreprise tranche.</li>
</ul>
<h3>La procédure de retour</h3>
<ol>
  <li>Vérifier la garantie à partir du <strong>numéro de série</strong> (<em>service tag</em> chez Dell), lu sur l'étiquette ou par <code>Get-CimInstance Win32_BIOS</code> (m01-c01).</li>
  <li>Réaliser le diagnostic du constructeur et conserver son code de résultat, ainsi que les éléments de votre propre diagnostic (compteurs SMART, résultats de MemTest86, photo d'un code de voyant).</li>
  <li>Ouvrir la demande (par téléphone ou sur le portail du constructeur), qui reçoit un numéro de retour (RMA, <em>Return Merchandise Authorization</em>) ou déclenche l'envoi d'un technicien ou d'une pièce.</li>
  <li>Renvoyer la pièce défectueuse dans l'emballage fourni, avec le numéro de retour, dans le délai imparti : sans retour, la pièce de remplacement est facturée.</li>
  <li>Tracer l'opération dans le ticket et dans l'inventaire du parc : pièce remplacée, numéros de série ancien et nouveau, date.</li>
</ol>
<div class="callout warn"><strong>Piège fréquent</strong><p>Un disque renvoyé au constructeur contient les données de l'entreprise, parfois des données personnelles protégées par le RGPD. Si le disque fonctionne encore, effacez-le de manière sécurisée avant l'envoi ; s'il est en panne, l'effacement est impossible. Les constructeurs proposent pour cela une option de conservation du disque défectueux (<em>keep your hard drive</em>, ou rétention des supports) : le disque de remplacement est fourni sans retour de l'ancien, que l'entreprise détruit elle-même avec un certificat. Prévoyez cette option dès l'achat pour les postes sensibles et pour les serveurs. Le chiffrement systématique des disques (BitLocker, voir m13-c02) réduit fortement ce risque.</p></div>

<h2>Conclusion</h2>
<p>Le pilote est le maillon logiciel entre le système et le matériel : il se choisit à la bonne source, se vérifie avec le Gestionnaire de périphériques, <code>pnputil</code> et PowerShell sous Windows, <code>lspci -k</code>, <code>lsusb</code> et <code>dmesg</code> sous Linux, et doit être signé pour être accepté par le noyau. Face à une panne, le technicien procède avec méthode : recueillir les symptômes, reproduire, isoler en ne changeant qu'un élément à la fois, corriger, vérifier et documenter. Les outils sont connus : codes du POST lus dans le manuel du modèle, MemTest86 pour la mémoire, compteurs et autotests SMART pour les disques, capteurs de température, diagnostics des constructeurs. Enfin, la garantie se prépare : numéro de série, code de diagnostic et protection des données avant tout retour. Le chapitre suivant (m01-c05) passe des postes aux serveurs : redondance des composants, cartes de gestion à distance, RAID et salle serveur.</p>
`,
  resume: [
    "Un pilote traduit les demandes génériques du système en commandes propres au matériel ; il s'exécute dans le noyau, tandis que le micrologiciel s'exécute dans le périphérique.",
    "Windows choisit un pilote en comparant l'identifiant matériel (VEN/DEV, VID/PID) aux fichiers .inf ; ces identifiants permettent aussi de retrouver un périphérique inconnu.",
    "Le Gestionnaire de périphériques donne un code d'erreur (10, 28, 43, 52) et permet de restaurer le pilote précédent ; pnputil et Get-PnpDevice font de même en ligne de commande.",
    "Windows 64 bits refuse les pilotes noyau non signés ; l'intégrité de la mémoire et la liste de blocage des pilotes vulnérables renforcent ce contrôle : on ne les désactive pas pour un vieux matériel.",
    "Sous Linux, lspci -k montre le module qui gère un matériel, lsusb les périphériques USB, sudo dmesg les erreurs du noyau ; un micrologiciel manquant s'installe avec un paquet firmware-*.",
    "Diagnostic matériel : recueillir, reproduire, isoler en ne changeant qu'une chose à la fois, corriger, vérifier et documenter ; sauvegarder avant toute manipulation risquée.",
    "Les bips et voyants de diagnostic sont propres à chaque constructeur : leur sens se lit dans le manuel du modèle.",
    "La mémoire se teste à fond avec MemTest86 ou Memtest86+ sur plusieurs passes ; une seule erreur condamne la configuration ; l'outil Windows mdsched est un premier filtre.",
    "Un disque suspect : sauvegarder, lire les compteurs SMART, lancer les autotests, remplacer si le compteur 197 est non nul ou si l'autotest échoue ; chkdsk ne teste pas le matériel.",
    "Un spouleur bloqué se débloque en arrêtant le service Spooler, en vidant le dossier spool PRINTERS puis en le redémarrant ; l'installation de pilotes d'impression est réservée aux administrateurs.",
    "Pour une entreprise, c'est la garantie commerciale du constructeur qui s'applique ; le code de diagnostic du constructeur et le numéro de série accélèrent le retour, et l'option de conservation du disque protège les données."
  ],
  glossaire: [
    { terme: "Pilote", definition: "Logiciel, généralement exécuté dans le noyau, qui permet au système d'exploitation de commander un matériel précis." },
    { terme: "Micrologiciel (firmware)", definition: "Logiciel stocké et exécuté dans un périphérique (SSD, carte réseau, imprimante, station d'accueil), mis à jour indépendamment du pilote." },
    { terme: "Pilote de classe", definition: "Pilote générique qui gère tous les périphériques respectant une norme (HID, stockage de masse USB, UVC, IPP)." },
    { terme: "Fichier .inf", definition: "Fichier de description d'un paquet de pilote Windows : matériels pris en charge et instructions d'installation." },
    { terme: "Magasin de pilotes", definition: "Dossier protégé de Windows (Driver Store) où sont stockés les paquets de pilotes, renommés oemNN.inf." },
    { terme: "Identifiant matériel", definition: "Chaîne annoncée par un périphérique (VEN/DEV pour le PCIe, VID/PID pour l'USB) qui identifie son fabricant et son modèle." },
    { terme: "pnputil", definition: "Utilitaire Windows en ligne de commande qui gère le magasin de pilotes et liste les périphériques." },
    { terme: "Code 43", definition: "Code d'erreur du Gestionnaire de périphériques : Windows a arrêté le périphérique car il a signalé des problèmes, souvent d'origine matérielle." },
    { terme: "Intégrité de la mémoire (HVCI)", definition: "Protection de Windows qui vérifie les pilotes dans un environnement isolé par virtualisation ; incompatible avec certains pilotes anciens." },
    { terme: "Module du noyau", definition: "Pilote ou extension chargeable dynamiquement dans le noyau Linux (lsmod, modinfo)." },
    { terme: "dmesg", definition: "Commande Linux qui affiche la mémoire tampon des messages du noyau, réservée à l'administrateur sur Debian et Ubuntu." },
    { terme: "WHEA", definition: "Windows Hardware Error Architecture : mécanisme qui consigne dans le journal Système les erreurs matérielles signalées par le processeur, la mémoire ou le bus PCIe." },
    { terme: "MemTest86", definition: "Logiciel de test approfondi de la mémoire vive, démarré depuis une clé USB hors de tout système ; Memtest86+ est un projet libre distinct." },
    { terme: "Autotest SMART", definition: "Test exécuté par le disque lui-même, court ou long, dont le résultat se consulte après coup (smartctl -l selftest)." },
    { terme: "Spouleur d'impression", definition: "Service (Spooler) qui stocke les documents à imprimer dans une file d'attente avant de les envoyer à l'imprimante." },
    { terme: "RMA", definition: "Return Merchandise Authorization : numéro de retour attribué par le constructeur pour l'échange d'une pièce sous garantie." },
    { terme: "Next Business Day", definition: "Niveau de service de garantie : intervention ou livraison de la pièce le jour ouvré suivant le diagnostic." }
  ],
  videos: [
    { type: "recherche", titre: "gestionnaire de périphériques pilote code 43 résoudre Windows 11", detail: "Voir le Gestionnaire de périphériques, la restauration de pilote et les codes d'erreur en situation." },
    { type: "recherche", titre: "pnputil commandes exporter installer pilotes", detail: "Démonstrations de pnputil pour sauvegarder et déployer des pilotes." },
    { type: "recherche", titre: "MemTest86 tester sa RAM clé USB tutoriel", detail: "Préparer la clé, lancer le test et interpréter les erreurs." },
    { type: "recherche", titre: "PC ne démarre pas diagnostic voyants carte mère configuration minimale", detail: "La méthode de la configuration minimale et la lecture des voyants de diagnostic." },
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels francophones d'administration Windows et Linux : rechercher pilotes, spouleur d'impression et smartctl." }
  ]
});

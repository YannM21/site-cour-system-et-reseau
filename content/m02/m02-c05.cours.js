COURSE.registerChapter({
  id: "m02-c05",
  objectifs: [
    "Situer une panne de démarrage dans la séquence de démarrage de Windows et choisir l'outil adapté de l'environnement de récupération (WinRE)",
    "Démarrer en mode sans échec, reconstruire les fichiers de démarrage avec bcdboot et déverrouiller un volume BitLocker avec sa clé de récupération",
    "Exploiter un écran d'arrêt : relever le code d'arrêt, retrouver l'événement BugCheck et les fichiers de vidage, distinguer une cause logicielle d'une cause matérielle",
    "Réparer un profil utilisateur temporaire en intervenant sur la clé ProfileList ou en recréant proprement le profil",
    "Conduire le diagnostic d'une lenteur avec méthode et identifier ses causes les plus fréquentes",
    "Revenir en arrière sur un pilote ou une mise à jour problématique, et choisir entre réparation, réinitialisation et réinstallation"
  ],
  prerequis: [
    "Chapitre m02-c03 : Gestionnaire des tâches, Moniteur de ressources, Observateur d'événements, msconfig",
    "Chapitre m02-c04 : registre, mises à jour, DISM, sfc et points de restauration",
    "Chapitre m01-c03 : séquence de démarrage UEFI, partitions GPT",
    "Une VM Windows 11 d'évaluation avec un instantané récent, pour pouvoir casser et réparer sans risque"
  ],
  cours: `
<h2>Introduction : le dépannage, cœur du métier de support</h2>
<p>« Mon PC ne démarre plus », « j'ai eu un écran bleu », « je n'ai plus mes fichiers sur le bureau », « tout est lent depuis ce matin » : ces quatre phrases résument une grande partie des appels reçus par un support informatique. Chacune correspond à une famille de pannes de Windows, avec ses outils et ses réflexes. Ce chapitre les passe en revue en s'appuyant sur ce que vous connaissez déjà : les consoles et journaux du chapitre m02-c03, le registre, les mises à jour et les outils de réparation du chapitre m02-c04.</p>
<p>Une règle traverse tout le chapitre : <strong>observer avant d'agir</strong>. Que s'est-il passé, depuis quand, qu'est-ce qui a changé, sur combien de postes ? Un problème qui touche un seul poste n'a pas la même cause qu'un problème qui touche tout le service. La démarche générale de diagnostic (hypothèses, tests, recherche par moitiés, documentation) est formalisée au chapitre m15-c01 ; nous l'appliquons ici aux pannes propres à Windows.</p>

<h2>1. Windows ne démarre plus</h2>
<h3>Situer la panne dans la séquence de démarrage</h3>
<p>Le démarrage d'un PC est une chaîne d'étapes, et chaque symptôme indique l'étape qui a échoué. Le micrologiciel UEFI et les partitions GPT ont été étudiés au chapitre m01-c03 ; voici la suite, côté Windows :</p>
<figure class="schema">
  <svg viewBox="0 0 680 300" role="img" aria-label="Séquence de démarrage de Windows et outil de réparation adapté à chaque étape">
    <rect class="s-box" x="10" y="30" width="120" height="56" rx="8"/>
    <text class="s-text" x="70" y="54" text-anchor="middle">UEFI, POST</text>
    <text class="s-small" x="70" y="74" text-anchor="middle">micrologiciel</text>
    <rect class="s-accent" x="145" y="30" width="120" height="56" rx="8"/>
    <text class="s-text" x="205" y="54" text-anchor="middle">Gestionnaire</text>
    <text class="s-small" x="205" y="74" text-anchor="middle">de démarrage + BCD</text>
    <rect class="s-accent" x="280" y="30" width="120" height="56" rx="8"/>
    <text class="s-text" x="340" y="54" text-anchor="middle">winload</text>
    <text class="s-small" x="340" y="74" text-anchor="middle">noyau, pilotes</text>
    <rect class="s-warm" x="415" y="30" width="120" height="56" rx="8"/>
    <text class="s-text" x="475" y="54" text-anchor="middle">Services</text>
    <text class="s-small" x="475" y="74" text-anchor="middle">écran de connexion</text>
    <rect class="s-ok" x="550" y="30" width="120" height="56" rx="8"/>
    <text class="s-text" x="610" y="54" text-anchor="middle">Session</text>
    <text class="s-small" x="610" y="74" text-anchor="middle">profil, bureau</text>
    <path class="s-line-accent" d="M130 58 H145 M265 58 H280 M400 58 H415 M535 58 H550"/>
    <path class="s-line" d="M70 86 V120 M205 86 V120 M340 86 V120 M475 86 V120 M610 86 V120"/>
    <text class="s-small" x="70" y="138" text-anchor="middle">aucun affichage,</text>
    <text class="s-small" x="70" y="154" text-anchor="middle">bips, « no boot</text>
    <text class="s-small" x="70" y="170" text-anchor="middle">device »</text>
    <text class="s-small" x="205" y="138" text-anchor="middle">« boot configuration</text>
    <text class="s-small" x="205" y="154" text-anchor="middle">data » manquant,</text>
    <text class="s-small" x="205" y="170" text-anchor="middle">écran BitLocker</text>
    <text class="s-small" x="340" y="138" text-anchor="middle">écran d'arrêt au</text>
    <text class="s-small" x="340" y="154" text-anchor="middle">démarrage, boucle</text>
    <text class="s-small" x="340" y="170" text-anchor="middle">de réparation</text>
    <text class="s-small" x="475" y="138" text-anchor="middle">écran noir, service</text>
    <text class="s-small" x="475" y="154" text-anchor="middle">bloqué, « veuillez</text>
    <text class="s-small" x="475" y="170" text-anchor="middle">patienter » sans fin</text>
    <text class="s-small" x="610" y="138" text-anchor="middle">profil temporaire,</text>
    <text class="s-small" x="610" y="154" text-anchor="middle">bureau vide,</text>
    <text class="s-small" x="610" y="170" text-anchor="middle">lenteur d'ouverture</text>
    <rect class="s-box" x="10" y="205" width="120" height="44" rx="6"/>
    <text class="s-small" x="70" y="232" text-anchor="middle">matériel (m01-c03)</text>
    <rect class="s-box" x="145" y="205" width="120" height="44" rx="6"/>
    <text class="s-small" x="205" y="232" text-anchor="middle">bcdboot, clé BitLocker</text>
    <rect class="s-box" x="280" y="205" width="120" height="44" rx="6"/>
    <text class="s-small" x="340" y="226" text-anchor="middle">WinRE, désinstaller</text>
    <text class="s-small" x="340" y="240" text-anchor="middle">pilote ou mise à jour</text>
    <rect class="s-box" x="415" y="205" width="120" height="44" rx="6"/>
    <text class="s-small" x="475" y="232" text-anchor="middle">mode sans échec</text>
    <rect class="s-box" x="550" y="205" width="120" height="44" rx="6"/>
    <text class="s-small" x="610" y="232" text-anchor="middle">ProfileList (section 3)</text>
    <text class="s-small" x="340" y="285" text-anchor="middle">symptôme observé (milieu) et outil de réparation adapté (bas) pour chaque étape</text>
  </svg>
  <figcaption>Le symptôme indique l'étape du démarrage qui a échoué, donc l'outil à utiliser : inutile de lancer une réparation du démarrage pour un problème de profil.</figcaption>
</figure>
<p>Le gestionnaire de démarrage de Windows (<code>bootmgfw.efi</code>, sur la partition système EFI) lit le <strong>magasin BCD</strong> (<em>Boot Configuration Data</em>), qui indique où se trouve Windows et avec quelles options le lancer. Il passe la main au chargeur <code>winload.efi</code>, qui charge le noyau et les pilotes de démarrage ; viennent ensuite les services, l'écran de connexion, puis le chargement du profil de l'utilisateur.</p>

<h3>L'environnement de récupération (WinRE)</h3>
<p>L'<strong>environnement de récupération Windows</strong> (WinRE, <em>Windows Recovery Environment</em>) est un Windows minimal stocké sur la partition de récupération (m02-c01). On y accède de plusieurs façons :</p>
<ul>
  <li><strong>automatiquement</strong>, après deux échecs de démarrage consécutifs : Windows affiche alors « Réparation automatique » ou « Préparation de la réparation automatique » ;</li>
  <li>depuis une session ouverte : maintenir <kbd>Maj</kbd> en cliquant sur <strong>Redémarrer</strong>, ou Paramètres, Système, Récupération, <strong>Démarrage avancé</strong>, ou la commande <code>shutdown /r /o /t 0</code> ;</li>
  <li>depuis l'écran de connexion : <kbd>Maj</kbd> + clic sur Redémarrer dans le menu d'alimentation ;</li>
  <li>depuis une <strong>clé d'installation</strong> de Windows 11 : après le choix de la langue, lien « Réparer l'ordinateur ». C'est le recours quand la partition de récupération est elle-même endommagée.</li>
</ul>
<p>La touche <kbd>F8</kbd> des anciennes versions ne fonctionne plus par défaut : le démarrage est trop rapide pour qu'elle soit captée. Dans WinRE, le menu <strong>Dépannage, Options avancées</strong> propose :</p>
<table>
  <thead><tr><th>Option</th><th>Usage</th></tr></thead>
  <tbody>
    <tr><td>Outil de redémarrage système (<em>Startup Repair</em>)</td><td>Diagnostic et réparation automatiques des fichiers de démarrage ; journal dans <code>C:&#92;Windows&#92;System32&#92;LogFiles&#92;Srt&#92;SrtTrail.txt</code></td></tr>
    <tr><td>Paramètres (de démarrage)</td><td>Redémarre et propose le mode sans échec, la désactivation du contrôle de signature des pilotes, la journalisation du démarrage</td></tr>
    <tr><td>Invite de commandes</td><td><code>bcdedit</code>, <code>bcdboot</code>, <code>diskpart</code>, <code>chkdsk</code>, <code>manage-bde</code>, <code>reg load</code></td></tr>
    <tr><td>Désinstaller des mises à jour</td><td>Dernière mise à jour de qualité ou dernière mise à jour de fonctionnalités</td></tr>
    <tr><td>Restauration du système</td><td>Revenir à un point de restauration (m02-c04)</td></tr>
    <tr><td>Paramètres du microprogramme UEFI</td><td>Redémarre directement dans l'interface UEFI</td></tr>
  </tbody>
</table>
<p>Sur un poste démarré, <code>reagentc /info</code> (console élevée) indique si WinRE est activé et où il se trouve. Un WinRE désactivé est une mauvaise surprise le jour de la panne : vérifiez-le dans votre procédure de préparation des postes. Depuis 2025, Windows 11 24H2 et versions ultérieures intègrent aussi une fonction de <strong>récupération rapide de la machine</strong> (<em>Quick Machine Recovery</em>) : en cas d'échecs de démarrage répétés, WinRE peut se connecter au réseau et appliquer un correctif publié par Microsoft via Windows Update. Microsoft l'a introduite après l'incident mondial de juillet 2024, lorsqu'une mise à jour défectueuse d'un logiciel de sécurité tiers a bloqué des millions de postes au démarrage ; son activation et son comportement dépendent de l'édition et de la configuration, et sont à vérifier dans la documentation de Microsoft.</p>

<h3>Le mode sans échec</h3>
<p>Le <strong>mode sans échec</strong> (<em>safe mode</em>) démarre Windows avec un jeu minimal de pilotes et de services Microsoft. Dans WinRE, Paramètres, Redémarrer, on choisit avec les touches : <kbd>4</kbd> mode sans échec, <kbd>5</kbd> avec prise en charge réseau, <kbd>6</kbd> avec invite de commandes. Il sert à deux choses :</p>
<ul>
  <li><strong>diagnostiquer</strong> : si le problème disparaît en mode sans échec, la cause est un pilote, un service ou un programme de démarrage tiers ; s'il persiste, on s'oriente vers le système lui-même ou le matériel ;</li>
  <li><strong>réparer</strong> : désinstaller un pilote ou un logiciel qui fait planter Windows au démarrage normal, désactiver un service fautif, lancer une analyse antivirus.</li>
</ul>
<p>On peut aussi forcer le mode sans échec avec <code>msconfig</code> (onglet Démarrer, m02-c03) ou avec <code>bcdedit</code>. Dans les deux cas, l'option reste active à chaque démarrage tant qu'on ne la retire pas :</p>
<pre><code class="lang-cmd">rem Invite de commandes élevée (cmd.exe) : forcer le mode sans échec, puis l'annuler
bcdedit /set {current} safeboot minimal
bcdedit /set {current} safeboot network
bcdedit /deletevalue {current} safeboot

rem Afficher la configuration de démarrage
bcdedit /enum</code></pre>
<div class="callout warn"><strong>Piège : les accolades dans PowerShell</strong><p>Les identifiants <code>{current}</code> et <code>{default}</code> de <code>bcdedit</code> fonctionnent tels quels dans <code>cmd.exe</code>. Dans PowerShell, des accolades délimitent un bloc de script : la commande est mal interprétée et échoue. Lancez <code>bcdedit</code> depuis <code>cmd.exe</code>, ou mettez l'identifiant entre guillemets simples dans PowerShell : <code>bcdedit /set '{current}' safeboot minimal</code>.</p></div>
<div class="callout warn"><strong>Mode sans échec et BitLocker</strong><p>Avant de forcer le mode sans échec à distance ou par <code>bcdedit</code> sur un poste chiffré, ayez la clé de récupération BitLocker sous la main : certaines modifications de la configuration de démarrage peuvent déclencher la demande de clé au redémarrage.</p></div>

<h3>Reconstruire les fichiers de démarrage</h3>
<p>Quand le message indique que le magasin BCD est absent ou endommagé (« The boot configuration data for your PC is missing or contains errors ») et que l'outil de redémarrage système échoue, on reconstruit les fichiers de démarrage depuis l'invite de commandes de WinRE. Première difficulté : <strong>dans WinRE, les lettres de lecteur ne sont pas celles de Windows</strong>. Le volume Windows peut apparaître en D: et la partition système EFI n'a pas de lettre. On commence donc par les identifier :</p>
<pre><code class="lang-cmd">diskpart
list volume
rem Repérer le volume Windows (NTFS, grande taille) et la partition EFI (FAT32, environ 100 Mo, « Système »)
select volume 3
assign letter=S
exit

rem Vérifier la lettre du volume Windows
dir D:&#92;Windows

rem Recréer les fichiers de démarrage UEFI et le magasin BCD sur la partition EFI
bcdboot D:&#92;Windows /s S: /f UEFI</code></pre>
<pre class="terminal">X:&#92;Windows&#92;System32&gt; bcdboot D:&#92;Windows /s S: /f UEFI
Les fichiers de démarrage ont été créés.
</pre>
<p>(Exemple représentatif ; le numéro de volume et les lettres dépendent du poste.) <code>bcdboot</code> copie les fichiers du gestionnaire de démarrage depuis l'installation de Windows et crée un magasin BCD neuf. On rencontre aussi dans les tutoriels la commande <code>bootrec</code> (<code>/fixmbr</code>, <code>/fixboot</code>, <code>/rebuildbcd</code>) : elle date de l'époque du BIOS et du MBR, et sur un poste UEFI <code>bootrec /fixboot</code> répond souvent « Accès refusé ». Sur un poste UEFI moderne, <code>bcdboot</code> est l'outil de référence.</p>

<h3>BitLocker et la clé de récupération</h3>
<p>Sur un poste chiffré par BitLocker, la clé de déchiffrement est protégée par le TPM, qui ne la libère que si la chaîne de démarrage est identique à celle mesurée lors du chiffrement. Toute modification de cette chaîne déclenche l'<strong>écran de récupération BitLocker</strong>, qui demande une <strong>clé de récupération</strong> de 48 chiffres, en huit groupes de six. Causes fréquentes :</p>
<ul>
  <li>une mise à jour du BIOS/UEFI ou du micrologiciel du TPM ;</li>
  <li>une modification de l'ordre de démarrage, du démarrage sécurisé (<em>Secure Boot</em>) ou une tentative de démarrage sur une clé USB ou par le réseau ;</li>
  <li>un TPM effacé, une carte mère remplacée, un disque déplacé dans un autre PC ;</li>
  <li>certaines modifications de la configuration de démarrage (BCD) ou certaines stations d'accueil.</li>
</ul>
<p>L'écran affiche un <strong>identifiant de clé</strong> (les premiers caractères de l'ID de la clé de récupération) qui permet de retrouver la bonne clé. Où la chercher ? Selon la gestion du poste : dans Active Directory (onglet « Récupération BitLocker » de l'objet ordinateur, si une stratégie de groupe impose la sauvegarde des clés), dans Microsoft Entra ID ou Intune pour les postes gérés dans le cloud, ou dans le compte Microsoft personnel de l'utilisateur pour un poste grand public. Une entreprise qui chiffre ses postes sans sauvegarder les clés de manière centralisée prend le risque de perdre définitivement les données. Ne communiquez jamais une clé de récupération sans avoir vérifié l'identité du demandeur, et considérez qu'une clé communiquée doit être renouvelée.</p>
<p>Dans l'invite de commandes de WinRE, le volume chiffré reste verrouillé tant qu'on ne l'a pas déverrouillé, ce qui empêche <code>bcdboot</code>, <code>chkdsk</code> ou la copie de fichiers :</p>
<pre><code class="lang-cmd">rem État des volumes chiffrés
manage-bde -status

rem Déverrouiller le volume Windows (ici D: dans WinRE) avec la clé de récupération
manage-bde -unlock D: -RecoveryPassword 111111-222222-333333-444444-555555-666666-777777-888888</code></pre>
<p>Pour éviter l'écran de récupération lors d'une intervention planifiée, on <strong>suspend</strong> la protection avant de mettre à jour le micrologiciel. La suspension laisse le disque chiffré mais stocke temporairement la clé en clair sur le disque, le temps du nombre de redémarrages indiqué ; la protection reprend ensuite d'elle-même.</p>
<pre><code class="lang-powershell"># Console élevée : état du chiffrement du volume système
Get-BitLockerVolume -MountPoint 'C:' | Select-Object MountPoint, VolumeStatus, ProtectionStatus, EncryptionPercentage

# Suspendre la protection pour un seul redémarrage, avant une mise à jour du BIOS/UEFI
Suspend-BitLocker -MountPoint 'C:' -RebootCount 1</code></pre>
<div class="callout cas"><strong>Cas réel</strong><p>Le constructeur des portables de l'agence de Grenoble publie une mise à jour du BIOS corrigeant une faille. Un technicien l'installe un vendredi soir, à distance, sur les dix postes <code>PC-GRE-001</code> à <code>PC-GRE-010</code>. Le lundi matin, dix utilisateurs sont bloqués sur l'écran bleu de récupération BitLocker. Heureusement, une stratégie de groupe sauvegarde les clés dans Active Directory depuis le déploiement : avec la console Utilisateurs et ordinateurs Active Directory et la fonctionnalité de visualisation des clés BitLocker installée parmi les RSAT, le technicien retrouve chaque clé par son identifiant et les dicte une à une aux utilisateurs, après vérification de leur identité. Une heure de travail perdue pour toute l'agence. La procédure a été corrigée : toute mise à jour du micrologiciel est précédée de <code>Suspend-BitLocker -RebootCount 1</code>, et les outils de mise à jour des constructeurs qui le font eux-mêmes sont vérifiés sur un poste pilote.</p></div>

<h2>2. Les écrans d'arrêt (écrans bleus)</h2>
<h3>Ce qu'est un écran d'arrêt</h3>
<p>Lorsque le noyau de Windows détecte une erreur dont il ne peut pas se remettre sans risquer de corrompre les données, il arrête tout : c'est l'<strong>écran d'arrêt</strong> (<em>stop error</em>, <em>bug check</em>), longtemps appelé « écran bleu de la mort » (BSOD). Une application qui plante ne provoque pas d'écran d'arrêt : seul un composant en mode noyau, c'est-à-dire un <strong>pilote</strong> ou le noyau lui-même, ou un <strong>défaut matériel</strong>, en est la cause. Depuis 2025, Windows 11 24H2 et versions ultérieures affichent un écran d'arrêt simplifié, sur fond noir, qui indique toujours le <strong>code d'arrêt</strong> et, quand il est connu, le module fautif. Par défaut, Windows redémarre automatiquement après l'écriture du fichier de vidage : souvent, l'utilisateur ne voit qu'un redémarrage inattendu.</p>

<h3>Retrouver l'information</h3>
<p>Après coup, trois sources renseignent le technicien :</p>
<ul>
  <li>le <strong>journal Système</strong> : événement 1001 de la source BugCheck, qui contient le code d'arrêt et ses paramètres, précédé d'un événement 41 Kernel-Power (m02-c03) ;</li>
  <li>le <strong>Moniteur de fiabilité</strong> (<code>perfmon /rel</code>), qui place l'arrêt sur la frise des jours avec les installations de pilotes et de mises à jour : la question « qu'est-ce qui a été installé juste avant le premier écran d'arrêt ? » y trouve souvent sa réponse ;</li>
  <li>les <strong>fichiers de vidage</strong> (<em>dump</em>) : une copie de la mémoire au moment de l'arrêt. Le réglage se trouve dans <code>sysdm.cpl</code>, onglet Paramètres système avancés, bouton Démarrage et récupération. Par défaut (« Image mémoire automatique »), le fichier est <code>C:&#92;Windows&#92;MEMORY.DMP</code> ; les petits fichiers de vidage (<em>minidumps</em>) sont rangés dans <code>C:&#92;Windows&#92;Minidump</code>. L'écriture du vidage nécessite un fichier d'échange sur le volume système et de l'espace libre.</li>
</ul>
<p>L'analyse d'un fichier de vidage se fait avec <strong>WinDbg</strong>, le débogueur gratuit de Microsoft, disponible dans le Microsoft Store : on ouvre le fichier, puis la commande <code>!analyze -v</code> produit un diagnostic qui désigne en général le module probablement en cause (lignes <code>MODULE_NAME</code> et <code>IMAGE_NAME</code>). Pour un technicien, l'essentiel est de savoir récupérer ces fichiers et de repérer un nom de pilote tiers récurrent ; l'analyse fine relève du niveau supérieur ou de l'éditeur.</p>

<h3>Quelques codes d'arrêt fréquents</h3>
<table>
  <thead><tr><th>Code</th><th>Nom</th><th>Pistes</th></tr></thead>
  <tbody>
    <tr><td>0x0000000A / 0x000000D1</td><td>IRQL_NOT_LESS_OR_EQUAL / DRIVER_IRQL_NOT_LESS_OR_EQUAL</td><td>Pilote qui accède à une adresse mémoire invalide ; mémoire défectueuse plus rarement</td></tr>
    <tr><td>0x0000001A</td><td>MEMORY_MANAGEMENT</td><td>Mémoire vive défectueuse, pilote</td></tr>
    <tr><td>0x00000050</td><td>PAGE_FAULT_IN_NONPAGED_AREA</td><td>Pilote, antivirus, mémoire vive</td></tr>
    <tr><td>0x0000007E / 0x0000001E</td><td>SYSTEM_THREAD_EXCEPTION_NOT_HANDLED / KMODE_EXCEPTION_NOT_HANDLED</td><td>Pilote qui a provoqué une exception ; le module est souvent cité à l'écran</td></tr>
    <tr><td>0x0000007B</td><td>INACCESSIBLE_BOOT_DEVICE</td><td>Windows ne trouve plus son disque : mode du contrôleur modifié dans l'UEFI, pilote de stockage, disque défaillant</td></tr>
    <tr><td>0x0000009F</td><td>DRIVER_POWER_STATE_FAILURE</td><td>Pilote qui gère mal la mise en veille ou la sortie de veille</td></tr>
    <tr><td>0x000000EF</td><td>CRITICAL_PROCESS_DIED</td><td>Un processus système indispensable s'est arrêté : fichiers système endommagés, disque</td></tr>
    <tr><td>0x00000116</td><td>VIDEO_TDR_FAILURE</td><td>Pilote graphique qui ne répond plus</td></tr>
    <tr><td>0x00000124</td><td>WHEA_UNCORRECTABLE_ERROR</td><td>Erreur matérielle signalée par le processeur : surchauffe, alimentation, matériel défaillant (m01-c04)</td></tr>
  </tbody>
</table>
<p>La lecture des symptômes est un raisonnement plus qu'une table de correspondance. Des écrans d'arrêt <strong>toujours identiques</strong> qui désignent le <strong>même pilote</strong>, apparus après une installation, orientent vers ce pilote : on le met à jour ou on revient à la version précédente (section 5). Des écrans d'arrêt <strong>aux codes variés</strong>, sans pilote commun, orientent vers le <strong>matériel</strong> : la mémoire vive se teste avec le <strong>Diagnostic de mémoire Windows</strong> (<code>mdsched</code>), qui redémarre le poste pour le test et consigne son résultat dans le journal Système (source MemoryDiagnostics-Results) ; la température et le disque se contrôlent avec les outils du chapitre m01-c04. Un code <code>CRITICAL_PROCESS_DIED</code> invite à vérifier l'image de Windows avec DISM et sfc (m02-c04).</p>

<h2>3. Les profils utilisateurs corrompus</h2>
<h3>Le symptôme du profil temporaire</h3>
<p>Le <strong>profil</strong> d'un utilisateur est son dossier <code>C:&#92;Users&#92;nom</code> (bureau, documents, données des applications dans <code>AppData</code>) accompagné de sa ruche de registre <code>NTUSER.DAT</code> (m02-c04). À l'ouverture de session, Windows recherche le profil dans la clé <code>HKLM&#92;SOFTWARE&#92;Microsoft&#92;Windows NT&#92;CurrentVersion&#92;ProfileList</code>, où chaque sous-clé porte le <strong>SID</strong> d'un compte et contient le chemin du profil (<code>ProfileImagePath</code>), ainsi que des valeurs d'état (<code>State</code>, <code>RefCount</code>).</p>
<p>Si le profil ne peut pas être chargé, Windows ouvre la session avec un <strong>profil temporaire</strong> (<code>C:&#92;Users&#92;TEMP</code>) et affiche une notification indiquant que l'utilisateur est connecté avec un profil temporaire. L'utilisateur voit un bureau vierge, croit avoir « perdu ses fichiers », et tout ce qu'il enregistre sur ce bureau sera <strong>effacé à la déconnexion</strong>. Le journal Application contient alors des événements de la source User Profile Service, dont l'ID 1511 (profil temporaire utilisé). Rassurez d'abord l'utilisateur : ses fichiers sont en général intacts dans son dossier de profil.</p>
<p>Causes fréquentes : ruche <code>NTUSER.DAT</code> verrouillée par un antivirus ou une sauvegarde au moment de la déconnexion, arrêt brutal pendant l'écriture du profil, erreurs disque, et, très souvent, un <strong>dossier de profil supprimé ou renommé à la main</strong> dans l'Explorateur, qui laisse dans ProfileList une clé pointant vers un dossier inexistant.</p>
<figure class="schema">
  <svg viewBox="0 0 660 250" role="img" aria-label="Chargement du profil à l'ouverture de session et cas où Windows utilise un profil temporaire">
    <rect class="s-accent" x="20" y="20" width="160" height="50" rx="8"/>
    <text class="s-text" x="100" y="50" text-anchor="middle">Ouverture de session</text>
    <rect class="s-box" x="250" y="20" width="160" height="50" rx="8"/>
    <text class="s-text" x="330" y="42" text-anchor="middle">ProfileList&#92;SID</text>
    <text class="s-small" x="330" y="60" text-anchor="middle">existe ? chemin valide ?</text>
    <rect class="s-box" x="480" y="20" width="160" height="50" rx="8"/>
    <text class="s-text" x="560" y="42" text-anchor="middle">Charger NTUSER.DAT</text>
    <text class="s-small" x="560" y="60" text-anchor="middle">lisible, non verrouillé ?</text>
    <path class="s-line-accent" d="M180 45 H250 M410 45 H480"/>
    <rect class="s-ok" x="480" y="150" width="160" height="50" rx="8"/>
    <text class="s-text" x="560" y="180" text-anchor="middle">Profil normal</text>
    <path class="s-line-accent" d="M560 70 V150"/>
    <text class="s-small" x="570" y="115">oui</text>
    <rect class="s-warm" x="150" y="150" width="240" height="50" rx="8"/>
    <text class="s-text" x="270" y="172" text-anchor="middle">Profil temporaire C:&#92;Users&#92;TEMP</text>
    <text class="s-small" x="270" y="190" text-anchor="middle">événement 1511, données perdues à la déconnexion</text>
    <path class="s-line" d="M330 70 V150 M520 70 L390 160"/>
    <text class="s-small" x="300" y="115">non</text>
    <text class="s-small" x="455" y="110">non</text>
    <text class="s-small" x="330" y="235" text-anchor="middle">pour un nouveau compte sans clé ProfileList, Windows crée un profil neuf à partir du profil par défaut</text>
  </svg>
  <figcaption>Le profil temporaire est la solution de repli de Windows lorsqu'un profil existant ne peut pas être chargé.</figcaption>
</figure>

<h3>Diagnostiquer</h3>
<pre><code class="lang-powershell"># SID de l'utilisateur connecté
whoami /user

# Profils présents sur le poste (hors comptes système)
Get-CimInstance -ClassName Win32_UserProfile | Where-Object { -not $_.Special } |
    Select-Object LocalPath, SID, Loaded, LastUseTime

# Sous-clés de ProfileList, y compris d'éventuels doublons terminés par .bak
Get-ChildItem -Path 'HKLM:&#92;SOFTWARE&#92;Microsoft&#92;Windows NT&#92;CurrentVersion&#92;ProfileList' |
    Select-Object PSChildName, @{ Name = 'Chemin'; Expression = { $_.GetValue('ProfileImagePath') } }</code></pre>
<pre class="terminal">PSChildName                                    Chemin
-----------                                    ------
S-1-5-18                                       C:&#92;WINDOWS&#92;system32&#92;config&#92;systemprofile
S-1-5-19                                       C:&#92;WINDOWS&#92;ServiceProfiles&#92;LocalService
S-1-5-20                                       C:&#92;WINDOWS&#92;ServiceProfiles&#92;NetworkService
S-1-5-21-1004336348-1177238915-682003330-1105  C:&#92;Users&#92;s.bernard
S-1-5-21-1004336348-1177238915-682003330-1105.bak C:&#92;Users&#92;s.bernard
</pre>
<p>(Exemple représentatif, avec un SID fictif.) Deux sous-clés pour le même SID, dont l'une se termine par <code>.bak</code>, sont la signature classique du problème : Windows a jugé le profil d'origine inutilisable, l'a renommé en <code>.bak</code> et a créé une nouvelle clé, qui mène au profil temporaire.</p>

<h3>Réparer</h3>
<p>Deux approches, dans cet ordre de préférence selon le contexte :</p>
<ol>
  <li><strong>Remettre en service le profil existant</strong>, lorsque le dossier et sa ruche sont intacts. Après avoir déconnecté l'utilisateur et <strong>exporté la clé ProfileList</strong> (m02-c04), on ouvre une session administrateur, on supprime la sous-clé sans <code>.bak</code> (celle qui mène au profil temporaire), on renomme la sous-clé <code>.bak</code> en retirant ce suffixe, puis on vérifie que <code>ProfileImagePath</code> pointe vers le bon dossier et on remet à 0 les valeurs <code>State</code> et <code>RefCount</code>. Si le dossier de profil a été renommé (par exemple en <code>s.bernard.DURAND</code>), on corrige <code>ProfileImagePath</code> en conséquence. L'utilisateur se reconnecte et retrouve son environnement.</li>
  <li><strong>Recréer un profil neuf</strong>, lorsque la ruche est endommagée ou que la première approche échoue. On sauvegarde d'abord les données du profil (bureau, documents, favoris, signatures de messagerie, fichiers propres aux applications métier), puis on supprime le profil <strong>proprement</strong>, ce qui retire à la fois le dossier et la clé ProfileList : dans <code>sysdm.cpl</code>, onglet Paramètres système avancés, Profil des utilisateurs, Paramètres, bouton Supprimer ; ou en PowerShell. À la connexion suivante, Windows crée un profil neuf, dans lequel on recopie les données.</li>
</ol>
<pre><code class="lang-powershell"># Console élevée, utilisateur déconnecté, données sauvegardées au préalable
# Supprime le dossier du profil ET sa clé ProfileList
Get-CimInstance -ClassName Win32_UserProfile -Filter "LocalPath='C:&#92;&#92;Users&#92;&#92;s.bernard'" | Remove-CimInstance</code></pre>
<p>Dans le filtre WQL, la barre oblique inverse doit être doublée : <code>C:&#92;&#92;Users&#92;&#92;s.bernard</code>. Ne supprimez jamais un dossier de profil directement dans l'Explorateur : la clé ProfileList resterait en place et mènerait précisément au profil temporaire que l'on cherchait à corriger. En entreprise, les données importantes ne devraient de toute façon pas résider uniquement dans le profil local : redirection de dossiers et partages sur <code>SRV-FIC01</code> (m10-c06) limitent beaucoup l'enjeu d'un profil perdu.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Un lundi, <code>s.bernard</code>, du service Exploitation de l'agence de Grenoble, appelle : son bureau est vide, ses raccourcis ont disparu, et une notification parle de profil temporaire. Le vendredi précédent, le poste s'était éteint brutalement pendant la déconnexion, en pleine sauvegarde du profil. Le technicien vérifie que <code>C:&#92;Users&#92;s.bernard</code> contient toujours les documents, constate dans ProfileList le doublon <code>.bak</code> et l'événement 1511 dans le journal Application. Après export de la clé, il supprime la clé sans suffixe, renomme la clé <code>.bak</code>, remet <code>State</code> et <code>RefCount</code> à zéro et redémarre le poste. L'utilisatrice retrouve son environnement. Le technicien lui explique que les fichiers enregistrés sur le bureau temporaire pendant la matinée auraient été perdus : il les avait copiés sur le partage du service avant d'intervenir.</p></div>

<h2>4. Les lenteurs</h2>
<h3>Qualifier avant de mesurer</h3>
<p>« C'est lent » n'est pas un diagnostic. Avant d'ouvrir le moindre outil, posez les questions qui réduisent le champ des causes :</p>
<ul>
  <li><strong>Quoi ?</strong> Tout le poste, une seule application, l'ouverture de session, l'accès aux fichiers du serveur, Internet ?</li>
  <li><strong>Depuis quand ?</strong> Progressivement depuis des mois, ou brutalement depuis un jour précis ? Une dégradation brutale a presque toujours une cause datée : mise à jour, nouveau logiciel, disque qui se remplit.</li>
  <li><strong>Quand ?</strong> En permanence, au démarrage, à heure fixe (une tâche planifiée, une analyse antivirus) ?</li>
  <li><strong>Qui ?</strong> Un seul utilisateur, tous les utilisateurs de ce poste, tout un service ? Un problème collectif oriente vers le réseau ou un serveur (m15-c02), pas vers le poste.</li>
</ul>
<p>Ensuite seulement, on mesure avec les outils du chapitre m02-c03 : le Gestionnaire des tâches pour identifier la ressource saturée (processeur, mémoire, disque, réseau) et le processus responsable, le Moniteur de ressources pour le détail, le Moniteur de fiabilité pour relier le début du problème à un événement. On ne « nettoie » pas un poste au hasard : on cherche une cause, puis on la corrige.</p>

<h3>Les causes les plus fréquentes</h3>
<table>
  <thead><tr><th>Constat</th><th>Cause probable</th><th>Action</th></tr></thead>
  <tbody>
    <tr><td>Disque système presque plein</td><td>Fichiers temporaires, téléchargements, anciennes mises à jour, synchronisation OneDrive</td><td>Assistant Stockage, nettoyage des composants (m02-c04)</td></tr>
    <tr><td>Disque à 100 % avec temps de réponse élevés et peu de processus actifs</td><td>Disque défaillant ou disque dur mécanique en fin de vie</td><td>Contrôle SMART, sauvegarde, remplacement (m01-c04)</td></tr>
    <tr><td>Mémoire utilisée en permanence au-delà de 90 %</td><td>Trop d'applications ou d'onglets pour la mémoire installée, fuite mémoire d'une application</td><td>Identifier le processus, ajouter de la mémoire si l'usage est légitime</td></tr>
    <tr><td>Processeur occupé par <code>TiWorker.exe</code> ou <code>MsMpEng.exe</code></td><td>Installation de mises à jour (Programme d'installation pour les modules Windows) ou analyse de Microsoft Defender</td><td>Laisser terminer ; replanifier les analyses hors des heures de travail</td></tr>
    <tr><td>Ouverture de session très longue</td><td>Trop de programmes au démarrage, lecteurs réseau injoignables, scripts de connexion</td><td>Page Applications de démarrage, clés Run (m02-c04), stratégies et scripts</td></tr>
    <tr><td>Lenteur générale sur un portable, plus marquée sur batterie</td><td>Mode d'alimentation en économie d'énergie, surchauffe qui réduit la fréquence du processeur</td><td>Réglage du mode d'alimentation, nettoyage des ventilateurs</td></tr>
    <tr><td>Lenteur apparue après une installation</td><td>Logiciel ou pilote récent</td><td>Moniteur de fiabilité, démarrage minimal (m02-c03), retour arrière</td></tr>
  </tbody>
</table>
<pre><code class="lang-powershell"># Espace libre sur C:
Get-Volume -DriveLetter C |
    Select-Object DriveLetter, @{ Name = 'Libre (Go)'; Expression = { [math]::Round($_.SizeRemaining / 1GB, 1) } },
                               @{ Name = 'Taille (Go)'; Expression = { [math]::Round($_.Size / 1GB, 1) } }

# Les cinq processus qui ont consommé le plus de temps processeur depuis leur lancement
Get-Process | Sort-Object -Property CPU -Descending |
    Select-Object -First 5 Name, Id, CPU, @{ Name = 'Mémoire (Mo)'; Expression = { [math]::Round($_.WorkingSet64 / 1MB) } }

# Date du dernier démarrage complet
(Get-CimInstance -ClassName Win32_OperatingSystem).LastBootUpTime

# Durées des derniers démarrages, mesurées par Windows (console élevée)
Get-WinEvent -FilterHashtable @{ LogName = 'Microsoft-Windows-Diagnostics-Performance/Operational'; Id = 100 } -MaxEvents 5</code></pre>
<p>La propriété <code>CPU</code> de <code>Get-Process</code> est un <strong>temps processeur cumulé en secondes</strong>, pas un pourcentage instantané : un processus lancé depuis trois jours peut avoir un total élevé sans être en cause aujourd'hui. Pour l'instant présent, le Gestionnaire des tâches reste plus parlant. Le journal <code>Diagnostics-Performance</code> enregistre pour chaque démarrage un événement 100 avec sa durée, et d'autres événements lorsqu'un pilote, un service ou une application de démarrage a ralenti le démarrage ; s'il n'a enregistré aucun événement correspondant, <code>Get-WinEvent</code> répond par une erreur « Aucun événement… trouvé » (m02-c03).</p>
<div class="callout info"><strong>À savoir : le démarrage rapide fausse la durée de fonctionnement</strong><p>Avec le <strong>démarrage rapide</strong> (<em>Fast Startup</em>), activé par défaut, la commande Arrêter n'arrête pas complètement Windows : la session du noyau et les pilotes sont enregistrés sur le disque, comme une veille prolongée partielle, pour accélérer le démarrage suivant. Conséquence : un utilisateur qui « éteint son PC tous les soirs » peut afficher une durée de fonctionnement de plusieurs semaines dans le Gestionnaire des tâches, et un pilote en mauvais état n'est jamais réinitialisé. La commande <strong>Redémarrer</strong>, elle, effectue toujours un démarrage complet. Quand vous demandez à un utilisateur de « redémarrer », demandez bien Redémarrer, pas Arrêter puis rallumer.</p></div>
<div class="callout cas"><strong>Cas réel</strong><p>Au service Commercial, <code>l.petit</code> signale que son poste <code>PC-SIE-031</code> met « dix minutes à être utilisable » le matin, depuis environ trois semaines. Les autres postes du service sont normaux : le réseau et les serveurs sont donc hors de cause. Le Moniteur de fiabilité montre l'installation, trois semaines plus tôt, d'un utilitaire de synchronisation de photos qu'il a installé pour un usage personnel avec l'aide d'un collègue, ainsi que d'un outil de mise à jour d'imprimante. Le Gestionnaire des tâches, page Applications de démarrage, indique pour ces deux programmes un impact « élevé », et le journal Diagnostics-Performance enregistre des démarrages de plus de quatre minutes avec ces deux applications citées comme ralentissant le démarrage. Après désactivation de leur lancement automatique et désinstallation de l'utilitaire personnel, conformément à la charte informatique, l'ouverture de session revient à moins d'une minute. Le technicien rappelle dans le ticket que les utilisateurs ne devraient pas disposer des droits d'installation (m02-c02).</p></div>

<h2>5. Pilotes et mises à jour problématiques</h2>
<h3>Revenir sur un pilote</h3>
<p>Un pilote récent qui provoque des écrans d'arrêt, des déconnexions ou un affichage dégradé se traite dans le <strong>Gestionnaire de périphériques</strong> (<code>devmgmt.msc</code>, m01-c04), onglet Pilote des propriétés du périphérique :</p>
<ul>
  <li><strong>Restaurer le pilote</strong> : revient à la version précédente, si elle a été conservée ; c'est la première option à essayer ;</li>
  <li><strong>Désactiver le périphérique</strong> : utile pour confirmer qu'il est en cause ;</li>
  <li><strong>Désinstaller l'appareil</strong>, avec la case « Tenter de supprimer le pilote de ce périphérique » pour retirer aussi le paquet de pilote du magasin de pilotes ; sinon, Windows le réinstallera au prochain démarrage.</li>
</ul>
<pre><code class="lang-cmd">rem Lister les paquets de pilotes tiers installés (nom publié oemNN.inf, fournisseur, version)
pnputil /enum-drivers

rem Supprimer un paquet de pilote et le désinstaller des périphériques qui l'utilisent (console élevée)
pnputil /delete-driver oem42.inf /uninstall</code></pre>
<p>Windows Update distribue aussi des pilotes : un pilote retiré peut revenir avec la prochaine analyse. En entreprise, on contrôle ce comportement par stratégie, en excluant les pilotes des mises à jour de qualité (stratégie Windows Update relative aux pilotes, ou réglage équivalent dans Intune), et l'on déploie les pilotes validés par l'outil du constructeur ou par l'outil de gestion du parc.</p>

<h3>Revenir sur une mise à jour</h3>
<p>Quand un problème apparaît juste après une mise à jour, plusieurs voies existent, de la plus simple à la plus technique :</p>
<ul>
  <li><strong>Paramètres, Windows Update, Historique des mises à jour, Désinstaller des mises à jour</strong>, sur un poste qui démarre ;</li>
  <li><strong>WinRE, Désinstaller des mises à jour</strong>, sur un poste qui ne démarre plus : on choisit la dernière mise à jour de qualité ou la dernière mise à jour de fonctionnalités ;</li>
  <li><strong>Revenir à la version précédente</strong> de Windows 11 après une mise à jour de fonctionnalités (Paramètres, Système, Récupération), possible pendant <strong>10 jours</strong> par défaut ; le délai se lit et se modifie avec <code>DISM /Online /Get-OSUninstallWindow</code> et <code>DISM /Online /Set-OSUninstallWindow /Value:30</code> (60 jours au plus) ;</li>
  <li><strong>en ligne de commande</strong>, avec DISM.</li>
</ul>
<pre><code class="lang-cmd">rem Lister les paquets installés pour trouver le nom exact de la mise à jour cumulative
DISM /Online /Get-Packages /Format:Table

rem Retirer la cumulative (nom relevé dans la liste précédente)
DISM /Online /Remove-Package /PackageName:&lt;nom du paquet&gt;</code></pre>
<p>Les anciennes procédures utilisent <code>wusa /uninstall /kb:&lt;numéro&gt;</code>. Cette commande ne fonctionne plus pour les cumulatives actuelles, livrées dans un paquet combiné avec la pile de maintenance : Microsoft indique de passer par <code>DISM /Remove-Package</code> avec le nom du paquet de la cumulative. Notez aussi qu'une mise à jour désinstallée sera proposée de nouveau : il faut <strong>suspendre</strong> les mises à jour (Paramètres, ou anneau en entreprise, m02-c04) le temps que Microsoft publie un correctif. Désinstaller une cumulative retire aussi ses correctifs de sécurité : c'est une mesure temporaire, à documenter et à suivre.</p>
<div class="callout info"><strong>À savoir : la restauration des problèmes connus (KIR)</strong><p>Pour les régressions causées par une modification non liée à la sécurité, Microsoft dispose d'un mécanisme de <strong>restauration des problèmes connus</strong> (<em>Known Issue Rollback</em>, KIR) : la modification fautive est désactivée à distance, sans désinstaller la mise à jour, en général dans les 24 heures suivant sa propagation sur les postes non gérés. Sur un parc géré par stratégie de groupe, Microsoft publie pour certains incidents un modèle de stratégie spécifique à déployer. Avant de désinstaller une cumulative, consultez donc la page des problèmes connus de la version (tableau de bord d'intégrité des versions de Windows) : la solution est peut-être déjà disponible.</p></div>

<h2>6. Réparer, réinitialiser ou réinstaller ?</h2>
<p>Quand les réparations ciblées échouent, il reste des solutions plus radicales. Elles se classent en une échelle d'escalade, de la moins à la plus destructrice :</p>
<pre class="schema">
  1. Réparation ciblée      pilote, service, clé de registre, profil         aucune perte
  2. Réparer l'image        DISM /RestoreHealth puis sfc /scannow            aucune perte
  3. Retour arrière         point de restauration, désinstallation de MAJ    logiciels récents
  4. Réinstaller Windows    « Résoudre les problèmes à l'aide de Windows     aucune perte
     en conservant tout       Update » ou mise à niveau sur place (ISO)        (applis, fichiers)
  5. Réinitialiser ce PC    « Conserver mes fichiers »                        applications
                            « Supprimer tout »                                tout
  6. Redéployer le poste    image, Autopilot (m02-c01)                         tout (données
                                                                               sur le serveur)
</pre>
<ul>
  <li><strong>Résoudre les problèmes à l'aide de Windows Update</strong> (Paramètres, Système, Récupération, bouton Réinstaller maintenant) télécharge et réinstalle la version actuelle de Windows 11 en conservant applications, fichiers et réglages. La <strong>mise à niveau sur place</strong> (<em>in-place upgrade</em>) produit le même résultat à partir d'une ISO de la même version ou d'une version plus récente : on lance <code>setup.exe</code> depuis Windows et l'on choisit de conserver les fichiers personnels et les applications. Ces deux méthodes remplacent intégralement les fichiers système et règlent une large part des corruptions que DISM et sfc ne savent pas réparer ;</li>
  <li><strong>Réinitialiser ce PC</strong> (même page, ou WinRE) réinstalle Windows : « Conserver mes fichiers » garde les documents des profils mais supprime les applications et les réglages ; « Supprimer tout » efface tout. La source est au choix un <strong>téléchargement depuis le cloud</strong> (plus fiable si l'image locale est endommagée) ou une <strong>réinstallation locale</strong> à partir des fichiers présents sur le poste ;</li>
  <li><strong>Redéployer</strong> : en entreprise, réappliquer l'image standard ou relancer Autopilot (m02-c01) redonne un poste conforme, avec les applications et réglages de l'entreprise, ce que ne fait pas une réinitialisation grand public.</li>
</ul>
<p>Le choix est aussi économique. Sur un poste standard dont les données sont sur le serveur, au-delà d'un certain temps de diagnostic infructueux, une heure par exemple, le redéploiement est souvent plus rapide et plus sûr que la poursuite des recherches. Mais redéployer sans comprendre, c'est s'exposer à voir la panne revenir : notez dans le ticket ce qui a été observé, et si le problème se reproduit sur d'autres postes, l'analyse doit reprendre. Avant toute réinstallation, vérifiez quatre points : les <strong>données</strong> de l'utilisateur sont sauvegardées, la <strong>clé de récupération BitLocker</strong> est connue, les <strong>applications</strong> à réinstaller et leurs licences sont listées, et la <strong>licence de Windows</strong> (en général une licence numérique liée au matériel) sera réactivée automatiquement.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Tenez un journal de chaque intervention dans le ticket : symptôme, heure, actions tentées, résultat de chacune. Si vous devez escalader vers un collègue ou vers l'éditeur, il ne refera pas ce que vous avez déjà essayé ; et lorsque le même symptôme réapparaît sur un autre poste trois mois plus tard, la solution est déjà écrite. La méthodologie complète de dépannage et de documentation est l'objet du chapitre m15-c01, et la communication avec l'utilisateur celui du chapitre m15-c04.</p></div>

<h2>Conclusion</h2>
<p>Dépanner Windows, c'est d'abord situer la panne : au démarrage (WinRE, mode sans échec, <code>bcdboot</code>, clé BitLocker), au niveau du noyau (écrans d'arrêt, fichiers de vidage, pilotes, matériel), à l'ouverture de session (profil temporaire et clé ProfileList) ou dans l'usage (lenteurs qualifiées puis mesurées). C'est ensuite choisir la réparation la moins destructrice qui règle le problème, en remontant l'échelle d'escalade seulement si nécessaire, et en sauvegardant avant chaque étape risquée. Ce chapitre clôt le module Windows client : vous savez désormais installer, configurer, administrer, entretenir et dépanner un poste Windows 11, compétences que le projet du module met en pratique en préparant le poste d'un nouvel arrivant.</p>
`,
  resume: [
    "Le symptôme d'un échec de démarrage indique l'étape fautive : micrologiciel, gestionnaire de démarrage et BCD, noyau et pilotes, services, ou chargement du profil.",
    "WinRE s'ouvre automatiquement après deux échecs de démarrage, par Maj + Redémarrer, par shutdown /r /o ou depuis une clé d'installation ; il propose réparation du démarrage, mode sans échec, invite de commandes, désinstallation des mises à jour et restauration du système.",
    "Le mode sans échec (touches 4, 5, 6 dans les paramètres de démarrage) isole les pilotes et services tiers ; une option forcée par bcdedit ou msconfig doit être retirée ensuite.",
    "Dans WinRE, les lettres de lecteur changent : identifier les volumes avec diskpart, puis reconstruire le démarrage UEFI avec bcdboot <lecteur>:\\Windows /s S: /f UEFI.",
    "Une mise à jour du micrologiciel ou un changement de la chaîne de démarrage déclenche la récupération BitLocker ; suspendre la protection avant (Suspend-BitLocker -RebootCount 1) et sauvegarder les clés de façon centralisée.",
    "Un écran d'arrêt vient d'un pilote, du noyau ou du matériel ; l'événement 1001 BugCheck, le Moniteur de fiabilité et les fichiers MEMORY.DMP ou Minidump renseignent sur la cause.",
    "Codes d'arrêt identiques sur le même pilote : piste logicielle ; codes variés : piste matérielle (mémoire avec mdsched, température, disque).",
    "Un profil temporaire signale un profil non chargé ; la clé ProfileList contient souvent un doublon .bak à corriger après export, ou l'on recrée le profil proprement après sauvegarde des données.",
    "Ne jamais supprimer un dossier de profil dans l'Explorateur : la clé ProfileList resterait et provoquerait un profil temporaire.",
    "Une lenteur se qualifie (quoi, depuis quand, quand, qui) avant d'être mesurée ; le démarrage rapide fait qu'Arrêter n'équivaut pas à Redémarrer.",
    "Pilote fautif : Restaurer le pilote, ou désinstaller avec suppression du paquet (pnputil /delete-driver) ; cumulative fautive : Désinstaller des mises à jour ou DISM /Remove-Package, wusa /uninstall ne fonctionnant plus sur les paquets combinés.",
    "Échelle d'escalade : réparation ciblée, DISM et sfc, retour arrière, réinstallation en conservant tout, réinitialisation, redéploiement."
  ],
  glossaire: [
    { terme: "WinRE", definition: "Windows Recovery Environment : Windows minimal de réparation stocké sur la partition de récupération." },
    { terme: "BCD", definition: "Boot Configuration Data : magasin qui décrit les systèmes à démarrer et leurs options, lu par le gestionnaire de démarrage." },
    { terme: "bcdboot", definition: "Outil qui recrée les fichiers de démarrage et le magasin BCD sur la partition système à partir d'une installation de Windows." },
    { terme: "Mode sans échec", definition: "Démarrage de Windows avec un jeu minimal de pilotes et de services Microsoft, pour diagnostiquer ou réparer." },
    { terme: "Clé de récupération BitLocker", definition: "Code de 48 chiffres qui déverrouille un volume chiffré lorsque le TPM refuse de libérer la clé." },
    { terme: "Écran d'arrêt", definition: "Arrêt du système décidé par le noyau face à une erreur irrécupérable, avec un code d'arrêt (stop error, BSOD)." },
    { terme: "Code d'arrêt", definition: "Identifiant de la cause d'un écran d'arrêt, par exemple 0x0000007B INACCESSIBLE_BOOT_DEVICE." },
    { terme: "Fichier de vidage", definition: "Copie de la mémoire enregistrée lors d'un écran d'arrêt, analysée avec WinDbg (MEMORY.DMP, minidump)." },
    { terme: "WinDbg", definition: "Débogueur gratuit de Microsoft utilisé notamment pour analyser les fichiers de vidage avec la commande !analyze -v." },
    { terme: "Profil temporaire", definition: "Profil de repli utilisé lorsque le profil d'un utilisateur ne peut pas être chargé ; son contenu est perdu à la déconnexion." },
    { terme: "ProfileList", definition: "Clé du registre qui associe chaque SID au chemin de son profil (HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\ProfileList)." },
    { terme: "SID", definition: "Security Identifier : identifiant unique d'un compte ou d'un groupe, utilisé par Windows à la place du nom." },
    { terme: "Démarrage rapide", definition: "Fonction qui enregistre la session du noyau à l'arrêt pour accélérer le démarrage suivant (Fast Startup) ; seul Redémarrer effectue un démarrage complet." },
    { terme: "Known Issue Rollback", definition: "Mécanisme de Microsoft qui désactive à distance une modification non liée à la sécurité ayant causé une régression." },
    { terme: "Mise à niveau sur place", definition: "Réinstallation de Windows par-dessus lui-même depuis une ISO, en conservant applications et fichiers (in-place upgrade)." },
    { terme: "Réinitialiser ce PC", definition: "Réinstallation de Windows depuis les Paramètres ou WinRE, en conservant ou non les fichiers personnels, avec source locale ou cloud." }
  ],
  videos: [
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels en français sur WinRE, BitLocker, les profils utilisateurs et le dépannage de Windows 11." },
    { type: "recherche", titre: "réparer démarrage Windows 11 bcdboot environnement de récupération", detail: "La reconstruction des fichiers de démarrage UEFI depuis l'invite de commandes de WinRE." },
    { type: "recherche", titre: "clé de récupération BitLocker Active Directory retrouver", detail: "Où sont stockées les clés de récupération et comment les retrouver dans l'annuaire." },
    { type: "recherche", titre: "profil temporaire Windows ProfileList .bak réparer", detail: "La correction d'un profil temporaire par le registre." },
    { type: "recherche", titre: "analyser écran bleu WinDbg minidump analyze -v", detail: "L'ouverture d'un fichier de vidage et la lecture du diagnostic." }
  ]
});

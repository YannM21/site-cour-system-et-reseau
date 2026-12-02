COURSE.registerExos({
  id: "m02-c05",
  exercices: [
    {
      titre: "Situer la panne dans la séquence de démarrage",
      niveau: 1,
      enonce: `
<p>Pour chaque symptôme rapporté au support, indiquez l'étape de la séquence de démarrage qui a échoué (micrologiciel, gestionnaire de démarrage et BCD, noyau et pilotes, services, session et profil) et le premier outil ou la première action de réparation.</p>
<ol>
  <li>Après le logo du constructeur, le message « No bootable device » s'affiche.</li>
  <li>Un écran indique que les données de configuration de démarrage sont absentes ou contiennent des erreurs (« The boot configuration data for your PC is missing or contains errors »).</li>
  <li>Le portable affiche un écran bleu demandant une clé de récupération de 48 chiffres, au lendemain d'une mise à jour du BIOS.</li>
  <li>Juste après l'installation d'un pilote de carte réseau, le poste affiche un écran d'arrêt à chaque démarrage puis entre en « Réparation automatique ».</li>
  <li>Le logo de Windows et le cercle de chargement s'affichent, puis l'écran reste noir avec « Veuillez patienter » ; le mode sans échec, lui, aboutit au bureau.</li>
  <li>L'utilisateur ouvre sa session mais trouve un bureau vide et une notification de profil temporaire.</li>
</ol>`,
      correction: `
<table>
  <thead><tr><th>N°</th><th>Étape</th><th>Première action</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>Micrologiciel (sélection du périphérique)</td><td>Vérifier dans l'UEFI l'ordre de démarrage, la détection du disque et la cohérence du mode UEFI (m01-c03) ; ce n'est pas encore Windows</td></tr>
    <tr><td>2</td><td>Gestionnaire de démarrage et magasin BCD</td><td>WinRE : outil de redémarrage système, puis, en cas d'échec, <code>bcdboot</code> depuis l'invite de commandes</td></tr>
    <tr><td>3</td><td>Gestionnaire de démarrage : la chaîne mesurée par le TPM a changé</td><td>Retrouver la clé de récupération BitLocker par son identifiant (Active Directory, Entra ID ou Intune), après vérification de l'identité de l'utilisateur</td></tr>
    <tr><td>4</td><td>Noyau et pilotes (<code>winload</code>)</td><td>WinRE : Paramètres, mode sans échec (touche 4) pour désinstaller le pilote, ou Restauration du système ; si une mise à jour est en cause, Désinstaller des mises à jour</td></tr>
    <tr><td>5</td><td>Services et écran de connexion</td><td>Mode sans échec, puis recherche du service ou du programme de démarrage tiers fautif (démarrage minimal, m02-c03)</td></tr>
    <tr><td>6</td><td>Session et profil</td><td>Clé <code>ProfileList</code> et événement 1511 du journal Application (section 3 du cours)</td></tr>
  </tbody>
</table>
<p>Le principe : <strong>le symptôme indique l'étape, l'étape indique l'outil</strong>. Inutile de lancer une réparation du démarrage pour un problème de profil, ni de réinstaller Windows pour un disque absent de l'ordre de démarrage.</p>
<p><strong>Erreurs fréquentes</strong> : traiter le cas 3 comme une panne de disque ; appuyer sur <kbd>F8</kbd> au démarrage, touche qui n'est plus captée par défaut ; dans le cas 5, conclure que Windows est « cassé » alors que le mode sans échec prouve que le système de base fonctionne.</p>`
    },
    {
      titre: "Interpréter les écrans d'arrêt de deux postes",
      niveau: 2,
      enonce: `
<p>Deux postes redémarrent de façon inattendue. Vous relevez les événements 1001 de la source BugCheck des deux dernières semaines (exemple représentatif, paramètres abrégés).</p>
<p><strong>Poste A : PC-SIE-008</strong> (le Moniteur de fiabilité montre l'installation d'un nouveau pilote Wi-Fi le 9 novembre)</p>
<pre class="terminal">10/11/2026 09:14  L’ordinateur a redémarré après une vérification d’erreur. La vérification d’erreur était : 0x000000d1 (...). Un vidage a été enregistré dans : C:&#92;WINDOWS&#92;Minidump&#92;111026-9031-01.dmp.
12/11/2026 15:42  ... 0x000000d1 (...) ... Minidump&#92;111226-8765-01.dmp.
17/11/2026 11:03  ... 0x000000d1 (...) ... Minidump&#92;111726-9218-01.dmp.
Écran affiché par l'utilisateur le 17/11 : DRIVER_IRQL_NOT_LESS_OR_EQUAL, module : wlanadpx64.sys</pre>
<p><strong>Poste B : PC-GRE-003</strong> (aucune installation récente)</p>
<pre class="terminal">05/11/2026 10:21  ... 0x0000001a (...) ...
08/11/2026 16:55  ... 0x00000050 (...) ...
13/11/2026 08:47  ... 0x0000000a (...) ...
18/11/2026 14:30  ... 0x0000001a (...) ...</pre>
<ol>
  <li>Nommez chaque code d'arrêt à l'aide du cours.</li>
  <li>Quelle piste privilégiez-vous pour chaque poste ? Justifiez par le raisonnement du cours, pas seulement par la table des codes.</li>
  <li>Décrivez les actions pour le poste A, de la vérification à la clôture.</li>
  <li>Décrivez les actions pour le poste B, et dites comment lire le résultat du test de mémoire.</li>
  <li>Où se trouvent les fichiers de vidage, et que pouvez-vous en tirer avec WinDbg ?</li>
</ol>`,
      correction: `
<ol>
  <li><code>0xD1</code> : DRIVER_IRQL_NOT_LESS_OR_EQUAL ; <code>0x1A</code> : MEMORY_MANAGEMENT ; <code>0x50</code> : PAGE_FAULT_IN_NONPAGED_AREA ; <code>0x0A</code> : IRQL_NOT_LESS_OR_EQUAL.</li>
  <li><strong>Poste A : piste logicielle (pilote).</strong> Des écrans d'arrêt <strong>toujours identiques</strong>, qui désignent le <strong>même module</strong> (<code>wlanadpx64.sys</code>, un pilote Wi-Fi), apparus juste après l'installation de ce pilote d'après le Moniteur de fiabilité. <strong>Poste B : piste matérielle.</strong> Des codes <strong>variés</strong>, sans pilote commun ni installation récente : la mémoire vive est la première suspecte (0x1A et 0x50 la citent explicitement), puis la température, l'alimentation et le disque.</li>
  <li>Poste A : dans le Gestionnaire de périphériques, onglet Pilote de la carte Wi-Fi, <strong>Restaurer le pilote</strong> (version précédente). Si l'option est grisée, désinstaller l'appareil avec « Tenter de supprimer le pilote de ce périphérique », ou retirer le paquet avec <code>pnputil /delete-driver oemNN.inf /uninstall</code> après l'avoir identifié par <code>pnputil /enum-drivers</code>, puis installer la version validée du constructeur. Empêcher Windows Update de réinstaller ce pilote (stratégie excluant les pilotes, en entreprise). Surveiller quelques jours avec le Moniteur de fiabilité, puis clôturer en documentant le pilote et sa version, et vérifier si d'autres postes du même modèle ont reçu ce pilote.</li>
  <li>Poste B : lancer le <strong>Diagnostic de mémoire Windows</strong> (<code>mdsched</code>), qui redémarre le poste pour le test. Le résultat est consigné dans le <strong>journal Système</strong>, source <strong>MemoryDiagnostics-Results</strong> : un message indiquant qu'aucune erreur n'a été détectée, ou des erreurs matérielles à traiter avec le constructeur (remplacement de barrette). Si la mémoire est saine, contrôler la température, l'alimentation et le disque avec les outils du chapitre m01-c04, et vérifier l'image de Windows avec DISM et sfc (m02-c04).</li>
  <li>Les petits fichiers de vidage sont dans <code>C:&#92;Windows&#92;Minidump</code>, le vidage complet par défaut dans <code>C:&#92;Windows&#92;MEMORY.DMP</code> (réglage dans <code>sysdm.cpl</code>, Paramètres système avancés, Démarrage et récupération). Dans <strong>WinDbg</strong> (gratuit, Microsoft Store), on ouvre le fichier et la commande <code>!analyze -v</code> désigne en général le module probablement en cause (lignes <code>MODULE_NAME</code> et <code>IMAGE_NAME</code>). Pour un technicien, l'essentiel est de récupérer ces fichiers et de repérer un pilote tiers récurrent ; l'analyse fine relève du niveau supérieur ou de l'éditeur.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : chercher la cause dans une application qui plante (une application ne provoque pas d'écran d'arrêt) ; remplacer la mémoire du poste A ; réinstaller Windows sur le poste B alors que le matériel est suspect.</p>`
    },
    {
      titre: "Réparer un profil temporaire",
      niveau: 2,
      enonce: `
<p>Lundi matin, <code>l.petit</code> (service Commercial) appelle : « Mon bureau est vide et Windows dit que je suis connecté avec un profil temporaire. » Vendredi soir, le poste <code>PC-SIE-031</code> a été coupé par une panne de courant pendant la déconnexion. Après avoir déconnecté l'utilisateur, vous ouvrez une session d'administration et relevez (SID fictif, exemple représentatif) :</p>
<pre class="terminal">PS C:&#92;&gt; Get-ChildItem -Path 'HKLM:&#92;SOFTWARE&#92;Microsoft&#92;Windows NT&#92;CurrentVersion&#92;ProfileList' |
&gt;&gt;     Select-Object PSChildName, @{ Name = 'Chemin'; Expression = { $_.GetValue('ProfileImagePath') } }

PSChildName                                       Chemin
-----------                                       ------
S-1-5-18                                          C:&#92;WINDOWS&#92;system32&#92;config&#92;systemprofile
S-1-5-19                                          C:&#92;WINDOWS&#92;ServiceProfiles&#92;LocalService
S-1-5-20                                          C:&#92;WINDOWS&#92;ServiceProfiles&#92;NetworkService
S-1-5-21-1004336348-1177238915-682003330-1107     C:&#92;Users&#92;TEMP
S-1-5-21-1004336348-1177238915-682003330-1107.bak C:&#92;Users&#92;l.petit</pre>
<p>Le journal Application contient un événement 1511 : « Windows ne peut pas trouver le profil local et tente de vous connecter avec un profil temporaire. Les modifications effectuées à ce profil seront perdues lorsque vous vous déconnecterez. »</p>
<ol>
  <li>Expliquez ce que montre la sortie.</li>
  <li>Que dites-vous à l'utilisateur en premier, et que faites-vous des fichiers qu'il a enregistrés ce matin sur son bureau ?</li>
  <li>Écrivez la procédure de réparation par le registre, avec les commandes PowerShell correspondantes.</li>
  <li>Dans quel cas recréez-vous plutôt le profil, et comment le supprimez-vous proprement ?</li>
  <li>Un collègue propose de « supprimer le dossier <code>C:&#92;Users&#92;l.petit</code> dans l'Explorateur pour que Windows recrée un profil propre ». Qu'en pensez-vous ?</li>
</ol>`,
      correction: `
<ol>
  <li>Deux sous-clés pour le <strong>même SID</strong> : Windows a jugé le profil d'origine inutilisable, a renommé sa clé en <code>.bak</code> (elle pointe toujours vers <code>C:&#92;Users&#92;l.petit</code>) et a créé une nouvelle clé qui mène au <strong>profil temporaire</strong> <code>C:&#92;Users&#92;TEMP</code>. C'est la signature classique du problème, confirmée par l'événement 1511 de la source User Profile Service.</li>
  <li>Le <strong>rassurer</strong> : ses fichiers sont en général intacts dans <code>C:&#92;Users&#92;l.petit</code> (à vérifier). Le prévenir que tout ce qu'il a enregistré <strong>sur le bureau temporaire</strong> ce matin sera effacé à la déconnexion : <strong>avant</strong> de le déconnecter, on copie ces fichiers sur le partage du service.</li>
  <li>Procédure, utilisateur déconnecté, dans une console PowerShell élevée :
<pre><code class="lang-powershell">$liste = 'HKLM:&#92;SOFTWARE&#92;Microsoft&#92;Windows NT&#92;CurrentVersion&#92;ProfileList'
$sid   = 'S-1-5-21-1004336348-1177238915-682003330-1107'

# 1. Sauvegarder la clé ProfileList dans le ticket
reg.exe export 'HKLM&#92;SOFTWARE&#92;Microsoft&#92;Windows NT&#92;CurrentVersion&#92;ProfileList' 'C:&#92;Temp&#92;ProfileList-avant.reg' /y

# 2. Vérifier que le dossier de profil et sa ruche sont présents
Test-Path -Path 'C:&#92;Users&#92;l.petit&#92;NTUSER.DAT'

# 3. Supprimer la sous-clé sans suffixe (celle qui mène au profil temporaire)
Remove-Item -Path "$liste&#92;$sid" -Recurse

# 4. Retirer le suffixe .bak de la sous-clé d'origine
Rename-Item -Path "$liste&#92;$sid.bak" -NewName $sid

# 5. Contrôler le chemin et remettre à zéro les valeurs d'état
Get-ItemProperty -Path "$liste&#92;$sid" | Select-Object ProfileImagePath, State, RefCount
Set-ItemProperty -Path "$liste&#92;$sid" -Name State -Value 0
Set-ItemProperty -Path "$liste&#92;$sid" -Name RefCount -Value 0</code></pre>
  Si le dossier de profil avait été renommé (par exemple <code>l.petit.DURAND</code>), on corrigerait <code>ProfileImagePath</code> en conséquence. On redémarre le poste, l'utilisateur se reconnecte et retrouve son environnement ; on recopie si besoin les fichiers sauvés le matin. La même intervention peut se faire dans <code>regedit</code> (Supprimer, Renommer, double-clic sur les valeurs).</li>
  <li>On <strong>recrée le profil</strong> quand la ruche <code>NTUSER.DAT</code> est endommagée ou que la réparation échoue. On sauvegarde d'abord les données du profil (bureau, documents, favoris, signatures de messagerie, fichiers des applications métier), puis on supprime le profil <strong>proprement</strong>, ce qui retire à la fois le dossier et la clé ProfileList : <code>sysdm.cpl</code>, Paramètres système avancés, Profil des utilisateurs, bouton Supprimer, ou :
<pre><code class="lang-powershell">Get-CimInstance -ClassName Win32_UserProfile -Filter "LocalPath='C:&#92;&#92;Users&#92;&#92;l.petit'" | Remove-CimInstance</code></pre>
  Dans le filtre WQL, la barre oblique inverse est doublée. À la connexion suivante, Windows crée un profil neuf, dans lequel on recopie les données.</li>
  <li>C'est l'erreur à ne pas faire : la clé ProfileList resterait en place et pointerait vers un dossier inexistant, ce qui mène <strong>précisément au profil temporaire</strong>. En entreprise, la redirection de dossiers et les partages sur <code>SRV-FIC01</code> (m10-c06) limitent l'enjeu d'un profil perdu.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : intervenir alors que l'utilisateur est encore connecté (ruche verrouillée) ; supprimer la clé <code>.bak</code> au lieu de l'autre ; oublier d'exporter ProfileList avant de la modifier ; déconnecter l'utilisateur avant d'avoir sauvé ses fichiers du bureau temporaire.</p>`
    },
    {
      titre: "Reconstruire le démarrage d'un poste chiffré depuis WinRE",
      niveau: 3,
      enonce: `
<p>Après une coupure de courant, le portable <code>PC-GRE-006</code> affiche un écran indiquant que les données de configuration de démarrage sont absentes ou endommagées. L'outil de redémarrage système de WinRE a échoué. Vous démarrez sur une clé d'installation de Windows 11, choisissez « Réparer l'ordinateur », puis l'invite de commandes. Le poste est chiffré par BitLocker. Vous obtenez (exemple représentatif) :</p>
<pre class="terminal">X:&#92;Sources&gt; manage-bde -status
(...)
Volume D: [Windows]
[Volume du système d'exploitation]
    Taille :                  237,81 Go
    Méthode de chiffrement :  XTS-AES 128
    État du verrou :          Verrouillé
(...)

X:&#92;Sources&gt; diskpart
DISKPART&gt; list volume

  N° volume   Ltr  Nom          Fs     Type        Taille   Statut     Info
  ----------  ---  -----------  -----  ----------  -------  ---------  --------
  Volume 0     C   CCCOMA_X64F  NTFS   Amovible      29 G   Sain
  Volume 1     D   Windows      NTFS   Partition    237 G   Sain
  Volume 2         SYSTEM       FAT32  Partition    100 M   Sain       Caché
  Volume 3     E                NTFS   Partition   1024 M   Sain       Caché</pre>
<ol>
  <li>Pourquoi le volume Windows est-il en D: et pourquoi ne pouvez-vous pas encore lancer de réparation dessus ?</li>
  <li>Où trouvez-vous la clé de récupération, et quelles précautions prenez-vous avant de l'utiliser ?</li>
  <li>Écrivez la suite complète de commandes jusqu'à la reconstruction des fichiers de démarrage, en identifiant chaque volume.</li>
  <li>Un collègue vous conseille <code>bootrec /fixboot</code> et <code>bootrec /rebuildbcd</code>. Que lui répondez-vous ?</li>
  <li>Après le redémarrage, que faites-vous de la clé de récupération utilisée, et que vérifiez-vous dans la préparation des postes pour la prochaine fois ?</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Dans WinRE, les lettres de lecteur ne sont pas celles de Windows</strong> : ici la clé d'installation a pris C:, le volume Windows D:, et la partition système EFI n'a pas de lettre. Le volume D: est <strong>verrouillé</strong> par BitLocker : tant qu'il n'est pas déverrouillé, <code>bcdboot</code>, <code>chkdsk</code> ou la copie de fichiers ne peuvent pas y accéder.</li>
  <li>L'écran de récupération et <code>manage-bde</code> affichent un <strong>identifiant de clé</strong> qui permet de retrouver la bonne clé de 48 chiffres : dans <strong>Active Directory</strong> (onglet « Récupération BitLocker » de l'objet ordinateur, si une stratégie impose la sauvegarde des clés ; consultable avec les RSAT), dans <strong>Microsoft Entra ID ou Intune</strong> pour un poste géré dans le cloud. Précautions : vérifier l'identité de l'utilisateur avant de dicter une clé, et considérer qu'une clé communiquée doit être renouvelée.</li>
  <li>
<pre><code class="lang-cmd">rem 1. Déverrouiller le volume Windows avec la clé de récupération
manage-bde -unlock D: -RecoveryPassword 111111-222222-333333-444444-555555-666666-777777-888888
manage-bde -status D:

rem 2. Donner une lettre à la partition système EFI (FAT32, 100 Mo, volume 2)
diskpart
list volume
select volume 2
assign letter=S
exit

rem 3. Vérifier que D: contient bien Windows
dir D:&#92;Windows

rem 4. Recréer les fichiers de démarrage UEFI et un magasin BCD neuf sur la partition EFI
bcdboot D:&#92;Windows /s S: /f UEFI</code></pre>
  Identification des volumes : le volume 0 est la clé d'installation (Amovible), le volume 1 la partition Windows (NTFS, grande taille), le volume 2 la <strong>partition système EFI</strong> (FAT32, environ 100 Mo), le volume 3 la partition de récupération (NTFS, 1 Go). La clé de récupération de l'exemple est fictive. <code>bcdboot</code> doit répondre que les fichiers de démarrage ont été créés ; on ferme l'invite, on retire la clé USB et l'on redémarre.</li>
  <li><code>bootrec</code> date de l'époque du BIOS et du MBR : sur un poste UEFI, <code>bootrec /fixboot</code> répond souvent « Accès refusé ». Sur un poste UEFI moderne, <strong><code>bcdboot</code> est l'outil de référence</strong>.</li>
  <li>La clé ayant été utilisée (et peut-être dictée), on la <strong>renouvelle</strong> et l'on s'assure que la nouvelle est sauvegardée de façon centralisée. Pour les autres postes : vérifier dans la procédure de préparation que <strong>WinRE est activé</strong> (<code>reagentc /info</code>) et que les clés BitLocker sont bien sauvegardées dans l'annuaire ; noter l'incident (coupure de courant) et proposer un onduleur si le cas se répète.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : lancer <code>bcdboot C:&#92;Windows</code> par habitude alors que C: est la clé USB ; assigner la lettre à la partition de récupération au lieu de la partition EFI ; oublier que le volume est verrouillé et conclure que les fichiers ont disparu.</p>`
    },
    {
      titre: "Diagnostiquer avec méthode un poste devenu lent",
      niveau: 3,
      enonce: `
<p>Ticket : « Mon PC est très lent depuis lundi, surtout le matin. » Le poste est <code>PC-SIE-015</code> (Windows 11, 16 Go, SSD de 256 Go) de <code>j.martin</code>, au service Comptabilité. Ses collègues ne se plaignent de rien. L'utilisateur précise qu'il « éteint son PC tous les soirs ». Vous obtenez dans une console élevée (exemple représentatif) :</p>
<pre class="terminal">PS C:&#92;&gt; Get-Volume -DriveLetter C | Select-Object DriveLetter, @{ Name = 'Libre (Go)'; Expression = { [math]::Round($_.SizeRemaining / 1GB, 1) } }

DriveLetter Libre (Go)
----------- ----------
          C        2,1

PS C:&#92;&gt; Get-Process | Sort-Object -Property CPU -Descending | Select-Object -First 4 Name, Id, CPU

Name          Id        CPU
----          --        ---
MsMpEng     4120  18734,52
SyncPhotos  9312   6120,88
explorer    6640   2210,40
msedge     11208   1405,16

PS C:&#92;&gt; (Get-CimInstance -ClassName Win32_OperatingSystem).LastBootUpTime

mercredi 28 octobre 2026 08:12:44

PS C:&#92;&gt; Get-WinEvent -FilterHashtable @{ LogName = 'Microsoft-Windows-Diagnostics-Performance/Operational'; Id = 100 } -MaxEvents 1 | Select-Object -ExpandProperty Message
Windows a démarré :
    Durée du démarrage   :  248711ms
(...)</pre>
<p>Nous sommes le jeudi 19 novembre 2026. Le Moniteur de fiabilité indique l'installation, le lundi 16 novembre, d'un logiciel « SyncPhotos ».</p>
<ol>
  <li>Avant toute mesure, quelles questions de qualification posez-vous ? Que vous apprennent déjà les éléments du ticket ?</li>
  <li>Interprétez chacune des quatre sorties. Attention aux pièges.</li>
  <li>Quelle est la cause la plus probable de la dégradation depuis lundi, et quels facteurs aggravants relevez-vous ?</li>
  <li>Proposez les actions dans l'ordre, et ce que vous écrivez dans le ticket.</li>
</ol>`,
      correction: `
<ol>
  <li>Les quatre questions du cours : <strong>quoi</strong> (tout le poste, une application, l'ouverture de session, les fichiers du serveur ?), <strong>depuis quand</strong>, <strong>quand</strong> (en permanence, au démarrage, à heure fixe ?), <strong>qui</strong> (un seul utilisateur, tout le service ?). Le ticket répond déjà en partie : <strong>brutalement depuis lundi</strong>, donc une cause datée probable ; <strong>surtout le matin</strong>, donc au démarrage ou à l'ouverture de session ; <strong>un seul poste</strong>, les collègues n'ayant rien, donc ni le réseau ni les serveurs.</li>
  <li>
    <ul>
      <li><strong>2,1 Go libres</strong> sur 256 Go : disque système presque plein, cause classique de lenteurs, d'échecs de mise à jour et de plantages.</li>
      <li><strong>Get-Process</strong> : la colonne <code>CPU</code> est un <strong>temps processeur cumulé en secondes</strong> depuis le lancement de chaque processus, pas un pourcentage instantané. <code>MsMpEng</code> (Microsoft Defender) arrive en tête parce qu'il tourne depuis longtemps ; ce n'est pas une preuve qu'il est en cause aujourd'hui. Le Gestionnaire des tâches est plus parlant pour l'instant présent. En revanche, <code>SyncPhotos</code>, installé lundi, a déjà cumulé beaucoup de temps processeur.</li>
      <li><strong>LastBootUpTime</strong> au 28 octobre alors que l'utilisateur « éteint tous les soirs » : c'est l'effet du <strong>démarrage rapide</strong>. La commande Arrêter n'arrête pas complètement Windows ; le noyau et les pilotes sont enregistrés sur le disque et le poste n'a pas fait de démarrage complet depuis trois semaines.</li>
      <li><strong>Événement 100</strong> : le dernier démarrage a duré <strong>près de 249 secondes</strong> (plus de quatre minutes), ce qui confirme le « surtout le matin ».</li>
    </ul>
  </li>
  <li>Cause la plus probable : le logiciel <strong>SyncPhotos</strong>, installé lundi (date de début des symptômes), qui se lance au démarrage et synchronise des photos, ce qui consomme processeur et disque et remplit le SSD. Facteurs aggravants : le disque presque plein, et l'absence de démarrage complet depuis trois semaines.</li>
  <li>Actions :
    <ol>
      <li>Gestionnaire des tâches, page <strong>Applications de démarrage</strong> : vérifier l'impact de SyncPhotos et le désactiver ; contrôler aussi les clés <code>Run</code> (m02-c04). Consulter le journal Diagnostics-Performance pour les événements qui citent les applications ayant ralenti le démarrage.</li>
      <li>Si le logiciel est personnel et non autorisé, le <strong>désinstaller</strong> conformément à la charte, et rappeler que les utilisateurs ne devraient pas avoir les droits d'installation (m02-c02).</li>
      <li>Libérer de l'espace : Assistant Stockage, fichiers temporaires, photos synchronisées à déplacer ; viser moins de 85 % d'occupation.</li>
      <li>Demander à l'utilisateur de faire <strong>Redémarrer</strong> (et non Arrêter puis rallumer), puis vérifier le nouveau <code>LastBootUpTime</code> et la durée du démarrage suivant.</li>
      <li>Mesurer de nouveau le lendemain matin ; si la lenteur persiste, Moniteur de ressources et démarrage minimal (m02-c03).</li>
    </ol>
  Dans le ticket : symptôme, qualification, mesures relevées (espace, durée de démarrage, date du dernier démarrage complet), cause identifiée, actions et résultat avant/après.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : lire la colonne CPU de <code>Get-Process</code> comme un pourcentage et accuser l'antivirus ; « nettoyer » le poste au hasard sans relier le début des symptômes à un changement daté ; demander à l'utilisateur d'éteindre et rallumer en croyant obtenir un démarrage complet.</p>`
    },
    {
      titre: "Choisir la réparation la moins destructrice",
      niveau: 3,
      enonce: `
<p>Le 14 décembre 2026, le support gère quatre situations. Pour chacune, choisissez l'action adaptée en remontant le moins possible l'échelle d'escalade du cours, donnez les commandes ou le chemin dans l'interface, et précisez les précautions.</p>
<ol>
  <li><strong>Situation A.</strong> Depuis la cumulative de décembre, installée le 8 décembre sur les postes du service Informatique (anneau pilote), un logiciel métier affiche ses menus en désordre. Il s'agit d'une modification non liée à la sécurité.</li>
  <li><strong>Situation B.</strong> Sur un poste référent, la même cumulative empêche l'impression des bons de livraison ; aucun correctif ni contournement n'est encore publié, et le service Exploitation est bloqué.</li>
  <li><strong>Situation C.</strong> Un poste est passé en 25H2 par une mise à jour de fonctionnalités complète il y a quinze jours ; une application de cartographie ne fonctionne plus et l'éditeur annonce un correctif dans deux mois.</li>
  <li><strong>Situation D.</strong> Un poste accumule des erreurs inexplicables depuis des semaines ; DISM <code>/RestoreHealth</code> avec une source locale puis <code>sfc /scannow</code> n'ont rien résolu ; les données de l'utilisateur sont sur <code>SRV-FIC01</code>, mais il utilise trois applications installées localement.</li>
</ol>
<p>Pour la situation D, comparez les options « Réinstaller maintenant » (Résoudre les problèmes à l'aide de Windows Update), « Réinitialiser ce PC » et le redéploiement, puis listez les quatre vérifications à faire avant toute réinstallation.</p>`,
      correction: `
<ol>
  <li><strong>A : vérifier d'abord la restauration des problèmes connus (KIR).</strong> Pour une régression causée par une modification non liée à la sécurité, Microsoft peut désactiver la modification fautive à distance, sans désinstaller la mise à jour ; sur un parc géré par stratégie de groupe, il publie parfois un modèle de stratégie spécifique. On consulte la page des problèmes connus de la version (tableau de bord d'intégrité des versions de Windows) et l'on <strong>suspend</strong> le déploiement vers les anneaux suivants en attendant.</li>
  <li><strong>B : désinstaller la cumulative sur le poste touché</strong>, comme mesure temporaire. Chemin : Paramètres, Windows Update, Historique des mises à jour, <strong>Désinstaller des mises à jour</strong>. En ligne de commande, <code>wusa /uninstall</code> ne fonctionne plus sur les cumulatives livrées en paquet combiné avec la pile de maintenance ; on passe par DISM :
<pre><code class="lang-cmd">rem Trouver le nom exact du paquet de la cumulative
DISM /Online /Get-Packages /Format:Table
rem Le retirer (nom relevé dans la liste précédente)
DISM /Online /Remove-Package /PackageName:&lt;nom du paquet&gt;</code></pre>
  Précautions : <strong>suspendre</strong> les mises à jour sur ce poste et l'anneau suivant, sinon la cumulative revient ; la désinstallation retire aussi les correctifs de sécurité du mois : c'est temporaire, à documenter et à suivre jusqu'au correctif de Microsoft.</li>
  <li><strong>C : le retour à la version précédente n'est plus possible</strong> par Paramètres, Système, Récupération : il n'est proposé que pendant <strong>10 jours</strong> par défaut. On aurait pu allonger ce délai avant la migration (<code>DISM /Online /Set-OSUninstallWindow /Value:30</code>, 60 jours au plus ; <code>DISM /Online /Get-OSUninstallWindow</code> pour le lire). Options réalistes : contournement avec l'éditeur, poste de remplacement resté dans la version précédente le temps du correctif, ou redéploiement du poste depuis l'image de la version précédente, en sachant qu'une version a une date de fin de support. Leçon pour les migrations suivantes : tester les applications métier sur un poste pilote et allonger la fenêtre de retour arrière.</li>
  <li><strong>D : réinstaller en conservant tout.</strong> L'option <strong>« Réinstaller maintenant »</strong> (Paramètres, Système, Récupération, Résoudre les problèmes à l'aide de Windows Update), ou une <strong>mise à niveau sur place</strong> depuis une ISO de la même version (<code>setup.exe</code> lancé depuis Windows, en conservant fichiers et applications), remplace intégralement les fichiers système en conservant applications, fichiers et réglages : c'est l'étape suivante logique après l'échec de DISM et sfc. <strong>Réinitialiser ce PC</strong> va plus loin : « Conserver mes fichiers » supprime les applications et les réglages, « Supprimer tout » efface tout ; la source peut être le cloud (plus fiable si l'image locale est endommagée) ou locale. Le <strong>redéploiement</strong> (image standard ou Autopilot) redonne un poste conforme aux standards de l'entreprise, ce que ne fait pas une réinitialisation grand public ; avec des données sur le serveur, il devient souvent plus rapide qu'un diagnostic prolongé.</li>
</ol>
<p><strong>Avant toute réinstallation</strong> : 1) les <strong>données</strong> de l'utilisateur sont sauvegardées ; 2) la <strong>clé de récupération BitLocker</strong> est connue ; 3) les <strong>applications</strong> à réinstaller et leurs licences sont listées ; 4) la <strong>licence de Windows</strong> se réactivera automatiquement (licence numérique liée au matériel).</p>
<p><strong>Erreurs fréquentes</strong> : réinitialiser un poste pour un problème qu'une désinstallation de mise à jour aurait réglé ; désinstaller une cumulative sans suspendre les mises à jour ; redéployer sans noter ce qui a été observé, au risque de voir la panne revenir sur d'autres postes.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Un poste affiche « The boot configuration data for your PC is missing or contains errors » et l'outil de redémarrage système a échoué. Quel outil utilisez-vous depuis l'invite de commandes de WinRE ?", choix: ["sfc /scannow, lancé depuis l'invite de commandes de WinRE sur le volume Windows", "bcdboot, après avoir identifié les volumes avec diskpart", "chkdsk /r", "Get-WinEvent"], bonne: 1, explication: "Le message désigne le magasin BCD, lu par le gestionnaire de démarrage : bcdboot recrée les fichiers de démarrage et un BCD neuf sur la partition système EFI. sfc répare les fichiers système d'un Windows démarré, chkdsk le système de fichiers, et Get-WinEvent n'existe pas dans l'invite de WinRE." },
      { q: "Depuis une session ouverte, quelle commande redémarre directement dans l'environnement de récupération WinRE ?", choix: ["shutdown /s /hybrid /t 0", "bcdedit /enum", "shutdown /r /o /t 0", "msconfig /safe"], bonne: 2, explication: "shutdown /r /o /t 0 redémarre vers les options de démarrage avancées de WinRE. /s arrête le poste, bcdedit /enum affiche la configuration de démarrage, et msconfig n'a pas d'option /safe." },
      { q: "Le problème disparaît en mode sans échec. Qu'en concluez-vous ?", choix: ["Le matériel est défaillant", "Windows doit être réinstallé", "Le profil de l'utilisateur est corrompu, car le mode sans échec ouvre la session avec un profil temporaire", "La cause est probablement un pilote, un service ou un programme de démarrage tiers"], bonne: 3, explication: "Le mode sans échec ne charge qu'un jeu minimal de pilotes et de services Microsoft. Si le problème disparaît, un élément tiers est en cause ; s'il persiste, on s'oriente vers le système lui-même ou le matériel." },
      { q: "Dans PowerShell, bcdedit /set {current} safeboot minimal échoue. Pourquoi ?", choix: ["Les accolades délimitent un bloc de script dans PowerShell : il faut lancer bcdedit depuis cmd.exe ou écrire '{current}' entre guillemets simples", "bcdedit n'existe plus dans Windows 11", "Il faut redémarrer avant", "L'option safeboot est réservée à Windows Server"], bonne: 0, explication: "Dans PowerShell, {current} est interprété comme un bloc de script. Entre guillemets simples, ou dans cmd.exe, l'identifiant est transmis tel quel. bcdedit existe toujours et safeboot fonctionne sur Windows 11." },
      { q: "Un technicien a forcé le mode sans échec avec bcdedit pour un dépannage. Que doit-il faire à la fin ?", choix: ["Rien : l'option safeboot posée par bcdedit s'annule d'elle-même au redémarrage suivant, comme le choix ponctuel par la touche 4 de WinRE", "Retirer l'option avec bcdedit /deletevalue {current} safeboot, sinon le poste redémarre en mode sans échec à chaque fois", "Réinstaller Windows", "Désactiver BitLocker"], bonne: 1, explication: "Une option safeboot posée par bcdedit (ou par msconfig) reste active à chaque démarrage tant qu'on ne la retire pas. Rien ne justifie une réinstallation ni la désactivation de BitLocker." },
      { q: "Dans l'invite de commandes de WinRE, dir C:\\Windows échoue alors que Windows est bien installé. Que faites-vous ?", choix: ["Vous concluez que Windows a été supprimé", "Vous lancez immédiatement une réinitialisation du PC depuis WinRE, car un dossier Windows introuvable signifie que l'installation est perdue", "Vous identifiez les volumes avec diskpart puis list volume : dans WinRE, les lettres de lecteur ne sont pas celles de Windows", "Vous formatez C:"], bonne: 2, explication: "Dans WinRE, le volume Windows peut apparaître sous une autre lettre (souvent D:), et la partition EFI n'a pas de lettre. diskpart list volume permet d'identifier chaque volume par son système de fichiers, sa taille et son nom." },
      { q: "Sur un poste UEFI, bootrec /fixboot répond « Accès refusé ». Que faites-vous ?", choix: ["Vous utilisez bcdboot, l'outil de référence sur un poste UEFI moderne", "Vous relancez bootrec en mode sans échec", "Vous convertissez le disque en MBR", "Vous désactivez définitivement le démarrage sécurisé dans l'UEFI, puis relancez bootrec /fixboot"], bonne: 0, explication: "bootrec date de l'époque du BIOS et du MBR et échoue souvent sur un poste UEFI ; bcdboot recrée les fichiers de démarrage sur la partition système EFI. Convertir en MBR ou désactiver le démarrage sécurisé rendrait le poste non conforme à Windows 11." },
      { q: "Le technicien doit installer à distance une mise à jour du BIOS sur des portables chiffrés par BitLocker. Que fait-il avant ?", choix: ["Il déchiffre complètement les disques", "Il suspend la protection avec Suspend-BitLocker -MountPoint 'C:' -RebootCount 1", "Il efface le TPM", "Rien : BitLocker ne réagit pas aux mises à jour du BIOS lorsqu'elles sont signées par le constructeur"], bonne: 1, explication: "Une mise à jour du micrologiciel modifie la chaîne de démarrage mesurée par le TPM et déclenche l'écran de récupération. La suspension laisse le disque chiffré mais stocke temporairement la clé en clair le temps du nombre de redémarrages indiqué. Effacer le TPM provoquerait au contraire la demande de clé." },
      { q: "Un poste subit en deux semaines des écrans d'arrêt aux codes 0x1A, 0x50, 0x0A et de nouveau 0x1A, sans pilote commun ni installation récente. Quelle piste privilégiez-vous ?", choix: ["Un pilote récemment installé, même si aucune installation récente n'apparaît dans le Moniteur de fiabilité", "Le profil de l'utilisateur", "Une mise à jour de Windows", "Le matériel, en commençant par la mémoire vive avec le Diagnostic de mémoire Windows (mdsched)"], bonne: 3, explication: "Des codes variés sans module commun orientent vers le matériel ; la mémoire vive est la première suspecte, puis la température, l'alimentation et le disque. Des écrans identiques citant le même pilote orienteraient au contraire vers ce pilote." },
      { q: "Un utilisateur dit avoir eu « un écran bleu » à cause de son tableur qui a planté. Que lui répondez-vous intérieurement ?", choix: ["C'est fréquent, les applications provoquent souvent des écrans d'arrêt", "C'est impossible, Windows ne s'arrête jamais", "Une application qui plante ne provoque pas d'écran d'arrêt : seul un composant en mode noyau (pilote, noyau) ou un défaut matériel en est la cause", "Il faut réinstaller le tableur"], bonne: 2, explication: "Une application en mode utilisateur qui plante laisse un événement 1000 dans le journal Application, sans arrêter le système. L'écran d'arrêt est réservé aux erreurs du noyau, d'un pilote ou du matériel ; on cherche l'événement 1001 BugCheck pour connaître le code." },
      { q: "Dans la clé ProfileList, vous trouvez deux sous-clés pour le même SID, dont l'une se termine par .bak et pointe vers C:\\Users\\l.petit. Quelle est la bonne réparation ?", choix: ["Après export de la clé, supprimer la sous-clé sans suffixe, retirer .bak de l'autre, vérifier ProfileImagePath et remettre State et RefCount à 0", "Supprimer la sous-clé .bak", "Supprimer le dossier C:\\Users\\l.petit", "Recréer le compte l.petit"], bonne: 0, explication: "La sous-clé .bak est celle du profil d'origine ; l'autre mène au profil temporaire. Supprimer la .bak ou le dossier ferait perdre le profil, et recréer le compte changerait son SID, donc tous ses droits." },
      { q: "Pourquoi ne faut-il jamais supprimer un dossier de profil directement dans l'Explorateur ?", choix: ["Parce que l'Explorateur refuse toujours", "Parce que la clé ProfileList resterait et pointerait vers un dossier inexistant, ce qui mène au profil temporaire", "Parce que cela supprime aussi le compte de l'utilisateur dans la base SAM, avec son SID et toutes ses autorisations NTFS", "Parce que cela désactive BitLocker"], bonne: 1, explication: "Supprimer le dossier laisse la clé ProfileList en place. On supprime un profil proprement par sysdm.cpl (Profil des utilisateurs) ou par Remove-CimInstance sur Win32_UserProfile, qui retirent le dossier et la clé. Le compte lui-même n'est pas supprimé." },
      { q: "Un utilisateur « éteint son PC tous les soirs », mais le Gestionnaire des tâches affiche une durée de fonctionnement de 20 jours. Que demandez-vous ?", choix: ["De débrancher le poste chaque soir après l'arrêt, pour que le démarrage suivant soit à coup sûr un démarrage complet du noyau", "De désactiver Windows Update", "D'utiliser Redémarrer, qui effectue toujours un démarrage complet, contrairement à Arrêter avec le démarrage rapide", "De changer de compte"], bonne: 2, explication: "Avec le démarrage rapide, activé par défaut, Arrêter enregistre la session du noyau et les pilotes sur le disque : le poste ne fait pas de démarrage complet. Redémarrer, lui, effectue toujours un démarrage complet." },
      { q: "La commande wusa /uninstall /kb:<numéro> échoue sur la dernière cumulative. Que faites-vous ?", choix: ["Vous relancez wusa en mode sans échec", "Vous supprimez les fichiers de WinSxS", "Vous réinitialisez le PC", "Vous identifiez le paquet avec DISM /Online /Get-Packages puis le retirez avec DISM /Online /Remove-Package, ou passez par l'historique des mises à jour"], bonne: 3, explication: "Les cumulatives actuelles sont livrées en paquet combiné avec la pile de maintenance, et wusa ne sait plus les désinstaller ; Microsoft indique DISM /Remove-Package. On suspend ensuite les mises à jour pour éviter la réinstallation. Réinitialiser le PC serait disproportionné." },
      { q: "Après une mise à jour de fonctionnalités, combien de temps dispose-t-on par défaut pour revenir à la version précédente de Windows 11 ?", choix: ["10 jours, délai modifiable avec DISM /Online /Set-OSUninstallWindow (60 jours au plus)", "30 jours, délai fixé par Microsoft et non modifiable, même avec DISM /Online /Set-OSUninstallWindow", "Une année", "Aucun retour n'est possible"], bonne: 0, explication: "Le retour à la version précédente est proposé 10 jours par défaut dans Paramètres, Système, Récupération. On peut lire ce délai avec /Get-OSUninstallWindow et l'allonger jusqu'à 60 jours avec /Set-OSUninstallWindow, avant que le délai n'expire." }
    ]
  },
  tp: {
    titre: "Dépanner un poste Windows 11 : démarrage, profil, plantages et lenteurs",
    duree: "3 h",
    objectif: "Explorer l'environnement de récupération, forcer puis annuler le mode sans échec, casser et reconstruire les fichiers de démarrage UEFI avec bcdboot, provoquer et réparer un profil temporaire, exploiter les journaux après un arrêt brutal et un test de mémoire, et préparer les retours arrière sur pilotes et mises à jour.",
    materiel: [
      "La VM Windows 11 Entreprise d'évaluation PC-SIE-012 (UEFI, 4 Go de RAM), avec les comptes du TP m02-c02",
      "L'ISO d'évaluation de Windows 11 Entreprise utilisée pour l'installation (démarrage sur l'ISO à l'étape 4)",
      "Un instantané récent : chaque étape risquée en prévoit un, pour pouvoir revenir en arrière en un clic",
      "Le compte local admin.local membre des Administrateurs et son mot de passe (demandé par WinRE)"
    ],
    etapes: [
      { titre: "Préparer les points de contrôle et vérifier WinRE", html: `
<p>Prenez l'instantané <code>06-avant-depannage</code>. Dans la VM, invite de commandes ou PowerShell <strong>élevé</strong> :</p>
<pre><code class="lang-powershell">reagentc /info
Get-BitLockerVolume -MountPoint 'C:' | Select-Object MountPoint, VolumeStatus, ProtectionStatus, EncryptionPercentage
Get-CimInstance -ClassName Win32_ComputerSystem | Select-Object BootupState</code></pre>
<p>Résultats attendus : <code>reagentc</code> indique que l'environnement de récupération est <strong>activé</strong> et donne son emplacement sur la partition de récupération ; <code>BootupState</code> vaut <code>Normal boot</code>. Si BitLocker est actif sur la VM, notez son état et sauvegardez sa clé de récupération avant de continuer.</p>` },
      { titre: "Explorer l'environnement de récupération", html: `
<pre><code class="lang-cmd">shutdown /r /o /t 0</code></pre>
<p>La VM redémarre dans WinRE. Parcourez <strong>Dépannage, Options avancées</strong> et relevez les options disponibles. Ouvrez l'<strong>Invite de commandes</strong> (WinRE demande de choisir un compte administrateur et son mot de passe), puis :</p>
<pre><code class="lang-cmd">diskpart
list volume
exit
dir C:&#92;
dir D:&#92;</code></pre>
<p>Notez la lettre attribuée au volume Windows dans WinRE, et constatez que la partition système EFI (FAT32, environ 100 Mo) n'a pas de lettre. Fermez l'invite et choisissez <strong>Continuer</strong> pour revenir à Windows.</p>` },
      { titre: "Forcer puis annuler le mode sans échec", html: `
<p>Dans une invite de commandes <strong>élevée</strong> (<code>cmd.exe</code>, à cause des accolades) :</p>
<pre><code class="lang-cmd">bcdedit /set {current} safeboot minimal
shutdown /r /t 0</code></pre>
<p>Le poste démarre en mode sans échec (mention dans les coins de l'écran). Vérifiez en PowerShell : <code>(Get-CimInstance Win32_ComputerSystem).BootupState</code> renvoie une valeur différente de <code>Normal boot</code>. Ouvrez le Gestionnaire de périphériques et le Gestionnaire des tâches : peu de pilotes et de services tiers sont chargés. Redémarrez une fois <strong>sans rien changer</strong> : le poste revient en mode sans échec, car l'option reste active. Annulez-la :</p>
<pre><code class="lang-cmd">bcdedit /deletevalue {current} safeboot
bcdedit /enum {current}
shutdown /r /t 0</code></pre>
<p>Enfin, testez la méthode ponctuelle : WinRE, Dépannage, Options avancées, <strong>Paramètres</strong>, Redémarrer, touche <kbd>4</kbd> ; au redémarrage suivant, le poste revient seul au démarrage normal.</p>` },
      { titre: "Casser puis reconstruire les fichiers de démarrage", html: `
<p>Prenez l'instantané <code>07-avant-bcd</code> : en cas d'échec de la réparation, vous y reviendrez. Redémarrez dans WinRE (<code>shutdown /r /o /t 0</code>), ouvrez l'invite de commandes et rendez le magasin BCD introuvable en le <strong>renommant</strong> (aucune suppression) :</p>
<pre><code class="lang-cmd">diskpart
list volume
rem sélectionnez le volume FAT32 d'environ 100 Mo (numéro relevé à l'étape 2)
select volume 2
assign letter=S
exit
attrib -h -s S:&#92;EFI&#92;Microsoft&#92;Boot&#92;BCD
ren S:&#92;EFI&#92;Microsoft&#92;Boot&#92;BCD BCD.old</code></pre>
<p>Choisissez Continuer : le démarrage échoue avec un écran de récupération signalant que les données de configuration de démarrage sont absentes ou endommagées. WinRE local n'est plus accessible, puisque le gestionnaire de démarrage ne trouve plus son magasin. Associez l'ISO de Windows 11 à la VM, démarrez dessus (touche demandée à l'écran), choisissez la langue, puis <strong>Réparer l'ordinateur</strong>, Dépannage, Invite de commandes :</p>
<pre><code class="lang-cmd">diskpart
list volume
select volume 2
assign letter=S
exit
dir D:&#92;Windows
bcdboot D:&#92;Windows /s S: /f UEFI</code></pre>
<p>Adaptez les numéros et les lettres à ce que vous observez : le volume Windows n'a pas forcément la lettre D:. Si ce volume est verrouillé par BitLocker (<code>manage-bde -status</code>), déverrouillez-le d'abord avec <code>manage-bde -unlock</code> et la clé sauvegardée à l'étape 1. <code>bcdboot</code> doit annoncer que les fichiers de démarrage ont été créés. Retirez l'ISO et redémarrez : Windows démarre. Dans une console élevée, <code>bcdedit /enum</code> montre le magasin neuf.</p>` },
      { titre: "Provoquer et réparer un profil temporaire", html: `
<p>Ouvrez une session avec <code>l.petit</code>, créez un fichier <code>essai-profil.txt</code> sur son bureau, puis <strong>déconnectez-le</strong>. Avec <code>admin.local</code>, en PowerShell élevé, exportez ProfileList puis renommez le dossier de profil, comme le ferait une manipulation malheureuse dans l'Explorateur :</p>
<pre><code class="lang-powershell">New-Item -ItemType Directory -Path 'C:&#92;Temp' -Force | Out-Null
reg.exe export 'HKLM&#92;SOFTWARE&#92;Microsoft&#92;Windows NT&#92;CurrentVersion&#92;ProfileList' 'C:&#92;Temp&#92;ProfileList-avant.reg' /y
Rename-Item -Path 'C:&#92;Users&#92;l.petit' -NewName 'l.petit.old'</code></pre>
<p>Si le renommage échoue parce qu'un fichier du profil est encore ouvert, redémarrez la VM sans ouvrir la session de <code>l.petit</code> et recommencez. Ouvrez ensuite une session avec <code>l.petit</code> : bureau vide et notification de profil temporaire. Déconnectez-le, revenez sur <code>admin.local</code> et observez :</p>
<pre><code class="lang-powershell">Get-ChildItem -Path 'HKLM:&#92;SOFTWARE&#92;Microsoft&#92;Windows NT&#92;CurrentVersion&#92;ProfileList' |
    Select-Object PSChildName, @{ Name = 'Chemin'; Expression = { $_.GetValue('ProfileImagePath') } }
Get-WinEvent -FilterHashtable @{ LogName = 'Application'; Id = 1511 } -MaxEvents 3 |
    Select-Object TimeCreated, Id, Message</code></pre>
<p>Réparez : renommez le dossier en <code>C:&#92;Users&#92;l.petit</code>, ou corrigez <code>ProfileImagePath</code> pour qu'il pointe vers <code>l.petit.old</code> ; si une sous-clé <code>.bak</code> est apparue pour le SID de <code>l.petit</code>, appliquez la procédure du cours (supprimer la clé sans suffixe, renommer la <code>.bak</code>, <code>State</code> et <code>RefCount</code> à 0). Redémarrez, reconnectez <code>l.petit</code> : son fichier <code>essai-profil.txt</code> est de retour.</p>` },
      { titre: "Exploiter les journaux après un arrêt brutal et un test de mémoire", html: `
<p>Coupez brutalement la VM depuis l'hyperviseur, redémarrez-la, puis lancez le <strong>Diagnostic de mémoire Windows</strong> : <code>mdsched</code>, « Redémarrer maintenant et rechercher les problèmes ». Après le test et le redémarrage :</p>
<pre><code class="lang-powershell">Get-WinEvent -FilterHashtable @{ LogName = 'System'; Id = 41, 6008, 1001 } -MaxEvents 5 |
    Select-Object TimeCreated, Id, ProviderName, LevelDisplayName
Get-WinEvent -FilterHashtable @{ LogName = 'System'; ProviderName = 'Microsoft-Windows-MemoryDiagnostics-Results' } -MaxEvents 1 |
    Select-Object TimeCreated, Id, Message</code></pre>
<p>Résultats attendus : un 41 et un 6008 pour la coupure, aucun 1001 (il n'y a pas eu d'écran d'arrêt), et un message du Diagnostic de mémoire indiquant qu'aucune erreur n'a été détectée. Ouvrez <code>perfmon /rel</code> et repérez ces événements sur la frise. Dans <code>sysdm.cpl</code>, Paramètres système avancés, <strong>Démarrage et récupération</strong>, relevez le type de vidage, l'emplacement du fichier de vidage et l'option de redémarrage automatique.</p>` },
      { titre: "Mesurer un démarrage et qualifier une lenteur", html: `
<pre><code class="lang-powershell">Get-Volume -DriveLetter C |
    Select-Object DriveLetter, @{ Name = 'Libre (Go)'; Expression = { [math]::Round($_.SizeRemaining / 1GB, 1) } }
Get-Process | Sort-Object -Property CPU -Descending |
    Select-Object -First 5 Name, Id, CPU, @{ Name = 'Mémoire (Mo)'; Expression = { [math]::Round($_.WorkingSet64 / 1MB) } }
(Get-CimInstance -ClassName Win32_OperatingSystem).LastBootUpTime
Get-WinEvent -FilterHashtable @{ LogName = 'Microsoft-Windows-Diagnostics-Performance/Operational'; Id = 100 } -MaxEvents 3 |
    Select-Object TimeCreated, Message</code></pre>
<p>La dernière commande exige une console élevée ; si le journal ne contient encore aucun événement 100, elle répond par l'erreur « Aucun événement… trouvé ». Comparez la colonne <code>CPU</code> (secondes cumulées) avec la page Processus du Gestionnaire des tâches (pourcentage instantané). Consultez la page Applications de démarrage. Enfin, rédigez les quatre questions de qualification que vous poseriez à un utilisateur qui signale « c'est lent », et notez la différence entre Arrêter et Redémarrer quand le démarrage rapide est actif.</p>` },
      { titre: "Préparer les retours arrière sur pilotes et mises à jour", html: `
<pre><code class="lang-cmd">pnputil /enum-drivers
DISM /Online /Get-Packages /Format:Table
DISM /Online /Get-OSUninstallWindow</code></pre>
<p>Relevez un nom publié <code>oemNN.inf</code> et son fournisseur, puis repérez dans la liste de DISM les paquets de mises à jour installés. Dans le Gestionnaire de périphériques, ouvrez l'onglet Pilote de la carte réseau : notez si <strong>Restaurer le pilote</strong> est disponible ou grisé, et pourquoi. Dans Paramètres, Windows Update, Historique des mises à jour, ouvrez <strong>Désinstaller des mises à jour</strong> sans rien désinstaller. Dans Paramètres, Système, <strong>Récupération</strong>, repérez « Réinstaller maintenant » et « Réinitialiser ce PC », sans les lancer, et notez ce que chaque option conserve.</p>` },
      { titre: "Rédiger la fiche réflexe et revenir à l'état initial", html: `
<p>Rédigez une fiche réflexe d'une page pour le support de Transports Durand, à partir de ce que vous avez observé :</p>
<pre class="schema">Symptôme observé                 Étape            Premier outil / action
-------------------------------  ---------------  ---------------------------------
Aucun périphérique de démarrage  Micrologiciel    UEFI : ordre, disque, mode
BCD absent ou endommagé          BCD              WinRE, puis bcdboot (lettres !)
Écran de récupération BitLocker  Chaîne mesurée   Clé par son identifiant (AD)
Écran d'arrêt au démarrage       Noyau, pilotes   Mode sans échec, retour arrière
Écran noir après le logo         Services         Mode sans échec, démarrage minimal
Profil temporaire                Session          Export, ProfileList, .bak
Lenteur                          Usage            Qualifier, puis mesurer</pre>
<p>Ajoutez l'échelle d'escalade du cours et les quatre vérifications avant réinstallation. Revenez enfin à l'instantané <code>06-avant-depannage</code>, ou conservez l'état actuel si tout a été réparé, et supprimez <code>C:&#92;Users&#92;l.petit.old</code> s'il existe encore.</p>` }
    ],
    verification: [
      "reagentc /info indique que WinRE est activé et BootupState vaut Normal boot au départ",
      "La lettre du volume Windows dans WinRE est relevée et diffère éventuellement de C:",
      "Le poste a démarré en mode sans échec par bcdedit, y est revenu sans intervention, puis est revenu au démarrage normal après bcdedit /deletevalue",
      "Après renommage du BCD, le démarrage échoue, puis bcdboot exécuté depuis l'ISO rend le poste de nouveau démarrable",
      "Le profil temporaire de l'utilisateur l.petit a été observé avec l'événement 1511, puis réparé : son fichier essai-profil.txt est retrouvé",
      "Les événements 41 et 6008 de la coupure et le résultat du Diagnostic de mémoire sont retrouvés par Get-WinEvent",
      "Un nom publié oemNN.inf, la liste des paquets DISM et la fenêtre de désinstallation de version sont relevés",
      "La fiche réflexe est rédigée avec l'échelle d'escalade et les quatre vérifications avant réinstallation"
    ],
    pourAllerPlusLoin: `
<p>Activez BitLocker sur une copie de la VM (le TPM virtuel le permet), sauvegardez la clé de récupération dans un fichier, puis suspendez la protection avec <code>Suspend-BitLocker -MountPoint 'C:' -RebootCount 1</code> et observez avec <code>Get-BitLockerVolume</code> que la protection reprend après un redémarrage. Dans WinRE, déverrouillez ensuite le volume avec <code>manage-bde -unlock</code> et la clé sauvegardée. Enfin, installez WinDbg depuis le Microsoft Store et ouvrez un fichier de vidage d'exemple fourni par votre formateur : exécutez <code>!analyze -v</code> et repérez les lignes <code>MODULE_NAME</code> et <code>IMAGE_NAME</code>.</p>`
  }
});

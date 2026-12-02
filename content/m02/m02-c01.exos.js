COURSE.registerExos({
  id: "m02-c01",
  exercices: [
    {
      titre: "Choisir l'édition et le mode d'acquisition de chaque poste",
      niveau: 1,
      enonce: `
<p>Le responsable informatique de Transports Durand vous soumet cinq situations. Pour chacune, indiquez l'édition de Windows 11 adaptée (Famille, Professionnel, Entreprise, Entreprise LTSC) et le mode d'acquisition ou d'activation le plus probable. Justifiez en une ou deux phrases.</p>
<ol>
  <li>Les quarante postes du siège de Lyon, joints au domaine <code>ad.durand-transports.example</code> et configurés par stratégies de groupe.</li>
  <li>Un portable acheté en urgence dans une grande surface par le responsable de l'agence de Grenoble, livré avec Windows 11 Famille. Il doit rejoindre le domaine.</li>
  <li>Le PC qui pilote la machine de tri des colis de l'entrepôt : l'éditeur de l'application de pilotage ne certifie qu'une version précise de Windows et interdit toute nouvelle fonctionnalité.</li>
  <li>Les six portables des commerciaux, achetés en Windows 11 Pro, dont les utilisateurs disposent d'une licence Microsoft 365 E3 rattachée à leur compte Microsoft Entra ID.</li>
  <li>Les machines virtuelles des travaux pratiques de ce module.</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Professionnel au minimum</strong>, en général en licence <strong>OEM</strong> préinstallée par le constructeur : c'est la première édition qui permet la jonction à un domaine, les stratégies de groupe et BitLocker. L'édition Entreprise n'est justifiée que si l'entreprise dispose de licences en volume ou d'abonnements E3/E5.</li>
  <li>Windows 11 <strong>Famille ne peut pas rejoindre le domaine</strong> ni recevoir les stratégies de groupe. On <strong>met à niveau vers Pro</strong> en saisissant une clé Pro (Paramètres, Système, Activation), sans réinstallation. La vraie correction est organisationnelle : aucun achat de poste hors du service informatique, et l'édition Pro exigée dans la commande.</li>
  <li><strong>Entreprise LTSC</strong> : une version figée, sans nouvelles fonctionnalités, réservée aux machines spécialisées dont le logiciel est certifié sur une version donnée. Elle s'acquiert en licence en volume. Ce n'est pas une édition pour un poste bureautique.</li>
  <li>On garde l'installation <strong>Pro (licence OEM)</strong> et l'on s'appuie sur l'<strong>activation par abonnement</strong> : à la connexion du compte Entra ID licencié E3, le poste bascule en <strong>Entreprise</strong> sans réinstallation ni clé. Si la licence est retirée, il redevient Pro.</li>
  <li>L'<strong>ISO d'évaluation de Windows 11 Entreprise</strong>, utilisable 90 jours : gratuite, complète et légale pour un laboratoire.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : croire que l'édition Famille peut rejoindre un domaine « avec la bonne commande » ; proposer LTSC pour des postes de bureau pour « éviter les mises à jour » (LTSC reçoit bien les correctifs de sécurité, seulement pas les nouvelles fonctionnalités, et beaucoup d'applications ne la prennent pas en charge) ; réinstaller un poste Pro pour le passer en Entreprise alors que l'activation par abonnement le fait automatiquement.</p>`
    },
    {
      titre: "Identifier les partitions d'un poste installé",
      niveau: 1,
      enonce: `
<p>Sur le poste <code>PC-SIE-012</code>, fraîchement installé, vous exécutez dans une console PowerShell :</p>
<pre class="terminal">PS C:&#92;&gt; Get-Disk -Number 0 | Select-Object Number, PartitionStyle
Number PartitionStyle
------ --------------
     0 GPT

PS C:&#92;&gt; Get-Partition -DiskNumber 0 | Select-Object PartitionNumber, DriveLetter, @{ Name = 'Taille (Go)'; Expression = { [math]::Round($_.Size / 1GB, 2) } }, Type

PartitionNumber DriveLetter Taille (Go) Type
--------------- ----------- ----------- ----
              1                     0,1 System
              2                    0,02 Reserved
              3           C       475,8 Basic
              4                       1 Recovery</pre>
<ol>
  <li>Nommez chacune des quatre partitions et indiquez son système de fichiers et son rôle.</li>
  <li>Pourquoi la partition 2 n'apparaît-elle pas dans la console Gestion des disques ?</li>
  <li>Un collègue propose de supprimer la partition 4 « qui ne sert à rien » pour agrandir C:. Que lui répondez-vous ?</li>
  <li>Un utilisateur demande une partition D: pour « mettre ses documents à l'abri ». Quelle est la réponse en entreprise ?</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li><strong>Partition 1 (System)</strong> : la <strong>partition système EFI</strong> (ESP), en FAT32. Elle contient le gestionnaire de démarrage de Windows et le magasin BCD ; c'est elle que lit le micrologiciel UEFI.</li>
      <li><strong>Partition 2 (Reserved)</strong> : la <strong>partition réservée Microsoft (MSR)</strong>, de 16 Mo, sans système de fichiers, utilisée pour la gestion interne des disques GPT.</li>
      <li><strong>Partition 3 (Basic, C:)</strong> : la <strong>partition Windows</strong>, en NTFS, qui contient le système, les programmes et les profils ; la seule qui reçoit une lettre.</li>
      <li><strong>Partition 4 (Recovery)</strong> : la <strong>partition de récupération</strong>, en NTFS, qui héberge l'environnement de récupération WinRE.</li>
    </ul>
  </li>
  <li>La MSR n'a pas de système de fichiers et sert uniquement au système : la Gestion des disques ne l'affiche pas. <code>Get-Partition</code> ou <code>diskpart</code> la montrent.</li>
  <li>Non : sans partition de récupération, plus de WinRE, donc plus de réparation du démarrage, de mode sans échec par le menu de récupération ni de restauration du système le jour d'une panne (m02-c05). De plus, certaines mises à jour de WinRE exigent un peu d'espace libre sur cette partition : on ne la supprime pas et on ne la réduit pas. Le gain (1 Go) est de toute façon dérisoire.</li>
  <li>En entreprise, les documents sont stockés sur le serveur de fichiers <code>SRV-FIC01</code> (ou dans un espace en ligne synchronisé), sauvegardé et protégé par des droits. Une partition D: sur le même disque ne protège de rien : si le disque meurt ou si le poste est volé, D: disparaît avec C:. Le poste doit rester <strong>jetable</strong> : on doit pouvoir le réinstaller ou le remplacer sans perte.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : confondre la partition système EFI (« System ») avec la partition Windows ; croire qu'une partition sans lettre est inutile ; chercher la MSR dans la Gestion des disques.</p>`
    },
    {
      titre: "Diagnostiquer l'éligibilité de trois postes à Windows 11",
      niveau: 2,
      enonce: `
<p>Avant de remplacer les derniers postes sous Windows 10, vous relevez sur trois machines, dans une console PowerShell élevée, les informations suivantes (sorties abrégées, exemple représentatif) :</p>
<pre class="terminal">=== PC-SIE-005 ===
PS C:&#92;&gt; Get-CimInstance Win32_Processor | Select-Object Name
Name
----
Intel(R) Core(TM) i5-7500 CPU @ 3.40GHz
PS C:&#92;&gt; Get-Tpm | Select-Object TpmPresent, TpmReady
TpmPresent TpmReady
---------- --------
      True     True
PS C:&#92;&gt; Confirm-SecureBootUEFI
True

=== PC-SIE-017 ===
PS C:&#92;&gt; Get-CimInstance Win32_Processor | Select-Object Name
Name
----
Intel(R) Core(TM) i5-10500 CPU @ 3.10GHz
PS C:&#92;&gt; Get-Tpm | Select-Object TpmPresent, TpmReady
TpmPresent TpmReady
---------- --------
     False    False
PS C:&#92;&gt; Confirm-SecureBootUEFI
(erreur : la cmdlet n'est pas prise en charge sur cette plateforme)
PS C:&#92;&gt; Get-Disk -Number 0 | Select-Object PartitionStyle
PartitionStyle
--------------
MBR

=== PC-GRE-004 ===
PS C:&#92;&gt; Get-CimInstance Win32_Processor | Select-Object Name
Name
----
AMD Ryzen 5 5600G with Radeon Graphics
PS C:&#92;&gt; Get-Tpm | Select-Object TpmPresent, TpmReady
TpmPresent TpmReady
---------- --------
      True     True
PS C:&#92;&gt; Confirm-SecureBootUEFI
True</pre>
<p>Les trois postes ont 8 ou 16 Go de mémoire et un SSD de 256 Go au moins. Pour chacun : le poste est-il éligible à Windows 11 ? Sinon, qu'est-ce qui bloque, et ce blocage peut-il être levé ? Proposez l'action à mener. Un stagiaire suggère d'utiliser un outil tiers qui « supprime les contrôles de l'installateur » pour le poste non éligible : que lui répondez-vous ?</p>`,
      correction: `
<ul>
  <li><strong>PC-SIE-005 : non éligible, définitivement.</strong> TPM 2.0 prêt et démarrage sécurisé actif, mais le processeur Intel Core de <strong>7<sup>e</sup> génération</strong> (i5-7500) ne figure pas dans la liste des processeurs pris en charge (Intel 8<sup>e</sup> génération et plus récents). Aucun réglage ne lève ce blocage : le poste est à <strong>remplacer</strong>, ou à maintenir sous Windows 10 avec le programme ESU payant le temps du remplacement.</li>
  <li><strong>PC-SIE-017 : éligible après configuration.</strong> Le processeur de 10<sup>e</sup> génération est pris en charge. Les trois blocages sont des réglages :
    <ul>
      <li><code>TpmPresent : False</code> sur un processeur récent signifie presque toujours que le TPM intégré (Intel PTT) est <strong>désactivé dans l'UEFI</strong> : on l'active dans l'interface du micrologiciel ;</li>
      <li>l'erreur de <code>Confirm-SecureBootUEFI</code> et le disque <strong>MBR</strong> montrent que le poste démarre en <strong>mode hérité (CSM)</strong>. Il faut convertir le disque en GPT avec <code>mbr2gpt /validate</code> puis <code>mbr2gpt /convert</code> (m01-c03), basculer le micrologiciel en UEFI, puis activer le démarrage sécurisé. Alternative tout aussi légitime en entreprise : une installation neuve en UEFI/GPT à partir de l'image standard.</li>
    </ul>
    Contrôle final : <code>Get-Tpm</code> doit afficher <code>TpmReady : True</code> et <code>Confirm-SecureBootUEFI</code> doit renvoyer <code>True</code>.</li>
  <li><strong>PC-GRE-004 : éligible.</strong> Ryzen 5000 pris en charge (Ryzen 2000 et plus récents), TPM prêt, démarrage sécurisé actif. Mise à niveau sur place ou réinstallation selon la politique du parc.</li>
</ul>
<p><strong>Réponse au stagiaire</strong> : contourner les prérequis crée une installation <strong>non prise en charge</strong>. Le poste ne reçoit pas les mises à jour de fonctionnalités automatiquement et peut cesser de démarrer lors d'une nouvelle version, comme les postes d'environ 2008 du cas réel du cours, bloqués par la 24H2 qui exige des instructions processeur absentes (POPCNT, SSE4.2). En entreprise, un poste non éligible se remplace ou reste sur un système pris en charge.</p>
<p><strong>Erreurs fréquentes</strong> : conclure « pas de TPM » sans vérifier l'UEFI ; activer le démarrage sécurisé avant d'avoir converti le disque en GPT (le poste ne démarre plus) ; oublier de sauvegarder avant <code>mbr2gpt</code>.</p>`
    },
    {
      titre: "Lire l'état d'activation de trois postes",
      niveau: 2,
      enonce: `
<p>Trois postes vous sont signalés lors d'un audit des licences. Vous exécutez <code>slmgr /dli</code> dans une invite de commandes sur chacun (exemple représentatif) :</p>
<pre class="terminal">=== PC-SIE-012 ===
Nom : Windows(R), Professional edition
Description : Windows(R) Operating System, OEM_DM channel
Clé de produit partielle : 7H2KP
État de la licence : avec licence

=== PC-SIE-031 ===
Nom : Windows(R), Enterprise edition
Description : Windows(R) Operating System, VOLUME_KMSCLIENT channel
Clé de produit partielle : 2YT43
État de la licence : notification

=== PC-GRE-007 ===
Nom : Windows(R), Core edition
Description : Windows(R) Operating System, OEM_DM channel
Clé de produit partielle : 4KM7Q
État de la licence : avec licence</pre>
<p>Indication : « Core » est le nom interne de l'édition Famille.</p>
<ol>
  <li>Pour chaque poste, indiquez le mécanisme d'activation utilisé et l'état de la licence.</li>
  <li>Quel poste pose un problème de conformité et que fait l'utilisateur en attendant ? Quelles vérifications menez-vous, et quelle commande force une nouvelle tentative d'activation ?</li>
  <li>Quel poste pose un problème d'administration, sans problème de licence ? Que proposez-vous ?</li>
  <li>Le PC-SIE-012 doit être réinstallé après un changement de disque. Faut-il retrouver une clé de produit ?</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li><strong>PC-SIE-012</strong> : canal <code>OEM_DM</code>, licence <strong>OEM</strong> dont la clé est inscrite dans le micrologiciel du PC ; Windows 11 Pro activé.</li>
      <li><strong>PC-SIE-031</strong> : canal <code>VOLUME_KMSCLIENT</code>, client <strong>KMS</strong> d'une licence en volume ; état <strong>notification</strong> : le poste <strong>n'est pas activé</strong>.</li>
      <li><strong>PC-GRE-007</strong> : canal <code>OEM_DM</code>, licence OEM d'un <strong>Windows 11 Famille</strong> ; activé.</li>
    </ul>
  </li>
  <li><strong>PC-SIE-031</strong>. Un Windows non activé continue de fonctionner, mais affiche un filigrane, bloque la personnalisation et place l'entreprise en défaut en cas d'audit. Un client KMS doit joindre son serveur KMS pour s'activer, puis renouveler son activation tous les <strong>180 jours</strong> au plus tard. On vérifie donc : que le poste est bien sur le réseau de l'entreprise (un portable resté longtemps hors du siège peut avoir dépassé le délai), que le serveur KMS fonctionne et atteint le seuil de <strong>25 postes clients</strong> nécessaire à l'activation des Windows clients, et que la résolution de noms permet de le trouver. Puis on force une tentative avec <code>slmgr /ato</code> et l'on contrôle le résultat avec <code>slmgr /dli</code> et <code>slmgr /xpr</code>.</li>
  <li><strong>PC-GRE-007</strong> : la licence est en règle, mais c'est une édition <strong>Famille</strong>, qui ne peut ni rejoindre le domaine ni recevoir les stratégies de groupe. On le met à niveau vers Pro par saisie d'une clé Pro, sans réinstallation, puis on le joint au domaine (m10-c03). Et l'on cherche comment ce poste est entré dans le parc.</li>
  <li>Non. La clé OEM est lue dans le micrologiciel et la licence numérique est liée au matériel : Windows 11 Pro se réactive seul après la réinstallation. Rappel : cette licence OEM est attachée à ce PC et ne pourra jamais être transférée sur un autre.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : lire « Core » comme une édition serveur ; saisir une clé MAK sur un client KMS sans comprendre pourquoi l'activation a échoué ; oublier que <code>slmgr</code> est un script VBScript dont la disponibilité doit être vérifiée sur les versions les plus récentes de Windows.</p>`
    },
    {
      titre: "Planifier les mises à niveau d'après le cycle de vie",
      niveau: 3,
      enonce: `
<p>Nous sommes le 2 novembre 2026. L'inventaire du parc de Transports Durand, obtenu par script avec <code>Get-ComputerInfo -Property OsName, OSDisplayVersion, OsBuildNumber</code>, donne :</p>
<table>
  <thead><tr><th>Groupe</th><th>Nombre</th><th>Système relevé</th><th>Build</th><th>Remarque</th></tr></thead>
  <tbody>
    <tr><td>A</td><td>28</td><td>Windows 11 Professionnel 25H2</td><td>26200</td><td>Postes du siège</td></tr>
    <tr><td>B</td><td>9</td><td>Windows 11 Professionnel 24H2</td><td>26100</td><td>Postes de l'agence de Grenoble, à jour des cumulatives jusqu'en octobre</td></tr>
    <tr><td>C</td><td>6</td><td>Windows 11 Entreprise 23H2</td><td>22631</td><td>Portables des commerciaux (activation par abonnement E3)</td></tr>
    <tr><td>D</td><td>1</td><td>Windows 10 Professionnel 22H2</td><td>19045</td><td>Poste isolé du réseau qui pilote le traceur de l'atelier</td></tr>
    <tr><td>E</td><td>2</td><td>Windows 11 Professionnel 24H2</td><td>26100</td><td>Installés avec un outil qui supprime les contrôles de prérequis</td></tr>
  </tbody>
</table>
<ol>
  <li>Pour chaque groupe, indiquez si le système reçoit encore des correctifs de sécurité aujourd'hui, et jusqu'à quand.</li>
  <li>Classez les groupes par urgence et proposez pour chacun l'action et la méthode de mise à niveau (package d'activation, mise à jour de fonctionnalités complète, remplacement).</li>
  <li>Expliquez pourquoi le groupe B peut passer en 25H2 en quelques minutes, contrairement au groupe C.</li>
  <li>Rédigez en trois lignes la règle de planification que vous proposez au responsable pour ne plus se retrouver dans cette situation.</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li><strong>A</strong> (Pro 25H2) : supporté jusqu'en <strong>octobre 2027</strong> (24 mois pour Pro).</li>
      <li><strong>B</strong> (Pro 24H2) : <strong>fin de support en octobre 2026, déjà passée</strong> : ces neuf postes ne reçoivent plus de correctifs de sécurité depuis la cumulative d'octobre.</li>
      <li><strong>C</strong> (Entreprise 23H2) : 36 mois pour Entreprise, <strong>fin en novembre 2026</strong>, donc imminente.</li>
      <li><strong>D</strong> (Windows 10) : fin de support le <strong>14 octobre 2025</strong> ; il ne reçoit plus rien, sauf souscription ESU entreprise, payante et limitée à trois ans au plus.</li>
      <li><strong>E</strong> (Pro 24H2 non pris en charge) : même fin de support que B, et de toute façon <strong>hors de toute prise en charge</strong>, sans garantie qu'une nouvelle version démarre.</li>
    </ul>
  </li>
  <li>Ordre d'urgence et actions :
    <ol>
      <li><strong>B</strong>, déjà exposé : installer le <strong>package d'activation 25H2</strong> dans la semaine, en commençant par un poste pilote.</li>
      <li><strong>C</strong>, fin imminente : <strong>mise à jour de fonctionnalités complète</strong> vers 25H2, testée sur un portable pilote avec les applications des commerciaux, à déployer dans les jours qui viennent puisque la fin de support tombe ce mois-ci.</li>
      <li><strong>E</strong> : planifier le <strong>remplacement</strong> des deux postes ; les isoler ou limiter leur usage d'ici là. Ne pas tenter de les forcer en 25H2.</li>
      <li><strong>D</strong> : il est déjà isolé du réseau, ce qui limite le risque ; il reste à budgéter le remplacement du traceur, ou l'ESU si la sortie de Windows 10 doit attendre.</li>
      <li><strong>A</strong> : rien à faire, sinon préparer la version suivante avant octobre 2027.</li>
    </ol>
  </li>
  <li>Les versions <strong>24H2 et 25H2 partagent le même socle de code</strong> : sur une 24H2 à jour, la 25H2 s'installe par un petit <strong>package d'activation</strong> qui allume des fonctionnalités déjà présentes, avec un seul redémarrage, et la build passe de 26100 à 26200. La 23H2 (build 22631) repose sur un autre socle : elle exige une mise à jour de fonctionnalités complète, longue, à tester comme une migration.</li>
  <li>Exemple : « Chaque année, à la sortie de la nouvelle version, un poste pilote par service passe dessus. Six mois avant la fin de support de la version en place, tout le parc est planifié. Aucune version ne doit atteindre sa date de fin de support sur un poste connecté au réseau. »</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : appliquer la durée de 36 mois aux postes Pro ; confondre version (24H2) et build (26100) ; oublier que la page officielle d'état des versions de Windows fait foi pour les dates exactes.</p>`
    },
    {
      titre: "Diagnostiquer l'échec de Sysprep et organiser le déploiement par image",
      niveau: 3,
      enonce: `
<p>Transports Durand reçoit sept postes neufs. Un technicien prépare une image de référence sur un <strong>poste physique</strong> de l'atelier, connecté à Internet, installe Windows 11, les mises à jour, la suite bureautique, le pilote de l'imprimante du service Exploitation, se connecte au Microsoft Store pour récupérer une application, puis lance :</p>
<pre><code class="lang-cmd">C:&#92;Windows&#92;System32&#92;Sysprep&#92;sysprep.exe /generalize /oobe /shutdown</code></pre>
<p>Sysprep affiche « Sysprep n'a pas pu valider votre installation de Windows ». Le fichier <code>setupact.log</code> contient notamment (extrait, exemple représentatif) :</p>
<pre class="terminal">Error      SYSPRP Package Microsoft.WindowsCalculator_11.2409.0.0_x64__8wekyb3d8bbwe was installed for a user, but not provisioned for all users. This package will not function properly in the sysprep image.
Error      SYSPRP Failed to remove apps for the current user: 0x80073cf2.
Error      SYSPRP Exit code of RemoveAllApps thread was 0x3cf2.</pre>
<ol>
  <li>Où se trouve le fichier <code>setupact.log</code> ? Quelle est la cause de l'échec ?</li>
  <li>Relevez dans la démarche du technicien trois choix contraires aux bonnes pratiques et corrigez-les.</li>
  <li>Rédigez la chaîne complète de déploiement par image fine pour ces sept postes, de la référence au poste remis à l'utilisateur, en précisant le rôle de chaque option de Sysprep et l'outil de chaque étape.</li>
  <li>Le technicien voulait distribuer l'image par le réseau en faisant démarrer les postes sur le <code>boot.wim</code> du support Windows 11 publié par WDS, et orchestrer le tout avec MDT. Qu'en pensez-vous ?</li>
</ol>`,
      correction: `
<ol>
  <li>Dans <code>C:&#92;Windows&#92;System32&#92;Sysprep&#92;Panther&#92;setupact.log</code>. Les lignes <code>Error SYSPRP</code> montrent qu'une application du Store a été <strong>mise à jour pour l'utilisateur courant</strong> et n'est plus provisionnée pour tous les utilisateurs : Sysprep refuse alors de généraliser. C'est la conséquence directe de la connexion au Store pendant la préparation.</li>
  <li>Trois écarts :
    <ul>
      <li><strong>poste physique</strong> au lieu d'une <strong>machine virtuelle</strong> : la référence embarque des pilotes propres à ce modèle ; une VM produit une image neutre, et un instantané permet de recommencer en un clic ;</li>
      <li><strong>connexion au Store et accès Internet non maîtrisé</strong> pendant la préparation : c'est la cause directe de l'échec ;</li>
      <li><strong>image épaisse</strong> (suite bureautique, pilote d'imprimante) : elle doit être refaite à chaque nouvelle version d'un logiciel. Les bonnes pratiques visent une image <strong>fine</strong> (Windows et ses mises à jour), les applications étant installées ensuite par l'outil de déploiement.</li>
    </ul>
  </li>
  <li>Chaîne de déploiement :
    <ol>
      <li>Préparer la référence dans une VM : Windows 11 Pro de la version en cours, cumulatives installées, réglages par défaut, sans compte Microsoft ni Store ; prendre un instantané.</li>
      <li>Généraliser : <code>sysprep.exe /generalize /oobe /shutdown</code>. <code>/generalize</code> retire ce qui est propre à la machine (SID de l'ordinateur, nom, pilotes détectés, journaux, état d'activation) ; <code>/oobe</code> fait repasser la machine par la première configuration au prochain démarrage ; <code>/shutdown</code> l'éteint pour la capture. En cas d'échec, lire <code>setupact.log</code>.</li>
      <li>Capturer depuis WinPE avec <code>DISM /Capture-Image</code>, ce qui produit un fichier <code>.wim</code> (outils du kit ADK et de son module WinPE).</li>
      <li>Distribuer : clé USB ou partage réseau, ou démarrage PXE sur une image WinPE personnalisée.</li>
      <li>Appliquer l'image sur chaque poste.</li>
      <li>Au premier démarrage, un fichier de réponses <code>unattend.xml</code> (préparé avec Windows System Image Manager) automatise l'OOBE : langue, nom du poste (<code>PC-SIE-0xx</code>), compte local d'administration, jonction au domaine (m10-c03).</li>
      <li>Installer les applications, vérifier l'activation (licence OEM des postes neufs) et remettre le poste avec sa fiche.</li>
    </ol>
  </li>
  <li>Deux choix dépassés. <strong>WDS</strong> ne prend plus en charge le démarrage direct de l'installateur de Windows 11 (le <code>boot.wim</code> du support) ; il ne sert plus guère que de serveur PXE pour démarrer une image WinPE personnalisée fournie par un autre outil. <strong>MDT</strong> est abandonné par Microsoft : plus d'évolution ni de prise en charge ; on ne le retient pas pour un nouveau projet. Pour sept postes, une clé USB WinPE avec l'image et le fichier de réponses suffit ; à plus grande échelle, Configuration Manager, ou Windows Autopilot avec Intune si l'entreprise dispose des licences, sont les solutions actuelles.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : relancer Sysprep en boucle sans lire le journal ; oublier <code>/generalize</code>, ce qui duplique le SID de l'ordinateur sur tous les postes ; vouloir capturer l'image depuis le Windows en cours d'exécution au lieu de WinPE.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Un responsable a acheté en grande surface un portable sous Windows 11 Famille et vous demande de le joindre au domaine. Que faites-vous ?", choix: ["Le joindre directement avec Add-Computer, car la commande fonctionne sur toutes les éditions de Windows 11", "Le mettre à niveau vers Pro en saisissant une clé Pro, puis le joindre au domaine", "Le configurer avec un compte Microsoft personnel, équivalent à une jonction", "Activer le TPM dans l'UEFI, ce qui débloque la jonction"], bonne: 1, explication: "L'édition Famille ne peut ni rejoindre un domaine ni recevoir les stratégies de groupe. La saisie d'une clé Pro la met à niveau sans réinstallation. Add-Computer échoue sur Famille, un compte Microsoft personnel n'a rien à voir avec un domaine et le TPM n'influe pas sur la jonction." },
      { q: "Quelle version du TPM Windows 11 exige-t-il au minimum ?", choix: ["TPM 1.2", "Aucun TPM si le démarrage sécurisé est actif", "TPM 2.0", "Un TPM matériel séparé du processeur"], bonne: 2, explication: "Windows 11 exige un TPM 2.0. Il peut être intégré au processeur (Intel PTT, AMD fTPM) : une puce séparée n'est pas nécessaire. Le démarrage sécurisé est une exigence distincte qui ne remplace pas le TPM, et le TPM 1.2 ne suffit pas." },
      { q: "Sur un disque GPT installé par l'installateur de Windows 11, quelle partition contient le gestionnaire de démarrage et le magasin BCD ?", choix: ["La partition système EFI, en FAT32", "La partition réservée Microsoft (MSR)", "La partition de récupération", "La partition Windows C:"], bonne: 0, explication: "La partition système EFI (ESP), en FAT32, est lue par le micrologiciel UEFI et contient le gestionnaire de démarrage et le BCD. La MSR n'a pas de système de fichiers, la partition de récupération héberge WinRE et C: contient le système, les programmes et les profils." },
      { q: "Pourquoi la partition réservée Microsoft (MSR) n'apparaît-elle pas dans la console Gestion des disques ?", choix: ["Elle est chiffrée par BitLocker", "Elle n'existe que sur les disques MBR", "Elle n'est créée qu'après la première mise à jour cumulative, puis masquée par la console Gestion des disques", "Elle n'a pas de système de fichiers et sert uniquement à la gestion interne des disques GPT"], bonne: 3, explication: "La MSR, d'environ 16 Mo, n'a pas de système de fichiers et sert à la gestion interne des disques GPT : la Gestion des disques ne l'affiche pas, Get-Partition et diskpart la montrent. Elle est propre aux disques GPT et créée dès l'installation." },
      { q: "Vous copiez vous-même le contenu d'une ISO de Windows 11 sur une clé USB formatée en FAT32 et la copie échoue sur un seul fichier. Quelle est l'explication la plus probable ?", choix: ["La clé est trop petite", "FAT32 ne démarre pas en UEFI", "L'ISO d'évaluation est protégée contre la copie de ses fichiers vers un support amovible", "Le fichier install.wim dépasse 4 Go, taille maximale d'un fichier en FAT32"], bonne: 3, explication: "FAT32 limite la taille d'un fichier à 4 Go, et install.wim peut la dépasser. L'outil de création de support de Microsoft découpe ou compresse ce fichier (install.esd). FAT32 est au contraire le format attendu pour démarrer en UEFI, et aucune protection contre la copie n'existe." },
      { q: "Un commercial a configuré seul son portable professionnel avec son adresse Outlook.com personnelle. Le portable, chiffré par BitLocker, est volé. Quel est le problème principal ?", choix: ["Le chiffrement BitLocker est inopérant avec un compte personnel", "Le poste se désactive automatiquement après un vol", "La clé de récupération est dans le compte personnel du salarié, et le poste n'est dans aucun inventaire ni outil de gestion", "Aucun problème : le compte Microsoft équivaut à Microsoft Entra ID"], bonne: 2, explication: "Le chiffrement fonctionne, mais la clé de récupération est sauvegardée dans le compte personnel du salarié et le service informatique ne peut ni localiser, ni effacer, ni inventorier le poste. Un compte Microsoft personnel est un service grand public, distinct de l'annuaire Entra ID de l'organisation." },
      { q: "Pendant l'OOBE d'un poste Pro destiné au domaine, quelle option choisissez-vous à l'écran du compte ?", choix: ["Un compte Microsoft personnel, à remplacer plus tard", "Les options de connexion, puis « joindre un domaine à la place », qui crée un compte local d'administration provisoire", "Le compte Invité", "Aucune : la jonction au domaine se fait obligatoirement pendant l'OOBE, en saisissant le compte d'administration du domaine à l'écran du compte"], bonne: 1, explication: "L'option « joindre un domaine à la place » crée un compte local provisoire ; la jonction se fait ensuite, quand le poste joint les contrôleurs de domaine. Le compte Invité est désactivé et inadapté, et un compte personnel n'a pas sa place sur un poste d'entreprise." },
      { q: "Une PME de 15 postes dispose de licences en volume de Windows 11 Entreprise. Quel mécanisme d'activation est adapté ?", choix: ["KMS, car un serveur interne active n'importe quel nombre de postes clients, même très petit", "L'activation par abonnement, qui ne demande aucune licence", "Une clé OEM saisie sur chaque poste", "Une clé MAK, valable pour un nombre défini d'activations auprès de Microsoft"], bonne: 3, explication: "Un serveur KMS n'active des Windows clients qu'à partir de 25 postes clients : avec 15 postes, il ne fonctionnerait pas. La clé MAK convient. Une clé OEM est inscrite par le constructeur et ne se saisit pas, et l'activation par abonnement suppose des licences E3/E5 rattachées aux utilisateurs Entra ID." },
      { q: "Un poste Pro passe automatiquement en édition Entreprise quand son utilisateur se connecte. Quel mécanisme est à l'œuvre ?", choix: ["L'activation par abonnement, grâce à la licence E3 ou E5 de l'utilisateur Entra ID", "Une mise à jour de fonctionnalités", "Le serveur KMS de l'entreprise, qui installe l'édition Entreprise à la connexion de l'utilisateur", "Sysprep"], bonne: 0, explication: "L'activation par abonnement fait passer un poste Pro en Entreprise, sans réinstallation ni clé, quand un compte Entra ID licencié E3/E5 se connecte ; le poste redevient Pro si la licence est retirée. Une mise à jour de fonctionnalités change de version, pas d'édition ; KMS active une édition déjà installée ; Sysprep généralise une image." },
      { q: "Que fait l'option /generalize de Sysprep ?", choix: ["Elle installe les applications communes sur la référence", "Elle retire ce qui est propre à la machine : SID de l'ordinateur, nom, pilotes détectés, journaux, état d'activation", "Elle capture l'image dans un fichier .wim", "Elle joint le poste au domaine"], bonne: 1, explication: "/generalize prépare une installation à être dupliquée en retirant tout ce qui la rend unique. La capture se fait ensuite depuis WinPE avec DISM /Capture-Image, et la jonction au domaine est automatisée au premier démarrage par le fichier de réponses." },
      { q: "Un collègue veut faire démarrer les postes neufs par le réseau sur le boot.wim du support Windows 11 publié par WDS. Que lui dites-vous ?", choix: ["C'est la méthode recommandée par Microsoft pour Windows 11", "Ce démarrage direct de l'installateur de Windows 11 par WDS n'est plus pris en charge ; WDS ne sert plus guère que de serveur PXE pour une image WinPE personnalisée", "WDS n'existe que sur Windows 11 Entreprise", "Il faut d'abord installer MDT, seul moyen pris en charge"], bonne: 1, explication: "Microsoft a restreint WDS avec Windows 11 : le démarrage direct du boot.wim de l'installateur n'est plus pris en charge. WDS est un rôle de Windows Server, pas de Windows 11, et MDT est abandonné par Microsoft." },
      { q: "Nous sommes en novembre 2026. Des postes Windows 11 Professionnel 24H2 reçoivent-ils encore des correctifs de sécurité ?", choix: ["Oui, jusqu'en octobre 2027", "Oui : tant que Windows Update reste activé, le poste continue de recevoir chaque mois la cumulative de sécurité", "Non : une version Pro est supportée 24 mois, et la 24H2 Pro a atteint sa fin de support en octobre 2026", "Non, car la 24H2 n'a jamais été supportée en Pro"], bonne: 2, explication: "Une version annuelle est supportée 24 mois en Famille et Pro, 36 mois en Entreprise et Éducation. La 24H2 Pro a donc atteint sa fin de support en octobre 2026 ; octobre 2027 est la fin de support de la 24H2 Entreprise. Activer Windows Update ne prolonge pas le support." },
      { q: "Comment un poste 24H2 à jour passe-t-il en 25H2 ?", choix: ["Par un petit package d'activation, avec un seul redémarrage ; la build passe de 26100 à 26200", "Par une réinstallation complète depuis une clé USB, car les deux versions reposent sur des socles différents", "Par une simple réactivation avec slmgr /ato", "Il ne peut pas : il faut attendre la 26H2"], bonne: 0, explication: "24H2 et 25H2 partagent le même socle de code : le package d'activation allume des fonctionnalités déjà présentes, en un redémarrage. Une réinstallation n'est pas nécessaire, et slmgr ne gère que l'activation de la licence." },
      { q: "Quelle affirmation sur la fin de Windows 10 est exacte ?", choix: ["Windows 10 reçoit des correctifs gratuits jusqu'en 2028", "Windows 10 se met automatiquement à niveau vers Windows 11 sur tous les PC", "Windows 10 n'est plus pris en charge depuis le 14 octobre 2025, sauf pour les organisations qui ont souscrit le programme ESU payant", "La fin de support ne concerne que l'édition Famille"], bonne: 2, explication: "Windows 10 a atteint sa fin de support le 14 octobre 2025. Seul le programme ESU, payant et limité à trois ans au plus pour les entreprises, prolonge les correctifs de sécurité. La mise à niveau vers Windows 11 n'est possible que sur un matériel éligible, et la fin de support concerne toutes les éditions." }
    ]
  },
  tp: {
    titre: "Installer Windows 11 Entreprise sur une VM UEFI avec TPM et contrôler l'installation",
    duree: "2 h 30",
    objectif: "Créer une machine virtuelle conforme aux prérequis de Windows 11, installer le système en observant le partitionnement et l'OOBE, contrôler le démarrage UEFI, le TPM, l'édition, la version et l'activation, puis observer l'effet de Sysprep sur un clone.",
    materiel: [
      "Un hôte avec 8 Go de RAM et 80 Go d'espace disque libres, la virtualisation activée dans l'UEFI",
      "Oracle VirtualBox 7.1 ou plus récent (gratuit), ou Hyper-V sur Windows Pro (machine de génération 2)",
      "L'ISO d'évaluation de Windows 11 Entreprise (90 jours), téléchargée depuis le centre d'évaluation de Microsoft",
      "Un éditeur de texte pour la fiche d'installation"
    ],
    etapes: [
      { titre: "Constater l'effet des prérequis manquants", html: `
<p>Dans VirtualBox, créez une première VM <code>TEST-SANS-TPM</code> : type Microsoft Windows, version Windows 11 (64 bits), <strong>cochez « Ignorer l'installation automatique »</strong> (Skip Unattended Installation), 4096 Mo de mémoire, 2 processeurs, disque de 64 Go. Dans ses paramètres, onglet Système : <strong>désactivez l'EFI</strong> et choisissez <strong>TPM : aucun</strong>. Associez l'ISO et démarrez.</p>
<p>Avancez dans l'installateur jusqu'au choix de l'édition et de la licence. Notez le message obtenu : l'installateur indique que <strong>ce PC ne peut pas exécuter Windows 11</strong> et refuse de continuer. C'est le contrôle des prérequis que certains outils tiers suppriment, ce qui est proscrit en entreprise. Éteignez et supprimez cette VM.</p>
<p>Avec Hyper-V, l'équivalent est une VM de génération 2 dont on désactive le TPM virtuel dans Paramètres, Sécurité.</p>` },
      { titre: "Créer la VM conforme et prendre un premier instantané", html: `
<p>Créez la VM <code>PC-SIE-012</code> : Windows 11 (64 bits), installation automatique ignorée, <strong>4096 Mo</strong>, <strong>2 processeurs</strong>, disque VDI dynamique de <strong>64 Go</strong>. Onglet Système : <strong>EFI activé</strong>, <strong>démarrage sécurisé activé</strong>, <strong>TPM v2.0</strong>. Carte réseau en NAT (cette VM n'a besoin que d'Internet).</p>
<p>Avec Hyper-V : génération 2, mémoire de démarrage 4096 Mo, puis Paramètres, Sécurité : démarrage sécurisé avec le modèle « Microsoft Windows » et <strong>« Activer le module de plateforme sécurisée »</strong>.</p>
<p>Associez l'ISO, puis prenez un instantané nommé <code>00-vm-vide</code>. Vous pourrez y revenir pour recommencer l'installation en quelques secondes.</p>` },
      { titre: "Installer Windows et observer le partitionnement", html: `
<p>Démarrez la VM (appuyez sur une touche pour démarrer sur le DVD). Choisissez le français, le clavier français, puis « Installer Windows 11 ». L'ISO d'évaluation ne demande pas de clé de produit. Acceptez la licence.</p>
<p>À l'écran du disque, le disque de 64 Go apparaît en espace non alloué : sélectionnez-le et continuez, <strong>sans créer de partition vous-même</strong>. L'installateur crée la partition système EFI, la MSR, la partition Windows et la partition de récupération. Pendant la copie, notez le nombre de redémarrages.</p>` },
      { titre: "Conduire l'OOBE comme en entreprise", html: `
<p>À l'OOBE : région France, disposition de clavier Français, pas de deuxième disposition. À l'écran qui demande un compte professionnel ou scolaire, ouvrez <strong>Options de connexion</strong>, puis <strong>Joindre un domaine à la place</strong>. Créez le compte local <code>admin.local</code> avec un mot de passe robuste de votre choix et ses questions de sécurité.</p>
<p>Aux écrans de confidentialité, <strong>refusez tout ce qui est facultatif</strong> (localisation, données de diagnostic facultatives, publicité personnalisée) et notez chaque écran : en entreprise, ces réglages seront imposés par stratégie de groupe (m10-c05).</p>
<p>Une fois le bureau affiché, prenez l'instantané <code>01-oobe-terminee</code>.</p>` },
      { titre: "Contrôler le disque, le démarrage et le TPM", html: `
<p>Ouvrez PowerShell <strong>en tant qu'administrateur</strong> (clic droit sur le bouton Démarrer, Terminal (administrateur)) :</p>
<pre><code class="lang-powershell">Get-Disk -Number 0 | Select-Object Number, PartitionStyle
Get-Partition -DiskNumber 0 |
    Select-Object PartitionNumber, DriveLetter, @{ Name = 'Taille (Go)'; Expression = { [math]::Round($_.Size / 1GB, 2) } }, Type
Confirm-SecureBootUEFI
Get-Tpm | Select-Object TpmPresent, TpmReady
Get-CimInstance -Namespace root/cimv2/security/microsofttpm -ClassName Win32_Tpm |
    Select-Object SpecVersion, IsActivated_InitialValue</code></pre>
<p>Résultats attendus : style <code>GPT</code> ; quatre partitions de types <code>System</code>, <code>Reserved</code>, <code>Basic</code> (lettre C) et <code>Recovery</code> ; <code>Confirm-SecureBootUEFI</code> renvoie <code>True</code> ; <code>TpmPresent</code> et <code>TpmReady</code> valent <code>True</code> ; <code>SpecVersion</code> commence par <code>2.0</code>.</p>
<p>Ouvrez ensuite <code>diskmgmt.msc</code> : la MSR n'y figure pas. Ouvrez <code>msinfo32</code> et relevez « Mode BIOS » (UEFI) et « État du démarrage sécurisé » (Activé).</p>` },
      { titre: "Relever l'édition, la version et l'activation", html: `
<pre><code class="lang-powershell">Get-ComputerInfo -Property OsName, OSDisplayVersion, OsBuildNumber
cscript.exe //nologo C:&#92;Windows&#92;System32&#92;slmgr.vbs /dli
cscript.exe //nologo C:&#92;Windows&#92;System32&#92;slmgr.vbs /xpr</code></pre>
<p>Lancer <code>slmgr.vbs</code> par <code>cscript</code> affiche le résultat dans la console au lieu d'une boîte de dialogue. Sur l'ISO d'évaluation, le canal affiché n'est ni OEM, ni MAK, ni KMS : c'est un canal d'évaluation limité dans le temps, et <code>/xpr</code> donne la date à laquelle l'évaluation expirera (exemple représentatif ; l'intitulé exact dépend de l'image). Notez cette date dans votre fiche. Lancez aussi <code>winver</code> et comparez la version et la build avec le tableau du cours : 24H2 correspond à la build 26100, 25H2 à la build 26200 (une build 26300 correspond à une 26H2, plus récente que le tableau : vérifiez-la sur la page officielle d'état des versions).</p>` },
      { titre: "Nommer le poste selon la convention de l'entreprise", html: `
<p>Le nom attribué par défaut (de la forme <code>DESKTOP-</code> suivi de caractères aléatoires) ne respecte pas la convention <code>PC-SIE-0xx</code>. Renommez la VM par Paramètres, Système, Informations système, <strong>Renommer ce PC</strong>, ou en PowerShell élevé :</p>
<pre><code class="lang-powershell">Rename-Computer -NewName 'PC-SIE-012' -Restart</code></pre>
<p>Après le redémarrage, vérifiez avec <code>$env:COMPUTERNAME</code>. Prenez l'instantané <code>02-poste-nomme</code>. La jonction au domaine <code>ad.durand-transports.example</code> sera réalisée au chapitre m10-c03, quand les contrôleurs de domaine existeront.</p>` },
      { titre: "Observer Sysprep sur un clone", html: `
<p>Éteignez la VM et créez un <strong>clone lié</strong> nommé <code>REF-SYSPREP</code> (clic droit, Cloner, clone lié, nouvelles adresses MAC). Toute la suite se fait <strong>sur le clone uniquement</strong> : <code>PC-SIE-012</code> n'est pas touchée.</p>
<p>Démarrez le clone, ouvrez une invite de commandes en administrateur et lancez :</p>
<pre><code class="lang-cmd">C:&#92;Windows&#92;System32&#92;Sysprep&#92;sysprep.exe /generalize /oobe /shutdown</code></pre>
<p>Si Sysprep échoue, ouvrez <code>C:&#92;Windows&#92;System32&#92;Sysprep&#92;Panther&#92;setupact.log</code> dans le Bloc-notes et cherchez les lignes contenant <code>Error</code> : notez la cause dans votre fiche. Si Sysprep réussit, la VM s'éteint. Redémarrez-la : elle repasse par l'<strong>OOBE</strong> comme un poste neuf, et le nom <code>PC-SIE-012</code> a disparu. C'est exactement ce que l'on capturerait ensuite avec <code>DISM /Capture-Image</code> depuis WinPE. Supprimez le clone à la fin du TP.</p>` },
      { titre: "Rédiger la fiche d'installation", html: `
<p>Rédigez la fiche qui accompagnera ce poste dans l'inventaire :</p>
<pre class="schema">Nom du poste            : PC-SIE-012
Édition / version / build :
Mode de démarrage        : UEFI        Démarrage sécurisé :
TPM (version, état)      :
Partitions (n°, type, taille) :
Canal de licence / état / expiration :
Compte local créé        : admin.local (mot de passe dans le coffre de l'équipe)
Fin de support de cette version pour cette édition :
Instantanés              : 00-vm-vide, 01-oobe-terminee, 02-poste-nomme
Date et technicien       :</pre>
<p>Calculez la date de fin de support à partir de la règle des 24 et 36 mois du cours, et vérifiez-la sur la page officielle d'état des versions de Windows.</p>` }
    ],
    verification: [
      "L'installateur refuse la VM sans TPM ni EFI et le message obtenu est noté",
      "Get-Disk affiche GPT et Get-Partition montre exactement les types System, Reserved, Basic (C) et Recovery",
      "Confirm-SecureBootUEFI renvoie True, Get-Tpm affiche TpmPresent et TpmReady à True et SpecVersion commence par 2.0",
      "Le compte local admin.local a été créé par l'option Joindre un domaine à la place, et les choix de confidentialité sont notés",
      "Le poste s'appelle PC-SIE-012 ($env:COMPUTERNAME) et la fiche indique l'édition, la build, le canal de licence et la date d'expiration de l'évaluation",
      "Le clone généralisé par Sysprep redémarre sur l'OOBE, ou la cause de l'échec est relevée dans setupact.log",
      "Les trois instantanés 00, 01 et 02 existent"
    ],
    pourAllerPlusLoin: `
<p>Installez le kit ADK et son module WinPE sur l'hôte, préparez une clé WinPE et capturez l'image du clone généralisé avec <code>DISM /Capture-Image</code>. Créez ensuite avec Windows System Image Manager un fichier <code>unattend.xml</code> minimal qui fixe la langue, le fuseau horaire et le nom du poste, et appliquez l'image sur une nouvelle VM vierge : comparez le temps passé avec l'installation manuelle. Enfin, lisez sur la page officielle d'état des versions de Windows les problèmes connus de la version installée : c'est un réflexe à prendre avant chaque déploiement.</p>`
  }
});

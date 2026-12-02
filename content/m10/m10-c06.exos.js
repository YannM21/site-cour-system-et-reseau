COURSE.registerExos({
  id: "m10-c06",
  exercices: [
    {
      titre: "Calculer des droits effectifs sur SRV-FIC01",
      niveau: 1,
      enonce: `
<p>Les partages de SRV-FIC01 sont configurés comme dans le cours : autorisations de partage <em>Utilisateurs du domaine</em> Modifier et <em>Admins du domaine</em> Contrôle total ; droits NTFS posés sur des groupes domaine local ; énumération basée sur l'accès (ABE) activée. Rappel des appartenances : <code>j.martin</code> dans <code>GG_Comptabilite</code>, <code>l.petit</code> dans <code>GG_Commercial</code>, la directrice <code>c.durand</code> dans <code>GG_Direction</code> ; <code>GG_Comptabilite</code> est membre de <code>DL_Partage-Compta_RW</code> et de <code>DL_Partage-Commun_RW</code>, <code>GG_Direction</code> de <code>DL_Partage-Compta_R</code>, <code>DL_Partage-Direction_RW</code> et <code>DL_Partage-Commun_RW</code>, <code>GG_Commercial</code> de <code>DL_Partage-Commun_RW</code>.</p>
<p>Complétez le tableau du droit effectif par le réseau (Modifier, Lecture, Aucun), puis expliquez ce que l'énumération basée sur l'accès change à ce que chacun voit à l'intérieur d'un partage et dans <code>&#92;&#92;SRV-FIC01&#92;Perso$</code>.</p>
<table>
  <thead><tr><th>Utilisateur</th><th>Compta</th><th>Direction</th><th>Commun</th></tr></thead>
  <tbody>
    <tr><td>j.martin</td><td></td><td></td><td></td></tr>
    <tr><td>c.durand</td><td></td><td></td><td></td></tr>
    <tr><td>l.petit</td><td></td><td></td><td></td></tr>
  </tbody>
</table>
<p>Un collègue propose de passer l'autorisation de partage de <code>Compta</code> à <em>Tout le monde : Contrôle total</em> « puisque NTFS fait le tri ». Qu'en pensez-vous ?</p>`,
      correction: `
<p>Par le réseau, le droit effectif est le plus restrictif des deux couches : autorisation de partage (ici Modifier pour tous les utilisateurs du domaine) et droit NTFS. Le partage étant large, c'est NTFS qui décide.</p>
<table>
  <thead><tr><th>Utilisateur</th><th>Compta</th><th>Direction</th><th>Commun</th></tr></thead>
  <tbody>
    <tr><td>j.martin</td><td>Modifier</td><td>Aucun</td><td>Modifier</td></tr>
    <tr><td>c.durand</td><td>Lecture (et exécution)</td><td>Modifier</td><td>Modifier</td></tr>
    <tr><td>l.petit</td><td>Aucun</td><td>Aucun</td><td>Modifier</td></tr>
  </tbody>
</table>
<p>Avec l'ABE, un utilisateur ne voit que les dossiers sur lesquels il a au moins le droit de lecture : dans <code>Perso$</code>, chacun ne voit que son propre dossier ; dans un partage, les sous-dossiers interdits disparaissent de la liste au lieu d'afficher « Accès refusé ».</p>
<p>Sur la proposition : les autorisations de partage larges, avec NTFS qui fait le tri, sont bien la méthode du cours, mais <em>Contrôle total</em> au partage permettrait, combiné à un droit NTFS suffisant, de modifier les autorisations. Le modèle retenu (<em>Utilisateurs du domaine</em> Modifier, <em>Admins du domaine</em> Contrôle total) reste large sans ouvrir aux comptes hors domaine ni à la modification des droits par le réseau : on le garde.</p>`
    },
    {
      titre: "Lire la configuration des dossiers personnels",
      niveau: 1,
      enonce: `
<p>Voici les commandes du cours pour la racine des dossiers personnels :</p>
<pre><code class="lang-powershell">icacls 'D:&#92;Partages&#92;Perso' /inheritance:r /grant:r 'DURAND&#92;Admins du domaine:(OI)(CI)F' '*S-1-5-18:(OI)(CI)F' '*S-1-3-0:(OI)(CI)(IO)F' 'DURAND&#92;Utilisateurs du domaine:(RX,AD)'
New-SmbShare -Name 'Perso$' -Path 'D:&#92;Partages&#92;Perso' -FolderEnumerationMode AccessBased -FullAccess 'DURAND&#92;Utilisateurs du domaine'</code></pre>
<ol>
  <li>Expliquez le rôle de <code>/inheritance:r</code> et de chacune des quatre entrées. Que signifient <code>*S-1-5-18</code>, <code>*S-1-3-0</code> et <code>(IO)</code> ?</li>
  <li>Pourquoi l'entrée de <em>Utilisateurs du domaine</em> n'a-t-elle aucun indicateur <code>(OI)(CI)</code> ?</li>
  <li>La redirection de dossiers crée <code>D:&#92;Partages&#92;Perso&#92;j.martin</code>. Qui y a accès ? Lucas Petit peut-il ouvrir ce dossier ? Peut-il le voir ?</li>
  <li>Un stagiaire affirme que le <code>$</code> du nom du partage suffit à protéger les données. Corrigez-le.</li>
  <li>Le helpdesk doit récupérer un fichier dans le dossier de <code>j.martin</code> et obtient « Accès refusé » avec un compte <em>Admins du domaine</em>. Pourquoi ?</li>
</ol>`,
      correction: `
<ol>
  <li><code>/inheritance:r</code> coupe l'héritage et supprime les entrées héritées de <code>D:&#92;</code> ; <code>/grant:r</code> remplace les entrées explicites du compte cité. Entrées :
    <ul>
      <li><em>Admins du domaine</em> : contrôle total sur le dossier, ses sous-dossiers et fichiers (<code>(OI)(CI)F</code>) ;</li>
      <li><code>*S-1-5-18</code> : SID de <code>SYSTEM</code>, contrôle total ; la forme SID fonctionne quelle que soit la langue du serveur ;</li>
      <li><code>*S-1-3-0</code> : SID de <em>CREATEUR PROPRIETAIRE</em>, contrôle total avec <code>(IO)</code> (<em>inherit only</em>) : l'entrée ne s'applique pas à la racine elle-même, seulement à ce qui y sera créé, et elle est remplacée à la création par le compte créateur ;</li>
      <li><em>Utilisateurs du domaine</em> : lecture et exécution plus <code>AD</code> (ajout de données, soit « créer des sous-dossiers » pour un dossier), sur la racine seule.</li>
    </ul>
  </li>
  <li>Sans <code>(OI)(CI)</code>, l'entrée ne s'hérite pas : elle ne vaut que pour la racine. Les utilisateurs peuvent lister la racine et y créer leur dossier, mais n'obtiennent aucun droit dans les dossiers des autres.</li>
  <li>Dans <code>j.martin</code> : <code>j.martin</code> (contrôle total, par <em>CREATEUR PROPRIETAIRE</em>), <em>Admins du domaine</em> et <code>SYSTEM</code> par héritage, sauf si la redirection a appliqué les droits exclusifs (point 5). Lucas Petit n'a aucun droit hérité sur ce dossier : il ne peut pas l'ouvrir, et grâce à l'ABE il ne le voit même pas dans la liste.</li>
  <li>Le <code>$</code> masque seulement le partage dans l'exploration du réseau ; quiconque connaît le chemin <code>&#92;&#92;SRV-FIC01&#92;Perso$</code> peut l'ouvrir. La sécurité vient des droits NTFS, ici très restrictifs.</li>
  <li>Par défaut, la redirection de dossiers accorde à l'utilisateur des <strong>droits exclusifs</strong> sur son dossier : les administrateurs n'y ont plus accès sans en prendre possession. Cela protège la confidentialité mais complique les dépannages ; l'option se règle dans la GPO de redirection. Une prise de possession doit être justifiée et tracée.</li>
</ol>`
    },
    {
      titre: "Construire l'espace de noms et déménager un dossier",
      niveau: 2,
      enonce: `
<ol>
  <li>Écrivez les commandes qui créent l'espace de noms de domaine <code>&#92;&#92;ad.durand-transports.example&#92;Partages</code> hébergé par SRV-FIC01 et SRV-DC01, avec ABE, puis les quatre dossiers Commun, Compta, Direction et Exploitation pointant vers les partages de SRV-FIC01. Précisez sur quelles machines s'exécutent les premières commandes.</li>
  <li>Pourquoi un espace de noms de domaine plutôt qu'autonome ? Que se passe-t-il si SRV-FIC01 est arrêté pour maintenance : les utilisateurs peuvent-ils encore parcourir la racine ? Et ouvrir <code>Compta</code> ?</li>
  <li>Dans un an, le dossier Exploitation doit déménager vers un nouveau serveur <code>SRV-FIC02</code>. Décrivez les étapes, la commande de copie et ce qu'il faut modifier dans les GPO de lecteurs réseau.</li>
  <li>Le lendemain du basculement, un poste écrit encore dans l'ancienne cible. Expliquez et corrigez.</li>
</ol>`,
      correction: `
<ol>
  <li>Sur <strong>chaque serveur d'espace de noms</strong> (SRV-FIC01 et SRV-DC01) :
<pre><code class="lang-powershell">Install-WindowsFeature -Name FS-DFS-Namespace -IncludeManagementTools
New-Item -Path 'C:&#92;DFSRoots&#92;Partages' -ItemType Directory -Force | Out-Null
New-SmbShare -Name 'Partages' -Path 'C:&#92;DFSRoots&#92;Partages' -ReadAccess 'Tout le monde'</code></pre>
  Puis, une seule fois, depuis un serveur disposant des outils DFS :
<pre><code class="lang-powershell">New-DfsnRoot -Path '&#92;&#92;ad.durand-transports.example&#92;Partages' -TargetPath '&#92;&#92;SRV-FIC01&#92;Partages' -Type DomainV2 -EnableAccessBasedEnumeration $true
New-DfsnRootTarget -Path '&#92;&#92;ad.durand-transports.example&#92;Partages' -TargetPath '&#92;&#92;SRV-DC01&#92;Partages'
foreach ($nom in 'Commun', 'Compta', 'Direction', 'Exploitation') {
    New-DfsnFolder -Path "&#92;&#92;ad.durand-transports.example&#92;Partages&#92;$nom" -TargetPath "&#92;&#92;SRV-FIC01&#92;$nom"
}
Get-DfsnFolderTarget -Path '&#92;&#92;ad.durand-transports.example&#92;Partages&#92;Compta'</code></pre>
  Le partage racine ne contient aucun fichier : la lecture seule pour <em>Tout le monde</em> (<em>Everyone</em> sur un système anglais) suffit.</li>
  <li>Un espace de noms <strong>autonome</strong> porterait le nom d'un serveur, ce qu'on cherche justement à éviter. Celui de <strong>domaine</strong> est décrit dans l'annuaire et hébergé par plusieurs serveurs. SRV-FIC01 arrêté : la racine reste accessible grâce à SRV-DC01, second serveur d'espace de noms. En revanche, <code>Compta</code> n'a qu'une cible, <code>&#92;&#92;SRV-FIC01&#92;Compta</code> : le dossier est inaccessible. L'espace de noms ne transporte aucune donnée ; la haute disponibilité des données exigerait une seconde cible synchronisée (DFSR).</li>
  <li>Étapes :
    <ol>
      <li>créer sur SRV-FIC02 le dossier et le partage <code>Exploitation</code>, avec les mêmes autorisations ;</li>
      <li>copier les données en conservant les droits NTFS : <code>robocopy &#92;&#92;SRV-FIC01&#92;Exploitation &#92;&#92;SRV-FIC02&#92;Exploitation /MIR /COPYALL</code> (une première passe en journée, une passe finale juste avant le basculement) ;</li>
      <li>ajouter la nouvelle cible au dossier de l'espace de noms (console <code>dfsmgmt.msc</code>, ou <code>New-DfsnFolderTarget</code>) ;</li>
      <li>désactiver l'ancienne cible (<code>Set-DfsnFolderTarget</code> avec l'état <code>Offline</code>), vérifier, puis la supprimer (<code>Remove-DfsnFolderTarget</code>).</li>
    </ol>
  <strong>Rien</strong> à modifier dans les GPO : le lecteur <code>T:</code> pointe vers <code>&#92;&#92;ad.durand-transports.example&#92;Partages&#92;Exploitation</code>, qui ne contient aucun nom de serveur.</li>
  <li>Le client garde la <strong>référence en cache</strong> (le cours indique 1 800 secondes pour un dossier, 300 pour la racine) : tant qu'elle est valide, il continue vers l'ancienne cible. Correction : faire reconnecter le poste (fermeture de session) ou vider le cache des références ; c'est aussi pourquoi on désactive l'ancienne cible et on attend avant de la supprimer, et pourquoi la passe finale de <code>robocopy</code> se fait quand plus personne n'écrit.</li>
</ol>`
    },
    {
      titre: "Maîtriser l'espace disque avec FSRM",
      niveau: 2,
      enonce: `
<p>Trois situations sur SRV-FIC01 :</p>
<ol>
  <li>On veut limiter chaque dossier personnel à 2 Go, avec un avertissement dans le journal à 85 %, y compris pour les dossiers des futurs arrivants. Écrivez les commandes.</li>
  <li>La direction veut connaître l'occupation du dossier <code>Commun</code> avant de décider d'une limite. Que posez-vous ?</li>
  <li>Le 30 avril, les comptables reçoivent « espace disque insuffisant » en enregistrant dans <code>Compta</code>, alors que <code>D:</code> a encore 600 Go libres. Quelle est la cause probable, comment la confirmez-vous, et que changez-vous pour l'avenir ?</li>
  <li>Écrivez le filtre qui interdit exécutables et scripts dans <code>Commun</code>. Pourquoi créer son propre groupe de fichiers ? Quelle est la limite de cette mesure ?</li>
  <li>Un administrateur propose d'utiliser plutôt les quotas NTFS du volume <code>D:</code>. Comparez.</li>
</ol>`,
      correction: `
<ol>
  <li>Un modèle et un quota automatique, qui s'applique aux sous-dossiers existants et futurs :
<pre><code class="lang-powershell">$action = New-FsrmAction -Type Event -EventType Warning -Body 'Le dossier [Quota Path] a atteint [Quota Threshold] % de son quota.'
$seuil = New-FsrmQuotaThreshold -Percentage 85 -Action $action
New-FsrmQuotaTemplate -Name 'Perso-2Go' -Size 2GB -Threshold $seuil
New-FsrmAutoQuota -Path 'D:&#92;Partages&#92;Perso' -Template 'Perso-2Go'</code></pre>
  Les variables entre crochets sont remplacées par FSRM dans le message.</li>
  <li>Un <strong>quota souple</strong>, qui mesure et alerte sans bloquer : <code>New-FsrmQuota -Path 'D:&#92;Partages&#92;Commun' -Size 100GB -SoftLimit</code>, puis <code>Get-FsrmQuota | Format-Table Path, Size, Usage, SoftLimit</code> ; les rapports de stockage FSRM (gros fichiers, doublons, fichiers anciens) complètent l'analyse.</li>
  <li>Un <strong>quota strict</strong> sur <code>Compta</code> est atteint : il interdit l'écriture au-delà de la limite, quelle que soit la place libre sur le volume. Confirmation : <code>Get-FsrmQuota -Path 'D:&#92;Partages&#92;Compta'</code> (comparer <code>Usage</code> et <code>Size</code>) et le journal d'événements. Correction immédiate : augmenter la limite après accord. Pour l'avenir, comme dans le cas réel du cours : un seuil d'avertissement à 85 % envoyé à l'équipe informatique sur tout quota strict, des quotas souples sur les dossiers de production, les quotas stricts réservés aux dossiers personnels.</li>
  <li>
<pre><code class="lang-powershell">New-FsrmFileGroup -Name 'Executables-Durand' -IncludePattern @('*.exe', '*.msi', '*.bat', '*.cmd', '*.ps1', '*.vbs', '*.js')
New-FsrmFileScreen -Path 'D:&#92;Partages&#92;Commun' -IncludeGroup 'Executables-Durand' -Active</code></pre>
  Les groupes et modèles prédéfinis de FSRM portent des noms traduits selon la langue du serveur : un groupe personnel rend le script portable. Pour un filtre seulement journalisé (passif), utile pour mesurer l'impact avant de bloquer, on écrit <code>-Active:$false</code>. Limite : le filtrage se fait sur l'extension et se contourne en renommant le fichier ; c'est une mesure d'hygiène, pas une protection contre un attaquant déterminé.</li>
  <li>Les quotas NTFS s'appliquent <strong>par utilisateur, sur tout un volume</strong>, calculés selon le propriétaire de chaque fichier, sans modèles ni quota automatique, avec seulement un événement comme notification. Les quotas FSRM s'appliquent <strong>par dossier</strong>, selon la taille réelle du dossier, avec modèles, quotas automatiques et notifications variées. L'organisation par partages appelle FSRM.</li>
</ol>`
    },
    {
      titre: "Ouvrir un serveur de fichiers à Grenoble ?",
      niveau: 3,
      enonce: `
<p>Le responsable de l'agence de Grenoble se plaint de la lenteur d'ouverture des gros fichiers de planification du dossier <code>Exploitation</code>, à travers la liaison inter-sites. Il propose : « Mettons un serveur à Grenoble avec une copie répliquée du dossier Exploitation ; comme ça, en plus, on aura une sauvegarde. » Les exploitants de Lyon et de Grenoble modifient souvent les mêmes classeurs de planification dans la même journée.</p>
<ol>
  <li>Expliquez comment DFSR et l'espace de noms permettraient aux postes de Grenoble de travailler sur une copie locale (mécanismes de réplication et choix de la cible).</li>
  <li>Analysez les deux affirmations du responsable : gain de performance et « sauvegarde ».</li>
  <li>Quel risque spécifique pose la modification des mêmes classeurs sur les deux sites ? Que propose DFSR en cas de conflit ?</li>
  <li>Lors de la mise en place, quel paramètre de l'assistant présente un risque de perte de données, et quelle précaution prenez-vous ? Que dimensionnez-vous pour les gros fichiers ?</li>
  <li>Quelles solutions de protection des données recommandez-vous réellement, au niveau du serveur de fichiers, pour les erreurs du quotidien ?</li>
  <li>Concluez par une recommandation argumentée.</li>
</ol>`,
      correction: `
<ol>
  <li>Un groupe de réplication DFSR entre SRV-FIC01 et le serveur de Grenoble maintiendrait le dossier <code>Exploitation</code> synchronisé, en multi-maîtres, en ne transmettant que les blocs modifiés (RDC), avec une planification et une limite de bande passante adaptées à la liaison. Dans l'espace de noms, le dossier <code>Exploitation</code> recevrait deux cibles ; les postes grenoblois, rattachés au site <code>GRENOBLE-AGENCE</code> par leur sous-réseau, recevraient en priorité la référence de la cible de leur site.</li>
  <li><strong>Performance</strong> : réelle pour les lectures à Grenoble. <strong>Sauvegarde</strong> : faux. La réplication n'est pas une sauvegarde : un fichier supprimé, écrasé ou chiffré par un rançongiciel sur un membre l'est sur l'autre quelques secondes plus tard. La sauvegarde reste indispensable (m12).</li>
  <li>DFSR n'a <strong>pas de verrouillage entre serveurs</strong> : si un classeur est modifié à Lyon et à Grenoble avant réplication, la dernière écriture l'emporte et l'autre version est mise de côté dans le dossier caché <code>DfsrPrivate&#92;ConflictAndDeleted</code>. Les exploitants perdraient silencieusement du travail. DFSR convient aux données lues partout et modifiées à un seul endroit, ce qui n'est pas le cas ici.</li>
  <li>Le <strong>membre principal</strong> : lors de la synchronisation initiale, son contenu l'emporte. Désigner par erreur le nouveau serveur vide ou ancien remplacerait les fichiers récents de SRV-FIC01. Précautions : vérifier deux fois que SRV-FIC01 est principal (<code>Set-DfsrMembership</code> ou l'assistant), disposer d'une sauvegarde récente. Dimensionner la <strong>zone de transit</strong> au moins à la taille cumulée des plus gros fichiers du dossier ; suivre ensuite la file d'attente avec <code>Get-DfsrBacklog</code>.</li>
  <li>Les <strong>clichés instantanés</strong> du volume <code>D:</code> (deux par jour en semaine par défaut) : l'utilisateur restaure lui-même une version précédente par clic droit, <em>Propriétés</em>, <em>Versions précédentes</em>. Ils ne remplacent pas la sauvegarde, puisqu'ils sont sur le même disque, mais règlent l'essentiel des erreurs quotidiennes. S'y ajoute la sauvegarde du serveur (m12).</li>
  <li>Recommandation : <strong>ne pas répliquer</strong> le dossier Exploitation tant que les mêmes classeurs sont modifiés sur les deux sites ; mesurer d'abord la liaison et les fichiers concernés (rapports FSRM sur les gros fichiers), envisager une amélioration de la liaison ou une organisation qui attribue chaque classeur à un seul site. Si une réplication est retenue plus tard, elle portera sur des données modifiées à un seul endroit, avec un membre principal vérifié et une sauvegarde indépendante. Dans tous les cas, activer les clichés instantanés et garantir la sauvegarde.</li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Pourquoi place-t-on les données de SRV-FIC01 sur un volume D: séparé du système ?", choix: ["Parce que NTFS ne peut pas être utilisé sur le volume système d'un serveur membre qui publie des partages SMB aux utilisateurs", "Pour qu'un volume de données plein ne bloque pas le système et que quotas, clichés et sauvegardes se gèrent à part", "Parce que les partages SMB ne peuvent pas être créés sur C:", "Pour pouvoir utiliser ReFS, obligatoire pour les partages"], bonne: 1, explication: "Séparer les données du système évite qu'un volume plein bloque le serveur, permet de sauvegarder et restaurer indépendamment, et les quotas et clichés instantanés se règlent par volume. NTFS reste le choix habituel d'un serveur de fichiers généraliste." },
      { q: "Selon le cours, où pose-t-on les droits NTFS d'un serveur de fichiers bien tenu ?", choix: ["Sur chaque fichier, selon son propriétaire", "Au cinquième niveau de l'arborescence, au plus près des données, pour que chaque sous-dossier ait exactement les droits voulus", "Sur les dossiers de premier niveau, un par population ayant des droits différents, hérités en dessous", "Uniquement dans les autorisations de partage"], bonne: 2, explication: "Un dossier de premier niveau par population, avec des droits posés à ce niveau sur des groupes DL_ et hérités en dessous. Les droits posés à la main en profondeur sont invisibles et impossibles à auditer ; les autorisations de partage restent larges." },
      { q: "Pourquoi écrit-on *S-1-5-18 plutôt que SYSTEM dans une commande icacls ?", choix: ["Parce que la forme SID fonctionne quelle que soit la langue du serveur", "Parce que le nom SYSTEM n'est pas reconnu par icacls lorsqu'il est utilisé sur un volume de données autre que C:", "Parce que icacls n'accepte pas les noms de comptes", "Pour masquer le compte aux utilisateurs"], bonne: 0, explication: "Les noms des comptes intégrés sont traduits (Système, CREATEUR PROPRIETAIRE sur un système français) ; le SID est identique partout, ce qui rend les scripts portables." },
      { q: "Sur la racine des dossiers personnels, quelle entrée permet à chaque utilisateur d'obtenir le contrôle total de son seul dossier ?", choix: ["Utilisateurs du domaine en contrôle total sur la racine et sur tous les sous-dossiers créés par la redirection", "Admins du domaine en contrôle total", "L'autorisation de partage Contrôle total", "CREATEUR PROPRIETAIRE en contrôle total sur les sous-dossiers et fichiers seulement"], bonne: 3, explication: "CREATEUR PROPRIETAIRE (S-1-3-0), en héritage seul (IO), est remplacé à la création du dossier par le compte qui l'a créé. Utilisateurs du domaine n'a que la liste et la création de dossiers sur la racine seule." },
      { q: "Le partage Perso$ est-il protégé par le $ de son nom ?", choix: ["Oui : seuls les administrateurs du serveur et les comptes qui connaissent le mot de passe du partage peuvent ouvrir un partage caché", "Non : le $ le masque seulement dans l'exploration du réseau ; la sécurité vient des droits NTFS", "Oui, à condition que l'ABE soit activée", "Non, car les partages cachés sont accessibles sans authentification"], bonne: 1, explication: "Le $ final retire le partage de la liste affichée par l'exploration du réseau, rien de plus : quiconque connaît le chemin peut l'ouvrir, et ce sont les droits NTFS qui protègent les données." },
      { q: "Un poste ouvre \\\\ad.durand-transports.example\\Partages\\Compta. Que fait l'espace de noms DFS ?", choix: ["Il transporte les données du partage cible vers le poste, en servant de relais entre le client et le serveur de fichiers", "Il copie le dossier sur le serveur d'espace de noms", "Il renvoie une référence ; le poste accède ensuite directement au partage", "Il redirige les requêtes DNS vers SRV-FIC01"], bonne: 2, explication: "L'espace de noms ne transporte aucune donnée : le client reçoit une référence (referral), la garde en cache, puis dialogue directement en SMB avec la cible, ici \\\\SRV-FIC01\\Compta." },
      { q: "Quel avantage décisif l'espace de noms de domaine présente-t-il sur un espace de noms autonome ?", choix: ["Il chiffre les données", "Il ne nécessite aucun partage racine", "Il réplique automatiquement les fichiers entre les serveurs d'espace de noms, ce qui en fait une sauvegarde", "Il porte le nom du domaine, est décrit dans l'annuaire et peut être hébergé par plusieurs serveurs"], bonne: 3, explication: "Un espace de noms autonome porte le nom d'un serveur, ce qui reproduit le problème initial. Celui de domaine est indépendant des serveurs et tolérant à la panne d'un serveur d'espace de noms. La réplication des fichiers relève de DFSR." },
      { q: "Le dossier Exploitation déménage vers un nouveau serveur, derrière l'espace de noms. Que faut-il modifier dans la GPO des lecteurs réseau ?", choix: ["Rien : le chemin publié ne contient aucun nom de serveur", "Le chemin du lecteur T:", "Le ciblage au niveau de l'élément", "L'action du lecteur, à passer sur Remplacer"], bonne: 0, explication: "On ajoute la nouvelle cible, on désactive puis supprime l'ancienne : les postes suivent sans aucune modification des GPO. D'où la règle : ne jamais publier aux utilisateurs un chemin qui contient le nom d'un serveur." },
      { q: "Quelle commande copie un dossier vers un nouveau serveur en conservant ses droits NTFS ?", choix: ["Copy-Item -Recurse", "robocopy source destination /MIR /COPYALL", "xcopy source destination /E, qui recopie toute l'arborescence avec les fichiers vides", "New-SmbShare -Path"], bonne: 1, explication: "robocopy avec /COPYALL copie données, attributs, horodatages, droits NTFS, propriétaire et informations d'audit ; /MIR reproduit l'arborescence à l'identique. Copy-Item et xcopy /E ne conservent pas les ACL par défaut." },
      { q: "Un salarié supprime par erreur un dossier du partage Exploitation, répliqué par DFSR vers un second serveur. Que se passe-t-il ?", choix: ["Le second serveur conserve le dossier, qui sert de sauvegarde tant qu'on ne relance pas la réplication", "DFSR demande une confirmation à l'administrateur", "La suppression est répliquée sur l'autre membre quelques secondes plus tard", "DFSR bloque la suppression tant que le second serveur est en ligne"], bonne: 2, explication: "La réplication n'est pas une sauvegarde : une suppression, un écrasement ou un chiffrement par rançongiciel se propage à tous les membres. On restaure à partir des clichés instantanés ou de la sauvegarde." },
      { q: "Lors de la création d'un groupe de réplication DFSR, quel est le rôle du membre principal ?", choix: ["Son contenu fait autorité lors de la synchronisation initiale", "Il est le seul membre à accepter les modifications, les autres recevant une copie en lecture seule", "Il héberge la zone de transit de tous les membres", "Il sert de serveur d'espace de noms"], bonne: 0, explication: "Lors de la première synchronisation, le contenu du membre principal l'emporte. Désigner par erreur un serveur vide ou ancien remplacerait les fichiers récents des autres membres ; ensuite, la réplication est multi-maîtres." },
      { q: "Vous voulez connaître l'occupation du dossier Commun pendant un mois avant de fixer une limite. Que posez-vous ?", choix: ["Un quota strict de 100 Go", "Un filtre de fichiers passif", "Un quota NTFS sur le volume D:, qui mesure l'occupation de chaque dossier", "Un quota souple FSRM"], bonne: 3, explication: "Un quota souple alerte sans bloquer et affiche l'usage réel du dossier ; un quota strict interdirait l'écriture. Les quotas NTFS se calculent par utilisateur et par volume, et un filtre de fichiers ne mesure rien." },
      { q: "Un quota strict est atteint sur le dossier Compta alors que le volume D: a beaucoup d'espace libre. Que voient les utilisateurs ?", choix: ["Rien : FSRM envoie seulement un courriel", "Un message d'espace disque insuffisant à l'enregistrement", "Un message d'accès refusé lié aux droits NTFS", "Leurs fichiers sont déplacés automatiquement vers Commun, qui dispose encore d'espace"], bonne: 1, explication: "Un quota strict interdit toute écriture au-delà de la limite : l'utilisateur reçoit un message d'espace insuffisant, comme dans le cas réel du cabinet comptable. D'où l'intérêt d'un seuil d'avertissement à 85 %." },
      { q: "Un classeur reste verrouillé par un collègue parti en congé. Que faites-vous sur SRV-FIC01 ?", choix: ["Redémarrer le service Serveur pour libérer d'un coup tous les fichiers ouverts du partage", "Supprimer le fichier et le restaurer depuis un cliché", "Prévenir, fermer avec Close-SmbOpenFile et tracer l'action", "Retirer le collègue de ses groupes"], bonne: 2, explication: "Get-SmbOpenFile montre qui tient le fichier et depuis quel poste ; Close-SmbOpenFile le libère. Fermer un fichier ouvert fait perdre les modifications non enregistrées : on prévient l'utilisateur ou son responsable, et on trace dans le ticket." }
    ]
  },
  tp: {
    titre: "Mettre en service le serveur de fichiers SRV-FIC01",
    duree: "3 h 30",
    objectif: "Installer les rôles de fichiers, durcir l'arborescence D:\\Partages, publier les partages et les dossiers personnels, créer l'espace de noms de domaine, vérifier les lecteurs et la redirection depuis PC-SIE-012, configurer quotas, filtres et clichés instantanés, puis libérer un fichier verrouillé.",
    materiel: [
      "SRV-DC01, SRV-DC02, SRV-FIC01 et PC-SIE-012 des TP précédents (dossiers D:\\Partages et groupes DL_ de m10-c04, GPO-U-Lecteurs-Reseau de m10-c05)",
      "Comptes de test j.martin, s.bernard et l.petit",
      "Environ 5 Go libres sur le disque de données de SRV-FIC01"
    ],
    etapes: [
      { titre: "Installer les rôles et durcir la racine", html: `
<p>Sur <code>SRV-FIC01</code>, en administrateur :</p>
<pre><code class="lang-powershell">Install-WindowsFeature -Name FS-FileServer, FS-Resource-Manager, FS-DFS-Namespace, FS-DFS-Replication -IncludeManagementTools
icacls 'D:&#92;Partages' /inheritance:r /grant:r 'DURAND&#92;Admins du domaine:(OI)(CI)F' '*S-1-5-18:(OI)(CI)F'
icacls 'D:&#92;Partages&#92;Compta'</code></pre>
<p>Les entrées héritées de <code>D:&#92;</code> (comme <em>Utilisateurs</em>) ont disparu des sous-dossiers ; il reste les administrateurs, <code>SYSTEM</code> et les groupes <code>DL_</code> posés en m10-c04. C'est la correction annoncée lors du contrôle d'accès effectif du TP précédent.</p>` },
      { titre: "Publier les partages des services", html: `
<pre><code class="lang-powershell">foreach ($nom in 'Commun', 'Compta', 'Direction', 'Exploitation') {
    New-SmbShare -Name $nom -Path "D:&#92;Partages&#92;$nom" -FolderEnumerationMode AccessBased -ChangeAccess 'DURAND&#92;Utilisateurs du domaine' -FullAccess 'DURAND&#92;Admins du domaine'
}
Get-SmbShare | Where-Object Path -like 'D:*' | Format-Table Name, Path, FolderEnumerationMode
Get-SmbShareAccess -Name 'Compta'</code></pre>
<p>Dans le laboratoire, <code>Compta</code> est créé ici avec les autres ; en production, il existait déjà depuis m09-c06.</p>` },
      { titre: "Préparer les dossiers personnels et la redirection", html: `
<p>Sur <code>SRV-FIC01</code>, appliquez les commandes de la section 2 du cours (racine <code>D:&#92;Partages&#92;Perso</code>, quatre entrées icacls, partage <code>Perso$</code> avec ABE). Sur <code>SRV-DC01</code>, créez dans la GPMC la GPO <code>GPO-U-Redirection-Dossiers</code>, liée à <code>OU=Siege</code> et <code>OU=Grenoble</code> : <em>Configuration utilisateur</em>, <em>Stratégies</em>, <em>Paramètres Windows</em>, <em>Redirection de dossiers</em>, <em>Documents</em>, propriétés : paramètre <em>De base</em>, emplacement « Créer un dossier pour chaque utilisateur sous le chemin racine », chemin racine <code>&#92;&#92;SRV-FIC01&#92;Perso$</code>. Lisez l'onglet <em>Paramètres</em> et repérez l'option des droits exclusifs.</p>` },
      { titre: "Créer l'espace de noms de domaine", html: `
<p>Exécutez sur <code>SRV-FIC01</code> <strong>et</strong> sur <code>SRV-DC01</code> l'installation du rôle d'espace de noms, la création de <code>C:&#92;DFSRoots&#92;Partages</code> et du partage racine <code>Partages</code> (section 3 du cours). Puis, sur <code>SRV-FIC01</code>, créez la racine de domaine, la seconde cible et les quatre dossiers, et contrôlez :</p>
<pre><code class="lang-powershell">Get-DfsnRoot -Path '&#92;&#92;ad.durand-transports.example&#92;Partages' | Format-List Path, Type, State
Get-DfsnRootTarget -Path '&#92;&#92;ad.durand-transports.example&#92;Partages'
Get-DfsnFolder -Path '&#92;&#92;ad.durand-transports.example&#92;Partages&#92;*'
Get-DfsnFolderTarget -Path '&#92;&#92;ad.durand-transports.example&#92;Partages&#92;Compta'</code></pre>
<p>Ouvrez aussi la console <code>dfsmgmt.msc</code> et retrouvez l'espace de noms, ses deux serveurs et ses dossiers.</p>` },
      { titre: "Vérifier les lecteurs et la redirection depuis PC-SIE-012", html: `
<p>Sur <code>PC-SIE-012</code>, ouvrez une session avec <code>j.martin</code>, puis :</p>
<pre><code class="lang-cmd">gpupdate /force
net use
dir P:&#92;
dir S:&#92;</code></pre>
<p>Après une nouvelle ouverture de session (la redirection ne s'applique qu'à ce moment), vérifiez dans l'Explorateur, propriétés de <em>Documents</em>, onglet <em>Emplacement</em>, que le chemin est <code>&#92;&#92;SRV-FIC01&#92;Perso$&#92;j.martin&#92;Documents</code>. Créez un fichier dans <code>S:</code> et dans <em>Documents</em>.</p>
<p>Ouvrez ensuite une session avec <code>l.petit</code> : <code>P:</code> doit être présent, <code>S:</code> absent (ciblage) ; en tapant <code>&#92;&#92;ad.durand-transports.example&#92;Partages&#92;Compta</code>, il doit obtenir un refus d'accès ; en ouvrant <code>&#92;&#92;SRV-FIC01&#92;Perso$</code>, il ne doit voir que son propre dossier. Enfin, avec <code>s.bernard</code>, vérifiez <code>T:</code> (Exploitation).</p>` },
      { titre: "Tester la tolérance de l'espace de noms", html: `
<p>Sur <code>PC-SIE-012</code> (session <code>j.martin</code>), ouvrez <code>&#92;&#92;ad.durand-transports.example&#92;Partages</code>. Dans l'Explorateur, propriétés du dossier <code>Compta</code>, onglet <em>DFS</em> : relevez la cible active. Arrêtez ensuite le service d'espace de noms sur <code>SRV-FIC01</code> (<code>Stop-Service -Name Dfs</code>), fermez puis rouvrez la session et parcourez de nouveau la racine : elle reste accessible, servie par <code>SRV-DC01</code>. Le dossier <code>Compta</code> reste lui aussi accessible, car seul le service d'espace de noms est arrêté, pas le partage. Redémarrez le service (<code>Start-Service -Name Dfs</code>).</p>` },
      { titre: "Configurer quotas et filtres de fichiers", html: `
<p>Sur <code>SRV-FIC01</code>, appliquez les commandes FSRM de la section 5 du cours : modèle <code>Perso-2Go</code> avec seuil à 85 %, quota automatique sur <code>D:&#92;Partages&#92;Perso</code>, quota souple de 100 Go sur <code>Commun</code>, groupe <code>Executables-Durand</code> et filtre actif sur <code>Commun</code>. Puis testez :</p>
<pre><code class="lang-powershell">Get-FsrmQuota | Format-Table Path, Size, Usage, SoftLimit
fsutil file createnew D:&#92;Partages&#92;Perso&#92;j.martin&#92;test-85.bin 1900000000
fsutil file createnew D:&#92;Partages&#92;Perso&#92;j.martin&#92;test-quota.bin 600000000</code></pre>
<p>Le premier fichier (environ 1,77 Gio, soit 88 % de 2 Gio) franchit le seuil de 85 % : cherchez l'avertissement FSRM dans le journal <em>Application</em>. Le second doit être refusé pour dépassement du quota strict. Supprimez <code>test-85.bin</code>. Sur <code>PC-SIE-012</code>, avec <code>j.martin</code>, essayez de copier un fichier <code>essai.bat</code> dans <code>P:</code> : l'enregistrement doit être refusé. Renommez-le <code>essai.txt</code> et constatez la limite de la mesure.</p>` },
      { titre: "Activer les clichés instantanés et restaurer une version", html: `
<p>Sur <code>SRV-FIC01</code>, propriétés du volume <code>D:</code>, onglet <em>Clichés instantanés</em> : sélectionnez <code>D:</code>, <em>Activer</em>, puis <em>Paramètres</em> pour consulter la planification et la limite de stockage. Cliquez sur <em>Créer maintenant</em>.</p>
<p>Sur <code>PC-SIE-012</code>, avec <code>j.martin</code>, modifiez le fichier créé dans <code>S:</code> à l'étape 5, enregistrez, puis clic droit sur le fichier, <em>Propriétés</em>, <em>Versions précédentes</em> : restaurez la version du cliché et vérifiez son contenu. Notez que ces clichés sont sur le même disque que les données : ils ne remplacent pas la sauvegarde.</p>` },
      { titre: "Libérer un fichier verrouillé", html: `
<p>Sur <code>PC-SIE-012</code>, avec <code>j.martin</code>, ouvrez un document de <code>S:</code> dans le Bloc-notes ou WordPad et laissez-le ouvert. Sur <code>SRV-FIC01</code> :</p>
<pre><code class="lang-powershell">Get-SmbSession | Format-Table ClientUserName, ClientComputerName, NumOpens
Get-SmbOpenFile | Format-Table ClientUserName, ClientComputerName, Path
Get-SmbOpenFile | Where-Object Path -like '*Compta*' | Close-SmbOpenFile -Force</code></pre>
<p>Observez ce qui se passe dans l'application sur le poste lors du prochain enregistrement, et rédigez la phrase que vous écririez dans le ticket pour tracer l'action. Le Bloc-notes ne garde pas le fichier ouvert en permanence : s'il n'apparaît pas, utilisez WordPad ou un classeur.</p>` }
    ],
    verification: [
      "D:\\Partages n'hérite plus de D:\\ et ses sous-dossiers ne portent plus que les administrateurs, SYSTEM et les groupes DL_",
      "Les partages Commun, Compta, Direction, Exploitation et Perso$ existent avec FolderEnumerationMode AccessBased",
      "Get-DfsnRootTarget liste SRV-FIC01 et SRV-DC01, et les lecteurs P:, S: et T: fonctionnent selon les groupes des comptes de test",
      "Le dossier Documents de j.martin est redirigé vers \\\\SRV-FIC01\\Perso$\\j.martin\\Documents, invisible pour l'ABE de l.petit",
      "Le quota de 2 Go refuse le second fichier de test et le filtre bloque un .bat dans P:",
      "Une version précédente a été restaurée et un fichier ouvert a été fermé avec Close-SmbOpenFile"
    ],
    pourAllerPlusLoin: `
<p>Installez une VM temporaire <code>SRV-TEST01</code> (Windows Server 2025, membre du domaine) et créez un groupe de réplication DFSR pour un dossier de test entre <code>SRV-FIC01</code> (membre principal) et <code>SRV-TEST01</code>. Modifiez le même fichier sur les deux serveurs avant la réplication, puis retrouvez la version perdante dans <code>DfsrPrivate&#92;ConflictAndDeleted</code>. Suivez la file d'attente avec <code>Get-DfsrBacklog</code>. Enfin, générez un rapport de stockage FSRM « Fichiers volumineux » sur <code>D:&#92;Partages</code>.</p>`
  }
});

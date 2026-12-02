COURSE.registerChapter({
  id: "m10-c05",
  objectifs: [
    "Expliquer la structure d'un objet de stratégie de groupe (GPC et GPT) et la différence entre configuration ordinateur et configuration utilisateur",
    "Distinguer stratégies et préférences, et choisir l'outil adapté à un besoin",
    "Prévoir le résultat de plusieurs GPO grâce à l'ordre LSDOU, à l'héritage, au blocage et à l'option Appliqué",
    "Cibler une GPO par filtrage de sécurité, filtre WMI, ciblage au niveau de l'élément et mode de bouclage",
    "Créer, lier et paramétrer des GPO avec la console GPMC et le module GroupPolicy",
    "Diagnostiquer l'application des stratégies avec gpupdate, gpresult et le journal GroupPolicy, et sauvegarder les GPO"
  ],
  prerequis: [
    "Chapitre m10-c04 : arborescence des UO, groupes GG_ et DL_ de Transports Durand",
    "Chapitre m10-c03 : partages SYSVOL et NETLOGON, postes joints dans OU=Postes",
    "Chapitre m02-c04 : base de registre de Windows (HKLM, HKCU)"
  ],
  cours: `
<h2>Introduction : configurer cinquante postes comme un seul</h2>
<p>Transports Durand compte une cinquantaine de postes. Il faut que chacun verrouille sa session après dix minutes d'inactivité, que les comptables trouvent leur lecteur réseau <code>S:</code> à chaque ouverture de session, que les techniciens du service Informatique soient administrateurs de tous les postes, que le pare-feu ne puisse pas être désactivé. Configurer cela poste par poste prendrait des jours, et la moitié des réglages auraient dérivé au bout d'un mois.</p>
<p>Les <strong>stratégies de groupe</strong> (GPO, <em>Group Policy Objects</em>) répondent à ce besoin : on décrit une configuration une fois, dans l'annuaire, on la lie à une unité d'organisation, et chaque ordinateur ou utilisateur concerné l'applique et la réapplique en permanence. C'est l'outil central de l'administration d'un parc Windows en domaine, et c'est aussi une source classique d'incidents quand on ne comprend pas l'ordre dans lequel les stratégies s'appliquent. Plusieurs chapitres y ont déjà renvoyé (UAC en m02-c02, stratégie d'exécution PowerShell en m04-c03, audit en m14-c02, durcissement en m13-c02) : voici le mécanisme.</p>

<h2>1. Anatomie d'une GPO</h2>
<h3>Deux moitiés, deux emplacements</h3>
<p>Une GPO est stockée en deux parties, identifiées par le même GUID :</p>
<ul>
  <li>le <strong>conteneur</strong> (GPC, <em>Group Policy Container</em>), un objet de l'annuaire dans <code>CN=Policies,CN=System</code> du domaine, qui porte le nom, la version, l'état et les droits de la GPO ; il est répliqué par la réplication de l'annuaire ;</li>
  <li>le <strong>modèle</strong> (GPT, <em>Group Policy Template</em>), un dossier de <code>SYSVOL</code>, par exemple <code>&#92;&#92;ad.durand-transports.example&#92;SYSVOL&#92;ad.durand-transports.example&#92;Policies&#92;{GUID}</code>, qui contient les réglages eux-mêmes (fichiers <code>Registry.pol</code>, scripts, fichiers XML des préférences) ; il est répliqué par DFSR.</li>
</ul>
<pre class="schema">GPO « GPO-U-Lecteurs-Reseau »  GUID {3F2A9C1E-7B44-4D8E-9A61-2C5E0B7D4F18} (exemple)

  Annuaire (GPC)                               SYSVOL (GPT)
  CN={GUID},CN=Policies,CN=System,             Policies&#92;{GUID}&#92;
     DC=ad,DC=durand-transports,DC=example        GPT.INI            (numéro de version)
     - nom affiché, version, état                 Machine&#92;Registry.pol
     - droits (filtrage de sécurité)              User&#92;Registry.pol
     - filtre WMI associé                         User&#92;Preferences&#92;Drives&#92;Drives.xml
  répliqué par l'annuaire                      répliqué par DFSR

  Lien : attribut gPLink de l'UO (OU=Siege) qui pointe vers le GUID</pre>
<p>Les deux parties se répliquent par des chemins différents : si la réplication de SYSVOL est en panne, un contrôleur peut annoncer une GPO en version 12 et ne disposer que des fichiers de la version 9. C'est une cause d'incohérence étudiée en m10-c07.</p>
<h3>Configuration ordinateur et configuration utilisateur</h3>
<p>Chaque GPO contient deux sections indépendantes :</p>
<table>
  <thead><tr><th>Section</th><th>S'applique</th><th>Quand</th><th>Exemples</th></tr></thead>
  <tbody>
    <tr><td><strong>Configuration ordinateur</strong></td><td>aux comptes d'ordinateur situés sous l'UO liée</td><td>au démarrage, puis périodiquement</td><td>pare-feu, mises à jour, groupes locaux, BitLocker, stratégie d'exécution PowerShell</td></tr>
    <tr><td><strong>Configuration utilisateur</strong></td><td>aux comptes d'utilisateur situés sous l'UO liée</td><td>à l'ouverture de session, puis périodiquement</td><td>lecteurs réseau, fond d'écran, redirection de dossiers, verrouillage de session</td></tr>
  </tbody>
</table>
<p>Retenez cette règle, à l'origine d'innombrables tickets : <strong>une GPO ne s'applique qu'aux objets de son type situés sous l'UO où elle est liée</strong>. Des paramètres utilisateur dans une GPO liée à <code>OU=Postes</code> ne s'appliquent à personne, puisque cette UO ne contient aucun utilisateur. L'exception est le mode de bouclage, vu à la section 4.</p>
<h3>L'actualisation</h3>
<p>Les postes et serveurs membres réappliquent les stratégies en arrière-plan toutes les <strong>90 minutes</strong>, avec un décalage aléatoire de 0 à 30 minutes pour ne pas solliciter tous les contrôleurs en même temps ; les contrôleurs de domaine le font toutes les 5 minutes. Certains réglages ne s'appliquent cependant qu'au démarrage ou à l'ouverture de session : installation de logiciels, redirection de dossiers, certains scripts. D'où le réflexe classique : « redémarrez, puis fermez et rouvrez votre session ».</p>

<h2>2. Stratégies, préférences et modèles d'administration</h2>
<h3>Les stratégies</h3>
<p>Les <strong>stratégies</strong> (<em>policies</em>) sont des réglages imposés : la plupart écrivent dans les branches <code>HKLM&#92;Software&#92;Policies</code> et <code>HKCU&#92;Software&#92;Policies</code> de la base de registre, que les applications lisent en priorité, et l'option correspondante apparaît grisée pour l'utilisateur. Lorsque la GPO cesse de s'appliquer, le réglage disparaît proprement. On distingue :</p>
<ul>
  <li>les <strong>paramètres de sécurité</strong> (<em>Paramètres Windows</em>, <em>Paramètres de sécurité</em>) : stratégies de comptes, droits utilisateur, options de sécurité, pare-feu, stratégie d'audit ;</li>
  <li>les <strong>modèles d'administration</strong> : des milliers de réglages décrits par des fichiers ADMX (définitions) et ADML (textes traduits), pour Windows, Edge, Office et de nombreuses applications tierces.</li>
</ul>
<h3>Le magasin central</h3>
<p>Par défaut, l'éditeur de GPO utilise les fichiers ADMX de la machine sur laquelle il s'exécute : deux administrateurs travaillant sur des postes de versions différentes ne voient pas les mêmes réglages. On crée donc un <strong>magasin central</strong> (<em>Central Store</em>) dans SYSVOL, répliqué sur tous les contrôleurs, que l'éditeur utilise automatiquement dès qu'il existe :</p>
<pre><code class="lang-powershell"># Copier les ADMX d'un poste Windows 11 à jour vers le magasin central
$central = '&#92;&#92;ad.durand-transports.example&#92;SYSVOL&#92;ad.durand-transports.example&#92;Policies&#92;PolicyDefinitions'
Copy-Item -Path 'C:&#92;Windows&#92;PolicyDefinitions' -Destination $central -Recurse</code></pre>
<p>Mettez-le à jour à chaque nouvelle version de Windows 11 déployée : Microsoft publie des modèles ADMX téléchargeables par version, ainsi que ceux d'Office et d'Edge.</p>
<h3>Les préférences</h3>
<p>Les <strong>préférences de stratégie de groupe</strong> (GPP, <em>Group Policy Preferences</em>) configurent des éléments que les stratégies ne couvrent pas : lecteurs mappés, imprimantes, raccourcis, fichiers, valeurs de registre quelconques, membres des groupes locaux, tâches planifiées. Elles diffèrent des stratégies sur deux points :</p>
<ul>
  <li>elles écrivent la valeur comme le ferait l'utilisateur, sans la griser : il peut la modifier jusqu'à la prochaine actualisation ;</li>
  <li>elles ne disparaissent pas automatiquement quand la GPO cesse de s'appliquer, sauf si l'option <em>Supprimer cet élément lorsqu'il n'est plus appliqué</em> est cochée.</li>
</ul>
<p>Chaque élément de préférence a une <strong>action</strong> : <em>Créer</em>, <em>Remplacer</em>, <em>Mettre à jour</em> ou <em>Supprimer</em>. Pour un lecteur réseau, <em>Mettre à jour</em> est le choix habituel : le lecteur est créé s'il n'existe pas, corrigé s'il diffère. Surtout, chaque élément peut être ciblé finement par le <strong>ciblage au niveau de l'élément</strong> (<em>item-level targeting</em>) : appartenance à un groupe, nom de l'ordinateur, plage d'adresses IP, site Active Directory, système d'exploitation.</p>

<h2>3. L'ordre d'application : LSDOU</h2>
<h3>Le principe</h3>
<p>Un même poste reçoit souvent plusieurs GPO. Elles sont appliquées dans un ordre fixe, résumé par le sigle <strong>LSDOU</strong> : stratégie <strong>L</strong>ocale de la machine, puis GPO liées au <strong>S</strong>ite, puis au <strong>D</strong>omaine, puis aux <strong>U</strong>nités d'<strong>O</strong>rganisation, de la plus haute à la plus basse. En cas de conflit sur un même réglage, <strong>la dernière appliquée l'emporte</strong> : la GPO liée à l'UO la plus proche de l'objet a donc le dernier mot. À l'intérieur d'une même UO, l'<strong>ordre des liens</strong> visible dans la console décide : le lien de rang 1 est appliqué en dernier et gagne.</p>
<figure class="schema">
  <svg viewBox="0 0 640 300" role="img" aria-label="Ordre LSDOU d'application des GPO pour le poste PC-SIE-012 et l'utilisateur j.martin">
    <rect class="s-box" x="20" y="20" width="140" height="50" rx="8"/>
    <text class="s-text" x="90" y="50" text-anchor="middle">1. Locale</text>
    <rect class="s-box" x="20" y="85" width="140" height="50" rx="8"/>
    <text class="s-text" x="90" y="115" text-anchor="middle">2. Site LYON-SIEGE</text>
    <rect class="s-accent" x="20" y="150" width="140" height="50" rx="8"/>
    <text class="s-text" x="90" y="173" text-anchor="middle">3. Domaine</text>
    <text class="s-small" x="90" y="190" text-anchor="middle">Default Domain Policy</text>
    <rect class="s-warm" x="20" y="215" width="140" height="50" rx="8"/>
    <text class="s-text" x="90" y="238" text-anchor="middle">4. UO Siege</text>
    <text class="s-small" x="90" y="255" text-anchor="middle">GPO-U-Lecteurs-Reseau</text>
    <path class="s-line-accent" d="M90 70 V85 M90 135 V150 M90 200 V215"/>
    <rect class="s-ok" x="230" y="215" width="180" height="50" rx="8"/>
    <text class="s-text" x="320" y="238" text-anchor="middle">5. UO Postes (Siege)</text>
    <text class="s-small" x="320" y="255" text-anchor="middle">GPO-C-Postes-Securite</text>
    <path class="s-line-accent" d="M160 240 H230"/>
    <rect class="s-box" x="450" y="30" width="180" height="230" rx="10"/>
    <text class="s-title" x="540" y="56" text-anchor="middle">Résultat</text>
    <text class="s-small" x="540" y="84" text-anchor="middle">la dernière GPO</text>
    <text class="s-small" x="540" y="102" text-anchor="middle">appliquée gagne</text>
    <text class="s-small" x="540" y="132" text-anchor="middle">sauf « Appliqué »</text>
    <text class="s-small" x="540" y="150" text-anchor="middle">sur une GPO plus haute</text>
    <text class="s-small" x="540" y="180" text-anchor="middle">« Bloquer l'héritage »</text>
    <text class="s-small" x="540" y="198" text-anchor="middle">arrête les GPO</text>
    <text class="s-small" x="540" y="216" text-anchor="middle">des niveaux supérieurs</text>
    <path class="s-line" d="M410 240 H450"/>
  </svg>
  <figcaption>Ordre LSDOU pour PC-SIE-012 (dans OU=Postes,OU=Siege) : la configuration ordinateur suit le chemin du compte d'ordinateur, la configuration utilisateur celui du compte de l'utilisateur (j.martin, dans OU=Utilisateurs,OU=Comptabilite,OU=Siege). Les deux chemins sont indépendants.</figcaption>
</figure>
<h3>Héritage, blocage et option Appliqué</h3>
<p>Une UO <strong>hérite</strong> des GPO liées à ses parents. Deux options modifient ce comportement :</p>
<ul>
  <li><strong>Bloquer l'héritage</strong>, réglé sur une UO : elle ne reçoit plus les GPO des niveaux supérieurs. On l'utilise pour une UO de test ou pour des machines très particulières.</li>
  <li><strong>Appliqué</strong> (<em>Enforced</em>, anciennement « Ne pas passer outre »), réglé sur un lien de GPO : la GPO traverse les blocages d'héritage et ses réglages l'emportent sur ceux des GPO plus proches de l'objet. On le réserve aux exigences de sécurité qui ne doivent souffrir aucune exception.</li>
</ul>
<p>Utilisez ces deux options avec parcimonie : chaque blocage et chaque option Appliqué rendent le résultat plus difficile à prévoir pour vos collègues.</p>
<h3>Les deux GPO par défaut</h3>
<p>Un domaine neuf contient deux GPO. La <strong>Default Domain Policy</strong>, liée au domaine, porte la stratégie de mots de passe, de verrouillage des comptes et de Kerberos du domaine : ces stratégies de comptes ne sont prises en compte pour les comptes du domaine que si elles sont définies dans une GPO liée à la racine du domaine. La <strong>Default Domain Controllers Policy</strong>, liée à l'UO <code>Domain Controllers</code>, définit notamment les droits utilisateur sur les contrôleurs. La bonne pratique est de ne modifier ces deux GPO que pour ces usages et de créer des GPO dédiées pour tout le reste. Les politiques de mots de passe différentes selon les populations (stratégies de mot de passe affinées) relèvent de m13-c05.</p>

<h2>4. Cibler une GPO</h2>
<h3>Le filtrage de sécurité</h3>
<p>Par défaut, une GPO s'applique au groupe <em>Utilisateurs authentifiés</em>, qui inclut tous les utilisateurs et tous les ordinateurs. Le <strong>filtrage de sécurité</strong> restreint l'application à certains groupes : une GPO liée au domaine mais filtrée sur <code>GG_Comptabilite</code> ne s'applique qu'aux comptables. Techniquement, l'objet doit disposer sur la GPO des droits <em>Lire</em> et <em>Appliquer la stratégie de groupe</em>.</p>
<div class="callout warn"><strong>Le piège du filtrage de sécurité</strong><p>Depuis un correctif de sécurité de juin 2016 (MS16-072), les GPO utilisateur sont lues dans le contexte de sécurité de l'<strong>ordinateur</strong>. Si vous retirez <em>Utilisateurs authentifiés</em> du filtrage pour le remplacer par <code>GG_Comptabilite</code>, l'ordinateur ne peut plus lire la GPO et elle ne s'applique plus à personne. La console avertit d'ailleurs de ce risque. Correction : dans l'onglet <em>Délégation</em>, redonnez le droit <em>Lire</em> (sans <em>Appliquer</em>) à <em>Utilisateurs authentifiés</em> ou à <em>Ordinateurs du domaine</em>.</p></div>
<h3>Les filtres WMI</h3>
<p>Un <strong>filtre WMI</strong> conditionne l'application d'une GPO à une requête évaluée sur la machine. Exemple : ne viser que les postes de travail sous Windows 11, et non les serveurs :</p>
<pre><code class="lang-text">SELECT * FROM Win32_OperatingSystem WHERE Version LIKE "10.0.2%" AND ProductType = "1"</code></pre>
<p>Windows 11 conserve le numéro de version 10.0, avec un numéro de build supérieur ou égal à 22000 ; <code>ProductType = "1"</code> désigne un poste de travail (2 pour un contrôleur de domaine, 3 pour un serveur membre). Les filtres WMI ralentissent le traitement : préférez, quand c'est possible, une bonne organisation des UO ou le ciblage au niveau de l'élément.</p>
<h3>Le mode de bouclage</h3>
<p>Le poste <code>PC-SIE-012</code> est un poste partagé du siège, sans titulaire fixe. On veut que tout utilisateur qui s'y connecte reçoive une configuration de poste partagé (pas de redirection de ses dossiers, imprimante de l'accueil), quelle que soit l'UO de son compte. Le <strong>mode de traitement par bouclage</strong> (<em>loopback</em>), activé dans la configuration ordinateur d'une GPO (<em>Modèles d'administration</em>, <em>Système</em>, <em>Stratégie de groupe</em>, <em>Configurer le mode de traitement par bouclage de la stratégie de groupe utilisateur</em>), demande à l'ordinateur d'appliquer aussi aux utilisateurs les paramètres utilisateur des GPO liées à <strong>son</strong> UO :</p>
<ul>
  <li>en mode <strong>Fusionner</strong>, les paramètres utilisateur de l'UO de l'ordinateur s'ajoutent à ceux de l'utilisateur et l'emportent en cas de conflit ;</li>
  <li>en mode <strong>Remplacer</strong>, seuls les paramètres utilisateur de l'UO de l'ordinateur sont appliqués.</li>
</ul>
<p>C'est la configuration typique des postes partagés, des serveurs de bureau à distance et des bornes en libre-service.</p>

<h2>5. Créer et lier des GPO</h2>
<h3>La console GPMC</h3>
<p>La <strong>console de gestion des stratégies de groupe</strong> (<code>gpmc.msc</code>), installée avec les outils RSAT (m10-c01), affiche le domaine, ses UO et les liens de GPO. Le conteneur <em>Objets de stratégie de groupe</em> contient toutes les GPO, liées ou non. On crée une GPO, on la modifie avec l'éditeur (clic droit, <em>Modifier</em>), puis on la lie à une ou plusieurs UO. Une GPO peut être liée à plusieurs endroits ; supprimer un lien ne supprime pas la GPO.</p>
<p>Adoptez une convention de nommage qui dit ce que fait la GPO et à quoi elle s'adresse. Chez Transports Durand : préfixe <code>GPO-C-</code> pour une GPO de configuration ordinateur, <code>GPO-U-</code> pour une GPO utilisateur, et on désactive la section inutilisée (onglet <em>Détails</em>, <em>État GPO</em>), ce qui accélère le traitement.</p>
<h3>Avec le module GroupPolicy</h3>
<p>Le module PowerShell <code>GroupPolicy</code> crée et lie les GPO, mais il ne sait modifier que les paramètres fondés sur le registre (modèles d'administration et préférences de registre). Exemple : imposer la stratégie d'exécution PowerShell <code>RemoteSigned</code> sur tous les postes, comme annoncé en m04-c03 :</p>
<pre><code class="lang-powershell">$postes = 'OU=Postes,OU=Siege,DC=ad,DC=durand-transports,DC=example'
$gpo = New-GPO -Name 'GPO-C-PowerShell-Execution' -Comment "Stratégie d'exécution RemoteSigned, ticket 4150"

# Équivalent du réglage « Activer l'exécution des scripts » des modèles d'administration
Set-GPRegistryValue -Name $gpo.DisplayName &#96;
    -Key 'HKLM&#92;Software&#92;Policies&#92;Microsoft&#92;Windows&#92;PowerShell' &#96;
    -ValueName 'EnableScripts' -Type DWord -Value 1
Set-GPRegistryValue -Name $gpo.DisplayName &#96;
    -Key 'HKLM&#92;Software&#92;Policies&#92;Microsoft&#92;Windows&#92;PowerShell' &#96;
    -ValueName 'ExecutionPolicy' -Type String -Value 'RemoteSigned'

# Section utilisateur inutile : on la désactive
$gpo.GpoStatus = 'UserSettingsDisabled'

# Liens vers les UO des postes
New-GPLink -Name $gpo.DisplayName -Target $postes -LinkEnabled Yes
New-GPLink -Name $gpo.DisplayName -Target 'OU=Postes,OU=Grenoble,DC=ad,DC=durand-transports,DC=example'</code></pre>
<p>Ce réglage s'applique à Windows PowerShell 5.1. PowerShell 7 lit ses propres clés de stratégie (sous <code>HKLM&#92;Software&#92;Policies&#92;Microsoft&#92;PowerShellCore</code>) et fournit ses propres modèles ADMX, à ajouter au magasin central si PowerShell 7 est déployé. Les autres cmdlets utiles du module sont <code>Get-GPO</code>, <code>Get-GPInheritance</code> (GPO héritées par une UO, dans l'ordre), <code>Set-GPLink -Order</code>, <code>Set-GPInheritance -IsBlocked</code>, <code>Set-GPPermission</code> (filtrage de sécurité) et <code>Get-GPOReport</code>.</p>

<h2>6. Les GPO de Transports Durand</h2>
<h3>Les lecteurs réseau</h3>
<p>La GPO <code>GPO-U-Lecteurs-Reseau</code>, liée aux UO <code>Siege</code> et <code>Grenoble</code>, utilise les préférences (<em>Configuration utilisateur</em>, <em>Préférences</em>, <em>Paramètres Windows</em>, <em>Mappages de lecteurs</em>) :</p>
<table>
  <thead><tr><th>Lecteur</th><th>Chemin</th><th>Action</th><th>Ciblage au niveau de l'élément</th></tr></thead>
  <tbody>
    <tr><td><code>P:</code></td><td><code>&#92;&#92;ad.durand-transports.example&#92;Partages&#92;Commun</code></td><td>Mettre à jour</td><td>aucun : tout le monde</td></tr>
    <tr><td><code>S:</code></td><td><code>&#92;&#92;ad.durand-transports.example&#92;Partages&#92;Compta</code></td><td>Mettre à jour</td><td>groupe <code>GG_Comptabilite</code> ou <code>GG_Direction</code></td></tr>
    <tr><td><code>T:</code></td><td><code>&#92;&#92;ad.durand-transports.example&#92;Partages&#92;Exploitation</code></td><td>Mettre à jour</td><td>groupe <code>GG_Exploitation</code></td></tr>
  </tbody>
</table>
<p>Les chemins passent par l'espace de noms DFS du domaine, construit en m10-c06, et non par le nom du serveur : le jour où les données changent de serveur, aucune GPO n'est à modifier. Remarquez que le lecteur n'accorde aucun droit : il n'est qu'un raccourci. Les droits restent portés par les groupes domaine local du dossier (m10-c04) ; un utilisateur qui verrait le lecteur sans en avoir les droits obtiendrait « Accès refusé ».</p>
<h3>La sécurité des postes</h3>
<p>La GPO <code>GPO-C-Postes-Securite</code>, liée aux deux UO <code>Postes</code>, regroupe les réglages de base : pare-feu Windows activé sur tous les profils (<em>Paramètres de sécurité</em>, <em>Pare-feu Windows Defender avec fonctions avancées de sécurité</em>), contrôle de compte d'utilisateur maintenu, verrouillage automatique de la session après 600 secondes d'inactivité (<em>Options de sécurité</em>, <em>Ouverture de session interactive : limite d'inactivité de l'ordinateur</em>). Les mesures de durcissement plus avancées (Windows LAPS pour le mot de passe administrateur local, audit, BitLocker) sont détaillées en m13-c02 et se déploient de la même manière.</p>
<h3>Les administrateurs locaux</h3>
<p>La GPO <code>GPO-C-Postes-Admins-Locaux</code> place le groupe <code>DURAND&#92;GG_Informatique</code> dans le groupe local <em>Administrateurs</em> de chaque poste. Deux outils le permettent. Les <strong>groupes restreints</strong> (<em>Paramètres de sécurité</em>, <em>Groupes restreints</em>) <strong>remplacent</strong> intégralement la liste des membres, ce qui retire tout ajout manuel : efficace mais brutal. La préférence <strong>Utilisateurs et groupes locaux</strong> (action <em>Mettre à jour</em> sur le groupe <em>Administrateurs (intégré)</em>) permet d'ajouter ou de retirer des membres précis : c'est la solution la plus souple, et celle que l'on retient ici.</p>
<h3>La redirection de dossiers</h3>
<p>La GPO <code>GPO-U-Redirection-Dossiers</code> redirige le dossier <em>Documents</em> de chaque utilisateur vers son dossier personnel sur le serveur (<em>Configuration utilisateur</em>, <em>Stratégies</em>, <em>Paramètres Windows</em>, <em>Redirection de dossiers</em>), avec le chemin <code>&#92;&#92;SRV-FIC01&#92;Perso$&#92;%USERNAME%</code> préparé en m10-c06. Les documents sont ainsi sauvegardés avec le serveur et retrouvés sur n'importe quel poste. Cette GPO ne s'applique qu'à l'ouverture de session ; elle est liée aux UO <code>Utilisateurs</code> (services du siège et Grenoble), et non à <code>OU=Siege</code>, pour que le bouclage en mode Remplacer configuré pour le poste partagé <code>PC-SIE-012</code> (GPO <code>GPO-U-Poste-Partage</code>) l'écarte : ce mode n'applique que les GPO utilisateur liées à l'UO du poste et à ses UO parentes.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Dans une société de services, l'administrateur active, un vendredi à 17 heures, une GPO de durcissement du pare-feu liée directement à la racine du domaine. Elle bloque les connexions entrantes de bureau à distance. Les serveurs, eux aussi concernés, deviennent inaccessibles à distance dans les 90 minutes suivantes, y compris l'hôte de virtualisation de l'agence distante. Il faudra un déplacement le lundi matin. Leçons retenues : une GPO nouvelle est d'abord liée à une UO de test contenant deux postes pilotes ; elle n'est jamais liée à la racine du domaine si elle ne concerne que les postes ; et toute modification de GPO est précédée d'une sauvegarde.</p></div>

<h2>7. Appliquer et diagnostiquer</h2>
<h3>Forcer et constater</h3>
<pre><code class="lang-cmd">gpupdate /force
gpresult /r
gpresult /r /scope computer
gpresult /h C:&#92;Temp&#92;rapport-gpo.html</code></pre>
<p><code>gpupdate /force</code> réapplique toutes les stratégies sans attendre l'actualisation ; il propose de redémarrer ou de fermer la session si un réglage l'exige. <code>gpresult /r</code> affiche le résultat de la stratégie (RSoP, <em>Resultant Set of Policy</em>) pour l'utilisateur et l'ordinateur : UO de l'objet, contrôleur utilisé, GPO appliquées et GPO filtrées avec la raison. Sans droits d'administrateur, seule la partie utilisateur est affichée ; <code>/scope computer</code> exige une console en administrateur. <code>/h</code> produit un rapport HTML complet, avec le réglage gagnant et la GPO d'où il vient.</p>
<pre class="terminal">PARAMÈTRES UTILISATEURS
------------------------
    CN=Julien Martin,OU=Utilisateurs,OU=Comptabilite,OU=Siege,DC=ad,DC=durand-transports,DC=example
    Heure de la dernière application de la stratégie de groupe : 22/11/2026 à 09:14:37
    Stratégie de groupe appliquée depuis :     SRV-DC01.ad.durand-transports.example
    Seuil de liaison lente de la stratégie de groupe : 500 kbps
    Nom du domaine :                           DURAND
    Type de domaine :                          Windows 2008 ou version ultérieure

    Objets Stratégie de groupe appliqués
    -------------------------------------
        GPO-U-Redirection-Dossiers
        GPO-U-Lecteurs-Reseau
        Default Domain Policy

    Les GPO suivants n'ont pas été appliqués parce qu'ils ont été filtrés
    -------------------------------------------------------------------
        GPO-U-Poste-Partage
            Filtrage :  Refusé (sécurité)</pre>
<p>(Sortie : exemple représentatif, extrait de la partie utilisateur.) La première ligne donne l'UO réelle du compte : c'est la première chose à regarder. La raison de filtrage indique pourquoi une GPO attendue ne s'applique pas : <em>Refusé (sécurité)</em> pour le filtrage de sécurité, <em>Refusé (filtre WMI)</em>, <em>Désactivé (GPO)</em>, <em>Vide</em> pour une GPO sans réglage dans la section concernée.</p>
<p>Depuis un poste d'administration, on peut aussi déclencher une actualisation à distance avec <code>Invoke-GPUpdate -Computer PC-SIE-012 -RandomDelayInMinutes 0</code> (règles de pare-feu adaptées nécessaires sur le poste), produire le même rapport avec <code>Get-GPResultantSetOfPolicy</code>, ou utiliser dans la GPMC les assistants <em>Résultats de stratégie de groupe</em> (ce qui s'est réellement appliqué) et <em>Modélisation de stratégie de groupe</em> (ce qui s'appliquerait si l'on déplaçait un objet).</p>
<h3>La méthode de diagnostic</h3>
<ol>
  <li><strong>L'objet est-il dans la bonne UO ?</strong> Un poste resté dans <code>Computers</code> ou un utilisateur créé dans <code>Users</code> ne reçoit rien.</li>
  <li><strong>Le bon type de paramètre est-il lié à la bonne UO ?</strong> Paramètres utilisateur dans une GPO liée à une UO d'ordinateurs : rien ne s'applique, sauf bouclage.</li>
  <li><strong>La GPO est-elle filtrée ?</strong> Lire la section des GPO filtrées de <code>gpresult</code>.</li>
  <li><strong>Le poste joint-il le domaine correctement ?</strong> DNS, accès à <code>&#92;&#92;ad.durand-transports.example&#92;SYSVOL</code>, canal sécurisé (m10-c03).</li>
  <li><strong>Que dit le journal ?</strong> Observateur d'événements, <em>Journaux des applications et des services</em>, <em>Microsoft</em>, <em>Windows</em>, <em>GroupPolicy</em>, <em>Opérationnel</em> : chaque traitement y est détaillé, avec sa durée et ses erreurs.</li>
  <li><strong>Les contrôleurs sont-ils cohérents ?</strong> Une GPO modifiée sur un contrôleur et pas encore répliquée, ou un SYSVOL non répliqué, donnent des résultats différents selon le contrôleur utilisé (m10-c07).</li>
</ol>
<div class="callout cas"><strong>Cas réel</strong><p>Chez un grossiste, une nouvelle GPO de lecteurs réseau fonctionne pour tous les services sauf la logistique. Le technicien vérifie trois fois les chemins et le ciblage. <code>gpresult /r</code> sur le poste d'un magasinier montre en première ligne que son compte se trouve dans le conteneur <code>Users</code> : les comptes de la logistique avaient été créés par un script ancien qui ne précisait pas de paramètre <code>-Path</code>. Le déplacement des comptes dans la bonne UO a réglé le problème en une actualisation. Toujours lire la première ligne de <code>gpresult</code>.</p></div>
<h3>Sauvegarder et documenter</h3>
<p>Les GPO ne sont pas protégées par la corbeille Active Directory ; une GPO supprimée ou modifiée par erreur se restaure à partir d'une sauvegarde faite avec la GPMC ou PowerShell :</p>
<pre><code class="lang-powershell">$dossier = "D:&#92;Sauvegardes&#92;GPO&#92;$(Get-Date -Format 'yyyy-MM-dd')"
New-Item -ItemType Directory -Path $dossier -Force | Out-Null
Backup-GPO -All -Path $dossier

# Restaurer une GPO à partir de sa dernière sauvegarde dans ce dossier
Restore-GPO -Name 'GPO-U-Lecteurs-Reseau' -Path $dossier

# Rapport HTML d'une GPO, pour la documentation
Get-GPOReport -Name 'GPO-C-Postes-Securite' -ReportType Html -Path 'D:&#92;Docs&#92;GPO-C-Postes-Securite.html'</code></pre>
<p>Planifiez la sauvegarde quotidienne de toutes les GPO, en complément de la sauvegarde de l'état du système des contrôleurs (m12). <code>Restore-GPO</code> restaure les réglages, les droits et le filtrage, mais pas les liens vers les UO : notez-les dans la documentation, ou consultez le rapport de la GPO qui les liste.</p>

<h2>Conclusion</h2>
<p>Une GPO est un objet en deux parties, appliqué selon l'ordre LSDOU aux ordinateurs et aux utilisateurs situés sous l'UO où elle est liée. Les stratégies imposent, les préférences proposent et se ciblent finement ; le filtrage de sécurité, les filtres WMI et le bouclage affinent la portée. <code>gpresult</code> et le journal GroupPolicy expliquent presque toujours pourquoi un réglage ne s'applique pas. Au chapitre m10-c06, vous construirez le serveur de fichiers et l'espace de noms DFS vers lesquels pointent déjà les lecteurs réseau de cette GPO.</p>
`,
  resume: [
    "Une GPO = un conteneur dans l'annuaire (GPC) + un dossier dans SYSVOL (GPT), identifiés par le même GUID et répliqués par des chemins différents.",
    "Configuration ordinateur : appliquée aux ordinateurs de l'UO au démarrage ; configuration utilisateur : aux utilisateurs de l'UO à l'ouverture de session.",
    "Actualisation en arrière-plan toutes les 90 minutes (décalage aléatoire de 0 à 30 min), 5 minutes sur les DC ; certains réglages attendent le redémarrage ou la session suivante.",
    "Les stratégies imposent et grisent (branches Policies du registre) ; les préférences écrivent sans griser, ne s'effacent pas d'elles-mêmes et se ciblent au niveau de l'élément.",
    "Un magasin central PolicyDefinitions dans SYSVOL unifie les ADMX utilisés par tous les administrateurs.",
    "Ordre LSDOU : locale, site, domaine, UO de la plus haute à la plus basse ; la dernière appliquée gagne ; le lien de rang 1 gagne dans une UO.",
    "Bloquer l'héritage arrête les GPO supérieures ; Appliqué fait passer une GPO à travers les blocages et la fait gagner.",
    "La stratégie de mots de passe du domaine se règle dans une GPO liée au domaine (Default Domain Policy).",
    "Filtrage de sécurité : garder le droit Lire pour Utilisateurs authentifiés ou Ordinateurs du domaine depuis MS16-072.",
    "Le bouclage (Fusionner ou Remplacer) applique les paramètres utilisateur de l'UO de l'ordinateur : postes partagés, bureau à distance.",
    "gpupdate /force, gpresult /r (première ligne : l'UO réelle) et /h, journal GroupPolicy Opérationnel pour diagnostiquer.",
    "Backup-GPO -All régulièrement ; Restore-GPO ne restaure pas les liens ; toujours tester sur une UO pilote."
  ],
  glossaire: [
    { terme: "GPO", definition: "Group Policy Object : ensemble de paramètres de configuration stocké dans l'annuaire et SYSVOL, appliqué aux objets des UO où il est lié." },
    { terme: "GPC", definition: "Group Policy Container : partie d'une GPO stockée dans l'annuaire (nom, version, état, droits)." },
    { terme: "GPT", definition: "Group Policy Template : partie d'une GPO stockée dans SYSVOL (fichiers des réglages, scripts, préférences)." },
    { terme: "GPMC", definition: "Console de gestion des stratégies de groupe (gpmc.msc)." },
    { terme: "Modèle d'administration", definition: "Ensemble de réglages fondés sur le registre, décrits par des fichiers ADMX et ADML." },
    { terme: "Magasin central", definition: "Dossier PolicyDefinitions de SYSVOL contenant les ADMX communs à tous les éditeurs de GPO du domaine." },
    { terme: "Préférences (GPP)", definition: "Paramètres de stratégie de groupe non imposés : lecteurs, imprimantes, registre, groupes locaux, avec ciblage au niveau de l'élément." },
    { terme: "Ciblage au niveau de l'élément", definition: "Condition attachée à un élément de préférence (groupe, ordinateur, site, adresse IP) pour en restreindre l'application." },
    { terme: "LSDOU", definition: "Ordre d'application des GPO : locale, site, domaine, unités d'organisation." },
    { terme: "Bloquer l'héritage", definition: "Option d'une UO qui empêche l'application des GPO liées aux niveaux supérieurs, sauf celles marquées Appliqué." },
    { terme: "Appliqué (Enforced)", definition: "Option d'un lien de GPO qui la fait traverser les blocages d'héritage et l'emporter sur les GPO plus proches." },
    { terme: "Filtrage de sécurité", definition: "Restriction de l'application d'une GPO aux comptes ou groupes disposant des droits Lire et Appliquer la stratégie de groupe." },
    { terme: "Filtre WMI", definition: "Requête WMI évaluée sur la machine, qui conditionne l'application d'une GPO." },
    { terme: "Bouclage (loopback)", definition: "Mode qui applique aux utilisateurs les paramètres utilisateur des GPO liées à l'UO de l'ordinateur, en mode Fusionner ou Remplacer." },
    { terme: "RSoP", definition: "Resultant Set of Policy : résultat effectif de l'ensemble des GPO, affiché par gpresult." },
    { terme: "Default Domain Policy", definition: "GPO par défaut liée au domaine, qui porte les stratégies de mots de passe, de verrouillage et Kerberos." }
  ],
  videos: [
    { type: "chaine", titre: "IT-Connect", detail: "Nombreux tutoriels en français sur les stratégies de groupe : création, préférences, mappage de lecteurs, filtrage." },
    { type: "recherche", titre: "GPO Active Directory tutoriel stratégie de groupe débutant", detail: "Créer une GPO dans la GPMC, la lier à une UO et vérifier son application." },
    { type: "recherche", titre: "ordre application GPO LSDOU héritage appliqué", detail: "Comprendre l'ordre d'application, le blocage d'héritage et l'option Appliqué." },
    { type: "recherche", titre: "GPO mapper lecteur réseau ciblage au niveau de l'élément", detail: "Utiliser les préférences pour connecter des lecteurs selon le groupe de l'utilisateur." },
    { type: "recherche", titre: "gpresult diagnostic GPO ne s'applique pas", detail: "Méthode de dépannage avec gpresult, gpupdate et le journal GroupPolicy." }
  ]
});

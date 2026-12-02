COURSE.registerChapter({
  id: "m02-c02",
  objectifs: [
    "Créer et gérer des comptes et des groupes locaux avec l'interface graphique, net user, net localgroup et les cmdlets PowerShell",
    "Expliquer le fonctionnement du contrôle de compte d'utilisateur (UAC) et du jeton filtré d'un administrateur",
    "Attribuer des autorisations NTFS de base et avancées en maîtrisant l'héritage, le propriétaire et les refus explicites",
    "Déterminer les autorisations effectives d'un utilisateur sur un dossier, localement et à travers un partage",
    "Créer un partage SMB et combiner correctement droits de partage et autorisations NTFS",
    "Utiliser icacls pour consulter, sauvegarder et modifier des listes de contrôle d'accès",
    "Identifier les partages administratifs (C$, ADMIN$, IPC$) et les risques associés"
  ],
  prerequis: [
    "Chapitre m02-c01 : éditions de Windows 11, types de comptes (local, Microsoft, Entra ID, domaine)",
    "Notions de base de PowerShell (lancer une console en administrateur, recopier une commande) ; le langage est étudié en m04-c03",
    "Une VM Windows 11 Pro ou Entreprise d'évaluation"
  ],
  cours: `
<h2>Introduction : qui a le droit de faire quoi ?</h2>
<p>Une grande partie des appels reçus par un service d'assistance se résume à une question d'accès : « je n'arrive pas à ouvrir le dossier de la comptabilité », « je ne peux pas installer ce logiciel », « un collègue a supprimé mes fichiers ». Derrière chacune de ces phrases se trouvent les mêmes mécanismes : des <strong>comptes</strong> regroupés dans des <strong>groupes</strong>, un <strong>jeton d'accès</strong> qui accompagne chaque programme lancé, des <strong>listes de contrôle d'accès</strong> posées sur les fichiers et des <strong>partages</strong> qui exposent ces fichiers sur le réseau.</p>
<p>Ce chapitre vous donne les clés pour comprendre et régler ces situations sur un poste Windows 11. Il complète le chapitre m02-c01, qui a présenté les différents types de comptes. Les comptes et groupes de domaine, ainsi que la méthode AGDLP qui organise les droits à l'échelle d'une entreprise, sont traités au chapitre m10-c04 ; le serveur de fichiers d'entreprise est étudié en m10-c06. Les mêmes principes s'appliquent pourtant déjà ici : ce que vous apprendrez sur un poste vaut sur le serveur <code>SRV-FIC01</code> de Transports Durand.</p>

<h2>1. Comptes et groupes locaux</h2>
<h3>La base SAM et l'identifiant de sécurité</h3>
<p>Chaque poste Windows possède sa propre base de comptes, la <strong>SAM</strong> (<em>Security Account Manager</em>). Un compte local n'existe que sur ce poste : le compte <code>PC-SIE-012&#92;admin.local</code> n'a aucun lien avec un compte du même nom sur <code>PC-SIE-013</code>. Windows n'identifie d'ailleurs pas les comptes par leur nom, mais par un <strong>identifiant de sécurité</strong> (SID, <em>Security Identifier</em>), une chaîne unique de la forme <code>S-1-5-21-…-1001</code>. La dernière partie, le RID (<em>Relative Identifier</em>), distingue les comptes d'un même poste : 500 pour l'administrateur intégré, 501 pour l'invité, 1000 et plus pour les comptes que vous créez.</p>
<p>Cette distinction a une conséquence concrète : si vous supprimez un compte puis le recréez avec le même nom, il reçoit un nouveau SID. Toutes les autorisations attribuées à l'ancien compte sont perdues, et vous verrez apparaître dans les listes de droits des SID « orphelins » affichés sous forme numérique.</p>

<h3>Les comptes intégrés</h3>
<table>
  <thead><tr><th>Compte</th><th>Rôle</th><th>État par défaut</th></tr></thead>
  <tbody>
    <tr><td>Administrateur (RID 500)</td><td>Administrateur intégré, non soumis par défaut aux invites UAC</td><td>Désactivé</td></tr>
    <tr><td>Invité (RID 501)</td><td>Accès anonyme très limité</td><td>Désactivé ; à laisser désactivé</td></tr>
    <tr><td>DefaultAccount</td><td>Compte technique géré par le système</td><td>Désactivé</td></tr>
    <tr><td>Le compte créé pendant l'OOBE</td><td>Premier utilisateur, membre du groupe Administrateurs</td><td>Activé</td></tr>
  </tbody>
</table>
<p>À ces comptes visibles s'ajoutent des <strong>identités de service</strong> qui n'ouvrent jamais de session interactive : <code>SYSTEM</code> (LocalSystem, le compte le plus puissant du poste), <code>SERVICE LOCAL</code> et <code>SERVICE RÉSEAU</code>. Vous les retrouverez au chapitre m02-c03 avec les services.</p>
<div class="callout warn"><strong>Le compte Administrateur intégré</strong><p>Ce compte est connu de tous les attaquants : son RID est toujours 500. Ne l'activez pas pour le travail courant. En entreprise, le mot de passe du compte d'administration local de chaque poste doit être unique et renouvelé automatiquement : c'est le rôle de <strong>Windows LAPS</strong> (<em>Local Administrator Password Solution</em>), intégré à Windows 11, qui stocke ce mot de passe dans Active Directory ou Microsoft Entra ID. Sa mise en œuvre relève du durcissement des postes (m13-c02).</p></div>

<h3>Les groupes locaux intégrés</h3>
<p>On n'attribue presque jamais un droit directement à un compte : on l'attribue à un groupe, puis on place les comptes dans le groupe. Les principaux groupes locaux d'un poste Windows 11 sont les suivants (les noms sont traduits selon la langue du système, les SID ne changent jamais) :</p>
<table>
  <thead><tr><th>Groupe (nom français)</th><th>SID</th><th>Usage</th></tr></thead>
  <tbody>
    <tr><td>Administrateurs</td><td><code>S-1-5-32-544</code></td><td>Contrôle total du poste</td></tr>
    <tr><td>Utilisateurs</td><td><code>S-1-5-32-545</code></td><td>Utilisation normale, sans modification du système</td></tr>
    <tr><td>Invités</td><td><code>S-1-5-32-546</code></td><td>Accès très restreint</td></tr>
    <tr><td>Utilisateurs du Bureau à distance</td><td><code>S-1-5-32-555</code></td><td>Autorisés à ouvrir une session à distance (RDP)</td></tr>
    <tr><td>Lecteurs des journaux d'événements</td><td><code>S-1-5-32-573</code></td><td>Lecture des journaux sans être administrateur</td></tr>
  </tbody>
</table>
<p>Windows utilise aussi des <strong>identités spéciales</strong> dont l'appartenance est calculée automatiquement : <code>Tout le monde</code> (<code>S-1-1-0</code>), <code>Utilisateurs authentifiés</code>, <code>INTERACTIF</code> (toute personne connectée localement), <code>CRÉATEUR PROPRIÉTAIRE</code>. On ne peut pas y ajouter de membre à la main.</p>
<p>Lorsqu'un poste est joint au domaine <code>ad.durand-transports.example</code>, le groupe <code>DURAND&#92;Admins du domaine</code> est ajouté au groupe local Administrateurs, et <code>DURAND&#92;Utilisateurs du domaine</code> au groupe local Utilisateurs. C'est ce qui permet à <code>j.martin</code> d'ouvrir une session sur n'importe quel poste du parc.</p>

<h3>Gérer les comptes : interface graphique et commandes</h3>
<p>Trois outils permettent de gérer les comptes locaux :</p>
<ul>
  <li><strong>Paramètres, Comptes, Autres utilisateurs</strong> : simple, mais limité ;</li>
  <li><strong>Utilisateurs et groupes locaux</strong> (<code>lusrmgr.msc</code>, également présent dans la Gestion de l'ordinateur, voir m02-c03) : la console complète, absente de l'édition Famille ;</li>
  <li><strong>la ligne de commande</strong> : <code>net user</code> et <code>net localgroup</code>, historiques et présentes partout, et les cmdlets PowerShell du module <code>Microsoft.PowerShell.LocalAccounts</code>.</li>
</ul>
<pre><code class="lang-cmd">:: Lister les comptes, afficher le détail de l'un d'eux
net user
net user j.martin

:: Créer un compte (l'astérisque fait demander le mot de passe sans l'afficher)
net user j.martin * /add /fullname:"Julien Martin"

:: Ajouter au groupe Administrateurs (nom localisé : Administrators sur un système anglais)
net localgroup Administrateurs adm.dupont /add
net localgroup Administrateurs

:: Désactiver un compte sans le supprimer
net user j.martin /active:no</code></pre>
<p>Les équivalents PowerShell manipulent des objets et acceptent les SID, ce qui rend les scripts indépendants de la langue du système :</p>
<pre><code class="lang-powershell"># Lister les comptes locaux et leur état
Get-LocalUser | Select-Object Name, Enabled, LastLogon

# Créer un compte : le mot de passe est saisi de façon masquée
$mdp = Read-Host -AsSecureString -Prompt "Mot de passe"
New-LocalUser -Name "j.martin" -FullName "Julien Martin" -Password $mdp

# Ajouter un membre au groupe Administrateurs par son SID (fonctionne quelle que soit la langue)
Add-LocalGroupMember -SID "S-1-5-32-544" -Member "adm.dupont"
Get-LocalGroupMember -SID "S-1-5-32-544"

# Désactiver le compte
Disable-LocalUser -Name "j.martin"</code></pre>
<div class="callout info"><strong>À savoir</strong><p>Ces cmdlets appartiennent au module <code>Microsoft.PowerShell.LocalAccounts</code>, fourni avec Windows PowerShell 5.1. Sous PowerShell 7, le module se charge par la couche de compatibilité avec Windows PowerShell ; si une commande se comporte bizarrement, lancez-la dans Windows PowerShell 5.1. Un compte de domaine ne se gère pas avec ces outils mais avec le module ActiveDirectory (m10-c04).</p></div>
<div class="callout tip"><strong>Astuce de pro : un compte d'administration distinct</strong><p>Chez Transports Durand, le technicien utilise son compte standard nominatif pour sa messagerie et sa navigation, et <code>DURAND&#92;adm.dupont</code>, compte d'administration, uniquement pour les tâches qui l'exigent. Un courriel piégé ouvert depuis un compte standard n'obtient pas les droits d'administrateur ; ouvert depuis un compte d'administration, il les obtient potentiellement tous.</p></div>

<h2>2. Le contrôle de compte d'utilisateur (UAC)</h2>
<h3>Le jeton d'accès et le jeton filtré</h3>
<p>À l'ouverture de session, Windows construit un <strong>jeton d'accès</strong> (<em>access token</em>) qui contient le SID de l'utilisateur, les SID de tous ses groupes et ses privilèges (arrêter le système, changer l'heure, prendre possession de fichiers). Chaque programme lancé reçoit une copie de ce jeton, et c'est lui qui est comparé aux listes de droits des objets.</p>
<p>Depuis Windows Vista, un membre du groupe Administrateurs ne reçoit pas un, mais <strong>deux jetons</strong> :</p>
<ul>
  <li>un <strong>jeton filtré</strong>, utilisé par défaut pour tout ce qu'il lance : le groupe Administrateurs y est marqué « utilisé pour les refus uniquement », les privilèges sensibles en sont retirés, et le niveau d'intégrité est « moyen » ;</li>
  <li>un <strong>jeton complet</strong>, réservé aux programmes explicitement « élevés », avec un niveau d'intégrité « élevé ».</li>
</ul>
<p>Le <strong>contrôle de compte d'utilisateur</strong> (UAC, <em>User Account Control</em>) est le mécanisme qui fait passer d'un jeton à l'autre. Quand un programme demande les droits d'administrateur, UAC affiche une invite : pour un administrateur, une simple demande de consentement (« Voulez-vous autoriser cette application à apporter des modifications ? ») ; pour un utilisateur standard, une demande d'identifiants d'un compte administrateur. Cette invite s'affiche par défaut sur le <strong>Bureau sécurisé</strong>, un bureau isolé que les autres programmes ne peuvent pas piloter.</p>
<figure class="schema">
  <svg viewBox="0 0 640 260" role="img" aria-label="Ouverture de session d'un administrateur : création d'un jeton filtré utilisé par défaut et d'un jeton complet obtenu après validation de l'invite UAC">
    <rect class="s-box" x="20" y="100" width="140" height="60" rx="8"/>
    <text class="s-text" x="90" y="126" text-anchor="middle">Ouverture de</text>
    <text class="s-text" x="90" y="146" text-anchor="middle">session (admin)</text>
    <rect class="s-ok" x="220" y="30" width="190" height="70" rx="8"/>
    <text class="s-text" x="315" y="56" text-anchor="middle">Jeton filtré</text>
    <text class="s-small" x="315" y="76" text-anchor="middle">Administrateurs : refus uniquement</text>
    <text class="s-small" x="315" y="92" text-anchor="middle">intégrité moyenne</text>
    <rect class="s-warm" x="220" y="160" width="190" height="70" rx="8"/>
    <text class="s-text" x="315" y="186" text-anchor="middle">Jeton complet</text>
    <text class="s-small" x="315" y="206" text-anchor="middle">tous les groupes et privilèges</text>
    <text class="s-small" x="315" y="222" text-anchor="middle">intégrité élevée</text>
    <path class="s-line" d="M160 120 L220 70 M160 140 L220 190"/>
    <rect class="s-box" x="460" y="30" width="160" height="70" rx="8"/>
    <text class="s-text" x="540" y="60" text-anchor="middle">Explorateur,</text>
    <text class="s-text" x="540" y="80" text-anchor="middle">navigateur, Office</text>
    <rect class="s-accent" x="460" y="160" width="160" height="70" rx="8"/>
    <text class="s-text" x="540" y="190" text-anchor="middle">Console</text>
    <text class="s-text" x="540" y="210" text-anchor="middle">« administrateur »</text>
    <path class="s-line-accent" d="M410 65 H460 M410 195 H460"/>
    <text class="s-small" x="435" y="140" text-anchor="middle">invite UAC</text>
    <text class="s-small" x="435" y="154" text-anchor="middle">validée</text>
  </svg>
  <figcaption>Un administrateur travaille par défaut avec un jeton filtré ; seul un programme élevé, après validation de l'invite UAC, reçoit le jeton complet.</figcaption>
</figure>
<p>Vous pouvez observer ce filtrage vous-même. Dans une console non élevée, la commande <code>whoami /groups</code> affiche les groupes du jeton courant :</p>
<pre class="terminal">C:&#92;Users&#92;adm.dupont&gt; whoami /groups /fo list
(extrait)
Nom du groupe: Étiquette obligatoire&#92;Niveau obligatoire moyen
Type:          Nom
SID:           S-1-16-8192

Nom du groupe: BUILTIN&#92;Administrateurs
Type:          Alias
SID:           S-1-5-32-544
Attributs:     Groupe utilisé pour les refus uniquement</pre>
<p>Relancez la même commande dans une console ouverte par clic droit, « Exécuter en tant qu'administrateur » : le groupe apparaît alors comme « Groupe activé » et le niveau devient « Niveau obligatoire élevé ».</p>

<h3>Les niveaux de notification et les pièges classiques</h3>
<p>Le réglage d'UAC (Panneau de configuration, Comptes d'utilisateurs, « Modifier les paramètres de contrôle du compte d'utilisateur ») propose quatre niveaux, du plus strict (« Toujours m'avertir ») à « Ne jamais m'avertir ». Le niveau par défaut avertit lorsqu'une application tente de modifier l'ordinateur. En entreprise, ce réglage est imposé par stratégie de groupe (m10-c05) et ne doit jamais être désactivé : désactiver UAC revient à faire tourner tous les programmes avec le jeton complet.</p>
<ul>
  <li><strong>« Je suis administrateur et j'ai pourtant un accès refusé »</strong> : le programme tourne avec le jeton filtré. Il faut l'exécuter en tant qu'administrateur. L'Explorateur ne s'élève pas : pour un dossier réservé aux administrateurs, il propose « Continuer » et, si vous acceptez, ajoute <em>votre compte</em> à la liste des droits du dossier, ce qui pollue durablement les autorisations.</li>
  <li><strong>Lecteurs réseau invisibles</strong> : un lecteur réseau connecté dans la session normale n'apparaît pas dans une console élevée, car les deux jetons forment deux sessions de connexion distinctes.</li>
  <li><strong>Administration à distance avec un compte local</strong> : pour un compte <em>local</em> membre des Administrateurs, une connexion réseau reçoit par défaut un jeton filtré ; l'accès distant à <code>C$</code> avec ce compte est donc refusé. Un compte de domaine membre des Administrateurs du poste n'est pas concerné.</li>
</ul>
<div class="callout info"><strong>À savoir : les évolutions récentes</strong><p>Microsoft fait évoluer ce modèle. Windows 11 24H2 propose une commande <code>sudo</code> à activer dans Paramètres, Système, Pour les développeurs, qui lance une commande élevée depuis une console normale. Microsoft a également annoncé une « protection de l'administrateur » (<em>Administrator protection</em>), qui remplace le jeton complet permanent par un jeton temporaire créé à chaque élévation et validé par Windows Hello ; son déploiement est progressif et sa disponibilité dépend de la version et de la configuration du poste. Vérifiez l'état de ces fonctions sur vos postes avant de bâtir une procédure dessus.</p></div>

<h2>3. Les autorisations NTFS</h2>
<h3>Liste de contrôle d'accès et entrées</h3>
<p>Sur un volume NTFS, chaque fichier et chaque dossier possède un <strong>descripteur de sécurité</strong> qui contient notamment son <strong>propriétaire</strong> et sa <strong>liste de contrôle d'accès discrétionnaire</strong> (DACL, <em>Discretionary Access Control List</em>), souvent appelée simplement ACL. Cette liste est composée d'<strong>entrées de contrôle d'accès</strong> (ACE, <em>Access Control Entry</em>) : chaque entrée associe un SID, un type (autoriser ou refuser) et un ensemble de droits. L'onglet <strong>Sécurité</strong> des propriétés d'un fichier affiche cette liste. Les volumes FAT32 et exFAT (clés USB, cartes mémoire) n'ont pas d'ACL : tout le monde peut tout y faire.</p>

<h3>Les autorisations de base</h3>
<p>L'onglet Sécurité présente six autorisations de base, qui sont en réalité des regroupements d'autorisations plus fines :</p>
<table>
  <thead><tr><th>Autorisation de base</th><th>Ce qu'elle permet</th><th>Abréviation icacls</th></tr></thead>
  <tbody>
    <tr><td>Contrôle total</td><td>Tout, y compris modifier les autorisations et prendre possession</td><td><code>F</code></td></tr>
    <tr><td>Modification</td><td>Lire, écrire, créer et <strong>supprimer</strong></td><td><code>M</code></td></tr>
    <tr><td>Lecture et exécution</td><td>Lire et lancer les programmes</td><td><code>RX</code></td></tr>
    <tr><td>Affichage du contenu du dossier</td><td>Lecture et exécution, sur les dossiers uniquement</td><td>(combinaison héritée par les dossiers seuls)</td></tr>
    <tr><td>Lecture</td><td>Lire le contenu et les attributs</td><td><code>R</code></td></tr>
    <tr><td>Écriture</td><td>Créer des fichiers et modifier, sans supprimer</td><td><code>W</code></td></tr>
  </tbody>
</table>
<p>La différence entre <strong>Modification</strong> et <strong>Contrôle total</strong> est essentielle : un utilisateur qui a le Contrôle total sur un dossier partagé peut modifier les autorisations, donc retirer l'accès à ses collègues ou s'octroyer des droits supplémentaires. Pour les dossiers de travail des utilisateurs, Modification est le maximum raisonnable.</p>

<h3>Les autorisations avancées</h3>
<p>Le bouton <strong>Avancé</strong> de l'onglet Sécurité ouvre la vue détaillée, qui affiche treize autorisations spéciales : parcours du dossier et exécution du fichier, liste du dossier et lecture de données, lecture des attributs, lecture des attributs étendus, création de fichiers et écriture de données, création de dossiers et ajout de données, écriture d'attributs, écriture d'attributs étendus, suppression de sous-dossiers et fichiers, suppression, autorisations de lecture, modification des autorisations, appropriation. On les utilise pour des besoins précis, par exemple un dossier de dépôt où les utilisateurs peuvent créer des fichiers sans pouvoir lire ceux des autres.</p>
<p>Cette vue affiche aussi, pour chaque entrée, la colonne <strong>« S'applique à »</strong> (ce dossier seulement, ce dossier, les sous-dossiers et les fichiers, les fichiers seulement) et la colonne <strong>« Héritée de »</strong>, qui indique le dossier parent d'où provient l'entrée.</p>

<h3>L'héritage</h3>
<p>Par défaut, un fichier ou un dossier <strong>hérite</strong> des entrées de son dossier parent, qui les tient lui-même de son parent. On pose donc les droits une fois, en haut d'une arborescence, et ils se propagent. Dans l'onglet Sécurité, une case grisée signale une autorisation héritée : on ne peut pas la décocher à cet endroit. Deux actions permettent de modifier ce comportement :</p>
<ul>
  <li><strong>ajouter une entrée explicite</strong> sur un sous-dossier, qui s'additionne aux entrées héritées ;</li>
  <li><strong>désactiver l'héritage</strong> (bouton « Désactiver l'héritage » dans la vue avancée). Windows demande alors s'il faut <em>convertir</em> les autorisations héritées en autorisations explicites (on part de la copie et on retire ce qui est en trop) ou les <em>supprimer</em> toutes (on repart d'une liste vide : attention à ne pas se retirer soi-même l'accès).</li>
</ul>
<p>Le comportement lors des déplacements est une source classique d'incidents : <strong>copier</strong> un fichier crée un nouvel objet qui hérite des droits du dossier de destination ; <strong>déplacer</strong> un fichier sur le même volume conserve son descripteur de sécurité d'origine. Un fichier confidentiel déplacé par glisser-déposer depuis le dossier Direction vers le dossier Commun peut ainsi rester illisible pour ceux qui devraient le lire, ou, à l'inverse, un fichier glissé dans l'autre sens peut garder des droits trop larges. Un déplacement vers un autre volume est en réalité une copie suivie d'une suppression : le fichier hérite alors de la destination.</p>

<h3>Le propriétaire</h3>
<p>Le <strong>propriétaire</strong> d'un objet, en général son créateur, peut toujours lire et modifier les autorisations de cet objet, même si aucune entrée ne lui donne de droit. Un administrateur peut <strong>prendre possession</strong> de n'importe quel objet grâce au privilège correspondant : c'est la porte de sortie quand plus personne n'a accès à un dossier. Dans la vue avancée, le lien « Modifier » à côté du propriétaire permet ce changement, avec l'option de l'appliquer aux sous-conteneurs et objets.</p>

<h3>Refus explicites et ordre d'évaluation</h3>
<p>Les droits accordés à un utilisateur par plusieurs groupes <strong>se cumulent</strong> : lecture par un groupe, modification par un autre, l'utilisateur obtient la modification. Les <strong>refus</strong> font exception : ils l'emportent sur les autorisations de même niveau. Windows parcourt les entrées dans un ordre précis :</p>
<ol>
  <li>refus explicites (posés directement sur l'objet) ;</li>
  <li>autorisations explicites ;</li>
  <li>refus hérités, du parent le plus proche au plus lointain ;</li>
  <li>autorisations héritées, dans le même ordre.</li>
</ol>
<p>Conséquence peu intuitive : une autorisation <em>explicite</em> l'emporte sur un refus <em>hérité</em>. Et un refus posé sur le groupe <code>Tout le monde</code> s'applique aussi aux administrateurs, qui en font partie. Les bonnes pratiques sont donc simples : n'utiliser le refus qu'en dernier recours, pour une exception ponctuelle et documentée ; préférer ne pas accorder plutôt que refuser. Une personne absente de toute entrée n'a aucun accès : c'est le <strong>refus implicite</strong>.</p>

<h3>Les autorisations effectives</h3>
<p>Pour savoir ce qu'un utilisateur peut réellement faire sur un dossier, il faut additionner les autorisations de tous ses groupes, puis appliquer les refus. L'onglet <strong>Accès effectif</strong> de la vue avancée fait ce calcul : on choisit un utilisateur (et, en domaine, éventuellement un appareil) et Windows affiche, autorisation par autorisation, ce qui est accordé et ce qui limite l'accès. Ce calcul ne tient compte que des autorisations NTFS, pas des droits de partage, ce qui nous amène à la section suivante.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Chez Transports Durand, <code>s.bernard</code>, agente d'exploitation à l'agence de Grenoble, ne peut plus ouvrir le sous-dossier « Plannings » du dossier Exploitation, alors que ses collègues y accèdent. L'onglet Accès effectif montre que la lecture lui est refusée. La vue avancée révèle la cause : un an plus tôt, un prestataire avait posé un refus explicite sur le groupe local « Stagiaires » pour en écarter les stagiaires, et <code>s.bernard</code>, embauchée après son stage, n'en avait jamais été retirée. Le technicien retire le compte du groupe ; l'utilisatrice doit fermer puis rouvrir sa session, car son jeton, construit à l'ouverture de session, contient encore l'ancien groupe. Deux leçons : un refus devient une bombe à retardement quand on oublie qu'il existe, et un changement d'appartenance à un groupe ne prend effet qu'au jeton suivant.</p></div>

<h3>icacls : les ACL en ligne de commande</h3>
<p>L'outil <code>icacls</code> affiche et modifie les ACL. Sa sortie utilise des abréviations : les droits (<code>F</code>, <code>M</code>, <code>RX</code>, <code>R</code>, <code>W</code>) et les indicateurs d'héritage entre parenthèses.</p>
<table>
  <thead><tr><th>Indicateur</th><th>Signification</th></tr></thead>
  <tbody>
    <tr><td><code>(I)</code></td><td>Entrée héritée du parent</td></tr>
    <tr><td><code>(OI)</code></td><td>Héritée par les fichiers (<em>object inherit</em>)</td></tr>
    <tr><td><code>(CI)</code></td><td>Héritée par les sous-dossiers (<em>container inherit</em>)</td></tr>
    <tr><td><code>(IO)</code></td><td>Ne s'applique pas à l'objet lui-même, seulement à ses descendants (<em>inherit only</em>)</td></tr>
    <tr><td><code>(NP)</code></td><td>Ne se propage qu'au premier niveau</td></tr>
  </tbody>
</table>
<pre class="terminal">C:&#92;&gt; icacls D:&#92;Donnees&#92;Comptabilite
D:&#92;Donnees&#92;Comptabilite DURAND&#92;GG_Compta:(OI)(CI)(M)
                         AUTORITE NT&#92;Système:(I)(OI)(CI)(F)
                         BUILTIN&#92;Administrateurs:(I)(OI)(CI)(F)

1 fichiers correctement traités ; échec du traitement de 0 fichiers</pre>
<p>Lecture : le groupe <code>GG_Compta</code> a une entrée explicite de modification, héritée par les fichiers et les sous-dossiers ; Système et Administrateurs ont le contrôle total, hérité du dossier parent. Les commandes de modification les plus utiles :</p>
<pre><code class="lang-powershell"># Sauvegarder les ACL d'une arborescence avant toute modification
icacls D:&#92;Donnees&#92;Comptabilite /save C:&#92;Sauvegardes&#92;acl-compta.txt /t

# Accorder la modification au groupe, avec héritage (guillemets indispensables sous PowerShell)
icacls D:&#92;Donnees&#92;Comptabilite /grant "DURAND&#92;GG_Compta:(OI)(CI)M"

# Désactiver l'héritage en copiant les entrées héritées, puis retirer le groupe Utilisateurs
icacls D:&#92;Donnees&#92;Comptabilite /inheritance:d
icacls D:&#92;Donnees&#92;Comptabilite /remove "BUILTIN&#92;Utilisateurs"

# Rendre au groupe Administrateurs la propriété de toute l'arborescence
icacls D:&#92;Donnees&#92;Comptabilite /setowner "BUILTIN&#92;Administrateurs" /t

# Restaurer les ACL sauvegardées, en administrateur : le fichier contient des chemins relatifs
# (Comptabilite, Comptabilite&#92;Paie), on désigne donc le dossier parent de celui qui a été sauvegardé
icacls D:&#92;Donnees /restore C:&#92;Sauvegardes&#92;acl-compta.txt</code></pre>
<p>L'option <code>/inheritance</code> accepte trois valeurs : <code>e</code> active l'héritage, <code>d</code> le désactive en copiant les entrées héritées, <code>r</code> le désactive en supprimant les entrées héritées. L'option <code>/reset</code> remplace les ACL par les entrées héritées par défaut, et <code>/t</code> applique l'opération à toute l'arborescence. PowerShell propose aussi <code>Get-Acl</code> et <code>Set-Acl</code>, plus adaptés aux scripts, que vous manipulerez au chapitre m04-c04.</p>
<div class="callout warn"><strong>Piège : les parenthèses sous PowerShell</strong><p>Dans PowerShell, les parenthèses ont une signification : <code>icacls D:&#92;Test /grant Utilisateurs:(OI)(CI)M</code> provoque une erreur ou un résultat inattendu. Placez toujours l'argument entre guillemets, comme dans les exemples ci-dessus. Dans l'invite de commandes <code>cmd.exe</code>, les guillemets ne sont nécessaires que si le nom contient des espaces.</p></div>

<h2>4. Les partages SMB</h2>
<h3>Partager un dossier</h3>
<p>Un partage expose un dossier sur le réseau par le protocole <strong>SMB</strong> (<em>Server Message Block</em>), que l'on désigne par un chemin UNC : <code>&#92;&#92;SRV-FIC01&#92;Comptabilite</code>. Le protocole lui-même est présenté au chapitre m09-c06. Sur un poste client, on partage rarement des dossiers en entreprise : les données sont sur le serveur de fichiers. Mais la mécanique est strictement la même sur Windows 11 et sur Windows Server 2025, et vous serez amené à la diagnostiquer partout.</p>
<p>Le partage se crée par l'onglet Partage des propriétés du dossier, bouton « Partage avancé », par la console Dossiers partagés de la Gestion de l'ordinateur, ou en ligne de commande :</p>
<pre><code class="lang-powershell"># Créer le partage : les droits de partage sont larges, la finesse est portée par NTFS
New-SmbShare -Name "Comptabilite" -Path "D:&#92;Donnees&#92;Comptabilite" -FullAccess "Utilisateurs authentifiés"

# Consulter les partages et les droits d'un partage
Get-SmbShare
Get-SmbShareAccess -Name "Comptabilite"</code></pre>
<p>L'équivalent historique, à taper dans l'invite de commandes <code>cmd.exe</code> :</p>
<pre><code class="lang-cmd">net share
net share Comptabilite=D:&#92;Donnees&#92;Comptabilite /grant:"Utilisateurs authentifiés",FULL</code></pre>
<p>Côté client, on accède au partage par l'Explorateur ou on le connecte à une lettre de lecteur avec <code>net use P: &#92;&#92;SRV-FIC01&#92;Comptabilite</code> ou <code>New-PSDrive -Name P -PSProvider FileSystem -Root "&#92;&#92;SRV-FIC01&#92;Comptabilite" -Persist</code>. En entreprise, ces connexions sont distribuées par stratégie de groupe (m10-c05).</p>

<h3>Droits de partage et droits NTFS : la règle du plus restrictif</h3>
<p>Un partage possède ses propres autorisations, beaucoup plus sommaires que celles de NTFS : <strong>Lecture</strong>, <strong>Modifier</strong> et <strong>Contrôle total</strong>. Quand un utilisateur accède à un fichier <em>à travers le réseau</em>, Windows calcule séparément ses droits de partage effectifs et ses droits NTFS effectifs, puis retient <strong>le plus restrictif des deux</strong>. Quand il accède au même fichier <em>localement</em> (session ouverte sur la machine, Bureau à distance), seuls les droits NTFS s'appliquent.</p>
<figure class="schema">
  <svg viewBox="0 0 640 250" role="img" aria-label="Accès réseau : la demande traverse le filtre des droits de partage puis le filtre NTFS ; l'accès local ne traverse que le filtre NTFS">
    <rect class="s-box" x="20" y="40" width="130" height="60" rx="8"/>
    <text class="s-text" x="85" y="66" text-anchor="middle">j.martin sur</text>
    <text class="s-text" x="85" y="86" text-anchor="middle">PC-SIE-012</text>
    <rect class="s-warm" x="200" y="40" width="150" height="60" rx="8"/>
    <text class="s-text" x="275" y="66" text-anchor="middle">Droits de partage</text>
    <text class="s-small" x="275" y="86" text-anchor="middle">ex. : Contrôle total</text>
    <rect class="s-accent" x="400" y="40" width="150" height="60" rx="8"/>
    <text class="s-text" x="475" y="66" text-anchor="middle">Droits NTFS</text>
    <text class="s-small" x="475" y="86" text-anchor="middle">ex. : Lecture</text>
    <path class="s-line-accent" d="M150 70 H200 M350 70 H400 M550 70 H580 V130"/>
    <rect class="s-ok" x="500" y="130" width="130" height="50" rx="8"/>
    <text class="s-text" x="565" y="152" text-anchor="middle">Fichier</text>
    <text class="s-small" x="565" y="170" text-anchor="middle">résultat : Lecture</text>
    <rect class="s-box" x="20" y="150" width="130" height="60" rx="8"/>
    <text class="s-text" x="85" y="176" text-anchor="middle">Session locale</text>
    <text class="s-text" x="85" y="196" text-anchor="middle">sur le serveur</text>
    <path class="s-line" d="M150 180 H400 M400 180 H500"/>
    <text class="s-small" x="300" y="172" text-anchor="middle">ne passe pas par le partage</text>
    <text class="s-small" x="320" y="232" text-anchor="middle">Accès réseau = min(partage, NTFS) ; accès local = NTFS seul</text>
  </svg>
  <figcaption>Le partage et NTFS sont deux filtres successifs ; l'accès réseau obtient le plus restrictif des deux résultats.</figcaption>
</figure>
<table>
  <thead><tr><th>Droits de partage</th><th>Droits NTFS</th><th>Accès effectif par le réseau</th></tr></thead>
  <tbody>
    <tr><td>Contrôle total</td><td>Lecture</td><td>Lecture</td></tr>
    <tr><td>Lecture</td><td>Modification</td><td>Lecture</td></tr>
    <tr><td>Modifier</td><td>Modification</td><td>Modification</td></tr>
    <tr><td>Contrôle total</td><td>aucune entrée</td><td>Aucun accès</td></tr>
  </tbody>
</table>
<p>Gérer finement les deux couches double le travail et les risques d'erreur. La pratique recommandée est donc de poser des droits de partage <strong>larges</strong> (Contrôle total ou Modifier pour <code>Utilisateurs authentifiés</code>) et de porter toute la finesse sur les autorisations NTFS, qui s'appliquent aussi en accès local. Attention : quand on crée un partage par le bouton « Partage avancé », le droit par défaut est <code>Tout le monde : Lecture</code>, ce qui explique bien des « je peux ouvrir mais pas enregistrer ».</p>
<p>Deux options de partage sont utiles à connaître : l'<strong>énumération basée sur l'accès</strong> (<em>Access-Based Enumeration</em>, ABE), qui masque aux utilisateurs les dossiers qu'ils n'ont pas le droit d'ouvrir (disponible sur Windows Server, voir m10-c06), et la <strong>mise en cache hors connexion</strong>, qui conditionne les fichiers hors connexion des portables.</p>

<h3>Les partages administratifs</h3>
<p>Windows crée automatiquement des partages cachés, dont le nom se termine par <code>$</code> (le signe dollar masque un partage de l'exploration réseau, sans le protéger) :</p>
<ul>
  <li><code>C$</code>, <code>D$</code> : la racine de chaque volume ;</li>
  <li><code>ADMIN$</code> : le dossier <code>C:&#92;Windows</code>, utilisé par les outils d'administration à distance ;</li>
  <li><code>IPC$</code> : canal de communication entre processus, utilisé pour les appels de procédure distants ;</li>
  <li><code>print$</code> : les pilotes d'imprimantes, lorsque le poste partage une imprimante.</li>
</ul>
<p>Seuls les administrateurs du poste peuvent ouvrir <code>C$</code> et <code>ADMIN$</code>. Ils sont précieux pour le support (copier un fichier de journal depuis <code>&#92;&#92;PC-SIE-012&#92;C$</code> sans déranger l'utilisateur), et précieux aussi pour un attaquant qui a volé un compte d'administration : c'est par eux que les rançongiciels se propagent de poste en poste. D'où l'importance d'un mot de passe d'administration local unique par poste (LAPS) et du filtrage par le pare-feu des flux SMB entre postes de travail (m13-c02).</p>
<div class="callout info"><strong>À savoir : SMB plus strict dans Windows 11 24H2</strong><p>Windows 11 24H2 a durci la configuration par défaut de SMB : la signature des échanges SMB est exigée par défaut et l'accès invité non authentifié aux partages est bloqué sur les éditions Pro et Entreprise. Des NAS anciens ou mal configurés deviennent alors inaccessibles après la mise à jour. La bonne réponse est de mettre le NAS à niveau ou de configurer un compte authentifié, pas de rétablir l'accès invité. SMB version 1, obsolète et dangereux, n'est plus installé par défaut depuis plusieurs années.</p></div>
<div class="callout cas"><strong>Cas réel</strong><p>Dans une agence immobilière, le dossier partagé « Clients » était accessible en lecture et écriture à tous les salariés. Un jour, tous les fichiers du partage portent une extension inconnue et un fichier texte réclame une rançon. L'enquête montre que le poste d'une assistante, infecté par une pièce jointe, a chiffré tout ce que son compte pouvait modifier, y compris le partage. Les droits de partage étaient en Contrôle total pour Tout le monde, ce qui est acceptable, mais les droits NTFS l'étaient aussi, ce qui ne l'est pas : le rançongiciel a pu en plus modifier les ACL. La restauration a été possible grâce à une sauvegarde hors ligne (m12-c01). Après l'incident, les droits ont été refaits : Modification pour chaque service sur son seul dossier, Lecture sur le dossier commun des modèles, Contrôle total réservé aux administrateurs. Moins de droits, c'est moins de dégâts.</p></div>

<h2>5. Mise en pratique : le dossier Comptabilité de Transports Durand</h2>
<p>Pour fixer les idées, voici la démarche complète que le service informatique applique pour un nouveau dossier partagé, ici sur le serveur <code>SRV-FIC01</code>. Les groupes de domaine sont supposés existants ; leur organisation selon la méthode AGDLP est détaillée en m10-c04.</p>
<ol>
  <li><strong>Exprimer le besoin</strong> : la Comptabilité modifie ses fichiers, la Direction les lit, personne d'autre n'y accède.</li>
  <li><strong>Créer le dossier</strong> <code>D:&#92;Donnees&#92;Comptabilite</code> et sauvegarder ses ACL d'origine avec <code>icacls /save</code>.</li>
  <li><strong>Désactiver l'héritage</strong> en convertissant les entrées héritées, puis retirer <code>Utilisateurs</code>, qui donnait la lecture à tous les comptes.</li>
  <li><strong>Accorder</strong> Modification au groupe de la Comptabilité et Lecture et exécution au groupe de la Direction, avec héritage <code>(OI)(CI)</code> ; conserver Contrôle total pour Système et Administrateurs.</li>
  <li><strong>Partager</strong> le dossier avec Contrôle total pour <code>Utilisateurs authentifiés</code>.</li>
  <li><strong>Vérifier</strong> avec l'onglet Accès effectif pour <code>j.martin</code> (comptable) et <code>s.bernard</code> (exploitation), puis par un test réel depuis un poste.</li>
  <li><strong>Documenter</strong> les droits dans la fiche du partage.</li>
</ol>
<pre class="schema">
D:&#92;Donnees&#92;Comptabilite            (héritage désactivé)
 ├─ SYSTEM ................ Contrôle total   (OI)(CI)
 ├─ Administrateurs ....... Contrôle total   (OI)(CI)
 ├─ GG_Compta ............. Modification     (OI)(CI)
 └─ GG_Direction .......... Lecture et exécution (OI)(CI)
       │
       └─ héritées par Factures&#92;, Paie&#92;, Bilans&#92; et tous leurs fichiers
Partage &#92;&#92;SRV-FIC01&#92;Comptabilite : Utilisateurs authentifiés = Contrôle total
</pre>

<h2>Conclusion</h2>
<p>Retenez la chaîne complète : un compte appartient à des groupes ; à l'ouverture de session, ces groupes sont inscrits dans un jeton, filtré par UAC pour les administrateurs ; ce jeton est comparé aux entrées de l'ACL NTFS, qui s'héritent de dossier en dossier et où les refus priment sur les autorisations de même niveau ; à travers le réseau, les droits de partage ajoutent un second filtre, et le plus restrictif l'emporte. Face à un « accès refusé », remontez cette chaîne dans l'ordre et l'explication apparaîtra. Le chapitre suivant (m02-c03) présente les outils d'administration de Windows : consoles MMC, services, observateur d'événements et outils de performances.</p>
`,
  resume: [
    "Un compte local n'existe que dans la base SAM du poste ; Windows l'identifie par son SID, pas par son nom (RID 500 pour l'Administrateur intégré).",
    "On accorde les droits à des groupes, jamais directement aux comptes ; les noms des groupes intégrés sont traduits, leurs SID (S-1-5-32-544 pour Administrateurs) sont fixes.",
    "net user, net localgroup et les cmdlets Get-LocalUser, New-LocalUser, Add-LocalGroupMember gèrent les comptes et groupes locaux.",
    "UAC donne à un administrateur un jeton filtré par défaut et un jeton complet seulement après une élévation validée.",
    "Une ACL NTFS est une liste d'entrées (ACE) ; six autorisations de base regroupent treize autorisations spéciales ; Modification permet de supprimer, Contrôle total permet en plus de changer les droits.",
    "L'héritage propage les entrées vers les descendants ; copier un fichier hérite de la destination, déplacer sur le même volume conserve les droits d'origine.",
    "Ordre d'évaluation : refus explicite, autorisation explicite, refus hérité, autorisation héritée ; une personne absente de l'ACL n'a aucun accès.",
    "Le propriétaire peut toujours modifier les autorisations ; un administrateur peut prendre possession d'un objet.",
    "À travers le réseau, l'accès effectif est le plus restrictif entre droits de partage et droits NTFS ; en local, seul NTFS compte.",
    "Bonne pratique : droits de partage larges pour Utilisateurs authentifiés, finesse portée par NTFS ; icacls /save avant toute modification.",
    "Les partages administratifs C$, ADMIN$ et IPC$ sont réservés aux administrateurs et utilisés aussi par les attaquants ; LAPS et le filtrage SMB entre postes limitent ce risque."
  ],
  glossaire: [
    { terme: "SAM", definition: "Security Account Manager : base locale des comptes et groupes d'un poste Windows." },
    { terme: "SID", definition: "Security Identifier : identifiant unique d'un compte ou d'un groupe, utilisé par Windows à la place du nom." },
    { terme: "RID", definition: "Relative Identifier : dernière partie d'un SID, qui distingue les comptes d'un même domaine ou d'un même poste (500 pour l'Administrateur intégré)." },
    { terme: "Jeton d'accès", definition: "Structure créée à l'ouverture de session qui contient le SID de l'utilisateur, ceux de ses groupes et ses privilèges." },
    { terme: "UAC", definition: "User Account Control : mécanisme qui fait travailler les administrateurs avec un jeton filtré et demande une validation avant toute élévation." },
    { terme: "Jeton filtré", definition: "Version réduite du jeton d'un administrateur, sans les privilèges sensibles et avec le groupe Administrateurs utilisable uniquement pour les refus." },
    { terme: "ACL (DACL)", definition: "Liste de contrôle d'accès d'un objet NTFS, composée d'entrées qui autorisent ou refusent des droits à des SID." },
    { terme: "ACE", definition: "Access Control Entry : entrée d'une ACL associant un SID, un type (autoriser ou refuser) et des droits." },
    { terme: "Héritage", definition: "Mécanisme par lequel un fichier ou un dossier reçoit automatiquement les entrées de l'ACL de son dossier parent." },
    { terme: "Propriétaire", definition: "Compte ou groupe qui possède un objet et peut toujours en modifier les autorisations." },
    { terme: "Autorisations effectives", definition: "Droits réellement obtenus par un utilisateur après cumul de ses groupes et application des refus." },
    { terme: "icacls", definition: "Outil en ligne de commande qui affiche, modifie, sauvegarde et restaure les ACL NTFS." },
    { terme: "SMB", definition: "Server Message Block : protocole de partage de fichiers et d'imprimantes de Windows." },
    { terme: "Chemin UNC", definition: "Notation \\\\serveur\\partage qui désigne une ressource partagée sur le réseau." },
    { terme: "Partage administratif", definition: "Partage caché créé automatiquement par Windows (C$, ADMIN$, IPC$), réservé aux administrateurs." },
    { terme: "Windows LAPS", definition: "Fonction intégrée qui attribue à chaque poste un mot de passe d'administration local unique, renouvelé et stocké dans l'annuaire." }
  ],
  videos: [
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels en français sur les autorisations NTFS, les partages SMB, icacls et Windows LAPS." },
    { type: "recherche", titre: "autorisations NTFS héritage refus explicite Windows", detail: "Comprendre l'héritage, la désactivation de l'héritage et l'ordre d'évaluation des entrées." },
    { type: "recherche", titre: "droits de partage et droits NTFS le plus restrictif", detail: "Des démonstrations de la combinaison des deux couches d'autorisations." },
    { type: "recherche", titre: "UAC contrôle de compte utilisateur fonctionnement jeton", detail: "Le jeton filtré, l'élévation et le Bureau sécurisé expliqués." },
    { type: "recherche", titre: "icacls tutoriel français", detail: "Les options /grant, /remove, /inheritance, /save et /restore en pratique." }
  ]
});

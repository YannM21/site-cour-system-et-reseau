COURSE.registerChapter({
  id: "m10-c02",
  objectifs: [
    "Expliquer ce qu'est un service d'annuaire et ce qu'apporte AD DS par rapport à des comptes locaux",
    "Décrire les objets, les attributs, les classes et le schéma, et lire un nom distinctif LDAP",
    "Distinguer domaine, arborescence, forêt, unité d'organisation et relation d'approbation",
    "Expliquer le rôle des contrôleurs de domaine, de la réplication multi-maîtres, du catalogue global, des sites et des partitions",
    "Décrire le déroulement d'une authentification Kerberos et justifier la tolérance horaire de 5 minutes",
    "Justifier pourquoi le DNS est un prérequis absolu d'Active Directory et identifier les enregistrements SRV utilisés",
    "Comparer AD DS et Microsoft Entra ID et décrire le principe d'une identité hybride"
  ],
  prerequis: [
    "Chapitre m10-c01 : Windows Server 2025, rôles et administration à distance",
    "Chapitre m02-c02 : comptes locaux, groupes et droits NTFS sous Windows",
    "Chapitre m09-c02 : zones et enregistrements DNS, notamment les enregistrements SRV",
    "Chapitre m05-c05 : notions de ports TCP et UDP"
  ],
  cours: `
<h2>Introduction : pourquoi un annuaire ?</h2>
<p>Imaginez Transports Durand sans annuaire. Chacun des cinquante postes possède ses propres comptes locaux, comme vous les avez créés au chapitre m02-c02. Quand Julien Martin, de la comptabilité, change de poste, il faut lui recréer un compte. Quand il change de mot de passe sur un poste, l'ancien reste valable sur les autres. Pour lui donner accès au dossier partagé de la comptabilité, il faut créer un compte homonyme, avec le même mot de passe, sur le serveur de fichiers. Et le jour de son départ, il faut penser à supprimer ses comptes partout. Au-delà de quelques postes, ce modèle devient ingérable et dangereux.</p>
<p>Un <strong>service d'annuaire</strong> résout ce problème en centralisant les identités : un seul compte par personne, un seul mot de passe, une seule base qui sait qui a le droit de faire quoi, et des machines qui font confiance à cette base. Dans le monde Windows, ce service s'appelle <strong>Active Directory</strong>. Il est présent dans l'immense majorité des entreprises et des administrations, de dix à des centaines de milliers d'utilisateurs ; sa maîtrise est une compétence attendue de tout technicien systèmes.</p>
<p>Ce chapitre est conceptuel : il pose le vocabulaire et les mécanismes indispensables avant la création du domaine de Transports Durand au chapitre m10-c03. Prenez le temps de bien le comprendre : presque toutes les pannes d'annuaire que vous rencontrerez s'expliquent par l'un des mécanismes présentés ici, le plus souvent le DNS ou l'heure.</p>

<h2>1. Active Directory et AD DS</h2>
<p>Sous le nom d'Active Directory, Microsoft regroupe plusieurs rôles de Windows Server :</p>
<ul>
  <li><strong>AD DS</strong> (<em>Active Directory Domain Services</em>, services de domaine) : l'annuaire proprement dit, avec les comptes, les groupes, les ordinateurs et l'authentification. C'est l'objet de tout le module, et c'est lui que l'on désigne habituellement par « l'AD ».</li>
  <li><strong>AD CS</strong> (<em>Certificate Services</em>) : l'autorité de certification interne, étudiée en m13-c04.</li>
  <li><strong>AD FS</strong> (<em>Federation Services</em>) : la fédération d'identité vers des applications web externes.</li>
  <li><strong>AD LDS</strong> (<em>Lightweight Directory Services</em>) : un annuaire LDAP autonome pour les applications, sans fonction de domaine.</li>
</ul>
<p>AD DS rend trois services étroitement liés :</p>
<ol>
  <li><strong>Stocker</strong> des informations sur les ressources de l'entreprise (personnes, ordinateurs, groupes, imprimantes) dans une base de données hiérarchique, interrogeable par le protocole LDAP.</li>
  <li><strong>Authentifier</strong> : vérifier qu'un utilisateur ou un ordinateur est bien celui qu'il prétend être, grâce au protocole Kerberos.</li>
  <li><strong>Autoriser et administrer</strong> : fournir l'appartenance aux groupes qui détermine les droits d'accès, et appliquer une configuration centralisée aux postes et aux utilisateurs par les stratégies de groupe (m10-c05).</li>
</ol>
<p>Physiquement, l'annuaire est une base de données nommée <code>ntds.dit</code>, stockée par défaut dans <code>C:&#92;Windows&#92;NTDS</code> sur chaque serveur qui l'héberge, accompagnée d'un dossier partagé <code>SYSVOL</code> qui contient les scripts d'ouverture de session et les fichiers des stratégies de groupe.</p>

<h2>2. Objets, attributs et schéma</h2>
<h3>Objets et attributs</h3>
<p>Tout ce que contient l'annuaire est un <strong>objet</strong> : un utilisateur, un groupe, un ordinateur, une unité d'organisation. Chaque objet est décrit par des <strong>attributs</strong>, c'est-à-dire des couples nom-valeur. L'utilisateur Julien Martin possède par exemple les attributs suivants :</p>
<table>
  <thead><tr><th>Attribut (nom LDAP)</th><th>Signification</th><th>Valeur</th></tr></thead>
  <tbody>
    <tr><td><code>givenName</code></td><td>Prénom</td><td>Julien</td></tr>
    <tr><td><code>sn</code></td><td>Nom de famille (<em>surname</em>)</td><td>Martin</td></tr>
    <tr><td><code>sAMAccountName</code></td><td>Nom d'ouverture de session</td><td>j.martin</td></tr>
    <tr><td><code>userPrincipalName</code></td><td>Nom d'utilisateur principal</td><td>j.martin@ad.durand-transports.example</td></tr>
    <tr><td><code>department</code></td><td>Service</td><td>Comptabilité</td></tr>
    <tr><td><code>memberOf</code></td><td>Groupes dont l'objet est membre</td><td>liste de groupes</td></tr>
    <tr><td><code>objectSid</code></td><td>Identifiant de sécurité</td><td>S-1-5-21-…-1105</td></tr>
  </tbody>
</table>
<p>Deux identifiants techniques méritent votre attention. Le <strong>SID</strong> (<em>Security Identifier</em>) identifie un compte pour la sécurité : ce sont les SID, et non les noms, qui figurent dans les listes de contrôle d'accès NTFS. Il se compose de l'identifiant du domaine suivi d'un numéro relatif, le <strong>RID</strong> (ici 1105). Le <strong>GUID</strong> (<em>objectGUID</em>) identifie l'objet de façon unique et définitive, même s'il est renommé ou déplacé. Conséquence pratique : si vous supprimez un compte puis le recréez à l'identique, le nouveau compte a un autre SID et ne retrouve <strong>aucun</strong> de ses droits. C'est pourquoi on désactive un compte plutôt que de le supprimer à la hâte (m10-c04).</p>
<h3>Classes et schéma</h3>
<p>Chaque objet appartient à une <strong>classe</strong> (<code>user</code>, <code>group</code>, <code>computer</code>, <code>organizationalUnit</code>) qui définit les attributs obligatoires et facultatifs qu'il peut porter. L'ensemble des définitions de classes et d'attributs forme le <strong>schéma</strong> : c'est le modèle de données de l'annuaire, unique pour toute la forêt.</p>
<p>Le schéma peut être <strong>étendu</strong> : certaines applications (Exchange Server, des logiciels de sauvegarde ou d'inventaire, la solution LAPS dans ses anciennes versions) y ajoutent leurs propres classes et attributs. Une extension de schéma est une opération sensible : elle concerne toute la forêt, elle est répliquée partout et elle est <strong>irréversible</strong> (on peut désactiver un attribut ajouté, pas le supprimer). Elle exige l'appartenance au groupe <em>Administrateurs du schéma</em>, qui doit rester vide en temps normal.</p>
<h3>Lire un nom distinctif</h3>
<p>Chaque objet est repéré dans l'arborescence par son <strong>nom distinctif</strong> (DN, <em>distinguishedName</em>), qui se lit de droite à gauche, de la racine vers l'objet :</p>
<pre class="schema">CN=Julien Martin,OU=Utilisateurs,OU=Comptabilite,OU=Siege,DC=ad,DC=durand-transports,DC=example

  DC=ad,DC=durand-transports,DC=example   le domaine ad.durand-transports.example
  OU=Siege                                 l'unité d'organisation Siege, à la racine du domaine
  OU=Comptabilite                          une sous-UO de Siege
  OU=Utilisateurs                          une sous-UO de Comptabilite
  CN=Julien Martin                         l'objet lui-même (nom commun)</pre>
<p>Les préfixes indiquent le type de composant : <code>DC</code> (<em>domain component</em>) pour chaque partie du nom de domaine, <code>OU</code> pour une unité d'organisation, <code>CN</code> (<em>common name</em>) pour un objet ou un conteneur. Vous écrirez des DN dans les scripts PowerShell (paramètre <code>-Path</code> de <code>New-ADUser</code>) et les lirez dans les journaux : sachez-les décoder sans hésiter.</p>

<h2>3. La structure logique : domaine, arborescence, forêt</h2>
<h3>Le domaine</h3>
<p>Le <strong>domaine</strong> est l'unité de base d'Active Directory : un ensemble d'objets qui partagent la même base d'annuaire, la même stratégie de mots de passe par défaut et les mêmes administrateurs (le groupe <em>Admins du domaine</em>). Il porte deux noms :</p>
<ul>
  <li>un <strong>nom DNS</strong>, ici <code>ad.durand-transports.example</code> ;</li>
  <li>un <strong>nom NetBIOS</strong>, court (15 caractères au plus), hérité des anciennes versions de Windows et toujours utilisé dans la forme <code>DURAND&#92;j.martin</code>.</li>
</ul>
<div class="callout tip"><strong>Choisir le nom du domaine</strong><p>La recommandation actuelle est d'utiliser un <strong>sous-domaine d'un nom de domaine public que l'entreprise possède</strong> : <code>ad.durand-transports.example</code> plutôt que <code>durand-transports.example</code> (qui sert au site web et à la messagerie publics) ou <code>durand.local</code>. Le suffixe <code>.local</code>, longtemps proposé dans les tutoriels, est réservé au protocole mDNS (Bonjour) et pose des problèmes avec les appareils Apple et les certificats publics ; un nom inventé comme <code>durand.lan</code> peut un jour devenir un vrai domaine de premier niveau. Le nom d'un domaine est très difficile à changer après coup : réfléchissez avant la création.</p></div>
<h3>L'arborescence et la forêt</h3>
<p>Plusieurs domaines peuvent être organisés hiérarchiquement : un domaine enfant <code>grenoble.ad.durand-transports.example</code> sous le domaine racine forme une <strong>arborescence</strong> (<em>tree</em>), c'est-à-dire un espace de noms DNS contigu. Une <strong>forêt</strong> regroupe une ou plusieurs arborescences qui partagent le même schéma, la même configuration et le même catalogue global, et qui se font mutuellement confiance. Le premier domaine créé est le <strong>domaine racine de la forêt</strong> ; il donne son nom à la forêt.</p>
<figure class="schema">
  <svg viewBox="0 0 640 320" role="img" aria-label="Une forêt contenant deux arborescences : ad.durand-transports.example avec un domaine enfant, et une arborescence distincte d'une filiale, reliées par des approbations transitives">
    <rect class="s-box" x="10" y="10" width="620" height="300" rx="14"/>
    <text class="s-title" x="320" y="34" text-anchor="middle">Forêt ad.durand-transports.example (schéma et configuration communs)</text>
    <polygon class="s-accent" points="170,60 270,140 70,140"/>
    <text class="s-small" x="170" y="118" text-anchor="middle">ad.durand-</text>
    <text class="s-small" x="170" y="132" text-anchor="middle">transports.example</text>
    <polygon class="s-warm" points="170,190 250,260 90,260"/>
    <text class="s-small" x="170" y="235" text-anchor="middle">grenoble.ad.durand-</text>
    <text class="s-small" x="170" y="250" text-anchor="middle">transports.example</text>
    <path class="s-line-accent" d="M170 140 V190"/>
    <text class="s-small" x="250" y="170">enfant (approbation parent-enfant)</text>
    <text class="s-text" x="170" y="290" text-anchor="middle">Arborescence 1</text>
    <polygon class="s-ok" points="490,60 590,140 390,140"/>
    <text class="s-small" x="490" y="118" text-anchor="middle">ad.logistique-</text>
    <text class="s-small" x="490" y="132" text-anchor="middle">alpes.example</text>
    <text class="s-text" x="490" y="290" text-anchor="middle">Arborescence 2</text>
    <path class="s-line-accent" d="M270 100 H390"/>
    <text class="s-small" x="330" y="92" text-anchor="middle">racine</text>
    <text class="s-small" x="330" y="122" text-anchor="middle">d'arborescence</text>
  </svg>
  <figcaption>Une forêt peut contenir plusieurs arborescences (espaces de noms distincts) et chaque arborescence plusieurs domaines. Toutes les approbations internes à la forêt sont bidirectionnelles et transitives. Transports Durand, comme la plupart des PME, n'utilise qu'un domaine unique dans une forêt unique.</figcaption>
</figure>
<div class="callout info"><strong>Frontière de sécurité</strong><p>La véritable frontière de sécurité d'Active Directory est la <strong>forêt</strong>, pas le domaine : un administrateur d'un domaine de la forêt peut, par des moyens techniques, prendre le contrôle des autres domaines. Si deux entités doivent être réellement isolées l'une de l'autre, il leur faut deux forêts distinctes. Pour une PME, la recommandation est simple : <strong>une forêt, un domaine</strong>. Les sites et les unités d'organisation suffisent à représenter l'agence de Grenoble.</p></div>
<h3>Les relations d'approbation</h3>
<p>Une <strong>approbation</strong> (<em>trust</em>) est un lien qui permet aux utilisateurs d'un domaine d'accéder aux ressources d'un autre domaine. Elle a une direction (le domaine approbateur fait confiance au domaine approuvé) et peut être transitive (si A approuve B et B approuve C, alors A approuve C).</p>
<ul>
  <li>À l'intérieur d'une forêt, les approbations <strong>parent-enfant</strong> et <strong>racine d'arborescence</strong> sont créées automatiquement, bidirectionnelles et transitives : tout le monde fait confiance à tout le monde.</li>
  <li>Entre deux forêts, on crée manuellement une <strong>approbation de forêt</strong> (transitive entre les domaines des deux forêts) ou une <strong>approbation externe</strong> (vers un seul domaine, non transitive). C'est le cas typique d'une fusion d'entreprises, en attendant la migration des comptes.</li>
  <li>Une <strong>approbation raccourcie</strong> accélère l'authentification entre deux domaines éloignés d'une même forêt.</li>
</ul>
<h3>Les unités d'organisation et les conteneurs</h3>
<p>À l'intérieur d'un domaine, les objets sont rangés dans des <strong>unités d'organisation</strong> (UO, <em>Organizational Units</em>), des dossiers que l'on crée librement et que l'on imbrique. Une UO sert à deux choses : <strong>déléguer</strong> l'administration d'une partie de l'annuaire (le correspondant informatique de Grenoble peut réinitialiser les mots de passe des utilisateurs de l'UO Grenoble, et seulement eux) et <strong>appliquer des stratégies de groupe</strong> à un ensemble d'objets. Une UO n'est pas un groupe de sécurité : on ne donne pas de droits sur un dossier partagé à une UO.</p>
<p>Un domaine neuf contient aussi des <strong>conteneurs</strong> par défaut, qui ne sont pas des UO : <code>Users</code> (comptes et groupes créés par défaut), <code>Computers</code> (ordinateurs nouvellement joints), <code>Builtin</code> (groupes locaux intégrés du domaine). On ne peut pas leur lier de stratégie de groupe ni y créer de sous-UO, d'où l'intérêt de concevoir sa propre arborescence d'UO (m10-c04). Seule exception, l'UO <code>Domain Controllers</code>, créée automatiquement, qui accueille les contrôleurs de domaine.</p>

<h2>4. La structure physique : contrôleurs de domaine et réplication</h2>
<h3>Les contrôleurs de domaine</h3>
<p>Un <strong>contrôleur de domaine</strong> (DC, <em>Domain Controller</em>) est un serveur Windows qui héberge une copie de l'annuaire d'un domaine et qui authentifie les utilisateurs et les ordinateurs. Un domaine sans contrôleur de domaine disponible est inutilisable : plus aucune ouverture de session réseau, plus d'accès aux ressources. C'est pourquoi tout domaine de production possède <strong>au moins deux contrôleurs de domaine</strong>, idéalement sur deux hôtes physiques différents : chez Transports Durand, <code>SRV-DC01</code> (10.10.10.10) et <code>SRV-DC02</code> (10.10.10.11).</p>
<p>Il existe aussi des <strong>contrôleurs de domaine en lecture seule</strong> (RODC, <em>Read-Only Domain Controller</em>), destinés aux sites physiquement peu sûrs : ils ne contiennent qu'une copie non modifiable de l'annuaire et ne conservent en cache que les mots de passe des comptes autorisés. Avec dix personnes et une bonne liaison inter-sites, l'agence de Grenoble n'en a pas besoin : ses postes s'authentifient auprès des contrôleurs du siège.</p>
<h3>La réplication multi-maîtres</h3>
<p>Tous les contrôleurs de domaine (hors RODC) sont égaux : une modification (création d'un compte, changement de mot de passe) peut être faite sur n'importe lequel d'entre eux, puis elle est <strong>répliquée</strong> vers les autres. C'est le modèle <strong>multi-maîtres</strong>. Chaque contrôleur numérote ses modifications par un compteur local, l'USN (<em>Update Sequence Number</em>) ; ses partenaires de réplication mémorisent le dernier USN reçu et ne demandent que les modifications plus récentes.</p>
<p>Si deux administrateurs modifient le même attribut du même objet sur deux contrôleurs différents avant que la réplication ait eu lieu, Active Directory résout le conflit automatiquement : la version la plus élevée de l'attribut l'emporte, puis l'horodatage, puis l'identifiant du contrôleur. La réplication est donc dite « à convergence éventuelle » : pendant quelques secondes ou quelques minutes, deux contrôleurs peuvent présenter des informations différentes. Certaines opérations, qui ne supportent pas les conflits, sont confiées à un seul contrôleur : ce sont les rôles FSMO, étudiés en m10-c07.</p>
<p>Les changements de mot de passe et les verrouillages de compte bénéficient d'un traitement prioritaire : ils sont transmis immédiatement à l'émulateur PDC (un des rôles FSMO), qui sert d'arbitre lorsqu'un utilisateur vient de changer son mot de passe et qu'un autre contrôleur ne le connaît pas encore.</p>
<h3>Les sites</h3>
<p>Un <strong>site</strong> Active Directory représente un lieu physique bien connecté, défini par un ou plusieurs <strong>sous-réseaux</strong> IP. Les sites servent à deux choses :</p>
<ul>
  <li>orienter chaque poste vers un contrôleur de domaine <strong>proche</strong> : un poste dont l'adresse appartient au sous-réseau <code>10.20.20.0/24</code> est associé au site de Grenoble et cherche d'abord un contrôleur de ce site ;</li>
  <li>organiser la <strong>réplication</strong> : à l'intérieur d'un site, elle est quasi immédiate (un contrôleur prévient ses partenaires une quinzaine de secondes après une modification) ; entre deux sites, elle suit une planification via des <strong>liens de sites</strong>, toutes les 180 minutes par défaut, ce que l'on réduit souvent à 15 minutes sur une bonne liaison.</li>
</ul>
<p>À la création de la forêt, il existe un seul site, nommé <code>Default-First-Site-Name</code>, que l'on renomme (par exemple <code>LYON-SIEGE</code>) avant de déclarer les sous-réseaux. Un poste dont le sous-réseau n'est déclaré dans aucun site peut s'authentifier sur n'importe quel contrôleur de la forêt, y compris à l'autre bout d'une liaison lente.</p>
<h3>Le catalogue global</h3>
<p>Chaque contrôleur de domaine ne contient que les objets de <strong>son</strong> domaine. Dans une forêt de plusieurs domaines, comment trouver un utilisateur d'un autre domaine ? Le <strong>catalogue global</strong> (GC, <em>Global Catalog</em>) est un contrôleur de domaine qui contient, en plus de son domaine complet, une copie partielle (une sélection d'attributs) de <strong>tous</strong> les objets de la forêt. Il répond aux recherches sur le port 3268 et intervient à l'ouverture de session pour connaître l'appartenance aux groupes universels. Dans une forêt à domaine unique, la règle est simple : <strong>tous les contrôleurs de domaine sont catalogues globaux</strong>, ce qui est le réglage par défaut lors de la promotion.</p>
<h3>Les partitions de l'annuaire</h3>
<p>La base <code>ntds.dit</code> est découpée en <strong>partitions</strong> (ou contextes de nommage), qui ne sont pas répliquées vers les mêmes contrôleurs :</p>
<table>
  <thead><tr><th>Partition</th><th>Contenu</th><th>Répliquée vers</th></tr></thead>
  <tbody>
    <tr><td>Schéma</td><td>Définition des classes et des attributs</td><td>Tous les DC de la forêt</td></tr>
    <tr><td>Configuration</td><td>Topologie : sites, sous-réseaux, liste des domaines et des DC</td><td>Tous les DC de la forêt</td></tr>
    <tr><td>Domaine</td><td>Utilisateurs, groupes, ordinateurs, UO du domaine</td><td>Tous les DC du domaine</td></tr>
    <tr><td>Applications (<code>DomainDnsZones</code>, <code>ForestDnsZones</code>)</td><td>Zones DNS intégrées à l'annuaire</td><td>Les DC qui sont aussi serveurs DNS, dans le domaine ou la forêt</td></tr>
  </tbody>
</table>
<h3>Les niveaux fonctionnels</h3>
<p>Le <strong>niveau fonctionnel</strong> d'un domaine ou d'une forêt indique la version de Windows Server la plus ancienne autorisée pour ses contrôleurs de domaine, et donc les fonctionnalités de l'annuaire disponibles. Windows Server 2025 introduit un nouveau niveau, « Windows Server 2025 », le premier depuis Windows Server 2016 ; il permet notamment d'activer une base de données à pages de 32 ko, plus évolutive. Relever un niveau fonctionnel se fait en un clic, mais <strong>empêche ensuite d'ajouter des contrôleurs de domaine plus anciens</strong> et n'est en pratique pas réversible : on ne le relève qu'une fois tous les anciens contrôleurs retirés. Pour un domaine neuf, comme celui de Transports Durand, on choisit d'emblée le niveau le plus élevé disponible.</p>

<h2>5. Les protocoles : LDAP et Kerberos</h2>
<h3>LDAP</h3>
<p><strong>LDAP</strong> (<em>Lightweight Directory Access Protocol</em>) est le protocole standard d'interrogation et de modification des annuaires. Les consoles d'administration, les cmdlets PowerShell, les applications (logiciel métier, copieur multifonction qui cherche l'adresse électronique d'un destinataire, pare-feu qui filtre selon les groupes) interrogent Active Directory en LDAP, sur le port 389, ou en LDAPS (LDAP chiffré par TLS) sur le port 636. Une requête LDAP précise une base de recherche (un DN), une portée et un filtre, par exemple <code>(&amp;(objectClass=user)(department=Exploitation))</code>. Les versions récentes de Windows Server durcissent les exigences de signature et de chiffrement LDAP : une ancienne application qui se connecte en LDAP simple non chiffré doit être reconfigurée en LDAPS.</p>
<h3>Kerberos</h3>
<p><strong>Kerberos</strong> est le protocole d'authentification par défaut d'Active Directory (port 88). Son principe : l'utilisateur prouve une seule fois son identité au <strong>centre de distribution de clés</strong> (KDC, <em>Key Distribution Center</em>), un service présent sur chaque contrôleur de domaine, puis il obtient des <strong>tickets</strong> qui lui ouvrent l'accès aux services, sans que son mot de passe ne circule jamais sur le réseau.</p>
<figure class="schema">
  <svg viewBox="0 0 640 300" role="img" aria-label="Échanges Kerberos entre le poste, le KDC du contrôleur de domaine et le serveur de fichiers">
    <rect class="s-accent" x="20" y="110" width="150" height="80" rx="10"/>
    <text class="s-title" x="95" y="142" text-anchor="middle">PC-SIE-012</text>
    <text class="s-small" x="95" y="164" text-anchor="middle">j.martin</text>
    <rect class="s-warm" x="420" y="20" width="200" height="90" rx="10"/>
    <text class="s-title" x="520" y="50" text-anchor="middle">SRV-DC01 : KDC</text>
    <text class="s-small" x="520" y="72" text-anchor="middle">service d'authentification (AS)</text>
    <text class="s-small" x="520" y="90" text-anchor="middle">service de tickets (TGS)</text>
    <rect class="s-ok" x="420" y="200" width="200" height="80" rx="10"/>
    <text class="s-title" x="520" y="232" text-anchor="middle">SRV-FIC01</text>
    <text class="s-small" x="520" y="254" text-anchor="middle">service cifs (partages)</text>
    <path class="s-line-accent" d="M170 125 L420 45"/>
    <text class="s-small" x="250" y="66">1. AS-REQ (horodatage chiffré)</text>
    <path class="s-line" d="M420 65 L170 140"/>
    <text class="s-small" x="250" y="118">2. AS-REP : TGT</text>
    <path class="s-line-accent" d="M170 155 L420 90"/>
    <text class="s-small" x="290" y="150">3. TGS-REQ + TGT</text>
    <path class="s-line" d="M420 100 L170 170"/>
    <text class="s-small" x="290" y="168">4. TGS-REP : ticket de service</text>
    <path class="s-line-accent" d="M170 180 L420 240"/>
    <text class="s-small" x="230" y="236">5. AP-REQ : ticket de service</text>
  </svg>
  <figcaption>Authentification Kerberos : le poste obtient d'abord un ticket d'octroi de tickets (TGT) auprès du KDC, puis un ticket de service par serveur à atteindre, qu'il présente au serveur de fichiers. Le mot de passe ne transite jamais.</figcaption>
</figure>
<ol>
  <li><strong>AS-REQ</strong> : à l'ouverture de session, le poste envoie au KDC une demande contenant l'horodatage courant, chiffré avec une clé dérivée du mot de passe de l'utilisateur.</li>
  <li><strong>AS-REP</strong> : le KDC, qui connaît cette clé, déchiffre l'horodatage. S'il est valide et récent, il renvoie un <strong>TGT</strong> (<em>Ticket-Granting Ticket</em>), chiffré avec la clé du compte spécial <code>krbtgt</code> que seul le KDC connaît. Le TGT est valable 10 heures par défaut.</li>
  <li><strong>TGS-REQ</strong> : pour accéder au partage <code>&#92;&#92;SRV-FIC01&#92;Partages</code>, le poste présente son TGT au KDC et demande un ticket pour le service <code>cifs/SRV-FIC01</code>.</li>
  <li><strong>TGS-REP</strong> : le KDC délivre un <strong>ticket de service</strong>, chiffré avec la clé du compte d'ordinateur de <code>SRV-FIC01</code>, et qui contient la liste des groupes de l'utilisateur.</li>
  <li><strong>AP-REQ</strong> : le poste présente ce ticket au serveur de fichiers, qui le déchiffre avec sa propre clé et sait ainsi qui est l'utilisateur et à quels groupes il appartient, sans avoir à interroger le contrôleur de domaine.</li>
</ol>
<p>On visualise les tickets d'une session avec la commande <code>klist</code> et on les purge avec <code>klist purge</code> (utile après un ajout à un groupe, qui n'est pris en compte que dans les nouveaux tickets, donc après une nouvelle ouverture de session ou une purge).</p>
<h3>La tolérance horaire de 5 minutes</h3>
<p>L'horodatage chiffré protège contre le rejeu : un attaquant qui capture une demande ne peut pas la renvoyer plus tard. Pour que ce contrôle fonctionne, les horloges du client et du KDC doivent concorder : par défaut, <strong>un écart supérieur à 5 minutes fait échouer l'authentification Kerberos</strong>. C'est pourquoi Active Directory intègre une hiérarchie de synchronisation horaire (les postes sur les contrôleurs, les contrôleurs sur l'émulateur PDC, l'émulateur PDC sur une source NTP externe), étudiée en m10-c07. Un poste dont l'horloge dérive, une machine virtuelle restaurée avec une heure ancienne ou une pile CMOS usée (m01-c01) se traduisent par des erreurs d'ouverture de session ou d'accès aux partages.</p>
<div class="callout info"><strong>Et NTLM ?</strong><p>Lorsque Kerberos est impossible (accès par adresse IP au lieu du nom, machine hors domaine, très anciennes applications), Windows se replie sur l'ancien protocole <strong>NTLM</strong>, moins sûr (vulnérable au relais et au cassage hors ligne). Microsoft a retiré NTLMv1 des versions récentes de Windows et annonce l'abandon progressif de NTLM. Une bonne hygiène consiste à accéder aux ressources par leur nom DNS, pour que Kerberos soit utilisé.</p></div>

<h2>6. Le DNS, prérequis absolu</h2>
<p>Active Directory ne fonctionne pas sans DNS. Ce n'est pas seulement une question de résolution de noms : <strong>c'est par le DNS que les postes trouvent les contrôleurs de domaine</strong>. Lors de sa promotion, chaque contrôleur enregistre dans la zone DNS du domaine des enregistrements de service (SRV, étudiés en m09-c02) qui annoncent ses services :</p>
<pre class="schema">_ldap._tcp.ad.durand-transports.example                     SRV 0 100 389  srv-dc01.ad.durand-transports.example.
_kerberos._tcp.ad.durand-transports.example                 SRV 0 100 88   srv-dc01.ad.durand-transports.example.
_ldap._tcp.dc._msdcs.ad.durand-transports.example           SRV 0 100 389  srv-dc01.ad.durand-transports.example.
_ldap._tcp.LYON-SIEGE._sites.ad.durand-transports.example   SRV 0 100 389  srv-dc01.ad.durand-transports.example.
_gc._tcp.ad.durand-transports.example                       SRV 0 100 3268 srv-dc01.ad.durand-transports.example.</pre>
<p>Quand un poste démarre ou qu'un utilisateur ouvre une session, le service <strong>Localisateur de contrôleur de domaine</strong> (<em>DC Locator</em>) du poste interroge son serveur DNS : « quels sont les contrôleurs de domaine du domaine <code>ad.durand-transports.example</code>, de préférence dans mon site ? ». La réponse SRV donne le nom et le port ; un enregistrement A donne l'adresse. Si le serveur DNS configuré sur le poste ne connaît pas la zone du domaine, cette recherche échoue, et avec elle la jonction au domaine, l'ouverture de session réseau, l'application des stratégies de groupe.</p>
<p>D'où la règle d'or, que vous retrouverez à chaque chapitre du module : <strong>tous les membres du domaine (postes et serveurs) utilisent comme serveurs DNS les contrôleurs de domaine, et uniquement eux</strong>. Les contrôleurs résolvent eux-mêmes les noms Internet par des redirecteurs (m10-c03). Le serveur DNS d'une box, de l'opérateur ou un résolveur public n'a jamais sa place dans la configuration d'un membre du domaine.</p>
<pre><code class="lang-cmd">nslookup -type=SRV _ldap._tcp.dc._msdcs.ad.durand-transports.example
nltest /dsgetdc:ad.durand-transports.example</code></pre>
<p>La première commande vérifie que le DNS du poste connaît les contrôleurs ; la seconde demande au localisateur quel contrôleur il choisit, dans quel site, avec quels services (catalogue global, KDC, serveur de temps). Ce sont les deux premiers réflexes de diagnostic d'un problème d'annuaire.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Dans une agence de location de véhicules, un technicien remplace la box Internet. Le nouveau modèle distribue par DHCP sa propre adresse comme serveur DNS. Le lendemain, les postes mettent plusieurs minutes à ouvrir les sessions, les lecteurs réseau ne se connectent plus et les nouveaux arrivants ne peuvent pas ouvrir de session du tout ; Internet, en revanche, fonctionne parfaitement, ce qui a égaré le diagnostic pendant une demi-journée. La box ne connaît pas la zone <code>ad.example</code> de l'entreprise : les requêtes SRV échouent. Les sessions déjà ouvertes une fois fonctionnaient grâce aux informations d'identification mises en cache, d'où la confusion. La correction : désactiver le DHCP de la box et confier le DHCP au serveur Windows, avec les contrôleurs de domaine en serveurs DNS (option 006). La commande <code>nltest /dsgetdc</code> aurait révélé le problème en quelques secondes.</p></div>

<h2>7. Microsoft Entra ID et AD DS</h2>
<p>Avec Microsoft 365 (messagerie Exchange Online, Teams, SharePoint, OneDrive), toute entreprise utilise aussi un annuaire dans le cloud : <strong>Microsoft Entra ID</strong> (anciennement Azure Active Directory, Azure AD). Malgré la parenté historique des noms, ce n'est pas un AD DS hébergé chez Microsoft : c'est un service d'identité conçu pour les applications web et le cloud.</p>
<table>
  <thead><tr><th>Critère</th><th>AD DS</th><th>Microsoft Entra ID</th></tr></thead>
  <tbody>
    <tr><td>Hébergement</td><td>Contrôleurs de domaine de l'entreprise</td><td>Service cloud de Microsoft</td></tr>
    <tr><td>Protocoles</td><td>Kerberos, NTLM, LDAP</td><td>Protocoles web : OAuth 2.0, OpenID Connect, SAML</td></tr>
    <tr><td>Structure</td><td>Forêt, domaines, UO, stratégies de groupe</td><td>Locataire (<em>tenant</em>) à plat, groupes, unités administratives</td></tr>
    <tr><td>Gestion des postes</td><td>Jonction au domaine, GPO</td><td>Jonction Entra, gestion par Intune</td></tr>
    <tr><td>Applications cibles</td><td>Partages, applications internes, impression</td><td>Microsoft 365, applications SaaS</td></tr>
    <tr><td>Sécurité moderne</td><td>MFA par produits tiers</td><td>MFA, accès conditionnel intégrés</td></tr>
  </tbody>
</table>
<h3>L'identité hybride</h3>
<p>La plupart des PME vivent avec les deux : AD DS pour les partages, les postes et les applications internes, Entra ID pour Microsoft 365. Pour éviter de gérer deux comptes par personne, on <strong>synchronise</strong> les comptes d'AD DS vers Entra ID avec <strong>Microsoft Entra Connect Sync</strong> (application installée sur un serveur membre) ou son successeur allégé <strong>Microsoft Entra Cloud Sync</strong> (agent léger piloté depuis le cloud). AD DS reste la source d'autorité : un compte créé ou désactivé dans l'annuaire local l'est aussi, quelques minutes plus tard, dans le cloud. Pour l'authentification, la méthode la plus répandue est la <strong>synchronisation du hachage de mot de passe</strong> (PHS) : l'utilisateur a le même mot de passe partout. Les variantes (authentification directe, fédération) et la sécurisation de ces identités (MFA) sont traitées en m13-c05.</p>
<p>Conséquence pratique pour l'administrateur : le <strong>suffixe UPN</strong> des comptes locaux doit correspondre à un domaine vérifié dans Microsoft 365. Les utilisateurs de Transports Durand se connectent à Microsoft 365 avec <code>j.martin@durand-transports.example</code> : on ajoute ce suffixe UPN à la forêt (console Domaines et approbations Active Directory) et on l'attribue aux comptes (m10-c04).</p>
<div class="callout cas"><strong>Cas réel</strong><p>Un cabinet d'architectes de quinze personnes, sans serveur, décide de « tout passer dans le cloud » : postes joints directement à Entra ID, gérés par Intune, fichiers dans SharePoint. Le modèle fonctionne bien pour la bureautique. Il bute sur deux points : un logiciel de calcul de structures dont la licence réseau exige un serveur local, et un traceur grand format qui n'imprime que depuis un partage SMB. Le prestataire conserve finalement un petit serveur Windows pour ces deux usages, sans domaine AD DS. À l'inverse, Transports Durand, avec ses applications métier locales, ses partages et deux sites, garde AD DS comme socle et synchronise ses comptes vers Entra ID. Il n'existe pas de bon choix universel : il dépend des applications réellement utilisées.</p></div>

<h2>Conclusion</h2>
<p>Active Directory est une base de données d'objets décrits par des attributs, selon un schéma commun à la forêt. Logiquement, elle s'organise en forêt, arborescences, domaines et unités d'organisation ; physiquement, en contrôleurs de domaine répartis dans des sites, qui se répliquent en mode multi-maîtres. Les clients la trouvent grâce au DNS et s'y authentifient avec Kerberos, à condition que leurs horloges concordent à cinq minutes près. Retenez les deux causes principales des pannes d'annuaire : <strong>le DNS et l'heure</strong>. Au chapitre m10-c03, vous allez créer la forêt <code>ad.durand-transports.example</code>, promouvoir <code>SRV-DC01</code> et <code>SRV-DC02</code> et joindre vos premiers postes.</p>
`,
  resume: [
    "AD DS centralise les identités : un compte et un mot de passe par personne, une base qui authentifie (Kerberos) et qui stocke (LDAP).",
    "Un objet appartient à une classe et porte des attributs ; le schéma, commun à la forêt, définit classes et attributs ; une extension de schéma est irréversible.",
    "Le SID identifie un compte pour la sécurité : un compte supprimé puis recréé perd tous ses droits.",
    "Un nom distinctif se lit de droite à gauche : DC pour le domaine, OU pour les unités d'organisation, CN pour l'objet.",
    "Domaine, arborescence et forêt forment la structure logique ; la forêt est la frontière de sécurité ; pour une PME : une forêt, un domaine.",
    "Les UO servent à déléguer et à lier des GPO ; les conteneurs par défaut (Users, Computers) ne sont pas des UO.",
    "Tous les DC sont égaux et se répliquent en multi-maîtres ; deux DC minimum ; dans une forêt à domaine unique, tous les DC sont catalogues globaux.",
    "Les sites, définis par des sous-réseaux, orientent les postes vers un DC proche et organisent la réplication inter-sites.",
    "Kerberos délivre un TGT puis des tickets de service ; un écart d'horloge de plus de 5 minutes fait échouer l'authentification.",
    "Les postes trouvent les DC par les enregistrements SRV du DNS : tous les membres du domaine doivent utiliser exclusivement les DC comme serveurs DNS.",
    "Microsoft Entra ID est un service d'identité cloud aux protocoles web, distinct d'AD DS ; Entra Connect synchronise les comptes locaux vers le cloud."
  ],
  glossaire: [
    { terme: "AD DS", definition: "Active Directory Domain Services : rôle de Windows Server qui fournit l'annuaire et l'authentification d'un domaine." },
    { terme: "Schéma", definition: "Ensemble des définitions de classes et d'attributs de l'annuaire, commun à toute la forêt." },
    { terme: "Nom distinctif (DN)", definition: "Chemin complet d'un objet dans l'annuaire, par exemple CN=Julien Martin,OU=Utilisateurs,OU=Comptabilite,OU=Siege,DC=ad,DC=durand-transports,DC=example." },
    { terme: "SID", definition: "Security Identifier : identifiant de sécurité unique d'un compte, utilisé dans les listes de contrôle d'accès." },
    { terme: "Domaine", definition: "Unité de base d'Active Directory : objets partageant la même base, les mêmes administrateurs et la même stratégie de mots de passe par défaut." },
    { terme: "Forêt", definition: "Ensemble d'un ou plusieurs domaines partageant schéma, configuration et catalogue global ; frontière de sécurité d'Active Directory." },
    { terme: "Approbation", definition: "Relation de confiance permettant aux comptes d'un domaine d'accéder aux ressources d'un autre domaine." },
    { terme: "Unité d'organisation (UO)", definition: "Conteneur créé par l'administrateur pour ranger les objets, déléguer leur administration et lier des stratégies de groupe." },
    { terme: "Contrôleur de domaine", definition: "Serveur qui héberge une copie de l'annuaire d'un domaine et authentifie les utilisateurs et ordinateurs." },
    { terme: "Réplication multi-maîtres", definition: "Modèle dans lequel chaque contrôleur de domaine accepte les modifications et les transmet aux autres." },
    { terme: "Catalogue global", definition: "Contrôleur de domaine qui contient une copie partielle de tous les objets de la forêt (port 3268)." },
    { terme: "Site", definition: "Représentation d'un lieu physique bien connecté, défini par des sous-réseaux, qui oriente l'authentification et la réplication." },
    { terme: "Niveau fonctionnel", definition: "Version minimale de Windows Server autorisée pour les contrôleurs d'un domaine ou d'une forêt, qui conditionne les fonctionnalités disponibles." },
    { terme: "LDAP", definition: "Lightweight Directory Access Protocol : protocole d'interrogation des annuaires (port 389, 636 en LDAPS)." },
    { terme: "Kerberos", definition: "Protocole d'authentification par tickets d'Active Directory (port 88), sensible à l'écart d'horloge." },
    { terme: "KDC", definition: "Key Distribution Center : service de chaque contrôleur de domaine qui délivre les TGT et les tickets de service." },
    { terme: "TGT", definition: "Ticket-Granting Ticket : ticket obtenu à l'ouverture de session, qui permet de demander des tickets de service." },
    { terme: "Enregistrement SRV", definition: "Enregistrement DNS qui annonce un service (LDAP, Kerberos, catalogue global) et le serveur qui le fournit." },
    { terme: "Microsoft Entra ID", definition: "Service d'identité cloud de Microsoft (anciennement Azure AD), utilisé par Microsoft 365 et les applications SaaS." },
    { terme: "Entra Connect", definition: "Outil de synchronisation des comptes d'AD DS vers Microsoft Entra ID pour une identité hybride." }
  ],
  videos: [
    { type: "chaine", titre: "IT-Connect", detail: "Nombreux articles et vidéos en français sur Active Directory : rechercher les présentations des concepts (forêt, domaine, contrôleur de domaine)." },
    { type: "recherche", titre: "Active Directory explication domaine forêt contrôleur de domaine", detail: "Une présentation visuelle de la structure logique et physique de l'annuaire." },
    { type: "recherche", titre: "Kerberos fonctionnement TGT ticket explication", detail: "Comprendre pas à pas les échanges AS, TGS et AP et le rôle du KDC." },
    { type: "recherche", titre: "Active Directory DNS enregistrements SRV localisation contrôleur", detail: "Voir comment un poste trouve un contrôleur de domaine grâce au DNS." },
    { type: "recherche", titre: "Entra ID vs Active Directory différences hybride Entra Connect", detail: "Situer l'annuaire cloud de Microsoft par rapport à AD DS et comprendre la synchronisation." }
  ]
});

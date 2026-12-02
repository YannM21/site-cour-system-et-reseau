COURSE.registerChapter({
  id: "m11-c06",
  objectifs: [
    "Définir le cloud computing à partir de ses cinq caractéristiques essentielles",
    "Distinguer les modèles IaaS, PaaS et SaaS et classer une offre réelle dans l'un d'eux",
    "Appliquer le modèle de responsabilité partagée pour savoir qui doit sécuriser et sauvegarder quoi",
    "Comparer cloud public, privé et hybride, et citer des critères de choix d'un fournisseur (localisation, SecNumCloud, coûts, réversibilité)",
    "Situer Microsoft 365 et Entra ID dans une architecture hybride et effectuer les premières vérifications de helpdesk"
  ],
  prerequis: [
    "Chapitres m11-c01 à m11-c05 (virtualisation et conteneurs)",
    "Notions d'Active Directory (m10-c02)",
    "Notions de MFA, vues en m13-c05 (non indispensables pour ce chapitre)"
  ],
  cours: `
<h2>Introduction : le cloud, une réalité quotidienne du helpdesk</h2>
<p>Dans une PME de 2026, le technicien de helpdesk passe une bonne partie de ses journées dans le cloud sans toujours le formuler ainsi : il réinitialise un mot de passe dans un portail web, attribue une licence de messagerie, vérifie si une panne de Teams est générale ou locale, restaure un fichier OneDrive. Côté infrastructure, la question « faut-il remplacer ce serveur ou passer au cloud ? » revient à chaque fin de contrat de maintenance.</p>
<p>Ce chapitre ne fait pas de vous un architecte cloud. Il pose le vocabulaire, les modèles de service et surtout la règle qui évite les erreurs les plus coûteuses : savoir précisément ce dont le fournisseur est responsable, et ce qui reste à votre charge. Vous constaterez que les notions des chapitres précédents (VM, disques virtuels, réseaux virtuels, instantanés, conteneurs) se retrouvent telles quelles : le cloud public est d'abord une immense plateforme de virtualisation exploitée par un tiers.</p>

<h2>1. Ce qu'est le cloud</h2>
<p>La définition de référence, publiée par le NIST (institut de normalisation américain) et reprise par l'ANSSI, retient cinq caractéristiques. Un service qui n'en présente pas l'essentiel est de l'hébergement classique, pas du cloud.</p>
<ul>
  <li><strong>Libre-service à la demande</strong> : le client crée lui-même une VM, une base ou une boîte aux lettres, en quelques minutes, sans intervention humaine du fournisseur.</li>
  <li><strong>Accès par le réseau</strong> : tout s'administre et s'utilise à distance, par un portail web, une API ou des outils en ligne de commande.</li>
  <li><strong>Mutualisation des ressources</strong> : les serveurs, le stockage et le réseau du fournisseur sont partagés entre de nombreux clients, isolés les uns des autres par la virtualisation.</li>
  <li><strong>Élasticité</strong> : on augmente ou réduit les ressources selon le besoin, parfois automatiquement.</li>
  <li><strong>Service mesuré</strong> : la consommation est mesurée et facturée à l'usage (à l'heure, au gigaoctet, à l'utilisateur et au mois).</li>
</ul>
<p>Pour l'entreprise, la conséquence majeure est financière : on passe d'un investissement (acheter un serveur amorti sur cinq ans, en CAPEX) à une dépense de fonctionnement mensuelle (OPEX). Ce n'est ni toujours moins cher, ni toujours plus cher : c'est un autre modèle, qu'il faut piloter (section 5).</p>

<h2>2. IaaS, PaaS, SaaS</h2>
<p>Les offres se classent selon ce que le fournisseur prend en charge. Plus on monte dans les modèles, moins on a de couches à administrer, mais moins on a de liberté.</p>
<ul>
  <li><strong>IaaS</strong> (<em>Infrastructure as a Service</em>) : le fournisseur loue des VM, du stockage et des réseaux virtuels. Le client installe, met à jour et sécurise le système et les applications. Exemples : machines virtuelles Azure, Amazon EC2, instances OVHcloud Public Cloud, Scaleway Instances.</li>
  <li><strong>PaaS</strong> (<em>Platform as a Service</em>) : le fournisseur fournit une plateforme prête à l'emploi (base de données managée, hébergement d'application web, exécution de conteneurs). Le client n'administre plus de système d'exploitation : il fournit son code ou ses données et règle la plateforme. Exemples : Azure SQL Database, bases PostgreSQL managées, Azure App Service. Les offres d'exécution de conteneurs (CaaS) se situent entre IaaS et PaaS.</li>
  <li><strong>SaaS</strong> (<em>Software as a Service</em>) : le fournisseur livre une application complète, utilisée par navigateur ou client léger. Le client gère ses utilisateurs, ses données et les paramètres. Exemples : Microsoft 365, Google Workspace, un logiciel de paie ou de gestion de flotte en ligne.</li>
</ul>
<figure class="schema">
  <svg viewBox="0 0 660 340" role="img" aria-label="Répartition des responsabilités entre client et fournisseur pour une infrastructure sur site, en IaaS, en PaaS et en SaaS">
    <text class="s-small" x="95" y="20" text-anchor="middle">Sur site</text>
    <text class="s-small" x="255" y="20" text-anchor="middle">IaaS</text>
    <text class="s-small" x="415" y="20" text-anchor="middle">PaaS</text>
    <text class="s-small" x="575" y="20" text-anchor="middle">SaaS</text>
    <rect class="s-accent" x="20" y="30" width="150" height="28" rx="4"/><text class="s-small" x="95" y="49" text-anchor="middle">Données, identités</text>
    <rect class="s-accent" x="20" y="62" width="150" height="28" rx="4"/><text class="s-small" x="95" y="81" text-anchor="middle">Applications</text>
    <rect class="s-accent" x="20" y="94" width="150" height="28" rx="4"/><text class="s-small" x="95" y="113" text-anchor="middle">Middleware, bases</text>
    <rect class="s-accent" x="20" y="126" width="150" height="28" rx="4"/><text class="s-small" x="95" y="145" text-anchor="middle">Système d'exploitation</text>
    <rect class="s-accent" x="20" y="158" width="150" height="28" rx="4"/><text class="s-small" x="95" y="177" text-anchor="middle">Virtualisation</text>
    <rect class="s-accent" x="20" y="190" width="150" height="28" rx="4"/><text class="s-small" x="95" y="209" text-anchor="middle">Serveurs, stockage</text>
    <rect class="s-accent" x="20" y="222" width="150" height="28" rx="4"/><text class="s-small" x="95" y="241" text-anchor="middle">Réseau, salle, énergie</text>
    <rect class="s-accent" x="180" y="30" width="150" height="28" rx="4"/><text class="s-small" x="255" y="49" text-anchor="middle">Données, identités</text>
    <rect class="s-accent" x="180" y="62" width="150" height="28" rx="4"/><text class="s-small" x="255" y="81" text-anchor="middle">Applications</text>
    <rect class="s-accent" x="180" y="94" width="150" height="28" rx="4"/><text class="s-small" x="255" y="113" text-anchor="middle">Middleware, bases</text>
    <rect class="s-accent" x="180" y="126" width="150" height="28" rx="4"/><text class="s-small" x="255" y="145" text-anchor="middle">Système d'exploitation</text>
    <rect class="s-box" x="180" y="158" width="150" height="92" rx="4"/><text class="s-small" x="255" y="208" text-anchor="middle">Fournisseur</text>
    <rect class="s-accent" x="340" y="30" width="150" height="28" rx="4"/><text class="s-small" x="415" y="49" text-anchor="middle">Données, identités</text>
    <rect class="s-accent" x="340" y="62" width="150" height="28" rx="4"/><text class="s-small" x="415" y="81" text-anchor="middle">Applications</text>
    <rect class="s-box" x="340" y="94" width="150" height="156" rx="4"/><text class="s-small" x="415" y="176" text-anchor="middle">Fournisseur</text>
    <rect class="s-accent" x="500" y="30" width="150" height="28" rx="4"/><text class="s-small" x="575" y="49" text-anchor="middle">Données, identités</text>
    <rect class="s-box" x="500" y="62" width="150" height="188" rx="4"/><text class="s-small" x="575" y="160" text-anchor="middle">Fournisseur</text>
    <rect class="s-accent" x="150" y="275" width="24" height="16" rx="3"/><text class="s-small" x="182" y="288">géré par le client</text>
    <rect class="s-box" x="370" y="275" width="24" height="16" rx="3"/><text class="s-small" x="402" y="288">géré par le fournisseur</text>
    <text class="s-small" x="330" y="314" text-anchor="middle">Quel que soit le modèle, les données, les comptes et les accès</text>
    <text class="s-small" x="330" y="330" text-anchor="middle">restent sous la responsabilité du client.</text>
  </svg>
  <figcaption>Plus le modèle est élevé, plus le fournisseur prend de couches en charge ; la ligne du haut ne change jamais de propriétaire.</figcaption>
</figure>

<h2>3. Le modèle de responsabilité partagée</h2>
<p>Tous les grands fournisseurs publient un <strong>modèle de responsabilité partagée</strong> (<em>shared responsibility model</em>). Le principe : le fournisseur est responsable de la sécurité <strong>du</strong> cloud (centres de données, matériel, hyperviseur, disponibilité de son service), le client est responsable de la sécurité <strong>dans</strong> le cloud (ce qu'il y configure et ce qu'il y dépose).</p>
<table>
  <thead><tr><th>Tâche</th><th>IaaS</th><th>PaaS</th><th>SaaS</th></tr></thead>
  <tbody>
    <tr><td>Mises à jour du système d'exploitation</td><td>Client</td><td>Fournisseur</td><td>Fournisseur</td></tr>
    <tr><td>Règles de pare-feu et exposition réseau</td><td>Client</td><td>Client (réglages de la plateforme)</td><td>Fournisseur, client pour les accès conditionnels</td></tr>
    <tr><td>Comptes, mots de passe, MFA, droits</td><td>Client</td><td>Client</td><td>Client</td></tr>
    <tr><td>Sauvegarde des données au sens de m12</td><td>Client</td><td>Client (rétention de la plateforme à régler)</td><td>Client, le plus souvent par un outil tiers</td></tr>
    <tr><td>Disponibilité du centre de données</td><td>Fournisseur</td><td>Fournisseur</td><td>Fournisseur</td></tr>
  </tbody>
</table>
<p>La ligne de la sauvegarde surprend toujours. Un service SaaS est conçu pour être <strong>disponible</strong> : il réplique les données entre plusieurs centres pour survivre à une panne matérielle. Mais il ne protège pas contre ce que vous faites vous-même : une suppression par erreur, un compte compromis qui chiffre les fichiers synchronisés, un administrateur malveillant. Les corbeilles et les durées de rétention ont une limite dans le temps. La règle 3-2-1 de m12-c01 s'applique donc aussi aux données SaaS.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Une agence immobilière utilise Microsoft 365 depuis quatre ans. À la fin d'un contrat, le compte d'une négociatrice partie depuis cinq mois est supprimé pour libérer la licence. Trois mois plus tard, un litige oblige à retrouver ses échanges avec un client : la boîte aux lettres et le OneDrive ont été purgés à l'issue des délais de rétention après suppression, de l'ordre de quelques semaines. L'agence pensait que « Microsoft sauvegarde tout ». Depuis, elle convertit les boîtes des partants en boîtes partagées, applique une stratégie de rétention et souscrit une sauvegarde externe de Microsoft 365. La procédure de départ d'un salarié intègre désormais ce point.</p></div>

<h2>4. Les modèles de déploiement</h2>
<ul>
  <li><strong>Cloud public</strong> : infrastructure du fournisseur, partagée entre ses clients, accessible par internet. C'est le cas d'Azure, d'AWS, de Google Cloud, d'OVHcloud ou de Scaleway.</li>
  <li><strong>Cloud privé</strong> : infrastructure dédiée à une seule organisation, sur ses propres serveurs ou chez un hébergeur, mais exploitée avec les mêmes principes de libre-service et d'automatisation. Un cluster Proxmox VE ou VMware doté d'un portail de libre-service en est une forme modeste.</li>
  <li><strong>Cloud hybride</strong> : combinaison d'une infrastructure sur site et d'un cloud public, reliés par le réseau et souvent par l'identité. C'est la situation la plus courante dans les PME françaises.</li>
  <li><strong>Multicloud</strong> : recours à plusieurs fournisseurs publics, par choix (éviter la dépendance) ou par accumulation (chaque service a choisi son outil).</li>
</ul>
<p>Transports Durand est typiquement hybride : l'annuaire, les fichiers et l'application de suivi des tournées restent sur <code>SRV-HV01</code> au siège, tandis que la messagerie et la bureautique sont en SaaS.</p>
<pre class="schema">
  SIÈGE DE LYON (sur site)                         CLOUD PUBLIC (SaaS)
  +-------------------------------+                +-------------------------------+
  | SRV-DC01 / SRV-DC02           |  Entra Connect | Microsoft Entra ID            |
  | ad.durand-transports.example  |  ---- Sync --&gt; | comptes j.martin@...          |
  | (comptes, groupes, mots de    |  (sortant,     |  MFA, accès conditionnel      |
  |  passe hachés synchronisés)   |   HTTPS)       |                               |
  |                               |                | Exchange Online, Teams,       |
  | SRV-FIC01, SRV-LNX01 (nginx)  |                | SharePoint, OneDrive          |
  +---------------+---------------+                +---------------+---------------+
                  |                                                |
             postes PC-SIE-0xx  --------- internet (HTTPS) --------+
</pre>
<p>Le serveur de synchronisation (Microsoft Entra Connect Sync, ou l'agent plus léger Entra Cloud Sync) recopie les comptes de l'annuaire local vers Entra ID. Un utilisateur ouvre ainsi sa session Windows et Outlook avec le même identifiant et le même mot de passe. Conséquence pour le helpdesk : un compte synchronisé se modifie dans l'Active Directory local, pas dans le portail cloud, qui refuse la plupart des modifications sur ces comptes.</p>

<h2>5. Choisir un fournisseur</h2>
<h3>Les grands acteurs et l'offre européenne</h3>
<p>Le marché mondial est dominé par trois fournisseurs américains : Amazon Web Services, Microsoft Azure et Google Cloud. En France et en Europe, plusieurs acteurs proposent des services d'IaaS et de PaaS : OVHcloud et Scaleway (France), 3DS Outscale (filiale de Dassault Systèmes), Cloud Temple, ou encore IONOS (Allemagne). Le choix ne se fait pas seulement sur la technique ou le prix : la localisation des données et le droit applicable comptent autant.</p>
<h3>Souveraineté et SecNumCloud</h3>
<p>Un fournisseur soumis au droit américain peut être contraint, par des lois à portée extraterritoriale comme le <em>Cloud Act</em>, de transmettre des données à des autorités américaines, même si elles sont stockées en Europe. Pour les données sensibles, l'État français s'appuie sur la qualification <strong>SecNumCloud</strong> délivrée par l'ANSSI : un référentiel d'exigences de sécurité qui, dans sa version actuelle, impose aussi une protection contre les lois non européennes (siège et contrôle du capital dans l'Union européenne, notamment). La qualification porte sur une offre précise, pas sur l'ensemble d'un fournisseur, et elle est délivrée pour une durée limitée avec des audits de surveillance.</p>
<p>À la fin de 2026, figurent notamment parmi les prestataires disposant d'offres qualifiées OVHcloud, 3DS Outscale, Cloud Temple, Numspot et S3NS (coentreprise de Thales qui exploite des technologies Google Cloud, qualifiée fin 2025) ; d'autres offres, comme celle de Bleu (Orange et Capgemini, technologies Microsoft), sont annoncées ou en cours de qualification. Cette liste évolue tous les trimestres : seule la liste publiée par l'ANSSI sur son site fait foi au moment d'un choix. Pour les données de santé, une certification distincte, HDS (hébergeur de données de santé), est obligatoire.</p>
<div class="callout info"><strong>À savoir</strong><p>Une PME de transport comme Transports Durand n'a en général aucune obligation de recourir à une offre SecNumCloud. Elle doit en revanche respecter le RGPD pour les données personnelles de ses salariés et de ses clients (m13-c06) : savoir où elles sont hébergées, encadrer le contrat avec le fournisseur (sous-traitant au sens du RGPD) et vérifier les transferts hors de l'Union européenne.</p></div>

<h3>Les coûts</h3>
<p>Le paiement à l'usage est un avantage tant que l'usage est maîtrisé. Une VM facturée à l'heure tourne 730 heures par mois si personne ne l'arrête. Prenons un tarif hypothétique de 0,10 euro de l'heure : une VM allumée en permanence coûte environ 73 euros par mois ; la même VM de test arrêtée en dehors des heures de travail (11 heures par jour, 20 jours par mois, soit 220 heures) revient à 22 euros. Multipliez par vingt VM oubliées et l'écart se compte en milliers d'euros par an.</p>
<p>Les postes de coût souvent oubliés :</p>
<ul>
  <li>le <strong>stockage qui continue d'être facturé</strong> quand la VM est arrêtée : disques, instantanés et images ;</li>
  <li>les <strong>adresses IP publiques</strong> réservées, même inutilisées ;</li>
  <li>le <strong>trafic sortant</strong> (<em>egress</em>) : entrer des données dans le cloud est généralement gratuit, les en faire sortir est souvent payant au gigaoctet ;</li>
  <li>les <strong>licences</strong> (Windows Server, SQL Server) incluses dans le prix horaire ou à apporter ;</li>
  <li>les <strong>options de support</strong> et de sauvegarde, facturées à part.</li>
</ul>
<p>Les bons réflexes : un budget avec alertes par courriel dès la création de l'abonnement, des étiquettes (<em>tags</em>) sur chaque ressource indiquant le service et le responsable, l'arrêt planifié des VM de test, et une revue mensuelle de la facture. Cette discipline porte un nom, le <strong>FinOps</strong>. Pour une charge stable sur plusieurs années, les engagements de consommation (instances réservées sur un ou trois ans) réduisent sensiblement le prix horaire.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Un bureau d'études crée un abonnement Azure pour tester une application de calcul. Le prestataire monte deux VM puissantes, les arrête depuis le système invité à la fin du test et considère l'affaire close. Deux mois plus tard, la facture dépasse 1 800 euros : une VM arrêtée depuis l'intérieur du système reste « allouée » et continue d'être facturée ; seul l'arrêt depuis le portail (« libérée ») suspend le coût du calcul. S'y ajoutent les disques premium et une adresse IP publique. Depuis, chaque abonnement est créé avec un budget mensuel et une alerte à 50, 80 et 100 %, et les ressources de test sont regroupées dans un groupe de ressources que l'on supprime en une fois.</p></div>

<h3>La réversibilité</h3>
<p>La <strong>réversibilité</strong> est la capacité à quitter un fournisseur en récupérant ses données dans un format exploitable, dans un délai et à un coût connus. Elle se prépare dès la signature : clause de réversibilité dans le contrat, formats d'export documentés (une VM s'exporte en VHD ou en VMDK, une base en fichier de sauvegarde standard), estimation du volume à transférer et du coût de sortie. Plus on utilise de services PaaS propres à un fournisseur, plus on en devient dépendant (<em>vendor lock-in</em>) : c'est un critère de choix, pas un défaut en soi.</p>
<p>Le cadre juridique évolue en faveur des clients : le règlement européen sur les données (<em>Data Act</em>), applicable depuis septembre 2025, impose aux fournisseurs de faciliter le changement de prestataire et prévoit la disparition progressive des frais de changement, et la loi française dite SREN de 2024 encadre notamment les frais de transfert et les crédits cloud gratuits. Le détail de ces textes relève du juriste ; retenez qu'ils existent et que la réversibilité se négocie.</p>

<h2>6. Microsoft 365 et Entra ID, côté helpdesk</h2>
<p>Microsoft 365 est l'exemple de SaaS que vous administrerez le plus souvent. Son annuaire, <strong>Microsoft Entra ID</strong> (anciennement Azure Active Directory), gère les comptes, les groupes, les licences, l'authentification multifacteur (MFA) et l'accès conditionnel. Malgré son ancien nom, ce n'est pas un Active Directory dans le cloud : ni unités d'organisation, ni stratégies de groupe, ni Kerberos ; c'est un service d'identité web.</p>
<p>Les demandes de helpdesk les plus fréquentes et le premier réflexe correspondant :</p>
<table>
  <thead><tr><th>Demande</th><th>Premier réflexe</th></tr></thead>
  <tbody>
    <tr><td>« Teams ne marche pas »</td><td>Consulter l'état du service dans le centre d'administration Microsoft 365 avant tout dépannage local : une panne générale ne se répare pas sur le poste</td></tr>
    <tr><td>« Je n'ai plus accès à ma messagerie »</td><td>Vérifier que le compte est actif, non bloqué, et qu'une licence comprenant Exchange Online lui est attribuée</td></tr>
    <tr><td>« J'ai changé de téléphone, je ne reçois plus la demande MFA »</td><td>Vérifier l'identité de l'utilisateur par un moyen indépendant, puis demander un nouvel enregistrement des méthodes d'authentification</td></tr>
    <tr><td>Mot de passe oublié d'un compte synchronisé</td><td>Réinitialisation dans l'AD local, ou réinitialisation en libre-service si l'écriture différée (<em>password writeback</em>) est activée</td></tr>
  </tbody>
</table>
<p>Pour les vérifications répétitives, PowerShell s'appuie aujourd'hui sur le module <strong>Microsoft Graph</strong>. Les anciens modules MSOnline et AzureAD, encore présents dans beaucoup de tutoriels, sont retirés par Microsoft : n'écrivez plus de scripts avec eux.</p>
<pre><code class="lang-powershell"># Installation unique pour l'utilisateur courant, puis connexion avec des droits en lecture
Install-Module Microsoft.Graph -Scope CurrentUser
Connect-MgGraph -Scopes "User.Read.All"

# État d'un compte : activé ? synchronisé depuis l'AD local ?
Get-MgUser -UserId "j.martin@durand-transports.example" -Property DisplayName, AccountEnabled, OnPremisesSyncEnabled |
  Select-Object DisplayName, AccountEnabled, OnPremisesSyncEnabled

# Licences attribuées à ce compte
Get-MgUserLicenseDetail -UserId "j.martin@durand-transports.example" | Select-Object SkuPartNumber

Disconnect-MgGraph</code></pre>
<p>Le module complet est volumineux : on peut n'installer que les sous-modules utiles (par exemple <code>Microsoft.Graph.Users</code>). Le principe du moindre privilège s'applique aux droits demandés à la connexion : un compte de helpdesk demande des droits en lecture, et son rôle Entra ID se limite à ce dont il a besoin (rôle d'administrateur du support technique ou d'administrateur des utilisateurs, jamais administrateur général pour un usage courant, m13-c05).</p>
<div class="callout warn"><strong>Piège classique</strong><p>Une réinitialisation de MFA demandée par téléphone est un scénario d'attaque classique : un attaquant se fait passer pour un salarié en déplacement pressé. Vérifiez toujours l'identité par un canal indépendant (rappel sur le numéro connu de l'annuaire, validation par le responsable) avant de toucher aux méthodes d'authentification, et tracez la demande dans le ticket.</p></div>

<h3>Le poste de travail en cloud</h3>
<p>Le poste de travail lui-même peut être fourni en service. <strong>Azure Virtual Desktop</strong> fournit des bureaux et applications Windows hébergés dans Azure, que l'entreprise dimensionne et administre elle-même : c'est le VDI de m11-c01 hébergé dans le cloud. <strong>Windows 365</strong> fournit un « PC cloud » personnel par utilisateur, à prix mensuel fixe, administré comme un poste ordinaire avec Intune. Ces offres intéressent les entreprises qui ont des salariés nomades, des prestataires temporaires ou des postes à fournir très vite ; elles reposent entièrement sur la qualité de la connexion internet.</p>

<h2>Conclusion</h2>
<p>Le cloud n'abolit pas l'administration système : il la déplace. En IaaS, vous retrouvez les VM, les disques, les réseaux virtuels et les instantanés de ce module ; en PaaS et en SaaS, vous administrez moins de couches mais toujours les données, les identités et les accès, qui restent votre responsabilité quel que soit le modèle. Le choix d'un fournisseur pèse la technique, le coût, le droit applicable et la réversibilité. Ce chapitre clôt le module m11 ; le module m12 traite de la sauvegarde et de la continuité d'activité, y compris pour les données hébergées dans le cloud.</p>
`,
  resume: [
    "Le cloud se définit par cinq caractéristiques : libre-service à la demande, accès réseau, mutualisation, élasticité et service mesuré.",
    "IaaS : le fournisseur loue VM, stockage et réseau ; le client gère système et applications. PaaS : plateforme prête à l'emploi. SaaS : application complète.",
    "Modèle de responsabilité partagée : le fournisseur sécurise le cloud, le client sécurise ce qu'il y met ; données, identités et accès restent toujours au client.",
    "Un service SaaS est disponible, pas sauvegardé au sens de m12 : suppression, rançongiciel ou purge de rétention exigent une sauvegarde propre.",
    "Cloud public, privé, hybride ou multicloud ; une PME comme Transports Durand est typiquement hybride (AD sur site synchronisé vers Entra ID).",
    "SecNumCloud est la qualification de l'ANSSI pour les offres de confiance, y compris contre les lois extraterritoriales ; seule la liste de l'ANSSI fait foi.",
    "Coûts : surveiller les VM allumées en permanence, le stockage, les IP publiques, le trafic sortant ; budgets, alertes et étiquettes dès le départ.",
    "La réversibilité se prépare au contrat : formats d'export, délais et coût de sortie ; le Data Act européen la renforce.",
    "Entra ID gère comptes, licences, MFA et accès conditionnel de Microsoft 365 ; un compte synchronisé se modifie dans l'AD local.",
    "En PowerShell, le module Microsoft Graph remplace les modules MSOnline et AzureAD, retirés.",
    "Azure Virtual Desktop et Windows 365 fournissent des postes de travail Windows hébergés dans le cloud."
  ],
  glossaire: [
    { terme: "Cloud computing", definition: "Fourniture de ressources informatiques à la demande, par le réseau, mutualisées, élastiques et facturées à l'usage." },
    { terme: "IaaS", definition: "Infrastructure as a Service : location de VM, de stockage et de réseaux virtuels ; le client administre système et applications." },
    { terme: "PaaS", definition: "Platform as a Service : plateforme managée (base de données, hébergement d'applications) sans système d'exploitation à administrer." },
    { terme: "SaaS", definition: "Software as a Service : application complète fournie par le réseau, par exemple Microsoft 365." },
    { terme: "Responsabilité partagée", definition: "Répartition, publiée par chaque fournisseur, des tâches de sécurité entre le fournisseur et le client selon le modèle de service." },
    { terme: "Cloud hybride", definition: "Combinaison d'une infrastructure sur site et d'un cloud public, reliés par le réseau et souvent par l'identité." },
    { terme: "SecNumCloud", definition: "Qualification délivrée par l'ANSSI aux offres cloud répondant à un référentiel de sécurité exigeant, incluant la protection contre les lois extraterritoriales." },
    { terme: "Cloud Act", definition: "Loi américaine permettant aux autorités des États-Unis d'exiger d'un fournisseur soumis à leur droit des données qu'il contrôle, même stockées hors des États-Unis." },
    { terme: "Egress", definition: "Trafic sortant d'un cloud, généralement facturé au volume." },
    { terme: "FinOps", definition: "Discipline de pilotage financier du cloud : suivi, attribution et optimisation des coûts." },
    { terme: "Réversibilité", definition: "Capacité à quitter un fournisseur en récupérant ses données dans un format exploitable, avec un délai et un coût connus." },
    { terme: "Microsoft Entra ID", definition: "Service d'identité cloud de Microsoft (anciennement Azure AD) : comptes, groupes, licences, MFA et accès conditionnel." },
    { terme: "Entra Connect Sync", definition: "Outil qui synchronise les comptes d'un Active Directory local vers Microsoft Entra ID." },
    { terme: "Microsoft Graph", definition: "API unifiée de Microsoft 365, utilisée notamment par le module PowerShell Microsoft.Graph." },
    { terme: "Windows 365", definition: "Offre de PC cloud : un poste Windows personnel hébergé par Microsoft, facturé par mois et par utilisateur." }
  ],
  videos: [
    { type: "recherche", titre: "IaaS PaaS SaaS différence explication simple", detail: "Les trois modèles de service illustrés par des exemples concrets." },
    { type: "recherche", titre: "modèle de responsabilité partagée cloud explication", detail: "Qui sécurise quoi entre fournisseur et client." },
    { type: "recherche", titre: "SecNumCloud ANSSI cloud de confiance explication", detail: "Comprendre la qualification et les enjeux de souveraineté ; vérifier la date des vidéos, la liste des offres qualifiées évolue." },
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels Microsoft 365, Entra ID et Microsoft Graph PowerShell en français." },
    { type: "recherche", titre: "Entra Connect synchronisation Active Directory Microsoft 365 tutoriel", detail: "Mise en place d'une identité hybride entre AD local et Entra ID." }
  ]
});

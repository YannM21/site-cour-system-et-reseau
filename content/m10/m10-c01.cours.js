COURSE.registerChapter({
  id: "m10-c01",
  objectifs: [
    "Choisir l'édition de Windows Server 2025 et le modèle de licence (cœurs, CAL, droits de virtualisation) adaptés à une PME",
    "Distinguer le canal de maintenance à long terme (LTSC) du canal annuel et justifier le choix pour un serveur de production",
    "Installer Windows Server 2025 en mode Expérience de bureau ou Server Core en connaissant les conséquences de ce choix",
    "Réaliser la configuration initiale d'un serveur (nom, adresse IP statique, DNS, fuseau horaire, mises à jour) avec sconfig et PowerShell",
    "Ajouter et retirer des rôles et des fonctionnalités avec le Gestionnaire de serveur et Install-WindowsFeature",
    "Administrer un serveur à distance avec les RSAT, Windows Admin Center et PowerShell distant",
    "Appliquer les bonnes pratiques d'exploitation : un rôle par serveur, nommage normalisé, documentation"
  ],
  prerequis: [
    "Chapitre m02-c01 : installation de Windows 11 (partitionnement, UEFI, image d'installation)",
    "Chapitre m04-c03 et m04-c04 : cmdlets PowerShell et exécution à distance avec WinRM",
    "Chapitre m06-c02 : adresses IPv4, masques et passerelle",
    "Chapitre m09-c01 : rôle du DNS dans la résolution de noms"
  ],
  cours: `
<h2>Introduction : du poste de travail au serveur</h2>
<p>Jusqu'ici, vous avez administré des postes de travail : un utilisateur, une machine, des applications. Un serveur rend un service à <strong>tous</strong> les utilisateurs à la fois : l'annuaire qui authentifie chaque ouverture de session, le partage qui contient les dossiers de la comptabilité, le DNS sans lequel plus rien ne se résout. Quand un poste tombe en panne, un salarié est gêné ; quand un serveur tombe, c'est toute l'entreprise qui s'arrête. Cette différence d'enjeu explique tout ce qui suit : on choisit une édition et une licence avec soin, on installe le strict nécessaire, on configure une adresse fixe, on documente et on administre à distance plutôt qu'en se connectant à la console à tout propos.</p>
<p>Ce chapitre ouvre le module m10. Il présente Windows Server 2025, la version actuelle du système serveur de Microsoft, de son mode de licence jusqu'à la configuration initiale et l'ajout de rôles. Les chapitres suivants bâtiront sur ces serveurs l'infrastructure de Transports Durand : l'annuaire Active Directory (m10-c02 et m10-c03), les comptes et les groupes (m10-c04), les stratégies de groupe (m10-c05), le serveur de fichiers (m10-c06) et la maintenance (m10-c07).</p>

<h2>1. Le rôle d'un serveur Windows dans une PME</h2>
<p>Windows Server partage son noyau et l'essentiel de ses outils avec Windows 11 : même Gestionnaire des tâches, même Observateur d'événements, même PowerShell. Ce qui le distingue, ce sont les <strong>rôles</strong> qu'il peut héberger et les conditions d'exploitation pour lesquelles il est conçu (fonctionnement continu, prise en charge de plusieurs processeurs et de grandes quantités de mémoire, licences adaptées aux accès simultanés).</p>
<p>Dans une PME comme Transports Durand (50 salariés, un siège à Lyon et une agence à Grenoble), on rencontre typiquement :</p>
<ul>
  <li><strong>deux contrôleurs de domaine</strong> (<code>SRV-DC01</code> et <code>SRV-DC02</code>), qui hébergent Active Directory et le DNS interne ;</li>
  <li><strong>un serveur de fichiers</strong> (<code>SRV-FIC01</code>) pour les dossiers partagés des services ;</li>
  <li>des serveurs d'application (logiciel de gestion du transport, comptabilité), parfois un serveur d'impression ;</li>
  <li>un serveur de sauvegarde (<code>SRV-SAV01</code>) et un hyperviseur (<code>SRV-HV01</code>) qui fait tourner la plupart de ces serveurs sous forme de machines virtuelles.</li>
</ul>
<p>Aujourd'hui, la grande majorité des serveurs Windows de PME sont virtualisés : une même machine physique robuste héberge plusieurs serveurs virtuels isolés. Ce point a une conséquence directe sur les licences, que nous allons étudier. La virtualisation elle-même est l'objet du module m11.</p>

<h2>2. Les versions et les canaux de maintenance</h2>
<h3>Windows Server 2025, version LTSC</h3>
<p>Windows Server 2025 est disponible depuis novembre 2024. Comme ses prédécesseurs (2016, 2019, 2022), il est publié dans le <strong>canal de maintenance à long terme</strong> (LTSC, <em>Long-Term Servicing Channel</em>) : Microsoft s'engage sur environ cinq ans de support standard (correctifs de sécurité et améliorations), puis environ cinq ans de support étendu (correctifs de sécurité uniquement). Pendant toute cette durée, le système reçoit chaque mois ses mises à jour cumulatives, le deuxième mardi du mois (le « Patch Tuesday »), mais ses fonctionnalités restent stables. C'est exactement ce que l'on attend d'un contrôleur de domaine ou d'un serveur de fichiers.</p>
<h3>Le canal annuel</h3>
<p>Microsoft propose aussi un <strong>canal annuel</strong> (<em>Annual Channel</em>), qui a remplacé l'ancien canal semi-annuel. Ces versions apportent plus rapidement des nouveautés, principalement pour les conteneurs et les infrastructures hébergées dans Azure, mais leur support est court (24 mois : 18 mois de support standard puis 6 mois de support étendu) et elles ne sont proposées qu'en mode Server Core. Elles ne conviennent pas à un serveur d'infrastructure de PME, que l'on veut installer une fois et exploiter cinq à dix ans.</p>
<table>
  <thead><tr><th>Critère</th><th>LTSC (Windows Server 2025)</th><th>Canal annuel</th></tr></thead>
  <tbody>
    <tr><td>Durée de support</td><td>Environ 10 ans (5 standard + 5 étendu)</td><td>24 mois (18 standard + 6 étendu)</td></tr>
    <tr><td>Interface</td><td>Server Core ou Expérience de bureau</td><td>Server Core uniquement</td></tr>
    <tr><td>Nouvelles fonctionnalités</td><td>À chaque nouvelle version (tous les 3 ans environ)</td><td>Chaque année</td></tr>
    <tr><td>Usage typique</td><td>Contrôleurs de domaine, fichiers, applications métier</td><td>Hôtes de conteneurs, scénarios cloud</td></tr>
  </tbody>
</table>
<div class="callout warn"><strong>Versions en fin de vie</strong><p>Vous croiserez encore en entreprise des serveurs sous Windows Server 2012 R2 (support terminé en octobre 2023), 2016 (support étendu jusqu'en janvier 2027) ou 2019 (jusqu'en janvier 2029). Un serveur hors support ne reçoit plus de correctifs de sécurité : il doit figurer en tête du plan de renouvellement. Relevez toujours la version exacte d'un serveur que vous découvrez avec <code>winver</code> ou <code>Get-ComputerInfo -Property OsName, OsVersion</code>.</p></div>

<h2>3. Les éditions et les licences</h2>
<h3>Standard, Datacenter et Essentials</h3>
<p>Windows Server 2025 existe en plusieurs éditions. Le système est le même ; ce qui change, ce sont certaines fonctionnalités avancées et, surtout, les <strong>droits de virtualisation</strong>.</p>
<table>
  <thead><tr><th>Édition</th><th>Public</th><th>Droits de virtualisation</th><th>Particularités</th></tr></thead>
  <tbody>
    <tr><td>Standard</td><td>PME, serveurs peu virtualisés</td><td>2 machines virtuelles Windows Server par licence couvrant tous les cœurs de l'hôte</td><td>Le choix le plus courant en PME</td></tr>
    <tr><td>Datacenter</td><td>Hôtes de virtualisation très chargés</td><td>Machines virtuelles Windows Server illimitées sur l'hôte licencié</td><td>Fonctions avancées : espaces de stockage direct (Storage Spaces Direct), réseau défini par logiciel, machines virtuelles protégées</td></tr>
    <tr><td>Datacenter : Azure Edition</td><td>Serveurs exécutés dans Azure ou sur Azure Local</td><td>Selon l'environnement d'hébergement</td><td>Mises à jour à chaud (<em>hotpatching</em>) sans redémarrage mensuel</td></tr>
    <tr><td>Essentials</td><td>Très petites structures</td><td>Limitée</td><td>Vendue uniquement avec un serveur neuf (OEM), limitée à 25 utilisateurs et 50 appareils, un seul processeur de 10 cœurs au plus ; pas de CAL</td></tr>
  </tbody>
</table>
<h3>La licence par cœur</h3>
<p>Depuis Windows Server 2016, les éditions Standard et Datacenter se licencient <strong>par cœur physique</strong> de la machine qui exécute le système (l'hôte, s'il s'agit de virtualisation). Trois règles à retenir :</p>
<ul>
  <li>tous les cœurs physiques du serveur doivent être licenciés ;</li>
  <li>avec un minimum de <strong>8 cœurs par processeur</strong> et de <strong>16 cœurs par serveur</strong>, même si la machine en possède moins ;</li>
  <li>les licences sont vendues par paquets de 2 cœurs (ou de 16 cœurs pour le paquet de base).</li>
</ul>
<p>Un serveur à un seul processeur de 6 cœurs se licencie donc pour 16 cœurs ; un serveur à deux processeurs de 12 cœurs, pour 24 cœurs.</p>
<h3>Les droits de virtualisation</h3>
<p>Une licence Standard couvrant tous les cœurs de l'hôte autorise <strong>deux</strong> instances virtuelles de Windows Server (on parle d'environnements de système d'exploitation, ou OSE). Pour deux machines virtuelles de plus, on licencie à nouveau tous les cœurs de l'hôte : c'est l'<strong>empilement</strong> (<em>stacking</em>) des licences. La licence Datacenter, plus chère, autorise un nombre illimité de machines virtuelles Windows Server sur l'hôte.</p>
<figure class="schema">
  <svg viewBox="0 0 640 300" role="img" aria-label="Comparaison des droits de virtualisation : la licence Standard couvre deux machines virtuelles par empilement, la licence Datacenter un nombre illimité">
    <text class="s-title" x="160" y="24" text-anchor="middle">Édition Standard</text>
    <rect class="s-box" x="20" y="40" width="280" height="200" rx="10"/>
    <rect class="s-accent" x="35" y="55" width="120" height="40" rx="6"/>
    <text class="s-small" x="95" y="80" text-anchor="middle">VM 1 : SRV-DC01</text>
    <rect class="s-accent" x="165" y="55" width="120" height="40" rx="6"/>
    <text class="s-small" x="225" y="80" text-anchor="middle">VM 2 : SRV-FIC01</text>
    <text class="s-small" x="160" y="115" text-anchor="middle">1re licence : 24 cœurs</text>
    <rect class="s-warm" x="35" y="125" width="120" height="40" rx="6"/>
    <text class="s-small" x="95" y="150" text-anchor="middle">VM 3 : SRV-DC02</text>
    <rect class="s-warm" x="165" y="125" width="120" height="40" rx="6"/>
    <text class="s-small" x="225" y="150" text-anchor="middle">VM 4 : SRV-SAV01</text>
    <text class="s-small" x="160" y="185" text-anchor="middle">2e licence (empilée) : 24 cœurs</text>
    <rect class="s-ok" x="35" y="200" width="250" height="30" rx="6"/>
    <text class="s-small" x="160" y="220" text-anchor="middle">Hôte physique : 2 processeurs × 12 cœurs</text>
    <text class="s-title" x="480" y="24" text-anchor="middle">Édition Datacenter</text>
    <rect class="s-box" x="340" y="40" width="280" height="200" rx="10"/>
    <rect class="s-accent" x="355" y="55" width="75" height="40" rx="6"/>
    <text class="s-small" x="392" y="80" text-anchor="middle">VM 1</text>
    <rect class="s-accent" x="442" y="55" width="75" height="40" rx="6"/>
    <text class="s-small" x="479" y="80" text-anchor="middle">VM 2</text>
    <rect class="s-accent" x="529" y="55" width="75" height="40" rx="6"/>
    <text class="s-small" x="566" y="80" text-anchor="middle">VM 3</text>
    <rect class="s-accent" x="355" y="105" width="75" height="40" rx="6"/>
    <text class="s-small" x="392" y="130" text-anchor="middle">VM 4</text>
    <rect class="s-accent" x="442" y="105" width="75" height="40" rx="6"/>
    <text class="s-small" x="479" y="130" text-anchor="middle">VM 5</text>
    <rect class="s-accent" x="529" y="105" width="75" height="40" rx="6"/>
    <text class="s-small" x="566" y="130" text-anchor="middle">VM n</text>
    <text class="s-small" x="480" y="185" text-anchor="middle">1 licence : 24 cœurs, VM illimitées</text>
    <rect class="s-ok" x="355" y="200" width="250" height="30" rx="6"/>
    <text class="s-small" x="480" y="220" text-anchor="middle">Même hôte physique</text>
    <text class="s-text" x="320" y="275" text-anchor="middle">+ une CAL par utilisateur ou par appareil qui accède aux serveurs</text>
  </svg>
  <figcaption>Pour quatre machines virtuelles Windows Server sur un hôte de 24 cœurs : deux licences Standard empilées (48 cœurs licenciés) ou une licence Datacenter (24 cœurs). Les CAL s'ajoutent dans les deux cas.</figcaption>
</figure>
<h3>Les licences d'accès client (CAL)</h3>
<p>La licence serveur autorise à faire fonctionner le système ; elle ne couvre pas les accès. Chaque utilisateur ou chaque appareil qui utilise les services d'un serveur Windows (ouverture de session sur le domaine, accès à un partage, impression) doit disposer d'une <strong>licence d'accès client</strong> (CAL, <em>Client Access License</em>) Windows Server, de version égale ou supérieure à celle du serveur. On choisit :</p>
<ul>
  <li>la <strong>CAL utilisateur</strong> lorsque chaque personne utilise plusieurs appareils (poste, portable, smartphone) ;</li>
  <li>la <strong>CAL appareil</strong> lorsque plusieurs personnes partagent un même appareil (poste d'atelier utilisé en trois équipes, borne de quai).</li>
</ul>
<p>Les CAL ne sont pas vérifiées techniquement par le serveur : c'est un engagement contractuel, contrôlé lors des audits de licences. L'accès au bureau à distance (RDS) exige en plus des CAL RDS spécifiques, gérées par un serveur de licences.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Pour son nouvel hôte <code>SRV-HV01</code> (deux processeurs de 12 cœurs), Transports Durand doit faire tourner quatre machines virtuelles Windows Server : <code>SRV-DC01</code>, <code>SRV-DC02</code>, <code>SRV-FIC01</code> et <code>SRV-SAV01</code>. Le revendeur propose deux options : deux licences Standard de 24 cœurs empilées, ou une licence Datacenter de 24 cœurs. Le prix par cœur de Datacenter étant plusieurs fois supérieur à celui de Standard, l'empilement de deux licences Standard reste nettement moins cher ; le point de bascule se situe généralement autour d'une dizaine de machines virtuelles Windows. S'y ajoutent 50 CAL utilisateur, puisque la plupart des salariés utilisent à la fois un poste et un smartphone connecté à la messagerie. L'informaticien consigne ce calcul dans la documentation du parc : il sera exigé en cas d'audit. Notez aussi que placer les deux contrôleurs de domaine sur le même hôte physique crée un point unique de défaillance ; le chapitre m10-c03 y revient.</p></div>
<div class="callout info"><strong>À savoir</strong><p>Pour vous former, Microsoft distribue une <strong>version d'évaluation</strong> gratuite de Windows Server 2025, utilisable 180 jours. C'est elle que vous utiliserez pour tous les TP du module. Une version d'évaluation peut être convertie en version commerciale avec une clé de licence (commande <code>DISM /Online /Set-Edition</code>), sauf sur un contrôleur de domaine : il faut alors convertir le serveur avant de le promouvoir.</p></div>

<h2>4. L'installation : Expérience de bureau ou Server Core</h2>
<h3>Deux options d'installation</h3>
<p>Lors de l'installation, l'assistant propose pour chaque édition deux options :</p>
<ul>
  <li><strong>Expérience de bureau</strong> (<em>Desktop Experience</em>) : le serveur dispose de l'interface graphique complète de Windows (Explorateur, Gestionnaire de serveur, consoles MMC). C'est l'option la plus confortable pour débuter.</li>
  <li><strong>Server Core</strong> : pas d'interface graphique de bureau. La console affiche l'outil de configuration <code>sconfig</code> et une invite PowerShell. Le serveur s'administre à distance avec les outils graphiques installés sur un poste d'administration, ou en ligne de commande. C'est l'option proposée par défaut par l'assistant.</li>
</ul>
<table>
  <thead><tr><th>Critère</th><th>Server Core</th><th>Expérience de bureau</th></tr></thead>
  <tbody>
    <tr><td>Surface d'attaque</td><td>Réduite : moins de composants, donc moins de vulnérabilités</td><td>Plus large (navigateur, Explorateur, composants graphiques)</td></tr>
    <tr><td>Mises à jour</td><td>Moins nombreuses, moins de redémarrages</td><td>Plus nombreuses</td></tr>
    <tr><td>Ressources</td><td>Moins de mémoire et de disque</td><td>Environ 2 Go de mémoire au minimum</td></tr>
    <tr><td>Administration</td><td>À distance ou en PowerShell</td><td>Locale ou à distance</td></tr>
    <tr><td>Compatibilité</td><td>Certaines applications tierces exigent l'interface graphique</td><td>Toutes les applications</td></tr>
  </tbody>
</table>
<div class="callout warn"><strong>Choix définitif</strong><p>Depuis Windows Server 2016, on ne peut plus convertir un serveur Server Core en Expérience de bureau, ni l'inverse : le choix fait à l'installation est définitif, seule une réinstallation permet de changer. Décidez donc avant d'installer, en vérifiant que les logiciels prévus sur le serveur sont pris en charge en Server Core.</p></div>
<h3>Le matériel minimal</h3>
<p>Microsoft annonce des valeurs minimales : processeur 64 bits à 1,4 GHz prenant en charge les instructions SSE4.2 et POPCNT, 512 Mo de mémoire pour Server Core (2 Go pour l'Expérience de bureau), 32 Go de disque. Ces chiffres permettent seulement au système de démarrer. En pratique, prévoyez au moins 4 Go de mémoire et 60 Go de disque pour un contrôleur de domaine de PME, davantage pour un serveur de fichiers (dont les données seront placées sur un disque séparé). Le démarrage UEFI avec démarrage sécurisé et une puce TPM 2.0 (virtuelle pour une machine virtuelle) sont recommandés : certaines fonctions de sécurité en dépendent.</p>
<h3>Le déroulement</h3>
<ol>
  <li>Démarrer sur l'image ISO (montée dans la machine virtuelle ou copiée sur une clé USB).</li>
  <li>Choisir la langue et le clavier, puis « Installer Windows Server ».</li>
  <li>Saisir la clé de produit (ou aucune pour la version d'évaluation) et choisir l'image : par exemple « Windows Server 2025 Standard Evaluation (Expérience de bureau) ».</li>
  <li>Accepter le contrat de licence, choisir le disque (sur une machine neuve, l'installateur crée lui-même les partitions EFI, MSR et système, comme vu en m02-c01).</li>
  <li>Au premier démarrage, définir le mot de passe du compte local <code>Administrateur</code> : un mot de passe robuste de votre choix, conservé dans le coffre-fort de mots de passe du service.</li>
</ol>
<p>L'installation dure une dizaine de minutes sur un SSD. Le serveur démarre ensuite avec un nom aléatoire (du type <code>WIN-4F2K8Q1P0AB</code>), une adresse obtenue par DHCP et le fuseau horaire du Pacifique pour les images anglaises : tout cela doit être corrigé immédiatement.</p>

<h2>5. La configuration initiale</h2>
<p>Avant d'ajouter le moindre rôle, tout serveur reçoit la même configuration de base. Faites-en une liste de contrôle et suivez-la à chaque fois :</p>
<ol>
  <li>un <strong>nom</strong> conforme à la convention de nommage (<code>SRV-DC01</code>) ;</li>
  <li>une <strong>adresse IP statique</strong> dans le VLAN des serveurs (<code>10.10.10.0/24</code>), avec la passerelle <code>10.10.10.254</code> ;</li>
  <li>les <strong>serveurs DNS</strong> de l'entreprise (les contrôleurs de domaine, dès qu'ils existent) ;</li>
  <li>le <strong>fuseau horaire</strong> (Paris, UTC+1 avec l'heure d'été) et une heure correcte ;</li>
  <li>les <strong>mises à jour</strong> installées ;</li>
  <li>le <strong>bureau à distance</strong> et l'administration à distance, selon la politique du service ;</li>
  <li>l'<strong>activation</strong> de la licence.</li>
</ol>
<p>Pourquoi une adresse statique ? Les autres machines doivent toujours trouver un serveur à la même adresse : les postes interrogent le DNS à <code>10.10.10.10</code>, les enregistrements DNS pointent vers <code>10.10.10.20</code> pour le serveur de fichiers. Un serveur dont l'adresse change au gré des baux DHCP est un incident en attente. Une réservation DHCP n'est pas une bonne alternative pour un serveur d'infrastructure : un contrôleur de domaine qui héberge lui-même le DNS ne doit dépendre d'aucun autre service pour obtenir son adresse.</p>
<h3>Avec sconfig</h3>
<p>Sur Server Core, l'outil <code>sconfig</code> s'affiche automatiquement à l'ouverture de session. Sur l'Expérience de bureau, on peut le lancer en tapant <code>sconfig</code> dans une console PowerShell. Il s'agit d'un menu textuel qui couvre toute la liste de contrôle :</p>
<pre class="terminal">================================================================================
                Bienvenue dans Windows Server 2025 Standard Evaluation
================================================================================

  1) Domaine/groupe de travail :           Groupe de travail : WORKGROUP
  2) Nom de l'ordinateur :                 WIN-4F2K8Q1P0AB
  3) Ajouter un administrateur local
  4) Gestion à distance :                  Activé

  5) Paramètre de mise à jour :            Téléchargement uniquement
  6) Installer les mises à jour
  7) Bureau à distance :                   Désactivé

  8) Paramètres réseau
  9) Date et heure
 10) Paramètre de télémétrie :             Requis
 11) Activation de Windows

 12) Fermer la session
 13) Redémarrer le serveur
 14) Arrêter le serveur
 15) Quitter vers la ligne de commande (PowerShell)

Entrez le numéro pour sélectionner une option :</pre>
<p>Le libellé exact des options varie légèrement selon la langue et la version, mais la logique est toujours la même : on traite les options dans l'ordre 8 (réseau), 2 (nom, qui impose un redémarrage), 9 (date et heure), 6 (mises à jour), puis 1 (jonction au domaine) lorsque l'annuaire existe.</p>
<h3>Avec PowerShell</h3>
<p>Les mêmes réglages se font en quelques commandes, ce qui permet de les documenter et de les rejouer à l'identique sur chaque serveur. Exemple pour le futur contrôleur de domaine <code>SRV-DC01</code> :</p>
<pre><code class="lang-powershell"># 1. Identifier la carte réseau (nom, index, état)
Get-NetAdapter

# 2. Adresse IP statique, masque /24 et passerelle
New-NetIPAddress -InterfaceAlias 'Ethernet' -IPAddress 10.10.10.10 -PrefixLength 24 -DefaultGateway 10.10.10.254

# 3. Serveurs DNS (le second DC en préféré, le serveur lui-même, futur DNS du domaine, en dernier ; règles détaillées en m10-c03)
Set-DnsClientServerAddress -InterfaceAlias 'Ethernet' -ServerAddresses 10.10.10.11, 127.0.0.1

# 4. Fuseau horaire de Paris
Set-TimeZone -Id 'Romance Standard Time'

# 5. Bureau à distance autorisé, avec authentification au niveau du réseau
Set-ItemProperty -Path 'HKLM:&#92;System&#92;CurrentControlSet&#92;Control&#92;Terminal Server' -Name fDenyTSConnections -Value 0
Enable-NetFirewallRule -DisplayGroup 'Bureau à distance'

# 6. Nouveau nom, puis redémarrage
Rename-Computer -NewName 'SRV-DC01' -Restart</code></pre>
<ul>
  <li><code>New-NetIPAddress</code> remplace l'adresse obtenue par DHCP. Si la carte avait déjà une adresse statique, on la retire d'abord avec <code>Remove-NetIPAddress</code>.</li>
  <li>L'identifiant du fuseau horaire est le nom anglais historique : « Romance Standard Time » désigne le fuseau de Paris, Bruxelles et Madrid. <code>Get-TimeZone -ListAvailable</code> donne la liste complète.</li>
  <li>Le choix des serveurs DNS d'un contrôleur de domaine obéit à des règles précises, détaillées au chapitre m10-c03 : retenez pour l'instant qu'un serveur membre du domaine ne doit jamais pointer vers un DNS public.</li>
  <li>Le nom du groupe de règles de pare-feu dépend de la langue du système (« Remote Desktop » sur une image anglaise).</li>
</ul>
<p>Pour vérifier le résultat :</p>
<pre><code class="lang-powershell">Get-NetIPConfiguration -InterfaceAlias 'Ethernet'
Get-TimeZone
Get-ComputerInfo -Property CsName, OsName, OsVersion, WindowsInstallationType</code></pre>
<pre class="terminal">CsName                  : SRV-DC01
OsName                  : Microsoft Windows Server 2025 Standard Evaluation
OsVersion               : 10.0.26100
WindowsInstallationType : Server Core</pre>
<p>La propriété <code>WindowsInstallationType</code> vaut <code>Server Core</code> ou <code>Server</code> (Expérience de bureau) : c'est la façon la plus sûre de savoir à quel type de serveur vous avez affaire à distance. Le numéro de build 26100 est commun à Windows Server 2025 et à Windows 11 24H2, qui partagent la même base.</p>
<h3>Les mises à jour</h3>
<p>Un serveur fraîchement installé a souvent plusieurs mois de retard en correctifs : installez-les avant de le mettre en production (option 6 de <code>sconfig</code>, ou Paramètres puis Windows Update sur l'Expérience de bureau). En entreprise, les mises à jour des serveurs sont ensuite pilotées de façon centralisée (WSUS, déprécié par Microsoft mais encore très répandu, ou des solutions comme Azure Update Manager et Intune pour les postes) et planifiées dans une fenêtre de maintenance, en commençant par un serveur de test, puis en ne redémarrant jamais les deux contrôleurs de domaine en même temps. Windows Server 2025 introduit aussi les mises à jour à chaud (<em>hotpatching</em>) hors Azure, via un abonnement payant associé à Azure Arc : elles réduisent le nombre de redémarrages à quelques-uns par an.</p>

<h2>6. Rôles, services de rôle et fonctionnalités</h2>
<h3>Le vocabulaire</h3>
<ul>
  <li>Un <strong>rôle</strong> est la fonction principale rendue par le serveur aux autres machines : Services de domaine Active Directory (AD DS), Serveur DNS, Serveur DHCP, Services de fichiers et de stockage, Hyper-V, Serveur Web (IIS).</li>
  <li>Un <strong>service de rôle</strong> est un composant d'un rôle : le rôle Services de fichiers et de stockage contient par exemple les services de rôle Serveur de fichiers, Espaces de noms DFS, Réplication DFS et Gestionnaire de ressources du serveur de fichiers (étudiés en m10-c06).</li>
  <li>Une <strong>fonctionnalité</strong> est un outil ou un composant qui aide le serveur sans être un service rendu au réseau : Sauvegarde Windows Server, Gestion des stratégies de groupe, outils d'administration (RSAT), client Telnet, BitLocker.</li>
</ul>
<h3>Le Gestionnaire de serveur</h3>
<p>Sur l'Expérience de bureau, le <strong>Gestionnaire de serveur</strong> (<code>ServerManager.exe</code>) s'ouvre à chaque ouverture de session. Son tableau de bord affiche l'état des rôles installés (événements, services, performances), le menu « Gérer » donne accès à l'assistant « Ajouter des rôles et fonctionnalités », et le menu « Outils » regroupe toutes les consoles d'administration (Utilisateurs et ordinateurs Active Directory, DNS, Gestion des stratégies de groupe). Le Gestionnaire de serveur sait aussi gérer d'autres serveurs : dans « Tous les serveurs », ajoutez <code>SRV-DC02</code> et <code>SRV-FIC01</code> pour surveiller l'ensemble depuis une seule console.</p>
<p>L'assistant d'ajout se déroule en quelques écrans : type d'installation (« Installation basée sur un rôle ou une fonctionnalité »), serveur cible (local, distant, ou même disque dur virtuel hors ligne), rôles, fonctionnalités, confirmation. Il propose d'ajouter automatiquement les outils d'administration associés au rôle.</p>
<h3>Avec PowerShell</h3>
<p>Le module <code>ServerManager</code> fournit les cmdlets équivalentes, utilisables localement comme à distance (paramètre <code>-ComputerName</code>) :</p>
<pre><code class="lang-powershell"># Lister les rôles et fonctionnalités (avec filtre sur le nom)
Get-WindowsFeature -Name AD*, DNS, FS*

# Installer un rôle avec ses outils d'administration
Install-WindowsFeature -Name AD-Domain-Services -IncludeManagementTools

# Installer des services de rôle sur un autre serveur
Install-WindowsFeature -Name FS-FileServer, FS-Resource-Manager -ComputerName SRV-FIC01

# Retirer une fonctionnalité et supprimer ses fichiers source du disque
Uninstall-WindowsFeature -Name Telnet-Client -Remove</code></pre>
<p>La sortie de <code>Get-WindowsFeature</code> se lit comme un arbre : <code>[X]</code> signale un élément installé, l'indentation montre les services de rôle et sous-fonctionnalités.</p>
<pre class="terminal">Display Name                                            Name                       Install State
------------                                            ----                       -------------
[X] Services AD DS                                      AD-Domain-Services             Installed
[ ] Services AD LDS                                     ADLDS                          Available
[X] Serveur DNS                                         DNS                            Installed
[X] Services de fichiers et de stockage                 FileAndStorage-Services        Installed
    [X] Services de stockage                            Storage-Services               Installed</pre>
<p>Le résultat de <code>Install-WindowsFeature</code> indique dans sa colonne <code>RestartNeeded</code> si un redémarrage est nécessaire ; ajoutez <code>-Restart</code> pour l'automatiser. Les noms techniques à connaître pour ce module : <code>AD-Domain-Services</code>, <code>DNS</code>, <code>DHCP</code>, <code>FS-FileServer</code>, <code>FS-DFS-Namespace</code>, <code>FS-DFS-Replication</code>, <code>FS-Resource-Manager</code>, <code>GPMC</code>, <code>RSAT-AD-Tools</code>, <code>Windows-Server-Backup</code>.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Le dernier écran de l'assistant graphique propose « Exporter les paramètres de configuration » : il produit un fichier XML réutilisable avec <code>Install-WindowsFeature -ConfigurationFilePath</code>. C'est un moyen simple de construire plusieurs serveurs identiques, par exemple les deux contrôleurs de domaine.</p></div>

<h2>7. Administrer à distance</h2>
<p>Un administrateur de métier ne se connecte presque jamais à la console d'un serveur : il travaille depuis son poste d'administration, sur lequel il a installé les outils, en se connectant aux serveurs à distance. Cette pratique est plus sûre (aucune session interactive ouverte inutilement sur le serveur, aucun navigateur lancé sur un contrôleur de domaine), plus efficace (une console pour vingt serveurs) et indispensable avec Server Core.</p>
<figure class="schema">
  <svg viewBox="0 0 640 290" role="img" aria-label="Poste d'administration qui gère trois serveurs à distance par les RSAT, Windows Admin Center et PowerShell distant">
    <rect class="s-accent" x="20" y="95" width="190" height="110" rx="10"/>
    <text class="s-title" x="115" y="122" text-anchor="middle">Poste d'administration</text>
    <text class="s-small" x="115" y="144" text-anchor="middle">VLAN 99 ADMIN</text>
    <text class="s-small" x="115" y="162" text-anchor="middle">RSAT, PowerShell,</text>
    <text class="s-small" x="115" y="180" text-anchor="middle">navigateur vers WAC</text>
    <rect class="s-warm" x="250" y="120" width="130" height="60" rx="8"/>
    <text class="s-text" x="315" y="146" text-anchor="middle">Passerelle</text>
    <text class="s-small" x="315" y="164" text-anchor="middle">Windows Admin Center</text>
    <rect class="s-box" x="440" y="20" width="180" height="60" rx="8"/>
    <text class="s-text" x="530" y="46" text-anchor="middle">SRV-DC01</text>
    <text class="s-small" x="530" y="64" text-anchor="middle">Server Core, 10.10.10.10</text>
    <rect class="s-box" x="440" y="120" width="180" height="60" rx="8"/>
    <text class="s-text" x="530" y="146" text-anchor="middle">SRV-DC02</text>
    <text class="s-small" x="530" y="164" text-anchor="middle">Server Core, 10.10.10.11</text>
    <rect class="s-box" x="440" y="220" width="180" height="60" rx="8"/>
    <text class="s-text" x="530" y="246" text-anchor="middle">SRV-FIC01</text>
    <text class="s-small" x="530" y="264" text-anchor="middle">10.10.10.20</text>
    <path class="s-line-accent" d="M210 150 H250"/>
    <path class="s-line-accent" d="M380 150 H440 M380 150 L440 50 M380 150 L440 250"/>
    <path class="s-line" d="M115 95 V50 H440 M115 205 V250 H440"/>
    <text class="s-small" x="280" y="42" text-anchor="middle">RSAT (RPC, LDAP), WinRM</text>
    <text class="s-small" x="280" y="268" text-anchor="middle">PowerShell distant (WinRM, port 5985)</text>
    <text class="s-small" x="230" y="140" text-anchor="middle">HTTPS</text>
  </svg>
  <figcaption>Le poste d'administration, placé dans le VLAN d'administration, gère les serveurs à distance : directement avec les consoles RSAT et PowerShell, ou via la passerelle Windows Admin Center depuis un navigateur.</figcaption>
</figure>
<h3>Les outils d'administration de serveur distant (RSAT)</h3>
<p>Les RSAT (<em>Remote Server Administration Tools</em>) sont les consoles d'administration des rôles (Utilisateurs et ordinateurs Active Directory, DNS, Gestion des stratégies de groupe, DHCP) et les modules PowerShell associés, installables sur un poste Windows 11 Professionnel ou Entreprise. Ils ne se téléchargent plus : ce sont des <strong>fonctionnalités à la demande</strong>, à ajouter dans Paramètres, Système, Fonctionnalités facultatives, ou en PowerShell (console d'administrateur) :</p>
<pre><code class="lang-powershell"># Lister les outils RSAT disponibles et leur état
Get-WindowsCapability -Online -Name 'Rsat*' | Select-Object Name, State

# Installer les outils Active Directory, DNS et stratégies de groupe
$outils = 'Rsat.ActiveDirectory.DS-LDS.Tools*', 'Rsat.Dns.Tools*', 'Rsat.GroupPolicy.Management.Tools*'
foreach ($outil in $outils) {
    Get-WindowsCapability -Online -Name $outil | Add-WindowsCapability -Online
}</code></pre>
<p>Sur un serveur, les mêmes outils s'installent comme des fonctionnalités : <code>Install-WindowsFeature RSAT-AD-Tools, RSAT-DNS-Server, GPMC</code>.</p>
<h3>Windows Admin Center</h3>
<p><strong>Windows Admin Center</strong> (WAC) est l'outil d'administration web de Microsoft, gratuit. On l'installe sur une passerelle (un serveur membre dédié ou le poste d'administration) et on s'y connecte avec un navigateur en HTTPS. Il présente pour chaque serveur une vue complète : performances, services, pare-feu, mises à jour, rôles et fonctionnalités, fichiers, certificats, PowerShell intégré. Il est particulièrement apprécié pour gérer des serveurs Server Core sans écrire de commandes. Deux précautions : n'installez pas la passerelle sur un contrôleur de domaine, et limitez son accès au réseau d'administration, car elle concentre des droits sur tous les serveurs.</p>
<h3>PowerShell distant</h3>
<p>L'accès à distance PowerShell repose sur WinRM (ports 5985 en HTTP et 5986 en HTTPS), activé par défaut sur Windows Server. Les commandes <code>Enter-PSSession</code> et <code>Invoke-Command</code> ont été étudiées au chapitre m04-c04 ; dans un domaine, l'authentification Kerberos rend leur usage immédiat :</p>
<pre><code class="lang-powershell"># Session interactive sur le serveur de fichiers
Enter-PSSession -ComputerName SRV-FIC01

# Même vérification sur plusieurs serveurs à la fois
Invoke-Command -ComputerName SRV-DC01, SRV-DC02 -ScriptBlock {
    Get-Service -Name NTDS, DNS, W32Time | Select-Object Name, Status
}</code></pre>
<p>Hors domaine (serveur encore en groupe de travail), l'authentification Kerberos n'est pas possible et le client refuse par défaut de se connecter : il faut déclarer le serveur dans la liste <code>TrustedHosts</code> du client ou, mieux, configurer WinRM en HTTPS. Dans le laboratoire, le plus simple est de joindre le serveur au domaine dès que celui-ci existe.</p>
<div class="callout info"><strong>À savoir</strong><p>Le Bureau à distance (RDP, port 3389) reste utile pour les serveurs à Expérience de bureau, mais il ouvre une session complète sur le serveur. Les bonnes pratiques de sécurité, détaillées en m13-c02, limitent son usage au strict nécessaire, toujours depuis le réseau d'administration.</p></div>

<h2>8. Les bonnes pratiques d'exploitation</h2>
<h3>Un rôle par serveur</h3>
<p>La règle la plus importante : <strong>un serveur, une fonction</strong>. Un contrôleur de domaine n'héberge que l'annuaire et le DNS (qui lui est intimement lié) ; le serveur de fichiers est un autre serveur ; l'application de gestion du transport en est un troisième. Cette séparation présente plusieurs avantages :</p>
<ul>
  <li>une panne ou une mise à jour d'une application n'emporte pas l'annuaire avec elle ;</li>
  <li>la sécurité est meilleure : sur un contrôleur de domaine, tout logiciel installé tourne avec des privilèges qui donnent accès à l'annuaire entier ;</li>
  <li>le diagnostic est plus simple, la restauration aussi ;</li>
  <li>le remplacement d'un serveur se planifie service par service.</li>
</ul>
<p>Avec la virtualisation, cette séparation ne coûte presque plus rien en matériel ; elle se paie seulement en licences, d'où l'importance du calcul vu en section 3.</p>
<h3>Le nommage</h3>
<p>Un nom de serveur doit renseigner sur sa nature sans exposer d'information sensible. Transports Durand utilise la convention <code>SRV-&lt;FONCTION&gt;&lt;NUMÉRO&gt;</code> : <code>SRV-DC01</code> (contrôleur de domaine), <code>SRV-FIC01</code> (fichiers), <code>SRV-SAV01</code> (sauvegarde). Les noms restent en majuscules, sans accent ni espace, et ne dépassent pas 15 caractères, limite héritée du nom NetBIOS. Les postes suivent la même logique (<code>PC-SIE-001</code>, <code>PC-GRE-001</code>). Évitez les noms de personnages ou de planètes : ils ne disent rien au technicien d'astreinte qui découvre le parc un dimanche soir.</p>
<h3>La documentation</h3>
<p>Chaque serveur dispose d'une fiche : nom, adresse, rôle, édition et licence, date d'installation, comptes de service, dépendances, procédure de redémarrage, contact du prestataire. Cette fiche se tient dans l'outil de gestion du parc ou le wiki du service, et non dans la tête d'une seule personne.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Une entreprise de négoce faisait tourner sur un unique serveur Windows le contrôleur de domaine, le DNS, le partage de fichiers, l'impression et le logiciel de gestion commerciale avec sa base SQL Server. Lors d'une mise à jour de ce logiciel, l'éditeur a installé un composant qui a saturé la mémoire du serveur. Le service d'annuaire, privé de ressources, ne répondait plus : personne ne pouvait ouvrir de session, ni accéder aux fichiers, ni imprimer. La restauration a pris une journée entière, car tout était lié. Lors de la refonte, le prestataire a créé trois machines virtuelles distinctes (deux contrôleurs de domaine et un serveur d'application) sur un hôte licencié en Standard empilé. La mise à jour suivante du logiciel n'a plus concerné que le serveur d'application.</p></div>
<div class="callout tip"><strong>Astuce de pro</strong><p>Avant toute modification importante sur un serveur virtuel (ajout de rôle, mise à jour majeure d'une application), prenez un point de contrôle de la machine virtuelle et supprimez-le dès la validation. Ne le faites jamais sur un contrôleur de domaine sans connaître les règles propres à l'annuaire : la restauration d'un point de contrôle ancien d'un contrôleur de domaine peut perturber la réplication (voir m10-c07 et m11-c04).</p></div>

<h2>Conclusion</h2>
<p>Windows Server 2025 en canal LTSC est le socle des serveurs Windows de l'entreprise. L'édition Standard, licenciée par cœur et complétée par des CAL, convient à la plupart des PME ; Datacenter devient intéressante sur des hôtes très chargés en machines virtuelles. L'installation en Server Core, préférable pour les serveurs d'infrastructure, impose d'administrer à distance avec les RSAT, Windows Admin Center et PowerShell. Tout serveur reçoit d'abord une configuration de base rigoureuse (nom, adresse statique, DNS, heure, mises à jour), puis un seul rôle principal. Les deux serveurs <code>SRV-DC01</code> et <code>SRV-DC02</code> ainsi préparés sont prêts à accueillir Active Directory, dont le chapitre m10-c02 présente les concepts.</p>
`,
  resume: [
    "Windows Server 2025 est publié dans le canal LTSC : environ 5 ans de support standard puis 5 ans de support étendu ; le canal annuel, Server Core uniquement et court, vise les conteneurs.",
    "Standard et Datacenter se licencient par cœur physique : tous les cœurs, minimum 8 par processeur et 16 par serveur, par paquets de 2.",
    "Une licence Standard couvre 2 machines virtuelles Windows Server ; on empile les licences pour en ajouter ; Datacenter autorise des machines virtuelles illimitées.",
    "Chaque utilisateur ou appareil qui accède aux serveurs nécessite une CAL Windows Server (utilisateur ou appareil) ; le bureau à distance exige des CAL RDS en plus.",
    "Server Core réduit la surface d'attaque et les mises à jour ; le choix entre Server Core et Expérience de bureau est définitif depuis Windows Server 2016.",
    "La configuration initiale suit toujours la même liste : nom, IP statique, DNS, fuseau horaire, mises à jour, accès distant, activation ; sconfig ou PowerShell.",
    "Un rôle rend un service au réseau, un service de rôle en est un composant, une fonctionnalité est un outil d'appoint ; Install-WindowsFeature -IncludeManagementTools les installe.",
    "On administre depuis un poste d'administration : RSAT (fonctionnalités à la demande de Windows 11), Windows Admin Center et PowerShell distant via WinRM.",
    "Un serveur, une fonction ; nommage SRV-FONCTIONNUMÉRO (SRV-DC01) en 15 caractères au plus ; une fiche de documentation par serveur."
  ],
  glossaire: [
    { terme: "LTSC", definition: "Long-Term Servicing Channel : canal de maintenance à long terme de Windows Server, avec environ dix ans de support et des fonctionnalités stables." },
    { terme: "Canal annuel", definition: "Canal de publication annuel de Windows Server, en Server Core uniquement, destiné aux conteneurs et au cloud, avec un support court." },
    { terme: "Licence par cœur", definition: "Mode de licence de Windows Server Standard et Datacenter, fondé sur le nombre de cœurs physiques du serveur (minimum 16 par serveur)." },
    { terme: "CAL", definition: "Client Access License : licence d'accès client, par utilisateur ou par appareil, requise pour utiliser les services d'un serveur Windows." },
    { terme: "OSE", definition: "Operating System Environment : instance de système d'exploitation, physique ou virtuelle, prise en compte dans les droits de virtualisation." },
    { terme: "Server Core", definition: "Option d'installation de Windows Server sans interface graphique de bureau, administrée à distance ou en ligne de commande." },
    { terme: "Expérience de bureau", definition: "Option d'installation de Windows Server avec l'interface graphique complète de Windows." },
    { terme: "sconfig", definition: "Outil de configuration en mode texte de Windows Server : nom, réseau, domaine, mises à jour, bureau à distance, activation." },
    { terme: "Rôle", definition: "Fonction principale rendue par un serveur aux autres machines du réseau, par exemple AD DS, DNS ou Serveur de fichiers." },
    { terme: "Fonctionnalité", definition: "Composant d'appoint de Windows Server qui n'est pas un service rendu au réseau, par exemple la Sauvegarde Windows Server ou les RSAT." },
    { terme: "Gestionnaire de serveur", definition: "Console graphique de Windows Server pour surveiller les serveurs et ajouter des rôles et des fonctionnalités." },
    { terme: "RSAT", definition: "Remote Server Administration Tools : consoles et modules PowerShell d'administration des rôles, installés sur un poste d'administration." },
    { terme: "Windows Admin Center", definition: "Outil d'administration web gratuit de Microsoft, installé sur une passerelle et utilisé depuis un navigateur." },
    { terme: "WinRM", definition: "Service de gestion à distance de Windows, sur lequel repose PowerShell distant (ports 5985 et 5986)." },
    { terme: "Version d'évaluation", definition: "Version gratuite et complète de Windows Server, utilisable 180 jours, convertible en version commerciale." }
  ],
  videos: [
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels détaillés en français sur Windows Server : rechercher ceux consacrés à Windows Server 2025, à Server Core et à Windows Admin Center." },
    { type: "recherche", titre: "installation Windows Server 2025 tutoriel français", detail: "Suivre une installation complète dans une machine virtuelle, du démarrage sur l'ISO au premier écran de connexion." },
    { type: "recherche", titre: "Windows Server Core sconfig configuration", detail: "Voir la configuration initiale d'un serveur sans interface graphique : nom, adresse IP, mises à jour." },
    { type: "recherche", titre: "Windows Admin Center installation gestion serveur", detail: "Découvrir l'interface web d'administration et l'ajout de serveurs à gérer." },
    { type: "recherche", titre: "licences Windows Server Standard Datacenter coeurs CAL expliqué", detail: "Comprendre le calcul des licences par cœur et des CAL avec des exemples chiffrés." }
  ]
});

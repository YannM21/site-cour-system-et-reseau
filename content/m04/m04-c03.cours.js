COURSE.registerChapter({
  id: "m04-c03",
  objectifs: [
    "Distinguer Windows PowerShell 5.1 et PowerShell 7 et identifier la version en cours d'utilisation",
    "Retrouver une commande et son mode d'emploi avec Get-Command, Get-Help et Get-Member",
    "Expliquer la différence entre un pipeline de texte (Bash) et un pipeline d'objets (PowerShell)",
    "Filtrer, sélectionner, trier, mesurer et transformer des objets avec Where-Object, Select-Object, Sort-Object, Measure-Object et ForEach-Object",
    "Afficher et exporter des résultats dans le bon format (Format-Table, Export-Csv, ConvertTo-Json) sans corrompre les données",
    "Naviguer dans les fournisseurs PowerShell (registre, variables d'environnement, certificats)",
    "Décrire honnêtement le rôle de la stratégie d'exécution et la configurer pour un usage d'administration"
  ],
  prerequis: [
    "Chapitre m04-c01 : notions de shell, de redirection et de pipeline",
    "Chapitre m02-c03 : outils d'administration Windows (services, observateur d'événements)",
    "Un poste Windows 11 ou un serveur Windows Server 2025 de test"
  ],
  cours: `
<h2>Introduction : PowerShell, l'outil d'administration de l'écosystème Microsoft</h2>
<p>Pendant des années, l'administration de Windows s'est faite à la souris, dans des consoles graphiques, complétées par de modestes fichiers de commandes (<code>.bat</code>). Depuis l'arrivée de PowerShell en 2006, Microsoft a fait de la ligne de commande le moyen d'administration de référence : chaque nouveau rôle de Windows Server, Active Directory, Hyper-V, Exchange, Microsoft 365 ou Azure est livré avec son module PowerShell, et bien des consoles graphiques ne font qu'exécuter des commandes PowerShell en coulisse. Un technicien qui maîtrise PowerShell interroge cinquante postes aussi vite qu'un seul.</p>
<p>Ce chapitre présente le fonctionnement de PowerShell et sa différence fondamentale avec Bash : <strong>le pipeline transporte des objets, pas du texte</strong>. Il couvre l'utilisation interactive ; l'écriture de scripts (variables, conditions, boucles, fonctions, gestion des erreurs, exécution à distance) fait l'objet du chapitre m04-c04. Les exemples concernent le parc de Transports Durand : postes PC-SIE-001 à PC-SIE-040 sous Windows 11, serveurs SRV-DC01, SRV-FIC01 sous Windows Server 2025.</p>

<h2>1. Deux PowerShell à connaître</h2>
<p>Deux branches de PowerShell coexistent aujourd'hui, et vous rencontrerez les deux en entreprise :</p>
<table>
  <thead><tr><th>Critère</th><th>Windows PowerShell 5.1</th><th>PowerShell 7</th></tr></thead>
  <tbody>
    <tr><td>Exécutable</td><td><code>powershell.exe</code></td><td><code>pwsh.exe</code></td></tr>
    <tr><td>Socle</td><td>.NET Framework 4.x</td><td>.NET moderne (multiplateforme)</td></tr>
    <tr><td>Installation</td><td>Intégré à Windows 10, 11 et Windows Server</td><td>À installer : <code>winget install Microsoft.PowerShell</code></td></tr>
    <tr><td>Systèmes</td><td>Windows uniquement</td><td>Windows, Linux, macOS</td></tr>
    <tr><td>Évolution</td><td>Figée : correctifs de sécurité seulement</td><td>Nouvelles versions régulières, dont des versions LTS (support long)</td></tr>
    <tr><td>Compatibilité</td><td>Tous les anciens modules Windows</td><td>La grande majorité ; quelques anciens modules exigent la 5.1</td></tr>
  </tbody>
</table>
<p>Les deux versions s'installent côte à côte sans conflit. Pour savoir laquelle vous utilisez, consultez la variable automatique <code>$PSVersionTable</code> :</p>
<pre><code class="lang-powershell">$PSVersionTable.PSVersion     # numéro de version
$PSVersionTable.PSEdition     # « Desktop » pour 5.1, « Core » pour 7</code></pre>
<p>La recommandation actuelle est d'utiliser PowerShell 7 (dans sa version LTS en cours) pour vos travaux, et de garder la 5.1 pour les cas de compatibilité. Les exemples de ce chapitre fonctionnent dans les deux, sauf mention contraire. Côté outils, Windows Terminal accueille les deux shells dans des onglets ; l'ancien éditeur PowerShell ISE n'évolue plus et ne prend pas en charge PowerShell 7 : on lui préfère Visual Studio Code avec l'extension PowerShell.</p>
<div class="callout info"><strong>À savoir</strong><p>Lancer la console « en tant qu'administrateur » reste nécessaire pour les opérations qui modifient le système (arrêter un service, écrire dans <code>HKLM</code>). Le titre de la fenêtre commence alors par « Administrateur ». Conformément au principe du compte d'administration distinct, l'administrateur de Transports Durand utilise <code>adm.dupont</code> pour ces opérations et non son compte de messagerie quotidien.</p></div>

<h2>2. Les cmdlets et leur nommage verbe-nom</h2>
<h3>Une grammaire régulière</h3>
<p>Les commandes natives de PowerShell s'appellent des <strong>cmdlets</strong> (prononcer « commandlettes »). Elles respectent toutes la forme <strong>Verbe-Nom</strong>, le nom étant au singulier : <code>Get-Service</code>, <code>Stop-Process</code>, <code>New-LocalUser</code>, <code>Restart-Computer</code>. Les verbes appartiennent à une liste approuvée (la commande <code>Get-Verb</code> l'affiche), ce qui rend le langage très prévisible :</p>
<table>
  <thead><tr><th>Verbe</th><th>Sens</th><th>Exemples</th></tr></thead>
  <tbody>
    <tr><td><code>Get</code></td><td>Lire, sans rien modifier</td><td><code>Get-Service</code>, <code>Get-Process</code>, <code>Get-LocalUser</code></td></tr>
    <tr><td><code>Set</code></td><td>Modifier un élément existant</td><td><code>Set-Service</code>, <code>Set-Location</code></td></tr>
    <tr><td><code>New</code> / <code>Remove</code></td><td>Créer / supprimer</td><td><code>New-Item</code>, <code>Remove-Item</code></td></tr>
    <tr><td><code>Start</code> / <code>Stop</code> / <code>Restart</code></td><td>Démarrer / arrêter / redémarrer</td><td><code>Restart-Service</code></td></tr>
    <tr><td><code>Test</code></td><td>Vérifier et renvoyer vrai ou faux</td><td><code>Test-Path</code>, <code>Test-Connection</code></td></tr>
    <tr><td><code>Export</code> / <code>Import</code> / <code>ConvertTo</code></td><td>Échanger avec des fichiers ou des formats</td><td><code>Export-Csv</code>, <code>ConvertTo-Json</code></td></tr>
  </tbody>
</table>
<p>Si vous cherchez comment lister les tâches planifiées, devinez : <code>Get-ScheduledTask</code>. Comment lister les cartes réseau : <code>Get-NetAdapter</code>. Cette prévisibilité est la grande force de PowerShell.</p>

<h3>Les paramètres</h3>
<pre><code class="lang-powershell">Get-Service -Name Spooler                    # paramètre nommé
Get-Service Spooler                          # paramètre positionnel (Name est en première position)
Get-Service -Name Win*                       # caractère générique
Get-ChildItem -Path C:&#92;Users&#92;Public -Recurse -File   # -Recurse et -File sont des commutateurs (switch)
Restart-Service -Name Spooler -WhatIf        # simule l'action sans l'exécuter</code></pre>
<p>Les paramètres commencent par un tiret. Un commutateur (<em>switch</em>) comme <code>-Recurse</code> n'attend pas de valeur : sa présence suffit. Les noms de cmdlets et de paramètres ne sont pas sensibles à la casse, et la touche <kbd>Tab</kbd> complète aussi bien les cmdlets que les paramètres et leurs valeurs. Deux paramètres communs à presque toutes les cmdlets qui modifient le système méritent d'être connus dès maintenant : <code>-WhatIf</code>, qui décrit ce qui se passerait sans rien faire, et <code>-Confirm</code>, qui demande une confirmation avant chaque action.</p>

<h2>3. Trouver seul : Get-Command, Get-Help, Get-Member</h2>
<p>Personne ne connaît par cœur les milliers de cmdlets disponibles. Trois commandes suffisent pour tout retrouver :</p>
<pre><code class="lang-powershell"># 1. Quelle commande ? (recherche par nom, verbe ou nom de cmdlet)
Get-Command *firewall*
Get-Command -Verb Get -Noun *Disk*
Get-Command -Module NetTCPIP

# 2. Comment l'utiliser ?
Get-Help Get-Service                 # aide résumée
Get-Help Get-Service -Examples       # uniquement les exemples, le plus utile au quotidien
Get-Help Get-Service -Full           # aide complète, avec le détail de chaque paramètre
Update-Help -UICulture en-US         # télécharge l'aide complète (console administrateur)

# 3. Que contient le résultat ?
Get-Service | Get-Member</code></pre>
<p>Sur une installation neuve, l'aide locale est réduite : exécutez <code>Update-Help</code> une fois depuis une console administrateur (l'aide est souvent disponible seulement en anglais, d'où l'option <code>-UICulture en-US</code>). <code>Get-Member</code>, la troisième commande, mérite une section à elle seule, car elle révèle la nature des objets.</p>

<h2>4. Tout est objet</h2>
<h3>Texte contre objets</h3>
<p>En Bash (voir m04-c01), une commande produit du texte ; pour en extraire une information, on découpe ce texte avec <code>grep</code>, <code>cut</code> ou <code>awk</code>, en dépendant de la position des colonnes. PowerShell procède autrement : une cmdlet produit des <strong>objets</strong> .NET, c'est-à-dire des structures de données dotées de <strong>propriétés</strong> (des valeurs nommées et typées) et de <strong>méthodes</strong> (des actions). L'affichage à l'écran n'est qu'une mise en forme, réalisée à la toute fin du pipeline.</p>
<figure class="schema">
  <svg viewBox="0 0 640 300" role="img" aria-label="Comparaison entre un pipeline Bash qui transmet des lignes de texte et un pipeline PowerShell qui transmet des objets avec des propriétés">
    <text class="s-title" x="320" y="24" text-anchor="middle">Bash : des lignes de texte</text>
    <rect class="s-box" x="20" y="40" width="140" height="50" rx="8"/>
    <text class="s-text" x="90" y="70" text-anchor="middle">systemctl</text>
    <rect class="s-warm" x="205" y="40" width="230" height="50" rx="8"/>
    <text class="s-small" x="320" y="62" text-anchor="middle">"cron.service loaded active"</text>
    <text class="s-small" x="320" y="80" text-anchor="middle">découpage par position (awk)</text>
    <rect class="s-box" x="480" y="40" width="140" height="50" rx="8"/>
    <text class="s-text" x="550" y="70" text-anchor="middle">grep, awk</text>
    <path class="s-line" d="M160 65 H205 M435 65 H480"/>
    <text class="s-title" x="320" y="140" text-anchor="middle">PowerShell : des objets</text>
    <rect class="s-box" x="20" y="160" width="140" height="50" rx="8"/>
    <text class="s-text" x="90" y="190" text-anchor="middle">Get-Service</text>
    <rect class="s-accent" x="205" y="152" width="230" height="130" rx="8"/>
    <text class="s-text" x="320" y="174" text-anchor="middle">Objet ServiceController</text>
    <text class="s-small" x="320" y="198" text-anchor="middle">Name = Spooler</text>
    <text class="s-small" x="320" y="218" text-anchor="middle">Status = Running</text>
    <text class="s-small" x="320" y="238" text-anchor="middle">StartType = Automatic</text>
    <text class="s-small" x="320" y="262" text-anchor="middle">Stop(), Start() : méthodes</text>
    <rect class="s-ok" x="480" y="160" width="140" height="50" rx="8"/>
    <text class="s-text" x="550" y="190" text-anchor="middle">Where-Object</text>
    <path class="s-line-accent" d="M160 185 H205 M435 185 H480"/>
  </svg>
  <figcaption>En Bash, chaque commande doit réinterpréter le texte produit par la précédente. En PowerShell, la commande suivante reçoit l'objet complet et accède directement à ses propriétés par leur nom.</figcaption>
</figure>
<p>Comparez la recherche des services arrêtés dont le démarrage est automatique. En Bash, il faudrait savoir dans quelle colonne figure chaque information. En PowerShell, on désigne les propriétés par leur nom :</p>
<pre><code class="lang-powershell">Get-Service | Where-Object { $_.Status -eq 'Stopped' -and $_.StartType -eq 'Automatic' }</code></pre>

<h3>Découvrir les propriétés avec Get-Member</h3>
<pre class="terminal">PS C:&#92;&gt; Get-Service | Get-Member

   TypeName: System.ServiceProcess.ServiceController

Name                MemberType    Definition
----                ----------    ----------
Start               Method        void Start(), void Start(string[] args)
Stop                Method        void Stop()
DisplayName         Property      string DisplayName {get;set;}
Name                AliasProperty Name = ServiceName
StartType           Property      System.ServiceProcess.ServiceStartMode StartType {get;}
Status              Property      System.ServiceProcess.ServiceControllerStatus Status {get;}
(extrait)</pre>
<p><code>Get-Member</code> indique le type de l'objet (<code>TypeName</code>), puis la liste de ses membres. L'affichage par défaut d'une cmdlet ne montre qu'une partie des propriétés : <code>Get-Service</code> affiche <code>Status</code>, <code>Name</code> et <code>DisplayName</code>, mais l'objet en contient bien d'autres. Pour toutes les voir avec leurs valeurs, on écrit <code>Get-Service Spooler | Select-Object *</code> ou <code>Get-Service Spooler | Format-List *</code>.</p>
<p>On accède à une propriété ou à une méthode avec un point :</p>
<pre><code class="lang-powershell">(Get-Service Spooler).Status          # Running
(Get-Service Spooler).DisplayName     # Spouleur d'impression
(Get-Date).AddDays(-30)               # la date d'il y a 30 jours (méthode AddDays)
(Get-Date).DayOfWeek                  # le jour de la semaine
"SRV-LNX01".ToLower()                 # srv-lnx01 : une chaîne est aussi un objet</code></pre>

<h2>5. Le pipeline d'objets</h2>
<h3>Where-Object : filtrer</h3>
<p><code>Where-Object</code> ne laisse passer que les objets qui vérifient une condition. Dans le bloc de script entre accolades, la variable automatique <code>$_</code> (ou son synonyme <code>$PSItem</code>) désigne l'objet en cours d'examen :</p>
<pre><code class="lang-powershell">Get-Service | Where-Object { $_.Status -eq 'Running' }
Get-Service | Where-Object Status -eq 'Running'                 # syntaxe simplifiée (une seule condition)
Get-Process | Where-Object { $_.WorkingSet64 -gt 500MB }        # processus de plus de 500 Mo en mémoire
Get-ChildItem C:&#92;Logs -File | Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-30) }</code></pre>
<p>Les opérateurs de comparaison de PowerShell s'écrivent avec un tiret, et sont <strong>insensibles à la casse</strong> par défaut (préfixez par <code>c</code> pour la sensibilité à la casse : <code>-ceq</code>) :</p>
<table>
  <thead><tr><th>Opérateur</th><th>Signification</th><th>Exemple</th></tr></thead>
  <tbody>
    <tr><td><code>-eq</code>, <code>-ne</code></td><td>égal, différent</td><td><code>$_.Status -eq 'Stopped'</code></td></tr>
    <tr><td><code>-gt</code>, <code>-ge</code>, <code>-lt</code>, <code>-le</code></td><td>supérieur, supérieur ou égal, inférieur, inférieur ou égal</td><td><code>$_.Length -gt 1GB</code></td></tr>
    <tr><td><code>-like</code>, <code>-notlike</code></td><td>correspond à un motif avec caractères génériques</td><td><code>$_.Name -like 'PC-SIE-*'</code></td></tr>
    <tr><td><code>-match</code>, <code>-notmatch</code></td><td>correspond à une expression régulière</td><td><code>$_.Name -match '^SRV-(DC|FIC)'</code></td></tr>
    <tr><td><code>-in</code>, <code>-contains</code></td><td>appartenance à une liste</td><td><code>$_.Name -in 'Spooler','W32Time'</code></td></tr>
    <tr><td><code>-and</code>, <code>-or</code>, <code>-not</code></td><td>et, ou, non</td><td><code>-not $_.Enabled</code></td></tr>
  </tbody>
</table>
<div class="callout warn"><strong>Piège pour les habitués de Bash ou d'autres langages</strong><p>Les signes <code>=</code>, <code>&gt;</code> et <code>&lt;</code> ne sont pas des opérateurs de comparaison en PowerShell. <code>=</code> est l'affectation, <code>&gt;</code> une redirection vers un fichier. <code>Where-Object { $_.CPU &gt; 100 }</code> ne laisse passer aucun objet : la valeur de chaque <code>CPU</code> est écrite dans un fichier nommé <code>100</code>, et le bloc, qui ne renvoie rien, est évalué comme faux. Écrivez <code>-gt</code>.</p></div>
<p>Notez aussi les suffixes <code>KB</code>, <code>MB</code>, <code>GB</code> et <code>TB</code>, que PowerShell convertit en octets : <code>500MB</code> vaut 524 288 000.</p>

<h3>Select-Object : choisir les propriétés</h3>
<pre><code class="lang-powershell">Get-Process | Select-Object Name, Id, CPU                       # quelques propriétés
Get-Process | Select-Object -First 5                            # les 5 premiers objets
Get-LocalUser | Select-Object -ExpandProperty Name              # la valeur seule, sans en-tête
Get-ChildItem C:&#92;Logs -File |
    Select-Object Name, @{ Name = 'Taille (Mo)'; Expression = { [math]::Round($_.Length / 1MB, 1) } }</code></pre>
<p>La dernière commande crée une <strong>propriété calculée</strong> : une table de hachage qui donne un nom à la nouvelle colonne et une expression pour la calculer. C'est l'outil indispensable pour présenter des tailles en Mo ou en Go plutôt qu'en octets. <code>-ExpandProperty</code> renvoie les valeurs brutes (des chaînes) plutôt que des objets à une seule propriété, ce qui est nécessaire pour passer une liste de noms à une autre commande.</p>

<h3>Sort-Object, Measure-Object et Group-Object : trier et compter</h3>
<pre><code class="lang-powershell">Get-Process | Sort-Object CPU -Descending | Select-Object -First 5 Name, Id, CPU
Get-ChildItem C:&#92;Users&#92;Public -Recurse -File | Measure-Object -Property Length -Sum -Average -Maximum
Get-Service | Group-Object Status
(Get-LocalUser | Where-Object Enabled).Count                     # nombre de comptes locaux actifs</code></pre>
<pre class="terminal">PS C:&#92;&gt; Get-Service | Group-Object Status

Count Name                      Group
----- ----                      -----
  112 Stopped                   {AJRouter, ALG, AppIDSvc, AppMgmt...}
  104 Running                   {Appinfo, AppXSvc, AudioEndpointBuilder...}</pre>
<p><code>Group-Object</code> joue le rôle du couple <code>sort | uniq -c</code> de Bash, et <code>Measure-Object</code> celui de <code>wc</code> et des totaux calculés avec <code>awk</code> : la propriété <code>Count</code> de son résultat donne le nombre d'objets, et les options <code>-Sum</code>, <code>-Average</code>, <code>-Minimum</code> et <code>-Maximum</code> calculent des statistiques sur une propriété numérique.</p>

<h3>ForEach-Object : agir sur chaque objet</h3>
<pre><code class="lang-powershell">Get-ChildItem C:&#92;Logs -Filter *.log | ForEach-Object { "{0} : {1:N0} octets" -f $_.Name, $_.Length }
'SRV-DC01', 'SRV-DC02', 'SRV-FIC01' | ForEach-Object { Test-Connection $_ -Count 1 -Quiet }</code></pre>
<p><code>ForEach-Object</code> exécute un bloc de script pour chaque objet reçu. Le premier exemple utilise l'opérateur de formatage <code>-f</code>, où <code>{0}</code> et <code>{1}</code> sont remplacés par les valeurs qui suivent (<code>:N0</code> ajoute les séparateurs de milliers). Le second passe le nom de la machine en paramètre positionnel, ce qui le rend compatible avec les deux versions : le paramètre nommé de <code>Test-Connection</code> s'appelle <code>-ComputerName</code> sous 5.1 et <code>-TargetName</code> sous PowerShell 7, qui accepte toutefois <code>-ComputerName</code> comme alias ; la cmdlet a surtout été réécrite en 7, et sans <code>-Quiet</code> elle n'y renvoie pas les mêmes objets.</p>

<div class="callout tip"><strong>Astuce de pro : filtrer à gauche, formater à droite</strong><p>Placez le filtrage le plus tôt possible dans le pipeline, et si la cmdlet source propose son propre filtre (<code>-Name</code>, <code>-Filter</code>, <code>-FilterHashtable</code>), utilisez-le plutôt que <code>Where-Object</code>. <code>Get-ChildItem C:&#92;Logs -Filter *.log</code> est bien plus rapide que <code>Get-ChildItem C:&#92;Logs | Where-Object Name -like '*.log'</code>, car le filtrage se fait à la source au lieu de créer puis d'éliminer des milliers d'objets. La différence devient spectaculaire sur un journal d'événements ou un annuaire Active Directory. À l'inverse, la mise en forme (<code>Format-*</code>) se place toujours en dernier.</p></div>

<h2>6. Afficher et exporter</h2>
<h3>Les cmdlets de mise en forme</h3>
<pre><code class="lang-powershell">Get-Service | Format-Table Name, Status, StartType -AutoSize    # tableau
Get-Service Spooler | Format-List *                              # une propriété par ligne
Get-Service | Out-GridView                                       # fenêtre filtrable (Windows avec interface graphique)</code></pre>
<p>Les cmdlets <code>Format-Table</code> et <code>Format-List</code> transforment les objets en instructions d'affichage. Leur résultat n'est plus exploitable : il ne contient plus de propriétés <code>Name</code> ou <code>Status</code>. Elles se placent donc <strong>uniquement en fin de pipeline</strong>, et jamais avant un export.</p>

<h3>Exporter des données</h3>
<pre><code class="lang-powershell"># CSV lisible par Excel en français (séparateur point-virgule)
Get-LocalUser | Select-Object Name, Enabled, LastLogon |
    Export-Csv -Path C:&#92;Rapports&#92;comptes-locaux.csv -Delimiter ';' -NoTypeInformation -Encoding UTF8

# Relire un CSV : chaque ligne redevient un objet
$comptes = Import-Csv -Path C:&#92;Rapports&#92;comptes-locaux.csv -Delimiter ';'
$comptes | Where-Object Enabled -eq 'True'

# JSON, pour un échange avec une application ou une API
Get-Service Spooler, W32Time | Select-Object Name, Status | ConvertTo-Json

# Page HTML simple pour un rapport
Get-Service | Where-Object Status -eq 'Stopped' | Select-Object Name, DisplayName |
    ConvertTo-Html -Title "Services arrêtés" | Out-File C:&#92;Rapports&#92;services.html -Encoding utf8</code></pre>
<p>Plusieurs détails dépendent de la version, et sont la source d'erreurs fréquentes :</p>
<ul>
  <li><strong><code>-NoTypeInformation</code></strong> : sous Windows PowerShell 5.1, sans ce paramètre, la première ligne du CSV est une ligne technique <code>#TYPE</code> qui perturbe Excel. PowerShell 7 ne l'écrit plus par défaut ; le paramètre y est accepté sans effet, et l'écrire garde le script compatible avec les deux.</li>
  <li><strong>L'encodage</strong> : Windows PowerShell 5.1 utilise selon la cmdlet de l'ASCII, de l'ANSI ou de l'UTF-16 ; précisez toujours <code>-Encoding UTF8</code>, qui en 5.1 ajoute une marque d'ordre d'octets (BOM) grâce à laquelle Excel reconnaît les accents. PowerShell 7 écrit par défaut en UTF-8 <em>sans</em> BOM, et sa valeur <code>UTF8</code> n'en ajoute pas non plus : pour un fichier destiné à Excel, utilisez sous 7 la valeur <code>utf8BOM</code>, qui n'existe pas en 5.1. C'est l'un des rares cas où un même export s'écrit différemment selon la version.</li>
  <li><strong>La redirection <code>&gt;</code></strong> fonctionne comme en Bash, mais sous 5.1 elle écrit en UTF-16 : préférez <code>Out-File -Encoding utf8</code> ou <code>Export-Csv</code>, plus explicites.</li>
  <li><strong>Les types</strong> : un CSV ne contient que du texte. Après <code>Import-Csv</code>, la propriété <code>Enabled</code> vaut la chaîne <code>'True'</code> et non le booléen <code>$true</code>, d'où la comparaison à <code>'True'</code> ci-dessus. JSON conserve mieux les types, mais <code>ConvertTo-Json</code> n'explore par défaut que deux niveaux d'objets imbriqués : augmentez <code>-Depth</code> pour des objets complexes.</li>
</ul>

<div class="callout cas"><strong>Cas réel</strong><p>La directrice administrative de Transports Durand demande la liste des comptes locaux de chaque serveur pour un audit. Un technicien junior exécute <code>Get-LocalUser | Format-Table Name, Enabled | Export-Csv comptes.csv</code>. Le fichier obtenu contient des colonnes incompréhensibles (<code>ClassId2e4f51ef21dd47e99d3c952918aff9cd</code>, <code>pageHeaderEntry</code>) au lieu des noms de comptes : il a exporté les instructions de mise en forme, pas les données. Une seconde tentative avec <code>Select-Object</code> donne un fichier correct, mais qui s'ouvre dans Excel sur une seule colonne avec des accents illisibles, car Excel en français attend un point-virgule. La version finale, avec <code>Select-Object</code>, <code>-Delimiter ';'</code> et <code>-Encoding UTF8</code> (exécutée sous Windows PowerShell 5.1 ; sous PowerShell 7, <code>utf8BOM</code>), est la commande d'export à retenir. La leçon : <code>Select-Object</code> pour les données, <code>Format-*</code> pour l'écran seulement.</p></div>

<h2>7. Les alias</h2>
<p>Pour faciliter la transition, PowerShell définit des alias, c'est-à-dire des noms courts qui pointent vers des cmdlets. Certains imitent les commandes de <code>cmd.exe</code> ou de Linux :</p>
<table>
  <thead><tr><th>Alias</th><th>Cmdlet réelle</th></tr></thead>
  <tbody>
    <tr><td><code>dir</code>, <code>ls</code>, <code>gci</code></td><td><code>Get-ChildItem</code></td></tr>
    <tr><td><code>cd</code>, <code>sl</code></td><td><code>Set-Location</code></td></tr>
    <tr><td><code>cat</code>, <code>type</code>, <code>gc</code></td><td><code>Get-Content</code></td></tr>
    <tr><td><code>copy</code>, <code>cp</code> / <code>move</code>, <code>mv</code> / <code>del</code>, <code>rm</code></td><td><code>Copy-Item</code> / <code>Move-Item</code> / <code>Remove-Item</code></td></tr>
    <tr><td><code>ps</code>, <code>gps</code> / <code>kill</code></td><td><code>Get-Process</code> / <code>Stop-Process</code></td></tr>
    <tr><td><code>?</code>, <code>where</code> / <code>%</code>, <code>foreach</code></td><td><code>Where-Object</code> / <code>ForEach-Object</code></td></tr>
    <tr><td><code>select</code>, <code>sort</code>, <code>ft</code>, <code>fl</code></td><td><code>Select-Object</code>, <code>Sort-Object</code>, <code>Format-Table</code>, <code>Format-List</code></td></tr>
  </tbody>
</table>
<p><code>Get-Alias</code> les liste tous, et <code>Get-Alias -Definition Get-ChildItem</code> donne ceux d'une cmdlet. Les alias imitent le nom, pas le comportement : <code>ls -la</code> échoue, car <code>Get-ChildItem</code> n'a pas d'option <code>-la</code>. Sous Linux, PowerShell 7 ne définit pas les alias <code>ls</code>, <code>cat</code> ou <code>ps</code>, pour ne pas masquer les vraies commandes du système.</p>
<div class="callout warn"><strong>Les alias, oui en console, non dans les scripts</strong><p>Les alias accélèrent la frappe en interactif, mais rendent un script obscur pour le lecteur et fragile d'une machine à l'autre. Exemple notable : sous Windows PowerShell 5.1, <code>curl</code> et <code>wget</code> sont des alias de <code>Invoke-WebRequest</code>, aux options totalement différentes de celles des vrais outils ; PowerShell 7 a supprimé ces alias, si bien que la même ligne appelle deux programmes différents selon la version. Dans un script, écrivez toujours le nom complet des cmdlets et des paramètres.</p></div>

<h2>8. Les fournisseurs : naviguer ailleurs que dans les fichiers</h2>
<p>Un fournisseur (<em>provider</em>) présente une source de données comme un système de fichiers, avec des lecteurs dans lesquels on navigue avec les mêmes cmdlets (<code>Get-ChildItem</code>, <code>Get-Item</code>, <code>Set-Location</code>, <code>New-Item</code>).</p>
<pre class="schema">
 Get-PSDrive
 ├── C:, D:     FileSystem    disques et partitions
 ├── HKLM:      Registry      HKEY_LOCAL_MACHINE (paramètres de la machine)
 ├── HKCU:      Registry      HKEY_CURRENT_USER (paramètres de l'utilisateur)
 ├── Env:       Environment   variables d'environnement
 ├── Cert:      Certificate   magasins de certificats
 ├── Variable:  Variable      variables de la session PowerShell
 ├── Function:  Function      fonctions chargées
 └── Alias:     Alias         alias définis
</pre>
<pre><code class="lang-powershell">Get-PSDrive                                       # liste des lecteurs disponibles
Get-ChildItem Env:                                # toutes les variables d'environnement
$env:COMPUTERNAME                                 # une variable d'environnement : PC-SIE-012
$env:PATH -split ';'                              # le PATH Windows, un répertoire par ligne
Get-ChildItem Cert:&#92;LocalMachine&#92;My              # certificats de l'ordinateur
Get-ItemProperty 'HKLM:&#92;SOFTWARE&#92;Microsoft&#92;Windows NT&#92;CurrentVersion' |
    Select-Object ProductName, DisplayVersion, CurrentBuild</code></pre>
<pre class="terminal">ProductName    DisplayVersion CurrentBuild
-----------    -------------- ------------
Windows 10 Pro 24H2           26100</pre>
<p>Ce résultat contient un piège instructif : sur un poste Windows 11, la valeur de registre <code>ProductName</code> indique encore « Windows 10 » pour des raisons de compatibilité. Le numéro de build (22000 et au-delà pour Windows 11, 26100 pour la version 24H2) et <code>DisplayVersion</code> sont les informations fiables ; la propriété <code>OsName</code> de <code>Get-ComputerInfo</code> (et non <code>WindowsProductName</code>, qui reprend la valeur du registre) ou la propriété <code>Caption</code> de <code>Get-CimInstance Win32_OperatingSystem</code> donnent la dénomination exacte. Le registre lui-même est étudié au chapitre m02-c04 : une modification avec <code>Set-ItemProperty</code> s'y fait avec les mêmes précautions qu'avec <code>regedit</code>, sauvegarde préalable comprise.</p>

<h2>9. La stratégie d'exécution (ExecutionPolicy)</h2>
<h3>Ce qu'elle fait</h3>
<p>La première fois que vous lancez un script <code>.ps1</code> sur un poste Windows 11, vous obtenez probablement un message indiquant que « l'exécution de scripts est désactivée sur ce système ». C'est la stratégie d'exécution (<em>execution policy</em>), qui détermine quels scripts PowerShell accepte de lancer :</p>
<table>
  <thead><tr><th>Stratégie</th><th>Comportement</th></tr></thead>
  <tbody>
    <tr><td><code>Restricted</code></td><td>Aucun script ; commandes interactives seulement. Valeur par défaut des postes clients Windows</td></tr>
    <tr><td><code>RemoteSigned</code></td><td>Scripts locaux autorisés ; scripts téléchargés exigés signés. Valeur par défaut de Windows Server</td></tr>
    <tr><td><code>AllSigned</code></td><td>Tous les scripts doivent être signés par un éditeur approuvé</td></tr>
    <tr><td><code>Unrestricted</code></td><td>Tout est exécuté ; avertissement pour les scripts téléchargés</td></tr>
    <tr><td><code>Bypass</code></td><td>Aucun blocage ni avertissement</td></tr>
  </tbody>
</table>
<pre><code class="lang-powershell">Get-ExecutionPolicy -List                                  # stratégie à chaque portée
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser   # pour son seul compte, sans droits d'administrateur
Unblock-File -Path C:&#92;Scripts&#92;inventaire.ps1              # retire la marque « téléchargé d'Internet »</code></pre>
<p>La stratégie peut être définie à plusieurs portées, de la plus prioritaire à la moins prioritaire : par stratégie de groupe pour la machine (<code>MachinePolicy</code>) ou l'utilisateur (<code>UserPolicy</code>), pour le seul processus en cours (<code>Process</code>), pour l'utilisateur (<code>CurrentUser</code>), pour la machine (<code>LocalMachine</code>). En entreprise, on la fixe par GPO (voir m10-c05), généralement à <code>RemoteSigned</code> ou à <code>AllSigned</code>. Un script est considéré comme « distant » quand Windows lui a attaché la marque de provenance Internet (<em>Mark of the Web</em>), par exemple après un téléchargement dans le navigateur ou l'extraction d'une archive reçue par courrier électronique ; <code>Unblock-File</code> retire cette marque après vérification du contenu. Sous Linux et macOS, PowerShell 7 ne met pas en œuvre ce mécanisme.</p>

<h3>Ce qu'elle n'est pas</h3>
<div class="callout warn"><strong>La stratégie d'exécution n'est pas une barrière de sécurité</strong><p>Microsoft le précise lui-même : la stratégie d'exécution est un garde-fou contre l'exécution <em>involontaire</em> d'un script, pas une protection contre un utilisateur ou un attaquant déterminé. N'importe qui peut la contourner sans aucun droit particulier : en lançant <code>powershell.exe -ExecutionPolicy Bypass -File script.ps1</code> (ce paramètre est sans effet si la stratégie est imposée par GPO), ou plus simplement en collant le contenu du script dans la console, où les commandes interactives restent toujours autorisées. Les vrais mécanismes de protection sont ailleurs : le contrôle des applications (AppLocker, App Control for Business), le mode de langage contraint, la journalisation des blocs de script et l'interface d'analyse antimalware (AMSI). Ils relèvent du durcissement des postes, traité au chapitre m13-c02.</p></div>

<div class="callout cas"><strong>Cas réel</strong><p>Dans un cabinet d'architectes, un prestataire avait réglé la stratégie d'exécution sur <code>Unrestricted</code> sur tous les postes, « pour que les scripts de connexion fonctionnent ». Lors d'un audit, l'auditeur fait remarquer que ce réglage n'avait de toute façon aucune valeur de sécurité, mais qu'il révélait surtout l'absence des vraies protections : aucune journalisation PowerShell, aucun contrôle des applications. Le cabinet a rétabli <code>RemoteSigned</code> par GPO (ce qui suffisait aux scripts de connexion, stockés sur le partage du domaine), activé la journalisation des blocs de script vers la supervision et engagé un projet de contrôle des applications. Retenez l'ordre des priorités : la stratégie d'exécution évite les erreurs, la journalisation et le contrôle des applications arrêtent les attaquants.</p></div>

<h2>10. Quelques commandes utiles au quotidien</h2>
<p>Pour terminer, voici une sélection de commandes d'administration courantes, qui combinent tout ce qui précède. Elles serviront de matière première aux scripts du chapitre m04-c04.</p>
<pre><code class="lang-powershell"># Services automatiques arrêtés (à vérifier après un redémarrage)
Get-Service | Where-Object { $_.StartType -eq 'Automatic' -and $_.Status -ne 'Running' } |
    Select-Object Name, DisplayName

# Espace libre des disques locaux, en Go
Get-CimInstance Win32_LogicalDisk -Filter "DriveType=3" |
    Select-Object DeviceID,
        @{ Name = 'Taille (Go)'; Expression = { [math]::Round($_.Size / 1GB, 1) } },
        @{ Name = 'Libre (Go)';  Expression = { [math]::Round($_.FreeSpace / 1GB, 1) } }

# Configuration IP et test d'un port
Get-NetIPConfiguration
Test-NetConnection -ComputerName SRV-FIC01 -Port 445

# Les 10 fichiers les plus volumineux d'un profil
Get-ChildItem C:&#92;Users&#92;j.martin -Recurse -File -ErrorAction SilentlyContinue |
    Sort-Object Length -Descending | Select-Object -First 10 FullName,
        @{ Name = 'Mo'; Expression = { [math]::Round($_.Length / 1MB) } }

# Rechercher du texte dans des fichiers (équivalent de grep)
Select-String -Path C:&#92;Logs&#92;*.log -Pattern 'erreur' -SimpleMatch</code></pre>
<p>Lorsqu'une commande s'étend sur plusieurs lignes, la coupure se fait après un caractère <code>|</code> ou une virgule : PowerShell comprend alors que la commande continue. L'accent grave <code>&#96;</code> placé en fin de ligne permet aussi la continuation, mais il est fragile (une espace invisible après lui casse la commande) : préférez couper après un pipe. L'accent grave est par ailleurs le caractère d'échappement de PowerShell, l'équivalent de la barre oblique inverse de Bash : <code>"&#96;n"</code> représente un saut de ligne et <code>"&#96;t"</code> une tabulation.</p>
<p>Notez enfin <code>-ErrorAction SilentlyContinue</code> dans l'avant-dernier exemple : il masque les erreurs d'accès aux dossiers protégés, comme <code>2&gt;/dev/null</code> en Bash. La gestion des erreurs, beaucoup plus fine en PowerShell, est étudiée au chapitre m04-c04.</p>

<h2>Conclusion</h2>
<p>PowerShell repose sur une idée simple et puissante : des cmdlets au nommage régulier qui échangent des objets. Une fois acquis les trois réflexes <code>Get-Command</code>, <code>Get-Help -Examples</code> et <code>Get-Member</code>, vous pouvez découvrir seul n'importe quel module. Retenez la chaîne type du pipeline : une cmdlet source, filtrée à gauche, puis <code>Where-Object</code>, <code>Select-Object</code> et <code>Sort-Object</code>, et enfin un affichage (<code>Format-Table</code>) ou un export (<code>Export-Csv</code>), jamais les deux. Retenez aussi que la stratégie d'exécution évite les erreurs mais ne protège pas d'un attaquant. Le chapitre m04-c04 passe à l'écriture de scripts PowerShell complets pour automatiser l'administration du parc de Transports Durand.</p>
`,
  resume: [
    "Windows PowerShell 5.1 (powershell.exe) est intégré à Windows et figé ; PowerShell 7 (pwsh.exe) est multiplateforme, s'installe à part et évolue ; $PSVersionTable indique la version.",
    "Les cmdlets suivent la forme Verbe-Nom au singulier (Get-Service, Restart-Computer) avec une liste de verbes approuvés (Get-Verb).",
    "Get-Command trouve une commande, Get-Help -Examples montre comment l'utiliser, Get-Member révèle les propriétés et méthodes des objets produits.",
    "Le pipeline PowerShell transporte des objets dotés de propriétés et de méthodes, et non du texte ; l'affichage n'est qu'une mise en forme finale.",
    "Where-Object filtre ($_ désigne l'objet courant), Select-Object choisit des propriétés (y compris calculées), Sort-Object trie, Measure-Object et Group-Object comptent, ForEach-Object agit sur chaque objet.",
    "Les comparaisons s'écrivent -eq, -ne, -gt, -lt, -like, -match ; elles sont insensibles à la casse ; > est une redirection, pas une comparaison.",
    "Filtrer à gauche (paramètres -Filter, -Name de la cmdlet source), formater à droite ; Format-Table et Format-List ne se placent jamais avant un export.",
    "Export-Csv avec -Delimiter ';' -NoTypeInformation -Encoding UTF8 (utf8BOM sous PowerShell 7) produit un fichier lisible par Excel en français ; l'encodage par défaut diffère entre 5.1 et 7.",
    "Les alias (ls, cat, ?, %) sont pratiques en console mais à proscrire dans les scripts ; curl et wget sont des alias de Invoke-WebRequest en 5.1 seulement.",
    "Les fournisseurs exposent registre (HKLM:, HKCU:), variables d'environnement (Env:) et certificats (Cert:) comme des lecteurs ; Get-PSDrive les liste.",
    "La stratégie d'exécution (Restricted par défaut sur les postes, RemoteSigned sur les serveurs) évite l'exécution involontaire de scripts mais n'est pas une barrière de sécurité : elle se contourne sans droits particuliers."
  ],
  glossaire: [
    { terme: "Cmdlet", definition: "Commande native de PowerShell, nommée selon la forme Verbe-Nom, qui reçoit et produit des objets .NET." },
    { terme: "Windows PowerShell 5.1", definition: "Version de PowerShell intégrée à Windows, basée sur le .NET Framework, qui ne reçoit plus que des correctifs ; exécutable powershell.exe." },
    { terme: "PowerShell 7", definition: "Version moderne, open source et multiplateforme de PowerShell, basée sur .NET ; exécutable pwsh.exe." },
    { terme: "Objet", definition: "Structure de données qui regroupe des propriétés (valeurs nommées et typées) et des méthodes (actions)." },
    { terme: "Propriété", definition: "Valeur nommée d'un objet, comme Status ou Name pour un service, accessible avec la notation objet.Propriété." },
    { terme: "Méthode", definition: "Action qu'un objet sait réaliser, appelée avec des parenthèses, comme Stop() pour un service ou AddDays() pour une date." },
    { terme: "Pipeline", definition: "Chaîne de commandes reliées par |, où chaque objet produit par une commande est transmis à la suivante." },
    { terme: "$_ ($PSItem)", definition: "Variable automatique qui désigne l'objet en cours de traitement dans un bloc de script de Where-Object ou ForEach-Object." },
    { terme: "Propriété calculée", definition: "Table de hachage @{ Name = ...; Expression = { ... } } passée à Select-Object pour créer une colonne à partir d'un calcul." },
    { terme: "Alias", definition: "Nom court qui pointe vers une cmdlet (ls pour Get-ChildItem) ; pratique en console, déconseillé dans les scripts." },
    { terme: "Fournisseur (provider)", definition: "Composant qui présente une source de données (registre, certificats, variables d'environnement) sous forme de lecteur navigable." },
    { terme: "Stratégie d'exécution", definition: "Réglage (Restricted, RemoteSigned, AllSigned, Unrestricted, Bypass) qui détermine quels scripts PowerShell peuvent être lancés ; ce n'est pas une barrière de sécurité." },
    { terme: "Mark of the Web", definition: "Marque attachée par Windows aux fichiers provenant d'Internet, utilisée par la stratégie RemoteSigned ; Unblock-File la retire." },
    { terme: "-WhatIf", definition: "Paramètre commun qui décrit l'effet d'une commande de modification sans l'exécuter." }
  ],
  videos: [
    { type: "chaine", titre: "IT-Connect", detail: "Nombreux tutoriels en français sur PowerShell appliqué à l'administration Windows ; rechercher les cours d'initiation à PowerShell." },
    { type: "recherche", titre: "PowerShell débutant cmdlet pipeline objet tutoriel français", detail: "Comprendre la logique objet du pipeline avec des démonstrations." },
    { type: "recherche", titre: "PowerShell 7 vs Windows PowerShell 5.1 différences", detail: "Les différences pratiques entre les deux branches et la cohabitation sur un même poste." },
    { type: "recherche", titre: "PowerShell Where-Object Select-Object Sort-Object exemples", detail: "Exemples de filtrage, de sélection et de tri sur des services, processus et fichiers." },
    { type: "recherche", titre: "PowerShell execution policy explication RemoteSigned", detail: "Comprendre la stratégie d'exécution, ses portées et ses limites." }
  ]
});

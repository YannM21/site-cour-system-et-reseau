COURSE.registerExos({
  id: "m04-c03",
  exercices: [
    {
      titre: "Trouver seul la bonne cmdlet",
      niveau: 1,
      enonce: `
<p>Vous êtes sur SRV-FIC01 (Windows Server 2025), sans accès à Internet. Pour chaque besoin, indiquez <strong>la commande de recherche</strong> que vous taperiez (<code>Get-Command</code>, <code>Get-Help</code>, <code>Get-Member</code>, <code>Get-Alias</code> ou <code>$PSVersionTable</code>), puis la cmdlet ou la réponse que vous vous attendez à trouver.</p>
<ol>
  <li>Quelles cmdlets permettent de gérer le pare-feu Windows ?</li>
  <li>Comment redémarrer le service <code>Spooler</code> ? Devinez le nom de la cmdlet avant de vérifier.</li>
  <li>Comment lister les groupes locaux du serveur ? Devinez aussi.</li>
  <li>Voir des exemples d'utilisation de <code>Test-NetConnection</code>.</li>
  <li>Quelles propriétés possède un objet renvoyé par <code>Get-Process</code> ? Laquelle donne la mémoire utilisée ?</li>
  <li>Un collègue utilise <code>gci</code> et <code>%</code> dans ses commandes : de quelles cmdlets s'agit-il ?</li>
  <li>La console ouverte est-elle Windows PowerShell 5.1 ou PowerShell 7 ?</li>
</ol>`,
      correction: `
<pre><code class="lang-powershell">Get-Command *firewall*                     # 1. New-NetFirewallRule, Get-NetFirewallRule, Set-NetFirewallProfile...
Get-Command -Verb Restart -Noun Service    # 2. Restart-Service
Get-Command -Noun LocalGroup*              # 3. Get-LocalGroup, Get-LocalGroupMember, Add-LocalGroupMember...
Get-Help Test-NetConnection -Examples      # 4. exemples prêts à adapter
Get-Process | Get-Member -MemberType Property   # 5. WorkingSet64 (octets), CPU, Id, StartTime...
Get-Alias gci, %                           # 6. Get-ChildItem et ForEach-Object
$PSVersionTable.PSEdition                  # 7. Desktop = 5.1, Core = 7</code></pre>
<ul>
  <li><strong>Les devinettes (2 et 3)</strong> exploitent la grammaire Verbe-Nom : le verbe de l'action (<code>Restart</code>, <code>Get</code>) suivi du nom au singulier de l'objet (<code>Service</code>, <code>LocalGroup</code>). On devine juste dans la grande majorité des cas, et <code>Get-Command</code> confirme.</li>
  <li><strong>Get-Help -Examples</strong> (4) est la forme la plus utile au quotidien. Si l'aide paraît squelettique, exécutez une fois <code>Update-Help -UICulture en-US</code> dans une console administrateur ; sur un serveur sans Internet, l'aide peut être copiée depuis une autre machine avec <code>Save-Help</code>.</li>
  <li><strong>Get-Member</strong> (5) révèle le type (<code>System.Diagnostics.Process</code>) et toutes les propriétés, alors que l'affichage par défaut de <code>Get-Process</code> n'en montre que quelques-unes. <code>WorkingSet64</code> est la mémoire physique utilisée, en octets.</li>
  <li><strong>Get-Alias</strong> (6) lève l'ambiguïté des alias, à remplacer par les noms complets dans un script.</li>
  <li><strong>$PSVersionTable</strong> (7) : <code>PSEdition</code> vaut <code>Desktop</code> pour Windows PowerShell 5.1 et <code>Core</code> pour PowerShell 7 ; <code>PSVersion</code> donne le numéro exact. Le titre de la fenêtre ou l'exécutable (<code>powershell.exe</code> ou <code>pwsh.exe</code>) le montrent aussi.</li>
</ul>
<p><strong>Erreurs fréquentes</strong> : chercher sur Internet avant d'avoir essayé <code>Get-Command</code> ; écrire les noms au pluriel (<code>Get-Services</code> n'existe pas) ; lire l'affichage par défaut d'une cmdlet comme s'il contenait toutes les propriétés de l'objet.</p>`
    },
    {
      titre: "Traduire des réflexes Bash en pipeline d'objets",
      niveau: 1,
      enonce: `
<p>Un technicien habitué à Linux arrive sur le parc Windows de Transports Durand. Pour chaque commande Bash, écrivez l'équivalent PowerShell qui raisonne en <strong>objets et propriétés</strong>, et non en découpage de texte.</p>
<table>
  <thead><tr><th>N°</th><th>Bash</th><th>Intention</th></tr></thead>
  <tbody>
    <tr><td>1</td><td><code>ps aux | wc -l</code></td><td>Nombre de processus</td></tr>
    <tr><td>2</td><td><code>... | sort | uniq -c</code></td><td>Nombre de services par état (en cours, arrêté)</td></tr>
    <tr><td>3</td><td><code>grep -i erreur /var/log/*.log</code></td><td>Lignes contenant « erreur » dans les journaux de <code>C:&#92;Logs</code></td></tr>
    <tr><td>4</td><td><code>... | sort -rn | head -n 5</code></td><td>Les 5 processus qui consomment le plus de mémoire</td></tr>
    <tr><td>5</td><td><code>cut -d ':' -f 1 /etc/passwd</code></td><td>Les seuls noms des comptes locaux, sans en-tête</td></tr>
    <tr><td>6</td><td><code>find / -name "*.conf" 2&gt;/dev/null</code></td><td>Les fichiers <code>.conf</code> sous <code>C:&#92;ProgramData</code>, sans afficher les erreurs d'accès</td></tr>
    <tr><td>7</td><td><code>echo "$PATH" | tr ':' '&#92;n'</code></td><td>Un répertoire du PATH par ligne</td></tr>
  </tbody>
</table>`,
      correction: `
<pre><code class="lang-powershell">(Get-Process).Count                                                  # 1
Get-Service | Group-Object Status | Select-Object Name, Count        # 2
Select-String -Path C:&#92;Logs&#92;*.log -Pattern 'erreur' -SimpleMatch     # 3
Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 5 Name, Id, WorkingSet64   # 4
Get-LocalUser | Select-Object -ExpandProperty Name                   # 5
Get-ChildItem -Path C:&#92;ProgramData -Filter *.conf -Recurse -File -ErrorAction SilentlyContinue   # 6
$env:PATH -split ';'                                                 # 7</code></pre>
<pre class="terminal">PS C:&#92;&gt; Get-Service | Group-Object Status | Select-Object Name, Count

Name    Count
----    -----
Stopped   112
Running   104</pre>
<ul>
  <li><strong>1.</strong> Le résultat de <code>Get-Process</code> est un tableau d'objets ; sa propriété <code>Count</code> donne le nombre d'éléments. <code>Get-Process | Measure-Object</code> donne le même nombre. Aucune ligne d'en-tête à retrancher, contrairement à <code>ps aux | wc -l</code>.</li>
  <li><strong>2.</strong> <code>Group-Object</code> regroupe et compte en une seule étape, sans tri préalable : il remplace le couple <code>sort | uniq -c</code>.</li>
  <li><strong>3.</strong> <code>Select-String</code> est l'équivalent de <code>grep</code> ; il est insensible à la casse par défaut (<code>-CaseSensitive</code> pour l'inverse). <code>-SimpleMatch</code> traite le motif comme du texte littéral et non comme une expression régulière.</li>
  <li><strong>4.</strong> On trie sur une <strong>propriété nommée</strong>, numérique par nature : pas besoin de préciser un tri numérique comme <code>sort -n</code>, ni de savoir dans quelle colonne se trouve la mémoire.</li>
  <li><strong>5.</strong> <code>-ExpandProperty</code> renvoie des chaînes brutes, sans en-tête : c'est l'équivalent exact de <code>cut</code>. <code>Select-Object Name</code> renverrait des objets ayant une seule propriété.</li>
  <li><strong>6.</strong> <code>-Filter</code> est appliqué par le fournisseur de fichiers (filtrer à gauche) ; <code>-ErrorAction SilentlyContinue</code> joue le rôle de <code>2&gt;/dev/null</code>.</li>
  <li><strong>7.</strong> Sous Windows, le séparateur du <code>PATH</code> est le point-virgule ; l'opérateur <code>-split</code> découpe une chaîne en tableau.</li>
</ul>
<p><strong>Erreurs fréquentes</strong> : tenter de découper la sortie affichée avec des positions de colonnes ; utiliser <code>Select-Object Name</code> quand une commande suivante attend des chaînes ; écrire <code>Sort-Object WorkingSet64</code> sans <code>-Descending</code>, ce qui donne les processus les <em>moins</em> gourmands.</p>`
    },
    {
      titre: "Diagnostiquer les commandes d'un collègue",
      niveau: 2,
      enonce: `
<p>Un technicien a travaillé dans une console Windows PowerShell 5.1 sur SRV-FIC01. Aucune commande ne donne le résultat voulu. Voici son terminal, avec ses intentions en commentaire :</p>
<pre class="terminal">PS C:&#92;Partages&gt; # 1. Fichiers de plus de 1 Go
PS C:&#92;Partages&gt; Get-ChildItem -Recurse -File | Where-Object { $_.Length &gt; 1GB }
PS C:&#92;Partages&gt; Get-ChildItem -Filter 1073741824 | Select-Object Name, Length

Name       Length
----       ------
1073741824 48211

PS C:&#92;Partages&gt; # 2. Services en cours d'exécution
PS C:&#92;Partages&gt; Get-Service | Where-Object Status = 'Running'
Where-Object : Impossible de trouver un paramètre positionnel acceptant l'argument « Running ».

PS C:&#92;Partages&gt; # 3. Les 5 processus les plus gourmands en processeur
PS C:&#92;Partages&gt; Get-Process | Sort-Object CPU | Select-Object -First 5 Name, CPU
(cinq processus affichant 0 ou aucune valeur dans la colonne CPU)

PS C:&#92;Partages&gt; # 4. Comptes locaux actifs, à partir de l'export d'hier
PS C:&#92;Partages&gt; Import-Csv C:&#92;Rapports&#92;comptes-locaux.csv -Delimiter ';' | Where-Object Enabled
(tous les comptes s'affichent, y compris Invité et DefaultAccount, désactivés)

PS C:&#92;Partages&gt; # 5. Services arrêtés, présentés en tableau
PS C:&#92;Partages&gt; Get-Service | Format-Table Name, Status | Where-Object Status -eq 'Stopped'
PS C:&#92;Partages&gt; # 6. Contenu détaillé de C:&#92;Scripts
PS C:&#92;Partages&gt; ls -la C:&#92;Scripts
Get-ChildItem : Impossible de trouver un paramètre correspondant au nom « la ».

PS C:&#92;Partages&gt; # 7. Export des services pour Excel
PS C:&#92;Partages&gt; Get-Service | Select-Object Name, DisplayName, Status | Export-Csv C:&#92;Rapports&#92;services.csv
(dans Excel : une seule colonne, une première ligne #TYPE, accents illisibles)</pre>
<p>Pour chacune des sept commandes, expliquez la cause et écrivez la commande correcte. Pour la commande 1, précisez aussi quel effet de bord elle a eu.</p>`,
      correction: `
<ol>
  <li><strong><code>$_.Length &gt; 1GB</code></strong> : <code>&gt;</code> n'est pas une comparaison mais une redirection. Pour chaque fichier, PowerShell a écrit sa taille dans un fichier dont le nom est la valeur de <code>1GB</code> en octets, <code>1073741824</code>, créé <strong>dans le partage</strong> <code>C:&#92;Partages</code> (effet de bord à nettoyer). Le bloc ne renvoyant rien, aucun fichier n'est sélectionné. Correction :
<pre><code class="lang-powershell">Get-ChildItem -Recurse -File | Where-Object { $_.Length -gt 1GB }</code></pre></li>
  <li><strong><code>Where-Object Status = 'Running'</code></strong> : <code>=</code> est l'affectation, pas un opérateur de comparaison ; la syntaxe simplifiée attend un paramètre d'opérateur comme <code>-eq</code>. Correction : <code>Get-Service | Where-Object Status -eq 'Running'</code>.</li>
  <li><strong><code>Sort-Object CPU</code></strong> trie par ordre croissant : les premiers sont les moins gourmands. Correction : <code>Get-Process | Sort-Object CPU -Descending | Select-Object -First 5 Name, CPU</code>.</li>
  <li><strong>Import-Csv</strong> ne produit que du texte : <code>Enabled</code> vaut la chaîne <code>'True'</code> ou <code>'False'</code>. Or une chaîne non vide, même <code>'False'</code>, est évaluée comme vraie : tous les comptes passent le filtre. Correction : <code>Import-Csv C:&#92;Rapports&#92;comptes-locaux.csv -Delimiter ';' | Where-Object Enabled -eq 'True'</code>.</li>
  <li><strong>Format-Table avant Where-Object</strong> : après <code>Format-Table</code>, les objets sont devenus des instructions d'affichage sans propriété <code>Status</code> ; le filtre ne trouve rien. Le formatage se place toujours en dernier : <code>Get-Service | Where-Object Status -eq 'Stopped' | Format-Table Name, Status</code>.</li>
  <li><strong><code>ls -la</code></strong> : <code>ls</code> est un alias de <code>Get-ChildItem</code>, qui n'a pas d'option <code>-la</code>. Les alias imitent le nom, pas le comportement. Correction : <code>Get-ChildItem -Path C:&#92;Scripts -Force</code> (<code>-Force</code> affiche aussi les fichiers cachés), éventuellement suivi de <code>| Format-List</code> pour le détail.</li>
  <li><strong>Export-Csv</strong> sous 5.1 : sans <code>-NoTypeInformation</code>, une ligne <code>#TYPE</code> est écrite ; le séparateur par défaut est la virgule, alors qu'Excel en français attend un point-virgule ; l'encodage par défaut n'est pas reconnu correctement par Excel. Correction :
<pre><code class="lang-powershell">Get-Service | Select-Object Name, DisplayName, Status |
    Export-Csv -Path C:&#92;Rapports&#92;services.csv -Delimiter ';' -NoTypeInformation -Encoding UTF8</code></pre>
  Sous PowerShell 7, on écrirait <code>-Encoding utf8BOM</code> pour qu'Excel reconnaisse les accents.</li>
</ol>
<p><strong>Méthode</strong> : quand un filtre ne renvoie rien, vérifiez trois choses dans l'ordre : l'opérateur (un tiret : <code>-eq</code>, <code>-gt</code>), le type de la propriété (<code>Get-Member</code>) et la position des <code>Format-*</code>.</p>`
    },
    {
      titre: "Inventorier un serveur en une série de pipelines",
      niveau: 2,
      enonce: `
<p>Avant une intervention de maintenance sur SRV-FIC01, le responsable informatique veut un état rapide du serveur. Écrivez une commande PowerShell (éventuellement sur plusieurs lignes, coupées après un <code>|</code>) pour chacune des demandes :</p>
<ol>
  <li>Les services à démarrage automatique qui ne sont pas en cours d'exécution (nom et nom complet).</li>
  <li>Pour chaque disque local : lettre, taille totale et espace libre en Go (une décimale), et pourcentage libre (entier).</li>
  <li>Les 5 processus qui occupent le plus de mémoire, avec la mémoire en Mo (entier).</li>
  <li>Le nombre de comptes locaux actifs.</li>
  <li>Les 10 plus gros fichiers de <code>D:&#92;Partages</code> (chemin complet et taille en Mo), sans afficher les erreurs d'accès.</li>
  <li>L'export de la liste des comptes locaux (nom, actif, dernière connexion) dans <code>C:&#92;Rapports&#92;comptes-locaux.csv</code>, lisible par Excel en français, depuis Windows PowerShell 5.1.</li>
</ol>`,
      correction: `
<pre><code class="lang-powershell"># 1. Services automatiques arrêtés
Get-Service | Where-Object { $_.StartType -eq 'Automatic' -and $_.Status -ne 'Running' } |
    Select-Object Name, DisplayName

# 2. Disques locaux
Get-CimInstance -ClassName Win32_LogicalDisk -Filter 'DriveType=3' |
    Select-Object DeviceID,
        @{ Name = 'Taille (Go)'; Expression = { [math]::Round($_.Size / 1GB, 1) } },
        @{ Name = 'Libre (Go)';  Expression = { [math]::Round($_.FreeSpace / 1GB, 1) } },
        @{ Name = 'Libre (%)';   Expression = { [math]::Round($_.FreeSpace / $_.Size * 100) } }

# 3. Processus les plus gourmands en mémoire
Get-Process | Sort-Object WorkingSet64 -Descending |
    Select-Object -First 5 Name, Id, @{ Name = 'Mémoire (Mo)'; Expression = { [math]::Round($_.WorkingSet64 / 1MB) } }

# 4. Comptes locaux actifs
(Get-LocalUser | Where-Object Enabled).Count

# 5. Les 10 plus gros fichiers d'un partage
Get-ChildItem -Path D:&#92;Partages -Recurse -File -ErrorAction SilentlyContinue |
    Sort-Object Length -Descending |
    Select-Object -First 10 FullName, @{ Name = 'Mo'; Expression = { [math]::Round($_.Length / 1MB) } }

# 6. Export pour Excel (Windows PowerShell 5.1)
Get-LocalUser | Select-Object Name, Enabled, LastLogon |
    Export-Csv -Path C:&#92;Rapports&#92;comptes-locaux.csv -Delimiter ';' -NoTypeInformation -Encoding UTF8</code></pre>
<pre class="terminal">DeviceID Taille (Go) Libre (Go) Libre (%)
-------- ----------- ---------- ---------
C:             126,4       71,9        57
D:             499,9       58,2        12</pre>
<ul>
  <li><strong>1.</strong> Le bloc de script combine deux conditions avec <code>-and</code> ; <code>-ne 'Running'</code> attrape aussi les états transitoires (<code>StartPending</code>). Certains services automatiques s'arrêtent normalement après leur travail : la liste est un point de départ d'analyse, pas une liste de pannes.</li>
  <li><strong>2.</strong> <code>-Filter 'DriveType=3'</code> (disques locaux) est appliqué à la source par WMI. Les propriétés calculées convertissent les octets avec les suffixes <code>1GB</code> et arrondissent avec <code>[math]::Round</code>. L'affichage utilise la virgule décimale parce que la langue du système est le français.</li>
  <li><strong>3.</strong> On trie d'abord sur la valeur brute en octets, on garde les cinq premiers, puis on calcule la colonne en Mo : trier sur la colonne calculée fonctionnerait aussi, mais le calcul serait fait pour tous les processus.</li>
  <li><strong>4.</strong> La syntaxe simplifiée <code>Where-Object Enabled</code> teste la vérité d'une propriété booléenne ; les parenthèses permettent de lire <code>Count</code> sur le résultat.</li>
  <li><strong>5.</strong> <code>-ErrorAction SilentlyContinue</code> masque les dossiers inaccessibles (corbeille, dossiers d'autres utilisateurs). <code>Select-Object -First 10</code> accepte en plus une liste de propriétés.</li>
  <li><strong>6.</strong> <code>Select-Object</code> avant l'export (jamais <code>Format-Table</code>), séparateur point-virgule pour Excel en français, <code>-NoTypeInformation</code> pour supprimer la ligne <code>#TYPE</code> de la version 5.1, et <code>UTF8</code> qui ajoute en 5.1 la marque d'ordre d'octets indispensable aux accents. Le dossier <code>C:&#92;Rapports</code> doit exister.</li>
</ul>
<p><strong>Erreurs fréquentes</strong> : oublier <code>-Descending</code> ; utiliser <code>&gt;</code> au lieu de <code>-gt</code> dans un filtre ; placer <code>Format-Table</code> avant <code>Export-Csv</code> ; diviser par 1000 au lieu d'utiliser <code>1GB</code> (1 073 741 824 octets).</p>`
    },
    {
      titre: "Écrire un script de rapport de poste et le faire accepter par la stratégie d'exécution",
      niveau: 3,
      enonce: `
<p>Le responsable informatique de Transports Durand souhaite disposer, sur chaque serveur et poste, d'un rapport d'état produit d'une seule commande. Écrivez le script <code>C:&#92;Scripts&#92;rapport-poste.ps1</code>, destiné à Windows PowerShell 5.1, qui crée dans <code>C:&#92;Rapports</code> (dossier à créer s'il n'existe pas) trois fichiers dont le nom contient le nom de la machine et la date du jour :</p>
<ol>
  <li><code>disques-NOM-AAAA-MM-JJ.csv</code> : lettre, taille et espace libre en Go, pourcentage libre, lisible par Excel en français ;</li>
  <li><code>services-NOM-AAAA-MM-JJ.html</code> : les services automatiques arrêtés, triés par nom, dans une page HTML titrée ;</li>
  <li><code>systeme-NOM-AAAA-MM-JJ.json</code> : nom de la machine, système, version, build, date du dernier démarrage (texte lisible), mémoire totale et libre en Go.</li>
</ol>
<p>Le script se termine par la liste des fichiers produits. N'utilisez que les notions du chapitre : cmdlets, pipeline, propriétés calculées, exports, variables simples ; pas de condition ni de fonction.</p>
<p>Ensuite, sur un poste Windows 11 neuf, l'exécution échoue avec le message « l'exécution de scripts est désactivée sur ce système ». Indiquez comment la rendre possible pour votre compte seulement, puis ce qu'il faut faire si le script a été reçu en pièce jointe d'un courrier électronique. Enfin, expliquez pourquoi ce réglage ne protège pas le poste contre un attaquant.</p>`,
      correction: `
<pre><code class="lang-powershell"># rapport-poste.ps1 : rapport d'état d'un poste ou d'un serveur Windows
# Produit dans C:&#92;Rapports trois fichiers datés : disques (CSV), services arrêtés (HTML), système (JSON)
# Écrit pour Windows PowerShell 5.1 ; sous PowerShell 7, remplacer UTF8 par utf8BOM pour le CSV

$dossier = 'C:&#92;Rapports'
$suffixe = '{0}-{1:yyyy-MM-dd}' -f $env:COMPUTERNAME, (Get-Date)
New-Item -ItemType Directory -Path $dossier -Force | Out-Null

# 1. Espace des disques locaux (DriveType=3), en Go et en pourcentage libre
Get-CimInstance -ClassName Win32_LogicalDisk -Filter 'DriveType=3' |
    Select-Object DeviceID,
        @{ Name = 'TailleGo'; Expression = { [math]::Round($_.Size / 1GB, 1) } },
        @{ Name = 'LibreGo';  Expression = { [math]::Round($_.FreeSpace / 1GB, 1) } },
        @{ Name = 'LibrePct'; Expression = { [math]::Round($_.FreeSpace / $_.Size * 100) } } |
    Export-Csv -Path "$dossier&#92;disques-$suffixe.csv" -Delimiter ';' -NoTypeInformation -Encoding UTF8

# 2. Services à démarrage automatique qui ne tournent pas, en page HTML
Get-Service |
    Where-Object { $_.StartType -eq 'Automatic' -and $_.Status -ne 'Running' } |
    Sort-Object Name |
    Select-Object Name, DisplayName, Status |
    ConvertTo-Html -Title "Services arrêtés sur $env:COMPUTERNAME" |
    Out-File -FilePath "$dossier&#92;services-$suffixe.html" -Encoding utf8

# 3. Fiche système au format JSON
Get-CimInstance -ClassName Win32_OperatingSystem |
    Select-Object CSName, Caption, Version, BuildNumber,
        @{ Name = 'DernierDemarrage'; Expression = { $_.LastBootUpTime.ToString('yyyy-MM-dd HH:mm') } },
        @{ Name = 'MemoireTotaleGo';  Expression = { [math]::Round($_.TotalVisibleMemorySize / 1MB, 1) } },
        @{ Name = 'MemoireLibreGo';   Expression = { [math]::Round($_.FreePhysicalMemory / 1MB, 1) } } |
    ConvertTo-Json |
    Out-File -FilePath "$dossier&#92;systeme-$suffixe.json" -Encoding utf8

Get-ChildItem -Path $dossier -Filter "*$suffixe*" | Select-Object Name, Length</code></pre>
<p>Exécution et contenu du fichier JSON produit sur un poste de test :</p>
<pre class="terminal">PS C:&#92;&gt; C:&#92;Scripts&#92;rapport-poste.ps1

Name                                Length
----                                ------
disques-PC-SIE-012-2026-11-14.csv      100
services-PC-SIE-012-2026-11-14.html   1264
systeme-PC-SIE-012-2026-11-14.json     252

PS C:&#92;&gt; Get-Content C:&#92;Rapports&#92;systeme-PC-SIE-012-2026-11-14.json
{
    "CSName":  "PC-SIE-012",
    "Caption":  "Microsoft Windows 11 Professionnel",
    "Version":  "10.0.26100",
    "BuildNumber":  "26100",
    "DernierDemarrage":  "2026-11-14 07:52",
    "MemoireTotaleGo":  15.7,
    "MemoireLibreGo":  8.4
}</pre>
<p><strong>Points clés :</strong></p>
<ul>
  <li><strong><code>$suffixe</code></strong> est construit une seule fois avec l'opérateur <code>-f</code> : <code>{1:yyyy-MM-dd}</code> formate la date. Les trois noms de fichiers sont ainsi cohérents, même si le script s'exécute à minuit.</li>
  <li><strong><code>New-Item ... -Force</code></strong> crée le dossier, ou ne fait rien s'il existe déjà, sans erreur ; <code>| Out-Null</code> jette l'objet renvoyé pour ne pas polluer l'affichage.</li>
  <li><strong>Les chemins entre guillemets doubles</strong> (<code>"$dossier&#92;disques-$suffixe.csv"</code>) laissent PowerShell remplacer les variables ; ici, il n'y a ni point ni propriété après les noms de variables, donc pas besoin de <code>$( )</code>.</li>
  <li><strong>CSV</strong> : point-virgule, pas de ligne <code>#TYPE</code>, UTF-8 avec marque d'ordre d'octets en 5.1. Les nombres décimaux sont écrits avec la virgule française, ce qu'Excel attend.</li>
  <li><strong>HTML</strong> : <code>ConvertTo-Html</code> produit une page complète à partir des objets ; <code>Select-Object</code> choisit les colonnes. <code>Out-File -Encoding utf8</code> évite l'UTF-16 qu'écrirait la redirection <code>&gt;</code> sous 5.1.</li>
  <li><strong>JSON</strong> : la date est convertie en texte par sa méthode <code>ToString()</code>. Sans cela, Windows PowerShell 5.1 sérialiserait l'objet date sous une forme technique peu lisible. <code>TotalVisibleMemorySize</code> et <code>FreePhysicalMemory</code> sont exprimées en kilo-octets : divisées par <code>1MB</code>, elles donnent des gigaoctets.</li>
</ul>
<p><strong>Autoriser l'exécution</strong> :</p>
<pre><code class="lang-powershell">Get-ExecutionPolicy -List                                              # Restricted sur un poste neuf
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser   # pour son compte, sans droits d'administrateur
Unblock-File -Path C:&#92;Scripts&#92;rapport-poste.ps1                        # seulement après avoir relu le script reçu
C:&#92;Scripts&#92;rapport-poste.ps1</code></pre>
<p>Un script reçu par courrier électronique ou téléchargé porte la marque de provenance Internet (<em>Mark of the Web</em>) : avec <code>RemoteSigned</code>, il reste refusé tant qu'il n'est pas signé. <code>Unblock-File</code> retire cette marque, <strong>après</strong> relecture du contenu. En entreprise, la stratégie est fixée par GPO (voir m10-c05), ce qui rend ce réglage individuel inutile.</p>
<p><strong>Pourquoi ce n'est pas une protection</strong> : la stratégie d'exécution empêche l'exécution <em>involontaire</em> d'un script. N'importe quel utilisateur peut la contourner sans droit particulier, par exemple avec <code>powershell.exe -ExecutionPolicy Bypass -File script.ps1</code> (sauf si la stratégie est imposée par GPO) ou en collant le contenu du script dans la console. Les vraies protections sont le contrôle des applications, la journalisation des blocs de script et AMSI (voir m13-c02).</p>
<p><strong>Erreurs fréquentes</strong> : passer la stratégie en <code>Unrestricted</code> ou <code>Bypass</code> pour la machine entière ; lancer le script par son seul nom <code>rapport-poste.ps1</code> depuis son dossier (il faut <code>.&#92;rapport-poste.ps1</code>) ; oublier que PowerShell 7 écrit l'UTF-8 sans marque d'ordre d'octets.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Quel exécutable lance PowerShell 7 ?", choix: ["powershell.exe", "cmd.exe", "pwsh.exe", "powershell_ise.exe"], bonne: 2, explication: "PowerShell 7 s'installe à part et se lance avec pwsh.exe. powershell.exe est Windows PowerShell 5.1, intégré à Windows ; cmd.exe est l'invite de commandes historique ; powershell_ise.exe est l'ancien éditeur ISE, qui ne prend pas en charge PowerShell 7." },
      { q: "Dans une console, $PSVersionTable.PSEdition affiche Core. Qu'en déduisez-vous ?", choix: ["Il s'agit de PowerShell 7 (basé sur .NET moderne)", "Il s'agit de Windows PowerShell 5.1", "La console est ouverte en administrateur", "La machine est un Windows Server Core"], bonne: 0, explication: "PSEdition vaut Core pour PowerShell 6 et suivants (donc PowerShell 7) et Desktop pour Windows PowerShell 5.1. Cette valeur ne dit rien des droits de la console ni de l'installation de Windows Server (Core ou avec expérience utilisateur)." },
      { q: "Comment connaître toutes les propriétés des objets renvoyés par Get-Service ?", choix: ["Get-Help Get-Service -Full", "Get-Command Get-Service", "Get-Service | Format-Table", "Get-Service | Get-Member"], bonne: 3, explication: "Get-Member affiche le type des objets reçus et la liste de leurs propriétés et méthodes. Get-Help décrit les paramètres de la cmdlet, pas les objets qu'elle produit ; Get-Command indique où se trouve la commande ; Format-Table n'affiche que les propriétés choisies ou celles de l'affichage par défaut." },
      { q: "Vous cherchez rapidement comment utiliser Test-NetConnection pour tester un port. Quelle commande est la plus efficace ?", choix: ["Get-Member Test-NetConnection", "Get-Help Test-NetConnection -Examples", "Get-Command Test-NetConnection -Syntax -Verbose", "Update-Help Test-NetConnection"], bonne: 1, explication: "Get-Help -Examples affiche directement des exemples commentés, souvent proches du besoin. Get-Member s'applique à des objets dans un pipeline, Get-Command -Syntax n'affiche que la syntaxe brute, et Update-Help télécharge l'aide sans l'afficher." },
      { q: "Un collègue tape Get-Process | Where-Object { $_.CPU > 100 }. Aucun processus n'est affiché et un fichier nommé 100 apparaît. Pourquoi ?", choix: ["Aucun processus n'a consommé plus de 100 secondes de processeur", "En PowerShell, > est une redirection ; la comparaison s'écrit -gt", "CPU doit s'écrire en minuscules", "Where-Object n'accepte pas les nombres"], bonne: 1, explication: "> redirige la valeur de $_.CPU vers un fichier nommé 100 ; le bloc ne renvoie rien, donc aucun objet ne passe le filtre. Il faut écrire $_.CPU -gt 100. La casse des propriétés n'a pas d'importance et Where-Object compare parfaitement des nombres. L'apparition du fichier prouve que ce n'est pas un simple résultat vide." },
      { q: "Pour lister les fichiers .log de C:\\Logs, quelle écriture applique le principe « filtrer à gauche » ?", choix: ["Get-ChildItem C:\\Logs | Where-Object Name -like '*.log'", "Get-ChildItem C:\\Logs | Select-Object *.log", "Get-ChildItem C:\\Logs -Filter *.log", "Get-ChildItem C:\\Logs | Format-Table | Where-Object Extension -eq '.log'"], bonne: 2, explication: "-Filter est appliqué par le fournisseur de fichiers lui-même : seuls les fichiers voulus sont transformés en objets. Where-Object donne le même résultat, mais après avoir créé un objet par fichier, ce qui est bien plus lent sur de gros volumes. Select-Object ne filtre pas les noms, et Where-Object après Format-Table ne trouve plus aucune propriété." },
      { q: "Un technicien exporte des comptes avec Get-LocalUser | Format-Table Name, Enabled | Export-Csv comptes.csv. Le fichier contient des colonnes nommées ClassId2e4f... Que s'est-il passé ?", choix: ["Format-Table a transformé les objets en instructions d'affichage, qui ont été exportées ; il faut utiliser Select-Object", "Export-Csv ne fonctionne qu'avec Import-Csv", "Le fichier est corrompu par l'antivirus", "Il manque -Encoding UTF8"], bonne: 0, explication: "Les cmdlets Format-* produisent des objets de mise en forme, sans les propriétés Name et Enabled ; Export-Csv exporte donc ces objets techniques. Select-Object conserve les données. L'encodage influe sur les accents, pas sur le nom des colonnes, et Export-Csv accepte n'importe quel objet." },
      { q: "Sous Windows PowerShell 5.1, un export ouvert dans Excel en français s'affiche sur une seule colonne, avec une ligne #TYPE et des accents illisibles. Quels paramètres ajoutez-vous à Export-Csv ?", choix: ["-Force -Append", "-UseCulture -Depth 3", "-NoClobber -Encoding ASCII", "-Delimiter ';' -NoTypeInformation -Encoding UTF8"], bonne: 3, explication: "Le point-virgule est le séparateur attendu par Excel en français, -NoTypeInformation supprime la ligne #TYPE propre à la version 5.1, et UTF8 ajoute en 5.1 la marque d'ordre d'octets qui permet à Excel de reconnaître les accents. ASCII détruirait les accents, -Depth n'existe pas pour Export-Csv, -Force et -Append ne règlent aucun des trois problèmes." },
      { q: "Le même script d'export est maintenant exécuté sous PowerShell 7 et les accents sont de nouveau illisibles dans Excel. Que modifiez-vous ?", choix: ["Rien, PowerShell 7 ne sait pas écrire d'accents", "Remplacer -Encoding UTF8 par -Encoding utf8BOM", "Ajouter -NoTypeInformation une seconde fois", "Remplacer le point-virgule par une tabulation"], bonne: 1, explication: "PowerShell 7 écrit l'UTF-8 sans marque d'ordre d'octets, y compris avec la valeur UTF8 ; Excel ne détecte alors pas l'encodage. La valeur utf8BOM, propre à PowerShell 7, ajoute cette marque. Le séparateur et la ligne #TYPE ne sont pas en cause, et PowerShell 7 gère parfaitement les accents." },
      { q: "Après $comptes = Import-Csv comptes.csv -Delimiter ';', quel est le type de la propriété Enabled des objets ?", choix: ["Booléen ($true ou $false)", "Entier (0 ou 1)", "Chaîne de caractères ('True' ou 'False')", "Objet LocalUser"], bonne: 2, explication: "Un fichier CSV ne contient que du texte : Import-Csv recrée des objets dont toutes les propriétés sont des chaînes. Un filtre Where-Object Enabled laisserait donc tout passer, car la chaîne 'False' n'est pas vide ; on compare à 'True'. Les objets LocalUser d'origine ne sont pas reconstruits." },
      { q: "Dans Get-Service | Where-Object { $_.Status -eq 'Stopped' }, que représente $_ ?", choix: ["L'objet en cours d'examen dans le pipeline, ici un service", "La dernière erreur rencontrée", "Le résultat complet de Get-Service", "Le nom de la machine"], bonne: 0, explication: "$_ (ou $PSItem) désigne l'objet courant que Where-Object ou ForEach-Object est en train de traiter, un service à la fois. Les erreurs sont dans $Error, l'ensemble des résultats n'est jamais dans $_ et le nom de la machine est dans $env:COMPUTERNAME." },
      { q: "Quelle cmdlet joue le rôle du couple Bash sort | uniq -c ?", choix: ["Sort-Object -Unique", "Measure-Object", "Select-Object -Unique", "Group-Object"], bonne: 3, explication: "Group-Object regroupe les objets par valeur d'une propriété et donne, pour chaque groupe, son nom et son effectif (Count). Sort-Object -Unique et Select-Object -Unique suppriment les doublons sans les compter, et Measure-Object compte ou totalise l'ensemble sans regrouper." },
      { q: "Sur un poste Windows 11 neuf, j.martin lance C:\\Scripts\\inventaire.ps1 et obtient « l'exécution de scripts est désactivée sur ce système ». Quelle action est la plus adaptée pour un usage personnel ?", choix: ["Set-ExecutionPolicy Unrestricted -Scope LocalMachine", "Désactiver l'antivirus", "Set-ExecutionPolicy RemoteSigned -Scope CurrentUser", "Renommer le script en .bat"], bonne: 2, explication: "La stratégie par défaut des postes clients est Restricted. RemoteSigned pour le seul compte courant autorise les scripts locaux, ne demande aucun droit d'administrateur et continue d'exiger une signature pour les scripts téléchargés. Unrestricted pour toute la machine est excessif, l'antivirus n'est pas en cause et un .bat ne peut pas exécuter du code PowerShell tel quel." },
      { q: "Un auditeur affirme que régler la stratégie d'exécution sur AllSigned protège le poste contre un attaquant. Qu'en pensez-vous ?", choix: ["Il a raison : aucun script non signé ne peut plus s'exécuter", "C'est faux : la stratégie d'exécution évite les exécutions involontaires mais se contourne sans droits particuliers", "Il a raison si l'utilisateur n'est pas administrateur", "C'est faux, car AllSigned n'existe pas"], bonne: 1, explication: "Microsoft présente la stratégie d'exécution comme un garde-fou, pas comme une barrière de sécurité : il suffit par exemple de coller le contenu d'un script dans la console, ou d'utiliser -ExecutionPolicy Bypass quand elle n'est pas imposée par GPO. Les protections réelles sont le contrôle des applications, la journalisation et AMSI. AllSigned existe bel et bien." }
    ]
  },
  tp: {
    titre: "Prendre en main PowerShell : objets, pipeline, exports et stratégie d'exécution",
    duree: "2 h",
    objectif: "Identifier et installer les versions de PowerShell, découvrir seul les cmdlets et leurs objets, construire des pipelines de filtrage et de calcul, exporter correctement en CSV, JSON et HTML, explorer les fournisseurs et configurer la stratégie d'exécution.",
    materiel: [
      "Une VM Windows 11 Entreprise en version d'évaluation (4 Go de RAM, 64 Go de disque), nommée par exemple PC-SIE-012 ; l'étape 8 doit être faite sur ce poste client",
      "Optionnel : une VM Windows Server 2025 en version d'évaluation (SRV-FIC01) pour comparer les valeurs par défaut",
      "Un compte membre du groupe local Administrateurs (adm.dupont) et un accès Internet par le réseau NAT de l'hyperviseur pour installer PowerShell 7",
      "Excel, LibreOffice Calc ou un simple éditeur de texte sur l'hôte pour ouvrir les CSV produits"
    ],
    etapes: [
      { titre: "Identifier les versions et installer PowerShell 7", html: `
<p>Ouvrez Windows PowerShell (menu Démarrer, « Windows PowerShell ») et relevez la version :</p>
<pre><code class="lang-powershell">$PSVersionTable.PSVersion
$PSVersionTable.PSEdition</code></pre>
<p>Installez PowerShell 7 depuis une console <strong>non administrateur</strong> (winget demandera l'élévation si nécessaire), puis ouvrez <code>pwsh</code> et comparez :</p>
<pre><code class="lang-powershell">winget install --id Microsoft.PowerShell --source winget
pwsh -NoProfile -Command '$PSVersionTable.PSEdition; $PSVersionTable.PSVersion.ToString()'</code></pre>
<pre class="terminal">Major  Minor  Build  Revision
-----  -----  -----  --------
5      1      26100  4202

Desktop
Core</pre>
<p>La dernière ligne, non reproduite ici, affiche le numéro exact de la version 7 installée (7.x.y), qui dépend de la date d'installation. Sur Windows Server 2025, si <code>winget</code> n'est pas disponible, téléchargez le paquet MSI de PowerShell 7 depuis la page officielle d'installation de PowerShell sur le site Microsoft Learn. Gardez dans la suite <strong>deux consoles</strong> ouvertes : Windows PowerShell 5.1 et PowerShell 7.</p>` },
      { titre: "Trouver une commande et son mode d'emploi", html: `
<pre><code class="lang-powershell">Get-Command -Verb Get -Noun *Disk*
Get-Command *firewall* | Measure-Object
Get-Help Get-Service -Examples
Get-Verb | Measure-Object</code></pre>
<p>Si l'aide n'affiche que la syntaxe, ouvrez une console <strong>administrateur</strong> et exécutez <code>Update-Help -UICulture en-US</code> (quelques minutes), puis relancez <code>Get-Help Get-Service -Examples</code>. Devinez ensuite, sans chercher, le nom des cmdlets qui listent les tâches planifiées, les cartes réseau et les comptes locaux, et vérifiez chaque intuition avec <code>Get-Command</code>.</p>
<pre class="terminal">CommandType     Name                Version    Source
-----------     ----                -------    ------
Function        Get-Disk            2.0.0.0    Storage
Function        Get-PhysicalDisk    2.0.0.0    Storage
Function        Get-VirtualDisk     2.0.0.0    Storage
(extrait)</pre>` },
      { titre: "Explorer les objets avec Get-Member", html: `
<pre><code class="lang-powershell">Get-Service | Get-Member
Get-Service -Name Spooler | Select-Object *
(Get-Service -Name Spooler).Status
(Get-Service -Name Spooler).DisplayName
(Get-Date).AddDays(-30)
(Get-Date).DayOfWeek
"SRV-LNX01".ToLower()
Get-Process | Get-Member -MemberType Property | Measure-Object</code></pre>
<p>Notez le type renvoyé par <code>Get-Service</code> (<code>System.ServiceProcess.ServiceController</code>) et le nombre de propriétés d'un processus, à comparer avec les quelques colonnes affichées par défaut. Relevez une méthode d'un service (<code>Stop</code>, <code>Start</code>) et une méthode d'une date (<code>AddDays</code>).</p>` },
      { titre: "Filtrer, trier, compter", html: `
<pre><code class="lang-powershell">Get-Service | Where-Object Status -eq 'Running' | Measure-Object
Get-Service | Group-Object Status
Get-Service | Where-Object { $_.StartType -eq 'Automatic' -and $_.Status -ne 'Running' } |
    Select-Object Name, DisplayName
Get-Process | Sort-Object WorkingSet64 -Descending |
    Select-Object -First 5 Name, Id, @{ Name = 'Mémoire (Mo)'; Expression = { [math]::Round($_.WorkingSet64 / 1MB) } }
Get-ChildItem -Path C:&#92;Windows -Filter *.log -File | Measure-Object -Property Length -Sum -Maximum</code></pre>
<pre class="terminal">Count Name                      Group
----- ----                      -----
  118 Stopped                   {AarSvc_4f2c1, AJRouter, ALG, AppIDSvc...}
   96 Running                   {Appinfo, AppXSvc, AudioEndpointBuilder...}</pre>
<p>Démontrez ensuite le piège de l'opérateur <code>&gt;</code> dans un dossier de test :</p>
<pre><code class="lang-powershell">New-Item -ItemType Directory -Path C:&#92;TP-m04c03 -Force | Out-Null
Set-Location C:&#92;TP-m04c03
Get-Process | Where-Object { $_.CPU &gt; 100 } | Measure-Object     # Count : 0
Get-ChildItem                                                   # un fichier nommé 100 est apparu
Get-Process | Where-Object { $_.CPU -gt 100 } | Measure-Object  # le vrai résultat</code></pre>` },
      { titre: "Propriétés calculées : l'état des disques", html: `
<pre><code class="lang-powershell">Get-CimInstance -ClassName Win32_LogicalDisk -Filter 'DriveType=3' |
    Select-Object DeviceID,
        @{ Name = 'Taille (Go)'; Expression = { [math]::Round($_.Size / 1GB, 1) } },
        @{ Name = 'Libre (Go)';  Expression = { [math]::Round($_.FreeSpace / 1GB, 1) } },
        @{ Name = 'Libre (%)';   Expression = { [math]::Round($_.FreeSpace / $_.Size * 100) } }
Get-ChildItem -Path C:&#92;Users -Recurse -File -ErrorAction SilentlyContinue |
    Sort-Object Length -Descending |
    Select-Object -First 5 FullName, @{ Name = 'Mo'; Expression = { [math]::Round($_.Length / 1MB) } }</code></pre>
<pre class="terminal">DeviceID Taille (Go) Libre (Go) Libre (%)
-------- ----------- ---------- ---------
C:              63,4       31,2        49</pre>
<p>Vérifiez la cohérence avec l'Explorateur de fichiers (clic droit sur le lecteur, Propriétés). Expliquez pourquoi on divise par <code>1GB</code> et non par 1 000 000 000.</p>` },
      { titre: "Exporter en CSV, JSON et HTML, et comparer les deux versions", html: `
<p>Dans <strong>Windows PowerShell 5.1</strong> :</p>
<pre><code class="lang-powershell">New-Item -ItemType Directory -Path C:&#92;Rapports -Force | Out-Null
Get-LocalUser | Select-Object Name, Enabled, Description |
    Export-Csv -Path C:&#92;Rapports&#92;comptes-51.csv -Delimiter ';' -NoTypeInformation -Encoding UTF8
[IO.File]::ReadAllBytes('C:&#92;Rapports&#92;comptes-51.csv')[0..2]</code></pre>
<p>Dans <strong>PowerShell 7</strong> :</p>
<pre><code class="lang-powershell">Get-LocalUser | Select-Object Name, Enabled, Description |
    Export-Csv -Path C:&#92;Rapports&#92;comptes-7.csv -Delimiter ';' -NoTypeInformation -Encoding UTF8
[IO.File]::ReadAllBytes('C:&#92;Rapports&#92;comptes-7.csv')[0..2]
Get-LocalUser | Select-Object Name, Enabled, Description |
    Export-Csv -Path C:&#92;Rapports&#92;comptes-7bom.csv -Delimiter ';' -NoTypeInformation -Encoding utf8BOM
[IO.File]::ReadAllBytes('C:&#92;Rapports&#92;comptes-7bom.csv')[0..2]</code></pre>
<pre class="terminal">239
187
191
34
78
97
239
187
191</pre>
<p>Les octets 239, 187, 191 forment la marque d'ordre d'octets UTF-8 : présente en 5.1 avec <code>UTF8</code>, absente en 7 avec <code>UTF8</code> (le fichier commence directement par le guillemet, octet 34), présente avec <code>utf8BOM</code>. Ouvrez les trois fichiers dans Excel ou Calc et comparez l'affichage de la description accentuée du compte Administrateur (« Compte d'utilisateur d'administration »). Produisez enfin un JSON et une page HTML :</p>
<pre><code class="lang-powershell">Get-Service -Name Spooler, W32Time | Select-Object Name, Status | ConvertTo-Json
Get-Service | Where-Object Status -eq 'Stopped' | Select-Object Name, DisplayName |
    ConvertTo-Html -Title 'Services arrêtés' | Out-File -FilePath C:&#92;Rapports&#92;services.html -Encoding utf8
$comptes = Import-Csv -Path C:&#92;Rapports&#92;comptes-51.csv -Delimiter ';'
$comptes[0].Enabled.GetType().Name                    # String : un CSV ne contient que du texte</code></pre>
<p>Observez dans le JSON que <code>Status</code> apparaît sous forme de nombre (4 pour « en cours ») : la sérialisation conserve la valeur de l'énumération, pas son libellé.</p>` },
      { titre: "Naviguer dans les fournisseurs", html: `
<pre><code class="lang-powershell">Get-PSDrive
Get-ChildItem Env: | Sort-Object Name | Select-Object -First 10
$env:COMPUTERNAME
$env:PATH -split ';'
Get-ChildItem Cert:&#92;LocalMachine&#92;Root | Measure-Object
Get-ItemProperty 'HKLM:&#92;SOFTWARE&#92;Microsoft&#92;Windows NT&#92;CurrentVersion' |
    Select-Object ProductName, DisplayVersion, CurrentBuild
Get-CimInstance Win32_OperatingSystem | Select-Object Caption, BuildNumber</code></pre>
<pre class="terminal">ProductName           DisplayVersion CurrentBuild
-----------           -------------- ------------
Windows 10 Enterprise 24H2           26100

Caption                          BuildNumber
-------                          -----------
Microsoft Windows 11 Entreprise  26100</pre>
<p>Constatez le piège de <code>ProductName</code>, qui annonce encore « Windows 10 » sur Windows 11. Notez dans votre compte rendu quelle source utiliser pour un inventaire fiable.</p>` },
      { titre: "Configurer la stratégie d'exécution", html: `
<p>Sur la VM <strong>Windows 11</strong>, dans Windows PowerShell 5.1 (console non administrateur) :</p>
<pre><code class="lang-powershell">New-Item -ItemType Directory -Path C:&#92;Scripts -Force | Out-Null
'Get-Date; "Script exécuté par $env:USERNAME"' | Out-File -FilePath C:&#92;Scripts&#92;test.ps1 -Encoding utf8
Get-ExecutionPolicy -List
C:&#92;Scripts&#92;test.ps1                                                    # refusé : Restricted
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
C:&#92;Scripts&#92;test.ps1                                                    # accepté</code></pre>
<pre class="terminal">        Scope ExecutionPolicy
        ----- ---------------
MachinePolicy       Undefined
   UserPolicy       Undefined
      Process       Undefined
  CurrentUser       Undefined
 LocalMachine       Undefined

C:&#92;Scripts&#92;test.ps1 : Impossible de charger le fichier C:&#92;Scripts&#92;test.ps1, car l'exécution de scripts est désactivée sur ce système.</pre>
<p>Toutes les portées valent <code>Undefined</code> : la valeur effective est alors la valeur par défaut, <code>Restricted</code> sur un poste client. Simulez maintenant un script téléchargé en ajoutant la marque de provenance Internet (un flux de données alternatif nommé <code>Zone.Identifier</code>) :</p>
<pre><code class="lang-powershell">Add-Content -Path C:&#92;Scripts&#92;test.ps1 -Stream Zone.Identifier -Value '[ZoneTransfer]', 'ZoneId=3'
Get-Item -Path C:&#92;Scripts&#92;test.ps1 -Stream *          # deux flux : :$DATA et Zone.Identifier
C:&#92;Scripts&#92;test.ps1                                   # refusé : script « distant » non signé
Unblock-File -Path C:&#92;Scripts&#92;test.ps1
C:&#92;Scripts&#92;test.ps1                                   # de nouveau accepté
powershell.exe -NoProfile -ExecutionPolicy Bypass -File C:&#92;Scripts&#92;test.ps1   # contournement sans droits</code></pre>
<p>Vérifiez enfin dans <code>pwsh</code> avec <code>Get-ExecutionPolicy -List</code> : PowerShell 7 conserve ses propres réglages, distincts de ceux de Windows PowerShell 5.1.</p>` }
    ],
    verification: [
      "Les deux versions sont identifiées (Desktop 5.1 et Core 7.x) et PowerShell 7 se lance avec pwsh",
      "Le type des objets de Get-Service et au moins une propriété et une méthode d'un service et d'une date sont relevés",
      "Le fichier nommé 100 a été observé, puis le filtre correct avec -gt renvoie un nombre de processus non nul",
      "Les trois fichiers CSV montrent la présence ou l'absence des octets 239 187 191 conformément au tableau 5.1 / 7 / utf8BOM, et l'affichage des accents dans le tableur est cohérent",
      "La différence entre ProductName (registre) et Caption (CIM) est constatée et expliquée",
      "test.ps1 est refusé en Restricted, accepté en RemoteSigned, refusé avec la marque Zone.Identifier puis accepté après Unblock-File"
    ],
    pourAllerPlusLoin: `
<p>Installez Visual Studio Code et son extension PowerShell, ouvrez <code>C:&#92;Scripts&#92;test.ps1</code> et observez la complétion des cmdlets et des paramètres. Comparez <code>Get-Service | Out-GridView</code> (fenêtre filtrable) avec un pipeline <code>Where-Object</code> équivalent. Enfin, reprenez l'exercice 5 et exécutez <code>rapport-poste.ps1</code> sous PowerShell 7 : identifiez la seule ligne à modifier pour que le CSV reste lisible dans Excel. Le chapitre m04-c04 transformera ce script en véritable outil, avec des paramètres, des conditions, une gestion des erreurs et une exécution sur plusieurs machines.</p>`
  }
});

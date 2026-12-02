COURSE.registerChapter({
  id: "m04-c04",
  objectifs: [
    "Écrire un script .ps1 documenté avec un bloc d'aide, des paramètres et des prérequis déclarés",
    "Manipuler variables, chaînes, tableaux, tables de hachage et objets [PSCustomObject] pour construire un rapport",
    "Structurer un script avec if, switch, foreach, while et des fonctions avancées dotées de paramètres validés",
    "Gérer les erreurs avec try, catch, finally et -ErrorAction Stop en distinguant erreurs bloquantes et non bloquantes",
    "Exécuter des commandes à distance sur plusieurs machines avec Invoke-Command et Enter-PSSession via WinRM",
    "Automatiser des tâches d'administration courantes : services, journaux d'événements, inventaire et comptes locaux"
  ],
  prerequis: [
    "Chapitre m04-c03 : cmdlets, objets et pipeline PowerShell",
    "Chapitre m04-c02 : notions de script, de condition, de boucle et de fonction (sous Bash)",
    "Chapitre m02-c02 : comptes locaux et UAC sous Windows",
    "Deux machines Windows de test en réseau (une VM Windows Server 2025 et une VM Windows 11, idéalement dans un domaine)"
  ],
  cours: `
<h2>Introduction : de la commande au script d'administration</h2>
<p>Au chapitre m04-c03, vous avez appris à interroger le système en PowerShell, commande par commande. L'étape suivante consiste à écrire des scripts : des fichiers <code>.ps1</code> qui combinent ces commandes avec des variables, des conditions, des boucles et une gestion rigoureuse des erreurs, et qui s'exécutent sur une machine ou sur cinquante à la fois. C'est là que PowerShell change le quotidien d'un service informatique : l'inventaire du parc, la vérification des services après les mises à jour, l'analyse des échecs de connexion ou la préparation d'un poste deviennent des opérations de quelques secondes, reproductibles et traçables.</p>
<p>Ce chapitre présente le langage de script de PowerShell, puis l'exécution à distance, et se termine par des exemples d'administration réalistes sur le parc de Transports Durand. La planification de ces scripts (Planificateur de tâches) et les bonnes pratiques de qualité sont traitées au chapitre m04-c05.</p>

<h2>1. Le fichier de script</h2>
<h3>Structure d'un script bien formé</h3>
<p>Un script PowerShell est un fichier texte d'extension <code>.ps1</code>, que l'on écrit de préférence dans Visual Studio Code avec l'extension PowerShell (coloration, complétion, analyse et débogage pas à pas). Voici le squelette que nous utiliserons :</p>
<pre><code class="lang-powershell">&lt;#
.SYNOPSIS
    Vérifie l'état des services critiques d'un serveur.
.DESCRIPTION
    Contrôle les services indiqués et redémarre ceux qui sont arrêtés.
    Le résultat est affiché sous forme d'objets, exportables en CSV.
.PARAMETER Service
    Noms des services à contrôler.
.EXAMPLE
    .&#92;Verif-Services.ps1 -Service Spooler, W32Time
.NOTES
    Auteur : adm.dupont - Service Informatique, Transports Durand
#&gt;
#Requires -Version 5.1
#Requires -RunAsAdministrator

param(
    [string[]]$Service = @('Spooler', 'W32Time')
)

foreach ($nom in $Service) {
    Get-Service -Name $nom | Select-Object Name, Status, StartType
}</code></pre>
<ul>
  <li><strong>Le bloc d'aide</strong>, entre <code>&lt;#</code> et <code>#&gt;</code>, est un commentaire sur plusieurs lignes dont les mots-clés (<code>.SYNOPSIS</code>, <code>.EXAMPLE</code>) sont reconnus par <code>Get-Help</code> : <code>Get-Help .&#92;Verif-Services.ps1 -Examples</code> affiche votre propre documentation, exactement comme pour une cmdlet.</li>
  <li><strong>Les directives <code>#Requires</code></strong> font échouer le script immédiatement, avec un message clair, si la version de PowerShell est insuffisante ou si la console n'est pas lancée en administrateur.</li>
  <li><strong>Le bloc <code>param()</code></strong>, placé en tête, déclare les paramètres du script, avec leur type et leur valeur par défaut. Il remplace les <code>$1</code> et <code>$2</code> de Bash par des paramètres nommés, documentés et complétés par la touche <kbd>Tab</kbd>.</li>
</ul>
<p>On lance un script en indiquant son chemin, même depuis le répertoire courant : <code>.&#92;Verif-Services.ps1</code> ou <code>C:&#92;Scripts&#92;Verif-Services.ps1</code>. Comme sous Linux, le répertoire courant n'est pas recherché automatiquement, pour éviter qu'un script piégé ne remplace une commande. La stratégie d'exécution doit autoriser les scripts locaux (voir m04-c03). Pour lancer un script depuis <code>cmd.exe</code>, un raccourci ou une tâche planifiée, on appelle l'interpréteur : <code>pwsh.exe -NoProfile -File C:&#92;Scripts&#92;Verif-Services.ps1</code> (ou <code>powershell.exe</code> pour la version 5.1). La variable automatique <code>$PSScriptRoot</code> contient le répertoire du script en cours : utilisez-la pour désigner les fichiers qui l'accompagnent, quel que soit le répertoire courant au lancement.</p>
<div class="callout warn"><strong>Piège : l'encodage du fichier sous Windows PowerShell 5.1</strong><p>Windows PowerShell 5.1 lit un script UTF-8 <em>sans</em> marque d'ordre d'octets (BOM) comme un texte ANSI : les accents de vos messages deviennent illisibles (« ArrÃªtÃ© »). Visual Studio Code enregistre par défaut en UTF-8 sans BOM : choisissez « UTF-8 with BOM » en bas à droite de la fenêtre pour vos fichiers <code>.ps1</code> (le Bloc-notes propose « UTF-8 avec BOM » dans « Enregistrer sous »). PowerShell 7 lit correctement les deux formes.</p></div>

<h2>2. Variables et chaînes</h2>
<pre><code class="lang-powershell">$serveur = 'SRV-FIC01'
$seuilGo = 20
[int]$nbPostes = '40'           # le type forcé convertit la chaîne en entier
[datetime]$debut = '2026-11-01'
$aujourdhui = Get-Date
$serveurs = Get-Content -Path "$PSScriptRoot&#92;serveurs.txt"   # une ligne = un élément</code></pre>
<p>Une variable commence toujours par <code>$</code>, à l'affectation comme à la lecture, et son nom n'est pas sensible à la casse. Elle peut contenir n'importe quel objet : un nombre, une chaîne, une date, un service ou une liste d'objets. Placer un type entre crochets devant le nom (<code>[int]</code>, <code>[string]</code>, <code>[datetime]</code>, <code>[bool]</code>) contraint la variable : toute affectation d'une valeur non convertible provoque une erreur, ce qui détecte tôt les données incorrectes. Les variables automatiques à connaître sont <code>$true</code>, <code>$false</code>, <code>$null</code>, <code>$env:NOM</code> (variables d'environnement) et <code>$PSScriptRoot</code>.</p>
<p>Comme en Bash, les guillemets simples rendent le texte littéral et les guillemets doubles remplacent les variables. Pour insérer une propriété ou un calcul, on utilise la sous-expression <code>$( )</code> :</p>
<pre><code class="lang-powershell">$svc = Get-Service Spooler
'Service : $svc.Name'                         # Service : $svc.Name (littéral)
"Service : $svc.Name"                         # piège : affiche le type de l'objet suivi de « .Name »
"Service : $($svc.Name) ($($svc.Status))"     # Service : Spooler (Running)
"Rapport du {0:dd/MM/yyyy} : {1} postes" -f (Get-Date), $nbPostes
"Ligne 1&#96;nLigne 2&#96;tavec tabulation"            # l'accent grave est le caractère d'échappement</code></pre>
<p>Dans une chaîne entre guillemets doubles, PowerShell ne remplace que le nom de la variable : <code>$svc.Name</code> est lu comme <code>$svc</code> suivi du texte <code>.Name</code>. Dès qu'il y a un point, des crochets ou un calcul, entourez l'expression de <code>$( )</code>. Pour un texte de plusieurs lignes (le corps d'un message, un modèle de rapport), la chaîne multiligne (<em>here-string</em>) s'écrit entre <code>@"</code> et <code>"@</code>, chacun seul sur sa ligne.</p>

<h2>3. Tableaux, tables de hachage et objets personnalisés</h2>
<h3>Les tableaux</h3>
<pre><code class="lang-powershell">$serveurs = @('SRV-DC01', 'SRV-DC02', 'SRV-FIC01')
$serveurs[0]                  # SRV-DC01 (les indices commencent à 0)
$serveurs[-1]                 # SRV-FIC01 (le dernier)
$serveurs.Count               # 3
$serveurs -contains 'SRV-DC02'   # True
$serveurs += 'SRV-SAV01'      # ajout (crée en réalité un nouveau tableau)
$postes = 1..40 | ForEach-Object { 'PC-SIE-{0:D3}' -f $_ }    # PC-SIE-001 à PC-SIE-040</code></pre>
<p>Une commande qui renvoie plusieurs objets produit automatiquement un tableau : <code>$services = Get-Service</code> en est un. L'opérateur <code>+=</code> est pratique, mais il recopie tout le tableau à chaque ajout ; pour des milliers d'éléments, on préfère collecter directement la sortie d'une boucle dans une variable : <code>$resultats = foreach ($s in $serveurs) { Test-Connection $s -Count 1 -Quiet }</code> produit directement un tableau des résultats, sans aucun <code>+=</code>.</p>

<h3>Les tables de hachage</h3>
<p>Une table de hachage (<em>hashtable</em>) associe des clés à des valeurs, comme un dictionnaire :</p>
<pre><code class="lang-powershell">$ipServeurs = @{
    'SRV-DC01'  = '10.10.10.10'
    'SRV-FIC01' = '10.10.10.20'
    'SRV-LNX01' = '10.10.10.30'
}
$ipServeurs['SRV-FIC01']              # 10.10.10.20
$ipServeurs.'SRV-LNX01'               # notation pointée équivalente
$ipServeurs['SRV-SUP01'] = '10.10.10.40'   # ajout d'une entrée
$ipServeurs.ContainsKey('SRV-DC02')   # False
foreach ($entree in $ipServeurs.GetEnumerator()) {
    "{0} a pour adresse {1}" -f $entree.Key, $entree.Value
}</code></pre>
<p>Les tables de hachage servent aussi à passer des paramètres à une cmdlet par <strong>éclatement</strong> (<em>splatting</em>) : on prépare les paramètres dans une table, puis on la transmet avec <code>@</code> au lieu de <code>$</code>. Les lignes longues deviennent lisibles et les paramètres peuvent être construits par le script :</p>
<pre><code class="lang-powershell">$paramsExport = @{
    Path              = 'C:&#92;Rapports&#92;inventaire.csv'
    Delimiter         = ';'
    NoTypeInformation = $true
    Encoding          = 'UTF8'
}
$inventaire | Export-Csv @paramsExport</code></pre>

<h3>Les objets personnalisés [PSCustomObject]</h3>
<p>Pour produire un rapport, on construit ses propres objets, avec exactement les propriétés voulues, dans l'ordre voulu. Ils s'affichent, se trient, se filtrent et s'exportent comme ceux des cmdlets :</p>
<pre><code class="lang-powershell">$os = Get-CimInstance Win32_OperatingSystem
$poste = [PSCustomObject]@{
    Nom          = $env:COMPUTERNAME
    Systeme      = $os.Caption
    Version      = $os.Version
    MemoireGo    = [math]::Round($os.TotalVisibleMemorySize / 1MB, 1)
    DernierBoot  = $os.LastBootUpTime
}
$poste | Format-List</code></pre>
<p>La propriété <code>TotalVisibleMemorySize</code> est exprimée en kilo-octets : divisée par <code>1MB</code> (1 048 576), elle donne des gigaoctets. C'est le type de détail qu'il faut vérifier avec <code>Get-Member</code> et la documentation de la classe avant de publier un rapport.</p>

<h2>4. Conditions et boucles</h2>
<h3>if et switch</h3>
<pre><code class="lang-powershell">$disque = Get-CimInstance Win32_LogicalDisk -Filter "DeviceID='C:'"
$libreGo = [math]::Round($disque.FreeSpace / 1GB, 1)

if ($libreGo -lt 10) {
    Write-Warning "Espace critique sur C: : $libreGo Go"
} elseif ($libreGo -lt 20) {
    Write-Output "Espace faible sur C: : $libreGo Go"
} else {
    Write-Output "Espace correct sur C: : $libreGo Go"
}

switch -Wildcard ($env:COMPUTERNAME) {
    'SRV-*'    { $type = 'Serveur' }
    'PC-SIE-*' { $type = 'Poste du siège' }
    'PC-GRE-*' { $type = 'Poste de l''agence' }
    default    { $type = 'Inconnu' }
}</code></pre>
<p>La condition d'un <code>if</code> est placée entre parenthèses et le bloc entre accolades. Une valeur vide, <code>$null</code>, 0 ou une chaîne vide est évaluée comme fausse : <code>if (Get-Service -Name Bidon -ErrorAction SilentlyContinue)</code> teste l'existence d'un service. <code>switch</code> compare une valeur à une liste de cas ; l'option <code>-Wildcard</code> autorise les caractères génériques et <code>-Regex</code> les expressions régulières. Dans une chaîne entre guillemets simples, l'apostrophe se double : <code>'l''agence'</code>.</p>

<h3>Les boucles</h3>
<pre><code class="lang-powershell"># foreach : parcourir une collection (la plus utilisée)
foreach ($serveur in $serveurs) {
    if (-not (Test-Connection $serveur -Count 1 -Quiet)) {
        Write-Warning "$serveur ne répond pas"
        continue                        # passe au serveur suivant
    }
    "$serveur répond"
}

# for : compteur
for ($i = 1; $i -le 10; $i++) { 'PC-GRE-{0:D3}' -f $i }

# while et do...until : répéter selon une condition
$essai = 0
do {
    $essai++
    Start-Sleep -Seconds 5
    $ok = Test-NetConnection -ComputerName SRV-DC01 -Port 389 -InformationLevel Quiet
} until ($ok -or $essai -ge 12)</code></pre>
<p>Ne confondez pas l'instruction <code>foreach ($x in $liste) { }</code>, qui parcourt une collection déjà en mémoire, et la cmdlet <code>ForEach-Object</code>, qui traite les objets au fil du pipeline avec <code>$_</code>. La première est plus rapide et plus lisible dans un script ; la seconde est idéale en fin de pipeline et en console.</p>

<h2>5. Les fonctions avancées</h2>
<p>Une fonction regroupe un traitement réutilisable. Avec l'attribut <code>[CmdletBinding()]</code> et un bloc <code>param()</code> validé, elle devient une <strong>fonction avancée</strong> qui se comporte comme une vraie cmdlet : paramètres obligatoires, validation automatique, paramètres communs <code>-Verbose</code>, <code>-WhatIf</code> et <code>-ErrorAction</code>.</p>
<pre><code class="lang-powershell">function Get-EspaceDisque {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory, ValueFromPipeline)]
        [ValidatePattern('^(PC-(SIE|GRE)-&#92;d{3}|SRV-[A-Z]+&#92;d{2})$')]
        [string]$ComputerName,

        [ValidateRange(1, 100)]
        [int]$SeuilPourcent = 85
    )
    process {
        Write-Verbose "Interrogation de $ComputerName"
        Get-CimInstance -ClassName Win32_LogicalDisk -Filter 'DriveType=3' -ComputerName $ComputerName |
            ForEach-Object {
                $occupe = [math]::Round(100 - ($_.FreeSpace / $_.Size * 100), 1)
                [PSCustomObject]@{
                    Machine  = $ComputerName
                    Lecteur  = $_.DeviceID
                    Occupe   = $occupe
                    Alerte   = $occupe -ge $SeuilPourcent
                }
            }
    }
}

Get-EspaceDisque -ComputerName SRV-FIC01 -Verbose
'PC-SIE-001', 'PC-SIE-002' | Get-EspaceDisque -SeuilPourcent 90 | Where-Object Alerte</code></pre>
<table>
  <thead><tr><th>Attribut</th><th>Rôle</th></tr></thead>
  <tbody>
    <tr><td><code>[Parameter(Mandatory)]</code></td><td>Paramètre obligatoire : PowerShell le demande s'il manque</td></tr>
    <tr><td><code>[Parameter(ValueFromPipeline)]</code></td><td>Le paramètre accepte les objets reçus par le pipeline (traités dans le bloc <code>process</code>)</td></tr>
    <tr><td><code>[ValidateSet('Lyon','Grenoble')]</code></td><td>Seules ces valeurs sont acceptées (et proposées par <kbd>Tab</kbd>)</td></tr>
    <tr><td><code>[ValidateRange(1, 100)]</code></td><td>Valeur numérique comprise dans l'intervalle</td></tr>
    <tr><td><code>[ValidatePattern('...')]</code></td><td>Valeur conforme à une expression régulière</td></tr>
    <tr><td><code>[ValidateNotNullOrEmpty()]</code></td><td>Refuse une valeur nulle ou vide</td></tr>
  </tbody>
</table>
<p>La validation se fait <strong>avant</strong> l'exécution de la fonction : une valeur incorrecte est rejetée avec un message explicite, sans qu'aucune action n'ait commencé. Respectez la convention Verbe-Nom avec un verbe approuvé (<code>Get-Verb</code>), et faites renvoyer des <strong>objets</strong> à vos fonctions plutôt que du texte affiché.</p>
<div class="callout warn"><strong>Write-Host n'est pas une sortie</strong><p><code>Write-Host</code> écrit à destination de l'écran : son texte ne passe pas dans le pipeline de sortie, ne peut être ni filtré ni exporté comme un résultat, et n'est vu par personne dans une tâche planifiée (depuis PowerShell 5.0, il transite par le flux d'information, numéro 6, que seuls <code>6&gt;&amp;1</code> ou <code>Start-Transcript</code> capturent). Utilisez <code>Write-Output</code> (ou simplement l'objet seul sur sa ligne) pour les résultats, <code>Write-Verbose</code> pour les messages de suivi affichés avec <code>-Verbose</code>, <code>Write-Warning</code> pour les avertissements et <code>Write-Error</code> pour les erreurs. Réservez <code>Write-Host</code> aux messages destinés uniquement à un utilisateur devant la console.</p></div>

<h2>6. La gestion des erreurs</h2>
<h3>Erreurs bloquantes et non bloquantes</h3>
<p>PowerShell distingue deux catégories d'erreurs, et cette distinction explique la plupart des surprises :</p>
<ul>
  <li><strong>Une erreur non bloquante</strong> (<em>non-terminating</em>) affiche un message rouge, puis la cmdlet continue avec l'élément suivant. C'est le comportement de la plupart des cmdlets : <code>Get-Service -Name Spooler, Bidon, W32Time</code> renvoie deux services et une erreur.</li>
  <li><strong>Une erreur bloquante</strong> (<em>terminating</em>) interrompt l'exécution, sauf si elle est interceptée par un bloc <code>try</code>.</li>
</ul>
<p>Le paramètre commun <code>-ErrorAction</code> modifie ce comportement pour une commande : <code>SilentlyContinue</code> masque l'erreur, <code>Continue</code> l'affiche (valeur par défaut), <code>Stop</code> la transforme en erreur bloquante. La variable <code>$ErrorActionPreference</code> fixe la valeur par défaut pour tout le script.</p>

<h3>try, catch, finally</h3>
<figure class="schema">
  <svg viewBox="0 0 640 260" role="img" aria-label="Déroulement de try catch finally : en cas d'erreur bloquante dans try, l'exécution passe à catch, puis dans tous les cas à finally">
    <rect class="s-accent" x="30" y="30" width="180" height="70" rx="10"/>
    <text class="s-title" x="120" y="60" text-anchor="middle">try</text>
    <text class="s-small" x="120" y="82" text-anchor="middle">actions risquées</text>
    <rect class="s-warm" x="230" y="150" width="180" height="70" rx="10"/>
    <text class="s-title" x="320" y="180" text-anchor="middle">catch</text>
    <text class="s-small" x="320" y="202" text-anchor="middle">traiter l'erreur</text>
    <rect class="s-ok" x="430" y="30" width="180" height="70" rx="10"/>
    <text class="s-title" x="520" y="60" text-anchor="middle">finally</text>
    <text class="s-small" x="520" y="82" text-anchor="middle">toujours exécuté</text>
    <path class="s-line-accent" d="M210 65 H430"/>
    <text class="s-small" x="320" y="55" text-anchor="middle">aucune erreur</text>
    <path class="s-line" d="M120 100 V185 H230"/>
    <text class="s-small" x="80" y="140" text-anchor="middle">erreur</text>
    <text class="s-small" x="80" y="156" text-anchor="middle">bloquante</text>
    <path class="s-line" d="M410 185 H520 V100"/>
  </svg>
  <figcaption>Le bloc catch ne s'exécute qu'en cas d'erreur bloquante dans try ; le bloc finally s'exécute dans tous les cas, ce qui en fait l'endroit idéal pour fermer une connexion ou libérer une ressource.</figcaption>
</figure>
<pre><code class="lang-powershell">$journal = 'C:&#92;Scripts&#92;Logs&#92;redemarrage.log'
try {
    $svc = Get-Service -Name Spooler -ComputerName SRV-FIC01 -ErrorAction Stop
    if ($svc.Status -ne 'Running') {
        Start-Service -InputObject $svc -ErrorAction Stop
        Add-Content -Path $journal -Value "$(Get-Date -Format s) Spooler redémarré sur SRV-FIC01"
    }
}
catch [Microsoft.PowerShell.Commands.ServiceCommandException] {
    Add-Content -Path $journal -Value "$(Get-Date -Format s) ERREUR service : $($_.Exception.Message)"
}
catch {
    Add-Content -Path $journal -Value "$(Get-Date -Format s) ERREUR inattendue : $($_.Exception.Message)"
    throw          # relance l'erreur pour que l'appelant (ou la tâche planifiée) la voie
}
finally {
    Write-Verbose "Contrôle terminé"
}</code></pre>
<p>Dans un bloc <code>catch</code>, <code>$_</code> désigne l'erreur interceptée ; <code>$_.Exception.Message</code> en donne le texte. On peut spécialiser plusieurs blocs <code>catch</code> par type d'exception, du plus précis au plus général. <code>throw</code> déclenche une erreur bloquante (ou relance celle en cours), et la variable <code>$Error</code> conserve l'historique des erreurs de la session. Le paramètre <code>-ComputerName</code> de <code>Get-Service</code> n'existe que sous Windows PowerShell 5.1 ; sous PowerShell 7, on interroge un serveur distant avec <code>Invoke-Command</code>, présenté à la section suivante.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Un technicien écrit un script qui copie chaque soir les fichiers de la comptabilité vers le serveur de sauvegarde, avec un <code>try</code> autour de <code>Copy-Item</code> et un <code>catch</code> qui envoie une alerte. Pendant deux semaines, aucune alerte, et pourtant la moitié des fichiers manquent sur SRV-SAV01 : certains étaient ouverts et verrouillés par les utilisateurs. <code>Copy-Item</code> produisait des erreurs <strong>non bloquantes</strong>, qui ne déclenchent jamais le bloc <code>catch</code>. L'ajout de <code>-ErrorAction Stop</code> (ou de <code>$ErrorActionPreference = 'Stop'</code> en tête de script) a rendu les échecs visibles. Retenez la règle : <strong>pas de <code>try</code> sans <code>-ErrorAction Stop</code></strong> sur les cmdlets qu'il protège.</p></div>

<h2>7. L'exécution à distance</h2>
<h3>WinRM et la communication à distance PowerShell</h3>
<p>La communication à distance PowerShell (<em>PowerShell Remoting</em>) repose, entre machines Windows, sur le service WinRM (<em>Windows Remote Management</em>), qui implémente le protocole standard WS-Management. Il écoute sur le port TCP 5985 en HTTP et 5986 en HTTPS. Même en HTTP, le contenu est chiffré dans un domaine Active Directory grâce à l'authentification Kerberos ; hors domaine, la configuration HTTPS avec un certificat est recommandée.</p>
<ul>
  <li><strong>Sur Windows Server</strong>, la communication à distance est activée par défaut.</li>
  <li><strong>Sur Windows 10 et 11</strong>, elle est désactivée par défaut. On l'active sur un poste avec <code>Enable-PSRemoting</code> dans une console administrateur (démarrage du service, création de l'écouteur et des règles de pare-feu), ou, sur tout un parc, par une stratégie de groupe (voir m10-c05).</li>
  <li><strong>L'accès est réservé</strong> par défaut aux membres du groupe local Administrateurs et du groupe « Utilisateurs de gestion à distance » (<em>Remote Management Users</em>).</li>
</ul>
<pre><code class="lang-powershell">Test-WSMan -ComputerName SRV-FIC01                   # le service WinRM répond-il ?
Enter-PSSession -ComputerName SRV-FIC01              # session interactive, l'invite devient [SRV-FIC01]: PS&gt;
Exit-PSSession                                       # retour à la machine locale</code></pre>
<p><code>Enter-PSSession</code> est l'équivalent PowerShell d'une connexion SSH : les commandes tapées s'exécutent sur la machine distante, une par une. Pour agir sur plusieurs machines, on utilise <code>Invoke-Command</code>.</p>

<h3>Invoke-Command : une commande, de nombreuses machines</h3>
<figure class="schema">
  <svg viewBox="0 0 640 260" role="img" aria-label="Le poste d'administration envoie un bloc de script par WinRM à plusieurs machines qui l'exécutent en parallèle et renvoient des objets">
    <rect class="s-accent" x="20" y="95" width="170" height="70" rx="10"/>
    <text class="s-text" x="105" y="124" text-anchor="middle">Poste d'admin</text>
    <text class="s-small" x="105" y="146" text-anchor="middle">VLAN 99 (adm.dupont)</text>
    <rect class="s-box" x="440" y="20" width="180" height="50" rx="8"/>
    <text class="s-text" x="530" y="50" text-anchor="middle">SRV-FIC01</text>
    <rect class="s-box" x="440" y="105" width="180" height="50" rx="8"/>
    <text class="s-text" x="530" y="135" text-anchor="middle">PC-SIE-001</text>
    <rect class="s-box" x="440" y="190" width="180" height="50" rx="8"/>
    <text class="s-text" x="530" y="220" text-anchor="middle">PC-SIE-002</text>
    <path class="s-line-accent" d="M190 115 L440 45 M190 130 H440 M190 145 L440 215"/>
    <text class="s-small" x="315" y="70" text-anchor="middle">bloc de script</text>
    <text class="s-small" x="315" y="122" text-anchor="middle">WinRM TCP 5985 / 5986</text>
    <text class="s-small" x="315" y="200" text-anchor="middle">objets en retour</text>
  </svg>
  <figcaption>Invoke-Command transmet un bloc de script aux machines cibles, qui l'exécutent en parallèle ; les résultats reviennent sous forme d'objets, marqués du nom de la machine d'origine (propriété PSComputerName).</figcaption>
</figure>
<pre><code class="lang-powershell">$postes = 'PC-SIE-001', 'PC-SIE-002', 'PC-SIE-003'

# Exécution en parallèle (32 machines simultanément par défaut, réglable avec -ThrottleLimit)
Invoke-Command -ComputerName $postes -ScriptBlock {
    Get-CimInstance Win32_OperatingSystem | Select-Object Caption, LastBootUpTime
} | Select-Object PSComputerName, Caption, LastBootUpTime

# Transmettre une variable locale au bloc distant : le préfixe $using:
$nomService = 'Spooler'
Invoke-Command -ComputerName SRV-FIC01 -ScriptBlock { Restart-Service -Name $using:nomService }

# Exécuter un script local sur des machines distantes
Invoke-Command -ComputerName $postes -FilePath C:&#92;Scripts&#92;Verif-Services.ps1

# Avec un autre compte que celui de la session (mot de passe demandé, jamais écrit)
$cred = Get-Credential -UserName 'DURAND&#92;adm.dupont' -Message 'Compte d''administration'
Invoke-Command -ComputerName SRV-FIC01 -Credential $cred -ScriptBlock { Get-SmbShare }

# Session persistante, réutilisée pour plusieurs commandes
$session = New-PSSession -ComputerName SRV-FIC01
Invoke-Command -Session $session -ScriptBlock { Get-SmbShare }
Invoke-Command -Session $session -ScriptBlock { Get-SmbSession }
Remove-PSSession $session</code></pre>
<p>Le bloc de script s'exécute <strong>sur la machine distante</strong>, qui ne connaît pas les variables de votre session : d'où le préfixe <code>$using:</code> pour transmettre une valeur. Les objets renvoyés sont des copies sérialisées (on parle d'objets « désérialisés ») : leurs propriétés sont présentes, mais leurs méthodes ne le sont plus. Filtrez donc côté distant, dans le bloc de script, pour ne renvoyer que l'utile.</p>
<div class="callout info"><strong>À savoir</strong><p>Hors domaine (groupe de travail, VM de laboratoire), l'authentification Kerberos n'est pas disponible : il faut alors soit configurer WinRM en HTTPS, soit ajouter la machine cible à la liste <code>TrustedHosts</code> du client, ce qui affaiblit l'authentification et doit rester limité au laboratoire. Par ailleurs, une session distante ne peut pas, par défaut, s'authentifier à son tour auprès d'une troisième machine (problème dit du « double saut » ou <em>double hop</em>) : accéder à un partage de SRV-FIC01 depuis une session ouverte sur PC-SIE-001 échoue. PowerShell 7 propose en outre la communication à distance par SSH (<code>Enter-PSSession -HostName</code>), utile pour administrer des serveurs Linux comme SRV-LNX01 avec PowerShell.</p></div>

<h2>8. Exemples d'administration réalistes</h2>
<h3>Services : contrôler et relancer après les mises à jour</h3>
<pre><code class="lang-powershell">$serveurs = 'SRV-DC01', 'SRV-DC02', 'SRV-FIC01'
Invoke-Command -ComputerName $serveurs -ScriptBlock {
    Get-Service | Where-Object { $_.StartType -eq 'Automatic' -and $_.Status -ne 'Running' } |
        ForEach-Object {
            $svc = $_
            try {
                Start-Service -InputObject $svc -ErrorAction Stop
                [PSCustomObject]@{ Service = $svc.Name; Action = 'Redémarré' }
            } catch {
                [PSCustomObject]@{ Service = $svc.Name; Action = "Échec : $($_.Exception.Message)" }
            }
        }
} | Select-Object PSComputerName, Service, Action</code></pre>
<p>Notez la ligne <code>$svc = $_</code> : dans le bloc <code>catch</code>, <code>$_</code> désigne l'erreur et non plus le service. Sans cette copie préalable, le nom du service serait perdu au moment précis où l'on en a besoin. Certains services automatiques s'arrêtent normalement après leur travail (démarrage différé ou déclenché) : un tel script est un outil d'aide au diagnostic, à exécuter en connaissance de cause et non à l'aveugle.</p>

<h3>Journaux d'événements : les échecs de connexion</h3>
<pre><code class="lang-powershell"># Échecs d'ouverture de session (événement 4625) des dernières 24 heures sur SRV-DC01
$filtre = @{
    LogName   = 'Security'
    Id        = 4625
    StartTime = (Get-Date).AddDays(-1)
}
Get-WinEvent -ComputerName SRV-DC01 -FilterHashtable $filtre -ErrorAction SilentlyContinue |
    ForEach-Object {
        $xml = [xml]$_.ToXml()
        [PSCustomObject]@{
            Date        = $_.TimeCreated
            Compte      = ($xml.Event.EventData.Data | Where-Object Name -eq 'TargetUserName').'#text'
            Provenance  = ($xml.Event.EventData.Data | Where-Object Name -eq 'IpAddress').'#text'
        }
    } | Group-Object Compte | Sort-Object Count -Descending | Select-Object Count, Name</code></pre>
<p><code>Get-WinEvent</code> avec <code>-FilterHashtable</code> applique le principe « filtrer à gauche » : le filtrage est réalisé par le service de journalisation, bien plus vite qu'un <code>Where-Object</code> sur des centaines de milliers d'événements. L'ancienne cmdlet <code>Get-EventLog</code> n'existe que sous Windows PowerShell 5.1 et ne lit que les journaux classiques : utilisez <code>Get-WinEvent</code>. Les identifiants d'événements à connaître (4624 ouverture de session, 4625 échec, 4740 verrouillage de compte) sont étudiés aux chapitres m02-c03 et m13-c06.</p>

<h3>Inventaire du parc</h3>
<pre><code class="lang-powershell">$postes = Get-Content -Path C:&#92;Scripts&#92;postes-siege.txt
$inventaire = Invoke-Command -ComputerName $postes -ErrorAction SilentlyContinue -ErrorVariable injoignables -ScriptBlock {
    $cs   = Get-CimInstance Win32_ComputerSystem
    $os   = Get-CimInstance Win32_OperatingSystem
    $bios = Get-CimInstance Win32_BIOS
    $c    = Get-CimInstance Win32_LogicalDisk -Filter "DeviceID='C:'"
    [PSCustomObject]@{
        Modele      = $cs.Model
        NumeroSerie = $bios.SerialNumber
        Systeme     = $os.Caption
        Build       = $os.BuildNumber
        MemoireGo   = [math]::Round($cs.TotalPhysicalMemory / 1GB)
        LibreCGo    = [math]::Round($c.FreeSpace / 1GB, 1)
    }
}
$inventaire | Select-Object PSComputerName, Modele, NumeroSerie, Systeme, Build, MemoireGo, LibreCGo |
    Export-Csv -Path C:&#92;Rapports&#92;inventaire-$(Get-Date -Format yyyyMMdd).csv -Delimiter ';' -NoTypeInformation -Encoding UTF8
"Postes injoignables : $($injoignables.Count)"</code></pre>
<p>Le paramètre commun <code>-ErrorVariable</code> collecte les erreurs (machines éteintes ou injoignables) dans une variable, sans interrompre l'inventaire des autres postes : on obtient à la fois le rapport et la liste des machines à reprendre.</p>

<div class="callout cas"><strong>Cas réel</strong><p>Avant de commander l'extension mémoire des postes du service Exploitation, l'administrateur de Transports Durand exécute le script d'inventaire ci-dessus, complété par la classe <code>Win32_PhysicalMemory</code> (emplacements occupés, capacité et référence de chaque barrette). En trois minutes, le rapport révèle que 12 postes sur 40 ont déjà 16 Go, que 6 utilisent de la mémoire DDR5 et non de la DDR4, et que 3 postes sont restés éteints. La commande de pièces est ajustée avant d'être passée, et le fichier CSV est joint au ticket comme justificatif. Ce type d'inventaire automatisé, croisé avec un équivalent Bash pour les serveurs Linux, est l'objet du projet du module m04.</p></div>

<h3>Comptes locaux</h3>
<pre><code class="lang-powershell"># Comptes locaux actifs et date de dernière connexion
Get-LocalUser | Where-Object Enabled | Select-Object Name, LastLogon, PasswordLastSet

# Créer un compte local de maintenance : le mot de passe est saisi, jamais écrit dans le script
$mdp = Read-Host -Prompt 'Mot de passe initial' -AsSecureString
New-LocalUser -Name 'maint.local' -Password $mdp -FullName 'Maintenance locale' -Description 'Compte de secours - ticket 2026-1142'
Add-LocalGroupMember -Group 'Administrateurs' -Member 'maint.local'

# Désactiver plutôt que supprimer, d'abord en simulation
Get-LocalUser | Where-Object { $_.Enabled -and $_.LastLogon -and $_.LastLogon -lt (Get-Date).AddDays(-90) } |
    Disable-LocalUser -WhatIf</code></pre>
<p>Les cmdlets <code>*-LocalUser</code> et <code>*-LocalGroupMember</code> appartiennent au module <code>Microsoft.PowerShell.LocalAccounts</code>, livré avec Windows. Le nom du groupe des administrateurs dépend de la langue du système (<code>Administrateurs</code> en français, <code>Administrators</code> en anglais) : un script destiné à un parc multilingue le désigne par son identifiant de sécurité invariable, <code>S-1-5-32-544</code> (<code>Add-LocalGroupMember -SID 'S-1-5-32-544'</code>). Notez enfin que la gestion des mots de passe des comptes administrateurs locaux d'un parc relève de Windows LAPS, présenté au chapitre m13-c05. Le test <code>$_.LastLogon -and</code> écarte les comptes qui ne se sont jamais connectés : sans lui, leur <code>LastLogon</code> vide serait jugé « plus ancien » que toute date, et le compte de maintenance tout juste créé serait désactivé ; examinez ces comptes à part.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Pour toute commande qui modifie ou supprime en masse, procédez en deux temps : d'abord le pipeline avec <code>-WhatIf</code> (ou terminé par <code>Select-Object</code> pour voir ce qui serait touché), relu attentivement, puis la même ligne sans <code>-WhatIf</code>. Une fonction avancée qui déclare <code>[CmdletBinding(SupportsShouldProcess)]</code> et appelle <code>$PSCmdlet.ShouldProcess()</code> hérite automatiquement de <code>-WhatIf</code> et <code>-Confirm</code>.</p></div>

<h3>Aperçu : le module ActiveDirectory</h3>
<p>En domaine, la plupart des tâches de gestion des comptes se font dans Active Directory et non sur les machines. Le module <code>ActiveDirectory</code>, installé avec les outils d'administration de serveur distant (RSAT) ou présent sur les contrôleurs de domaine, applique exactement la même logique d'objets et de pipeline :</p>
<pre><code class="lang-powershell">Get-ADUser -Identity j.martin -Properties LastLogonDate, Department
Get-ADUser -Filter "Enabled -eq 'True'" -SearchBase 'OU=Exploitation,DC=ad,DC=durand-transports,DC=example' |
    Select-Object SamAccountName, Name</code></pre>
<p>La création des comptes, des groupes et des unités d'organisation en PowerShell, avec la méthode AGDLP, est détaillée au chapitre m10-c04.</p>

<h2>Conclusion</h2>
<p>Un script PowerShell professionnel se reconnaît à quelques traits : un bloc d'aide et des paramètres déclarés et validés, des fonctions qui renvoient des objets, une gestion d'erreurs explicite avec <code>-ErrorAction Stop</code> et <code>try</code>/<code>catch</code>, des modifications testées avec <code>-WhatIf</code>, et une exécution à distance par <code>Invoke-Command</code> qui traite un parc entier aussi simplement qu'une seule machine. Le chapitre m04-c05 réunit les bonnes pratiques communes à Bash et à PowerShell (lisibilité, idempotence, journalisation, secrets, tests, gestion de versions) et montre comment planifier ces scripts avec le Planificateur de tâches de Windows et les timers systemd.</p>
`,
  resume: [
    "Un script .ps1 commence par un bloc d'aide (.SYNOPSIS, .EXAMPLE) lu par Get-Help, des directives #Requires et un bloc param() ; il se lance avec son chemin (.\\script.ps1).",
    "Les variables commencent par $, peuvent être typées ([int], [datetime]) ; dans une chaîne entre guillemets doubles, une propriété s'insère avec $( ) ; l'accent grave est le caractère d'échappement.",
    "Un tableau s'écrit @(...) et s'indexe à partir de 0 ; une table de hachage @{ clé = valeur } sert de dictionnaire et au splatting (@params).",
    "[PSCustomObject]@{ ... } construit des objets de rapport aux propriétés choisies, exportables comme ceux des cmdlets.",
    "if, switch (-Wildcard, -Regex), foreach, for, while et do...until structurent le script ; foreach (instruction) et ForEach-Object (cmdlet) ne sont pas interchangeables.",
    "Une fonction avancée ([CmdletBinding()], param() avec Mandatory, ValidateSet, ValidateRange, ValidatePattern) se comporte comme une cmdlet et doit renvoyer des objets.",
    "Write-Host n'alimente pas le pipeline : utiliser Write-Output, Write-Verbose, Write-Warning et Write-Error.",
    "Les erreurs non bloquantes ne déclenchent pas catch : pas de try sans -ErrorAction Stop ; finally s'exécute toujours ; throw relance l'erreur.",
    "La communication à distance repose sur WinRM (TCP 5985/5986), activé par défaut sur Windows Server, à activer sur les postes (Enable-PSRemoting ou GPO).",
    "Invoke-Command exécute un bloc de script en parallèle sur plusieurs machines ; $using: transmet une variable locale ; les résultats portent la propriété PSComputerName.",
    "Get-WinEvent -FilterHashtable filtre les journaux à la source ; Get-EventLog est propre à la version 5.1.",
    "Les mots de passe se saisissent avec Read-Host -AsSecureString ou Get-Credential, jamais en clair dans un script ; les modifications en masse se testent d'abord avec -WhatIf."
  ],
  glossaire: [
    { terme: "Script .ps1", definition: "Fichier texte contenant des commandes PowerShell, exécuté par powershell.exe ou pwsh.exe selon la stratégie d'exécution." },
    { terme: "Bloc d'aide", definition: "Commentaire structuré (.SYNOPSIS, .DESCRIPTION, .EXAMPLE) en tête de script ou de fonction, affiché par Get-Help." },
    { terme: "Sous-expression", definition: "Syntaxe $( ) qui évalue une expression à l'intérieur d'une chaîne entre guillemets doubles." },
    { terme: "Table de hachage", definition: "Collection de paires clé-valeur notée @{ clé = valeur }, utilisée comme dictionnaire ou pour le splatting." },
    { terme: "Splatting", definition: "Technique qui consiste à passer à une cmdlet une table de hachage de paramètres avec la notation @nom." },
    { terme: "PSCustomObject", definition: "Objet personnalisé créé à partir d'une table de hachage, utilisé pour produire des rapports aux propriétés choisies." },
    { terme: "Fonction avancée", definition: "Fonction dotée de [CmdletBinding()] et d'un bloc param() validé, qui se comporte comme une cmdlet." },
    { terme: "Attribut de validation", definition: "Contrainte placée sur un paramètre (ValidateSet, ValidateRange, ValidatePattern) et vérifiée avant l'exécution." },
    { terme: "Erreur non bloquante", definition: "Erreur qui affiche un message mais laisse la cmdlet continuer ; elle n'est pas interceptée par catch sans -ErrorAction Stop." },
    { terme: "try / catch / finally", definition: "Structure qui exécute un bloc risqué (try), traite les erreurs bloquantes (catch) et exécute toujours un bloc final (finally)." },
    { terme: "WinRM", definition: "Windows Remote Management : service Windows qui implémente WS-Management et porte la communication à distance PowerShell (ports TCP 5985 et 5986)." },
    { terme: "Invoke-Command", definition: "Cmdlet qui exécute un bloc de script ou un script sur une ou plusieurs machines distantes, en parallèle." },
    { terme: "$using:", definition: "Préfixe qui transmet la valeur d'une variable locale à un bloc de script exécuté à distance." },
    { terme: "Double saut (double hop)", definition: "Limitation qui empêche par défaut une session distante de s'authentifier auprès d'une troisième machine." },
    { terme: "SecureString", definition: "Chaîne chiffrée en mémoire utilisée pour manipuler un mot de passe sans l'exposer en clair." }
  ],
  videos: [
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels en français sur les scripts PowerShell d'administration : comptes, services, journaux, Active Directory." },
    { type: "recherche", titre: "PowerShell script fonction param try catch tutoriel français", detail: "Écrire des fonctions avancées et gérer les erreurs correctement." },
    { type: "recherche", titre: "PowerShell Invoke-Command Enter-PSSession WinRM remoting", detail: "Mettre en place et utiliser la communication à distance sur plusieurs machines." },
    { type: "recherche", titre: "PowerShell PSCustomObject export csv inventaire", detail: "Construire un rapport d'inventaire et l'exporter proprement." },
    { type: "recherche", titre: "Get-WinEvent FilterHashtable 4625 PowerShell", detail: "Analyser les journaux de sécurité Windows en PowerShell." }
  ]
});

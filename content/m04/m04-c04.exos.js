COURSE.registerExos({
  id: "m04-c04",
  exercices: [
    {
      titre: "Prédire l'affichage : variables, chaînes et collections",
      niveau: 1,
      enonce: `
<p>Sur SRV-FIC01, le service Spooler est en cours d'exécution. Un technicien exécute les lignes suivantes dans l'ordre. Écrivez ce qu'affiche chacune des lignes numérotées, puis justifiez.</p>
<pre><code class="lang-powershell">$serveurs = @('SRV-DC01', 'SRV-DC02', 'SRV-FIC01')
$svc = Get-Service -Name Spooler
[int]$nbPostes = '40'
$ip = @{ 'SRV-DC01' = '10.10.10.10'; 'SRV-FIC01' = '10.10.10.20' }

$serveurs[1]                                     # 1
$serveurs[-1]                                    # 2
'Service : $($svc.Name)'                         # 3
"Service : $svc.Name"                            # 4
"Service : $($svc.Name) ($($svc.Status))"        # 5
$nbPostes + 10                                   # 6
'40' + 10                                        # 7
10 + '40'                                        # 8
"{0} postes, poste n° {1:D3}" -f $nbPostes, 7    # 9
$ip['SRV-FIC01']                                 # 10
$ip.ContainsKey('SRV-LNX01')                     # 11
$serveurs -contains 'srv-dc02'                   # 12
'Poste de l''agence'                             # 13</code></pre>`,
      correction: `
<pre class="terminal">SRV-DC02
SRV-FIC01
Service : $($svc.Name)
Service : System.ServiceProcess.ServiceController.Name
Service : Spooler (Running)
50
4010
50
40 postes, poste n° 007
10.10.10.20
False
True
Poste de l'agence</pre>
<ul>
  <li><strong>1 et 2</strong> : les indices commencent à 0 ; l'indice -1 désigne le dernier élément.</li>
  <li><strong>3</strong> : entre guillemets simples, rien n'est remplacé, pas même une sous-expression.</li>
  <li><strong>4</strong> : le piège classique. Dans une chaîne entre guillemets doubles, seul <code>$svc</code> est remplacé, par la conversion en texte de l'objet (son nom de type), suivi du texte littéral <code>.Name</code>.</li>
  <li><strong>5</strong> : la sous-expression <code>$( )</code> évalue l'expression complète : c'est la bonne écriture dès qu'il y a un point, un crochet ou un calcul.</li>
  <li><strong>6</strong> : <code>[int]</code> a converti la chaîne <code>'40'</code> en entier lors de l'affectation : 40 + 10 = 50.</li>
  <li><strong>7 et 8</strong> : l'opérateur <code>+</code> suit le type de l'opérande de <strong>gauche</strong>. À gauche une chaîne : concaténation, « 4010 ». À gauche un entier : la chaîne est convertie en nombre, 50. Cette règle explique bien des surprises après un <code>Import-Csv</code>, qui ne produit que des chaînes.</li>
  <li><strong>9</strong> : l'opérateur <code>-f</code> remplace <code>{0}</code> et <code>{1}</code> ; le format <code>D3</code> écrit l'entier sur trois chiffres, comme <code>%03d</code> en Bash.</li>
  <li><strong>10 et 11</strong> : accès à une table de hachage par sa clé ; <code>ContainsKey</code> teste l'existence d'une clé.</li>
  <li><strong>12</strong> : <code>-contains</code> teste l'appartenance d'une valeur à un tableau et, comme tous les opérateurs de comparaison, ignore la casse (<code>-ccontains</code> la respecterait).</li>
  <li><strong>13</strong> : dans une chaîne entre guillemets simples, l'apostrophe se double.</li>
</ul>
<p><strong>Erreurs fréquentes</strong> : répondre « Service : Spooler » à la ligne 4 ; croire que <code>'40' + 10</code> vaut 50 ; utiliser <code>-contains</code> pour chercher un fragment de texte dans une chaîne (c'est <code>-like</code> ou <code>-match</code>).</p>`
    },
    {
      titre: "Erreurs bloquantes ou non bloquantes : quand catch s'exécute-t-il ?",
      niveau: 2,
      enonce: `
<p>Le service <code>Bidon</code> n'existe pas et le dossier <code>C:&#92;Inexistant</code> non plus. Pour chaque extrait, exécuté dans une console neuve, indiquez exactement ce qui s'affiche (messages en rouge compris) et si le bloc <code>catch</code> s'exécute.</p>
<pre><code class="lang-powershell"># A
try {
    Get-Service -Name Spooler, Bidon, W32Time | Select-Object -ExpandProperty Name
    'Fin du try'
} catch { "Catch : $($_.Exception.Message)" }

# B
try {
    Get-Service -Name Spooler, Bidon, W32Time -ErrorAction Stop | Select-Object -ExpandProperty Name
    'Fin du try'
} catch { "Catch : $($_.Exception.Message)" }

# C
$Error.Clear()
Get-ChildItem -Path C:&#92;Inexistant -ErrorAction SilentlyContinue
"Erreurs enregistrées : $($Error.Count)"

# D
try { throw 'Panne simulée' } catch { "Catch : $($_.Exception.Message)" } finally { 'Finally' }

# E
'Spooler', 'Bidon' | ForEach-Object {
    try {
        Get-Service -Name $_ -ErrorAction Stop | Out-Null
        "$_ : OK"
    } catch {
        "Erreur sur le service : $_"
    }
}</code></pre>`,
      correction: `
<pre class="terminal">Get-Service : Impossible de trouver un service assorti du nom « Bidon ».
Spooler
W32Time
Fin du try
Catch : Impossible de trouver un service assorti du nom « Bidon ».
Erreurs enregistrées : 1
Catch : Panne simulée
Finally
Spooler : OK
Erreur sur le service : Impossible de trouver un service assorti du nom « Bidon ».</pre>
<ul>
  <li><strong>A</strong> : « service introuvable » est une erreur <strong>non bloquante</strong>. Elle s'affiche en rouge, mais <code>Get-Service</code> continue avec <code>W32Time</code>, puis <code>'Fin du try'</code> s'exécute. Le <code>catch</code> n'est <strong>jamais</strong> exécuté : un script qui compte sur lui pour détecter le problème ne voit rien.</li>
  <li><strong>B</strong> : <code>-ErrorAction Stop</code> transforme l'erreur en erreur bloquante : l'exécution saute immédiatement dans le <code>catch</code>. Ni <code>W32Time</code> ni « Fin du try » ne s'affichent ; dans cet essai, même <code>Spooler</code> n'a pas eu le temps d'atteindre l'affichage.</li>
  <li><strong>C</strong> : <code>SilentlyContinue</code> masque le message mais l'erreur est quand même enregistrée dans <code>$Error</code>. C'est l'équivalent de <code>2&gt;/dev/null</code>, avec un historique en plus.</li>
  <li><strong>D</strong> : <code>throw</code> crée une erreur bloquante ; le bloc <code>finally</code> s'exécute dans tous les cas, après le <code>catch</code>.</li>
  <li><strong>E</strong> : dans le <code>catch</code>, <code>$_</code> ne désigne plus l'objet du pipeline mais <strong>l'erreur</strong>. Le message affiche donc le texte de l'erreur au lieu du nom du service. Correction : copier l'objet avant le <code>try</code> (<code>$nom = $_</code>) et utiliser <code>$nom</code> dans le <code>catch</code>.</li>
</ul>
<p><strong>Règle à retenir</strong> : pas de <code>try</code> sans <code>-ErrorAction Stop</code> sur les cmdlets qu'il protège (ou <code>$ErrorActionPreference = 'Stop'</code> en tête de script). Et sauvegardez <code>$_</code> dans une variable nommée avant d'entrer dans un <code>try</code> au sein d'un pipeline.</p>
<p><strong>Erreurs fréquentes</strong> : penser que tout message rouge déclenche <code>catch</code> ; utiliser <code>SilentlyContinue</code> pour « faire taire » une erreur que le script devrait traiter ; confondre <code>$_</code> du pipeline et <code>$_</code> du <code>catch</code>.</p>`
    },
    {
      titre: "Corriger un script de surveillance de l'espace disque",
      niveau: 2,
      enonce: `
<p>Un collègue a écrit <code>C:&#92;Scripts&#92;Verif-Espace.ps1</code> pour signaler les disques des serveurs dont l'espace libre passe sous 15 %. Le fichier <code>C:&#92;Scripts&#92;serveurs.txt</code> contient <code>SRV-DC01</code>, <code>SRV-DC02</code>, <code>SRV-FIC01</code> et <code>SRV-ANCIEN01</code> (serveur retiré du réseau). Le disque D: de SRV-FIC01 n'a plus que 8 % d'espace libre.</p>
<pre><code class="lang-powershell"># Verif-Espace.ps1 : alerte si un disque d'un serveur a moins de N % d'espace libre
$serveurs = Get-Content C:&#92;Scripts&#92;serveurs.txt
param(
    [int]$SeuilPourcent = 15
)
$motDePasse = 'MotDePasseEnClair'
$cred = New-Object System.Management.Automation.PSCredential('DURAND&#92;adm.dupont', (ConvertTo-SecureString $motDePasse -AsPlainText -Force))

foreach ($serveur in $serveurs) {
    try {
        $disques = Invoke-Command -ComputerName $serveur -Credential $cred -ScriptBlock {
            Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3' |
                Where-Object { ($_.FreeSpace / $_.Size * 100) -lt $SeuilPourcent }
        }
        foreach ($d in $disques) {
            Write-Host "ALERTE $serveur : $d.DeviceID libre à $($d.FreeSpace / $d.Size * 100) %"
        }
    } catch {
        Write-Host "$serveur injoignable"
    }
}</code></pre>
<p>Premier lancement :</p>
<pre class="terminal">PS C:&#92;Scripts&gt; .&#92;Verif-Espace.ps1
param : Le terme « param » n'est pas reconnu comme nom d'applet de commande, fonction, fichier de script ou programme exécutable.</pre>
<p>Le collègue déplace alors la ligne <code>$serveurs = ...</code> sous le bloc <code>param()</code>. Le script s'exécute : un message rouge concernant SRV-ANCIEN01 s'affiche, mais aucune alerte et aucun « injoignable ». Relevez tous les défauts (au moins sept) et proposez une version corrigée qui renvoie des <strong>objets</strong> exploitables.</p>`,
      correction: `
<p><strong>Les défauts</strong></p>
<ol>
  <li><strong><code>param()</code> n'est pas en tête</strong> : un bloc <code>param</code> doit être la première instruction du script (après les commentaires et les directives <code>#Requires</code>) ; ailleurs, PowerShell le prend pour une commande nommée <code>param</code>.</li>
  <li><strong>Un mot de passe en clair dans le script</strong> : quiconque lit le fichier, une copie ou une sauvegarde le connaît. On demande les identifiants avec <code>Get-Credential</code> et on les passe en paramètre, ou on s'appuie sur la session du compte d'administration (Kerberos en domaine).</li>
  <li><strong><code>$SeuilPourcent</code> dans le bloc distant</strong> : le bloc s'exécute sur le serveur, qui ne connaît pas cette variable. Elle y vaut <code>$null</code>, et aucun pourcentage n'est « inférieur à rien » : aucune alerte ne peut jamais sortir. Il faut <code>$using:SeuilPourcent</code>.</li>
  <li><strong><code>try</code> sans <code>-ErrorAction Stop</code></strong> : l'échec de connexion à SRV-ANCIEN01 est une erreur non bloquante ; le <code>catch</code> ne s'exécute pas. Le message rouge passe inaperçu dans une tâche planifiée.</li>
  <li><strong><code>"$d.DeviceID"</code></strong> dans une chaîne : affiche la conversion de l'objet entier suivie de « .DeviceID » ; il faut <code>$($d.DeviceID)</code>. Le pourcentage n'est pas arrondi.</li>
  <li><strong><code>Write-Host</code></strong> : le résultat n'est pas un objet ; il ne peut être ni filtré, ni trié, ni exporté, et il est perdu dans une tâche planifiée.</li>
  <li><strong>Une boucle <code>foreach</code> autour d'<code>Invoke-Command</code></strong> : les serveurs sont interrogés l'un après l'autre, alors qu'<code>Invoke-Command</code> accepte une liste et travaille en parallèle.</li>
  <li><strong>Pas de bloc d'aide, chemin de <code>serveurs.txt</code> codé en dur, alias implicites</strong> (<code>Get-Content</code> sans <code>-Path</code> n'est pas une faute, mais un script doit être explicite).</li>
</ol>
<p><strong>Version corrigée</strong></p>
<pre><code class="lang-powershell">&lt;#
.SYNOPSIS
    Signale les disques des serveurs dont l'espace libre passe sous un seuil.
.DESCRIPTION
    Interroge en parallèle les serveurs listés dans serveurs.txt (un nom par ligne, dans le
    dossier du script) et renvoie un objet par disque local, avec une propriété Alerte.
.PARAMETER SeuilPourcent
    Pourcentage d'espace libre en dessous duquel un disque est en alerte (15 par défaut).
.PARAMETER Credential
    Identifiants facultatifs, demandés avec Get-Credential ; jamais écrits dans le script.
.EXAMPLE
    .&#92;Verif-Espace.ps1 -SeuilPourcent 10 | Where-Object Alerte
#&gt;
[CmdletBinding()]
param(
    [ValidateRange(1, 99)]
    [int]$SeuilPourcent = 15,

    [System.Management.Automation.PSCredential]$Credential
)

$serveurs = Get-Content -Path (Join-Path -Path $PSScriptRoot -ChildPath 'serveurs.txt')

$params = @{
    ComputerName  = $serveurs
    ErrorAction   = 'SilentlyContinue'
    ErrorVariable = 'injoignables'
    ScriptBlock   = {
        $seuil = $using:SeuilPourcent
        Get-CimInstance -ClassName Win32_LogicalDisk -Filter 'DriveType=3' |
            ForEach-Object {
                $librePct = [math]::Round($_.FreeSpace / $_.Size * 100, 1)
                [PSCustomObject]@{
                    Lecteur  = $_.DeviceID
                    LibreGo  = [math]::Round($_.FreeSpace / 1GB, 1)
                    LibrePct = $librePct
                    Alerte   = $librePct -lt $seuil
                }
            }
    }
}
if ($Credential) {
    $params.Credential = $Credential
}

Invoke-Command @params | Select-Object PSComputerName, Lecteur, LibreGo, LibrePct, Alerte

foreach ($erreur in $injoignables) {
    Write-Warning "Injoignable : $($erreur.TargetObject)"
}</code></pre>
<pre class="terminal">PS C:&#92;Scripts&gt; .&#92;Verif-Espace.ps1 | Format-Table
AVERTISSEMENT : Injoignable : SRV-ANCIEN01

PSComputerName Lecteur LibreGo LibrePct Alerte
-------------- ------- ------- -------- ------
SRV-DC01       C:         38,4     60,2  False
SRV-DC02       C:         40,1     62,9  False
SRV-FIC01      C:         27,3     42,8  False
SRV-FIC01      D:         39,6      8,1   True

PS C:&#92;Scripts&gt; .&#92;Verif-Espace.ps1 -Credential (Get-Credential DURAND&#92;adm.dupont) | Where-Object Alerte</pre>
<p><strong>Points clés :</strong></p>
<ul>
  <li><strong>Le splatting</strong> (<code>Invoke-Command @params</code>) rend lisible un appel à nombreux paramètres et permet d'ajouter <code>Credential</code> seulement s'il a été fourni.</li>
  <li><strong><code>$seuil = $using:SeuilPourcent</code></strong> en première ligne du bloc distant : la valeur locale est transmise une fois, puis utilisée normalement.</li>
  <li><strong><code>-ErrorAction SilentlyContinue -ErrorVariable injoignables</code></strong> : un serveur injoignable n'interrompt pas l'inventaire des autres, et la liste des échecs est récupérée pour être signalée par <code>Write-Warning</code>. Ici, on ne veut pas de <code>try</code> global, qui arrêterait tout au premier serveur éteint.</li>
  <li><strong>Des objets en sortie</strong> : l'appelant choisit de filtrer (<code>Where-Object Alerte</code>), d'afficher (<code>Format-Table</code>) ou d'exporter (<code>Export-Csv</code>). La propriété <code>PSComputerName</code> est ajoutée automatiquement par <code>Invoke-Command</code>.</li>
  <li><strong>Le calcul est fait côté serveur</strong> : seuls quatre petits champs reviennent par le réseau, ce qui respecte le principe « filtrer côté distant ».</li>
</ul>`
    },
    {
      titre: "Écrire une fonction avancée de recommandations pour le parc",
      niveau: 2,
      enonce: `
<p>L'inventaire des postes de Transports Durand est exporté chaque mois dans un fichier CSV à point-virgule. Extrait de <code>C:&#92;Rapports&#92;inventaire-siege.csv</code> :</p>
<pre class="terminal">Nom;Site;Build;MemoireGo;LibreCGo;DateAchat
PC-SIE-001;Lyon;26100;16;120;2023-03-15
PC-SIE-002;Lyon;22631;8;12;2019-06-02
PC-SIE-003;Lyon;19045;8;40;2018-09-20
PC-GRE-001;Grenoble;26100;8;25;2022-01-10
PC-GRE-002;Grenoble;26200;32;210;2025-02-03</pre>
<p>Écrivez la fonction avancée <code>Get-RecommandationPoste</code> :</p>
<ol>
  <li>paramètres : <code>-Chemin</code> (obligatoire, non vide), <code>-Site</code> (Lyon, Grenoble ou Tous ; Tous par défaut), <code>-AgeMaxAns</code> (entier de 1 à 10 ; 5 par défaut) ;</li>
  <li>si le fichier n'existe pas, la fonction déclenche une erreur bloquante explicite ;</li>
  <li>pour chaque poste (du site demandé), elle calcule l'âge en années entières et liste les actions : build inférieur à 22000 (Windows 10) → « Migrer vers Windows 11 » ; build de 22000 à 26099 → « Mettre à jour vers 24H2 ou plus » ; mémoire inférieure à 16 Go → « Passer à 16 Go » ; moins de 20 Go libres sur C: → « Libérer de l'espace sur C: » ; âge supérieur ou égal à <code>AgeMaxAns</code> → « Prévoir le remplacement » ;</li>
  <li>elle renvoie un objet par poste : Nom, Site, Build, MemoireGo, AgeAns, Actions (actions séparées par « ; », ou « Aucune »).</li>
</ol>
<p>Donnez ensuite la commande qui exporte dans un CSV pour Excel les seuls postes du siège nécessitant au moins une action.</p>`,
      correction: `
<pre><code class="lang-powershell">function Get-RecommandationPoste {
    &lt;#
    .SYNOPSIS
        Propose les actions de maintenance de chaque poste d'un inventaire CSV.
    .EXAMPLE
        Get-RecommandationPoste -Chemin C:&#92;Rapports&#92;inventaire-siege.csv -Site Lyon
    #&gt;
    [CmdletBinding()]
    param(
        [Parameter(Mandatory)]
        [ValidateNotNullOrEmpty()]
        [string]$Chemin,

        [ValidateSet('Lyon', 'Grenoble', 'Tous')]
        [string]$Site = 'Tous',

        [ValidateRange(1, 10)]
        [int]$AgeMaxAns = 5
    )

    if (-not (Test-Path -Path $Chemin)) {
        throw "Inventaire introuvable : $Chemin"
    }

    $postes = Import-Csv -Path $Chemin -Delimiter ';'
    if ($Site -ne 'Tous') {
        $postes = $postes | Where-Object Site -eq $Site
    }

    foreach ($poste in $postes) {
        $build   = [int]$poste.Build
        $memoire = [int]$poste.MemoireGo
        $libre   = [int]$poste.LibreCGo
        $age     = [math]::Floor(((Get-Date) - [datetime]$poste.DateAchat).TotalDays / 365.25)

        $actions = @()
        if ($build -lt 22000) {
            $actions += 'Migrer vers Windows 11'
        } elseif ($build -lt 26100) {
            $actions += 'Mettre à jour vers 24H2 ou plus'
        }
        if ($memoire -lt 16) { $actions += 'Passer à 16 Go' }
        if ($libre -lt 20)   { $actions += 'Libérer de l''espace sur C:' }
        if ($age -ge $AgeMaxAns) { $actions += 'Prévoir le remplacement' }

        $texte = 'Aucune'
        if ($actions.Count -gt 0) {
            $texte = $actions -join ' ; '
        }

        [PSCustomObject]@{
            Nom       = $poste.Nom
            Site      = $poste.Site
            Build     = $build
            MemoireGo = $memoire
            AgeAns    = $age
            Actions   = $texte
        }
    }
}

# Export des postes du siège à traiter
Get-RecommandationPoste -Chemin C:&#92;Rapports&#92;inventaire-siege.csv -Site Lyon |
    Where-Object Actions -ne 'Aucune' |
    Export-Csv -Path C:&#92;Rapports&#92;actions-lyon.csv -Delimiter ';' -NoTypeInformation -Encoding UTF8</code></pre>
<p>Résultat sur l'extrait, le 14 novembre 2026 :</p>
<pre class="terminal">PS C:&#92;&gt; Get-RecommandationPoste -Chemin C:&#92;Rapports&#92;inventaire-siege.csv | Format-Table -AutoSize

Nom        Site     Build MemoireGo AgeAns Actions
---        ----     ----- --------- ------ -------
PC-SIE-001 Lyon     26100        16      3 Aucune
PC-SIE-002 Lyon     22631         8      7 Mettre à jour vers 24H2 ou plus ; Passer à 16 Go ; Libérer de l'espace sur C: ; Prévoir le remplacement
PC-SIE-003 Lyon     19045         8      8 Migrer vers Windows 11 ; Passer à 16 Go ; Prévoir le remplacement
PC-GRE-001 Grenoble 26100         8      4 Passer à 16 Go
PC-GRE-002 Grenoble 26200        32      1 Aucune

PS C:&#92;&gt; Get-RecommandationPoste -Chemin C:&#92;Rapports&#92;inventaire-siege.csv -Site Paris
Get-RecommandationPoste : Impossible de valider l'argument sur le paramètre « Site ». L'argument « Paris » n'appartient pas au jeu « Lyon;Grenoble;Tous » spécifié par l'attribut ValidateSet.</pre>
<p><strong>Points clés :</strong></p>
<ul>
  <li><strong>Les attributs de validation</strong> rejettent <code>-Site Paris</code> ou <code>-AgeMaxAns 20</code> <em>avant</em> toute exécution, avec un message explicite ; <code>ValidateSet</code> propose en plus les valeurs avec <kbd>Tab</kbd>.</li>
  <li><strong><code>throw</code></strong> produit une erreur bloquante : l'appelant peut l'intercepter avec <code>try</code>/<code>catch</code>, sans <code>-ErrorAction Stop</code>.</li>
  <li><strong>Les conversions <code>[int]</code> et <code>[datetime]</code></strong> sont indispensables : <code>Import-Csv</code> ne produit que des chaînes, et <code>'8' -lt 16</code> comparerait des textes. Soustraire deux dates donne une durée (<code>TimeSpan</code>) dont <code>TotalDays</code> divisé par 365,25 donne l'âge.</li>
  <li><strong><code>if</code> / <code>elseif</code></strong> pour le build : un poste ne peut recevoir qu'une des deux recommandations de système.</li>
  <li><strong>Un objet par poste</strong> : la fonction ne formate rien et n'exporte rien elle-même ; c'est l'appelant qui filtre et exporte. Elle reste ainsi réutilisable (rapport, ticket, tableau de bord).</li>
  <li><strong><code>$actions += ...</code></strong> est acceptable ici : quelques éléments par poste.</li>
</ul>
<p><strong>Remarque</strong> : si le CSV avait été produit par <code>Export-Csv</code> sur un système en français, les nombres décimaux contiendraient une virgule (<code>120,5</code>) et <code>[double]'120,5'</code> donnerait <strong>1205</strong>, sans aucune erreur : les conversions de PowerShell utilisent la culture invariante, dans laquelle la virgule est un séparateur de milliers. Gardez des entiers dans les inventaires, ou convertissez explicitement avec la culture française : <code>[double]::Parse('120,5', [cultureinfo]'fr-FR')</code>.</p>
<p><strong>Erreurs fréquentes</strong> : oublier les conversions de type ; afficher les résultats avec <code>Write-Host</code> ou <code>Format-Table</code> dans la fonction ; tester l'existence du fichier après <code>Import-Csv</code>, qui a déjà échoué ; écrire <code>-Site</code> sans <code>ValidateSet</code> et laisser passer une faute de frappe comme « Lyonn », qui ne correspondrait à aucun poste sans le moindre message d'erreur (une simple différence de casse, « lyon », est en revanche acceptée, car <code>ValidateSet</code> et <code>-eq</code> ignorent la casse).</p>`
    },
    {
      titre: "Contrôler et relancer les services de plusieurs serveurs",
      niveau: 3,
      enonce: `
<p>Après chaque nuit de mises à jour, l'administrateur de Transports Durand veut vérifier sur ses serveurs Windows que les services critiques tournent, relancer ceux qui sont arrêtés et conserver un rapport. Écrivez le script <code>C:&#92;Scripts&#92;Controle-Services.ps1</code> :</p>
<ol>
  <li>bloc d'aide complet et <code>#Requires -Version 5.1</code> ;</li>
  <li>paramètres : <code>-ComputerName</code> (obligatoire, tableau, chaque nom conforme à la convention du parc ou égal à <code>localhost</code> pour les essais), <code>-Service</code> (par défaut Spooler, W32Time et LanmanServer), le commutateur <code>-Relancer</code>, <code>-DossierRapport</code> (par défaut <code>C:&#92;Rapports</code>, créé s'il n'existe pas) ;</li>
  <li>exécution en parallèle par <code>Invoke-Command</code> ; sur chaque machine et pour chaque service : état initial, tentative de démarrage si le service est arrêté et que <code>-Relancer</code> est présent, état final ; un service absent est signalé « Absent » ;</li>
  <li>les machines injoignables n'interrompent pas le traitement : elles apparaissent dans le rapport avec l'état « Injoignable » et font l'objet d'un avertissement ;</li>
  <li>rapport CSV daté (année, mois, jour, heure, minute) pour Excel, et une ligne de synthèse ajoutée au journal <code>controle-services.log</code> du même dossier ;</li>
  <li>le script renvoie les objets du rapport.</li>
</ol>`,
      correction: `
<pre><code class="lang-powershell">&lt;#
.SYNOPSIS
    Contrôle des services critiques sur plusieurs machines, avec relance facultative.
.DESCRIPTION
    Interroge en parallèle les machines indiquées par WinRM. Pour chaque service, renvoie
    l'état initial, l'action menée et l'état final. Les machines injoignables figurent aussi
    dans le rapport CSV, enregistré dans le dossier de rapports, et une ligne de synthèse
    est ajoutée au journal controle-services.log.
.PARAMETER ComputerName
    Machines à contrôler (PC-SIE-001, SRV-FIC01, localhost pour un essai local).
.PARAMETER Service
    Noms des services à contrôler.
.PARAMETER Relancer
    Tente de démarrer les services arrêtés.
.EXAMPLE
    .&#92;Controle-Services.ps1 -ComputerName SRV-FIC01, SRV-DC01 -Relancer
.NOTES
    Auteur : adm.dupont - Service Informatique, Transports Durand
#&gt;
#Requires -Version 5.1
[CmdletBinding()]
param(
    [Parameter(Mandatory)]
    [ValidatePattern('^(PC-(SIE|GRE)-&#92;d{3}|SRV-[A-Z]+&#92;d{2}|localhost)$')]
    [string[]]$ComputerName,

    [ValidateNotNullOrEmpty()]
    [string[]]$Service = @('Spooler', 'W32Time', 'LanmanServer'),

    [switch]$Relancer,

    [string]$DossierRapport = 'C:&#92;Rapports'
)

if (-not (Test-Path -Path $DossierRapport)) {
    New-Item -ItemType Directory -Path $DossierRapport | Out-Null
}
$journal = Join-Path -Path $DossierRapport -ChildPath 'controle-services.log'
$relancerDemande = $Relancer.IsPresent

# Bloc exécuté sur chaque machine distante
$bloc = {
    foreach ($nom in $using:Service) {
        try {
            $svc = Get-Service -Name $nom -ErrorAction Stop
        } catch {
            [PSCustomObject]@{ Service = $nom; EtatInitial = 'Absent'; Action = 'Aucune'; EtatFinal = 'Absent' }
            continue
        }
        $etatInitial = $svc.Status.ToString()
        $action = 'Aucune'
        if ($svc.Status -ne 'Running' -and $using:relancerDemande) {
            try {
                Start-Service -InputObject $svc -ErrorAction Stop
                $action = 'Relancé'
            } catch {
                $action = "Échec : $($_.Exception.Message)"
            }
            $svc.Refresh()
        }
        [PSCustomObject]@{
            Service     = $nom
            EtatInitial = $etatInitial
            Action      = $action
            EtatFinal   = $svc.Status.ToString()
        }
    }
}

$paramsDistants = @{
    ComputerName  = $ComputerName
    ScriptBlock   = $bloc
    ErrorAction   = 'SilentlyContinue'
    ErrorVariable = 'injoignables'
}
$resultats = Invoke-Command @paramsDistants
$lignes = @($resultats | Select-Object PSComputerName, Service, EtatInitial, Action, EtatFinal)

foreach ($erreur in $injoignables) {
    Write-Warning "Injoignable : $($erreur.TargetObject)"
    $lignes += [PSCustomObject]@{
        PSComputerName = $erreur.TargetObject
        Service        = '*'
        EtatInitial    = 'Injoignable'
        Action         = 'Aucune'
        EtatFinal      = 'Injoignable'
    }
}

$rapport = Join-Path -Path $DossierRapport -ChildPath ('services-{0:yyyyMMdd-HHmm}.csv' -f (Get-Date))
$lignes | Export-Csv -Path $rapport -Delimiter ';' -NoTypeInformation -Encoding UTF8

$nbRelances = @($lignes | Where-Object Action -eq 'Relancé').Count
$modele = '{0:yyyy-MM-dd HH:mm:ss} {1} machine(s), {2} injoignable(s), {3} relance(s), rapport {4}'
$synthese = $modele -f (Get-Date), $ComputerName.Count, $injoignables.Count, $nbRelances, $rapport
Add-Content -Path $journal -Value $synthese -Encoding UTF8

$lignes</code></pre>
<pre class="terminal">PS C:&#92;Scripts&gt; .&#92;Controle-Services.ps1 -ComputerName SRV-FIC01, SRV-DC01, SRV-ANCIEN01 -Service Spooler, W32Time, Bidon -Relancer | Format-Table
AVERTISSEMENT : Injoignable : SRV-ANCIEN01

PSComputerName Service EtatInitial Action  EtatFinal
-------------- ------- ----------- ------  ---------
SRV-FIC01      Spooler Stopped     Relancé Running
SRV-FIC01      W32Time Running     Aucune  Running
SRV-FIC01      Bidon   Absent      Aucune  Absent
SRV-DC01       Spooler Running     Aucune  Running
SRV-DC01       W32Time Running     Aucune  Running
SRV-DC01       Bidon   Absent      Aucune  Absent
SRV-ANCIEN01   *       Injoignable Aucune  Injoignable</pre>
<p><strong>Points clés, bloc par bloc :</strong></p>
<ul>
  <li><strong><code>ValidatePattern</code> sur un tableau</strong> s'applique à chaque élément : une faute de frappe (<code>SRV-FIC1</code>) est refusée avant toute connexion. <code>&#92;d{3}</code> exige trois chiffres.</li>
  <li><strong><code>$relancerDemande = $Relancer.IsPresent</code></strong> : on transmet au bloc distant un simple booléen plutôt que l'objet commutateur, dont la version sérialisée ne se comporterait pas de façon fiable dans un test.</li>
  <li><strong>Le bloc distant</strong> ne connaît que les variables préfixées par <code>$using:</code>. Le <code>try</code> autour de <code>Get-Service -ErrorAction Stop</code> détecte un service absent ; <code>continue</code> passe au service suivant après avoir émis l'objet « Absent ».</li>
  <li><strong><code>$svc.Refresh()</code></strong> : l'objet service est une photographie prise au moment de <code>Get-Service</code> ; cette méthode relit l'état réel après la tentative de démarrage.</li>
  <li><strong><code>$svc.Status.ToString()</code></strong> : le texte « Running » voyage mieux que la valeur d'énumération, qui deviendrait un nombre dans certains exports.</li>
  <li><strong>Le splatting de <code>Invoke-Command</code></strong> avec <code>ErrorAction = 'SilentlyContinue'</code> et <code>ErrorVariable = 'injoignables'</code> (le nom de la variable, sans <code>$</code>) : les machines injoignables sont collectées sans interrompre les autres. La propriété <code>TargetObject</code> de chaque erreur contient le nom de la machine.</li>
  <li><strong><code>$lignes = @(...)</code></strong> garantit un tableau, même avec un seul résultat, auquel on ajoute les lignes « Injoignable ».</li>
  <li><strong>Le nom du rapport</strong> inclut l'heure et la minute : deux exécutions le même jour ne s'écrasent pas.</li>
  <li><strong>La sortie finale <code>$lignes</code></strong> renvoie des objets : l'appelant peut faire <code>| Where-Object Action -ne 'Aucune'</code>.</li>
</ul>
<p><strong>Prérequis et limites</strong> : WinRM actif sur les cibles (par défaut sur Windows Server), compte membre des Administrateurs de chaque machine. Les services à démarrage manuel arrêtés seront aussi relancés s'ils figurent dans la liste : choisissez <code>-Service</code> avec discernement. Les directives <code>exit</code>, la transcription et la planification de ce script relèvent du chapitre m04-c05.</p>
<p><strong>Erreurs fréquentes</strong> : oublier <code>$using:</code> (le bloc distant voit une liste de services vide et ne renvoie rien) ; utiliser <code>$_</code> dans le <code>catch</code> en croyant obtenir le nom du service ; mettre un <code>try</code> autour d'<code>Invoke-Command</code> avec <code>-ErrorAction Stop</code>, ce qui arrête tout au premier serveur éteint ; interroger les serveurs un par un dans une boucle <code>foreach</code>.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Avec $svc = Get-Service Spooler, qu'affiche \"Service : $svc.Name\" ?", choix: ["Service : Spooler", "Service : $svc.Name", "Service : System.ServiceProcess.ServiceController.Name", "Une erreur de syntaxe"], bonne: 2, explication: "Dans une chaîne entre guillemets doubles, seul $svc est remplacé (par le nom du type de l'objet) ; .Name reste du texte. Il faut écrire $($svc.Name). Le texte n'est pas laissé littéral (ce serait le cas entre guillemets simples) et aucune erreur n'est levée." },
      { q: "Comment écrire le texte Poste de l'agence dans une chaîne entre guillemets simples ?", choix: ["'Poste de l''agence'", "'Poste de l\\'agence'", "'Poste de l\"agence'", "C'est impossible, il faut des guillemets doubles"], bonne: 0, explication: "Dans une chaîne entre guillemets simples, l'apostrophe se double. La barre oblique inverse n'est pas un caractère d'échappement en PowerShell (c'est l'accent grave, qui n'agit d'ailleurs pas entre guillemets simples, où tout est littéral) ; un guillemet double à la place de l'apostrophe changerait le texte. Les guillemets doubles autour de toute la chaîne fonctionnent aussi, mais ne sont pas obligatoires." },
      { q: "Pourquoi éviter $resultats += ... dans une boucle qui traite des milliers d'éléments ?", choix: ["+= est interdit sur les tableaux", "+= convertit le tableau en chaîne", "+= ne fonctionne qu'avec des nombres", "+= recopie tout le tableau à chaque ajout ; il vaut mieux affecter directement la sortie de la boucle : $resultats = foreach (...) { ... }"], bonne: 3, explication: "Un tableau PowerShell a une taille fixe : += en crée un nouveau et y recopie tous les éléments, ce qui devient très lent sur de gros volumes. Collecter la sortie d'une boucle dans une variable produit directement le tableau. += fonctionne sur les tableaux, sans les convertir en chaîne." },
      { q: "Que fait Export-Csv @paramsExport, si $paramsExport est une table de hachage ?", choix: ["Elle exporte la table de hachage elle-même", "Elle passe chaque clé de la table comme paramètre nommé de la cmdlet (splatting)", "Elle provoque une erreur : il faut écrire $paramsExport", "Elle exporte un fichier par clé"], bonne: 1, explication: "La notation @nom transmet les paires clé-valeur comme paramètres nommés : c'est le splatting. Avec $paramsExport, la table serait passée comme une valeur unique au premier paramètre positionnel. Aucun fichier n'est créé par clé." },
      { q: "Un script déclare [Parameter(Mandatory)] [string]$ComputerName. On le lance sans ce paramètre dans une console. Que se passe-t-il ?", choix: ["Le script s'exécute avec une valeur vide", "PowerShell demande la valeur du paramètre avant l'exécution", "Le script plante au milieu de son exécution", "Le nom de la machine locale est utilisé"], bonne: 1, explication: "Un paramètre obligatoire absent est demandé de façon interactive avant le lancement ; rien ne s'exécute avec une valeur vide. Dans une tâche planifiée lancée avec -NonInteractive, la demande est impossible et l'exécution échoue immédiatement, ce qui est souhaitable. Aucune valeur par défaut implicite n'est utilisée." },
      { q: "Une fonction déclare [ValidateRange(1, 100)][int]$SeuilPourcent. On l'appelle avec -SeuilPourcent 150. Quand l'erreur se produit-elle ?", choix: ["Après l'exécution complète de la fonction", "Lors de la première utilisation de la variable", "Avant l'exécution de la fonction, lors de la liaison des paramètres", "Jamais : la valeur est ramenée à 100"], bonne: 2, explication: "Les attributs de validation sont vérifiés au moment de la liaison des paramètres, avant que la première instruction de la fonction ne s'exécute : aucune action partielle n'a lieu. PowerShell ne corrige jamais une valeur hors limites de lui-même." },
      { q: "Un script planifié affiche ses résultats avec Write-Host. Le rapport attendu est vide. Pourquoi ?", choix: ["Write-Host écrit directement à l'écran : son texte ne passe pas dans le pipeline et ne peut être ni exporté ni redirigé simplement", "Write-Host est interdit dans les tâches planifiées", "Write-Host n'affiche que les erreurs", "Write-Host exige d'être lancé en administrateur"], bonne: 0, explication: "Write-Host vise l'utilisateur devant la console ; dans une tâche planifiée, il n'y a personne et le texte ne rejoint pas le flux de sortie exploitable. On renvoie des objets (Write-Output ou l'objet seul) et on réserve Write-Verbose et Write-Warning aux messages. Write-Host n'est ni interdit, ni réservé aux erreurs ou aux administrateurs." },
      { q: "Un script de copie nocturne entoure Copy-Item d'un try/catch qui envoie une alerte. Des fichiers verrouillés n'ont pas été copiés, mais aucune alerte n'est partie. Que corrigez-vous ?", choix: ["Remplacer try/catch par if/else", "Ajouter un bloc finally", "Utiliser Move-Item au lieu de Copy-Item", "Ajouter -ErrorAction Stop à Copy-Item (ou $ErrorActionPreference = 'Stop')"], bonne: 3, explication: "Les erreurs de Copy-Item sur des fichiers verrouillés sont non bloquantes : elles n'entrent jamais dans catch. -ErrorAction Stop les rend bloquantes. Un bloc finally s'exécute toujours mais ne détecte rien, if/else ne voit pas l'erreur sans test explicite, et Move-Item aurait le même comportement, en plus dangereux." },
      { q: "Dans Get-Service | ForEach-Object { try { Start-Service -InputObject $_ -ErrorAction Stop } catch { \"Échec : $($_.Name)\" } }, pourquoi le nom du service n'apparaît-il pas dans le message d'échec ?", choix: ["Start-Service supprime la propriété Name", "-ErrorAction Stop vide le pipeline", "Dans le bloc catch, $_ désigne l'erreur interceptée, qui n'a pas de propriété Name", "Les guillemets doubles empêchent l'affichage des propriétés"], bonne: 2, explication: "$_ change de sens dans un catch : il contient l'enregistrement d'erreur. Il faut copier le service avant le try ($svc = $_) et utiliser $svc.Name. La sous-expression $( ) affiche bien les propriétés entre guillemets doubles, et ni Start-Service ni -ErrorAction ne modifient l'objet." },
      { q: "Quels ports TCP utilise WinRM pour la communication à distance PowerShell ?", choix: ["22 et 3389", "5985 (HTTP) et 5986 (HTTPS)", "135 et 445", "80 et 443"], bonne: 1, explication: "WinRM écoute sur 5985 en HTTP et 5986 en HTTPS. 22 est SSH (utilisable par PowerShell 7 avec -HostName) et 3389 le bureau à distance ; 135 et 445 concernent RPC et SMB ; 80 et 443 sont les ports web standard." },
      { q: "Ce code ne redémarre rien : $nom = 'Spooler'; Invoke-Command -ComputerName SRV-FIC01 -ScriptBlock { Restart-Service -Name $nom }. Pourquoi ?", choix: ["Restart-Service n'existe pas à distance", "Il manque -Credential", "Le bloc s'exécute sur SRV-FIC01, qui ne connaît pas $nom ; il faut écrire $using:nom", "Il faut mettre $nom entre guillemets simples"], bonne: 2, explication: "Le bloc de script est envoyé et exécuté sur la machine distante, dans une session qui ignore les variables locales : $nom y vaut $null. Le préfixe $using: transmet la valeur. Les identifiants ne sont pas en cause en domaine avec un compte autorisé, et des guillemets simples rendraient le texte littéral." },
      { q: "Sous PowerShell 7, Get-Service -Name Spooler -ComputerName SRV-FIC01 échoue avec « Impossible de trouver un paramètre correspondant au nom ComputerName ». Que faites-vous ?", choix: ["Réinstaller PowerShell 7", "Activer WinRM sur le poste local", "Remplacer -ComputerName par -TargetName", "Utiliser Invoke-Command -ComputerName SRV-FIC01 -ScriptBlock { Get-Service -Name Spooler }"], bonne: 3, explication: "Le paramètre -ComputerName de Get-Service n'existe que dans Windows PowerShell 5.1 ; PowerShell 7 passe par la communication à distance standard, Invoke-Command. Réinstaller n'y changerait rien, WinRM local n'est pas en cause et -TargetName est un paramètre de Test-Connection, pas de Get-Service." },
      { q: "Pourquoi utiliser Get-WinEvent -FilterHashtable @{ LogName = 'Security'; Id = 4625 } plutôt que Get-WinEvent -LogName Security | Where-Object Id -eq 4625 ?", choix: ["Parce que Where-Object ne connaît pas la propriété Id", "Parce que le filtrage est réalisé par le service de journalisation, à la source, ce qui est beaucoup plus rapide", "Parce que -FilterHashtable affiche les événements en couleur", "Parce que Where-Object exige PowerShell 7"], bonne: 1, explication: "Avec -FilterHashtable, seuls les événements voulus sont lus et convertis en objets : c'est le principe « filtrer à gauche », décisif sur un journal de sécurité de plusieurs centaines de milliers d'événements. Where-Object donnerait le même résultat, mais après avoir chargé tout le journal ; il fonctionne dans les deux versions." },
      { q: "Vous devez créer un compte local de maintenance par script. Comment gérer son mot de passe initial ?", choix: ["Le saisir avec Read-Host -AsSecureString au moment de l'exécution, ou le demander avec Get-Credential", "L'écrire dans une variable en tête de script, en commentant la ligne", "Le passer en argument : -MotDePasse 'xxx'", "Utiliser le même mot de passe que le compte adm.dupont"], bonne: 0, explication: "Read-Host -AsSecureString et Get-Credential font saisir le mot de passe sans jamais l'écrire dans le fichier. Un mot de passe dans le script, même commenté, ou en argument (visible dans l'historique et la liste des processus) finit toujours par fuiter ; réutiliser un mot de passe d'administration est une faute grave." }
    ]
  },
  tp: {
    titre: "Écrire des scripts PowerShell d'administration sur SRV-FIC01",
    duree: "2 h 30",
    objectif: "Écrire des scripts PowerShell documentés et paramétrés, gérer leurs erreurs, exécuter des commandes à distance par WinRM, puis automatiser des tâches courantes : services, comptes locaux et journaux d'événements.",
    materiel: [
      "Une VM Windows Server 2025 en version d'évaluation nommée SRV-FIC01 (4 Go de RAM, 60 Go de disque), en groupe de travail ou membre du domaine ad.durand-transports.example",
      "Le compte Administrateur intégré du serveur, ou adm.dupont s'il est membre du groupe Administrateurs",
      "Optionnel : une VM Windows 11 en version d'évaluation (PC-SIE-012) sur le même réseau pour l'étape 6",
      "Visual Studio Code avec l'extension PowerShell, ou le Bloc-notes, pour écrire les scripts"
    ],
    etapes: [
      { titre: "Préparer l'environnement de travail", html: `
<p>Ouvrez une console Windows PowerShell <strong>en tant qu'administrateur</strong> et préparez les dossiers :</p>
<pre><code class="lang-powershell">New-Item -ItemType Directory -Path C:&#92;Scripts, C:&#92;Rapports -Force | Out-Null
Get-ExecutionPolicy                      # RemoteSigned par défaut sur Windows Server
$PSVersionTable.PSVersion
Rename-Computer -NewName SRV-FIC01 -Restart   # seulement si la VM porte encore un nom aléatoire</code></pre>
<p><strong>Encodage</strong> : Windows PowerShell 5.1 lit un script UTF-8 <em>sans</em> marque d'ordre d'octets comme un texte ANSI ; les accents de vos messages deviennent alors illisibles (« ArrÃªtÃ© »). Dans Visual Studio Code, choisissez en bas à droite « UTF-8 with BOM » pour vos fichiers <code>.ps1</code> ; le Bloc-notes de Windows 11 propose « UTF-8 avec BOM » dans la boîte « Enregistrer sous ».</p>` },
      { titre: "Écrire un script documenté et paramétré", html: `
<p>Saisissez dans <code>C:&#92;Scripts&#92;Verif-Services.ps1</code> le squelette de la section 1 du chapitre m04-c04 (bloc d'aide, <code>#Requires</code>, <code>param()</code>), puis testez :</p>
<pre><code class="lang-powershell">Set-Location C:&#92;Scripts
Get-Help .&#92;Verif-Services.ps1 -Examples
.&#92;Verif-Services.ps1
.&#92;Verif-Services.ps1 -Service Spooler, W32Time, LanmanServer
Verif-Services.ps1                       # erreur : le répertoire courant n'est pas recherché</code></pre>
<pre class="terminal">Name         Status StartType
----         ------ ---------
Spooler     Running Automatic
W32Time     Running Automatic
LanmanServer Running Automatic</pre>
<p>Ouvrez ensuite une console <strong>non</strong> administrateur et lancez <code>C:&#92;Scripts&#92;Verif-Services.ps1</code> : la directive <code>#Requires -RunAsAdministrator</code> l'arrête immédiatement avec un message explicite.</p>` },
      { titre: "Manipuler variables, tableaux, tables de hachage et objets", html: `
<pre><code class="lang-powershell">$serveurs = @('SRV-DC01', 'SRV-DC02', 'SRV-FIC01')
$serveurs += 'SRV-SAV01'
$serveurs.Count ; $serveurs[-1]
$postes = 1..40 | ForEach-Object { 'PC-SIE-{0:D3}' -f $_ }
$postes[0] ; $postes[-1]
$ipServeurs = @{ 'SRV-DC01' = '10.10.10.10'; 'SRV-FIC01' = '10.10.10.20'; 'SRV-LNX01' = '10.10.10.30' }
foreach ($entree in $ipServeurs.GetEnumerator()) { '{0} a pour adresse {1}' -f $entree.Key, $entree.Value }
$os = Get-CimInstance -ClassName Win32_OperatingSystem
$fiche = [PSCustomObject]@{
    Nom         = $env:COMPUTERNAME
    Systeme     = $os.Caption
    Build       = $os.BuildNumber
    MemoireGo   = [math]::Round($os.TotalVisibleMemorySize / 1MB, 1)
    DernierBoot = $os.LastBootUpTime
}
$fiche | Format-List
$fiche | Export-Csv -Path C:&#92;Rapports&#92;fiche.csv -Delimiter ';' -NoTypeInformation -Encoding UTF8
"Service : $((Get-Service Spooler).Status)"</code></pre>
<p>Vérifiez que <code>$postes</code> va de PC-SIE-001 à PC-SIE-040, et que <code>fiche.csv</code> s'ouvre proprement dans un tableur (copiez-le sur l'hôte).</p>` },
      { titre: "Créer et tester une fonction avancée", html: `
<p>Créez <code>C:&#92;Rapports&#92;inventaire-siege.csv</code> avec le contenu de l'exercice 4 (vous pouvez utiliser une chaîne multiligne <code>@' ... '@</code> et <code>Add-Content</code>), puis saisissez la fonction <code>Get-RecommandationPoste</code> de la correction dans <code>C:&#92;Scripts&#92;Recommandations.ps1</code>. Chargez-la dans la session avec l'opérateur point (dot-sourcing), qui exécute le fichier dans la portée courante :</p>
<pre><code class="lang-powershell">. C:&#92;Scripts&#92;Recommandations.ps1
Get-Help Get-RecommandationPoste -Examples
Get-RecommandationPoste -Chemin C:&#92;Rapports&#92;inventaire-siege.csv | Format-Table -AutoSize
Get-RecommandationPoste -Chemin C:&#92;Rapports&#92;inventaire-siege.csv -Site Grenoble
Get-RecommandationPoste -Chemin C:&#92;Rapports&#92;inventaire-siege.csv -Site Paris        # refusé par ValidateSet
Get-RecommandationPoste -Chemin C:&#92;Rapports&#92;inventaire-siege.csv -AgeMaxAns 20     # refusé par ValidateRange
Get-RecommandationPoste -Chemin C:&#92;Rapports&#92;absent.csv                             # erreur levée par throw
Get-RecommandationPoste                                                            # Chemin demandé (Mandatory)</code></pre>
<p>Notez pour chaque appel refusé le moment où l'erreur se produit (avant ou pendant l'exécution) et le message obtenu.</p>` },
      { titre: "Observer les erreurs bloquantes et non bloquantes", html: `
<pre><code class="lang-powershell">$Error.Clear()
Get-Service -Name Spooler, Bidon, W32Time
try { Get-Service -Name Bidon } catch { 'catch 1 exécuté' }
try { Get-Service -Name Bidon -ErrorAction Stop } catch { "catch 2 : $($_.Exception.Message)" }
try { Get-Service -Name Bidon -ErrorAction Stop } catch { $_.Exception.GetType().FullName }
Get-ChildItem -Path C:&#92;Inexistant -ErrorAction SilentlyContinue
$Error.Count
$Error[0].Exception.Message
try { throw 'Panne simulée' } catch { "catch 3 : $($_.Exception.Message)" } finally { 'finally exécuté' }</code></pre>
<pre class="terminal">catch 2 : Impossible de trouver un service assorti du nom « Bidon ».
Microsoft.PowerShell.Commands.ServiceCommandException
catch 3 : Panne simulée
finally exécuté</pre>
<p>Constatez que « catch 1 exécuté » ne s'affiche jamais. Notez le type exact de l'exception : c'est lui qu'il faudrait indiquer dans un bloc <code>catch [Type]</code> spécialisé. Un type différent (par exemple une exception parente qui n'est pas dans sa lignée) ne serait jamais intercepté par ce bloc.</p>` },
      { titre: "Exécuter des commandes à distance", html: `
<p>Windows Server active la communication à distance par défaut. Sur une seule VM, on peut l'exercer en se connectant à soi-même par WinRM, avec exactement les mêmes mécanismes qu'entre deux machines :</p>
<pre><code class="lang-powershell">Test-WSMan -ComputerName localhost
Get-NetTCPConnection -LocalPort 5985 -State Listen
Enter-PSSession -ComputerName localhost
    hostname                                 # l'invite est devenue [localhost]: PS&gt;
    Exit-PSSession
$nomService = 'W32Time'
Invoke-Command -ComputerName localhost -ScriptBlock { Get-Service -Name $nomService }           # rien : variable inconnue à distance
Invoke-Command -ComputerName localhost -ScriptBlock { Get-Service -Name $using:nomService }     # correct
Invoke-Command -ComputerName localhost, PC-SIE-099 -ScriptBlock { $env:COMPUTERNAME } -ErrorAction SilentlyContinue -ErrorVariable echecs
$echecs.Count ; $echecs[0].TargetObject</code></pre>
<p>Le premier <code>Invoke-Command</code> renvoie en réalité <em>tous</em> les services, car <code>Get-Service -Name $null</code> se comporte comme <code>Get-Service</code> sans nom : un piège encore plus trompeur qu'une erreur. Le dernier montre que la machine inexistante PC-SIE-099 n'empêche pas l'exécution sur localhost, et que son nom est récupéré dans <code>TargetObject</code>.</p>
<p><strong>Avec une seconde VM Windows 11 (facultatif)</strong> : sur PC-SIE-012, en administrateur, passez le profil réseau en privé puis activez la communication à distance ; sur SRV-FIC01, hors domaine, ajoutez le poste aux hôtes de confiance (à réserver au laboratoire) :</p>
<pre><code class="lang-powershell"># Sur PC-SIE-012
Get-NetConnectionProfile | Set-NetConnectionProfile -NetworkCategory Private
Enable-PSRemoting -Force
# Sur SRV-FIC01
Set-Item -Path WSMan:&#92;localhost&#92;Client&#92;TrustedHosts -Value 'PC-SIE-012' -Concatenate -Force
Invoke-Command -ComputerName PC-SIE-012 -Credential (Get-Credential PC-SIE-012&#92;adm.dupont) -ScriptBlock { Get-CimInstance Win32_OperatingSystem | Select-Object Caption }</code></pre>
<p>Si la connexion est refusée avec un compte local membre des Administrateurs autre que le compte Administrateur intégré, c'est le filtrage UAC des comptes locaux à distance : utilisez le compte Administrateur intégré du poste ou, mieux, réalisez cette étape en domaine.</p>` },
      { titre: "Contrôler et relancer des services avec Controle-Services.ps1", html: `
<p>Saisissez le script de l'exercice 5 dans <code>C:&#92;Scripts&#92;Controle-Services.ps1</code> (UTF-8 avec BOM). Arrêtez le spouleur pour simuler une panne, puis exécutez :</p>
<pre><code class="lang-powershell">Stop-Service -Name Spooler
Get-Help C:&#92;Scripts&#92;Controle-Services.ps1 -Full
C:&#92;Scripts&#92;Controle-Services.ps1 -ComputerName localhost, PC-SIE-099 -Service Spooler, W32Time, Bidon | Format-Table
C:&#92;Scripts&#92;Controle-Services.ps1 -ComputerName localhost -Service Spooler -Relancer | Format-Table
C:&#92;Scripts&#92;Controle-Services.ps1 -ComputerName SRV-FIC1                  # refusé par ValidatePattern
Get-Content -Path C:&#92;Rapports&#92;controle-services.log
Get-ChildItem -Path C:&#92;Rapports -Filter services-*.csv</code></pre>
<pre class="terminal">AVERTISSEMENT : Injoignable : PC-SIE-099

PSComputerName Service EtatInitial Action  EtatFinal
-------------- ------- ----------- ------  ---------
localhost      Spooler Stopped     Aucune  Stopped
localhost      W32Time Running     Aucune  Running
localhost      Bidon   Absent      Aucune  Absent
PC-SIE-099     *       Injoignable Aucune  Injoignable

PSComputerName Service EtatInitial Action  EtatFinal
-------------- ------- ----------- ------  ---------
localhost      Spooler Stopped     Relancé Running</pre>
<p>Ouvrez le dernier CSV dans un tableur et vérifiez les accents de « Relancé ».</p>` },
      { titre: "Gérer un compte local de façon idempotente", html: `
<pre><code class="lang-powershell">$nom = 'maint.local'
if (-not (Get-LocalUser -Name $nom -ErrorAction SilentlyContinue)) {
    $mdp = Read-Host -Prompt 'Mot de passe initial' -AsSecureString
    New-LocalUser -Name $nom -Password $mdp -FullName 'Maintenance locale' -Description 'Compte de secours - TP m04-c04'
    Add-LocalGroupMember -SID 'S-1-5-32-544' -Member $nom
} else {
    "Le compte $nom existe déjà : aucune action"
}
Get-LocalGroupMember -SID 'S-1-5-32-544'
Get-LocalUser | Where-Object { $_.Enabled -and $_.Name -ne 'Administrateur' } | Disable-LocalUser -WhatIf</code></pre>
<p>Saisissez un mot de passe robuste de votre choix quand il est demandé. Exécutez le bloc <strong>deux fois</strong> : la seconde exécution ne doit rien créer. Le <code>-WhatIf</code> de la dernière ligne décrit les comptes qui seraient désactivés, sans rien modifier. Pour finir, supprimez le compte de test avec <code>Remove-LocalUser -Name maint.local</code>.</p>` },
      { titre: "Analyser les échecs d'ouverture de session", html: `
<p>Créez un compte de test, puis provoquez trois échecs d'ouverture de session en saisissant volontairement un mauvais mot de passe :</p>
<pre><code class="lang-powershell">$mdp = Read-Host -Prompt 'Mot de passe de j.martin' -AsSecureString
New-LocalUser -Name 'j.martin' -Password $mdp -FullName 'Jean Martin'
runas /user:$env:COMPUTERNAME&#92;j.martin cmd     # à répéter trois fois avec un mot de passe faux</code></pre>
<p>Interrogez ensuite le journal de sécurité, filtré à la source :</p>
<pre><code class="lang-powershell">$filtre = @{ LogName = 'Security'; Id = 4625; StartTime = (Get-Date).AddHours(-1) }
Get-WinEvent -FilterHashtable $filtre -ErrorAction SilentlyContinue |
    ForEach-Object {
        $xml = [xml]$_.ToXml()
        [PSCustomObject]@{
            Date   = $_.TimeCreated
            Compte = ($xml.Event.EventData.Data | Where-Object Name -eq 'TargetUserName').'#text'
        }
    } | Group-Object Compte | Select-Object Count, Name</code></pre>
<pre class="terminal">Count Name
----- ----
    3 j.martin</pre>
<p>Si aucun événement n'apparaît, vérifiez que l'audit des échecs d'ouverture de session est actif : <code>auditpol /get /category:*</code> (ligne « Ouverture de session », qui doit indiquer « Succès et échec »). Supprimez enfin le compte de test avec <code>Remove-LocalUser -Name j.martin</code>.</p>` }
    ],
    verification: [
      "Get-Help .\\Verif-Services.ps1 -Examples affiche l'exemple du bloc d'aide, et le script refuse de s'exécuter dans une console non administrateur",
      "Les accents des messages s'affichent correctement dans Windows PowerShell 5.1 (scripts enregistrés en UTF-8 avec BOM)",
      "Get-RecommandationPoste renvoie cinq objets, refuse -Site Paris et -AgeMaxAns 20 avant exécution, et lève l'erreur « Inventaire introuvable » pour un fichier absent",
      "Le type ServiceCommandException a été relevé et « catch 1 exécuté » ne s'est jamais affiché",
      "Invoke-Command avec $using: renvoie le seul service W32Time, et la machine PC-SIE-099 figure dans la variable d'erreurs sans bloquer l'exécution",
      "Controle-Services.ps1 a relancé Spooler, produit un CSV daté et ajouté une ligne de synthèse au journal",
      "Le bloc de création de maint.local est idempotent et Get-WinEvent dénombre les trois échecs de j.martin"
    ],
    pourAllerPlusLoin: `
<p>Transformez <code>Recommandations.ps1</code> en module : renommez-le <code>Durand.Parc.psm1</code>, placez-le dans <code>C:&#92;Program Files&#92;WindowsPowerShell&#92;Modules&#92;Durand.Parc&#92;</code> et vérifiez que <code>Get-RecommandationPoste</code> est disponible dans une nouvelle console sans chargement manuel (chargement automatique des modules). Ajoutez ensuite à <code>Controle-Services.ps1</code> l'attribut <code>[CmdletBinding(SupportsShouldProcess)]</code> et un appel à <code>$PSCmdlet.ShouldProcess()</code> autour de la décision de relance prise localement, pour bénéficier de <code>-WhatIf</code>. Enfin, si vous disposez d'un contrôleur de domaine de test, installez les outils RSAT et rejouez <code>Get-ADUser -Filter "Enabled -eq 'True'"</code> sur l'unité d'organisation Exploitation (voir m10-c04).</p>`
  }
});

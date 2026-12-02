COURSE.registerChapter({
  id: "m04-c05",
  objectifs: [
    "Appliquer des règles de lisibilité, de nommage et de commentaire à un script Bash ou PowerShell",
    "Rendre un script idempotent, journalisé et doté de codes de sortie documentés",
    "Protéger les secrets utilisés par un script sans jamais écrire de mot de passe en clair",
    "Tester un script sur une machine virtuelle et l'analyser avec ShellCheck et PSScriptAnalyzer avant la production",
    "Versionner ses scripts avec les commandes de base de git",
    "Planifier un script avec cron, un timer systemd ou le Planificateur de tâches Windows (Register-ScheduledTask)",
    "Choisir le compte d'exécution d'une tâche planifiée selon le principe du moindre privilège"
  ],
  prerequis: [
    "Chapitre m04-c02 : scripts Bash et cron",
    "Chapitre m04-c04 : scripts PowerShell et gestion des erreurs",
    "Chapitre m03-c04 : systemd et journalctl",
    "Chapitre m03-c03 : permissions Linux et sudo"
  ],
  cours: `
<h2>Introduction : du script qui marche au script de production</h2>
<p>Un script de dépannage écrit en dix minutes pour résoudre un problème ponctuel n'a pas les mêmes exigences qu'un script qui tournera chaque nuit pendant cinq ans. Le second sera relu par des collègues, modifié par votre successeur, exécuté sans surveillance par un compte de service, et son échec silencieux peut coûter cher : sauvegarde non faite, comptes non désactivés, disque saturé. La différence entre les deux ne tient pas au langage, mais à une série de pratiques que ce chapitre rassemble, pour Bash comme pour PowerShell.</p>
<p>Ce chapitre clôt le module m04. Il suppose acquis l'écriture de scripts (chapitres m04-c02 et m04-c04) et traite successivement la qualité du code, la gestion des secrets, les tests, la gestion de versions avec git, puis la planification sous Linux (cron et timers systemd) et sous Windows (Planificateur de tâches), avec le choix d'un compte d'exécution adapté.</p>

<h2>1. Lisibilité : écrire pour le prochain lecteur</h2>
<p>Un script est lu bien plus souvent qu'il n'est écrit, et souvent dans l'urgence, lors d'un incident. Quelques règles simples font toute la différence :</p>
<ul>
  <li><strong>Un en-tête systématique</strong> : rôle du script, usage et paramètres, prérequis (droits, modules, paquets), codes de sortie, auteur. En PowerShell, c'est le bloc d'aide <code>.SYNOPSIS</code> (voir m04-c04) ; en Bash, un bloc de commentaires.</li>
  <li><strong>Des noms explicites</strong> : <code>seuil_alerte_pourcent</code> plutôt que <code>s</code>, <code>Get-InventairePoste</code> plutôt que <code>f1</code>. En Bash, les variables du script en minuscules avec des tirets bas, les constantes en majuscules ; en PowerShell, les fonctions en Verbe-Nom avec un verbe approuvé.</li>
  <li><strong>Des commentaires qui expliquent le pourquoi</strong>, pas le comment : <code># On exclut tmpfs : ce sont des systèmes de fichiers en mémoire</code> est utile ; <code># boucle sur les fichiers</code> au-dessus d'un <code>for</code> ne l'est pas.</li>
  <li><strong>Aucune valeur codée en dur au milieu du code</strong> : les chemins, seuils, adresses et listes de machines sont des paramètres ou des constantes regroupées en tête, ou un fichier de configuration séparé.</li>
  <li><strong>Pas d'alias ni d'abréviations</strong> en PowerShell (<code>Get-ChildItem</code>, pas <code>gci</code>) ; des options longues quand elles existent en Bash (<code>--recursive</code> est plus parlant que <code>-r</code> pour un lecteur débutant).</li>
  <li><strong>Une indentation cohérente</strong> (quatre espaces) et des fonctions courtes qui font une seule chose.</li>
</ul>
<pre><code class="lang-bash">#!/bin/bash
# ------------------------------------------------------------------
# purge_exports.sh - Supprime les exports CSV de plus de N jours
# Usage   : purge_exports.sh [JOURS]        (30 par défaut)
# Prérequis : exécuté par le compte svc-exports, membre du groupe exports
# Sorties : 0 = succès, 1 = erreur d'exécution, 2 = mauvais usage
# Dépôt   : git interne, projet scripts-linux (historique des modifications)
# ------------------------------------------------------------------
set -euo pipefail

readonly REPERTOIRE_EXPORTS="/srv/exports"
readonly JOURS_CONSERVATION="$&#123;1:-30}"</code></pre>

<h2>2. Idempotence : pouvoir relancer sans crainte</h2>
<p>Un script est <strong>idempotent</strong> quand l'exécuter une fois ou dix fois produit le même état final. C'est une propriété essentielle : un script planifié peut être relancé après une coupure, exécuté deux fois par erreur ou repris après un échec partiel. Un script non idempotent, lui, crée des doublons, échoue sur ce qui existe déjà ou empile des lignes dans un fichier de configuration.</p>
<table>
  <thead><tr><th>Non idempotent</th><th>Idempotent</th></tr></thead>
  <tbody>
    <tr><td><code>mkdir /srv/exports</code> (échoue si le répertoire existe)</td><td><code>mkdir -p /srv/exports</code></td></tr>
    <tr><td><code>echo "10.10.10.20 SRV-FIC01" &gt;&gt; /etc/hosts</code> (ajoute une ligne à chaque exécution)</td><td><code>grep -q "SRV-FIC01" /etc/hosts || echo "10.10.10.20 SRV-FIC01" &gt;&gt; /etc/hosts</code></td></tr>
    <tr><td><code>useradd s.bernard</code> (échoue si le compte existe)</td><td><code>id s.bernard &gt; /dev/null 2&gt;&amp;1 || useradd s.bernard</code></td></tr>
    <tr><td><code>New-Item -ItemType Directory C:&#92;Rapports</code></td><td><code>if (-not (Test-Path C:&#92;Rapports)) { New-Item -ItemType Directory C:&#92;Rapports }</code></td></tr>
    <tr><td><code>New-LocalUser -Name maint.local ...</code></td><td><code>if (-not (Get-LocalUser maint.local -ErrorAction SilentlyContinue)) { New-LocalUser ... }</code></td></tr>
  </tbody>
</table>
<p>Le principe est toujours le même : <strong>vérifier l'état, puis agir seulement si nécessaire</strong>. C'est d'ailleurs la philosophie des outils de gestion de configuration comme Ansible, que vous rencontrerez plus tard dans votre carrière : on y décrit l'état souhaité plutôt que les actions à mener.</p>

<h2>3. Journalisation et codes de sortie</h2>
<h3>Laisser une trace exploitable</h3>
<p>Un script qui s'exécute sans surveillance doit écrire ce qu'il a fait. Une bonne ligne de journal répond à cinq questions : <strong>quand</strong> (date et heure complètes), <strong>où</strong> (machine), <strong>qui</strong> (compte d'exécution), <strong>quoi</strong> (action) et <strong>avec quel résultat</strong>. Utilisez des niveaux (INFO, AVERTISSEMENT, ERREUR) pour pouvoir filtrer.</p>
<pre><code class="lang-bash"># Bash : écrire dans le journal système (consultable avec journalctl -t purge_exports)
journaliser() {
    local niveau="$1"; shift
    logger -t purge_exports -p "user.$niveau" "$*"
}
journaliser info "Début de la purge (conservation : $JOURS_CONSERVATION jours)"
nb=$(find "$REPERTOIRE_EXPORTS" -name "*.csv" -mtime +"$JOURS_CONSERVATION" -print -delete | wc -l)
journaliser info "Fin de la purge : $nb fichier(s) supprimé(s)"</code></pre>
<p><code>logger</code> envoie le message au journal du système (journald, et syslog s'il est installé), ce qui le rend consultable avec <code>journalctl -t purge_exports</code>, horodaté, et transmissible à un serveur de centralisation des journaux (voir m14-c02). Si vous préférez un fichier dédié, placez-le dans <code>/var/log/</code> et prévoyez sa rotation avec <code>logrotate</code>, faute de quoi il grossira indéfiniment.</p>
<pre><code class="lang-powershell"># PowerShell : un fichier journal par exécution, plus une transcription complète
$dossierLogs = 'C:&#92;Scripts&#92;Logs'
$journal = Join-Path $dossierLogs ("inventaire-{0:yyyyMMdd-HHmm}.log" -f (Get-Date))

function Write-Journal {
    param([ValidateSet('INFO', 'AVERT', 'ERREUR')][string]$Niveau, [string]$Message)
    $ligne = '{0:yyyy-MM-dd HH:mm:ss} {1} {2} [{3}] {4}' -f (Get-Date), $env:COMPUTERNAME, $env:USERNAME, $Niveau, $Message
    Add-Content -Path $journal -Value $ligne -Encoding UTF8
}

Start-Transcript -Path (Join-Path $dossierLogs 'transcription-inventaire.txt') -Append
Write-Journal -Niveau INFO -Message 'Début de l''inventaire'
# ... traitement ...
Stop-Transcript

# Purge des journaux de plus de 90 jours
Get-ChildItem $dossierLogs -Filter *.log | Where-Object LastWriteTime -lt (Get-Date).AddDays(-90) | Remove-Item</code></pre>
<p><code>Start-Transcript</code> enregistre tout ce qui s'affiche dans la console, y compris les erreurs : c'est un filet de sécurité précieux pour une tâche planifiée dont personne ne voit l'écran.</p>

<h3>Des codes de sortie qui ont un sens</h3>
<p>Le code de sortie est le moyen par lequel un script informe son appelant (un autre script, cron, systemd, le Planificateur de tâches, un outil de supervision) de son résultat. Documentez-le en en-tête et respectez la convention : 0 pour le succès, une valeur non nulle pour l'échec, éventuellement différenciée (1 erreur d'exécution, 2 mauvais usage).</p>
<pre><code class="lang-bash"># Bash : nettoyer quoi qu'il arrive, grâce à trap
fichier_temp=$(mktemp)
trap 'rm -f "$fichier_temp"' EXIT     # exécuté à la sortie du script, même en cas d'erreur
# ... traitement ...
exit 0</code></pre>
<pre><code class="lang-powershell"># PowerShell : terminer explicitement avec un code
try {
    # ... traitement avec -ErrorAction Stop ...
    exit 0
} catch {
    Write-Journal -Niveau ERREUR -Message $_.Exception.Message
    exit 1
}</code></pre>
<p>Lorsqu'un script PowerShell est lancé par <code>pwsh.exe -File</code> (ou <code>powershell.exe -File</code>), l'instruction <code>exit 1</code> devient le code de retour du processus, visible par le Planificateur de tâches (colonne « Résultat de la dernière exécution ») ou par un script appelant dans <code>$LASTEXITCODE</code>. Deux pièges sont à connaître. Avec <code>-Command</code> au lieu de <code>-File</code>, Windows PowerShell 5.1 réduit le code à 0 ou 1 : il faut terminer la commande par <code>; exit $LASTEXITCODE</code>. Avec <code>-File</code>, les arguments arrivent comme de simples chaînes : <code>-Dossier C:&#92;Rapports, C:&#92;Logs</code> ne construit pas de tableau. Pour passer plusieurs valeurs, créez une action par valeur ou utilisez <code>-Command "&amp; 'C:&#92;Scripts&#92;script.ps1' -Dossier 'C:&#92;Rapports','C:&#92;Logs'; exit $LASTEXITCODE"</code>.</p>

<h2>4. Les secrets : jamais de mot de passe en clair</h2>
<p>Un script a souvent besoin d'un secret : mot de passe d'un compte de service, clé d'API, mot de passe d'une base de données. La règle est absolue : <strong>aucun secret écrit en clair dans un script</strong>. Un script est copié, envoyé par courrier électronique, déposé sur un partage, versionné dans git : le mot de passe qu'il contient finit toujours par être lu par quelqu'un qui ne devait pas le connaître.</p>
<table>
  <thead><tr><th>Mauvaise pratique</th><th>Pourquoi</th><th>Alternative</th></tr></thead>
  <tbody>
    <tr><td>Mot de passe dans une variable du script</td><td>Lisible par quiconque lit le fichier ou son historique git</td><td>Fichier de secrets séparé et protégé, coffre-fort de secrets</td></tr>
    <tr><td>Mot de passe passé en argument (<code>script.sh -p motdepasse</code>)</td><td>Visible par tous les utilisateurs dans la liste des processus (<code>ps aux</code>) et dans l'historique du shell</td><td>Lecture depuis un fichier, une variable d'environnement chargée par le service, ou une saisie masquée (<code>read -s</code>)</td></tr>
    <tr><td>Compte d'administrateur personnel utilisé par une tâche</td><td>Le changement de mot de passe ou le départ de la personne casse la tâche ; droits excessifs</td><td>Compte de service dédié, idéalement gMSA sous Windows</td></tr>
  </tbody>
</table>
<p>Les solutions adaptées selon le contexte :</p>
<ul>
  <li><strong>Sous Linux</strong>, un fichier de secrets appartenant au compte de service, lisible par lui seul (<code>chmod 600</code>, voir m03-c03), chargé par le script au moment de l'exécution ; pour les connexions entre serveurs, des clés SSH dédiées et restreintes plutôt que des mots de passe (voir m03-c06). Pour un script lancé par un service systemd (déclenché par exemple par un timer), la directive <code>LoadCredential=</code> de la section <code>[Service]</code> met le fichier de secret à la disposition du seul service, dans le répertoire désigné par la variable <code>$CREDENTIALS_DIRECTORY</code>, sans l'exposer dans son environnement.</li>
  <li><strong>Sous Windows</strong>, pour un usage interactif, <code>Get-Credential</code> (voir m04-c04). Pour un script planifié, <code>Export-Clixml</code> enregistre un objet d'identification dont le mot de passe est chiffré par l'API de protection des données de Windows (DPAPI) : <strong>seul le même compte, sur la même machine</strong>, peut le relire avec <code>Import-Clixml</code>. Le module <code>Microsoft.PowerShell.SecretManagement</code>, associé à un coffre comme <code>SecretStore</code> ou à un coffre d'entreprise, offre une interface unique (<code>Get-Secret</code>) quel que soit le coffre utilisé.</li>
  <li><strong>En domaine Active Directory</strong>, le compte de service géré de groupe (<em>gMSA</em>, <em>group Managed Service Account</em>) supprime purement et simplement le problème : son mot de passe, long et aléatoire, est géré et renouvelé automatiquement par l'annuaire, et personne ne le connaît.</li>
</ul>
<pre><code class="lang-powershell"># Une seule fois, en ouvrant une session avec le compte qui exécutera la tâche, sur la machine concernée
Get-Credential -UserName 'DURAND&#92;svc-rapport' -Message 'Compte du rapport' |
    Export-Clixml -Path 'C:&#92;Scripts&#92;Secrets&#92;svc-rapport.xml'

# Dans le script planifié
$cred = Import-Clixml -Path 'C:&#92;Scripts&#92;Secrets&#92;svc-rapport.xml'</code></pre>
<div class="callout cas"><strong>Cas réel</strong><p>Lors d'un test d'intrusion dans une entreprise de logistique, l'auditeur parcourt le partage <code>SYSVOL</code> du domaine, lisible par tous les utilisateurs authentifiés, et y trouve un script de connexion <code>.bat</code> contenant, en clair, le mot de passe d'un compte membre du groupe « Admins du domaine », utilisé pour installer une imprimante. En moins d'une heure, il prend le contrôle de tout le domaine depuis un simple poste utilisateur. Le même type de fuite se produit régulièrement avec des dépôts git publiés par erreur. La remédiation : changement immédiat du mot de passe, recherche de tous les secrets dans les scripts (<code>Get-ChildItem &#92;&#92;ad.durand-transports.example&#92;SYSVOL -Recurse -File | Select-String -Pattern 'password|pwd|motdepasse'</code> n'est qu'un début), remplacement par des gMSA et des déploiements par GPO (voir m10-c05). Un secret qui a été écrit en clair doit être considéré comme compromis.</p></div>

<h2>5. Tester avant la production</h2>
<h3>Une démarche progressive</h3>
<ol>
  <li><strong>Vérifier la syntaxe et analyser le code</strong> avec les outils présentés ci-dessous.</li>
  <li><strong>Exécuter sur une machine virtuelle de test</strong>, idéalement un clone de la machine cible, avec un instantané (<em>snapshot</em>) pris juste avant (voir m11-c04) : en cas de dégât, on revient en arrière en quelques secondes.</li>
  <li><strong>Utiliser un mode simulation</strong> : <code>-WhatIf</code> en PowerShell, une variable <code>SIMULATION=1</code> en Bash qui remplace les actions par un simple affichage.</li>
  <li><strong>Tester les cas limites</strong> : fichier vide, nom avec espaces, machine injoignable, droits insuffisants, exécution deux fois de suite (idempotence).</li>
  <li><strong>Déployer progressivement</strong> : une machine de production, puis un groupe pilote (par exemple les postes du service Informatique), puis l'ensemble du parc.</li>
</ol>
<pre><code class="lang-bash"># Mode simulation en Bash
SIMULATION="$&#123;SIMULATION:-1}"        # simulation active par défaut
executer() {
    if [[ $SIMULATION == 1 ]]; then
        echo "[SIMULATION] $*"
    else
        "$@"
    fi
}
executer useradd -m -g exploitation s.bernard
# Exécution réelle : SIMULATION=0 ./creer_comptes.sh</code></pre>

<h3>ShellCheck pour Bash</h3>
<p>ShellCheck est un analyseur statique qui détecte les erreurs classiques des scripts shell : variables non protégées par des guillemets, tests mal écrits, commandes obsolètes, pièges de portabilité. Il s'installe avec <code>sudo apt install shellcheck</code> et s'intègre à Visual Studio Code.</p>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ shellcheck purge.sh

In purge.sh line 6:
rm $fichier
   ^------^ SC2086 (info): Double quote to prevent globbing and word splitting.

Did you mean:
rm "$fichier"

In purge.sh line 9:
for f in $(ls *.csv); do
         ^---------^ SC2045 (error): Iterating over ls output is fragile. Use globs.</pre>
<p>Chaque avertissement porte un code (SC2086, SC2045) documenté en détail ; ce sont exactement les pièges présentés aux chapitres m04-c01 et m04-c02. Visez zéro avertissement. Si un avertissement est volontairement ignoré, justifiez-le par un commentaire de directive (<code># shellcheck disable=SC2086</code>) suivi d'une explication. La commande <code>bash -n script.sh</code> vérifie quant à elle la seule syntaxe, sans rien exécuter.</p>

<h3>PSScriptAnalyzer pour PowerShell</h3>
<pre><code class="lang-powershell">Install-Module -Name PSScriptAnalyzer -Scope CurrentUser
Invoke-ScriptAnalyzer -Path C:&#92;Scripts&#92;Inventaire.ps1
Invoke-ScriptAnalyzer -Path C:&#92;Scripts -Recurse -Severity Warning, Error</code></pre>
<pre class="terminal">RuleName                          Severity ScriptName      Line Message
--------                          -------- ----------      ---- -------
PSAvoidUsingCmdletAliases         Warning  Inventaire.ps1  14   'gci' is an alias of 'Get-ChildItem'...
PSAvoidUsingPlainTextForPassword  Warning  Inventaire.ps1  3    Parameter '$Password' should use SecureString...
PSAvoidUsingWriteHost             Warning  Inventaire.ps1  42   File 'Inventaire.ps1' uses Write-Host...</pre>
<p>PSScriptAnalyzer est l'analyseur officiel de Microsoft ; l'extension PowerShell de Visual Studio Code l'exécute en continu pendant la saisie. Ses règles reprennent les recommandations des chapitres précédents : pas d'alias, pas de mot de passe en texte clair, pas de <code>Write-Host</code>, verbes approuvés. Pour aller plus loin, le module Pester permet d'écrire des tests automatisés de vos fonctions PowerShell.</p>

<h2>6. Versionner ses scripts avec git</h2>
<p>Un répertoire <code>Scripts</code> rempli de fichiers <code>inventaire_v2_final_OK.ps1</code> et <code>inventaire_v2_final_OK_corrige.ps1</code> est le signe qu'il manque un outil de gestion de versions. Git enregistre l'historique de chaque modification (qui, quand, pourquoi), permet de revenir à une version antérieure et de comparer deux versions. C'est l'outil standard, y compris pour les équipes d'exploitation.</p>
<figure class="schema">
  <svg viewBox="0 0 640 210" role="img" aria-label="Les trois zones de git : répertoire de travail, zone de préparation et dépôt, reliées par git add et git commit, et l'envoi vers un dépôt central par git push">
    <rect class="s-box" x="10" y="60" width="125" height="70" rx="10"/>
    <text class="s-text" x="72" y="90" text-anchor="middle">Répertoire</text>
    <text class="s-text" x="72" y="110" text-anchor="middle">de travail</text>
    <rect class="s-warm" x="175" y="60" width="125" height="70" rx="10"/>
    <text class="s-text" x="237" y="90" text-anchor="middle">Zone de</text>
    <text class="s-text" x="237" y="110" text-anchor="middle">préparation</text>
    <rect class="s-accent" x="340" y="60" width="125" height="70" rx="10"/>
    <text class="s-text" x="402" y="90" text-anchor="middle">Dépôt local</text>
    <text class="s-small" x="402" y="110" text-anchor="middle">(historique)</text>
    <rect class="s-ok" x="505" y="60" width="125" height="70" rx="10"/>
    <text class="s-text" x="567" y="90" text-anchor="middle">Dépôt</text>
    <text class="s-text" x="567" y="110" text-anchor="middle">central</text>
    <text class="s-small" x="155" y="45" text-anchor="middle">git add</text>
    <text class="s-small" x="320" y="45" text-anchor="middle">git commit</text>
    <text class="s-small" x="485" y="45" text-anchor="middle">git push</text>
    <path class="s-line-accent" d="M135 95 H175 M300 95 H340 M465 95 H505"/>
    <path class="s-line" d="M155 50 V95 M320 50 V95 M485 50 V95"/>
    <text class="s-small" x="320" y="170" text-anchor="middle">git status montre l'état de chaque fichier ; git log affiche l'historique ;</text>
    <text class="s-small" x="320" y="190" text-anchor="middle">git diff montre les modifications pas encore enregistrées.</text>
  </svg>
  <figcaption>Le cycle de base de git : on modifie des fichiers, on prépare (git add) ceux à enregistrer, on les enregistre dans l'historique (git commit), puis on les partage avec l'équipe (git push).</figcaption>
</figure>
<pre><code class="lang-bash">sudo apt install git                     # sous Windows : winget install Git.Git
git config --global user.name "A. Dupont"
git config --global user.email "adm.dupont@durand-transports.example"

cd ~/scripts-linux
git init                                 # crée le dépôt (une seule fois)
git add verif_disque.sh purge_exports.sh # prépare les fichiers
git commit -m "Ajout des scripts de vérification disque et de purge"
# ... modification de verif_disque.sh ...
git diff                                 # que viens-je de modifier ?
git add verif_disque.sh
git commit -m "verif_disque : seuil par défaut porté à 85 %"
git log --oneline                        # historique résumé
git restore verif_disque.sh              # annule les modifications non enregistrées d'un fichier</code></pre>
<p>Trois règles pour bien commencer : un enregistrement (<em>commit</em>) par modification cohérente, avec un message qui explique ce qui change et pourquoi ; un fichier <code>.gitignore</code> qui exclut les journaux, les exports et surtout <strong>tout fichier de secrets</strong> ; et un dépôt central interne (un serveur GitLab ou Gitea de l'entreprise) avec <code>git push</code>, qui sert à la fois de sauvegarde et de point de partage. Le serveur de production récupère ensuite la version validée, plutôt que d'être modifié directement.</p>

<h2>7. Planifier sous Linux</h2>
<h3>cron : rappel</h3>
<p>La syntaxe de cron et ses pièges (cinq champs, <code>PATH</code> minimal, caractère <code>%</code>, redirection des sorties) ont été étudiés au chapitre m04-c02. Pour un déploiement propre, préférez un fichier dans <code>/etc/cron.d/</code>, versionnable, qui précise le compte d'exécution :</p>
<pre><code class="lang-bash"># /etc/cron.d/purge-exports
SHELL=/bin/bash
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
15 3 * * * svc-exports /usr/local/sbin/purge_exports.sh 30</code></pre>

<h3>Les timers systemd</h3>
<p>Un timer systemd associe deux fichiers d'unité (voir m03-c04) : un service qui décrit <em>quoi</em> exécuter et un timer qui décrit <em>quand</em>.</p>
<pre><code class="lang-text"># /etc/systemd/system/purge-exports.service
[Unit]
Description=Purge des exports CSV de plus de 30 jours

[Service]
Type=oneshot
User=svc-exports
ExecStart=/usr/local/sbin/purge_exports.sh 30</code></pre>
<pre><code class="lang-text"># /etc/systemd/system/purge-exports.timer
[Unit]
Description=Planification quotidienne de la purge des exports

[Timer]
OnCalendar=*-*-* 03:15:00
Persistent=true
RandomizedDelaySec=5min

[Install]
WantedBy=timers.target</code></pre>
<pre><code class="lang-bash">sudo systemctl daemon-reload                       # prendre en compte les nouveaux fichiers
sudo systemctl enable --now purge-exports.timer    # activer le timer (pas le service)
systemctl list-timers                              # prochaines et dernières exécutions
sudo systemctl start purge-exports.service         # lancer immédiatement pour tester
journalctl -u purge-exports.service --since today  # sortie et résultat de l'exécution
systemd-analyze calendar "Mon..Fri 02:30"          # vérifier une expression OnCalendar</code></pre>
<p>La directive <code>OnCalendar</code> accepte des expressions lisibles : <code>daily</code>, <code>hourly</code>, <code>Mon..Fri 02:30</code>, <code>*:0/15</code> (toutes les 15 minutes), <code>*-*-01 23:00</code> (le premier de chaque mois). <code>Persistent=true</code> rattrape une exécution manquée parce que la machine était éteinte ; <code>RandomizedDelaySec</code> étale les démarrages pour éviter que cent serveurs ne lancent leur sauvegarde à la même seconde.</p>
<table>
  <thead><tr><th>Critère</th><th>cron</th><th>Timer systemd</th></tr></thead>
  <tbody>
    <tr><td>Mise en place</td><td>Une ligne</td><td>Deux fichiers d'unité</td></tr>
    <tr><td>Journalisation</td><td>À prévoir soi-même (redirections)</td><td>Automatique dans journald (<code>journalctl -u</code>)</td></tr>
    <tr><td>Exécution manquée (machine éteinte)</td><td>Perdue</td><td>Rattrapée avec <code>Persistent=true</code></td></tr>
    <tr><td>Exécutions simultanées</td><td>Possibles (chevauchement si la tâche est longue)</td><td>Impossibles : le service n'est pas relancé s'il tourne encore</td></tr>
    <tr><td>Environnement, droits, limites</td><td>Minimal, peu configurable</td><td>Contrôlé finement (<code>User=</code>, limites de ressources, options de durcissement)</td></tr>
    <tr><td>Portabilité</td><td>Tous les Unix</td><td>Distributions utilisant systemd</td></tr>
  </tbody>
</table>
<p>Les deux mécanismes sont légitimes et coexistent en production. Pour une nouvelle tâche sur un serveur Debian ou Ubuntu, le timer systemd est généralement le meilleur choix grâce à sa journalisation intégrée.</p>

<h2>8. Planifier sous Windows : le Planificateur de tâches</h2>
<h3>La console taskschd.msc</h3>
<p>Le Planificateur de tâches (<code>taskschd.msc</code>) est l'équivalent Windows de cron, en beaucoup plus riche. Une tâche se compose :</p>
<ul>
  <li>de <strong>déclencheurs</strong> (<em>triggers</em>) : un horaire, le démarrage du système, l'ouverture d'une session, l'apparition d'un événement précis dans un journal ;</li>
  <li>d'<strong>actions</strong> : en pratique, lancer un programme avec ses arguments ;</li>
  <li>de <strong>conditions</strong> (seulement sur secteur, seulement si le réseau est disponible) et de <strong>paramètres</strong> (arrêt si la tâche dure trop longtemps, nouvelle tentative en cas d'échec) ;</li>
  <li>d'un <strong>compte d'exécution</strong>, avec deux options clés : « Exécuter même si l'utilisateur n'est pas connecté » et « Exécuter avec les autorisations maximales » (élévation, nécessaire pour les opérations d'administration).</li>
</ul>
<p>Rangez vos tâches dans un dossier dédié (par exemple <code>&#92;Durand&#92;</code>) plutôt qu'à la racine, au milieu des centaines de tâches de Windows. L'onglet Historique et la colonne « Résultat de la dernière exécution » (0x0 signifie succès) sont les premiers éléments à consulter en cas de problème.</p>

<h3>Créer une tâche en PowerShell</h3>
<pre><code class="lang-powershell">$action = New-ScheduledTaskAction -Execute 'C:&#92;Program Files&#92;PowerShell&#92;7&#92;pwsh.exe' &#96;
    -Argument '-NoProfile -NonInteractive -File "C:&#92;Scripts&#92;Inventaire.ps1"' &#96;
    -WorkingDirectory 'C:&#92;Scripts'
$declencheur = New-ScheduledTaskTrigger -Daily -At '06:30'
$compte = New-ScheduledTaskPrincipal -UserId 'DURAND&#92;gMSA-Inv$' -LogonType Password -RunLevel Highest
$reglages = New-ScheduledTaskSettingsSet -ExecutionTimeLimit (New-TimeSpan -Hours 1) -StartWhenAvailable

Register-ScheduledTask -TaskName 'Inventaire quotidien' -TaskPath '&#92;Durand&#92;' &#96;
    -Action $action -Trigger $declencheur -Principal $compte -Settings $reglages &#96;
    -Description 'Inventaire matériel du parc - script C:&#92;Scripts&#92;Inventaire.ps1 (dépôt git scripts-windows)'

Start-ScheduledTask -TaskPath '&#92;Durand&#92;' -TaskName 'Inventaire quotidien'          # test immédiat
Get-ScheduledTask -TaskPath '&#92;Durand&#92;' | Get-ScheduledTaskInfo |
    Select-Object TaskName, LastRunTime, LastTaskResult, NextRunTime</code></pre>
<p>Quelques remarques sur ce script. L'accent grave en fin de ligne sert ici de caractère de continuation, car les paramètres sont trop nombreux pour une seule ligne ; aucun caractère ne doit le suivre (le splatting présenté au chapitre m04-c04 est une alternative plus robuste). L'action appelle explicitement <code>pwsh.exe</code> par son chemin complet, avec <code>-NoProfile</code> pour ignorer le profil de l'utilisateur et <code>-NonInteractive</code> pour qu'une demande de saisie inattendue échoue au lieu de bloquer la tâche indéfiniment. <code>-StartWhenAvailable</code> rattrape une exécution manquée, comme <code>Persistent=true</code> pour systemd. <code>LastTaskResult</code> à 0 signifie succès ; une autre valeur est souvent le code de sortie du script.</p>
<p>Le compte utilisé ici est un compte de service géré de groupe (gMSA), reconnaissable au <code>$</code> final de son nom : la tâche s'exécute sans qu'aucun mot de passe ne soit saisi ni stocké. Ce compte doit au préalable avoir été créé dans Active Directory et autorisé sur le serveur concerné (voir m10-c04). Pour une tâche purement locale, le compte intégré <code>SYSTEM</code> (<code>New-ScheduledTaskPrincipal -UserId 'NT AUTHORITY&#92;SYSTEM' -LogonType ServiceAccount</code>) est une option, avec les précautions décrites ci-dessous.</p>

<h2>9. Le compte d'exécution et les droits minimaux</h2>
<p>Le principe du moindre privilège s'applique pleinement aux tâches planifiées : une tâche doit s'exécuter avec <strong>le compte qui a juste les droits nécessaires</strong>, et rien de plus. Une tâche lancée avec un compte trop puissant est une cible de choix pour un attaquant.</p>
<pre class="schema">
 Choisir le compte d'exécution d'une tâche
 │
 ├── La tâche agit-elle sur d'autres machines ou des ressources du domaine ?
 │     ├── Oui → compte de service dédié : gMSA (Windows), compte système dédié + clé SSH (Linux)
 │     └── Non ↓
 ├── A-t-elle besoin de droits d'administration locaux ?
 │     ├── Oui → SYSTEM / root, uniquement si le script est protégé en écriture
 │     │         (ou mieux : compte dédié + sudo limité à une commande précise)
 │     └── Non → compte de service local non privilégié
 │
 └── Dans tous les cas : jamais le compte personnel d'un administrateur
</pre>
<ul>
  <li><strong>Jamais un compte personnel</strong>, même d'administration comme <code>adm.dupont</code> : le jour où son mot de passe change ou où la personne quitte l'entreprise, la tâche cesse de fonctionner, souvent sans que personne ne s'en aperçoive.</li>
  <li><strong>Sous Linux</strong>, créez un compte système dédié (<code>sudo useradd --system --shell /usr/sbin/nologin svc-exports</code>), donnez-lui les droits sur les seuls fichiers utiles par les groupes et les permissions, et si une commande privilégiée est indispensable, autorisez-la seule dans sudoers (voir m03-c03) : <code>svc-exports ALL=(root) NOPASSWD: /usr/local/sbin/purge_exports.sh</code>.</li>
  <li><strong>Le script lui-même doit être protégé en écriture</strong> : seul un administrateur doit pouvoir le modifier, ainsi que le répertoire qui le contient. Sinon, quiconque peut le modifier exécute ce qu'il veut avec les droits de la tâche.</li>
  <li><strong>Sous Windows</strong>, le compte de la tâche doit disposer du droit « Ouvrir une session en tant que tâche » (<em>Log on as a batch job</em>), accordé par stratégie de groupe à un compte de service dédié.</li>
</ul>
<div class="callout cas"><strong>Cas réel</strong><p>Sur le serveur de fichiers d'une PME, une tâche planifiée exécutait chaque nuit, sous le compte <code>SYSTEM</code>, le script <code>C:&#92;Outils&#92;nettoyage.ps1</code>. Le dossier <code>C:&#92;Outils</code> avait été créé des années plus tôt avec une autorisation de modification pour le groupe « Utilisateurs authentifiés », afin que chacun puisse y déposer des utilitaires. Un stagiaire curieux a remarqué qu'il pouvait modifier le script : il lui suffisait d'y ajouter une ligne pour devenir administrateur du serveur dès la nuit suivante. Signalé à temps, l'incident a conduit à corriger les droits NTFS du dossier (voir m02-c02), à déplacer les scripts dans un répertoire modifiable par les seuls administrateurs et à faire exécuter la tâche par un gMSA aux droits limités. Lors d'un audit, vérifiez toujours qui peut modifier les scripts que lancent les tâches planifiées.</p></div>

<div class="callout tip"><strong>Astuce de pro : la liste de contrôle avant mise en production</strong><p>Avant de planifier un script, vérifiez : en-tête et usage documentés ; analyse ShellCheck ou PSScriptAnalyzer sans avertissement ; exécution réussie sur une VM de test, deux fois de suite (idempotence) ; cas d'erreur testés (machine éteinte, fichier absent) ; journal lisible et code de sortie documenté ; aucun secret en clair ; script versionné dans git ; compte d'exécution dédié aux droits minimaux ; script et répertoire protégés en écriture ; supervision du résultat (date de dernière exécution réussie, voir m14-c04).</p></div>

<h2>Conclusion</h2>
<p>Un script de production se distingue d'un script de dépannage par sa lisibilité, son idempotence, sa journalisation, ses codes de sortie, sa gestion des secrets, les tests qu'il a subis et l'historique git qui l'accompagne. Sa planification, par cron, timer systemd ou Planificateur de tâches, n'est que la dernière étape, et elle exige de choisir un compte d'exécution aux droits minimaux, sans mot de passe en clair et sans compte personnel. Ces pratiques sont mises en œuvre dans le projet du module m04 : un script d'inventaire et de rapport quotidien, en Bash pour SRV-LNX01 et en PowerShell pour le parc Windows de Transports Durand.</p>
`,
  resume: [
    "Un script de production est lisible : en-tête documenté, noms explicites, commentaires qui expliquent le pourquoi, aucune valeur codée en dur, aucun alias.",
    "Un script idempotent produit le même état final qu'il soit exécuté une ou dix fois : on vérifie l'état avant d'agir (mkdir -p, grep -q ||, Test-Path).",
    "Chaque exécution laisse une trace datée indiquant machine, compte, action et résultat : logger et journalctl sous Linux, fichier journal et Start-Transcript en PowerShell.",
    "Les codes de sortie sont documentés (0 succès, non nul échec) ; trap ... EXIT nettoie en Bash ; exit n en PowerShell alimente $LASTEXITCODE et le Planificateur de tâches.",
    "Aucun mot de passe en clair : ni dans le script, ni en argument (visible avec ps), ni dans git ; utiliser un fichier protégé, Export-Clixml (lié au compte et à la machine), SecretManagement, des clés SSH ou un gMSA.",
    "On teste sur une VM avec instantané, en mode simulation (-WhatIf, variable SIMULATION), sur les cas limites, puis on déploie progressivement.",
    "ShellCheck (Bash) et PSScriptAnalyzer (PowerShell) détectent les erreurs classiques avant l'exécution.",
    "git enregistre l'historique des scripts : git add, git commit -m, git log, git diff, git restore ; .gitignore exclut journaux et secrets.",
    "Un timer systemd associe un .service (Type=oneshot) et un .timer (OnCalendar, Persistent=true) ; il journalise automatiquement et rattrape les exécutions manquées.",
    "Le Planificateur de tâches (taskschd.msc) se pilote avec New-ScheduledTaskAction, New-ScheduledTaskTrigger, New-ScheduledTaskPrincipal et Register-ScheduledTask.",
    "Une tâche s'exécute avec un compte de service dédié aux droits minimaux, jamais un compte personnel ; le script et son répertoire doivent être protégés en écriture."
  ],
  glossaire: [
    { terme: "Idempotence", definition: "Propriété d'un script dont l'exécution répétée produit toujours le même état final, sans doublon ni erreur." },
    { terme: "Journalisation", definition: "Enregistrement daté des actions et résultats d'un script, dans un fichier ou le journal du système." },
    { terme: "logger", definition: "Commande Linux qui envoie un message au journal du système (journald ou syslog), avec une étiquette et une priorité." },
    { terme: "trap", definition: "Commande interne de Bash qui exécute une action à la réception d'un signal ou à la sortie du script (trap ... EXIT)." },
    { terme: "Start-Transcript", definition: "Cmdlet qui enregistre dans un fichier tout ce qui s'affiche dans la session PowerShell, erreurs comprises." },
    { terme: "DPAPI", definition: "Data Protection API : mécanisme de chiffrement de Windows lié à un compte et à une machine, utilisé par Export-Clixml pour protéger un mot de passe." },
    { terme: "gMSA", definition: "Group Managed Service Account : compte de service Active Directory dont le mot de passe est géré et renouvelé automatiquement par l'annuaire." },
    { terme: "ShellCheck", definition: "Analyseur statique de scripts shell qui signale les erreurs et pièges courants avec un code (par exemple SC2086)." },
    { terme: "PSScriptAnalyzer", definition: "Analyseur statique officiel de scripts PowerShell, basé sur des règles de bonnes pratiques." },
    { terme: "git", definition: "Logiciel de gestion de versions qui enregistre l'historique des modifications de fichiers et permet de revenir à une version antérieure." },
    { terme: "Commit", definition: "Enregistrement dans l'historique git d'un ensemble cohérent de modifications, accompagné d'un message." },
    { terme: "Timer systemd", definition: "Unité systemd (.timer) qui déclenche un service à des dates définies par OnCalendar, alternative moderne à cron." },
    { terme: "Planificateur de tâches", definition: "Service Windows (console taskschd.msc) qui exécute des actions selon des déclencheurs : horaire, démarrage, ouverture de session, événement." },
    { terme: "Moindre privilège", definition: "Principe selon lequel un compte ne dispose que des droits strictement nécessaires à sa fonction." },
    { terme: "Compte de service", definition: "Compte dédié à l'exécution d'un service ou d'une tâche, distinct des comptes personnels des utilisateurs et administrateurs." }
  ],
  videos: [
    { type: "chaine", titre: "Xavki", detail: "Vidéos en français sur git, systemd et les bonnes pratiques d'automatisation sous Linux." },
    { type: "recherche", titre: "systemd timer remplacer cron tutoriel", detail: "Créer un couple service et timer, et comparer avec cron." },
    { type: "recherche", titre: "Register-ScheduledTask PowerShell tâche planifiée", detail: "Créer et gérer des tâches planifiées Windows en PowerShell." },
    { type: "recherche", titre: "git débutant tutoriel français commandes de base", detail: "Comprendre git init, add, commit, log et diff." },
    { type: "recherche", titre: "gMSA compte de service géré tâche planifiée", detail: "Mettre en place un compte de service géré pour exécuter des tâches sans mot de passe stocké." },
    { type: "recherche", titre: "ShellCheck PSScriptAnalyzer analyse script", detail: "Démonstrations des deux analyseurs statiques et de leurs règles." }
  ]
});

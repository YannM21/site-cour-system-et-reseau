COURSE.registerExos({
  id: "m04-c05",
  exercices: [
    {
      titre: "Idempotent ou non ? Réécrire des commandes",
      niveau: 1,
      enonce: `
<p>Un script de préparation de SRV-LNX01 et un script de préparation de SRV-FIC01 doivent pouvoir être relancés sans crainte. Pour chaque commande, indiquez si elle est idempotente (même état final et aucune erreur, qu'on l'exécute une ou dix fois). Si elle ne l'est pas, réécrivez-la.</p>
<table>
  <thead><tr><th>N°</th><th>Commande</th></tr></thead>
  <tbody>
    <tr><td>1</td><td><code>mkdir /srv/exports</code></td></tr>
    <tr><td>2</td><td><code>echo "10.10.10.20 SRV-FIC01" &gt;&gt; /etc/hosts</code></td></tr>
    <tr><td>3</td><td><code>useradd -m s.bernard</code></td></tr>
    <tr><td>4</td><td><code>ln -s /srv/partage /home/s.bernard/partage</code></td></tr>
    <tr><td>5</td><td><code>cp /srv/modeles/durand.conf /etc/durand.conf</code></td></tr>
    <tr><td>6</td><td><code>rm -f /tmp/verrou-sauvegarde</code></td></tr>
    <tr><td>7</td><td><code>systemctl enable --now nginx</code></td></tr>
    <tr><td>8</td><td><code>New-Item -ItemType Directory -Path C:&#92;Rapports</code></td></tr>
    <tr><td>9</td><td><code>Add-Content -Path C:&#92;Scripts&#92;serveurs.txt -Value 'SRV-SAV01'</code></td></tr>
    <tr><td>10</td><td><code>Add-LocalGroupMember -SID 'S-1-5-32-544' -Member 'maint.local'</code></td></tr>
  </tbody>
</table>`,
      correction: `
<table>
  <thead><tr><th>N°</th><th>Idempotente ?</th><th>Explication et réécriture</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>Non</td><td>Échoue si le répertoire existe : <code>mkdir -p /srv/exports</code>.</td></tr>
    <tr><td>2</td><td>Non</td><td>Ajoute une ligne à chaque exécution : <code>grep -q "SRV-FIC01" /etc/hosts || echo "10.10.10.20 SRV-FIC01" &gt;&gt; /etc/hosts</code>.</td></tr>
    <tr><td>3</td><td>Non</td><td>Échoue si le compte existe : <code>id s.bernard &gt; /dev/null 2&gt;&amp;1 || useradd -m s.bernard</code>.</td></tr>
    <tr><td>4</td><td>Non</td><td>Échoue avec « Le fichier existe » à la deuxième exécution : <code>ln -sfn /srv/partage /home/s.bernard/partage</code> remplace le lien existant (<code>-f</code>) sans descendre dans le répertoire qu'il désigne (<code>-n</code>).</td></tr>
    <tr><td>5</td><td>Oui</td><td>Copier le même fichier donne le même état final. Attention cependant : une modification faite à la main dans <code>/etc/durand.conf</code> est écrasée à chaque passage, ce qui est voulu dans une démarche « état souhaité », mais doit être su de toute l'équipe.</td></tr>
    <tr><td>6</td><td>Oui</td><td>Avec <code>-f</code>, <code>rm</code> ne signale pas l'absence du fichier.</td></tr>
    <tr><td>7</td><td>Oui</td><td>Activer un service déjà activé et démarrer un service déjà démarré ne change rien.</td></tr>
    <tr><td>8</td><td>Non</td><td>Erreur si le dossier existe : <code>if (-not (Test-Path -Path C:&#92;Rapports)) { New-Item -ItemType Directory -Path C:&#92;Rapports }</code>, ou <code>New-Item ... -Force</code>, qui ne signale pas un dossier existant.</td></tr>
    <tr><td>9</td><td>Non</td><td>Ajoute un doublon à chaque passage : <code>if (-not (Select-String -Path C:&#92;Scripts&#92;serveurs.txt -Pattern '^SRV-SAV01$' -Quiet)) { Add-Content -Path C:&#92;Scripts&#92;serveurs.txt -Value 'SRV-SAV01' }</code>.</td></tr>
    <tr><td>10</td><td>Non</td><td>Erreur « est déjà membre » à la deuxième exécution : <code>if (-not (Get-LocalGroupMember -SID 'S-1-5-32-544' | Where-Object Name -like '*&#92;maint.local')) { Add-LocalGroupMember -SID 'S-1-5-32-544' -Member 'maint.local' }</code>. Le nom renvoyé par <code>Get-LocalGroupMember</code> est préfixé par la machine (<code>SRV-FIC01&#92;maint.local</code>), d'où le motif avec étoile.</td></tr>
  </tbody>
</table>
<p><strong>Principe</strong> : vérifier l'état, puis agir seulement si nécessaire. Les options natives (<code>-p</code>, <code>-f</code>, <code>-Force</code>) sont préférables quand elles existent, car elles évitent une condition. Dans le doute, le test est simple : exécutez le script deux fois de suite sur une VM ; la seconde exécution ne doit produire ni erreur ni modification.</p>
<p><strong>Erreurs fréquentes</strong> : croire qu'une commande qui « réussit » est forcément idempotente (la ligne 2 réussit à chaque fois, en créant des doublons) ; masquer l'erreur avec <code>2&gt;/dev/null</code> ou <code>-ErrorAction SilentlyContinue</code> au lieu de tester l'état, ce qui cache aussi les vraies pannes.</p>`
    },
    {
      titre: "Traduire une planification : cron, timer systemd, Planificateur de tâches",
      niveau: 1,
      enonce: `
<p>Pour chaque besoin, écrivez : la ligne crontab (cinq champs), l'expression <code>OnCalendar</code> d'un timer systemd (ou la directive adaptée), et le déclencheur PowerShell <code>New-ScheduledTaskTrigger</code>. Si l'un des trois outils ne sait pas exprimer le besoin, dites-le et proposez une solution.</p>
<ol>
  <li>Chaque jour à 6 h 30.</li>
  <li>Du lundi au vendredi à 2 h 30.</li>
  <li>Toutes les 15 minutes.</li>
  <li>Le 1er de chaque mois à 23 h.</li>
  <li>Une fois, environ 5 minutes après chaque démarrage de la machine.</li>
</ol>
<p>Enfin, le serveur est éteint pour maintenance chaque premier dimanche du mois de 1 h à 5 h. Quelle option, pour chaque outil, permet de rattraper une exécution de 2 h 30 manquée ?</p>`,
      correction: `
<table>
  <thead><tr><th>Besoin</th><th>cron</th><th>OnCalendar (timer)</th><th>New-ScheduledTaskTrigger</th></tr></thead>
  <tbody>
    <tr><td>1</td><td><code>30 6 * * *</code></td><td><code>*-*-* 06:30:00</code></td><td><code>-Daily -At '06:30'</code></td></tr>
    <tr><td>2</td><td><code>30 2 * * 1-5</code></td><td><code>Mon..Fri *-*-* 02:30:00</code></td><td><code>-Weekly -DaysOfWeek Monday, Tuesday, Wednesday, Thursday, Friday -At '02:30'</code></td></tr>
    <tr><td>3</td><td><code>*/15 * * * *</code></td><td><code>*:0/15</code></td><td><code>-Once -At '00:00' -RepetitionInterval (New-TimeSpan -Minutes 15)</code></td></tr>
    <tr><td>4</td><td><code>0 23 1 * *</code></td><td><code>*-*-01 23:00:00</code></td><td>Impossible : la cmdlet ne propose pas de déclencheur mensuel</td></tr>
    <tr><td>5</td><td><code>@reboot</code> (sans délai)</td><td>Directive <code>OnBootSec=5min</code> dans la section <code>[Timer]</code></td><td><code>-AtStartup</code>, puis <code>$declencheur.Delay = 'PT5M'</code> avant l'enregistrement (ou le retard réglé dans la console)</td></tr>
  </tbody>
</table>
<ul>
  <li><strong>Vérifier une expression</strong> : <code>systemd-analyze calendar "Mon..Fri *-*-* 02:30:00"</code> affiche la forme normalisée et la prochaine échéance. C'est le réflexe à avoir avant d'activer un timer.</li>
  <li><strong>Besoin 3 sous Windows</strong> : un déclencheur unique (<code>-Once</code>) répété toutes les 15 minutes ; sans <code>-RepetitionDuration</code>, la répétition se poursuit sans fin de durée sur les versions actuelles de Windows. Vérifiez le résultat dans l'onglet Déclencheurs de <code>taskschd.msc</code>.</li>
  <li><strong>Besoin 4 sous Windows</strong> : <code>New-ScheduledTaskTrigger</code> ne connaît que <code>-Once</code>, <code>-Daily</code>, <code>-Weekly</code>, <code>-AtLogOn</code> et <code>-AtStartup</code>. On crée la tâche en PowerShell avec un autre déclencheur, puis on le remplace par un déclencheur « Mensuel » dans la console <code>taskschd.msc</code> ; ou bien on garde un déclencheur quotidien et le script vérifie lui-même que <code>(Get-Date).Day -eq 1</code>.</li>
  <li><strong>Besoin 5</strong> : <code>@reboot</code> lance la commande dès le démarrage de cron, sans délai réglable. Un timer avec <code>OnBootSec=5min</code> est plus fin : il laisse le temps au réseau et aux montages d'être prêts.</li>
</ul>
<p><strong>Rattrapage</strong> : cron n'a aucune option, l'exécution est perdue (sauf outil complémentaire comme anacron pour les tâches quotidiennes de <code>/etc/cron.daily</code>) ; timer systemd : <code>Persistent=true</code> ; Planificateur de tâches : <code>New-ScheduledTaskSettingsSet -StartWhenAvailable</code> (« Exécuter la tâche dès que possible si un démarrage planifié est manqué »).</p>
<p><strong>Erreurs fréquentes</strong> : écrire <code>OnCalendar=02:30 Mon-Fri</code> (le jour se place en tête et la plage s'écrit avec deux points) ; confondre le jour de la semaine 0 de cron (dimanche) avec <code>Mon</code> ; croire que <code>-Daily</code> accepte un paramètre de jour du mois.</p>`
    },
    {
      titre: "Revue de code : un script de sauvegarde à remettre d'aplomb",
      niveau: 2,
      enonce: `
<p>Lors d'un audit de SRV-LNX01, vous trouvez ce script, écrit par un ancien stagiaire et toujours planifié :</p>
<pre><code class="lang-bash">#!/bin/bash
# sauvegarde
mot_de_passe="MotDePasseEnClair"
cd /srv/compta
mkdir /srv/sauvegardes/compta
tar -czf /srv/sauvegardes/compta/compta.tar.gz *
sshpass -p $mot_de_passe scp /srv/sauvegardes/compta/compta.tar.gz j.martin@10.10.10.50:/sauvegardes/
echo "10.10.10.50 SRV-SAV01" &gt;&gt; /etc/hosts
echo "sauvegarde finie"</code></pre>
<p>Et voici ce que vous observez :</p>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ ls -l /home/adm.dupont/sauvegarde.sh
-rwxrwxrwx 1 adm.dupont adm.dupont 312 3 mars   2025 /home/adm.dupont/sauvegarde.sh
adm.dupont@SRV-LNX01:~$ sudo crontab -l
0 2 * * * /home/adm.dupont/sauvegarde.sh
adm.dupont@SRV-LNX01:~$ grep -c SRV-SAV01 /etc/hosts
617</pre>
<p>Dressez la liste des défauts, classés par gravité (sécurité, fiabilité, maintenabilité), puis écrivez le script corrigé complet et la façon de le planifier, en respectant les pratiques du chapitre : compte de service dédié, clé SSH, journalisation, codes de sortie, idempotence.</p>`,
      correction: `
<p><strong>Défauts de sécurité (à traiter immédiatement)</strong></p>
<ol>
  <li><strong>Script modifiable par tous (<code>rwxrwxrwx</code>) et exécuté par root</strong> : n'importe quel utilisateur du serveur peut y ajouter une ligne et l'obtenir exécutée en root la nuit suivante. C'est une élévation de privilèges directe.</li>
  <li><strong>Mot de passe en clair</strong> dans le fichier, lisible par tous, et passé en argument à <code>sshpass</code> : il apparaît dans la liste des processus (<code>ps aux</code>) pendant le transfert. Il doit être considéré comme compromis et changé.</li>
  <li><strong>Compte personnel <code>j.martin</code></strong> utilisé pour le transfert : son changement de mot de passe ou son départ casse la sauvegarde, et ses droits sont sans rapport avec le besoin.</li>
  <li><strong>Script dans un répertoire personnel</strong>, hors de tout dépôt et de toute revue.</li>
</ol>
<p><strong>Défauts de fiabilité</strong></p>
<ol start="5">
  <li><code>cd /srv/compta</code> non vérifié : si le partage n'est pas monté, <code>tar ... *</code> archive le répertoire personnel de root.</li>
  <li><code>mkdir</code> non idempotent : une erreur chaque nuit, qui banalise les messages d'erreur.</li>
  <li>Archive au nom fixe : chaque nuit écrase la précédente ; aucun historique, aucune rétention.</li>
  <li>Ligne ajoutée à <code>/etc/hosts</code> à chaque exécution : 617 doublons après deux ans.</li>
  <li>Pas de <code>set -euo pipefail</code>, aucun code de sortie, aucune journalisation ; « sauvegarde finie » s'affiche même si tout a échoué, et la sortie part dans un courrier local que personne ne lit.</li>
</ol>
<p><strong>Défauts de maintenabilité</strong> : pas d'en-tête (rôle, prérequis, codes de sortie), valeurs codées en dur au milieu du code, variable non protégée par des guillemets.</p>
<p><strong>Script corrigé</strong> (<code>/usr/local/sbin/sauvegarde_compta.sh</code>, propriété de root, droits 755) :</p>
<pre><code class="lang-bash">#!/bin/bash
# ------------------------------------------------------------------
# sauvegarde_compta.sh - Archive /srv/compta et copie l'archive sur SRV-SAV01
# Usage     : sauvegarde_compta.sh              (aucun argument)
# Prérequis : compte système svc-sauvegarde, membre du groupe compta (lecture) ;
#             clé SSH dédiée /var/lib/svc-sauvegarde/.ssh/id_sauvegarde,
#             autorisée sur SRV-SAV01 pour le compte svc-sauvegarde
# Sorties   : 0 = succès, 1 = erreur d'exécution
# Journal   : journalctl -t sauvegarde_compta
# ------------------------------------------------------------------
set -euo pipefail

readonly SOURCE="/srv/compta"
readonly DESTINATION="/srv/sauvegardes/compta"
readonly SERVEUR_SAUVEGARDE="10.10.10.50"
readonly CLE_SSH="/var/lib/svc-sauvegarde/.ssh/id_sauvegarde"
readonly JOURS_CONSERVATION=14
readonly ETIQUETTE="sauvegarde_compta"

journaliser() {
    local niveau="$1"; shift
    logger -t "$ETIQUETTE" -p "user.$niveau" "$*"
}

fin() {
    local code=$?
    if (( code != 0 )); then
        journaliser err "Échec de la sauvegarde (code $code)"
    fi
}
trap fin EXIT

if [[ ! -d $SOURCE ]]; then
    journaliser err "Répertoire source absent : $SOURCE"
    exit 1
fi

mkdir -p "$DESTINATION"
archive="$DESTINATION/compta-$(date +%Y%m%d-%H%M).tar.gz"

journaliser info "Début : archivage de $SOURCE"
tar -czf "$archive" -C "$SOURCE" .
scp -q -i "$CLE_SSH" -o BatchMode=yes -o StrictHostKeyChecking=accept-new "$archive" "svc-sauvegarde@$SERVEUR_SAUVEGARDE:/srv/sauvegardes/srv-lnx01/"
find "$DESTINATION" -name "compta-*.tar.gz" -mtime +"$JOURS_CONSERVATION" -delete
journaliser info "Fin : $archive ($(du -h "$archive" | cut -f 1)) copiée sur $SERVEUR_SAUVEGARDE"
exit 0</code></pre>
<p>Mise en place et planification :</p>
<pre><code class="lang-bash">sudo useradd --system --home-dir /var/lib/svc-sauvegarde --create-home --shell /usr/sbin/nologin svc-sauvegarde
sudo usermod -aG compta svc-sauvegarde
sudo -u svc-sauvegarde mkdir -m 700 /var/lib/svc-sauvegarde/.ssh
sudo -u svc-sauvegarde ssh-keygen -t ed25519 -N "" -f /var/lib/svc-sauvegarde/.ssh/id_sauvegarde
sudo install -d -o svc-sauvegarde -g svc-sauvegarde -m 750 /srv/sauvegardes/compta
sudo cp sauvegarde_compta.sh /usr/local/sbin/ &amp;&amp; sudo chmod 755 /usr/local/sbin/sauvegarde_compta.sh
sudo crontab -e              # supprimer la ligne qui lançait /home/adm.dupont/sauvegarde.sh
sudo mv /home/adm.dupont/sauvegarde.sh /root/sauvegarde.sh.incident   # conservé pour analyse : modifiable par tous et exécuté en root
echo '0 2 * * * svc-sauvegarde /usr/local/sbin/sauvegarde_compta.sh' | sudo tee /etc/cron.d/sauvegarde-compta
sudo sed -i '/SRV-SAV01/d' /etc/hosts &amp;&amp; echo "10.10.10.50 SRV-SAV01" | sudo tee -a /etc/hosts</code></pre>
<p><strong>Points clés :</strong></p>
<ul>
  <li><strong>Plus aucun secret</strong> : l'authentification passe par une clé SSH dédiée au compte de service, dont la clé publique est autorisée sur SRV-SAV01 (voir m03-c06) ; <code>-o BatchMode=yes</code> fait échouer <code>scp</code> au lieu de demander un mot de passe. Le compte <code>svc-sauvegarde</code> n'a pas de shell de connexion et ne lit <code>/srv/compta</code> que par son groupe.</li>
  <li><strong><code>trap fin EXIT</code></strong> : avec <code>set -e</code>, toute commande en échec arrête le script ; la fonction <code>fin</code>, exécutée à la sortie, lit le code (<code>$?</code>) et journalise l'échec. Le code d'origine est conservé et visible par cron ou systemd.</li>
  <li><strong><code>tar -C "$SOURCE" .</code></strong> archive le contenu du répertoire sans dépendre du répertoire courant ni d'un caractère générique.</li>
  <li><strong>Archives datées et rétention</strong> par <code>find -mtime +14 -delete</code> : relancer le script crée une nouvelle archive sans détruire les précédentes, et la purge reste bornée.</li>
  <li><strong><code>logger -t</code></strong> : chaque exécution est consultable avec <code>journalctl -t sauvegarde_compta</code> et remonte vers la centralisation des journaux.</li>
  <li><strong><code>/etc/cron.d/</code></strong> avec le sixième champ <code>svc-sauvegarde</code> : la tâche n'est plus exécutée par root ; le fichier de planification est versionnable avec le script.</li>
  <li><strong>Nettoyage de <code>/etc/hosts</code></strong> : <code>sed -i '/SRV-SAV01/d'</code> supprime tous les doublons, puis une seule ligne est rajoutée ; le script lui-même ne touche plus à ce fichier, qui ne relève pas d'une sauvegarde.</li>
</ul>
<p><strong>À ne pas oublier</strong> : changer le mot de passe exposé de <code>j.martin</code>, vérifier dans <code>/var/log</code> et les journaux qu'aucun autre usage n'en a été fait, et contrôler le lendemain la présence d'une archive datée sur SRV-SAV01. Une sauvegarde se vérifie par une restauration de test (voir m12-c01).</p>`
    },
    {
      titre: "Écrire un script PowerShell de purge prêt pour la production",
      niveau: 2,
      enonce: `
<p>Sur SRV-FIC01, les dossiers <code>C:&#92;Rapports</code> et <code>C:&#92;Scripts&#92;Logs</code> grossissent sans fin. Écrivez <code>C:&#92;Scripts&#92;Purge-Rapports.ps1</code>, destiné à une tâche planifiée :</p>
<ol>
  <li>bloc d'aide complet, avec les codes de sortie : 0 succès, 1 erreur d'exécution, 2 dossier introuvable ;</li>
  <li>paramètres : <code>-Dossier</code> (obligatoire, un ou plusieurs dossiers), <code>-JoursConservation</code> (de 7 à 3650 ; 90 par défaut), <code>-DossierLogs</code> (par défaut <code>C:&#92;Scripts&#92;Logs</code>) ;</li>
  <li>prise en charge de <code>-WhatIf</code> : en simulation, rien n'est supprimé, mais le journal est tout de même écrit ;</li>
  <li>suppression des seuls fichiers <code>.csv</code>, <code>.html</code>, <code>.json</code>, <code>.log</code> et <code>.txt</code> plus anciens que la durée de conservation ;</li>
  <li>journal mensuel <code>purge-AAAAMM.log</code> : date, machine, compte, niveau, message, au début et à la fin de chaque exécution, et en cas d'erreur.</li>
</ol>
<p>Indiquez ensuite comment tester le script avant sa planification, et le piège à éviter quand on le lance avec <code>powershell.exe -File</code> pour plusieurs dossiers.</p>`,
      correction: `
<pre><code class="lang-powershell">&lt;#
.SYNOPSIS
    Supprime les rapports et journaux plus anciens qu'une durée de conservation.
.DESCRIPTION
    Parcourt les dossiers indiqués et supprime les fichiers .csv, .html, .json, .log et .txt
    dont la dernière modification est antérieure à la durée de conservation.
    Chaque exécution est journalisée. Prend en charge -WhatIf (simulation).
.PARAMETER Dossier
    Dossiers à purger.
.PARAMETER JoursConservation
    Âge minimal, en jours, des fichiers supprimés (de 7 à 3650 ; 90 par défaut).
.PARAMETER DossierLogs
    Dossier du journal de la purge.
.EXAMPLE
    .&#92;Purge-Rapports.ps1 -Dossier C:&#92;Rapports, C:&#92;Scripts&#92;Logs -JoursConservation 90 -WhatIf
.NOTES
    Codes de sortie : 0 = succès, 1 = erreur d'exécution, 2 = dossier introuvable.
    Dépôt git : scripts-windows. Compte d'exécution : tâche planifiée (SYSTEM ou gMSA).
#&gt;
[CmdletBinding(SupportsShouldProcess)]
param(
    [Parameter(Mandatory)]
    [string[]]$Dossier,

    [ValidateRange(7, 3650)]
    [int]$JoursConservation = 90,

    [string]$DossierLogs = 'C:&#92;Scripts&#92;Logs'
)

$journal = Join-Path -Path $DossierLogs -ChildPath ('purge-{0:yyyyMM}.log' -f (Get-Date))

function Write-Journal {
    param(
        [ValidateSet('INFO', 'AVERT', 'ERREUR')]
        [string]$Niveau,
        [string]$Message
    )
    $ligne = '{0:yyyy-MM-dd HH:mm:ss} {1} {2} [{3}] {4}' -f (Get-Date), $env:COMPUTERNAME, $env:USERNAME, $Niveau, $Message
    Add-Content -Path $journal -Value $ligne -Encoding UTF8 -WhatIf:$false
}

if (-not (Test-Path -Path $DossierLogs)) {
    New-Item -ItemType Directory -Path $DossierLogs -WhatIf:$false | Out-Null
}

foreach ($d in $Dossier) {
    if (-not (Test-Path -Path $d)) {
        Write-Journal -Niveau ERREUR -Message "Dossier introuvable : $d"
        exit 2
    }
}

$limite = (Get-Date).AddDays(-$JoursConservation)
$mode = 'REEL'
if ($WhatIfPreference) {
    $mode = 'SIMULATION'
}
Write-Journal -Niveau INFO -Message "Début ($mode) : conservation de $JoursConservation jours, limite $($limite.ToString('yyyy-MM-dd'))"

try {
    $anciens = @(Get-ChildItem -Path $Dossier -File -Recurse -Include *.csv, *.html, *.json, *.log, *.txt -ErrorAction Stop |
        Where-Object LastWriteTime -lt $limite)
    $supprimes = 0
    foreach ($fichier in $anciens) {
        if ($PSCmdlet.ShouldProcess($fichier.FullName, 'Supprimer')) {
            Remove-Item -Path $fichier.FullName -ErrorAction Stop
            $supprimes++
        }
    }
    Write-Journal -Niveau INFO -Message "Fin ($mode) : $supprimes fichier(s) supprimé(s) sur $($anciens.Count) candidat(s)"
    exit 0
}
catch {
    Write-Journal -Niveau ERREUR -Message $_.Exception.Message
    exit 1
}</code></pre>
<p><strong>Tests avant planification</strong> (fichiers vieillis artificiellement dans un dossier d'essai) :</p>
<pre><code class="lang-powershell">New-Item -ItemType Directory -Path C:&#92;Essai-Purge -Force | Out-Null
foreach ($nom in 'vieux1.csv', 'vieux2.html', 'vieux.exe', 'recent.csv') {
    $f = New-Item -ItemType File -Path "C:&#92;Essai-Purge&#92;$nom" -Force
    if ($nom -like 'vieux*') { $f.LastWriteTime = (Get-Date).AddDays(-120) }
}
C:&#92;Scripts&#92;Purge-Rapports.ps1 -Dossier C:&#92;Essai-Purge -WhatIf
C:&#92;Scripts&#92;Purge-Rapports.ps1 -Dossier C:&#92;Essai-Purge ; "Code : $LASTEXITCODE"
C:&#92;Scripts&#92;Purge-Rapports.ps1 -Dossier C:&#92;Essai-Purge ; "Code : $LASTEXITCODE"      # idempotence : 0 suppression
C:&#92;Scripts&#92;Purge-Rapports.ps1 -Dossier C:&#92;Absent ; "Code : $LASTEXITCODE"           # 2
Get-Content -Path C:&#92;Scripts&#92;Logs&#92;purge-*.log</code></pre>
<pre class="terminal">WhatIf : Opération « Supprimer » en cours sur la cible « C:&#92;Essai-Purge&#92;vieux1.csv ».
WhatIf : Opération « Supprimer » en cours sur la cible « C:&#92;Essai-Purge&#92;vieux2.html ».
Code : 0
Code : 0
Code : 2
2026-11-14 10:41:02 SRV-FIC01 adm.dupont [INFO] Début (SIMULATION) : conservation de 90 jours, limite 2026-08-16
2026-11-14 10:41:02 SRV-FIC01 adm.dupont [INFO] Fin (SIMULATION) : 0 fichier(s) supprimé(s) sur 2 candidat(s)
2026-11-14 10:41:09 SRV-FIC01 adm.dupont [INFO] Début (REEL) : conservation de 90 jours, limite 2026-08-16
2026-11-14 10:41:09 SRV-FIC01 adm.dupont [INFO] Fin (REEL) : 2 fichier(s) supprimé(s) sur 2 candidat(s)
2026-11-14 10:41:15 SRV-FIC01 adm.dupont [INFO] Début (REEL) : conservation de 90 jours, limite 2026-08-16
2026-11-14 10:41:15 SRV-FIC01 adm.dupont [INFO] Fin (REEL) : 0 fichier(s) supprimé(s) sur 0 candidat(s)
2026-11-14 10:41:20 SRV-FIC01 adm.dupont [ERREUR] Dossier introuvable : C:&#92;Absent</pre>
<p><strong>Points clés :</strong></p>
<ul>
  <li><strong><code>[CmdletBinding(SupportsShouldProcess)]</code></strong> donne au script les paramètres <code>-WhatIf</code> et <code>-Confirm</code>. <code>$PSCmdlet.ShouldProcess(cible, action)</code> renvoie faux en simulation et affiche le message « WhatIf » : la suppression n'a pas lieu.</li>
  <li><strong><code>-WhatIf:$false</code></strong> sur <code>Add-Content</code> et <code>New-Item</code> : en simulation, la préférence <code>$WhatIfPreference</code> se propage à toutes les cmdlets qui la prennent en charge ; sans cette précision, le journal lui-même ne serait jamais écrit lors d'une simulation.</li>
  <li><strong>Les codes de sortie</strong> sont documentés dans l'aide et produits par <code>exit</code>. Lancé par <code>powershell.exe -File</code> ou <code>pwsh.exe -File</code>, le script transmet ce code au Planificateur de tâches (colonne « Résultat de la dernière exécution ») et à <code>$LASTEXITCODE</code>.</li>
  <li><strong><code>-ErrorAction Stop</code></strong> dans le <code>try</code> : un fichier verrouillé ou un accès refusé devient une erreur bloquante, journalisée, avec le code 1.</li>
  <li><strong><code>-Include</code></strong> limite la purge à des types de fichiers connus : un exécutable déposé par erreur dans le dossier n'est jamais supprimé.</li>
  <li><strong>Le journal est mensuel</strong> et se trouve lui-même dans un dossier purgé : il ne grossit pas indéfiniment.</li>
</ul>
<p><strong>Le piège de <code>-File</code></strong> : avec <code>powershell.exe -File script.ps1 -Dossier C:&#92;Rapports, C:&#92;Scripts&#92;Logs</code>, les arguments sont transmis comme de simples chaînes : la virgule ne construit pas de tableau, et le script reçoit des valeurs inattendues (lors d'un essai, le second chemin a même été pris pour la valeur de <code>-JoursConservation</code>). Pour une tâche planifiée, créez une action par dossier, ou utilisez <code>-Command "&amp; 'C:&#92;Scripts&#92;Purge-Rapports.ps1' -Dossier 'C:&#92;Rapports','C:&#92;Scripts&#92;Logs'; exit $LASTEXITCODE"</code> : le <code>exit $LASTEXITCODE</code> final est indispensable, car avec <code>-Command</code>, Windows PowerShell 5.1 ne renvoie que 0 ou 1 et perdrait le code 2.</p>
<p><strong>Erreurs fréquentes</strong> : appeler <code>Remove-Item</code> sans <code>ShouldProcess</code> et sans <code>-WhatIf</code> lors des essais ; journaliser avec <code>Write-Host</code> ; utiliser <code>exit</code> sans valeur, ce qui renvoie 0 même après une erreur.</p>`
    },
    {
      titre: "Mettre en production une purge sous Linux : script, compte de service et timer systemd",
      niveau: 3,
      enonce: `
<p>Le répertoire <code>/srv/exports</code> de SRV-LNX01 reçoit chaque jour des exports CSV de l'outil de gestion des tournées. Le responsable informatique demande une purge automatique des exports de plus de 30 jours, conforme à la liste de contrôle du chapitre. Livrez :</p>
<ol>
  <li>le script complet <code>/usr/local/sbin/purge_exports.sh</code> : en-tête, argument facultatif « nombre de jours » validé (1 à 3650), mode simulation par la variable d'environnement <code>SIMULATION=1</code>, journalisation par <code>logger</code> sous l'étiquette <code>purge_exports</code>, journalisation automatique de tout arrêt en erreur, codes de sortie 0, 1 et 2, comportement idempotent ;</li>
  <li>les commandes de création du compte système <code>svc-exports</code> et du groupe <code>exports</code>, et les droits de <code>/srv/exports</code> ;</li>
  <li>les fichiers <code>purge-exports.service</code> et <code>purge-exports.timer</code> (tous les jours à 3 h 15, rattrapage si le serveur était éteint, démarrage étalé sur 5 minutes), le service s'exécutant sous <code>svc-exports</code> avec quelques options de durcissement ;</li>
  <li>la procédure de test et de vérification.</li>
</ol>`,
      correction: `
<p><strong>1. Le script</strong></p>
<pre><code class="lang-bash">#!/bin/bash
# ------------------------------------------------------------------
# purge_exports.sh - Supprime les exports CSV de plus de N jours
# Usage     : purge_exports.sh [JOURS]          (30 par défaut, de 1 à 3650)
#             SIMULATION=1 purge_exports.sh    liste sans rien supprimer
# Prérequis : exécuté par le compte svc-exports, membre du groupe exports
# Sorties   : 0 = succès, 1 = erreur d'exécution, 2 = mauvais usage
# Journal   : journalctl -t purge_exports
# ------------------------------------------------------------------
set -euo pipefail

readonly REPERTOIRE_EXPORTS="/srv/exports"
readonly JOURS_CONSERVATION="$&#123;1:-30}"
readonly SIMULATION="$&#123;SIMULATION:-0}"
readonly ETIQUETTE="purge_exports"

journaliser() {
    local niveau="$1"; shift
    logger -t "$ETIQUETTE" -p "user.$niveau" "$*"
}

fin() {
    local code=$?
    if (( code != 0 )); then
        journaliser err "Arrêt en erreur (code $code)"
    fi
}
trap fin EXIT

if ! [[ $JOURS_CONSERVATION =~ ^[0-9]+$ ]] || (( JOURS_CONSERVATION &lt; 1 || JOURS_CONSERVATION &gt; 3650 )); then
    echo "Usage : $0 [JOURS entre 1 et 3650]" &gt;&amp;2
    exit 2
fi

if [[ ! -d $REPERTOIRE_EXPORTS ]]; then
    journaliser err "Répertoire absent : $REPERTOIRE_EXPORTS"
    exit 1
fi

journaliser info "Début de la purge (conservation : $JOURS_CONSERVATION jours, simulation : $SIMULATION)"

if [[ $SIMULATION == 1 ]]; then
    find "$REPERTOIRE_EXPORTS" -type f -name "*.csv" -mtime +"$JOURS_CONSERVATION" -print
    nb=$(find "$REPERTOIRE_EXPORTS" -type f -name "*.csv" -mtime +"$JOURS_CONSERVATION" | wc -l)
    journaliser info "Simulation : $nb fichier(s) seraient supprimés"
else
    nb=$(find "$REPERTOIRE_EXPORTS" -type f -name "*.csv" -mtime +"$JOURS_CONSERVATION" -print -delete | wc -l)
    journaliser info "Fin de la purge : $nb fichier(s) supprimé(s)"
fi
exit 0</code></pre>
<p><strong>2. Compte de service et droits</strong></p>
<pre><code class="lang-bash">sudo groupadd --system exports
sudo useradd --system --gid exports --no-create-home --shell /usr/sbin/nologin svc-exports
sudo mkdir -p /srv/exports
sudo chown root:exports /srv/exports
sudo chmod 2770 /srv/exports          # setgid : les fichiers déposés héritent du groupe exports
sudo cp purge_exports.sh /usr/local/sbin/
sudo chown root:root /usr/local/sbin/purge_exports.sh
sudo chmod 755 /usr/local/sbin/purge_exports.sh</code></pre>
<p><strong>3. Les unités systemd</strong></p>
<pre><code class="lang-text"># /etc/systemd/system/purge-exports.service
[Unit]
Description=Purge des exports CSV de plus de 30 jours

[Service]
Type=oneshot
User=svc-exports
Group=exports
ExecStart=/usr/local/sbin/purge_exports.sh 30
# Durcissement : système de fichiers en lecture seule, sauf /srv/exports
ProtectSystem=strict
ReadWritePaths=/srv/exports
ProtectHome=true
PrivateTmp=true
NoNewPrivileges=true</code></pre>
<pre><code class="lang-text"># /etc/systemd/system/purge-exports.timer
[Unit]
Description=Planification quotidienne de la purge des exports

[Timer]
OnCalendar=*-*-* 03:15:00
Persistent=true
RandomizedDelaySec=5min

[Install]
WantedBy=timers.target</code></pre>
<p><strong>4. Tests et vérification</strong></p>
<pre><code class="lang-bash"># Données d'essai : deux exports anciens, un récent, un fichier d'un autre type
sudo -u svc-exports touch -d "40 days ago" /srv/exports/tournees-ancien.csv /srv/exports/factures-ancien.csv
sudo -u svc-exports touch /srv/exports/tournees-recent.csv
sudo -u svc-exports touch -d "40 days ago" /srv/exports/notes.txt

shellcheck /usr/local/sbin/purge_exports.sh                      # aucun avertissement attendu
sudo -u svc-exports env SIMULATION=1 /usr/local/sbin/purge_exports.sh 30 ; echo "code : $?"
sudo -u svc-exports /usr/local/sbin/purge_exports.sh abc ; echo "code : $?"
sudo systemd-analyze verify /etc/systemd/system/purge-exports.service /etc/systemd/system/purge-exports.timer
sudo systemctl daemon-reload
sudo systemctl enable --now purge-exports.timer
systemctl list-timers purge-exports.timer
sudo systemctl start purge-exports.service                       # exécution immédiate, pour tester
ls /srv/exports
sudo systemctl start purge-exports.service                       # idempotence
sudo journalctl -t purge_exports --since today</code></pre>
<pre class="terminal">/srv/exports/tournees-ancien.csv
/srv/exports/factures-ancien.csv
code : 0
Usage : /usr/local/sbin/purge_exports.sh [JOURS entre 1 et 3650]
code : 2
NEXT                         LEFT     LAST PASSED UNIT                 ACTIVATES
Sun 2026-11-15 03:17:42 CET  16h left -    -      purge-exports.timer  purge-exports.service
notes.txt  tournees-recent.csv
nov. 14 11:02:10 SRV-LNX01 purge_exports[3120]: Début de la purge (conservation : 30 jours, simulation : 1)
nov. 14 11:02:10 SRV-LNX01 purge_exports[3125]: Simulation : 2 fichier(s) seraient supprimés
nov. 14 11:02:31 SRV-LNX01 purge_exports[3141]: Arrêt en erreur (code 2)
nov. 14 11:04:05 SRV-LNX01 purge_exports[3301]: Début de la purge (conservation : 30 jours, simulation : 0)
nov. 14 11:04:05 SRV-LNX01 purge_exports[3306]: Fin de la purge : 2 fichier(s) supprimé(s)
nov. 14 11:04:12 SRV-LNX01 purge_exports[3330]: Début de la purge (conservation : 30 jours, simulation : 0)
nov. 14 11:04:12 SRV-LNX01 purge_exports[3335]: Fin de la purge : 0 fichier(s) supprimé(s)</pre>
<p><strong>Points clés :</strong></p>
<ul>
  <li><strong><code>$&#123;SIMULATION:-0}</code></strong> : la simulation est désactivée par défaut pour une tâche planifiée, mais s'active sans modifier le script. <code>sudo -u svc-exports env SIMULATION=1 ...</code> transmet la variable à travers <code>sudo</code>, qui nettoie normalement l'environnement.</li>
  <li><strong>La validation de l'argument</strong> utilise une expression régulière <em>avant</em> l'évaluation arithmétique : <code>(( ))</code> sur un texte comme « abc » produirait une erreur peu lisible. Grâce au <code>||</code>, la comparaison n'est évaluée que si l'argument est bien un nombre.</li>
  <li><strong><code>trap fin EXIT</code></strong> journalise tout arrêt anormal, y compris ceux provoqués par <code>set -e</code> sur une commande inattendue ; le code de sortie d'origine est conservé pour systemd, qui marque alors le service en échec.</li>
  <li><strong>Idempotence</strong> : une seconde exécution ne trouve plus rien et sort avec 0 ; seuls les <code>.csv</code> sont visés (<code>notes.txt</code> est conservé).</li>
  <li><strong>Moindre privilège</strong> : le compte système n'a pas de shell, n'a de droits que par le groupe <code>exports</code> ; le script et son répertoire appartiennent à root, donc <code>svc-exports</code> ne peut pas le modifier. Le service ajoute une deuxième barrière : <code>ProtectSystem=strict</code> rend tout le système de fichiers en lecture seule pour lui, sauf <code>/srv/exports</code>, et <code>NoNewPrivileges=true</code> lui interdit tout gain de privilège.</li>
  <li><strong>Timer</strong> : on active le <code>.timer</code>, pas le <code>.service</code> ; <code>Persistent=true</code> rattrape la purge si le serveur était éteint à 3 h 15 ; <code>RandomizedDelaySec</code> explique l'heure 03:17:42 affichée par <code>list-timers</code>.</li>
  <li><strong>Journalisation double</strong> : <code>journalctl -t purge_exports</code> montre les messages métier, <code>journalctl -u purge-exports.service</code> montre en plus le démarrage, la fin et le code de retour du service.</li>
</ul>
<p><strong>Dernière étape</strong> : versionner le script et les deux unités dans le dépôt git <code>scripts-linux</code>, et ajouter à la supervision la date de la dernière exécution réussie du service (voir m14-c04).</p>
<p><strong>Erreurs fréquentes</strong> : activer le service au lieu du timer ; oublier <code>systemctl daemon-reload</code> après modification d'une unité ; placer le script dans un répertoire modifiable par <code>svc-exports</code> ; tester uniquement en root, où les problèmes de droits du compte de service n'apparaissent pas.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Qu'est-ce qu'un script idempotent ?", choix: ["Un script qui s'exécute plus vite à chaque passage", "Un script dont l'exécution répétée produit le même état final, sans doublon ni erreur", "Un script qui ne peut être lancé qu'une seule fois", "Un script signé numériquement"], bonne: 1, explication: "L'idempotence garantit qu'on peut relancer un script après une coupure ou par erreur sans dégât : il vérifie l'état avant d'agir. Elle ne dit rien de la vitesse ni de la signature, et un script idempotent est justement conçu pour être relancé sans limite." },
      { q: "Quelle commande crée /srv/exports de façon idempotente ?", choix: ["mkdir -p /srv/exports", "mkdir /srv/exports", "mkdir /srv/exports 2>/dev/null", "rm -rf /srv/exports && mkdir /srv/exports"], bonne: 0, explication: "mkdir -p ne signale pas d'erreur si le répertoire existe et crée les parents manquants. mkdir seul échoue à la seconde exécution ; masquer l'erreur avec 2>/dev/null cache aussi un vrai problème de droits ; supprimer puis recréer détruit le contenu à chaque passage." },
      { q: "Pourquoi ne faut-il pas passer un mot de passe en argument (script.sh -p motdepasse) ?", choix: ["Parce que Bash limite la longueur des arguments", "Parce que les arguments sont chiffrés et illisibles par le script", "Parce que la ligne de commande est visible par les autres utilisateurs dans la liste des processus et reste dans l'historique du shell", "Parce que les arguments ne peuvent pas contenir de caractères spéciaux"], bonne: 2, explication: "La ligne de commande complète d'un processus est lisible par tous avec ps aux, et elle est enregistrée dans l'historique du shell. On préfère un fichier de secrets protégé, une variable fournie par le service, une saisie masquée ou une clé SSH. Les arguments ne sont pas chiffrés, et ni leur longueur ni les caractères spéciaux ne sont le problème." },
      { q: "Un script planifié lit un mot de passe enregistré avec Get-Credential | Export-Clixml. Quel compte peut relire ce fichier avec Import-Clixml ?", choix: ["Tout administrateur du domaine", "Tout utilisateur qui a accès au fichier", "Le compte SYSTEM de n'importe quelle machine", "Uniquement le même compte, sur la même machine, que celui qui a créé le fichier"], bonne: 3, explication: "Export-Clixml chiffre le mot de passe avec DPAPI, lié au compte et à la machine : il faut donc créer le fichier en ouvrant une session avec le compte qui exécutera la tâche, sur la machine concernée. Un autre compte, même administrateur, ne peut pas le déchiffrer avec Import-Clixml." },
      { q: "Lors d'un audit, vous trouvez dans SYSVOL un script .bat contenant en clair le mot de passe d'un compte membre des Admins du domaine. Quelle est la priorité ?", choix: ["Supprimer la ligne du script : le problème est réglé", "Considérer le mot de passe comme compromis : le changer immédiatement, puis rechercher les autres secrets et remplacer le mécanisme (gMSA, GPO)", "Rendre le fichier caché", "Chiffrer le script avec une archive protégée par mot de passe"], bonne: 1, explication: "SYSVOL est lisible par tous les utilisateurs authentifiés : le secret a pu être lu depuis longtemps. Supprimer la ligne ou cacher le fichier ne change rien à ce qui a déjà fuité ; il faut changer le mot de passe, rechercher d'autres secrets et supprimer le besoin de mot de passe. Une archive protégée déplacerait seulement le problème." },
      { q: "Le responsable vous demande si la purge de cette nuit a fonctionné sur SRV-LNX01. Le script journalise avec logger -t purge_exports. Quelle commande lancez-vous ?", choix: ["cat /var/log/purge_exports.log", "tail -f /var/log/auth.log", "journalctl -t purge_exports", "systemctl status logger"], bonne: 2, explication: "logger envoie le message au journal du système avec l'étiquette donnée par -t ; journalctl -t filtre sur cette étiquette. Aucun fichier dédié n'est créé, /var/log/auth.log n'existe plus par défaut sous Debian 12 et 13, et logger n'est pas un service." },
      { q: "À quoi sert trap 'rm -f \"$fichier_temp\"' EXIT dans un script Bash ?", choix: ["À exécuter le nettoyage à la sortie du script, quelle qu'en soit la cause, y compris un arrêt par set -e", "À empêcher le script de se terminer", "À supprimer le fichier avant son utilisation", "À intercepter uniquement Ctrl+C"], bonne: 0, explication: "trap ... EXIT enregistre une commande exécutée à la fin du script, normale ou sur erreur : le fichier temporaire est toujours supprimé. trap n'empêche pas la sortie, n'agit pas avant l'usage du fichier, et le signal EXIT ne se limite pas à Ctrl+C (qui correspond à INT)." },
      { q: "Un script PowerShell lancé par une tâche planifiée avec pwsh.exe -File se termine par exit 1. Où voyez-vous ce code ?", choix: ["Nulle part : PowerShell ignore exit dans une tâche", "Dans le journal Application uniquement", "Dans la variable $Error du compte SYSTEM", "Dans la colonne « Résultat de la dernière exécution » du Planificateur (LastTaskResult) et dans $LASTEXITCODE d'un script appelant"], bonne: 3, explication: "Avec -File, le code passé à exit devient le code de retour du processus : le Planificateur l'affiche (0x1) et Get-ScheduledTaskInfo le renvoie dans LastTaskResult ; un script appelant le lit dans $LASTEXITCODE. $Error est propre à une session et le journal Application n'est pas l'endroit où ce code apparaît." },
      { q: "ShellCheck signale SC2086 sur la ligne rm $fichier. Que corrigez-vous ?", choix: ["Remplacer rm par unlink", "Entourer la variable de guillemets doubles : rm \"$fichier\"", "Ajouter #!/bin/sh en tête", "Écrire ${fichier} sans guillemets"], bonne: 1, explication: "SC2086 signale une variable non protégée, sujette au découpage aux espaces et au développement des caractères génériques : rm \"$fichier\" la protège. Les accolades délimitent le nom mais ne protègent pas du découpage ; changer de commande ou de shebang ne règle rien, et dash rendrait la situation pire." },
      { q: "Que fait Persistent=true dans la section [Timer] d'un timer systemd ?", choix: ["Il empêche l'arrêt du service", "Il conserve les journaux du service indéfiniment", "Il rattrape au démarrage une exécution manquée pendant que la machine était éteinte", "Il relance le service toutes les minutes"], bonne: 2, explication: "Persistent=true mémorise la date de dernière exécution : si une échéance a été manquée pendant un arrêt, le service est lancé dès le redémarrage. C'est l'équivalent de -StartWhenAvailable pour le Planificateur de tâches. Il ne concerne ni la conservation des journaux ni la fréquence." },
      { q: "Après avoir créé purge-exports.service et purge-exports.timer, quelle commande active la planification ?", choix: ["sudo systemctl enable --now purge-exports.timer", "sudo systemctl enable --now purge-exports.service", "sudo crontab -e", "sudo systemctl start cron"], bonne: 0, explication: "C'est le timer qu'on active : il déclenchera le service selon OnCalendar. Activer le service de type oneshot le lancerait au démarrage, sans planification. crontab et cron relèvent de l'autre mécanisme. On n'oublie pas sudo systemctl daemon-reload après la création des fichiers." },
      { q: "Une tâche planifiée créée avec le compte adm.dupont fonctionne depuis un an. Elle échoue depuis lundi, jour où adm.dupont a changé son mot de passe. Que recommandez-vous ?", choix: ["Ressaisir le nouveau mot de passe dans la tâche à chaque changement", "Désactiver l'expiration du mot de passe d'adm.dupont", "Exécuter la tâche avec un compte de service dédié, idéalement un gMSA dont le mot de passe est géré par l'annuaire", "Exécuter la tâche sous le compte d'un utilisateur du service Comptabilité"], bonne: 2, explication: "Une tâche ne doit jamais dépendre d'un compte personnel : changement de mot de passe, départ ou droits excessifs la rendent fragile et dangereuse. Un gMSA supprime le mot de passe à gérer. Ressaisir le mot de passe repousse le problème, supprimer l'expiration affaiblit un compte privilégié, et un compte utilisateur n'a aucune raison d'exécuter une tâche d'administration." },
      { q: "Sur un serveur, une tâche s'exécute sous SYSTEM et lance C:\\Outils\\nettoyage.ps1. icacls C:\\Outils montre « Utilisateurs authentifiés:(OI)(CI)(M) ». Quel est le risque et la correction ?", choix: ["Aucun risque : SYSTEM est un compte protégé", "Le script risque d'être trop lent ; il faut le déplacer sur un disque SSD", "Il faut seulement renommer le script pour le cacher", "N'importe quel utilisateur peut modifier le script et faire exécuter son code en SYSTEM ; il faut retirer le droit de modification et ne laisser l'écriture qu'aux administrateurs"], bonne: 3, explication: "Le droit Modification (M) hérité permet à tout utilisateur authentifié de modifier le script, exécuté ensuite avec les droits les plus élevés de la machine : c'est une élévation de privilèges. On corrige les droits NTFS (lecture et exécution pour les utilisateurs, écriture pour les seuls administrateurs). Le compte SYSTEM n'atténue rien, au contraire, et renommer le fichier ne protège rien." },
      { q: "Que doit contenir en priorité le fichier .gitignore d'un dépôt de scripts d'exploitation ?", choix: ["Les scripts Bash, pour ne versionner que les scripts PowerShell", "Les fichiers de secrets, les journaux et les rapports produits", "Le fichier README", "Les fichiers d'unité systemd"], bonne: 1, explication: "On versionne le code et la configuration (scripts, unités systemd, fichiers de planification), mais jamais les secrets, ni les données produites comme les journaux et rapports. Un secret poussé dans git reste dans l'historique même après sa suppression et doit être considéré comme compromis." }
    ]
  },
  tp: {
    titre: "Industrialiser et planifier des scripts sous Linux et sous Windows",
    duree: "2 h 30",
    objectif: "Versionner des scripts avec git, les analyser avec ShellCheck et PSScriptAnalyzer, déployer une purge sous un compte de service avec un timer systemd sur SRV-LNX01, puis une purge PowerShell planifiée sur SRV-FIC01, et sécuriser le dossier des scripts.",
    materiel: [
      "La VM Debian 13 SRV-LNX01 des TP précédents, avec le script verif_disque.sh du TP m04-c02 et un accès Internet par le réseau NAT pour installer git et shellcheck",
      "La VM Windows Server 2025 en évaluation SRV-FIC01 du TP m04-c04, avec un accès Internet pour installer PSScriptAnalyzer",
      "Les scripts purge_exports.sh et Purge-Rapports.ps1 des exercices 4 et 5 (à saisir)",
      "Le compte adm.dupont (sudo sur SRV-LNX01, Administrateurs sur SRV-FIC01)"
    ],
    etapes: [
      { titre: "Versionner ses scripts avec git", html: `
<pre><code class="lang-bash">sudo apt install -y git shellcheck
git config --global user.name "A. Dupont"
git config --global user.email "adm.dupont@durand-transports.example"
mkdir -p ~/scripts-linux &amp;&amp; cd ~/scripts-linux
cp ~/tp-m04c02/verif_disque.sh .
printf '%s&#92;n' '*.log' '*.csv' 'secrets/' &gt; .gitignore
git init
git add .gitignore verif_disque.sh
git commit -m "Ajout de verif_disque.sh et du .gitignore"
sed -i 's/SEUIL="$&#123;1:-80}"/SEUIL="$&#123;1:-85}"/' verif_disque.sh
git diff
git commit -am "verif_disque : seuil par défaut porté à 85 %"
git log --oneline</code></pre>
<pre class="terminal">-readonly SEUIL="$&#123;1:-80}"
+readonly SEUIL="$&#123;1:-85}"
b41c9e2 verif_disque : seuil par défaut porté à 85 %
7a03d15 Ajout de verif_disque.sh et du .gitignore</pre>
<p>Modifiez ensuite volontairement le script (ajoutez une ligne quelconque), constatez le changement avec <code>git status</code> et <code>git diff</code>, puis annulez-le avec <code>git restore verif_disque.sh</code>. Créez un fichier <code>essai.log</code> et vérifiez avec <code>git status</code> qu'il est ignoré.</p>` },
      { titre: "Analyser un script avec ShellCheck", html: `
<p>Récupérez la version fautive de <code>compte_exports.sh</code> (exercice 3 du chapitre m04-c02) dans <code>~/scripts-linux/essai_shellcheck.sh</code>, puis :</p>
<pre><code class="lang-bash">shellcheck essai_shellcheck.sh
shellcheck verif_disque.sh &amp;&amp; echo "Aucun avertissement"
bash -n essai_shellcheck.sh &amp;&amp; echo "Syntaxe correcte"</code></pre>
<pre class="terminal">In essai_shellcheck.sh line 11:
if [ $# &lt; 1 ]; then
        ^-- SC2065 (warning): This is interpreted as a shell file redirection, not a comparison.
(extrait représentatif : le libellé exact dépend de la version de ShellCheck)</pre>
<p>Relevez les codes signalés (SC2065, SC2045, SC2086 notamment) et rapprochez-les des défauts trouvés à la main dans l'exercice. Notez que <code>bash -n</code> ne voit aucun problème : la syntaxe est correcte, ce sont les pièges qui ne le sont pas.</p>` },
      { titre: "Créer le compte de service et le répertoire de travail", html: `
<pre><code class="lang-bash">sudo groupadd --system exports
sudo useradd --system --gid exports --no-create-home --shell /usr/sbin/nologin svc-exports
id svc-exports
sudo mkdir -p /srv/exports
sudo chown root:exports /srv/exports
sudo chmod 2770 /srv/exports
ls -ld /srv/exports
sudo -u svc-exports touch -d "40 days ago" /srv/exports/tournees-ancien.csv /srv/exports/factures-ancien.csv
sudo -u svc-exports touch /srv/exports/tournees-recent.csv
sudo -u svc-exports touch -d "40 days ago" /srv/exports/notes.txt
ls -l --time-style=long-iso /srv/exports</code></pre>
<pre class="terminal">uid=996(svc-exports) gid=993(exports) groupes=993(exports)
drwxrws--- 2 root exports 4096 2026-11-14 11:00 /srv/exports</pre>
<p>Le <code>s</code> dans les droits du groupe confirme le bit setgid. Les numéros d'UID et de GID peuvent différer. Vérifiez qu'un utilisateur ordinaire ne peut pas lister le répertoire : <code>ls /srv/exports</code> sans <code>sudo</code> doit être refusé.</p>` },
      { titre: "Déployer et tester purge_exports.sh", html: `
<p>Saisissez le script de l'exercice 5 dans <code>~/scripts-linux/purge_exports.sh</code>, vérifiez-le puis déployez-le :</p>
<pre><code class="lang-bash">cd ~/scripts-linux
shellcheck purge_exports.sh &amp;&amp; bash -n purge_exports.sh
sudo cp purge_exports.sh /usr/local/sbin/
sudo chown root:root /usr/local/sbin/purge_exports.sh &amp;&amp; sudo chmod 755 /usr/local/sbin/purge_exports.sh
sudo -u svc-exports env SIMULATION=1 /usr/local/sbin/purge_exports.sh ; echo "code : $?"
sudo -u svc-exports /usr/local/sbin/purge_exports.sh 0 ; echo "code : $?"
sudo -u adm.dupont /usr/local/sbin/purge_exports.sh ; echo "code : $?"      # compte sans droit sur /srv/exports
sudo journalctl -t purge_exports --since "-10 min"
git add purge_exports.sh &amp;&amp; git commit -m "Ajout de purge_exports.sh"</code></pre>
<p>Attendu : la simulation liste les deux fichiers anciens et renvoie 0 ; l'argument 0 renvoie 2 ; l'exécution par <code>adm.dupont</code>, qui n'est pas membre du groupe <code>exports</code>, échoue (code 1) et laisse dans le journal la ligne « Arrêt en erreur (code 1) » produite par le <code>trap</code>. Aucun fichier n'a encore été supprimé.</p>` },
      { titre: "Planifier avec un timer systemd", html: `
<p>Créez les deux unités de l'exercice 5 avec <code>sudo nano /etc/systemd/system/purge-exports.service</code> puis <code>sudo nano /etc/systemd/system/purge-exports.timer</code>, puis :</p>
<pre><code class="lang-bash">sudo systemd-analyze verify /etc/systemd/system/purge-exports.service /etc/systemd/system/purge-exports.timer
systemd-analyze calendar "*-*-* 03:15:00"
sudo systemctl daemon-reload
sudo systemctl enable --now purge-exports.timer
systemctl list-timers purge-exports.timer
sudo systemctl start purge-exports.service
systemctl status purge-exports.service --no-pager
ls /srv/exports
sudo systemctl start purge-exports.service
sudo journalctl -u purge-exports.service --since today --no-pager
cp /etc/systemd/system/purge-exports.{service,timer} ~/scripts-linux/ &amp;&amp; git -C ~/scripts-linux add . &amp;&amp; git -C ~/scripts-linux commit -m "Unités systemd de la purge"</code></pre>
<pre class="terminal">  Original form: *-*-* 03:15:00
Normalized form: *-*-* 03:15:00
    Next elapse: Sun 2026-11-15 03:15:00 CET
       (in UTC): Sun 2026-11-15 02:15:00 UTC
       From now: 16h left
notes.txt  tournees-recent.csv</pre>
<p>Après le premier lancement, seuls <code>notes.txt</code> et l'export récent subsistent. Le second lancement doit journaliser « 0 fichier(s) supprimé(s) ». <code>systemctl status</code> affiche <code>status=0/SUCCESS</code> pour la dernière exécution.</p>` },
      { titre: "Analyser un script PowerShell avec PSScriptAnalyzer", html: `
<p>Sur SRV-FIC01, dans une console administrateur Windows PowerShell 5.1 (acceptez l'installation du fournisseur NuGet et du dépôt PSGallery si elles sont proposées) :</p>
<pre><code class="lang-powershell">Install-Module -Name PSScriptAnalyzer -Scope CurrentUser
New-Item -ItemType Directory -Path C:&#92;Scripts&#92;Essais -Force | Out-Null
'param([string]$Password)', 'gci C:&#92;Rapports | % { Write-Host $_.Name }' |
    Add-Content -Path C:&#92;Scripts&#92;Essais&#92;mauvais.ps1 -Encoding UTF8
Invoke-ScriptAnalyzer -Path C:&#92;Scripts&#92;Essais&#92;mauvais.ps1 | Select-Object RuleName, Severity, Line</code></pre>
<pre class="terminal">RuleName                         Severity Line
--------                         -------- ----
PSAvoidUsingCmdletAliases         Warning    2
PSAvoidUsingCmdletAliases         Warning    2
PSAvoidUsingWriteHost             Warning    2
PSAvoidUsingPlainTextForPassword  Warning    1</pre>
<p>Analysez ensuite vos propres scripts des TP précédents avec <code>Invoke-ScriptAnalyzer -Path C:&#92;Scripts -Recurse -Severity Warning, Error</code> et corrigez les avertissements jusqu'à n'en plus avoir, sauf ceux que vous justifiez par écrit.</p>` },
      { titre: "Déployer et tester Purge-Rapports.ps1", html: `
<p>Saisissez le script de l'exercice 4 dans <code>C:&#92;Scripts&#92;Purge-Rapports.ps1</code> (UTF-8 avec BOM), puis préparez des fichiers d'essai vieillis :</p>
<pre><code class="lang-powershell">New-Item -ItemType Directory -Path C:&#92;Rapports -Force | Out-Null
foreach ($nom in 'vieux1.csv', 'vieux2.html', 'vieux.exe', 'recent.csv') {
    $f = New-Item -ItemType File -Path "C:&#92;Rapports&#92;$nom" -Force
    if ($nom -like 'vieux*') { $f.LastWriteTime = (Get-Date).AddDays(-120) }
}
C:&#92;Scripts&#92;Purge-Rapports.ps1 -Dossier C:&#92;Rapports -WhatIf
Get-ChildItem -Path C:&#92;Rapports | Select-Object Name
powershell.exe -NoProfile -File C:&#92;Scripts&#92;Purge-Rapports.ps1 -Dossier C:&#92;Rapports ; "Code : $LASTEXITCODE"
powershell.exe -NoProfile -File C:&#92;Scripts&#92;Purge-Rapports.ps1 -Dossier C:&#92;Absent ; "Code : $LASTEXITCODE"
Get-Content -Path C:&#92;Scripts&#92;Logs&#92;purge-*.log</code></pre>
<p>Attendu : en simulation, deux messages « WhatIf » et aucun fichier supprimé ; puis <code>vieux1.csv</code> et <code>vieux2.html</code> supprimés, <code>vieux.exe</code> et <code>recent.csv</code> conservés, code 0 ; enfin code 2 pour le dossier absent. Le journal contient les lignes SIMULATION et REEL.</p>` },
      { titre: "Planifier la purge avec Register-ScheduledTask", html: `
<p>Le laboratoire étant en groupe de travail, la tâche s'exécute sous le compte <code>SYSTEM</code>, acceptable pour une tâche purement locale ; en production, dans le domaine, on utiliserait un gMSA (voir le cours, section 8).</p>
<pre><code class="lang-powershell">$action = New-ScheduledTaskAction -Execute 'powershell.exe' -WorkingDirectory 'C:&#92;Scripts' -Argument '-NoProfile -NonInteractive -File "C:&#92;Scripts&#92;Purge-Rapports.ps1" -Dossier C:&#92;Rapports -JoursConservation 90'
$declencheur = New-ScheduledTaskTrigger -Daily -At '05:00'
$compte = New-ScheduledTaskPrincipal -UserId 'NT AUTHORITY&#92;SYSTEM' -LogonType ServiceAccount -RunLevel Highest
$reglages = New-ScheduledTaskSettingsSet -ExecutionTimeLimit (New-TimeSpan -Minutes 30) -StartWhenAvailable
$params = @{
    TaskName    = 'Purge des rapports'
    TaskPath    = '&#92;Durand&#92;'
    Action      = $action
    Trigger     = $declencheur
    Principal   = $compte
    Settings    = $reglages
    Description = 'Purge des rapports de plus de 90 jours - C:&#92;Scripts&#92;Purge-Rapports.ps1'
}
Register-ScheduledTask @params
Start-ScheduledTask -TaskPath '&#92;Durand&#92;' -TaskName 'Purge des rapports'
Start-Sleep -Seconds 10
Get-ScheduledTask -TaskPath '&#92;Durand&#92;' | Get-ScheduledTaskInfo | Select-Object TaskName, LastRunTime, LastTaskResult, NextRunTime
Get-Content -Path C:&#92;Scripts&#92;Logs&#92;purge-*.log -Tail 2</code></pre>
<pre class="terminal">TaskName           LastRunTime         LastTaskResult NextRunTime
--------           -----------         -------------- -----------
Purge des rapports 14/11/2026 11:32:05              0 15/11/2026 05:00:00</pre>
<p>Le journal montre des lignes au nom du compte <code>SRV-FIC01$</code> : c'est ainsi que <code>$env:USERNAME</code> apparaît pour <code>SYSTEM</code>. Provoquez ensuite un échec : dans <code>taskschd.msc</code>, dossier <code>Durand</code>, modifiez l'action pour viser <code>-Dossier C:&#92;Absent</code>, relancez la tâche et constatez que « Résultat de la dernière exécution » vaut <code>(0x2)</code>. Rétablissez <code>C:&#92;Rapports</code>.</p>` },
      { titre: "Sécuriser le dossier des scripts et dresser la liste de contrôle", html: `
<p>Un dossier créé à la racine de C: hérite des droits de la racine (marque <code>(I)</code>). Sur Windows 11, la racine accorde la <strong>modification</strong> aux utilisateurs authentifiés sur tous les sous-dossiers ; sur Windows Server, elle permet aux utilisateurs d'y <strong>créer</strong> des fichiers et des dossiers. Dans les deux cas, un utilisateur ordinaire peut déposer ou modifier du contenu dans le dossier des scripts. Vérifiez-le, puis corrigez-le en utilisant les identifiants de sécurité, indépendants de la langue (S-1-5-32-544 Administrateurs, S-1-5-18 SYSTEM, S-1-5-32-545 Utilisateurs) :</p>
<pre><code class="lang-powershell">icacls C:&#92;Scripts
icacls C:&#92;Scripts /inheritance:r /grant:r '*S-1-5-32-544:(OI)(CI)F' '*S-1-5-18:(OI)(CI)F' '*S-1-5-32-545:(OI)(CI)RX'
icacls C:&#92;Scripts</code></pre>
<p>Avant correction, sur un poste Windows 11, on lit notamment :</p>
<pre class="terminal">C:&#92;Scripts BUILTIN&#92;Administrateurs:(I)(OI)(CI)(F)
           AUTORITE NT&#92;Système:(I)(OI)(CI)(F)
           BUILTIN&#92;Utilisateurs:(I)(OI)(CI)(RX)
           AUTORITE NT&#92;Utilisateurs authentifiés:(I)(M)
           AUTORITE NT&#92;Utilisateurs authentifiés:(I)(OI)(CI)(IO)(M)</pre>
<p>Sur Windows Server, ce sont plutôt des lignes <code>BUILTIN&#92;Utilisateurs:(I)(CI)(AD)</code> et <code>(I)(CI)(IO)(WD)</code> (ajout de dossiers et de fichiers). Après correction, sur les deux systèmes :</p>
<pre class="terminal">C:&#92;Scripts BUILTIN&#92;Administrateurs:(OI)(CI)(F)
           AUTORITE NT&#92;Système:(OI)(CI)(F)
           BUILTIN&#92;Utilisateurs:(OI)(CI)(RX)</pre>
<p>Le dossier <code>C:&#92;Scripts&#92;Logs</code> hérite désormais des mêmes droits : la tâche, sous SYSTEM, peut toujours y écrire. Complétez enfin, pour <code>purge_exports.sh</code> et pour <code>Purge-Rapports.ps1</code>, la liste de contrôle du cours : en-tête, analyse statique sans avertissement, deux exécutions de test (idempotence), cas d'erreur testés, journal et codes de sortie, aucun secret, script versionné, compte d'exécution dédié, script et répertoire protégés en écriture, supervision prévue.</p>` }
    ],
    verification: [
      "git log --oneline dans ~/scripts-linux montre au moins quatre enregistrements, et les fichiers .log sont ignorés",
      "shellcheck ne signale rien sur purge_exports.sh et signale SC2065, SC2045 et SC2086 sur la version fautive de compte_exports.sh",
      "La purge Linux supprime les deux exports anciens, conserve notes.txt et l'export récent, et une seconde exécution journalise 0 suppression",
      "systemctl list-timers affiche purge-exports.timer avec une prochaine échéance vers 3 h 15, et journalctl -t purge_exports contient les lignes de simulation, d'erreur et de purge",
      "Purge-Rapports.ps1 supprime vieux1.csv et vieux2.html, conserve vieux.exe et recent.csv, et renvoie 0 puis 2 selon le dossier",
      "La tâche \\Durand\\Purge des rapports affiche LastTaskResult 0, puis 0x2 après la modification volontaire",
      "icacls C:\\Scripts ne montre plus aucun droit de modification pour Utilisateurs authentifiés"
    ],
    pourAllerPlusLoin: `
<p>Remplacez <code>SYSTEM</code> par un gMSA si vous disposez d'un contrôleur de domaine de test : <code>New-ADServiceAccount -Name gMSA-Purge -DNSHostName gmsa-purge.ad.durand-transports.example -PrincipalsAllowedToRetrieveManagedPassword SRV-FIC01$</code>, puis <code>Install-ADServiceAccount gMSA-Purge</code> sur le serveur et <code>New-ScheduledTaskPrincipal -UserId 'DURAND&#92;gMSA-Purge$' -LogonType Password</code> (voir m10-c04). Côté Linux, ajoutez au service l'option <code>OnFailure=</code> pointant vers une unité qui envoie une alerte, et comparez les options de durcissement proposées par <code>systemd-analyze security purge-exports.service</code>. Enfin, poussez le dépôt <code>scripts-linux</code> vers un serveur Gitea de test : il servira de point de départ au projet du module m04.</p>`
  }
});

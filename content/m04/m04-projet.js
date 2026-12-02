COURSE.registerProjet({
  module: "m04",
  titre: "Script d'inventaire et de rapport quotidien (Bash + PowerShell)",
  duree: "5 h",
  contexte: `
<p>Transports Durand, PME de transport et de logistique de 50 salariés (siège à Lyon, agence à Grenoble), dispose d'un parc hétérogène : un serveur Linux <strong>SRV-LNX01</strong> (10.10.10.30, Debian 13) qui héberge l'outil web de suivi des tournées, des serveurs Windows Server 2025 (<strong>SRV-DC01</strong>, <strong>SRV-DC02</strong>, <strong>SRV-FIC01</strong>), deux serveurs Linux d'infrastructure (<strong>SRV-SUP01</strong> pour la supervision et <strong>SRV-SAV01</strong> pour les sauvegardes, Debian 13, hors du périmètre de ce rapport Windows) et cinquante postes Windows 11 (PC-SIE-001 à PC-SIE-040, PC-GRE-001 à PC-GRE-010).</p>
<p>Le mois dernier, deux incidents ont été découverts trop tard : le disque <code>/srv</code> de SRV-LNX01 s'est rempli pendant un week-end, arrêtant l'outil des tournées le lundi matin, et le service de spouleur de SRV-FIC01 était arrêté depuis trois jours après une mise à jour, sans que personne ne le remarque. Le responsable informatique vous confie la mission suivante :</p>
<blockquote><p>« Je veux trouver chaque matin, en arrivant à 8 h, un rapport unique qui me dise pour chaque serveur et chaque poste : l'espace disque, l'état des services critiques, les mises à jour en attente et les comptes qui ont des droits d'administration. Les problèmes doivent sauter aux yeux. Je ne veux aucun mot de passe dans les scripts, et je veux pouvoir confier l'exploitation à un collègue avec une documentation claire. »</p></blockquote>
<p>Vous travaillez avec le compte d'administration <code>adm.dupont</code>. Le projet mobilise l'ensemble du module : pipelines et filtres (m04-c01), scripts Bash et planification (m04-c02), objets PowerShell (m04-c03), scripts PowerShell et exécution à distance (m04-c04), bonnes pratiques et comptes de service (m04-c05).</p>
<p><strong>Laboratoire minimal</strong> : une VM Debian 13 SRV-LNX01 et une VM Windows Server 2025 en évaluation SRV-FIC01 sur le réseau interne LAB ; une VM Windows 11 PC-SIE-012 est facultative. Sans domaine, la tâche Windows s'exécute sous <code>SYSTEM</code> et n'interroge que la machine locale ; la variante de production (gMSA, interrogation de tout le parc) est décrite dans le corrigé.</p>`,
  cahierDesCharges: [
    "Écrire un script Bash rapport_quotidien.sh pour SRV-LNX01 (Debian 13) et un script PowerShell Rapport-Quotidien.ps1 pour les serveurs et postes Windows, compatible avec Windows PowerShell 5.1.",
    "Relever pour chaque machine : version du système et date du dernier démarrage, occupation de chaque système de fichiers ou disque local, état des services critiques, nombre de mises à jour en attente (et, sous Windows, redémarrage en attente), comptes locaux actifs et comptes disposant de droits d'administration.",
    "Utiliser un format commun aux deux scripts : CSV à point-virgule, une ligne par information, colonnes Date;Machine;Categorie;Element;Valeur;Etat, l'état valant OK, ALERTE ou INFO.",
    "Appliquer les règles d'alerte : disque occupé à 85 % ou plus, service critique arrêté, mise à jour de sécurité en attente (Linux) ou mise à jour en attente (Windows), redémarrage requis, compte d'UID 0 autre que root, serveur Windows injoignable ; un poste injoignable, peut-être simplement éteint, n'est qu'une information.",
    "Produire chaque jour une page HTML où les lignes en alerte sont mises en évidence ; côté Windows, la page consolide aussi le rapport CSV de SRV-LNX01 s'il a été déposé dans le dossier d'import.",
    "Documenter des codes de sortie identiques pour les deux scripts : 0 = aucune alerte, 1 = au moins une alerte, 2 = erreur d'exécution ; journaliser chaque exécution (journal système sous Linux, journal mensuel sous Windows).",
    "Planifier l'exécution chaque matin avant 8 h : timer systemd (ou fichier cron) sous Linux, tâche planifiée créée avec Register-ScheduledTask sous Windows.",
    "Respecter le moindre privilège : compte de service dédié svc-rapport sous Linux, gMSA en production ou SYSTEM en laboratoire sous Windows, aucun mot de passe en clair, scripts et dossiers des scripts protégés en écriture.",
    "Ne rien modifier sur les machines inventoriées (lecture seule, hors écriture des rapports) et supprimer automatiquement les rapports de plus de 30 jours.",
    "Garantir la qualité : ShellCheck et PSScriptAnalyzer sans avertissement non justifié, scripts versionnés dans git, comportement idempotent (une seconde exécution le même jour remplace le rapport du jour sans doublon)."
  ],
  livrables: [
    "Le script rapport_quotidien.sh, avec son en-tête et ses commentaires",
    "Le script Rapport-Quotidien.ps1, avec son bloc d'aide complet, et le fichier machines.txt",
    "Les unités systemd rapport-quotidien.service et rapport-quotidien.timer, ou le fichier /etc/cron.d/rapport-quotidien",
    "Les commandes Register-ScheduledTask de création de la tâche planifiée Windows",
    "Un exemple de rapport produit : CSV de SRV-LNX01, CSV Windows et page HTML consolidée",
    "Un fichier README d'exploitation : rôle, prérequis, installation, lecture du rapport, codes de sortie, conduite à tenir en cas d'alerte ou d'échec",
    "Le compte rendu de recette : tests réalisés et résultats obtenus (exécution normale, alerte provoquée, machine injoignable, erreur d'exécution)"
  ],
  etapes: [
    { titre: "Préparer le laboratoire, les comptes et le dépôt git", html: `
<p>Sur SRV-LNX01, installez les outils et créez le dépôt :</p>
<pre><code class="lang-bash">sudo apt install -y git shellcheck nginx
mkdir -p ~/scripts-linux &amp;&amp; cd ~/scripts-linux &amp;&amp; git init</code></pre>
<p>Sur SRV-FIC01, créez <code>C:&#92;Scripts</code>, <code>C:&#92;Rapports&#92;Quotidien</code> et <code>C:&#92;Rapports&#92;Import</code>, installez git (<code>winget install Git.Git</code> ou le paquet officiel) et PSScriptAnalyzer. Sécurisez immédiatement <code>C:&#92;Scripts</code> avec <code>icacls</code> comme au TP m04-c05 : seuls les administrateurs et SYSTEM doivent pouvoir y écrire.</p>
<p><strong>Point de contrôle</strong> : <code>icacls C:&#92;Scripts</code> ne mentionne plus « Utilisateurs authentifiés » ; <code>git status</code> fonctionne dans les deux dépôts.</p>` },
    { titre: "Définir le format commun et écrire la collecte Linux", html: `
<p>Écrivez d'abord l'en-tête de <code>rapport_quotidien.sh</code> (rôle, usage, format, prérequis, codes de sortie), puis une fonction <code>ajouter CATEGORIE ELEMENT VALEUR ETAT</code> qui écrit une ligne CSV et compte les alertes. Collectez ensuite, section par section, en testant chaque commande seule dans le terminal avant de l'intégrer :</p>
<ul>
  <li>système : <code>/etc/os-release</code>, <code>uname -r</code>, <code>uptime -p</code> ;</li>
  <li>disques : <code>df -h --output=target,avail,pcent -x tmpfs -x devtmpfs</code>, lu par une boucle <code>while read</code> alimentée par une substitution de processus ;</li>
  <li>services : <code>systemctl is-active --quiet</code> sur une liste déclarée en tête du script ;</li>
  <li>mises à jour : <code>apt-get -s upgrade</code> (simulation, utilisable sans droits de root), en comptant les lignes <code>Inst</code> et celles qui viennent du dépôt de sécurité ;</li>
  <li>comptes : <code>getent passwd</code> et <code>getent group sudo</code> filtrés avec <code>awk</code>.</li>
</ul>
<p><strong>Point de contrôle</strong> : <code>bash rapport_quotidien.sh /tmp/essai</code> produit un CSV dont chaque ligne compte exactement six champs : <code>awk -F ';' '{ print NF }' /tmp/essai/*.csv | sort -u</code> doit n'afficher que <code>6</code>.</p>` },
    { titre: "Rendre le script Bash robuste et produire la page HTML", html: `
<p>Ajoutez <code>set -euo pipefail</code>, une fonction <code>journaliser</code> fondée sur <code>logger</code>, un <code>trap ... EXIT</code> qui transforme tout arrêt imprévu en code 2, la génération de la page HTML à partir du CSV (avec <code>awk</code>) et la purge des rapports de plus de 30 jours. Testez trois situations :</p>
<pre><code class="lang-bash">bash rapport_quotidien.sh /tmp/essai ; echo "code : $?"                 # 0 ou 1 selon l'état réel
sudo systemctl stop nginx ; bash rapport_quotidien.sh /tmp/essai ; echo "code : $?"   # 1 : alerte nginx
sudo systemctl start nginx
bash rapport_quotidien.sh /proc/interdit ; echo "code : $?"             # 2 : dossier impossible à créer
sudo journalctl -t rapport_quotidien --since "-10 min"</code></pre>
<p><strong>Point de contrôle</strong> : <code>shellcheck rapport_quotidien.sh</code> ne signale rien ; la page HTML s'ouvre dans un navigateur (copiez-la sur l'hôte avec <code>scp</code>) et la ligne nginx y apparaît sur fond coloré.</p>` },
    { titre: "Écrire la collecte PowerShell", html: `
<p>Dans <code>Rapport-Quotidien.ps1</code>, rédigez d'abord le bloc d'aide et le bloc <code>param()</code> (fichier de machines, dossiers de sortie et d'import, seuil validé), puis le bloc de script de collecte qui sera envoyé à chaque machine. Il doit renvoyer des objets <code>[PSCustomObject]</code> ayant exactement les six propriétés du format commun. Mettez au point chaque partie en console sur SRV-FIC01 :</p>
<ul>
  <li><code>Get-CimInstance Win32_OperatingSystem</code> et <code>Win32_LogicalDisk -Filter 'DriveType=3'</code> ;</li>
  <li><code>Get-Service</code> pour une liste de services, un service absent étant signalé sans erreur ;</li>
  <li>les mises à jour en attente par l'agent Windows Update : <code>(New-Object -ComObject Microsoft.Update.Session).CreateUpdateSearcher().Search("IsInstalled=0 and IsHidden=0 and Type='Software'").Updates.Count</code> (la recherche peut prendre une minute) et la présence de la clé de registre <code>RebootRequired</code> ;</li>
  <li><code>Get-LocalUser</code> et <code>Get-LocalGroupMember -SID 'S-1-5-32-544'</code>, dans un <code>try</code>, car ces commandes échouent sur un contrôleur de domaine.</li>
</ul>
<p><strong>Point de contrôle</strong> : après avoir défini <code>$SeuilDisque = 85</code> dans la console (sinon <code>$using:SeuilDisque</code> provoque l'erreur UsingVariableIsUndefined), <code>Invoke-Command -ComputerName localhost -ScriptBlock $collecte | Format-Table</code> renvoie une quinzaine de lignes cohérentes.</p>` },
    { titre: "Assembler le script PowerShell : parc, consolidation, HTML et codes de sortie", html: `
<p>Complétez le script : lecture de <code>machines.txt</code>, appel unique d'<code>Invoke-Command</code> sur toutes les machines avec <code>-ErrorVariable</code>, ajout d'une ligne pour chaque machine injoignable (ALERTE pour un serveur, INFO pour un poste), export CSV, intégration des CSV du dossier d'import, page HTML produite par <code>ConvertTo-Html</code> avec mise en couleur des alertes, journal mensuel, purge et codes de sortie. Testez :</p>
<pre><code class="lang-powershell">'localhost', 'PC-SIE-099' | Add-Content -Path C:&#92;Scripts&#92;machines.txt
powershell.exe -NoProfile -File C:&#92;Scripts&#92;Rapport-Quotidien.ps1 -DossierImport C:&#92;Rapports&#92;Import ; "Code : $LASTEXITCODE"
Stop-Service -Name Spooler
powershell.exe -NoProfile -File C:&#92;Scripts&#92;Rapport-Quotidien.ps1 ; "Code : $LASTEXITCODE"      # 1 : alerte Spooler
Start-Service -Name Spooler
Get-Content -Path C:&#92;Rapports&#92;Quotidien&#92;rapport-quotidien-*.log -Tail 3</code></pre>
<p><strong>Point de contrôle</strong> : PC-SIE-099 apparaît « injoignable » en INFO, le spouleur arrêté en ALERTE, et <code>Invoke-ScriptAnalyzer</code> ne renvoie aucun avertissement.</p>` },
    { titre: "Planifier les deux scripts sous des comptes dédiés", html: `
<p>Sous Linux, créez le compte système <code>svc-rapport</code> et le dossier <code>/var/lib/rapport-quotidien</code>, installez le script dans <code>/usr/local/sbin</code> (propriété de root), puis le service et le timer (7 h 15). Sous Windows, créez la tâche <code>&#92;Durand&#92;Rapport quotidien</code> (7 h 30) avec <code>Register-ScheduledTask</code>, sous <code>SYSTEM</code> en laboratoire. Lancez chaque planification une fois à la main et vérifiez :</p>
<pre><code class="lang-bash">systemctl list-timers rapport-quotidien.timer
sudo systemctl start rapport-quotidien.service ; systemctl status rapport-quotidien.service --no-pager
ls -l /var/lib/rapport-quotidien</code></pre>
<pre><code class="lang-powershell">Start-ScheduledTask -TaskPath '&#92;Durand&#92;' -TaskName 'Rapport quotidien'
Get-ScheduledTask -TaskPath '&#92;Durand&#92;' -TaskName 'Rapport quotidien' | Get-ScheduledTaskInfo</code></pre>
<p><strong>Point de contrôle</strong> : le service Linux se termine sans état « failed » même en présence d'alertes (code 1 déclaré comme succès) ; <code>LastTaskResult</code> vaut 0 ou 1 côté Windows.</p>` },
    { titre: "Consolider, documenter et réaliser la recette", html: `
<p>Facultatif mais recommandé : mettez en place le transfert du CSV de SRV-LNX01 vers <code>C:&#92;Rapports&#92;Import</code> (compte SFTP restreint et clé SSH, voir le corrigé) pour obtenir une page unique. Rédigez ensuite le <code>README</code> d'exploitation (une page suffit) et le compte rendu de recette sous forme de tableau : test, commande, résultat attendu, résultat obtenu. Versionnez tout dans git, sans aucun secret ni rapport.</p>
<p><strong>Point de contrôle final</strong> : un collègue qui n'a pas participé au projet doit pouvoir, avec le seul README, dire où se trouve le rapport du jour, ce que signifie une ligne en ALERTE, et comment relancer le rapport à la main.</p>` }
  ],
  corrige: `
<h3>1. Architecture retenue</h3>
<pre class="schema">
 SRV-LNX01 (Debian 13)                          SRV-FIC01 (Windows Server 2025)
 timer systemd 07:15                            tâche planifiée &#92;Durand&#92;Rapport quotidien 07:30
 svc-rapport                                    SYSTEM (labo) / gMSA (production)
 rapport_quotidien.sh                           Rapport-Quotidien.ps1
   │                                              │  Invoke-Command (WinRM, en parallèle)
   │                                              ├──► SRV-DC01, SRV-DC02, SRV-FIC01...
   │                                              └──► PC-SIE-001 à PC-GRE-010
   ▼                                              ▼
 /var/lib/rapport-quotidien/                    C:&#92;Rapports&#92;Quotidien&#92;
   rapport-SRV-LNX01-AAAA-MM-JJ.csv  ── SFTP ──►  C:&#92;Rapports&#92;Import&#92; (facultatif)
   rapport-SRV-LNX01-AAAA-MM-JJ.html              rapport-windows-AAAA-MM-JJ.csv
                                                  rapport-quotidien-AAAA-MM-JJ.html (consolidé)
 Format commun : Date;Machine;Categorie;Element;Valeur;Etat   (Etat = OK, ALERTE, INFO)
 Codes de sortie communs : 0 = aucune alerte, 1 = alerte(s), 2 = erreur d'exécution
</pre>
<p>Le choix structurant est le <strong>format commun</strong> : une ligne par information, avec un état normalisé. Il permet aux deux scripts d'évoluer indépendamment, à PowerShell de consolider les résultats sans connaître Linux, et à un futur outil de supervision (voir m14-c03) de relire les mêmes fichiers. Les <strong>codes de sortie communs</strong> distinguent une situation à traiter (1) d'un script en panne (2) : ce sont deux urgences différentes.</p>

<h3>2. Le script Bash : rapport_quotidien.sh</h3>
<pre><code class="lang-bash">#!/bin/bash
# ------------------------------------------------------------------
# rapport_quotidien.sh - Rapport quotidien d'inventaire et d'état d'un serveur Linux
# Usage     : rapport_quotidien.sh [DOSSIER_SORTIE]   (défaut : /var/lib/rapport-quotidien)
# Produit   : rapport-&lt;machine&gt;-&lt;AAAA-MM-JJ&gt;.csv et .html dans DOSSIER_SORTIE
# Format CSV: Date;Machine;Categorie;Element;Valeur;Etat   (Etat : OK, ALERTE ou INFO)
# Prérequis : compte svc-rapport ; listes apt actualisées par le service systemd (ExecStartPre)
# Sorties   : 0 = aucune alerte, 1 = au moins une alerte, 2 = erreur d'exécution
# Journal   : journalctl -t rapport_quotidien
# Dépôt     : git interne, projet scripts-linux
# ------------------------------------------------------------------
set -euo pipefail

# --- Paramètres (seule partie à adapter d'un serveur à l'autre) ---
readonly SORTIE="$&#123;1:-/var/lib/rapport-quotidien}"
readonly SEUIL_DISQUE=85
readonly -a SERVICES_CRITIQUES=(ssh cron nginx)
readonly JOURS_CONSERVATION=30
readonly ETIQUETTE="rapport_quotidien"

machine=$(hostname)
jour=$(date +%Y-%m-%d)
horodatage=$(date '+%Y-%m-%d %H:%M')
csv="$SORTIE/rapport-$machine-$jour.csv"
html="$SORTIE/rapport-$machine-$jour.html"
alertes=0
termine=0

journaliser() {
    local niveau="$1"; shift
    logger -t "$ETIQUETTE" -p "user.$niveau" "$*"
}

# Tout arrêt non prévu (set -e) est journalisé et converti en code 2
fin() {
    local code=$?
    if (( termine == 0 )); then
        journaliser err "Arrêt inattendu (code $code)"
        exit 2
    fi
}
trap fin EXIT

# ajouter CATEGORIE ELEMENT VALEUR ETAT : écrit une ligne CSV et compte les alertes
ajouter() {
    printf '%s;%s;%s;%s;%s;%s&#92;n' "$horodatage" "$machine" "$1" "$2" "$3" "$4" &gt;&gt; "$csv"
    if [[ $4 == "ALERTE" ]]; then
        alertes=$(( alertes + 1 ))
    fi
}

mkdir -p "$SORTIE"
echo "Date;Machine;Categorie;Element;Valeur;Etat" &gt; "$csv"
journaliser info "Début du rapport dans $SORTIE"

# --- 1. Système ---
systeme=$(grep '^PRETTY_NAME=' /etc/os-release | cut -d '"' -f 2)
ajouter Systeme "Distribution" "$systeme" INFO
ajouter Systeme "Noyau" "$(uname -r)" INFO
ajouter Systeme "Démarré depuis" "$(uptime -p)" INFO

# --- 2. Espace disque (systèmes de fichiers en mémoire exclus) ---
while read -r montage libre taux; do
    pourcent=$(echo "$taux" | tr -d '%')
    etat=OK
    if (( pourcent &gt;= SEUIL_DISQUE )); then
        etat=ALERTE
    fi
    ajouter Disque "$montage" "$taux occupé, $libre libres" "$etat"
done &lt; &lt;(df -h --output=target,avail,pcent -x tmpfs -x devtmpfs | tail -n +2)

# --- 3. Services critiques ---
for service in "$&#123;SERVICES_CRITIQUES[@]}"; do
    if systemctl is-active --quiet "$service"; then
        ajouter Service "$service" "actif" OK
    else
        ajouter Service "$service" "$(systemctl is-active "$service" || true)" ALERTE
    fi
done

# --- 4. Mises à jour en attente (simulation : rien n'est installé) ---
nb_maj=$(apt-get -s upgrade | grep -c '^Inst ' || true)
nb_secu=$(apt-get -s upgrade | grep '^Inst ' | grep -ci 'security' || true)
etat=OK
if (( nb_secu &gt; 0 )); then
    etat=ALERTE
fi
ajouter "Mises a jour" "Paquets à mettre à jour" "$nb_maj, dont $nb_secu de sécurité" "$etat"

# --- 5. Comptes ---
humains=$(getent passwd | awk -F ':' '$3 &gt;= 1000 &amp;&amp; $3 &lt; 65534 { print $1 }' | tr '&#92;n' ' ')
ajouter Comptes "Comptes humains" "$&#123;humains:-aucun}" INFO
membres_sudo=$(getent group sudo | cut -d ':' -f 4)
ajouter Comptes "Membres du groupe sudo" "$&#123;membres_sudo:-aucun}" INFO
uid0=$(getent passwd | awk -F ':' '$3 == 0 &amp;&amp; $1 != "root" { print $1 }')
if [[ -n $uid0 ]]; then
    ajouter Comptes "UID 0 autre que root" "$uid0" ALERTE
else
    ajouter Comptes "UID 0 autre que root" "aucun" OK
fi

# --- 6. Page HTML générée à partir du CSV ---
{
    echo "&lt;!DOCTYPE html&gt;&lt;html lang=&#92;"fr&#92;"&gt;&lt;head&gt;&lt;meta charset=&#92;"utf-8&#92;"&gt;"
    echo "&lt;title&gt;Rapport $machine $jour&lt;/title&gt;"
    echo "&lt;style&gt;table{border-collapse:collapse}th,td{border:1px solid #999;padding:4px 8px}tr.ALERTE{background:#f6c6c6}&lt;/style&gt;"
    echo "&lt;/head&gt;&lt;body&gt;&lt;h1&gt;Rapport quotidien de $machine&lt;/h1&gt;"
    echo "&lt;p&gt;Produit le $horodatage - alertes : $alertes&lt;/p&gt;&lt;table&gt;"
    awk -F ';' 'NR == 1 { print "&lt;tr&gt;&lt;th&gt;" $3 "&lt;/th&gt;&lt;th&gt;" $4 "&lt;/th&gt;&lt;th&gt;" $5 "&lt;/th&gt;&lt;th&gt;" $6 "&lt;/th&gt;&lt;/tr&gt;"; next }
                { print "&lt;tr class=&#92;"" $6 "&#92;"&gt;&lt;td&gt;" $3 "&lt;/td&gt;&lt;td&gt;" $4 "&lt;/td&gt;&lt;td&gt;" $5 "&lt;/td&gt;&lt;td&gt;" $6 "&lt;/td&gt;&lt;/tr&gt;" }' "$csv"
    echo "&lt;/table&gt;&lt;/body&gt;&lt;/html&gt;"
} &gt; "$html"

# --- 7. Rétention des anciens rapports ---
find "$SORTIE" -name "rapport-*" -mtime +"$JOURS_CONSERVATION" -delete

journaliser info "Rapport produit : $csv ($alertes alerte(s))"
termine=1
if (( alertes &gt; 0 )); then
    exit 1
fi
exit 0</code></pre>
<p><strong>Explications des points clés :</strong></p>
<ul>
  <li><strong>Les paramètres en tête</strong> (<code>readonly</code>) : le seuil, la liste des services et la rétention se modifient sans toucher à la logique. La liste des services est un tableau Bash (<code>readonly -a</code>), parcouru avec <code>"$&#123;SERVICES_CRITIQUES[@]}"</code>, ce qui évite tout découpage inattendu.</li>
  <li><strong>La fonction <code>ajouter</code></strong> centralise l'écriture du CSV et le comptage des alertes : chaque section se réduit à « collecter, décider de l'état, ajouter ». <code>printf</code> garantit le format exact de la ligne, ce qu'<code>echo</code> ne fait pas avec des valeurs contenant des caractères spéciaux.</li>
  <li><strong>Le drapeau <code>termine</code> et <code>trap fin EXIT</code></strong> : sous <code>set -e</code>, une commande en échec arrête le script avec un code imprévisible (souvent 1, qui signifierait à tort « alerte »). La fonction <code>fin</code> détecte cet arrêt non prévu, le journalise et le convertit en code 2 par un <code>exit</code> exécuté dans le piège. Les sorties volontaires positionnent <code>termine=1</code> juste avant.</li>
  <li><strong><code>&lt; &lt;(df ...)</code></strong> : la substitution de processus conserve le compteur <code>alertes</code> modifié dans la boucle (un pipe le perdrait dans un sous-shell). <code>--output=target,avail,pcent</code> fixe l'ordre des colonnes ; <code>-x tmpfs -x devtmpfs</code> écarte les systèmes de fichiers en mémoire, dont <code>/tmp</code> sous Debian 13.</li>
  <li><strong><code>systemctl is-active</code></strong> est utilisé deux fois : en mode silencieux pour le test, puis pour obtenir le libellé de l'état (<code>inactive</code>, <code>failed</code>) ; <code>|| true</code> évite que son code non nul n'interfère.</li>
  <li><strong><code>apt-get -s upgrade</code></strong> simule une mise à niveau sans rien installer et sans droits de root ; ses lignes <code>Inst</code> ne sont pas traduites, contrairement à la sortie d'<code>apt list --upgradable</code>, ce qui rend le comptage fiable dans toutes les langues. <code>grep -c</code> renvoie 1 quand il ne trouve rien : <code>|| true</code> conserve le « 0 » affiché sans arrêter le script.</li>
  <li><strong>Les comptes</strong> : <code>getent</code> interroge toutes les sources de comptes (fichiers locaux et annuaire éventuel), et non le seul <code>/etc/passwd</code>. Un compte d'UID 0 autre que root est un indicateur classique de compromission, d'où l'alerte.</li>
  <li><strong>La page HTML</strong> est produite à partir du CSV par <code>awk</code> : une seule source de vérité. La classe CSS de chaque ligne est l'état lui-même (<code>tr.ALERTE</code>). Le groupe d'accolades <code>{ ... } &gt; "$html"</code> redirige toutes les commandes vers le même fichier en une seule ouverture.</li>
  <li><strong>L'idempotence</strong> : le premier <code>echo ... &gt; "$csv"</code> réinitialise le rapport du jour ; une seconde exécution le remplace au lieu de le compléter.</li>
</ul>

<h3>3. Compte de service et planification sous Linux</h3>
<pre><code class="lang-bash">sudo groupadd --system rapport
sudo useradd --system --gid rapport --no-create-home --shell /usr/sbin/nologin svc-rapport
sudo install -d -o svc-rapport -g rapport -m 2750 /var/lib/rapport-quotidien
sudo cp rapport_quotidien.sh /usr/local/sbin/
sudo chown root:root /usr/local/sbin/rapport_quotidien.sh
sudo chmod 755 /usr/local/sbin/rapport_quotidien.sh</code></pre>
<pre><code class="lang-text"># /etc/systemd/system/rapport-quotidien.service
[Unit]
Description=Rapport quotidien d'inventaire et d'état
Wants=network-online.target
After=network-online.target

[Service]
Type=oneshot
User=svc-rapport
Group=rapport
# Le préfixe + exécute cette seule commande avec les droits de root : actualisation des listes apt
ExecStartPre=+/usr/bin/apt-get -qq update
ExecStart=/usr/local/sbin/rapport_quotidien.sh /var/lib/rapport-quotidien
# Le code 1 signifie « alertes présentes » : ce n'est pas un échec du service
SuccessExitStatus=1
ProtectSystem=strict
ReadWritePaths=/var/lib/rapport-quotidien
ProtectHome=true
PrivateTmp=true
NoNewPrivileges=true</code></pre>
<pre><code class="lang-text"># /etc/systemd/system/rapport-quotidien.timer
[Unit]
Description=Rapport quotidien d'inventaire, chaque matin à 7 h 15

[Timer]
OnCalendar=*-*-* 07:15:00
Persistent=true
RandomizedDelaySec=2min

[Install]
WantedBy=timers.target</code></pre>
<pre><code class="lang-bash">sudo systemd-analyze verify /etc/systemd/system/rapport-quotidien.service /etc/systemd/system/rapport-quotidien.timer
sudo systemctl daemon-reload
sudo systemctl enable --now rapport-quotidien.timer
sudo systemctl start rapport-quotidien.service
systemctl status rapport-quotidien.service --no-pager
sudo journalctl -t rapport_quotidien --since today</code></pre>
<p><strong>Pourquoi ces choix</strong> : le script s'exécute sous <code>svc-rapport</code>, sans shell et sans droits particuliers, car toutes ses commandes de collecte fonctionnent sans privilège. Seule l'actualisation des listes de paquets exige root : la directive <code>ExecStartPre=+</code> la confie à systemd avec les pleins droits, pour cette commande uniquement, au lieu de donner à tout le script les droits de root. <code>SuccessExitStatus=1</code> évite que le service soit marqué « failed » chaque jour d'alerte : seul un vrai échec (code 2) le sera, ce qui pourra déclencher une alerte de supervision. Le durcissement (<code>ProtectSystem=strict</code>) rend tout le système de fichiers en lecture seule pour le service, sauf le dossier des rapports.</p>
<p><strong>Variante cron</strong>, acceptée par la grille si les mêmes précautions sont prises (chemins absolus, sorties redirigées, compte dédié) :</p>
<pre><code class="lang-bash"># /etc/cron.d/rapport-quotidien
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
5 7 * * * root apt-get -qq update &gt; /dev/null 2&gt;&amp;1
15 7 * * * svc-rapport /usr/local/sbin/rapport_quotidien.sh /var/lib/rapport-quotidien &gt;&gt; /var/lib/rapport-quotidien/cron.log 2&gt;&amp;1</code></pre>

<h3>4. Le script PowerShell : Rapport-Quotidien.ps1</h3>
<pre><code class="lang-powershell">&lt;#
.SYNOPSIS
    Rapport quotidien d'inventaire et d'état des machines Windows de Transports Durand.
.DESCRIPTION
    Interroge en parallèle, par WinRM, les machines listées dans un fichier texte et relève
    pour chacune : système, espace disque, services critiques, mises à jour en attente,
    redémarrage en attente, comptes locaux actifs et membres du groupe Administrateurs.
    Produit un CSV au format commun (Date;Machine;Categorie;Element;Valeur;Etat), intègre
    les CSV du même format trouvés dans le dossier d'importation (rapport Linux), puis une page HTML.
.PARAMETER ListeMachines
    Fichier texte, une machine par ligne. Absent : seule la machine locale est interrogée.
.PARAMETER DossierSortie
    Dossier des rapports et du journal.
.PARAMETER DossierImport
    Dossier facultatif contenant d'autres rapports CSV du jour au format commun.
.PARAMETER SeuilDisque
    Pourcentage d'occupation à partir duquel un disque est en alerte.
.PARAMETER JoursConservation
    Durée de conservation des rapports et journaux, en jours.
.EXAMPLE
    .&#92;Rapport-Quotidien.ps1 -ListeMachines C:&#92;Scripts&#92;machines.txt -DossierImport C:&#92;Rapports&#92;Import
.NOTES
    Codes de sortie : 0 = aucune alerte, 1 = au moins une alerte, 2 = erreur d'exécution.
    Compte d'exécution : tâche planifiée sous gMSA (production) ou SYSTEM (laboratoire, machine locale).
    Dépôt git : scripts-windows.
#&gt;
#Requires -Version 5.1
[CmdletBinding()]
param(
    [string]$ListeMachines = (Join-Path -Path $PSScriptRoot -ChildPath 'machines.txt'),

    [string]$DossierSortie = 'C:&#92;Rapports&#92;Quotidien',

    [string]$DossierImport = '',

    [ValidateRange(50, 99)]
    [int]$SeuilDisque = 85,

    [ValidateRange(7, 365)]
    [int]$JoursConservation = 30
)

$jour = Get-Date -Format 'yyyy-MM-dd'
$journal = Join-Path -Path $DossierSortie -ChildPath ('rapport-quotidien-{0:yyyyMM}.log' -f (Get-Date))

function Write-Journal {
    param(
        [ValidateSet('INFO', 'AVERT', 'ERREUR')]
        [string]$Niveau,
        [string]$Message
    )
    $ligne = '{0:yyyy-MM-dd HH:mm:ss} {1} {2} [{3}] {4}' -f (Get-Date), $env:COMPUTERNAME, $env:USERNAME, $Niveau, $Message
    Add-Content -Path $journal -Value $ligne -Encoding UTF8
}

# Collecte exécutée sur chaque machine : renvoie des objets au format commun
$collecte = {
    $seuil = $using:SeuilDisque
    $services = @('Spooler', 'W32Time', 'LanmanServer', 'WinRM')
    $horodatage = Get-Date -Format 'yyyy-MM-dd HH:mm'

    function ConvertTo-LigneRapport($Categorie, $Element, $Valeur, $Etat) {
        [PSCustomObject]@{
            Date      = $horodatage
            Machine   = $env:COMPUTERNAME
            Categorie = $Categorie
            Element   = $Element
            Valeur    = "$Valeur"
            Etat      = $Etat
        }
    }

    # 1. Système
    $os = Get-CimInstance -ClassName Win32_OperatingSystem
    ConvertTo-LigneRapport 'Systeme' 'Version' ('{0} (build {1})' -f $os.Caption, $os.BuildNumber) 'INFO'
    ConvertTo-LigneRapport 'Systeme' 'Dernier démarrage' $os.LastBootUpTime.ToString('yyyy-MM-dd HH:mm') 'INFO'

    # 2. Disques locaux
    Get-CimInstance -ClassName Win32_LogicalDisk -Filter 'DriveType=3' | ForEach-Object {
        $occupe = [math]::Round(100 - ($_.FreeSpace / $_.Size * 100))
        $etat = 'OK'
        if ($occupe -ge $seuil) { $etat = 'ALERTE' }
        ConvertTo-LigneRapport 'Disque' $_.DeviceID ('{0} % occupé, {1} Go libres' -f $occupe, [math]::Round($_.FreeSpace / 1GB, 1)) $etat
    }

    # 3. Services critiques
    foreach ($nom in $services) {
        $svc = Get-Service -Name $nom -ErrorAction SilentlyContinue
        if (-not $svc) {
            ConvertTo-LigneRapport 'Service' $nom 'absent' 'INFO'
        } elseif ($svc.Status -eq 'Running') {
            ConvertTo-LigneRapport 'Service' $nom 'en cours' 'OK'
        } else {
            ConvertTo-LigneRapport 'Service' $nom $svc.Status.ToString() 'ALERTE'
        }
    }

    # 4. Mises à jour en attente (agent Windows Update, interrogation seule)
    try {
        $recherche = (New-Object -ComObject Microsoft.Update.Session).CreateUpdateSearcher()
        $resultat = $recherche.Search("IsInstalled=0 and IsHidden=0 and Type='Software'")
        $nb = $resultat.Updates.Count
        $etat = 'OK'
        if ($nb -gt 0) { $etat = 'ALERTE' }
        ConvertTo-LigneRapport 'Mises a jour' 'En attente' $nb $etat
    } catch {
        ConvertTo-LigneRapport 'Mises a jour' 'En attente' "inconnu : $($_.Exception.Message)" 'INFO'
    }
    $cleRedemarrage = 'HKLM:&#92;SOFTWARE&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;WindowsUpdate&#92;Auto Update&#92;RebootRequired'
    if (Test-Path -Path $cleRedemarrage) {
        ConvertTo-LigneRapport 'Mises a jour' 'Redémarrage' 'requis' 'ALERTE'
    } else {
        ConvertTo-LigneRapport 'Mises a jour' 'Redémarrage' 'non requis' 'OK'
    }

    # 5. Comptes locaux (absents sur un contrôleur de domaine)
    try {
        $actifs = Get-LocalUser -ErrorAction Stop | Where-Object Enabled | Select-Object -ExpandProperty Name
        ConvertTo-LigneRapport 'Comptes' 'Comptes locaux actifs' ($actifs -join ' ') 'INFO'
        $admins = Get-LocalGroupMember -SID 'S-1-5-32-544' -ErrorAction Stop | Select-Object -ExpandProperty Name
        ConvertTo-LigneRapport 'Comptes' 'Administrateurs locaux' ($admins -join ' ') 'INFO'
    } catch {
        ConvertTo-LigneRapport 'Comptes' 'Comptes locaux' "non disponible : $($_.Exception.Message)" 'INFO'
    }
}

try {
    if (-not (Test-Path -Path $DossierSortie)) {
        New-Item -ItemType Directory -Path $DossierSortie | Out-Null
    }
    Write-Journal -Niveau INFO -Message 'Début du rapport quotidien'

    $machines = @($env:COMPUTERNAME)
    if (Test-Path -Path $ListeMachines) {
        $machines = @(Get-Content -Path $ListeMachines | Where-Object { $_.Trim() -ne '' })
    }

    $paramsCollecte = @{
        ComputerName  = $machines
        ScriptBlock   = $collecte
        ErrorAction   = 'SilentlyContinue'
        ErrorVariable = 'injoignables'
    }
    $lignes = @(Invoke-Command @paramsCollecte | Select-Object Date, Machine, Categorie, Element, Valeur, Etat)

    # Un serveur injoignable est une alerte ; un poste peut simplement être éteint
    foreach ($erreur in $injoignables) {
        $nomMachine = "$($erreur.TargetObject)"
        $etat = 'ALERTE'
        if ($nomMachine -like 'PC-*') { $etat = 'INFO' }
        $lignes += [PSCustomObject]@{
            Date      = Get-Date -Format 'yyyy-MM-dd HH:mm'
            Machine   = $nomMachine
            Categorie = 'Connexion'
            Element   = 'WinRM'
            Valeur    = 'injoignable'
            Etat      = $etat
        }
    }

    $csv = Join-Path -Path $DossierSortie -ChildPath "rapport-windows-$jour.csv"
    $lignes | Export-Csv -Path $csv -Delimiter ';' -NoTypeInformation -Encoding UTF8

    # Consolidation avec les rapports du même format (par exemple celui de SRV-LNX01)
    $tout = $lignes
    if ($DossierImport -and (Test-Path -Path $DossierImport)) {
        $importes = Get-ChildItem -Path $DossierImport -Filter "rapport-*-$jour.csv" |
            ForEach-Object { Import-Csv -Path $_.FullName -Delimiter ';' -Encoding UTF8 }
        $tout = @($lignes) + @($importes)
    }

    $nbAlertes = @($tout | Where-Object Etat -eq 'ALERTE').Count
    $entete = "&lt;title&gt;Rapport quotidien $jour&lt;/title&gt;" +
        '&lt;style&gt;body{font-family:Segoe UI,Arial,sans-serif}table{border-collapse:collapse}' +
        'th,td{border:1px solid #999;padding:4px 8px}tr.alerte{background:#f6c6c6}&lt;/style&gt;'
    $titre = "&lt;h1&gt;Rapport quotidien du $jour&lt;/h1&gt;&lt;p&gt;Machines : $(@($tout.Machine | Sort-Object -Unique).Count) - alertes : $nbAlertes&lt;/p&gt;"
    $page = $tout | Sort-Object Machine, Categorie |
        Select-Object Etat, Machine, Categorie, Element, Valeur |
        ConvertTo-Html -Head $entete -PreContent $titre
    $page = $page -replace '&lt;tr&gt;&lt;td&gt;ALERTE&lt;/td&gt;', '&lt;tr class="alerte"&gt;&lt;td&gt;ALERTE&lt;/td&gt;'
    $html = Join-Path -Path $DossierSortie -ChildPath "rapport-quotidien-$jour.html"
    $page | Out-File -FilePath $html -Encoding utf8

    # Rétention
    Get-ChildItem -Path $DossierSortie -File -Filter 'rapport-*' |
        Where-Object LastWriteTime -lt (Get-Date).AddDays(-$JoursConservation) |
        Remove-Item

    Write-Journal -Niveau INFO -Message "Rapport produit : $html ($($machines.Count) machine(s), $($injoignables.Count) injoignable(s), $nbAlertes alerte(s))"
    if ($nbAlertes -gt 0) {
        exit 1
    }
    exit 0
}
catch {
    Write-Journal -Niveau ERREUR -Message $_.Exception.Message
    exit 2
}</code></pre>
<p><strong>Explications des points clés :</strong></p>
<ul>
  <li><strong>Un seul <code>Invoke-Command</code></strong> pour tout le parc : les machines sont interrogées en parallèle (32 à la fois par défaut). Le bloc <code>$collecte</code> s'exécute sur chaque machine et ne renvoie que des objets légers au format commun ; le seuil y est transmis par <code>$using:</code>.</li>
  <li><strong>La fonction interne <code>ConvertTo-LigneRapport</code></strong> joue le rôle de la fonction <code>ajouter</code> du script Bash : elle garantit les six propriétés, dans le même ordre. Elle est définie <em>dans</em> le bloc distant, car une fonction locale n'existe pas sur la machine cible. <code>"$Valeur"</code> convertit toute valeur en texte, ce qui uniformise le CSV.</li>
  <li><strong>Les mises à jour en attente</strong> sont obtenues auprès de l'agent Windows Update par son interface COM, sans module supplémentaire : la recherche ne télécharge et n'installe rien. Elle peut échouer (service désactivé, serveur WSUS injoignable) : le <code>try</code> transforme alors l'information en « inconnu » plutôt que de bloquer le rapport. La présence de la clé <code>RebootRequired</code> signale des mises à jour installées qui attendent un redémarrage.</li>
  <li><strong>Les erreurs de connexion</strong> sont collectées par <code>-ErrorVariable</code> sans interrompre les autres machines ; <code>TargetObject</code> donne le nom de la machine. La règle métier « serveur injoignable = alerte, poste injoignable = information » évite d'inonder le rapport : à 7 h 30, beaucoup de postes sont encore éteints.</li>
  <li><strong>La consolidation</strong> importe les CSV du jour déposés dans le dossier d'import ; grâce au format commun, les lignes de SRV-LNX01 se mélangent aux lignes Windows sans traitement particulier. <code>-Encoding UTF8</code> est indispensable sous 5.1 pour lire correctement le CSV produit sous Linux, qui n'a pas de marque d'ordre d'octets.</li>
  <li><strong>La page HTML</strong> : <code>ConvertTo-Html</code> encode les valeurs (un caractère <code>&lt;</code> dans une valeur ne casse pas la page). Placer l'état en première colonne permet de colorer les lignes d'alerte par un simple remplacement de texte (<code>-replace</code>). Avec <code>-Head</code>, le paramètre <code>-Title</code> est ignoré : le titre est donc placé dans l'en-tête.</li>
  <li><strong>Les codes de sortie</strong> : tout le traitement est dans un <code>try</code> ; une erreur bloquante imprévue est journalisée et produit le code 2. Attention, une erreur de paramètre (par exemple <code>-SeuilDisque 20</code>) est détectée par PowerShell avant même l'exécution du script, et <code>powershell.exe</code> renvoie alors 1 : c'est une limite connue, qui ne concerne que les erreurs de configuration de la tâche, à détecter lors de la recette.</li>
  <li><strong>L'idempotence</strong> : les fichiers du jour sont réécrits par <code>Export-Csv</code> et <code>Out-File</code>, sans ajout ; seul le journal mensuel s'allonge, ce qui est voulu.</li>
</ul>

<h3>5. Planification sous Windows</h3>
<p><strong>Laboratoire</strong> (groupe de travail, machine locale seulement) : le fichier <code>C:&#92;Scripts&#92;machines.txt</code> contient <code>localhost</code> ; la tâche s'exécute sous <code>SYSTEM</code>, qui peut se connecter par WinRM à la machine locale. Hors domaine, utilisez <code>localhost</code> plutôt que le nom du serveur : la connexion à un nom de machine sans Kerberos exigerait de l'ajouter aux hôtes de confiance (<code>TrustedHosts</code>). La colonne Machine du rapport affiche de toute façon le vrai nom (<code>$env:COMPUTERNAME</code>, évalué sur la machine interrogée).</p>
<pre><code class="lang-powershell">$argumentsTache = '-NoProfile -NonInteractive -File "C:&#92;Scripts&#92;Rapport-Quotidien.ps1" ' +
    '-ListeMachines "C:&#92;Scripts&#92;machines.txt" -DossierImport "C:&#92;Rapports&#92;Import"'
$params = @{
    TaskName    = 'Rapport quotidien'
    TaskPath    = '&#92;Durand&#92;'
    Action      = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument $argumentsTache -WorkingDirectory 'C:&#92;Scripts'
    Trigger     = New-ScheduledTaskTrigger -Daily -At '07:30'
    Principal   = New-ScheduledTaskPrincipal -UserId 'NT AUTHORITY&#92;SYSTEM' -LogonType ServiceAccount -RunLevel Highest
    Settings    = New-ScheduledTaskSettingsSet -ExecutionTimeLimit (New-TimeSpan -Hours 1) -StartWhenAvailable
    Description = 'Rapport quotidien du parc - C:&#92;Scripts&#92;Rapport-Quotidien.ps1 (dépôt git scripts-windows)'
}
Register-ScheduledTask @params
Start-ScheduledTask -TaskPath '&#92;Durand&#92;' -TaskName 'Rapport quotidien'
Get-ScheduledTask -TaskPath '&#92;Durand&#92;' -TaskName 'Rapport quotidien' | Get-ScheduledTaskInfo |
    Select-Object LastRunTime, LastTaskResult, NextRunTime</code></pre>
<p><strong>Production</strong> (domaine <code>ad.durand-transports.example</code>) : on remplace <code>SYSTEM</code> par un compte de service géré de groupe, sans aucun mot de passe à stocker :</p>
<pre><code class="lang-powershell"># Sur un contrôleur de domaine (module ActiveDirectory), une seule fois
New-ADServiceAccount -Name 'gMSA-Rapport' -DNSHostName 'gmsa-rapport.ad.durand-transports.example' -PrincipalsAllowedToRetrieveManagedPassword 'SRV-FIC01$'
# Sur SRV-FIC01
Install-ADServiceAccount -Identity 'gMSA-Rapport'
$compte = New-ScheduledTaskPrincipal -UserId 'DURAND&#92;gMSA-Rapport$' -LogonType Password -RunLevel Highest
Set-ScheduledTask -TaskPath '&#92;Durand&#92;' -TaskName 'Rapport quotidien' -Principal $compte</code></pre>
<p>Le gMSA doit être autorisé à se connecter par WinRM aux machines interrogées : en pratique, un groupe de domaine dédié (par exemple <code>GG-Rapport-Inventaire</code>) placé dans le groupe local Administrateurs des serveurs et des postes par stratégie de groupe (voir m10-c05). C'est un droit important : le script et le dossier <code>C:&#92;Scripts</code> doivent donc rester modifiables par les seuls administrateurs (<code>icacls</code>, voir le TP m04-c05), faute de quoi quiconque pourrait détourner ce compte. Le fichier <code>machines.txt</code> de production liste les serveurs Windows et les cinquante postes.</p>

<h3>6. Variante consolidée : transfert du rapport Linux</h3>
<p>Pour une page unique, SRV-FIC01 récupère chaque matin le CSV de SRV-LNX01 par SFTP, avec un compte Linux limité au seul protocole SFTP, sans shell ni redirection de ports :</p>
<pre><code class="lang-bash"># Sur SRV-LNX01
sudo useradd --system --gid rapport --create-home --home-dir /var/lib/svc-transfert --shell /usr/sbin/nologin svc-transfert
sudo install -d -o svc-transfert -g rapport -m 700 /var/lib/svc-transfert/.ssh
# Coller la clé publique générée sur SRV-FIC01 dans /var/lib/svc-transfert/.ssh/authorized_keys (droits 600)
# À la fin de /etc/ssh/sshd_config :
#   Match User svc-transfert
#       ForceCommand internal-sftp
#       AllowTcpForwarding no
#       X11Forwarding no
#       PasswordAuthentication no
sudo sshd -t &amp;&amp; sudo systemctl reload ssh</code></pre>
<pre><code class="lang-powershell"># Sur SRV-FIC01 : clé sans phrase de passe (validez deux fois avec Entrée), dans un dossier réservé à SYSTEM et aux administrateurs
New-Item -ItemType Directory -Path C:&#92;Scripts&#92;Secrets -Force | Out-Null
icacls C:&#92;Scripts&#92;Secrets /inheritance:r /grant:r '*S-1-5-32-544:(OI)(CI)F' '*S-1-5-18:(OI)(CI)F'
ssh-keygen -t ed25519 -f C:&#92;Scripts&#92;Secrets&#92;id_rapport
# Action ajoutée avant celle du rapport ; le Planificateur exécute les actions l'une après l'autre
$transfert = New-ScheduledTaskAction -Execute 'scp.exe' -Argument '-i C:&#92;Scripts&#92;Secrets&#92;id_rapport -o BatchMode=yes -o StrictHostKeyChecking=accept-new svc-transfert@10.10.10.30:/var/lib/rapport-quotidien/rapport-SRV-LNX01-*.csv C:&#92;Rapports&#92;Import&#92;'
$tache = Get-ScheduledTask -TaskPath '&#92;Durand&#92;' -TaskName 'Rapport quotidien'
Set-ScheduledTask -TaskPath '&#92;Durand&#92;' -TaskName 'Rapport quotidien' -Action (@($transfert) + @($tache.Actions))</code></pre>
<p>Le compte <code>svc-transfert</code> appartient au groupe <code>rapport</code>, qui a la lecture sur <code>/var/lib/rapport-quotidien</code> (droits 2750) ; <code>ForceCommand internal-sftp</code> lui interdit tout shell ; il peut toutefois parcourir en SFTP tous les fichiers lisibles par tous (<code>/etc</code>, par exemple). Pour l'enfermer dans le seul dossier des rapports, on ajouterait la directive <code>ChrootDirectory</code>, qui exige une arborescence appartenant à root (voir <code>man sshd_config</code>). La clé privée n'est lisible que par SYSTEM et les administrateurs ; OpenSSH pour Windows refuse d'ailleurs une clé dont les droits sont trop ouverts. L'absence des lignes SRV-LNX01 dans la page consolidée signale un transfert en échec.</p>

<h3>7. Exemple de rapport produit</h3>
<p>CSV de SRV-LNX01 (exemple représentatif : le script a été exécuté avec des valeurs de disques, de services et de paquets simulées, le serveur web étant supposé arrêté ; vos valeurs dépendront de votre VM) :</p>
<pre class="terminal">Date;Machine;Categorie;Element;Valeur;Etat
2026-11-14 07:15;SRV-LNX01;Systeme;Distribution;Debian GNU/Linux 13 (trixie);INFO
2026-11-14 07:15;SRV-LNX01;Systeme;Noyau;6.12.48+deb13-amd64;INFO
2026-11-14 07:15;SRV-LNX01;Systeme;Démarré depuis;up 3 days, 2 hours, 5 minutes;INFO
2026-11-14 07:15;SRV-LNX01;Disque;/;27% occupé, 14G libres;OK
2026-11-14 07:15;SRV-LNX01;Disque;/boot/efi;2% occupé, 505M libres;OK
2026-11-14 07:15;SRV-LNX01;Disque;/srv;89% occupé, 2,1G libres;ALERTE
2026-11-14 07:15;SRV-LNX01;Service;ssh;actif;OK
2026-11-14 07:15;SRV-LNX01;Service;cron;actif;OK
2026-11-14 07:15;SRV-LNX01;Service;nginx;inactive;ALERTE
2026-11-14 07:15;SRV-LNX01;Mises a jour;Paquets à mettre à jour;3, dont 2 de sécurité;ALERTE
2026-11-14 07:15;SRV-LNX01;Comptes;Comptes humains;adm.dupont j.martin ;INFO
2026-11-14 07:15;SRV-LNX01;Comptes;Membres du groupe sudo;adm.dupont;INFO
2026-11-14 07:15;SRV-LNX01;Comptes;UID 0 autre que root;aucun;OK</pre>
<p>Page HTML consolidée de SRV-FIC01 (extrait, rendu dans le navigateur ; les lignes « ALERTE » apparaissent sur fond rouge) :</p>
<table>
  <thead><tr><th>Etat</th><th>Machine</th><th>Categorie</th><th>Element</th><th>Valeur</th></tr></thead>
  <tbody>
    <tr><td>INFO</td><td>PC-SIE-031</td><td>Connexion</td><td>WinRM</td><td>injoignable</td></tr>
    <tr><td>OK</td><td>SRV-DC01</td><td>Disque</td><td>C:</td><td>41 % occupé, 74,2 Go libres</td></tr>
    <tr><td>ALERTE</td><td>SRV-DC01</td><td>Mises a jour</td><td>Redémarrage</td><td>requis</td></tr>
    <tr><td>ALERTE</td><td>SRV-FIC01</td><td>Disque</td><td>D:</td><td>92 % occupé, 39,6 Go libres</td></tr>
    <tr><td>ALERTE</td><td>SRV-FIC01</td><td>Service</td><td>Spooler</td><td>Stopped</td></tr>
    <tr><td>INFO</td><td>SRV-FIC01</td><td>Comptes</td><td>Administrateurs locaux</td><td>SRV-FIC01&#92;Administrateur DURAND&#92;Admins du domaine DURAND&#92;GG-Rapport-Inventaire</td></tr>
    <tr><td>ALERTE</td><td>SRV-LNX01</td><td>Disque</td><td>/srv</td><td>89% occupé, 2,1G libres</td></tr>
    <tr><td>ALERTE</td><td>SRV-LNX01</td><td>Service</td><td>nginx</td><td>inactive</td></tr>
    <tr><td>ALERTE</td><td>SRV-FIC01</td><td>Connexion</td><td>WinRM</td><td>injoignable</td></tr>
  </tbody>
</table>
<p>Lecture : le responsable voit d'un coup d'œil les deux disques à traiter, les deux services arrêtés, le contrôleur de domaine à redémarrer et le serveur de sauvegarde injoignable, ce dernier point étant le plus urgent. Le poste PC-SIE-031, simplement éteint, n'est pas compté comme alerte.</p>

<h3>8. Extrait du README d'exploitation</h3>
<pre class="terminal">RAPPORT QUOTIDIEN - Transports Durand - Service Informatique
Rôle      : chaque matin, état des disques, services, mises à jour et comptes du parc.
Où lire   : C:&#92;Rapports&#92;Quotidien&#92;rapport-quotidien-AAAA-MM-JJ.html (page consolidée)
            /var/lib/rapport-quotidien/ sur SRV-LNX01 (CSV et HTML du serveur Linux)
Quand     : 07:15 (SRV-LNX01, timer systemd) puis 07:30 (SRV-FIC01, tâche &#92;Durand&#92;Rapport quotidien)
Codes     : 0 = aucune alerte ; 1 = alerte(s) à traiter ; 2 = le script a échoué (voir journaux)
Journaux  : Linux : sudo journalctl -t rapport_quotidien --since today
            Windows : C:&#92;Rapports&#92;Quotidien&#92;rapport-quotidien-AAAAMM.log
Relancer  : Linux : sudo systemctl start rapport-quotidien.service
            Windows : Start-ScheduledTask -TaskPath '&#92;Durand&#92;' -TaskName 'Rapport quotidien'
Ajouter une machine : une ligne dans C:&#92;Scripts&#92;machines.txt (administrateurs uniquement)
Alerte disque  : identifier les gros fichiers (du, Get-ChildItem | Sort-Object Length), puis ticket
Alerte service : journalctl -u service ou observateur d'événements, relance, ticket
Comptes   : svc-rapport et svc-transfert (Linux, sans shell), SYSTEM ou gMSA-Rapport (Windows)
Sources   : dépôts git scripts-linux et scripts-windows ; aucune modification directe en production</pre>

<h3>9. Recette</h3>
<table>
  <thead><tr><th>Test</th><th>Commande ou action</th><th>Résultat attendu</th></tr></thead>
  <tbody>
    <tr><td>Exécution normale Linux</td><td><code>sudo systemctl start rapport-quotidien.service</code></td><td>CSV et HTML du jour créés, service non « failed »</td></tr>
    <tr><td>Alerte provoquée Linux</td><td><code>sudo systemctl stop nginx</code> puis nouvelle exécution</td><td>Ligne nginx en ALERTE, code 1, service toujours en succès</td></tr>
    <tr><td>Erreur d'exécution Linux</td><td><code>sudo -u svc-rapport /usr/local/sbin/rapport_quotidien.sh /root/x</code></td><td>Code 2 et ligne « Arrêt inattendu » dans le journal</td></tr>
    <tr><td>Idempotence</td><td>Deux exécutions successives</td><td>Un seul CSV du jour, sans lignes en double</td></tr>
    <tr><td>Machine injoignable</td><td><code>PC-SIE-099</code> et <code>SRV-TEST99</code> ajoutés à machines.txt</td><td>Poste en INFO, serveur en ALERTE, les autres machines traitées</td></tr>
    <tr><td>Alerte provoquée Windows</td><td><code>Stop-Service Spooler</code> puis lancement de la tâche</td><td>Ligne Spooler en ALERTE, <code>LastTaskResult</code> = 1</td></tr>
    <tr><td>Consolidation</td><td>CSV de SRV-LNX01 présent dans <code>C:&#92;Rapports&#92;Import</code></td><td>Lignes SRV-LNX01 dans la page HTML, accents corrects</td></tr>
    <tr><td>Qualité</td><td><code>shellcheck</code>, <code>Invoke-ScriptAnalyzer</code>, <code>git status</code></td><td>Aucun avertissement ; aucun secret ni rapport versionné</td></tr>
  </tbody>
</table>
<p><strong>Erreurs fréquentes relevées lors des corrections</strong> : scripts lancés sous le compte d'un administrateur nommé ; mot de passe écrit dans le script pour <code>Invoke-Command -Credential</code> ; boucle <code>foreach</code> autour d'<code>Invoke-Command</code> (le rapport prend alors une demi-heure) ; CSV Linux lu sans <code>-Encoding UTF8</code> ; code de sortie 1 provoquant chaque jour l'état « failed » du service faute de <code>SuccessExitStatus=1</code> ; dossier <code>C:&#92;Scripts</code> laissé modifiable par les utilisateurs authentifiés ; <code>apt list --upgradable</code> analysé en français, dont la sortie change avec la langue.</p>`,
  grille: [
    { critere: "Script Bash : collecte complète et correcte (système, disques, services, mises à jour, comptes) au format commun", points: 4 },
    { critere: "Script PowerShell : collecte complète, exécution à distance en parallèle, traitement des machines injoignables", points: 4 },
    { critere: "Rapports : CSV conformes au format commun, page HTML lisible et consolidée, alertes mises en évidence", points: 3 },
    { critere: "Robustesse : gestion des erreurs (set -euo pipefail, -ErrorAction Stop, try/catch), codes de sortie 0/1/2 respectés, journalisation", points: 3 },
    { critere: "Planification : timer systemd (ou cron) et tâche planifiée opérationnels, vérifiés par une exécution réelle", points: 3 },
    { critere: "Sécurité et qualité : comptes dédiés, aucun secret en clair, droits des scripts et dossiers, analyse statique sans avertissement, versionnement git", points: 2 },
    { critere: "Documentation : README d'exploitation et compte rendu de recette", points: 1 }
  ]
});

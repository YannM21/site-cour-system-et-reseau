COURSE.registerChapter({
  id: "m04-c02",
  objectifs: [
    "Écrire un script Bash exécutable avec un shebang, des commentaires et un code de sortie explicite",
    "Exploiter les arguments d'un script ($1, $#, $@) et les saisies de l'utilisateur avec read",
    "Formuler des tests sur des fichiers, des chaînes et des nombres avec test, [ ] et [[ ]]",
    "Structurer un traitement avec if, case, for et while, y compris la lecture d'un fichier ligne par ligne",
    "Factoriser du code dans des fonctions utilisant des variables locales et des codes de retour",
    "Expliquer l'effet de set -euo pipefail et ses limites",
    "Planifier un script avec cron en rédigeant une ligne crontab correcte (cinq champs, chemins absolus, redirection des sorties)"
  ],
  prerequis: [
    "Chapitre m04-c01 : variables, guillemets, redirections, pipes et codes de retour",
    "Chapitre m03-c03 : permissions Linux et commande chmod",
    "Une machine Debian ou Ubuntu de test avec un compte disposant de sudo"
  ],
  cours: `
<h2>Introduction : du réflexe en ligne de commande au script</h2>
<p>Au chapitre m04-c01, vous avez appris à assembler des commandes dans un terminal. Dès qu'une suite de commandes doit être rejouée (chaque matin, sur chaque serveur, pour chaque nouvel arrivant), il faut l'écrire dans un fichier : c'est un <strong>script</strong>. Un script bien écrit est une procédure documentée qui s'exécute toujours de la même manière, à 3 heures du matin comme à 15 heures, que l'administrateur soit en congé ou non.</p>
<p>Ce chapitre présente les structures qui transforment une liste de commandes en programme : arguments, tests, conditions, boucles et fonctions. Il se termine par la planification avec cron, qui permet d'exécuter un script automatiquement. Les bonnes pratiques de qualité (journalisation, idempotence, outil ShellCheck, gestion des versions) et les timers systemd sont approfondis au chapitre m04-c05. Les exemples se déroulent sur SRV-LNX01 (10.10.10.30, Debian 13) chez Transports Durand.</p>

<h2>1. Le premier script</h2>
<h3>Le fichier et le shebang</h3>
<p>Un script Bash est un simple fichier texte. Sa première ligne, appelée <strong>shebang</strong>, indique au noyau quel interpréteur doit l'exécuter :</p>
<pre><code class="lang-bash">#!/bin/bash
# bonjour.sh : premier script de démonstration
# Auteur : adm.dupont - Transports Durand

echo "Bonjour $USER, nous sommes le $(date +%d/%m/%Y)."
echo "Vous êtes connecté sur $(hostname), dans $PWD."
exit 0</code></pre>
<ul>
  <li><code>#!/bin/bash</code> doit figurer sur la toute première ligne, sans espace avant. La variante <code>#!/usr/bin/env bash</code> cherche Bash dans le <code>PATH</code> ; elle est utile sur les systèmes où Bash n'est pas dans <code>/bin</code> (BSD, macOS avec un Bash récent installé à part).</li>
  <li>N'écrivez pas <code>#!/bin/sh</code> si vous utilisez des fonctionnalités propres à Bash comme <code>[[ ]]</code> ou les tableaux : sous Debian, <code>/bin/sh</code> est <code>dash</code>, qui les refuse.</li>
  <li>Toute ligne commençant par <code>#</code> (hors shebang) est un commentaire. Un en-tête qui indique le rôle du script, son auteur et son usage fait gagner un temps précieux à celui qui le relira dans deux ans, peut-être vous-même.</li>
  <li><code>exit 0</code> termine le script avec le code de retour 0 (succès). Sans <code>exit</code>, le script renvoie le code de sa dernière commande.</li>
</ul>

<h3>Rendre le script exécutable et le lancer</h3>
<pre><code class="lang-bash">nano bonjour.sh                 # écrire le script
chmod +x bonjour.sh             # ajouter le droit d'exécution (voir m03-c03)
./bonjour.sh                    # l'exécuter depuis le répertoire courant</code></pre>
<p>Trois manières de lancer un script coexistent, avec des effets différents :</p>
<table>
  <thead><tr><th>Commande</th><th>Droit x nécessaire</th><th>Shebang utilisé</th><th>Effet</th></tr></thead>
  <tbody>
    <tr><td><code>./bonjour.sh</code></td><td>Oui</td><td>Oui</td><td>Nouveau processus ; les variables du script disparaissent à la fin</td></tr>
    <tr><td><code>bash bonjour.sh</code></td><td>Non</td><td>Non (Bash est imposé)</td><td>Nouveau processus ; pratique pour tester ou déboguer (<code>bash -x</code>)</td></tr>
    <tr><td><code>source bonjour.sh</code> (ou <code>. bonjour.sh</code>)</td><td>Non</td><td>Non</td><td>Exécuté <strong>dans le shell courant</strong> : variables et <code>cd</code> persistent, un <code>exit</code> ferme votre session</td></tr>
  </tbody>
</table>
<p>On réserve <code>source</code> aux fichiers de configuration (comme <code>~/.bashrc</code>) ou aux fichiers de variables partagés entre plusieurs scripts. Pour qu'un script soit appelable par son seul nom depuis n'importe où, on le place dans un répertoire du <code>PATH</code> : <code>/usr/local/bin</code> pour les outils destinés à tous, <code>/usr/local/sbin</code> pour les scripts d'administration. L'extension <code>.sh</code> n'est qu'une convention : Linux se fie au shebang et au droit d'exécution, pas au nom du fichier.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p><code>bash -x script.sh</code> affiche chaque commande, variables remplacées, juste avant de l'exécuter, préfixée par un <code>+</code>. C'est l'outil de débogage le plus simple et le plus efficace : il montre ce que Bash exécute réellement, et non ce que vous croyez avoir écrit. Pour ne tracer qu'une portion, encadrez-la par <code>set -x</code> et <code>set +x</code> dans le script.</p></div>

<h2>2. Les arguments et les saisies</h2>
<h3>Les paramètres positionnels</h3>
<p>Les arguments passés sur la ligne de commande sont disponibles dans des variables spéciales :</p>
<figure class="schema">
  <svg viewBox="0 0 640 230" role="img" aria-label="Correspondance entre la ligne ./sauvegarde.sh /etc /srv/sauvegardes 7 et les variables $0, $1, $2, $3 et $# qui vaut 3">
    <rect class="s-box" x="20" y="20" width="600" height="50" rx="8"/>
    <text class="s-title" x="105" y="51" text-anchor="middle">./sauvegarde.sh</text>
    <text class="s-title" x="265" y="51" text-anchor="middle">/etc</text>
    <text class="s-title" x="415" y="51" text-anchor="middle">/srv/sauvegardes</text>
    <text class="s-title" x="570" y="51" text-anchor="middle">7</text>
    <path class="s-line-accent" d="M105 70 V120 M265 70 V120 M415 70 V120 M570 70 V120"/>
    <rect class="s-accent" x="55" y="120" width="100" height="44" rx="8"/>
    <text class="s-text" x="105" y="147" text-anchor="middle">$0</text>
    <rect class="s-accent" x="215" y="120" width="100" height="44" rx="8"/>
    <text class="s-text" x="265" y="147" text-anchor="middle">$1</text>
    <rect class="s-accent" x="365" y="120" width="100" height="44" rx="8"/>
    <text class="s-text" x="415" y="147" text-anchor="middle">$2</text>
    <rect class="s-accent" x="520" y="120" width="100" height="44" rx="8"/>
    <text class="s-text" x="570" y="147" text-anchor="middle">$3</text>
    <rect class="s-ok" x="215" y="180" width="405" height="40" rx="8"/>
    <text class="s-small" x="417" y="205" text-anchor="middle">$# vaut 3 ; "$@" désigne la liste $1 $2 $3</text>
  </svg>
  <figcaption>Les paramètres positionnels : $0 contient le nom du script, $1 à $9 les arguments, $# leur nombre et "$@" leur liste complète.</figcaption>
</figure>
<table>
  <thead><tr><th>Variable</th><th>Contenu</th></tr></thead>
  <tbody>
    <tr><td><code>$0</code></td><td>Nom du script tel qu'il a été appelé</td></tr>
    <tr><td><code>$1</code> à <code>$9</code></td><td>Premier à neuvième argument ; au-delà, accolades obligatoires : <code>$&#123;10}</code></td></tr>
    <tr><td><code>$#</code></td><td>Nombre d'arguments</td></tr>
    <tr><td><code>"$@"</code></td><td>Tous les arguments, chacun restant un mot distinct, même s'il contient des espaces</td></tr>
    <tr><td><code>"$*"</code></td><td>Tous les arguments fusionnés en une seule chaîne</td></tr>
    <tr><td><code>$?</code></td><td>Code de retour de la dernière commande (voir m04-c01)</td></tr>
    <tr><td><code>$$</code></td><td>Numéro de processus (PID) du script, utile pour nommer un fichier temporaire</td></tr>
  </tbody>
</table>
<pre><code class="lang-bash">#!/bin/bash
# sauvegarde.sh : archive un répertoire
# Usage : sauvegarde.sh SOURCE DESTINATION [JOURS_DE_RETENTION]

if [ $# -lt 2 ]; then
    echo "Usage : $0 SOURCE DESTINATION [JOURS_DE_RETENTION]" &gt;&amp;2
    exit 2
fi

source_dir="$1"
dest_dir="$2"
retention="$&#123;3:-7}"        # 7 jours si le troisième argument est absent

archive="$dest_dir/$(hostname)-$(basename "$source_dir")-$(date +%Y%m%d).tar.gz"
tar -czf "$archive" "$source_dir" &amp;&amp; echo "Archive créée : $archive"
find "$dest_dir" -name "*.tar.gz" -mtime +"$retention" -delete</code></pre>
<p>Trois détails méritent l'attention. <code>&gt;&amp;2</code> envoie le message d'usage sur la sortie d'erreur, puisqu'il s'agit d'une erreur d'appel. Le code 2 est l'usage traditionnel pour « mauvaise utilisation ». Enfin, <code>$&#123;3:-7}</code> renvoie la valeur de <code>$3</code> si elle existe et n'est pas vide, sinon la valeur par défaut 7. La commande interne <code>shift</code> décale les arguments (<code>$2</code> devient <code>$1</code>), ce qui sert à traiter une liste d'arguments un par un.</p>

<h3>Lire une saisie avec read</h3>
<pre><code class="lang-bash">read -r -p "Nom du compte à vérifier : " compte
id "$compte" &amp;&amp; echo "Le compte $compte existe."</code></pre>
<p><code>-p</code> affiche une invite, <code>-r</code> empêche l'interprétation des barres obliques inverses (utilisez-le toujours). <code>read</code> peut répartir une ligne dans plusieurs variables selon le séparateur contenu dans la variable <code>IFS</code>, ce qui en fait l'outil idéal pour lire un fichier ligne par ligne (section 5). Gardez à l'esprit qu'un script interactif ne peut pas être planifié : un script destiné à cron prend ses paramètres en arguments ou dans un fichier de configuration, jamais au clavier.</p>

<h2>3. Les tests</h2>
<h3>test, [ ] et [[ ]]</h3>
<p>Un test est une commande comme une autre : elle ne produit rien à l'écran et renvoie le code 0 si la condition est vraie, 1 sinon. Bash en propose trois écritures :</p>
<ul>
  <li><code>test -f /etc/hosts</code> : la forme historique ;</li>
  <li><code>[ -f /etc/hosts ]</code> : strictement équivalente ; le crochet ouvrant est en réalité une commande, d'où l'obligation de mettre <strong>une espace après <code>[</code> et avant <code>]</code></strong> ;</li>
  <li><code>[[ -f /etc/hosts ]]</code> : une extension de Bash, plus sûre et plus riche, à préférer dans les scripts Bash.</li>
</ul>
<table>
  <thead><tr><th>Catégorie</th><th>Test</th><th>Vrai si</th></tr></thead>
  <tbody>
    <tr><td rowspan="6">Fichiers</td><td><code>-e chemin</code></td><td>le chemin existe</td></tr>
    <tr><td><code>-f chemin</code></td><td>c'est un fichier ordinaire</td></tr>
    <tr><td><code>-d chemin</code></td><td>c'est un répertoire</td></tr>
    <tr><td><code>-r</code>, <code>-w</code>, <code>-x</code></td><td>il est lisible, modifiable, exécutable par l'utilisateur courant</td></tr>
    <tr><td><code>-s chemin</code></td><td>le fichier existe et n'est pas vide</td></tr>
    <tr><td><code>f1 -nt f2</code></td><td><code>f1</code> est plus récent que <code>f2</code></td></tr>
    <tr><td rowspan="3">Chaînes</td><td><code>"$a" = "$b"</code>, <code>"$a" != "$b"</code></td><td>les chaînes sont égales, différentes</td></tr>
    <tr><td><code>-z "$a"</code></td><td>la chaîne est vide</td></tr>
    <tr><td><code>-n "$a"</code></td><td>la chaîne n'est pas vide</td></tr>
    <tr><td rowspan="2">Nombres entiers</td><td><code>-eq</code>, <code>-ne</code></td><td>égaux, différents</td></tr>
    <tr><td><code>-lt</code>, <code>-le</code>, <code>-gt</code>, <code>-ge</code></td><td>inférieur, inférieur ou égal, supérieur, supérieur ou égal</td></tr>
    <tr><td rowspan="2">Logique</td><td><code>!</code></td><td>inverse le test</td></tr>
    <tr><td><code>&amp;&amp;</code>, <code>||</code> (dans <code>[[ ]]</code>)</td><td>et, ou</td></tr>
  </tbody>
</table>
<div class="callout warn"><strong>Piège : les comparaisons de nombres</strong><p>Dans <code>[ ]</code>, les opérateurs <code>&lt;</code> et <code>&gt;</code> ne comparent pas des nombres : ils sont interprétés comme des <strong>redirections</strong>. <code>[ "$taux" &gt; 80 ]</code> crée un fichier nommé <code>80</code> et renvoie vrai dès que la variable n'est pas vide, quelle que soit sa valeur. Utilisez <code>-gt</code>, <code>-lt</code> et leurs variantes, ou l'évaluation arithmétique <code>(( taux &gt; 80 ))</code>, dans laquelle les signes habituels fonctionnent. Dans <code>[[ ]]</code>, <code>&lt;</code> et <code>&gt;</code> comparent des chaînes dans l'ordre alphabétique, ce qui donne aussi un résultat faux pour des nombres (« 9 » est après « 10 »).</p></div>
<p>Les avantages de <code>[[ ]]</code> sur <code>[ ]</code> : les variables n'y sont pas découpées aux espaces (une variable vide ne provoque pas d'erreur de syntaxe), on peut combiner les conditions avec <code>&amp;&amp;</code> et <code>||</code>, et on dispose de la comparaison avec un motif et d'une expression régulière :</p>
<pre><code class="lang-bash">[[ $poste == PC-SIE-* ]] &amp;&amp; echo "Poste du siège"          # motif de type caractère générique
[[ $saisie =~ ^[0-9]+$ ]] || echo "Ce n'est pas un nombre"   # expression régulière étendue
[[ -d /srv/partage &amp;&amp; -w /srv/partage ]] &amp;&amp; echo "Répertoire accessible en écriture"</code></pre>
<p>Pour les calculs et comparaisons entières, l'évaluation arithmétique <code>(( ))</code> est souvent la plus lisible : <code>(( nb &gt;= 10 ))</code> renvoie vrai si <code>nb</code> vaut au moins 10. Les variables s'y écrivent sans <code>$</code>.</p>

<h2>4. Les structures conditionnelles</h2>
<h3>if, elif, else</h3>
<pre><code class="lang-bash">if [[ ! -f /etc/ssh/sshd_config ]]; then
    echo "Configuration SSH absente" &gt;&amp;2
    exit 1
elif grep -q "^PermitRootLogin yes" /etc/ssh/sshd_config; then
    echo "ATTENTION : connexion root autorisée en SSH"
else
    echo "Connexion root SSH non autorisée explicitement"
fi</code></pre>
<p>La condition d'un <code>if</code> est n'importe quelle commande : le bloc <code>then</code> s'exécute si son code de retour vaut 0. On peut donc tester directement le succès d'une commande, comme <code>grep -q</code> (mode silencieux : seul le code de retour compte) ou <code>ping -c 1 -W 1 10.10.10.10 &gt; /dev/null</code>, sans passer par <code>$?</code>. L'indentation n'est pas obligatoire pour Bash, mais elle l'est pour vos collègues.</p>

<h3>case : choisir parmi plusieurs valeurs</h3>
<p><code>case</code> compare une valeur à une série de motifs et exécute le premier bloc qui correspond. Il remplace avantageusement une cascade de <code>elif</code>, notamment pour traiter un argument de type action :</p>
<pre><code class="lang-bash">case "$1" in
    start)
        systemctl start nginx ;;
    stop)
        systemctl stop nginx ;;
    status|etat)
        systemctl status nginx --no-pager ;;
    PC-SIE-*|PC-GRE-*)
        echo "$1 est un poste de travail" ;;
    *)
        echo "Usage : $0 {start|stop|status}" &gt;&amp;2
        exit 2 ;;
esac</code></pre>
<p>Chaque bloc se termine par <code>;;</code>, le caractère <code>|</code> sépare plusieurs motifs acceptés et le motif <code>*</code> final sert de cas par défaut. Les motifs suivent la syntaxe des caractères génériques (<code>*</code>, <code>?</code>, <code>[...]</code>), pas celle des expressions régulières.</p>

<h2>5. Les boucles</h2>
<h3>La boucle for</h3>
<p>La boucle <code>for</code> parcourt une liste de valeurs :</p>
<pre><code class="lang-bash"># Une liste explicite
for serveur in SRV-DC01 SRV-DC02 SRV-FIC01 SRV-LNX01; do
    echo "Traitement de $serveur"
done

# Les fichiers correspondant à un motif (gère correctement les espaces dans les noms)
for fichier in /var/log/nginx/*.log; do
    echo "$fichier : $(wc -l &lt; "$fichier") lignes"
done

# Une suite de nombres, avec formatage sur trois chiffres
for i in {1..40}; do
    printf "PC-SIE-%03d&#92;n" "$i"
done

# La forme arithmétique, héritée du langage C
for (( i = 1; i &lt;= 10; i++ )); do
    echo "Poste PC-GRE-$(printf %03d "$i")"
done</code></pre>
<p><code>printf</code> est préférable à <code>echo</code> dès que l'on veut contrôler le format : <code>%03d</code> écrit un entier sur trois chiffres complétés par des zéros (001, 002 et ainsi de suite jusqu'à 040), <code>%s</code> une chaîne, <code>&#92;n</code> un saut de ligne. L'expression <code>{1..40}</code> est développée par Bash en la liste 1 2 3 jusqu'à 40.</p>
<div class="callout warn"><strong>Piège : boucler sur la sortie de ls</strong><p>N'écrivez jamais <code>for f in $(ls)</code> : la sortie de <code>ls</code> est découpée aux espaces, et un fichier nommé « bon de livraison.pdf » devient trois éléments. Le caractère générique <code>for f in *.pdf</code> produit au contraire un élément par fichier, quel que soit son nom. Pensez aussi au cas où aucun fichier ne correspond : le motif est alors conservé tel quel ; un test <code>[[ -e "$f" ]] || continue</code> en début de boucle protège de ce cas.</p></div>

<h3>Les boucles while et until</h3>
<p><code>while</code> répète un bloc tant qu'une commande réussit ; <code>until</code>, tant qu'elle échoue :</p>
<pre><code class="lang-bash"># Attendre que le contrôleur de domaine réponde, 30 tentatives au maximum
essai=1
until ping -c 1 -W 1 10.10.10.10 &gt; /dev/null; do
    if (( essai &gt;= 30 )); then
        echo "SRV-DC01 injoignable après 30 essais" &gt;&amp;2
        exit 1
    fi
    essai=$(( essai + 1 ))
    sleep 2
done
echo "SRV-DC01 répond."</code></pre>
<p>Les instructions <code>break</code> (sortir de la boucle) et <code>continue</code> (passer directement à l'itération suivante) s'utilisent dans toutes les boucles.</p>

<h3>Lire un fichier ligne par ligne</h3>
<p>La combinaison <code>while read</code> est l'outil standard pour traiter un fichier structuré, comme l'export <code>comptes.csv</code> vu au chapitre m04-c01 :</p>
<pre><code class="lang-bash">#!/bin/bash
# liste_comptes.sh : affiche les comptes actifs par site
fichier="$&#123;1:-comptes.csv}"

while IFS=';' read -r login nom service site actif; do
    [[ $login == "login" ]] &amp;&amp; continue        # ignorer la ligne d'en-tête
    if [[ $actif == "oui" ]]; then
        printf "%-12s %-10s %s&#92;n" "$login" "$site" "$service"
    fi
done &lt; "$fichier"</code></pre>
<pre class="terminal">j.martin     Lyon       Comptabilité
s.bernard    Grenoble   Exploitation
adm.dupont   Lyon       Informatique
m.roux       Lyon       Exploitation</pre>
<p><code>IFS=';'</code> placé devant <code>read</code> change le séparateur pour cette seule commande ; <code>read</code> répartit les champs dans les variables nommées, le dernier recevant le reste de la ligne. La redirection <code>&lt; "$fichier"</code> après <code>done</code> alimente toute la boucle. Le format <code>%-12s</code> aligne le texte à gauche sur douze caractères, ce qui produit des colonnes propres.</p>
<div class="callout info"><strong>À savoir</strong><p>Si vous alimentez la boucle par un pipe (<code>grep oui comptes.csv | while read -r ...</code>), elle s'exécute dans un sous-shell : les variables modifiées à l'intérieur (un compteur, par exemple) retrouvent leur ancienne valeur après <code>done</code>. Pour conserver ces variables, alimentez la boucle par une redirection depuis un fichier, ou par une substitution de processus : <code>done &lt; &lt;(grep oui comptes.csv)</code>.</p></div>

<div class="callout cas"><strong>Cas réel</strong><p>Pour l'arrivée de six saisonniers au service Exploitation, l'administrateur de Transports Durand reçoit des ressources humaines un fichier <code>arrivees.csv</code> (login, nom, prénom, service). Plutôt que de créer les comptes à la main sur SRV-LNX01, il écrit une boucle <code>while IFS=';' read -r</code> qui, pour chaque ligne, vérifie que le compte n'existe pas déjà (<code>id "$login" &gt; /dev/null 2&gt;&amp;1</code>), le crée avec <code>useradd</code> dans le groupe <code>exploitation</code> et inscrit le résultat dans un journal. Il exécute d'abord le script en mode « simulation », où chaque commande est seulement affichée par un <code>echo</code>, relit le résultat, puis le lance réellement. Le premier essai révèle un piège : le fichier, enregistré sous Windows, contient des retours chariot, et le dernier champ vaut « Exploitation » suivi d'un caractère invisible. Un passage préalable par <code>tr -d '&#92;r'</code> règle le problème. La création des six comptes prend quelques secondes, et le même script servira aux prochaines vagues d'arrivées.</p></div>

<h2>6. Les fonctions</h2>
<p>Une fonction regroupe des commandes sous un nom, pour les réutiliser et pour rendre le script lisible. Elle se définit avant son premier appel et s'appelle comme une commande, avec ses propres arguments <code>$1</code>, <code>$2</code> et <code>$#</code> :</p>
<pre><code class="lang-bash">journaliser() {
    local niveau="$1"
    local message="$2"
    echo "$(date '+%Y-%m-%d %H:%M:%S') [$niveau] $message" &gt;&gt; /var/log/durand-scripts.log
}

serveur_joignable() {
    ping -c 1 -W 1 "$1" &gt; /dev/null 2&gt;&amp;1     # le code de retour de ping devient celui de la fonction
}

for ip in 10.10.10.10 10.10.10.11 10.10.10.20; do
    if serveur_joignable "$ip"; then
        journaliser INFO "$ip répond"
    else
        journaliser ERREUR "$ip ne répond pas"
    fi
done</code></pre>
<ul>
  <li><strong><code>local</code></strong> limite une variable à la fonction. Sans ce mot-clé, toute variable créée dans une fonction est globale et peut écraser une variable du même nom ailleurs dans le script.</li>
  <li><strong>Le code de retour</strong> d'une fonction est celui de sa dernière commande, ou la valeur donnée par <code>return n</code> (de 0 à 255). Il sert à signaler un succès ou un échec, pas à renvoyer une donnée.</li>
  <li><strong>Pour renvoyer une donnée</strong>, la fonction l'écrit sur sa sortie standard et l'appelant la récupère par substitution de commande : <code>taille=$(taille_repertoire /srv/partage)</code>.</li>
</ul>

<h2>7. Rendre un script plus sûr : set -euo pipefail</h2>
<p>Par défaut, Bash est très tolérant : une commande échoue, le script continue ; une variable n'existe pas, elle vaut une chaîne vide. Trois options, placées en tête de script juste après le shebang, changent ce comportement :</p>
<table>
  <thead><tr><th>Option</th><th>Effet</th><th>Ce qu'elle évite</th></tr></thead>
  <tbody>
    <tr><td><code>set -e</code></td><td>Arrête le script dès qu'une commande échoue</td><td>Enchaîner des actions après une erreur</td></tr>
    <tr><td><code>set -u</code></td><td>Traite l'usage d'une variable non définie comme une erreur</td><td>Une faute de frappe dans un nom de variable qui vaut alors une chaîne vide</td></tr>
    <tr><td><code>set -o pipefail</code></td><td>Un pipeline échoue si l'une de ses commandes échoue</td><td>Un échec masqué par le succès de la dernière commande du pipeline</td></tr>
  </tbody>
</table>
<p>L'exemple classique justifiant <code>set -u</code> : <code>rm -rf "$repertoire_cible/"*</code>, avec une faute de frappe dans le nom de la variable, devient <code>rm -rf /*</code>. Avec <code>set -u</code>, le script s'arrête sur « variable sans liaison » avant d'exécuter la commande.</p>
<div class="callout warn"><strong>Les limites de set -e</strong><p><code>set -e</code> n'est pas une gestion d'erreurs complète. Il ne s'applique pas aux commandes testées (condition d'un <code>if</code> ou d'un <code>while</code>, commande suivie de <code>&amp;&amp;</code> ou <code>||</code>), ce qui est voulu. Il provoque en revanche des arrêts surprenants : <code>(( compteur++ ))</code> renvoie le code 1 quand <code>compteur</code> valait 0, et le script s'arrête sans message. De même, un <code>grep</code> qui ne trouve rien renvoie 1. Utilisez-le, mais testez explicitement les commandes dont l'échec est normal (<code>grep motif fichier || true</code>) et écrivez <code>compteur=$(( compteur + 1 ))</code>. Le chapitre m04-c05 revient sur la gestion des erreurs et la journalisation.</p></div>

<h2>8. Un script complet</h2>
<p>Le script suivant, déployé dans <code>/usr/local/sbin/verif_disque.sh</code> sur SRV-LNX01, réunit les notions du chapitre : il alerte lorsqu'un système de fichiers dépasse un seuil d'occupation.</p>
<pre><code class="lang-bash">#!/bin/bash
# verif_disque.sh : journalise une alerte si un système de fichiers dépasse un seuil
# Usage : verif_disque.sh [SEUIL_EN_POURCENT]   (80 par défaut)
# Code de sortie : 0 = tout va bien, 1 = au moins une alerte, 2 = mauvais usage
set -euo pipefail

readonly SEUIL="$&#123;1:-80}"
readonly JOURNAL="/var/log/verif_disque.log"

journaliser() {
    echo "$(date '+%Y-%m-%d %H:%M:%S') $(hostname) $1" &gt;&gt; "$JOURNAL"
}

if ! [[ $SEUIL =~ ^[1-9][0-9]*$ ]] || (( SEUIL &gt; 100 )); then
    echo "Usage : $0 [seuil entre 1 et 100]" &gt;&amp;2
    exit 2
fi

alerte=0
while read -r taux montage; do
    if (( taux &gt;= SEUIL )); then
        journaliser "ALERTE : $montage occupé à $taux % (seuil $SEUIL %)"
        alerte=1
    fi
done &lt; &lt;(df --output=pcent,target -x tmpfs -x devtmpfs | tail -n +2 | tr -d '%')

(( alerte == 0 )) &amp;&amp; journaliser "OK : aucun système de fichiers au-dessus de $SEUIL %"
exit "$alerte"</code></pre>
<p>Lisons les points clés. <code>df --output=pcent,target</code> n'affiche que le taux d'occupation et le point de montage ; <code>-x tmpfs -x devtmpfs</code> exclut les systèmes de fichiers en mémoire ; <code>tail -n +2</code> supprime la ligne d'en-tête ; <code>tr -d '%'</code> retire le symbole pour obtenir un nombre comparable. La substitution de processus <code>&lt;(...)</code> conserve la variable <code>alerte</code> modifiée dans la boucle. Le code de sortie documenté en en-tête permettra à un outil de supervision (voir m14-c03) d'interpréter le résultat.</p>

<h2>9. Planifier avec cron</h2>
<h3>Le principe</h3>
<p>Le démon <code>cron</code> se réveille chaque minute, lit les tables de planification (<em>crontabs</em>) et lance les commandes dont l'heure est venue. Il est présent sur la plupart des serveurs Debian et Ubuntu ; si la commande <code>crontab</code> est introuvable sur une installation minimale, installez le paquet avec <code>sudo apt install cron</code>. Chaque utilisateur possède sa propre table, que l'on manipule avec la commande <code>crontab</code> :</p>
<pre><code class="lang-bash">crontab -l           # afficher sa table
crontab -e           # la modifier (ouvre un éditeur, vérifie la syntaxe à l'enregistrement)
sudo crontab -e      # modifier la table de root
sudo crontab -l -u j.martin   # afficher la table d'un autre utilisateur</code></pre>
<div class="callout warn"><strong>Danger : crontab -r</strong><p><code>crontab -r</code> supprime toute la table, sans confirmation. La touche <kbd>r</kbd> est voisine de la touche <kbd>e</kbd> sur un clavier AZERTY comme QWERTY. Sauvegardez régulièrement vos tables : <code>crontab -l &gt; ~/crontab.sauvegarde</code>.</p></div>

<h3>La syntaxe des cinq champs</h3>
<pre class="schema">
 ┌───────────── minute        (0 - 59)
 │ ┌─────────── heure         (0 - 23)
 │ │ ┌───────── jour du mois  (1 - 31)
 │ │ │ ┌─────── mois          (1 - 12)
 │ │ │ │ ┌───── jour semaine  (0 - 7 ; 0 et 7 = dimanche, 1 = lundi)
 │ │ │ │ │
 30 2 * * 1-5   /usr/local/sbin/sauvegarde.sh /srv/partage /srv/sauvegardes 14
                └──────────── commande (chemins absolus) ──────────────┘
</pre>
<p>Dans chaque champ : <code>*</code> signifie « toutes les valeurs », <code>1-5</code> une plage, <code>1,15</code> une liste, <code>*/15</code> un pas (toutes les 15 unités).</p>
<table>
  <thead><tr><th>Ligne crontab</th><th>Exécution</th></tr></thead>
  <tbody>
    <tr><td><code>*/15 * * * *</code></td><td>Toutes les 15 minutes</td></tr>
    <tr><td><code>0 * * * *</code></td><td>Toutes les heures, à la minute 0</td></tr>
    <tr><td><code>30 2 * * *</code></td><td>Chaque jour à 2 h 30</td></tr>
    <tr><td><code>30 2 * * 1-5</code></td><td>Du lundi au vendredi à 2 h 30</td></tr>
    <tr><td><code>0 8,13,18 * * *</code></td><td>Chaque jour à 8 h, 13 h et 18 h</td></tr>
    <tr><td><code>0 23 1 * *</code></td><td>Le premier de chaque mois à 23 h</td></tr>
    <tr><td><code>@reboot</code></td><td>Une fois, au démarrage du système</td></tr>
    <tr><td><code>@daily</code>, <code>@weekly</code></td><td>Raccourcis pour <code>0 0 * * *</code> et <code>0 0 * * 0</code></td></tr>
  </tbody>
</table>
<div class="callout warn"><strong>Piège : jour du mois et jour de la semaine</strong><p>Si les champs « jour du mois » et « jour de la semaine » sont tous deux renseignés (aucun des deux n'est <code>*</code>), cron exécute la commande quand <strong>l'un ou l'autre</strong> correspond. <code>0 9 1 * 1</code> ne signifie pas « le 1er du mois si c'est un lundi » mais « le 1er de chaque mois et tous les lundis ».</p></div>

<h3>Les autres emplacements de planification</h3>
<ul>
  <li><code>/etc/crontab</code> et les fichiers de <code>/etc/cron.d/</code> : tables système, éditées directement comme des fichiers ; leur syntaxe comporte un <strong>sixième champ</strong>, le compte qui exécute la commande, placé entre l'horaire et la commande (<code>30 2 * * * root /usr/local/sbin/sauvegarde.sh</code>). C'est la méthode adaptée au déploiement d'une tâche par un outil ou un paquet.</li>
  <li><code>/etc/cron.hourly/</code>, <code>/etc/cron.daily/</code>, <code>/etc/cron.weekly/</code>, <code>/etc/cron.monthly/</code> : tout script exécutable déposé dans ces répertoires est lancé à la fréquence indiquée. Attention, sous Debian, le nom du fichier ne doit contenir ni point ni extension : un script nommé <code>purge.sh</code> y serait ignoré silencieusement.</li>
</ul>

<h3>L'environnement de cron : la source de la plupart des pannes</h3>
<p>Un script qui fonctionne parfaitement dans votre terminal échoue souvent sous cron, car l'environnement d'exécution est minimal :</p>
<ul>
  <li><strong>Le <code>PATH</code> est réduit</strong> (typiquement <code>/usr/bin:/bin</code>) : des commandes de <code>/usr/sbin</code> comme <code>useradd</code> ou <code>fdisk</code> deviennent introuvables. Utilisez des chemins absolus ou définissez <code>PATH</code> au début de la crontab ou du script.</li>
  <li><strong>Le répertoire courant est le répertoire personnel</strong> du compte : un script qui lit <code>comptes.csv</code> sans chemin ne le trouve pas. Utilisez des chemins absolus partout.</li>
  <li><strong>Vos variables et alias de <code>~/.bashrc</code> ne sont pas chargés.</strong></li>
  <li><strong>Le caractère <code>%</code> est spécial</strong> dans une ligne de crontab : il y signifie « saut de ligne ». <code>date +%Y%m%d</code> doit s'écrire <code>date +&#92;%Y&#92;%m&#92;%d</code> dans la crontab, ou mieux, être déplacé dans le script.</li>
  <li><strong>La sortie des commandes</strong> est envoyée par courrier électronique local au propriétaire de la table (variable <code>MAILTO</code>), ou perdue si aucun système de messagerie n'est configuré. Redirigez-la explicitement vers un fichier journal.</li>
</ul>
<pre><code class="lang-bash"># Table de root sur SRV-LNX01 (sudo crontab -e)
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
MAILTO=""

# Vérification de l'espace disque toutes les 15 minutes, seuil 85 %
*/15 * * * * /usr/local/sbin/verif_disque.sh 85 &gt;&gt; /var/log/verif_disque_cron.log 2&gt;&amp;1

# Sauvegarde du partage du lundi au vendredi à 2 h 30, rétention 14 jours
30 2 * * 1-5 /usr/local/sbin/sauvegarde.sh /srv/partage /srv/sauvegardes 14 &gt;&gt; /var/log/sauvegarde.log 2&gt;&amp;1</code></pre>
<p>Pour vérifier qu'une tâche s'est exécutée, consultez le journal du service : <code>journalctl -u cron --since today</code> (voir m03-c04) affiche chaque lancement avec le compte et la commande concernés.</p>

<div class="callout cas"><strong>Cas réel</strong><p>Une agence immobilière fait écrire par un prestataire un script de sauvegarde qui, testé à la main, fonctionne parfaitement. Planifié dans cron, il ne produit aucune archive pendant trois semaines, sans que personne ne s'en aperçoive, jusqu'au jour où l'on a besoin de restaurer un fichier. L'analyse montre deux erreurs cumulées : la ligne de crontab contenait <code>$(date +%F)</code>, coupée par cron au premier <code>%</code>, et la sortie n'était redirigée nulle part, si bien que les messages d'erreur partaient dans une boîte aux lettres locale que personne ne lisait. La correction a consisté à déplacer le calcul de date dans le script, à rediriger la sortie vers un fichier journal et, surtout, à faire superviser la date de la dernière archive (voir m14-c04). Une sauvegarde non vérifiée n'est pas une sauvegarde (voir m12-c01).</p></div>

<h3>Et les timers systemd ?</h3>
<p>Sur les distributions modernes, systemd propose une alternative à cron : les timers, qui offrent une journalisation intégrée, la gestion des dépendances et le rattrapage des exécutions manquées lorsque la machine était éteinte. Les deux mécanismes coexistent en production ; les timers sont présentés et comparés à cron au chapitre m04-c05.</p>

<h2>Conclusion</h2>
<p>Un script Bash est une suite de commandes enrichie de structures de contrôle : des arguments pour le paramétrer, des tests pour décider, des boucles pour répéter, des fonctions pour organiser. <code>set -euo pipefail</code> le rend plus prudent, et cron l'exécute sans intervention humaine, à condition de penser à son environnement minimal : chemins absolus, sorties redirigées, <code>%</code> échappés. Le chapitre m04-c03 aborde le pendant de Bash sous Windows, PowerShell, dont le pipeline transporte des objets plutôt que du texte, et le chapitre m04-c05 complète ces bases avec les bonnes pratiques qui distinguent un script de dépannage d'un outil de production.</p>
`,
  resume: [
    "Un script commence par le shebang #!/bin/bash, se rend exécutable avec chmod +x et se lance avec ./script.sh ; bash -x script.sh affiche chaque commande exécutée.",
    "Sous Debian, /bin/sh est dash : un script qui utilise [[ ]] ou des fonctionnalités de Bash doit déclarer #!/bin/bash.",
    "$0 est le nom du script, $1 à $9 les arguments, $# leur nombre, \"$@\" leur liste ; ${1:-valeur} fournit une valeur par défaut.",
    "Un test renvoie 0 si la condition est vraie ; [ ] exige des espaces autour des crochets ; [[ ]] est plus sûr et accepte motifs, expressions régulières, && et ||.",
    "Les nombres se comparent avec -eq, -ne, -lt, -le, -gt, -ge ou dans (( )) ; dans [ ], < et > sont des redirections.",
    "if teste le code de retour de n'importe quelle commande ; case choisit parmi des motifs et se termine par esac.",
    "for parcourt une liste ou des fichiers (jamais la sortie de ls) ; while et until répètent selon une condition ; while IFS=';' read -r lit un fichier ligne par ligne.",
    "Une fonction utilise local pour ses variables, return pour son code de retour et echo pour renvoyer une donnée récupérée par $( ).",
    "set -euo pipefail arrête le script sur erreur, variable non définie ou échec dans un pipeline, avec des exceptions à connaître.",
    "Une ligne crontab comporte cinq champs (minute, heure, jour du mois, mois, jour de la semaine) puis la commande ; /etc/crontab et /etc/cron.d ajoutent le champ utilisateur.",
    "Sous cron, le PATH est minimal, le répertoire courant est le répertoire personnel, % doit être échappé et les sorties doivent être redirigées vers un journal.",
    "crontab -r efface la table sans confirmation : sauvegardez-la avec crontab -l > fichier."
  ],
  glossaire: [
    { terme: "Script", definition: "Fichier texte contenant une suite de commandes exécutées par un interpréteur, ici Bash." },
    { terme: "Shebang", definition: "Première ligne d'un script, commençant par #!, qui indique l'interpréteur à utiliser (#!/bin/bash)." },
    { terme: "Paramètre positionnel", definition: "Variable $1, $2 et suivantes contenant les arguments passés au script ou à la fonction." },
    { terme: "Test", definition: "Commande (test, [ ] ou [[ ]]) qui évalue une condition et renvoie le code 0 si elle est vraie, 1 sinon." },
    { terme: "Évaluation arithmétique", definition: "Syntaxe (( )) qui calcule et compare des nombres entiers avec les opérateurs usuels (<, >=, +)." },
    { terme: "IFS", definition: "Internal Field Separator : variable qui définit les caractères séparant les champs, notamment pour read." },
    { terme: "Fonction", definition: "Bloc de commandes nommé, appelé comme une commande, avec ses propres arguments et son code de retour." },
    { terme: "Variable locale", definition: "Variable déclarée avec local dans une fonction, invisible à l'extérieur de celle-ci." },
    { terme: "set -euo pipefail", definition: "Options de Bash qui arrêtent le script en cas d'erreur, de variable non définie ou d'échec dans un pipeline." },
    { terme: "Substitution de processus", definition: "Syntaxe <(commande) qui présente la sortie d'une commande comme un fichier, utile pour alimenter une boucle sans sous-shell." },
    { terme: "cron", definition: "Démon Unix qui exécute des commandes planifiées selon des tables (crontabs)." },
    { terme: "Crontab", definition: "Table de planification d'un utilisateur, éditée avec crontab -e, dont chaque ligne comporte cinq champs horaires puis une commande." },
    { terme: "MAILTO", definition: "Variable de crontab qui désigne le destinataire du courrier contenant la sortie des tâches ; une valeur vide désactive l'envoi." },
    { terme: "Code de sortie", definition: "Valeur renvoyée par un script avec exit, interprétée par l'appelant, cron ou un outil de supervision (0 = succès)." }
  ],
  videos: [
    { type: "chaine", titre: "Xavki", detail: "Série de vidéos en français sur le scripting Bash : conditions, boucles, fonctions et bonnes pratiques." },
    { type: "recherche", titre: "script bash débutant conditions boucles fonctions", detail: "Un cours progressif sur l'écriture de scripts, de if à while read." },
    { type: "recherche", titre: "crontab syntaxe explication linux tutoriel", detail: "Comprendre les cinq champs de cron et les pièges d'environnement." },
    { type: "chaine", titre: "IT-Connect", detail: "Articles et vidéos sur l'administration Linux, la planification de tâches et l'automatisation." },
    { type: "recherche", titre: "set -euo pipefail bash explication", detail: "Les options de sécurité de Bash et leurs pièges, souvent présentées en anglais." }
  ]
});

COURSE.registerExos({
  id: "m04-c02",
  exercices: [
    {
      titre: "Vrai, faux ou erreur ? Évaluer des tests Bash",
      niveau: 1,
      enonce: `
<p>Dans un script Bash exécuté sur SRV-LNX01, les variables valent : <code>taux=9</code>, <code>seuil=10</code>, <code>nom=""</code> (chaîne vide), <code>poste="PC-SIE-012"</code>. Le fichier <code>/etc/hosts</code> existe et le répertoire de travail est vide. Pour chaque test, indiquez le code de retour (0 = vrai, 1 = faux, ou autre valeur en cas d'erreur) et expliquez.</p>
<pre><code class="lang-bash">[ -f /etc/hosts ]                               # 1
[ -d /etc/hosts ]                               # 2
[ "$taux" -gt "$seuil" ]                        # 3
[[ $taux &gt; $seuil ]]                            # 4
[ -z "$nom" ]                                   # 5
[ $nom = "admin" ]                              # 6
[[ $poste == PC-SIE-* ]]                        # 7
[[ $poste =~ ^PC-(SIE|GRE)-[0-9]{3}$ ]]         # 8
[-f /etc/hosts]                                 # 9
(( taux &gt;= seuil ))                             # 10
[ "$taux" &gt; "$seuil" ]                          # 11</code></pre>`,
      correction: `
<table>
  <thead><tr><th>N°</th><th>Code</th><th>Explication</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>0</td><td><code>/etc/hosts</code> est un fichier ordinaire.</td></tr>
    <tr><td>2</td><td>1</td><td>Ce n'est pas un répertoire.</td></tr>
    <tr><td>3</td><td>1</td><td>Comparaison numérique : 9 n'est pas supérieur à 10.</td></tr>
    <tr><td>4</td><td>0</td><td><strong>Piège</strong> : dans <code>[[ ]]</code>, <code>&gt;</code> compare des <strong>chaînes</strong> dans l'ordre alphabétique ; « 9 » vient après « 10 » car le caractère 9 est après le caractère 1. Le test est vrai alors que 9 &lt; 10.</td></tr>
    <tr><td>5</td><td>0</td><td>La chaîne est vide.</td></tr>
    <tr><td>6</td><td>2</td><td><strong>Erreur</strong> : sans guillemets, la variable vide disparaît ; Bash exécute <code>[ = admin ]</code> et affiche <code>[: = : opérateur unaire attendu</code>. Corrections : <code>[ "$nom" = "admin" ]</code> ou <code>[[ $nom == admin ]]</code>.</td></tr>
    <tr><td>7</td><td>0</td><td>Comparaison avec un motif de type caractère générique ; le motif ne doit pas être entre guillemets, sinon l'étoile serait littérale.</td></tr>
    <tr><td>8</td><td>0</td><td>Expression régulière étendue : « PC- », puis SIE ou GRE, un tiret et exactement trois chiffres jusqu'à la fin.</td></tr>
    <tr><td>9</td><td>127</td><td><strong>Erreur</strong> : sans espace après <code>[</code>, Bash cherche une commande nommée <code>[-f</code> : « commande introuvable ». Le crochet ouvrant est une commande, il doit être séparé de ses arguments.</td></tr>
    <tr><td>10</td><td>1</td><td>Évaluation arithmétique : 9 &gt;= 10 est faux. Les variables s'y écrivent sans <code>$</code>.</td></tr>
    <tr><td>11</td><td>0</td><td><strong>Piège</strong> : dans <code>[ ]</code>, <code>&gt;</code> est une redirection. La commande exécutée est <code>[ "9" ]</code> (vraie car la chaîne n'est pas vide), avec sa sortie redirigée vers un fichier nommé <code>10</code>, créé dans le répertoire courant.</td></tr>
  </tbody>
</table>
<p><strong>À retenir</strong> : pour des nombres, utilisez <code>-gt</code>, <code>-lt</code> et leurs variantes, ou <code>(( ))</code> ; jamais <code>&gt;</code> ou <code>&lt;</code> dans <code>[ ]</code> ni dans <code>[[ ]]</code>. Entourez les variables de guillemets dans <code>[ ]</code>, ou préférez <code>[[ ]]</code>, qui ne découpe pas les variables.</p>
<p><strong>Erreurs fréquentes</strong> : répondre « faux » au test 4 en raisonnant sur des nombres ; ne pas voir que le test 11 crée un fichier ; confondre « faux » (code 1) et « erreur » (code 2 ou 127).</p>`
    },
    {
      titre: "Écrire et lire des lignes crontab",
      niveau: 1,
      enonce: `
<p><strong>Partie A.</strong> Écrivez les lignes de la crontab de root de SRV-LNX01 (<code>sudo crontab -e</code>) pour les besoins suivants. Les scripts sont dans <code>/usr/local/sbin</code> et leurs sorties doivent être ajoutées à un journal dans <code>/var/log</code>.</p>
<ol>
  <li><code>verif_disque.sh</code> avec un seuil de 85, toutes les 15 minutes.</li>
  <li><code>sauvegarde.sh /srv/partage /srv/sauvegardes 14</code> du lundi au vendredi à 2 h 30.</li>
  <li><code>rapport_mensuel.sh</code> le premier jour de chaque mois à 7 h.</li>
  <li><code>verif_services.sh ssh cron</code> toutes les heures pile, de 8 h à 18 h, du lundi au vendredi.</li>
  <li><code>nettoyage_tmp.sh</code> une fois au démarrage du serveur.</li>
</ol>
<p><strong>Partie B.</strong> Un collègue a préparé les lignes suivantes. Pour chacune, dites quand elle s'exécute réellement ou pourquoi elle ne fonctionnera pas.</p>
<pre class="terminal"># ligne 1, dans la crontab de root
0 9 1 * 1 /usr/local/sbin/rapport_securite.sh &gt;&gt; /var/log/rapport_securite.log 2&gt;&amp;1
# ligne 2, dans la crontab de root
30 6 * * * tar -czf /srv/sauvegardes/etc-$(date +%F).tar.gz /etc
# ligne 3, ajoutée avec crontab -e
0 22 * * 0 root /usr/local/sbin/purge.sh
# ligne 4, dans la crontab d'adm.dupont
*/5 * * * * verif_disque.sh</pre>
<p>Enfin, il a déposé un script exécutable <code>/etc/cron.daily/purge.sh</code> qui ne s'exécute jamais. Pourquoi ?</p>`,
      correction: `
<p><strong>Partie A</strong></p>
<pre><code class="lang-bash">PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
MAILTO=""
*/15 * * * *  /usr/local/sbin/verif_disque.sh 85 &gt;&gt; /var/log/verif_disque_cron.log 2&gt;&amp;1
30 2 * * 1-5  /usr/local/sbin/sauvegarde.sh /srv/partage /srv/sauvegardes 14 &gt;&gt; /var/log/sauvegarde.log 2&gt;&amp;1
0 7 1 * *     /usr/local/sbin/rapport_mensuel.sh &gt;&gt; /var/log/rapport_mensuel.log 2&gt;&amp;1
0 8-18 * * 1-5 /usr/local/sbin/verif_services.sh ssh cron &gt;&gt; /var/log/verif_services_cron.log 2&gt;&amp;1
@reboot       /usr/local/sbin/nettoyage_tmp.sh &gt;&gt; /var/log/nettoyage_tmp.log 2&gt;&amp;1</code></pre>
<ul>
  <li>Les champs sont dans l'ordre : minute, heure, jour du mois, mois, jour de la semaine. <code>*/15</code> est un pas, <code>8-18</code> et <code>1-5</code> des plages (1 = lundi).</li>
  <li>Les deux premières lignes fixent un <code>PATH</code> complet et désactivent l'envoi de courrier, puisque chaque sortie est redirigée vers un journal avec <code>&gt;&gt; fichier 2&gt;&amp;1</code>.</li>
  <li>La ligne 4 s'exécute à 8 h 00, 9 h 00 et ainsi de suite jusqu'à 18 h 00 inclus, soit onze fois par jour ouvré.</li>
</ul>
<p><strong>Partie B</strong></p>
<ol>
  <li><code>0 9 1 * 1</code> : les champs « jour du mois » et « jour de la semaine » sont tous deux renseignés ; cron exécute la commande quand <strong>l'un ou l'autre</strong> correspond : le 1er de chaque mois <strong>et</strong> tous les lundis, à 9 h. Si l'on veut « le premier lundi du mois », il faut tester la date dans le script.</li>
  <li>Le caractère <code>%</code> signifie « saut de ligne » dans une crontab : la commande est coupée à <code>date +</code> et provoque une erreur de syntaxe, jamais visible puisque la sortie n'est pas redirigée. Corrections : <code>date +&#92;%F</code>, ou mieux, déplacer la commande dans un script. Il manque aussi la redirection vers un journal.</li>
  <li>Dans une crontab d'utilisateur (<code>crontab -e</code>), il n'y a pas de champ « utilisateur » : cron essaie d'exécuter une commande nommée <code>root</code>. Ce sixième champ n'existe que dans <code>/etc/crontab</code> et <code>/etc/cron.d/</code>. Correction : retirer <code>root</code> (la table de root s'exécute déjà en root).</li>
  <li>Le chemin n'est pas absolu : avec le <code>PATH</code> réduit de cron, <code>verif_disque.sh</code> est introuvable. De plus, le script écrit dans <code>/var/log</code> et exige donc les droits de root, et sa sortie n'est pas redirigée. Correction : placer la ligne, avec le chemin complet et une redirection, dans la crontab de root.</li>
</ol>
<p><strong>cron.daily</strong> : sous Debian, les scripts de <code>/etc/cron.daily/</code> sont lancés par <code>run-parts</code>, qui ignore les fichiers dont le nom contient un point. Il faut renommer le fichier <code>purge</code>.</p>
<p><strong>Erreurs fréquentes</strong> : inverser minute et heure (<code>2 30 * * *</code> n'existe pas, l'heure 30 est invalide) ; écrire <code>* 2 * * *</code> pour « à 2 h », ce qui lance la tâche soixante fois entre 2 h 00 et 2 h 59 ; oublier qu'une tâche sans redirection échoue en silence.</p>`
    },
    {
      titre: "Déboguer un script qui s'arrête sans prévenir",
      niveau: 2,
      enonce: `
<p>Un collègue a écrit <code>compte_exports.sh</code> pour compter les lignes des fichiers CSV déposés dans <code>/srv/exports</code> et signaler ceux qui dépassent un seuil. Le répertoire contient <code>clients.csv</code> (1 500 lignes), <code>factures-2026.csv</code> (999 lignes) et <code>tournées grenoble.csv</code> (200 lignes).</p>
<pre><code class="lang-bash">#!/bin/sh
# compte_exports.sh : compte les lignes des exports CSV d'un répertoire
# Usage : compte_exports.sh REPERTOIRE [SEUIL]
set -euo pipefail

repertoire=$1
seuil=$&#123;2:-1000}
total=0
gros=0

if [ $# &lt; 1 ]; then
    echo "Usage : $0 REPERTOIRE [SEUIL]"
    exit 2
fi

for fichier in $(ls $repertoire/*.csv); do
    lignes=$(wc -l &lt; $fichier)
    total=$(( total + lignes ))
    if [[ $lignes &gt; $seuil ]]; then
        echo "$fichier dépasse le seuil ($lignes lignes)"
        (( gros++ ))
    fi
done

echo "Total : $total lignes, $gros fichier(s) au-dessus de $seuil lignes"</code></pre>
<p>Voici deux exécutions :</p>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ bash compte_exports.sh /srv/exports
compte_exports.sh: ligne 11: 1: Aucun fichier ou dossier de ce type
/srv/exports/clients.csv dépasse le seuil (1500 lignes)
adm.dupont@SRV-LNX01:~$ echo $?
1
adm.dupont@SRV-LNX01:~$ bash compte_exports.sh
compte_exports.sh: ligne 6: $1 : variable sans liaison</pre>
<p>Expliquez chaque symptôme, relevez <strong>tous</strong> les défauts du script (il y en a au moins huit) et proposez une version corrigée qui renvoie 0 si aucun fichier ne dépasse le seuil, 1 sinon et 2 en cas de mauvais usage.</p>`,
      correction: `
<p><strong>Les symptômes</strong></p>
<ul>
  <li>« ligne 11 : 1 : Aucun fichier » : dans <code>[ $# &lt; 1 ]</code>, <code>&lt;</code> est une redirection d'entrée depuis un fichier nommé <code>1</code>, qui n'existe pas. Le test échoue, donc le message d'usage n'est jamais affiché.</li>
  <li>L'arrêt après le premier fichier, sans total : <code>(( gros++ ))</code> renvoie la valeur <em>avant</em> incrémentation, 0, ce qui donne le code de retour 1 ; avec <code>set -e</code>, le script s'arrête sans message.</li>
  <li>« $1 : variable sans liaison » : <code>repertoire=$1</code> est exécuté <em>avant</em> la vérification du nombre d'arguments ; avec <code>set -u</code>, lire <code>$1</code> absent est une erreur.</li>
</ul>
<p><strong>Les défauts</strong></p>
<ol>
  <li><code>#!/bin/sh</code> : sous Debian, c'est <code>dash</code>, qui ne connaît pas <code>[[ ]]</code> ni <code>(( ))</code> ; lancé avec <code>./compte_exports.sh</code>, le script ne fonctionnerait pas comme avec <code>bash</code>. Il faut <code>#!/bin/bash</code>.</li>
  <li>Les arguments sont lus avant d'être vérifiés.</li>
  <li><code>[ $# &lt; 1 ]</code> : redirection au lieu d'une comparaison ; il faut <code>-lt</code>.</li>
  <li>Le message d'usage n'est pas envoyé sur la sortie d'erreur (<code>&gt;&amp;2</code>).</li>
  <li><code>$(ls $repertoire/*.csv)</code> : la sortie de <code>ls</code> est découpée aux espaces ; « tournées grenoble.csv » deviendrait deux éléments, et <code>wc</code> échouerait sur un fichier « /srv/exports/tournées ». Il faut le caractère générique directement : <code>"$repertoire"/*.csv</code>.</li>
  <li><code>$fichier</code> et <code>$repertoire</code> non protégés par des guillemets.</li>
  <li><code>[[ $lignes &gt; $seuil ]]</code> compare des chaînes : « 999 » serait jugé supérieur à « 1000 ». Il faut <code>(( lignes &gt; seuil ))</code>.</li>
  <li><code>(( gros++ ))</code> sous <code>set -e</code> : il faut <code>gros=$(( gros + 1 ))</code>.</li>
  <li>Pas de code de sortie explicite, pas de vérification que le répertoire existe ni que le seuil est un nombre, pas de protection quand aucun fichier ne correspond.</li>
</ol>
<p><strong>Version corrigée</strong></p>
<pre><code class="lang-bash">#!/bin/bash
# compte_exports.sh : compte les lignes des exports CSV d'un répertoire
# Usage : compte_exports.sh REPERTOIRE [SEUIL]   (seuil : 1000 lignes par défaut)
# Code de sortie : 0 = aucun fichier au-dessus du seuil, 1 = au moins un, 2 = mauvais usage
set -euo pipefail

if [[ $# -lt 1 ]]; then
    echo "Usage : $0 REPERTOIRE [SEUIL]" &gt;&amp;2
    exit 2
fi

repertoire="$1"
seuil="$&#123;2:-1000}"
total=0
gros=0

if [[ ! -d $repertoire ]] || ! [[ $seuil =~ ^[0-9]+$ ]]; then
    echo "Répertoire introuvable ou seuil non numérique" &gt;&amp;2
    exit 2
fi

for fichier in "$repertoire"/*.csv; do
    [[ -e $fichier ]] || continue
    lignes=$(wc -l &lt; "$fichier")
    total=$(( total + lignes ))
    if (( lignes &gt; seuil )); then
        echo "$fichier dépasse le seuil ($lignes lignes)"
        gros=$(( gros + 1 ))
    fi
done

echo "Total : $total lignes, $gros fichier(s) au-dessus de $seuil lignes"
if (( gros &gt; 0 )); then
    exit 1
fi
exit 0</code></pre>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ ./compte_exports.sh /srv/exports ; echo "code : $?"
/srv/exports/clients.csv dépasse le seuil (1500 lignes)
Total : 2699 lignes, 1 fichier(s) au-dessus de 1000 lignes
code : 1
adm.dupont@SRV-LNX01:~$ ./compte_exports.sh /srv/exports abc ; echo "code : $?"
Répertoire introuvable ou seuil non numérique
code : 2</pre>
<ul>
  <li><strong><code>[[ -e $fichier ]] || continue</code></strong> : si le répertoire ne contient aucun fichier <code>.csv</code>, le motif est conservé tel quel (<code>/srv/exports/*.csv</code>) ; ce test évite d'appeler <code>wc</code> sur un fichier inexistant.</li>
  <li><strong><code>wc -l &lt; "$fichier"</code></strong> : avec la redirection, <code>wc</code> n'affiche que le nombre, sans le nom du fichier, ce qui permet de l'utiliser dans un calcul.</li>
  <li><strong><code>! [[ $seuil =~ ^[0-9]+$ ]]</code></strong> : rejette un seuil non numérique, qui ferait échouer l'évaluation arithmétique plus loin.</li>
</ul>
<p><strong>Méthode</strong> : face à un script qui s'arrête sans message, relancez-le avec <code>bash -x compte_exports.sh /srv/exports</code> ; la dernière ligne tracée avant l'arrêt (<code>+ (( gros++ ))</code>) désigne le coupable.</p>`
    },
    {
      titre: "Écrire un script de bilan des comptes",
      niveau: 2,
      enonce: `
<p>Les ressources humaines déposent régulièrement sur SRV-LNX01 un export <code>comptes.csv</code> au format <code>login;nom;service;site;actif</code> (la ligne d'en-tête est présente). Le fichier est parfois préparé sous Windows et contient alors des retours chariot. Écrivez le script <code>bilan_comptes.sh</code> qui :</p>
<ol>
  <li>s'utilise ainsi : <code>bilan_comptes.sh FICHIER [SITE]</code> ; sans argument ou avec plus de deux arguments, il affiche un message d'usage sur la sortie d'erreur et se termine avec le code 2 ;</li>
  <li>se termine avec le code 2 si le fichier n'est pas lisible ;</li>
  <li>lit le fichier ligne par ligne, ignore l'en-tête et, si un site est indiqué, ne traite que les lignes de ce site ;</li>
  <li>affiche en colonnes alignées le login, le service et le site de chaque compte actif ;</li>
  <li>compte les comptes actifs, les inactifs, et les lignes dont la colonne « actif » ne vaut ni <code>oui</code> ni <code>non</code> (signalées sur la sortie d'erreur) ;</li>
  <li>affiche le bilan et se termine avec le code 1 s'il a rencontré des lignes invalides, 0 sinon.</li>
</ol>`,
      correction: `
<pre><code class="lang-bash">#!/bin/bash
# bilan_comptes.sh : liste les comptes actifs d'un export RH et compte actifs et inactifs
# Usage : bilan_comptes.sh FICHIER [SITE]
# Code de sortie : 0 = succès, 1 = lignes invalides rencontrées, 2 = mauvais usage
set -euo pipefail

if [[ $# -lt 1 || $# -gt 2 ]]; then
    echo "Usage : $0 FICHIER [SITE]" &gt;&amp;2
    exit 2
fi

fichier="$1"
site_voulu="$&#123;2:-}"

if [[ ! -r $fichier ]]; then
    echo "Fichier illisible : $fichier" &gt;&amp;2
    exit 2
fi

actifs=0
inactifs=0
invalides=0

while IFS=';' read -r login _ service site actif; do
    [[ $login == "login" ]] &amp;&amp; continue
    if [[ -n $site_voulu &amp;&amp; $site != "$site_voulu" ]]; then
        continue
    fi
    case "$actif" in
        oui)
            printf "%-12s %-14s %s&#92;n" "$login" "$service" "$site"
            actifs=$(( actifs + 1 )) ;;
        non)
            inactifs=$(( inactifs + 1 )) ;;
        *)
            echo "Ligne invalide pour $login : actif=&#92;"$actif&#92;"" &gt;&amp;2
            invalides=$(( invalides + 1 )) ;;
    esac
done &lt; &lt;(tr -d '&#92;r' &lt; "$fichier")

echo "Actifs : $actifs - inactifs : $inactifs - lignes invalides : $invalides"
if (( invalides &gt; 0 )); then
    exit 1
fi
exit 0</code></pre>
<p>Exécution sur l'export de l'exercice 3 du chapitre m04-c01, complété de deux lignes saisies sous Windows (<code>r.blanc</code>, actif, et <code>x.test</code>, dont la colonne « actif » vaut « peut-etre ») :</p>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ ./bilan_comptes.sh comptes.csv Grenoble ; echo "code : $?"
s.bernard    Exploitation   Grenoble
c.garnier    Exploitation   Grenoble
Actifs : 2 - inactifs : 2 - lignes invalides : 0
code : 0
adm.dupont@SRV-LNX01:~$ ./bilan_comptes.sh comptes.csv &gt; actifs.txt ; echo "code : $?"
Ligne invalide pour x.test : actif="peut-etre"
code : 1
adm.dupont@SRV-LNX01:~$ ./bilan_comptes.sh ; echo "code : $?"
Usage : ./bilan_comptes.sh FICHIER [SITE]
code : 2</pre>
<p><strong>Points clés :</strong></p>
<ul>
  <li><strong><code>$&#123;2:-}</code></strong> : avec <code>set -u</code>, lire <code>$2</code> absent provoquerait une erreur ; la valeur par défaut vide l'évite.</li>
  <li><strong><code>while IFS=';' read -r login _ service site actif</code></strong> : <code>IFS</code> ne change que pour <code>read</code> ; le nom n'est pas utilisé, on le range dans la variable jetable <code>_</code> par convention.</li>
  <li><strong><code>&lt; &lt;(tr -d '&#92;r' &lt; "$fichier")</code></strong> : la substitution de processus nettoie les retours chariot <em>et</em> évite le sous-shell d'un pipe : les compteurs gardent leur valeur après <code>done</code>. Avec <code>tr ... | while read</code>, le bilan afficherait 0 partout.</li>
  <li><strong><code>[[ -n $site_voulu &amp;&amp; $site != "$site_voulu" ]]</code></strong> : on ne filtre que si un site a été demandé. Le membre de droite est entre guillemets pour être comparé littéralement et non comme un motif.</li>
  <li><strong><code>case</code></strong> traite proprement les trois cas, dont le cas par défaut <code>*</code> pour les valeurs inattendues ; c'est plus lisible qu'une cascade de <code>elif</code>.</li>
  <li><strong>Les erreurs sur la sortie d'erreur</strong> : dans la deuxième exécution, la liste part dans <code>actifs.txt</code> tandis que l'avertissement reste visible à l'écran.</li>
  <li><strong>Compteurs</strong> : <code>actifs=$(( actifs + 1 ))</code> plutôt que <code>(( actifs++ ))</code>, à cause de <code>set -e</code>.</li>
</ul>
<p><strong>Remarque</strong> : <code>printf</code> compte la largeur en octets ; une lettre accentuée en UTF-8 occupant deux octets, la colonne d'un service comme « Comptabilité » peut être décalée d'un caractère. C'est sans conséquence pour un affichage de contrôle.</p>
<p><strong>Erreurs fréquentes</strong> : alimenter la boucle par un pipe et perdre les compteurs ; oublier le nettoyage des retours chariot (toutes les lignes deviennent « invalides », car <code>actif</code> vaut « oui » suivi d'un caractère invisible) ; afficher l'usage sur la sortie standard ; utiliser <code>$2</code> sans valeur par défaut sous <code>set -u</code>.</p>`
    },
    {
      titre: "Contrôler et relancer les services critiques, puis planifier",
      niveau: 3,
      enonce: `
<p>Le responsable informatique de Transports Durand veut être sûr que les services critiques de SRV-LNX01 (<code>ssh</code>, <code>cron</code> et le serveur web <code>nginx</code>) tournent en permanence. Écrivez le script <code>/usr/local/sbin/verif_services.sh</code> :</p>
<ol>
  <li>usage : <code>verif_services.sh [--relancer] SERVICE...</code> ; au moins un service est obligatoire, sinon message d'usage sur la sortie d'erreur et code 2 ;</li>
  <li>pour chaque service, tester s'il est actif avec <code>systemctl is-active --quiet</code>, dans une fonction <code>service_actif</code> ;</li>
  <li>si l'option <code>--relancer</code> est présente et qu'un service est inactif, tenter <code>systemctl restart</code>, attendre deux secondes, puis tester à nouveau ;</li>
  <li>journaliser chaque résultat dans <code>/var/log/verif_services.log</code> par une fonction <code>journaliser NIVEAU MESSAGE</code>, au format <code>2026-11-14 10:15:00 SRV-LNX01 [INFO] ssh actif</code> (niveaux INFO, AVERT, ERREUR) ;</li>
  <li>se terminer avec le code 0 si tous les services sont actifs (éventuellement après relance), 1 sinon ;</li>
  <li>utiliser <code>set -euo pipefail</code> en évitant ses pièges.</li>
</ol>
<p>Rédigez ensuite la ligne de la crontab de root qui lance ce script toutes les 10 minutes avec relance des trois services, et indiquez comment vérifier qu'il s'exécute.</p>`,
      correction: `
<pre><code class="lang-bash">#!/bin/bash
# verif_services.sh : contrôle des services critiques, avec relance facultative
# Usage : verif_services.sh [--relancer] SERVICE...
# Exemple : verif_services.sh --relancer ssh cron nginx
# Code de sortie : 0 = tous actifs (éventuellement après relance), 1 = au moins un service inactif, 2 = mauvais usage
set -euo pipefail

readonly JOURNAL="/var/log/verif_services.log"
relancer=0
echecs=0

journaliser() {
    local niveau="$1"
    local message="$2"
    echo "$(date '+%Y-%m-%d %H:%M:%S') $(hostname) [$niveau] $message" &gt;&gt; "$JOURNAL"
}

service_actif() {
    systemctl is-active --quiet "$1"
}

if [[ $&#123;1:-} == "--relancer" ]]; then
    relancer=1
    shift
fi

if [[ $# -eq 0 ]]; then
    echo "Usage : $0 [--relancer] SERVICE..." &gt;&amp;2
    exit 2
fi

for service in "$@"; do
    if service_actif "$service"; then
        journaliser INFO "$service actif"
        continue
    fi
    if (( relancer == 1 )); then
        systemctl restart "$service" || true
        sleep 2
        if service_actif "$service"; then
            journaliser AVERT "$service était arrêté : relancé avec succès"
            continue
        fi
    fi
    journaliser ERREUR "$service inactif"
    echecs=$(( echecs + 1 ))
done

if (( echecs &gt; 0 )); then
    exit 1
fi
exit 0</code></pre>
<p>Installation, test et planification :</p>
<pre><code class="lang-bash">sudo cp verif_services.sh /usr/local/sbin/
sudo chmod 755 /usr/local/sbin/verif_services.sh
sudo systemctl stop nginx                                      # simuler une panne
sudo /usr/local/sbin/verif_services.sh --relancer ssh cron nginx ; echo "code : $?"
sudo tail -n 3 /var/log/verif_services.log

# Ligne de la crontab de root (sudo crontab -e)
*/10 * * * * /usr/local/sbin/verif_services.sh --relancer ssh cron nginx &gt;&gt; /var/log/verif_services_cron.log 2&gt;&amp;1</code></pre>
<pre class="terminal">code : 0
2026-11-14 10:15:00 SRV-LNX01 [INFO] ssh actif
2026-11-14 10:15:00 SRV-LNX01 [INFO] cron actif
2026-11-14 10:15:02 SRV-LNX01 [AVERT] nginx était arrêté : relancé avec succès</pre>
<p><strong>Points clés, ligne à ligne :</strong></p>
<ul>
  <li><strong><code>$&#123;1:-}</code></strong> : sans argument, <code>$1</code> n'existe pas et <code>set -u</code> arrêterait le script avant le message d'usage ; la valeur par défaut vide permet d'atteindre le test suivant.</li>
  <li><strong><code>shift</code></strong> retire l'option traitée : <code>"$@"</code> ne contient plus que les noms de services, chacun restant un mot distinct.</li>
  <li><strong><code>service_actif</code></strong> ne contient qu'une commande : son code de retour devient celui de la fonction. Elle s'utilise directement dans <code>if</code>, sans <code>$?</code>. Une commande testée par <code>if</code> ne déclenche pas <code>set -e</code>.</li>
  <li><strong><code>systemctl restart "$service" || true</code></strong> : l'échec d'une relance (service inexistant, configuration cassée) est normal ici et ne doit pas arrêter le script sous <code>set -e</code> ; c'est le second test qui décide.</li>
  <li><strong><code>local</code></strong> dans <code>journaliser</code> évite d'écraser une variable du script ; <code>&gt;&gt;</code> ajoute au journal au lieu de l'écraser.</li>
  <li><strong>Les compteurs</strong> s'incrémentent avec <code>$(( ))</code>, pas avec <code>(( echecs++ ))</code>.</li>
  <li><strong>La ligne crontab</strong> utilise un chemin absolu et redirige les sorties : les messages d'erreur de <code>systemctl</code> (service inconnu, par exemple) aboutissent dans un fichier lisible au lieu d'être perdus.</li>
</ul>
<p><strong>Vérifier l'exécution planifiée</strong> : <code>sudo journalctl -u cron --since "-30 min"</code> doit montrer une ligne <code>(root) CMD (/usr/local/sbin/verif_services.sh ...)</code> toutes les 10 minutes, et <code>/var/log/verif_services.log</code> doit s'allonger de trois lignes à chaque passage.</p>
<p><strong>Limites à connaître</strong> : relancer automatiquement un service masque parfois un problème de fond (un service qui s'arrête chaque nuit doit être analysé avec <code>journalctl -u nginx</code>, voir m03-c04). Le journal <code>/var/log/verif_services.log</code> grossit sans fin : sa rotation et la journalisation par <code>logger</code> sont présentées au chapitre m04-c05.</p>
<p><strong>Erreurs fréquentes</strong> : tester <code>systemctl status</code> et analyser son texte au lieu d'utiliser le code de retour de <code>is-active --quiet</code> ; écrire <code>for service in $@</code> sans guillemets ; oublier <code>|| true</code>, ce qui arrête le script au premier service impossible à relancer ; planifier le script dans la crontab d'un utilisateur ordinaire, qui ne peut ni relancer un service ni écrire dans <code>/var/log</code>.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Sur SRV-LNX01 (Debian 13), un script commençant par #!/bin/sh échoue sur une ligne contenant [[ -f \"$f\" ]] alors qu'il fonctionne avec bash script.sh. Pourquoi ?", choix: ["Le droit d'exécution est absent", "Sous Debian, /bin/sh est dash, qui ne connaît pas [[ ]] ; il faut #!/bin/bash", "[[ ]] exige d'être root", "Le shebang doit être placé en dernière ligne"], bonne: 1, explication: "Lancé avec ./script.sh, le script est interprété par le programme du shebang, ici dash, un shell POSIX sans les extensions de Bash. bash script.sh impose Bash et ignore le shebang, d'où la différence. Un droit d'exécution manquant donnerait « Permission non accordée », [[ ]] ne demande aucun privilège et le shebang est toujours la première ligne." },
      { q: "Quelle est la différence entre source script.sh et ./script.sh ?", choix: ["source exécute le script dans le shell courant : ses variables et ses cd persistent après la fin", "source exécute le script avec les droits de root", "./script.sh n'exige pas le droit d'exécution", "Il n'y a aucune différence"], bonne: 0, explication: "source (ou le point) lit le fichier dans le shell courant, sans créer de processus : variables et répertoire courant modifiés restent, et un exit ferme la session. ./script.sh crée un nouveau processus et exige le droit x. source ne donne aucun privilège particulier." },
      { q: "Le script sauvegarde.sh est lancé avec : ./sauvegarde.sh /etc \"/srv/sauvegardes mensuelles\". Que vaut $# ?", choix: ["3", "1", "0", "2"], bonne: 3, explication: "$# compte les arguments, sans le nom du script ($0). Les guillemets font de \"/srv/sauvegardes mensuelles\" un seul argument malgré l'espace : il y a donc deux arguments. On obtiendrait 3 sans les guillemets." },
      { q: "Dans un script, que vaut retention=\"${3:-7}\" ?", choix: ["Toujours 7", "La valeur de $3 moins 7", "La valeur de $3 si elle existe et n'est pas vide, sinon 7", "Le septième argument"], bonne: 2, explication: "La forme ${variable:-défaut} renvoie la valeur de la variable si elle est définie et non vide, sinon la valeur par défaut. Ce n'est pas un calcul, et le septième argument s'écrirait $7." },
      { q: "Un collègue écrit if [ \"$taux\" > 80 ]; then ... Le bloc s'exécute toujours, et un fichier nommé 80 apparaît. Pourquoi ?", choix: ["Il manque une espace après le crochet", "Dans [ ], > est une redirection : il faut écrire -gt, ou utiliser (( taux > 80 ))", "La variable taux doit s'écrire sans $", "80 doit être entre guillemets"], bonne: 1, explication: "Le shell interprète > comme une redirection de la sortie de [ vers le fichier 80 ; le test restant, [ \"$taux\" ], est vrai dès que la chaîne n'est pas vide. Les espaces sont correctes, le $ est nécessaire dans [ ] et des guillemets autour de 80 ne changeraient rien à la redirection." },
      { q: "Le test [ $nom = \"admin\" ] affiche « opérateur unaire attendu » quand nom est vide. Quelle correction est juste ?", choix: ["Remplacer = par ==", "Remplacer les crochets par des parenthèses", "Écrire [ $nom = admin ] sans guillemets", "Écrire [ \"$nom\" = \"admin\" ] ou utiliser [[ $nom == admin ]]"], bonne: 3, explication: "Sans guillemets, la variable vide disparaît et le test devient [ = admin ], syntaxiquement invalide. Les guillemets conservent un argument vide ; [[ ]] ne découpe pas les variables. == ne change rien au problème dans [ ], les parenthèses simples créent un sous-shell et ne font pas de test, retirer les guillemets autour d'admin n'agit pas sur la variable vide." },
      { q: "Pourquoi ne faut-il jamais écrire for f in $(ls *.pdf) ?", choix: ["Parce que la sortie de ls est découpée aux espaces : « bon de livraison.pdf » devient trois éléments", "Parce que ls est plus lent que find", "Parce que for n'accepte pas la substitution de commande", "Parce que ls n'affiche pas les fichiers PDF"], bonne: 0, explication: "La substitution de commande non protégée est découpée en mots aux espaces. Le caractère générique for f in *.pdf produit un élément par fichier, quel que soit son nom. for accepte parfaitement $( ) et ls affiche bien les PDF : c'est le découpage qui pose problème." },
      { q: "Ce code affiche « Total : 0 » alors que le fichier contient 12 comptes actifs : total=0; grep oui comptes.csv | while read -r l; do total=$(( total + 1 )); done; echo \"Total : $total\". Pourquoi ?", choix: ["grep ne transmet rien à while", "read -r ignore les lignes contenant un point-virgule", "La boucle alimentée par un pipe s'exécute dans un sous-shell : la variable modifiée est perdue après done", "$(( )) ne fonctionne pas dans une boucle"], bonne: 2, explication: "Chaque côté d'un pipe s'exécute dans un sous-shell ; total est incrémenté dans une copie qui disparaît à la fin de la boucle. On alimente la boucle par une redirection (done < fichier) ou une substitution de processus (done < <(grep oui comptes.csv)). grep transmet bien les lignes, read -r lit tout et $(( )) fonctionne partout." },
      { q: "Comment une fonction Bash renvoie-t-elle une donnée (par exemple une taille) à l'appelant ?", choix: ["Avec return 1048576", "Elle l'écrit sur sa sortie standard et l'appelant la récupère par taille=$(ma_fonction)", "Avec exit et la valeur", "En la plaçant dans $?"], bonne: 1, explication: "return ne renvoie qu'un code de 0 à 255 servant à signaler succès ou échec ; une valeur plus grande est tronquée. exit terminerait tout le script. $? est positionné par le shell et contient ce code. La donnée passe donc par la sortie standard et la substitution de commande." },
      { q: "Un script avec set -euo pipefail s'arrête sans message à la ligne (( compteur++ )), alors que compteur valait 0. Pourquoi ?", choix: ["compteur n'est pas déclaré avec local", "(( )) n'accepte pas l'opérateur ++", "(( compteur++ )) vaut 0 avant incrémentation, ce qui donne le code 1 ; set -e arrête alors le script", "set -u interdit les variables numériques"], bonne: 2, explication: "L'évaluation arithmétique renvoie le code 1 quand l'expression vaut 0 ; compteur++ renvoie l'ancienne valeur, 0. set -e traite ce code comme un échec. On écrit compteur=$(( compteur + 1 )). local n'a rien à voir, ++ est accepté et set -u ne concerne que les variables non définies." },
      { q: "Quand s'exécute la ligne de crontab : 30 2 * * 1-5 /usr/local/sbin/sauvegarde.sh ?", choix: ["Le 30 février, de janvier à mai", "Toutes les 30 minutes de 2 h à 5 h", "À 2 h 30 du 1er au 5 de chaque mois", "Du lundi au vendredi à 2 h 30"], bonne: 3, explication: "Les cinq champs sont minute (30), heure (2), jour du mois (*), mois (*) et jour de la semaine (1-5, soit du lundi au vendredi). Une plage de jours du mois s'écrirait dans le troisième champ, et un pas de 30 minutes s'écrirait */30 dans le premier." },
      { q: "Un script de création de comptes fonctionne quand vous le lancez avec sudo, mais dans la crontab de root il journalise « useradd : commande introuvable ». Que corrigez-vous en premier ?", choix: ["Les droits du script, à passer en 777", "Le shebang, à remplacer par #!/bin/sh", "Le PATH : définir un PATH complet en tête de crontab ou du script, ou appeler /usr/sbin/useradd", "Rien : cron ne peut pas créer de comptes"], bonne: 2, explication: "Sous cron, le PATH est minimal (souvent /usr/bin:/bin) et ne contient pas /usr/sbin, où se trouve useradd. On le complète ou on utilise des chemins absolus. Ouvrir les droits en 777 est une faille, dash n'aiderait en rien et cron, sous root, peut parfaitement créer des comptes." },
      { q: "Que signifie la ligne de crontab 0 9 1 * 1 commande ?", choix: ["Le 1er du mois seulement si c'est un lundi, à 9 h", "Le 1er de chaque mois et tous les lundis, à 9 h", "Tous les lundis de janvier à 9 h", "Le premier lundi de chaque mois à 9 h"], bonne: 1, explication: "Quand les champs jour du mois et jour de la semaine sont tous deux renseignés, cron exécute la commande si l'un OU l'autre correspond. Il n'existe pas de syntaxe cron pour « premier lundi du mois » : il faut tester la date dans le script. Le mois de janvier s'écrirait 1 dans le quatrième champ." },
      { q: "Une ligne de crontab tar -czf /srv/sauvegardes/etc-$(date +%F).tar.gz /etc ne produit jamais d'archive, alors que la commande fonctionne dans le terminal. Quelle est la cause ?", choix: ["Le caractère % signifie saut de ligne dans une crontab : il faut l'échapper (\\%) ou déplacer la commande dans un script", "tar ne peut pas être planifié", "La substitution $( ) est interdite sous cron", "/etc ne peut pas être archivé sans arrêter le serveur"], bonne: 0, explication: "cron coupe la commande au premier % non échappé et transmet la suite sur l'entrée standard : la commande devient invalide. Sans redirection, l'erreur passe inaperçue. $( ) fonctionne sous cron, tar se planifie sans difficulté et /etc s'archive à chaud." }
    ]
  },
  tp: {
    titre: "Écrire, tester et planifier des scripts Bash sur SRV-LNX01",
    duree: "2 h 30",
    objectif: "Écrire des scripts Bash paramétrés, les déboguer, déployer le script verif_disque.sh du cours, le planifier avec cron puis diagnostiquer une tâche cron défaillante.",
    materiel: [
      "La VM Debian 13 SRV-LNX01 du TP m04-c01 (2 Go de RAM, 20 Go de disque), avec le répertoire ~/tp-m04c01 et son fichier comptes.csv",
      "Le compte adm.dupont, membre du groupe sudo",
      "Le paquet cron (sudo apt install cron s'il est absent) et l'éditeur nano",
      "Réseau NAT de l'hyperviseur ou réseau interne LAB : aucun accès réseau particulier n'est nécessaire"
    ],
    etapes: [
      { titre: "Premier script et trois façons de le lancer", html: `
<pre><code class="lang-bash">mkdir -p ~/tp-m04c02 &amp;&amp; cd ~/tp-m04c02
cat &lt;&lt;'FIN' &gt; bonjour.sh
#!/bin/bash
# bonjour.sh : premier script de démonstration
echo "Bonjour $USER, nous sommes le $(date +%d/%m/%Y)."
REPERTOIRE_DU_SCRIPT="$PWD"
cd /tmp
exit 0
FIN
./bonjour.sh                # Permission non accordée : pas de droit x
chmod +x bonjour.sh
./bonjour.sh ; pwd          # le cd du script n'a pas d'effet sur votre shell
bash -x bonjour.sh          # trace de chaque commande
echo "[$REPERTOIRE_DU_SCRIPT]"   # vide : la variable est restée dans le processus du script</code></pre>
<p>Les guillemets autour de <code>'FIN'</code> empêchent le shell de remplacer <code>$USER</code> et <code>$(date ...)</code> au moment de la création du fichier : le script contient le texte littéral. Testez enfin <code>source bonjour.sh</code> <strong>dans un second terminal</strong> que vous pouvez perdre : l'<code>exit 0</code> ferme la session, ce qui illustre pourquoi on ne « source » pas un script ordinaire.</p>
<pre class="terminal">-bash: ./bonjour.sh: Permission non accordée
Bonjour adm.dupont, nous sommes le 14/11/2026.
/home/adm.dupont/tp-m04c02
++ date +%d/%m/%Y
+ echo 'Bonjour adm.dupont, nous sommes le 14/11/2026.'
Bonjour adm.dupont, nous sommes le 14/11/2026.
+ REPERTOIRE_DU_SCRIPT=/home/adm.dupont/tp-m04c02
+ cd /tmp
+ exit 0
[]</pre>` },
      { titre: "Paramètres positionnels et guillemets", html: `
<pre><code class="lang-bash">cat &lt;&lt;'FIN' &gt; arguments.sh
#!/bin/bash
# arguments.sh : affiche les arguments reçus
echo "Script : $0 - nombre d'arguments : $#"
for arg in "$@"; do
    echo "  [$arg]"
done
echo "Troisième argument ou valeur par défaut : $&#123;3:-aucun}"
FIN
chmod +x arguments.sh
./arguments.sh un deux
./arguments.sh "bon de livraison.pdf" facture.pdf rapport.pdf</code></pre>
<pre class="terminal">Script : ./arguments.sh - nombre d'arguments : 2
  [un]
  [deux]
Troisième argument ou valeur par défaut : aucun
Script : ./arguments.sh - nombre d'arguments : 3
  [bon de livraison.pdf]
  [facture.pdf]
  [rapport.pdf]
Troisième argument ou valeur par défaut : rapport.pdf</pre>
<p>Remplacez <code>"$@"</code> par <code>$@</code> (sans guillemets) et relancez la seconde commande : « bon de livraison.pdf » est éclaté en trois éléments. Rétablissez les guillemets.</p>` },
      { titre: "Lire un fichier ligne par ligne", html: `
<p>Reprenez <code>comptes.csv</code> du TP précédent et écrivez <code>par_site.sh</code>, qui compte les comptes actifs d'un site passé en argument :</p>
<pre><code class="lang-bash">cp ~/tp-m04c01/comptes.csv .
cat &lt;&lt;'FIN' &gt; par_site.sh
#!/bin/bash
# par_site.sh : nombre de comptes actifs d'un site
# Usage : par_site.sh SITE [FICHIER]
set -euo pipefail
if [[ $# -lt 1 ]]; then
    echo "Usage : $0 SITE [FICHIER]" &gt;&amp;2
    exit 2
fi
site_voulu="$1"
fichier="$&#123;2:-comptes.csv}"
nb=0
while IFS=';' read -r login _ _ site actif; do
    if [[ $site == "$site_voulu" &amp;&amp; $actif == "oui" ]]; then
        nb=$(( nb + 1 ))
    fi
done &lt; "$fichier"
echo "$site_voulu : $nb compte(s) actif(s)"
FIN
chmod +x par_site.sh
./par_site.sh Lyon ; ./par_site.sh Grenoble ; ./par_site.sh ; echo "code : $?"</code></pre>
<pre class="terminal">Lyon : 5 compte(s) actif(s)
Grenoble : 2 compte(s) actif(s)
Usage : ./par_site.sh SITE [FICHIER]
code : 2</pre>
<p>Expérience : remplacez la dernière ligne de la boucle par <code>done</code> et alimentez-la avec <code>cat "$fichier" | while ...</code>. Le résultat tombe à 0 : la boucle s'exécute dans un sous-shell. Rétablissez la redirection.</p>` },
      { titre: "Déployer verif_disque.sh et tester ses codes de sortie", html: `
<p>Saisissez le script <code>verif_disque.sh</code> du cours (section 8 du chapitre m04-c02) dans <code>~/tp-m04c02/verif_disque.sh</code>, puis installez-le :</p>
<pre><code class="lang-bash">bash -n verif_disque.sh &amp;&amp; echo "Syntaxe correcte"
sudo cp verif_disque.sh /usr/local/sbin/
sudo chmod 755 /usr/local/sbin/verif_disque.sh
ls -l /usr/local/sbin/verif_disque.sh</code></pre>
<p>Testez les quatre situations prévues par l'en-tête du script :</p>
<pre><code class="lang-bash">sudo /usr/local/sbin/verif_disque.sh ; echo "code : $?"        # seuil 80 : normalement OK
sudo /usr/local/sbin/verif_disque.sh 1 ; echo "code : $?"      # seuil 1 : alerte forcée
sudo /usr/local/sbin/verif_disque.sh abc ; echo "code : $?"    # mauvais usage
sudo /usr/local/sbin/verif_disque.sh 150 ; echo "code : $?"    # hors limites
sudo tail -n 4 /var/log/verif_disque.log</code></pre>
<pre class="terminal">code : 0
code : 1
Usage : /usr/local/sbin/verif_disque.sh [seuil entre 1 et 100]
code : 2
Usage : /usr/local/sbin/verif_disque.sh [seuil entre 1 et 100]
code : 2
2026-11-14 10:21:40 SRV-LNX01 OK : aucun système de fichiers au-dessus de 80 %
2026-11-14 10:21:45 SRV-LNX01 ALERTE : / occupé à 18 % (seuil 1 %)
2026-11-14 10:21:45 SRV-LNX01 ALERTE : /boot/efi occupé à 1 % (seuil 1 %)</pre>
<p>Les points de montage dépendent de votre partitionnement. Lancez enfin <code>sudo bash -x /usr/local/sbin/verif_disque.sh 1</code> et repérez dans la trace la ligne produite par <code>df</code>, puis l'évaluation <code>(( taux &gt;= SEUIL ))</code>.</p>` },
      { titre: "Observer l'effet de set -u et des fonctions", html: `
<pre><code class="lang-bash">cat &lt;&lt;'FIN' &gt; faute.sh
#!/bin/bash
set -euo pipefail
repertoire_cible="/tmp/tp-m04c02"
mkdir -p "$repertoire_cible"
afficher() {
    local message="$1"
    echo "[$(date +%H:%M:%S)] $message"
}
afficher "Contenu de $repertoire_cible :"
ls -l "$repertoir_cible"
afficher "Fin"
FIN
bash faute.sh ; echo "code : $?"</code></pre>
<pre class="terminal">[10:25:03] Contenu de /tmp/tp-m04c02 :
faute.sh: ligne 10: repertoir_cible : variable sans liaison
code : 1</pre>
<p>La faute de frappe (<code>repertoir_cible</code>) est arrêtée par <code>set -u</code>. Retirez <code>-u</code> de la ligne <code>set</code> et relancez : <code>ls -l ""</code> s'exécute avec un argument vide et produit une erreur moins claire. Imaginez la même faute dans <code>rm -rf "$repertoir_cible/"*</code>. Rétablissez <code>set -euo pipefail</code> et corrigez la faute.</p>` },
      { titre: "Planifier verif_disque.sh avec cron", html: `
<p>Ouvrez la crontab de root avec <code>sudo crontab -e</code> (choisissez <code>nano</code> si un éditeur est demandé) et ajoutez à la fin :</p>
<pre><code class="lang-bash">PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
MAILTO=""
*/15 * * * * /usr/local/sbin/verif_disque.sh 85 &gt;&gt; /var/log/verif_disque_cron.log 2&gt;&amp;1
*/2 * * * * /usr/local/sbin/verif_disque.sh 1 &gt;&gt; /var/log/verif_disque_cron.log 2&gt;&amp;1</code></pre>
<p>La seconde ligne, temporaire, déclenche une alerte toutes les deux minutes pour vérifier rapidement la planification. Enregistrez, puis contrôlez :</p>
<pre><code class="lang-bash">sudo crontab -l | tail -n 4
sudo journalctl -u cron --since "-10 min" | grep CMD
sudo tail -n 5 /var/log/verif_disque.log</code></pre>
<pre class="terminal">nov. 14 10:30:01 SRV-LNX01 CRON[2214]: (root) CMD (/usr/local/sbin/verif_disque.sh 1 &gt;&gt; /var/log/verif_disque_cron.log 2&gt;&amp;1)
nov. 14 10:30:01 SRV-LNX01 CRON[2215]: (root) CMD (/usr/local/sbin/verif_disque.sh 85 &gt;&gt; /var/log/verif_disque_cron.log 2&gt;&amp;1)
nov. 14 10:32:01 SRV-LNX01 CRON[2240]: (root) CMD (/usr/local/sbin/verif_disque.sh 1 &gt;&gt; /var/log/verif_disque_cron.log 2&gt;&amp;1)</pre>
<p>Attendez au moins quatre minutes. De nouvelles lignes « ALERTE » apparaissent dans <code>/var/log/verif_disque.log</code> toutes les deux minutes. Supprimez ensuite la ligne <code>*/2</code> avec <code>sudo crontab -e</code>.</p>` },
      { titre: "Diagnostiquer une tâche cron défaillante", html: `
<p>Dans <strong>votre</strong> crontab (<code>crontab -e</code>, sans <code>sudo</code>), ajoutez volontairement deux lignes erronées :</p>
<pre><code class="lang-bash">* * * * * echo "Passage de $(date +%H:%M)" &gt;&gt; /home/adm.dupont/tp-m04c02/cron-test.log
* * * * * par_site.sh Lyon &gt;&gt; /home/adm.dupont/tp-m04c02/cron-site.log 2&gt;&amp;1</code></pre>
<p>Attendez deux minutes, puis observez :</p>
<pre><code class="lang-bash">ls -l ~/tp-m04c02/cron-test.log ~/tp-m04c02/cron-site.log
cat ~/tp-m04c02/cron-site.log
sudo journalctl -u cron --since "-5 min" | tail -n 6</code></pre>
<pre class="terminal">ls: impossible d'accéder à '/home/adm.dupont/tp-m04c02/cron-test.log': Aucun fichier ou dossier de ce type
-rw-r--r-- 1 adm.dupont adm.dupont 70 14 nov.  10:41 /home/adm.dupont/tp-m04c02/cron-site.log
/bin/sh: 1: par_site.sh: not found
/bin/sh: 1: par_site.sh: not found</pre>
<p>Expliquez les deux pannes : la première ligne est coupée au premier <code>%</code> (la commande devient invalide et sa sortie d'erreur, non redirigée, est perdue, d'où l'absence de fichier) ; la seconde ne trouve pas le script, ni par le <code>PATH</code> réduit, ni dans le répertoire courant, qui est le répertoire personnel. Corrigez-les :</p>
<pre><code class="lang-bash">* * * * * echo "Passage de $(date +&#92;%H:&#92;%M)" &gt;&gt; /home/adm.dupont/tp-m04c02/cron-test.log 2&gt;&amp;1
* * * * * /home/adm.dupont/tp-m04c02/par_site.sh Lyon /home/adm.dupont/tp-m04c02/comptes.csv &gt;&gt; /home/adm.dupont/tp-m04c02/cron-site.log 2&gt;&amp;1</code></pre>
<p>Vérifiez après deux minutes que les deux journaux s'allongent normalement. Notez que <code>par_site.sh</code> reçoit maintenant aussi le chemin absolu du fichier de données : sous cron, le nom seul <code>comptes.csv</code> serait cherché dans le répertoire personnel.</p>` },
      { titre: "Sauvegarder et nettoyer les crontabs", html: `
<pre><code class="lang-bash">crontab -l &gt; ~/tp-m04c02/crontab-adm.dupont.sauvegarde
sudo crontab -l &gt; ~/tp-m04c02/crontab-root.sauvegarde
crontab -e          # supprimez les deux lignes de test, enregistrez
crontab -l
sudo crontab -l     # seule la ligne */15 de verif_disque.sh doit subsister</code></pre>
<p>N'utilisez pas <code>crontab -r</code> : il efface toute la table sans confirmation. Si cela vous arrive, la sauvegarde se restaure avec <code>crontab ~/tp-m04c02/crontab-adm.dupont.sauvegarde</code>.</p>` }
    ],
    verification: [
      "bonjour.sh s'exécute avec ./bonjour.sh et ne modifie ni le répertoire courant ni les variables du shell appelant",
      "arguments.sh affiche 3 arguments, dont « bon de livraison.pdf » intact, pour la seconde commande",
      "par_site.sh affiche 5 comptes actifs pour Lyon et 2 pour Grenoble, et renvoie le code 2 sans argument",
      "verif_disque.sh renvoie les codes 0, 1, 2 et 2 dans les quatre situations testées et écrit ses lignes dans /var/log/verif_disque.log",
      "journalctl -u cron montre les lancements de verif_disque.sh, et la tâche */15 subsiste seule dans la crontab de root à la fin du TP",
      "Les deux tâches cron défaillantes ont été expliquées puis corrigées, et leurs journaux s'allongent après correction"
    ],
    pourAllerPlusLoin: `
<p>Installez <code>shellcheck</code> (<code>sudo apt install shellcheck</code>) et analysez vos scripts du TP ainsi que la version fautive de <code>compte_exports.sh</code> de l'exercice 3 : comparez les avertissements (SC2045, SC2086, SC2065) avec les défauts que vous aviez relevés à la main. Puis complétez <code>verif_disque.sh</code> d'un second argument facultatif, une liste de points de montage à ignorer, traité avec <code>case</code>. Le chapitre m04-c05 montrera comment remplacer la ligne crontab par un timer systemd, qui journalise automatiquement et rattrape les exécutions manquées.</p>`
  }
});

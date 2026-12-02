COURSE.registerExos({
  id: "m04-c01",
  exercices: [
    {
      titre: "Prédire l'affichage : variables, guillemets et export",
      niveau: 1,
      enonce: `
<p>Sur SRV-LNX01, l'administrateur tape les lignes suivantes, dans cet ordre, dans un terminal neuf. Pour chaque commande <code>echo</code> et <code>bash -c</code> (lignes 3 à 10), écrivez <strong>exactement</strong> ce qui s'affiche, puis justifiez.</p>
<pre><code class="lang-bash">SERVICE=Exploitation
SITE="Grenoble"
echo 'Service : $SERVICE'
echo "Service : $SERVICE ($SITE)"
echo "Fichier : $SERVICE_2026.csv"
echo "Fichier : $&#123;SERVICE}_2026.csv"
echo "Longueur : $&#123;#SITE}"
echo "Calcul : $(( 7 / 2 ))"
bash -c 'echo "Enfant : [$SITE]"'
export SITE
bash -c 'echo "Enfant : [$SITE]"'</code></pre>
<p>Question complémentaire : un collègue a tapé <code>SERVICE = Exploitation</code>. Quel message obtient-il et pourquoi ?</p>`,
      correction: `
<pre class="terminal">Service : $SERVICE
Service : Exploitation (Grenoble)
Fichier : .csv
Fichier : Exploitation_2026.csv
Longueur : 8
Calcul : 3
Enfant : []
Enfant : [Grenoble]</pre>
<ul>
  <li><strong>Ligne 3</strong> : entre guillemets simples, tout est littéral ; <code>$SERVICE</code> n'est pas remplacé.</li>
  <li><strong>Ligne 4</strong> : entre guillemets doubles, les variables sont remplacées. Les parenthèses sont du texte ordinaire à l'intérieur des guillemets.</li>
  <li><strong>Ligne 5</strong> : c'est le piège de l'exercice. Le tiret bas peut faire partie d'un nom de variable : Bash lit la variable <code>SERVICE_2026</code>, qui n'existe pas et vaut donc une chaîne vide. Il ne reste que <code>.csv</code>. Aucun message d'erreur n'avertit l'administrateur, ce qui rend l'erreur sournoise dans un nom de fichier.</li>
  <li><strong>Ligne 6</strong> : les accolades délimitent le nom de la variable ; c'est la correction de la ligne 5.</li>
  <li><strong>Ligne 7</strong> : <code>$&#123;#SITE}</code> donne la longueur de la valeur ; « Grenoble » compte 8 caractères.</li>
  <li><strong>Ligne 8</strong> : <code>$(( ))</code> calcule en nombres entiers ; la partie décimale est tronquée : 7 / 2 vaut 3, et non 3,5.</li>
  <li><strong>Ligne 9</strong> : <code>SITE</code> est encore une variable locale au shell courant. Le processus enfant lancé par <code>bash -c</code> ne la voit pas : les crochets encadrent une chaîne vide. Notez les guillemets simples autour de la commande de <code>bash -c</code> : c'est le shell <em>enfant</em> qui remplace <code>$SITE</code>, pas le shell courant.</li>
  <li><strong>Ligne 11</strong> : après <code>export</code>, la variable est transmise aux processus enfants.</li>
</ul>
<p><strong>Question complémentaire</strong> : <code>SERVICE = Exploitation</code> produit <code>-bash: SERVICE : commande introuvable</code>. Avec des espaces, Bash comprend « lancer la commande <code>SERVICE</code> avec les arguments <code>=</code> et <code>Exploitation</code> ». L'affectation s'écrit toujours sans espace autour du signe égal.</p>
<p><strong>Erreurs fréquentes</strong> : croire que les guillemets simples et doubles sont interchangeables ; oublier que <code>$&#123;NOM}</code> est indispensable dès que le nom est suivi d'une lettre, d'un chiffre ou d'un tiret bas ; penser qu'une variable créée dans le terminal est visible des programmes lancés sans <code>export</code>.</p>`
    },
    {
      titre: "Où vont les flux ? Redirections et fichiers écrasés",
      niveau: 1,
      enonce: `
<p>L'utilisateur <code>adm.dupont</code> (sans <code>sudo</code>) exécute les commandes ci-dessous dans son répertoire personnel. La commande <code>find /etc</code> produit des résultats (fichiers trouvés) <strong>et</strong> des erreurs (répertoires illisibles, comme <code>/etc/ssl/private</code>). Le fichier <code>clients.txt</code> contient 120 lignes au départ.</p>
<table>
  <thead><tr><th>N°</th><th>Commande</th></tr></thead>
  <tbody>
    <tr><td>1</td><td><code>find /etc -name "*.conf" &gt; trouves.txt</code></td></tr>
    <tr><td>2</td><td><code>find /etc -name "*.conf" &gt; trouves.txt 2&gt; refus.txt</code></td></tr>
    <tr><td>3</td><td><code>find /etc -name "*.conf" &gt; tout.txt 2&gt;&amp;1</code></td></tr>
    <tr><td>4</td><td><code>find /etc -name "*.conf" 2&gt;&amp;1 &gt; tout.txt</code></td></tr>
    <tr><td>5</td><td><code>find /etc -name "*.conf" 2&gt;/dev/null | wc -l</code></td></tr>
    <tr><td>6</td><td><code>date &gt;&gt; journal.txt</code> (exécutée trois fois)</td></tr>
    <tr><td>7</td><td><code>sort clients.txt &gt; clients.txt</code></td></tr>
  </tbody>
</table>
<p>Pour chaque commande, indiquez : ce qui s'affiche à l'écran, ce que contient chaque fichier mentionné après exécution.</p>`,
      correction: `
<table>
  <thead><tr><th>N°</th><th>Écran</th><th>Fichier(s)</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>Les messages d'erreur « Permission non accordée »</td><td><code>trouves.txt</code> : la liste des fichiers trouvés (stdout), l'ancien contenu étant écrasé</td></tr>
    <tr><td>2</td><td>Rien</td><td><code>trouves.txt</code> : les résultats ; <code>refus.txt</code> : les erreurs</td></tr>
    <tr><td>3</td><td>Rien</td><td><code>tout.txt</code> : résultats et erreurs mélangés</td></tr>
    <tr><td>4</td><td>Les erreurs</td><td><code>tout.txt</code> : les résultats seulement</td></tr>
    <tr><td>5</td><td>Un nombre : le nombre de fichiers <code>.conf</code> trouvés</td><td>Aucun fichier créé ; les erreurs sont absorbées par <code>/dev/null</code></td></tr>
    <tr><td>6</td><td>Rien</td><td><code>journal.txt</code> : trois lignes de date, ajoutées l'une après l'autre</td></tr>
    <tr><td>7</td><td>Rien</td><td><code>clients.txt</code> : <strong>vide</strong> ; les 120 lignes sont perdues</td></tr>
  </tbody>
</table>
<ul>
  <li><strong>Commande 4</strong> : les redirections sont traitées de gauche à droite. <code>2&gt;&amp;1</code> envoie la sortie 2 là où pointe la sortie 1 <em>à cet instant</em>, c'est-à-dire l'écran ; ensuite seulement, la sortie 1 est dirigée vers <code>tout.txt</code>. Retenez la forme <code>&gt; fichier 2&gt;&amp;1</code>, dans cet ordre.</li>
  <li><strong>Commande 5</strong> : le pipe ne transmet que la sortie standard ; les erreurs, déjà jetées dans <code>/dev/null</code>, ne faussent pas le comptage.</li>
  <li><strong>Commande 7</strong> : le shell ouvre <code>clients.txt</code> en écriture, donc le <strong>vide</strong>, avant de lancer <code>sort</code>, qui lit alors un fichier vide. Les solutions : <code>sort -o clients.txt clients.txt</code> (l'option <code>-o</code> de <code>sort</code> gère ce cas), ou <code>sort clients.txt &gt; clients.tmp &amp;&amp; mv clients.tmp clients.txt</code>.</li>
</ul>
<p><strong>Erreurs fréquentes</strong> : penser que <code>&gt;</code> ajoute (c'est <code>&gt;&gt;</code>) ; croire que les erreurs passent dans un pipe ; inverser l'ordre de <code>2&gt;&amp;1</code>. Sur un fichier de configuration, ces confusions détruisent des données : faites une copie avant toute redirection vers un fichier existant.</p>`
    },
    {
      titre: "Interroger l'export des comptes avec des pipelines",
      niveau: 2,
      enonce: `
<p>Le service des ressources humaines de Transports Durand a déposé sur SRV-LNX01 l'export <code>comptes.csv</code> suivant (séparateur point-virgule, fins de ligne Linux) :</p>
<pre class="terminal">login;nom;service;site;actif
j.martin;Martin;Comptabilité;Lyon;oui
s.bernard;Bernard;Exploitation;Grenoble;oui
l.petit;Petit;Commercial;Lyon;non
adm.dupont;Dupont;Informatique;Lyon;oui
m.roux;Roux;Exploitation;Lyon;oui
c.garnier;Garnier;Exploitation;Grenoble;oui
a.faure;Faure;Commercial;Grenoble;non
p.morel;Morel;Direction;Lyon;oui
n.girard;Girard;Comptabilité;Lyon;oui
t.andre;Andre;Exploitation;Grenoble;non</pre>
<p>Écrivez <strong>une seule ligne de commande</strong> pour chacune des demandes suivantes, et indiquez le résultat attendu :</p>
<ol>
  <li>Le nombre de comptes <strong>actifs</strong> du site de <strong>Lyon</strong>.</li>
  <li>La liste triée, sans doublon, des services (sans la ligne d'en-tête).</li>
  <li>Le nombre de comptes par site, du site le plus peuplé au moins peuplé.</li>
  <li>Les logins des comptes inactifs, en majuscules (pour un courrier à la direction).</li>
  <li>Avec <code>awk</code>, les logins des comptes actifs du service Exploitation.</li>
</ol>`,
      correction: `
<pre><code class="lang-bash"># 1. Comptes actifs de Lyon
grep -c ";Lyon;oui$" comptes.csv

# 2. Services distincts, triés
grep -v "^login" comptes.csv | cut -d ';' -f 3 | sort -u

# 3. Nombre de comptes par site, du plus grand au plus petit
grep -v "^login" comptes.csv | cut -d ';' -f 4 | sort | uniq -c | sort -rn

# 4. Logins inactifs en majuscules
grep ";non$" comptes.csv | cut -d ';' -f 1 | tr 'a-z' 'A-Z'

# 5. Logins actifs de l'Exploitation
awk -F ';' '$3 == "Exploitation" &amp;&amp; $5 == "oui" { print $1 }' comptes.csv</code></pre>
<pre class="terminal">5
Commercial
Comptabilité
Direction
Exploitation
Informatique
      6 Lyon
      4 Grenoble
L.PETIT
A.FAURE
T.ANDRE
s.bernard
m.roux
c.garnier</pre>
<ul>
  <li><strong>1.</strong> Le motif <code>;Lyon;oui$</code> combine deux colonnes voisines et l'ancre de fin de ligne <code>$</code>. Chercher seulement <code>Lyon</code> compterait aussi les comptes inactifs ; chercher seulement <code>oui</code> pourrait trouver un nom qui contient « oui » (un collaborateur nommé Bouillon, par exemple). <code>-c</code> compte les lignes au lieu de les afficher. Les guillemets protègent le <code>;</code>, que le shell interpréterait sinon comme un séparateur de commandes.</li>
  <li><strong>2.</strong> <code>grep -v "^login"</code> retire l'en-tête : sans lui, le mot « service » apparaîtrait dans la liste. <code>sort -u</code> trie et supprime les doublons en une seule commande (équivalent de <code>sort | uniq</code>).</li>
  <li><strong>3.</strong> Le motif <code>sort | uniq -c | sort -rn</code> : le premier tri regroupe les valeurs identiques, car <code>uniq</code> ne fusionne que les lignes <strong>consécutives</strong> ; <code>-c</code> préfixe chaque valeur par son nombre ; le dernier tri, numérique (<code>-n</code>) et inversé (<code>-r</code>), place les plus grands nombres en tête.</li>
  <li><strong>4.</strong> <code>tr</code> ne lit que son entrée standard : il est donc naturellement placé dans un pipe. Attention, <code>tr 'a-z' 'A-Z'</code> ne convertit pas les lettres accentuées ; ici, les logins n'en contiennent pas.</li>
  <li><strong>5.</strong> Dans <code>awk</code>, <code>&amp;&amp;</code> combine deux conditions, comme en Bash. Les guillemets simples autour du programme <code>awk</code> sont indispensables : entre guillemets doubles, le shell remplacerait <code>$3</code> et <code>$5</code> (paramètres du shell, vides ici) avant même que <code>awk</code> ne les voie.</li>
</ul>
<p><strong>Erreurs fréquentes</strong> : oublier l'en-tête dans les comptages ; utiliser <code>uniq -c</code> sans trier avant, ce qui donne plusieurs lignes « Lyon » ; écrire <code>cut -d ; -f 3</code> sans guillemets autour du point-virgule (le shell coupe la commande en deux) ; mettre le programme <code>awk</code> entre guillemets doubles.</p>`
    },
    {
      titre: "Lire un historique de commandes et trouver les erreurs",
      niveau: 2,
      enonce: `
<p>Un technicien junior a passé la matinée sur SRV-LNX01. Voici un extrait de son terminal. Il vous appelle : « plus rien ne marche, et le fichier des comptes a disparu ».</p>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ SEUIL = 80
-bash: SEUIL : commande introuvable
adm.dupont@SRV-LNX01:~$ FICHIER=rapport disque.txt
-bash: disque.txt : commande introuvable
adm.dupont@SRV-LNX01:~$ sudo echo "10.10.10.40 SRV-SUP01" &gt;&gt; /etc/hosts
-bash: /etc/hosts: Permission non accordée
adm.dupont@SRV-LNX01:~$ apt list --upgradable 2&gt;&amp;1 &gt; maj.txt

WARNING: apt does not have a stable CLI interface. Use with caution in scripts.

adm.dupont@SRV-LNX01:~$ grep "Failed password" /var/log/auth.log
grep: /var/log/auth.log: Aucun fichier ou dossier de ce type
adm.dupont@SRV-LNX01:~$ sort -t ';' -k 3 comptes.csv &gt; comptes.csv
adm.dupont@SRV-LNX01:~$ wc -l comptes.csv
0 comptes.csv
adm.dupont@SRV-LNX01:~$ cd /srv/exports ; rm -f *.csv
-bash: cd: /srv/exports: Aucun fichier ou dossier de ce type</pre>
<p>Pour chacune des sept commandes : expliquez ce qui s'est réellement passé, puis écrivez la commande correcte. Pour la dernière, précisez quelles conséquences elle a eues.</p>`,
      correction: `
<ol>
  <li><strong><code>SEUIL = 80</code></strong> : les espaces transforment l'affectation en appel d'une commande <code>SEUIL</code>. Correction : <code>SEUIL=80</code>.</li>
  <li><strong><code>FICHIER=rapport disque.txt</code></strong> : sans guillemets, la ligne est découpée à l'espace. Bash comprend « lancer la commande <code>disque.txt</code> avec la variable <code>FICHIER=rapport</code> dans son environnement » ; la commande n'existe pas. Correction : <code>FICHIER="rapport disque.txt"</code>, puis toujours <code>"$FICHIER"</code> entre guillemets à l'usage.</li>
  <li><strong><code>sudo echo ... &gt;&gt; /etc/hosts</code></strong> : la redirection est réalisée par le shell de l'utilisateur, non privilégié, avant même le lancement de <code>sudo</code> ; seul <code>echo</code> reçoit les droits de root. Correction : <code>echo "10.10.10.40 SRV-SUP01" | sudo tee -a /etc/hosts</code>. L'option <code>-a</code> est vitale : sans elle, <code>tee</code> écraserait tout le fichier <code>/etc/hosts</code>.</li>
  <li><strong><code>apt list --upgradable 2&gt;&amp;1 &gt; maj.txt</code></strong> : l'avertissement d'<code>apt</code>, écrit sur la sortie d'erreur, apparaît à l'écran alors que le technicien voulait tout capturer. L'ordre des redirections est inversé : au moment où <code>2&gt;&amp;1</code> est traité, la sortie 1 pointe encore vers l'écran. Correction : <code>apt list --upgradable &gt; maj.txt 2&gt;&amp;1</code>.</li>
  <li><strong><code>grep ... /var/log/auth.log</code></strong> : sous Debian 12 et 13, rsyslog n'est plus installé par défaut et ce fichier n'existe pas ; les messages du service SSH sont dans le journal de systemd. Correction : <code>sudo journalctl -u ssh --since today | grep "Failed password"</code>.</li>
  <li><strong><code>sort ... comptes.csv &gt; comptes.csv</code></strong> : le shell a tronqué <code>comptes.csv</code> avant que <code>sort</code> ne le lise. Le fichier est vide (<code>wc -l</code> le confirme). Correction : <code>sort -t ';' -k 3 -o comptes.csv comptes.csv</code>, ou un fichier temporaire. Le contenu doit être récupéré depuis une sauvegarde ou redemandé aux ressources humaines.</li>
  <li><strong><code>cd /srv/exports ; rm -f *.csv</code></strong> : le répertoire n'existe pas, <code>cd</code> échoue, mais le point-virgule enchaîne sans condition. <code>rm -f *.csv</code> s'est exécuté dans le répertoire courant, c'est-à-dire <code>/home/adm.dupont</code> : <strong>tous les fichiers CSV du répertoire personnel ont été supprimés</strong>, y compris le <code>comptes.csv</code> vidé à l'étape précédente. C'est la « disparition » signalée. Correction : <code>cd /srv/exports &amp;&amp; rm -f ./*.csv</code> ; ainsi <code>rm</code> ne s'exécute que si <code>cd</code> a réussi.</li>
</ol>
<p><strong>Méthode à retenir</strong> : lisez chaque message d'erreur jusqu'au bout, il nomme presque toujours la cause (« commande introuvable » désigne le premier mot que Bash a pris pour une commande). Et avant toute commande destructrice, vérifiez avec <code>pwd</code> où vous êtes, ou conditionnez-la avec <code>&amp;&amp;</code>.</p>
<p><strong>Erreurs fréquentes dans la correction</strong> : proposer <code>sudo echo ... | tee -a /etc/hosts</code> (c'est <code>tee</code> qui doit être privilégié, pas <code>echo</code>) ; oublier <code>-a</code> ; corriger la dernière ligne avec <code>||</code> au lieu de <code>&amp;&amp;</code>.</p>`
    },
    {
      titre: "Écrire un rapport des échecs de connexion SSH",
      niveau: 3,
      enonce: `
<p>Le responsable informatique de Transports Durand veut chaque matin un petit rapport des tentatives de connexion SSH sur SRV-LNX01. En attendant l'automatisation (chapitre m04-c02), l'administrateur a exporté les messages du service SSH de la nuit dans <code>echecs-ssh.txt</code> avec <code>sudo journalctl -u ssh --since yesterday &gt; echecs-ssh.txt</code>. Sous Debian 13, le processus qui journalise s'appelle <code>sshd-session</code>. Extrait du fichier :</p>
<pre class="terminal">nov. 14 02:11:07 SRV-LNX01 sshd-session[20311]: Failed password for invalid user admin from 203.0.113.45 port 51022 ssh2
nov. 14 02:11:09 SRV-LNX01 sshd-session[20311]: Failed password for invalid user admin from 203.0.113.45 port 51022 ssh2
nov. 14 02:11:12 SRV-LNX01 sshd-session[20315]: Failed password for root from 203.0.113.45 port 51040 ssh2
nov. 14 02:40:55 SRV-LNX01 sshd-session[20402]: Failed password for invalid user oracle from 198.51.100.23 port 40122 ssh2
nov. 14 02:40:58 SRV-LNX01 sshd-session[20402]: Failed password for invalid user test from 198.51.100.23 port 40122 ssh2
nov. 14 03:02:31 SRV-LNX01 sshd-session[20517]: Failed password for root from 203.0.113.45 port 52310 ssh2
nov. 14 07:58:02 SRV-LNX01 sshd-session[21004]: Failed password for j.martin from 10.10.20.117 port 50433 ssh2
nov. 14 07:58:10 SRV-LNX01 sshd-session[21004]: Accepted password for j.martin from 10.10.20.117 port 50433 ssh2
nov. 14 08:05:44 SRV-LNX01 sshd-session[21088]: Accepted publickey for adm.dupont from 10.10.99.12 port 61220 ssh2: ED25519 SHA256:k3Xb
nov. 14 08:31:19 SRV-LNX01 sshd-session[21140]: Failed password for root from 203.0.113.45 port 53001 ssh2</pre>
<p>Écrivez la suite de commandes, enregistrée dans un fichier <code>rapport_ssh.sh</code> et lancée avec <code>bash rapport_ssh.sh</code>, qui produit un fichier <code>rapport-ssh-AAAA-MM-JJ.txt</code> (date du jour) contenant :</p>
<ol>
  <li>un titre avec le nom de la machine, la date et l'heure ;</li>
  <li>le nombre de tentatives échouées et le nombre de connexions acceptées ;</li>
  <li>les cinq adresses IP à l'origine du plus grand nombre d'échecs, avec leur nombre ;</li>
  <li>les comptes visés par les échecs, avec leur nombre (que le compte existe ou non) ;</li>
  <li>le nombre de tentatives sur des comptes inexistants.</li>
</ol>
<p>Le fichier doit ensuite s'afficher, suivi du message « Rapport enregistré dans ... » si l'affichage a réussi. Contraintes : n'utilisez que les outils du chapitre (variables, substitution de commande, redirections, pipes, filtres, <code>&amp;&amp;</code> et <code>||</code>) ; les noms de fichiers sont dans des variables entourées de guillemets.</p>`,
      correction: `
<pre><code class="lang-bash"># rapport_ssh.sh : rapport des connexions SSH à partir d'un export du journal
journal="echecs-ssh.txt"
rapport="rapport-ssh-$(date +%Y-%m-%d).txt"

echo "Rapport SSH de $(hostname) - $(date '+%d/%m/%Y %H:%M')" &gt; "$rapport"
echo "Tentatives échouées : $(grep -c 'Failed password' "$journal")" &gt;&gt; "$rapport"
echo "Connexions acceptées : $(grep -c 'Accepted' "$journal")" &gt;&gt; "$rapport"
echo "--- Adresses à l'origine des échecs ---" &gt;&gt; "$rapport"
grep 'Failed password' "$journal" | grep -oE 'from [0-9.]+' | cut -d ' ' -f 2 &#92;
    | sort | uniq -c | sort -rn | head -n 5 &gt;&gt; "$rapport"
echo "--- Comptes visés ---" &gt;&gt; "$rapport"
grep -oE 'Failed password for (invalid user )?[^ ]+' "$journal" | awk '{ print $NF }' &#92;
    | sort | uniq -c | sort -rn &gt;&gt; "$rapport"
echo "--- Comptes inexistants visés : $(grep -c 'invalid user' "$journal") tentative(s) ---" &gt;&gt; "$rapport"
cat "$rapport" &amp;&amp; echo "Rapport enregistré dans $rapport" || echo "Échec de l'écriture du rapport" &gt;&amp;2</code></pre>
<p>Résultat obtenu sur l'extrait fourni :</p>
<pre class="terminal">Rapport SSH de SRV-LNX01 - 14/11/2026 08:40
Tentatives échouées : 8
Connexions acceptées : 2
--- Adresses à l'origine des échecs ---
      5 203.0.113.45
      2 198.51.100.23
      1 10.10.20.117
--- Comptes visés ---
      3 root
      2 admin
      1 test
      1 oracle
      1 j.martin
--- Comptes inexistants visés : 4 tentative(s) ---
Rapport enregistré dans rapport-ssh-2026-11-14.txt</pre>
<p><strong>Points clés, ligne à ligne :</strong></p>
<ul>
  <li><strong>Les variables <code>journal</code> et <code>rapport</code></strong> évitent de répéter les noms de fichiers ; changer de journal ne demande qu'une modification. Le nom du rapport intègre la date au format <code>%Y-%m-%d</code>, qui se trie dans l'ordre chronologique.</li>
  <li><strong>Le premier <code>echo</code> utilise <code>&gt;</code></strong> : il crée ou réinitialise le rapport. Toutes les lignes suivantes utilisent <code>&gt;&gt;</code> pour ajouter. Un seul <code>&gt;</code> de trop au milieu effacerait tout ce qui précède.</li>
  <li><strong><code>$(grep -c ...)</code></strong> insère un comptage au milieu d'une phrase. Les guillemets simples autour du motif peuvent coexister avec les guillemets doubles de la phrase : la substitution de commande forme un contexte à part.</li>
  <li><strong>L'extraction des adresses</strong> : <code>grep -oE 'from [0-9.]+'</code> ne garde que le fragment « from 203.0.113.45 », puis <code>cut -d ' ' -f 2</code> ne garde que l'adresse. On filtre d'abord sur « Failed password » pour ne pas compter les connexions acceptées.</li>
  <li><strong>Les comptes visés</strong> : le motif étendu <code>(invalid user )?</code> rend ce fragment facultatif ; il couvre ainsi « Failed password for root » comme « Failed password for invalid user admin ». <code>awk '{ print $NF }'</code> affiche le dernier champ (<code>NF</code> est le nombre de champs), c'est-à-dire le nom du compte dans les deux cas.</li>
  <li><strong>La barre oblique inverse en fin de ligne</strong> prolonge la commande sur la ligne suivante ; aucun caractère ne doit la suivre.</li>
  <li><strong>La dernière ligne</strong> utilise <code>&amp;&amp;</code> et <code>||</code>. Le cas « <code>a &amp;&amp; b || c</code> » n'est pas un vrai si-alors-sinon, mais avec un simple <code>echo</code> en position <code>b</code>, le risque est négligeable. Le message d'échec est envoyé sur la sortie d'erreur (<code>&gt;&amp;2</code>).</li>
</ul>
<p><strong>Analyse du résultat</strong> : deux adresses externes concentrent 7 des 8 échecs et visent <code>root</code> et des comptes génériques (<code>admin</code>, <code>oracle</code>, <code>test</code>) : c'est une attaque par dictionnaire classique. L'échec de <code>j.martin</code> depuis le VLAN utilisateurs, suivi d'une connexion réussie, est une simple faute de frappe. Mesures : restreindre SSH au VLAN d'administration sur le pare-feu, interdire la connexion directe de root et généraliser les clés (voir m03-c06).</p>
<p><strong>Erreurs fréquentes</strong> : utiliser <code>&gt;</code> à chaque ligne ; compter avec <code>grep -c root</code>, qui compterait aussi une ligne « Accepted » de root ; écrire <code>grep -o "from [0-9.]+"</code> sans <code>-E</code> (le <code>+</code> n'est alors pas interprété comme « une ou plusieurs fois ») ; oublier les guillemets autour de <code>"$rapport"</code>.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Quelle ligne crée correctement une variable IP contenant 10.10.10.30 ?", choix: ["IP = 10.10.10.30", "$IP=10.10.10.30", "IP=10.10.10.30", "set IP 10.10.10.30"], bonne: 2, explication: "L'affectation s'écrit sans espace autour du signe égal et sans $ devant le nom. Avec des espaces, Bash cherche une commande nommée IP ; avec $IP=, il remplace d'abord $IP (vide) et tente d'exécuter =10.10.10.30 ; set sert à régler les options du shell et à redéfinir les paramètres positionnels, pas à créer une variable nommée." },
      { q: "Avec SITE=Lyon, que produit la commande : echo 'Site : $SITE' ?", choix: ["Site : $SITE", "Site : Lyon", "Site :", "Une erreur de syntaxe"], bonne: 0, explication: "Entre guillemets simples, tout est littéral : la variable n'est pas remplacée. Il faudrait des guillemets doubles pour obtenir « Site : Lyon ». Aucune erreur n'est produite, et la ligne n'est pas vide puisque le texte est affiché tel quel." },
      { q: "Un collègue a tapé PATH=/opt/durand/bin dans son terminal. Depuis, ls, grep et nano sont « introuvables ». Que s'est-il passé et que lui conseillez-vous ?", choix: ["Les programmes ont été supprimés ; il faut les réinstaller avec apt", "Il a remplacé tout le contenu de PATH ; il suffit de rouvrir une session, puis d'écrire export PATH=\"$PATH:/opt/durand/bin\"", "Le répertoire /opt/durand/bin contient des virus qui masquent les commandes", "Il faut redémarrer le serveur pour reconstruire le cache des commandes"], bonne: 1, explication: "L'affectation a écrasé PATH : Bash ne cherche plus les commandes que dans /opt/durand/bin. La modification ne concerne que la session courante ; une nouvelle session retrouve le PATH normal. Pour ajouter un répertoire, on complète la variable avec \"$PATH:...\". Rien n'a été supprimé et aucun redémarrage n'est nécessaire." },
      { q: "Que fait la commande : ls -l /srv /inexistant > liste.txt 2>&1 ?", choix: ["Elle affiche les erreurs à l'écran et écrit les résultats dans liste.txt", "Elle écrit les erreurs dans un fichier nommé 1", "Elle ajoute les résultats à la fin de liste.txt", "Elle écrit les résultats et les erreurs dans liste.txt, en écrasant son contenu"], bonne: 3, explication: "> liste.txt dirige la sortie standard vers le fichier (en l'écrasant), puis 2>&1 envoie la sortie d'erreur au même endroit. Les erreurs ne restent à l'écran qu'avec l'ordre inverse (2>&1 > liste.txt). Le & de 2>&1 indique un descripteur, pas un fichier nommé 1, et l'ajout s'écrit >>." },
      { q: "Un technicien tape sudo echo \"10.10.10.20 SRV-FIC01\" >> /etc/hosts et obtient « Permission non accordée ». Pourquoi ?", choix: ["Le fichier /etc/hosts est verrouillé par le service DNS", "Il faut écrire sudo devant >>", "La redirection est réalisée par son propre shell, non privilégié ; il faut écrire echo \"...\" | sudo tee -a /etc/hosts", "Son compte n'est pas autorisé à utiliser sudo"], bonne: 2, explication: "Le shell ouvre /etc/hosts pour la redirection avant de lancer sudo, avec les droits de l'utilisateur. Seul echo est exécuté en root. La forme correcte confie l'écriture à tee, lancé avec sudo, et -a évite d'écraser le fichier. Si le compte n'avait pas droit à sudo, le message serait différent ; >> n'est pas une commande que sudo pourrait recevoir ; /etc/hosts n'est pas verrouillé." },
      { q: "Que contient clients.txt (120 lignes au départ) après : sort clients.txt > clients.txt ?", choix: ["Rien : le fichier est vide", "Les 120 lignes triées", "Les 120 lignes dans l'ordre d'origine", "240 lignes : l'original suivi de la version triée"], bonne: 0, explication: "Le shell traite la redirection > en premier : il ouvre clients.txt en écriture et le vide, puis lance sort, qui lit un fichier vide. Pour trier un fichier sur lui-même, on utilise sort -o clients.txt clients.txt ou un fichier temporaire. Le doublement n'arriverait qu'avec >> et encore pas de cette façon." },
      { q: "Pourquoi écrit-on presque toujours sort avant uniq -c ?", choix: ["Parce que uniq ne fonctionne que sur des nombres", "Parce que uniq ne fusionne que les lignes identiques consécutives", "Parce que uniq -c trie les lignes à l'envers", "Parce que sort supprime l'en-tête du fichier"], bonne: 1, explication: "uniq compare chaque ligne à la précédente : deux lignes « Lyon » séparées par une ligne « Grenoble » seraient comptées séparément. Le tri regroupe les valeurs identiques. uniq traite n'importe quel texte, ne trie rien et sort ne supprime aucune ligne." },
      { q: "Dans comptes.csv (login;nom;service;site;actif), quelle commande compte les comptes inactifs ?", choix: ["grep non comptes.csv | wc -c", "cut -d ';' -f 5 comptes.csv | uniq -c", "wc -l comptes.csv | grep non", "grep -c \";non$\" comptes.csv"], bonne: 3, explication: "grep -c compte les lignes qui correspondent, et le motif ;non$ cible exactement la dernière colonne. wc -c compte des caractères, pas des lignes ; uniq -c sans tri préalable donne plusieurs groupes « non » et compte aussi l'en-tête ; wc -l compte toutes les lignes avant que grep ne voie quoi que ce soit d'utile." },
      { q: "Que fait : awk -F ';' '$4 == \"Lyon\" { print $1 }' comptes.csv ?", choix: ["Elle remplace Lyon par le login dans la colonne 4", "Elle affiche les quatre premières colonnes des comptes de Lyon", "Elle affiche le login (1re colonne) des lignes dont la 4e colonne vaut Lyon", "Elle compte les comptes de Lyon"], bonne: 2, explication: "-F ';' fixe le séparateur, la condition $4 == \"Lyon\" sélectionne les lignes et l'action { print $1 } affiche le premier champ. awk ne modifie pas le fichier (sed s/// ferait une substitution) et ne compte rien sans un bloc END et une variable de total." },
      { q: "Une tâche nocturne exécute cd /srv/exports ; rm -f *.csv. Une nuit, /srv/exports n'est pas monté. Quelle écriture aurait évité tout dégât ?", choix: ["cd /srv/exports && rm -f ./*.csv", "cd /srv/exports || rm -f ./*.csv", "rm -f *.csv ; cd /srv/exports", "cd /srv/exports | rm -f *.csv"], bonne: 0, explication: "Avec &&, rm ne s'exécute que si cd a réussi (code 0). Avec ;, rm s'exécute quoi qu'il arrive, dans le répertoire courant. || ferait exactement l'inverse de ce qu'on veut (rm seulement si cd échoue) ; inverser l'ordre supprime avant même de changer de répertoire ; le pipe lance les deux commandes en parallèle, rm compris." },
      { q: "Une commande renvoie le code de retour 127. Que signifie-t-il ?", choix: ["Succès avec avertissements", "Commande introuvable (absente ou hors du PATH)", "Permission refusée sur le fichier", "Commande interrompue par Ctrl+C"], bonne: 1, explication: "127 signale une commande introuvable. Le succès vaut toujours 0, sans nuance ; un fichier trouvé mais non exécutable donne 126 ; une interruption par Ctrl+C donne 130 (128 + 2, le numéro du signal)." },
      { q: "Que vaut $? juste après : grep motif fichier-absent | sort ?", choix: ["2, le code d'erreur de grep", "1, car aucune ligne n'a été trouvée", "127, car le fichier est introuvable", "0, le code de sort, dernière commande du pipeline"], bonne: 3, explication: "Par défaut, le code de retour d'un pipeline est celui de sa dernière commande ; sort a réussi, même sur une entrée vide. Le code 2 de grep reste visible dans le tableau PIPESTATUS, et set -o pipefail ferait échouer le pipeline. 127 concerne une commande introuvable, pas un fichier." },
      { q: "Les ressources humaines envoient un comptes.csv préparé sous Windows. grep -c \";oui$\" comptes.csv renvoie 0 alors que des comptes actifs sont visibles avec cat. Quelle est la cause la plus probable ?", choix: ["Le fichier est en majuscules", "grep ne lit pas les fichiers CSV", "Chaque ligne se termine par un retour chariot invisible avant le saut de ligne ; tr -d '\\r' < comptes.csv > comptes-unix.csv le supprime", "Le séparateur ; doit être échappé en ;;"], bonne: 2, explication: "Sous Windows, une ligne se termine par un retour chariot suivi d'un saut de ligne. Le caractère invisible se trouve entre « oui » et la fin de ligne : le motif oui$ ne correspond plus. tr -d supprime ce caractère. cat affiche « oui » normalement, ce qui exclut la piste des majuscules ; grep lit tout fichier texte ; le point-virgule n'a rien de spécial dans un motif entre guillemets." },
      { q: "Quelle ligne enregistre la date du jour au format 2026-11-14 dans une variable ?", choix: ["AUJOURDHUI=date +%Y-%m-%d", "AUJOURDHUI=$(date +%Y-%m-%d)", "AUJOURDHUI=$((date +%Y-%m-%d))", "AUJOURDHUI='$(date +%Y-%m-%d)'"], bonne: 1, explication: "La substitution de commande $( ) exécute date et place sa sortie dans la variable. Sans elle, Bash tente de lancer +%Y-%m-%d avec AUJOURDHUI=date en environnement ; $(( )) est un calcul arithmétique et échoue ; entre guillemets simples, le texte $(date ...) est stocké tel quel, sans exécution." }
    ]
  },
  tp: {
    titre: "Exploiter le shell Bash sur SRV-LNX01 : variables, redirections et pipelines",
    duree: "2 h",
    objectif: "Manipuler variables, guillemets, redirections, pipes, filtres et codes de retour sur un serveur Debian 13, puis assembler un rapport d'état du serveur en une suite de commandes.",
    materiel: [
      "Une VM Debian 13 nommée SRV-LNX01 (2 Go de RAM, 20 Go de disque), installée sans interface graphique avec le serveur SSH (voir m03-c01)",
      "Un compte administrateur adm.dupont membre du groupe sudo",
      "Un client SSH sur l'hôte (Windows Terminal ou PowerShell : ssh adm.dupont@<adresse de la VM>) ou la console de l'hyperviseur",
      "Réseau interne LAB (adresse 10.10.10.30) ou réseau NAT de l'hyperviseur : seul le dernier test réseau change"
    ],
    etapes: [
      { titre: "Préparer le répertoire de travail et le fichier de données", html: `
<p>Connectez-vous à SRV-LNX01 avec <code>adm.dupont</code>, vérifiez que l'invite se termine par <code>$</code> (et non <code>#</code>), puis créez le répertoire du TP et le fichier <code>comptes.csv</code> à l'aide d'un document en ligne :</p>
<pre><code class="lang-bash">mkdir -p ~/tp-m04c01 &amp;&amp; cd ~/tp-m04c01
cat &lt;&lt;FIN &gt; comptes.csv
login;nom;service;site;actif
j.martin;Martin;Comptabilité;Lyon;oui
s.bernard;Bernard;Exploitation;Grenoble;oui
l.petit;Petit;Commercial;Lyon;non
adm.dupont;Dupont;Informatique;Lyon;oui
m.roux;Roux;Exploitation;Lyon;oui
c.garnier;Garnier;Exploitation;Grenoble;oui
a.faure;Faure;Commercial;Grenoble;non
p.morel;Morel;Direction;Lyon;oui
n.girard;Girard;Comptabilité;Lyon;oui
t.andre;Andre;Exploitation;Grenoble;non
FIN
wc -l comptes.csv
pwd</code></pre>
<pre class="terminal">11 comptes.csv
/home/adm.dupont/tp-m04c01</pre>
<p>Notez l'usage de <code>&amp;&amp;</code> sur la première ligne : <code>cd</code> n'est tenté que si la création du répertoire a réussi.</p>` },
      { titre: "Variables, export et PATH", html: `
<pre><code class="lang-bash">SERVEUR=$(hostname)
SITE=Lyon
echo "Serveur $SERVEUR, site $SITE, utilisateur $USER, répertoire $PWD"
bash -c 'echo "Enfant : [$SITE]"'
export SITE
bash -c 'echo "Enfant : [$SITE]"'
type cd ; type grep ; type useradd</code></pre>
<p>Observez où se trouve <code>useradd</code> : dans <code>/usr/sbin</code>. Selon la version de Debian et la configuration du compte, ce répertoire est absent du <code>PATH</code> d'un utilisateur ordinaire (la commande est alors « introuvable ») ou présent. Vérifiez-le :</p>
<pre><code class="lang-bash">echo "$PATH"
ls -l /usr/sbin/useradd</code></pre>
<p>Créez maintenant une commande personnelle en copiant un programme existant sous un autre nom, puis rendez-la accessible en complétant le <code>PATH</code> :</p>
<pre><code class="lang-bash">mkdir -p ~/outils
cp /usr/bin/date ~/outils/quelleheure
quelleheure                                # introuvable : ~/outils n'est pas dans le PATH
~/outils/quelleheure                       # fonctionne avec le chemin complet
export PATH="$PATH:$HOME/outils"
quelleheure                                # fonctionne désormais
type quelleheure</code></pre>
<pre class="terminal">-bash: quelleheure : commande introuvable
sam. 14 nov. 2026 09:05:12 CET
sam. 14 nov. 2026 09:05:20 CET
quelleheure est /home/adm.dupont/outils/quelleheure</pre>
<p>Fermez la session puis reconnectez-vous : <code>quelleheure</code> est de nouveau introuvable, car la modification n'était pas enregistrée dans <code>~/.bashrc</code>.</p>` },
      { titre: "Guillemets : le danger des variables non protégées", html: `
<p>Créez deux fichiers dont l'un porte un nom avec une espace, puis comparez les deux écritures. On utilise volontairement <code>ls</code>, inoffensif, à la place de <code>rm</code> :</p>
<pre><code class="lang-bash">cd ~/tp-m04c01
touch "rapport mensuel.txt" rapport
FICHIER="rapport mensuel.txt"
ls -l $FICHIER
ls -l "$FICHIER"
echo 'Fichier : $FICHIER' ; echo "Fichier : $FICHIER" ; echo "Prix : 15 &#92;$"</code></pre>
<pre class="terminal">ls: impossible d'accéder à 'mensuel.txt': Aucun fichier ou dossier de ce type
-rw-r--r-- 1 adm.dupont adm.dupont 0 14 nov.  09:12 rapport
-rw-r--r-- 1 adm.dupont adm.dupont 0 14 nov.  09:12 'rapport mensuel.txt'
Fichier : $FICHIER
Fichier : rapport mensuel.txt
Prix : 15 $</pre>
<p>Sans guillemets, <code>ls</code> a reçu deux arguments, <code>rapport</code> et <code>mensuel.txt</code>, et a affiché un fichier qui n'était pas visé. Avec <code>rm</code>, c'est le fichier <code>rapport</code> qui aurait été supprimé. Notez la règle dans votre compte rendu.</p>` },
      { titre: "Redirections : séparer résultats et erreurs", html: `
<pre><code class="lang-bash">find /etc -name "*.conf" &gt; trouves.txt 2&gt; refus.txt
wc -l trouves.txt refus.txt
cat refus.txt
find /etc -name "*.conf" 2&gt;&amp;1 &gt; tout1.txt        # les erreurs restent à l'écran
find /etc -name "*.conf" &gt; tout2.txt 2&gt;&amp;1        # rien à l'écran
wc -l tout1.txt tout2.txt
date &gt;&gt; journal.txt ; date &gt;&gt; journal.txt ; cat journal.txt</code></pre>
<pre class="terminal">  148 trouves.txt
    2 refus.txt
  150 total
find: '/etc/ssl/private': Permission non accordée
find: '/etc/polkit-1/rules.d': Permission non accordée</pre>
<p>Les nombres dépendent de votre installation. Vérifiez que <code>tout2.txt</code> contient exactement les lignes de <code>trouves.txt</code> plus celles de <code>refus.txt</code>, et <code>tout1.txt</code> seulement celles de <code>trouves.txt</code>. Démontrez enfin le piège du fichier tronqué sur une copie :</p>
<pre><code class="lang-bash">cp comptes.csv copie.csv
sort copie.csv &gt; copie.csv ; wc -l copie.csv       # 0 : copie vidée
cp comptes.csv copie.csv
sort -o copie.csv copie.csv ; wc -l copie.csv     # 11 : tri sur place correct</code></pre>` },
      { titre: "Filtres et pipelines sur comptes.csv", html: `
<p>Construisez chaque pipeline <strong>pas à pas</strong> : tapez la première commande, observez, ajoutez le filtre suivant avec la flèche haut.</p>
<pre><code class="lang-bash">grep -c ";oui$" comptes.csv                                     # comptes actifs
grep -v "^login" comptes.csv | cut -d ';' -f 3 | sort | uniq -c | sort -rn
awk -F ';' '$4 == "Grenoble" { print $1, $3 }' comptes.csv
sed 's/;/,/g' comptes.csv | head -n 3                            # conversion en CSV à virgules
tr 'a-z' 'A-Z' &lt; comptes.csv | grep EXPLOITATION | wc -l</code></pre>
<pre class="terminal">7
      4 Exploitation
      2 Comptabilité
      2 Commercial
      1 Informatique
      1 Direction
s.bernard Exploitation
c.garnier Exploitation
a.faure Commercial
t.andre Exploitation
login,nom,service,site,actif
j.martin,Martin,Comptabilité,Lyon,oui
s.bernard,Bernard,Exploitation,Grenoble,oui
4</pre>
<p>L'ordre des lignes à égalité (deux services à 2, deux à 1) peut varier légèrement selon la langue du système. Vérifiez avec <code>cat comptes.csv</code> que le fichier n'a pas été modifié par <code>sed</code> : sans <code>-i</code>, seul l'affichage change.</p>` },
      { titre: "Analyser le journal système avec un pipeline", html: `
<p>Identifiez les cinq programmes qui ont écrit le plus de messages dans le journal depuis ce matin. Le format <code>short-iso</code> place la date en première colonne, le nom de la machine en deuxième et le programme en troisième (sous la forme <code>systemd[1]:</code>) :</p>
<pre><code class="lang-bash">sudo journalctl --since today -o short-iso | head -n 3
sudo journalctl --since today -o short-iso | grep -v '^--' | awk '{ print $3 }' &#92;
    | cut -d '[' -f 1 | tr -d ':' | sort | uniq -c | sort -rn | head -n 5</code></pre>
<pre class="terminal">    412 kernel
    187 systemd
     36 sshd-session
     22 sudo
     12 cron</pre>
<p>Expliquez dans votre compte rendu le rôle de chaque commande du pipeline : <code>grep -v '^--'</code> écarte les lignes de séparation que <code>journalctl</code> insère entre deux démarrages, <code>cut -d '[' -f 1</code> retire le numéro de processus, <code>tr -d ':'</code> retire les deux-points. Puis comptez vos propres connexions SSH de la journée :</p>
<pre><code class="lang-bash">sudo journalctl -u ssh --since today | grep -c "Accepted"</code></pre>` },
      { titre: "Codes de retour, && et ||", html: `
<pre><code class="lang-bash">ls /etc/hosts ; echo "code : $?"
ls /etc/inexistant ; echo "code : $?"
commandebidon ; echo "code : $?"
grep -q "adm.dupont" comptes.csv &amp;&amp; echo "adm.dupont est dans l'export"
grep -q "x.inconnu" comptes.csv || echo "x.inconnu absent de l'export"
ping -c 1 -W 1 10.10.10.10 &gt; /dev/null &amp;&amp; echo "SRV-DC01 répond" || echo "SRV-DC01 injoignable"
grep motif fichier-absent | sort ; echo "pipeline : $? ; détail : $&#123;PIPESTATUS[*]}"</code></pre>
<pre class="terminal">/etc/hosts
code : 0
ls: impossible d'accéder à '/etc/inexistant': Aucun fichier ou dossier de ce type
code : 2
-bash: commandebidon : commande introuvable
code : 127
adm.dupont est dans l'export
x.inconnu absent de l'export
SRV-DC01 injoignable
grep: fichier-absent: Aucun fichier ou dossier de ce type
pipeline : 0 ; détail : 2 0</pre>
<p>Sur une VM isolée en NAT, SRV-DC01 est injoignable : remplacez l'adresse par celle de la passerelle de l'hyperviseur (affichée par <code>ip route</code>) pour observer le cas « répond ». La dernière ligne montre qu'un pipeline renvoie le code de sa dernière commande, alors que <code>grep</code> a échoué avec le code 2.</p>` },
      { titre: "Assembler un rapport d'état du serveur", html: `
<p>Écrivez la suite de commandes suivante, qui produit un rapport daté. Tapez-la ligne par ligne, puis vérifiez le contenu du fichier :</p>
<pre><code class="lang-bash">rapport="$HOME/tp-m04c01/etat-$(hostname)-$(date +%Y-%m-%d).txt"
echo "État de $(hostname) au $(date '+%d/%m/%Y %H:%M')" &gt; "$rapport"
echo "Noyau : $(uname -r)" &gt;&gt; "$rapport"
echo "En service depuis : $(uptime -p)" &gt;&gt; "$rapport"
echo "Occupation de / : $(df -h / | awk 'NR == 2 { print $5 }')" &gt;&gt; "$rapport"
echo "Comptes humains : $(awk -F ':' '$3 &gt;= 1000 &amp;&amp; $3 &lt; 65534 { print $1 }' /etc/passwd | wc -l)" &gt;&gt; "$rapport"
echo "Répertoires les plus lourds de /var :" &gt;&gt; "$rapport"
sudo du -sh /var/* 2&gt;/dev/null | sort -h | tail -n 3 &gt;&gt; "$rapport"
cat "$rapport"</code></pre>
<pre class="terminal">État de SRV-LNX01 au 14/11/2026 09:48
Noyau : 6.12.48+deb13-amd64
En service depuis : up 2 hours, 41 minutes
Occupation de / : 18%
Comptes humains : 1
Répertoires les plus lourds de /var :
48M	/var/log
212M	/var/cache
1,1G	/var/lib</pre>
<p>La version du noyau et les tailles dépendent de votre VM. La condition <code>$3 &lt; 65534</code> exclut le compte <code>nobody</code>, dont l'UID 65534 dépasse 1000 sans être un compte humain. Relancez la suite de commandes : le rapport est réécrit (et non complété) grâce au premier <code>&gt;</code>.</p>` }
    ],
    verification: [
      "comptes.csv contient 11 lignes et n'a jamais été modifié par les commandes de lecture (cat comptes.csv identique au fichier créé à l'étape 1)",
      "La commande quelleheure fonctionne après l'export du PATH complété, et redevient introuvable dans une nouvelle session",
      "tout2.txt contient autant de lignes que trouves.txt et refus.txt réunis, tout1.txt autant que trouves.txt",
      "Le comptage des comptes par service affiche Exploitation en tête avec 4 comptes",
      "La ligne « pipeline : 0 ; détail : 2 0 » est obtenue et expliquée dans le compte rendu",
      "Le fichier etat-SRV-LNX01-AAAA-MM-JJ.txt existe, contient les sept informations attendues et est réécrit, pas allongé, à chaque nouvelle exécution"
    ],
    pourAllerPlusLoin: `
<p>Rendez permanent l'ajout de <code>~/outils</code> au <code>PATH</code> en ajoutant la ligne <code>export PATH="$PATH:$HOME/outils"</code> à la fin de <code>~/.bashrc</code>, puis <code>source ~/.bashrc</code>. Ensuite, reprenez la suite de commandes de l'étape 8 et enregistrez-la dans un fichier <code>etat.sh</code> que vous lancerez avec <code>bash etat.sh</code> : c'est exactement le point de départ du chapitre m04-c02, qui y ajoutera un shebang, des arguments, des conditions et une planification avec cron. Enfin, comparez la commande de l'étape 6 avec <code>sudo journalctl --since today -o json | head -n 1</code> : vous découvrirez que le journal stocke des champs structurés (comme <code>SYSLOG_IDENTIFIER</code>), que <code>journalctl -F SYSLOG_IDENTIFIER</code> sait lister directement.</p>`
  }
});

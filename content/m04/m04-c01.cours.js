COURSE.registerChapter({
  id: "m04-c01",
  objectifs: [
    "Distinguer le terminal, le shell et les commandes, et lire la structure d'une ligne de commande Bash",
    "Créer, afficher et exporter des variables, et modifier la variable PATH en connaissant ses effets",
    "Choisir entre guillemets simples, guillemets doubles et échappement pour protéger un argument",
    "Rediriger les flux d'entrée, de sortie et d'erreur vers des fichiers (>, >>, 2>, 2>&1, <)",
    "Enchaîner des filtres (grep, cut, sort, uniq, wc, head, tail, tr, awk, sed) par des pipes pour extraire une information d'un journal ou d'un fichier",
    "Exploiter la substitution de commande et les codes de retour avec && et || pour conditionner l'exécution"
  ],
  prerequis: [
    "Chapitre m03-c02 : arborescence Linux et commandes de base de manipulation de fichiers",
    "Chapitre m03-c03 : utilisateurs, groupes et permissions",
    "Disposer d'une machine Debian ou Ubuntu (virtuelle de préférence) avec un accès en ligne de commande"
  ],
  cours: `
<h2>Introduction : pourquoi la ligne de commande reste l'outil central de l'administrateur</h2>
<p>Un technicien systèmes et réseaux passe une partie importante de sa journée dans un terminal. Sur un serveur Linux, il n'y a généralement aucune interface graphique : on s'y connecte en SSH (voir m03-c06) et tout se fait au clavier. Même sous Windows, les tâches répétitives (créer cinquante comptes, relever l'inventaire d'un parc, analyser un journal de plusieurs millions de lignes) se traitent en ligne de commande, parce qu'une commande se rejoue, se documente, se partage et s'automatise, alors qu'une suite de clics ne laisse aucune trace.</p>
<p>Ce module m04 vous apprend à passer de l'utilisation ponctuelle de commandes à l'écriture de scripts. Ce premier chapitre pose les fondations sous Bash, le shell par défaut des distributions Linux que vous rencontrerez en entreprise : variables, guillemets, redirections, pipes, filtres et codes de retour. Les commandes de manipulation de fichiers (<code>ls</code>, <code>cd</code>, <code>cp</code>, <code>mv</code>, <code>rm</code>, <code>cat</code>, <code>less</code>) ont été vues au chapitre m03-c02 et les permissions au chapitre m03-c03 : elles sont utilisées ici sans être réexpliquées. Le chapitre suivant (m04-c02) transformera ces briques en véritables scripts.</p>
<p>Les exemples se déroulent sur le serveur <strong>SRV-LNX01</strong> (10.10.10.30, Debian 13) de l'entreprise fil rouge Transports Durand, sur lequel l'administrateur se connecte avec son compte <code>adm.dupont</code>.</p>

<h2>1. Le terminal, le shell et la commande</h2>
<h3>Trois notions à ne pas confondre</h3>
<ul>
  <li><strong>Le terminal</strong> (ou émulateur de terminal) est la fenêtre qui affiche du texte et transmet vos frappes au clavier : Windows Terminal, GNOME Terminal, la console d'un hyperviseur, ou la fenêtre d'un client SSH.</li>
  <li><strong>Le shell</strong> (interpréteur de commandes) est le programme qui lit ce que vous tapez, l'interprète (variables, guillemets, redirections) puis lance les programmes demandés. Bash (<em>Bourne Again SHell</em>) est le shell interactif par défaut de Debian, Ubuntu et Red Hat. On rencontre aussi <code>sh</code> (le shell POSIX minimal ; sous Debian, <code>/bin/sh</code> est en réalité <code>dash</code>, plus rapide mais sans les extensions de Bash) et <code>zsh</code> (par défaut sur macOS).</li>
  <li><strong>La commande</strong> est le programme lancé (<code>grep</code>, <code>sort</code>, <code>systemctl</code>) ou une instruction intégrée au shell lui-même (<code>cd</code>, <code>echo</code>, <code>export</code>), appelée commande interne (<em>builtin</em>).</li>
</ul>
<p>Cette distinction a une conséquence pratique majeure : <strong>c'est le shell, et non la commande, qui traite les variables, les guillemets, les caractères génériques et les redirections</strong>. Quand vous tapez <code>ls *.log &gt; liste.txt</code>, le programme <code>ls</code> ne voit jamais l'étoile ni le chevron : Bash a déjà remplacé <code>*.log</code> par la liste des fichiers correspondants et ouvert <code>liste.txt</code> avant de lancer <code>ls</code>.</p>

<h3>Anatomie d'une ligne de commande</h3>
<pre class="schema">
 adm.dupont@SRV-LNX01:~$  grep  -i -n   "erreur"   /var/log/syslog
 └──────── invite ───────┘ └┬─┘ └──┬──┘  └───┬──┘   └──────┬──────┘
                          commande options  motif      fichier
                                   └──────── arguments ──────────┘
</pre>
<p>L'invite (<em>prompt</em>) rappelle l'utilisateur, la machine et le répertoire courant (<code>~</code> désigne le répertoire personnel). Elle se termine par <code>$</code> pour un utilisateur ordinaire et par <code>#</code> pour root : vérifiez toujours ce dernier caractère avant de valider une commande destructrice. Les options commencent par un tiret (<code>-i</code>) ou deux pour leur forme longue (<code>--ignore-case</code>) ; les options courtes peuvent se regrouper (<code>-in</code> équivaut à <code>-i -n</code>).</p>

<h3>Les gestes qui font gagner du temps</h3>
<table>
  <thead><tr><th>Raccourci ou commande</th><th>Effet</th></tr></thead>
  <tbody>
    <tr><td><kbd>Tab</kbd></td><td>Complète un nom de commande, de fichier ou d'option ; deux appuis listent les possibilités</td></tr>
    <tr><td><kbd>Flèche haut</kbd> / <code>history</code></td><td>Rappelle les commandes précédentes</td></tr>
    <tr><td><kbd>Ctrl</kbd>+<kbd>R</kbd></td><td>Recherche dans l'historique en tapant un fragment de la commande</td></tr>
    <tr><td><kbd>Ctrl</kbd>+<kbd>C</kbd></td><td>Interrompt la commande en cours</td></tr>
    <tr><td><kbd>Ctrl</kbd>+<kbd>L</kbd> / <code>clear</code></td><td>Efface l'écran</td></tr>
    <tr><td><kbd>Ctrl</kbd>+<kbd>A</kbd> / <kbd>Ctrl</kbd>+<kbd>E</kbd></td><td>Place le curseur en début ou en fin de ligne</td></tr>
    <tr><td><code>type commande</code></td><td>Indique si c'est une commande interne, un alias ou un programme (et son chemin)</td></tr>
    <tr><td><code>help cd</code> / <code>man grep</code> / <code>grep --help</code></td><td>Aide d'une commande interne, manuel complet, aide résumée</td></tr>
  </tbody>
</table>

<h2>2. Les variables</h2>
<h3>Créer et lire une variable</h3>
<p>Une variable associe un nom à une valeur, toujours stockée sous forme de texte. L'affectation s'écrit <strong>sans espace autour du signe égal</strong> ; la lecture se fait en préfixant le nom par <code>$</code>.</p>
<pre><code class="lang-bash">SERVEUR=SRV-LNX01
IP="10.10.10.30"
echo "Le serveur $SERVEUR a pour adresse $IP"
echo "Fichier de sauvegarde : $&#123;SERVEUR}_config.tar.gz"</code></pre>
<pre class="terminal">Le serveur SRV-LNX01 a pour adresse 10.10.10.30
Fichier de sauvegarde : SRV-LNX01_config.tar.gz</pre>
<p>La forme avec accolades <code>$&#123;SERVEUR}</code> délimite le nom de la variable. Sans elles, <code>$SERVEUR_config</code> serait lu comme une variable nommée <code>SERVEUR_config</code>, qui n'existe pas et vaut donc une chaîne vide. Par convention, les variables d'environnement et les constantes s'écrivent en majuscules ; dans vos scripts, préférez les minuscules pour vos propres variables afin de ne pas écraser par mégarde une variable du système.</p>
<div class="callout warn"><strong>Piège fréquent</strong><p><code>IP = 10.10.10.30</code> (avec des espaces) ne crée pas de variable : Bash cherche une commande nommée <code>IP</code> et lui passe les arguments <code>=</code> et <code>10.10.10.30</code>, d'où le message <code>IP : commande introuvable</code>. De même, <code>$IP=...</code> est une erreur : le <code>$</code> sert à lire, jamais à affecter.</p></div>
<p>Quelques opérations courantes sur les variables :</p>
<pre><code class="lang-bash">unset IP                     # supprime la variable
readonly DOMAINE=ad.durand-transports.example   # constante : toute modification échouera
NB=$(( 40 + 10 ))            # calcul entier : NB vaut 50
echo "Taille du nom : $&#123;#SERVEUR} caractères"   # longueur de la valeur : 9</code></pre>
<p>Bash ne calcule qu'en nombres entiers avec <code>$(( ))</code> : <code>$(( 7 / 2 ))</code> vaut 3. Pour des décimales, on passe par un outil externe comme <code>awk</code> ou <code>bc</code>.</p>

<h3>Variables locales et variables d'environnement</h3>
<p>Une variable créée comme ci-dessus est <strong>locale au shell courant</strong> : les programmes que ce shell lance ne la voient pas. Pour la transmettre aux processus enfants, il faut l'<strong>exporter</strong> ; elle devient alors une variable d'environnement.</p>
<pre><code class="lang-bash">SITE=Lyon
bash -c 'echo "Site vu par le processus enfant : $SITE"'    # affiche une valeur vide
export SITE
bash -c 'echo "Site vu par le processus enfant : $SITE"'    # affiche Lyon
env | sort | head -n 5      # liste (triée) des variables d'environnement</code></pre>
<p>Les variables d'environnement à connaître :</p>
<table>
  <thead><tr><th>Variable</th><th>Contenu</th><th>Exemple sur SRV-LNX01</th></tr></thead>
  <tbody>
    <tr><td><code>HOME</code></td><td>Répertoire personnel</td><td><code>/home/adm.dupont</code></td></tr>
    <tr><td><code>USER</code></td><td>Nom de l'utilisateur</td><td><code>adm.dupont</code></td></tr>
    <tr><td><code>PWD</code></td><td>Répertoire courant</td><td><code>/var/log</code></td></tr>
    <tr><td><code>SHELL</code></td><td>Shell de connexion</td><td><code>/bin/bash</code></td></tr>
    <tr><td><code>LANG</code></td><td>Langue et encodage des messages</td><td><code>fr_FR.UTF-8</code></td></tr>
    <tr><td><code>PATH</code></td><td>Répertoires où chercher les commandes</td><td><code>/usr/local/bin:/usr/bin:/bin</code></td></tr>
  </tbody>
</table>

<h3>La variable PATH</h3>
<p>Quand vous tapez <code>grep</code>, Bash ne sait pas où se trouve ce programme. Il parcourt, <strong>dans l'ordre</strong>, les répertoires listés dans <code>PATH</code> (séparés par des deux-points) et exécute le premier fichier exécutable nommé <code>grep</code> qu'il trouve.</p>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ echo $PATH
/usr/local/bin:/usr/bin:/bin:/usr/local/games:/usr/games
adm.dupont@SRV-LNX01:~$ type grep
grep est /usr/bin/grep
adm.dupont@SRV-LNX01:~$ type cd
cd est une primitive du shell</pre>
<p>Trois conséquences pratiques :</p>
<ul>
  <li><strong>« commande introuvable »</strong> (<em>command not found</em>) signifie soit que le programme n'est pas installé, soit qu'il est installé dans un répertoire absent du <code>PATH</code>. Sous Debian, les commandes d'administration comme <code>useradd</code> ou <code>fdisk</code> se trouvent dans <code>/usr/sbin</code>, qui n'est pas toujours dans le <code>PATH</code> d'un utilisateur ordinaire : <code>sudo</code> utilise son propre <code>PATH</code> sécurisé, qui l'inclut.</li>
  <li><strong>Le répertoire courant n'est pas dans le <code>PATH</code></strong>, volontairement : pour lancer un script situé ici, on écrit <code>./inventaire.sh</code>. Ajouter <code>.</code> au <code>PATH</code> permettrait à un fichier piégé nommé <code>ls</code> déposé dans un répertoire partagé d'être exécuté à votre place.</li>
  <li>Pour ajouter un répertoire, on complète la variable au lieu de l'écraser : <code>export PATH="$PATH:/opt/durand/bin"</code>. Écrire <code>PATH=/opt/durand/bin</code> rendrait toutes les commandes habituelles introuvables jusqu'à la fermeture de la session.</li>
</ul>
<div class="callout info"><strong>À savoir</strong><p>Une variable définie dans le terminal disparaît à sa fermeture. Pour la rendre permanente pour votre compte, ajoutez la ligne <code>export</code> à la fin du fichier <code>~/.bashrc</code> (lu par chaque shell interactif), puis rechargez-le avec <code>source ~/.bashrc</code>. Pour tous les utilisateurs, les administrateurs déposent plutôt un fichier dans <code>/etc/profile.d/</code>.</p></div>

<h2>3. Guillemets et échappement</h2>
<p>Avant d'exécuter une commande, Bash découpe la ligne en mots aux espaces, remplace les variables et développe les caractères génériques (<code>*</code>, <code>?</code>, <code>[...]</code>). Les guillemets servent à contrôler ce traitement.</p>
<table>
  <thead><tr><th>Écriture</th><th>Variables remplacées</th><th>Espaces et caractères génériques</th><th>Usage</th></tr></thead>
  <tbody>
    <tr><td><code>'texte'</code> (simples)</td><td>Non : tout est littéral</td><td>Protégés</td><td>Texte fixe, motifs <code>awk</code> et <code>sed</code></td></tr>
    <tr><td><code>"texte"</code> (doubles)</td><td>Oui, ainsi que <code>$( )</code></td><td>Protégés</td><td>Cas général : <strong>toujours entourer les variables</strong></td></tr>
    <tr><td><code>&#92;</code> (barre oblique inverse)</td><td colspan="2">Neutralise le seul caractère qui suit</td><td>Un caractère ponctuel, continuation de ligne</td></tr>
  </tbody>
</table>
<pre><code class="lang-bash">SERVICE=Comptabilité
echo 'Partage : $SERVICE'        # Partage : $SERVICE
echo "Partage : $SERVICE"        # Partage : Comptabilité
echo "Prix : 15 &#92;$"              # Prix : 15 $
echo *.log                       # liste des fichiers .log du répertoire
echo "*.log"                     # affiche littéralement *.log</code></pre>
<p>Le cas le plus dangereux est celui d'une variable non protégée qui contient une espace :</p>
<pre><code class="lang-bash">FICHIER="rapport mensuel.txt"
rm $FICHIER       # Bash découpe : rm rapport mensuel.txt (deux fichiers !)
rm "$FICHIER"     # supprime bien le fichier « rapport mensuel.txt »</code></pre>
<p>Sans guillemets, <code>rm</code> reçoit deux arguments : il tente de supprimer un fichier <code>rapport</code> et un fichier <code>mensuel.txt</code>, qui existent peut-être. <strong>Règle d'or : entourez systématiquement vos variables de guillemets doubles</strong>, sauf si vous voulez délibérément le découpage.</p>
<p>La barre oblique inverse placée en fin de ligne annule le retour à la ligne : elle permet d'écrire une commande longue sur plusieurs lignes, à condition qu'aucun caractère, pas même une espace, ne la suive.</p>
<pre><code class="lang-bash">tar -czf /srv/sauvegardes/config-SRV-LNX01.tar.gz &#92;
    /etc/ssh/sshd_config &#92;
    /etc/hosts</code></pre>

<h2>4. Les flux standards et les redirections</h2>
<h3>Trois canaux pour chaque programme</h3>
<p>Tout programme lancé par le shell dispose de trois flux ouverts, identifiés par un numéro appelé descripteur de fichier (<em>file descriptor</em>) :</p>
<figure class="schema">
  <svg viewBox="0 0 640 260" role="img" aria-label="Un programme reçoit l'entrée standard (0) du clavier et écrit sa sortie standard (1) et sa sortie d'erreur (2) vers l'écran">
    <rect class="s-ok" x="20" y="100" width="150" height="60" rx="8"/>
    <text class="s-text" x="95" y="126" text-anchor="middle">Clavier</text>
    <text class="s-small" x="95" y="146" text-anchor="middle">ou fichier (&lt;)</text>
    <rect class="s-accent" x="245" y="80" width="150" height="100" rx="10"/>
    <text class="s-title" x="320" y="125" text-anchor="middle">Programme</text>
    <text class="s-small" x="320" y="148" text-anchor="middle">grep, sort, ls</text>
    <rect class="s-box" x="470" y="30" width="150" height="60" rx="8"/>
    <text class="s-text" x="545" y="56" text-anchor="middle">Écran</text>
    <text class="s-small" x="545" y="76" text-anchor="middle">ou fichier (&gt;, &gt;&gt;)</text>
    <rect class="s-warm" x="470" y="170" width="150" height="60" rx="8"/>
    <text class="s-text" x="545" y="196" text-anchor="middle">Écran</text>
    <text class="s-small" x="545" y="216" text-anchor="middle">ou fichier (2&gt;)</text>
    <path class="s-line-accent" d="M170 130 H245"/>
    <text class="s-small" x="207" y="120" text-anchor="middle">0 stdin</text>
    <path class="s-line-accent" d="M395 105 L470 60"/>
    <text class="s-small" x="425" y="70" text-anchor="middle">1 stdout</text>
    <path class="s-line" d="M395 155 L470 200"/>
    <text class="s-small" x="425" y="200" text-anchor="middle">2 stderr</text>
  </svg>
  <figcaption>Les trois flux standards : l'entrée (0), la sortie (1) et la sortie d'erreur (2). Par défaut, les sorties 1 et 2 s'affichent toutes deux à l'écran, mais ce sont deux canaux distincts que l'on peut rediriger séparément.</figcaption>
</figure>
<ul>
  <li><strong>stdin</strong> (0, entrée standard) : ce que le programme lit, par défaut le clavier ;</li>
  <li><strong>stdout</strong> (1, sortie standard) : les résultats normaux ;</li>
  <li><strong>stderr</strong> (2, sortie d'erreur) : les messages d'erreur et de diagnostic.</li>
</ul>
<p>Séparer résultats et erreurs est précieux : on peut enregistrer les résultats dans un fichier propre tout en laissant les erreurs s'afficher, ou l'inverse.</p>

<h3>Les opérateurs de redirection</h3>
<table>
  <thead><tr><th>Opérateur</th><th>Effet</th><th>Exemple</th></tr></thead>
  <tbody>
    <tr><td><code>&gt;</code></td><td>Envoie stdout dans un fichier, <strong>en l'écrasant</strong></td><td><code>ip -br addr &gt; reseau.txt</code></td></tr>
    <tr><td><code>&gt;&gt;</code></td><td>Ajoute stdout à la fin du fichier</td><td><code>date &gt;&gt; journal.txt</code></td></tr>
    <tr><td><code>2&gt;</code></td><td>Envoie stderr dans un fichier</td><td><code>find / -name "*.conf" 2&gt; erreurs.txt</code></td></tr>
    <tr><td><code>2&gt;&gt;</code></td><td>Ajoute stderr à la fin du fichier</td><td><code>commande 2&gt;&gt; erreurs.log</code></td></tr>
    <tr><td><code>&gt; f 2&gt;&amp;1</code></td><td>Envoie stdout et stderr dans le même fichier</td><td><code>apt update &gt; maj.log 2&gt;&amp;1</code></td></tr>
    <tr><td><code>&amp;&gt;</code></td><td>Raccourci propre à Bash pour la ligne précédente</td><td><code>apt update &amp;&gt; maj.log</code></td></tr>
    <tr><td><code>&lt;</code></td><td>Lit stdin depuis un fichier</td><td><code>wc -l &lt; comptes.csv</code></td></tr>
    <tr><td><code>/dev/null</code></td><td>Fichier spécial qui absorbe tout ce qu'on y écrit</td><td><code>find / -name sshd_config 2&gt;/dev/null</code></td></tr>
  </tbody>
</table>
<pre><code class="lang-bash"># Chercher les fichiers .conf sans être noyé par les « Permission non accordée »
find /etc -name "*.conf" 2&gt;/dev/null

# Garder les résultats et les erreurs dans deux fichiers distincts
find /etc -name "*.conf" &gt; trouves.txt 2&gt; refus.txt

# Tout journaliser dans un seul fichier, en ajout
sudo apt update &gt;&gt; /var/tmp/maj.log 2&gt;&amp;1</code></pre>
<div class="callout warn"><strong>L'ordre des redirections compte</strong><p><code>2&gt;&amp;1</code> signifie « envoie la sortie 2 là où pointe la sortie 1 <em>à cet instant</em> ». Dans <code>commande &gt; f 2&gt;&amp;1</code>, la sortie 1 pointe déjà vers <code>f</code> : les deux flux y vont. Dans <code>commande 2&gt;&amp;1 &gt; f</code>, la sortie 2 est dirigée vers l'écran (où pointait encore la sortie 1), puis seule la sortie 1 est redirigée vers <code>f</code> : les erreurs restent à l'écran. Retenez la forme <code>&gt; fichier 2&gt;&amp;1</code>, dans cet ordre.</p></div>
<p>Le simple chevron <code>&gt;</code> vide le fichier <strong>avant</strong> même que la commande ne s'exécute. Ainsi <code>sort clients.txt &gt; clients.txt</code> produit un fichier vide : le shell a tronqué <code>clients.txt</code> avant que <code>sort</code> ne le lise. On écrit dans un fichier temporaire, puis on le renomme, ou on utilise l'option <code>-o</code> de <code>sort</code>.</p>

<h3>Le document en ligne et la commande tee</h3>
<p>Le document en ligne (<em>here document</em>) fournit plusieurs lignes en entrée d'une commande, jusqu'à un mot de fin choisi librement :</p>
<pre><code class="lang-bash">cat &lt;&lt;FIN &gt; /tmp/message.txt
Bonjour,
Maintenance de SRV-LNX01 ce soir à 20 h.
Le service Informatique
FIN</code></pre>
<p>La commande <code>tee</code> lit son entrée, l'affiche à l'écran <strong>et</strong> l'écrit dans un fichier (<code>-a</code> pour ajouter). Elle résout un piège classique : <code>sudo echo "10.10.10.20 SRV-FIC01" &gt;&gt; /etc/hosts</code> échoue avec « Permission non accordée », parce que la redirection est réalisée par <em>votre</em> shell, non privilégié ; seul <code>echo</code> reçoit les droits de root. La forme correcte confie l'écriture à un processus privilégié :</p>
<pre><code class="lang-bash">echo "10.10.10.20 SRV-FIC01" | sudo tee -a /etc/hosts</code></pre>

<div class="callout cas"><strong>Cas réel</strong><p>Dans une entreprise de négoce, un technicien veut ajouter un serveur DNS secondaire sur un serveur Linux et tape <code>echo "nameserver 192.168.1.11" | sudo tee /etc/resolv.conf</code>, en oubliant l'option <code>-a</code>. Le fichier est écrasé : la ligne qui désignait le serveur DNS principal disparaît, la résolution ne fonctionne plus que par le secondaire, puis plus du tout lorsque celui-ci est redémarré pour maintenance. Depuis, la consigne de l'équipe est simple : copie de sauvegarde avant toute modification (<code>sudo cp /etc/resolv.conf /etc/resolv.conf.bak</code>), et relecture du fichier avec <code>cat</code> juste après. La différence entre <code>&gt;</code> et <code>&gt;&gt;</code>, ou entre <code>tee</code> et <code>tee -a</code>, se paie cher sur un fichier de configuration.</p></div>

<h2>5. Les pipes : assembler des commandes</h2>
<p>Le tube (<em>pipe</em>), noté <code>|</code>, relie la sortie standard d'une commande à l'entrée standard de la suivante. C'est l'application directe de la philosophie Unix : de petits outils qui font chacun une seule chose, bien, et que l'on assemble.</p>
<figure class="schema">
  <svg viewBox="0 0 640 200" role="img" aria-label="Chaîne de commandes reliées par des pipes : journalctl, grep, sort, uniq et head">
    <rect class="s-box" x="10" y="60" width="110" height="56" rx="8"/>
    <text class="s-text" x="65" y="86" text-anchor="middle">journalctl</text>
    <text class="s-small" x="65" y="104" text-anchor="middle">produit</text>
    <rect class="s-accent" x="140" y="60" width="110" height="56" rx="8"/>
    <text class="s-text" x="195" y="86" text-anchor="middle">grep</text>
    <text class="s-small" x="195" y="104" text-anchor="middle">filtre</text>
    <rect class="s-accent" x="270" y="60" width="110" height="56" rx="8"/>
    <text class="s-text" x="325" y="86" text-anchor="middle">sort</text>
    <text class="s-small" x="325" y="104" text-anchor="middle">trie</text>
    <rect class="s-accent" x="400" y="60" width="110" height="56" rx="8"/>
    <text class="s-text" x="455" y="86" text-anchor="middle">uniq -c</text>
    <text class="s-small" x="455" y="104" text-anchor="middle">compte</text>
    <rect class="s-ok" x="530" y="60" width="100" height="56" rx="8"/>
    <text class="s-text" x="580" y="86" text-anchor="middle">head</text>
    <text class="s-small" x="580" y="104" text-anchor="middle">début</text>
    <path class="s-line-accent" d="M120 88 H140 M250 88 H270 M380 88 H400 M510 88 H530"/>
    <text class="s-small" x="320" y="150" text-anchor="middle">Chaque | relie la sortie standard (1) d'une commande</text>
    <text class="s-small" x="320" y="170" text-anchor="middle">à l'entrée standard (0) de la suivante ; la sortie d'erreur n'est pas transmise.</text>
  </svg>
  <figcaption>Un pipeline : les données circulent de gauche à droite, chaque commande transformant le flux avant de le passer à la suivante.</figcaption>
</figure>
<pre><code class="lang-bash">ps aux | wc -l                      # nombre de processus (plus la ligne d'en-tête)
ip -br addr | grep UP               # interfaces actives seulement
du -sh /var/* 2&gt;/dev/null | sort -h | tail -n 5   # les 5 répertoires les plus lourds de /var</code></pre>
<p>Les commandes d'un pipeline s'exécutent en parallèle : <code>sort</code> n'attend pas que <code>du</code> ait fini pour démarrer, il lit au fur et à mesure. Seule la sortie standard passe dans le tube ; pour y faire passer aussi les erreurs, on écrit <code>commande 2&gt;&amp;1 | grep motif</code>.</p>

<h2>6. Les filtres essentiels</h2>
<p>Un filtre est une commande qui lit du texte (dans un fichier passé en argument ou sur son entrée standard), le transforme et l'écrit sur sa sortie standard. Les exemples s'appuient sur un export des comptes de Transports Durand, <code>comptes.csv</code> :</p>
<pre class="terminal">login;nom;service;site;actif
j.martin;Martin;Comptabilité;Lyon;oui
s.bernard;Bernard;Exploitation;Grenoble;oui
l.petit;Petit;Commercial;Lyon;non
adm.dupont;Dupont;Informatique;Lyon;oui
m.roux;Roux;Exploitation;Lyon;oui</pre>

<h3>grep : sélectionner des lignes</h3>
<p><code>grep</code> affiche les lignes qui contiennent un motif.</p>
<table>
  <thead><tr><th>Option</th><th>Effet</th></tr></thead>
  <tbody>
    <tr><td><code>-i</code></td><td>Ignore la casse (majuscules et minuscules)</td></tr>
    <tr><td><code>-v</code></td><td>Inverse : lignes qui ne contiennent <strong>pas</strong> le motif</td></tr>
    <tr><td><code>-c</code></td><td>Compte les lignes correspondantes au lieu de les afficher</td></tr>
    <tr><td><code>-n</code></td><td>Affiche le numéro de ligne</td></tr>
    <tr><td><code>-r</code></td><td>Cherche récursivement dans un répertoire</td></tr>
    <tr><td><code>-E</code></td><td>Expressions régulières étendues (<code>+</code>, <code>|</code>, <code>( )</code> sans échappement)</td></tr>
    <tr><td><code>-o</code></td><td>N'affiche que la partie qui correspond, pas la ligne entière</td></tr>
    <tr><td><code>-w</code></td><td>Mot entier seulement</td></tr>
  </tbody>
</table>
<pre><code class="lang-bash">grep Lyon comptes.csv                  # comptes du siège
grep -c ";non$" comptes.csv            # nombre de comptes inactifs : 1
grep -v "^login" comptes.csv           # tout sauf la ligne d'en-tête
grep -rn "PermitRootLogin" /etc/ssh/   # où est réglée cette directive ?
grep -E "^(j|s)&#92;." comptes.csv         # logins commençant par « j. » ou « s. »</code></pre>
<p>Dans un motif, quelques caractères ont un sens particulier : <code>^</code> désigne le début de ligne, <code>$</code> la fin, <code>.</code> n'importe quel caractère, <code>[0-9]</code> un chiffre, <code>*</code> « zéro ou plusieurs fois le caractère précédent » et, avec <code>-E</code>, <code>+</code> « une ou plusieurs fois ». Pour chercher un point littéral, on l'échappe : <code>&#92;.</code>. Mettez toujours le motif entre guillemets simples ou doubles pour que le shell n'interprète pas ces caractères à la place de <code>grep</code>.</p>

<h3>cut, sort, uniq et wc : découper, trier, compter</h3>
<pre><code class="lang-bash">cut -d ';' -f 1 comptes.csv            # 1re colonne (login), séparateur « ; »
cut -d ';' -f 1,3 comptes.csv          # colonnes 1 et 3
cut -d ':' -f 1,7 /etc/passwd          # utilisateurs et leur shell

sort comptes.csv                       # tri alphabétique
sort -t ';' -k 3 comptes.csv           # tri sur la 3e colonne (service)
sort -n tailles.txt                    # tri numérique (sinon 10 passe avant 9)
sort -rn tailles.txt                   # numérique décroissant
sort -u liste.txt                      # trie et supprime les doublons

wc -l comptes.csv                      # nombre de lignes : 6
wc -w rapport.txt                      # nombre de mots</code></pre>
<p><code>uniq</code> supprime les lignes identiques <strong>consécutives</strong> ; il faut donc presque toujours trier avant. Son option <code>-c</code> préfixe chaque ligne par son nombre d'occurrences, ce qui en fait un outil de statistiques redoutable :</p>
<pre><code class="lang-bash">grep -v "^login" comptes.csv | cut -d ';' -f 3 | sort | uniq -c | sort -rn</code></pre>
<pre class="terminal">      2 Exploitation
      1 Informatique
      1 Comptabilité
      1 Commercial</pre>
<p>Lisez ce pipeline de gauche à droite : on retire l'en-tête, on garde la colonne « service », on trie pour regrouper les valeurs identiques, on compte chaque groupe, puis on trie les compteurs par ordre décroissant. Ce motif <code>sort | uniq -c | sort -rn</code> revient sans cesse en administration.</p>

<h3>head, tail et tr</h3>
<pre><code class="lang-bash">head -n 3 comptes.csv          # 3 premières lignes
tail -n 20 /var/log/nginx/access.log   # 20 dernières lignes
tail -f /var/log/nginx/access.log      # suit le fichier en temps réel (Ctrl+C pour quitter)
tr 'a-z' 'A-Z' &lt; comptes.csv   # convertit en majuscules
tr ';' ',' &lt; comptes.csv       # remplace les points-virgules par des virgules
tr -d '&#92;r' &lt; export-windows.csv &gt; export-unix.csv   # supprime les retours chariot Windows</code></pre>
<p>Notez que <code>tr</code> ne lit que son entrée standard : il n'accepte pas de nom de fichier, d'où la redirection <code>&lt;</code>. La dernière ligne règle un problème courant : un fichier produit sous Windows termine ses lignes par deux caractères (retour chariot et saut de ligne), ce qui perturbe les outils Linux. Pour les journaux gérés par systemd, <code>journalctl -f</code> remplace <code>tail -f</code> (voir m03-c04).</p>

<h3>awk et sed : une initiation</h3>
<p><code>awk</code> est un véritable langage de traitement de texte organisé en colonnes. Il découpe chaque ligne en champs, notés <code>$1</code>, <code>$2</code> et ainsi de suite, <code>$0</code> désignant la ligne entière et <code>NF</code> le nombre de champs. Par défaut le séparateur est l'espace ou la tabulation ; l'option <code>-F</code> en choisit un autre.</p>
<pre><code class="lang-bash">awk -F ';' '{ print $1, $3 }' comptes.csv             # login et service
awk -F ';' '$4 == "Lyon" { print $1 }' comptes.csv     # logins du site de Lyon
awk -F ':' '$3 &gt;= 1000 { print $1 }' /etc/passwd       # comptes humains (UID 1000 et plus)
df -P | awk 'NR &gt; 1 { print $5, $6 }'                 # taux d'occupation et point de montage
ls -l /var/log/*.log | awk '{ total += $5 } END { print total, "octets" }'</code></pre>
<p>La structure est toujours <code>condition { action }</code> : l'action s'applique aux lignes qui vérifient la condition ; sans condition, à toutes les lignes. Le bloc <code>END</code> s'exécute après la dernière ligne, ce qui permet de calculer des totaux. <code>NR</code> est le numéro de la ligne courante. Sous Debian, la commande <code>awk</code> est fournie par défaut par <code>mawk</code>, une implémentation légère : restez sur ces constructions standard, que toutes les variantes comprennent.</p>
<p><code>sed</code> (<em>stream editor</em>) modifie un flux de texte ligne par ligne. Son usage le plus fréquent est la substitution <code>s/motif/remplacement/</code> :</p>
<pre><code class="lang-bash">sed 's/Lyon/Lyon (siège)/' comptes.csv          # première occurrence de chaque ligne
sed 's/;/,/g' comptes.csv                         # g : toutes les occurrences
sed -n '2,4p' comptes.csv                         # affiche seulement les lignes 2 à 4
sed '/^#/d' /etc/ssh/sshd_config                  # supprime les lignes de commentaire
sudo sed -i.bak 's/^#&#92;?PermitRootLogin.*/PermitRootLogin no/' /etc/ssh/sshd_config</code></pre>
<p>Sans option, <code>sed</code> n'affiche que le résultat et ne modifie pas le fichier. L'option <code>-i</code> modifie le fichier sur place ; écrite <code>-i.bak</code>, elle conserve une copie de l'original avec l'extension <code>.bak</code>. Testez toujours une commande <code>sed</code> sans <code>-i</code> avant de l'appliquer. Ce chapitre n'est qu'une initiation : <code>awk</code> et <code>sed</code> ont chacun leur manuel complet, et pour des traitements plus complexes un langage comme Python devient plus lisible.</p>

<div class="callout tip"><strong>Astuce de pro</strong><p>Construisez un pipeline <strong>pas à pas</strong> : tapez la première commande, regardez sa sortie, ajoutez le filtre suivant, regardez à nouveau, et ainsi de suite en rappelant la ligne avec la flèche haut. Ajoutez <code>| head</code> à la fin tant que vous travaillez sur un gros fichier, pour ne pas inonder l'écran. Un pipeline de six commandes écrit d'un seul jet échoue presque toujours, et l'on ne sait pas à quelle étape.</p></div>

<div class="callout cas"><strong>Cas réel</strong><p>Un lundi matin, la supervision de Transports Durand signale une charge inhabituelle sur SRV-LNX01, exposé en SSH pour un prestataire. L'administrateur veut savoir qui frappe à la porte. Le service SSH écrit dans le journal de systemd ; sous Debian 12 et 13, le fichier <code>/var/log/auth.log</code> n'existe plus par défaut, car rsyslog n'est plus installé. Un pipeline suffit :</p></div>
<pre><code class="lang-bash">sudo journalctl -u ssh --since today | grep "Failed password" &#92;
  | grep -oE "from [0-9.]+" | cut -d ' ' -f 2 | sort | uniq -c | sort -rn | head -n 5</code></pre>
<pre class="terminal">    812 203.0.113.45
    277 198.51.100.23
     14 192.0.2.88
      3 10.10.20.117
      1 10.10.99.12</pre>
<p>En quelques secondes, il apparaît que deux adresses externes ont tenté plus de mille connexions par force brute. L'adresse interne 10.10.20.117 correspond simplement à un utilisateur qui s'est trompé de mot de passe. L'administrateur restreint l'accès SSH au VLAN d'administration et à l'adresse du prestataire sur le pare-feu (voir m13-c03) et généralise l'authentification par clé (voir m03-c06). Sans le pipeline, il aurait fallu parcourir à l'œil plusieurs milliers de lignes.</p>

<h2>7. La substitution de commande</h2>
<p>La substitution de commande <code>$(commande)</code> exécute une commande et remplace l'expression par ce que la commande a écrit sur sa sortie standard (sans les sauts de ligne finaux). Elle permet de stocker un résultat dans une variable ou de l'insérer dans un texte.</p>
<pre><code class="lang-bash">AUJOURDHUI=$(date +%Y-%m-%d)
echo "Rapport du $AUJOURDHUI"                        # Rapport du 2026-11-14
NB_ACTIFS=$(grep -c ";oui$" comptes.csv)
echo "Comptes actifs : $NB_ACTIFS"
sudo cp /etc/ssh/sshd_config "/root/sshd_config.$(date +%Y%m%d-%H%M)"
echo "Noyau de $(hostname) : $(uname -r)"</code></pre>
<p>Le format de date <code>+%Y-%m-%d</code> (année-mois-jour) est le plus utile dans les noms de fichiers, parce que l'ordre alphabétique y coïncide avec l'ordre chronologique. Vous rencontrerez dans d'anciens scripts une autre syntaxe, avec des accents graves : <code>&#96;date&#96;</code>. Elle est obsolète : elle se lit mal, ne s'imbrique pas simplement et se confond avec des apostrophes. Utilisez toujours <code>$( )</code>.</p>
<div class="callout info"><strong>À savoir</strong><p>Ne confondez pas <code>$(commande)</code>, qui exécute une commande, <code>$((calcul))</code>, qui effectue un calcul entier, et <code>$&#123;variable}</code>, qui lit une variable. Les trois commencent par <code>$</code> mais n'ont rien à voir.</p></div>

<h2>8. Codes de retour, &amp;&amp; et ||</h2>
<h3>Le code de retour</h3>
<p>Toute commande se termine en renvoyant au shell un nombre entier compris entre 0 et 255, le code de retour (<em>exit status</em>). Par convention, <strong>0 signifie succès</strong> et toute autre valeur signale un échec, la valeur précise dépendant de la commande. La variable spéciale <code>$?</code> contient le code de la dernière commande exécutée.</p>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ ping -c 1 -W 1 10.10.10.10 &gt; /dev/null
adm.dupont@SRV-LNX01:~$ echo $?
0
adm.dupont@SRV-LNX01:~$ grep "x.inconnu" comptes.csv
adm.dupont@SRV-LNX01:~$ echo $?
1
adm.dupont@SRV-LNX01:~$ cmdinexistante
-bash: cmdinexistante : commande introuvable
adm.dupont@SRV-LNX01:~$ echo $?
127</pre>
<table>
  <thead><tr><th>Code</th><th>Signification usuelle</th></tr></thead>
  <tbody>
    <tr><td>0</td><td>Succès</td></tr>
    <tr><td>1</td><td>Échec général (pour <code>grep</code> : aucune ligne trouvée)</td></tr>
    <tr><td>2</td><td>Mauvaise utilisation (option invalide ; pour <code>grep</code> : fichier illisible)</td></tr>
    <tr><td>126</td><td>Fichier trouvé mais non exécutable (permissions, voir m03-c03)</td></tr>
    <tr><td>127</td><td>Commande introuvable (absente ou hors du <code>PATH</code>)</td></tr>
    <tr><td>130</td><td>Commande interrompue par <kbd>Ctrl</kbd>+<kbd>C</kbd> (128 + numéro du signal 2)</td></tr>
  </tbody>
</table>
<p>Le code de retour est ce qui permet à un script de prendre des décisions : il est la base des conditions du chapitre m04-c02. Lisez la section « EXIT STATUS » du manuel d'une commande (<code>man grep</code>) pour connaître ses codes.</p>

<h3>Enchaîner selon le résultat</h3>
<table>
  <thead><tr><th>Écriture</th><th>Comportement</th></tr></thead>
  <tbody>
    <tr><td><code>cmd1 ; cmd2</code></td><td>Exécute <code>cmd2</code> après <code>cmd1</code>, quel que soit le résultat</td></tr>
    <tr><td><code>cmd1 &amp;&amp; cmd2</code></td><td>Exécute <code>cmd2</code> seulement si <code>cmd1</code> a réussi (code 0)</td></tr>
    <tr><td><code>cmd1 || cmd2</code></td><td>Exécute <code>cmd2</code> seulement si <code>cmd1</code> a échoué (code non nul)</td></tr>
  </tbody>
</table>
<pre><code class="lang-bash">sudo apt update &amp;&amp; sudo apt full-upgrade -y      # n'installe que si la mise à jour des listes a réussi
cd /srv/partage || exit 1                          # dans un script : arrêt si le répertoire n'existe pas
ping -c 1 -W 1 10.10.10.10 &gt; /dev/null &amp;&amp; echo "SRV-DC01 répond" || echo "SRV-DC01 injoignable"
mkdir -p /srv/sauvegardes &amp;&amp; cp /etc/hosts /srv/sauvegardes/</code></pre>
<div class="callout warn"><strong>Piège : a &amp;&amp; b || c n'est pas un si-alors-sinon</strong><p>Dans <code>a &amp;&amp; b || c</code>, la commande <code>c</code> s'exécute si <code>a</code> échoue, mais aussi si <code>a</code> réussit et que <code>b</code> échoue. Avec un simple <code>echo</code> en position <code>b</code>, le risque est négligeable ; avec une vraie commande, utilisez la structure <code>if</code> présentée au chapitre m04-c02.</p></div>
<p>Dans un pipeline, le code de retour est par défaut celui de la <strong>dernière</strong> commande : <code>grep motif fichier-absent | sort</code> renvoie 0, car <code>sort</code> a réussi, même si <code>grep</code> a échoué. Bash conserve les codes de chaque étape dans le tableau <code>PIPESTATUS</code>, et l'option <code>set -o pipefail</code>, présentée au chapitre m04-c02, fait échouer le pipeline dès qu'une de ses commandes échoue.</p>

<div class="callout cas"><strong>Cas réel</strong><p>Chez un transporteur régional, une tâche nocturne exécutait <code>cd /srv/exports ; rm -f *.csv</code> pour purger d'anciens fichiers. Une nuit, le partage <code>/srv/exports</code> n'était pas monté : <code>cd</code> a échoué, et comme le point-virgule enchaîne sans condition, <code>rm</code> s'est exécuté dans le répertoire courant de la tâche, le répertoire personnel du compte de service, où étaient stockés des fichiers CSV de paramétrage. Écrire <code>cd /srv/exports &amp;&amp; rm -f ./*.csv</code> aurait suffi à empêcher la suppression. Les codes de retour ne sont pas un détail : ils sont la ceinture de sécurité de vos scripts.</p></div>

<h2>Conclusion</h2>
<p>Vous disposez maintenant des briques de base du shell : des variables protégées par des guillemets doubles, des redirections qui séparent résultats et erreurs, des pipes qui assemblent des filtres spécialisés, la substitution de commande pour capturer un résultat, et les codes de retour pour enchaîner les actions à bon escient. Trois réflexes résument ce chapitre : entourer les variables de guillemets, construire les pipelines pas à pas, et ne jamais enchaîner une commande destructrice sans vérifier le succès de la précédente. Le chapitre m04-c02 assemble ces briques dans des scripts réutilisables, avec des conditions, des boucles, des fonctions et une planification par cron. Le pendant PowerShell de ce chapitre, où le pipeline transporte des objets plutôt que du texte, fait l'objet du chapitre m04-c03.</p>
`,
  resume: [
    "Le terminal affiche, le shell interprète (variables, guillemets, redirections, caractères génériques) et la commande exécute ; Bash est le shell par défaut des distributions Linux d'entreprise.",
    "Une variable s'affecte sans espace autour du signe égal (NOM=valeur) et se lit avec $NOM ou ${NOM} ; export la transmet aux processus enfants.",
    "PATH liste les répertoires où le shell cherche les commandes, dans l'ordre ; on le complète (PATH=\"$PATH:/opt/bin\") sans jamais l'écraser, et le répertoire courant n'y figure pas.",
    "Les guillemets simples rendent tout littéral, les guillemets doubles laissent remplacer les variables ; il faut toujours entourer les variables de guillemets doubles.",
    "Chaque programme a trois flux : stdin (0), stdout (1) et stderr (2) ; > écrase, >> ajoute, 2> redirige les erreurs, > fichier 2>&1 regroupe tout, < lit un fichier, /dev/null absorbe.",
    "Le pipe | relie la sortie standard d'une commande à l'entrée de la suivante ; on construit un pipeline étape par étape.",
    "grep sélectionne des lignes, cut des colonnes, sort trie, uniq -c compte les doublons consécutifs, wc compte, head et tail extraient début et fin, tr remplace des caractères.",
    "awk traite des colonnes avec la structure condition { action } ; sed modifie un flux, notamment par substitution s/motif/remplacement/g ; sed -i modifie le fichier sur place.",
    "La substitution de commande $(commande) insère le résultat d'une commande ; la syntaxe avec accents graves est obsolète.",
    "Le code de retour vaut 0 en cas de succès ; $? le contient ; && enchaîne en cas de succès, || en cas d'échec, ; sans condition.",
    "Dans un pipeline, le code de retour est celui de la dernière commande, sauf avec set -o pipefail."
  ],
  glossaire: [
    { terme: "Shell", definition: "Interpréteur de commandes qui lit la ligne saisie, traite variables, guillemets et redirections, puis lance les programmes. Bash est le plus répandu sous Linux." },
    { terme: "Terminal", definition: "Fenêtre ou console qui affiche le texte et transmet les frappes au shell (Windows Terminal, console d'hyperviseur, client SSH)." },
    { terme: "Commande interne (builtin)", definition: "Instruction exécutée par le shell lui-même sans lancer de programme externe, comme cd, echo ou export." },
    { terme: "Variable d'environnement", definition: "Variable exportée, donc transmise à tous les processus lancés par le shell (HOME, USER, PATH, LANG)." },
    { terme: "PATH", definition: "Variable d'environnement listant, séparés par des deux-points, les répertoires où le shell cherche les commandes, dans l'ordre." },
    { terme: "Flux standard", definition: "Canal de communication ouvert pour chaque programme : entrée standard (0), sortie standard (1), sortie d'erreur (2)." },
    { terme: "Redirection", definition: "Opération du shell qui relie un flux standard à un fichier plutôt qu'au clavier ou à l'écran (>, >>, 2>, <)." },
    { terme: "Pipe (tube)", definition: "Opérateur | qui envoie la sortie standard d'une commande sur l'entrée standard de la suivante." },
    { terme: "Filtre", definition: "Commande qui lit du texte, le transforme et l'écrit sur sa sortie standard (grep, sort, cut, awk, sed)." },
    { terme: "Expression régulière", definition: "Motif décrivant un ensemble de chaînes de caractères (^ début de ligne, $ fin, . n'importe quel caractère, [0-9] un chiffre), utilisé par grep, sed et awk." },
    { terme: "Substitution de commande", definition: "Syntaxe $(commande) qui remplace l'expression par la sortie de la commande." },
    { terme: "Code de retour", definition: "Nombre de 0 à 255 renvoyé par une commande à la fin de son exécution ; 0 signifie succès. Il est lisible dans la variable $?." },
    { terme: "/dev/null", definition: "Fichier spécial de Linux qui absorbe tout ce qu'on y écrit ; on y redirige les sorties que l'on veut ignorer." },
    { terme: "Here document", definition: "Document en ligne : syntaxe << MOT qui fournit plusieurs lignes de texte en entrée d'une commande, jusqu'à la ligne MOT." }
  ],
  videos: [
    { type: "chaine", titre: "Xavki", detail: "Nombreuses vidéos en français sur Bash, les commandes Linux et l'automatisation ; rechercher sa série consacrée au scripting Bash." },
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels écrits et vidéo en français sur l'administration Linux et le scripting, adaptés au contexte d'entreprise." },
    { type: "recherche", titre: "redirection stdout stderr 2>&1 bash explication", detail: "Comprendre visuellement les descripteurs de fichiers et l'ordre des redirections." },
    { type: "recherche", titre: "commandes grep cut sort uniq pipe linux tutoriel", detail: "Démonstrations de pipelines de filtres sur des fichiers journaux réels." },
    { type: "recherche", titre: "awk sed débutant tutoriel français", detail: "Une première prise en main de awk et sed avec des exemples de substitution et d'extraction de colonnes." }
  ]
});

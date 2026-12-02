COURSE.registerChapter({
  id: "m03-c02",
  objectifs: [
    "Décrire le rôle des principaux répertoires de l'arborescence Linux (/etc, /var, /home, /usr, /opt, /tmp, /proc, /dev) selon la norme FHS",
    "Se déplacer dans l'arborescence avec des chemins absolus et relatifs à l'aide de pwd, cd et ls",
    "Créer, copier, déplacer, renommer et supprimer des fichiers et des répertoires sans perte de données accidentelle",
    "Consulter et identifier un fichier avec cat, less, head, tail, file et stat",
    "Distinguer un lien physique d'un lien symbolique et créer l'un ou l'autre avec ln",
    "Rechercher des fichiers avec find, locate et les caractères génériques",
    "Modifier un fichier de configuration avec nano ou vim et trouver seul l'aide d'une commande avec man et --help"
  ],
  prerequis: [
    "Chapitre m03-c01 : serveur Debian 13 SRV-LNX01 installé et accessible en console ou en SSH",
    "Savoir ouvrir une session avec le compte adm.dupont et utiliser sudo pour une commande d'administration"
  ],
  cours: `
<h2>Introduction : se repérer avant d'agir</h2>
<p>Vous savez maintenant installer un serveur Debian et vous y connecter. Avant de configurer quoi que ce soit, il faut savoir où se trouvent les choses : où sont rangés les fichiers de configuration, où un service écrit ses données, où l'on peut déposer un fichier temporaire sans gêner personne. Il faut aussi savoir manipuler ces fichiers avec précision, car sur un serveur il n'y a ni explorateur graphique ni corbeille : une commande mal tapée agit immédiatement et définitivement.</p>
<p>Ce chapitre vous donne les réflexes de base de tout administrateur Linux : comprendre l'arborescence, se déplacer, lister, copier, déplacer, supprimer, lire, rechercher et modifier des fichiers, et trouver seul la documentation d'une commande. Il s'appuie sur le serveur <strong>SRV-LNX01</strong> (10.10.10.30, Debian 13) de Transports Durand, sur lequel vous êtes connecté avec le compte <code>adm.dupont</code>. Les redirections, les pipes, les filtres comme <code>grep</code> et l'écriture de scripts sont traités dans le module suivant (voir m04-c01 et m04-c02) ; les droits d'accès affichés par <code>ls -l</code> sont détaillés en m03-c03.</p>
<div class="callout info"><strong>À savoir : messages en français ou en anglais</strong><p>SRV-LNX01 a été installé en français : beaucoup de commandes y affichent leurs messages traduits. Les sorties présentées dans ce chapitre sont données en anglais, la langue de la documentation et des forums. Pour obtenir la même chose, préfixez une commande par <code>LC_ALL=C</code> (par exemple <code>LC_ALL=C stat /etc/hostname</code>) : c'est aussi le moyen le plus rapide de copier un message d'erreur exact dans un moteur de recherche.</p></div>

<h2>1. Une arborescence unique</h2>
<h3>Tout part de la racine</h3>
<p>Sous Windows, chaque disque ou partition reçoit une lettre (<code>C:</code>, <code>D:</code>) et possède sa propre arborescence. Linux procède autrement : il n'existe qu'<strong>une seule arborescence</strong>, dont le sommet est la <strong>racine</strong>, notée <code>/</code>. Les autres disques, partitions, clés USB et partages réseau sont <strong>montés</strong> dans un répertoire de cette arborescence, appelé point de montage (le montage est détaillé en m03-c05). Pour l'utilisateur, ils apparaissent comme de simples répertoires.</p>
<p>Le séparateur entre les noms est la barre oblique <code>/</code>, et non la barre oblique inverse de Windows. Les noms sont <strong>sensibles à la casse</strong> : <code>Rapport.txt</code>, <code>rapport.txt</code> et <code>RAPPORT.TXT</code> sont trois fichiers différents qui peuvent coexister dans le même répertoire. Les espaces sont autorisés mais pénibles en ligne de commande ; sur un serveur, on les évite et on préfère le tiret ou le souligné.</p>
<p>Un principe guide tout le système : <strong>presque tout est un fichier</strong>. Un document est un fichier, un répertoire est un fichier spécial qui contient une liste de noms, un disque est représenté par un fichier dans <code>/dev</code>, et des informations sur le noyau et les processus se lisent comme des fichiers dans <code>/proc</code>. Les mêmes commandes servent donc à beaucoup de choses.</p>
<figure class="schema">
  <svg viewBox="0 0 660 300" role="img" aria-label="Arborescence Linux : la racine et ses principaux répertoires">
    <rect class="s-accent" x="290" y="15" width="80" height="36" rx="8"/>
    <text class="s-title" x="330" y="39" text-anchor="middle">/</text>
    <path class="s-line" d="M330 51 V75 M45 75 H615 M45 75 V95 M125 75 V95 M205 75 V95 M285 75 V95 M365 75 V95 M445 75 V95 M525 75 V95 M615 75 V95"/>
    <rect class="s-warm" x="10" y="95" width="70" height="34" rx="6"/>
    <text class="s-text" x="45" y="117" text-anchor="middle">/etc</text>
    <rect class="s-box" x="90" y="95" width="70" height="34" rx="6"/>
    <text class="s-text" x="125" y="117" text-anchor="middle">/home</text>
    <rect class="s-box" x="170" y="95" width="70" height="34" rx="6"/>
    <text class="s-text" x="205" y="117" text-anchor="middle">/var</text>
    <rect class="s-box" x="250" y="95" width="70" height="34" rx="6"/>
    <text class="s-text" x="285" y="117" text-anchor="middle">/usr</text>
    <rect class="s-box" x="330" y="95" width="70" height="34" rx="6"/>
    <text class="s-text" x="365" y="117" text-anchor="middle">/tmp</text>
    <rect class="s-ok" x="410" y="95" width="70" height="34" rx="6"/>
    <text class="s-text" x="445" y="117" text-anchor="middle">/dev</text>
    <rect class="s-ok" x="490" y="95" width="70" height="34" rx="6"/>
    <text class="s-text" x="525" y="117" text-anchor="middle">/proc</text>
    <rect class="s-box" x="580" y="95" width="70" height="34" rx="6"/>
    <text class="s-text" x="615" y="117" text-anchor="middle">/opt</text>
    <path class="s-line" d="M45 129 V160 M125 129 V160 M205 129 V160 M285 129 V160"/>
    <text class="s-small" x="45" y="176" text-anchor="middle">ssh/</text>
    <text class="s-small" x="45" y="192" text-anchor="middle">hostname</text>
    <text class="s-small" x="45" y="208" text-anchor="middle">passwd</text>
    <text class="s-small" x="125" y="176" text-anchor="middle">adm.dupont/</text>
    <text class="s-small" x="125" y="192" text-anchor="middle">j.martin/</text>
    <text class="s-small" x="205" y="176" text-anchor="middle">log/</text>
    <text class="s-small" x="205" y="192" text-anchor="middle">lib/</text>
    <text class="s-small" x="205" y="208" text-anchor="middle">www/</text>
    <text class="s-small" x="285" y="176" text-anchor="middle">bin/</text>
    <text class="s-small" x="285" y="192" text-anchor="middle">share/</text>
    <text class="s-small" x="285" y="208" text-anchor="middle">local/</text>
    <text class="s-small" x="445" y="160" text-anchor="middle">sda, null</text>
    <text class="s-small" x="525" y="160" text-anchor="middle">cpuinfo, 1/</text>
    <text class="s-small" x="330" y="250" text-anchor="middle">Orange : configuration · Vert : systèmes de fichiers virtuels créés par le noyau</text>
    <text class="s-small" x="330" y="270" text-anchor="middle">Un second disque n'a pas de lettre : il est monté dans un répertoire (par exemple /srv/donnees)</text>
  </svg>
  <figcaption>L'arborescence unique de Linux. Chaque répertoire de premier niveau a un rôle défini par la norme FHS.</figcaption>
</figure>

<h2>2. La norme FHS : à chaque répertoire son rôle</h2>
<p>La <strong>norme de hiérarchie du système de fichiers</strong> (<em>Filesystem Hierarchy Standard</em>, FHS) fixe le rôle des répertoires de premier niveau. Toutes les distributions la suivent dans les grandes lignes : un administrateur qui la connaît sait où chercher sur n'importe quel serveur Linux.</p>
<table>
  <thead><tr><th>Répertoire</th><th>Contenu</th><th>Exemple sur SRV-LNX01</th></tr></thead>
  <tbody>
    <tr><td><code>/etc</code></td><td>Fichiers de configuration du système et des services, au format texte</td><td><code>/etc/hostname</code>, <code>/etc/ssh/sshd_config</code></td></tr>
    <tr><td><code>/home</code></td><td>Répertoires personnels des utilisateurs</td><td><code>/home/adm.dupont</code></td></tr>
    <tr><td><code>/root</code></td><td>Répertoire personnel du compte root (hors de <code>/home</code>)</td><td>scripts et notes de l'administrateur</td></tr>
    <tr><td><code>/var</code></td><td>Données <strong>variables</strong> : journaux, files d'attente, bases, caches, sites web</td><td><code>/var/log</code>, <code>/var/lib</code>, <code>/var/cache/apt</code>, <code>/var/www</code></td></tr>
    <tr><td><code>/usr</code></td><td>Programmes, bibliothèques et documentation installés par les paquets ; contenu statique</td><td><code>/usr/bin/ls</code>, <code>/usr/share/doc</code></td></tr>
    <tr><td><code>/usr/local</code></td><td>Logiciels et scripts installés à la main par l'administrateur, hors paquets</td><td><code>/usr/local/bin</code>, <code>/usr/local/sbin</code></td></tr>
    <tr><td><code>/opt</code></td><td>Applications tierces livrées en bloc par un éditeur</td><td>un agent de sauvegarde, un logiciel métier</td></tr>
    <tr><td><code>/tmp</code></td><td>Fichiers temporaires, accessibles à tous, effacés au redémarrage</td><td>extraction ponctuelle d'une archive</td></tr>
    <tr><td><code>/dev</code></td><td>Fichiers spéciaux représentant les périphériques</td><td><code>/dev/sda</code> (premier disque), <code>/dev/null</code></td></tr>
    <tr><td><code>/proc</code> et <code>/sys</code></td><td>Systèmes de fichiers virtuels exposés par le noyau : processus, matériel, paramètres</td><td><code>/proc/cpuinfo</code>, <code>/proc/meminfo</code></td></tr>
    <tr><td><code>/boot</code></td><td>Noyau, image de démarrage initiale et configuration de GRUB</td><td><code>/boot/vmlinuz-6.12...</code></td></tr>
    <tr><td><code>/run</code></td><td>Données d'exécution (fichiers de PID, sockets), en mémoire, recréées à chaque démarrage</td><td><code>/run/sshd.pid</code></td></tr>
    <tr><td><code>/srv</code></td><td>Données servies par le serveur (choix laissé à l'administrateur)</td><td>un partage de fichiers, un dépôt</td></tr>
    <tr><td><code>/mnt</code> et <code>/media</code></td><td>Points de montage temporaires (manuels) et des supports amovibles</td><td>une clé USB, un disque de dépannage</td></tr>
  </tbody>
</table>
<h3>Les répertoires à connaître par cœur</h3>
<p><strong>/etc</strong> est le répertoire de l'administrateur : toute la configuration y est stockée sous forme de fichiers texte lisibles et modifiables avec un éditeur. Sauvegarder <code>/etc</code>, c'est sauvegarder l'essentiel du paramétrage d'un serveur. <strong>/var</strong> grossit avec le temps : journaux dans <code>/var/log</code>, données des services dans <code>/var/lib</code> (bases de données, état des paquets), cache des paquets téléchargés dans <code>/var/cache/apt</code>. C'est lui qu'il faut surveiller quand un disque se remplit. <strong>/usr</strong> contient les programmes : on n'y modifie rien à la main, car les paquets l'écrasent à chaque mise à jour ; vos propres scripts vont dans <code>/usr/local</code>.</p>
<p><strong>/proc</strong> ne contient aucun fichier stocké sur disque. Quand vous lisez <code>/proc/meminfo</code>, c'est le noyau qui fabrique le contenu à la volée. Chaque processus y possède un répertoire portant son numéro (voir m03-c05). De même, <code>/dev/null</code> est un « trou noir » qui avale tout ce qu'on y écrit, et <code>/dev/sda</code> représente le premier disque tout entier : écrire dedans sans précaution détruit son contenu.</p>
<div class="callout info"><strong>À savoir : les évolutions récentes de Debian</strong><p>Depuis Debian 12, les anciens répertoires <code>/bin</code>, <code>/sbin</code> et <code>/lib</code> ne sont plus que des <strong>liens symboliques</strong> vers <code>/usr/bin</code>, <code>/usr/sbin</code> et <code>/usr/lib</code> (fusion de <code>/usr</code>, ou <em>merged /usr</em>) : <code>/bin/ls</code> et <code>/usr/bin/ls</code> désignent le même programme. Sur une installation neuve de Debian 13, <code>/tmp</code> est par ailleurs stocké <strong>en mémoire</strong> (système de fichiers <em>tmpfs</em>) : son contenu disparaît au redémarrage et sa taille est limitée par une fraction de la mémoire vive. Les fichiers temporaires sont aussi purgés automatiquement au bout de quelques jours. Ne déposez donc jamais dans <code>/tmp</code> un fichier que vous voulez conserver ; <code>/var/tmp</code> survit aux redémarrages.</p></div>
<pre><code class="lang-bash">ls -F /            # contenu de la racine ; -F ajoute / aux répertoires et @ aux liens
ls -ld /bin        # -d : informations sur le lien lui-même, pas sur son contenu
findmnt /tmp       # sur quel système de fichiers /tmp est-il monté ?</code></pre>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ ls -F /
bin@   dev/   home/        initrd.img.old@  lib64@       media/  opt/   root/  sbin@  sys/  usr/  vmlinuz@
boot/  etc/   initrd.img@  lib@             lost+found/  mnt/    proc/  run/   srv/   tmp/  var/  vmlinuz.old@
adm.dupont@SRV-LNX01:~$ ls -ld /bin
lrwxrwxrwx 1 root root 7 Oct  2 14:03 /bin -&gt; usr/bin
adm.dupont@SRV-LNX01:~$ findmnt /tmp
TARGET SOURCE FSTYPE OPTIONS
/tmp   tmpfs  tmpfs  rw,nosuid,nodev,size=1007308k,nr_inodes=1048576,inode64</pre>

<h2>3. Se déplacer : chemins absolus et relatifs</h2>
<h3>Le répertoire courant</h3>
<p>À tout moment, le shell se trouve dans un <strong>répertoire courant</strong> (ou répertoire de travail). La commande <code>pwd</code> (<em>print working directory</em>) l'affiche. Après la connexion, c'est votre <strong>répertoire personnel</strong>, <code>/home/adm.dupont</code>, que l'invite abrège en <code>~</code>. La commande <code>cd</code> (<em>change directory</em>) change de répertoire courant.</p>
<h3>Deux façons de désigner un fichier</h3>
<ul>
  <li>Un <strong>chemin absolu</strong> commence par <code>/</code> : il part de la racine et désigne le même fichier quel que soit le répertoire courant. Exemple : <code>/etc/ssh/sshd_config</code>.</li>
  <li>Un <strong>chemin relatif</strong> ne commence pas par <code>/</code> : il part du répertoire courant. Depuis <code>/etc</code>, le chemin relatif <code>ssh/sshd_config</code> désigne le même fichier.</li>
</ul>
<p>Quelques notations spéciales complètent ces chemins : <code>.</code> désigne le répertoire courant, <code>..</code> le répertoire parent, <code>~</code> votre répertoire personnel et <code>~j.martin</code> celui de l'utilisateur <code>j.martin</code>. Enfin, <code>cd -</code> revient au répertoire précédent, et <code>cd</code> seul ramène au répertoire personnel.</p>
<figure class="schema">
  <svg viewBox="0 0 660 260" role="img" aria-label="Chemin absolu et chemin relatif vers le même fichier">
    <rect class="s-accent" x="20" y="20" width="60" height="32" rx="6"/>
    <text class="s-text" x="50" y="41" text-anchor="middle">/</text>
    <rect class="s-box" x="130" y="20" width="90" height="32" rx="6"/>
    <text class="s-text" x="175" y="41" text-anchor="middle">var</text>
    <rect class="s-box" x="270" y="20" width="90" height="32" rx="6"/>
    <text class="s-text" x="315" y="41" text-anchor="middle">log</text>
    <rect class="s-ok" x="410" y="20" width="110" height="32" rx="6"/>
    <text class="s-text" x="465" y="41" text-anchor="middle">dpkg.log</text>
    <path class="s-line-accent" d="M80 36 H130 M220 36 H270 M360 36 H410"/>
    <text class="s-small" x="270" y="78" text-anchor="middle">Chemin absolu : /var/log/dpkg.log (valable depuis n'importe où)</text>
    <rect class="s-box" x="130" y="120" width="90" height="32" rx="6"/>
    <text class="s-text" x="175" y="141" text-anchor="middle">home</text>
    <rect class="s-warm" x="270" y="120" width="120" height="32" rx="6"/>
    <text class="s-text" x="330" y="141" text-anchor="middle">adm.dupont</text>
    <path class="s-line" d="M50 52 V136 H130 M220 136 H270"/>
    <text class="s-small" x="330" y="172" text-anchor="middle">répertoire courant (~)</text>
    <path class="s-line-accent" d="M330 152 V200 H175 V200 M175 200 V52"/>
    <text class="s-small" x="330" y="225" text-anchor="middle">Chemin relatif depuis ~ : ../../var/log/dpkg.log</text>
    <text class="s-small" x="330" y="245" text-anchor="middle">(remonter deux fois avec .. jusqu'à la racine, puis redescendre)</text>
  </svg>
  <figcaption>Le même fichier désigné par un chemin absolu, qui part de la racine, et par un chemin relatif, qui part du répertoire courant.</figcaption>
</figure>
<pre><code class="lang-bash">pwd                  # /home/adm.dupont
cd /var/log          # chemin absolu
pwd                  # /var/log
cd ..                # remonte d'un niveau : /var
cd lib/apt           # chemin relatif : /var/lib/apt
cd -                 # retour au répertoire précédent : /var
cd                   # retour au répertoire personnel
cd ~/scripts         # répertoire scripts du répertoire personnel (s'il existe)</code></pre>
<div class="callout tip"><strong>Astuce de pro : la complétion</strong><p>Ne tapez jamais un chemin en entier : saisissez les premières lettres puis appuyez sur <kbd>Tab</kbd>. Bash complète le nom s'il est unique ; un second appui sur <kbd>Tab</kbd> affiche les possibilités s'il y en a plusieurs. Vous gagnez du temps et, surtout, vous évitez les fautes de frappe : si la complétion ne propose rien, c'est que le chemin n'existe pas. Dans un script ou une documentation, préférez toujours les chemins absolus, qui ne dépendent pas de l'endroit d'où l'on part.</p></div>

<h2>4. Lister le contenu d'un répertoire avec ls</h2>
<p>La commande <code>ls</code> (<em>list</em>) affiche le contenu d'un répertoire, le répertoire courant par défaut. Ses options se combinent :</p>
<table>
  <thead><tr><th>Option</th><th>Effet</th></tr></thead>
  <tbody>
    <tr><td><code>-l</code></td><td>format long : type, droits, propriétaire, taille, date de modification</td></tr>
    <tr><td><code>-a</code></td><td>affiche aussi les fichiers cachés (dont le nom commence par un point)</td></tr>
    <tr><td><code>-h</code></td><td>tailles lisibles (K, M, G) avec <code>-l</code></td></tr>
    <tr><td><code>-t</code> / <code>-r</code></td><td>tri par date de modification (plus récent en tête) / ordre inversé</td></tr>
    <tr><td><code>-d</code></td><td>affiche le répertoire lui-même et non son contenu</td></tr>
    <tr><td><code>-R</code></td><td>parcourt récursivement les sous-répertoires</td></tr>
    <tr><td><code>-i</code></td><td>affiche le numéro d'inode (voir la section 7)</td></tr>
  </tbody>
</table>
<p>Sous Linux, un fichier est <strong>caché</strong> simplement parce que son nom commence par un point. Il n'y a pas d'attribut « caché » comme sous Windows. Les fichiers de configuration personnels sont cachés pour ne pas encombrer l'affichage : <code>.bashrc</code> (configuration de Bash), <code>.profile</code>, <code>.ssh/</code> (clés SSH, voir m03-c06).</p>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ ls -lah
total 28K
drwx------ 3 adm.dupont adm.dupont 4.0K Nov 18 09:41 .
drwxr-xr-x 4 root       root       4.0K Oct  2 15:20 ..
-rw------- 1 adm.dupont adm.dupont  412 Nov 18 09:52 .bash_history
-rw-r--r-- 1 adm.dupont adm.dupont  220 Oct  2 15:20 .bash_logout
-rw-r--r-- 1 adm.dupont adm.dupont 3.5K Oct  2 15:20 .bashrc
-rw-r--r-- 1 adm.dupont adm.dupont  807 Oct  2 15:20 .profile
drwxr-xr-x 2 adm.dupont adm.dupont 4.0K Nov 18 09:41 scripts</pre>
<p>Lisez une ligne du format long de gauche à droite :</p>
<pre class="schema">
 -rw-r--r--  1  adm.dupont  adm.dupont  3.5K  Oct  2 15:20  .bashrc
 │└───┬───┘  │  └───┬────┘  └───┬────┘  └┬─┘  └─────┬────┘  └──┬──┘
 │  droits   │  propriétaire  groupe   taille  date de modif.  nom
 │ (m03-c03) nombre de liens physiques (section 7)
 type : - fichier ordinaire, d répertoire, l lien symbolique,
        b périphérique bloc (disque), c périphérique caractère
</pre>

<h2>5. Créer, copier, déplacer et supprimer</h2>
<h3>Créer des fichiers et des répertoires</h3>
<ul>
  <li><code>mkdir nom</code> crée un répertoire ; <code>mkdir -p a/b/c</code> crée toute la chaîne de répertoires manquants et ne signale pas d'erreur si elle existe déjà.</li>
  <li><code>touch fichier</code> crée un fichier vide s'il n'existe pas ; s'il existe, il met seulement à jour sa date de modification.</li>
  <li><code>rmdir nom</code> supprime un répertoire, à condition qu'il soit vide.</li>
</ul>
<h3>Copier avec cp</h3>
<p><code>cp source destination</code> copie un fichier. Si la destination est un répertoire existant, la copie y est placée avec le même nom. Les options essentielles :</p>
<ul>
  <li><code>-r</code> (ou <code>-R</code>) copie un répertoire et tout son contenu, récursivement ;</li>
  <li><code>-p</code> préserve les droits, le propriétaire et les dates ; <code>-a</code> (archive) combine <code>-r</code>, <code>-p</code> et la conservation des liens symboliques : c'est l'option à utiliser pour une copie de sauvegarde fidèle ;</li>
  <li><code>-i</code> demande confirmation avant d'écraser un fichier existant (par défaut, <code>cp</code> écrase sans prévenir) ;</li>
  <li><code>-v</code> affiche chaque fichier copié.</li>
</ul>
<h3>Déplacer et renommer avec mv</h3>
<p><code>mv</code> (<em>move</em>) déplace un fichier ou un répertoire. Il n'existe pas de commande « renommer » : renommer, c'est déplacer vers un nouveau nom dans le même répertoire. Comme <code>cp</code>, <code>mv</code> écrase silencieusement une destination existante, sauf avec <code>-i</code>. À l'intérieur d'un même système de fichiers, un déplacement est instantané même pour des gigaoctets, car seul le nom change ; entre deux systèmes de fichiers, <code>mv</code> copie puis supprime l'original.</p>
<h3>Supprimer avec rm</h3>
<p><code>rm fichier</code> supprime un fichier ; <code>rm -r repertoire</code> supprime un répertoire et tout son contenu ; <code>-f</code> (<em>force</em>) supprime sans poser de question et sans signaler les fichiers absents ; <code>-i</code> demande confirmation pour chaque fichier. <strong>Il n'y a pas de corbeille</strong> en ligne de commande : un fichier supprimé ne se récupère que depuis une sauvegarde.</p>
<pre><code class="lang-bash">mkdir -p ~/scripts/archives                           # crée scripts puis archives
touch ~/scripts/notes.txt                             # fichier vide
cp /etc/hostname ~/scripts/                           # copie dans le répertoire scripts
cp -a ~/scripts ~/scripts-sauvegarde                  # copie fidèle et récursive
mv ~/scripts/notes.txt ~/scripts/notes-installation.txt   # renomme
mv ~/scripts/notes-installation.txt ~/scripts/archives/   # déplace
rm -i ~/scripts/hostname                              # supprime en demandant confirmation
rm -r ~/scripts-sauvegarde                            # supprime le répertoire et son contenu
rmdir ~/scripts/archives                              # échoue : le répertoire n'est pas vide</code></pre>
<div class="callout warn"><strong>Piège : rm -rf et les chemins incomplets</strong><p><code>rm -rf</code> ne demande rien et ne pardonne rien. Une espace mal placée suffit : <code>rm -rf / tmp/essai</code> (avec une espace après la première barre oblique) demande de supprimer la racine <em>et</em> <code>tmp/essai</code>. Les versions récentes de <code>rm</code> refusent de traiter <code>/</code> lui-même, mais pas <code>/*</code> ni <code>/var</code>. Avant toute suppression récursive : affichez d'abord la cible avec <code>ls</code>, vérifiez votre répertoire courant avec <code>pwd</code>, préférez les chemins absolus, et ne travaillez en root (<code>sudo</code>) que si c'est nécessaire.</p></div>
<div class="callout cas"><strong>Cas réel</strong><p>Un script de purge, écrit à la hâte sur le serveur de fichiers d'un cabinet comptable, contient la ligne <code>rm -rf "$DOSSIER"/*</code>. Le jour où la variable <code>DOSSIER</code> n'est pas renseignée (fichier de paramètres absent après une migration), la commande devient <code>rm -rf /*</code>, exécutée par root depuis une tâche planifiée. Le serveur est détruit en quelques secondes ; la restauration complète prend une journée et demie. La parade est double : ne jamais lancer une suppression récursive sur un chemin construit sans l'avoir vérifié, et protéger les scripts contre les variables vides (option <code>set -u</code> et tests, voir m04-c02).</p></div>
<h3>Copier avant de modifier</h3>
<p>Avant de modifier un fichier de configuration, un professionnel en garde une copie datée, à côté de l'original. En cas d'erreur, le retour arrière est immédiat :</p>
<pre><code class="lang-bash">sudo cp -a /etc/ssh/sshd_config /etc/ssh/sshd_config.2026-11-18.bak
ls -l /etc/ssh/sshd_config*        # vérifier que la copie existe</code></pre>

<h2>6. Lire et identifier un fichier</h2>
<h3>cat, less, head et tail</h3>
<ul>
  <li><code>cat fichier</code> affiche tout le contenu d'un coup. Idéal pour un fichier court comme <code>/etc/hostname</code> ; inutilisable pour un fichier de milliers de lignes, qui défile hors de l'écran. L'option <code>-n</code> numérote les lignes.</li>
  <li><code>less fichier</code> affiche le fichier page par page. C'est l'outil de lecture par défaut, aussi utilisé par <code>man</code>.</li>
  <li><code>head fichier</code> affiche les 10 premières lignes, <code>tail fichier</code> les 10 dernières ; <code>-n 30</code> change ce nombre.</li>
  <li><code>tail -f fichier</code> (<em>follow</em>) affiche les dernières lignes puis reste à l'écoute et affiche chaque nouvelle ligne au moment où elle est écrite. C'est le moyen de suivre en direct un journal pendant que l'on reproduit un problème ; <kbd>Ctrl</kbd>+<kbd>C</kbd> arrête le suivi. Les journaux gérés par systemd se suivent avec <code>journalctl -f</code> (voir m03-c04), et l'usage de <code>head</code> et <code>tail</code> dans les pipes est vu en m04-c01.</li>
</ul>
<table>
  <thead><tr><th>Touche dans less</th><th>Action</th></tr></thead>
  <tbody>
    <tr><td><kbd>Espace</kbd> / <kbd>b</kbd></td><td>page suivante / page précédente</td></tr>
    <tr><td>flèches</td><td>ligne par ligne</td></tr>
    <tr><td><kbd>g</kbd> / <kbd>G</kbd></td><td>début / fin du fichier</td></tr>
    <tr><td><kbd>/</kbd>motif puis <kbd>Entrée</kbd></td><td>rechercher vers le bas ; <kbd>n</kbd> occurrence suivante, <kbd>N</kbd> précédente</td></tr>
    <tr><td><kbd>F</kbd></td><td>suivre la fin du fichier comme <code>tail -f</code> (<kbd>Ctrl</kbd>+<kbd>C</kbd> pour revenir)</td></tr>
    <tr><td><kbd>q</kbd></td><td>quitter</td></tr>
  </tbody>
</table>
<pre><code class="lang-bash">cat /etc/hostname                  # fichier d'une ligne
cat -n /etc/hosts                  # avec numéros de ligne
less /etc/passwd                   # lecture paginée
head -n 5 /etc/passwd              # les 5 premières lignes
sudo tail -n 20 /var/log/dpkg.log  # les 20 derniers paquets installés ou modifiés
sudo tail -f /var/log/dpkg.log     # suivi en direct (Ctrl+C pour arrêter)</code></pre>
<div class="callout info"><strong>À savoir : où sont les journaux ?</strong><p>Sur les anciennes installations de Debian (jusqu'à Debian 11), le service rsyslog écrivait les messages du système dans des fichiers texte comme <code>/var/log/syslog</code> et <code>/var/log/auth.log</code>. Depuis Debian 12, rsyslog n'est plus installé par défaut : la plupart des messages ne sont conservés que dans le journal de systemd, consulté avec <code>journalctl</code> (voir m03-c04). Vous trouverez encore dans <code>/var/log</code> les fichiers propres à certains logiciels, comme <code>dpkg.log</code> (historique des paquets) et, plus tard, les journaux d'accès et d'erreurs de nginx.</p></div>
<h3>file et stat : identifier un fichier</h3>
<p>Linux ne se fie pas à l'extension d'un fichier : un fichier nommé <code>rapport.pdf</code> peut très bien être un texte ou une archive. La commande <code>file</code> examine le contenu et en déduit la nature réelle. La commande <code>stat</code> affiche toutes les métadonnées d'un fichier : taille, numéro d'inode, nombre de liens, droits en notation octale et symbolique, propriétaire, et les dates.</p>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ file /etc/hostname /usr/bin/ls /bin /dev/sda
/etc/hostname: ASCII text
/usr/bin/ls:   ELF 64-bit LSB pie executable, x86-64, version 1 (SYSV), dynamically linked, interpreter /lib64/ld-linux-x86-64.so.2, BuildID[sha1]=..., for GNU/Linux 3.2.0, stripped
/bin:          symbolic link to usr/bin
/dev/sda:      block special (8/0)
adm.dupont@SRV-LNX01:~$ stat /etc/hostname
  File: /etc/hostname
  Size: 10        	Blocks: 8          IO Block: 4096   regular file
Device: 254,0	Inode: 1048602     Links: 1
Access: (0644/-rw-r--r--)  Uid: (    0/    root)   Gid: (    0/    root)
Access: 2026-11-18 08:12:44.512345678 +0100
Modify: 2026-10-02 14:03:10.123456789 +0200
Change: 2026-10-02 14:03:10.123456789 +0200
 Birth: 2026-10-02 14:03:10.123456789 +0200</pre>
<p>Les trois dates ont des sens distincts : <strong>Access</strong> est le dernier accès en lecture (mis à jour de façon économe par le système, donc peu fiable), <strong>Modify</strong> la dernière modification du contenu, celle qu'affiche <code>ls -l</code>, et <strong>Change</strong> la dernière modification des métadonnées (droits, propriétaire, nombre de liens). <strong>Birth</strong>, la date de création, n'est disponible que sur les systèmes de fichiers qui l'enregistrent, comme ext4.</p>

<h2>7. Inodes, liens physiques et liens symboliques</h2>
<h3>Le nom n'est pas le fichier</h3>
<p>Sur un système de fichiers Linux, un fichier est décrit par un <strong>inode</strong> : une structure numérotée qui contient ses métadonnées (taille, propriétaire, droits, dates) et l'emplacement de ses données sur le disque. L'inode ne contient <em>pas</em> le nom. Le nom est stocké dans le répertoire, qui n'est qu'une table associant des noms à des numéros d'inode. Cette séparation explique les deux sortes de liens.</p>
<figure class="schema">
  <svg viewBox="0 0 660 270" role="img" aria-label="Lien physique et lien symbolique : deux noms vers le même inode, ou un nom qui contient un chemin">
    <text class="s-title" x="165" y="24" text-anchor="middle">Lien physique</text>
    <rect class="s-box" x="20" y="40" width="130" height="34" rx="6"/>
    <text class="s-text" x="85" y="62" text-anchor="middle">tournees.csv</text>
    <rect class="s-box" x="180" y="40" width="130" height="34" rx="6"/>
    <text class="s-text" x="245" y="62" text-anchor="middle">copie-dure.csv</text>
    <rect class="s-accent" x="95" y="120" width="140" height="44" rx="8"/>
    <text class="s-text" x="165" y="140" text-anchor="middle">inode 1310740</text>
    <text class="s-small" x="165" y="156" text-anchor="middle">liens : 2</text>
    <rect class="s-ok" x="95" y="200" width="140" height="40" rx="8"/>
    <text class="s-text" x="165" y="225" text-anchor="middle">données</text>
    <path class="s-line-accent" d="M85 74 L150 120 M245 74 L180 120 M165 164 V200"/>
    <text class="s-title" x="495" y="24" text-anchor="middle">Lien symbolique</text>
    <rect class="s-warm" x="360" y="40" width="130" height="34" rx="6"/>
    <text class="s-text" x="425" y="62" text-anchor="middle">raccourci.csv</text>
    <rect class="s-box" x="510" y="40" width="130" height="34" rx="6"/>
    <text class="s-text" x="575" y="62" text-anchor="middle">tournees.csv</text>
    <rect class="s-box" x="360" y="120" width="130" height="44" rx="8"/>
    <text class="s-text" x="425" y="140" text-anchor="middle">inode propre</text>
    <text class="s-small" x="425" y="156" text-anchor="middle">contient un chemin</text>
    <rect class="s-accent" x="510" y="120" width="130" height="44" rx="8"/>
    <text class="s-text" x="575" y="140" text-anchor="middle">inode 1310740</text>
    <text class="s-small" x="575" y="156" text-anchor="middle">données</text>
    <path class="s-line" d="M425 74 V120 M575 74 V120"/>
    <path class="s-line-accent" d="M490 142 H510"/>
    <text class="s-small" x="500" y="200" text-anchor="middle">Si tournees.csv est supprimé,</text>
    <text class="s-small" x="500" y="216" text-anchor="middle">le lien symbolique devient cassé.</text>
    <text class="s-small" x="165" y="262" text-anchor="middle">Données libérées au dernier nom supprimé.</text>
  </svg>
  <figcaption>Un lien physique est un second nom pour le même inode ; un lien symbolique est un petit fichier qui contient le chemin d'un autre fichier.</figcaption>
</figure>
<h3>Le lien physique</h3>
<p>Un <strong>lien physique</strong> (<em>hard link</em>), créé par <code>ln cible nom</code>, ajoute un second nom pointant vers le <strong>même inode</strong>. Les deux noms sont strictement équivalents : aucun n'est « l'original ». Le compteur de liens de l'inode passe à 2, et les données ne sont effacées du disque que lorsque le dernier nom est supprimé. Un lien physique ne peut pas désigner un répertoire et ne peut pas traverser deux systèmes de fichiers, puisqu'un numéro d'inode n'a de sens qu'à l'intérieur d'un système de fichiers.</p>
<h3>Le lien symbolique</h3>
<p>Un <strong>lien symbolique</strong> (<em>symbolic link</em>, ou <em>symlink</em>), créé par <code>ln -s cible nom</code>, est un petit fichier distinct qui contient le <strong>chemin</strong> de sa cible, à la manière d'un raccourci. Il peut désigner un répertoire, se trouver sur un autre système de fichiers, et même pointer vers une cible qui n'existe pas encore. Si la cible est supprimée ou renommée, le lien devient <strong>cassé</strong> (<em>dangling</em>). <code>ls -l</code> l'affiche avec le type <code>l</code> et une flèche vers la cible.</p>
<pre><code class="lang-bash">cd ~/scripts
touch tournees.csv
ln tournees.csv copie-dure.csv          # lien physique
ln -s tournees.csv raccourci.csv        # lien symbolique (chemin relatif à l'emplacement du lien)
ls -li                                  # -i : numéros d'inode</code></pre>
<pre class="terminal">adm.dupont@SRV-LNX01:~/scripts$ ls -li
total 0
1310740 -rw-r--r-- 2 adm.dupont adm.dupont  0 Nov 18 10:05 copie-dure.csv
1310748 lrwxrwxrwx 1 adm.dupont adm.dupont 12 Nov 18 10:05 raccourci.csv -&gt; tournees.csv
1310740 -rw-r--r-- 2 adm.dupont adm.dupont  0 Nov 18 10:05 tournees.csv</pre>
<table>
  <thead><tr><th>Critère</th><th>Lien physique (<code>ln</code>)</th><th>Lien symbolique (<code>ln -s</code>)</th></tr></thead>
  <tbody>
    <tr><td>Inode</td><td>le même que la cible</td><td>un inode propre</td></tr>
    <tr><td>Vers un répertoire</td><td>non</td><td>oui</td></tr>
    <tr><td>Entre deux systèmes de fichiers</td><td>non</td><td>oui</td></tr>
    <tr><td>Si la cible est supprimée</td><td>les données restent accessibles par l'autre nom</td><td>le lien est cassé</td></tr>
    <tr><td>Usage typique</td><td>sauvegardes par instantanés (rsync, voir m12-c03)</td><td>versions de logiciels, activation de configurations, <code>/bin</code> vers <code>/usr/bin</code></td></tr>
  </tbody>
</table>
<p>En administration, le lien symbolique est de loin le plus courant. Un exemple que vous retrouverez avec nginx (voir m03-c04) : les sites configurés sont décrits dans <code>/etc/nginx/sites-available/</code> et activés par un lien symbolique placé dans <code>/etc/nginx/sites-enabled/</code>. Désactiver un site revient à supprimer le lien, sans toucher au fichier de configuration. Notez que <code>rm</code> sur un lien symbolique supprime le lien, jamais la cible.</p>

<h2>8. Les caractères génériques</h2>
<p>Les <strong>caractères génériques</strong> (<em>wildcards</em>, ou motifs de <em>globbing</em>) désignent plusieurs fichiers d'un coup. C'est le shell qui les remplace par la liste des noms correspondants avant de lancer la commande (voir m04-c01 pour la protection par les guillemets).</p>
<table>
  <thead><tr><th>Motif</th><th>Correspond à</th><th>Exemple</th></tr></thead>
  <tbody>
    <tr><td><code>*</code></td><td>n'importe quelle suite de caractères, y compris vide</td><td><code>*.conf</code> : tous les fichiers finissant par .conf</td></tr>
    <tr><td><code>?</code></td><td>exactement un caractère</td><td><code>rapport-?.txt</code> : rapport-1.txt, rapport-A.txt</td></tr>
    <tr><td><code>[abc]</code>, <code>[0-9]</code></td><td>un caractère parmi ceux de la liste ou de l'intervalle</td><td><code>sd[ab]</code> : sda et sdb</td></tr>
    <tr><td><code>[!0-9]</code></td><td>un caractère qui n'est <em>pas</em> dans la liste</td><td><code>[!.]*</code> : noms ne commençant pas par un point</td></tr>
    <tr><td><code>{a,b}</code></td><td>développement d'accolades : génère chaque variante, que le fichier existe ou non</td><td><code>mkdir -p projet/{doc,src,tests}</code></td></tr>
  </tbody>
</table>
<p>Deux règles évitent les mauvaises surprises. D'abord, <code>*</code> n'inclut pas les fichiers cachés : <code>ls *</code> n'affiche pas <code>.bashrc</code>. Ensuite, testez toujours un motif avec <code>ls</code> ou <code>echo</code> avant de l'utiliser avec <code>rm</code> ou <code>mv</code> : vous voyez ainsi exactement la liste des fichiers concernés.</p>
<pre><code class="lang-bash">ls /etc/*.conf                    # fichiers de configuration à la racine de /etc
ls -d /etc/ssh/ssh*               # fichiers et répertoires commençant par ssh
ls /dev/sd?                       # disques entiers : sda, sdb
echo ~/scripts/*.csv              # vérifier la liste avant de supprimer
mkdir -p ~/projet/{doc,src,tests} # trois répertoires en une commande</code></pre>

<h2>9. Rechercher des fichiers</h2>
<h3>find : la recherche en direct</h3>
<p><code>find</code> parcourt réellement l'arborescence à partir d'un point de départ et teste chaque fichier selon des critères. Elle est un peu lente sur de grandes arborescences mais toujours exacte, et elle sait agir sur les fichiers trouvés. Sa syntaxe est : <code>find point_de_départ critères action</code>.</p>
<table>
  <thead><tr><th>Critère</th><th>Signification</th></tr></thead>
  <tbody>
    <tr><td><code>-name "motif"</code> / <code>-iname</code></td><td>nom correspondant au motif (entre guillemets pour que le shell ne le développe pas) / sans tenir compte de la casse</td></tr>
    <tr><td><code>-type f</code> / <code>-type d</code> / <code>-type l</code></td><td>fichier ordinaire / répertoire / lien symbolique</td></tr>
    <tr><td><code>-size +100M</code></td><td>taille supérieure à 100 Mio (<code>-</code> pour inférieure, <code>k</code>, <code>M</code>, <code>G</code>)</td></tr>
    <tr><td><code>-mtime +30</code></td><td>modifié il y a plus de 30 jours (<code>-7</code> : moins de 7 jours) ; <code>-mmin</code> en minutes</td></tr>
    <tr><td><code>-user j.martin</code></td><td>appartenant à cet utilisateur</td></tr>
    <tr><td><code>-maxdepth 2</code></td><td>limite la profondeur de recherche</td></tr>
  </tbody>
</table>
<p>Les critères successifs se combinent par un ET implicite. Par défaut, <code>find</code> affiche les chemins trouvés ; l'action <code>-exec commande {} +</code> exécute une commande sur les fichiers trouvés, <code>{}</code> étant remplacé par leur liste, et <code>-delete</code> les supprime.</p>
<pre><code class="lang-bash">find /etc -name "*.conf"                         # fichiers .conf sous /etc
sudo find / -iname "sshd_config"                 # où est ce fichier ?
sudo find /var -type f -size +100M               # gros fichiers sous /var
sudo find /var/log -name "*.gz" -mtime +90       # anciennes archives de journaux
find /home -user j.martin -type f 2&gt;/dev/null    # fichiers de j.martin (erreurs masquées, voir m04-c01)
sudo find /var/log -name "*.gz" -mtime +90 -exec ls -lh {} +   # détail des fichiers trouvés</code></pre>
<div class="callout warn"><strong>Piège : -delete</strong><p>Lancez toujours une commande <code>find</code> <em>sans</em> action, lisez la liste obtenue, puis seulement ajoutez <code>-delete</code> à la fin de la ligne. Placée avant les critères, l'option <code>-delete</code> s'applique à tout ce qui est parcouru : <code>find /var/log -delete -name "*.gz"</code> vide entièrement <code>/var/log</code>.</p></div>
<h3>locate : la recherche instantanée dans un index</h3>
<p><code>locate motif</code> répond instantanément car elle n'explore pas le disque : elle interroge une base de données des noms de fichiers, mise à jour une fois par jour par une tâche planifiée. Ses résultats peuvent donc être en retard : un fichier créé il y a une heure n'y figure pas encore, sauf si vous forcez la mise à jour avec <code>sudo updatedb</code>. Sous Debian 12 et 13, <code>locate</code> est fournie par le paquet <code>plocate</code>, à installer s'il est absent (<code>sudo apt install plocate</code>, voir m03-c04).</p>
<pre><code class="lang-bash">locate sshd_config          # recherche dans l'index
sudo updatedb               # met l'index à jour immédiatement
type ls                     # ls est-il un alias, une commande interne ou un programme ?
which nano                  # chemin du programme nano</code></pre>
<div class="callout cas"><strong>Cas réel</strong><p>Un vendredi soir, la supervision signale que la partition racine du serveur web d'un grossiste est remplie à 97 %. Le technicien d'astreinte n'a jamais vu ce serveur. Plutôt que de supprimer au hasard, il cherche les gros fichiers : <code>sudo find / -xdev -type f -size +500M</code> (l'option <code>-xdev</code> reste sur la partition racine et ignore les autres systèmes de fichiers montés). Il trouve dans <code>/var/backups</code> douze exports de base de données de 2 Go, produits chaque nuit par un script qui ne purge jamais les anciens. Il déplace les dix plus anciens vers le serveur de sauvegarde avant de les supprimer du serveur web, puis ouvre un ticket pour corriger le script. Une recherche méthodique a évité de supprimer un fichier vital, et l'analyse de l'occupation disque se poursuit avec <code>du</code> et <code>df</code> (voir m03-c05).</p></div>

<h2>10. Modifier un fichier : nano et vim</h2>
<p>Toute la configuration d'un serveur Linux est faite de fichiers texte : il faut savoir les modifier dans un terminal. Deux éditeurs sont disponibles sur pratiquement tous les serveurs Debian.</p>
<h3>nano : l'éditeur simple</h3>
<p><code>nano</code> fonctionne comme un bloc-notes : on tape directement le texte, et les raccourcis sont rappelés en bas de l'écran, où le symbole <code>^</code> signifie <kbd>Ctrl</kbd>. C'est l'éditeur par défaut de Debian et celui que nous recommandons pour débuter.</p>
<table>
  <thead><tr><th>Raccourci nano</th><th>Action</th></tr></thead>
  <tbody>
    <tr><td><kbd>Ctrl</kbd>+<kbd>O</kbd> puis <kbd>Entrée</kbd></td><td>enregistrer</td></tr>
    <tr><td><kbd>Ctrl</kbd>+<kbd>X</kbd></td><td>quitter (propose d'enregistrer si le fichier a changé)</td></tr>
    <tr><td><kbd>Ctrl</kbd>+<kbd>W</kbd></td><td>rechercher</td></tr>
    <tr><td><kbd>Ctrl</kbd>+<kbd>K</kbd> / <kbd>Ctrl</kbd>+<kbd>U</kbd></td><td>couper la ligne / coller</td></tr>
    <tr><td><kbd>Alt</kbd>+<kbd>U</kbd></td><td>annuler la dernière action</td></tr>
    <tr><td><kbd>Ctrl</kbd>+<kbd>_</kbd></td><td>aller à un numéro de ligne</td></tr>
  </tbody>
</table>
<h3>vim : l'éditeur modal</h3>
<p><code>vi</code> existe sur tous les systèmes Unix, y compris les plus minimalistes, et sa version améliorée <code>vim</code> est très utilisée par les administrateurs. Sous Debian, la commande <code>vi</code> lance une version réduite (<code>vim-tiny</code>) ; le paquet <code>vim</code> apporte la version complète. Sa particularité déroute au début : vim est <strong>modal</strong>. En <strong>mode normal</strong>, celui du démarrage, les touches sont des commandes et non du texte. Il faut passer en <strong>mode insertion</strong> pour écrire, puis revenir au mode normal avec <kbd>Échap</kbd>.</p>
<pre class="schema">
              i, a, o                         :  (deux-points)
   ┌──────────────────────────┐    ┌──────────────────────────────┐
   │                          ▼    │                              ▼
 MODE NORMAL ◄──── Échap ──── MODE INSERTION        MODE COMMANDE  :w  :q  :wq  :q!
 (déplacements, dd, u, /motif)    (saisie du texte)  (Entrée exécute, Échap annule)
</pre>
<table>
  <thead><tr><th>Mode normal</th><th>Action</th><th>Mode commande</th><th>Action</th></tr></thead>
  <tbody>
    <tr><td><kbd>i</kbd> / <kbd>a</kbd> / <kbd>o</kbd></td><td>insérer avant le curseur / après / sur une nouvelle ligne</td><td><code>:w</code></td><td>enregistrer</td></tr>
    <tr><td><kbd>dd</kbd> / <kbd>yy</kbd> / <kbd>p</kbd></td><td>couper la ligne / copier la ligne / coller</td><td><code>:q</code></td><td>quitter (refusé s'il reste des modifications)</td></tr>
    <tr><td><kbd>u</kbd></td><td>annuler</td><td><code>:wq</code> ou <code>:x</code></td><td>enregistrer et quitter</td></tr>
    <tr><td><kbd>/</kbd>motif, <kbd>n</kbd></td><td>rechercher, occurrence suivante</td><td><code>:q!</code></td><td>quitter <strong>sans</strong> enregistrer</td></tr>
    <tr><td><kbd>gg</kbd> / <kbd>G</kbd></td><td>début / fin du fichier</td><td><code>:set number</code></td><td>afficher les numéros de ligne</td></tr>
  </tbody>
</table>
<div class="callout tip"><strong>Astuce de pro : sortir de vim</strong><p>Si vous vous retrouvez dans vim sans le vouloir (par exemple lancé par une autre commande), appuyez sur <kbd>Échap</kbd> deux fois, tapez <code>:q!</code> puis <kbd>Entrée</kbd> : vous sortez sans rien modifier. Pour choisir l'éditeur lancé par les commandes d'administration comme <code>visudo</code> ou <code>crontab -e</code>, utilisez <code>sudo update-alternatives --config editor</code> ou la variable <code>EDITOR</code>.</p></div>
<h3>Modifier un fichier système</h3>
<p>Les fichiers de <code>/etc</code> appartiennent à root : il faut lancer l'éditeur avec <code>sudo</code>. La méthode recommandée est <code>sudoedit</code> (ou <code>sudo -e</code>) : l'éditeur travaille sur une copie temporaire avec vos propres droits, et seul l'enregistrement final se fait avec les droits de root. Le fonctionnement de sudo est expliqué en m03-c03.</p>
<pre><code class="lang-bash">sudo cp -a /etc/hosts /etc/hosts.2026-11-18.bak   # copie de sécurité
sudoedit /etc/hosts                                # ou : sudo nano /etc/hosts
cat /etc/hosts                                     # relire le résultat</code></pre>
<div class="callout cas"><strong>Cas réel</strong><p>Un technicien modifie en urgence le fichier <code>/etc/network/interfaces</code> d'un serveur distant pour ajouter une seconde adresse IP, enregistre et redémarre le réseau depuis sa session SSH. Une faute de frappe dans le masque coupe la connexion : il n'a plus aucun accès au serveur, et aucune copie de l'ancien fichier. Il faut attendre le lendemain matin qu'un collègue se rende en salle serveur pour corriger depuis la console. Deux réflexes auraient suffi : une copie <code>.bak</code> avant la modification, et une relecture du fichier (<code>cat</code>) avant d'appliquer. Pour les modifications risquées à distance, on garde aussi un accès console (hyperviseur, carte de gestion) à portée de main.</p></div>

<h2>11. Trouver de l'aide : man, --help et la documentation</h2>
<p>Aucun administrateur ne connaît toutes les options de toutes les commandes. Ce qui fait la différence, c'est de savoir trouver l'information rapidement, sans quitter le terminal.</p>
<ul>
  <li><code>commande --help</code> affiche un résumé de la syntaxe et des options. C'est la réponse la plus rapide pour retrouver une option oubliée.</li>
  <li><code>man commande</code> ouvre la <strong>page de manuel</strong>, complète et structurée (NAME, SYNOPSIS, DESCRIPTION, OPTIONS, EXAMPLES, SEE ALSO). Elle s'affiche dans <code>less</code> : mêmes touches pour naviguer et rechercher (<kbd>/</kbd>motif).</li>
  <li><code>man -k mot</code> (équivalent de <code>apropos</code>) cherche un mot dans les descriptions de toutes les pages : utile quand on ne connaît pas le nom de la commande.</li>
  <li><code>/usr/share/doc/paquet/</code> contient la documentation livrée avec chaque paquet, notamment le fichier <code>README.Debian</code> qui décrit les choix propres à Debian.</li>
</ul>
<p>Les pages de manuel sont réparties en <strong>sections</strong>. Les trois qui servent le plus à l'administrateur sont la section 1 (commandes utilisateur), la section 5 (formats de fichiers de configuration) et la section 8 (commandes d'administration). Un même nom peut exister dans plusieurs sections : <code>man passwd</code> décrit la commande, <code>man 5 passwd</code> décrit le fichier <code>/etc/passwd</code>. Dans le synopsis, les éléments entre crochets sont facultatifs et les points de suspension indiquent qu'un élément peut être répété.</p>
<pre><code class="lang-bash">ls --help            # résumé des options de ls
man cp               # manuel complet de cp (q pour quitter)
man 5 passwd         # format du fichier /etc/passwd
man -k partition     # quelles commandes parlent de partitions ?
ls /usr/share/doc/openssh-server/</code></pre>
<div class="callout tip"><strong>Astuce de pro</strong><p>Le paquet <code>manpages-fr</code> fournit une traduction française d'une partie des pages de manuel. Elle est pratique pour débuter, mais souvent moins à jour que la version anglaise : en cas de doute sur une option, fiez-vous à la page anglaise (<code>LC_ALL=C man commande</code>), qui correspond exactement à la version installée.</p></div>

<h2>Conclusion</h2>
<p>Linux organise tout dans une arborescence unique dont la norme FHS fixe les grandes lignes : la configuration dans <code>/etc</code>, les données variables et les journaux dans <code>/var</code>, les programmes dans <code>/usr</code>, les comptes dans <code>/home</code>, les périphériques et le noyau dans <code>/dev</code> et <code>/proc</code>. Vous savez vous y déplacer par chemins absolus et relatifs, manipuler les fichiers avec <code>cp</code>, <code>mv</code> et <code>rm</code> en connaissant leurs dangers, lire un fichier avec <code>less</code> et <code>tail -f</code>, distinguer liens physiques et symboliques, rechercher avec <code>find</code> et <code>locate</code>, modifier une configuration avec nano ou vim après en avoir fait une copie, et trouver seul l'aide d'une commande. Le chapitre suivant (m03-c03) explique qui a le droit de faire quoi sur ces fichiers : utilisateurs, groupes et permissions.</p>
`,
  resume: [
    "Linux n'a qu'une arborescence, dont la racine est / ; les autres disques sont montés dans des répertoires ; les noms sont sensibles à la casse.",
    "La norme FHS fixe les rôles : /etc configuration, /var données variables et journaux, /usr programmes, /usr/local et /opt ajouts de l'administrateur, /home comptes, /tmp temporaire, /dev périphériques, /proc informations du noyau.",
    "Depuis Debian 12, /bin, /sbin et /lib sont des liens vers /usr ; sur une installation neuve de Debian 13, /tmp est en mémoire (tmpfs) et vidé au redémarrage.",
    "Un chemin absolu commence par / ; un chemin relatif part du répertoire courant ; . est le répertoire courant, .. le parent, ~ le répertoire personnel.",
    "cp et mv écrasent sans prévenir sauf avec -i ; cp -a fait une copie fidèle ; rm n'a pas de corbeille : vérifier la cible avant toute suppression récursive.",
    "cat pour les fichiers courts, less pour lire et rechercher, head et tail pour le début et la fin, tail -f pour suivre un journal en direct.",
    "file identifie la nature réelle d'un fichier ; stat affiche inode, droits, propriétaire et les dates Access, Modify et Change.",
    "Un lien physique est un second nom du même inode ; un lien symbolique contient un chemin, peut viser un répertoire et casse si la cible disparaît.",
    "Les caractères génériques * ? [ ] sont développés par le shell ; * n'inclut pas les fichiers cachés ; tester un motif avec ls ou echo avant rm.",
    "find cherche en direct selon le nom, le type, la taille, la date ou le propriétaire ; locate (paquet plocate) interroge un index mis à jour par updatedb.",
    "nano est simple ; vim est modal (i pour insérer, Échap, :wq pour enregistrer et quitter, :q! pour abandonner) ; copier un fichier de configuration avant de le modifier.",
    "--help pour un résumé, man pour le manuel complet (section 5 pour les fichiers de configuration, section 8 pour l'administration), man -k pour chercher une commande."
  ],
  glossaire: [
    { terme: "Racine", definition: "Répertoire de plus haut niveau de l'arborescence Linux, noté /, dont tous les autres descendent." },
    { terme: "FHS", definition: "Filesystem Hierarchy Standard : norme qui définit le rôle des répertoires de l'arborescence des systèmes Linux." },
    { terme: "Répertoire personnel", definition: "Répertoire attribué à un utilisateur pour ses fichiers et sa configuration, généralement /home/nom, abrégé en ~." },
    { terme: "Répertoire courant", definition: "Répertoire dans lequel se trouve le shell à un instant donné, affiché par pwd et point de départ des chemins relatifs." },
    { terme: "Chemin absolu", definition: "Chemin qui commence par / et désigne un fichier à partir de la racine, indépendamment du répertoire courant." },
    { terme: "Chemin relatif", definition: "Chemin qui ne commence pas par / et s'interprète à partir du répertoire courant." },
    { terme: "Fichier caché", definition: "Fichier dont le nom commence par un point ; ls ne l'affiche qu'avec l'option -a." },
    { terme: "Inode", definition: "Structure d'un système de fichiers qui décrit un fichier (métadonnées et emplacement des données) sans contenir son nom." },
    { terme: "Lien physique (hard link)", definition: "Nom supplémentaire associé au même inode qu'un fichier existant ; les données subsistent tant qu'il reste un nom." },
    { terme: "Lien symbolique (symlink)", definition: "Fichier spécial qui contient le chemin d'un autre fichier ou répertoire, à la manière d'un raccourci." },
    { terme: "Caractère générique (wildcard)", definition: "Symbole comme *, ? ou [ ] que le shell remplace par la liste des noms de fichiers correspondants." },
    { terme: "tmpfs", definition: "Système de fichiers stocké en mémoire vive, dont le contenu disparaît au redémarrage ; utilisé pour /tmp sur Debian 13 et pour /run." },
    { terme: "Point de montage", definition: "Répertoire de l'arborescence par lequel on accède au contenu d'un disque, d'une partition ou d'un partage." },
    { terme: "Page de manuel", definition: "Documentation de référence d'une commande ou d'un fichier, consultée avec man et organisée en sections numérotées." },
    { terme: "Éditeur modal", definition: "Éditeur, comme vim, dont les touches ont un effet différent selon le mode actif (normal, insertion, commande)." }
  ],
  videos: [
    { type: "chaine", titre: "Adrien Linuxtricks", detail: "Nombreuses vidéos en français sur la ligne de commande Linux, l'arborescence et les commandes de base." },
    { type: "recherche", titre: "arborescence Linux FHS expliquée /etc /var /usr", detail: "Visualiser le rôle de chaque répertoire de la racine sur une vraie machine." },
    { type: "recherche", titre: "commandes Linux de base ls cd cp mv rm tutoriel débutant", detail: "Voir les commandes de manipulation de fichiers utilisées en situation et les erreurs fréquentes." },
    { type: "recherche", titre: "lien symbolique lien physique Linux inode ln -s", detail: "Comprendre la différence entre les deux types de liens à l'aide de démonstrations avec ls -li." },
    { type: "recherche", titre: "apprendre vim les bases modes insertion normal", detail: "S'entraîner aux modes de vim et aux commandes :w, :q et :q!." },
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels écrits et vidéos en français sur l'administration de Debian, dont find, locate et l'édition de fichiers." }
  ]
});

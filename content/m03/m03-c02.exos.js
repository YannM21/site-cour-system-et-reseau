COURSE.registerExos({
  id: "m03-c02",
  exercices: [
    {
      titre: "Où chercher, où ranger ? L'arborescence FHS en situation",
      niveau: 1,
      enonce: `
<p>Vous prenez en main SRV-LNX01. Pour chacun des besoins suivants, indiquez le répertoire (ou le chemin complet) concerné et justifiez en une phrase à l'aide de la norme FHS.</p>
<ol>
  <li>Lire la configuration du serveur SSH.</li>
  <li>Savoir quels paquets ont été installés ou mis à jour la semaine dernière.</li>
  <li>Déposer un script d'inventaire écrit par vous-même, hors de tout paquet.</li>
  <li>Installer l'agent de sauvegarde livré « en bloc » par un éditeur.</li>
  <li>Conserver un fichier de travail temporaire qui doit survivre à un redémarrage.</li>
  <li>Désigner le premier disque de la machine dans son ensemble.</li>
  <li>Consulter la quantité de mémoire vue par le noyau.</li>
  <li>Trouver le noyau et la configuration du chargeur d'amorçage.</li>
  <li>Lire les explications propres à Debian sur le paquet <code>openssh-server</code>.</li>
  <li>Accéder au contenu du disque de données ajouté à la machine.</li>
</ol>
<p>Question complémentaire : un collègue veut modifier un programme de <code>/usr/bin</code> pour « corriger un comportement ». Que lui répondez-vous ?</p>`,
      correction: `
<table>
  <thead><tr><th>N°</th><th>Emplacement</th><th>Justification</th></tr></thead>
  <tbody>
    <tr><td>1</td><td><code>/etc/ssh/sshd_config</code></td><td>Toute la configuration est dans <code>/etc</code>, sous forme de fichiers texte.</td></tr>
    <tr><td>2</td><td><code>/var/log/dpkg.log</code></td><td>Historique des paquets, dans <code>/var/log</code> (données variables). Il reste un fichier texte même sans rsyslog.</td></tr>
    <tr><td>3</td><td><code>/usr/local/bin</code> (ou <code>/usr/local/sbin</code> pour un outil d'administration)</td><td><code>/usr/local</code> accueille ce que l'administrateur installe à la main, hors paquets.</td></tr>
    <tr><td>4</td><td><code>/opt</code></td><td>Applications tierces livrées en bloc par un éditeur.</td></tr>
    <tr><td>5</td><td><code>/var/tmp</code></td><td>Sur une installation neuve de Debian 13, <code>/tmp</code> est en mémoire (tmpfs) et vidé au redémarrage ; <code>/var/tmp</code> survit.</td></tr>
    <tr><td>6</td><td><code>/dev/sda</code></td><td>Fichier spécial de type bloc représentant le disque entier ; y écrire sans précaution détruit son contenu.</td></tr>
    <tr><td>7</td><td><code>/proc/meminfo</code></td><td>Système de fichiers virtuel : le noyau fabrique le contenu à la lecture.</td></tr>
    <tr><td>8</td><td><code>/boot</code></td><td>Noyau, image de démarrage initiale et configuration de GRUB.</td></tr>
    <tr><td>9</td><td><code>/usr/share/doc/openssh-server/README.Debian</code></td><td>Chaque paquet y dépose sa documentation et ses choix propres à Debian.</td></tr>
    <tr><td>10</td><td>son point de montage, par exemple <code>/srv/donnees</code></td><td>Un second disque n'a pas de lettre : il est monté dans un répertoire ; <code>/srv</code> accueille les données servies par le serveur.</td></tr>
  </tbody>
</table>
<p><strong>Question complémentaire</strong> : on ne modifie rien à la main dans <code>/usr</code> : la prochaine mise à jour du paquet écraserait la modification sans prévenir. Un outil maison va dans <code>/usr/local</code>, et un comportement se corrige par la configuration, dans <code>/etc</code>.</p>
<p><strong>Erreurs fréquentes</strong> : chercher <code>/var/log/syslog</code> ou <code>/var/log/auth.log</code> (absents depuis Debian 12, remplacés par le journal de systemd) ; ranger un fichier à conserver dans <code>/tmp</code> ; confondre <code>/root</code> (répertoire personnel de root) et <code>/</code> (la racine).</p>`
    },
    {
      titre: "Chemins absolus et relatifs : suivre le répertoire courant",
      niveau: 1,
      enonce: `
<p>Connecté en <code>adm.dupont</code>, vous êtes dans votre répertoire personnel. Le répertoire <code>~/scripts</code> existe. Vous tapez les commandes suivantes, dans cet ordre. Indiquez après chacune le répertoire courant (celui qu'afficherait <code>pwd</code>).</p>
<pre><code class="lang-bash">cd /var/log
cd ../lib/apt
cd -
cd ../../etc/ssh
cd ./../apt/../ssh/..
cd
cd scripts/..
cd ~/scripts</code></pre>
<p>Puis, sans exécuter de commande :</p>
<ol>
  <li>Écrivez le chemin relatif qui désigne <code>/var/log/dpkg.log</code> depuis <code>/home/adm.dupont</code>.</li>
  <li>Écrivez le chemin relatif qui désigne <code>/etc/hosts</code> depuis <code>/etc/ssh</code>.</li>
  <li>Écrivez le chemin absolu correspondant à <code>~/scripts/notes.txt</code>, puis à <code>~j.martin</code>.</li>
  <li>Pourquoi préfère-t-on les chemins absolus dans un script ou une procédure écrite ?</li>
</ol>`,
      correction: `
<table>
  <thead><tr><th>Commande</th><th>Répertoire courant</th><th>Raisonnement</th></tr></thead>
  <tbody>
    <tr><td><code>cd /var/log</code></td><td><code>/var/log</code></td><td>chemin absolu</td></tr>
    <tr><td><code>cd ../lib/apt</code></td><td><code>/var/lib/apt</code></td><td>remonte à <code>/var</code>, puis descend</td></tr>
    <tr><td><code>cd -</code></td><td><code>/var/log</code></td><td>retour au répertoire précédent ; <code>cd -</code> affiche d'ailleurs le chemin atteint</td></tr>
    <tr><td><code>cd ../../etc/ssh</code></td><td><code>/etc/ssh</code></td><td>deux remontées mènent à la racine</td></tr>
    <tr><td><code>cd ./../apt/../ssh/..</code></td><td><code>/etc</code></td><td><code>.</code> ne change rien ; on passe par <code>/etc</code>, <code>/etc/apt</code>, <code>/etc</code>, <code>/etc/ssh</code>, puis on remonte à <code>/etc</code></td></tr>
    <tr><td><code>cd</code></td><td><code>/home/adm.dupont</code></td><td><code>cd</code> seul ramène au répertoire personnel</td></tr>
    <tr><td><code>cd scripts/..</code></td><td><code>/home/adm.dupont</code></td><td>on descend dans <code>scripts</code> et on en ressort</td></tr>
    <tr><td><code>cd ~/scripts</code></td><td><code>/home/adm.dupont/scripts</code></td><td><code>~</code> vaut <code>/home/adm.dupont</code></td></tr>
  </tbody>
</table>
<p>Cette séquence a été rejouée dans une arborescence de test reproduisant ces répertoires : les résultats sont ceux du tableau.</p>
<ol>
  <li><code>../../var/log/dpkg.log</code> : deux remontées (<code>/home</code>, puis <code>/</code>), puis la descente.</li>
  <li><code>../hosts</code>.</li>
  <li><code>/home/adm.dupont/scripts/notes.txt</code> ; <code>~j.martin</code> désigne le répertoire personnel de j.martin, <code>/home/j.martin</code>.</li>
  <li>Un chemin absolu désigne le même fichier quel que soit le répertoire courant. Un chemin relatif qui fonctionne dans votre terminal peut viser un tout autre fichier quand le script est lancé depuis ailleurs : c'est dangereux avec <code>cp</code>, <code>mv</code> ou <code>rm</code>.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : confondre <code>cd ..</code> (parent) et <code>cd -</code> (précédent) ; oublier que <code>.</code> désigne le répertoire courant et ne fait rien bouger ; écrire <code>~/</code> dans un fichier de configuration lu par un autre compte (le <code>~</code> est remplacé par le shell, selon l'utilisateur qui l'exécute).</p>`
    },
    {
      titre: "Liens physiques et symboliques : lire ls -li et réparer un lien cassé",
      niveau: 2,
      enonce: `
<p>Dans <code>~/scripts</code>, vous trouvez ceci :</p>
<pre class="terminal">adm.dupont@SRV-LNX01:~/scripts$ ls -li
total 12
1310752 drwxr-xr-x 2 adm.dupont adm.dupont 4096 Nov 18 10:07 archives
1310740 -rw-r--r-- 2 adm.dupont adm.dupont  612 Nov 18 10:05 copie-dure.csv
1310748 lrwxrwxrwx 1 adm.dupont adm.dupont   12 Nov 18 10:05 raccourci.csv -&gt; tournees.csv
1310740 -rw-r--r-- 2 adm.dupont adm.dupont  612 Nov 18 10:05 tournees.csv</pre>
<ol>
  <li>Quels noms désignent les mêmes données ? Comment le voyez-vous (deux indices) ?</li>
  <li>Pourquoi la taille de <code>raccourci.csv</code> est-elle de 12 octets ?</li>
  <li>On exécute <code>rm tournees.csv</code>. Que deviennent <code>copie-dure.csv</code> et <code>raccourci.csv</code> ? Les données sont-elles effacées du disque ?</li>
</ol>
<p>Un peu plus tard, depuis son répertoire personnel, l'administrateur a créé un lien dans <code>archives</code> :</p>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ ln -s scripts/tournees.csv scripts/archives/tournees-courant.csv
adm.dupont@SRV-LNX01:~$ ls -l scripts/archives
total 0
lrwxrwxrwx 1 adm.dupont adm.dupont 20 Nov 18 10:09 tournees-courant.csv -&gt; scripts/tournees.csv
adm.dupont@SRV-LNX01:~$ cat scripts/archives/tournees-courant.csv
cat: scripts/archives/tournees-courant.csv: No such file or directory</pre>
<ol start="4">
  <li>Expliquez pourquoi le lien ne fonctionne pas alors que <code>scripts/tournees.csv</code> existe. Vers quel chemin pointe-t-il réellement ?</li>
  <li>Proposez deux commandes correctes (une avec un chemin absolu, une avec un chemin relatif) après avoir supprimé le lien fautif.</li>
  <li>L'administrateur veut aussi créer un lien <strong>physique</strong> de <code>tournees.csv</code> dans <code>/tmp</code>, puis un lien physique vers le répertoire <code>archives</code>. Que va-t-il se passer dans chaque cas, et pourquoi ?</li>
</ol>`,
      correction: `
<ol>
  <li><code>tournees.csv</code> et <code>copie-dure.csv</code> sont deux noms du <strong>même fichier</strong> : ils ont le même numéro d'inode (1310740, première colonne) et le compteur de liens vaut <strong>2</strong> (colonne après les droits). Aucun des deux n'est « l'original ».</li>
  <li>Un lien symbolique est un petit fichier qui contient le <strong>chemin de sa cible</strong> : <code>tournees.csv</code> compte 12 caractères, donc 12 octets.</li>
  <li><code>copie-dure.csv</code> reste parfaitement lisible : son compteur de liens passe à 1 et les données ne sont libérées qu'à la suppression du dernier nom. <code>raccourci.csv</code> devient un lien <strong>cassé</strong>, car il contient le nom <code>tournees.csv</code>, qui n'existe plus. Les données ne sont donc pas effacées.</li>
  <li>Le chemin relatif d'un lien symbolique s'interprète <strong>depuis l'emplacement du lien</strong>, pas depuis le répertoire courant au moment de la création. Le lien, situé dans <code>/home/adm.dupont/scripts/archives</code>, pointe donc vers <code>/home/adm.dupont/scripts/archives/scripts/tournees.csv</code>, qui n'existe pas. <code>ln -s</code> ne vérifie pas la cible : un lien peut même viser un fichier qui n'existe pas encore, d'où l'absence de message d'erreur à la création.</li>
  <li>Le lien fautif se supprime avec <code>rm</code>, qui supprime le lien, jamais sa cible :
<pre><code class="lang-bash">rm ~/scripts/archives/tournees-courant.csv
# Solution 1 : chemin absolu (taille du lien : 37 octets)
ln -s /home/adm.dupont/scripts/tournees.csv ~/scripts/archives/tournees-courant.csv
# Solution 2 : chemin relatif à l'emplacement du lien
ln -s ../tournees.csv ~/scripts/archives/tournees-courant.csv
cat ~/scripts/archives/tournees-courant.csv    # vérification</code></pre>
  Le chemin absolu est le plus simple à relire ; le chemin relatif a l'avantage de rester valide si l'on déplace ensemble le répertoire <code>scripts</code> et ses sous-répertoires.</li>
  <li><strong>Lien physique dans <code>/tmp</code></strong> : refusé. Sur Debian 13, <code>/tmp</code> est un système de fichiers distinct (tmpfs en mémoire) ; un numéro d'inode n'a de sens qu'à l'intérieur d'un système de fichiers. Le message est du type <code>ln: failed to create hard link '/tmp/tournees.csv' =&gt; 'tournees.csv': Invalid cross-device link</code>. Un lien symbolique, lui, serait accepté. <strong>Lien physique vers <code>archives</code></strong> : refusé également, un lien physique ne peut pas désigner un répertoire (message du type <code>ln: archives: hard link not allowed for directory</code>).</li>
</ol>
<p>Les messages d'erreur sont donnés en anglais, comme dans le cours (préfixe <code>LC_ALL=C</code>) ; leur formulation exacte peut légèrement varier selon la version de <code>ln</code>.</p>
<p><strong>Erreurs fréquentes</strong> : croire que <code>copie-dure.csv</code> est une copie indépendante (modifier l'un modifie l'autre, c'est le même fichier) ; penser que supprimer un lien symbolique supprime sa cible ; écrire la cible d'un lien relatif en pensant au répertoire courant plutôt qu'à l'emplacement du lien.</p>`
    },
    {
      titre: "Caractères génériques et recherches avec find",
      niveau: 2,
      enonce: `
<p>Le répertoire <code>~/exports</code> contient exactement les fichiers suivants :</p>
<pre class="terminal">.modele.csv   notes.txt   rapport-1.txt   rapport-12.txt   rapport-2.txt   rapport-a.txt   tournees-2026.csv   tournees.csv</pre>
<p><strong>Partie A.</strong> Pour chaque commande lancée dans ce répertoire, indiquez quels fichiers sont affichés :</p>
<ol>
  <li><code>echo rapport-?.txt</code></li>
  <li><code>echo rapport-[0-9]*.txt</code></li>
  <li><code>echo *.csv</code></li>
  <li><code>echo [!r]*</code></li>
  <li><code>ls rapport-{1,3}.txt</code></li>
</ol>
<p><strong>Partie B.</strong> Écrivez la commande <code>find</code> qui répond à chaque besoin :</p>
<ol start="6">
  <li>les fichiers ordinaires de plus de 100 Mio sous <code>/var</code> ;</li>
  <li>les fichiers dont le nom se termine par <code>.log</code> sous <code>/var/log</code>, modifiés il y a moins de 7 jours ;</li>
  <li>les répertoires nommés <code>tournees</code>, quelle que soit la casse, sous <code>/srv</code> ;</li>
  <li>les fichiers appartenant à <code>j.martin</code> sous <code>/home</code>, en masquant les messages d'erreur ;</li>
  <li>les archives <code>.gz</code> de plus de 90 jours sous <code>/var/log</code> : d'abord leur détail (taille, date), puis leur suppression.</li>
</ol>`,
      correction: `
<p><strong>Partie A</strong> (l'ordre d'affichage dépend de la langue du système ; seul compte l'ensemble des fichiers retenus) :</p>
<table>
  <thead><tr><th>Commande</th><th>Fichiers</th><th>Explication</th></tr></thead>
  <tbody>
    <tr><td>1</td><td><code>rapport-1.txt</code>, <code>rapport-2.txt</code>, <code>rapport-a.txt</code></td><td><code>?</code> vaut exactement un caractère : <code>rapport-12.txt</code> en a deux.</td></tr>
    <tr><td>2</td><td><code>rapport-1.txt</code>, <code>rapport-12.txt</code>, <code>rapport-2.txt</code></td><td>un chiffre, puis n'importe quelle suite (même vide) : <code>rapport-a.txt</code> est exclu.</td></tr>
    <tr><td>3</td><td><code>tournees-2026.csv</code>, <code>tournees.csv</code></td><td><code>*</code> n'inclut pas les fichiers cachés : <code>.modele.csv</code> n'apparaît pas.</td></tr>
    <tr><td>4</td><td><code>notes.txt</code>, <code>tournees-2026.csv</code>, <code>tournees.csv</code></td><td>premier caractère différent de <code>r</code> ; les noms commençant par un point restent exclus.</td></tr>
    <tr><td>5</td><td><code>rapport-1.txt</code> affiché, puis une erreur pour <code>rapport-3.txt</code></td><td>les accolades génèrent chaque variante, que le fichier existe ou non : <code>ls</code> reçoit les deux noms.</td></tr>
  </tbody>
</table>
<p>Ces cinq résultats ont été vérifiés par exécution dans un répertoire de test contenant exactement ces huit fichiers.</p>
<p><strong>Partie B</strong> :</p>
<pre><code class="lang-bash"># 6. Gros fichiers sous /var
sudo find /var -type f -size +100M
# 7. Journaux texte récents
sudo find /var/log -name "*.log" -mtime -7
# 8. Répertoires tournees, sans tenir compte de la casse
sudo find /srv -type d -iname "tournees"
# 9. Fichiers de j.martin, erreurs masquées
find /home -user j.martin -type f 2&gt;/dev/null
# 10. D'abord regarder, ensuite seulement supprimer
sudo find /var/log -name "*.gz" -mtime +90 -exec ls -lh {} +
sudo find /var/log -name "*.gz" -mtime +90 -delete</code></pre>
<ul>
  <li>Les motifs de <code>-name</code> et <code>-iname</code> sont entre guillemets : sans eux, le shell développerait <code>*.log</code> dans le répertoire courant avant de lancer <code>find</code>.</li>
  <li><code>+</code> devant un nombre signifie « plus de », <code>-</code> « moins de ».</li>
  <li><code>sudo</code> est nécessaire pour parcourir les répertoires réservés à root ; pour la commande 9, on masque plutôt les refus, faute de connaître les droits de chaque répertoire.</li>
  <li><code>-delete</code> se place <strong>toujours en fin de ligne</strong>, après les critères, et seulement après avoir lu la liste produite par la commande sans action.</li>
</ul>
<p><strong>Erreurs fréquentes</strong> : oublier que <code>?</code> vaut un seul caractère ; croire que <code>*</code> inclut les fichiers cachés ; omettre les guillemets autour du motif de <code>find</code> ; placer <code>-delete</code> avant les critères, ce qui supprime tout ce qui est parcouru.</p>`
    },
    {
      titre: "Relire une session et trouver les erreurs",
      niveau: 2,
      enonce: `
<p>Un technicien a passé une heure sur SRV-LNX01. Il vous transmet son terminal et vous dit : « j'ai perdu un export et je ne comprends pas la moitié des messages ». Analysez chaque commande : que s'est-il réellement passé, et quelle était la bonne commande ?</p>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ cp /etc/ssh/sshd_config /etc/ssh/sshd_config.bak
cp: cannot create regular file '/etc/ssh/sshd_config.bak': Permission denied
adm.dupont@SRV-LNX01:~$ mv rapport-novembre.txt archives
adm.dupont@SRV-LNX01:~$ ls -l archives
-rw-r--r-- 1 adm.dupont adm.dupont 2048 Nov 18 11:02 archives
adm.dupont@SRV-LNX01:~$ rmdir scripts
rmdir: failed to remove 'scripts': Directory not empty
adm.dupont@SRV-LNX01:~$ touch tournees-2026.csv
adm.dupont@SRV-LNX01:~$ locate tournees-2026.csv
adm.dupont@SRV-LNX01:~$ cat /var/log/syslog
cat: /var/log/syslog: No such file or directory
adm.dupont@SRV-LNX01:~$ cp /tmp/export-paie.csv ~/
cp: cannot stat '/tmp/export-paie.csv': No such file or directory</pre>
<p>Précision : le fichier <code>export-paie.csv</code> avait été déposé dans <code>/tmp</code> la veille, avant le redémarrage du serveur pour une mise à jour du noyau. Enfin, le technicien s'apprêtait à lancer <code>sudo find /var/log -delete -name "*.gz"</code> pour « faire de la place ». Que lui dites-vous ?</p>`,
      correction: `
<ol>
  <li><strong><code>cp ... /etc/ssh/sshd_config.bak</code></strong> : <code>/etc/ssh</code> appartient à root ; un utilisateur ordinaire ne peut pas y créer de fichier. Correction : <code>sudo cp -a /etc/ssh/sshd_config /etc/ssh/sshd_config.2026-11-18.bak</code> (<code>-a</code> préserve droits et dates ; la date dans le nom permet de garder plusieurs versions).</li>
  <li><strong><code>mv rapport-novembre.txt archives</code></strong> : le répertoire <code>archives</code> n'existait pas. <code>mv</code> a donc <strong>renommé</strong> le fichier en <code>archives</code> ; <code>ls -l</code> le confirme (type <code>-</code>, fichier ordinaire de 2048 octets). Rien n'est perdu : <code>mv archives rapport-novembre.txt</code> rétablit le nom. Correction : <code>mkdir -p archives</code> puis <code>mv rapport-novembre.txt archives/</code> ; la barre oblique finale fait échouer <code>mv</code> si le répertoire n'existe pas, au lieu de renommer.</li>
  <li><strong><code>rmdir scripts</code></strong> : <code>rmdir</code> ne supprime qu'un répertoire vide, et c'est une protection. Avant de penser à <code>rm -r</code>, regardez le contenu (<code>ls -la scripts</code>) : ce sont peut-être des scripts utiles.</li>
  <li><strong><code>locate tournees-2026.csv</code></strong> ne trouve rien : <code>locate</code> interroge un index mis à jour une fois par jour ; le fichier vient d'être créé. Correction : <code>sudo updatedb</code> puis <code>locate tournees-2026.csv</code>, ou directement <code>find ~ -name "tournees-2026.csv"</code>.</li>
  <li><strong><code>cat /var/log/syslog</code></strong> : depuis Debian 12, rsyslog n'est plus installé par défaut et ce fichier n'existe pas ; les messages du système sont dans le journal de systemd, consulté avec <code>journalctl</code> (voir m03-c04).</li>
  <li><strong><code>cp /tmp/export-paie.csv</code></strong> : c'est l'export perdu. Sur une installation neuve de Debian 13, <code>/tmp</code> est en mémoire (tmpfs) : son contenu a disparu au redémarrage. Il faut le redemander à son auteur ou le restaurer depuis une sauvegarde. Les fichiers temporaires à conserver vont dans <code>/var/tmp</code> ou, mieux, dans un répertoire de travail du répertoire personnel.</li>
  <li><strong><code>find /var/log -delete -name "*.gz"</code></strong> : à ne surtout pas lancer. Placée avant les critères, <code>-delete</code> s'applique à tout ce qui est parcouru : la commande vide <code>/var/log</code> entièrement. La bonne démarche : <code>sudo find /var/log -name "*.gz" -mtime +90 -exec ls -lh {} +</code> pour voir, puis la même commande avec <code>-delete</code> en fin de ligne.</li>
</ol>
<p><strong>Méthode à retenir</strong> : lisez chaque message jusqu'au bout. « Permission denied » désigne un problème de droits, « No such file or directory » un chemin qui n'existe pas (ou plus), « Directory not empty » une protection. Et avant toute commande qui écrit ou supprime, vérifiez la cible avec <code>ls</code>.</p>
<p><strong>Erreurs fréquentes dans la correction</strong> : répondre à l'erreur de <code>rmdir</code> par <code>rm -rf scripts</code> sans regarder le contenu ; « réparer » le premier message en changeant les droits de <code>/etc/ssh</code> au lieu d'utiliser <code>sudo</code>.</p>`
    },
    {
      titre: "Modifier /etc/hosts avec vim, sans risque, puis revenir en arrière",
      niveau: 3,
      enonce: `
<p>Le serveur de supervision SRV-SUP01 (10.10.10.40) doit pouvoir être joint par son nom depuis SRV-LNX01 en attendant que son enregistrement DNS soit créé. Le responsable vous demande une procédure écrite, reproductible par un collègue, qui :</p>
<ol>
  <li>sauvegarde <code>/etc/hosts</code> avant toute modification, avec une copie datée qui conserve droits et dates ;</li>
  <li>ajoute à la fin du fichier la ligne <code>10.10.10.40 SRV-SUP01.ad.durand-transports.example SRV-SUP01</code> en utilisant <strong>vim</strong>, par la méthode recommandée pour un fichier système ;</li>
  <li>vérifie le résultat ligne par ligne ;</li>
  <li>décrit le retour arrière si le fichier a été abîmé ;</li>
  <li>indique comment retrouver seul le format de ce fichier ;</li>
  <li>permet, dans trois mois, de lister les copies de sauvegarde de plus de 90 jours laissées dans <code>/etc</code> (sans les supprimer).</li>
</ol>
<p>Détaillez les touches tapées dans vim. Expliquez aussi pourquoi on préfère <code>sudoedit</code> à <code>sudo vim</code>.</p>`,
      correction: `
<p><strong>1. Sauvegarde datée</strong> :</p>
<pre><code class="lang-bash">sudo cp -a /etc/hosts /etc/hosts.2026-11-18.bak
ls -l /etc/hosts*                 # les deux fichiers doivent apparaître</code></pre>
<p><strong>2. Modification avec vim</strong>. <code>sudoedit</code> lance l'éditeur désigné par la variable <code>EDITOR</code> (ou celui choisi avec <code>update-alternatives --config editor</code>) ; on demande vim pour cette seule commande :</p>
<pre><code class="lang-bash">EDITOR=vim sudoedit /etc/hosts</code></pre>
<table>
  <thead><tr><th>Touches</th><th>Mode</th><th>Effet</th></tr></thead>
  <tbody>
    <tr><td><kbd>G</kbd></td><td>normal</td><td>aller à la dernière ligne</td></tr>
    <tr><td><kbd>o</kbd></td><td>passe en insertion</td><td>ouvrir une nouvelle ligne en dessous</td></tr>
    <tr><td>saisie de la ligne</td><td>insertion</td><td><code>10.10.10.40 SRV-SUP01.ad.durand-transports.example SRV-SUP01</code></td></tr>
    <tr><td><kbd>Échap</kbd></td><td>retour au mode normal</td><td>fin de la saisie</td></tr>
    <tr><td><code>:wq</code> puis <kbd>Entrée</kbd></td><td>commande</td><td>enregistrer et quitter</td></tr>
  </tbody>
</table>
<p>En cas de fausse manœuvre dans vim : <kbd>u</kbd> annule la dernière modification ; <kbd>Échap</kbd> puis <code>:q!</code> quitte sans rien enregistrer, et le fichier d'origine reste intact.</p>
<p><strong>3. Vérification</strong> :</p>
<pre><code class="lang-bash">cat -n /etc/hosts                 # relire chaque ligne, numérotée
cat -n /etc/hosts.2026-11-18.bak  # comparer : une seule ligne doit avoir été ajoutée à la fin</code></pre>
<p><strong>4. Retour arrière</strong> : restaurer la copie, qui a conservé droits et propriétaire grâce à <code>-a</code> :</p>
<pre><code class="lang-bash">sudo cp -a /etc/hosts.2026-11-18.bak /etc/hosts
cat -n /etc/hosts</code></pre>
<p><strong>5. Documentation</strong> : <code>man 5 hosts</code> décrit le format du fichier (section 5 : formats de fichiers de configuration). <code>man hosts</code> suffit ici, mais préciser la section évite de tomber sur une page homonyme de la section 1.</p>
<p><strong>6. Copies anciennes</strong> :</p>
<pre><code class="lang-bash">sudo find /etc -maxdepth 1 -name "*.bak" -mtime +90</code></pre>
<p><code>-maxdepth 1</code> limite la recherche à la racine de <code>/etc</code>, où se trouve la copie ; sans lui, toutes les sauvegardes des sous-répertoires seraient listées. Attention : <code>cp -a</code> conserve la date de modification de l'original ; <code>-mtime</code> porte donc sur la date de la dernière modification de <code>/etc/hosts</code> avant la copie, pas sur la date de la copie. C'est une raison de plus de dater les copies dans leur nom.</p>
<p><strong>Pourquoi <code>sudoedit</code></strong> : l'éditeur travaille sur une copie temporaire avec vos propres droits ; seul l'enregistrement final se fait avec les droits de root. Avec <code>sudo vim</code>, c'est tout l'éditeur qui tourne en root, et vim permet de lancer d'autres commandes : une erreur ou une manipulation malveillante aurait tous les droits.</p>
<p><strong>Erreurs fréquentes</strong> : taper la ligne en mode normal (chaque lettre devient une commande : <kbd>d</kbd>, <kbd>x</kbd>, <kbd>o</kbd> agissent sur le texte) ; quitter avec <code>:q</code> alors qu'il reste des modifications (vim refuse) ; faire la copie de sécurité sans <code>-a</code>, ce qui donne une copie appartenant à root mais avec la date du jour ; placer la copie dans <code>/tmp</code>, effacé au redémarrage.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Dans quel répertoire se trouvent les fichiers de configuration du système et des services ?", choix: ["/usr", "/etc", "/var", "/opt"], bonne: 1, explication: "/etc contient toute la configuration, en fichiers texte : le sauvegarder, c'est sauvegarder l'essentiel du paramétrage. /usr contient les programmes installés par les paquets, /var les données variables (journaux, bases, caches) et /opt les applications livrées en bloc par un éditeur." },
      { q: "Vous êtes dans /var/log et vous tapez cd ../lib. Où êtes-vous ?", choix: ["/lib", "/var/log/lib", "/var/lib", "/home/adm.dupont/lib"], bonne: 2, explication: ".. remonte au parent de /var/log, c'est-à-dire /var, puis lib y descend : /var/lib. /lib serait atteint par cd /lib (chemin absolu) ; /var/log/lib supposerait cd lib ; le répertoire personnel n'intervient pas." },
      { q: "Sur un serveur Debian 13 installé récemment, un fichier déposé hier dans /tmp a disparu après un redémarrage. Pourquoi ?", choix: ["/tmp est un tmpfs en mémoire, vidé au redémarrage : il fallait utiliser /var/tmp", "Un antivirus a supprimé le fichier lors de son analyse planifiée au démarrage du serveur", "Le fichier était caché car son nom commençait par une majuscule", "Le disque est plein"], bonne: 0, explication: "Sur une installation neuve de Debian 13, /tmp est un tmpfs : son contenu disparaît au redémarrage, et les fichiers temporaires sont aussi purgés au bout de quelques jours. /var/tmp survit aux redémarrages. Une majuscule ne cache rien (seul un point initial cache un fichier), et un disque plein empêcherait d'écrire, pas d'effacer." },
      { q: "Pourquoi ls * n'affiche-t-il pas le fichier .bashrc ?", choix: [".bashrc est corrompu", "Linux possède un attribut caché comme Windows, posé ici sur .bashrc par l'installateur", "adm.dupont n'a pas le droit de lire .bashrc", "Le caractère générique * n'inclut pas les noms qui commencent par un point"], bonne: 3, explication: "Un fichier est caché parce que son nom commence par un point, et * ne développe pas ces noms. ls -a les affiche. Il n'existe pas d'attribut caché sous Linux, et un problème de droits empêcherait de lire le contenu, pas de voir le nom." },
      { q: "Quelle est la différence entre cp -r et cp -a pour copier un répertoire de configuration ?", choix: ["Aucune, les deux options sont synonymes", "cp -a copie récursivement en préservant droits, propriétaire, dates et liens symboliques", "cp -a demande confirmation avant d'écraser", "cp -a ajoute la copie à la fin des fichiers existants au lieu de les écraser, sans rien supprimer"], bonne: 1, explication: "-a (archive) combine -r, -p et la conservation des liens symboliques : c'est l'option d'une copie de sauvegarde fidèle. -r copie seulement récursivement. La demande de confirmation est -i ; cp n'ajoute jamais à la fin d'un fichier." },
      { q: "Vous tapez mv rapport.txt archives alors que le répertoire archives n'existe pas. Que se passe-t-il ?", choix: ["Un message d'erreur, rien n'est modifié", "Le répertoire archives est créé et le fichier y est déplacé", "Le fichier rapport.txt est renommé archives", "Le fichier est copié en archives et l'original conservé"], bonne: 2, explication: "Renommer, c'est déplacer vers un nouveau nom : faute de répertoire archives, mv renomme le fichier. mv ne crée jamais de répertoire et ne conserve pas l'original. Écrire archives/ avec une barre oblique finale ferait échouer la commande au lieu de renommer." },
      { q: "Un utilisateur signale une erreur intermittente. Vous voulez voir en direct les nouvelles lignes d'un fichier journal pendant qu'il reproduit le problème. Quelle commande utilisez-vous ?", choix: ["tail -f fichier", "cat fichier", "head -n 50 fichier", "file fichier"], bonne: 0, explication: "tail -f affiche les dernières lignes puis chaque nouvelle ligne au moment où elle est écrite ; Ctrl+C arrête le suivi. cat affiche le contenu actuel puis rend la main, head le début du fichier, et file sa nature." },
      { q: "On supprime le fichier cible d'un lien symbolique. Que devient le lien ?", choix: ["Il est supprimé automatiquement", "Il pointe vers la copie la plus récente du fichier", "Il conserve les données de la cible", "Il devient un lien cassé"], bonne: 3, explication: "Un lien symbolique contient seulement le chemin de sa cible : si elle disparaît, le lien est cassé. C'est un lien physique qui garde les données accessibles, car il désigne le même inode. Rien n'est supprimé ni redirigé automatiquement." },
      { q: "Quelle affirmation sur les liens physiques est exacte ?", choix: ["Un lien physique peut désigner un répertoire", "Un lien physique ne peut pas traverser deux systèmes de fichiers", "Un lien physique possède son propre inode", "Un lien physique devient cassé si l'autre nom est supprimé"], bonne: 1, explication: "Un numéro d'inode n'a de sens qu'à l'intérieur d'un système de fichiers : un lien physique ne peut donc pas viser un autre volume (ni /tmp en tmpfs sur Debian 13). Il partage l'inode de la cible, ne peut pas viser un répertoire, et les données restent accessibles tant qu'il reste un nom." },
      { q: "Quelle commande supprime uniquement les archives .gz de plus de 90 jours sous /var/log ?", choix: ["sudo find /var/log -delete -name \"*.gz\" -mtime +90", "sudo find /var/log -name \"*.gz\" -mtime +90 -delete", "sudo find /var/log -name *.gz -delete -mtime +90", "sudo rm /var/log/*.gz -mtime +90"], bonne: 1, explication: "-delete s'applique à ce qui a passé les critères placés avant lui : il doit donc être en fin de ligne. Placé avant, il supprime tout ce qui est parcouru. Sans guillemets, *.gz risque d'être développé par le shell, et rm ne connaît pas -mtime." },
      { q: "locate ne trouve pas un fichier créé il y a une heure, alors que ls le montre. Que faites-vous ?", choix: ["Vous réinstallez plocate", "Vous redémarrez le serveur pour que locate relise l'ensemble du disque au démarrage", "Vous mettez l'index à jour avec sudo updatedb, ou vous cherchez avec find", "Vous renommez le fichier en minuscules"], bonne: 2, explication: "locate interroge un index mis à jour une fois par jour : un fichier récent n'y figure pas encore. sudo updatedb force la mise à jour ; find, qui parcourt réellement le disque, est toujours exact. Ni réinstallation, ni redémarrage, ni renommage ne sont utiles." },
      { q: "Dans vim, vous avez fait des modifications malencontreuses. Comment quitter sans rien enregistrer ?", choix: [":wq puis Entrée", "Ctrl+X", "Échap, puis :q! et Entrée", ":x puis Entrée"], bonne: 2, explication: ":q! quitte sans enregistrer, après Échap pour revenir au mode normal. :wq et :x enregistrent puis quittent. Ctrl+X est le raccourci de sortie de nano, pas de vim." },
      { q: "Que décrit man 5 passwd, par rapport à man passwd ?", choix: ["Le format du fichier /etc/passwd, alors que man passwd décrit la commande passwd", "La documentation de la version 5 de la commande passwd, plus récente que celle affichée par défaut", "Les cinq premières lignes du manuel", "La traduction française du manuel"], bonne: 0, explication: "Les pages de manuel sont classées en sections : 1 pour les commandes, 5 pour les formats de fichiers de configuration, 8 pour l'administration. Le chiffre désigne la section, ni une version, ni un nombre de lignes, ni une langue." },
      { q: "Vous devez modifier /etc/hosts sur SRV-LNX01. Quelle méthode est recommandée ?", choix: ["sudo chmod 666 /etc/hosts puis nano /etc/hosts", "sudo vim /etc/hosts sans copie préalable, puisque vim conserve un historique des modifications annulable avec u", "nano /etc/hosts avec votre compte, puis enregistrer", "sudo cp -a /etc/hosts /etc/hosts.2026-11-18.bak, puis sudoedit /etc/hosts, puis relire avec cat"], bonne: 3, explication: "Copie datée pour le retour arrière, sudoedit pour n'enregistrer qu'en fin d'édition avec les droits de root, relecture avant d'appliquer. Ouvrir les droits du fichier à tous est une faute de sécurité, l'historique de vim ne remplace pas une copie, et votre compte ne peut pas enregistrer un fichier de root." },
      { q: "Un fichier nommé facture.pdf est reçu sur le serveur. Comment savoir ce qu'il contient réellement ?", choix: ["file facture.pdf, qui examine le contenu et non l'extension", "ls -l facture.pdf, qui affiche le type", "stat facture.pdf, qui lit l'extension", "cat facture.pdf | head"], bonne: 0, explication: "Linux ne se fie pas à l'extension : file analyse le contenu et en déduit la nature (texte, archive, PDF, exécutable). La première lettre de ls -l ne distingue que fichier ordinaire, répertoire, lien ou périphérique ; stat affiche les métadonnées ; afficher un binaire avec cat produit des caractères illisibles." }
    ]
  },
  tp: {
    titre: "Se repérer et manipuler les fichiers sur SRV-LNX01",
    duree: "2 h",
    objectif: "Parcourir l'arborescence de SRV-LNX01, créer, copier, déplacer et supprimer des fichiers en sécurité, lire et identifier des fichiers, créer des liens, rechercher avec les caractères génériques, find et locate, modifier un fichier système avec une copie de sécurité et trouver seul la documentation.",
    materiel: [
      "La VM SRV-LNX01 (Debian 13) installée en m03-c01, avec sa capture instantanée de référence",
      "Le compte adm.dupont, membre du groupe sudo",
      "Deux sessions ouvertes sur le serveur (deux fenêtres SSH ou une session SSH et la console) pour l'étape 4"
    ],
    etapes: [
      { titre: "Se repérer dans l'arborescence", html: `
<p>Les sorties du cours et de ce TP sont en anglais. Pour obtenir les mêmes messages sur un serveur installé en français, préfixez une commande par <code>LC_ALL=C</code>.</p>
<pre><code class="lang-bash">ls -F /
ls -ld /bin /sbin /lib
findmnt /tmp
file /bin /etc/hostname /usr/bin/ls /dev/sda</code></pre>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ ls -ld /bin /sbin /lib
lrwxrwxrwx 1 root root 7 Oct  2 14:03 /bin -&gt; usr/bin
lrwxrwxrwx 1 root root 7 Oct  2 14:03 /lib -&gt; usr/lib
lrwxrwxrwx 1 root root 8 Oct  2 14:03 /sbin -&gt; usr/sbin</pre>
<p>Notez : les trois répertoires historiques sont des liens symboliques (fusion de <code>/usr</code>) ; leur taille (7 ou 8 octets) est la longueur du chemin qu'ils contiennent. <code>findmnt /tmp</code> doit indiquer le type <code>tmpfs</code>. Les dates dépendent de votre installation.</p>` },
      { titre: "Naviguer avec des chemins absolus et relatifs", html: `
<pre><code class="lang-bash">pwd
cd /var/log ; pwd
cd ../lib/apt ; pwd
cd -
cd ../../etc/ssh ; pwd
cd ; pwd</code></pre>
<p>Résultats attendus, dans l'ordre : <code>/home/adm.dupont</code>, <code>/var/log</code>, <code>/var/lib/apt</code>, <code>/var/log</code> (affiché par <code>cd -</code>), <code>/etc/ssh</code>, <code>/home/adm.dupont</code>.</p>
<p>Entraînez-vous ensuite à la complétion : tapez <code>cd /usr/sh</code> puis <kbd>Tab</kbd>, puis <code>ls /etc/ss</code> et deux fois <kbd>Tab</kbd> pour voir les possibilités.</p>` },
      { titre: "Créer, copier, déplacer et supprimer", html: `
<pre><code class="lang-bash">mkdir -p ~/tp-m03c02/{doc,scripts,exports}
cd ~/tp-m03c02
touch doc/notes.txt
cp /etc/hostname scripts/
cp -a scripts scripts-sauvegarde
mv doc/notes.txt doc/notes-installation.txt
mkdir -p archives
mv doc/notes-installation.txt archives/
ls -la . archives
rm -i scripts/hostname
rmdir archives
rm -r scripts-sauvegarde</code></pre>
<p>Observez : <code>rm -i</code> demande confirmation (répondez <code>y</code>) ; <code>rmdir archives</code> échoue avec <code>Directory not empty</code>. Pour constater le comportement silencieux de <code>mv</code>, tapez ensuite <code>touch a.txt b.txt</code> puis <code>mv a.txt b.txt</code> : <code>b.txt</code> est écrasé sans message. Recommencez avec <code>mv -i</code>.</p>` },
      { titre: "Lire des fichiers et suivre un journal en direct", html: `
<pre><code class="lang-bash">cat -n /etc/hosts
head -n 5 /etc/passwd
less /etc/passwd          # tapez /adm.dupont puis Entrée, n, puis q
sudo tail -n 20 /var/log/dpkg.log</code></pre>
<p>Dans une <strong>seconde session</strong>, lancez le suivi en direct :</p>
<pre><code class="lang-bash">sudo tail -f /var/log/dpkg.log</code></pre>
<p>Dans la première, installez l'outil qui fournit <code>locate</code> :</p>
<pre><code class="lang-bash">sudo apt install plocate</code></pre>
<p>Les lignes de l'installation (états <code>unpacked</code>, <code>installed</code>) apparaissent en direct dans la seconde session. Arrêtez le suivi avec <kbd>Ctrl</kbd>+<kbd>C</kbd>.</p>` },
      { titre: "Identifier un fichier : file et stat", html: `
<pre><code class="lang-bash">cd ~/tp-m03c02
cp /usr/bin/ls exports/rapport.pdf
file exports/rapport.pdf
stat exports/rapport.pdf
touch exports/rapport.pdf
stat exports/rapport.pdf</code></pre>
<p><code>file</code> révèle un exécutable ELF malgré l'extension <code>.pdf</code>. Comparez les deux sorties de <code>stat</code> : <code>touch</code> a mis à jour la date <strong>Modify</strong> (celle de <code>ls -l</code>) ainsi que <strong>Change</strong>, sans modifier le contenu. Relevez dans votre compte rendu le numéro d'inode et les droits en notation octale affichés par <code>stat</code>.</p>` },
      { titre: "Créer des liens physiques et symboliques", html: `
<pre><code class="lang-bash">cd ~/tp-m03c02/exports
echo "tournee;chauffeur" &gt; tournees.csv
ln tournees.csv copie-dure.csv
ln -s tournees.csv raccourci.csv
ls -li
rm tournees.csv
ls -li
cat copie-dure.csv
cat raccourci.csv
ln copie-dure.csv /tmp/essai.csv</code></pre>
<p>Résultats attendus : même inode et compteur à 2 pour les deux premiers noms ; après <code>rm</code>, <code>copie-dure.csv</code> reste lisible (compteur à 1), <code>raccourci.csv</code> est cassé (<code>No such file or directory</code>), et le lien physique vers <code>/tmp</code> est refusé (<code>Invalid cross-device link</code>), car <code>/tmp</code> est un autre système de fichiers. La redirection <code>&gt;</code> qui crée <code>tournees.csv</code> est expliquée en m04-c01.</p>` },
      { titre: "Caractères génériques et find", html: `
<pre><code class="lang-bash">cd ~/tp-m03c02/exports
touch rapport-1.txt rapport-2.txt rapport-12.txt rapport-a.txt .modele.csv
echo rapport-?.txt
echo rapport-[0-9]*.txt
echo *.csv
ls -a
find ~/tp-m03c02 -name "*.txt"
find ~/tp-m03c02 -type f -mmin -60
sudo find /var -type f -size +50M
sudo find /var/log -name "*.gz" -mtime +7 -exec ls -lh {} +</code></pre>
<p>Vérifiez que <code>rapport-12.txt</code> n'apparaît pas avec <code>?</code> et que <code>.modele.csv</code> n'apparaît qu'avec <code>ls -a</code>. Les deux dernières recherches peuvent ne rien renvoyer sur une VM récente : c'est normal, notez-le.</p>` },
      { titre: "Rechercher avec locate et identifier une commande", html: `
<pre><code class="lang-bash">locate sshd_config
touch ~/tp-m03c02/exports/introuvable-ce-matin.txt
locate introuvable-ce-matin.txt
sudo updatedb
locate introuvable-ce-matin.txt
type ls
type cd
which nano</code></pre>
<p>Le second <code>locate</code> ne renvoie rien ; le troisième, après <code>updatedb</code>, trouve le fichier. <code>type</code> révèle que <code>ls</code> est un alias (avec la configuration par défaut de <code>.bashrc</code>, si les couleurs sont activées) et que <code>cd</code> est une commande interne du shell.</p>` },
      { titre: "Modifier un fichier système, puis s'entraîner à vim", html: `
<pre><code class="lang-bash">sudo cp -a /etc/hosts /etc/hosts.2026-11-18.bak
ls -l /etc/hosts*
sudoedit /etc/hosts</code></pre>
<p>Ajoutez à la fin la ligne <code>10.10.10.40 SRV-SUP01.ad.durand-transports.example SRV-SUP01</code>, enregistrez et quittez, puis relisez avec <code>cat -n /etc/hosts</code>. Entraînez-vous ensuite à vim sur une copie sans risque :</p>
<pre><code class="lang-bash">cp /etc/hosts ~/tp-m03c02/doc/hosts-copie
vim ~/tp-m03c02/doc/hosts-copie</code></pre>
<p>Dans vim : <code>:set number</code>, <kbd>G</kbd>, <kbd>dd</kbd> (supprime la dernière ligne), <kbd>u</kbd> (annule), <kbd>gg</kbd>, <kbd>o</kbd> puis tapez <code># copie d'entraînement</code>, <kbd>Échap</kbd>, <code>:wq</code>. Rouvrez le fichier, faites une modification quelconque et quittez avec <code>:q!</code> : vérifiez avec <code>cat</code> qu'elle n'a pas été enregistrée. Si la commande <code>vim</code> est introuvable, <code>vi</code> lance la version réduite installée par défaut.</p>` },
      { titre: "Trouver seul la documentation", html: `
<pre><code class="lang-bash">ls --help | head -n 20
man cp                     # cherchez /archive puis n ; q pour quitter
man 5 passwd
man -k partition
ls /usr/share/doc/openssh-server/</code></pre>
<p>Notez dans votre compte rendu : l'option de <code>cp</code> qui demande confirmation, la signification du deuxième champ de <code>/etc/passwd</code> d'après <code>man 5 passwd</code>, et deux commandes trouvées par <code>man -k partition</code>. Le pipe <code>|</code> utilisé dans la première ligne est expliqué en m04-c01.</p>` }
    ],
    verification: [
      "findmnt /tmp affiche le type tmpfs et ls -ld /bin montre un lien vers usr/bin",
      "La séquence de cd de l'étape 2 donne exactement les répertoires attendus",
      "Le répertoire ~/tp-m03c02 contient doc, scripts, exports et archives, et scripts-sauvegarde a été supprimé",
      "ls -li montre deux noms de même inode avec un compteur à 2, puis un lien symbolique cassé après suppression de la cible",
      "Le lien physique vers /tmp est refusé et l'explication (autre système de fichiers) figure au compte rendu",
      "locate trouve le fichier introuvable-ce-matin.txt seulement après sudo updatedb",
      "/etc/hosts contient la ligne de SRV-SUP01 et la copie /etc/hosts.2026-11-18.bak existe avec les mêmes droits que l'original"
    ],
    pourAllerPlusLoin: `
<p>Explorez <code>/proc</code> : <code>cat /proc/cpuinfo</code>, <code>cat /proc/meminfo</code>, puis <code>ls /proc/1</code> pour le premier processus (voir m03-c05). Recherchez ensuite tous les liens symboliques cassés de votre répertoire de TP avec <code>find ~/tp-m03c02 -xtype l</code> et lisez dans <code>man find</code> le rôle de <code>-xtype</code>. Enfin, installez le paquet <code>manpages-fr</code> et comparez <code>man cp</code> et <code>LC_ALL=C man cp</code> : notez une option dont la traduction est moins précise ou absente.</p>`
  }
});

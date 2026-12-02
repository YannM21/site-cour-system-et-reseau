COURSE.registerExos({
  id: "m03-c03",
  exercices: [
    {
      titre: "Lire les fichiers de comptes de SRV-LNX01",
      niveau: 1,
      enonce: `
<p>Voici des extraits des fichiers de comptes de SRV-LNX01, relevés le 21 novembre 2026 :</p>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ grep -E '^(root|www-data|admlocal|adm.dupont|j.martin|s.bernard|l.petit|svc-tournees|nobody):' /etc/passwd
root:x:0:0:root:/root:/bin/bash
www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin
nobody:x:65534:65534:nobody:/nonexistent:/usr/sbin/nologin
admlocal:x:1000:1000:Administration locale,,,:/home/admlocal:/bin/bash
adm.dupont:x:1001:1001:Admin Dupont,,,:/home/adm.dupont:/bin/bash
j.martin:x:1002:1002:Julien Martin,,,:/home/j.martin:/bin/bash
s.bernard:x:1003:1003:Sandrine Bernard:/home/s.bernard:/bin/bash
l.petit:x:1004:1004:Lucas Petit,,,:/home/l.petit:/usr/sbin/nologin
svc-tournees:x:995:995::/var/lib/tournees:/usr/sbin/nologin
adm.dupont@SRV-LNX01:~$ grep -E '^(sudo|exploitation|j.martin):' /etc/group
sudo:x:27:admlocal,adm.dupont
j.martin:x:1002:
exploitation:x:1005:j.martin,s.bernard
adm.dupont@SRV-LNX01:~$ sudo grep -E '^(root|j.martin|l.petit|svc-tournees):' /etc/shadow
root:*:20728:0:99999:7:::
j.martin:$y$j9T$Qm1x...(empreinte tronquée)...:20776:0:99999:7:::
l.petit:!$y$j9T$Hc7p...(empreinte tronquée)...:20776:0:99999:7::1:
svc-tournees:!:20776::::::</pre>
<ol>
  <li>Classez les comptes listés en trois catégories : super-utilisateur, comptes système, comptes humains. Sur quel critère vous appuyez-vous ?</li>
  <li>Quel est le groupe principal de <code>j.martin</code> ? Ses groupes secondaires ? Pourquoi <code>j.martin</code> n'apparaît-il pas comme membre sur la ligne du groupe <code>j.martin</code> ?</li>
  <li>Quels comptes ne peuvent pas ouvrir de session interactive, et pourquoi ?</li>
  <li>Quel algorithme protège le mot de passe de <code>j.martin</code> ? Le mot de passe lui-même est-il stocké quelque part ?</li>
  <li>Décrivez précisément l'état du compte <code>l.petit</code> (trois indices).</li>
  <li>Le champ 3 de <code>j.martin</code> vaut 20776. Que représente-t-il ?</li>
  <li>Pourquoi <code>/etc/passwd</code> est-il lisible par tous, alors que <code>/etc/shadow</code> exige <code>sudo</code> ?</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Super-utilisateur</strong> : <code>root</code> (UID 0). <strong>Comptes système</strong> (UID 1 à 999, plus <code>nobody</code>, 65534) : <code>www-data</code> (33), <code>svc-tournees</code> (995), <code>nobody</code>. <strong>Comptes humains</strong> (UID 1000 et plus) : <code>admlocal</code>, <code>adm.dupont</code>, <code>j.martin</code>, <code>s.bernard</code>, <code>l.petit</code>. Le critère est l'UID, troisième champ de <code>/etc/passwd</code> ; les plages sont fixées dans <code>/etc/login.defs</code>. L'UID exact de <code>svc-tournees</code> dépend des comptes système déjà présents : <code>useradd --system</code> prend un numéro libre sous 1000.</li>
  <li>Groupe principal : <code>j.martin</code> (GID 1002, quatrième champ de <code>/etc/passwd</code>), selon le principe des groupes privés de Debian. Groupe secondaire : <code>exploitation</code>. La ligne d'un groupe dans <code>/etc/group</code> ne liste que les membres <strong>secondaires</strong> ; ceux dont c'est le groupe principal figurent dans le champ GID de <code>/etc/passwd</code>.</li>
  <li><code>www-data</code>, <code>nobody</code>, <code>svc-tournees</code> et <code>l.petit</code> ont le shell <code>/usr/sbin/nologin</code> : même avec un mot de passe, aucune session interactive n'est possible. <code>root</code> a un shell, mais son mot de passe est inutilisable (<code>*</code>) : il est verrouillé, l'administration passe par <code>sudo</code>.</li>
  <li><code>$y$</code> désigne <strong>yescrypt</strong>, l'algorithme par défaut de Debian depuis la version 11. Seule l'<strong>empreinte</strong> est stockée : à la connexion, le système calcule l'empreinte du mot de passe saisi et la compare.</li>
  <li><code>l.petit</code> est <strong>désactivé</strong> de trois façons : <code>!</code> devant l'empreinte (mot de passe verrouillé, <code>usermod -L</code>) ; champ 8 (expiration du compte) à <code>1</code>, c'est-à-dire le 2 janvier 1970, une date passée qui bloque toute authentification (<code>usermod -e 1</code>) ; shell <code>nologin</code>. C'est exactement la procédure de départ du cours : le compte est bloqué mais pas supprimé, ses fichiers restent récupérables.</li>
  <li>La date du dernier changement de mot de passe, en jours depuis le 1er janvier 1970 : 20776 correspond au 19 novembre 2026 (calcul vérifié avec la commande <code>date</code>). <code>sudo chage -l j.martin</code> l'affiche en clair.</li>
  <li>De nombreux programmes doivent traduire un UID en nom (c'est ce que fait <code>ls -l</code>) : <code>/etc/passwd</code> doit être lisible. Les empreintes, elles, sont isolées dans <code>/etc/shadow</code>, réservé à root et au groupe <code>shadow</code>, pour qu'un utilisateur ne puisse pas les récupérer et tenter de les casser hors ligne.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : croire que le <code>x</code> de <code>/etc/passwd</code> est un mot de passe ; penser qu'un compte sans membre listé dans <code>/etc/group</code> est vide ; confondre le <code>!</code> d'un mot de passe verrouillé (devant l'empreinte) et le <code>!</code> ou <code>*</code> seul d'un compte sans mot de passe utilisable.</p>`
    },
    {
      titre: "Convertir les droits et prévoir l'effet du umask",
      niveau: 1,
      enonce: `
<p><strong>Partie A.</strong> Complétez le tableau (convertissez dans un sens ou dans l'autre) :</p>
<table>
  <thead><tr><th>Symbolique</th><th>Octal</th></tr></thead>
  <tbody>
    <tr><td><code>rwxr-x---</code></td><td>?</td></tr>
    <tr><td>?</td><td><code>640</code></td></tr>
    <tr><td><code>rw-rw-r--</code></td><td>?</td></tr>
    <tr><td>?</td><td><code>711</code></td></tr>
    <tr><td><code>r--------</code></td><td>?</td></tr>
  </tbody>
</table>
<p><strong>Partie B.</strong> Le fichier <code>rapport.txt</code> est en 644. On lui applique successivement les commandes suivantes. Donnez les droits (octal et symbolique) après chacune.</p>
<ol>
  <li><code>chmod u+x rapport.txt</code></li>
  <li><code>chmod g+w,o-r rapport.txt</code></li>
  <li><code>chmod a-x rapport.txt</code></li>
  <li><code>chmod o=r rapport.txt</code></li>
</ol>
<p><strong>Partie C.</strong> Pour chaque umask, donnez les droits d'un nouveau fichier et d'un nouveau répertoire : <code>022</code>, <code>027</code>, <code>077</code>, <code>002</code>.</p>
<p><strong>Partie D.</strong> Interprétez ces affichages : <code>-rwsr-xr-x</code>, <code>drwxrwxrwt</code>, <code>drwxrws---</code>, <code>drwxrws--T</code>. Donnez la valeur octale à quatre chiffres de chacun.</p>`,
      correction: `
<p><strong>Partie A</strong> (r = 4, w = 2, x = 1, un chiffre par catégorie) :</p>
<table>
  <thead><tr><th>Symbolique</th><th>Octal</th><th>Détail</th></tr></thead>
  <tbody>
    <tr><td><code>rwxr-x---</code></td><td><code>750</code></td><td>4+2+1, 4+0+1, 0</td></tr>
    <tr><td><code>rw-r-----</code></td><td><code>640</code></td><td>6 = rw, 4 = r, 0 = rien</td></tr>
    <tr><td><code>rw-rw-r--</code></td><td><code>664</code></td><td>4+2, 4+2, 4</td></tr>
    <tr><td><code>rwx--x--x</code></td><td><code>711</code></td><td>7 = rwx, 1 = x seul</td></tr>
    <tr><td><code>r--------</code></td><td><code>400</code></td><td>lecture pour le seul propriétaire</td></tr>
  </tbody>
</table>
<p><strong>Partie B</strong> :</p>
<ol>
  <li><code>744</code>, <code>rwxr--r--</code> : x ajouté au seul propriétaire.</li>
  <li><code>760</code>, <code>rwxrw----</code> : w ajouté au groupe, r retiré aux autres.</li>
  <li><code>660</code>, <code>rw-rw----</code> : x retiré à tous (<code>a</code>).</li>
  <li><code>664</code>, <code>rw-rw-r--</code> : <code>=</code> fixe exactement les droits des autres à r.</li>
</ol>
<p><strong>Partie C</strong> (droits demandés 666 pour un fichier, 777 pour un répertoire, moins le umask) :</p>
<table>
  <thead><tr><th>umask</th><th>Fichier</th><th>Répertoire</th></tr></thead>
  <tbody>
    <tr><td><code>022</code></td><td><code>644</code> rw-r--r--</td><td><code>755</code> rwxr-xr-x</td></tr>
    <tr><td><code>027</code></td><td><code>640</code> rw-r-----</td><td><code>750</code> rwxr-x---</td></tr>
    <tr><td><code>077</code></td><td><code>600</code> rw-------</td><td><code>700</code> rwx------</td></tr>
    <tr><td><code>002</code></td><td><code>664</code> rw-rw-r--</td><td><code>775</code> rwxrwxr-x</td></tr>
  </tbody>
</table>
<p>Ces valeurs ont été vérifiées par un calcul en Bash (<code>printf '%o' $(( 0666 &amp; ~0027 ))</code> affiche <code>640</code>). Le umask ne fait que retirer : un fichier n'est jamais créé exécutable par le seul effet du umask.</p>
<p><strong>Partie D</strong> :</p>
<ul>
  <li><code>-rwsr-xr-x</code> = <code>4755</code> : exécutable setuid ; il s'exécute avec l'identité de son propriétaire (cas de <code>/usr/bin/passwd</code>).</li>
  <li><code>drwxrwxrwt</code> = <code>1777</code> : répertoire ouvert à tous avec sticky bit ; chacun ne supprime que ses propres fichiers (cas de <code>/tmp</code>).</li>
  <li><code>drwxrws---</code> = <code>2770</code> : répertoire de groupe avec setgid ; les fichiers créés héritent du groupe du répertoire.</li>
  <li><code>drwxrws--T</code> = <code>3770</code> : setgid et sticky. Le <code>T</code> majuscule signale le sticky posé sans le <code>x</code> des autres. Comme le précise le cours, ce <code>T</code> n'est pas une erreur : les autres n'ont volontairement aucun droit, et le sticky agit sur les membres du groupe, qui ne peuvent supprimer que leurs propres fichiers.</li>
</ul>
<p><strong>Erreurs fréquentes</strong> : additionner les chiffres d'une catégorie à l'autre (750 ne vaut pas « 12 ») ; soustraire le umask chiffre par chiffre en oubliant qu'il retire des droits (le résultat est le même tant que le umask ne retire que des droits présents, mais le raisonnement « retirer » évite les erreurs) ; croire que <code>chmod o=r</code> ajoute r en conservant les autres droits des autres (c'est <code>+</code> qui ajoute).</p>`
    },
    {
      titre: "Diagnostiquer un « Permission denied » dans le partage de l'Exploitation",
      niveau: 2,
      enonce: `
<p>Le répertoire partagé du service Exploitation a été créé rapidement par un collègue. Ce matin, <code>s.bernard</code>, ajoutée au groupe <code>exploitation</code> hier en fin de journée pendant qu'elle était connectée, appelle : elle ne peut même pas ouvrir le répertoire. Vous relevez :</p>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ ls -ld /srv/partages/exploitation
drwxrwx--- 2 root exploitation 4096 Nov 19 11:02 /srv/partages/exploitation
adm.dupont@SRV-LNX01:~$ sudo ls -l /srv/partages/exploitation
total 12
-rw-r--r-- 1 j.martin  j.martin  5120 Nov 20 09:14 planning-s47.ods
-rw-r--r-- 1 s.bernard s.bernard 3072 Nov 19 10:02 tournees-grenoble.ods
adm.dupont@SRV-LNX01:~$ id s.bernard
uid=1003(s.bernard) gid=1003(s.bernard) groups=1003(s.bernard),1005(exploitation)</pre>
<p>Dans la session de s.bernard, ouverte depuis hier :</p>
<pre class="terminal">s.bernard@SRV-LNX01:~$ id
uid=1003(s.bernard) gid=1003(s.bernard) groups=1003(s.bernard)
s.bernard@SRV-LNX01:~$ ls /srv/partages/exploitation
ls: cannot open directory '/srv/partages/exploitation': Permission denied</pre>
<ol>
  <li>Pourquoi <code>id s.bernard</code> et <code>id</code> lancé par s.bernard ne donnent-ils pas le même résultat ? Que doit-elle faire ?</li>
  <li>Une fois ce premier point réglé, pourra-t-elle <strong>lire</strong> <code>planning-s47.ods</code> ? Le <strong>modifier</strong> ? Le <strong>supprimer</strong> ? Raisonnez avec la règle propriétaire, groupe, autres.</li>
  <li>Quels sont les deux défauts de conception de ce partage qui expliquent la situation du fichier <code>planning-s47.ods</code> ?</li>
  <li>Écrivez les commandes qui corrigent le répertoire et les fichiers existants, et qui garantissent que les futurs fichiers seront modifiables par tout le groupe. Décidez si l'on doit empêcher chacun de supprimer les fichiers des autres.</li>
</ol>`,
      correction: `
<ol>
  <li><code>id s.bernard</code> lit les fichiers de comptes, à jour : elle est bien dans <code>exploitation</code>. <code>id</code> sans argument affiche les groupes <strong>de la session en cours</strong>, fixés à l'ouverture de celle-ci. Un changement de groupe ne s'applique qu'aux <strong>nouvelles</strong> sessions : elle doit se déconnecter et se reconnecter. Sans le groupe, elle est « autre » pour le répertoire (<code>---</code>) et ne peut ni le lister ni le traverser.</li>
  <li>Pour <code>planning-s47.ods</code> (propriétaire j.martin, groupe j.martin, <code>rw-r--r--</code>), s.bernard n'est ni le propriétaire ni membre du groupe <code>j.martin</code> : ce sont les droits des <strong>autres</strong> qui s'appliquent, <code>r--</code>. Elle peut donc le <strong>lire</strong> (elle traverse le répertoire grâce au groupe <code>exploitation</code>), mais <strong>pas le modifier</strong>. En revanche, elle peut le <strong>supprimer</strong> : supprimer est un droit d'écriture sur le <em>répertoire</em>, qu'elle possède via le groupe <code>exploitation</code> (<code>rwx</code>).</li>
  <li>Premier défaut : le répertoire n'a pas le <strong>bit setgid</strong> (<code>rwx</code> et non <code>rws</code> pour le groupe) ; les fichiers créés prennent le groupe principal de leur créateur (<code>j.martin</code>) au lieu de <code>exploitation</code>. Second défaut : avec le <strong>umask 022</strong>, les fichiers sont créés en 644, sans écriture pour le groupe.</li>
  <li>Correction :
<pre><code class="lang-bash">sudo chmod 2770 /srv/partages/exploitation                    # setgid : héritage du groupe
sudo chgrp -R exploitation /srv/partages/exploitation         # fichiers existants dans le bon groupe
sudo chmod -R g+rwX /srv/partages/exploitation                # modifiables par le groupe (X : x sur les répertoires seulement)
sudo setfacl -m d:g:exploitation:rwx /srv/partages/exploitation   # ACL par défaut : héritée par les nouveaux fichiers
ls -ld /srv/partages/exploitation
getfacl /srv/partages/exploitation</code></pre>
  On évite ici un motif comme <code>/srv/partages/exploitation/*.ods</code> : c'est le shell d'<code>adm.dupont</code>, qui n'a pas accès au répertoire, qui développerait le caractère générique avant <code>sudo</code> ; le motif resterait tel quel et la commande échouerait. Les options récursives traitent le contenu avec les droits de root. L'ACL par défaut résout le problème du umask pour tous les fichiers créés dans le répertoire, sans toucher au umask des utilisateurs (l'autre solution du cours, un umask 002 pour ces comptes, agirait sur tous leurs fichiers). Pour empêcher chacun de supprimer les fichiers des autres, on remplace la première commande par <code>sudo chmod 3770 /srv/partages/exploitation</code> (affichage <code>drwxrws--T</code>). C'est un choix d'organisation : dans un service où chacun gère ses propres documents, le sticky évite les suppressions accidentelles du type de celle du cas réel du cours ; dans une équipe qui réorganise collectivement ses dossiers, on peut s'en passer, mais la sauvegarde devient d'autant plus importante.</li>
</ol>
<p><strong>Méthode à retenir</strong> (astuce du cours) : identité réelle de la session (<code>id</code>), droit <code>x</code> sur chaque répertoire du chemin (<code>namei -l</code>), droits sur le fichier compte tenu des ACL (<code>getfacl</code>), nouveaux groupes actifs (session rouverte).</p>
<p><strong>Erreurs fréquentes</strong> : répondre par <code>chmod -R 777</code> ; croire que l'on ne peut supprimer que les fichiers que l'on peut modifier ; oublier les fichiers existants (le setgid ne change que les fichiers créés <em>après</em>) ; conclure à une erreur de droits alors que la session n'a simplement pas été rouverte.</p>`
    },
    {
      titre: "Trouver les erreurs d'une délégation sudo",
      niveau: 2,
      enonce: `
<p>Un collègue a voulu permettre au service Exploitation de redémarrer nginx et de lire son journal d'erreurs, et au compte de service <code>svc-tournees</code> de recharger nginx sans mot de passe. Il a aussi voulu ajouter <code>adm.dupont</code> au groupe <code>exploitation</code> pour faire des tests. Résultat : j.martin n'a aucun droit, le script de <code>svc-tournees</code> échoue, et <code>adm.dupont</code> ne peut plus administrer. Voici ce que vous trouvez en vous connectant avec le compte de secours <code>admlocal</code> :</p>
<pre class="terminal">admlocal@SRV-LNX01:~$ ls -l /etc/sudoers.d/
total 12
-r--r----- 1 root root 958 Jul  5  2025 README
-r--r----- 1 root root 112 Nov 20 14:31 exploitation.conf
-rw-r--r-- 1 root root  62 Nov 20 14:40 svc_tournees
admlocal@SRV-LNX01:~$ sudo cat /etc/sudoers.d/exploitation.conf
%exploitation ALL=(root) /usr/bin/systemctl restart nginx, /usr/bin/less /var/log/nginx/error.log
admlocal@SRV-LNX01:~$ sudo cat /etc/sudoers.d/svc_tournees
svc-tournees ALL=(root) NOPASSWD: systemctl reload nginx
admlocal@SRV-LNX01:~$ history | grep usermod
  412  sudo usermod -G exploitation adm.dupont
admlocal@SRV-LNX01:~$ id adm.dupont
uid=1001(adm.dupont) gid=1001(adm.dupont) groups=1001(adm.dupont),1005(exploitation)</pre>
<ol>
  <li>Pourquoi les règles du fichier <code>exploitation.conf</code> n'ont-elles aucun effet ?</li>
  <li>Même dans un fichier correctement nommé, l'une des deux commandes autorisées pour le groupe est dangereuse. Laquelle, et pourquoi ?</li>
  <li>Qu'est-ce qui ne va pas dans <code>svc_tournees</code> (deux points) ? Comment ce fichier a-t-il probablement été créé ?</li>
  <li>Pourquoi <code>adm.dupont</code> a-t-il perdu ses droits ? Comment les lui rendre ?</li>
  <li>Écrivez la procédure corrigée complète, avec les vérifications.</li>
</ol>`,
      correction: `
<ol>
  <li>sudo <strong>ignore</strong> les fichiers de <code>/etc/sudoers.d/</code> dont le nom contient un point (ou se termine par <code>~</code>) : <code>exploitation.conf</code> est donc ignoré, sans aucun message.</li>
  <li><code>/usr/bin/less</code> : un pager permet de lancer d'autres commandes depuis son interface. Lancé en root par sudo, il donne en pratique un <strong>shell root</strong> à tout membre du groupe. Pour lire un journal, on donne plutôt l'appartenance au groupe <code>adm</code>, qui permet la lecture des journaux sans aucun droit d'administration (voir m03-c04), ou l'on autorise une commande qui ne fait qu'afficher.</li>
  <li>La commande <code>systemctl</code> est écrite <strong>sans chemin absolu</strong> : sudo exige un chemin complet (<code>/usr/bin/systemctl</code>), et <code>visudo</code> aurait signalé l'erreur à l'enregistrement en demandant quoi faire, au lieu d'enregistrer silencieusement un fichier invalide. Les droits (<code>rw-r--r--</code>) ne sont pas ceux attendus (<code>0440</code>). Ces deux indices montrent que le fichier a été écrit avec un éditeur ordinaire, et non avec <code>visudo -f</code>, qui vérifie la syntaxe avant d'enregistrer. Comme le rappelle le cours, une erreur de syntaxe dans un fichier sudoers peut rendre sudo inutilisable : c'est pourquoi on teste avec <code>visudo -c</code>.</li>
  <li><code>usermod -G</code> sans <code>-a</code> a <strong>remplacé</strong> tous ses groupes secondaires par <code>exploitation</code> : il a perdu <code>sudo</code>. Root étant verrouillé, c'est le compte de secours <code>admlocal</code> qui permet de réparer : <code>sudo usermod -aG sudo adm.dupont</code>, puis reconnexion d'<code>adm.dupont</code>.</li>
  <li>Procédure corrigée, en gardant pendant toute l'opération une seconde session ouverte avec <code>sudo -i</code> (filet de sécurité si sudo devenait inutilisable) :
<pre><code class="lang-bash"># Rendre ses droits à adm.dupont (depuis admlocal)
sudo usermod -aG sudo adm.dupont
id adm.dupont                                   # 27(sudo) doit réapparaître

# Supprimer les deux fichiers fautifs
sudo rm /etc/sudoers.d/exploitation.conf /etc/sudoers.d/svc_tournees

# Créer les règles avec visudo, dans des fichiers sans point
sudo visudo -f /etc/sudoers.d/exploitation
#   %exploitation ALL=(root) /usr/bin/systemctl restart nginx, /usr/bin/systemctl status nginx
sudo visudo -f /etc/sudoers.d/svc_tournees
#   svc-tournees ALL=(root) NOPASSWD: /usr/bin/systemctl reload nginx

sudo chmod 0440 /etc/sudoers.d/exploitation /etc/sudoers.d/svc_tournees
sudo visudo -c                                  # tous les fichiers doivent être signalés corrects
ls -l /etc/sudoers.d/</code></pre>
  Vérification côté utilisateur : <code>j.martin</code> se connecte, tape <code>sudo -l</code> (ses deux commandes doivent apparaître), puis <code>sudo systemctl restart nginx</code> (accepté) et <code>sudo systemctl stop nginx</code> (refusé et journalisé). Les refus et les utilisations se retrouvent avec <code>sudo journalctl _COMM=sudo --since today</code>. Pour la lecture des journaux de nginx, ajoutez si nécessaire les membres concernés au groupe <code>adm</code> avec <code>usermod -aG</code>.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : nommer un fichier <code>exploitation.conf</code> « par habitude » ; autoriser un éditeur, un pager ou un shell ; utiliser <code>NOPASSWD</code> pour des personnes ; modifier <code>/etc/sudoers</code> lui-même au lieu d'un fichier séparé ; tester <code>usermod -G</code> sur un compte d'administration.</p>`
    },
    {
      titre: "Mettre en place le partage du service Commercial et organiser le départ d'un stagiaire",
      niveau: 3,
      enonce: `
<p>Le service Commercial de Transports Durand compte une commerciale, Agnès Faure (identifiant <code>a.faure</code>, à créer), et le stagiaire <code>l.petit</code>, dont la convention de stage se termine le 19 décembre 2026. Le responsable demande :</p>
<ul>
  <li>un répertoire <code>/srv/partages/commercial</code> accessible en lecture et en écriture aux seuls membres du service ;</li>
  <li>des fichiers créés par l'un modifiables par l'autre, sans changer le umask de leurs comptes ;</li>
  <li>que chacun ne puisse supprimer que ses propres fichiers ;</li>
  <li>que <code>j.martin</code> (Comptabilité), qui prépare la facturation des nouveaux clients, puisse lire et parcourir ce répertoire et les fichiers qui y seront créés, sans pouvoir rien modifier et sans entrer dans le groupe ;</li>
  <li>que le compte du stagiaire ne puisse plus servir après la fin de sa convention, même si personne n'y pense ;</li>
  <li>une procédure de départ pour le jour où il quitte l'entreprise.</li>
</ul>
<p>Écrivez toutes les commandes, dans l'ordre, puis le résultat attendu de <code>ls -ld</code> et de <code>getfacl</code> sur le répertoire. Justifiez chaque choix.</p>`,
      correction: `
<p><strong>1. Comptes et groupe</strong> :</p>
<pre><code class="lang-bash">sudo useradd -m -s /bin/bash -c "Agnes Faure" a.faure
sudo passwd a.faure                         # mot de passe robuste de votre choix
sudo groupadd commercial
sudo usermod -aG commercial a.faure
sudo usermod -aG commercial l.petit
sudo usermod -e 2026-12-19 l.petit          # expiration automatique du compte
sudo chage -l l.petit                       # vérifier la ligne d'expiration du compte
id a.faure ; id l.petit</code></pre>
<p><code>usermod -e</code> fixe la date d'expiration : le compte se bloquera seul, même si la procédure de départ est oubliée. <code>-aG</code> et non <code>-G</code>, pour ne retirer aucun groupe existant.</p>
<p><strong>2. Répertoire</strong> :</p>
<pre><code class="lang-bash">sudo mkdir -p /srv/partages/commercial
sudo chown root:commercial /srv/partages/commercial
sudo chmod 3770 /srv/partages/commercial    # setgid (2000) + sticky (1000) + rwx root et groupe
sudo setfacl -m d:g:commercial:rwx /srv/partages/commercial   # nouveaux fichiers modifiables par le groupe
sudo setfacl -m u:j.martin:rx /srv/partages/commercial        # j.martin lit et traverse
sudo setfacl -m d:u:j.martin:rx /srv/partages/commercial      # et lira les fichiers créés ensuite
ls -ld /srv/partages/commercial
getfacl /srv/partages/commercial</code></pre>
<pre class="terminal">drwxrws--T+ 2 root commercial 4096 Nov 21 10:15 /srv/partages/commercial
getfacl: Removing leading '/' from absolute path names
# file: srv/partages/commercial
# owner: root
# group: commercial
# flags: -st
user::rwx
user:j.martin:r-x
group::rwx
mask::rwx
other::---
default:user::rwx
default:user:j.martin:r-x
default:group::rwx
default:group:commercial:rwx
default:mask::rwx
default:other::---</pre>
<p>Justifications :</p>
<ul>
  <li><strong>Setgid</strong> : tout fichier créé appartient au groupe <code>commercial</code>, quel que soit son créateur.</li>
  <li><strong>ACL par défaut du groupe</strong> : les nouveaux fichiers sont modifiables par le groupe même avec un umask 022 ; c'est la « solution propre au problème du umask » du cours.</li>
  <li><strong>Sticky</strong> : chacun ne supprime que ses propres fichiers. Le <code>T</code> majuscule (sticky sans <code>x</code> pour les autres) est ici voulu.</li>
  <li><strong>ACL de j.martin</strong> : l'entrée d'accès lui donne la lecture et la traversée du répertoire ; l'entrée par défaut est copiée sur les fichiers créés ensuite. Il n'a pas <code>w</code> : il ne peut ni créer, ni modifier, ni supprimer. Le <code>+</code> en fin de droits signale la présence d'ACL ; le <code>mask</code> (rwx) n'abaisse aucun droit.</li>
  <li><strong>Autres</strong> : <code>---</code>, personne d'autre n'entre.</li>
</ul>
<p><strong>3. Procédure de départ de l.petit</strong>, le jour J :</p>
<pre><code class="lang-bash">sudo usermod -L -e 1 l.petit                 # verrouille le mot de passe et expire le compte immédiatement
sudo usermod -s /usr/sbin/nologin l.petit    # plus de session interactive
sudo find / -xdev -user l.petit              # fichiers qu'il possède sur la racine
sudo find /srv/partages/commercial -user l.petit -exec chown a.faure {} +   # ses fichiers du partage repris par sa responsable
sudo mkdir -p /srv/archives
sudo chmod 700 /srv/archives
sudo cp -a /home/l.petit /srv/archives/      # archive de son répertoire personnel</code></pre>
<ul>
  <li>Le verrouillage seul n'empêche pas une connexion par clé SSH : l'expiration (<code>-e 1</code>) bloque toute authentification, et <code>nologin</code> toute session.</li>
  <li><code>find / -xdev</code> reste sur le système de fichiers de la racine : si <code>/srv/partages</code> est sur un autre volume (voir m03-c05), relancez la recherche sur ce point de montage.</li>
  <li>Le transfert de propriété des fichiers du partage permet à sa responsable de les gérer : avec le sticky, elle ne pourrait sinon pas les supprimer ni les renommer.</li>
  <li>La suppression définitive (<code>sudo deluser --remove-home l.petit</code>) n'intervient qu'après le délai convenu ; avant cela, aucun fichier ne doit encore lui appartenir, sinon il resterait attaché à un UID orphelin réattribuable.</li>
</ul>
<p><strong>Erreurs fréquentes</strong> : mettre j.martin dans le groupe <code>commercial</code> (il aurait l'écriture) ; oublier l'entrée <code>d:u:j.martin</code> (il verrait le répertoire mais pas les fichiers créés plus tard s'ils n'étaient lisibles que par le groupe) ; poser le sticky sur le seul groupe en pensant protéger des « autres » ; supprimer le compte du stagiaire le jour même ; oublier que les ACL exigent l'outil <code>setfacl</code> du paquet <code>acl</code>.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Pour le noyau Linux, qu'est-ce qui identifie le propriétaire d'un fichier ?", choix: ["Le nom du compte, enregistré dans l'inode", "Le numéro d'utilisateur (UID), enregistré dans l'inode", "Le chemin du répertoire personnel", "Le groupe principal du créateur"], bonne: 1, explication: "C'est l'UID qui est stocké dans l'inode ; le nom n'est qu'une étiquette associée au numéro par /etc/passwd. C'est pourquoi un fichier d'un compte supprimé n'affiche plus qu'un numéro. Le groupe est enregistré séparément, sous forme de GID." },
      { q: "Qui peut lire le fichier /etc/shadow sur un Debian standard ?", choix: ["Tous les utilisateurs", "Les membres du groupe sudo seulement", "Root et le groupe shadow", "Personne, même root"], bonne: 2, explication: "/etc/shadow est en lecture pour root et le groupe shadow (droits -rw-r-----). Les membres du groupe sudo ne le lisent qu'en passant par sudo, donc en tant que root. /etc/passwd, lui, est lisible par tous." },
      { q: "Après la commande sudo usermod -G exploitation adm.dupont, adm.dupont ne peut plus utiliser sudo. Pourquoi ?", choix: ["Sans -a, -G a remplacé tous ses groupes secondaires, dont sudo", "Le groupe exploitation interdit sudo", "Son mot de passe a été réinitialisé", "usermod verrouille le compte après chaque modification, par sécurité, jusqu'à la reconnexion"], bonne: 0, explication: "usermod -G remplace la liste des groupes secondaires ; -aG l'ajoute. Il faut réparer depuis un autre compte administrateur (admlocal) avec usermod -aG sudo adm.dupont. Aucun groupe n'interdit sudo, et usermod ne touche ni au mot de passe ni au verrouillage sans -L." },
      { q: "Vous venez d'ajouter j.martin au groupe exploitation. Connecté depuis ce matin, il obtient toujours « Permission denied » sur le partage. Que lui demandez-vous ?", choix: ["De redémarrer le serveur", "De passer le répertoire en 777", "De taper sudo devant chaque commande", "De se déconnecter puis de se reconnecter"], bonne: 3, explication: "Un changement de groupe ne vaut que pour les nouvelles sessions ; id dans son ancienne session ne montre pas le groupe. Redémarrer le serveur est disproportionné, 777 ouvrirait le partage à tous, et j.martin n'a pas de droit sudo." },
      { q: "Quel mot de passe demande la commande sudo apt update ?", choix: ["Celui de root", "Celui de l'utilisateur qui tape la commande", "Celui du compte admlocal, premier administrateur créé à l'installation", "Aucun, sudo n'en demande jamais"], bonne: 1, explication: "sudo demande le mot de passe de l'utilisateur lui-même, puis vérifie qu'une règle l'autorise ; le mot de passe est mémorisé quelques minutes. C'est su qui demande le mot de passe du compte cible (root). NOPASSWD n'est accordé qu'à des commandes précises, en général pour des comptes de service." },
      { q: "Un fichier /etc/sudoers.d/exploitation.conf, à la syntaxe correcte, n'a aucun effet. Pourquoi ?", choix: ["Les fichiers de sudoers.d doivent se terminer par l'extension .sudo pour être pris en compte", "Il faut redémarrer sudo", "sudo ignore les fichiers de sudoers.d dont le nom contient un point", "Seul /etc/sudoers est lu"], bonne: 2, explication: "Pour ne pas lire les sauvegardes des éditeurs, sudo ignore les noms contenant un point ou finissant par ~ : il faut nommer le fichier exploitation. sudo n'est pas un service à redémarrer, et /etc/sudoers inclut bien le répertoire par la directive @includedir." },
      { q: "Un utilisateur a les droits rwx sur un répertoire qui contient un fichier appartenant à root, en mode 600. Que peut-il faire de ce fichier ?", choix: ["Le supprimer, mais ni le lire ni le modifier", "Rien du tout", "Le lire, mais pas le supprimer, puisqu'il appartient à root", "Le lire et le modifier"], bonne: 0, explication: "Supprimer un fichier est un droit d'écriture sur le répertoire, pas sur le fichier. Les droits 600 du fichier lui interdisent la lecture et la modification. Le sticky bit (comme sur /tmp) est précisément ce qui empêche de supprimer les fichiers des autres." },
      { q: "Quelle notation octale correspond à rwxr-x--- ?", choix: ["755", "750", "740", "570"], bonne: 1, explication: "rwx = 4+2+1 = 7, r-x = 4+1 = 5, --- = 0 : 750. 755 donnerait r-x aux autres, 740 seulement r au groupe ; 570 inverserait propriétaire et groupe." },
      { q: "Avec un umask de 027, quels droits reçoit un nouveau fichier ordinaire ?", choix: ["750", "755", "644", "640"], bonne: 3, explication: "Les programmes demandent 666 pour un fichier ; le umask 027 retire w au groupe et tous les droits aux autres : 640 (rw-r-----). 750 est le résultat pour un répertoire (777 moins 027) ; 644 correspond au umask 022." },
      { q: "Quel est l'effet du bit setgid posé sur un répertoire ?", choix: ["Les fichiers créés dedans héritent du groupe du répertoire", "Les programmes du répertoire s'exécutent en root", "Seul le propriétaire peut y supprimer des fichiers", "Le répertoire devient invisible pour les autres"], bonne: 0, explication: "Sur un répertoire, setgid (2000) fait hériter le groupe du répertoire, ce qui est la base d'un partage d'équipe. L'exécution sous l'identité du propriétaire est le rôle de setuid sur un exécutable ; la protection contre la suppression est le sticky bit." },
      { q: "Pourquoi le répertoire /tmp est-il en mode 1777 (drwxrwxrwt) ?", choix: ["Pour que root seul puisse y écrire", "Pour que tout le monde puisse y écrire, sans pouvoir supprimer les fichiers des autres", "Pour que les fichiers y deviennent exécutables", "Pour que les fichiers créés dans /tmp héritent du groupe root, quel que soit le compte qui les crée"], bonne: 1, explication: "777 permet à tous de créer des fichiers ; le sticky bit (1000) limite la suppression et le renommage au propriétaire de chaque fichier. Il ne rend rien exécutable et ne modifie pas le groupe des fichiers créés." },
      { q: "Après une mise à jour, l'application web (compte www-data) ne peut plus écrire dans /var/www/tournees/exports, qui appartient à adm.dupont en 755. Quelle correction appliquez-vous ?", choix: ["sudo chmod -R 777 /var/www/tournees/exports", "Ajouter www-data au groupe sudo pour qu'il retrouve ses droits d'écriture", "sudo chown -R www-data:www-data /var/www/tournees/exports", "Faire tourner nginx en root"], bonne: 2, explication: "On rend le répertoire à son vrai propriétaire, le compte sous lequel tourne l'application. 777 permettrait à n'importe quel compte de modifier ces fichiers ; donner sudo à www-data ou faire tourner le service en root offrirait le serveur entier à quiconque compromettrait l'application." },
      { q: "Dans la sortie de ls -l, que signale le signe + à la fin des droits (drwxrws---+) ?", choix: ["Un fichier caché", "Un lien symbolique", "Un droit spécial setuid", "La présence d'une ACL"], bonne: 3, explication: "Le + indique que des entrées ACL s'ajoutent aux droits classiques ; getfacl les affiche. Un fichier caché se reconnaît à son nom commençant par un point, un lien à la lettre l, et setuid à un s à la place du x du propriétaire." },
      { q: "Le jour du départ d'un salarié, vous verrouillez son mot de passe avec usermod -L. Pourquoi cela ne suffit-il pas ?", choix: ["Il n'empêche pas la connexion par clé SSH", "usermod -L supprime ses fichiers", "Le verrouillage ne dure que 24 heures", "usermod -L ne fonctionne que sur les comptes système"], bonne: 0, explication: "-L ajoute un ! devant l'empreinte : seule l'authentification par mot de passe est bloquée. Une clé SSH déposée dans son répertoire fonctionnerait encore. Une date d'expiration passée bloque toute authentification. Le verrouillage ne supprime rien et n'a pas de durée limitée." },
      { q: "Un collègue propose d'autoriser /usr/bin/vim dans sudoers pour que l'Exploitation modifie un seul fichier de configuration. Qu'en pensez-vous ?", choix: ["C'est sûr si l'on précise le fichier en argument : sudo n'autorisera alors que ce fichier", "C'est sûr car vim n'est qu'un éditeur", "C'est équivalent à donner un shell root, car vim permet de lancer d'autres commandes", "C'est impossible, sudo refuse les éditeurs"], bonne: 2, explication: "Lancé en root, vim permet d'exécuter n'importe quelle commande depuis son interface : la règle donne un shell root. Préciser le fichier n'y change rien. Pour faire modifier un fichier, on utilise sudoedit (l'éditeur tourne avec les droits de l'utilisateur) ou une autre organisation." }
    ]
  },
  tp: {
    titre: "Comptes, groupes, sudo et répertoire partagé sur SRV-LNX01",
    duree: "2 h 30",
    objectif: "Créer les comptes et le groupe du service Exploitation, régler et tester les permissions, le umask, un répertoire partagé avec setgid, sticky bit et ACL, déléguer une commande avec sudo et désactiver proprement un compte.",
    materiel: [
      "La VM SRV-LNX01 (Debian 13) à jour, avec les comptes admlocal (UID 1000) et adm.dupont (UID 1001, groupe sudo)",
      "Une capture instantanée prise avant le TP, indispensable avant la modification des règles sudo (root est verrouillé)",
      "Deux sessions ouvertes sur le serveur en adm.dupont (SSH ou console)",
      "Des mots de passe robustes de votre choix pour les comptes de test"
    ],
    etapes: [
      { titre: "Observer son identité et les fichiers de comptes", html: `
<pre><code class="lang-bash">whoami
id
getent passwd adm.dupont
grep -E '^(UID_MIN|UID_MAX|SYS_UID_MIN|SYS_UID_MAX)' /etc/login.defs
tail -n 5 /etc/passwd
grep '^sudo:' /etc/group
sudo grep -E '^(root|adm.dupont):' /etc/shadow
sudo chage -l adm.dupont</code></pre>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ id
uid=1001(adm.dupont) gid=1001(adm.dupont) groups=1001(adm.dupont),27(sudo)</pre>
<p>Relevez le préfixe de l'empreinte d'<code>adm.dupont</code> (<code>$y$</code> : yescrypt) et le contenu du champ 2 de root. Si le groupe <code>users</code> apparaît aussi, c'est un effet de la configuration d'<code>adduser</code>, sans conséquence.</p>` },
      { titre: "Créer les comptes de test et le groupe exploitation", html: `
<p>Respectez l'ordre : il fixe les numéros utilisés dans tout le module.</p>
<pre><code class="lang-bash">sudo adduser --allow-bad-names j.martin                     # nom complet : Julien Martin
sudo useradd -m -s /bin/bash -c "Sandrine Bernard" s.bernard
sudo passwd s.bernard
sudo adduser --allow-bad-names l.petit                      # nom complet : Lucas Petit
sudo groupadd exploitation
sudo useradd --system --shell /usr/sbin/nologin --home-dir /var/lib/tournees --create-home svc-tournees
getent passwd j.martin s.bernard l.petit svc-tournees
getent group exploitation</code></pre>
<pre class="terminal">j.martin:x:1002:1002:Julien Martin,,,:/home/j.martin:/bin/bash
s.bernard:x:1003:1003:Sandrine Bernard:/home/s.bernard:/bin/bash
l.petit:x:1004:1004:Lucas Petit,,,:/home/l.petit:/bin/bash
svc-tournees:x:995:995::/var/lib/tournees:/usr/sbin/nologin
exploitation:x:1005:</pre>
<p>L'UID et le GID de <code>svc-tournees</code> dépendent des comptes système déjà présents (toujours inférieurs à 1000). Comparez <code>ls -la /home/j.martin</code> et <code>ls -la /home/s.bernard</code> : les deux contiennent <code>.bashrc</code> et <code>.profile</code> copiés depuis <code>/etc/skel</code> (avec <code>useradd</code>, grâce à <code>-m</code>).</p>` },
      { titre: "Gérer les groupes et constater le piège de -G", html: `
<pre><code class="lang-bash">sudo usermod -aG exploitation j.martin
sudo usermod -aG exploitation s.bernard
id j.martin ; id s.bernard
sudo usermod -aG users l.petit
id l.petit
sudo usermod -G exploitation l.petit       # volontairement SANS -a
id l.petit                                 # users a disparu, exploitation est apparu
sudo gpasswd -d l.petit exploitation       # l.petit n'a rien à faire dans ce groupe
id l.petit</code></pre>
<p>Ouvrez ensuite une session de j.martin pour vérifier que le groupe est actif dans une <em>nouvelle</em> session :</p>
<pre><code class="lang-bash">su - j.martin           # mot de passe de j.martin
id
exit</code></pre>
<p>Notez dans votre compte rendu pourquoi l'on ne fait jamais cet essai sur <code>adm.dupont</code>.</p>` },
      { titre: "Lire et régler les droits", html: `
<pre><code class="lang-bash">mkdir -p ~/tp-m03c03 &amp;&amp; cd ~/tp-m03c03
echo 'echo "Inventaire de $(hostname)"' &gt; inventaire.sh
ls -l inventaire.sh
bash inventaire.sh           # lu par bash : le droit x n'est pas nécessaire
./inventaire.sh              # refusé : Permission denied
chmod u+x inventaire.sh
./inventaire.sh
chmod 750 inventaire.sh ; ls -l inventaire.sh
chmod u+x,g-w,o= inventaire.sh ; ls -l inventaire.sh
ls -ld /home/* /tmp /usr/bin/passwd /etc/shadow
namei -l /home/adm.dupont/tp-m03c03/inventaire.sh</code></pre>
<p>Puis, depuis la session de j.martin (<code>su - j.martin</code>), essayez <code>ls /home/adm.dupont</code> : refusé, car le répertoire personnel est en 700. Sans <code>x</code> sur un seul répertoire du chemin, tout ce qui est dessous est inaccessible. La redirection <code>&gt;</code> et la substitution <code>$(...)</code> utilisées pour créer le script sont expliquées en m04-c01.</p>` },
      { titre: "Prévoir les droits avec le umask", html: `
<pre><code class="lang-bash">cd ~/tp-m03c03
umask ; umask -S
touch f022 ; mkdir d022
umask 027
touch f027 ; mkdir d027
umask 077
touch f077 ; mkdir d077
ls -ld f0* d0*
umask 022</code></pre>
<pre class="terminal">drwxr-xr-x 2 adm.dupont adm.dupont 4096 Nov 21 09:40 d022
drwxr-x--- 2 adm.dupont adm.dupont 4096 Nov 21 09:40 d027
drwx------ 2 adm.dupont adm.dupont 4096 Nov 21 09:40 d077
-rw-r--r-- 1 adm.dupont adm.dupont    0 Nov 21 09:40 f022
-rw-r----- 1 adm.dupont adm.dupont    0 Nov 21 09:40 f027
-rw------- 1 adm.dupont adm.dupont    0 Nov 21 09:40 f077</pre>
<p>Si <code>umask</code> affiche au départ une autre valeur que <code>0022</code>, notez-la : c'est la valeur fixée par <code>/etc/login.defs</code> et <code>pam_umask</code> sur votre système.</p>` },
      { titre: "Créer le partage de l'Exploitation avec setgid, puis sticky", html: `
<pre><code class="lang-bash">sudo mkdir -p /srv/partages/exploitation
sudo chown root:exploitation /srv/partages/exploitation
sudo chmod 2770 /srv/partages/exploitation
ls -ld /srv/partages/exploitation</code></pre>
<pre class="terminal">drwxrws--- 2 root exploitation 4096 Nov 21 09:52 /srv/partages/exploitation</pre>
<p>Testez avec les deux comptes, chacun dans sa session :</p>
<pre><code class="lang-bash">su - j.martin
touch /srv/partages/exploitation/planning-s47.ods ; ls -l /srv/partages/exploitation ; exit
su - s.bernard
echo test &gt;&gt; /srv/partages/exploitation/planning-s47.ods   # refusé : fichier en 644
rm /srv/partages/exploitation/planning-s47.ods              # rm demande confirmation (fichier protégé en écriture) : répondez y ; accepté grâce au w sur le répertoire
exit</code></pre>
<p>Le fichier appartient bien au groupe <code>exploitation</code> (setgid), mais il est en 644 : s.bernard ne peut pas le modifier… et peut pourtant le supprimer. Posez le sticky bit, faites recréer le fichier par j.martin, refaites le test de suppression en s.bernard et constatez le refus (<code>Operation not permitted</code>) :</p>
<pre><code class="lang-bash">sudo chmod 3770 /srv/partages/exploitation
ls -ld /srv/partages/exploitation          # drwxrws--T</code></pre>` },
      { titre: "Compléter avec des ACL", html: `
<pre><code class="lang-bash">command -v setfacl || sudo apt install acl
sudo setfacl -m d:g:exploitation:rwx /srv/partages/exploitation
sudo setfacl -m u:l.petit:rx /srv/partages/exploitation
getfacl /srv/partages/exploitation
ls -ld /srv/partages/exploitation</code></pre>
<p>Résultat attendu : <code>getfacl</code> affiche <code>user:l.petit:r-x</code>, <code>default:group:exploitation:rwx</code> et la ligne <code>flags: -st</code> ; <code>ls -ld</code> affiche <code>drwxrws--T+</code>. Faites créer un nouveau fichier par j.martin, puis vérifiez que s.bernard peut maintenant y écrire (<code>echo test &gt;&gt; fichier</code>) : l'ACL par défaut a rendu le fichier modifiable par le groupe malgré le umask 022. Vérifiez enfin que l.petit peut lister le répertoire (<code>su - l.petit</code>, puis <code>ls /srv/partages/exploitation</code>) mais pas y créer de fichier.</p>` },
      { titre: "Déléguer une commande avec sudo", html: `
<p>nginx sera installé au chapitre m03-c04 : on délègue ici la gestion du service <code>cron</code>, présent par défaut. <strong>Avant toute modification</strong>, ouvrez dans votre seconde session un shell root avec <code>sudo -i</code> et laissez-le ouvert jusqu'à la fin de l'étape : si une erreur rendait sudo inutilisable, il permettrait de corriger.</p>
<pre><code class="lang-bash">command -v systemctl
sudo visudo -f /etc/sudoers.d/exploitation.conf</code></pre>
<p>Saisissez la règle suivante, enregistrez et quittez :</p>
<pre><code class="lang-text">%exploitation ALL=(root) /usr/bin/systemctl restart cron, /usr/bin/systemctl status cron</code></pre>
<p>Testez en j.martin : <code>sudo -l</code> ne montre aucune règle et <code>sudo systemctl status cron</code> est refusé. Le fichier est ignoré à cause du point dans son nom. Renommez-le, réglez ses droits et contrôlez :</p>
<pre><code class="lang-bash">sudo mv /etc/sudoers.d/exploitation.conf /etc/sudoers.d/exploitation
sudo chmod 0440 /etc/sudoers.d/exploitation
sudo visudo -c</code></pre>
<p>En j.martin : <code>sudo systemctl status cron</code> et <code>sudo systemctl restart cron</code> sont acceptés, <code>sudo systemctl stop cron</code> est refusé. En adm.dupont, consultez la trace : <code>sudo journalctl _COMM=sudo --since today</code>. Fermez ensuite le shell root de secours.</p>` },
      { titre: "Désactiver le compte du stagiaire et auditer les fichiers setuid", html: `
<pre><code class="lang-bash">sudo usermod -L -e 1 l.petit
sudo usermod -s /usr/sbin/nologin l.petit
sudo chage -l l.petit
sudo grep '^l.petit:' /etc/shadow
su - l.petit                                  # échoue
sudo find / -xdev -user l.petit
sudo find / -xdev -perm -4000 -type f
ls -l /usr/bin/passwd</code></pre>
<p>Vérifiez le <code>!</code> devant l'empreinte et la valeur <code>1</code> dans le champ 8 de <code>/etc/shadow</code>. Le compte est conservé, mais inutilisable : c'est l'état attendu au départ d'un stagiaire. Pour la liste des fichiers setuid, notez trois programmes trouvés et leur rôle (<code>passwd</code>, <code>sudo</code>, <code>su</code>) : toute entrée inconnue serait suspecte.</p>` }
    ],
    verification: [
      "getent passwd affiche j.martin (1002), s.bernard (1003), l.petit (1004) et svc-tournees (UID inférieur à 1000), getent group exploitation affiche le GID 1005 avec j.martin et s.bernard",
      "Les six fichiers et répertoires de l'étape 5 ont les droits 644/755, 640/750 et 600/700",
      "ls -ld /srv/partages/exploitation affiche drwxrws--T+ root exploitation",
      "Un fichier créé par j.martin dans le partage, après la pose de l'ACL par défaut, est modifiable par s.bernard, et s.bernard ne peut pas le supprimer",
      "j.martin peut lancer sudo systemctl restart cron mais pas sudo systemctl stop cron, et sudo visudo -c ne signale aucune erreur",
      "Le compte l.petit est verrouillé et expiré (chage -l et /etc/shadow), et su - l.petit échoue",
      "adm.dupont est toujours membre du groupe sudo à la fin du TP"
    ],
    pourAllerPlusLoin: `
<p>Testez l'effet du masque ACL : <code>sudo chmod g-w /srv/partages/exploitation</code>, puis <code>getfacl</code> : repérez les commentaires <code>#effective:</code> qui signalent les droits réellement accordés, et rétablissez avec <code>sudo chmod g+w</code>. Lisez ensuite <code>man 5 sudoers</code>, section des alias (<code>Cmnd_Alias</code>), et réécrivez la règle de l'étape 8 avec un alias. Enfin, comparez <code>sudo -i</code> et <code>su -</code> : pourquoi le second échoue-t-il toujours sur SRV-LNX01 ?</p>`
  }
});

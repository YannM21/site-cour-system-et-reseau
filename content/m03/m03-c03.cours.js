COURSE.registerChapter({
  id: "m03-c03",
  objectifs: [
    "Lire et interpréter les fichiers /etc/passwd, /etc/shadow et /etc/group, et expliquer le rôle des UID et des GID",
    "Créer, modifier, verrouiller et supprimer des comptes et des groupes avec adduser, useradd, usermod, passwd, groupadd et deluser",
    "Choisir entre su et sudo et accorder des droits d'administration limités avec visudo et le répertoire /etc/sudoers.d",
    "Lire les droits rwx d'un fichier et d'un répertoire et les modifier en notation octale et symbolique avec chmod",
    "Changer le propriétaire et le groupe d'un fichier avec chown et chgrp et prévoir les droits des nouveaux fichiers avec umask",
    "Mettre en place un répertoire partagé avec le bit setgid et expliquer le rôle des bits setuid et sticky",
    "Accorder un droit à un utilisateur précis avec une ACL POSIX (getfacl, setfacl)"
  ],
  prerequis: [
    "Chapitre m03-c01 : serveur SRV-LNX01 installé, comptes admlocal et adm.dupont créés",
    "Chapitre m03-c02 : arborescence, ls -l, éditeurs nano et vim, sudoedit"
  ],
  cours: `
<h2>Introduction : qui a le droit de faire quoi ?</h2>
<p>Un serveur Linux est un système <strong>multi-utilisateur</strong> : plusieurs personnes et plusieurs services y travaillent en même temps, chacun sous une identité propre. Le serveur web nginx ne doit pas pouvoir lire les fichiers de la comptabilité, un utilisateur ne doit pas pouvoir modifier la configuration du système, et un administrateur doit pouvoir tout faire, mais en laissant une trace. Toute la sécurité locale d'un serveur Linux repose sur deux mécanismes simples : l'<strong>identité</strong> (utilisateurs et groupes) et les <strong>permissions</strong> attachées à chaque fichier.</p>
<p>Ce chapitre vous apprend à gérer les comptes et les groupes de SRV-LNX01 (10.10.10.30), à déléguer des droits d'administration avec sudo, à lire et régler les permissions, et à construire un répertoire partagé pour un service de Transports Durand. Ce sont des tâches quotidiennes du technicien : arrivée et départ d'un collaborateur, script qui refuse de s'exécuter (« Permission denied »), service qui ne peut pas écrire dans son répertoire. Le chapitre m02-c02 a présenté les mêmes notions sous Windows (comptes, UAC, droits NTFS) : vous verrez que Linux est plus simple dans son principe, mais tout aussi exigeant dans la pratique.</p>

<h2>1. Utilisateurs, groupes et identifiants</h2>
<h3>UID et GID</h3>
<p>Pour le noyau, un utilisateur n'est pas un nom mais un <strong>numéro</strong> : l'<strong>UID</strong> (<em>User IDentifier</em>). De même, chaque groupe a un <strong>GID</strong> (<em>Group IDentifier</em>). Le nom n'est qu'une étiquette lisible associée au numéro ; c'est le numéro qui est enregistré dans l'inode de chaque fichier comme propriétaire. Sur Debian, les plages sont les suivantes :</p>
<table>
  <thead><tr><th>Plage d'UID</th><th>Usage</th><th>Exemples sur SRV-LNX01</th></tr></thead>
  <tbody>
    <tr><td>0</td><td>le super-utilisateur, sans aucune restriction</td><td><code>root</code></td></tr>
    <tr><td>1 à 999</td><td>comptes <strong>système</strong>, utilisés par des services, sans connexion interactive</td><td><code>daemon</code>, <code>www-data</code> (33), <code>sshd</code>, <code>_apt</code></td></tr>
    <tr><td>1000 et plus</td><td>comptes <strong>humains</strong></td><td><code>admlocal</code> (1000), <code>adm.dupont</code> (1001)</td></tr>
    <tr><td>65534</td><td>compte <code>nobody</code>, sans aucun droit particulier</td><td>utilisé par certains services</td></tr>
  </tbody>
</table>
<p>Ces limites sont fixées dans <code>/etc/login.defs</code> (paramètres <code>UID_MIN</code>, <code>UID_MAX</code>, <code>SYS_UID_MIN</code>, <code>SYS_UID_MAX</code>). Un utilisateur appartient à un <strong>groupe principal</strong>, dont le GID figure dans sa fiche, et à zéro ou plusieurs <strong>groupes secondaires</strong>. Sur Debian, chaque utilisateur créé reçoit un groupe principal personnel portant son nom (principe des groupes privés). Les groupes secondaires servent à partager des droits : le groupe <code>sudo</code> donne les droits d'administration, le groupe <code>adm</code> permet de lire les journaux, le groupe <code>exploitation</code> que vous créerez plus loin donnera accès aux fichiers du service Exploitation.</p>
<h3>Qui suis-je ?</h3>
<pre><code class="lang-bash">whoami              # nom de l'utilisateur courant
id                  # UID, GID et groupes de l'utilisateur courant
id j.martin         # même chose pour un autre compte
groups adm.dupont   # liste des groupes seulement
getent passwd adm.dupont   # fiche du compte, quelle que soit sa source (fichier local ou annuaire)</code></pre>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ id
uid=1001(adm.dupont) gid=1001(adm.dupont) groups=1001(adm.dupont),27(sudo)
adm.dupont@SRV-LNX01:~$ getent passwd adm.dupont
adm.dupont:x:1001:1001:Admin Dupont,,,:/home/adm.dupont:/bin/bash</pre>

<h2>2. Les fichiers de comptes</h2>
<h3>/etc/passwd : la liste des comptes</h3>
<p>Malgré son nom, <code>/etc/passwd</code> ne contient plus aucun mot de passe. Il est lisible par tous, car de nombreux programmes en ont besoin pour traduire un UID en nom (c'est ce que fait <code>ls -l</code>). Chaque ligne décrit un compte en sept champs séparés par des deux-points :</p>
<pre class="schema">
 j.martin : x : 1002 : 1002 : Julien Martin,,, : /home/j.martin : /bin/bash
 └──┬───┘  │   └─┬┘   └─┬┘   └──────┬──────┘   └──────┬──────┘   └───┬───┘
   nom     │    UID    GID      commentaire     répertoire       shell de
 (login)   │          principal (GECOS : nom     personnel        connexion
           │                    complet)
           x : le mot de passe est dans /etc/shadow
</pre>
<p>Le dernier champ, le <strong>shell de connexion</strong>, a une importance pratique : les comptes système ont <code>/usr/sbin/nologin</code> ou <code>/bin/false</code>, ce qui interdit toute session interactive même si quelqu'un obtenait leur mot de passe. <code>nologin</code> affiche poliment « This account is currently not available » et se termine.</p>
<h3>/etc/shadow : les empreintes des mots de passe</h3>
<p><code>/etc/shadow</code> n'est lisible que par root (et le groupe <code>shadow</code>). Il contient, pour chaque compte, l'<strong>empreinte</strong> (<em>hash</em>) du mot de passe et les paramètres d'expiration, en neuf champs :</p>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ sudo grep j.martin /etc/shadow
j.martin:$y$j9T$Qm1x...(empreinte tronquée)...:20776:0:99999:7:::</pre>
<ul>
  <li><strong>champ 2</strong> : l'empreinte. Le préfixe indique l'algorithme : <code>$y$</code> pour yescrypt, l'algorithme par défaut de Debian depuis la version 11, <code>$6$</code> pour SHA-512 sur les systèmes plus anciens. Un <code>!</code> en tête signale un compte <strong>verrouillé</strong> ; un <code>*</code> ou un <code>!</code> seul, un compte sans mot de passe utilisable (c'est le cas de root sur SRV-LNX01 et des comptes système) ;</li>
  <li><strong>champ 3</strong> : date du dernier changement, en nombre de jours depuis le 1er janvier 1970 ;</li>
  <li><strong>champs 4 à 8</strong> : durée minimale et maximale de validité du mot de passe, préavis d'avertissement, période de grâce après expiration, date d'expiration du compte. <code>sudo chage -l j.martin</code> les affiche en clair.</li>
</ul>
<p>Le système ne stocke jamais le mot de passe lui-même : à la connexion, il calcule l'empreinte du mot de passe saisi et la compare à celle qui est enregistrée. La séparation entre <code>/etc/passwd</code> (lisible par tous) et <code>/etc/shadow</code> (réservé à root) empêche un utilisateur ordinaire de récupérer les empreintes pour tenter de les casser hors ligne.</p>
<h3>/etc/group : les groupes</h3>
<p>Chaque ligne de <code>/etc/group</code> décrit un groupe en quatre champs : nom, <code>x</code> (mot de passe de groupe, dans <code>/etc/gshadow</code>, presque jamais utilisé), GID et liste des membres <strong>secondaires</strong> séparés par des virgules. Les membres dont c'est le groupe principal n'y apparaissent pas : ils figurent dans le champ GID de <code>/etc/passwd</code>.</p>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ grep -E '^(sudo|exploitation):' /etc/group
sudo:x:27:admlocal,adm.dupont
exploitation:x:1005:j.martin,s.bernard</pre>
<div class="callout warn"><strong>Piège : ne pas éditer ces fichiers à la main</strong><p>Ces fichiers sont lus en permanence par le système. Une ligne mal formée dans <code>/etc/passwd</code> peut empêcher toute connexion, y compris la vôtre. Utilisez les commandes de gestion décrites ci-dessous. Si une modification manuelle est vraiment nécessaire, utilisez <code>sudo vipw</code> et <code>sudo vigr</code>, qui verrouillent le fichier pendant l'édition, puis vérifiez la cohérence avec <code>sudo pwck</code> et <code>sudo grpck</code>.</p></div>

<h2>3. Créer et gérer les comptes</h2>
<h3>adduser et useradd</h3>
<p>Debian propose deux commandes pour créer un compte. <code>useradd</code> est la commande de bas niveau, présente sur toutes les distributions : elle fait exactement ce que disent ses options et rien de plus. Sans option, elle ne crée pas le répertoire personnel, ne demande pas de mot de passe et attribue le shell <code>/bin/sh</code>. <code>adduser</code> est un script propre à Debian, interactif : il crée le compte, son groupe personnel, le répertoire personnel (en y copiant le contenu de <code>/etc/skel</code>, qui fournit <code>.bashrc</code> et <code>.profile</code>), puis demande le mot de passe et le nom complet. Pour un compte humain, <code>adduser</code> est le plus confortable ; dans un script ou pour un compte de service, on préfère <code>useradd</code> avec des options explicites.</p>
<p>Rappel du chapitre m03-c01 : <code>adduser</code> refuse par défaut les noms qui contiennent un point. La convention de Transports Durand (<code>prenom.nom</code>) impose donc l'option <code>--allow-bad-names</code>, alors que <code>useradd</code> accepte le point sans option.</p>
<pre><code class="lang-bash"># Compte humain, méthode interactive (mot de passe et nom complet demandés)
sudo adduser --allow-bad-names j.martin

# Même résultat avec useradd : -m crée le répertoire personnel, -s choisit le shell, -c le commentaire
sudo useradd -m -s /bin/bash -c "Sandrine Bernard" s.bernard
sudo passwd s.bernard                      # définit le mot de passe (saisi deux fois, invisible)

# Compte de service : système (UID inférieur à 1000), sans connexion possible
sudo useradd --system --shell /usr/sbin/nologin --home-dir /var/lib/tournees --create-home svc-tournees</code></pre>
<div class="callout info"><strong>À savoir : le groupe users</strong><p>Selon la version du paquet <code>adduser</code> et sa configuration (<code>/etc/adduser.conf</code>), un compte créé par <code>adduser</code> peut aussi être placé dans le groupe <code>users</code> (GID 100). Ne soyez pas surpris de le voir apparaître dans la sortie de <code>id</code> : il ne donne aucun droit particulier sur un serveur Debian standard.</p></div>
<h3>Modifier un compte avec usermod</h3>
<table>
  <thead><tr><th>Commande</th><th>Effet</th></tr></thead>
  <tbody>
    <tr><td><code>usermod -aG exploitation j.martin</code></td><td><strong>ajoute</strong> j.martin au groupe secondaire exploitation</td></tr>
    <tr><td><code>usermod -G exploitation j.martin</code></td><td><strong>remplace</strong> tous ses groupes secondaires par exploitation seul</td></tr>
    <tr><td><code>usermod -s /usr/sbin/nologin l.petit</code></td><td>change le shell de connexion</td></tr>
    <tr><td><code>usermod -L l.petit</code> / <code>usermod -U l.petit</code></td><td>verrouille / déverrouille le mot de passe (ajoute ou retire le <code>!</code> dans shadow)</td></tr>
    <tr><td><code>usermod -e 2026-12-31 l.petit</code></td><td>fixe une date d'expiration du compte (utile pour un stagiaire)</td></tr>
    <tr><td><code>usermod -c "Lucas Petit" l.petit</code></td><td>change le commentaire (nom complet)</td></tr>
  </tbody>
</table>
<div class="callout warn"><strong>Piège : oublier le -a</strong><p><code>usermod -G</code> sans <code>-a</code> remplace la liste des groupes secondaires. Exécuté sur <code>adm.dupont</code> pour l'ajouter au groupe <code>exploitation</code>, il lui retire au passage le groupe <code>sudo</code> : l'administrateur perd ses droits d'administration. Tapez toujours <code>-aG</code>, et vérifiez avec <code>id</code> après chaque modification. Notez aussi qu'un changement de groupe ne s'applique qu'aux <strong>nouvelles</strong> sessions : l'utilisateur doit se déconnecter et se reconnecter.</p></div>
<h3>Mots de passe, verrouillage et suppression</h3>
<pre><code class="lang-bash">passwd                         # un utilisateur change son propre mot de passe (l'ancien est demandé)
sudo passwd l.petit            # root fixe le mot de passe d'un autre compte
sudo passwd -e l.petit         # force le changement à la prochaine connexion
sudo chage -l l.petit          # affiche les règles d'expiration du compte
sudo passwd -l l.petit         # verrouille le mot de passe (équivaut à usermod -L)

sudo groupadd exploitation             # crée un groupe
sudo gpasswd -d s.bernard exploitation # retire s.bernard du groupe
sudo deluser --remove-home l.petit     # supprime le compte et son répertoire personnel (Debian)
sudo userdel -r l.petit                # équivalent de bas niveau</code></pre>
<p>Attention : verrouiller le mot de passe n'empêche pas une connexion par clé SSH (voir m03-c06). Pour bloquer réellement un compte, combinez le verrouillage avec un shell <code>nologin</code> ou une date d'expiration passée (<code>usermod -e 1</code>), qui bloque toute authentification.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Chez Transports Durand, le stagiaire <code>l.petit</code> termine sa mission un vendredi. Le technicien supprime immédiatement son compte avec <code>userdel -r</code>. Le lundi, le responsable de l'Exploitation réclame un tableau de tournées que le stagiaire avait laissé dans son répertoire personnel : il a disparu avec lui. La procédure de départ de l'entreprise est ensuite revue : le jour du départ, le compte est <strong>désactivé</strong> (<code>usermod -L -e 1 l.petit</code>), ses fichiers sont transférés à son responsable ou archivés, et la suppression n'intervient qu'après un délai convenu. Avant de supprimer un compte, cherchez aussi les fichiers qu'il possède ailleurs : <code>sudo find / -xdev -user l.petit</code>. Après la suppression, ces fichiers n'appartiennent plus qu'à un numéro d'UID orphelin, qui pourrait être réattribué au prochain compte créé.</p></div>

<h2>4. Devenir administrateur : su et sudo</h2>
<h3>su : changer d'identité</h3>
<p><code>su</code> (<em>substitute user</em>) ouvre un shell sous une autre identité, en demandant le <strong>mot de passe du compte cible</strong>. <code>su -</code> (avec le tiret) ouvre une session complète de root, avec son environnement et son répertoire personnel ; <code>su - j.martin</code> fait de même pour j.martin. Sur SRV-LNX01, root n'a pas de mot de passe (choix fait à l'installation, voir m03-c01) : <code>su -</code> échoue donc systématiquement, et c'est voulu.</p>
<h3>sudo : exécuter une commande avec des droits délégués</h3>
<p><code>sudo</code> exécute <strong>une commande</strong> sous l'identité de root (ou d'un autre compte avec <code>-u</code>), après avoir demandé le <strong>mot de passe de l'utilisateur lui-même</strong>, et seulement si une règle l'y autorise. Le mot de passe est ensuite mémorisé quelques minutes (15 par défaut) pour le même terminal. Chaque utilisation est journalisée, avec le compte, le répertoire et la commande exacte : vous la retrouvez avec <code>journalctl _COMM=sudo</code> (voir m03-c04).</p>
<figure class="schema">
  <svg viewBox="0 0 660 250" role="img" aria-label="Comparaison de su et sudo : mot de passe demandé, portée et traçabilité">
    <text class="s-title" x="165" y="24" text-anchor="middle">su -</text>
    <rect class="s-box" x="20" y="40" width="290" height="40" rx="8"/>
    <text class="s-text" x="165" y="65" text-anchor="middle">demande le mot de passe de root</text>
    <rect class="s-warm" x="20" y="95" width="290" height="40" rx="8"/>
    <text class="s-text" x="165" y="120" text-anchor="middle">ouvre un shell root sans limite</text>
    <rect class="s-warm" x="20" y="150" width="290" height="40" rx="8"/>
    <text class="s-text" x="165" y="175" text-anchor="middle">trace : « quelqu'un est devenu root »</text>
    <path class="s-line" d="M165 80 V95 M165 135 V150"/>
    <text class="s-title" x="495" y="24" text-anchor="middle">sudo commande</text>
    <rect class="s-box" x="350" y="40" width="290" height="40" rx="8"/>
    <text class="s-text" x="495" y="65" text-anchor="middle">demande son propre mot de passe</text>
    <rect class="s-accent" x="350" y="95" width="290" height="40" rx="8"/>
    <text class="s-text" x="495" y="120" text-anchor="middle">vérifie une règle dans sudoers</text>
    <rect class="s-ok" x="350" y="150" width="290" height="40" rx="8"/>
    <text class="s-text" x="495" y="175" text-anchor="middle">trace : qui, quand, quelle commande</text>
    <path class="s-line-accent" d="M495 80 V95 M495 135 V150"/>
    <text class="s-small" x="330" y="218" text-anchor="middle">D'un côté, un mot de passe root partagé et un accès total ;</text>
    <text class="s-small" x="330" y="238" text-anchor="middle">de l'autre, des droits nominatifs, limitables et tracés.</text>
  </svg>
  <figcaption>su donne l'identité de root à qui connaît son mot de passe ; sudo délègue des commandes à des personnes nommées, selon des règles.</figcaption>
</figure>
<pre><code class="lang-bash">sudo apt update                   # une commande en root
sudo -u www-data ls /var/www      # une commande sous l'identité de www-data
sudo -i                           # shell root complet (à refermer avec exit dès que possible)
sudo -l                           # qu'ai-je le droit de faire avec sudo ?
sudo -k                           # oublier le mot de passe mémorisé</code></pre>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ sudo -l
Matching Defaults entries for adm.dupont on SRV-LNX01:
    env_reset, mail_badpass, secure_path=/usr/local/sbin&#92;:/usr/local/bin&#92;:/usr/sbin&#92;:/usr/bin&#92;:/sbin&#92;:/bin, use_pty

User adm.dupont may run the following commands on SRV-LNX01:
    (ALL : ALL) ALL</pre>
<div class="callout tip"><strong>Astuce de pro : sudo et les redirections</strong><p><code>sudo echo "10.10.10.40 SRV-SUP01" &gt;&gt; /etc/hosts</code> échoue avec « Permission denied » : la redirection est réalisée par votre shell, qui n'a pas les droits de root, et non par la commande lancée avec sudo. Utilisez un éditeur (<code>sudoedit /etc/hosts</code>) ou la commande <code>tee</code> : <code>echo "10.10.10.40 SRV-SUP01" | sudo tee -a /etc/hosts</code>. Les redirections et les pipes sont expliqués en m04-c01.</p></div>
<h3>Le fichier sudoers</h3>
<p>Les règles de sudo sont dans <code>/etc/sudoers</code> et dans les fichiers du répertoire <code>/etc/sudoers.d/</code>, inclus par la directive <code>@includedir /etc/sudoers.d</code> (écrite <code>#includedir</code> sur les anciennes versions : malgré le <code>#</code>, ce n'est pas un commentaire). Chaque règle a la forme :</p>
<pre class="schema">
  qui        sur quelles machines = (sous quelle identité)   quelles commandes
  %sudo               ALL         = (ALL:ALL)                ALL
  │                    │              │                       │
  │ % = un groupe      │ nom d'hôte   │ utilisateur:groupe    │ chemins absolus, séparés par des virgules
  │ sinon un compte    │ (ALL partout)│ cibles autorisés      │ (ALL = toutes les commandes)
</pre>
<p>Sur Debian, la ligne <code>%sudo ALL=(ALL:ALL) ALL</code> donne tous les droits aux membres du groupe <code>sudo</code> : c'est pourquoi l'ajout d'<code>adm.dupont</code> à ce groupe a suffi en m03-c01. Ne modifiez jamais <code>/etc/sudoers</code> lui-même : ajoutez vos règles dans des fichiers séparés de <code>/etc/sudoers.d/</code>, plus faciles à relire, à déployer et à retirer.</p>
<p>On n'édite ces fichiers qu'avec <code>visudo</code>, qui vérifie la syntaxe avant d'enregistrer. Une erreur de syntaxe dans un fichier sudoers rend sudo inutilisable pour tout le monde ; sur un serveur dont root est verrouillé, cela signifie plus aucun moyen d'administrer sans passer par la console de secours.</p>
<pre><code class="lang-bash">sudo visudo                                   # édite /etc/sudoers avec contrôle de syntaxe
sudo visudo -f /etc/sudoers.d/exploitation    # crée ou édite un fichier de règles séparé
sudo visudo -c                                # vérifie la syntaxe de tous les fichiers
sudo chmod 0440 /etc/sudoers.d/exploitation   # droits attendus : lecture seule pour root et son groupe</code></pre>
<p>Exemple : le service Exploitation doit pouvoir redémarrer l'application web de suivi des tournées (le service nginx, voir m03-c04) sans recevoir d'autres droits d'administration, et le compte de service <code>svc-tournees</code> doit pouvoir recharger nginx depuis un script, sans mot de passe :</p>
<pre><code class="lang-text"># /etc/sudoers.d/exploitation
# Les membres du groupe exploitation peuvent redémarrer nginx, et rien d'autre
%exploitation ALL=(root) /usr/bin/systemctl restart nginx, /usr/bin/systemctl status nginx

# Le compte de service peut recharger nginx sans mot de passe (script non interactif)
svc-tournees ALL=(root) NOPASSWD: /usr/bin/systemctl reload nginx</code></pre>
<p>Les commandes s'écrivent avec leur <strong>chemin absolu</strong> (<code>command -v systemctl</code> le donne). Quand des arguments sont indiqués, seule cette combinaison exacte est autorisée : s.bernard pourra taper <code>sudo systemctl restart nginx</code>, mais <code>sudo systemctl stop nginx</code> sera refusé et journalisé. <code>NOPASSWD:</code> supprime la demande de mot de passe ; réservez-le aux comptes de service et à des commandes précises.</p>
<div class="callout warn"><strong>Piège : les noms de fichiers dans sudoers.d</strong><p>sudo <strong>ignore</strong> les fichiers de <code>/etc/sudoers.d/</code> dont le nom contient un point ou se termine par <code>~</code> (pour ne pas lire les sauvegardes des éditeurs). Un fichier nommé <code>/etc/sudoers.d/adm.dupont</code> ou <code>exploitation.conf</code> n'a donc aucun effet, sans le moindre message d'erreur. Nommez vos fichiers sans point : <code>exploitation</code>, <code>adm_dupont</code>. Autre piège classique : autoriser un éditeur, un pager ou un interpréteur (<code>/usr/bin/vim</code>, <code>/usr/bin/less</code>, <code>/usr/bin/bash</code>) revient à donner un shell root, car ces programmes permettent de lancer d'autres commandes.</p></div>

<h2>5. Les permissions : lire rwx</h2>
<h3>Trois catégories, trois droits</h3>
<p>Chaque fichier appartient à un <strong>utilisateur propriétaire</strong> et à un <strong>groupe propriétaire</strong>. Ses droits sont définis pour trois catégories : le propriétaire (<em>user</em>, <code>u</code>), les membres du groupe (<em>group</em>, <code>g</code>) et tous les autres (<em>others</em>, <code>o</code>). Pour chaque catégorie, trois droits : lecture (<code>r</code>), écriture (<code>w</code>) et exécution (<code>x</code>). Le noyau applique une règle simple : si vous êtes le propriétaire, seuls les droits du propriétaire comptent ; sinon, si vous êtes membre du groupe, seuls les droits du groupe comptent ; sinon, ceux des autres. Les catégories ne s'additionnent pas. Root, lui, n'est pas soumis aux droits de lecture et d'écriture.</p>
<figure class="schema">
  <svg viewBox="0 0 660 280" role="img" aria-label="Décomposition des droits -rwxr-x--- en type, propriétaire, groupe et autres, avec leur valeur octale 750">
    <rect class="s-box" x="20" y="30" width="60" height="44" rx="6"/>
    <text class="s-title" x="50" y="58" text-anchor="middle">-</text>
    <rect class="s-accent" x="100" y="30" width="160" height="44" rx="6"/>
    <text class="s-title" x="180" y="58" text-anchor="middle">r w x</text>
    <rect class="s-warm" x="280" y="30" width="160" height="44" rx="6"/>
    <text class="s-title" x="360" y="58" text-anchor="middle">r - x</text>
    <rect class="s-box" x="460" y="30" width="160" height="44" rx="6"/>
    <text class="s-title" x="540" y="58" text-anchor="middle">- - -</text>
    <text class="s-small" x="50" y="96" text-anchor="middle">type</text>
    <text class="s-small" x="180" y="96" text-anchor="middle">propriétaire (u)</text>
    <text class="s-small" x="360" y="96" text-anchor="middle">groupe (g)</text>
    <text class="s-small" x="540" y="96" text-anchor="middle">autres (o)</text>
    <path class="s-line" d="M180 104 V130 M360 104 V130 M540 104 V130"/>
    <text class="s-text" x="180" y="150" text-anchor="middle">4 + 2 + 1</text>
    <text class="s-text" x="360" y="150" text-anchor="middle">4 + 0 + 1</text>
    <text class="s-text" x="540" y="150" text-anchor="middle">0 + 0 + 0</text>
    <rect class="s-ok" x="150" y="165" width="60" height="36" rx="6"/>
    <text class="s-title" x="180" y="189" text-anchor="middle">7</text>
    <rect class="s-ok" x="330" y="165" width="60" height="36" rx="6"/>
    <text class="s-title" x="360" y="189" text-anchor="middle">5</text>
    <rect class="s-ok" x="510" y="165" width="60" height="36" rx="6"/>
    <text class="s-title" x="540" y="189" text-anchor="middle">0</text>
    <text class="s-small" x="330" y="235" text-anchor="middle">r = 4 · w = 2 · x = 1 : chaque catégorie s'écrit avec un chiffre de 0 à 7</text>
    <text class="s-small" x="330" y="258" text-anchor="middle">-rwxr-x--- s'écrit donc 750 en notation octale</text>
  </svg>
  <figcaption>Lecture d'une chaîne de droits : trois triplets rwx, chacun converti en un chiffre octal par addition de 4, 2 et 1.</figcaption>
</figure>
<h3>Même lettre, sens différent selon la cible</h3>
<table>
  <thead><tr><th>Droit</th><th>Sur un fichier</th><th>Sur un répertoire</th></tr></thead>
  <tbody>
    <tr><td><code>r</code></td><td>lire le contenu</td><td>lister les noms qu'il contient (<code>ls</code>)</td></tr>
    <tr><td><code>w</code></td><td>modifier le contenu</td><td>créer, renommer et <strong>supprimer</strong> des fichiers dans le répertoire (avec <code>x</code>)</td></tr>
    <tr><td><code>x</code></td><td>exécuter le fichier comme un programme ou un script</td><td><strong>traverser</strong> le répertoire : y entrer (<code>cd</code>) et atteindre les fichiers qu'il contient</td></tr>
  </tbody>
</table>
<p>Deux conséquences surprennent souvent. Premièrement, supprimer un fichier est un droit sur le <strong>répertoire</strong>, pas sur le fichier : un utilisateur qui a <code>w</code> sur un répertoire peut supprimer un fichier qui appartient à root et qu'il ne peut même pas lire. Deuxièmement, sans <code>x</code> sur chacun des répertoires du chemin, un fichier est inaccessible, même avec des droits <code>rw</code> sur le fichier lui-même. C'est pourquoi un répertoire personnel en <code>drwx------</code> (700) protège tout ce qu'il contient.</p>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ ls -ld /home/* /etc/shadow /usr/bin/passwd /tmp
-rw-r----- 1 root       shadow      1123 Nov 19 10:12 /etc/shadow
drwx------ 3 adm.dupont adm.dupont  4096 Nov 18 09:41 /home/adm.dupont
drwx------ 2 admlocal   admlocal    4096 Oct  2 14:10 /home/admlocal
drwx------ 2 j.martin   j.martin    4096 Nov 19 10:05 /home/j.martin
drwx------ 2 s.bernard  s.bernard   4096 Nov 19 10:07 /home/s.bernard
drwxrwxrwt 9 root       root         200 Nov 19 10:20 /tmp
-rwsr-xr-x 1 root       root      118168 Apr  7  2025 /usr/bin/passwd</pre>
<p>Notez au passage que les répertoires personnels créés sur Debian 12 et 13 sont en 700 : un utilisateur ne peut pas lire le répertoire d'un collègue. Les lettres <code>s</code> et <code>t</code> des deux dernières lignes sont expliquées en section 8.</p>

<h2>6. Modifier les droits : chmod</h2>
<h3>Notation octale</h3>
<p>La notation octale fixe tous les droits d'un coup, par trois chiffres (propriétaire, groupe, autres). Elle est précise et se prête bien aux scripts et à la documentation. Les valeurs à connaître par cœur :</p>
<table>
  <thead><tr><th>Octal</th><th>Symbolique</th><th>Usage typique</th></tr></thead>
  <tbody>
    <tr><td><code>644</code></td><td><code>rw-r--r--</code></td><td>fichier ordinaire lisible par tous (configuration non sensible, page web)</td></tr>
    <tr><td><code>640</code></td><td><code>rw-r-----</code></td><td>fichier lisible par un groupe seulement (configuration contenant des paramètres internes)</td></tr>
    <tr><td><code>600</code></td><td><code>rw-------</code></td><td>fichier secret : clé privée SSH, fichier de mots de passe d'un script</td></tr>
    <tr><td><code>755</code></td><td><code>rwxr-xr-x</code></td><td>script ou programme exécutable par tous, répertoire public</td></tr>
    <tr><td><code>750</code></td><td><code>rwxr-x---</code></td><td>script ou répertoire réservé au propriétaire et à son groupe</td></tr>
    <tr><td><code>700</code></td><td><code>rwx------</code></td><td>répertoire privé (répertoire personnel, <code>~/.ssh</code>)</td></tr>
  </tbody>
</table>
<h3>Notation symbolique</h3>
<p>La notation symbolique <strong>modifie</strong> les droits existants sans tout réécrire : une ou plusieurs catégories (<code>u</code>, <code>g</code>, <code>o</code>, <code>a</code> pour toutes), un opérateur (<code>+</code> ajoute, <code>-</code> retire, <code>=</code> fixe exactement), puis les droits. Plusieurs modifications se séparent par des virgules.</p>
<pre><code class="lang-bash">chmod 750 ~/scripts/sauvegarde.sh       # rwxr-x---
chmod +x ~/scripts/inventaire.sh        # ajoute x pour tous (selon le umask, voir section 7)
chmod u+x,g-w,o= rapport.txt            # ajoute x au propriétaire, retire w au groupe, aucun droit aux autres
chmod 600 ~/.config/secret-export       # fichier lisible par son seul propriétaire
chmod -R g+rX /srv/partages/exploitation  # récursif ; X majuscule : x seulement sur les répertoires
                                          # (et sur les fichiers déjà exécutables par quelqu'un)
ls -l ~/scripts/sauvegarde.sh           # toujours vérifier le résultat</code></pre>
<div class="callout warn"><strong>Piège : chmod -R 777</strong><p>Face à un « Permission denied », la tentation est grande de taper <code>chmod -R 777</code> sur le répertoire concerné. Le problème disparaît, mais n'importe quel compte du serveur, y compris celui d'un service compromis comme <code>www-data</code>, peut désormais modifier ou remplacer ces fichiers, et donc, si ce sont des scripts exécutés par root ou par une tâche planifiée, prendre le contrôle du serveur. <code>chmod -R 755</code> sur une arborescence de fichiers ordinaires rend par ailleurs tous les fichiers exécutables. Diagnostiquez plutôt : qui est propriétaire, quel compte a besoin de quel droit, et sur quel répertoire du chemin manque le <code>x</code> (<code>namei -l /chemin/complet</code> affiche les droits de chaque élément du chemin).</p></div>

<h2>7. Propriétaire, groupe et umask</h2>
<h3>chown et chgrp</h3>
<p><code>chown</code> (<em>change owner</em>) change le propriétaire et, avec la syntaxe <code>utilisateur:groupe</code>, le groupe en même temps. <code>chgrp</code> ne change que le groupe. Seul root peut donner un fichier à un autre utilisateur ; un utilisateur ordinaire peut seulement changer le groupe de ses propres fichiers vers un groupe dont il est membre.</p>
<pre><code class="lang-bash">sudo chown svc-tournees /var/lib/tournees/export.csv            # nouveau propriétaire
sudo chown svc-tournees:exploitation /var/lib/tournees/export.csv  # propriétaire et groupe
sudo chgrp exploitation /var/lib/tournees/export.csv            # groupe seul
sudo chown -R www-data:www-data /var/www/tournees               # récursif sur toute une arborescence</code></pre>
<h3>umask : les droits des nouveaux fichiers</h3>
<p>Quand un programme crée un fichier, il demande en général les droits 666 (<code>rw-rw-rw-</code>) pour un fichier et 777 pour un répertoire. Le <strong>umask</strong> (masque de création) est la liste des droits à <strong>retirer</strong> de cette demande. Avec le umask <code>022</code>, valeur la plus courante sur Debian, on retire l'écriture au groupe et aux autres : les fichiers sont créés en 644 et les répertoires en 755. Avec <code>027</code>, on retire en plus tous les droits des autres : fichiers en 640, répertoires en 750.</p>
<pre class="schema">
                    fichier            répertoire
 droits demandés    666  rw-rw-rw-     777  rwxrwxrwx
 umask              022  ----w--w-     022  ----w--w-
 droits obtenus     644  rw-r--r--     755  rwxr-xr-x

 Un umask ne fait que retirer : il ne peut jamais ajouter x à un fichier.
</pre>
<pre><code class="lang-bash">umask          # affiche le masque courant, par exemple 0022
umask -S       # même information en notation symbolique : u=rwx,g=rx,o=rx
umask 027      # change le masque pour la session en cours seulement</code></pre>
<p>Le umask est propre à chaque processus. La valeur par défaut des sessions est fixée par <code>/etc/login.defs</code> et le module PAM <code>pam_umask</code> ; un service systemd a son propre réglage (directive <code>UMask=</code>, voir m03-c04). Vérifiez toujours la valeur réelle avec <code>umask</code> plutôt que de la supposer.</p>

<h2>8. Les droits spéciaux : setuid, setgid et sticky</h2>
<p>Un quatrième chiffre octal, placé devant les trois autres, active trois droits spéciaux :</p>
<table>
  <thead><tr><th>Droit</th><th>Octal</th><th>Affichage</th><th>Effet</th></tr></thead>
  <tbody>
    <tr><td>setuid</td><td>4000</td><td><code>s</code> à la place du <code>x</code> du propriétaire</td><td>sur un exécutable : le programme s'exécute avec l'identité de son <strong>propriétaire</strong>, et non de celui qui le lance</td></tr>
    <tr><td>setgid</td><td>2000</td><td><code>s</code> à la place du <code>x</code> du groupe</td><td>sur un répertoire : les fichiers créés dedans héritent du <strong>groupe du répertoire</strong> au lieu du groupe principal de leur créateur</td></tr>
    <tr><td>sticky</td><td>1000</td><td><code>t</code> à la place du <code>x</code> des autres</td><td>sur un répertoire : chacun ne peut supprimer ou renommer <strong>que ses propres fichiers</strong>, même si le répertoire est accessible en écriture à tous</td></tr>
  </tbody>
</table>
<p>Exemples du système : <code>/usr/bin/passwd</code> est setuid root (<code>-rwsr-xr-x</code>), ce qui permet à un utilisateur ordinaire de modifier son empreinte dans <code>/etc/shadow</code>, fichier qu'il ne peut pas lire ; le programme se charge lui-même de n'autoriser que la modification du compte appelant. <code>/tmp</code> est en 1777 (<code>drwxrwxrwt</code>) : tout le monde y écrit, mais personne ne peut effacer les fichiers des autres. Une majuscule (<code>S</code> ou <code>T</code>) signale un droit spécial posé sans le droit <code>x</code> correspondant : un <code>S</code> est presque toujours une erreur, alors qu'un <code>T</code> est normal sur un répertoire fermé aux autres, comme <code>drwxrws--T</code> (3770) plus bas.</p>
<div class="callout warn"><strong>Piège : setuid sur un script</strong><p>Un programme setuid root est une porte d'entrée privilégiée : la moindre faille permet à un utilisateur de devenir root. Les auditeurs recherchent ces fichiers (<code>sudo find / -xdev -perm -4000 -type f</code>) et toute entrée inconnue est suspecte. N'ajoutez jamais vous-même le bit setuid ; le noyau Linux l'ignore d'ailleurs sur les scripts. Pour déléguer une commande privilégiée, utilisez une règle sudo précise.</p></div>
<h3>Mettre en place un répertoire partagé</h3>
<p>Le service Exploitation (s.bernard) partage ses plannings de tournées avec j.martin, du service Comptabilité, qui en tire la facturation : tous deux, réunis dans le groupe <code>exploitation</code>, ont besoin d'un répertoire commun sur SRV-LNX01, où chacun doit pouvoir lire et modifier les fichiers des autres, et personne d'autre ne doit y accéder. La recette standard combine un groupe, le bit setgid et des droits 2770 :</p>
<pre><code class="lang-bash">sudo groupadd exploitation
sudo usermod -aG exploitation j.martin
sudo usermod -aG exploitation s.bernard
sudo mkdir -p /srv/partages/exploitation
sudo chown root:exploitation /srv/partages/exploitation
sudo chmod 2770 /srv/partages/exploitation    # setgid + rwx pour root et le groupe, rien pour les autres
ls -ld /srv/partages/exploitation</code></pre>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ ls -ld /srv/partages/exploitation
drwxrws--- 2 root exploitation 4096 Nov 19 11:02 /srv/partages/exploitation</pre>
<p>Grâce au setgid, un fichier créé par j.martin dans ce répertoire appartient au groupe <code>exploitation</code> et non au groupe <code>j.martin</code> : s.bernard y a donc accès. Reste le umask : avec 022, le fichier est créé en 644 et s.bernard peut le lire mais pas le modifier. Pour un travail réellement collaboratif, on règle un umask 002 pour ces utilisateurs, ou l'on utilise une ACL par défaut (section suivante). Ajouter le sticky (3770) empêcherait chacun de supprimer les fichiers des autres.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Dans une agence de transport, un répertoire de dépôt des bons de livraison scannés avait été créé en 777 « pour que ça marche ». Un matin, le dossier est vide : un employé, voulant faire du ménage dans ses propres fichiers, a lancé une suppression avec un caractère générique trop large depuis ce répertoire. Le droit <code>w</code> sur le répertoire lui permettait de supprimer les fichiers de tous ses collègues. Après restauration depuis la sauvegarde de la nuit, le répertoire est passé en 3770 : seul le groupe concerné y accède, et le sticky bit garantit que chacun ne peut supprimer que ses propres fichiers.</p></div>

<h2>9. Introduction aux ACL POSIX</h2>
<p>Le modèle propriétaire-groupe-autres atteint vite ses limites : comment donner la lecture d'un répertoire à <code>l.petit</code>, stagiaire du service Commercial, sans l'ajouter au groupe <code>exploitation</code> ni ouvrir le répertoire à tous ? Les <strong>listes de contrôle d'accès</strong> POSIX (<em>Access Control Lists</em>, ACL) ajoutent des entrées pour des utilisateurs ou des groupes supplémentaires, à la manière des droits NTFS de Windows (voir m02-c02). Elles sont prises en charge par ext4 et XFS sans réglage particulier ; les commandes sont fournies par le paquet <code>acl</code> (<code>sudo apt install acl</code> s'il est absent).</p>
<pre><code class="lang-bash">getfacl /srv/partages/exploitation                          # afficher les ACL
sudo setfacl -m u:l.petit:rx /srv/partages/exploitation     # ajouter lecture et traversée pour l.petit
sudo setfacl -m d:g:exploitation:rwx /srv/partages/exploitation  # ACL par défaut, héritée par les nouveaux fichiers
sudo setfacl -x u:l.petit /srv/partages/exploitation        # retirer l'entrée de l.petit
sudo setfacl -b /srv/partages/exploitation                  # supprimer toutes les ACL</code></pre>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ getfacl /srv/partages/exploitation
getfacl: Removing leading '/' from absolute path names
# file: srv/partages/exploitation
# owner: root
# group: exploitation
# flags: -s-
user::rwx
user:l.petit:r-x
group::rwx
mask::rwx
other::---
default:user::rwx
default:group::rwx
default:group:exploitation:rwx
default:mask::rwx
default:other::---</pre>
<p>Un fichier ou un répertoire qui porte une ACL est signalé par un <code>+</code> à la fin de ses droits dans <code>ls -l</code> (<code>drwxrws---+</code>). L'entrée <code>mask</code> limite les droits maximaux de toutes les entrées nommées et du groupe : si un <code>chmod g-w</code> abaisse le masque, les droits effectifs des entrées ACL baissent aussi, et <code>getfacl</code> les signale par un commentaire <code>#effective:</code>. Les entrées <code>default:</code> ne s'appliquent qu'aux répertoires et sont copiées sur les fichiers créés dedans : c'est la solution propre au problème du umask évoqué plus haut. Les ACL restent une solution d'appoint : au-delà de quelques entrées, un groupe bien conçu est plus lisible.</p>
<div class="callout tip"><strong>Astuce de pro : diagnostiquer un « Permission denied »</strong><p>Procédez toujours dans le même ordre. Avec quelle identité le programme tourne-t-il (<code>id</code>, ou <code>ps -o user</code> pour un service, voir m03-c05) ? Le compte a-t-il le droit <code>x</code> sur chaque répertoire du chemin (<code>namei -l chemin</code>) ? A-t-il le bon droit sur le fichier lui-même, compte tenu des ACL (<code>getfacl</code>) ? Ses nouveaux groupes sont-ils actifs (session rouverte, service redémarré) ? Cette méthode règle l'immense majorité des cas sans jamais recourir à 777.</p></div>
<div class="callout cas"><strong>Cas réel</strong><p>Après une mise à jour de l'application de suivi des tournées, le site affiche une erreur à chaque export. Le journal de nginx indique « Permission denied » sur <code>/var/www/tournees/exports</code>. Le technicien constate que le nouveau répertoire, copié par un administrateur avec son propre compte, appartient à <code>adm.dupont</code> et est en 755 : le compte <code>www-data</code>, sous lequel tourne l'application, ne peut pas y écrire. Plutôt que de passer le répertoire en 777, il le rend à son vrai propriétaire avec <code>sudo chown -R www-data:www-data /var/www/tournees/exports</code> et ajoute à la procédure de mise à jour une vérification des propriétaires avec <code>ls -l</code>.</p></div>

<h2>Conclusion</h2>
<p>Linux identifie utilisateurs et groupes par des numéros (UID, GID) décrits dans <code>/etc/passwd</code> et <code>/etc/group</code>, les empreintes de mots de passe étant protégées dans <code>/etc/shadow</code>. Vous savez créer et faire évoluer les comptes avec <code>adduser</code>, <code>useradd</code> et <code>usermod -aG</code>, désactiver proprement un compte lors d'un départ, et déléguer des droits d'administration nominatifs et limités avec sudo, en éditant les règles avec <code>visudo</code> dans <code>/etc/sudoers.d</code>. Vous lisez les droits rwx en tenant compte de leur sens sur les répertoires, vous les réglez avec <code>chmod</code> en octal ou en symbolique, avec <code>chown</code> et <code>chgrp</code>, et vous savez prévoir l'effet du umask. Les bits setgid et sticky permettent de construire des répertoires partagés sûrs, et les ACL accordent un droit ponctuel à un compte précis. Le chapitre suivant (m03-c04) installe des logiciels avec apt et gère les services avec systemd, qui s'exécutent eux aussi sous des identités dédiées.</p>
`,
  resume: [
    "Le noyau identifie utilisateurs et groupes par des numéros : UID 0 pour root, 1 à 999 pour les comptes système, 1000 et plus pour les comptes humains.",
    "/etc/passwd (lisible par tous) décrit les comptes en 7 champs ; /etc/shadow (réservé à root) contient les empreintes yescrypt et l'expiration ; /etc/group liste les groupes et leurs membres secondaires.",
    "adduser (Debian, interactif, --allow-bad-names pour un nom avec un point) ou useradd -m -s /bin/bash ; useradd --system --shell /usr/sbin/nologin pour un compte de service.",
    "usermod -aG ajoute un groupe secondaire ; sans -a, -G remplace tous les groupes ; la nouvelle appartenance ne vaut qu'après reconnexion.",
    "Au départ d'un collaborateur, désactiver (usermod -L -e 1) et récupérer ses fichiers avant de supprimer le compte.",
    "su demande le mot de passe du compte cible ; sudo demande celui de l'utilisateur, applique des règles et journalise chaque commande.",
    "Les règles sudo vont dans /etc/sudoers.d, éditées avec visudo -f ; un fichier dont le nom contient un point est ignoré ; commandes en chemin absolu, NOPASSWD réservé aux comptes de service.",
    "Droits rwx pour propriétaire, groupe et autres ; sur un répertoire, w permet de créer et supprimer, x de traverser ; r=4, w=2, x=1.",
    "chmod en octal (640, 750, 600) ou en symbolique (u+x, g-w, o=) ; chown utilisateur:groupe ; ne jamais résoudre un problème par chmod 777.",
    "Le umask retire des droits à la création : avec 022, fichiers en 644 et répertoires en 755.",
    "setuid (4000) exécute un programme sous l'identité de son propriétaire ; setgid (2000) sur un répertoire fait hériter son groupe ; sticky (1000) réserve la suppression au propriétaire de chaque fichier.",
    "Les ACL POSIX (getfacl, setfacl -m u:compte:rx) ajoutent des droits pour des comptes précis ; un + dans ls -l les signale ; les ACL default: s'héritent."
  ],
  glossaire: [
    { terme: "UID", definition: "User IDentifier : numéro qui identifie un utilisateur pour le noyau ; 0 correspond à root." },
    { terme: "GID", definition: "Group IDentifier : numéro qui identifie un groupe." },
    { terme: "Groupe principal", definition: "Groupe indiqué dans la fiche du compte (/etc/passwd), attribué par défaut aux fichiers que l'utilisateur crée." },
    { terme: "Groupe secondaire", definition: "Groupe supplémentaire auquel appartient un utilisateur, listé dans /etc/group, qui lui donne les droits accordés à ce groupe." },
    { terme: "Compte système", definition: "Compte d'UID inférieur à 1000 utilisé par un service, généralement sans mot de passe ni shell de connexion." },
    { terme: "Empreinte (hash)", definition: "Résultat d'une fonction à sens unique appliquée au mot de passe, stocké dans /etc/shadow à la place du mot de passe lui-même." },
    { terme: "sudo", definition: "Commande qui exécute une autre commande avec les droits d'un autre compte selon les règles du fichier sudoers, en journalisant chaque utilisation." },
    { terme: "visudo", definition: "Commande qui édite les fichiers sudoers en vérifiant leur syntaxe avant l'enregistrement." },
    { terme: "Permissions rwx", definition: "Droits de lecture, d'écriture et d'exécution (ou de traversée pour un répertoire) définis pour le propriétaire, le groupe et les autres." },
    { terme: "Notation octale", definition: "Écriture des droits par des chiffres de 0 à 7, somme de r=4, w=2 et x=1, par exemple 750." },
    { terme: "umask", definition: "Masque des droits retirés automatiquement lors de la création d'un fichier ou d'un répertoire par un processus." },
    { terme: "setuid", definition: "Droit spécial qui fait s'exécuter un programme avec l'identité de son propriétaire." },
    { terme: "setgid", definition: "Droit spécial qui, sur un répertoire, fait hériter aux nouveaux fichiers le groupe du répertoire." },
    { terme: "Sticky bit", definition: "Droit spécial d'un répertoire qui ne permet de supprimer ou renommer un fichier qu'à son propriétaire, comme dans /tmp." },
    { terme: "ACL POSIX", definition: "Liste de contrôle d'accès qui ajoute aux droits classiques des entrées pour des utilisateurs ou groupes nommés." }
  ],
  videos: [
    { type: "chaine", titre: "Adrien Linuxtricks", detail: "Vidéos en français sur la gestion des utilisateurs, des groupes, de sudo et des droits sous Linux." },
    { type: "recherche", titre: "droits Linux chmod chown octal rwx explication", detail: "Revoir la lecture des droits et la conversion entre notation symbolique et octale." },
    { type: "recherche", titre: "sudoers visudo sudo configuration Debian tutoriel", detail: "Voir la création de règles sudo limitées dans /etc/sudoers.d." },
    { type: "recherche", titre: "setgid sticky bit répertoire partagé Linux", detail: "Comprendre la mise en place d'un répertoire de groupe avec héritage du groupe." },
    { type: "recherche", titre: "ACL Linux setfacl getfacl tutoriel français", detail: "Découvrir les ACL POSIX, le masque et les ACL par défaut." },
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels écrits et vidéos sur l'administration Debian, dont la gestion des comptes et des permissions." }
  ]
});

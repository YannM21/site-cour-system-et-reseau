COURSE.registerChapter({
  id: "m03-c05",
  objectifs: [
    "Observer les processus avec ps, top, htop et pstree et expliquer les notions de PID, de PPID et d'état d'un processus",
    "Arrêter ou ralentir un processus avec les signaux (kill, pkill), nice et renice, et gérer les tâches d'un terminal avec jobs, bg, fg et nohup",
    "Évaluer la charge et la mémoire d'un serveur avec uptime, free et la notion de charge moyenne",
    "Identifier les disques et partitions avec lsblk et blkid, partitionner un disque en GPT avec fdisk ou parted et créer un système de fichiers ext4 ou XFS",
    "Monter un système de fichiers à la main et de façon permanente dans /etc/fstab avec un UUID et l'option nofail",
    "Analyser l'occupation disque avec df et du",
    "Créer et étendre à chaud des volumes LVM et gérer l'espace d'échange (swap)"
  ],
  prerequis: [
    "Chapitre m03-c02 : arborescence, /dev, /proc, points de montage et find",
    "Chapitre m03-c04 : services systemd et journalctl",
    "Chapitre m01-c03 : partitionnement MBR et GPT"
  ],
  cours: `
<h2>Introduction : ce qui tourne et ce qui stocke</h2>
<p>Deux questions reviennent sans cesse dans la vie d'un serveur. « Pourquoi est-il lent ? » : il faut alors savoir quels programmes tournent, combien ils consomment de processeur et de mémoire, et comment arrêter celui qui pose problème. « Pourquoi le disque est-il plein ? » ou « Comment ajouter de la place ? » : il faut alors savoir identifier les disques, les partitionner, y créer des systèmes de fichiers, les monter dans l'arborescence et agrandir un volume sans interrompre le service.</p>
<p>Ce chapitre couvre ces deux domaines sur SRV-LNX01 (10.10.10.30, Debian 13), qui héberge l'application de suivi des tournées de Transports Durand. Il s'appuie sur le disque supplémentaire <code>sdb</code> de 5 Go ajouté à la machine virtuelle à la fin du TP de m03-c01 et sur le gestionnaire de volumes LVM choisi lors de l'installation (voir m03-c01). Les notions de MBR et de GPT ont été présentées en m01-c03 ; l'enchaînement de commandes avec les pipes et les filtres (<code>sort</code>, <code>head</code>) est expliqué en m04-c01.</p>

<h2>1. Les processus</h2>
<h3>Programme, processus, PID et PPID</h3>
<p>Un <strong>programme</strong> est un fichier sur le disque, par exemple <code>/usr/sbin/nginx</code>. Un <strong>processus</strong> est un programme en cours d'exécution : une instance chargée en mémoire, avec son propre espace mémoire, ses fichiers ouverts, son identité (l'utilisateur sous lequel il tourne, voir m03-c03) et un numéro unique, le <strong>PID</strong> (<em>Process IDentifier</em>). Un même programme peut donner plusieurs processus : nginx lance un processus maître et plusieurs processus de travail (<em>workers</em>).</p>
<p>Chaque processus est créé par un autre, son <strong>parent</strong>, dont le numéro est le <strong>PPID</strong> (<em>Parent PID</em>). Tout remonte au processus de PID 1, <strong>systemd</strong>, lancé par le noyau au démarrage (voir m03-c04). Quand vous tapez <code>ls</code> dans votre session SSH, le shell Bash crée un processus enfant qui exécute <code>ls</code>, attend sa fin, puis reprend la main.</p>
<figure class="schema">
  <svg viewBox="0 0 660 270" role="img" aria-label="Arbre des processus : systemd PID 1, ses enfants sshd et nginx, puis la session et le shell">
    <rect class="s-accent" x="260" y="15" width="140" height="40" rx="8"/>
    <text class="s-text" x="330" y="40" text-anchor="middle">systemd (PID 1)</text>
    <path class="s-line" d="M330 55 V75 M110 75 H550 M110 75 V95 M330 75 V95 M550 75 V95"/>
    <rect class="s-box" x="30" y="95" width="160" height="40" rx="8"/>
    <text class="s-text" x="110" y="120" text-anchor="middle">sshd (PID 712)</text>
    <rect class="s-box" x="250" y="95" width="160" height="40" rx="8"/>
    <text class="s-text" x="330" y="120" text-anchor="middle">nginx maître (2110)</text>
    <rect class="s-box" x="470" y="95" width="160" height="40" rx="8"/>
    <text class="s-text" x="550" y="120" text-anchor="middle">cron (698)</text>
    <path class="s-line" d="M110 135 V165 M330 135 V155 M270 155 H390 M270 155 V175 M390 155 V175"/>
    <rect class="s-box" x="30" y="165" width="160" height="36" rx="8"/>
    <text class="s-text" x="110" y="188" text-anchor="middle">sshd-session (3301)</text>
    <rect class="s-ok" x="215" y="175" width="110" height="36" rx="8"/>
    <text class="s-small" x="270" y="197" text-anchor="middle">worker (2111)</text>
    <rect class="s-ok" x="335" y="175" width="110" height="36" rx="8"/>
    <text class="s-small" x="390" y="197" text-anchor="middle">worker (2112)</text>
    <path class="s-line-accent" d="M110 201 V220"/>
    <rect class="s-warm" x="30" y="220" width="160" height="36" rx="8"/>
    <text class="s-text" x="110" y="243" text-anchor="middle">bash (3310)</text>
    <text class="s-small" x="480" y="243" text-anchor="middle">PPID du shell bash = 3301</text>
  </svg>
  <figcaption>Chaque processus a un parent ; l'arbre complet remonte à systemd (PID 1). pstree affiche cette hiérarchie. Les numéros sont donnés à titre d'exemple.</figcaption>
</figure>
<p>Chaque processus possède un répertoire <code>/proc/&lt;PID&gt;</code> (voir m03-c02) dans lequel le noyau expose ses informations : <code>/proc/2110/cmdline</code> (la commande complète), <code>/proc/2110/status</code> (état, mémoire, identité), <code>/proc/2110/fd/</code> (fichiers ouverts). Les outils comme <code>ps</code> et <code>top</code> ne font que lire ces fichiers et les mettre en forme.</p>
<h3>ps : une photographie des processus</h3>
<pre><code class="lang-bash">ps                         # processus du terminal courant
ps aux                     # tous les processus, format BSD (utilisateur, %CPU, %MEM, commande)
ps -ef                     # tous les processus, format System V (avec le PPID)
ps -o pid,ppid,user,%cpu,%mem,stat,cmd -C nginx   # colonnes choisies, pour le programme nginx
ps aux --sort=-%mem | head -n 6                   # les 5 processus qui consomment le plus de mémoire
pgrep -a nginx             # PID et commande des processus dont le nom contient nginx
pstree -p                  # arbre des processus avec leurs PID</code></pre>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ ps -o pid,ppid,user,%cpu,%mem,stat,cmd -C nginx
    PID    PPID USER     %CPU %MEM STAT CMD
   2110       1 root      0.0  0.1 Ss   nginx: master process /usr/sbin/nginx -g daemon on; master_process on;
   2111    2110 www-data  0.0  0.2 S    nginx: worker process
   2112    2110 www-data  0.0  0.2 S    nginx: worker process</pre>
<p>Cette sortie illustre une bonne pratique de sécurité : le processus maître tourne en root (il doit ouvrir le port 80, réservé), mais les workers qui traitent les requêtes tournent sous le compte non privilégié <code>www-data</code>. La colonne <strong>STAT</strong> donne l'état du processus :</p>
<table>
  <thead><tr><th>État</th><th>Signification</th></tr></thead>
  <tbody>
    <tr><td><code>R</code></td><td>en cours d'exécution ou prêt à s'exécuter (<em>running</em>)</td></tr>
    <tr><td><code>S</code></td><td>endormi, en attente d'un événement (cas normal de la plupart des processus)</td></tr>
    <tr><td><code>D</code></td><td>attente ininterruptible, en général une entrée/sortie disque ou réseau ; de nombreux <code>D</code> signalent un stockage qui ne répond plus</td></tr>
    <tr><td><code>T</code></td><td>arrêté (suspendu par <kbd>Ctrl</kbd>+<kbd>Z</kbd> ou par un signal)</td></tr>
    <tr><td><code>Z</code></td><td>zombie : terminé, mais son parent n'a pas encore pris connaissance de sa fin</td></tr>
  </tbody>
</table>
<h3>top et htop : la vue en temps réel</h3>
<p><code>top</code> affiche en continu un résumé du système (durée de fonctionnement, charge, tâches, processeur, mémoire) puis la liste des processus, triée par consommation de processeur. Ses touches essentielles : <kbd>P</kbd> trie par processeur, <kbd>M</kbd> par mémoire, <kbd>1</kbd> détaille chaque cœur, <kbd>k</kbd> envoie un signal à un processus, <kbd>q</kbd> quitte. <code>htop</code> (<code>sudo apt install htop</code> s'il est absent) offre la même information en couleurs, avec la souris, une vue arborescente (<kbd>F5</kbd>) et une recherche (<kbd>F3</kbd>) : c'est l'outil préféré de nombreux administrateurs.</p>
<pre class="terminal">top - 10:42:17 up 12 days,  3:05,  1 user,  load average: 0.08, 0.12, 0.10
Tasks: 112 total,   1 running, 111 sleeping,   0 stopped,   0 zombie
%Cpu(s):  1.3 us,  0.7 sy,  0.0 ni, 97.8 id,  0.2 wa,  0.0 hi,  0.0 si,  0.0 st
MiB Mem :   1967.4 total,    812.6 free,    498.3 used,    815.2 buff/cache
MiB Swap:    975.0 total,    975.0 free,      0.0 used.   1469.1 avail Mem

    PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND
   2950 svc-tou+  20   0  412816  98212  12044 S   1.0   4.9   12:03.44 tournees-sync
   2111 www-data  20   0   13644   4920   3076 S   0.3   0.2    0:10.15 nginx</pre>
<p>Dans la ligne <code>%Cpu(s)</code>, <code>us</code> est le temps passé dans les programmes, <code>sy</code> dans le noyau, <code>id</code> le temps inactif et <code>wa</code> l'attente des entrées/sorties : un <code>wa</code> élevé indique que le processeur attend le disque, et non qu'il manque de puissance. <code>NI</code> est la valeur de politesse (section 2), <code>RES</code> la mémoire physique réellement utilisée par le processus.</p>

<h2>2. Agir sur les processus</h2>
<h3>Les signaux</h3>
<p>On communique avec un processus en lui envoyant un <strong>signal</strong>, c'est-à-dire une notification numérotée. Le processus peut intercepter la plupart des signaux pour réagir proprement, sauf <code>SIGKILL</code> et <code>SIGSTOP</code>, que le noyau applique directement.</p>
<table>
  <thead><tr><th>Signal</th><th>Numéro</th><th>Effet habituel</th></tr></thead>
  <tbody>
    <tr><td><code>SIGHUP</code></td><td>1</td><td>fin du terminal ; beaucoup de services le comprennent comme « relis ta configuration »</td></tr>
    <tr><td><code>SIGINT</code></td><td>2</td><td>interruption, envoyée par <kbd>Ctrl</kbd>+<kbd>C</kbd></td></tr>
    <tr><td><code>SIGKILL</code></td><td>9</td><td>arrêt immédiat et forcé, sans possibilité de nettoyage</td></tr>
    <tr><td><code>SIGTERM</code></td><td>15</td><td>demande d'arrêt propre ; signal par défaut de <code>kill</code></td></tr>
    <tr><td><code>SIGSTOP</code> / <code>SIGCONT</code></td><td>19 / 18</td><td>suspendre / reprendre (<kbd>Ctrl</kbd>+<kbd>Z</kbd> envoie <code>SIGTSTP</code>, un équivalent interceptable)</td></tr>
  </tbody>
</table>
<pre><code class="lang-bash">kill 2950                  # envoie SIGTERM au processus 2950 : arrêt propre
kill -15 2950              # identique, numéro explicite
kill -9 2950               # SIGKILL : en dernier recours seulement
pkill -u l.petit           # SIGTERM à tous les processus de l.petit
pkill -f tournees-sync     # -f : cherche le motif dans toute la ligne de commande
killall htop               # par nom exact (paquet psmisc)
kill -l                    # liste des signaux</code></pre>
<div class="callout warn"><strong>Piège : kill -9 en premier réflexe</strong><p><code>SIGKILL</code> ne laisse au processus aucune chance de terminer ses écritures, de supprimer ses fichiers temporaires ou de fermer proprement une base de données : il peut laisser des données corrompues. Envoyez toujours d'abord <code>SIGTERM</code>, attendez quelques secondes, et ne passez à <code>-9</code> que si le processus ne réagit pas. Surtout, un service géré par systemd s'arrête avec <code>systemctl stop</code> ou <code>systemctl restart</code>, jamais avec <code>kill</code> : sinon, systemd risque de le relancer aussitôt (directive <code>Restart=</code>) ou de le considérer en échec. Un processus en état <code>D</code> ne réagit même pas à <code>SIGKILL</code> tant que l'entrée/sortie attendue n'aboutit pas.</p></div>
<h3>Priorités : nice et renice</h3>
<p>Quand plusieurs processus réclament le processeur, le noyau les départage selon leur <strong>valeur de politesse</strong> (<em>niceness</em>), de -20 (prioritaire) à 19 (très « poli », passe après les autres). La valeur par défaut est 0. Un utilisateur peut augmenter la politesse de ses propres processus ; seul root peut la diminuer.</p>
<pre><code class="lang-bash">nice -n 10 tar -czf /srv/donnees/archive.tar.gz /var/www   # lancer une compression peu prioritaire
sudo renice -n 15 -p 2950                                  # rendre un processus existant plus poli
ps -o pid,ni,cmd -p 2950                                   # vérifier la colonne NI</code></pre>
<h3>Tâches de premier plan et d'arrière-plan</h3>
<p>Une commande lancée dans un terminal occupe le <strong>premier plan</strong> : le shell attend sa fin. Le suffixe <code>&amp;</code> la lance en <strong>arrière-plan</strong> et vous rend immédiatement l'invite. Le shell numérote ces tâches (<em>jobs</em>) :</p>
<pre><code class="lang-bash">sleep 300 &amp;           # lancer en arrière-plan ; le shell affiche [1] et le PID
jobs                  # lister les tâches du terminal
fg %1                 # ramener la tâche 1 au premier plan
# Ctrl+Z suspend la tâche au premier plan, puis :
bg %1                 # la relancer en arrière-plan
nohup /usr/local/sbin/export-tournees.sh &amp;   # continuer même après la déconnexion</code></pre>
<p>Les tâches d'arrière-plan sont rattachées au terminal : à la fermeture de la session SSH, elles reçoivent <code>SIGHUP</code> et s'arrêtent en général. <code>nohup</code> fait ignorer ce signal au programme et redirige sa sortie vers le fichier <code>nohup.out</code> s'il n'y a pas de redirection (voir m04-c01). Pour une opération longue à distance, comme une mise à jour, un multiplexeur de terminal (<code>tmux</code>) est plus confortable : la session continue sur le serveur et vous vous y rattachez après une coupure.</p>

<h2>3. Charge et mémoire</h2>
<h3>uptime et la charge moyenne</h3>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ uptime
 10:42:17 up 12 days,  3:05,  1 user,  load average: 0.08, 0.12, 0.10
adm.dupont@SRV-LNX01:~$ nproc
2</pre>
<p><code>uptime</code> affiche l'heure, la durée depuis le dernier démarrage, le nombre de sessions et la <strong>charge moyenne</strong> (<em>load average</em>) sur 1, 5 et 15 minutes. La charge est le nombre moyen de processus qui s'exécutent ou attendent de s'exécuter, y compris ceux en attente d'entrée/sortie (état <code>D</code>). Elle s'interprète par rapport au nombre de processeurs logiques, donné par <code>nproc</code> : sur SRV-LNX01, qui en a 2, une charge de 2 signifie une occupation complète ; une charge durable de 6 signifie que des processus attendent constamment leur tour. Comparer les trois valeurs indique la tendance : 4,0 / 1,5 / 0,5 décrit un pic récent qui monte.</p>
<h3>free et la mémoire</h3>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ free -h
               total        used        free      shared  buff/cache   available
Mem:           1.9Gi       498Mi       812Mi       1.2Mi       815Mi       1.4Gi
Swap:          974Mi          0B       974Mi</pre>
<p>Ne vous fiez pas à la colonne <code>free</code> : Linux utilise volontairement la mémoire inoccupée comme cache disque (<code>buff/cache</code>), qu'il libère dès qu'un programme en a besoin. La colonne qui compte est <strong>available</strong>, la mémoire réellement disponible pour de nouveaux programmes. Une mémoire disponible faible, une swap qui se remplit et des messages <em>Out of memory</em> dans le journal (<code>journalctl -k -p err</code>) signalent un manque réel de mémoire : le noyau finit alors par tuer un processus pour se protéger.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Les utilisateurs de l'application de suivi des tournées signalent des pages qui mettent dix secondes à s'afficher. Le technicien se connecte à SRV-LNX01 : <code>uptime</code> affiche une charge de 7,8 pour 2 processeurs, mais <code>top</code> montre un processeur presque inactif et un <code>wa</code> à 85 %. Le problème n'est donc pas le calcul mais le disque. Plusieurs processus sont en état <code>D</code>. Le journal du noyau révèle des erreurs d'accès au stockage de l'hyperviseur, dont la baie reconstruisait un disque défaillant. Plutôt que de redémarrer nginx ou d'ajouter des processeurs, inutiles ici, le technicien prévient l'équipe en charge de l'hyperviseur. La lecture conjointe de la charge et du <code>wa</code> a évité une demi-journée de fausses pistes.</p></div>

<h2>4. Disques et partitions</h2>
<h3>Nommer les disques</h3>
<p>Sous Linux, chaque disque est représenté par un fichier de <code>/dev</code>. Les disques SATA, SAS, USB et la plupart des disques virtuels s'appellent <code>sda</code>, <code>sdb</code>, <code>sdc</code> dans l'ordre de détection ; leurs partitions <code>sda1</code>, <code>sda2</code>. Les disques virtio des hyperviseurs KVM ou Proxmox s'appellent <code>vda</code>, <code>vdb</code> ; les disques NVMe <code>nvme0n1</code>, avec des partitions <code>nvme0n1p1</code>. L'ordre de détection pouvant changer d'un démarrage à l'autre, on ne désigne jamais un disque par ce nom dans une configuration permanente : on utilise son <strong>UUID</strong> (section 5).</p>
<pre><code class="lang-bash">lsblk                    # disques, partitions, volumes LVM et points de montage, en arbre
lsblk -f                 # avec le type de système de fichiers, l'étiquette et l'UUID
sudo blkid               # UUID et type de chaque périphérique bloc
sudo fdisk -l /dev/sdb   # table de partitions d'un disque</code></pre>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ lsblk
NAME                      MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS
sda                         8:0    0   20G  0 disk
├─sda1                      8:1    0  976M  0 part /boot
├─sda2                      8:2    0    1K  0 part
└─sda5                      8:5    0   19G  0 part
  ├─SRV--LNX01--vg-root   254:0    0   18G  0 lvm  /
  └─SRV--LNX01--vg-swap_1 254:1    0  976M  0 lvm  [SWAP]
sdb                         8:16   0    5G  0 disk
sr0                        11:0    1 1024M  0 rom</pre>
<p>Cette sortie (tailles données à titre d'exemple) résume l'installation de m03-c01 : le disque <code>sda</code> porte une partition <code>/boot</code> et une partition confiée à LVM, dans laquelle le groupe de volumes <code>SRV-LNX01-vg</code> contient le volume de la racine et celui de la swap. Le tiret du nom est doublé dans l'affichage, selon la convention du gestionnaire de périphériques (<em>device mapper</em>). Le disque <code>sdb</code> est vierge.</p>
<h3>Partitionner un disque</h3>
<p>Une partition est une portion d'un disque décrite dans sa <strong>table de partitions</strong>. Comme vu en m01-c03, la table <strong>MBR</strong> (appelée <code>dos</code> par les outils Linux) est limitée à 2 Tio et à quatre partitions principales ; la table <strong>GPT</strong> n'a pas ces limites et doit être le choix par défaut. Trois outils sont courants : <code>fdisk</code>, interactif, qui gère MBR et GPT ; <code>gdisk</code>, son équivalent spécialisé GPT (paquet <code>gdisk</code>) ; <code>parted</code>, utilisable en une seule ligne, donc dans un script.</p>
<pre><code class="lang-text">sudo fdisk /dev/sdb
  g        créer une nouvelle table de partitions GPT (efface la table existante)
  n        nouvelle partition : accepter le numéro 1, le premier et le dernier secteur proposés
  p        afficher la table pour vérifier
  w        écrire sur le disque et quitter (q pour quitter sans rien écrire)</code></pre>
<pre><code class="lang-bash"># Même résultat avec parted, en une commande non interactive
sudo parted --script /dev/sdb mklabel gpt mkpart donnees ext4 0% 100%
lsblk /dev/sdb                    # sdb1 doit apparaître</code></pre>
<div class="callout warn"><strong>Piège : se tromper de disque</strong><p>Créer une table de partitions sur le mauvais disque rend toutes ses données inaccessibles. Avant tout partitionnement ou formatage, identifiez le disque avec <code>lsblk</code> par sa <strong>taille</strong> et l'absence de point de montage, ne vous fiez pas à la lettre seule, et relisez la commande avant de valider. Avec <code>fdisk</code>, rien n'est écrit avant la commande <code>w</code> : en cas de doute, quittez par <code>q</code>.</p></div>

<h2>5. Systèmes de fichiers et montage</h2>
<h3>ext4 ou XFS</h3>
<p>Une partition brute ne peut pas recevoir de fichiers : il faut y créer un <strong>système de fichiers</strong>, la structure (inodes, répertoires, journal) qui organise les données. C'est l'équivalent du formatage sous Windows. Deux systèmes dominent sur les serveurs Linux :</p>
<table>
  <thead><tr><th>Critère</th><th>ext4</th><th>XFS</th></tr></thead>
  <tbody>
    <tr><td>Usage</td><td>choix par défaut de Debian et Ubuntu, polyvalent</td><td>choix par défaut de Red Hat, performant sur les gros fichiers et volumes</td></tr>
    <tr><td>Agrandir</td><td>oui, à chaud (<code>resize2fs</code>)</td><td>oui, à chaud (<code>xfs_growfs</code>)</td></tr>
    <tr><td>Réduire</td><td>oui, démonté uniquement</td><td><strong>impossible</strong></td></tr>
    <tr><td>Vérification</td><td><code>fsck.ext4</code> (<code>e2fsck</code>)</td><td><code>xfs_repair</code></td></tr>
    <tr><td>Outils sous Debian</td><td>installés par défaut</td><td>paquet <code>xfsprogs</code> à installer</td></tr>
  </tbody>
</table>
<pre><code class="lang-bash">sudo mkfs.ext4 -L donnees /dev/sdb1     # crée un système ext4 avec l'étiquette « donnees »
# ou : sudo apt install xfsprogs puis sudo mkfs.xfs -L donnees /dev/sdb1
sudo blkid /dev/sdb1                    # relever l'UUID attribué</code></pre>
<h3>Monter et démonter</h3>
<p><strong>Monter</strong> un système de fichiers, c'est le rattacher à un répertoire existant de l'arborescence, le point de montage : son contenu y apparaît. Si le répertoire contenait déjà des fichiers, ils sont masqués (pas effacés) tant que le montage est en place.</p>
<pre><code class="lang-bash">sudo mkdir -p /srv/donnees
sudo mount /dev/sdb1 /srv/donnees       # montage manuel, perdu au redémarrage
findmnt /srv/donnees                    # vérifier : source, type, options
sudo umount /srv/donnees                # démonter (umount, sans n)
sudo fuser -vm /srv/donnees             # en cas de « target is busy » : quels processus l'utilisent ?</code></pre>
<p><code>fuser</code> appartient au paquet <code>psmisc</code> et <code>lsof</code>, utilisé plus loin, au paquet du même nom : installez-les s'ils sont absents.</p>
<p>Le démontage échoue avec « target is busy » tant qu'un processus utilise le système de fichiers : un fichier ouvert, ou simplement un shell dont le répertoire courant est dans <code>/srv/donnees</code>. Sortez du répertoire (<code>cd</code>), arrêtez le service concerné, puis recommencez.</p>
<h3>Le montage permanent : /etc/fstab</h3>
<p>Le fichier <code>/etc/fstab</code> (<em>file systems table</em>) liste les systèmes de fichiers à monter au démarrage, une ligne par montage, en six champs :</p>
<pre class="schema">
 UUID=5f1c8e2a-...-9b7d   /srv/donnees   ext4   defaults,nofail   0   2
 └────────┬──────────┘   └─────┬────┘   └┬─┘   └──────┬──────┘   │   │
   périphérique          point de      type     options       dump  ordre de vérification
   (UUID, stable)        montage                              (0)   (1 racine, 2 autres, 0 jamais)
</pre>
<ul>
  <li><strong>UUID</strong> plutôt que <code>/dev/sdb1</code> : le nom de périphérique peut changer si l'on ajoute un disque, pas l'UUID ;</li>
  <li><code>defaults</code> regroupe les options usuelles (lecture-écriture, montage automatique) ; on peut ajouter <code>noexec</code> (aucun programme exécutable sur ce volume) ou <code>ro</code> (lecture seule) ;</li>
  <li><strong><code>nofail</code></strong> : si le volume est absent ou illisible, le démarrage continue au lieu de s'arrêter en mode d'urgence. Indispensable pour un disque de données, une clé ou un volume réseau ;</li>
  <li>le dernier champ fixe l'ordre de vérification au démarrage : 1 pour la racine, 2 pour les autres systèmes locaux, 0 pour ne jamais vérifier (swap, volumes réseau).</li>
</ul>
<pre><code class="lang-bash">sudo cp -a /etc/fstab /etc/fstab.2026-11-21.bak   # copie de sécurité
sudo blkid -s UUID -o value /dev/sdb1             # n'affiche que l'UUID, à recopier
sudoedit /etc/fstab                               # ajouter la ligne UUID=... /srv/donnees ext4 defaults,nofail 0 2
sudo systemctl daemon-reload                      # systemd relit fstab (il en génère des unités .mount)
sudo findmnt --verify                             # contrôle de syntaxe et de cohérence de fstab
sudo mount -a                                     # monter tout ce qui est dans fstab et pas encore monté
df -h /srv/donnees                                # vérifier</code></pre>
<div class="callout warn"><strong>Piège : une erreur dans fstab bloque le démarrage</strong><p>Une faute de frappe dans un UUID, un type de système de fichiers erroné ou un disque retiré, sans l'option <code>nofail</code>, et le serveur s'arrête au démarrage en <strong>mode d'urgence</strong> (<em>emergency mode</em>), sans réseau ni SSH : il faut intervenir par la console. Or ce mode demande le mot de passe de root ; sur un serveur où root est verrouillé et où l'on administre par <code>sudo</code>, comme <code>SRV-LNX01</code>, il répond seulement que le compte root est verrouillé et ne donne aucun shell. Il reste alors à revenir à l'instantané de la VM pris avant la modification, ou à démarrer sur un support de secours (mode « Rescue » de l'ISO Debian), monter la partition racine et corriger <code>/etc/fstab</code>. Testez toujours avec <code>findmnt --verify</code> puis <code>mount -a</code> <em>avant</em> de redémarrer : si <code>mount -a</code> affiche une erreur, le prochain démarrage échouerait aussi.</p></div>
<div class="callout cas"><strong>Cas réel</strong><p>Un technicien ajoute dans le <code>/etc/fstab</code> d'un serveur de sauvegarde une ligne pour un disque USB externe, utilisé pour la copie hors site du vendredi, avec <code>/dev/sdc1</code> et sans <code>nofail</code>. Le lundi, après une mise à jour du noyau, le serveur redémarre alors que le disque a été emporté hors site : le démarrage s'arrête en mode d'urgence et les sauvegardes de la nuit n'ont pas lieu. Pire, le jour où le disque est rebranché, il est détecté en <code>sdb</code> : la ligne aurait pu monter un autre disque. La ligne est corrigée avec l'UUID du disque et les options <code>defaults,nofail</code>, et la procédure impose désormais <code>mount -a</code> après toute modification de fstab.</p></div>

<h2>6. Analyser l'occupation disque</h2>
<p>Deux commandes répondent à deux questions différentes. <code>df</code> (<em>disk free</em>) répond à « quels systèmes de fichiers sont pleins ? » ; <code>du</code> (<em>disk usage</em>) répond à « qu'est-ce qui occupe la place dans ce répertoire ? ».</p>
<pre><code class="lang-bash">df -h                                  # occupation de chaque système de fichiers monté
df -h /var                             # le système de fichiers qui contient /var
df -i                                  # occupation des inodes (nombre de fichiers)
sudo du -sh /var/log                   # taille totale d'un répertoire
sudo du -h --max-depth=1 /var | sort -h  # taille de chaque sous-répertoire, triée (sort : voir m04-c01)
sudo du -xh / --max-depth=2 2&gt;/dev/null | sort -h | tail -n 15   # -x : rester sur la racine</code></pre>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ df -h
Filesystem                         Size  Used Avail Use% Mounted on
udev                               962M     0  962M   0% /dev
tmpfs                              197M  1.1M  196M   1% /run
/dev/mapper/SRV--LNX01--vg-root     18G  3.9G   13G  24% /
tmpfs                              984M     0  984M   0% /dev/shm
tmpfs                              984M  8.0K  984M   1% /tmp
/dev/sda1                          943M  112M  766M  13% /boot
/dev/sdb1                          4.9G   24K  4.6G   1% /srv/donnees</pre>
<p>Deux situations trompeuses sont à connaître. Un système de fichiers peut être plein alors que <code>df -h</code> montre de la place : ce sont ses <strong>inodes</strong> qui sont épuisés, par des millions de petits fichiers (sessions, files d'attente de messages) ; <code>df -i</code> le révèle. À l'inverse, <code>df</code> peut annoncer un volume plein alors que <code>du</code> trouve beaucoup moins de données : un fichier supprimé mais encore ouvert par un processus occupe toujours sa place (voir le piège de m03-c04) ; <code>sudo lsof +L1</code> liste ces fichiers. Notez enfin qu'ext4 réserve par défaut 5 % de l'espace à root, ce qui explique que <code>Used</code> et <code>Avail</code> ne totalisent pas <code>Size</code>.</p>

<h2>7. LVM : des volumes souples</h2>
<h3>Trois couches</h3>
<p>Le <strong>gestionnaire de volumes logiques</strong> (<em>Logical Volume Manager</em>, LVM) insère une couche d'abstraction entre les disques et les systèmes de fichiers. Il permet d'agrandir un volume à chaud, de regrouper plusieurs disques en un seul espace et de créer des instantanés. Il repose sur trois notions :</p>
<ul>
  <li>le <strong>volume physique</strong> (<em>Physical Volume</em>, PV) : un disque ou une partition préparé pour LVM ;</li>
  <li>le <strong>groupe de volumes</strong> (<em>Volume Group</em>, VG) : un réservoir d'espace formé d'un ou plusieurs PV ;</li>
  <li>le <strong>volume logique</strong> (<em>Logical Volume</em>, LV) : une portion du VG, utilisée comme une partition, qui reçoit un système de fichiers ou la swap.</li>
</ul>
<figure class="schema">
  <svg viewBox="0 0 660 315" role="img" aria-label="Couches LVM : disques et partitions, volumes physiques, groupe de volumes, volumes logiques, systèmes de fichiers">
    <rect class="s-box" x="60" y="230" width="200" height="40" rx="8"/>
    <text class="s-text" x="160" y="255" text-anchor="middle">sda5 (partition)</text>
    <rect class="s-box" x="400" y="230" width="200" height="40" rx="8"/>
    <text class="s-text" x="500" y="255" text-anchor="middle">sdc (disque ajouté)</text>
    <rect class="s-warm" x="60" y="170" width="200" height="40" rx="8"/>
    <text class="s-text" x="160" y="195" text-anchor="middle">PV /dev/sda5</text>
    <rect class="s-warm" x="400" y="170" width="200" height="40" rx="8"/>
    <text class="s-text" x="500" y="195" text-anchor="middle">PV /dev/sdc</text>
    <rect class="s-accent" x="60" y="105" width="540" height="45" rx="10"/>
    <text class="s-text" x="330" y="133" text-anchor="middle">VG SRV-LNX01-vg : réservoir commun d'espace</text>
    <rect class="s-ok" x="60" y="30" width="240" height="45" rx="8"/>
    <text class="s-text" x="180" y="52" text-anchor="middle">LV root : ext4 monté sur /</text>
    <text class="s-small" x="180" y="68" text-anchor="middle">peut grandir avec l'espace libre</text>
    <rect class="s-ok" x="320" y="30" width="130" height="45" rx="8"/>
    <text class="s-text" x="385" y="57" text-anchor="middle">LV swap_1</text>
    <rect class="s-box" x="470" y="30" width="130" height="45" rx="8"/>
    <text class="s-text" x="535" y="57" text-anchor="middle">espace libre</text>
    <path class="s-line" d="M160 230 V210 M500 230 V210 M160 170 V150 M500 170 V150 M180 105 V75 M385 105 V75 M535 105 V75"/>
    <text class="s-small" x="330" y="288" text-anchor="middle">Les systèmes de fichiers ne voient que les LV ;</text>
    <text class="s-small" x="330" y="306" text-anchor="middle">des disques peuvent être ajoutés sous le VG sans interruption.</text>
  </svg>
  <figcaption>LVM empile trois couches : volumes physiques, groupe de volumes et volumes logiques. Ajouter un disque au groupe permet d'agrandir un volume logique à chaud.</figcaption>
</figure>
<pre><code class="lang-bash">sudo pvs        # volumes physiques : taille, VG d'appartenance, espace libre
sudo vgs        # groupes de volumes : nombre de PV et de LV, espace libre (VFree)
sudo lvs        # volumes logiques : nom, VG, taille
sudo lvdisplay /dev/SRV-LNX01-vg/root    # détail d'un volume logique</code></pre>
<h3>Étendre la racine à chaud</h3>
<p>La racine de SRV-LNX01 se remplit : un disque virtuel <code>sdc</code> de 10 Go est ajouté à la VM depuis l'hyperviseur. Sans arrêter le serveur ni l'application, on l'intègre au groupe de volumes et l'on agrandit le volume racine et son système de fichiers :</p>
<pre><code class="lang-bash">lsblk                                         # repérer le nouveau disque sdc (10G, sans montage)
sudo pvcreate /dev/sdc                        # préparer le disque comme volume physique
sudo vgextend SRV-LNX01-vg /dev/sdc           # l'ajouter au groupe de volumes
sudo vgs                                      # VFree a augmenté d'environ 10 Go
sudo lvextend -r -L +8G /dev/SRV-LNX01-vg/root   # +8 Go au volume ; -r agrandit aussi le système de fichiers
df -h /                                       # vérifier la nouvelle taille</code></pre>
<p>L'option <code>-r</code> (<code>--resizefs</code>) enchaîne l'agrandissement du système de fichiers ; sans elle, il faut le faire soi-même avec <code>sudo resize2fs /dev/SRV-LNX01-vg/root</code> pour ext4 ou <code>sudo xfs_growfs /</code> pour XFS, sinon le volume est plus grand mais l'espace reste invisible pour <code>df</code>. <code>-L +8G</code> ajoute 8 Go ; <code>-l +100%FREE</code> prendrait tout l'espace libre. Il est prudent de garder un peu d'espace libre dans le VG pour une urgence ou un instantané.</p>
<h3>Créer un nouveau volume logique</h3>
<pre><code class="lang-bash">sudo lvcreate -n tournees -L 1G SRV-LNX01-vg     # nouveau LV de 1 Go
sudo mkfs.ext4 -L tournees /dev/SRV-LNX01-vg/tournees
sudo mkdir -p /var/lib/tournees-data
sudo mount /dev/SRV-LNX01-vg/tournees /var/lib/tournees-data
# puis une ligne dans /etc/fstab, comme en section 5</code></pre>
<div class="callout cas"><strong>Cas réel</strong><p>Un vendredi à 16 h, la supervision de Transports Durand signale que la racine de SRV-LNX01 est occupée à 95 % : les exports quotidiens de l'application de suivi des tournées ont doublé de volume depuis l'arrivée d'un nouveau client. Grâce à LVM, choisi à l'installation, l'intervention prend dix minutes et se fait sans coupure : ajout d'un disque virtuel de 10 Go, <code>pvcreate</code>, <code>vgextend</code>, <code>lvextend -r</code>. Le lundi, le technicien traite la cause : un volume logique dédié aux exports, avec une politique de purge (voir m04-c05). Sans LVM, il aurait fallu arrêter le serveur, repartitionner et restaurer les données, comme dans le cas présenté en m03-c01.</p></div>

<h2>8. L'espace d'échange (swap)</h2>
<p>La <strong>swap</strong> est un espace disque où le noyau déplace les pages de mémoire peu utilisées quand la mémoire vive vient à manquer. Elle évite l'arrêt brutal d'un processus en cas de pic, mais un disque est des milliers de fois plus lent que la mémoire : un serveur qui utilise la swap en permanence manque de mémoire vive. L'installateur Debian a créé un volume logique <code>swap_1</code>. On peut aussi utiliser un <strong>fichier</strong> d'échange, plus facile à redimensionner :</p>
<pre><code class="lang-bash">swapon --show                          # espaces d'échange actifs
free -h                                # ligne Swap
sudo fallocate -l 1G /swapfile         # créer un fichier de 1 Go
sudo chmod 600 /swapfile               # lisible par root seulement : il contient des pages de mémoire
sudo mkswap /swapfile                  # le formater en swap
sudo swapon /swapfile                  # l'activer immédiatement
# pour le rendre permanent, ligne dans /etc/fstab :  /swapfile none swap sw 0 0</code></pre>
<p>La propension du noyau à utiliser la swap se règle par le paramètre <code>vm.swappiness</code> (60 par défaut ; <code>cat /proc/sys/vm/swappiness</code>). Sur un serveur, on se contente généralement d'une swap modeste, de l'ordre de 1 à 4 Go, et l'on surveille son usage : si elle se remplit, la bonne réponse est d'ajouter de la mémoire vive ou de trouver le processus qui consomme, pas d'agrandir la swap.</p>
<div class="callout tip"><strong>Astuce de pro : la méthode « serveur lent »</strong><p>Gardez une séquence fixe : <code>uptime</code> (charge et tendance), <code>top</code> ou <code>htop</code> (processus le plus gourmand, <code>wa</code>), <code>free -h</code> (mémoire disponible et swap), <code>df -h</code> et <code>df -i</code> (espace et inodes), puis <code>journalctl -p err -b</code> (erreurs depuis le démarrage). En deux minutes, vous savez si le problème vient du processeur, de la mémoire, du disque ou d'un service en échec, et vous pouvez l'écrire précisément dans le ticket (voir m15-c01).</p></div>

<h2>Conclusion</h2>
<p>Un processus est un programme en cours d'exécution, identifié par son PID et rattaché à son parent par le PPID jusqu'à systemd ; <code>ps</code>, <code>top</code>, <code>htop</code> et <code>pstree</code> les observent, les signaux les arrêtent (<code>SIGTERM</code> d'abord, <code>SIGKILL</code> en dernier recours, <code>systemctl</code> pour les services), <code>nice</code> et <code>renice</code> règlent leur priorité, et <code>jobs</code>, <code>bg</code>, <code>fg</code> et <code>nohup</code> gèrent les tâches d'un terminal. <code>uptime</code> et <code>free</code> s'interprètent avec le nombre de processeurs et la colonne <code>available</code>. Côté stockage, vous savez identifier un disque avec <code>lsblk</code> et <code>blkid</code>, le partitionner en GPT, y créer un système ext4 ou XFS, le monter et le déclarer dans <code>/etc/fstab</code> par son UUID avec <code>nofail</code>, contrôler l'occupation avec <code>df</code> et <code>du</code>, étendre un volume LVM à chaud et gérer la swap. Le chapitre suivant (m03-c06) vous apprend à administrer tout cela à distance, en sécurité, avec SSH.</p>
`,
  resume: [
    "Un processus est un programme en exécution, identifié par un PID ; son PPID désigne son parent ; tous descendent de systemd (PID 1) ; /proc/PID expose ses informations.",
    "ps aux et ps -ef photographient les processus, top et htop les suivent en direct, pstree affiche l'arbre ; états R, S, D (attente d'entrée/sortie), T et Z.",
    "kill envoie SIGTERM (15, arrêt propre) par défaut ; SIGKILL (9) en dernier recours ; un service systemd s'arrête avec systemctl, pas avec kill.",
    "nice et renice règlent la politesse de -20 à 19 ; seul root peut rendre un processus plus prioritaire.",
    "& lance en arrière-plan, Ctrl+Z suspend, jobs, bg et fg gèrent les tâches ; nohup ou tmux permettent de survivre à la déconnexion.",
    "La charge moyenne (1, 5, 15 min) s'interprète par rapport à nproc ; dans free, la colonne available compte, pas free.",
    "lsblk et blkid identifient disques, partitions, volumes LVM et UUID ; GPT est la table à privilégier ; fdisk (g, n, p, w), gdisk ou parted partitionnent.",
    "mkfs.ext4 ou mkfs.xfs créent le système de fichiers ; XFS ne peut pas être réduit ; mount et umount montent et démontent.",
    "Dans /etc/fstab : UUID, point de montage, type, options (defaults,nofail), dump, ordre de vérification ; tester avec findmnt --verify et mount -a avant tout redémarrage.",
    "df -h montre l'occupation des systèmes de fichiers, df -i celle des inodes, du -sh la taille d'un répertoire.",
    "LVM : PV, VG, LV ; pvcreate, vgextend puis lvextend -r agrandissent un volume et son système de fichiers à chaud.",
    "La swap (volume ou fichier en 600 avec mkswap et swapon) dépanne en cas de pic ; une swap utilisée en permanence signale un manque de mémoire vive."
  ],
  glossaire: [
    { terme: "Processus", definition: "Programme en cours d'exécution, doté de son espace mémoire, de son identité et d'un numéro unique (PID)." },
    { terme: "PID / PPID", definition: "Numéro d'un processus / numéro du processus parent qui l'a créé." },
    { terme: "Signal", definition: "Notification numérotée envoyée à un processus, comme SIGTERM (demande d'arrêt) ou SIGKILL (arrêt forcé)." },
    { terme: "Valeur de politesse (nice)", definition: "Priorité d'ordonnancement d'un processus, de -20 (prioritaire) à 19 (peu prioritaire)." },
    { terme: "Charge moyenne (load average)", definition: "Nombre moyen de processus en exécution ou en attente sur 1, 5 et 15 minutes, à comparer au nombre de processeurs." },
    { terme: "Table de partitions", definition: "Structure en début de disque (MBR ou GPT) qui décrit l'emplacement et la taille des partitions." },
    { terme: "Système de fichiers", definition: "Organisation des données sur une partition ou un volume (ext4, XFS) qui permet d'y stocker des fichiers et des répertoires." },
    { terme: "Montage", definition: "Rattachement d'un système de fichiers à un répertoire de l'arborescence, le point de montage." },
    { terme: "UUID", definition: "Identifiant unique d'un système de fichiers, stable quel que soit l'ordre de détection des disques, utilisé dans /etc/fstab." },
    { terme: "fstab", definition: "Fichier /etc/fstab qui liste les systèmes de fichiers et espaces d'échange à monter au démarrage." },
    { terme: "nofail", definition: "Option de fstab qui laisse le démarrage se poursuivre si le volume est absent ou illisible." },
    { terme: "LVM", definition: "Logical Volume Manager : couche qui regroupe des volumes physiques en groupes de volumes découpés en volumes logiques redimensionnables." },
    { terme: "Volume logique (LV)", definition: "Portion d'un groupe de volumes LVM utilisée comme une partition, pour un système de fichiers ou la swap." },
    { terme: "Swap", definition: "Espace disque (volume ou fichier) utilisé par le noyau pour décharger la mémoire vive quand elle manque." },
    { terme: "Inode (épuisement)", definition: "Situation où un système de fichiers ne peut plus créer de fichiers faute d'inodes libres, bien qu'il reste de l'espace." }
  ],
  videos: [
    { type: "chaine", titre: "Adrien Linuxtricks", detail: "Vidéos en français sur les processus, le partitionnement, fstab et LVM." },
    { type: "recherche", titre: "processus Linux ps top kill signaux tutoriel", detail: "Observer et arrêter des processus, comprendre SIGTERM et SIGKILL." },
    { type: "recherche", titre: "partitionner un disque Linux fdisk mkfs mount fstab UUID", detail: "Suivre l'ajout complet d'un disque de données jusqu'au montage permanent." },
    { type: "recherche", titre: "LVM Linux tutoriel pvcreate vgextend lvextend", detail: "Voir l'extension à chaud d'un volume logique avec ajout de disque." },
    { type: "recherche", titre: "load average Linux explication free available", detail: "Interpréter correctement la charge et la mémoire d'un serveur." },
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels écrits et vidéos en français sur la gestion des disques et de LVM sous Debian." }
  ]
});

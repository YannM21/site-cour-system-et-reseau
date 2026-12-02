COURSE.registerExos({
  id: "m03-c05",
  exercices: [
    {
      titre: "Lire une liste de processus et l'en-tête de top",
      niveau: 1,
      enonce: `
<p>Un utilisateur signale que SRV-LNX01 « rame ». Vous relevez :</p>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ ps -o pid,ppid,user,%cpu,%mem,stat,cmd -p 1,712,2110,2111,2950,3301,3310,3415
    PID    PPID USER     %CPU %MEM STAT CMD
      1       0 root      0.0  0.6 Ss   /sbin/init
    712       1 root      0.0  0.4 Ss   sshd: /usr/sbin/sshd -D [listener] 0 of 10-100 startups
   2110       1 root      0.0  0.1 Ss   nginx: master process /usr/sbin/nginx -g daemon on; master_process on;
   2111    2110 www-data  0.0  0.2 S    nginx: worker process
   2950       1 svc-tou+ 97.8  4.9 R    /usr/local/sbin/tournees-sync.sh
   3301     712 root      0.0  0.5 Ss   sshd-session: adm.dupont [priv]
   3310    3301 adm.dup+  0.0  0.2 Ss   -bash
   3415    3310 adm.dup+  0.0  0.1 T    less /var/log/dpkg.log
adm.dupont@SRV-LNX01:~$ top -b -n 1 | head -n 3
top - 10:42:17 up 12 days,  3:05,  2 users,  load average: 1.12, 0.64, 0.31
Tasks: 114 total,   2 running, 111 sleeping,   1 stopped,   0 zombie
%Cpu(s): 49.2 us,  0.8 sy,  0.0 ni, 49.8 id,  0.2 wa,  0.0 hi,  0.0 si,  0.0 st</pre>
<ol>
  <li>Qui est le parent du shell de l'administrateur (PID 3310) ? Remontez la lignée jusqu'au PID 1.</li>
  <li>Pourquoi le processus maître de nginx tourne-t-il en root et ses workers en <code>www-data</code> ?</li>
  <li>Quel processus explique la lenteur ? Sous quel compte tourne-t-il et qui l'a lancé ?</li>
  <li>Que signifie l'état <code>T</code> du processus 3415 ? Comment est-il probablement arrivé dans cet état ?</li>
  <li>Interprétez l'en-tête de <code>top</code> sachant que la VM a 2 processeurs : charge, tendance, répartition du temps processeur.</li>
  <li>La colonne <code>USER</code> affiche <code>svc-tou+</code>. Pourquoi ?</li>
</ol>`,
      correction: `
<ol>
  <li>Le parent de <code>-bash</code> (3310) est 3301, <code>sshd-session</code> (la session SSH de l'administrateur), dont le parent est 712, le serveur <code>sshd</code>, lui-même enfant de 1, <code>/sbin/init</code>, c'est-à-dire <strong>systemd</strong>. Tout remonte au PID 1. (Le tiret devant <code>bash</code> indique un shell de connexion.)</li>
  <li>Le maître doit ouvrir le port 80, réservé à root ; les workers, qui traitent les requêtes venues du réseau, tournent sous un compte non privilégié : une faille dans le traitement d'une requête ne donnerait pas les droits de root.</li>
  <li>Le PID <strong>2950</strong>, <code>tournees-sync.sh</code>, à <strong>97,8 %</strong> d'un processeur, en état <code>R</code> (en exécution). Il tourne sous <code>svc-tournees</code> et son parent est le PID 1 : c'est un service lancé par systemd (l'unité <code>tournees-sync</code>).</li>
  <li><code>T</code> : processus arrêté (suspendu). L'administrateur a probablement appuyé sur <kbd>Ctrl</kbd>+<kbd>Z</kbd> dans <code>less</code> : la tâche attend en arrière-plan ; <code>jobs</code> la liste et <code>fg</code> la reprend. L'en-tête de <code>top</code> le confirme : <code>1 stopped</code>.</li>
  <li><code>load average: 1.12, 0.64, 0.31</code> : sur 2 processeurs, la charge sur une minute représente un peu plus d'un processeur occupé ; les trois valeurs croissent de la plus ancienne (15 min) à la plus récente (1 min) : la charge <strong>monte</strong>, le phénomène est récent. <code>49.2 us</code> : la moitié de la capacité totale (un processeur sur deux) est consommée par un programme ; <code>wa</code> à 0,2 : le disque n'est pas en cause. Le serveur n'est pas saturé, mais un processus emballé monopolise un cœur.</li>
  <li>La colonne est trop étroite pour le nom complet : <code>ps</code> (comme <code>top</code> dans l'exemple du cours) le tronque et le signale par un <code>+</code> ; il s'agit de <code>svc-tournees</code>, comme le confirmerait <code>ps -o user:20,pid -p 2950</code>, qui élargit la colonne.</li>
</ol>
<p><strong>Suite logique</strong> : le service étant géré par systemd, on consulte <code>journalctl -u tournees-sync</code> puis on agit avec <code>sudo systemctl restart tournees-sync</code>, jamais avec <code>kill</code> (voir l'exercice 3).</p>
<p>La sortie est un exemple représentatif construit à partir de la configuration du laboratoire. Sur un vrai serveur, la session SSH comporte en général deux processus <code>sshd-session</code> successifs (privilégié, puis utilisateur) ; le cours et cet exercice simplifient en un seul niveau.</p>
<p><strong>Erreurs fréquentes</strong> : lire la charge sans la rapporter au nombre de processeurs ; confondre <code>T</code> (suspendu) et <code>Z</code> (zombie) ; conclure qu'un processus root est forcément le coupable.</p>`
    },
    {
      titre: "Interpréter la charge et la mémoire de trois serveurs",
      niveau: 2,
      enonce: `
<p>Trois serveurs Debian vous sont signalés comme « lents ». Pour chacun, posez un diagnostic (processeur, mémoire, disque ou rien d'anormal) et proposez la suite.</p>
<p><strong>Serveur A</strong> (2 processeurs) :</p>
<pre class="terminal">load average: 7.80, 6.90, 5.10
%Cpu(s):  3.1 us,  2.0 sy,  0.0 ni,  9.6 id, 85.3 wa,  0.0 hi,  0.0 si,  0.0 st</pre>
<p><strong>Serveur B</strong> (4 processeurs) :</p>
<pre class="terminal">load average: 0.35, 0.40, 0.38
               total        used        free      shared  buff/cache   available
Mem:           3.8Gi       1.1Gi       180Mi       2.0Mi       2.5Gi       2.6Gi
Swap:          974Mi          0B       974Mi</pre>
<p><strong>Serveur C</strong> (2 processeurs) :</p>
<pre class="terminal">load average: 1.90, 1.20, 0.60
               total        used        free      shared  buff/cache   available
Mem:           1.9Gi       1.7Gi        62Mi       1.0Mi       180Mi        95Mi
Swap:          974Mi       902Mi        72Mi
adm.dupont@SRV-C:~$ journalctl -k -p err -b | tail -n 1
Nov 21 09:58:41 SRV-C kernel: Out of memory: Killed process 2950 (tournees-sync.sh) total-vm:1912044kB, anon-rss:1503328kB, file-rss:0kB, shmem-rss:0kB, UID:995 pgtables:3104kB oom_score_adj:0</pre>
<p>Question complémentaire : une charge de 3,9 / 3,8 / 3,9 sur un serveur à 4 processeurs est-elle inquiétante ?</p>`,
      correction: `
<ul>
  <li><strong>Serveur A : le disque.</strong> La charge (7,8 pour 2 processeurs) est très élevée, mais le processeur ne calcule presque pas (<code>us</code> 3,1) : il <strong>attend les entrées/sorties</strong> (<code>wa</code> 85,3). La charge compte aussi les processus en état <code>D</code>. Suite : <code>ps</code> pour repérer les processus en <code>D</code>, <code>journalctl -k -p err -b</code> pour des erreurs de stockage, contact avec l'équipe de l'hyperviseur ou de la baie. Ajouter des processeurs ou redémarrer le service web ne servirait à rien (cas réel du cours).</li>
  <li><strong>Serveur B : rien d'anormal.</strong> La charge est faible (0,4 pour 4 processeurs). La colonne <code>free</code> à 180 Mio n'est pas un problème : Linux utilise la mémoire inoccupée comme cache (<code>buff/cache</code> 2,5 Gio) et la libère à la demande. La colonne qui compte, <code>available</code>, vaut 2,6 Gio, et la swap est inutilisée. La lenteur est à chercher ailleurs (réseau, application, poste client).</li>
  <li><strong>Serveur C : manque de mémoire.</strong> <code>available</code> n'est plus que de 95 Mio, la swap est presque pleine (902 Mio sur 974) et le noyau a tué un processus pour se protéger (<em>Out of memory</em>). La charge monte (0,6 puis 1,2 puis 1,9) car le système passe son temps à échanger des pages avec le disque. Suite : identifier le consommateur (<code>ps aux --sort=-%mem | head -n 6</code>, ici <code>tournees-sync.sh</code> avec 1,5 Go de mémoire résidente, signe probable d'une fuite), le faire corriger, et ajouter de la mémoire vive à la VM si l'usage normal l'exige. Agrandir la swap n'est pas la réponse.</li>
</ul>
<p><strong>Question complémentaire</strong> : une charge stable proche de 4 sur 4 processeurs signifie une occupation complète mais sans file d'attente durable. C'est un serveur bien utilisé, à surveiller ; il deviendrait saturé si la charge restait nettement au-dessus de 4. Les trois valeurs identiques indiquent une situation stable.</p>
<p>Les sorties sont des exemples représentatifs ; le format exact du message <em>Out of memory</em> varie selon la version du noyau.</p>
<p><strong>Erreurs fréquentes</strong> : s'alarmer d'une colonne <code>free</code> faible ; interpréter une charge élevée comme un manque de processeur sans regarder <code>wa</code> ; répondre à un manque de mémoire par une plus grande swap.</p>`
    },
    {
      titre: "Arrêter, ralentir et détacher des processus correctement",
      niveau: 2,
      enonce: `
<p>Situation 1 : le service <code>tournees-sync</code> (unité systemd avec <code>Restart=on-failure</code>, voir m03-c04) consomme 100 % d'un processeur depuis une heure. Un collègue propose : « je fais un <code>kill -9</code> sur son PID, ça ira plus vite ».</p>
<p>Situation 2 : un ancien script d'export, <code>/usr/local/sbin/export-tournees.sh</code>, lancé à la main hier par un collègue (pas par systemd), est bloqué et doit être arrêté.</p>
<p>Situation 3 : vous lancez à la main une compression de <code>/var/www</code> qui va durer longtemps, pendant les heures de travail.</p>
<p>Situation 4 : vous tapez dans votre terminal la séquence suivante. Décrivez l'effet de chaque ligne.</p>
<pre><code class="lang-bash">sleep 600 &amp;
tar -czf /var/tmp/www.tar.gz /var/www
# appui sur Ctrl+Z pendant la compression
jobs
bg %2
fg %1
# appui sur Ctrl+C</code></pre>
<p>Situation 5 : vous devez lancer depuis votre session SSH un export de deux heures, et votre connexion VPN est instable.</p>
<p>Pour chaque situation, écrivez les commandes et justifiez.</p>`,
      correction: `
<p><strong>Situation 1</strong> : un service géré par systemd s'arrête ou se relance <strong>par systemd</strong> :</p>
<pre><code class="lang-bash">journalctl -u tournees-sync -n 50          # comprendre avant d'agir
sudo systemctl restart tournees-sync       # ou stop, si le service doit rester arrêté le temps de l'analyse
systemctl status tournees-sync</code></pre>
<p>Avec <code>kill -9</code>, le processus est tué sans pouvoir terminer ses écritures, et systemd, constatant un arrêt anormal, le relance de lui-même au bout de <code>RestartSec</code> (<code>Restart=on-failure</code>) : on a pris un risque pour rien.</p>
<p><strong>Situation 2</strong> : le processus n'est pas géré par systemd ; on l'arrête proprement, puis par la force seulement s'il ne réagit pas :</p>
<pre><code class="lang-bash">pgrep -af export-tournees        # PID et commande complète
sudo kill 4127                   # SIGTERM (15), signal par défaut : arrêt propre (PID donné en exemple)
pgrep -af export-tournees        # toujours là quelques secondes plus tard ?
sudo kill -9 4127                # SIGKILL, en dernier recours seulement</code></pre>
<p><code>sudo</code> est nécessaire car le processus appartient à un autre compte. Si le processus est en état <code>D</code>, même <code>SIGKILL</code> n'aura d'effet qu'à la fin de l'entrée/sortie attendue.</p>
<p><strong>Situation 3</strong> : on la rend « polie » dès le lancement, ou après coup :</p>
<pre><code class="lang-bash">nice -n 10 tar -czf /var/tmp/www.tar.gz /var/www
renice -n 15 -p 4210             # sur votre propre processus déjà lancé (PID en exemple) : sans sudo
ps -o pid,ni,cmd -p 4210         # vérifier la colonne NI</code></pre>
<p>Augmenter la politesse de ses propres processus ne demande aucun droit ; seul root peut la diminuer (rendre un processus prioritaire).</p>
<p><strong>Situation 4</strong> :</p>
<ul>
  <li><code>sleep 600 &amp;</code> : lancé en arrière-plan ; le shell affiche le numéro de tâche <code>[1]</code> et le PID, et rend l'invite.</li>
  <li><code>tar ...</code> : occupe le premier plan ; <kbd>Ctrl</kbd>+<kbd>Z</kbd> le <strong>suspend</strong> (tâche 2, état <code>Stopped</code>, <code>T</code> dans <code>ps</code>).</li>
  <li><code>jobs</code> : liste les deux tâches, du type :
<pre class="terminal">[1]-  Running                 sleep 600 &amp;
[2]+  Stopped                 tar -czf /var/tmp/www.tar.gz /var/www</pre></li>
  <li><code>bg %2</code> : la compression reprend, <strong>en arrière-plan</strong>.</li>
  <li><code>fg %1</code> : <code>sleep</code> revient au premier plan ; <kbd>Ctrl</kbd>+<kbd>C</kbd> lui envoie <code>SIGINT</code> et l'arrête. La compression continue.</li>
</ul>
<p><strong>Situation 5</strong> : une tâche d'arrière-plan reçoit <code>SIGHUP</code> à la fermeture de la session et s'arrête en général. Deux solutions :</p>
<pre><code class="lang-bash">nohup /usr/local/sbin/export-tournees.sh &amp;    # ignore SIGHUP ; sortie dans nohup.out
# ou, plus confortable : travailler dans tmux, dont la session survit à la déconnexion
tmux</code></pre>
<p>Le format exact de l'affichage de <code>jobs</code> est représentatif ; les PID cités sont des exemples.</p>
<p><strong>Erreurs fréquentes</strong> : <code>kill -9</code> en premier réflexe ; <code>kill</code> sur un service systemd ; confondre <code>%1</code> (numéro de tâche du shell) et <code>1</code> (PID de systemd !) : <code>kill 1</code> enverrait le signal à systemd ; penser que <code>&amp;</code> suffit à survivre à la déconnexion.</p>`
    },
    {
      titre: "Relire un /etc/fstab avant le redémarrage",
      niveau: 2,
      enonce: `
<p>Un collègue a modifié <code>/etc/fstab</code> sur un serveur Debian 13 et veut redémarrer « pour tester ». Vous l'arrêtez et relevez :</p>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ cat /etc/fstab
/dev/mapper/SRV--LNX01--vg-root /               ext4    errors=remount-ro 0       1
UUID=0f3c2b9e-6a1d-4c57-b0e2-7d9a41c85f10 /boot ext4    defaults          0       2
/dev/mapper/SRV--LNX01--vg-swap_1 none          swap    sw                0       0
/dev/sdc1      /mnt/usb-hors-site    ext4    defaults                     0       2
UUID=5f1c8e2a-7d43-4b6e-9a21-3c8e0b6f9b7d /srv/donnees xfs defaults,nofail 0       2
UUID=9d2e4b71-0c5a-4f18-8e3d-61a7c2f0d4e8 /var/lib/tournees-data ext4 default 0   2
/swapfile      none                  swap    sw                           0       2
adm.dupont@SRV-LNX01:~$ sudo blkid /dev/sdb1 /dev/SRV-LNX01-vg/tournees
/dev/sdb1: LABEL="donnees" UUID="5f1c8e2a-7d43-4b6e-9a21-3c8e0b6f9b7d" BLOCK_SIZE="4096" TYPE="ext4" PARTLABEL="donnees" PARTUUID="3b0e6d52-91a4-4f0c-8d7e-0c2a5e9f1b63"
/dev/mapper/SRV--LNX01--vg-tournees: LABEL="tournees" UUID="9d2e4b71-0c5a-4f18-8e3d-61a7c2f0d4e8" BLOCK_SIZE="4096" TYPE="ext4"</pre>
<p>Le disque USB <code>/mnt/usb-hors-site</code> sert à la copie hors site du vendredi et part chaque lundi dans un coffre.</p>
<ol>
  <li>Les trois premières lignes ont été écrites par l'installateur. Sont-elles correctes ? Pourquoi la racine peut-elle être désignée par son chemin <code>/dev/mapper</code> alors qu'on recommande l'UUID pour <code>sdb1</code> ?</li>
  <li>Relevez les erreurs des lignes 4 à 7 et la conséquence de chacune au prochain démarrage.</li>
  <li>Écrivez les lignes corrigées.</li>
  <li>Écrivez la séquence de contrôle à exécuter <strong>avant</strong> tout redémarrage, et dites ce que vous faites si le serveur démarre quand même en mode d'urgence.</li>
</ol>`,
      correction: `
<ol>
  <li>Oui. Le dernier champ vaut 1 pour la racine, 2 pour <code>/boot</code>, 0 pour la swap, comme attendu. Un nom de périphérique comme <code>/dev/sdb1</code> dépend de l'ordre de détection des disques et peut changer ; un volume logique LVM porte au contraire le nom choisi pour son groupe et son volume (<code>SRV-LNX01-vg</code>, <code>root</code>), indépendant de l'ordre de détection.</li>
  <li><strong>Erreurs</strong> :
    <ul>
      <li><strong>Ligne 4</strong> (<code>/dev/sdc1</code>) : nom de périphérique au lieu de l'UUID, et pas de <code>nofail</code>. Le lundi, disque absent : le démarrage s'arrête en <strong>mode d'urgence</strong>, sans réseau ni SSH. Et le jour où le disque est détecté sous un autre nom, la ligne pourrait monter un autre disque (cas réel du cours).</li>
      <li><strong>Ligne 5</strong> : type <code>xfs</code> alors que <code>blkid</code> indique <code>ext4</code>. Le montage échoue ; grâce à <code>nofail</code>, le démarrage continue, mais <code>/srv/donnees</code> n'est pas monté : les applications écrivent alors dans le répertoire vide de la racine, sans que personne le remarque.</li>
      <li><strong>Ligne 6</strong> : <code>default</code> au lieu de <code>defaults</code> (option inconnue), et pas de <code>nofail</code> : le montage échoue et le démarrage s'arrête en mode d'urgence.</li>
      <li><strong>Ligne 7</strong> : la swap ne se vérifie pas ; le dernier champ doit valoir 0.</li>
    </ul>
  </li>
  <li><strong>Lignes corrigées</strong> (l'UUID du disque USB se relève avec <code>sudo blkid -s UUID -o value /dev/sdc1</code> quand il est branché ; celui de l'exemple est fictif) :
<pre><code class="lang-text">UUID=c41a7e03-2d9b-4f6e-8a15-90b3e7d2c6aa /mnt/usb-hors-site ext4 defaults,nofail 0 2
UUID=5f1c8e2a-7d43-4b6e-9a21-3c8e0b6f9b7d /srv/donnees ext4 defaults,nofail 0 2
UUID=9d2e4b71-0c5a-4f18-8e3d-61a7c2f0d4e8 /var/lib/tournees-data ext4 defaults,nofail 0 2
/swapfile none swap sw 0 0</code></pre></li>
  <li><strong>Contrôles avant redémarrage</strong> :
<pre><code class="lang-bash">sudo cp -a /etc/fstab /etc/fstab.2026-11-21.bak   # avant la correction
sudoedit /etc/fstab
sudo systemctl daemon-reload        # systemd régénère ses unités .mount à partir de fstab
sudo findmnt --verify               # syntaxe et cohérence (types, options, périphériques)
sudo mount -a                       # monte ce qui ne l'est pas : aucune erreur ne doit s'afficher
findmnt /srv/donnees ; findmnt /var/lib/tournees-data
swapon --show</code></pre>
  Si <code>mount -a</code> affiche une erreur, le prochain démarrage échouerait aussi : on corrige avant de redémarrer. Si le serveur démarre malgré tout en <strong>mode d'urgence</strong>, il n'est joignable que par la <strong>console</strong> (hyperviseur). Attention : le shell de maintenance de ce mode demande le mot de passe de root, et sur SRV-LNX01 root est verrouillé ; ce shell peut donc refuser de s'ouvrir. Sur une VM, la reprise la plus sûre est le retour à la capture instantanée prise avant la modification ; à défaut, on démarre sur un support de secours (l'image d'installation de Debian propose un mode de dépannage) pour corriger le fichier, la copie <code>.bak</code> permettant de revenir à l'état précédent. C'est une raison de plus pour ne jamais redémarrer sans <code>mount -a</code> réussi.</li>
</ol>
<p>Les UUID de cet exercice sont fictifs et la sortie de <code>blkid</code> est représentative.</p>
<p><strong>Erreurs fréquentes</strong> : redémarrer pour tester au lieu de <code>mount -a</code> ; mettre <code>nofail</code> sur la racine (elle est indispensable, son absence doit arrêter le démarrage) ; recopier un UUID à la main avec une faute ; oublier que <code>nofail</code> masque un montage raté, d'où l'intérêt d'une vérification avec <code>findmnt</code> ou <code>df -h</code> après chaque démarrage.</p>`
    },
    {
      titre: "Étendre le stockage avec LVM et calculer l'espace disponible",
      niveau: 3,
      enonce: `
<p>La racine de SRV-LNX01 est occupée à 92 %. Vous avez ajouté à la VM un disque virtuel de <strong>10 Gio</strong>, détecté en <code>sdc</code>. État actuel :</p>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ sudo vgs
  VG           #PV #LV #SN Attr   VSize   VFree
  SRV-LNX01-vg   1   2   0 wz--n- &lt;19.02g     0
adm.dupont@SRV-LNX01:~$ sudo lvs
  LV     VG           Attr       LSize   Pool Origin Data%  Meta%  Move Log Cpy%Sync Convert
  root   SRV-LNX01-vg -wi-ao----  18.06g
  swap_1 SRV-LNX01-vg -wi-ao---- 976.00m
adm.dupont@SRV-LNX01:~$ sudo vgdisplay SRV-LNX01-vg | grep "PE Size"
  PE Size               4.00 MiB</pre>
<p>Le plan validé est le suivant : ajouter le disque au groupe de volumes, agrandir la racine de 8 Gio à chaud, créer un volume logique <code>tournees</code> de 1 Gio en ext4 monté de façon permanente sur <code>/var/lib/tournees-data</code>.</p>
<ol>
  <li>Écrivez toutes les commandes, dans l'ordre, avec les vérifications.</li>
  <li>LVM découpe l'espace en extents (PE) de 4 Mio et réserve 1 Mio en tête de chaque volume physique pour ses métadonnées. Calculez l'espace libre du groupe (en Mio, puis tel que <code>vgs</code> l'affiche) après l'ajout du disque, après l'extension de la racine, puis après la création du volume <code>tournees</code>.</li>
  <li>Que se passe-t-il si l'on oublie l'option <code>-r</code> de <code>lvextend</code> ? Comment rattraper l'oubli si la racine était en XFS ?</li>
  <li>Un an plus tard, on voudrait <strong>réduire</strong> ce volume <code>tournees</code> s'il était en XFS. Est-ce possible ?</li>
</ol>`,
      correction: `
<p><strong>1. Commandes</strong> :</p>
<pre><code class="lang-bash">lsblk                                              # sdc : 10G, aucune partition, aucun point de montage
sudo pvcreate /dev/sdc                             # disque préparé comme volume physique
sudo vgextend SRV-LNX01-vg /dev/sdc                # ajouté au groupe de volumes
sudo vgs                                           # VFree : &lt;10.00g
sudo lvextend -r -L +8G /dev/SRV-LNX01-vg/root     # +8 Gio au volume ET au système de fichiers
df -h /                                            # la taille de / a augmenté d'environ 8 Go
sudo lvcreate -n tournees -L 1G SRV-LNX01-vg
sudo mkfs.ext4 -L tournees /dev/SRV-LNX01-vg/tournees
sudo mkdir -p /var/lib/tournees-data
sudo blkid -s UUID -o value /dev/SRV-LNX01-vg/tournees   # UUID à recopier dans fstab
sudo cp -a /etc/fstab /etc/fstab.2026-11-21.bak
sudoedit /etc/fstab        # ajouter : UUID=...  /var/lib/tournees-data  ext4  defaults,nofail  0  2
sudo systemctl daemon-reload
sudo findmnt --verify
sudo mount -a
df -h /var/lib/tournees-data
sudo vgs ; sudo lvs</code></pre>
<p>On prend une capture instantanée de la VM avant de commencer. L'identification de <code>sdc</code> se fait par sa <strong>taille</strong> et l'absence de point de montage, jamais par la seule lettre.</p>
<p><strong>2. Calcul de l'espace libre</strong> (vérifié par un calcul en Bash) :</p>
<table>
  <thead><tr><th>Étape</th><th>Calcul</th><th>VFree</th><th>Affichage de vgs</th></tr></thead>
  <tbody>
    <tr><td>Après <code>vgextend</code></td><td>(10 240 − 1) Mio / 4 = 2 559 PE entiers ; 2 559 × 4</td><td>10 236 Mio</td><td><code>&lt;10.00g</code></td></tr>
    <tr><td>Après <code>lvextend +8G</code></td><td>2 559 − 2 048 PE = 511 PE ; 511 × 4</td><td>2 044 Mio</td><td><code>&lt;2.00g</code></td></tr>
    <tr><td>Après <code>lvcreate 1G</code></td><td>511 − 256 PE = 255 PE ; 255 × 4</td><td>1 020 Mio</td><td><code>1020.00m</code></td></tr>
  </tbody>
</table>
<p>Le signe <code>&lt;</code> de <code>vgs</code> signale une valeur légèrement inférieure à celle affichée. Il reste environ 1 Gio libre dans le groupe : c'est une bonne pratique de garder une réserve pour une urgence ou un instantané. Les affichages exacts dépendent de la version de LVM ; le calcul suppose des extents de 4 Mio et 1 Mio de métadonnées, valeurs par défaut.</p>
<p><strong>3. Oubli de <code>-r</code></strong> : le volume logique est agrandi, mais le système de fichiers garde son ancienne taille ; <code>df</code> ne montre aucun espace supplémentaire. On rattrape avec <code>sudo resize2fs /dev/SRV-LNX01-vg/root</code> pour ext4, ou <code>sudo xfs_growfs /</code> pour XFS (qui prend le point de montage).</p>
<p><strong>4. Réduire un XFS</strong> : <strong>impossible</strong>. Il faudrait sauvegarder les données, supprimer et recréer un volume plus petit, puis restaurer. Un ext4 peut être réduit, mais seulement démonté. D'où l'intérêt de dimensionner modestement au départ et d'agrandir au besoin : l'agrandissement est facile et se fait à chaud.</p>
<p><strong>Erreurs fréquentes</strong> : <code>pvcreate</code> sur le mauvais disque ; oublier <code>-r</code> ; écrire <code>-L 8G</code> (taille finale de 8 Gio, donc une <em>réduction</em> de la racine, que LVM signale et qu'il faut refuser) au lieu de <code>-L +8G</code> ; prendre tout l'espace libre (<code>-l +100%FREE</code>) sans garder de réserve ; oublier <code>nofail</code> dans fstab.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Quel processus porte le PID 1 sur SRV-LNX01 ?", choix: ["bash", "systemd", "sshd", "le noyau lui-même"], bonne: 1, explication: "systemd est le premier programme lancé par le noyau ; tous les autres processus en descendent. Le noyau n'est pas un processus de la liste, sshd et bash sont des descendants de systemd." },
      { q: "Quel signal la commande kill 2950 envoie-t-elle par défaut ?", choix: ["SIGTERM (15), une demande d'arrêt propre", "SIGKILL (9), un arrêt forcé", "SIGHUP (1), une relecture de configuration", "SIGSTOP (19), une suspension"], bonne: 0, explication: "Sans option, kill envoie SIGTERM : le processus peut terminer ses écritures et se fermer proprement. SIGKILL (-9) est le dernier recours ; SIGHUP et SIGSTOP doivent être demandés explicitement." },
      { q: "Le service nginx ne répond plus. Un collègue veut le tuer avec kill -9 sur le PID du maître. Que conseillez-vous ?", choix: ["kill -9 sur tous les workers d'abord", "Redémarrer le serveur", "kill -15, puis kill -9 si besoin", "sudo systemctl restart nginx, car un service géré par systemd se pilote avec systemctl"], bonne: 3, explication: "Un service systemd s'arrête et se relance avec systemctl : sinon systemd peut le relancer aussitôt ou le considérer en échec. kill, même avec SIGTERM, contourne systemd ; redémarrer le serveur est disproportionné." },
      { q: "Plusieurs processus sont en état D dans ps. Qu'est-ce que cela indique en général ?", choix: ["Des processus zombies", "Des processus suspendus par Ctrl+Z dans une session restée ouverte, en attente d'une commande fg ou bg", "Des processus en attente ininterruptible d'une entrée/sortie, souvent un stockage qui ne répond plus", "Des processus de priorité basse"], bonne: 2, explication: "D signifie une attente ininterruptible d'entrée/sortie ; nombreux, ils signalent un disque ou un stockage réseau en difficulté. Les zombies sont en Z, les processus suspendus en T, et la priorité apparaît dans la colonne NI." },
      { q: "Qui peut diminuer la valeur de politesse (nice) d'un processus, c'est-à-dire le rendre plus prioritaire ?", choix: ["Tout utilisateur, pour ses propres processus", "Le propriétaire du fichier exécutable", "Seulement root", "Personne : la valeur est fixée au lancement"], bonne: 2, explication: "Un utilisateur peut augmenter la politesse de ses processus (les rendre moins prioritaires), mais seul root peut la diminuer. renice permet de la modifier en cours d'exécution, de -20 (prioritaire) à 19." },
      { q: "SRV-LNX01 a 2 processeurs et uptime affiche une charge de 2.00 sur une minute. Comment l'interprétez-vous ?", choix: ["Les processeurs sont occupés à plein, sans file d'attente", "Le serveur est surchargé d'un facteur 2", "Le serveur est inactif", "Deux utilisateurs sont connectés"], bonne: 0, explication: "La charge se rapporte au nombre de processeurs logiques (nproc) : 2 pour 2 processeurs correspond à une occupation complète. Une charge durable de 6 signifierait des processus qui attendent constamment. Le nombre de sessions est affiché à part (users)." },
      { q: "Dans la sortie de free -h, quelle colonne indique la mémoire réellement disponible pour de nouveaux programmes ?", choix: ["free", "used", "buff/cache", "available"], bonne: 3, explication: "available tient compte du cache que le noyau libère à la demande. free est souvent faible car Linux utilise la mémoire inoccupée comme cache disque ; used et buff/cache décrivent l'usage actuel." },
      { q: "Les pages de l'application mettent dix secondes à s'afficher. top affiche wa à 85 % et un processeur presque inactif. Où cherchez-vous ?", choix: ["Du côté du processeur : il faut en ajouter", "Du côté du stockage : le processeur attend le disque", "Du côté de nginx : il faut le redémarrer", "Du côté de la mémoire : il faut agrandir la swap"], bonne: 1, explication: "wa est le temps d'attente des entrées/sorties : le processeur attend le disque. Ajouter des processeurs, redémarrer nginx ou agrandir la swap ne changerait rien ; on cherche des processus en état D et des erreurs de stockage dans le journal du noyau." },
      { q: "Quelle table de partitions choisir par défaut pour un nouveau disque de données ?", choix: ["GPT", "MBR (dos), plus compatible", "Aucune, on formate toujours le disque entier", "Une table hybride MBR et GPT"], bonne: 0, explication: "GPT n'a pas les limites du MBR (2 Tio, quatre partitions principales) et doit être le choix par défaut, comme vu en m01-c03 ; fdisk (commande g), gdisk et parted savent la créer. Le MBR n'est conservé que pour des cas anciens, le cours partitionne toujours le disque avant de créer le système de fichiers, et aucune table hybride n'est proposée." },
      { q: "Quel système de fichiers ne peut pas être réduit ?", choix: ["ext4", "ext4 démonté", "XFS", "Aucun, tous peuvent être réduits à chaud"], bonne: 2, explication: "XFS ne peut qu'être agrandi (xfs_growfs). ext4 peut être agrandi à chaud et réduit, mais seulement démonté. Aucun des deux ne se réduit à chaud." },
      { q: "Pourquoi utiliser l'UUID plutôt que /dev/sdb1 dans /etc/fstab ?", choix: ["Parce que fstab refuse les noms /dev/sdX", "Parce que le nom /dev/sdb1 peut changer si l'ordre de détection des disques change, pas l'UUID", "Parce que l'UUID rend le montage plus rapide : le noyau n'a plus besoin de parcourir la liste des disques détectés", "Parce que l'UUID chiffre le système de fichiers"], bonne: 1, explication: "Les noms sda, sdb dépendent de l'ordre de détection : l'ajout ou le retrait d'un disque peut les décaler et faire monter le mauvais volume. fstab accepte les noms /dev/sdX, mais c'est une mauvaise pratique ; l'UUID n'accélère ni ne chiffre rien." },
      { q: "Quel est l'effet de l'option nofail sur une ligne de /etc/fstab ?", choix: ["Le volume est monté en lecture seule", "Le volume est vérifié à chaque démarrage", "Le volume n'est jamais démonté", "Si le volume est absent ou illisible, le démarrage continue au lieu de s'arrêter en mode d'urgence"], bonne: 3, explication: "nofail est indispensable pour un disque de données, un disque amovible ou un volume réseau : son absence ne bloque pas le démarrage. La lecture seule s'obtient avec ro, la vérification se règle au dernier champ." },
      { q: "df -h annonce /var plein à 100 %, mais du -sh /var ne trouve que la moitié de cette taille. Quelle est la cause la plus probable ?", choix: ["Les inodes sont épuisés", "du ne compte pas les fichiers cachés, dont le nom commence par un point, alors que df les inclut dans son total", "Un fichier supprimé mais encore ouvert par un processus occupe toujours sa place ; sudo lsof +L1 le révèle", "df compte deux fois les liens physiques"], bonne: 2, explication: "Un fichier supprimé reste sur le disque tant qu'un processus le garde ouvert : df le compte, du ne le voit plus. On redémarre le service concerné ou on vide le fichier avant suppression. Des inodes épuisés se verraient avec df -i ; du compte les fichiers cachés." },
      { q: "Impossible de créer un fichier sur /srv/donnees (« No space left on device »), alors que df -h montre 40 % d'espace libre. Que vérifiez-vous ?", choix: ["Les inodes, avec df -i", "La swap, avec swapon --show", "La charge, avec uptime", "La table de partitions, avec fdisk -l"], bonne: 0, explication: "Des millions de petits fichiers peuvent épuiser les inodes alors qu'il reste de l'espace : df -i le révèle. La swap, la charge et la table de partitions n'expliquent pas ce message." },
      { q: "Après sudo lvextend -L +5G /dev/SRV-LNX01-vg/root, df -h / ne montre aucun espace supplémentaire. Pourquoi ?", choix: ["Il faut redémarrer le serveur", "Le système de fichiers n'a pas été agrandi : il fallait l'option -r, ou lancer resize2fs (ext4) ou xfs_growfs (XFS)", "Le groupe de volumes n'avait pas d'espace libre : lvextend a réservé l'espace, qui n'apparaîtra qu'une fois un disque ajouté au groupe", "df ne voit pas les volumes LVM"], bonne: 1, explication: "lvextend agrandit le volume logique ; le système de fichiers garde sa taille tant qu'on ne l'agrandit pas (-r le fait dans la même commande). Si le groupe n'avait pas d'espace libre, lvextend aurait échoué avec un message ; df affiche bien les volumes LVM, et aucun redémarrage n'est nécessaire." }
    ]
  },
  tp: {
    titre: "Processus, disques, montages et LVM sur SRV-LNX01",
    duree: "3 h",
    objectif: "Observer et piloter les processus, interpréter la charge et la mémoire, puis partitionner et formater le disque sdb, le monter de façon permanente par son UUID, étendre le groupe de volumes LVM avec un nouveau disque et ajouter un fichier d'échange, sans jamais bloquer le démarrage.",
    materiel: [
      "La VM SRV-LNX01 (Debian 13) avec nginx et le service tournees-sync du TP de m03-c04",
      "Le disque sdb de 5 Go ajouté à la VM en m03-c01 (vierge)",
      "La possibilité d'ajouter un troisième disque virtuel de 10 Go à la VM",
      "Une capture instantanée prise juste avant l'étape 5, ainsi qu'un accès à la console de l'hyperviseur (indispensable en cas de démarrage en mode d'urgence)"
    ],
    etapes: [
      { titre: "Observer les processus", html: `
<pre><code class="lang-bash">ps
ps aux | head -n 5
ps -ef | head -n 5
pstree -p | head -n 20
pgrep -a nginx
ps -o pid,ppid,user,%cpu,%mem,stat,cmd -C nginx
ps aux --sort=-%mem | head -n 6
ls /proc/1
sudo cat /proc/1/status | head -n 10</code></pre>
<p>Notez le PID de votre shell (sortie de <code>ps</code>), remontez sa lignée avec <code>pstree -p</code> jusqu'à <code>systemd(1)</code>, et vérifiez que les workers de nginx tournent sous <code>www-data</code>. Les pipes vers <code>head</code> sont expliqués en m04-c01.</p>` },
      { titre: "Suivre le système en temps réel avec top et htop", html: `
<pre><code class="lang-bash">top</code></pre>
<p>Dans <code>top</code> : <kbd>P</kbd> (tri par processeur), <kbd>M</kbd> (tri par mémoire), <kbd>1</kbd> (détail par cœur), puis <kbd>q</kbd>. Relevez la charge, le nombre de tâches et la valeur de <code>wa</code>. Installez ensuite <code>htop</code> et essayez la vue arborescente et la recherche :</p>
<pre><code class="lang-bash">sudo apt install htop
htop          # F5 : arbre ; F3 : recherche de tournees ; q : quitter</code></pre>` },
      { titre: "Charger le processeur, gérer les tâches et les priorités", html: `
<pre><code class="lang-bash">uptime ; nproc
yes &gt; /dev/null &amp;
yes &gt; /dev/null &amp;
jobs
top -b -n 1 | head -n 12
renice -n 15 -p $(pgrep -n yes)
ps -o pid,ni,%cpu,cmd -C yes
sleep 60 ; uptime</code></pre>
<p>Deux processus <code>yes</code> occupent les deux processeurs : <code>us</code> approche 100 % et, après une minute, la charge approche 2. La colonne <code>NI</code> du dernier lancé vaut 15. La substitution <code>$(...)</code> est expliquée en m04-c01 ; à défaut, relevez le PID avec <code>pgrep yes</code> et tapez-le. Arrêtez ensuite les tâches proprement, puis entraînez-vous à <code>fg</code>, <kbd>Ctrl</kbd>+<kbd>Z</kbd> et <code>bg</code> :</p>
<pre><code class="lang-bash">kill %1 %2
jobs
sleep 300
# Ctrl+Z
jobs
bg %1
fg %1
# Ctrl+C</code></pre>` },
      { titre: "Vérifier la relance automatique d'un service par systemd", html: `
<pre><code class="lang-bash">systemctl status tournees-sync
pgrep -af tournees-sync
sudo kill -9 2950          # remplacez 2950 par le PID affiché
sleep 20
systemctl status tournees-sync
journalctl -u tournees-sync -n 10</code></pre>
<p>Le journal montre l'arrêt par le signal <code>KILL</code>, puis la relance par systemd au bout de <code>RestartSec</code> : le PID a changé. C'est la démonstration qu'un service géré par systemd ne s'arrête pas avec <code>kill</code> : pour l'arrêter réellement, on utilise <code>sudo systemctl stop tournees-sync</code>. Terminez par <code>free -h</code> et notez la valeur de <code>available</code>.</p>` },
      { titre: "Prendre une capture puis identifier les disques", html: `
<p><strong>Prenez maintenant une capture instantanée de la VM</strong> : les étapes suivantes modifient le partitionnement et <code>/etc/fstab</code>.</p>
<pre><code class="lang-bash">lsblk
lsblk -f
sudo blkid
sudo fdisk -l /dev/sdb</code></pre>
<p>Identifiez <code>sdb</code> par sa taille (5G), l'absence de partition et l'absence de point de montage. Vérifiez sur la sortie de <code>lsblk</code> que la racine est bien le volume <code>SRV--LNX01--vg-root</code> sur <code>sda5</code> (ou une autre partition de <code>sda</code> selon votre installation).</p>` },
      { titre: "Partitionner sdb en GPT et créer un système ext4", html: `
<p>Lancez <code>sudo fdisk /dev/sdb</code> et tapez :</p>
<pre><code class="lang-text">g        nouvelle table GPT
n        nouvelle partition : Entrée trois fois (numéro 1, premier et dernier secteur proposés)
p        vérifier : une partition sdb1 d'environ 5 G
w        écrire et quitter</code></pre>
<pre><code class="lang-bash">lsblk /dev/sdb
sudo mkfs.ext4 -L donnees /dev/sdb1
sudo blkid /dev/sdb1</code></pre>
<p>Relevez l'UUID affiché. Variante non interactive à connaître (ne pas l'exécuter si vous avez déjà partitionné) : <code>sudo parted --script /dev/sdb mklabel gpt mkpart donnees ext4 0% 100%</code>.</p>` },
      { titre: "Monter sdb1 à la main puis de façon permanente", html: `
<pre><code class="lang-bash">sudo mkdir -p /srv/donnees
sudo mount /dev/sdb1 /srv/donnees
findmnt /srv/donnees
cd /srv/donnees
sudo umount /srv/donnees          # échec : target is busy
sudo fuser -vm /srv/donnees       # votre propre shell utilise le point de montage
cd
sudo umount /srv/donnees</code></pre>
<p>Puis le montage permanent (installez <code>psmisc</code> si <code>fuser</code> est absent) :</p>
<pre><code class="lang-bash">sudo cp -a /etc/fstab /etc/fstab.2026-11-21.bak
sudo blkid -s UUID -o value /dev/sdb1
sudoedit /etc/fstab               # ajouter : UUID=&lt;uuid relevé&gt;  /srv/donnees  ext4  defaults,nofail  0  2
sudo systemctl daemon-reload
sudo findmnt --verify
sudo mount -a
df -h /srv/donnees</code></pre>
<p><code>mount -a</code> ne doit afficher aucune erreur. Redémarrez ensuite le serveur et vérifiez avec <code>findmnt /srv/donnees</code> que le montage est revenu seul.</p>` },
      { titre: "Analyser l'occupation des disques", html: `
<pre><code class="lang-bash">df -h
df -i
sudo du -sh /var/log /var/cache /var/lib
sudo du -h --max-depth=1 /var | sort -h
sudo du -xh / --max-depth=2 2&gt;/dev/null | sort -h | tail -n 15
journalctl --disk-usage</code></pre>
<p>Relevez le système de fichiers le plus rempli, le répertoire le plus volumineux de <code>/var</code>, et vérifiez que <code>/tmp</code> apparaît bien en <code>tmpfs</code> dans <code>df -h</code>. Expliquez pourquoi <code>Used</code> et <code>Avail</code> de <code>/srv/donnees</code> ne totalisent pas <code>Size</code> (réserve de 5 % pour root en ext4).</p>` },
      { titre: "Ajouter un disque au groupe de volumes LVM", html: `
<p>Arrêtez la VM (<code>sudo poweroff</code>), ajoutez un disque virtuel de <strong>10 Go</strong>, redémarrez. Puis :</p>
<pre><code class="lang-bash">lsblk                                          # repérer sdc (10G, vierge)
sudo pvs ; sudo vgs ; sudo lvs
sudo pvcreate /dev/sdc
sudo vgextend SRV-LNX01-vg /dev/sdc
sudo vgs
df -h /
sudo lvextend -r -L +2G /dev/SRV-LNX01-vg/root
df -h /
sudo lvcreate -n tournees -L 1G SRV-LNX01-vg
sudo mkfs.ext4 -L tournees /dev/SRV-LNX01-vg/tournees
sudo mkdir -p /var/lib/tournees-data
sudo blkid -s UUID -o value /dev/SRV-LNX01-vg/tournees
sudoedit /etc/fstab        # ajouter : UUID=&lt;uuid&gt;  /var/lib/tournees-data  ext4  defaults,nofail  0  2
sudo systemctl daemon-reload
sudo findmnt --verify
sudo mount -a
sudo vgs ; sudo lvs
df -h / /var/lib/tournees-data</code></pre>
<p>Avant le <code>lvextend</code>, calculez la valeur attendue de <code>VFree</code> après chaque opération (extents de 4 Mio, 1 Mio réservé aux métadonnées en tête du disque, comme dans l'exercice 5) et comparez avec <code>vgs</code>. La racine doit avoir grandi d'environ 2 Go sans interruption de service : vérifiez que <code>curl http://localhost</code> répond pendant l'opération.</p>` },
      { titre: "Ajouter un fichier d'échange et valider par un redémarrage", html: `
<pre><code class="lang-bash">swapon --show
cat /proc/sys/vm/swappiness
sudo fallocate -l 1G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
swapon --show
free -h
sudoedit /etc/fstab        # ajouter : /swapfile  none  swap  sw  0  0
sudo findmnt --verify
sudo reboot</code></pre>
<p>Après le redémarrage, vérifiez en une fois :</p>
<pre><code class="lang-bash">findmnt /srv/donnees ; findmnt /var/lib/tournees-data
swapon --show
systemctl --failed</code></pre>
<p>Les deux montages et les deux espaces d'échange (<code>swap_1</code> et <code>/swapfile</code>) doivent être présents, et aucune unité ne doit être en échec. Si le serveur démarre en mode d'urgence, revenez à la capture instantanée de l'étape 5 : root étant verrouillé, le shell de maintenance de ce mode, qui demande le mot de passe de root, peut refuser de s'ouvrir sur la console.</p>` }
    ],
    verification: [
      "pstree -p montre la lignée du shell jusqu'à systemd(1), et les workers nginx tournent sous www-data",
      "Avec deux processus yes, la charge approche 2 et la colonne NI du processus renicé vaut 15",
      "Après kill -9, tournees-sync est relancé par systemd avec un nouveau PID, visible dans journalctl -u tournees-sync",
      "lsblk montre sdb1 en ext4 (étiquette donnees) monté sur /srv/donnees, déclaré dans /etc/fstab par son UUID avec nofail",
      "sudo vgs montre 2 volumes physiques et environ 7 Go libres ; df -h / montre une racine agrandie d'environ 2 Go",
      "/var/lib/tournees-data est monté depuis le volume logique tournees après redémarrage",
      "swapon --show liste swap_1 et /swapfile (droits 600) après redémarrage, et systemctl --failed ne liste aucune unité"
    ],
    pourAllerPlusLoin: `
<p>Installez <code>xfsprogs</code>, créez un volume logique <code>essai-xfs</code> de 500 Mio formaté en XFS, montez-le, agrandissez-le de 200 Mio avec <code>lvextend -r</code> et vérifiez avec <code>df -h</code> ; essayez ensuite de le réduire avec <code>lvreduce -r -L -100M</code> et lisez le refus. Supprimez-le enfin avec <code>umount</code> puis <code>lvremove</code>. Vous pouvez aussi provoquer un fichier supprimé mais encore ouvert : lancez <code>tail -f</code> sur un gros fichier de <code>/srv/donnees</code> dans une session, supprimez le fichier dans une autre, et observez <code>df -h</code> et <code>sudo lsof +L1</code> avant et après l'arrêt de <code>tail</code>.</p>`
  }
});

COURSE.registerExos({
  id: "m09-c06",
  exercices: [
    {
      titre: "Ports, protocoles et outils",
      niveau: 1,
      enonce: `
<p>Un pare-feu interne va être installé entre le VLAN UTILISATEURS et le VLAN SERVEURS. Pour chaque flux, indiquez le protocole de transport et le port à autoriser, et citez un outil qui permet de vérifier que le service répond.</p>
<ol>
  <li>Les postes synchronisent leur heure sur SRV-DC01 et SRV-DC02.</li>
  <li>Les postes ouvrent le partage <code>&#92;&#92;srv-fic01&#92;Compta</code>.</li>
  <li>SRV-FIC01, serveur d'impression, envoie les travaux à l'imprimante IMP-SIE-EXPL01 en mode RAW.</li>
  <li>Un poste Linux interroge une imprimante récente en IPP.</li>
  <li>L'hyperviseur SRV-HV01 monte en NFSv4 l'export de SRV-SAV01.</li>
  <li>SRV-DC01 et SRV-DC02 se répliquent leurs baux DHCP dans le cadre du basculement.</li>
</ol>
<p>Pourquoi un export NFSv3 serait-il plus difficile à autoriser sur ce pare-feu qu'un export NFSv4 ?</p>`,
      correction: `
<table>
  <thead><tr><th>Flux</th><th>Transport et port</th><th>Vérification</th></tr></thead>
  <tbody>
    <tr><td>1. NTP</td><td>UDP 123</td><td><code>w32tm /query /source</code> et <code>w32tm /stripchart /computer:srv-dc01.ad.durand-transports.example /samples:5 /dataonly</code></td></tr>
    <tr><td>2. SMB</td><td>TCP 445</td><td><code>Test-NetConnection -ComputerName srv-fic01 -Port 445</code></td></tr>
    <tr><td>3. RAW (JetDirect)</td><td>TCP 9100</td><td><code>Test-NetConnection 10.10.20.101 -Port 9100</code> depuis le serveur</td></tr>
    <tr><td>4. IPP</td><td>TCP 631</td><td><code>lpstat -p</code> après ajout dans CUPS</td></tr>
    <tr><td>5. NFSv4</td><td>TCP 2049</td><td><code>findmnt</code> sur le point de montage (version négociée <code>vers=4.2</code>)</td></tr>
    <tr><td>6. Basculement DHCP</td><td>TCP 647</td><td><code>Get-DhcpServerv4Failover</code></td></tr>
  </tbody>
</table>
<p>Les ports NetBIOS 137 à 139 ne sont plus nécessaires à SMB, qui fonctionne directement sur TCP 445. <strong>NFSv3</strong> s'appuie sur plusieurs services annexes : <code>rpcbind</code> sur le port 111, <code>mountd</code> et la gestion des verrous sur des <strong>ports variables</strong>, qu'on ne peut pas décrire par une règle fixe. NFSv4 se contente du seul port TCP 2049, d'où la recommandation de l'utiliser.</p>`
    },
    {
      titre: "Construire et vérifier la hiérarchie de temps",
      niveau: 2,
      enonce: `
<p>Le responsable informatique vous demande de mettre au propre la synchronisation de l'heure de Transports Durand. SRV-DC01 détient le rôle d'émulateur PDC ; le pare-feu n'autorisera l'UDP 123 sortant que depuis cette machine.</p>
<ol>
  <li>Écrivez les commandes à exécuter sur SRV-DC01 pour qu'il se synchronise sur trois serveurs du pool NTP français. Que configurez-vous sur SRV-DC02 et sur les postes ?</li>
  <li>Vous lancez <code>w32tm /query /source</code> sur plusieurs machines (console administrateur). Interprétez chaque résultat et dites s'il faut agir :
    <ul>
      <li>PC-SIE-012 : <code>srv-dc02.ad.durand-transports.example</code></li>
      <li>SRV-DC01 : <code>VM IC Time Synchronization Provider</code></li>
      <li>PC-GRE-007 : <code>Local CMOS Clock</code></li>
      <li>SRV-DC01, après votre correction : <code>0.fr.pool.ntp.org,0x8</code></li>
    </ul>
  </li>
  <li>SRV-SUP01 (Debian 13) utilise <code>systemd-timesyncd</code>. Écrivez la modification de configuration et les commandes de vérification.</li>
  <li>Écrivez la configuration de RT-GRE-01 (fuseau horaire de Paris avec l'heure d'été, deux serveurs NTP) et les commandes de vérification.</li>
  <li>Un technicien propose de faire pointer tous les postes directement sur <code>fr.pool.ntp.org</code>, « c'est plus simple ». Que lui répondez-vous ?</li>
</ol>`,
      correction: `
<ol>
  <li>Sur SRV-DC01, dans une console administrateur :
<pre><code class="lang-cmd">w32tm /config /manualpeerlist:"0.fr.pool.ntp.org,0x8 1.fr.pool.ntp.org,0x8 2.fr.pool.ntp.org,0x8" /syncfromflags:manual /reliable:yes /update
net stop w32time
net start w32time
w32tm /resync
w32tm /query /source</code></pre>
  <code>0x8</code> demande le mode client NTP standard ; <code>/reliable:yes</code> déclare SRV-DC01 source de temps fiable du domaine. Sur SRV-DC02 et les postes : <strong>rien</strong>. Ils suivent la hiérarchie du domaine (mode <code>NT5DS</code>) : les membres suivent un contrôleur de domaine, les contrôleurs suivent l'émulateur PDC.</li>
  <li>
    <ul>
      <li>PC-SIE-012 suit SRV-DC02 : <strong>normal</strong>, un membre suit un contrôleur de domaine.</li>
      <li>SRV-DC01 prend l'heure de l'<strong>hyperviseur</strong> : si l'horloge de l'hôte est fausse, elle contamine tout le domaine. <strong>À corriger</strong> : l'émulateur PDC doit utiliser NTP, en désactivant pour lui la synchronisation par les services d'intégration selon les recommandations de l'éditeur de l'hyperviseur.</li>
      <li>PC-GRE-007 ne se synchronise sur <strong>rien</strong> : son horloge dérive librement, et au-delà de cinq minutes d'écart Kerberos refusera l'ouverture de session. <strong>À corriger</strong> : vérifier que le poste est bien joint au domaine, que le service W32Time fonctionne et qu'il joint un contrôleur de domaine en UDP 123 à travers la liaison inter-sites.</li>
      <li>Après correction, SRV-DC01 suit bien le pool NTP : <strong>conforme</strong>. On le confirme avec <code>w32tm /query /status</code>.</li>
    </ul>
  </li>
  <li>Dans <code>/etc/systemd/timesyncd.conf</code>, section <code>[Time]</code>, la ligne <code>NTP=10.10.10.10 10.10.10.11</code>, puis :
<pre><code class="lang-bash">sudo systemctl restart systemd-timesyncd
timedatectl
timedatectl timesync-status</code></pre>
  <code>timedatectl</code> doit afficher <code>System clock synchronized: yes</code> et <code>timesync-status</code> le serveur utilisé, l'écart et l'intervalle d'interrogation.</li>
  <li>
<pre><code class="lang-cisco">RT-GRE-01(config)# clock timezone CET 1 0
RT-GRE-01(config)# clock summer-time CEST recurring last Sun Mar 2:00 last Sun Oct 3:00
RT-GRE-01(config)# ntp server 10.10.10.10
RT-GRE-01(config)# ntp server 10.10.10.11
RT-GRE-01(config)# end
RT-GRE-01# show ntp status
RT-GRE-01# show ntp associations
RT-GRE-01# copy running-config startup-config</code></pre>
  Un routeur à l'heure, c'est la condition pour que ses messages syslog se rangent correctement à côté de ceux des serveurs.</li>
  <li>Non. Dans un domaine, les postes doivent suivre la hiérarchie du domaine : c'est elle qui garantit que tous les postes ont la même heure que les contrôleurs de domaine, condition de Kerberos. Et le pare-feu n'autorise l'UDP 123 sortant que pour l'émulateur PDC : <strong>une source interne</strong> se synchronise sur l'extérieur, tout le reste la suit.</li>
</ol>`
    },
    {
      titre: "Calculer des accès effectifs sur un partage",
      niveau: 2,
      enonce: `
<p>Sur SRV-FIC01, le partage <code>Compta</code> pointe vers <code>D:&#92;Partages&#92;Compta</code>. Ses autorisations sont les suivantes :</p>
<table>
  <thead><tr><th>Niveau</th><th>Compte ou groupe</th><th>Autorisation</th></tr></thead>
  <tbody>
    <tr><td>Partage</td><td>Utilisateurs du domaine</td><td>Modifier</td></tr>
    <tr><td>Partage</td><td>Admins du domaine</td><td>Contrôle total</td></tr>
    <tr><td>NTFS</td><td>Groupe Comptabilité</td><td>Modification</td></tr>
    <tr><td>NTFS</td><td>Groupe Direction</td><td>Lecture et exécution</td></tr>
    <tr><td>NTFS</td><td>Admins du domaine</td><td>Contrôle total</td></tr>
  </tbody>
</table>
<p>Julien Martin (<code>j.martin</code>) est membre du groupe Comptabilité ; Lucas Petit (<code>l.petit</code>) du groupe Commercial ; la directrice est membre du groupe Direction. Le compte <code>adm.dupont</code> est membre des Admins du domaine.</p>
<ol>
  <li>Donnez l'accès effectif de chacun des quatre comptes en passant par le partage.</li>
  <li>Le partage a été créé avec <code>-FolderEnumerationMode AccessBased</code>. Qu'est-ce que cela change pour Lucas Petit, qui parcourt <code>&#92;&#92;srv-fic01</code> ?</li>
  <li>Écrivez la commande qui crée ce partage avec l'énumération basée sur l'accès et le chiffrement SMB 3, puis celle qui en affiche les autorisations.</li>
  <li>Julien Martin monte le partage depuis un poste Linux du bureau d'études. Écrivez la commande, et dites comment rendre ce montage permanent sans exposer son mot de passe.</li>
  <li>Pourquoi recommande-t-on des autorisations de partage larges et des droits NTFS fins, plutôt que l'inverse ?</li>
</ol>`,
      correction: `
<ol>
  <li>Le droit effectif est <strong>le plus restrictif</strong> des deux contrôles :
    <ul>
      <li><code>j.martin</code> : partage Modifier, NTFS Modification : <strong>Modification</strong>.</li>
      <li><code>l.petit</code> : partage Modifier, aucun droit NTFS (il n'est ni dans Comptabilité ni dans Direction) : <strong>aucun accès</strong>.</li>
      <li>La directrice : partage Modifier, NTFS Lecture et exécution : <strong>lecture seule</strong>.</li>
      <li><code>adm.dupont</code> : Contrôle total des deux côtés : <strong>Contrôle total</strong>. Ce compte d'administration ne doit servir qu'aux tâches d'administration, jamais au travail quotidien.</li>
    </ul>
  </li>
  <li>Avec l'énumération basée sur l'accès, Lucas Petit ne <strong>voit pas</strong> les dossiers auxquels ses droits NTFS ne lui donnent pas accès. Sans elle, il les verrait et recevrait « Accès refusé » en les ouvrant.</li>
  <li>
<pre><code class="lang-powershell">New-Item -Path "D:&#92;Partages&#92;Compta" -ItemType Directory
New-SmbShare -Name "Compta" -Path "D:&#92;Partages&#92;Compta" -ChangeAccess "DURAND&#92;Utilisateurs du domaine" -FullAccess "DURAND&#92;Admins du domaine" -FolderEnumerationMode AccessBased -EncryptData $true
Get-SmbShare -Name "Compta" | Get-SmbShareAccess</code></pre>
  Les droits NTFS du dossier se règlent ensuite séparément (m02-c02).</li>
  <li>
<pre><code class="lang-bash">sudo apt install cifs-utils
sudo mkdir -p /mnt/compta
sudo mount -t cifs //srv-fic01.ad.durand-transports.example/Compta /mnt/compta -o username=j.martin,domain=DURAND,vers=3.1.1</code></pre>
  Le mot de passe est demandé de manière interactive. Pour un montage permanent, les identifiants vont dans un fichier lisible par root seul, désigné par l'option <code>credentials=</code> de la ligne de <code>/etc/fstab</code> ; jamais de mot de passe en clair dans <code>/etc/fstab</code>.</li>
  <li>Le contrôle fin se fait en un seul endroit, les droits NTFS, qui s'appliquent <strong>aussi</strong> aux accès locaux et ne dépendent pas du chemin d'accès. Des autorisations de partage restrictives créeraient un second niveau à tenir à jour, source d'accès refusés difficiles à comprendre.</li>
</ol>`
    },
    {
      titre: "Auditer un fichier /etc/exports",
      niveau: 2,
      enonce: `
<p>Sur SRV-SAV01, un administrateur pressé a écrit :</p>
<pre><code class="lang-text"># /etc/exports
/srv/nfs/sauvegardes-vm   10.10.99.10 (rw,sync,no_subtree_check)   10.10.10.40(rw,sync,no_subtree_check,no_root_squash)
/srv/nfs/archives         10.10.0.0/16(rw,sync,no_subtree_check)</code></pre>
<p>Le besoin réel : l'hyperviseur SRV-HV01 (10.10.99.10) écrit les sauvegardes de ses machines virtuelles ; le serveur de supervision SRV-SUP01 (10.10.10.40) ne fait que contrôler leur présence ; seul SRV-LNX01 (10.10.10.30) doit pouvoir lire les archives.</p>
<ol>
  <li>Décrivez l'accès réellement accordé par chaque ligne et chaque client, et les risques.</li>
  <li>Réécrivez le fichier.</li>
  <li>Donnez les commandes qui appliquent la nouvelle configuration et affichent les options effectives. Quelle option, absente du fichier, doit apparaître pour chaque client ?</li>
  <li>Écrivez sur SRV-SUP01 la commande de montage de l'export de sauvegarde et la ligne de <code>/etc/fstab</code> qui le rendrait permanent. Quelle commande vérifie la version de NFS négociée ?</li>
  <li>Sur SRV-SUP01, <code>showmount -e srv-sav01</code> échoue alors que le montage fonctionne. Est-ce grave ?</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li><code>10.10.99.10 (rw,...)</code> : à cause de l'<strong>espace</strong>, SRV-HV01 reçoit les options par défaut (lecture seule), et <strong>tout le monde</strong> reçoit <code>rw</code> sur les sauvegardes. N'importe quelle machine du réseau peut modifier ou effacer les sauvegardes, et l'hyperviseur ne peut plus en déposer : le contraire du besoin.</li>
      <li><code>10.10.10.40(rw,...,no_root_squash)</code> : SRV-SUP01 peut écrire, alors qu'il ne fait que lire, et son compte root garde les droits de root sur le partage. Une compromission du serveur de supervision suffirait à détruire les sauvegardes.</li>
      <li><code>/srv/nfs/archives 10.10.0.0/16(rw,...)</code> : tout le siège, postes compris, peut lire et écrire les archives, alors qu'un seul serveur doit les lire.</li>
    </ul>
  En mode <code>sec=sys</code>, NFS fait confiance au client pour l'identité : la liste des clients et leurs options sont la principale protection.</li>
  <li>
<pre><code class="lang-text"># /etc/exports sur SRV-SAV01
/srv/nfs/sauvegardes-vm   10.10.99.10(rw,sync,no_subtree_check)   10.10.10.40(ro,sync,no_subtree_check)
/srv/nfs/archives         10.10.10.30(ro,sync,no_subtree_check)</code></pre></li>
  <li>
<pre><code class="lang-bash">sudo exportfs -ra
sudo exportfs -v</code></pre>
  <code>exportfs -v</code> doit faire apparaître <strong><code>root_squash</code></strong> pour chaque client : actif par défaut, il transforme le root du client en utilisateur anonyme <code>nobody</code> sur le partage. Si l'hyperviseur exigeait <code>no_root_squash</code>, on ne l'accorderait qu'à lui seul.</li>
  <li>
<pre><code class="lang-bash">sudo apt install nfs-common
sudo mkdir -p /mnt/sauvegardes-vm
sudo mount -t nfs4 srv-sav01.ad.durand-transports.example:/srv/nfs/sauvegardes-vm /mnt/sauvegardes-vm
findmnt /mnt/sauvegardes-vm</code></pre>
  Ligne de <code>/etc/fstab</code> : <code>srv-sav01.ad.durand-transports.example:/srv/nfs/sauvegardes-vm /mnt/sauvegardes-vm nfs4 defaults,_netdev 0 0</code>. L'option <code>_netdev</code> fait attendre le réseau avant le montage. <code>findmnt</code> affiche les options du montage, dont la version négociée (<code>vers=4.2</code>).</li>
  <li>Non : <code>showmount</code> interroge les services de NFSv3 et a besoin de <code>rpcbind</code> côté serveur. Un serveur qui ne sert que NFSv4, ou un pare-feu qui ne laisse passer que le port 2049, le fait échouer sans que le montage NFSv4 soit concerné.</li>
</ol>`
    },
    {
      titre: "Six tickets sur l'heure, les partages et l'impression",
      niveau: 3,
      enonce: `
<p>Pour chaque ticket, donnez la cause la plus probable, la vérification et la correction, en écartant toute solution qui affaiblirait la sécurité.</p>
<ol>
  <li>Lundi matin, les utilisateurs du siège ne peuvent plus ouvrir de session ; l'hyperviseur a redémarré pendant le week-end après une coupure électrique. Sur SRV-DC01, l'horloge a sept minutes d'avance.</li>
  <li>Depuis la migration des postes de l'Exploitation vers Windows 11 24H2, le vieux NAS d'archives n'est plus accessible ; son partage était « ouvert à tous », sans identifiants. Un collègue propose <code>Set-SmbClientConfiguration -EnableInsecureGuestLogons $true</code> sur tous les postes.</li>
  <li>Le copieur de la Comptabilité ne dépose plus les numérisations dans le dossier partagé ; sa page de configuration indique « SMB : v1 ».</li>
  <li>Toute l'Exploitation se plaint : plus rien ne sort de IMP-SIE-EXPL01, alors que l'imprimante est allumée et répond au ping.</li>
  <li>Une nouvelle recrue ne peut pas ajouter l'imprimante partagée : Windows lui demande des identifiants d'administrateur pour installer le pilote. Un collègue lui a déjà donné le mot de passe administrateur local « pour dépanner ».</li>
  <li>Un audit relève que le service Spouleur d'impression est démarré sur SRV-DC01 et SRV-DC02.</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Heure transmise par l'hyperviseur.</strong> L'hôte, dont la pile est usée, a démarré avec une heure fausse et l'a transmise à SRV-DC01 par les services d'intégration ; les postes ont suivi à des rythmes différents et l'écart a dépassé les cinq minutes de Kerberos. Vérification : <code>w32tm /query /status</code> et <code>w32tm /query /source</code> sur SRV-DC01 indiquent « VM IC Time Synchronization Provider ». Correction : remettre l'hôte à l'heure (et changer sa pile), faire ignorer l'hyperviseur par l'émulateur PDC, vérifier sa source NTP externe, puis <code>w32tm /resync</code>.</li>
  <li><strong>Connexions invité refusées par défaut.</strong> Windows 11 24H2 refuse les accès invité sur les éditions Professionnel et Entreprise. La proposition du collègue réactiverait une faiblesse sur tout le parc : à refuser. Vérification : le message d'erreur à la connexion, et l'absence d'identifiants dans la configuration du NAS. Correction : créer sur le NAS un compte dédié avec un mot de passe robuste, exiger l'authentification et la signature, mettre à jour son micrologiciel, et planifier son remplacement s'il ne sait pas signer.</li>
  <li><strong>SMB 1.</strong> Le copieur ne parle que SMB 1, obsolète, exploité par WannaCry et absent par défaut des systèmes récents. Correction : mettre à jour le micrologiciel pour qu'il gère SMB 3 et lui attribuer un compte de service dédié ; s'il n'en est pas capable, le remplacer. On ne réactive jamais SMB 1 sur le serveur. Vérification : <code>Get-SmbServerConfiguration | Select-Object EnableSMB1Protocol, RequireSecuritySignature, EncryptData</code> sur le serveur, puis <code>Get-SmbSession</code> pour voir le dialecte négocié par le copieur une fois mis à jour.</li>
  <li><strong>File bloquée ou port d'impression injoignable.</strong> Méthode du cours : depuis le serveur, <code>Test-NetConnection 10.10.20.101 -Port 9100</code> (le ping ne prouve pas que le port RAW répond, ni que l'adresse est la bonne après un remplacement) ; puis la console de gestion de l'impression : un travail en erreur en tête de file bloque tous les suivants, on le supprime. En dernier recours, <code>Restart-Service Spooler</code> ; si des travaux corrompus l'empêchent, arrêter le service, vider <code>C:&#92;Windows&#92;System32&#92;spool&#92;PRINTERS</code> et le redémarrer. Le problème touchant tout le service, il est côté serveur ou imprimante, pas côté poste.</li>
  <li><strong>Comportement voulu depuis PrintNightmare</strong> : seuls les administrateurs installent un pilote d'imprimante. Correction : préinstaller les pilotes et déployer les imprimantes par stratégie de groupe (m10-c05). Le mot de passe divulgué est une faute grave : il faut le <strong>changer immédiatement</strong> sur toutes les machines où il est utilisé.</li>
  <li><strong>Spouleur inutile sur des contrôleurs de domaine</strong>, cible privilégiée des attaques de la famille PrintNightmare. Correction sur chacun :
<pre><code class="lang-powershell">Stop-Service -Name Spooler
Set-Service -Name Spooler -StartupType Disabled
Get-Service -Name Spooler | Select-Object Name, Status, StartType</code></pre>
  L'impression reste assurée par SRV-FIC01, seul serveur d'impression.</li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Quel écart d'horloge maximal Kerberos tolère-t-il par défaut entre un client et un contrôleur de domaine ?", choix: ["30 secondes", "1 heure", "24 heures", "5 minutes"], bonne: 3, explication: "Au-delà de cinq minutes, l'authentification Kerberos échoue : plus d'ouverture de session ni d'accès aux partages. D'où l'importance d'une hiérarchie de temps fiable." },
      { q: "Sur quel port et quel protocole de transport NTP fonctionne-t-il ?", choix: ["TCP 123", "UDP 123", "UDP 161", "TCP 445"], bonne: 1, explication: "NTP utilise UDP 123. UDP 161 est le port de SNMP et TCP 445 celui de SMB." },
      { q: "Dans un domaine Windows, quelle machine doit être configurée vers une source de temps externe ?", choix: ["L'émulateur PDC du domaine racine de la forêt", "Tous les contrôleurs de domaine, chacun de son côté", "Chaque poste du domaine, directement vers le pool NTP", "Le serveur DHCP, qui distribue l'option 42"], bonne: 0, explication: "Seul l'émulateur PDC se synchronise sur l'extérieur ; les autres contrôleurs le suivent et les membres suivent un contrôleur de domaine, sans aucune configuration." },
      { q: "Sur un poste du domaine, w32tm /query /source affiche « Local CMOS Clock ». Qu'en concluez-vous ?", choix: ["Le poste suit correctement la hiérarchie du domaine", "Le poste utilise l'heure de l'hyperviseur", "Le poste ne se synchronise sur aucune source", "Le poste est l'émulateur PDC"], bonne: 2, explication: "Local CMOS Clock ou Free-running System Clock trahissent une machine qui ne se synchronise sur rien : son horloge dérive. Un poste correct affiche le nom d'un contrôleur de domaine." },
      { q: "Sur un serveur Debian avec chrony, quelle commande affiche les sources de temps et leur strate ?", choix: ["timedatectl set-ntp true", "chronyc sources -v", "w32tm /query /source", "ntpq -c rv"], bonne: 1, explication: "chronyc sources -v liste les sources, leur strate et l'écart mesuré ; chronyc tracking donne l'état de la synchronisation. w32tm est l'outil de Windows." },
      { q: "Pourquoi SMB 1 ne doit-il plus exister sur aucune machine ?", choix: ["Il est plus lent que NFS sur les réseaux d'entreprise", "Il n'utilise pas le port 445, filtré par les pare-feu", "Il ne gère pas les droits NTFS des dossiers partagés", "Il est obsolète et a été exploité par WannaCry"], bonne: 3, explication: "SMB 1 est obsolète et n'est plus installé par défaut depuis Windows 10 1709 et Windows Server 2019. Un appareil qui ne parle que SMB 1 doit être mis à jour ou remplacé." },
      { q: "Après le passage à Windows 11 24H2, un vieux NAS n'est plus accessible. Quelle est la bonne réponse ?", choix: ["Corriger le NAS : compte dédié, signature, mise à jour", "Désactiver la signature SMB sur tous les postes", "Réactiver les connexions invité sur tout le parc", "Réactiver SMB 1 sur les postes pour retrouver la compatibilité"], bonne: 0, explication: "Windows 11 24H2 exige la signature et refuse les accès invité par défaut. On corrige l'appareil, pas la sécurité du parc : le durcissement révèle des failles, il ne les crée pas." },
      { q: "Un utilisateur a Modifier sur le partage mais seulement Lecture sur le dossier en NTFS. Quel est son accès par le partage ?", choix: ["Modifier", "Contrôle total", "Lecture", "Aucun"], bonne: 2, explication: "L'accès par le réseau cumule les deux contrôles et le plus restrictif l'emporte : ici, la lecture NTFS." },
      { q: "Quelle commande, côté client Windows, montre la version de SMB négociée avec chaque serveur ?", choix: ["Get-SmbServerConfiguration", "Get-SmbShareAccess", "net use /persistent:yes", "Get-SmbConnection"], bonne: 3, explication: "Get-SmbConnection affiche pour chaque connexion le serveur, le partage, l'utilisateur et le dialecte. Get-SmbServerConfiguration montre la configuration du serveur, Get-SmbShareAccess les autorisations d'un partage." },
      { q: "Dans /etc/exports, que produit la ligne « /srv/nfs/data 10.10.99.10 (rw) » ?", choix: ["Lecture et écriture pour 10.10.99.10 et pour aucun autre client", "Lecture seule pour 10.10.99.10, lecture et écriture pour tous", "Une erreur de syntaxe qui empêche le chargement de tout le fichier", "Lecture seule pour tout le monde, 10.10.99.10 compris"], bonne: 1, explication: "L'espace sépare le client de ses options : 10.10.99.10 reçoit les options par défaut (lecture seule) et (rw) s'applique à tous les clients. Il faut coller les parenthèses au client et relire exportfs -v." },
      { q: "Que fait l'option NFS root_squash ?", choix: ["Elle interdit au client de monter le partage en root", "Elle chiffre tous les échanges effectués par le compte root", "Elle fait du root du client un utilisateur anonyme", "Elle donne les droits de root sur le serveur au root du client"], bonne: 2, explication: "root_squash, actif par défaut, transforme root en nobody sur le partage : être administrateur du client ne donne pas les droits de root sur le serveur. no_root_squash fait l'inverse." },
      { q: "Quel port un pare-feu doit-il ouvrir pour un montage NFSv4 ?", choix: ["TCP 2049 seulement", "TCP 445", "TCP 111 et des ports variables", "UDP 123"], bonne: 0, explication: "NFSv4 n'utilise que TCP 2049. NFSv3 nécessite en plus rpcbind (111) et des ports variables ; 445 est SMB et UDP 123 est NTP." },
      { q: "Depuis PrintNightmare, qu'est-ce qui a changé par défaut pour l'installation des pilotes d'imprimante ?", choix: ["Les pilotes ne sont plus nécessaires", "Seuls les administrateurs peuvent installer un pilote", "Les pilotes ne s'installent plus que depuis Windows Update", "Les imprimantes doivent être en IPP sur le port 9100"], bonne: 1, explication: "Seuls les administrateurs installent un pilote, même téléchargé depuis le serveur d'impression : les imprimantes se déploient par stratégie de groupe ou après préinstallation des pilotes. IPP utilise le port 631, et 9100 est le port RAW." },
      { q: "Sur quels serveurs de Transports Durand faut-il arrêter et désactiver le spouleur d'impression ?", choix: ["Sur SRV-FIC01, le serveur de fichiers et d'impression", "Sur tous les serveurs Windows, y compris SRV-FIC01", "Sur aucun, car le spouleur est indispensable au système", "Sur ceux qui n'impriment pas, dont SRV-DC01 et SRV-DC02"], bonne: 3, explication: "Le spouleur est une cible des attaques de la famille PrintNightmare : on le désactive partout où il ne sert pas, notamment sur les contrôleurs de domaine. SRV-FIC01, serveur d'impression, en a besoin." }
    ]
  },
  tp: {
    titre: "Heure, partages SMB et NFS, serveur d'impression au laboratoire",
    duree: "3 h",
    objectif: "Configurer et vérifier la synchronisation de l'heure sous Windows et Linux, publier un partage SMB avec double contrôle partage et NTFS et le consommer depuis Windows et Linux, mettre en place un export NFSv4 avec des droits différents selon le client, puis installer un serveur d'impression et suivre la méthode de dépannage.",
    materiel: [
      "La VM SRV-DC01 (Windows Server 2025 évaluation, non promue) des TP précédents, qui joue ici aussi le rôle de serveur de fichiers et d'impression",
      "La VM SRV-LNX01 (Debian 13), qui joue ici le rôle du dépôt SRV-SAV01, et la VM cliente Debian 13 des TP précédents, qui joue SRV-SUP01 (10.10.10.40)",
      "La VM cliente Windows 11 des TP précédents",
      "Réseau interne VirtualBox LAB (10.10.10.0/24) et accès NAT temporaire pour installer les paquets et joindre le pool NTP"
    ],
    etapes: [
      { titre: "Préparer les machines", html: `
<p>Toutes les VM sont sur le réseau <code>LAB</code> en 10.10.10.0/24 : SRV-DC01 en 10.10.10.10, SRV-LNX01 en 10.10.10.30, le client Debian en 10.10.10.40, le client Windows 11 en 10.10.10.117. Avant de basculer en LAB, installez les paquets nécessaires depuis le réseau NAT :</p>
<pre><code class="lang-bash"># Sur SRV-LNX01
sudo apt install -y nfs-kernel-server
# Sur le client Debian
sudo apt install -y nfs-common cifs-utils chrony</code></pre>
<p>Gardez provisoirement un accès NAT sur le client Debian et sur SRV-DC01 pour l'étape 2, qui a besoin du pool NTP.</p>` },
      { titre: "Synchroniser l'heure sous Linux et sous Windows", html: `
<p>Sur le client Debian, qui utilise désormais chrony :</p>
<pre><code class="lang-bash">timedatectl
chronyc sources -v
chronyc tracking</code></pre>
<p>Relevez la strate de chaque source, l'écart mesuré et l'état de synchronisation (<code>System clock synchronized: yes</code>). Sur SRV-DC01, dans une console administrateur, appliquez la configuration du cours, comme s'il était l'émulateur PDC :</p>
<pre><code class="lang-cmd">w32tm /config /manualpeerlist:"0.fr.pool.ntp.org,0x8 1.fr.pool.ntp.org,0x8 2.fr.pool.ntp.org,0x8" /syncfromflags:manual /reliable:yes /update
net stop w32time
net start w32time
w32tm /resync
w32tm /query /source
w32tm /query /status
w32tm /stripchart /computer:0.fr.pool.ntp.org /samples:5 /dataonly</code></pre>
<p>Relancez <code>w32tm /query /source</code> dans une console non administrateur et notez la réponse. Si la source affichée est le fournisseur de l'hyperviseur, notez-le : c'est le piège décrit par le cours. Basculez ensuite toutes les VM sur le seul réseau <code>LAB</code>.</p>` },
      { titre: "Publier le partage Compta sur SRV-DC01", html: `
<p>SRV-DC01 n'étant pas encore contrôleur de domaine, on utilise des comptes et un groupe <strong>locaux</strong> à la place des comptes du domaine : <code>jmartin</code> (membre de Comptabilite) et <code>lpetit</code> (non membre). Choisissez pour chacun un mot de passe robuste de votre choix, saisi au clavier :</p>
<pre><code class="lang-powershell">New-LocalGroup -Name "Comptabilite"
$mdp = Read-Host -Prompt "Mot de passe de jmartin" -AsSecureString
New-LocalUser -Name "jmartin" -Password $mdp
$mdp = Read-Host -Prompt "Mot de passe de lpetit" -AsSecureString
New-LocalUser -Name "lpetit" -Password $mdp
Add-LocalGroupMember -Group "Comptabilite" -Member "jmartin"

New-Item -Path "C:&#92;Partages&#92;Compta" -ItemType Directory
icacls "C:&#92;Partages&#92;Compta" /inheritance:r /grant "*S-1-5-32-544:(OI)(CI)F" "*S-1-5-18:(OI)(CI)F" "Comptabilite:(OI)(CI)M"
New-SmbShare -Name "Compta" -Path "C:&#92;Partages&#92;Compta" -ChangeAccess "*S-1-5-32-545" -FullAccess "*S-1-5-32-544" -FolderEnumerationMode AccessBased
Get-SmbShare -Name "Compta" | Get-SmbShareAccess</code></pre>
<p>Les identifiants <code>S-1-5-32-544</code> (Administrateurs), <code>S-1-5-18</code> (Système) et <code>S-1-5-32-545</code> (Utilisateurs) désignent les groupes intégrés quelle que soit la langue de Windows. Si <code>New-SmbShare</code> refuse la forme avec astérisque, remplacez-la par le nom du groupe dans la langue de votre système (par exemple « Utilisateurs » et « Administrateurs »). Le partage est large (Utilisateurs : Modifier), les droits NTFS sont fins (Comptabilite : Modification).</p>` },
      { titre: "Consommer le partage depuis Windows", html: `
<p>Sur le client Windows 11 :</p>
<pre><code class="lang-powershell">Test-NetConnection -ComputerName 10.10.10.10 -Port 445</code></pre>
<pre><code class="lang-cmd">net use Z: &#92;&#92;10.10.10.10&#92;Compta /user:SRV-DC01&#92;jmartin *
echo test &gt; Z:&#92;essai-jmartin.txt
net use
net use Z: /delete
net use Z: &#92;&#92;10.10.10.10&#92;Compta /user:SRV-DC01&#92;lpetit *
echo test &gt; Z:&#92;essai-lpetit.txt</code></pre>
<p>Le premier compte écrit ; le second se connecte au partage mais l'écriture est refusée par NTFS : le plus restrictif des deux contrôles l'emporte. Reconnectez-vous en <code>jmartin</code>, puis relevez la version négociée côté client et la session côté serveur :</p>
<pre><code class="lang-powershell"># Sur le client
Get-SmbConnection | Select-Object ServerName, ShareName, UserName, Dialect
# Sur SRV-DC01
Get-SmbSession | Select-Object ClientComputerName, ClientUserName, Dialect
Get-SmbServerConfiguration | Select-Object EnableSMB1Protocol, RequireSecuritySignature, EncryptData</code></pre>
<p>Le dialecte attendu entre deux machines récentes est 3.1.1, et SMB 1 doit être désactivé sur le serveur.</p>` },
      { titre: "Consommer le partage depuis Linux", html: `
<pre><code class="lang-bash">sudo mkdir -p /mnt/compta
sudo mount -t cifs //10.10.10.10/Compta /mnt/compta -o username=jmartin,domain=SRV-DC01,vers=3.1.1
findmnt /mnt/compta
ls -l /mnt/compta
sudo umount /mnt/compta</code></pre>
<p>Le mot de passe est demandé de manière interactive. Retrouvez dans la sortie de <code>findmnt</code> la version 3.1.1 et le fichier déposé depuis Windows. Notez dans votre compte rendu comment vous rendriez ce montage permanent sans écrire le mot de passe dans <code>/etc/fstab</code> (option <code>credentials=</code> et fichier lisible par root seul).</p>` },
      { titre: "Exporter en NFSv4 depuis SRV-LNX01", html: `
<p>SRV-LNX01 joue ici le rôle de SRV-SAV01. Le client Debian (10.10.10.40, rôle de SRV-SUP01) doit lire seulement ; SRV-DC01 n'a pas de client NFS dans ce laboratoire, on n'autorise donc qu'un seul client.</p>
<pre><code class="lang-bash">sudo mkdir -p /srv/nfs/sauvegardes-vm
echo "sauvegarde de test" | sudo tee /srv/nfs/sauvegardes-vm/vm-test.txt
sudo nano /etc/exports</code></pre>
<pre><code class="lang-text">/srv/nfs/sauvegardes-vm   10.10.10.40(ro,sync,no_subtree_check)</code></pre>
<pre><code class="lang-bash">sudo exportfs -ra
sudo exportfs -v</code></pre>
<p>Vérifiez dans la sortie de <code>exportfs -v</code> que <code>root_squash</code> apparaît, bien qu'absent du fichier. Sur le client Debian :</p>
<pre><code class="lang-bash">sudo mkdir -p /mnt/sauvegardes-vm
sudo mount -t nfs4 10.10.10.30:/srv/nfs/sauvegardes-vm /mnt/sauvegardes-vm
findmnt /mnt/sauvegardes-vm
cat /mnt/sauvegardes-vm/vm-test.txt
sudo touch /mnt/sauvegardes-vm/essai</code></pre>
<p>La lecture fonctionne ; l'écriture échoue, même en root : l'export est en lecture seule. Relevez la version négociée affichée par <code>findmnt</code>.</p>` },
      { titre: "Observer root_squash et le piège de l'espace", html: `
<p>Sur SRV-LNX01, passez l'export en <code>rw</code> pour 10.10.10.40, rechargez, puis sur le client, en root, créez un fichier :</p>
<pre><code class="lang-bash"># Sur le client, après exportfs -ra côté serveur
sudo touch /mnt/sauvegardes-vm/essai-root
ls -l /mnt/sauvegardes-vm</code></pre>
<p>Si le répertoire appartient à root sur le serveur, l'écriture est refusée : le root du client est devenu <code>nobody</code>. Donnez temporairement le répertoire à <code>nobody</code> (<code>sudo chown nobody:nogroup /srv/nfs/sauvegardes-vm</code> sur le serveur) et recommencez : le fichier est créé et appartient à <code>nobody</code>. Écrivez ensuite volontairement la ligne fautive <code>/srv/nfs/sauvegardes-vm 10.10.10.40 (ro,sync,no_subtree_check)</code>, rechargez et lisez <code>exportfs -v</code> : relevez les deux entrées produites et leurs options. Rétablissez enfin la ligne correcte en lecture seule et le propriétaire root du répertoire.</p>` },
      { titre: "Installer le serveur d'impression et dépanner", html: `
<p>Sur SRV-DC01 (qui joue ici le rôle de SRV-FIC01). L'imprimante 10.10.10.99 n'existe pas dans le laboratoire : c'est voulu, pour pratiquer le dépannage.</p>
<pre><code class="lang-powershell">Install-WindowsFeature -Name Print-Server -IncludeManagementTools
Get-PrinterDriver
$pilote = "Microsoft PS Class Driver"
Add-PrinterDriver -Name $pilote
Add-PrinterPort -Name "IP_10.10.10.99" -PrinterHostAddress "10.10.10.99"
Add-Printer -Name "IMP-LAB01" -DriverName $pilote -PortName "IP_10.10.10.99" -Shared -ShareName "IMP-LAB01"
Get-Printer | Select-Object Name, DriverName, PortName, Shared, ShareName</code></pre>
<p>Si le pilote cité n'est pas présent dans le magasin de pilotes de votre système, choisissez un pilote intégré listé par la console <code>printmanagement.msc</code> (Pilotes, Ajouter un pilote). Imprimez une page de test depuis la console : le travail reste en file. Appliquez la méthode du cours : <code>Test-NetConnection 10.10.10.99 -Port 9100</code> (échec : imprimante injoignable), puis repérez le travail bloqué dans la console « Gestion de l'impression » et supprimez-le. Enfin, redémarrez le spouleur et vérifiez son état :</p>
<pre><code class="lang-powershell">Restart-Service -Name Spooler
Get-Service -Name Spooler | Select-Object Name, Status, StartType</code></pre>
<p>Depuis le client Windows 11, connecté en administrateur, ajoutez l'imprimante partagée par <code>Add-Printer -ConnectionName "&#92;&#92;10.10.10.10&#92;IMP-LAB01"</code> et notez ce que Windows demande pour installer le pilote.</p>` }
    ],
    verification: [
      "chronyc sources -v et w32tm /query /source montrent une source NTP réelle, et la strate de chaque source est relevée",
      "jmartin écrit dans le partage Compta, lpetit s'y connecte mais l'écriture lui est refusée, et l'explication cite le double contrôle partage et NTFS",
      "Get-SmbConnection montre le dialecte 3.1.1 et Get-SmbServerConfiguration un SMB 1 désactivé",
      "Le partage est monté en CIFS depuis Debian avec vers=3.1.1 et démonté proprement",
      "L'export NFSv4 est lisible mais non modifiable depuis 10.10.10.40, et exportfs -v affiche root_squash",
      "En rw, le fichier créé par le root du client appartient à nobody ; la ligne avec espace produit bien deux entrées dans exportfs -v",
      "Le serveur d'impression partage IMP-LAB01, le diagnostic par Test-NetConnection sur le port 9100 est fait et le travail bloqué est supprimé"
    ],
    pourAllerPlusLoin: `
<p>Sur SRV-DC01, imposez le chiffrement SMB 3 sur le partage (<code>Set-SmbShare -Name "Compta" -EncryptData $true</code>), reconnectez le client Windows et vérifiez qu'il accède toujours au partage. Ensuite, sur une machine du laboratoire qui n'imprime pas (par exemple une seconde VM Windows Server), arrêtez et désactivez le spouleur comme on le ferait sur un contrôleur de domaine, puis vérifiez son type de démarrage. Enfin, sur le client Debian, installez CUPS (<code>sudo apt install cups</code>), consultez <code>lpstat -p</code>, et repérez dans <code>ss -tlnp</code> le port 631 sur lequel écoute son interface d'administration.</p>`
  }
});

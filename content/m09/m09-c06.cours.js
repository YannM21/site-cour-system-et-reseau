COURSE.registerChapter({
  id: "m09-c06",
  objectifs: [
    "Expliquer pourquoi l'heure doit être synchronisée et décrire la hiérarchie NTP (strates, port UDP 123)",
    "Configurer et vérifier la synchronisation de l'heure dans un domaine Windows (w32tm), sous Linux (timedatectl, chrony) et sur un équipement Cisco",
    "Situer les versions de SMB, ses réglages de sécurité actuels (SMB 1 désactivé, signature, invité) et publier puis consommer un partage",
    "Mettre en place un partage NFS sur Debian 13 en maîtrisant les options d'export et leurs conséquences de sécurité",
    "Déployer une imprimante partagée sur un serveur d'impression Windows et expliquer les changements de sécurité de l'impression depuis 2021",
    "Diagnostiquer les pannes courantes de ces trois services à partir de leurs ports et de leurs outils"
  ],
  prerequis: [
    "Chapitre m02-c02 : droits NTFS et partages sous Windows",
    "Chapitre m03-c03 : utilisateurs, groupes et permissions sous Linux",
    "Chapitre m05-c05 : ports TCP et UDP",
    "Chapitres m09-c03 et m09-c05 : DNS et DHCP de Transports Durand"
  ],
  cours: `
<h2>Introduction : les services qu'on ne remarque que lorsqu'ils tombent</h2>
<p>Ce dernier chapitre du module réunit trois services d'infrastructure que les utilisateurs ne voient jamais, sauf le jour où ils cessent de fonctionner : <strong>l'heure</strong>, sans laquelle l'authentification échoue et les journaux deviennent inexploitables ; <strong>le partage de fichiers</strong>, par lequel transitent chaque jour les documents de tous les services ; et <strong>l'impression</strong>, qui reste, malgré la dématérialisation, l'une des premières sources d'appels au support.</p>
<p>Pour chacun, le chapitre présente le protocole, sa mise en œuvre de base sous Windows et sous Linux, et les évolutions de sécurité récentes qu'un technicien doit connaître en 2026. Il ne remplace pas les chapitres spécialisés : les droits NTFS et les partages côté poste sont vus en m02-c02, le serveur de fichiers d'entreprise (DFS, quotas) en m10-c06, le déploiement des lecteurs et des imprimantes par stratégie de groupe en m10-c05.</p>

<h2>1. NTP : synchroniser l'heure</h2>
<h3>Pourquoi l'heure est critique</h3>
<ul>
  <li><strong>L'authentification Kerberos</strong>, utilisée par Active Directory, refuse par défaut un écart de plus de cinq minutes entre le client et le contrôleur de domaine : au-delà, plus d'ouverture de session ni d'accès aux partages (m10-c07).</li>
  <li><strong>Les certificats</strong> ont une date de début et de fin de validité : une horloge fausse les fait paraître expirés ou pas encore valides (m13-c04).</li>
  <li><strong>Les journaux</strong> de dizaines d'équipements ne peuvent être corrélés lors d'un incident que si leurs horodatages concordent (m14-c02).</li>
  <li><strong>Les codes à usage unique</strong> d'une authentification multifacteur, calculés à partir de l'heure, sont rejetés si l'horloge dérive.</li>
</ul>
<p>Or l'horloge d'un ordinateur dérive naturellement de plusieurs secondes par jour, et l'horloge d'une machine virtuelle peut faire des sauts après une mise en pause ou une migration. Il faut donc la corriger en permanence à partir d'une source fiable.</p>
<h3>Le protocole et ses strates</h3>
<p><strong>NTP</strong> (<em>Network Time Protocol</em>, version 4 décrite par la RFC 5905) synchronise les horloges à travers le réseau, sur le port <strong>UDP 123</strong>. Il mesure le délai aller-retour de chaque échange pour compenser le temps de transit, et corrige l'horloge progressivement plutôt que par à-coups. Les serveurs sont organisés en <strong>strates</strong> (<em>stratum</em>) selon leur distance à une horloge de référence :</p>
<figure class="schema">
  <svg viewBox="0 0 680 330" role="img" aria-label="Hiérarchie NTP de Transports Durand : sources publiques de strate 1 ou 2, SRV-DC01 émulateur PDC, SRV-DC02, puis postes, serveurs et équipements réseau">
    <rect class="s-warm" x="230" y="15" width="220" height="50" rx="8"/>
    <text class="s-text" x="340" y="37" text-anchor="middle">Strate 0 : horloges atomiques, GPS</text>
    <text class="s-small" x="340" y="55" text-anchor="middle">non accessibles par le réseau</text>
    <rect class="s-warm" x="230" y="90" width="220" height="50" rx="8"/>
    <text class="s-text" x="340" y="112" text-anchor="middle">Strates 1 et 2 : serveurs publics</text>
    <text class="s-small" x="340" y="130" text-anchor="middle">pool NTP, serveurs nationaux</text>
    <rect class="s-accent" x="230" y="170" width="220" height="50" rx="8"/>
    <text class="s-text" x="340" y="192" text-anchor="middle">SRV-DC01 (émulateur PDC)</text>
    <text class="s-small" x="340" y="210" text-anchor="middle">seule machine qui sort sur Internet</text>
    <rect class="s-ok" x="20" y="260" width="150" height="50" rx="8"/>
    <text class="s-text" x="95" y="282" text-anchor="middle">SRV-DC02</text>
    <text class="s-small" x="95" y="300" text-anchor="middle">suit la hiérarchie</text>
    <rect class="s-box" x="190" y="260" width="150" height="50" rx="8"/>
    <text class="s-text" x="265" y="282" text-anchor="middle">Postes, serveurs</text>
    <text class="s-small" x="265" y="300" text-anchor="middle">membres du domaine</text>
    <rect class="s-box" x="360" y="260" width="150" height="50" rx="8"/>
    <text class="s-text" x="435" y="282" text-anchor="middle">SRV-LNX01, SUP01</text>
    <text class="s-small" x="435" y="300" text-anchor="middle">chrony ou timesyncd</text>
    <rect class="s-box" x="530" y="260" width="130" height="50" rx="8"/>
    <text class="s-text" x="595" y="282" text-anchor="middle">Routeurs,</text>
    <text class="s-small" x="595" y="300" text-anchor="middle">commutateurs</text>
    <path class="s-line" d="M340 65 V90"/>
    <path class="s-line-accent" d="M340 140 V170"/>
    <path class="s-line-accent" d="M300 220 L95 260 M330 220 L265 260 M350 220 L435 260 M380 220 L595 260"/>
  </svg>
  <figcaption>Chaque strate se synchronise sur la précédente. Dans le domaine, une seule machine interroge Internet ; toutes les autres suivent la hiérarchie interne.</figcaption>
</figure>
<p>Une source de strate 1 est directement reliée à une horloge de référence ; un serveur synchronisé sur elle est de strate 2, et ainsi de suite jusqu'à 15. Le <strong>pool NTP</strong> (<code>fr.pool.ntp.org</code>) fournit gratuitement des serveurs publics de bonne qualité. Dans un réseau d'entreprise, le principe est toujours le même : <strong>une ou deux sources internes</strong> se synchronisent sur l'extérieur, et tout le reste se synchronise sur elles. Le pare-feu n'autorise alors l'UDP 123 sortant que pour ces sources.</p>
<h3>Dans un domaine Windows</h3>
<p>Le service <strong>Temps Windows</strong> (<code>W32Time</code>) applique automatiquement la hiérarchie du domaine : les postes et les serveurs membres suivent un contrôleur de domaine, les contrôleurs de domaine suivent le titulaire du rôle d'<strong>émulateur PDC</strong> du domaine racine de la forêt, et seul ce dernier doit être configuré vers une source externe. Chez Transports Durand, ce rôle est tenu par SRV-DC01 (les rôles FSMO sont étudiés en m10-c07). Sur SRV-DC01, dans une console administrateur :</p>
<pre><code class="lang-cmd">w32tm /config /manualpeerlist:"0.fr.pool.ntp.org,0x8 1.fr.pool.ntp.org,0x8 2.fr.pool.ntp.org,0x8" /syncfromflags:manual /reliable:yes /update
net stop w32time
net start w32time
w32tm /resync</code></pre>
<p>L'indicateur <code>0x8</code> demande un fonctionnement en mode client NTP standard, et <code>/reliable:yes</code> déclare ce serveur source de temps fiable pour le domaine. Sur toutes les autres machines du domaine, on ne configure <strong>rien</strong> : elles utilisent la hiérarchie du domaine (mode <code>NT5DS</code>). Pour vérifier, sur n'importe quelle machine :</p>
<pre><code class="lang-cmd">w32tm /query /source
w32tm /query /status
w32tm /stripchart /computer:srv-dc01.ad.durand-transports.example /samples:5 /dataonly</code></pre>
<p><code>/query /source</code> affiche la source utilisée : sur un poste, le nom d'un contrôleur de domaine ; « Local CMOS Clock » ou « Free-running System Clock » trahissent une machine qui ne se synchronise sur rien. <code>/stripchart</code> mesure l'écart avec un serveur donné, échantillon par échantillon. Une commande de requête exécutée sans droits administrateur peut répondre « Accès refusé » : ouvrez la console en administrateur.</p>
<div class="callout warn"><strong>Piège fréquent</strong><p>Un contrôleur de domaine virtualisé peut recevoir l'heure à la fois par NTP et par l'hyperviseur, au moyen des services d'intégration de synchronisation de l'heure. Si l'horloge de l'hôte est fausse, elle contamine tout le domaine. Pour l'émulateur PDC, on s'assure que la source réellement utilisée (<code>w32tm /query /source</code>) est bien NTP et non le fournisseur de l'hyperviseur (« VM IC Time Synchronization Provider »), selon les recommandations de l'éditeur de l'hyperviseur. La virtualisation est l'objet du module m11.</p></div>
<h3>Sous Linux</h3>
<p>Debian 13 utilise en général <code>systemd-timesyncd</code>, un client NTP simple, et Ubuntu Server 24.04 également ; pour un serveur qui doit lui-même distribuer l'heure ou exiger une grande précision, on installe <strong>chrony</strong>. Dans les deux cas, on désigne les contrôleurs de domaine comme sources :</p>
<pre><code class="lang-bash">timedatectl                                   # heure, fuseau, « System clock synchronized: yes »
timedatectl timesync-status                   # (timesyncd) serveur utilisé, écart, intervalle
sudo nano /etc/systemd/timesyncd.conf         # ligne NTP=10.10.10.10 10.10.10.11 dans la section [Time]
sudo systemctl restart systemd-timesyncd
sudo apt install chrony                       # remplace timesyncd
chronyc sources -v                            # (chrony) sources, strate, écart mesuré
chronyc tracking                              # (chrony) état de la synchronisation</code></pre>
<p>Avec chrony, les sources se déclarent dans <code>/etc/chrony/chrony.conf</code> par des lignes <code>server 10.10.10.10 iburst</code>. Chrony sait aussi utiliser NTS (<em>Network Time Security</em>, RFC 8915), qui authentifie les réponses des serveurs publics compatibles.</p>
<h3>Sur les équipements Cisco</h3>
<pre><code class="lang-cisco">RT-SIE-01(config)# clock timezone CET 1 0
RT-SIE-01(config)# clock summer-time CEST recurring last Sun Mar 2:00 last Sun Oct 3:00
RT-SIE-01(config)# ntp server 10.10.10.10
RT-SIE-01(config)# ntp server 10.10.10.11
RT-SIE-01(config)# end
RT-SIE-01# show ntp status
RT-SIE-01# show ntp associations</code></pre>
<p>Un routeur ou un commutateur à l'heure, c'est la condition pour que ses messages syslog (m14-c02) se rangent correctement à côté de ceux des serveurs. L'option DHCP 42 (m09-c04) peut aussi annoncer des serveurs NTP aux appareils qui la demandent, comme les téléphones IP.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Un lundi, les utilisateurs d'une PME de transport ne peuvent plus ouvrir de session : « Le système ne peut pas vous connecter », puis des erreurs d'accès aux partages. <code>w32tm /query /status</code> sur le contrôleur de domaine principal indique une source « VM IC Time Synchronization Provider » et l'horloge du serveur a sept minutes d'avance. Pendant le week-end, l'hôte de virtualisation a été redémarré après une coupure électrique ; sa pile de sauvegarde étant usée, il a démarré avec une heure fausse et l'a transmise à ses machines virtuelles. Les postes, synchronisés sur le contrôleur de domaine, ont suivi les uns après les autres, mais pas tous au même rythme : l'écart entre eux a dépassé les cinq minutes de Kerberos. Le technicien remet l'hôte à l'heure, configure l'émulateur PDC pour qu'il ne tienne plus compte de l'hyperviseur et vérifie sa source NTP externe. L'incident rappelle le cas de la pile CMOS de m01-c01 : l'heure est une dépendance de l'authentification.</p></div>

<h2>2. SMB : le partage de fichiers Windows</h2>
<h3>Le protocole et ses versions</h3>
<p><strong>SMB</strong> (<em>Server Message Block</em>) est le protocole de partage de fichiers et d'imprimantes de Windows. Il fonctionne aujourd'hui directement sur <strong>TCP 445</strong> ; les ports NetBIOS 137 à 139 ne servent plus qu'aux très anciens systèmes. On rencontre encore le nom CIFS, qui désignait une variante de la première version.</p>
<table>
  <thead><tr><th>Version</th><th>Apparue avec</th><th>Apports</th><th>Statut fin 2026</th></tr></thead>
  <tbody>
    <tr><td>SMB 1</td><td>années 1990</td><td>Version historique</td><td>Obsolète et dangereuse ; non installée par défaut depuis Windows 10 1709 et Windows Server 2019</td></tr>
    <tr><td>SMB 2.0 / 2.1</td><td>Windows Vista, Windows 7</td><td>Protocole repensé, beaucoup plus efficace</td><td>Encore négociée avec de vieux appareils</td></tr>
    <tr><td>SMB 3.0 / 3.0.2</td><td>Windows Server 2012 et 2012 R2</td><td>Chiffrement, basculement transparent, multicanal</td><td>Courante</td></tr>
    <tr><td>SMB 3.1.1</td><td>Windows 10, Windows Server 2016</td><td>Contrôle d'intégrité avant authentification, chiffrement AES-GCM</td><td>Version normale entre machines récentes</td></tr>
  </tbody>
</table>
<p>Client et serveur négocient la version la plus élevée qu'ils ont en commun. SMB 1 a été exploité par le rançongiciel WannaCry en 2017 : il ne doit plus exister sur aucune machine. Un appareil qui ne parle que SMB 1, typiquement un ancien copieur ou un vieux NAS, doit être mis à jour ou remplacé, pas servi par une réactivation de SMB 1.</p>
<h3>Les durcissements récents de Windows</h3>
<p>Windows 11 24H2 et Windows Server 2025 ont modifié deux comportements par défaut, qui provoquent encore des appels au support :</p>
<ul>
  <li><strong>La signature SMB</strong>, qui protège chaque message contre la modification en transit, est désormais <strong>exigée par défaut</strong> : en émission et en réception sur Windows 11 24H2 (éditions Professionnel, Entreprise et Éducation), en émission sur Windows Server 2025. Un NAS ou un copieur qui ne sait pas signer devient inaccessible.</li>
  <li><strong>Les connexions invité</strong> (accès sans identifiants, <em>guest fallback</em>) sont refusées par défaut sur les éditions Professionnel et Entreprise. Un partage « ouvert à tous » d'un vieux NAS ne répond plus.</li>
</ul>
<p>La bonne réponse n'est pas de désactiver ces protections (<code>Set-SmbClientConfiguration -RequireSecuritySignature $false</code> ou <code>-EnableInsecureGuestLogons $true</code> existent, mais affaiblissent tout le parc), mais de configurer l'appareil avec un compte et la signature, ou de le mettre à jour. On vérifie ce qui est réellement négocié avec :</p>
<pre><code class="lang-powershell">Get-SmbConnection | Select-Object ServerName, ShareName, UserName, Dialect   # côté client : version négociée
Get-SmbServerConfiguration | Select-Object EnableSMB1Protocol, RequireSecuritySignature, EncryptData
Get-SmbSession | Select-Object ClientComputerName, ClientUserName, Dialect   # côté serveur : qui est connecté</code></pre>
<h3>Publier un partage</h3>
<p>Un accès à un partage passe par <strong>deux contrôles successifs</strong> : les autorisations du partage, puis les droits NTFS du dossier, et c'est le plus restrictif des deux qui l'emporte (m02-c02). La pratique recommandée est de laisser les autorisations de partage larges et de régler finement les droits NTFS :</p>
<pre class="schema">
  Utilisateur DURAND&#92;l.petit   --&gt;  &#92;&#92;srv-fic01&#92;compta
        |
        v
  1. Autorisation du PARTAGE      Utilisateurs du domaine : Modifier     --&gt; Modifier
        |
        v
  2. Droits NTFS du DOSSIER      groupe Comptabilité : Modification     --&gt; Modification
     D:&#92;Partages&#92;Compta           (l.petit, Commercial, non membre)    --&gt; AUCUN accès
        |
        v
  Droit effectif = le plus restrictif des deux  --&gt;  accès refusé
</pre>
<p>Sur SRV-FIC01, le partage de la Comptabilité se crée ainsi (les groupes d'accès selon la méthode AGDLP sont étudiés en m10-c04) :</p>
<pre><code class="lang-powershell">New-Item -Path "D:&#92;Partages&#92;Compta" -ItemType Directory
New-SmbShare -Name "Compta" -Path "D:&#92;Partages&#92;Compta" -ChangeAccess "DURAND&#92;Utilisateurs du domaine" -FullAccess "DURAND&#92;Admins du domaine" -FolderEnumerationMode AccessBased
Get-SmbShare -Name "Compta" | Get-SmbShareAccess</code></pre>
<p>L'option <code>-FolderEnumerationMode AccessBased</code> active l'<strong>énumération basée sur l'accès</strong> : un utilisateur ne voit dans le partage que les dossiers auxquels ses droits NTFS lui donnent accès. Pour un partage contenant des données sensibles, <code>-EncryptData $true</code> impose en plus le chiffrement SMB 3 de tout le trafic de ce partage.</p>
<h3>Se connecter à un partage</h3>
<pre><code class="lang-cmd">net use Z: &#92;&#92;srv-fic01.ad.durand-transports.example&#92;Compta /persistent:yes
net use
net use Z: /delete</code></pre>
<pre><code class="lang-powershell">New-SmbMapping -LocalPath "Z:" -RemotePath "&#92;&#92;srv-fic01.ad.durand-transports.example&#92;Compta" -Persistent $true
Test-NetConnection -ComputerName srv-fic01 -Port 445          # le port SMB répond-il ?</code></pre>
<p>Dans un domaine, ces connexions ne se font pas poste par poste : elles se déploient par stratégie de groupe (m10-c05). Depuis Linux, un partage SMB se monte avec le paquet <code>cifs-utils</code> ; et un serveur Linux peut publier des partages SMB grâce à <strong>Samba</strong>, qui sait même se joindre à un domaine Active Directory :</p>
<pre><code class="lang-bash">sudo apt install cifs-utils
sudo mount -t cifs //srv-fic01.ad.durand-transports.example/Compta /mnt/compta -o username=j.martin,domain=DURAND,vers=3.1.1</code></pre>
<p>La commande demande le mot de passe de manière interactive. Pour un montage permanent, les identifiants se placent dans un fichier lisible par root seul, désigné par l'option <code>credentials=</code>, jamais en clair dans <code>/etc/fstab</code>.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Au siège de Transports Durand, après le passage des postes de la Comptabilité à Windows 11 24H2, le copieur multifonction n'arrive plus à déposer les documents numérisés dans le dossier partagé du service, et plusieurs postes n'accèdent plus au vieux NAS d'archives. Les journaux du copieur indiquent un échec d'authentification ; sa page de configuration révèle qu'il utilise SMB 1 avec un compte invité. Le NAS, lui, n'exige pas la signature mais refuse de la négocier dans sa version installée. Plutôt que de désactiver les protections sur les postes, le technicien met à jour le micrologiciel du copieur (qui gère alors SMB 3 et un compte de service dédié) et celui du NAS, puis planifie le remplacement de ce dernier. Le durcissement de Windows n'a pas créé ces failles : il les a révélées.</p></div>

<h2>3. NFS : le partage de fichiers Unix</h2>
<h3>Le protocole</h3>
<p><strong>NFS</strong> (<em>Network File System</em>) est le partage de fichiers natif du monde Unix et Linux. Le serveur <strong>exporte</strong> un répertoire, le client le <strong>monte</strong> dans son arborescence comme un disque local. On rencontre deux versions :</p>
<ul>
  <li><strong>NFSv3</strong> : sans état, il s'appuie sur plusieurs services annexes (<code>rpcbind</code> sur le port 111, <code>mountd</code>, gestion des verrous) aux ports variables, difficile à filtrer ;</li>
  <li><strong>NFSv4</strong> (4.1 et 4.2 aujourd'hui) : un seul port, <strong>TCP 2049</strong>, gestion des états et des verrous intégrée, authentification Kerberos possible. C'est la version à utiliser.</li>
</ul>
<p>NFS est très utilisé pour les données des serveurs Linux et comme stockage partagé des hyperviseurs (m11). Les postes Windows, eux, parlent SMB.</p>
<h3>Mettre en place un export sur Debian 13</h3>
<p>Chez Transports Durand, le dépôt de sauvegarde SRV-SAV01 (Debian 13) exporte un répertoire vers l'hyperviseur SRV-HV01, qui y dépose les sauvegardes de ses machines virtuelles, et le met à disposition en lecture seule du serveur de supervision SRV-SUP01, qui en contrôle le contenu :</p>
<pre><code class="lang-bash">sudo apt install nfs-kernel-server
sudo mkdir -p /srv/nfs/sauvegardes-vm
sudo nano /etc/exports
sudo exportfs -ra          # (re)charge /etc/exports
sudo exportfs -v           # affiche les exports et toutes leurs options effectives</code></pre>
<pre><code class="lang-text"># /etc/exports sur SRV-SAV01
/srv/nfs/sauvegardes-vm   10.10.99.10(rw,sync,no_subtree_check)   10.10.10.40(ro,sync,no_subtree_check)</code></pre>
<p>Chaque export liste les clients autorisés (une adresse, un réseau comme <code>10.10.99.0/24</code>, ou un nom) et, entre parenthèses <strong>collées au client</strong>, ses options :</p>
<ul>
  <li><code>rw</code> ou <code>ro</code> : lecture et écriture, ou lecture seule. C'est l'option <code>ro</code> qui garantit que SRV-SUP01 ne peut rien modifier ; elle s'ajoute aux permissions Unix des fichiers, qui s'appliquent aussi.</li>
  <li><code>sync</code> : le serveur ne confirme une écriture qu'une fois les données sur disque ; à préférer pour des sauvegardes.</li>
  <li><code>root_squash</code> : actif <strong>par défaut</strong> (il n'apparaît pas dans le fichier, mais <code>exportfs -v</code> l'affiche). Le compte root d'un client est transformé en utilisateur anonyme <code>nobody</code> sur le partage : être administrateur du client ne donne pas les droits de root sur le serveur. L'option inverse, <code>no_root_squash</code>, ne se justifie que dans des cas précis, comme certains hyperviseurs qui l'exigent, et uniquement pour un client unique et maîtrisé.</li>
</ul>
<div class="callout warn"><strong>Piège fréquent</strong><p>Une espace entre le client et la parenthèse change tout : <code>10.10.99.10 (rw)</code> donne un accès en lecture seule, l'option par défaut, à <code>10.10.99.10</code> et un accès en lecture et écriture à <strong>tout le monde</strong>. Relisez toujours la sortie d'<code>exportfs -v</code> après une modification.</p></div>
<h3>Monter l'export côté client</h3>
<pre><code class="lang-bash">sudo apt install nfs-common
sudo mkdir -p /mnt/sauvegardes-vm
sudo mount -t nfs4 srv-sav01.ad.durand-transports.example:/srv/nfs/sauvegardes-vm /mnt/sauvegardes-vm
findmnt /mnt/sauvegardes-vm          # vérifie le montage et la version négociée (vers=4.2)
showmount -e srv-sav01               # liste les exports (NFSv3 et rpcbind requis côté serveur)</code></pre>
<p>Pour un montage permanent, la ligne de <code>/etc/fstab</code> porte l'option <code>_netdev</code>, qui indique au système d'attendre le réseau avant de monter : <code>srv-sav01.ad.durand-transports.example:/srv/nfs/sauvegardes-vm /mnt/sauvegardes-vm nfs4 defaults,_netdev 0 0</code>. Les montages ont été étudiés en m03-c05.</p>
<h3>La sécurité de NFS</h3>
<p>Par défaut (mode <code>sec=sys</code>), NFS fait <strong>confiance au client</strong> pour l'identité de l'utilisateur : il reçoit un numéro d'utilisateur (UID) et l'applique. Quiconque est root sur une machine autorisée peut donc prendre n'importe quel UID, sauf root lui-même grâce à <code>root_squash</code>. La sécurité repose alors sur la liste des clients autorisés, sur le filtrage réseau du port 2049 et sur la maîtrise des machines clientes. Pour des données sensibles partagées entre de nombreuses machines, NFSv4 avec Kerberos (<code>sec=krb5p</code>, qui authentifie et chiffre) apporte une vraie authentification, au prix d'une mise en œuvre plus lourde.</p>
<table>
  <thead><tr><th>Critère</th><th>SMB</th><th>NFS (v4)</th></tr></thead>
  <tbody>
    <tr><td>Environnement naturel</td><td>Windows (et Samba sous Linux)</td><td>Linux et Unix, hyperviseurs</td></tr>
    <tr><td>Port</td><td>TCP 445</td><td>TCP 2049</td></tr>
    <tr><td>Authentification</td><td>Compte utilisateur (Kerberos dans un domaine)</td><td>Confiance au client (sys) ou Kerberos</td></tr>
    <tr><td>Contrôle d'accès</td><td>Autorisations de partage et droits NTFS</td><td>Liste des clients, options d'export, permissions Unix</td></tr>
    <tr><td>Chiffrement</td><td>SMB 3 (par partage ou global)</td><td>Avec Kerberos (krb5p)</td></tr>
  </tbody>
</table>

<h2>4. L'impression en entreprise</h2>
<h3>Le serveur d'impression</h3>
<p>Dans une entreprise, les postes n'impriment pas directement vers les imprimantes : ils passent par un <strong>serveur d'impression</strong> qui centralise les files d'attente, les pilotes et les droits. Le technicien change un pilote ou une imprimante une fois, sur le serveur, au lieu de passer sur cinquante postes. Chez Transports Durand, ce rôle est confié à SRV-FIC01. Le serveur dialogue avec les imprimantes par le réseau, selon trois protocoles :</p>
<ul>
  <li><strong>RAW</strong> (port TCP 9100, aussi appelé JetDirect) : le plus courant, simple envoi du travail ;</li>
  <li><strong>LPR/LPD</strong> (port TCP 515) : protocole historique du monde Unix ;</li>
  <li><strong>IPP</strong> (<em>Internet Printing Protocol</em>, port TCP 631, ou IPPS chiffré) : le protocole moderne, qui permet aussi d'interroger l'imprimante sur ses capacités. Avec la norme IPP Everywhere (et son équivalent Mopria), une imprimante récente fonctionne sans pilote spécifique.</li>
</ul>
<p>Une imprimante réseau a une adresse stable : de préférence une réservation DHCP (m09-c05) et un enregistrement DNS.</p>
<h3>Mise en œuvre sous Windows Server</h3>
<pre><code class="lang-powershell">Install-WindowsFeature -Name Print-Server -IncludeManagementTools

# Pilote : nom exact tel qu'affiché par Get-PrinterDriver après installation du paquet du constructeur
$pilote = "Nom exact du pilote du constructeur"
Add-PrinterDriver -Name $pilote

# Port TCP/IP standard (RAW 9100) vers l'adresse réservée de l'imprimante
Add-PrinterPort -Name "IP_10.10.20.101" -PrinterHostAddress "10.10.20.101"

# File d'impression partagée et publiée dans l'annuaire
Add-Printer -Name "IMP-SIE-EXPL01" -DriverName $pilote -PortName "IP_10.10.20.101" -Shared -ShareName "IMP-SIE-EXPL01" -Published

# Côté poste : connexion à l'imprimante partagée
Add-Printer -ConnectionName "&#92;&#92;srv-fic01.ad.durand-transports.example&#92;IMP-SIE-EXPL01"</code></pre>
<p>La console « Gestion de l'impression » (<code>printmanagement.msc</code>) offre les mêmes opérations et une vue de toutes les files et de tous les pilotes du serveur.</p>
<h3>Depuis PrintNightmare</h3>
<p>En 2021, une série de vulnérabilités du service d'impression de Windows, le <strong>spouleur</strong> (<em>Print Spooler</em>), baptisée PrintNightmare, a permis à un simple utilisateur du domaine d'exécuter du code avec les droits du système, y compris sur les contrôleurs de domaine. Les correctifs ont changé durablement l'administration de l'impression :</p>
<ul>
  <li>par défaut, <strong>seuls les administrateurs peuvent installer un pilote</strong> d'imprimante, y compris lorsqu'il est téléchargé depuis le serveur d'impression. Les imprimantes se déploient donc par stratégie de groupe, ou après avoir préinstallé les pilotes sur les postes (m10-c05) ;</li>
  <li>le spouleur doit être <strong>arrêté et désactivé</strong> sur les serveurs qui n'impriment pas, à commencer par les contrôleurs de domaine : <code>Stop-Service Spooler</code> puis <code>Set-Service Spooler -StartupType Disabled</code> sur SRV-DC01 et SRV-DC02.</li>
</ul>
<p>Microsoft poursuit dans la même direction : la publication de pilotes d'impression tiers anciens par Windows Update est progressivement restreinte au profit du pilote de classe IPP intégré à Windows, et Windows 11 24H2 propose un mode d'impression protégé (<em>Windows Protected Print Mode</em>), facultatif, qui n'accepte plus que ce pilote. Le calendrier de ces changements a été plusieurs fois précisé par l'éditeur : vérifiez-le au moment de renouveler votre parc d'imprimantes, et privilégiez des modèles compatibles IPP Everywhere ou Mopria. Les solutions d'impression en nuage (par exemple Universal Print de Microsoft) se substituent parfois au serveur d'impression local.</p>
<h3>Linux : CUPS</h3>
<p>Sous Linux, l'impression est assurée par <strong>CUPS</strong> (<em>Common UNIX Printing System</em>), qui parle IPP nativement et détecte la plupart des imprimantes récentes sans pilote. Son interface d'administration est accessible localement sur le port 631. Quelques commandes : <code>lpstat -p</code> (état des imprimantes), <code>lpstat -o</code> (travaux en attente), <code>cancel -a</code> (annuler tous les travaux), <code>lp -d imprimante fichier.pdf</code> (imprimer).</p>
<h3>Dépanner l'impression</h3>
<ol>
  <li><strong>L'imprimante est-elle joignable ?</strong> <code>Test-NetConnection 10.10.20.101 -Port 9100</code> depuis le serveur. Si non : alimentation, réseau, adresse (réservation à jour après un remplacement ?).</li>
  <li><strong>La file est-elle bloquée ?</strong> Un travail en erreur en tête de file bloque tous les suivants : le supprimer depuis la console de gestion de l'impression.</li>
  <li><strong>Le spouleur répond-il ?</strong> En dernier recours, <code>Restart-Service Spooler</code> sur le serveur. Si des travaux corrompus empêchent son redémarrage, arrêter le service, vider le dossier <code>C:&#92;Windows&#92;System32&#92;spool&#92;PRINTERS</code>, puis le redémarrer.</li>
  <li><strong>Le problème touche-t-il un seul poste ?</strong> Alors il est côté poste : pilote, connexion, droits.</li>
</ol>
<div class="callout cas"><strong>Cas réel</strong><p>Dans un cabinet d'expertise comptable, après les mises à jour de sécurité de l'été 2021, plus aucun nouvel arrivant ne peut ajouter les imprimantes du cabinet : Windows réclame des identifiants d'administrateur lors de l'installation du pilote. Les utilisateurs habitués obtiennent du support un mot de passe administrateur « pour dépanner », ce qui est une faute grave. Le technicien comprend qu'il s'agit du nouveau comportement voulu par Microsoft après PrintNightmare : il préinstalle les pilotes par le déploiement logiciel, distribue les imprimantes par stratégie de groupe et fait changer immédiatement le mot de passe administrateur divulgué. Il désactive au passage le spouleur sur les deux contrôleurs de domaine, où il tournait inutilement depuis l'installation.</p></div>

<h2>Synthèse des ports du module</h2>
<table>
  <thead><tr><th>Service</th><th>Port(s)</th><th>Chapitre</th></tr></thead>
  <tbody>
    <tr><td>DNS</td><td>UDP et TCP 53 ; DoT TCP 853 ; DoH TCP 443</td><td>m09-c01 à m09-c03</td></tr>
    <tr><td>DHCP</td><td>UDP 67 (serveur, relais), UDP 68 (client) ; basculement Windows TCP 647</td><td>m09-c04, m09-c05</td></tr>
    <tr><td>NTP</td><td>UDP 123</td><td>m09-c06</td></tr>
    <tr><td>SMB</td><td>TCP 445</td><td>m09-c06</td></tr>
    <tr><td>NFSv4</td><td>TCP 2049 (NFSv3 : en plus rpcbind 111 et ports variables)</td><td>m09-c06</td></tr>
    <tr><td>Impression</td><td>RAW TCP 9100, LPR TCP 515, IPP TCP 631</td><td>m09-c06</td></tr>
  </tbody>
</table>

<h2>Conclusion</h2>
<p>L'heure se distribue en hiérarchie : une source interne synchronisée sur l'extérieur, l'émulateur PDC dans un domaine Windows, et toutes les autres machines qui la suivent, faute de quoi Kerberos, les certificats et les journaux sont atteints. Le partage de fichiers repose sur SMB 3 pour Windows, désormais signé par défaut et sans accès invité, avec un double contrôle partage et NTFS ; et sur NFSv4 pour Linux, où les options d'export et <code>root_squash</code> font la sécurité. L'impression passe par un serveur qui centralise files et pilotes, dans un cadre resserré depuis PrintNightmare. Ce chapitre clôt le module des services réseau ; le module m10 s'appuie sur tous ces services pour construire et administrer le domaine Active Directory de Transports Durand.</p>
`,
  resume: [
    "Une horloge fausse casse Kerberos (écart maximal de 5 minutes), les certificats, la corrélation des journaux et les codes MFA.",
    "NTP utilise UDP 123 et une hiérarchie de strates ; en entreprise, une source interne se synchronise sur l'extérieur et tout le reste la suit.",
    "Dans un domaine, seul l'émulateur PDC est configuré (w32tm /config /manualpeerlist /syncfromflags:manual /reliable:yes) ; w32tm /query /source vérifie la source.",
    "Sous Linux : timedatectl et systemd-timesyncd pour un client, chrony (chronyc sources, tracking) pour un serveur ; sur Cisco : ntp server et show ntp status.",
    "SMB fonctionne sur TCP 445 ; SMB 1 est obsolète et absent par défaut ; SMB 3.1.1 est la version normale entre machines récentes.",
    "Windows 11 24H2 exige la signature SMB et refuse les connexions invité par défaut : on corrige l'appareil, pas la sécurité du poste.",
    "L'accès à un partage cumule autorisation de partage et droits NTFS, le plus restrictif l'emporte ; l'énumération basée sur l'accès masque les dossiers interdits.",
    "NFSv4 n'utilise que TCP 2049 ; /etc/exports fixe clients et options (rw, ro, sync), root_squash est actif par défaut et exportfs -v affiche les options effectives.",
    "NFS en mode sys fait confiance au client pour l'identité : sécurité par liste de clients, filtrage et, si besoin, Kerberos.",
    "Un serveur d'impression centralise files et pilotes ; les imprimantes communiquent en RAW 9100, LPR 515 ou IPP 631.",
    "Depuis PrintNightmare, seuls les administrateurs installent des pilotes et le spouleur est désactivé sur les contrôleurs de domaine."
  ],
  glossaire: [
    { terme: "NTP", definition: "Network Time Protocol : protocole de synchronisation des horloges à travers le réseau, sur le port UDP 123." },
    { terme: "Strate", definition: "Niveau d'une source de temps NTP selon sa distance à une horloge de référence (strate 1 directement reliée)." },
    { terme: "W32Time", definition: "Service Temps Windows, qui applique la hiérarchie de synchronisation du domaine." },
    { terme: "Émulateur PDC", definition: "Rôle FSMO d'un contrôleur de domaine qui sert notamment de source de temps de référence au domaine." },
    { terme: "chrony", definition: "Client et serveur NTP pour Linux, précis et adapté aux machines virtuelles, compatible NTS." },
    { terme: "SMB", definition: "Server Message Block : protocole de partage de fichiers et d'imprimantes de Windows, sur le port TCP 445." },
    { terme: "Signature SMB", definition: "Protection de l'intégrité de chaque message SMB, exigée par défaut depuis Windows 11 24H2." },
    { terme: "Énumération basée sur l'accès", definition: "Option d'un partage qui n'affiche à l'utilisateur que les dossiers auxquels il a accès." },
    { terme: "Samba", definition: "Logiciel libre qui implémente SMB sous Linux, comme client, serveur de fichiers ou membre d'un domaine." },
    { terme: "NFS", definition: "Network File System : protocole de partage de fichiers du monde Unix ; la version 4 n'utilise que le port TCP 2049." },
    { terme: "Export NFS", definition: "Répertoire publié par un serveur NFS, déclaré dans /etc/exports avec ses clients et ses options." },
    { terme: "root_squash", definition: "Option NFS par défaut qui transforme le compte root d'un client en utilisateur anonyme sur le partage." },
    { terme: "Spouleur", definition: "Service Windows qui gère les files d'attente d'impression (Print Spooler)." },
    { terme: "IPP", definition: "Internet Printing Protocol : protocole d'impression moderne sur le port TCP 631, base de l'impression sans pilote." },
    { terme: "PrintNightmare", definition: "Vulnérabilités du spouleur Windows révélées en 2021, à l'origine du durcissement de l'installation des pilotes d'impression." },
    { terme: "CUPS", definition: "Common UNIX Printing System : système d'impression de Linux, fondé sur IPP." }
  ],
  videos: [
    { type: "recherche", titre: "w32tm configurer serveur de temps NTP Active Directory PDC", detail: "Configuration de l'émulateur PDC et vérification de la hiérarchie de temps du domaine." },
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels français sur la signature SMB, la désactivation de SMB 1 et le serveur d'impression Windows Server." },
    { type: "recherche", titre: "serveur NFS Debian exports tutoriel français", detail: "Installation de nfs-kernel-server, rédaction de /etc/exports et montage côté client." },
    { type: "recherche", titre: "Windows 11 24H2 signature SMB NAS accès refusé", detail: "Comprendre les durcissements SMB récents et les corriger proprement côté appareil." },
    { type: "recherche", titre: "PrintNightmare explication déploiement imprimantes GPO", detail: "Les conséquences de PrintNightmare sur l'installation des pilotes et le déploiement des imprimantes." }
  ]
});

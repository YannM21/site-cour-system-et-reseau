COURSE.registerChapter({
  id: "m03-c06",
  objectifs: [
    "Expliquer le fonctionnement du protocole SSH : chiffrement, port 22, authentification du serveur par sa clé d'hôte et du client par mot de passe ou par clé",
    "Vérifier l'empreinte d'un serveur à la première connexion et réagir correctement à un changement de clé d'hôte (known_hosts)",
    "Créer une paire de clés ed25519, l'installer sur un serveur et l'utiliser avec l'agent SSH, depuis Linux et depuis le client OpenSSH de Windows",
    "Durcir le serveur SSH dans sshd_config.d (PermitRootLogin, PasswordAuthentication, AllowUsers) sans perdre l'accès",
    "Transférer des fichiers avec scp, sftp et rsync, et ouvrir un tunnel par redirection de port locale",
    "Simplifier les connexions avec ~/.ssh/config et protéger le service contre les attaques par force brute avec fail2ban"
  ],
  prerequis: [
    "Chapitre m03-c03 : comptes, sudo et permissions (chmod 600 et 700)",
    "Chapitre m03-c04 : services systemd et journalctl",
    "Notions de ports TCP (voir m05-c05)"
  ],
  cours: `
<h2>Introduction : administrer sans se déplacer</h2>
<p>Les serveurs de Transports Durand sont en salle serveur au siège de Lyon, et certains techniciens travaillent depuis l'agence de Grenoble. Personne ne branche un écran sur un serveur pour l'administrer : on s'y connecte à distance, avec <strong>SSH</strong> (<em>Secure Shell</em>). Vous l'utilisez depuis m03-c01 avec un simple mot de passe ; ce chapitre vous apprend à l'utiliser comme un professionnel : comprendre ce que garantit le protocole, vérifier l'identité du serveur, s'authentifier par clé, durcir la configuration du serveur, transférer des fichiers, traverser un réseau avec un tunnel et se protéger contre les attaques automatisées.</p>
<p>Les exemples portent sur SRV-LNX01 (10.10.10.30, Debian 13), administré par <code>adm.dupont</code> depuis son poste Windows 11 <code>PC-SIE-001</code>. SSH est aussi le socle de nombreux outils : sauvegardes avec rsync (voir m12-c03), automatisation (voir m04-c05), et même l'administration de commutateurs et de routeurs Cisco (voir m07-c02).</p>

<h2>1. Le protocole SSH</h2>
<h3>Ce que SSH apporte</h3>
<p>Avant SSH, on administrait les serveurs avec Telnet, rlogin ou FTP : identifiants et commandes circulaient <strong>en clair</strong> sur le réseau, lisibles par quiconque capturait le trafic. SSH, apparu en 1995, résout trois problèmes :</p>
<ul>
  <li><strong>la confidentialité</strong> : tout le trafic est chiffré, y compris le mot de passe ;</li>
  <li><strong>l'intégrité</strong> : une modification des données en transit est détectée ;</li>
  <li><strong>l'authentification des deux extrémités</strong> : le client vérifie qu'il parle au bon serveur, et le serveur vérifie l'identité de l'utilisateur.</li>
</ul>
<p>SSH fonctionne en client-serveur sur le <strong>port TCP 22</strong>. Sur Debian, le serveur est le programme <code>sshd</code> du paquet <code>openssh-server</code>, géré par le service systemd <code>ssh</code> ; le client est la commande <code>ssh</code>, présente sous Linux, macOS et Windows. La version actuelle du protocole est SSH-2 ; SSH-1, ancienne et vulnérable, n'est plus prise en charge par OpenSSH.</p>
<figure class="schema">
  <svg viewBox="0 0 660 318" role="img" aria-label="Déroulement d'une connexion SSH : connexion TCP, négociation et échange de clés, vérification de la clé d'hôte, authentification de l'utilisateur, session chiffrée">
    <rect class="s-box" x="20" y="20" width="140" height="44" rx="8"/>
    <text class="s-text" x="90" y="47" text-anchor="middle">Client PC-SIE-001</text>
    <rect class="s-box" x="500" y="20" width="140" height="44" rx="8"/>
    <text class="s-text" x="570" y="47" text-anchor="middle">SRV-LNX01 :22</text>
    <path class="s-line" d="M90 64 V280 M570 64 V280"/>
    <path class="s-line-accent" d="M90 90 H570"/>
    <text class="s-small" x="330" y="84" text-anchor="middle">1. Connexion TCP vers le port 22</text>
    <path class="s-line-accent" d="M570 125 H90"/>
    <text class="s-small" x="330" y="119" text-anchor="middle">2. Négociation des algorithmes et échange de clés : canal chiffré</text>
    <rect class="s-warm" x="100" y="140" width="460" height="34" rx="8"/>
    <text class="s-text" x="330" y="162" text-anchor="middle">3. Le client vérifie la clé d'hôte du serveur (known_hosts)</text>
    <path class="s-line-accent" d="M90 205 H570"/>
    <text class="s-small" x="330" y="199" text-anchor="middle">4. Authentification de l'utilisateur : clé publique ou mot de passe</text>
    <rect class="s-ok" x="100" y="225" width="460" height="34" rx="8"/>
    <text class="s-text" x="330" y="247" text-anchor="middle">5. Session chiffrée : shell, transfert de fichiers, tunnels</text>
    <text class="s-small" x="330" y="290" text-anchor="middle">Le mot de passe éventuel n'est envoyé qu'à l'étape 4,</text>
    <text class="s-small" x="330" y="308" text-anchor="middle">dans un canal déjà chiffré et après vérification du serveur.</text>
  </svg>
  <figcaption>Les étapes d'une connexion SSH : le serveur prouve son identité avant que l'utilisateur ne s'authentifie.</figcaption>
</figure>
<h3>Se connecter</h3>
<pre><code class="lang-bash">ssh adm.dupont@10.10.10.30                  # utilisateur@serveur
ssh adm.dupont@SRV-LNX01.ad.durand-transports.example   # par le nom DNS
ssh -p 2222 adm.dupont@10.10.10.30          # si le serveur écoute sur un autre port
ssh adm.dupont@10.10.10.30 'df -h /'        # exécuter une seule commande à distance
ssh -v adm.dupont@10.10.10.30               # mode verbeux : indispensable pour diagnostiquer</code></pre>
<p>Sans utilisateur indiqué, <code>ssh</code> utilise le nom du compte local : depuis un poste Windows dont le compte s'appelle <code>DURAND&#92;j.martin</code>, il faut donc presque toujours préciser l'utilisateur Linux. <code>exit</code> ou <kbd>Ctrl</kbd>+<kbd>D</kbd> ferme la session.</p>

<h2>2. Vérifier l'identité du serveur</h2>
<h3>Clé d'hôte et empreinte</h3>
<p>Chaque serveur SSH possède des <strong>clés d'hôte</strong>, générées à l'installation du paquet et stockées dans <code>/etc/ssh/ssh_host_*_key</code>. Lors de la première connexion, le client ne connaît pas encore le serveur ; il affiche l'<strong>empreinte</strong> (<em>fingerprint</em>) de sa clé et demande confirmation :</p>
<pre class="terminal">PS C:&#92;Users&#92;adm.dupont&gt; ssh adm.dupont@10.10.10.30
The authenticity of host '10.10.10.30 (10.10.10.30)' can't be established.
ED25519 key fingerprint is SHA256:Xq3v9LwB0m2c7pK1sT8yR4nE6aZfH5uJdQ0iVgW2oYc.
This key is not known by any other names.
Are you sure you want to continue connecting (yes/no/[fingerprint])?</pre>
<p>En m03-c01, vous avez répondu <code>yes</code> sans vérifier : c'était acceptable dans un laboratoire isolé. En production, il faut comparer cette empreinte avec celle du serveur, obtenue par un canal sûr (la console de l'hyperviseur, la documentation d'installation) :</p>
<pre><code class="lang-bash"># Sur le serveur, depuis la console : empreinte de la clé d'hôte ed25519
ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub</code></pre>
<p>Après acceptation, le client enregistre la clé dans son fichier <code>~/.ssh/known_hosts</code> (sous Windows, <code>C:&#92;Users&#92;nom&#92;.ssh&#92;known_hosts</code>). Aux connexions suivantes, il compare silencieusement la clé présentée avec celle qu'il a mémorisée.</p>
<h3>Quand la clé change</h3>
<p>Si la clé ne correspond plus, le client affiche un avertissement très visible, <code>WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!</code>, et refuse de se connecter. Deux causes sont possibles : une cause légitime (serveur réinstallé, clés régénérées, adresse IP réattribuée à une autre machine) ou une <strong>attaque de l'homme du milieu</strong> (<em>man-in-the-middle</em>), un tiers qui s'intercale pour capturer vos identifiants. Ne supprimez l'ancienne clé qu'après avoir établi la cause, puis vérifiez la nouvelle empreinte :</p>
<pre><code class="lang-bash">ssh-keygen -R 10.10.10.30        # retire la clé mémorisée pour cette adresse dans known_hosts</code></pre>
<div class="callout warn"><strong>Piège : désactiver la vérification</strong><p>On trouve sur Internet l'option <code>-o StrictHostKeyChecking=no</code> pour « supprimer le message ». Elle fait accepter n'importe quelle clé, y compris celle d'un usurpateur, et supprime donc la protection apportée par SSH. Dans un script qui se connecte à un nouveau serveur, utilisez plutôt <code>StrictHostKeyChecking=accept-new</code> : la clé est acceptée automatiquement à la toute première connexion, mais un changement ultérieur est toujours refusé. Mieux encore, préparez le fichier <code>known_hosts</code> du compte de service avec les empreintes vérifiées.</p></div>

<h2>3. L'authentification par clés</h2>
<h3>Le principe</h3>
<p>L'authentification par mot de passe a deux faiblesses : le mot de passe peut être deviné par force brute, et il est saisi sur le serveur, qui pourrait être compromis. L'authentification par <strong>clés</strong> repose sur la cryptographie asymétrique (voir m13-c04) : l'utilisateur possède une <strong>paire de clés</strong>, une <strong>clé privée</strong> qui ne quitte jamais son poste et une <strong>clé publique</strong> qu'il dépose sur les serveurs. À la connexion, le serveur envoie un défi que seule la clé privée peut signer ; il vérifie la signature avec la clé publique. Aucun secret ne transite, et une clé de 256 bits ne se devine pas.</p>
<pre class="schema">
  Poste PC-SIE-001 (adm.dupont)                    Serveur SRV-LNX01
  ~/.ssh/id_ed25519      clé PRIVÉE  (600)         ~adm.dupont/.ssh/              (700)
                         protégée par phrase        └── authorized_keys           (600)
  ~/.ssh/id_ed25519.pub  clé PUBLIQUE ──copie──►        une ligne par clé publique autorisée
  ~/.ssh/known_hosts     clés d'hôte des serveurs   /etc/ssh/ssh_host_ed25519_key  clé d'hôte
</pre>
<h3>Générer la paire de clés</h3>
<pre><code class="lang-bash">ssh-keygen -t ed25519 -C "adm.dupont@PC-SIE-001"
# Emplacement proposé : ~/.ssh/id_ed25519 (Entrée pour accepter)
# Phrase de passe : une phrase robuste de votre choix, saisie deux fois
ls -l ~/.ssh/id_ed25519*</code></pre>
<p>L'algorithme <strong>ed25519</strong> est le choix recommandé : clés courtes, rapides et sûres ; c'est d'ailleurs le type par défaut des versions récentes d'OpenSSH. RSA reste accepté pour les équipements anciens, avec une taille d'au moins 3072 bits ; DSA n'est plus pris en charge. Le commentaire (<code>-C</code>) sert seulement à reconnaître la clé dans <code>authorized_keys</code>. La <strong>phrase de passe</strong> chiffre la clé privée sur le disque : si le poste est volé, la clé reste inutilisable. Une clé sans phrase de passe n'est acceptable que pour un compte de service, limité à ce qu'il doit faire.</p>
<h3>Installer la clé publique sur le serveur</h3>
<p>Depuis un client Linux, <code>ssh-copy-id</code> fait tout le travail : il se connecte une dernière fois avec le mot de passe, crée si besoin <code>~/.ssh</code> avec les bons droits et ajoute la clé publique à la fin de <code>~/.ssh/authorized_keys</code>.</p>
<pre><code class="lang-bash">ssh-copy-id -i ~/.ssh/id_ed25519.pub adm.dupont@10.10.10.30
ssh adm.dupont@10.10.10.30        # la phrase de passe de la clé est demandée, plus le mot de passe du compte</code></pre>
<div class="callout warn"><strong>Piège : les droits de ~/.ssh</strong><p>Par sécurité (directive <code>StrictModes yes</code>, active par défaut), <code>sshd</code> ignore le fichier <code>authorized_keys</code> si lui-même, le répertoire <code>~/.ssh</code> ou le répertoire personnel sont modifiables par d'autres que leur propriétaire. Le symptôme : la clé est refusée et le mot de passe est demandé. Les droits attendus sont <code>700</code> pour <code>~/.ssh</code> et <code>600</code> pour <code>authorized_keys</code>, avec l'utilisateur comme propriétaire (voir m03-c03). La cause exacte apparaît dans le journal du serveur : <code>sudo journalctl -u ssh -n 30</code>.</p></div>
<h3>L'agent SSH</h3>
<p>Taper la phrase de passe à chaque connexion devient vite pénible. L'<strong>agent SSH</strong> garde la clé déchiffrée en mémoire pendant la session de travail : la phrase n'est saisie qu'une fois.</p>
<pre><code class="lang-bash">eval "$(ssh-agent -s)"     # démarrer un agent (souvent déjà lancé par la session graphique)
ssh-add ~/.ssh/id_ed25519  # charger la clé : la phrase de passe est demandée une fois
ssh-add -l                 # clés chargées
ssh-add -D                 # tout décharger en quittant le poste</code></pre>

<h2>4. Le client OpenSSH de Windows</h2>
<p>Windows 10 (depuis la version 1809) et Windows 11 intègrent le client OpenSSH : les commandes <code>ssh</code>, <code>scp</code>, <code>sftp</code>, <code>ssh-keygen</code> et <code>ssh-add</code> sont disponibles dans PowerShell et dans l'invite de commandes, sans logiciel tiers. Les fichiers sont dans <code>C:&#92;Users&#92;nom&#92;.ssh&#92;</code>. PuTTY reste répandu, mais utilise son propre format de clé (<code>.ppk</code>) ; le client intégré évite cette conversion. Seule <code>ssh-copy-id</code> manque : on la remplace par une commande qui envoie la clé publique dans le flux d'entrée d'une connexion SSH.</p>
<pre><code class="lang-powershell"># Dans PowerShell, sur PC-SIE-001
ssh-keygen -t ed25519 -C "adm.dupont@PC-SIE-001"
Get-Content "$env:USERPROFILE&#92;.ssh&#92;id_ed25519.pub" | ssh adm.dupont@10.10.10.30 "mkdir -p ~/.ssh &amp;&amp; chmod 700 ~/.ssh &amp;&amp; cat &gt;&gt; ~/.ssh/authorized_keys &amp;&amp; chmod 600 ~/.ssh/authorized_keys"
ssh adm.dupont@10.10.10.30</code></pre>
<p>Le service Windows <code>ssh-agent</code> est désactivé par défaut. Pour éviter de retaper la phrase de passe, un administrateur du poste l'active une fois, dans une console PowerShell lancée en administrateur ; ensuite, <code>ssh-add</code> y charge la clé, qui reste disponible d'une session à l'autre :</p>
<pre><code class="lang-powershell">Get-Service ssh-agent | Set-Service -StartupType Automatic
Start-Service ssh-agent
ssh-add "$env:USERPROFILE&#92;.ssh&#92;id_ed25519"</code></pre>

<h2>5. Durcir le serveur SSH</h2>
<h3>Où se trouve la configuration</h3>
<p>La configuration du serveur est dans <code>/etc/ssh/sshd_config</code> (avec un <strong>d</strong> : celle du client est <code>/etc/ssh/ssh_config</code>). Sur Debian, ce fichier commence par la ligne <code>Include /etc/ssh/sshd_config.d/*.conf</code>. Or, pour la plupart des directives, <code>sshd</code> retient la <strong>première valeur rencontrée</strong> : un réglage placé dans un fichier de <code>sshd_config.d</code> l'emporte donc sur le fichier principal. La bonne pratique consiste à ne pas modifier <code>sshd_config</code>, livré par le paquet, et à écrire ses réglages dans un fichier dédié dont le nom se termine par <code>.conf</code>.</p>
<h3>Les directives essentielles</h3>
<pre><code class="lang-text"># /etc/ssh/sshd_config.d/50-durcissement.conf
# Connexion directe de root interdite : on se connecte avec un compte nominatif puis sudo
PermitRootLogin no
# Plus de mot de passe : seules les clés sont acceptées (à activer APRÈS avoir testé les clés)
PasswordAuthentication no
KbdInteractiveAuthentication no
PubkeyAuthentication yes
# Seuls ces comptes peuvent se connecter en SSH
AllowUsers adm.dupont admlocal
# Limiter les essais et le délai pour s'authentifier
MaxAuthTries 3
LoginGraceTime 30
# Pas de transfert d'affichage graphique sur un serveur sans interface
X11Forwarding no</code></pre>
<table>
  <thead><tr><th>Directive</th><th>Valeur par défaut d'OpenSSH</th><th>Effet de la valeur choisie</th></tr></thead>
  <tbody>
    <tr><td><code>PermitRootLogin</code></td><td><code>prohibit-password</code> (root par clé seulement)</td><td><code>no</code> : aucune connexion SSH directe en root, quelle que soit la méthode ; chaque action d'administration est rattachée à une personne par sudo</td></tr>
    <tr><td><code>PasswordAuthentication</code></td><td><code>yes</code></td><td><code>no</code> : les attaques par force brute sur les mots de passe deviennent inopérantes</td></tr>
    <tr><td><code>KbdInteractiveAuthentication</code></td><td><code>yes</code> (Debian la fixe à <code>no</code> dans son fichier)</td><td><code>no</code> : ferme l'autre voie de saisie d'un mot de passe, via PAM</td></tr>
    <tr><td><code>AllowUsers</code></td><td>tous les comptes</td><td>seuls les comptes listés peuvent se connecter ; tous les autres, y compris <code>j.martin</code>, sont refusés même avec une clé valide</td></tr>
    <tr><td><code>MaxAuthTries</code></td><td>6</td><td>3 : la connexion est coupée après trois échecs</td></tr>
  </tbody>
</table>
<p><code>AllowUsers</code> accepte aussi la forme <code>utilisateur@adresse</code> pour restreindre l'origine : <code>AllowUsers adm.dupont@10.10.99.*</code> n'autoriserait <code>adm.dupont</code> que depuis le VLAN ADMIN. <code>AllowGroups</code> fait de même avec un groupe, plus simple à maintenir pour une équipe. Changer le port d'écoute (<code>Port 2222</code>) réduit le bruit des robots dans le journal, mais n'est pas une mesure de sécurité : un balayage de ports le retrouve en quelques secondes. La vraie protection consiste à n'exposer SSH qu'aux réseaux d'administration, par le pare-feu (voir m13-c03).</p>
<h3>Appliquer sans se couper l'accès</h3>
<pre><code class="lang-bash">sudoedit /etc/ssh/sshd_config.d/50-durcissement.conf
sudo sshd -t                     # contrôle de syntaxe : aucune sortie si tout va bien
sudo sshd -T | grep -Ei '^(permitrootlogin|passwordauthentication|allowusers|maxauthtries) '   # configuration effective
sudo systemctl reload ssh        # appliquer (les sessions ouvertes ne sont pas coupées)
# puis, depuis une NOUVELLE fenêtre, sans fermer la session actuelle :
ssh adm.dupont@10.10.10.30</code></pre>
<div class="callout warn"><strong>Piège : s'enfermer dehors</strong><p>Avant de désactiver les mots de passe, vérifiez que la connexion par clé fonctionne pour <strong>chaque</strong> compte listé dans <code>AllowUsers</code>, y compris <code>admlocal</code>, le compte de secours : sinon il ne pourra plus se connecter qu'en console. Gardez toujours une session ouverte pendant la modification et testez dans une seconde fenêtre : si la nouvelle connexion échoue, la session restante permet de corriger. Un oubli dans <code>AllowUsers</code>, une faute dans un nom de compte ou un fichier de clé mal placé suffisent à bloquer tout le monde ; sans console d'hyperviseur, le serveur devient inaccessible.</p></div>
<div class="callout cas"><strong>Cas réel</strong><p>Le prestataire qui hébergeait une petite application web d'un négociant en vins avait laissé le serveur SSH accessible depuis Internet, avec un compte <code>admin</code> et un mot de passe de huit caractères. Le journal (<code>journalctl -u ssh</code>) montrait plusieurs milliers de tentatives par jour venant de robots. Une nuit, l'une d'elles réussit : le serveur est utilisé pour miner de la cryptomonnaie et attaquer d'autres machines, jusqu'à ce que l'hébergeur coupe l'accès. Après réinstallation, la configuration appliquée est celle de ce chapitre : clés uniquement, <code>PermitRootLogin no</code>, <code>AllowUsers</code>, et SSH accessible seulement depuis l'adresse de l'entreprise, filtrée par le pare-feu.</p></div>

<h2>6. Transférer des fichiers</h2>
<h3>scp et sftp</h3>
<p><code>scp</code> copie des fichiers à travers SSH, avec une syntaxe proche de <code>cp</code> : le côté distant s'écrit <code>utilisateur@serveur:chemin</code>. <code>sftp</code> ouvre une session interactive de transfert (commandes <code>ls</code>, <code>cd</code>, <code>get</code>, <code>put</code>, <code>bye</code>), comme un client FTP mais chiffré ; c'est aussi le protocole qu'utilisent les clients graphiques comme WinSCP ou FileZilla. Les deux utilisent l'authentification et les clés de SSH.</p>
<pre><code class="lang-bash">scp rapport.csv adm.dupont@10.10.10.30:/tmp/              # envoyer un fichier
scp adm.dupont@10.10.10.30:/var/log/nginx/error.log .     # récupérer un fichier dans le répertoire courant
scp -r site/ adm.dupont@10.10.10.30:/tmp/site             # copier un répertoire
scp -P 2222 rapport.csv adm.dupont@10.10.10.30:/tmp/      # port différent : -P majuscule pour scp
sftp adm.dupont@10.10.10.30                               # session interactive</code></pre>
<p>Attention aux options de port : <code>ssh -p 2222</code> mais <code>scp -P 2222</code>. Le compte distant n'écrit que là où ses permissions le lui permettent : pour déposer un fichier dans <code>/etc</code> ou <code>/var/www</code>, copiez-le d'abord dans <code>/tmp</code> ou votre répertoire personnel, puis déplacez-le avec sudo une fois connecté.</p>
<h3>rsync</h3>
<p><code>rsync</code> synchronise deux arborescences en ne transférant que les <strong>différences</strong> : la première copie est complète, les suivantes très rapides. Il préserve droits, propriétaires et dates, et sait reprendre un transfert interrompu. Il doit être installé des deux côtés (<code>sudo apt install rsync</code> s'il est absent).</p>
<pre><code class="lang-bash">rsync -av /var/www/tournees/ adm.dupont@10.10.10.50:/srv/copies/tournees/     # synchronisation vers SRV-SAV01
rsync -av --dry-run --delete /var/www/tournees/ adm.dupont@10.10.10.50:/srv/copies/tournees/   # simulation
rsync -avz --progress adm.dupont@10.10.10.30:/srv/donnees/ ./donnees/         # -z compresse, --progress affiche l'avancement</code></pre>
<p>Deux détails changent tout. La <strong>barre oblique finale</strong> de la source : <code>tournees/</code> copie le <em>contenu</em> du répertoire, <code>tournees</code> copie le répertoire lui-même (on obtient alors <code>/srv/copies/tournees/tournees</code>). L'option <strong><code>--delete</code></strong> supprime de la destination ce qui n'existe plus à la source : indispensable pour un miroir exact, dangereuse si la source est mal désignée. Testez toujours avec <code>--dry-run</code> (ou <code>-n</code>). L'usage de rsync pour les sauvegardes est approfondi en m12-c03.</p>

<h2>7. Tunnels et fichier de configuration du client</h2>
<h3>La redirection de port locale</h3>
<p>SSH peut transporter d'autres connexions TCP dans son canal chiffré : c'est un <strong>tunnel</strong>. La <strong>redirection locale</strong> (<code>-L port_local:destination:port_destination</code>) ouvre un port sur votre poste ; tout ce qui s'y connecte est acheminé, à travers la session SSH, jusqu'à la destination, <strong>vue depuis le serveur SSH</strong>.</p>
<figure class="schema">
  <svg viewBox="0 0 660 250" role="img" aria-label="Tunnel SSH par redirection locale : le navigateur du poste se connecte à localhost 8443, le trafic traverse SSH jusqu'à SRV-LNX01 qui le relaie vers le BMC de SRV-HV01, port 443">
    <rect class="s-box" x="20" y="60" width="170" height="80" rx="10"/>
    <text class="s-text" x="105" y="88" text-anchor="middle">PC-SIE-001</text>
    <text class="s-small" x="105" y="108" text-anchor="middle">navigateur vers</text>
    <text class="s-small" x="105" y="124" text-anchor="middle">https://localhost:8443</text>
    <rect class="s-accent" x="245" y="60" width="170" height="80" rx="10"/>
    <text class="s-text" x="330" y="88" text-anchor="middle">SRV-LNX01</text>
    <text class="s-small" x="330" y="108" text-anchor="middle">10.10.10.30</text>
    <text class="s-small" x="330" y="124" text-anchor="middle">sshd relaie</text>
    <rect class="s-ok" x="470" y="60" width="170" height="80" rx="10"/>
    <text class="s-text" x="555" y="88" text-anchor="middle">BMC de SRV-HV01</text>
    <text class="s-small" x="555" y="108" text-anchor="middle">10.10.99.21</text>
    <text class="s-small" x="555" y="124" text-anchor="middle">interface web :443</text>
    <path class="s-line-accent" d="M190 100 H245"/>
    <path class="s-line" d="M415 100 H470"/>
    <text class="s-small" x="217" y="160" text-anchor="middle">tunnel SSH</text>
    <text class="s-small" x="217" y="176" text-anchor="middle">port 22, chiffré</text>
    <text class="s-small" x="442" y="160" text-anchor="middle">connexion</text>
    <text class="s-small" x="442" y="176" text-anchor="middle">ordinaire</text>
    <text class="s-small" x="330" y="225" text-anchor="middle">ssh -N -L 8443:10.10.99.21:443 adm.dupont@10.10.10.30</text>
  </svg>
  <figcaption>Redirection locale : le poste n'atteint que SRV-LNX01 en SSH ; c'est le serveur qui ouvre la connexion vers la destination finale.</figcaption>
</figure>
<pre><code class="lang-bash"># Accéder à l'application nginx de SRV-LNX01, qui n'écoute que sur 127.0.0.1:80 du serveur
ssh -N -L 8080:127.0.0.1:80 adm.dupont@10.10.10.30
# puis, sur le poste : navigateur vers http://localhost:8080 ; Ctrl+C ferme le tunnel

# Joindre l'interface web du BMC de SRV-HV01 (10.10.99.21, HTTPS), sur le VLAN d'administration non routé vers le poste
ssh -N -L 8443:10.10.99.21:443 adm.dupont@10.10.10.30</code></pre>
<p>L'option <code>-N</code> n'ouvre pas de shell : la session sert uniquement au tunnel. Ces tunnels sont précieux pour atteindre ponctuellement un service d'administration qui n'est pas exposé, mais ils contournent aussi le filtrage du pare-feu : en entreprise, leur usage doit être conforme à la politique de sécurité. L'option <code>-J</code> (<em>ProxyJump</em>) permet de même de rebondir par un serveur intermédiaire pour se connecter en SSH à une machine qui n'est pas directement joignable : <code>ssh -J adm.dupont@10.10.10.30 adm.dupont@10.10.10.40</code>.</p>
<h3>Le fichier ~/.ssh/config</h3>
<p>Le fichier <code>~/.ssh/config</code> du client (<code>C:&#92;Users&#92;nom&#92;.ssh&#92;config</code> sous Windows) associe un alias à des paramètres de connexion, ce qui évite de les retaper :</p>
<pre><code class="lang-text"># ~/.ssh/config sur le poste de adm.dupont
Host srv-lnx01
    HostName 10.10.10.30
    User adm.dupont
    IdentityFile ~/.ssh/id_ed25519

Host srv-sup01
    HostName 10.10.10.40
    User adm.dupont

Host hv-tunnel
    HostName 10.10.10.30
    User adm.dupont
    LocalForward 8443 10.10.99.21:443

Host *
    ServerAliveInterval 60</code></pre>
<p>Il suffit alors de taper <code>ssh srv-lnx01</code>, <code>scp fichier srv-lnx01:/tmp/</code> ou <code>ssh -N hv-tunnel</code>. Comme pour le serveur, la première valeur trouvée l'emporte : placez les blocs précis avant le bloc générique <code>Host *</code>. <code>ServerAliveInterval</code> envoie un message toutes les 60 secondes pour éviter qu'un pare-feu ne coupe une session inactive.</p>
<div class="callout tip"><strong>Astuce de pro : SSH dans un script</strong><p>Un script ne peut pas répondre à une question. Pour une connexion automatisée (sauvegarde, copie nocturne), utilisez une clé dédiée au compte de service et les options <code>-o BatchMode=yes</code>, qui fait échouer la commande au lieu de demander un mot de passe, et <code>-o StrictHostKeyChecking=accept-new</code>, qui accepte la clé d'hôte à la première connexion seulement (voir section 2). Sur le serveur, on peut restreindre ce que permet la clé en la préfixant dans <code>authorized_keys</code> d'options comme <code>from="10.10.10.30"</code> (adresse source obligatoire) ou <code>restrict</code> (aucun tunnel ni terminal).</p></div>

<h2>8. Se protéger de la force brute : fail2ban</h2>
<p>Tout serveur SSH joignable depuis Internet reçoit en permanence des tentatives de connexion automatisées. Avec les mots de passe désactivés, elles échouent, mais elles encombrent le journal et consomment des ressources. <strong>fail2ban</strong> surveille les échecs d'authentification et <strong>bannit</strong> temporairement, par une règle de pare-feu, les adresses qui dépassent un seuil.</p>
<p>Sur Debian 12 et 13, en l'absence de rsyslog (voir m03-c04), il n'existe pas de fichier <code>/var/log/auth.log</code> : fail2ban doit lire le journal de systemd. Le paquet de Debian 13 le prévoit déjà dans <code>/etc/fail2ban/jail.d/defaults-debian.conf</code>, qui active aussi la prison sshd ; on le répète par <code>backend = systemd</code> dans la configuration locale pour ne pas dépendre de ce fichier.</p>
<pre><code class="lang-bash">sudo apt install fail2ban
sudoedit /etc/fail2ban/jail.local      # créer la configuration locale ci-dessous
sudo systemctl restart fail2ban
sudo fail2ban-client status sshd       # état de la prison sshd : échecs et adresses bannies
sudo fail2ban-client set sshd unbanip 203.0.113.50   # lever un bannissement</code></pre>
<pre><code class="lang-text"># /etc/fail2ban/jail.local
[DEFAULT]
# durée du bannissement, fenêtre d'observation et nombre d'échecs tolérés
bantime  = 1h
findtime = 10m
maxretry = 5
# ne jamais bannir la machine elle-même ni le VLAN d'administration
ignoreip = 127.0.0.1/8 ::1 10.10.99.0/24

[sshd]
enabled = true
backend = systemd</code></pre>
<p>Ne modifiez pas <code>/etc/fail2ban/jail.conf</code>, remplacé lors des mises à jour : les fichiers <code>jail.local</code> et <code>jail.d/*.conf</code> le surchargent. La directive <code>ignoreip</code> évite de bannir les administrateurs, mais un attaquant qui se trouverait dans ce réseau ne serait pas bloqué non plus : fail2ban réduit le bruit et ralentit les attaques, il ne remplace ni les clés, ni le filtrage par pare-feu.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Un matin, un technicien de l'agence de Grenoble ne parvient plus à se connecter à un serveur du siège : « Connection refused » ou délai dépassé, alors que ses collègues de Lyon y accèdent. Le technicien du siège interroge fail2ban : <code>sudo fail2ban-client status sshd</code> liste l'adresse de l'agence, bannie depuis 8 h 02. Le journal (<code>journalctl -u ssh --since today</code>) montre cinq échecs depuis cette adresse : un script de copie de l'agence utilisait encore un ancien compte supprimé. Comme toute l'agence sort par la même adresse, un seul script fautif a bloqué tout le monde. L'adresse est débannie, le script est corrigé et le réseau de l'agence ajouté à <code>ignoreip</code>, en contrepartie d'un filtrage par pare-feu qui n'autorise SSH que depuis les réseaux de l'entreprise.</p></div>

<h2>Conclusion</h2>
<p>SSH chiffre toute la session sur le port TCP 22 et authentifie les deux extrémités : le serveur par sa clé d'hôte, dont l'empreinte se vérifie à la première connexion puis est mémorisée dans <code>known_hosts</code>, et l'utilisateur, de préférence par une paire de clés ed25519 protégée par une phrase de passe, dont la clé publique est déposée dans <code>~/.ssh/authorized_keys</code> avec des droits stricts. Le client OpenSSH intégré à Windows offre les mêmes commandes. Le serveur se durcit dans <code>/etc/ssh/sshd_config.d/</code> : <code>PermitRootLogin no</code>, <code>PasswordAuthentication no</code>, <code>AllowUsers</code>, toujours testés avec <code>sshd -t</code> et une seconde session avant de fermer la première. <code>scp</code>, <code>sftp</code> et <code>rsync</code> transfèrent les fichiers, les tunnels <code>-L</code> transportent d'autres connexions, <code>~/.ssh/config</code> simplifie le quotidien et fail2ban, branché sur le journal de systemd, écarte les attaques par force brute. Vous disposez désormais de toutes les bases pour administrer un serveur Linux ; le module m04 vous apprend à automatiser ces tâches par des scripts.</p>
`,
  resume: [
    "SSH chiffre la session, en garantit l'intégrité et authentifie serveur et utilisateur ; il utilise le port TCP 22 ; sur Debian, le service s'appelle ssh.",
    "À la première connexion, comparer l'empreinte affichée avec celle du serveur (ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub) ; la clé est ensuite mémorisée dans ~/.ssh/known_hosts.",
    "Un avertissement REMOTE HOST IDENTIFICATION HAS CHANGED impose d'établir la cause avant ssh-keygen -R ; ne jamais utiliser StrictHostKeyChecking=no, préférer accept-new dans les scripts.",
    "ssh-keygen -t ed25519 crée une clé privée (à protéger par une phrase de passe) et une clé publique ; ssh-copy-id dépose la clé publique dans ~/.ssh/authorized_keys.",
    "sshd ignore authorized_keys si ~/.ssh n'est pas en 700 et le fichier en 600 ; ssh-agent et ssh-add évitent de retaper la phrase de passe.",
    "Windows 10 et 11 intègrent ssh, scp, sftp et ssh-keygen ; sans ssh-copy-id, on envoie la clé avec Get-Content et une commande ssh ; le service ssh-agent est désactivé par défaut.",
    "Durcissement dans /etc/ssh/sshd_config.d/*.conf, prioritaire car inclus en tête et première valeur retenue : PermitRootLogin no, PasswordAuthentication no, AllowUsers.",
    "Avant de recharger : sudo sshd -t, vérifier la configuration effective avec sshd -T, garder une session ouverte et tester les clés de chaque compte autorisé, y compris le compte de secours.",
    "scp et sftp transfèrent à travers SSH (scp -P pour le port) ; rsync ne transfère que les différences ; barre oblique finale et --delete à tester avec --dry-run.",
    "ssh -L port_local:destination:port ouvre un tunnel local, la destination étant vue depuis le serveur ; -N sans shell ; -J pour rebondir par un serveur intermédiaire.",
    "~/.ssh/config définit des alias (HostName, User, IdentityFile, LocalForward) ; BatchMode=yes pour les scripts.",
    "fail2ban bannit les adresses après plusieurs échecs ; sur Debian 12 et 13, la prison sshd doit utiliser backend = systemd ; configuration dans jail.local avec ignoreip."
  ],
  glossaire: [
    { terme: "SSH (Secure Shell)", definition: "Protocole d'accès à distance chiffré, sur le port TCP 22, qui authentifie le serveur et l'utilisateur." },
    { terme: "sshd", definition: "Programme serveur SSH d'OpenSSH ; sous Debian, il est géré par le service systemd ssh." },
    { terme: "Clé d'hôte", definition: "Paire de clés propre à un serveur SSH, qui lui permet de prouver son identité aux clients." },
    { terme: "Empreinte (fingerprint)", definition: "Résumé court d'une clé publique, affiché pour la vérifier visuellement, par exemple SHA256:..." },
    { terme: "known_hosts", definition: "Fichier du client qui mémorise les clés d'hôte des serveurs déjà acceptés." },
    { terme: "Paire de clés", definition: "Clé privée gardée secrète par son propriétaire et clé publique distribuée, utilisées pour l'authentification asymétrique." },
    { terme: "authorized_keys", definition: "Fichier ~/.ssh/authorized_keys d'un compte sur le serveur, listant les clés publiques autorisées à s'y connecter." },
    { terme: "Phrase de passe", definition: "Secret qui chiffre la clé privée sur le disque du client." },
    { terme: "Agent SSH", definition: "Programme qui conserve en mémoire les clés privées déchiffrées pour la durée d'une session de travail." },
    { terme: "Homme du milieu (man-in-the-middle)", definition: "Attaque où un tiers s'intercale entre client et serveur pour lire ou modifier les échanges." },
    { terme: "Tunnel SSH", definition: "Connexion TCP transportée dans le canal chiffré d'une session SSH, par exemple par une redirection de port locale (-L)." },
    { terme: "rsync", definition: "Outil de synchronisation de fichiers qui ne transfère que les différences, généralement à travers SSH." },
    { terme: "SFTP", definition: "Protocole de transfert de fichiers fonctionnant à l'intérieur d'une session SSH." },
    { terme: "fail2ban", definition: "Outil qui surveille les échecs d'authentification et bannit temporairement les adresses abusives par une règle de pare-feu." }
  ],
  videos: [
    { type: "chaine", titre: "Xavki", detail: "Série de vidéos en français sur SSH : clés, configuration du client, tunnels et durcissement." },
    { type: "recherche", titre: "SSH authentification par clé ed25519 ssh-copy-id tutoriel", detail: "Suivre la création et l'installation d'une paire de clés de bout en bout." },
    { type: "recherche", titre: "sécuriser serveur SSH Debian PermitRootLogin PasswordAuthentication", detail: "Voir le durcissement de sshd et la méthode pour ne pas perdre l'accès." },
    { type: "recherche", titre: "tunnel SSH redirection de port local -L explication", detail: "Comprendre les redirections de port avec des schémas et une démonstration." },
    { type: "recherche", titre: "fail2ban Debian ssh configuration jail.local", detail: "Installer fail2ban, lire l'état d'une prison et lever un bannissement." },
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels en français sur le client OpenSSH de Windows, rsync et l'administration Linux à distance." }
  ]
});

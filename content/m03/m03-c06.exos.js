COURSE.registerExos({
  id: "m03-c06",
  exercices: [
    {
      titre: "Première connexion et changement de clé d'hôte",
      niveau: 1,
      enonce: `
<p><strong>Situation A.</strong> Depuis PC-SIE-001, <code>adm.dupont</code> se connecte pour la première fois à SRV-SUP01, nouveau serveur de supervision installé hier :</p>
<pre class="terminal">PS C:&#92;Users&#92;adm.dupont&gt; ssh adm.dupont@10.10.10.40
The authenticity of host '10.10.10.40 (10.10.10.40)' can't be established.
ED25519 key fingerprint is SHA256:p7Lk2RfW9cQ0xVb3nY6tH1mZ8sJ4dA5eG0uK2oI7rTw.
This key is not known by any other names.
Are you sure you want to continue connecting (yes/no/[fingerprint])?</pre>
<p><strong>Situation B.</strong> Lundi matin, il se connecte à SRV-LNX01, qu'il administre depuis des mois :</p>
<pre class="terminal">PS C:&#92;Users&#92;adm.dupont&gt; ssh adm.dupont@10.10.10.30
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
@    WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!     @
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
IT IS POSSIBLE THAT SOMEONE IS DOING SOMETHING NASTY!
Someone could be eavesdropping on you right now (man-in-the-middle attack)!
It is also possible that a host key has just been changed.
The fingerprint for the ED25519 key sent by the remote host is
SHA256:Bv8nQ3tZ1kL6wE0rY4uI9oP2aS7dF5gH3jK1lM6nX0c.
Please contact your system administrator.
Add correct host key in C:&#92;&#92;Users&#92;&#92;adm.dupont/.ssh/known_hosts to get rid of this message.
Offending ED25519 key in C:&#92;&#92;Users&#92;&#92;adm.dupont/.ssh/known_hosts:3
Host key verification failed.</pre>
<ol>
  <li>Situation A : que doit faire <code>adm.dupont</code> avant de répondre ? Avec quelle commande, lancée où, obtient-il la valeur de référence ? Que se passe-t-il une fois qu'il a répondu <code>yes</code> ?</li>
  <li>Situation B : quelles sont les deux familles de causes possibles ? Quelle information indique la ligne de <code>known_hosts</code> concernée ?</li>
  <li>Décrivez la démarche complète de la situation B dans deux cas : (a) le collègue de permanence confirme que SRV-LNX01 a été réinstallé ce week-end ; (b) personne n'a touché au serveur.</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Comparer l'empreinte</strong> affichée avec celle du serveur, obtenue par un canal sûr : sur la console de l'hyperviseur (ou dans la documentation d'installation), <code>ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub</code>. Les deux empreintes <code>SHA256:...</code> doivent être identiques au caractère près. Après <code>yes</code>, la clé d'hôte est enregistrée dans <code>C:&#92;Users&#92;adm.dupont&#92;.ssh&#92;known_hosts</code> ; aux connexions suivantes, le client la compare silencieusement à celle que présente le serveur.</li>
  <li>Cause <strong>légitime</strong> : serveur réinstallé, clés d'hôte régénérées, adresse IP réattribuée à une autre machine. Ou <strong>attaque de l'homme du milieu</strong> : un tiers s'intercale pour capturer les identifiants. Le message indique que l'ancienne clé mémorisée est à la <strong>ligne 3</strong> du fichier <code>known_hosts</code>. Le client refuse de se connecter : c'est la protection qui fonctionne.</li>
  <li><strong>(a) Réinstallation confirmée</strong> : relever, depuis la console, la nouvelle empreinte avec <code>ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub</code> ; vérifier qu'elle correspond à celle du message (<code>SHA256:Bv8n...</code>) ; retirer l'ancienne clé, puis se reconnecter et comparer l'empreinte proposée avant de répondre <code>yes</code> :
<pre><code class="lang-powershell">ssh-keygen -R 10.10.10.30
ssh adm.dupont@10.10.10.30</code></pre>
  <strong>(b) Aucune intervention</strong> : ne pas se connecter, ne pas supprimer l'ancienne clé, et ne surtout pas saisir de mot de passe. Prévenir le responsable sécurité, vérifier depuis la console que les clés d'hôte du serveur n'ont pas changé (l'empreinte de la console doit alors être différente de celle du message, ce qui confirme qu'une autre machine répond à la place du serveur), et rechercher sur le réseau quelle machine répond à l'adresse 10.10.10.30.</li>
</ol>
<p>Les empreintes de cet exercice sont fictives ; le texte de l'avertissement est représentatif de celui d'OpenSSH.</p>
<p><strong>Erreurs fréquentes</strong> : répondre <code>yes</code> sans comparer ; « régler » le message par <code>ssh-keygen -R</code> sans enquête ; ajouter <code>-o StrictHostKeyChecking=no</code>, qui accepterait n'importe quelle clé, y compris celle d'un usurpateur.</p>`
    },
    {
      titre: "Qui détient quel fichier, avec quels droits ?",
      niveau: 1,
      enonce: `
<p>Pour l'authentification par clé d'<code>adm.dupont</code> depuis PC-SIE-001 vers SRV-LNX01, complétez le tableau : sur quelle machine se trouve chaque fichier, qui doit pouvoir le lire, et à quoi il sert.</p>
<table>
  <thead><tr><th>Fichier</th><th>Machine</th><th>Droits attendus</th><th>Rôle</th></tr></thead>
  <tbody>
    <tr><td><code>~/.ssh/id_ed25519</code></td><td>?</td><td>?</td><td>?</td></tr>
    <tr><td><code>~/.ssh/id_ed25519.pub</code></td><td>?</td><td>?</td><td>?</td></tr>
    <tr><td><code>~/.ssh/known_hosts</code></td><td>?</td><td>?</td><td>?</td></tr>
    <tr><td><code>~adm.dupont/.ssh/</code></td><td>?</td><td>?</td><td>?</td></tr>
    <tr><td><code>~adm.dupont/.ssh/authorized_keys</code></td><td>?</td><td>?</td><td>?</td></tr>
    <tr><td><code>/etc/ssh/ssh_host_ed25519_key</code></td><td>?</td><td>?</td><td>?</td></tr>
    <tr><td><code>/etc/ssh/sshd_config.d/50-durcissement.conf</code></td><td>?</td><td>?</td><td>?</td></tr>
    <tr><td><code>~/.ssh/config</code></td><td>?</td><td>?</td><td>?</td></tr>
  </tbody>
</table>
<p>Questions complémentaires : (1) l'administrateur de SRV-SUP01 vous demande « votre clé » pour vous donner accès : quel fichier lui transmettez-vous ? (2) Un collègue vous propose d'utiliser sa clé privée « pour gagner du temps » : que répondez-vous ? (3) À quoi sert la phrase de passe de la clé ?</p>`,
      correction: `
<table>
  <thead><tr><th>Fichier</th><th>Machine</th><th>Droits attendus</th><th>Rôle</th></tr></thead>
  <tbody>
    <tr><td><code>~/.ssh/id_ed25519</code></td><td>poste client</td><td>lisible par son seul propriétaire (600)</td><td>clé <strong>privée</strong>, ne quitte jamais le poste ; signe le défi envoyé par le serveur</td></tr>
    <tr><td><code>~/.ssh/id_ed25519.pub</code></td><td>poste client</td><td>peut être lue par tous</td><td>clé <strong>publique</strong>, copiée sur les serveurs</td></tr>
    <tr><td><code>~/.ssh/known_hosts</code></td><td>poste client</td><td>propriétaire</td><td>clés d'hôte des serveurs déjà acceptés</td></tr>
    <tr><td><code>~adm.dupont/.ssh/</code></td><td>serveur</td><td><code>700</code>, propriétaire adm.dupont</td><td>répertoire des fichiers SSH du compte</td></tr>
    <tr><td><code>~adm.dupont/.ssh/authorized_keys</code></td><td>serveur</td><td><code>600</code>, propriétaire adm.dupont</td><td>une ligne par clé publique autorisée à se connecter à ce compte</td></tr>
    <tr><td><code>/etc/ssh/ssh_host_ed25519_key</code></td><td>serveur</td><td>root seulement</td><td>clé privée d'hôte : prouve l'identité du serveur (sa partie <code>.pub</code> donne l'empreinte)</td></tr>
    <tr><td><code>/etc/ssh/sshd_config.d/50-durcissement.conf</code></td><td>serveur</td><td>appartient à root, modifiable par lui seul</td><td>réglages du serveur SSH, prioritaires sur <code>sshd_config</code></td></tr>
    <tr><td><code>~/.ssh/config</code></td><td>poste client</td><td>propriétaire</td><td>alias et paramètres de connexion du client</td></tr>
  </tbody>
</table>
<p>Sous Windows, les fichiers du client sont dans <code>C:&#92;Users&#92;adm.dupont&#92;.ssh&#92;</code>. Les droits <code>700</code> et <code>600</code> côté serveur ne sont pas une recommandation de confort : avec <code>StrictModes yes</code> (valeur par défaut), <code>sshd</code> ignore <code>authorized_keys</code> si le fichier, <code>~/.ssh</code> ou le répertoire personnel sont modifiables par d'autres que leur propriétaire.</p>
<p><strong>Questions complémentaires</strong> : (1) la clé <strong>publique</strong>, <code>id_ed25519.pub</code> ; elle ne permet pas de se connecter à votre place. (2) Refus : une clé privée est personnelle. La partager supprime toute traçabilité (on ne sait plus qui s'est connecté) et oblige, au départ de l'un, à changer la clé de tous. (3) Elle <strong>chiffre la clé privée sur le disque</strong> : en cas de vol du poste, la clé reste inutilisable sans elle. L'agent SSH évite de la retaper à chaque connexion.</p>
<p><strong>Erreurs fréquentes</strong> : envoyer la clé privée par courriel ; placer <code>authorized_keys</code> sur le poste client ; croire que <code>known_hosts</code> contient les clés des utilisateurs.</p>`
    },
    {
      titre: "Clé refusée et mot de passe toujours accepté : trouver les causes",
      niveau: 2,
      enonce: `
<p><strong>Problème 1.</strong> <code>adm.dupont</code> a déposé sa clé publique sur SRV-LNX01, mais le serveur lui demande toujours son mot de passe. Extrait du mode verbeux et constats sur le serveur :</p>
<pre class="terminal">PS C:&#92;Users&#92;adm.dupont&gt; ssh -v adm.dupont@10.10.10.30
debug1: Offering public key: C:&#92;&#92;Users&#92;&#92;adm.dupont/.ssh/id_ed25519 ED25519 SHA256:Rk4fT8pW2nQ6vX0bZ3cY7mL1sD5hJ9gE2uA4oK8iN3q agent
debug1: Authentications that can continue: publickey,password
debug1: Next authentication method: password
adm.dupont@10.10.10.30's password:</pre>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ ls -ld ~ ~/.ssh ~/.ssh/authorized_keys
drwx------ 5 adm.dupont adm.dupont 4096 Nov 21 10:02 /home/adm.dupont
drwxrwxr-x 2 adm.dupont adm.dupont 4096 Nov 21 10:05 /home/adm.dupont/.ssh
-rw-rw-r-- 1 adm.dupont adm.dupont   96 Nov 21 10:05 /home/adm.dupont/.ssh/authorized_keys
adm.dupont@SRV-LNX01:~$ journalctl -u ssh -n 1
Nov 21 10:07:12 SRV-LNX01 sshd-session[3512]: Authentication refused: bad ownership or modes for directory /home/adm.dupont/.ssh</pre>
<p><strong>Problème 2.</strong> Sur un autre serveur Debian 13 repris d'un prestataire, l'administrateur a ajouté à la fin de <code>/etc/ssh/sshd_config</code> les lignes <code>PasswordAuthentication no</code> et <code>PermitRootLogin no</code>, puis rechargé le service. Pourtant :</p>
<pre class="terminal">adm.dupont@SRV-CLIENT:~$ ls /etc/ssh/sshd_config.d/
10-prestataire.conf
adm.dupont@SRV-CLIENT:~$ cat /etc/ssh/sshd_config.d/10-prestataire.conf
PasswordAuthentication yes
PermitRootLogin yes
adm.dupont@SRV-CLIENT:~$ sudo sshd -T | grep -Ei '^(permitrootlogin|passwordauthentication) '
permitrootlogin yes
passwordauthentication yes</pre>
<ol>
  <li>Problème 1 : quelle est la cause exacte ? Comment le message de journal et les droits l'établissent-ils ? Corrigez.</li>
  <li>Problème 2 : expliquez pourquoi les lignes ajoutées n'ont aucun effet. Si l'administrateur crée en plus un fichier <code>50-durcissement.conf</code> sans toucher au fichier du prestataire, le problème est-il réglé ?</li>
  <li>Écrivez la correction complète du problème 2, avec les contrôles et les précautions.</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Cause</strong> : <code>~/.ssh</code> est en <code>775</code> (<code>drwxrwxr-x</code>) et <code>authorized_keys</code> en <code>664</code> : modifiables par le groupe. Avec <code>StrictModes yes</code>, <code>sshd</code> refuse alors d'utiliser <code>authorized_keys</code>, puisqu'un autre compte pourrait y ajouter sa propre clé. Le journal le dit explicitement (« bad ownership or modes for directory »), et le client, après avoir proposé sa clé (<code>Offering public key</code>), passe au mot de passe. Correction, sur le serveur :
<pre><code class="lang-bash">chmod 700 ~/.ssh
chmod 600 ~/.ssh/authorized_keys
ls -ld ~/.ssh ~/.ssh/authorized_keys</code></pre>
  Nouvelle connexion : seule la phrase de passe de la clé est demandée (ou rien si la clé est chargée dans l'agent). Ce genre de droits vient souvent d'une création manuelle avec un umask 002.</li>
  <li><strong>Problème 2</strong> : <code>sshd_config</code> commence sur Debian par <code>Include /etc/ssh/sshd_config.d/*.conf</code>, et pour la plupart des directives, <code>sshd</code> retient la <strong>première valeur rencontrée</strong>. Les valeurs du prestataire, lues en premier, l'emportent sur les lignes ajoutées à la fin du fichier principal ; <code>sshd -T</code>, qui affiche la configuration <strong>effective</strong>, le confirme. Créer <code>50-durcissement.conf</code> ne suffit pas : les fichiers inclus sont lus dans l'ordre de leur nom, <code>10-prestataire.conf</code> passe avant <code>50-durcissement.conf</code> et ses valeurs restent les premières rencontrées. Il faut retirer le fichier du prestataire.</li>
  <li><strong>Correction</strong>, avec une session ouverte conservée pendant toute l'opération et, sur une VM, une capture instantanée préalable :
<pre><code class="lang-bash"># 0. Vérifier AVANT tout que la connexion par clé fonctionne pour chaque compte qui devra se connecter
# 1. Mettre de côté le fichier du prestataire (le nom .bak ne correspond plus au motif *.conf)
sudo mv /etc/ssh/sshd_config.d/10-prestataire.conf /root/10-prestataire.conf.bak
# 2. Retirer les lignes ajoutées à la fin de sshd_config, puis écrire les réglages au bon endroit
sudoedit /etc/ssh/sshd_config
sudoedit /etc/ssh/sshd_config.d/50-durcissement.conf
#    PermitRootLogin no
#    PasswordAuthentication no
#    KbdInteractiveAuthentication no
#    PubkeyAuthentication yes
# 3. Contrôler
sudo sshd -t
sudo sshd -T | grep -Ei '^(permitrootlogin|passwordauthentication|kbdinteractiveauthentication) '
# 4. Appliquer sans couper les sessions ouvertes
sudo systemctl reload ssh</code></pre>
  Puis, depuis une <strong>nouvelle</strong> fenêtre, sans fermer la session actuelle : connexion par clé réussie, et <code>ssh -o PubkeyAuthentication=no adm.dupont@SRV-CLIENT</code> refusé avec <code>Permission denied (publickey)</code>. Si la nouvelle connexion échoue, on corrige depuis la session restée ouverte.</li>
</ol>
<p>Les extraits de journal et de mode verbeux sont représentatifs ; les empreintes sont fictives.</p>
<p><strong>Erreurs fréquentes</strong> : modifier <code>sshd_config</code> directement en ignorant <code>sshd_config.d</code> ; ne pas vérifier la configuration effective avec <code>sshd -T</code> ; réparer le problème 1 en désactivant <code>StrictModes</code> au lieu de corriger les droits ; recharger <code>ssh</code> puis fermer sa session avant d'avoir testé.</p>`
    },
    {
      titre: "Transférer des fichiers et ouvrir des tunnels",
      niveau: 2,
      enonce: `
<p>Depuis le poste d'administration, écrivez la commande correspondant à chaque besoin (le compte est toujours <code>adm.dupont</code>).</p>
<ol>
  <li>Envoyer <code>rapport.csv</code> dans <code>/tmp</code> sur SRV-LNX01.</li>
  <li>La même chose si le serveur écoutait sur le port 2222.</li>
  <li>Récupérer <code>/var/log/nginx/error.log</code> de SRV-LNX01 dans le répertoire courant.</li>
  <li>Publier le fichier local <code>index.html</code> dans <code>/var/www/tournees</code> (appartenant à root) sur SRV-LNX01.</li>
  <li>Depuis SRV-LNX01, faire de <code>/srv/copies/tournees/</code> sur SRV-SAV01 (10.10.10.50) une copie exacte de <code>/var/www/tournees/</code>, fichiers supprimés compris, en simulant d'abord.</li>
  <li>Qu'obtiendrait-on avec la source <code>/var/www/tournees</code> (sans barre oblique finale) ?</li>
  <li>Afficher dans le navigateur du poste l'interface web de la carte d'administration à distance (BMC) de l'hyperviseur SRV-HV01 (10.10.99.21, HTTPS port 443), que le poste ne peut pas joindre directement mais que SRV-LNX01 peut joindre.</li>
  <li>Se connecter en SSH à SRV-SUP01 (10.10.10.40) en rebondissant par SRV-LNX01.</li>
  <li>Écrire le fichier <code>~/.ssh/config</code> qui permet ensuite de taper simplement <code>ssh srv-lnx01</code> et <code>ssh -N hv-tunnel</code>.</li>
</ol>`,
      correction: `
<pre><code class="lang-bash">scp rapport.csv adm.dupont@10.10.10.30:/tmp/                          # 1
scp -P 2222 rapport.csv adm.dupont@10.10.10.30:/tmp/                  # 2 : -P majuscule pour scp
scp adm.dupont@10.10.10.30:/var/log/nginx/error.log .                 # 3
scp index.html adm.dupont@10.10.10.30:/tmp/                           # 4a : dépôt là où le compte peut écrire
ssh adm.dupont@10.10.10.30                                            # 4b : puis, sur le serveur :
sudo mv /tmp/index.html /var/www/tournees/
rsync -av --dry-run --delete /var/www/tournees/ adm.dupont@10.10.10.50:/srv/copies/tournees/   # 5a : simulation
rsync -av --delete /var/www/tournees/ adm.dupont@10.10.10.50:/srv/copies/tournees/             # 5b : réel
ssh -N -L 8443:10.10.99.21:443 adm.dupont@10.10.10.30                # 7 : puis https://localhost:8443
ssh -J adm.dupont@10.10.10.30 adm.dupont@10.10.10.40                  # 8</code></pre>
<ul>
  <li><strong>3</strong> : la lecture de <code>error.log</code> suppose qu'<code>adm.dupont</code> ait le droit de lire ce fichier sur le serveur (il appartient au groupe <code>adm</code> dans la configuration de logrotate de Debian, et <code>adm.dupont</code> en est membre depuis m03-c04).</li>
  <li><strong>4</strong> : <code>scp</code> écrit avec les droits du compte distant ; on dépose dans <code>/tmp</code> puis on déplace avec <code>sudo</code>. <code>mv</code> conserve le propriétaire du fichier (adm.dupont) : vérifiez qu'il convient pour une page web, ou ajustez avec <code>chown</code>.</li>
  <li><strong>5</strong> : la barre oblique finale de la source copie le <em>contenu</em> ; <code>--delete</code> supprime de la destination ce qui n'existe plus à la source, d'où la simulation préalable. rsync doit être installé sur les deux serveurs.</li>
  <li><strong>6</strong> : sans barre oblique, c'est le répertoire lui-même qui est copié : on obtient <code>/srv/copies/tournees/tournees/</code>, et <code>--delete</code> pourrait supprimer tout ce qui était déjà dans <code>/srv/copies/tournees/</code> hors de ce sous-répertoire.</li>
  <li><strong>7</strong> : la destination <code>10.10.99.21:443</code> est vue <strong>depuis SRV-LNX01</strong> ; <code>-N</code> n'ouvre pas de shell. Ce tunnel contourne le filtrage du pare-feu : son usage doit être conforme à la politique de sécurité.</li>
</ul>
<p><strong>9.</strong> Fichier <code>~/.ssh/config</code> (sous Windows, <code>C:&#92;Users&#92;adm.dupont&#92;.ssh&#92;config</code>) :</p>
<pre><code class="lang-text">Host srv-lnx01
    HostName 10.10.10.30
    User adm.dupont
    IdentityFile ~/.ssh/id_ed25519

Host hv-tunnel
    HostName 10.10.10.30
    User adm.dupont
    LocalForward 8443 10.10.99.21:443

Host *
    ServerAliveInterval 60</code></pre>
<p>Le bloc générique <code>Host *</code> est placé en dernier : comme pour le serveur, la première valeur trouvée l'emporte.</p>
<p><strong>Erreurs fréquentes</strong> : <code>scp -p 2222</code> (en minuscule, <code>-p</code> préserve les dates et le port reste 22) ; copier directement dans <code>/var/www</code> sans droits ; oublier la barre oblique finale avec <code>--delete</code> ; croire que l'adresse de destination d'un tunnel <code>-L</code> est vue depuis le poste.</p>`
    },
    {
      titre: "Durcir SRV-LNX01 et automatiser une sauvegarde par SSH",
      niveau: 3,
      enonce: `
<p>Le responsable informatique de Transports Durand fixe les règles suivantes pour SRV-LNX01 :</p>
<ul>
  <li>connexion SSH uniquement par clé, jamais en root, jamais par mot de passe ;</li>
  <li>seuls <code>adm.dupont</code> et le compte de secours <code>admlocal</code> peuvent se connecter ;</li>
  <li>chaque nuit, SRV-SAV01 (10.10.10.50) doit récupérer par rsync le contenu de <code>/var/www/tournees/</code> avec un compte dédié <code>svc-sauvegarde</code>, qui ne doit pouvoir se connecter que depuis SRV-SAV01, sans terminal ni tunnel ;</li>
  <li>trois échecs d'authentification au plus par connexion, 30 secondes pour s'authentifier ;</li>
  <li>les adresses qui multiplient les échecs sont bannies une heure, sauf le VLAN d'administration (10.10.99.0/24).</li>
</ul>
<p>Rédigez la procédure complète et ordonnée : comptes et clés (y compris côté SRV-SAV01), fichier de durcissement de <code>sshd</code>, ordre des tests, configuration de fail2ban. Expliquez comment le script de SRV-SAV01 gère la clé d'hôte de SRV-LNX01 lors de sa toute première connexion, et pourquoi ses connexions ne doivent jamais rester bloquées sur une question.</p>`,
      correction: `
<p><strong>1. Préparation</strong> : capture instantanée de la VM ; une session SSH ouverte en <code>adm.dupont</code> que l'on ne ferme qu'à la fin ; accès à la console de l'hyperviseur.</p>
<p><strong>2. Clés des administrateurs</strong> (sur le poste, PowerShell), pour <code>adm.dupont</code> puis pour <code>admlocal</code>, encore par mot de passe à ce stade :</p>
<pre><code class="lang-powershell">ssh-keygen -t ed25519 -C "adm.dupont@PC-SIE-001"
Get-Content "$env:USERPROFILE&#92;.ssh&#92;id_ed25519.pub" | ssh adm.dupont@10.10.10.30 "mkdir -p ~/.ssh &amp;&amp; chmod 700 ~/.ssh &amp;&amp; cat &gt;&gt; ~/.ssh/authorized_keys &amp;&amp; chmod 600 ~/.ssh/authorized_keys"
Get-Content "$env:USERPROFILE&#92;.ssh&#92;id_ed25519.pub" | ssh admlocal@10.10.10.30 "mkdir -p ~/.ssh &amp;&amp; chmod 700 ~/.ssh &amp;&amp; cat &gt;&gt; ~/.ssh/authorized_keys &amp;&amp; chmod 600 ~/.ssh/authorized_keys"
ssh adm.dupont@10.10.10.30 "hostname"
ssh admlocal@10.10.10.30 "hostname"</code></pre>
<p>Les deux dernières commandes doivent réussir <strong>sans mot de passe de compte</strong> (seule la phrase de passe de la clé, ou rien si l'agent la détient). En production, le compte de secours aurait idéalement sa propre clé, conservée dans le coffre-fort du service.</p>
<p><strong>3. Compte de service sur SRV-LNX01</strong> : un compte sans mot de passe utilisable ; un shell est nécessaire, car rsync lance une commande à distance :</p>
<pre><code class="lang-bash">sudo useradd --system --create-home --home-dir /var/lib/svc-sauvegarde --shell /bin/bash svc-sauvegarde
sudo mkdir -p /var/lib/svc-sauvegarde/.ssh
sudo chmod 700 /var/lib/svc-sauvegarde/.ssh</code></pre>
<p><strong>4. Clé du compte de service, côté SRV-SAV01</strong> (compte local <code>svc-sauvegarde</code> supposé existant sur SRV-SAV01). La clé n'a pas de phrase de passe (deux appuis sur Entrée à la question) : c'est acceptable pour un compte de service limité, et indispensable pour une tâche nocturne. Son fichier <code>~/.ssh/config</code> rend les connexions non interactives :</p>
<pre><code class="lang-bash">sudo -u svc-sauvegarde ssh-keygen -t ed25519 -C "svc-sauvegarde@SRV-SAV01"
sudo -u svc-sauvegarde cat /var/lib/svc-sauvegarde/.ssh/id_ed25519.pub   # à transmettre à l'administrateur de SRV-LNX01</code></pre>
<pre><code class="lang-text"># ~svc-sauvegarde/.ssh/config sur SRV-SAV01
Host srv-lnx01
    HostName 10.10.10.30
    User svc-sauvegarde
    IdentityFile ~/.ssh/id_ed25519
    BatchMode yes
    StrictHostKeyChecking accept-new</code></pre>
<p>Le chemin du répertoire personnel de <code>svc-sauvegarde</code> sur SRV-SAV01 est ici supposé identique ; adaptez-le. <code>BatchMode yes</code> fait échouer la connexion au lieu de poser une question (mot de passe, phrase de passe) qu'aucun humain ne verrait la nuit : le script s'arrête avec une erreur visible au lieu de rester bloqué. <code>StrictHostKeyChecking accept-new</code> accepte la clé d'hôte de SRV-LNX01 à la <strong>toute première</strong> connexion seulement, puis refuse tout changement ultérieur. Mieux encore : l'administrateur fait cette première connexion lui-même, après avoir comparé l'empreinte avec celle relevée en console sur SRV-LNX01, ce qui prépare le <code>known_hosts</code> du compte avec une clé vérifiée.</p>
<p><strong>5. Clé publique dans authorized_keys</strong>, sur SRV-LNX01, préfixée des restrictions (une seule ligne ; la clé est abrégée ici) :</p>
<pre><code class="lang-text">from="10.10.10.50",restrict ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAA...abrégée... svc-sauvegarde@SRV-SAV01</code></pre>
<pre><code class="lang-bash">sudoedit /var/lib/svc-sauvegarde/.ssh/authorized_keys
sudo chown -R svc-sauvegarde:svc-sauvegarde /var/lib/svc-sauvegarde/.ssh
sudo chmod 600 /var/lib/svc-sauvegarde/.ssh/authorized_keys</code></pre>
<p><code>from=</code> impose l'adresse source ; <code>restrict</code> interdit terminal et tunnels. Test depuis SRV-SAV01 : <code>sudo -u svc-sauvegarde rsync -av --dry-run srv-lnx01:/var/www/tournees/ /srv/copies/tournees/</code>.</p>
<p><strong>6. Durcissement de sshd</strong> sur SRV-LNX01, dans <code>/etc/ssh/sshd_config.d/50-durcissement.conf</code> (après avoir vérifié qu'aucun autre fichier de ce répertoire ne fixe déjà ces directives) :</p>
<pre><code class="lang-text">PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
PubkeyAuthentication yes
AllowUsers adm.dupont admlocal svc-sauvegarde@10.10.10.50
MaxAuthTries 3
LoginGraceTime 30
X11Forwarding no</code></pre>
<pre><code class="lang-bash">sudo sshd -t
sudo sshd -T | grep -Ei '^(permitrootlogin|passwordauthentication|allowusers|maxauthtries|logingracetime) '
sudo systemctl reload ssh</code></pre>
<p><strong>7. Tests, dans une nouvelle fenêtre</strong>, la session de l'étape 1 restant ouverte : <code>ssh adm.dupont@10.10.10.30</code> et <code>ssh admlocal@10.10.10.30</code> réussissent ; <code>ssh -o PubkeyAuthentication=no adm.dupont@10.10.10.30</code> est refusé ; <code>ssh j.martin@10.10.10.30</code> est refusé (absent d'<code>AllowUsers</code>) ; la sauvegarde de test depuis SRV-SAV01 fonctionne ; la même commande lancée depuis une autre machine échoue (<code>from=</code> et <code>AllowUsers</code>). Seulement ensuite, on ferme la première session.</p>
<p><strong>8. fail2ban</strong> :</p>
<pre><code class="lang-bash">sudo apt install fail2ban
sudoedit /etc/fail2ban/jail.local</code></pre>
<pre><code class="lang-text">[DEFAULT]
bantime  = 1h
findtime = 10m
maxretry = 5
ignoreip = 127.0.0.1/8 ::1 10.10.99.0/24

[sshd]
enabled = true
backend = systemd</code></pre>
<pre><code class="lang-bash">sudo systemctl restart fail2ban
sudo fail2ban-client status sshd</code></pre>
<p><code>backend = systemd</code> est indispensable sur Debian 13, où <code>/var/log/auth.log</code> n'existe pas. On ne met pas SRV-SAV01 dans <code>ignoreip</code> : ses connexions réussissent normalement, et un compte de service qui échouerait en boucle doit être remarqué.</p>
<p><strong>Erreurs fréquentes</strong> : désactiver les mots de passe avant d'avoir testé la clé d'<code>admlocal</code> ; écrire <code>AllowUsers</code> en oubliant le compte de service ; donner une phrase de passe à la clé d'une tâche nocturne (elle bloquerait) ou, à l'inverse, laisser sans phrase de passe la clé d'une personne ; utiliser <code>StrictHostKeyChecking=no</code> dans le script ; oublier <code>backend = systemd</code>.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Sur quel port et quel protocole de transport le serveur SSH écoute-t-il par défaut ?", choix: ["UDP 22", "TCP 23", "TCP 22", "TCP 443"], bonne: 2, explication: "SSH fonctionne en client-serveur sur le port TCP 22. Le port 23 est celui de Telnet, qui transmet tout en clair ; 443 est celui de HTTPS ; SSH n'utilise pas UDP." },
      { q: "À la première connexion à un nouveau serveur de production, le client affiche l'empreinte de sa clé et demande confirmation. Que faites-vous ?", choix: ["Vous comparez l'empreinte avec celle obtenue sur la console du serveur par ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub", "Vous répondez yes : c'est un message habituel", "Vous répondez no et vous utilisez Telnet", "Vous ajoutez -o StrictHostKeyChecking=no à la commande, pour ne plus voir ce message lors des prochaines connexions au serveur"], bonne: 0, explication: "L'empreinte se vérifie par un canal sûr (console, documentation d'installation) : c'est ce qui protège contre l'usurpation du serveur. Répondre yes sans vérifier n'est acceptable qu'en laboratoire isolé ; Telnet transmet tout en clair ; StrictHostKeyChecking=no supprime la protection." },
      { q: "Le client affiche WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED pour un serveur habituel. Que faites-vous en premier ?", choix: ["ssh-keygen -R avec le nom du serveur, puis reconnexion immédiate en acceptant la nouvelle clé sans autre vérification", "Vous supprimez tout le fichier known_hosts", "Vous saisissez votre mot de passe pour vérifier", "Vous établissez la cause (réinstallation annoncée ou attaque) avant toute suppression de l'ancienne clé"], bonne: 3, explication: "Le changement peut être légitime ou signaler une attaque de l'homme du milieu : on enquête d'abord, puis on vérifie la nouvelle empreinte. Supprimer la clé sans enquête, vider known_hosts ou saisir un mot de passe donnerait ses identifiants à un éventuel usurpateur." },
      { q: "Un script de copie nocturne doit se connecter à un serveur qu'il n'a jamais contacté. Quelle option de vérification de la clé d'hôte utiliser ?", choix: ["StrictHostKeyChecking=no", "StrictHostKeyChecking=accept-new, ou mieux un known_hosts préparé avec une empreinte vérifiée", "Aucune option : le client OpenSSH répond yes automatiquement quand il ne trouve pas de terminal interactif", "PasswordAuthentication=yes"], bonne: 1, explication: "accept-new accepte la clé à la toute première connexion puis refuse tout changement ; un known_hosts préparé est encore plus sûr. no accepterait n'importe quelle clé, y compris celle d'un usurpateur ; un script ne peut pas répondre à une question ; l'authentification par mot de passe ne concerne pas la clé d'hôte." },
      { q: "Pour obtenir un accès à un serveur, quel fichier transmettez-vous à son administrateur ?", choix: ["~/.ssh/id_ed25519", "~/.ssh/known_hosts", "~/.ssh/id_ed25519.pub", "~/.ssh/config"], bonne: 2, explication: "La clé publique (.pub) est faite pour être distribuée : elle sera ajoutée à authorized_keys. La clé privée ne quitte jamais le poste ; known_hosts contient les clés des serveurs ; config ne contient que des paramètres de connexion." },
      { q: "À quoi sert la phrase de passe demandée par ssh-keygen ?", choix: ["À chiffrer la clé privée sur le disque, pour qu'un voleur du poste ne puisse pas l'utiliser", "À remplacer le mot de passe du compte sur le serveur, qui la vérifie à chaque connexion par clé", "À chiffrer la connexion SSH", "À protéger la clé publique"], bonne: 0, explication: "La phrase de passe protège la clé privée stockée sur le poste. Le chiffrement de la session est assuré par SSH lui-même, la clé publique n'a pas besoin d'être protégée, et la phrase de passe n'est jamais envoyée au serveur." },
      { q: "Votre clé publique est dans authorized_keys, mais le serveur demande toujours votre mot de passe. Que vérifiez-vous en premier ?", choix: ["La version de Windows du poste", "La présence de rsync sur le serveur", "Le port d'écoute du serveur, qui doit être 22 pour l'authentification par clé publique", "Les droits de ~/.ssh (700) et d'authorized_keys (600), puis le journal du serveur"], bonne: 3, explication: "Avec StrictModes yes, sshd ignore authorized_keys si le fichier ou ~/.ssh sont modifiables par d'autres ; sudo journalctl -u ssh en donne la raison. Le port est forcément bon puisque la connexion s'établit ; rsync et la version de Windows sont sans rapport." },
      { q: "Le client OpenSSH de Windows 11 ne fournit pas ssh-copy-id. Comment déposer votre clé publique sur le serveur ?", choix: ["En copiant id_ed25519 dans le dossier partagé du serveur", "En envoyant le contenu de la clé publique dans une commande ssh qui l'ajoute à ~/.ssh/authorized_keys (Get-Content ... | ssh ...)", "En installant PuTTY, seul capable de le faire", "Ce n'est pas possible depuis Windows : il faut ouvrir la console de la VM et y recopier à la main la clé publique dans authorized_keys"], bonne: 1, explication: "Get-Content lit la clé publique et la transmet dans le flux d'entrée de ssh, qui l'ajoute à authorized_keys en créant le répertoire avec les bons droits. On ne copie jamais la clé privée ; PuTTY n'est pas nécessaire avec le client intégré." },
      { q: "Pourquoi écrire les réglages de durcissement dans /etc/ssh/sshd_config.d/50-durcissement.conf plutôt qu'à la fin de sshd_config ?", choix: ["Parce que sshd ne lit pas sshd_config", "Parce que les fichiers .conf sont chiffrés", "Parce que ce répertoire est inclus en tête du fichier principal et que sshd retient la première valeur rencontrée", "Parce que sshd_config est en lecture seule, y compris pour root, et que toute modification y serait refusée par le système"], bonne: 2, explication: "Sur Debian, sshd_config commence par Include /etc/ssh/sshd_config.d/*.conf ; pour la plupart des directives, la première valeur l'emporte. Un fichier dédié est aussi plus lisible et n'est pas concerné par les mises à jour du fichier livré. sshd lit bien sshd_config, qui n'est ni chiffré ni protégé de root." },
      { q: "Vous allez passer PasswordAuthentication à no sur SRV-LNX01. Que faites-vous avant de recharger le service ?", choix: ["Vous testez la clé de chaque compte autorisé, dont admlocal, en gardant une session ouverte", "Rien : sshd refusera de recharger une configuration qui empêcherait toute connexion, ce que vérifie sshd -t", "Vous redémarrez le serveur", "Vous fermez toutes les sessions pour forcer la reconnexion"], bonne: 0, explication: "sshd -t ne vérifie que la syntaxe, pas que vous pourrez encore entrer. Sans clé fonctionnelle pour chaque compte, et sans session ouverte pour corriger, une erreur rend le serveur inaccessible autrement qu'en console. Redémarrer le serveur ou fermer les sessions supprimerait justement le filet de sécurité." },
      { q: "Le serveur écoute sur le port 2222. Quelle commande copie rapport.csv dans /tmp ?", choix: ["scp -p 2222 rapport.csv adm.dupont@10.10.10.30:/tmp/", "scp -P 2222 rapport.csv adm.dupont@10.10.10.30:/tmp/", "scp rapport.csv adm.dupont@10.10.10.30:2222/tmp/", "ssh -p 2222 rapport.csv adm.dupont@10.10.10.30:/tmp/"], bonne: 1, explication: "scp attend le port avec -P majuscule (ssh utilise -p minuscule). Avec scp, -p minuscule préserve les dates et le port reste 22 ; :2222/tmp/ serait compris comme un chemin ; ssh ne copie pas de fichiers." },
      { q: "Quelle est la différence entre rsync -av /var/www/tournees/ dest/ et rsync -av /var/www/tournees dest/ ?", choix: ["Aucune", "La première copie aussi les fichiers cachés", "La seconde ne copie que les fichiers modifiés depuis la dernière synchronisation, la première copie tout", "La première copie le contenu du répertoire dans dest/, la seconde crée dest/tournees/"], bonne: 3, explication: "La barre oblique finale de la source désigne le contenu du répertoire ; sans elle, rsync copie le répertoire lui-même. Les deux formes copient les fichiers cachés et ne transfèrent que les différences. Avec --delete, l'erreur peut supprimer des données : on teste avec --dry-run." },
      { q: "Que fait ssh -N -L 8443:10.10.99.21:443 adm.dupont@10.10.10.30 ?", choix: ["Il ouvre un shell sur 10.10.99.21", "Il ouvre le port 8443 sur SRV-LNX01 pour tout le réseau", "Il ouvre le port 8443 sur le poste ; les connexions y arrivant sont relayées par SRV-LNX01 vers 10.10.99.21:443", "Il change le port d'écoute de sshd"], bonne: 2, explication: "C'est une redirection locale : le port est ouvert sur le poste, et la destination est vue depuis le serveur SSH. -N n'ouvre aucun shell. La configuration de sshd n'est pas modifiée." },
      { q: "Sur Debian 13, fail2ban doit surveiller les échecs SSH. Quel réglage de la prison sshd est indispensable ?", choix: ["backend = systemd, car /var/log/auth.log n'existe pas sans rsyslog", "logpath = /var/log/auth.log", "port = 23", "bantime = 0"], bonne: 0, explication: "Sans rsyslog, les messages de sshd ne sont que dans le journal de systemd : fail2ban doit le lire. Indiquer auth.log ne servirait à rien, le port 23 est celui de Telnet, et un bantime nul supprimerait le bannissement." },
      { q: "Que garantit la directive PermitRootLogin no ?", choix: ["Que root ne peut plus utiliser sudo", "Qu'aucune connexion SSH directe en root n'est possible, ni par mot de passe ni par clé", "Que root ne peut plus se connecter qu'avec une clé, l'authentification par mot de passe lui étant refusée", "Que root est supprimé du système"], bonne: 1, explication: "no interdit toute connexion SSH directe en root. La valeur par défaut d'OpenSSH, prohibit-password, autorise root par clé seulement. La directive ne touche ni à sudo ni à l'existence du compte root." }
    ]
  },
  tp: {
    titre: "Administrer SRV-LNX01 à distance par SSH depuis Windows",
    duree: "2 h 30",
    objectif: "Vérifier l'empreinte du serveur, créer et installer une clé ed25519 depuis le client OpenSSH de Windows, utiliser l'agent et un fichier de configuration client, durcir sshd sans perdre l'accès, transférer des fichiers, ouvrir un tunnel et mettre en place fail2ban.",
    materiel: [
      "La VM SRV-LNX01 (Debian 13) avec nginx et le site tournees du TP de m03-c04, et les comptes adm.dupont, admlocal et j.martin",
      "VirtualBox : carte de la VM en NAT avec une redirection de port de l'hôte 127.0.0.1:2222 vers le port 22 de la VM (en Hyper-V ou Proxmox, utilisez directement l'adresse de la VM et le port 22 dans les commandes)",
      "L'hôte Windows 10 ou 11 avec PowerShell (client OpenSSH intégré), dont une console lancée en administrateur pour l'étape 4",
      "Une capture instantanée prise avant l'étape 6 et l'accès à la console de l'hyperviseur"
    ],
    etapes: [
      { titre: "Vérifier l'empreinte du serveur à la première connexion", html: `
<p>Sur la <strong>console</strong> de la VM, relevez l'empreinte de la clé d'hôte :</p>
<pre><code class="lang-bash">ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub</code></pre>
<p>Sur l'hôte, dans PowerShell, retirez la clé acceptée sans vérification en m03-c01, puis reconnectez-vous :</p>
<pre><code class="lang-powershell">ssh-keygen -R "[127.0.0.1]:2222"
ssh -p 2222 adm.dupont@127.0.0.1
Get-Content "$env:USERPROFILE&#92;.ssh&#92;known_hosts"</code></pre>
<p>Comparez l'empreinte affichée avec celle de la console <strong>avant</strong> de répondre <code>yes</code>. Avec une redirection de port, le client enregistre le serveur sous le nom <code>[127.0.0.1]:2222</code> ; sur le réseau LAB, il l'enregistrerait sous <code>10.10.10.30</code>.</p>` },
      { titre: "Créer le fichier de configuration du client", html: `
<pre><code class="lang-powershell">notepad "$env:USERPROFILE&#92;.ssh&#92;config"</code></pre>
<p>Acceptez la création du fichier et saisissez :</p>
<pre><code class="lang-text">Host srv-lnx01
    HostName 127.0.0.1
    Port 2222
    User adm.dupont
    IdentityFile ~/.ssh/id_ed25519

Host tournees-tunnel
    HostName 127.0.0.1
    Port 2222
    User adm.dupont
    LocalForward 8080 127.0.0.1:80

Host *
    ServerAliveInterval 60</code></pre>
<p>La directive <code>Port</code> remplace l'option <code>-p</code> ; en réseau LAB, <code>HostName</code> vaudrait <code>10.10.10.30</code> et <code>Port</code> serait inutile. Vérifiez avec <code>Get-ChildItem "$env:USERPROFILE&#92;.ssh"</code> que le fichier s'appelle bien <code>config</code>, sans extension <code>.txt</code>, puis testez <code>ssh srv-lnx01</code> (le mot de passe est encore demandé).</p>` },
      { titre: "Générer la paire de clés et l'installer sur le serveur", html: `
<pre><code class="lang-powershell">ssh-keygen -t ed25519 -C "adm.dupont@PC-SIE-001"
Get-ChildItem "$env:USERPROFILE&#92;.ssh"
Get-Content "$env:USERPROFILE&#92;.ssh&#92;id_ed25519.pub" | ssh srv-lnx01 "mkdir -p ~/.ssh &amp;&amp; chmod 700 ~/.ssh &amp;&amp; cat &gt;&gt; ~/.ssh/authorized_keys &amp;&amp; chmod 600 ~/.ssh/authorized_keys"
ssh srv-lnx01</code></pre>
<p>Acceptez l'emplacement proposé et choisissez une phrase de passe robuste. La dernière connexion demande la <strong>phrase de passe de la clé</strong>, plus le mot de passe du compte. Sur le serveur, contrôlez :</p>
<pre><code class="lang-bash">ls -ld ~/.ssh ~/.ssh/authorized_keys
cat ~/.ssh/authorized_keys</code></pre>
<p>Résultat attendu : <code>drwx------</code> et <code>-rw-------</code>, et une ligne <code>ssh-ed25519 AAAA... adm.dupont@PC-SIE-001</code>.</p>` },
      { titre: "Charger la clé dans l'agent Windows", html: `
<p>Dans une console PowerShell <strong>lancée en administrateur</strong> :</p>
<pre><code class="lang-powershell">Get-Service ssh-agent | Set-Service -StartupType Automatic
Start-Service ssh-agent</code></pre>
<p>Puis, dans votre console habituelle :</p>
<pre><code class="lang-powershell">ssh-add "$env:USERPROFILE&#92;.ssh&#92;id_ed25519"
ssh-add -l
ssh srv-lnx01 "hostname; id"</code></pre>
<p>La phrase de passe n'est demandée qu'au <code>ssh-add</code> ; la commande distante s'exécute ensuite sans aucune saisie et affiche <code>SRV-LNX01</code> puis l'identité d'<code>adm.dupont</code>.</p>` },
      { titre: "Équiper le compte de secours et constater l'effet de StrictModes", html: `
<pre><code class="lang-powershell">Get-Content "$env:USERPROFILE&#92;.ssh&#92;id_ed25519.pub" | ssh -p 2222 admlocal@127.0.0.1 "mkdir -p ~/.ssh &amp;&amp; chmod 700 ~/.ssh &amp;&amp; cat &gt;&gt; ~/.ssh/authorized_keys &amp;&amp; chmod 600 ~/.ssh/authorized_keys"
ssh -p 2222 admlocal@127.0.0.1 "hostname"</code></pre>
<p>La seconde commande doit réussir sans mot de passe. Provoquez ensuite volontairement l'erreur de droits, <strong>dans votre session déjà ouverte</strong> sur le serveur en adm.dupont :</p>
<pre><code class="lang-bash">chmod 775 ~/.ssh</code></pre>
<p>Depuis PowerShell, <code>ssh srv-lnx01</code> redemande le mot de passe du compte. Sur le serveur :</p>
<pre><code class="lang-bash">journalctl -u ssh -n 5
chmod 700 ~/.ssh</code></pre>
<p>Le journal mentionne un refus pour cause de droits sur <code>/home/adm.dupont/.ssh</code>. Après <code>chmod 700</code>, la connexion par clé fonctionne de nouveau. En production, le compte de secours aurait sa propre clé, conservée dans le coffre-fort.</p>` },
      { titre: "Durcir sshd en gardant une session ouverte", html: `
<p><strong>Prenez une capture instantanée.</strong> Gardez ouverte une session SSH en adm.dupont pendant toute l'étape ; travaillez dans une seconde fenêtre.</p>
<pre><code class="lang-bash">head -n 15 /etc/ssh/sshd_config | grep -n Include
ls /etc/ssh/sshd_config.d/
sudoedit /etc/ssh/sshd_config.d/50-durcissement.conf</code></pre>
<pre><code class="lang-text">PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
PubkeyAuthentication yes
AllowUsers adm.dupont admlocal
MaxAuthTries 3
LoginGraceTime 30
X11Forwarding no</code></pre>
<pre><code class="lang-bash">sudo sshd -t
sudo sshd -T | grep -Ei '^(permitrootlogin|passwordauthentication|allowusers|maxauthtries) '
sudo systemctl reload ssh</code></pre>
<p><code>sshd -t</code> ne doit rien afficher. Puis, depuis une <strong>nouvelle</strong> fenêtre PowerShell :</p>
<pre><code class="lang-powershell">ssh srv-lnx01 "hostname"
ssh -p 2222 admlocal@127.0.0.1 "hostname"
ssh -o PubkeyAuthentication=no srv-lnx01
ssh -p 2222 j.martin@127.0.0.1
ssh -p 2222 root@127.0.0.1</code></pre>
<p>Les deux premières réussissent ; les trois dernières sont refusées (<code>Permission denied (publickey)</code>). Si une connexion attendue échoue, corrigez depuis la session restée ouverte avant de la fermer.</p>` },
      { titre: "Transférer des fichiers avec scp, sftp et rsync", html: `
<pre><code class="lang-powershell">"login;service" | Out-File -Encoding ascii rapport.csv
scp rapport.csv srv-lnx01:/tmp/
scp srv-lnx01:/var/log/nginx/access.log .
sftp srv-lnx01</code></pre>
<p>Dans <code>sftp</code> : <code>pwd</code>, <code>ls</code>, <code>cd /tmp</code>, <code>get rapport.csv copie.csv</code>, <code>bye</code>. Sur le serveur, étudiez ensuite le comportement de rsync entre deux répertoires locaux (le client Windows ne fournit pas rsync) :</p>
<pre><code class="lang-bash">sudo apt install rsync
mkdir -p ~/copies
rsync -av --dry-run /var/www/tournees/ ~/copies/avec-barre/
rsync -av /var/www/tournees/ ~/copies/avec-barre/
rsync -av /var/www/tournees ~/copies/sans-barre/
ls -R ~/copies
rsync -av --dry-run --delete /var/www/tournees/ ~/copies/sans-barre/</code></pre>
<p>Constatez que <code>sans-barre</code> contient un sous-répertoire <code>tournees</code>, et lisez ce que la dernière simulation <strong>supprimerait</strong> (les lignes <code>deleting</code>) : c'est exactement le danger d'une barre oblique oubliée avec <code>--delete</code>.</p>` },
      { titre: "Ouvrir un tunnel vers le site interne", html: `
<pre><code class="lang-powershell">ssh -N -L 8080:127.0.0.1:80 srv-lnx01</code></pre>
<p>Sans fermer cette fenêtre, ouvrez <code>http://localhost:8080</code> dans le navigateur de l'hôte : la page du site <code>tournees</code> s'affiche. La destination <code>127.0.0.1:80</code> est vue <strong>depuis le serveur</strong> : c'est son propre nginx. Arrêtez le tunnel avec <kbd>Ctrl</kbd>+<kbd>C</kbd>, puis rouvrez-le avec l'alias défini à l'étape 2 :</p>
<pre><code class="lang-powershell">ssh -N tournees-tunnel</code></pre>
<p>Si le port 8080 de l'hôte est déjà utilisé, choisissez un autre port local (8081) dans la commande et dans le fichier de configuration.</p>` },
      { titre: "Installer et vérifier fail2ban", html: `
<pre><code class="lang-bash">sudo apt install fail2ban
sudoedit /etc/fail2ban/jail.local</code></pre>
<pre><code class="lang-text">[DEFAULT]
bantime  = 1h
findtime = 10m
maxretry = 5
ignoreip = 127.0.0.1/8 ::1 10.10.99.0/24

[sshd]
enabled = true
backend = systemd</code></pre>
<pre><code class="lang-bash">sudo systemctl restart fail2ban
systemctl is-active fail2ban
sudo fail2ban-client status
sudo fail2ban-client status sshd</code></pre>
<p>Critère de réussite : le service est actif et la prison <code>sshd</code> apparaît avec ses compteurs (échecs en cours, total, adresses bannies). Si le service ne démarre pas, lisez <code>journalctl -u fail2ban -n 30</code>. N'essayez pas de vous bannir vous-même : avec la redirection de port, toutes vos connexions viennent de la même adresse et vous perdriez l'accès SSH pendant une heure. Si cela arrive, débannissez depuis la console avec <code>sudo fail2ban-client set sshd unbanip</code> suivi de l'adresse listée.</p>` }
    ],
    verification: [
      "L'empreinte comparée à l'étape 1 est identique à celle de ssh-keygen -lf relevée en console, et known_hosts contient l'entrée [127.0.0.1]:2222",
      "ssh srv-lnx01 \"hostname; id\" s'exécute sans aucune saisie une fois la clé chargée dans l'agent",
      "Sur le serveur, ~/.ssh est en 700 et authorized_keys en 600 pour adm.dupont et admlocal",
      "sudo sshd -T affiche permitrootlogin no, passwordauthentication no et allowusers adm.dupont admlocal",
      "Après le rechargement, adm.dupont et admlocal se connectent par clé, et les essais par mot de passe, en j.martin et en root sont refusés",
      "La page du site tournees s'affiche sur http://localhost:8080 à travers le tunnel",
      "sudo fail2ban-client status sshd affiche la prison sshd active"
    ],
    pourAllerPlusLoin: `
<p>Préparez une connexion automatisée comme celle d'un script de sauvegarde : sur le serveur, créez une clé sans phrase de passe pour <code>adm.dupont</code>, ajoutez sa partie publique, préfixée de <code>from="127.0.0.1",restrict</code>, à son propre <code>authorized_keys</code>, puis lancez <code>ssh -o BatchMode=yes -o StrictHostKeyChecking=accept-new adm.dupont@127.0.0.1 hostname</code> : la clé d'hôte est acceptée à la première connexion, et la commande échoue au lieu de poser une question si la clé est refusée (testez-le en retirant la clé de l'agent ou en déplaçant temporairement le fichier de clé). Expliquez pourquoi <code>AllowUsers adm.dupont</code> autorise cette connexion locale, et comment la forme <code>utilisateur@adresse</code> permettrait de la restreindre. Enfin, lisez <code>man sshd_config</code> à la directive <code>AllowGroups</code> et comparez-la avec <code>AllowUsers</code> pour une équipe de cinq administrateurs.</p>`
  }
});

COURSE.registerProjet({
  module: "m03",
  titre: "Mettre en service un serveur Linux d'équipe (comptes, partage, SSH par clé)",
  duree: "5 h",
  contexte: `
<p>Transports Durand, PME de transport et de logistique de 50 salariés (siège à Lyon, agence à Grenoble), veut regrouper sur son serveur Linux <strong>SRV-LNX01</strong> (10.10.10.30, VLAN 10 SERVEURS, Debian 13) l'application web interne de suivi des tournées et un espace de fichiers partagés pour ses services. Aujourd'hui, les fichiers circulent par courriel et par clés USB, et un ancien partage ouvert à tous a déjà été vidé par erreur.</p>
<p>Le responsable informatique vous confie la mise en service complète du serveur :</p>
<blockquote><p>« Je veux un serveur propre et documenté : un compte par personne, des groupes par service, un espace partagé par service où chacun travaille avec ses collègues sans pouvoir effacer leurs fichiers, la Direction qui consulte tout sans rien modifier, et un espace commun. Les données doivent être sur un disque à part, extensible. L'administration se fait uniquement par SSH avec des clés, jamais en root, et je veux pouvoir relire qui a fait quoi. Le stagiaire du service Commercial part le 19 décembre : son compte ne doit pas lui survivre. »</p></blockquote>
<p><strong>Point de départ</strong> : la VM SRV-LNX01 dans l'état de la capture prise à la fin du TP de m03-c01 (Debian 13 à jour, comptes <code>admlocal</code> UID 1000 et <code>adm.dupont</code> UID 1001 membre de <code>sudo</code>, root verrouillé, LVM avec le groupe de volumes <code>SRV-LNX01-vg</code> contenant <code>root</code> et <code>swap_1</code>, disque <strong>sdb de 5 Go vierge</strong>), ou une installation neuve réalisée selon m03-c01. Les commandes sont écrites pour le réseau interne LAB (10.10.10.30) ; en réseau NAT avec redirection de port, remplacez <code>adm.dupont@10.10.10.30</code> par <code>-p 2222 adm.dupont@127.0.0.1</code> (et <code>-P 2222</code> pour <code>scp</code>).</p>
<p>Le projet mobilise tout le module : installation et vérifications (m03-c01), fichiers et éditeurs (m03-c02), comptes, sudo, permissions et ACL (m03-c03), paquets, services et journaux (m03-c04), disques, LVM et fstab (m03-c05), SSH (m03-c06).</p>
<table>
  <thead><tr><th>Personne</th><th>Identifiant</th><th>Service</th><th>Particularité</th></tr></thead>
  <tbody>
    <tr><td>Pierre Morel</td><td><code>p.morel</code></td><td>Direction</td><td>consulte tous les espaces de service, sans modification</td></tr>
    <tr><td>Claire Fabre</td><td><code>c.fabre</code></td><td>Exploitation</td><td></td></tr>
    <tr><td>Julien Martin</td><td><code>j.martin</code></td><td>Comptabilité</td><td>référent : transfère des fichiers par SFTP avec sa clé</td></tr>
    <tr><td>Sandrine Bernard</td><td><code>s.bernard</code></td><td>Exploitation</td><td>peut redémarrer nginx, comme tout le service</td></tr>
    <tr><td>Lucas Petit</td><td><code>l.petit</code></td><td>Commercial</td><td>stagiaire jusqu'au 19 décembre 2026</td></tr>
    <tr><td>Admin Dupont</td><td><code>adm.dupont</code></td><td>Informatique</td><td>administrateur (sudo)</td></tr>
  </tbody>
</table>`,
  cahierDesCharges: [
    "Serveur conforme à la fiche de préparation : Debian 13 à jour, nom SRV-LNX01.ad.durand-transports.example, adresse 10.10.10.30/24, passerelle 10.10.10.254, DNS 10.10.10.10 et 10.10.10.11, root verrouillé, administration par sudo avec le compte nominatif adm.dupont, admlocal conservé comme compte de secours.",
    "Un compte par personne, avec un mot de passe robuste choisi par vous et non communiqué en clair ; un groupe par service (direction, comptabilite, exploitation, commercial, informatique) et un groupe personnel regroupant tout le personnel.",
    "Le compte du stagiaire l.petit expire automatiquement le 19 décembre 2026.",
    "Les membres du groupe exploitation peuvent redémarrer nginx et consulter son état par sudo, et rien d'autre ; règle écrite avec visudo dans /etc/sudoers.d.",
    "Les données partagées sont sur le disque supplémentaire, intégré au groupe de volumes LVM, dans un volume logique de 4 Gio formaté en ext4, monté sur /srv/partages au démarrage par son UUID avec l'option nofail ; il reste de l'espace libre dans le groupe de volumes.",
    "Un répertoire par service sous /srv/partages, plus un répertoire commun : chaque membre lit et modifie les fichiers de ses collègues, ne peut supprimer que ses propres fichiers, et aucune autre personne n'y accède ; les nouveaux fichiers sont modifiables par le groupe sans changer le umask des comptes.",
    "La Direction (p.morel) lit et parcourt les répertoires des services Comptabilité, Exploitation et Commercial, y compris les fichiers créés à l'avenir, sans pouvoir rien y modifier.",
    "nginx sert le site interne de suivi des tournées (/var/www/tournees), démarre avec le serveur et redémarre seul en cas d'arrêt anormal ; les mises à jour de sécurité s'installent automatiquement.",
    "SSH uniquement par clé : PermitRootLogin no, PasswordAuthentication no, accès réservé au groupe acces-ssh (adm.dupont, admlocal, j.martin), trois essais par connexion ; fail2ban protège le service ; aucun accès perdu pendant la mise en place.",
    "Le journal de systemd est limité à 500 Mo ; les utilisations de sudo et les connexions SSH peuvent être retrouvées.",
    "Le serveur repasse un redémarrage complet sans erreur, et l'ensemble est documenté dans une fiche d'exploitation."
  ],
  livrables: [
    "La fiche d'exploitation de SRV-LNX01 : inventaire, comptes et groupes, tableau des droits des répertoires partagés, procédures d'arrivée et de départ d'un salarié et d'ajout d'une clé SSH",
    "Les fichiers de configuration écrits : ligne de /etc/fstab, /etc/sudoers.d/exploitation, /etc/nginx/sites-available/tournees, surcharge nginx, /etc/ssh/sshd_config.d/50-durcissement.conf, /etc/fail2ban/jail.local, /etc/systemd/journald.conf.d/taille.conf",
    "Les sorties des commandes de contrôle : lsblk, vgs, lvs, findmnt, ls -ld et getfacl des répertoires partagés, sshd -T, fail2ban-client status sshd, systemctl --failed",
    "Le compte rendu de recette : tests réalisés avec chaque compte, résultats attendus et obtenus, vérification après redémarrage",
    "La liste des captures instantanées prises et de leur rôle (points de retour)"
  ],
  etapes: [
    { titre: "Partir d'un serveur propre et conforme", html: `
<p>Restaurez la capture de fin de m03-c01 (ou installez la VM selon ce chapitre). Contrôlez la conformité à la fiche de préparation (nom, adresse, passerelle, DNS, version), mettez le serveur à jour, vérifiez que root est verrouillé et qu'<code>adm.dupont</code> est administrateur. Repérez le disque supplémentaire par sa taille. Notez chaque contrôle dans votre fiche.</p>` },
    { titre: "Créer les comptes et les groupes par service", html: `
<p>Créez les groupes de service et le groupe <code>personnel</code>, puis les cinq comptes du tableau, chacun avec son répertoire personnel, le shell Bash et son nom complet. Placez chaque personne dans son groupe de service et dans <code>personnel</code> sans retirer aucun groupe existant. Programmez l'expiration du compte du stagiaire. Écrivez la délégation sudo de l'Exploitation et testez-la avec deux commandes, l'une autorisée, l'autre refusée.</p>` },
    { titre: "Ajouter le disque de données en LVM", html: `
<p>Prenez une capture instantanée. Préparez le disque supplémentaire comme volume physique, ajoutez-le au groupe de volumes, créez le volume logique <code>partages</code> de 4 Gio en ext4, puis son montage permanent sur <code>/srv/partages</code>. Validez <code>/etc/fstab</code> avant tout redémarrage. Calculez l'espace libre attendu dans le groupe de volumes et comparez-le à <code>vgs</code>.</p>` },
    { titre: "Construire l'arborescence partagée", html: `
<p>Une fois <code>/srv/partages</code> monté (et seulement alors : un répertoire créé avant le montage serait masqué), créez les répertoires des services et le répertoire commun. Pour chacun : propriétaire, groupe, droits spéciaux, ACL par défaut du groupe. Ajoutez la consultation par la Direction. Testez chaque règle avec les comptes concernés et consignez les résultats dans un tableau.</p>` },
    { titre: "Installer et configurer les paquets et les services", html: `
<p>Installez nginx et publiez le site <code>tournees</code> en désactivant le site par défaut, ajoutez une surcharge systemd pour la relance automatique, activez les mises à jour de sécurité automatiques. Vérifiez pour chaque service les deux états : actif maintenant et activé au démarrage.</p>` },
    { titre: "Mettre en place SSH par clé et durcir sshd", html: `
<p>Vérifiez l'empreinte du serveur, créez et installez les clés d'<code>adm.dupont</code>, d'<code>admlocal</code> et de <code>j.martin</code>, créez le groupe <code>acces-ssh</code>, testez chaque clé. Prenez une capture, gardez une session ouverte, écrivez le fichier de durcissement, contrôlez-le, rechargez et testez depuis une nouvelle fenêtre les connexions autorisées et refusées. Installez fail2ban.</p>` },
    { titre: "Exploiter et maîtriser les journaux", html: `
<p>Limitez la taille du journal, retrouvez les utilisations de sudo et les connexions SSH du jour, contrôlez la rotation des journaux de nginx et l'état de la prison fail2ban. Ajoutez à la fiche d'exploitation les commandes de consultation à utiliser en cas d'incident.</p>` },
    { titre: "Recette après redémarrage et documentation", html: `
<p>Redémarrez le serveur et rejouez la liste de contrôle complète : montages, services, partages, sudo, SSH. Rédigez la fiche d'exploitation et le compte rendu de recette, en distinguant le résultat attendu et le résultat obtenu.</p>` }
  ],
  corrige: `
<h3>1. Serveur propre et conforme</h3>
<pre><code class="lang-bash">hostname -f                                  # SRV-LNX01.ad.durand-transports.example
grep PRETTY /etc/os-release                  # Debian GNU/Linux 13 (trixie)
ip -br address                               # enp0s3 UP 10.10.10.30/24
ip route                                     # default via 10.10.10.254 dev enp0s3
cat /etc/resolv.conf                         # nameserver 10.10.10.10 et 10.10.10.11
sudo apt update
sudo apt full-upgrade
sudo grep '^root:' /etc/shadow               # champ 2 : * ou ! (compte verrouillé)
id adm.dupont                                # 27(sudo)
lsblk                                        # sdb : 5G, aucune partition, aucun montage
timedatectl</code></pre>
<p>Si le noyau a été mis à jour, redémarrez (<code>sudo reboot</code>). Le disque supplémentaire est identifié par sa <strong>taille</strong> et l'absence de point de montage, jamais par la seule lettre.</p>

<h3>2. Comptes, groupes et délégation sudo</h3>
<pre><code class="lang-bash">sudo groupadd direction
sudo groupadd comptabilite
sudo groupadd exploitation
sudo groupadd commercial
sudo groupadd informatique
sudo groupadd personnel

sudo useradd -m -s /bin/bash -c "Pierre Morel" p.morel
sudo useradd -m -s /bin/bash -c "Claire Fabre" c.fabre
sudo useradd -m -s /bin/bash -c "Julien Martin" j.martin
sudo useradd -m -s /bin/bash -c "Sandrine Bernard" s.bernard
sudo useradd -m -s /bin/bash -c "Lucas Petit" l.petit
sudo passwd p.morel           # puis de même pour chaque compte : mot de passe robuste de votre choix
sudo passwd c.fabre
sudo passwd j.martin
sudo passwd s.bernard
sudo passwd l.petit

sudo usermod -aG direction,personnel p.morel
sudo usermod -aG exploitation,personnel c.fabre
sudo usermod -aG comptabilite,personnel j.martin
sudo usermod -aG exploitation,personnel s.bernard
sudo usermod -aG commercial,personnel l.petit
sudo usermod -aG informatique,personnel adm.dupont
sudo usermod -e 2026-12-19 l.petit
sudo chage -l l.petit                        # Account expires : Dec 19, 2026
id adm.dupont                                # sudo, informatique et personnel présents</code></pre>
<p><code>useradd</code> accepte le point dans les noms sans option ; <code>adduser --allow-bad-names</code> conviendrait aussi, en mode interactif. <code>usermod -aG</code> accepte une liste de groupes séparés par des virgules ; le <code>-a</code> est vital, surtout pour <code>adm.dupont</code> : sans lui, il perdrait le groupe <code>sudo</code>. Les mots de passe sont saisis de façon invisible et ne figurent dans aucun document ; ils sont remis aux personnes par le canal prévu par l'entreprise, avec <code>sudo passwd -e</code> pour forcer leur changement à la première connexion.</p>
<p>Délégation, en gardant une seconde session ouverte avec <code>sudo -i</code> pendant l'opération :</p>
<pre><code class="lang-bash">sudo visudo -f /etc/sudoers.d/exploitation</code></pre>
<pre><code class="lang-text">%exploitation ALL=(root) /usr/bin/systemctl restart nginx, /usr/bin/systemctl status nginx</code></pre>
<pre><code class="lang-bash">sudo chmod 0440 /etc/sudoers.d/exploitation
sudo visudo -c
ls -l /etc/sudoers.d/</code></pre>
<p>Le fichier est nommé sans point, sinon sudo l'ignorerait ; les commandes sont en chemin absolu. Le test se fait après l'installation de nginx (partie 5) : en <code>s.bernard</code>, <code>sudo systemctl restart nginx</code> est accepté, <code>sudo systemctl stop nginx</code> refusé et journalisé.</p>

<h3>3. Disque de données en LVM</h3>
<p>Capture instantanée « avant disque » prise. Puis :</p>
<pre><code class="lang-bash">sudo pvcreate /dev/sdb
sudo vgextend SRV-LNX01-vg /dev/sdb
sudo lvcreate -n partages -L 4G SRV-LNX01-vg
sudo mkfs.ext4 -L partages /dev/SRV-LNX01-vg/partages
sudo mkdir -p /srv/partages
sudo blkid -s UUID -o value /dev/SRV-LNX01-vg/partages
sudo cp -a /etc/fstab /etc/fstab.2026-11-21.bak
sudoedit /etc/fstab</code></pre>
<pre><code class="lang-text">UUID=&lt;uuid relevé&gt;  /srv/partages  ext4  defaults,nofail  0  2</code></pre>
<pre><code class="lang-bash">sudo systemctl daemon-reload
sudo findmnt --verify
sudo mount -a
findmnt /srv/partages
df -h /srv/partages
sudo vgs ; sudo lvs</code></pre>
<p><strong>Calcul de l'espace libre</strong> (extents de 4 Mio, 1 Mio de métadonnées en tête du volume physique) : (5 120 − 1) / 4 = 1 279 extents pour sdb ; le volume <code>partages</code> en prend 1 024 ; il reste 255 extents, soit 1 020 Mio, que <code>vgs</code> affiche <code>1020.00m</code> si le groupe n'avait aucun espace libre avant l'opération. Cette réserve permettra d'agrandir <code>partages</code> à chaud (<code>lvextend -r</code>) ou de faire face à une urgence. <code>nofail</code> garantit que le serveur démarre même si le disque de données est absent ; en contrepartie, la recette vérifie après chaque redémarrage que le montage est bien présent.</p>

<h3>4. Arborescence partagée</h3>
<p>Ordre impératif : le volume est monté <strong>avant</strong> la création des répertoires. Créés avant, ils seraient restés sur la racine, masqués par le montage.</p>
<pre><code class="lang-bash">findmnt /srv/partages                                  # doit répondre avant de continuer
sudo mkdir -p /srv/partages/{direction,comptabilite,exploitation,commercial,informatique,commun}
sudo chown root:direction    /srv/partages/direction
sudo chown root:comptabilite /srv/partages/comptabilite
sudo chown root:exploitation /srv/partages/exploitation
sudo chown root:commercial   /srv/partages/commercial
sudo chown root:informatique /srv/partages/informatique
sudo chown root:personnel    /srv/partages/commun
sudo chmod 3770 /srv/partages/{direction,comptabilite,exploitation,commercial,informatique,commun}

sudo setfacl -m d:g:direction:rwx    /srv/partages/direction
sudo setfacl -m d:g:comptabilite:rwx /srv/partages/comptabilite
sudo setfacl -m d:g:exploitation:rwx /srv/partages/exploitation
sudo setfacl -m d:g:commercial:rwx   /srv/partages/commercial
sudo setfacl -m d:g:informatique:rwx /srv/partages/informatique
sudo setfacl -m d:g:personnel:rwx    /srv/partages/commun

sudo setfacl -m g:direction:rx,d:g:direction:rx /srv/partages/comptabilite
sudo setfacl -m g:direction:rx,d:g:direction:rx /srv/partages/exploitation
sudo setfacl -m g:direction:rx,d:g:direction:rx /srv/partages/commercial

ls -ld /srv/partages /srv/partages/*
getfacl /srv/partages/exploitation</code></pre>
<p>Si <code>setfacl</code> est introuvable, installez d'abord le paquet <code>acl</code>. <code>setfacl -m</code> accepte plusieurs entrées séparées par une virgule : ici l'entrée d'accès (lecture et traversée immédiates) et l'entrée par défaut (héritée par les fichiers créés ensuite). Résultat attendu (dates et tailles représentatives) :</p>
<pre class="terminal">drwxr-xr-x  9 root root          4096 Nov 21 14:10 /srv/partages
drwxrws--T+ 2 root commercial    4096 Nov 21 14:10 /srv/partages/commercial
drwxrws--T+ 2 root personnel     4096 Nov 21 14:10 /srv/partages/commun
drwxrws--T+ 2 root comptabilite  4096 Nov 21 14:10 /srv/partages/comptabilite
drwxrws--T+ 2 root direction     4096 Nov 21 14:10 /srv/partages/direction
drwxrws--T+ 2 root exploitation  4096 Nov 21 14:10 /srv/partages/exploitation
drwxrws--T+ 2 root informatique  4096 Nov 21 14:10 /srv/partages/informatique
drwx------  2 root root         16384 Nov 21 14:02 /srv/partages/lost+found
# file: srv/partages/exploitation
# owner: root
# group: exploitation
# flags: -st
user::rwx
group::rwx
group:direction:r-x
mask::rwx
other::---
default:user::rwx
default:group::rwx
default:group:direction:r-x
default:group:exploitation:rwx
default:mask::rwx
default:other::---</pre>
<p>Justification de chaque élément : <strong>setgid</strong> (2000) pour que tout fichier créé appartienne au groupe du service ; <strong>sticky</strong> (1000) pour que chacun ne supprime que ses propres fichiers (le <code>T</code> majuscule est voulu : les autres n'ont aucun droit) ; <strong>770</strong> pour que seuls root et le groupe accèdent ; <strong>ACL par défaut du groupe</strong> pour que les nouveaux fichiers soient modifiables par le groupe malgré le umask 022 ; <strong>ACL de la Direction</strong> en lecture et traversée, sans <code>w</code>, donc sans création, modification ni suppression. <code>/srv/partages</code> reste en 755 : chacun peut le traverser, mais n'entre que dans les répertoires où il a des droits. <code>lost+found</code> est créé par <code>mkfs.ext4</code> ; on n'y touche pas.</p>
<p><strong>Tests</strong> (avec <code>sudo -u</code>, qui exécute la commande sous l'identité indiquée avec ses groupes à jour) :</p>
<pre><code class="lang-bash">sudo -u c.fabre touch /srv/partages/exploitation/planning-s48.ods
ls -l /srv/partages/exploitation                                    # refusé pour adm.dupont : Permission denied
sudo ls -l /srv/partages/exploitation                               # groupe exploitation, droits rw- pour le groupe
sudo -u s.bernard nano /srv/partages/exploitation/planning-s48.ods   # ajouter une ligne et enregistrer : accepté
sudo -u s.bernard rm /srv/partages/exploitation/planning-s48.ods     # refusé : Operation not permitted
sudo -u p.morel ls -l /srv/partages/exploitation                     # accepté
sudo -u p.morel touch /srv/partages/exploitation/essai               # refusé : Permission denied
sudo -u l.petit ls /srv/partages/exploitation                        # refusé : Permission denied
sudo -u j.martin touch /srv/partages/commun/note-compta.txt          # accepté
sudo -u p.morel ls /srv/partages/informatique                        # refusé</code></pre>
<p>La deuxième ligne illustre un point utile : <code>adm.dupont</code> n'étant membre que d'<code>informatique</code>, il ne peut pas lister <code>exploitation</code> sans <code>sudo</code>. C'est voulu : l'administrateur passe par <code>sudo</code>, et chaque consultation est journalisée.</p>

<h3>5. Paquets et services</h3>
<pre><code class="lang-bash">sudo apt install nginx curl unattended-upgrades apt-listchanges
sudo mkdir -p /var/www/tournees
sudoedit /var/www/tournees/index.html          # page provisoire : Suivi des tournees
sudoedit /etc/nginx/sites-available/tournees</code></pre>
<pre><code class="lang-text">server {
    listen 80;
    server_name tournees.ad.durand-transports.example;
    root /var/www/tournees;
    index index.html;
}</code></pre>
<pre><code class="lang-bash">sudo ln -s /etc/nginx/sites-available/tournees /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default       # supprime le lien, pas le fichier de sites-available
sudo nginx -t
sudo systemctl reload nginx
curl http://localhost
sudo systemctl edit nginx                      # [Service] Restart=on-failure RestartSec=5
systemctl cat nginx
systemctl is-active nginx ; systemctl is-enabled nginx
sudo dpkg-reconfigure -plow unattended-upgrades   # Oui
cat /etc/apt/apt.conf.d/20auto-upgrades           # les deux lignes APT::Periodic à "1"
sudo unattended-upgrade --dry-run --debug 2&gt;&amp;1 | tail -n 5</code></pre>
<p>Contenu de la surcharge enregistrée dans <code>/etc/systemd/system/nginx.service.d/override.conf</code> :</p>
<pre><code class="lang-text">[Service]
Restart=on-failure
RestartSec=5</code></pre>
<p>Test de la délégation de la partie 2, dans une vraie session de l'utilisateur : <code>su - s.bernard</code>, puis <code>sudo -l</code>, <code>sudo systemctl restart nginx</code> (accepté) et <code>sudo systemctl stop nginx</code> (refusé).</p>

<h3>6. SSH par clé et durcissement</h3>
<p>Sur la console, relevez l'empreinte de référence : <code>ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub</code>. Sur le poste d'administration (PowerShell), créez et installez les clés. Pour simuler la clé personnelle de j.martin sur le même poste, l'option <code>-f</code> de <code>ssh-keygen</code> choisit le nom du fichier de clé :</p>
<pre><code class="lang-powershell">ssh-keygen -t ed25519 -C "adm.dupont@PC-SIE-001"
ssh-keygen -t ed25519 -f "$env:USERPROFILE&#92;.ssh&#92;id_jmartin" -C "j.martin@PC-SIE-012"
Get-Content "$env:USERPROFILE&#92;.ssh&#92;id_ed25519.pub" | ssh adm.dupont@10.10.10.30 "mkdir -p ~/.ssh &amp;&amp; chmod 700 ~/.ssh &amp;&amp; cat &gt;&gt; ~/.ssh/authorized_keys &amp;&amp; chmod 600 ~/.ssh/authorized_keys"
Get-Content "$env:USERPROFILE&#92;.ssh&#92;id_ed25519.pub" | ssh admlocal@10.10.10.30 "mkdir -p ~/.ssh &amp;&amp; chmod 700 ~/.ssh &amp;&amp; cat &gt;&gt; ~/.ssh/authorized_keys &amp;&amp; chmod 600 ~/.ssh/authorized_keys"
Get-Content "$env:USERPROFILE&#92;.ssh&#92;id_jmartin.pub" | ssh j.martin@10.10.10.30 "mkdir -p ~/.ssh &amp;&amp; chmod 700 ~/.ssh &amp;&amp; cat &gt;&gt; ~/.ssh/authorized_keys &amp;&amp; chmod 600 ~/.ssh/authorized_keys"
ssh adm.dupont@10.10.10.30 "hostname"
ssh admlocal@10.10.10.30 "hostname"
ssh -i "$env:USERPROFILE&#92;.ssh&#92;id_jmartin" j.martin@10.10.10.30 "hostname"</code></pre>
<p>L'option <code>-i</code> désigne la clé à utiliser, comme la directive <code>IdentityFile</code> du fichier <code>~/.ssh/config</code>. Les trois dernières commandes doivent réussir sans mot de passe de compte. En production, admlocal aurait sa propre clé, conservée dans le coffre-fort, et j.martin générerait la sienne sur son propre poste. Sur le serveur :</p>
<pre><code class="lang-bash">sudo groupadd acces-ssh
sudo usermod -aG acces-ssh adm.dupont
sudo usermod -aG acces-ssh admlocal
sudo usermod -aG acces-ssh j.martin
getent group acces-ssh                         # acces-ssh:x:...:adm.dupont,admlocal,j.martin
ls /etc/ssh/sshd_config.d/                     # aucun autre fichier ne doit fixer les mêmes directives</code></pre>
<p>Capture instantanée « avant sshd », une session SSH ouverte en <code>adm.dupont</code> qu'on ne ferme pas, puis <code>sudoedit /etc/ssh/sshd_config.d/50-durcissement.conf</code> :</p>
<pre><code class="lang-text">PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
PubkeyAuthentication yes
AllowGroups acces-ssh
MaxAuthTries 3
LoginGraceTime 30
X11Forwarding no</code></pre>
<pre><code class="lang-bash">sudo sshd -t
sudo sshd -T | grep -Ei '^(permitrootlogin|passwordauthentication|kbdinteractiveauthentication|allowgroups|maxauthtries) '
sudo systemctl reload ssh</code></pre>
<pre class="terminal">permitrootlogin no
passwordauthentication no
kbdinteractiveauthentication no
maxauthtries 3
allowgroups acces-ssh</pre>
<p>L'ordre des lignes de <code>sshd -T</code> peut différer. Un seul mécanisme de filtrage est utilisé (<code>AllowGroups</code>), ce qui évite de combiner deux listes à maintenir. Tests depuis une <strong>nouvelle</strong> fenêtre PowerShell :</p>
<pre><code class="lang-powershell">ssh adm.dupont@10.10.10.30 "hostname"
ssh admlocal@10.10.10.30 "hostname"
ssh -i "$env:USERPROFILE&#92;.ssh&#92;id_jmartin" j.martin@10.10.10.30 "hostname"
ssh -o PubkeyAuthentication=no adm.dupont@10.10.10.30
ssh s.bernard@10.10.10.30
ssh root@10.10.10.30</code></pre>
<p>Les trois premières réussissent ; les trois suivantes sont refusées (<code>Permission denied (publickey)</code>). Seulement alors, on ferme la session de secours. Les membres du groupe <code>acces-ssh</code> obtiennent un shell complet sur le serveur : <code>j.martin</code> peut utiliser <code>sftp</code> pour ses transferts, mais rien dans cette configuration ne le limite au seul transfert de fichiers ; ses droits sur le serveur restent ceux de son compte. fail2ban :</p>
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

<h3>7. Journaux</h3>
<pre><code class="lang-bash">sudo usermod -aG adm adm.dupont                # lecture du journal sans sudo (après reconnexion)
sudo mkdir -p /etc/systemd/journald.conf.d
sudoedit /etc/systemd/journald.conf.d/taille.conf</code></pre>
<pre><code class="lang-text">[Journal]
SystemMaxUse=500M</code></pre>
<pre><code class="lang-bash">sudo systemctl restart systemd-journald
journalctl --disk-usage
journalctl _COMM=sudo --since today            # qui a utilisé sudo, pour quelle commande
journalctl -u ssh --since today | grep Accepted   # connexions SSH réussies (le pipe est vu en m04-c01)
journalctl -p err -b                           # erreurs depuis le démarrage
sudo logrotate -d /etc/logrotate.d/nginx       # simulation de la rotation des journaux de nginx
sudo fail2ban-client status sshd</code></pre>

<h3>8. Recette après redémarrage</h3>
<pre><code class="lang-bash">sudo reboot
# après reconnexion par clé :
systemctl --failed                             # aucune unité
findmnt /srv/partages                          # monté depuis /dev/mapper/SRV--LNX01--vg-partages
systemctl is-active nginx fail2ban ssh         # active trois fois
systemctl is-enabled nginx fail2ban            # enabled deux fois
curl http://localhost                          # page du site tournees
sudo -u p.morel ls /srv/partages/exploitation  # lecture accordée
sudo chage -l l.petit                          # expiration au 19 décembre 2026
sudo sshd -T | grep -Ei '^(passwordauthentication|allowgroups) '</code></pre>
<p><strong>Fiche d'exploitation</strong> (contenu minimal attendu) : inventaire (nom, adresse, Debian 13, date d'installation, fin du support de sécurité en août 2028 et de la LTS en juin 2030, prévisions) ; tableau des comptes et des groupes ; tableau des droits par répertoire (groupe, mode 3770, ACL) ; procédure d'arrivée (<code>useradd</code>, <code>passwd -e</code>, <code>usermod -aG</code> service et <code>personnel</code>, reconnexion) ; procédure de départ (<code>usermod -L -e 1</code>, shell <code>nologin</code>, recherche des fichiers avec <code>find /srv/partages -user</code> et <code>find / -xdev -user</code>, transfert de propriété, suppression différée) ; procédure d'ajout d'une clé SSH (réception de la clé <strong>publique</strong> seulement, ajout dans <code>authorized_keys</code>, droits 700 et 600, appartenance à <code>acces-ssh</code>) ; extension du volume (<code>lvextend -r</code>) ; liste des captures instantanées ; commandes de diagnostic (<code>systemctl --failed</code>, <code>journalctl -p err -b</code>, <code>df -h</code>, <code>fail2ban-client status sshd</code>).</p>
<p><strong>Points de vigilance relevés par les correcteurs</strong> : <code>usermod -G</code> sans <code>-a</code> sur <code>adm.dupont</code> (perte de sudo) ; répertoires créés avant le montage ; ligne fstab sans <code>nofail</code> ou avec le nom <code>/dev/sdb</code> ; <code>chmod 777</code> sur les partages ; ACL de la Direction sans entrée par défaut (les nouveaux fichiers lui resteraient fermés) ; durcissement de sshd appliqué avant le test des clés d'<code>admlocal</code> ; fichier sudoers nommé avec un point ; services démarrés mais non activés.</p>`,
  grille: [
    { critere: "Serveur conforme à la fiche (réseau, nom, version), à jour, root verrouillé, adm.dupont administrateur et admlocal conservé", points: 2 },
    { critere: "Comptes et groupes par service créés sans perte de groupe, expiration du stagiaire, délégation sudo de l'Exploitation conforme et testée", points: 3 },
    { critere: "Disque intégré au groupe LVM, volume partages en ext4 monté par UUID avec nofail, fstab validé avant redémarrage, espace libre conservé", points: 3 },
    { critere: "Répertoires partagés : setgid, sticky, 770, ACL par défaut et accès en lecture de la Direction, testés avec les comptes concernés", points: 4 },
    { critere: "nginx publié, activé et relancé automatiquement par une surcharge, mises à jour de sécurité automatiques actives", points: 2 },
    { critere: "SSH par clé pour les trois comptes autorisés, sshd durci dans sshd_config.d sans perte d'accès, fail2ban actif avec backend systemd", points: 3 },
    { critere: "Journal limité à 500 Mo, utilisations de sudo et connexions SSH retrouvées", points: 1 },
    { critere: "Recette après redémarrage et fiche d'exploitation complète (procédures d'arrivée, de départ et d'ajout de clé)", points: 2 }
  ]
});

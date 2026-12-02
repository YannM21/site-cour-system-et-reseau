COURSE.registerChapter({
  id: "m03-c04",
  objectifs: [
    "Installer, mettre à jour, rechercher et désinstaller des logiciels avec apt en distinguant remove, purge, upgrade et full-upgrade",
    "Lire et modifier la configuration des dépôts au format deb822 de Debian 13 et à l'ancien format sources.list",
    "Interroger la base des paquets installés avec dpkg et activer les mises à jour de sécurité automatiques avec unattended-upgrades",
    "Piloter un service avec systemctl (start, stop, restart, reload, enable, status) et expliquer le rôle des unités et des cibles",
    "Écrire une unité de service simple et surcharger une unité existante sans modifier le fichier livré par le paquet",
    "Rechercher un événement dans le journal avec journalctl (-u, -p, --since, -f, -b) et maîtriser la place occupée par les journaux"
  ],
  prerequis: [
    "Chapitre m03-c02 : arborescence, lecture et modification de fichiers, liens symboliques",
    "Chapitre m03-c03 : comptes système, sudo et permissions"
  ],
  cours: `
<h2>Introduction : faire vivre un serveur</h2>
<p>Un serveur fraîchement installé ne rend encore aucun service. Pour qu'il devienne utile, il faut y installer des logiciels, les maintenir à jour, les démarrer automatiquement et savoir ce qu'ils font, surtout quand ils ne font pas ce qu'on attend. Ces trois activités occupent une grande partie du temps d'un administrateur Linux : la <strong>gestion des paquets</strong> avec apt, la <strong>gestion des services</strong> avec systemd et la <strong>lecture des journaux</strong> avec journalctl.</p>
<p>Le fil rouge de ce chapitre est concret : installer sur SRV-LNX01 (10.10.10.30, Debian 13) le serveur web nginx qui hébergera l'application interne de suivi des tournées de Transports Durand, s'assurer qu'il redémarre seul après un arrêt du serveur, le maintenir à jour et diagnostiquer ses problèmes grâce au journal. Les timers systemd, qui remplacent avantageusement cron pour les tâches planifiées, sont traités en m04-c05 ; la centralisation des journaux sur un serveur dédié est vue en m14-c02.</p>

<h2>1. Paquets et dépôts</h2>
<h3>Qu'est-ce qu'un paquet ?</h3>
<p>Sous Debian, on n'installe pas un logiciel en téléchargeant un programme d'installation sur le site de l'éditeur. On installe un <strong>paquet</strong> (<em>package</em>) : une archive au format <code>.deb</code> qui contient les fichiers du logiciel, des métadonnées (nom, version, description, <strong>dépendances</strong>, c'est-à-dire les autres paquets nécessaires) et des scripts exécutés à l'installation ou à la suppression. Les paquets sont publiés dans des <strong>dépôts</strong> (<em>repositories</em>) : des serveurs web ou des miroirs qui proposent des milliers de paquets signés par la distribution.</p>
<p>Deux niveaux d'outils coexistent. <code>dpkg</code> est l'outil de bas niveau : il installe un fichier <code>.deb</code> local et tient la base des paquets installés, mais ne sait ni télécharger, ni résoudre les dépendances. <code>apt</code> est l'outil de haut niveau : il connaît le contenu des dépôts, calcule les dépendances, télécharge les paquets nécessaires et appelle <code>dpkg</code> pour les installer.</p>
<figure class="schema">
  <svg viewBox="0 0 660 270" role="img" aria-label="Chaîne de gestion des paquets : dépôts, apt update, index local, apt install, téléchargement, dpkg, système">
    <rect class="s-box" x="20" y="30" width="150" height="56" rx="8"/>
    <text class="s-text" x="95" y="54" text-anchor="middle">Dépôts Debian</text>
    <text class="s-small" x="95" y="72" text-anchor="middle">deb.debian.org</text>
    <rect class="s-accent" x="255" y="30" width="150" height="56" rx="8"/>
    <text class="s-text" x="330" y="54" text-anchor="middle">Index local</text>
    <text class="s-small" x="330" y="72" text-anchor="middle">/var/lib/apt/lists</text>
    <rect class="s-box" x="490" y="30" width="150" height="56" rx="8"/>
    <text class="s-text" x="565" y="54" text-anchor="middle">Résolution des</text>
    <text class="s-text" x="565" y="72" text-anchor="middle">dépendances (apt)</text>
    <rect class="s-box" x="490" y="160" width="150" height="56" rx="8"/>
    <text class="s-text" x="565" y="184" text-anchor="middle">Paquets .deb</text>
    <text class="s-small" x="565" y="202" text-anchor="middle">/var/cache/apt/archives</text>
    <rect class="s-warm" x="255" y="160" width="150" height="56" rx="8"/>
    <text class="s-text" x="330" y="184" text-anchor="middle">dpkg installe</text>
    <text class="s-small" x="330" y="202" text-anchor="middle">fichiers + scripts</text>
    <rect class="s-ok" x="20" y="160" width="150" height="56" rx="8"/>
    <text class="s-text" x="95" y="184" text-anchor="middle">Base dpkg</text>
    <text class="s-small" x="95" y="202" text-anchor="middle">/var/lib/dpkg/status</text>
    <path class="s-line-accent" d="M170 58 H255 M405 58 H490 M565 86 V160 M490 188 H405 M255 188 H170"/>
    <text class="s-small" x="212" y="48" text-anchor="middle">apt update</text>
    <text class="s-small" x="447" y="48" text-anchor="middle">apt install</text>
    <text class="s-small" x="600" y="128" text-anchor="middle">téléchargement</text>
    <text class="s-small" x="330" y="252" text-anchor="middle">apt update ne met rien à jour : il rafraîchit seulement la liste de ce qui est disponible.</text>
  </svg>
  <figcaption>apt lit la liste des dépôts, télécharge leurs index, calcule les dépendances, télécharge les paquets puis confie leur installation à dpkg.</figcaption>
</figure>
<h3>Les dépôts de Debian 13</h3>
<p>Debian publie plusieurs dépôts complémentaires, identifiés par une <strong>suite</strong> (le nom de code de la version, ici <code>trixie</code>) et des <strong>composants</strong> :</p>
<ul>
  <li><code>trixie</code> : la version stable elle-même, mise à jour lors des « versions intermédiaires » (13.1, 13.2) ;</li>
  <li><code>trixie-security</code> : les correctifs de sécurité, publiés dès qu'ils sont prêts, sur un serveur distinct (<code>security.debian.org</code>) ;</li>
  <li><code>trixie-updates</code> : les mises à jour urgentes qui ne peuvent attendre la prochaine version intermédiaire (données de fuseaux horaires, par exemple) ;</li>
  <li>les composants <code>main</code> (logiciels libres, le cœur de Debian), <code>contrib</code>, <code>non-free</code> et <code>non-free-firmware</code> (micrologiciels non libres nécessaires à certains matériels, séparés depuis Debian 12).</li>
</ul>
<h3>Le format deb822 et l'ancien sources.list</h3>
<p>Historiquement, les dépôts étaient déclarés dans <code>/etc/apt/sources.list</code>, à raison d'une ligne par dépôt. Debian 13 privilégie le format <strong>deb822</strong>, plus lisible, dans des fichiers <code>.sources</code> du répertoire <code>/etc/apt/sources.list.d/</code>. Selon la manière dont le serveur a été installé ou mis à niveau, vous trouverez l'un ou l'autre format : apt lit les deux. Sur une installation neuve, le fichier attendu est <code>/etc/apt/sources.list.d/debian.sources</code> :</p>
<pre><code class="lang-text"># /etc/apt/sources.list.d/debian.sources (format deb822, Debian 13)
Types: deb
URIs: http://deb.debian.org/debian
Suites: trixie trixie-updates
Components: main non-free-firmware
Signed-By: /usr/share/keyrings/debian-archive-keyring.gpg

Types: deb
URIs: http://security.debian.org/debian-security
Suites: trixie-security
Components: main non-free-firmware
Signed-By: /usr/share/keyrings/debian-archive-keyring.gpg</code></pre>
<p>Le même contenu à l'ancien format, encore très répandu sur les serveurs Debian 12 en production :</p>
<pre><code class="lang-text"># /etc/apt/sources.list (ancien format, une ligne par dépôt)
deb http://deb.debian.org/debian trixie main non-free-firmware
deb http://deb.debian.org/debian trixie-updates main non-free-firmware
deb http://security.debian.org/debian-security trixie-security main non-free-firmware</code></pre>
<p>Chaque bloc deb822 (séparé par une ligne vide) indique le type (<code>deb</code> pour les paquets binaires, <code>deb-src</code> pour les sources), l'adresse, les suites, les composants et le trousseau de clés qui sert à vérifier la signature du dépôt (<code>Signed-By</code> ; le nom exact du fichier, en <code>.gpg</code> ou en <code>.pgp</code>, dépend de la version du paquet <code>debian-archive-keyring</code> : vérifiez-le avec <code>ls /usr/share/keyrings/</code>). apt refuse un dépôt dont la signature ne peut pas être vérifiée : c'est ce qui garantit que les paquets viennent bien de Debian. La version 3 d'apt, livrée avec Debian 13, propose la commande <code>sudo apt modernize-sources</code> pour convertir un ancien <code>sources.list</code> au format deb822 ; vérifiez le résultat avant de supprimer l'ancien fichier.</p>
<div class="callout warn"><strong>Piège : mélanger les versions</strong><p>Ne remplacez jamais <code>trixie</code> par <code>stable</code>, ni n'ajoutez de dépôt d'une autre version (<code>testing</code>, <code>sid</code>, ou les dépôts d'Ubuntu) « pour avoir une version plus récente » d'un logiciel. Le nom générique <code>stable</code> change de cible à la sortie de la version suivante, et un simple <code>apt upgrade</code> lancerait alors une migration de version majeure non préparée. Mélanger des dépôts produit des dépendances incohérentes que l'on appelle couramment un « FrankenDebian », très difficile à réparer. Un dépôt tiers (celui d'un éditeur) s'ajoute dans son propre fichier <code>.sources</code>, avec sa propre clé.</p></div>

<h2>2. Gérer les paquets avec apt</h2>
<table>
  <thead><tr><th>Commande</th><th>Effet</th></tr></thead>
  <tbody>
    <tr><td><code>apt update</code></td><td>télécharge les index des dépôts ; n'installe rien, à lancer avant toute installation ou mise à jour</td></tr>
    <tr><td><code>apt list --upgradable</code></td><td>liste les paquets pour lesquels une version plus récente est disponible</td></tr>
    <tr><td><code>apt upgrade</code></td><td>met à jour les paquets installés, <strong>sans jamais en supprimer</strong> ; peut installer de nouvelles dépendances</td></tr>
    <tr><td><code>apt full-upgrade</code></td><td>met à jour en autorisant la suppression de paquets si une dépendance l'exige ; nécessaire pour certains changements de noyau ou de bibliothèque</td></tr>
    <tr><td><code>apt install nginx</code></td><td>installe un paquet et ses dépendances</td></tr>
    <tr><td><code>apt remove nginx</code></td><td>désinstalle le paquet mais <strong>conserve</strong> ses fichiers de configuration dans <code>/etc</code></td></tr>
    <tr><td><code>apt purge nginx</code></td><td>désinstalle le paquet <strong>et</strong> supprime ses fichiers de configuration</td></tr>
    <tr><td><code>apt autoremove</code></td><td>supprime les dépendances installées automatiquement et devenues inutiles</td></tr>
    <tr><td><code>apt search motif</code></td><td>cherche dans les noms et descriptions des paquets disponibles</td></tr>
    <tr><td><code>apt show nginx</code></td><td>affiche la description, la version, la taille et les dépendances d'un paquet</td></tr>
    <tr><td><code>apt policy nginx</code></td><td>affiche la version installée, la version candidate et le dépôt d'origine</td></tr>
    <tr><td><code>apt list --installed</code></td><td>liste les paquets installés</td></tr>
  </tbody>
</table>
<p>Les commandes qui modifient le système demandent <code>sudo</code> ; celles qui ne font que consulter (<code>search</code>, <code>show</code>, <code>policy</code>, <code>list</code>) s'en passent. Avant d'installer ou de supprimer, apt affiche la liste des paquets concernés et l'espace disque nécessaire, puis demande confirmation : <strong>lisez cette liste</strong>. Une suppression qui entraîne celle de dizaines d'autres paquets doit vous arrêter. L'option <code>-y</code> répond oui automatiquement ; réservez-la aux scripts dont vous maîtrisez l'effet. Vous rencontrerez aussi <code>apt-get</code> et <code>apt-cache</code>, les commandes historiques : leur sortie est stable et elles restent recommandées dans les scripts, alors qu'<code>apt</code> est conçu pour l'usage interactif.</p>
<h3>Installer nginx sur SRV-LNX01</h3>
<pre><code class="lang-bash">sudo apt update
apt show nginx                    # vérifier ce que l'on va installer
sudo apt install nginx
apt policy nginx                  # version installée et dépôt d'origine
curl -I http://localhost          # le serveur répond-il ? (installez curl s'il est absent)</code></pre>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ apt policy nginx
nginx:
  Installed: 1.26.3-3+deb13u1
  Candidate: 1.26.3-3+deb13u1
  Version table:
 *** 1.26.3-3+deb13u1 500
        500 http://security.debian.org/debian-security trixie-security/main amd64 Packages
        100 /var/lib/dpkg/status
     1.26.3-3 500
        500 http://deb.debian.org/debian trixie/main amd64 Packages</pre>
<p>Les numéros de version de cette sortie sont donnés à titre d'exemple. Retenez la lecture : la ligne marquée <code>***</code> est la version installée, et le suffixe <code>+deb13u1</code> signale une mise à jour publiée après la sortie de Debian 13, ici par le dépôt de sécurité.</p>
<p>Sous Debian, un service installé par un paquet est <strong>démarré et activé immédiatement</strong> : dès la fin de <code>apt install nginx</code>, le serveur web répond sur le port 80 et redémarrera avec la machine. C'est pratique, mais cela signifie aussi qu'un paquet installé par erreur ouvre peut-être un port réseau : désinstallez ce qui ne sert pas.</p>
<p>La configuration de nginx illustre la convention vue en m03-c02 : chaque site est décrit dans un fichier de <code>/etc/nginx/sites-available/</code> et activé par un lien symbolique dans <code>/etc/nginx/sites-enabled/</code>. Il faut donc d'abord créer le fichier du site (avec <code>sudoedit</code>), ici une configuration minimale qui sert les pages déposées dans <code>/var/www/tournees</code> ; la configuration détaillée de nginx sort du cadre de ce chapitre :</p>
<pre><code class="lang-text"># /etc/nginx/sites-available/tournees
server {
    listen 80;
    server_name tournees.ad.durand-transports.example;
    root /var/www/tournees;
    index index.html;
}</code></pre>
<p>Puis, une fois le répertoire <code>/var/www/tournees</code> créé et alimenté, on active le site et l'on désactive la page par défaut :</p>
<pre><code class="lang-bash">sudo ln -s /etc/nginx/sites-available/tournees /etc/nginx/sites-enabled/   # active le site
sudo rm /etc/nginx/sites-enabled/default    # désactive la page par défaut (supprime le lien seulement)
sudo nginx -t                               # vérifie la syntaxe de toute la configuration
sudo systemctl reload nginx                 # applique sans couper les connexions en cours</code></pre>
<h3>dpkg : interroger la base des paquets</h3>
<pre><code class="lang-bash">dpkg -l | less                     # tous les paquets connus, avec leur état (ii = installé)
dpkg -l nginx                      # état d'un paquet précis
dpkg -L nginx-common               # fichiers installés par un paquet
dpkg -S /usr/sbin/nginx            # quel paquet a installé ce fichier ?
sudo dpkg -i logiciel_1.0_amd64.deb  # installer un .deb local (dépendances non résolues)
sudo apt install ./logiciel_1.0_amd64.deb  # mieux : apt installe le fichier local ET ses dépendances
sudo dpkg --configure -a           # terminer une installation interrompue</code></pre>
<p>Dans la sortie de <code>dpkg -l</code>, les deux premières lettres indiquent l'état souhaité et l'état réel : <code>ii</code> signifie installé normalement ; <code>rc</code> signifie supprimé avec <code>remove</code> mais configuration encore présente (un <code>apt purge</code> fait disparaître la ligne). L'historique complet des opérations figure dans <code>/var/log/dpkg.log</code> et <code>/var/log/apt/history.log</code>.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Un technicien lance <code>sudo apt full-upgrade -y</code> sur le serveur de supervision d'une PME, à distance, un vendredi à 17 h. La mise à jour est interrompue par une coupure de sa connexion VPN : le terminal se ferme, dpkg s'arrête au milieu de la configuration de plusieurs paquets. Le lundi, toute commande apt échoue avec un message demandant d'exécuter <code>dpkg --configure -a</code>. Cette commande termine proprement les configurations en suspens, et un <code>apt full-upgrade</code> complète l'opération. Depuis, l'équipe lance les mises à jour manuelles dans une session qui survit à une déconnexion (le multiplexeur de terminal <code>tmux</code>, ou la commande <code>nohup</code>, voir m03-c05), jamais avec <code>-y</code> en production, et pas en fin de semaine.</p></div>

<h2>3. Les mises à jour de sécurité automatiques</h2>
<p>Un serveur exposé doit recevoir les correctifs de sécurité rapidement, sans attendre qu'un administrateur y pense. Le paquet <code>unattended-upgrades</code> installe automatiquement, chaque jour, les mises à jour du dépôt de sécurité et celles des versions intermédiaires de Debian. Selon les choix faits à l'installation, il peut être déjà présent : vérifiez avec <code>dpkg -l unattended-upgrades</code>.</p>
<pre><code class="lang-bash">sudo apt install unattended-upgrades apt-listchanges
sudo dpkg-reconfigure -plow unattended-upgrades   # répondre Oui : crée /etc/apt/apt.conf.d/20auto-upgrades
cat /etc/apt/apt.conf.d/20auto-upgrades
sudo unattended-upgrade --dry-run --debug         # simulation : que serait-il installé ?
ls /var/log/unattended-upgrades/                  # journaux des exécutions</code></pre>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ cat /etc/apt/apt.conf.d/20auto-upgrades
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";</pre>
<p>Ces deux lignes demandent, tous les jours, de rafraîchir les index puis de lancer unattended-upgrades. Le déclenchement est assuré par les timers systemd <code>apt-daily.timer</code> et <code>apt-daily-upgrade.timer</code>. Le choix des dépôts concernés se fait dans <code>/etc/apt/apt.conf.d/50unattended-upgrades</code>, section <code>Unattended-Upgrade::Origins-Pattern</code> : par défaut, les lignes actives sont celles de la version stable elle-même (<code>label=Debian</code> : mises à jour des versions intermédiaires) et du dépôt de sécurité (<code>label=Debian-Security</code>) ; <code>trixie-updates</code> et les rétroportages restent commentés. On peut y activer le redémarrage automatique (<code>Unattended-Upgrade::Automatic-Reboot</code>) et une heure de redémarrage ; sur un serveur de production, on préfère souvent planifier soi-même le redémarrage après la mise à jour du noyau.</p>
<div class="callout info"><strong>À savoir : sécurité automatique, version majeure manuelle</strong><p>unattended-upgrades applique les correctifs, jamais un passage à la version majeure suivante de Debian (de 12 à 13, par exemple). Ce passage se prépare : lecture des notes de publication, sauvegarde, modification des dépôts, <code>apt full-upgrade</code>, tests. Debian 12 « Bookworm » reste supporté environ un an après la sortie de Debian 13, puis bénéficie du support à long terme (LTS) assuré par une équipe distincte : planifiez la migration de vos serveurs avant la fin de ce support.</p></div>

<h2>4. systemd et les unités</h2>
<h3>Le premier processus</h3>
<p><strong>systemd</strong> est le premier programme lancé par le noyau au démarrage (il porte le numéro de processus 1, voir m03-c05). Il démarre tous les autres, dans le bon ordre et en parallèle quand c'est possible, les surveille, les relance en cas de panne si on le lui demande, et collecte leurs messages dans le journal. Il remplace l'ancien système d'initialisation SysV, dont il reste quelques traces (scripts dans <code>/etc/init.d</code>, commande <code>service</code>).</p>
<p>systemd manipule des <strong>unités</strong> (<em>units</em>), décrites par des fichiers texte. Le type d'une unité est indiqué par son extension :</p>
<table>
  <thead><tr><th>Type</th><th>Rôle</th><th>Exemple</th></tr></thead>
  <tbody>
    <tr><td><code>.service</code></td><td>un service (démon) ou une tâche ponctuelle</td><td><code>nginx.service</code>, <code>ssh.service</code>, <code>cron.service</code></td></tr>
    <tr><td><code>.target</code></td><td>un groupe d'unités représentant un état du système</td><td><code>multi-user.target</code></td></tr>
    <tr><td><code>.timer</code></td><td>une planification (voir m04-c05)</td><td><code>apt-daily.timer</code>, <code>logrotate.timer</code></td></tr>
    <tr><td><code>.mount</code></td><td>un point de montage (voir m03-c05)</td><td><code>tmp.mount</code></td></tr>
    <tr><td><code>.socket</code></td><td>un point d'écoute qui démarre le service à la première connexion</td><td><code>systemd-journald.socket</code></td></tr>
  </tbody>
</table>
<p>Les fichiers d'unité livrés par les paquets sont dans <code>/usr/lib/systemd/system/</code> et <strong>ne doivent pas être modifiés</strong> : la prochaine mise à jour du paquet les écraserait. Ceux de l'administrateur, et les surcharges, vont dans <code>/etc/systemd/system/</code>, qui a priorité.</p>
<h3>Démarrer n'est pas activer</h3>
<p>C'est la distinction la plus importante de systemd. <strong>Démarrer</strong> (<code>start</code>) lance le service maintenant, sans rien dire du prochain démarrage de la machine. <strong>Activer</strong> (<code>enable</code>) inscrit le service pour qu'il soit lancé automatiquement au démarrage, sans le lancer maintenant. Les deux sont indépendants ; <code>enable --now</code> fait les deux à la fois.</p>
<figure class="schema">
  <svg viewBox="0 0 660 280" role="img" aria-label="Deux axes indépendants d'un service systemd : état actuel (start, stop) et démarrage automatique (enable, disable)">
    <text class="s-title" x="330" y="22" text-anchor="middle">Deux questions indépendantes</text>
    <rect class="s-box" x="20" y="45" width="300" height="90" rx="10"/>
    <text class="s-text" x="170" y="70" text-anchor="middle">Tourne-t-il maintenant ?</text>
    <text class="s-small" x="170" y="92" text-anchor="middle">start / stop / restart / reload</text>
    <text class="s-small" x="170" y="112" text-anchor="middle">is-active : active, inactive, failed</text>
    <rect class="s-accent" x="340" y="45" width="300" height="90" rx="10"/>
    <text class="s-text" x="490" y="70" text-anchor="middle">Démarre-t-il avec la machine ?</text>
    <text class="s-small" x="490" y="92" text-anchor="middle">enable / disable (mask pour interdire)</text>
    <text class="s-small" x="490" y="112" text-anchor="middle">is-enabled : enabled, disabled, masked</text>
    <rect class="s-warm" x="20" y="170" width="300" height="70" rx="10"/>
    <text class="s-text" x="170" y="198" text-anchor="middle">start sans enable</text>
    <text class="s-small" x="170" y="220" text-anchor="middle">fonctionne… jusqu'au prochain redémarrage</text>
    <rect class="s-ok" x="340" y="170" width="300" height="70" rx="10"/>
    <text class="s-text" x="490" y="198" text-anchor="middle">enable --now</text>
    <text class="s-small" x="490" y="220" text-anchor="middle">démarre maintenant et à chaque démarrage</text>
    <path class="s-line" d="M170 135 V170 M490 135 V170"/>
    <text class="s-small" x="330" y="268" text-anchor="middle">Après toute mise en service, vérifiez les deux : is-active et is-enabled.</text>
  </svg>
  <figcaption>L'état courant d'un service et son démarrage automatique se règlent séparément ; oublier enable est une cause classique de panne après un redémarrage.</figcaption>
</figure>
<h3>Les commandes systemctl</h3>
<pre><code class="lang-bash">systemctl status nginx              # état détaillé et dernières lignes du journal
sudo systemctl start nginx          # démarrer
sudo systemctl stop nginx           # arrêter
sudo systemctl restart nginx        # arrêter puis redémarrer (coupe les connexions en cours)
sudo systemctl reload nginx         # relire la configuration sans arrêter (si le service le permet)
sudo systemctl enable nginx         # démarrage automatique au boot
sudo systemctl disable nginx        # plus de démarrage automatique
sudo systemctl enable --now nginx   # activer et démarrer en une commande
systemctl is-active nginx           # réponse courte, pratique dans un script
systemctl is-enabled nginx
systemctl --failed                  # unités en échec : la première commande d'un diagnostic
systemctl list-units --type=service --state=running   # services en cours d'exécution
sudo systemctl mask nginx           # interdire tout démarrage, même manuel (unmask pour annuler)</code></pre>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ systemctl status nginx
● nginx.service - A high performance web server and a reverse proxy server
     Loaded: loaded (/usr/lib/systemd/system/nginx.service; enabled; preset: enabled)
     Active: active (running) since Thu 2026-11-19 14:02:11 CET; 3min ago
       Docs: man:nginx(8)
    Process: 2107 ExecStartPre=/usr/sbin/nginx -t -q -g daemon on; master_process on; (code=exited, status=0/SUCCESS)
    Process: 2108 ExecStart=/usr/sbin/nginx -g daemon on; master_process on; (code=exited, status=0/SUCCESS)
   Main PID: 2110 (nginx)
      Tasks: 3 (limit: 2307)
     Memory: 2.9M (peak: 3.4M)
        CPU: 31ms
     CGroup: /system.slice/nginx.service
             ├─2110 "nginx: master process /usr/sbin/nginx -g daemon on; master_process on;"
             ├─2111 "nginx: worker process"
             └─2112 "nginx: worker process"

Nov 19 14:02:11 SRV-LNX01 systemd[1]: Starting nginx.service - A high performance web server and a reverse proxy server...
Nov 19 14:02:11 SRV-LNX01 systemd[1]: Started nginx.service - A high performance web server and a reverse proxy server.</pre>
<p>Lisez trois lignes en priorité : <strong>Loaded</strong> indique le fichier d'unité utilisé et si le service est activé (<code>enabled</code>) ; <strong>Active</strong> donne l'état (<code>active (running)</code>, <code>inactive (dead)</code> ou <code>failed</code>) et depuis quand ; les dernières lignes du journal en bas expliquent souvent à elles seules un échec. Le nom de l'unité peut s'écrire sans <code>.service</code>. Les lignes de journal affichées par <code>systemctl status</code> supposent le droit de lire le journal (groupe <code>adm</code>, voir l'astuce de la section 6) ; à défaut, lancez la commande avec <code>sudo</code>. Notez que le service SSH s'appelle <code>ssh</code> sous Debian (et <code>sshd</code> sur d'autres distributions).</p>
<h3>Les cibles</h3>
<p>Une <strong>cible</strong> (<em>target</em>) regroupe les unités qui doivent tourner dans un état donné du système. Elles remplacent les anciens niveaux d'exécution (<em>runlevels</em>) :</p>
<table>
  <thead><tr><th>Cible</th><th>État du système</th><th>Ancien niveau</th></tr></thead>
  <tbody>
    <tr><td><code>multi-user.target</code></td><td>serveur complet, en mode texte, réseau et services démarrés (cas de SRV-LNX01)</td><td>3</td></tr>
    <tr><td><code>graphical.target</code></td><td>comme multi-user, plus l'interface graphique</td><td>5</td></tr>
    <tr><td><code>rescue.target</code></td><td>mode de secours : système de fichiers monté, un seul utilisateur, presque aucun service</td><td>1</td></tr>
    <tr><td><code>emergency.target</code></td><td>mode d'urgence : racine en lecture seule, le strict minimum</td><td>aucun</td></tr>
  </tbody>
</table>
<pre><code class="lang-bash">systemctl get-default                      # cible de démarrage par défaut
sudo systemctl set-default multi-user.target
systemctl list-dependencies multi-user.target | less</code></pre>
<p>Activer un service, c'est en réalité créer un lien symbolique qui le rattache à la cible indiquée dans la section <code>[Install]</code> de son unité, le plus souvent <code>multi-user.target</code> : <code>systemctl enable</code> affiche d'ailleurs le lien qu'il crée.</p>

<h2>5. Écrire et surcharger une unité de service</h2>
<h3>Une unité de service simple</h3>
<p>L'application de suivi des tournées comporte un petit programme de synchronisation, livré par l'éditeur dans <code>/opt/tournees</code>, qui doit tourner en permanence sous le compte de service <code>svc-tournees</code> (créé en m03-c03). Plutôt que de le lancer à la main ou depuis un script de démarrage bricolé, on écrit une unité :</p>
<pre><code class="lang-text"># /etc/systemd/system/tournees-sync.service
[Unit]
Description=Synchronisation des tournées avec le logiciel de gestion du transport
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=svc-tournees
Group=svc-tournees
WorkingDirectory=/var/lib/tournees
ExecStart=/opt/tournees/bin/tournees-sync --config /etc/tournees/sync.conf
Restart=on-failure
RestartSec=10

[Install]
WantedBy=multi-user.target</code></pre>
<ul>
  <li><strong>[Unit]</strong> décrit l'unité et ses dépendances : <code>After=</code> règle l'ordre de démarrage, <code>Wants=</code> demande le démarrage d'une autre unité ; ici, attendre que le réseau soit opérationnel.</li>
  <li><strong>[Service]</strong> décrit le lancement : <code>Type=simple</code> pour un programme qui reste au premier plan (<code>oneshot</code> pour une tâche qui se termine, comme dans les timers de m04-c05), le compte d'exécution, le répertoire de travail, la commande en <strong>chemin absolu</strong>, et la politique de redémarrage automatique en cas d'échec.</li>
  <li><strong>[Install]</strong> indique à quelle cible rattacher le service lors de <code>enable</code>.</li>
</ul>
<pre><code class="lang-bash">sudo systemctl daemon-reload                  # systemd relit les fichiers d'unité
sudo systemctl enable --now tournees-sync     # activer et démarrer
systemctl status tournees-sync
systemctl cat tournees-sync                   # afficher l'unité réellement utilisée</code></pre>
<div class="callout warn"><strong>Piège : oublier daemon-reload</strong><p>systemd garde les unités en mémoire. Après la création ou la modification d'un fichier d'unité, tant que vous n'avez pas lancé <code>sudo systemctl daemon-reload</code>, il continue d'utiliser l'ancienne version, et <code>systemctl status</code> affiche un avertissement indiquant que le fichier a changé sur le disque. Autre erreur fréquente : écrire <code>ExecStart=tournees-sync</code> sans chemin, ou lancer un programme qui se met lui-même en arrière-plan avec <code>Type=simple</code> ; systemd croit alors que le service s'est arrêté.</p></div>
<h3>Surcharger une unité livrée par un paquet</h3>
<p>Pour modifier le comportement de nginx (le relancer automatiquement s'il s'arrête, par exemple), on ne touche pas au fichier de <code>/usr/lib/systemd/system/</code>. On crée une <strong>surcharge</strong> (<em>drop-in</em>) avec <code>sudo systemctl edit nginx</code>, qui ouvre un éditeur, enregistre le contenu dans <code>/etc/systemd/system/nginx.service.d/override.conf</code> et recharge systemd :</p>
<pre><code class="lang-text"># /etc/systemd/system/nginx.service.d/override.conf
[Service]
Restart=on-failure
RestartSec=5</code></pre>
<p>Seules les directives indiquées sont remplacées ; le reste de l'unité d'origine continue de s'appliquer et de suivre les mises à jour du paquet. <code>systemctl cat nginx</code> affiche l'unité d'origine suivie de ses surcharges, et <code>sudo systemctl revert nginx</code> les supprime toutes. La même approche existe pour la plupart des fichiers de configuration de systemd, comme le journal (section 7).</p>
<div class="callout cas"><strong>Cas réel</strong><p>Un prestataire installe chez un client un service de collecte écrit en interne. Il le teste avec <code>systemctl start</code>, constate que tout fonctionne et clôture l'intervention. Trois semaines plus tard, une coupure électrique redémarre le serveur : le service ne redémarre pas, et personne ne s'en aperçoit avant la fin du mois, quand les données manquent pour la facturation. <code>systemctl is-enabled</code> aurait répondu <code>disabled</code>. La procédure de recette du client impose désormais un redémarrage complet du serveur après toute mise en service, puis la vérification de <code>systemctl --failed</code> et de l'état de chaque service attendu.</p></div>

<h2>6. Le journal de systemd : journald et journalctl</h2>
<h3>Un journal centralisé et structuré</h3>
<p>Le service <strong>systemd-journald</strong> collecte les messages du noyau, de systemd et de tous les services (leur sortie standard et leurs erreurs), et les enregistre dans un journal binaire indexé. Chaque entrée porte des métadonnées : date, machine, unité, processus, utilisateur, <strong>priorité</strong>. On le consulte avec <code>journalctl</code>, qui affiche le résultat dans <code>less</code>. Sur Debian 12 et 13, le journal est <strong>persistant</strong> : il est stocké dans <code>/var/log/journal/</code> et survit aux redémarrages.</p>
<div class="callout info"><strong>À savoir : rsyslog n'est plus installé par défaut</strong><p>Depuis Debian 12, le service rsyslog, qui écrivait les messages dans des fichiers texte comme <code>/var/log/syslog</code> et <code>/var/log/auth.log</code>, n'est plus installé par défaut. Beaucoup de procédures et de forums font encore référence à ces fichiers : sur SRV-LNX01, ils n'existent pas, et c'est <code>journalctl</code> qu'il faut utiliser. Si un outil ou une politique de centralisation exige des fichiers texte ou un envoi syslog vers un serveur distant, on installe rsyslog (<code>sudo apt install rsyslog</code>), qui reçoit ses messages de journald (voir m14-c02).</p></div>
<h3>Filtrer le journal</h3>
<table>
  <thead><tr><th>Option</th><th>Effet</th><th>Exemple</th></tr></thead>
  <tbody>
    <tr><td><code>-u unité</code></td><td>messages d'une unité</td><td><code>journalctl -u nginx</code></td></tr>
    <tr><td><code>-p priorité</code></td><td>messages de cette priorité et des plus graves</td><td><code>journalctl -p err</code></td></tr>
    <tr><td><code>--since</code>, <code>--until</code></td><td>intervalle de temps</td><td><code>--since "2026-11-19 08:00" --until "2026-11-19 09:00"</code>, <code>--since today</code>, <code>--since "1 hour ago"</code></td></tr>
    <tr><td><code>-f</code></td><td>suivre en direct, comme <code>tail -f</code></td><td><code>journalctl -fu nginx</code></td></tr>
    <tr><td><code>-b</code></td><td>depuis le dernier démarrage ; <code>-b -1</code> pour le démarrage précédent</td><td><code>journalctl -b -1 -p warning</code></td></tr>
    <tr><td><code>-n 50</code>, <code>-r</code></td><td>les 50 dernières lignes ; ordre inverse (plus récent en tête)</td><td><code>journalctl -u ssh -n 50</code></td></tr>
    <tr><td><code>-k</code></td><td>messages du noyau seulement (équivalent de <code>dmesg</code>)</td><td><code>journalctl -k -b</code></td></tr>
    <tr><td><code>-e</code>, <code>--no-pager</code></td><td>aller directement à la fin ; ne pas utiliser <code>less</code></td><td><code>journalctl -u cron -e</code></td></tr>
  </tbody>
</table>
<p>Les priorités reprennent celles de syslog, de la plus grave à la moins grave : <code>emerg</code> (0), <code>alert</code> (1), <code>crit</code> (2), <code>err</code> (3), <code>warning</code> (4), <code>notice</code> (5), <code>info</code> (6), <code>debug</code> (7). Les filtres se combinent :</p>
<pre><code class="lang-bash">journalctl -u nginx --since today                 # que s'est-il passé aujourd'hui pour nginx ?
journalctl -u cron --since today                  # exécutions des tâches cron (voir m04-c02)
journalctl -p err -b                              # toutes les erreurs depuis le démarrage
journalctl -u ssh --since "2026-11-19 07:00" --until "2026-11-19 09:00"
journalctl _COMM=sudo --since yesterday           # utilisations de sudo (voir m03-c03)
journalctl --list-boots                           # liste des démarrages enregistrés
sudo journalctl -fu tournees-sync                 # suivre en direct pendant un test</code></pre>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ journalctl -u nginx --since today
Nov 19 15:41:07 SRV-LNX01 systemd[1]: Reloading nginx.service - A high performance web server and a reverse proxy server...
Nov 19 15:41:07 SRV-LNX01 nginx[2390]: 2026/11/19 15:41:07 [emerg] 2390#2390: unknown directive "servr_name" in /etc/nginx/sites-enabled/tournees:3
Nov 19 15:41:07 SRV-LNX01 systemd[1]: nginx.service: Control process exited, code=exited, status=1/FAILURE
Nov 19 15:41:07 SRV-LNX01 systemd[1]: Reload failed for nginx.service - A high performance web server and a reverse proxy server.</pre>
<p>Cette sortie montre une faute de frappe dans la configuration du site : le rechargement a échoué, mais nginx continue de tourner avec l'ancienne configuration, ce qui explique pourquoi un <code>reload</code> est plus sûr qu'un <code>restart</code>. Le message donne le fichier et le numéro de ligne. Un <code>sudo nginx -t</code> avant le rechargement aurait détecté l'erreur.</p>
<div class="callout tip"><strong>Astuce de pro : lire le journal sans sudo</strong><p>Un utilisateur ordinaire ne voit avec <code>journalctl</code> que ses propres messages, et le programme le signale par un avertissement. Les membres des groupes <code>adm</code> ou <code>systemd-journal</code> voient tout le journal sans sudo. Ajouter au groupe <code>adm</code> les comptes qui font du diagnostic leur donne la lecture des journaux sans aucun droit d'administration supplémentaire. Sur SRV-LNX01, <code>adm.dupont</code> y a été ajouté (<code>sudo usermod -aG adm adm.dupont</code>, puis reconnexion) : c'est pourquoi les exemples de ce chapitre et des suivants lancent <code>journalctl</code> et <code>systemctl status</code> sans sudo tout en affichant les messages du système. Sans cette appartenance, préfixez ces commandes par <code>sudo</code>.</p></div>
<div class="callout cas"><strong>Cas réel</strong><p>Un lundi matin, les chauffeurs de Transports Durand signalent que l'application de suivi des tournées a été indisponible pendant la nuit. Le technicien commence par <code>journalctl -b -1 -p warning</code> pour voir si le serveur a redémarré, puis <code>journalctl --list-boots</code> : un redémarrage a bien eu lieu à 2 h 14. Le journal du démarrage précédent se termine par des messages du noyau signalant un manque de mémoire (<em>Out of memory</em>) et l'arrêt forcé du processus de synchronisation, puis un redémarrage déclenché par l'hyperviseur. Au démarrage suivant, <code>journalctl -u tournees-sync -b</code> montre que le service a échoué faute de réseau, l'unité ne déclarant pas encore <code>After=network-online.target</code>. Deux corrections en découlent : l'ajout des dépendances réseau dans l'unité, et une augmentation de la mémoire de la VM, avec la mise en place d'une supervision (voir m14-c03).</p></div>

<h2>7. Maîtriser la taille des journaux</h2>
<h3>La taille du journal de systemd</h3>
<p>journald limite lui-même sa taille : par défaut, il n'occupe pas plus de 10 % du système de fichiers qui l'héberge (avec un plafond de 4 Gio) et laisse au moins 15 % d'espace libre. Pour fixer une limite explicite, on crée un fichier de surcharge, plutôt que de modifier le fichier principal :</p>
<pre><code class="lang-text"># /etc/systemd/journald.conf.d/taille.conf
[Journal]
SystemMaxUse=500M
MaxRetentionSec=3month</code></pre>
<pre><code class="lang-bash">sudo mkdir -p /etc/systemd/journald.conf.d
sudoedit /etc/systemd/journald.conf.d/taille.conf
sudo systemctl restart systemd-journald     # appliquer la nouvelle limite
journalctl --disk-usage                     # place occupée par le journal
sudo journalctl --vacuum-time=30d           # supprimer immédiatement les entrées de plus de 30 jours
sudo journalctl --vacuum-size=300M          # ou réduire le journal à 300 Mo</code></pre>
<h3>La rotation des fichiers journaux avec logrotate</h3>
<p>Certains logiciels écrivent encore leurs propres fichiers dans <code>/var/log</code> : nginx y place <code>access.log</code> et <code>error.log</code>, dpkg et apt leur historique. Sans précaution, ces fichiers grossissent indéfiniment. L'outil <strong>logrotate</strong>, déclenché chaque jour par <code>logrotate.timer</code>, procède à leur <strong>rotation</strong> : le fichier courant est renommé (<code>access.log.1</code>), les anciens sont compressés (<code>access.log.2.gz</code>) et les plus vieux supprimés au-delà d'un nombre défini. La configuration générale est dans <code>/etc/logrotate.conf</code>, et chaque paquet dépose sa règle dans <code>/etc/logrotate.d/</code>. Extrait simplifié de celle de nginx :</p>
<pre><code class="lang-text"># /etc/logrotate.d/nginx (extrait simplifié)
/var/log/nginx/*.log {
    daily
    rotate 14
    compress
    delaycompress
    missingok
    notifempty
    create 0640 www-data adm
    sharedscripts
    postrotate
        invoke-rc.d nginx rotate &gt;/dev/null 2&gt;&amp;1
    endscript
}</code></pre>
<p>Lecture des directives : rotation quotidienne (<code>daily</code>), conservation de 14 fichiers (<code>rotate 14</code>), compression gzip des anciens fichiers (<code>compress</code>), sauf le plus récent, <code>.1</code>, encore lu par certains outils (<code>delaycompress</code>), pas d'erreur si le fichier manque (<code>missingok</code>), pas de rotation d'un fichier vide (<code>notifempty</code>), et création du nouveau fichier avec les droits, le propriétaire et le groupe indiqués (<code>create</code>). Dans ces fichiers, un commentaire doit occuper sa propre ligne, commençant par <code>#</code> : ne l'écrivez pas à la suite d'une directive. Le bloc <code>postrotate</code> demande à nginx de rouvrir ses fichiers après la rotation ; sans cela, il continuerait d'écrire dans le fichier renommé. Pour tester une règle sans rien modifier, lancez <code>sudo logrotate -d /etc/logrotate.d/nginx</code> (mode débogage, simulation).</p>
<div class="callout warn"><strong>Piège : supprimer un journal ouvert</strong><p>Face à un disque plein, supprimer avec <code>rm</code> un gros fichier journal en cours d'écriture ne libère pas l'espace : le service garde le fichier ouvert et continue d'y écrire, et l'espace n'est rendu qu'à la fermeture du fichier ou au redémarrage du service. Videz plutôt le fichier sans le supprimer (<code>sudo truncate -s 0 /var/log/nginx/access.log</code>), puis corrigez la règle de rotation. L'analyse de l'occupation disque avec <code>df</code> et <code>du</code> est détaillée en m03-c05.</p></div>

<h2>Conclusion</h2>
<p>Les logiciels d'un serveur Debian s'installent sous forme de paquets, depuis des dépôts signés déclarés au format deb822 dans <code>/etc/apt/sources.list.d/debian.sources</code> ou à l'ancien format <code>sources.list</code>. <code>apt update</code> rafraîchit les index, <code>apt upgrade</code> et <code>apt full-upgrade</code> mettent à jour, <code>remove</code> garde la configuration quand <code>purge</code> l'efface, et <code>dpkg</code> interroge la base des paquets installés ; unattended-upgrades applique chaque jour les correctifs de sécurité. systemd démarre et surveille les services : <code>start</code> agit maintenant, <code>enable</code> au prochain démarrage, <code>reload</code> relit la configuration sans couper le service, et une unité ou une surcharge dans <code>/etc/systemd/system</code> se prend en compte après <code>daemon-reload</code>. Enfin, <code>journalctl</code> filtre le journal par unité, priorité, période ou démarrage, et journald comme logrotate limitent la place occupée. Le chapitre suivant (m03-c05) s'intéresse aux processus et aux disques : ce que consomment les services que vous venez d'installer, et où ils stockent leurs données.</p>
`,
  resume: [
    "Un paquet .deb contient un logiciel, ses métadonnées et ses dépendances ; apt les résout et télécharge depuis les dépôts, dpkg installe et tient la base des paquets.",
    "Debian 13 déclare ses dépôts au format deb822 dans /etc/apt/sources.list.d/debian.sources ; l'ancien /etc/apt/sources.list (une ligne par dépôt) reste lu ; ne jamais mélanger les versions.",
    "apt update rafraîchit les index ; apt upgrade met à jour sans supprimer ; apt full-upgrade peut supprimer des paquets ; remove garde la configuration, purge l'efface.",
    "apt search, show, policy et list consultent sans sudo ; dpkg -l, -L et -S interrogent les paquets installés ; dpkg --configure -a termine une installation interrompue.",
    "unattended-upgrades, activé par /etc/apt/apt.conf.d/20auto-upgrades, installe chaque jour les correctifs de sécurité et ceux des versions intermédiaires, jamais une version majeure.",
    "systemd (PID 1) gère des unités : .service, .target, .timer, .mount, .socket ; les unités des paquets sont dans /usr/lib/systemd/system, celles de l'administrateur dans /etc/systemd/system.",
    "start lance maintenant, enable au démarrage ; enable --now fait les deux ; reload relit la configuration sans couper ; vérifier is-active et is-enabled, et systemctl --failed.",
    "multi-user.target est la cible d'un serveur sans interface graphique ; rescue.target et emergency.target servent au dépannage.",
    "Une unité de service comprend [Unit], [Service] (ExecStart en chemin absolu, User, Restart) et [Install] ; daemon-reload après toute modification ; systemctl edit crée une surcharge.",
    "journalctl filtre par unité (-u), priorité (-p err), période (--since, --until), démarrage (-b, -b -1) et suit en direct (-f) ; les groupes adm et systemd-journal lisent tout le journal.",
    "Depuis Debian 12, rsyslog n'est plus installé : pas de /var/log/syslog ni de /var/log/auth.log, le journal persistant est dans /var/log/journal.",
    "La taille du journal se règle dans /etc/systemd/journald.conf.d (SystemMaxUse) ou avec journalctl --vacuum ; logrotate fait tourner, compresse et purge les fichiers de /var/log."
  ],
  glossaire: [
    { terme: "Paquet", definition: "Archive (.deb sous Debian) contenant un logiciel, ses métadonnées, ses dépendances et ses scripts d'installation." },
    { terme: "Dépôt (repository)", definition: "Serveur qui publie des paquets signés et leurs index, déclaré dans la configuration d'apt." },
    { terme: "Dépendance", definition: "Paquet dont un autre paquet a besoin pour fonctionner, installé automatiquement par apt." },
    { terme: "deb822", definition: "Format de déclaration des dépôts en blocs de champs (Types, URIs, Suites, Components, Signed-By), utilisé par Debian 13 dans les fichiers .sources." },
    { terme: "dpkg", definition: "Outil de bas niveau de Debian qui installe les fichiers .deb et tient la base des paquets installés." },
    { terme: "unattended-upgrades", definition: "Paquet qui installe automatiquement et quotidiennement les mises à jour de sécurité." },
    { terme: "systemd", definition: "Gestionnaire du système et des services, premier processus lancé par le noyau (PID 1)." },
    { terme: "Unité (unit)", definition: "Objet géré par systemd (service, cible, timer, montage, socket), décrit par un fichier texte." },
    { terme: "Cible (target)", definition: "Unité qui regroupe les unités nécessaires à un état du système, comme multi-user.target." },
    { terme: "Surcharge (drop-in)", definition: "Fichier placé dans un répertoire .d qui remplace certaines directives d'une configuration sans modifier le fichier d'origine." },
    { terme: "journald", definition: "Service de systemd qui collecte et stocke les messages du noyau, du système et des services dans un journal indexé." },
    { terme: "journalctl", definition: "Commande de consultation et de filtrage du journal de systemd." },
    { terme: "Priorité", definition: "Niveau de gravité d'un message de journal, de emerg (0) à debug (7)." },
    { terme: "Rotation des journaux", definition: "Renommage, compression et suppression périodiques des fichiers journaux, assurés par logrotate." },
    { terme: "rsyslog", definition: "Service syslog qui écrit les messages dans des fichiers texte ou les transmet à un serveur distant ; absent par défaut depuis Debian 12." }
  ],
  videos: [
    { type: "chaine", titre: "Adrien Linuxtricks", detail: "Vidéos en français sur apt, systemd, la création d'unités et journalctl." },
    { type: "recherche", titre: "apt update upgrade full-upgrade différence Debian", detail: "Comprendre les commandes de mise à jour et la lecture des listes affichées par apt." },
    { type: "recherche", titre: "systemctl enable start différence systemd tutoriel", detail: "Revoir la différence entre démarrer et activer un service, et la lecture de systemctl status." },
    { type: "recherche", titre: "créer un service systemd fichier unit Linux", detail: "Voir l'écriture complète d'une unité de service et son activation." },
    { type: "recherche", titre: "journalctl filtrer logs systemd tutoriel français", detail: "S'entraîner aux filtres par unité, priorité et période." },
    { type: "chaine", titre: "Xavki", detail: "Nombreuses vidéos courtes en français sur l'administration Linux, systemd et les journaux." }
  ]
});

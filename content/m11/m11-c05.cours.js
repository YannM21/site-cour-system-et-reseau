COURSE.registerChapter({
  id: "m11-c05",
  objectifs: [
    "Expliquer la différence entre une machine virtuelle et un conteneur, et choisir l'un ou l'autre selon le besoin",
    "Décrire les notions d'image, de couche, d'étiquette et de registre",
    "Installer Docker Engine sur Debian 13 et exploiter des conteneurs avec docker run, ps, logs, exec, stop et rm",
    "Conserver les données d'un conteneur avec un volume et publier un port de manière maîtrisée",
    "Écrire un Dockerfile simple et un fichier compose.yaml, puis piloter une application avec docker compose",
    "Appliquer les règles de sécurité de base : groupe docker, images de confiance, secrets, ports publiés et pare-feu"
  ],
  prerequis: [
    "Chapitres m11-c01 et m11-c03 (notions d'hyperviseur et conteneurs système LXC)",
    "Administration Linux : paquets, services systemd, utilisateurs et groupes (m03-c03 et m03-c04)",
    "TCP, UDP et ports (m05-c05) ; NAT (m06-c05)"
  ],
  cours: `
<h2>Introduction : pourquoi les conteneurs concernent aussi le technicien</h2>
<p>Les conteneurs sont souvent présentés comme un sujet de développeurs. Sur le terrain, le technicien systèmes et réseaux les rencontre pourtant très vite : un éditeur livre son logiciel « sous forme d'image Docker », un outil de supervision ou de gestion de parc s'installe en une commande <code>docker compose up</code>, un serveur Linux d'une PME fait tourner une dizaine de petits services en conteneurs. Il faut alors savoir lire ce qui tourne, consulter les journaux, redémarrer un service, mettre à jour une image sans perdre les données, et repérer les erreurs de configuration qui ouvrent une base de données à tout internet.</p>
<p>Ce chapitre donne ces bases avec Docker, l'outil le plus répandu, et présente son alternative Podman. Il ne traite ni du développement d'applications, ni de l'orchestration à grande échelle (Kubernetes), qui dépassent le niveau du parcours.</p>

<h2>1. Machine virtuelle ou conteneur</h2>
<h3>Deux niveaux d'isolation</h3>
<p>Une <strong>machine virtuelle</strong> virtualise un ordinateur complet : l'hyperviseur présente un matériel virtuel, sur lequel s'exécute un système d'exploitation entier avec son propre noyau (m11-c01). Un <strong>conteneur</strong> virtualise seulement l'environnement d'un processus : il partage le noyau du système hôte, mais voit sa propre arborescence de fichiers, ses propres interfaces réseau, ses propres processus et ses propres utilisateurs.</p>
<figure class="schema">
  <svg viewBox="0 0 660 300" role="img" aria-label="Comparaison des empilements : à gauche trois VM avec chacune un système invité complet sur un hyperviseur ; à droite trois conteneurs sur un moteur de conteneurs et un seul noyau">
    <text class="s-title" x="160" y="22" text-anchor="middle">Machines virtuelles</text>
    <rect class="s-ok" x="20" y="35" width="90" height="34" rx="5"/><text class="s-small" x="65" y="56" text-anchor="middle">Appli A</text>
    <rect class="s-ok" x="115" y="35" width="90" height="34" rx="5"/><text class="s-small" x="160" y="56" text-anchor="middle">Appli B</text>
    <rect class="s-ok" x="210" y="35" width="90" height="34" rx="5"/><text class="s-small" x="255" y="56" text-anchor="middle">Appli C</text>
    <rect class="s-warm" x="20" y="73" width="90" height="56" rx="5"/><text class="s-small" x="65" y="96" text-anchor="middle">Système</text><text class="s-small" x="65" y="112" text-anchor="middle">+ noyau</text>
    <rect class="s-warm" x="115" y="73" width="90" height="56" rx="5"/><text class="s-small" x="160" y="96" text-anchor="middle">Système</text><text class="s-small" x="160" y="112" text-anchor="middle">+ noyau</text>
    <rect class="s-warm" x="210" y="73" width="90" height="56" rx="5"/><text class="s-small" x="255" y="96" text-anchor="middle">Système</text><text class="s-small" x="255" y="112" text-anchor="middle">+ noyau</text>
    <rect class="s-accent" x="20" y="135" width="280" height="40" rx="6"/><text class="s-text" x="160" y="160" text-anchor="middle">Hyperviseur</text>
    <rect class="s-box" x="20" y="181" width="280" height="40" rx="6"/><text class="s-text" x="160" y="206" text-anchor="middle">Matériel</text>
    <text class="s-small" x="160" y="245" text-anchor="middle">Isolation forte, démarrage en minutes,</text>
    <text class="s-small" x="160" y="261" text-anchor="middle">plusieurs Go par VM, tout système invité</text>
    <text class="s-title" x="500" y="22" text-anchor="middle">Conteneurs</text>
    <rect class="s-ok" x="360" y="73" width="90" height="56" rx="5"/><text class="s-small" x="405" y="90" text-anchor="middle">Appli A</text><text class="s-small" x="405" y="105" text-anchor="middle">+ biblio-</text><text class="s-small" x="405" y="120" text-anchor="middle">thèques</text>
    <rect class="s-ok" x="455" y="73" width="90" height="56" rx="5"/><text class="s-small" x="500" y="90" text-anchor="middle">Appli B</text><text class="s-small" x="500" y="105" text-anchor="middle">+ biblio-</text><text class="s-small" x="500" y="120" text-anchor="middle">thèques</text>
    <rect class="s-ok" x="550" y="73" width="90" height="56" rx="5"/><text class="s-small" x="595" y="90" text-anchor="middle">Appli C</text><text class="s-small" x="595" y="105" text-anchor="middle">+ biblio-</text><text class="s-small" x="595" y="120" text-anchor="middle">thèques</text>
    <rect class="s-accent" x="360" y="135" width="280" height="40" rx="6"/><text class="s-text" x="500" y="160" text-anchor="middle">Moteur (Docker) + noyau Linux unique</text>
    <rect class="s-box" x="360" y="181" width="280" height="40" rx="6"/><text class="s-text" x="500" y="206" text-anchor="middle">Matériel ou VM</text>
    <text class="s-small" x="500" y="245" text-anchor="middle">Isolation plus faible, démarrage en secondes,</text>
    <text class="s-small" x="500" y="261" text-anchor="middle">quelques dizaines de Mo, même noyau</text>
  </svg>
  <figcaption>Chaque VM embarque son propre système et son noyau ; les conteneurs partagent le noyau de l'hôte et n'emportent que l'application et ses dépendances.</figcaption>
</figure>
<p>Cette isolation repose sur deux mécanismes du noyau Linux. Les <strong>espaces de noms</strong> (<em>namespaces</em>) donnent à chaque conteneur sa propre vue des processus, du réseau, des points de montage, du nom d'hôte et des utilisateurs. Les <strong>groupes de contrôle</strong> (<em>cgroups</em>) limitent les ressources qu'il peut consommer : processeur, mémoire, entrées/sorties. Un conteneur n'est donc pas une petite VM : c'est un processus ordinaire de l'hôte, enfermé dans une vue restreinte du système. La commande <code>ps</code> de l'hôte le voit d'ailleurs comme n'importe quel autre processus.</p>

<h3>Conteneur système et conteneur d'application</h3>
<p>Les conteneurs LXC de Proxmox VE (m11-c03) sont des <strong>conteneurs système</strong> : ils exécutent une distribution Linux complète, avec systemd, SSH et plusieurs services, et s'administrent comme une petite VM. Les conteneurs Docker sont des <strong>conteneurs d'application</strong> : ils exécutent en principe <strong>un seul processus principal</strong> (un serveur web, une base de données), sans système d'initialisation ni accès SSH. On ne « se connecte » pas à un conteneur Docker pour le mettre à jour : on le remplace par un nouveau conteneur issu d'une image plus récente.</p>
<table>
  <thead><tr><th>Critère</th><th>Machine virtuelle</th><th>Conteneur d'application</th></tr></thead>
  <tbody>
    <tr><td>Système invité</td><td>N'importe lequel (Windows, Linux, BSD)</td><td>Même noyau que l'hôte : conteneurs Linux sur un hôte Linux</td></tr>
    <tr><td>Isolation</td><td>Forte, assurée par le matériel et l'hyperviseur</td><td>Plus faible : une faille du noyau touche tous les conteneurs</td></tr>
    <tr><td>Démarrage, empreinte</td><td>Minutes ; plusieurs Go</td><td>Secondes ; quelques dizaines à centaines de Mo</td></tr>
    <tr><td>Mise à jour</td><td>Mise à jour du système en place</td><td>Remplacement du conteneur par une nouvelle image</td></tr>
    <tr><td>Usage typique</td><td>Contrôleur de domaine, serveur de fichiers Windows, serveur complet</td><td>Services web, outils internes, applications livrées en image</td></tr>
  </tbody>
</table>
<p>Les deux se combinent : en entreprise, Docker tourne presque toujours <strong>dans une VM</strong> Linux, qui apporte l'isolation forte et les sauvegardes de l'hyperviseur. Sur un poste Windows, Docker Desktop fait de même avec une VM légère WSL 2 : les conteneurs Linux ne tournent jamais directement sur le noyau Windows. Pour les exemples de ce chapitre, Transports Durand ajoute une VM de test <code>SRV-DOCK01</code> (Debian 13, <code>10.10.10.70</code>, VLAN 10).</p>

<h2>2. Images, couches et registres</h2>
<h3>L'image</h3>
<p>Une <strong>image</strong> est un modèle en lecture seule qui contient tout ce dont l'application a besoin : fichiers du programme, bibliothèques, configuration par défaut, et la commande à lancer. Un <strong>conteneur</strong> est une instance en cours d'exécution d'une image, comme un processus est une instance d'un programme. On peut lancer dix conteneurs à partir d'une même image.</p>
<p>Une image est désignée par un nom et une <strong>étiquette</strong> (<em>tag</em>) : <code>nginx:stable</code>, <code>postgres:17</code>, <code>debian:13-slim</code>. Sans étiquette, Docker utilise <code>latest</code>, qui signifie seulement « la dernière publiée au moment du téléchargement » : deux serveurs qui ont téléchargé <code>latest</code> à six mois d'écart n'exécutent pas la même version. En production, on fixe toujours une étiquette de version précise, relevée sur la page de l'image.</p>
<h3>Les couches</h3>
<p>Une image est un empilement de <strong>couches</strong> (<em>layers</em>) en lecture seule : chaque instruction de construction ajoute une couche contenant les fichiers ajoutés ou modifiés. Au lancement, Docker pose au-dessus une couche inscriptible propre au conteneur. C'est le même principe que les disques de différenciation des instantanés (m11-c04), appliqué aux fichiers.</p>
<pre class="schema">
   Conteneur « web »            Conteneur « web2 »
  +--------------------------+ +--------------------------+
  | couche inscriptible      | | couche inscriptible      |  &lt;- propre à chaque conteneur,
  +--------------------------+ +--------------------------+     perdue à sa suppression
  +--------------------------------------------------------+
  | couche 3 : fichiers du site (COPY site/)               |  ┐
  | couche 2 : configuration de nginx                      |  │ image consignes:1.0
  | couche 1 : système de base Debian minimal              |  ┘ lecture seule, partagée
  +--------------------------------------------------------+
</pre>
<p>Deux conséquences pratiques. Les couches communes ne sont stockées et téléchargées qu'une fois, même si dix images les utilisent. Et surtout, <strong>tout ce qu'un conteneur écrit dans sa couche inscriptible disparaît quand on le supprime</strong> : les données à conserver doivent être placées dans un volume (section 4).</p>
<h3>Les registres</h3>
<p>Les images sont stockées dans des <strong>registres</strong> (<em>registries</em>). Le registre public par défaut est Docker Hub ; on rencontre aussi GitHub Container Registry (<code>ghcr.io</code>), les registres des fournisseurs de cloud et des registres privés d'entreprise (Harbor, GitLab). Sur Docker Hub, privilégiez les <strong>images officielles</strong> (<code>nginx</code>, <code>postgres</code>, <code>debian</code>, sans préfixe d'organisation) et celles d'éditeurs vérifiés. Une image publiée par un inconnu peut contenir un logiciel de minage ou une porte dérobée. Le téléchargement anonyme depuis Docker Hub est par ailleurs soumis à une limite de nombre de téléchargements par adresse IP ; une entreprise qui déploie beaucoup utilise un compte ou un registre miroir.</p>

<h2>3. Installer Docker sur Debian 13</h2>
<p>Deux voies existent, et il faut en choisir une seule :</p>
<ul>
  <li><strong>Le paquet <code>docker.io</code> de Debian</strong> : maintenu par Debian, mis à jour avec le reste du système par <code>apt upgrade</code> et suivi par l'équipe sécurité de Debian, mais généralement d'une version moins récente que celle de Docker. Le plugin Compose est fourni par un paquet séparé ; vérifiez après installation que <code>docker compose version</code> répond.</li>
  <li><strong>Le dépôt officiel de Docker</strong> (paquets <code>docker-ce</code>) : versions les plus récentes, publiées par Docker Inc., avec les plugins Buildx et Compose. C'est la méthode décrite dans la documentation de Docker, qui prend en charge Debian 13 « Trixie » et Debian 12.</li>
</ul>
<p>Les deux familles de paquets entrent en conflit : la documentation de Docker demande de retirer <code>docker.io</code>, <code>docker-compose</code>, <code>docker-doc</code>, <code>podman-docker</code>, <code>containerd</code> et <code>runc</code> avant d'installer <code>docker-ce</code>. Voici la méthode du dépôt officiel, telle que documentée fin 2026 ; reportez-vous à la page d'installation de Docker pour Debian avant de l'appliquer, car le format du dépôt a déjà changé par le passé.</p>
<pre><code class="lang-bash"># Clé de signature du dépôt Docker
sudo apt update
sudo apt install ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/debian/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

# Déclaration du dépôt au format deb822 (fichier .sources)
sudo tee /etc/apt/sources.list.d/docker.sources &lt;&lt;EOF
Types: deb
URIs: https://download.docker.com/linux/debian
Suites: $(. /etc/os-release &amp;&amp; echo "$VERSION_CODENAME")
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
EOF

# Installation du moteur, du client et des plugins
sudo apt update
sudo apt install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Vérification
sudo systemctl status docker
sudo docker run hello-world</code></pre>
<p>Le service <code>docker</code> est géré par systemd (m03-c04) et démarre avec le système. Le démon <code>dockerd</code> s'exécute en root ; la commande <code>docker</code> n'est qu'un client qui lui envoie des ordres par le socket <code>/var/run/docker.sock</code>.</p>
<div class="callout warn"><strong>Danger</strong><p>La documentation propose d'ajouter son compte au groupe <code>docker</code> pour éviter de taper <code>sudo</code>. Sachez ce que cela signifie : <strong>appartenir au groupe docker équivaut à être root sur l'hôte</strong>, car on peut lancer un conteneur qui monte la racine du système (<code>docker run -v /:/hote</code>) et la modifier librement. N'ajoutez à ce groupe que des administrateurs, au même titre que le groupe sudo, et jamais un compte de service ou un utilisateur ordinaire.</p></div>

<h2>4. Exploiter des conteneurs</h2>
<h3>Le cycle de vie</h3>
<p>Les commandes de cette section sont tapées sur <code>SRV-DOCK01</code> par <code>adm.dupont</code>, administrateur de la VM, que l'on a ajouté au groupe docker en connaissance de cause (<code>sudo usermod -aG docker adm.dupont</code>, effectif à la session suivante). Pour un compte qui n'en fait pas partie, préfixez chaque commande par <code>sudo</code>.</p>
<pre><code class="lang-bash"># Télécharger une image, puis lancer un conteneur nginx en arrière-plan
docker pull nginx:stable
docker run -d --name web -p 8080:80 --restart unless-stopped nginx:stable

# Conteneurs en cours d'exécution (-a : y compris arrêtés)
docker ps
docker ps -a

# Journaux du conteneur (sortie standard du processus), en continu avec -f
docker logs --tail 20 -f web

# Ouvrir un shell dans le conteneur en cours d'exécution, pour diagnostiquer
docker exec -it web sh

# Arrêter, redémarrer, supprimer
docker stop web
docker start web
docker rm -f web

# Images présentes et espace occupé
docker image ls
docker system df</code></pre>
<p>Les options de <code>docker run</code> à connaître : <code>-d</code> détache le conteneur (arrière-plan) ; <code>--name</code> lui donne un nom lisible, sinon Docker en tire un au hasard ; <code>-p 8080:80</code> publie le port 80 du conteneur sur le port 8080 de l'hôte ; <code>--restart unless-stopped</code> le relance après un plantage ou un redémarrage de l'hôte, sauf s'il a été arrêté volontairement ; <code>-e NOM=valeur</code> passe une variable d'environnement ; <code>-v</code> monte un volume.</p>
<pre class="terminal">adm.dupont@srv-dock01:~$ docker ps
CONTAINER ID   IMAGE          COMMAND                  CREATED          STATUS          PORTS                                     NAMES
3f2a9c1b7d4e   nginx:stable   "/docker-entrypoint.…"   12 seconds ago   Up 11 seconds   0.0.0.0:8080-&gt;80/tcp, [::]:8080-&gt;80/tcp   web</pre>
<p>Cette sortie est un exemple représentatif. Lisez la colonne <code>PORTS</code> de gauche à droite : le port 8080 de toutes les adresses de l'hôte (<code>0.0.0.0</code> en IPv4, <code>[::]</code> en IPv6) est redirigé vers le port 80 du conteneur. Depuis un poste, <code>http://10.10.10.70:8080</code> affiche la page d'accueil de nginx.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Face à un conteneur qui « ne marche pas », suivez toujours le même ordre : <code>docker ps -a</code> (le conteneur tourne-t-il, ou redémarre-t-il en boucle avec un statut <code>Restarting</code> ?), <code>docker logs</code> (l'application dit presque toujours pourquoi elle s'arrête), <code>docker inspect web</code> (variables, volumes, réseau effectivement appliqués), puis seulement <code>docker exec</code>. Beaucoup d'images minimales ne contiennent ni <code>bash</code>, ni <code>ping</code>, ni <code>curl</code> : <code>sh</code> est souvent le seul shell disponible.</p></div>

<h3>Les volumes : conserver les données</h3>
<p>Un conteneur est jetable ; ses données ne doivent pas l'être. Docker propose deux façons de monter un stockage persistant :</p>
<ul>
  <li>le <strong>volume nommé</strong>, géré par Docker (stocké sous <code>/var/lib/docker/volumes/</code>) : <code>-v pgdata:/var/lib/postgresql/data</code>. C'est la solution recommandée pour les données d'une application ;</li>
  <li>le <strong>montage de répertoire</strong> (<em>bind mount</em>) : un dossier précis de l'hôte, monté dans le conteneur : <code>-v /srv/site:/usr/share/nginx/html:ro</code>. Pratique pour fournir une configuration ou des fichiers que l'on modifie depuis l'hôte ; le suffixe <code>:ro</code> le monte en lecture seule.</li>
</ul>
<pre><code class="lang-bash"># Base PostgreSQL de test avec ses données dans un volume nommé
docker volume create pgdata
docker run -d --name db -e POSTGRES_PASSWORD="$(cat $HOME/secrets/pg.txt)" &#92;
  -v pgdata:/var/lib/postgresql/data postgres:17

# Mettre à jour l'image : on supprime le conteneur, le volume reste, on relance avec la nouvelle image
docker pull postgres:17 &amp;&amp; docker rm -f db
docker run -d --name db -e POSTGRES_PASSWORD="$(cat $HOME/secrets/pg.txt)" &#92;
  -v pgdata:/var/lib/postgresql/data postgres:17
docker volume ls</code></pre>
<p>Le mot de passe de la base est lu dans le fichier <code>$HOME/secrets/pg.txt</code>, créé au préalable (un mot de passe robuste de votre choix) et protégé par <code>chmod 600</code>, pour qu'il n'apparaisse pas dans l'historique du shell. Le chemin <code>/var/lib/postgresql/data</code> est celui qu'attend l'image officielle PostgreSQL 17 ; il peut changer d'une version majeure à l'autre, et la page de l'image fait foi. Notez aussi qu'un volume reste un simple dossier sur le disque de la VM : il doit être inclus dans la sauvegarde (m12-c01), de préférence par un export applicatif (<code>pg_dump</code>) plutôt que par une copie à chaud des fichiers de la base.</p>

<h3>Les réseaux</h3>
<p>À l'installation, Docker crée un pont Linux <code>docker0</code> et un réseau <code>bridge</code> par défaut, en <code>172.17.0.0/16</code>. Chaque conteneur y reçoit une adresse privée ; les sorties vers l'extérieur sont traduites (NAT, m06-c05) vers l'adresse de l'hôte, et les ports publiés avec <code>-p</code> font l'opération inverse. Les conteneurs d'une même application doivent être placés sur un <strong>réseau défini par l'utilisateur</strong> : Docker y fournit une résolution DNS interne, chaque conteneur joignant les autres par leur nom.</p>
<pre><code class="lang-bash">docker network create appnet
docker run -d --name db --network appnet -e POSTGRES_PASSWORD="$(cat $HOME/secrets/pg.txt)" &#92;
  -v pgdata:/var/lib/postgresql/data postgres:17
# Adminer (interface web d'administration de bases) joint la base par le nom « db »
docker run -d --name adminer --network appnet -p 127.0.0.1:8081:8080 adminer
docker network inspect appnet</code></pre>
<p>Dans cet exemple, la base de données ne publie aucun port : elle n'est joignable que depuis les conteneurs du réseau <code>appnet</code>. L'interface Adminer n'est publiée que sur <code>127.0.0.1</code>, donc accessible seulement depuis l'hôte (par exemple à travers un tunnel SSH, m03-c06). C'est la bonne pratique : <strong>ne publier que ce qui doit l'être, et sur l'adresse la plus restreinte possible</strong>.</p>
<div class="callout warn"><strong>Piège classique</strong><p>Docker insère ses propres règles de filtrage et de NAT dans le noyau (iptables ou nftables selon la version et la configuration). Un port publié avec <code>-p</code> est donc accessible <strong>même si le pare-feu de l'hôte (ufw, firewalld) semble le bloquer</strong> : la documentation de Docker le signale explicitement. Pour filtrer l'accès aux ports publiés, il faut soit publier sur une adresse précise (<code>127.0.0.1</code> ou l'adresse d'une interface interne), soit placer des règles dans la chaîne <code>DOCKER-USER</code> prévue à cet effet, soit filtrer en amont sur le pare-feu réseau (m13-c03).</p></div>

<div class="callout cas"><strong>Cas réel</strong><p>Une société de livraison héberge sur une VM chez un hébergeur un outil interne et sa base MongoDB, lancée par <code>docker run -p 27017:27017 mongo</code> pour « tester depuis le poste du développeur ». Le pare-feu ufw de la VM n'autorise que SSH et HTTPS ; l'équipe se croit protégée. Trois semaines plus tard, la base est vide et contient une seule collection exigeant une rançon : des robots balayent en permanence internet à la recherche de ce port, et la règle publiée par Docker passait avant ufw. La correction : supprimer la publication du port de la base, ne laisser joindre la base que par le réseau Docker de l'application, restaurer les données depuis la dernière sauvegarde et activer l'authentification de la base. L'incident a été déclaré à la CNIL, car la base contenait des adresses de clients (m13-c06).</p></div>

<div class="callout cas"><strong>Cas réel</strong><p>Dans un groupe de distribution, un serveur Docker du siège devient injoignable depuis une seule agence, alors que tout le reste du réseau y accède. L'agence est adressée en <code>172.18.0.0/16</code>, un choix historique ; or Docker attribue aux réseaux définis par l'utilisateur des plages prises dans <code>172.17.0.0/16</code> à <code>172.31.0.0/16</code> par défaut, et vient de créer un réseau en <code>172.18.0.0/16</code> pour une nouvelle application. Le serveur croit donc l'agence directement connectée sur son pont Docker et lui envoie ses réponses localement. La solution : fixer dans <code>/etc/docker/daemon.json</code> les plages réservées à Docker (paramètres <code>bip</code> et <code>default-address-pools</code>) dans une zone documentée du plan d'adressage (m06-c04), puis recréer les réseaux. Chez Transports Durand, dont les sites sont en <code>10.10.0.0/16</code> et <code>10.20.0.0/16</code>, les plages par défaut de Docker ne créent pas de conflit, mais il faut le vérifier pour chaque client VPN ou réseau partenaire.</p></div>

<h2>5. Construire une image : le Dockerfile</h2>
<p>Un <strong>Dockerfile</strong> est un fichier texte qui décrit, instruction par instruction, comment construire une image. Prenons un besoin réel de Transports Durand : publier une page statique de consignes pour les chauffeurs, servie par nginx. Le dossier du projet contient le Dockerfile et un sous-dossier <code>site/</code> avec les pages HTML.</p>
<pre><code class="lang-text"># Fichier Dockerfile (dossier /srv/consignes sur SRV-DOCK01)
FROM nginx:stable

# Métadonnées : qui maintient l'image
LABEL org.opencontainers.image.authors="informatique@durand-transports.example"

# Configuration du site et pages statiques
COPY default.conf /etc/nginx/conf.d/default.conf
COPY site/ /usr/share/nginx/html/

# Documentation du port d'écoute (ne publie rien à lui seul)
EXPOSE 80</code></pre>
<table>
  <thead><tr><th>Instruction</th><th>Rôle</th></tr></thead>
  <tbody>
    <tr><td><code>FROM</code></td><td>Image de départ ; toujours la première instruction</td></tr>
    <tr><td><code>RUN</code></td><td>Exécute une commande pendant la construction (installation de paquets) et crée une couche</td></tr>
    <tr><td><code>COPY</code></td><td>Copie des fichiers du dossier du projet dans l'image</td></tr>
    <tr><td><code>WORKDIR</code></td><td>Dossier de travail des instructions suivantes et du conteneur</td></tr>
    <tr><td><code>ENV</code></td><td>Définit une variable d'environnement par défaut</td></tr>
    <tr><td><code>USER</code></td><td>Compte sous lequel s'exécute la suite et le conteneur (à préférer à root)</td></tr>
    <tr><td><code>EXPOSE</code></td><td>Documente le port d'écoute ; la publication se fait avec <code>-p</code></td></tr>
    <tr><td><code>CMD</code> / <code>ENTRYPOINT</code></td><td>Commande lancée au démarrage du conteneur (héritée de l'image de départ si absente)</td></tr>
  </tbody>
</table>
<pre><code class="lang-bash">cd /srv/consignes
docker build -t consignes:1.0 .
docker run -d --name consignes -p 8090:80 --restart unless-stopped consignes:1.0</code></pre>
<p>Le point final de <code>docker build</code> désigne le <strong>contexte de construction</strong> : le dossier envoyé au moteur. Un fichier <code>.dockerignore</code> exclut ce qui ne doit pas y entrer (fichiers <code>.git</code>, sauvegardes, fichiers de secrets). Lorsqu'on installe des paquets dans un <code>RUN</code>, on enchaîne la mise à jour, l'installation et le nettoyage dans la même instruction (<code>apt-get update &amp;&amp; apt-get install -y … &amp;&amp; rm -rf /var/lib/apt/lists/*</code>), car un fichier supprimé dans une couche ultérieure continue d'occuper de la place dans la couche où il a été créé.</p>
<div class="callout info"><strong>À savoir</strong><p>Une image ne se met pas à jour toute seule. Quand une faille est corrigée dans <code>nginx:stable</code>, l'image <code>consignes:1.0</code> reste vulnérable tant qu'on ne l'a pas reconstruite (<code>docker build --pull</code>) et que le conteneur n'a pas été recréé. La mise à jour des conteneurs est donc une tâche planifiée à part entière, au même titre que celle des serveurs.</p></div>

<h2>6. Docker Compose : décrire une application complète</h2>
<p>Dès qu'une application compte plusieurs conteneurs, les longues commandes <code>docker run</code> deviennent ingérables. <strong>Docker Compose</strong> décrit l'ensemble dans un fichier YAML, <code>compose.yaml</code>, et le pilote en une commande. La version actuelle est Compose v2, un plugin de la commande Docker : on écrit <code>docker compose</code> (avec une espace). L'ancien programme <code>docker-compose</code> (avec un tiret), écrit en Python, est abandonné depuis 2023 ; vous le croiserez encore dans des tutoriels anciens.</p>
<pre><code class="lang-text"># /srv/outil-test/compose.yaml
services:
  db:
    image: postgres:17
    restart: unless-stopped
    environment:
      POSTGRES_PASSWORD: $&#123;POSTGRES_PASSWORD}
    volumes:
      - pgdata:/var/lib/postgresql/data
    networks:
      - appnet

  adminer:
    image: adminer
    restart: unless-stopped
    depends_on:
      - db
    ports:
      - "127.0.0.1:8081:8080"
    networks:
      - appnet

volumes:
  pgdata:

networks:
  appnet:</code></pre>
<p>La valeur <code>$&#123;POSTGRES_PASSWORD}</code> est lue dans un fichier <code>.env</code> placé dans le même dossier (une ligne <code>POSTGRES_PASSWORD=</code> suivie d'un mot de passe robuste de votre choix), protégé par <code>chmod 600</code> et exclu de tout dépôt Git. L'ancien attribut <code>version:</code> en tête de fichier est obsolète : Compose v2 l'ignore et affiche un avertissement. YAML est sensible à l'indentation, qui se fait par espaces, jamais par tabulations.</p>
<pre><code class="lang-bash">cd /srv/outil-test
docker compose config          # vérifie le fichier et affiche la configuration résolue
docker compose up -d           # crée réseau, volume et conteneurs, en arrière-plan
docker compose ps              # état des services de ce projet
docker compose logs -f db      # journaux d'un service
docker compose pull            # télécharge les nouvelles versions des images
docker compose up -d           # recrée uniquement les conteneurs dont l'image ou la configuration a changé
docker compose down            # arrête et supprime conteneurs et réseau ; les volumes sont conservés</code></pre>
<div class="callout warn"><strong>Danger</strong><p><code>docker compose down -v</code> supprime aussi les <strong>volumes</strong> du projet, donc les données de la base. De même, <code>docker volume prune -a</code> efface tous les volumes, nommés compris, qui ne sont utilisés par aucun conteneur à cet instant (par exemple ceux d'un projet arrêté par <code>down</code>) ; sans <code>-a</code>, seuls les volumes anonymes sont concernés. Ces options n'ont rien à faire dans une procédure de production sans sauvegarde vérifiée juste avant.</p></div>

<h2>7. Sécurité de base</h2>
<p>Un conteneur isole moins qu'une VM. Les règles suivantes forment un socle minimal, que prolonge le durcissement du système hôte (m13-c02) :</p>
<ul>
  <li><strong>Contrôler l'accès au moteur</strong> : groupe <code>docker</code> réservé aux administrateurs ; ne jamais monter <code>/var/run/docker.sock</code> dans un conteneur sans en mesurer la portée (ce conteneur contrôle alors tout l'hôte) ; ne jamais exposer l'API Docker sur le réseau sans TLS.</li>
  <li><strong>Choisir ses images</strong> : images officielles ou d'éditeurs vérifiés, étiquette de version fixe, analyse des vulnérabilités connues avec un outil comme Docker Scout ou Trivy.</li>
  <li><strong>Pas de secret dans une image</strong> : un mot de passe écrit dans un Dockerfile reste lisible dans les couches, même supprimé ensuite. Les secrets passent par des variables d'environnement issues d'un fichier protégé, ou par les secrets de Compose.</li>
  <li><strong>Moindre privilège</strong> : préférer les images qui tournent avec un utilisateur non root (instruction <code>USER</code>) ; ne jamais utiliser <code>--privileged</code> sans raison documentée ; limiter les ressources (<code>--memory 512m --cpus 1</code>) pour qu'un conteneur emballé n'asphyxie pas l'hôte.</li>
  <li><strong>Publier le minimum</strong> : seuls les ports d'accès utilisateur sont publiés, sur l'adresse la plus restreinte ; les bases de données restent sur le réseau interne de l'application.</li>
  <li><strong>Mettre à jour</strong> : reconstruire et recréer régulièrement, comme vu plus haut ; superviser les conteneurs (état, redémarrages en boucle) avec l'outil de supervision (m14-c01).</li>
</ul>
<p>Docker propose aussi un <strong>mode sans privilèges</strong> (<em>rootless</em>), où le démon tourne sous un utilisateur ordinaire : une évasion de conteneur ne donne alors pas les droits root sur l'hôte. Il impose quelques limites (ports inférieurs à 1024, certains pilotes réseau et de stockage).</p>

<h2>8. Podman, l'alternative sans démon</h2>
<p><strong>Podman</strong>, développé par Red Hat et inclus par défaut dans Red Hat Enterprise Linux, AlmaLinux et Rocky Linux, exécute les mêmes images (format standard OCI) avec une ligne de commande presque identique : <code>podman run</code>, <code>podman ps</code>, <code>podman logs</code>. Ses deux différences de fond :</p>
<ul>
  <li><strong>pas de démon central</strong> : chaque conteneur est un processus lancé directement par la commande, sans service root permanent ;</li>
  <li><strong>sans privilèges par défaut</strong> : un utilisateur ordinaire lance ses conteneurs sous sa propre identité, sans avoir besoin d'un groupe équivalent à root.</li>
</ul>
<pre><code class="lang-bash"># Debian 13 : Podman est dans les dépôts de la distribution
sudo apt install podman
podman run -d --name web -p 8080:80 docker.io/library/nginx:stable
podman ps</code></pre>
<p>Notez le nom complet de l'image (<code>docker.io/library/nginx</code>) : Podman ne suppose pas que Docker Hub est le registre par défaut, sauf configuration contraire. Pour lancer un fichier <code>compose.yaml</code>, Podman s'appuie sur un fournisseur externe (<code>podman-compose</code> ou le plugin de Docker), et son intégration avec systemd (les fichiers « Quadlet ») permet de faire démarrer un conteneur comme un service ordinaire. Le paquet <code>podman-docker</code> fournit même une commande <code>docker</code> qui appelle Podman ; il entre en conflit avec Docker Engine, comme vu à l'installation.</p>

<h2>Conclusion</h2>
<p>Un conteneur est un processus isolé qui partage le noyau de l'hôte, lancé à partir d'une image en couches téléchargée depuis un registre. Pour l'exploiter au quotidien, quelques commandes suffisent (<code>docker ps</code>, <code>logs</code>, <code>exec</code>, <code>compose up</code> et <code>down</code>), à condition de respecter trois règles : les données vivent dans des volumes sauvegardés, les ports publiés sont limités et filtrés en connaissance de cause, et les images se mettent à jour par reconstruction. Le chapitre suivant (m11-c06) élargit la perspective : les mêmes VM et conteneurs peuvent être loués chez un fournisseur de cloud.</p>
`,
  resume: [
    "Une VM virtualise un ordinateur complet avec son noyau ; un conteneur est un processus isolé qui partage le noyau de l'hôte (espaces de noms et cgroups).",
    "LXC fournit des conteneurs système (une distribution complète) ; Docker des conteneurs d'application (un processus principal, remplacé plutôt que mis à jour).",
    "Une image est un empilement de couches en lecture seule, désignée par un nom et une étiquette ; latest n'est pas une version et ne doit pas servir en production.",
    "Les images viennent de registres (Docker Hub, ghcr.io, registres privés) ; on privilégie les images officielles ou d'éditeurs vérifiés.",
    "Sur Debian 13 : paquet docker.io de Debian ou dépôt officiel docker-ce, jamais les deux ; appartenir au groupe docker équivaut à être root.",
    "docker run -d --name -p --restart, docker ps -a, logs, exec, inspect, stop, rm : les commandes d'exploitation courantes.",
    "Les données à conserver vont dans un volume nommé ou un montage de répertoire, et ces volumes doivent être sauvegardés.",
    "Un port publié avec -p contourne le pare-feu de l'hôte : publier le minimum, sur l'adresse la plus restreinte, filtrer via DOCKER-USER ou en amont.",
    "Les réseaux Docker (172.17.0.0/16 et suivants par défaut) peuvent entrer en conflit avec le plan d'adressage : les fixer dans daemon.json.",
    "Un Dockerfile décrit la construction d'une image (FROM, RUN, COPY, USER, EXPOSE, CMD) ; une image se met à jour en la reconstruisant.",
    "Docker Compose v2 (docker compose) décrit une application dans compose.yaml ; down -v supprime les volumes et donc les données.",
    "Podman exécute les mêmes images sans démon et sans privilèges par défaut."
  ],
  glossaire: [
    { terme: "Conteneur", definition: "Processus isolé du reste du système par les espaces de noms et limité par les cgroups, qui partage le noyau de l'hôte." },
    { terme: "Espace de noms (namespace)", definition: "Mécanisme du noyau Linux qui donne à un processus sa propre vue des processus, du réseau, des montages, du nom d'hôte ou des utilisateurs." },
    { terme: "cgroups", definition: "Groupes de contrôle du noyau Linux qui limitent et mesurent les ressources (processeur, mémoire, entrées/sorties) d'un groupe de processus." },
    { terme: "Image", definition: "Modèle en lecture seule contenant une application et ses dépendances, à partir duquel on lance des conteneurs." },
    { terme: "Couche (layer)", definition: "Élément d'une image correspondant à une instruction de construction ; les couches sont partagées entre images." },
    { terme: "Étiquette (tag)", definition: "Partie du nom d'une image qui désigne une version, par exemple postgres:17." },
    { terme: "Registre", definition: "Serveur qui stocke et distribue des images, par exemple Docker Hub ou un registre privé d'entreprise." },
    { terme: "Volume", definition: "Stockage persistant géré par Docker, monté dans un conteneur et conservé après sa suppression." },
    { terme: "Montage de répertoire (bind mount)", definition: "Dossier de l'hôte monté dans un conteneur, éventuellement en lecture seule." },
    { terme: "Publication de port", definition: "Redirection d'un port de l'hôte vers un port d'un conteneur (option -p), réalisée par des règles de NAT." },
    { terme: "Dockerfile", definition: "Fichier texte qui décrit les instructions de construction d'une image." },
    { terme: "Docker Compose", definition: "Outil qui décrit une application multi-conteneurs dans un fichier compose.yaml et la pilote avec la commande docker compose." },
    { terme: "OCI", definition: "Open Container Initiative : normes ouvertes du format d'image et de l'exécution des conteneurs, communes à Docker et Podman." },
    { terme: "Podman", definition: "Moteur de conteneurs compatible avec Docker, sans démon central et utilisable sans privilèges root." },
    { terme: "Mode rootless", definition: "Fonctionnement d'un moteur de conteneurs sous un utilisateur ordinaire, qui limite les conséquences d'une évasion de conteneur." }
  ],
  videos: [
    { type: "chaine", titre: "Xavki", detail: "Playlist Docker en français, des premières commandes à Docker Compose." },
    { type: "recherche", titre: "Docker différence conteneur machine virtuelle explication", detail: "Comprendre visuellement le partage du noyau et les couches d'images." },
    { type: "recherche", titre: "installer Docker Debian dépôt officiel tutoriel", detail: "Installation de docker-ce sur Debian et premières commandes ; vérifier que la méthode correspond à la documentation actuelle." },
    { type: "recherche", titre: "docker compose tutoriel français volumes réseaux", detail: "Écriture d'un fichier compose.yaml avec base de données, volume et réseau." },
    { type: "chaine", titre: "IT-Connect", detail: "Articles et vidéos sur Docker, Portainer et Podman en environnement d'entreprise." },
    { type: "chaine", titre: "Grafikart", detail: "Formation Docker orientée développeurs web, utile pour comprendre les Dockerfile." }
  ]
});

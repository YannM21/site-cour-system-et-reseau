COURSE.registerExos({
  id: "m11-c05",
  exercices: [
    {
      titre: "VM ou conteneur, et le vocabulaire de Docker",
      niveau: 1,
      enonce: `
<ol>
  <li>Pour chaque besoin de Transports Durand, choisissez une VM, un conteneur Docker (dans quelle infrastructure ?) ou un conteneur LXC, et justifiez :
    <ul>
      <li>a. un troisième contrôleur de domaine Windows Server 2025 ;</li>
      <li>b. un outil de gestion de parc que l'éditeur livre « sous forme d'image Docker avec un fichier compose.yaml » ;</li>
      <li>c. dix serveurs nginx identiques pour une démonstration de répartition de charge ;</li>
      <li>d. une application métier qui exige un module de noyau Linux particulier ;</li>
      <li>e. un petit serveur DNS secondaire Debian sur la maquette Proxmox VE, administré comme un serveur classique avec SSH.</li>
    </ul>
  </li>
  <li>Complétez avec le terme exact : image, conteneur, couche, étiquette, registre, volume.
    <ul>
      <li>a. <code>17</code> dans <code>postgres:17</code> est une … ;</li>
      <li>b. Docker Hub et <code>ghcr.io</code> sont des … ;</li>
      <li>c. un … est une instance en cours d'exécution d'une … ;</li>
      <li>d. chaque instruction de construction ajoute une … en lecture seule ;</li>
      <li>e. les données d'une base doivent être placées dans un … .</li>
    </ul>
  </li>
  <li>Un collègue veut « se connecter en SSH au conteneur nginx pour faire un apt upgrade ». Que lui répondez-vous ?</li>
  <li>Sur SRV-DOCK01, <code>ps aux | grep nginx</code> exécuté sur l'hôte affiche les processus nginx du conteneur <code>web</code>. Est-ce normal ? Qu'est-ce que cela révèle sur la nature d'un conteneur ?</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li>a. <strong>VM</strong> : un conteneur partage le noyau Linux de l'hôte et ne peut pas exécuter Windows ; un contrôleur de domaine demande en outre une isolation forte.</li>
      <li>b. <strong>Conteneurs Docker, dans une VM Linux</strong> (SRV-DOCK01) : c'est le mode de livraison de l'éditeur ; la VM apporte l'isolation forte et les sauvegardes de l'hyperviseur.</li>
      <li>c. <strong>Conteneurs Docker</strong> : dix instances d'une même image démarrent en quelques secondes et partagent les couches de l'image.</li>
      <li>d. <strong>VM</strong> : un conteneur utilise le noyau de l'hôte ; seule une VM a son propre noyau.</li>
      <li>e. <strong>Conteneur LXC</strong> : conteneur système, avec une distribution complète, systemd et SSH, qui s'administre comme une petite VM (m11-c03).</li>
    </ul>
  </li>
  <li>a. étiquette ; b. registres ; c. conteneur, image ; d. couche ; e. volume.</li>
  <li>Un conteneur d'application n'exécute en principe qu'un processus principal, sans SSH ni système d'initialisation. Surtout, on ne met pas à jour un conteneur en place : les modifications iraient dans sa couche inscriptible et disparaîtraient à sa suppression. On télécharge ou reconstruit une image plus récente (<code>docker pull</code>, <code>docker build --pull</code>), puis on <strong>remplace</strong> le conteneur, les données étant dans un volume. Pour un simple diagnostic, <code>docker exec -it web sh</code> ouvre un shell sans SSH.</li>
  <li>Oui. Un conteneur n'est pas une petite VM : c'est un <strong>processus ordinaire de l'hôte</strong>, enfermé par les <strong>espaces de noms</strong> (vue propre des processus, du réseau, des montages, du nom d'hôte, des utilisateurs) et limité par les <strong>cgroups</strong> (processeur, mémoire, entrées/sorties). L'hôte voit ses processus ; le conteneur, lui, ne voit pas ceux de l'hôte. C'est aussi pourquoi l'isolation est plus faible qu'avec une VM : une faille du noyau touche tous les conteneurs.</li>
</ol>`
    },
    {
      titre: "Lire l'état des conteneurs et suivre la méthode de diagnostic",
      niveau: 1,
      enonce: `
<p>Sur SRV-DOCK01, un utilisateur signale que l'outil interne ne répond plus. Vous relevez (exemple représentatif) :</p>
<pre class="terminal">adm.dupont@srv-dock01:~$ docker ps -a
CONTAINER ID   IMAGE          COMMAND                  CREATED        STATUS                          PORTS                                         NAMES
3f2a9c1b7d4e   nginx:stable   "/docker-entrypoint.…"   3 days ago     Up 3 days                       0.0.0.0:8080-&gt;80/tcp, [::]:8080-&gt;80/tcp       web
a81c55e0f912   postgres:17    "docker-entrypoint.s…"   2 hours ago    Restarting (1) 8 seconds ago                                                  db
c0d4e2b7a611   adminer        "entrypoint.sh docke…"   2 hours ago    Up 2 hours                      127.0.0.1:8081-&gt;8080/tcp                      adminer
5b7e01f3c9aa   mongo          "docker-entrypoint.s…"   5 weeks ago    Exited (0) 5 weeks ago                                                        essai-mongo</pre>
<ol>
  <li>Pour chaque conteneur, dites ce que vous comprenez de la colonne STATUS.</li>
  <li>Lisez la colonne PORTS de <code>web</code> et d'<code>adminer</code> : depuis quel poste chacun est-il joignable, et à quelle adresse ?</li>
  <li>Le conteneur <code>db</code> est en cause. Donnez, dans l'ordre, les commandes de la méthode du cours et ce que vous cherchez à chaque étape. Pourquoi <code>docker exec</code> vient-il en dernier, et pourquoi risque-t-il ici d'échouer ?</li>
  <li><code>docker logs db</code> affiche que la variable du mot de passe du superutilisateur n'est pas définie. Quelle est la cause probable, et comment le vérifiez-vous ?</li>
  <li>Que faites-vous du conteneur <code>essai-mongo</code> ?</li>
</ol>`,
      correction: `
<ol>
  <li><code>web</code> : en fonctionnement depuis 3 jours. <code>db</code> : <strong>redémarre en boucle</strong> ; son processus principal s'arrête avec le code 1 (erreur) et la politique de redémarrage le relance aussitôt. <code>adminer</code> : en fonctionnement. <code>essai-mongo</code> : arrêté depuis 5 semaines avec le code 0 (arrêt normal) ; il occupe encore de la place et n'a pas été supprimé.</li>
  <li><code>web</code> : <code>0.0.0.0:8080-&gt;80/tcp, [::]:8080-&gt;80/tcp</code> : le port 8080 de <strong>toutes</strong> les adresses de l'hôte, en IPv4 et en IPv6, est redirigé vers le port 80 du conteneur ; joignable depuis tout poste qui atteint SRV-DOCK01, à <code>http://10.10.10.70:8080</code>. <code>adminer</code> : <code>127.0.0.1:8081-&gt;8080/tcp</code> : publié uniquement sur la boucle locale ; joignable seulement depuis l'hôte lui-même, à <code>http://127.0.0.1:8081</code>, ou à travers un tunnel SSH.</li>
  <li>
<pre><code class="lang-bash">docker ps -a                 # tourne-t-il ? redémarre-t-il en boucle ? (déjà vu : Restarting)
docker logs --tail 50 db     # l'application dit presque toujours pourquoi elle s'arrête
docker inspect db            # variables, volumes, réseau effectivement appliqués
docker exec -it db sh        # en dernier, pour examiner de l'intérieur</code></pre>
  <code>docker exec</code> exige un conteneur en cours d'exécution : un conteneur qui redémarre en boucle n'est actif que quelques secondes, et la commande échouera le plus souvent. Les journaux et l'inspection suffisent dans la grande majorité des cas. Par ailleurs, beaucoup d'images minimales ne contiennent ni <code>bash</code> ni outils réseau : <code>sh</code> est souvent le seul shell.</li>
  <li>Le conteneur a été recréé sans <code>-e POSTGRES_PASSWORD=…</code>, ou avec un fichier de secret vide ou absent (par exemple une commande <code>$(cat $HOME/secrets/pg.txt)</code> lancée par un autre compte, dont le <code>$HOME</code> ne contient pas ce fichier). On vérifie dans <code>docker inspect db</code> la section des variables d'environnement, puis l'existence et le contenu du fichier de secret. On recrée ensuite le conteneur avec la variable et <strong>le même volume</strong> <code>pgdata</code>, pour retrouver les données.</li>
  <li>Le nom et la date montrent un essai abandonné : vérifier auprès de son auteur qu'il ne contient rien d'utile (et qu'aucun volume associé ne doit être conservé), puis le supprimer avec <code>docker rm essai-mongo</code>. Un conteneur arrêté ne publie aucun port, mais il encombre et sème la confusion lors des diagnostics.</li>
</ol>`
    },
    {
      titre: "Ne pas perdre les données lors d'une mise à jour",
      niveau: 2,
      enonce: `
<p>Un collègue a lancé la base de test de l'outil interne ainsi, sans volume :</p>
<pre><code class="lang-bash">docker run -d --name db -e POSTGRES_PASSWORD="$(cat $HOME/secrets/pg.txt)" postgres:17</code></pre>
<p>Pour « mettre à jour », il a tapé <code>docker rm -f db</code>, puis relancé la même commande. La base est vide.</p>
<ol>
  <li>Expliquez la perte de données à l'aide de la notion de couche.</li>
  <li>Écrivez la bonne procédure de départ (volume nommé <code>pgdata</code>, réseau <code>appnet</code>), puis la procédure de mise à jour de l'image sans perte. Pourquoi le mot de passe est-il lu dans un fichier ?</li>
  <li>Quelle est la différence entre un volume nommé et un montage de répertoire ? Donnez un usage pertinent de chacun et la signification du suffixe <code>:ro</code>.</li>
  <li>Le volume <code>pgdata</code> est-il protégé par les sauvegardes de la VM ? Comment sauvegarder proprement la base ?</li>
  <li>Pour chaque commande, dites si elle détruit les données de la base : (a) <code>docker compose down</code> ; (b) <code>docker compose down -v</code> ; (c) <code>docker volume prune</code> ; (d) <code>docker volume prune -a</code> après un <code>docker compose down</code> ; (e) <code>docker rm -f db</code> avec un volume nommé.</li>
</ol>`,
      correction: `
<ol>
  <li>Un conteneur est une pile de couches en lecture seule (l'image) surmontée d'une <strong>couche inscriptible</strong> propre au conteneur. Sans volume, PostgreSQL écrit ses fichiers dans cette couche, qui <strong>disparaît avec le conteneur</strong> lors de <code>docker rm</code>. Le nouveau conteneur repart de l'image, donc d'une base vide.</li>
  <li>
<pre><code class="lang-bash">docker network create appnet
docker volume create pgdata
docker run -d --name db --network appnet --restart unless-stopped &#92;
  -e POSTGRES_PASSWORD="$(cat $HOME/secrets/pg.txt)" &#92;
  -v pgdata:/var/lib/postgresql/data postgres:17

# Mise à jour : nouvelle image, suppression du conteneur, recréation avec le même volume
docker pull postgres:17
docker rm -f db
docker run -d --name db --network appnet --restart unless-stopped &#92;
  -e POSTGRES_PASSWORD="$(cat $HOME/secrets/pg.txt)" &#92;
  -v pgdata:/var/lib/postgresql/data postgres:17
docker volume ls</code></pre>
  Le fichier <code>$HOME/secrets/pg.txt</code>, protégé par <code>chmod 600</code>, évite que le mot de passe apparaisse dans l'historique du shell. Le chemin <code>/var/lib/postgresql/data</code> est celui qu'attend l'image officielle 17 ; il peut changer avec une version majeure, et la page de l'image fait foi. Changer de version majeure (17 vers 18) n'est pas une simple mise à jour d'image : les fichiers de données d'une base PostgreSQL ne sont pas directement compatibles d'une version majeure à l'autre et demandent une procédure de migration propre à PostgreSQL.</li>
  <li>Le <strong>volume nommé</strong> est géré par Docker, sous <code>/var/lib/docker/volumes/</code> : solution recommandée pour les données d'une application (<code>-v pgdata:/var/lib/postgresql/data</code>). Le <strong>montage de répertoire</strong> monte un dossier précis de l'hôte : pratique pour fournir une configuration ou des fichiers modifiés depuis l'hôte (<code>-v /srv/site:/usr/share/nginx/html:ro</code>). <code>:ro</code> le monte en <strong>lecture seule</strong> : le conteneur ne peut pas le modifier.</li>
  <li>Le volume n'est qu'un dossier sur le disque de la VM : il est inclus dans une sauvegarde de la VM, mais une copie à chaud des fichiers d'une base en cours d'écriture n'est pas fiable. On préfère un <strong>export applicatif</strong>, par exemple <code>docker exec db pg_dump -U postgres postgres &gt; /srv/sauvegardes/outil-$(date +%F).sql</code>, planifié, puis copié vers SRV-SAV01 (stratégie en m12-c01).</li>
  <li>(a) <strong>Non</strong> : conteneurs et réseau sont supprimés, les volumes sont conservés. (b) <strong>Oui</strong> : <code>-v</code> supprime aussi les volumes du projet. (c) <strong>Non</strong> pour <code>pgdata</code> : sans <code>-a</code>, seuls les volumes anonymes inutilisés sont supprimés. (d) <strong>Oui</strong> : <code>-a</code> efface tous les volumes, nommés compris, qu'aucun conteneur n'utilise à cet instant, ce qui est le cas après <code>down</code>. (e) <strong>Non</strong> : le volume nommé survit à la suppression du conteneur. Les commandes (b) et (d) n'ont rien à faire dans une procédure de production sans sauvegarde vérifiée juste avant.</li>
</ol>`
    },
    {
      titre: "Corriger un Dockerfile et un fichier compose.yaml",
      niveau: 2,
      enonce: `
<p>Un prestataire livre pour l'outil de consignes des chauffeurs les deux fichiers suivants.</p>
<pre><code class="lang-text"># Dockerfile
FROM nginx
ENV ADMIN_PASSWORD=Chauffeurs2026
RUN apt-get update
RUN apt-get install -y curl
COPY site/ /usr/share/nginx/html/
EXPOSE 80</code></pre>
<pre><code class="lang-text"># compose.yaml
version: "3.8"
services:
  db:
    image: postgres:latest
    environment:
      POSTGRES_PASSWORD: MotDePasseEnClair
    ports:
      - "5432:5432"
  consignes:
    build: .
    ports:
      - "8090:80"
    depends_on:
      - db</code></pre>
<ol>
  <li>Relevez dans le Dockerfile quatre défauts et expliquez-les.</li>
  <li>Relevez dans <code>compose.yaml</code> cinq défauts et expliquez-les. Lequel est le plus dangereux, et pourquoi le pare-feu ufw de SRV-DOCK01 ne le compense-t-il pas ?</li>
  <li>Réécrivez les deux fichiers corrigés, avec un volume pour la base, un réseau dédié et le secret dans un fichier <code>.env</code>.</li>
  <li>Donnez les commandes pour vérifier le fichier, démarrer l'application, contrôler l'état des services et suivre les journaux de la base.</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li><code>FROM nginx</code> sans étiquette : <code>latest</code> implicite, version imprévisible d'un serveur à l'autre ; fixer <code>nginx:stable</code> ou une version précise.</li>
      <li><strong>Secret dans l'image</strong> : <code>ENV ADMIN_PASSWORD=…</code> reste lisible dans les couches par quiconque obtient l'image, même si on le retire plus tard. Les secrets passent par des variables issues d'un fichier protégé, ou par les secrets de Compose.</li>
      <li><code>apt-get update</code> et <code>apt-get install</code> dans deux <code>RUN</code> distincts, sans nettoyage : deux couches, et les listes de paquets restent dans l'image (un fichier supprimé dans une couche ultérieure occupe toujours la place de la couche où il a été créé). On enchaîne dans un seul <code>RUN</code> : <code>apt-get update &amp;&amp; apt-get install -y … &amp;&amp; rm -rf /var/lib/apt/lists/*</code>.</li>
      <li><code>curl</code> n'a aucune utilité pour servir des pages statiques : chaque outil inutile agrandit l'image et la surface d'attaque. On le supprime.</li>
    </ul>
  </li>
  <li>
    <ul>
      <li><code>version: "3.8"</code> : attribut obsolète, ignoré par Compose v2 avec un avertissement.</li>
      <li><code>postgres:latest</code> : version imprévisible ; un changement de version majeure non maîtrisé peut rendre les données illisibles. Fixer <code>postgres:17</code>.</li>
      <li>Mot de passe en clair dans le fichier, qui finira dans un dépôt Git ou une pièce jointe.</li>
      <li><strong>Aucun volume</strong> : les données de la base disparaîtront à la recréation du conteneur.</li>
      <li><code>"5432:5432"</code> : la base est <strong>publiée sur toutes les adresses</strong> de l'hôte, alors qu'elle ne doit être jointe que par l'application. C'est le défaut le plus dangereux. Docker insère ses propres règles de filtrage et de NAT dans le noyau : un port publié avec <code>ports</code> est accessible <strong>même si ufw semble le bloquer</strong>, comme dans le cas réel de la base MongoDB vidée et rançonnée.</li>
      <li>On peut ajouter : pas de politique de redémarrage, pas de réseau dédié.</li>
    </ul>
  </li>
  <li>
<pre><code class="lang-text"># Dockerfile
FROM nginx:stable
LABEL org.opencontainers.image.authors="informatique@durand-transports.example"
COPY default.conf /etc/nginx/conf.d/default.conf
COPY site/ /usr/share/nginx/html/
EXPOSE 80</code></pre>
<pre><code class="lang-text"># compose.yaml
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

  consignes:
    build: .
    restart: unless-stopped
    depends_on:
      - db
    ports:
      - "8090:80"
    networks:
      - appnet

volumes:
  pgdata:

networks:
  appnet:</code></pre>
  Le fichier <code>.env</code>, dans le même dossier, contient une ligne <code>POSTGRES_PASSWORD=</code> suivie d'un mot de passe robuste de votre choix ; il est protégé par <code>chmod 600</code> et exclu de tout dépôt Git. La base ne publie <strong>aucun</strong> port : le service <code>consignes</code> la joint par le nom <code>db</code> grâce à la résolution DNS du réseau <code>appnet</code>. L'indentation se fait par espaces, jamais par tabulations. Un fichier <code>.dockerignore</code> exclura <code>.env</code> du contexte de construction.</li>
  <li>
<pre><code class="lang-bash">docker compose config
docker compose up -d --build
docker compose ps
docker compose logs -f db</code></pre>
  <code>config</code> valide le fichier et affiche la configuration résolue (attention : elle affiche aussi le mot de passe substitué, à ne pas copier dans un ticket). <code>--build</code> force la construction de l'image <code>consignes</code>.</li>
</ol>`
    },
    {
      titre: "Sécuriser SRV-DOCK01 après trois alertes",
      niveau: 3,
      enonce: `
<p>Trois alertes concernent SRV-DOCK01 dans la même semaine.</p>
<p><strong>Alerte 1</strong> : l'audit externe signale le port 8081 (Adminer) ouvert depuis le VLAN des utilisateurs, alors que ufw n'autorise que 22, 8080 et 8090. Le service a été lancé avec <code>-p 8081:8080</code>.</p>
<p><strong>Alerte 2</strong> : depuis l'ajout d'un nouveau projet Compose, un partenaire relié par VPN, dont le réseau est 172.18.0.0/16, ne joint plus SRV-DOCK01, alors que les postes de Transports Durand y accèdent normalement.</p>
<p><strong>Alerte 3</strong> : un stagiaire demande à être ajouté au groupe <code>docker</code> « pour ne plus taper sudo », et un prestataire propose de monter <code>/var/run/docker.sock</code> dans son conteneur de supervision « pour lister les conteneurs ».</p>
<ol>
  <li>Alerte 1 : expliquez pourquoi ufw n'a rien bloqué. Proposez trois manières de corriger, et la commande corrigée.</li>
  <li>Alerte 2 : expliquez le mécanisme. Proposez une correction durable : fichier concerné, paramètres, choix des plages pour Transports Durand, et ce qu'il faut faire après la modification.</li>
  <li>Alerte 3 : que répondez-vous au stagiaire et au prestataire ? Montrez par un exemple pourquoi l'appartenance au groupe docker équivaut à être root.</li>
  <li>Rédigez les six règles de sécurité de base que vous imposerez désormais pour SRV-DOCK01.</li>
  <li>Le responsable envisage Podman pour un futur serveur. Citez ses deux différences de fond avec Docker, et ce qui change dans le nom des images.</li>
</ol>`,
      correction: `
<ol>
  <li>Docker insère ses propres règles de filtrage et de NAT dans le noyau (iptables ou nftables selon la version) ; le trafic vers un port publié avec <code>-p</code> est traité par ces règles et n'est pas filtré par ufw : la documentation de Docker le signale. Trois corrections : (1) publier sur l'adresse la plus restreinte, ici la boucle locale, l'accès se faisant par un tunnel SSH (m03-c06) ; (2) placer des règles de filtrage dans la chaîne <code>DOCKER-USER</code>, prévue à cet effet ; (3) filtrer en amont sur le pare-feu réseau (m13-c03). La première est la plus simple et la plus sûre :
<pre><code class="lang-bash">docker rm -f adminer
docker run -d --name adminer --network appnet -p 127.0.0.1:8081:8080 adminer
ss -tlnp | grep 8081</code></pre>
  La dernière commande doit montrer une écoute sur <code>127.0.0.1:8081</code> seulement.</li>
  <li>Docker attribue aux réseaux définis par l'utilisateur des plages prises par défaut dans 172.17.0.0/16 à 172.31.0.0/16. Le nouveau projet a reçu <strong>172.18.0.0/16</strong> : SRV-DOCK01 croit le réseau du partenaire directement connecté sur son pont Docker et y envoie ses réponses localement, au lieu de les router vers la passerelle. Correction durable : fixer dans <code>/etc/docker/daemon.json</code> le pont par défaut (<code>bip</code>) et les plages des réseaux créés (<code>default-address-pools</code>) dans une zone documentée du plan d'adressage (m06-c04), hors des réseaux de l'entreprise (10.10.0.0/16, 10.20.0.0/16, 10.255.0.0/16) et des partenaires. Exemple de valeurs :
<pre><code class="lang-text">{
  "bip": "10.250.0.1/24",
  "default-address-pools": [
    { "base": "10.251.0.0/16", "size": 24 }
  ]
}</code></pre>
  Ensuite : arrêter les projets (<code>docker compose down</code>, sans <code>-v</code>), redémarrer le service (<code>sudo systemctl restart docker</code>), supprimer et recréer les réseaux définis par l'utilisateur (les projets Compose les recréent à <code>up -d</code>), vérifier avec <code>docker network inspect</code> et <code>ip route</code> que 172.18.0.0/16 n'est plus local, puis tester depuis le partenaire. Documenter ces plages dans le plan d'adressage.</li>
  <li><strong>Stagiaire</strong> : refus. Appartenir au groupe <code>docker</code> équivaut à être root sur l'hôte : par exemple, <code>docker run --rm -it -v /:/hote debian:13 sh</code> monte la racine de l'hôte dans un conteneur dont l'utilisateur est root, et permet de modifier <code>/hote/etc/shadow</code> ou <code>/hote/etc/sudoers</code>. Ce groupe est réservé aux administrateurs, au même titre que sudo ; le stagiaire utilise <code>sudo</code>, ce qui laisse une trace. <strong>Prestataire</strong> : monter le socket <code>/var/run/docker.sock</code> donne au conteneur le contrôle de tout le moteur, donc de l'hôte ; une faille dans l'outil de supervision deviendrait une compromission totale. On demande une solution qui ne l'exige pas, ou l'on documente et accepte le risque en connaissance de cause après avis du responsable sécurité.</li>
  <li>
    <ul>
      <li>Groupe <code>docker</code> réservé aux administrateurs ; socket jamais monté sans analyse ; API Docker jamais exposée sur le réseau sans TLS.</li>
      <li>Images officielles ou d'éditeurs vérifiés, étiquette de version fixe, analyse des vulnérabilités (Docker Scout ou Trivy).</li>
      <li>Aucun secret dans une image ni dans <code>compose.yaml</code> : fichier <code>.env</code> en <code>chmod 600</code> ou secrets de Compose.</li>
      <li>Moindre privilège : utilisateur non root (<code>USER</code>), pas de <code>--privileged</code> sans raison documentée, limites de ressources (<code>--memory 512m --cpus 1</code>).</li>
      <li>Publier le minimum, sur l'adresse la plus restreinte ; bases de données sur le réseau interne de l'application uniquement ; plages réseau de Docker fixées dans <code>daemon.json</code>.</li>
      <li>Mises à jour planifiées par reconstruction (<code>docker build --pull</code>) et recréation des conteneurs ; supervision de l'état des conteneurs et des redémarrages en boucle (m14-c01) ; volumes inclus dans les sauvegardes.</li>
    </ul>
  </li>
  <li>Podman n'a <strong>pas de démon central</strong> : chaque conteneur est un processus lancé directement par la commande. Il fonctionne <strong>sans privilèges par défaut</strong> : un utilisateur ordinaire lance ses conteneurs sous sa propre identité, sans groupe équivalent à root. Les images sont les mêmes (format OCI), mais Podman ne suppose pas Docker Hub : on écrit le nom complet, par exemple <code>docker.io/library/nginx:stable</code>. Le paquet <code>podman-docker</code>, qui fournit une commande <code>docker</code>, entre en conflit avec Docker Engine.</li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Quels mécanismes du noyau Linux isolent et limitent un conteneur ?", choix: ["L'hyperviseur et la SLAT", "Les espaces de noms et les cgroups", "SELinux et AppArmor, et rien d'autre, sur toutes les distributions", "Les VLAN et les ponts"], bonne: 1, explication: "Les espaces de noms donnent au conteneur sa propre vue des processus, du réseau, des montages, du nom d'hôte et des utilisateurs ; les cgroups limitent ses ressources. Aucun hyperviseur n'intervient." },
      { q: "Pourquoi ne peut-on pas exécuter un conteneur Windows Server sur un hôte Docker Linux ?", choix: ["Parce que Docker Hub n'héberge pas d'images Windows", "Parce que Docker exige une licence Datacenter", "Parce qu'un conteneur partage le noyau de l'hôte", "Parce que les cgroups sont désactivés sous Debian"], bonne: 2, explication: "Un conteneur n'a pas de noyau propre : il utilise celui de l'hôte. Des conteneurs Linux tournent sur un noyau Linux ; Docker Desktop sur Windows passe d'ailleurs par une VM légère WSL 2." },
      { q: "Que signifie l'étiquette latest d'une image ?", choix: ["La dernière version publiée au moment du téléchargement", "La version de support à long terme recommandée par l'éditeur de l'image", "La version validée par Docker pour la production", "La version la plus sûre de l'image"], bonne: 0, explication: "latest ne désigne aucune version précise : deux serveurs qui l'ont téléchargée à six mois d'écart n'exécutent pas la même chose. En production, on fixe une étiquette de version." },
      { q: "Vous supprimez un conteneur lancé sans volume. Que deviennent les fichiers qu'il avait écrits ?", choix: ["Ils sont copiés dans l'image", "Ils restent dans /var/lib/docker/volumes", "Ils sont conservés jusqu'au prochain redémarrage de l'hôte", "Ils disparaissent avec sa couche inscriptible"], bonne: 3, explication: "Les écritures d'un conteneur vont dans sa couche inscriptible, supprimée avec lui. Les données à conserver se placent dans un volume nommé ou un montage de répertoire." },
      { q: "Que fait l'option --restart unless-stopped de docker run ?", choix: ["Elle relance le conteneur après un plantage ou un redémarrage de l'hôte, sauf arrêt volontaire", "Elle empêche tout arrêt du conteneur", "Elle redémarre le conteneur chaque nuit à heure fixe, pour libérer sa mémoire, puis le relance", "Elle supprime le conteneur à son arrêt"], bonne: 0, explication: "unless-stopped relance le conteneur s'il s'arrête de lui-même ou si l'hôte redémarre, mais respecte un docker stop volontaire. La suppression à l'arrêt correspond à --rm." },
      { q: "Un conteneur affiche Restarting (1) dans docker ps -a. Quelle commande lancez-vous d'abord ?", choix: ["docker exec -it nom sh", "docker logs nom", "docker system prune", "docker compose down -v"], bonne: 1, explication: "L'application dit presque toujours dans ses journaux pourquoi elle s'arrête. docker exec échoue souvent sur un conteneur qui redémarre en boucle ; les deux dernières commandes détruisent des éléments." },
      { q: "La colonne PORTS affiche 127.0.0.1:8081->8080/tcp. Qui peut joindre ce service ?", choix: ["Tous les postes du réseau, sur le port 8080", "Tous les postes du réseau, sur le port 8081 de l'adresse 10.10.10.70", "Seulement les autres conteneurs du même réseau", "Seulement l'hôte lui-même, sur le port 8081"], bonne: 3, explication: "Le port 8081 n'est publié que sur l'adresse de boucle locale de l'hôte : seul l'hôte (ou un tunnel SSH vers lui) y accède, et le trafic est redirigé vers le port 8080 du conteneur." },
      { q: "Un port publié avec -p 27017:27017 est joignable depuis Internet alors qu'ufw le bloque. Pourquoi ?", choix: ["Parce qu'ufw ne gère pas IPv4", "Parce que Docker insère ses propres règles, qui passent avant celles d'ufw", "Parce que l'image MongoDB désactive le pare-feu de l'hôte à son premier démarrage", "Parce que le port 27017 est toujours ouvert sous Debian"], bonne: 1, explication: "Docker ajoute ses propres règles de filtrage et de NAT ; un port publié échappe aux règles d'ufw. On publie sur une adresse restreinte, on filtre dans DOCKER-USER ou en amont." },
      { q: "Pourquoi l'appartenance au groupe docker équivaut-elle à être root ?", choix: ["Parce que le groupe docker a l'identifiant 0", "Parce qu'elle donne accès au fichier /etc/sudoers", "Parce qu'on peut lancer un conteneur qui monte la racine de l'hôte", "Parce que dockerd s'exécute sous le compte de chaque utilisateur membre du groupe"], bonne: 2, explication: "Avec docker run -v /:/hote, on monte tout le système de fichiers de l'hôte dans un conteneur où l'on est root, et on le modifie librement. dockerd, lui, s'exécute en root." },
      { q: "Deux conteneurs d'une même application doivent se joindre par leur nom. Que faut-il ?", choix: ["Les placer sur un réseau défini par l'utilisateur", "Publier tous leurs ports avec -p", "Les lancer avec --privileged", "Les placer tous les deux sur le réseau bridge par défaut, en 172.17.0.0/16"], bonne: 0, explication: "Sur un réseau défini par l'utilisateur (docker network create appnet, ou le réseau d'un projet Compose), Docker fournit une résolution DNS interne : chaque conteneur joint les autres par leur nom." },
      { q: "Quel est le rôle de l'instruction EXPOSE dans un Dockerfile ?", choix: ["Publier le port sur l'hôte", "Ouvrir le port dans ufw", "Documenter le port d'écoute, sans rien publier", "Rendre le conteneur accessible depuis Internet par une règle de NAT"], bonne: 2, explication: "EXPOSE documente le port sur lequel l'application écoute ; la publication se fait au lancement avec -p ou dans la section ports de compose.yaml." },
      { q: "Quelle commande supprime aussi les données de la base d'un projet Compose ?", choix: ["docker compose down", "docker compose stop", "docker compose pull", "docker compose down -v"], bonne: 3, explication: "down arrête et supprime conteneurs et réseau en conservant les volumes ; -v supprime en plus les volumes du projet, donc les données." },
      { q: "Une faille est corrigée dans nginx:stable. Que faut-il faire pour l'image consignes:1.0 construite dessus ?", choix: ["Rien : elle se met à jour automatiquement", "La reconstruire avec docker build --pull et recréer le conteneur", "Redémarrer le conteneur avec docker restart, qui retélécharge automatiquement l'image de base", "Lancer apt upgrade dans le conteneur"], bonne: 1, explication: "Une image ne se met pas à jour seule : il faut la reconstruire en retéléchargeant l'image de base (--pull), puis recréer le conteneur. Un simple redémarrage relance la même image vulnérable." },
      { q: "Qu'est-ce qui distingue Podman de Docker ?", choix: ["Il utilise un format d'image incompatible", "Il ne fonctionne que sous Windows", "Il impose Docker Hub comme registre unique et refuse les registres privés d'entreprise", "Il n'a pas de démon central et fonctionne sans privilèges par défaut"], bonne: 3, explication: "Podman lance chaque conteneur directement, sans service root permanent, et un utilisateur ordinaire peut l'utiliser. Il exécute les mêmes images OCI et ne suppose pas Docker Hub par défaut." }
    ]
  },
  tp: {
    titre: "Exploiter Docker sur SRV-DOCK01 : conteneurs, volumes, image et Compose",
    duree: "3 h",
    objectif: "Installer Docker Engine depuis le dépôt officiel sur une VM Debian 13, exploiter un conteneur nginx, prouver la persistance d'une base dans un volume, construire une image, déployer une application avec Docker Compose et vérifier quels ports sont réellement exposés.",
    materiel: [
      "Une VM SRV-DOCK01 sous Debian 13 (2 vCPU, 2 Go de mémoire, 20 Go de disque), carte 1 sur le réseau interne LAB en 10.10.10.70/24, carte 2 sur le réseau NAT NatLab pour l'accès Internet (TP m11-c04)",
      "Le compte adm.dupont, membre du groupe sudo",
      "Un accès à la page d'installation de Docker pour Debian, pour vérifier la méthode avant de l'appliquer"
    ],
    etapes: [
      { titre: "Installer Docker Engine", html: `
<p>Vérifiez d'abord qu'aucun paquet concurrent n'est installé :</p>
<pre><code class="lang-bash">dpkg -l | grep -E 'docker.io|docker-compose|docker-doc|podman-docker|containerd|runc'</code></pre>
<p>Retirez ceux qui apparaissent, puis appliquez la méthode du dépôt officiel de la section 3 du cours (clé dans <code>/etc/apt/keyrings/docker.asc</code>, fichier <code>/etc/apt/sources.list.d/docker.sources</code>, installation de <code>docker-ce</code>, <code>docker-ce-cli</code>, <code>containerd.io</code>, <code>docker-buildx-plugin</code> et <code>docker-compose-plugin</code>), après l'avoir comparée à la documentation de Docker. Vérifiez :</p>
<pre><code class="lang-bash">sudo systemctl status docker
sudo docker run hello-world
docker compose version</code></pre>` },
      { titre: "Décider de l'accès au moteur", html: `
<p>Ajoutez adm.dupont au groupe docker, en notant dans votre compte rendu ce que cela implique (équivalent root), puis ouvrez une nouvelle session pour que l'appartenance soit prise en compte :</p>
<pre><code class="lang-bash">sudo usermod -aG docker adm.dupont
exit</code></pre>
<p>Après reconnexion, <code>id</code> doit lister le groupe <code>docker</code> et <code>docker ps</code> doit répondre sans <code>sudo</code>.</p>` },
      { titre: "Exploiter un conteneur nginx", html: `
<pre><code class="lang-bash">docker pull nginx:stable
docker run -d --name web -p 8080:80 --restart unless-stopped nginx:stable
docker ps
curl -I http://127.0.0.1:8080
docker logs --tail 20 web
docker exec -it web sh</code></pre>
<p>Dans le shell du conteneur, lancez <code>cat /etc/os-release</code> et <code>ps</code> (s'il existe), puis <code>exit</code>. Sur l'hôte, lancez <code>ps aux | grep nginx</code> : les processus du conteneur apparaissent. Lisez la colonne PORTS de <code>docker ps</code> et expliquez-la. Enfin, <code>docker inspect web</code> : repérez la section des ports et la politique de redémarrage.</p>` },
      { titre: "Prouver la persistance d'une base dans un volume", html: `
<p>Préparez le secret (mot de passe robuste de votre choix), puis lancez la base sur un réseau dédié :</p>
<pre><code class="lang-bash">mkdir -p $HOME/secrets &amp;&amp; chmod 700 $HOME/secrets
nano $HOME/secrets/pg.txt
chmod 600 $HOME/secrets/pg.txt
docker network create appnet
docker volume create pgdata
docker run -d --name db --network appnet -e POSTGRES_PASSWORD="$(cat $HOME/secrets/pg.txt)" &#92;
  -v pgdata:/var/lib/postgresql/data postgres:17
docker exec -it db psql -U postgres -c "CREATE TABLE essai (id int); INSERT INTO essai VALUES (42);"</code></pre>
<p>Supprimez et recréez le conteneur avec le <strong>même</strong> volume, puis vérifiez que la donnée a survécu :</p>
<pre><code class="lang-bash">docker rm -f db
docker run -d --name db --network appnet -e POSTGRES_PASSWORD="$(cat $HOME/secrets/pg.txt)" &#92;
  -v pgdata:/var/lib/postgresql/data postgres:17
docker exec -it db psql -U postgres -c "SELECT * FROM essai;"</code></pre>
<p>Si la commande répond que le serveur démarre encore, patientez quelques secondes et relancez-la. Faites ensuite l'expérience inverse avec un conteneur <code>db-sans-volume</code> lancé sans <code>-v</code> : créez la table, supprimez le conteneur, recréez-le et constatez la perte. Supprimez enfin <code>db</code> et <code>db-sans-volume</code> (<code>docker rm -f</code>), sans toucher au volume.</p>` },
      { titre: "Construire l'image des consignes", html: `
<pre><code class="lang-bash">sudo mkdir -p /srv/consignes/site
sudo chown -R adm.dupont: /srv/consignes
cd /srv/consignes
echo '&lt;h1&gt;Consignes chauffeurs&lt;/h1&gt;&lt;p&gt;Contrôle du véhicule avant départ.&lt;/p&gt;' &gt; site/index.html
nano default.conf
nano Dockerfile</code></pre>
<p>Contenu de <code>default.conf</code> :</p>
<pre><code class="lang-text">server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;
}</code></pre>
<p>Pour le <code>Dockerfile</code>, reprenez celui du cours (<code>FROM nginx:stable</code>, <code>LABEL</code>, deux <code>COPY</code>, <code>EXPOSE 80</code>). Puis :</p>
<pre><code class="lang-bash">docker build -t consignes:1.0 .
docker image ls
docker run -d --name consignes -p 8090:80 --restart unless-stopped consignes:1.0
curl http://127.0.0.1:8090</code></pre>` },
      { titre: "Déployer l'outil de test avec Docker Compose", html: `
<pre><code class="lang-bash">sudo mkdir -p /srv/outil-test
sudo chown adm.dupont: /srv/outil-test
cd /srv/outil-test
echo "POSTGRES_PASSWORD=$(cat $HOME/secrets/pg.txt)" &gt; .env
chmod 600 .env
nano compose.yaml</code></pre>
<p>Recopiez le fichier <code>compose.yaml</code> du cours (services <code>db</code> et <code>adminer</code>, volume <code>pgdata</code>, réseau <code>appnet</code>), indenté par espaces. Puis :</p>
<pre><code class="lang-bash">docker compose config
docker compose up -d
docker compose ps
docker compose logs --tail 20 db
curl -I http://127.0.0.1:8081</code></pre>
<p>Remarquez dans <code>docker volume ls</code> que Compose préfixe le volume du nom du projet (<code>outil-test_pgdata</code>) : il est distinct du volume <code>pgdata</code> de l'étape 4.</p>` },
      { titre: "Vérifier ce qui est réellement exposé", html: `
<pre><code class="lang-bash">ss -tlnp
sudo iptables -t nat -L DOCKER -n
docker ps --format "table {{.Names}}&#92;t{{.Ports}}"</code></pre>
<p>Dressez le tableau des ports : 8080 et 8090 écoutent sur toutes les adresses, 8081 seulement sur 127.0.0.1, et la base n'en publie aucun. Dans la sortie de <code>iptables</code>, repérez les règles de redirection (DNAT) créées par Docker pour 8080, 8081 et 8090 ; la présentation varie selon la version de Docker et du pare-feu. Expliquez pourquoi un pare-feu ufw configuré sur la VM ne suffirait pas à bloquer 8080.</p>` },
      { titre: "Mettre à jour et faire le ménage sans perdre de données", html: `
<pre><code class="lang-bash">cd /srv/outil-test
docker compose pull
docker compose up -d
docker compose down
docker volume ls
docker system df</code></pre>
<p>Après <code>down</code>, le volume <code>outil-test_pgdata</code> doit toujours exister. Notez dans votre compte rendu les deux commandes du cours qui l'auraient détruit, et pourquoi vous ne les avez pas lancées. Relancez <code>docker compose up -d</code> pour laisser l'outil en service.</p>` }
    ],
    verification: [
      "Docker Engine est installé depuis le dépôt officiel, sans paquet concurrent, et docker compose version répond",
      "Le conteneur web répond sur le port 8080 et ses journaux, son inspection et ses processus sur l'hôte ont été examinés",
      "La donnée de la table essai survit à la recréation du conteneur grâce au volume pgdata, et la perte sans volume a été constatée",
      "L'image consignes:1.0 est construite et servie sur le port 8090",
      "Le projet Compose fonctionne, Adminer n'écoute que sur 127.0.0.1:8081, la base ne publie aucun port, et le volume a survécu à docker compose down"
    ],
    pourAllerPlusLoin: `
<p>Installez Podman sur une autre VM Debian 13 et lancez <code>podman run -d --name web -p 8080:80 docker.io/library/nginx:stable</code> avec un compte ordinaire, sans sudo ni groupe particulier ; comparez avec <code>ps aux</code> l'utilisateur propriétaire des processus dans les deux cas. Sur SRV-DOCK01, ajoutez au service <code>adminer</code> une limite de ressources et vérifiez-la avec <code>docker stats --no-stream</code>. Enfin, rédigez le fichier <code>/etc/docker/daemon.json</code> qui fixerait les plages de Docker hors du plan d'adressage de Transports Durand, sans l'appliquer.</p>`
  }
});

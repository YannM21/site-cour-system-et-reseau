COURSE.registerChapter({
  id: "m12-c02",
  objectifs: [
    "Distinguer sauvegarde complète, incrémentielle et différentielle et calculer leurs volumes et leurs chaînes de restauration sur une semaine",
    "Expliquer le principe de la sauvegarde synthétique complète et de l'incrémentielle permanente",
    "Choisir entre sauvegarde au niveau fichier, image (bare metal) et applicative selon le besoin de cohérence",
    "Décrire le rôle de VSS sous Windows et du suivi des blocs modifiés (CBT) dans la sauvegarde de machines virtuelles",
    "Comparer les supports de sauvegarde (disques, NAS, bandes LTO, stockage objet, supports amovibles) et leurs usages actuels",
    "Justifier pourquoi la réplication, le snapshot et le RAID ne remplacent pas une sauvegarde"
  ],
  prerequis: [
    "Chapitre m12-c01 : règle 3-2-1-1-0, RPO, RTO et rétention",
    "Chapitre m01-c05 : niveaux de RAID",
    "Chapitre m11-c04 : snapshots de machines virtuelles"
  ],
  cours: `
<h2>Introduction : de la stratégie à la mécanique</h2>
<p>Le chapitre m12-c01 a fixé les objectifs : combien de données l'entreprise accepte de perdre (RPO), combien de temps elle peut rester arrêtée (RTO), combien de temps on garde les versions et où elles sont stockées. Reste à choisir <strong>comment</strong> on copie. Copier chaque nuit l'intégralité des 3 To de Transports Durand serait simple, mais trop long, trop lourd pour le réseau et ruineux en stockage. Ne copier que les changements est efficace, mais complique la restauration. Entre ces deux extrêmes, plusieurs méthodes existent, et le technicien doit savoir calculer ce que chacune coûte en volume, en durée et en risque.</p>
<p>Ce chapitre présente les types de sauvegarde, les niveaux auxquels on sauvegarde (fichier, image, application, hyperviseur), la déduplication et la compression, puis les supports. Il se termine par trois confusions fréquentes : la réplication, le snapshot et le RAID ne sont pas des sauvegardes. Les outils concrets sont présentés au chapitre m12-c03.</p>

<h2>1. Les trois types fondamentaux</h2>
<h3>La sauvegarde complète</h3>
<p>Une sauvegarde <strong>complète</strong> (<em>full backup</em>) copie la totalité des données sélectionnées, qu'elles aient changé ou non. Elle se suffit à elle-même : pour restaurer, on n'a besoin que d'elle. C'est la plus simple et la plus robuste, mais aussi la plus longue et la plus volumineuse. Elle sert de point de départ, de « base », à tous les autres types.</p>
<h3>La sauvegarde incrémentielle</h3>
<p>Une sauvegarde <strong>incrémentielle</strong> (<em>incremental</em>) ne copie que ce qui a changé <strong>depuis la dernière sauvegarde, quelle qu'elle soit</strong> (complète ou incrémentielle). Le lundi, elle copie les changements depuis la complète du dimanche ; le mardi, les changements depuis l'incrémentielle du lundi, et ainsi de suite. Chaque sauvegarde est petite et rapide. En contrepartie, la restauration exige <strong>toute la chaîne</strong> : la complète, puis chaque incrémentielle dans l'ordre. Si un seul maillon est corrompu ou perdu, les points de restauration suivants sont compromis.</p>
<h3>La sauvegarde différentielle</h3>
<p>Une sauvegarde <strong>différentielle</strong> (<em>differential</em>) copie tout ce qui a changé <strong>depuis la dernière sauvegarde complète</strong>. Le lundi, elle contient les changements du lundi ; le mardi, ceux du lundi et du mardi ; le samedi, ceux de toute la semaine. Elle grossit donc chaque jour, mais la restauration ne demande que deux éléments : la complète et la dernière différentielle.</p>
<div class="callout info"><strong>À savoir</strong><p>Comment le logiciel sait-il ce qui a changé ? Historiquement, sous Windows, chaque fichier possède un <strong>attribut archive</strong> : le système le positionne quand le fichier est modifié, la sauvegarde complète et l'incrémentielle le remettent à zéro, la différentielle le laisse en place. Les outils actuels s'appuient plutôt sur la date de modification, sur un catalogue des fichiers déjà sauvegardés, sur le journal des modifications du système de fichiers NTFS ou, pour les machines virtuelles, sur le suivi des blocs modifiés présenté plus loin.</p></div>
<h3>Calcul sur une semaine</h3>
<p>Prenons le serveur de fichiers <code>SRV-FIC01</code> : 500 Go de données, dont 20 Go sont modifiés chaque jour (hypothèse simplificatrice : des données différentes chaque jour). Une sauvegarde complète est faite le dimanche soir, puis une sauvegarde par soir du lundi au samedi.</p>
<table>
  <thead><tr><th>Jour</th><th>Stratégie incrémentielle</th><th>Stratégie différentielle</th><th>Complète chaque jour</th></tr></thead>
  <tbody>
    <tr><td>Dimanche</td><td>Complète : 500 Go</td><td>Complète : 500 Go</td><td>500 Go</td></tr>
    <tr><td>Lundi</td><td>20 Go</td><td>20 Go</td><td>500 Go</td></tr>
    <tr><td>Mardi</td><td>20 Go</td><td>40 Go</td><td>500 Go</td></tr>
    <tr><td>Mercredi</td><td>20 Go</td><td>60 Go</td><td>500 Go</td></tr>
    <tr><td>Jeudi</td><td>20 Go</td><td>80 Go</td><td>500 Go</td></tr>
    <tr><td>Vendredi</td><td>20 Go</td><td>100 Go</td><td>500 Go</td></tr>
    <tr><td>Samedi</td><td>20 Go</td><td>120 Go</td><td>500 Go</td></tr>
    <tr><td><strong>Total stocké sur la semaine</strong></td><td><strong>620 Go</strong></td><td><strong>920 Go</strong></td><td><strong>3 500 Go</strong></td></tr>
    <tr><td><strong>Restauration au samedi soir</strong></td><td>7 jeux : complète + 6 incrémentielles</td><td>2 jeux : complète + différentielle du samedi</td><td>1 jeu</td></tr>
  </tbody>
</table>
<p>Le total de l'incrémentielle se calcule ainsi : 500 + 6 × 20 = 620 Go. Celui de la différentielle : 500 + (20 + 40 + 60 + 80 + 100 + 120) = 500 + 420 = 920 Go. Remarquez que, pour restaurer le samedi, les deux stratégies lisent au total le même volume de données (500 Go + 120 Go de changements), mais l'incrémentielle doit ouvrir et appliquer sept jeux successifs, avec sept occasions d'échouer, tandis que la différentielle n'en demande que deux. Dans la réalité, les mêmes fichiers sont souvent modifiés plusieurs jours de suite : la différentielle grossit alors moins vite que dans ce calcul.</p>
<figure class="schema">
  <svg viewBox="0 0 660 320" role="img" aria-label="Comparaison de la taille des sauvegardes incrémentielles et différentielles du lundi au samedi après une complète le dimanche">
    <text class="s-title" x="330" y="22" text-anchor="middle">Incrémentielle et différentielle après une complète de 500 Go</text>
    <text class="s-text" x="20" y="62">Incr.</text>
    <rect class="s-accent" x="80" y="45" width="150" height="26" rx="4"/>
    <text class="s-small" x="155" y="63" text-anchor="middle">Complète 500</text>
    <rect class="s-ok" x="240" y="45" width="60" height="26" rx="4"/>
    <rect class="s-ok" x="305" y="45" width="60" height="26" rx="4"/>
    <rect class="s-ok" x="370" y="45" width="60" height="26" rx="4"/>
    <rect class="s-ok" x="435" y="45" width="60" height="26" rx="4"/>
    <rect class="s-ok" x="500" y="45" width="60" height="26" rx="4"/>
    <rect class="s-ok" x="565" y="45" width="60" height="26" rx="4"/>
    <text class="s-small" x="432" y="92" text-anchor="middle">L, M, M, J, V, S : 20 Go chacune, chaîne de 7 éléments à restaurer</text>
    <text class="s-text" x="20" y="150">Diff.</text>
    <rect class="s-accent" x="80" y="133" width="150" height="26" rx="4"/>
    <text class="s-small" x="155" y="151" text-anchor="middle">Complète 500</text>
    <rect class="s-warm" x="240" y="140" width="20" height="12" rx="2"/>
    <rect class="s-warm" x="270" y="137" width="40" height="18" rx="2"/>
    <rect class="s-warm" x="320" y="134" width="60" height="24" rx="2"/>
    <rect class="s-warm" x="390" y="131" width="80" height="30" rx="2"/>
    <rect class="s-warm" x="480" y="128" width="100" height="36" rx="2"/>
    <text class="s-small" x="410" y="186" text-anchor="middle">20, 40, 60, 80, 100 Go puis 120 Go le samedi</text>
    <rect class="s-box" x="80" y="215" width="560" height="86" rx="8"/>
    <text class="s-text" x="360" y="240" text-anchor="middle">Restaurer l'état du samedi soir</text>
    <text class="s-small" x="360" y="262" text-anchor="middle">Incrémentielle : complète + L + M + M + J + V + S (7 jeux)</text>
    <text class="s-small" x="360" y="284" text-anchor="middle">Différentielle : complète + différentielle du samedi (2 jeux)</text>
  </svg>
  <figcaption>L'incrémentielle économise le stockage et la fenêtre de sauvegarde ; la différentielle simplifie et fiabilise la restauration.</figcaption>
</figure>
<table>
  <thead><tr><th>Critère</th><th>Complète</th><th>Incrémentielle</th><th>Différentielle</th></tr></thead>
  <tbody>
    <tr><td>Durée de la sauvegarde</td><td>Longue</td><td>Très courte</td><td>Croissante dans la semaine</td></tr>
    <tr><td>Espace de stockage</td><td>Maximal</td><td>Minimal</td><td>Intermédiaire</td></tr>
    <tr><td>Éléments à restaurer</td><td>1</td><td>Complète + toutes les incrémentielles</td><td>Complète + dernière différentielle</td></tr>
    <tr><td>Risque lié à la chaîne</td><td>Aucun</td><td>Élevé (un maillon perdu casse la suite)</td><td>Faible</td></tr>
  </tbody>
</table>

<h2>2. Les variantes modernes</h2>
<h3>La sauvegarde synthétique complète</h3>
<p>Une chaîne incrémentielle ne peut pas s'allonger indéfiniment : il faut périodiquement une nouvelle complète. Mais relire 500 Go sur le serveur de production chaque semaine charge les disques et le réseau. La <strong>sauvegarde synthétique complète</strong> (<em>synthetic full</em>) résout ce problème : le logiciel fabrique une nouvelle complète <strong>sur le serveur de sauvegarde</strong>, en combinant la complète précédente et les incrémentielles qu'il possède déjà. La production n'est pas sollicitée ; seul le stockage de sauvegarde travaille. Le résultat est équivalent à une complète réelle et coupe la chaîne en morceaux plus courts.</p>
<h3>L'incrémentielle permanente</h3>
<p>Avec l'<strong>incrémentielle permanente</strong> (<em>forever incremental</em>), on ne fait qu'une seule complète, la toute première fois, puis uniquement des incrémentielles. Quand le point le plus ancien sort de la rétention, le logiciel fusionne la plus ancienne incrémentielle dans la complète. C'est le mode par défaut de nombreux produits actuels (Veeam Backup &amp; Replication, Proxmox Backup Server, restic ou BorgBackup qui travaillent par blocs dédupliqués). Il réduit au minimum le volume transféré chaque nuit, mais exige un stockage de sauvegarde fiable et des vérifications régulières de l'intégrité, puisque tout repose sur une seule base.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Avec un outil à base de blocs dédupliqués (restic, BorgBackup, Proxmox Backup Server), chaque point de restauration est présenté comme une sauvegarde complète, alors que seuls les blocs nouveaux sont réellement copiés. La distinction complète, incrémentielle, différentielle reste néanmoins indispensable pour comprendre les rapports, dimensionner le stockage et passer les entretiens techniques.</p></div>

<h2>3. À quel niveau sauvegarder ?</h2>
<h3>Niveau fichier</h3>
<p>La sauvegarde <strong>au niveau fichier</strong> parcourt le système de fichiers et copie des fichiers et des dossiers, avec leurs métadonnées (dates, droits NTFS ou permissions Linux). Elle convient aux données utilisateurs : on restaure facilement un fichier précis. En revanche, elle ne permet pas de reconstruire un serveur complet : il faudrait réinstaller le système, les rôles et les applications avant de remettre les fichiers.</p>
<h3>Niveau image (bare metal)</h3>
<p>La sauvegarde <strong>image</strong> copie les volumes ou le disque entier, bloc par bloc, y compris le secteur de démarrage, les partitions système et EFI. Elle permet une <strong>restauration à nu</strong> (<em>bare metal recovery</em>) : on démarre une machine vierge, éventuellement différente, sur un support de restauration et on y réécrit l'image complète. C'est le moyen le plus rapide de reconstruire un serveur physique. La plupart des outils permettent aussi d'extraire un fichier isolé d'une image.</p>
<h3>Niveau applicatif : la question de la cohérence</h3>
<p>Une base de données en fonctionnement écrit en permanence dans plusieurs fichiers (données, journal de transactions) et garde une partie de son état en mémoire. Si l'on copie ces fichiers pendant qu'elle travaille, on obtient un ensemble <strong>incohérent</strong> : le fichier de données copié à 22 h 00 et le journal copié à 22 h 03 ne correspondent pas. La base risque de refuser de démarrer après restauration, ou pire, de démarrer avec des données silencieusement corrompues. On distingue trois niveaux de cohérence :</p>
<ul>
  <li><strong>Aucune cohérence</strong> : copie des fichiers ouverts à des instants différents. À proscrire pour une base.</li>
  <li><strong>Cohérence de crash</strong> (<em>crash-consistent</em>) : tous les blocs sont figés au même instant, comme si l'on avait coupé le courant. Les bases modernes savent généralement redémarrer dans cet état en rejouant leur journal, mais les transactions en cours sont perdues.</li>
  <li><strong>Cohérence applicative</strong> (<em>application-consistent</em>) : l'application est prévenue, vide ses tampons sur le disque et suspend brièvement ses écritures pendant la prise de l'instantané. C'est le niveau à viser pour toute base de données, l'annuaire Active Directory ou une messagerie.</li>
</ul>
<p>Sous Linux, la méthode la plus simple consiste à faire exporter la base par son propre outil avant la sauvegarde des fichiers : <code>pg_dump</code> pour PostgreSQL, <code>mariadb-dump --single-transaction</code> (anciennement <code>mysqldump</code>) pour MariaDB et MySQL. L'export est un fichier cohérent, que l'outil de sauvegarde copie ensuite comme n'importe quel fichier.</p>
<h3>VSS sous Windows</h3>
<p>Sous Windows, la cohérence applicative repose sur le <strong>service de cliché instantané de volume</strong> (VSS, <em>Volume Shadow Copy Service</em>), présent depuis Windows Server 2003. Trois acteurs y coopèrent :</p>
<ul>
  <li>le <strong>demandeur</strong> (<em>requester</em>) : le logiciel de sauvegarde, qui demande un cliché ;</li>
  <li>les <strong>enregistreurs</strong> (<em>writers</em>) : un par application compatible (SQL Server, Active Directory, registre, Hyper-V), qui figent proprement leurs données à la demande ;</li>
  <li>le <strong>fournisseur</strong> (<em>provider</em>) : le composant qui crée réellement le cliché, logiciel (fourni par Windows) ou matériel (fourni par une baie de stockage).</li>
</ul>
<pre class="schema">
  Logiciel de sauvegarde (demandeur)
        │ 1. « Préparez-vous à un cliché »
        ▼
  Enregistreurs VSS : SQL Server, NTDS (AD), Registre ...
        │ 2. vident leurs tampons et suspendent les écritures (quelques secondes au plus)
        ▼
  Fournisseur VSS
        │ 3. crée le cliché instantané du volume
        ▼
  Enregistreurs : 4. reprennent les écritures ; la production continue
        │
  Logiciel de sauvegarde : 5. copie tranquillement le cliché figé, puis le supprime
</pre>
<p>Quand une sauvegarde applicative échoue sous Windows, le premier réflexe est de vérifier l'état des enregistreurs dans une invite de commandes d'administrateur :</p>
<pre><code class="lang-cmd">vssadmin list writers</code></pre>
<p>Exemple représentatif d'extrait de sortie sur un serveur où SQL Server est installé (l'en-tête de l'outil et les identifiants d'instance sont omis) :</p>
<pre class="terminal">Nom de l'enregistreur : 'NTDS'
   ID de l'enregistreur : {b2014c9e-8711-4c5c-a5a9-3cf384484757}
   État : [1] Stable
   Dernière erreur : Aucune erreur

Nom de l'enregistreur : 'SqlServerWriter'
   ID de l'enregistreur : {a65faa63-5ea8-4ebc-9dbd-a0c4db26912a}
   État : [8] Échec
   Dernière erreur : Erreur pouvant faire l'objet d'une nouvelle tentative</pre>
<p>Un enregistreur en échec explique la plupart des sauvegardes applicatives ratées. Le redémarrage du service associé (ici, le service de l'enregistreur VSS de SQL Server), puis une nouvelle sauvegarde, suffit souvent ; si le problème revient, l'Observateur d'événements (journal Application, sources VSS et de l'application) donne la cause (voir m02-c03).</p>

<h2>4. Sauvegarder des machines virtuelles</h2>
<p>Chez Transports Durand, la plupart des serveurs sont des machines virtuelles hébergées sur <code>SRV-HV01</code>. Deux approches coexistent.</p>
<ul>
  <li><strong>Avec un agent dans chaque VM</strong> : on installe le client de sauvegarde dans le système invité, qui sauvegarde comme sur un serveur physique. Simple, mais à gérer machine par machine.</li>
  <li><strong>Au niveau de l'hyperviseur</strong> (<em>agentless</em>, sans agent) : le logiciel de sauvegarde dialogue avec l'hyperviseur (Hyper-V, VMware vSphere, Proxmox VE), lui demande un instantané de la VM, copie ses disques virtuels, puis supprime l'instantané. Une seule configuration protège toutes les VM, y compris les nouvelles.</li>
</ul>
<p>Pour obtenir une cohérence applicative au niveau de l'hyperviseur, celui-ci doit pouvoir prévenir le système invité : ce sont les services d'intégration d'Hyper-V, les VMware Tools ou l'agent invité QEMU (<code>qemu-guest-agent</code>) sous Proxmox, qui déclenchent VSS dans la VM Windows ou un gel du système de fichiers dans la VM Linux. Sans eux, on n'obtient qu'une cohérence de crash.</p>
<h3>Le suivi des blocs modifiés (CBT)</h3>
<p>Pour faire une incrémentielle d'un disque virtuel de 200 Go, encore faut-il savoir quels blocs ont changé depuis la veille sans relire les 200 Go. L'hyperviseur tient pour cela un registre des blocs modifiés : c'est le <strong>suivi des blocs modifiés</strong> (CBT, <em>Changed Block Tracking</em>) chez VMware, le <em>Resilient Change Tracking</em> (RCT) sous Hyper-V depuis Windows Server 2016, les <em>dirty bitmaps</em> de QEMU exploités par Proxmox. Le logiciel de sauvegarde interroge ce registre et ne lit que les blocs signalés : une incrémentielle de VM prend alors quelques minutes au lieu d'une heure. Retenez qu'après certains incidents (arrêt brutal de l'hôte, migration, restauration), ce registre est réinitialisé et la sauvegarde suivante relit tout le disque : elle sera anormalement longue, ce qui n'est pas une panne.</p>

<div class="callout cas"><strong>Cas réel</strong><p>Une société de services sauvegardait sa VM de comptabilité au niveau de l'hyperviseur depuis deux ans, avec des rapports « succès » chaque nuit. Lors d'un test de restauration, la base de données refuse de démarrer : les VMware Tools n'avaient jamais été installés dans cette VM, les sauvegardes n'étaient que cohérentes en cas de crash, et l'instantané tombait chaque nuit au milieu d'un traitement automatique de clôture. Le moteur de base de données ne parvenait pas à rejouer son journal. La correction a consisté à installer les outils d'intégration, à activer la cohérence applicative dans la tâche, à décaler le traitement nocturne, et à ajouter un export de la base par l'outil de l'éditeur avant chaque sauvegarde. Sans le test, le problème n'aurait été découvert que le jour d'une vraie panne.</p></div>

<h2>5. Déduplication et compression</h2>
<p>La <strong>compression</strong> réduit la taille de chaque bloc en éliminant les redondances internes (algorithmes LZ4, Zstandard, gzip). Elle est très efficace sur du texte, des bases de données et des documents bureautiques anciens, presque inutile sur ce qui est déjà compressé : photos JPEG, vidéos, archives ZIP, et documents Office récents (qui sont en réalité des archives ZIP).</p>
<p>La <strong>déduplication</strong> repère les blocs identiques et ne les stocke qu'une fois. Le logiciel découpe les données en blocs, calcule une empreinte (un condensat SHA-256, par exemple) pour chacun et consulte un index : si l'empreinte existe déjà, il enregistre seulement une référence. Le découpage peut être en blocs de taille fixe ou de taille variable (plus efficace quand des octets sont insérés au milieu d'un fichier). Les gains sont spectaculaires dans deux cas : les sauvegardes successives d'un même serveur, qui changent peu d'un jour à l'autre, et les VM qui partagent le même système d'exploitation (vingt VM Windows Server 2025 contiennent vingt fois les mêmes fichiers système).</p>
<p>Exemple : sept sauvegardes complètes quotidiennes de <code>SRV-FIC01</code> représentent 7 × 500 = 3 500 Go « logiques ». Si 20 Go de blocs nouveaux apparaissent chaque jour, le stockage dédupliqué n'occupe qu'environ 500 + 6 × 20 = 620 Go, avant compression : un ratio d'environ 5,6 pour 1. Les éditeurs annoncent souvent des ratios de 10 ou 20 pour 1 ; ils dépendent entièrement de la nature des données et de la rétention.</p>
<div class="callout warn"><strong>Piège</strong><p>Le chiffrement rend les données d'apparence aléatoire : deux blocs identiques chiffrés différemment ne se dédupliquent plus et ne se compressent plus. Les outils de sauvegarde dédupliquent et compressent <strong>avant</strong> de chiffrer. Pour la même raison, un volume déjà chiffré par un rançongiciel produit une sauvegarde énorme, sans aucune déduplication : une explosion soudaine du volume sauvegardé est un signal d'alerte qu'il faut surveiller.</p></div>

<h2>6. Les supports de sauvegarde</h2>
<h3>Disques et NAS</h3>
<p>Le disque dur reste le support principal de la première copie : bon marché au téraoctet, rapide en lecture comme en écriture, il permet des restaurations rapides. On le trouve dans un serveur de sauvegarde dédié comme <code>SRV-SAV01</code> (10.10.10.50, sous Debian 13, qui sert de dépôt de sauvegarde chez Transports Durand), dans un NAS (<em>Network Attached Storage</em>, serveur de stockage en réseau) ou dans une baie de stockage. Son point faible : connecté en permanence au réseau, il est exposé aux rançongiciels si les accès ne sont pas cloisonnés.</p>
<h3>Les bandes LTO</h3>
<p>La bande magnétique au format <strong>LTO</strong> (<em>Linear Tape-Open</em>) n'a pas disparu, bien au contraire. La génération LTO-9 stocke 18 To natifs par cartouche (le double ou plus annoncé avec compression) ; la génération LTO-10, apparue en 2025, atteint 30 To natifs par cartouche, voire davantage avec les cartouches annoncées depuis. Ses atouts actuels : un coût au téraoctet très bas pour l'archivage longue durée, une durée de conservation annoncée de plusieurs dizaines d'années dans de bonnes conditions, et surtout <strong>le hors ligne naturel</strong> : une cartouche éjectée du lecteur et rangée dans un coffre est inaccessible à un attaquant. Ses limites : un lecteur coûte plusieurs milliers d'euros, l'accès est séquentiel (retrouver un fichier prend des minutes), un lecteur ne lit en général que sa génération et la précédente (le LTO-10 ne lit même que les cartouches LTO-10), et la manipulation demande de la rigueur. En PME, la bande est aujourd'hui souvent remplacée par le stockage objet immuable ; elle reste très présente dans les entreprises moyennes et grandes pour la copie hors ligne et l'archivage légal.</p>
<h3>Le cloud et le stockage objet</h3>
<p>Le <strong>stockage objet</strong> stocke des fichiers (des « objets ») dans des conteneurs appelés compartiments (<em>buckets</em>), accessibles par une interface web normalisée de fait : l'API <strong>S3</strong>, créée par Amazon et reprise par la plupart des hébergeurs (dont des hébergeurs européens) et des logiciels comme MinIO. Presque tous les logiciels de sauvegarde savent y écrire. C'est aujourd'hui la façon la plus simple de réaliser la copie hors site d'une PME : aucun matériel à acheter, une facturation au volume. Il faut toutefois prévoir le temps de restauration à travers la liaison Internet (voir le calcul de RTO au chapitre m12-c01) et vérifier les éventuels frais de sortie de données.</p>
<h3>Immutabilité et WORM</h3>
<p>Le principe <strong>WORM</strong> (<em>Write Once, Read Many</em>, écrire une fois, lire souvent) désigne un support sur lequel on peut écrire puis lire, mais pas modifier ni effacer. Il existe sous trois formes :</p>
<ul>
  <li><strong>les cartouches LTO WORM</strong>, physiquement non réinscriptibles ;</li>
  <li><strong>le verrouillage d'objets S3</strong> (<em>Object Lock</em>) : chaque objet reçoit une date de rétention avant laquelle il ne peut être ni modifié ni supprimé. En mode gouvernance, un compte disposant d'une permission spéciale peut lever le verrou ; en mode conformité, personne ne le peut, pas même le propriétaire du compte ni l'hébergeur. C'est le mode conformité qu'on choisit contre les rançongiciels ;</li>
  <li><strong>le référentiel durci</strong> (<em>hardened repository</em>) : un serveur Linux de sauvegarde, sans accès SSH permanent, dont les fichiers sont marqués immuables par le système de fichiers pendant la durée de rétention. Le logiciel de sauvegarde y écrit, mais ne peut pas effacer avant l'échéance.</li>
</ul>
<h3>Les supports amovibles hors site</h3>
<p>Pour une très petite structure, une rotation de disques durs externes reste une solution valable de copie hors ligne : deux ou trois disques chiffrés, l'un branché pour la sauvegarde, les autres emportés hors site (au domicile du gérant, dans un coffre bancaire) et échangés chaque semaine. Le risque principal est humain : l'oubli de la rotation, le disque qui reste branché en permanence ou qui voyage sans chiffrement.</p>
<table>
  <thead><tr><th>Support</th><th>Vitesse de restauration</th><th>Coût au To</th><th>Hors ligne possible</th><th>Usage typique</th></tr></thead>
  <tbody>
    <tr><td>Disques d'un serveur ou NAS</td><td>Rapide</td><td>Moyen</td><td>Non (sauf référentiel durci)</td><td>Première copie, restaurations courantes</td></tr>
    <tr><td>Bande LTO</td><td>Lente (accès séquentiel)</td><td>Très faible (hors lecteur)</td><td>Oui, naturellement</td><td>Copie hors ligne, archivage longue durée</td></tr>
    <tr><td>Stockage objet S3</td><td>Dépend de la liaison Internet</td><td>Faible, facturé au mois</td><td>Immuable (Object Lock)</td><td>Copie hors site et immuable</td></tr>
    <tr><td>Disques externes en rotation</td><td>Moyenne</td><td>Faible</td><td>Oui, si débranchés</td><td>Très petites structures</td></tr>
  </tbody>
</table>

<h2>7. Ce qui n'est pas une sauvegarde</h2>
<h3>La réplication</h3>
<p>La <strong>réplication</strong> recopie en continu, ou à intervalles courts, les données ou une VM vers un second emplacement : réplication Hyper-V vers un autre hôte, réplication DFS entre deux serveurs de fichiers (voir m10-c06), synchronisation OneDrive. Elle réduit fortement le RTO en cas de panne matérielle ou de sinistre, puisqu'une copie à jour est prête à démarrer. Mais elle <strong>réplique aussi les erreurs</strong> : un fichier supprimé, une base corrompue ou des fichiers chiffrés par un rançongiciel sont fidèlement recopiés en quelques secondes. La réplication est un outil de continuité, complémentaire de la sauvegarde, jamais un substitut.</p>
<h3>Le snapshot</h3>
<p>Un <strong>snapshot</strong> (instantané) de VM ou de volume fige l'état à un instant donné, en général en redirigeant les écritures suivantes vers un fichier de différences (voir m11-c04). Il est précieux avant une mise à jour risquée. Mais il dépend entièrement du disque d'origine et se trouve sur le même stockage : si le stockage tombe en panne ou si l'hôte est chiffré, le snapshot disparaît avec lui. Conservé trop longtemps, il grossit, dégrade les performances et peut saturer le stockage. Le snapshot est une étape technique de la sauvegarde (on sauvegarde à partir du snapshot), pas une sauvegarde.</p>
<h3>Le RAID</h3>
<p>Le <strong>RAID</strong> (voir m01-c05) protège contre la panne d'un ou de plusieurs disques et assure la disponibilité du serveur. Il ne protège ni contre la suppression d'un fichier, ni contre un rançongiciel, ni contre la panne du contrôleur, ni contre l'incendie : toute modification est appliquée instantanément à tous les disques de la grappe.</p>
<table>
  <thead><tr><th>Mécanisme</th><th>Protège contre</th><th>Ne protège pas contre</th></tr></thead>
  <tbody>
    <tr><td>RAID</td><td>Panne d'un disque</td><td>Suppression, corruption, rançongiciel, sinistre</td></tr>
    <tr><td>Snapshot</td><td>Mise à jour ratée (retour arrière rapide)</td><td>Panne du stockage, chiffrement de l'hôte, sinistre</td></tr>
    <tr><td>Réplication</td><td>Panne de serveur, sinistre (si distante)</td><td>Suppression, corruption, rançongiciel (répliqués)</td></tr>
    <tr><td>Sauvegarde</td><td>Toutes ces menaces, selon la rétention et l'emplacement des copies</td><td>Rien, si elle respecte la règle 3-2-1-1-0 et si elle est testée</td></tr>
  </tbody>
</table>

<div class="callout cas"><strong>Cas réel</strong><p>Un cabinet d'architectes de quinze personnes pensait être protégé : deux NAS identiques, l'un au bureau, l'autre au domicile de l'associé, synchronisés en temps réel. Un poste infecté par un rançongiciel a chiffré les partages montés en lecteur réseau ; la synchronisation a fidèlement recopié les fichiers chiffrés sur le second NAS en quelques minutes. Seule une fonction de clichés instantanés, activée par défaut sur le premier NAS et que personne ne connaissait, a permis de récupérer les données de la veille. Le cabinet a ensuite mis en place une véritable sauvegarde versionnée vers un stockage objet verrouillé, en conservant la synchronisation pour son seul rôle : la continuité en cas de panne du NAS principal.</p></div>

<h2>Conclusion</h2>
<p>Choisir une méthode de sauvegarde, c'est arbitrer entre la durée de la sauvegarde, l'espace de stockage et la simplicité de la restauration. Les outils actuels combinent incrémentielle permanente, synthétiques complètes, déduplication et compression pour réduire volumes et durées, tandis que VSS, les outils d'intégration des hyperviseurs et le CBT garantissent des copies cohérentes et rapides. Les supports se répartissent les rôles : disques pour restaurer vite, stockage objet immuable ou bandes pour survivre à un rançongiciel ou à un sinistre. Le chapitre suivant (m12-c03) passe aux outils : Sauvegarde Windows Server, rsync, outils libres et solutions d'entreprise.</p>
`,
  resume: [
    "La complète copie tout ; l'incrémentielle copie les changements depuis la dernière sauvegarde ; la différentielle, depuis la dernière complète.",
    "Sur une semaine (500 Go, 20 Go de changements par jour) : 620 Go en incrémentielle, 920 Go en différentielle ; restauration en 7 jeux contre 2.",
    "Une chaîne incrémentielle casse si un maillon manque ; la synthétique complète reconstruit une complète sur le serveur de sauvegarde sans solliciter la production.",
    "L'incrémentielle permanente ne fait qu'une complète puis fusionne les anciens points ; elle exige des vérifications régulières d'intégrité.",
    "Niveau fichier pour restaurer des fichiers, image (bare metal) pour reconstruire un serveur, applicatif pour garantir la cohérence d'une base.",
    "VSS coordonne demandeur, enregistreurs et fournisseur pour une copie cohérente ; vssadmin list writers diagnostique les échecs.",
    "La sauvegarde de VM au niveau de l'hyperviseur exige les outils d'intégration pour la cohérence applicative ; le CBT (ou RCT, dirty bitmaps) accélère les incrémentielles.",
    "On déduplique et compresse avant de chiffrer ; une hausse brutale du volume sauvegardé peut signaler un rançongiciel.",
    "Disques pour restaurer vite, LTO pour l'archivage et le hors ligne, stockage objet S3 pour le hors site, Object Lock en mode conformité ou référentiel durci pour l'immutabilité.",
    "Réplication, snapshot et RAID améliorent la disponibilité mais ne remplacent pas une sauvegarde versionnée et éloignée."
  ],
  glossaire: [
    { terme: "Sauvegarde complète", definition: "Copie de la totalité des données sélectionnées, qui suffit seule à une restauration." },
    { terme: "Sauvegarde incrémentielle", definition: "Copie des seules données modifiées depuis la dernière sauvegarde, quel que soit son type." },
    { terme: "Sauvegarde différentielle", definition: "Copie des données modifiées depuis la dernière sauvegarde complète." },
    { terme: "Synthétique complète", definition: "Sauvegarde complète reconstruite sur le serveur de sauvegarde à partir d'une complète et des incrémentielles, sans relire la production." },
    { terme: "Incrémentielle permanente", definition: "Méthode qui ne fait qu'une seule complète initiale puis uniquement des incrémentielles, fusionnées au fil de la rétention." },
    { terme: "Bare metal recovery", definition: "Restauration à nu : reconstruction complète d'un serveur sur une machine vierge à partir d'une sauvegarde image." },
    { terme: "Cohérence applicative", definition: "État d'une sauvegarde prise après que l'application a vidé ses tampons et suspendu ses écritures, garantissant une restauration propre." },
    { terme: "VSS", definition: "Volume Shadow Copy Service : service Windows qui coordonne la création de clichés instantanés cohérents des volumes." },
    { terme: "CBT", definition: "Changed Block Tracking : registre tenu par l'hyperviseur des blocs modifiés d'un disque virtuel, utilisé pour accélérer les incrémentielles." },
    { terme: "Déduplication", definition: "Technique qui ne stocke qu'une fois les blocs de données identiques, repérés par leur empreinte." },
    { terme: "LTO", definition: "Linear Tape-Open : format standard de bandes magnétiques (LTO-9 : 18 To natifs par cartouche)." },
    { terme: "Stockage objet S3", definition: "Stockage de fichiers sous forme d'objets dans des compartiments, accessibles par l'API S3 normalisée de fait." },
    { terme: "WORM", definition: "Write Once, Read Many : support ou mode de stockage qui interdit la modification et l'effacement des données écrites." },
    { terme: "Object Lock", definition: "Verrouillage d'objets S3 jusqu'à une date de rétention ; en mode conformité, personne ne peut le lever." },
    { terme: "Réplication", definition: "Recopie continue ou fréquente de données vers un autre emplacement ; elle reproduit aussi les erreurs et les chiffrements." },
    { terme: "Snapshot", definition: "Instantané qui fige l'état d'une VM ou d'un volume, dépendant du stockage d'origine ; ce n'est pas une sauvegarde." }
  ],
  videos: [
    { type: "recherche", titre: "sauvegarde complète incrémentielle différentielle différence", detail: "Animations qui montrent la constitution des chaînes de sauvegarde et la restauration." },
    { type: "recherche", titre: "VSS cliché instantané Windows explication", detail: "Le fonctionnement du service de cliché instantané et des enregistreurs VSS." },
    { type: "recherche", titre: "bande LTO sauvegarde entreprise explication", detail: "Le rôle actuel des bandes magnétiques et leur manipulation en salle serveur." },
    { type: "recherche", titre: "S3 object lock immuable sauvegarde", detail: "Démonstrations de stockage objet immuable utilisé comme cible de sauvegarde." },
    { type: "chaine", titre: "IT-Connect", detail: "Articles et vidéos en français sur la sauvegarde, la déduplication et les solutions du marché." }
  ]
});

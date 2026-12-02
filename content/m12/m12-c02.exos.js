COURSE.registerExos({
  id: "m12-c02",
  exercices: [
    {
      titre: "Reconnaître le type de sauvegarde",
      niveau: 1,
      enonce: `
<p>Pour chaque description, nommez la méthode : complète, incrémentielle, différentielle, synthétique complète, incrémentielle permanente, ou « ce n'est pas une sauvegarde ».</p>
<ol>
  <li>Le jeudi soir, le logiciel copie tous les fichiers modifiés depuis la complète du dimanche précédent.</li>
  <li>Le jeudi soir, le logiciel copie les fichiers modifiés depuis l'exécution du mercredi soir.</li>
  <li>Le samedi, le serveur de sauvegarde assemble la complète du dimanche précédent et les six incrémentielles de la semaine pour produire une nouvelle complète, sans lire un seul octet sur <code>SRV-FIC01</code>.</li>
  <li>Le logiciel a fait une complète une seule fois, il y a deux ans ; depuis, il ne fait que des incrémentielles et fusionne chaque nuit l'incrémentielle la plus ancienne dans la complète.</li>
  <li>Les partages de <code>SRV-FIC01</code> sont recopiés en continu vers un serveur de l'agence de Grenoble par la réplication DFS.</li>
  <li>Le dimanche soir, le logiciel copie la totalité des 500 Go des partages.</li>
</ol>
<p>Pour les cas 1 et 2, indiquez combien d'éléments il faudra pour restaurer l'état du jeudi soir.</p>`,
      correction: `
<ol>
  <li><strong>Différentielle</strong> : tout ce qui a changé depuis la dernière <em>complète</em>. Restauration du jeudi : <strong>2 éléments</strong>, la complète du dimanche et la différentielle du jeudi.</li>
  <li><strong>Incrémentielle</strong> : ce qui a changé depuis la dernière sauvegarde, quel que soit son type. Restauration du jeudi : <strong>5 éléments</strong>, la complète du dimanche puis les incrémentielles du lundi, mardi, mercredi et jeudi, dans l'ordre.</li>
  <li><strong>Synthétique complète</strong> : fabriquée sur le serveur de sauvegarde, elle équivaut à une complète réelle et coupe la chaîne incrémentielle, sans charger la production.</li>
  <li><strong>Incrémentielle permanente</strong> : une seule complète initiale, puis des fusions au fil de la rétention. Tout repose sur une base unique, d'où la nécessité de vérifier régulièrement l'intégrité du stockage.</li>
  <li><strong>Ce n'est pas une sauvegarde</strong> : la réplication recopie aussi les suppressions et les fichiers chiffrés par un rançongiciel. Elle améliore la continuité, sans versions antérieures.</li>
  <li><strong>Complète</strong> : elle se suffit à elle-même pour restaurer.</li>
</ol>`
    },
    {
      titre: "Volumes, durées et chaîne cassée",
      niveau: 2,
      enonce: `
<p>Après une réorganisation, les partages de <code>SRV-FIC01</code> représentent 800 Go, dont 30 Go modifiés chaque jour (on suppose, comme dans le cours, des données différentes chaque jour). Une complète est faite le samedi soir, puis une sauvegarde chaque soir du dimanche au vendredi. Le débit vers <code>SRV-SAV01</code> est d'environ 100 Mo/s (1 Go = 1 000 Mo) et la fenêtre de sauvegarde va de 21 h à 5 h.</p>
<ol>
  <li>Calculez le volume stocké sur la semaine en stratégie incrémentielle et en stratégie différentielle.</li>
  <li>La complète tient-elle dans la fenêtre ? Combien de temps dure la plus grosse différentielle de la semaine ?</li>
  <li>Quels éléments faut-il pour restaurer l'état du mercredi soir dans chaque stratégie ?</li>
  <li>Le jeudi, on découvre que la sauvegarde du mardi est illisible (bloc corrompu sur le disque de sauvegarde). Dans chaque stratégie, quels points de restauration de la semaine restent utilisables ?</li>
</ol>`,
      correction: `
<ol>
  <li>Incrémentielle : 800 + 6 × 30 = <strong>980 Go</strong>. Différentielle : les différentielles font 30, 60, 90, 120, 150 et 180 Go, soit 630 Go ; total 800 + 630 = <strong>1 430 Go</strong>.</li>
  <li>Complète : 800 000 Mo / 100 Mo/s = 8 000 s, soit <strong>2 h 13</strong> environ : elle tient largement dans les 8 heures de la fenêtre. La différentielle du vendredi (180 Go) dure 1 800 s, soit <strong>30 minutes</strong> ; une incrémentielle de 30 Go, 5 minutes.</li>
  <li>Incrémentielle : la complète du samedi, puis les incrémentielles du dimanche, lundi, mardi et mercredi, dans l'ordre (<strong>5 éléments</strong>). Différentielle : la complète et la différentielle du mercredi (<strong>2 éléments</strong>).</li>
  <li>
    <ul>
      <li><strong>Incrémentielle</strong> : la chaîne est cassée au mardi. Restent utilisables la complète du samedi, l'incrémentielle du dimanche et celle du lundi. Les points du mardi, mercredi et jeudi sont compromis, puisque chacun dépend du maillon du mardi. Il faut lancer au plus vite une nouvelle complète (réelle, ou synthétique si le logiciel peut s'appuyer sur des éléments sains) pour repartir sur une base saine.</li>
      <li><strong>Différentielle</strong> : seul le point du mardi est perdu. Les différentielles du mercredi et du jeudi ne dépendent que de la complète : tout le reste est utilisable.</li>
    </ul>
    C'est tout l'arbitrage du cours : l'incrémentielle économise le stockage et la fenêtre de sauvegarde, la différentielle fiabilise la restauration.</li>
</ol>`
    },
    {
      titre: "Déduplication, compression et alerte de volume",
      niveau: 2,
      enonce: `
<p>Le logiciel de sauvegarde présente chaque nuit une sauvegarde « complète » de 500 Go des partages de <code>SRV-FIC01</code>, mais travaille par blocs dédupliqués. On conserve 14 points quotidiens ; environ 15 Go de blocs nouveaux apparaissent chaque jour.</p>
<ol>
  <li>Quel volume logique représentent les 14 points ? Quel volume occupent-ils réellement, avant compression ? Quel est le ratio de déduplication ?</li>
  <li>Parmi ces données, lesquelles gagneront à la compression : les exports CSV du TMS, les lettres de voiture scannées en JPEG, les contrats au format DOCX, les vidéos de formation MP4, une base exportée en texte par <code>pg_dump</code> ?</li>
  <li>Un collègue propose de chiffrer les fichiers sur le serveur avant de les sauvegarder, « pour plus de sécurité ». Quel effet sur le stockage ? Dans quel ordre l'outil doit-il dédupliquer, compresser et chiffrer ?</li>
  <li>Un lundi matin, le rapport indique 480 Go de blocs nouveaux pour la nuit, au lieu de 15 Go habituellement. Que soupçonnez-vous et que faites-vous ?</li>
</ol>`,
      correction: `
<ol>
  <li>Volume logique : 14 × 500 = <strong>7 000 Go</strong>. Volume réel : la première sauvegarde (500 Go) plus 13 jours de blocs nouveaux, 500 + 13 × 15 = <strong>695 Go</strong>. Ratio : 7 000 / 695, soit environ <strong>10 pour 1</strong>. Ce ratio dépend entièrement des données et de la rétention : il n'a de sens que mesuré sur ses propres données.</li>
  <li>Gagnent à la compression : les <strong>exports CSV</strong> et l'<strong>export texte de <code>pg_dump</code></strong>. Presque rien à gagner sur les <strong>JPEG</strong>, les <strong>MP4</strong> et les <strong>DOCX</strong>, déjà compressés (un document Office récent est une archive ZIP).</li>
  <li>Des données chiffrées ont une apparence aléatoire : elles ne se dédupliquent plus et ne se compressent plus, et chaque modification ressemble à un fichier entièrement nouveau. Le stockage exploserait. L'outil doit <strong>dédupliquer, puis compresser, puis chiffrer</strong> ; c'est le logiciel de sauvegarde qui chiffre, à la fin de la chaîne.</li>
  <li>C'est le signal décrit par le cours : un volume soudain de blocs nouveaux, sans déduplication possible, évoque des fichiers <strong>chiffrés par un rançongiciel</strong>. On vérifie immédiatement l'état des partages (extensions modifiées, notes de rançon, horodatage des modifications), on prévient le responsable et on applique la procédure d'incident. On <strong>préserve</strong> les sauvegardes antérieures saines (aucune purge, aucune réécriture de la chaîne) : ce sont elles qui permettront la restauration. Sans incident confirmé, on cherche une cause légitime (réorganisation massive des dossiers, nouvel import).</li>
</ol>`
    },
    {
      titre: "Choisir le niveau de sauvegarde et diagnostiquer VSS",
      niveau: 2,
      enonce: `
<p>Pour chaque élément, indiquez le niveau de sauvegarde (fichier, image, applicatif, hyperviseur) et le niveau de cohérence à viser, en justifiant.</p>
<ol>
  <li>Les partages de <code>SRV-FIC01</code>, pour lesquels on restaure surtout des fichiers isolés.</li>
  <li>La base PostgreSQL de l'application de suivi des tournées sur <code>SRV-LNX01</code>.</li>
  <li>L'annuaire Active Directory de <code>SRV-DC01</code>.</li>
  <li>L'hôte physique <code>SRV-HV01</code>, qu'il faudrait pouvoir reconstruire sur un serveur de remplacement différent.</li>
  <li>Les machines virtuelles de <code>SRV-HV01</code>, sauvegardées sans agent.</li>
</ol>
<p>La sauvegarde de la VM du TMS (SQL Server) échoue depuis deux nuits. Dans une invite de commandes d'administrateur de cette VM, vous obtenez l'extrait suivant :</p>
<pre class="terminal">Nom de l'enregistreur : 'SqlServerWriter'
   ID de l'enregistreur : {a65faa63-5ea8-4ebc-9dbd-a0c4db26912a}
   État : [8] Échec
   Dernière erreur : Erreur pouvant faire l'objet d'une nouvelle tentative</pre>
<p>Quelle commande a produit cette sortie, que signifie-t-elle et que faites-vous ?</p>`,
      correction: `
<ol>
  <li><strong>Niveau fichier</strong> : on restaure facilement un fichier ou un dossier précis, avec ses droits NTFS. La cohérence de chaque fichier suffit, d'autant que VSS fige le volume pendant la copie.</li>
  <li><strong>Niveau applicatif</strong> : un export par <code>pg_dump</code> avant la sauvegarde des fichiers. L'export est un fichier cohérent ; copier les fichiers de la base pendant qu'elle écrit donnerait un ensemble incohérent.</li>
  <li><strong>Applicatif</strong>, avec cohérence applicative : l'enregistreur VSS de l'annuaire (NTDS) fige proprement la base de l'annuaire.</li>
  <li><strong>Image (bare metal)</strong> : elle copie les partitions système et EFI et permet de démarrer une machine vierge, éventuellement différente, sur un support de restauration pour y réécrire le serveur complet.</li>
  <li><strong>Niveau hyperviseur</strong>, avec les <strong>services d'intégration</strong> d'Hyper-V dans chaque VM : ils déclenchent VSS dans les VM Windows ou un gel du système de fichiers dans les VM Linux. Sans eux, on n'obtient qu'une cohérence de crash, celle du cas réel du cours où la base refusait de démarrer. Le RCT d'Hyper-V accélère les incrémentielles.</li>
</ol>
<p>La sortie vient de <code>vssadmin list writers</code>. L'enregistreur VSS de SQL Server est en <strong>échec</strong> : il n'a pas pu figer la base, donc la sauvegarde applicative échoue. Démarche du cours : redémarrer le service de l'enregistreur VSS de SQL Server, relancer <code>vssadmin list writers</code> pour vérifier qu'il est revenu à l'état stable, puis relancer la sauvegarde. Si le problème revient, consulter le journal Application de l'Observateur d'événements (sources VSS et SQL Server) pour trouver la cause. Deux nuits sans sauvegarde du TMS dépassent largement son RPO d'une heure : on prévient le responsable sans attendre.</p>`
    },
    {
      titre: "« Nous avons déjà tout ce qu'il faut »",
      niveau: 3,
      enonce: `
<p>Lors d'une réunion budgétaire, le directeur administratif de Transports Durand propose de supprimer la ligne « sauvegarde hors site » :</p>
<blockquote><p>« Nos serveurs sont en RAID 6. Les VM sont répliquées toutes les cinq minutes vers un hôte de l'agence de Grenoble. On prend un snapshot de chaque VM tous les soirs et on en garde sept. Et la comptabilité synchronise ses dossiers avec OneDrive. Une sauvegarde de plus ne sert à rien. »</p></blockquote>
<ol>
  <li>Pour chaque mécanisme cité, indiquez ce contre quoi il protège et ce contre quoi il ne protège pas, en prenant trois incidents : un fichier supprimé il y a trois semaines, un rançongiciel qui chiffre les VM et l'hôte, un incendie au siège.</li>
  <li>Quel problème supplémentaire posent sept snapshots conservés en permanence ?</li>
  <li>Proposez les supports adaptés à la copie 2 et à la copie 3 de Transports Durand, en justifiant par le tableau des supports du cours.</li>
  <li>Le directeur suggère alors de « ressortir les bandes LTO-8 archivées en 2019 » et de les lire avec le lecteur LTO-10 que vient d'acheter une filiale. Que lui répondez-vous ?</li>
</ol>`,
      correction: `
<table>
  <thead><tr><th>Mécanisme</th><th>Fichier supprimé il y a 3 semaines</th><th>Rançongiciel (VM et hôte)</th><th>Incendie au siège</th></tr></thead>
  <tbody>
    <tr><td>RAID 6</td><td>Non : la suppression s'applique à tous les disques</td><td>Non</td><td>Non</td></tr>
    <tr><td>Réplication vers Grenoble</td><td>Non : la suppression a été répliquée en quelques minutes</td><td>Non : les VM chiffrées sont répliquées</td><td>Oui : une copie à jour peut démarrer à Grenoble</td></tr>
    <tr><td>Snapshots (7 jours)</td><td>Non : trop ancien</td><td>Non : ils sont sur le même stockage que l'hôte chiffré</td><td>Non : ils brûlent avec le stockage</td></tr>
    <tr><td>Synchronisation OneDrive</td><td>Non : c'est une synchronisation, qui réplique aussi les suppressions</td><td>Non : elle recopie fidèlement les fichiers chiffrés, comme dans le cas réel du cabinet d'architectes</td><td>Oui pour ces seuls dossiers</td></tr>
  </tbody>
</table>
<ol>
  <li>Aucun mécanisme ne couvre les trois incidents : seule une <strong>sauvegarde versionnée, éloignée et immuable</strong> le fait. RAID, snapshot et réplication améliorent la disponibilité ; ils ne remplacent pas la sauvegarde.</li>
  <li>Un snapshot dépend du disque d'origine et redirige les écritures vers un fichier de différences : conservé longtemps, il <strong>grossit, dégrade les performances et peut saturer le stockage</strong>. Le snapshot est une étape technique de la sauvegarde, à supprimer après usage.</li>
  <li><strong>Copie 2</strong> : les disques de <code>SRV-SAV01</code>, rapides, pour les restaurations courantes ; à cloisonner (compte dédié, pas de lecteur réseau monté) puisqu'ils sont connectés en permanence. <strong>Copie 3</strong> : un <strong>stockage objet S3 avec Object Lock en mode conformité</strong>, hors site et immuable sans matériel à acheter. On vérifie les frais de sortie et le temps de restauration par Internet. Des bandes LTO éjectées seraient une alternative hors ligne, mais le lecteur coûte plusieurs milliers d'euros et la manipulation demande de la rigueur.</li>
  <li>Un lecteur LTO ne lit en général que <strong>sa génération et la précédente</strong>, et le LTO-10 ne lit même que les cartouches LTO-10 : un lecteur LTO-10 ne lit donc ni les LTO-9 ni les LTO-8. Il faut un lecteur LTO-8 ou LTO-9 pour relire ces bandes. C'est une contrainte de l'archivage sur bande : en changeant de génération de lecteur, on prévoit la relecture ou la recopie des anciennes cartouches.</li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Que copie une sauvegarde incrémentielle ?", choix: ["Les données modifiées depuis la dernière complète", "La totalité des données sélectionnées", "Les données modifiées depuis la dernière sauvegarde, quel que soit son type", "Uniquement les fichiers ajoutés depuis la veille, sans tenir compte des fichiers modifiés"], bonne: 2, explication: "L'incrémentielle part de la dernière sauvegarde, complète ou incrémentielle. Celle qui part toujours de la dernière complète est la différentielle." },
      { q: "500 Go, 20 Go de changements par jour, complète le dimanche puis différentielles du lundi au samedi : quelle est la taille de la différentielle du jeudi ?", choix: ["20 Go", "80 Go", "100 Go", "580 Go"], bonne: 1, explication: "La différentielle cumule les changements depuis la complète : lundi, mardi, mercredi et jeudi, soit 4 × 20 = 80 Go." },
      { q: "Pour restaurer l'état du vendredi soir avec une complète le dimanche et des incrémentielles quotidiennes, combien de jeux faut-il ?", choix: ["6", "2", "1", "5"], bonne: 0, explication: "La complète du dimanche puis les incrémentielles du lundi, mardi, mercredi, jeudi et vendredi, dans l'ordre : 6 jeux." },
      { q: "Quel est l'intérêt principal d'une sauvegarde synthétique complète ?", choix: ["Elle est plus petite qu'une incrémentielle", "Elle se passe complètement de serveur de sauvegarde dédié et de son stockage", "Elle chiffre les données", "Elle fournit une nouvelle complète sans relire la production"], bonne: 3, explication: "Le serveur de sauvegarde combine la complète précédente et les incrémentielles qu'il possède déjà : la production n'est pas sollicitée et la chaîne incrémentielle est coupée en morceaux plus courts." },
      { q: "Pourquoi ne faut-il pas sauvegarder une base de données en copiant simplement ses fichiers pendant qu'elle fonctionne ?", choix: ["Parce que les fichiers d'une base sont trop volumineux", "Parce que les fichiers copiés à des instants différents forment un ensemble incohérent", "Parce que la base est verrouillée en lecture", "Parce que la copie efface le journal de transactions"], bonne: 1, explication: "Le fichier de données et le journal copiés à quelques minutes d'écart ne correspondent pas : la base risque de refuser de démarrer ou de démarrer avec des données corrompues. On vise la cohérence applicative, ou un export par l'outil de la base." },
      { q: "Sur SRV-LNX01, quelle méthode simple donne une sauvegarde cohérente de la base PostgreSQL ?", choix: ["Copier le dossier de la base avec cp pendant la nuit, quand l'activité est faible", "Prendre un snapshot de la VM sans services d'intégration", "Exporter la base avec pg_dump avant la sauvegarde des fichiers", "Activer le RAID 1 sur le serveur"], bonne: 2, explication: "L'export par l'outil de la base (pg_dump pour PostgreSQL, mariadb-dump --single-transaction pour MariaDB) produit un fichier cohérent, que l'outil de sauvegarde copie ensuite comme n'importe quel fichier." },
      { q: "Dans VSS, quel est le rôle d'un enregistreur (writer) ?", choix: ["Figer proprement les données d'une application à la demande", "Demander le cliché : c'est le logiciel de sauvegarde", "Créer physiquement le cliché du volume", "Copier le cliché vers le serveur de sauvegarde"], bonne: 0, explication: "Le demandeur est le logiciel de sauvegarde, le fournisseur crée le cliché ; chaque application compatible (SQL Server, Active Directory, registre, Hyper-V) possède un enregistreur qui vide ses tampons et suspend brièvement ses écritures." },
      { q: "Les sauvegardes sans agent des VM Linux de SRV-HV01 ne sont que cohérentes en cas de crash. Que manque-t-il probablement ?", choix: ["Une licence VSS installée dans chaque VM Linux", "Le suivi des blocs modifiés", "Une sauvegarde complète hebdomadaire", "Les services d'intégration dans les VM"], bonne: 3, explication: "Pour obtenir une cohérence applicative, l'hyperviseur doit prévenir l'invité : services d'intégration Hyper-V, VMware Tools ou qemu-guest-agent, qui déclenchent VSS sous Windows ou un gel du système de fichiers sous Linux. Le CBT ne sert qu'à accélérer les incrémentielles." },
      { q: "Après un arrêt brutal de l'hôte, l'incrémentielle d'une VM dure une heure au lieu de dix minutes. Quelle explication est la plus probable ?", choix: ["Le registre des blocs modifiés a été réinitialisé", "La VM est infectée par un rançongiciel", "Le disque de sauvegarde est en train de tomber en panne", "La déduplication a été désactivée par l'arrêt"], bonne: 0, explication: "Après certains incidents (arrêt brutal, migration, restauration), le CBT, le RCT ou les dirty bitmaps sont réinitialisés : la sauvegarde suivante relit tout le disque. Ce n'est pas une panne ; les suivantes redeviennent rapides." },
      { q: "Dans quel ordre un outil de sauvegarde applique-t-il ces traitements ?", choix: ["Chiffrement, compression, déduplication", "Déduplication, compression, chiffrement", "Compression, chiffrement, déduplication", "L'ordre n'a aucune importance"], bonne: 1, explication: "Des données chiffrées ont une apparence aléatoire : elles ne se dédupliquent ni ne se compressent plus. On déduplique et compresse d'abord, on chiffre en dernier." },
      { q: "Quel est aujourd'hui le principal atout de la bande LTO face aux rançongiciels ?", choix: ["Sa vitesse de restauration d'un fichier isolé", "Son accès aléatoire très rapide", "Le hors ligne naturel d'une cartouche éjectée", "Sa compatibilité avec toutes les générations de lecteurs"], bonne: 2, explication: "Une cartouche éjectée et rangée est inaccessible à un attaquant. L'accès est séquentiel et lent, et un lecteur ne lit en général que sa génération et la précédente (le LTO-10, que la sienne)." },
      { q: "Quel mode de verrouillage d'objets S3 choisir pour la copie protégée contre les rançongiciels ?", choix: ["Le mode gouvernance, levable avec une permission spéciale", "Aucun : le chiffrement suffit", "Le mode conformité, que personne ne peut lever avant l'échéance", "Le mode réplication vers un second compartiment"], bonne: 2, explication: "En mode gouvernance, un compte disposant d'une permission spéciale peut lever le verrou : un attaquant qui l'obtient aussi. En mode conformité, personne ne le peut, ni le propriétaire du compte ni l'hébergeur." },
      { q: "Un utilisateur a supprimé un dossier ; la réplication Hyper-V vers l'agence fonctionne parfaitement. Pourquoi ne pas restaurer depuis la réplique ?", choix: ["Parce que la réplique n'est accessible qu'en cas d'incendie", "Parce que la réplique est chiffrée", "Parce que la réplication est réservée aux contrôleurs de domaine", "Parce que la suppression a déjà été recopiée sur la réplique"], bonne: 3, explication: "La réplication recopie aussi les erreurs : suppressions, corruptions et fichiers chiffrés. Elle réduit le RTO en cas de panne ou de sinistre, mais seule une sauvegarde versionnée permet de revenir à un état antérieur." }
    ]
  },
  tp: {
    titre: "Construire à la main des chaînes complète, incrémentielle et différentielle",
    duree: "2 h",
    objectif: "Réaliser avec find et tar une sauvegarde complète, des incrémentielles et des différentielles sur une VM Debian 13, comparer leurs volumes, restaurer chaque chaîne et le vérifier, mesurer l'effet de la compression et de la déduplication, puis lire l'état des enregistreurs VSS d'un poste Windows.",
    materiel: [
      "Une VM Debian 13 sans interface graphique (par exemple SRV-LNX01), 1 Go de RAM, 3 Go d'espace libre, réseau NAT suffisant",
      "Le compte adm.dupont, membre du groupe sudo",
      "Votre poste Windows 10 ou 11 (hôte), avec une invite de commandes d'administrateur pour la dernière étape"
    ],
    etapes: [
      { titre: "Créer les données de départ", html: `
<p>Sur la VM, préparez un dossier de données et un dossier de sauvegardes, puis créez des fichiers texte (fortement compressibles) et des fichiers aléatoires (incompressibles) :</p>
<pre><code class="lang-bash">sudo mkdir -p /srv/donnees /srv/sauv
sudo chown adm.dupont: /srv/donnees /srv/sauv
cd /srv/donnees
for i in $(seq 1 20); do seq 1 200000 &gt; releve-$i.csv; done
for i in $(seq 1 5); do head -c 20M /dev/urandom &gt; scan-$i.bin; done
du -sh /srv/donnees</code></pre>` },
      { titre: "Sauvegarde complète du dimanche", html: `
<p>Posez un fichier repère <strong>avant</strong> de lancer la copie : tout fichier modifié après ce repère sera repris par les sauvegardes suivantes. Deux repères sont tenus : celui de la dernière complète et celui de la dernière sauvegarde.</p>
<pre><code class="lang-bash">touch /srv/sauv/repere-complete
cp -p /srv/sauv/repere-complete /srv/sauv/repere-derniere
tar -czf /srv/sauv/complete.tar.gz -C /srv donnees
ls -lh /srv/sauv</code></pre>
<p>L'option <code>-p</code> de <code>cp</code> conserve la date de modification : les deux repères portent la même heure.</p>` },
      { titre: "Lundi : modifier, puis sauvegarder en incrémentielle et en différentielle", html: `
<p>Simulez une journée de travail, puis produisez les deux types de sauvegarde. L'incrémentielle compare au repère de la dernière sauvegarde, la différentielle au repère de la complète :</p>
<pre><code class="lang-bash">cd /srv/donnees
seq 1 300000 &gt; releve-1.csv
seq 1 300000 &gt; releve-2.csv
seq 1 300000 &gt; nouveau-lundi.csv
touch /srv/sauv/repere-nouveau
cd /srv
find donnees -type f -newer /srv/sauv/repere-derniere &gt; /srv/sauv/liste-incr-1.txt
find donnees -type f -newer /srv/sauv/repere-complete &gt; /srv/sauv/liste-diff-1.txt
tar -czf /srv/sauv/incr-1.tar.gz -T /srv/sauv/liste-incr-1.txt
tar -czf /srv/sauv/diff-1.tar.gz -T /srv/sauv/liste-diff-1.txt
mv /srv/sauv/repere-nouveau /srv/sauv/repere-derniere
cat /srv/sauv/liste-incr-1.txt</code></pre>
<p>Le repère « nouveau » est posé avant la recherche, puis devient le repère de la dernière sauvegarde : un fichier modifié pendant la sauvegarde sera ainsi repris le lendemain. Le lundi, incrémentielle et différentielle contiennent les mêmes trois fichiers.</p>` },
      { titre: "Mardi : la différence apparaît", html: `
<pre><code class="lang-bash">cd /srv/donnees
seq 1 400000 &gt; releve-3.csv
seq 1 400000 &gt; nouveau-mardi.csv
touch /srv/sauv/repere-nouveau
cd /srv
find donnees -type f -newer /srv/sauv/repere-derniere &gt; /srv/sauv/liste-incr-2.txt
find donnees -type f -newer /srv/sauv/repere-complete &gt; /srv/sauv/liste-diff-2.txt
tar -czf /srv/sauv/incr-2.tar.gz -T /srv/sauv/liste-incr-2.txt
tar -czf /srv/sauv/diff-2.tar.gz -T /srv/sauv/liste-diff-2.txt
mv /srv/sauv/repere-nouveau /srv/sauv/repere-derniere
wc -l /srv/sauv/liste-*.txt
ls -lh /srv/sauv/*.tar.gz</code></pre>
<p>Constatez que l'incrémentielle du mardi ne contient que les deux fichiers du jour, alors que la différentielle du mardi reprend aussi ceux du lundi : elle grossit chaque jour.</p>` },
      { titre: "Restaurer l'état du mardi par les deux chaînes", html: `
<pre><code class="lang-bash">mkdir -p /srv/sauv/restau-incr /srv/sauv/restau-diff
tar -xzf /srv/sauv/complete.tar.gz -C /srv/sauv/restau-incr
tar -xzf /srv/sauv/incr-1.tar.gz -C /srv/sauv/restau-incr
tar -xzf /srv/sauv/incr-2.tar.gz -C /srv/sauv/restau-incr
tar -xzf /srv/sauv/complete.tar.gz -C /srv/sauv/restau-diff
tar -xzf /srv/sauv/diff-2.tar.gz -C /srv/sauv/restau-diff
diff -r /srv/donnees /srv/sauv/restau-incr/donnees &amp;&amp; echo "Chaîne incrémentielle : identique"
diff -r /srv/donnees /srv/sauv/restau-diff/donnees &amp;&amp; echo "Chaîne différentielle : identique"</code></pre>
<p>Comptez les archives ouvertes : trois pour l'incrémentielle, deux pour la différentielle. Recommencez la restauration incrémentielle dans un nouveau dossier en <strong>omettant</strong> <code>incr-1.tar.gz</code> et observez ce que signale <code>diff -r</code> : un maillon manquant fausse le résultat. Remarque : cette méthode artisanale n'enregistre pas les suppressions de fichiers ; les vrais logiciels tiennent pour cela un catalogue.</p>` },
      { titre: "Mesurer l'effet de la compression", html: `
<pre><code class="lang-bash">cd /srv/sauv
cp /srv/donnees/releve-5.csv /srv/donnees/scan-1.bin .
gzip -v -k releve-5.csv scan-1.bin
ls -l releve-5.csv* scan-1.bin*</code></pre>
<p>Relevez le taux de réduction affiché par <code>gzip -v</code> pour chaque fichier. Le texte se réduit fortement, les données aléatoires presque pas : c'est le comportement des JPEG, vidéos et documents Office récents, déjà compressés, et celui des données chiffrées.</p>` },
      { titre: "Observer la déduplication par blocs", html: `
<p>Simulez trois sauvegardes « complètes » successives d'un même fichier de 20 Mo, dont seule la dernière a changé à la fin, puis découpez-les en blocs de 1 Mo et comptez les blocs distincts grâce à leur empreinte :</p>
<pre><code class="lang-bash">mkdir -p /srv/sauv/dedup /srv/sauv/blocs
cd /srv/sauv/dedup
cp /srv/donnees/scan-2.bin jour1.bin
cp /srv/donnees/scan-2.bin jour2.bin
cp /srv/donnees/scan-2.bin jour3.bin
head -c 1M /dev/urandom &gt;&gt; jour3.bin
for f in jour1 jour2 jour3; do split -b 1M -d "$f.bin" "/srv/sauv/blocs/$f-"; done
ls /srv/sauv/blocs | wc -l
sha256sum /srv/sauv/blocs/* | cut -c1-64 | sort -u | wc -l</code></pre>
<p>Le premier nombre est celui des blocs « logiques » (61), le second celui des blocs réellement différents (21) : un outil dédupliqué ne stockerait que ces derniers. Calculez le ratio de déduplication obtenu.</p>` },
      { titre: "Lire l'état des enregistreurs VSS sous Windows", html: `
<p>Sur votre poste Windows, ouvrez une invite de commandes <strong>en tant qu'administrateur</strong> et exécutez :</p>
<pre><code class="lang-cmd">vssadmin list writers</code></pre>
<p>Relevez le nom des enregistreurs présents sur un poste de travail (registre, système, WMI, selon la configuration), ainsi que leur état et leur dernière erreur. Comparez avec l'extrait du cours obtenu sur un serveur SQL Server : quels enregistreurs n'existent que sur un serveur ? Que feriez-vous si l'un d'eux était en état « Échec » ?</p>` }
    ],
    verification: [
      "Les listes de l'incrémentielle et de la différentielle du lundi sont identiques ; le mardi, la différentielle contient aussi les fichiers du lundi",
      "Les deux restaurations de l'état du mardi sont identiques aux données d'origine selon diff -r",
      "La restauration sans incr-1.tar.gz montre des différences, et l'explication de la chaîne cassée est rédigée",
      "Les taux de compression du fichier texte et du fichier aléatoire sont relevés et expliqués",
      "Le nombre de blocs logiques et de blocs distincts est relevé et le ratio de déduplication calculé",
      "La liste des enregistreurs VSS du poste est relevée avec leur état"
    ],
    pourAllerPlusLoin: `
<p>Ajoutez le mercredi et le jeudi, puis fabriquez à partir de <code>complete.tar.gz</code> et des incrémentielles une « synthétique complète » : restaurez la chaîne dans un dossier temporaire et archivez ce dossier dans <code>synthetique.tar.gz</code>, sans lire <code>/srv/donnees</code>. Vérifiez par <code>diff -r</code> qu'elle équivaut à une complète réelle. Réfléchissez enfin à la manière dont un vrai logiciel enregistrerait les suppressions de fichiers que la méthode de ce TP ignore.</p>`
  }
});

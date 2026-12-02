COURSE.registerChapter({
  id: "m14-c01",
  objectifs: [
    "Distinguer supervision, métrologie, journalisation et observabilité, et situer chacune dans l'exploitation d'un système d'information",
    "Calculer le temps d'indisponibilité autorisé par un taux de disponibilité (99 %, 99,9 %, 99,99 %) sur un mois et sur une année",
    "Choisir les indicateurs essentiels à superviser pour un serveur, un équipement réseau et une application",
    "Définir des seuils d'avertissement et des seuils critiques pertinents, avec une durée de persistance",
    "Expliquer les méthodes USE et RED et les appliquer à un élément de l'infrastructure",
    "Comparer supervision active et passive, avec agent et sans agent",
    "Établir une liste priorisée des éléments à superviser dans une PME"
  ],
  prerequis: [
    "Module m05 : TCP, UDP et ports",
    "Chapitre m03-c04 : services systemd et journaux sous Linux",
    "Chapitre m02-c03 : observateur d'événements et services Windows",
    "Chapitre m12-c01 : RPO, RTO et stratégie de sauvegarde"
  ],
  cours: `
<h2>Introduction : savoir avant que l'utilisateur appelle</h2>
<p>Lundi, 7 h 50. Le standard de Transports Durand reçoit un appel de l'agence de Grenoble : « plus rien ne marche ». Les chauffeurs ne peuvent pas récupérer leurs bons de livraison, l'application de planification ne répond pas. Le technicien démarre son enquête à froid : est-ce le réseau de l'agence, la liaison entre les sites, le serveur applicatif, la base de données, le disque plein ? Il lui faudra quarante minutes pour découvrir que le disque des journaux de la base de données est saturé depuis samedi soir. Pendant ce temps, dix personnes attendent et des camions partent en retard.</p>
<p>Avec une supervision correctement réglée, le scénario est tout autre : samedi à 18 h, une alerte d'avertissement signale que ce disque dépasse 85 % d'occupation ; à 22 h, une alerte critique part vers le technicien d'astreinte, qui libère de l'espace en dix minutes. Lundi, personne ne s'aperçoit de rien. <strong>La supervision ne répare rien par elle-même : elle transforme des pannes subies en incidents anticipés.</strong></p>
<p>Ce chapitre ouvre le module m14. Il pose le vocabulaire, les indicateurs et les principes qui guident toute mise en place de supervision. Les protocoles qui transportent les mesures et les journaux (SNMP et syslog) font l'objet du chapitre m14-c02, les outils (Zabbix, Centreon, Nagios et leurs concurrents) du chapitre m14-c03, et la conception des alertes, des tableaux de bord et de la centralisation des journaux du chapitre m14-c04.</p>

<h2>1. Quatre notions à ne pas confondre</h2>
<p>Dans les offres d'emploi comme dans les réunions, plusieurs mots désignent des activités voisines. Les distinguer vous évitera de proposer un outil qui ne répond pas à la question posée.</p>
<table>
  <thead><tr><th>Notion</th><th>Question à laquelle elle répond</th><th>Forme des données</th><th>Exemple chez Transports Durand</th></tr></thead>
  <tbody>
    <tr><td><strong>Supervision</strong> (<em>monitoring</em>)</td><td>Est-ce que ça fonctionne, maintenant ?</td><td>États : OK, avertissement, critique, inconnu</td><td>Le service DNS de SRV-DC01 répond-il ?</td></tr>
    <tr><td><strong>Métrologie</strong> (<em>metrics</em>, mesure de performance)</td><td>Comment ça évolue dans le temps ?</td><td>Séries de valeurs numériques horodatées</td><td>Débit de la liaison inter-sites heure par heure sur un an</td></tr>
    <tr><td><strong>Journalisation</strong> (<em>logging</em>)</td><td>Que s'est-il passé, quand, et qui l'a fait ?</td><td>Événements textuels horodatés</td><td>Qui a désactivé le compte de s.bernard mardi à 14 h 02 ?</td></tr>
    <tr><td><strong>Observabilité</strong> (<em>observability</em>)</td><td>Pourquoi le système se comporte-t-il ainsi ?</td><td>Métriques, journaux et traces, corrélés</td><td>Pourquoi l'application de planification est-elle lente uniquement le lundi matin ?</td></tr>
  </tbody>
</table>
<p>La <strong>supervision</strong> raisonne en états et en seuils : elle déclenche des alertes. La <strong>métrologie</strong> conserve l'historique des mesures pour dessiner des courbes, comprendre les tendances et planifier les capacités (« au rythme actuel, le serveur de fichiers sera plein en mars »). Les deux sont aujourd'hui assurées par les mêmes outils : Zabbix ou Centreon mesurent une valeur, la stockent, et la comparent à un seuil.</p>
<p>La <strong>journalisation</strong> conserve des événements : une connexion refusée, un service arrêté, un câble débranché. Elle sert au diagnostic, à l'enquête de sécurité et à la conformité réglementaire. Enfin, l'<strong>observabilité</strong> est un terme venu du développement logiciel et du cloud : un système est observable quand ses sorties (métriques, journaux et <em>traces</em>, c'est-à-dire le suivi d'une requête à travers plusieurs composants) permettent de comprendre son état interne sans avoir à deviner. Dans une PME, vous pratiquerez surtout les trois premières ; l'observabilité est un horizon vers lequel tendent les outils modernes.</p>
<div class="callout info"><strong>À savoir</strong><p>On parle aussi des « trois piliers de l'observabilité » : métriques, journaux et traces. Le standard ouvert OpenTelemetry, très présent dans le monde du développement, normalise la collecte de ces trois types de données. Vous le rencontrerez surtout si votre entreprise développe ses propres applications.</p></div>

<h2>2. Pourquoi superviser : les enjeux</h2>
<h3>Détecter avant l'utilisateur</h3>
<p>Le premier objectif est de réduire le temps entre l'apparition d'un problème et sa prise en charge. On découpe classiquement la durée d'un incident en plusieurs intervalles :</p>
<figure class="schema">
  <svg viewBox="0 0 680 230" role="img" aria-label="Chronologie d'un incident : apparition, détection, diagnostic, réparation, rétablissement, avec et sans supervision">
    <text class="s-title" x="340" y="22" text-anchor="middle">Chronologie d'un incident</text>
    <path class="s-line" d="M30 70 H650"/>
    <circle class="s-accent" cx="40" cy="70" r="7"/>
    <circle class="s-warm" cx="250" cy="70" r="7"/>
    <circle class="s-box" cx="420" cy="70" r="7"/>
    <circle class="s-ok" cx="640" cy="70" r="7"/>
    <text class="s-small" x="40" y="50" text-anchor="middle">Panne</text>
    <text class="s-small" x="250" y="50" text-anchor="middle">Détection</text>
    <text class="s-small" x="420" y="50" text-anchor="middle">Cause trouvée</text>
    <text class="s-small" x="640" y="50" text-anchor="middle">Service rétabli</text>
    <rect class="s-warm" x="40" y="88" width="210" height="34" rx="6"/>
    <text class="s-text" x="145" y="110" text-anchor="middle">MTTD (détection)</text>
    <rect class="s-box" x="250" y="88" width="170" height="34" rx="6"/>
    <text class="s-text" x="335" y="110" text-anchor="middle">Diagnostic</text>
    <rect class="s-ok" x="420" y="88" width="220" height="34" rx="6"/>
    <text class="s-text" x="530" y="110" text-anchor="middle">Réparation</text>
    <path class="s-line-accent" d="M40 150 H640"/>
    <text class="s-text" x="340" y="172" text-anchor="middle">MTTR : durée totale de l'interruption</text>
    <text class="s-small" x="340" y="200" text-anchor="middle">Sans supervision, la détection attend l'appel d'un utilisateur ; avec elle, elle prend quelques minutes</text>
    <text class="s-small" x="340" y="218" text-anchor="middle">et l'historique des mesures raccourcit aussi le diagnostic.</text>
  </svg>
  <figcaption>La supervision agit d'abord sur le temps de détection (MTTD), puis sur le diagnostic grâce à l'historique : les deux réduisent la durée totale de l'interruption (MTTR).</figcaption>
</figure>
<ul>
  <li><strong>MTTD</strong> (<em>Mean Time To Detect</em>) : temps moyen de détection. C'est là que la supervision a le plus d'effet.</li>
  <li><strong>MTTR</strong> (<em>Mean Time To Repair</em> ou <em>To Restore</em>) : temps moyen de rétablissement. L'historique des mesures et des journaux raccourcit le diagnostic, donc le MTTR.</li>
  <li><strong>MTBF</strong> (<em>Mean Time Between Failures</em>) : temps moyen entre deux pannes, un indicateur de fiabilité du matériel ou du service.</li>
</ul>
<h3>Anticiper, prouver, planifier</h3>
<p>Au-delà de la détection, la supervision sert à :</p>
<ul>
  <li><strong>anticiper</strong> : un disque qui se remplit de 2 % par semaine, un certificat qui expire dans 20 jours, une batterie d'onduleur qui faiblit sont des pannes annoncées ;</li>
  <li><strong>prouver</strong> : les rapports de disponibilité objectivent la qualité du service rendu, face à la direction ou face à un prestataire qui ne respecte pas ses engagements ;</li>
  <li><strong>planifier les capacités</strong> : la métrologie justifie un investissement (« la liaison inter-sites est saturée à 95 % tous les matins entre 8 h et 9 h ») ;</li>
  <li><strong>sécuriser</strong> : les journaux révèlent des tentatives de connexion répétées, la création d'un compte inattendu ou l'effacement d'un journal (voir m14-c04 et m13-c06).</li>
</ul>

<h2>3. Disponibilité et SLA : savoir compter</h2>
<h3>Définitions</h3>
<p>La <strong>disponibilité</strong> d'un service est la proportion du temps pendant laquelle il rend le service attendu, sur une période donnée :</p>
<pre class="schema">
                      temps total - temps d'indisponibilité
  Disponibilité (%) = ------------------------------------- x 100
                                  temps total
</pre>
<p>Un <strong>SLA</strong> (<em>Service Level Agreement</em>, accord de niveau de service) est un engagement contractuel entre un fournisseur et son client : un opérateur s'engage par exemple à 99,9 % de disponibilité mensuelle sur un lien fibre, avec des pénalités en cas de non-respect. En interne, on parle plutôt d'objectif de niveau de service (<strong>SLO</strong>, <em>Service Level Objective</em>), mesuré par un indicateur (<strong>SLI</strong>, <em>Service Level Indicator</em>). Le SLA précise toujours trois éléments qu'il faut lire attentivement : la période de mesure (mois ou année), ce qui compte comme une indisponibilité (coupure totale seulement, ou dégradation ?) et les exclusions (maintenances planifiées annoncées, force majeure).</p>

<h3>Le calcul des « neuf »</h3>
<p>Prenons un mois de 30 jours : 30 × 24 × 60 = <strong>43 200 minutes</strong>. Une année de 365 jours compte 365 × 24 × 60 = <strong>525 600 minutes</strong>. Un engagement de 99,9 % autorise donc 0,1 % d'indisponibilité :</p>
<ul>
  <li>par mois : 43 200 × 0,001 = <strong>43,2 minutes</strong>, soit 43 min 12 s ;</li>
  <li>par an : 525 600 × 0,001 = <strong>525,6 minutes</strong>, soit 8 h 45 min 36 s (8,76 heures).</li>
</ul>
<table>
  <thead><tr><th>Disponibilité</th><th>Indisponibilité autorisée par mois (30 jours)</th><th>Indisponibilité autorisée par an (365 jours)</th></tr></thead>
  <tbody>
    <tr><td>99 % (« deux neuf »)</td><td>432 min = 7 h 12 min</td><td>87,6 h = 3 j 15 h 36 min</td></tr>
    <tr><td>99,5 %</td><td>216 min = 3 h 36 min</td><td>43,8 h = 1 j 19 h 48 min</td></tr>
    <tr><td>99,9 % (« trois neuf »)</td><td>43,2 min = 43 min 12 s</td><td>525,6 min = 8 h 45 min 36 s</td></tr>
    <tr><td>99,95 %</td><td>21,6 min = 21 min 36 s</td><td>262,8 min = 4 h 22 min 48 s</td></tr>
    <tr><td>99,99 % (« quatre neuf »)</td><td>4,32 min ≈ 4 min 19 s</td><td>52,56 min ≈ 52 min 34 s</td></tr>
    <tr><td>99,999 % (« cinq neuf »)</td><td>0,432 min ≈ 26 s</td><td>5,256 min ≈ 5 min 15 s</td></tr>
  </tbody>
</table>
<p>Attention à la période de référence : sur un mois de 31 jours, 99,9 % autorisent 44,64 minutes ; sur un mois de 28 jours, 40,32 minutes. Les contrats précisent souvent « mois calendaire ». À l'inverse, une panne de 2 heures sur un mois de 30 jours donne une disponibilité de (43 200 − 120) / 43 200 = 99,72 % (valeur arrondie) : l'objectif de 99,9 % est manqué.</p>
<div class="callout warn"><strong>Piège fréquent</strong><p>La disponibilité d'une chaîne de composants indispensables est le <strong>produit</strong> de leurs disponibilités. Si l'application de planification dépend du serveur (99,9 %), de la base de données (99,9 %) et de la liaison inter-sites vue de Grenoble (99,5 %), la disponibilité ressentie à Grenoble est au mieux 0,999 × 0,999 × 0,995 ≈ 0,993, soit environ 99,3 %. Promettre 99,9 % aux utilisateurs de l'agence serait donc irréaliste sans redondance de la liaison.</p></div>
<p>Chaque « neuf » supplémentaire coûte cher : redondance du matériel, des liens et de l'alimentation, astreinte, procédures. Pour une PME comme Transports Durand, viser 99,5 % à 99,9 % sur les services essentiels, en heures ouvrées, est déjà ambitieux. Dans un SLA, on distingue d'ailleurs souvent la plage de service (par exemple du lundi au samedi, de 6 h à 20 h) : les indisponibilités hors de cette plage ne comptent pas.</p>

<div class="callout cas"><strong>Cas réel</strong><p>Une société de négoce reproche à son opérateur des coupures fréquentes de son lien internet. L'opérateur répond que le SLA de 99,9 % mensuel est respecté. Faute de mesures, le responsable informatique ne peut rien opposer. Il installe alors une sonde qui interroge toutes les minutes la passerelle de l'opérateur et une adresse externe, et conserve l'historique. Trois mois plus tard, il présente un rapport : en octobre, 97 minutes d'indisponibilité cumulées, soit environ 99,78 % sur un mois de 31 jours (44 640 minutes). L'opérateur, qui n'avait compté que les coupures signalées par ticket, accorde la pénalité contractuelle et remplace l'équipement de terminaison défectueux. La leçon : un SLA ne vaut que si vous mesurez vous-même.</p></div>

<h2>4. Les indicateurs essentiels</h2>
<p>Superviser « tout » est impossible et inutile. Il faut choisir, pour chaque type d'élément, les indicateurs qui révèlent une panne ou une dégradation imminente.</p>
<h3>Les serveurs</h3>
<table>
  <thead><tr><th>Indicateur</th><th>Ce qu'il révèle</th><th>Commentaire</th></tr></thead>
  <tbody>
    <tr><td>Disponibilité (réponse au ping, agent joignable)</td><td>Machine arrêtée, réseau coupé</td><td>Le minimum vital ; insuffisant seul</td></tr>
    <tr><td>Utilisation du processeur (CPU)</td><td>Surcharge, processus emballé</td><td>Un pic de quelques minutes est normal ; une charge à 100 % pendant 15 minutes ne l'est pas</td></tr>
    <tr><td>Charge système (<em>load average</em>, Linux) ou file d'attente du processeur (Windows)</td><td>Tâches en attente de ressources</td><td>À rapporter au nombre de cœurs</td></tr>
    <tr><td>Mémoire disponible et utilisation du fichier d'échange (swap)</td><td>Manque de mémoire vive</td><td>Une mémoire « utilisée » à 90 % sous Linux est souvent du cache : surveillez la mémoire <em>disponible</em></td></tr>
    <tr><td>Espace disque (%) et inodes (Linux)</td><td>Saturation imminente</td><td>Cause numéro un des pannes évitables</td></tr>
    <tr><td>Latence et erreurs des disques, état SMART, état du RAID</td><td>Disque défaillant</td><td>Un RAID dégradé fonctionne encore mais n'est plus protégé (voir m01-c05)</td></tr>
    <tr><td>État des services</td><td>Service arrêté (DNS, DHCP, serveur web, base de données)</td><td>Superviser le processus et, mieux, la réponse fonctionnelle</td></tr>
    <tr><td>Temps écoulé depuis le démarrage (<em>uptime</em>)</td><td>Redémarrage inattendu</td><td>Une valeur qui revient à zéro signale un redémarrage</td></tr>
    <tr><td>Synchronisation horaire (écart NTP)</td><td>Horloge qui dérive</td><td>Indispensable à Kerberos et à la corrélation des journaux (voir m09-c06)</td></tr>
  </tbody>
</table>
<h3>Le réseau</h3>
<ul>
  <li><strong>L'état des interfaces</strong> (<em>up</em> ou <em>down</em>), en particulier les liens montants (<em>uplinks</em>) entre commutateurs, la liaison inter-sites et l'accès internet.</li>
  <li><strong>Le débit</strong> (en bit/s, entrant et sortant) et le <strong>taux d'utilisation</strong> d'un lien par rapport à sa capacité : un lien saturé fait perdre des paquets.</li>
  <li><strong>Les erreurs et rejets</strong> (<em>errors</em>, <em>discards</em>) : des erreurs CRC en hausse trahissent un câble ou un connecteur défectueux, ou un problème de négociation de vitesse et de duplex (voir m07-c02).</li>
  <li><strong>La latence</strong> (temps d'aller-retour, en millisecondes), la <strong>gigue</strong> (variation de la latence, cruciale pour la téléphonie sur IP du VLAN 30) et la <strong>perte de paquets</strong> (en %).</li>
  <li><strong>L'état des équipements</strong> : processeur et mémoire du routeur, température, état des alimentations et des ventilateurs, et les sessions VPN ou de routage établies.</li>
</ul>
<h3>Les applications et services</h3>
<ul>
  <li><strong>La disponibilité fonctionnelle</strong> : la page de connexion de l'application répond-elle avec le code HTTP 200 et le bon contenu ? Un processus présent en mémoire ne garantit pas que le service fonctionne.</li>
  <li><strong>Le temps de réponse</strong> : c'est ce que ressent l'utilisateur. Une application qui répond en 8 secondes au lieu d'une est « en panne » de son point de vue.</li>
  <li><strong>Les certificats</strong> : nombre de jours avant expiration des certificats TLS des sites web, de la messagerie et du VPN (voir m13-c04).</li>
  <li><strong>Les sauvegardes</strong> : réussite de la dernière sauvegarde, date de la dernière sauvegarde réussie et volume sauvegardé. Une sauvegarde qui échoue en silence est l'un des pires scénarios (voir m12-c01).</li>
  <li><strong>Les éléments métier</strong> : nombre de messages en file d'attente sur le serveur de messagerie, nombre de licences consommées, nombre de travaux bloqués dans une file d'impression.</li>
</ul>
<div class="callout tip"><strong>Astuce de pro</strong><p>Supervisez toujours au moins un indicateur « vu de l'utilisateur » par service important : une transaction réelle (ouvrir la page de connexion, résoudre un nom DNS, déposer un fichier) exécutée depuis le réseau des utilisateurs. Tous les voyants techniques peuvent être au vert alors que le service est inutilisable, par exemple à cause d'une règle de pare-feu modifiée.</p></div>

<h2>5. Seuils d'avertissement et seuils critiques</h2>
<h3>Deux niveaux, deux réactions</h3>
<p>Un indicateur numérique est comparé à deux seuils :</p>
<ul>
  <li>le <strong>seuil d'avertissement</strong> (<em>warning</em>) signale une situation à traiter dans la journée ou la semaine, sans urgence. Il laisse le temps d'agir ;</li>
  <li>le <strong>seuil critique</strong> (<em>critical</em>) signale une panne ou une panne imminente qui exige une action immédiate, éventuellement hors des heures ouvrées.</li>
</ul>
<figure class="schema">
  <svg viewBox="0 0 680 250" role="img" aria-label="Courbe d'occupation d'un disque franchissant le seuil d'avertissement à 85 % puis le seuil critique à 95 %">
    <text class="s-title" x="340" y="20" text-anchor="middle">Occupation du disque D: de SRV-FIC01 (%)</text>
    <rect class="s-ok" x="60" y="140" width="580" height="80"/>
    <rect class="s-warm" x="60" y="80" width="580" height="60"/>
    <rect class="s-accent" x="60" y="40" width="580" height="40"/>
    <text class="s-small" x="55" y="44" text-anchor="end">100</text>
    <text class="s-small" x="55" y="84" text-anchor="end">95</text>
    <text class="s-small" x="55" y="144" text-anchor="end">85</text>
    <text class="s-small" x="55" y="224" text-anchor="end">70</text>
    <path class="s-line-accent" d="M60 200 L160 190 L260 175 L360 150 L420 132 L470 132 L520 110 L570 90 L600 76"/>
    <text class="s-text" x="600" y="64" text-anchor="middle">critique</text>
    <text class="s-small" x="200" y="240" text-anchor="middle">zone normale</text>
    <text class="s-small" x="350" y="112" text-anchor="middle">zone d'avertissement (85 à 95 %)</text>
    <text class="s-small" x="250" y="62" text-anchor="middle">zone critique (au-delà de 95 %)</text>
  </svg>
  <figcaption>Le seuil d'avertissement doit laisser le temps d'agir avant le seuil critique : ici, plusieurs jours séparent les deux franchissements.</figcaption>
</figure>
<h3>Régler les seuils</h3>
<p>Des seuils mal réglés rendent la supervision inutile : trop bas, ils génèrent des alertes en permanence et plus personne ne les lit ; trop hauts, ils préviennent quand il est trop tard. Quelques principes :</p>
<ul>
  <li><strong>Partir de valeurs raisonnables, puis ajuster</strong> avec l'historique. Des valeurs de départ courantes : disque à 85 % (avertissement) et 95 % (critique), processeur à 85 % et 95 % pendant 15 minutes, perte de paquets à 5 % et 20 %, certificat à 30 jours et 7 jours de l'expiration.</li>
  <li><strong>Exiger une persistance</strong> : on ne déclenche pas sur une mesure isolée mais sur une condition qui dure (« moyenne sur 10 minutes », « trois mesures consécutives »). Cela élimine les fausses alertes dues aux pics normaux.</li>
  <li><strong>Raisonner en valeur absolue quand c'est pertinent</strong> : 90 % d'un disque de 8 To laissent encore 800 Go libres, alors que 90 % d'un disque système de 60 Go n'en laissent que 6. Combinez pourcentage et espace libre en gigaoctets, ou supervisez la vitesse de remplissage (« plein dans moins de 7 jours au rythme actuel »).</li>
  <li><strong>Prévoir une hystérésis</strong> : l'alerte se lève à 95 % mais ne retombe qu'en dessous de 90 %, pour éviter une alternance rapide d'alertes et de retours à la normale (on parle de <em>flapping</em>, ou battement).</li>
  <li><strong>Adapter au contexte</strong> : un serveur de calcul nocturne peut légitimement être à 100 % de processeur de 1 h à 4 h.</li>
</ul>
<p>Les outils utilisent quatre états normalisés, hérités de Nagios : <strong>OK</strong>, <strong>WARNING</strong> (avertissement), <strong>CRITICAL</strong> (critique) et <strong>UNKNOWN</strong> (inconnu : la mesure n'a pas pu être faite). Un état inconnu n'est pas un état normal : une sonde qui ne répond plus ne surveille plus rien (voir m14-c03).</p>

<h2>6. Deux méthodes pour ne rien oublier : USE et RED</h2>
<h3>La méthode USE, pour les ressources</h3>
<p>Proposée par l'ingénieur Brendan Gregg, la méthode <strong>USE</strong> s'applique à chaque <em>ressource</em> matérielle ou logicielle (processeur, mémoire, disque, interface réseau). Pour chacune, on mesure :</p>
<ul>
  <li><strong>U</strong>tilisation (<em>Utilization</em>) : le pourcentage de temps ou de capacité où la ressource est occupée ;</li>
  <li><strong>S</strong>aturation : le travail en attente que la ressource ne peut pas absorber (file d'attente du processeur, utilisation du swap, file d'attente du disque, paquets mis en file sur une interface) ;</li>
  <li><strong>E</strong>rreurs (<em>Errors</em>) : le nombre d'erreurs (erreurs CRC d'une interface, erreurs de lecture d'un disque).</li>
</ul>
<h3>La méthode RED, pour les services</h3>
<p>La méthode <strong>RED</strong>, popularisée par Tom Wilkie, s'applique aux <em>services</em> qui reçoivent des requêtes (site web, API, serveur DNS) :</p>
<ul>
  <li><strong>R</strong>ate (débit) : le nombre de requêtes par seconde ;</li>
  <li><strong>E</strong>rrors (erreurs) : le nombre ou le pourcentage de requêtes en échec (codes HTTP 5xx, réponses DNS SERVFAIL) ;</li>
  <li><strong>D</strong>uration (durée) : le temps de traitement des requêtes, idéalement en percentiles (le 95<sup>e</sup> percentile indique le temps sous lequel répondent 95 % des requêtes, ce que la moyenne masque).</li>
</ul>
<table>
  <thead><tr><th>Élément de Transports Durand</th><th>Méthode</th><th>Indicateurs retenus</th></tr></thead>
  <tbody>
    <tr><td>Liaison inter-sites RT-SIE-01 ↔ RT-GRE-01</td><td>USE</td><td>U : débit / capacité ; S : rejets en sortie (<em>output drops</em>) ; E : erreurs d'interface</td></tr>
    <tr><td>Disque des données de SRV-FIC01</td><td>USE</td><td>U : % occupé et % d'activité ; S : file d'attente du disque ; E : erreurs SMART et événements de disque</td></tr>
    <tr><td>Intranet sur SRV-LNX01</td><td>RED</td><td>R : requêtes/s ; E : % de réponses 5xx ; D : temps de réponse au 95<sup>e</sup> percentile</td></tr>
    <tr><td>Service DNS de SRV-DC01</td><td>RED</td><td>R : requêtes/s ; E : échecs de résolution ; D : temps de résolution d'un nom interne</td></tr>
  </tbody>
</table>
<p>Google, dans son ouvrage sur l'ingénierie de la fiabilité (SRE), propose une variante proche appelée les <strong>quatre signaux d'or</strong> : latence, trafic, erreurs et saturation. Retenez l'idée commune : pour chaque élément, mesurez <em>combien il travaille</em>, <em>s'il est débordé</em> et <em>s'il se trompe</em>.</p>

<h2>7. Comment les mesures sont collectées</h2>
<h3>Supervision active et passive</h3>
<p>En <strong>supervision active</strong> (sondage, ou <em>polling</em>), le serveur de supervision interroge régulièrement les éléments : un ping toutes les minutes, une requête SNMP toutes les cinq minutes, une requête HTTP sur l'intranet. Il maîtrise le rythme et détecte l'absence de réponse. Son défaut : entre deux interrogations, rien n'est vu, et interroger des milliers d'indicateurs charge le serveur et le réseau.</p>
<p>En <strong>supervision passive</strong>, ce sont les éléments qui envoient spontanément l'information au serveur : une interruption SNMP (<em>trap</em>) quand une interface tombe, un message syslog quand un utilisateur échoue à se connecter, un résultat envoyé par un script de sauvegarde. L'information arrive immédiatement, mais le silence est ambigu : pas de message signifie-t-il que tout va bien, ou que l'émetteur est mort ? C'est pourquoi on complète toujours la supervision passive par un contrôle de fraîcheur (<em>freshness</em>) : « si je n'ai reçu aucun résultat de sauvegarde depuis 26 heures, c'est une alerte ».</p>
<figure class="schema">
  <svg viewBox="0 0 680 250" role="img" aria-label="Supervision active : le serveur interroge les équipements ; supervision passive : les équipements envoient traps et journaux">
    <rect class="s-accent" x="250" y="95" width="180" height="60" rx="10"/>
    <text class="s-title" x="340" y="121" text-anchor="middle">SRV-SUP01</text>
    <text class="s-small" x="340" y="141" text-anchor="middle">10.10.10.40</text>
    <rect class="s-box" x="20" y="30" width="170" height="50" rx="8"/>
    <text class="s-text" x="105" y="60" text-anchor="middle">SW-SIE-01</text>
    <rect class="s-box" x="20" y="170" width="170" height="50" rx="8"/>
    <text class="s-text" x="105" y="200" text-anchor="middle">SRV-DC01</text>
    <rect class="s-ok" x="490" y="30" width="170" height="50" rx="8"/>
    <text class="s-text" x="575" y="60" text-anchor="middle">RT-SIE-01</text>
    <rect class="s-ok" x="490" y="170" width="170" height="50" rx="8"/>
    <text class="s-text" x="575" y="200" text-anchor="middle">SRV-SAV01</text>
    <path class="s-line-accent" d="M250 110 L190 60 M250 140 L190 195"/>
    <path class="s-line" d="M490 60 L430 110 M490 195 L430 140"/>
    <text class="s-small" x="160" y="100" text-anchor="middle">interrogation</text>
    <text class="s-small" x="160" y="160" text-anchor="middle">puis réponse</text>
    <text class="s-small" x="520" y="100" text-anchor="middle">trap SNMP</text>
    <text class="s-small" x="520" y="160" text-anchor="middle">résultat envoyé</text>
    <text class="s-text" x="105" y="243" text-anchor="middle">Active (sondage)</text>
    <text class="s-text" x="575" y="243" text-anchor="middle">Passive (émission)</text>
  </svg>
  <figcaption>À gauche, le serveur de supervision prend l'initiative ; à droite, l'élément supervisé envoie l'information de lui-même. Les deux modes se complètent.</figcaption>
</figure>
<h3>Avec agent ou sans agent</h3>
<p>Un <strong>agent</strong> est un petit logiciel installé sur la machine supervisée (agent Zabbix, agent Centreon ou NSClient++ sous Windows, <em>node_exporter</em> de Prometheus). Il accède à tout ce que voit le système : disques, processus, services, journaux locaux, compteurs de performance. La supervision <strong>sans agent</strong> (<em>agentless</em>) s'appuie sur des protocoles déjà présents : ICMP (ping), SNMP, requêtes HTTP, connexions SSH ou WinRM, interrogation WMI.</p>
<table>
  <thead><tr><th>Critère</th><th>Avec agent</th><th>Sans agent</th></tr></thead>
  <tbody>
    <tr><td>Richesse des informations</td><td>Très grande (processus, journaux, scripts personnalisés)</td><td>Limitée à ce qu'expose le protocole</td></tr>
    <tr><td>Déploiement</td><td>Installation et mise à jour sur chaque machine (par GPO, script ou outil de déploiement)</td><td>Rien à installer, mais des protocoles à activer et sécuriser</td></tr>
    <tr><td>Cas d'usage</td><td>Serveurs Windows et Linux</td><td>Commutateurs, routeurs, pare-feu, imprimantes, onduleurs, appliances sur lesquels on ne peut rien installer</td></tr>
    <tr><td>Sécurité</td><td>Un logiciel de plus, à maintenir à jour ; communications à chiffrer</td><td>Des identifiants (communauté SNMP, compte SSH ou WMI) à protéger</td></tr>
  </tbody>
</table>
<p>En pratique, une PME combine les deux : agent sur les serveurs, SNMP sur les équipements réseau, requêtes HTTP et contrôles de certificats pour les services exposés. Retenez aussi que le serveur de supervision est un point sensible : il a accès à toute l'infrastructure. Il doit être durci, mis à jour et placé dans un réseau d'administration protégé (voir m13-c02).</p>

<div class="callout cas"><strong>Cas réel</strong><p>Dans une clinique, un serveur de messagerie est supervisé uniquement par ping et par la présence du processus du service. Pendant trois jours, aucune alerte, alors que plus aucun courriel externe n'est envoyé : le certificat utilisé pour les échanges chiffrés avec les autres serveurs a expiré, et les messages s'accumulent dans la file d'attente. Le service informatique ajoute deux indicateurs : le nombre de messages en file d'attente (avertissement au-delà de 50, critique au-delà de 200) et les jours restants avant expiration des certificats (avertissement à 30 jours, critique à 7 jours). La leçon : superviser qu'un service <em>tourne</em> ne suffit pas, il faut superviser qu'il <em>rend le service</em>.</p></div>

<h2>8. Que superviser en priorité chez Transports Durand ?</h2>
<p>Le service informatique de Transports Durand dispose d'un serveur de supervision, SRV-SUP01 (10.10.10.40, VLAN 10 SERVEURS). Ses moyens sont limités : un technicien et demi, pas d'astreinte formalisée. La démarche consiste à partir des <strong>services métier</strong> et non des machines : qu'est-ce qui, s'il s'arrête, empêche l'entreprise de travailler ?</p>
<ol>
  <li><strong>Le réseau qui porte tout</strong> : le routeur RT-SIE-01, l'accès internet (adresse publique 203.0.113.10), le pare-feu FW-SIE-01, la liaison inter-sites (10.255.0.0/30) et RT-GRE-01, les liens montants des commutateurs SW-SIE-01 à SW-SIE-03. Sans eux, plus rien ne fonctionne, ni au siège ni à l'agence.</li>
  <li><strong>L'identité et la résolution de noms</strong> : SRV-DC01 et SRV-DC02 (services AD DS, DNS, réplication, synchronisation horaire). Une panne DNS ressemble pour l'utilisateur à une panne générale (voir m10-c07).</li>
  <li><strong>Les données</strong> : SRV-FIC01 (espace disque, état du RAID, partages accessibles) et SRV-SAV01 (réussite et fraîcheur des sauvegardes, espace sur le dépôt).</li>
  <li><strong>Les applications métier</strong> : l'application web de suivi des tournées sur SRV-LNX01 et l'application de planification des tournées (TMS, hébergée sur sa propre VM) (réponse HTTP et temps de réponse mesurés depuis le VLAN utilisateurs et depuis l'agence), les certificats TLS du domaine <code>durand-transports.example</code>.</li>
  <li><strong>L'hyperviseur</strong> SRV-HV01 : espace des banques de stockage, mémoire, état des machines virtuelles. Une seule panne y touche plusieurs serveurs.</li>
  <li><strong>L'environnement</strong> : onduleur (autonomie, passage sur batterie), température de la salle serveur.</li>
  <li><strong>En dernier</strong> : les imprimantes (niveau de toner), les bornes Wi-Fi invités, les postes de travail (surveillés plutôt par l'outil de gestion de parc que par la supervision).</li>
</ol>
<div class="callout tip"><strong>Astuce de pro</strong><p>Pour chaque élément de la liste, écrivez une fiche courte : qui est prévenu, par quel canal, dans quel délai, et quelle est la première action. Une alerte sans procédure associée réveille quelqu'un qui ne sait pas quoi faire. Cette réflexion est développée au chapitre m14-c04.</p></div>
<p>Enfin, n'oubliez pas de superviser la supervision : si SRV-SUP01 tombe, plus aucune alerte ne part et le silence passe pour une bonne nouvelle. Une solution simple consiste à faire surveiller SRV-SUP01 par un second outil léger (un service externe de vérification de disponibilité, ou une instance Uptime Kuma sur une autre machine), ou à programmer un message quotidien « je suis vivant » dont l'absence alerte le technicien.</p>

<h2>Conclusion</h2>
<p>Superviser, c'est décider à l'avance de ce qui compte, le mesurer en continu et être prévenu au bon moment, par le bon canal. Retenez la distinction entre supervision (états et alertes), métrologie (historique des mesures), journalisation (événements) et observabilité (compréhension fine) ; le calcul des indisponibilités autorisées par un SLA ; les indicateurs clés par type d'élément ; la nécessité de seuils à deux niveaux avec persistance ; et les méthodes USE et RED pour ne rien oublier. Le chapitre suivant (m14-c02) présente les deux protocoles historiques qui transportent mesures et événements dans tous les réseaux d'entreprise : SNMP et syslog.</p>
`,
  resume: [
    "La supervision répond à « est-ce que ça marche ? », la métrologie conserve l'historique des mesures, la journalisation enregistre les événements, l'observabilité vise à comprendre pourquoi.",
    "La supervision réduit d'abord le temps de détection (MTTD), puis le temps de rétablissement (MTTR) grâce à l'historique.",
    "Disponibilité = (temps total - indisponibilité) / temps total ; 99,9 % autorisent 43,2 minutes par mois de 30 jours et 8 h 45 min 36 s par an.",
    "La disponibilité d'une chaîne de composants indispensables est le produit de leurs disponibilités.",
    "Serveurs : processeur, mémoire disponible, disque, services, RAID, heure. Réseau : état des interfaces, débit, erreurs, latence, gigue, perte. Applications : réponse fonctionnelle, temps de réponse, certificats, sauvegardes.",
    "Chaque indicateur a un seuil d'avertissement (agir sans urgence) et un seuil critique (agir tout de suite), avec une durée de persistance et une hystérésis contre le battement.",
    "Les états normalisés sont OK, WARNING, CRITICAL et UNKNOWN ; un état inconnu doit lui aussi être traité.",
    "USE (utilisation, saturation, erreurs) s'applique aux ressources ; RED (débit, erreurs, durée) aux services.",
    "La supervision active interroge, la passive reçoit (traps, journaux, résultats) et doit être complétée par un contrôle de fraîcheur.",
    "Agent sur les serveurs, SNMP et requêtes sans agent sur les équipements réseau ; le serveur de supervision est un point sensible à durcir.",
    "On priorise à partir des services métier : réseau et liaisons, AD et DNS, données et sauvegardes, applications, hyperviseur, environnement, puis le reste ; et l'on supervise la supervision."
  ],
  glossaire: [
    { terme: "Supervision", definition: "Contrôle continu de l'état des éléments d'un système d'information et déclenchement d'alertes quand un seuil est franchi." },
    { terme: "Métrologie", definition: "Collecte et conservation de mesures numériques horodatées pour suivre les tendances et planifier les capacités." },
    { terme: "Journalisation", definition: "Enregistrement horodaté des événements produits par les systèmes, les équipements et les applications." },
    { terme: "Observabilité", definition: "Capacité à comprendre l'état interne d'un système à partir de ses métriques, journaux et traces corrélés." },
    { terme: "SLA", definition: "Service Level Agreement : accord contractuel de niveau de service, qui fixe par exemple une disponibilité minimale et des pénalités." },
    { terme: "SLO / SLI", definition: "Objectif interne de niveau de service (SLO) et indicateur mesuré pour le vérifier (SLI)." },
    { terme: "MTTD", definition: "Mean Time To Detect : temps moyen entre l'apparition d'un problème et sa détection." },
    { terme: "MTTR", definition: "Mean Time To Repair ou To Restore : temps moyen de rétablissement d'un service après une panne." },
    { terme: "Seuil d'avertissement", definition: "Valeur au-delà de laquelle une situation doit être traitée sans urgence (état WARNING)." },
    { terme: "Seuil critique", definition: "Valeur au-delà de laquelle une action immédiate est nécessaire (état CRITICAL)." },
    { terme: "Hystérésis", definition: "Écart entre le seuil de déclenchement d'une alerte et le seuil de retour à la normale, qui évite les alternances rapides." },
    { terme: "Flapping (battement)", definition: "Alternance rapide d'un indicateur entre deux états, qui génère une rafale d'alertes et de retours à la normale." },
    { terme: "Méthode USE", definition: "Méthode d'analyse des ressources : utilisation, saturation, erreurs." },
    { terme: "Méthode RED", definition: "Méthode d'analyse des services : débit de requêtes, erreurs, durée de traitement." },
    { terme: "Polling (sondage)", definition: "Supervision active : le serveur interroge périodiquement les éléments supervisés." },
    { terme: "Agent", definition: "Logiciel installé sur une machine supervisée qui collecte des mesures locales et les transmet au serveur de supervision." },
    { terme: "Contrôle de fraîcheur", definition: "Vérification qu'un résultat attendu (passif) est bien arrivé dans un délai donné ; son absence déclenche une alerte." }
  ],
  videos: [
    { type: "recherche", titre: "supervision informatique c'est quoi explication", detail: "Une introduction aux principes de la supervision et à l'intérêt d'anticiper les pannes." },
    { type: "recherche", titre: "calcul disponibilité SLA 99,9 % explication", detail: "Comprendre les « neuf » de disponibilité et leur traduction en minutes d'indisponibilité." },
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels francophones sur la supervision (Zabbix, Centreon) et la journalisation, utiles pour tout le module m14." },
    { type: "recherche", titre: "méthode USE RED monitoring métriques", detail: "Présentations des méthodes USE et RED et des quatre signaux d'or ; les meilleures ressources sont parfois en anglais." },
    { type: "chaine", titre: "Xavki", detail: "Nombreuses vidéos francophones sur la supervision et la métrologie (Prometheus, Grafana) et sur l'administration Linux." }
  ]
});

COURSE.registerChapter({
  id: "m14-c04",
  objectifs: [
    "Concevoir une politique d'alerte : gravité, destinataire, canal, délai et première action pour chaque type de problème",
    "Configurer une escalade avec acquittement et des périodes de maintenance dans un outil de supervision",
    "Reconnaître les symptômes de la fatigue d'alerte et appliquer les mesures qui la réduisent",
    "Construire des tableaux de bord adaptés à trois publics : exploitation, technicien, direction",
    "Sécuriser et organiser la centralisation des journaux : transport TLS, tri, durée de conservation, intégrité",
    "Configurer un abonnement de transfert d'événements Windows ciblé et lister les événements de sécurité à surveiller",
    "Comparer Graylog, la pile Elastic (ELK) et Wazuh, et situer la notion de SIEM"
  ],
  prerequis: [
    "Chapitre m14-c01 : seuils, persistance, fraîcheur, priorisation",
    "Chapitre m14-c02 : syslog, rsyslog, journaux Windows et WEF",
    "Chapitre m14-c03 : Zabbix (déclencheurs, gravités, dépendances)",
    "Chapitre m10-c05 : stratégies de groupe"
  ],
  cours: `
<h2>Introduction : de la détection à l'action</h2>
<p>Au chapitre m14-c03, Zabbix détecte un problème : un disque dépasse 90 %, une sauvegarde n'a pas tourné, un routeur ne répond plus. Rien n'est encore réglé. Il faut que <strong>la bonne personne</strong> soit prévenue, <strong>par le bon canal</strong>, <strong>dans le bon délai</strong>, et qu'elle sache quoi faire. Il faut aussi que les alertes restent rares et fiables, sinon plus personne ne les lit. Enfin, quand un incident survient, il faut pouvoir remonter le fil des événements sur toutes les machines à la fois : c'est le rôle de la centralisation des journaux.</p>
<p>Ce chapitre clôt le module m14. Il traite successivement la conception des alertes et de l'escalade, la fatigue d'alerte, les tableaux de bord, puis la centralisation des journaux au-delà de la configuration de base vue en m14-c02 : chiffrement, tri, conservation, journaux Windows, événements de sécurité, et plateformes d'analyse.</p>

<h2>1. Concevoir les alertes</h2>
<h3>Une alerte est une demande d'action</h3>
<p>Une règle simple guide toute la conception : <strong>une alerte doit exiger une action humaine</strong>. Si personne n'a rien à faire en la recevant, ce n'est pas une alerte mais une information, qui a sa place sur un tableau de bord ou dans un rapport. « Le processeur de SRV-FIC01 a atteint 80 % pendant deux minutes » n'appelle aucune action ; « le disque des journaux de la base du TMS sera plein dans six heures » en appelle une, précise et urgente.</p>
<p>On classe donc chaque problème selon deux axes : l'<strong>urgence</strong> (faut-il agir dans l'heure, dans la journée, dans la semaine ?) et l'<strong>impact</strong> (un service métier est-il touché, ou une redondance seulement ?). La gravité du déclencheur (voir m14-c03) traduit ce classement, et c'est elle qui détermine le traitement.</p>
<table>
  <thead><tr><th>Gravité Zabbix</th><th>Exemples chez Transports Durand</th><th>Destinataire</th><th>Canal</th><th>Délai de prise en charge</th></tr></thead>
  <tbody>
    <tr><td>Information</td><td>Redémarrage planifié terminé</td><td>Aucun</td><td>Tableau de bord seulement</td><td>Aucun</td></tr>
    <tr><td>Avertissement</td><td>Disque à 85 %, certificat à 30 jours de l'expiration</td><td>Support informatique</td><td>Ticket créé automatiquement</td><td>Dans la journée ouvrée</td></tr>
    <tr><td>Moyen</td><td>Sauvegarde en échec, un DC sur deux indisponible, RAID dégradé</td><td>Support informatique</td><td>Courriel et ticket</td><td>2 heures ouvrées</td></tr>
    <tr><td>Haut</td><td>SRV-FIC01 injoignable, liaison avec Grenoble coupée</td><td>Technicien de permanence</td><td>SMS ou notification mobile, puis escalade</td><td>30 minutes, y compris hors heures ouvrées selon l'astreinte</td></tr>
    <tr><td>Désastre</td><td>TMS arrêté, accès Internet du siège coupé</td><td>Permanence et responsable informatique</td><td>Appel téléphonique ou SMS, escalade rapide</td><td>15 minutes</td></tr>
  </tbody>
</table>
<h3>La fiche d'alerte</h3>
<p>Le chapitre m14-c01 recommandait d'écrire une fiche courte pour chaque élément important. Chaque déclencheur qui envoie une notification renvoie vers sa fiche, par exemple au moyen du champ « URL » ou de la description du déclencheur dans Zabbix. La personne réveillée à 3 h du matin n'a pas à réfléchir à la démarche : elle la lit.</p>
<pre class="schema">
FICHE D'ALERTE  SUP-012                                         révisée le 14/11/2026
Déclencheur   : Sauvegarde rsnapshot en échec ou absente depuis 26 h (SRV-SAV01)
Gravité       : Moyen
Destinataire  : support informatique (courriel + ticket), escalade adm.dupont à 2 h
Impact        : RPO de SRV-LNX01 dépassé si non corrigé avant la nuit suivante
Vérifier      : 1. dernière valeur reçue (code de rsnapshot : 1 = erreur, 2 = avertissement)
                2. journal /var/log/rsnapshot.log sur SRV-SAV01 (code rsync 23 = fichier illisible)
                3. connexion SSH de SRV-SAV01 vers 10.10.10.30 (clé, empreinte)
                4. espace libre sur /srv/sauvegardes
Corriger      : relancer « rsnapshot quotidien » après correction ; vérifier l'envoi
                de la valeur 0 dans Zabbix
Escalader si  : dépôt plein ou disque en erreur → responsable informatique
Références    : m12-c03 (script et rsnapshot), politique de sauvegarde § 7
</pre>
<h3>Les canaux de notification</h3>
<ul>
  <li><strong>Le courriel</strong> : universel et gratuit, mais lu avec retard ; il convient aux avertissements. Prévoyez un expéditeur dédié et une adresse de groupe (par exemple <code>supervision@durand-transports.example</code>) plutôt que des adresses individuelles.</li>
  <li><strong>Le ticket</strong> : l'outil de supervision crée automatiquement une demande dans l'outil de gestion des tickets (voir m15-c04). Le problème est ainsi tracé, attribué et clos comme les autres incidents.</li>
  <li><strong>Le SMS ou la notification mobile</strong> : pour les urgences. Attention : si l'envoi passe par Internet et que l'accès Internet est en panne, l'alerte ne part pas. Un modem GSM relié à <code>SRV-SUP01</code> ou un second chemin sont la seule garantie pour les alertes les plus graves.</li>
  <li><strong>La messagerie d'équipe</strong> (Microsoft Teams, Slack, Mattermost) par crochet web (<em>webhook</em>) : pratique pour le suivi en journée, insuffisante seule pour une urgence nocturne.</li>
  <li><strong>L'appel téléphonique automatisé</strong> : réservé aux équipes qui ont une astreinte formalisée.</li>
</ul>
<p>Dans Zabbix, chaque canal est un <strong>type de média</strong> (courriel, SMS, script, ou l'un des nombreux crochets web fournis pour Teams, Slack, GLPI ou d'autres outils), et chaque utilisateur déclare ses médias avec les gravités et les horaires pour lesquels il veut être prévenu.</p>

<h2>2. L'escalade, l'acquittement et la maintenance</h2>
<h3>Escalader quand personne ne réagit</h3>
<p>Une alerte envoyée n'est pas une alerte traitée : le destinataire peut être en réunion, en congé ou endormi. L'<strong>escalade</strong> prévoit d'élargir la diffusion si personne ne prend le problème en charge dans un délai donné. Dans Zabbix, une <strong>action</strong> de déclencheur décrit les conditions (par exemple : gravité au moins Haut, groupe d'hôtes « Serveurs Windows ») et une suite d'<strong>opérations</strong> numérotées en étapes, séparées par une durée.</p>
<figure class="schema">
  <svg viewBox="0 0 680 270" role="img" aria-label="Escalade d'une alerte de gravité Haut : notification à la permanence, puis au responsable informatique après 30 minutes sans acquittement, puis à la direction après 2 heures">
    <text class="s-title" x="340" y="22" text-anchor="middle">Escalade d'un problème de gravité Haut</text>
    <path class="s-line" d="M40 130 H640"/>
    <circle class="s-warm" cx="60" cy="130" r="10"/>
    <text class="s-small" x="60" y="110" text-anchor="middle">0 min</text>
    <circle class="s-accent" cx="280" cy="130" r="10"/>
    <text class="s-small" x="280" y="110" text-anchor="middle">30 min</text>
    <circle class="s-accent" cx="560" cy="130" r="10"/>
    <text class="s-small" x="560" y="110" text-anchor="middle">2 h</text>
    <rect class="s-box" x="20" y="155" width="200" height="60" rx="8"/>
    <text class="s-text" x="120" y="180" text-anchor="middle">Étape 1</text>
    <text class="s-small" x="120" y="200" text-anchor="middle">permanence : SMS + ticket</text>
    <rect class="s-box" x="240" y="155" width="200" height="60" rx="8"/>
    <text class="s-text" x="340" y="180" text-anchor="middle">Étape 2 (si non acquitté)</text>
    <text class="s-small" x="340" y="200" text-anchor="middle">adm.dupont : SMS</text>
    <rect class="s-box" x="460" y="155" width="200" height="60" rx="8"/>
    <text class="s-text" x="560" y="180" text-anchor="middle">Étape 3 (si non acquitté)</text>
    <text class="s-small" x="560" y="200" text-anchor="middle">direction : appel</text>
    <rect class="s-ok" x="120" y="45" width="440" height="40" rx="8"/>
    <text class="s-text" x="340" y="70" text-anchor="middle">Acquittement par le technicien : les étapes suivantes ne partent pas</text>
    <text class="s-small" x="340" y="250" text-anchor="middle">Au rétablissement, un message de retour à la normale est envoyé à tous ceux qui ont été prévenus.</text>
  </svg>
  <figcaption>L'escalade élargit la diffusion tant que personne n'a pris le problème en charge ; l'acquittement l'arrête.</figcaption>
</figure>
<h3>L'acquittement</h3>
<p><strong>Acquitter</strong> (<em>acknowledge</em>) un problème, c'est déclarer « je l'ai vu, je m'en occupe », avec un court message (« disque plein, purge des journaux en cours, adm.dupont »). L'acquittement arrête les étapes d'escalade conditionnées à l'absence d'acquittement, informe les collègues qui consultent le tableau de bord, et laisse une trace horodatée utile pour mesurer le délai de prise en charge. Il ne ferme pas le problème : seul le retour de la mesure sous le seuil le fait. Zabbix permet aussi de changer la gravité, d'ajouter des messages au fil de l'intervention ou de fermer manuellement un problème lorsque le déclencheur l'autorise.</p>
<h3>Les périodes de maintenance</h3>
<p>Le redémarrage mensuel de <code>SRV-FIC01</code> après les mises à jour ne doit réveiller personne. On déclare une <strong>période de maintenance</strong> (<em>maintenance period</em>) sur l'hôte ou le groupe concerné, ponctuelle ou récurrente (« le deuxième mercredi du mois de 22 h à 23 h »). Pendant cette période, les problèmes peuvent être enregistrés mais leurs notifications sont suspendues. Pensez à la fermer à l'heure prévue : une maintenance oubliée sur un hôte, c'est un hôte qui n'est plus surveillé.</p>
<div class="callout warn"><strong>Piège</strong><p>Les notifications de retour à la normale sont aussi importantes que les alertes : sans elles, la personne prévenue à 2 h ne sait pas si le problème s'est résolu tout seul. Mais un problème qui s'ouvre et se ferme toutes les deux minutes (battement, voir m14-c01) génère alors des dizaines de messages. La réponse n'est pas de supprimer les messages de rétablissement, mais de corriger le déclencheur : persistance, hystérésis, ou délai avant la première notification (une étape 1 qui ne part qu'après 5 minutes de problème continu).</p></div>

<h2>3. La fatigue d'alerte</h2>
<h3>Le phénomène</h3>
<p>La <strong>fatigue d'alerte</strong> (<em>alert fatigue</em>) est l'état d'une équipe qui reçoit tant d'alertes, dont tant d'inutiles, qu'elle cesse de les traiter avec attention. Le phénomène est bien connu dans les hôpitaux, où les alarmes des appareils de surveillance finissent par être ignorées ; il est identique en informatique. Ses symptômes sont faciles à reconnaître :</p>
<ul>
  <li>une boîte de réception avec des centaines de messages de supervision non lus, ou une règle qui les classe automatiquement dans un dossier ;</li>
  <li>des problèmes ouverts depuis des semaines sur le tableau de bord, que plus personne ne regarde ;</li>
  <li>la phrase « celle-là, on l'a toujours, ce n'est rien » ;</li>
  <li>des notifications désactivées sur des hôtes entiers « parce que ça sonnait tout le temps ».</li>
</ul>
<p>Le danger n'est pas le bruit lui-même, mais ce qu'il cache : le jour où une alerte importante arrive, elle est traitée comme les autres, c'est-à-dire pas du tout.</p>
<h3>Les remèdes</h3>
<ol>
  <li><strong>Chaque alerte est actionnable</strong> : pour chaque notification reçue, on doit pouvoir répondre à la question « qu'ai-je fait ? ». Si la réponse est « rien », la notification est supprimée ou rétrogradée en information.</li>
  <li><strong>Des seuils fondés sur l'historique</strong> et une persistance suffisante (voir m14-c01), plutôt que les valeurs par défaut des modèles appliquées sans réflexion.</li>
  <li><strong>Des dépendances</strong> pour qu'une panne produise une alerte et non cinquante (voir m14-c03).</li>
  <li><strong>Des alertes sur les symptômes vus par l'utilisateur</strong> (le TMS ne répond pas) plutôt que sur toutes les causes possibles (processeur, mémoire, disque) : les causes restent visibles sur le tableau de bord pour le diagnostic.</li>
  <li><strong>Une revue hebdomadaire</strong> : quinze minutes pour examiner les dix déclencheurs qui ont produit le plus de notifications et décider, pour chacun, de corriger la cause, d'ajuster le seuil ou de supprimer la notification. Zabbix fournit un rapport des déclencheurs les plus actifs.</li>
  <li><strong>Une règle de propreté</strong> : aucun problème ne reste ouvert sans acquittement ni ticket ; un problème qui ne sera pas corrigé est documenté et son déclencheur ajusté.</li>
</ol>
<div class="callout cas"><strong>Cas réel</strong><p>Le service informatique d'un groupement de cliniques recevait en moyenne quatre cents courriels de supervision par jour, pour trois techniciens. Une règle de messagerie les rangeait dans un dossier consulté « quand on a le temps ». Un vendredi soir, l'alerte annonçant que la batterie de l'onduleur de la salle serveur était défaillante s'est perdue dans le flot ; lors d'une coupure électrique de quelques secondes le dimanche, toute la salle s'est arrêtée brutalement, avec plusieurs heures de remise en route et une base de données à réparer. Le plan d'action a consisté à couper toutes les notifications de gravité inférieure à Moyen, à revoir les seuils des trente déclencheurs les plus bavards, à créer les dépendances manquantes et à instaurer une revue hebdomadaire. Trois mois plus tard, l'équipe recevait une quinzaine de notifications par jour, toutes traitées.</p></div>

<h2>4. Les tableaux de bord</h2>
<h3>Un tableau de bord par public</h3>
<p>Un <strong>tableau de bord</strong> (<em>dashboard</em>) rassemble sur un écran les informations utiles à un public précis. L'erreur classique est de vouloir un seul tableau de bord pour tout le monde, couvert de graphiques : il n'est utile à personne.</p>
<table>
  <thead><tr><th>Public</th><th>Question</th><th>Contenu</th><th>Rafraîchissement</th></tr></thead>
  <tbody>
    <tr><td>Exploitation (écran mural du service)</td><td>Y a-t-il un problème maintenant ?</td><td>Problèmes actifs non acquittés, état des services métier, carte du réseau des deux sites</td><td>Quelques secondes</td></tr>
    <tr><td>Technicien</td><td>Pourquoi ce serveur se comporte-t-il ainsi ?</td><td>Graphiques détaillés d'un hôte (processeur, mémoire, disques, réseau), journaux récents, historique des problèmes</td><td>À la demande</td></tr>
    <tr><td>Direction</td><td>Le service rendu est-il conforme aux engagements ?</td><td>Disponibilité mensuelle des services essentiels, nombre d'incidents, tendance de remplissage du stockage</td><td>Rapport mensuel</td></tr>
  </tbody>
</table>
<h3>Principes de conception</h3>
<ul>
  <li><strong>L'état d'abord</strong> : en haut à gauche, ce qui ne va pas. Si tout va bien, le tableau doit le dire clairement en un coup d'œil.</li>
  <li><strong>Peu d'éléments</strong> : six à dix widgets par écran. Au-delà, on ne lit plus rien.</li>
  <li><strong>Des couleurs qui ont un sens</strong> : la couleur d'alarme est réservée aux problèmes. Un graphique de trafic n'a pas à être rouge.</li>
  <li><strong>Des services plutôt que des machines</strong> : « Planification des tournées : disponible » parle à tout le monde, « SRV-LNX01 : processeur à 12 % » ne parle qu'au technicien.</li>
  <li><strong>Des tendances</strong> : une courbe de remplissage sur trois mois, avec sa projection, vaut mieux qu'une jauge instantanée pour planifier un achat de disques.</li>
</ul>
<h3>Les outils</h3>
<p>Zabbix fournit des tableaux de bord composés de widgets : liste des problèmes, disponibilité des hôtes, graphiques, valeurs d'éléments, classement des hôtes les plus chargés, cartes réseau et géographiques. Il permet aussi de modéliser des <strong>services</strong> métier (« Planification des tournées » dépend du TMS, des DC et du réseau) et de calculer leur <strong>SLA</strong> sur une période, ce qui produit directement le rapport de disponibilité attendu par la direction (le calcul des pourcentages est expliqué en m14-c01). <strong>Grafana</strong>, logiciel libre de visualisation, est souvent ajouté pour des tableaux plus élaborés : un greffon permet d'y afficher les données de Zabbix, à côté de celles de Prometheus ou d'une base de journaux.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Le rapport mensuel pour la direction tient sur une page : disponibilité de chaque service essentiel par rapport à l'objectif, incidents marquants avec leur durée et leur cause, actions engagées, et une ou deux tendances de capacité avec leur échéance (« le dépôt de sauvegarde sera plein en juin au rythme actuel »). Présenté chaque mois, ce rapport transforme la supervision, perçue comme un coût, en outil de pilotage, et prépare les arbitrages budgétaires.</p></div>

<h2>5. Centraliser les journaux : aller plus loin</h2>
<h3>Pourquoi centraliser</h3>
<p>Le chapitre m14-c02 a mis en place la réception rsyslog sur <code>SRV-SUP01</code>, un fichier par machine et par jour, et présenté le principe du transfert d'événements Windows. Rappelons pourquoi on centralise :</p>
<ul>
  <li><strong>corréler</strong> : reconstituer un incident à partir des journaux du pare-feu, du contrôleur de domaine et du serveur touché, sur une même ligne de temps (d'où l'importance de NTP) ;</li>
  <li><strong>conserver</strong> : les journaux locaux sont écrasés vite (le journal Sécurité d'un DC en quelques heures) ou perdus au redémarrage (tampon d'un routeur) ;</li>
  <li><strong>protéger</strong> : un attaquant qui prend le contrôle d'une machine efface ses traces locales ; une copie déjà partie vers un serveur distinct lui échappe ;</li>
  <li><strong>se conformer</strong> : la directive NIS 2, le RGPD et les recommandations de l'ANSSI attendent une journalisation exploitable (voir m13-c06).</li>
</ul>
<figure class="schema">
  <svg viewBox="0 0 680 300" role="img" aria-label="Architecture de centralisation des journaux de Transports Durand : équipements réseau et serveurs Linux vers rsyslog sur SRV-SUP01, serveurs Windows vers le collecteur WEF, puis plateforme d'analyse">
    <text class="s-title" x="340" y="22" text-anchor="middle">Centralisation des journaux</text>
    <rect class="s-box" x="20" y="45" width="190" height="50" rx="8"/>
    <text class="s-text" x="115" y="67" text-anchor="middle">RT, SW, FW-SIE-01</text>
    <text class="s-small" x="115" y="85" text-anchor="middle">syslog UDP 514</text>
    <rect class="s-box" x="20" y="110" width="190" height="50" rx="8"/>
    <text class="s-text" x="115" y="132" text-anchor="middle">SRV-LNX01, SRV-SAV01</text>
    <text class="s-small" x="115" y="150" text-anchor="middle">rsyslog TLS 6514</text>
    <rect class="s-box" x="20" y="200" width="190" height="50" rx="8"/>
    <text class="s-text" x="115" y="222" text-anchor="middle">SRV-DC01, SRV-DC02</text>
    <text class="s-small" x="115" y="240" text-anchor="middle">WEF (WinRM 5985)</text>
    <rect class="s-accent" x="270" y="70" width="170" height="70" rx="10"/>
    <text class="s-title" x="355" y="98" text-anchor="middle">SRV-SUP01</text>
    <text class="s-small" x="355" y="118" text-anchor="middle">rsyslog : /var/log/distant</text>
    <rect class="s-warm" x="270" y="190" width="170" height="70" rx="10"/>
    <text class="s-title" x="355" y="218" text-anchor="middle">Collecteur WEC</text>
    <text class="s-small" x="355" y="238" text-anchor="middle">ForwardedEvents</text>
    <path class="s-line" d="M210 70 L270 95 M210 135 L270 115"/>
    <path class="s-line-accent" d="M210 225 H270"/>
    <rect class="s-ok" x="500" y="120" width="160" height="90" rx="10"/>
    <text class="s-title" x="580" y="148" text-anchor="middle">Analyse</text>
    <text class="s-small" x="580" y="168" text-anchor="middle">Zabbix (alertes)</text>
    <text class="s-small" x="580" y="188" text-anchor="middle">puis Graylog ou Wazuh</text>
    <path class="s-line-accent" d="M440 105 L500 150 M440 225 L500 185"/>
    <text class="s-small" x="340" y="288" text-anchor="middle">Toutes les machines synchronisées par NTP sur SRV-DC01 et SRV-DC02 (voir m09-c06).</text>
  </svg>
  <figcaption>Les journaux convergent vers rsyslog et vers le collecteur Windows, puis vers un outil d'alerte ou d'analyse.</figcaption>
</figure>
<h3>Chiffrer le transport : syslog sur TLS</h3>
<p>Syslog en UDP ou en TCP circule en clair (voir m14-c02) : un journal d'authentification contient des noms de comptes, parfois un mot de passe tapé par erreur dans le champ de l'identifiant. Entre serveurs, on passe à <strong>syslog sur TLS</strong>, port TCP 6514. rsyslog le fait avec le pilote <code>gtls</code>, fourni sur Debian par le paquet <code>rsyslog-gnutls</code>. Il faut un certificat pour le serveur et l'autorité de certification qui l'a signé, idéalement l'autorité interne de l'entreprise (voir m13-c04). Sur <code>SRV-SUP01</code>, on modifie le fichier <code>/etc/rsyslog.d/10-reception.conf</code> de m14-c02 : le module <code>imtcp</code> ne peut être chargé qu'une fois, et ses paramètres de pilote s'appliquent à ses écoutes. La réception TCP en clair sur le port 514 est donc remplacée par une réception TLS sur le port 6514, tandis que la réception UDP 514 reste en place pour les équipements réseau :</p>
<pre><code class="lang-text"># Certificats utilisés par le pilote TLS
global(
    DefaultNetstreamDriver="gtls"
    DefaultNetstreamDriverCAFile="/etc/rsyslog.d/tls/ca-durand.pem"
    DefaultNetstreamDriverCertFile="/etc/rsyslog.d/tls/srv-sup01.pem"
    DefaultNetstreamDriverKeyFile="/etc/rsyslog.d/tls/srv-sup01.key"
)
# UDP 514 conservé pour les équipements réseau
module(load="imudp")
input(type="imudp" port="514")
# TCP : TLS uniquement, sur le port 6514 (remplace l'écoute TCP 514)
module(load="imtcp" StreamDriver.Name="gtls" StreamDriver.Mode="1" StreamDriver.Authmode="anon")
input(type="imtcp" port="6514")
# Le modèle ParMachine et la règle d'écriture de m14-c02 restent inchangés</code></pre>
<p>Côté client (<code>SRV-LNX01</code>), l'action de transfert de m14-c02 devient :</p>
<pre><code class="lang-text">global(DefaultNetstreamDriverCAFile="/etc/rsyslog.d/tls/ca-durand.pem")
*.* action(type="omfwd" target="srv-sup01.ad.durand-transports.example" port="6514" protocol="tcp"
           StreamDriver="gtls" StreamDriverMode="1"
           StreamDriverAuthMode="x509/name"
           StreamDriverPermittedPeers="srv-sup01.ad.durand-transports.example"
           queue.type="LinkedList" queue.filename="vers_sup01_tls"
           queue.saveOnShutdown="on" action.resumeRetryCount="-1")</code></pre>
<p>Le mode <code>x509/name</code> impose au client de vérifier que le certificat présenté par le serveur est signé par l'autorité indiquée <strong>et</strong> porte le nom attendu : un faux serveur ne peut pas recevoir les journaux. Côté serveur, le mode <code>anon</code> accepte tout client ; pour exiger un certificat de chaque client, on passe au mode <code>x509/name</code> avec la liste des noms autorisés, au prix d'un certificat par machine. Les équipements réseau qui ne savent pas faire de TLS continuent d'envoyer en UDP, dans le VLAN d'administration. Après chaque modification, <code>rsyslogd -N1</code> vérifie la syntaxe (voir m14-c02).</p>
<h3>Trier et filtrer</h3>
<p>Ranger les messages par machine ne suffit pas toujours. On isole par exemple les messages d'authentification de toutes les machines Linux dans un fichier commun, plus facile à surveiller, avec un filtre sur les propriétés du message :</p>
<pre><code class="lang-text"># /etc/rsyslog.d/08-tri.conf : lu avant 10-reception.conf
if $fromhost-ip != "127.0.0.1" and ($syslogfacility-text == "auth" or $syslogfacility-text == "authpriv") then {
    action(type="omfile" file="/var/log/distant/authentification.log")
}</code></pre>
<p>L'ordre des fichiers compte : rsyslog lit les fichiers de <code>/etc/rsyslog.d/</code> par ordre alphabétique, et le mot-clé <code>stop</code> de la règle générale de m14-c02 interrompt le traitement du message. Une règle placée dans un fichier lu après <code>10-reception.conf</code> ne verrait donc jamais les messages distants : c'est pourquoi le fichier de tri est numéroté 08. Sans <code>stop</code> dans la règle de tri, le message continue ensuite vers le fichier de sa machine, et se retrouve aux deux endroits.</p>
<h3>Combien de temps conserver ?</h3>
<p>La durée de conservation résulte d'un équilibre entre trois contraintes : pouvoir enquêter sur un incident découvert tardivement (les intrusions sont souvent découvertes après plusieurs semaines), respecter le RGPD (les journaux contiennent des données personnelles : identifiants, adresses IP, heures de connexion) et maîtriser l'espace disque. Les recommandations de la CNIL situent en général la conservation des journaux de connexion et de traçabilité entre six mois et un an ; l'ANSSI publie un guide de recommandations consacré à la journalisation. Chez Transports Durand, la politique retient un an, avec compression après sept jours. Sur <code>SRV-SUP01</code>, une tâche quotidienne applique cette règle aux fichiers datés produits par rsyslog :</p>
<pre><code class="lang-bash">#!/usr/bin/env bash
# /usr/local/sbin/purge-journaux.sh : compression à 7 jours, suppression à 365 jours
set -euo pipefail
RACINE=/var/log/distant
find "$RACINE" -type f -name '*.log' -mtime +7 -exec gzip -9 {} +
find "$RACINE" -type f -name '*.log.gz' -mtime +365 -delete</code></pre>
<p>La planification de ce script par un timer systemd ou par cron est décrite en m04-c05. Prévoyez aussi l'espace : 30 équipements et serveurs qui produisent en moyenne 50 Mo de journaux par jour représentent environ 1,5 Go par jour avant compression, soit plus de 500 Go par an ; la compression divise couramment ce volume par cinq à dix.</p>
<div class="callout warn"><strong>Danger : l'intégrité des journaux</strong><p>Un journal centralisé n'a de valeur pour une enquête que s'il n'a pas pu être modifié. Limitez l'accès à <code>SRV-SUP01</code> aux seuls administrateurs nominatifs, journalisez ces accès, et sauvegardez les journaux vers un stockage en ajout seul ou immuable (voir m12-c03). Un compte d'administration du domaine ne doit pas permettre de se connecter au serveur de journaux : c'est précisément le compte qu'un attaquant aura obtenu.</p></div>

<h2>6. Les journaux Windows et les événements de sécurité</h2>
<h3>Un abonnement ciblé</h3>
<p>La mise en place du collecteur (<code>wecutil qc</code>), la stratégie de groupe qui désigne le gestionnaire d'abonnements et l'ajout du compte Service réseau au groupe Lecteurs des journaux d'événements ont été présentés en m14-c02. Dans le laboratoire, <code>SRV-FIC01</code> joue le rôle de collecteur. La valeur du paramètre de GPO « Configurer le gestionnaire d'abonnements cible » s'écrit ainsi :</p>
<pre><code class="lang-text">Server=http://SRV-FIC01.ad.durand-transports.example:5985/wsman/SubscriptionManager/WEC,Refresh=60</code></pre>
<p>Le nom doit être le nom complet (FQDN) du collecteur ; <code>Refresh</code> fixe, en secondes, l'intervalle auquel les sources vérifient leurs abonnements. Les sources doivent aussi avoir le service WinRM démarré (paramètre de GPO ou <code>winrm quickconfig</code>).</p>
<p>L'abonnement, créé dans l'Observateur d'événements du collecteur (nœud Abonnements, abonnement « initié par l'ordinateur source », groupes d'ordinateurs ciblés : Contrôleurs de domaine et un groupe des serveurs membres), ne doit pas tout collecter : le journal Sécurité d'un contrôleur de domaine produit des milliers d'événements par heure. On utilise une requête XPath qui ne retient que les identifiants utiles :</p>
<pre><code class="lang-text">&lt;QueryList&gt;
  &lt;Query Id="0" Path="Security"&gt;
    &lt;Select Path="Security"&gt;*[System[(EventID=4625 or EventID=4740 or EventID=4720 or EventID=4726 or EventID=4728 or EventID=4732 or EventID=4756 or EventID=1102)]]&lt;/Select&gt;
  &lt;/Query&gt;
  &lt;Query Id="1" Path="System"&gt;
    &lt;Select Path="System"&gt;*[System[(EventID=7045)]]&lt;/Select&gt;
  &lt;/Query&gt;
&lt;/QueryList&gt;</code></pre>
<p>Sur le collecteur, on vérifie l'état des abonnements et la réception des événements :</p>
<pre><code class="lang-cmd">wecutil es
wecutil gr "Securite-DC"</code></pre>
<pre><code class="lang-powershell">Get-WinEvent -LogName ForwardedEvents -MaxEvents 20 | Select-Object TimeCreated, MachineName, Id, ProviderName
Get-WinEvent -FilterHashtable @{ LogName = 'ForwardedEvents'; Id = 4740 } -MaxEvents 10 | Select-Object TimeCreated, MachineName, Message</code></pre>
<p><code>wecutil es</code> énumère les abonnements, <code>wecutil gr</code> affiche l'état d'exécution de l'un d'eux, avec la liste des sources actives et les erreurs éventuelles. Augmentez la taille du journal <em>ForwardedEvents</em>, petite par défaut, en fonction du volume reçu.</p>
<h3>Les événements de sécurité à surveiller</h3>
<p>Voici les identifiants que tout technicien doit reconnaître. Ils ne sont produits que si la stratégie d'audit avancée les active (voir m14-c02 et m13-c02).</p>
<table>
  <thead><tr><th>ID</th><th>Journal</th><th>Signification</th><th>Pourquoi le surveiller</th></tr></thead>
  <tbody>
    <tr><td>4624</td><td>Sécurité</td><td>Ouverture de session réussie (le type précise : 2 interactive, 3 réseau, 10 bureau à distance)</td><td>Connexion d'un compte d'administration hors des heures ou depuis un poste inhabituel</td></tr>
    <tr><td>4625</td><td>Sécurité</td><td>Échec d'ouverture de session</td><td>Rafales d'échecs : attaque par force brute ou par pulvérisation de mots de passe</td></tr>
    <tr><td>4740</td><td>Sécurité</td><td>Compte verrouillé</td><td>Appels au support et indice d'attaque ; le DC émulateur PDC indique la machine d'origine</td></tr>
    <tr><td>4767</td><td>Sécurité</td><td>Compte déverrouillé</td><td>Traçabilité des actions du support</td></tr>
    <tr><td>4720 / 4726</td><td>Sécurité</td><td>Compte utilisateur créé / supprimé</td><td>Création de compte par un attaquant</td></tr>
    <tr><td>4722 / 4725</td><td>Sécurité</td><td>Compte activé / désactivé</td><td>Réactivation d'un ancien compte</td></tr>
    <tr><td>4728 / 4732 / 4756</td><td>Sécurité</td><td>Membre ajouté à un groupe de sécurité global / local / universel</td><td>Ajout au groupe Admins du domaine : alerte immédiate</td></tr>
    <tr><td>4672</td><td>Sécurité</td><td>Privilèges spéciaux attribués à une nouvelle session</td><td>Ouvertures de session administratives</td></tr>
    <tr><td>4771 / 4776</td><td>Sécurité</td><td>Échec de pré-authentification Kerberos / validation d'identifiants NTLM</td><td>Échecs d'authentification vus par les DC</td></tr>
    <tr><td>4688</td><td>Sécurité</td><td>Création de processus (si l'audit est activé)</td><td>Exécution d'outils suspects ; volumineux</td></tr>
    <tr><td>1102</td><td>Sécurité</td><td>Journal d'audit effacé</td><td>Presque toujours suspect : alerte critique</td></tr>
    <tr><td>7045</td><td>Système</td><td>Nouveau service installé</td><td>Méthode classique de persistance d'un attaquant</td></tr>
  </tbody>
</table>
<p>Quelques règles de corrélation simples suffisent à détecter une grande partie des comportements anormaux : plus de dix événements 4625 pour un même compte en cinq minutes ; des 4625 sur de nombreux comptes différents depuis une même adresse ; tout 4728, 4732 ou 4756 qui concerne un groupe d'administration ; tout 1102 ; tout 7045 sur un contrôleur de domaine. Sous Linux, les équivalents se lisent dans les messages <code>auth</code> et <code>authpriv</code> : échecs de connexion SSH de <code>sshd</code>, utilisations de <code>sudo</code>, créations de comptes. Ces règles peuvent être portées par Zabbix (élément <code>eventlog</code> ou <code>log</code> en vérification active, voir m14-c03) pour les cas simples, ou par une plateforme dédiée.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Dans une entreprise de négoce de 80 salariés, la centralisation des journaux de sécurité des contrôleurs de domaine venait d'être mise en place, avec une seule règle d'alerte : « ajout d'un membre au groupe Admins du domaine ». Un samedi à 3 h 12, l'alerte part : un compte de service d'une ancienne application, au mot de passe jamais changé, vient d'être ajouté au groupe. Le technicien d'astreinte désactive le compte, isole le serveur d'où provenait la modification et prévient le prestataire de sécurité. L'enquête montrera une intrusion par un accès VPN sans authentification multifacteur, préparatoire à un rançongiciel. Le chiffrement n'a jamais eu lieu. Les journaux locaux du serveur compromis avaient été effacés (événement 1102), mais leurs copies se trouvaient déjà sur le collecteur.</p></div>

<h2>7. Les plateformes d'analyse des journaux</h2>
<h3>De la collecte à l'analyse</h3>
<p>Des fichiers texte rangés par machine et un collecteur Windows suffisent pour démarrer. Mais chercher « tous les échecs de connexion de l.petit sur toutes les machines depuis lundi » dans des centaines de fichiers devient vite pénible. Les <strong>plateformes de gestion des journaux</strong> ajoutent l'analyse des messages en champs (date, machine, utilisateur, adresse source), l'indexation, la recherche rapide, les tableaux de bord et les alertes sur des requêtes. Lorsqu'elles corrèlent des événements de sécurité de sources multiples pour détecter des attaques, on parle de <strong>SIEM</strong> (<em>Security Information and Event Management</em>, gestion des informations et des événements de sécurité).</p>
<h3>Trois familles à connaître</h3>
<ul>
  <li><strong>Graylog</strong> : plateforme de centralisation des journaux, avec une édition libre (Graylog Open) et des éditions commerciales. Elle reçoit le syslog, son propre format GELF et les messages des agents Beats ou NXLog, stocke les messages dans un moteur de recherche (OpenSearch ou son propre composant de stockage selon les versions) et la configuration dans MongoDB. Ses « flux » (<em>streams</em>) et ses règles de traitement permettent de trier et d'enrichir les messages. Bon choix pour une PME qui veut un outil de recherche et d'alerte sur les journaux.</li>
  <li><strong>La pile Elastic</strong>, dite <strong>ELK</strong> : Elasticsearch (stockage et recherche), Logstash (collecte et transformation), Kibana (visualisation), complétés par les agents Beats puis Elastic Agent. Très puissante et très répandue, elle a changé plusieurs fois de licence : en 2021, Elastic a quitté la licence Apache pour des licences non libres, ce qui a conduit Amazon à créer le dérivé <strong>OpenSearch</strong>, aujourd'hui confié à une fondation de la Linux Foundation ; en 2024, Elastic a ajouté l'AGPL comme option de licence. Elle demande des ressources importantes (mémoire, disque rapide) et des compétences d'administration.</li>
  <li><strong>Wazuh</strong> : plateforme libre de sécurité, dérivée d'OSSEC, qui combine un agent installé sur les postes et serveurs (Windows, Linux, macOS), un gestionnaire qui applique des règles de détection, un indexeur dérivé d'OpenSearch et un tableau de bord. Au-delà des journaux, elle contrôle l'intégrité des fichiers, détecte les vulnérabilités connues et vérifie la conformité à des référentiels. C'est le SIEM libre le plus accessible pour une PME, avec un ensemble de règles prêtes à l'emploi qui reconnaissent les identifiants Windows de la section 6.</li>
</ul>
<p>On rencontre aussi <strong>Grafana Loki</strong> (journaux indexés par étiquettes, léger, associé à Grafana), et dans les grandes entreprises des SIEM commerciaux (Splunk, Microsoft Sentinel, IBM QRadar) ou des services de surveillance externalisés (SOC, centre des opérations de sécurité).</p>
<table>
  <thead><tr><th>Critère</th><th>rsyslog + WEF</th><th>Graylog</th><th>Pile Elastic (ELK)</th><th>Wazuh</th></tr></thead>
  <tbody>
    <tr><td>Usage principal</td><td>Collecte et conservation</td><td>Recherche et alertes sur les journaux</td><td>Recherche, analyse et visualisation à grande échelle</td><td>Détection de sécurité (SIEM, agent)</td></tr>
    <tr><td>Ressources</td><td>Très faibles</td><td>Moyennes</td><td>Élevées</td><td>Moyennes à élevées</td></tr>
    <tr><td>Agent</td><td>Aucun (natif)</td><td>Facultatif (Beats, NXLog, Sidecar)</td><td>Beats, Elastic Agent</td><td>Agent Wazuh</td></tr>
    <tr><td>Licence</td><td>Libre, inclus dans Windows</td><td>Édition libre et commerciales</td><td>Licences multiples selon les composants et les versions</td><td>Libre</td></tr>
    <tr><td>Compétences requises</td><td>Faibles</td><td>Moyennes</td><td>Élevées</td><td>Moyennes</td></tr>
  </tbody>
</table>
<div class="callout info"><strong>À savoir</strong><p>Le dimensionnement d'une plateforme se raisonne en <strong>événements par seconde</strong> (EPS) et en volume quotidien. Une PME de 50 salariés produit typiquement quelques dizaines à quelques centaines d'EPS en moyenne, avec des pics le matin ; un seul serveur virtuel avec 8 à 16 Go de mémoire et un disque rapide suffit généralement pour Graylog ou Wazuh à cette échelle. Vérifiez toujours les prérequis de la version installée : ils évoluent d'une version à l'autre.</p></div>
<h3>Une trajectoire réaliste pour Transports Durand</h3>
<ol>
  <li><strong>Maintenant</strong> : rsyslog sur <code>SRV-SUP01</code> avec TLS entre serveurs, WEF vers le collecteur, conservation d'un an, et quelques alertes Zabbix ciblées sur les événements critiques (1102, ajout aux groupes d'administration, sauvegardes).</li>
  <li><strong>Ensuite</strong> : une VM dédiée à Wazuh (ou à Graylog) qui reçoit ces flux, avec les agents sur les serveurs, pour la recherche et la détection.</li>
  <li><strong>Plus tard, si le risque le justifie</strong> : un service de surveillance externalisé qui exploite ces journaux en continu, ce qu'une équipe d'un technicien et demi ne peut pas assurer la nuit.</li>
</ol>

<h2>Conclusion</h2>
<p>Une supervision utile ne se mesure pas au nombre d'indicateurs collectés, mais à la qualité des alertes qu'elle produit. Chaque alerte exige une action, possède une gravité, un destinataire, un canal, un délai et une fiche qui décrit la première action ; l'escalade élargit la diffusion tant que personne n'acquitte, les périodes de maintenance évitent les fausses alertes prévisibles, et une revue régulière combat la fatigue d'alerte. Les tableaux de bord s'adressent chacun à un public : l'exploitation, le technicien, la direction. Côté journaux, la centralisation de m14-c02 se complète par le transport TLS, le tri, une conservation justifiée et protégée, un abonnement Windows ciblé et la connaissance des événements de sécurité essentiels (4624, 4625, 4740, 4728, 1102, 7045 et les autres). Les plateformes comme Graylog, la pile Elastic ou Wazuh prennent le relais quand il faut rechercher et détecter à grande échelle. Le projet du module vous demandera d'assembler l'ensemble pour l'infrastructure du laboratoire ; le module m15 montrera comment ces outils servent au dépannage au quotidien.</p>
`,
  resume: [
    "Une alerte est une demande d'action humaine ; ce qui n'appelle aucune action relève du tableau de bord ou du rapport.",
    "La gravité du déclencheur détermine le destinataire, le canal (ticket, courriel, SMS, appel) et le délai de prise en charge.",
    "Chaque alerte renvoie vers une fiche : déclencheur, impact, vérifications, correction, critère d'escalade.",
    "L'escalade élargit la diffusion par étapes tant que le problème n'est pas acquitté ; l'acquittement signale la prise en charge sans fermer le problème.",
    "Les périodes de maintenance suspendent les notifications pendant les interventions planifiées et doivent être bornées.",
    "La fatigue d'alerte se combat par des alertes actionnables, des seuils fondés sur l'historique, des dépendances, des alertes sur les symptômes et une revue hebdomadaire.",
    "Un tableau de bord par public : exploitation (problèmes actifs), technicien (détails d'un hôte), direction (disponibilité et tendances mensuelles).",
    "Entre serveurs, syslog passe en TLS sur le port 6514 (pilote gtls, paquet rsyslog-gnutls, mode x509/name côté client).",
    "La conservation des journaux est justifiée et bornée (en général six mois à un an), compressée, et protégée contre la modification.",
    "WEF : GPO Server=http://FQDN:5985/wsman/SubscriptionManager/WEC,Refresh=60, requête XPath ciblée, contrôle avec wecutil es et wecutil gr.",
    "Événements clés : 4624, 4625, 4740, 4720, 4726, 4728, 4732, 4756, 4672, 4771, 4776, 1102 et 7045 (journal Système).",
    "Graylog (recherche et alertes), pile Elastic ou OpenSearch (analyse à grande échelle) et Wazuh (SIEM libre avec agent) prennent le relais de rsyslog et WEF."
  ],
  glossaire: [
    { terme: "Alerte", definition: "Notification envoyée à une personne parce qu'un problème exige une action humaine." },
    { terme: "Fiche d'alerte", definition: "Document court associé à une alerte : impact, vérifications, correction et critère d'escalade." },
    { terme: "Escalade", definition: "Élargissement progressif de la diffusion d'une alerte tant qu'aucune prise en charge n'est signalée." },
    { terme: "Acquittement", definition: "Action par laquelle un technicien signale qu'il a pris en charge un problème, ce qui arrête l'escalade." },
    { terme: "Période de maintenance", definition: "Plage horaire déclarée pendant laquelle les notifications d'un hôte ou d'un groupe sont suspendues." },
    { terme: "Type de média", definition: "Canal de notification configuré dans Zabbix : courriel, SMS, script ou crochet web." },
    { terme: "Webhook (crochet web)", definition: "Appel HTTP automatique vers un service externe (messagerie d'équipe, outil de tickets) déclenché par un événement." },
    { terme: "Fatigue d'alerte", definition: "Perte d'attention d'une équipe submergée d'alertes, qui finit par ignorer aussi les alertes importantes." },
    { terme: "Tableau de bord", definition: "Écran qui rassemble les informations de supervision utiles à un public donné." },
    { terme: "Syslog sur TLS", definition: "Transport des messages syslog chiffré et authentifié par certificats, sur le port TCP 6514." },
    { terme: "Collecteur WEC", definition: "Serveur Windows qui reçoit les événements transférés par les sources dans le journal ForwardedEvents." },
    { terme: "Requête XPath", definition: "Filtre qui sélectionne les événements Windows à collecter, par exemple selon leur identifiant." },
    { terme: "Événement 4625", definition: "Événement de sécurité Windows signalant un échec d'ouverture de session." },
    { terme: "Événement 1102", definition: "Événement de sécurité Windows signalant l'effacement du journal d'audit." },
    { terme: "SIEM", definition: "Security Information and Event Management : plateforme qui collecte et corrèle les événements de sécurité pour détecter les attaques." },
    { terme: "Graylog", definition: "Plateforme de centralisation, de recherche et d'alerte sur les journaux, avec une édition libre." },
    { terme: "Pile Elastic (ELK)", definition: "Ensemble Elasticsearch, Logstash et Kibana de stockage, transformation et visualisation des journaux." },
    { terme: "Wazuh", definition: "Plateforme libre de sécurité dérivée d'OSSEC, avec agent, règles de détection, contrôle d'intégrité et tableau de bord." },
    { terme: "EPS", definition: "Événements par seconde : unité de dimensionnement d'une plateforme de journaux." }
  ],
  videos: [
    { type: "recherche", titre: "Zabbix actions escalade notifications tutoriel", detail: "Configurer les types de médias, les actions et les étapes d'escalade dans Zabbix." },
    { type: "recherche", titre: "fatigue d'alerte supervision bonnes pratiques", detail: "Retours d'expérience sur la réduction du bruit des alertes ; ressources parfois en anglais (alert fatigue)." },
    { type: "recherche", titre: "Windows Event Forwarding collecteur abonnement XPath", detail: "Créer un abonnement filtré et vérifier la réception dans ForwardedEvents." },
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels en français sur Wazuh, Graylog, rsyslog et les événements de sécurité Windows." },
    { type: "recherche", titre: "Wazuh installation SIEM tutoriel français", detail: "Installer Wazuh et déployer ses agents sur des serveurs Windows et Linux." },
    { type: "chaine", titre: "Xavki", detail: "Vidéos francophones sur Grafana, Loki, la pile Elastic et la centralisation des journaux." }
  ]
});

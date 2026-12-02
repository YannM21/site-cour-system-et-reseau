COURSE.registerExos({
  id: "m14-c01",
  exercices: [
    {
      titre: "Supervision, métrologie, journalisation ou observabilité ?",
      niveau: 1,
      enonce: `
<p>Le responsable informatique de Transports Durand vous transmet six demandes. Pour chacune, indiquez l'activité qui y répond principalement (supervision, métrologie, journalisation ou observabilité) et la forme des données attendue (état, série de mesures, événement, données corrélées).</p>
<ol>
  <li>« Je veux être prévenu si le service DHCP de SRV-DC01 s'arrête. »</li>
  <li>« Le stockage de SRV-FIC01 tiendra-t-il jusqu'à la fin de l'année ? »</li>
  <li>« Qui a ouvert une session sur SRV-FIC01 dimanche à 23 h ? »</li>
  <li>« Pourquoi l'application de planification ralentit-elle seulement quand l'agence de Grenoble exporte ses tournées ? »</li>
  <li>« Je veux pouvoir prouver à l'opérateur combien de minutes la liaison internet a été coupée en octobre. »</li>
  <li>« Je veux savoir tout de suite quand l'onduleur de la salle serveur passe sur batterie. »</li>
</ol>
<p>Pour les demandes qui relèvent de la supervision, précisez ensuite l'état normalisé qu'afficherait l'outil dans chacune de ces situations : le service DHCP ne répond plus ; l'onduleur est sur batterie depuis deux minutes avec 80 % de charge restante ; la sonde ne parvient plus à interroger l'onduleur.</p>`,
      correction: `
<ol>
  <li><strong>Supervision</strong> : la question est « est-ce que ça marche, maintenant ? ». Les données sont des <strong>états</strong> (OK ou critique) issus d'un contrôle du service, idéalement fonctionnel (un client obtient-il un bail ?).</li>
  <li><strong>Métrologie</strong> : il faut l'historique de l'occupation (une <strong>série de mesures horodatées</strong>) pour calculer la vitesse de remplissage et projeter la date de saturation. Une valeur instantanée ne dit rien de la tendance.</li>
  <li><strong>Journalisation</strong> : on cherche un <strong>événement</strong> horodaté, avec le compte concerné (l'ouverture de session enregistrée dans le journal Sécurité de Windows).</li>
  <li><strong>Observabilité</strong> : la question est « pourquoi ? ». Il faut <strong>corréler</strong> des métriques (processeur, disque, réseau), des journaux (application, base de données) et, si l'application le permet, des traces de requêtes, sur la même ligne de temps.</li>
  <li><strong>Métrologie</strong> : c'est le cas réel du cours. Une sonde mesure la disponibilité toutes les minutes et <strong>conserve l'historique</strong> ; c'est cet historique qui permet de calculer les minutes d'indisponibilité et la disponibilité du mois. Sans mesure conservée, le SLA ne se discute pas.</li>
  <li><strong>Supervision</strong>, en mode passif de préférence (l'onduleur émet une notification dès le passage sur batterie), complétée par une interrogation régulière : on veut un <strong>état</strong> et une alerte immédiate.</li>
</ol>
<p>États normalisés :</p>
<ul>
  <li>service DHCP qui ne répond plus : <strong>CRITICAL</strong>, une panne qui exige une action immédiate ;</li>
  <li>onduleur sur batterie avec 80 % de charge : <strong>WARNING</strong> au minimum (rien n'est encore arrêté, mais il faut agir : vérifier l'alimentation électrique et préparer un arrêt propre). Beaucoup d'équipes le classent directement en CRITICAL hors des heures ouvrées, car l'autonomie restante se compte en minutes ;</li>
  <li>sonde incapable d'interroger l'onduleur : <strong>UNKNOWN</strong>. Ce n'est pas un état normal : tant qu'il dure, plus rien n'est surveillé, et il faut le traiter comme une anomalie.</li>
</ul>`
    },
    {
      titre: "Compter les minutes d'un SLA",
      niveau: 1,
      enonce: `
<p>Effectuez les calculs suivants en détaillant la formule. Donnez les durées en minutes puis en heures, minutes et secondes, et les disponibilités avec deux décimales.</p>
<ol>
  <li>L'hébergeur de la messagerie s'engage sur 99,5 % de disponibilité par mois calendaire. Combien de minutes d'indisponibilité ce SLA autorise-t-il en décembre (31 jours) ?</li>
  <li>L'application de planification a subi une panne de 3 h 20 min en novembre (30 jours). Quelle a été sa disponibilité mensuelle ? L'objectif interne de 99,5 % est-il atteint ? Celui de 99,9 % ?</li>
  <li>Le lien internet du siège est couvert par un SLA de 99,9 % mensuel. En février 2026 (28 jours), vos sondes ont mesuré deux coupures de 25 et 18 minutes, hors maintenance annoncée. Le SLA est-il respecté ?</li>
  <li>Le contrat de maintenance de l'application de planification ne compte que la <strong>plage de service</strong> : du lundi au samedi, de 6 h à 20 h. Un mois donné compte 26 jours du lundi au samedi. Combien de minutes d'indisponibilité un objectif de 99,5 % autorise-t-il sur cette plage ? Ce mois-là, l'application a été arrêtée 2 h un dimanche (mise à jour) et 1 h 30 un mardi à partir de 7 h. Quelle est la disponibilité au sens du contrat ?</li>
</ol>`,
      correction: `
<p>Formule : disponibilité (%) = (temps total − temps d'indisponibilité) / temps total × 100. L'indisponibilité autorisée vaut temps total × (1 − objectif).</p>
<ol>
  <li>Décembre : 31 × 24 × 60 = <strong>44 640 minutes</strong>. Indisponibilité autorisée : 44 640 × 0,005 = <strong>223,2 minutes</strong>, soit <strong>3 h 43 min 12 s</strong>. Sur un mois de 30 jours, on aurait obtenu 216 minutes : la période de référence change le résultat.</li>
  <li>Novembre : 30 × 24 × 60 = 43 200 minutes ; 3 h 20 min = 200 minutes. Disponibilité : (43 200 − 200) / 43 200 = <strong>99,54 %</strong>. L'objectif de 99,5 % est atteint de justesse (il autorisait 216 minutes) ; celui de 99,9 % est largement manqué (il n'autorisait que 43,2 minutes).</li>
  <li>Février 2026 : 28 × 24 × 60 = 40 320 minutes. Le SLA autorise 40 320 × 0,001 = <strong>40,32 minutes</strong> (40 min 19 s). Les coupures cumulées font 25 + 18 = <strong>43 minutes</strong> : disponibilité (40 320 − 43) / 40 320 = <strong>99,89 %</strong>. Le SLA <strong>n'est pas respecté</strong>, alors que le même cumul l'aurait été sur un mois de 30 ou 31 jours (43,2 et 44,64 minutes autorisées). Vos mesures horodatées sont la pièce à fournir pour réclamer la pénalité ; vérifiez dans le contrat que les coupures ne relèvent pas d'une exclusion.</li>
  <li>Plage de service : 26 jours × 14 heures × 60 = <strong>21 840 minutes</strong>. Indisponibilité autorisée : 21 840 × 0,005 = <strong>109,2 minutes</strong> (1 h 49 min 12 s). L'arrêt du dimanche est <strong>hors plage</strong> : il ne compte pas. L'arrêt du mardi (90 minutes, de 7 h à 8 h 30) est entièrement dans la plage. Disponibilité contractuelle : (21 840 − 90) / 21 840 = <strong>99,59 %</strong>, objectif atteint.</li>
</ol>
<p>À retenir : avant tout calcul, lisez dans le contrat la période de référence (mois calendaire ou 30 jours), la plage de service et les exclusions ; elles changent le verdict autant que la durée des pannes.</p>`
    },
    {
      titre: "La disponibilité vue de Grenoble",
      niveau: 2,
      enonce: `
<p>Pour qu'un utilisateur de l'agence de Grenoble utilise l'application web de suivi des tournées hébergée sur SRV-LNX01, cinq composants indispensables doivent fonctionner en même temps. Leurs disponibilités annuelles mesurées sont :</p>
<table>
  <thead><tr><th>Composant</th><th>Disponibilité</th></tr></thead>
  <tbody>
    <tr><td>RT-GRE-01 (routeur de l'agence)</td><td>99,95 %</td></tr>
    <tr><td>Liaison inter-sites (10.255.0.0/30)</td><td>99,5 %</td></tr>
    <tr><td>RT-SIE-01 (routeur du siège)</td><td>99,95 %</td></tr>
    <tr><td>SRV-LNX01 (serveur applicatif)</td><td>99,9 %</td></tr>
    <tr><td>Base de données de l'application</td><td>99,9 %</td></tr>
  </tbody>
</table>
<ol>
  <li>Calculez la disponibilité de l'application vue de Grenoble, puis vue du siège (où seuls RT-SIE-01, SRV-LNX01 et la base interviennent). Traduisez chacune en heures d'indisponibilité par an (365 jours).</li>
  <li>La direction de l'agence demande un engagement de 99,9 %. Est-ce réaliste ? Quel composant pèse le plus ?</li>
  <li>L'opérateur propose un lien garanti à 99,9 %. Quelle disponibilité obtiendrait-on alors à Grenoble ? Concluez sur l'engagement que vous pouvez prendre.</li>
  <li>Quels indicateurs mettez-vous en place pour vérifier ces chiffres dans la durée, et d'où mesurez-vous ?</li>
</ol>`,
      correction: `
<ol>
  <li>Une chaîne de composants indispensables a pour disponibilité le <strong>produit</strong> des disponibilités :
    <ul>
      <li>Grenoble : 0,9995 × 0,995 × 0,9995 × 0,999 × 0,999 ≈ 0,9920, soit <strong>environ 99,20 %</strong>. Indisponibilité : 0,0080 × 525 600 ≈ 4 195 minutes, soit <strong>environ 70 heures par an</strong> (69 h 55 min) ;</li>
      <li>siège : 0,9995 × 0,999 × 0,999 ≈ 0,9975, soit <strong>environ 99,75 %</strong>, environ 1 313 minutes, soit <strong>près de 22 heures par an</strong>.</li>
    </ul>
  </li>
  <li><strong>Non</strong> : la chaîne de Grenoble est déjà à 99,20 % ; aucun réglage de supervision ne changera ce produit. Le maillon le plus faible est la <strong>liaison inter-sites</strong> (99,5 % à elle seule, soit près de 44 heures par an) : c'est elle qui fait la différence entre le siège et l'agence.</li>
  <li>Avec un lien à 99,9 % : 0,9995 × 0,999 × 0,9995 × 0,999 × 0,999 ≈ 0,9960, soit <strong>environ 99,60 %</strong> (environ 35 heures par an). C'est mieux, mais toujours loin de 99,9 %, car le produit des quatre autres composants (environ 99,70 %) est lui-même déjà sous l'objectif. Engagement raisonnable : <strong>99,5 %</strong> à Grenoble, mesuré sur la plage de service ; atteindre 99,9 % exigerait de la redondance (lien de secours, serveur et base doublés), avec un coût à présenter à la direction.</li>
  <li>Indicateurs, en partant de la vue de l'utilisateur :
    <ul>
      <li>une <strong>vérification fonctionnelle</strong> de l'application (page de connexion qui répond avec le code HTTP 200 et le bon contenu, temps de réponse) exécutée <strong>depuis l'agence</strong> et depuis le VLAN utilisateurs du siège : c'est elle qui mesure la disponibilité réellement ressentie ;</li>
      <li>l'état et la latence de la liaison inter-sites (ping de RT-GRE-01 depuis le siège, perte de paquets), l'état des interfaces des deux routeurs ;</li>
      <li>l'état de SRV-LNX01 et du service de base de données.</li>
    </ul>
    Les mesures conservées sur un an (métrologie) permettent de recalculer chaque mois la disponibilité réelle et d'identifier le composant responsable de chaque minute perdue.</li>
</ol>`
    },
    {
      titre: "Corriger des seuils mal réglés",
      niveau: 2,
      enonce: `
<p>Votre prédécesseur a configuré la supervision de Transports Durand. L'équipe reçoit une centaine de notifications par jour et ne les lit plus. Voici les réglages en place :</p>
<table>
  <thead><tr><th>N°</th><th>Indicateur</th><th>Réglage actuel</th><th>Constat</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>Disque D: de SRV-FIC01 (données, 8 To)</td><td>Critique si la dernière mesure dépasse 90 %</td><td>Alerte permanente depuis trois mois ; 800 Go encore libres ; remplissage d'environ 20 Go par mois</td></tr>
    <tr><td>2</td><td>Disque C: de SRV-FIC01 (système, 60 Go)</td><td>Aucun seuil</td><td>Le disque a été plein une fois l'an dernier</td></tr>
    <tr><td>3</td><td>Processeur de SRV-LNX01</td><td>Critique si la dernière mesure dépasse 80 %</td><td>Dix alertes par jour, chacune retombe en une ou deux minutes</td></tr>
    <tr><td>4</td><td>Processeur de SRV-SAV01</td><td>Critique au-delà de 95 % pendant 15 minutes</td><td>Alerte chaque nuit de 1 h à 3 h, pendant la compression des sauvegardes</td></tr>
    <tr><td>5</td><td>Certificat TLS de l'intranet</td><td>Critique à 2 jours de l'expiration</td><td>Le certificat a expiré l'an dernier pendant un week-end prolongé</td></tr>
    <tr><td>6</td><td>Disque du dépôt de SRV-SAV01</td><td>Critique au-delà de 95 %, retour à la normale sous 95 %</td><td>Oscille entre 94,8 % et 95,2 % : quarante messages par jour</td></tr>
  </tbody>
</table>
<p>Pour chaque ligne, nommez le principe de réglage qui n'est pas respecté et proposez un nouveau réglage précis (seuils d'avertissement et critique, persistance, hystérésis ou adaptation au contexte).</p>`,
      correction: `
<ol>
  <li><strong>Raisonner en valeur absolue et en tendance.</strong> 90 % d'un disque de 8 To laissent 800 Go, soit environ 40 mois au rythme actuel : l'alerte permanente n'appelle aucune action et dresse l'équipe à ignorer les alertes. Réglage : avertissement quand l'espace libre passe sous 400 Go <em>ou</em> quand la projection annonce la saturation dans moins de 60 jours ; critique sous 100 Go ou saturation prévue dans moins de 7 jours. Garder aussi un pourcentage élevé (par exemple 97 %) comme filet de sécurité.</li>
  <li><strong>Deux niveaux de seuils sur chaque indicateur essentiel.</strong> L'espace disque est la cause numéro un des pannes évitables, et un disque système plein arrête les mises à jour, voire le serveur. Réglage : avertissement à 85 %, critique à 95 %, et critique aussi sous 5 Go libres (sur 60 Go, 90 % ne laissent que 6 Go).</li>
  <li><strong>Persistance.</strong> Une mesure isolée au-dessus de 80 % est un pic normal. Réglage : avertissement si le processeur reste au-dessus de 85 % pendant 15 minutes, critique au-dessus de 95 % pendant 15 minutes (toutes les mesures de la période au-dessus du seuil).</li>
  <li><strong>Adapter au contexte.</strong> La compression nocturne charge légitimement le processeur. Réglage : exclure la plage de 1 h à 4 h de l'évaluation de ce seuil, ou n'alerter qu'au-delà de 95 % pendant 3 heures (une compression qui ne finit pas est, elle, anormale). L'important est de surveiller ce qui compte vraiment sur ce serveur : la réussite et la fraîcheur des sauvegardes.</li>
  <li><strong>Le seuil d'avertissement doit laisser le temps d'agir.</strong> Deux jours ne couvrent pas un week-end prolongé, et le renouvellement peut demander une validation. Réglage : avertissement à 30 jours, critique à 7 jours de l'expiration.</li>
  <li><strong>Hystérésis</strong> contre le battement (<em>flapping</em>) : le seuil de retour à la normale doit être nettement en dessous du seuil de déclenchement. Réglage : avertissement à 85 %, critique à 95 % avec retour à la normale seulement sous 90 %. Et surtout traiter la cause : purger ou agrandir le dépôt.</li>
</ol>
<p>Bilan : ces corrections suppriment l'essentiel des notifications inutiles tout en rendant visibles les vrais risques (disque système, certificat). Une alerte qui n'appelle aucune action n'est pas une alerte.</p>`
    },
    {
      titre: "Appliquer USE et RED, choisir le mode de collecte",
      niveau: 2,
      enonce: `
<p>Pour chacun des éléments suivants, indiquez la méthode adaptée (USE pour une ressource, RED pour un service), proposez un indicateur pour chacune des trois lettres, puis choisissez le mode de collecte : actif ou passif, avec ou sans agent.</p>
<ol>
  <li>Le lien montant (<em>uplink</em>) de SW-SIE-02 vers SW-SIE-01.</li>
  <li>La mémoire de SRV-FIC01 (Windows Server 2025).</li>
  <li>Le service DHCP de SRV-DC01, qui distribue les adresses du VLAN 20.</li>
  <li>L'application web de suivi des tournées servie par nginx sur SRV-LNX01.</li>
  <li>Le disque du dépôt de sauvegarde de SRV-SAV01.</li>
</ol>`,
      correction: `
<table>
  <thead><tr><th>Élément</th><th>Méthode</th><th>Indicateurs</th><th>Collecte</th></tr></thead>
  <tbody>
    <tr><td>Lien montant SW-SIE-02 → SW-SIE-01</td><td>USE (ressource)</td><td>U : débit entrant et sortant rapporté à la capacité du lien ; S : rejets en sortie (<em>output drops</em>) ; E : erreurs d'interface (CRC)</td><td>Active, <strong>sans agent</strong> (SNMP) : on n'installe rien sur un commutateur ; une notification passive en cas de chute du lien complète l'interrogation</td></tr>
    <tr><td>Mémoire de SRV-FIC01</td><td>USE</td><td>U : mémoire utilisée, ou mieux mémoire disponible ; S : utilisation du fichier d'échange et pagination ; E : erreurs mémoire signalées dans le journal Système</td><td>Active, <strong>avec agent</strong> : l'agent accède aux compteurs de performance et aux journaux</td></tr>
    <tr><td>Service DHCP de SRV-DC01</td><td>RED (service)</td><td>R : requêtes par seconde ; E : demandes refusées ou restées sans réponse (étendue pleine) ; D : délai d'obtention d'un bail</td><td>Agent pour l'état du service et l'occupation de l'étendue ; vérification fonctionnelle (un client obtient-il un bail ?) pour la vue utilisateur</td></tr>
    <tr><td>Application de suivi des tournées (nginx)</td><td>RED</td><td>R : requêtes par seconde ; E : pourcentage de réponses 5xx ; D : temps de réponse au 95<sup>e</sup> percentile</td><td>Active <strong>sans agent</strong> (requête HTTP depuis le VLAN utilisateurs, vue de l'utilisateur) complétée par l'<strong>agent</strong> sur SRV-LNX01 pour le processus et les journaux de nginx</td></tr>
    <tr><td>Disque du dépôt de SRV-SAV01</td><td>USE</td><td>U : pourcentage occupé et activité du disque ; S : file d'attente du disque ; E : erreurs SMART et erreurs d'entrée-sortie</td><td>Active avec agent ; et, pour les sauvegardes elles-mêmes, supervision <strong>passive</strong> (le script envoie son résultat) avec <strong>contrôle de fraîcheur</strong></td></tr>
  </tbody>
</table>
<p>Remarquez que le percentile (D de RED) dit ce que vivent la plupart des utilisateurs, alors qu'une moyenne peut rester correcte avec 5 % de requêtes très lentes. Et retenez la règle de choix : <strong>agent sur les serveurs</strong>, <strong>SNMP et requêtes sans agent sur les équipements</strong> où l'on ne peut rien installer, <strong>vérification vue de l'utilisateur</strong> pour chaque service important.</p>`
    },
    {
      titre: "Établir le plan de supervision de Transports Durand",
      niveau: 3,
      enonce: `
<p>Le service informatique (un technicien et demi, pas d'astreinte formalisée) met en service SRV-SUP01. Vous devez proposer le plan de supervision des trois premiers mois. Les éléments recensés, dans le désordre :</p>
<ul>
  <li>les imprimantes du siège ;</li>
  <li>SRV-DC01 et SRV-DC02 (AD DS, DNS) ;</li>
  <li>la liaison inter-sites et RT-GRE-01 ;</li>
  <li>les 50 postes de travail ;</li>
  <li>SRV-SAV01 et les sauvegardes nocturnes ;</li>
  <li>l'hyperviseur SRV-HV01 ;</li>
  <li>RT-SIE-01, FW-SIE-01 et l'accès internet (203.0.113.10) ;</li>
  <li>l'application de suivi des tournées sur SRV-LNX01 et son certificat TLS ;</li>
  <li>l'onduleur et la température de la salle serveur ;</li>
  <li>SRV-FIC01 (fichiers, RAID) ;</li>
  <li>les bornes Wi-Fi invités ;</li>
  <li>SRV-SUP01 lui-même.</li>
</ul>
<ol>
  <li>Classez ces éléments en trois vagues de mise en supervision et justifiez l'ordre.</li>
  <li>Pour les éléments de la première vague, donnez un indicateur clé, ses seuils (avertissement et critique, avec persistance) et le mode de collecte.</li>
  <li>Expliquez comment vous serez prévenu si SRV-SUP01 tombe.</li>
  <li>Indiquez deux règles d'organisation sans lesquelles ce plan restera inefficace.</li>
</ol>`,
      correction: `
<p><strong>1. Les vagues</strong>, en partant des services métier (« qu'est-ce qui, s'il s'arrête, empêche l'entreprise de travailler ? ») :</p>
<ul>
  <li><strong>Vague 1</strong> : le réseau qui porte tout (RT-SIE-01, FW-SIE-01, accès internet, liaison inter-sites et RT-GRE-01) ; l'identité et le DNS (SRV-DC01, SRV-DC02) ; les données et les sauvegardes (SRV-FIC01, SRV-SAV01) ; l'application de suivi des tournées et son certificat. Une panne de l'un d'eux arrête le travail d'un site entier ou met les données en danger.</li>
  <li><strong>Vague 2</strong> : l'hyperviseur SRV-HV01 (une panne y touche plusieurs serveurs, mais leurs propres sondes en signaleront déjà les effets), l'onduleur et la température de la salle serveur, et SRV-SUP01 par un moyen externe (voir le point 3, à traiter dès la mise en service).</li>
  <li><strong>Vague 3</strong> : les imprimantes, les bornes Wi-Fi invités et les postes de travail, ces derniers étant plutôt suivis par l'outil de gestion de parc.</li>
</ul>
<p><strong>2. Première vague</strong> (valeurs de départ, à ajuster avec l'historique) :</p>
<table>
  <thead><tr><th>Élément</th><th>Indicateur clé</th><th>Seuils</th><th>Collecte</th></tr></thead>
  <tbody>
    <tr><td>Accès internet</td><td>Perte de paquets vers une adresse externe et vers la passerelle de l'opérateur</td><td>5 % / 20 % en moyenne sur 10 minutes</td><td>Active sans agent (ping)</td></tr>
    <tr><td>Liaison inter-sites</td><td>État de l'interface, latence et perte vers RT-GRE-01</td><td>Critique si l'interface est down ou 100 % de perte pendant 3 mesures consécutives</td><td>SNMP sans agent, ping ; notification passive de chute de lien</td></tr>
    <tr><td>SRV-DC01 et DC02</td><td>Réponse DNS à la résolution d'un nom interne ; écart NTP</td><td>Critique si trois résolutions consécutives échouent ; écart horaire : avertissement à 1 minute, critique à 3 minutes (Kerberos tolère cinq minutes par défaut)</td><td>Agent et vérification fonctionnelle</td></tr>
    <tr><td>SRV-FIC01</td><td>Espace libre des volumes, état du RAID</td><td>85 % / 95 % avec seuil en Go ; RAID dégradé : critique</td><td>Agent</td></tr>
    <tr><td>Sauvegardes (SRV-SAV01)</td><td>Résultat de la dernière sauvegarde et fraîcheur</td><td>Critique si échec ; critique si aucun résultat depuis 26 heures</td><td>Passive (le script envoie son résultat) avec contrôle de fraîcheur</td></tr>
    <tr><td>Application de suivi des tournées</td><td>Code HTTP et contenu de la page de connexion, temps de réponse ; jours avant expiration du certificat</td><td>Temps de réponse : 2 s / 5 s en moyenne sur 10 minutes ; certificat : 30 jours / 7 jours</td><td>Active sans agent depuis le VLAN utilisateurs et depuis l'agence</td></tr>
  </tbody>
</table>
<p><strong>3. Superviser la supervision</strong> : si SRV-SUP01 tombe, le silence passe pour une bonne nouvelle. On le fait surveiller par un second outil léger installé sur une autre machine (par exemple Uptime Kuma, ou un service externe de vérification de disponibilité pour la partie exposée), ou l'on programme un message quotidien « je suis vivant » dont l'<strong>absence</strong> déclenche l'alerte : c'est un contrôle de fraîcheur appliqué au serveur de supervision.</p>
<p><strong>4. Règles d'organisation</strong> :</p>
<ul>
  <li>chaque alerte a une <strong>fiche</strong> : qui est prévenu, par quel canal, dans quel délai, quelle est la première action (sans astreinte formalisée, préciser ce qui se passe le soir et le week-end) ;</li>
  <li>chaque nouvel équipement est ajouté à la supervision <strong>le jour de sa mise en service</strong>, et les états UNKNOWN sont traités comme des anomalies.</li>
</ul>
<p>On peut ajouter une revue régulière des seuils à partir de l'historique, pour éviter de reproduire la situation de l'exercice précédent.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Le directeur demande : « Qui a supprimé le partage Compta mardi après-midi ? ». Quelle activité permet de répondre ?", choix: ["La métrologie des performances", "La journalisation", "La supervision par seuils", "L'observabilité"], bonne: 1, explication: "La journalisation enregistre des événements horodatés, avec le compte qui a agi. La métrologie conserve des mesures numériques, la supervision donne des états à l'instant présent, et l'observabilité cherche à expliquer un comportement en corrélant plusieurs sources." },
      { q: "Combien de minutes d'indisponibilité un engagement de 99,9 % autorise-t-il sur un mois de 30 jours ?", choix: ["4 min 19,2 s", "8 h 45 min", "43 min 12 s", "7 h 12 min"], bonne: 2, explication: "43 200 minutes × 0,001 = 43,2 minutes, soit 43 min 12 s. 8 h 45 min correspond à 99,9 % sur un an, 7 h 12 min à 99 % sur un mois et 4 min 19 s à 99,99 % sur un mois." },
      { q: "Une application dépend d'un serveur (99,9 %), d'une base de données (99,9 %) et d'une liaison (99,5 %), tous indispensables. Quelle est sa disponibilité au mieux ?", choix: ["99,9 %, la valeur du meilleur composant", "Environ 99,3 %", "99,5 %, la valeur du maillon le plus faible", "Environ 99,77 %, la moyenne des trois"], bonne: 1, explication: "Pour une chaîne de composants indispensables, on multiplie les disponibilités : 0,999 × 0,999 × 0,995 ≈ 0,993. Le résultat est toujours inférieur à la disponibilité du maillon le plus faible ; la moyenne n'a pas de sens ici." },
      { q: "L'alerte « processeur de SRV-FIC01 au-dessus de 90 % » se déclenche plusieurs fois par jour, pendant une ou deux minutes à chaque fois, puis retombe. Que faites-vous ?", choix: ["Exiger une persistance de 15 minutes", "Supprimer définitivement la supervision du processeur", "Baisser le seuil à 80 % pour être prévenu plus tôt", "Mesurer toutes les secondes au lieu de chaque minute"], bonne: 0, explication: "Un pic de quelques minutes est normal. Exiger que la condition dure (toutes les valeurs au-dessus du seuil pendant 15 minutes) élimine ces fausses alertes. Supprimer l'indicateur fait perdre une information, baisser le seuil ou mesurer plus souvent aggrave le bruit." },
      { q: "L'alerte du disque du dépôt de SRV-SAV01 oscille entre 94,9 % et 95,1 % et produit quarante messages par jour. Quel réglage corrige ce battement ?", choix: ["Remonter le seuil critique à 99 % pour qu'il ne soit plus franchi", "Passer en supervision passive pour recevoir moins de messages", "Une hystérésis : alerte à 95 %, retour sous 90 %", "Raccourcir le MTTR de l'équipe"], bonne: 2, explication: "L'hystérésis sépare le seuil de déclenchement et le seuil de retour à la normale, ce qui supprime l'alternance rapide (flapping). Remonter le seuil retarde l'alerte jusqu'à un moment où il sera trop tard ; le mode passif et le MTTR n'ont aucun rapport avec ce problème." },
      { q: "Quelle méthode, et quels indicateurs, appliquez-vous au service DNS de SRV-DC01 ?", choix: ["USE : utilisation du processeur, saturation, erreurs", "MTBF et MTTR du serveur", "RED : débit de requêtes, erreurs, durée", "Un seuil d'avertissement unique sur la mémoire"], bonne: 2, explication: "Un service qui reçoit des requêtes s'analyse avec RED : nombre de requêtes par seconde, échecs de résolution, temps de résolution. USE s'applique aux ressources (processeur, disque, interface). MTBF et MTTR mesurent la fiabilité et le rétablissement, pas le fonctionnement du service." },
      { q: "Dans la méthode USE appliquée à la liaison inter-sites, quel indicateur mesure la saturation ?", choix: ["Le débit rapporté à la capacité du lien", "Les erreurs CRC de l'interface", "Les rejets en sortie (output drops)", "Le temps écoulé depuis le dernier redémarrage"], bonne: 2, explication: "La saturation mesure le travail que la ressource ne peut pas absorber : sur une interface, les paquets mis en file puis rejetés. Le débit rapporté à la capacité est l'utilisation (U), les erreurs CRC sont les erreurs (E), et l'uptime n'appartient pas à la méthode." },
      { q: "Le script de sauvegarde de SRV-SAV01 envoie chaque nuit son résultat au serveur de supervision. Que faut-il ajouter à cette supervision passive ?", choix: ["Rien : si aucun message n'arrive, c'est que la sauvegarde s'est bien déroulée", "Un ping de SRV-SAV01 chaque seconde", "Un seuil d'avertissement à 85 %", "Un contrôle de fraîcheur : alerte sans résultat depuis 26 h"], bonne: 3, explication: "En supervision passive, le silence est ambigu : il peut signifier que le script ne s'exécute plus. Le contrôle de fraîcheur transforme l'absence de résultat en alerte. Un ping prouve seulement que la machine répond, pas que la sauvegarde a eu lieu." },
      { q: "Une sonde affiche l'état UNKNOWN depuis trois jours pour un indicateur de SRV-LNX01. Comment l'interpréter ?", choix: ["Comme un état normal, puisque aucun seuil n'est franchi par la mesure", "Comme une anomalie : l'indicateur n'est plus surveillé", "Comme un état critique qui impose de redémarrer immédiatement le serveur"], bonne: 1, explication: "UNKNOWN signifie que la mesure n'a pas pu être faite : tant qu'il dure, l'indicateur n'est plus surveillé, et un problème réel passerait inaperçu. Il faut en chercher la cause (sonde, droits, réseau), mais rien ne justifie de redémarrer le serveur." },
      { q: "Quel mode de collecte retenez-vous pour superviser le commutateur SW-SIE-02 ?", choix: ["Un agent de supervision installé sur le commutateur", "La lecture du journal Sécurité de Windows", "Un agent NSClient++ déployé par GPO", "Sans agent, par SNMP"], bonne: 3, explication: "On ne peut rien installer sur un commutateur : on s'appuie sur les protocoles qu'il expose, essentiellement SNMP. Les agents (Zabbix, NSClient++) sont réservés aux serveurs, et le journal Sécurité est propre à Windows." },
      { q: "Sur SRV-LNX01, la mémoire « utilisée » affiche 92 %. Que regardez-vous avant de vous alarmer ?", choix: ["La mémoire disponible (le cache est récupérable)", "La température du processeur mesurée par la carte mère", "L'écart de l'horloge par rapport au serveur NTP de référence", "Le nombre de redémarrages depuis un mois"], bonne: 0, explication: "Sous Linux, une grande partie de la mémoire « utilisée » sert de cache et peut être libérée à tout moment. L'indicateur pertinent est la mémoire disponible, complété par l'usage du swap. La température, l'heure et les redémarrages ne renseignent pas sur le manque de mémoire." },
      { q: "Sur quel intervalle de la durée d'un incident la supervision agit-elle d'abord ?", choix: ["Le MTTD", "Le MTBF", "Le nombre de serveurs", "Le SLA"], bonne: 0, explication: "La supervision réduit d'abord le temps de détection (MTTD) : on n'attend plus l'appel d'un utilisateur. L'historique des mesures raccourcit ensuite le diagnostic, donc le MTTR. Le MTBF mesure la fiabilité, et le SLA est un engagement contractuel." },
      { q: "Avec des moyens limités, par quels éléments commencez-vous la supervision de Transports Durand ?", choix: ["Les niveaux de toner de toutes les imprimantes du siège et de l'agence", "Les postes de travail, un par un, avec un agent sur chacun", "Les bornes Wi-Fi invités, très visibles des visiteurs", "Le réseau : routeurs, liaison inter-sites, accès Internet"], bonne: 3, explication: "On priorise à partir des services métier : sans le réseau (routeurs, liaison inter-sites, accès Internet), plus rien ne fonctionne sur aucun des deux sites. Imprimantes, bornes invités et postes viennent en dernier ; les postes sont plutôt suivis par l'outil de gestion de parc." },
      { q: "Comment être prévenu si le serveur de supervision SRV-SUP01 lui-même tombe ?", choix: ["Le faire surveiller par un outil léger installé ailleurs", "Ce n'est pas nécessaire : un serveur de supervision ne tombe jamais en panne", "Lui faire surveiller ses propres services avec son agent local", "Consulter ses journaux une fois par mois"], bonne: 0, explication: "Un serveur en panne ne peut pas signaler sa propre panne : il faut un second outil sur une autre machine (Uptime Kuma, service externe), ou un message quotidien « je suis vivant » dont l'absence alerte. Sans cela, le silence passe pour une bonne nouvelle." }
    ]
  },
  tp: {
    titre: "Mesurer, fixer des seuils et calculer une disponibilité sur une VM Debian",
    duree: "1 h 30",
    objectif: "Relever à la main les indicateurs essentiels d'un serveur Linux, les comparer à des seuils à deux niveaux, puis mesurer la disponibilité réelle d'une liaison pendant une coupure simulée et la calculer à partir d'un historique.",
    materiel: [
      "VirtualBox 7 (ou Hyper-V) sur votre poste",
      "Une VM Debian 13 sans interface graphique (2 Go de mémoire, 20 Go de disque), carte réseau en mode NAT, avec un compte membre du groupe sudo",
      "Un tableur ou un éditeur de texte pour la fiche de supervision"
    ],
    etapes: [
      { titre: "Relever les indicateurs du serveur", html: `
<p>Connectez-vous à la VM et relevez, pour chacun, la valeur actuelle :</p>
<pre><code class="lang-bash">uptime                     # temps écoulé depuis le démarrage et charge (load average)
nproc                      # nombre de cœurs, pour interpréter la charge
free -h                    # repérez la colonne « available » (disponible)
df -h -x tmpfs             # occupation des systèmes de fichiers
df -i /                    # occupation des inodes
systemctl is-active ssh    # état d'un service essentiel
timedatectl                # horloge synchronisée ou non
journalctl -p err -b --no-pager | tail -n 20   # erreurs depuis le démarrage</code></pre>
<p>Notez la charge rapportée au nombre de cœurs, la mémoire <strong>disponible</strong> (et non « utilisée »), le pourcentage d'occupation de la racine et la ligne <code>System clock synchronized</code>.</p>` },
      { titre: "Mesurer un service vu de l'utilisateur", html: `
<p>Installez un serveur web de test et l'outil <code>curl</code>, puis mesurez le code de réponse et le temps de réponse de la page d'accueil :</p>
<pre><code class="lang-bash">sudo apt update
sudo apt install -y nginx curl
curl -s -o /dev/null -w '%{http_code} %{time_total}&#92;n' http://127.0.0.1/</code></pre>
<p>La réponse attendue est du type <code>200 0.001234</code> (code HTTP, puis durée en secondes). Arrêtez nginx avec <code>sudo systemctl stop nginx</code>, relancez la commande <code>curl</code> et notez le résultat (code <code>000</code> : aucune réponse). Redémarrez nginx. Expliquez pourquoi cette mesure fonctionnelle est plus parlante que la seule présence du processus.</p>` },
      { titre: "Écrire un contrôle d'occupation à deux seuils", html: `
<p>Créez le fichier <code>~/etat-disque.sh</code> :</p>
<pre><code class="lang-bash">#!/usr/bin/env bash
# etat-disque.sh POINT_DE_MONTAGE AVERT CRIT : affiche l'état d'occupation d'un système de fichiers
pct=$(df --output=pcent "$1" 2&gt;/dev/null | tail -n 1 | tr -dc '0-9')
if [ -z "$pct" ]; then
    echo "UNKNOWN - impossible de mesurer $1"
elif [ "$pct" -ge "$3" ]; then
    echo "CRITICAL - $1 occupé à $pct %"
elif [ "$pct" -ge "$2" ]; then
    echo "WARNING - $1 occupé à $pct %"
else
    echo "OK - $1 occupé à $pct %"
fi</code></pre>
<pre><code class="lang-bash">chmod +x ~/etat-disque.sh
~/etat-disque.sh / 85 95
~/etat-disque.sh /inexistant 85 95</code></pre>
<p>La seconde commande doit afficher <code>UNKNOWN</code> : la mesure est impossible, ce qui n'est pas un état normal.</p>` },
      { titre: "Franchir les seuils sur un disque de test", html: `
<p>Pour ne pas remplir le vrai disque, créez un petit système de fichiers en mémoire de 100 Mo et remplissez-le progressivement :</p>
<pre><code class="lang-bash">sudo mkdir -p /mnt/essai
sudo mount -t tmpfs -o size=100M tmpfs /mnt/essai
sudo fallocate -l 70M /mnt/essai/f1 &amp;&amp; ~/etat-disque.sh /mnt/essai 85 95
sudo fallocate -l 18M /mnt/essai/f2 &amp;&amp; ~/etat-disque.sh /mnt/essai 85 95
sudo fallocate -l 9M /mnt/essai/f3 &amp;&amp; ~/etat-disque.sh /mnt/essai 85 95
sudo rm /mnt/essai/f3 &amp;&amp; ~/etat-disque.sh /mnt/essai 85 95</code></pre>
<p>Relevez les états successifs (OK, WARNING, CRITICAL, puis WARNING). Avec un retour à la normale sous 90 % (hystérésis), quel état faudrait-il afficher après la suppression de <code>f3</code> ? Démontez enfin le disque de test : <code>sudo umount /mnt/essai</code>.</p>` },
      { titre: "Mesurer la disponibilité pendant une coupure", html: `
<p>Créez la sonde <code>~/sonde-ping.sh</code>, qui interroge une cible toutes les cinq secondes et conserve l'historique :</p>
<pre><code class="lang-bash">#!/usr/bin/env bash
# sonde-ping.sh CIBLE DUREE_EN_SECONDES FICHIER_JOURNAL
cible=$1
fin=$(( $(date +%s) + $2 ))
while [ "$(date +%s)" -lt "$fin" ]; do
    if ping -c 1 -W 1 "$cible" &gt; /dev/null 2&gt;&amp;1; then
        etat=OK
    else
        etat=ECHEC
    fi
    echo "$(date '+%F %T') $etat" &gt;&gt; "$3"
    sleep 5
done</code></pre>
<pre><code class="lang-bash">chmod +x ~/sonde-ping.sh
~/sonde-ping.sh 10.0.2.2 600 ~/sonde.log &amp;</code></pre>
<p>L'adresse 10.0.2.2 est la passerelle du réseau NAT de VirtualBox (avec Hyper-V, utilisez la passerelle affichée par <code>ip route</code>). Après trois minutes, dans les paramètres réseau de la VM en cours d'exécution, décochez « Câble branché » pendant une minute, puis recochez-le. Attendez la fin des dix minutes.</p>` },
      { titre: "Calculer la disponibilité mesurée", html: `
<pre><code class="lang-bash">grep -c ECHEC ~/sonde.log
awk '{n++} $3=="OK" {ok++} END {print "mesures :", n, "- réussies :", ok, "- disponibilité :", sprintf("%.2f", 100*ok/n), "%"}' ~/sonde.log</code></pre>
<p>Avec environ 110 mesures dont une dizaine en échec, vous obtenez une disponibilité de l'ordre de 90 %. Comparez avec le calcul théorique : 1 minute de coupure sur 10, soit 90 %. Expliquez l'écart éventuel : une sonde ne voit rien entre deux mesures, et une mesure en échec dure plus longtemps qu'une mesure réussie (délai d'attente d'une seconde).</p>` },
      { titre: "Rédiger la fiche de supervision du serveur", html: `
<p>Rédigez un tableau à cinq colonnes : indicateur, valeur relevée, seuil d'avertissement, seuil critique (avec persistance), mode de collecte envisagé (agent, sans agent, passif). Incluez au moins : charge rapportée aux cœurs, mémoire disponible, occupation de la racine (en % et en Go), inodes, service ssh, page web (code et temps de réponse), synchronisation de l'heure.</p>
<p>Ajoutez une ligne de conclusion : si la coupure mesurée se produisait chaque jour, quelle serait la disponibilité mensuelle (30 jours) du lien, et quel SLA courant (99 %, 99,5 %, 99,9 %) serait respecté ?</p>` }
    ],
    verification: [
      "Les valeurs de l'étape 1 sont relevées, avec la mémoire disponible et la charge rapportée au nombre de cœurs",
      "La mesure curl renvoie 200 avec nginx démarré et 000 avec nginx arrêté",
      "Le script etat-disque.sh affiche successivement OK, WARNING, CRITICAL puis WARNING sur /mnt/essai, et UNKNOWN sur un point de montage inexistant",
      "Le fichier sonde.log contient des lignes ECHEC correspondant à la minute de coupure, et la disponibilité calculée est proche de 90 %",
      "La fiche de supervision donne deux seuils et un mode de collecte pour chaque indicateur, et la conclusion chiffrée est juste (une minute par jour sur 30 jours = 30 minutes, soit environ 99,93 %, donc 99,9 % respecté de justesse)"
    ],
    pourAllerPlusLoin: `
<p>Programmez la sonde pour qu'elle tourne en continu sur une autre cible (une adresse externe) pendant une journée, puis calculez la disponibilité heure par heure avec <code>awk</code> en regroupant les lignes sur les treize premiers caractères de la date. Vous obtenez une première courbe de métrologie. Les outils du chapitre m14-c03 automatisent exactement ce travail : collecte, stockage de l'historique, comparaison aux seuils et alerte.</p>`
  }
});

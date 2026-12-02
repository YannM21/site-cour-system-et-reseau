COURSE.registerExos({
  id: "m14-c04",
  exercices: [
    {
      titre: "Alerte ou information ? Gravité, canal et délai",
      niveau: 1,
      enonce: `
<p>À partir de la politique d'alerte de Transports Durand (information : tableau de bord ; avertissement : ticket, dans la journée ; moyen : courriel et ticket, 2 heures ouvrées ; haut : SMS à la permanence, 30 minutes ; désastre : appel, 15 minutes), classez chacune des situations suivantes. Pour chacune, dites aussi si elle doit produire une notification.</p>
<ol>
  <li>Le redémarrage planifié de SRV-FIC01 après les mises à jour s'est terminé normalement.</li>
  <li>Le certificat TLS de l'application de suivi des tournées expire dans 28 jours.</li>
  <li>Le processeur de SRV-LNX01 a atteint 80 % pendant deux minutes.</li>
  <li>La sauvegarde rsnapshot de la nuit est en échec.</li>
  <li>RT-GRE-01 ne répond plus : l'agence de Grenoble est coupée du siège.</li>
  <li>L'accès Internet du siège est coupé à 8 h 15.</li>
  <li>SRV-DC02 est injoignable, SRV-DC01 fonctionne.</li>
  <li>Le disque du dépôt de SRV-SAV01 sera plein dans six heures au rythme actuel.</li>
</ol>`,
      correction: `
<table>
  <thead><tr><th>Situation</th><th>Gravité</th><th>Traitement</th></tr></thead>
  <tbody>
    <tr><td>1. Redémarrage planifié terminé</td><td>Information</td><td>Tableau de bord seulement : aucune action humaine n'est attendue, donc pas de notification.</td></tr>
    <tr><td>2. Certificat à 28 jours</td><td>Avertissement</td><td>Ticket créé automatiquement, traité dans la journée : il reste du temps pour le renouveler.</td></tr>
    <tr><td>3. Processeur à 80 % pendant 2 minutes</td><td>Aucune (pas un problème)</td><td>Rien : un pic court est normal. Visible sur les graphiques du technicien, sans déclencheur.</td></tr>
    <tr><td>4. Sauvegarde en échec</td><td>Moyen</td><td>Courriel et ticket, prise en charge en 2 heures ouvrées : le RPO sera dépassé si rien n'est fait avant la nuit suivante (fiche SUP-012).</td></tr>
    <tr><td>5. Grenoble coupée</td><td>Haut</td><td>SMS à la permanence, prise en charge en 30 minutes, escalade si non acquitté. Grâce aux dépendances, c'est la seule alerte de l'agence.</td></tr>
    <tr><td>6. Internet du siège coupé</td><td>Désastre</td><td>Appel ou SMS, 15 minutes. Attention : si le SMS passe par Internet, il ne part pas ; d'où le modem GSM ou un second chemin pour cette gravité.</td></tr>
    <tr><td>7. Un DC sur deux</td><td>Moyen</td><td>La redondance est perdue mais le service est rendu : courriel et ticket, 2 heures ouvrées.</td></tr>
    <tr><td>8. Dépôt plein dans 6 heures</td><td>Haut</td><td>Une action précise et urgente : la sauvegarde de la nuit échouera si personne n'agit. C'est l'exemple type d'alerte bien conçue, sur une projection plutôt que sur un pourcentage.</td></tr>
  </tbody>
</table>
<p>Le critère est toujours le même : une alerte exige une action humaine ; l'urgence et l'impact fixent sa gravité, et la gravité fixe le destinataire, le canal et le délai.</p>`
    },
    {
      titre: "Reconnaître les événements de sécurité Windows",
      niveau: 1,
      enonce: `
<p>Le collecteur WEF de Transports Durand a reçu les événements suivants dans le journal ForwardedEvents. Pour chacun, donnez sa signification et dites s'il justifie une alerte immédiate, une vérification dans la journée ou un simple enregistrement.</p>
<ol>
  <li>4740 sur SRV-DC01 pour le compte <code>j.martin</code>, un lundi à 8 h 40.</li>
  <li>4728 sur SRV-DC01 : <code>l.petit</code> ajouté au groupe Admins du domaine.</li>
  <li>1102 sur SRV-FIC01.</li>
  <li>4624 de type 10 pour <code>adm.dupont</code> sur SRV-DC01, un dimanche à 3 h.</li>
  <li>4767 pour <code>j.martin</code>, dix minutes après le premier événement.</li>
  <li>7045 sur SRV-DC02.</li>
  <li>4720 sur SRV-DC01 un mardi à 10 h, alors qu'un ticket d'arrivée d'un salarié est ouvert.</li>
</ol>
<p>Pourquoi ces événements peuvent-ils ne jamais arriver au collecteur alors que l'abonnement fonctionne ?</p>`,
      correction: `
<ol>
  <li><strong>4740 : compte verrouillé.</strong> Un lundi matin, souvent un mot de passe oublié ou changé pendant le week-end : vérification par le support, et recherche de la machine d'origine (indiquée par le DC émulateur PDC). Des verrouillages en série sur plusieurs comptes seraient en revanche un indice d'attaque.</li>
  <li><strong>4728 : membre ajouté à un groupe de sécurité global</strong>, ici Admins du domaine. <strong>Alerte immédiate</strong> : un utilisateur du service Commercial n'a rien à y faire. C'est l'alerte du cas réel du cours.</li>
  <li><strong>1102 : journal d'audit effacé.</strong> Presque toujours suspect : <strong>alerte critique</strong>. La copie centralisée des événements antérieurs devient la seule trace.</li>
  <li><strong>4624 type 10 : ouverture de session par bureau à distance réussie</strong>, d'un compte d'administration hors des heures. À <strong>vérifier immédiatement</strong> auprès de l'intéressé ; sans explication, on traite l'incident comme une compromission du compte.</li>
  <li><strong>4767 : compte déverrouillé.</strong> Traçabilité de l'action du support, cohérente avec le verrouillage du point 1 : simple enregistrement.</li>
  <li><strong>7045 : nouveau service installé</strong>, sur un contrôleur de domaine. Méthode classique de persistance d'un attaquant : <strong>alerte</strong>, sauf si une intervention planifiée l'explique (mise à jour d'un logiciel, déploiement de l'agent de supervision).</li>
  <li><strong>4720 : compte utilisateur créé.</strong> Cohérent avec le ticket d'arrivée : vérification dans la journée (le ticket et le nom du compte concordent-ils ?), sans alerte.</li>
</ol>
<p>Ces événements ne sont <strong>produits</strong> que si la stratégie d'audit avancée les active (gestion des comptes, ouvertures de session, modifications de groupes) ; on le vérifie avec <code>auditpol /get /category:*</code>. Pour le journal Sécurité, le compte Service réseau doit en outre être membre du groupe Lecteurs des journaux d'événements, et la requête XPath de l'abonnement doit inclure ces identifiants.</p>`
    },
    {
      titre: "Escalade, acquittement et maintenance",
      niveau: 2,
      enonce: `
<p>L'action Zabbix « Gravité Haut » de Transports Durand comporte trois étapes : étape 1 à 0 minute (permanence : SMS et ticket) ; étape 2 à 30 minutes, si le problème n'est pas acquitté (adm.dupont : SMS) ; étape 3 à 2 heures, si le problème n'est pas acquitté (direction : appel). Les messages de rétablissement sont envoyés à tous ceux qui ont été prévenus.</p>
<p>Le problème « SRV-FIC01 injoignable » s'ouvre à 2 h 00. Pour chaque scénario, listez les messages envoyés et leur heure.</p>
<ol>
  <li>Le technicien de permanence acquitte à 2 h 20 et rétablit le service à 3 h 05.</li>
  <li>Il acquitte à 2 h 45 et rétablit le service à 3 h 30.</li>
  <li>Personne n'acquitte ; le serveur revient tout seul à 3 h 10.</li>
</ol>
<p>Une période de maintenance récurrente couvre SRV-FIC01 le deuxième mercredi du mois de 22 h à 23 h. En décembre 2026, quelle date est concernée ? Le redémarrage commence à 22 h 50 et le serveur ne revient qu'à 23 h 20 : que se passe-t-il ? Quelle erreur de rédaction de l'acquittement faut-il enfin éviter ?</p>`,
      correction: `
<ol>
  <li>2 h 00 : SMS et ticket à la permanence (étape 1). Acquittement à 2 h 20 : les étapes 2 et 3, conditionnées à l'absence d'acquittement, ne partent pas. 3 h 05 : message de rétablissement à la permanence.</li>
  <li>2 h 00 : étape 1. 2 h 30 : SMS à adm.dupont (non acquitté à ce moment). Acquittement à 2 h 45 : l'étape 3 ne part pas. 3 h 30 : rétablissement envoyé à la permanence et à adm.dupont.</li>
  <li>2 h 00 : étape 1 ; 2 h 30 : étape 2 ; le problème se ferme à 3 h 10, avant l'échéance de 4 h 00 : l'étape 3 ne part jamais. 3 h 10 : rétablissement envoyé à la permanence et à adm.dupont. Le ticket reste à analyser : un serveur qui disparaît une heure et revient seul a un problème (redémarrage inattendu, coupure réseau) qu'il faut comprendre.</li>
</ol>
<p><strong>Maintenance</strong> : le 1<sup>er</sup> décembre 2026 étant un mardi, le premier mercredi est le 2 et le deuxième le <strong>9 décembre 2026</strong>. Le problème s'ouvre vers 22 h 50 pendant la maintenance : il est enregistré, mais sa notification est suspendue. À 23 h 00, la maintenance se termine alors que le problème est toujours actif : les notifications reprennent et la permanence reçoit l'alerte, à juste titre, puisque le redémarrage dure plus longtemps que prévu. La maintenance doit couvrir toute la durée réaliste de l'intervention, mais rester bornée : une maintenance oubliée, c'est un hôte qui n'est plus surveillé.</p>
<p><strong>Acquittement</strong> : il doit dire qui fait quoi (« SRV-FIC01 : redémarrage bloqué sur la mise à jour, intervention en cours, adm.dupont »). Un acquittement vide ou fait « pour arrêter les SMS » sans prise en charge réelle est pire qu'aucun : il stoppe l'escalade alors que personne ne travaille sur le problème. Rappelons qu'il ne ferme pas le problème : seul le retour de la mesure le fait.</p>`
    },
    {
      titre: "Réduire la fatigue d'alerte",
      niveau: 2,
      enonce: `
<p>Lors de la revue hebdomadaire, le rapport des déclencheurs les plus actifs de la semaine donne :</p>
<table>
  <thead><tr><th>Déclencheur</th><th>Notifications</th><th>Action réellement menée</th></tr></thead>
  <tbody>
    <tr><td>Processeur de SRV-SAV01 au-dessus de 90 % (dernière valeur)</td><td>140</td><td>Aucune : compression nocturne des sauvegardes</td></tr>
    <tr><td>Imprimante IMP-SIE-COMPTA : niveau de toner bas</td><td>95</td><td>Commande de toner le jeudi</td></tr>
    <tr><td>Ping des quatre bornes Wi-Fi de Grenoble</td><td>64</td><td>Aucune : coupures de la liaison inter-sites</td></tr>
    <tr><td>Disque C: de SRV-FIC01 à 96 %</td><td>1</td><td>Aucune : « celle-là, on l'a toujours »</td></tr>
    <tr><td>Interface Gi0/1 de SW-SIE-01 : passage up / down</td><td>48</td><td>Aucune</td></tr>
    <tr><td>Problème ouvert depuis 41 jours : sonde de l'onduleur en état inconnu</td><td>0</td><td>Aucune</td></tr>
  </tbody>
</table>
<ol>
  <li>Pour chaque ligne, décidez : corriger la cause, ajuster le déclencheur, ou supprimer ou rétrograder la notification. Justifiez.</li>
  <li>Quelles lignes sont, à vos yeux, les plus dangereuses, alors qu'elles produisent peu de messages ?</li>
  <li>Proposez deux règles à inscrire dans la politique de supervision.</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li><strong>Processeur de SRV-SAV01</strong> : ajuster. Une dernière valeur sans persistance et sans prise en compte du contexte nocturne : 140 messages qui n'appellent aucune action. On exige une persistance longue hors de la plage de compression, ou l'on supprime la notification (le graphique suffit) ; ce qui compte sur ce serveur, ce sont la réussite et la fraîcheur des sauvegardes.</li>
      <li><strong>Toner</strong> : rétrograder en information ou en ticket unique. 95 notifications pour une seule action hebdomadaire : un ticket automatique au premier franchissement suffit.</li>
      <li><strong>Bornes de Grenoble</strong> : ajuster par des <strong>dépendances</strong> vers RT-GRE-01. La cause, la liaison, produira une seule alerte ; sa fréquence de coupure mérite d'ailleurs un ticket auprès de l'opérateur.</li>
      <li><strong>Disque C: de SRV-FIC01</strong> : <strong>corriger la cause</strong> sans attendre (nettoyage, extension du volume). Un disque système à 96 % peut arrêter le serveur ; « on l'a toujours » est le symptôme typique de la fatigue d'alerte.</li>
      <li><strong>Gi0/1 de SW-SIE-01</strong> : <strong>corriger la cause</strong>. Un lien montant qui bat signale un câble, un connecteur ou une négociation défaillants ; une fois réparé, ajouter une persistance ou un délai avant la première notification pour éviter la rafale de messages de rétablissement.</li>
      <li><strong>Sonde de l'onduleur inconnue</strong> : corriger la sonde immédiatement. Depuis 41 jours, l'onduleur n'est plus surveillé du tout.</li>
    </ul>
  </li>
  <li>Le disque C: (une seule notification, ignorée) et la sonde inconnue de l'onduleur (aucune notification). Ce sont exactement les signaux noyés dans le bruit dont parle le cas réel des cliniques, où l'alerte de batterie d'onduleur s'est perdue avant une coupure électrique.</li>
  <li>Règles possibles :
    <ul>
      <li>chaque notification doit être actionnable : si la réponse à « qu'ai-je fait ? » est « rien », la notification est supprimée ou rétrogradée ;</li>
      <li>aucun problème ne reste ouvert sans acquittement ni ticket ; un problème qui ne sera pas corrigé est documenté et son déclencheur ajusté ;</li>
      <li>une revue hebdomadaire de quinze minutes des dix déclencheurs les plus bavards.</li>
    </ul>
  </li>
</ol>`
    },
    {
      titre: "Chiffrer, trier et conserver les journaux",
      niveau: 2,
      enonce: `
<p>Un collègue a préparé la centralisation chiffrée. Sur SRV-SUP01, il a ajouté au fichier de réception le pilote <code>gtls</code> et l'écoute TLS sur 6514, et créé le fichier <code>/etc/rsyslog.d/20-tri.conf</code> :</p>
<pre><code class="lang-text">if $fromhost-ip != "127.0.0.1" and ($syslogfacility-text == "auth" or $syslogfacility-text == "authpriv") then {
    action(type="omfile" file="/var/log/distant/authentification.log")
}</code></pre>
<p>Sur SRV-LNX01, l'action de transfert contient :</p>
<pre><code class="lang-text">*.* action(type="omfwd" target="10.10.10.40" port="6514" protocol="tcp"
           StreamDriver="gtls" StreamDriverMode="1" StreamDriverAuthMode="anon"
           queue.type="LinkedList" queue.filename="vers_sup01_tls"
           queue.saveOnShutdown="on" action.resumeRetryCount="-1")</code></pre>
<ol>
  <li>Le fichier <code>authentification.log</code> reste vide. Pourquoi ? Corrigez.</li>
  <li>Quelle faiblesse présente la configuration du client ? Réécrivez les lignes concernées.</li>
  <li>Le serveur est en mode <code>anon</code> : qu'est-ce que cela permet, et que faudrait-il pour exiger un certificat de chaque client ?</li>
  <li>Quarante sources produisent en moyenne 30 Mo de journaux par jour. Estimez le volume annuel avant compression, puis après une compression qui divise le volume par cinq à dix. La politique conserve un an : quelles commandes de purge planifiez-vous ?</li>
</ol>`,
      correction: `
<ol>
  <li>rsyslog lit les fichiers de <code>/etc/rsyslog.d/</code> par <strong>ordre alphabétique</strong>. <code>20-tri.conf</code> est lu après <code>10-reception.conf</code>, dont la règle générale range chaque message distant dans le fichier de sa machine puis exécute <code>stop</code> : le traitement s'arrête, et la règle de tri ne voit jamais les messages distants. Correction : renommer le fichier en <code>08-tri.conf</code>, puis <code>sudo rsyslogd -N1</code> et <code>sudo systemctl restart rsyslog</code>. Sans <code>stop</code> dans la règle de tri, les messages d'authentification continuent ensuite vers le fichier de leur machine : ils se trouvent aux deux endroits, ce qui est voulu.</li>
  <li>En mode <code>anon</code>, le client chiffre mais <strong>ne vérifie pas l'identité du serveur</strong> : un faux serveur placé sur le chemin recevrait les journaux. On impose la vérification du certificat par l'autorité interne et du nom attendu :
<pre><code class="lang-text">global(DefaultNetstreamDriverCAFile="/etc/rsyslog.d/tls/ca-durand.pem")
*.* action(type="omfwd" target="srv-sup01.ad.durand-transports.example" port="6514" protocol="tcp"
           StreamDriver="gtls" StreamDriverMode="1"
           StreamDriverAuthMode="x509/name"
           StreamDriverPermittedPeers="srv-sup01.ad.durand-transports.example"
           queue.type="LinkedList" queue.filename="vers_sup01_tls"
           queue.saveOnShutdown="on" action.resumeRetryCount="-1")</code></pre>
    La cible devient le nom complet, celui que porte le certificat du serveur et que vérifie <code>StreamDriverPermittedPeers</code>. Le paquet <code>rsyslog-gnutls</code> doit être installé des deux côtés.</li>
  <li><code>anon</code> côté serveur accepte <strong>tout client</strong> capable de parler TLS : le transport est chiffré, mais n'importe quelle machine peut envoyer des messages. Pour exiger un certificat de chaque client, on passe le module <code>imtcp</code> en mode <code>x509/name</code> avec la liste des noms autorisés, ce qui impose un certificat par machine émise par l'autorité interne (voir m13-c04).</li>
  <li>40 × 30 Mo = 1 200 Mo, soit <strong>1,2 Go par jour</strong> ; × 365 = environ <strong>438 Go par an</strong> avant compression ; après compression, entre 438 / 10 ≈ <strong>44 Go</strong> et 438 / 5 ≈ <strong>88 Go</strong>. Purge quotidienne, par exemple dans <code>/usr/local/sbin/purge-journaux.sh</code> planifié par un timer systemd ou par cron (voir m04-c05) :
<pre><code class="lang-bash">#!/usr/bin/env bash
set -euo pipefail
RACINE=/var/log/distant
find "$RACINE" -type f -name '*.log' -mtime +7 -exec gzip -9 {} +
find "$RACINE" -type f -name '*.log.gz' -mtime +365 -delete</code></pre>
    Compression à 7 jours, suppression à un an, conformément à la politique et aux recommandations de la CNIL (six mois à un an). Les journaux restent protégés : accès réservé à des administrateurs nominatifs, sauvegarde vers un stockage en ajout seul.</li>
</ol>`
    },
    {
      titre: "Reconstituer une intrusion à partir des journaux centralisés",
      niveau: 3,
      enonce: `
<p>Lundi 23 novembre 2026, à 8 h, en consultant le collecteur et SRV-SUP01, vous découvrez les traces suivantes de la nuit du vendredi 20 au samedi 21 (extraits ; SRV-FIC01 et les DC transfèrent leur journal Sécurité et l'événement 7045 vers le collecteur ; aucune règle d'alerte n'était encore active).</p>
<p>Extrait de <code>Get-WinEvent -LogName ForwardedEvents</code>, résumé :</p>
<table>
  <thead><tr><th>Heure</th><th>Machine</th><th>ID</th><th>Détail</th></tr></thead>
  <tbody>
    <tr><td>02:41 à 02:46</td><td>SRV-DC01</td><td>4625</td><td>37 échecs, sur 23 comptes différents, adresse source 10.10.20.117</td></tr>
    <tr><td>02:44</td><td>SRV-DC01</td><td>4740</td><td>Compte l.petit verrouillé, appelant PC-SIE-012</td></tr>
    <tr><td>02:52</td><td>SRV-DC01</td><td>4624</td><td>Type 3, compte svc-impression (compte de service d'une ancienne application), source 10.10.20.117</td></tr>
    <tr><td>02:58</td><td>SRV-DC01</td><td>4728</td><td>svc-impression ajouté à Admins du domaine, par svc-impression</td></tr>
    <tr><td>03:05</td><td>SRV-FIC01</td><td>7045</td><td>Service « WinUpdSvc » installé, binaire dans C:&#92;Users&#92;Public</td></tr>
    <tr><td>03:07</td><td>SRV-FIC01</td><td>1102</td><td>Journal d'audit effacé</td></tr>
  </tbody>
</table>
<p>Extrait de <code>/var/log/distant/authentification.log</code> sur SRV-SUP01 (exemple représentatif) :</p>
<pre class="terminal">2026-11-21T02:47:13.512301+01:00 SRV-LNX01 sshd-session[2231]: Invalid user admin from 10.10.20.117 port 51234
2026-11-21T02:47:15.118644+01:00 SRV-LNX01 sshd-session[2231]: Failed password for invalid user admin from 10.10.20.117 port 51234 ssh2
2026-11-21T02:48:02.774019+01:00 SRV-LNX01 sshd-session[2240]: Failed password for root from 10.10.20.117 port 51260 ssh2</pre>
<ol>
  <li>Reconstituez la chronologie de l'attaque, phase par phase.</li>
  <li>Parmi les règles de corrélation du cours, lesquelles auraient produit une alerte, et à quelle heure au plus tôt ?</li>
  <li>Quelles sont vos premières actions ce lundi matin ?</li>
  <li>Qu'aurait-on perdu sans centralisation ? Pourquoi la corrélation de ces trois sources est-elle fiable ici ?</li>
  <li>Proposez les alertes à mettre en place, avec leur gravité et leur canal, et la requête XPath d'un abonnement qui couvre ces événements sur les serveurs.</li>
</ol>`,
      correction: `
<ol>
  <li>Chronologie :
    <ul>
      <li><strong>02:41 à 02:48 – reconnaissance et attaque des mots de passe</strong> depuis 10.10.20.117, l'adresse habituelle de PC-SIE-012, le poste partagé du siège : une pulvérisation de mots de passe (beaucoup de comptes, peu d'essais chacun) contre le domaine, qui verrouille au passage l.petit, puis des essais SSH sur SRV-LNX01 (<code>admin</code>, <code>root</code>) ;</li>
      <li><strong>02:52 – accès</strong> : ouverture de session réseau réussie avec svc-impression, un ancien compte de service au mot de passe faible ;</li>
      <li><strong>02:58 – élévation de privilèges</strong> : le compte s'ajoute lui-même à Admins du domaine (il disposait donc déjà de droits excessifs) ;</li>
      <li><strong>03:05 – persistance</strong> : installation d'un service sur SRV-FIC01, binaire dans un dossier public ;</li>
      <li><strong>03:07 – effacement des traces</strong> locales sur SRV-FIC01.</li>
    </ul>
  </li>
  <li>Règles du cours :
    <ul>
      <li>« des 4625 sur de nombreux comptes différents depuis une même adresse » : dès <strong>02:41-02:46</strong>, selon le seuil retenu ; la règle « plus de dix 4625 pour un même compte en cinq minutes » ne se déclenche pas forcément, car l'attaquant répartit ses essais ;</li>
      <li>« tout 4728, 4732 ou 4756 concernant un groupe d'administration » : <strong>02:58</strong>, la plus nette ;</li>
      <li>« tout 7045 » (ici sur un serveur membre ; la règle du cours vise les DC, mais un service dans C:&#92;Users&#92;Public est suspect partout) : 03:05 ;</li>
      <li>« tout 1102 » : <strong>03:07</strong>.</li>
    </ul>
    Avec ces règles et une permanence, l'alerte de 02:58 laissait la possibilité d'agir avant la persistance, comme dans le cas réel du cours.</li>
  <li>Premières actions : traiter l'événement comme un <strong>incident de sécurité</strong> et prévenir le responsable ; <strong>isoler</strong> PC-SIE-012 et SRV-FIC01 du réseau sans les éteindre (préserver les traces) ; <strong>désactiver</strong> svc-impression et le retirer d'Admins du domaine ; vérifier les autres groupes d'administration et les comptes créés récemment (4720) ; arrêter et analyser le service WinUpdSvc ; changer les mots de passe des comptes d'administration ; <strong>préserver</strong> les journaux centralisés (copie, accès restreint) ; faire appel au prestataire de sécurité. Vérifier aussi qu'aucun accès SSH n'a réussi sur SRV-LNX01.</li>
  <li>Sans centralisation, le 1102 aurait effacé l'historique de SRV-FIC01, dont le 7045 ; le journal Sécurité du DC, de taille réduite, aurait pu être écrasé avant lundi ; les journaux de sshd seraient dispersés. La corrélation est fiable parce que toutes les machines sont synchronisées par NTP sur les DC et que les horodatages sont complets (date, fuseau, fractions de seconde) : les trois sources se placent sur une même ligne de temps.</li>
  <li>Alertes proposées :
    <ul>
      <li>ajout à un groupe d'administration (4728, 4732, 4756) : <strong>désastre</strong>, appel ou SMS à toute heure ;</li>
      <li>journal effacé (1102) : <strong>désastre</strong> ;</li>
      <li>nouveau service (7045) sur un DC ou un serveur : <strong>haut</strong>, SMS ;</li>
      <li>rafale de 4625 sur de nombreux comptes depuis une même adresse, ou rafale d'échecs sshd : <strong>haut</strong> ;</li>
      <li>compte verrouillé (4740) isolé : information ou ticket.</li>
    </ul>
    Requête de l'abonnement, ciblant les contrôleurs de domaine et le groupe des serveurs membres :
<pre><code class="lang-text">&lt;QueryList&gt;
  &lt;Query Id="0" Path="Security"&gt;
    &lt;Select Path="Security"&gt;*[System[(EventID=4624 or EventID=4625 or EventID=4740 or EventID=4720 or EventID=4728 or EventID=4732 or EventID=4756 or EventID=1102)]]&lt;/Select&gt;
  &lt;/Query&gt;
  &lt;Query Id="1" Path="System"&gt;
    &lt;Select Path="System"&gt;*[System[(EventID=7045)]]&lt;/Select&gt;
  &lt;/Query&gt;
&lt;/QueryList&gt;</code></pre>
    L'ajout de 4624 augmente fortement le volume (chaque ouverture de session) : on agrandit le journal ForwardedEvents en conséquence. À terme, ces règles relèvent d'un SIEM comme Wazuh, dont les règles prêtes à l'emploi reconnaissent ces identifiants.</li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Selon le principe de conception du cours, quand une situation doit-elle produire une alerte ?", choix: ["Quand elle exige une action humaine", "Dès qu'un indicateur change de valeur", "Quand le processeur dépasse 80 %", "Uniquement la nuit"], bonne: 0, explication: "Une alerte est une demande d'action : si personne n'a rien à faire en la recevant, c'est une information, qui a sa place sur un tableau de bord ou dans un rapport. Une alerte sans action alimente la fatigue d'alerte." },
      { q: "Le certificat de l'intranet expire dans 30 jours. Quel traitement prévoit la politique de Transports Durand ?", choix: ["Un appel téléphonique à la permanence", "Un SMS au responsable informatique", "Un ticket automatique, traité dans la journée ouvrée", "Aucun : l'information figure sur le tableau de bord"], bonne: 2, explication: "C'est un avertissement : il faut agir, sans urgence. Le ticket automatique trace la demande et son traitement. SMS et appel sont réservés aux gravités Haut et Désastre." },
      { q: "Le technicien de permanence acquitte un problème de gravité Haut. Quel est l'effet ?", choix: ["Le problème est fermé et le déclencheur désactivé", "L'escalade s'arrête ; le problème reste ouvert", "L'hôte passe en période de maintenance", "Les messages de rétablissement sont supprimés"], bonne: 1, explication: "Acquitter signale « je l'ai vu, je m'en occupe » : l'escalade s'arrête et les collègues le voient. Le problème reste ouvert jusqu'au retour de la mesure sous le seuil ; aucune maintenance n'est déclarée." },
      { q: "Pendant une période de maintenance déclarée sur SRV-FIC01, que devient un problème qui apparaît ?", choix: ["Il n'est pas enregistré du tout", "Il est enregistré, mais sa notification est suspendue", "Il est envoyé à la direction", "Il ferme automatiquement l'hôte"], bonne: 1, explication: "Pendant la maintenance, les problèmes peuvent être enregistrés mais les notifications sont suspendues. Si le problème dure au-delà de la fin de la maintenance, les notifications reprennent." },
      { q: "Un déclencheur bat et envoie des dizaines de messages de rétablissement par nuit. Quelle est la bonne réponse ?", choix: ["Supprimer les messages de rétablissement pour toutes les gravités", "Désactiver le déclencheur", "Corriger le déclencheur (persistance, hystérésis)", "Passer sa gravité à Désastre"], bonne: 2, explication: "Les messages de rétablissement sont précieux : ils disent au technicien si le problème s'est résolu. On traite la cause du bruit, c'est-à-dire le déclencheur trop sensible. Le désactiver ferait perdre la surveillance." },
      { q: "Quel constat est un symptôme de fatigue d'alerte ?", choix: ["Une quinzaine de notifications par jour, toutes traitées", "Une revue hebdomadaire des déclencheurs bavards", "Des notifications acquittées avec un message explicite", "Une règle de messagerie qui range les alertes dans un dossier rarement ouvert"], bonne: 3, explication: "Ranger automatiquement les alertes dans un dossier consulté « quand on a le temps » est le symptôme du cas réel des cliniques. Les trois autres réponses décrivent au contraire une supervision saine." },
      { q: "Pour réduire le bruit, sur quoi le cours recommande-t-il d'alerter en priorité ?", choix: ["Sur chaque cause possible : processeur, mémoire, disque", "Sur les symptômes vus par l'utilisateur", "Sur tous les éléments des modèles, avec leurs seuils par défaut", "Uniquement sur les journaux de sécurité"], bonne: 1, explication: "On alerte sur le symptôme (le service ne répond pas) et l'on garde les causes visibles sur le tableau de bord pour le diagnostic. Alerter sur toutes les causes, avec des seuils non réfléchis, multiplie les notifications sans action." },
      { q: "Que contient le tableau de bord destiné à la direction ?", choix: ["Les graphiques détaillés de chaque serveur, actualisés toutes les secondes", "La liste des problèmes non acquittés", "Les journaux récents des contrôleurs de domaine", "Disponibilité mensuelle, incidents, tendances"], bonne: 3, explication: "La direction veut savoir si le service rendu est conforme aux engagements : disponibilité par rapport à l'objectif, incidents marquants, tendances avec leur échéance, en rapport mensuel. Les problèmes actifs vont à l'écran d'exploitation, les détails au technicien." },
      { q: "Les alertes de gravité Désastre partent par SMS via un service sur Internet. Quel est le risque ?", choix: ["Aucun : un SMS arrive toujours", "L'alerte annonçant la coupure ne part pas", "Les SMS ne peuvent pas contenir le nom de l'hôte", "Zabbix ne sait pas envoyer de SMS"], bonne: 1, explication: "Une alerte qui dépend du composant en panne ne part pas. Pour les gravités les plus fortes, un modem GSM relié à SRV-SUP01 ou un second chemin d'envoi est la seule garantie." },
      { q: "Sur quel port syslog sur TLS est-il reçu par SRV-SUP01 ?", choix: ["UDP 514", "TCP 514", "TCP 6514", "TCP 5985"], bonne: 2, explication: "Syslog sur TLS utilise TCP 6514 (RFC 5425). UDP et TCP 514 transportent du syslog en clair ; 5985 est le port de WinRM en HTTP, utilisé par WEF." },
      { q: "Côté client rsyslog, que garantit StreamDriverAuthMode=\"x509/name\" avec StreamDriverPermittedPeers ?", choix: ["Que le client présente lui aussi son propre certificat au serveur", "Que les messages sont compressés", "Le serveur prouve son identité (autorité et nom)", "Que seuls les messages auth sont envoyés"], bonne: 2, explication: "Le client vérifie l'autorité qui a signé le certificat du serveur et le nom qu'il porte : un faux serveur ne peut pas recevoir les journaux. Exiger un certificat des clients se règle côté serveur, sur imtcp." },
      { q: "Une règle de tri placée dans /etc/rsyslog.d/20-tri.conf ne reçoit jamais les messages distants. Pourquoi ?", choix: ["Lecture alphabétique : le stop de 10-reception.conf a déjà agi", "rsyslog ne lit que les fichiers dont le nom commence par le chiffre 0", "Le tri n'est possible qu'en TLS", "Le fichier doit s'appeler rsyslog.conf"], bonne: 0, explication: "Les fichiers de /etc/rsyslog.d sont lus par ordre alphabétique ; la règle générale de 10-reception.conf range les messages distants puis exécute stop. Une règle placée après ne les voit plus : c'est pourquoi le cours numérote le fichier de tri 08." },
      { q: "Le collecteur reçoit un événement 1102 de SRV-FIC01. Que signifie-t-il ?", choix: ["Un compte a été verrouillé", "Un nouveau service a été installé", "Le journal d'audit a été effacé", "Une ouverture de session a échoué"], bonne: 2, explication: "1102 signale l'effacement du journal d'audit : presque toujours suspect, il justifie une alerte critique. Le verrouillage est 4740, le nouveau service 7045 (journal Système) et l'échec d'ouverture de session 4625." },
      { q: "Une PME veut une plateforme libre qui détecte les attaques avec un agent sur les serveurs, contrôle l'intégrité des fichiers et reconnaît les événements Windows. Que choisit-elle ?", choix: ["Wazuh", "rsyslog seul", "Grafana", "Uptime Kuma"], bonne: 0, explication: "Wazuh, dérivé d'OSSEC, est un SIEM libre avec agent, règles de détection prêtes à l'emploi, contrôle d'intégrité et détection de vulnérabilités. rsyslog collecte sans analyser, Grafana visualise, Uptime Kuma surveille la disponibilité." }
    ]
  },
  tp: {
    titre: "Alertes avec escalade, tableau de bord et journaux chiffrés en TLS",
    duree: "3 h",
    objectif: "Configurer dans Zabbix un canal de notification de laboratoire, une action avec escalade et acquittement, une période de maintenance et un tableau de bord d'exploitation, puis chiffrer en TLS le transfert rsyslog de SRV-LNX01 vers SRV-SUP01, trier les journaux d'authentification et planifier leur conservation.",
    materiel: [
      "Les VM SRV-SUP01 (Zabbix 7.0 installé au TP de m14-c03) et SRV-LNX01 (agent 2 chiffré, rsyslog relayant vers SRV-SUP01 depuis le TP de m14-c02), sur le réseau interne LAB",
      "Un navigateur sur l'hôte pour l'interface Zabbix",
      "Les commandes openssl de création d'une autorité de laboratoire vues en m13-c04"
    ],
    etapes: [
      { titre: "Créer un canal de notification de laboratoire", html: `
<p>Le laboratoire n'a ni serveur de messagerie ni passerelle SMS : vous allez créer un type de média de type Script qui écrit chaque notification dans un fichier. Sur SRV-SUP01, créez <code>/usr/lib/zabbix/alertscripts/notification-fichier.sh</code> :</p>
<pre><code class="lang-bash">#!/usr/bin/env bash
# notification-fichier.sh DESTINATAIRE SUJET MESSAGE : simule un SMS ou un courriel
echo "$(date '+%F %T') | $1 | $2 | $3" &gt;&gt; /var/log/zabbix/notifications.log</code></pre>
<pre><code class="lang-bash">sudo chmod 755 /usr/lib/zabbix/alertscripts/notification-fichier.sh
grep AlertScriptsPath /etc/zabbix/zabbix_server.conf</code></pre>
<p>Dans l'administration des types de médias, créez « Fichier labo », de type Script, nom du script <code>notification-fichier.sh</code>, avec trois paramètres dans cet ordre : <code>{ALERT.SENDTO}</code>, <code>{ALERT.SUBJECT}</code>, <code>{ALERT.MESSAGE}</code>.</p>` },
      { titre: "Préparer les destinataires", html: `
<p>Créez un utilisateur <code>tech.permanence</code> et ajoutez-lui le média « Fichier labo » avec la valeur d'envoi <code>permanence</code>, actif pour les gravités Haut et Désastre, à toute heure. Ajoutez à <code>adm.dupont</code> le même média avec la valeur d'envoi <code>adm.dupont</code>. Donnez à ces deux utilisateurs un groupe d'utilisateurs ayant au moins la lecture sur le groupe d'hôtes « Serveurs Linux » : un utilisateur ne reçoit de notification que pour les hôtes qu'il a le droit de voir.</p>` },
      { titre: "Configurer l'action et son escalade", html: `
<p>Créez une action de déclencheur « Gravité Haut - Serveurs Linux » : conditions « gravité du déclencheur supérieure ou égale à Haut » et « groupe d'hôtes égal à Serveurs Linux ». Pour le laboratoire, réduisez les délais : durée par défaut d'une étape 2 minutes.</p>
<ul>
  <li>Opération étape 1 : envoyer un message à <code>tech.permanence</code> par « Fichier labo ».</li>
  <li>Opération étape 2 : envoyer un message à <code>adm.dupont</code>, avec la condition « événement non acquitté ».</li>
  <li>Opération de rétablissement : prévenir tous les destinataires déjà notifiés.</li>
</ul>
<p>Vérifiez que le déclencheur <code>nodata(/SRV-LNX01/agent.ping,5m)=1</code> créé au TP de m14-c03 est bien de gravité Haut.</p>` },
      { titre: "Éprouver l'escalade et l'acquittement", html: `
<p>Sur SRV-LNX01, arrêtez l'agent : <code>sudo systemctl stop zabbix-agent2</code>. Sur SRV-SUP01, suivez les notifications :</p>
<pre><code class="lang-bash">sudo tail -f /var/log/zabbix/notifications.log</code></pre>
<p>Environ 5 minutes après l'arrêt, la ligne destinée à <code>permanence</code> apparaît, puis, 2 minutes plus tard, celle destinée à <code>adm.dupont</code>. Redémarrez l'agent et constatez les deux messages de rétablissement. Recommencez en <strong>acquittant</strong> le problème avec un message explicite dès la première notification : la seconde ligne ne doit plus apparaître. Relevez dans l'historique du problème les heures d'ouverture, de notification et d'acquittement.</p>` },
      { titre: "Déclarer une période de maintenance", html: `
<p>Créez une période de maintenance ponctuelle de 15 minutes sur l'hôte SRV-LNX01, avec collecte des données. Pendant cette période, arrêtez de nouveau l'agent : le problème apparaît dans la liste, mais aucune notification n'est écrite. Laissez l'agent arrêté au-delà de la fin de la maintenance et observez la reprise des notifications. Redémarrez l'agent puis supprimez la maintenance.</p>` },
      { titre: "Construire le tableau de bord d'exploitation", html: `
<p>Créez un tableau de bord « Exploitation - siège » de six à huit widgets au plus : problèmes non acquittés (en haut à gauche), disponibilité des hôtes, graphique du processeur et de l'occupation de la racine de SRV-LNX01, dernière valeur de l'élément <code>sauvegarde.rsnapshot</code>, horloge. Réglez un rafraîchissement court. Vérifiez qu'en l'absence de problème le tableau le dit clairement, puis qu'un problème provoqué (arrêt de l'agent) y apparaît immédiatement. Notez ce que vous mettriez à la place sur un rapport mensuel pour la direction.</p>` },
      { titre: "Chiffrer le transfert rsyslog en TLS", html: `
<p>Sur SRV-SUP01, installez <code>rsyslog-gnutls</code> et créez une autorité de laboratoire et le certificat du serveur, comme en m13-c04 :</p>
<pre><code class="lang-bash">sudo apt install -y rsyslog-gnutls
sudo mkdir -p /etc/rsyslog.d/tls &amp;&amp; cd /etc/rsyslog.d/tls
sudo openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -noenc -keyout ca-durand.key -out ca-durand.pem -days 1825 -subj "/O=Transports Durand/CN=Durand AC Labo"
sudo openssl req -new -newkey ec -pkeyopt ec_paramgen_curve:P-256 -noenc -keyout srv-sup01.key -out srv-sup01.csr -subj "/O=Transports Durand/CN=srv-sup01.ad.durand-transports.example" -addext "subjectAltName=DNS:srv-sup01.ad.durand-transports.example"
sudo openssl x509 -req -in srv-sup01.csr -CA ca-durand.pem -CAkey ca-durand.key -CAcreateserial -days 365 -copy_extensions copy -out srv-sup01.pem
sudo chmod 600 srv-sup01.key ca-durand.key</code></pre>
<p>Modifiez <code>/etc/rsyslog.d/10-reception.conf</code> comme dans le cours (bloc <code>global</code> des certificats, UDP 514 conservé, <code>imtcp</code> chargé une seule fois avec le pilote <code>gtls</code> et écoute sur 6514), puis <code>sudo rsyslogd -N1</code>, <code>sudo systemctl restart rsyslog</code> et <code>sudo ss -tlnp | grep 6514</code>.</p>
<p>Sur SRV-LNX01 : installez <code>rsyslog-gnutls</code>, copiez <code>ca-durand.pem</code> (jamais la clé de l'autorité) dans <code>/etc/rsyslog.d/tls/</code>, ajoutez la ligne <code>10.10.10.40 srv-sup01.ad.durand-transports.example</code> à <code>/etc/hosts</code>, remplacez <code>90-vers-sup01.conf</code> par l'action TLS du cours (mode <code>x509/name</code>), vérifiez et redémarrez rsyslog. Envoyez un message avec <code>logger</code> et vérifiez son arrivée, puis la connexion établie avec <code>ss -tn | grep 6514</code>.</p>` },
      { titre: "Prouver la vérification du nom, trier et purger", html: `
<p>Sur SRV-LNX01, remplacez la valeur de <code>StreamDriverPermittedPeers</code> par un autre nom, redémarrez rsyslog et envoyez un message : il n'arrive pas, et <code>journalctl -u rsyslog</code> signale l'échec de la vérification. Rétablissez le bon nom : les messages en file d'attente arrivent.</p>
<p>Sur SRV-SUP01, créez <code>/etc/rsyslog.d/08-tri.conf</code> (règle du cours pour les facilités auth et authpriv), vérifiez la syntaxe et redémarrez. Depuis votre poste, tentez une connexion SSH à SRV-LNX01 avec un mauvais mot de passe : la ligne <code>Failed password</code> doit apparaître à la fois dans <code>/var/log/distant/authentification.log</code> et dans le fichier du jour de SRV-LNX01.</p>
<p>Enfin, installez le script de purge du cours dans <code>/usr/local/sbin/purge-journaux.sh</code> (<code>chmod 700</code>), vérifiez-le avec <code>bash -n</code>, et testez-le sur un fichier vieilli artificiellement : <code>sudo touch -d '10 days ago' /var/log/distant/SRV-LNX01/2026-01-01.log</code> puis exécution du script et contrôle de la présence de <code>2026-01-01.log.gz</code>.</p>` }
    ],
    verification: [
      "notifications.log contient, pour un arrêt d'agent non acquitté, une ligne pour permanence puis une ligne pour adm.dupont deux minutes plus tard, et les messages de rétablissement",
      "Un acquittement rapide empêche la seconde notification, et l'historique du problème montre l'acquittement et son message",
      "Pendant la maintenance, le problème est visible mais aucune notification n'est écrite ; elle reprend après la fin de la maintenance",
      "Le tableau de bord d'exploitation compte au plus huit widgets et affiche les problèmes non acquittés en premier",
      "rsyslog de SRV-SUP01 écoute sur TCP 6514, les messages de SRV-LNX01 arrivent en TLS, et un nom de pair erroné bloque l'envoi",
      "Un échec SSH apparaît dans authentification.log et dans le fichier de SRV-LNX01 ; le fichier vieilli de 10 jours est compressé par le script de purge"
    ],
    pourAllerPlusLoin: `
<p>Ajoutez une VM Windows Server 2025 d'évaluation jouant SRV-FIC01 comme collecteur WEF et une seconde jouant SRV-DC01, créez l'abonnement « Securite-DC » avec la requête XPath du cours et vérifiez la réception avec <code>wecutil gr "Securite-DC"</code> et <code>Get-WinEvent -LogName ForwardedEvents</code>. Provoquez des 4625 en saisissant de mauvais mots de passe, puis un 4740. Pour aller vers la détection, installez Wazuh sur une VM dédiée selon sa documentation et comparez ce qu'il signale avec vos alertes Zabbix.</p>`
  }
});

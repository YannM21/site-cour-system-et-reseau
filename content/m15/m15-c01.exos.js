COURSE.registerExos({
  id: "m15-c01",
  exercices: [
    {
      titre: "Symptôme ou interprétation ?",
      niveau: 1,
      enonce: `
<p>Voici des phrases entendues au téléphone par le support de Transports Durand. Pour chacune, dites s'il s'agit d'un <strong>symptôme</strong> (fait observable) ou d'une <strong>interprétation</strong> de l'utilisateur. Pour chaque interprétation, proposez la question qui permet d'obtenir le fait observable correspondant.</p>
<ol>
  <li>« Internet ne marche plus. »</li>
  <li>« Le message dit : Le chemin réseau est introuvable (0x80070035). »</li>
  <li>« C'est le réseau qui rame depuis la mise à jour. »</li>
  <li>« Depuis ce matin 8 h 15, l'application de suivi des tournées affiche une page blanche ; ma collègue à côté l'ouvre sans problème. »</li>
  <li>« Mon ordinateur a un virus. »</li>
  <li>« J'ai déjà redémarré. »</li>
</ol>
<p>Classez ensuite ces questions en deux familles : <strong>ouvertes</strong> et <strong>fermées</strong>. Dans quel ordre les poser, et pourquoi ?</p>`,
      correction: `
<ol>
  <li><strong>Interprétation.</strong> « Internet » désigne pour l'utilisateur tout ce qui passe par le réseau. Question : « Que se passe-t-il exactement à l'écran quand vous ouvrez quelle application ? Quel est le message, mot pour mot ? »</li>
  <li><strong>Symptôme.</strong> Le message exact et son code se recherchent dans la base de connaissances : c'est l'information la plus précieuse de la liste.</li>
  <li><strong>Interprétation</strong>, qui contient en plus une corrélation présentée comme une cause. Questions : « Qu'est-ce qui est lent exactement : l'ouverture de session, un fichier, une application ? Depuis quand, à quelle heure ? Vos collègues ont-ils la même lenteur ? »</li>
  <li><strong>Symptôme</strong>, et déjà délimité : une heure de première apparition, une application, un comportement, et un poste voisin sain qui servira à la comparaison.</li>
  <li><strong>Interprétation.</strong> Questions : « Qu'avez-vous vu qui vous le fait penser ? Une fenêtre, un message de l'antivirus, des fichiers renommés ? Pouvez-vous me faire une capture d'écran ? » Si les faits évoquent une compromission, la suite relève de la préservation des preuves et de l'escalade immédiate.</li>
  <li><strong>Affirmation à vérifier</strong> sans mettre en doute l'utilisateur : « J'ai éteint l'écran » ou un arrêt avec démarrage rapide n'est pas un redémarrage. On regarde la durée de fonctionnement dans le Gestionnaire des tâches, onglet Performance, ou <code>(Get-CimInstance Win32_OperatingSystem).LastBootUpTime</code>.</li>
</ol>
<p><strong>Ordre</strong> : d'abord les questions <strong>ouvertes</strong> (« Que se passe-t-il ? », « Qu'est-ce qui a pu changer récemment ? »), qui laissent l'utilisateur raconter et font apparaître des détails qu'on n'aurait pas pensé à demander ; puis les questions <strong>fermées</strong> (« Votre collègue a-t-elle le même problème ? », « Est-ce arrivé avant 8 h 15 ? »), qui vérifient un point précis. Commencer par des questions fermées enferme l'utilisateur dans vos propres hypothèses : c'est l'ancrage, déplacé de votre côté.</p>`
    },
    {
      titre: "Délimiter le périmètre et choisir l'approche",
      niveau: 1,
      enonce: `
<p>Pour chaque situation, indiquez : le type d'élément le plus probablement en cause (poste, compte, équipement ou configuration commune, élément central du site ou de l'entreprise, serveur d'une application), puis l'approche de diagnostic la plus adaptée parmi les cinq du cours. Justifiez en une ou deux phrases.</p>
<ol>
  <li>Lucas Petit ne peut plus ouvrir le partage Commercial, ni depuis son poste ni depuis PC-SIE-012 ; ses collègues du service y accèdent.</li>
  <li>PC-SIE-012 vient d'être déplacé dans le bureau voisin ; depuis, il n'a plus aucun accès réseau.</li>
  <li>Personne au siège ne peut imprimer ; la messagerie, les partages et Internet fonctionnent.</li>
  <li>Depuis 10 h, l'agence de Grenoble n'atteint plus aucun serveur du siège ; au siège, tout fonctionne.</li>
  <li>Sur les huit postes identiques de la Comptabilité, un seul n'affiche pas le lecteur réseau P:.</li>
  <li>Un poste du siège n'ouvre plus l'application de suivi des tournées ; il navigue normalement sur Internet et accède aux partages.</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Le compte</strong> : un utilisateur touché sur plusieurs postes, ses collègues non. On regarde son appartenance aux groupes, un verrouillage ou un mot de passe changé. Approche : <strong>comparaison avec un élément sain</strong>, ici le compte d'un collègue du même service (groupes, droits sur le partage).</li>
  <li><strong>Le raccordement du poste</strong> : seul ce poste est touché, juste après un déménagement. Approche <strong>ascendante</strong> : voyant de la carte, câble, prise murale, port du commutateur et son VLAN, puis adressage IP. C'est le cas typique du tableau du cours.</li>
  <li><strong>Le serveur ou le service d'impression</strong> : tout le monde, une seule application. Approche <strong>descendante</strong> : le réseau fonctionne manifestement (messagerie, partages), inutile de vérifier les câbles ; on part du service d'impression (file d'attente, service arrêté, serveur).</li>
  <li><strong>Un élément central du site ou de la liaison</strong> : un site entier est coupé du siège. Approche <strong>suivre le chemin</strong> : poste de l'agence, RT-GRE-01, liaison inter-sites, RT-SIE-01, pare-feu ; <code>tracert</code> depuis un poste de l'agence et les journaux du pare-feu indiquent où le chemin s'interrompt. Question immédiate : « qu'est-ce qui a changé vers 10 h ? »</li>
  <li><strong>Le poste</strong> : un poste parmi des postes identiques. Approche : <strong>comparaison avec un élément sain</strong>, par exemple <code>gpresult /r</code> sur ce poste et sur un voisin, puis <code>Compare-Object</code> sur les deux résultats exportés : on verra si la stratégie qui crée le lecteur s'applique.</li>
  <li><strong>L'application ou ce qui la sépare du poste</strong> : les couches basses fonctionnent (Internet, partages). Approche <strong>descendante</strong>, en partant du message de l'application et du navigateur ; puis comparaison avec un poste voisin qui l'ouvre.</li>
</ol>
<p>Dans tous les cas, vérifiez vous-même le périmètre annoncé : un test réussi depuis un autre poste ou avec un autre compte exclut une partie du système.</p>`
    },
    {
      titre: "Formuler des hypothèses réfutables et ordonner les tests",
      niveau: 2,
      enonce: `
<p>Julien Martin (Comptabilité) signale à 9 h 05 que, depuis PC-SIE-012, l'ouverture de <code>&#92;&#92;SRV-FIC01&#92;Comptabilite</code> affiche « Le chemin réseau est introuvable (0x80070035) ». Il a ouvert sa session normalement et lit ses courriels. Son voisin, sur PC-SIE-011, accède au partage.</p>
<ol>
  <li>Proposez quatre hypothèses. Pour chacune, écrivez le test qui la vérifie et le <strong>résultat attendu si elle est vraie</strong>.</li>
  <li>Classez vos tests dans l'ordre où vous les exécutez, en justifiant selon les deux critères du cours. Indiquez lesquels sont intrusifs.</li>
  <li>Vos premiers résultats sont : <code>ping 10.10.10.20</code> : réponse en 1 ms ; <code>nslookup srv-fic01</code> : délai d'attente dépassé. Quelles hypothèses sont éliminées, laquelle est renforcée, et quel est votre test suivant ?</li>
</ol>`,
      correction: `
<p><strong>1. Hypothèses, tests et prédictions</strong></p>
<table>
  <thead><tr><th>Hypothèse</th><th>Test</th><th>Résultat si elle est vraie</th></tr></thead>
  <tbody>
    <tr><td>H1 : le poste n'a plus de connectivité IP vers le serveur (câble, VLAN, adresse)</td><td><code>ping 10.10.10.20</code></td><td>Pas de réponse</td></tr>
    <tr><td>H2 : la résolution de nom échoue sur ce poste</td><td><code>nslookup srv-fic01</code> puis <code>ipconfig /all</code> (serveurs DNS)</td><td>Le ping par adresse réussit, la résolution échoue</td></tr>
    <tr><td>H3 : le serveur ou le service de partage est arrêté</td><td>Accès au partage depuis PC-SIE-011 (déjà observé), <code>Test-NetConnection srv-fic01 -Port 445</code></td><td>Échec depuis tous les postes</td></tr>
    <tr><td>H4 : un pare-feu local bloque SMB sortant sur ce poste</td><td><code>Test-NetConnection 10.10.10.20 -Port 445</code> depuis PC-SIE-012</td><td>Ping réussi mais port 445 fermé depuis ce poste seulement</td></tr>
  </tbody>
</table>
<p>H3 est en réalité déjà presque éliminée par le fait que le voisin accède au partage : c'est l'intérêt de délimiter avant de tester.</p>
<p><strong>2. Ordre</strong> : on combine <strong>probabilité</strong> et <strong>facilité</strong>. Le <code>ping</code> (dix secondes, très informatif, il coupe la pile en deux) passe en premier, puis <code>nslookup</code> et <code>ipconfig /all</code>, puis le test de port. Tous ces tests sont <strong>non intrusifs</strong> : ils lisent l'état sans le modifier. Les tests intrusifs (vider le cache DNS, désactiver le pare-feu du poste, redémarrer) viennent après, un seul à la fois, et jamais « pour voir » dans le cas du pare-feu.</p>
<p><strong>3. Interprétation</strong> : le ping réussi élimine H1 (les couches 1 à 3 fonctionnent jusqu'au serveur) et rend H3 très improbable. L'échec de <code>nslookup</code> alors que l'adresse répond <strong>renforce H2</strong>, exactement comme le prévoyait sa prédiction. Test suivant : <code>ipconfig /all</code> pour lire les serveurs DNS configurés et les comparer avec ceux de PC-SIE-011 (comparaison avec un élément sain). Si PC-SIE-012 affiche un serveur DNS inattendu, la question devient : qu'est-ce qui l'a changé ?</p>`
    },
    {
      titre: "Relire une intervention ratée",
      niveau: 2,
      enonce: `
<p>Voici les notes d'un technicien stagiaire, à propos d'un ticket « impossible d'ouvrir l'application de suivi des tournées » ouvert par Sandrine Bernard à l'agence de Grenoble :</p>
<pre class="terminal">10:02 Appel de Mme Bernard. Je lui demande ce qu'elle a fait sur son poste.
10:05 C'est sûrement le même souci de pilote réseau que ce matin sur PC-GRE-004.
10:20 Pilote réseau réinstallé, puis version plus ancienne. Rien.
10:35 J'ai changé le câble, le port du commutateur et désactivé le pare-feu
      Windows en même temps : ça remarche !
10:40 Pour être sûr, redémarrage de SRV-LNX01 (sans prévenir, c'était rapide).
10:45 Ticket clos : « problème réseau résolu ».</pre>
<p>Relevez chaque erreur de méthode, nommez le principe du cours qu'elle enfreint (étape de la démarche, biais, règle de sécurité) et dites ce qu'il aurait fallu faire.</p>`,
      correction: `
<ul>
  <li><strong>10:02, « ce qu'elle a fait »</strong> : question accusatrice, qui met l'utilisatrice sur la défensive. Il fallait une question ouverte et coopérative (« Qu'est-ce qui a pu changer récemment ? ») et, d'abord, recueillir le symptôme exact (message, heure, fréquence) et délimiter : ses collègues de l'agence ont-ils le même problème ?</li>
  <li><strong>10:05, « le même souci que ce matin »</strong> : <strong>biais de disponibilité</strong> (la panne fraîche en mémoire), doublé d'un <strong>ancrage</strong> sur le premier diagnostic. Parade : lister plusieurs hypothèses avant d'en tester une.</li>
  <li><strong>10:20</strong> : deux modifications intrusives sur une hypothèse non vérifiée, sans les annuler après échec. Il fallait commencer par des tests non intrusifs (ping, accès depuis un poste voisin) et annuler une modification sans effet.</li>
  <li><strong>10:35, trois changements simultanés</strong> : violation de la <strong>règle d'or</strong> (une seule variable à la fois). Personne ne sait lequel a résolu le problème. Pire, <strong>désactiver le pare-feu « pour voir »</strong> est interdit sans validation : si la désactivation est restée en place, le poste est exposé et la « solution » est une faille.</li>
  <li><strong>10:40, redémarrage du serveur</strong> : un serveur de production partagé par tous les sites redémarré sans annonce ni planification, sans relever son état (processus, journaux), alors que rien ne le mettait en cause. Toute l'entreprise a perdu l'application pendant le redémarrage : l'intervention a <strong>aggravé</strong> la situation.</li>
  <li><strong>10:45, clôture</strong> : pas de <strong>vérification avec l'utilisatrice</strong> dans ses conditions réelles, et une documentation inutilisable (« problème réseau résolu » : quelle cause, quelles actions ?). Le ticket aurait dû contenir le symptôme, la cause racine, les actions et leur résultat.</li>
</ul>
<p><strong>Démarche correcte</strong> : symptôme exact, périmètre (un poste, l'agence, tout le monde ?), hypothèses écrites, tests non intrusifs, puis un seul changement à la fois (le câble par substitution, par exemple), vérification par Mme Bernard, réactivation du pare-feu contrôlée, ticket documenté.</p>`
    },
    {
      titre: "Chercher ce qui a changé et prouver le lien",
      niveau: 3,
      enonce: `
<p>Le mercredi 18 novembre 2026 à 8 h 30, plusieurs utilisateurs du siège signalent que l'application de suivi des tournées (sur SRV-LNX01) affiche par intermittence une erreur 502. Vous relevez les éléments suivants (sorties présentées comme exemples représentatifs) :</p>
<pre class="terminal">adm.dupont@srv-lnx01:~$ grep -E " (install|upgrade) " /var/log/dpkg.log | tail -n 3
2026-11-17 22:14:05 upgrade nginx:amd64 1.26.3-3 1.26.3-3+deb13u1
2026-11-17 22:14:06 upgrade nginx-common:all 1.26.3-3 1.26.3-3+deb13u1
2026-11-17 22:14:09 upgrade libssl3t64:amd64 3.5.1-1 3.5.1-1+deb13u1

adm.dupont@srv-lnx01:~$ journalctl --list-boots | tail -n 2
IDX BOOT ID                          FIRST ENTRY                 LAST ENTRY
 -1 4c1d2e0f9a8b47c6b2d1e3f4a5b6c7d8 Mon 2026-11-02 06:58:11 CET Tue 2026-11-17 22:31:02 CET
  0 9e8f7a6b5c4d43e2a1b0c9d8e7f6a5b4 Tue 2026-11-17 22:31:40 CET Wed 2026-11-18 08:41:17 CET</pre>
<p>Sur le poste PC-SIE-012, utilisé par un des plaignants, <code>Get-HotFix</code> montre aussi une mise à jour de sécurité installée le 17/11/2026.</p>
<ol>
  <li>Reconstituez la chronologie des changements de la nuit.</li>
  <li>Un collègue conclut : « C'est la mise à jour de nginx, on la désinstalle tout de suite sur le serveur. » Quel biais reconnaissez-vous ? Que pensez-vous de la mise à jour Windows du poste ?</li>
  <li>Proposez une démarche qui prouve ou réfute le lien entre la mise à jour et la panne, sans aggraver la situation.</li>
  <li>Quelles sauvegardes et quel plan de retour arrière préparez-vous avant toute intervention sur SRV-LNX01 ?</li>
</ol>`,
      correction: `
<p><strong>1. Chronologie</strong> : le 17 novembre à 22 h 14, mise à jour de nginx, de nginx-common et de la bibliothèque OpenSSL ; à 22 h 31, le serveur redémarre (fin du démarrage -1 à 22:31:02, début du démarrage 0 à 22:31:40). La panne est signalée le lendemain à 8 h 30, à la reprise d'activité. Trois changements se sont donc produits dans la nuit : nouvelle version de nginx, nouvelle bibliothèque TLS, redémarrage complet (qui a pu relancer d'autres services dans un état différent).</p>
<p><strong>2. Biais</strong> : <strong>corrélation prise pour une cause</strong>, accompagnée d'une action intrusive immédiate. La coïncidence temporelle fait de la mise à jour une <strong>hypothèse prioritaire</strong>, pas une preuve. La mise à jour Windows du poste est un mauvais suspect : plusieurs utilisateurs sont touchés, l'erreur 502 est renvoyée par le serveur web (elle signifie que nginx n'obtient pas de réponse valide de l'application qu'il relaie), et le symptôme est intermittent. Délimiter d'abord : tous les postes sont-ils touchés, mis à jour ou non ?</p>
<p><strong>3. Prouver le lien</strong> :</p>
<ul>
  <li>lire les faits avant de modifier : <code>journalctl --since "2026-11-17 22:00" -p warning</code> et le journal d'erreurs de nginx, qui précisent pourquoi la réponse de l'application en amont échoue ;</li>
  <li>comparer avec un élément sain : la configuration de nginx avec sa sauvegarde, la version installée sur un serveur de test non mis à jour ;</li>
  <li>reproduire sur un environnement de test (VM clonée ou serveur de recette) : appliquer la même mise à jour et observer si l'erreur apparaît ; à l'inverse, revenir à l'ancienne version sur le test seulement ;</li>
  <li>tester une variable à la fois : si la cause est l'application relayée (service arrêté ou instable après le redémarrage), le retour arrière de nginx ne changerait rien et ferait perdre un correctif de sécurité.</li>
</ul>
<p><strong>4. Sauvegardes et retour arrière</strong> : instantané de la VM juste avant l'intervention (à supprimer ensuite, il ne remplace pas une sauvegarde) ; vérification qu'une sauvegarde récente et restaurable existe ; copie datée des fichiers modifiés, par exemple <code>sudo cp -a /etc/nginx /etc/nginx.2026-11-18.bak</code> ; procédure écrite de retour (restaurer le dossier ou revenir à l'instantané) avec sa durée estimée ; intervention annoncée aux utilisateurs, l'application étant partagée par les deux sites.</p>`
    },
    {
      titre: "Escalader avec un dossier exploitable et une modification réversible",
      niveau: 3,
      enonce: `
<p>Lundi, 14 h 10 : les quatre téléphones IP du deuxième étage du siège n'obtiennent plus d'adresse, alors que les postes du même étage fonctionnent ; depuis vendredi, les deux câbles de l'agrégat de secours entre SW-SIE-02 et SW-SIE-03 sont débranchés pour des travaux de câblage. Vous êtes technicien de niveau 1. Vos notes :</p>
<pre class="terminal">14:12 3 utilisateurs appellent ; les postes du 2e étage (SW-SIE-02) fonctionnent
14:15 Téléphone du bureau 104 : pas d'adresse IP affichée. Câble changé : idem
14:20 Téléphone du bureau 104 branché au 1er étage (SW-SIE-03) : obtient 10.10.30.112
14:24 Registre des changements : vendredi 18 h, intervention sur le lien SW-SIE-01 / SW-SIE-02
14:30 Timebox de 20 minutes atteinte ; je n'ai pas accès aux commutateurs</pre>
<ol>
  <li>Quelles hypothèses vos tests ont-ils éliminées, et laquelle désignent-ils ?</li>
  <li>Pourquoi escalader maintenant ? Rédigez le dossier d'escalade transmis au niveau 2.</li>
  <li>Le technicien de niveau 2 constate que le VLAN 30 manque dans la liste des VLAN autorisés sur le trunk côté SW-SIE-01 (interface GigabitEthernet0/1). Écrivez la séquence de commandes qu'il doit exécuter à distance pour corriger <strong>sans risquer de perdre la main</strong>, et expliquez chaque commande.</li>
  <li>Que communiquez-vous aux utilisateurs pendant l'escalade ?</li>
</ol>`,
      correction: `
<p><strong>1. Hypothèses</strong> : le câble (substitution sans effet), le téléphone lui-même (il fonctionne au premier étage) et le serveur DHCP du VLAN 30 (il a servi le téléphone au premier étage) sont éliminés. Les postes du deuxième étage fonctionnant, la connexion de SW-SIE-02 n'est pas coupée : seul le <strong>VLAN 30</strong> ne passe plus entre SW-SIE-02 et le reste du réseau. Le registre des changements désigne l'intervention de vendredi sur le lien entre les deux commutateurs.</p>
<p><strong>2. Escalader</strong> : la timebox est atteinte, l'hypothèse est sérieuse mais la correction exige un accès aux commutateurs que vous n'avez pas, et l'impact (téléphonie d'un étage) est significatif. Dossier :</p>
<pre class="schema">Symptôme   : téléphones IP du 2e étage sans adresse IP, signalés lundi
             (premiers appels 14:12), postes du même étage fonctionnels
Périmètre  : 4 téléphones raccordés à SW-SIE-02 ; téléphones du 1er étage OK
Impact     : pas de téléphonie pour le 2e étage (Direction, Comptabilité, Commercial)
Tests      : câble du bureau 104 remplacé : aucun changement
             téléphone du bureau 104 sur SW-SIE-03 : obtient 10.10.30.112
             postes du 2e étage (VLAN 20) : fonctionnels
Hypothèse  : VLAN 30 absent du trunk SW-SIE-01 / SW-SIE-02
             (intervention de vendredi 18 h au registre des changements)
Modifs     : aucune modification conservée (câble d'origine remis)
Utilisateurs prévenus à 14:32 ; prochain point à 15:00</pre>
<p><strong>3. Correction réversible</strong> :</p>
<pre><code class="lang-cisco">SW-SIE-01# show running-config interface GigabitEthernet0/1
SW-SIE-01# reload in 10
SW-SIE-01# configure terminal
SW-SIE-01(config)# interface GigabitEthernet0/1
SW-SIE-01(config-if)# switchport trunk allowed vlan add 30
SW-SIE-01(config-if)# end
SW-SIE-01# show interfaces trunk
SW-SIE-01# reload cancel
SW-SIE-01# copy running-config startup-config</code></pre>
<ul>
  <li><code>show running-config interface</code> : on garde dans le ticket l'état avant modification ;</li>
  <li><code>reload in 10</code> : redémarrage programmé dans dix minutes ; si une erreur coupe l'accès, le commutateur repart sur sa configuration de démarrage, donc l'état d'avant ;</li>
  <li><code>switchport trunk allowed vlan <strong>add</strong> 30</code> : ajoute le VLAN à la liste ; sans <code>add</code>, la liste serait <strong>remplacée</strong> par le seul VLAN 30 et tous les autres VLAN seraient coupés ;</li>
  <li><code>show interfaces trunk</code> : vérification ; les téléphones doivent ensuite obtenir une adresse ;</li>
  <li><code>reload cancel</code> puis <code>copy running-config startup-config</code> : seulement après vérification.</li>
</ul>
<p><strong>4. Communication</strong> : prévenir les utilisateurs que l'incident est identifié et transmis, donner un contournement (téléphones portables, renvoi d'appel vers un poste du premier étage) et l'heure du prochain point, même sans nouvelle. Un utilisateur informé est patient.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Parmi ces informations transmises par un utilisateur, laquelle est un symptôme au sens du cours ?", choix: ["« Le réseau est lent depuis la mise à jour »", "« Mon poste a un virus »", "« Le message affiche 0x80070035 depuis 9 h »", "« Internet ne marche plus »"], bonne: 2, explication: "Un symptôme est un fait observable : un message exact avec son code et une heure. Les trois autres phrases sont des interprétations de l'utilisateur qu'il faut traduire en faits par des questions." },
      { q: "Tous les utilisateurs raccordés au commutateur SW-SIE-02 du deuxième étage sont coupés, les autres étages fonctionnent. Que suggère ce périmètre ?", choix: ["Un équipement ou une configuration commune à cet étage", "Un problème de compte, ces utilisateurs partageant le même groupe", "Une panne du pare-feu central de l'entreprise ou de la liaison Internet", "Un défaut des postes eux-mêmes"], bonne: 0, explication: "Quand tout un étage ou un service est touché, on cherche un élément partagé par ces utilisateurs seulement : ici le commutateur ou sa liaison. Un pare-feu central toucherait tout le monde, un compte un seul utilisateur." },
      { q: "Quelle hypothèse est réfutable au sens du cours ?", choix: ["« Il y a sans doute un souci quelque part dans le réseau de l'entreprise »", "« Le DNS échoue : nslookup échouera, le ping par adresse réussira »", "« Windows est instable en ce moment sur plusieurs postes du service »", "« C'est probablement un problème de configuration »"], bonne: 1, explication: "Une hypothèse réfutable prédit un résultat de test observable. Si nslookup réussit, l'hypothèse est éliminée. Les autres formulations ne prédisent rien de vérifiable." },
      { q: "Vous changez le câble, le port du commutateur et le pilote de la carte réseau, et tout refonctionne. Quel est le problème ?", choix: ["Aucun, le service est rétabli et l'utilisateur peut reprendre son travail", "Il aurait fallu redémarrer le poste avant", "Le pilote aurait dû être changé en dernier", "Vous ignorez lequel des trois changements a résolu la panne"], bonne: 3, explication: "La règle d'or est de tester une seule variable à la fois. Avec trois changements simultanés, la cause reste inconnue et un nouveau défaut a peut-être été introduit." },
      { q: "Un poste navigue normalement sur Internet et accède aux partages, mais une seule application métier échoue. Quelle approche choisissez-vous ?", choix: ["Ascendante, en commençant par le câble et les voyants de la carte", "Descendante, en partant de l'application", "Suivre le chemin jusqu'au pare-feu", "Remplacer le poste par substitution"], bonne: 1, explication: "Les couches basses fonctionnent manifestement : inutile de vérifier le câble d'un poste qui charge des pages web. On part de l'application et on descend." },
      { q: "Par quel test commence généralement l'approche « diviser pour régner » ?", choix: ["Un ping, qui situe la panne au-dessus ou en dessous de la couche 3", "Une capture Wireshark complète de tout le trafic du poste pendant une heure", "L'inspection du câble", "La réinstallation de l'application"], bonne: 0, explication: "On commence au milieu de la pile : si le ping réussit, les couches 1 à 3 fonctionnent et on cherche au-dessus ; s'il échoue, on cherche en dessous." },
      { q: "Une utilisatrice dit ne plus pouvoir imprimer. Selon le rasoir d'Ockham, que vérifiez-vous d'abord ?", choix: ["Un défaut du pilote d'impression après la dernière mise à jour", "Une attaque visant le serveur d'impression", "Le papier, l'état de l'imprimante et l'imprimante sélectionnée", "Une corruption du spouleur nécessitant une réinstallation de Windows"], bonne: 2, explication: "Le rasoir d'Ockham fait tester d'abord les causes simples et fréquentes, qui prennent quelques secondes. Les causes rares restent possibles, mais seulement une fois les causes banales éliminées par des tests." },
      { q: "Après deux heures sur une piste qui ne donne rien, un technicien refuse de l'abandonner « vu le temps déjà passé ». De quel biais s'agit-il ?", choix: ["Biais de confirmation", "Ancrage", "Biais de disponibilité", "Coût irrécupérable"], bonne: 3, explication: "Le biais du coût irrécupérable (sunk cost) pousse à poursuivre une piste parce qu'on y a déjà investi du temps. La parade : une limite de temps par piste et un regard extérieur." },
      { q: "Des postes posent problème depuis l'installation d'une mise à jour. Comment prouver le lien plutôt que le supposer ?", choix: ["Désinstaller la mise à jour sur un poste test et comparer avec un poste non mis à jour", "Désinstaller immédiatement la mise à jour sur tout le parc, par précaution, sans autre test", "Considérer la coïncidence de dates comme suffisante", "Réinstaller Windows sur un poste touché"], bonne: 0, explication: "Une coïncidence temporelle fait de la mise à jour une hypothèse prioritaire, pas une preuve. On prouve le lien par un test contrôlé : retrait sur un poste test, comparaison avec un poste non mis à jour." },
      { q: "Avant de modifier à distance la configuration d'un commutateur Cisco, à quoi sert la commande reload in 10 ?", choix: ["À enregistrer automatiquement la configuration en cours dans dix minutes", "À revenir à la configuration de démarrage si vous perdez la main", "À limiter la session SSH à dix minutes", "À sauvegarder la configuration vers un serveur TFTP"], bonne: 1, explication: "reload in 10 programme un redémarrage : si la modification coupe l'accès, le commutateur repart sur la configuration de démarrage. Une fois la modification vérifiée, reload cancel annule le redémarrage, puis on enregistre." },
      { q: "Un serveur présente des comptes inconnus et des fichiers renommés en masse. Quelle est la bonne réaction du technicien ?", choix: ["Restaurer immédiatement la dernière sauvegarde sur le serveur pour rétablir le service", "Éteindre le serveur pour stopper l'attaque", "Isoler le serveur du réseau sans l'éteindre et escalader selon la procédure", "Effacer les journaux pour repartir d'un état propre"], bonne: 2, explication: "En cas de suspicion de compromission, on préserve les preuves : on isole du réseau sans éteindre (la mémoire vive contient des preuves), on n'efface rien et on escalade immédiatement (m13-c06)." },
      { q: "Un utilisateur affirme avoir « déjà redémarré ». Comment le vérifier sans le mettre en cause ?", choix: ["Lui demander de répéter qu'il a bien redémarré", "Regarder la durée de fonctionnement dans le Gestionnaire des tâches", "Considérer que l'arrêt avec démarrage rapide équivaut à un redémarrage", "Redémarrer le poste à distance sans prévenir"], bonne: 1, explication: "La durée de fonctionnement (onglet Performance) ou LastBootUpTime tranche la question. Sous Windows 11, un arrêt avec démarrage rapide n'est pas un vrai redémarrage, alors que « Redémarrer » en est un." },
      { q: "La comptable doit envoyer la paie avant midi et son poste affiche un écran bleu en boucle. Que faites-vous en premier ?", choix: ["Diagnostiquer le poste en panne jusqu'à trouver la cause racine du problème", "Escalader immédiatement au niveau 3", "Réinstaller Windows sur le poste", "Lui fournir un poste de prêt, puis diagnostiquer l'ancien"], bonne: 3, explication: "Quand l'utilisateur est bloqué, on rétablit le service d'abord par un contournement ; la recherche de la cause racine se poursuit ensuite, sans pression." },
      { q: "Que doit contenir en priorité un dossier d'escalade ?", choix: ["Les tests faits avec leurs résultats, le périmètre et les modifications", "Le simple message « le réseau a l'air bon », pour ne pas surcharger le niveau 2", "Uniquement le nom de l'utilisateur et son numéro de téléphone", "La liste de toutes les commandes connues du technicien, pour montrer qu'il a cherché"], bonne: 0, explication: "Le niveau suivant doit reprendre là où vous vous êtes arrêté : symptômes exacts, périmètre, impact, tests avec résultats, hypothèses éliminées, modifications faites ou annulées, pièces jointes." }
    ]
  },
  tp: {
    titre: "Appliquer la démarche en huit étapes à des pannes provoquées",
    duree: "2 h",
    objectif: "Diagnostiquer, en appliquant strictement la démarche du chapitre, des pannes tirées au hasard par des scripts sur SRV-LNX01 et sur un poste client Windows 11, en tenant des notes horodatées, en recherchant ce qui a changé et en comparant avec un état sain enregistré au préalable.",
    materiel: [
      "La VM SRV-LNX01 (Debian 13, nginx installé) des modules précédents, adresse 10.10.10.30/24 sur le réseau interne VirtualBox LAB",
      "Une VM Windows 11 (évaluation) jouant le poste client, sur le réseau LAB, à l'adresse de laboratoire 10.10.10.117/24 (dans le même réseau que le serveur, faute de routeur entre VLAN dans ce laboratoire), carte nommée Ethernet",
      "Un éditeur de texte pour le journal d'intervention",
      "De préférence un binôme qui lance les scripts de panne à votre place"
    ],
    etapes: [
      { titre: "Préparer l'état sain du serveur", html: `
<p>Sur SRV-LNX01, créez une page reconnaissable et vérifiez le service :</p>
<pre><code class="lang-bash">echo "Suivi des tournées - laboratoire" | sudo tee /var/www/html/index.html
sudo systemctl status nginx --no-pager
curl -s http://127.0.0.1/</code></pre>
<p>Prenez un <strong>instantané</strong> de la VM (nommé « avant-tp-m15 »), puis enregistrez l'état de référence, qui servira à la comparaison avec un élément sain :</p>
<pre><code class="lang-bash">sudo mkdir -p /root/ref-m15
sudo cp -a /etc/nginx /root/ref-m15/nginx
ls -l /var/www/html/ | sudo tee /root/ref-m15/droits-html.txt
sudo ss -tln | sudo tee /root/ref-m15/ports.txt</code></pre>` },
      { titre: "Préparer l'état sain du client", html: `
<p>Sur le client Windows 11, ouvrez le Bloc-notes <strong>en administrateur</strong> et ajoutez à la fin de <code>C:/Windows/System32/drivers/etc/hosts</code> la ligne <code>10.10.10.30 srv-lnx01</code> (il n'y a pas de DNS dans ce laboratoire ; le chemin est écrit ici avec des barres obliques, que Windows et PowerShell acceptent). Vérifiez, puis enregistrez l'état de référence :</p>
<pre><code class="lang-powershell">curl.exe -s http://srv-lnx01/
New-Item -ItemType Directory -Path C:&#92;ref-m15 -Force
ipconfig /all | Out-File C:&#92;ref-m15&#92;ipconfig-sain.txt
Get-Content C:/Windows/System32/drivers/etc/hosts | Out-File C:&#92;ref-m15&#92;hosts-sain.txt</code></pre>
<p>Dans Windows PowerShell 5.1, <code>curl</code> est un alias d'<code>Invoke-WebRequest</code> : écrivez <code>curl.exe</code> pour appeler le vrai programme. Prenez aussi un instantané de cette VM.</p>` },
      { titre: "Installer les scripts de panne", html: `
<p>Idéalement, c'est votre binôme qui crée et lance ces scripts. Sinon, copiez-les sans chercher à mémoriser l'ordre des pannes : le tirage est aléatoire. Sur SRV-LNX01, fichier <code>/root/sabotage-m15.sh</code> :</p>
<pre><code class="lang-bash">#!/bin/bash
# sabotage-m15.sh : provoque au hasard une panne sur SRV-LNX01
set -e
mkdir -p /root/.tp-m15
n=$(( RANDOM % 3 + 1 ))
case "$n" in
  1) sed -i 's/listen 80 default_server;/listen 8080 default_server;/' /etc/nginx/sites-available/default
     systemctl reload nginx ;;
  2) systemctl stop nginx ;;
  3) chmod 000 /var/www/html/index.html ;;
esac
echo "panne $n - $(date '+%F %T')" &gt; /root/.tp-m15/solution
chmod 600 /root/.tp-m15/solution
echo "Panne provoquée. Ne lisez pas /root/.tp-m15/solution avant la fin du diagnostic."</code></pre>
<p>Sur le client, fichier <code>C:&#92;ref-m15&#92;Sabotage-M15.ps1</code> (enregistré en UTF-8 avec BOM pour Windows PowerShell 5.1) :</p>
<pre><code class="lang-powershell"># Sabotage-M15.ps1 : à exécuter en administrateur sur le client du laboratoire
$dossier = "C:&#92;ProgramData&#92;tp-m15"
New-Item -ItemType Directory -Path $dossier -Force | Out-Null
$hosts = "$env:SystemRoot/System32/drivers/etc/hosts"
$n = Get-Random -Minimum 1 -Maximum 3
switch ($n) {
  1 { (Get-Content -Path $hosts) -replace '10&#92;.10&#92;.10&#92;.30 srv-lnx01', '10.10.10.31 srv-lnx01' | Set-Content -Path $hosts -Encoding ASCII
      ipconfig /flushdns | Out-Null }
  2 { Remove-NetIPAddress -InterfaceAlias "Ethernet" -AddressFamily IPv4 -Confirm:$false
      New-NetIPAddress -InterfaceAlias "Ethernet" -IPAddress 10.10.11.117 -PrefixLength 24 | Out-Null }
}
"panne $n - $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')" | Out-File -FilePath "$dossier&#92;solution.txt" -Encoding utf8
Write-Host "Panne provoquée. Ne lisez pas $dossier&#92;solution.txt avant la fin du diagnostic."</code></pre>
<p><code>Get-Random -Maximum</code> est exclusif : le tirage donne 1 ou 2.</p>` },
      { titre: "Panne serveur : recueillir et délimiter", html: `
<p>Lancez <code>sudo bash /root/sabotage-m15.sh</code> sur SRV-LNX01, puis jouez le rôle du support : « l'application de suivi des tournées ne s'affiche plus ». Ouvrez votre journal d'intervention et notez chaque action avec son heure. Recueillez le symptôme exact depuis le client :</p>
<pre><code class="lang-powershell">curl.exe -sS -o NUL -w "%{http_code}&#92;n" http://srv-lnx01/
Test-NetConnection srv-lnx01 -Port 80</code></pre>
<p>Notez le message exact (code HTTP 403, connexion refusée, absence de réponse). Délimitez : le serveur répond-il au ping ? Le service répond-il localement (<code>curl -s http://127.0.0.1/</code> sur le serveur) ? Écrivez au moins <strong>trois hypothèses réfutables</strong>, chacune avec sa prédiction, avant tout test intrusif.</p>` },
      { titre: "Panne serveur : chercher ce qui a changé", html: `
<p>Testez vos hypothèses par des commandes <strong>non intrusives</strong>, puis cherchez le changement en comparant avec l'état de référence :</p>
<pre><code class="lang-bash">sudo systemctl status nginx --no-pager
sudo journalctl -u nginx --since "30 min ago" --no-pager
sudo tail -n 5 /var/log/nginx/error.log
sudo ss -tln | sudo diff /root/ref-m15/ports.txt -
sudo diff -r /root/ref-m15/nginx /etc/nginx
ls -l /var/www/html/ | sudo diff /root/ref-m15/droits-html.txt -</code></pre>
<p>Pour chaque commande, notez le résultat et l'hypothèse qu'il élimine ou confirme. Corrigez ensuite par <strong>une seule</strong> action ciblée, après avoir copié le fichier concerné (<code>sudo cp -a fichier fichier.$(date +%F).bak</code>). Vérifiez depuis le client avec la commande de l'étape 4, puis comparez votre diagnostic avec <code>/root/.tp-m15/solution</code>. Relancez le script deux fois pour rencontrer d'autres pannes ; si le tirage retombe sur une panne déjà vue, relancez-le.</p>` },
      { titre: "Panne client : comparer avec l'état sain", html: `
<p>Sur le client, dans une console PowerShell en administrateur : <code>powershell.exe -ExecutionPolicy Bypass -File C:&#92;ref-m15&#92;Sabotage-M15.ps1</code>. Constatez le symptôme (<code>curl.exe http://srv-lnx01/</code>), puis appliquez la comparaison avec un élément sain :</p>
<pre><code class="lang-powershell">ipconfig /all | Out-File C:&#92;ref-m15&#92;ipconfig-panne.txt
Compare-Object (Get-Content C:&#92;ref-m15&#92;ipconfig-sain.txt) (Get-Content C:&#92;ref-m15&#92;ipconfig-panne.txt)
Compare-Object (Get-Content C:&#92;ref-m15&#92;hosts-sain.txt) (Get-Content C:/Windows/System32/drivers/etc/hosts)
ping -n 2 10.10.10.30</code></pre>
<p>Dans la sortie de <code>Compare-Object</code>, <code>&lt;=</code> désigne une ligne présente seulement dans le premier fichier (l'état sain) et <code>=&gt;</code> une ligne présente seulement dans le second. Identifiez le changement, corrigez-le (adresse IP de laboratoire ou ligne du fichier hosts), vérifiez, puis comparez avec <code>C:&#92;ProgramData&#92;tp-m15&#92;solution.txt</code>. Relancez une fois le script pour rencontrer l'autre panne.</p>` },
      { titre: "Rédiger la clôture et le retour d'expérience", html: `
<p>Pour chaque panne, rédigez une clôture de ticket au format du cours : symptôme exact, périmètre, cause racine, actions (y compris les tests négatifs), vérification, mesure de prévention proposée. Relisez ensuite votre journal d'intervention et relevez honnêtement : un test intrusif fait trop tôt, deux modifications faites en même temps, une hypothèse retenue sans test, le temps passé par piste. Terminez en revenant aux instantanés pris au début (ou en supprimant les fichiers de sauvegarde et les dossiers du TP), puis supprimez les instantanés.</p>` }
    ],
    verification: [
      "Le journal d'intervention est horodaté et contient, pour chaque panne, au moins trois hypothèses réfutables écrites avant le premier test intrusif",
      "Les trois pannes du serveur ont été diagnostiquées et la cause identifiée avant la lecture de /root/.tp-m15/solution",
      "Chaque correction a été précédée d'une copie du fichier modifié et a consisté en une seule action",
      "Les deux pannes du client ont été trouvées par Compare-Object entre l'état sain et l'état en panne",
      "La page s'affiche à nouveau depuis le client (code HTTP 200) après chaque correction",
      "Une clôture de ticket complète est rédigée pour chaque panne"
    ],
    pourAllerPlusLoin: `
<p>Ajoutez au script du serveur une quatrième panne <strong>intermittente</strong> : une tâche planifiée qui arrête nginx pendant trente secondes toutes les cinq minutes (minuterie systemd ou crontab, m04-c02). Diagnostiquez-la depuis le client avec un ping et une requête répétés et horodatés, puis retrouvez la corrélation temporelle dans <code>journalctl -u nginx</code>. Notez combien la méthode change quand le problème ne se reproduit pas à la demande.</p>`
  }
});

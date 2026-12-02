COURSE.registerExos({
  id: "m15-c04",
  exercices: [
    {
      titre: "Incident, demande, problème ou changement ?",
      niveau: 1,
      enonce: `
<p>Classez chacune des entrées suivantes, reçues par le service Informatique de Transports Durand, en <strong>incident</strong>, <strong>demande de service</strong>, <strong>problème</strong> ou <strong>changement</strong>. Pour les changements, précisez le type (standard, normal, urgent). Justifiez en une phrase.</p>
<ol>
  <li>Lucas Petit souhaite un accès au partage Commercial de SRV-FIC01 pour un dossier client.</li>
  <li>Depuis 9 h, l'imprimante de l'Exploitation affiche « Bourrage » alors qu'aucune feuille n'est coincée.</li>
  <li>Le responsable informatique veut comprendre pourquoi le Wi-Fi de l'entrepôt décroche tous les jours vers 14 h, après le cinquième ticket sur le sujet.</li>
  <li>Mettre à jour le micrologiciel de FW-SIE-01 vers la dernière version stable, mardi soir.</li>
  <li>Créer le compte d'un nouvel arrivant au service Comptabilité, selon la procédure habituelle.</li>
  <li>Une faille activement exploitée vient d'être publiée sur le système de FW-SIE-01 : l'éditeur publie un correctif à appliquer sans attendre.</li>
  <li>Sandrine Bernard signale que l'application de suivi des tournées est très lente depuis ce matin à l'agence.</li>
  <li>Installer un second écran sur le poste de Julien Martin.</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Demande de service</strong> : un accès prévu au catalogue, sans panne ; il suit un circuit avec <strong>validation</strong> (le responsable du partage approuve).</li>
  <li><strong>Incident</strong> : interruption non planifiée d'un service (l'impression de l'Exploitation).</li>
  <li><strong>Problème</strong> : on recherche la cause commune de plusieurs incidents. Les cinq tickets restent des incidents, rattachés à ce problème. Une fois la cause trouvée mais pas encore corrigée, il deviendra une <strong>erreur connue</strong>, documentée avec son contournement.</li>
  <li><strong>Changement normal</strong> : il modifie un élément central, comporte un risque ; il passe par une RFC (objectif, risque, impact, plan de mise en œuvre, <strong>plan de retour arrière</strong>, tests), une validation, et se planifie dans la fenêtre de maintenance du mardi 19 h-21 h.</li>
  <li><strong>Changement standard</strong> (ou demande de service qui le déclenche) : préautorisé, à faible risque, réalisé selon une procédure éprouvée ; aucune validation au cas par cas.</li>
  <li><strong>Changement urgent</strong> : il corrige une faille exploitée ; circuit d'approbation accéléré, documentation complète, au besoin après coup.</li>
  <li><strong>Incident</strong> : une baisse de la qualité d'un service est aussi un incident, pas seulement une interruption totale.</li>
  <li><strong>Demande de service</strong> : élément prévu, sans panne.</li>
</ol>
<p>Ne pas mélanger incidents et demandes évite qu'une installation passe avant une panne bloquante et que les statistiques soient faussées.</p>`
    },
    {
      titre: "Prioriser une matinée de tickets",
      niveau: 1,
      enonce: `
<p>Lundi, entre 8 h et 8 h 30, six entrées arrivent. Pour chacune, indiquez l'impact, l'urgence, la priorité selon la matrice du cours (ou « demande, circuit propre »), puis le délai de prise en charge du SLA interne. Donnez enfin l'ordre de traitement.</p>
<ol>
  <li>8 h 02 : le directeur ne parvient pas à imprimer une diapositive pour une réunion jeudi.</li>
  <li>8 h 05 : plus aucun poste de l'agence de Grenoble n'accède aux serveurs du siège ; les chauffeurs de l'agence partent à 9 h avec leurs tournées imprimées depuis l'application.</li>
  <li>8 h 10 : le poste de j.martin est très lent, mais il peut travailler.</li>
  <li>8 h 15 : le service Comptabilité (cinq personnes) n'accède plus au partage Comptabilité ; la clôture mensuelle est prévue vendredi.</li>
  <li>8 h 20 : l.petit demande l'installation d'un logiciel de cartographie du catalogue.</li>
  <li>8 h 25 : le directeur rappelle : la diapositive est finalement destinée au banquier, qui arrive dans vingt minutes.</li>
</ol>`,
      correction: `
<table>
  <thead><tr><th>Entrée</th><th>Impact</th><th>Urgence</th><th>Priorité</th><th>Prise en charge</th></tr></thead>
  <tbody>
    <tr><td>1. Diapositive pour jeudi</td><td>Faible (une personne)</td><td>Moyenne à faible (échéance jeudi)</td><td>P4 (ou P5)</td><td>1 jour ouvré</td></tr>
    <tr><td>2. Agence coupée du siège</td><td>Élevé (un site entier, activité vitale)</td><td>Élevée (départs à 9 h)</td><td><strong>P1</strong>, incident majeur</td><td>15 minutes</td></tr>
    <tr><td>3. Poste lent</td><td>Faible</td><td>Moyenne</td><td>P4</td><td>1 jour ouvré</td></tr>
    <tr><td>4. Partage Comptabilité</td><td>Moyen (un service)</td><td>Élevée ou moyenne selon le travail du jour ; la clôture de vendredi rend la situation sérieuse</td><td>P2 (ou P3)</td><td>30 minutes (2 heures en P3)</td></tr>
    <tr><td>5. Logiciel de cartographie</td><td colspan="3">Demande de service : circuit propre, délai annoncé</td><td>Selon le catalogue</td></tr>
    <tr><td>6. Diapositive pour le banquier</td><td>Faible (une personne)</td><td>Élevée (vingt minutes)</td><td><strong>P3</strong></td><td>2 heures, mais l'échéance impose d'agir tout de suite par un contournement</td></tr>
  </tbody>
</table>
<p><strong>Ordre</strong> : 2 (P1 : mobilisation, communication à l'agence, contournement par les feuilles de route papier), puis 4, puis 6, traité en quelques minutes par un contournement (impression depuis un autre poste ou sur l'imprimante voisine) pendant que le P1 suit son cours si une seconde personne est disponible ; enfin 3, 1 et la demande 5.</p>
<p>Le point clé : la priorité de la diapositive passe de P4 à P3 parce que l'<strong>urgence</strong> a changé, pas parce que l'appelant est le directeur. Un traitement « VIP » n'est légitime que s'il est écrit dans le SLA.</p>`
    },
    {
      titre: "Réécrire un ticket inexploitable",
      niveau: 2,
      enonce: `
<p>Voici un ticket de Transports Durand tel qu'il a été saisi :</p>
<pre class="schema">Titre    : URGENT !!! problème réseau
Demandeur: s.bernard
Suivi 1  : vu avec elle, j'ai regardé, ça a l'air bon
Suivi 2  : son mdp provisoire est [mot de passe écrit en clair] (à changer)
Solution : Réglé.</pre>
<p>Les faits réels, retrouvés dans vos notes : le 19/11/2026 à 10 h 40, Sandrine Bernard (agence de Grenoble) n'arrive plus à ouvrir la session sur PC-GRE-003 : « Le compte référencé est actuellement verrouillé ». Elle a changé son mot de passe la veille ; son téléphone professionnel garde l'ancien mot de passe pour la messagerie et provoque des échecs répétés. L'événement 4740 sur SRV-DC01 l'a confirmé. Vous avez déverrouillé le compte à 10 h 55, elle a mis à jour le mot de passe du téléphone avec vous, et l'ouverture de session a réussi à 11 h 05.</p>
<ol>
  <li>Relevez toutes les fautes du ticket.</li>
  <li>Réécrivez-le : titre, priorité justifiée, un suivi privé, un suivi public et la solution.</li>
</ol>`,
      correction: `
<p><strong>1. Fautes</strong></p>
<ul>
  <li>Titre sans symptôme, sans objet ni périmètre, en majuscules, et faux (ce n'est pas un problème réseau).</li>
  <li>Suivi 1 sans date, sans test ni résultat : « ça a l'air bon » n'apprend rien à celui qui reprend le dossier.</li>
  <li>Suivi 2 : <strong>un mot de passe dans un ticket</strong>, ce qui est interdit, même dans un suivi privé. Ce mot de passe doit être considéré comme exposé.</li>
  <li>Solution « Réglé » : ni cause, ni action, ni vérification, ni prévention. Impossible de repérer une récurrence ou d'alimenter la base de connaissances.</li>
  <li>Aucune priorité, aucun suivi public pour l'utilisatrice.</li>
</ul>
<p><strong>2. Ticket réécrit</strong></p>
<pre><code class="lang-text">Titre : Compte s.bernard verrouillé à l'ouverture de session sur PC-GRE-003
Demandeur : s.bernard (Exploitation, agence de Grenoble)
Priorité : P3 (impact faible : une personne ; urgence élevée : elle ne peut pas travailler)

[Suivi privé, 19/11/2026 10:50]
Message : « Le compte référencé est actuellement verrouillé ».
Get-WinEvent sur SRV-DC01, événement 4740 : verrouillages répétés, ordinateur
appelant : le téléphone professionnel de l'utilisatrice (messagerie).
Mot de passe changé le 18/11 ; le téléphone utilise encore l'ancien.

[Suivi public, 19/11/2026 10:56]
Bonjour Madame Bernard, votre compte se bloquait parce que votre téléphone
essayait encore votre ancien mot de passe. Je l'ai débloqué ; je vous appelle
pour mettre à jour le mot de passe dans le téléphone ensemble.

[Solution, 19/11/2026 11:08]
Cause : ancien mot de passe conservé par la messagerie du téléphone
professionnel après le changement du 18/11, échecs répétés puis verrouillage.
Action : déverrouillage du compte à 10:55, mise à jour du mot de passe sur le
téléphone avec l'utilisatrice.
Vérification : ouverture de session réussie à 11:05 ; aucun nouvel événement 4740.
Prévention : article de base de connaissances « Compte verrouillé après un
changement de mot de passe : vérifier les appareils mobiles ».</code></pre>
<p>Le mot de passe provisoire noté dans l'ancien ticket doit être supprimé du suivi, et l'utilisatrice doit en avoir choisi un nouveau.</p>`
    },
    {
      titre: "Rédiger un article de base de connaissances",
      niveau: 2,
      enonce: `
<p>Pour la troisième fois ce mois-ci, un utilisateur ajouté au groupe d'un service n'obtient pas l'accès attendu : la cause était à chaque fois l'absence de nouvelle ouverture de session (jeton construit avant l'ajout au groupe, m15-c03). Rédigez :</p>
<ol>
  <li>l'article <strong>interne</strong> destiné aux techniciens, selon la structure du cours ;</li>
  <li>la version <strong>publique</strong> destinée aux utilisateurs (libre-service N0), en langage simple.</li>
</ol>
<p>Expliquez ensuite à quel moment il fallait rédiger cet article, et ce qu'il faudra faire de lui dans un an.</p>`,
      correction: `
<p><strong>1. Article interne</strong></p>
<pre><code class="lang-text">Titre : Accès refusé à un partage juste après l'ajout de l'utilisateur à un groupe
Environnement : postes Windows 11 du domaine ad.durand-transports.example,
partages de SRV-FIC01, sites de Lyon et de Grenoble.
Cause : le jeton de sécurité de l'utilisateur est construit à l'ouverture de
session ; un groupe ajouté ensuite n'y figure pas.
Résolution :
  1. Vérifier l'appartenance dans l'annuaire (le groupe est bien attribué).
  2. Sur le poste, sous la session de l'utilisateur : whoami /groups
     -> le groupe est absent du jeton.
  3. Faire fermer puis rouvrir la session (un verrouillage ne suffit pas).
Vérification : whoami /groups liste le groupe ; le partage s'ouvre.
Contournement : aucun nécessaire (fermer la session prend une minute).
À ne pas faire : modifier les droits NTFS du partage ou ajouter le compte
directement sur le dossier.
Auteur : service Informatique. Dernière vérification : 23/11/2026.
Tickets liés : les trois tickets du mois.</code></pre>
<p><strong>2. Version publique</strong></p>
<pre><code class="lang-text">Titre : On vient de me donner accès à un dossier, mais il reste refusé
Votre accès a bien été accordé, mais votre ordinateur ne le prend en compte
qu'à la prochaine ouverture de session.
  1. Enregistrez vos documents ouverts.
  2. Cliquez sur Démarrer, sur votre nom, puis sur « Se déconnecter ».
  3. Reconnectez-vous et ouvrez de nouveau le dossier.
Si l'accès est toujours refusé, contactez le support en indiquant le nom
du dossier : support@durand-transports.example.</code></pre>
<p><strong>Moment</strong> : dès la <strong>deuxième occurrence</strong> d'un même incident (ou dès qu'une résolution demande une recherche non triviale). <strong>Dans un an</strong> : le réviser (procédure, captures, noms) et mettre à jour sa date de dernière vérification ; un article obsolète est pire qu'une absence d'article, car on lui fait confiance.</p>`
    },
    {
      titre: "Communiquer : courriel, appel difficile et incident majeur",
      niveau: 2,
      enonce: `
<p>Trois situations de communication.</p>
<ol>
  <li>Un collègue s'apprête à envoyer ce suivi public à j.martin : « COMME INDIQUÉ DANS LA PROCÉDURE, il faut vider le cache DNS. Votre résolution échoue à cause du suffixe. Ce sera réparé ce soir. » Relevez les défauts et réécrivez le message.</li>
  <li>Lucas Petit appelle, très énervé : « Ça fait trois fois que j'appelle, personne ne rappelle jamais, je vais voir la direction ! » Son ticket précédent est « en attente » depuis deux jours sans suivi public. Écrivez les quatre ou cinq répliques qui structurent votre réponse, selon la méthode du cours.</li>
  <li>À 6 h 25, l'application de suivi des tournées est inaccessible depuis les deux sites. Rédigez le message collectif envoyé à 6 h 35.</li>
</ol>`,
      correction: `
<p><strong>1. Courriel</strong> : majuscules (perçues comme des cris), reproche (« comme indiqué dans la procédure »), jargon (cache DNS, résolution, suffixe), promesse non maîtrisée (« ce soir »), pas de formule d'appel ni de politesse, et aucune action claire demandée. Version corrigée :</p>
<pre><code class="lang-text">Bonjour Monsieur Martin,

Votre ordinateur n'arrive plus à trouver l'adresse du serveur de fichiers.
Je viens de corriger un réglage sur votre poste à distance.

Pouvez-vous rouvrir le dossier Comptabilité et me confirmer par retour de
message qu'il s'affiche bien ? Sans nouvelle de votre part, je vous appelle
à 14 h.

Bien cordialement,
Le service Informatique</code></pre>
<p><strong>2. Appel difficile</strong> :</p>
<ul>
  <li>Laisser parler, sans interrompre ni se justifier.</li>
  <li>Reconnaître : « Je comprends, trois appels sans rappel, c'est très pénible. Je vois que votre ticket n'a pas été suivi comme il aurait dû l'être. » Reconnaître une émotion n'est pas reconnaître une faute, mais ici le défaut de suivi est réel : on l'admet.</li>
  <li>Reformuler et revenir au concret : « Si je résume, vous ne pouvez toujours pas ..., et vous en avez besoin avant quelle heure ? »</li>
  <li>Proposer une action précise et datée, avec un contournement si possible : « Je prends votre ticket moi-même. Je vous propose dès maintenant ...; je vous rappelle à 15 h avec un diagnostic, même si je n'ai pas encore la solution. »</li>
  <li>Tenir l'engagement, ajouter un suivi public au ticket ; s'il le souhaite, l'informer qu'une escalade hiérarchique est possible et la faire si le délai est menacé.</li>
</ul>
<p>S'il devenait insultant : recadrer calmement et proposer de reprendre l'échange plus tard ; ne jamais céder sur une règle de sécurité sous la pression.</p>
<p><strong>3. Message d'incident majeur</strong> :</p>
<pre><code class="lang-text">Objet : [Incident en cours] Application de suivi des tournées indisponible

Bonjour,

Depuis 6 h 25, l'application de suivi des tournées est inaccessible depuis
le siège et l'agence de Grenoble. Le service Informatique est mobilisé.

En attendant : les feuilles de route papier de secours sont disponibles
auprès des chefs d'équipe d'exploitation.

Prochain point d'information : 7 h 15 au plus tard.
Inutile d'appeler le support pour signaler cet incident : il est pris en charge.

Le service Informatique</code></pre>
<p>Il dit ce qui ne fonctionne pas, qui est touché, le contournement et l'heure du prochain point, qu'il faudra tenir même sans nouvelle.</p>`
    },
    {
      titre: "Du ticket au problème, puis au changement",
      niveau: 3,
      enonce: `
<p>En trois semaines, le support de Transports Durand a reçu huit tickets « l'application de suivi des tournées se fige quelques minutes », tous clos par « redémarrage du navigateur, OK ». Vous relisez les tickets : sept concernent des postes de l'agence de Grenoble, tous entre 12 h 25 et 12 h 45. La supervision montre à ces heures une saturation de la liaison inter-sites, qui coïncide avec une copie de sauvegarde lancée chaque jour à 12 h 20 depuis l'agence vers SRV-SAV01.</p>
<ol>
  <li>Quelles erreurs de gestion ont empêché de repérer la récurrence plus tôt ?</li>
  <li>Quel objet ITIL ouvrez-vous, comment rattachez-vous les tickets, et que publiez-vous pour le niveau 1 en attendant la correction ?</li>
  <li>La correction consiste à déplacer la sauvegarde à 21 h. Rédigez la RFC correspondante (champs du cours), avec un plan de retour arrière et des tests de vérification. De quel type de changement s'agit-il ?</li>
  <li>Le jour J, un appelant se présentant comme « le support de l'éditeur du logiciel de sauvegarde » demande à s.bernard d'installer un outil de prise en main pour « appliquer le nouveau planning ». Que doit-elle faire, et quelle règle le support doit-il rappeler ?</li>
  <li>Distinguez, dans cette affaire, une escalade fonctionnelle et une escalade hiérarchique possibles.</li>
</ol>`,
      correction: `
<ol>
  <li>Des clôtures sans cause ni contexte (« redémarrage, OK ») : ni site, ni heure, ni cause supposée. Aucun rapprochement entre tickets, aucune revue périodique. Le contournement a été appliqué huit fois sans qu'un <strong>problème</strong> soit ouvert. Des clôtures complètes auraient fait apparaître la récurrence dès la troisième occurrence.</li>
  <li>Un <strong>problème</strong>, auquel les huit incidents sont rattachés. Dès que la cause est identifiée (la sauvegarde de 12 h 20 sature la liaison), il devient une <strong>erreur connue</strong> : on publie pour le N1 un article indiquant le symptôme, la cause et le contournement (patienter ou recharger la page ; éviter les grosses opérations entre 12 h 20 et 12 h 45), afin qu'il l'applique immédiatement et rattache les nouveaux tickets au problème au lieu de rechercher.</li>
  <li>RFC :
<pre><code class="lang-text">Objet       : déplacer la sauvegarde quotidienne de l'agence de 12:20 à 21:00
Justification : saturation de la liaison inter-sites, problème lié (8 incidents)
Risque      : faible ; sauvegarde manquée si le poste source est éteint à 21:00
Impact      : aucun pour les utilisateurs ; RPO inchangé (une sauvegarde par jour)
Date        : mardi, fenêtre de maintenance 19:00-21:00 (modification),
              première exécution contrôlée à 21:00
Mise en œuvre : sauvegarde de la planification actuelle (export de la tâche),
              modification de l'heure de déclenchement
Retour arrière : réimporter la planification sauvegardée (5 minutes)
Tests       : exécution de 21:00 réussie et contrôlée dans le journal de
              sauvegarde le lendemain matin ; restauration test d'un fichier ;
              aucune saturation de la liaison à 12:20 sur la supervision ;
              plus de ticket « se fige » sur une semaine
Validation  : responsable informatique</code></pre>
  C'est un <strong>changement normal</strong> : il touche la sauvegarde, comporte un risque (sauvegarde manquée) et doit être évalué, approuvé et consigné dans le registre des changements.</li>
  <li>Elle ne doit <strong>rien installer</strong>, ne donner ni mot de passe ni code, raccrocher et prévenir le support par le numéro interne connu. C'est l'arnaque au faux support technique (ingénierie sociale, m13-c01). Le support rappelle qu'il ne demande <strong>jamais</strong> de mot de passe ni de code et n'impose jamais une prise en main non sollicitée ; toute prise en main se fait avec l'accord explicite de l'utilisatrice, noté dans le ticket.</li>
  <li><strong>Escalade fonctionnelle</strong> : le N1 transmet le problème au N2 (administrateur de la sauvegarde et du réseau), voire à l'éditeur du logiciel de sauvegarde si la planification pose une difficulté. <strong>Escalade hiérarchique</strong> : informer le responsable informatique de la récurrence et de son effet sur l'activité de l'agence, et lui faire valider la RFC ; ou, si l'opérateur devait intervenir sur la liaison, faire décider l'éventuelle augmentation de débit, qui engage un coût.</li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Selon ITIL 4, qu'est-ce qu'un problème ?", choix: ["Une panne signalée par un seul utilisateur", "La cause, réelle ou potentielle, d'un ou plusieurs incidents", "Une demande d'installation non prévue au catalogue", "Un incident dont le délai de résolution prévu par le SLA est dépassé"], bonne: 1, explication: "Un problème est la cause d'incidents. La gestion des problèmes vise à la supprimer, alors que la gestion des incidents rétablit le service au plus vite." },
      { q: "Un utilisateur demande l'accès au partage Commercial. De quoi s'agit-il ?", choix: ["D'une demande de service", "D'un incident de priorité P3", "D'un problème", "D'un changement urgent"], bonne: 0, explication: "C'est une demande portant sur un élément prévu, sans panne : elle suit son propre circuit, avec la validation du responsable du partage." },
      { q: "Qu'est-ce qu'une erreur connue ?", choix: ["Un incident résolu par redémarrage", "Une erreur de saisie dans un ticket", "Un message d'erreur répertorié par l'éditeur dans sa documentation officielle en ligne", "Un problème à la cause identifiée, documenté avec son contournement"], bonne: 3, explication: "L'erreur connue documente la cause et le contournement d'un problème en attente de correction : le niveau 1 applique le contournement au prochain appel au lieu de rechercher." },
      { q: "Quel élément distingue une RFC de changement normal d'une simple consigne de travail ?", choix: ["Le nom du technicien qui réalise le changement", "La présence d'un plan de retour arrière et de tests de vérification", "L'heure d'envoi de la demande", "L'accord écrit et signé de chaque utilisateur concerné par la modification"], bonne: 1, explication: "La RFC précise objectif, risque, impact, date, plan de mise en œuvre, plan de retour arrière et tests ; le changement normal est évalué et approuvé avant réalisation." },
      { q: "Créer le compte d'un nouvel arrivant selon la procédure habituelle est un changement :", choix: ["normal, soumis au CAB", "urgent", "standard, préautorisé", "interdit sans RFC"], bonne: 2, explication: "Un changement standard est préautorisé, à faible risque, réalisé selon une procédure éprouvée : aucune validation au cas par cas." },
      { q: "Le niveau 1 transmet un incident au technicien réseau, plus compétent. De quelle escalade s'agit-il ?", choix: ["Hiérarchique", "Fonctionnelle", "Contractuelle", "Inverse"], bonne: 1, explication: "L'escalade fonctionnelle vise plus de compétence. L'escalade hiérarchique sollicite un responsable lorsque la situation dépasse le cadre technique (délai, impact, décision)." },
      { q: "Après une escalade vers le niveau 2, qui informe l'utilisateur de l'avancement ?", choix: ["Le niveau 2, qui devient propriétaire du ticket jusqu'à sa clôture", "Personne jusqu'à la résolution", "L'utilisateur doit relancer lui-même", "Le centre de services, qui reste propriétaire du ticket"], bonne: 3, explication: "L'utilisateur garde un interlocuteur unique : le centre de services reste propriétaire du ticket et le tient informé, quelle que soit l'escalade." },
      { q: "L'application de suivi des tournées est arrêtée à 6 h 30, au départ des camions des deux sites. Quelle priorité ?", choix: ["P1 : impact élevé, urgence élevée", "P2 : impact moyen, urgence élevée", "P3 : impact élevé, urgence faible", "P5 : à planifier"], bonne: 0, explication: "Toute l'Exploitation des deux sites est touchée et les tournées partent : impact et urgence élevés, P1, traité comme un incident majeur." },
      { q: "Le directeur ne peut pas imprimer une diapositive pour une réunion jeudi ; l'imprimante voisine fonctionne. Que retenez-vous ?", choix: ["P1, en raison de sa fonction de directeur", "P2, car il s'agit de la direction", "Une priorité basse : une personne, pas d'urgence", "Une demande de service à faire valider par le responsable informatique"], bonne: 2, explication: "Le grade n'est pas un critère : impact faible (une personne) et urgence faible (jeudi). Seule une échéance proche augmenterait l'urgence, ou un traitement VIP écrit dans le SLA." },
      { q: "Pourquoi un ticket ne doit-il pas être mis « en attente » sans raison réelle ?", choix: ["Parce que l'outil le supprime au bout d'un jour", "Parce que cela suspend le décompte du SLA et fausse indicateurs et confiance", "Parce que l'utilisateur ne peut plus le consulter ni y ajouter de suivi public", "Parce que le statut est réservé aux problèmes"], bonne: 1, explication: "Le statut en attente suspend généralement le décompte du SLA : l'utiliser pour « arrêter le chronomètre » fausse les indicateurs et la confiance des utilisateurs." },
      { q: "Dans GLPI, quelle est la différence entre « Résolu » et « Clos » ?", choix: ["Aucune, ce sont deux libellés du même statut", "Clos signifie que le technicien a trouvé la cause", "Résolu signifie que l'utilisateur a validé la solution", "Résolu : solution proposée ; Clos : validée ou délai écoulé"], bonne: 3, explication: "Le technicien passe le ticket en Résolu en décrivant la solution ; l'utilisateur dispose d'un délai pour la valider ou la refuser, après quoi le ticket est clos." },
      { q: "Quelle clôture de ticket est exploitable ?", choix: ["« Réglé. »", "« Redémarré, ça marche. »", "« Cause, action, vérification par l'utilisateur, prévention. »", "« Problème corrigé à distance, voir avec moi pour les détails techniques. »"], bonne: 2, explication: "Une solution répond à quatre questions : la cause, l'action, la vérification et la prévention. Les autres formulations empêchent de repérer une récurrence ou d'alimenter la base de connaissances." },
      { q: "Un utilisateur dicte au téléphone son mot de passe pour « gagner du temps ». Que faites-vous ?", choix: ["Je le note dans un suivi privé du ticket", "Je l'arrête : on ne demande jamais de mot de passe ; il le changera", "Je l'utilise pour me connecter à sa session puis je l'oublie", "Je le transmets au niveau 2 par courriel"], bonne: 1, explication: "Le support ne demande jamais de mot de passe et n'en écrit jamais dans un ticket. Un mot de passe divulgué est exposé : l'utilisateur doit le changer." },
      { q: "Avant une prise en main à distance du poste d'un utilisateur, que devez-vous faire ?", choix: ["Rien si l'outil permet une connexion silencieuse", "Prévenir son responsable hiérarchique et attendre sa validation écrite par courriel", "Redémarrer son poste", "Obtenir son accord, le noter et le laisser fermer ses documents"], bonne: 3, explication: "Le consentement explicite est requis à chaque session et se note dans le ticket ; l'utilisateur ferme ce qui est confidentiel, on annonce ce qu'on fait, puis on rend la main." },
      { q: "Face à un utilisateur très en colère, quelle est la première étape ?", choix: ["Le laisser parler sans l'interrompre ni se justifier", "Lui expliquer immédiatement que ce n'est pas votre faute", "Lui proposer de rappeler plus tard", "Escalader aussitôt à la direction"], bonne: 0, explication: "Tant qu'il n'a pas exprimé sa frustration, il n'écoute rien. Viennent ensuite reconnaître la gêne, reformuler, proposer une action datée et tenir l'engagement." }
    ]
  },
  tp: {
    titre: "Tenir le centre de services d'une matinée",
    duree: "2 h",
    objectif: "Enregistrer et prioriser une file de demandes avec un registre de tickets scripté, traiter un incident majeur provoqué sur le laboratoire en communiquant comme un centre de services, rédiger suivis, clôture et article de base de connaissances, conduire un appel difficile en jeu de rôle et préparer une RFC avec plan de retour arrière.",
    materiel: [
      "Une VM Windows 11 (évaluation) avec Windows PowerShell 5.1",
      "La VM SRV-LNX01 (Debian 13, nginx) et le script sabotage-m15.sh du TP de m15-c01",
      "Un éditeur de texte pour les tickets, les messages et l'article",
      "Un binôme pour le jeu de rôle (à défaut, un enregistrement audio de vous-même)"
    ],
    etapes: [
      { titre: "Installer le registre de tickets", html: `
<p>Sur la VM Windows, enregistrez le script suivant en UTF-8 avec BOM sous <code>C:&#92;Support&#92;Nouveau-Ticket.ps1</code>. Il applique la matrice impact × urgence du cours, inscrit le délai de prise en charge du SLA interne et ajoute le ticket à un registre CSV (il a été exécuté sans erreur sous Windows PowerShell 5.1 lors de la préparation de ce TP).</p>
<pre><code class="lang-powershell"># Nouveau-Ticket.ps1 : enregistre un ticket et calcule sa priorité (matrice impact x urgence)
param(
    [Parameter(Mandatory = $true)][string]$Titre,
    [Parameter(Mandatory = $true)][string]$Demandeur,
    [Parameter(Mandatory = $true)][ValidateSet('Incident', 'Demande')][string]$Type,
    [Parameter(Mandatory = $true)][ValidateSet('Eleve', 'Moyen', 'Faible')][string]$Impact,
    [Parameter(Mandatory = $true)][ValidateSet('Elevee', 'Moyenne', 'Faible')][string]$Urgence,
    [string]$Registre = 'C:&#92;Support&#92;registre-tickets.csv'
)

$rangImpact  = @{ Eleve = 0; Moyen = 1; Faible = 2 }
$rangUrgence = @{ Elevee = 0; Moyenne = 1; Faible = 2 }
$priseEnCharge = @{ 1 = '15 minutes'; 2 = '30 minutes'; 3 = '2 heures'; 4 = '1 jour ouvré'; 5 = '2 jours ouvrés' }

$niveau = $rangImpact[$Impact] + $rangUrgence[$Urgence] + 1

$dossier = Split-Path -Path $Registre -Parent
if (-not (Test-Path -Path $dossier)) { New-Item -ItemType Directory -Path $dossier -Force | Out-Null }
$rang = 1
if (Test-Path -Path $Registre) { $rang = @(Import-Csv -Path $Registre -Delimiter ';').Count + 1 }

$ticket = [PSCustomObject]@{
    Numero        = '{0:yyyy}-{1:D4}' -f (Get-Date), $rang
    Ouverture     = Get-Date -Format 'dd/MM/yyyy HH:mm'
    Type          = $Type
    Titre         = $Titre
    Demandeur     = $Demandeur
    Impact        = $Impact
    Urgence       = $Urgence
    Priorite      = 'P' + $niveau
    PriseEnCharge = $priseEnCharge[$niveau]
    Statut        = 'Nouveau'
}
$ticket | Export-Csv -Path $Registre -Delimiter ';' -NoTypeInformation -Encoding UTF8 -Append
$ticket</code></pre>
<p>Deux tables distinctes sont nécessaires pour l'impact et l'urgence : les clés d'une table de hachage PowerShell ignorent la casse, et « Faible » y figurerait deux fois. Vérifiez la matrice : Élevé et Élevée donnent P1, Faible et Faible donnent P5, Moyen et Moyenne donnent P3.</p>` },
      { titre: "Qualifier et enregistrer la file", html: `
<p>Enregistrez les six entrées de l'exercice 2, une par appel, par exemple :</p>
<pre><code class="lang-powershell">Set-Location C:&#92;Support
.&#92;Nouveau-Ticket.ps1 -Titre "Agence de Grenoble sans accès aux serveurs du siège" -Demandeur "s.bernard" -Type Incident -Impact Eleve -Urgence Elevee
.&#92;Nouveau-Ticket.ps1 -Titre "Logiciel de cartographie à installer" -Demandeur "l.petit" -Type Demande -Impact Faible -Urgence Faible</code></pre>
<p>Pour les demandes, la priorité calculée n'est qu'indicative : elles suivent leur propre circuit. Affichez ensuite la file dans l'ordre de traitement, incidents d'abord (tri décroissant sur le type), puis par priorité :</p>
<pre><code class="lang-powershell">Import-Csv C:&#92;Support&#92;registre-tickets.csv -Delimiter ';' |
    Sort-Object @{ Expression = 'Type'; Descending = $true }, Priorite | Format-Table Numero, Type, Priorite, PriseEnCharge, Titre -AutoSize</code></pre>
<p>Ouvrez le fichier dans un tableur et vérifiez que l'ordre obtenu correspond à celui de la correction.</p>` },
      { titre: "Déclencher l'incident majeur et communiquer", html: `
<p>Votre binôme lance <code>sudo bash /root/sabotage-m15.sh</code> sur SRV-LNX01 et vous annonce : « L'application de suivi des tournées ne répond plus, ni au siège ni à l'agence. » Déclenchez un chronomètre. Dans les quinze minutes (délai de prise en charge P1) :</p>
<ul>
  <li>enregistrez le ticket P1 avec le script ;</li>
  <li>rédigez et « envoyez » à votre binôme le message collectif d'incident majeur, sur le modèle du cours (ce qui ne fonctionne pas, qui est touché, contournement, heure du prochain point) ;</li>
  <li>notez l'heure d'envoi.</li>
</ul>` },
      { titre: "Diagnostiquer en tenant le ticket", html: `
<p>Diagnostiquez la panne avec la méthode de m15-c01 (symptôme exact, hypothèses, tests non intrusifs, changement recherché, une seule correction). Tenez dans un fichier texte les suivis du ticket : suivis <strong>privés</strong> datés (commandes, résultats, hypothèses) et suivis <strong>publics</strong> rédigés pour les utilisateurs. Si le diagnostic dépasse l'heure annoncée du prochain point, envoyez un message de point d'étape, même sans nouvelle. Après correction, faites confirmer le retour du service par votre binôme, depuis le client, puis envoyez le message de fin d'incident.</p>` },
      { titre: "Rédiger la clôture et l'article", html: `
<p>Rédigez la solution du ticket P1 en répondant aux quatre questions du cours : cause, action, vérification, prévention. Rédigez ensuite l'article de base de connaissances interne correspondant (titre formulé comme un symptôme, environnement, cause, résolution pas à pas avec les commandes exactes, vérifications, date et auteur). Faites relire l'article par votre binôme : peut-il appliquer la résolution sans vous poser de question ?</p>` },
      { titre: "Jeu de rôle : l'appel difficile", html: `
<p>Votre binôme joue Lucas Petit, très mécontent : son ticket de poste lent est « en attente » depuis deux jours sans rappel. Conduisez l'appel en suivant les étapes du cours : accueillir, laisser parler, reconnaître, reformuler, proposer une action datée avec un contournement, conclure. Le binôme note sur une grille : l'interruption éventuelle, la reformulation, le jargon employé, l'engagement pris et son réalisme. Inversez ensuite les rôles avec une variante : l'appelant exige les droits d'administrateur « pour aller plus vite ». Vous refusez en expliquant la règle et en proposant l'alternative prévue.</p>` },
      { titre: "Préparer une RFC", html: `
<p>Rédigez la RFC du changement suivant : sur SRV-LNX01, ajouter dans la configuration de nginx l'en-tête de sécurité <code>add_header X-Content-Type-Options nosniff;</code>, dans la fenêtre de maintenance du mardi 19 h-21 h. La RFC précise l'objectif, le risque, l'impact, la date, le plan de mise en œuvre, le plan de retour arrière avec sa durée et les tests. Réalisez ensuite le changement sur le laboratoire en suivant votre RFC :</p>
<pre><code class="lang-bash">sudo cp -a /etc/nginx/sites-available/default /root/default.$(date +%F).bak
sudo nano /etc/nginx/sites-available/default
sudo nginx -t
sudo systemctl reload nginx
curl -sI http://127.0.0.1/ | grep -i x-content-type-options</code></pre>
<p>Appliquez volontairement le plan de retour arrière (restauration du fichier, <code>nginx -t</code>, rechargement), chronométrez-le et comparez avec la durée annoncée dans la RFC.</p>` },
      { titre: "Bilan de la matinée", html: `
<p>Mettez à jour la colonne <code>Statut</code> du registre dans le tableur (Résolu, En attente) et calculez pour chaque ticket traité le délai réel de prise en charge. Le SLA a-t-il été respecté pour le P1 ? Rédigez un bilan de dix lignes : ce qui a bien fonctionné, ce qui a retardé la prise en charge, une amélioration de procédure.</p>` }
    ],
    verification: [
      "Le script Nouveau-Ticket.ps1 fonctionne et attribue P1, P3 et P5 aux combinaisons de contrôle",
      "La file de six entrées est enregistrée, les demandes distinguées des incidents, et l'ordre de traitement correspond à la correction",
      "Le message d'incident majeur est envoyé dans les quinze minutes et contient périmètre, contournement et heure du prochain point",
      "Le ticket P1 comporte des suivis privés et publics datés et une solution répondant aux quatre questions",
      "L'article de base de connaissances est applicable par le binôme sans explication complémentaire",
      "La grille du jeu de rôle est remplie et le refus des droits d'administrateur est argumenté",
      "La RFC est rédigée, le changement réalisé puis annulé selon le plan de retour arrière, dont la durée est mesurée"
    ],
    pourAllerPlusLoin: `
<p>Installez GLPI sur une VM Debian 13 dédiée en suivant la documentation officielle de l'éditeur (prérequis PHP et base de données de la version choisie), créez les catégories de tickets, une matrice de priorité et un SLA reprenant les délais du cours, puis rejouez la matinée dans l'outil. Observez le passage de Résolu à Clos et le rattachement de plusieurs incidents à un problème.</p>`
  }
});

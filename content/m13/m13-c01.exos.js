COURSE.registerExos({
  id: "m13-c01",
  exercices: [
    {
      titre: "Quel critère de sécurité est atteint ?",
      niveau: 1,
      enonce: `
<p>Pour chacun des incidents suivants, survenus dans des PME, indiquez le ou les critères de sécurité principalement atteints : disponibilité, intégrité, confidentialité, traçabilité, authenticité. Justifiez en une phrase.</p>
<ol>
  <li>Le serveur de fichiers SRV-FIC01 est chiffré par un rançongiciel un lundi matin.</li>
  <li>Le dossier « Paie » de la Comptabilité est partagé par erreur avec le groupe « Tout le monde » depuis six mois.</li>
  <li>Un courriel semblant venir d'un fournisseur habituel annonce un nouveau RIB ; la comptable met à jour la fiche du fournisseur.</li>
  <li>Après un incident, on découvre que tous les techniciens utilisaient le même compte « admin » pour administrer le pare-feu.</li>
  <li>Le site vitrine public de l'entreprise affiche un message de revendication à la place de la page d'accueil.</li>
  <li>Le portable non chiffré d'un commercial, contenant le fichier clients, est volé dans une voiture.</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Disponibilité</strong> : les fichiers existent toujours mais sont inutilisables. Avec la double extorsion, la <strong>confidentialité</strong> est très probablement atteinte aussi : les données ont souvent été copiées avant le chiffrement.</li>
  <li><strong>Confidentialité</strong> : des personnes non autorisées pouvaient lire des données personnelles et des salaires. C'est aussi une violation de données personnelles au sens du RGPD (traitée en m13-c06).</li>
  <li><strong>Authenticité</strong> (l'origine annoncée du message est fausse) puis <strong>intégrité</strong> (une donnée de référence, le RIB, a été modifiée de façon non autorisée). C'est le schéma du faux fournisseur : la parade est le rappel à un numéro connu avant toute modification de coordonnées bancaires.</li>
  <li><strong>Traçabilité</strong> : avec un compte partagé, impossible de savoir qui a fait quoi. Les comptes doivent être nominatifs pour que la journalisation ait une valeur.</li>
  <li><strong>Intégrité</strong> : le contenu du site a été modifié sans autorisation. La confidentialité n'est pas en cause, puisque le contenu est public, comme le montre le tableau d'analyse des besoins du cours.</li>
  <li><strong>Confidentialité</strong> : le voleur peut lire le disque. Le chiffrement du disque (BitLocker, traité en m13-c02) aurait transformé cette fuite en simple perte de matériel.</li>
</ol>
<p>Retenez qu'un même incident atteint souvent plusieurs critères : l'analyse sert à choisir les mesures, pas à ranger l'incident dans une seule case.</p>`
    },
    {
      titre: "Décomposer un risque et choisir son traitement",
      niveau: 1,
      enonce: `
<p>Pour chacune des trois situations relevées à Transports Durand, identifiez l'actif, la menace, la vulnérabilité et l'impact. Proposez ensuite une option de traitement (réduire, transférer, éviter, accepter) en précisant qui doit la décider.</p>
<ol>
  <li>Un ancien serveur FTP, installé il y a huit ans pour échanger des fichiers avec un client qui ne travaille plus avec l'entreprise, est toujours accessible depuis Internet. Son logiciel n'est plus mis à jour.</li>
  <li>Le VPN des télétravailleurs n'est protégé que par un identifiant et un mot de passe.</li>
  <li>La salle serveur du siège est située au sous-sol, dans une zone classée inondable. Déménager la salle coûterait plusieurs centaines de milliers d'euros.</li>
</ol>`,
      correction: `
<table>
  <thead><tr><th>Situation</th><th>Actif</th><th>Menace</th><th>Vulnérabilité</th><th>Impact</th></tr></thead>
  <tbody>
    <tr><td>1. Serveur FTP</td><td>Le serveur et le réseau interne auquel il donne accès</td><td>Attaquants qui balaient Internet à la recherche de services non corrigés</td><td>Service exposé, inutile et non maintenu</td><td>Intrusion, puis rebond vers le réseau interne</td></tr>
    <tr><td>2. VPN</td><td>L'accès au réseau interne</td><td>Vol de mots de passe (hameçonnage, logiciel voleur d'informations, réutilisation)</td><td>Absence de double authentification</td><td>Connexion d'un attaquant avec un compte valide, pouvant aller jusqu'au rançongiciel</td></tr>
    <tr><td>3. Salle serveur</td><td>Les serveurs et leurs données</td><td>Inondation (menace non humaine)</td><td>Emplacement en sous-sol</td><td>Arrêt de toute l'activité, perte de matériel</td></tr>
  </tbody>
</table>
<ol>
  <li><strong>Éviter</strong> : le service ne sert plus, on le supprime (après avoir vérifié qu'aucun usage ne subsiste). C'est l'exemple même du cours : retirer un service exposé qui ne sert plus. La décision est simple et peut être proposée par le technicien et validée par son responsable.</li>
  <li><strong>Réduire</strong> : activer la double authentification sur le VPN (m13-c05). C'est le scénario du cas réel du cours : la MFA aurait arrêté la chaîne dès la première étape.</li>
  <li>Le déménagement étant hors de proportion, on combine <strong>réduire</strong> (serveurs surélevés, détecteur d'eau, sauvegarde hors site testée, plan de reprise) et <strong>transférer</strong> une partie des conséquences financières à une assurance. Le risque résiduel est ensuite <strong>accepté</strong> : cette décision appartient à la <strong>direction</strong> et doit être écrite, jamais prise implicitement par le technicien.</li>
</ol>`
    },
    {
      titre: "Lire des vecteurs CVSS et prioriser des avis",
      niveau: 2,
      enonce: `
<p>Lundi matin, votre veille fait remonter quatre vulnérabilités. L'inventaire de Transports Durand vous indique les produits réellement installés.</p>
<table>
  <thead><tr><th>Réf.</th><th>Produit</th><th>Vecteur CVSS 3.1</th><th>Score</th><th>Informations complémentaires</th></tr></thead>
  <tbody>
    <tr><td>A</td><td>Un serveur d'applications Java</td><td><code>AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H</code></td><td>9,8</td><td>Produit absent de l'inventaire</td></tr>
    <tr><td>B</td><td>La passerelle VPN de l'entreprise, exposée sur Internet</td><td><code>AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:N/A:N</code></td><td>7,5</td><td>Alerte du CERT-FR : exploitation active constatée ; inscrite au catalogue KEV de la CISA</td></tr>
    <tr><td>C</td><td>Windows 11, sur tous les postes</td><td><code>AV:L/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H</code></td><td>7,8</td><td>Correctif publié dans la mise à jour mensuelle</td></tr>
    <tr><td>D</td><td>Le navigateur installé sur tous les postes</td><td><code>AV:N/AC:L/PR:N/UI:R/S:U/C:H/I:H/A:H</code></td><td>8,8</td><td>Correctif publié</td></tr>
  </tbody>
</table>
<ol>
  <li>Donnez la gravité (selon le tableau du cours) de chaque vulnérabilité.</li>
  <li>Traduisez en français les vecteurs de B et de C : que doit posséder ou faire un attaquant pour exploiter chacune ?</li>
  <li>Que signifie <code>UI:R</code> dans le vecteur de D, et quelle mesure organisationnelle réduit ce risque en attendant le correctif ?</li>
  <li>Classez les quatre vulnérabilités par ordre de traitement et justifiez. Que faites-vous de A ?</li>
</ol>`,
      correction: `
<ol>
  <li>A : 9,8, <strong>critique</strong> ; B : 7,5, <strong>élevée</strong> ; C : 7,8, <strong>élevée</strong> ; D : 8,8, <strong>élevée</strong> (de 7,0 à 8,9).</li>
  <li><strong>B</strong> : exploitable par le réseau (AV:N), sans complexité particulière (AC:L), sans compte (PR:N), sans action d'un utilisateur (UI:N) ; l'impact porte sur la seule confidentialité (C:H, I:N, A:N), par exemple la lecture de données de session ou d'identifiants. N'importe qui sur Internet peut l'exploiter. <strong>C</strong> : l'attaquant doit déjà pouvoir exécuter du code sur le poste (AV:L, local) avec un compte ordinaire (PR:L) ; c'est typiquement une <strong>élévation de privilèges</strong> utilisée après un premier accès, par exemple après un hameçonnage réussi.</li>
  <li><code>UI:R</code> (<em>User Interaction: Required</em>) : un utilisateur doit agir, par exemple visiter une page piégée. Rappeler aux utilisateurs de ne pas suivre de liens reçus de façon inattendue et de vérifier la destination d'un lien réduit le risque ; le correctif reste indispensable.</li>
  <li>Ordre proposé :
    <ul>
      <li><strong>1. B, immédiatement</strong> : équipement de bordure exposé par nature, exploitation active confirmée. Malgré le score le plus bas des quatre, c'est l'urgence absolue, exactement comme dans le piège signalé par le cours. Si le correctif ne peut pas être appliqué tout de suite, suivre les mesures de contournement de l'éditeur, et rechercher dans les journaux des traces d'exploitation antérieures.</li>
      <li><strong>2. D</strong> : tous les postes, exploitable à distance dès qu'un utilisateur visite une page piégée ; la mise à jour d'un navigateur est rapide.</li>
      <li><strong>3. C</strong> : elle demande un premier accès au poste, mais elle permet de devenir administrateur local ; elle se traite dans le cycle mensuel des correctifs (m13-c02), sans attendre la fin du mois.</li>
      <li><strong>A</strong> : malgré son score de 9,8, elle ne concerne pas l'entreprise si le produit est réellement absent. On ne l'ignore pas pour autant : on <strong>vérifie</strong> que le produit n'est embarqué dans aucune application ni aucun équipement (un inventaire incomplet est une vulnérabilité en soi), puis on clôt le point en le documentant.</li>
    </ul>
  </li>
</ol>
<p>Le score CVSS mesure une gravité technique ; la priorité se décide en le croisant avec l'<strong>exposition</strong> et l'<strong>exploitation réelle</strong> (alertes du CERT-FR, catalogue KEV, indicateur EPSS).</p>`
    },
    {
      titre: "Reconstituer la chaîne d'une attaque",
      niveau: 2,
      enonce: `
<p>Une entreprise de négoce de 60 salariés, Négoce Alpin (fictive), vous transmet la chronologie établie après un chiffrement généralisé :</p>
<ul>
  <li>J-25 : un comptable reçoit un faux avis de livraison de transporteur ; il ouvre la pièce jointe, qui installe un logiciel malveillant ;</li>
  <li>J-24 : le logiciel s'inscrit au démarrage du poste et contacte régulièrement un serveur extérieur ;</li>
  <li>J-20 : l'attaquant récupère le mot de passe d'un compte d'administration du domaine, ouvert sur ce poste par un technicien venu l'avant-veille ;</li>
  <li>J-18 à J-3 : il se connecte aux serveurs de fichiers et au serveur de sauvegarde ;</li>
  <li>J-2 : 40 Go de données partent vers un service de stockage en ligne, un dimanche ;</li>
  <li>J-1 : les sauvegardes accessibles par le réseau sont supprimées ;</li>
  <li>J : les serveurs sont chiffrés à 3 h du matin ; une note réclame une rançon et menace de publier les données.</li>
</ul>
<ol>
  <li>Associez chaque étape à une tactique MITRE ATT&amp;CK citée dans le cours.</li>
  <li>Pour chaque étape, proposez une mesure qui aurait pu interrompre la chaîne ou, au moins, la détecter.</li>
  <li>Quel nom donne-t-on au fait de voler les données avant de les chiffrer ? Pourquoi une restauration réussie ne règle-t-elle pas tout ?</li>
  <li>Quel principe a été violé à J-20, et comment l'organisation de l'administration de Transports Durand l'évite-t-elle ?</li>
</ol>`,
      correction: `
<table>
  <thead><tr><th>Étape</th><th>Tactique</th><th>Mesure de prévention ou de détection</th></tr></thead>
  <tbody>
    <tr><td>J-25 pièce jointe ouverte</td><td>Accès initial (hameçonnage, T1566), puis exécution</td><td>Filtrage de la messagerie, sensibilisation et signalement, EDR, contrôle des applications</td></tr>
    <tr><td>J-24 démarrage automatique, contact extérieur</td><td>Persistance ; commande et contrôle</td><td>EDR ; filtrage sortant et journaux du pare-feu (connexions régulières vers une destination inconnue)</td></tr>
    <tr><td>J-20 mot de passe d'administrateur volé</td><td>Accès aux identifiants</td><td>Compte d'administration du domaine jamais ouvert sur un poste utilisateur (modèle en tiers, m13-c05), LAPS, Credential Guard</td></tr>
    <tr><td>J-18 à J-3 connexions aux serveurs</td><td>Découverte, mouvement latéral (avec des comptes valides, T1078)</td><td>Segmentation et filtrage inter-VLAN, surveillance des connexions des comptes à privilèges</td></tr>
    <tr><td>J-2 envoi de 40 Go</td><td>Exfiltration</td><td>Filtrage sortant, supervision des volumes (un dimanche, le volume est anormal)</td></tr>
    <tr><td>J-1 suppression des sauvegardes</td><td>Impact (préparation)</td><td>Copie hors ligne ou immuable, non joignable avec les comptes du domaine (règle 3-2-1, m12-c01)</td></tr>
    <tr><td>J chiffrement</td><td>Impact (chiffrement de données, T1486)</td><td>Plan de reprise testé à partir de la sauvegarde hors ligne</td></tr>
  </tbody>
</table>
<ol start="3">
  <li>C'est la <strong>double extorsion</strong>. Restaurer rend les données disponibles, mais ne rend pas la confidentialité : les données copiées peuvent être publiées. Il faut en outre traiter la violation de données personnelles (m13-c06).</li>
  <li>Le <strong>moindre privilège</strong>, dans sa déclinaison du modèle en tiers : un compte d'administration du domaine ne doit jamais s'ouvrir sur un poste utilisateur, où ses identifiants peuvent être récupérés. À Transports Durand, l'administrateur utilise un compte distinct, <code>adm.dupont</code>, et le support des postes passe par des comptes de moindre niveau et LAPS (m13-c05).</li>
</ol>
<p>La chaîne a duré 25 jours : autant d'occasions de la casser. Plus on intervient tôt, moins les dégâts sont importants ; c'est l'intérêt de la kill chain pour un défenseur.</p>`
    },
    {
      titre: "Construire une défense en profondeur et la défendre devant la direction",
      niveau: 3,
      enonce: `
<p>Vous arrivez à Transports Durand. Votre premier tour d'horizon relève :</p>
<ul>
  <li>a) le VPN des télétravailleurs est protégé par un simple mot de passe ;</li>
  <li>b) tous les utilisateurs sont administrateurs de leur poste « pour pouvoir installer des imprimantes » ;</li>
  <li>c) la sauvegarde est copiée chaque nuit sur un partage de SRV-SAV01 accessible avec un compte du domaine ; il n'existe aucune copie hors ligne ;</li>
  <li>d) les journaux du pare-feu existent mais personne ne les consulte ;</li>
  <li>e) aucune procédure n'encadre les changements de coordonnées bancaires des fournisseurs ;</li>
  <li>f) le prestataire de maintenance du logiciel de tournées dispose d'un accès à distance permanent, avec un compte générique « maintenance ».</li>
</ul>
<ol>
  <li>Rattachez chaque constat à une ou plusieurs couches de la défense en profondeur et au principe de protection qu'il enfreint.</li>
  <li>Classez les six constats par priorité, en vous appuyant sur les menaces dominantes pour une PME.</li>
  <li>Rédigez, en trois ou quatre phrases destinées à la direction, la justification de la mesure que vous jugez prioritaire, en termes de risque métier.</li>
  <li>Le directeur refuse la mesure du constat f), jugée « gênante pour le prestataire ». Que faites-vous ?</li>
</ol>`,
      correction: `
<table>
  <thead><tr><th>Constat</th><th>Couche</th><th>Principe enfreint</th><th>Mesure</th></tr></thead>
  <tbody>
    <tr><td>a) VPN sans MFA</td><td>Périmètre ; identités</td><td>Défense en profondeur (une seule barrière : le mot de passe)</td><td>MFA sur le VPN (m13-c05)</td></tr>
    <tr><td>b) utilisateurs administrateurs</td><td>Systèmes ; identités</td><td>Moindre privilège</td><td>Retrait des droits d'administration, déploiement des imprimantes par stratégie de groupe</td></tr>
    <tr><td>c) sauvegarde joignable par le domaine</td><td>Données</td><td>Prévoir l'échec de toutes les couches</td><td>Copie hors ligne ou immuable, testée (m12)</td></tr>
    <tr><td>d) journaux non lus</td><td>Toutes (détection)</td><td>Chaque couche doit aussi détecter</td><td>Alertes sur les événements clés, revue régulière, supervision</td></tr>
    <tr><td>e) changements de RIB</td><td>Politique et organisation</td><td>Séparation des tâches ; authenticité</td><td>Rappel à un numéro connu, validation par une seconde personne</td></tr>
    <tr><td>f) prestataire permanent et générique</td><td>Périmètre ; identités</td><td>Moindre privilège, traçabilité, réduction de la surface d'attaque</td><td>Compte nominatif avec MFA, accès ouvert seulement pendant les interventions, journalisé</td></tr>
  </tbody>
</table>
<p><strong>2. Priorités</strong> (une proposition argumentée ; d'autres ordres se défendent) :</p>
<ol>
  <li><strong>a)</strong> la compromission de comptes sans MFA est la porte d'entrée la plus fréquente des rançongiciels ;</li>
  <li><strong>c)</strong> sans copie hors ligne, un rançongiciel rend la reprise impossible : c'est la dernière ligne de défense ;</li>
  <li><strong>f)</strong> accès permanent, exposé, non traçable : risque de chaîne d'approvisionnement ;</li>
  <li><strong>e)</strong> mesure purement organisationnelle, gratuite, contre la fraude au faux fournisseur ;</li>
  <li><strong>b)</strong> elle limite fortement les dégâts d'un poste compromis, mais demande de préparer le déploiement des imprimantes ;</li>
  <li><strong>d)</strong> indispensable, mais elle demande des outils et du temps de façon durable.</li>
</ol>
<p>Les mesures e) et f) coûtent presque rien : elles peuvent être lancées dès la première semaine, en parallèle des autres.</p>
<p><strong>3. Exemple de justification</strong> : « Aujourd'hui, un seul mot de passe volé, par un courriel piégé ou sur l'ordinateur personnel d'un salarié, suffit à entrer dans notre réseau par le VPN. C'est le scénario le plus fréquent des attaques par rançongiciel, qui arrêteraient les tournées pendant plusieurs semaines. La double authentification bloque ce scénario pour un coût de quelques jours de mise en place. Je propose de l'activer pour les télétravailleurs dès le mois prochain. »</p>
<p><strong>4. Refus de la direction</strong> : la décision d'accepter un risque appartient bien à la direction. Votre rôle est de lui permettre de décider en connaissance de cause : décrire le risque (un attaquant qui obtient ce compte entre chez Transports Durand comme le prestataire, sans que l'on sache qui s'est connecté), proposer un compromis (compte nominatif avec MFA, accès ouvert à la demande et journalisé), puis, si le refus est maintenu, <strong>le faire consigner par écrit</strong> (acceptation du risque). Vous ne contournez pas la décision, et vous ne l'appliquez pas non plus sans trace.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Un courriel imitant un fournisseur fait modifier le RIB enregistré pour ce fournisseur. Quels critères sont principalement atteints ?", choix: ["La disponibilité", "L'authenticité et l'intégrité", "La confidentialité seule", "Aucun, puisque aucun système n'a été piraté"], bonne: 1, explication: "L'origine du message est usurpée (authenticité) et une donnée de référence est modifiée sans autorisation (intégrité). Aucun piratage technique n'est nécessaire : c'est précisément ce qui rend la fraude au faux fournisseur efficace." },
      { q: "Un vieux serveur exposé sur Internet ne sert plus à rien. Vous le supprimez. Quelle option de traitement du risque appliquez-vous ?", choix: ["Éviter", "Transférer", "Accepter", "Réduire"], bonne: 0, explication: "Supprimer l'élément à l'origine du risque, c'est éviter le risque. Réduire consisterait à garder le serveur en le protégeant, transférer à faire porter les conséquences par un tiers, accepter à ne rien faire." },
      { q: "Qui doit décider d'accepter un risque résiduel ?", choix: ["Le technicien qui l'a identifié", "Le prestataire concerné", "La direction, par une décision écrite", "L'assureur, qui fixe le niveau de risque couvert par le contrat"], bonne: 2, explication: "Accepter un risque engage l'entreprise : c'est une décision de la direction, prise en connaissance de cause et consignée par écrit. Le technicien éclaire la décision ; il ne la prend pas." },
      { q: "Un rançongiciel est lancé par un utilisateur sans droits d'administration. Selon le principe du moindre privilège, que peut-il chiffrer ?", choix: ["Tous les serveurs du domaine", "Rien du tout, faute de droits d'administration", "Ce que cet utilisateur peut écrire", "Uniquement le disque système du poste"], bonne: 2, explication: "Un programme agit avec les droits du compte qui le lance : il chiffre ce que cet utilisateur peut modifier (son profil, les partages où il a l'écriture). Lancé avec les droits d'administrateur du domaine, il pourrait chiffrer toute l'entreprise." },
      { q: "Un collègue propose de passer le service SSH d'un serveur exposé sur le port 2222 « pour le sécuriser ». Qu'en pensez-vous ?", choix: ["C'est suffisant si le mot de passe est long", "C'est indispensable : sans ce changement, le serveur sera forcément compromis par les robots", "C'est interdit par l'ANSSI", "Cela réduit le bruit dans les journaux, sans remplacer une vraie mesure"], bonne: 3, explication: "Cacher un service sur un port non standard relève de la sécurité par l'obscurité : un balayage le retrouve vite. Le changement peut réduire le bruit des tentatives automatiques, mais ne remplace ni l'authentification par clé ni le filtrage." },
      { q: "La comptable reçoit un courriel du « directeur » demandant un virement urgent et confidentiel. Quelle est la bonne réaction ?", choix: ["Rappeler le directeur à son numéro habituel", "Répondre au courriel pour demander confirmation", "Appeler le numéro indiqué dans le message", "Faire le virement, puis prévenir le support"], bonne: 0, explication: "Urgence, autorité et confidentialité sont les trois leviers de la fraude au président. On vérifie par un autre canal, à un numéro connu : répondre au courriel ou appeler le numéro fourni mène à l'escroc." },
      { q: "Qu'appelle-t-on la double extorsion ?", choix: ["Le paiement de deux rançons successives au même groupe criminel pour deux clés différentes", "Le vol des données avant leur chiffrement, avec menace de publication", "Le chiffrement des données et des sauvegardes", "Une attaque menée par deux groupes en même temps"], bonne: 1, explication: "Les groupes copient les données avant de les chiffrer, puis menacent de les publier. Une restauration réussie rend la disponibilité mais ne règle pas l'atteinte à la confidentialité." },
      { q: "Deux avis arrivent : une faille notée 9,8 sur un produit absent de votre parc, et une faille notée 7,5, activement exploitée, sur votre passerelle VPN exposée. Que traitez-vous en premier ?", choix: ["La faille notée 9,8, car son score est le plus élevé", "Les deux en même temps, au prochain cycle mensuel", "Aucune tant que l'éditeur n'a pas publié de correctif", "La faille de la passerelle VPN"], bonne: 3, explication: "Le score CVSS mesure une gravité technique, pas le risque chez vous. Un équipement exposé avec une exploitation active est une urgence ; la faille 9,8 se clôt après avoir vérifié que le produit est bien absent." },
      { q: "Dans le vecteur CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H, que signifie UI:N ?", choix: ["Aucun impact sur l'intégrité", "Aucune action de l'utilisateur n'est nécessaire", "La faille n'est pas exploitable par le réseau", "L'attaquant n'a besoin d'aucun compte sur le système visé pour agir"], bonne: 1, explication: "UI (User Interaction) à N : l'exploitation ne demande aucune action d'un utilisateur. L'absence de compte nécessaire correspond à PR:N, l'impact sur l'intégrité à I:H, l'accès réseau à AV:N." },
      { q: "Quelle gravité correspond à un score CVSS de 6,5 ?", choix: ["Moyenne", "Faible", "Élevée", "Critique"], bonne: 0, explication: "Le barème est : 0,1 à 3,9 faible ; 4,0 à 6,9 moyenne ; 7,0 à 8,9 élevée ; 9,0 à 10,0 critique. Un score de 6,5 est donc de gravité moyenne." },
      { q: "Quelle est la différence entre un avis et une alerte du CERT-FR ?", choix: ["L'avis concerne les particuliers, l'alerte les entreprises", "L'alerte est payante, l'avis gratuit", "L'alerte signale une vulnérabilité activement exploitée, à traiter en urgence", "Il n'y en a aucune : ce sont deux noms différents pour le même type de bulletin de sécurité"], bonne: 2, explication: "Les avis décrivent des vulnérabilités et les correctifs disponibles ; les alertes signalent des vulnérabilités activement exploitées, qui demandent une action immédiate. Les deux sont publics et gratuits." },
      { q: "Quel est l'intérêt principal de la kill chain pour un défenseur ?", choix: ["Prévoir la date exacte du chiffrement", "Chaque étape est une occasion de détecter et d'interrompre l'attaque", "Identifier avec certitude l'auteur de l'attaque et le pays d'où il opère réellement", "Remplacer l'analyse de risques"], bonne: 1, explication: "Une intrusion s'étale sur des jours ou des semaines ; chaque étape (accès initial, persistance, vol d'identifiants, mouvement latéral, exfiltration) offre une occasion de casser la chaîne, d'autant moins coûteuse qu'elle est précoce." },
      { q: "Pour une PME, quelle mesure réduit le mieux le risque lié à la chaîne d'approvisionnement ?", choix: ["Maîtriser les accès des prestataires", "Changer de fournisseur chaque année", "Interdire toute mise à jour logicielle", "Exiger un certificat ISO de chaque fournisseur"], bonne: 0, explication: "Le cours recommande des comptes nominatifs avec MFA, des accès ouverts seulement pendant les interventions et journalisés. Interdire les mises à jour aggraverait le risque de vulnérabilités non corrigées." },
      { q: "Après une campagne d'hameçonnage simulé, quel indicateur reflète le mieux la maturité de l'entreprise ?", choix: ["Le taux de clic seul", "Le nombre de salariés sanctionnés", "Le nombre de messages envoyés", "Le taux de signalement"], bonne: 3, explication: "L'objectif est de créer le réflexe de signaler : un message signalé en quelques minutes permet de protéger tous les autres destinataires. Une campagne sert à former, jamais à sanctionner." }
    ]
  },
  tp: {
    titre: "Cartographier la surface d'attaque du laboratoire et tenir un registre des risques",
    duree: "1 h 30",
    objectif: "Inventorier les actifs, les services exposés et les comptes privilégiés de deux machines du laboratoire, rapprocher les versions installées d'un avis de sécurité, réduire la surface d'attaque et consigner les risques dans un registre.",
    materiel: [
      "La VM SRV-LNX01 (Debian 13) du laboratoire, sur le réseau interne LAB",
      "Une VM Windows 11 en version d'évaluation, nommée PC-SIE-012, sur le réseau LAB",
      "Un accès Internet sur la machine hôte pour consulter le site du CERT-FR",
      "Un tableur pour l'inventaire et le registre des risques"
    ],
    etapes: [
      { titre: "Cadre du TP", html: `
<p>Toutes les commandes de ce TP s'exécutent <strong>sur vos propres machines virtuelles</strong>, pour observer leur configuration. Aucun balayage ni aucun test n'est dirigé vers une autre machine : tester la sécurité d'un système sans autorisation écrite de son propriétaire est un délit (articles 323-1 et suivants du Code pénal), même sur le réseau de votre employeur.</p>` },
      { titre: "Dresser l'inventaire des actifs et de leurs besoins", html: `
<p>Dans le tableur, créez une feuille « Actifs » avec les colonnes : actif, rôle, disponibilité, intégrité, confidentialité, commentaire. Renseignez au moins SRV-LNX01 (application web des tournées), SRV-FIC01 (fichiers, dont la paie), SRV-SAV01 (sauvegardes) et PC-SIE-012 (poste partagé). Notez chaque besoin sur quatre niveaux (faible, moyen, fort, très fort) et justifiez-le en une phrase, comme dans le tableau du cours.</p>` },
      { titre: "Relever les services en écoute et les comptes de SRV-LNX01", html: `
<p>Sur SRV-LNX01 :</p>
<pre><code class="lang-bash">sudo ss -tlnp
systemctl list-units --type=service --state=running
getent group sudo
getent passwd | awk -F: '$3 &gt;= 1000 &amp;&amp; $3 &lt; 65534 {print $1}'</code></pre>
<p>Pour chaque port en écoute, notez le processus, l'adresse d'écoute (<code>0.0.0.0</code> ou <code>[::]</code> : toutes les interfaces ; <code>127.0.0.1</code> : la machine seule) et répondez : ce service est-il nécessaire au rôle du serveur ? Listez les comptes humains et les membres du groupe <code>sudo</code>.</p>` },
      { titre: "Relever les services en écoute et les administrateurs de PC-SIE-012", html: `
<p>Sur la VM Windows 11, dans une console PowerShell ouverte en administrateur :</p>
<pre><code class="lang-powershell">Get-NetTCPConnection -State Listen | Sort-Object LocalPort |
  Select-Object LocalAddress, LocalPort, OwningProcess,
    @{n='Processus';e={(Get-Process -Id $_.OwningProcess).ProcessName}}
Get-LocalGroupMember -SID "S-1-5-32-544"
Get-LocalUser | Select-Object Name, Enabled, LastLogon</code></pre>
<p>Le SID <code>S-1-5-32-544</code> désigne le groupe local des administrateurs, quelle que soit la langue du système. Relevez les ports en écoute sur toutes les interfaces et les comptes membres de ce groupe : lesquels sont justifiés pour un poste partagé ?</p>` },
      { titre: "Rapprocher une version installée d'un avis de sécurité", html: `
<p>Sur SRV-LNX01, relevez la version du serveur SSH et les mises à jour en attente :</p>
<pre><code class="lang-bash">ssh -V
dpkg -l openssh-server
sudo apt update
apt list --upgradable</code></pre>
<p>Sur la machine hôte, consultez sur le site du CERT-FR les avis les plus récents concernant OpenSSH ou Debian. Pour un avis, notez : l'identifiant CVE, le score CVSS et son vecteur s'ils sont donnés, les versions concernées, le correctif. Concluez : votre VM est-elle concernée ? Si une mise à jour de sécurité est en attente, appliquez-la (<code>sudo apt upgrade</code>) et vérifiez de nouveau.</p>` },
      { titre: "Réduire la surface d'attaque", html: `
<p>Si l'étape 3 a révélé un service en écoute sans utilité pour le rôle du serveur, arrêtez-le et empêchez son démarrage, puis vérifiez :</p>
<pre><code class="lang-bash">sudo systemctl disable --now nom-du-service
sudo ss -tlnp</code></pre>
<p>Remplacez <code>nom-du-service</code> par l'unité identifiée. Si tous les services sont justifiés, notez-le : une installation Debian minimale (serveur SSH et utilitaires usuels) n'expose en général que SSH. Sur PC-SIE-012, si un compte inutile figure parmi les administrateurs, retirez-le avec <code>Remove-LocalGroupMember -SID "S-1-5-32-544" -Member "nom-du-compte"</code>.</p>` },
      { titre: "Tenir le registre des risques", html: `
<p>Créez une feuille « Registre » avec les colonnes : risque, actif, menace, vulnérabilité, impact, vraisemblance (1 à 4), gravité (1 à 4), traitement (réduire, transférer, éviter, accepter), mesure, responsable de la décision. Renseignez au moins cinq risques à partir de vos relevés et des constats du cours, par exemple : mot de passe volé sur le VPN, sauvegarde joignable depuis le domaine, utilisateur administrateur de son poste, correctif de sécurité en attente, inondation de la salle serveur.</p>
<p>Triez les risques par produit vraisemblance × gravité et vérifiez que les trois premiers correspondent aux menaces dominantes décrites dans le cours.</p>` },
      { titre: "Préparer un message de sensibilisation", html: `
<p>Rédigez un message de dix lignes au plus destiné aux salariés de Transports Durand, sur la fraude au faux fournisseur : comment la reconnaître (urgence, autorité, confidentialité, changement de RIB), la règle à appliquer (rappel à un numéro connu), et comment signaler un message suspect à l'adresse <code>securite@durand-transports.example</code>. Le ton doit encourager le signalement, sans culpabiliser.</p>` }
    ],
    verification: [
      "La feuille « Actifs » contient au moins quatre actifs avec des besoins DIC justifiés",
      "Chaque port en écoute de SRV-LNX01 et de PC-SIE-012 est identifié (processus, adresse d'écoute) et jugé nécessaire ou non",
      "Les membres du groupe sudo et du groupe local des administrateurs sont listés et commentés",
      "Un avis du CERT-FR est analysé (CVE, versions, correctif) et rapproché de la version installée",
      "Le registre contient au moins cinq risques avec vraisemblance, gravité, traitement et responsable de la décision",
      "Le message de sensibilisation indique la règle de vérification et l'adresse de signalement"
    ],
    pourAllerPlusLoin: `
<p>Téléchargez sur le site de l'ANSSI le guide d'hygiène informatique et comparez ses mesures à votre registre : lesquelles traitent vos trois premiers risques ? Consultez ensuite la fiche MITRE ATT&amp;CK de la technique T1078 (comptes valides) et relevez les sources de données qu'elle recommande de surveiller : lesquelles existent déjà dans le laboratoire (journaux Windows, journal de SSH) ?</p>`
  }
});

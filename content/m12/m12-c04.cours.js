COURSE.registerChapter({
  id: "m12-c04",
  objectifs: [
    "Organiser un programme de tests de restauration (fichier, application, VM, reprise complète) et rédiger un compte rendu de test mesurant le temps réel par rapport au RTO",
    "Choisir le niveau de restauration granulaire adapté à une demande (fichier, élément de messagerie, objet d'annuaire, base à un instant donné, VM entière)",
    "Expliquer les particularités de la restauration d'un contrôleur de domaine (non faisant autorité, faisant autorité, corbeille AD) et savoir quand passer la main",
    "Distinguer PCA et PRA, et mener un bilan d'impact sur l'activité (BIA) pour fixer les priorités et l'ordre de redémarrage",
    "Rédiger les éléments essentiels d'un PRA : rôles, contacts, ordre de reprise, procédures, documentation accessible hors ligne",
    "Décrire la conduite d'une restauration après un rançongiciel et le rôle des copies immuables ou hors ligne"
  ],
  prerequis: [
    "Chapitre m12-c01 : RPO, RTO, règle 3-2-1-1-0, politique de sauvegarde",
    "Chapitre m12-c02 : types et niveaux de sauvegarde, cohérence applicative",
    "Chapitre m12-c03 : outils de sauvegarde et de restauration",
    "Chapitre m10-c02 : notions d'Active Directory"
  ],
  cours: `
<h2>Introduction : une sauvegarde ne vaut que par sa restauration</h2>
<p>Personne n'a besoin d'une sauvegarde ; tout le monde a besoin d'une <strong>restauration</strong>. Cette formule, souvent répétée dans le métier, résume ce chapitre. Les trois chapitres précédents ont construit la stratégie (m12-c01), la mécanique (m12-c02) et les outils (m12-c03). Il reste à démontrer que l'on sait revenir en arrière, dans le délai promis, pour un fichier comme pour l'entreprise entière. C'est là que l'on découvre les sauvegardes vides, les clés de chiffrement introuvables, les bases incohérentes et les procédures que personne n'a jamais lues.</p>
<p>Le chapitre suit une progression du plus petit au plus grand : d'abord la restauration courante et ses tests, ensuite les cas particuliers (contrôleur de domaine), puis la continuité de l'activité entière avec le PCA, le PRA et le bilan d'impact, et enfin le scénario le plus redouté aujourd'hui : la reprise après un rançongiciel.</p>

<h2>1. Tester les restaurations</h2>
<h3>Pourquoi les tests échouent si souvent</h3>
<p>Le « 0 » de la règle 3-2-1-1-0 (voir m12-c01) impose zéro erreur à la vérification. Un rapport « succès » ne prouve pourtant que deux choses : la tâche s'est exécutée, et elle a écrit des données. Il ne prouve ni que ces données sont les bonnes, ni qu'elles sont cohérentes, ni qu'on sait les remettre en service. Les causes d'échec découvertes lors des premiers tests sont toujours les mêmes :</p>
<ul>
  <li><strong>périmètre incomplet</strong> : un nouveau partage, une nouvelle VM ou une base ajoutée depuis la mise en place n'ont jamais été inclus ;</li>
  <li><strong>incohérence applicative</strong> : la base restaurée refuse de démarrer (voir le cas réel de m12-c02) ;</li>
  <li><strong>dépendances oubliées</strong> : l'application restaurée démarre mais ne trouve ni son serveur de licences, ni son compte de service, ni son certificat ;</li>
  <li><strong>clé ou mot de passe introuvable</strong> : la sauvegarde chiffrée est intacte mais illisible ;</li>
  <li><strong>délai irréaliste</strong> : la restauration fonctionne, mais prend 14 heures quand le RTO en promet 4.</li>
</ul>
<h3>Les quatre niveaux de test</h3>
<table>
  <thead><tr><th>Niveau</th><th>Ce que l'on fait</th><th>Ce que l'on prouve</th><th>Fréquence chez Transports Durand</th></tr></thead>
  <tbody>
    <tr><td>1. Fichier</td><td>Restaurer quelques fichiers tirés au hasard dans plusieurs partages, à côté de l'original, et les ouvrir</td><td>Les données sont présentes et lisibles</td><td>Chaque mois (test mensuel de m12-c01)</td></tr>
    <tr><td>2. Application</td><td>Restaurer la base du TMS sur une machine de test et faire vérifier quelques tournées par un utilisateur</td><td>La cohérence applicative et les dépendances</td><td>Chaque trimestre</td></tr>
    <tr><td>3. Machine complète</td><td>Restaurer une VM entière dans un réseau isolé, la démarrer, vérifier ses services</td><td>La restauration à nu et le temps réel</td><td>Chaque trimestre, en alternant les serveurs</td></tr>
    <tr><td>4. Reprise complète</td><td>Rejouer le PRA : plusieurs serveurs dans l'ordre prévu, avec les procédures papier et sans l'aide de la personne qui les a écrites</td><td>La reprise de l'activité dans le RTO</td><td>Une fois par an</td></tr>
  </tbody>
</table>
<div class="callout warn"><strong>Piège</strong><p>Ne testez jamais en restaurant <strong>par-dessus</strong> la production. Une restauration de test se fait à côté (dossier de restauration, nom de fichier différent) ou dans un <strong>réseau isolé</strong> : une VM de contrôleur de domaine ou de serveur de fichiers restaurée sur le réseau de production, avec le même nom et la même adresse, provoque des conflits d'adresse, des enregistrements DNS contradictoires et, pour un DC, des problèmes de réplication. Dans Hyper-V, connectez la VM restaurée à un commutateur virtuel privé (voir m11-c04).</p></div>
<h3>Automatiser ce qui peut l'être</h3>
<p>Les outils d'entreprise savent vérifier automatiquement une partie du travail : démarrage des VM sauvegardées dans un laboratoire isolé avec contrôle de leurs services (SureBackup chez Veeam), tâches de vérification de Proxmox Backup Server, relecture partielle des données avec <code>restic check --read-data-subset</code> (voir m12-c03). Ces contrôles réduisent le risque, mais ne remplacent pas le test humain des niveaux 2 et 4 : seul un utilisateur peut dire si les données de la veille sont bien là.</p>
<h3>Le compte rendu de test</h3>
<p>Un test non documenté n'a pas eu lieu, du point de vue d'un auditeur comme de votre successeur. Le compte rendu tient sur une page :</p>
<pre class="schema">
COMPTE RENDU DE TEST DE RESTAURATION             N° 2026-11
Date : 18/11/2026         Testeur : adm.dupont      Témoin métier : j.martin
Scénario : restauration de la VM SRV-FIC01 dans le réseau isolé LAB-RESTAU
Sauvegarde utilisée : 17/11/2026 21:00 (référentiel SRV-SAV01)
Objectifs : RPO 4 h / RTO 8 h
Chronologie :  09:00 début      09:12 VM restaurée      09:31 VM démarrée
               09:45 partages vérifiés par l'utilisatrice    Durée totale : 45 min
Contrôles : 20 fichiers ouverts sans erreur, droits NTFS conformes,
            fichier factures-fournisseurs.xlsx de la veille présent
Écarts : le partage « Scans » ne figure pas dans la sauvegarde (créé en octobre)
Actions : ajout du volume au périmètre (fait le 18/11), nouveau test le 25/11
Conclusion : RTO respecté ; périmètre à corriger
</pre>
<p>Le compte rendu mesure le temps réel par rapport au RTO, consigne les écarts et les actions correctives, et alimente la révision annuelle de la politique de sauvegarde (voir m12-c01).</p>

<h2>2. La restauration granulaire</h2>
<p>La plupart des demandes ne portent pas sur un serveur entier, mais sur un élément précis : « j'ai supprimé un dossier hier », « il me manque un courriel de mardi ». La <strong>restauration granulaire</strong> consiste à extraire cet élément seul, sans restaurer tout le reste. Encore faut-il que l'outil et la méthode de sauvegarde le permettent.</p>
<table>
  <thead><tr><th>Demande</th><th>Méthode adaptée</th><th>Commentaire</th></tr></thead>
  <tbody>
    <tr><td>Fichier ou dossier modifié ou supprimé</td><td>Clichés instantanés du serveur de fichiers (onglet « Versions précédentes »), puis sauvegarde</td><td>Les clichés de <code>SRV-FIC01</code> pris à 8 h, 12 h et 16 h (voir m12-c01) règlent la plupart des cas sans le technicien</td></tr>
    <tr><td>Fichier dans une sauvegarde image ou de VM</td><td>Montage de la sauvegarde et extraction du fichier</td><td>Les suites d'entreprise proposent la restauration de fichiers depuis une sauvegarde de VM ; WSB depuis une sauvegarde de volume (voir m12-c03)</td></tr>
    <tr><td>Courriel ou élément de calendrier</td><td>Éléments récupérables de la boîte, puis outil de sauvegarde de la messagerie</td><td>Dans Microsoft 365, la durée des éléments récupérables est limitée (voir m12-c03)</td></tr>
    <tr><td>Objet Active Directory supprimé</td><td>Corbeille Active Directory, sinon restauration faisant autorité</td><td>Voir la section 3</td></tr>
    <tr><td>Base de données à 10 h 47 précises</td><td>Restauration de la dernière complète, puis rejeu des journaux de transactions jusqu'à l'instant voulu</td><td>Restauration à un instant donné (<em>point-in-time recovery</em>), possible seulement si les journaux sont sauvegardés (RPO 1 h du TMS)</td></tr>
    <tr><td>Serveur hors service</td><td>Restauration de la VM entière, ou démarrage instantané depuis la sauvegarde</td><td>Voir m12-c03 pour la restauration instantanée</td></tr>
  </tbody>
</table>
<h3>Restaurer en place ou à côté</h3>
<p>Une restauration <strong>en place</strong> remplace l'élément actuel par sa version sauvegardée ; une restauration <strong>à un autre emplacement</strong> (<em>alternate location</em>) le dépose à côté. Préférez presque toujours la seconde : l'utilisateur compare, récupère ce dont il a besoin, et rien de ce qui a été fait depuis la sauvegarde n'est écrasé. Après toute restauration de données personnelles, pensez au registre des effacements RGPD : les données d'une personne qui a obtenu leur suppression depuis la date de la sauvegarde doivent être supprimées à nouveau (voir m12-c01).</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Avant toute restauration, posez trois questions à l'utilisateur et notez les réponses dans le ticket : quel élément exactement (chemin complet, objet, destinataire du courriel), quelle version (« tel qu'il était lundi soir »), et où le remettre. Une restauration de la mauvaise version, ou par-dessus le travail du jour, coûte souvent plus cher que la perte initiale.</p></div>

<h2>3. Le cas particulier du contrôleur de domaine</h2>
<p>Restaurer un contrôleur de domaine n'est pas restaurer un serveur ordinaire : la base Active Directory est répliquée entre <code>SRV-DC01</code> et <code>SRV-DC02</code>, et chaque modification porte un numéro de version. Restaurer naïvement un DC à son état d'avant-hier peut le mettre en contradiction avec son partenaire. Le détail des opérations relève du chapitre m10-c07 ; retenez ici les situations et les principes.</p>
<ul>
  <li><strong>Un objet a été supprimé par erreur</strong> (un utilisateur, une UO entière) : la première solution est la <strong>corbeille Active Directory</strong>, si elle a été activée, qui restaure l'objet avec ses attributs et ses appartenances aux groupes, sans aucune restauration de sauvegarde. Sinon, il faut une <strong>restauration faisant autorité</strong> (<em>authoritative restore</em>) : on démarre le DC en mode de restauration des services d'annuaire (DSRM), on restaure l'état du système, puis on marque avec <code>ntdsutil</code> les objets à faire « gagner » contre la réplication, faute de quoi le partenaire les supprimerait de nouveau.</li>
  <li><strong>Un DC est détruit et un autre fonctionne</strong> : le plus simple est souvent de ne rien restaurer du tout, mais de nettoyer les métadonnées du DC perdu et d'en promouvoir un nouveau, qui se réplique depuis le survivant. On peut aussi faire une <strong>restauration non faisant autorité</strong> : le DC restauré reçoit ensuite par réplication tout ce qui a changé depuis.</li>
  <li><strong>Tous les DC sont perdus</strong> (sinistre, rançongiciel) : on restaure un seul DC, le plus récent et le plus sain, on le fait redémarrer comme source de référence de la forêt, puis on reconstruit les autres à partir de lui. C'est la procédure la plus délicate de l'administration Windows : elle doit être préparée et écrite à l'avance dans le PRA.</li>
</ul>
<div class="callout warn"><strong>Danger</strong><p>Ne restaurez jamais un DC à partir d'un ancien instantané de VM ou d'une vieille copie de disque en dehors des procédures prévues : vous risquez une restauration de numéro de séquence de mise à jour (<em>USN rollback</em>) qui casse silencieusement la réplication. Les hyperviseurs récents (Hyper-V compris) fournissent au système invité un identifiant de génération qui permet à Windows Server de détecter ce retour arrière et de se protéger, mais ce mécanisme est un filet, pas une méthode. Rappelez-vous aussi la durée de vie des objets désactivés : une sauvegarde de plus de 180 jours n'est pas restaurable (voir m12-c03). En cas de doute, arrêtez-vous et faites appel à un administrateur expérimenté : voir m10-c07.</p></div>

<h2>4. Continuité d'activité : PCA, PRA et BIA</h2>
<h3>Deux plans, deux questions</h3>
<p>Quand l'incident ne touche plus un fichier mais l'entreprise entière (incendie de la salle serveur, rançongiciel généralisé, inondation), la question devient : <strong>comment l'entreprise continue-t-elle à travailler, et comment le système d'information repart-il ?</strong> Deux plans y répondent.</p>
<ul>
  <li>Le <strong>PCA</strong>, plan de continuité d'activité (<em>Business Continuity Plan</em>, BCP), décrit comment l'activité <strong>se poursuit</strong> pendant la crise, au besoin en <strong>mode dégradé</strong> : procédures manuelles, sites de repli, matériel de secours, priorités métier. Il est piloté par la direction et concerne tous les services, pas seulement l'informatique.</li>
  <li>Le <strong>PRA</strong>, plan de reprise d'activité (<em>Disaster Recovery Plan</em>, DRP), décrit comment le système d'information <strong>redémarre</strong> après le sinistre : où, avec quel matériel, dans quel ordre, à partir de quelles sauvegardes, par qui. C'est le volet technique, dont le service informatique est responsable.</li>
</ul>
<p>Le PRA accepte une interruption (dans la limite du RTO) ; le PCA cherche à l'éviter ou à la rendre supportable. Les deux s'appuient sur une <strong>cellule de crise</strong> qui décide, communique et coordonne. La norme internationale ISO 22301 décrit les systèmes de management de la continuité d'activité ; une PME ne vise pas forcément la certification, mais peut s'en inspirer.</p>
<figure class="schema">
  <svg viewBox="0 0 680 270" role="img" aria-label="Chronologie d'un sinistre : le PCA maintient l'activité en mode dégradé pendant que le PRA redémarre le système d'information, dans la limite du RTO">
    <text class="s-title" x="340" y="22" text-anchor="middle">Sinistre : PCA et PRA en parallèle</text>
    <path class="s-line" d="M30 120 H650"/>
    <circle class="s-ok" cx="80" cy="120" r="9"/>
    <text class="s-small" x="80" y="100" text-anchor="middle">Dernière sauvegarde</text>
    <circle class="s-warm" cx="200" cy="120" r="11"/>
    <text class="s-text" x="200" y="100" text-anchor="middle">Sinistre</text>
    <circle class="s-accent" cx="560" cy="120" r="9"/>
    <text class="s-small" x="560" y="100" text-anchor="middle">SI rétabli</text>
    <rect class="s-warm" x="80" y="140" width="120" height="30" rx="6"/>
    <text class="s-small" x="140" y="160" text-anchor="middle">perte : RPO</text>
    <rect class="s-accent" x="200" y="140" width="360" height="30" rx="6"/>
    <text class="s-small" x="380" y="160" text-anchor="middle">PRA : restauration dans l'ordre prévu, dans la limite du RTO</text>
    <rect class="s-box" x="200" y="185" width="440" height="30" rx="6"/>
    <text class="s-small" x="420" y="205" text-anchor="middle">PCA : activité en mode dégradé (feuilles de route papier, téléphone, site de repli)</text>
    <rect class="s-ok" x="200" y="45" width="140" height="30" rx="6"/>
    <text class="s-small" x="270" y="65" text-anchor="middle">cellule de crise</text>
    <text class="s-small" x="340" y="245" text-anchor="middle">Le RTO (DMIA) est fixé par le BIA ; le mode dégradé du PCA doit permettre de tenir pendant cette durée.</text>
  </svg>
  <figcaption>Le PRA remet en marche le système d'information ; le PCA permet à l'entreprise de tenir pendant ce temps.</figcaption>
</figure>
<h3>Le bilan d'impact sur l'activité (BIA)</h3>
<p>On ne peut pas tout redémarrer en même temps ni tout protéger au même niveau. Le <strong>bilan d'impact sur l'activité</strong> (BIA, <em>Business Impact Analysis</em>) est l'étude qui établit, processus par processus, ce que coûte une interruption au fil du temps. Il précède le PCA et le PRA, et c'est lui qui justifie les RPO et RTO de m12-c01. Il se mène par entretiens avec chaque responsable de service, en posant les mêmes questions :</p>
<ol>
  <li>Quels sont vos processus essentiels ? (planifier les tournées, facturer, payer les salaires)</li>
  <li>Que se passe-t-il s'ils s'arrêtent 1 heure, 4 heures, 1 jour, 1 semaine ? Impacts financiers, contractuels (pénalités de retard), juridiques, d'image, humains.</li>
  <li>Au bout de combien de temps la situation devient-elle inacceptable ? C'est la durée maximale d'interruption admissible du processus.</li>
  <li>Combien de données pouvez-vous ressaisir ou reconstituer ? C'est la perte de données maximale admissible.</li>
  <li>De quoi dépendez-vous ? Applications, serveurs, réseau, prestataires, personnes clés.</li>
  <li>Pouvez-vous travailler en mode dégradé, et comment ?</li>
</ol>
<p>Extrait du BIA de Transports Durand, cohérent avec les objectifs fixés en m12-c01 :</p>
<table>
  <thead><tr><th>Processus</th><th>Impact après 4 h</th><th>Impact après 1 jour</th><th>RPO / RTO</th><th>Dépendances</th><th>Mode dégradé</th></tr></thead>
  <tbody>
    <tr><td>Planification des tournées</td><td>Départs retardés, pénalités</td><td>25 camions immobilisés, perte de clients</td><td>1 h / 4 h</td><td>TMS, AD, DNS, réseau, liaison avec Grenoble</td><td>Feuilles de route imprimées la veille, téléphone</td></tr>
    <tr><td>Accès aux fichiers partagés</td><td>Gêne</td><td>Retards administratifs</td><td>4 h / 8 h</td><td>SRV-FIC01, AD</td><td>Travail local limité</td></tr>
    <tr><td>Suivi des tournées (application web)</td><td>Clients sans information</td><td>Appels en masse au standard</td><td>24 h / 1 jour</td><td>SRV-LNX01, accès Internet</td><td>Information par téléphone</td></tr>
    <tr><td>Comptabilité et paie</td><td>Aucun</td><td>Faible, sauf en fin de mois</td><td>24 h / 3 jours</td><td>Logiciel comptable, SRV-FIC01</td><td>Report des saisies</td></tr>
  </tbody>
</table>
<p>Le BIA fait aussi apparaître des dépendances que l'informatique ignore souvent : l'imprimante du quai, sans laquelle les feuilles de route ne sortent pas ; l'accès Internet de l'agence ; la seule personne qui connaît le paramétrage de la paie.</p>

<h2>5. Construire le PRA</h2>
<h3>L'ordre de redémarrage</h3>
<p>Le BIA donne les priorités métier ; les dépendances techniques imposent l'ordre. Une application restaurée avant l'annuaire et le DNS ne servira à rien. Chez Transports Durand, l'ordre de reprise est le suivant :</p>
<pre class="schema">
 Étape 1  Socle      Alimentation, réseau du siège, FW-SIE-01, RT-SIE-01, SW-SIE-01 à 03
    │                Hyperviseur SRV-HV01 (réinstallé si nécessaire), accès à SRV-SAV01
    ▼
 Étape 2  Identité   SRV-DC01 (AD DS, DNS) puis SRV-DC02 ; heure synchronisée
    │
    ▼
 Étape 3  Métier     VM du TMS et sa base (RTO 4 h), postes de planification
    │                Liaison avec l'agence (RT-GRE-01)
    ▼
 Étape 4  Données    SRV-FIC01 (RTO 8 h)
    │
    ▼
 Étape 5  Services   SRV-LNX01 (suivi des tournées), SRV-SUP01 (supervision),
                     messagerie et services cloud vérifiés
</pre>
<h3>Le contenu du PRA</h3>
<p>Un PRA utile est un document opérationnel, pas un rapport de conseil. Il contient au minimum :</p>
<ul>
  <li><strong>le déclenchement</strong> : qui décide d'activer le PRA, sur quels critères, et comment la cellule de crise est réunie ;</li>
  <li><strong>l'annuaire de crise</strong> : téléphones personnels des membres de la cellule, du prestataire informatique, de l'opérateur, de l'hébergeur, de l'assureur, de l'éditeur du TMS ; ces numéros doivent être joignables sans messagerie d'entreprise ;</li>
  <li><strong>les scénarios</strong> : perte d'un serveur, perte de la salle serveur, rançongiciel, perte de l'accès Internet, indisponibilité d'une personne clé ;</li>
  <li><strong>les ressources de repli</strong> : matériel de remplacement (contrat de maintenance avec délai garanti, serveur de secours, location), site de repli éventuel (l'agence de Grenoble peut accueillir la planification) ;</li>
  <li><strong>l'ordre de reprise</strong> et, pour chaque étape, une procédure pas à pas, avec la sauvegarde à utiliser et les contrôles de bon fonctionnement ;</li>
  <li><strong>les secrets de secours</strong> : où trouver les mots de passe des comptes d'urgence, la phrase de passe des sauvegardes chiffrées (voir m12-c01), les licences et les numéros de contrat ;</li>
  <li><strong>la documentation technique</strong> : schémas réseau, plan d'adressage, configurations des équipements, inventaire ;</li>
  <li><strong>le retour à la normale</strong> et le retour d'expérience.</li>
</ul>
<div class="callout warn"><strong>Piège</strong><p>Le PRA stocké uniquement sur <code>SRV-FIC01</code>, ou dans un wiki hébergé sur <code>SRV-LNX01</code>, disparaît avec eux. La documentation de reprise doit rester accessible <strong>quand tout le système d'information est hors service</strong> : un classeur papier à jour dans le bureau du responsable et un autre hors site, une copie chiffrée sur une clé USB rangée dans le coffre avec l'enveloppe scellée des secrets (voir m12-c01), éventuellement un espace de stockage externe indépendant du domaine. Mettez à jour ces copies à chaque révision.</p></div>
<h3>Exercer le PRA</h3>
<p>Un PRA qui n'a jamais été exercé contient des erreurs ; la seule question est de savoir si on les découvre pendant l'exercice ou pendant le sinistre. On distingue trois formes d'exercice, de la plus légère à la plus complète :</p>
<ul>
  <li><strong>l'exercice sur table</strong> (<em>tabletop</em>) : la cellule de crise se réunit deux heures autour d'un scénario (« lundi 6 h, la salle serveur est inondée ») et déroule le plan sur papier. Peu coûteux, il révèle les trous d'organisation : numéro manquant, décision sans responsable ;</li>
  <li><strong>le test technique partiel</strong> : restauration de plusieurs serveurs dans l'ordre prévu, dans un réseau isolé, chronométrée (niveau 4 de la section 1) ;</li>
  <li><strong>la simulation complète</strong> : bascule réelle sur le site ou le matériel de repli. Rare en PME, car coûteuse et risquée.</li>
</ul>
<p>Un bon exercice se conclut par un retour d'expérience écrit et une mise à jour du plan. Faites-le si possible dérouler par quelqu'un d'autre que son auteur : c'est ainsi qu'on découvre les étapes « évidentes » jamais écrites.</p>

<div class="callout cas"><strong>Cas réel</strong><p>En juin 2017, le logiciel destructeur NotPetya, diffusé par la mise à jour piégée d'un logiciel de comptabilité ukrainien, a paralysé l'armateur danois Maersk. En quelques heures, des milliers de serveurs et des dizaines de milliers de postes ont été rendus inutilisables, y compris les contrôleurs de domaine répliqués dans le monde entier. Les sauvegardes des données existaient, mais sans annuaire, impossible de reconstruire. Une seule copie de la base Active Directory a survécu : celle d'un contrôleur de domaine d'un bureau au Ghana, hors ligne au moment de l'attaque à cause d'une coupure de courant. Son disque a été acheminé physiquement jusqu'au centre de reprise au Royaume-Uni. La reconstruction de l'infrastructure a pris environ dix jours, pendant lesquels des activités portuaires ont fonctionné en mode dégradé, et le coût de l'incident a été estimé par l'entreprise à plusieurs centaines de millions de dollars. Deux leçons pour le technicien : l'annuaire est la première chose à restaurer, et une copie <strong>hors ligne</strong> est la seule qu'un logiciel destructeur ne peut atteindre.</p></div>

<h2>6. Restaurer après un rançongiciel</h2>
<h3>Ce qui change par rapport à une panne</h3>
<p>Après une panne matérielle, on restaure la dernière sauvegarde et on repart. Après un rançongiciel, cette réaction est dangereuse : l'attaquant est peut-être encore présent, il a pu installer des portes dérobées des semaines avant le chiffrement (voir m12-c01), et les sauvegardes récentes de systèmes contiennent sa présence. La restauration s'inscrit dans la réponse à incident, présentée en m13-c06. Les étapes, du point de vue de la sauvegarde :</p>
<ol>
  <li><strong>Isoler</strong> : déconnecter les machines touchées du réseau (sans les éteindre, pour préserver les traces en mémoire si une analyse est prévue), couper les liaisons avec l'agence et les accès distants. Protéger immédiatement les sauvegardes restantes : déconnecter le dépôt, vérifier l'état des copies immuables et hors ligne.</li>
  <li><strong>Alerter</strong> : direction, cellule de crise, prestataire spécialisé en réponse à incident, assureur ; dépôt de plainte, notification à la CNIL dans les 72 heures si des données personnelles sont concernées, et signalement aux autorités compétentes (voir m13-c06). L'ANSSI et le dispositif national d'assistance aux victimes recommandent de ne pas payer la rançon.</li>
  <li><strong>Comprendre</strong> : identifier le point d'entrée et la date de compromission. C'est elle qui détermine le point de restauration : une sauvegarde postérieure à l'intrusion peut contenir les outils de l'attaquant.</li>
  <li><strong>Reconstruire dans un environnement sain</strong> : un réseau isolé, des systèmes <strong>réinstallés</strong> à partir de supports d'installation officiels et durcis, plutôt que restaurés. On restaure les <strong>données</strong> (fichiers, bases, exports) depuis une copie antérieure à la compromission, de préférence immuable ou hors ligne, après analyse antivirale.</li>
  <li><strong>Assainir l'identité</strong> : réinitialiser tous les mots de passe, en particulier des comptes d'administration et de service, et réinitialiser deux fois le mot de passe du compte <code>krbtgt</code> du domaine, selon la procédure de m13-c06.</li>
  <li><strong>Reconnecter progressivement</strong>, en surveillant de près (voir m14-c04), puis réappliquer le registre des effacements RGPD et faire le retour d'expérience.</li>
</ol>
<figure class="schema">
  <svg viewBox="0 0 680 220" role="img" aria-label="Choix du point de restauration après un rançongiciel : les sauvegardes postérieures à l'intrusion sont suspectes, il faut restaurer les données depuis une copie antérieure">
    <text class="s-title" x="340" y="22" text-anchor="middle">Quel point de restauration choisir ?</text>
    <path class="s-line" d="M30 100 H650"/>
    <circle class="s-ok" cx="80" cy="100" r="8"/>
    <circle class="s-ok" cx="160" cy="100" r="8"/>
    <circle class="s-ok" cx="240" cy="100" r="8"/>
    <circle class="s-warm" cx="400" cy="100" r="8"/>
    <circle class="s-warm" cx="480" cy="100" r="8"/>
    <circle class="s-warm" cx="560" cy="100" r="8"/>
    <rect class="s-accent" x="300" y="70" width="10" height="60"/>
    <text class="s-text" x="305" y="60" text-anchor="middle">Intrusion (J-18)</text>
    <rect class="s-accent" x="610" y="70" width="10" height="60"/>
    <text class="s-text" x="615" y="60" text-anchor="middle">Chiffrement</text>
    <text class="s-small" x="160" y="150" text-anchor="middle">sauvegardes saines</text>
    <text class="s-small" x="160" y="168" text-anchor="middle">(copie immuable de 30 jours)</text>
    <text class="s-small" x="480" y="150" text-anchor="middle">sauvegardes suspectes</text>
    <text class="s-small" x="480" y="168" text-anchor="middle">(peuvent contenir l'attaquant)</text>
    <text class="s-small" x="340" y="205" text-anchor="middle">Données : depuis le dernier point sain, puis ressaisie ; systèmes : réinstallés et durcis.</text>
  </svg>
  <figcaption>La date de compromission, et non celle du chiffrement, détermine le point de restauration : d'où l'exigence d'une rétention immuable d'au moins un mois.</figcaption>
</figure>
<h3>Ce qui fait la différence</h3>
<p>Les entreprises qui se relèvent vite d'un rançongiciel ont presque toujours trois choses en commun : une copie que l'attaquant n'a pas pu atteindre (hors ligne ou immuable, avec une rétention suffisante), une procédure de reconstruction préparée et exercée, et une liste à jour de ce qu'il faut reconstruire. Celles qui découvrent le jour de l'attaque que leurs sauvegardes étaient accessibles avec le compte administrateur du domaine en sont réduites à négocier. La copie 3 de Transports Durand (stockage objet verrouillé 30 jours, voir m12-c01 et m12-c03) et la rotation d'un disque hors ligne répondent à cette exigence.</p>
<div class="callout info"><strong>À savoir</strong><p>Une restauration massive est beaucoup plus longue qu'une restauration courante : il faut réinstaller les systèmes, rapatrier des téraoctets depuis le stockage hors site (voir le calcul de débit de m12-c01), analyser, vérifier. Pour un rançongiciel généralisé, les retours d'expérience publiés parlent en jours ou en semaines, même pour des PME bien préparées. Le PCA, avec ses procédures en mode dégradé, prend alors toute son importance.</p></div>

<div class="callout cas"><strong>Cas réel</strong><p>En février 2021, le centre hospitalier de Dax a été victime d'un rançongiciel qui a rendu indisponible l'essentiel de son système d'information. Selon les comptes rendus publics, l'établissement a fonctionné pendant plusieurs semaines en mode dégradé : dossiers papier, transfert de certains patients, téléphones de secours. La continuité des soins a reposé sur des procédures manuelles et sur l'engagement du personnel, pendant que la reconstruction informatique avançait par étapes, en priorisant les applications vitales. Ce type d'incident, qui a touché plusieurs hôpitaux français depuis, montre que le PCA ne se limite pas à l'informatique : la capacité à travailler sans ordinateur se prépare, s'écrit et s'exerce comme une restauration.</p></div>

<h2>Conclusion</h2>
<p>Une sauvegarde n'a de valeur que si sa restauration a été prouvée : tests réguliers à plusieurs niveaux, dans un réseau isolé, avec un compte rendu qui compare le temps réel au RTO. La restauration courante est granulaire et se fait de préférence à côté de l'original ; celle d'un contrôleur de domaine obéit à des règles propres (corbeille AD, restauration faisant autorité ou non, durée de vie des objets désactivés) détaillées en m10-c07. À l'échelle de l'entreprise, le BIA fixe les priorités, le PCA organise la poursuite de l'activité en mode dégradé, le PRA décrit la reprise technique dans un ordre dicté par les dépendances, et l'un comme l'autre restent accessibles hors ligne et sont exercés. Face à un rançongiciel, enfin, on isole, on comprend avant de restaurer, on reconstruit les systèmes et on restaure les données depuis une copie immuable ou hors ligne antérieure à l'intrusion. Ces exigences seront reprises dans le projet de synthèse du module, et la surveillance des sauvegardes au module m14.</p>
`,
  resume: [
    "Une sauvegarde ne vaut que par sa restauration : le « 0 » de la règle 3-2-1-1-0 exige des tests réels, pas seulement des rapports de succès.",
    "Quatre niveaux de test : fichier (mensuel), application, machine complète (trimestriels), reprise complète (annuelle), toujours à côté de la production ou dans un réseau isolé.",
    "Le compte rendu de test consigne la sauvegarde utilisée, la durée réelle comparée au RTO, les écarts et les actions correctives.",
    "La restauration granulaire cible l'élément demandé (fichier, courriel, objet AD, base à un instant donné) ; on restaure de préférence à un autre emplacement.",
    "Après toute restauration de données personnelles, le registre des effacements RGPD est réappliqué.",
    "Objet AD supprimé : corbeille AD d'abord, sinon restauration faisant autorité (DSRM, ntdsutil) ; DC perdu : nouvelle promotion ou restauration non faisant autorité ; détails en m10-c07.",
    "Le PCA maintient l'activité, au besoin en mode dégradé ; le PRA redémarre le système d'information dans la limite du RTO.",
    "Le BIA évalue, processus par processus, l'impact d'une interruption dans le temps, les dépendances et le mode dégradé ; il justifie RPO et RTO.",
    "L'ordre de reprise suit les dépendances : socle réseau et hyperviseur, annuaire et DNS, applications critiques, données, services secondaires.",
    "Le PRA contient déclenchement, annuaire de crise, scénarios, ressources de repli, procédures, secrets de secours et documentation, accessibles même quand tout le SI est hors service.",
    "Le PRA s'exerce : exercice sur table, test technique partiel, simulation complète, suivis d'un retour d'expérience.",
    "Après un rançongiciel : isoler, alerter, comprendre la date de compromission, réinstaller les systèmes, restaurer les données depuis une copie immuable ou hors ligne saine, assainir les identités."
  ],
  glossaire: [
    { terme: "Test de restauration", definition: "Restauration réelle et documentée de données ou de systèmes, destinée à prouver que les sauvegardes sont exploitables dans le délai prévu." },
    { terme: "Réseau isolé", definition: "Réseau virtuel ou physique sans lien avec la production, utilisé pour démarrer des machines restaurées sans conflit." },
    { terme: "Restauration granulaire", definition: "Restauration d'un élément précis (fichier, courriel, objet d'annuaire) sans restaurer l'ensemble qui le contient." },
    { terme: "Restauration à un instant donné", definition: "Point-in-time recovery : restauration d'une base de données à une heure précise, par rejeu des journaux de transactions." },
    { terme: "Corbeille Active Directory", definition: "Fonction d'AD qui conserve les objets supprimés avec leurs attributs et permet de les restaurer sans sauvegarde." },
    { terme: "Restauration faisant autorité", definition: "Authoritative restore : restauration d'objets AD marqués pour l'emporter sur la réplication des autres contrôleurs." },
    { terme: "DSRM", definition: "Directory Services Restore Mode : mode de démarrage d'un contrôleur de domaine qui permet de restaurer la base de l'annuaire." },
    { terme: "PCA", definition: "Plan de continuité d'activité : organisation qui permet à l'entreprise de poursuivre ses activités essentielles pendant une crise, au besoin en mode dégradé." },
    { terme: "PRA", definition: "Plan de reprise d'activité : ensemble des procédures techniques pour redémarrer le système d'information après un sinistre." },
    { terme: "BIA", definition: "Business Impact Analysis, bilan d'impact sur l'activité : étude des conséquences d'une interruption de chaque processus dans le temps." },
    { terme: "Mode dégradé", definition: "Fonctionnement réduit, souvent manuel, qui maintient l'essentiel de l'activité en l'absence de certains moyens informatiques." },
    { terme: "Cellule de crise", definition: "Groupe restreint qui décide, coordonne et communique pendant un incident majeur." },
    { terme: "Exercice sur table", definition: "Tabletop exercise : déroulement d'un scénario de crise en réunion, sur papier, pour éprouver l'organisation du plan." },
    { terme: "Ordre de reprise", definition: "Séquence de redémarrage des composants du SI, dictée par leurs dépendances techniques et les priorités métier." },
    { terme: "USN rollback", definition: "Incohérence de réplication causée par la remise en service d'un contrôleur de domaine à un état antérieur hors des procédures prévues." }
  ],
  videos: [
    { type: "recherche", titre: "PCA PRA différence explication", detail: "Présentations de la continuité et de la reprise d'activité, avec leurs liens avec RPO et RTO." },
    { type: "recherche", titre: "BIA bilan d'impact sur l'activité méthode", detail: "Méthodes de conduite d'un bilan d'impact et exemples de grilles d'analyse." },
    { type: "recherche", titre: "NotPetya Maersk reconstruction Active Directory", detail: "Retours d'expérience sur la reconstruction de Maersk ; les meilleures ressources sont parfois en anglais." },
    { type: "recherche", titre: "restauration après rançongiciel retour d'expérience entreprise", detail: "Témoignages de responsables informatiques sur la reprise après une attaque." },
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels en français sur la corbeille Active Directory, la restauration d'un contrôleur de domaine et les tests de sauvegarde." }
  ]
});

COURSE.registerExos({
  id: "m12-c04",
  exercices: [
    {
      titre: "Choisir la bonne restauration",
      niveau: 1,
      enonce: `
<p>Le lundi en fin d'après-midi, le support de Transports Durand reçoit six demandes. Pour chacune, indiquez la méthode de restauration adaptée, en commençant par la plus légère, et précisez si vous restaurez en place ou à un autre emplacement.</p>
<ol>
  <li><code>j.martin</code> a écrasé à 14 h, par une ancienne version, le tableur <code>factures-fournisseurs.xlsx</code> du partage Comptabilité de <code>SRV-FIC01</code>.</li>
  <li><code>l.petit</code> a supprimé mardi dernier un courriel d'un client, dans sa boîte Exchange Online.</li>
  <li>Le compte de <code>s.bernard</code> a été supprimé par erreur dans Active Directory ce matin ; la corbeille Active Directory est activée.</li>
  <li>Une erreur de saisie dans le TMS, à 10 h 48, a supprimé toutes les tournées de la semaine ; le chef d'exploitation veut retrouver la base telle qu'elle était à 10 h 47.</li>
  <li>Un dossier supprimé il y a trois mois sur <code>SRV-LNX01</code>, qui n'existe que dans la sauvegarde de la VM.</li>
  <li>La VM <code>SRV-LNX01</code> ne démarre plus après une mise à jour.</li>
</ol>
<p>Avant de lancer la première restauration, quelles sont les trois questions à poser à l'utilisatrice, et où notez-vous les réponses ?</p>`,
      correction: `
<ol>
  <li><strong>Clichés instantanés</strong> de <code>SRV-FIC01</code> : onglet « Versions précédentes », version de 12 h (clichés à 8 h, 12 h et 16 h). Restauration <strong>à un autre emplacement</strong> : l'utilisatrice compare et récupère ce qu'il lui faut. La sauvegarde nocturne ne sert qu'en second recours.</li>
  <li><strong>Éléments récupérables</strong> de la boîte aux lettres, dont la durée est limitée (14 jours par défaut, extensible à 30) ; au-delà, l'outil de sauvegarde de la messagerie.</li>
  <li><strong>Corbeille Active Directory</strong> : l'objet revient avec ses attributs et ses appartenances aux groupes, sans aucune restauration de sauvegarde.</li>
  <li><strong>Restauration à un instant donné</strong> (<em>point-in-time recovery</em>) : dernière complète, puis rejeu des journaux de transactions jusqu'à 10 h 47. C'est possible parce que les journaux du TMS sont sauvegardés toutes les heures (RPO 1 h). On restaure sur une machine de test ou sous un autre nom, et l'on fait valider avant toute remise en production.</li>
  <li><strong>Montage de la sauvegarde de la VM et extraction du dossier</strong> (restauration de fichiers depuis une sauvegarde de VM), déposé à côté de l'original, sans restaurer la VM entière.</li>
  <li><strong>Restauration de la VM entière</strong>, ou démarrage instantané depuis la sauvegarde pour réduire l'interruption.</li>
</ol>
<p>Les trois questions : <strong>quel élément exactement</strong> (chemin complet), <strong>quelle version</strong> (« tel qu'il était à midi »), <strong>où le remettre</strong>. Les réponses sont notées dans le <strong>ticket</strong> : une restauration de la mauvaise version, ou par-dessus le travail du jour, coûte souvent plus cher que la perte initiale.</p>`
    },
    {
      titre: "Analyser un test de restauration du TMS",
      niveau: 2,
      enonce: `
<p>Test trimestriel de niveau 2 et 3 : restauration de la VM du TMS et de sa base (RPO 1 h, RTO 4 h). Notes brutes du testeur <code>adm.dupont</code>, le jeudi 19 novembre 2026, sauvegarde utilisée du mercredi 18 à 21 h :</p>
<pre class="schema">
14:00  début du test
15:10  VM restaurée sur SRV-HV01
15:25  VM démarrée, connectée par erreur au commutateur virtuel de production :
       alerte de conflit d'adresse IP, VM déconnectée et rebranchée sur LAB-RESTAU à 15:35
15:50  la base du TMS refuse de démarrer (journal incohérent)
16:40  base restaurée depuis la sauvegarde applicative (complète + journaux)
17:05  l'application démarre mais affiche « serveur de licences introuvable »
17:50  VM du serveur de licences restaurée à son tour dans LAB-RESTAU
18:15  tournées de la veille vérifiées par le chef d'exploitation : conformes
</pre>
<ol>
  <li>Calculez la durée totale et comparez-la au RTO.</li>
  <li>Relevez chaque écart, rattachez-le à une cause d'échec typique du cours, et proposez l'action corrective.</li>
  <li>Rédigez le compte rendu de test au format du cours.</li>
</ol>`,
      correction: `
<ol>
  <li>De 14 h 00 à 18 h 15 : <strong>4 h 15</strong>, soit 15 minutes de plus que le RTO de 4 heures. Encore ce test ne comptait-il ni la détection de l'incident ni la décision, qui s'ajoutent dans un cas réel.</li>
  <li>
    <ul>
      <li><strong>Connexion au réseau de production</strong> : c'est le piège du cours ; une VM restaurée avec le même nom et la même adresse provoque des conflits. Action : procédure de test imposant le commutateur virtuel privé <code>LAB-RESTAU</code>, vérifié avant le démarrage.</li>
      <li><strong>Base qui refuse de démarrer</strong> : <strong>incohérence applicative</strong>, la sauvegarde de la VM n'étant que cohérente en cas de crash. Action : vérifier les services d'intégration et la cohérence applicative de la tâche (VSS dans la VM, voir m12-c02), et écrire dans la procédure que la base se restaure depuis la sauvegarde applicative.</li>
      <li><strong>Serveur de licences introuvable</strong> : <strong>dépendance oubliée</strong>. Action : l'ajouter au périmètre du test et à l'étape 3 de l'ordre de reprise du PRA, avec le TMS.</li>
      <li><strong>Délai</strong> : les trois incidents ont coûté environ 2 heures. Corrigés, la même restauration tiendrait le RTO : c'est à prouver par un nouveau test.</li>
    </ul>
  </li>
  <li>
<pre class="schema">
COMPTE RENDU DE TEST DE RESTAURATION             N° 2026-12
Date : 19/11/2026         Testeur : adm.dupont      Témoin métier : chef d'exploitation
Scénario : restauration de la VM du TMS et de sa base dans le réseau isolé LAB-RESTAU
Sauvegarde utilisée : 18/11/2026 21:00 (référentiel SRV-SAV01)
Objectifs : RPO 1 h / RTO 4 h
Chronologie :  14:00 début      15:10 VM restaurée      15:25 VM démarrée
               16:40 base restaurée   17:50 licences rétablies
               18:15 tournées vérifiées      Durée totale : 4 h 15
Contrôles : tournées de la veille conformes
Écarts : VM connectée au réseau de production ; base incohérente (crash) ;
         serveur de licences absent du périmètre ; RTO dépassé de 15 min
Actions : procédure LAB-RESTAU ; cohérence applicative de la tâche ;
          serveur de licences ajouté au PRA ; nouveau test le 03/12/2026
Conclusion : RTO non respecté ; restauration possible, procédure à corriger
</pre>
  Le compte rendu alimente la révision de la politique de sauvegarde : sans lui, ce test n'aurait pas eu lieu du point de vue d'un auditeur.</li>
</ol>`
    },
    {
      titre: "Restaurer l'annuaire : que faire, et quand s'arrêter ?",
      niveau: 2,
      enonce: `
<p>Pour chaque situation, indiquez la démarche (corbeille Active Directory, restauration faisant autorité, restauration non faisant autorité, nouvelle promotion, appel à un administrateur expérimenté) et justifiez.</p>
<ol>
  <li>L'unité d'organisation « Commercial » a été supprimée avec tous ses comptes. La corbeille Active Directory n'a jamais été activée ; <code>SRV-DC01</code> et <code>SRV-DC02</code> fonctionnent.</li>
  <li>Le disque de la VM <code>SRV-DC02</code> est détruit ; <code>SRV-DC01</code> fonctionne normalement.</li>
  <li>Un collègue propose de « remettre <code>SRV-DC01</code> dans l'état d'il y a trois semaines » en appliquant un ancien instantané de la VM, pour annuler une série de modifications malheureuses.</li>
  <li>Après un sinistre, la seule sauvegarde de l'état du système disponible pour l'annuaire date de sept mois.</li>
  <li>Un rançongiciel a chiffré les deux contrôleurs de domaine.</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Restauration faisant autorité</strong> : sans corbeille, il faut démarrer un DC en mode de restauration des services d'annuaire (DSRM), restaurer l'état du système, puis marquer avec <code>ntdsutil</code> l'UO et ses objets pour qu'ils l'emportent sur la réplication ; sinon <code>SRV-DC02</code>, qui a enregistré la suppression, les supprimerait de nouveau. Les détails relèvent de m10-c07. Leçon pour la suite : activer la corbeille AD.</li>
  <li>Le plus simple est souvent de <strong>ne rien restaurer</strong> : nettoyer les métadonnées de l'ancien <code>SRV-DC02</code> et promouvoir un nouveau DC, qui se réplique depuis <code>SRV-DC01</code>. Une restauration <strong>non faisant autorité</strong> est possible aussi : le DC restauré reçoit ensuite par réplication tout ce qui a changé.</li>
  <li><strong>Refus</strong> : revenir à un ancien instantané en dehors des procédures prévues expose à une restauration de numéro de séquence de mise à jour (<em>USN rollback</em>) qui casse silencieusement la réplication. L'identifiant de génération fourni par Hyper-V aide Windows Server à détecter ce retour arrière, mais c'est un filet, pas une méthode. Les modifications se corrigent une à une, ou par restauration faisant autorité d'objets ciblés.</li>
  <li><strong>Non restaurable</strong> : sept mois dépassent la durée de vie des objets désactivés (180 jours par défaut) ; la restauration réintroduirait des objets supprimés, et WSB la refuse par défaut. D'où l'exigence de sauvegardes récentes de l'état du système de chaque DC.</li>
  <li>C'est le cas « tous les DC perdus » : restaurer un seul DC, le plus récent et le plus <strong>sain</strong>, antérieur à la compromission, en faire la source de référence de la forêt et reconstruire les autres à partir de lui ; puis réinitialiser les mots de passe des comptes d'administration et de service, et deux fois celui de <code>krbtgt</code>. C'est la procédure la plus délicate de l'administration Windows : elle est écrite à l'avance dans le PRA et menée avec un administrateur expérimenté et le prestataire de réponse à incident.</li>
</ol>
<p>Règle générale du cours : en cas de doute sur un DC, on s'arrête et on fait appel à un administrateur expérimenté.</p>`
    },
    {
      titre: "BIA, PCA et ordre de reprise",
      niveau: 2,
      enonce: `
<p>Vous menez les entretiens du BIA avec deux nouveaux responsables. Notes prises :</p>
<ul>
  <li><strong>Atelier de maintenance des camions</strong> (Lyon) : « Nos fiches d'intervention sont dans le logiciel de maintenance, une VM de <code>SRV-HV01</code> avec sa base. Sans lui, on peut travailler deux jours sur papier avec les fiches imprimées, au-delà les contrôles réglementaires des véhicules prennent du retard. On peut ressaisir une journée de fiches, pas plus. »</li>
  <li><strong>Agence de Grenoble</strong> : « Nous dépendons du TMS du siège à travers la liaison inter-sites et de l'imprimante des feuilles de route. Une seule personne, Sandrine, sait paramétrer les tournées spéciales. »</li>
</ul>
<ol>
  <li>Pour le logiciel de maintenance, déduisez le RPO et la durée maximale d'interruption admissible, et décrivez le mode dégradé.</li>
  <li>Quelles dépendances cachées l'entretien de l'agence révèle-t-il, et où les inscrire ?</li>
  <li>Classez chacune de ces mesures dans le PCA ou dans le PRA : feuilles de route imprimées la veille ; réinstallation de <code>SRV-HV01</code> sur un serveur loué ; accueil de la planification à l'agence de Grenoble ; restauration de <code>SRV-DC01</code> puis de <code>SRV-DC02</code> ; annuaire de crise avec les téléphones personnels.</li>
  <li>Insérez le logiciel de maintenance dans l'ordre de reprise du cours et justifiez sa place.</li>
</ol>`,
      correction: `
<ol>
  <li><strong>RPO 24 h</strong> (une journée de fiches peut être ressaisie) ; durée maximale d'interruption admissible de <strong>2 jours</strong> (au-delà, les contrôles réglementaires prennent du retard). On peut retenir un RTO technique plus court, par exemple 1 jour, pour garder une marge face aux imprévus. Mode dégradé : fiches d'intervention papier imprimées à l'avance, saisies ensuite dans le logiciel. Ces valeurs sont validées par le responsable de l'atelier, pas par l'informatique.</li>
  <li><strong>La liaison inter-sites</strong> et <code>RT-GRE-01</code> (sans eux, le TMS est inaccessible à Grenoble), <strong>l'imprimante des feuilles de route</strong> (sans elle, le mode dégradé lui-même ne fonctionne pas), et <strong>une personne clé</strong>, <code>s.bernard</code>. Elles s'inscrivent dans la colonne « dépendances » du BIA ; la personne clé appelle un scénario « indisponibilité d'une personne clé » dans le PRA et une procédure écrite pour les tournées spéciales.</li>
  <li><strong>PCA</strong> : feuilles de route imprimées la veille, accueil de la planification à Grenoble (site de repli). <strong>PRA</strong> : réinstallation de <code>SRV-HV01</code> sur un serveur loué, restauration de <code>SRV-DC01</code> puis <code>SRV-DC02</code>, et l'annuaire de crise, que le cours range parmi les éléments du PRA (la cellule de crise s'en sert aussi pour piloter le PCA). Le PCA fait vivre l'entreprise pendant la crise ; le PRA redémarre le système d'information.</li>
  <li>Le logiciel dépend du socle (étape 1, <code>SRV-HV01</code>) et de l'identité (étape 2, AD et DNS). Avec un RTO d'environ 1 jour, il passe <strong>après</strong> le TMS (4 h) et <code>SRV-FIC01</code> (8 h), soit à l'<strong>étape 5</strong>, avec <code>SRV-LNX01</code> (1 jour). Le BIA donne la priorité métier, les dépendances techniques imposent l'ordre.</li>
</ol>`
    },
    {
      titre: "Rançongiciel : choisir le point de restauration et conduire la reprise",
      niveau: 3,
      enonce: `
<p>Le lundi 16 novembre 2026 à 6 h, le chef d'exploitation appelle : tous les fichiers de <code>SRV-FIC01</code> portent une nouvelle extension et une note de rançon s'affiche sur les serveurs. Les premiers constats montrent que <code>SRV-DC01</code>, <code>SRV-DC02</code> et le TMS sont chiffrés, et que les dossiers de <code>SRV-SAV01</code> ont été effacés dans la nuit. Le prestataire de réponse à incident établit plus tard que l'attaquant est entré le <strong>mercredi 28 octobre</strong> par un accès VPN dont le mot de passe avait fuité ; le chiffrement a eu lieu dans la nuit du dimanche 15 au lundi 16.</p>
<p>Copies encore disponibles :</p>
<ul>
  <li>copie 3, stockage objet verrouillé 30 jours : points quotidiens du 2 au 15 novembre, hebdomadaires des dimanches 1er novembre, 25 octobre et 18 octobre, mensuels du 31 octobre et du 30 septembre (le verrou de ce dernier a expiré, mais il est toujours présent) ;</li>
  <li>disque externe de la rotation hors ligne, emporté le vendredi 13 novembre.</li>
</ul>
<ol>
  <li>Quelles sont vos premières actions, dans l'ordre ?</li>
  <li>Quel point de restauration retenez-vous pour les données, et pourquoi ni le point du 15 novembre, ni le disque du 13 novembre ? Quelle perte de données en résulte ?</li>
  <li>Restaure-t-on les systèmes (DC, VM du TMS) depuis ce point ? Que fait-on à la place, et que faut-il faire sur l'identité ?</li>
  <li>Les données à rapatrier font 1,2 To, par la liaison Internet d'environ 20 Mo/s utiles (1 To = 1 000 000 Mo). Combien de temps dure le seul transfert ? Qu'en concluez-vous pour l'activité ?</li>
  <li>Le directeur envisage de payer la rançon « pour aller plus vite ». Que lui répondez-vous ?</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li><strong>Isoler</strong> : déconnecter du réseau les machines touchées sans les éteindre (traces en mémoire), couper la liaison avec l'agence et les accès distants, VPN compris.</li>
      <li><strong>Protéger les sauvegardes restantes</strong> : mettre le disque hors ligne à l'abri et ne le brancher nulle part, vérifier l'état de la copie immuable sans y toucher.</li>
      <li><strong>Alerter</strong> : direction et cellule de crise, prestataire de réponse à incident, assureur ; plainte ; notification à la CNIL dans les 72 heures si des données personnelles sont concernées ; signalement aux autorités (voir m13-c06). En parallèle, la direction <strong>active le PCA</strong> : feuilles de route imprimées, téléphone, planification en mode dégradé.</li>
    </ul>
  </li>
  <li>La <strong>date de compromission</strong>, et non celle du chiffrement, détermine le point de restauration. Le 28 octobre est un mercredi : tous les points postérieurs (quotidiens de novembre, hebdomadaire du 1er novembre, mensuel du 31 octobre, disque du 13 novembre) peuvent contenir les outils de l'attaquant. On retient le <strong>dimanche 25 octobre</strong>, dernier point antérieur à l'intrusion, dans la copie immuable. Le point du 15 novembre a été pris pendant que l'attaquant était dans le réseau, peut-être déjà pendant le chiffrement. Le disque du 13 novembre est lui aussi postérieur à l'intrusion : on le conserve hors ligne, sans le brancher, et seul le prestataire décide s'il peut servir, après analyse. Perte : environ <strong>trois semaines</strong> de données (du 25 octobre au 16 novembre), à reconstituer par ressaisie. C'est exactement pourquoi le cours exige au moins un mois de rétention immuable : avec 7 jours, aucun point sain n'aurait survécu.</li>
  <li><strong>Non</strong> : les systèmes sont <strong>réinstallés</strong> à partir de supports d'installation officiels et durcis, dans un réseau isolé ; seules les <strong>données</strong> (fichiers, bases, exports) sont restaurées depuis le point du 25 octobre, après analyse antivirale. Identité : réinitialiser tous les mots de passe, en particulier des comptes d'administration et de service, réinitialiser <strong>deux fois</strong> le mot de passe du compte <code>krbtgt</code>, et supprimer l'accès VPN compromis. L'ordre suit le PRA : socle, identité, TMS, <code>SRV-FIC01</code>, puis les autres services ; reconnexion progressive sous surveillance, réapplication du registre des effacements RGPD, retour d'expérience.</li>
  <li>1 200 000 Mo / 20 Mo/s = 60 000 s, soit <strong>16 h 40</strong> de transfert, sans compter la réinstallation des systèmes, l'analyse et les vérifications. La reprise se compte en jours : le RTO de 4 heures du TMS ne peut pas être tenu dans ce scénario, et c'est le <strong>PCA</strong> (mode dégradé, site de repli de Grenoble) qui permet à l'entreprise de tenir. Ce constat doit être présenté à la direction en dehors de toute crise, lors de la révision du PRA.</li>
  <li>L'ANSSI et le dispositif national d'assistance aux victimes recommandent de <strong>ne pas payer</strong> : rien ne garantit l'obtention d'une clé ni le bon fonctionnement du déchiffrement, l'attaquant reste peut-être présent, et le paiement finance de nouvelles attaques. Les données saines existent dans la copie immuable : la reconstruction est possible. La décision revient à la direction, éclairée par le prestataire et l'assureur.</li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Que prouve un rapport de sauvegarde « succès » ?", choix: ["Que les données sont cohérentes et restaurables", "Que la tâche s'est exécutée et a écrit des données", "Que le RTO sera respecté lors de la prochaine restauration", "Que le périmètre est complet"], bonne: 1, explication: "Un rapport de succès prouve seulement que la tâche s'est exécutée et a écrit des données. Il ne dit rien de la cohérence, du périmètre ni du délai de restauration : seuls des tests réels le prouvent." },
      { q: "Quel niveau de test consiste à rejouer le PRA avec les procédures papier, sans l'aide de leur auteur ?", choix: ["Le niveau fichier", "Le niveau application", "Le niveau machine complète", "La reprise complète"], bonne: 3, explication: "Le niveau 4, la reprise complète, rejoue le PRA une fois par an : plusieurs serveurs dans l'ordre prévu, avec les procédures papier, sans la personne qui les a écrites." },
      { q: "Vous restaurez la VM SRV-FIC01 pour un test trimestriel. Où la connectez-vous ?", choix: ["Au commutateur virtuel de production, pour que les utilisateurs testent", "À un commutateur virtuel privé, dans un réseau isolé", "À l'agence de Grenoble, pour éviter les conflits", "Au réseau NAT de l'hyperviseur"], bonne: 1, explication: "Une VM restaurée avec le même nom et la même adresse que la production provoque des conflits d'adresse et des enregistrements DNS contradictoires. On la connecte à un commutateur virtuel privé (réseau isolé, LAB-RESTAU chez Transports Durand)." },
      { q: "Lors d'un test, l'application du TMS restaurée démarre mais ne trouve pas son serveur de licences. Quelle cause d'échec typique est en jeu ?", choix: ["Une incohérence applicative", "Une clé de chiffrement introuvable", "Une dépendance oubliée", "Un délai irréaliste"], bonne: 2, explication: "L'application fonctionne, mais une ressource dont elle dépend (serveur de licences, compte de service, certificat) n'a pas été restaurée : c'est une dépendance oubliée, à ajouter au périmètre et au PRA." },
      { q: "Pourquoi restaurer de préférence à un autre emplacement plutôt qu'en place ?", choix: ["Parce que c'est plus rapide", "Parce que la restauration en place est impossible avec WSB", "Parce que l'utilisateur peut comparer, sans écraser son travail récent", "Parce que la restauration en place efface la sauvegarde"], bonne: 2, explication: "Déposé à côté, l'élément restauré se compare à la version actuelle : l'utilisateur récupère ce dont il a besoin et rien de ce qui a été fait depuis la sauvegarde n'est écrasé." },
      { q: "Après la restauration de la base clients d'il y a dix jours, que devez-vous faire au titre du RGPD ?", choix: ["Réappliquer le registre des effacements", "Rien, la base vient d'une sauvegarde", "Prévenir la CNIL de la restauration", "Supprimer la sauvegarde utilisée pour la restauration"], bonne: 0, explication: "Les données des personnes qui ont obtenu leur effacement depuis la date de la sauvegarde réapparaissent : il faut les supprimer à nouveau grâce au registre des effacements." },
      { q: "Le compte de l.petit a été supprimé dans Active Directory ; la corbeille AD est activée. Que faites-vous ?", choix: ["Une restauration faisant autorité en mode DSRM", "Une restauration non faisant autorité de SRV-DC01", "Le recréer à l'identique avec le même nom", "Le restaurer depuis la corbeille Active Directory"], bonne: 3, explication: "La corbeille AD restaure l'objet avec ses attributs et ses appartenances aux groupes, sans restauration de sauvegarde. Un compte recréé aurait un nouvel identifiant de sécurité et perdrait ses droits." },
      { q: "Pourquoi ne faut-il pas restaurer un contrôleur de domaine à partir d'un ancien instantané de VM ?", choix: ["Parce que l'instantané ne contient pas SYSVOL", "Parce qu'il risque un USN rollback qui casse silencieusement la réplication", "Parce qu'Hyper-V interdit les instantanés de DC", "Parce que l'instantané d'une VM est toujours plus ancien que la durée de vie des objets désactivés"], bonne: 1, explication: "Un retour arrière hors procédure peut provoquer une restauration de numéro de séquence de mise à jour (USN rollback). L'identifiant de génération aide Windows Server à le détecter, mais ce n'est qu'un filet." },
      { q: "Quelle est la différence entre le PCA et le PRA ?", choix: ["Le PCA concerne les serveurs, le PRA les postes de travail", "Le PCA est obligatoire, le PRA facultatif", "Le PCA poursuit l'activité, au besoin en mode dégradé ; le PRA redémarre le système d'information", "Ce sont deux noms du même document"], bonne: 2, explication: "Le PCA, piloté par la direction, organise la poursuite de l'activité pendant la crise ; le PRA, volet technique, décrit le redémarrage du SI : où, avec quoi, dans quel ordre, par qui." },
      { q: "Quelle étude précède le PCA et le PRA et justifie les RPO et RTO ?", choix: ["Le bilan d'impact sur l'activité (BIA)", "L'exercice sur table mené par la cellule de crise", "Le compte rendu de test", "L'inventaire du parc"], bonne: 0, explication: "Le BIA établit, processus par processus et par entretiens avec les responsables, ce que coûte une interruption au fil du temps, les dépendances et le mode dégradé possible." },
      { q: "Dans l'ordre de reprise de Transports Durand, que restaure-t-on juste après le socle (réseau, hyperviseur, accès au dépôt) ?", choix: ["La VM du TMS, priorité métier absolue", "SRV-FIC01, qui contient les données de tous les services", "SRV-SUP01, pour surveiller la reprise", "SRV-DC01 puis SRV-DC02, avec l'heure synchronisée"], bonne: 3, explication: "Une application restaurée avant l'annuaire et le DNS ne sert à rien : l'identité passe avant le TMS, même si celui-ci est la priorité métier." },
      { q: "Le PRA de Transports Durand n'existe que sur le partage Direction de SRV-FIC01. Quel est le problème ?", choix: ["Il disparaît avec le serveur qu'il doit aider à reconstruire", "Aucun, s'il est sauvegardé chaque nuit", "Le partage est trop petit pour un PRA", "Seule la direction peut le lire"], bonne: 0, explication: "La documentation de reprise doit rester accessible quand tout le SI est hors service : classeur papier à jour sur place et hors site, copie chiffrée sur une clé USB au coffre avec l'enveloppe scellée des secrets." },
      { q: "Après un rançongiciel, qu'est-ce qui détermine le point de restauration des données ?", choix: ["La date de chiffrement des fichiers", "La date de la dernière sauvegarde réussie", "La date de compromission, l'intrusion pouvant précéder le chiffrement de plusieurs semaines", "La date choisie par l'assureur"], bonne: 2, explication: "Les sauvegardes postérieures à l'intrusion peuvent contenir les outils de l'attaquant. On restaure les données depuis une copie antérieure à la compromission, de préférence immuable ou hors ligne, et on réinstalle les systèmes." }
    ]
  },
  tp: {
    titre: "Test de restauration de SRV-LNX01 en réseau isolé et compte rendu",
    duree: "2 h 30",
    objectif: "Reconstruire SRV-LNX01 sur une VM neuve dans un réseau isolé à partir des sauvegardes de SRV-SAV01, vérifier le service, prouver que la copie restic se restaure avec le seul mot de passe documenté, chronométrer l'ensemble et rédiger le compte rendu de test.",
    materiel: [
      "Le laboratoire du TP de m12-c03 : SRV-LNX01 et SRV-SAV01 (Debian 13) sur le réseau interne VirtualBox LAB, avec rsnapshot et le dépôt restic /srv/hors-site/restic",
      "Une nouvelle VM Debian 13 nommée SRV-LNX01-TEST, 1 Go de RAM, 10 Go de disque",
      "Le mot de passe du dépôt restic, tel que vous l'avez documenté (pas la copie stockée sur SRV-SAV01)",
      "Un chronomètre ou une montre, et le modèle de compte rendu du cours"
    ],
    etapes: [
      { titre: "Préparer le test et lancer le chronomètre", html: `
<p>Rédigez l'en-tête du compte rendu : numéro, date, testeur, témoin, scénario (« perte de la VM SRV-LNX01, reconstruction sur une VM neuve »), sauvegarde utilisée et objectifs (RPO 24 h, RTO 1 jour selon le BIA du cours). Sur SRV-SAV01, repérez le point de restauration :</p>
<pre><code class="lang-bash">sudo ls -l /srv/sauvegardes/rsnapshot/
sudo ls -l /srv/sauvegardes/rsnapshot/quotidien.0/srv-lnx01/srv/tournees/</code></pre>
<p>Notez l'heure de début : le chronomètre tourne à partir de maintenant.</p>` },
      { titre: "Reconstruire le système sur une VM neuve", html: `
<p>Installez Debian 13 sur SRV-LNX01-TEST à partir de l'image officielle, avec la carte réseau en mode NAT. Comme après un rançongiciel, le système est réinstallé, pas restauré ; seules les données le seront. Installez les paquets de l'application :</p>
<pre><code class="lang-bash">sudo apt update
sudo apt install -y nginx rsync curl openssh-server</code></pre>
<p>Éteignez la VM, puis rattachez sa carte au réseau interne VirtualBox <code>LAB-RESTAU</code>, qui n'est relié à rien d'autre. Redémarrez-la et donnez-lui l'identité de production, sans risque de conflit puisque le réseau est isolé : nom <code>srv-lnx01</code> (<code>sudo hostnamectl set-hostname srv-lnx01</code>), adresse 10.10.10.30/24.</p>` },
      { titre: "Relier temporairement le dépôt au réseau isolé", html: `
<p>Le dépôt doit atteindre la VM de test sans jamais voir la production. Arrêtez SRV-SAV01, rattachez sa carte au réseau interne <code>LAB-RESTAU</code> le temps du test, puis redémarrez-la : elle garde son adresse 10.10.10.50, et la VM SRV-LNX01 de production, restée sur <code>LAB</code>, devient injoignable depuis le dépôt. Vérifiez-le :</p>
<pre><code class="lang-bash">ping -c 2 10.10.10.30
sudo ssh -i /root/.ssh/id_sauvegarde -o StrictHostKeyChecking=yes sauvegarde@10.10.10.30 hostname
ssh adm.dupont@10.10.10.30 hostname</code></pre>
<p>La commande de sauvegarde (compte root, clé dédiée) est refusée : la clé d'hôte de la VM réinstallée ne correspond plus à celle enregistrée dans <code>/root/.ssh/known_hosts</code>, et <code>StrictHostKeyChecking=yes</code> bloque la connexion. C'est le comportement attendu, décrit en m12-c03 ; ne modifiez pas ce fichier pendant le test (le compte <code>sauvegarde</code> n'existe d'ailleurs pas sur la VM neuve). La connexion de adm.dupont, elle, demande d'accepter une empreinte : vérifiez-la d'abord sur la console de la VM de test (<code>sudo ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub</code>). Notez dans le compte rendu qu'après une vraie reconstruction il faudra recréer le compte <code>sauvegarde</code> et mettre à jour la clé d'hôte enregistrée par root, après vérification, avant de relancer les sauvegardes.</p>` },
      { titre: "Restaurer les données à côté, puis en place", html: `
<p>Sur SRV-SAV01, préparez une archive de restauration lisible par adm.dupont, puis transférez-la :</p>
<pre><code class="lang-bash">sudo tar -czf /home/adm.dupont/restau-srv-lnx01.tar.gz -C /srv/sauvegardes/rsnapshot/quotidien.0/srv-lnx01 srv/tournees etc/nginx
sudo chown adm.dupont: /home/adm.dupont/restau-srv-lnx01.tar.gz
scp /home/adm.dupont/restau-srv-lnx01.tar.gz adm.dupont@10.10.10.30:/tmp/</code></pre>
<p>Sur la VM de test, extrayez d'abord dans un dossier de contrôle, comparez avec la configuration installée par défaut, puis remettez en place :</p>
<pre><code class="lang-bash">mkdir -p /tmp/controle
tar -xzf /tmp/restau-srv-lnx01.tar.gz -C /tmp/controle
diff -r /etc/nginx /tmp/controle/etc/nginx
sudo tar -xzpf /tmp/restau-srv-lnx01.tar.gz -C /
sudo nginx -t
sudo systemctl reload nginx</code></pre>` },
      { titre: "Vérifier le service et les données", html: `
<pre><code class="lang-bash">systemctl is-active nginx
curl -sI http://localhost/ | head -n 1
cat /srv/tournees/config.yml
ls -l /srv/tournees/exports/
sha256sum /srv/tournees/exports/*.csv</code></pre>
<p>Comparez les empreintes avec celles des mêmes fichiers dans <code>quotidien.0</code> sur SRV-SAV01 (<code>sudo sha256sum /srv/sauvegardes/rsnapshot/quotidien.0/srv-lnx01/srv/tournees/exports/*.csv</code>). Faites jouer à un camarade, ou à vous-même, le rôle du témoin métier : la version de <code>config.yml</code> est-elle bien celle de la veille ? Notez l'heure de fin et calculez la durée totale.</p>` },
      { titre: "Prouver la copie 3 avec le seul mot de passe documenté", html: `
<p>Sur SRV-SAV01, ouvrez un shell root (<code>sudo -i</code>), puis restaurez depuis le dépôt restic <strong>sans utiliser</strong> le fichier <code>/root/.restic-motdepasse</code> : restic demande alors le mot de passe, que vous saisissez depuis votre documentation, comme le ferait un collègue sur une machine neuve.</p>
<pre><code class="lang-bash">unset RESTIC_PASSWORD_FILE
export RESTIC_REPOSITORY=/srv/hors-site/restic
restic snapshots
restic restore latest --target /srv/test-restic --include /srv/sauvegardes/rsnapshot/quotidien.0/srv-lnx01/srv/tournees
diff -r /srv/test-restic/srv/sauvegardes/rsnapshot/quotidien.0/srv-lnx01/srv/tournees /srv/sauvegardes/rsnapshot/quotidien.0/srv-lnx01/srv/tournees &amp;&amp; echo "Copie 3 identique"</code></pre>
<p>Si le mot de passe documenté ne fonctionne pas, c'est l'écart le plus grave que puisse révéler ce test : notez-le comme tel.</p>` },
      { titre: "Remettre le laboratoire en état", html: `
<p>Arrêtez SRV-SAV01, rattachez sa carte au réseau <code>LAB</code>, redémarrez-la et vérifiez qu'elle joint de nouveau la VM de production. La clé d'hôte enregistrée pour 10.10.10.30 dans le compte de adm.dupont est maintenant celle de la VM de test : retirez-la (<code>ssh-keygen -R 10.10.10.30</code>) et contrôlez l'empreinte de la production à la prochaine connexion. Relancez enfin une sauvegarde (<code>sudo /usr/local/sbin/sauve-srv-lnx01.sh</code>) : elle doit réussir, car le fichier <code>known_hosts</code> de root n'a pas été modifié. Arrêtez la VM de test.</p>` },
      { titre: "Rédiger le compte rendu et préparer un exercice sur table", html: `
<p>Complétez le compte rendu au format du cours : chronologie, durée totale comparée au RTO, contrôles réalisés, écarts (par exemple : rattachement manuel du dépôt au réseau isolé, avertissement de clé d'hôte, temps d'installation du système), actions correctives et conclusion.</p>
<p>Préparez ensuite un exercice sur table de 30 minutes sur le scénario « lundi 6 h, la salle serveur est inondée » : listez les décisions à prendre dans la première heure, qui les prend, les numéros de l'annuaire de crise dont vous auriez besoin, et repérez au moins deux informations absentes de votre documentation actuelle.</p>` }
    ],
    verification: [
      "L'en-tête du compte rendu précise la sauvegarde utilisée et les objectifs RPO et RTO",
      "La VM de test est isolée dans LAB-RESTAU et la VM de production n'est jamais jointe pendant le test",
      "Le refus de la connexion de sauvegarde (clé d'hôte changée) est expliqué, et l'empreinte de la VM de test est vérifiée avant d'être acceptée par adm.dupont",
      "nginx -t est correct, nginx répond et les empreintes des exports restaurés sont identiques à celles du dépôt",
      "La restauration restic réussit avec le seul mot de passe documenté et diff -r ne signale aucune différence",
      "Le laboratoire est remis en état et une nouvelle sauvegarde de la production réussit",
      "Le compte rendu indique la durée totale, la compare au RTO et liste écarts et actions ; l'exercice sur table est préparé"
    ],
    pourAllerPlusLoin: `
<p>Rejouez le test en le faisant dérouler par un camarade à partir de votre seul compte rendu et de vos procédures écrites, sans votre aide : chaque question qu'il vous pose révèle une étape « évidente » jamais écrite. Si vous disposez d'Hyper-V, refaites le test avec un commutateur virtuel privé et une VM Windows Server restaurée par WSB (voir m12-c03), et comparez les durées obtenues.</p>`
  }
});

COURSE.registerExos({
  id: "m12-c01",
  exercices: [
    {
      titre: "Ces architectures respectent-elles la règle 3-2-1-1-0 ?",
      niveau: 1,
      enonce: `
<p>Avant d'arriver chez Transports Durand, vous avez audité quatre PME. Pour chacune, indiquez quels critères de la règle 3-2-1-1-0 sont remplis et lesquels ne le sont pas, puis donnez la correction prioritaire.</p>
<table>
  <thead><tr><th>Entreprise</th><th>Architecture de sauvegarde</th></tr></thead>
  <tbody>
    <tr><td>A. Cabinet comptable</td><td>Le serveur de fichiers se sauvegarde chaque nuit sur un disque USB branché en permanence à l'arrière du serveur. Le rapport n'est jamais lu.</td></tr>
    <tr><td>B. Négoce de matériaux</td><td>Sauvegarde nocturne sur un serveur de sauvegarde à disques dans une autre salle, puis copie vers un NAS de l'agence distante, joignable avec un compte administrateur du domaine. Rapport lu chaque matin, test de restauration mensuel.</td></tr>
    <tr><td>C. Transporteur</td><td>Sauvegarde nocturne sur un serveur de sauvegarde à disques, puis copie vers un stockage objet chez un hébergeur, avec verrouillage des objets pendant 30 jours. Rapport lu chaque matin, test de restauration mensuel consigné.</td></tr>
    <tr><td>D. Laboratoire d'analyses</td><td>Sauvegarde nocturne sur un serveur de sauvegarde à disques, puis copie hebdomadaire sur bande ; la bande est éjectée et rangée dans le coffre d'une banque. Aucune restauration n'a jamais été tentée depuis les bandes.</td></tr>
  </tbody>
</table>`,
      correction: `
<table>
  <thead><tr><th>Entreprise</th><th>3 copies</th><th>2 supports</th><th>1 hors site</th><th>1 hors ligne ou immuable</th><th>0 erreur</th></tr></thead>
  <tbody>
    <tr><td>A</td><td>Non (2)</td><td>Discutable</td><td>Non</td><td>Non</td><td>Non</td></tr>
    <tr><td>B</td><td>Oui</td><td>Faible (deux systèmes à disques)</td><td>Oui</td><td>Non</td><td>Oui</td></tr>
    <tr><td>C</td><td>Oui</td><td>Oui</td><td>Oui</td><td>Oui</td><td>Oui</td></tr>
    <tr><td>D</td><td>Oui</td><td>Oui (disques et bande)</td><td>Oui</td><td>Oui (bande éjectée)</td><td>Non</td></tr>
  </tbody>
</table>
<ul>
  <li><strong>A</strong> cumule tous les défauts : deux copies seulement, dans la même pièce, et un disque branché en permanence que le rançongiciel chiffrera en même temps que le serveur. Correction prioritaire : une copie hors site et immuable (ou un jeu de disques en rotation, déconnectés et emportés), puis la lecture quotidienne du rapport.</li>
  <li><strong>B</strong> survit à l'incendie du siège mais pas au rançongiciel : la question du cours, « un administrateur du domaine malveillant pourrait-il effacer cette copie ? », reçoit ici la réponse oui. C'est exactement le scénario du cas réel de l'entreprise de négoce. Correction : compte de sauvegarde dédié hors domaine et copie immuable ou hors ligne.</li>
  <li><strong>C</strong> est conforme : la copie chez l'hébergeur est à la fois hors site et immuable, ce qui remplit deux critères avec une seule copie. C'est l'architecture retenue par Transports Durand.</li>
  <li><strong>D</strong> a une très bonne architecture, mais une sauvegarde jamais testée n'a qu'une valeur supposée : le jour où la bande sera illisible, ou la clé de chiffrement introuvable, on le découvrira en pleine crise. Correction : un test de restauration depuis bande planifié et consigné.</li>
</ul>`
    },
    {
      titre: "Calculer la perte de données réelle",
      niveau: 1,
      enonce: `
<p>Sur <code>SRV-FIC01</code>, le RPO retenu est de 4 heures. Le cours indique le dispositif : clichés instantanés à 8 h, 12 h et 16 h, plus une sauvegarde nocturne à 22 h. Le personnel travaille de 7 h 30 à 19 h, du lundi au vendredi.</p>
<ol>
  <li>Un mardi à 15 h 10, une utilisatrice écrase un tableur partagé. Quelle est la version la plus récente disponible, et combien de temps de travail est perdu ?</li>
  <li>L'écart entre le cliché de 16 h et la sauvegarde de 22 h dure 6 heures. Le RPO de 4 heures est-il quand même respecté ? Raisonnez en temps de travail et identifiez le pire cas de la journée.</li>
  <li>Le lundi soir, le service de clichés a été arrêté par une mise à jour et personne ne l'a remarqué ; la sauvegarde de 22 h du lundi a réussi. Le mardi à 15 h 10, même incident qu'en 1. Combien de temps de travail est perdu ? Quelle leçon du cours ce cas illustre-t-il ?</li>
</ol>`,
      correction: `
<ol>
  <li>Le dernier point de restauration est le <strong>cliché de 12 h</strong>. Le travail fait entre 12 h et 15 h 10 est perdu : <strong>3 h 10</strong>, sous le RPO de 4 heures.</li>
  <li>Le RPO s'exprime en <strong>quantité de travail perdue</strong>. Entre 16 h et 22 h, on ne travaille que jusqu'à 19 h : au pire, 3 heures de travail sont perdues. Entre 22 h et 8 h, seule la demi-heure de 7 h 30 à 8 h est exposée. Le pire cas est donc un incident juste avant 12 h ou juste avant 16 h : <strong>4 heures</strong> de travail perdues, ce qui respecte le RPO. Le RPO annoncé correspond toujours au pire cas.</li>
  <li>Sans clichés le mardi, le dernier point est la sauvegarde du <strong>lundi 22 h</strong>. Tout le travail du mardi est perdu, de 7 h 30 à 15 h 10 : <strong>7 h 40</strong>, presque le double du RPO. Le cours le souligne : si une sauvegarde échoue sans que personne ne le remarque, le RPO réel double. La supervision des sauvegardes (rapport lu chaque matin, alerte automatique) fait donc partie de la stratégie au même titre que la sauvegarde elle-même.</li>
</ol>`
    },
    {
      titre: "Chiffrer le RTO de SRV-FIC01 selon deux scénarios",
      niveau: 2,
      enonce: `
<p>Les partages de <code>SRV-FIC01</code> représentent 450 Go ; leur RTO est de 8 heures. Utilisez les débits utiles du cours : environ 100 Mo/s sur le réseau local à 1 Gbit/s, environ 20 Mo/s sur la liaison Internet à 200 Mbit/s (on prend 1 Go = 1 000 Mo).</p>
<p><strong>Scénario 1</strong> : la machine virtuelle <code>SRV-FIC01</code> est corrompue ; <code>SRV-HV01</code> et <code>SRV-SAV01</code> sont intacts. Il faut 30 minutes pour détecter et décider, 45 minutes pour recréer la machine virtuelle, la restauration des 450 Go depuis <code>SRV-SAV01</code>, puis 30 minutes de vérification avec un utilisateur.</p>
<p><strong>Scénario 2</strong> : un incendie détruit la salle serveur et la salle de <code>SRV-SAV01</code>. Il ne reste que la copie hors site. Un hyperviseur de remplacement est installé en 4 heures (matériel de location livré dans la matinée), après 30 minutes de détection et de décision ; puis viennent la restauration des 450 Go depuis le stockage objet et 30 minutes de vérification.</p>
<ol>
  <li>Calculez la durée totale de chaque scénario. Le RTO est-il tenu ?</li>
  <li>Le scénario 2 dépasse le RTO. La Comptabilité (80 Go) et l'Exploitation (120 Go) sont les seuls services indispensables le premier jour. Combien de temps prend la restauration de ces deux partages seulement, et le RTO devient-il tenable pour eux ?</li>
  <li>Comment présentez-vous le résultat à la direction ?</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li><strong>Scénario 1</strong> : 450 000 Mo / 100 Mo/s = 4 500 s = <strong>1 h 15</strong> de copie. Total : 30 min + 45 min + 1 h 15 + 30 min = <strong>3 heures</strong>. Le RTO de 8 heures est tenu avec une marge confortable.</li>
      <li><strong>Scénario 2</strong> : 450 000 Mo / 20 Mo/s = 22 500 s = <strong>6 h 15</strong> de transfert. Total : 30 min + 4 h + 6 h 15 + 30 min = <strong>11 h 15</strong>. Le RTO est <strong>dépassé</strong> de plus de 3 heures.</li>
    </ul>
  </li>
  <li>80 + 120 = 200 Go ; 200 000 Mo / 20 Mo/s = 10 000 s, soit <strong>2 h 47</strong> environ. Total pour ces deux services : 30 min + 4 h + 2 h 47 + 30 min ≈ <strong>7 h 47</strong>, juste sous les 8 heures. Le reste des partages arrive dans la nuit. La marge est mince : la moindre difficulté (livraison du matériel en retard, débit plus faible) fait déborder.</li>
  <li>On ne cache pas le dépassement : le cours rappelle que le RTO se calcule <strong>pour chaque scénario</strong>, pas seulement pour le cas favorable. On présente le constat chiffré et deux ou trois options avec leur coût, par exemple : accepter un RTO de 12 heures pour le scénario sinistre ; restaurer d'abord les partages prioritaires (ordre à inscrire dans la politique) ; augmenter le débit de la liaison Internet ou disposer d'une capacité de restauration chez l'hébergeur. Le choix appartient à la direction, pas au technicien.</li>
</ol>`
    },
    {
      titre: "Retrouver une version avec la rotation GFS",
      niveau: 2,
      enonce: `
<p>Transports Durand applique le schéma GFS du cours : sauvegarde chaque soir à 22 h ; quotidiennes (fils) conservées 14 jours ; la sauvegarde du vendredi devient hebdomadaire (père) et est conservée 5 semaines ; la dernière sauvegarde de chaque mois devient mensuelle (grand-père) et est conservée 12 mois. Nous sommes le <strong>lundi 16 novembre 2026</strong> au matin ; la dernière sauvegarde date du dimanche 15 novembre à 22 h.</p>
<p>Pour chaque demande, indiquez le point de restauration à utiliser et ce qui sera perdu, ou expliquez pourquoi la demande est impossible.</p>
<ol>
  <li>Un fichier supprimé par erreur le jeudi 12 novembre dans l'après-midi.</li>
  <li>Un classeur corrompu par une macro le mardi 20 octobre ; la corruption n'est remarquée qu'aujourd'hui, et toutes les sauvegardes postérieures au 20 octobre contiennent la version corrompue.</li>
  <li>Un dossier supprimé le lundi 15 juin 2026, dont on s'aperçoit seulement aujourd'hui.</li>
  <li>Un document supprimé en septembre 2025.</li>
</ol>
<p>Indiquez enfin combien de points de restauration ce schéma conserve en régime établi et quelles options de restic le traduiraient.</p>`,
      correction: `
<ol>
  <li><strong>Quotidienne du mercredi 11 novembre, 22 h</strong> : c'est la dernière sauvegarde qui contient encore le fichier. Les modifications faites le jeudi avant la suppression sont perdues.</li>
  <li>Les quotidiennes ne remontent qu'au 2 novembre : toutes contiennent la version corrompue. Les hebdomadaires conservées sont celles des vendredis 13 et 6 novembre, 30, 23 et 16 octobre. On restaure l'<strong>hebdomadaire du vendredi 16 octobre</strong>, dernière version saine ; les modifications faites entre le 16 et le 20 octobre sont perdues. C'est l'illustration du cours : une erreur découverte tard rend la profondeur d'historique aussi importante que la fréquence.</li>
  <li>Les mensuelles couvrent les fins de mois de novembre 2025 à octobre 2026. On restaure la <strong>mensuelle de mai 2026</strong> (dernière sauvegarde du mois, le dimanche 31 mai) ; tout ce qui a été créé ou modifié dans le dossier entre le 1er et le 15 juin est perdu. La granularité diminue avec l'ancienneté.</li>
  <li><strong>Impossible</strong> : la plus ancienne mensuelle conservée est celle de novembre 2025 ; le document avait déjà disparu. Seule une sauvegarde annuelle à conservation longue l'aurait permis, si la politique en prévoit une.</li>
</ol>
<p>En régime établi : 14 + 5 + 12 = <strong>31 points de restauration</strong> pour 12 mois d'historique. Avec restic : <code>--keep-daily 14 --keep-weekly 5 --keep-monthly 12</code>, l'outil appliquant lui-même la règle de conservation.</p>`
    },
    {
      titre: "Auditer une politique de sauvegarde",
      niveau: 3,
      enonce: `
<p>Votre prédécesseur a laissé le document suivant, jamais présenté à la direction. Relevez chaque défaut, rattachez-le à une rubrique de la politique de sauvegarde ou à une règle du cours, et proposez la correction.</p>
<blockquote>
<p><strong>Politique de sauvegarde — Transports Durand</strong></p>
<p>1. Sont sauvegardés : SRV-FIC01, SRV-LNX01 et les contrôleurs de domaine. Microsoft 365 est sauvegardé par Microsoft.</p>
<p>2. Le service informatique a fixé un RPO de 24 h pour toutes les applications.</p>
<p>3. Copie 2 sur SRV-SAV01 ; copie 3 sur le NAS de l'agence de Grenoble (lecteur réseau Z: monté sur SRV-FIC01, compte adm.dupont).</p>
<p>4. Rétention : toutes les sauvegardes sont conservées 10 ans, par précaution.</p>
<p>5. Le dépôt hors site est chiffré en AES-256. La phrase de passe est connue du technicien ; elle est rappelée ici pour mémoire : (phrase de passe en clair).</p>
<p>6. Droit à l'effacement : sur demande, le technicien supprime les données de la personne dans toutes les sauvegardes.</p>
<p>7. Les sauvegardes fonctionnent : aucune erreur signalée depuis 2024.</p>
</blockquote>`,
      correction: `
<table>
  <thead><tr><th>Point</th><th>Défaut</th><th>Correction</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>Périmètre incomplet : configurations de <code>RT-SIE-01</code>, <code>RT-GRE-01</code>, des commutateurs et de <code>FW-SIE-01</code> absentes, base du TMS et machines virtuelles de <code>SRV-HV01</code> non citées, exclusions (postes de travail) non écrites. Microsoft ne sauvegarde pas les données au sens d'une politique de sauvegarde.</td><td>Inventaire des cinq catégories (données, systèmes, configurations, annuaire, bases), plus Microsoft 365 et le SaaS ; exclusions explicites, avec redirection des dossiers utilisateurs.</td></tr>
    <tr><td>2</td><td>Objectifs fixés par l'informatique, identiques pour tout, sans RTO.</td><td>RPO et RTO par application, validés par les responsables métier : par exemple TMS 1 h / 4 h, fichiers 4 h / 8 h.</td></tr>
    <tr><td>3</td><td>Copie 3 hors site mais modifiable avec un compte du domaine, et montée en lecteur réseau : un rançongiciel la chiffrera. Aucune copie immuable ni hors ligne.</td><td>Copie immuable (stockage objet verrouillé au moins un mois) ou hors ligne, compte dédié hors domaine, jamais de lecteur réseau monté.</td></tr>
    <tr><td>4</td><td>Dix ans « par précaution » sur tout le périmètre : contraire au principe de durée de conservation justifiée du RGPD, et coûteux.</td><td>Schéma GFS pour les sauvegardes opérationnelles (par exemple 14 / 5 / 12) ; archives à conservation longue séparées pour la comptabilité (dix ans) et la paie.</td></tr>
    <tr><td>5</td><td>Deux fautes : la clé écrite dans la politique, et connue d'une seule personne. Si le technicien part, ou si la seule copie de la clé est détruite, la sauvegarde hors site devient illisible.</td><td>Indiquer seulement <strong>où</strong> se trouve la clé : gestionnaire de mots de passe de l'équipe et enveloppe scellée au coffre, accessible à deux personnes au moins ; changer la phrase de passe compromise ; tester une restauration depuis une machine neuve avec la seule clé documentée.</td></tr>
    <tr><td>6</td><td>Supprimer dans chaque sauvegarde est le plus souvent impossible et contraire à l'immuabilité.</td><td>Laisser expirer les sauvegardes, ne pas les utiliser à d'autres fins, tenir un <strong>registre des effacements</strong> réappliqué après toute restauration.</td></tr>
    <tr><td>7</td><td>« Aucune erreur signalée » ne prouve rien si personne ne lit les rapports et si aucune restauration n'a été testée.</td><td>Rubrique vérification : contrôle quotidien des rapports, tests de restauration planifiés et consignés (le « 0 » de la règle 3-2-1-1-0).</td></tr>
  </tbody>
</table>
<p>Il manque en outre trois rubriques entières : la <strong>méthode</strong> (types, fréquences, fenêtre horaire, outil), les <strong>rôles</strong> (qui configure, surveille, remplace, qui peut demander une restauration par ticket) et la <strong>révision</strong> annuelle. Enfin, le document doit être <strong>validé par la direction</strong> : sans cette validation, ce n'est qu'une note technique.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Quelle est la cause la plus fréquente des demandes de restauration ?", choix: ["La panne de disque dur", "L'erreur humaine", "L'incendie de la salle serveur", "La panne du contrôleur RAID"], bonne: 1, explication: "Le cours le souligne : fichier supprimé, dossier déplacé, tableur écrasé, commande lancée sur le mauvais serveur. Grâce à la redondance, la panne matérielle est devenue l'une des menaces les moins fréquentes." },
      { q: "Pourquoi un RAID 6 ne remplace-t-il pas une sauvegarde ?", choix: ["Parce qu'il est plus lent qu'une sauvegarde", "Parce qu'il ne supporte que la perte d'un seul disque à la fois, quelle que soit la taille de la grappe", "Parce qu'il reproduit aussitôt suppressions et chiffrements, sans état antérieur", "Parce qu'il n'est pas compatible avec les machines virtuelles"], bonne: 2, explication: "Une sauvegarde est une copie séparée qui permet de revenir à un état antérieur. Le RAID répercute immédiatement toute modification, y compris un chiffrement par rançongiciel, et ne survit ni au sinistre ni à la panne du contrôleur. Le RAID 6 supporte d'ailleurs la perte de deux disques." },
      { q: "Que signifie le premier « 1 » de la règle 3-2-1 ?", choix: ["Une copie hors site", "Une copie immuable", "Une sauvegarde par jour", "Un test de restauration par an"], bonne: 0, explication: "3 copies, 2 supports différents, 1 copie hors site pour survivre au sinistre. La copie hors ligne ou immuable est le « 1 » supplémentaire de la règle 3-2-1-1-0." },
      { q: "Une PME copie ses sauvegardes chaque nuit sur un NAS de son agence distante, accessible avec un compte administrateur du domaine. Quel critère de la règle 3-2-1-1-0 n'est pas rempli ?", choix: ["Les trois copies", "La copie hors site", "Les deux supports", "La copie hors ligne ou immuable"], bonne: 3, explication: "La copie est bien hors site, mais un attaquant ayant compromis un compte du domaine peut la chiffrer ou l'effacer. Le cours pose la question : un administrateur du domaine malveillant pourrait-il effacer cette copie ? Ici, oui." },
      { q: "Que désigne le RTO, ou DMIA ?", choix: ["La quantité de données, exprimée en heures de travail, que l'on accepte de perdre", "La durée maximale entre le début de l'incident et le retour du service", "La durée de conservation des sauvegardes", "Le délai entre deux sauvegardes complètes"], bonne: 1, explication: "Le RTO (durée maximale d'interruption admissible) regarde vers l'avenir : combien de temps le service peut rester arrêté. La quantité de données perdue est le RPO ; la durée de conservation est la rétention." },
      { q: "Le serveur de fichiers est sauvegardé chaque jour à 22 h. Un incident survient à 21 h 59. Quelle perte maximale subit-on, si la sauvegarde de la veille a réussi ?", choix: ["Une minute", "Environ 30 minutes", "Presque 24 heures", "48 heures"], bonne: 2, explication: "La dernière sauvegarde date de la veille à 22 h : près de 24 heures de travail sont perdues. Le RPO annoncé correspond au pire cas. Si la sauvegarde de la veille avait elle aussi échoué sans être détectée, la perte doublerait." },
      { q: "La base du TMS fait 60 Go. Combien de temps dure sa copie depuis SRV-SAV01 sur le réseau local, avec environ 100 Mo/s utiles ?", choix: ["10 minutes", "1 minute", "1 heure", "6 secondes"], bonne: 0, explication: "60 000 Mo divisés par 100 Mo/s font 600 secondes, soit 10 minutes. Le RTO doit y ajouter la détection, la décision, la vérification de l'intégrité et les tests avec un utilisateur." },
      { q: "Le chef d'exploitation exige « zéro perte et un redémarrage immédiat ». Quelle est la bonne attitude ?", choix: ["Accepter et configurer une sauvegarde toutes les heures", "Refuser, car ce n'est techniquement pas possible", "Lui expliquer en détail le fonctionnement de la réplication synchrone entre deux sites distants", "Chiffrer deux ou trois options avec leur coût et laisser la direction arbitrer"], bonne: 3, explication: "Un RPO proche de zéro et un RTO de quelques minutes supposent réplication synchrone et second site, pour des dizaines de milliers d'euros. Le technicien chiffre les options ; l'arbitrage appartient à la direction." },
      { q: "Combien de points de restauration conserve un schéma GFS de 7 quotidiennes, 4 hebdomadaires et 12 mensuelles, en régime établi ?", choix: ["12", "28", "23", "84"], bonne: 2, explication: "7 + 4 + 12 = 23 points de restauration, pour une profondeur d'historique de 12 mois. C'est tout l'intérêt du GFS : une longue profondeur avec peu de jeux conservés." },
      { q: "Pourquoi une copie immuable conservée seulement 7 jours peut-elle être insuffisante face à un rançongiciel ?", choix: ["Parce que le verrouillage des objets expire automatiquement dès que le chiffrement commence", "Parce que l'attaquant reste souvent plusieurs semaines dans le réseau avant de chiffrer", "Parce que le stockage objet ne garde que 7 versions", "Parce que la loi impose 30 jours"], bonne: 1, explication: "Les attaquants restent souvent plusieurs jours ou semaines avant de déclencher le chiffrement : sept jours de sauvegardes peuvent ne contenir que des systèmes déjà compromis. Le cours recommande au moins un mois sur la copie immuable ou hors ligne." },
      { q: "Où conserver la phrase de passe qui protège les sauvegardes hors site ?", choix: ["Dans un fichier texte sur SRV-SAV01, pour la retrouver facilement", "Dans la politique de sauvegarde, pour qu'elle soit documentée", "Dans la mémoire du technicien qui a configuré l'outil", "Hors du système protégé, à deux endroits au moins, accessible à deux personnes"], bonne: 3, explication: "Sans la clé, la sauvegarde est illisible. Elle se conserve hors du système qu'elle protège (gestionnaire de mots de passe de l'équipe, enveloppe scellée au coffre), à au moins deux personnes. La politique indique où elle se trouve, jamais la clé elle-même." },
      { q: "Une ancienne cliente obtient l'effacement de ses données. Que faites-vous pour les sauvegardes ?", choix: ["Les laisser expirer et réappliquer le registre des effacements après restauration", "Supprimer ses données dans chaque sauvegarde existante", "Supprimer toutes les sauvegardes qui la contiennent", "Rien : le RGPD ne s'applique pas aux sauvegardes"], bonne: 0, explication: "Supprimer dans chaque sauvegarde est le plus souvent impossible et contraire à l'immuabilité. On laisse les sauvegardes expirer, on ne les utilise que pour restaurer et on tient un registre des effacements, réappliqué après toute restauration." }
    ]
  },
  tp: {
    titre: "Mesurer un temps de restauration et vérifier une copie sur maquette",
    duree: "2 h",
    objectif: "Constituer une copie de sauvegarde vérifiée par empreintes entre deux VM Debian 13, mesurer les débits sur le réseau local et sur une liaison Internet simulée, chronométrer une restauration, puis en déduire un RTO chiffré et une fiche de politique de sauvegarde.",
    materiel: [
      "VirtualBox 7 (ou Hyper-V) avec deux VM Debian 13 sans interface graphique, 1 Go de RAM chacune",
      "SRV-LNX01 (10.10.10.30/24) et SRV-SAV01 (10.10.10.50/24) reliées au réseau interne VirtualBox LAB",
      "Le compte adm.dupont, membre du groupe sudo, sur les deux VM ; le serveur SSH installé sur SRV-SAV01",
      "5 Go d'espace libre sur chaque disque virtuel",
      "Un tableur ou un éditeur de texte pour la fiche"
    ],
    etapes: [
      { titre: "Préparer les deux machines", html: `
<p>Configurez les adresses fixes des deux VM sur le réseau interne <code>LAB</code> comme dans les TP précédents, puis vérifiez la connexion SSH de SRV-LNX01 vers SRV-SAV01 (voir m03-c06). À la première connexion, contrôlez et acceptez l'empreinte de la clé d'hôte affichée.</p>
<pre><code class="lang-bash">ping -c 3 10.10.10.50
ssh adm.dupont@10.10.10.50 hostname</code></pre>
<p>Sur SRV-SAV01, créez le dossier qui recevra la copie :</p>
<pre><code class="lang-bash">sudo mkdir -p /srv/sauvegardes/essai
sudo chown adm.dupont: /srv/sauvegardes/essai</code></pre>` },
      { titre: "Créer des données de test et relever leurs empreintes", html: `
<p>Sur SRV-LNX01, créez dix fichiers de 100 Mo de données aléatoires, qui imitent des exports de base de données (des données aléatoires ne se compressent pas, ce qui rend la mesure honnête) :</p>
<pre><code class="lang-bash">sudo mkdir -p /srv/tournees/exports
for i in $(seq 1 10); do
  sudo dd if=/dev/urandom of=/srv/tournees/exports/export-$i.dump bs=1M count=100 status=none
done
du -sh /srv/tournees
sha256sum /srv/tournees/exports/*.dump &gt; /var/tmp/empreintes-origine.txt</code></pre>
<p>Le fichier d'empreintes servira de référence pour prouver, après restauration, que les données sont identiques à l'original.</p>` },
      { titre: "Fabriquer la copie et la transférer sur le réseau local", html: `
<p>Regroupez les données dans une archive, calculez son empreinte, puis chronométrez le transfert vers SRV-SAV01 :</p>
<pre><code class="lang-bash">sudo tar -cf /var/tmp/tournees.tar -C /srv tournees
cd /var/tmp
sha256sum tournees.tar &gt; tournees.tar.sha256
time scp tournees.tar tournees.tar.sha256 adm.dupont@10.10.10.50:/srv/sauvegardes/essai/</code></pre>
<p>Relevez la durée <code>real</code> et calculez le débit utile en Mo/s (taille de l'archive divisée par la durée). Sur un réseau interne VirtualBox, il est souvent supérieur à celui d'un vrai réseau à 1 Gbit/s : notez-le, mais retenez pour vos calculs les 100 Mo/s du cours.</p>` },
      { titre: "Vérifier la copie : le « 0 erreur »", html: `
<p>Sur SRV-SAV01, contrôlez que l'archive reçue est identique à celle qui est partie :</p>
<pre><code class="lang-bash">cd /srv/sauvegardes/essai
sha256sum -c tournees.tar.sha256</code></pre>
<p>La ligne doit se terminer par <code>OK</code> (le mot peut être traduit selon la langue du système). Modifiez ensuite volontairement un octet d'une copie de l'archive et relancez le contrôle sur cette copie, pour voir à quoi ressemble un échec :</p>
<pre><code class="lang-bash">cp tournees.tar abime.tar
printf 'X' | dd of=abime.tar bs=1 seek=1000 conv=notrunc status=none
sha256sum tournees.tar abime.tar</code></pre>
<p>Les deux empreintes diffèrent : une copie altérée d'un seul octet est détectée. Supprimez <code>abime.tar</code>.</p>` },
      { titre: "Simuler la liaison Internet de la copie hors site", html: `
<p>L'option <code>-l</code> de <code>scp</code> limite le débit, exprimé en kilobits par seconde. Simulez la liaison Internet de 200 Mbit/s du cours (200 000 kbit/s) et chronométrez le même transfert :</p>
<pre><code class="lang-bash">cd /var/tmp
time scp -l 200000 tournees.tar adm.dupont@10.10.10.50:/srv/sauvegardes/essai/tournees-lent.tar</code></pre>
<p>Comparez avec l'étape 3. Le résultat doit approcher 1 000 Mo / 25 Mo/s, soit 40 secondes, un peu plus en pratique. C'est cette durée, multipliée par le volume réel, qui pèse dans le scénario « sinistre ».</p>` },
      { titre: "Restaurer un fichier perdu et chronométrer", html: `
<p>Sur SRV-LNX01, simulez la perte d'un export, puis restaurez-le depuis la copie de SRV-SAV01 en notant l'heure de début et de fin :</p>
<pre><code class="lang-bash">date
sudo rm /srv/tournees/exports/export-3.dump
scp adm.dupont@10.10.10.50:/srv/sauvegardes/essai/tournees.tar /var/tmp/restauration.tar
sudo tar -xf /var/tmp/restauration.tar -C /srv tournees/exports/export-3.dump
sha256sum -c /var/tmp/empreintes-origine.txt
date</code></pre>
<p>Les dix lignes du contrôle doivent être correctes : la restauration n'est réussie que lorsque les données sont prouvées identiques. Notez la durée totale : elle comprend le rapatriement de toute l'archive pour un seul fichier, ce qui illustre l'intérêt des outils capables de restaurer un élément isolé (voir m12-c03).</p>` },
      { titre: "Extrapoler le RTO et rédiger la fiche", html: `
<p>À partir des débits du cours (100 Mo/s en local, 20 Mo/s par Internet), calculez pour la base du TMS (60 Go) et pour les partages de SRV-FIC01 (450 Go) la durée de transfert dans les deux scénarios. Ajoutez les durées non techniques : détection et décision, préparation de la machine, vérification avec un utilisateur. Comparez aux RTO du cours (TMS 4 h, fichiers 8 h).</p>
<p>Rédigez enfin une fiche d'une page reprenant les rubriques de la politique de sauvegarde pour la maquette : périmètre (<code>/srv/tournees</code>), objectifs, méthode, emplacements (où sont les copies 1, 2 et 3 ?), rétention GFS proposée et nombre de points conservés, sécurité (où serait rangée la clé de chiffrement, sans l'écrire), vérification (le contrôle par empreintes que vous venez de faire), rôles et révision. Signalez honnêtement les critères de la règle 3-2-1-1-0 que la maquette ne remplit pas.</p>` }
    ],
    verification: [
      "Le fichier empreintes-origine.txt contient dix empreintes et le contrôle sha256sum -c de l'archive sur SRV-SAV01 est correct",
      "L'archive volontairement altérée produit une empreinte différente",
      "Les durées des transferts local et limité à 200 Mbit/s sont relevées et les débits utiles calculés",
      "Le fichier export-3.dump est restauré et les dix empreintes d'origine sont vérifiées sans erreur",
      "Les durées de restauration du TMS et de SRV-FIC01 sont calculées pour les deux scénarios et comparées aux RTO",
      "La fiche de politique couvre les rubriques du cours et indique les critères 3-2-1-1-0 non remplis par la maquette"
    ],
    pourAllerPlusLoin: `
<p>Ajoutez une troisième VM jouant le rôle de la copie hors site et répétez le transfert limité. Puis rédigez, pour la direction, une note d'une demi-page qui compare le coût annuel d'une copie hors site de 6 To (sur la base de l'ordre de grandeur du cours, environ 8 € HT par To et par mois) et le coût d'une journée d'arrêt des 25 camions : c'est l'argument chiffré qui fait accepter un budget de sauvegarde.</p>`
  }
});

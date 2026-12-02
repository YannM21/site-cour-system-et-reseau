COURSE.registerExos({
  id: "m13-c06",
  exercices: [
    {
      titre: "Événement ou incident, et quelle gravité ?",
      niveau: 1,
      enonce: `
<p>Pour chacune des situations suivantes, dites s'il s'agit d'un simple événement de sécurité ou d'un incident, puis attribuez un niveau de gravité selon le tableau du cours (faible, moyen, élevé, critique) et la réaction attendue.</p>
<ol>
  <li>Le pare-feu journalise 800 tentatives de connexion échouées sur le VPN pendant la nuit, sur des noms de comptes qui n'existent pas.</li>
  <li>Lucas Petit signale un courriel d'hameçonnage imitant un transporteur ; il n'a pas cliqué, ses collègues l'ont reçu aussi.</li>
  <li>Julien Martin avoue avoir saisi son mot de passe sur une page « de la messagerie » ; les journaux ne montrent aucune connexion inhabituelle.</li>
  <li>La boîte de la comptabilité a envoyé dans la nuit des courriels de changement de RIB à douze clients ; une connexion depuis l'étranger apparaît dans les journaux.</li>
  <li>Plusieurs utilisateurs signalent des fichiers renommés avec une extension inconnue sur SRV-FIC01 et un fichier texte « LISEZ-MOI » dans chaque dossier.</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Événement</strong> (faible) : bruit de fond d'Internet, sur des comptes inexistants. On vérifie qu'aucune connexion n'a réussi et que la MFA est active ; on surveille l'évolution.</li>
  <li><strong>Incident faible</strong> (menace sans atteinte) : blocage de l'expéditeur sur la passerelle de messagerie, retrait du message des autres boîtes si possible, message de prévention, remerciement à Lucas Petit pour son signalement.</li>
  <li><strong>Incident moyen</strong> : le mot de passe est compromis. Réinitialisation, révocation des sessions, vérification des journaux de connexion et des règles de transfert de la boîte aux lettres, contrôle des méthodes MFA enregistrées.</li>
  <li><strong>Incident élevé</strong> : connexion d'un attaquant confirmée et usage frauduleux. Réponse à incident formelle avec le responsable informatique et la direction : confinement du compte, alerte des clients par téléphone, analyse des données exposées au regard du RGPD (les courriels contiennent des données personnelles), plainte.</li>
  <li><strong>Incident critique</strong> : signature d'un rançongiciel. Premiers gestes, cellule de crise, prestataire spécialisé, plainte, assureur et autorités.</li>
</ol>
<p>La qualification se fait vite mais par écrit : quoi, où, depuis quand, combien de machines, l'attaquant est-il encore actif, des données personnelles sont-elles concernées. Elle détermine qui prévenir et à quelle vitesse.</p>`
    },
    {
      titre: "Corriger la première heure d'un rançongiciel",
      niveau: 2,
      enonce: `
<p>Un lundi à 8 h 10, un technicien découvre des fichiers chiffrés sur SRV-FIC01 et une note de rançon sur PC-SIE-012. Voici ce qu'il a fait :</p>
<ol>
  <li>il a redémarré SRV-FIC01 « pour voir si ça repartait » ;</li>
  <li>il a supprimé la note de rançon des postes pour ne pas affoler les utilisateurs ;</li>
  <li>il a lancé une analyse antivirus complète sur PC-SIE-012, qui a supprimé deux fichiers ;</li>
  <li>il a prévenu la direction par courriel ;</li>
  <li>il a lancé la restauration de la sauvegarde de la nuit sur SRV-FIC01 ;</li>
  <li>il a écrit à l'adresse indiquée dans la note pour « connaître le prix ».</li>
</ol>
<p>Expliquez pourquoi chaque action est une erreur, puis réécrivez la première heure dans le bon ordre. Écrivez les commandes qui isolent PC-SIE-012, raccordé au port Fa0/12 de SW-SIE-01. Que doit-il se passer dans les 72 heures pour que l'assureur indemnise l'entreprise ?</p>`,
      correction: `
<ol>
  <li>Redémarrer détruit la mémoire vive, qui contient des preuves, et certains rançongiciels font davantage de dégâts au redémarrage.</li>
  <li>La note de rançon est une preuve (groupe, identifiant de la victime, moyen de contact) : on la photographie et on la conserve.</li>
  <li>« Nettoyer » avant toute analyse supprime l'échantillon du logiciel malveillant et des traces utiles pour comprendre le chemin d'attaque.</li>
  <li>La messagerie de l'entreprise est potentiellement lue par l'attaquant : on communique par téléphone ou par un canal de secours.</li>
  <li>Restaurer tout de suite, alors que l'attaquant est peut-être encore présent, expose la sauvegarde au même sort (cas réel de l'entreprise voisine dans le cours) ; la restauration vient après l'éradication.</li>
  <li>Contacter les attaquants ou payer relève d'une décision de la direction, avec un conseil spécialisé ; l'ANSSI, Cybermalveillance.gouv.fr et les forces de l'ordre recommandent de ne pas payer.</li>
</ol>
<p><strong>La bonne première heure</strong> : isoler les machines touchées <strong>en les laissant allumées</strong> (port du commutateur coupé, isolement par l'EDR, connexion réseau de SRV-FIC01 coupée) ; <strong>protéger les sauvegardes</strong> (déconnecter le dépôt, vérifier l'état des copies hors ligne) ; <strong>alerter</strong> par téléphone le responsable informatique et la direction, qui décident de l'isolement plus large et contactent le prestataire et l'assureur ; <strong>noter</strong> chaque constat et action dans une main courante horodatée ; <strong>préserver</strong> (photo de la note, liste des extensions, export des journaux centraux et du pare-feu).</p>
<pre><code class="lang-cisco">SW-SIE-01# configure terminal
SW-SIE-01(config)# interface FastEthernet0/12
SW-SIE-01(config-if)# description ISOLE incident 2026-11-23 PC-SIE-012
SW-SIE-01(config-if)# shutdown
SW-SIE-01(config-if)# end</code></pre>
<p>Couper le port empêche aussi un utilisateur de rebrancher le câble. <strong>Assurance</strong> : depuis 2023, le Code des assurances subordonne l'indemnisation des pertes liées à une cyberattaque au <strong>dépôt d'une plainte dans les 72 heures</strong> suivant la connaissance de l'attaque. Le contrat impose souvent en plus un appel préalable à la cellule d'assistance de l'assureur.</p>`
    },
    {
      titre: "Collecter des preuves et lire les événements",
      niveau: 2,
      enonce: `
<p>Après une alerte, vous devez préserver les journaux et rechercher des traces de compromission de comptes sur le domaine.</p>
<ol>
  <li>Écrivez les commandes qui exportent le journal Sécurité de SRV-FIC01 vers le support de preuves <code>E:&#92;Incident-2026-11&#92;</code> et calculent son empreinte, puis l'équivalent pour le journal système des sept derniers jours de SRV-LNX01 vers <code>/mnt/preuves/</code>.</li>
  <li>Quelles informations consignez-vous dans la main courante pour chaque élément collecté ? Comment appelle-t-on cet ensemble ?</li>
  <li>Voici un extrait d'événements relevés sur SRV-DC01 (exemple représentatif, résumé en tableau). Interprétez chaque ligne et dites lesquelles sont alarmantes.
<table>
  <thead><tr><th>Heure</th><th>ID</th><th>Détail</th></tr></thead>
  <tbody>
    <tr><td>02:11 à 02:40</td><td>4625</td><td>Un échec sur chacun de 48 comptes différents, depuis 10.10.20.117</td></tr>
    <tr><td>02:43</td><td>4624</td><td>Type 10, compte <code>s.bernard</code>, source 10.10.20.117</td></tr>
    <tr><td>02:51</td><td>4720</td><td>Compte <code>svc-maj</code> créé par <code>adm.dupont</code></td></tr>
    <tr><td>02:52</td><td>4728</td><td><code>svc-maj</code> ajouté au groupe Admins du domaine</td></tr>
    <tr><td>03:05</td><td>7045 (Système)</td><td>Service « UpdateHelper » installé</td></tr>
    <tr><td>03:20</td><td>1102</td><td>Journal d'audit effacé</td></tr>
  </tbody>
</table></li>
  <li>Écrivez la commande qui liste, pour les dernières 24 heures, les comptes visés par des échecs d'ouverture de session, regroupés et triés. Quelle précaution prendre avant de réutiliser l'index de propriété de cette commande pour un autre identifiant d'événement ?</li>
</ol>`,
      correction: `
<ol>
  <li>
<pre><code class="lang-powershell">wevtutil epl Security E:&#92;Incident-2026-11&#92;SRV-FIC01-Security.evtx
Get-FileHash -Path E:&#92;Incident-2026-11&#92;SRV-FIC01-Security.evtx -Algorithm SHA256</code></pre>
<pre><code class="lang-bash">sudo journalctl --since "7 days ago" -o short-iso | sudo tee /mnt/preuves/SRV-LNX01-journal.txt &gt; /dev/null
sha256sum /mnt/preuves/SRV-LNX01-journal.txt | sudo tee -a /mnt/preuves/empreintes.txt</code></pre></li>
  <li>Pour chaque élément : son empreinte SHA-256 calculée au moment de la collecte, qui l'a collecté, quand, comment (commande), et où il est stocké (support dédié, hors du réseau compromis). C'est la <strong>chaîne de traçabilité</strong> (<em>chain of custody</em>) : on pourra prouver plus tard que l'élément n'a pas été modifié.</li>
  <li>
    <ul>
      <li>4625 en série : un échec sur 48 comptes depuis le même poste, c'est une <strong>pulvérisation</strong> menée depuis PC-SIE-012 (10.10.20.117 est son adresse habituelle), probablement compromis.</li>
      <li>4624 type 10 : ouverture de session <strong>bureau à distance</strong> réussie de <code>s.bernard</code>, salariée de l'agence de Grenoble, depuis un poste du siège à 2 h 43 : le mot de passe a sans doute cédé à la pulvérisation. Alarmant.</li>
      <li>4720 et 4728 : création d'un compte puis ajout aux <strong>Admins du domaine</strong>, avec le compte <code>adm.dupont</code> à 2 h 51 : ce compte est vraisemblablement compromis (persistance et élévation de privilèges). Très alarmant.</li>
      <li>7045 : service installé, outil d'administration à distance ou logiciel malveillant probable.</li>
      <li>1102 : effacement du journal d'audit, <strong>toujours suspect</strong> : tentative d'effacer les traces. Les journaux centralisés deviennent la source principale.</li>
    </ul>
  Ensemble, ces lignes décrivent un incident critique en cours : on passe en réponse à incident formelle, avec un prestataire spécialisé.</li>
  <li>
<pre><code class="lang-powershell">Get-WinEvent -FilterHashtable @{ LogName = 'Security'; Id = 4625; StartTime = (Get-Date).AddHours(-24) } |
    ForEach-Object { $_.Properties[5].Value } | Group-Object | Sort-Object Count -Descending | Select-Object -First 10 Count, Name</code></pre>
  L'index 5 contient le nom du compte visé <strong>pour l'événement 4625</strong> ; la position diffère d'un identifiant à l'autre : on la vérifie avec <code>$_.Properties</code> sur un événement réel avant de bâtir un script. Ces événements n'existent que si la stratégie d'audit les active.</li>
</ol>`
    },
    {
      titre: "RGPD : registre, CNIL ou personnes concernées ?",
      niveau: 2,
      enonce: `
<p>Pour chaque situation survenue à Transports Durand, dites si c'est une violation de données personnelles et ce qu'elle impose : inscription au registre seulement, notification à la CNIL sous 72 heures, information des personnes concernées.</p>
<ol>
  <li>Le portable de Lucas Petit, chiffré par BitLocker (clé de récupération sauvegardée dans l'AD, non compromise), est volé dans un train.</li>
  <li>Un courriel contenant la liste des salaires de l'Exploitation est envoyé par erreur à un client.</li>
  <li>Le rançongiciel de l'exercice 2 a chiffré les dossiers des salariés ; l'analyse montre que ces dossiers (avec RIB et numéros de sécurité sociale) ont été copiés avant le chiffrement.</li>
  <li>SRV-FIC01 tombe en panne matérielle pendant une journée ; aucune donnée n'est perdue.</li>
  <li>Les données de géolocalisation des camions, hébergées chez un prestataire, ont été exposées sur Internet pendant deux semaines ; le prestataire vous prévient.</li>
</ol>
<p>Le rançongiciel a été constaté le lundi 23 novembre 2026 à 8 h 10, et l'exfiltration des dossiers établie avec une certitude raisonnable le mardi 24 à 15 h. Quelle est l'échéance de la notification à la CNIL ? Que faire si l'enquête n'est pas terminée ? Qui décide de la notification, et quel est le rôle du technicien ?</p>`,
      correction: `
<ol>
  <li>Violation (perte d'un support contenant des données personnelles), mais disque chiffré et clé non compromise : en principe <strong>pas de risque</strong> pour les personnes, <strong>registre seulement</strong>.</li>
  <li>Violation (divulgation non autorisée). Risque pour les personnes : <strong>notification à la CNIL</strong> sous 72 heures ; l'information des salariés se discute selon le risque (demande de suppression au destinataire, sensibilité des données). Registre dans tous les cas.</li>
  <li>Violation (atteinte à la disponibilité et à la confidentialité). Données bancaires et numéros de sécurité sociale exposés : <strong>risque élevé</strong>. <strong>Notification à la CNIL</strong> et <strong>information des salariés</strong> dans les meilleurs délais (vigilance face aux tentatives d'escroquerie). Registre.</li>
  <li>Indisponibilité temporaire d'origine accidentelle, sans perte ni accès non autorisé : on la traite comme un incident d'exploitation. Si l'on estime qu'il y a eu atteinte temporaire à la disponibilité de données personnelles, on l'inscrit au registre ; aucune notification, faute de risque pour les personnes.</li>
  <li>Violation subie par un <strong>sous-traitant</strong>, qui devait vous prévenir dans les meilleurs délais. Transports Durand, responsable de traitement, évalue le risque : la géolocalisation des véhicules renseigne sur les déplacements des chauffeurs, donc <strong>notification à la CNIL</strong> probable, information des chauffeurs selon le risque. Registre.</li>
</ol>
<p><strong>Échéance</strong> : le délai court à partir de la certitude raisonnable qu'une violation a eu lieu, ici le mardi 24 novembre à 15 h : notification au plus tard le <strong>vendredi 27 novembre à 15 h</strong>. Si l'enquête n'est pas terminée, on fait une <strong>notification initiale</strong> avec les informations disponibles, complétée ensuite ; après 72 heures, la notification doit être accompagnée des motifs du retard.</p>
<p><strong>Décision</strong> : la direction, conseillée par le DPO s'il existe. Le technicien signale immédiatement toute situation qui pourrait constituer une violation, avec les faits établis, puis aide à qualifier (quelles données, combien de personnes, chiffrées ou non, consultées ou seulement exposées). Il ne décide jamais seul qu'une violation n'est « pas grave ».</p>`
    },
    {
      titre: "NIS 2, guide d'hygiène et charte : préparer l'entreprise",
      niveau: 3,
      enonce: `
<p>Un client important de Transports Durand, distributeur d'énergie soumis à NIS 2, envoie un questionnaire de sécurité à tous ses transporteurs. Le directeur vous demande : « Sommes-nous soumis à NIS 2 ? Que devons-nous répondre ? »</p>
<ol>
  <li>Analysez l'applicabilité de NIS 2 à Transports Durand (taille, secteur, catégorie possible). Quelle prudence s'impose fin 2026 ?</li>
  <li>Si l'entreprise était une entité importante, quel calendrier de déclaration d'un incident important s'appliquerait, et à quelle autorité ? Quels délais s'ajouteraient si des données personnelles étaient touchées ?</li>
  <li>Pourquoi l'entreprise est-elle de toute façon concernée par ce questionnaire ? Quel outil proposez-vous pour y répondre rapidement, et comment l'utiliser ?</li>
  <li>Le questionnaire demande si « l'usage du système d'information et les contrôles de l'employeur sont encadrés ». La charte actuelle date de 2012 et n'a jamais été annexée au règlement intérieur. Que proposez-vous, et qui intervient ?</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Taille</strong> : avec 50 salariés, l'entreprise atteint tout juste le seuil de la moyenne entreprise. <strong>Secteur</strong> : dans le transport routier, l'annexe I ne vise que les autorités routières chargées de la gestion du trafic et les exploitants de systèmes de transport intelligents, pas les transporteurs de marchandises en tant que tels. Une activité de messagerie ou de livraison de colis pourrait relever des services postaux et d'expédition de l'annexe II, ce qui ferait de l'entreprise une <strong>entité importante</strong>. <strong>Prudence</strong> : la loi française de transposition n'était pas promulguée fin 2026 et ses décrets restaient à publier ; on pose la question au conseil juridique, avec l'outil d'auto-évaluation de l'ANSSI, sans affirmer d'obligation.</li>
  <li>Déclaration à l'<strong>ANSSI</strong> : alerte précoce sous <strong>24 heures</strong>, notification avec une première évaluation sous <strong>72 heures</strong>, rapport final sous <strong>un mois</strong>. Si des données personnelles sont touchées, la notification à la <strong>CNIL</strong> sous 72 heures (RGPD) s'ajoute : un même incident peut entraîner les deux.</li>
  <li>Le client, soumis à NIS 2, doit sécuriser sa <strong>chaîne d'approvisionnement</strong> et impose donc des exigences à ses transporteurs : l'entreprise est concernée <strong>indirectement</strong>. Outil : le <strong>guide d'hygiène informatique de l'ANSSI</strong> (42 mesures). On note pour chaque mesure « appliquée », « partielle » ou « non appliquée » avec une justification : en une journée, on obtient un état des lieux compréhensible par la direction, qui sert à la fois de réponse argumentée au questionnaire et de plan d'actions priorisé (par exemple : MFA du VPN, comptes d'administration dédiés, sauvegarde hors ligne, procédure de gestion des incidents).</li>
  <li>Réviser la charte : périmètre, règles de sécurité, usage personnel toléré et identification des éléments personnels, obligation de signaler les incidents, <strong>contrôles mis en œuvre</strong> (journalisation, filtrage, éventuelle inspection TLS) avec leurs finalités et durées de conservation, règles d'arrivée et de départ, sanctions ; la compléter par une charte de l'administrateur. Pour qu'elle soit opposable, elle est annexée au <strong>règlement intérieur</strong> (obligatoire à partir de 50 salariés), ce qui suppose sa procédure d'adoption (consultation du CSE, communication à l'inspection du travail). Ces formalités relèvent de la <strong>direction et des RH</strong>, avec un conseil juridique ; le technicien rédige le contenu technique. Elle est ensuite remise et expliquée à chaque arrivant.</li>
</ol>`
    },
    {
      titre: "Éradiquer, assainir l'annuaire et tirer les leçons",
      niveau: 3,
      enonce: `
<p>L'analyse de l'incident de l'exercice 3 par le prestataire conclut : entrée par le VPN avec le mot de passe de <code>l.petit</code> (pas de MFA), pulvérisation interne depuis PC-SIE-012, vol de l'empreinte de <code>adm.dupont</code> qui s'était connecté sur ce poste la semaine précédente, création du compte <code>svc-maj</code> dans les Admins du domaine, exfiltration de 30 Go, chiffrement.</p>
<ol>
  <li>Listez les actions d'éradication. Pourquoi corriger seulement le point d'entrée (activer la MFA sur le VPN) serait-il insuffisant ?</li>
  <li>Pourquoi faut-il réinitialiser le mot de passe du compte <code>krbtgt</code>, et pourquoi deux fois ? Quel délai respecter entre les deux réinitialisations en exploitation normale, et que change une compromission active ?</li>
  <li>Dans quel ordre remettre en service ?</li>
  <li>Proposez le plan du retour d'expérience et cinq actions, reliées aux chapitres du module, qui auraient cassé la chaîne.</li>
</ol>`,
      correction: `
<ol>
  <li>Éradication : supprimer <code>svc-maj</code> et toute autre persistance (services comme « UpdateHelper », tâches planifiées, portes dérobées, règles de transfert de messagerie, accès VPN ajoutés) ; réinitialiser les mots de passe de <strong>tous</strong> les comptes d'administration et de service, de <code>l.petit</code>, <code>s.bernard</code> et des comptes visés avec succès ; réinitialiser <code>krbtgt</code> ; reconstruire PC-SIE-012 ; corriger le point d'entrée (MFA sur le VPN). Corriger seulement l'entrée laisserait à l'attaquant les identifiants dérobés et ses accès persistants : l'éradication suppose d'avoir compris tout le chemin d'attaque.</li>
  <li>Avec les droits d'administrateur du domaine, l'attaquant a pu dérober l'empreinte de <code>krbtgt</code>, avec laquelle le KDC chiffre tous les tickets : il peut fabriquer des <strong>tickets d'or</strong> valides pour n'importe quel compte, même après le changement des mots de passe des utilisateurs. L'AD conserve le mot de passe précédent pour accepter les tickets en cours : seule une <strong>seconde réinitialisation</strong> invalide l'ancienne clé. En exploitation normale, on attend au moins la durée de vie maximale d'un ticket (10 heures par défaut) et la réplication complète vers tous les contrôleurs de domaine entre les deux (Microsoft fournit un script qui le contrôle). En compromission active, on enchaîne plus vite, au prix d'erreurs d'authentification temporaires, sur décision et sous pilotage du prestataire. Les RODC ont leur propre compte krbtgt.</li>
  <li>Reconstruction des systèmes dans un environnement sain (contrôleurs de domaine assainis en premier, puis serveurs, puis postes), restauration des données depuis une sauvegarde <strong>antérieure à la compromission</strong> (trois semaines avant le chiffrement, d'après la chronologie), reconnexion progressive en surveillant de près (m12-c04).</li>
  <li>Retour d'expérience quelques semaines après, sans chercher de coupable : chronologie, cause racine, ce qui a fonctionné, ce qui a manqué, plan d'actions avec responsables et échéances. Actions :
    <ul>
      <li>MFA sur le VPN et tous les accès depuis Internet (m13-c05, m13-c04) ;</li>
      <li>modèle de niveaux : un compte d'administration du domaine ne s'ouvre jamais sur un poste, restrictions par GPO, Protected Users (m13-c05) ;</li>
      <li>pare-feu local des postes bloquant SMB et RDP entrants, filtrage inter-VLAN (m13-c03) ;</li>
      <li>liste de mots de passe interdits et détection des échecs répartis contre la pulvérisation (m13-c05), journaux centralisés avec alertes sur 4720, 4728 et 1102 ;</li>
      <li>filtrage sortant et supervision des volumes contre l'exfiltration (m13-c03), sauvegarde hors ligne testée (m12).</li>
    </ul>
  </li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Mille échecs de connexion par nuit sur le VPN, sur des comptes inexistants : comment les qualifier ?", choix: ["Un incident critique qui impose une cellule de crise", "Des événements de sécurité, à surveiller", "Une violation de données personnelles à notifier à la CNIL", "Un incident élevé qui impose de couper le VPN"], bonne: 1, explication: "Un événement est un fait observable ; il devient incident quand il porte atteinte ou menace de porter atteinte au système. Des échecs sur des comptes inexistants relèvent du bruit de fond, à surveiller." },
      { q: "Quelle est la première action face à un poste dont les fichiers viennent d'être chiffrés ?", choix: ["L'éteindre immédiatement pour arrêter le chiffrement", "Lancer une analyse antivirus complète", "L'isoler du réseau en le laissant allumé", "Restaurer la sauvegarde de la veille"], bonne: 2, explication: "On isole sans éteindre : la mémoire vive contient des preuves et certains rançongiciels font davantage de dégâts au redémarrage. L'antivirus détruirait des traces et la restauration immédiate risque d'être chiffrée à son tour." },
      { q: "Pourquoi couper le port du commutateur plutôt que demander à l'utilisateur de débrancher son câble ?", choix: ["Parce que le port coupé empêche aussi de rebrancher le câble", "Parce que débrancher le câble éteint automatiquement le poste", "Parce que la commande shutdown efface la mémoire du poste", "Parce que le commutateur chiffre alors le trafic du poste"], bonne: 0, explication: "Couper le port (shutdown, avec une description qui documente l'isolement) garantit l'isolement même si quelqu'un rebranche le câble, sans toucher au poste, qui reste allumé." },
      { q: "Que doit faire l'entreprise pour être indemnisée par son assureur après une cyberattaque ?", choix: ["Payer la rançon dans les 72 heures", "Notifier la CNIL dans les 24 heures", "Déclarer l'incident à l'ANSSI sous un mois", "Déposer plainte dans les 72 heures"], bonne: 3, explication: "Depuis 2023, le Code des assurances subordonne l'indemnisation au dépôt d'une plainte dans les 72 heures suivant la connaissance de l'attaque. Le paiement de la rançon est déconseillé." },
      { q: "Pourquoi calcule-t-on l'empreinte SHA-256 d'un journal exporté comme preuve ?", choix: ["Pour chiffrer le journal avant son transport vers le prestataire de réponse à incident", "Pour réduire la taille du fichier", "Pour pouvoir prouver plus tard qu'il n'a pas été modifié", "Pour retrouver le nom de l'attaquant"], bonne: 2, explication: "L'empreinte, notée dans la main courante au moment de la collecte, permet de démontrer l'intégrité de l'élément ; avec qui, quand, comment et où, elle forme la chaîne de traçabilité." },
      { q: "Quel identifiant d'événement Windows signale l'effacement du journal d'audit ?", choix: ["4624", "4720", "7045", "1102"], bonne: 3, explication: "L'événement 1102 indique que le journal d'audit a été effacé : c'est toujours suspect. 4624 est une ouverture de session réussie, 4720 une création de compte, 7045 l'installation d'un service." },
      { q: "Un échec d'ouverture de session sur chacun de 48 comptes depuis le même poste, en une demi-heure : que révèle cette série de 4625 ?", choix: ["Une pulvérisation de mots de passe depuis ce poste", "Une panne du contrôleur de domaine qui rejette toutes les authentifications Kerberos", "Un utilisateur qui a oublié son mot de passe et l'a ressaisi sur tous les postes du siège", "Une réplication Active Directory en cours"], bonne: 0, explication: "Un échec par compte sur de nombreux comptes, c'est la signature d'une pulvérisation ; le poste source est probablement compromis. Un oubli de mot de passe donnerait plusieurs échecs sur un seul compte." },
      { q: "Pourquoi réinitialiser deux fois le mot de passe du compte krbtgt après une compromission du domaine ?", choix: ["Parce que la première réinitialisation n'est jamais répliquée vers les autres contrôleurs de domaine", "Parce que l'AD conserve l'ancien mot de passe pour les tickets en cours", "Parce que Windows impose deux saisies identiques", "Pour réinitialiser aussi les comptes d'ordinateur"], bonne: 1, explication: "L'AD accepte encore les tickets chiffrés avec le mot de passe précédent ; seule une seconde réinitialisation invalide la clé dérobée et donc les tickets d'or forgés avec elle." },
      { q: "Un portable chiffré par BitLocker, dont la clé n'est pas compromise, est volé. Quelle obligation RGPD s'applique ?", choix: ["Notification à la CNIL sous 72 heures", "Information individuelle de chaque client", "Inscription au registre interne des violations", "Aucune, puisque les données chiffrées ne sont pas des données personnelles au sens du RGPD"], bonne: 2, explication: "Toute violation s'inscrit au registre interne (article 33.5). Le chiffrement supprime en principe le risque pour les personnes : la notification à la CNIL n'est alors pas requise." },
      { q: "Une exfiltration de données de salariés est établie le mardi à 15 h. Jusqu'à quand notifier la CNIL ?", choix: ["Le vendredi à 15 h", "Le mardi suivant, fin de l'enquête", "Le mercredi à 15 h", "Dans le mois qui suit"], bonne: 0, explication: "Le délai de 72 heures court à partir de la certitude raisonnable qu'une violation a eu lieu, pas de la fin de l'enquête. Une notification initiale incomplète, complétée ensuite, est possible." },
      { q: "Quel calendrier de déclaration NIS 2 prévoit-il pour un incident important ?", choix: ["Notification unique à la CNIL sous 72 heures", "Rapport annuel des incidents à l'ANSSI", "Déclaration à la police dans les 48 heures", "Alerte sous 24 h, notification sous 72 h, rapport final sous un mois"], bonne: 3, explication: "NIS 2 impose à l'autorité nationale (l'ANSSI en France) une alerte précoce sous 24 heures, une notification sous 72 heures et un rapport final sous un mois, en plus des obligations du RGPD." },
      { q: "Transports Durand, transporteur de marchandises de 50 salariés, est-il soumis à NIS 2 ?", choix: ["Oui, comme toutes les entreprises de transport routier de marchandises, quelle que soit leur activité exacte", "Non, car il faut au moins 250 salariés", "Cela dépend de l'activité exacte et du texte français définitif", "Oui, en tant qu'entité essentielle"], bonne: 2, explication: "L'annexe I vise les autorités routières et les exploitants de systèmes de transport intelligents, pas les transporteurs de marchandises ; une activité de messagerie pourrait relever de l'annexe II. La loi de transposition n'était pas promulguée fin 2026 : la question relève du conseil juridique." },
      { q: "Pour qu'une charte informatique soit opposable aux salariés, que fait-on généralement ?", choix: ["On la publie sur l'intranet", "On l'annexe au règlement intérieur, selon sa procédure d'adoption", "On la fait valider et enregistrer par la CNIL, qui lui donne sa valeur juridique auprès des salariés", "On l'envoie aux salariés par courriel"], bonne: 1, explication: "La charte est généralement annexée au règlement intérieur, ce qui implique la consultation du CSE et la communication à l'inspection du travail ; elle est ensuite remise et expliquée à chaque arrivant." }
    ]
  },
  tp: {
    titre: "Exercice de crise et collecte de preuves dans le laboratoire",
    duree: "2 h 30",
    objectif: "Rédiger une fiche réflexe, produire puis rechercher des traces d'attaque par force brute dans le laboratoire, collecter des journaux avec leur empreinte et leur chaîne de traçabilité, isoler un poste dans Packet Tracer et qualifier l'incident au regard du RGPD.",
    materiel: [
      "La VM Windows 11 d'évaluation PC-SIE-012 et, si disponible, SRV-DC01 (module m10), sur le réseau interne LAB",
      "La VM SRV-LNX01 (Debian 13) et une seconde VM Debian du laboratoire, sur LAB",
      "Un disque virtuel supplémentaire de 2 Go attaché à SRV-LNX01, servant de support de preuves, et un dossier E:\\Incident-2026-11 sur PC-SIE-012 (ou un second disque virtuel)",
      "Cisco Packet Tracer 8.2 ou plus récent",
      "Une feuille de papier ou un tableur pour la main courante"
    ],
    etapes: [
      { titre: "Rédiger la fiche réflexe et l'annuaire de crise", html: `
<p>Rédigez sur une page la fiche réflexe « rançongiciel » de Transports Durand : les six bons réflexes et les six erreurs à ne pas commettre du cours, la personne habilitée à décider de couper Internet, l'agence et le VPN, et l'annuaire de crise (direction, prestataire de réponse à incident, assureur avec numéro de contrat, DPO, opérateur, CSIRT régional, 17Cyber), avec des noms et numéros fictifs. Imprimez-la : elle doit rester utilisable le jour où le système d'information est indisponible.</p>` },
      { titre: "Ouvrir la main courante", html: `
<p>Créez la main courante avec les colonnes : heure, auteur, constat ou décision ou action, machine, élément collecté, empreinte, emplacement. Toutes les étapes suivantes y sont consignées. Le scénario : à 9 h, un utilisateur signale des messages d'échec de connexion inhabituels sur PC-SIE-012 et SRV-LNX01. Le laboratoire étant isolé, c'est vous qui allez produire ces traces, sur vos propres machines.</p>` },
      { titre: "Produire et rechercher des échecs de connexion sous Windows", html: `
<p>Sur PC-SIE-012, verrouillez la session et saisissez cinq fois un mauvais mot de passe, puis ouvrez la session normalement. Dans PowerShell en administrateur :</p>
<pre><code class="lang-powershell">Get-WinEvent -FilterHashtable @{ LogName = 'Security'; Id = 4625; StartTime = (Get-Date).AddHours(-1) } | Select-Object -First 1 | ForEach-Object { $_.Properties | Select-Object -First 8 }
Get-WinEvent -FilterHashtable @{ LogName = 'Security'; Id = 4625; StartTime = (Get-Date).AddHours(-24) } |
    ForEach-Object { $_.Properties[5].Value } | Group-Object | Sort-Object Count -Descending | Select-Object -First 10 Count, Name
Get-WinEvent -FilterHashtable @{ LogName = 'Security'; Id = 4624; StartTime = (Get-Date).AddHours(-1) } | Select-Object -First 5 TimeCreated, Id</code></pre>
<p>La première commande affiche les premières propriétés d'un événement 4625 réel : vérifiez que l'index 5 contient bien le nom du compte visé avant de vous fier à la deuxième. Si aucun événement n'apparaît, la stratégie d'audit des ouvertures de session n'est pas active : consultez-la avec <code>auditpol /get /category:*</code> et notez-le comme constat.</p>` },
      { titre: "Produire et rechercher des échecs SSH sous Linux", html: `
<p>Depuis la seconde VM Debian, tentez trois connexions SSH vers SRV-LNX01 avec un mot de passe erroné (si le pare-feu de SRV-LNX01 n'autorise SSH que depuis 10.10.99.0/24, les tentatives seront refusées par nftables : notez-le, c'est aussi une trace). Sur SRV-LNX01 :</p>
<pre><code class="lang-bash">journalctl -u ssh --since "1 hour ago"
sudo journalctl -k --since "1 hour ago" | grep nft-refus
last -n 10</code></pre>
<p>Relevez l'adresse source, le compte visé et l'heure de chaque tentative.</p>` },
      { titre: "Collecter les preuves avec leur empreinte", html: `
<p>Sur PC-SIE-012 :</p>
<pre><code class="lang-powershell">New-Item -ItemType Directory -Path "E:&#92;Incident-2026-11" -Force
wevtutil epl Security E:&#92;Incident-2026-11&#92;PC-SIE-012-Security.evtx
Get-FileHash -Path E:&#92;Incident-2026-11&#92;PC-SIE-012-Security.evtx -Algorithm SHA256</code></pre>
<p>Sur SRV-LNX01, préparez le second disque comme support de preuves (partitionnement et montage vus en m03-c05), monté sur <code>/mnt/preuves</code>, puis :</p>
<pre><code class="lang-bash">sudo journalctl --since "7 days ago" -o short-iso | sudo tee /mnt/preuves/SRV-LNX01-journal.txt &gt; /dev/null
sha256sum /mnt/preuves/SRV-LNX01-journal.txt | sudo tee -a /mnt/preuves/empreintes.txt</code></pre>
<p>Reportez chaque empreinte dans la main courante, avec l'auteur, l'heure, la commande et l'emplacement. Recalculez une empreinte une heure plus tard : elle doit être identique. Ouvrez ensuite l'export <code>.evtx</code> dans l'Observateur d'événements (« Ouvrir le journal enregistré ») et retrouvez vos événements 4625.</p>` },
      { titre: "Isoler le poste dans Packet Tracer", html: `
<p>Dans Packet Tracer, reliez un PC nommé PC-SIE-012 au port Fa0/12 d'un commutateur 2960 nommé SW-SIE-01, et un second PC sur Fa0/13, dans le même réseau. Vérifiez que les deux PC se répondent, puis isolez PC-SIE-012 :</p>
<pre><code class="lang-cisco">SW-SIE-01# configure terminal
SW-SIE-01(config)# interface FastEthernet0/12
SW-SIE-01(config-if)# description ISOLE incident 2026-11-23 PC-SIE-012
SW-SIE-01(config-if)# shutdown
SW-SIE-01(config-if)# end
SW-SIE-01# show interfaces status</code></pre>
<p>Constatez que le port est désactivé (<em>disabled</em>), que le PC reste allumé mais ne joint plus rien, et que la description documente l'isolement.</p>` },
      { titre: "Qualifier l'incident et préparer les notifications", html: `
<p>On ajoute au scénario : l'analyse montre qu'un compte visé a finalement réussi à se connecter et que le dossier des fiches de paie de SRV-FIC01 a été consulté depuis PC-SIE-012. Rédigez : le niveau de gravité et sa justification ; la liste des personnes et organismes à alerter, dans l'ordre ; l'analyse RGPD (violation ou non, registre, notification à la CNIL avec l'échéance calculée à partir de l'heure de votre constat, information des salariés) ; l'échéance de la plainte pour l'assureur. Indiquez ce qui relève de votre décision et ce qui relève de la direction.</p>` },
      { titre: "Mener le retour d'expérience", html: `
<p>Rédigez le retour d'expérience de l'exercice : chronologie reconstituée à partir de la main courante, ce qui a fonctionné, ce qui a manqué (audit désactivé, journaux non centralisés, informations absentes de la fiche réflexe), et cinq actions avec responsable et échéance. Rejouez enfin la fiche réflexe à voix haute avec un binôme, chronomètre en main, en partant de l'appel de l'utilisateur.</p>` }
    ],
    verification: [
      "La fiche réflexe imprimée contient les gestes, la personne habilitée à décider des coupures et l'annuaire de crise",
      "Les événements 4625 produits sont retrouvés et regroupés par compte, après vérification de l'index de propriété",
      "Les tentatives SSH (ou leurs refus par nftables) sont retrouvées avec adresse source et heure",
      "Les exports de journaux sont accompagnés de leur empreinte SHA-256, identique lors d'un second calcul, et consignés dans la main courante",
      "Le port Fa0/12 est désactivé avec une description d'isolement et le PC ne joint plus le réseau",
      "La qualification RGPD indique registre, notification à la CNIL avec une échéance exacte de 72 heures et le responsable de la décision"
    ],
    pourAllerPlusLoin: `
<p>Téléchargez le guide d'hygiène informatique de l'ANSSI et évaluez le laboratoire sur les mesures du thème « superviser, auditer, réagir » (appliquée, partielle, non appliquée, avec justification). Organisez ensuite avec deux collègues un exercice sur table d'une heure : l'un joue la direction, l'autre l'assureur et le prestataire, vous le technicien de garde ; les « injections » (note de rançon, appel d'un client qui a reçu un faux RIB, question d'un journaliste) sont tirées au sort toutes les dix minutes.</p>`
  }
});

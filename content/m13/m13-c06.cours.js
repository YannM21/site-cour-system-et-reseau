COURSE.registerChapter({
  id: "m13-c06",
  objectifs: [
    "Décrire les phases de la réponse à incident, de la préparation au retour d'expérience",
    "Appliquer les premiers gestes face à un rançongiciel en préservant les preuves",
    "Rechercher dans les journaux Windows et Linux les traces d'une compromission de compte",
    "Déterminer, selon le RGPD, si une violation de données doit être notifiée à la CNIL sous 72 heures et aux personnes concernées",
    "Situer une entreprise par rapport à la directive NIS 2 et identifier les acteurs à alerter (Cybermalveillance.gouv.fr, plainte, assureur)",
    "Expliquer le rôle du guide d'hygiène de l'ANSSI et d'une charte informatique dans l'organisation de la sécurité"
  ],
  prerequis: [
    "Chapitre m02-c03 : observateur d'événements et identifiants d'événements",
    "Chapitre m12-c04 : restauration, PRA et PCA",
    "Chapitre m13-c01 : panorama des menaces et acteurs publics français",
    "Chapitre m13-c05 : comptes à privilèges et modèle de niveaux"
  ],
  cours: `
<h2>Introduction : quand la prévention ne suffit plus</h2>
<p>Les chapitres précédents ont accumulé les protections : durcissement, pare-feu, chiffrement, MFA. Aucune n'est parfaite. Une organisation mature ne se demande pas <em>si</em> elle subira un incident de sécurité, mais <em>comment</em> elle y réagira. Or les premières heures décident souvent de l'issue : un technicien qui redémarre le serveur chiffré, efface les journaux en « nettoyant » ou restaure aussitôt une sauvegarde contaminée peut transformer un incident grave en catastrophe, et détruire les preuves qui auraient permis de comprendre l'attaque.</p>
<p>Ce chapitre présente la démarche de réponse à incident, les gestes à appliquer face à un rançongiciel, la conservation des preuves, puis le cadre réglementaire qui s'impose à l'entreprise : notification à la CNIL au titre du RGPD, directive NIS 2, dépôt de plainte. Il termine par deux outils d'organisation : le guide d'hygiène informatique de l'ANSSI et la charte informatique. La restauration elle-même, après un rançongiciel, a été traitée en m12-c04 ; les acteurs publics (ANSSI, CERT-FR, Cybermalveillance.gouv.fr, CNIL) ont été présentés en m13-c01.</p>

<h2>1. Qu'est-ce qu'un incident de sécurité ?</h2>
<p>Un <strong>événement</strong> de sécurité est un fait observable : un échec de connexion, une alerte de l'antivirus, un courriel suspect signalé. Un <strong>incident</strong> est un événement, ou une suite d'événements, qui porte atteinte ou menace de porter atteinte à la disponibilité, l'intégrité ou la confidentialité du système d'information (voir m13-c01). Mille échecs de connexion par jour sur le VPN sont des événements ; une connexion réussie au compte de la comptable depuis un pays où elle ne se trouve pas est un incident.</p>
<p>Le travail de qualification consiste à trier, puis à évaluer la <strong>gravité</strong> : quels systèmes, quelles données, combien d'utilisateurs, l'attaquant est-il encore actif, des données personnelles sont-elles concernées ? Cette évaluation détermine qui prévenir et à quelle vitesse.</p>
<table>
  <thead><tr><th>Niveau</th><th>Exemple chez Transports Durand</th><th>Réaction</th></tr></thead>
  <tbody>
    <tr><td>Faible</td><td>Courriel d'hameçonnage signalé, personne n'a cliqué</td><td>Support : blocage de l'expéditeur, message de prévention</td></tr>
    <tr><td>Moyen</td><td>Un utilisateur a saisi son mot de passe sur une fausse page ; aucune connexion suspecte constatée</td><td>Support et responsable informatique : réinitialisation, révocation des sessions, vérification des journaux et des règles de transfert de la boîte aux lettres</td></tr>
    <tr><td>Élevé</td><td>Connexion d'un attaquant confirmée sur la messagerie de la comptabilité, courriels envoyés aux clients</td><td>Responsable informatique et direction : réponse à incident formelle, analyse des données exposées au regard du RGPD</td></tr>
    <tr><td>Critique</td><td>Fichiers chiffrés sur SRV-FIC01, note de rançon sur les postes</td><td>Cellule de crise, prestataire spécialisé, plainte, assureur, autorités</td></tr>
  </tbody>
</table>

<h2>2. Les phases de la réponse à incident</h2>
<p>Les référentiels (le guide SP 800-61 du NIST, les publications de l'ANSSI sur la gestion de crise d'origine cyber) décrivent tous un cycle comparable :</p>
<figure class="schema">
  <svg viewBox="0 0 660 330" role="img" aria-label="Cycle de la réponse à incident : préparation, détection et qualification, confinement, éradication, remise en service, retour d'expérience qui alimente la préparation">
    <rect class="s-ok" x="250" y="12" width="160" height="54" rx="10"/>
    <text class="s-text" x="330" y="36" text-anchor="middle">1. Préparation</text>
    <text class="s-small" x="330" y="54" text-anchor="middle">procédures, contacts, outils</text>
    <rect class="s-box" x="470" y="80" width="170" height="54" rx="10"/>
    <text class="s-text" x="555" y="104" text-anchor="middle">2. Détection</text>
    <text class="s-small" x="555" y="122" text-anchor="middle">et qualification</text>
    <rect class="s-warm" x="470" y="196" width="170" height="54" rx="10"/>
    <text class="s-text" x="555" y="220" text-anchor="middle">3. Confinement</text>
    <text class="s-small" x="555" y="238" text-anchor="middle">stopper la propagation</text>
    <rect class="s-accent" x="250" y="264" width="160" height="54" rx="10"/>
    <text class="s-text" x="330" y="288" text-anchor="middle">4. Éradication</text>
    <text class="s-small" x="330" y="306" text-anchor="middle">chasser l'attaquant</text>
    <rect class="s-box" x="20" y="196" width="170" height="54" rx="10"/>
    <text class="s-text" x="105" y="220" text-anchor="middle">5. Remise en service</text>
    <text class="s-small" x="105" y="238" text-anchor="middle">reconstruire, surveiller</text>
    <rect class="s-ok" x="20" y="80" width="170" height="54" rx="10"/>
    <text class="s-text" x="105" y="104" text-anchor="middle">6. Retour</text>
    <text class="s-small" x="105" y="122" text-anchor="middle">d'expérience</text>
    <path class="s-line" d="M410 39 H555 V80 M555 134 V196 M470 223 H410 V264 M250 291 H105 V250 M105 196 V134 M105 80 V39 H250"/>
    <polygon class="s-arrow" points="550,72 555,80 560,72"/>
    <polygon class="s-arrow" points="550,188 555,196 560,188"/>
    <polygon class="s-arrow" points="405,256 410,264 415,256"/>
    <polygon class="s-arrow" points="100,258 105,250 110,258"/>
    <polygon class="s-arrow" points="100,142 105,134 110,142"/>
    <polygon class="s-arrow" points="242,34 250,39 242,44"/>
    <text class="s-small" x="330" y="165" text-anchor="middle">Tout au long du cycle :</text>
    <text class="s-small" x="330" y="183" text-anchor="middle">main courante horodatée,</text>
    <text class="s-small" x="330" y="201" text-anchor="middle">conservation des preuves,</text>
    <text class="s-small" x="330" y="219" text-anchor="middle">communication et notifications</text>
  </svg>
  <figcaption>Le retour d'expérience améliore la préparation : chaque incident doit rendre l'organisation plus solide pour le suivant.</figcaption>
</figure>
<h3>1. La préparation</h3>
<p>Elle se fait avant l'incident, à froid, et conditionne tout le reste :</p>
<ul>
  <li>une <strong>procédure</strong> écrite et connue : qui alerter, qui décide de couper Internet ou d'arrêter la production, qui parle aux clients et à la presse ;</li>
  <li>un <strong>annuaire de crise</strong> <strong>imprimé</strong> et accessible hors du système d'information : direction, prestataires, assureur et numéro du contrat, avocat, délégué à la protection des données, opérateur, éditeurs. Le jour où la messagerie et l'annuaire sont chiffrés, le fichier de contacts sur le serveur ne sert à rien ;</li>
  <li>des <strong>journaux</strong> centralisés, horodatés par NTP et conservés suffisamment longtemps (voir m14-c02 et m14-c04) : sans journaux, aucune enquête n'est possible ;</li>
  <li>des <strong>sauvegardes</strong> dont au moins une copie est hors ligne ou immuable, testées (voir m12-c01) ;</li>
  <li>des <strong>moyens de communication de secours</strong> (téléphones, messagerie hors du domaine) et une documentation papier du réseau ;</li>
  <li>un <strong>contrat ou un contact</strong> avec un prestataire de réponse à incident, idéalement qualifié (label PRIS de l'ANSSI) ou labellisé ExpertCyber, identifié avant la crise ;</li>
  <li>des <strong>exercices</strong> : simuler une fois par an un scénario de rançongiciel autour d'une table révèle les trous de la procédure à moindre coût.</li>
</ul>
<h3>2. La détection et la qualification</h3>
<p>L'alerte vient d'un utilisateur (« mes fichiers ont une extension bizarre »), de l'antivirus ou de l'EDR (voir m13-c02), de la supervision (pic d'activité disque, voir m14-c01), d'un partenaire ou du CERT-FR. Le technicien qui la reçoit qualifie rapidement : quoi, où, depuis quand, combien de machines. Il ouvre immédiatement une <strong>main courante</strong> : un journal de bord horodaté de chaque constat, décision et action, avec son auteur. Ce document servira à l'analyse, à l'assureur, aux autorités et, le cas échéant, à la justice.</p>
<h3>3. Le confinement</h3>
<p>L'objectif est d'arrêter la propagation <strong>sans détruire les traces</strong> : isoler les machines touchées du réseau, bloquer les comptes compromis, couper les accès distants et les liaisons inter-sites si nécessaire, bloquer au pare-feu les adresses de commande et de contrôle identifiées. Le confinement se décide en fonction de l'activité : couper tout Internet arrête une exfiltration, mais aussi la prise de commandes. C'est une décision de la direction, éclairée par le technique.</p>
<h3>4. L'éradication</h3>
<p>Il s'agit de supprimer toute présence de l'attaquant : logiciels malveillants, portes dérobées, comptes créés, tâches planifiées, règles de transfert de messagerie, accès VPN, et surtout <strong>identifiants volés</strong>. L'éradication suppose d'avoir compris le chemin d'attaque : corriger la faille d'entrée sans changer les mots de passe dérobés, ou l'inverse, laisse la porte ouverte.</p>
<h3>5. La remise en service</h3>
<p>On reconstruit les systèmes dans un environnement sain, on restaure les données depuis une sauvegarde antérieure à la compromission, puis on reconnecte progressivement en surveillant de près (voir m12-c04).</p>
<h3>6. Le retour d'expérience</h3>
<p>Quelques semaines après, à froid et sans chercher de coupable, on analyse : chronologie, cause racine, ce qui a fonctionné, ce qui a manqué, plan d'actions avec responsables et échéances. Un incident dont on ne tire pas de leçons se reproduira.</p>

<h2>3. Face à un rançongiciel : les premiers gestes</h2>
<p>Le rançongiciel (voir m13-c01) est l'incident critique le plus probable pour une PME. Sa découverte provoque une sidération compréhensible ; c'est précisément pour cela que les premiers gestes doivent être connus à l'avance, affichés au service informatique et répétés.</p>
<pre class="schema">
  PREMIÈRE HEURE : LES BONS RÉFLEXES                     À NE PAS FAIRE
  ──────────────────────────────────                     ──────────────────────────────────
  1. ISOLER les machines touchées du réseau :            Éteindre ou redémarrer les machines
     câble débranché, Wi-Fi coupé, port du                (la mémoire vive contient des preuves,
     commutateur désactivé, isolement par l'EDR           et certains rançongiciels endommagent
     → laisser la machine ALLUMÉE                         davantage au redémarrage)
  2. PROTÉGER les sauvegardes : déconnecter               Restaurer tout de suite une sauvegarde
     le dépôt, vérifier les copies hors ligne             (l'attaquant est peut-être encore là)
  3. ALERTER : responsable informatique,                  Supprimer les fichiers chiffrés,
     direction, puis prestataire et assureur              la note de rançon, les journaux
  4. NOTER : main courante horodatée                      « Nettoyer » avec un antivirus avant
     (heure, machine, constat, action, auteur)            toute analyse
  5. PRÉSERVER : photo de la note de rançon,              Contacter les attaquants ou payer
     liste des extensions, journaux exportés              sans décision de la direction et
                                                          conseil spécialisé
  6. COMMUNIQUER par un canal sûr (téléphone),            Utiliser la messagerie de l'entreprise,
     pas par la messagerie compromise                     potentiellement lue par l'attaquant
</pre>
<p>Pour isoler un poste sans l'éteindre, le plus sûr est de couper son port sur le commutateur, ce qui empêche aussi un utilisateur de rebrancher le câble. Par exemple, si l'inventaire indique que <code>PC-SIE-012</code> est raccordé au port <code>Fa0/12</code> de <code>SW-SIE-01</code> :</p>
<pre><code class="lang-cisco">SW-SIE-01# configure terminal
SW-SIE-01(config)# interface FastEthernet0/12
SW-SIE-01(config-if)# description ISOLE incident 2026-11-22 PC-SIE-012
SW-SIE-01(config-if)# shutdown
SW-SIE-01(config-if)# end</code></pre>
<p>Si de nombreuses machines sont touchées, on isole le réseau entier : coupure de l'accès Internet et des liaisons avec l'agence sur <code>FW-SIE-01</code>, et du VPN des télétravailleurs. Ces décisions figurent dans la procédure, avec le nom de la personne habilitée à les prendre.</p>
<div class="callout info"><strong>Faut-il payer la rançon ?</strong><p>L'ANSSI, Cybermalveillance.gouv.fr et les forces de l'ordre recommandent de <strong>ne pas payer</strong> : rien ne garantit la remise d'une clé de déchiffrement fonctionnelle ni la suppression des données volées, le paiement finance de nouvelles attaques et désigne l'entreprise comme une cible solvable. Depuis 2023, le Code des assurances (article L12-10-1, issu de la loi d'orientation et de programmation du ministère de l'Intérieur) subordonne l'indemnisation par l'assureur des pertes liées à une cyberattaque au <strong>dépôt d'une plainte dans les 72 heures</strong> suivant la connaissance de l'attaque : la plainte fait partie des premiers gestes.</p></div>

<h2>4. Conserver les preuves</h2>
<h3>Pourquoi et quoi</h3>
<p>Les preuves servent à comprendre l'attaque (point d'entrée, date de compromission, données exfiltrées), donc à bien éradiquer et à choisir le bon point de restauration ; elles appuient la plainte, le dossier d'assurance et les notifications réglementaires. Elles sont fragiles : la mémoire vive disparaît à l'extinction, les journaux tournent et s'écrasent, un antivirus supprime l'échantillon du logiciel malveillant.</p>
<p>On les collecte de la plus volatile à la plus durable : mémoire vive et connexions réseau en cours (par un spécialiste, avec des outils dédiés), puis journaux des machines, du pare-feu, du VPN, de l'annuaire et de la messagerie, puis images des disques. Un technicien qui n'est pas formé à l'analyse ne fait pas de manipulation hasardeuse sur une machine compromise : il l'isole allumée, préserve ce qui risque de disparaître (export des journaux centraux, des journaux du pare-feu) et laisse l'analyse aux spécialistes.</p>
<h3>L'intégrité des éléments collectés</h3>
<p>Chaque élément collecté est accompagné de son <strong>empreinte SHA-256</strong> (voir m13-c04), calculée au moment de la collecte et notée dans la main courante : on pourra prouver plus tard qu'il n'a pas été modifié. On consigne aussi qui l'a collecté, quand, comment et où il est stocké : c'est la <strong>chaîne de traçabilité</strong> (<em>chain of custody</em>). Les éléments sont conservés sur un support dédié, hors du réseau compromis.</p>
<pre><code class="lang-powershell"># Exporter le journal Sécurité d'un serveur dans un fichier, puis calculer son empreinte
wevtutil epl Security E:&#92;Incident-2026-11&#92;SRV-FIC01-Security.evtx
Get-FileHash -Path E:&#92;Incident-2026-11&#92;SRV-FIC01-Security.evtx -Algorithm SHA256</code></pre>
<pre><code class="lang-bash"># Sur SRV-LNX01 : exporter le journal système des 7 derniers jours et en calculer l'empreinte
sudo journalctl --since "7 days ago" -o short-iso | sudo tee /mnt/preuves/SRV-LNX01-journal.txt &gt; /dev/null
sha256sum /mnt/preuves/SRV-LNX01-journal.txt | sudo tee -a /mnt/preuves/empreintes.txt</code></pre>
<h3>Chercher les traces d'une compromission de compte</h3>
<p>Les identifiants d'événements Windows à connaître, dans le journal <strong>Sécurité</strong> (sauf mention contraire) et sous réserve que la stratégie d'audit les active (voir m10-c05) :</p>
<table>
  <thead><tr><th>ID</th><th>Signification</th><th>Ce qu'on y cherche</th></tr></thead>
  <tbody>
    <tr><td>4624</td><td>Ouverture de session réussie</td><td>Type de session (2 interactive, 3 réseau, 10 bureau à distance), compte, adresse source, heure inhabituelle</td></tr>
    <tr><td>4625</td><td>Échec d'ouverture de session</td><td>Rafales d'échecs (force brute) ou échecs sur de nombreux comptes (pulvérisation, voir m13-c05)</td></tr>
    <tr><td>4740</td><td>Compte verrouillé</td><td>Enregistré sur le contrôleur de domaine ; indique le poste à l'origine des échecs</td></tr>
    <tr><td>4672</td><td>Privilèges spéciaux attribués à une ouverture de session</td><td>Connexions de comptes d'administration, à rapprocher du modèle de niveaux</td></tr>
    <tr><td>4720</td><td>Compte d'utilisateur créé</td><td>Compte créé par l'attaquant pour se maintenir</td></tr>
    <tr><td>4728, 4732, 4756</td><td>Membre ajouté à un groupe de sécurité (global, local, universel)</td><td>Ajout d'un compte aux <em>Admins du domaine</em> ou aux administrateurs locaux</td></tr>
    <tr><td>1102</td><td>Journal d'audit effacé</td><td>Tentative d'effacer les traces : toujours suspect</td></tr>
    <tr><td>7045 (journal Système)</td><td>Service installé</td><td>Outil d'administration à distance ou logiciel malveillant installé comme service</td></tr>
  </tbody>
</table>
<pre><code class="lang-powershell"># Échecs d'ouverture de session des dernières 24 heures sur un contrôleur de domaine, regroupés par compte visé
Get-WinEvent -FilterHashtable @{ LogName = 'Security'; Id = 4625; StartTime = (Get-Date).AddHours(-24) } |
    ForEach-Object { $_.Properties[5].Value } | Group-Object | Sort-Object Count -Descending | Select-Object -First 10 Count, Name

# Ajouts à des groupes de sécurité depuis 7 jours
Get-WinEvent -FilterHashtable @{ LogName = 'Security'; Id = 4728, 4732, 4756; StartTime = (Get-Date).AddDays(-7) } | Select-Object TimeCreated, Id, Message</code></pre>
<p>Dans l'événement 4625, l'élément d'index 5 des propriétés contient le nom du compte visé ; cette position est stable pour cet identifiant, mais elle diffère d'un identifiant d'événement à l'autre : vérifiez-la avec <code>$_.Properties</code> sur un événement réel avant de bâtir un script. Sous Linux, les connexions SSH se consultent avec <code>journalctl -u ssh --since "24 hours ago"</code> sur Debian 13 (le fichier <code>/var/log/auth.log</code> n'existe que si rsyslog est installé) et l'historique des sessions avec <code>last</code>.</p>
<h3>Assainir l'Active Directory</h3>
<p>Lorsque l'attaquant a obtenu des droits d'administrateur du domaine, il a pu dérober l'empreinte du compte <code>krbtgt</code>, avec laquelle le centre de distribution de clés Kerberos chiffre tous les tickets (voir m10-c02). Avec elle, il peut fabriquer des tickets valides pour n'importe quel compte, même après le changement de tous les mots de passe des utilisateurs : c'est le « ticket d'or » (<em>golden ticket</em>). L'assainissement comprend donc, en plus de la réinitialisation des mots de passe des comptes d'administration et de service :</p>
<ul>
  <li>la réinitialisation du mot de passe de <code>krbtgt</code> <strong>deux fois</strong>, car l'Active Directory conserve le mot de passe précédent pour accepter les tickets en cours ; seule une seconde réinitialisation invalide les tickets forgés avec l'ancienne clé ;</li>
  <li>en exploitation normale, un délai d'au moins la durée de vie maximale d'un ticket (10 heures par défaut), et la réplication complète vers tous les contrôleurs de domaine, entre les deux réinitialisations, pour ne pas casser les authentifications en cours ; Microsoft fournit un script qui contrôle la réplication et effectue l'opération ;</li>
  <li>en cas de compromission active, un enchaînement plus rapide, qui provoque des erreurs d'authentification temporaires, décidé et piloté avec le prestataire de réponse à incident.</li>
</ul>
<p>Cette opération n'est pas un geste de technicien isolé : elle s'inscrit dans un plan d'assainissement complet de l'annuaire, coordonné par des spécialistes. Les contrôleurs de domaine en lecture seule possèdent chacun leur propre compte <code>krbtgt</code>, à traiter également.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Un lundi matin, dans une entreprise de logistique de 60 salariés, plusieurs utilisateurs signalent des fichiers renommés avec une extension inconnue sur le serveur de fichiers. Le technicien de garde a une procédure affichée : il désactive les ports des postes signalés et coupe la connexion du serveur de fichiers, laisse les machines allumées, appelle le responsable informatique, qui réunit la direction et contacte le prestataire de réponse à incident désigné dans le contrat d'assurance. Plainte déposée le jour même, assureur prévenu, CNIL notifiée dans les 72 heures, car les fichiers des ressources humaines avaient été copiés avant le chiffrement. L'analyse montre une entrée par un compte VPN sans MFA, trois semaines plus tôt. Les sauvegardes hors ligne étaient intactes : reprise des services essentiels en quatre jours. Une entreprise voisine, frappée le même mois, avait redémarré tous ses serveurs « pour voir si ça repartait » puis restauré immédiatement la sauvegarde de la veille : l'attaquant, toujours présent, a chiffré à nouveau le système le lendemain, sauvegarde comprise.</p></div>

<h2>5. Qui alerter ?</h2>
<ul>
  <li><strong>En interne</strong> : responsable informatique, direction, délégué à la protection des données (DPO) s'il existe, responsable de la communication.</li>
  <li><strong>Le prestataire de réponse à incident</strong> et l'<strong>assureur</strong> (souvent, le contrat impose un appel préalable à sa cellule d'assistance).</li>
  <li><strong>Cybermalveillance.gouv.fr</strong> : diagnostic en ligne et mise en relation avec des prestataires labellisés de proximité. Depuis fin 2024, la plateforme d'urgence <strong>17Cyber</strong>, portée par le dispositif avec la police et la gendarmerie, oriente les victimes selon leur situation.</li>
  <li><strong>Le CSIRT régional</strong> (voir m13-c01), qui offre un premier niveau d'assistance gratuit aux PME de son territoire, et, pour les organisations relevant de son périmètre, le <strong>CERT-FR</strong> de l'ANSSI.</li>
  <li><strong>Les forces de l'ordre</strong> : dépôt de plainte au commissariat ou à la gendarmerie. Les atteintes aux systèmes de traitement automatisé de données sont réprimées par les articles 323-1 et suivants du Code pénal. La plainte est indispensable à l'enquête, à l'indemnisation par l'assureur et utile en cas de litige.</li>
  <li><strong>La CNIL</strong>, si des données personnelles sont concernées (section 6), et l'<strong>ANSSI</strong> pour les entités soumises à NIS 2 (section 7).</li>
  <li><strong>Les partenaires</strong> : clients et fournisseurs qui pourraient recevoir des courriels piégés envoyés depuis vos boîtes, banque si un ordre de virement frauduleux est possible.</li>
</ul>

<h2>6. Le RGPD et la notification des violations</h2>
<h3>Le cadre</h3>
<p>Le <strong>Règlement général sur la protection des données</strong> (RGPD), applicable depuis le 25 mai 2018, encadre le traitement des <strong>données personnelles</strong> : toute information se rapportant à une personne physique identifiée ou identifiable (nom, adresse électronique, numéro de téléphone, plaque d'immatriculation, adresse IP, géolocalisation d'un véhicule). Transports Durand en traite beaucoup : dossiers des salariés et des chauffeurs, paie, données de géolocalisation des camions, coordonnées des clients et des destinataires de livraisons.</p>
<p>L'entreprise est <strong>responsable de traitement</strong> : elle doit assurer « un niveau de sécurité adapté au risque » (article 32), ce qui recouvre chiffrement, contrôle des accès, sauvegardes, journalisation et tests réguliers, c'est-à-dire l'essentiel de ce module. Ses prestataires qui traitent des données pour son compte (hébergeur, éditeur de la paie en ligne, infogérant) sont des <strong>sous-traitants</strong>, liés par contrat. Le <strong>délégué à la protection des données</strong> (DPO), obligatoire seulement dans certains cas, conseille et sert d'interlocuteur à la CNIL.</p>
<h3>La violation de données</h3>
<p>Une <strong>violation de données personnelles</strong> est une faille de sécurité entraînant, de manière accidentelle ou illicite, la destruction, la perte, l'altération, la divulgation non autorisée de données personnelles ou l'accès non autorisé à celles-ci. Un portable non chiffré volé dans une voiture, un courriel contenant la liste des salaires envoyé au mauvais destinataire, une base clients exposée sur Internet, un rançongiciel qui chiffre (atteinte à la disponibilité) et souvent exfiltre (atteinte à la confidentialité) les dossiers du personnel : ce sont toutes des violations.</p>
<pre class="schema">
  Violation constatée (le responsable de traitement en a connaissance)  ── T0
        │
        ├─► Inscription dans le REGISTRE INTERNE des violations : TOUJOURS (art. 33.5)
        │
        ├─► Risque pour les droits et libertés des personnes ?
        │       non (ex. : portable perdu mais disque chiffré par BitLocker) ─► registre seulement
        │       oui ─► NOTIFICATION À LA CNIL dans les 72 h après T0 (art. 33)
        │              informations incomplètes : notification initiale, puis complément
        │              après 72 h : notification accompagnée des motifs du retard
        │
        └─► Risque ÉLEVÉ pour les personnes ? (données bancaires, de santé,
                usurpation d'identité possible, données exposées publiquement)
                oui ─► INFORMER LES PERSONNES CONCERNÉES dans les meilleurs délais (art. 34)
</pre>
<p>La notification se fait en ligne sur le site de la CNIL. Elle décrit la nature de la violation, les catégories et le nombre approximatif de personnes et d'enregistrements concernés, les conséquences probables et les mesures prises. Le délai court à partir du moment où l'entreprise a une certitude raisonnable qu'une violation a eu lieu, pas de la fin de l'enquête. Un sous-traitant qui subit une violation doit prévenir le responsable de traitement dans les meilleurs délais. Le chiffrement change tout : un portable volé dont le disque est chiffré, la clé n'étant pas compromise, ne présente en principe pas de risque, et l'inscription au registre suffit.</p>
<div class="callout warn"><strong>Le rôle du technicien</strong><p>Ce n'est pas au technicien de décider seul qu'une violation n'est « pas grave » et de ne rien dire. Son rôle est de <strong>signaler immédiatement</strong> au responsable désigné (direction ou DPO) toute situation qui pourrait constituer une violation, avec les faits établis, puis d'aider à qualifier : quelles données, combien de personnes, chiffrées ou non, consultées ou seulement exposées. Les manquements au RGPD peuvent être sanctionnés par la CNIL d'amendes allant jusqu'à 20 millions d'euros ou 4 % du chiffre d'affaires annuel mondial ; l'absence de notification d'une violation est elle-même un manquement.</p></div>
<h3>Durées de conservation et journaux</h3>
<p>Le RGPD impose aussi de ne conserver les données que pendant une durée limitée, proportionnée à la finalité. Cela concerne directement le technicien : journaux de connexion, captures réseau, sauvegardes, données de géolocalisation. Pour la journalisation des accès, la CNIL recommande en général une durée de six mois à un an. Les organismes qui offrent un accès à Internet au public, comme un Wi-Fi invités (voir m06-c05), peuvent être soumis à des obligations de conservation de certaines données de connexion, d'un an selon le Code des postes et des communications électroniques et son décret d'application de 2021. Ces durées se valident avec la direction et le DPO, et se documentent.</p>

<h2>7. La directive NIS 2</h2>
<h3>Ce que prévoit la directive</h3>
<p>La directive européenne <strong>NIS 2</strong> (directive 2022/2555), qui succède à la directive NIS de 2016, élargit considérablement le nombre d'organisations soumises à des obligations de cybersécurité. Elle vise les organisations de deux listes de secteurs : les secteurs hautement critiques de son annexe I (énergie, transports, santé, banque, eau, infrastructures numériques, administrations) et les autres secteurs critiques de l'annexe II (services postaux et d'expédition, gestion des déchets, industrie manufacturière de certains produits, agroalimentaire, fournisseurs numériques). En règle générale, seules les <strong>moyennes et grandes entreprises</strong> sont concernées : au moins 50 salariés, ou un chiffre d'affaires et un total de bilan dépassant chacun 10 millions d'euros. La catégorie dépend du secteur <strong>et</strong> de la taille : les <strong>grandes</strong> entreprises des secteurs de l'annexe I sont des <strong>entités essentielles</strong> ; les moyennes entreprises de l'annexe I et les entreprises de l'annexe II sont des <strong>entités importantes</strong>, soumises aux mêmes mesures mais à un contrôle plus léger, exercé surtout après un incident. Quelques entités sont visées quelle que soit leur taille.</p>
<p>Les entités concernées doivent :</p>
<ul>
  <li>impliquer la <strong>direction</strong>, qui approuve les mesures, se forme et peut voir sa responsabilité engagée ;</li>
  <li>mettre en œuvre des <strong>mesures de gestion des risques</strong> : analyse de risques, gestion des incidents, continuité d'activité et sauvegardes, sécurité de la chaîne d'approvisionnement, gestion des vulnérabilités, hygiène informatique et formation, cryptographie, contrôle des accès, authentification multifacteur ;</li>
  <li><strong>déclarer les incidents importants</strong> à l'autorité nationale (l'ANSSI en France) selon un calendrier en trois temps : une <strong>alerte précoce sous 24 heures</strong>, une <strong>notification sous 72 heures</strong> avec une première évaluation, un <strong>rapport final sous un mois</strong>.</li>
</ul>
<p>Ces délais s'ajoutent à ceux du RGPD, qui restent applicables lorsque des données personnelles sont touchées : un même incident peut entraîner une déclaration à l'ANSSI et une notification à la CNIL.</p>
<h3>La transposition française</h3>
<p>Une directive doit être transposée dans le droit de chaque État. La date limite était fixée au 17 octobre 2024 ; la France, comme plusieurs autres États, l'a dépassée. Le projet de loi relatif à la résilience des infrastructures critiques et au renforcement de la cybersécurité, qui transpose NIS 2, poursuivait son examen au Parlement fin 2026 : à la date de rédaction de ce cours, la loi n'était pas encore promulguée et ses décrets d'application, qui préciseront notamment les seuils et les obligations détaillées, restaient à publier. Vérifiez l'état du texte et les informations de l'ANSSI, qui a ouvert un espace en ligne dédié aux entités concernées, avant toute affirmation sur les obligations en vigueur.</p>
<div class="callout info"><strong>Transports Durand est-elle concernée ?</strong><p>Avec 50 salariés, l'entreprise atteint tout juste le seuil de la moyenne entreprise. Mais le critère de secteur est décisif : dans le transport routier, l'annexe I vise les autorités routières chargées de la gestion du trafic et les exploitants de systèmes de transport intelligents, pas les transporteurs de marchandises en tant que tels. Une activité de messagerie ou de livraison de colis pourrait en revanche relever des services postaux et d'expédition de l'annexe II, ce qui en ferait une entité importante. La réponse dépend donc de l'activité exacte et du texte français définitif : c'est une question à poser au conseil juridique de l'entreprise, avec l'outil d'auto-évaluation de l'ANSSI. Même non soumise directement, l'entreprise sera touchée indirectement : ses clients soumis à NIS 2 doivent sécuriser leur chaîne d'approvisionnement et imposeront des exigences contractuelles à leurs transporteurs. Le guide d'hygiène de l'ANSSI constitue une bonne base pour y répondre.</p></div>

<h2>8. Le guide d'hygiène informatique de l'ANSSI</h2>
<p>Le <strong>guide d'hygiène informatique</strong> de l'ANSSI rassemble <strong>42 mesures</strong> essentielles, réparties en grands thèmes : sensibiliser et former ; connaître le système d'information ; authentifier et contrôler les accès ; sécuriser les postes ; sécuriser le réseau ; sécuriser l'administration ; gérer le nomadisme ; maintenir le système à jour ; superviser, auditer, réagir. Chaque mesure existe en version standard et en version renforcée. Il ne s'agit pas d'une norme lourde, mais d'un socle pragmatique, que beaucoup d'auditeurs et d'assureurs utilisent comme grille de lecture.</p>
<p>Vous avez déjà rencontré la plupart de ces mesures dans ce parcours :</p>
<table>
  <thead><tr><th>Thème du guide</th><th>Exemples de mesures</th><th>Où dans le parcours</th></tr></thead>
  <tbody>
    <tr><td>Connaître le système d'information</td><td>Cartographie, inventaire des comptes à privilèges, procédures d'arrivée et de départ</td><td>m13-c05, m15-c04</td></tr>
    <tr><td>Authentifier et contrôler les accès</td><td>Comptes nominatifs, mots de passe robustes, mots de passe par défaut changés, MFA</td><td>m13-c05</td></tr>
    <tr><td>Sécuriser les postes</td><td>Niveau de sécurité minimal, contrôle des supports amovibles, chiffrement des portables</td><td>m13-c02</td></tr>
    <tr><td>Sécuriser le réseau</td><td>Cloisonnement, filtrage, accès distants par VPN, Wi-Fi sécurisé</td><td>m07-c03, m13-c03, m13-c04</td></tr>
    <tr><td>Sécuriser l'administration</td><td>Comptes et postes d'administration dédiés, réseau d'administration séparé</td><td>m13-c05, VLAN 99 ADMIN</td></tr>
    <tr><td>Maintenir à jour</td><td>Politique de mise à jour, anticipation de la fin de support</td><td>m13-c02</td></tr>
    <tr><td>Superviser, auditer, réagir</td><td>Journalisation, sauvegardes, procédure de gestion des incidents</td><td>m12, m14, ce chapitre</td></tr>
  </tbody>
</table>
<div class="callout tip"><strong>Astuce de pro</strong><p>Prenez les 42 mesures, notez pour chacune « appliquée », « partielle » ou « non appliquée » avec une phrase de justification : vous obtenez en une journée un état des lieux de la sécurité de votre entreprise, compréhensible par la direction et utilisable comme plan d'actions priorisé. C'est aussi un excellent exercice pour un technicien qui prend ses fonctions.</p></div>

<h2>9. La charte informatique</h2>
<h3>Son rôle</h3>
<p>La <strong>charte informatique</strong> (ou charte d'utilisation des moyens informatiques) fixe les règles d'usage du système d'information par les salariés et les droits de contrôle de l'employeur. Elle a trois fonctions : <strong>informer</strong> les utilisateurs de leurs droits et devoirs, <strong>encadrer</strong> les contrôles que l'entreprise peut mener (journalisation, filtrage, inspection TLS évoquée en m13-c03, accès à une boîte aux lettres en l'absence de son titulaire), et <strong>permettre de sanctionner</strong> un usage abusif. En droit du travail, un dispositif de contrôle de l'activité des salariés doit avoir été porté préalablement à leur connaissance, et rester proportionné au but recherché.</p>
<h3>Son contenu type</h3>
<ul>
  <li>le périmètre : matériels, logiciels, messagerie, Internet, téléphonie, équipements personnels utilisés à titre professionnel ;</li>
  <li>les règles de sécurité : confidentialité des mots de passe, verrouillage de session, interdiction d'installer des logiciels, de désactiver l'antivirus, de brancher des supports inconnus, de copier des données de l'entreprise sur des services personnels ;</li>
  <li>l'usage personnel raisonnable toléré et l'identification des éléments personnels (dossier ou messages marqués « personnel »), que l'employeur ne peut en principe pas ouvrir hors de la présence du salarié ;</li>
  <li>l'obligation de <strong>signaler sans délai</strong> tout incident ou comportement suspect (voir m13-c01) ;</li>
  <li>les contrôles mis en œuvre, leurs finalités et les durées de conservation des journaux ;</li>
  <li>les règles d'arrivée et de départ (restitution du matériel, sort de la boîte aux lettres) ;</li>
  <li>les sanctions en cas de manquement.</li>
</ul>
<p>Pour être opposable aux salariés, la charte est généralement <strong>annexée au règlement intérieur</strong>, ce qui implique de suivre sa procédure d'adoption (consultation du comité social et économique, communication à l'inspection du travail) ; le règlement intérieur est obligatoire à partir de 50 salariés. Ces formalités relèvent de la direction et des ressources humaines, avec un conseil juridique ; le technicien contribue au contenu technique. La charte est remise et expliquée à chaque arrivant, et signée lors de l'accueil (voir m13-c05).</p>
<p>Les administrateurs disposent de droits étendus qui leur donnent accès à des données confidentielles : il est recommandé de compléter la charte par une <strong>charte de l'administrateur</strong>, qui rappelle leurs obligations particulières : secret professionnel, usage des droits strictement limité aux besoins du service, interdiction de consulter des données sans nécessité, traçabilité de leurs actions.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Dans une PME de distribution, un commercial est soupçonné d'avoir transféré le fichier clients vers sa messagerie personnelle avant de rejoindre un concurrent. Les journaux de la passerelle de messagerie le confirment. Mais la charte informatique, rédigée dix ans plus tôt, ne mentionnait ni la journalisation des courriels sortants ni l'interdiction de transférer des données vers une messagerie personnelle, et n'avait jamais été annexée au règlement intérieur. L'avocat de l'entreprise a dû construire le dossier sur d'autres fondements, avec une issue plus incertaine. Une charte à jour, présentée aux salariés et annexée au règlement intérieur, aurait rendu la situation beaucoup plus claire. La révision de la charte figurait d'ailleurs parmi les premières recommandations de l'audit réalisé l'année suivante.</p></div>

<h2>Conclusion</h2>
<p>La réponse à incident se prépare à froid : procédure, annuaire de crise imprimé, journaux centralisés, sauvegardes hors ligne, prestataire identifié, exercices. Le jour venu, les premiers gestes comptent plus que tout : isoler sans éteindre, protéger les sauvegardes, alerter, noter chaque action, préserver les preuves. Le cadre réglementaire s'impose ensuite : registre des violations et notification à la CNIL sous 72 heures en cas de risque, information des personnes en cas de risque élevé, plainte, déclaration à l'ANSSI pour les entités soumises à NIS 2. Le guide d'hygiène de l'ANSSI fournit le socle des mesures préventives et la charte informatique leur cadre juridique. Ce chapitre clôt le module m13 : le projet de synthèse vous propose d'auditer la sécurité de Transports Durand et de bâtir son plan de remédiation.</p>
`,
  resume: [
    "Un incident est un événement qui porte atteinte à la disponibilité, l'intégrité ou la confidentialité ; on le qualifie et on évalue sa gravité.",
    "Cycle de réponse : préparation, détection et qualification, confinement, éradication, remise en service, retour d'expérience ; une main courante horodatée tout au long.",
    "La préparation conditionne tout : procédure, annuaire de crise imprimé, journaux centralisés, sauvegardes hors ligne, prestataire identifié, exercices.",
    "Face à un rançongiciel : isoler sans éteindre, protéger les sauvegardes, alerter, noter, préserver les preuves, communiquer par un canal sûr ; ne pas payer.",
    "Depuis 2023, l'indemnisation par l'assureur d'une cyberattaque suppose une plainte déposée dans les 72 heures.",
    "Les preuves se collectent de la plus volatile à la plus durable, avec empreinte SHA-256 et chaîne de traçabilité.",
    "Événements Windows clés : 4624, 4625, 4740, 4672, 4720, 4728/4732/4756, 1102, et 7045 dans le journal Système.",
    "Après une compromission du domaine, le mot de passe de krbtgt est réinitialisé deux fois, dans un plan d'assainissement piloté par des spécialistes.",
    "RGPD : toute violation va au registre interne ; notification à la CNIL sous 72 heures en cas de risque ; information des personnes en cas de risque élevé.",
    "NIS 2 : entités essentielles et importantes, moyennes et grandes entreprises ; déclaration à l'ANSSI en 24 h, 72 h et un mois ; transposition française non encore promulguée fin 2026.",
    "Le guide d'hygiène de l'ANSSI (42 mesures) sert de socle et de grille d'auto-évaluation.",
    "La charte informatique, annexée au règlement intérieur, informe les salariés, encadre les contrôles et rend les règles opposables."
  ],
  glossaire: [
    { terme: "Incident de sécurité", definition: "Événement ou suite d'événements portant atteinte, ou menaçant de porter atteinte, à la disponibilité, l'intégrité ou la confidentialité du système d'information." },
    { terme: "Main courante", definition: "Journal de bord horodaté de tous les constats, décisions et actions menés pendant un incident, avec leur auteur." },
    { terme: "Confinement", definition: "Phase de la réponse à incident qui stoppe la propagation (isolement, blocage de comptes) sans détruire les traces." },
    { terme: "Éradication", definition: "Phase qui supprime toute présence de l'attaquant : logiciels, portes dérobées, comptes, identifiants volés." },
    { terme: "Retour d'expérience", definition: "Analyse à froid d'un incident (chronologie, cause racine, plan d'actions), sans recherche de coupable." },
    { terme: "Chaîne de traçabilité", definition: "Chain of custody : documentation de qui a collecté une preuve, quand, comment, avec son empreinte, et où elle est conservée." },
    { terme: "Golden ticket", definition: "Ticket Kerberos forgé avec l'empreinte du compte krbtgt, valable pour n'importe quel compte du domaine." },
    { terme: "RGPD", definition: "Règlement général sur la protection des données, applicable depuis 2018, qui encadre le traitement des données personnelles." },
    { terme: "Donnée personnelle", definition: "Toute information se rapportant à une personne physique identifiée ou identifiable." },
    { terme: "Violation de données", definition: "Faille entraînant la destruction, la perte, l'altération, la divulgation ou l'accès non autorisé à des données personnelles." },
    { terme: "Responsable de traitement", definition: "Organisme qui détermine les finalités et les moyens d'un traitement de données personnelles et en répond." },
    { terme: "DPO", definition: "Délégué à la protection des données : conseille l'organisme sur le RGPD et sert d'interlocuteur à la CNIL." },
    { terme: "NIS 2", definition: "Directive européenne 2022/2555 imposant des mesures de cybersécurité et la déclaration des incidents aux entités essentielles et importantes." },
    { terme: "17Cyber", definition: "Plateforme publique d'urgence qui oriente les victimes de cybermalveillance, portée par Cybermalveillance.gouv.fr avec la police et la gendarmerie." },
    { terme: "Guide d'hygiène informatique", definition: "Guide de l'ANSSI regroupant 42 mesures essentielles de sécurité du système d'information." },
    { terme: "Charte informatique", definition: "Document fixant les règles d'usage du système d'information et les contrôles de l'employeur, généralement annexé au règlement intérieur." }
  ],
  videos: [
    { type: "chaine", titre: "Cybermalveillance.gouv.fr", detail: "Vidéos et fiches réflexes sur les rançongiciels, l'hameçonnage et les démarches des victimes." },
    { type: "chaine", titre: "CNIL", detail: "Présentations du RGPD, des violations de données et de la notification, à destination des entreprises." },
    { type: "recherche", titre: "réponse à incident rançongiciel premiers réflexes entreprise", detail: "Les gestes à faire et à éviter dans les premières heures d'une attaque." },
    { type: "recherche", titre: "NIS 2 explication entreprises concernées obligations", detail: "Présentation de la directive, des entités essentielles et importantes et des délais de déclaration." },
    { type: "recherche", titre: "guide d'hygiène informatique ANSSI 42 mesures présentation", detail: "Parcours des mesures du guide et de leur mise en œuvre en PME." }
  ]
});
